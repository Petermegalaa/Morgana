// Booking board helpers (staff only). KV binding: BOATS (shared with the boats-for-sale feature).
import {sha256, json} from './_lib.js';

export const DEFAULT_CFG = {
  boats: [
    {id: 'morgana', name: 'Morgana', cap: 10, marina: 'portrait'},
    {id: 'portofino2', name: 'Portofino 2', cap: 25, marina: 'wadi'},
    {id: 'coquette', name: 'Coquette', cap: 30, marina: 'wadi'},
  ],
  marinas: {
    portrait: {ar: 'مارينا جنب فندق بورتريه السخنة', en: 'Marina next to Portrait Sokhna hotel', map: 'https://maps.app.goo.gl/SXAujUUTXbg5q87i8'},
    wadi: {ar: 'مارينا وادي الدوم قدام بورتو السخنة', en: 'Wadi El Dom marina, opposite Porto Sokhna', map: 'https://maps.app.goo.gl/fnPFjEPq157Mbbgw7'},
  },
  // Partner boats we book for (internal only — never shown on the website, the booking page or the sitemap).
  // The customer pays us a deposit = half the total; we keep a fixed fee and pass the rest of the deposit to the partner;
  // the other half is paid to the partner's captain on board.
  partners: [
    {id: 'x-prince-omar', name: 'Prince Omar', cap: 10, captain: '', phone: '', marina: ''},
    {id: 'x-alreiesabdullah', name: 'ALreiesAbdullah', cap: 10, captain: '', phone: '', marina: ''},
    {id: 'x-alamirhamza', name: 'AlamirHamza', cap: 10, captain: '', phone: '', marina: ''},
    {id: 'x-safary', name: 'Safary', cap: 10, captain: '', phone: '', marina: ''},
    {id: 'x-morganao', name: 'MorganaO', cap: 10, captain: '', phone: '', marina: ''},
  ],
  partnerFee: 1500,
  captains: [],   // [{name, phone}] — added from the board's settings, never hard-coded
  staff: [],      // [{name, keyHash}]
};

export async function getCfg(env) {
  const raw = await env.BOATS.get('cfg');
  const c = raw ? JSON.parse(raw) : {};
  const marinas = {};
  for (const [k, d] of Object.entries(DEFAULT_CFG.marinas)) { const m = (c.marinas || {})[k] || {}; marinas[k] = {...d, ...m, map: m.map || d.map}; }
  const partners = (c.partners || DEFAULT_CFG.partners).map(p => ({...p, cap: p.cap || 10}));
  return {...DEFAULT_CFG, ...c, marinas, partners};
}

// Returns {name, admin, role} for a valid key, else null.
// Captain keys only work where the caller passes {captain:true} (the captain app), never on the staff board.
export async function who(env, request, opts = {}) {
  const key = request.headers.get('x-key') || '';
  if (key.length < 16) return null;
  const h = await sha256(key);
  if (h === await env.BOATS.get('admin')) return {name: 'Peter', admin: true, role: 'admin'};
  const cfg = await getCfg(env);
  const s = (cfg.staff || []).find(x => x.keyHash === h);
  if (!s) return null;
  if (s.role === 'captain') return opts.captain ? {name: s.name, admin: false, role: 'captain', boats: s.boats || ['morgana']} : null;
  return {name: s.name, admin: false, role: 'staff'};
}
export const deny = () => json({error: 'auth'}, 401);
export const partnerOf = (cfg, id) => (cfg.partners || []).find(p => p.id === id) || null;
// money split of a partner booking: deposit (half) to us, our fixed fee, the partner's part of the deposit, the rest on board
export function partnerSplit(b, fee) {
  const deposit = Math.ceil((b.total || 0) / 2), f = b.fee ?? fee ?? 1500;
  return {deposit, fee: f, toPartner: Math.max(0, deposit - f), onBoard: (b.total || 0) - deposit};
}

// All bookings whose date is within [from, to] (YYYY-MM-DD strings).
export async function listBookings(env, from, to, fresh = false) {
  const out = [];
  let cursor;
  do {
    const r = await env.BOATS.list({prefix: 'bk:', cursor, fresh});
    for (const k of r.keys) {
      const d = k.name.slice(3, 13);
      if (d < from || d > to) continue;
      const v = await env.BOATS.get(k.name);
      if (v) out.push(JSON.parse(v));
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

export const addDays = (d, n) => {
  const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};

// Another active booking of the same boat whose time overlaps [start, end)?
// A staff booking always wins over an unpaid reservation on the same boat and time: a website checkout that has not paid
// (and, when the staff booking is confirmed, a payment link that has not been paid) is released right away, so the day
// is the staff's and that customer gets "this day was just booked" if they try to pay later.
export async function bumpUnpaid(env, b, by) {
  if (b.status === 'cancelled') return [];
  const near = await listBookings(env, addDays(b.date, -2), addDays(b.date, 2), true), out = [];
  for (const x of near) {
    if (x.id === b.id || x.boat !== b.boat || !(x.start < b.end && b.start < x.end)) continue;
    if (x.status !== 'pending' || x.released || x.paid > 0 || x.receipt || !holds(x)) continue;
    if (x.source !== 'الموقع' && b.status !== 'confirmed') continue;
    x.released = Date.now(); x.bumpedBy = by;
    x.log = (x.log || []).concat({t: Date.now(), by, a: 'released (staff booked this time)'});
    await env.BOATS.put(`bk:${x.date}:${x.id}`, JSON.stringify(x));
    out.push(x);
  }
  return out;
}
export async function clash(env, b) {
  const near = await listBookings(env, addDays(b.date, -2), addDays(b.date, 2), true);   // exact list: never double-book
  return near.find(x => x.id !== b.id && holds(x) && x.boat === b.boat && x.start < b.end && b.start < x.end) || null;
}

// Does this booking block the boat? An unpaid website request holds the slot for 5 minutes only (so nobody can
// block a day without paying); a staff booking waiting for its card-payment link holds it for 24 h.
export const HOLD_WEB = 5 * 60000;
export const holds = x => x.status === 'confirmed' || (x.status === 'pending' && !x.released && (x.receipt || Date.now() - x.created < (x.source === 'الموقع' ? HOLD_WEB : 86400000)));
