import {json, rid} from '../../_lib.js';
import {who, deny} from '../../_bk.js';
import {listLedger} from '../../_ledger.js';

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

export async function onRequestGet({request, env}) {
  const me = await who(env, request); if (!me) return deny();
  if (new URL(request.url).searchParams.get('refresh')) await env.BOATS.delete('gmodels');
  return json({models: env.GEMINI_API_KEY ? await geminiModels(env) : null});
}
export async function onRequestPost({request, env}) {
  const me = await who(env, request, {captain: true}); if (!me) return deny();
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > 3_000_000) return json({error: 'size'}, 400);
  const img = rid(12);
  await env.BOATS.put('lgimg:' + img, buf, {metadata: {by: me.name, t: Date.now()}});
  const m = new URL(request.url).searchParams.get('m');
  if (env.GEMINI_API_KEY && !m) {
    const force = me.role !== 'captain' ? new URL(request.url).searchParams.get('g') : null;   // staff test: one model only
    const g = await gemini(env, new Uint8Array(buf), force, await hints(env, me, new URL(request.url).searchParams.get('b')));
    return json({ok: true, img, read: g.read, model: g.model, ai: true, error: g.error, ms: g.ms, log: me.role === 'captain' ? undefined : g.log});
  }
  // Workers AI vision models tested on real captain papers (Dec 2026) could not read Arabic handwriting reliably,
  // so without a Gemini key automatic reading stays off (staff can still test a model with ?m=).
  if (!env.AI || !m) return json({ok: true, img, read: null, ai: false});
  const model = MODELS.includes(m) ? m : MODELS[0];
  const out = await ask(env, model, new Uint8Array(buf));
  let read = null;
  if (out && typeof out === 'object' && 'trip' in out) read = out;
  else { const mm = String(typeof out === 'string' ? out : JSON.stringify(out || '')).match(/\{[\s\S]*\}/); try { read = mm ? JSON.parse(mm[0]) : null; } catch (e) { read = null; } }
  return json({ok: true, img, read, model, raw: m ? out : undefined});
}

// Google Gemini reads Arabic handwriting far better. It returns its best guess for every box plus how sure it is;
// unsure boxes (and boxes that don't add up) are flagged for the captain to check.
const GPROMPT = `You are reading a photo of a handwritten Arabic daily cash sheet written by an Egyptian boat captain.
Digits are usually Arabic-Indic (٠١٢٣٤٥٦٧٨٩), sometimes Western (0-9). Zero (٠) is written as a dot or a tiny dash; five (٥) is a small circle/oval or heart shape. A dot (or a tiny ring) at the END of a number is a zero (٦٥. = 650, ٢٥.. = 2500, ١٥٠٠ = 1500). Watch the common mix-ups in Egyptian handwriting: ٢ vs ٣ (count the teeth on top), ٤ vs ٦ vs ٥, ٧ vs ٨ (V opens up = ٧, opens down = ٨), ١ vs a stray stroke. Amounts are Egyptian pounds and are almost always multiples of 50 (so a last digit that looks like ٥ in 3+ digit numbers is usually a zero).
Work carefully: read every cell digit by digit, then CHECK the arithmetic: رحلة − ريس − بحري − all expenses should equal صافي, and صافي + باقي معاه should equal اجمالي. If it doesn't add up, look again at the digits you were least sure of and pick the reading that makes the sums correct; only lower the confidence if you still can't make it add up.
Labels: return each expense label in Arabic exactly as written (fix only obvious spelling), not translated.
Layout (right to left): a date at the top (التاريخ, e.g. ٢٠٢٦/١١/١٤ = 2026-11-14). A table with columns:
 رحلة = cash collected from the customer on the boat; ريس = captain wage; بحري = sailor wage;
 and at the far left مصاريف / مصروف رحلة / مصاريف رحلة = expenses. Under the expenses header there may be several lines, each an amount and a word
 (بنزين petrol, زيت oil, طعم bait, سنانير rods, أكل food, تلج ice, تصريح permit, ترخيص license, صيانة maintenance, تاكسي/مواصلات taxi). If a line says مصاريف رحلة (trip costs) put it in trip_expenses.
Under the table: صافي = net, + باقي معاه = balance carried from before, اجمالي = total. "باقي لحبيب" or "لـ..." after a number means money owed TO the captain (make it negative).
Give your BEST GUESS for every value even if unsure (never leave a written number empty), and a confidence from 0 to 1 for each.
If a box is empty or not written use null with confidence 1.`;
const GSCHEMA = {type: 'OBJECT', properties: {
  date: {type: 'STRING'}, date_conf: {type: 'NUMBER'},
  trip: {type: 'NUMBER', nullable: true}, trip_conf: {type: 'NUMBER'},
  captain: {type: 'NUMBER', nullable: true}, captain_conf: {type: 'NUMBER'},
  sailor: {type: 'NUMBER', nullable: true}, sailor_conf: {type: 'NUMBER'},
  trip_expenses: {type: 'NUMBER', nullable: true}, trip_expenses_conf: {type: 'NUMBER'},
  expenses: {type: 'ARRAY', items: {type: 'OBJECT', properties: {label: {type: 'STRING'}, amount: {type: 'NUMBER'}, conf: {type: 'NUMBER'}}, required: ['label', 'amount', 'conf']}},
  net: {type: 'NUMBER', nullable: true}, carried: {type: 'NUMBER', nullable: true}, total: {type: 'NUMBER', nullable: true},
}, required: ['date', 'trip', 'captain', 'sailor', 'trip_expenses', 'expenses', 'net']};

async function gemini(env, bytes, force, hint = '') {
  let b64 = ''; for (let i = 0; i < bytes.length; i += 32768) b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  const good = await env.BOATS.get('gok');
  // paid tier: the Flash models first (most accurate); Flash-Lite only if every Flash is busy (503) — its result is flagged for checking
  const list = await geminiModels(env), flash = list.filter(m => !m.includes('lite') && !m.includes('pro')), lite = list.filter(m => m.includes('lite'));
  const mixed = [flash[0], flash[1], flash[2], lite[0], lite[1], ...list];
  const all = force ? [force] : [env.GEMINI_MODEL, good, ...mixed].filter((m, i, a) => m && a.indexOf(m) === i);
  const models = [];
  for (const mm of all) { if (force || !(await env.BOATS.get('gskip:' + mm))) models.push(mm); if (models.length >= 5) break; }
  const t0 = Date.now(), log = [];
  for (const model of models) {
    const left = 110000 - (Date.now() - t0);
    if (left < 10000) break;
    for (const think of [true, false]) {
      const gc = {temperature: 0, responseMimeType: 'application/json', responseSchema: GSCHEMA};
      if (think) { gc.thinkingConfig = {thinkingBudget: model.includes('lite') ? 1024 : 3072}; gc.mediaResolution = 'MEDIA_RESOLUTION_HIGH'; }
      const t = Date.now();
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST', headers: {'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY}, signal: AbortSignal.timeout(Math.min(60000, left)),
          body: JSON.stringify({contents: [{parts: [{text: GPROMPT + hint}, {inline_data: {mime_type: 'image/jpeg', data: btoa(b64)}}]}], generationConfig: gc})});
        const j = await r.json();
        if (!r.ok) {
          log.push(`${model}${think ? '' : ' (no think cfg)'} ${r.status} ${Date.now() - t}ms ${(j.error && j.error.message || '').slice(0, 90)}`);
          if (r.status === 400 && think) continue;          // model doesn't accept the thinking setting: try without it
          if (r.status === 429 || r.status === 404 || r.status === 403 || r.status === 503) await env.BOATS.put('gskip:' + model, '1', {expirationTtl: r.status === 503 ? 120 : r.status === 429 ? 600 : 86400});
          break;                                            // busy / not allowed: next model
        }
        const txt = j.candidates && j.candidates[0] && j.candidates[0].content.parts.map(p => p.text || '').join('');
        if (good !== model) await env.BOATS.put('gok', model);
        const read = flag(JSON.parse(txt));
        // Flash-Lite (used when Flash is busy) misreads hard papers: every main box goes yellow so the captain checks it
        if (model.includes('lite')) { for (const k of ['date', 'trip', 'captain', 'sailor', 'trip_expenses']) if (!read.unclear.includes(k)) read.unclear.push(k); read.expenses.forEach(x => x.unsure = true); read.lite = true; }
        // a date that isn't within the last month is surely misread
        const dd = Date.parse(String(read.date || '').replace(/\//g, '-'));
        if (!(dd > Date.now() - 40 * 864e5 && dd < Date.now() + 2 * 864e5) && !read.unclear.includes('date')) read.unclear.push('date');
        return {model, read, ms: Date.now() - t, log};
      } catch (e) { log.push(`${model} ${String(e).slice(0, 80)} ${Date.now() - t}ms`); await env.BOATS.put('gskip:' + model, '1', {expirationTtl: 120}); break; }
    }
  }
  return {read: null, error: log.join(' | ').slice(0, 600), log};
}
// Facts we already know about this paper (the booking being closed, the captain's balance, usual wages) — they help the model
// choose between look-alike digits. They are hints only: the model must still read what is written.
async function hints(env, me, bid) {
  const out = [];
  try {
    if (bid) {
      const d = await env.BOATS.get('bi:' + bid), b = d && await env.BOATS.get(`bk:${d}:${bid}`, 'json');
      if (b) {
        const rest = Math.max(0, (b.total || 0) - (b.paid || 0));
        out.push(`This paper closes the trip of ${b.date} on the boat ${b.boat}${b.guests ? ' with ' + b.guests + ' guests' : ''}. The customer still had to pay ${rest} EGP on board (trip total ${b.total || '?'}, already paid ${b.paid || 0}), so the رحلة amount is very likely ${rest} or close to it.`);
      }
    }
    const lg = await listLedger(env), mine = lg.list.filter(e => e.type === 'trip' && (!me.boats || !e.boat || me.boats.includes(e.boat))).slice(-8);
    const wages = k => [...new Set(mine.map(e => e[k]).filter(v => v > 0))].slice(-4);
    if (wages('captain').length) out.push(`Captain wages written on recent papers: ${wages('captain').join(', ')}. Sailor wages: ${wages('sailor').join(', ') || 'none'}.`);
    if (me.role === 'captain') out.push(`Before this paper the captain was holding ${lg.balance} EGP (negative means the company owed him); باقي معاه is usually this amount.`);
  } catch (e) {}
  return out.length ? '\nKnown facts (use them to decide between look-alike digits, but report what is written):\n- ' + out.join('\n- ') : '';
}
// mark boxes to double-check: low confidence, or the numbers don't add up to the net written on the paper
function flag(d) {
  const unclear = [];
  for (const k of ['date', 'trip', 'captain', 'sailor', 'trip_expenses']) if ((d[k + '_conf'] ?? 1) < 0.8) unclear.push(k);
  const ex = (d.expenses || []).map(x => ({label: x.label, amount: Math.round(x.amount || 0), unsure: (x.conf ?? 1) < 0.8}));
  const spent = (d.captain || 0) + (d.sailor || 0) + (d.trip_expenses || 0) + ex.reduce((a, x) => a + x.amount, 0);
  if (d.net != null && d.trip != null && Math.abs((d.trip || 0) - spent - d.net) > 0) unclear.push('sum');
  return {date: d.date, trip: d.trip, captain: d.captain, sailor: d.sailor, trip_expenses: d.trip_expenses, expenses: ex,
    net: d.net, carried: d.carried, total: d.total, unclear};
}

// Models this key can use (vision-capable Gemini "flash"/"pro" models), newest first; cached for a day.
async function geminiModels(env) {
  const c = await env.BOATS.get('gmodels'); if (c) return JSON.parse(c);
  let list = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-pro', 'gemini-2.0-flash'];
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {headers: {'x-goog-api-key': env.GEMINI_API_KEY}});
    const j = await r.json();
    const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => m.name.replace(/^models\//, '')).filter(n => /^gemini-[\d.]+-(flash|flash-lite|pro)(-latest)?$|^gemini-(flash|flash-lite|pro)-latest$/.test(n));
    const ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [0, 0])[1]);
    names.sort((a, b) => ver(b) - ver(a) || (a.includes('flash') ? -1 : 1));
    // flash first (best reader), then flash-lite (much bigger free daily quota) as backup, then pro
    if (names.length) list = names.filter(n => n.includes('flash') && !n.includes('lite')).concat(names.filter(n => n.includes('lite')), names.filter(n => n.includes('pro')));
  } catch (e) {}
  await env.BOATS.put('gmodels', JSON.stringify(list), {expirationTtl: 86400});
  return list;
}
