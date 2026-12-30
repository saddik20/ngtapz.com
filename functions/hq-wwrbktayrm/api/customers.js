// Read only. Lists customer accounts. Never returns passwords or sessions.
async function inChunks(list, size, fn) { for (let i = 0; i < list.length; i += size) await Promise.all(list.slice(i, i + size).map(fn)); }
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });
export async function onRequestGet({ env }) {
  if (!env.NFC_CARDS) return json({ ok: false, error: 'not_connected' }, 503);
  const keys = [];
  let cursor;
  do {
    const r = await env.NFC_CARDS.list({ prefix: 'user:', cursor, limit: 1000 });
    keys.push(...r.keys.map(k => k.name));
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && keys.length < 900);
  const users = [];
  await inChunks(keys.slice(0, 900), 40, async k => {
    const raw = await env.NFC_CARDS.get(k);
    if (!raw) return;
    let u; try { u = JSON.parse(raw); } catch { return; }
    users.push({ email: u.email || k.slice(5), name: u.name || '', createdAt: u.createdAt || null, cards: Array.isArray(u.cards) ? u.cards : [] });
  });
  return json({ ok: true, users, truncated: keys.length > 900 });
}
