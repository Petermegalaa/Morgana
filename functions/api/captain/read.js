import {json, rid} from '../../_lib.js';
import {who, deny} from '../../_bk.js';

// POST /api/captain/read  (body: the photo of the captain's paper, image/jpeg ≤ 1.2MB)
// Stores the photo and returns the numbers the AI could read, for the captain/staff to check and correct.
const MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/google/gemma-3-12b-it', '@cf/meta/llama-3.2-11b-vision-instruct'];
async function ask(env, model, bytes) {
  try {
    if (model.includes('llama-3.2')) {
      try { const r = await env.AI.run(model, {prompt: PROMPT, image: [...bytes], max_tokens: 600, temperature: 0}); return r && (r.response ?? r); }
      catch (e) { if (!/agree/i.test(String(e))) throw e; await env.AI.run(model, {prompt: 'agree'}); const r = await env.AI.run(model, {prompt: PROMPT, image: [...bytes], max_tokens: 600, temperature: 0}); return r && (r.response ?? r); }
    }
    let b64 = ''; for (let i = 0; i < bytes.length; i += 32768) b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const r = await env.AI.run(model, {messages: [{role: 'user', content: [{type: 'text', text: PROMPT}, {type: 'image_url', image_url: {url: 'data:image/jpeg;base64,' + btoa(b64)}}]}], max_tokens: 600, temperature: 0});
    return r && (r.response ?? r.result ?? r);
  } catch (e) { return {error: String(e).slice(0, 200)}; }
}
// a reading is only used if it has numbers and they are not the prompt's examples
function sane(r) {
  const nums = [r.trip, r.captain, r.sailor, ...(r.expenses || []).map(x => x && x.amount)].filter(v => typeof v === 'number' && v > 0);
  return nums.length >= 2 && !(r.expenses || []).some(x => /^(petrol|oil|bait|rods|food|permit|taxi|trip costs)$/i.test(x.label || '') && (r.expenses || []).length > 5);
}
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
  const m = new URL(request.url).searchParams.get('m');
  // Workers AI vision models tested on real captain papers (Dec 2026) could not read Arabic handwriting reliably,
  // so automatic reading stays off unless PAPER_AI is set (or a model is asked for explicitly by staff for testing).
  if (!env.AI || (!env.PAPER_AI && !m)) return json({ok: true, img, read: null, ai: false});
  const model = MODELS.includes(m) ? m : MODELS[0];
  const out = await ask(env, model, new Uint8Array(buf));
  let read = null;
  if (out && typeof out === 'object' && 'trip' in out) read = out;
  else { const mm = String(typeof out === 'string' ? out : JSON.stringify(out || '')).match(/\{[\s\S]*\}/); try { read = mm ? JSON.parse(mm[0]) : null; } catch (e) { read = null; } }
  if (read && !sane(read)) read = null;      // never prefill made-up numbers
  return json({ok: true, img, read, model, raw: m ? out : undefined});
}
