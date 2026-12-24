// LULL Stations: every subject grouped as in the concept art, with its line icon.
// The twelve stations open in the stations page (index.html#<station>). Language & Literature
// gathers the daily poem, idiom, quote and languages from Today until it has stations of its own.
(() => {
  'use strict';
  const groups = [
    ['Sciences', [
      ['astronomy', 'Astronomy', 'The Solar System, the night sky and the Moon'],
      ['physics', 'Physics', 'Orbits, waves, gases and fields'],
      ['chemistry', 'Chemistry', 'All 118 elements, atoms and bonds'],
      ['geology', 'Geology', 'Plates, rock layers and deep time'],
      ['biology', 'Biology', 'Cells, DNA and food webs'],
      ['anatomy', 'Anatomy', 'Every bone, muscle and organ'],
      ['geography', 'Geography', 'The world atlas, places and flags', 'nav-stations']
    ]],
    ['Mathematics', [
      ['mathematics', 'Mathematics', 'Surfaces, solids, conic sections and calculus']
    ]],
    ['Humanities', [
      ['history', 'History', 'The world’s borders from 2000 BC to today'],
      ['philosophy', 'Philosophy', '90 thinkers, big questions and thought experiments'],
      ['economics', 'Economics', 'Income, trade routes and 118 economists'],
      ['politics', 'Politics', 'Thinkers, ideologies and landmark documents'],
      ['charts', 'Charts', 'Prices, pay, home loans and jobs, up to date', 'economics', 'charts.html']
    ]],
    ['Arts & Culture', [
      ['wonders', 'Wonders of the World', 'The ancient, new and natural wonders, side by side'],
      ['art', 'Art & Architecture', 'Artists, building styles, columns and colour'],
      ['music', 'Music', 'A playable keyboard, keys, musicians and instruments'],
      ['literature', 'Literature & Poetry', 'Poems writing themselves, pop-up books, characters and writers’ desks'],
      ['mythology', 'Mythology & Religion', 'Where faiths began, gods and great myths'],
      ['film', 'Film', 'How films work, and the films that changed them']
    ]],
    ['Language & Literature', [
      ['poetry', 'Poetry & Devices', 'A poem a day and the device it uses', null, 'home.html#words'],
      ['idioms', 'Idioms & Quotes', 'Where everyday sayings come from', null, 'home.html#words'],
      ['languages', 'Daily Languages', 'A few words a day in eight languages', null, 'home.html#languages']
    ]]
  ];
  let learn = {};
  try { learn = JSON.parse(localStorage.getItem('lull.learn') || '{}').lessons || {}; } catch {}
  const done = id => [1, 2, 3].filter(n => learn[id + '-' + n]?.done).length;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const out = document.getElementById('groups');
  for (const [name, list] of groups) {
    const head = el('h2', 'obs-section-head', name);
    const grid = el('div', 'station-grid');
    for (const [id, label, blurb, icon, href] of list) {
      const a = el('a', 'obs-card station-tile' + (href ? ' daily' : ''));
      a.href = href || 'index.html#' + id;
      const img = el('img'); img.dataset.art = 'icons/' + (icon || id) + '.png'; img.alt = '';
      const text = el('span', 'tile-text'); text.append(el('h3', null, label), el('span', 'obs-sub', blurb));
      a.append(img, text);
      if (href) a.append(el('span', 'tile-tag', 'Daily'));
      else {
        const n = done(id), pips = el('span', 'station-pips');
        pips.setAttribute('aria-label', n + ' of 3 lessons done');
        for (let i = 0; i < 3; i++) pips.append(el('i', i < n ? 'on' : ''));
        a.append(pips);
      }
      grid.append(a);
    }
    out.append(head, grid);
  }
  globalThis.lullObservatory?.applyArt(out);
})();
