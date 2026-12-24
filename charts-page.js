// The charts page: every chart in data/daily/charts.json as a small picture with its newest figure. A tap opens it large.
(() => {
  'use strict';
  const C = globalThis.lullChart, { day, readout, make, link } = globalThis.lullChartDay, $ = q => document.querySelector(q);
  const box = $('#cx-groups'), sheet = $('#cx-open'); let list = [], drawn = null, came = null;
  const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');

  function newest(c) {
    if (c.kind === 'bars') { const r = c.lines.map(l => [l.name, l.points.at(-1)[1]]).sort((a, b) => b[1] - a[1])[0]; return [C.show(c.unit, r[1]), r[0]]; }
    return [C.show(c.unit, C.latest(c)[1]), c.lines.length > 1 ? c.lines[0].name : ''];
  }
  function tile(c) {
    const [big, who] = newest(c), pic = make('span', 'cx-pic'), b = make('button', 'cx-tile', make('span', 'cx-name', c.title), make('span', 'cx-big', big), make('span', 'cx-when', (who ? who + ', ' : '') + C.since(c)), pic);
    b.type = 'button'; b.dataset.id = c.id; b.onclick = () => { location.hash = c.id; }; pic.setAttribute('aria-hidden', 'true');
    return [b, pic, c];
  }
  function page(file) {
    list = file.charts; const names = [...new Set(list.map(c => c.group))], jump = $('#cx-jump'), small = [];
    box.replaceChildren(...names.map(g => { const tiles = list.filter(c => c.group === g).map(tile); small.push(...tiles); const s = make('section', 'cx-group', make('h2', null, g), make('div', 'cx-grid', ...tiles.map(t => t[0]))); s.id = 'group-' + slug(g); return s; }));
    jump.replaceChildren(...names.map(g => { const b = make('button', null, g); b.type = 'button'; b.onclick = () => $('#group-' + slug(g)).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return b; })); jump.hidden = false;
    for (const [, pic, c] of small) if (c.kind === 'bars') pic.append(...c.lines.map(l => l.points.at(-1)[1]).sort((a, b) => b - a).map((v, i, a) => { const e = make('i'); e.style.width = Math.max(4, Math.abs(v) / Math.abs(a[0] || 1) * 100) + '%'; return e; })); else C.draw(pic, c, { small: true, height: 64 });
    const when = new Date(file.updated).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }), f = $('#cx-foot');
    f.replaceChildren(make('p', null, 'Figures last checked ' + when + '. They come straight from the Reserve Bank of Australia, the Australian Bureau of Statistics, APRA, the US Bureau of Labor Statistics and the US Treasury, and no AI touches them. Australian figures are used under ', link('https://creativecommons.org/licenses/by/4.0/', 'Creative Commons Attribution 4.0'), '. The US charts link to the same figures on FRED, a free chart library run by the Federal Reserve Bank of St. Louis. None of these bodies has endorsed Lull.')); f.hidden = false;
  }

  // ---------- One chart, large ----------
  const SPANS = [['5 years', 5], ['20 years', 20], ['All', 0]];
  function open(id) {
    const c = list.find(x => x.id === id); if (!c) return; drawn?.destroy(); drawn = null;
    const i = list.indexOf(c), to = k => { const n = list[(i + k + list.length) % list.length], b = make('button', 'cx-step', k < 0 ? '\u2039' : '\u203a'); b.type = 'button'; b.setAttribute('aria-label', (k < 0 ? 'Previous: ' : 'Next: ') + n.title); b.onclick = () => history.replaceState(null, '', '#' + n.id) || open(n.id); return b; };
    const shut = make('button', 'cx-shut', 'Close'); shut.type = 'button'; shut.onclick = () => sheet.close();
    const [big, who] = newest(c), [read, tell] = readout(c), plot = make('div', 'cx-plot'), h = make('h2', null, c.title); h.id = 'cx-title';
    const last = c.lines[0].points.at(-1)[0], first = c.lines[0].points[0][0], years = (Date.parse(last) - Date.parse(first)) / 864e5 / 365.25, spans = c.kind === 'bars' ? [] : SPANS.filter(s => !s[1] || years > s[1] * 1.2);
    const range = make('div', 'cx-range', ...spans.map(([name, y]) => { const b = make('button', null, name); b.type = 'button'; b.setAttribute('aria-pressed', String(!y)); b.onclick = () => { range.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawn.range(y ? (+last.slice(0, 4) - y) + last.slice(4) : ''); }; return b; })); range.setAttribute('role', 'group'); range.setAttribute('aria-label', 'How far back');
    const table = make('table', null, make('thead', null, make('tr', null, make('th', null, c.kind === 'bars' ? 'Group' : 'When'), ...(c.kind === 'bars' ? [make('th', null, C.when(c.every, last))] : c.lines.map(l => make('th', null, l.name))))));
    const rows = c.kind === 'bars' ? c.lines.map(l => [l.name, C.show(c.unit, l.points.at(-1)[1])]) : c.lines[0].points.slice(-12).reverse().map(([d]) => [C.when(c.every, d), ...c.lines.map(l => { const p = l.points.find(q => q[0] === d); return p ? C.show(c.unit, p[1]) : ''; })]);
    table.append(make('tbody', null, ...rows.map(r => make('tr', null, ...r.map((t, k) => make(k ? 'td' : 'th', null, t))))));
    sheet.replaceChildren(
      make('div', 'cx-bar', make('div', 'cx-steps', to(-1), to(1)), shut),
      make('div', 'cx-body',
        make('p', 'obs-kicker', c.group), h,
        make('p', 'cx-now', make('b', null, big), make('span', null, (who ? who + ', ' : '') + C.since(c))),
        c.kind === 'bars' ? null : read, plot, spans.length > 1 ? range : null,
        make('div', 'cx-words',
          make('section', null, make('h3', null, 'What it shows'), make('p', null, c.shows), ...c.terms.map(([t, m]) => make('p', null, make('b', null, t + ': '), m + '.')), c.note ? make('p', null, c.note) : null),
          make('section', null, make('h3', null, 'Why it matters'), make('p', null, c.matters))),
        make('details', 'cx-table', make('summary', null, c.kind === 'bars' ? 'See the figures' : 'See the last 12 figures'), table),
        src(c)));
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
    drawn = C.draw(plot, c, { height: Math.max(220, Math.min(380, innerHeight * .42)), live: true, onpoint: tell });
  }
  const src = c => make('p', 'cx-src', 'Source: ', link(c.link, c.source), ...(c.fred ? [' \u00b7 ', link(c.fred, 'See it on FRED')] : []), '. Last checked ' + (c.lines[0].checked ? C.when('day', c.lines[0].checked) : 'some time ago') + '.');
  sheet.addEventListener('close', () => { drawn?.destroy(); drawn = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); came?.focus({ preventScroll: true }); });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('keydown', e => { if (e.target.closest('svg')) return; const k = { ArrowLeft: 0, j: 0, ArrowRight: 1, l: 1 }[e.key]; if (k != null && !e.metaKey && !e.ctrlKey) sheet.querySelectorAll('.cx-step')[k].click(); });
  const route = () => { const id = location.hash.slice(1); if (id && list.some(c => c.id === id)) { came = document.querySelector('.cx-tile[data-id="' + id + '"]'); open(id); } else if (sheet.open) sheet.close(); };
  addEventListener('hashchange', route);

  (async () => {
    day($('#cx-day'), { where: 'page', open: id => { location.hash = id; } });
    try { const r = await fetch('data/daily/charts.json', { cache: 'no-cache' }); if (!r.ok) throw 0; page(await r.json()); route(); }
    catch { box.replaceChildren(make('p', 'cx-wait', 'The figures could not be reached just now. Try again when you are online.')); }
  })();
})();
