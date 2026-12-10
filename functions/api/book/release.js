// POST /api/book/release {id, tok} — the customer left the payment step without paying (changed the booking,
// closed the page, came back from Kashier, or the payment failed): free the day right away instead of holding it 5 minutes.
import {json} from '../../_lib.js';
export async function release(env, id, tok) {
  const date = id && await env.BOATS.get('bi:' + id);
  const raw = date && await env.BOATS.get(`bk:${date}:${id}`);
  const b = raw && JSON.parse(raw);
  if (!b || (tok && b.tok !== tok) || b.status !== 'pending' || b.source !== 'الموقع' || b.paid > 0 || b.released) return false;
  b.released = Date.now();
  await env.BOATS.put(`bk:${date}:${id}`, JSON.stringify(b));
  return true;
}
export async function onRequestPost({request, env}) {
  const body = await request.json().catch(() => ({}));
  return json({ok: await release(env, String(body.id || ''), String(body.tok || ''))});
}
