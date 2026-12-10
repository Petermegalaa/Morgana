// Phone notifications for the captain app (Web Push, no payload: the service worker fetches the text from /api/captain/inbox).
// VAPID keys are created once on the server and kept in KV — nobody handles them by hand.
import {listBookings, addDays, getCfg} from './_bk.js';
import {cairo} from './_receipt.js';

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = s => new TextEncoder().encode(s);

export async function vapid(env) {
  const raw = await env.BOATS.get('vapid');
  if (raw) return JSON.parse(raw);
  const k = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
  const v = {priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey))};
  await env.BOATS.put('vapid', JSON.stringify(v));
  return v;
}

async function jwt(v, aud) {
  const key = await crypto.subtle.importKey('jwk', v.priv, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const h = b64u(enc(JSON.stringify({typ: 'JWT', alg: 'ES256'}))), p = b64u(enc(JSON.stringify({aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://www.morganayacht.com'})));
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc(h + '.' + p));
  return h + '.' + p + '.' + b64u(sig);
}

// send an empty push; returns the HTTP status (404/410 = subscription gone)
export async function pushTo(env, sub) {
  const v = await vapid(env), aud = new URL(sub.endpoint).origin;
  try {
    const r = await fetch(sub.endpoint, {method: 'POST', body: new Uint8Array(0), headers: {TTL: '86400', Urgency: 'high', Authorization: `vapid t=${await jwt(v, aud)}, k=${v.pub}`}});
    return r.status;
  } catch (e) { return 0; }
}

// one record per person: {name, role, boats, subs:[{endpoint, keys}]}
export async function subscribe(env, me, sub) {
  if (!sub || !/^https:\/\//.test(sub.endpoint || '')) return false;
  const key = 'psub:' + me.name, rec = JSON.parse(await env.BOATS.get(key) || 'null') || {name: me.name, subs: []};
  rec.role = me.role; rec.boats = me.boats || null;
  rec.subs = [{endpoint: sub.endpoint, keys: sub.keys || {}}].concat(rec.subs.filter(s => s.endpoint !== sub.endpoint)).slice(0, 5);
  await env.BOATS.put(key, JSON.stringify(rec));
  return true;
}

export async function inbox(env, name) { return JSON.parse(await env.BOATS.get('inbox:' + name) || '[]'); }

// last push results, shown in staff settings so we can see whether phones are reachable
async function logPush(env, rows) {
  try { const log = JSON.parse(await env.BOATS.get('pushlog') || '[]'); await env.BOATS.put('pushlog', JSON.stringify(rows.concat(log).slice(0, 40))); } catch (e) {}
}
export async function pushLog(env) { return JSON.parse(await env.BOATS.get('pushlog') || '[]'); }
// returns true if at least one of the person's phones accepted the push
export async function deliver(env, rec, item) {
  const box = [item].concat((await inbox(env, rec.name)).filter(x => x.tag !== item.tag)).slice(0, 20);
  await env.BOATS.put('inbox:' + rec.name, JSON.stringify(box));
  const keep = [], rows = []; let ok = false;
  for (const s of rec.subs) {
    const st = await pushTo(env, s); if (st >= 200 && st < 300) ok = true;
    rows.push({t: Date.now(), name: rec.name, title: item.title, st, host: new URL(s.endpoint).host});
    if (st !== 404 && st !== 410) keep.push(s);
  }
  await logPush(env, rows);
  if (keep.length !== rec.subs.length) { rec.subs = keep; await env.BOATS.put('psub:' + rec.name, JSON.stringify(rec)); }
  return ok;
}
export async function listSubs(env) {
  const subs = []; let cursor;
  do { const r = await env.BOATS.list({prefix: 'psub:', cursor}); for (const k of r.keys) { const v = await env.BOATS.get(k.name); if (v) subs.push(JSON.parse(v)); } cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return subs;
}

const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const BOAT = {morgana: 'Morgana', portofino2: 'Portofino 2', coquette: 'Coquette'};
const hm = s => { const h = +s.slice(11, 13), m = s.slice(14, 16); return (h % 12 || 12) + (m !== '00' ? ':' + m : '') + ' ' + (h < 12 ? 'الصبح' : h < 16 ? 'الظهر' : h < 18 ? 'العصر' : h < 20 ? 'المغرب' : 'بالليل'); };
// Arabic text with English names: start right-to-left and isolate the English parts so numbers don't jump around
const RLM = '\u200F', iso = t => '\u2068' + t + '\u2069';
// English line under the Arabic one (every notification is in both languages)
const LRM = '\u200E', DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hmEn = s => { const h = +s.slice(11, 13), m = s.slice(14, 16); return (h % 12 || 12) + (m !== '00' ? ':' + m : '') + (h < 12 ? ' AM' : ' PM'); };
const dmEn = d => { const x = new Date(d + 'T12:00:00Z'); return DAYS_EN[x.getUTCDay()] + ' ' + x.getUTCDate() + '/' + (x.getUTCMonth() + 1); };

// Bookings from today to 2 days ahead → one notification per booking per person, sent right away at any hour.
export async function notifyDue(env, force = false) {
  const today = cairo(Date.now()).slice(0, 10);
  const subs = [];
  let cursor;
  do { const r = await env.BOATS.list({prefix: 'psub:', cursor}); for (const k of r.keys) { const v = await env.BOATS.get(k.name); if (v) subs.push(JSON.parse(v)); } cursor = r.list_complete ? null : r.cursor; } while (cursor);
  if (!subs.length) return {sent: 0, subs: 0};
  // a captain gets only his own boat(s) — taken from the current settings, so changing his boat applies at once
  const cfg = await getCfg(env), byName = Object.fromEntries(cfg.staff.map(s => [s.name, s]));
  for (const r of subs) { const s = byName[r.name]; if (!s) { r.subs = []; continue; } r.role = s.role || (s.admin ? 'admin' : 'staff'); if (r.role === 'captain') r.boats = s.boats || ['morgana']; }
  const bks = (await listBookings(env, today, addDays(today, 2))).filter(b => b.status !== 'cancelled' && b.status !== 'pending');
  let sent = 0;
  for (const b of bks) for (const rec of subs) {
    if (!rec.subs.length || (rec.role === 'captain' && !(rec.boats || ['morgana']).includes(b.boat))) continue;
    const mark = `pn:${b.id}:${rec.name}`, sig = b.date + b.start + b.end;
    if (await env.BOATS.get(mark) === sig) continue;
    const old = await env.BOATS.get(mark);
    const d = new Date(b.date + 'T12:00:00Z'), day = b.date === today ? 'النهارده' : b.date === addDays(today, 1) ? 'بكرة' : 'يوم ' + DAYS[d.getUTCDay()];
    const ok = await deliver(env, rec, {t: Date.now(), tag: b.id,
      title: RLM + (old ? '🔄 الرحلة اتغيّر ميعادها · ' : '⛵ عندك رحلة ') + day + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + ' · ' + iso(old ? 'Trip time changed' : 'Trip ' + (b.date === today ? 'today' : b.date === addDays(today, 1) ? 'tomorrow' : dmEn(b.date))),
      body: RLM + `من ${hm(b.start)} لـ ${hm(b.end)} · ${iso(BOAT[b.boat] || b.boat)} · ${iso(b.name || '')}${b.guests ? ' · ' + b.guests + ' أفراد' : ''}` +
        '\n' + LRM + `${hmEn(b.start)} – ${hmEn(b.end)} · ${BOAT[b.boat] || b.boat} · ${b.name || ''}${b.guests ? ' · ' + b.guests + ' guests' : ''}`});
    if (ok) { await env.BOATS.put(mark, sig, {expirationTtl: 20 * 86400}); sent++; }   // not accepted → tried again next time
  }
  return {sent, subs: subs.length};
}

// ---- staff app: a notification to every staff member's phone for each new / paid-online / cancelled booking
const dm = d => { const x = new Date(d + 'T12:00:00Z'); return DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + '/' + (x.getUTCMonth() + 1); };
export function bookingNote(b, kind, by) {
  const head = {new: '🆕 حجز جديد', paid: '💳 حجز أونلاين اتدفع', cancel: '❌ حجز اتلغى', web: '🌐 حجز من الموقع مستني الدفع'}[kind] || '📅 حجز';
  const headEn = {new: 'New booking', paid: 'Paid online', cancel: 'Booking cancelled', web: 'Website booking awaiting payment'}[kind] || 'Booking';
  return {t: Date.now(), tag: 'bk-' + b.id + '-' + kind,
    title: RLM + head + ' · ' + iso(headEn + ' · ' + (BOAT[b.boat] || b.boatName || b.boat)),
    body: RLM + `${dm(b.date)} · من ${hm(b.start)} لـ ${hm(b.end)} · ${iso(b.name || '')}${b.total ? ' · ' + Number(b.total).toLocaleString('en-US') + ' ج' : ''}${by ? ' · سجّله ' + iso(by) : ''}` +
      '\n' + LRM + `${dmEn(b.date)} · ${hmEn(b.start)} – ${hmEn(b.end)} · ${b.name || ''}${b.total ? ' · ' + Number(b.total).toLocaleString('en-US') + ' EGP' : ''}${by ? ' · by ' + by : ''}`};
}
export async function notifyStaff(env, item, except) {
  try {
    const cfg = await getCfg(env), byName = Object.fromEntries(cfg.staff.map(s => [s.name, s]));
    for (const r of await listSubs(env)) {
      const s = byName[r.name];
      if (!r.subs.length || r.name === except || (s && s.role === 'captain')) continue;
      if (!s && r.role === 'captain') continue;
      await deliver(env, r, item);
    }
  } catch (e) {}
}

// the captain(s) of the booking's boat — used when a customer pays online, whatever the trip date
export async function notifyCaptains(env, item, boat) {
  try {
    const cfg = await getCfg(env), byName = Object.fromEntries(cfg.staff.map(s => [s.name, s]));
    for (const r of await listSubs(env)) {
      const s = byName[r.name];
      if (!s || s.role !== 'captain' || !r.subs.length || !(s.boats || ['morgana']).includes(boat)) continue;
      await deliver(env, r, item);
    }
  } catch (e) {}
}
