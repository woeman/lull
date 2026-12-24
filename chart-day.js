// The chart of the day, on Home and at the top of the charts page. The figures and the sentence come ready made from
// data/daily/chart-of-the-day.json (tools/daily-charts.mjs). If the file can't be read, nothing shows.
(() => {
  'use strict';
  const C = globalThis.lullChart;
  const make = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false)); return e; };
  const link = (href, text, cls) => { const a = make('a', cls, text); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const localDay = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const key = c => c.lines.length > 1 && c.kind !== 'bars' ? make('p', 'ch-key', ...c.lines.map((l, i) => { const s = make('span', 'k' + i, l.name); return s; })) : null;

  // What the finger is on. It takes the place of the key, so nothing on the page moves.
  function readout(c) {
    const rest = key(c) || make('p', 'ch-key', make('span', 'k0', c.title)), out = make('div', 'ch-read', rest);
    out.setAttribute('aria-live', 'polite');
    return [out, p => { if (!p) return out.replaceChildren(rest); out.replaceChildren(make('p', 'ch-key is-on', make('b', null, p.when), ...p.rows.map(r => make('span', 'k' + r.i, p.rows.length > 1 ? r.name + ' ' + r.value : r.value)))); }];
  }
  // where: 'home' adds the way to the rest of the charts, 'page' opens the chart in place.
  async function day(box, { where = 'home', open = null, stories = null } = {}) {
    let file; try { const r = await fetch('data/daily/chart-of-the-day.json', { cache: 'no-cache' }); if (!r.ok) return null; file = await r.json(); } catch { return null; }
    const d = C.today(file, new URLSearchParams(location.search).get('chartday') || localDay()); if (!d) return null;
    const c = d.c, plot = make('div', 'cotd-plot'), [read, tell] = readout(c);
    const words = make('div', 'cotd-words', make('span', 'obs-kicker', 'Chart of the day'), make('h3', null, d.title), make('p', 'cotd-fact', d.fact));
    if (d.story) words.append(make('p', 'cotd-story', make('b', null, 'In today\u2019s news'), where === 'home' ? link('#news', d.story.title) : link('home.html', d.story.title)));
    const why = make('details', 'cotd-why', make('summary', null, 'Why it matters'), make('p', null, c.shows), make('p', null, c.matters));
    const foot = make('div', 'cotd-foot', where === 'home' ? link('charts.html', 'All the charts', 'obs-btn') : null, open ? (() => { const b = make('button', 'obs-btn', 'Open this chart'); b.type = 'button'; b.onclick = () => open(c.id); return b; })() : null, make('p', 'cotd-src', link(c.link, c.source), ' \u00b7 ' + C.when(c.every, c.lines[0].points.at(-1)[0])));
    box.replaceChildren(words, make('figure', 'cotd-fig', read, plot), make('div', 'cotd-end', why, foot)); box.hidden = false; plot.dataset.noswipe = ''; read.dataset.noswipe = '';
    C.draw(plot, c, { height: innerWidth < 700 ? 230 : 300, marks: d.marks, live: true, onpoint: tell });
    return d;
  }
  globalThis.lullChartDay = { day, readout, make, link };
})();
