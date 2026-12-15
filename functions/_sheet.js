// Push bookings and the captain ledger to the owner's Google Sheet (Apps Script web app saved in cfg.sheet).
import {getCfg, listBookings} from './_bk.js';
import {listLedger} from './_ledger.js';
import {SITE} from './_lib.js';
import {notifyDue} from './_push.js';
import {partnerSplit} from './_bk.js';
import {listCompany} from './api/expenses.js';

async function hook(env) { const c = await getCfg(env); return c.sheet && c.sheet.url && c.sheet.secret ? c.sheet : null; }
async function post(h, body, env) {
  const t0 = Date.now(); let res;
  try {
    const r = await fetch(h.url, {method: 'POST', headers: {'content-type': 'text/plain'}, body: JSON.stringify({...body, secret: h.secret}), redirect: 'follow'});
    const t = await r.text(); try { res = JSON.parse(t); } catch (e) { res = {error: 'bad_reply', status: r.status, body: t.slice(0, 200)}; }
  } catch (e) { res = {error: String(e).slice(0, 200)}; }
  if (env) {   // keep the last few results so staff can see whether the sheet is receiving updates
    try {
      const log = JSON.parse(await env.BOATS.get('sheetlog') || '[]');
      log.unshift({t: t0, ms: Date.now() - t0, kind: body.kind, ok: !!(res && res.ok), err: res && res.error ? String(res.error).slice(0, 160) : undefined, img: res && res.img ? 1 : undefined});
      await env.BOATS.put('sheetlog', JSON.stringify(log.slice(0, 15)));
      if (body.kind === 'ledger') { if (res && res.ok) await env.BOATS.delete('sheetdirty'); else await env.BOATS.put('sheetdirty', '1'); }
    } catch (e) {}
  }
  return res;
}
// signed link the Apps Script uses to fetch a paper photo (no image bytes pass through the worker)
export async function imgSig(secret, id) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret + ':img:' + id));
  return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
const XN = {rod: 'سنانير', bait: 'أطباق طعم', snorkel: 'نضارات سنوركلينج', meal_sea: 'وجبة بحري', meal_fish: 'وجبة سمك'};
export const sheetBooking = b => {
  const row = {id: b.id, date: b.date, start: b.start, end: b.end, boat: b.boat, trip: b.trip, name: b.name, phone: b.phone, guests: b.guests,
    total: b.total, paid: b.paid, status: b.status, refund: b.refund, commission: b.commission, source: b.via ? `${b.source} · ${b.via}` : b.source, note: b.note, by: b.by,
    extras: Object.entries(b.extras || {}).filter(([, v]) => v > 0).map(([k, v]) => v + ' ' + (XN[k] || k)).join('، '),
    invoice: b.tok ? `${SITE}/invoice/${b.id}/${b.tok}` : ''};
  if (!b.partner) return row;
  // partner boat: only our fixed fee is Morgana's revenue; the trip itself is described in the note
  const sp = partnerSplit(b);
  return {...row, boat: 'شريك: ' + (b.boatName || b.boat), total: sp.fee, paid: b.status === 'confirmed' ? sp.fee : 0, commission: 0,
    note: [`مركب شريك ${b.boatName || ''} · إجمالي الرحلة ${b.total} · العربون ${sp.deposit} (دفع ${b.paid || 0}) · عمولتنا ${sp.fee} · للشريك ${sp.toPartner} · على المركب ${sp.onBoard}${b.partnerPaid ? ' · اتحاسب الشريك' : ''}`, b.note].filter(Boolean).join(' · ')};
};

export async function syncBookings(env, bookings, deleted = []) {
  try { await notifyDue(env); } catch (e) {}   // a new / moved booking within 2 days → tell the captain now
  const h = await hook(env); if (!h) return {skipped: true};
  return post(h, {kind: 'bookings', bookings: bookings.map(sheetBooking), deleted}, env);
}
export async function syncLedger(env, changed) {
  const h = await hook(env); if (!h) return {skipped: true};
  const led = await listLedger(env);
  const bookings = {};
  for (const b of await listBookings(env, '2020-01-01', '2099-12-31')) bookings[b.id] = {name: b.name, total: b.total, paid: b.paid, status: b.status};
  const M = {instapay: 'انستاباي', cash: 'كاش', bank: 'تحويل بنكي'};
  // photos: each entry carries a signed link; the Apps Script downloads the ones it hasn't saved to Drive yet
  const list = await Promise.all(led.list.map(async e => ({...e,
    imgUrl: e.img ? `${SITE}/api/captain/img/${e.img}?s=${await imgSig(h.secret, e.img)}` : '',
    imgName: e.img ? `${e.date} ${e.bookingId && bookings[e.bookingId] ? bookings[e.bookingId].name : (e.type === 'expense' ? 'مصروف' : 'رحلة')} ${e.img}.jpg` : '',
    note: e.type === 'handover' ? ['لـ ' + (e.to || 'Peter'), M[e.method], e.note].filter(Boolean).join(' · ') : e.note})));
  // company expenses (from the WhatsApp group) → Daily Rental rows only, shaped like an expense-only day
  // an income line (commission Morgana earned on another boat's booking) → price and deposit = amount, no expenses
  const company = (await listCompany(env)).map(c => c.cat === 'income'
    ? {id: c.id, date: c.date, type: 'income', bookingId: null, cash: 0, insta: c.amount, income: c.amount, captain: 0, sailor: 0, expenses: [], note: [c.label, c.note].filter(Boolean).join(' · ')}
    : {id: c.id, date: c.date, type: 'expense', bookingId: null, cash: 0, insta: 0, captain: 0, sailor: 0,
      expenses: [{cat: c.cat, amount: c.amount, note: c.label}], note: [c.note, 'مصروف شركة'].filter(Boolean).join(' · ')});
  return post(h, {kind: 'ledger', ledger: list, bookings, company}, env);
}
export async function pingSheet(env) { const h = await hook(env); if (!h) return {error: 'no_url'}; return post(h, {kind: 'ping'}, env); }
