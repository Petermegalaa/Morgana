// Push bookings and the captain ledger to the owner's Google Sheet (Apps Script web app saved in cfg.sheet).
import {getCfg, listBookings} from './_bk.js';
import {listLedger} from './_ledger.js';
import {SITE} from './_lib.js';

async function hook(env) { const c = await getCfg(env); return c.sheet && c.sheet.url && c.sheet.secret ? c.sheet : null; }
async function post(h, body) {
  try {
    const r = await fetch(h.url, {method: 'POST', headers: {'content-type': 'text/plain'}, body: JSON.stringify({...body, secret: h.secret}), redirect: 'follow'});
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return {error: 'bad_reply', status: r.status, body: t.slice(0, 200)}; }
  } catch (e) { return {error: String(e).slice(0, 200)}; }
}
const XN = {rod: 'سنانير', bait: 'أطباق طعم', snorkel: 'نضارات سنوركلينج', meal_sea: 'وجبة بحري', meal_fish: 'وجبة سمك'};
export const sheetBooking = b => ({id: b.id, date: b.date, start: b.start, end: b.end, boat: b.boat, trip: b.trip, name: b.name, phone: b.phone, guests: b.guests,
  total: b.total, paid: b.paid, status: b.status, refund: b.refund, commission: b.commission, source: b.source, note: b.note, by: b.by,
  extras: Object.entries(b.extras || {}).filter(([, v]) => v > 0).map(([k, v]) => v + ' ' + (XN[k] || k)).join('، '),
  invoice: b.tok ? `${SITE}/invoice/${b.id}/${b.tok}` : ''});

export async function syncBookings(env, bookings, deleted = []) {
  const h = await hook(env); if (!h) return {skipped: true};
  return post(h, {kind: 'bookings', bookings: bookings.map(sheetBooking), deleted});
}
export async function syncLedger(env, changed) {
  const h = await hook(env); if (!h) return {skipped: true};
  const led = await listLedger(env);
  const bookings = {};
  for (const b of await listBookings(env, '2020-01-01', '2099-12-31')) bookings[b.id] = {name: b.name, total: b.total, paid: b.paid, status: b.status};
  let image = null;
  if (changed && changed.img) {
    const buf = await env.BOATS.get('lgimg:' + changed.img, 'arrayBuffer');
    if (buf) {
      const bytes = new Uint8Array(buf); let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      const who = changed.bookingId && bookings[changed.bookingId] ? bookings[changed.bookingId].name : (changed.type === 'expense' ? 'مصروف' : 'رحلة');
      image = {id: changed.img, name: `${changed.date} ${who} ${changed.img}.jpg`, data: btoa(s)};
    }
  }
  const M = {instapay: 'انستاباي', cash: 'كاش', bank: 'تحويل بنكي'};
  const list = led.list.map(e => ({...e, imgNew: !!(changed && e.id === changed.id && image),
    note: e.type === 'handover' ? ['لـ ' + (e.to || 'Peter'), M[e.method], e.note].filter(Boolean).join(' · ') : e.note}));
  return post(h, {kind: 'ledger', ledger: list, bookings, image});
}
export async function pingSheet(env) { const h = await hook(env); if (!h) return {error: 'no_url'}; return post(h, {kind: 'ping'}); }
