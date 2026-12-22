// LULL daily almanac (home.html): the single daily page, in four short parts.
//   I   Today  one interesting thing to read (today's story, or a built-in reading offline), then
//              one word, idiom, quote or poem, philosopher, economist and politics idea, plus the word
//              in eight languages, On this day, the mantra and the reflection behind clear headings.
//   II  Sky    tonight's Moon and naked-eye planets on a live star map for where you are.
//   III Time   where we are in Earth's 4.6 billion years, and today in the Chinese calendar.
//   IV  Place  you on the globe, today's sunrise and sunset, then practice decks and walkthroughs.
// Nothing on Home depends on what you did yesterday. Everything stays on this device under lull.almanac.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const A = globalThis.lullAlmanac, X = globalThis.lullTodayExtras || {}, L = globalThis.lullTodayLib, COURSES = globalThis.lullCourses || [];
  const kit = globalThis.lullStationGL;
  const RAD = Math.PI / 180, TAU = Math.PI * 2, DAY = 864e5, J2000 = Date.UTC(2000, 0, 1, 12);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const TODAY = iso();
  const dayNum = Math.floor(new Date(TODAY + 'T12:00:00').getTime() / DAY);
  const pick = (list, salt = 0) => list && list.length ? list[(dayNum + salt) % list.length] : null;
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

  // ---------- Saved state (preserves any existing fields in lull.almanac) ----------
  const KEY = 'lull.almanac';
  const store = Object.assign({ learned: [], deck: 'capitals', place: null }, readJSON(KEY) || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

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
  const geoEclLon = (name, d) => { const p = helio(name, d), e = helio('Earth', d); return Math.atan2(p[1] - e[1], p[0] - e[0]) / RAD; };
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
  function halo(g, cx, cy, r) {
    const gr = g.createRadialGradient(cx, cy, r * .2, cx, cy, r); gr.addColorStop(0, rgba(pal.accent, pal.light ? .10 : .16)); gr.addColorStop(1, rgba(pal.accent, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  }

  // =====================================================================
  // Header
  // =====================================================================
  const now = new Date();
  $('#alm-date').innerHTML = '';
  $('#alm-date').append(h('span', { class: 'long', text: now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) }), h('span', { class: 'short', text: now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) }));
  let chinese = null;
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(now).map(p => [p.type, p.value]));
    const y = +parts.relatedYear || now.getFullYear();
    chinese = { month: parts.month, day: parts.day, year: y, animal: A.zodiac[((y - 4) % 12 + 12) % 12], stem: A.stems[((y - 4) % 10 + 10) % 10] };
    $('#alm-lunar').innerHTML = '';
    $('#alm-lunar').append(h('b', { text: 'Year of the ' + chinese.animal }), chinese.month + ', day ' + chinese.day);
  } catch {}

  // =====================================================================
  // I · Today: one interesting read, then clear collapsible headings
  // =====================================================================
  const subjects = COURSES.map(c => [c.id, c.name]);
  const subjectName = id => (subjects.find(s => s[0] === id) || [, id])[1];
  function lessonById(id) { for (const c of COURSES) { const l = c.lessons.find(x => x.id === id); if (l) return { c, l }; } return null; }

  // Combine both word lists (almanac elevated words + Today etymology words) so one word shows each day and none are lost.
  const ALL_WORDS = [
    ...(A.words || []).map(w => ({ word: w[0], pos: w[1], means: w[2], origin: w[3], use: w[4] })),
    ...(X.words || []).map(w => ({ word: w.word, pos: '', means: w.note, origin: w.root, use: '' }))
  ];
  const CONCEPTS = (globalThis.lullPoliticsIdeas?.concepts || []).flatMap(([group, rows]) => rows.map(r => [...r, group]));
  const REFLECT_KEY = L?.REFLECT || 'lull.today.reflected';

  let currentDay = null;
  let otdCache = null;

  function makeFold(id, title, preview, body, { open = false } = {}) {
    const d = h('details', { class: 'obs-card alm-fold', id, open: open || null },
      h('summary', null,
        h('span', { class: 'alm-fold-text' },
          h('strong', { text: title }),
          preview ? h('span', { class: 'alm-fold-preview', text: preview }) : null),
        h('span', { class: 'alm-fold-chev', 'aria-hidden': 'true' })),
      h('div', { class: 'alm-fold-body' }, body));
    return d;
  }

  function noteCard(cls, kicker, kids) {
    return h('article', { class: 'obs-card alm-note ' + (cls || '') }, h('span', { class: 'obs-kicker', text: kicker }), kids);
  }

  async function fillOnThisDay(box) {
    if (otdCache) { paintOnThisDay(box, otdCache); return; }
    const mm = String(now.getMonth() + 1).padStart(2, '0'), dd = String(now.getDate()).padStart(2, '0');
    const key = 'lull.today.otd.' + mm + dd;
    let data = null;
    try { data = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
    if (!data) {
      try {
        const r = await fetch('https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/' + mm + '/' + dd);
        if (r.ok) {
          const j = await r.json();
          data = (j.selected || []).slice(0, 12).map(e => ({ year: e.year, text: e.text, page: e.pages?.[0]?.content_urls?.desktop?.page || '' }));
          try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
        }
      } catch {}
    }
    otdCache = data || [];
    paintOnThisDay(box, otdCache);
  }
  function paintOnThisDay(box, data) {
    box.querySelector('.alm-otd-status')?.remove();
    box.querySelector('.alm-otd')?.remove();
    box.querySelector('.alm-otd-src')?.remove();
    if (!data || !data.length) {
      box.append(h('p', { class: 'obs-sub alm-otd-status', text: 'History for this date loads when you are online.' }));
      return;
    }
    const picks = data.slice(0, 3).sort((a, b) => a.year - b.year);
    const ul = h('ul', { class: 'alm-otd' });
    for (const e of picks) ul.append(h('li', null, h('b', { text: String(e.year) }), ' ' + e.text));
    box.append(ul, h('p', { class: 'obs-sub alm-otd-src', text: "From Wikipedia's On this day." }));
  }

  function renderToday(day) {
    currentDay = day;
    const hero = $('#today-hero'), sections = $('#today-sections');
    // Remember which folds the user already opened so an async story update doesn't snap them shut.
    const openFolds = new Set([...sections.querySelectorAll('details[open]')].map(d => d.id));
    const dayIdx = day?.dateISO ? Math.floor(new Date(day.dateISO + 'T12:00:00').getTime() / DAY) : dayNum;
    const pickDay = (list, salt = 0) => list && list.length ? list[(dayIdx + salt) % list.length] : null;
    const fact = pick(A.facts, 6);
    const hasStory = !!(day && day.story && day.story.title);

    // ----- Opening: one interesting thing to read -----
    hero.innerHTML = '';
    if (hasStory) {
      const list = day.editions || [], at = list.findIndex(e => e.id === day.edition);
      const kicker = L?.storyKicker ? L.storyKicker(day) : ("Today's story" + (day.no ? ' · Cedent ' + day.no : ''));
      const top = h('div', { class: 'alm-hero-top' },
        h('span', { class: 'obs-kicker', text: kicker }));
      if (list.length > 1 && at >= 0) {
        const nav = h('div', { class: 'alm-ed-nav' },
          h('button', { type: 'button', 'aria-label': 'Earlier edition', disabled: at <= 0 || null, onclick: () => loadDay(list[at - 1].id), text: '‹' }),
          h('button', { type: 'button', 'aria-label': 'Later edition', disabled: at >= list.length - 1 || null, onclick: () => loadDay(list[at + 1].id), text: '›' }));
        top.append(nav);
      }
      hero.append(top, h('h2', { id: 'today-h', text: day.story.title }));
      if (day.story.summary) hero.append(h('p', { class: 'alm-hero-sum', text: day.story.summary }));
      if (day.story.reason) hero.append(h('p', { class: 'alm-hero-reason', text: day.story.reason }));
      const actions = h('div', { class: 'alm-hero-links' });
      if (day.kind === 'daily' && day.link) {
        actions.append(ext(day.link, 'Read the original' + (day.source ? ' · ' + day.source : ''), 'obs-btn'));
        if (day.hasFrameworks) {
          const lenses = h('button', { type: 'button', class: 'alm-text-link', text: 'All eight lenses' });
          lenses.onclick = () => openLenses(day);
          actions.append(lenses);
        }
      } else if (day.edition && L?.PAPER) {
        actions.append(ext(L.PAPER + '#news/cedent/' + encodeURIComponent(day.edition), 'Read Cedent ' + (day.no || '') + ' ↗', 'obs-btn'));
        if (day.story.id && day.hasFrameworks) actions.append(ext(L.PAPER + '#news/frameworks/' + encodeURIComponent(day.story.id) + '/prism', 'All eight lenses ↗', 'alm-text-link'));
      }
      if (actions.children.length) hero.append(actions);
      if (day.kind === 'daily') hero.append(h('p', { class: 'alm-hero-credit', text: 'Summary written by AI from the linked report.' }));
      if ((day.thread && day.thread.length) || day.story.takeaway) {
        const sub = h('details', { class: 'alm-subfold' }, h('summary', { text: "Follow today's thread" }));
        const body = h('div', { class: 'alm-thread-list' });
        if (day.story.takeaway) body.append(h('blockquote', { class: 'alm-takeaway' }, h('p', { text: day.story.takeaway })));
        for (const st of day.thread || []) {
          const item = L?.find(st.title);
          const href = item ? 'learn.html#library/' + encodeURIComponent(item.id) : st.station ? 'index.html#' + st.station : null;
          const row = h(href ? 'a' : 'div', { class: 'alm-thread-item', href },
            h('span', { class: 'obs-kicker', text: st.subject }),
            h('strong', { text: st.title }),
            st.text ? h('span', { class: 'obs-sub', text: st.text }) : null);
          body.append(row);
        }
        sub.append(body);
        hero.append(sub);
      }
    } else if (fact) {
      hero.append(
        h('div', { class: 'alm-hero-top' }, h('span', { class: 'obs-kicker', text: "Today's reading · " + fact[1] })),
        h('h2', { id: 'today-h', text: fact[0] }),
        h('div', { class: 'alm-hero-links' }, h('a', { class: 'obs-btn', href: 'index.html#' + fact[2], text: 'Explore ' + fact[1] + ' →' })));
    }

    // ----- 1. Word, idiom & quote or poem (each shown once) -----
    const word = pick(ALL_WORDS, 0);
    const idiom = pick(X.idioms, 4);
    const isPoem = dayNum % 2 === 0 && X.poems?.length;
    const poem = isPoem ? X.poems[Math.floor(dayNum / 2) % X.poems.length] : null;
    const quote = !isPoem && X.quotes?.length ? X.quotes[Math.floor(dayNum / 2) % X.quotes.length] : null;

    const wordsGrid = h('div', { class: 'alm-daily' });
    if (word) {
      wordsGrid.append(noteCard('wide alm-word', 'Word of the day', [
        h('h3', null, word.word, word.pos ? h('span', { class: 'pos', text: word.pos }) : null),
        word.means ? h('p', { class: 'means', text: word.means }) : null,
        word.use ? h('p', { class: 'use', text: '“' + word.use + '”' }) : null,
        word.origin ? h('p', { class: 'obs-sub', text: word.origin }) : null
      ]));
    }
    if (idiom) {
      wordsGrid.append(noteCard('', 'Idiom of the day', [
        h('h3', { text: idiom.idiom }),
        h('p', { text: idiom.means }),
        idiom.origin ? h('p', { class: 'obs-sub', text: idiom.origin }) : null
      ]));
    }
    if (poem) {
      const dev = h('details', { class: 'alm-device' }, h('summary', { text: 'What is ' + poem.device.toLowerCase() + '?' }), h('p', { text: poem.explain }));
      wordsGrid.append(noteCard('wide alm-poem', 'Poem of the day · ' + poem.device, [
        h('blockquote', null, poem.lines.map(l => h('p', { text: l }))),
        h('p', { class: 'obs-sub', text: poem.who + ', ' + poem.from }),
        dev,
        poem.spot ? h('p', { class: 'alm-spot', text: poem.spot }) : null
      ]));
    } else if (quote) {
      wordsGrid.append(noteCard('wide alm-poem', 'Quote of the day', [
        h('blockquote', null, h('p', { text: '“' + quote.text + '”' })),
        h('p', { class: 'obs-sub', text: quote.who + (quote.where ? ', ' + quote.where : '') }),
        quote.why ? h('p', { text: quote.why }) : null
      ]));
    }
    const wordsPreview = [word?.word, idiom?.idiom, poem ? 'Poem' : 'Quote'].filter(Boolean).join(' · ');

    // ----- 2. Philosopher, economist & politics idea (each shown once) -----
    const ideasGrid = h('div', { class: 'alm-daily' });
    const philPick = day?.thinkers?.[0];
    const philRow = pick(globalThis.lullPhilosophyThinkers?.thinkers, 3);
    const philName = philPick?.name || philRow?.[0];
    const philItem = L?.find(philName);
    const philBody = philItem?.idea || philRow?.[4] || '';
    const philSub = [philItem?.tag || philRow?.[1], philItem?.era || philRow?.[3]?.replace(/\s*\(.*\)$/, '')].filter(Boolean).join(' · ');
    if (philName) {
      ideasGrid.append(noteCard('', 'Philosopher', [
        h('h3', { text: philItem?.name || philName }),
        philSub ? h('p', { class: 'obs-sub', text: philSub }) : null,
        philBody ? h('p', { text: philBody }) : null,
        philPick?.why ? h('div', { class: 'alm-why' }, h('span', { class: 'obs-kicker', text: 'Why today' }), h('p', { text: philPick.why })) : null,
        h('div', { class: 'alm-card-links' },
          h('a', { class: 'go', href: 'index.html#philosophy', text: 'Open Philosophy →' }),
          philItem ? h('a', { class: 'go muted', href: 'learn.html#library/' + encodeURIComponent(philItem.id), text: "Who's who" }) : null)
      ]));
    }

    const econPick = day?.economist;
    const econRow = pick(globalThis.lullEconomicsThinkers?.thinkers, 11);
    const econName = econPick?.name || econRow?.[0];
    const econItem = L?.find(econName);
    const econBody = econItem?.idea || econRow?.[4] || '';
    const econSub = [econItem?.tag || econRow?.[1], econItem?.era || econRow?.[3]?.replace(/\s*\(.*\)$/, '')].filter(Boolean).join(' · ');
    if (econName) {
      ideasGrid.append(noteCard('', 'Economist', [
        h('h3', { text: econItem?.name || econName }),
        econSub ? h('p', { class: 'obs-sub', text: econSub }) : null,
        econBody ? h('p', { text: econBody }) : null,
        econPick?.why ? h('div', { class: 'alm-why' },
          h('span', { class: 'obs-kicker', text: 'Why today' }),
          h('p', { text: econPick.why }),
          econPick.verdict ? h('p', { class: 'obs-sub', text: econPick.verdict + (econPick.watch ? ' · Watching: ' + econPick.watch : '') }) : null) : null,
        h('div', { class: 'alm-card-links' },
          h('a', { class: 'go', href: 'index.html#economics', text: 'Open Economics →' }),
          econItem ? h('a', { class: 'go muted', href: 'learn.html#library/' + encodeURIComponent(econItem.id), text: "Who's who" }) : null)
      ]));
    }

    const polPick = day?.politics;
    const polRow = pick(CONCEPTS, 5);
    const polName = polPick?.name || polRow?.[0];
    const polItem = L?.find(polName);
    const polBody = polItem?.idea || polRow?.[2] || '';
    const polSub = [polItem?.tag || polRow?.[1], polItem?.era].filter(Boolean).join(' · ');
    if (polName) {
      ideasGrid.append(noteCard('', 'Politics idea', [
        h('h3', { text: polItem?.name || polName }),
        polSub ? h('p', { class: 'obs-sub', text: polSub }) : null,
        polBody ? h('p', { text: polBody }) : null,
        polPick?.why ? h('div', { class: 'alm-why' }, h('span', { class: 'obs-kicker', text: 'Why today' }), h('p', { text: polPick.why })) : null,
        h('div', { class: 'alm-card-links' },
          h('a', { class: 'go', href: 'index.html#politics', text: 'Open Politics →' }),
          polItem ? h('a', { class: 'go muted', href: 'learn.html#library/' + encodeURIComponent(polItem.id), text: "Who's who" }) : null)
      ]));
    }
    const ideasPreview = [philItem?.name || philName, econItem?.name || econName, polItem?.name || polName].filter(Boolean).join(' · ');

    // ----- 3. The word in eight languages -----
    const lw = pickDay(X.langWords, 0), numIdx = dayIdx % 10;
    const langsBody = h('div', { class: 'alm-langs-wrap' });
    if (lw) {
      langsBody.append(h('p', { class: 'alm-lang-head' }, '“', h('b', { text: lw.en }), '”'));
      const grid = h('div', { class: 'alm-lang-grid' });
      for (const lang of X.languages || []) {
        const [w, r] = lw[lang.id] || [];
        if (!w) continue;
        const cardId = L ? 'lw:' + lang.id + ':' + L.norm(lw.en).replace(/ /g, '-') : '';
        const tile = h(cardId ? 'a' : 'div', { class: 'alm-lang-tile', lang: lang.id, href: cardId ? 'learn.html#library/' + encodeURIComponent(cardId) : null },
          h('span', { class: 'alm-lang-name', text: lang.name }),
          h('span', { class: 'alm-lang-word', text: w }),
          r ? h('span', { class: 'alm-lang-rom', text: r }) : null);
        grid.append(tile);
      }
      langsBody.append(grid);
      const numParts = (X.languages || []).map(lang => {
        const entry = X.numbers?.[lang.id]?.[numIdx];
        return entry ? '<span lang="' + lang.id + '">' + esc(entry[0]) + '</span>' + (entry[1] ? ' <i>' + esc(entry[1]) + '</i>' : '') : '';
      }).filter(Boolean).join(' · ');
      if (numParts) langsBody.append(h('p', { class: 'alm-lang-num', html: '<b>Number of the day: ' + (numIdx + 1) + '</b> · ' + numParts }));
      langsBody.append(h('a', { class: 'go', href: 'learn.html#quiz', text: 'Practise languages in Learn →' }));
    }

    // ----- 4. On this day, fun fact (when story is in hero) & art/music pause -----
    const histGrid = h('div', { class: 'alm-daily' });
    const otdCard = noteCard('wide alm-otd-card', 'On this day', [
      h('p', { class: 'obs-sub alm-otd-status', text: 'Looking up this date…' })
    ]);
    histGrid.append(otdCard);
    fillOnThisDay(otdCard);
    if (hasStory && fact) {
      histGrid.append(noteCard('', 'Fun fact', [
        h('h3', { text: fact[0] }),
        h('span', { class: 'alm-tag', text: fact[1] }),
        h('a', { class: 'go', href: 'index.html#' + fact[2], text: 'Open ' + fact[1] + ' →' })
      ]));
    }
    const pause = pickDay(X.pauses, 6);
    if (pause) {
      histGrid.append(noteCard('', 'A pause · ' + pause.kind, [
        h('h3', { text: pause.title }),
        h('p', { class: 'obs-sub', text: pause.who + ', ' + pause.when }),
        h('p', { text: pause.notice }),
        ext('https://en.wikipedia.org/wiki/' + encodeURIComponent(pause.wiki).replace(/%2C/g, ','), pause.kind === 'Music' ? 'About this piece ↗' : 'See the painting ↗', 'go')
      ]));
    }
    const dateShort = now.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
    const histPreview = [dateShort + ' in history', pause ? pause.title : null].filter(Boolean).join(' · ');

    // ----- 5. Mantra, reflection & evening question -----
    const reflectGrid = h('div', { class: 'alm-daily' });
    const mantra = pickDay(X.mantras, 2);
    if (mantra) {
      reflectGrid.append(noteCard('', 'Mantra · ' + mantra.tradition, [
        h('p', { class: 'alm-mantra-text', text: mantra.text }),
        h('p', { class: 'obs-sub', text: mantra.who }),
        h('p', { class: 'alm-evening-return', text: 'Tonight: ' + mantra.evening })
      ]));
    }
    const faith = pickDay(X.faith, 4);
    if (faith) {
      const satBtn = h('button', { type: 'button', class: 'obs-btn alm-sat-btn', text: "I've sat with this" });
      const syncSat = () => {
        let done = false;
        try { done = localStorage.getItem(REFLECT_KEY) === TODAY; } catch {}
        if (done) { satBtn.textContent = 'Ticked for today'; satBtn.disabled = true; }
      };
      satBtn.onclick = () => { try { localStorage.setItem(REFLECT_KEY, TODAY); } catch {} syncSat(); };
      syncSat();
      reflectGrid.append(noteCard('', 'Reflection · ' + faith.tradition, [
        h('blockquote', { class: 'alm-pull' }, h('p', { text: faith.text })),
        h('p', { class: 'obs-sub', text: faith.source }),
        h('p', { class: 'alm-evening-return', text: faith.ask }),
        satBtn
      ]));
    }
    const ev = pickDay(X.evening, 9);
    if (ev) {
      reflectGrid.append(noteCard('', 'Evening question', [
        h('p', { class: 'alm-mantra-text', text: ev })
      ]));
    }
    const reflectPreview = [mantra ? mantra.tradition + ' mantra' : null, faith ? faith.tradition + ' reflection' : null].filter(Boolean).join(' · ');

    sections.replaceChildren(
      makeFold('fold-words', 'Word, idiom & verse', wordsPreview, wordsGrid, { open: openFolds.has('fold-words') }),
      makeFold('fold-ideas', 'Philosopher, economist & politics', ideasPreview, ideasGrid, { open: openFolds.has('fold-ideas') }),
      makeFold('fold-languages', 'Word in eight languages', lw ? '“' + lw.en + '” · 8 languages' : '', langsBody, { open: openFolds.has('fold-languages') }),
      makeFold('fold-history', 'On this day & more', histPreview, histGrid, { open: openFolds.has('fold-history') }),
      makeFold('fold-reflect', 'Mantra & reflection', reflectPreview, reflectGrid, { open: openFolds.has('fold-reflect') })
    );
  }

  const LENS_ORDER = [
    ['spectrum', 'Spectrum'], ['prism', 'Prism'], ['ethos', 'Ethos'], ['signal', 'Signal'],
    ['macro', 'Macro'], ['geopol', 'Geopol'], ['game', 'Game'], ['behav', 'Behav']
  ];
  let lensDay = null, lensAt = 0, lensOpener = null;
  function lensPanel() {
    let back = document.querySelector('.alm-lens-back'), panel = document.querySelector('.alm-lens');
    if (!back) {
      back = h('div', { class: 'alm-lens-back', hidden: true });
      back.addEventListener('click', closeLenses);
      document.body.append(back);
    }
    if (!panel) {
      panel = h('div', { class: 'alm-lens', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'alm-lens-title', hidden: true });
      document.body.append(panel);
    }
    return { back, panel };
  }
  function readingOf(v) { return Array.isArray(v) ? v.join(' ') : (v || ''); }
  function paintLenses() {
    const { panel } = lensPanel();
    const fw = lensDay?.frameworks || {};
    const [id, name] = LENS_ORDER[lensAt];
    const block = fw[id] || {};
    panel.innerHTML = '';
    const close = h('button', { type: 'button', class: 'alm-lens-close', 'aria-label': 'Close', text: '×' });
    close.onclick = closeLenses;
    panel.append(close, h('p', { class: 'obs-kicker', text: 'Lens ' + (lensAt + 1) + ' of 8' }), h('h2', { id: 'alm-lens-title', text: name }));
    if (block.summary) panel.append(h('p', { class: 'alm-lens-sum', text: block.summary }));
    const list = h('div', { class: 'alm-lens-list' });
    for (const [key, text] of Object.entries(block.positions || {})) {
      list.append(h('article', { class: 'alm-lens-pos' }, h('h3', { text: key }), h('p', { text: readingOf(text) })));
    }
    panel.append(list);
    const nav = h('div', { class: 'alm-lens-nav' },
      h('button', { type: 'button', class: 'obs-btn', text: 'Previous', disabled: lensAt <= 0 || null, onclick: () => { lensAt--; paintLenses(); } }),
      h('button', { type: 'button', class: 'obs-btn', text: lensAt >= LENS_ORDER.length - 1 ? 'Done' : 'Next lens', onclick: () => { if (lensAt >= LENS_ORDER.length - 1) closeLenses(); else { lensAt++; paintLenses(); } } }));
    panel.append(nav);
  }
  function openLenses(day) {
    if (!day?.frameworks) return;
    lensDay = day; lensAt = 0; lensOpener = document.activeElement;
    const { back, panel } = lensPanel();
    paintLenses();
    back.hidden = false; panel.hidden = false;
    panel.querySelector('.alm-lens-close')?.focus();
  }
  function closeLenses() {
    const back = document.querySelector('.alm-lens-back'), panel = document.querySelector('.alm-lens');
    if (!panel || panel.hidden) return;
    back.hidden = true; panel.hidden = true; lensDay = null;
    if (lensOpener && lensOpener.isConnected) lensOpener.focus({ preventScroll: true });
    lensOpener = null;
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLenses(); });

  async function loadDay(editionId) {
    const cached = L?.cachedDay(editionId);
    if (!currentDay) renderToday(cached || L?.fallbackDay() || { offline: true });
    if (!L?.buildDay) return;
    try {
      const fresh = await L.buildDay(editionId);
      if (fresh) renderToday(fresh);
    } catch {
      if (cached) renderToday(cached);
    }
  }
  const startEd = location.hash.match(/^#today\/([\w-]+)/);
  loadDay(startEd ? startEd[1] : undefined);

  // =====================================================================
  // II · Sky
  // =====================================================================
  const D = globalThis.lullAstronomyData;
  const eqUnit = (ra, dec) => [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
  const STARS = [];
  if (D) for (let i = 0; i < D.stars.length; i += 5) { if (D.stars[i + 2] > 5.2) continue; STARS.push({ v: eqUnit(D.stars[i], D.stars[i + 1]), mag: D.stars[i + 2], bv: D.stars[i + 3], k: i }); }
  const LINES = D ? Object.entries(D.lines).map(([id, polys]) => [id, polys.map(p => p.map(([ra, dec]) => eqUnit(ra, dec)))]) : [];
  const CONS = D ? Object.entries(D.cons).filter(([, c]) => c[5] === 1).map(([id, c]) => ({ id, name: c[0], v: eqUnit(c[3], c[4]) })) : [];
  const starColor = bv => bv < 0 ? [.75, .85, 1] : bv < .4 ? [.95, .97, 1] : bv < .8 ? [1, .96, .85] : bv < 1.3 ? [1, .85, .65] : [1, .72, .5];
  const tonight = new Date(now); tonight.setHours(21, 0, 0, 0);
  const SKY_SPEED = 90;
  const skySummary = (() => {
    const d = days(now.getTime()), psi = elong(d), idx = phaseIndex(psi), lit = (1 - Math.cos(psi * RAD)) / 2;
    const phi = place.lat * RAD, out = { psi, idx, lit, planets: [] };
    out.nextFull = nextPhase(d, 180); out.nextNew = nextPhase(d, 0);
    for (const name of Object.keys(PLANET_LOOK)) {
      const retro = wrap180(geoEclLon(name, d + 1) - geoEclLon(name, d)) < 0;
      let first = null, at9 = null, best = null;
      for (let m = -120; m <= 9 * 60; m += 20) {
        const ms = tonight.getTime() + m * 60000, b = bodies(ms), th = lst(ms, place.lon) * RAD;
        const sun = horizon(b.Sun, th, phi), p = horizon(b[name], th, phi), alt = Math.asin(p[2]) / RAD, az = Math.atan2(p[0], p[1]) / RAD;
        const dark = Math.asin(sun[2]) / RAD < -8, up = alt > 6 && dark;
        if (m === 0) at9 = { alt, az, up };
        if (up && !first) first = { ms, alt, az };
        if (up && (!best || alt > best.alt)) best = { ms, alt, az };
      }
      const sep = Math.acos(clamp(bodies(tonight.getTime()).Sun.reduce((a, v, i) => a + v * bodies(tonight.getTime())[name][i], 0), -1, 1)) / RAD;
      out.planets.push({ name, retro, first, at9, best, sep });
    }
    return out;
  })();
  {
    const s = skySummary, phase = PHASES[s.idx];
    const visible = s.planets.filter(p => p.first);
    $('#sky-lede').innerHTML = 'From ' + (place.approx ? 'around ' : '') + '<b>' + place.name + '</b>, tonight brings a <b>' + phase.toLowerCase() + '</b>' +
      (visible.length ? ' and ' + (visible.length === 1 ? '<b>' + visible[0].name + '</b>' : visible.slice(0, -1).map(p => '<b>' + p.name + '</b>').join(', ') + ' and <b>' + visible.at(-1).name + '</b>') + ' to look for.' : '. No bright planets are well placed tonight.');
    const mt = $('#moon-text');
    mt.append(h('span', { class: 'obs-kicker', text: 'The Moon tonight' }), h('h3', { text: phase }),
      h('p', { text: Math.round(s.lit * 100) + '% lit · ' + (s.psi < 180 ? 'waxing, growing each night' : 'waning, shrinking each night') }),
      h('p', { class: 'obs-sub', text: 'Full Moon ' + fmtDay(new Date(J2000 + s.nextFull * DAY)) + ' · New Moon ' + fmtDay(new Date(J2000 + s.nextNew * DAY)) }));
    const list = $('#planets');
    for (const p of s.planets) {
      let text, down = false;
      if (p.at9?.up) text = 'Up this evening, ' + Math.round(p.at9.alt) + '° high in the ' + compass(p.at9.az);
      else if (p.first) text = (new Date(p.first.ms).getHours() >= 3 && new Date(p.first.ms).getHours() < 12 ? 'A morning planet: ' : 'Rises into view ') + 'around ' + fmtTime(new Date(p.first.ms)) + ', in the ' + compass(p.first.az);
      else { down = true; text = p.sep < 18 ? 'Lost in the Sun’s glare' : 'Below the horizon tonight'; }
      const col = PLANET_LOOK[p.name][1];
      list.append(h('li', { class: down ? 'down' : null }, h('i', { style: 'background:' + rgba(col) + ';color:' + rgba(col, .6) }), h('div', null, h('b', null, p.name, p.retro ? h('span', { class: 'alm-retro', text: 'Retrograde' }) : null), h('span', { text }))));
    }
    const retro = s.planets.filter(p => p.retro);
    $('#retro-note').innerHTML = retro.length ? '<b>Retrograde</b> means ' + retro.map(p => p.name).join(' and ') + (retro.length > 1 ? ' seem' : ' seems') + ' to drift backwards against the stars this week. Nothing reverses: Earth is overtaking ' + (retro.length > 1 ? 'them' : 'it') + ' on the inside lane, the way a slower car seems to slide back as you pass.' : 'No planet is in retrograde this week: each one is drifting eastward against the stars, as usual.';
  }
  stage($('#v-sky'), (g, w, h, t, s) => {
    const cx = w / 2, cy = h / 2 - 6, R = Math.min(w, h) * .46, phi = place.lat * RAD;
    const ms = tonight.getTime() + (reduce ? 0 : t * SKY_SPEED * 1000), th = lst(ms, place.lon) * RAD;
    const gr = g.createRadialGradient(cx, cy, R * .1, cx, cy, R);
    if (pal.light) { gr.addColorStop(0, '#f1e8d6'); gr.addColorStop(1, '#e3d5bb'); } else { gr.addColorStop(0, '#16244a'); gr.addColorStop(1, '#070d1c'); }
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    const P = v => { const [e, n, z] = horizon(v, th, phi); return z < -.02 ? null : [cx - R * e / (1 + z), cy - R * n / (1 + z), z]; };
    for (const alt of [30, 60]) { const z = Math.sin(alt * RAD), r = R * Math.cos(alt * RAD) / (1 + z); ring(g, cx, cy, r, rgba(pal.muted, .14), 1, [2, 5]); }
    g.lineWidth = 1; g.strokeStyle = pal.light ? rgba(pal.accent, .35) : rgba(pal.teal, .38); g.beginPath();
    for (const [, polys] of LINES) for (const poly of polys) { let prev = null; for (const v of poly) { const p = P(v); if (p && prev) { g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); } prev = p; } }
    g.stroke();
    for (let i = 0; i < STARS.length; i++) {
      const st = STARS[i], p = P(st.v); if (!p) continue;
      const r = Math.max(.45, (5.6 - st.mag) * .5) * (R / 300), tw = reduce ? 1 : .82 + .18 * Math.sin(t * 2.3 + st.k);
      const ext = .55 + .45 * Math.min(1, p[2] * 4);
      g.fillStyle = pal.light ? rgba([.2, .16, .12], Math.min(1, .35 + (5.5 - st.mag) * .18) * ext) : rgba(starColor(st.bv), Math.min(1, (.4 + (5.5 - st.mag) * .2) * tw * ext));
      g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill();
    }
    g.font = font(Math.max(9, R / 32), 'sans', 500); g.textAlign = 'center'; g.fillStyle = rgba(pal.muted, .7);
    for (const c of CONS) { const p = P(c.v); if (p && p[2] > .15) g.fillText(c.name.toUpperCase(), p[0], p[1]); }
    const b = bodies(ms), list = [], labels = [], sunP = (() => { const [e, n, z] = horizon(b.Sun, th, phi); return [cx - R * e / (1 + Math.max(z, -.9)), cy - R * n / (1 + Math.max(z, -.9))]; })();
    for (const name of Object.keys(PLANET_LOOK)) { const p = P(b[name]); if (!p) continue; const [kind, col] = PLANET_LOOK[name]; list.push({ x: p[0], y: p[1], r: R * .024, kind, color: col, light: [0, 0, 1], seed: name.length, glow: 1 }); labels.push([name, p[0], p[1], R * .024]); }
    const mp = P(b.Moon);
    if (mp) {
      const psi = elong(days(ms)), sep = psi <= 180 ? psi : 360 - psi, dx = sunP[0] - mp[0], dy = sunP[1] - mp[1], l = Math.hypot(dx, dy) || 1;
      list.push({ x: mp[0], y: mp[1], r: R * .045, kind: 'moon', color: [1, 1, 1], light: [dx / l * Math.sin(sep * RAD), -dy / l * Math.sin(sep * RAD), -Math.cos(sep * RAD)], seed: 1 });
      labels.push(['Moon', mp[0], mp[1], -R * .045]);
    }
    g.restore();
    spheres(s, g, w, h, list);
    g.font = font(Math.max(11, R / 24), 'sans', 600); g.textAlign = 'left';
    const placed = [];
    for (let [name, x, y, r] of labels) { let ly = y + 4; const lw = g.measureText(name).width; if (r < 0) { x -= lw + 10; r = -r; x -= r; } for (let k = 0; k < 6 && placed.some(([px, py, pw]) => Math.abs(py - ly) < 14 && x + r + 5 < px + pw && px < x + r + 5 + lw); k++) ly += 14; placed.push([x + r + 5, ly, lw]); g.fillStyle = pal.light ? rgba(pal.accent, .95) : rgba(pal.accent2, .95); g.fillText(name, x + r + 5, ly); }
    ring(g, cx, cy, R, rgba(pal.accent, .7), 1.5); ring(g, cx, cy, R + 6, rgba(pal.accent, .25), 1);
    g.font = font(Math.max(11, R / 22), 'serif', 600); g.fillStyle = rgba(pal.accent2, .95); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [lab, x, y] of [['N', 0, -1], ['S', 0, 1], ['E', -1, 0], ['W', 1, 0]]) { g.fillStyle = rgba(pal.bg); g.beginPath(); g.arc(cx + x * (R + 6), cy + y * (R + 6), 11, 0, TAU); g.fill(); g.fillStyle = rgba(pal.accent2); g.fillText(lab, cx + x * (R + 6), cy + y * (R + 6) + 1); }
    g.textBaseline = 'alphabetic';
    $('#c-sky').innerHTML = 'Live · ' + (place.approx ? 'near ' : '') + place.name + ' · <b>' + fmtTime(new Date(ms)) + '</b>' + (reduce ? '' : ' · turning ×' + SKY_SPEED);
  }, { gl: true });
  const moonStage = stage($('#v-moon'), (g, w, h, t, s) => {
    const psi = skySummary.psi, sep = psi <= 180 ? psi : 360 - psi, side = (psi < 180 ? 1 : -1) * (place.lat < 0 ? -1 : 1);
    halo(g, w / 2, h / 2, w * .5);
    spheres(s, g, w, h, [{ x: w / 2, y: h / 2, r: w * .4, kind: 'moon', color: [1, 1, 1], light: [side * Math.sin(sep * RAD), 0, -Math.cos(sep * RAD)], seed: 1 }]);
  }, { gl: true });
  moonStage.still = true;

  // =====================================================================
  // III · Time
  // =====================================================================
  const { EONS, PERIODS, EXTINCTIONS } = A.time, AGE = 4567;
  const colourAt = ma => { if (ma < 538.8) { const p = PERIODS.find(p => ma <= p[1] && ma >= p[2]); if (p) return p[3]; } return (EONS.find(e => ma <= e[1] && ma >= e[2]) || EONS[0])[3]; };
  const nameAt = ma => ma < 538.8 ? (PERIODS.find(p => ma <= p[1] && ma >= p[2]) || PERIODS.at(-1))[0] : (EONS.find(e => ma <= e[1] && ma >= e[2]) || EONS[0])[0];
  {
    $('#time-lede').innerHTML = 'Earth is about <b>4.57 billion years</b> old. Squeeze all of it into one day and our species, <i>Homo sapiens</i>, arrives about <b>six seconds before midnight</b>. Written history fills the last tenth of a second.';
    const here = $('#time-here');
    for (const [k, v] of [['Eon', 'Phanerozoic'], ['Era', 'Cenozoic'], ['Period', 'Quaternary'], ['Epoch', 'Holocene'], ['Age', 'Meghalayan']]) here.append(h('span', null, k + ' ', h('b', { text: v })));
    const cards = $('#time-cards');
    const stop = pick(PERIODS, 2), from = stop[1], to = stop[2];
    cards.append(h('article', { class: 'obs-card' }, h('span', { class: 'obs-kicker', text: 'Today’s stop in deep time' }), h('h3', null, h('span', { class: 'alm-swatch', style: 'background:' + rgba(stop[3]) }), stop[0]),
      h('p', { class: 'obs-sub', text: num.format(from) + ' to ' + num.format(to) + ' million years ago' }), h('p', { text: stop[4] }), h('a', { class: 'go', href: 'index.html#geology', style: 'display:block;margin-top:10px;font-size:13px;color:var(--obs-gold-2)', text: 'Open Geology →' })));
    if (chinese) {
      const sunLon = moonSun(days(now.getTime())).sun, terms = A.solarTerms;
      const cur = [...terms].sort((a, b) => ((sunLon - a[0] + 360) % 360) - ((sunLon - b[0] + 360) % 360))[0];
      const nxt = terms[(terms.indexOf(cur) + 1) % terms.length];
      let nd = days(now.getTime()); for (let i = 0; i < 20; i++) { if (((moonSun(nd).sun - nxt[0] + 540) % 360 - 180) >= 0) break; nd += 1; }
      const nextDate = new Date(J2000 + nd * DAY);
      cards.append(h('article', { class: 'obs-card' }, h('span', { class: 'obs-kicker', text: 'The Chinese calendar' }), h('h3', { text: chinese.month + ', day ' + chinese.day }),
        h('p', { text: 'Year of the ' + chinese.animal + ' (' + chinese.stem[0] + ' ' + chinese.stem[1] + '). The lunar month begins at each new Moon, so this calendar and the Sky page keep the same beat.' }),
        h('p', { class: 'obs-sub', text: 'Solar term: ' + cur[1] + ', “' + cur[2] + '”. Next, ' + nxt[1] + ' (“' + nxt[2] + '”) around ' + fmtDay(nextDate) + '.' })));
    }
  }
  stage($('#v-time'), (g, w, h, t) => {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .45, turns = 3.2, rot = -Math.PI / 2 + (reduce ? 0 : t * .015);
    const at = s => { const a = rot + s * turns * TAU, r = R * (.1 + .86 * s); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    halo(g, cx, cy, R * 1.05);
    g.lineCap = 'round';
    const N = 900;
    for (let i = 0; i < N; i++) {
      const s0 = i / N, s1 = (i + 1.4) / N, ma = AGE * (1 - (s0 + s1) / 2), [x0, y0] = at(s0), [x1, y1] = at(Math.min(1, s1));
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = rgba(colourAt(ma), pal.light ? .85 : .9); g.lineWidth = 3 + 15 * s0 * s0; g.stroke();
    }
    for (const ma of EXTINCTIONS) { const s = 1 - ma / AGE, [x, y] = at(s), [xo, yo] = at(s + .0001), nx = -(yo - y), ny = xo - x, l = Math.hypot(nx, ny) || 1, wd = (3 + 15 * s * s) / 2 + 4; g.beginPath(); g.moveTo(x - nx / l * wd, y - ny / l * wd); g.lineTo(x + nx / l * wd, y + ny / l * wd); g.strokeStyle = rgba(pal.bg, .9); g.lineWidth = 2; g.stroke(); }
    g.font = font(Math.max(11, R / 24), 'serif', 500); g.textAlign = 'center'; g.fillStyle = rgba(pal.ink, .85);
    for (const e of EONS) { const s = 1 - (e[1] + e[2]) / 2 / AGE, a = rot + s * turns * TAU, r = R * (.1 + .86 * s) - (3 + 15 * s * s) / 2 - 12; g.fillText(e[0], cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    const cyc = reduce ? 1 : ((t / 14) % 1.25), sT = ease(Math.min(1, cyc)), [tx, ty] = at(sT), ma = AGE * (1 - sT);
    const gl = g.createRadialGradient(tx, ty, 0, tx, ty, 22); gl.addColorStop(0, rgba(pal.accent2, .95)); gl.addColorStop(1, rgba(pal.accent2, 0)); g.fillStyle = gl; g.beginPath(); g.arc(tx, ty, 22, 0, TAU); g.fill();
    const [hx, hy] = at(1), pulse = reduce ? .5 : (t * .8) % 1;
    ring(g, hx, hy, 10 + pulse * 18, rgba(pal.accent2, .8 * (1 - pulse)), 2); g.beginPath(); g.arc(hx, hy, 7, 0, TAU); g.fillStyle = rgba(pal.accent2); g.fill(); ring(g, hx, hy, 7, rgba(pal.bg), 2);
    g.font = font(Math.max(12, R / 20), 'sans', 700); g.textAlign = 'left'; g.fillStyle = rgba(pal.accent2);
    const lx = hx + 16 < w - 90 ? hx + 16 : hx - 110; g.fillText('You are here', lx, hy - 12);
    g.font = font(Math.max(10, R / 26), 'mono', 500); g.fillStyle = rgba(pal.muted); g.fillText('Holocene · now', lx, hy + 6);
    if (sT < .985) {
      const l1 = (ma >= 1 ? num.format(ma) + ' million years ago' : 'Today'), l2 = nameAt(ma);
      g.font = font(Math.max(11, R / 24), 'sans', 600); const tw = Math.max(g.measureText(l1).width, g.measureText(l2).width) + 18;
      const bx = clamp(tx + 18, 4, w - tw - 4), by = clamp(ty - 40, 4, h - 44);
      g.fillStyle = rgba(pal.card, .92); g.strokeStyle = rgba(pal.accent, .6); g.beginPath(); g.roundRect ? g.roundRect(bx, by, tw, 38, 8) : g.rect(bx, by, tw, 38); g.fill(); g.stroke();
      g.textAlign = 'left'; g.fillStyle = rgba(pal.ink); g.fillText(l1, bx + 9, by + 16); g.fillStyle = rgba(pal.accent2); g.font = font(Math.max(10, R / 28), 'sans', 700); g.fillText(l2.toUpperCase(), bx + 9, by + 31);
    }
    $('#c-time').innerHTML = 'Ma = million years ago · gaps mark the <b>five mass extinctions</b>';
  });

  // =====================================================================
  // IV · Place: the globe, the Sun today, and practice
  // =====================================================================
  const LAND = (globalThis.lullGeologyData?.land || []).map(poly => { const out = []; for (let i = 0; i < poly.length; i += 2) out.push(eclUnit(poly[i], poly[i + 1])); return out; });
  const globe = { lon: place.lon + 140, lat: place.lat * .5, from: null, to: null, t0: 0, dur: 1, target: null };
  function flyTo(lon, lat, dur = 2.2) { globe.from = [globe.lon, globe.lat]; const dl = wrap180(lon - globe.lon); globe.to = [globe.lon + dl, lat]; globe.t0 = performance.now() / 1000; globe.dur = reduce ? 0.001 : dur; }
  function fillPlace() {
    const ns = place.lat < 0 ? 'S' : 'N', ew = place.lon < 0 ? 'W' : 'E';
    $('#place-h').textContent = place.approx ? 'Around ' + place.name : place.name;
    $('#place-coords').textContent = Math.abs(place.lat).toFixed(2) + '° ' + ns + ' · ' + Math.abs(place.lon).toFixed(2) + '° ' + ew + (place.country ? ' · ' + place.country : '');
    const st = sunTimes(now, place.lat, place.lon), y = new Date(now); y.setDate(y.getDate() - 1); const sy = sunTimes(y, place.lat, place.lon);
    const sun = $('#place-sun'); sun.innerHTML = '';
    const cell = (k, v, sub) => sun.append(h('div', null, h('small', { text: k }), h('b', { text: v }), sub ? h('span', { text: sub }) : null));
    if (st.rise) {
      const delta = Math.round(st.length - sy.length), hrs = Math.floor(st.length / 60), mins = Math.round(st.length % 60);
      cell('Sunrise', fmtTime(st.rise)); cell('Sunset', fmtTime(st.set)); cell('Daylight', hrs + 'h ' + mins + 'm', delta === 0 ? 'Same as yesterday' : (delta > 0 ? '+' : '−') + Math.abs(delta) + ' min on yesterday'); cell('Solar noon', fmtTime(st.noon));
    } else cell('The Sun', st.polar === 'day' ? 'Up all day' : 'Down all day', 'Polar ' + st.polar);
    const stats = $('#place-stats'); stats.innerHTML = '';
    const li = html => stats.append(h('li', { html }));
    const noonAlt = 90 - Math.abs(place.lat - st.decl / RAD);
    li('The ground here is spinning east at <b>' + num.format(1674.4 * Math.cos(place.lat * RAD)) + ' km/h</b>');
    li('<b>' + num.format(Math.abs(place.lat) * 111.2) + ' km</b> ' + (place.lat < 0 ? 'south' : 'north') + ' of the equator');
    li('At noon the Sun stands <b>' + Math.round(noonAlt) + '°</b> above the horizon');
    const m = now.getMonth(), south = place.lat < 0, seasons = ['winter', 'spring', 'summer', 'autumn'], si = Math.floor(((m + 1) % 12) / 3), season = seasons[south ? (si + 2) % 4 : si];
    const sol = new Date(now.getFullYear(), m < 6 || (m === 5 && now.getDate() <= 21) ? 5 : 11, 21), toSol = Math.round((sol - new Date(TODAY + 'T00:00')) / DAY);
    li('It is <b>' + season + '</b>' + (toSol >= 0 && toSol < 40 ? '; the ' + ((sol.getMonth() === 11) === south ? 'longest' : 'shortest') + ' day is in <b>' + toSol + ' day' + (toSol === 1 ? '' : 's') + '</b>' : ''));
    if (place.pop) li(place.country + ': about <b>' + (place.pop >= 100 ? num.format(place.pop) : place.pop) + ' million</b> people; capital <b>' + place.capital + '</b>');
    $('#locate-note').textContent = place.approx ? 'For now, guessed from your time zone.' : 'Using your location. It stays on this device.';
  }
  fillPlace();
  flyTo(place.lon, place.lat, 3.5);
  $('#locate').addEventListener('click', () => {
    const note = $('#locate-note');
    if (!navigator.geolocation) { note.textContent = 'This browser can’t share a location.'; return; }
    note.textContent = 'Asking your browser…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: lat, longitude: lon } = pos.coords;
      const near = A.places.map(p => [p, Math.hypot(p[3] - lat, (p[4] - lon) * Math.cos(lat * RAD))]).sort((a, b) => a[1] - b[1])[0];
      const close = near && near[1] < 1.5;
      place = { name: close ? near[0][1] : 'Your location', country: close ? near[0][2] : '', lat: +lat.toFixed(3), lon: +lon.toFixed(3), pop: close ? near[0][5] : null, capital: close ? near[0][6] : '', approx: false };
      store.place = place; save(); fillPlace(); flyTo(place.lon, place.lat);
    }, () => { note.textContent = 'No location shared, so the time-zone guess stays.'; }, { maximumAge: 36e5, timeout: 15000 });
  });
  const MASK_W = 1024, MASK_H = 512, mask = (() => {
    const c = document.createElement('canvas'); c.width = MASK_W; c.height = MASK_H; const m = c.getContext('2d');
    m.fillStyle = '#fff'; m.beginPath();
    for (const poly of globalThis.lullGeologyData?.land || []) { for (let i = 0; i < poly.length; i += 2) { const x = (poly[i] + 180) / 360 * MASK_W, y = (90 - poly[i + 1]) / 180 * MASK_H; i ? m.lineTo(x, y) : m.moveTo(x, y); } m.closePath(); }
    m.fill('evenodd');
    const d = m.getImageData(0, 0, MASK_W, MASK_H).data, out = new Uint8Array(MASK_W * MASK_H); for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3]; return out;
  })();
  const surf = document.createElement('canvas'), surfG = surf.getContext('2d'); let surfKey = '', surfImg = null;
  function paintSurface(size, lon0, lat0, sun) {
    if (surf.width !== size) { surf.width = surf.height = size; surfImg = surfG.createImageData(size, size); }
    const data = surfImg.data, cl = Math.cos(lon0), sl = Math.sin(lon0), ca = Math.cos(lat0), sa = Math.sin(lat0);
    const ocean = pal.light ? [[.88, .84, .74], [.70, .64, .52]] : [[.24, .42, .64], [.07, .15, .3]];
    const land = pal.light ? [.62, .55, .42] : [.46, .63, .52], dark = pal.light ? [.25, .18, .09] : [.01, .02, .06], nightA = pal.light ? .52 : .8;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const r = (i + .5) / size * 2 - 1, u = 1 - (j + .5) / size * 2, rr = r * r + u * u, o = (j * size + i) * 4;
      if (rr > 1) { data[o + 3] = 0; continue; }
      const d = Math.sqrt(1 - rr), x1 = d * ca - u * sa, z = d * sa + u * ca, x = x1 * cl - r * sl, y = x1 * sl + r * cl;
      const lon = Math.atan2(y, x), lat = Math.asin(clamp(z, -1, 1));
      const mx = Math.min(MASK_W - 1, ((lon / TAU + .5) * MASK_W) | 0), my = Math.min(MASK_H - 1, ((.5 - lat / Math.PI) * MASK_H) | 0), lf = mask[my * MASK_W + mx] / 255;
      const shade = .72 + .28 * d, k = 1 - d;
      let cr = (ocean[0][0] * (1 - k) + ocean[1][0] * k) * (1 - lf) + land[0] * shade * lf;
      let cg = (ocean[0][1] * (1 - k) + ocean[1][1] * k) * (1 - lf) + land[1] * shade * lf;
      let cb = (ocean[0][2] * (1 - k) + ocean[1][2] * k) * (1 - lf) + land[2] * shade * lf;
      const dot = x * sun[0] + y * sun[1] + z * sun[2], n = nightA * clamp((.06 - dot) / .16, 0, 1);
      cr = cr * (1 - n) + dark[0] * n; cg = cg * (1 - n) + dark[1] * n; cb = cb * (1 - n) + dark[2] * n;
      const edge = clamp((1 - Math.sqrt(rr)) * size * .5, 0, 1);
      data[o] = cr * 255; data[o + 1] = cg * 255; data[o + 2] = cb * 255; data[o + 3] = 255 * edge;
    }
    surfG.putImageData(surfImg, 0, 0);
  }
  stage($('#v-globe'), (g, w, h, t) => {
    const cx = w / 2, cy = h / 2 - 4, R = Math.min(w, h) * .42, nowS = performance.now() / 1000;
    if (globe.to) { const k = ease((nowS - globe.t0) / globe.dur); globe.lon = globe.from[0] + (globe.to[0] - globe.from[0]) * k; globe.lat = globe.from[1] + (globe.to[1] - globe.from[1]) * k; if (k >= 1) globe.to = null; }
    const lon0 = globe.lon * RAD, lat0 = globe.lat * RAD;
    const cl = Math.cos(lon0), sl = Math.sin(lon0), ca = Math.cos(lat0), sa = Math.sin(lat0);
    const proj = v => { const x1 = v[0] * cl + v[1] * sl, y1 = -v[0] * sl + v[1] * cl, d = x1 * ca + v[2] * sa, up = -x1 * sa + v[2] * ca; return [y1, up, d]; };
    const scr = ([r, u]) => [cx + R * r, cy - R * u];
    halo(g, cx, cy, R * 1.35);
    const b = bodies(Date.now()), gmst = lst(Date.now(), 0), sv = b.Sun, sun = eclUnit(Math.atan2(sv[1], sv[0]) / RAD - gmst, Math.asin(sv[2]) / RAD);
    const size = Math.min(560, Math.round(R * 2 * dpr())), key = [size, lon0.toFixed(4), lat0.toFixed(4), sun.map(v => v.toFixed(3)), pal.light].join();
    if (key !== surfKey) { surfKey = key; paintSurface(size, lon0, lat0, sun); }
    g.imageSmoothingEnabled = true; g.drawImage(surf, cx - R, cy - R, R * 2, R * 2);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    const line = pts => { let pen = false; for (const v of pts) { const p = proj(v); if (p[2] > 0) { const [x, y] = scr(p); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; } };
    g.strokeStyle = rgba(pal.light ? pal.accent : pal.muted, pal.light ? .25 : .2); g.lineWidth = 1; g.beginPath();
    for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push(eclUnit(lo, la)); line(pts); }
    for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 4) pts.push(eclUnit(lo, la)); line(pts); }
    g.stroke();
    g.beginPath(); for (const poly of LAND) line(poly.concat([poly[0]]));
    g.strokeStyle = pal.light ? 'rgba(90,66,32,.6)' : 'rgba(200,232,214,.45)'; g.lineWidth = .7; g.stroke();
    const home = eclUnit(place.lon, place.lat), pin = (v, label, main) => {
      const p = proj(v); if (p[2] <= 0) return; const [x, y] = scr(p), pulse = reduce ? .5 : (t * .7) % 1;
      if (main) ring(g, x, y, 6 + pulse * 16, rgba(pal.accent2, .9 * (1 - pulse)), 2);
      g.beginPath(); g.arc(x, y, main ? 5.5 : 4.5, 0, TAU); g.fillStyle = rgba(main ? pal.accent2 : pal.bad); g.fill(); ring(g, x, y, main ? 5.5 : 4.5, rgba(pal.bg), 1.5);
      g.font = font(Math.max(11, R / 20), 'sans', 700); g.textAlign = 'left'; const tw = g.measureText(label).width;
      g.fillStyle = rgba(pal.bg, .85); g.beginPath(); g.roundRect ? g.roundRect(x + 9, y - 10, tw + 12, 20, 6) : g.rect(x + 9, y - 10, tw + 12, 20); g.fill();
      g.fillStyle = rgba(main ? pal.accent2 : pal.ink); g.fillText(label, x + 15, y + 4);
    };
    if (globe.target) {
      const to = eclUnit(globe.target.lon, globe.target.lat), om = Math.acos(clamp(home[0] * to[0] + home[1] * to[1] + home[2] * to[2], -1, 1));
      g.setLineDash([4, 5]); g.strokeStyle = rgba(pal.accent2, .85); g.lineWidth = 1.6; g.beginPath(); let pen = false;
      for (let k = 0; k <= 64; k++) { const f = k / 64, s0 = Math.sin((1 - f) * om) / Math.sin(om || 1), s1 = Math.sin(f * om) / Math.sin(om || 1), v = om < 1e-4 ? home : home.map((x, i) => x * s0 + to[i] * s1), p = proj(v); if (p[2] > 0) { const [x, y] = scr(p); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
      g.stroke(); g.setLineDash([]);
      pin(to, globe.target.label, false);
    }
    pin(home, place.approx ? place.name : 'You', true);
    g.restore();
    const rim = g.createRadialGradient(cx, cy, R * .85, cx, cy, R * 1.08); rim.addColorStop(0, rgba(pal.teal, 0)); rim.addColorStop(.8, rgba(pal.light ? pal.accent : pal.teal, pal.light ? .18 : .35)); rim.addColorStop(1, rgba(pal.teal, 0));
    g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, R * 1.08, 0, TAU); g.fill();
    ring(g, cx, cy, R, rgba(pal.accent, .55), 1);
    const nightHere = home[0] * sun[0] + home[1] * sun[1] + home[2] * sun[2] < -.01;
    $('#c-globe').innerHTML = globe.target ? '<b>' + globe.target.label + '</b> · ' + num.format(globe.target.km) + ' km from you' : 'Live · <b>' + (nightHere ? 'night' : 'day') + '</b> where you are now';
  });

  // ---------- Practice: something you know ----------
  const deckList = () => {
    const out = Object.entries(A.decks).map(([id, d]) => ({ id, name: d.name, note: d.note, cards: d.cards, kind: id }));
    for (const wk of A.walkthroughs) if (store.learned.includes(wk.id)) out.push({ id: 'walk:' + wk.id, name: wk.deck || wk.title.replace(/^How an? /, '').replace(/^./, c => c.toUpperCase()), note: 'From a walkthrough you finished.', cards: wk.cards, kind: 'plain', learned: true });
    const learn = readJSON('lull.learn');
    const bySubject = {};
    for (const [id, r] of Object.entries(learn?.lessons || {})) if (r?.done) { const f = lessonById(id); if (f) (bySubject[f.c.id] ||= []).push(...(f.l.check || []).map(q => [q[0], q[1], q[2]])); }
    for (const [sid, cards] of Object.entries(bySubject)) if (cards.length >= 3) out.push({ id: 'learn:' + sid, name: subjectName(sid) + ' lessons', note: 'Questions from lessons you finished.', cards, kind: 'plain', learned: true });
    return out;
  };
  let quiz = null;
  function drawDecks(fresh) {
    const box = $('#decks'); box.innerHTML = '';
    const decks = deckList(); if (!decks.find(d => d.id === store.deck)) store.deck = decks[0].id;
    for (const d of decks) box.append(h('button', { type: 'button', 'aria-pressed': String(d.id === store.deck), class: d.id === fresh ? 'new' : null, text: (d.learned ? '✓ ' : '') + d.name, onclick: () => { store.deck = d.id; save(); drawDecks(); startQuiz(); } }));
  }
  function startQuiz() {
    const deck = deckList().find(d => d.id === store.deck);
    quiz = { deck, cards: shuffle(deck.cards).slice(0, 5), i: 0, marks: [] };
    if (deck.kind !== 'capitals') { globe.target = null; flyTo(place.lon, place.lat, 1.4); }
    drawQuestion();
  }
  function drawQuestion() {
    const box = $('#quiz'); box.innerHTML = '';
    const { deck, cards, i, marks } = quiz;
    const pips = h('div', { class: 'alm-pips' }, cards.map((_, k) => h('i', { class: k < marks.length ? (marks[k] ? 'ok' : 'no') : k === i ? 'now' : null })));
    if (i >= cards.length) {
      const got = marks.filter(Boolean).length;
      box.append(h('p', { class: 'alm-q' }, h('small', { text: deck.name }), got === cards.length ? 'All ' + got + ' right. Solid ground.' : got + ' of ' + cards.length + ' right.'),
        h('div', { class: 'alm-qfoot' }, pips, h('button', { type: 'button', class: 'obs-btn solid', text: 'Another five', onclick: startQuiz })));
      return;
    }
    const [prompt, right, wrong, lon, lat] = cards[i];
    const q = deck.kind === 'capitals' ? 'What is the capital of ' + prompt + '?' : deck.kind === 'elements' ? 'Which element has the symbol ' + prompt + '?' : prompt;
    if (deck.kind === 'capitals' && lon != null && quizLive) {
      const home = eclUnit(place.lon, place.lat), to = eclUnit(lon, lat), km = Math.acos(clamp(home.reduce((a, v, k) => a + v * to[k], 0), -1, 1)) * 6371;
      globe.target = { lon, lat, label: prompt, km }; flyTo(lon, lat, 1.6);
    }
    const opts = h('div', { class: 'alm-opts' });
    const foot = h('div', { class: 'alm-qfoot' }, pips, h('span', { text: 'Question ' + (i + 1) + ' of ' + cards.length }));
    for (const o of shuffle([right, ...wrong.slice(0, 3)])) opts.append(h('button', { type: 'button', text: o, onclick: e => {
      const ok = o === right; marks.push(ok);
      opts.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === right) b.classList.add('right'); });
      if (!ok) e.currentTarget.classList.add('wrong');
      foot.lastChild.replaceWith(h('button', { type: 'button', class: 'obs-btn solid', text: quiz.i + 1 < cards.length ? 'Next' : 'See score', onclick: () => { quiz.i++; drawQuestion(); } }));
      foot.firstChild.replaceWith(h('div', { class: 'alm-pips' }, cards.map((_, k) => h('i', { class: k < marks.length ? (marks[k] ? 'ok' : 'no') : null }))));
      foot.lastChild.focus();
    } }));
    box.append(h('p', { class: 'alm-q' }, h('small', { text: deck.name + (deck.note ? ' · ' + deck.note : '') }), q), opts, foot);
  }
  let quizLive = false;
  $('#known').addEventListener('pointerdown', () => { if (!quizLive) { quizLive = true; if (quiz && quiz.deck.kind === 'capitals' && quiz.i < quiz.cards.length) { const c = quiz.cards[quiz.i]; const home = eclUnit(place.lon, place.lat), to = eclUnit(c[3], c[4]); globe.target = { lon: c[3], lat: c[4], label: c[0], km: Math.acos(clamp(home.reduce((a, v, k) => a + v * to[k], 0), -1, 1)) * 6371 }; flyTo(c[3], c[4], 1.6); } } }, { capture: true });
  drawDecks(); startQuiz();

  // ---------- Practice: something new (visual walkthrough) ----------
  const walkOrder = A.walkthroughs.map((_, k) => A.walkthroughs[(dayNum + k) % A.walkthroughs.length]);
  let walk = walkOrder.find(w => !store.learned.includes(w.id)) || walkOrder[0], walkStage = null;
  const wstate = { step: 0, t0: 0 };
  $('#walk-other')?.addEventListener('click', () => {
    const rest = walkOrder.filter(w => w !== walk), fresh = rest.filter(w => !store.learned.includes(w.id));
    const from = walkOrder.indexOf(walk), next = list => list.find(w => walkOrder.indexOf(w) > from) || list[0];
    walk = next(fresh.length ? fresh : rest) || walk; wstate.step = 0; $('#new .alm-learned')?.remove(); drawWalk();
  });
  function drawWalk() {
    $('#walk-title').textContent = walk.title; wstate.t0 = performance.now() / 1000; if (walkStage) walkStage.dirty = true;
    const [head, text] = walk.steps[wstate.step], last = wstate.step === walk.steps.length - 1;
    $('#walk-step').textContent = (wstate.step + 1) + '. ' + head; $('#walk-text').textContent = text;
    $('#walk-dots').innerHTML = ''; walk.steps.forEach((_, k) => $('#walk-dots').append(h('i', { class: k <= wstate.step ? 'on' : null })));
    $('#walk-prev').disabled = wstate.step === 0;
    const next = $('#walk-next'), learned = store.learned.includes(walk.id);
    next.textContent = last ? (learned ? 'In your decks ✓' : 'I’ve got it: add to my decks') : 'Next';
    next.disabled = last && learned;
  }
  $('#walk-prev').addEventListener('click', () => { wstate.step = Math.max(0, wstate.step - 1); drawWalk(); });
  $('#walk-next').addEventListener('click', () => {
    if (wstate.step < walk.steps.length - 1) { wstate.step++; drawWalk(); return; }
    if (!store.learned.includes(walk.id)) { store.learned.push(walk.id); save(); drawDecks('walk:' + walk.id); drawWalk();
      const p = $('#new'); p.querySelector('.alm-learned')?.remove(); p.append(h('p', { class: 'alm-learned', html: 'Added. It now sits in <b>Something you know</b>. Go deeper: <a href="' + walk.station + '">' + walk.stationName + ' →</a>' })); }
  });
  drawWalk();
  const MASSES = [[.62, [.5, .85, 1], 'light'], [1, [1, .82, .45], 'middle'], [1.4, [.95, .5, .45], 'heavy']];
  walkStage = stage($('#v-walk'), (g, w, h, t) => {
    if (walk.draw) return walk.draw(g, w, h, t, { step: wstate.step, st: reduce ? 99 : performance.now() / 1000 - wstate.t0, pal, rgba, font, reduce });
    const step = wstate.step, y0 = h * .78, xs = w * .07, xa = w * .25, xm = w * .42, rmid = Math.min(h * .3, w * .2);
    const on = k => k === step, hi = (k, a = .9) => rgba(on(k) ? pal.accent2 : pal.muted, on(k) ? a : .45);
    g.lineWidth = 1.2; g.font = font(11, 'sans', 600); g.textAlign = 'center';
    g.strokeStyle = hi(0); g.strokeRect(xs, y0 - 16, w * .1, 32);
    const glow = .5 + .5 * Math.sin(t * 6); g.strokeStyle = rgba([1, .55, .25], on(0) ? .6 + .4 * glow : .5); g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(xs + 6 + i * (w * .1 - 12) / 10, y0 - 10 + (i % 2 ? 4 : -4)); g.stroke(); g.lineWidth = 1.2;
    g.fillStyle = hi(0); g.fillText('ION SOURCE', xs + w * .05, y0 + 32);
    g.strokeStyle = hi(1); g.lineWidth = 3; for (const dx of [0, 14]) { g.beginPath(); g.moveTo(xa + dx, y0 - 26); g.lineTo(xa + dx, y0 - 4); g.moveTo(xa + dx, y0 + 4); g.lineTo(xa + dx, y0 + 26); g.stroke(); } g.lineWidth = 1.2;
    g.fillStyle = hi(1); g.fillText('ACCELERATOR', xa + 7, y0 + 42);
    const r1 = rmid * MASSES[2][0] + 14, magnet = (r, a) => [xm + r * Math.sin(a), y0 - r + r * Math.cos(a)];
    const mx0 = xm, mx1 = xm + r1, my0 = y0 - r1 * .98, my1 = y0 + 26;
    g.fillStyle = rgba(on(2) ? pal.accent : pal.muted, on(2) ? .14 : .06); g.fillRect(mx0, my0, mx1 - mx0, my1 - my0);
    g.strokeStyle = hi(2, .6); g.setLineDash([3, 4]); g.strokeRect(mx0, my0, mx1 - mx0, my1 - my0); g.setLineDash([]);
    g.strokeStyle = rgba(on(2) ? pal.accent2 : pal.muted, on(2) ? .45 : .2); g.fillStyle = g.strokeStyle;
    for (let yy = my0 + 18; yy < my1 - 8; yy += 30) for (let xx = mx0 + 18; xx < mx1 - 8; xx += 30) { g.beginPath(); g.arc(xx, yy, 5, 0, TAU); g.stroke(); g.beginPath(); g.arc(xx, yy, 1.4, 0, TAU); g.fill(); }
    g.fillStyle = hi(2); g.fillText('MAGNET', (mx0 + mx1) / 2, y0 + 42);
    const dx = xm + rmid, dy = my0 - 16;
    g.fillStyle = hi(3); g.fillRect(dx - 26, dy - 4, 18, 4); g.fillRect(dx + 8, dy - 4, 18, 4); g.fillRect(dx - 12, dy - 14, 24, 6);
    g.fillText('DETECTOR', dx, dy - 22);
    for (const [m, col] of MASSES) {
      const r = rmid * m; g.strokeStyle = rgba(col, step >= 2 ? .35 : .12); g.beginPath(); g.moveTo(xs + w * .1, y0); g.lineTo(xm, y0);
      for (let a = 0; a <= 90; a += 3) { const [x, y] = magnet(r, a * RAD); g.lineTo(x, y); }
      g.lineTo(xm + r, m === 1 ? dy : my0); g.stroke();
    }
    if (step >= 0) for (let k = 0; k < 18; k++) {
      const [m, col] = MASSES[k % 3], r = rmid * m, speed = step >= 1 ? 1 / Math.sqrt(m) : .25, ph = ((t * .22 * speed + k / 18) % 1);
      const L1 = xm - (xs + w * .1), L2 = r * Math.PI / 2, L3 = (y0 - r) - (m === 1 ? dy : my0), total = L1 + L2 + L3; let s = ph * total, x, y;
      if (step === 0) { x = xs + 8 + ((k * 37) % 100) / 100 * (w * .1 - 16) + Math.sin(t * 3 + k) * 3; y = y0 + Math.cos(t * 2.5 + k) * 8; }
      else if (s < L1) { x = xs + w * .1 + s; y = y0; }
      else if (step >= 2 && s < L1 + L2) { [x, y] = magnet(r, (s - L1) / r); }
      else if (step >= 2) { x = xm + r; y = y0 - r - (s - L1 - L2); if (y < (m === 1 ? dy : my0)) continue; }
      else { x = xs + w * .1 + s; y = y0; if (x > w * .95) continue; }
      g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fillStyle = rgba(col); g.fill();
    }
    if (step === 3) {
      const bx = w * .8, bw = w * .16, by = h * .52;
      g.strokeStyle = rgba(pal.muted, .6); g.beginPath(); g.moveTo(bx, by - h * .36); g.lineTo(bx, by); g.lineTo(bx + bw, by); g.stroke();
      MASSES.forEach(([m, col], i) => { const hgt = h * [.18, .3, .1][i] * (.85 + .15 * Math.sin(t * 2 + i)); g.fillStyle = rgba(col, .9); g.fillRect(bx + bw * (.2 + i * .3) - 4, by - hgt, 8, hgt); });
      g.fillStyle = rgba(pal.muted); g.fillText('m/z →', bx + bw * .6, by + 14);
    }
    g.textAlign = 'left'; g.fillStyle = rgba(pal.muted, .9); g.font = font(10.5, 'mono', 500);
    MASSES.forEach(([, col, lab], i) => { g.fillStyle = rgba(col); g.beginPath(); g.arc(12, 14 + i * 15, 4, 0, TAU); g.fill(); g.fillStyle = rgba(pal.muted); g.fillText(lab + ' ion', 22, 18 + i * 15); });
  });

  // =====================================================================
  // Pages: dot rail on desktop, swipeable pages with tabs on a phone
  // =====================================================================
  const ids = ['today', 'sky', 'time', 'place'], pages = $('.alm-pages'), phone = matchMedia('(max-width:760px)');
  const FOLD_HASH = { words: 'fold-words', ideas: 'fold-ideas', languages: 'fold-languages', history: 'fold-history', reflection: 'fold-reflect' };
  function mark(id) {
    document.querySelectorAll('.alm-tabs [data-go]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.go === id)));
    document.querySelectorAll('.alm-rail [data-go]').forEach(a => a.setAttribute('aria-current', String(a.dataset.go === id)));
  }
  function go(id, smooth = true) {
    const el = document.getElementById(id); if (!el) return;
    if (phone.matches) pages.scrollTo({ left: el.offsetLeft - pages.offsetLeft, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    else el.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    mark(id); history.replaceState(null, '', '#' + id);
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); go(b.dataset.go); }));
  pages.addEventListener('scroll', () => { if (phone.matches) mark(ids[clamp(Math.round(pages.scrollLeft / pages.clientWidth), 0, 3)]); }, { passive: true });
  const io = new IntersectionObserver(es => { if (phone.matches) return; for (const e of es) if (e.isIntersecting) mark(e.target.id); }, { rootMargin: '-45% 0px -45% 0px' });
  ids.forEach(id => io.observe(document.getElementById(id)));
  function handleHash() {
    const raw = location.hash.slice(1);
    if (ids.includes(raw)) { requestAnimationFrame(() => go(raw, false)); return; }
    if (FOLD_HASH[raw]) {
      go('today', false);
      const d = document.getElementById(FOLD_HASH[raw]);
      if (d) { d.open = true; requestAnimationFrame(() => d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })); }
    }
  }
  handleHash();
  addEventListener('hashchange', handleHash);

  // =====================================================================
  // Theme changes and the frame loop
  // =====================================================================
  addEventListener('lull-theme', () => { readPalette(); stages.forEach(s => (s.dirty = true)); });
  const T0 = performance.now();
  function frame() {
    const t = (performance.now() - T0) / 1000;
    for (const s of stages) {
      if (!s.visible) continue;
      if ((reduce || s.still) && !s.dirty) continue;
      paint(s, t); s.dirty = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
