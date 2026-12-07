import {who, deny, getCfg} from '../../../_bk.js';
import {imgSig} from '../../../_sheet.js';
// GET /api/captain/img/<id>  — photo of a captain's paper (captain or staff key in x-key, or ?k=)
export async function onRequestGet({request, env, params}) {
  const u = new URL(request.url), k = u.searchParams.get('k'), sg = u.searchParams.get('s');
  if (sg) {   // signed link given to the Google Sheet script
    const c = await getCfg(env);
    if (!(c.sheet && c.sheet.secret && sg === await imgSig(c.sheet.secret, params.id))) return deny();
  } else {
    const req = k ? {headers: new Headers({'x-key': k})} : request;
    if (!await who(env, req, {captain: true})) return deny();
  }
  const v = await env.BOATS.get('lgimg:' + params.id, 'arrayBuffer');
  if (!v) return new Response('not found', {status: 404});
  return new Response(v, {headers: {'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400'}});
}
