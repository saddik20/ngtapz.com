(() => {
  'use strict';
  if (!['ngtapz.com', 'www.ngtapz.com'].includes(location.hostname) ||
      !(/^\/$/.test(location.pathname) || /^\/blog(?:\/|$)/.test(location.pathname))) return;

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
    } else if (loaded) {
      window['ga-disable-' + id] = true;
      window.gtag('consent', 'update', {analytics_storage: 'denied'});
    }
    refresh(false);
    settings.focus();
  }

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = 'Analytics settings';
  settings.setAttribute('aria-expanded', 'false');

  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'Optional website analytics');
  panel.id = 'ngtapz-analytics-options';
  settings.setAttribute('aria-controls', panel.id);
  panel.style.cssText = 'border:1px solid #dedee3;border-radius:14px;padding:16px;max-width:42rem;margin:8px auto;text-align:left;background:#fff;color:#1d1d1f';

  const message = document.createElement('p');
  message.textContent = 'With your permission, Google Analytics helps us understand which pages people visit. You can change your choice anytime.';
  panel.append(message);
  for (const [value, label] of [['allow', 'Allow analytics'], ['decline', 'No thanks']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.style.cssText = 'margin:8px 10px 0 0;padding:6px 10px;border:1px solid #505057;border-radius:8px;color:inherit';
    button.addEventListener('click', () => save(value));
    panel.append(button);
  }

  function refresh(show) {
    panel.hidden = !show;
    settings.setAttribute('aria-expanded', String(show));
  }

  settings.addEventListener('click', () => refresh(panel.hidden));
  settings.style.cssText = 'font-size:.875rem;text-decoration:underline;padding:6px;color:inherit';
  const area = document.createElement('div');
  area.style.cssText = 'width:100%;padding:10px 20px;text-align:center';
  area.append(settings, panel);
  (document.querySelector('footer') || document.body).append(area);
  refresh(!['allow', 'decline'].includes(choice));
  if (choice === 'allow') start();
})();
