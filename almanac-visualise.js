// Visualise: the second tab of Lull Home. One large picture at a time, all of them movable.
//   Atlas      the Earth as it is lit right now, with the wonders of the world to visit
//   Night sky  tonight's sky from where you are, to look around in
//   Deep time  a cut through Earth's 4.6 billion years, one layer of rock per age
// Move with a finger or the mouse, or with I, J, K and L. + and - zoom. The pictures keep their own
// night colours in every theme. With reduced motion nothing drifts or glides; moving still works.
(() => {
  'use strict';
  const H = globalThis.lullHome, { $, h, A, RAD, TAU, DAY, J2000, clamp, ease, reduce, rgba, font, ring, num, fmtTime, fmtDay } = H, S = H.sky;
  const NAVY = [.027, .05, .11], INK = [.94, .925, .88], SOFT = [.66, .72, .82], GOLD = [.91, .79, .53];
  // Seeded noise, so stars, hills and rock look the same each time.
  const rnd = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const wave = (x, s) => Math.sin(x * 1.7 + s * 2.1) * .5 + Math.sin(x * 3.9 + s * 5.3) * .28 + Math.sin(x * 8.3 + s * 1.7) * .14;
  const canvas = $('#v-main'), title = $('#vis-title'), sub = $('#vis-sub'), info = $('#vis-info');
  const caption = (a, b) => { if (title.textContent !== a) title.textContent = a; if (sub.textContent !== b) sub.textContent = b; };
  const pillText = (g, text, x, y, color, size = 12.5) => {
    g.font = font(size, 'sans', 600); g.textAlign = 'left'; const tw = g.measureText(text).width;
    g.fillStyle = rgba(NAVY, .78); g.beginPath(); g.roundRect ? g.roundRect(x, y - 11, tw + 16, 22, 11) : g.rect(x, y - 11, tw + 16, 22); g.fill();
    g.fillStyle = rgba(color); g.fillText(text, x + 8, y + 4.5);
  };
  let view = 'atlas', stage = null;
  const wake = () => { if (stage) stage.dirty = true; };
  // A value that glides to where it is sent.
  const glide = { on: false }; let glideStep = null;
  function flyWith(dur, step, done) { if (reduce) { step(1); done?.(); wake(); return; } const t0 = performance.now(); glide.on = true; glideStep = () => { const k = clamp((performance.now() - t0) / 1000 / dur, 0, 1); step(ease(k)); wake(); if (k >= 1) { glide.on = false; glideStep = null; done?.(); } }; }
  const stopGlide = () => { glide.on = false; glideStep = null; };

  // =====================================================================
  // Atlas
  // =====================================================================
  const WONDERS = globalThis.lullWonders?.wonders || [], KINDS = ['Ancient wonder', 'New wonder', 'Natural wonder', 'Wonder of the world'];
  const eq = S.eclUnit, home = () => eq(H.place().lon, H.place().lat);
  const earth = { lon: H.place().lon - 50, lat: 0, zoom: 1, wonder: -1 };
  const WUNIT = WONDERS.map(w => eq(w[2], w[3]));
  const RELIEF = { w: 0, h: 0, data: null, img: null };
  function loadRelief() {
    if (RELIEF.img) return;
    const img = RELIEF.img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => { const c = document.createElement('canvas'); RELIEF.w = c.width = img.naturalWidth; RELIEF.h = c.height = img.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); RELIEF.data = g.getImageData(0, 0, c.width, c.height).data; globeGL?.load(img); wake(); };
    img.src = 'assets/globe-relief.webp';
  }
  // The painted globe: WebGL where the device has it, the same picture worked out in JavaScript where it doesn't.
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;uniform vec2 c,res;uniform float R;uniform vec4 v;uniform vec3 sun;uniform sampler2D tex;
void main(){vec2 q=vec2(gl_FragCoord.x-c.x,gl_FragCoord.y-c.y)/R;float rr=dot(q,q);
if(rr>1.){float a=exp(-(sqrt(rr)-1.)*13.)*.62;gl_FragColor=vec4(vec3(.36,.62,.95)*a,a);return;}
float d=sqrt(1.-rr),x1=d*v.z-q.y*v.w,z=d*v.w+q.y*v.z;vec3 n=vec3(x1*v.x-q.x*v.y,x1*v.y+q.x*v.x,z);
vec2 uv=vec2(atan(n.y,n.x)/6.2831853+.5,.5-asin(clamp(n.z,-1.,1.))/3.14159265);
vec3 col=texture2D(tex,uv).rgb*(.62+.46*d);float dt=dot(n,sun),day=smoothstep(-.1,.16,dt);
col=mix(col*vec3(.24,.29,.46)+vec3(.012,.018,.04),col,day);col+=vec3(.75,.32,.10)*.22*(1.-smoothstep(0.,.13,abs(dt-.015)));
float rim=pow(1.-d,3.);col=mix(col,vec3(.45,.70,1.),rim*(.30+.40*day));
float edge=clamp((1.-sqrt(rr))*R,0.,1.);gl_FragColor=vec4(mix(vec3(.36,.62,.95)*.62,col,edge),mix(.62,1.,edge));}`;
  function makeGL() {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    let ready = false, u = null;
    const setup = img => {
      const prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
      gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      u = Object.fromEntries(['c', 'res', 'R', 'v', 'sun', 'tex'].map(n => [n, gl.getUniformLocation(prog, n)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      return true;
    };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; wake(); });
    cv.addEventListener('webglcontextrestored', () => { ready = setup(RELIEF.img); wake(); });
    return { canvas: cv, load(img) { try { ready = setup(img); } catch { ready = false; } }, draw(w, ht, cx, cy, R, o, sun) {
      if (!ready) return false;
      const k = H.dpr(), W = Math.round(w * k), Hh = Math.round(ht * k); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
      gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.c, cx * k, Hh - cy * k); gl.uniform1f(u.R, R * k); gl.uniform4f(u.v, o.cl, o.sl, o.ca, o.sa); gl.uniform3f(u.sun, sun[0], sun[1], sun[2]); gl.uniform1i(u.tex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    } };
  }
  let globeGL = null; try { globeGL = makeGL(); } catch {}
  const soft = { cv: document.createElement('canvas'), key: '', img: null, g: null };
  function drawSoft(g, w, ht, cx, cy, R, o, sun, moving) {
    const glow = g.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.2); glow.addColorStop(0, 'rgba(92,158,242,.5)'); glow.addColorStop(.35, 'rgba(92,158,242,.16)'); glow.addColorStop(1, 'rgba(92,158,242,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, R * 1.2, 0, TAU); g.fill();
    if (!RELIEF.data) { g.fillStyle = '#12305c'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); return; }
    // Only the part on screen is worked out: small while it moves, sharp once it rests.
    const x0 = Math.max(0, Math.floor(cx - R)), y0 = Math.max(0, Math.floor(cy - R)), x1 = Math.min(w, Math.ceil(cx + R)), y1 = Math.min(ht, Math.ceil(cy + R));
    const k = Math.min(H.dpr(), (moving ? 230 : 620) / Math.max(x1 - x0, y1 - y0)), W = Math.max(1, Math.round((x1 - x0) * k)), Q = Math.max(1, Math.round((y1 - y0) * k));
    const key = [W, Q, x0, y0, R.toFixed(1), o.cl.toFixed(5), o.sl.toFixed(5), o.sa.toFixed(5), sun[0].toFixed(3), sun[1].toFixed(3)].join();
    if (key !== soft.key) {
      soft.key = key; if (soft.cv.width !== W || soft.cv.height !== Q || !soft.img) { soft.cv.width = W; soft.cv.height = Q; soft.g = soft.cv.getContext('2d'); soft.img = soft.g.createImageData(W, Q); }
      const px = soft.img.data, tex = RELIEF.data, TW = RELIEF.w, TH = RELIEF.h, { cl, sl, ca, sa } = o;
      for (let j = 0, i4 = 0; j < Q; j++) for (let i = 0; i < W; i++, i4 += 4) {
        const qx = (x0 + (i + .5) / k - cx) / R, qy = (cy - y0 - (j + .5) / k) / R, rr = qx * qx + qy * qy;
        if (rr >= 1) { px[i4 + 3] = 0; continue; }
        const d = Math.sqrt(1 - rr), a = d * ca - qy * sa, z = d * sa + qy * ca, x = a * cl - qx * sl, y = a * sl + qx * cl;
        const tx = Math.min(TW - 1, (Math.atan2(y, x) / TAU + .5) * TW | 0), ty = Math.min(TH - 1, (.5 - Math.asin(z > 1 ? 1 : z < -1 ? -1 : z) / Math.PI) * TH | 0), at = (ty * TW + tx) * 4;
        const dt = x * sun[0] + y * sun[1] + z * sun[2]; let day = (dt + .1) / .26; day = day < 0 ? 0 : day > 1 ? 1 : day * day * (3 - 2 * day);
        let dusk = Math.abs(dt - .015) / .13; dusk = dusk > 1 ? 0 : 56 * (1 - dusk * dusk * (3 - 2 * dusk)); const sh = .62 + .46 * d, rim = (1 - d) ** 3 * (.3 + .4 * day);
        const lit = (c, nn, b) => { const v = c * sh; return v * nn + b + (v - v * nn - b) * day; };
        px[i4] = (lit(tex[at], .24, 3) + dusk * .75) * (1 - rim) + 115 * rim; px[i4 + 1] = (lit(tex[at + 1], .29, 5) + dusk * .32) * (1 - rim) + 178 * rim; px[i4 + 2] = (lit(tex[at + 2], .46, 10) + dusk * .1) * (1 - rim) + 255 * rim;
        px[i4 + 3] = 255 * Math.min(1, (1 - Math.sqrt(rr)) * R * k);
      }
      soft.g.putImageData(soft.img, 0, 0);
    }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(soft.cv, x0, y0, x1 - x0, y1 - y0);
  }
  const dust = (() => { const r = rnd(7), out = []; for (let i = 0; i < 170; i++) out.push([r(), r(), .3 + r() * r() * 1.1, .15 + r() * .5]); return out; })();
  let hits = [];
  const atlas = {
    size: (w, ht) => Math.min(w * .46, ht * .43),
    draw(g, w, ht, t) {
      const bg = g.createRadialGradient(w * .5, ht * .45, 0, w * .5, ht * .45, Math.max(w, ht) * .75); bg.addColorStop(0, '#13234a'); bg.addColorStop(.55, '#0a1430'); bg.addColorStop(1, '#050914'); g.fillStyle = bg; g.fillRect(0, 0, w, ht);
      for (const [x, y, r, a] of dust) { g.fillStyle = rgba(INK, a * .8); g.fillRect(x * w, y * ht, r, r); }
      const cx = w / 2, cy = ht * .47, R = atlas.size(w, ht) * earth.zoom, a = earth.lon * RAD, b = earth.lat * RAD, o = { cl: Math.cos(a), sl: Math.sin(a), ca: Math.cos(b), sa: Math.sin(b) };
      const ms = Date.now(), sv = S.bodies(ms).Sun, sun = eq(Math.atan2(sv[1], sv[0]) / RAD - S.lst(ms, 0), Math.asin(sv[2]) / RAD);
      if (globeGL?.draw(w, ht, cx, cy, R, o, sun)) g.drawImage(globeGL.canvas, 0, 0, w, ht); else drawSoft(g, w, ht, cx, cy, R, o, sun, moving());
      const P = v => { const x1 = v[0] * o.cl + v[1] * o.sl, d = x1 * o.ca + v[2] * o.sa; return [cx + R * (-v[0] * o.sl + v[1] * o.cl), cy - R * (-x1 * o.sa + v[2] * o.ca), d]; };
      g.strokeStyle = rgba(INK, .09); g.lineWidth = 1; g.beginPath();
      const line = f => { let pen = false; for (let i = 0; i <= 60; i++) { const p = P(f(i / 60)); if (p[2] > .02) { pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } else pen = false; } };
      for (let la = -60; la <= 60; la += 30) line(k => eq(k * 360 - 180, la)); for (let lo = -180; lo < 180; lo += 30) line(k => eq(lo, k * 170 - 85)); g.stroke();
      hits = [];
      WUNIT.forEach((v, i) => { const p = P(v); if (p[2] < .08 || i === earth.wonder) return; hits.push([p[0], p[1], i]); const f = Math.min(1, p[2] * 2.4); g.beginPath(); g.arc(p[0], p[1], 6.5, 0, TAU); g.fillStyle = rgba(GOLD, .18 * f); g.fill(); g.beginPath(); g.arc(p[0], p[1], 2.8, 0, TAU); g.fillStyle = rgba(GOLD, f); g.fill(); });
      const pulse = reduce ? .4 : (t * .55) % 1, me = P(home());
      if (me[2] > .02) { ring(g, me[0], me[1], 6 + pulse * 15, rgba(INK, .8 * (1 - pulse)), 1.5); g.beginPath(); g.arc(me[0], me[1], 4.5, 0, TAU); g.fillStyle = rgba(INK); g.fill(); if (earth.wonder < 0) pillText(g, H.place().approx ? H.place().name : 'You', me[0] + 11, me[1], INK); }
      if (earth.wonder >= 0) { const p = P(WUNIT[earth.wonder]); if (p[2] > .02) { ring(g, p[0], p[1], 9 + pulse * 13, rgba(GOLD, .9 * (1 - pulse)), 1.6); g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fillStyle = rgba(GOLD); g.fill(); const name = WONDERS[earth.wonder][0]; g.font = font(13.5, 'sans', 600); const half = g.measureText(name).width / 2 + 8; pillText(g, name, clamp(p[0] - half, 6, Math.max(6, w - half * 2 - 6)), p[1] - 34, GOLD, 13.5); } }
      const at = home(), night = at[0] * sun[0] + at[1] * sun[1] + at[2] * sun[2] < -.01;
      caption('The Earth right now', 'It is ' + (night ? 'night' : 'day') + ' in ' + (H.place().approx ? H.place().name : 'your part of the world'));
    },
    move(dx, dy, w, ht) { const k = 1 / (atlas.size(w, ht) * earth.zoom) / RAD; earth.lon = S.wrap180(earth.lon - dx * k); earth.lat = clamp(earth.lat + dy * k, -85, 85); },
    zoom(f) { earth.zoom = clamp(earth.zoom * f, .8, 5); },
    tap(x, y) { const near = hits.map(q => [Math.hypot(q[0] - x, q[1] - y), q[2]]).sort((p, q) => p[0] - q[0])[0]; if (near && near[0] < 26) visit(near[1]); },
    reset() { earth.wonder = -1; flyTo(H.place().lon, H.place().lat * .7, 1); this.panel(); },
    panel() {
      const p = H.place(), st = S.sunTimes(H.now, p.lat, p.lon), cell = (k, v) => h('div', null, h('small', { text: k }), h('b', { text: v }));
      if (earth.wonder >= 0) {
        const w = WONDERS[earth.wonder], line = (w[14].match(/[^]*?[.!?]+["”’]?(?=\s|$)\s*/g) || [w[14]]).slice(0, 2).join('').trim();
        info.replaceChildren(h('article', { class: 'obs-card vis-card' }, h('span', { class: 'obs-kicker', text: KINDS[w[1]] }), h('h3', { text: w[0] }), h('p', { class: 'small', text: w[4] + ' · ' + w[6] }), h('p', { text: line }),
          h('div', { class: 'card-foot' }, h('a', { class: 'go', href: 'index.html#wonders', text: 'Go to Wonders' }), h('button', { type: 'button', class: 'another', text: 'Take me somewhere else', onclick: surprise }))));
        return;
      }
      const note = h('span', { class: 'small', text: p.approx ? 'Guessed from your time zone.' : 'Your location stays on this device.' });
      info.replaceChildren(
        h('div', { class: 'vis-cells' }, st.rise ? [cell('Sunrise', fmtTime(st.rise)), cell('Sunset', fmtTime(st.set)), cell('Daylight', Math.floor(st.length / 60) + 'h ' + Math.round(st.length % 60) + 'm')] : cell('The Sun', st.polar === 'day' ? 'Up all day' : 'Down all day')),
        h('div', { class: 'vis-row' }, h('button', { type: 'button', class: 'obs-btn solid', text: 'Take me somewhere', onclick: surprise }), h('button', { type: 'button', class: 'plain', id: 'locate', text: 'Use my exact location', onclick: () => locate(note) })),
        h('p', { class: 'small' }, 'Each gold point is a wonder of the world. Tap one to visit. ', note));
    }
  };
  function flyTo(lon, lat, zoom = earth.zoom, dur = 1.8) {
    const a = [earth.lon, earth.lat, earth.zoom], dl = S.wrap180(lon - earth.lon);
    flyWith(dur, k => { earth.lon = a[0] + dl * k; earth.lat = a[1] + (lat - a[1]) * k; earth.zoom = a[2] + (zoom - a[2]) * k - Math.sin(k * Math.PI) * Math.min(.35, Math.abs(dl) / 300) * Math.max(0, a[2] - .8); });
  }
  function visit(i) { earth.wonder = i; flyTo(WONDERS[i][2], clamp(WONDERS[i][3], -70, 70), Math.max(1.5, earth.zoom)); atlas.panel();
    // The button sits below the globe, so bring the place itself back into view if it has slipped under the tabs.
    const r = canvas.getBoundingClientRect(), y = r.top + r.height * .47; if (y < 210) scrollBy({ top: y - 260, behavior: reduce ? 'auto' : 'smooth' });
  }
  let tour = null;
  function surprise() { tour = tour?.length ? tour : H.shuffle(WONDERS.map((_, i) => i)).filter(i => i !== earth.wonder); visit(tour.pop()); }
  function locate(note) {
    if (!navigator.geolocation) { note.textContent = 'This browser can’t share a location.'; return; }
    note.textContent = 'Asking your browser…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: lat, longitude: lon } = pos.coords, near = A.places.map(p => [p, Math.hypot(p[3] - lat, (p[4] - lon) * Math.cos(lat * RAD))]).sort((a, b) => a[1] - b[1])[0], close = near && near[1] < 1.5;
      H.setPlace({ name: close ? near[0][1] : 'Your location', country: close ? near[0][2] : '', lat: +lat.toFixed(3), lon: +lon.toFixed(3), pop: close ? near[0][5] : null, capital: close ? near[0][6] : '', approx: false });
      heavens = null; atlas.reset();
    }, () => { note.textContent = 'No location shared, so the time-zone guess stays.'; }, { maximumAge: 36e5, timeout: 15000 });
  }

  // =====================================================================
  // Night sky: standing outside at 9 pm, looking around
  // =====================================================================
  const D = globalThis.lullAstronomyData, eqv = (ra, dec) => eq(ra, dec);
  const STARS = [], LINES = [], CONS = [], WAY = [];
  if (D) {
    for (let i = 0; i < D.stars.length; i += 5) if (D.stars[i + 2] <= 6) STARS.push([eqv(D.stars[i], D.stars[i + 1]), D.stars[i + 2], D.stars[i + 3]]);
    STARS.sort((a, b) => a[1] - b[1]);
    for (const [id, polys] of Object.entries(D.lines)) for (const p of polys) LINES.push([id, p.map(([ra, dec]) => eqv(ra, dec))]);
    for (const [id, c] of Object.entries(D.cons)) CONS.push({ id, name: c[0], means: c[2], v: eqv(c[3], c[4]), big: c[5] === 1 });
    // The Milky Way's glow follows the real galactic plane, brightest towards its centre in Sagittarius.
    const r = rnd(11), g0 = 27.12825 * RAD, a0 = 192.85948 * RAD, l0 = 122.93192 * RAD;
    const gal = (l, b) => { const s = Math.sin(b) * Math.sin(g0) + Math.cos(b) * Math.cos(g0) * Math.cos(l0 - l), dec = Math.asin(s), y = Math.cos(b) * Math.sin(l0 - l), x = Math.sin(b) * Math.cos(g0) - Math.cos(b) * Math.sin(g0) * Math.cos(l0 - l); const ra = a0 + Math.atan2(y, x); return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), s]; };
    for (let l = 0; l < 360; l += 1.5) for (let k = 0; k < 3; k++) {
      const near = (1 + Math.cos(l * RAD)) / 2, b = (r() + r() - 1) * (5 + 4 * near), size = 2 + r() * r() * 7 + near * 2;
      if (near > .7 && Math.abs(b - 1.5) < 1.6 && size < 7) continue;   // the dark lane of dust in front of the bright centre
      WAY.push([gal((l + r() * 1.5) * RAD, b * RAD), (.018 + .05 * near * near) * (.5 + r()) * 5 / (size + 2), size]);
    }
  }
  const TONES = [[.72, .82, 1], [.95, .97, 1], [1, .94, .82], [1, .82, .62]], toneOf = bv => bv < .1 ? 0 : bv < .6 ? 1 : bv < 1.1 ? 2 : 3;
  const sprite = c => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, rgba([1, 1, 1])); q.addColorStop(.1, rgba(c, .95)); q.addColorStop(.28, rgba(c, .26)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return s; };
  const mist = (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(196,206,240,1)'); q.addColorStop(.5, 'rgba(170,184,232,.35)'); q.addColorStop(1, 'rgba(150,170,230,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return s; })();
  const glows = TONES.map(sprite);
  const night = new Date(H.now); night.setHours(21, 0, 0, 0);
  const look = { az: 180, alt: 34, fov: 78, t0: 0 }, SPEED = 40;
  let skyMs = night.getTime(), lastT = null, sphereList = [];
  let heavens = null;
  const altAz = (v, ms) => { const p = S.horizon(v, S.lst(ms, H.place().lon) * RAD, H.place().lat * RAD); return { alt: Math.asin(clamp(p[2], -1, 1)) / RAD, az: (Math.atan2(p[0], p[1]) / RAD + 360) % 360 }; };
  function readSky() {
    if (heavens) return heavens;
    const ms = night.getTime(), b = S.bodies(ms), d = S.days(H.now.getTime()), psi = S.elong(d), out = { psi, phase: S.PHASES[S.phaseIndex(psi)], lit: Math.round((1 - Math.cos(psi * RAD)) / 2 * 100), full: S.nextPhase(d, 180), fresh: S.nextPhase(d, 0), list: [] };
    out.list.push({ name: 'Moon', ...altAz(b.Moon, ms) });
    for (const name of Object.keys(S.PLANET_LOOK)) {
      const o = { name, ...altAz(b[name], ms) };
      if (o.alt < 5) for (let m = 20; m <= 9 * 60; m += 20) { const t = ms + m * 60000, bb = S.bodies(t); if (altAz(bb.Sun, t).alt < -8 && altAz(bb[name], t).alt > 8) { o.later = t; break; } }
      out.list.push(o);
    }
    out.cons = ['Cru', 'Ori', 'Sco', 'UMa', 'Sgr', 'Cas', 'Leo', 'Tau', 'Gem', 'Cyg', 'Cen', 'CMa'].map(id => CONS.find(c => c.id === id)).filter(Boolean).map(c => ({ ...c, ...altAz(c.v, ms) })).filter(c => c.alt > 14).slice(0, 4);
    return heavens = out;
  }
  const sky = {
    draw(g, w, ht, t, s) {
      if (lastT != null && !reduce && !held) skyMs += Math.min(.1, t - lastT) * SPEED * 1000; lastT = t;
      const cx = w / 2, cy = ht * .5, th = S.lst(skyMs, H.place().lon) * RAD, phi = H.place().lat * RAD;
      const a = look.az * RAD, b = look.alt * RAD, K = Math.min(Math.max(w, ht * .8), 900) / (4 * Math.tan(look.fov * RAD / 4)) * 2;
      const f = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)], rt = [Math.cos(a), -Math.sin(a), 0], up = [-Math.sin(a) * Math.sin(b), -Math.cos(a) * Math.sin(b), Math.cos(b)];
      const seen = p => { const z = p[0] * f[0] + p[1] * f[1] + p[2] * f[2]; if (z < -.25) return null; const k = K / (1 + z); return [cx + (p[0] * rt[0] + p[1] * rt[1]) * k, cy - (p[0] * up[0] + p[1] * up[1] + p[2] * up[2]) * k, k]; };
      const P = v => { const p = S.horizon(v, th, phi); return p[2] < -.08 ? null : seen(p); }, from = (az, alt) => seen([Math.sin(az * RAD) * Math.cos(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD)]);
      const inView = p => p && p[0] > -60 && p[0] < w + 60 && p[1] > -60 && p[1] < ht + 60;
      const low = from(look.az, 0), hy = low ? low[1] : ht * 2, bg = g.createLinearGradient(0, Math.min(hy - K * 1.5, 0), 0, hy); bg.addColorStop(0, '#040814'); bg.addColorStop(.55, '#0a1533'); bg.addColorStop(.86, '#1b2a55'); bg.addColorStop(1, '#4a4562'); g.fillStyle = bg; g.fillRect(0, 0, w, ht);
      g.globalCompositeOperation = 'lighter';
      for (const [v, alpha, r] of WAY) { const p = P(v); if (!p) continue; const q = r * RAD * p[2] * 1.5; if (p[0] < -q || p[0] > w + q || p[1] < -q || p[1] > ht + q) continue; g.globalAlpha = alpha; g.drawImage(mist, p[0] - q, p[1] - q, q * 2, q * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      let focus = null, best = 1e9; for (const c of CONS) { const p = P(c.v); if (!p) continue; const d = Math.hypot(p[0] - cx, p[1] - cy); if (d < best) { best = d; focus = c; } }
      if (best > Math.min(w, ht) * .3) focus = null;
      for (const pass of [0, 1]) { g.beginPath(); for (const [id, pts] of LINES) { if ((id === focus?.id) !== !!pass) continue; let prev = null; for (const v of pts) { const p = P(v); if (p && prev && (inView(p) || inView(prev))) { g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); } prev = p; } } g.strokeStyle = pass ? rgba(GOLD, .75) : 'rgba(150,180,230,.2)'; g.lineWidth = pass ? 1.5 : 1; g.stroke(); }
      const scale = clamp(78 / look.fov, .8, 2.2);
      for (let i = 0; i < STARS.length; i++) {
        const st = STARS[i], p = P(st[0]); if (!p || p[0] < -20 || p[0] > w + 20 || p[1] < -20 || p[1] > ht + 20) continue;
        const m = st[1], tone = toneOf(st[2]);
        if (m < 3.6) { const tw = reduce ? 1 : .88 + .12 * Math.sin(t * 2.1 + i * 1.7), q = (4.6 - m) * 2.3 * scale * tw + 2; g.drawImage(glows[tone], p[0] - q, p[1] - q, q * 2, q * 2); }
        else { const q = (m < 4.6 ? 1.6 : 1.1) * Math.sqrt(scale); g.fillStyle = rgba(TONES[tone], m < 4.6 ? .85 : .5); g.fillRect(p[0] - q / 2, p[1] - q / 2, q, q); }
      }
      g.textAlign = 'center'; g.font = font(11, 'sans', 600);
      for (const c of CONS) { if (!c.big || c === focus) continue; const p = P(c.v); if (inView(p)) { g.fillStyle = rgba(SOFT, .62); g.fillText(c.name, p[0], p[1]); } }
      const bs = S.bodies(skyMs), list = [], names = [], sunAt = S.horizon(bs.Sun, th, phi);
      const sunP = [cx + (sunAt[0] * rt[0] + sunAt[1] * rt[1]) * K, cy - (sunAt[0] * up[0] + sunAt[1] * up[1] + sunAt[2] * up[2]) * K];
      for (const [name, [kind, col]] of Object.entries(S.PLANET_LOOK)) { const p = P(bs[name]); if (!inView(p)) continue; const r = 5.5 * Math.sqrt(scale); g.globalAlpha = .8; g.drawImage(glows[2], p[0] - r * 4, p[1] - r * 4, r * 8, r * 8); g.globalAlpha = 1; list.push({ x: p[0], y: p[1], r, kind, color: col, light: [0, 0, 1], seed: name.length }); names.push([name, p[0], p[1] + r + 16]); }
      const mp = P(bs.Moon);
      if (inView(mp)) { const psi = S.elong(S.days(skyMs)), sep = (psi <= 180 ? psi : 360 - psi) * RAD, dx = sunP[0] - mp[0], dy = sunP[1] - mp[1], l = Math.hypot(dx, dy) || 1, r = 17 * Math.sqrt(scale), lit = (1 - Math.cos(sep)) / 2; g.globalAlpha = .25 + .6 * lit; g.drawImage(mist, mp[0] - r * 5, mp[1] - r * 5, r * 10, r * 10); g.globalAlpha = 1; list.push({ x: mp[0], y: mp[1], r, kind: 'moon', color: [1, 1, 1], light: [dx / l * Math.sin(sep), -dy / l * Math.sin(sep), -Math.cos(sep)], seed: 1 }); names.push(['Moon', mp[0], mp[1] + r + 17]); }
      H.spheres(s, g, w, ht, list); g.textAlign = 'center'; g.font = font(12.5, 'sans', 600); g.fillStyle = rgba(GOLD);
      for (const [n, x, y] of names) g.fillText(n, x, y);
      // The ground: everything outside the horizon's circle, with a line of low hills on it.
      const alt = Math.max(look.alt, 2) * RAD, far = K / Math.sin(alt); g.fillStyle = '#04060d'; g.beginPath(); g.rect(-2, -2, w + 4, ht + 4); g.arc(cx, cy - K / Math.tan(alt), far, 0, TAU, true); g.fill('evenodd');
      g.beginPath(); let pen = false; const hill = az => 1.1 + 1.5 * (1 + wave(az * RAD * 4, 3)) * .8;
      for (let k = -100; k <= 100; k += 1.5) { const az = look.az + k, p = from(az, hill(((az % 360) + 360) % 360)); if (p) { pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } }
      for (let k = 100; k >= -100; k -= 5) { const p = from(look.az + k, -1.5); if (p) g.lineTo(p[0], p[1]); } g.fill();
      g.font = font(12.5, 'sans', 700); g.fillStyle = rgba(GOLD, .9);
      ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].forEach((n, i) => { const p = from(i * 45, -3.2); if (inView(p) && p[1] < ht - 6) g.fillText(n, p[0], p[1]); });
      caption(focus ? focus.name : 'Tonight’s sky', focus ? (focus.means && focus.means !== focus.name ? focus.means + ' · ' : '') + fmtTime(new Date(skyMs)) : fmtTime(new Date(skyMs)) + ' from ' + (H.place().approx ? H.place().name : 'where you are'));
    },
    move(dx, dy, w, ht) { const k = look.fov / Math.min(Math.max(w, ht * .8), 900); look.az = (look.az - dx * k / Math.max(.35, Math.cos(look.alt * RAD)) + 720) % 360; look.alt = clamp(look.alt + dy * k, 4, 82); },
    zoom(f) { look.fov = clamp(look.fov / f, 28, 105); },
    tap() {},
    reset() { skyMs = night.getTime(); look.fov = 78; this.first(); },
    first() { const s = readSky(), c = s.cons[0], m = s.list[0], to = c || (m.alt > 12 ? m : { az: H.place().lat < 0 ? 180 : 0, alt: 35 }); turn(to.az, to.alt); },
    panel() {
      const s = readSky(), up = s.list.filter(o => o.alt >= 5), later = s.list.filter(o => o.later && o.name !== 'Moon'), go = o => h('button', { type: 'button', class: 'pick', text: o.name, onclick: () => { skyMs = night.getTime(); turn(o.az, o.alt); } });
      const names = up.filter(o => o.name !== 'Moon').map(o => o.name), join = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);
      info.replaceChildren(h('div', { class: 'picks', id: 'sky-picks' }, up.map(go), s.cons.map(go)),
        h('p', null, 'The Moon is a ', h('b', { text: s.phase.toLowerCase() }), ', ' + s.lit + '% lit. ' + (names.length ? join(names) + (names.length > 1 ? ' are' : ' is') + ' up this evening. ' : 'No bright planets are up at 9 pm. ') + later.slice(0, 2).map(o => o.name + ' rises into view around ' + fmtTime(new Date(o.later)) + '.').join(' ')),
        h('p', { class: 'small', text: 'Full Moon ' + fmtDay(new Date(J2000 + s.full * DAY)) + ' · New Moon ' + fmtDay(new Date(J2000 + s.fresh * DAY)) }),
        h('div', { class: 'card-foot' }, h('a', { class: 'go', href: 'index.html#astronomy', text: 'Go to Astronomy' })));
    }
  };
  function turn(az, alt) { const a = [look.az, look.alt], d = S.wrap180(az - look.az), to = clamp(alt, 12, 74); flyWith(1.5, k => { look.az = (a[0] + d * k + 720) % 360; look.alt = a[1] + (to - a[1]) * k; }); }

  // =====================================================================
  // Deep time: a cut down through the rock
  // =====================================================================
  const AGE = 4567, LAYERS = [...[...A.time.PERIODS].reverse(), ...[...A.time.EONS].filter(e => e[0] !== 'Phanerozoic').reverse()].map(e => ({ name: e[0], from: e[1], to: e[2], color: e[3], text: e[4] }));
  const GRAINS = LAYERS.map((_, i) => { const r = rnd(100 + i), out = []; for (let k = 0; k < 46; k++) out.push([r(), .12 + r() * .82, .6 + r() * r() * 2.6, r()]); return out; });
  const dig = { p: .02, span: 1 }, maAt = p => { const i = clamp(Math.floor(p), 0, LAYERS.length - 1), l = LAYERS[i]; return l.to + (l.from - l.to) * clamp(p - i, 0, 1); };
  const pAt = ma => { const i = LAYERS.findIndex(l => ma <= l.from); return i + (ma - LAYERS[i].to) / (LAYERS[i].from - LAYERS[i].to); };
  const years = ma => ma < .01 ? 'Today' : ma < 1 ? num.format(Math.round(ma * 1000) * 1000) + ' years ago' : ma < 1000 ? (ma < 10 ? ma.toFixed(1) : num.format(ma)) + ' million years ago' : (ma / 1000).toFixed(2) + ' billion years ago';
  const span = l => (l.from >= 1000 ? (l.from / 1000).toFixed(1) + ' billion' : num.format(l.from) + (l.to >= 1000 ? '' : '')) + (l.to < .001 ? ' million years ago to today' : ' to ' + (l.to >= 1000 ? (l.to / 1000).toFixed(1) + ' billion years ago' : (l.from >= 1000 ? num.format(l.to) : l.to < 10 ? l.to : num.format(l.to)) + ' million years ago'));
  let shownLayer = -1;
  const time = {
    draw(g, w, ht, t) {
      const Hl = ht * .38 * dig.span, mid = ht * .42, y = p => mid + (p - dig.p) * Hl, top = y(0), mix = (c, d, k) => c.map((v, i) => v * k + d[i] * (1 - k));
      const bg = g.createLinearGradient(0, top - ht * .6, 0, top); bg.addColorStop(0, '#050a1a'); bg.addColorStop(.65, '#1a2a56'); bg.addColorStop(1, '#8a6a6e'); g.fillStyle = bg; g.fillRect(0, 0, w, ht);
      if (top > 0) for (const [x, yy, r, a] of dust) { const q = top - ht * .1 - yy * ht * .8; if (q > 0) { g.fillStyle = rgba(INK, a * .8); g.fillRect(x * w, q, r, r); } }
      const edge = (i, x) => wave(x / w * 3 + i * 1.3, i * 1.9) * Math.min(20, Hl * .055) + (i ? Math.sin(x / w * 2.2 + i) * 8 : 0), step = Math.max(8, w / 70);
      LAYERS.forEach((l, i) => {
        const y0 = y(i), y1 = y(i + 1); if (y1 < -40 || y0 > ht + 40) return;
        const path = (off, k) => { g.beginPath(); for (let x = 0; x <= w + step; x += step) { const e = edge(i, x) * (1 - k) + edge(i + 1, x) * k; x ? g.lineTo(x, off + e) : g.moveTo(x, off + e); } };
        const near = 1 - clamp(Math.abs(dig.p - i - .5) - .3, 0, 1), body = g.createLinearGradient(0, y0, 0, y1), base = mix(l.color, [.30, .19, .15], .4);
        body.addColorStop(0, rgba(mix(base, NAVY, .74 + .2 * near))); body.addColorStop(.55, rgba(mix(base, NAVY, .5 + .22 * near))); body.addColorStop(1, rgba(mix(base, NAVY, .34 + .14 * near)));
        path(y0, 0); g.lineTo(w + step, ht + 60); g.lineTo(0, ht + 60); g.closePath(); g.fillStyle = body; g.fill();
        for (let k = 1; k < 7; k++) { path(y0 + (y1 - y0) * k / 7, k / 7); g.strokeStyle = k % 2 ? rgba(l.color, .10 + .06 * near) : rgba(NAVY, .3); g.lineWidth = k % 3 ? 1 : 2.4; g.stroke(); }
        for (const [x, q, r, c] of GRAINS[i]) { const yy = y0 + (y1 - y0) * q + edge(i, x * w) * (1 - q); if (yy > -4 && yy < ht + 4) { g.fillStyle = c > .5 ? rgba(l.color, .16 + .2 * near) : rgba(NAVY, .4); g.beginPath(); g.ellipse(x * w, yy, r * 1.7, r, 0, 0, TAU); g.fill(); } }
        path(y0, 0); g.strokeStyle = rgba(mix(l.color, [1, 1, 1], .7), i ? .55 : .95); g.lineWidth = i ? 1.4 : 2.4; g.stroke();
        const ty = (y0 + y1) / 2, a = clamp(1.25 - Math.abs(ty - mid) / (ht * .5), 0, 1) * clamp((ht * .84 - ty) / (ht * .08), 0, 1);
        if (a > .02) { g.textAlign = 'left'; g.globalAlpha = a; g.fillStyle = rgba(INK); g.font = font(clamp(w * .085, 30, 58), 'serif', 400); g.fillText(l.name, clamp(w * .06, 18, 60), ty); g.font = font(clamp(w * .032, 12.5, 16), 'sans', 500); g.fillStyle = rgba(INK, .82); g.fillText(span(l), clamp(w * .06, 18, 60) + 2, ty + clamp(w * .055, 22, 32)); g.globalAlpha = 1; }
      });
      for (const ma of A.time.EXTINCTIONS) {
        const p = pAt(ma), i = Math.floor(p), yy = y(p); if (yy < -30 || yy > ht + 30) continue;
        const pts = q => { g.beginPath(); for (let x = 0; x <= w + step; x += step) { const e = edge(i, x) * (1 - (p - i)) + edge(i + 1, x) * (p - i); x ? g.lineTo(x, yy + e + q) : g.moveTo(x, yy + e + q); } };
        const heat = reduce ? .8 : .7 + .3 * Math.sin(t * 1.6 + ma); pts(0); g.strokeStyle = 'rgba(255,120,60,' + (.22 * heat).toFixed(3) + ')'; g.lineWidth = 12; g.stroke(); g.strokeStyle = 'rgba(255,170,100,' + (.9 * heat).toFixed(3) + ')'; g.lineWidth = 2; g.stroke();
        g.textAlign = 'left'; g.font = font(11.5, 'sans', 600); g.fillStyle = 'rgba(255,206,164,.95)'; g.fillText('Mass extinction, ' + num.format(ma) + ' million years ago', clamp(w * .06, 18, 60) + 2, yy + edge(i, w * .2) * (1 - (p - i)) + edge(i + 1, w * .2) * (p - i) - 11);
      }
      // Down the side: all of Earth's history drawn to scale, and where you are in it.
      const bx = w - 24, by = ht * .08, bh = ht * .56; for (const l of LAYERS) { g.fillStyle = rgba(mix(l.color, [.30, .19, .15], .62)); g.fillRect(bx, by + bh * l.to / AGE, 7, Math.max(.6, bh * (l.from - l.to) / AGE)); }
      const ma = dig.p <= 0 ? 0 : maAt(dig.p), my = by + bh * ma / AGE; g.beginPath(); g.moveTo(bx - 3, my); g.lineTo(bx - 11, my - 5.5); g.lineTo(bx - 11, my + 5.5); g.closePath(); g.fillStyle = rgba(INK); g.fill();
      const i = clamp(Math.floor(dig.p), 0, LAYERS.length - 1); caption(dig.p < .12 ? 'You are here' : years(ma), dig.p < .12 ? 'The Holocene. Dig down to go back in time' : 'On a one-day clock of Earth, ' + clock(ma));
      if (i !== shownLayer) { shownLayer = i; time.panel(); }
    },
    move(dx, dy, w, ht) { dig.p = clamp(dig.p - dy / (ht * .38 * dig.span), 0, LAYERS.length - .5); },
    zoom(f) { dig.span = clamp(dig.span * f, .45, 1.5); },
    tap(x, y, w, ht) { const p = dig.p + (y - ht * .42) / (ht * .38 * dig.span); if (p > 0) digTo(Math.floor(clamp(p, 0, LAYERS.length - 1)) + .5); },
    reset() { dig.span = 1; digTo(.02); },
    panel() {
      const i = Math.max(0, shownLayer), l = LAYERS[i];
      info.replaceChildren(h('article', { class: 'obs-card vis-card' }, h('span', { class: 'obs-kicker', text: i < 12 ? 'Period' : 'Eon' }), h('h3', { text: l.name }), h('p', { text: l.text }),
        h('div', { class: 'card-foot' }, h('a', { class: 'go', href: 'index.html#geology', text: 'Go to Geology' }), i ? h('button', { type: 'button', class: 'another', text: 'Up', 'aria-label': 'Up to the ' + LAYERS[i - 1].name, onclick: () => digTo(i - .5) }) : null, i < LAYERS.length - 1 ? h('button', { type: 'button', class: 'another', text: 'Deeper', 'aria-label': 'Down to the ' + LAYERS[i + 1].name, onclick: () => digTo(i + 1.5) }) : null)));
    }
  };
  const clock = ma => { const s = Math.min(86399, Math.round(86400 * (1 - ma / AGE))), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return ((hh + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (hh === 23 && mm > 50 ? ':' + String(ss).padStart(2, '0') : '') + (hh < 12 ? ' am' : ' pm'); };
  function digTo(p) { const a = dig.p; flyWith(clamp(Math.abs(p - a) * .7, .5, 1.6), k => { dig.p = a + (p - a) * k; }); }

  // =====================================================================
  // One picture, one set of controls
  // =====================================================================
  const VIEWS = { atlas, sky, time }, speed = { x: 0, y: 0 }, keys = new Set(), fingers = new Map();
  let held = false, pinch = 0, travelled = 0, lastMove = 0;
  const moving = () => held || glide.on || keys.size > 0 || Math.abs(speed.x) + Math.abs(speed.y) > .08;
  const shift = (dx, dy) => { VIEWS[view].move(dx, dy, stage.w, stage.h); wake(); };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); held = true; stopGlide(); speed.x = speed.y = 0; if (fingers.size === 1) travelled = 0; pinch = 0; });
  canvas.addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId); if (!was) return;
    const dx = e.clientX - was[0], dy = e.clientY - was[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]); travelled += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) VIEWS[view].zoom(d / pinch); pinch = d; shift(dx / 2, dy / 2); return; }
    speed.x = speed.x * .5 + dx * .5; speed.y = speed.y * .5 + dy * .5; lastMove = performance.now(); shift(dx, dy);
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId)) return; pinch = 0; if (fingers.size) return; held = false;
    if (performance.now() - lastMove > 90 || reduce) speed.x = speed.y = 0;
    if (travelled < 8 && e.type === 'pointerup') { const r = canvas.getBoundingClientRect(); VIEWS[view].tap(e.clientX - r.left, e.clientY - r.top, stage.w, stage.h); } wake();
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (view === 'time' && !e.ctrlKey) { stopGlide(); shift(0, -e.deltaY * .6); } else { VIEWS[view].zoom(Math.exp(-e.deltaY * .0016)); wake(); } }, { passive: false });
  const typing = e => e.target.closest?.('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey;
  addEventListener('keydown', e => {
    if (H.tab() !== 'visualise' || typing(e)) return; const k = e.key.toLowerCase();
    if ('ijkl'.includes(k) && k.length === 1) { e.preventDefault(); stopGlide(); keys.add(k); wake(); }
    else if (k === '+' || k === '=') { VIEWS[view].zoom(1.2); wake(); } else if (k === '-') { VIEWS[view].zoom(1 / 1.2); wake(); }
  });
  addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); wake(); }); addEventListener('blur', () => keys.clear());
  let before = 0;
  H.ticks.push(t => {
    const dt = Math.min(.05, t - before); before = t; if (H.tab() !== 'visualise' || !stage) return;
    glideStep?.();
    if (keys.size) { const v = 420 * dt, x = (keys.has('j') ? 1 : 0) - (keys.has('l') ? 1 : 0), y = (keys.has('i') ? 1 : 0) - (keys.has('k') ? 1 : 0); shift(x * v, y * v); }
    if (!held && Math.abs(speed.x) + Math.abs(speed.y) > .08) { const f = Math.exp(-dt * 4.2); shift(speed.x, speed.y); speed.x *= f; speed.y *= f; }
  });
  $('#vis-in').addEventListener('click', () => { VIEWS[view].zoom(1.35); wake(); });
  $('#vis-out').addEventListener('click', () => { VIEWS[view].zoom(1 / 1.35); wake(); });
  $('#vis-home').addEventListener('click', () => { speed.x = speed.y = 0; VIEWS[view].reset(); wake(); });

  const LABEL = { atlas: 'The Earth, lit as it is right now. Move it with I, J, K and L.', sky: 'Tonight’s sky. Look around with I, J, K and L.', time: 'Layers of rock, one for each age of the Earth. Move up and down with I and K.' };
  const started = new Set();
  function show(id) {
    view = id; stopGlide(); speed.x = speed.y = 0; lastT = null;
    document.querySelectorAll('#vis-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === id)));
    canvas.setAttribute('aria-label', LABEL[id]); canvas.dataset.view = id;
    if (id === 'time') shownLayer = -1; else VIEWS[id].panel();
    if (!started.has(id)) { started.add(id); if (id === 'atlas') { loadRelief(); if (earth.wonder < 0) flyTo(H.place().lon, H.place().lat * .7, 1, 2.6); } if (id === 'sky') { const s = readSky(), c = s.cons[0]; if (c) { look.az = c.az + 50; look.alt = 30; } sky.first(); } }
    H.home.view = id; H.saveHome(); wake();
  }
  document.querySelectorAll('#vis-switch button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
  H.openers.visualise = (detail, first) => {
    if (first) stage = H.stage(canvas, (g, w, ht, t, s) => VIEWS[view].draw(g, w, ht, t, s), { gl: true });
    if (detail?.wonder >= 0) { earth.wonder = detail.wonder; show('atlas'); visit(detail.wonder); }
    else if (VIEWS[detail]) show(detail); else if (first) show(VIEWS[H.home.view] ? H.home.view : 'atlas'); wake();
  };
  H.vis = { earth, look, dig, view: () => view };
})();
