// Public config for the contact page: only the Turnstile SITE key (public by design).
// ready is true only when Turnstile and Cloudflare Email Sending are both configured.
export async function onRequestGet({ env }) {
  const ready = Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.CF_EMAIL_API_TOKEN && env.CF_ACCOUNT_ID);
  return new Response(JSON.stringify({ ready, siteKey: ready ? env.TURNSTILE_SITE_KEY : null }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}
