// Real-text museum overlays mounted directly inside the 3D viewport container
// for the "dashboard", "energy", and "firing-order" views so both the test page
// and the lesson page display them automatically on showView(name).

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
}

// Precision museum-grade SVG analog dial (rev counter or coolant temperature gauge).
function buildDial({ id, title, subtitle, ticks, dangerStartDeg, initialDeg }) {
  const wrap = document.createElement('div');
  wrap.className = 'eng-dial';

  const svg = svgEl('svg', { viewBox: '0 0 200 180', role: 'img', 'aria-label': title });

  // Outer dial arc (-130 deg to +130 deg, measured clockwise from 12 o'clock)
  const arcPath = (r, a0Deg, a1Deg) => {
    const a0 = ((a0Deg - 90) * Math.PI) / 180;
    const a1 = ((a1Deg - 90) * Math.PI) / 180;
    const x0 = 100 + r * Math.cos(a0), y0 = 104 + r * Math.sin(a0);
    const x1 = 100 + r * Math.cos(a1), y1 = 104 + r * Math.sin(a1);
    const large = Math.abs(a1Deg - a0Deg) > 180 ? 1 : 0;
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  svg.append(
    svgEl('circle', { cx: 100, cy: 104, r: 84, fill: 'rgba(11,19,36,0.88)', stroke: 'rgba(212,175,106,0.34)', 'stroke-width': 1.2 }),
    svgEl('path', { d: arcPath(72, -130, 130), fill: 'none', stroke: 'rgba(148,163,184,0.28)', 'stroke-width': 4, 'stroke-linecap': 'round' })
  );

  if (typeof dangerStartDeg === 'number') {
    svg.append(
      svgEl('path', { d: arcPath(72, dangerStartDeg, 130), fill: 'none', stroke: '#c95c48', 'stroke-width': 4.5, 'stroke-linecap': 'round' })
    );
  }

  // Draw needle behind numerals so dial numbers always stay crisp even right under the pointer
  const needleGroup = svgEl('g', { transform: `rotate(${initialDeg} 100 104)` });
  needleGroup.append(
    svgEl('polygon', { points: '97.8,112 100,40 102.2,112', fill: '#e8c987' }),
    svgEl('circle', { cx: 100, cy: 104, r: 7.5, fill: '#d4af6a', stroke: '#0b1324', 'stroke-width': 2 })
  );
  svg.append(needleGroup);

  for (const tk of ticks) {
    const rad = ((tk.deg - 90) * Math.PI) / 180;
    const rOut = 74;
    const rIn = tk.major ? 62 : 67;
    svg.append(svgEl('line', {
      x1: (100 + rIn * Math.cos(rad)).toFixed(1),
      y1: (104 + rIn * Math.sin(rad)).toFixed(1),
      x2: (100 + rOut * Math.cos(rad)).toFixed(1),
      y2: (104 + rOut * Math.sin(rad)).toFixed(1),
      stroke: tk.danger ? '#d96b57' : tk.major ? '#e8c987' : 'rgba(148,163,184,0.55)',
      'stroke-width': tk.major ? 1.8 : 1
    }));
    if (tk.label != null) {
      const rTxt = 49;
      const t = svgEl('text', {
        x: (100 + rTxt * Math.cos(rad)).toFixed(1),
        y: (104 + rTxt * Math.sin(rad) + 4).toFixed(1),
        'text-anchor': 'middle',
        fill: tk.danger ? '#e38774' : '#f0ece1',
        stroke: 'rgba(11,19,36,0.92)',
        'stroke-width': '3.5',
        'paint-order': 'stroke',
        'font-size': '11.5',
        'font-family': 'JetBrains Mono, ui-monospace, monospace'
      });
      t.textContent = tk.label;
      svg.append(t);
    }
  }

  const readout = svgEl('text', {
    x: 100,
    y: 152,
    'text-anchor': 'middle',
    fill: '#e8c987',
    'font-size': '13',
    'font-weight': '600',
    'font-family': 'JetBrains Mono, ui-monospace, monospace'
  });
  readout.textContent = '';
  svg.append(readout);

  const sub = svgEl('text', {
    x: 100,
    y: 169,
    'text-anchor': 'middle',
    fill: '#94a3b8',
    'font-size': '9.5',
    'font-family': 'Plus Jakarta Sans, system-ui, sans-serif'
  });
  sub.textContent = subtitle;
  svg.append(sub);

  wrap.append(svg);
  return {
    el: wrap,
    setAngle(deg, text) {
      needleGroup.setAttribute('transform', `rotate(${deg.toFixed(1)} 100 104)`);
      if (text != null) readout.textContent = text;
    }
  };
}

export function createViewOverlays(container) {
  const layer = document.createElement('div');
  layer.className = 'eng-overlays';
  container.append(layer);

  // --- 1. Dashboard Instrument Panel (Rev counter + Coolant temperature gauge) ---
  const dash = document.createElement('div');
  dash.className = 'eng-dash';
  dash.hidden = true;

  const rpmTicks = [];
  for (let v = 0; v <= 4; v += 0.5) {
    const deg = -130 + (v / 4) * 260;
    rpmTicks.push({
      deg,
      major: v % 1 === 0,
      label: v % 1 === 0 ? String(v) : null,
      danger: v >= 3.5
    });
  }
  const revDial = buildDial({
    id: 'rev',
    title: 'Rev counter (RPM × 1000)',
    subtitle: 'RPM × 1000',
    ticks: rpmTicks,
    dangerStartDeg: 97.5,
    initialDeg: -81
  });

  const tempTicks = [
    { deg: -130, major: true, label: 'C', danger: false },
    { deg: -65, major: false, label: null, danger: false },
    { deg: 0, major: true, label: '90°', danger: false },
    { deg: 65, major: false, label: null, danger: false },
    { deg: 105, major: true, label: null, danger: true },
    { deg: 130, major: true, label: 'H', danger: true }
  ];
  const tempDial = buildDial({
    id: 'temp',
    title: 'Coolant temperature gauge',
    subtitle: 'COOLANT TEMP',
    ticks: tempTicks,
    dangerStartDeg: 85,
    initialDeg: -10
  });

  const dashRow = document.createElement('div');
  dashRow.className = 'eng-dash-dials';
  dashRow.append(revDial.el, tempDial.el);

  const dashNote = document.createElement('p');
  dashNote.className = 'eng-dash-note';
  dashNote.textContent = 'Rev counter tracks crankshaft spin in thousands of RPM; temperature gauge tracks coolant heat.';

  dash.append(dashRow, dashNote);
  layer.append(dash);

  // --- 2. Energy Breakdown Legend (Pack facts F30, F31, F32, F33) ---
  const energy = document.createElement('div');
  energy.className = 'eng-energy';
  energy.hidden = true;
  energy.innerHTML =
    '<div class="eng-energy-head">' +
      '<strong>Where 10 litres of petrol goes</strong>' +
      '<span>320 MJ at 32 MJ/L</span>' +
    '</div>' +
    '<div class="eng-energy-bar" role="img" aria-label="About 80 to 85 per cent leaves as waste heat and other losses; about 15 to 20 per cent reaches the wheels.">' +
      '<i class="heat" style="width:80%"></i>' +
      '<i class="wheels" style="width:20%"></i>' +
    '</div>' +
    '<div class="eng-energy-keys">' +
      '<span><b class="dot heat"></b><strong>~80–85%</strong> waste heat &amp; losses <span class="eng-energy-detail">(exhaust, radiator, driveline) </span>(~256&nbsp;MJ)</span>' +
      '<span><b class="dot wheels"></b><strong>~15–20%</strong> reaches the wheels (~64&nbsp;MJ)</span>' +
    '</div>';
  layer.append(energy);

  // --- 3. Firing Order Live Strip (1 -> 3 -> 4 -> 2) ---
  const fireBar = document.createElement('div');
  fireBar.className = 'eng-fire-strip';
  fireBar.hidden = true;
  fireBar.innerHTML =
    '<span class="eng-fire-lbl">Firing order</span>' +
    '<span class="eng-fire-step" data-c="1">1</span><i aria-hidden="true">→</i>' +
    '<span class="eng-fire-step" data-c="3">3</span><i aria-hidden="true">→</i>' +
    '<span class="eng-fire-step" data-c="4">4</span><i aria-hidden="true">→</i>' +
    '<span class="eng-fire-step" data-c="2">2</span>';
  layer.append(fireBar);

  function setMode(viewName) {
    dash.hidden = viewName !== 'dashboard';
    energy.hidden = viewName !== 'energy';
    fireBar.hidden = viewName !== 'firing-order';
  }

  function update({ rpm, tempC, firingCylinder }) {
    if (!dash.hidden) {
      const clampedRpm = Math.max(0, Math.min(4000, rpm));
      const revDeg = -130 + (clampedRpm / 4000) * 260;
      revDial.setAngle(revDeg, `${Math.round(rpm)} RPM`);

      // Map 40..130 C smoothly across -130..+130 deg (normal warm operating 88-96 C sits near center 0 deg!)
      const tNorm = Math.max(0, Math.min(1, (tempC - 40) / 90));
      const tempDeg = -130 + tNorm * 260;
      tempDial.setAngle(tempDeg, `${Math.round(tempC)} °C`);
    }
    if (!fireBar.hidden) {
      for (const s of fireBar.querySelectorAll('.eng-fire-step')) {
        s.classList.toggle('on', Number(s.dataset.c) === firingCylinder);
      }
    }
  }

  function dispose() {
    layer.remove();
  }

  return { setMode, update, dispose };
}
