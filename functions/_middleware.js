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
  if (html && request.method === 'GET' && !/^\/(staff|captain|invoice)/.test(p) && (bookingOpen(env) || await staffUnlocked(request, env))) res = bookLinks(res, p.startsWith('/en'));
  if (html && request.method === 'GET' && !/^\/(staff|captain|invoice|admin)/.test(p)) res = analytics(res, !url.hostname.endsWith('.pages.dev'), /^\/(en\/)?my\/?$|^\/pay\//.test(p), p);
  res = secure(res, html);
  if (!url.hostname.endsWith('.pages.dev')) return res;
  const r = new Response(res.body, res);
  r.headers.set('X-Robots-Tag', 'noindex');
  return r;
}

function bookLinks(res, en) {
  const href = en ? '/en/book' : '/book', label = en ? '💳 Book &amp; pay online' : '💳 احجز وادفع أونلاين', short = en ? '💳 Book online' : '💳 احجز أونلاين';
  return new HTMLRewriter()
    .on('head', {element(e) { e.append('<style>.nav .in>ul li.bkli a{color:#d9553b;font-weight:700}#mnav li.acli{border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}#mnav li.acli+li.acli{border-top:0}.nav .in>ul li.bkli a{white-space:nowrap}@media(max-width:1499px){.nav .in>ul li.bkli{display:none}}#mnav li.bkli a{color:#d9553b;font-weight:700}.ctas .btn.bkbtn{display:inline-flex;align-items:center;gap:6px}</style>', {html: true}); }})
    .on('nav#nav .in > ul > li:nth-child(2)', {element(e) { e.after(`<li class="bkli"><a href="${href}">${short}</a></li>`, {html: true}); }})
    .on('#mnav ul', {element(e) { e.append(`<li class="acli"><a href="${en ? '/en/my' : '/my'}" id="accl">👤 ${en ? 'Sign in' : 'تسجيل الدخول'}</a></li><li class="acli" id="acout" hidden><a href="#" id="acoutl">↩ ${en ? 'Sign out' : 'تسجيل الخروج'}</a></li>`, {html: true}); }})
    .on('body', {element(e) { e.append(`<script>(function(){var m=document.cookie.match(/(?:^|; )cu=([^;]*)/),a=document.getElementById('accl'),o=document.getElementById('acout');if(!a||!m)return;var n=decodeURIComponent(m[1]);a.textContent='👤 '+${JSON.stringify(en ? 'My account' : 'حسابي')}+(n&&n!=='✓'?' ('+n+')':'');o.hidden=false;document.getElementById('acoutl').onclick=function(ev){ev.preventDefault();fetch('/api/acct',{method:'POST',headers:{'content-type':'application/json'},body:'{"action":"logout"}'}).then(function(){try{google.accounts.id.disableAutoSelect()}catch(x){}location.href=${JSON.stringify(en ? '/en' : '/')}})}})()</script>`, {html: true}); }})
    .on('#mnav ul > li:nth-child(3)', {element(e) { e.after(`<li class="bkli"><a href="${href}">${label}</a></li><li class="myli"><a href="${en ? '/en/my' : '/my'}">${en ? '📋 My bookings' : '📋 حجوزاتي'}</a></li>`, {html: true}); }})
    .transform(res);
}

// Google Analytics 4 (+ Microsoft Clarity once its id is set) on public pages of the live site only.
// Events: call_click, whatsapp_click, begin_checkout (booking form sent), purchase (sent by /pay/return).
const GA_ID = 'G-SP9KSQYK7Q', CLARITY_ID = 'ztic6s9t5y';
// first-party "where did this customer come from" cookie → saved on online bookings (b.via)
const SRC = `<script>(function(){try{var q=new URLSearchParams(location.search),r=document.referrer,h='',v='';try{h=r?new URL(r).hostname:''}catch(e){}
var m=(q.get('utm_medium')||'').toLowerCase(),s=(q.get('utm_source')||'').toLowerCase(),paid=/^(cpc|ppc|paid|paidsocial|paid_social)$/.test(m);
if(q.get('gclid')||q.get('gbraid')||q.get('wbraid')||(paid&&/google/.test(s)))v='gads';
else if(paid&&/facebook|instagram|meta|fb|ig/.test(s))v='fbads';
else if(s)v='utm:'+s.slice(0,20);
else if(h&&h.indexOf(location.hostname.replace(/^www[.]/,''))<0&&!/kashier|accounts[.]google|pages[.]dev/.test(h)){if(/(^|[.])google[.]|bing[.]|yahoo[.]|duckduckgo[.]/.test(h))v='seo';else if(/facebook|instagram|fb[.]/.test(h)||q.get('fbclid'))v='social';else v='ref:'+h.slice(0,30)}
else if(q.get('fbclid'))v='social';
var c=document.cookie.match(/(?:^|; )src=([^;]*)/);if(v||!c)document.cookie='src='+encodeURIComponent(v||'direct')+';path=/;max-age=2592000;samesite=lax'}catch(e){}})()</script>`;
// private = pages that show a customer's own data (My bookings, payment result): no Clarity recordings,
// and Analytics gets the page path only (no query string with payment ids)
// Meta Pixel (Facebook/Instagram ads): page views, WhatsApp/call clicks (Contact), booking form (InitiateCheckout).
// Not on private pages (/my, /pay/*); the payment-success page only loads it so Purchase can be sent with a clean URL.
const PIXEL_ID = '276513159628286';
const PIX_BASE = `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`;
const PIX_PUBLIC = PIX_BASE + `fbq('init','${PIXEL_ID}');fbq('track','PageView');
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
if(/^tel:/i.test(h))fbq('track','Contact',{content_name:'call'});else if(h.indexOf('wa.me/')>-1||h.indexOf('whatsapp.com/')>-1)fbq('track','Contact',{content_name:'whatsapp'});},true);
document.addEventListener('submit',function(e){if(/^[/](en[/])?book[/]?$/.test(location.pathname))fbq('track','InitiateCheckout',{currency:'EGP'})},true);</script>`;
const PIX_RETURN = PIX_BASE + `fbq('init','${PIXEL_ID}');</script>`;
function analytics(res, live, priv, path = '') {
  const tag = (live ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}'${priv ? ",{page_location:location.origin+location.pathname,page_referrer:''}" : ''});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
if(/^tel:/i.test(h))gtag('event','call_click',{link_url:h,page_path:location.pathname});
else if(h.indexOf('wa.me/')>-1||h.indexOf('whatsapp.com/')>-1)gtag('event','whatsapp_click',{link_url:h.split('?')[0],page_path:location.pathname});},true);
document.addEventListener('submit',function(e){if(/^\\/(en\\/)?book\\/?$/.test(location.pathname))gtag('event','begin_checkout',{currency:'EGP'})},true);</script>`
    : '') + (live ? (!priv ? PIX_PUBLIC : /^[/]pay[/]return/.test(path) ? PIX_RETURN : '') : '') + SRC + (live && CLARITY_ID && !priv ? `<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${CLARITY_ID}");</script>` : '');
  return new HTMLRewriter().on('body', {element(e) { e.append(tag, {html: true}); }}).transform(res);
}

// security headers on every response (static files and functions alike)
function secure(res, html) {
  const r = new Response(res.body, res), h = r.headers;
  h.set('Strict-Transport-Security', 'max-age=31536000');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');   // staff/captain keys in links never leak to other sites
  h.set('Permissions-Policy', 'geolocation=(), microphone=(), payment=()');
  if (html) h.set('X-Frame-Options', 'SAMEORIGIN');               // no clickjacking of staff / booking / account pages
  return r;
}
