// Bubble Gauge on Home's Today tab: is AI in a bubble? The morning job writes data/daily/bubble.json (tools/bubble-gauge.mjs).
// Five dials in a row, one open at a time, then the takeaway. With no file, or one more than a week old, nothing shows.
(() => {
  'use strict';
  const H = globalThis.lullHome, B = globalThis.BubbleArt, box = document.getElementById('bubble'); if (!H || !B || !box) return;
  const { h, ext, home } = H, day = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
  const chip = g => h('span', { class: 'bub-chip is-' + g.colour, text: g.label });
  const from = list => h('span', { class: 'bub-src' }, list.map((x, i) => [i ? ', ' : 'Source: ', ext(x.link, x.name)]).flat());
  let data = null, at = 0;
  const names = () => data.economists.map(e => e.name);

  function side(a, terms) {
    return h('li', null, h('p', { class: 'bub-q' }, a.q + ' ', h('b', { text: a.yes === null ? 'No reading' : a.yes ? 'Yes' : 'No' })), a.yes === null ? h('p', { text: a.why }) : B.plain(a.say, terms), a.yes === null ? null : h('p', { class: 'small' }, a.when[0].toUpperCase() + a.when.slice(1) + '. ', from(a.sources)), h('p', { class: 'small bub-rule' }, h('b', { text: 'The rule: ' }), a.rule));
  }
  // A link goes to the story or price higher or lower on this same page.
  const jump = l => h('button', { type: 'button', class: 'bub-link', onclick: () => { const t = document.getElementById(l.kind === 'market' ? 'markets' : 'news'), item = l.kind === 'story' && [...t.querySelectorAll('.news-item')].find(d => d.querySelector('h3')?.textContent === l.title); if (item) item.open = true; (item || t).scrollIntoView({ block: 'start', behavior: H.reduce ? 'auto' : 'smooth' }); } }, h('small', { text: l.kind === 'market' ? 'In today’s numbers' : 'In today’s news' }), l.title);
  function panel() {
    const g = data.gauges[at], seen = new Set(), next = data.gauges[at + 1], out = document.getElementById('bub-panel');
    out.setAttribute('aria-labelledby', 'bub-tab-' + at);
    out.replaceChildren(...[
      h('div', { class: 'bub-head' }, h('h3', { text: g.name }), chip(g)), h('p', { class: 'small bub-about', text: g.about + '.' }),
      B.plain(g.text, data.terms, seen, names()), g.links.length ? h('div', { class: 'bub-links' }, g.links.map(jump)) : null,
      h('p', { class: 'bub-word' }, 'Word to know: ', h('b', { text: g.word.term + '. ' }), g.word.means),
      h('details', { class: 'bub-why' }, h('summary', { text: g.colour === 'none' ? 'Why there is no reading' : 'Why it says ' + g.label }), h('ul', null, side(g.puffed, data.terms), side(g.leak, data.terms)),
        g.other ? h('div', { class: 'bub-other' }, h('p', { class: 'bub-q' }, h('b', { text: 'The other side' })), B.plain(g.other.say, data.terms), h('p', { class: 'small' }, g.other.when[0].toUpperCase() + g.other.when.slice(1) + '. ', from([g.other]))) : null,
        g.past ? h('p', { class: 'small' }, 'The past boom: ', from([g.past])) : null),
      h('button', { type: 'button', class: 'obs-btn bub-next', text: next ? 'Next: ' + next.name : 'The takeaway', onclick: () => { if (next) open(at + 1); else document.getElementById('bub-end').scrollIntoView({ block: 'start', behavior: H.reduce ? 'auto' : 'smooth' }); } })
    ].filter(Boolean));
  }
  function open(n, focus) {
    at = n; for (const [i, b] of [...box.querySelectorAll('[role=tab]')].entries()) { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; if (i === n && focus) b.focus(); }
    panel();
  }
  function draw() {
    box.textContent = ''; const age = data ? H.dayNumber(H.TODAY) - H.dayNumber(data.iso) : 99;
    box.hidden = !data || home.bubble === false || age > 7 || age < -1; if (box.hidden) return;
    const tabs = h('div', { class: 'bub-dials', role: 'tablist', 'aria-label': 'The five gauges', onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); open((at + d + 5) % 5, true); } } }, data.gauges.map((g, i) => h('button', { type: 'button', role: 'tab', id: 'bub-tab-' + i, 'aria-controls': 'bub-panel', class: 'is-' + g.colour, onclick: () => open(i) }, B.dial(g.colour), h('b', { text: g.name }), h('small', { text: g.label }))));
    const here = data.track.findIndex(t => t.id === data.stage), seen = new Set();
    box.append(
      h('h2', { class: 'bub-title' }, B.title()),
      h('p', { class: 'bub-ask' }, 'Is AI in a bubble? Five gauges, read every morning.', age > 0 ? h('span', { class: 'small', text: ' This one is from ' + day(data.iso) + '.' }) : null),
      tabs, h('div', { id: 'bub-panel', class: 'bub-panel', role: 'tabpanel' }),
      h('div', { class: 'bub-end', id: 'bub-end' }, h('h3', { text: 'So where are we?' }),
        here >= 0 ? h('ol', { class: 'bub-track' }, data.track.map((t, i) => h('li', { class: i === here ? 'on' : null, 'aria-current': i === here ? 'step' : null }, h('i', { 'aria-hidden': 'true' }), t.name))) : null,
        h('p', { class: 'bub-verdict' }, h('b', { text: data.name + '. ' }), data.line), B.plain(data.takeaway, data.terms, seen, names()),
        data.next ? h('p', { class: 'bub-watch' }, h('b', { text: 'What would change it. ' }), data.next) : null, data.changed.length ? h('p', { class: 'bub-watch' }, h('b', { text: 'Since last time. ' }), data.changed.join(' ')) : null,
        h('details', { class: 'bub-why' }, h('summary', { text: 'How the verdict works' }),
          h('p', { text: 'Each gauge answers two questions. Is it puffed up? Is air coming out? No to both is Steady, yes to one is Watch, and yes to both is Warning. The rules are fixed, and an answer needs a dated figure with a source. A gauge with an old figure loses its colour.' }),
          h('ul', { class: 'bub-stages' }, data.track.map(t => h('li', null, h('b', { text: t.name + '. ' }), t.means))), h('p', { class: 'small', text: 'The daily words are written by AI, which is made by companies that have a stake in the answer. That is why the rules decide the colours and the AI does not.' })),
        h('details', { class: 'bub-why' }, h('summary', { text: 'Today’s economists' }), h('ul', { class: 'bub-stages' }, data.economists.map(e => h('li', null, h('b', { text: e.name }), ' (' + e.years + '). ' + e.says + ' ', e.link ? ext(e.link, 'Read more') : null)))),
        h('p', { class: 'fine', text: 'For learning, not advice about money.' })));
    open(0);
  }
  // Coming in on home.html#bubble lands here once the news above has loaded.
  const land = () => { if (location.hash === '#bubble' && !box.hidden) requestAnimationFrame(() => box.scrollIntoView({ block: 'start' })); };
  async function load() { try { const r = await fetch('data/daily/bubble.json', { cache: 'no-cache' }); if (r.ok) data = B.read(await r.json()); } catch {} draw(); if (location.hash === '#bubble') for (const ms of [0, 700, 1800]) setTimeout(land, ms); }
  H.drawBubble = draw; H.landBubble = land;
  addEventListener('hashchange', land); load();
})();
