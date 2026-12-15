// /my and /en/my — "My bookings". Customers sign in with Google; their bookings show here on any device.
// Fallback (collapsed): find bookings with the mobile number + one booking number, for people who booked on WhatsApp.
const WA = '201028816191';
const T = {
  ar: {title: 'حجوزاتي | Morgana Yacht', h1: 'حجوزاتي', lead: 'تابع رحلاتك، حالة الدفع والفاتورة في مكان واحد.',
    gin: 'سجّل دخول عشان تشوف حجوزاتك', gb: ['حالة كل حجز: مؤكد ولا مستني الدفع', 'المدفوع والباقي يوم الرحلة', 'الفاتورة وتفاصيل الرحلة في أي وقت'], gnote: 'دوسة واحدة بحساب جوجل، من غير باسورد جديد.',
    alt: 'حجزت على واتساب ومش عايز تسجّل؟ دوّر برقم الموبايل ورقم الحجز', phone: 'رقم الموبايل اللي حجزت بيه', ref: 'رقم الحجز',
    refh: 'موجود في رسالة التأكيد على واتساب أو الفاتورة: 6 حروف وأرقام.', go: 'اعرض حجوزاتي', lost: 'مش فاكر رقم الحجز؟ ابعتلنا على واتساب',
    none: 'مفيش حجوزات بالرقمين دول. اتأكد منهم أو ابعتلنا على واتساب.', limit: 'محاولات كتير النهارده، ابعتلنا على واتساب.', net: 'في مشكلة في الاتصال، جرب تاني.',
    hi: 'أهلًا', out: 'خروج', up: 'رحلاتك الجاية', past: 'رحلات سابقة', empty: 'لسه مفيش حجوزات على حسابك.', eadd: 'حجزت قبل كده على واتساب أو بإيميل تاني؟ ضيف حجزك برقم الموبايل ورقم الحجز', book: 'احجز رحلة',
    inv: 'الفاتورة', pay: 'ادفع العربون', st: {confirmed: 'مؤكد', pending: 'مستني الدفع', cancelled: 'ملغي', done: 'تمت'},
    dep: 'المطلوب دلوقتي (العربون)', paid: 'المدفوع', rest: 'الباقي يوم الرحلة', total: 'الإجمالي', cur: 'جنيه', from: 'من', to: 'لـ',
    more: 'حاجات تانية', myp: 'رقم موبايلك (بنملا بيه بيانات الحجز)', save: 'حفظ', saved: 'اتحفظ ✓',
    found: 'لقينا {n} حجز على الرقم ده. اكتب رقم أي حجز منهم تحت عشان ينضافوا لحسابك.', link: 'ضيف حجز قديم لحسابك (رقم الموبايل + رقم الحجز)', linkb: 'ضيف',
    pnext: 'سجّل دخول الأول عشان تكمّل الدفع، وبعدها هتلاقي حجزك هنا دايمًا.', gerr: 'تسجيل الدخول ما نجحش، جرب تاني.', signing: 'بنسجّل دخولك ونجيب حجوزاتك…', back: 'English', backHref: '/en/my', bookHref: '/book'},
  en: {title: 'My bookings | Morgana Yacht', h1: 'My bookings', lead: 'Your trips, payment status and invoices in one place.',
    gin: 'Sign in to see your bookings', gb: ['Status of every booking: confirmed or awaiting payment', 'What you paid and what is left for the day', 'Your invoice and trip details any time'], gnote: 'One tap with your Google account — no new password.',
    alt: 'Booked on WhatsApp and prefer not to sign in? Find it with your mobile and booking number', phone: 'Mobile number used for the booking', ref: 'Booking number',
    refh: 'It is on the WhatsApp confirmation and the invoice: 6 letters and digits.', go: 'Show my bookings', lost: 'Forgot your booking number? Message us on WhatsApp',
    none: 'No bookings match these numbers. Please check them or message us on WhatsApp.', limit: 'Too many attempts today, please message us on WhatsApp.', net: 'Connection problem, please try again.',
    hi: 'Hi', out: 'Sign out', up: 'Upcoming trips', past: 'Past trips', empty: 'No bookings on your account yet.', eadd: 'Booked before on WhatsApp or with another email? Add it with your mobile and booking number', book: 'Book a trip',
    inv: 'Invoice', pay: 'Pay the deposit', st: {confirmed: 'Confirmed', pending: 'Awaiting payment', cancelled: 'Cancelled', done: 'Done'},
    dep: 'Due now (deposit)', paid: 'Paid', rest: 'Due on the day', total: 'Total', cur: 'EGP', from: '', to: '–',
    more: 'More', myp: 'Your mobile number (used to fill in bookings)', save: 'Save', saved: 'Saved ✓',
    found: 'We found {n} booking(s) on this number. Enter any one booking number below to add them to your account.', link: 'Add an older booking (mobile + booking number)', linkb: 'Add',
    pnext: 'Please sign in first to continue to payment — your booking will then always be here.', gerr: 'Sign-in failed, please try again.', signing: 'Signing you in and loading your bookings…', back: 'عربي', backHref: '/my', bookHref: '/en/book'},
};
export async function myPage(request, env, L) {
  const t = T[L], ar = L === 'ar';
  const tpl = await (await env.ASSETS.fetch(new URL(ar ? '/' : '/en', request.url))).text();
  const form = (id, btn) => `<form id="${id}" class="ff" autocomplete="on"><div class="r2"><label>${t.phone}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" required></label>
<label>${t.ref}<input name="ref" autocapitalize="characters" maxlength="10" placeholder="K7Q2MX" dir="ltr" required class="refi"></label></div>
<p class="hint">${t.refh}</p><button class="btn coral">${btn}</button><p class="msg" aria-live="polite"></p></form>`;
  const main = `<main id="top"><section class="blk g my"><div class="in mw">
<h1>${t.h1}</h1><p class="lead">${t.lead}</p>
<p class="pnext" id="pnext" hidden>🔐 ${t.pnext}</p>
<div id="load" class="sk"><div></div><div></div></div>
<div id="signing" class="signing" hidden><span class="spin"></span><b>${t.signing}</b></div>
<div id="out" hidden>
 <div class="hero2"><h2>${t.gin}</h2><ul>${t.gb.map(x => `<li>${x}</li>`).join('')}</ul><div id="gbtn"></div><p class="hint">${t.gnote}</p><p class="msg" id="gerr"></p></div>
 <details class="alt" id="altd"><summary>${t.alt}</summary>${form('ff', t.go)}<p class="hint"><a href="https://wa.me/${WA}" target="_blank" rel="noopener">${t.lost}</a></p><div id="res" class="lst"></div></details>
</div>
<div id="in" hidden>
 <div class="who"><img id="gpic" alt="" referrerpolicy="no-referrer"><div><b id="gname"></b><small id="gmail"></small></div></div>
 <h2 id="uph">${t.up}</h2><div id="upl" class="lst"></div>
 <div class="empty" id="empty" hidden><p>${t.empty}</p><a class="btn coral" href="${t.bookHref}">${t.book}</a><button type="button" class="lnk2" id="eadd">${t.eadd}</button></div>
 <h2 id="pah" hidden>${t.past}</h2><div id="pal" class="lst"></div>
 <details class="alt" id="mored"><summary>${t.more}</summary>
  <label class="one">${t.myp}<span><input id="gph" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"><button type="button" class="btn line" id="gphs">${t.save}</button></span></label><p class="msg ok" id="gphm"></p>
  <h3>${t.link}</h3>${form('lf', t.linkb)}
 </details>
</div>
</div></section></main>
<style>
.my .mw{max-width:720px;margin:0 auto;padding-top:110px}.my h1{margin:0 0 4px}.my .lead{margin:0 0 18px}
.my h2{font-size:1.2rem;margin:26px 0 10px}.my h3{font-size:1rem;margin:18px 0 6px}
.hero2{background:var(--shell);border-radius:22px;padding:22px 22px 14px}.hero2 h2{margin:0 0 10px;font-size:1.35rem}.hero2 ul{margin:0 0 16px;padding:0;list-style:none;display:grid;gap:8px}
.hero2 li{display:flex;gap:10px;align-items:flex-start}.hero2 li::before{content:'✓';color:#1e8e3e;font-weight:800}#gbtn{min-height:46px}
.my .hint{font-size:.88rem;color:var(--mute);margin:8px 0}.my .msg{font-weight:700;color:var(--coral);margin:8px 0 0}.my .msg.ok{color:#1e8e3e}.my .msg:empty{display:none}
.alt{margin-top:16px;border:1px solid color-mix(in srgb,var(--mute) 25%,transparent);border-radius:16px;padding:12px 16px}.alt summary{cursor:pointer;font-weight:600;color:var(--ink)}.alt[open] summary{margin-bottom:10px}
.my label{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:.95rem}.my .r2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.my input{font:inherit;padding:12px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--mute) 40%,transparent);background:var(--salt);color:var(--ink);min-width:0}
.my .refi{text-transform:uppercase;letter-spacing:2px}.my .btn{border:0;cursor:pointer}.my .btn.line{border:1px solid var(--deep,#243f3b);background:transparent;color:var(--ink)}
.my .one span{display:flex;gap:8px}.my .one input{flex:1}
.who{margin-bottom:4px;display:flex;align-items:center;gap:12px;background:var(--shell);border-radius:18px;padding:12px 16px}.who img{width:44px;height:44px;border-radius:50%;object-fit:cover}.who img:not([src]){display:none}
.who div{flex:1;min-width:0}.who b{display:block}.who small{display:block;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lnk{font:inherit;background:none;border:1px solid color-mix(in srgb,var(--mute) 40%,transparent);border-radius:999px;padding:7px 14px;color:var(--ink);cursor:pointer}
.lst{display:grid;gap:12px}.bkc{background:var(--shell);border-radius:18px;padding:16px;border-inline-start:5px solid #1e8e3e}.bkc.p{border-color:#d32f2f}.bkc.x,.bkc.o{border-color:#9aa5a2;opacity:.85}
.bkc .t{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.bkc .d{font-size:1.1rem;font-weight:700}.bkc .s bdi{white-space:nowrap}.bkc .s{color:var(--mute);font-size:.92rem;margin-top:2px}
.pill{flex:none;font-size:.8rem;font-weight:700;padding:4px 11px;border-radius:999px;color:#fff;background:#1e8e3e}.pill.p{background:#d32f2f}.pill.x,.pill.o{background:#6b7774}
.bkc .m{display:flex;flex-wrap:wrap;gap:6px 18px;margin:12px 0 0;font-size:.92rem}.bkc .m b{font-weight:700}
.bkc .a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.bkc .a a{font-size:.92rem;padding:9px 16px;border-radius:999px;text-decoration:none;font-weight:700;border:1px solid color-mix(in srgb,var(--mute) 40%,transparent);color:var(--ink)}
.bkc .a a.pay{background:#d32f2f;border-color:#d32f2f;color:#fff}
.empty{background:var(--shell);border-radius:18px;padding:18px;text-align:center;margin-top:14px}.empty .lnk2{display:block;margin-top:12px;font-size:.9rem;color:var(--mute);background:none;border:0;font:inherit;cursor:pointer;text-decoration:underline;width:100%}.empty p{margin:0 0 12px}
.pnext{background:#fdecea;border-inline-start:4px solid #d32f2f;border-radius:12px;padding:12px 14px;font-weight:600}
.sk div{height:84px;border-radius:18px;background:var(--shell);margin-bottom:12px;animation:skp 1.2s ease-in-out infinite}@keyframes skp{50%{opacity:.55}}
.signing{display:flex;align-items:center;gap:12px;background:var(--shell);border-radius:18px;padding:22px;font-size:1.05rem}.spin{width:26px;height:26px;border-radius:50%;border:3px solid color-mix(in srgb,var(--mute) 30%,transparent);border-top-color:#1a73e8;animation:spn .8s linear infinite;flex:none}@keyframes spn{to{transform:rotate(360deg)}}
.my [hidden]{display:none!important}
@media(max-width:560px){.my .r2{grid-template-columns:1fr}.my .mw{padding-top:96px}}
</style>
<script>(function(){
var L=${JSON.stringify(L)},T=${JSON.stringify({dep: t.dep, st: t.st, inv: t.inv, pay: t.pay, paid: t.paid, rest: t.rest, total: t.total, cur: t.cur, from: t.from, to: t.to, none: t.none, limit: t.limit, net: t.net, hi: t.hi, saved: t.saved, found: t.found, gerr: t.gerr})};
function $(i){return document.getElementById(i)}
try{localStorage.removeItem('mybk')}catch(e){}
var NX=new URLSearchParams(location.search).get('next')||'';if(NX.indexOf('/api/pay/kashier?')!==0)NX='';if(NX)$('pnext').hidden=false;
var loc=L==='en'?'en-GB':'ar-EG-u-nu-latn';
function fd(d){return new Date(d+'T12:00').toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function hm(s){if(!s)return '';var h=+s.slice(11,13),m=s.slice(14,16);if(L==='en')return (h%12||12)+(m!=='00'?':'+m:'')+(h<12?' AM':' PM');return (h%12||12)+(m!=='00'?':'+m:'')+(h<12?' الصبح':h<15?' الظهر':h<18?' العصر':' بالليل')}
function money(n){return Number(n||0).toLocaleString('en-US')+' '+T.cur}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function card(x){var k=x.status==='cancelled'?'x':x.past?'o':x.status==='pending'?'p':'';var c=el('div','bkc '+k),t=el('div','t'),l=el('div');
 l.append(el('div','d',fd(x.date)));var s=el('div','s');s.append(el('bdi',null,x.boat),document.createTextNode(' · '),el('bdi',null,'No. '+x.ref));l.append(s);
 if(x.start){l.append(el('div','s',(T.from?T.from+' ':'')+hm(x.start)+' '+T.to+' '+hm(x.end)))}
 t.append(l,el('span','pill '+k,x.status==='confirmed'&&x.past?T.st.done:T.st[x.status]||x.status));c.append(t);
 if(x.total&&x.status!=='cancelled'){var m=el('div','m');m.innerHTML='';(x.past?[[T.total,x.total]]:x.status==='pending'?[[T.total,x.total],[T.dep,Math.max(0,(x.deposit||0)-x.paid)]]:[[T.total,x.total],[T.paid,x.paid],[T.rest,Math.max(0,x.total-x.paid)]]).forEach(function(r){var i=el('span');i.append(document.createTextNode(r[0]+': '),el('b',null,money(r[1])));m.append(i)});c.append(m)}
 var a=el('div','a');if(x.pay){var p=el('a','pay','💳 '+T.pay);p.href=x.pay+'&lang='+L;a.append(p)}var v=el('a',null,'🧾 '+T.inv);v.href=x.invoice;a.append(v);c.append(a);return c}
function list(bk){var by=function(a,b){return a.date<b.date?-1:a.date>b.date?1:0},up=(bk||[]).filter(function(x){return !x.past&&x.status!=='cancelled'}).sort(by),pa=(bk||[]).filter(function(x){return x.past||x.status==='cancelled'}).sort(by).reverse();
 $('upl').innerHTML='';$('pal').innerHTML='';up.forEach(function(x){$('upl').append(card(x))});pa.forEach(function(x){$('pal').append(card(x))});
 $('empty').hidden=!!up.length;$('uph').hidden=!up.length&&!pa.length?true:false;$('pah').hidden=!pa.length}
function show(j){var u=j.user;if(NX){$('out').hidden=true;$('signing').hidden=false;location.replace(NX);return}$('load').hidden=true;$('out').hidden=true;$('in').hidden=false;
 $('gname').textContent=T.hi+' '+(u.name||'');$('gmail').textContent=u.email||'';if(u.pic)$('gpic').src=u.pic;$('gph').value=u.phone||'';list(j.bookings);
 if(!/(?:^|; )cu=/.test(document.cookie))document.cookie='cu='+encodeURIComponent((u.name||'✓').split(' ')[0])+'; Path=/; Secure; SameSite=Lax; Max-Age=7776000';try{localStorage.setItem('mbname',u.name||'');if(u.phone)localStorage.setItem('mbphone',u.phone)}catch(e){}}
function post(b){return fetch('/api/acct',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function lookup(fm,url,done){fm.onsubmit=async function(e){e.preventDefault();var m=fm.querySelector('.msg'),b=fm.querySelector('button');m.textContent='';b.disabled=true;
 try{var j=await (await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'link',phone:fm.phone.value,ref:fm.ref.value})})).json();
  if(j.ok||j.user){done(j);fm.reset()}else m.textContent=j.error==='limit'?T.limit:T.none}catch(err){m.textContent=T.net}b.disabled=false}}
lookup($('ff'),'/api/book/find',function(j){$('res').innerHTML='';j.list.forEach(function(x){$('res').append(card(x))})});
lookup($('lf'),'/api/acct',function(j){list(j.bookings);$('gphm').textContent=T.saved;scrollTo({top:0,behavior:'smooth'})});
$('eadd').onclick=function(){$('mored').open=true;$('lf').scrollIntoView({behavior:'smooth',block:'center'});$('lf').phone.focus()};
$('gphs').onclick=async function(){var j=await post({action:'phone',phone:$('gph').value});$('gphm').textContent=j.user?(j.other?T.found.replace('{n}',j.other):T.saved):'✗';
 if(j.other){$('lf').phone.value=$('gph').value;$('lf').ref.focus()}if(j.user&&j.user.phone)try{localStorage.setItem('mbphone',j.user.phone)}catch(e){}};
fetch('/api/acct').then(function(r){return r.json()}).then(function(j){if(j.user)return show(j);$('load').hidden=true;$('out').hidden=false;if(NX)$('altd').hidden=true;if(!j.clientId)return;
 var s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=function(){google.accounts.id.initialize({client_id:j.clientId,ux_mode:'popup',callback:async function(c){$('gerr').textContent='';$('out').hidden=true;$('signing').hidden=false;try{var k=await post({action:'google',credential:c.credential});if(k.user){$('signing').hidden=true;show(k)}else throw 0}catch(e){$('signing').hidden=true;$('out').hidden=false;$('gerr').textContent=T.gerr}}});
  google.accounts.id.renderButton($('gbtn'),{theme:'filled_blue',size:'large',shape:'pill',text:'continue_with',locale:L==='en'?'en':'ar',width:Math.min(340,$('gbtn').clientWidth||320)})};document.head.appendChild(s)}).catch(function(){$('load').hidden=true;$('out').hidden=false});
})();document.addEventListener('input',e=>{const t=e.target;if(!t||t.tagName!='INPUT'||!/^phone2?$/.test(t.name))return;const v=t.value,c=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^\\d+]/g,'').replace(/(?!^)\\+/g,'');if(c!==v)t.value=c},true);</script>`;
  const html = tpl.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<main id="top">[\s\S]*<\/main>/, () => main)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t.title}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${t.lead}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="https://www.morganayacht.com${ar ? '/my' : '/en/my'}">`)
    .replace(/<link rel="alternate" hreflang[^>]*>\s*/g, '')
    .replace('href="/" lang="ar"', 'href="/my" lang="ar"').replace('href="/en" lang="en"', 'href="/en/my" lang="en"')   // header language switch stays on this page
    .replace('<head>', '<head><meta name="robots" content="noindex">');
  return new Response(html, {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}});
}
