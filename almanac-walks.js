// The "How it works" card on Home's Today tab, loaded after almanac-data.js.
// Each one is a short, visual guide in four steps with four practice questions; reading it to the end lets
// those questions onto the recall sheet. A different one shows each day and "Another one" steps through the rest.
//
// Every walkthrough brings its own draw(g, w, h, t, c) for the canvas, where t is the page clock in seconds and
// c = { step, st (seconds since this step appeared), pal (theme colours), rgba, font, reduce }.
// With reduced motion the page draws one still frame per step, so every step also reads well when st is large.
(() => {
  'use strict';
  const A = globalThis.lullAlmanac; if (!A || !A.walkthroughs) return;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, f) => a + (b - a) * f;
  // Hues that read on both dark and light themes.
  const C = { blue: [.36, .6, .93], amber: [.93, .64, .2], red: [.88, .36, .32], green: [.3, .7, .44], violet: [.6, .44, .88], pink: [.9, .46, .66], grey: [.55, .55, .58] };

  // ---------- Drawing helpers ----------
  const fs = h => clamp(h * .068, 10, 13);
  function text(g, c, s, x, y, o = {}) {
    g.font = c.font(o.size || 11, o.which || 'sans', o.weight || 600);
    g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic';
    g.fillStyle = o.color || c.rgba(c.pal.muted); g.fillText(s, x, y);
    g.textBaseline = 'alphabetic';
  }
  function arrow(g, x1, y1, x2, y2, color, width = 1.5, head = 7) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * .7, y2 - Math.sin(a) * head * .7); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - head * Math.cos(a - .42), y2 - head * Math.sin(a - .42)); g.lineTo(x2 - head * Math.cos(a + .42), y2 - head * Math.sin(a + .42)); g.closePath(); g.fill();
  }
  const dot = (g, x, y, r, color) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = color; g.fill(); };
  function ring(g, x, y, r, color, width = 1, dash) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
  function line(g, pts, color, width = 1.2, dash) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
  function box(g, x, y, w, h, r, fill, stroke, width = 1) {
    g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  const ink = c => c.rgba(c.pal.ink), muted = (c, a = .8) => c.rgba(c.pal.muted, a), gold = (c, a = 1) => c.rgba(c.pal.accent2, a);
  // A smooth hump that starts at s, peaks after r, then fades: used for response curves.
  const hump = (x, s, r, peak) => { const d = x - s; return d <= 0 ? 0 : peak * (d / r) * Math.exp(1 - d / r); };

  // =====================================================================
  // Biology · How a vaccine trains your immune system
  // =====================================================================
  function spike(g, x, y, a, s, color) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s * .5); g.lineTo(s, 0); g.lineTo(0, s * .5); g.closePath(); g.fillStyle = color; g.fill(); g.restore(); }
  function germ(g, c, x, y, r, rot, ghost) {
    for (let k = 0; k < 8; k++) { const a = rot + k * TAU / 8; spike(g, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, a, r * .5, c.rgba(C.amber, ghost ? .95 : 1)); }
    if (ghost) ring(g, x, y, r, c.rgba(C.red, .7), 1.3, [3, 3]);
    else { dot(g, x, y, r, c.rgba(C.red, .85)); dot(g, x - r * .3, y - r * .25, r * .18, c.rgba([1, 1, 1], .25)); }
  }
  function bcell(g, c, x, y, r, shape, lit) {
    if (lit) { const gl = g.createRadialGradient(x, y, r * .6, x, y, r * 2); gl.addColorStop(0, gold(c, .45)); gl.addColorStop(1, gold(c, 0)); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2, 0, TAU); g.fill(); }
    dot(g, x, y, r, c.rgba(C.blue, lit ? .55 : .25)); ring(g, x, y, r, c.rgba(C.blue, .9), 1.3);
    const s = r * .7, ty = y - r; g.strokeStyle = lit ? gold(c) : c.rgba(C.blue, .9); g.lineWidth = 2; g.beginPath();
    if (shape === 'tri') { g.moveTo(x - s * .55, ty - s); g.lineTo(x, ty); g.lineTo(x + s * .55, ty - s); }
    else if (shape === 'sq') { g.moveTo(x - s * .5, ty - s); g.lineTo(x - s * .5, ty); g.lineTo(x + s * .5, ty); g.lineTo(x + s * .5, ty - s); }
    else g.arc(x, ty - s * .5, s * .5, 0, Math.PI);
    g.stroke();
  }
  function antibody(g, x, y, a, s, color) {
    g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = color; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, s); g.lineTo(0, 0); g.lineTo(-s * .55, -s * .6); g.moveTo(0, 0); g.lineTo(s * .55, -s * .6); g.stroke(); g.restore(); g.lineCap = 'butt';
  }
  const vaccine = {
    id: 'vaccines', title: 'How a vaccine trains your immune system', deck: 'Vaccines', station: 'index.html#biology', stationName: 'Biology',
    steps: [
      ['A harmless preview', 'A vaccine carries a harmless version or piece of a germ: a weakened or killed virus, one of its proteins, or genetic instructions for making that protein. It does not give you the disease, but it shows your immune system what the germ looks like.'],
      ['Find the right fit', 'Your body has millions of different B cells and T cells, each with receptors of its own shape. Only the few whose receptors happen to fit the germ\'s shapes are switched on.'],
      ['Build an army', 'The matching cells multiply. B cells become plasma cells that pour out antibodies, proteins that latch onto the germ and mark it for destruction. This first response takes one to two weeks.'],
      ['Remember', 'Some of those cells stay on as memory cells, often for years. If the real germ arrives, they recognise it straight away and the response is faster and stronger, often before you feel ill.']
    ],
    cards: [
      ['What does a vaccine show your immune system?', 'A harmless version or piece of a germ', ['A full-strength dose of the disease', 'A ready-made memory cell', 'A course of antibiotics']],
      ['Which cells make antibodies?', 'B cells, once they become plasma cells', ['Red blood cells', 'Nerve cells', 'Platelets']],
      ['What do antibodies do?', 'Latch onto a germ and mark it for destruction', ['Carry oxygen to the germ', 'Feed the immune cells', 'Copy the germ\'s DNA']],
      ['Why does a vaccinated person fight off the real germ faster?', 'Memory cells recognise it straight away', ['The vaccine stays in the blood for ever', 'The germ is always weaker the second time', 'The body raises its temperature in advance']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h);
      if (step === 0) {
        germ(g, c, w * .25, h * .46, h * .16, t * .3, false);
        text(g, c, 'THE GERM', w * .25, h * .86, { size: f, color: ink(c) }); text(g, c, 'can make you ill', w * .25, h * .86 + f + 3, { size: f - 1 });
        arrow(g, w * .41, h * .46, w * .56, h * .46, muted(c, .6), 1.5);
        germ(g, c, w * .74, h * .46, h * .16, -t * .2, true);
        for (let k = 0; k < 5; k++) { const a = t * .5 + k * 1.3; spike(g, w * .74 + Math.cos(a) * h * .3, h * .46 + Math.sin(a * 1.3) * h * .3, a * 2, h * .07, c.rgba(C.amber, .9)); }
        text(g, c, 'THE VACCINE', w * .74, h * .86, { size: f, color: gold(c) }); text(g, c, 'same shapes, no disease', w * .74, h * .86 + f + 3, { size: f - 1 });
      } else if (step === 1) {
        const shapes = ['sq', 'round', 'tri', 'sq', 'round'], y = h * .72, r = h * .1;
        const fall = ease((st - .3) / 1.6), match = fall >= 1;
        shapes.forEach((s, k) => bcell(g, c, w * (.14 + k * .18), y, r, s, s === 'tri' && match));
        for (let k = 0; k < 4; k++) { const x = w * (.2 + k * .2) + Math.sin(t + k) * 8, yy = h * .16 + Math.cos(t * 1.3 + k) * 6; if (k !== 1) spike(g, x, yy, Math.PI / 2, h * .07, c.rgba(C.amber, .7)); }
        const tx = w * .5, ty = lerp(h * .1, y - r - h * .07 * .7 - 1, fall);
        spike(g, tx, ty, Math.PI / 2, h * .07 * .7 / .7 * .7, c.rgba(C.amber));
        text(g, c, match ? 'A fit! This B cell switches on' : 'Which receptor fits the spike?', w * .5, h * .07 + f * .4, { size: f, color: match ? gold(c) : muted(c) });
      } else if (step === 2) {
        const n = c.reduce ? 8 : clamp(1 + Math.floor(st * 2.5), 1, 8), r = h * .075;
        for (let k = 0; k < n; k++) bcell(g, c, w * (.1 + (k % 4) * .1), h * (.34 + Math.floor(k / 4) * .34), r, 'tri', k === 0);
        const gx = w * .8, gy = h * .5, gr = h * .12; germ(g, c, gx, gy, gr, t * .15, false);
        const stuck = c.reduce ? 8 : clamp(Math.floor((st - 1) * 2), 0, 8);
        for (let k = 0; k < stuck; k++) { const a = k * TAU / 8 + t * .15 + TAU / 16; antibody(g, gx + Math.cos(a) * gr * 1.75, gy + Math.sin(a) * gr * 1.75, a - Math.PI / 2, h * .06, gold(c)); }
        if (n > 2) for (let k = 0; k < 7; k++) { const p = (t * .35 + k / 7) % 1, x = lerp(w * .45, gx - gr * 2, p), y = gy + Math.sin(k * 2.1) * h * .25 * (1 - p); antibody(g, x, y, Math.PI / 2 + Math.sin(t + k) * .3, h * .05, gold(c, .9 * (1 - p * .5))); }
        text(g, c, 'clones of the matching cell', w * .25, h * .93, { size: f }); text(g, c, 'antibodies tag the germ', w * .78, h * .93, { size: f });
      } else {
        const x0 = w * .1, x1 = w * .94, y0 = h * .82, y1 = h * .12, X = v => lerp(x0, x1, v), Y = v => lerp(y0, y1, v);
        line(g, [[x0, y1], [x0, y0], [x1, y0]], muted(c, .7), 1.2);
        text(g, c, 'antibodies', x0 + 4, y1 + 4, { size: f - 1, align: 'left' }); text(g, c, 'time →', x1, y0 + f + 4, { size: f - 1, align: 'right' });
        const v1 = .06, v2 = .56, curve = v => hump(v, v1, .12, .24) + hump(v, v2, .05, .86), reveal = c.reduce ? 1 : ease(st / 3.2);
        for (const [v, lab, col] of [[v1, 'vaccine', gold(c)], [v2, 'real germ', c.rgba(C.red)]]) { line(g, [[X(v), y0], [X(v), y1 + f * 1.4]], col, 1, [3, 4]); text(g, c, lab, X(v), y0 + f + 4, { size: f - 1, color: col }); }
        const pts = []; for (let k = 0; k <= 160; k++) { const v = k / 160; if (v > reveal) break; pts.push([X(v), Y(curve(v))]); }
        if (pts.length > 1) { line(g, pts, gold(c), 2.4); }
        if (reveal > .32) text(g, c, 'slow and small', X(.2), Y(.3), { size: f - 1, align: 'left' });
        if (reveal > .75) text(g, c, 'memory: fast and strong', X(.66), Y(.82), { size: f - 1, align: 'left', color: gold(c) });
      }
    }
  };

  // =====================================================================
  // Astronomy · How a giant star becomes a black hole
  // =====================================================================
  let rays = null;
  function bendRays(w, h, cx, cy, rh) {
    const key = w + 'x' + h; if (rays && rays.key === key) return rays;
    const v = w * .012, mu = 1.1 * rh * v * v, list = [];
    for (const b of [-5.2, -3.8, -2.9, -2, -1, 1, 2, 2.9, 3.8, 5.2]) {
      let x = w * .02, y = cy + b * rh, vx = v, vy = 0; const pts = [[x, y]]; let caught = false;
      for (let i = 0; i < 600; i++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy); if (r < rh) { caught = true; break; }
        const a = mu / (r * r); vx -= a * dx / r; vy -= a * dy / r;
        const s = Math.hypot(vx, vy); vx *= v / s; vy *= v / s; // light keeps its speed
        x += vx; y += vy; pts.push([x, y]); if (x > w * 1.02 || y < -h * .1 || y > h * 1.1) break;
      }
      list.push({ pts, caught });
    }
    return (rays = { key, list });
  }
  const star = {
    id: 'black-holes', title: 'How a giant star becomes a black hole', deck: 'Black holes', station: 'index.html#astronomy', stationName: 'Astronomy',
    steps: [
      ['A balancing act', 'A star is a tug of war. Gravity pulls its gas inward, while the heat from nuclear fusion in its core pushes outward. For millions of years the two stay in balance.'],
      ['The fuel runs out', 'A star roughly 20 or more times heavier than the Sun fuses heavier and heavier elements in layers, until its core is iron. Fusing iron releases no energy, so the core loses its support.'],
      ['Collapse', 'With nothing holding it up, the core falls in on itself in under a second. The outer layers can be blasted away in a supernova, while the core keeps shrinking.'],
      ['The point of no return', 'Squeezed small enough, the core\'s gravity becomes so strong that not even light can escape from inside a boundary called the event horizon. For 10 Suns\' worth of mass it is only about 60 km across.']
    ],
    cards: [
      ['Which two things balance each other inside a star?', 'Gravity pulling in and fusion heat pushing out', ['Magnetism and friction', 'Light and sound', 'Spin and solar wind']],
      ['Why does a giant star\'s core lose its support once it is iron?', 'Fusing iron releases no energy', ['Iron cannot get hot', 'Iron turns into a gas', 'Iron pushes against gravity']],
      ['What can happen to the outer layers as the core collapses?', 'They are blasted away in a supernova', ['They freeze into a planet', 'They become a comet', 'Nothing; they stay still']],
      ['What is the event horizon?', 'The boundary beyond which not even light escapes', ['The star\'s outer layer of gas', 'The edge of the galaxy', 'Where fusion begins']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), cx = w * .5, cy = h * .5, R = h * .34;
      const sun = (r, a = 1) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, c.rgba([1, .95, .75], a)); gr.addColorStop(.6, c.rgba([1, .7, .3], a)); gr.addColorStop(1, c.rgba([.9, .35, .15], a * .9)); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); };
      if (step === 0 || step === 1) {
        const r = R * (step === 0 ? 1 + .02 * Math.sin(t * 2) : 1);
        if (step === 0) sun(r);
        else {
          const layers = [['H', 1, [.95, .45, .2]], ['He', .82, [.96, .6, .25]], ['C', .66, [.95, .75, .35]], ['O', .52, [.6, .8, .9]], ['Si', .38, [.6, .6, .85]], ['Fe', .24, [.55, .55, .58]]];
          const roomy = r * .14 > f; layers.forEach(([lab, k, col], i) => { dot(g, cx, cy, r * k, c.rgba(col, .95)); if (roomy || i === 5) text(g, c, lab, cx, i === 5 ? cy : cy - r * k + r * .08, { size: f - 1, color: 'rgba(20,20,30,.8)', base: 'middle' }); });
          if (!roomy) text(g, c, 'H · He · C · O · Si · Fe', w * .06, h * .2 + f + 4, { size: f - 2, align: 'left' });
          text(g, c, 'iron core', cx + R * 1.25, cy + R * .9, { size: f, align: 'left', color: ink(c) });
          line(g, [[cx + R * .2, cy + R * .15], [cx + R * 1.2, cy + R * .85]], muted(c, .6), 1);
        }
        const push = step === 0 ? 1 : 1 - ease(st / 2.2);
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + TAU / 16, ca = Math.cos(a), sa = Math.sin(a);
          arrow(g, cx + ca * R * 1.45, cy + sa * R * 1.45, cx + ca * R * 1.08, cy + sa * R * 1.08, c.rgba(C.blue, .95), 2);
          if (push > .02) { const a2 = a + TAU / 16; arrow(g, cx + Math.cos(a2) * R * .3, cy + Math.sin(a2) * R * .3, cx + Math.cos(a2) * R * .86, cy + Math.sin(a2) * R * .86, c.rgba([1, 1, 1], .9 * push), 2); }
        }
        text(g, c, 'gravity pulls in', w * .06, h * .2, { size: f, align: 'left', color: c.rgba(C.blue) });
        text(g, c, step === 0 ? 'heat pushes out' : w < 500 ? 'no push from core' : 'no more push from the core', w * .94, h * .2, { size: f, align: 'right', color: step === 0 ? gold(c) : c.rgba(C.red) });
      } else if (step === 2) {
        const p = c.reduce ? 3.2 : st % 6, fall = ease(p / .7), blast = ease((p - .6) / 3);
        if (blast > 0) for (let k = 0; k < 60; k++) { const a = k * TAU / 60 + Math.sin(k * 7.3) * .08, r = R * (.9 + blast * (1.3 + .25 * Math.sin(k * 3.1))); dot(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .9, 3, c.rgba([1, .65 + .3 * Math.sin(k), .3], 1 - blast * .5)); }
        if (blast < .3) sun(R * (1 - fall * .15), 1 - blast * 3);
        const flash = Math.max(0, 1 - Math.abs(p - .7) * 3); if (flash > 0) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); gr.addColorStop(0, c.rgba([1, 1, .9], flash)); gr.addColorStop(1, c.rgba([1, 1, .9], 0)); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R * 1.6, 0, TAU); g.fill(); }
        const rc = lerp(R * .24, 3, fall); dot(g, cx, cy, rc, c.rgba([.55, .55, .6])); ring(g, cx, cy, rc + 2, gold(c, .8), 1.2);
        text(g, c, p < .7 ? 'the core falls in' : 'supernova: outer layers blast away', cx, h * .95, { size: f, color: ink(c) });
        if (p >= .7) text(g, c, 'core keeps shrinking', cx, cy - 12, { size: f - 1, color: gold(c) });
      } else {
        const rh = h * .12; const { list } = bendRays(w, h, cx, cy, rh);
        for (const r of list) line(g, r.pts, r.caught ? c.rgba(C.red, .3) : gold(c, .35), 1);
        for (const [k, r] of list.entries()) { const n = r.pts.length, i = Math.floor(((t * .25 + k * .13) % 1) * n), p = r.pts[Math.min(n - 1, i)]; dot(g, p[0], p[1], 2.6, r.caught ? c.rgba(C.red) : gold(c)); }
        const gl = g.createRadialGradient(cx, cy, rh, cx, cy, rh * 1.7); gl.addColorStop(0, gold(c, .5)); gl.addColorStop(1, gold(c, 0)); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, rh * 1.7, 0, TAU); g.fill();
        dot(g, cx, cy, rh, '#000'); ring(g, cx, cy, rh, gold(c, .9), 1.2, [3, 3]);
        text(g, c, 'event horizon', cx, cy + rh + f + 6, { size: f, color: ink(c) });
        text(g, c, 'passing light is bent', w * .97, h * .08, { size: f - 1, align: 'right', color: gold(c) });
        text(g, c, 'too close: it never escapes', w * .97, h * .08 + f + 3, { size: f - 1, align: 'right', color: c.rgba(C.red) });
      }
    }
  };

  // =====================================================================
  // Astronomy · How the Moon makes the tides
  // =====================================================================
  function ocean(g, c, x, y, re, am, thm, as = 0, ths = 0) {
    g.beginPath();
    for (let k = 0; k <= 120; k++) { const p = k / 120 * TAU, r = re * (1.12 + am * Math.cos(2 * (p - thm)) + as * Math.cos(2 * (p - ths))); g.lineTo(x + Math.cos(p) * r, y + Math.sin(p) * r); }
    g.closePath(); g.fillStyle = c.rgba(C.blue, .45); g.fill(); g.strokeStyle = c.rgba(C.blue, .9); g.lineWidth = 1.2; g.stroke();
    dot(g, x, y, re, c.rgba(C.green, .75));
  }
  const moonAt = (g, c, x, y, r) => { dot(g, x, y, r, c.rgba([.85, .85, .82])); dot(g, x - r * .3, y - r * .2, r * .22, 'rgba(0,0,0,.12)'); };
  const tides = {
    id: 'tides', title: 'How the Moon makes the tides', deck: 'Tides', station: 'index.html#astronomy', stationName: 'Astronomy',
    steps: [
      ['A pull that weakens with distance', 'The Moon\'s gravity pulls on the whole Earth, but it pulls harder on the side facing the Moon and more weakly on the far side, about 12,700 km further away.'],
      ['Two bulges', 'That difference stretches the oceans into two bulges: one on the side facing the Moon, and one on the far side, where the water is pulled least. These bulges are the high tides.'],
      ['Earth turns underneath', 'As Earth spins, a coast is carried through both bulges, so most places get two high tides and two low tides. The Moon moves on in its orbit meanwhile, so the cycle takes about 24 hours 50 minutes.'],
      ['Spring and neap tides', 'The Sun raises smaller tides too. At new and full Moon the Sun and Moon line up and their tides add into big spring tides. At the quarter Moons they pull at right angles, giving gentler neap tides.']
    ],
    cards: [
      ['Why does the Moon stretch Earth\'s oceans?', 'It pulls harder on the near side than on the far side', ['It pushes the water away', 'It warms the near side', 'It blocks the Sun\'s pull']],
      ['How many tidal bulges are there at once?', 'Two, on opposite sides of Earth', ['One, under the Moon', 'Four, one per ocean', 'None; the land moves instead']],
      ['About how long does a cycle of two high tides take?', 'About 24 hours 50 minutes', ['Exactly 12 hours', 'About a week', 'About a month']],
      ['When do spring tides happen?', 'At new and full Moon, when Sun and Moon line up', ['Only in spring', 'At the quarter Moons', 'When the Moon is farthest away']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), re = h * .19;
      if (step < 2) {
        const ex = w * .34, ey = h * .5, mx = w * .88;
        ocean(g, c, ex, ey, re, step === 1 ? .2 * ease(st / 1.5) : 0, 0); moonAt(g, c, mx, ey, h * .07);
        if (step === 0) {
          for (const [px, len, lab] of [[ex - re * 1.12, .55, 'weakest'], [ex, .75, ''], [ex + re * 1.12, 1, 'strongest']]) { arrow(g, px, ey, px + len * w * .14, ey, gold(c), 2.2); if (lab) text(g, c, lab, px + len * w * .07, ey - 10, { size: f - 1, color: gold(c) }); }
          text(g, c, 'far side', ex - re * 1.2, ey + re + f + 6, { size: f - 1 }); text(g, c, 'near side', ex + re * 1.2, ey + re + f + 6, { size: f - 1 });
          text(g, c, 'MOON', mx, ey + h * .07 + f + 4, { size: f - 1 });
        } else {
          const b = ease(st / 1.5);
          text(g, c, 'high tide', ex + re * 1.5, ey - re * .75, { size: f, color: gold(c, b) }); text(g, c, 'high tide', ex - re * 1.5, ey - re * .75, { size: f, color: gold(c, b) });
          text(g, c, 'low tide', ex, ey - re * 1.25, { size: f - 1 }); text(g, c, 'low tide', ex, ey + re * 1.25 + f, { size: f - 1 });
          for (const s of [-1, 1]) arrow(g, ex + s * re * 1.3, ey + re * .25, ex + s * re * (1.3 + .35 * b), ey + re * .25, muted(c, .7), 1.4, 5);
        }
      } else if (step === 2) {
        const ex = w * .24, ey = h * .5, spin = c.reduce ? 2.4 : t * .9;
        ocean(g, c, ex, ey, re, .2, 0); moonAt(g, c, w * .95, ey, h * .05);
        const px = ex + Math.cos(-spin) * re, py = ey + Math.sin(-spin) * re; dot(g, px, py, 4.5, gold(c)); ring(g, px, py, 7, gold(c, .6), 1.2);
        text(g, c, 'your coast', px, py - 11, { size: f - 1, color: gold(c) });
        const gx0 = w * .5, gx1 = w * .88, gy = h * .5, ga = h * .22;
        line(g, [[gx0, gy], [gx1, gy]], muted(c, .3), 1); text(g, c, 'sea level at your coast', (gx0 + gx1) / 2, h * .14, { size: f - 1 });
        const pts = []; for (let k = 0; k <= 120; k++) { const ph = -spin + (k / 120) * TAU * 1.0; pts.push([gx1 - (k / 120) * (gx1 - gx0), gy - ga * Math.cos(2 * ph)]); }
        line(g, pts, c.rgba(C.blue), 2); dot(g, gx1, gy - ga * Math.cos(-2 * spin), 4, gold(c));
        text(g, c, 'high', gx0 - 4, gy - ga + 4, { size: f - 2, align: 'right' }); text(g, c, 'low', gx0 - 4, gy + ga + 4, { size: f - 2, align: 'right' });
        text(g, c, '← one day: two highs, two lows', gx1, h * .94, { size: f - 1, align: 'right' });
      } else {
        const ex = w * .56, ey = h * .5, th = c.reduce ? 0 : t * .45, mr = h * .38;
        const sg = g.createRadialGradient(0, ey, 0, 0, ey, h * .5); sg.addColorStop(0, c.rgba([1, .9, .55])); sg.addColorStop(.5, c.rgba([1, .75, .3], .9)); sg.addColorStop(1, c.rgba([1, .7, .3], 0)); g.fillStyle = sg; g.fillRect(0, 0, w * .25, h);
        text(g, c, 'SUN', w * .04, h * .1, { size: f, align: 'left', color: ink(c) });
        ring(g, ex, ey, mr, muted(c, .3), 1, [2, 4]);
        const mx = ex + Math.cos(th) * mr, my = ey + Math.sin(th) * mr;
        ocean(g, c, ex, ey, re * .85, .2, th, .09, 0); moonAt(g, c, mx, my, h * .055);
        const al = Math.abs(Math.cos(th));
        const lab = al > .92 ? ['spring tide', 'Sun and Moon in line'] : al < .38 ? ['neap tide', 'Sun and Moon at right angles'] : null;
        if (lab) { text(g, c, lab[0], w * .97, h * .1, { size: f + 1, align: 'right', color: gold(c) }); text(g, c, lab[1], w * .97, h * .1 + f + 4, { size: f - 1, align: 'right' }); }
      }
    }
  };

  // =====================================================================
  // Geology · How an earthquake happens
  // =====================================================================
  const quake = {
    id: 'earthquakes', title: 'How an earthquake happens', deck: 'Earthquakes', station: 'index.html#geology', stationName: 'Geology',
    steps: [
      ['Plates on the move', 'Earth\'s outer shell is broken into plates that creep past each other by a few centimetres a year, roughly as fast as your fingernails grow.'],
      ['Stuck and straining', 'Where two plates meet, along a fault, the rocks grip each other. The plates keep moving anyway, so the rock near the fault bends and stores up strain, often for decades or centuries.'],
      ['Snap', 'When the strain overcomes the friction, the fault slips suddenly, sometimes by several metres in seconds. The point underground where the slip starts is the focus; the spot on the surface directly above is the epicentre.'],
      ['Waves spread out', 'The stored energy races out as seismic waves. P waves squeeze and stretch the rock and arrive first; slower S waves shake it side to side. The gap between them tells a seismometer how far away the quake was.']
    ],
    cards: [
      ['How fast do tectonic plates move?', 'A few centimetres a year', ['A few metres a day', 'A kilometre a year', 'They never move']],
      ['What builds up along a stuck fault?', 'Strain in the bending rock', ['Lava', 'Groundwater', 'Magnetism']],
      ['What is the epicentre?', 'The point on the surface above where the slip starts', ['The deepest point of the fault', 'The seismometer that records it', 'The edge of a continent']],
      ['Which seismic waves arrive first?', 'P waves', ['S waves', 'Surface waves', 'All arrive together']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), fx = w * .5, fy = h * .5, D = h * .22, L = w * .1;
      g.fillStyle = c.rgba(C.amber, .1); g.fillRect(w * .03, h * .06, fx - w * .03, h * .88); g.fillStyle = c.rgba(C.green, .1); g.fillRect(fx, h * .06, w * .47, h * .88);
      const slide = c.reduce ? 0 : t * 6;
      for (let k = 0; k < 16; k++) { const yy = ((k * 37 + slide) % (h * .88)) + h * .06, yy2 = ((k * 53 - slide) % (h * .88) + h * .88) % (h * .88) + h * .06; dot(g, w * (.06 + (k % 5) * .085), yy, 1.6, muted(c, .35)); dot(g, w * (.56 + (k % 5) * .085), yy2, 1.6, muted(c, .35)); }
      const jag = []; for (let k = 0; k <= 10; k++) jag.push([fx + (k % 2 ? 3 : -3), h * .06 + k * h * .088]); line(g, jag, c.rgba(C.red, .9), 1.6);
      text(g, c, 'FAULT', fx + 8, h * .13, { size: f - 1, align: 'left', color: c.rgba(C.red) });
      if (step === 0) { arrow(g, w * .25, h * .88, w * .25, h * .6, gold(c), 2.4); arrow(g, w * .75, h * .6, w * .75, h * .88, gold(c), 2.4); text(g, c, 'a few cm', w * .25 - 10, h * .76, { size: f, align: 'right', color: gold(c) }); text(g, c, 'a year', w * .25 - 10, h * .76 + f + 2, { size: f, align: 'right', color: gold(c) }); text(g, c, 'a few cm', w * .75 + 10, h * .76, { size: f, align: 'left', color: gold(c) }); text(g, c, 'a year', w * .75 + 10, h * .76 + f + 2, { size: f, align: 'left', color: gold(c) }); }
      // The fence across the fault shows the strain.
      let amt = 0, snapped = 0;
      if (step === 1) amt = c.reduce ? 1 : ease(st / 3);
      if (step === 2) { amt = 1; snapped = c.reduce ? 1 : ease((st - .5) / .3); }
      if (step === 3) { amt = 1; snapped = 1; }
      const pts = []; for (let k = 0; k <= 100; k++) { const x = lerp(w * .06, w * .94, k / 100), bent = D / 2 * Math.tanh((x - fx) / L) * amt, off = D / 2 * (x >= fx ? 1 : -1); pts.push([x, fy + lerp(bent, off, snapped)]); }
      const left = pts.filter(p => p[0] < fx), right = pts.filter(p => p[0] >= fx);
      for (const part of [left, right]) { line(g, part, ink(c), 2); for (let k = 0; k < part.length; k += 6) line(g, [[part[k][0], part[k][1] - 5], [part[k][0], part[k][1] + 5]], ink(c), 1.2); }
      if (step === 1) { const gl = g.createRadialGradient(fx, fy, 0, fx, fy, L * 1.4); gl.addColorStop(0, gold(c, .45 * amt)); gl.addColorStop(1, gold(c, 0)); g.fillStyle = gl; g.fillRect(fx - L * 1.4, fy - L * 1.4, L * 2.8, L * 2.8); text(g, c, 'locked: the fence bends', fx, h * .93 - 4, { size: f, color: gold(c) }); }
      if (step === 2) {
        const fl = Math.max(0, 1 - Math.abs(st - .6) * 1.5);
        if (!c.reduce && fl > 0) for (let k = 0; k < 12; k++) { const a = k * TAU / 12; line(g, [[fx + Math.cos(a) * 8, fy + Math.sin(a) * 8], [fx + Math.cos(a) * (14 + 30 * fl), fy + Math.sin(a) * (14 + 30 * fl)]], gold(c, fl), 2); }
        dot(g, fx, fy, 5, gold(c)); text(g, c, 'epicentre', fx + 10, fy - 10, { size: f, align: 'left', color: gold(c) });
        // Cross-section inset: focus underground, epicentre above.
        const bx = w * .66, by = h * .6, bw = w * .3, bh = h * .32; box(g, bx, by, bw, bh, 6, c.rgba(c.pal.bg, .85), muted(c, .5));
        line(g, [[bx + 6, by + bh * .22], [bx + bw - 6, by + bh * .22]], ink(c), 1.4); line(g, [[bx + bw / 2, by + bh * .22], [bx + bw / 2, by + bh - 4]], c.rgba(C.red), 1.2, [3, 3]);
        dot(g, bx + bw / 2, by + bh * .7, 4, gold(c)); dot(g, bx + bw / 2, by + bh * .22, 3, gold(c));
        text(g, c, 'focus', bx + bw / 2 + 7, by + bh * .7 + 4, { size: f - 2, align: 'left', color: gold(c) }); text(g, c, 'epicentre', bx + bw / 2 + 6, by + bh * .22 - 4, { size: f - 2, align: 'left' });
      }
      if (step === 3) {
        const p = c.reduce ? 1.4 : st % 4.5, vp = w * .17, vs = w * .1;
        for (const [v, col, lab] of [[vp, C.blue, 'P'], [vs, C.red, 'S']]) { const r = p * v; if (r < w * .7) { ring(g, fx, fy, r, c.rgba(col, .9 * (1 - r / (w * .7))), 2); text(g, c, lab, fx + r * .7 + 4, fy - r * .7, { size: f, color: c.rgba(col), align: 'left' }); } }
        dot(g, fx, fy, 4, gold(c));
        const sx = w * .88, sy = h * .2, dist = Math.hypot(sx - fx, sy - fy);
        g.beginPath(); g.moveTo(sx, sy - 7); g.lineTo(sx + 7, sy + 5); g.lineTo(sx - 7, sy + 5); g.closePath(); g.fillStyle = ink(c); g.fill();
        const tx0 = w * .06, tx1 = w * .44, ty = h * .88, T = 4.5, tp = dist / vp, ts = dist / vs, tr = [];
        for (let k = 0; k <= 200; k++) { const tt = k / 200 * T; if (tt > p) break; let a = 0; if (tt > tp) a += 3 * Math.exp(-(tt - tp) * 2) * Math.sin(tt * 60); if (tt > ts) a += 9 * Math.exp(-(tt - ts) * 1.6) * Math.sin(tt * 34); tr.push([lerp(tx0, tx1, k / 200), ty + a]); }
        box(g, tx0 - 6, ty - 16, tx1 - tx0 + 12, 30, 5, c.rgba(c.pal.bg, .8), muted(c, .4)); if (tr.length > 1) line(g, tr, ink(c), 1.2);
        text(g, c, 'P', lerp(tx0, tx1, tp / T), ty - 19, { size: f - 1, color: c.rgba(C.blue) }); text(g, c, 'S', lerp(tx0, tx1, ts / T), ty - 19, { size: f - 1, color: c.rgba(C.red) });
        text(g, c, 'seismometer', sx, sy + 18, { size: f - 1 });
      }
    }
  };

  // =====================================================================
  // Biology · How a cell reads DNA to build a protein
  // =====================================================================
  const CODING = 'ATGGCTTCAGGATAA', TEMPLATE = 'TACCGAAGTCCTATT', MRNA = CODING.replace(/T/g, 'U');
  const AMINO = [['Met', C.violet], ['Ala', C.blue], ['Ser', C.green], ['Gly', C.amber], ['stop', C.red]];
  const BASE = { A: C.green, T: C.red, U: C.red, G: C.amber, C: C.blue };
  function letters(g, c, s, x0, sp, y, f, alpha = 1, upto = s.length) { for (let i = 0; i < Math.min(upto, s.length); i++) { box(g, x0 + i * sp - sp * .42, y - f * .75, sp * .84, f * 1.5, 3, c.rgba(BASE[s[i]], .28 * alpha)); text(g, c, s[i], x0 + i * sp, y, { size: f, which: 'mono', weight: 700, base: 'middle', color: c.rgba(c.pal.ink, alpha) }); } }
  function ribosome(g, c, x, y, s) { g.fillStyle = c.rgba(C.violet, .3); g.strokeStyle = c.rgba(C.violet, .9); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y - s * .55, s * 1.05, s * .62, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y + s * .5, s * .9, s * .38, 0, 0, TAU); g.fill(); g.stroke(); }
  const protein = {
    id: 'dna-protein', title: 'How a cell reads DNA to build a protein', deck: 'DNA to protein', station: 'index.html#biology', stationName: 'Biology',
    steps: [
      ['Copy the recipe', 'In the nucleus, an enzyme called RNA polymerase unzips a stretch of DNA and copies one gene into a strand of messenger RNA. RNA uses the letter U where DNA uses T.'],
      ['Carry it out', 'The messenger RNA leaves the nucleus and meets a ribosome, the cell\'s protein-building machine.'],
      ['Read it in threes', 'The ribosome reads the RNA three letters at a time. Each three-letter codon stands for one amino acid, and a transfer RNA carrying the right one docks against it.'],
      ['Fold it up', 'The amino acids are linked into a chain until a stop codon ends it. Real proteins are often hundreds of amino acids long, and the chain folds into a precise 3D shape that decides its job.']
    ],
    cards: [
      ['What is the working copy of a gene called?', 'Messenger RNA', ['Transfer DNA', 'A ribosome', 'A chromosome']],
      ['Which letter does RNA use in place of DNA\'s T?', 'U (uracil)', ['A (adenine)', 'G (guanine)', 'C (cytosine)']],
      ['How many RNA letters make one codon?', 'Three', ['One', 'Two', 'Twenty']],
      ['What decides what a protein does?', 'The 3D shape its chain folds into', ['Its colour', 'How old it is', 'Which nucleus made it']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = clamp(h * .062, 9, 12), sp = Math.min(w * .8 / 16, f * 2.1), x0 = w * .55 - sp * 7;
      if (step === 0) {
        const open = c.reduce ? 1 : ease(st / 1.2), n = c.reduce ? 15 : clamp(Math.floor((st - 1) * 5), 0, 15), mid = h * .5;
        letters(g, c, CODING, x0, sp, mid - f * 1.2 - open * h * .2, f); letters(g, c, TEMPLATE, x0, sp, mid + f * 1.2 + open * h * .2, f);
        if (open < .5) for (let i = 0; i < 15; i++) line(g, [[x0 + i * sp, mid - f * .4], [x0 + i * sp, mid + f * .4]], muted(c, .5 * (1 - open * 2)), 1);
        letters(g, c, MRNA, x0, sp, mid + f * .3, f, 1, n);
        if (n < 15 && open > .9) { g.fillStyle = gold(c, .35); g.beginPath(); g.ellipse(x0 + n * sp, mid + f * .3, sp * 1.3, f * 1.8, 0, 0, TAU); g.fill(); }
        text(g, c, 'DNA', x0 - sp * .8, mid - f * 1.2 - open * h * .2 + 4, { size: f, align: 'right' }); text(g, c, 'DNA', x0 - sp * .8, mid + f * 1.2 + open * h * .2 + 4, { size: f, align: 'right' });
        if (n > 0) text(g, c, 'mRNA', x0 - sp * .8, mid + f * .3 + 4, { size: f, align: 'right', color: gold(c) });
        text(g, c, n >= 15 ? 'a copy of the gene, with U in place of T' : 'RNA polymerase copies the gene', w / 2, h * .95, { size: f, color: gold(c) });
      } else if (step === 1) {
        const nx = w * .2, ny = h * .5, nr = h * .4;
        ring(g, nx, ny, nr, c.rgba(C.blue, .7), 1.4, [5, 4]); g.fillStyle = c.rgba(C.blue, .07); g.beginPath(); g.arc(nx, ny, nr, 0, TAU); g.fill();
        text(g, c, 'NUCLEUS', nx, ny - nr + f + 6, { size: f - 1, color: c.rgba(C.blue) });
        const go = c.reduce ? 1 : ease(st / 2.6), rx = w * .52, sx = lerp(nx - sp * 4, rx - sp * .6, go);
        ribosome(g, c, rx, ny, h * .17);
        letters(g, c, MRNA, sx, sp * .62, ny, f * .8);
        text(g, c, 'RIBOSOME', rx, ny - h * .3, { size: f - 1, color: c.rgba(C.violet) });
        if (go > .95) text(g, c, 'the start codon, AUG, enters a ribosome', rx, h * .95, { size: f, color: gold(c) });
      } else if (step === 2) {
        const y = h * .66, i = c.reduce ? 3 : Math.floor(st / 1.5) % 5, ph = c.reduce ? 1 : (st % 1.5) / 1.5, rx = x0 + (i * 3 + 1) * sp;
        ribosome(g, c, rx, y, h * .16); letters(g, c, MRNA, x0, sp, y, f);
        box(g, x0 + i * 3 * sp - sp * .5, y - f, sp * 3, f * 2, 4, null, gold(c), 2);
        const [aa, col] = AMINO[i], dock = ease(ph / .5), ty = lerp(h * .02, y - f * 3.2, dock);
        if (aa !== 'stop') {
          line(g, [[rx, ty], [rx, ty + h * .1]], c.rgba(C.pink, .9), 3); dot(g, rx, ty, f * .9, c.rgba(col)); text(g, c, aa, rx + f * 1.2, ty + 4, { size: f, align: 'left', color: ink(c) });
          text(g, c, 'tRNA', rx - f * 1.2, ty + h * .08, { size: f - 1, align: 'right', color: c.rgba(C.pink) });
        } else text(g, c, 'STOP: the chain is released', rx, h * .2, { size: f + 1, color: c.rgba(C.red) });
        // The growing chain hangs from the dock, newest link nearest the ribosome.
        const dx = rx, dyk = y - f * 3.2, chain = []; for (let k = i - 1; k >= 0; k--) chain.push([dx - (i - k) * f * 1.9, dyk - (i - k) * f * .9, AMINO[k][1]]);
        if (chain.length) line(g, [[dx, aa === 'stop' ? dyk : ty], ...chain.map(p => [p[0], p[1]])], muted(c, .7), 2);
        chain.forEach(([px, py, col]) => dot(g, px, py, f * .8, c.rgba(col)));
        text(g, c, 'codon ' + (i + 1) + ': ' + MRNA.slice(i * 3, i * 3 + 3) + ' → ' + aa, w * .97, h * .1, { size: f, align: 'right', color: gold(c) });
      } else {
        const fold = c.reduce ? 1 : ease((st % 6) / 2.5) * (1 - ease(((st % 6) - 5) / .8)), N = 18, cols = [C.violet, C.blue, C.green, C.amber, C.pink, C.red];
        const pts = []; for (let k = 0; k < N; k++) {
          const sx = w * .08 + k * (w * .84 / (N - 1)), sy = h * .5;
          const a = k * .78, r = h * (.1 + .22 * (1 - k / N)), fx = w * .5 + Math.cos(a) * r + (k % 3 - 1) * 4, fy = h * .5 + Math.sin(a) * r * .8;
          pts.push([lerp(sx, fx, fold), lerp(sy, fy, fold)]);
        }
        line(g, pts, muted(c, .7), 2); pts.forEach(([x, y], k) => dot(g, x, y, f * .7, c.rgba(cols[(k * 7) % 6])));
        text(g, c, fold > .8 ? 'folded: its shape is its job' : 'a chain of amino acids', w / 2, h * .95, { size: f, color: gold(c) });
      }
    }
  };

  // =====================================================================
  // Economics · How inflation shrinks your money
  // =====================================================================
  function axes(g, c, x0, y0, x1, y1) { line(g, [[x0, y1], [x0, y0], [x1, y0]], muted(c, .6), 1.1); }
  const inflation = {
    id: 'inflation', title: 'How inflation shrinks your money', deck: 'Inflation', station: 'index.html#economics', stationName: 'Economics',
    steps: [
      ['Prices creep up', 'Inflation is a rise in the general level of prices. At 3% a year, a basket of shopping that costs 100 today costs 103 next year, and about 134 after ten years.'],
      ['Each note buys less', 'A 100 note still says 100, but it buys less every year. At 3% inflation prices double in about 24 years, so the same note then buys only half as much.'],
      ['Why prices rise', 'Prices tend to rise when spending grows faster than the economy can produce goods: more money chasing the same things. Rising costs, such as dearer energy, can push prices up too.'],
      ['Central banks lean against it', 'Many central banks aim for about 2% a year. When inflation runs hot they raise interest rates, which makes borrowing dearer, cools spending, and over a year or two slows price rises.']
    ],
    cards: [
      ['What is inflation?', 'A rise in the general level of prices', ['A fall in all prices', 'A rise in one shop\'s prices', 'Growth of the stock market']],
      ['At 3% inflation, about how long until prices double?', 'About 24 years', ['3 years', '100 years', 'They never double']],
      ['Which of these tends to push prices up?', 'Spending growing faster than output', ['Goods getting cheaper to make', 'Everyone saving more', 'Higher interest rates']],
      ['What do central banks usually do to cool inflation?', 'Raise interest rates', ['Cut interest rates', 'Print more money', 'Ban price rises']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), x0 = w * .1, x1 = w * .95, y0 = h * .82, y1 = h * .14;
      if (step === 0) {
        axes(g, c, x0, y0, x1, y1); const n = c.reduce ? 11 : clamp(Math.floor(st * 3) + 1, 1, 11), bw = (x1 - x0) / 11;
        for (let k = 0; k < n; k++) { const v = 100 * 1.03 ** k, bh = (v / 140) * (y0 - y1); box(g, x0 + k * bw + bw * .18, y0 - bh, bw * .64, bh, 3, k === n - 1 ? gold(c, .9) : c.rgba(C.blue, .55)); }
        const last = 100 * 1.03 ** (n - 1); text(g, c, Math.round(last) + '', x0 + (n - 1) * bw + bw / 2, y0 - (last / 140) * (y0 - y1) - 6, { size: f, color: gold(c) });
        text(g, c, 'year 0', x0 + bw / 2, y0 + f + 4, { size: f - 1 }); text(g, c, 'year 10', x0 + 10.5 * bw, y0 + f + 4, { size: f - 1 });
        text(g, c, 'price of the same basket, 3% a year', x0 + 6, y1 - 2, { size: f - 1, align: 'left' });
      } else if (step === 1) {
        axes(g, c, x0, y0, x1, y1); const X = n => lerp(x0, x1, n / 40), Y = v => lerp(y0, y1, v / 100);
        const pts = []; for (let n = 0; n <= 40; n++) pts.push([X(n), Y(100 / 1.03 ** n)]); line(g, pts, c.rgba(C.blue), 2.2);
        line(g, [[X(24), y0], [X(24), Y(50)], [x0, Y(50)]], gold(c, .8), 1, [3, 4]); text(g, c, 'half after 24 years', X(24) - 6, Y(50) + f + 4, { size: f, align: 'right', color: gold(c) });
        const n = c.reduce ? 10 : (st * 4) % 40, v = 100 / 1.03 ** n; dot(g, X(n), Y(v), 4.5, gold(c));
        const nw = w * .16 * Math.sqrt(v / 100), nh = nw * .5; box(g, w * .84 - nw / 2, h * .26 - nh / 2, nw, nh, 3, c.rgba(C.green, .35), c.rgba(C.green), 1.2); text(g, c, '100', w * .84, h * .26 + 4, { size: Math.max(8, f * Math.sqrt(v / 100)), color: ink(c) });
        text(g, c, 'year ' + Math.floor(n), w * .84, h * .26 + w * .045 + f, { size: f - 1 }); text(g, c, 'buys ' + Math.round(v) + '%', w * .84, h * .26 + w * .045 + 2 * f + 2, { size: f - 1, color: ink(c) });
        text(g, c, 'what 100 buys, years from now →', x0 + 6, y1 - 2, { size: f - 1, align: 'left' });
      } else if (step === 2) {
        const grow = c.reduce ? 1 : ease((st % 5) / 3), money = Math.round(lerp(12, 24, grow)), goods = 12;
        const bx = (cx0, n, col, shape) => { for (let k = 0; k < n; k++) { const x = cx0 + (k % 6) * w * .045, y = h * .66 - Math.floor(k / 6) * h * .12; shape === 'coin' ? (dot(g, x, y, h * .045, c.rgba(col, .85)), ring(g, x, y, h * .03, 'rgba(0,0,0,.2)', 1)) : box(g, x - h * .04, y - h * .04, h * .08, h * .08, 2, c.rgba(col, .8)); } };
        bx(w * .06, money, C.amber, 'coin'); bx(w * .56, goods, C.blue, 'box');
        text(g, c, 'MONEY SPENT', w * .17, h * .88, { size: f, color: ink(c) }); text(g, c, 'GOODS MADE', w * .67, h * .88, { size: f, color: ink(c) });
        text(g, c, '÷', w * .48, h * .55, { size: f * 2, color: muted(c) });
        text(g, c, 'average price ≈ ' + (money / goods).toFixed(1) + '×', w * .5, h * .12, { size: f + 1, color: gold(c) });
      } else {
        axes(g, c, x0, y0, x1, y1); const X = v => lerp(x0, x1, v), Y = p => lerp(y0, y1, p / 10), reveal = c.reduce ? 1 : ease(st / 4);
        line(g, [[x0, Y(2)], [x1, Y(2)]], c.rgba(C.green, .9), 1.2, [5, 4]); text(g, c, '2% target', x1, Y(2) - 5, { size: f - 1, align: 'right', color: c.rgba(C.green) });
        const infl = v => 2 + 6 * Math.exp(-(((v - .38) / .16) ** 2)) * (v < .38 ? 1 : 1), rate = v => .5 + 4.5 * ease((v - .36) / .25) - 1.5 * ease((v - .8) / .2);
        const pi = [], ri = []; for (let k = 0; k <= 100; k++) { const v = k / 100; if (v > reveal) break; pi.push([X(v), Y(infl(v))]); ri.push([X(v), Y(rate(v))]); }
        if (pi.length > 1) { line(g, pi, c.rgba(C.red), 2.2); line(g, ri, c.rgba(C.blue), 2.2); }
        text(g, c, 'inflation', x0 + 6, y1 - 2, { size: f, align: 'left', color: c.rgba(C.red) }); text(g, c, 'interest rate', x0 + w * .16, y1 - 2, { size: f, align: 'left', color: c.rgba(C.blue) });
        text(g, c, 'an illustration, not real data', x1, y0 + f + 4, { size: f - 2, align: 'right' });
      }
    }
  };

  // =====================================================================
  // History · How Gutenberg's press printed books
  // =====================================================================
  function sort(g, c, x, y, s, ch, mirror, col) {
    box(g, x - s / 2, y - s * .7, s, s * 1.4, 2, c.rgba(C.grey, .55), c.rgba(C.grey), 1);
    g.save(); g.translate(x, y); if (mirror) g.scale(-1, 1); text(g, c, ch, 0, s * .1, { size: s * .8, which: 'serif', weight: 700, base: 'middle', color: col || ink(c) }); g.restore();
  }
  const press = {
    id: 'printing-press', title: 'How Gutenberg\'s press printed books', deck: 'The printing press', station: 'index.html#history', stationName: 'History',
    steps: [
      ['Cast the letters', 'Around 1450 in Mainz, Johannes Gutenberg cast letters one at a time in a metal alloy, using a hand mould he could reuse. Thousands of identical pieces of type could be made quickly.'],
      ['Set the page', 'A compositor picked letters from a type case and lined them up in a holder, back to front and right to left, so they would print the right way round. The lines were locked together into a full page.'],
      ['Ink and press', 'The type was dabbed with oil-based ink, a damp sheet of paper laid on top, and a screw press, adapted from the presses used for wine and paper, squeezed it down evenly.'],
      ['Copies by the hundred', 'A press crew could print hundreds of sheets a day, far faster than a scribe copying by hand. Within 50 years printing had spread to hundreds of European towns and millions of books were in circulation.']
    ],
    cards: [
      ['Where and roughly when did Gutenberg print?', 'Mainz, around 1450', ['Venice, around 1300', 'London, around 1600', 'Paris, around 1200']],
      ['What was new about Gutenberg\'s type?', 'Single metal letters cast in a reusable mould', ['Whole pages carved into a wood block', 'Letters painted by hand', 'Letters made of glass']],
      ['Why was type set back to front?', 'So it printed the right way round', ['To save ink', 'To hide the text from rivals', 'Because Latin is read right to left']],
      ['Which machine did the printing press adapt?', 'The screw press used for wine and paper', ['The spinning wheel', 'The steam engine', 'The water mill']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), WORD = 'LEARN DAILY', s = Math.min(h * .14, w * .07);
      if (step === 0) {
        const mx = w * .25, my = h * .6;
        box(g, mx - w * .07, my - h * .18, w * .055, h * .36, 3, c.rgba(C.grey, .5), c.rgba(C.grey)); box(g, mx + w * .015, my - h * .18, w * .055, h * .36, 3, c.rgba(C.grey, .5), c.rgba(C.grey));
        const pour = c.reduce ? 0 : (st % 2) / 2;
        g.fillStyle = c.rgba(C.amber); g.beginPath(); g.moveTo(mx - w * .08, h * .08); g.lineTo(mx + w * .02, h * .08); g.lineTo(mx - w * .01, h * .2); g.lineTo(mx - w * .05, h * .2); g.closePath(); g.fill();
        if (pour < .6) for (let k = 0; k < 5; k++) dot(g, mx - w * .007, h * .22 + ((pour * 5 + k * .2) % 1) * h * .2, 2.4, c.rgba([1, .55, .2]));
        text(g, c, 'HAND MOULD', mx - w * .005, h * .95, { size: f - 1 });
        const n = c.reduce ? 11 : clamp(Math.floor(st * 2.5), 0, 11);
        for (let k = 0; k < n; k++) sort(g, c, w * .5 + (k % 6) * s * 1.25, h * .4 + Math.floor(k / 6) * s * 1.7, s, 'MOVABLETYPE'[k], false);
        text(g, c, 'identical letters, cast one by one', w * .7, h * .95, { size: f - 1, color: gold(c) });
      } else if (step === 1) {
        for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) box(g, w * .1 + k * w * .09, h * .08 + r * h * .14, w * .08, h * .12, 2, c.rgba(C.amber, .12), c.rgba(C.amber, .5));
        text(g, c, 'TYPE CASE', w * .5, h * .42, { size: f - 1 });
        const n = c.reduce ? WORD.length : clamp(Math.floor(st * 3), 0, WORD.length), sy = h * .66, s1 = Math.min(s, w * .8 / 12);
        box(g, w * .08, sy - s, w * .84, s * 2, 4, null, muted(c, .6), 1.2);
        // Set right to left with mirrored faces: the first letter of the word ends up on the right.
        for (let k = 0; k < n; k++) { if (WORD[k] !== ' ') sort(g, c, w * .5 + (WORD.length / 2 - k - .5) * s1 * 1.08, sy, s1, WORD[k], true); }
        text(g, c, 'COMPOSING STICK · letters are mirrored and set right to left', w * .5, h * .93, { size: f - 1, color: gold(c) });
      } else if (step === 2) {
        const p = c.reduce ? .55 : (st % 3.2) / 3.2, px = w * .34, bed = h * .76, pw = w * .5, s2 = Math.min(s * .7, pw / 12);
        const down = p < .25 ? 0 : p < .45 ? ease((p - .25) / .2) : p < .62 ? 1 : p < .8 ? 1 - ease((p - .62) / .18) : 0;
        line(g, [[px, h * .04], [px, h * .2 + down * h * .25]], muted(c), 3);
        for (let k = 0; k < 6; k++) line(g, [[px - 8, h * .06 + k * h * .03 + down * h * .04], [px + 8, h * .08 + k * h * .03 + down * h * .04]], muted(c, .8), 1.4);
        box(g, px - pw / 2, h * .2 + down * h * .25, pw, h * .1, 3, c.rgba(C.amber, .4), c.rgba(C.amber));
        text(g, c, 'PLATEN', px, h * .2 + down * h * .25 + h * .065, { size: f - 2, color: ink(c) });
        const paper = p < .2 ? 0 : 1;
        for (let k = 0; k < WORD.length; k++) if (WORD[k] !== ' ') sort(g, c, px + (WORD.length / 2 - k - .5) * s2 * 1.08, bed - s2 * .1, s2, WORD[k], true);
        if (p < .22) for (const sx of [-1, 1]) { const bx = px + sx * pw * .25, by = bed - s2 * 1.6 - Math.abs(Math.sin(p * 40)) * h * .08; dot(g, bx, by, h * .05, c.rgba([.25, .2, .2], .9)); line(g, [[bx, by], [bx, by - h * .12]], c.rgba(C.amber), 3); }
        if (paper) box(g, px - pw * .48, bed - s2 * .8 - 3, pw * .96, 3, 1, c.rgba([1, .98, .92], .95));
        if (p > .8) { const sx = w * .84, sy = h * .42; box(g, sx - w * .11, sy - h * .18, w * .22, h * .36, 3, c.rgba([1, .98, .92], .95), muted(c, .5)); text(g, c, WORD, sx, sy + 4, { size: Math.min(f, w * .018), which: 'serif', weight: 700, color: 'rgba(20,20,30,.9)' }); text(g, c, 'printed the', sx, sy + h * .26, { size: f - 1, color: gold(c) }); text(g, c, 'right way round', sx, sy + h * .26 + f + 2, { size: f - 1, color: gold(c) }); }
        if (p < .22) text(g, c, 'ink the type', px, h * .95, { size: f - 1, color: gold(c) }); else if (p < .8) text(g, c, 'paper down, press', px, h * .95, { size: f - 1, color: gold(c) });
      } else {
        const T = c.reduce ? 8 : st, hand = Math.min(3, 1 + Math.floor(T / 3)), pr = Math.min(36, Math.floor(T * 6));
        const stack = (x, n, scale) => { for (let k = 0; k < n; k++) box(g, x - w * .1, h * .78 - k * scale, w * .2, scale * .7, 1, c.rgba([1, .98, .92], .9), muted(c, .4), .6); };
        stack(w * .25, hand, h * .018); stack(w * .7, pr, h * .018);
        text(g, c, 'A SCRIBE', w * .25, h * .88, { size: f, color: ink(c) }); text(g, c, 'copies page by page', w * .25, h * .88 + f + 3, { size: f - 1 });
        text(g, c, 'A PRESS', w * .7, h * .88, { size: f, color: ink(c) }); text(g, c, 'prints sheet after sheet', w * .7, h * .88 + f + 3, { size: f - 1 });
        text(g, c, 'pages made in the same time', w * .5, h * .09, { size: f - 1 });
      }
    }
  };

  // =====================================================================
  // Literature · How a sonnet is built
  // =====================================================================
  const ENDS = [['day', 'A'], ['temperate', 'B'], ['May', 'A'], ['date', 'B'], ['shines', 'C'], ['dimm\'d', 'D'], ['declines', 'C'], ['untrimm\'d', 'D'], ['fade', 'E'], ['ow\'st', 'F'], ['shade', 'E'], ['grow\'st', 'F'], ['see', 'G'], ['thee', 'G']];
  const RHYME = { A: C.blue, B: C.amber, C: C.green, D: C.pink, E: C.violet, F: C.red, G: [.85, .7, .2] };
  const SYL = ['Shall', 'I', 'com', 'pare', 'thee', 'to', 'a', 'sum', 'mer\'s', 'day?'];
  function sonnetGrid(g, c, w, h, f, n, show, hiCol) {
    const cols = [[0, 4], [4, 8], [8, 12], [12, 14]], cw = w * .23;
    cols.forEach(([a, b], ci) => {
      const x = w * .03 + ci * (cw + w * .01);
      if (hiCol === ci) box(g, x - 4, h * .14, cw, h * .66, 8, gold(c, .12), gold(c, .7), 1.2);
      text(g, c, ci < 3 ? 'QUATRAIN ' + (ci + 1) : 'COUPLET', x + cw / 2 - 2, h * .1, { size: f - 2 });
      for (let i = a; i < b; i++) {
        if (i >= n) continue; const y = h * .22 + (i - a) * h * .15, len = cw * (.55 + .3 * Math.abs(Math.sin(i * 2.7)));
        if (!show) { box(g, x + f * 1.6, y - 3, len - f * 1.6, 6, 3, muted(c, .45)); text(g, c, String(i + 1), x + f * .7, y + 4, { size: f - 2, align: 'center' }); continue; }
        const [word, r] = ENDS[i]; box(g, x, y - f * .8, f * 1.6, f * 1.6, 4, c.rgba(RHYME[r], .85)); text(g, c, r, x + f * .8, y + 1, { size: f - 1, base: 'middle', color: '#fff' });
        text(g, c, word, x + f * 2.1, y + 4, { size: Math.min(f, (cw - f * 2.3) / 4.6), which: 'serif', align: 'left', color: ink(c) });
      }
    });
  }
  const sonnet = {
    id: 'sonnet', title: 'How a sonnet is built', deck: 'Sonnets', station: 'index.html#literature', stationName: 'Literature & Poetry',
    steps: [
      ['Fourteen lines', 'A sonnet is a poem of 14 lines. The form began in 13th-century Italy, and in English each line is usually iambic pentameter: ten syllables in five da-DUM beats.'],
      ['Hear the beat', 'Read the opening of Shakespeare\'s Sonnet 18 as five soft-strong pairs: shall I · com-PARE · thee TO · a SUM · mer\'s DAY. Natural speech rarely fits perfectly, and poets vary the beat for effect.'],
      ['The rhyme scheme', 'A Shakespearean sonnet rhymes ABAB CDCD EFEF GG: three four-line quatrains, then a rhyming couplet. Here are the last words of Sonnet 18\'s lines. An Italian (Petrarchan) sonnet splits into eight lines and six instead.'],
      ['The turn', 'Every sonnet changes direction somewhere, a moment called the volta. Italian sonnets turn at line 9. Shakespeare often turns there too, then saves a final twist for the couplet: "So long lives this, and this gives life to thee."']
    ],
    cards: [
      ['How many lines does a sonnet have?', '14', ['12', '10', '16']],
      ['How many syllables are in a line of iambic pentameter?', 'Ten, in five da-DUM beats', ['Five', 'Fourteen', 'Eight']],
      ['What is the rhyme scheme of a Shakespearean sonnet?', 'ABAB CDCD EFEF GG', ['AABB CCDD EEFF GG', 'ABBA ABBA CDE CDE', 'ABCD ABCD ABCD AB']],
      ['What is the volta in a sonnet?', 'The turn where the poem changes direction', ['The title', 'The opening line', 'A line that does not rhyme']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h);
      if (step === 0) { const n = c.reduce ? 14 : clamp(Math.floor(st * 5) + 1, 1, 14); sonnetGrid(g, c, w, h, f, n, false); text(g, c, n + (n === 1 ? ' line' : ' lines'), w * .5, h * .93, { size: f + 2, color: gold(c), which: 'serif' }); }
      else if (step === 1) {
        const beat = c.reduce ? -1 : Math.floor(st * 2.6) % 12, sw = w * .088, x0 = w * .5 - sw * 4.5, y = h * .52;
        SYL.forEach((s, k) => {
          const strong = k % 2 === 1, on = beat === k, x = x0 + k * sw, fz = Math.min(strong ? f + 3 : f, sw * (strong ? .4 : .34));
          box(g, x - sw * .42, y - h * (strong ? .32 : .18) - 10, sw * .84, h * (strong ? .12 : .05), 3, strong ? gold(c, on ? 1 : .55) : muted(c, on ? .9 : .35));
          text(g, c, s, x, y + (on ? -3 : 0), { size: fz, which: 'serif', weight: strong ? 700 : 500, color: on ? gold(c) : ink(c) });
          if (k % 2 === 1 && k < 9) line(g, [[x + sw * .5, y - h * .12], [x + sw * .5, y + h * .1]], muted(c, .35), 1, [2, 3]);
        });
        ['da', 'DUM'].forEach((s, i) => text(g, c, s, w * .06 + i * w * .07, h * .12, { size: i ? f + 1 : f - 1, color: i ? gold(c) : muted(c), align: 'left' }));
        text(g, c, 'five beats × two syllables = iambic pentameter', w * .5, h * .9, { size: f - 1 });
      } else { sonnetGrid(g, c, w, h, f, 14, true, step === 3 ? 3 : -1);
        if (step === 2) text(g, c, 'ABAB · CDCD · EFEF · GG', w * .5, h * .93, { size: f + 1, color: gold(c), which: 'serif' });
        else {
          const x9 = w * .03 + 2 * (w * .24), pulse = c.reduce ? 1 : .6 + .4 * Math.sin(t * 3);
          arrow(g, x9 - 4, h * .9, x9 + 4, h * .26, muted(c, .7), 1.2); text(g, c, w < 500 ? 'line 9: the turn' : 'line 9 turns: "But thy eternal summer shall not fade"', x9 + 4, h * .95, { size: f - 2, align: 'right' });
          text(g, c, 'VOLTA', w * .03 + 3 * (w * .24) + w * .11, h * .6, { size: f + 1, color: gold(c, pulse) }); text(g, c, 'the final twist', w * .03 + 3 * (w * .24) + w * .11, h * .6 + f + 4, { size: f - 1 });
        }
      }
    }
  };

  // =====================================================================
  // Politics · How votes become seats
  // =====================================================================
  const DISTRICTS = [[45, 35, 20], [40, 38, 22], [42, 30, 28], [36, 34, 30], [39, 31, 30], [44, 26, 30], [30, 45, 25], [28, 42, 30], [33, 36, 31], [43, 23, 34]];
  const PARTY = [C.blue, C.amber, C.green], PNAME = ['A', 'B', 'C'];
  const FPTP = [0, 0, 0]; DISTRICTS.forEach(d => FPTP[d.indexOf(Math.max(...d))]++);
  const PR = (() => { const tot = [0, 1, 2].map(p => DISTRICTS.reduce((a, d) => a + d[p], 0)), all = tot.reduce((a, b) => a + b), q = tot.map(v => v / all * 10), s = q.map(Math.floor); let left = 10 - s.reduce((a, b) => a + b); [0, 1, 2].sort((a, b) => (q[b] - s[b]) - (q[a] - s[a])).forEach(p => { if (left > 0) { s[p]++; left--; } }); return s; })();
  const SHARE = [0, 1, 2].map(p => DISTRICTS.reduce((a, d) => a + d[p], 0) / 10);
  function chamber(g, c, cx, cy, R, seats, label, f) {
    const pos = []; for (const [n, r] of [[4, R * .62], [6, R]]) for (let k = 0; k < n; k++) { const a = Math.PI - (k + .5) * Math.PI / n; pos.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r, a]); }
    pos.sort((a, b) => b[2] - a[2]);
    const list = []; seats.forEach((n, p) => { for (let k = 0; k < n; k++) list.push(p); });
    pos.forEach(([x, y], k) => dot(g, x, y, R * .13, c.rgba(PARTY[list[k]], .95)));
    text(g, c, label, cx, cy + f + 4, { size: f - 1, color: ink(c) }); text(g, c, seats.map((n, p) => PNAME[p] + ' ' + n).join(' · '), cx, cy + 2 * f + 8, { size: f - 1 });
  }
  const election = {
    id: 'votes-seats', title: 'How votes become seats', deck: 'Voting systems', station: 'index.html#politics', stationName: 'Politics',
    steps: [
      ['Same votes, different rules', 'An election turns votes into seats, and the rules for doing it matter as much as the votes. Here, one imaginary country of ten districts votes for parties A, B and C. Nationally A gets 38%, B 34% and C 28%.'],
      ['Winner takes the seat', 'Under first past the post, each district elects whoever gets the most votes, even if that is well under half. A wins seven districts, B three, and C, close behind everywhere, wins none.'],
      ['Seats to match votes', 'Under proportional representation, parties win seats in line with their national share of the vote. The same votes now give A four seats, B three and C three.'],
      ['The trade-off', 'First past the post often hands one party a majority and gives every area its own representative. Proportional systems mirror voters more closely but usually need coalitions to govern. Many countries mix the two.']
    ],
    cards: [
      ['Under first past the post, who wins a district?', 'The candidate with the most votes', ['Whoever passes 50%, always', 'The party with most seats nationally', 'The longest-serving candidate']],
      ['Under proportional representation, about 30% of the votes wins…', 'About 30% of the seats', ['No seats', 'Half the seats', 'One seat per district']],
      ['A party with 28% spread evenly, winning no district, gets how many seats under first past the post?', 'None', ['About 28% of them', 'One per district', 'Half of them']],
      ['What do proportional systems usually need to form a government?', 'Coalitions', ['A monarch', 'Exactly two parties', 'A new election every year']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h), cw = w * .085, ch = h * .3;
      if (step < 2) {
        const grow = c.reduce ? 1 : ease(st / 1.4);
        DISTRICTS.forEach((d, k) => {
          const x = w * .04 + (k % 5) * (cw + w * .01), y = h * .12 + Math.floor(k / 5) * (ch + h * .08), win = d.indexOf(Math.max(...d));
          box(g, x, y, cw, ch, 5, step === 1 ? c.rgba(PARTY[win], .25 * grow) : c.rgba(c.pal.muted, .06), step === 1 ? c.rgba(PARTY[win], .9) : muted(c, .4), step === 1 ? 1.6 : 1);
          d.forEach((v, p) => { const bh = (v / 50) * ch * .8 * grow; box(g, x + cw * (.14 + p * .26), y + ch * .92 - bh, cw * .2, bh, 2, c.rgba(PARTY[p], step === 1 && p !== win ? .35 : .95)); });
        });
        if (step === 0) {
          const bx = w * .62; SHARE.forEach((v, p) => { const y = h * (.22 + p * .2), bw = (v / 45) * w * .3 * grow; box(g, bx, y, bw, h * .1, 3, c.rgba(PARTY[p], .9)); text(g, c, 'Party ' + PNAME[p] + '  ' + v + '%', bx, y - 4, { size: f, align: 'left', color: ink(c) }); });
          text(g, c, 'NATIONAL VOTE', w * .62, h * .9, { size: f - 1, align: 'left' });
        } else chamber(g, c, w * .79, h * .62, h * .36, FPTP, 'first past the post', f);
        text(g, c, 'ten districts', w * .24, h * .97, { size: f - 1 });
      } else if (step === 2) {
        chamber(g, c, w * .26, h * .62, h * .36, PR, 'proportional', f);
        const bx = w < 500 ? w * .5 : w * .55; SHARE.forEach((v, p) => { const y = h * (.18 + p * .22); box(g, bx, y, (v / 45) * w * .3, h * .07, 2, c.rgba(PARTY[p], .9)); box(g, bx, y + h * .08, (PR[p] / 4.5) * w * .3, h * .07, 2, c.rgba(PARTY[p], .45), c.rgba(PARTY[p]), 1); text(g, c, PNAME[p] + ': ' + v + (w < 500 ? '% votes → ' : '% of votes → ') + PR[p] * 10 + (w < 500 ? '% seats' : '% of seats'), bx, y - 4, { size: f - 1, align: 'left', color: ink(c) }); });
      } else {
        chamber(g, c, w * .25, h * .56, h * .34, FPTP, 'first past the post', f); chamber(g, c, w * .75, h * .56, h * .34, PR, 'proportional', f);
        text(g, c, 'A alone has 7 of 10: a majority', w * .25, h * .1, { size: f - 1, color: gold(c) });
        text(g, c, 'no one has 6: parties must team up', w * .75, h * .1, { size: f - 1, color: gold(c) });
      }
    }
  };

  // =====================================================================
  // Music · How a string makes musical notes
  // =====================================================================
  function string(g, c, x0, x1, y, amp, n, ph, col, width = 2) {
    const pts = []; for (let k = 0; k <= 80; k++) { const u = k / 80; pts.push([lerp(x0, x1, u), y + amp * Math.sin(Math.PI * n * u) * Math.cos(ph)]); }
    line(g, pts, col, width); dot(g, x0, y, 3, muted(c)); dot(g, x1, y, 3, muted(c));
  }
  const strings = {
    id: 'string-notes', title: 'How a string makes musical notes', deck: 'Strings and harmony', station: 'index.html#music', stationName: 'Music',
    steps: [
      ['Pluck and vibrate', 'A plucked string swings back and forth hundreds of times a second. It pushes on the air, sending out waves of high and low pressure that your ears hear as sound.'],
      ['Shorter is higher', 'The faster a string vibrates, the higher the note. Halve its length and it vibrates twice as fast, giving the same note an octave higher. Tighter or lighter strings sound higher too.'],
      ['Many notes at once', 'A string also vibrates in halves, thirds and quarters at the same time as its whole length. These overtones, at 2, 3 and 4 times the base frequency, give each instrument its own colour.'],
      ['Why some notes blend', 'Notes whose frequencies form simple ratios share overtones and sound smooth together. An octave is 2:1 and a perfect fifth is 3:2, ratios the ancient Greek Pythagoreans worked out on a single string.']
    ],
    cards: [
      ['What happens to the pitch when you halve a string\'s length?', 'It rises an octave', ['It falls an octave', 'It stays the same', 'It goes silent']],
      ['What are overtones?', 'Extra vibrations at whole-number multiples of the base frequency', ['Echoes from the walls', 'Notes from a second string', 'Wrong notes']],
      ['What frequency ratio makes an octave?', '2:1', ['3:2', '4:3', '1:1']],
      ['What frequency ratio makes a perfect fifth?', '3:2', ['2:1', '5:4', '9:8']]
    ],
    draw(g, w, h, t, c) {
      const { step } = c, f = fs(h), om = c.reduce ? 0 : t * 9;
      if (step === 0) {
        string(g, c, w * .06, w * .5, h * .5, h * .18, 1, om, gold(c), 2.5);
        for (let r = 0; r < 7; r++) for (let k = 0; k < 22; k++) { const x0 = w * .56 + k * w * .019, x = x0 + 7 * Math.sin(x0 * .05 - om * .5); dot(g, x, h * (.24 + r * .087), 1.8, c.rgba(C.blue, .8)); }
        text(g, c, 'vibrating string', w * .28, h * .9, { size: f, color: ink(c) }); text(g, c, 'pressure waves in the air →', w * .77, h * .9, { size: f, color: ink(c) });
      } else if (step === 1) {
        string(g, c, w * .08, w * .88, h * .3, h * .1, 1, om, c.rgba(C.blue), 2.2); string(g, c, w * .08, w * .48, h * .7, h * .07, 1, om * 2, gold(c), 2.2);
        line(g, [[w * .48, h * .7], [w * .88, h * .7]], muted(c, .35), 1.5, [3, 4]);
        text(g, c, 'full length: base note, f', w * .48, h * .3 - h * .14, { size: f, color: ink(c) }); text(g, c, 'half length: 2f, one octave up', w * .28, h * .7 - h * .13, { size: f, color: gold(c) });
      } else if (step === 2) {
        for (let n = 1; n <= 4; n++) { const y = h * (.13 + (n - 1) * .23); string(g, c, w * .14, w * .9, y, h * .07, n, om * n, n === 1 ? gold(c) : c.rgba(C.blue, 1 - n * .12), 2); for (let k = 1; k < n; k++) dot(g, lerp(w * .14, w * .9, k / n), y, 3, c.rgba(C.red)); text(g, c, '×' + n, w * .07, y + 4, { size: f + 1, color: n === 1 ? gold(c) : ink(c) }); }
        text(g, c, 'red dots: nodes that stay still', w * .9, h * .99, { size: f - 2, align: 'right', color: c.rgba(C.red) });
      } else {
        const x0 = w * .08, x1 = w * .92, sc = c.reduce ? 0 : t * .6, wave = (y, a, ratio, col) => { const pts = []; for (let k = 0; k <= 200; k++) { const u = k / 200; pts.push([lerp(x0, x1, u), y + a * Math.sin((u * 4 + sc) * TAU * ratio / 2)]); } line(g, pts, col, 1.8); };
        wave(h * .18, h * .08, 2, c.rgba(C.blue)); wave(h * .42, h * .08, 3, c.rgba(C.green));
        const pts = []; for (let k = 0; k <= 300; k++) { const u = k / 300; pts.push([lerp(x0, x1, u), h * .74 + h * .07 * (Math.sin((u * 4 + sc) * TAU) + Math.sin((u * 4 + sc) * TAU * 1.5))]); } line(g, pts, gold(c), 2);
        for (let k = 0; k <= 2; k++) { const u = ((k * 2 - sc % 2) / 4 + 1) % 1, x = lerp(x0, x1, u); line(g, [[x, h * .58], [x, h * .92]], muted(c, .4), 1, [2, 3]); }
        text(g, c, 'lower note', x0, h * .06, { size: f - 1, align: 'left', color: c.rgba(C.blue) }); text(g, c, 'a fifth higher: 3 waves for every 2', x0, h * .3, { size: f - 1, align: 'left', color: c.rgba(C.green) });
        text(g, c, w < 500 ? 'together: repeats every 2 lower waves' : 'together: the shape repeats every 2 lower waves, so it sounds smooth', x0, h * .56, { size: f - 1, align: 'left', color: gold(c) });
      }
    }
  };

  // =====================================================================
  // Art · How painters create depth with perspective
  // =====================================================================
  function floorScene(g, c, w, h, hy, o) {
    const vx = w * .5, F = h * .9, eye = (h - hy) * .9 || 1;
    // Floor point X across, Z away from the viewer; the eye is eye/F world units above the floor.
    const p = (X, Z) => [vx + X * F / Z, hy + eye / Z];
    const Zs = []; for (let k = 0; k < 12; k++) Zs.push(1 + k * .5);
    const Xs = []; for (let k = -6; k <= 6; k++) Xs.push(k * .22);
    if (o.checker) for (let i = 0; i < Zs.length - 1; i++) for (let j = 0; j < Xs.length - 1; j++) if ((i + j) % 2 === 0) { const a = p(Xs[j], Zs[i]), b = p(Xs[j + 1], Zs[i]), cc = p(Xs[j + 1], Zs[i + 1]), d = p(Xs[j], Zs[i + 1]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...d); g.closePath(); g.fillStyle = c.rgba(C.amber, .2); g.fill(); }
    if (o.ortho) for (const X of Xs) { const reach = o.ortho === true ? 1 : o.ortho, a = p(X, Zs[0]); line(g, [a, [lerp(a[0], vx, reach), lerp(a[1], hy, reach)]], o.orthoCol || muted(c, .6), 1); }
    if (o.trans) for (const Z of Zs) line(g, [p(Xs[0], Z), p(Xs[Xs.length - 1], Z)], muted(c, .45), 1);
    if (o.cols) for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const Z = 1.2 + k * 1, [x, y] = p(side * 1.2, Z), H = 1.6 * F / Z * .5, cw = .14 * F / Z * .5; box(g, x - cw / 2, y - H, cw, H, 1, c.rgba(C.blue, .5), c.rgba(C.blue, .9), 1); }
    line(g, [[0, hy], [w, hy]], gold(c, .8), 1.2, [6, 4]);
    return { vx, p };
  }
  const perspective = {
    id: 'perspective', title: 'How painters create depth with perspective', deck: 'Perspective', station: 'index.html#art', stationName: 'Art & Architecture',
    steps: [
      ['Parallel lines meet', 'Stand on a long straight road and its edges seem to meet in the distance. In linear perspective, painters copy this: lines running straight away from you converge on a single vanishing point.'],
      ['The horizon is your eye level', 'The vanishing point sits on the horizon line, which is always at the viewer\'s eye level. Raise your eye and the horizon rises with it, showing more of the floor.'],
      ['Equal things shrink', 'Objects of the same size look smaller the further away they are, and equal spaces, like floor tiles, crowd closer together towards the horizon.'],
      ['A Renaissance method', 'Filippo Brunelleschi demonstrated the method in Florence around 1415, and Leon Battista Alberti wrote down the rules in 1435. Painters such as Masaccio used it to make flat walls look deep.']
    ],
    cards: [
      ['In linear perspective, where do lines running away from you meet?', 'At a vanishing point', ['At the corner of the frame', 'They never seem to meet', 'At the viewer\'s feet']],
      ['Where is the horizon line in a perspective drawing?', 'At the viewer\'s eye level', ['Always halfway up the picture', 'At the very top', 'Wherever the sky is bluest']],
      ['Equal floor tiles drawn in perspective look…', 'Closer together towards the horizon', ['Evenly spaced', 'Further apart in the distance', 'Upside down']],
      ['Who wrote down the rules of perspective in 1435?', 'Leon Battista Alberti', ['Leonardo da Vinci', 'Michelangelo', 'Rembrandt']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h);
      if (step === 0) {
        const hy = h * .32, reach = c.reduce ? 1 : ease(st / 2); const { vx } = floorScene(g, c, w, h, hy, { ortho: reach, orthoCol: gold(c, .8) });
        if (reach > .95) { dot(g, vx, hy, 5, gold(c)); ring(g, vx, hy, 10, gold(c, .5), 1.2); text(g, c, 'vanishing point', vx + 14, hy - 8, { size: f, align: 'left', color: gold(c) }); }
      } else if (step === 1) {
        const hy = h * (.32 + (c.reduce ? 0 : .16 * Math.sin(t * .8))); const { vx } = floorScene(g, c, w, h, hy, { ortho: true, trans: true });
        dot(g, vx, hy, 4, gold(c)); g.save(); g.translate(w * .06, hy); g.beginPath(); g.ellipse(0, 0, 11, 6, 0, 0, TAU); g.strokeStyle = ink(c); g.lineWidth = 1.4; g.stroke(); dot(g, 0, 0, 3, ink(c)); g.restore();
        text(g, c, 'your eye level = horizon', w * .06 + 16, hy - 8, { size: f, align: 'left', color: gold(c) });
      } else {
        const hy = h * .3, { vx } = floorScene(g, c, w, h, hy, { ortho: true, trans: true, checker: step === 3, cols: true });
        dot(g, vx, hy, 4, gold(c));
        if (step === 2) { text(g, c, 'same-size columns', w * .97, h * .1, { size: f, align: 'right', color: c.rgba(C.blue) }); text(g, c, 'tiles crowd towards the horizon', w * .97, h * .1 + f + 4, { size: f - 1, align: 'right' }); }
        else { box(g, w * .03, h * .04, w * .34, f * 2.4, 6, c.rgba(c.pal.bg, .8)); text(g, c, 'Brunelleschi c. 1415', w * .05, h * .04 + f + 1, { size: f - 1, align: 'left', color: ink(c) }); text(g, c, 'Alberti, On Painting, 1435', w * .05, h * .04 + f * 2.1, { size: f - 1, align: 'left' }); }
      }
    }
  };

  // =====================================================================
  // Philosophy · How a logical argument works
  // =====================================================================
  function euler(g, c, cx, cy, R, outer, inner, who, f, fly) {
    g.fillStyle = c.rgba(C.blue, .12); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); ring(g, cx, cy, R, c.rgba(C.blue), 1.4);
    const ix = cx + R * .15, iy = cy + R * .2, ir = R * .5; g.fillStyle = c.rgba(C.green, .2); g.beginPath(); g.arc(ix, iy, ir, 0, TAU); g.fill(); ring(g, ix, iy, ir, c.rgba(C.green), 1.4);
    text(g, c, outer, cx, cy - R * .62, { size: f, color: c.rgba(C.blue) }); text(g, c, inner, ix, iy - ir * .35, { size: f, color: c.rgba(C.green) });
    const sx = lerp(cx + R * 1.6, ix, fly), sy = lerp(cy - R * .9, iy + ir * .25, fly); dot(g, sx, sy, 5, gold(c)); text(g, c, who, sx, sy + f + 5, { size: f, color: gold(c) });
  }
  const logic = {
    id: 'syllogism', title: 'How a logical argument works', deck: 'Logic', station: 'index.html#philosophy', stationName: 'Philosophy',
    steps: [
      ['Premises and a conclusion', 'An argument gives reasons, called premises, for a conclusion. Aristotle studied one of the simplest kinds, the syllogism: all humans are mortal; Socrates is a human; so Socrates is mortal.'],
      ['Picture it as circles', 'Draw "mortal things" as a big circle with "humans" inside it. Socrates sits inside "humans", so he cannot help being inside "mortal things" too.'],
      ['Valid is about shape', 'An argument is valid when the conclusion has to be true if the premises are. "All cats are fish; Tom is a cat; so Tom is a fish" is valid, even though its first premise is false.'],
      ['Sound needs true premises', 'A sound argument is valid and has true premises, so its conclusion must be true. Logic checks the shape of the reasoning; checking the premises takes evidence.']
    ],
    cards: [
      ['What are the premises of an argument?', 'The reasons given for its conclusion', ['The conclusion itself', 'The objections to it', 'Its title']],
      ['Who first studied the syllogism in depth?', 'Aristotle', ['Descartes', 'Kant', 'Confucius']],
      ['"All cats are fish; Tom is a cat; so Tom is a fish." This argument is…', 'Valid but not sound', ['Sound', 'Invalid', 'True']],
      ['What makes an argument sound?', 'It is valid and its premises are true', ['It sounds convincing', 'It has exactly three lines', 'Most people agree with it']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h);
      if (step === 0) {
        const lines = [['All humans are mortal.', 'premise'], ['Socrates is a human.', 'premise'], ['So, Socrates is mortal.', 'conclusion']];
        lines.forEach(([s, k], i) => { const a = c.reduce ? 1 : ease((st - i * .8) / .6); if (a <= 0) return; const y = h * (.24 + i * .25) + (i === 2 ? h * .04 : 0); text(g, c, k.toUpperCase(), w * .2, y, { size: f - 2, align: 'right', color: i === 2 ? gold(c, a) : muted(c, a) }); text(g, c, s, w * .24, y, { size: f + 4, which: 'serif', align: 'left', color: c.rgba(c.pal.ink, a) }); });
        if (c.reduce || st > 1.7) line(g, [[w * .24, h * .62], [w * .8, h * .62]], muted(c, .6), 1.2);
      } else if (step === 1) { euler(g, c, w * .42, h * .52, h * .4, 'mortal things', 'humans', 'Socrates', f, c.reduce ? 1 : ease((st - .4) / 1.5)); }
      else if (step === 2) {
        euler(g, c, w * .36, h * .52, h * .4, 'fish', 'cats', 'Tom', f, c.reduce ? 1 : ease((st - .4) / 1.5));
        const a = c.reduce ? 1 : ease((st - 2) / .5);
        box(g, w * .7, h * .22, w * .26, h * .18, 6, c.rgba(c.pal.good, .15 * a), c.rgba(c.pal.good, a), 1.5); text(g, c, '✓ valid shape', w * .83, h * .33, { size: f + 1, color: c.rgba(c.pal.good, a) });
        box(g, w * .7, h * .52, w * .26, h * .18, 6, c.rgba(c.pal.bad, .15 * a), c.rgba(c.pal.bad, a), 1.5); text(g, c, '✗ false premise', w * .83, h * .63, { size: f + 1, color: c.rgba(c.pal.bad, a) });
      } else {
        const bw = w * .22, bh = h * .26, y = h * .37, items = [['valid shape', C.blue], ['true premises', C.green], ['SOUND', null]];
        items.forEach(([s, col], i) => { const x = w * (.04 + i * .33), a = c.reduce ? 1 : ease((st - i * .7) / .5); box(g, x, y, bw, bh, 8, col ? c.rgba(col, .18 * a) : gold(c, .2 * a), col ? c.rgba(col, a) : gold(c, a), 1.5); text(g, c, s, x + bw / 2, y + bh / 2 + 4, { size: f + (col ? 1 : 3), color: col ? c.rgba(c.pal.ink, a) : gold(c, a) }); });
        text(g, c, '+', w * .04 + bw + w * .055, y + bh / 2 + 6, { size: f * 1.6, color: muted(c) }); text(g, c, '=', w * .37 + bw + w * .055, y + bh / 2 + 6, { size: f * 1.6, color: muted(c) });
        if (c.reduce || st > 2) text(g, c, 'a sound argument\'s conclusion must be true', w * .5, h * .86, { size: f, color: gold(c) });
      }
    }
  };

  // =====================================================================
  // Mathematics · How Pythagoras' theorem works
  // =====================================================================
  function poly(g, pts, fill, stroke, width = 1.2) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); } }
  function gridSquare(g, c, o, ux, uy, n, col) { // o = corner, ux/uy = unit vectors along the sides
    poly(g, [o, [o[0] + ux[0] * n, o[1] + ux[1] * n], [o[0] + (ux[0] + uy[0]) * n, o[1] + (ux[1] + uy[1]) * n], [o[0] + uy[0] * n, o[1] + uy[1] * n]], c.rgba(col, .22), c.rgba(col), 1.4);
    g.strokeStyle = c.rgba(col, .45); g.lineWidth = .8; g.beginPath();
    for (let k = 1; k < n; k++) { g.moveTo(o[0] + ux[0] * k, o[1] + ux[1] * k); g.lineTo(o[0] + ux[0] * k + uy[0] * n, o[1] + ux[1] * k + uy[1] * n); g.moveTo(o[0] + uy[0] * k, o[1] + uy[1] * k); g.lineTo(o[0] + uy[0] * k + ux[0] * n, o[1] + uy[1] * k + ux[1] * n); }
    g.stroke();
  }
  const pythagoras = {
    id: 'pythagoras', title: 'How Pythagoras\' theorem works', deck: 'Pythagoras\' theorem', station: 'index.html#mathematics', stationName: 'Mathematics',
    steps: [
      ['A right-angled triangle', 'Take any triangle with a right angle. Call its two shorter sides a and b. The longest side, opposite the right angle, is c, the hypotenuse.'],
      ['Squares on the sides', 'Build a square on each side. The theorem says the two smaller squares together have exactly the same area as the big one: a² + b² = c². With sides 3 and 4: 9 + 16 = 25, so c is 5.'],
      ['A proof by rearranging', 'Fit four copies of the triangle into a square with sides a + b. One way, the space left over is a tilted square, c². Slide them around and the space becomes two squares, a² and b². Same space, so a² + b² = c².'],
      ['Put it to work', 'The theorem finds any missing side. A rope with 12 equal knots, pulled into a 3-4-5 triangle, makes a perfect right angle, a trick builders have long used to set out square corners.']
    ],
    cards: [
      ['What is the hypotenuse?', 'The longest side, opposite the right angle', ['The shortest side', 'The side along the bottom', 'The height of the triangle']],
      ['What does Pythagoras\' theorem say?', 'a² + b² = c²', ['a + b = c', 'a × b = c²', 'a² − b² = c']],
      ['A right-angled triangle has shorter sides 6 and 8. How long is the hypotenuse?', '10', ['14', '12', '48']],
      ['Which triangle gives builders a right angle?', '3-4-5', ['1-2-3', '2-2-2', '5-5-8']]
    ],
    draw(g, w, h, t, c) {
      const { step, st } = c, f = fs(h);
      if (step === 0) {
        const u = h * .14, ox = w * .32, oy = h * .82, A = [ox, oy - 3 * u], B = [ox + 4 * u, oy], O = [ox, oy], pulse = c.reduce ? 1 : .6 + .4 * Math.sin(t * 3);
        poly(g, [O, A, B], gold(c, .12), null); line(g, [O, A], c.rgba(C.blue), 2.4); line(g, [O, B], c.rgba(C.green), 2.4); line(g, [A, B], gold(c, pulse), 3);
        line(g, [[ox, oy - 12], [ox + 12, oy - 12], [ox + 12, oy]], ink(c), 1.2);
        text(g, c, 'a', ox - 10, oy - 1.5 * u + 4, { size: f + 4, which: 'serif', color: c.rgba(C.blue), align: 'right' }); text(g, c, 'b', ox + 2 * u, oy + f + 6, { size: f + 4, which: 'serif', color: c.rgba(C.green) });
        text(g, c, 'c', ox + 2 * u + 12, oy - 1.5 * u - 6, { size: f + 4, which: 'serif', color: gold(c) });
        text(g, c, 'c: the hypotenuse, opposite the right angle', w * .97, h * .14, { size: f, align: 'right', color: gold(c) });
      } else if (step === 1) {
        const u = Math.min(h / 12, w / 16), ox = w * .3, oy = h * .64, O = [ox, oy], A = [ox, oy - 3 * u], B = [ox + 4 * u, oy];
        const show = c.reduce ? 3 : clamp(Math.floor(st / .8) + 1, 1, 3);
        gridSquare(g, c, O, [-u, 0], [0, -u], 3, C.blue);
        if (show > 1) gridSquare(g, c, O, [u, 0], [0, u], 4, C.green);
        if (show > 2) gridSquare(g, c, A, [.8 * u, .6 * u], [.6 * u, -.8 * u], 5, C.amber);
        poly(g, [O, A, B], c.rgba(c.pal.bg, .9), ink(c), 1.6);
        text(g, c, '9', ox - 1.5 * u, oy - 1.5 * u + 5, { size: f + 3, color: ink(c), weight: 700 }); if (show > 1) text(g, c, '16', ox + 2 * u, oy + 2 * u + 5, { size: f + 3, color: ink(c), weight: 700 }); if (show > 2) text(g, c, '25', ox + 3.5 * u, oy - 3.5 * u + 5, { size: f + 3, color: ink(c), weight: 700 });
        text(g, c, ['3² = 9', '9 + 16 …', '9 + 16 = 25 = 5²'][show - 1], w * .96, h * .9, { size: f + 3, which: 'serif', align: 'right', color: gold(c) });
      } else if (step === 2) {
        const a = 3, b = 4, S = a + b, u = h * .8 / S, ox = w * .3 - S * u / 2, oy = h * .1, P = ([x, y]) => [ox + x * u, oy + y * u];
        const ph = c.reduce ? 0 : (st % 7) / 7, mv = ph < .35 ? 0 : ph < .5 ? ease((ph - .35) / .15) : ph < .85 ? 1 : 1 - ease((ph - .85) / .15);
        poly(g, [[0, 0], [S, 0], [S, S], [0, S]].map(P), gold(c, .18), gold(c, .8), 1.5);
        const tris = [[[[0, 0], [a, 0], [0, b]], [0, a]], [[[a, 0], [S, 0], [S, a]], [0, 0]], [[[S, a], [S, S], [b, S]], [-b, 0]], [[[b, S], [0, S], [0, b]], [a, -b]]];
        for (const [pts, [dx, dy]] of tris) poly(g, pts.map(([x, y]) => P([x + dx * mv, y + dy * mv])), c.rgba(C.blue, .55), c.rgba(C.blue), 1.2);
        if (mv < .05) text(g, c, 'c²', ...P([S / 2, S / 2 + .3]), { size: f + 6, which: 'serif', color: gold(c) });
        if (mv > .95) { text(g, c, 'a²', ...P([a / 2, a / 2 + .3]), { size: f + 4, which: 'serif', color: gold(c) }); text(g, c, 'b²', ...P([a + b / 2, a + b / 2 + .3]), { size: f + 4, which: 'serif', color: gold(c) }); }
        text(g, c, 'same big square,', w * .62, h * .4, { size: f + 1, align: 'left', color: ink(c) }); text(g, c, 'same four triangles,', w * .62, h * .4 + f + 6, { size: f + 1, align: 'left', color: ink(c) });
        text(g, c, 'so c² = a² + b²', w * .62, h * .4 + 2 * (f + 6), { size: f + 2, which: 'serif', align: 'left', color: gold(c) });
      } else {
        const u = h * .16, ox = w * .3, oy = h * .82, form = c.reduce ? 1 : ease(((st % 6) - .5) / 2), per = [];
        const corners = [[0, 0], [4, 0], [0, -3]]; // perimeter: 4 along b, 5 along c, 3 along a = 12 knots
        for (let k = 0; k < 12; k++) { let p; if (k <= 4) p = [k, 0]; else if (k <= 9) { const f2 = (k - 4) / 5; p = [4 - 4 * f2, -3 * f2]; } else p = [0, -3 + (k - 9)]; per.push(p); }
        const cx = ox + 2 * u, cy = oy - 1.5 * u, r = 12 * u / TAU, pos = per.map(([x, y], k) => { const a = k / 12 * TAU - Math.PI / 2; return [lerp(cx + Math.cos(a) * r, ox + x * u, form), lerp(cy + Math.sin(a) * r, oy + y * u, form)]; });
        poly(g, pos, null, c.rgba(C.amber, .9), 2); pos.forEach(([x, y]) => dot(g, x, y, 3.5, c.rgba(c.pal.ink)));
        if (form > .95) { line(g, [[ox, oy - 12], [ox + 12, oy - 12], [ox + 12, oy]], gold(c), 1.6); text(g, c, '4', ox + 2 * u, oy + f + 6, { size: f + 2, color: ink(c) }); text(g, c, '3', ox - 10, oy - 1.5 * u, { size: f + 2, color: ink(c), align: 'right' }); text(g, c, '5', ox + 2 * u + 14, oy - 1.5 * u - 8, { size: f + 2, color: ink(c) }); }
        text(g, c, '12 equal knots → 3, 4, 5', w * .95, h * .2, { size: f + 1, align: 'right', color: ink(c) }); text(g, c, 'a perfect right angle', w * .95, h * .2 + f + 6, { size: f + 1, align: 'right', color: gold(c) });
        text(g, c, '6² + 8² = 36 + 64 = 100 = 10²', w * .95, h * .2 + 2 * (f + 6), { size: f, which: 'serif', align: 'right' });
      }
    }
  };

  // The mass spectrometer walkthrough's own drawing (its words are in almanac-data.js).
  const MASSES = [[.62, [.5, .85, 1], 'light'], [1, [1, .82, .45], 'middle'], [1.4, [.95, .5, .45], 'heavy']];
  globalThis.lullMassSpecWalk = (g, w, h, t, c) => {
    const RAD = Math.PI / 180, { step, pal, rgba, font } = c, y0 = h * .78, xs = w * .07, xa = w * .25, xm = w * .42, rmid = Math.min(h * .3, w * .2);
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
  };

  A.walkthroughs.push(vaccine, star, inflation, sonnet, quake, press, strings, election, protein, perspective, tides, logic, pythagoras);
})();
