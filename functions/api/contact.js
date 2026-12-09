// NGTAPZ contact form: POST /api/contact
// Delivers each message with Cloudflare Email Sending (REST API) to one fixed inbox.
// Needs these variables on the Cloudflare Pages project (Preview and Production):
//   TURNSTILE_SITE_KEY    plain text (public site key)
//   TURNSTILE_SECRET_KEY  secret
//   CF_EMAIL_API_TOKEN    secret: Cloudflare API token with only "Email Sending: Edit"
//   CF_ACCOUNT_ID         plain text: the Cloudflare account ID
// Nothing secret is ever sent to the browser.
const TO = 'support@ngoodiez.com';
const FROM = { address: 'contact@contact-mail.ngtapz.com', name: 'NGTAPZ Contact Form' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  if (!env.CF_EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID || !env.TURNSTILE_SECRET_KEY) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  const name = String(data.name || '').replace(/[\r\n]+/g, ' ').trim();
  const email = String(data.email || '').replace(/[\r\n]+/g, '').trim();
  const message = String(data.message || '').trim();
  const fields = {};
  if (name.length < 1 || name.length > 100) fields.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email) || email.length > 200) fields.email = 'Please enter a valid email address.';
  if (message.length < 10 || message.length > 5000) fields.message = 'Please write a message of at least 10 characters.';
  if (Object.keys(fields).length) return json({ ok: false, error: 'invalid', fields }, 400);

  const token = String(data.token || '');
  if (!token) return json({ ok: false, error: 'captcha' }, 400);
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET_KEY);
  form.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.append('remoteip', ip);
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const outcome = await verify.json().catch(() => ({}));
  if (!outcome.success) return json({ ok: false, error: 'captcha' }, 400);

  const send = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/email/sending/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CF_EMAIL_API_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      to: TO,
      from: FROM,
      reply_to: email,
      subject: `NGTAPZ contact form: ${name.slice(0, 80)}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}\n\nSent from the contact form at https://ngtapz.com/contact/`,
    }),
  });
  const result = await send.json().catch(() => ({}));
  if (!send.ok || !result.success) {
    console.error('Email Sending error', send.status, JSON.stringify(result.errors || []));
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  const r = result.result || {};
  const accepted = [...(r.delivered || []), ...(r.queued || [])].map((a) => String(a).toLowerCase());
  if (!accepted.includes(TO)) {
    console.error('Email Sending accepted nothing', JSON.stringify(r));
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  // Only report success once Cloudflare has delivered or queued a real email.
  return json({ ok: true, queued: true });
}

export async function onRequest() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}
