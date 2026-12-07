import {json} from '../../_lib.js';
import {notifyDue} from '../../_push.js';
// GET /api/captain/notify — run by the hourly GitHub schedule. Safe to call: it only sends notifications that are due and not sent yet.
export async function onRequestGet({env}) { const r = await notifyDue(env); return json({ok: true, sent: r.sent || 0}); }
