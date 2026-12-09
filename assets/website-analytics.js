(() => {
  'use strict';
  if (!['ngtapz.com', 'www.ngtapz.com'].includes(location.hostname) ||
      !/^\/blog(?:\/|$)/.test(location.pathname)) return;

  const id = 'G-HFNQFKD361';
  const key = 'ngtapz-analytics-preference';
  let loaded = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch (_) {}

  function start() {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    const gtag = window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    if (value === 'allow') {
      window['ga-disable-' + id] = false;
      if (loaded) window.gtag('consent', 'update', {analytics_storage: 'granted'});
      else start();
    } else {
      window['ga-disable-' + id] = true;
      if (loaded) window.gtag('consent', 'update', {analytics_storage: 'denied'});
      try {
        for (const item of document.cookie.split(';')) {
          const name = item.split('=')[0].trim();
          if (name !== '_ga' && name !== '_ga_' + id.slice(2)) continue;
          const clear = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
          document.cookie = clear;
          document.cookie = clear + '; Domain=ngtapz.com';
        }
      } catch (_) {}
    }
    refresh(false);
    settings.focus();
  }

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = 'Cookie preferences';
  settings.setAttribute('aria-controls', 'ngtapz-cookie-notice');
  settings.style.cssText = 'font:inherit;font-size:.875rem;text-decoration:underline;background:none;border:0;padding:6px;color:inherit;cursor:pointer';

  const panel = document.createElement('aside');
  panel.id = 'ngtapz-cookie-notice';
  panel.setAttribute('aria-label', 'Cookie choices');
  panel.style.cssText = 'position:fixed;inset:auto 16px 16px auto;width:calc(100% - 32px);max-width:26rem;box-sizing:border-box;z-index:1000;padding:16px;border:1px solid #dedee3;border-radius:14px;background:#fff;color:#1d1d1f;box-shadow:0 4px 20px rgba(0,0,0,.14);font:inherit';
  const heading = document.createElement('strong');
  heading.textContent = 'Cookies on NGTAPZ';
  const message = document.createElement('p');
  message.style.cssText = 'margin:6px 0 12px;font-size:.875rem;line-height:1.45';
  message.textContent = 'We use optional Google Analytics cookies to see which articles people read. You can change your choice anytime under Cookie preferences.';
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
  for (const [value, label] of [['allow', 'Accept analytics'], ['decline', 'Reject optional cookies']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.style.cssText = 'flex:1 1 auto;font:inherit;font-size:.875rem;padding:8px 12px;border:1px solid #525258;border-radius:8px;color:#1d1d1f;background:#fff;cursor:pointer';
    button.addEventListener('click', () => save(value));
    actions.append(button);
  }
  panel.append(heading, message, actions);

  function refresh(show) {
    panel.hidden = !show;
    settings.setAttribute('aria-expanded', String(show));
  }

  settings.addEventListener('click', () => {
    refresh(panel.hidden);
    if (!panel.hidden) actions.firstElementChild.focus();
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      refresh(false);
      settings.focus();
    }
  });
  const area = document.createElement('div');
  area.style.cssText = 'width:100%;text-align:center';
  area.append(settings);
  (document.querySelector('footer') || document.body).append(area);
  document.body.append(panel);
  refresh(!['allow', 'decline'].includes(choice));
  if (choice === 'allow') start();
})();
