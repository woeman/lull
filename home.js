// LULL Home: the daily check-in hub from the Observatory concept art. The globe or the anatomical
// figure on one side (each opens its station), today's cards on the other. Every card is picked by
// the date from LULL's own libraries, so everyone sees the same cards on the same day and they change
// at midnight, the same way Today picks its entries.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dayNum = Math.floor(new Date(iso() + 'T12:00:00').getTime() / 864e5);
  const pick = (list, salt = 0) => list && list.length ? list[(dayNum + salt) % list.length] : null;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  // ---------- Globe or figure ----------
  const art = $('.hero-art'), caption = $('.hero-caption');
  const views = {
    globe: { href: 'index.html#geography', text: 'Tap the globe to open <b>Geography</b>: turn the Earth, zoom in on any place and test yourself on flags.' },
    figure: { href: 'index.html#anatomy', text: 'Tap the figure to open <b>Anatomy</b>: every bone, muscle and organ, by region and by system.' }
  };
  let saved = 'globe'; try { saved = localStorage.getItem('lull.home.hero') === 'figure' ? 'figure' : 'globe'; } catch {}
  function show(which) {
    art.dataset.show = which; art.href = views[which].href; caption.innerHTML = views[which].text;
    art.setAttribute('aria-label', which === 'globe' ? 'Open Geography' : 'Open Anatomy');
    document.querySelectorAll('.obs-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === which)));
    try { localStorage.setItem('lull.home.hero', which); } catch {}
  }
  document.querySelectorAll('.obs-switch button').forEach(b => b.addEventListener('click', () => show(b.dataset.show)));
  show(saved);

  // ---------- Today's cards ----------
  $('#home-date').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const cards = $('#cards');
  cards.className = 'home-cards';
  function card({ kicker, title, text, sub, href, action, cls }) {
    const c = el(href ? 'a' : 'article', 'obs-card' + (cls ? ' ' + cls : ''));
    if (href) c.href = href;
    c.append(el('span', 'obs-kicker', kicker), el('h2', null, title));
    if (text) c.append(el('p', null, text));
    if (sub) c.append(el('p', 'obs-sub', sub));
    if (action) { const f = el('div', 'card-foot'); f.append(el('span', 'obs-btn', action + ' →')); c.append(f); }
    cards.append(c);
    return c;
  }

  const phil = pick(globalThis.lullPhilosophyThinkers?.thinkers, 3);
  if (phil) card({ kicker: 'Philosopher of the day', title: phil[0] + (phil[3] ? ' — ' + phil[3].replace(/\s*\(.*\)$/, '') : ''), text: phil[4], sub: [phil[1], phil[2]].filter(Boolean).join(' · '), href: 'index.html#philosophy' });

  const econ = pick(globalThis.lullEconomicsThinkers?.thinkers, 11);
  if (econ) card({ kicker: 'Economist of the day', title: econ[0] + (econ[3] ? ' — ' + econ[3].replace(/\s*\(.*\)$/, '') : ''), text: econ[4], sub: [econ[1], econ[2]].filter(Boolean).join(' · '), href: 'index.html#economics' });

  const concepts = (globalThis.lullPoliticsIdeas?.concepts || []).flatMap(([group, rows]) => rows.map(r => [...r, group]));
  const pol = pick(concepts, 5);
  if (pol) card({ kicker: 'Politics idea of the day', title: pol[0], text: pol[2], sub: pol[1], href: 'index.html#politics' });

  const extras = globalThis.lullTodayExtras || {};
  const word = pick(extras.words, 2);
  if (word) card({ kicker: 'Word of the day', title: word.word, text: word.root, sub: word.note });

  const subjects = [['anatomy', 'Anatomy'], ['biology', 'Biology'], ['chemistry', 'Chemistry'], ['physics', 'Physics'], ['geography', 'Geography'], ['geology', 'Geology'], ['astronomy', 'Astronomy'], ['mathematics', 'Mathematics'], ['philosophy', 'Philosophy'], ['history', 'History'], ['economics', 'Economics'], ['politics', 'Politics']];
  const subject = pick(subjects, 7);
  card({ kicker: 'Daily quiz', title: 'Today’s subject: ' + subject[1], text: 'Three short lessons and a quick quiz, with an explanation after each answer. No timer.', href: 'learn.html#subject/' + subject[0], action: 'Begin' });

  const quote = pick(extras.quotes, 1);
  if (quote) {
    const q = card({ kicker: 'Quote & reflection', title: '', cls: 'home-quote' });
    q.querySelector('h2').remove();
    const bq = el('blockquote', null, '“' + quote.text + '”');
    q.append(bq, el('p', 'obs-sub', quote.who + (quote.where ? ', ' + quote.where : '')));
  }

  const more = el('div', 'home-more');
  const idiom = pick(extras.idioms, 4);
  if (idiom) { const a = el('article', 'obs-card'); a.append(el('span', 'obs-kicker', 'Idiom of the day'), el('h3', null, idiom.idiom), el('p', null, idiom.means)); more.append(a); }
  const t = el('a', 'obs-card'); t.href = 'today.html';
  t.append(el('span', 'obs-kicker', 'Your full day'), el('h3', null, 'Open Today'), el('p', null, 'Poem, on this day, a pause for art and music, and your daily list.'));
  more.append(t);
  cards.append(more);
})();
