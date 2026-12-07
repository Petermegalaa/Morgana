// Captain cash ledger ("عهدة الريس"). KV keys: lg:<YYYY-MM-DD>:<id>  (one entry per closed trip / expense day / handover)
// balance = cash the captain holds: + cash collected on board − wages − expenses (paid from that cash) − handovers to the owner.
// Negative balance = the company owes the captain.
export const CATS = {
  fuel: {ar: 'بنزين', col: 'Fuel-Oil'}, oil: {ar: 'زيت', col: 'Fuel-Oil'},
  food: {ar: 'أكل', col: 'Special Requests'}, bait: {ar: 'طعم', col: 'Special Requests'}, rods: {ar: 'سنانير', col: 'Special Requests'},
  trip: {ar: 'مصاريف رحلة', col: 'Special Requests'}, ice: {ar: 'تلج', col: 'Special Requests'},
  permit: {ar: 'تصريح مخابرات', col: 'License Renewal'}, license: {ar: 'ترخيص بحري', col: 'License Renewal'}, tips: {ar: 'تيبس', col: 'Tips'},
  maint: {ar: 'صيانة', col: 'Maintenance'}, taxi: {ar: 'مواصلات / تاكسي', col: 'Accessories'}, other: {ar: 'أخرى', col: 'Accessories'},
};
const n = v => Math.max(0, Math.round(Number(String(v ?? '').replace(/[^\d.]/g, '')) || 0));

export function cleanEntry(body, me) {
  const type = ['trip', 'expense', 'handover'].includes(body.type) ? body.type : 'trip';
  const e = {
    type, date: /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null,
    bookingId: type === 'trip' ? String(body.bookingId || '').slice(0, 20) || null : null,
    cash: n(body.cash), insta: n(body.insta), captain: n(body.captain), sailor: n(body.sailor),
    expenses: (Array.isArray(body.expenses) ? body.expenses : []).slice(0, 20)
      .map(x => ({cat: CATS[x.cat] ? x.cat : 'other', amount: n(x.amount), note: String(x.note || '').slice(0, 60)})).filter(x => x.amount > 0),
    amount: n(body.amount), to: String(body.to || '').slice(0, 40), method: ['instapay', 'cash', 'bank'].includes(body.method) ? body.method : '', note: String(body.note || '').slice(0, 300), img: body.img ? String(body.img).slice(0, 40) : null,
  };
  if (type === 'handover') { e.cash = e.insta = e.captain = e.sailor = 0; e.expenses = []; }
  e.spent = e.captain + e.sailor + e.expenses.reduce((a, x) => a + x.amount, 0);
  e.delta = type === 'handover' ? -e.amount : e.cash - e.spent;
  return e;
}

export async function listLedger(env) {
  const out = []; let cursor;
  do {
    const r = await env.BOATS.list({prefix: 'lg:', cursor});
    for (const k of r.keys) { const v = await env.BOATS.get(k.name); if (v) out.push(JSON.parse(v)); }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  out.sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t));
  let bal = 0; for (const e of out) { bal += e.delta; e.bal = bal; }
  return {list: out, balance: bal};
}
