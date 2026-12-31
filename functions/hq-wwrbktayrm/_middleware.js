// NGTAPZ back office: every request under /hq-wwrbktayrm/ must carry a valid
// Cloudflare Access login for the one allowed email. Anything else gets 403.
// Settings on the Cloudflare Pages project (Production):
//   ACCESS_TEAM_DOMAIN  e.g. yourteam.cloudflareaccess.com
//   ACCESS_AUD          the Application Audience (AUD) tag of the Access app
//   ADMIN_EMAIL         the one email allowed in
// If any is missing, the back office stays locked.
const teamDomain = env => String(env.ACCESS_TEAM_DOMAIN || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
let certCache = { at: 0, keys: null };

const b64urlToBytes = s => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
};
const b64urlToJson = s => JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));

async function getKeys(team) {
  if (certCache.keys && Date.now() - certCache.at < 3600e3) return certCache.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs');
  const j = await r.json();
  certCache = { at: Date.now(), keys: j.keys || [] };
  return certCache.keys;
}

async function verify(token, env) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const header = b64urlToJson(parts[0]);
  const payload = b64urlToJson(parts[1]);
  if (header.alg !== 'RS256') return null;
  const jwk = (await getKeys(teamDomain(env))).find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp < now) return null;
  if (payload.nbf && payload.nbf > now + 60) return null;
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(String(env.ACCESS_AUD).trim())) return null;
  if (payload.iss && payload.iss !== `https://${teamDomain(env)}`) return null;
  if (String(payload.email || '').toLowerCase() !== String(env.ADMIN_EMAIL).toLowerCase().trim()) return null;
  return payload;
}

function locked(reason) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Locked</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#F4F5F3;color:#161917">
<div style="text-align:center;max-width:420px;padding:24px"><h1 style="font-size:22px;margin:0 0 8px">This page is locked</h1>
<p style="color:#5E6560;margin:0">${reason}</p></div></body>`;
  return new Response(html, { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'no-store' } });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD || !env.ADMIN_EMAIL) return locked('The login for this page is not set up yet.');
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || (request.headers.get('Cookie') || '').match(/CF_Authorization=([^;]+)/)?.[1];
  if (!token) return locked('Please sign in first.');
  let user = null;
  try { user = await verify(token, env); } catch { user = null; }
  if (!user) return locked('This account is not allowed here.');
  context.data.adminEmail = user.email;
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('x-robots-tag', 'noindex, nofollow');
  out.headers.set('cache-control', 'no-store');
  out.headers.set('referrer-policy', 'no-referrer');
  out.headers.set('x-frame-options', 'DENY');
  return out;
}
