// Cheaper KV on the free plan (1,000 list/write/delete operations a day): instead of listing keys on every page load,
// keep the key names of the busy prefixes in one index key (ix:<prefix>) and keep it up to date on every put/delete.
// The index is rebuilt from a real list() every 6 hours, so it heals itself if two writes ever race.
// Pass {fresh: true} to list() where it must be exact (the clash check before saving a booking).
const IX = ['bk:', 'lg:', 'cx:', 'psub:'];
const AGE = 6 * 3600 * 1000;
export function wrapKV(kv) {
  if (!kv || kv.__ix) return kv;
  const pfx = k => IX.find(p => String(k).startsWith(p));
  async function rebuild(p) {
    const k = []; let c;
    do { const r = await kv.list({prefix: p, cursor: c}); for (const x of r.keys) k.push(x.name); c = r.list_complete ? null : r.cursor; } while (c);
    const o = {t: Date.now(), k};
    await kv.put('ix:' + p, JSON.stringify(o));
    return o;
  }
  async function index(p) {
    const raw = await kv.get('ix:' + p);
    if (raw) { try { const o = JSON.parse(raw); if (Date.now() - o.t < AGE && Array.isArray(o.k)) return o; } catch (e) {} }
    return rebuild(p);
  }
  return {
    __ix: true,
    get: (...a) => kv.get(...a),
    getWithMetadata: (...a) => kv.getWithMetadata(...a),
    async put(k, v, o) {
      await kv.put(k, v, o);
      const p = pfx(k); if (!p) return;
      const ix = await index(p);
      if (!ix.k.includes(k)) { ix.k.push(k); await kv.put('ix:' + p, JSON.stringify(ix)); }
    },
    async delete(k) {
      await kv.delete(k);
      const p = pfx(k); if (!p) return;
      const ix = await index(p), i = ix.k.indexOf(k);
      if (i >= 0) { ix.k.splice(i, 1); await kv.put('ix:' + p, JSON.stringify(ix)); }
    },
    async list(opt = {}) {
      const {fresh, ...rest} = opt;
      const p = pfx(rest.prefix || '');
      if (p && rest.prefix === p && !rest.cursor && !fresh) return {keys: (await index(p)).k.map(name => ({name})), list_complete: true};
      return kv.list(rest);
    },
  };
}
