// POST /api/book/find {phone, ref} → the customer's bookings (no account needed).
// Proof of ownership = the mobile number + one booking number (on the WhatsApp confirmation, payment page and invoice).
import {json, normPhone, sha256} from '../../_lib.js';
import {listBookings} from '../../_bk.js';
const BOAT = {morgana: 'Morgana', portofino2: 'Portofino 2', coquette: 'Coquette'};
export async function onRequestPost({request, env}) {
  const body = await request.json().catch(() => ({}));
  const phone = normPhone(body.phone), ref = String(body.ref || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!phone || ref.length < 6) return json({error: 'invalid'}, 400);
  const ip = request.headers.get('cf-connecting-ip') || '0';
  const key = 'fip:' + (await sha256(ip)).slice(0, 16) + ':' + new Date().toISOString().slice(0, 10);
  const n = Number(await env.BOATS.get(key) || 0);
  if (n >= 10) return json({error: 'limit'}, 429);
  const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
  const from = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), to = new Date(Date.now() + 400 * 864e5).toISOString().slice(0, 10);
  const mine = (await listBookings(env, from, to)).filter(b => b.phone === phone || b.phone2 === phone);
  if (!mine.some(b => b.id.slice(0, ref.length) === ref)) {
    await env.BOATS.put(key, String(n + 1), {expirationTtl: 90000});
    return json({error: 'notfound'}, 404);
  }
  const cfgBoat = b => BOAT[b.boat] || b.boatName || 'Morgana';
  const list = mine.filter(b => !(b.status === 'pending' && b.source === 'الموقع' && !b.paid))   // abandoned web checkouts
    .sort((a, b) => (a.start < b.start ? 1 : -1))
    .map(b => ({ref: b.id.slice(0, 6).toUpperCase(), date: b.date, start: b.start, end: b.end, boat: cfgBoat(b), status: b.status, total: b.total, paid: b.paid || 0, deposit: b.deposit || Math.ceil((b.total || 0) / 2),
      past: b.date < today, invoice: `/invoice/${b.id}/${b.tok}`, pay: b.status === 'pending' && b.date >= today ? `/api/pay/kashier?id=${b.id}&tok=${b.tok}` : ''}));
  return json({ok: true, list});
}
