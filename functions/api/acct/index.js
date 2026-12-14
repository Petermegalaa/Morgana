// GET  /api/acct            → {user, bookings, clientId}  (user null when signed out)
// POST /api/acct {action:'google', credential}            → sign in with Google
// POST /api/acct {action:'phone', phone}                    → save the mobile used to pre-fill bookings
// POST /api/acct {action:'link', phone, ref}                → add bookings on that mobile (proved with one booking number)
// POST /api/acct {action:'logout'}
import {json, normPhone, clientId, verifyGoogle, startSession, session, endSession, saveAcct, bookingsFor, acctMatch, myBookings, addBk, linkPhone} from '../../_acct.js';
import {sha256} from '../../_lib.js';
const pub = a => ({name: a.name, email: a.email, pic: a.pic, phone: a.phone || '', phones: (a.phones || []).map(p => '0' + p.slice(2))});
const withCookie = (r, c) => { [].concat(c).forEach(x => r.headers.append('set-cookie', x)); return r; };
export async function onRequestGet({request, env}) {
  const s = await session(request, env), cid = await clientId(env);
  if (!s) return json({user: null, clientId: cid});
  return json({user: pub(s.acct), clientId: cid, bookings: await myBookings(env, s.acct)});
}
export async function onRequestPost({request, env}) {
  const body = await request.json().catch(() => ({}));
  if (body.action === 'google') {
    const u = await verifyGoogle(env, body.credential).catch(() => null);
    if (!u) return json({error: 'google'}, 401);
    const {acct, setCookie} = await startSession(env, u);
    return withCookie(json({user: pub(acct), bookings: await myBookings(env, acct)}), setCookie);
  }
  const s = await session(request, env);
  if (body.action === 'logout') return withCookie(json({ok: true}), await endSession(env, s));
  if (!s) return json({error: 'login'}, 401);
  const a = s.acct;
  if (body.action === 'phone') {
    const p = normPhone(body.phone); if (!p) return json({error: 'phone'}, 400);
    const same = a.phone === '0' + p.slice(2);
    a.phone = '0' + p.slice(2); await saveAcct(env, a);
    const other = same || (a.phones || []).includes(p) ? 0 : (await bookingsFor(env, b => (b.phone === p || b.phone2 === p) && b.acct !== a.sub)).length;   // count only; details need a booking number
    return json({user: pub(a), other});
  }
  if (body.action === 'link') {
    const p = normPhone(body.phone), ref = String(body.ref || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!p || ref.length < 6) return json({error: 'invalid'}, 400);
    const key = 'fip:' + (await sha256(a.sub)).slice(0, 16) + ':' + new Date().toISOString().slice(0, 10), n = Number(await env.BOATS.get(key) || 0);
    if (n >= 10) return json({error: 'limit'}, 429);
    const mine = await bookingsFor(env, b => b.phone === p || b.phone2 === p);
    if (!mine.some(b => b.ref.toLowerCase() === ref.slice(0, 6))) { await env.BOATS.put(key, String(n + 1), {expirationTtl: 90000}); return json({error: 'notfound'}, 404); }
    await linkPhone(env, a, p); if (!a.phone) a.phone = '0' + p.slice(2);
    await addBk(env, a, ...mine.map(b => b.id));   // saves the account too
    await saveAcct(env, a);
    return json({user: pub(a), bookings: await myBookings(env, a)});
  }
  return json({error: 'action'}, 400);
}
