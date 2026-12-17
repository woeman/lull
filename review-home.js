// Spaced review on the almanac Home (home.html). Uses the schedule in review.js.
//   Today page: a small reminder under the date when questions are due, which jumps to the review.
//   Place page, Practice: a "Due for review" panel that asks today's questions one at a time,
//   shows why, and says when each one comes back. Up to ten at a time.
(() => {
  'use strict';
  const R = globalThis.lullReview, practice = document.querySelector('.alm-practice');
  if (!R || !practice) return;
  const ROUND = 10, STEPS = ['1 day', '3 days', '1 week', '2 weeks', '1 month'];
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const dayName = day => { const today = R.iso(); if (day === R.addDays(today, 1)) return 'tomorrow'; return new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); };
  const gapText = days => days === 1 ? 'tomorrow' : days === 7 ? 'in a week' : days === 14 ? 'in two weeks' : days === 30 ? 'in a month' : 'in ' + days + ' days';
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : String(k));
    return n;
  }

  const panel = h('article', { class: 'obs-card alm-panel alm-review', id: 'review', 'aria-labelledby': 'review-h' });
  practice.prepend(panel);
  let run = null;

  // ---------- Today page reminder ----------
  const head = document.querySelector('.alm-head > div');
  const nudge = h('button', { type: 'button', class: 'alm-review-nudge', hidden: true, onclick: () => {
    document.querySelector('.alm-tabs [data-go=place]')?.click();
    setTimeout(() => { panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); panel.querySelector('.obs-btn.solid')?.focus({ preventScroll: true }); }, 450);
  } });
  head?.append(nudge);
  function drawNudge() {
    const s = R.summary();
    nudge.hidden = !s.due;
    nudge.replaceChildren(h('i', { 'aria-hidden': 'true', text: '↻' }), h('span', {}, s.due + ' ', h('span', { class: 'wide', text: (s.due === 1 ? 'question' : 'questions') + ' ' }), 'to revisit', h('span', { class: 'wide', text: ' today' })), h('b', {}, 'Review', h('span', { class: 'wide', text: ' now' })));
  }

  // ---------- The ladder: how many questions sit at each gap ----------
  function ladder() {
    const items = R.list(), today = R.iso(), s = R.summary();
    const row = h('ol', { class: 'alm-ladder', 'aria-labelledby': 'ladder-h' });
    STEPS.forEach((label, k) => {
      const n = items.filter(i => i.step === k).length, ready = items.filter(i => i.step === k && i.due <= today).length;
      row.append(h('li', { class: n ? 'on' : null }, h('b', { text: String(n) }), h('span', { text: label }), ready ? h('em', { text: ready + ' due' }) : null));
    });
    row.append(h('li', { class: 'done' + (s.learned ? ' on' : '') }, h('b', { text: String(s.learned) }), h('span', { text: 'Learned' })));
    return [h('span', { class: 'alm-ladder-h', id: 'ladder-h', text: 'Your questions, by how long they wait before coming back' }), row];
  }

  // ---------- Panel ----------
  function drawPanel() {
    drawNudge();
    if (run) return drawQuestion();
    const s = R.summary();
    panel.replaceChildren(h('span', { class: 'obs-kicker', text: 'Spaced review' }));
    if (s.due) {
      panel.append(h('h3', { id: 'review-h', text: plural(s.due, 'question') + ' to revisit today' }),
        h('p', { text: 'These are questions you missed in Play or Learn. Each time you get one right, it waits longer before it comes back: a day, then 3 days, a week, two weeks and a month. Miss it and it starts again tomorrow.' }),
        ...ladder(),
        h('div', { class: 'alm-actions' }, h('button', { type: 'button', class: 'obs-btn solid', text: s.due > ROUND ? 'Review ' + ROUND + ' now' : 'Start the review', onclick: start })));
    } else if (s.waiting) {
      panel.append(h('h3', { id: 'review-h', text: s.doneToday ? 'Review done for today' : 'Nothing to revisit today' }),
        h('p', { text: (s.doneToday ? 'You got ' + s.rightToday + ' of ' + s.doneToday + ' right today. ' : '') + 'Next: ' + plural(s.nextCount, 'question') + ' ' + (dayName(s.next) === 'tomorrow' ? 'tomorrow' : 'on ' + dayName(s.next)) + '. Questions you miss in Play or Learn are added on their own.' }),
        ...ladder());
    } else {
      panel.append(h('h3', { id: 'review-h', text: s.learned ? 'All caught up' : 'Your review list is empty' }),
        h('p', {}, 'When you miss a question in ', h('a', { href: 'stations.html', text: 'Play' }), ' or ', h('a', { href: 'learn.html', text: 'Learn' }), ', it comes back here the next day. Get it right and it waits 3 days, then a week, two weeks and a month. Spacing practice out like this is one of the best-tested ways to remember things for good.'),
        ...(s.learned ? ladder() : []));
    }
  }
  function start() {
    const list = R.due().slice(0, ROUND);
    if (!list.length) { drawPanel(); return; }
    run = { list, i: 0, marks: [] };
    drawQuestion(true);
  }
  function pips() { return h('div', { class: 'alm-pips' }, run.list.map((_, k) => h('i', { class: k < run.marks.length ? (run.marks[k] ? 'ok' : 'no') : k === run.i ? 'now' : null }))); }
  function drawQuestion(focus) {
    const { list, i, marks } = run;
    panel.replaceChildren(h('span', { class: 'obs-kicker', text: 'Spaced review' }));
    if (i >= list.length) {
      const got = marks.filter(Boolean).length;
      run = null;
      const left = R.summary().due;
      panel.append(h('h3', { id: 'review-h', text: got === list.length ? 'All ' + got + ' right' : got + ' of ' + list.length + ' right' }),
        h('p', { text: (got ? 'The ones you got right now wait longer before they come back. ' : '') + (got < list.length ? 'The ones you missed come back tomorrow.' : 'Nicely done.') }),
        ...ladder(),
        h('div', { class: 'alm-actions' }, left ? h('button', { type: 'button', class: 'obs-btn solid', text: 'Review ' + Math.min(ROUND, left) + ' more', onclick: start }) : h('button', { type: 'button', class: 'obs-btn', text: 'Done', onclick: drawPanel })));
      panel.querySelector('button').focus({ preventScroll: true });
      drawNudge();
      return;
    }
    const q = list[i];
    const options = q.order || shuffle([q.right, ...q.wrong]);
    const opts = h('div', { class: 'alm-opts', role: 'group', 'aria-labelledby': 'review-h' });
    const note = h('div', { class: 'alm-review-why', role: 'status', 'aria-live': 'polite' });
    const foot = h('div', { class: 'alm-qfoot' }, pips(), h('span', { text: 'Question ' + (i + 1) + ' of ' + list.length }));
    const source = [q.from, q.subject].filter(Boolean).join(' · ');
    for (const o of options) opts.append(h('button', { type: 'button', text: o, onclick: e => {
      const ok = o === q.right; marks.push(ok);
      const next = R.grade(q.id, ok);
      opts.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.right) b.classList.add('right'); });
      if (!ok) e.currentTarget.classList.add('wrong');
      const when = !next ? '' : next.learned ? 'Learned. It leaves your review list.' : ok ? 'Back ' + gapText(next.days) + ' (' + dayName(next.due) + ').' : 'Back tomorrow, to try again.';
      note.replaceChildren(h('strong', { text: ok ? 'Right. ' : 'Not quite. The answer is ' + q.right + '. ' }), q.why ? q.why + ' ' : '', h('span', { class: 'when', text: when }));
      foot.replaceChildren(pips(), h('button', { type: 'button', class: 'obs-btn solid', text: run.i + 1 < list.length ? 'Next' : 'See how you did', onclick: () => { run.i++; drawQuestion(true); } }));
      foot.lastChild.focus({ preventScroll: true });
      drawNudge();
    } }));
    panel.append(h('p', { class: 'alm-q', id: 'review-h', tabindex: '-1' }, h('small', { text: source + (q.step ? ' · right ' + (q.step === 1 ? 'once' : q.step + ' times') + ' so far' : ' · missed last time') }), q.prompt), opts, note, foot);
    if (focus) {
      panel.querySelector('#review-h').focus({ preventScroll: true });
      // On a phone the globe sticks over the top of the page: keep the new question in sight below it.
      if (matchMedia('(max-width:760px)').matches && panel.getBoundingClientRect().top < innerHeight * .34 + 40) panel.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
  }

  drawPanel();
  // Another tab (or Play in this one) may change the list.
  addEventListener('storage', e => { if (e.key === R.KEY && !run) drawPanel(); });
  addEventListener('pageshow', e => { if (e.persisted && !run) drawPanel(); });
})();
