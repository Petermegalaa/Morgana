import {json, rid} from '../_lib.js';
import {who, deny} from '../_bk.js';
import {CATS} from '../_ledger.js';
import {syncLedger} from '../_sheet.js';
// Company expenses posted in the WhatsApp group (e.g. "5$ حساب جوجل"). They go to the Daily Rental sheet only —
// they are NOT part of the captain's cash (العهدة).  KV: cx:<date>:<id>
export async function listCompany(env) {
  const out = []; let cursor;
  do { const r = await env.BOATS.list({prefix: 'cx:', cursor}); for (const k of r.keys) { const v = await env.BOATS.get(k.name); if (v) out.push(JSON.parse(v)); } cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return out.sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t));
}
export async function onRequestGet({request, env}) {
  if (!await who(env, request)) return deny();
  return json({list: (await listCompany(env)).slice(-40).reverse(), cats: Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v.ar]))});
}
export async function onRequestPost({request, env, waitUntil}) {
  const me = await who(env, request); if (!me) return deny();
  const body = await request.json().catch(() => ({}));
  if (body.action === 'delete') {
    const e = (await listCompany(env)).find(x => x.id === body.id); if (!e) return json({error: 'not_found'}, 404);
    await env.BOATS.delete(`cx:${e.date}:${e.id}`);
    await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, null));
    return json({ok: true});
  }
  const have = await listCompany(env), saved = [];
  for (const x of (Array.isArray(body.items) ? body.items : []).slice(0, 30)) {
    const e = {id: rid(10), t: Date.now(), by: me.name,
      date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : null, amount: Math.round(Number(x.amount) || 0),
      cat: x.cat === 'income' ? 'income' : CATS[x.cat] ? x.cat : 'other', label: String(x.label || '').slice(0, 80), note: String(x.note || '').slice(0, 200), src: String(x.src || '').slice(0, 200)};
    if (!e.date || !(e.amount > 0)) continue;
    // the same message pasted twice is saved once
    if (e.src && have.concat(saved).some(y => y.src === e.src && y.date === e.date)) continue;
    await env.BOATS.put(`cx:${e.date}:${e.id}`, JSON.stringify(e)); saved.push(e);
  }
  if (saved.length) { await env.BOATS.put('sheetdirty', '1'); waitUntil(syncLedger(env, null)); }
  return json({ok: true, saved: saved.length});
}
