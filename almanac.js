// Lull Home (home.html): one page with three tabs, each with one job.
//   Today      short things to read. No questions here.  (almanac-today.js)
//   Visualise  the atlas, tonight's sky and deep time, all movable.  (almanac-visualise.js)
//   Remember   a few questions on yesterday's page and a recall sheet.  (almanac-remember.js)
// This file holds what they share: saved choices, theme colours, the sky sums, where you are,
// the canvas loop, and the tabs. Everything stays on this device under lull.* keys.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const A = globalThis.lullAlmanac, X = globalThis.lullTodayExtras || {}, L = globalThis.lullTodayLib;
  const kit = globalThis.lullStationGL;
  const RAD = Math.PI / 180, TAU = Math.PI * 2, DAY = 864e5, J2000 = Date.UTC(2000, 0, 1, 12);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const TODAY = iso();
  const dayNum = Math.floor(new Date(TODAY + 'T12:00:00').getTime() / DAY);
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtTime = d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const fmtDay = d => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const num = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : String(k));
    return n;
  }
  const ext = (href, text, cls) => h('a', { href, target: '_blank', rel: 'noopener', class: cls || null, text });
  const readJSON = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
  const addDays = (day, n) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const dayNumber = day => Math.floor(new Date(day + 'T12:00:00').getTime() / DAY);

  // ---------- Saved choices ----------
  // lull.almanac is the older record (your place, finished walkthroughs). lull.home holds which cards,
  // news topics and market numbers are on, and what was on the page for the last few days.
  const load = (key, blank) => Object.assign(blank, readJSON(key) || {});
  const store = load('lull.almanac', { learned: [], deck: 'capitals', place: null });
  const save = () => { try { localStorage.setItem('lull.almanac', JSON.stringify(store)); } catch {} };
  const home = load('lull.home', { cards: {}, topics: {}, numbers: {}, seen: {} });
  const saveHome = () => { try { localStorage.setItem('lull.home', JSON.stringify(home)); } catch {} };

  // ---------- Theme colours for the canvases ----------
  let pal = {};
  const hex = c => { c = c.trim().replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); const n = parseInt(c, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const rgba = (c, a = 1) => 'rgba(' + c.map(x => Math.round(x * 255)).join(',') + ',' + a + ')';
  function readPalette() {
    const cs = getComputedStyle(document.documentElement), v = n => hex(cs.getPropertyValue(n) || '#888');
    pal = { bg: v('--obs-navy'), card: v('--obs-glass'), ink: v('--obs-ivory'), muted: v('--obs-peri'), text2: v('--obs-text-2'), accent: v('--obs-gold'), accent2: v('--obs-gold-2'),
      teal: v('--obs-teal-2'), line: v('--obs-line-2'), line3: v('--obs-line-3'), good: v('--obs-good'), bad: v('--obs-bad'),
      light: cs.getPropertyValue('--obs-scheme').trim() === 'light', serif: cs.getPropertyValue('--obs-serif'), sans: cs.getPropertyValue('--obs-sans'), mono: cs.getPropertyValue('--obs-mono') };
  }
  readPalette();

  // ---------- Sky mechanics ----------
  const ELEMENTS = {
    Mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    Venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    Earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    Mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    Jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    Saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]
  };
  const PLANET_LOOK = { Mercury: ['rock', [.62, .58, .54]], Venus: ['rock', [.95, .86, .62]], Mars: ['rock', [.86, .45, .28]], Jupiter: ['bands', [.86, .74, .58]], Saturn: ['bands', [.9, .82, .6]] };
  const OBL = 23.43928 * RAD;
  const wrap180 = d => ((d % 360) + 540) % 360 - 180;
  const days = ms => (ms - J2000) / DAY;
  function helio(name, d) {
    const E = ELEMENTS[name], T = d / 36525, el = E.slice(0, 6).map((v, i) => v + E[i + 6] * T);
    const [a, e, I, L, peri, node] = el, M = wrap180(L - peri) * RAD;
    let En = M + e * Math.sin(M); for (let k = 0; k < 8; k++) En -= (En - e * Math.sin(En) - M) / (1 - e * Math.cos(En));
    const w = (peri - node) * RAD, O = node * RAD, i = I * RAD, xp = a * (Math.cos(En) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(En);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
    return [(cw * cO - sw * sO * ci) * xp + (-sw * cO - cw * sO * ci) * yp, (cw * sO + sw * cO * ci) * xp + (-sw * sO + cw * cO * ci) * yp, sw * si * xp + cw * si * yp];
  }
  const toEq = ([x, y, z]) => [x, y * Math.cos(OBL) - z * Math.sin(OBL), y * Math.sin(OBL) + z * Math.cos(OBL)];
  const unitV = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const eclUnit = (lon, lat) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  function moonSun(d) {
    const T = d / 36525, s = x => Math.sin(x * RAD);
    const L = 218.3164477 + 481267.88123421 * T, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T, F = 93.2720950 + 483202.0175233 * T;
    const lon = L + 6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D) + 0.213618 * s(2 * Mp) - 0.185116 * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * Mp) + 0.057066 * s(2 * D - M - Mp) + 0.053322 * s(2 * D + Mp) + 0.045758 * s(2 * D - M) - 0.040923 * s(M - Mp) - 0.034720 * s(D) - 0.030383 * s(M + Mp);
    const lat = 5.128122 * s(F) + 0.280602 * s(Mp + F) + 0.277693 * s(Mp - F) + 0.173237 * s(2 * D - F) + 0.055413 * s(2 * D - Mp + F) + 0.046271 * s(2 * D - Mp - F);
    const L0 = 280.46646 + 36000.76983 * T, C = (1.914602 - 0.004817 * T) * s(M) + 0.019993 * s(2 * M) + 0.000289 * s(3 * M);
    return { moon: ((lon % 360) + 360) % 360, moonLat: lat, sun: (((L0 + C) % 360) + 360) % 360 };
  }
  const elong = d => { const m = moonSun(d); return ((m.moon - m.sun) % 360 + 360) % 360; };
  function nextPhase(d, target) {
    let a = d, ea = (elong(a) - target + 360) % 360;
    for (let i = 0; i < 31 * 4; i++) { const b = a + .25, eb = (elong(b) - target + 360) % 360; if (eb < ea && ea > 300) { let lo = a, hi = b; for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; ((elong(mid) - target + 360) % 360) > 180 ? lo = mid : hi = mid; } return hi; } a = b; ea = eb; }
    return null;
  }
  const PHASES = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  const phaseIndex = psi => { const q = Math.round(psi / 90) % 4; if (Math.abs(psi - Math.round(psi / 90) * 90) <= 12) return q * 2; return Math.floor(psi / 90) * 2 + 1; };
  function bodies(ms) {
    const d = days(ms), ms_ = moonSun(d), earth = helio('Earth', d), out = {};
    out.Sun = unitV(toEq(eclUnit(ms_.sun, 0)));
    out.Moon = unitV(toEq(eclUnit(ms_.moon, ms_.moonLat)));
    for (const n of Object.keys(PLANET_LOOK)) { const p = helio(n, d); out[n] = unitV(toEq([p[0] - earth[0], p[1] - earth[1], p[2] - earth[2]])); }
    return out;
  }
  const lst = (ms, lon) => ((280.46061837 + 360.98564736629 * days(ms) + lon) % 360 + 360) % 360;
  function horizon(v, th, phi) {
    const c = Math.cos(th), s = Math.sin(th), x1 = c * v[0] + s * v[1], y1 = -s * v[0] + c * v[1];
    return [y1, v[2] * Math.cos(phi) - x1 * Math.sin(phi), v[2] * Math.sin(phi) + x1 * Math.cos(phi)];
  }
  const compass = az => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((az % 360) + 360) % 360 / 45) % 8];

  // ---------- Where you are ----------
  const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  function guessPlace() {
    const p = A.places.find(r => r[0] === TZ) || A.places.find(r => TZ.startsWith(r[0].split('/')[0]) && r[0].split('/')[0] === 'Australia') || A.places[0];
    return { name: p[1], country: p[2], lat: p[3], lon: p[4], pop: p[5], capital: p[6], approx: true };
  }
  let place = store.place || guessPlace();
  function sunTimes(date, lat, lon) {
    const start = Date.UTC(date.getFullYear(), 0, 0), doy = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / DAY);
    const g = TAU / 365 * (doy - 1);
    const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const phi = lat * RAD, cosH = (Math.cos(90.833 * RAD) - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
    const base = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const noon = 720 - 4 * lon - eqt, at = m => new Date(base + m * 60000);
    if (cosH > 1 || cosH < -1) return { noon: at(noon), decl, polar: cosH > 1 ? 'night' : 'day' };
    const H = Math.acos(cosH) / RAD;
    return { rise: at(noon - 4 * H), set: at(noon + 4 * H), noon: at(noon), decl, length: 8 * H };
  }

  // ---------- Canvas stages ----------
  const stages = [];
  const dpr = () => Math.min(2, devicePixelRatio || 1);
  function stage(canvas, draw, { gl = false } = {}) {
    const s = { canvas, g: canvas.getContext('2d'), w: 0, h: 0, draw, visible: false, dirty: true, gl: gl && kit ? kit.make() : null };
    new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); s.w = r.width; s.h = r.height; canvas.width = Math.max(1, Math.round(r.width * dpr())); canvas.height = Math.max(1, Math.round(r.height * dpr())); s.dirty = true; }).observe(canvas);
    new IntersectionObserver(es => { for (const e of es) { s.visible = e.isIntersecting; s.dirty = true; } }).observe(canvas);
    stages.push(s);
    return s;
  }
  function paint(s, t) {
    if (!s.w || !s.h) return;
    const g = s.g; g.setTransform(dpr(), 0, 0, dpr(), 0, 0); g.clearRect(0, 0, s.w, s.h);
    s.draw(g, s.w, s.h, t, s);
  }
  function spheres(s, g, w, h, list) {
    if (!s.gl || !list.length) return;
    s.gl.begin(w, h, dpr()); s.gl.spheres(list); s.gl.end(); g.drawImage(s.gl.canvas, 0, 0, w, h);
  }
  const font = (size, which = 'sans', weight = 500) => weight + ' ' + size + 'px ' + (pal[which] || 'sans-serif');
  function ring(g, cx, cy, r, color, width = 1, dash) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }

  // ---------- Header ----------
  const now = new Date();
  $('#alm-date').textContent = now.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
  let chinese = null;
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(now).map(p => [p.type, p.value]));
    const y = +parts.relatedYear || now.getFullYear();
    chinese = { month: parts.month, day: parts.day, animal: A.zodiac[((y - 4) % 12 + 12) % 12], stem: A.stems[((y - 4) % 10 + 10) % 10] };
  } catch {}

  // ---------- Tabs ----------
  const TABS = ['today', 'visualise', 'remember'];
  // Addresses from before the three tabs still land in the right place.
  const OLD = { sky: ['visualise', 'sky'], time: ['visualise', 'time'], place: ['visualise', 'atlas'], words: ['today', 'word'], poem: ['today', 'poem'], idiom: ['today', 'idiom'], ideas: ['today', 'thinker'], languages: ['today', 'languages'], history: ['today', 'otd'], reflection: ['today', 'reflection'] };
  const openers = {}, opened = new Set();
  let tab = '';
  function go(id, detail, { push = true, focus = false } = {}) {
    if (!TABS.includes(id)) return;
    const changed = tab !== id; tab = id;
    for (const t of TABS) {
      document.getElementById(t).hidden = t !== id;
      const b = $('.alm-tabs [data-go=' + t + ']'); b.setAttribute('aria-selected', String(t === id)); b.tabIndex = t === id ? 0 : -1;
      if (t === id && focus) b.focus();
    }
    document.body.dataset.tab = id;
    const first = !opened.has(id); opened.add(id);
    openers[id]?.(detail, first);
    if (changed) scrollTo(0, 0);
    if (push) history.replaceState(null, '', '#' + id);
  }
  function fromHash() {
    const raw = location.hash.slice(1), [head] = raw.split('/');
    if (OLD[raw]) go(OLD[raw][0], OLD[raw][1], { push: false });
    else go(TABS.includes(head) ? head : 'today', null, { push: false });
  }
  document.querySelectorAll('.alm-tabs [data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $('.alm-tabs').addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
    e.preventDefault(); go(TABS[(TABS.indexOf(tab) + step + 3) % 3], null, { focus: true });
  });
  // On a phone, a sideways swipe moves between tabs, except on pictures and rows that move themselves.
  let swipe = null;
  addEventListener('touchstart', e => { swipe = e.touches.length === 1 && !e.target.closest('[data-noswipe],dialog,input,.alm-lens,.obs-nav') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  addEventListener('touchend', e => {
    if (!swipe) return; const t = e.changedTouches[0], dx = t.clientX - swipe[0], dy = t.clientY - swipe[1]; swipe = null;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 2.2 * Math.abs(dy)) return;
    const to = TABS[TABS.indexOf(tab) + (dx < 0 ? 1 : -1)]; if (to) go(to);
  }, { passive: true });

  // ---------- Frame loop: a picture is painted only while it is on screen and has something to show ----------
  addEventListener('lull-theme', () => { readPalette(); stages.forEach(s => (s.dirty = true)); });
  const T0 = performance.now(), ticks = [];
  function frame() {
    const t = (performance.now() - T0) / 1000;
    for (const f of ticks) f(t);
    for (const s of stages) { if (!s.visible || ((reduce || s.still) && !s.dirty)) continue; s.dirty = false; paint(s, t); }
    requestAnimationFrame(frame);
  }

  const seen = home.seen;
  globalThis.lullHome = { $, A, X, L, kit, RAD, TAU, DAY, J2000, clamp, ease, iso, TODAY, YESTERDAY: addDays(TODAY, -1), dayNum, dayNumber, addDays, shuffle, reduce, fmtTime, fmtDay, num, esc, h, ext, readJSON, now, chinese,
    store, save, home, saveHome, seen, pal: () => pal, rgba, font, ring, stage, spheres, dpr, ticks,
    sky: { PLANET_LOOK, wrap180, days, moonSun, elong, nextPhase, PHASES, phaseIndex, bodies, lst, horizon, compass, eclUnit, sunTimes },
    place: () => place, setPlace: p => { place = store.place = p; save(); }, openers, go, tab: () => tab };
  addEventListener('DOMContentLoaded', () => { fromHash(); addEventListener('hashchange', fromHash); requestAnimationFrame(frame); }, { once: true });
})();
