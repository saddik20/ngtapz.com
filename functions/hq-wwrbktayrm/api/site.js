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
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error('key_not_accepted');
  return j.access_token;
}

// Reads the saved key. Errors never repeat any part of the key.
function readKey(raw) {
  let s = String(raw || '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1).trim();
  s = s.replace(/[\u201C\u201D]/g, '"');
  let sa = null;
  try { sa = JSON.parse(s); } catch (e) {
    try { sa = JSON.parse(atob(s)); } catch (e2) { sa = null; }
  }
  if (typeof sa === 'string') { try { sa = JSON.parse(sa); } catch (e) { sa = null; } }
  if (!sa || typeof sa !== 'object') throw new Error('key_not_json');
  if (!sa.client_email || !sa.private_key) throw new Error('key_incomplete');
  return sa;
}

async function report(prop, token, body) {
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${prop}:runReport`, { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const st = String((j.error && j.error.status) || '');
    throw new Error(st === 'PERMISSION_DENIED' ? 'no_access' : st === 'NOT_FOUND' || st === 'INVALID_ARGUMENT' ? 'wrong_property' : 'google_error');
  }
  return (j.rows || []).map(row => [...(row.dimensionValues || []).map(v => v.value), ...(row.metricValues || []).map(v => Number(v.value))]);
}

async function build(env, pick) {
  const sa = readKey(env.GA_SA_KEY);
  let t;
  try { t = await googleToken(sa); } catch (e) { throw new Error(/^(key_not_accepted)$/.test(e.message) ? e.message : 'key_not_accepted'); }
  const p = env.GA_PROPERTY_ID;
  const range = pick ? [{ startDate: pick.start, endDate: pick.end }] : [{ startDate: '29daysAgo', endDate: 'today' }];
  // Picked days: compare with the same number of days just before; default view keeps last 7 days vs the 7 before
  const cmp = pick ? [range[0], { startDate: pick.prevStart, endDate: pick.prevEnd }] : [{ startDate: '6daysAgo', endDate: 'today' }, { startDate: '13daysAgo', endDate: '7daysAgo' }];
  const [daily, pages, sources, events, totals] = await Promise.all([
    report(p, t, { dateRanges: range, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }], metrics: [{ name: 'screenPageViews' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 15 }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8 }),
    report(p, t, { dateRanges: range, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 12 }),
    report(p, t, { dateRanges: cmp, metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }] })
  ]);
  // With two date ranges Google adds a date_range_N label to each row; put this week first, last week second, numbers only
  const byRange = {};
  for (const row of totals) if (typeof row[0] === 'string') byRange[row[0]] = row.slice(1);
  const tot = typeof (totals[0] || [])[0] === 'string' ? [byRange.date_range_0 || [0, 0], byRange.date_range_1 || [0, 0]] : totals;
  return { ok: true, configured: true, fetchedAt: new Date().toISOString(), range: pick ? { start: pick.start, end: pick.end, days: pick.days } : null, daily, pages, sources, events, totals: tot };
}

// ?start=YYYY-MM-DD&end=YYYY-MM-DD picks days (read only, fetched from Google only when asked)
function readPick(url) {
  const st = url.searchParams.get('start'), en = url.searchParams.get('end');
  if (!st && !en) return null;
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(st || '') || !re.test(en || '')) return 'bad';
  const a = Date.parse(st + 'T00:00:00Z'), b = Date.parse(en + 'T00:00:00Z');
  const today = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z') + 86400000;
  if (!(a <= b) || b > today || a < Date.parse('2020-01-01T00:00:00Z')) return 'bad';
  const days = Math.round((b - a) / 86400000) + 1;
  if (days > 730) return 'bad';
  const d = n => new Date(n).toISOString().slice(0, 10);
  return { start: st, end: en, days, prevStart: d(a - days * 86400000), prevEnd: d(a - 86400000) };
}

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.GA_SA_KEY || !env.GA_PROPERTY_ID) return json({ ok: true, configured: false });
  const pick = readPick(new URL(request.url));
  if (pick === 'bad') return json({ ok: false, configured: true, error: 'bad_dates' });
  const cache = caches.default;
  const key = new Request(new URL('/hq-wwrbktayrm/api/site-cache-v1' + (pick ? '-' + pick.start + '-' + pick.end : ''), request.url).toString());
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, { headers: { 'content-type': 'application/json' } });
  let data;
  // Answered with 200 so Cloudflare doesn't swap the reason for its own error page
  const safe = ['bad_dates', 'key_not_json', 'key_incomplete', 'key_not_accepted', 'no_access', 'wrong_property', 'google_error'];
  try { data = await build(env, pick); } catch (e) { const code = safe.includes(e && e.message) ? e.message : 'google_error'; return json({ ok: false, configured: true, error: code }); }
  const body = JSON.stringify(data);
  waitUntil(cache.put(key, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + (pick && pick.end >= new Date().toISOString().slice(0, 10) ? 3600 : TTL) } })));
  return new Response(body, { headers: { 'content-type': 'application/json' } });
}
