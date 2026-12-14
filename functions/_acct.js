// Customer accounts: "Sign in with Google" (no passwords stored). Google's ID token is verified here with Google's public keys;
// we keep a session cookie "cs" (HttpOnly). An account sees the bookings it made while signed in, plus bookings on mobile
// numbers it proved with a booking number (same proof as the lookup form), so typing someone else's number shows nothing.
import {json, rid, normPhone} from './_lib.js';
const DAY = 86400;
// public OAuth client id (project MorganaYacht) — not a secret; the client secret is never used
export const clientId = async env => env.GOOGLE_CLIENT_ID || '1012269225716-hg73egcf78ok5p8os2ki87d103a0mbpa.apps.googleusercontent.com';
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));

async function certs(env) {
  const c = await env.BOATS.get('gcerts', 'json');
  if (c && c.exp > Date.now()) return c.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  const keys = (await r.json()).keys;
  await env.BOATS.put('gcerts', JSON.stringify({keys, exp: Date.now() + 6 * 3600e3}));
  return keys;
}
export async function verifyGoogle(env, token) {
  const cid = await clientId(env);
  const [h, p, s] = String(token || '').split('.');
  if (!cid || !s) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(h))), body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const jwk = (await certs(env)).find(k => k.kid === head.kid);
  if (!jwk || head.alg !== 'RS256') return null;
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
  if (!ok || body.aud !== cid || !['accounts.google.com', 'https://accounts.google.com'].includes(body.iss) || body.exp * 1000 < Date.now() || !body.sub) return null;
  return {sub: 'g' + body.sub, email: body.email || '', name: body.name || '', pic: body.picture || ''};
}
const cookie = (v, age) => `cs=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
// readable companion cookie with just the first name, so every page's menu can show "signed in" without a server lookup
const nameCookie = (n, age) => `cu=${encodeURIComponent(String(n || '✓').split(' ')[0].slice(0, 24))}; Path=/; Secure; SameSite=Lax; Max-Age=${age}`;
export async function startSession(env, u) {
  const prev = await env.BOATS.get('acct:' + u.sub, 'json') || {phones: [], created: Date.now()};
  const acct = {...prev, sub: u.sub, email: u.email, name: u.name, pic: u.pic, last: Date.now()};
  await env.BOATS.put('acct:' + u.sub, JSON.stringify(acct));
  const tok = rid(24);
  await env.BOATS.put('cs:' + tok, u.sub, {expirationTtl: 90 * DAY});
  return {acct, setCookie: [cookie(tok, 90 * DAY), nameCookie(u.name, 90 * DAY)]};
}
export async function session(request, env) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)cs=([a-z0-9]{24})/);
  const sub = m && await env.BOATS.get('cs:' + m[1]);
  const acct = sub && await env.BOATS.get('acct:' + sub, 'json');
  return acct ? {acct, tok: m[1]} : null;
}
export async function endSession(env, s) { if (s) await env.BOATS.delete('cs:' + s.tok); return [cookie('x', 0), nameCookie('', 0)]; }
export const saveAcct = (env, a) => env.BOATS.put('acct:' + a.sub, JSON.stringify(a));

const BOAT = {morgana: 'Morgana', portofino2: 'Portofino 2', coquette: 'Coquette'};
export const cairoToday = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
export async function bookingsFor(env, match) {
  const today = cairoToday();
  const from = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10), to = new Date(Date.now() + 400 * 864e5).toISOString().slice(0, 10);
  // read the bookings in parallel (one by one was slow and made sign-in feel stuck)
  const keys = [];
  let cursor;
  do { const r = await env.BOATS.list({prefix: 'bk:', cursor}); for (const k of r.keys) { const d = k.name.slice(3, 13); if (d >= from && d <= to) keys.push(k.name); } cursor = r.list_complete ? null : r.cursor; } while (cursor);
  const all = [];
  for (let i = 0; i < keys.length; i += 40) all.push(...(await Promise.all(keys.slice(i, i + 40).map(k => env.BOATS.get(k, 'json')))).filter(Boolean));
  return all.filter(match)
    .filter(b => !(b.status === 'pending' && b.source === 'الموقع' && !b.paid && b.released))   // abandoned web checkouts
    .sort((a, b) => (a.start < b.start ? 1 : -1))
    .map(b => shape(b, today));
}
const shape = (b, today) => ({id: b.id, ref: b.id.slice(0, 6).toUpperCase(), date: b.date, start: b.start, end: b.end, boat: BOAT[b.boat] || b.boatName || 'Morgana',
      status: b.status, total: b.total, paid: b.paid || 0, deposit: b.deposit || Math.ceil((b.total || 0) / 2), past: b.date < today, invoice: `/invoice/${b.id}/${b.tok}`,
      pay: b.status === 'pending' && b.date >= today ? `/api/pay/kashier?id=${b.id}&tok=${b.tok}` : ''});
// Each account keeps the ids of its bookings (acct.bk), so "My bookings" reads only those instead of every booking.
// Accounts made before this get their list built once from a full scan.
export async function addBk(env, a, ...ids) {
  const set = new Set(a.bk || []); ids.forEach(i => i && set.add(i));
  if (set.size === (a.bk || []).length) return; a.bk = [...set]; await saveAcct(env, a);
}
export async function myBookings(env, a) {
  if (!a.bk) { const all = await bookingsFor(env, acctMatch(a)); a.bk = all.map(x => x.id); await saveAcct(env, a); return all; }
  const today = cairoToday(), rows = await Promise.all(a.bk.map(async id => { const d = await env.BOATS.get('bi:' + id); return d && env.BOATS.get(`bk:${d}:${id}`, 'json'); }));
  return rows.filter(Boolean).filter(b => !(b.status === 'pending' && b.source === 'الموقع' && !b.paid && b.released)).sort((x, y) => (x.start < y.start ? 1 : -1)).map(b => shape(b, today));
}
export async function linkPhone(env, a, p) { a.phones = [...new Set([...(a.phones || []), p])]; await env.BOATS.put('pa:' + p, a.sub); }   // staff bookings on this mobile join the account
export const acctMatch = a => b => (b.acct && b.acct === a.sub) || (a.phones || []).some(p => b.phone === p || b.phone2 === p);
export {json, normPhone};
