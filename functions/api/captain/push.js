import {json} from '../../_lib.js';
import {who, deny} from '../../_bk.js';
import {vapid, subscribe, notifyDue} from '../../_push.js';
// GET → public key for the phone to subscribe;  POST {sub} → save this phone for trip notifications
export async function onRequestGet({request, env}) {
  if (!await who(env, request, {captain: true})) return deny();
  return json({key: (await vapid(env)).pub});
}
export async function onRequestPost({request, env, waitUntil}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const body = await request.json().catch(() => ({}));
  const ok = await subscribe(env, me, body.sub);
  if (ok) waitUntil(notifyDue(env));
  return json({ok});
}
