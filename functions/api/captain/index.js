import {syncLedger} from '../../_sheet.js';
import {json, rid} from '../../_lib.js';
import {who, deny, listBookings, addDays, getCfg} from '../../_bk.js';
import {cleanEntry, listLedger, CATS} from '../../_ledger.js';
import {cairo} from '../../_receipt.js';

// GET /api/captain → trips around today, the ledger and the balance (captain or staff key)
export async function onRequestGet({request, env, waitUntil}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const today = cairo(Date.now()).slice(0, 10);
  const url = new URL(request.url);
  const from = url.searchParams.get('from') || addDays(today, -3), to = url.searchParams.get('to') || addDays(today, 3);
  const [bks, led, cfg] = await Promise.all([listBookings(env, from, to), listLedger(env), getCfg(env)]);
  // a closing that didn't reach the Google Sheet last time is retried here
  if (await env.BOATS.get('sheetdirty')) waitUntil(syncLedger(env, null));
  const closed = Object.fromEntries(led.list.filter(e => e.bookingId).map(e => [e.bookingId, e.id]));
  const trips = bks.filter(b => b.status !== 'cancelled' && (me.role !== 'captain' || (me.boats || []).includes(b.boat)))
    .map(b => ({id: b.id, boat: b.boat, start: b.start, end: b.end, trip: b.trip, kind: b.kind, name: b.name, phone: b.phone, phone2: b.phone2,
      guests: b.guests, total: b.total, paid: b.paid, rest: Math.max(0, (b.total || 0) - (b.paid || 0)), extras: b.extras || {}, note: b.note, status: b.status, closed: closed[b.id] || null}));
  return json({me: {name: me.name, role: me.role}, today, trips, ledger: led.list.slice(-60).reverse(), balance: led.balance,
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
    await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, null));
    return json({ok: true});
  }
  const e = cleanEntry(body, me);
  if (!e.date) return json({error: 'date'}, 400);
  if (e.type === 'handover' && !e.amount) return json({error: 'amount'}, 400);
  // one entry per booking: closing a trip again replaces the earlier closing
  const led = await listLedger(env);
  const prev = body.id ? led.list.find(x => x.id === body.id) : (e.bookingId ? led.list.find(x => x.bookingId === e.bookingId) : null);
  if (prev && me.role === 'captain' && prev.by !== me.name) return json({error: 'locked'}, 403);
  e.id = prev ? prev.id : rid(10); e.t = prev ? prev.t : Date.now(); e.by = prev ? prev.by : me.name;
  if (prev) { e.edited = {t: Date.now(), by: me.name}; await env.BOATS.delete(`lg:${prev.date}:${prev.id}`); }
  await env.BOATS.put(`lg:${e.date}:${e.id}`, JSON.stringify(e));
  // keep a copy of the closing on the booking (for the invoice / sheet)
  if (e.bookingId) {
    const d = await env.BOATS.get('bi:' + e.bookingId), key = d && `bk:${d}:${e.bookingId}`;
    const raw = key && await env.BOATS.get(key);
    if (raw) { const b = JSON.parse(raw); b.closeout = {id: e.id, cash: e.cash, insta: e.insta, spent: e.spent, by: e.by}; await env.BOATS.put(key, JSON.stringify(b)); }
  }
  await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, e));
  return json({ok: true, entry: e});
}
