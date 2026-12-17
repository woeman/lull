// LULL shared navigation (Observatory look). One bar on every page: the LULL mark, Home, Stations,
// Learn, Today and Profile, and today's date with the current study streak. On a phone the links
// become a bottom tab bar. The streak counts days with any study recorded on this device, read from
// the stations' learner profile (lull.profile) and from Learn (lull.learn). Nothing is sent anywhere.
(() => {
  'use strict';
  const root = document.documentElement;

  const ICON = 'assets/observatory/icons/';
  const links = [
    ['home', 'Home', 'home.html', 'nav-home'],
    ['stations', 'Stations', 'stations.html', 'nav-stations'],
    ['learn', 'Learn', 'learn.html', 'idioms'],
    ['today', 'Today', 'today.html', 'astronomy'],
    ['profile', 'Profile', 'profile.html', 'nav-profile']
  ];
  const file = location.pathname.split('/').pop() || 'index.html';
  // The stations page keeps the illustrated ship view as an option; the bar belongs to the plain view.
  if (file === 'index.html' && root.dataset.view !== 'plain') return;
  const current = { 'home.html': 'home', 'stations.html': 'stations', 'index.html': 'stations', 'learn.html': 'learn', 'today.html': 'today', 'profile.html': 'profile' }[file] || '';

  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function studyDays() {
    const days = new Set();
    for (const key of ['lull.profile', 'lull.learn']) {
      try { const v = JSON.parse(localStorage.getItem(key) || '{}'); if (Array.isArray(v.days)) v.days.forEach(d => typeof d === 'string' && days.add(d)); } catch {}
    }
    return days;
  }
  // Consecutive days up to today (or up to yesterday, so a streak is not lost before today's study).
  function streak(days = studyDays()) {
    const d = new Date(); let n = 0;
    if (!days.has(iso(d))) d.setDate(d.getDate() - 1);
    while (days.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function build() {
    if (document.querySelector('.obs-nav')) return;
    const nav = document.createElement('nav');
    nav.className = 'obs-nav';
    nav.setAttribute('aria-label', 'LULL');
    const brand = document.createElement('a');
    brand.className = 'obs-brand'; brand.href = 'home.html'; brand.setAttribute('aria-label', 'LULL home');
    brand.innerHTML = '<img src="' + ICON + 'nav-profile.png" alt=""><b>LULL</b>';
    const list = document.createElement('div');
    list.className = 'obs-links';
    for (const [id, label, href, icon] of links) {
      const a = document.createElement('a');
      a.href = href; a.dataset.nav = id;
      a.innerHTML = '<img src="' + ICON + icon + '.png" alt="">' + label;
      if (id === current) a.setAttribute('aria-current', 'page');
      list.append(a);
    }
    const meta = document.createElement('div');
    meta.className = 'obs-meta';
    const n = streak();
    const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    meta.innerHTML = '<span class="obs-date">' + date + (n ? ' ·' : '') + '</span>' +
      (n ? '<span class="obs-streak">' + n + '-day streak</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M10 2.5c.5 3 3.5 4.5 3.5 8a3.5 3.5 0 0 1-7 0c0-1.6.8-2.6 1.6-3.4.2 1.3.9 2 1.6 2.2C9 7.3 9.3 4.6 10 2.5Z"/></svg>' : '');
    nav.append(brand, list, meta);
    if (!document.querySelector('.obs-sky')) { const sky = document.createElement('div'); sky.className = 'obs-sky'; sky.setAttribute('aria-hidden', 'true'); document.body.prepend(sky); }
    document.body.prepend(nav);
    if (file === 'learn.html') document.body.classList.add('obs-learn');
    if (file === 'today.html') document.body.classList.add('obs-today');
    const theme = document.querySelector('meta[name=theme-color]:not([media])') || document.querySelector('meta[name=theme-color]');
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', '#0b1324'));
    if (!theme) { const m = document.createElement('meta'); m.name = 'theme-color'; m.content = '#0b1324'; document.head.append(m); }
  }

  // Profile links to index.html#progress: open the stations' Field journal on its Progress page.
  function openProgress() {
    if (file !== 'index.html' || location.hash !== '#progress') return;
    let tries = 0;
    const t = setInterval(() => {
      const port = document.querySelector('.field-journal-port');
      if (port || ++tries > 60) {
        clearInterval(t);
        if (!port) return;
        port.click();
        setTimeout(() => [...document.querySelectorAll('.field-journal button')].find(b => b.textContent.trim() === 'Progress')?.click(), 50);
      }
    }, 250);
  }

  globalThis.lullObservatory = { streak, studyDays, iso };
  addEventListener('load', openProgress, { once: true });
  // Offline: the stations page registers the same worker itself. Home, Stations, Learn, Today and
  // Profile register it here and hand over the files they loaded, so they open without a connection.
  if (file !== 'index.html' && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
        reg.active?.postMessage({ type: 'cache-loaded', urls: [location.href, ...performance.getEntriesByType('resource').map(e => e.name)] });
      }).catch(() => {});
    }, { once: true });
  }
  if (document.body) build(); else addEventListener('DOMContentLoaded', build, { once: true });
})();
