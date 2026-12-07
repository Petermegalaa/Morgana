import {json} from '../../_lib.js';
import {who, deny} from '../../_bk.js';
import {inbox} from '../../_push.js';
// GET → the latest notifications for this person (the service worker shows them when a push arrives)
export async function onRequestGet({request, env}) {
  const u = new URL(request.url), k = u.searchParams.get('k');
  const me = await who(env, k ? {headers: new Headers({'x-key': k})} : request, {captain: true}); if (!me) return deny();
  const since = Date.now() - 36 * 3600 * 1000;
  return json({items: (await inbox(env, me.name)).filter(x => x.t > since)});
}
