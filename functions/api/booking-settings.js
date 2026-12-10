import {listSubs, pushLog, deliver, notifyDue} from '../_push.js';
import {json, sha256, rid, normPhone} from '../_lib.js';
import {who, deny, getCfg, listBookings, partnerSplit} from '../_bk.js';
import {sheetScript} from '../_sheetscript.js';
import {pingSheet, syncBookings, syncLedger} from '../_sheet.js';

// POST /api/booking-settings  (owner only)
// {action:'captains', captains:[{name,phone}]} | {action:'marina', id, map} | {action:'add_staff', name} | {action:'remove_staff', name} | {action:'boats', boats:[...]}
export async function onRequestPost({request, env}) {
  const me = await who(env, request); if (!me) return deny();
  if (!me.admin) return json({error: 'admin_only'}, 403);
  const body = await request.json().catch(() => ({}));
  const cfg = await getCfg(env);
  let extra = {};
  if (body.action === 'captains') {
    cfg.captains = (body.captains || []).map(c => ({name: String(c.name || '').slice(0, 60), phone: normPhone(c.phone) || ''})).filter(c => c.name);
  } else if (body.action === 'marina' && cfg.marinas[body.id]) {
    const m = String(body.map || '');
    cfg.marinas[body.id].map = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|www\.google\.com\/maps|maps\.google\.com)\//.test(m) ? m : '';
  } else if (body.action === 'add_staff') {
    const name = String(body.name || '').trim().slice(0, 40);
    if (!name || cfg.staff.some(s => s.name === name)) return json({error: 'name'}, 400);
    const key = rid(12) + '-' + rid(12);
    cfg.staff.push({name, keyHash: await sha256(key)});
    extra = {key};                       // shown once, only to the owner
  } else if (body.action === 'add_captain') {
    const name = String(body.name || '').trim().slice(0, 40);
    if (!name || cfg.staff.some(s => s.name === name)) return json({error: 'name'}, 400);
    const key = rid(12) + '-' + rid(12);
    const boats = (Array.isArray(body.boats) && body.boats.length ? body.boats : ['morgana']).map(String);
    cfg.staff.push({name, keyHash: await sha256(key), role: 'captain', boats, link: key});   // link kept so the owner can copy it again
    extra = {key};
  } else if (body.action === 'sheet_setup') {
    cfg.sheet = cfg.sheet || {};
    if (!cfg.sheet.secret) cfg.sheet.secret = rid(16) + rid(16);
    await env.BOATS.put('cfg', JSON.stringify(cfg));
    return json({ok: true, script: sheetScript(cfg.sheet.secret), url: cfg.sheet.url || ''});
  } else if (body.action === 'sheet_url') {
    const u = String(body.url || '').trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)) return json({error: 'url'}, 400);
    cfg.sheet = {...(cfg.sheet || {}), url: u};
    await env.BOATS.put('cfg', JSON.stringify(cfg));
    return json({ok: true, ping: await pingSheet(env)});
  } else if (body.action === 'sheet_log') {
    return json({ok: true, log: JSON.parse(await env.BOATS.get('sheetlog') || '[]'), dirty: !!(await env.BOATS.get('sheetdirty'))});
  } else if (body.action === 'sheet_sync_all') {
    const all = await listBookings(env, '2020-01-01', '2099-12-31');
    const a = await syncBookings(env, all), b = await syncLedger(env, null);
    return json({ok: true, bookings: all.length, res: [a, b]});
  } else if (body.action === 'push_status') {   // who gets trip notifications + last results
    const subs = await listSubs(env);
    return json({ok: true, subs: subs.map(r => ({name: r.name, phones: r.subs.length})), log: (await pushLog(env)).slice(0, 15)});
  } else if (body.action === 'push_test') {      // send a test notification to one person now
    const r = (await listSubs(env)).find(x => x.name === body.name);
    if (!r || !r.subs.length) return json({error: 'no_phone'}, 400);
    const ok = await deliver(env, r, {t: Date.now(), tag: 'test', title: '\u200F🔔 تجربة تنبيهات Morgana', body: '\u200Fلو شايف الرسالة دي، التنبيهات شغالة ✓'});
    return json({ok, log: (await pushLog(env)).slice(0, 3)});
  } else if (body.action === 'push_run') {       // check due trips now (same as the hourly run)
    return json({ok: true, ...(await notifyDue(env))});
  } else if (body.action === 'staff_info') {
    return json({ok: true, staff: cfg.staff.map(s => ({name: s.name, role: s.role || (s.admin ? 'admin' : 'staff'), boats: s.boats || null, link: s.role === 'captain' && s.link ? s.link : null}))});
  } else if (body.action === 'captain_boats') {
    const s = cfg.staff.find(x => x.name === body.name && x.role === 'captain'); if (!s) return json({error: 'name'}, 400);
    const ids = cfg.boats.map(b => b.id).concat((cfg.partners || []).map(p => p.id)), boats = (Array.isArray(body.boats) ? body.boats : []).map(String).filter(b => ids.includes(b));
    if (!boats.length) return json({error: 'boats'}, 400);
    s.boats = boats;
  } else if (body.action === 'captain_newlink') {   // new link for a captain (the old one stops working)
    const s = cfg.staff.find(x => x.name === body.name && x.role === 'captain'); if (!s) return json({error: 'name'}, 400);
    const key = rid(12) + '-' + rid(12); s.keyHash = await sha256(key); s.link = key; extra = {key};
  } else if (body.action === 'remove_staff') {
    cfg.staff = cfg.staff.filter(s => s.name !== body.name);
  } else if (body.action === 'partners') {   // partner boats (internal only)
    const old = Object.fromEntries((cfg.partners || []).map(p => [p.id, p]));
    cfg.partners = (body.partners || []).map(p => {
      const name = String(p.name || '').trim().slice(0, 40); if (!name) return null;
      const id = p.id && old[p.id] ? p.id : 'x-' + (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || rid(6));
      return {id, name, cap: Math.max(1, Math.min(200, Number(p.cap) || 10)), captain: String(p.captain || '').slice(0, 60), phone: normPhone(p.phone) || '', marina: String(p.marina || '').slice(0, 120)};
    }).filter(Boolean);
    if (body.fee !== undefined) cfg.partnerFee = Math.max(0, Math.round(Number(body.fee) || 0));
  } else if (body.action === 'partner_accounts') {   // what we owe each partner from deposits we collected
    const all = (await listBookings(env, '2020-01-01', '2099-12-31')).filter(b => b.partner && b.status === 'confirmed');
    const acc = (cfg.partners || []).map(p => {
      const open = all.filter(b => b.boat === p.id && !b.partnerPaid);
      return {id: p.id, name: p.name, owed: open.reduce((a, b) => a + Math.min(b.paid || 0, partnerSplit(b, cfg.partnerFee).deposit) - partnerSplit(b, cfg.partnerFee).fee, 0), count: open.length,
        fees: all.filter(b => b.boat === p.id).reduce((a, b) => a + partnerSplit(b, cfg.partnerFee).fee, 0)};
    });
    return json({ok: true, accounts: acc});
  } else if (body.action === 'partner_settle') {     // we paid the partner: mark those bookings settled
    const all = (await listBookings(env, '2020-01-01', '2099-12-31')).filter(b => b.partner && b.status === 'confirmed' && b.boat === body.id && !b.partnerPaid);
    for (const b of all) { b.partnerPaid = {t: Date.now(), by: me.name}; await env.BOATS.put(`bk:${b.date}:${b.id}`, JSON.stringify(b)); }
    return json({ok: true, settled: all.length});
  } else if (body.action === 'boats') {
    cfg.boats = (body.boats || []).map(b => ({id: String(b.id).replace(/[^a-z0-9-]/g, '').slice(0, 20), name: String(b.name).slice(0, 30), cap: Number(b.cap) || 0, marina: b.marina === 'wadi' ? 'wadi' : 'portrait'})).filter(b => b.id && b.name);
  } else return json({error: 'action'}, 400);
  await env.BOATS.put('cfg', JSON.stringify(cfg));
  return json({ok: true, ...extra, captains: cfg.captains, marinas: cfg.marinas, staff: cfg.staff.map(s => s.name), roles: Object.fromEntries(cfg.staff.map(s => [s.name, s.role || 'staff'])), boats: cfg.boats, partners: cfg.partners, partnerFee: cfg.partnerFee});
}
