import {json} from '../../_lib.js';
import {notifyDue} from '../../_push.js';
// GET /api/captain/notify — run by the hourly GitHub schedule. Safe to call: it only sends notifications that are due and not sent yet.
// public on purpose (the hourly GitHub job calls it), so it runs at most once every 5 minutes whoever calls it
export async function onRequestGet({env}) {
  const last = Number(await env.BOATS.get('notify:last') || 0);
  if (Date.now() - last < 5 * 60000) return json({ok: true, skipped: true});
  await env.BOATS.put('notify:last', String(Date.now()), {expirationTtl: 3600});
  const r = await notifyDue(env); return json({ok: true, sent: r.sent || 0});
}
