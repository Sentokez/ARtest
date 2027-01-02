(() => {
  if (location.origin !== 'https://sentokez.github.io' ||
      !/^\/ARtest\/(index\.html)?$/.test(location.pathname) || window.self !== window.top) return;

  const id = 'G-FG2QS0F5BG';
  const key = 'ARtest.usage.v1';
  const settings = document.getElementById('usageSettings');
  const panel = document.getElementById('usageChoice');
  let enabled = false, loaded = false, current = null, start = null;
  function toggle(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }
  function tag() { window.dataLayer.push(arguments); }
  function event(name, item, extra = {}) {
    if (!enabled) return;
    tag('event', name, {send_to:id, ...current, ...(item ? {content_id:item} : {}), ...extra});
  }
  function pause() {
    if (start === null) return;
    const seconds = Math.round((performance.now()-start)/1000);
    start = null;
    if (seconds > 0) event('scene_time', null, {visible_seconds:seconds});
  }
  function resume() {
    if (enabled && current && !document.hidden && start === null) start = performance.now();
  }
  window.tourMetrics = {
    event,
    scene(scene_id, scene_name) {
      if (current?.scene_id === scene_id) return;
      pause();
      current = {scene_id, scene_name:scene_name.slice(0,100)};
      event('scene_view');
      resume();
    }
  };
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);

  function apply(allow) {
    if (enabled === allow) return;
    enabled = allow;
    window['ga-disable-' + id] = !allow;
    if (!allow) {
      start = null;
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.trim().split('=')[0];
        if (/^artest_ga(?:_|$)/.test(name))
          document.cookie = name + '=; Max-Age=0; Path=/ARtest/; Secure; SameSite=Lax';
      }
      return;
    }
    if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      tag('set', {cookie_prefix:'artest', cookie_domain:'none', cookie_path:'/ARtest/', allow_google_signals:false, allow_ad_personalization_signals:false});
      tag('js', new Date());
      tag('config', id, {
        cookie_prefix:'artest', cookie_domain:'none', cookie_path:'/ARtest/',
        allow_google_signals:false, allow_ad_personalization_signals:false,
        page_location:location.origin + '/ARtest/',
        page_referrer:document.referrer.split(/[?#]/)[0]
      });
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(script);
    }
    if (current) event('scene_view');
    resume();
  }
  function choose(value) {
    try { localStorage.setItem(key,value); } catch {}
    toggle(false);
    settings.focus();
    apply(value === 'yes');
  }
  settings.hidden = false;
  settings.onclick = () => toggle(panel.hidden);
  document.getElementById('usageYes').onclick = () => choose('yes');
  document.getElementById('usageNo').onclick = () => choose('no');
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    apply(e.newValue === 'yes');
    toggle(!e.newValue);
  });
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  toggle(saved !== 'yes' && saved !== 'no');
  apply(saved === 'yes');
})();
