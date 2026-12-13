import {gate, bookingOpen, staffUnlocked} from './_gate.js';
import {wrapKV} from './_kvix.js';
// 1) Hidden features (booking / marketplace) stay closed on the live site until their flag is on.
// 2) When online booking is open (test site, or live once BOOKING_PUBLIC=1 — or a staff member previewing on live),
//    every page gets a "book & pay online" entry: in the menu and as the first hero button. The SEO pages and their links stay as they are.
// 3) Keep the pages.dev copies (test/preview) out of Google; the live domain is unaffected.
export async function onRequest({request, env, next}) {
  env.BOATS = wrapKV(env.BOATS);   // index-backed list() to stay well inside the free KV limits
  const blocked = await gate(request, env);
  if (blocked) return blocked;
  let res = await next();
  const url = new URL(request.url), p = decodeURIComponent(url.pathname);
  const html = (res.headers.get('content-type') || '').includes('text/html');
  if (html && request.method === 'GET' && !/^\/(en\/)?book\/?$|^\/(staff|captain|invoice)/.test(p) && (bookingOpen(env) || await staffUnlocked(request, env))) res = bookLinks(res, p.startsWith('/en'));
  if (!url.hostname.endsWith('.pages.dev')) return res;
  const r = new Response(res.body, res);
  r.headers.set('X-Robots-Tag', 'noindex');
  return r;
}

function bookLinks(res, en) {
  const href = en ? '/en/book' : '/book', label = en ? '💳 Book &amp; pay online' : '💳 احجز وادفع أونلاين', short = en ? '💳 Book online' : '💳 احجز أونلاين';
  let hero = false;
  return new HTMLRewriter()
    .on('head', {element(e) { e.append('<style>.nav .in>ul li.bkli a{color:#d9553b;font-weight:700}.nav .in>ul li.bkli a{white-space:nowrap}@media(max-width:1499px){.nav .in>ul li.bkli{display:none}}#mnav li.bkli a{color:#d9553b;font-weight:700}.ctas .btn.bkbtn{display:inline-flex;align-items:center;gap:6px}</style>', {html: true}); }})
    .on('nav#nav .in > ul > li:nth-child(2)', {element(e) { e.after(`<li class="bkli"><a href="${href}">${short}</a></li>`, {html: true}); }})
    .on('#mnav ul > li:nth-child(3)', {element(e) { e.after(`<li class="bkli"><a href="${href}">${label}</a></li><li class="myli"><a href="${en ? '/en/my' : '/my'}">${en ? '📋 My bookings' : '📋 حجوزاتي'}</a></li>`, {html: true}); }})
    .on('.ctas', {element(e) { if (hero) return; hero = true; e.prepend(`<a class="btn coral bkbtn" href="${href}">${label}</a>`, {html: true}); }})
    .transform(res);
}
