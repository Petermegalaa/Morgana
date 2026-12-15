// GET /staff — Morgana booking board (staff only; data is loaded with a key, page itself holds nothing private).
const PAGE = String.raw`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>حجوزات Morgana</title>
<link rel="icon" href="/img/favicon.png">
<link rel="manifest" href="/staff.webmanifest"><meta name="theme-color" content="#0f4c5c"><link rel="apple-touch-icon" href="/img/app-192.png"><meta name="apple-mobile-web-app-capable" content="yes">
<style>@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(211,47,47,.55)}50%{box-shadow:0 0 0 8px rgba(211,47,47,0)}}
:root{--deep:#0B4F63;--coral:#D9583B;--salt:#fff;--ink:#14262c;--mute:#5f6f74;--line:#e3e6e6;--bg:#f5f4f0;--ok:#1f8a5b;--warn:#b7791f}
[hidden]{display:none!important}*{box-sizing:border-box}body{margin:0;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:var(--bg);color:var(--ink)}
header{background:var(--deep);color:#fff;padding:12px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;position:sticky;top:0;z-index:5}
header h1{font-size:1.1rem;margin:0;flex:1}header button{background:rgba(255,255,255,.15);color:#fff;border:0}
button,select,input,textarea{font:inherit}button{border:1px solid var(--line);background:var(--salt);border-radius:10px;padding:8px 12px;cursor:pointer}
.pri{background:var(--coral);color:#fff;border:0}.dark{background:var(--deep);color:#fff;border:0}
main{max-width:1200px;margin:auto;padding:14px}
.tabs{display:flex;gap:8px;margin-bottom:12px;overflow-x:auto}.tabs .ptl{align-self:center;white-space:nowrap;font-size:.8rem;color:var(--mute,#777);padding:0 4px}.tabs button.pt{min-width:96px;border-style:dashed}.tabs button.pt.on{background:#8a5a00;border-color:#8a5a00;color:#fff}.tabs button{flex:1;min-width:110px;padding:12px;font-weight:700;border-radius:14px;border:2px solid var(--line)}.tabs button.on{background:var(--deep);color:#fff;border-color:var(--deep)}.tabs button.on.portofino2{background:#6a4c93;border-color:#6a4c93}.tabs button.on.coquette{background:#b5651d;border-color:#b5651d}.tabs small{display:block;font-weight:400;font-size:.75rem;opacity:.8}
.bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.bar b{font-size:1.15rem;min-width:150px;text-align:center}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.dow{font-size:.8rem;color:var(--mute);text-align:center}
.day{min-width:0;overflow:hidden;background:var(--salt);border-radius:12px;min-height:150px;padding:6px;border:1px solid var(--line)}.day.out{opacity:.4}.day.today{outline:2px solid var(--coral)}
.day .n{font-size:.8rem;color:var(--mute);display:flex;justify-content:space-between}.day .n button{padding:0 7px;border-radius:7px;font-size:.8rem}
.fx{border:1px solid var(--line);border-radius:12px;padding:8px 10px 10px;margin:6px 0;display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.fx legend{font-size:.85rem;color:var(--mute);padding:0 4px}.fx label{font-size:.8rem}.fx small{color:var(--mute)}@media(max-width:700px){.fx{grid-template-columns:repeat(3,1fr)}}
.sl{display:grid;grid-template-rows:repeat(3,1fr);gap:4px;margin-top:6px}.sl button{border:0;border-radius:7px;padding:6px 8px;font-size:.78rem;line-height:1.2;display:flex;justify-content:space-between;align-items:center;gap:4px;cursor:pointer;min-width:0;overflow:hidden;min-height:30px}.sl b{white-space:nowrap}.sl i{font-style:normal;font-size:.72rem;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sl .free{background:#e3f4ea;color:#1f6b45}.sl .busy{background:#c2453d;color:#fff}.sl .busy.p{background:#d99a1e}.sl .xc{min-height:0;padding:2px 6px;font-size:.66rem;background:transparent;color:var(--mute);text-decoration:line-through;justify-content:center}.day.out .sl{visibility:hidden}
@media(max-width:700px){.sl{gap:3px}.sl button{padding:4px 2px;font-size:.6rem;min-height:26px;flex-direction:column;justify-content:center;gap:0}.sl i{font-size:.52rem}.sl .free i{display:none}.day{padding:4px}}
.chip{display:block;width:100%;text-align:start;margin-top:4px;padding:4px 6px;border-radius:8px;font-size:.78rem;border:0;color:#fff;background:var(--deep);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip.portofino2{background:#6a4c93}.chip.coquette{background:#b5651d}.chip.x{background:#9aa5a8;text-decoration:line-through}.chip.p{background:repeating-linear-gradient(45deg,#d9a21f,#d9a21f 6px,#c99212 6px,#c99212 12px)}.pend{background:#fff6e0;border:1px solid #f0d27a;border-radius:12px;padding:12px;display:grid;gap:8px}.pend img{max-width:100%;max-height:340px;border-radius:8px;justify-self:start}.chip.cont{opacity:.6}
.list{display:grid;gap:8px;margin-top:16px}.row{background:var(--salt);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;cursor:pointer}
.row .s{color:var(--mute);font-size:.85rem}.tag{font-size:.75rem;padding:2px 8px;border-radius:20px;background:#e8f1f3;color:var(--deep)}.tag.due{background:#fdf0e5;color:var(--warn)}
.ifw{height:58vh;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#e9ece9}.ifw iframe{width:100%;height:100%;border:0}
dialog{border:0;border-radius:18px;padding:0;width:min(760px,96vw);max-height:92vh}dialog::backdrop{background:rgba(0,0,0,.45)}
.dlg{padding:18px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}.dlg *{box-sizing:border-box}.dlg>*,.g2>*,.g3>*,.fx>*,label{min-width:0}.dlg input,.dlg select,.dlg textarea{width:100%;max-width:100%;min-width:0}
@media(max-width:700px){dialog{width:calc(100vw - 16px);max-height:94vh}.dlg{padding:14px}.fx{gap:6px;padding:8px}.fx input{padding:8px 6px}}.dlg h2{margin:0;font-size:1.15rem}
label{display:grid;gap:4px;font-size:.85rem;color:var(--mute)}label input,label select,label textarea{color:var(--ink);padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:#fff}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.acts{display:flex;gap:8px;flex-wrap:wrap}.msg{white-space:pre-wrap;background:#eef7ef;border-radius:12px;padding:12px;font-size:.9rem;max-height:260px;overflow:auto}
.err{color:var(--coral);font-size:.9rem}.hint{font-size:.8rem;color:var(--mute)}
#login{max-width:420px;margin:60px auto;background:#fff;border-radius:18px;padding:22px;display:grid;gap:12px}
@media(max-width:700px){.dow{font-size:.62rem}.bar b{min-width:0;font-size:1rem}main{padding:8px}.g2{grid-template-columns:1fr}.cal{gap:3px}.day{min-height:64px;padding:3px}.chip{font-size:.68rem;padding:2px 4px}.g3{grid-template-columns:1fr 1fr}}
</style></head><body>
<div id="login" hidden><h2 style="margin:0">حجوزات Morgana</h2><label>مفتاح الدخول<input id="k" type="password" autocomplete="current-password"></label><button class="pri" id="kgo">دخول</button><p class="err" id="kerr"></p></div>
<div id="app" hidden>
<header><h1>حجوزات Morgana</h1><span id="me"></span><a href="/captain" style="color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:6px 10px;font-weight:600">📒 الريس والعهدة</a><button id="set" hidden>الإعدادات</button><button id="out">خروج</button></header>
<div id="appBar" style="display:flex;flex-wrap:wrap;gap:8px;padding:8px 12px"></div>
<main>
<div class="tabs" id="tabs"></div>
<div class="bar"><button id="prev">‹</button><b id="mon"></b><button id="next">›</button><button id="tod">النهارده</button>
<span style="flex:1"></span><button class="dark" id="paste">📋 الصق رسالة التأكيد</button><button class="pri" id="add">+ حجز جديد</button></div>
<div class="cal" id="cal"></div>
<h3 style="margin:18px 0 0">الحجوزات الجاية</h3><div class="list" id="up"></div>
</main></div>

<dialog id="dEdit"><form class="dlg" id="f" method="dialog">
<h2 id="ft">حجز جديد</h2>
<div class="g2"><label>المركب<select name="boat" id="fboat"></select></label>
<label>نوع الرحلة<select name="trip" id="ftrip">
<option value="day">يوم كامل 6 الصبح – 5 العصر</option><option value="night5">مسائي 5 العصر – 6 الصبح</option><option value="night4">مسائي 4 العصر – 6 الصبح</option><option value="night6">مسائي 6 المغرب – 6 الصبح</option>
<option value="h24m">24 ساعة من 6 الصبح</option><option value="h24e">24 ساعة من 5 العصر</option><option value="sunset">غروب 4 – 6 (صيف)</option><option value="custom">مواعيد تانية</option></select></label></div>
<div class="g3"><label>التاريخ<input type="date" name="date" id="fdate" required></label>
<label>من<input type="time" name="t1" id="ft1"></label><label>لحد<input type="time" name="t2" id="ft2"></label></div>
<label id="fdate2L" hidden style="display:block;margin-top:-4px">لحد يوم (لو الرحلة أكتر من يوم)<input type="date" name="date2" id="fdate2"></label>
<div class="g3"><label>نزهة / صيد<select name="kind" id="fkind"><option value="outing">نزهة</option><option value="fishing">صيد</option></select></label>
<label>عدد الأفراد<input name="guests" inputmode="numeric"></label>
<label style="align-content:end"><span><input type="checkbox" name="holiday" id="fhol"> إجازة رسمية / عيد</span></label></div>
<label>عمولة خارجية على الحجز ده (مصروف بيطلع مننا)<input name="commission" inputmode="numeric" placeholder="0"></label>
<fieldset class="fx"><legend>الإضافات (بالعدد)</legend><label>سنانير <small class="xp" id="xp_rod"></small><input type="number" min="0" max="60" step="1" name="x_rod" class="xin" placeholder="0"></label><label>أطباق طعم <small class="xp" id="xp_bait"></small><input type="number" min="0" max="60" step="1" name="x_bait" class="xin" placeholder="0"></label><label>نضارات سنوركلينج <small class="xp" id="xp_snorkel"></small><input type="number" min="0" max="60" step="1" name="x_snorkel" class="xin" placeholder="0"></label><label>وجبة بحري <small class="xp" id="xp_meal_sea"></small><input type="number" min="0" max="60" step="1" name="x_meal_sea" class="xin" placeholder="0"></label><label>وجبة سمك <small class="xp" id="xp_meal_fish"></small><input type="number" min="0" max="60" step="1" name="x_meal_fish" class="xin" placeholder="0"></label></fieldset>
<div class="g2"><label>اسم العميل<input name="name" required></label><label>موبايل العميل<input name="phone" type="tel" inputmode="tel" required placeholder="01xxxxxxxxx" dir="ltr" style="text-align:left"></label></div>
<div class="g2"><label>موبايل تاني (اختياري)<input name="phone2" type="tel" inputmode="tel" dir="ltr" style="text-align:left"></label><label>الريس<select name="captain" id="fcap"><option value="">—</option></select></label></div>
<div class="g3"><label>السعر الإجمالي<input name="total" id="ftotal" inputmode="numeric" required></label><label><span id="fpaidT">العربون المدفوع</span><input name="paid" id="fpaid" inputmode="numeric"></label><label>لغة الرسالة<select name="lang"><option value="both">عربي + English</option><option value="ar">عربي</option><option value="en">English</option></select></label></div>
<div id="fpart" hidden style="border:2px solid #8a5a00;background:#fff7e6;border-radius:14px;padding:10px 12px;margin:6px 0"></div>
<label id="fpendL" for="fpend" style="display:flex;align-items:center;gap:12px;border:2px dashed #d9553b;background:#fff4f0;border-radius:14px;padding:12px 14px;cursor:pointer;margin:6px 0"><input type="checkbox" name="pending" id="fpend" style="width:26px;height:26px;min-width:26px;margin:0;accent-color:#d9553b"><span><b style="color:#b3401f">💳 اعمل لينك دفع بالكارت · Card payment link</b><br><span class="hint" style="margin:0">علّم هنا لو العميل لسه ما دفعش — بعد الحفظ هتلاقي لينك الدفع (اختار نص المبلغ أو المبلغ كله) تبعته له على واتساب</span></span></label>
<div id="fpamt" hidden style="display:none;gap:8px;margin:0 0 8px"><label style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;border:2px solid #d9553b;border-radius:12px;padding:10px;font-weight:700;color:#b3401f;cursor:pointer;white-space:nowrap"><input type="radio" name="pamt" value="half" checked style="accent-color:#d9553b;margin:0">نص المبلغ</label><label style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;border:2px solid #d9553b;border-radius:12px;padding:10px;font-weight:700;color:#b3401f;cursor:pointer;white-space:nowrap"><input type="radio" name="pamt" value="full" style="accent-color:#d9553b;margin:0">المبلغ كله</label></div>
<p class="hint" id="fhint"></p>
<div class="g2"><label>الحجز جه منين<select name="source"><option>واتساب</option><option>الموقع</option><option>فيسبوك</option><option>انستجرام</option><option>تليفون</option><option>تاني</option></select></label><label>ملاحظات<input name="note"></label></div>
<p class="err" id="ferr"></p>
<div class="acts"><button class="pri" value="save" id="fsave">حفظ وتأكيد الحجز</button><button value="cancel" formnovalidate>إلغاء</button></div>
</form></dialog>

<dialog id="dView"><div class="dlg"><h2 id="vt"></h2><div id="vinfo" class="hint"></div>
<div class="pend" id="vpend" hidden><b>حجز مستني الدفع</b><div class="g2"><button type="button" class="dark" id="vpay">💳 انسخ لينك الدفع بالكارت</button><a class="btn" id="vpayw" target="_blank" style="text-align:center;background:#25D366;color:#fff;border-radius:10px;padding:10px;text-decoration:none">ابعته للعميل واتساب</a></div><span id="vpinfo"></span><span id="vver" style="white-space:pre-line"></span><div id="vrcs" style="display:flex;gap:8px;flex-wrap:wrap"></div><div class="g2"><input id="vpaid" inputmode="numeric" placeholder="المبلغ اللي وصل"><button class="pri" type="button" id="vconf">تأكيد استلام العربون</button></div></div>
<div class="ifw"><iframe id="vinv" title="الفاتورة"></iframe></div>
<div class="acts"><a id="wC" target="_blank"><button class="pri" type="button">1. ابعت الفاتورة للعميل</button></a><a id="wG" target="_blank"><button class="dark" type="button">2. ابعت لجروب ح مرجانه</button></a><a id="wK" target="_blank"><button type="button" data-t="ابعت للريس">ابعت للريس</button></a><a id="vopen" target="_blank"><button type="button">افتح الفاتورة (PDF / صورة)</button></a><button id="cp" type="button">نسخ اللينك</button></div><pre class="msg" id="vmsg" hidden></pre>

<div class="acts"><button id="ved" type="button">تعديل</button><button id="vcx" type="button">إلغاء الحجز</button><button id="vdel" type="button" hidden>مسح نهائي</button><span style="flex:1"></span><button type="button" onclick="dView.close()">قفل</button></div>
<p class="err" id="verr"></p></div></dialog>

<dialog id="dPaste"><div class="dlg"><h2>الصق رسالة تأكيد الحجز</h2>
<p class="hint">انسخ رسالة «تأكيد الحجز» من الواتساب (أو من الجروب) والزقها هنا. ممكن تلزق كذا رسالة مع بعض.</p>
<textarea id="ptxt" rows="10" style="font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px;width:100%"></textarea>
<div class="acts"><button class="pri" type="button" id="pgo">اقرا الرسالة</button><button type="button" onclick="dPaste.close()">قفل</button></div>
<div id="pexp"></div><div id="pres" class="hint" style="white-space:pre-line"></div></div></dialog>
<dialog id="dSet"><div class="dlg"><h2>الإعدادات</h2>
<details id="ptBox" style="margin-bottom:10px"><summary><b>🤝 مراكب الشركاء</b> (داخلي بس — مش بتظهر على الموقع)</summary>
<div class="hint">العربون = نص الإجمالي بيتدفع لينا، بناخد منه عمولتنا الثابتة والباقي بيتحوّل للشريك، والنص التاني بيتدفع للريس على المركب.</div>
<label>عمولتنا الثابتة على كل حجز<input id="ptFee" inputmode="numeric"></label>
<div id="pts"></div><button type="button" id="ptAdd">+ مركب شريك</button><button class="dark" type="button" id="ptSave">حفظ مراكب الشركاء</button>
<div id="ptAcc" class="hint" style="margin-top:8px"></div></details>
<b>الريّسين</b><div id="caps"></div><button type="button" id="capAdd">+ ريس</button><button class="dark" type="button" id="capSave">حفظ الريّسين</button>
<b>لوكيشن المراسي</b><label>مارينا بورتريه السخنة (Morgana)<input id="portMap" placeholder="https://maps.app.goo.gl/..."></label><label>مارينا وادي الدوم (Portofino 2 · Coquette)<input id="wadiMap" placeholder="https://maps.app.goo.gl/..."></label><button class="dark" type="button" id="mapSave">حفظ اللوكيشن</button>
<b>الستاف</b><div id="stf"></div><div class="g2"><input id="stName" placeholder="اسم الموظف"><button class="dark" type="button" id="stAdd">اعمل مفتاح دخول</button></div><p class="msg" id="stKey" hidden></p>
<details id="pushBox" style="margin-bottom:8px"><summary>🔔 حالة تنبيهات الريس</summary><div id="pushInfo" class="hint">…</div><div class="g2"><select id="pushWho"></select><button type="button" class="dark" id="pushTest">ابعت إشعار تجربة</button></div><button type="button" id="pushRun" style="margin-top:6px">⟳ دوّر على رحلات اليومين الجايين وابعت دلوقتي</button></details><b>تطبيق الريس</b><div class="g2"><input id="cpName" placeholder="اسم الريس (مثلاً محمد كمال)"><select id="cpBoat"></select></div><button class="dark" type="button" id="cpAdd" style="margin-top:6px">اعمل لينك للريس</button><div id="cpKey"></div><p class="hint">الريس بيفتح اللينك مرة واحدة على موبايله، وبعدها يضيفه للشاشة الرئيسية زي التطبيق.</p>
<b>ربط جوجل شيت (Daily Rental)</b>
<ol class="hint" style="margin:0;padding-inline-start:18px;line-height:1.8"><li>دوس <b>انسخ الكود</b>.</li><li>افتح الشيت ← <b>Extensions ← Apps Script</b>، امسح اللي مكتوب والزق الكود، ودوس 💾 Save.</li><li><b>Deploy ← New deployment</b> ← اختار النوع <b>Web app</b> ← Execute as: <b>Me</b> ← Who has access: <b>Anyone</b> ← Deploy، ووافق على الصلاحيات.</li><li>انسخ <b>Web app URL</b> والزقه هنا ودوس <b>اربط</b>.</li></ol>
<div class="g2"><button class="dark" type="button" id="shCopy">📋 انسخ الكود</button><button type="button" id="shAll">⟳ ابعت كل حاجة للشيت</button></div>
<label>Web app URL<input id="shUrl" dir="ltr" placeholder="https://script.google.com/macros/s/.../exec"></label><button class="dark" type="button" id="shGo">اربط</button><p class="msg" id="shMsg"></p><p class="msg" id="shLog" style="font-size:.85em;opacity:.85"></p><details id="cxBox"><summary>💸 مصاريف وعمولات اتسجلت من الجروب</summary><div id="cxList" class="hint"></div></details>
<p class="err" id="serr"></p><button type="button" onclick="dSet.close()">قفل</button></div></dialog>

<script>
const $=s=>document.querySelector(s),AR_D=['الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعه','السبت'],EN_D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const AR_M=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const PRESET={day:['06:00','17:00',0],night5:['17:00','06:00',1],night4:['16:00','06:00',1],night6:['18:00','06:00',1],h24m:['06:00','06:00',1],h24e:['17:00','17:00',1],sunset:['16:00','18:00',0]};
let BOAT='morgana',KEY='',ME=null,CFG={boats:[],marinas:{},captains:[]},LIST=[],cur=new Date(),editing=null,viewing=null;
try{KEY=localStorage.getItem('mk')||'';BOAT=localStorage.getItem('mb')||BOAT}catch(e){}
const fmt=n=>Number(n||0).toLocaleString('en-US');
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addD=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ymd(d)};
const loc=p=>p&&p.startsWith('20')&&p.length==12?'0'+p.slice(2):(p?'+'+p:'');
const ALLB=()=>CFG.boats.concat((CFG.partners||[]).map(p=>({id:p.id,name:p.name,cap:p.cap,marina:p.marina?'_p':'portrait',partner:true,pm:p.marina,pcap:p.captain,pphone:p.phone})));
const boat=id=>ALLB().find(b=>b.id==id)||{name:id,marina:'portrait'};
// partner booking money split: deposit (half) to us, our fixed fee, the partner's part, the rest paid on board
const pSplit=b=>{const dep=Math.ceil((+b.total||0)/2),fee=b.fee??(CFG.partnerFee??1500);return {dep,fee,toP:Math.max(0,dep-fee),onB:(+b.total||0)-dep}};
async function api(path,body){const r=await fetch(path,{method:body?'POST':'GET',headers:{'x-key':KEY,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({error:'net'}));if(r.status==401){logout();throw 0}
 if(body&&j.ok&&/^\/api\/bookings/.test(path)){if(j.booking)remember(j.booking.id,j.booking);else if(body.action==='delete')remember(path.split('/').pop(),null)}return j}
function logout(){KEY='';try{localStorage.removeItem('mk')}catch(e){}$('#app').hidden=true;$('#login').hidden=false}
$('#kgo').onclick=async()=>{KEY=$('#k').value.trim();$('#kerr').textContent='';try{await load();try{localStorage.setItem('mk',KEY)}catch(e){}}catch(e){$('#kerr').textContent='المفتاح مش صح'}};
$('#out').onclick=logout;
// KV takes up to a minute to show new writes everywhere: keep our own recent changes and lay them over what the server returns.
let RECENT={};try{RECENT=JSON.parse(sessionStorage.getItem('rc')||'{}')}catch(e){}
function remember(id,b){RECENT[id]={b,t:Date.now()};try{sessionStorage.setItem('rc',JSON.stringify(RECENT))}catch(e){}}
function applyRecent(list){const now=Date.now(),m=new Map(list.map(x=>[x.id,x]));for(const[id,r]of Object.entries(RECENT)){if(now-r.t>120000){delete RECENT[id];continue}if(r.b)m.set(id,r.b);else m.delete(id)}return[...m.values()].sort((a,b)=>a.start.localeCompare(b.start))}
function goTo(b){if(b&&b.boat)BOAT=b.boat;if(b&&b.date){const d=new Date(b.date+'T12:00');cur=new Date(d.getFullYear(),d.getMonth(),1)}}
// ---- staff app: install on the phone + a notification for every booking
var SDEF=null,SSTAND=matchMedia('(display-mode: standalone)').matches||navigator.standalone,SPUSH='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();SDEF=e;appBar()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/staff-sw.js',{scope:'/staff'}).catch(()=>{});
function sKeep(){try{caches.open('kstaff').then(c=>c.put('/staff/_k',new Response(KEY)))}catch(e){}}
function u8s(b){const p='='.repeat((4-b.length%4)%4),s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function sPush(quiet){try{if(!quiet&&await Notification.requestPermission()!='granted'){appBar();return}
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub){const k=await api('/api/captain/push');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8s(k.key)})}
 sKeep();await api('/api/captain/push',{sub:sub.toJSON()});if(!quiet){appBar();alert('🔔 التنبيهات اشتغلت — هيوصلك إشعار مع كل حجز جديد')}}catch(e){if(!quiet)alert('ما عرفتش أفعّل التنبيهات على الجهاز ده')}}
function appBar(){const el=$('#appBar');if(!el||!KEY)return;let h='';const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 if(!SSTAND)h+=SDEF?'<button type="button" class="dark" id="sInst" style="width:auto">📲 نزّل تطبيق الحجوزات · Install app</button>':(ios?'<span class="hint">📲 عشان تنزّل التطبيق: من سفاري دوس زرار المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية»</span>':'');
 if(SPUSH&&Notification.permission=='default')h+='<button type="button" id="sPush" style="width:auto;background:#d32f2f;color:#fff;border:0;font-weight:700;animation:pulse 1.6s infinite">🔔 فعّل تنبيهات الحجوزات · Enable notifications</button>';
 else if(SPUSH&&Notification.permission=='denied')h+='<span class="hint">🔔 التنبيهات مقفولة — افتحها من إعدادات الموبايل</span>';
 else if(!SPUSH&&ios&&!SSTAND)h+='<span class="hint">🔔 التنبيهات على الآيفون بتشتغل بعد ما تنزّل التطبيق وتفتحه من الشاشة الرئيسية</span>';
 el.innerHTML=h;el.hidden=!h;const a=$('#sInst');if(a)a.onclick=async()=>{SDEF.prompt();await SDEF.userChoice;SDEF=null;appBar()};const p=$('#sPush');if(p)p.onclick=()=>sPush(false)}
async function load(){setTimeout(()=>{appBar();sKeep();if(SPUSH&&Notification.permission=='granted')sPush(true)},800);const a=new Date(cur.getFullYear(),cur.getMonth(),1),from=addD(ymd(a),-7),to=addD(ymd(new Date(cur.getFullYear(),cur.getMonth()+1,0)),45);
 const j=await api('/api/bookings?from='+from+'&to='+to);if(j.ver&&j.ver!=='__VER__'&&!document.getElementById('stale')){const d=document.createElement('div');d.id='stale';d.style.cssText='position:sticky;top:0;z-index:99;background:#c2453d;color:#fff;padding:12px;text-align:center;font-weight:700;cursor:pointer';d.textContent='فيه تحديث جديد للصفحة — دوس هنا عشان تعمل ريفرش قبل ما تكمل';d.onclick=()=>location.reload();document.body.prepend(d);$('#pgo').disabled=true}ME=j.me;CFG=j.cfg;LIST=applyRecent(j.list);$('#login').hidden=true;$('#app').hidden=false;$('#me').textContent=ME.name;$('#set').hidden=!ME.admin;
 if(!ALLB().some(b=>b.id==BOAT))BOAT=CFG.boats[0].id;render()}
function season(d){const m=+d.slice(5,7),dd=+d.slice(8,10);return (m>=4&&m<=9)||(m==10&&dd<=15)?'summer':'winter'}
function suggest(b){ // returns [price, note] — Morgana price list; others are typed by hand
 if(boat(b.boat).partner){const g=+b.guests||0,ex=Math.max(0,Math.min(g,12)-10)*500,[pr,n]=suggest({...b,boat:'morgana'});return pr?[pr+ex,n+' (زي Morgana)'+(ex?' + '+(Math.min(g,12)-10)+' فرد زيادة × 500':'')+(g>12?' · ⚠️ أقصى عدد 12':'')]:[0,n]}
 if(b.boat!='morgana'){const BIG={portofino2:[8000,11000,14000],coquette:[10000,12000,15000]}[b.boat];if(!BIG)return [0,'السعر يتكتب بالإيد للمركب ده'];
  const dw=new Date(b.date+'T12:00').getDay(),i=(dw==5||b.holiday)?2:dw==6?1:0;
  if(season(b.date)=='winter'&&b.trip=='day')return [BIG[i],'سعر الشتاء (6 – 4)'];if(season(b.date)=='summer'&&b.trip=='sunset')return [4000,'رحلة الساعتين صيف'];if(season(b.date)=='summer'&&b.trip=='day'){const W={portofino2:[11000,10000,10000,10000,11000,16500,12000],coquette:[12000,11000,11000,11000,12000,18000,14000]}[b.boat];return [W[(dw==5||b.holiday)?5:dw],'سعر الصيف (6 – 4)']}return [0,'السعر يتكتب بالإيد للرحلة دي']}
 const dw=new Date(b.date+'T12:00').getDay(),fri=dw==5||b.holiday,sat=dw==6,fish=b.kind=='fishing'?2000:0,s=season(b.date),t=b.trip;
 if(s=='winter'){if(t=='day')return[(fri?5500:sat?4500:3500)+fish,'سعر الشتاء'];if(t=='h24m'||t=='h24e')return[(fri?9000:sat?7000:6000)+fish,'سعر 24 ساعة شتاء'];}
 else{if(t=='day')return[(fri?12000:sat?8500:(dw==0||dw==4)?7000:6000)+fish,'سعر الصيف'];if(t=='sunset')return[(fri||sat)?2500:2000,'غروب صيف'];}
 return [0,'السعر يتكتب بالإيد للرحلة دي']}
// The three bookable periods of a day: 6 AM–4 PM, 4–6 PM, 6 PM–6 AM next day
const SLOTS=[['day','06:00','16:00',0,'صباحي','6ص–4م'],['sunset','16:00','18:00',0,'غروب','4–6م'],['night6','18:00','06:00',1,'مسائي','6م–6ص']];
// same rule as the server: an unpaid website request stops holding the day after 5 minutes
const held=b=>b.status=='confirmed'||(b.status=='pending'&&!b.released&&(b.receipt||b.source!='الموقع'||Date.now()-b.created<3e5));
const unpaid=b=>b.status=='pending'&&!held(b);
function slots(f,s){return '<div class="sl">'+SLOTS.map(([k,a,z,nx,lab,tm])=>{const from=s+'T'+a,to=addD(s,nx)+'T'+z;
 const by=LIST.find(b=>b.boat==f&&held(b)&&b.start<to&&from<b.end);
 if(!by)return '<button class="free" data-slot="'+k+'" data-d="'+s+'" title="'+lab+' '+tm+' — متاح، دوس عشان تحجز"><b>'+lab+'</b><i>'+tm+'</i></button>';
 return '<button class="busy'+(by.status=='pending'?' p':'')+'" data-id="'+by.id+'" title="'+lab+' '+tm+' — محجوز · '+fmt(by.total)+' ج"><b>'+lab+'</b><i>'+(by.start>=from&&by.start<to?fmt(by.total)+' ج':'محجوز')+'</i></button>'}).join('')+
 (LIST.some(b=>b.boat==f&&b.status=='cancelled'&&b.date==s)?'<button class="xc" data-id="'+LIST.find(b=>b.boat==f&&b.status=='cancelled'&&b.date==s).id+'">ملغي</button>':'')+
 (LIST.some(b=>b.boat==f&&unpaid(b)&&b.date==s)?'<button class="xc" data-id="'+LIST.find(b=>b.boat==f&&unpaid(b)&&b.date==s).id+'" title="حجز من الموقع ما اتدفعش — اليوم متاح">ما دفعش</button>':'')+'</div>'}
function render(){const y=cur.getFullYear(),m=cur.getMonth(),f=BOAT;$('#tabs').innerHTML=CFG.boats.map(b=>'<button class="'+b.id+(b.id==f?' on':'')+'" data-boat="'+b.id+'">'+b.name+'<small>'+b.cap+' فرد</small></button>').join('')+((CFG.partners||[]).length?'<span class="ptl">🤝 الشركاء</span>'+CFG.partners.map(b=>'<button class="pt'+(b.id==f?' on':'')+'" data-boat="'+b.id+'">'+esc(b.name)+'<small>'+(b.cap?b.cap+' فرد':'شريك')+'</small></button>').join(''):'');$('#mon').textContent=AR_M[m]+' '+y;
 const first=new Date(y,m,1),start=new Date(first);start.setDate(1-first.getDay());const today=ymd(new Date());let h=AR_D.map(d=>'<div class="dow">'+d+'</div>').join('');
 for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const s=ymd(d);
  const items=LIST.filter(b=>b.boat==f&&b.start.slice(0,10)<=s&&b.end.slice(0,10)>=s&&!(b.end.slice(0,10)==s&&b.end.slice(11)<='08:00'&&b.start.slice(0,10)!=s));
  h+='<div class="day'+(d.getMonth()!=m?' out':'')+(s==today?' today':'')+'"><div class="n"><span>'+d.getDate()+'</span><button data-new="'+s+'" title="حجز جديد">+</button></div>'+slots(f,s)+'</div>'}
 $('#cal').innerHTML=h;
 const up=LIST.filter(b=>b.status!='cancelled'&&!unpaid(b)&&b.end.slice(0,10)>=today&&b.boat==f);
 $('#up').innerHTML=up.map(b=>{const rest=b.total-b.paid;return '<div class="row" data-id="'+b.id+'"><b>'+b.date.split('-').reverse().join('/')+'</b><span>'+boat(b.boat).name+'</span><span>'+tripLab(b,'ar')+'</span><span>'+esc(b.name)+'</span><span class="s">'+loc(b.phone)+'</span><span class="tag'+(rest?' due':'')+'">'+(b.status=='pending'?'⏳ مستني عربون'+(b.receipt?' · رفع التحويل':''):rest?'باقي '+fmt(rest):'مدفوع بالكامل')+'</span><span class="s">'+esc(b.by||'')+'</span></div>'}).join('')||'<p class="hint">مفيش حجوزات جاية.</p>'}
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.addEventListener('click',e=>{const t=e.target.closest('[data-boat]');if(t){BOAT=t.dataset.boat;try{localStorage.setItem('mb',BOAT)}catch(x){}return render()}const n=e.target.closest('[data-new]');if(n)return openEdit(null,n.dataset.new);const sl=e.target.closest('[data-slot]');if(sl){openEdit(null,sl.dataset.d);F.trip.value=sl.dataset.slot;applyPreset();return}const c=e.target.closest('[data-id]');if(c)openView(c.dataset.id)});
$('#prev').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);load()};$('#next').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);load()};
$('#tod').onclick=()=>{cur=new Date();load()};$('#add').onclick=()=>openEdit(null,ymd(new Date()));
// ---- form
const F=$('#f');
function fillSelects(){$('#fboat').innerHTML='<optgroup label="مراكبنا">'+CFG.boats.map(b=>'<option value="'+b.id+'">'+b.name+' ('+b.cap+' فرد)</option>').join('')+'</optgroup>'+((CFG.partners||[]).length?'<optgroup label="🤝 مراكب الشركاء">'+CFG.partners.map(b=>'<option value="'+b.id+'">'+esc(b.name)+(b.cap?' ('+b.cap+' فرد)':'')+'</option>').join('')+'</optgroup>':'');
 $('#fcap').innerHTML='<option value="">—</option>'+CFG.captains.map(c=>'<option>'+esc(c.name)+'</option>').join('')}
function showD2(){const c=$('#ftrip').value=='custom';$('#fdate2L').hidden=!c;$('#fdate2L').style.display=c?'block':'none';if(!c)$('#fdate2').value=''}
function applyPreset(){showD2();const p=PRESET[$('#ftrip').value];if(p){$('#ft1').value=p[0];$('#ft2').value=($('#ftrip').value=='day'&&(($('#fboat').value!='morgana'&&!boat($('#fboat').value).partner)||season($('#fdate').value||'2026-01-01')=='summer'))?'16:00':p[1]}reprice()}
let autoPrice=true;
const XK=['rod','bait','snorkel','meal_sea','meal_fish'];
function xUnit(k,date){const s=season(date||'2026-01-01')=='summer';return {rod:s?200:100,bait:s?200:150,snorkel:100,meal_sea:800,meal_fish:350}[k]}
function setPamt(){const t=+$('#ftotal').value||0,full=(document.querySelector('input[name=pamt]:checked')||{}).value=='full';$('#fpaidT').textContent=full?'المبلغ المطلوب في اللينك (كامل)':'العربون المطلوب في اللينك';if(t)$('#fpaid').value=full?t:Math.ceil(t/2)}
document.addEventListener('input',e=>{const t=e.target;if(!t||t.tagName!='INPUT'||!/^phone2?$/.test(t.name))return;const v=t.value,c=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^\d+]/g,'').replace(/(?!^)\+/g,'');if(c!==v)t.value=c},true);
document.addEventListener('change',e=>{if(e.target&&e.target.name=='pamt'){setPamt();return}if(e.target&&e.target.id=='fpend'){const on=e.target.checked;$('#fpendL').style.background=on?'#ffe1d6':'#fff4f0';$('#fpendL').style.borderStyle=on?'solid':'dashed';$('#fpaidT').textContent=on?'العربون المطلوب في اللينك':'العربون المدفوع';$('#fpaid').closest('label').style.color=on?'#b23a1f':'';$('#fpamt').hidden=!on;$('#fpamt').style.display=on?'flex':'none';if(on)setPamt();$('#fsave').textContent=on?'حفظ واعمل لينك الدفع 💳':'حفظ وتأكيد الحجز'}});
// partner boat chosen: show the money split, and warn when Morgana itself is free for that time (Morgana first)
function partBox(){const el=$('#fpart');if(!el)return;const bt=boat($('#fboat').value);if(!bt.partner){el.hidden=true;return}
 const b=formData(),sp=pSplit(b),g=+b.guests||0;
 const mFree=!LIST.some(x=>x.boat=='morgana'&&x.status!='cancelled'&&(x.status=='confirmed'||x.source!='الموقع'||Date.now()-x.created<3e5||x.receipt)&&x.start<b.end&&b.start<x.end)&&(!g||g<=((CFG.boats.find(x=>x.id=='morgana')||{}).cap||10));
 el.hidden=false;el.innerHTML=(mFree?'<div class="alert" style="margin:0 0 8px">⚠️ <b>Morgana فاضية في المعاد ده</b>'+(g?' وتشيل '+g+' أفراد':'')+' — رشّحها للعميل الأول.</div>':'')+
  '<b>🤝 حجز على مركب شريك: '+esc(bt.name)+'</b><div class="hint" style="margin:4px 0 0">العربون (نص الإجمالي) لينا: <b>'+fmt(sp.dep)+'</b> · عمولتنا: <b>'+fmt(sp.fee)+'</b> · نحوّل للشريك: <b>'+fmt(sp.toP)+'</b> · الباقي على المركب للريس: <b>'+fmt(sp.onB)+'</b><br>💳 لو عملت لينك دفع، هيبقى بالعربون بس ('+fmt(sp.dep)+').</div>'}
['#fboat','#fdate','#ft1','#ft2','#ftotal'].forEach(q=>{const e=$(q);if(e)e.addEventListener('input',partBox),e.addEventListener('change',partBox)});
function formData(){const fd=Object.fromEntries(new FormData(F));if(fd.pending){fd.pending=true;fd.deposit=Math.min(+fd.total||0,+fd.paid||0)||Math.ceil((+fd.total||0)/2);fd.paid=0}else delete fd.pending;const p=PRESET[fd.trip];let d2=p?addD(fd.date,p[2]):(fd.t2<=fd.t1?addD(fd.date,1):fd.date);if(!p&&fd.date2&&fd.date2>d2)d2=fd.date2;delete fd.date2;
 const extras={};XK.forEach(k=>{const n=Math.max(0,parseInt(fd['x_'+k])||0);delete fd['x_'+k];if(n)extras[k]=n});
 return {...fd,extras,holiday:$('#fhol').checked,start:fd.date+'T'+fd.t1,end:d2+'T'+fd.t2}}
function xSum(b){return XK.reduce((a,k)=>a+(b.extras[k]||0)*xUnit(k,b.date),0)}
function xLabels(){const d=$('#fdate').value;XK.forEach(k=>{$('#xp_'+k).textContent=xUnit(k,d)+' ج'})}
function reprice(){partBox();xLabels();const b=formData();let[p,n]=suggest(b);const x=xSum(b);if(x){n+=' + إضافات '+fmt(x);if(p)p+=x}$('#fhint').textContent=n+(p?' · المقترح '+fmt(p)+' · العربون نص المبلغ':(x?' (ضيفهم على السعر)':''));if(p&&autoPrice){$('#ftotal').value=p;$('#fpaid').value=p/2}}
document.querySelectorAll('.xin').forEach(i=>i.addEventListener('input',reprice));
F.guests.addEventListener('input',()=>{if(boat($('#fboat').value).partner)reprice();else partBox()});
['#fkind','#fhol'].forEach(s=>$(s).addEventListener('change',reprice));['#fboat','#fdate'].forEach(s=>$(s).addEventListener('change',applyPreset));$('#ftrip').addEventListener('change',applyPreset);
$('#ftotal').addEventListener('input',()=>{autoPrice=false;if($('#fpend')&&$('#fpend').checked)setPamt();else $('#fpaid').value=Math.round(($('#ftotal').value||0)/2)});
function openEdit(b,date){editing=b;fillSelects();F.reset();$('#ferr').textContent='';$('#ft').textContent=b?'تعديل الحجز':'حجز جديد';autoPrice=!b;
 if(b){for(const k of['boat','trip','kind','guests','name','captain','total','paid','lang','source','note','commission'])if(F[k])F[k].value=b[k]||(k=='commission'?'':b[k]??'');F.phone.value=loc(b.phone);F.phone2.value=loc(b.phone2);XK.forEach(k=>F['x_'+k].value=(b.extras&&b.extras[k])||'');$('#fhol').checked=!!b.holiday;F.date.value=b.date;$('#ft1').value=b.start.slice(11);$('#ft2').value=b.end.slice(11);showD2();if(b.trip=='custom'&&b.end.slice(0,10)>addD(b.date,b.end.slice(11)<=b.start.slice(11)?1:0))$('#fdate2').value=b.end.slice(0,10);reprice()}
 else{F.boat.value=BOAT;F.date.value=date;F.trip.value='day';applyPreset()}
 $('#fpendL').hidden=!!b;if($('#fpend')){$('#fpend').checked=false;$('#fpend').dispatchEvent(new Event('change',{bubbles:true}))}
 xLabels();dView.close();dEdit.showModal()}
F.addEventListener('submit',async e=>{if(e.submitter&&e.submitter.value=='cancel')return;e.preventDefault();await save(false)});
async function save(force){const b=formData();$('#ferr').textContent='';$('#fsave').disabled=true;
 const j=editing?await api('/api/bookings/'+editing.id,{...b,action:'update',force}):await api('/api/bookings',{...b,force});$('#fsave').disabled=false;
 if(j.error=='clash'){if(confirm('المركب ده محجوز في نفس الوقت ('+j.with.name+' '+j.with.start.replace('T',' ')+'). تسجل الحجز برضو؟'))return save(true);return}
 if(j.error){$('#ferr').textContent='راجع: '+(j.fields||[j.error]).map(x=>({boat:'المركب',time:'المواعيد',name:'الاسم',phone:'الموبايل',total:'السعر',paid:'العربون أكبر من السعر'}[x]||x)).join('، ');return}
 dEdit.close();goTo(j.booking);await load();openView(j.booking.id)}

// ---- expenses posted in the group ("5$ حساب جوجل", "300 بنزين") — picked out of the pasted text, saved to Daily Rental only
const CX={fuel:'بنزين',oil:'زيت',maint:'صيانة',license:'ترخيص بحري',permit:'تصريح مخابرات',food:'أكل',bait:'طعم',rods:'سنانير',ice:'تلج',tips:'تيبس',taxi:'مواصلات / تاكسي',trip:'مصاريف رحلة',other:'أخرى'};
function cxCat(l){const m=[['fuel',/بنز|سولار|fuel|جاز/],['oil',/زيت|oil/],['bait',/طعم|bait/],['rods',/سنان|سنار/],['food',/أكل|اكل|وجب|food/],['license',/ترخيص|رخص/],['permit',/تصر|مخابرات/],['taxi',/تاكس|تكس|مواصل|اوبر|uber/],['tips',/تيب|بقشيش/],['maint',/صيان|تصليح|قطع\s*غيار|ميكانيك|كهربا|بطاري|موتور/],['ice',/تلج|ثلج/]];for(const [k,r] of m)if(r.test(l))return k;return 'other'}
function waHead(l){let m=l.match(/^\[?\s*(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?\s*m\.?|ص|م)?)\s*,?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*\]\s*([^:]{1,60}):\s*(.*)$/i);
 if(!m){const n=l.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s*(\d{1,2}:\d{2}\s*(?:[ap]\.?\s*m\.?|ص|م)?)\s*-\s*([^:]{1,60}):\s*(.*)$/i);if(n)m=[n[0],n[4],n[1],n[2],n[3],n[5],n[6]]}
 if(!m){const q=l.match(/^\[\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*,\s*(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?\s*m\.?|ص|م)?)\s*\]\s*([^:]{1,60}):\s*(.*)$/i);if(q)m=[q[0],q[4],q[2],q[1],q[3]||String(new Date().getFullYear()),q[5],q[6]]}
 if(!m)return null;let y=+m[4];if(y<100)y+=2000;return {date:y+'-'+String(m[3]).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0'),text:m[6]}}
function expLine(l){const t=l.replace(/@/g,'').trim();if(!t||t.length>120)return null;
 if(/رسال|تا?[أا]?كيد|الحجز|بدفع|اصل|متبقي|عمول|افراد|أفراد|فرد|اشخاص|سنان|اطباق|أطباق|سنوركل|نضار|وجب[هة]\s*(بحري|سمك)|[اإأ]لغ|ملغ|كنسل|cancel|استرد|استرجاع|عربون|refund|reservation|من\s*\d{1,2}\s*(ص|م|:)|morgana|portofino|coquette|مرجان|موبايل|mobile/i.test(t))return null;
 if(/\d{9,}/.test(t.replace(/[\s\-]/g,''))||/\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4}/.test(t))return null;
 const m=t.match(/(\d[\d,]*(?:\.\d+)?)\s*(\$|دولار|usd|جنيه|جم|ج\.?م|ج|egp|le)?/i);if(!m)return null;
 const amt=Number(m[1].replace(/,/g,'')),usd=/\$|دولار|usd/i.test(m[2]||'')||/\$|دولار|usd/i.test(t);
 const rest=(t.slice(0,m.index)+' '+t.slice(m.index+m[0].length)).replace(/\$|دولار|usd/gi,'').trim();
 if((rest.match(/[؀-ۿa-z]/gi)||[]).length<2)return null;
 if(!(usd?amt>=1:amt>=10))return null;
 const parts=rest.split(/\s*=\s*/),label=parts[0].replace(/^[-–•:،,\s]+|[-–•:،,\s]+$/g,'')||parts.slice(1).join(' '),note=parts.slice(1).join(' ').trim();
 return {amount:usd?'':amt,usd:usd?amt:0,label,note,cat:cxCat(rest),src:t}}
function extractExpenses(raw){const t=String(raw||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/‏|‎|‪|‬/g,'');
 const keep=[],exps=[];let inBody=false,cur='',hadB=false,since=0;const today=new Date(Date.now()+2*36e5).toISOString().slice(0,10);
 for(const line of t.split(/\n/)){let x=line;const h=waHead(line.trim());if(h){cur=h.date;x=h.text;inBody=false;since++}
  if(/رسال[هة]\s*تا?[أا]?كيد\s*الحجز|reservation\s*confirmation/i.test(x)){inBody=true;hadB=true;since=0}
  // "عمولة خارجية": a reply right under a booking = commission we pay on that booking (stays with the booking);
  // on its own = commission Morgana earned from a booking it made for another boat → income
  const cm=!inBody&&/عمول[هة]/.test(x)&&(x.match(/(\d[\d,]*)/)||[])[1];
  if(cm){if(hadB&&since<=1){keep.push(x);continue}
   const amt=Number(cm.replace(/,/g,''));if(amt>=10){exps.push({kind:'income',amount:amt,usd:0,label:'عمولة خارجية داخلة',note:x.replace(/@/g,'').replace(/(\d[\d,]*)/,'').replace(/عمول[هة]\s*(خارجي[هة])?/,'').replace(/^[\s:=\-–]+|[\s:=\-–]+$/g,''),cat:'income',src:x.trim(),date:cur||today});continue}}
  if(inBody){if(/^\+?[\d\s\-]{10,20}$/.test(x.replace(/^(mobile|موبايل|رقم)\s*:?\s*/i,'').trim())&&x.replace(/\D/g,'').length>=10)inBody=false;keep.push(x);continue}
  const e=expLine(x);if(e){e.date=cur||today;exps.push(e)}else keep.push(x)}
 return {text:keep.join('\n'),exps}}
function showExps(exps){const opt=c=>Object.keys(CX).map(k=>'<option value="'+k+'"'+(k==c?' selected':'')+'>'+CX[k]+'</option>').join('');
 $('#pexp').innerHTML=!exps.length?'':'<div style="border:1px solid var(--line);border-radius:12px;padding:10px;margin-top:10px"><b>💸 مصاريف لقيتها في الرسايل ('+exps.length+')</b><div class="hint">هتتسجل في Daily Rental بس (مش على عهدة الريس). راجع المبلغ والنوع.</div>'+
  exps.map((e,i)=>'<div class="cxr" data-i="'+i+'" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)">'+
   '<input class="cxl" value="'+esc(e.label)+'" placeholder="المصروف" style="grid-column:1/-1">'+
   '<input class="cxa" inputmode="numeric" dir="ltr" value="'+(e.amount||'')+'" placeholder="'+(e.usd?'كام جنيه؟ ('+e.usd+'$)':'المبلغ بالجنيه')+'"'+(e.usd?' style="border-color:var(--warn)"':'')+'>'+
   '<input class="cxd" type="date" value="'+e.date+'">'+
   (e.kind=='income'?'<select class="cxc"><option value="income" selected>💰 إيراد (عمولة داخلة)</option>'+opt('')+'</select>':'<select class="cxc">'+opt(e.cat)+'</select>')+'<input class="cxn" value="'+esc([e.note,e.usd?e.usd+'$':''].filter(Boolean).join(' · '))+'" placeholder="ملاحظة">'+
   '<label style="grid-column:1/-1;font-size:.85rem;display:flex;align-items:center;gap:6px"><input type="checkbox" class="cxk" checked style="width:auto;margin:0">سجّله</label></div>').join('')+
  '<div class="acts"><button class="pri" type="button" id="cxSave">💾 سجّلهم في Daily Rental</button></div><div id="cxMsg" class="hint"></div></div>';
 const b=$('#cxSave');if(!b)return;b.onclick=async()=>{const items=[...document.querySelectorAll('#pexp .cxr')].filter(r=>r.querySelector('.cxk').checked).map(r=>{const e=exps[+r.dataset.i];return {label:r.querySelector('.cxl').value,amount:parseInt(String(r.querySelector('.cxa').value).replace(/[^\d]/g,''))||0,date:r.querySelector('.cxd').value,cat:r.querySelector('.cxc').value,note:r.querySelector('.cxn').value,src:e.src}});
  const bad=items.filter(x=>!x.amount);if(bad.length){$('#cxMsg').textContent='⚠️ اكتب المبلغ بالجنيه لـ: '+bad.map(x=>x.label).join('، ');return}
  if(!items.length){$('#cxMsg').textContent='مفيش حاجة متعلّمة';return}
  b.disabled=true;const j=await api('/api/expenses',{items});b.disabled=false;
  $('#cxMsg').textContent=j.ok?'✓ اتسجل '+j.saved+' مصروف'+(j.saved<items.length?' ('+(items.length-j.saved)+' كانوا متسجلين قبل كده)':'')+' — هيظهروا في Daily Rental':'⚠️ '+(j.error||'ما اتسجلش')}}
// ---- paste a WhatsApp confirmation
// Reads a Morgana booking-confirmation message (Arabic or English, as staff write it on WhatsApp).
function parseConfirm(raw){
  var t=String(raw||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)}).replace(/‏|‎|‪|‬|\*/g,'').replace(/\.{3,}/g,'\n');
  var o={},low=t.toLowerCase();
  var dm=t.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})/);
  if(dm){var y=+dm[3];if(y<100)y+=2000;o.date=y+'-'+String(dm[2]).padStart(2,'0')+'-'+String(dm[1]).padStart(2,'0')}
  var num=function(s){return Number(String(s).replace(/[^\d]/g,''))||0};
  var pm=t.match(/بدفع\s*مبلغ\s*([\d,.]+)[\s\S]*?(?:من\s*)?اصل\s*([\d,.]+)/)||t.match(/paying\s*([\d,.]+)[\s\S]*?out\s*of\s*([\d,.]+)/i);
  if(pm){o.paid=num(pm[1]);o.total=num(pm[2])}
  o.kind=/صيد|fishing/i.test(t)?'fishing':'outing';
  var h24=/24\s*(ساع|hour)/i.test(t);
  var tm=t.match(/من\s*(\d{1,2})(?::(\d{2}))?\s*(ص|م|صباح\S*|مساء\S*|am|pm|ال?صبح|ال?عصر|ال?مغرب|بالليل|ليلا|ال?[ضظ]هر)?(?:\s*(?:يوم\s*)?(?:ال)?(?:احد|أحد|اثنين|إثنين|ثلاثاء|اربعاء|أربعاء|خميس|جمع[هة]|سبت))?\s*(?:الي|إلى|الى|لحد|ل|لـ|-)\s*(\d{1,2})(?::(\d{2}))?\s*(ص|م|صباح\S*|مساء\S*|am|pm|ال?صبح|ال?عصر|ال?مغرب|بالليل|ليلا|ال?[ضظ]هر)?/i)||t.match(/from\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|-)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  var s=6,e=17;
  if(tm){s=+tm[1];e=+tm[4];var sa=(tm[3]||'').toLowerCase(),ea=(tm[6]||'').toLowerCase();
    var PMW=/^(pm|مساء|ال?عصر|ال?مغرب|بالليل|ليلا)/,AMW=/^(am|صباح|ص|ال?صبح)/;
    if(PMW.test(sa)&&s<12)s+=12; if(PMW.test(ea)&&e<12)e+=12;
    if(!PMW.test(sa)&&!AMW.test(sa)&&!/^ال?[ضظ]هر/.test(sa)){ if(s<=5)s+=12; }          // "م" is written for any time: 1–5 → afternoon, 6–11 → morning
    if(!PMW.test(ea)&&!AMW.test(ea)&&!/^ال?[ضظ]هر/.test(ea)){ if(e<=7&&!(h24&&e===s-12))e+=12; }
    if(h24){e=s}}
  else if(h24){s=6;e=6}
  var pad=function(n){return String(n).padStart(2,'0')};
  o.t1=pad(s%24)+':'+(tm&&tm[2]?tm[2]:'00'); o.t2=pad(e%24)+':'+(tm&&tm[5]?tm[5]:'00');
  o.trip=h24?'custom':(s>=15?'custom':'day'); if(h24&&s===6)o.trip='h24m'; if(h24&&s===17)o.trip='h24e'; if(!h24&&s===6&&e===17)o.trip='day';
  if(!h24&&s===17&&e===6)o.trip='night5'; if(!h24&&s===16&&e===18)o.trip='sunset';
  // multi-day trips (e.g. 36 hours: Friday 6 AM → Saturday 5 PM): second date, "N ساعة" ≥ 24, or end weekday
  var days=0,dall=[],dre=/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})/g,dx;while((dx=dre.exec(t)))dall.push(dx);
  if(o.date&&dall.length>1){var y2=+dall[1][3];if(y2<100)y2+=2000;var d2=y2+'-'+String(dall[1][2]).padStart(2,'0')+'-'+String(dall[1][1]).padStart(2,'0');var df=Math.round((new Date(d2+'T12:00')-new Date(o.date+'T12:00'))/864e5);if(df>0&&df<7)days=df}
  var hm=t.match(/(\d{2})\s*(?:ساع[هة]|ساعات|hours?|hrs?)/i);if(!days&&hm&&+hm[1]>24&&+hm[1]<=96)days=Math.floor((s+ +hm[1])/24);
  if(!days&&o.date){var WD=['احد','اثنين','ثلاثاء','اربعاء','خميس','جمعة','سبت'],WE=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    var em=t.replace(/[أإآ]/g,'ا').replace(/ه(\s|$)/g,'ة$1').match(/(?:الي|الى|لحد|to|until)\s*\d{1,2}(?::\d{2})?\s*\S*\s*(?:\S+\s*)?(?:يوم\s*)?(?:ال)?(احد|اثنين|ثلاثاء|اربعاء|خميس|جمعة|سبت|sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i);
    if(em){var wi=WD.indexOf(em[1]);if(wi<0)wi=WE.indexOf(em[1].toLowerCase());var df2=(wi-new Date(o.date+'T12:00').getDay()+7)%7;if(df2>0)days=df2}}
  if(days>0&&!h24){o.days=days;o.trip='custom'}
  o.boat=/portofino|بورتوفينو/i.test(t)?'portofino2':/coquette|كوكيت|كوكات/i.test(t)?'coquette':'morgana';
  var lines=t.split(/\n+/).map(function(l){return l.trim()}).filter(Boolean);
  var phones=[];lines.forEach(function(l){var d=l.replace(/^(mobile|موبايل|رقم)\s*:?\s*/i,'');if(/^\+?[\d\s\-]{10,20}$/.test(d)&&d.replace(/\D/g,'').length>=10)phones.push(d.replace(/[\s\-]/g,''))});
  o.phone=phones[0]||'';o.phone2=phones[1]||'';
  var nm=t.match(/name\s*:\s*(.+)/i);
  if(nm)o.name=nm[1].trim();
  else{var idx=lines.findIndex(function(l){return /^(morgana|portofino|coquette)/i.test(l)});
    if(idx>=0)for(var k=idx+1;k<lines.length;k++){if(!/\d{6,}/.test(lines[k])){o.name=lines[k];break}}}
  var ti=lines.findIndex(function(l){return /^(من|from)\s*\d/i.test(l)}),bi=lines.findIndex(function(l){return /^(morgana|portofino|coquette)/i.test(l)});
  if(ti>=0&&bi>ti)o.note=lines.slice(ti+1,bi).map(function(l){return l.replace(/^[-–•]\s*/,'')}).join(' · ');
  // replies under the message (cancel / refund / commission), as copied from WhatsApp
  var pl=-1;lines.forEach(function(l,i){if(/^\+?[\d\s\-]{10,20}$/.test(l.replace(/^(mobile|موبايل|رقم)\s*:?\s*/i,''))&&l.replace(/\D/g,'').length>=10)pl=i});
  var tail=pl>=0?lines.slice(pl+1):[];
  var tt=tail.join(' ');
  o.cancel=/(^|\s)(ال)?[اإأ]لغ[اى]ء?|اتلغ|ملغ[يى]|كنسل|cancel/i.test(tt);
  o.refund=o.cancel&&/استرد|استرجاع|ترجيع|يرجع|رجوع|رد\s*(ال)?عربون|رجع|refund/i.test(tt)&&!/(بدون|من\s*غير|مفيش|مش|لا|no|without|non)\s*-?\s*(استرد|استرجاع|ترجيع|رد|رجوع|يرجع|refund)/i.test(tt);
  var cm=t.match(/عمول[هة]\s*(?:خارجي[هة])?\s*[:=]?\s*([\d,]+)/)||t.match(/([\d,]+)\s*(?:ج\S*\s*)?عمول[هة]/);o.commission=cm?num(cm[1]):0;
  o.extras={};var xm=function(re){var m=t.match(re);return m?+m[1]:0};
  var nr=xm(/(\d{1,2})\s*(?:سنان[يى]ر|سنار[هة]|سناره|fishing\s*rods?|rods?)/i);if(nr)o.extras.rod=nr;
  var nb=xm(/(\d{1,2})\s*(?:اطباق|أطباق|طبق|plates?\s*of)\s*(?:طعم|bait)/i);if(nb)o.extras.bait=nb;
  var ns=xm(/(\d{1,2})\s*(?:طقم|اطقم|أطقم|نضار[هة]|نضارات)?\s*(?:سنوركل|snorkel)/i);if(ns)o.extras.snorkel=ns;
  var gm=t.match(/(\d{1,3})\s*(?:افراد|أفراد|فرد|اشخاص|أشخاص|شخص|persons?|people|pax|guests?)/i);if(gm)o.guests=+gm[1];
  if(o.name)o.name=o.name.replace(/^(mr|mrs|ms|miss|أ|ا|استاذ|أستاذ|مدام)\s*[:.\/]?\s*/i,'').trim();
  if(o.name&&/^(ال)?[اإأ]لغاء|عمول/.test(o.name))o.name='';
  var extra=tail.filter(function(l){return !/^\+?[\d\s\-]{10,20}$/.test(l)});
  if(extra.length)o.note=[o.note,extra.join(' · ')].filter(Boolean).join(' · ');
  o.lang=/[a-z]{4}/i.test(t)&&/reservation/i.test(t)?'en':'ar';
  return o;
}

$('#paste').onclick=()=>{$('#ptxt').value='';$('#pres').textContent='';$('#pexp').innerHTML='';dPaste.showModal();setTimeout(()=>$('#ptxt').focus(),50)};
function splitMsgs(t){return t.split(/(?=رسال[هة]\s*تا?[أا]?كيد\s*الحجز|reservation\s*confirmation)/i).map(x=>x.trim()).filter(x=>/\d{1,2}\s*[\/\-.]\s*\d{1,2}\s*[\/\-.]\s*\d{2,4}/.test(x.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))))}
function toBooking(o){const p=PRESET[o.trip];const next=o.days||(p?p[2]:(o.t2<=o.t1?1:0));return {extras:o.extras||{},boat:o.boat,trip:o.trip,kind:o.kind,date:o.date,start:o.date+'T'+o.t1,end:addD(o.date,next)+'T'+o.t2,name:o.name||'',phone:o.phone||'',phone2:o.phone2||'',total:o.total||0,paid:o.paid||0,lang:o.lang,source:'واتساب',guests:'',captain:'',holiday:false,note:o.note||''}}
$('#pgo').onclick=async()=>{const EX=extractExpenses($('#ptxt').value);showExps(EX.exps);$('#pres').textContent='';const msgs=splitMsgs(EX.text);
 if(!msgs.length){if(!EX.exps.length)$('#pres').textContent='مش لاقي تاريخ في الرسالة. اتأكد إنك لزقت رسالة تأكيد الحجز كاملة.';return}
 const parsed=msgs.map(parseConfirm);
 if(parsed.length===1&&!parsed[0].cancel&&!EX.exps.length){const o=parsed[0];dPaste.close();openEdit(null,o.date);autoPrice=false;
  for(const k of['boat','trip','kind','name','total','paid','lang','guests','commission'])if(F[k]&&o[k]!==undefined&&o[k]!==''&&o[k]!==0)F[k].value=o[k];
  F.phone.value=o.phone||'';F.phone2.value=o.phone2||'';XK.forEach(k=>F['x_'+k].value=(o.extras&&o.extras[k])||'');xLabels();F.source.value='واتساب';F.note.value=o.note||'';$('#ft1').value=o.t1;$('#ft2').value=o.t2;showD2();if(o.days)$('#fdate2').value=addD(o.date,o.days);
  $('#fhint').textContent='اتملت من رسالة الواتساب — راجعها ودوس حفظ';$('#ft').textContent='حجز من رسالة واتساب';return}
 // same booking pasted more than once (the message, then a reply like "الغاء" or "عمولة"): the later copy wins
 const p9=x=>String(x||'').replace(/\D/g,'').slice(-9),key=o=>o.date+'|'+o.boat+'|'+(p9(o.phone)||o.name);
 const merged=new Map();for(const o of parsed){const k=key(o),prev=merged.get(k);
  if(prev){const n={...prev,...Object.fromEntries(Object.entries(o).filter(([,v])=>v!==''&&v!==0&&v!==undefined&&v!==false))};
   n.cancel=prev.cancel||o.cancel;n.refund=prev.refund||o.refund;n.note=[prev.note,o.note].filter(Boolean).join(' · ').split(' · ').filter((v,i,a)=>a.indexOf(v)==i).join(' · ');merged.set(k,n)}
  else merged.set(k,{...o})}
 let ok=0,res=[],last=null;const day={};$('#pgo').disabled=true;
 const existing=async(o)=>{if(!day[o.date]){const j=await api('/api/bookings?from='+o.date+'&to='+o.date);day[o.date]=(j&&j.list)||[]}
  const m=day[o.date].filter(x=>x.boat==o.boat&&(p9(o.phone)&&p9(x.phone)==p9(o.phone)||x.name==o.name));return m.find(x=>x.status!='cancelled')||m[0]};
 for(const o of [...merged.values()].sort((a,b)=>(b.cancel?1:0)-(a.cancel?1:0))){const b=toBooking(o);if(o.guests)b.guests=o.guests;if(o.commission)b.commission=o.commission;const tag=o.date+' '+boat(b.boat).name+' — '+(b.name||'?');
  if(!b.name||!b.phone||!b.total){res.push('⚠️ '+tag+': ناقص اسم أو موبايل أو سعر — اتسابت');continue}
  const ex=await existing(o);
  if(o.cancel){
   if(ex&&ex.status=='cancelled'){res.push('↩︎ '+tag+': متسجلة ملغية قبل كده');continue}
   if(ex){const j=await api('/api/bookings/'+ex.id,{action:'cancel',refund:o.refund});if(j.ok){ok++;remember(ex.id,j.booking);last=j.booking}
    res.push((j.ok?'❌ اتلغى ':'⚠️ ')+tag+(o.refund?' (العربون اترجع)':' (العربون مش راجع)'))}
   else{const j=await api('/api/bookings',{...b,cancelled:true,refund:o.refund});if(j.ok){ok++;last=j.booking}
    res.push((j.ok?'❌ اتسجل ملغي ':'⚠️ ')+tag+(o.refund?' (العربون اترجع)':' (العربون مش راجع)'))}
   continue}
  if(ex&&ex.status=='cancelled'){const j=await api('/api/bookings',b);if(j.ok){ok++;last=j.booking;res.push('✓ '+tag+' (كانت ملغية واتحجزت تاني)')}else res.push('⚠️ '+tag+': '+(j.error=='clash'?'اليوم محجوز لـ '+j.with.name:(j.fields||[j.error]).join(',')));continue}
  if(ex){const ch=['paid','total','guests','commission'].some(k=>(b[k]||0)!=(ex[k]||0))||(b.note&&b.note!=ex.note);
   if(!ch){res.push('↩︎ '+tag+': متسجلة قبل كده');continue}
   const j=await api('/api/bookings/'+ex.id,{...ex,...b,captain:ex.captain,source:ex.source||b.source,lang:ex.lang,action:'update',force:true});
   if(j.ok){ok++;remember(ex.id,j.booking);last=j.booking;res.push('✎ اتحدثت '+tag)}else res.push('⚠️ '+tag+': '+(j.fields||[j.error]).join(','));continue}
  const j=await api('/api/bookings',b);
  if(j.ok){ok++;last=j.booking;res.push('✓ '+tag)}
  else if(j.error==='clash')res.push('↩︎ '+tag+': اليوم محجوز لـ '+j.with.name);
  else res.push('⚠️ '+tag+': '+(j.fields||[j.error]).join(','))}
 $('#pgo').disabled=false;$('#pres').textContent='اتنفذ '+ok+' من '+merged.size+(merged.size<msgs.length?' (فيه '+(msgs.length-merged.size)+' رسالة مكررة اتجمعت)':'')+'\n'+res.join('\n');if(last)goTo(last);await load()};
// ---- messages
function hl(t,lang){let h=+t.slice(0,2),mi=t.slice(3);const mm=mi=='00'?'':':'+mi;
 if(lang=='en'){const ap=h<12?'am':'pm';return ((h%12)||12)+mm+ap}
 const w=h<12?'الصبح':h<16?'الظهر':h<18?'العصر':h<20?'المغرب':'بالليل';return ((h%12)||12)+mm+' '+w}
function tripLab(b,lang){const t=b.trip,en=lang=='en';const a=[];
 if(t=='h24m'||t=='h24e')a.push(en?'24 hours':'24 ساعه');else if(t.startsWith('night'))a.push(en?'Overnight':'مسائي');else if(t=='sunset')a.push(en?'Sunset':'غروب');
 if(b.kind=='fishing')a.push(en?'Fishing':'صيد');return a.join(' ')}
// message language = the language chosen on the booking: عربي → Arabic, English → English, عربي + English → both
const isEn=b=>b.lang=='en';
function conf(b){if(b.lang=='both')return conf({...b,lang:'ar'})+'\n\n━━━━━━━━━━\n\n'+conf({...b,lang:'en'});const d=new Date(b.date+'T12:00'),dd=b.date.split('-').reverse().map(Number).join('/'),rest=b.total-b.paid,bt=boat(b.boat),next=b.end.slice(0,10)!=b.date;
 const ph=[loc(b.phone),loc(b.phone2)].filter(Boolean).join('\n'),lab0=tripLab(b,b.lang);
 const XN={ar:{rod:'سنانير',bait:'اطباق طعم',snorkel:'نضارة سنوركلينج',meal_sea:'وجبة بحري',meal_fish:'وجبة سمك'},en:{rod:'fishing rods',bait:'bait plates',snorkel:'snorkeling masks',meal_sea:'seafood meals',meal_fish:'fish meals'}}[b.lang=='en'?'en':'ar'];
 const xl=XK.filter(k=>b.extras&&b.extras[k]>0).map(k=>b.extras[k]+' '+XN[k]);
 const lab=[lab0,xl.length?(b.lang=='en'?'Price includes:\n':'السعر شامل\n')+xl.join('\n'):''].filter(Boolean).join('\n\n');
 if(b.lang=='en')return 'Reservation confirmation\n\nThe reservation is confirmed\n\nDate: '+EN_D[d.getDay()]+'  '+dd+'\n\nby paying '+fmt(b.paid)+' out of '+fmt(b.total)+' and the remaining amount of '+fmt(rest)+' to be paid upon arrival\n\nFrom '+hl(b.start.slice(11),'en')+' to '+hl(b.end.slice(11),'en')+(next?' (next day)':'')+'\n\n'+(lab?lab+'\n\n':'')+bt.name+' '+(bt.cap||'')+'\n\nName: '+b.name+'\n\nMobile: '+ph;
 return 'رساله تاكيد الحجز\n\nتم تأكيد الحجز يوم '+AR_D[d.getDay()]+'  '+dd+' بدفع مبلغ '+fmt(b.paid)+' جم من اصل '+fmt(b.total)+' جم ومتبقي '+fmt(rest)+' يتم دفعها عند الوصول\n\nمن '+hl(b.start.slice(11),'ar')+' الي '+hl(b.end.slice(11),'ar')+(next?' (تاني يوم)':'')+'\n\n'+(lab?lab+'\n\n':'')+bt.name+'\n\n'+b.name+'\n\n'+ph}
function full(b){const bt=boat(b.boat),m=CFG.marinas[bt.marina]||{},cap=CFG.captains.find(c=>c.name==b.captain),en=b.lang=='en';
 let s=conf(b)+'\n\n📍 '+(en?m.en:m.ar)+(m.map?'\n'+m.map:'');
 if(cap)s+=en?'\n\nYour captain: '+cap.name+'\n'+loc(cap.phone):'\n\nده رقم الريس '+cap.name+' اللي هيكون معاكم\n'+loc(cap.phone);
 s+=en?'\n\nImportant: please bring original national IDs or passports, and birth certificates for children.\nAlcohol is strictly not allowed on board.\n\nHave a great day with us!':'\n\nاهم حاجه هاتوا معاكوا البطايق او الباسبورات او شهادات الميلاد للاطفال (الاصل)\n\nانشاء الله تقضوا يوم جميل وتتبسطوا';return s}
const wa=(p,t)=>'https://wa.me/'+(p||'')+'?text='+encodeURIComponent(t);
function invUrl(b){return location.origin+'/invoice/'+b.id+'/'+b.tok}
function custMsg(b){if(b.lang=='both'){const u=invUrl(b),dd=b.date.split('-').reverse().map(Number).join('/');return 'أهلا '+b.name+'\nتم تأكيد حجزك مع Morgana يوم '+dd+' ✅\nYour Morgana booking on '+dd+' is confirmed ✅\n\nفاتورة الحجز / Your invoice:\n'+u+'\n\nاهم حاجه هاتوا معاكوا البطايق او الباسبورات او شهادات الميلاد للاطفال (الاصل)\nPlease bring original IDs / passports, and birth certificates for children.\n\nانشاء الله تقضوا يوم جميل وتتبسطوا 🌊'}const u=invUrl(b),dd=b.date.split('-').reverse().map(Number).join('/');
 if(b.lang=='en')return 'Hello '+b.name+',\nYour Morgana booking on '+dd+' is confirmed ✅\n\nYour invoice:\n'+u+'\n\nPlease bring original IDs / passports, and birth certificates for children.\nSee you soon!';
 return 'أهلا '+b.name+'\nتم تأكيد حجزك مع Morgana يوم '+dd+' ✅\n\nفاتورة الحجز:\n'+u+'\n\nاهم حاجه هاتوا معاكوا البطايق او الباسبورات او شهادات الميلاد للاطفال (الاصل)\n\nانشاء الله تقضوا يوم جميل وتتبسطوا'}
async function openView(id){let b=LIST.find(x=>x.id==id);if(!b)return;
 if(!b.tok){const j=await api('/api/bookings/'+b.id,{action:'tok'});if(j.booking){Object.assign(b,j.booking)}}
 viewing=b;const bt=boat(b.boat),cap=CFG.captains.find(c=>c.name==b.captain),u=invUrl(b);
 $('#vt').textContent=bt.name+' · '+b.date.split('-').reverse().join('/')+(b.status=='cancelled'?(b.refund=='deposit'?' (ملغي · العربون اترجع)':' (ملغي · العربون مش راجع)'):b.status=='pending'?' (مستني عربون)':'');
 $('#vinfo').textContent=(b.confirmedBy?'✓ اتأكد بـ '+b.confirmedBy+' · ':'')+'سجّله: '+(b.by||'')+(b.source?' · من '+b.source:'')+(b.via?' ('+b.via+')':'')+(b.note?' · '+b.note:'');
 $('#vinv').src=u;$('#vopen').href=u;$('#vmsg').textContent=u;
 $('#wC').href=wa(b.phone,custMsg(b));$('#wG').href=wa('',conf(b)+'\n\n'+u);
 $('#wK').hidden=!cap||!cap.phone;if(cap)$('#wK').href=wa(cap.phone,conf(b));
 if(bt.partner){const sp=pSplit(b),ph=[loc(b.phone),loc(b.phone2)].filter(Boolean).join(' / ');
  $('#vinfo').textContent+=' · 🤝 مركب شريك · عربون لينا '+fmt(sp.dep)+' (اتدفع '+fmt(b.paid)+') · عمولتنا '+fmt(sp.fee)+' · للشريك '+fmt(sp.toP)+' · على المركب '+fmt(sp.onB)+(b.partnerPaid?' · ✓ اتحاسب الشريك':'');
  const msg='حجز من Morgana ⛵\n'+bt.name+'\n'+AR_D[new Date(b.date+'T12:00').getDay()]+' '+b.date.split('-').reverse().map(Number).join('/')+'\nمن '+hl(b.start.slice(11),'ar')+' الي '+hl(b.end.slice(11),'ar')+'\n'+tripLab(b,'ar')+(b.guests?'\n'+b.guests+' أفراد':'')+'\n\nالعميل: '+b.name+'\n'+ph+'\n\nالإجمالي '+fmt(b.total)+' · يتحصّل على المركب '+fmt(sp.onB)+' ج';
  $('#wK').hidden=false;$('#wK').href=wa(bt.pphone||'',msg);$('#wK').querySelector('button').textContent='📤 ابعت للريس بتاع '+bt.name}
 else{const kb=$('#wK').querySelector('button');if(kb&&kb.dataset.t)kb.textContent=kb.dataset.t}
 $('#vcx').textContent=b.status=='cancelled'?'رجّع الحجز':'إلغاء الحجز';$('#vdel').hidden=!ME.admin;$('#verr').textContent='';
 const pe=b.status=='pending';$('#vpend').hidden=!pe;if(pe){const dep=(b.deposit||b.total)-(b.paid||0);$('#vpayw').href=wa(b.phone,(b.lang=='en'?'Hello '+b.name+', to confirm your Morgana booking please pay ('+fmt(dep)+' EGP) by card here:\n':'أهلا '+b.name+'، لتأكيد حجزك مع Morgana ادفع قيمة الحجز ('+fmt(dep)+' ج) بالكارت من هنا:\n'+(b.lang=='both'?'Hello '+b.name+', to confirm your Morgana booking please pay ('+fmt(dep)+' EGP) by card here:\n':''))+payUrl(b))}$('#vrcs').innerHTML='';
 if(pe){$('#vpaid').value=b.deposit||Math.ceil(b.total/2);$('#vpinfo').textContent='الإجمالي '+fmt(b.total)+' · العربون المطلوب '+fmt(b.deposit||Math.ceil(b.total/2))+(b.receipt?' · العميل رفع صورة التحويل':' · لسه ما رفعش صورة التحويل');
  $('#vver').textContent=b.verify?(b.verify.ok?'':'الفحص الأوتوماتيك لصورة التحويل ما عدّاش:\n• '+b.verify.reasons.join('\n• ')):'';
  if(b.receipt){const cnt=(b.payments||[]).length+1;for(let i=0;i<cnt;i++)fetch('/api/receipt/'+b.id+'?n='+i,{headers:{'x-key':KEY}}).then(r=>r.ok?r.blob():null).then(x=>{if(x){const im=new Image();im.src=URL.createObjectURL(x);im.style.maxHeight='300px';im.style.borderRadius='8px';$('#vrcs').append(im)}})}
  if(b.payments&&b.payments.length)$('#vpinfo').textContent+=' · التحويلات: '+b.payments.map(p=>fmt(p.amount)+' (Ref '+p.ref+')').join(' + ')+' = '+fmt(b.paid);}
 dView.showModal()}
$('#vconf').onclick=async()=>{const j=await api('/api/bookings/'+viewing.id,{action:'confirm',paid:$('#vpaid').value});if(j.error){$('#verr').textContent=j.error=='paid'?'اكتب المبلغ صح':j.error=='clash'?'اليوم محجوز لحد تاني':j.error;return}await load();openView(viewing.id)}
function payUrl(b){return location.origin+'/api/pay/kashier?id='+b.id+'&tok='+b.tok+(b.lang=='en'?'&lang=en':b.lang=='ar'?'&lang=ar':'')}
$('#vpay').onclick=()=>navigator.clipboard.writeText(payUrl(viewing)).then(()=>{$('#vpay').textContent='اتنسخ ✓';setTimeout(()=>$('#vpay').textContent='💳 انسخ لينك الدفع بالكارت',1500)});
$('#cp').onclick=()=>navigator.clipboard.writeText(invUrl(viewing)).then(()=>{$('#cp').textContent='اتنسخ ✓';setTimeout(()=>$('#cp').textContent='نسخ اللينك',1500)});
$('#ved').onclick=()=>openEdit(viewing);
$('#vcx').onclick=async()=>{const a=viewing.status=='cancelled'?'restore':'cancel';if(a=='cancel'&&!confirm('تلغي الحجز ده؟'))return;const refund=a=='cancel'&&viewing.paid>0&&confirm('هترجّع العربون للعميل؟\nOK = أيوه هيترجع · Cancel = لأ مش راجع');const j=await api('/api/bookings/'+viewing.id,{action:a,refund});if(j.error){$('#verr').textContent=j.error=='clash'?'المركب اتحجز في نفس الوقت':j.error;return}dView.close();load()};
$('#vdel').onclick=async()=>{if(!confirm('مسح نهائي للحجز؟ مش هيرجع تاني.'))return;await api('/api/bookings/'+viewing.id,{action:'delete'});dView.close();load()};
// ---- settings (owner)
function ptRow(p){return '<div class="ptr" data-id="'+esc(p.id||'')+'" style="border:1px dashed var(--line);border-radius:10px;padding:8px;margin:6px 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px"><input class="pn" placeholder="اسم المركب" value="'+esc(p.name||'')+'"><input class="pc" inputmode="numeric" placeholder="عدد الأفراد" value="'+(p.cap||'')+'"><input class="pk" placeholder="اسم الريس" value="'+esc(p.captain||'')+'"><input class="pp" placeholder="موبايل الريس" value="'+esc(loc(p.phone||''))+'"><input class="pm" placeholder="المارينا / مكان التحرك" value="'+esc(p.marina||'')+'" style="grid-column:1/-1"></div>'}
async function ptAcc(){const j=await api('/api/booking-settings',{action:'partner_accounts'});if(!j.accounts)return;
 $('#ptAcc').innerHTML='<b>حساب الشركاء</b> (من العرابين اللي دفعهالنا العملاء، بعد عمولتنا):<br>'+j.accounts.map(a=>esc(a.name)+': '+(a.owed>0?'لهم عندنا <b>'+fmt(a.owed)+'</b>':a.owed<0?'لينا عندهم <b>'+fmt(-a.owed)+'</b>':'مفيش')+(a.count?' ('+a.count+' حجز)':'')+' · عمولتنا الكلية '+fmt(a.fees)+(a.count?' <button type="button" data-pset="'+a.id+'" style="width:auto">✓ اتحاسب</button>':'')).join('<br>')}
function capRow(c){return '<div class="g2" style="margin-bottom:6px"><input class="cn" placeholder="اسم الريس" value="'+esc(c.name)+'"><input class="cp" placeholder="موبايل" value="'+esc(loc(c.phone))+'"></div>'}
let SINFO=[];
async function staffList(){const j=await api('/api/booking-settings',{action:'staff_info'});SINFO=j.staff||[];
 $('#stf').innerHTML=SINFO.map(s=>{const cap=s.role=='captain';
  const bsel=cap?'<select data-cb="'+esc(s.name)+'" style="width:auto;max-width:9.5em" title="مركب الريس">'+ALLB().map(b=>'<option value="'+b.id+'"'+((s.boats||['morgana'])[0]==b.id?' selected':'')+'>⛵ '+esc(b.name)+'</option>').join('')+'</select>':'';
  const cp=cap?(s.link?'<button type="button" title="نسخ لينك التطبيق" data-cl="'+esc(s.link)+'" style="width:auto">📋 لينك التطبيق</button>':'<button type="button" title="اعمل لينك جديد (القديم هيبطل)" data-nl="'+esc(s.name)+'" style="width:auto">🔄 لينك جديد</button>'):'';
  return '<div class="row" style="cursor:auto;gap:6px;flex-wrap:wrap"><span>'+(cap?'🧭 ':s.role=='admin'?'👑 ':'👤 ')+esc(s.name)+'</span><span style="flex:1"></span>'+bsel+cp+(s.role=='admin'?'':'<button type="button" title="مسح" aria-label="مسح '+esc(s.name)+'" data-rm="'+esc(s.name)+'" style="width:auto">🗑️</button>')+'</div>'}).join('')}
document.addEventListener('change',async e=>{const c=e.target.closest('[data-cb]');if(!c)return;const j=await api('/api/booking-settings',{action:'captain_boats',name:c.dataset.cb,boats:[c.value]});$('#serr').textContent=j.ok?'✓ '+c.dataset.cb+' بقى على '+boat(c.value).name+' — التنبيهات هتوصله لرحلات المركب ده بس':'⚠️ '+(j.error||'')});
document.addEventListener('click',async e=>{const c=e.target.closest('[data-cl]');if(c){const u=location.origin+'/captain?k='+c.dataset.cl;navigator.clipboard.writeText(u).then(()=>{c.textContent='اتنسخ ✓';setTimeout(()=>c.textContent='📋 لينك التطبيق',1500)});return}
 const n=e.target.closest('[data-nl]');if(n&&confirm('تعمل لينك جديد لـ '+n.dataset.nl+'؟ اللينك القديم هيبطل يشتغل، ولازم يفتح الجديد على موبايله.')){const j=await api('/api/booking-settings',{action:'captain_newlink',name:n.dataset.nl});if(j.key){await staffList();const u=location.origin+'/captain?k='+j.key;navigator.clipboard.writeText(u).catch(()=>{});$('#serr').textContent='✓ اللينك الجديد اتعمل واتنسخ — تقدر تنسخه تاني من «📋 لينك التطبيق»'}}});
$('#set').onclick=()=>{$('#pts').innerHTML=(CFG.partners||[]).map(ptRow).join('')||ptRow({});$('#ptFee').value=CFG.partnerFee??1500;$('#caps').innerHTML=CFG.captains.map(capRow).join('')||capRow({});$('#wadiMap').value=(CFG.marinas.wadi||{}).map||'';$('#portMap').value=(CFG.marinas.portrait||{}).map||'';staffList();$('#cpBoat').innerHTML=ALLB().map(b=>'<option value="'+b.id+'">⛵ '+esc(b.name)+'</option>').join('');$('#stKey').hidden=true;$('#cpKey').innerHTML='';$('#serr').textContent='';dSet.showModal()};
$('#ptAdd').onclick=()=>$('#pts').insertAdjacentHTML('beforeend',ptRow({}));
$('#ptSave').onclick=async()=>{const partners=[...document.querySelectorAll('#pts .ptr')].map(r=>({id:r.dataset.id,name:r.querySelector('.pn').value,cap:r.querySelector('.pc').value,captain:r.querySelector('.pk').value,phone:r.querySelector('.pp').value,marina:r.querySelector('.pm').value}));
 const j=await sset({action:'partners',partners,fee:$('#ptFee').value});if(j){CFG.partners=j.partners;CFG.partnerFee=j.partnerFee;fillSelects();render();$('#serr').textContent='✓ اتحفظت مراكب الشركاء'}};
$('#ptBox').addEventListener('toggle',()=>{if($('#ptBox').open)ptAcc()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pset]');if(b&&confirm('حوّلت للشريك حسابه؟ هتتقفل الحجوزات دي في حسابه.')){await api('/api/booking-settings',{action:'partner_settle',id:b.dataset.pset});ptAcc()}});
$('#capAdd').onclick=()=>$('#caps').insertAdjacentHTML('beforeend',capRow({}));
async function sset(body){const j=await api('/api/booking-settings',body);if(j.error){$('#serr').textContent=j.error;return null}CFG.captains=j.captains;CFG.marinas=j.marinas;CFG.staff=j.staff;CFG.boats=j.boats;if(j.partners){CFG.partners=j.partners;CFG.partnerFee=j.partnerFee}$('#serr').textContent='اتحفظ ✓';return j}
$('#capSave').onclick=()=>sset({action:'captains',captains:[...document.querySelectorAll('#caps .g2')].map(r=>({name:r.querySelector('.cn').value,phone:r.querySelector('.cp').value}))});
$('#mapSave').onclick=async()=>{await sset({action:'marina',id:'portrait',map:$('#portMap').value.trim()});await sset({action:'marina',id:'wadi',map:$('#wadiMap').value.trim()})};
$('#stAdd').onclick=async()=>{const j=await sset({action:'add_staff',name:$('#stName').value});if(j){$('#stKey').hidden=false;$('#stKey').textContent='مفتاح '+$('#stName').value+' (ابعتهوله، مش هيظهر تاني):\n'+j.key+'\n\nاللينك: '+location.origin+'/staff';$('#stName').value='';staffList()}};
$('#shCopy').onclick=async()=>{const j=await api('/api/booking-settings',{action:'sheet_setup'});if(!j.script){$('#shMsg').textContent='مش متاح: '+(j.error||'');return}try{await navigator.clipboard.writeText(j.script);$('#shMsg').textContent='اتنسخ ✓ — الزقه في Apps Script.'}catch(e){const t=document.createElement('textarea');t.value=j.script;t.style.cssText='width:100%;height:120px';$('#shMsg').textContent='انسخ الكود من هنا:';$('#shMsg').after(t);t.select()}if(j.url)$('#shUrl').value=j.url};
$('#shGo').onclick=async()=>{$('#shMsg').textContent='بجرّب…';const j=await api('/api/booking-settings',{action:'sheet_url',url:$('#shUrl').value.trim()});$('#shMsg').textContent=j.error=='url'?'اللينك لازم يبقى بالشكل ده: https://script.google.com/macros/s/.../exec':j.ping&&j.ping.ok?'اتربط ✓ بالشيت «'+j.ping.sheet+'». الحجوزات والتقفيلات الجديدة هتنزل لوحدها.':'اللينك اتحفظ بس الشيت ما ردّش: '+JSON.stringify(j.ping||j).slice(0,160)};
async function shLog(){try{const j=await api('/api/booking-settings',{action:'sheet_log'});if(!j.log)return;const l=j.log.filter(x=>x.kind!=='ping');const x=l[0];$('#shLog').textContent=!x?'':'آخر إرسال للشيت: '+new Date(x.t).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',day:'numeric',month:'numeric'})+' — '+(x.ok?'وصل ✓':'ما وصلش ✗ '+(x.err||''))+(j.dirty?' · فيه تقفيلة مستنية تتبعت (هتتبعت لوحدها)':'')}catch(e){}}
setTimeout(shLog,1500);
const PST={201:'وصل ✓',200:'وصل ✓',0:'ما وصلش (مشكلة اتصال)',404:'الموبايل اتشال — لازم يفعّل التنبيهات تاني',410:'الموبايل اتشال — لازم يفعّل التنبيهات تاني',403:'اترفض (403)',400:'اترفض (400)'};
async function pushInfo(){const j=await api('/api/booking-settings',{action:'push_status'});
 $('#pushWho').innerHTML=(j.subs||[]).map(s=>'<option>'+esc(s.name)+'</option>').join('');
 $('#pushInfo').innerHTML=((j.subs||[]).length?'<b>مفعّلين:</b> '+j.subs.map(s=>esc(s.name)+' ('+s.phones+' موبايل)').join('، '):'⚠️ <b>محدش فعّل التنبيهات لسه.</b> الريس لازم يفتح التطبيق ويدوس «🔔 فعّل التنبيهات» ويوافق.')+
  '<br><b>آخر إشعارات:</b><br>'+((j.log||[]).map(x=>new Date(x.t).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+esc(x.name)+' · '+esc(String(x.title||'').replace(/[\u200F\u2068\u2069]/g,''))+' · '+(PST[x.st]||('اترفض ('+x.st+')'))).join('<br>')||'لسه مفيش')}
$('#pushBox').addEventListener('toggle',()=>{if($('#pushBox').open)pushInfo()});
$('#pushTest').onclick=async()=>{const n=$('#pushWho').value;if(!n)return;const j=await api('/api/booking-settings',{action:'push_test',name:n});$('#serr').textContent=j.ok?'✓ الإشعار اتبعت لـ '+n+' — المفروض يظهر على موبايله دلوقتي':'⚠️ الإشعار ما وصلش — '+(j.error=='no_phone'?n+' مش مفعّل التنبيهات':'شوف «آخر إشعارات»');pushInfo()};
$('#pushRun').onclick=async()=>{const j=await api('/api/booking-settings',{action:'push_run'});$('#serr').textContent='اتبعت '+(j.sent||0)+' إشعار جديد';pushInfo()};
async function cxList(){const j=await api('/api/expenses');$('#cxList').innerHTML=(j.list||[]).length?j.list.map(e=>'<div class="row" style="cursor:auto;gap:8px">'+(e.cat=='income'?'💰 ':'')+e.date+' · '+esc(e.label)+' · '+fmt(e.amount)+' ج'+(e.note?' · '+esc(e.note):'')+'<span style="flex:1"></span><button type="button" data-cxdel="'+e.id+'">مسح</button></div>').join(''):'لسه مفيش.'}
$('#cxBox').addEventListener('toggle',()=>{if($('#cxBox').open)cxList()});
document.addEventListener('click',async e=>{const d=e.target.closest('[data-cxdel]');if(d&&confirm('تمسح المصروف ده؟ هيتشال من Daily Rental كمان.')){await api('/api/expenses',{action:'delete',id:d.dataset.cxdel});cxList()}});
$('#shAll').onclick=async()=>{$('#shMsg').textContent='ببعت…';const j=await api('/api/booking-settings',{action:'sheet_sync_all'});$('#shMsg').textContent=j.ok?'اتبعت '+j.bookings+' حجز + العهدة '+(j.res||[]).map(r=>r&&r.ok?'✓':r&&r.skipped?'(الشيت مش مربوط)':'✗ '+JSON.stringify(r).slice(0,80)).join(' '):JSON.stringify(j);shLog()};
$('#cpAdd').onclick=async()=>{const n=$('#cpName').value.trim();if(!n){$('#cpKey').innerHTML='<div class="alert">اكتب اسم الريس الأول</div>';return}
 const j=await api('/api/booking-settings',{action:'add_captain',name:n,boats:[$('#cpBoat').value||'morgana']});
 if(j.error){$('#cpKey').innerHTML='<div class="alert">'+(j.error=='name'?'الاسم «'+esc(n)+'» متسجل قبل كده. لو عايز لينك جديد ليه، شيله من «الستاف» فوق الأول وبعدين اعمله تاني (اللينك القديم هيبطل).':esc(j.error))+'</div>';return}
 CFG.staff=j.staff;await staffList();const u=location.origin+'/captain?k='+j.key;$('#cpName').value='';
 $('#cpKey').innerHTML='<div style="background:#e9f6ee;border:1px solid #b8dfc6;border-radius:10px;padding:10px;margin-top:8px"><b>✅ لينك تطبيق '+esc(n)+'</b><div class="hint">ابعتهوله. ولو احتجته بعدين، تنسخه تاني من «📋 لينك التطبيق» جنب اسمه في الستاف.</div><div dir="ltr" style="word-break:break-all;font-family:monospace;margin:6px 0">'+esc(u)+'</div><div class="g2"><button type="button" class="dark" id="cpCopy">📋 انسخ اللينك</button><a class="btn" style="text-align:center;background:#25D366;color:#fff;border-radius:10px;padding:10px;text-decoration:none" target="_blank" href="https://wa.me/?text='+encodeURIComponent('ده لينك تطبيق الريس بتاع Morgana، افتحه ودوس «نزّل التطبيق»:\n'+u)+'">ابعته واتساب</a></div></div>';
 $('#cpCopy').onclick=()=>navigator.clipboard.writeText(u).then(()=>{$('#cpCopy').textContent='اتنسخ ✓'})};
document.addEventListener('click',async e=>{const r=e.target.closest('[data-rm]');if(r&&confirm('تمسح '+r.dataset.rm+'؟ مفتاحه / لينكه هيبطل يشتغل.')){await sset({action:'remove_staff',name:r.dataset.rm});staffList()}});
if(KEY)load().catch(()=>logout());else logout();
</script></body></html>`;

// Version of this page; the API returns it too, so a page left open across an update asks to be reloaded.
let h = 2166136261; for (let i = 0; i < PAGE.length; i++) { h ^= PAGE.charCodeAt(i); h = Math.imul(h, 16777619); }
export const PAGE_VER = (h >>> 0).toString(36);
export function onRequestGet() {
  return new Response(PAGE.replaceAll('__VER__', PAGE_VER), {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow'}});
}
