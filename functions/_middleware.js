import {gate} from './_gate.js';
// 1) Hidden features (booking / marketplace) stay closed on the live site until their flag is on.
// 2) Keep the pages.dev copies (test/preview) out of Google; the live domain is unaffected.
export async function onRequest({request, env, next}) {
  const blocked = await gate(request, env);
  if (blocked) return blocked;
  const res = await next();
  if (!new URL(request.url).hostname.endsWith('.pages.dev')) return res;
  const r = new Response(res.body, res);
  r.headers.set('X-Robots-Tag', 'noindex');
  return r;
}
