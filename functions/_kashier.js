import {syncBookings} from './_sheet.js';
import {notifyStaff, notifyCaptains, bookingNote} from './_push.js';
// Kashier hosted checkout (card / wallet). Needs env.KASHIER_API_KEY (Payment API key) and env.KASHIER_MID.
// env.KASHIER_MODE = 'live' switches off test mode (default: test).
import {getCfg, clash} from './_bk.js';

const enc = new TextEncoder();
export async function hmacHex(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const kashierReady = env => !!(env.KASHIER_API_KEY && env.KASHIER_MID);
const mode = env => env.KASHIER_MODE === 'live' ? 'live' : 'test';

export async function checkoutUrl(env, b, origin, amount, lang) {
  const orderId = `${b.id}-${(b.attempts || 0) + 1}`;
  const amt = String(amount);
  const hash = await hmacHex(env.KASHIER_API_KEY, `/?payment=${env.KASHIER_MID}.${orderId}.${amt}.EGP`);
  const q = new URLSearchParams({
    merchantId: env.KASHIER_MID, orderId, amount: amt, currency: 'EGP', hash, mode: mode(env), type: 'external',
    merchantRedirect: `${origin}/pay/return`, failureRedirect: 'true', serverWebhook: `${origin}/api/pay/kashier-webhook`,
    redirectMethod: 'get', allowedMethods: 'card,wallet', display: lang === 'en' ? 'en' : 'ar',
    description: `Morgana booking ${b.id.slice(0, 6).toUpperCase()}`,
  });
  return {orderId, url: 'https://checkout.kashier.io/?' + q.toString()};
}

// Redirect back from the checkout: HMAC over "&key=value" of every param except signature and mode.
export async function verifyRedirect(env, params) {
  let s = '';
  for (const [k, v] of params) { if (k === 'signature' || k === 'mode') continue; s += `&${k}=${v}`; }
  const want = await hmacHex(env.KASHIER_API_KEY, s.slice(1));
  return want === (params.get('signature') || '').toLowerCase();
}

// Webhook: header x-kashier-signature = HMAC over sorted data.signatureKeys as key=urlencoded(value) joined by &.
export async function verifyWebhook(env, body, header) {
  const d = body && body.data;
  if (!d || !Array.isArray(d.signatureKeys) || !header) return false;
  const s = [...d.signatureKeys].sort().map(k => `${k}=${encodeURIComponent(d[k] ?? '')}`).join('&');
  return (await hmacHex(env.KASHIER_API_KEY, s)) === String(header).toLowerCase();
}

// Record a successful card payment once (idempotent by transaction id) and confirm the booking.
export async function applyPayment(env, {orderId, transactionId, amount}) {
  const id = String(orderId || '').split('-')[0];
  const date = id && await env.BOATS.get('bi:' + id);
  const raw = date && await env.BOATS.get(`bk:${date}:${id}`);
  if (!raw) return null;
  const b = JSON.parse(raw);
  const tx = String(transactionId || orderId);
  if ((b.payments || []).some(p => p.tx === tx)) return b;
  const amt = Math.round(Number(amount) || 0);
  if (env.KASHIER_MODE !== 'live') b.testPayment = true;   // made with a Kashier test card on the test copy (staff only)
  b.payments = (b.payments || []).concat({tx, amount: amt, via: 'Kashier', at: Date.now()});
  b.paid = b.payments.reduce((s, p) => s + p.amount, 0);
  // paid after a staff booking took this time (the customer was still on the card page): keep the money on record,
  // don't double-book; staff get an urgent alert to move the day or refund
  // paid late (hold released, or the 5-minute hold ran out while they sat on the card page) and the slot was taken
  // meanwhile by a confirmed booking: keep the money on record, don't double-book; staff get an urgent alert
  const other = b.status === 'pending' ? await clash(env, b) : null;
  const lost = other && (b.released || other.status === 'confirmed') ? other : null;
  if (lost) { b.conflict = {with: lost.id, name: lost.name, at: Date.now()}; }
  else if (b.status !== 'cancelled') { b.status = 'confirmed'; b.confirmedBy = 'Kashier (كارت / محفظة)'; delete b.released; }
  b.log = (b.log || []).concat({t: Date.now(), by: 'kashier', a: 'paid', tx, amount: amt});
  await env.BOATS.put(`bk:${date}:${id}`, JSON.stringify(b));
  try { await syncBookings(env, [b]); } catch (e) {}
  if (b.conflict) {
    await notifyStaff(env, {t: Date.now(), tag: 'bk-' + b.id + '-conflict', title: '⚠️ دفع على ميعاد اتحجز · Paid for a taken slot',
      body: `${b.name} دفع ${amt.toLocaleString('en-US')} ج ليوم ${b.date} بس الميعاد اتحجز لـ ${b.conflict.name}. كلّمه: غيّر اليوم أو رجّع المبلغ.\n${b.name} paid ${amt} EGP for ${b.date}, already booked for ${b.conflict.name}. Move the day or refund.`, url: '/staff'});
    return b;
  }
  const note = bookingNote(b, 'paid', b.source === 'الموقع' ? '' : b.by);
  await notifyStaff(env, note);
  await notifyCaptains(env, {...note, tag: note.tag + '-cap', body: note.body.replace(/ · سجّله [^\n]*/, '').replace(/ · by .*$/, '')}, b.boat);   // the boat's captain too, right away
  return b;
}
