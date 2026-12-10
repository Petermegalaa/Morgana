// Price list for the online booking page. The same function runs on the server (authoritative)
// and is injected into the page for the live total, so the two can never disagree.
// o = {boat, trip: 'day'|'sunset', date: 'YYYY-MM-DD', holiday: bool, fishing, h24, rods, bait, snorkel, meal_sea, meal_fish}
export function quote(o) {
  var P = {
    morgana: {cap: 10, max: 12, extra: 500, addons: true, night: true,
      winter: {day: [3500, 4500, 5500], h24: [2500, 2500, 3500], hours: ['06:00', '17:00']},
      summer: {day: null, sunset: [2000, 2500], hours: ['06:00', '16:00']}},
    portofino2: {cap: 25, addons: false,
      winter: {day: [8000, 11000, 14000], hours: ['06:00', '16:00']},
      summer: {week: [11000, 10000, 10000, 10000, 11000, 16500, 12000], sunset: [4000, 4000], hours: ['06:00', '16:00']}},
    coquette: {cap: 30, addons: false,
      winter: {day: [10000, 12000, 15000], hours: ['06:00', '16:00']},
      summer: {week: [12000, 11000, 11000, 11000, 12000, 18000, 14000], sunset: [4000, 4000], hours: ['06:00', '16:00']}},
  };
  var b = P[o.boat];
  if (!b || !/^\d{4}-\d{2}-\d{2}$/.test(o.date || '')) return {ok: false, err: 'date'};
  var d = new Date(o.date + 'T12:00:00Z'), m = d.getUTCMonth() + 1, dd = d.getUTCDate(), w = d.getUTCDay();
  var season = (m >= 4 && m <= 9) || (m === 10 && dd <= 15) ? 'summer' : 'winter', S = b[season];
  var fri = w === 5 || !!o.holiday, sat = w === 6 && !fri;
  var idx = fri ? 2 : sat ? 1 : 0;                      // [Sun–Thu, Sat, Fri / public holiday]
  if (o.boat === 'morgana' && season === 'summer') S = Object.assign({}, S, {day: [fri ? 12000 : sat ? 8500 : (w === 0 || w === 4) ? 7000 : 6000]});
  if (S.week) S = Object.assign({}, S, {day: [S.week[fri ? 5 : w]]});   // per-weekday list [Sun..Sat], holiday = Friday
  var trip = o.trip === 'sunset' ? 'sunset' : o.trip === 'night' ? 'night' : 'day';
  var ns = '17:00';   // overnight: sails before 5 PM (marina closes), back 6 AM next day; guests arrive 4 PM, so the boat must be free from 4
  var opts = {day: !!(S.day), sunset: !!S.sunset, night: !!(b.night && S.day), h24: !!(S.h24 && b.addons), addons: b.addons, marinaFee: o.boat !== 'morgana'};
  var next = function (s) { var t = new Date(s + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
  if (!opts[trip]) return {ok: false, err: 'trip', season: season, opts: opts, cap: b.max || b.cap};
  var base = trip === 'sunset' ? S.sunset[fri || sat ? 1 : 0] : (S.day.length === 1 ? S.day[0] : S.day[idx]);   // overnight = same price as the full day
  var add = {snorkel: 100, meal_sea: 800, meal_fish: 350, fishing: 2000, h24: S.h24 ? S.h24[idx] : 0, rod: season === 'summer' ? 200 : 100, bait: season === 'summer' ? 200 : 150};
  var cap = b.max || b.cap, g = parseInt(o.guests) || 0;
  if (b.extra && g > b.cap) base += (Math.min(g, cap) - b.cap) * b.extra;   // Morgana takes 11–12 at +500 each, shown as one trip price
  var items = [{k: o.boat + '_' + trip, qty: 1, unit: base, amount: base}];
  var h24 = trip !== 'sunset' && opts.h24 && !!o.h24;   // day 6 AM → 6 AM, or evening 5 PM → 5 PM
  if (b.addons && trip !== 'sunset' && o.fishing) items.push({k: 'fishing', qty: 1, unit: add.fishing, amount: add.fishing});
  if (h24) items.push({k: 'h24', qty: 1, unit: add.h24, amount: add.h24});
  var dayAdd = trip !== 'sunset';              // rods, bait, snorkel & meals on day and evening trips
  var rods = dayAdd ? Math.max(0, Math.min(10, parseInt(o.rods) || 0)) : 0, bait = dayAdd ? Math.max(0, Math.min(20, parseInt(o.bait) || 0)) : 0;
  if (rods) items.push({k: 'rod', qty: rods, unit: add.rod, amount: rods * add.rod});
  if (bait) items.push({k: 'bait', qty: bait, unit: add.bait, amount: bait * add.bait});
  var sn = dayAdd ? Math.max(0, Math.min(b.cap, parseInt(o.snorkel) || 0)) : 0;
  if (sn) items.push({k: 'snorkel', qty: sn, unit: add.snorkel, amount: sn * add.snorkel});
  var ms = dayAdd ? Math.max(0, Math.min(b.cap, parseInt(o.meal_sea) || 0)) : 0, mf = dayAdd ? Math.max(0, Math.min(b.cap, parseInt(o.meal_fish) || 0)) : 0;
  if (ms) items.push({k: 'meal_sea', qty: ms, unit: add.meal_sea, amount: ms * add.meal_sea});
  if (mf) items.push({k: 'meal_fish', qty: mf, unit: add.meal_fish, amount: mf * add.meal_fish});
  var total = items.reduce(function (s, i) { return s + i.amount; }, 0);
  var start = o.date + 'T' + (trip === 'sunset' ? '16:00' : trip === 'night' ? ns : S.hours[0]);
  var ready = trip === 'night' ? o.date + 'T16:00' : null;
  var end = trip === 'night' ? next(o.date) + (h24 ? 'T17:00' : 'T06:00') : h24 ? next(o.date) + 'T06:00' : o.date + 'T' + (trip === 'sunset' ? '18:00' : S.hours[1]);
  return {ok: true, season: season, opts: opts, add: add, items: items, total: total, deposit: Math.ceil(total / 2), cap: cap, start: start, end: end, ready: ready, h24: h24, fishing: !!(b.addons && trip !== 'sunset' && o.fishing)};
}
// Unit price of a per-piece extra on a given date (used by the staff board and invoices).
export const EXTRAS = ['rod', 'bait', 'snorkel', 'meal_sea', 'meal_fish'];
export function extraUnit(k, date) {
  var m = +String(date).slice(5, 7), d = +String(date).slice(8, 10), summer = (m >= 4 && m <= 9) || (m === 10 && d <= 15);
  return {rod: summer ? 200 : 100, bait: summer ? 200 : 150, snorkel: 100, meal_sea: 800, meal_fish: 350}[k] || 0;
}
export const ITEM_LABEL = {
  morgana_day: {ar: 'رحلة يوم كامل على يخت Morgana', en: 'Full-day trip on Morgana'},
  morgana_night: {ar: 'رحلة مسائية على يخت Morgana (من 5 العصر)', en: 'Evening trip on Morgana (from 5 PM)'},
  morgana_sunset: {ar: 'رحلة الغروب (ساعتين) على Morgana', en: 'Sunset trip (2 hours) on Morgana'},
  portofino2_day: {ar: 'رحلة يوم كامل على يخت Portofino 2', en: 'Full-day trip on Portofino 2'},
  portofino2_sunset: {ar: 'رحلة الغروب (ساعتين) على Portofino 2', en: 'Sunset trip (2 hours) on Portofino 2'},
  coquette_day: {ar: 'رحلة يوم كامل على يخت Coquette', en: 'Full-day trip on Coquette'},
  coquette_sunset: {ar: 'رحلة الغروب (ساعتين) على Coquette', en: 'Sunset trip (2 hours) on Coquette'},
  fishing: {ar: 'رحلة صيد', en: 'Fishing trip'},
  h24: {ar: 'تحويل الرحلة لـ 24 ساعة', en: 'Extend to 24 hours'},
  rod: {ar: 'سنارة', en: 'Fishing rod'},
  bait: {ar: 'طبق طعم (نص كيلو جمبري)', en: 'Bait plate (½ kg shrimp)'},
  snorkel: {ar: 'نضارة سنوركلينج', en: 'Snorkeling mask'},
  meal_sea: {ar: 'وجبة بحري (سمك، جمبري، كاليماري، رز وسلطات + مشروبات)', en: 'Seafood meal (fish, shrimp, calamari, rice & salads + drinks)'},
  meal_fish: {ar: 'وجبة سمك (سمك، رز وسلطات + مشروبات)', en: 'Fish meal (fish, rice & salads + drinks)'},
};
