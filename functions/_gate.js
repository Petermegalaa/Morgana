// Features that exist on the live site but stay hidden until switched on with an env flag.
// BOOKING_PUBLIC="1" opens online booking/payment; MARKET_PUBLIC="1" opens the boats-for-sale marketplace.
// While hidden, staff can still open /book with ?k=<staff key> once (a cookie keeps it for 30 days).
import {who} from './_bk.js';

// (the card-payment link /api/pay/kashier?id=&tok= stays open: it only works for an existing booking with its secret token,
//  so staff can send customers a payment link before online booking is public)
const BOOK = [/^\/(en\/)?book\/?$/, /^\/api\/book(\/|$)/];
const MARKET = [/^\/sell-your-boat/, /^\/boats-for-sale\/[^/]+/, /^\/sitemap-boats\.xml$/, /^\/api\/boats(\/|$)/];

export const bookingOpen = env => env.BOOKING_PUBLIC === '1';
export const marketOpen = env => env.MARKET_PUBLIC === '1';

async function keyOk(env, k) {
  return !!k && k.length >= 16 && !!(await who(env, {headers: new Headers({'x-key': k})}));
}
function cookieKey(request) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)mk=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}
// a staff member who opened the hidden booking page once (cookie) sees the booking links on the live site too
export async function staffUnlocked(request, env) { const k = cookieKey(request); return !!k && keyOk(env, k); }
async function notFound(env, request) {
  const r = await env.ASSETS.fetch(new URL('/404', request.url));
  return new Response(r.body, {status: 404, headers: {'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex'}});
}

// Returns a Response when the request must be blocked/redirected, or null to continue.
export async function gate(request, env) {
  const url = new URL(request.url), p = decodeURIComponent(url.pathname);
  // the test copy shares the live bookings storage and uses Kashier TEST mode (fake cards): only staff may book or pay there,
  // otherwise anyone could confirm a real day on the live calendar with a test card number
  if (url.hostname.endsWith('.pages.dev') && /^\/(en\/)?book\/?$|^\/api\/(book|pay|acct)(\/|$)|^\/pay\//.test(p) && !p.startsWith('/api/pay/kashier-webhook') && !(await keyOk(env, cookieKey(request)))) {
    const qk = url.searchParams.get('k');
    if (qk && await keyOk(env, qk)) { url.searchParams.delete('k'); return new Response(null, {status: 302, headers: {location: url.pathname + url.search, 'set-cookie': `mk=${encodeURIComponent(qk)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}}); }
    return p.startsWith('/api/') ? new Response(JSON.stringify({error: 'test_site_staff_only'}), {status: 403, headers: {'content-type': 'application/json'}}) : notFound(env, request);
  }
  if (!marketOpen(env) && MARKET.some(r => r.test(p))) {
    // the boat-listing images stay reachable for already-stored listings only through staff tools
    return p.startsWith('/api/') ? new Response(JSON.stringify({error: 'closed'}), {status: 403, headers: {'content-type': 'application/json'}}) : notFound(env, request);
  }
  if (!bookingOpen(env) && BOOK.some(r => r.test(p))) {
    const qk = url.searchParams.get('k');
    if (qk && await keyOk(env, qk)) {
      url.searchParams.delete('k');
      return new Response(null, {status: 302, headers: {location: url.pathname + url.search,
        'set-cookie': `mk=${encodeURIComponent(qk)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}});
    }
    if (await keyOk(env, cookieKey(request))) return null;
    return p.startsWith('/api/') ? new Response(JSON.stringify({error: 'closed'}), {status: 403, headers: {'content-type': 'application/json'}}) : notFound(env, request);
  }
  return null;
}
