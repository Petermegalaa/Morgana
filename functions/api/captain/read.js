import {json, rid} from '../../_lib.js';
import {who, deny} from '../../_bk.js';

// POST /api/captain/read  (body: the photo of the captain's paper, image/jpeg ≤ 1.2MB)
// Stores the photo and returns the numbers the AI could read, for the captain/staff to check and correct.
const MODEL = '@cf/meta/llama-3.2-11b-vision-instruct';
const PROMPT = `This is a photo of a handwritten Arabic daily sheet from a boat captain in Egypt. Numbers may be written in Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩); "٠" or "." can mean zero. The sheet usually has:
- a date (التاريخ) like ٢٠٢٦/١١/١٤
- a table with columns: رحلة (cash collected from the trip), ريس (captain wage), بحري (sailor wage), and sometimes مصاريف or مصروف رحلة (expenses, each line is an amount and a word like بنزين petrol, زيت oil, طعم bait, سنانير rods, أكل food, تصريح permit, تاكسي taxi, مصاريف رحلة trip costs)
- صافي (net), + باقي معاه (balance carried from before), اجمالي (total). "باقي لحبيب" or similar means money owed to the captain.
Answer with ONLY this JSON, numbers without commas, null when you can't read a value:
{"date":"YYYY-MM-DD","trip":<number|null>,"captain":<number|null>,"sailor":<number|null>,"expenses":[{"label":"<word>","amount":<number>}],"net":<number|null>,"carried":<number|null>,"total":<number|null>,"unclear":["<field names you were not sure about>"]}`;

export async function onRequestPost({request, env}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > 1_300_000) return json({error: 'size'}, 400);
  const img = rid(12);
  await env.BOATS.put('lgimg:' + img, buf, {metadata: {by: me.name, t: Date.now()}});
  if (!env.AI) return json({ok: true, img, read: null, error: 'no_ai'});
  const bytes = [...new Uint8Array(buf)];
  const run = () => env.AI.run(MODEL, {prompt: PROMPT, image: bytes, max_tokens: 500, temperature: 0});
  let r;
  try { r = await run(); }
  catch (e) {
    if (!/agree/i.test(String(e))) return json({ok: true, img, read: null, error: 'ai'});
    try { await env.AI.run(MODEL, {prompt: 'agree'}); r = await run(); } catch (e2) { return json({ok: true, img, read: null, error: 'ai'}); }
  }
  let out = r && (r.response ?? r.result ?? r), read = null;
  if (out && typeof out === 'object' && 'trip' in out) read = out;
  else { const m = String(typeof out === 'string' ? out : JSON.stringify(out || '')).match(/\{[\s\S]*\}/); try { read = m ? JSON.parse(m[0]) : null; } catch (e) { read = null; } }
  return json({ok: true, img, read});
}
