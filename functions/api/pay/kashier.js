// GET /api/pay/kashier?id=..&tok=..&lang=ar|en → sends the customer to Kashier's checkout for the full amount still due.
import {checkoutUrl, kashierReady} from '../../_kashier.js';
import {holds, clash} from '../../_bk.js';
import {session, addBk} from '../../_acct.js';
import {staffUnlocked} from '../../_gate.js';
export async function onRequestGet({request, env}) {
  const u = new URL(request.url), id = u.searchParams.get('id') || '', tok = u.searchParams.get('tok') || '';
  if (!kashierReady(env)) return new Response('Card payment is not set up yet', {status: 503});
  const date = await env.BOATS.get('bi:' + id);
  const raw = date && await env.BOATS.get(`bk:${date}:${id}`);
  const b = raw && JSON.parse(raw);
  if (!b || b.tok !== tok) return new Response('Not found', {status: 404});
  // checkout language: ?lang wins; else English for English bookings or non-Egyptian numbers
  const L = u.searchParams.get('lang') || (b.lang === 'en' || (b.lang !== 'ar' && b.phone && !String(b.phone).startsWith('20')) ? 'en' : 'ar');
  if (b.status !== 'pending') return Response.redirect(`${u.origin}/invoice/${b.id}/${b.tok}`, 302);
  // the 5-minute hold ran out: pay only if the day is still free (and hold it again); otherwise send them back to pick another day
  if (!holds(b)) {
    if (await clash(env, b)) {
      const en = L === 'en';
      return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;max-width:520px;margin:40px auto;padding:0 16px;text-align:center" dir="${en ? 'ltr' : 'rtl'}"><h2>${en ? 'Sorry, this day was just booked' : 'للأسف اليوم ده اتحجز'}</h2><p>${en ? 'Your 5-minute hold ended before payment. Please pick another day.' : 'مدة حجز اليوم (5 دقايق) خلصت قبل الدفع. اختار يوم تاني.'}</p><p><a href="${en ? '/en/book' : '/book'}">${en ? 'Book another day' : 'احجز يوم تاني'}</a></p></body>`, {status: 409, headers: {'content-type': 'text/html; charset=utf-8'}});
    }
    // re-hold for another 5 minutes, but only a few times: opening the link again and again must not block a day for free
    if ((b.rehold || 0) < 3) { b.created = Date.now(); b.rehold = (b.rehold || 0) + 1; delete b.released; }
  }
  const amount = Math.max(1, (b.deposit || b.total) - (b.paid || 0));   // online / payment-link bookings: deposit = full total
  const {url} = await checkoutUrl(env, b, u.origin, amount, L);
  const me = await session(request, env).catch(() => null);
  // payment link from staff: the customer signs in with Google first, so the booking stays in their account
  // sign-in is optional (customers complained); signed-in payers still get the booking in My bookings
  if (me && !b.acct) { b.acct = me.acct.sub; await addBk(env, me.acct, b.id); }   // paid while signed in → it shows under My bookings
  b.attempts = (b.attempts || 0) + 1;
  await env.BOATS.put(`bk:${date}:${id}`, JSON.stringify(b));
  return Response.redirect(url, 302);
}
