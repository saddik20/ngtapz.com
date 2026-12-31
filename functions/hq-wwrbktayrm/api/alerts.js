// Read only. Lists activation problems saved by the card service (last 90 days). No passwords are ever saved.
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });
export async function onRequestGet({ env }) {
  if (!env.NFC_CARDS) return json({ ok: false, error: 'not_connected' }, 503);
  try {
    const keys = [];
    let cursor;
    do {
      const r = await env.NFC_CARDS.list({ prefix: 'alert:act:', cursor, limit: 1000 });
      keys.push(...r.keys.map(k => k.name));
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor && keys.length < 1000);
    const newest = keys.sort().reverse().slice(0, 100);
    const alerts = [];
    for (let i = 0; i < newest.length; i += 25) {
      await Promise.all(newest.slice(i, i + 25).map(async k => {
        const raw = await env.NFC_CARDS.get(k);
        if (!raw) return;
        try { const a = JSON.parse(raw); alerts.push({ at: a.at, kind: a.kind, card: a.card, email: a.email, error: a.error, city: a.city, country: a.country, device: a.device }); } catch {}
      }));
    }
    alerts.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return json({ ok: true, alerts, total: keys.length });
  } catch (e) {
    return json({ ok: false, error: 'read_failed' });
  }
}
