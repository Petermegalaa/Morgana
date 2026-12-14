// /my and /en/my — "My bookings": no account or password. Shows bookings saved on this device, and finds the rest
// with the mobile number + any one booking number (on the WhatsApp confirmation, the payment page and the invoice).
const WA = '201028816191';
const T = {
  ar: {title: 'حجوزاتي | Morgana Yacht', h1: 'حجوزاتي', lead: 'شوف حجزك وفاتورتك في أي وقت.',
    dev: 'محفوظة على الجهاز ده', find: 'دوّر على حجوزاتك', phone: 'رقم الموبايل اللي حجزت بيه', ref: 'رقم الحجز',
    refh: 'هتلاقيه في رسالة التأكيد على واتساب أو الفاتورة أو صفحة الدفع، 6 حروف وأرقام زي K7Q2MX.', go: 'اعرض حجوزاتي',
    none: 'مفيش حجوزات بالرقم ده ورقم الحجز ده. اتأكد منهم أو', wa: 'ابعتلنا على واتساب', limit: 'محاولات كتير النهارده، ابعتلنا على واتساب.', net: 'في مشكلة في الاتصال، جرب تاني.',
    inv: 'الفاتورة', st: {confirmed: 'مؤكد', pending: 'في انتظار الدفع', cancelled: 'ملغي'}, past: 'رحلة سابقة', paid: 'المدفوع', total: 'الإجمالي', cur: 'جنيه',
    lost: 'مش فاكر رقم الحجز؟', gin: 'سجّل دخول بحساب جوجل', gtxt: 'سجّل مرة واحدة، وكل حجوزاتك الجاية هتلاقيها هنا على أي موبايل أو كمبيوتر.', orf: 'أو من غير تسجيل: دوّر برقم الموبايل ورقم الحجز', hi: 'أهلًا', out: 'خروج', myp: 'رقم موبايلك', mypH: 'بنستخدمه نملالك بيانات الحجز بسرعة.', save: 'حفظ', saved: 'اتحفظ ✓', pnext: '🔐 سجّل دخول بحساب جوجل الأول عشان تكمّل الدفع، وتقدر تتابع حجزك وفاتورتك بعد كده في أي وقت.', found: 'اتحفظ ✓ — لقينا {n} حجز على الرقم ده. اكتب رقم أي حجز منهم تحت عشان يظهروا في حسابك.', yb: 'حجوزاتك', nob: 'لسه مفيش حجوزات على حسابك.', link: 'عندك حجز قديم مش ظاهر؟ ضيفه برقم الموبايل ورقم الحجز', linkb: 'ضيف حجوزاتي', gerr: 'تسجيل الدخول ما نجحش، جرب تاني.', lostm: 'عايز رقم حجزي، الموبايل اللي حجزت بيه: ', other: 'English', otherHref: '/en/my', book: '💳 احجز رحلة جديدة', bookHref: '/book'},
  en: {title: 'My bookings | Morgana Yacht', h1: 'My bookings', lead: 'See your booking and invoice any time.',
    dev: 'Saved on this device', find: 'Find your bookings', phone: 'Mobile number used for the booking', ref: 'Booking number',
    refh: 'It is on the WhatsApp confirmation, the invoice and the payment page — 6 letters and digits like K7Q2MX.', go: 'Show my bookings',
    none: 'No bookings match this number and booking number. Please check them or', wa: 'message us on WhatsApp', limit: 'Too many attempts today, please message us on WhatsApp.', net: 'Connection problem, please try again.',
    inv: 'Invoice', st: {confirmed: 'Confirmed', pending: 'Awaiting payment', cancelled: 'Cancelled'}, past: 'Past trip', paid: 'Paid', total: 'Total', cur: 'EGP',
    lost: 'Forgot your booking number?', gin: 'Sign in with Google', gtxt: 'Sign in once and all your future bookings will be here, on any phone or computer.', orf: 'Or without signing in: find them with your mobile and booking number', hi: 'Hi', out: 'Sign out', myp: 'Your mobile number', mypH: 'We use it to fill in your booking details faster.', save: 'Save', saved: 'Saved ✓', pnext: '🔐 Sign in with Google first to continue to payment; you can then track your booking and invoice any time.', found: 'Saved ✓ — we found {n} booking(s) on this number. Enter any one booking number below to add them to your account.', yb: 'Your bookings', nob: 'No bookings on your account yet.', link: 'Have an older booking that is not shown? Add it with your mobile and booking number', linkb: 'Add my bookings', gerr: 'Sign-in failed, please try again.', lostm: 'I need my booking number, my mobile is: ', other: 'عربي', otherHref: '/my', book: '💳 Book a new trip', bookHref: '/en/book'},
};
export async function myPage(request, env, L) {
  const t = T[L];
  const tpl = await (await env.ASSETS.fetch(new URL(L === 'en' ? '/en' : '/', request.url))).text();
  const main = `<main id="top"><section class="blk g my"><div class="in" style="padding-top:110px;max-width:760px">
<p class="mini"><a href="${t.otherHref}" lang="${L === 'en' ? 'ar' : 'en'}">${t.other}</a></p>
<h1>${t.h1}</h1><p class="lead">${t.lead}</p>
<p class="pnext" id="pnext" hidden>${t.pnext}</p><div class="card2 acc" id="gout" hidden><h2>${t.gin}</h2><p class="hint">${t.gtxt}</p><div id="gbtn"></div><p class="err" id="gerr"></p></div>
<div id="gin" hidden><div class="who"><img id="gpic" alt="" referrerpolicy="no-referrer"><div><b id="gname"></b><small id="gmail"></small></div><button type="button" id="gx" class="lnk">${t.out}</button></div>
<div class="card2"><label>${t.myp}<input id="gph" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></label><p class="hint">${t.mypH}</p><button type="button" class="btn coral" id="gphs">${t.save}</button> <span id="gphm" class="av ok"></span></div>
<h2>${t.yb}</h2><div id="gl" class="lst"></div><p class="hint" id="gnob" hidden>${t.nob}</p></div>
<div id="devb" hidden><h2>${t.dev}</h2><div id="dev" class="lst"></div></div>
<div class="card2" id="fcard"><h2 id="fh">${t.find}</h2><form id="ff" autocomplete="on">
<label>${t.phone}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" required></label>
<label>${t.ref}<input name="ref" autocapitalize="characters" maxlength="10" placeholder="K7Q2MX" required style="text-transform:uppercase;letter-spacing:2px"></label>
<p class="hint">${t.refh}</p><button class="btn coral" id="fgo">${t.go}</button><p id="fmsg" class="err" aria-live="polite"></p></form>
<p class="hint"><a id="lost" target="_blank" rel="noopener" href="https://wa.me/${WA}">${t.lost}</a></p></div>
<div id="res" class="lst"></div>
<p style="margin-top:22px"><a class="btn coral" href="${t.bookHref}">${t.book}</a></p>
</div></section></main>
<style>
.who{display:flex;align-items:center;gap:12px;background:var(--shell);border-radius:18px;padding:12px 16px;margin-top:16px}.who img{width:44px;height:44px;border-radius:50%;object-fit:cover}.who img:not([src]){display:none}.who div{flex:1;min-width:0}.who small{display:block;color:var(--mute);overflow:hidden;text-overflow:ellipsis}
.pnext{background:#fdecea;border-inline-start:4px solid #d32f2f;border-radius:12px;padding:12px 14px;font-weight:600;margin-top:14px}.lnk{font:inherit;background:none;border:1px solid color-mix(in srgb,var(--mute) 40%,transparent);border-radius:999px;padding:7px 14px;color:var(--ink);cursor:pointer}#gbtn{min-height:44px;margin:6px 0}
.my h2{font-size:1.25rem;margin:22px 0 10px}.my label{display:flex;flex-direction:column;gap:6px;margin:10px 0;font-weight:600}
.my input{font:inherit;padding:12px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--mute) 40%,transparent);background:var(--salt);color:var(--ink)}
.my .card2{background:var(--shell);border-radius:20px;padding:6px 20px 16px;margin-top:18px}.my .hint{font-size:.9rem;color:var(--mute);margin:4px 0 10px}
.my .btn{border:0;cursor:pointer}.my .err{color:var(--coral);font-weight:700}
.lst{display:grid;gap:10px;margin-top:12px}.bkc{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--shell);border-radius:16px;padding:14px 16px}
.bkc b{font-size:1.05rem}.bkc small{display:block;color:var(--mute);margin-top:3px}.bkc a{font-weight:700;color:var(--coral);white-space:nowrap}
.pill{display:inline-block;font-size:.8rem;font-weight:700;padding:3px 10px;border-radius:999px;color:#fff;background:#1e8e3e;margin-inline-start:8px;vertical-align:middle}.pill.p{background:#d32f2f}.pill.x,.pill.o{background:#6b7774}
.my [hidden]{display:none!important}
</style>
<script>(function(){
var L=${JSON.stringify(L)},T=${JSON.stringify({found: t.found, orf: t.orf, link: t.link, linkb: t.linkb, saved: t.saved, gerr: t.gerr, find: t.find, go: t.go, none: t.none, wa: t.wa, limit: t.limit, net: t.net, inv: t.inv, st: t.st, past: t.past, paid: t.paid, total: t.total, cur: t.cur, lostm: t.lostm})},WA=${JSON.stringify(WA)};
function $(i){return document.getElementById(i)}
function fd(d){try{return new Date(d+'T12:00').toLocaleDateString(L==='en'?'en-GB':'ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return d}}
function card(x){var c=document.createElement('div');c.className='bkc';var l=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');
 b.textContent=fd(x.date)+' · ';var bd=document.createElement('bdi');bd.textContent=x.boat||'Morgana';b.appendChild(bd);
 if(x.status){var p=document.createElement('span');p.className='pill '+(x.past&&x.status==='confirmed'?'o':x.status==='pending'?'p':x.status==='cancelled'?'x':'');p.textContent=x.past&&x.status==='confirmed'?T.past:T.st[x.status]||x.status;b.appendChild(p)}
 s.textContent='No. '+x.ref+(x.total?' · '+T.total+' '+Number(x.total).toLocaleString('en-US')+' '+T.cur+' · '+T.paid+' '+Number(x.paid||0).toLocaleString('en-US'):'');
 l.append(b,s);var a=document.createElement('a');a.href=x.url||x.invoice;a.textContent=T.inv+' ←';if(L==='en')a.textContent='→ '+T.inv;c.append(l,a);return c}
var M=[];try{M=JSON.parse(localStorage.getItem('mybk')||'[]')}catch(e){}
if(M.length){$('devb').hidden=false;M.forEach(function(x){$('dev').appendChild(card(x))})}
$('ff').phone.addEventListener('input',function(){$('lost').href='https://wa.me/'+WA+'?text='+encodeURIComponent(T.lostm+this.value)});
$('ff').onsubmit=async function(e){e.preventDefault();var m=$('fmsg');m.textContent='';$('res').innerHTML='';$('fgo').disabled=true;
 try{var r=await fetch(ME?'/api/acct':'/api/book/find',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'link',phone:this.phone.value,ref:this.ref.value})}),j=await r.json();
  if(ME&&j.user){show(j);this.reset();return}
  if(j.ok){j.list.forEach(function(x){$('res').appendChild(card(x))});try{var S=JSON.parse(localStorage.getItem('mybk')||'[]');j.list.forEach(function(x){if(x.status!=='cancelled'&&!S.some(function(y){return y.url===x.invoice}))S.push({ref:x.ref,date:x.date,boat:x.boat,url:x.invoice})});localStorage.setItem('mybk',JSON.stringify(S.slice(0,20)))}catch(e){}
   $('res').scrollIntoView({behavior:'smooth'})}
  else if(j.error==='limit')m.textContent=T.limit;
  else{m.textContent=T.none+' ';var a=document.createElement('a');a.href='https://wa.me/'+WA;a.target='_blank';a.textContent=T.wa;m.appendChild(a)}
 }catch(e){m.textContent=T.net}$('fgo').disabled=false};
var ME=null,NX=(new URLSearchParams(location.search).get('next')||'');if(NX.indexOf('/api/pay/kashier?')!==0)NX='';if(NX){$('pnext').hidden=false;$('fcard').hidden=true}
function show(j){ME=j.user;if(NX){location.replace(NX);return}$('gout').hidden=true;$('gin').hidden=false;$('devb').hidden=true;$('gname').textContent=T_hi+' '+(ME.name||'');$('gmail').textContent=ME.email||'';if(ME.pic)$('gpic').src=ME.pic;$('gph').value=ME.phone||'';
 $('gl').innerHTML='';(j.bookings||[]).forEach(function(x){$('gl').appendChild(card(x))});$('gnob').hidden=!!(j.bookings||[]).length;$('fh').textContent=T.link;$('fgo').textContent=T.linkb;$('res').innerHTML='';
 try{localStorage.setItem('mbname',ME.name||'');if(ME.phone)localStorage.setItem('mbphone',ME.phone)}catch(e){}}
var T_hi=${JSON.stringify(t.hi)};
async function google(c){$('gerr').textContent='';try{var j=await (await fetch('/api/acct',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'google',credential:c.credential})})).json();if(j.user)show(j);else $('gerr').textContent=T.gerr}catch(e){$('gerr').textContent=T.gerr}}
$('gx').onclick=async function(){await fetch('/api/acct',{method:'POST',headers:{'content-type':'application/json'},body:'{"action":"logout"}'});try{google_.accounts.id.disableAutoSelect()}catch(e){}location.reload()};
$('gphs').onclick=async function(){var j=await (await fetch('/api/acct',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'phone',phone:$('gph').value})})).json();$('gphm').textContent=j.user?T.saved:'✗';if(j.other){$('gphm').textContent=T.found.replace('{n}',j.other);$('ff').phone.value=$('gph').value;$('ff').ref.focus();$('fcard').scrollIntoView({behavior:'smooth'})}if(j.user){ME=j.user;try{localStorage.setItem('mbphone',ME.phone)}catch(e){}}};
fetch('/api/acct').then(function(r){return r.json()}).then(function(j){if(j.user){show(j);return}if(!j.clientId)return;$('gout').hidden=false;$('fh').textContent=T.orf;
 var s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=function(){google_=window.google;google_.accounts.id.initialize({client_id:j.clientId,callback:google,ux_mode:'popup',use_fedcm_for_prompt:true});google_.accounts.id.renderButton($('gbtn'),{theme:'outline',size:'large',shape:'pill',text:'signin_with',locale:L==='en'?'en':'ar',width:Math.min(320,$('gbtn').clientWidth||320)})};document.head.appendChild(s)}).catch(function(){});
var google_=null;
})();</script>`;
  const html = tpl.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<main id="top">[\s\S]*<\/main>/, () => main)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t.title}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${t.lead}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="https://www.morganayacht.com${L === 'en' ? '/en/my' : '/my'}">`)
    .replace(/<link rel="alternate" hreflang[^>]*>\s*/g, '')
    .replace('<head>', '<head><meta name="robots" content="noindex">');
  return new Response(html, {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}});
}
