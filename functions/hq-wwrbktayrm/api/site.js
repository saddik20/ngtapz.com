// Website numbers from Google Analytics 4, read only.
// Fetched at most twice a day; the result is kept in Cloudflare's cache in between,
// so opening the page does not call Google each time.
// Settings on the Cloudflare Pages project (Production):
//   GA_PROPERTY_ID  the numeric GA4 property ID
//   GA_SA_KEY       secret: the JSON key of a Google service account that has
//                   Viewer access to that property
const TTL = 12 * 3600;
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlStr = s => b64url(new TextEncoder().encode(s));

async function googleToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64urlStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64urlStr(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + body + '.' + b64url(sig) });
  const j = await r.json();
  if (!j.access_token) throw new Error('google_auth');
  return j.access_token;
}

async function report(prop, token, body) {
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${prop}:runReport`, { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.status) || 'ga_error');
  return (j.rows || []).map(row => [...(row.dimensionValues || []).map(v => v.value), ...(row.metricValues || []).map(v => Number(v.value))]);
}

async function build(env) {
  const sa = JSON.parse(env.GA_SA_KEY);
  const t = await googleToken(sa);
  const p = env.GA_PROPERTY_ID;
  const range = [{ startDate: '29daysAgo', endDate: 'today' }];
  const [daily, pages, sources, events, totals] = await Promise.all([
    report(p, t, { dateRanges: range, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }], metrics: [{ name: 'screenPageViews' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 15 }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8 }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 12 }),
    report(p, t, { dateRanges: [{ startDate: '6daysAgo', endDate: 'today' }, { startDate: '13daysAgo', endDate: '7daysAgo' }], metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }] })
  ]);
  return { ok: true, configured: true, fetchedAt: new Date().toISOString(), daily, pages, sources, events, totals };
}

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.GA_SA_KEY || !env.GA_PROPERTY_ID) return json({ ok: true, configured: false });
  const cache = caches.default;
  const key = new Request(new URL('/hq-wwrbktayrm/api/site-cache-v1', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, { headers: { 'content-type': 'application/json' } });
  let data;
  try { data = await build(env); } catch (e) { return json({ ok: false, configured: true, error: String(e.message || e) }, 502); }
  const body = JSON.stringify(data);
  waitUntil(cache.put(key, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + TTL } })));
  return new Response(body, { headers: { 'content-type': 'application/json' } });
}
