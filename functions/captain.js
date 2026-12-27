// GET /captain — the captain's phone app: today's trips, photograph the daily paper, check the numbers, close the day.
// Same page for staff (they also record cash handed over by the captain).
const PAGE = String.raw`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<meta name="theme-color" content="#0f4c5c"><link rel="manifest" href="/captain.webmanifest"><link rel="apple-touch-icon" href="/img/app-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><title>Morgana · الريس</title>
<style>@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(211,47,47,.55)}50%{box-shadow:0 0 0 8px rgba(211,47,47,0)}}
:root{--bg:#f3f1ec;--card:#fff;--ink:#14232a;--mute:#6b7c82;--line:#e3dfd6;--sea:#0f4c5c;--ok:#1f8a5b;--warn:#c98a12;--bad:#c2453d;--r:18px}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,"Segoe UI",Tahoma,sans-serif}
button,input,select,textarea{font:inherit;color:inherit}
header{position:sticky;top:0;z-index:5;background:var(--sea);color:#fff;padding:calc(10px + env(safe-area-inset-top)) 16px 14px}
header .t{display:flex;justify-content:space-between;align-items:center;font-weight:700}header small{opacity:.8;font-weight:400}
.bal{margin-top:10px;background:rgba(255,255,255,.12);border-radius:14px;padding:10px 14px;display:flex;justify-content:space-between;align-items:baseline}
.bal b{font-size:1.6rem;font-variant-numeric:tabular-nums}
main{padding:14px 14px 110px;max-width:640px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.card,.f,.g2>*,.ex>*{min-width:0}
h2{font-size:1rem;margin:8px 4px 0;color:var(--mute);font-weight:600}
.card{background:var(--card);border-radius:var(--r);padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);display:grid;gap:8px}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px}.mute{color:var(--mute);font-size:.88rem}
.big{font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}
.chip{display:inline-block;background:#eef3f4;border-radius:999px;padding:2px 10px;font-size:.8rem;margin:2px 0 0 4px}
.badge{border-radius:999px;padding:3px 10px;font-size:.78rem;font-weight:700}.badge.ok{background:#e3f4ea;color:var(--ok)}.badge.due{background:#fbefd6;color:#8a5d00}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:8px}.btns.three{grid-template-columns:1fr 1fr 1fr}
.b{border:0;border-radius:14px;padding:12px;font-weight:700;background:#eef3f4;color:var(--sea);text-align:center;text-decoration:none;cursor:pointer;display:block}
.b.p{background:var(--sea);color:#fff}.b.g{background:var(--ok);color:#fff}.b.w{background:#fff;border:1px solid var(--line)}
nav{position:fixed;inset-inline:0;bottom:0;z-index:6;background:#fff;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;padding-bottom:env(safe-area-inset-bottom)}
nav button{border:0;background:none;padding:12px 4px 10px;font-weight:600;color:var(--mute)}nav button.on{color:var(--sea)}
.fab{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom));z-index:7;border:0;border-radius:999px;background:var(--sea);color:#fff;font-weight:800;padding:14px 22px;box-shadow:0 8px 24px rgba(15,76,92,.35);font-size:1.02rem}
.sheet{position:fixed;inset:0;z-index:20;background:var(--bg);overflow:auto;display:none}.sheet.on{display:block}
.sheet header{display:flex;justify-content:space-between;align-items:center}
.f{display:grid;gap:4px}.f label{font-size:.85rem;color:var(--mute)}
.ex select,.ex input{width:100%;border:1px solid var(--line);border-radius:12px;padding:11px 10px;background:#fff;font-size:1rem;min-width:0}
.f input,.f select,.f textarea{width:100%;min-width:0;max-width:100%;-webkit-appearance:none;appearance:none;border:1px solid var(--line);border-radius:12px;padding:11px 12px;background:#fff;font-size:1.05rem}
.f input[inputmode=numeric]{font-variant-numeric:tabular-nums;text-align:left;direction:ltr}
.g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.unc input,.unc select,.ex.unc input{border-color:var(--warn);background:#fff8e6}.unc label::after{content:" · اتأكد من الرقم";color:var(--warn);font-weight:700}
.ex{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 40px;gap:8px;align-items:center}.ex button{border:0;background:#fbe9e7;color:var(--bad);border-radius:10px;width:40px;height:44px;font-size:1.2rem}
.sum{display:grid;gap:4px;background:#fff;border-radius:14px;padding:12px}.sum .row b{font-variant-numeric:tabular-nums}
.alert{background:#fff4f2;border:1px solid #f3c6bf;color:#8b2c22;border-radius:12px;padding:10px;font-size:.9rem}
.photo{width:100%;max-height:260px;object-fit:contain;background:#000;border-radius:14px}
.spin{display:inline-block;width:18px;height:18px;border:3px solid #fff;border-right-color:transparent;border-radius:50%;animation:s 1s linear infinite;vertical-align:-3px}@keyframes s{to{transform:rotate(360deg)}}
.led .row{border-bottom:1px solid var(--line);padding:8px 0}.led .row:last-child{border:0}
.pos{color:var(--ok)}.neg{color:var(--bad)}
.login{max-width:420px;margin:15vh auto;padding:16px}
.pick{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:flex;align-items:flex-end}.pick[hidden]{display:none}.pick-in{background:#fff;width:100%;border-radius:20px 20px 0 0;padding:18px 16px 24px;display:grid;gap:10px}.pick-in b{font-size:17px;text-align:center}.pick-in .b{width:100%}
</style></head><body>
<div id="app"></div>
<input type="file" id="cam" accept="image/*" capture="environment" hidden>
<input type="file" id="gal" accept="image/*" hidden>
<div id="pick" class="pick" hidden><div class="pick-in"><b>صورة الورقة</b><button class="b p" id="pkCam">📷 صوّر بالكاميرا</button><button class="b" id="pkGal">🖼️ اختار صورة من الموبايل</button><button class="b" id="pkX">إلغاء</button></div></div>
<script>
var K='',D=null,TAB='trips',$=function(s){return document.querySelector(s)};
var fmt=function(n){return Number(n||0).toLocaleString('en-US')};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var BOAT={morgana:'Morgana',portofino2:'Portofino 2',coquette:'Coquette'};
var DAYS=['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
function dlab(d){var t=new Date(d+'T12:00:00Z');return DAYS[t.getUTCDay()]+' '+t.getUTCDate()+'/'+(t.getUTCMonth()+1)}
function hm(s){var h=+s.slice(11,13),m=s.slice(14,16);return '<bdi>'+(h%12||12)+(m!='00'?':'+m:'')+'</bdi> '+(h<12?'الصبح':h<16?'الظهر':h<18?'العصر':h<20?'المغرب':'بالليل')}
(function(){try{var u=new URL(location.href),k=u.searchParams.get('k');if(k){localStorage.setItem('mk',k);u.searchParams.delete('k');history.replaceState(0,'',u.pathname)}K=localStorage.getItem('mk')||''}catch(e){}})();
async function api(p,b,raw){var o={headers:{'x-key':K}};if(b!==undefined){o.method='POST';if(raw){o.body=b;o.headers['content-type']='image/jpeg'}else{o.body=JSON.stringify(b);o.headers['content-type']='application/json'}}
 var r=await fetch(p,o);if(r.status==401){localStorage.removeItem('mk');K='';login();throw 0}return r.json()}
function login(){document.getElementById('app').innerHTML='<div class="login card"><b>Morgana · الريس</b><p class="mute">اكتب المفتاح اللي اتبعتلك (مرة واحدة بس على الموبايل ده).</p><div class="f"><input id="lk" dir="ltr" autocomplete="off"></div><button class="b p" id="lgo">دخول</button></div>';
 $('#lgo').onclick=function(){K=$('#lk').value.trim();localStorage.setItem('mk',K);load()}}
async function load(){if(!K)return login();D=await api('/api/captain');render();keepKey();if(PUSHOK&&Notification.permission=='granted')enablePush(true)}
function keepKey(){try{caches.open('kcaptain').then(function(c){c.put('/captain/_k',new Response(K))})}catch(e){}}
var PUSHOK='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function pushBar(){if(!PUSHOK){return /iphone|ipad|ipod/i.test(navigator.userAgent)&&!STANDALONE?'<div class="card mute">🔔 عشان توصلك تنبيهات الرحلات على الآيفون، لازم تنزّل التطبيق الأول (فوق) وتفتحه من الشاشة الرئيسية.</div>':''}
 if(Notification.permission=='granted')return '';if(Notification.permission=='denied')return '<div class="card mute">🔔 التنبيهات مقفولة. افتحها من إعدادات الموبايل ← التطبيقات ← Morgana ← الإشعارات.</div>';
 return '<div class="card" style="background:#fdecea;border:1px solid #f5c2c0"><b>🔔 فعّل التنبيهات · Enable notifications</b><span class="mute">عشان يجيلك إشعار أول ما يبقى عندك رحلة (قبلها بيومين). · Get a notification for every trip.</span><button class="b" id="pushOn" style="background:#d32f2f;color:#fff;border:0;font-weight:700;animation:pulse 1.6s infinite">🔔 فعّل التنبيهات · Enable notifications</button></div>'}
function u8(b){var p='='.repeat((4-b.length%4)%4),s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function enablePush(quiet){try{if(!quiet){var p=await Notification.requestPermission();if(p!='granted'){render();return}}
 var reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
 if(!sub){var k=await api('/api/captain/push');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k.key)})}
 keepKey();await api('/api/captain/push',{sub:sub.toJSON()});if(!quiet){render();toast('🔔 التنبيهات اشتغلت')}}catch(e){if(!quiet)toast('ما عرفتش أفعّل التنبيهات')}}
function sg(n){return (n<0?'−':'')+fmt(Math.abs(n))}
function balHtml(){var b=D.balance;return '<div class="bal"><span>عهدة الريس</span><b style="color:#fff" dir="ltr">'+sg(b)+' ج</b></div>'}
function entryRow(e){var lab=e.type=='handover'?'🔒 قفل الحساب · حوّل لـ '+esc(e.to||'Peter')+(e.method=='instapay'?' (انستاباي)':e.method=='cash'?' (كاش)':e.method=='bank'?' (بنكي)':''):e.type=='expense'?'➖ مصروف':'⛵ '+esc(e.bname||'رحلة');
 return '<div class="row" data-e="'+e.id+'"><div><b>'+lab+'</b> <span class="mute">'+dlab(e.date)+'</span><div class="mute">'+(e.type=='handover'?esc(e.note):(e.cash?'كاش '+fmt(e.cash)+' · ':'')+'صرف '+fmt(e.spent))+(e.img?' · 📷':'')+(e.settled&&D.me.role!='captain'?' · 🔒':'')+'</div></div><div style="text-align:left"><b class="'+(e.delta>=0?'pos':'neg')+'">'+(e.delta>=0?'+':'−')+fmt(Math.abs(e.delta))+'</b>'+(e.bal!=null?'<div class="mute">'+'العهدة '+sg(e.bal)+'</div>':'')+'</div></div>'}
function render(){var cap=D.me.role=='captain';
 var h='<header><div class="t"><span>Morgana · الريس</span><small>'+esc(D.me.name)+'</small></div>'+balHtml()+'</header><main>';
 if(TAB=='trips'){
  h+=installBar()+pushBar();
  var td=D.today,groups={},todo=D.trips.filter(function(t){return !t.closed});
  todo.forEach(function(t){(groups[t.date]=groups[t.date]||[]).push(t)});
  var ds=Object.keys(groups).sort(),past=ds.filter(function(d){return d<td}),up=ds.filter(function(d){return d>=td});
  if(!ds.length)h+='<div class="card mute">مفيش رحلات جاية في اليومين الجايين. أول ما يتعمل حجز هيظهر هنا قبلها بيومين.</div>';
  past.forEach(function(d){h+='<h2>⚠️ لسه ما اتقفلتش · '+dlab(d)+'</h2>';groups[d].forEach(function(t){h+=tripCard(t)})});
  up.forEach(function(d){h+='<h2>'+(d==td?'النهارده · ':'')+dlab(d)+'</h2>';groups[d].forEach(function(t){h+=tripCard(t)})});
  h+='<div class="btns" style="margin-top:6px;grid-template-columns:1fr"><button class="b w" id="noTrip">➖ مصروف من غير رحلة</button></div>';
 } else if(TAB=='done'){
  var o=D.open||[],cash=0,sp=0;o.forEach(function(e){cash+=e.cash||0;sp+=e.spent||0});
  if(!o.length)h+='<div class="card mute">مفيش رحلات متقفلة مستنية قفل الحساب.</div>';
  else{h+='<div class="card"><div class="row"><span>اتحصّل كاش</span><b>'+fmt(cash)+'</b></div><div class="row"><span>اتصرف</span><b>'+fmt(sp)+'</b></div><div class="row"><span><b>الصافي</b></span><b>'+fmt(cash-sp)+'</b></div><div class="mute">تقدر تعدّل أي رحلة هنا لحد ما تقفل الحساب.</div></div>';
   h+='<div class="card led">'+o.map(function(e){var x=Object.assign({},e);delete x.bal;return entryRow(x)}).join('')+'</div>'}
  h+='<button class="b p" id="hand" style="padding:16px;font-size:1.05rem">🔒 قفلت الحساب وحوّلت الفلوس</button>';
 } else {
  h+='<div class="card led">'+(D.ledger.length?D.ledger.map(entryRow).join(''):'<div class="mute">'+(cap?'لسه ما قفلتش حساب قبل كده.':'لسه مفيش حاجة متسجلة. العهدة بتبدأ من صفر.')+'</div>')+'</div>';
 }
 var nOpen=(D.open||[]).length;
 h+='</main>'+(TAB=='trips'?'<button class="fab" id="snap">📷 صوّر الورقة</button>':'')+'<nav style="grid-template-columns:1fr 1fr 1fr"><button data-tab="trips" class="'+(TAB=='trips'?'on':'')+'">⛵ الرحلات</button><button data-tab="done" class="'+(TAB=='done'?'on':'')+'">✓ اتقفلت'+(nOpen?' ('+nOpen+')':'')+'</button><button data-tab="led" class="'+(TAB=='led'?'on':'')+'">📒 '+(cap?'الحسابات':'العهدة')+'</button></nav><div class="sheet" id="sh"></div>';
 document.getElementById('app').innerHTML=h;
 document.querySelectorAll('nav button').forEach(function(b){b.onclick=function(){TAB=b.dataset.tab;render()}});
 var sn=$('#snap');if(sn)sn.onclick=function(){PEND={type:'trip'};pickPhoto()};
 var nt=$('#noTrip');if(nt)nt.onclick=function(){openForm({type:'expense',date:D.today})};
 var hd=$('#hand');if(hd)hd.onclick=function(){handover()};
 var pb=$('#pushOn');if(pb)pb.onclick=enablePush;
 document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=function(){var t=D.trips.find(function(x){return x.id==b.dataset.close});PEND={type:'trip',booking:t};pickPhoto()}});
 document.querySelectorAll('[data-manual]').forEach(function(b){b.onclick=function(){var t=D.trips.find(function(x){return x.id==b.dataset.manual});openForm({type:'trip',booking:t})}});
 document.querySelectorAll('[data-e]').forEach(function(r){r.onclick=function(){openEntry(r.dataset.e)}});
}
function tripCard(t){var ex=t.extras||{},XN={rod:'سنانير',bait:'أطباق طعم',snorkel:'نضارات',meal_sea:'وجبة بحري',meal_fish:'وجبة سمك'};
 var chips=Object.keys(ex).filter(function(k){return ex[k]>0}).map(function(k){return '<span class="chip">'+ex[k]+' '+XN[k]+'</span>'}).join('');
 var tel=String(t.phone||'').replace(/\D/g,'');
 return '<div class="card"><div class="row"><b>من '+hm(t.start)+' لـ '+hm(t.end)+' · <bdi>'+esc(BOAT[t.boat]||t.boat)+'</bdi></b>'+'<span class="badge due">'+(t.date<D.today?'مستني التقفيل':'جاية')+'</span>'+'</div>'+
 '<div class="row"><span><bdi>'+esc(t.name)+'</bdi>'+(t.guests?' · '+t.guests+' أفراد':'')+(t.kind=='fishing'?' · صيد':'')+'</span></div>'+(chips?'<div>'+chips+'</div>':'')+(t.note?'<div class="mute">'+esc(t.note)+'</div>':'')+
 '<div class="row"><span class="mute">يتحصّل على المركب</span><span class="big">'+fmt(t.rest)+' ج</span></div>'+
 '<div class="btns three"><a class="b w" href="tel:+'+tel+'">📞 اتصال</a><a class="b w" href="https://wa.me/'+tel+'" target="_blank">واتساب</a>'+'<button class="b w" data-manual="'+t.id+'">✍️ يدوي</button>'+'</div>'+
 '<button class="b p" data-close="'+t.id+'">📷 صوّر ورقة الرحلة وقفّلها</button>'+'</div>'}
var PEND=null;
function pickPhoto(){$('#pick').hidden=false}
$('#pkCam').onclick=function(){$('#pick').hidden=true;$('#cam').click()};
$('#pkGal').onclick=function(){$('#pick').hidden=true;$('#gal').click()};
$('#pkX').onclick=function(){$('#pick').hidden=true};
$('#pick').onclick=function(e){if(e.target.id=='pick')$('#pick').hidden=true};
$('#gal').onchange=function(){$('#cam').onchange.call(this)};
$('#cam').onchange=async function(){var f=this.files[0];this.value='';if(!f)return;var p=PEND||{type:'trip'};
 openForm(Object.assign({},p,{loading:true,preview:URL.createObjectURL(f)}));
 try{var blob=await shrink(f);var j=await api('/api/captain/read'+(p.booking&&p.booking.id?'?b='+encodeURIComponent(p.booking.id):''),blob,true);p.img=j.img;p.preview=URL.createObjectURL(blob);p.read=j.read||null;if(!j.read&&j.ai!==false)p.readFail=true;openForm(p)}
 catch(e){p.readFail=true;openForm(p)}};
async function shrink(file){var img=await createImageBitmap(file),sc=Math.min(1,2400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 var blob,q=.9;do{blob=await new Promise(function(r){c.toBlob(r,'image/jpeg',q)});q-=.1}while(blob.size>2800000&&q>.4);return blob}
function catOf(label){var l=String(label||'');var m=[['fuel',/بنز|سولار|بنزين|fuel/],['oil',/زيت|oil/],['bait',/طعم|bait/],['rods',/سنان|سنار|rod/],['food',/أكل|اكل|وجب|food/],['license',/ترخيص|رخص|license/],['permit',/تصر|مخابرات|permit/],['taxi',/تاكس|تكس|مواصل|taxi/],['tips',/تيب|بقشيش/],['maint',/صيان|تصليح|حديد|باور/],['ice',/تلج|ثلج/],['trip',/رحل/]];for(var i=0;i<m.length;i++)if(m[i][1].test(l))return m[i][0];return 'other'}
var F=null;
function openForm(p){F=p;var r=p.read||{},unc=(r.unclear||[]).join(' '),bk=p.booking||null;
 if(p.read&&!p.entry&&p.paperDate===undefined)p.paperDate=r.date&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?r.date:null;   // date written on the paper, as read
 if(p.entry){var e=p.entry;r={date:e.date,trip:e.cash,captain:e.captain,sailor:e.sailor,expenses:e.expenses.map(function(x){return{label:x.note||D.cats[x.cat],cat:x.cat,amount:x.amount}})};bk=D.trips.find(function(t){return t.id==e.bookingId})||null;p.img=p.img||e.img}
 var date=p.entry?r.date:bk?bk.start.slice(0,10):(r.date&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?r.date:(p.date||D.today));   // a chosen trip keeps its own date; the paper's date is only compared
 if(!bk&&p.type=='trip'){var same=D.trips.filter(function(t){return t.start.slice(0,10)==date&&!t.closed});if(same.length==1)bk=same[0]}
 var isU=function(k){return p.read&&unc.split(' ').indexOf(k)>=0};
 var exs=(r.expenses||[]).map(function(x){return{cat:x.cat||catOf(x.label),amount:x.amount,note:x.label||'',unsure:x.unsure}});var tripEx=(r.trip_expenses||0)+exs.filter(function(x){return x.cat=='trip'}).reduce(function(a,x){return a+(+x.amount||0)},0);exs=exs.filter(function(x){return x.cat!='trip'});
 var opts=function(sel){return Object.keys(D.cats).filter(function(k){return k!='trip'}).map(function(k){return '<option value="'+k+'"'+(k==sel?' selected':'')+'>'+D.cats[k]+'</option>'}).join('')};
 var trips=D.trips.filter(function(t){return t.start.slice(0,10)==date});
 var h='<header><b>'+(p.type=='expense'?'مصروف من غير رحلة':p.entry?'تعديل التقفيل':'تقفيل الرحلة')+'</b><button class="b" id="fx" style="background:rgba(255,255,255,.15);color:#fff;padding:8px 14px">✕</button></header><main>';
 if(p.preview||p.img)h+='<img class="photo" src="'+(p.preview||('/api/captain/img/'+p.img+'?k='+encodeURIComponent(K)))+'" alt="">';
 if(p.loading)h+='<div class="card"><span><span class="spin" style="border-color:var(--sea);border-right-color:transparent"></span> بقرا الورقة…</span></div>';
 else{
  if(p.readFail)h+='<div class="alert">ما عرفتش أقرا الورقة كويس. اكتب الأرقام بإيدك، والصورة اتحفظت مع التقفيل.</div>';
  else if(!p.read&&(p.preview||p.img)&&!p.entry)h+='<div class="card">📝 <b>اكتب الأرقام من الورقة</b> في الخانات تحت (رحلة، ريس، بحري، مصاريف رحلة). الصورة اتحفظت مع التقفيل.</div>';
  else if(p.read){var nU=(r.unclear||[]).filter(function(k){return k!='sum'}).length+(r.expenses||[]).filter(function(x){return x.unsure}).length;
   h+='<div class="card" style="background:'+(nU||unc.indexOf('sum')>=0?'#fff8e6':'#e3f4ea')+'">✨ <b>الأرقام اتكتبت من الورقة.</b> '+(nU?'فيه <b>'+nU+'</b> خانة <span style="background:#fff8e6;border:1px solid var(--warn);border-radius:6px;padding:0 6px">صفرا</span> مش متأكد منها — راجعها على الورقة وصلّحها لو غلط.':'راجعها بسرعة ودوس حفظ.')+(unc.indexOf('sum')>=0?'<br>⚠️ الأرقام مش جايبة نفس "الصافي" المكتوب في الورقة — في رقم غلط في القراية أو في الورقة نفسها.':'')+'</div>'}
  h+='<div class="card"><div class="g2"><div class="f'+(isU('date')?' unc':'')+'"><label>التاريخ</label><input type="date" id="fd" value="'+date+'"></div>'+
   (p.type=='trip'?'<div class="f"><label>الرحلة</label><select id="fb"><option value="">— من غير حجز —</option>'+trips.map(function(t){return '<option value="'+t.id+'"'+(bk&&bk.id==t.id?' selected':'')+'>'+esc(t.name)+' · '+esc(BOAT[t.boat])+'</option>'}).join('')+'</select></div>':'<span></span>')+'</div><div id="dwarn"></div>'+
   (p.type=='trip'?'<div class="g2"><div class="f'+(isU('trip')?' unc':'')+'"><label>اتحصّل كاش (رحلة)</label><input id="fc" inputmode="numeric" value="'+(r.trip!=null?r.trip:(bk?bk.rest:''))+'"></div><div class="f"><label>اتحصّل انستاباي</label><input id="fi" inputmode="numeric" value="'+(p.entry?p.entry.insta||'':'')+'"></div></div>'+(bk?'<div class="mute">المفروض يتحصّل '+fmt(bk.rest)+' ج</div>':''):'')+
   '<div class="g2"><div class="f'+(isU('captain')?' unc':'')+'"><label>ريس</label><input id="fr" inputmode="numeric" value="'+(r.captain!=null?r.captain:(p.type=='trip'?550:''))+'"></div><div class="f'+(isU('sailor')?' unc':'')+'"><label>بحري</label><input id="fs" inputmode="numeric" value="'+(r.sailor!=null?r.sailor:(p.type=='trip'?300:''))+'"></div></div></div>'+
   '<div class="card"><div class="f'+(isU('trip_expenses')?' unc':'')+'"><label><b>مصاريف رحلة</b> (اللي في آخر الورقة)</label><input id="ft" inputmode="numeric" placeholder="0" value="'+(tripEx||'')+'" style="font-size:1.2rem"></div></div>'+
   '<div class="card"><b>مصاريف تانية</b> <span class="mute">بنزين، زيت، طعم، تصريح مخابرات، ترخيص بحري، صيانة…</span><div id="exl">'+exs.map(function(x){return exRow(x,opts)}).join('')+'</div><button class="b w" id="exa">+ مصروف تاني</button></div>'+
   '<div class="card"><div class="f"><label>ملاحظة</label><textarea id="fn" rows="2">'+esc(p.entry?p.entry.note:'')+'</textarea></div></div>'+
   '<div class="sum" id="sum"></div>'+(p.read&&(r.net!=null||r.total!=null)?'<div class="mute" id="paper">في الورقة: '+(r.net!=null?'الصافي '+fmt(r.net):'')+(r.total!=null?' · الإجمالي '+fmt(r.total):'')+'</div>':'')+
   '<div id="ferr"></div><button class="b g" id="fsave" style="padding:16px;font-size:1.1rem">✓ حفظ</button>'+(p.entry&&D.me.role!='captain'?'<button class="b w" id="fdel" style="color:var(--bad)">مسح التقفيل ده</button>':'');
 }
 h+='</main>';var sh=$('#sh');sh.innerHTML=h;sh.classList.add('on');window.scrollTo(0,0);
 $('#fx').onclick=function(){sh.classList.remove('on');sh.innerHTML=''};
 if(p.loading)return;
 $('#exa').onclick=function(){$('#exl').insertAdjacentHTML('beforeend',exRow({cat:'fuel',amount:''},opts));calc()};
 sh.oninput=calc;sh.onclick=function(e){var x=e.target.closest('[data-rmx]');if(x){x.parentNode.remove();calc()}};
 $('#fd').onchange=function(){F.date=$('#fd').value;F.read=Object.assign({},F.read||{},{date:F.date});dateWarn()};
 if($('#fb'))$('#fb').addEventListener('change',dateWarn);dateWarn();
 $('#fsave').onclick=save;var del=$('#fdel');if(del)del.onclick=async function(){if(!confirm('تمسح التقفيل ده؟'))return;await api('/api/captain',{action:'delete',id:p.entry.id});sh.classList.remove('on');load()};
 calc()}
// the date on the paper (or the closing date) must match the trip's date — otherwise tell the captain clearly
function dd(x){var a=x.split('-');return +a[2]+'/'+(+a[1])}
function dateWarn(){var w=$('#dwarn');if(!w)return;var sel=$('#fb')?$('#fb').value:'',t=D.trips.find(function(x){return x.id==sel}),td=t?t.start.slice(0,10):null,pd=F.paperDate,fd=$('#fd').value,m=[];
 if(td&&pd&&pd!=td)m.push('التاريخ المكتوب في الورقة <b>'+dd(pd)+'</b> مختلف عن تاريخ الرحلة <b>'+dd(td)+'</b>. اتأكد إنك صوّرت ورقة الرحلة الصح.');
 else if(td&&fd&&fd!=td)m.push('تاريخ التقفيل <b>'+dd(fd)+'</b> مختلف عن تاريخ الرحلة <b>'+dd(td)+'</b>.');
 F.dateMismatch=m.length>0;w.innerHTML=m.length?'<div class="alert" style="margin-top:8px">⚠️ '+m.join('<br>')+'</div>':'';
 var f=$('#fd')&&$('#fd').closest('.f');if(f)f.classList.toggle('unc',F.dateMismatch||(f.classList.contains('unc')&&!t))}
function exRow(x,opts){return '<div class="ex'+(x.unsure?' unc':'')+'" style="margin-bottom:8px"><select>'+opts(x.cat)+'</select><input inputmode="numeric" placeholder="المبلغ" value="'+(x.amount||'')+'"><button type="button" data-rmx>×</button>'+(x.note&&x.note!=D.cats[x.cat]?'<input type="hidden" value="'+esc(x.note)+'">':'')+'</div>'}
function num(id){var e=$(id);return e?Math.max(0,parseInt(String(e.value).replace(/[^\d]/g,''))||0):0}
function exs(){var t=num('#ft');return (t?[{cat:'trip',amount:t,note:'مصاريف رحلة'}]:[]).concat([].slice.call(document.querySelectorAll('#exl .ex')).map(function(r){var i=r.querySelectorAll('input');return{cat:r.querySelector('select').value,amount:Math.max(0,parseInt(String(i[0].value).replace(/[^\d]/g,''))||0),note:i[1]?i[1].value:''}}).filter(function(x){return x.amount>0}))}
function calc(){if(!$('#sum'))return;var cash=num('#fc'),sp=num('#fr')+num('#fs')+exs().reduce(function(a,x){return a+x.amount},0),net=cash-sp;
 var prev=D.balance-(F.entry?F.entry.delta:0),after=prev+net;
 $('#sum').innerHTML='<div class="row"><span>اتحصّل كاش</span><b>'+fmt(cash)+'</b></div><div class="row"><span>اتصرف (ريس + بحري + مصاريف)</span><b>'+fmt(sp)+'</b></div><div class="row"><span><b>الصافي</b></span><b class="'+(net>=0?'pos':'neg')+'">'+(net<0?'−':'')+fmt(Math.abs(net))+'</b></div><div class="row mute"><span>العهدة قبل</span><span dir="ltr">'+sg(prev)+'</span></div><div class="row"><span><b>العهدة بعد</b></span><b dir="ltr">'+sg(after)+'</b></div>';
 var r=F.read||{},w='';if(r.net!=null&&Math.abs(r.net-net)>0)w='الصافي اللي في الورقة ('+fmt(r.net)+') مختلف عن الحساب ('+fmt(net)+'). راجع الأرقام.';
 $('#ferr').innerHTML=w?'<div class="alert">'+w+'</div>':''}
async function save(){if(F.dateMismatch&&!confirm('تاريخ الورقة مختلف عن تاريخ الرحلة. تحفظ برضو؟'))return;var b=$('#fsave');b.disabled=true;b.innerHTML='<span class="spin"></span>';
 var body={type:F.type,id:F.entry?F.entry.id:undefined,date:$('#fd').value,bookingId:$('#fb')?$('#fb').value:null,cash:num('#fc'),insta:num('#fi'),captain:num('#fr'),sailor:num('#fs'),expenses:exs(),note:$('#fn').value,img:F.img||null};
 try{var j=await api('/api/captain',body);if(!j.ok)throw j;$('#sh').classList.remove('on');if(F.type=='trip'||F.type=='expense')TAB='done';await load();toast('اتحفظ ✓ — هتلاقيها في «اتقفلت»')}catch(e){b.disabled=false;b.textContent='✓ حفظ';$('#ferr').innerHTML='<div class="alert">ما اتحفظش: '+esc(e&&e.error=='settled'?'الحساب ده اتقفل خلاص':(e&&e.error)||'جرّب تاني')+'</div>'}}
function openEntry(id){var e=(D.open||[]).concat(D.ledger).find(function(x){return x.id==id});if(!e)return;var cap=D.me.role=='captain';
 if(cap&&(e.settled||e.type=='handover')){toast('الحساب ده اتقفل — لو فيه غلط كلّم Peter');return}
 if(e.type=='handover'){handover(e);return}openForm({type:e.type,entry:e})}
function handover(e){var x=e||{};var sh=$('#sh');var o=D.open||[],nT=o.filter(function(e){return e.type=='trip'}).length,nE=o.length-nT;sh.innerHTML='<header><b>'+(x.id?'تعديل قفل الحساب':'قفل الحساب')+'</b><button class="b" id="fx" style="background:rgba(255,255,255,.15);color:#fff;padding:8px 14px">✕</button></header><main>'+
 (x.id?'':'<div class="alert" style="background:#e9f3f5;border-color:#bcd7dd;color:var(--ink)">هتقفل <b>'+nT+'</b> رحلة'+(nE?' و<b>'+nE+'</b> مصروف':'')+'. بعد ما تدوس قفل، هيتشالوا من عندك و<b>مش هتقدر تعدّل فيهم</b>.</div>')+'<div class="card"><div class="mute">عهدة الريس دلوقتي: <b dir="ltr">'+sg(D.balance)+'</b> ج</div>'+
 '<div class="f"><label>المبلغ اللي حوّلته</label><input id="hA" inputmode="numeric" value="'+(x.amount||(D.balance>0?D.balance:''))+'" style="font-size:1.3rem"></div>'+
 '<div class="g2"><div class="f"><label>حوّلت لمين</label><input id="hT" value="'+esc(x.to||'Peter')+'"></div><div class="f"><label>إزاي</label><select id="hM"><option value="instapay">انستاباي</option><option value="cash">كاش</option><option value="bank">تحويل بنكي</option></select></div></div>'+
 '<div class="f"><label>التاريخ</label><input type="date" id="hD" value="'+(x.date||D.today)+'"></div><div class="f"><label>ملاحظة</label><input id="hN" value="'+esc(x.note||'')+'"></div></div>'+
 '<div id="ferr"></div><button class="b g" id="hS" style="padding:16px;font-size:1.1rem">🔒 '+(x.id?'حفظ':'قفل الحساب')+'</button>'+(x.id&&D.me.role!='captain'?'<button class="b w" id="hDel" style="color:var(--bad)">مسح التحويل ده</button>':'')+'</main>';
 sh.classList.add('on');if(x.method)$('#hM').value=x.method;$('#fx').onclick=function(){sh.classList.remove('on');sh.innerHTML=''};
 $('#hS').onclick=async function(){var a=parseInt(String($('#hA').value).replace(/[^\d]/g,''))||0;if(!a){$('#ferr').innerHTML='<div class="alert">اكتب المبلغ</div>';return}if(!x.id&&!confirm('تقفل الحساب وتحوّل '+a.toLocaleString('en-US')+' ج؟ مش هتقدر تعدّل الرحلات بعدها.'))return;
  var j=await api('/api/captain',{type:'handover',id:x.id,date:$('#hD').value,amount:a,to:$('#hT').value,method:$('#hM').value,note:$('#hN').value});if(j.ok){sh.classList.remove('on');TAB='trips';await load();toast('🔒 الحساب اتقفل ✓')}else $('#ferr').innerHTML='<div class="alert">'+esc(j.error)+'</div>'};
 var dl=$('#hDel');if(dl)dl.onclick=async function(){if(!confirm('تمسح التحويل ده؟'))return;await api('/api/captain',{action:'delete',id:x.id});sh.classList.remove('on');load()}}
function toast(t){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;top:20px;inset-inline:20px;z-index:50;background:#1f8a5b;color:#fff;padding:12px;border-radius:14px;text-align:center;font-weight:700';document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}
var DEFER=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();DEFER=e;var b=document.getElementById('inst');if(b)b.hidden=false});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/captain-sw.js',{scope:'/captain'}).catch(function(){});
var STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function installBar(){if(STANDALONE)return '';var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 return '<div class="card" id="instCard" style="background:#e9f3f5"><b>📲 نزّل التطبيق على موبايلك · Install the app</b>'+(ios?'<span class="mute">من سفاري: دوس زرار المشاركة ⬆️ وبعدين «إضافة إلى الشاشة الرئيسية».</span>':'<button class="b p" id="inst"'+(DEFER?'':' hidden')+'>تثبيت التطبيق · Install</button><span class="mute" id="instHint">'+(DEFER?'':'لو الزرار مش ظاهر: من قايمة كروم ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».')+'</span>')+'</div>'}
document.addEventListener('click',async function(e){if(e.target&&e.target.id=='inst'&&DEFER){DEFER.prompt();var r=await DEFER.userChoice;DEFER=null;if(r.outcome=='accepted'){var c=document.getElementById('instCard');if(c)c.remove()}}});
load().catch(function(){});
</script></body></html>`;

export function onRequestGet() {
  return new Response(PAGE, {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
}
