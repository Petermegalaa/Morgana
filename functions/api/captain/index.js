import {syncLedger} from '../../_sheet.js';
import {json, rid} from '../../_lib.js';
import {who, deny, listBookings, addDays, getCfg} from '../../_bk.js';
import {cleanEntry, listLedger, CATS} from '../../_ledger.js';
import {cairo} from '../../_receipt.js';
import {notifyDue} from '../../_push.js';

// The captain app started with a zero balance on this day; older bookings never show up as "waiting to be closed".
const START = '2026-12-04';

// GET /api/captain → the captain's trips, the ledger and the balance (captain or staff key)
//  - trips: bookings from START up to 2 days ahead (staff: 7 days) that are not closed yet, or closed but not settled yet
//  - once the captain "closes the account" (handover), every closing before it is settled and disappears from his phone
export async function onRequestGet({request, env, waitUntil}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const cap = me.role === 'captain';
  const today = cairo(Date.now()).slice(0, 10);
  const url = new URL(request.url);
  const from = url.searchParams.get('from') || (addDays(today, -45) > START ? addDays(today, -45) : START), to = url.searchParams.get('to') || addDays(today, cap ? 2 : 7);
  const [bks, led, cfg] = await Promise.all([listBookings(env, from, to), listLedger(env), getCfg(env)]);
  // a closing that didn't reach the Google Sheet last time is retried here; due trip notifications too
  if (await env.BOATS.get('sheetdirty')) waitUntil(syncLedger(env, null));
  waitUntil(notifyDue(env).catch(() => {}));
  const byB = Object.fromEntries(led.list.filter(e => e.bookingId).map(e => [e.bookingId, e]));
  const names = Object.fromEntries(bks.map(b => [b.id, b.name]));
  const trips = bks.filter(b => b.status !== 'cancelled' && (!cap || (me.boats || []).includes(b.boat)))
    .filter(b => !(byB[b.id] && byB[b.id].settled) || !cap)
    .map(b => ({id: b.id, boat: b.boat, date: b.date, start: b.start, end: b.end, trip: b.trip, kind: b.kind, name: b.name, phone: b.phone, phone2: b.phone2,
      guests: b.guests, total: b.total, paid: b.paid, rest: Math.max(0, (b.total || 0) - (b.paid || 0)), extras: b.extras || {}, note: b.note, status: b.status,
      closed: byB[b.id] ? byB[b.id].id : null, settled: !!(byB[b.id] && byB[b.id].settled)}));
  const withName = e => ({...e, bname: e.bookingId ? (names[e.bookingId] || e.bname || '') : ''});
  const open = led.list.filter(e => e.type !== 'handover' && !e.settled).map(withName).reverse();
  const ledger = (cap ? led.list.filter(e => e.type === 'handover').slice(-20) : led.list.slice(-80)).map(withName).reverse();
  return json({me: {name: me.name, role: me.role}, today, trips, open, ledger, balance: led.balance,
    cats: Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v.ar])), boats: cfg.boats.map(b => ({id: b.id, name: b.name}))});
}

// POST /api/captain  {type:'trip'|'expense'|'handover', ...}  or {action:'delete', id}
export async function onRequestPost({request, env, waitUntil}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const body = await request.json().catch(() => ({}));
  if (body.action === 'delete') {
    if (me.role === 'captain') return json({error: 'staff_only'}, 403);
    const led = await listLedger(env); const e = led.list.find(x => x.id === body.id);
    if (!e) return json({error: 'not_found'}, 404);
    await env.BOATS.delete(`lg:${e.date}:${e.id}`);
    if (e.type === 'handover') for (const x of led.list) if (x.settled === e.id) { delete x.settled; const {bal, ...rest} = x; await env.BOATS.put(`lg:${x.date}:${x.id}`, JSON.stringify(rest)); }
    await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, null));
    return json({ok: true});
  }
  if (body.action === 'settle') {   // staff: settle everything still open with an existing handover
    if (me.role === 'captain') return json({error: 'staff_only'}, 403);
    const led = await listLedger(env); const h = led.list.find(x => x.id === body.id && x.type === 'handover');
    if (!h) return json({error: 'not_found'}, 404);
    let n = 0; for (const x of led.list) if (x.type !== 'handover' && !x.settled && x.t <= h.t) { const {bal, ...rest} = x; rest.settled = h.id; await env.BOATS.put(`lg:${x.date}:${x.id}`, JSON.stringify(rest)); n++; }
    return json({ok: true, settled: n});
  }
  const e = cleanEntry(body, me);
  if (!e.date) return json({error: 'date'}, 400);
  if (e.type === 'handover' && !e.amount) return json({error: 'amount'}, 400);
  // one entry per booking: closing a trip again replaces the earlier closing
  const led = await listLedger(env);
  const prev = body.id ? led.list.find(x => x.id === body.id) : (e.bookingId ? led.list.find(x => x.bookingId === e.bookingId) : null);
  if (prev && me.role === 'captain' && (prev.by !== me.name || prev.settled || prev.type === 'handover')) return json({error: prev.settled || prev.type === 'handover' ? 'settled' : 'locked'}, 403);
  if (prev && prev.settled) e.settled = prev.settled;
  e.id = prev ? prev.id : rid(10); e.t = prev ? prev.t : Date.now(); e.by = prev ? prev.by : me.name;
  if (prev) { e.edited = {t: Date.now(), by: me.name}; await env.BOATS.delete(`lg:${prev.date}:${prev.id}`); }
  await env.BOATS.put(`lg:${e.date}:${e.id}`, JSON.stringify(e));
  // closing the account: every closing / expense recorded so far is settled by this handover (locked, hidden from the captain)
  if (e.type === 'handover' && !prev) {
    for (const x of led.list) if (x.type !== 'handover' && !x.settled) { const {bal, ...rest} = x; rest.settled = e.id; await env.BOATS.put(`lg:${x.date}:${x.id}`, JSON.stringify(rest)); }
  }
  // keep a copy of the closing on the booking (for the invoice / sheet)
  if (e.bookingId) {
    const d = await env.BOATS.get('bi:' + e.bookingId), key = d && `bk:${d}:${e.bookingId}`;
    const raw = key && await env.BOATS.get(key);
    if (raw) { const b = JSON.parse(raw); b.closeout = {id: e.id, cash: e.cash, insta: e.insta, spent: e.spent, by: e.by}; await env.BOATS.put(key, JSON.stringify(b)); }
  }
  await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, e));
  return json({ok: true, entry: e});
}
