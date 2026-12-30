// Read only. Lists card records for one key prefix, so no single request
// reads more than about 800 keys (stays under Cloudflare's per-request limit).
// Needs the KV namespace bound to this Pages project as NFC_CARDS.
// Never writes to KV.
const MAX = 800;
async function inChunks(list, size, fn) { for (let i = 0; i < list.length; i += size) await Promise.all(list.slice(i, i + size).map(fn)); }
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });

function last30(byDate) {
  const out = {};
  if (!byDate) return out;
  const cut = new Date(Date.now() - 31 * 864e5).toISOString().slice(0, 10);
  for (const [d, n] of Object.entries(byDate)) if (d >= cut) out[d] = n;
  return out;
}
function top(obj, n) {
  return Object.entries(obj || {}).sort((a, b) => b[1] - a[1]).slice(0, n);
}

export async function onRequestGet({ request, env }) {
  if (!env.NFC_CARDS) return json({ ok: false, error: 'not_connected' }, 503);
  const p = new URL(request.url).searchParams.get('p') || '';
  if (!/^[A-Za-z0-9]{0,4}$/.test(p)) return json({ ok: false, error: 'bad_prefix' }, 400);
  const keys = [];
  let cursor;
  do {
    const r = await env.NFC_CARDS.list({ prefix: 'card:' + p, cursor, limit: 1000 });
    keys.push(...r.keys.map(k => k.name));
    cursor = r.list_complete ? null : r.cursor;
    if (keys.length > MAX) return json({ ok: true, split: true, count: keys.length });
  } while (cursor);
  const cards = [];
  await inChunks(keys, 40, async k => {
    const raw = await env.NFC_CARDS.get(k);
    if (!raw) return;
    let c; try { c = JSON.parse(raw); } catch { return; }
    const s = c.stats || {};
    cards.push({
      id: c.cardId || k.slice(5), type: c.cardType || null, platform: c.platform || null,
      to: c.destinationUrl || null, email: c.userEmail || null,
      activated: !!c.destinationUrl, setupDate: c.setupDate || null, lastUpdated: c.lastUpdated || null,
      scans: c.scans || 0, lastScan: c.lastScan || null,
      byDate: last30(s.byDate), byDevice: s.byDevice || {}, byCity: top(s.byCity, 5), byCountry: top(s.byCountry, 5), byHour: s.byHour || {}
    });
  });
  return json({ ok: true, split: false, cards });
}
