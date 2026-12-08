// The Google Apps Script the owner pastes into the "Daily Rental" Google Sheet (Extensions → Apps Script).
// It receives bookings and captain closings from the website and writes them into the sheet; photos go to Google Drive.
export function sheetScript(secret) {
  return `// Morgana website → Google Sheet. Paste this whole file in Extensions → Apps Script, then Deploy → New deployment → Web app
// (Execute as: Me, Who has access: Anyone). Copy the Web app URL into the website: لوحة الستاف → الإعدادات → جوجل شيت.
const SECRET = '${secret}';
const FOLDER = 'Morgana - ورق الريس';
const RES_HEAD = ['ID','التاريخ','اليوم','المركب','الرحلة','من','إلى','العميل','الموبايل','الأفراد','السعر','العربون','الباقي','الإضافات','الحالة','العربون رجع؟','عمولة','المصدر','ملاحظات','الفاتورة','سجّله','آخر تحديث'];
const LED_HEAD = ['التاريخ','النوع','الرحلة','اتحصّل كاش','انستاباي','ريس','بحري','مصاريف رحلة','مصاريف تانية','إجمالي المصروف','الصافي','العهدة بعد','سجّله','ملاحظة','الصورة','ID'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function doPost(e) {
  const p = JSON.parse(e.postData.contents || '{}');
  if (p.secret !== SECRET) return out({error: 'secret'});
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActive();
    if (p.kind === 'ping') return out({ok: true, sheet: ss.getName()});
    if (p.kind === 'bookings') { (p.bookings || []).forEach(b => upsertBooking(ss, b)); (p.deleted || []).forEach(id => deleteBooking(ss, id)); return out({ok: true}); }
    if (p.kind === 'ledger') { const img = null; writeLedger(ss, p.ledger || [], p.bookings || {}, img, p.company || []); return out({ok: true, img: img}); }
    return out({error: 'kind'});
  } finally { lock.releaseLock(); }
}
function doGet() { return out({ok: true}); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function tab(ss, name, head) {
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.setRightToLeft(true); }
  if (head && sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#0f4c5c').setFontColor('#ffffff'); }
  return sh;
}
function d(s) { return String(s).slice(0, 10); }
function wd(s) { const p = String(s).slice(0, 10).split('-'); return DAYS[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
function mon(s) { return String(s).slice(0, 7) + '-01'; }

// ---- Reservations tab: one row per booking, updated in place
function upsertBooking(ss, b) {
  const sh = tab(ss, 'Reservations', RES_HEAD);
  const row = [b.id, d(b.date), wd(b.date), b.boat, b.trip, b.start.slice(11, 16), b.end.slice(0, 10) + ' ' + b.end.slice(11, 16), b.name, "'" + (b.phone || ''), b.guests || '',
    b.total || 0, b.paid || 0, Math.max(0, (b.total || 0) - (b.paid || 0)), b.extras || '', b.status === 'cancelled' ? 'ملغي' : b.status === 'pending' ? 'مستني العربون' : 'مؤكد',
    b.status === 'cancelled' ? (b.refund === 'deposit' ? 'أيوه' : 'لأ') : '', b.commission || '', b.source || '', b.note || '', b.invoice || '', b.by || '', new Date()];
  const r = findRow(sh, 1, b.id);
  if (r) sh.getRange(r, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
  drBooking(ss, b);
}
function deleteBooking(ss, id) { const sh = ss.getSheetByName('Reservations'); if (sh) { const r = findRow(sh, 1, id); if (r) sh.deleteRow(r); } drDelete(ss, id); }
function findRow(sh, col, v) {
  const n = sh.getLastRow(); if (n < 2) return 0;
  const vals = sh.getRange(2, col, n - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (String(vals[i][0]) === String(v)) return i + 2;
  return 0;
}

// ---- Captain photos → Drive
function saveImage(im) {
  const it = DriveApp.getFoldersByName(FOLDER), folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  const name = im.name || ('paper-' + im.id + '.jpg');
  const ex = folder.getFilesByName(name); if (ex.hasNext()) return ex.next().getUrl();
  const blob = im.url ? UrlFetchApp.fetch(im.url).getBlob().setName(name) : Utilities.newBlob(Utilities.base64Decode(im.data), 'image/jpeg', name);
  return folder.createFile(blob).getUrl();
}

// ---- العهدة tab (rewritten each time) + Daily Rental rows (one per closed trip / expense day, matched by the website ID in column AA)
function writeLedger(ss, list, bookings, newImg, company) {
  const sh = tab(ss, 'العهدة', LED_HEAD);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, LED_HEAD.length).clearContent();
  const props = PropertiesService.getScriptProperties();
  const rows = list.map(e => {
    let img = props.getProperty('img:' + e.img) || '';
    if (e.img && !img && e.imgUrl) { try { img = saveImage({url: e.imgUrl, name: e.imgName, id: e.img}); props.setProperty('img:' + e.img, img); } catch (err) { img = ''; } }
    const tripEx = (e.expenses || []).filter(x => x.cat === 'trip').reduce((a, x) => a + x.amount, 0);
    const other = (e.expenses || []).filter(x => x.cat !== 'trip').reduce((a, x) => a + x.amount, 0);
    const b = bookings[e.bookingId] || {};
    return [d(e.date), e.type === 'handover' ? 'تسليم فلوس' : e.type === 'expense' ? 'مصروف من غير رحلة' : 'رحلة', b.name || '', e.cash, e.insta, e.captain, e.sailor, tripEx, other, e.spent, e.delta, e.bal, e.by, e.note || '', img, e.id];
  });
  if (rows.length) sh.getRange(2, 1, rows.length, LED_HEAD.length).setValues(rows);
  dailyRental(ss, list.filter(e => e.type !== 'handover').concat(company || []), bookings, props);
}
// ---- Daily Rental: one row per booking (filled when the booking is made, completed when the captain closes the trip),
// plus one row per expense-only day. The website ID sits in column AA so rows are updated in place, never duplicated.
const COLS = {'Fuel-Oil': 17, 'Special Requests': 18, 'License Renewal': 19, 'Tips': 20, 'Maintenance': 21, 'Accessories': 22};
const CAT = {fuel: 'Fuel-Oil', oil: 'Fuel-Oil', food: 'Special Requests', bait: 'Special Requests', rods: 'Special Requests', trip: 'Special Requests', ice: 'Special Requests',
  permit: 'License Renewal', license: 'License Renewal', tips: 'Tips', maint: 'Maintenance', taxi: 'Accessories', other: 'Accessories'};
const LAB = {fuel: 'بنزين', oil: 'زيت', food: 'أكل', bait: 'طعم', rods: 'سنانير', trip: 'مصاريف رحلة', ice: 'تلج', permit: 'تصريح مخابرات', license: 'ترخيص بحري', tips: 'تيبس', maint: 'صيانة', taxi: 'مواصلات', other: 'أخرى'};
function drSheet(ss) { const sh = ss.getSheetByName('Daily Rental'); if (sh && !sh.getRange(1, 27).getValue()) sh.getRange(1, 27).setValue('Website ID'); return sh; }
function drRow(sh, key, date) {
  let r = findRow(sh, 27, key);
  if (r) return r;
  r = sh.getLastRow() + 1;
  const keys = r > 2 ? sh.getRange(2, 1, r - 2, 1).getValues().map(x => +String(x[0]).replace(/\\D/g, '') || 0) : [0];
  sh.getRange(r, 1).setValue('RD' + String(Math.max.apply(null, keys.concat([0])) + 1).padStart(5, '0'));
  sh.getRange(r, 27).setValue(key);
  sh.getRange(r, 11).setFormula('=H' + r + '+G' + r);
  sh.getRange(r, 13).setFormula('=K' + r + '-N' + r + '-L' + r);
  sh.getRange(r, 14).setFormula('=SUBTOTAL(9,O' + r + ':V' + r + ')');
  return r;
}
function drDelete(ss, key) { const sh = ss.getSheetByName('Daily Rental'); if (!sh) return; const r = findRow(sh, 27, key); if (r) sh.deleteRow(r); }
function drBooking(ss, b) {
  const sh = drSheet(ss); if (!sh) return;
  const keep = b.status !== 'cancelled' || (b.refund !== 'deposit' && (b.paid || 0) > 0);
  if (!keep || b.status === 'pending') { drDelete(ss, b.id); return; }
  const r = drRow(sh, b.id, b.date);
  const closed = sh.getRange(r, 28).getValue() === 'closed';
  const price = b.status === 'cancelled' ? (b.paid || 0) : (b.total || 0);
  sh.getRange(r, 2, 1, 3).setValues([[mon(b.date), d(b.date), wd(b.date)]]);
  sh.getRange(r, 6).setValue(price);
  if (!closed) sh.getRange(r, 8).setValue(b.paid || 0);
  sh.getRange(r, 12).setValue(b.commission || '');   // L: external commission we pay on this booking
  if (!closed) sh.getRange(r, 23).setValue([b.name, b.boat !== 'morgana' ? b.boat : '', b.status === 'cancelled' ? 'ملغي – العربون مرجعش' : ''].filter(Boolean).join(' · '));
}
function dailyRental(ss, list, bookings, props) {
  const sh = drSheet(ss); if (!sh) return;
  const owned = {}; list.forEach(e => owned[e.bookingId || e.id] = e);
  // expense-only rows whose entry was deleted on the website
  for (let r = sh.getLastRow(); r >= 2; r--) {
    const k = sh.getRange(r, 27).getValue(), st = sh.getRange(r, 28).getValue();
    if (k && st === 'closed' && !owned[k]) {
      if (bookings[k]) { sh.getRange(r, 7).setValue(''); sh.getRange(r, 8).setValue(bookings[k].paid || 0); sh.getRange(r, 9).setValue(''); sh.getRange(r, 15, 1, 8).clearContent(); sh.getRange(r, 28).setValue(''); }
      else sh.deleteRow(r);
    }
  }
  list.forEach(e => {
    const key = e.bookingId || e.id, b = bookings[e.bookingId] || {};
    const r = drRow(sh, key, e.date);
    const sums = {}; (e.expenses || []).forEach(x => { const c = CAT[x.cat] || 'Accessories'; sums[c] = (sums[c] || 0) + x.amount; });
    const notes = (e.expenses || []).map(x => x.amount + ' ' + (x.note && x.note !== LAB[x.cat] ? x.note : LAB[x.cat])).join(' + ');
    sh.getRange(r, 2, 1, 3).setValues([[mon(e.date), d(e.date), wd(e.date)]]);
    if (!e.bookingId) sh.getRange(r, 6).setValue(e.income || 0);
    else sh.getRange(r, 6).setValue(b.total || 0);
    sh.getRange(r, 7, 1, 3).setValues([[e.cash || 0, (b.paid || 0) + (e.insta || 0), props.getProperty('img:' + e.img) || '']]);
    sh.getRange(r, 15, 1, 8).setValues([[e.captain || '', e.sailor || '', sums['Fuel-Oil'] || '', sums['Special Requests'] || '', sums['License Renewal'] || '', sums['Tips'] || '', sums['Maintenance'] || '', sums['Accessories'] || '']]);
    sh.getRange(r, 23).setValue([b.name, notes, e.note].filter(Boolean).join(' · '));
    sh.getRange(r, 28).setValue('closed');
  });
}
`;
}
