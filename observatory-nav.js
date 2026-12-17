// LULL shared navigation and themes. One bar on every page: the LULL mark, Home, Stations,
// Learn, Today and Profile, today's date with the current study streak, and the theme picker.
// On a phone the links become a bottom tab bar.
//
// Themes: each entry in THEMES names a folder of art (globe.webp, figure.webp, icons/*.png, cut
// from that theme's concept art) and has a block of colour and font variables in observatory.css
// (html[data-lull-theme=<id>]). The choice is saved on this device under lull.look. The streak counts days with any study recorded on this device, read from
// the stations' learner profile (lull.profile) and from Learn (lull.learn). Nothing is sent anywhere.
(() => {
  'use strict';
  const root = document.documentElement;

  const THEMES = [
    { id: 'observatory', name: 'Observatory', note: 'Night navy and burnished gold', art: 'assets/observatory/', color: '#0b1324', swatch: ['#0b1324', '#141f38', '#d4af6a'] },
    { id: 'museum', name: 'Museum & Atlas', note: 'Parchment, sepia engravings and oxblood', art: 'assets/museum/', color: '#f6f1e7', light: true, swatch: ['#f6f1e7', '#241f1b', '#8c3b2b'] },
    { id: 'after-hours', name: 'Museum After Hours', note: 'A moonlit gallery, brass and walnut', art: 'assets/after-hours/', color: '#110e12', backdrop: true, swatch: ['#110e12', '#4a3c33', '#c9a45c'] },
    { id: 'ocean', name: 'Deep Ocean', note: 'Sea-glass teal and bioluminescent light', art: 'assets/ocean/', color: '#03212a', swatch: ['#03212a', '#0c3c49', '#5fd8cf'] },
    { id: 'blueprint', name: 'Blueprint', note: 'Cyanotype blue and white line drawings', art: 'assets/blueprint/', color: '#123c6e', swatch: ['#123c6e', '#5a86b8', '#ffffff'] },
    { id: 'old-atlas', name: 'Old Atlas', note: 'A hand-coloured engraved atlas', art: 'assets/old-atlas/', color: '#efe3c6', light: true, swatch: ['#efe3c6', '#2f2416', '#8a5a24'] }
  ];
  const LOOK = 'lull.look';
  const theme = (() => { let id = ''; try { id = localStorage.getItem(LOOK) || ''; } catch {} return THEMES.find(t => t.id === id) || THEMES[0]; })();
  let active = theme;
  function mark() {
    root.dataset.lullTheme = active.id;
    root.dataset.lullScheme = active.light ? 'light' : 'dark';
    if (active.backdrop) { root.dataset.lullBackdrop = ''; root.style.setProperty('--obs-backdrop', 'url(' + active.art + 'backdrop.webp)'); }
    else { delete root.dataset.lullBackdrop; root.style.removeProperty('--obs-backdrop'); }
  }
  mark();
  const art = path => active.art + path;
  const ICON = 'icons/';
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
  // Pages swap their pictures with data-art="globe.webp" (a path inside the theme's folder).
  // If a theme has no picture of its own (a new station's icon, say), the Observatory one is used,
  // and if that is missing too the picture is hidden.
  const fallback = path => THEMES[0].art + path;
  function applyArt(scope = document) {
    scope.querySelectorAll('[data-art]').forEach(img => {
      const src = art(img.dataset.art);
      if (img.getAttribute('src') === src) return;
      img.hidden = false;
      img.onerror = () => {
        const fb = fallback(img.dataset.art);
        if (img.getAttribute('src') !== fb) img.src = fb; else { img.onerror = null; img.hidden = true; }
      };
      img.src = src;
    });
    if (file === 'index.html') document.querySelectorAll('.tabs button[data-mode]').forEach(b => {
      const id = b.dataset.mode; if (!id) return;
      const path = 'icons/' + (id === 'geography' ? 'nav-stations' : id) + '.png', want = art(path);
      const probe = new Image();
      probe.onload = () => b.style.setProperty('--obs-icon', 'url(' + probe.src + ')');
      probe.onerror = () => { if (probe.src.endsWith(fallback(path))) b.style.setProperty('--obs-icon', 'none'); else probe.src = fallback(path); };
      probe.src = want;
    });
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', active.color));
    document.querySelectorAll('[data-theme-label]').forEach(el => { el.textContent = 'LULL · ' + active.name.toUpperCase(); });
  }
  function setTheme(id) {
    active = THEMES.find(t => t.id === id) || THEMES[0];
    mark();
    try { localStorage.setItem(LOOK, active.id); } catch {}
    applyArt();
    document.querySelectorAll('.obs-theme-menu [data-theme-id]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeId === active.id)));
    dispatchEvent(new CustomEvent('lull-theme', { detail: active }));
  }
  function themePicker() {
    const wrap = document.createElement('div');
    wrap.className = 'obs-theme';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'obs-theme-btn'; btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.title = 'Change the theme';
    btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M10 2.5a7.5 7.5 0 1 0 0 15c1.1 0 1.6-.7 1.6-1.4 0-1.2-1.1-1.4-1.1-2.5 0-.8.6-1.4 1.5-1.4h1.7a3.8 3.8 0 0 0 3.8-3.8C17.5 5.6 14.2 2.5 10 2.5Z"/><circle cx="6.3" cy="9" r="1"/><circle cx="8.6" cy="5.8" r="1"/><circle cx="12.4" cy="6" r="1"/></svg><span>Theme</span>';
    const menu = document.createElement('div');
    menu.className = 'obs-theme-menu'; menu.setAttribute('role', 'menu'); menu.hidden = true;
    for (const t of THEMES) {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.dataset.themeId = t.id;
      b.setAttribute('aria-checked', String(t.id === active.id));
      b.innerHTML = '<span class="sw">' + t.swatch.map(c => '<i style="background:' + c + '"></i>').join('') + '</span><span><b></b><small></small></span>';
      b.querySelector('b').textContent = t.name; b.querySelector('small').textContent = t.note;
      b.onclick = () => { setTheme(t.id); close(); btn.focus(); };
      menu.append(b);
    }
    const open = () => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); menu.querySelector('[aria-checked=true]')?.focus(); };
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.onclick = () => (menu.hidden ? open() : close());
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
    wrap.addEventListener('keydown', e => {
      if (e.key === 'Escape') { close(); btn.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = [...menu.querySelectorAll('button')], i = items.indexOf(document.activeElement);
        if (i >= 0) { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
      }
    });
    wrap.append(btn, menu);
    return wrap;
  }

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
    brand.innerHTML = '<img data-art="' + ICON + 'nav-profile.png" alt=""><b>LULL</b>';
    const list = document.createElement('div');
    list.className = 'obs-links';
    for (const [id, label, href, icon] of links) {
      const a = document.createElement('a');
      a.href = href; a.dataset.nav = id;
      a.innerHTML = '<img data-art="' + ICON + icon + '.png" alt="">' + label;
      if (id === current) a.setAttribute('aria-current', 'page');
      list.append(a);
    }
    const meta = document.createElement('div');
    meta.className = 'obs-meta';
    const n = streak();
    const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    meta.innerHTML = '<span class="obs-date">' + date + (n ? ' ·' : '') + '</span>' +
      (n ? '<span class="obs-streak">' + n + '-day streak</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M10 2.5c.5 3 3.5 4.5 3.5 8a3.5 3.5 0 0 1-7 0c0-1.6.8-2.6 1.6-3.4.2 1.3.9 2 1.6 2.2C9 7.3 9.3 4.6 10 2.5Z"/></svg>' : '');
    meta.append(themePicker());
    nav.append(brand, list, meta);
    if (!document.querySelector('.obs-sky')) { const sky = document.createElement('div'); sky.className = 'obs-sky'; sky.setAttribute('aria-hidden', 'true'); document.body.prepend(sky); }
    document.body.prepend(nav);
    if (file === 'learn.html') document.body.classList.add('obs-learn');
    if (file === 'today.html') document.body.classList.add('obs-today');
    if (!document.querySelector('meta[name=theme-color]')) { const m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); }
    applyArt();
    // The station bar and page pictures can arrive after the bar is built.
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => applyArt(), { once: true });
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

  globalThis.lullObservatory = { streak, studyDays, iso, themes: THEMES, theme: () => active, setTheme, art, applyArt };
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
