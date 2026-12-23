// LULL Learn: step-by-step lessons, spaced review (optional practice), course quizzes,
// Today's quick 5-question card quizzes, and the Who's who library.
// Progress stays on this device under `lull.learn`, `lull.review`, and `lull.today`.
(() => {
  'use strict';
  const COURSES = globalThis.lullCourses || [];
  const L = globalThis.lullTodayLib;
  const R = globalThis.lullReview;
  const BAYS = ['Life', 'Matter & Energy', 'Earth & Space', 'Reason', 'Engineering', 'Trades', 'Business', 'Society', 'Arts & Culture'];
  const KEY = 'lull.learn';
  const $ = s => document.querySelector(s);
  const main = $('#main'), player = $('.player'), cardRunner = $('.ww-runner');

  // ---------- Small helpers ----------
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : String(k));
    return n;
  }
  const btn = (text, onclick, cls = 'btn') => h('button', { type: 'button', class: cls, onclick }, text);
  const isoDay = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const slug = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let toastTimer = 0;
  function toast(text) {
    const t = $('.toast'); t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // ---------- Saved progress (lull.learn) ----------
  const blank = () => ({ v: 1, lessons: {}, quizzes: {}, history: [], missed: [], days: [], totals: {} });
  function read() {
    const s = blank(); let old = null;
    try { old = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!old || typeof old !== 'object') return s;
    if (old.lessons && typeof old.lessons === 'object') for (const [id, r] of Object.entries(old.lessons)) if (r && typeof r === 'object') s.lessons[id] = r;
    if (old.quizzes && typeof old.quizzes === 'object') s.quizzes = old.quizzes;
    if (Array.isArray(old.history)) s.history = old.history.filter(r => r && typeof r.s === 'string').slice(0, 30);
    if (Array.isArray(old.missed)) s.missed = [...new Set(old.missed.filter(x => typeof x === 'string'))];
    if (Array.isArray(old.days)) s.days = [...new Set(old.days.filter(x => typeof x === 'string'))];
    return s;
  }
  let store = read();
  let stored = true;
  function save() {
    store.totals = Object.fromEntries(COURSES.map(c => [c.id, c.lessons.length]));
    try { localStorage.setItem(KEY, JSON.stringify(store)); stored = true; } catch { stored = false; }
  }
  function studied() { const d = isoDay(); if (!store.days.includes(d)) store.days.push(d); }
  const lessonRec = id => store.lessons[id] || null;
  const doneCount = c => c.lessons.filter(l => lessonRec(l.id)?.done).length;
  function nextLesson(c) {
    return c.lessons.find(l => !lessonRec(l.id)?.done && lessonRec(l.id)?.step != null) || c.lessons.find(l => !lessonRec(l.id)?.done) || null;
  }
  const course = id => COURSES.find(c => c.id === id);
  const lessonById = id => { for (const c of COURSES) { const i = c.lessons.findIndex(l => l.id === id); if (i >= 0) return { c, l: c.lessons[i], n: i + 1 }; } return null; };

  // ---------- Course questions ----------
  const toQ = (id, subject, row, lesson) => ({ id, subject, q: row[0], a: row[1], w: row[2], why: row[3] || '', lesson });
  function authored(c) {
    const out = [];
    for (const l of c.lessons) l.check.forEach((row, i) => out.push(toQ(l.id + '.q' + (i + 1), c.id, row, l.id)));
    c.more.forEach((row, i) => out.push(toQ(c.id + '.m' + (i + 1), c.id, row)));
    return out;
  }
  const generatedCache = {};
  function generated(subjectId) {
    if (generatedCache[subjectId]) return generatedCache[subjectId];
    const out = [];
    const entry = (globalThis.lullCourseThinkers || []).find(e => e[0] === subjectId);
    const data = entry && entry[1]();
    if (data && Array.isArray(data.thinkers)) {
      const people = data.thinkers.filter(t => Array.isArray(t) && t[0]);
      const works = people.filter(t => t[3] && !/no writings|fragments|^none|^unknown|attributed|teachings|oral/i.test(t[3]) && t[3].length < 90);
      const otherNames = (t, pool) => shuffle(pool.filter(o => o[0] !== t[0])).slice(0, 3).map(o => o[0]);
      for (const t of works) {
        const first = t[3].split(/;\s*/)[0].replace(/\s*\(\d{3,4}[^)]*\)\s*$/, '');
        const wrong = otherNames(t, works);
        if (wrong.length === 3) out.push({ id: subjectId + '.w.' + slug(t[0]), subject: subjectId, gen: true, q: 'Who wrote ' + first + '?', a: t[0], w: wrong, why: t[0] + ' (' + t[1] + '). ' + (t[4] || '') });
      }
      const schools = data.schools || [];
      for (const t of people) {
        const right = schools[t[5]];
        if (!right) continue;
        const wrong = shuffle(schools.filter(s => s !== right)).slice(0, 3);
        if (wrong.length === 3) out.push({ id: subjectId + '.s.' + slug(t[0]), subject: subjectId, gen: true, q: t[0] + ' (' + t[1] + ') belongs with which group?', a: right, w: wrong, why: t[4] || '' });
      }
    }
    return (generatedCache[subjectId] = out);
  }
  const pool = subjectId => {
    const list = subjectId === 'all' ? COURSES : COURSES.filter(c => c.id === subjectId);
    return { mine: list.flatMap(authored), more: list.flatMap(c => generated(c.id)) };
  };
  const poolSize = subjectId => { const p = pool(subjectId); return p.mine.length + p.more.length; };
  function pickQuestions(subjectId, n) {
    const p = pool(subjectId), mine = shuffle(p.mine), more = shuffle(p.more);
    if (!n || n >= mine.length + more.length) return shuffle([...mine, ...more]);
    const fromMine = Math.min(mine.length, Math.max(Math.ceil(n * .6), n - more.length));
    return shuffle([...mine.slice(0, fromMine), ...more.slice(0, n - fromMine)]);
  }
  function questionById(id) {
    const subject = id.split('.')[0];
    const p = pool(subject);
    return p.mine.find(q => q.id === id) || p.more.find(q => q.id === id) || null;
  }

  // ---------- Spaced review (optional practice, moved from Home) ----------
  const REVIEW_ROUND = 10;
  const REVIEW_STEPS = ['1 day', '3 days', '1 week', '2 weeks', '1 month'];
  const dayName = day => {
    if (!R) return day;
    const today = R.iso();
    if (day === R.addDays(today, 1)) return 'tomorrow';
    return new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const gapText = days => days === 1 ? 'tomorrow' : days === 7 ? 'in a week' : days === 14 ? 'in two weeks' : days === 30 ? 'in a month' : 'in ' + days + ' days';
  let reviewRun = null;

  function buildReviewPanel() {
    if (!R) return null;
    const s = R.summary();
    const panel = h('article', { class: 'obs-card alm-panel alm-review', id: 'review', 'aria-labelledby': 'review-h' });

    function ladder() {
      const items = R.list(), today = R.iso(), sum = R.summary();
      const row = h('ol', { class: 'alm-ladder', 'aria-labelledby': 'ladder-h' });
      REVIEW_STEPS.forEach((label, k) => {
        const n = items.filter(i => i.step === k).length, ready = items.filter(i => i.step === k && i.due <= today).length;
        row.append(h('li', { class: n ? 'on' : null }, h('b', { text: String(n) }), h('span', { text: label }), ready ? h('em', { text: ready + ' due' }) : null));
      });
      row.append(h('li', { class: 'done' + (sum.learned ? ' on' : '') }, h('b', { text: String(sum.learned) }), h('span', { text: 'Learned' })));
      return [h('span', { class: 'alm-ladder-h', id: 'ladder-h', text: 'Questions by how long they wait before coming back' }), row];
    }
    function pips() {
      return h('div', { class: 'alm-pips' }, reviewRun.list.map((_, k) => h('i', { class: k < reviewRun.marks.length ? (reviewRun.marks[k] ? 'ok' : 'no') : k === reviewRun.i ? 'now' : null })));
    }
    function startReview() {
      const list = R.due().slice(0, REVIEW_ROUND);
      if (!list.length) { paintPanel(); return; }
      reviewRun = { list, i: 0, marks: [] };
      paintQuestion(true);
    }
    function paintQuestion(focus) {
      const { list, i, marks } = reviewRun;
      panel.replaceChildren(h('span', { class: 'obs-kicker', text: 'Optional practice · Due for review' }));
      if (i >= list.length) {
        const got = marks.filter(Boolean).length;
        reviewRun = null;
        const left = R.summary().due;
        panel.append(
          h('h3', { id: 'review-h', text: got === list.length ? 'All ' + got + ' right' : got + ' of ' + list.length + ' right' }),
          h('p', { text: (got ? 'The ones you got right now wait longer before they come back. ' : '') + (got < list.length ? 'The ones you missed come back tomorrow.' : 'Nicely done.') }),
          ...ladder(),
          h('div', { class: 'alm-actions' }, left ? h('button', { type: 'button', class: 'obs-btn solid', text: 'Review ' + Math.min(REVIEW_ROUND, left) + ' more', onclick: startReview }) : h('button', { type: 'button', class: 'obs-btn', text: 'Done', onclick: paintPanel })));
        panel.querySelector('button')?.focus({ preventScroll: true });
        return;
      }
      const q = list[i];
      const options = q.order || shuffle([q.right, ...q.wrong]);
      const opts = h('div', { class: 'alm-opts', role: 'group', 'aria-labelledby': 'review-h' });
      const note = h('div', { class: 'alm-review-why', role: 'status', 'aria-live': 'polite' });
      const foot = h('div', { class: 'alm-qfoot' }, pips(), h('span', { text: 'Question ' + (i + 1) + ' of ' + list.length }));
      const source = [q.from, q.subject].filter(Boolean).join(' · ');
      for (const o of options) {
        opts.append(h('button', { type: 'button', text: o, onclick: e => {
          const ok = o === q.right; marks.push(ok);
          const next = R.grade(q.id, ok);
          opts.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.right) b.classList.add('right'); });
          if (!ok) e.currentTarget.classList.add('wrong');
          const when = !next ? '' : next.learned ? 'Learned. It leaves your review list.' : ok ? 'Back ' + gapText(next.days) + ' (' + dayName(next.due) + ').' : 'Back tomorrow, to try again.';
          note.replaceChildren(h('strong', { text: ok ? 'Right. ' : 'Not quite. The answer is ' + q.right + '. ' }), q.why ? q.why + ' ' : '', h('span', { class: 'when', text: when }));
          foot.replaceChildren(pips(), h('button', { type: 'button', class: 'obs-btn solid', text: reviewRun.i + 1 < list.length ? 'Next' : 'See how you did', onclick: () => { reviewRun.i++; paintQuestion(true); } }));
          foot.lastChild.focus({ preventScroll: true });
        } }));
      }
      panel.append(h('p', { class: 'alm-q', id: 'review-h', tabindex: '-1' }, h('small', { text: source + (q.step ? ' · right ' + (q.step === 1 ? 'once' : q.step + ' times') + ' so far' : ' · missed last time') }), q.prompt), opts, note, foot);
      if (focus) panel.querySelector('#review-h')?.focus({ preventScroll: true });
    }
    function paintPanel() {
      if (reviewRun) return paintQuestion();
      const sum = R.summary();
      panel.replaceChildren(h('span', { class: 'obs-kicker', text: 'Optional practice · Spaced review' }));
      if (sum.due) {
        panel.append(
          h('h3', { id: 'review-h', text: 'Due for review · ' + plural(sum.due, 'question') }),
          h('p', { text: 'Questions you missed in Play or Learn wait here whenever you feel like revisiting them. Each right answer stretches the gap: a day, 3 days, a week, two weeks and a month.' }),
          ...ladder(),
          h('div', { class: 'alm-actions' }, h('button', { type: 'button', class: 'obs-btn solid', text: sum.due > REVIEW_ROUND ? 'Review ' + REVIEW_ROUND + ' now' : 'Start review', onclick: startReview })));
      } else if (sum.waiting) {
        panel.append(
          h('h3', { id: 'review-h', text: sum.doneToday ? 'Review done for today' : 'Nothing due right now' }),
          h('p', { text: (sum.doneToday ? 'You got ' + sum.rightToday + ' of ' + sum.doneToday + ' right today. ' : '') + 'Next: ' + plural(sum.nextCount, 'question') + ' ' + (dayName(sum.next) === 'tomorrow' ? 'tomorrow' : 'on ' + dayName(sum.next)) + '.' }),
          ...ladder());
      } else {
        panel.append(
          h('h3', { id: 'review-h', text: sum.learned ? 'All caught up' : 'No review questions yet' }),
          h('p', {}, 'Whenever you miss a question in ', h('a', { href: 'stations.html', text: 'Play' }), ' or Learn, it waits here as optional practice. Get it right and it waits 3 days, then a week, two weeks and a month.'),
          ...(sum.learned ? ladder() : []));
      }
    }
    paintPanel();
    if (!s.due && !s.waiting && !s.doneToday && !reviewRun) {
      return h('details', { class: 'learn-fold', id: 'review-fold' },
        h('summary', null,
          h('span', { class: 'fold-text' },
            h('strong', { text: 'Due for review' }),
            h('span', { class: 'fold-preview', text: s.learned ? 'Optional practice · all caught up' : 'Optional practice · nothing waiting yet' })),
          h('span', { class: 'fold-chev', 'aria-hidden': 'true' })),
        h('div', { class: 'fold-body' }, panel));
    }
    return panel;
  }

  // ---------- Views ----------
  function bar(value, total, label) {
    const pct = total ? Math.round(value / total * 100) : 0;
    const b = h('span', { class: 'bar', role: 'img', 'aria-label': label + ': ' + value + ' of ' + total });
    b.append(h('span', { style: 'width:' + pct + '%' }));
    return b;
  }
  function setView(name) {
    for (const a of document.querySelectorAll('.tabs a')) {
      if (a.dataset.view === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  }
  function makeFold(title, preview, body, { open = false, id = null } = {}) {
    return h('details', { class: 'learn-fold', id, open: open || null },
      h('summary', null,
        h('span', { class: 'fold-text' },
          h('strong', { text: title }),
          preview ? h('span', { class: 'fold-preview', text: preview }) : null),
        h('span', { class: 'fold-chev', 'aria-hidden': 'true' })),
      h('div', { class: 'fold-body' }, body));
  }

  function drawHome() {
    setView('learn');
    const totalLessons = COURSES.reduce((a, c) => a + c.lessons.length, 0);
    const done = COURSES.reduce((a, c) => a + doneCount(c), 0);
    main.replaceChildren(
      h('h1', { class: 'view-title' }, 'Learn step by step'),
      h('p', { class: 'lede' }, 'Pick a subject. Short lessons, one idea at a time, then a quick check.')
    );
    const recent = Object.entries(store.lessons).sort((a, b) => String(b[1].at || '').localeCompare(String(a[1].at || '')));
    let cont = null;
    for (const [id] of recent) { const f = lessonById(id); const nx = f && nextLesson(f.c); if (nx) { cont = { c: f.c, l: nx }; break; } }
    if (cont) {
      const n = cont.c.lessons.indexOf(cont.l) + 1;
      main.append(h('a', { class: 'continue', href: '#lesson/' + cont.l.id },
        h('span', { class: 'continue-k' }, 'Continue'),
        h('strong', null, cont.l.title),
        h('span', { class: 'continue-sub' }, cont.c.name + ' · Lesson ' + n + ' of ' + cont.c.lessons.length),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '→')));
    } else if (!done) {
      main.append(h('p', { class: 'hint' }, 'New here? Start with any subject below. Nothing is timed and nothing is lost if you stop halfway.'));
    }
    const rev = R?.summary();
    if (rev && rev.due > 0) {
      main.append(h('a', { class: 'optional-review', href: '#review' },
        h('span', { class: 'continue-k' }, 'Optional practice'),
        h('strong', null, 'Due for review'),
        h('span', { class: 'continue-sub' }, plural(rev.due, 'question') + ' ready whenever you like'),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '→')));
    }
    const folds = h('div', { class: 'bay-folds' });
    BAYS.forEach((bay, idx) => {
      const list = COURSES.filter(c => c.bay === bay);
      if (!list.length) return;
      // Stations from wings/ carry a wing name and sit under it; the original subjects come first, as before.
      const body = h('div'), lists = new Map();
      const ulFor = wing => {
        if (!lists.has(wing)) { lists.set(wing, h('ul', { class: 'subjects' })); if (wing) body.append(h('h3', { class: 'wing-name' }, wing)); body.append(lists.get(wing)); }
        return lists.get(wing);
      };
      let bayDone = 0, bayTotal = 0;
      for (const c of list) {
        const d = doneCount(c), all = c.lessons.length;
        bayDone += d; bayTotal += all;
        const status = d === all ? 'All ' + all + ' lessons done' : d ? d + ' of ' + all + ' lessons done' : all + ' lessons';
        ulFor(c.wing || '').append(h('li', null, h('a', { class: 'subject subject-' + c.id + (d === all ? ' is-done' : ''), href: '#subject/' + c.id },
          h('span', { class: 'subject-name' }, c.name),
          h('span', { class: 'subject-intro' }, c.intro),
          h('span', { class: 'subject-meta' }, bar(d, all, c.name + ' lessons'), h('span', null, status)))));
      }
      const preview = list.map(c => c.name).join(' · ') + (bayDone ? ' (' + bayDone + '/' + bayTotal + ')' : '');
      folds.append(makeFold(bay, preview, body, { open: idx === 0, id: 'bay-' + slug(bay) }));
    });
    main.append(folds);
    main.append(h('p', { class: 'foot-note' }, done + ' of ' + totalLessons + ' lessons done. ', h('a', { href: '#quiz' }, 'Take a quiz'), ' · ', h('a', { href: '#library' }, "Browse Who's who")));
  }

  // Stations from wings/ have no room of their own to open, so they point back to the lessons behind them.
  function theoryLinks(c) {
    const found = (c.theory || []).map(lessonById).filter(Boolean);
    if (!found.length) return '';
    return h('div', { class: 'theory' }, h('h2', { class: 'section' }, 'The theory behind it'),
      found.map(f => h('a', { class: 'station-link', href: '#lesson/' + f.l.id }, f.c.name + ': ' + f.l.title + ' →')));
  }

  function drawSubject(id) {
    const c = course(id);
    if (!c) { location.replace('#learn'); return; }
    setView('learn');
    const d = doneCount(c), all = c.lessons.length, nx = nextLesson(c);
    const startLabel = !nx ? 'Go over lesson 1 again' : lessonRec(nx.id)?.step != null ? 'Continue lesson ' + (c.lessons.indexOf(nx) + 1) : d ? 'Start lesson ' + (c.lessons.indexOf(nx) + 1) : 'Start the first lesson';
    const target = nx || c.lessons[0];
    main.replaceChildren(
      h('a', { class: 'back', href: '#learn' }, '← All subjects'),
      h('h1', { class: 'view-title' }, c.name),
      h('p', { class: 'lede' }, c.intro),
      h('a', { class: 'btn primary wide', href: '#lesson/' + target.id }, startLabel)
    );
    const ol = h('ol', { class: 'lessons' });
    c.lessons.forEach((l, i) => {
      const r = lessonRec(l.id);
      const state = r?.done ? 'Done · ' + r.first + ' of ' + r.of + ' right first time' : r?.step != null ? 'In progress · step ' + (r.step + 1) + ' of ' + l.steps.length : l.steps.length + ' short steps · ' + plural(l.check.length, 'question');
      ol.append(h('li', null, h('a', { class: 'lesson' + (r?.done ? ' is-done' : ''), href: '#lesson/' + l.id },
        h('span', { class: 'lesson-n', 'aria-hidden': 'true' }, r?.done ? '✓' : String(i + 1)),
        h('span', { class: 'lesson-body' }, h('strong', null, l.title), h('span', null, state)))));
    });
    main.append(h('h2', { class: 'section' }, 'Lessons'), ol);
    const size = poolSize(c.id), best = store.quizzes[c.id]?.best;
    main.append(
      h('h2', { class: 'section' }, 'Quiz yourself'),
      h('p', { class: 'muted' }, plural(size, 'question') + ' on ' + c.name + '. No timer, and you see the answer after each one.' + (best != null ? ' Your best: ' + best + '%.' : '')),
      h('div', { class: 'row' },
        btn('Quick quiz · 10', () => startQuiz(c.id, 10), 'btn'),
        btn('Every question · ' + size, () => startQuiz(c.id, 0), 'btn ghost')),
      c.wing ? theoryLinks(c) : h('a', { class: 'station-link', href: 'index.html#' + c.id }, 'Explore the ' + c.name + ' station →')
    );
  }

  let quizSubject = 'all', quizLength = 10;
  function drawQuiz({ focusReview = false } = {}) {
    setView('quiz');
    const subjects = [['all', 'All subjects'], ...COURSES.map(c => [c.id, c.name])];
    if (!subjects.some(s => s[0] === quizSubject)) quizSubject = 'all';
    const size = poolSize(quizSubject);
    const chipGroup = (legend, name, options, current, onpick) => {
      const fs = h('fieldset', { class: 'chips' }, h('legend', null, legend));
      for (const [value, label] of options) {
        const id = name + '-' + value;
        const input = h('input', { type: 'radio', name, id, value: String(value), checked: String(value) === String(current) || null, onchange: () => onpick(value) });
        fs.append(h('span', { class: 'chip' }, input, h('label', { for: id }, label)));
      }
      return fs;
    };
    main.replaceChildren(
      h('h1', { class: 'view-title' }, 'Quiz'),
      h('p', { class: 'lede' }, 'Test what you know. No timer, and you see why after each answer.'));

    // 1. Optional practice: Spaced review (Due for review)
    const revEl = buildReviewPanel();
    if (revEl) {
      if (focusReview && revEl.tagName === 'DETAILS') revEl.open = true;
      main.append(revEl);
    }

    // 2. Course quizzes
    const courseBox = h('div', { class: 'quiz-course-box' });
    if (store.missed.length) {
      courseBox.append(h('button', { type: 'button', class: 'continue', onclick: () => startMistakes() },
        h('span', { class: 'continue-k' }, 'Practise'),
        h('strong', null, 'My mistakes'),
        h('span', { class: 'continue-sub' }, plural(store.missed.length, 'question') + ' to get right'),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '→')));
    }
    courseBox.append(
      chipGroup('Subject', 'quiz-subject', subjects, quizSubject, v => { quizSubject = v; drawQuiz(); $('#quiz-subject-' + v)?.focus(); }),
      chipGroup('How many questions', 'quiz-length', [[5, '5'], [10, '10'], [20, '20'], [0, 'All ' + size]], quizLength, v => { quizLength = +v; }),
      btn('Start the quiz', () => startQuiz(quizSubject, quizLength), 'btn primary wide'));
    if (store.history.length) {
      const ul = h('ul', { class: 'history' });
      for (const r of store.history.slice(0, 6)) {
        const name = r.s === 'all' ? 'All subjects' : r.s === 'mistakes' ? 'My mistakes' : course(r.s)?.name || r.s;
        ul.append(h('li', null, h('span', null, name), h('strong', null, r.score + ' / ' + r.n), h('small', null, new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }))));
      }
      courseBox.append(h('h3', { class: 'sub-section' }, 'Recent quizzes'), ul);
    }
    main.append(makeFold('Subject quizzes', 'All subjects or one station · 5, 10, 20 or all', courseBox, { open: true, id: 'course-quizzes' }));

    // 3. Quick 5-question quizzes (moved from Today's Quizzes tab)
    if (L) {
      L.reload();
      const quickBox = h('div', { class: 'quick-quiz-box' });
      quickBox.append(h('p', { class: 'muted' }, 'Five quick questions from the Who\'s who library. Cards you miss come back sooner.'));
      const grid = h('div', { class: 'ww-quiz-grid' });
      const dueCount = L.all().filter(i => L.due(i.id)).length;
      const modes = [
        ['today', "Today's 5", '☀️', 'Today\'s mix: thinkers, a language word, Anatomy and Elements'],
        ...(dueCount ? [['due', 'Cards to revisit', '🔁', plural(dueCount, 'card') + ' ready']] : []),
        ['shaky', 'My shaky ones', '🌫️', 'The cards you marked unsure'],
        ...L.CATS.map(c => [c.id, c.label, c.icon, c.blurb])
      ];
      for (const [id, name, icon, blurb] of modes) {
        const tile = h('button', { type: 'button', class: 'ww-quiz-tile ww-' + (L.COLOURS[id] || 'gold'), id: 'quiz-' + id },
          h('span', { class: 'ww-qi', 'aria-hidden': 'true' }, icon),
          h('span', { class: 'ww-qn' }, name),
          h('span', { class: 'ww-qb' }, blurb));
        tile.onclick = () => {
          const list = id === 'today' ? L.todaysFive(L.cachedDay()) : L.themed(id);
          if (!list.length) { toast(id === 'due' ? 'No cards waiting right now.' : 'Nothing here yet. Mark a card “Not sure yet” in Who\'s who to add it.'); return; }
          runCardQuiz(list, name, { daily: id === 'today' });
        };
        grid.append(tile);
      }
      quickBox.append(grid);
      main.append(makeFold("Today's 5 & quick card quizzes", "Five-question mixes across thinkers, ideas, elements, the body & languages", quickBox, { open: false, id: 'quick-quizzes' }));
    }

    if (focusReview) {
      const target = $('#review');
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }));
    }
  }

  // ---------- Who's who library (moved from Today's Who's who tab) ----------
  let libCat = 'all', libQuery = '';
  function drawLibrary(cardId) {
    setView('library');
    if (!L) { main.replaceChildren(h('h1', { class: 'view-title' }, "Who's who"), h('p', { class: 'lede' }, 'Library unavailable.')); return; }
    L.reload();
    main.replaceChildren(
      h('h1', { class: 'view-title' }, "Who's who"),
      h('p', { class: 'lede' }, 'Heard a name? Type it. ' + L.items.size + ' people, ideas and words.'));
    const s = h('input', { class: 'ww-search', type: 'search', placeholder: 'Try Hayek, liberalism, Foucault…', value: libQuery, 'aria-label': 'Search the library' });
    const chips = h('div', { class: 'ww-chips' });
    for (const [id, name] of [['all', 'All'], ['thinkers', 'Thinkers'], ['economists', 'Economists'], ['ideas', 'Ideas'], ['people', 'Politicians'], ['science', 'Maths & science'], ['mixups', 'Often confused'], ['elements', 'Elements'], ['body', 'Body'], ['languages', 'Languages']]) {
      const c = h('button', { type: 'button', class: 'ww-chip' + (libCat === id ? ' on' : ''), 'aria-pressed': String(libCat === id) }, name);
      c.onclick = () => { libCat = id; drawLibrary(); };
      chips.append(c);
    }
    const list = h('ul', { class: 'ww-lib-list' });
    const paint = () => {
      list.innerHTML = '';
      const typed = libQuery.trim();
      let rows = L.all().filter(i => libCat === 'all' || i.cat === libCat);
      if (typed) rows = rows.filter(i => L.matches(i, typed)).sort((a, b) => (L.nameMatches(b, typed) - L.nameMatches(a, typed)) || (a.source === b.source ? 0 : a.source === 'plain' ? -1 : 1));
      else rows = rows.sort((a, b) => (a.source === b.source ? 0 : a.source === 'plain' ? -1 : 1));
      for (const i of rows.slice(0, 80)) {
        const b = h('button', { type: 'button', class: 'ww-lib-row', 'data-card': i.id },
          L.medal(i),
          h('span', { class: 'ww-lib-txt' },
            h('span', { class: 'ww-lib-name', text: i.name }),
            h('span', { class: 'ww-lib-tag', text: [i.tag, i.era].filter(Boolean).join(' · ') })),
          L.dots(i.id));
        b.onclick = () => L.openCard(i, { onChange: paint });
        list.append(h('li', null, b));
      }
      if (!rows.length) {
        const li = h('li', { class: 'ww-empty' }, typed ? 'No matches for “' + typed + '”' + (libCat === 'all' ? '. Try a surname, a word or its meaning.' : ' in this topic.') : 'Nothing here yet.');
        if (typed && libCat !== 'all') {
          li.append(' ', h('button', { type: 'button', class: 'ww-link-btn', onclick: () => { libCat = 'all'; drawLibrary(); $('.ww-search')?.focus(); } }, 'Search every topic'));
        }
        list.append(li);
      } else if (rows.length > 80) {
        list.append(h('li', { class: 'ww-empty' }, (rows.length - 80) + ' more. Narrow it with a search.'));
      }
    };
    s.oninput = () => { libQuery = s.value; paint(); };
    main.append(s, chips, list);
    paint();
    if (cardId) {
      const target = L.items.get(decodeURIComponent(cardId));
      if (target) setTimeout(() => L.openCard(target, { onChange: paint }), 30);
    }
  }

  // ---------- Progress ----------
  function drawProgress() {
    setView('progress');
    const totalLessons = COURSES.reduce((a, c) => a + c.lessons.length, 0);
    const done = COURSES.reduce((a, c) => a + doneCount(c), 0);
    const answered = store.history.reduce((a, r) => a + r.n, 0), right = store.history.reduce((a, r) => a + r.score, 0);
    const facts = h('dl', { class: 'facts' });
    for (const [k, v] of [['Lessons done', done + ' / ' + totalLessons], ['Quizzes taken', String(store.history.length)], ['Quiz answers right', answered ? Math.round(right / answered * 100) + '%' : '—'], ['Days learning', String(store.days.length)]]) facts.append(h('div', null, h('dt', null, k), h('dd', null, v)));
    main.replaceChildren(h('h1', { class: 'view-title' }, 'Progress'), facts);
    const ul = h('ul', { class: 'progress-list' });
    for (const c of COURSES) {
      const d = doneCount(c), q = store.quizzes[c.id];
      ul.append(h('li', null, h('a', { href: '#subject/' + c.id },
        h('span', { class: 'p-name' }, c.name),
        bar(d, c.lessons.length, c.name + ' lessons'),
        h('span', { class: 'p-meta' }, d + ' / ' + c.lessons.length + ' lessons · ' + (q ? 'best quiz ' + q.best + '%' : 'no quiz yet')))));
    }
    main.append(h('h2', { class: 'section' }, 'By subject'), ul);
    if (store.missed.length) main.append(h('p', null, btn('Practise my ' + plural(store.missed.length, 'mistake'), () => startMistakes(), 'btn')));
    const status = h('p', { class: 'muted', role: 'status' });
    const reset = btn('Clear learning progress', () => {
      if (!reset.dataset.armed) { reset.dataset.armed = '1'; reset.textContent = 'Press again to clear'; status.textContent = 'This clears lessons, quiz scores and saved mistakes on this device.'; return; }
      store = blank(); save(); drawProgress(); $('#main [role=status]').textContent = 'Learning progress cleared.';
    }, 'btn ghost');
    main.append(h('h2', { class: 'section' }, 'Your data'),
      h('p', { class: 'muted' }, stored ? 'Saved in this browser only. The backup on the stations\' Progress page (Field journal) includes it.' : 'Browser storage is unavailable, so progress lasts only for this visit.'),
      reset, status);
  }

  // ---------- Card quiz runner (Today's 5 and quick card quizzes) ----------
  let cardRun = null, cardOpener = null, cardSeq = 0;
  function runCardQuiz(list, title, opts = {}) {
    if (!L || !list.length || !cardRunner) return;
    const seq = ++cardSeq;
    cardOpener = document.activeElement;
    cardRun = { list: list.map(L.question), i: 0, score: 0, title, daily: !!opts.daily };
    cardRunner.hidden = false;
    document.body.classList.add('playing');
    for (const n of [$('.masthead'), main]) n.inert = true;
    requestAnimationFrame(() => { if (seq !== cardSeq) return; cardRunner.classList.add('up'); });
    askCardNext();
  }
  function endCardQuiz() {
    if (!cardRunner || cardRunner.hidden) return;
    const seq = ++cardSeq;
    cardRunner.classList.remove('up'); cardRun = null;
    document.body.classList.remove('playing');
    for (const n of [$('.masthead'), main]) n.inert = false;
    setTimeout(() => { if (seq === cardSeq) { cardRunner.hidden = true; cardRunner.innerHTML = ''; } }, 220);
    if (location.hash.startsWith('#quiz')) drawQuiz();
    if (cardOpener && cardOpener.isConnected && !cardOpener.closest('[hidden]')) cardOpener.focus({ preventScroll: true });
    cardOpener = null;
  }
  function askCardNext() {
    cardRunner.innerHTML = '';
    const top = h('div', { class: 'ww-run-top' },
      h('p', { class: 'ww-kicker', text: cardRun.title }),
      h('div', { class: 'ww-progress' }, cardRun.list.map((_, k) => h('i', { class: k < cardRun.i ? 'done' : k === cardRun.i ? 'now' : null }))),
      h('button', { type: 'button', class: 'ww-close', 'aria-label': 'Stop the quiz', onclick: endCardQuiz, text: '×' }));
    cardRunner.append(top);
    if (cardRun.i >= cardRun.list.length) return finishCardQuiz();
    const qq = cardRun.list[cardRun.i];
    const body = h('div', { class: 'ww-run-body ww-' + (L.COLOURS[qq.item.cat] || 'gold') },
      h('p', { class: 'ww-run-cat', text: L.catLabel(qq.item.cat) }),
      h('h2', { class: 'ww-run-q', text: qq.q }));
    const opts = h('div', { class: 'ww-opts' });
    for (const o of qq.opts) opts.append(h('button', { type: 'button', class: 'ww-opt', text: o, onclick: () => revealCard(qq, o, opts) }));
    body.append(opts); cardRunner.append(body);
    opts.querySelector('button')?.focus();
  }
  function revealCard(qq, chosen, opts) {
    const right = chosen === qq.a; if (right) cardRun.score++;
    const before = L.store.items[qq.item.id] ? { ...L.store.items[qq.item.id] } : null;
    let savedVal = null;
    const commit = conf => {
      if (savedVal === conf) return;
      if (before) L.store.items[qq.item.id] = { ...before }; else delete L.store.items[qq.item.id];
      L.answer(qq.item.id, right, conf); savedVal = conf;
    };
    for (const b of opts.children) {
      b.disabled = true;
      if (b.textContent === qq.a) b.classList.add('right');
      else if (b.textContent === chosen) b.classList.add('wrong');
    }
    const item = qq.item;
    const card = h('div', { class: 'ww-reveal' });
    const sub = [item.tag, item.era].filter(Boolean).join(' · ');
    card.append(
      h('div', { class: 'ww-sheet-head' }, L.medal(item), h('div', null, h('h3', { text: (right ? '✓ ' : '') + item.name }), sub ? h('p', { class: 'ww-sub', text: sub }) : null)),
      h('p', { text: item.idea }));
    const conf = h('div', { class: 'ww-confidence' });
    const label = h('label', { class: 'ww-conf-label', for: 'ww-run-conf', text: 'How sure are you about this now? ' });
    const val = h('span', { class: 'ww-conf-val' });
    const input = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(right ? 75 : 30), id: 'ww-run-conf' });
    const word = v => v >= 80 ? 'Solid' : v >= 60 ? 'Fairly sure' : v >= 40 ? 'Hazy' : 'Lost';
    const paint = () => { val.textContent = word(+input.value); input.style.setProperty('--p', input.value + '%'); };
    input.oninput = paint; paint();
    input.onchange = () => commit(+input.value);
    commit(+input.value);
    label.append(val); conf.append(label, input); card.append(conf);
    const next = h('button', { type: 'button', class: 'btn primary', text: cardRun.i === cardRun.list.length - 1 ? 'Finish' : 'Next', onclick: () => { commit(+input.value); cardRun.i++; askCardNext(); } });
    card.append(next);
    opts.after(card); next.focus({ preventScroll: true });
    if (!reduceMotion()) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function finishCardQuiz() {
    L.store.quizzes++;
    if (cardRun.daily) { L.store.quizDay = L.isoDay(); L.markDay(); }
    L.save();
    const n = cardRun.list.length;
    const body = h('div', { class: 'ww-run-body done' },
      h('p', { class: 'ww-run-cat', text: cardRun.title }),
      h('h2', { class: 'ww-run-q', text: cardRun.score + ' out of ' + n }),
      h('p', { class: 'ww-run-sub', text: cardRun.score === n ? 'Clean sweep.' : cardRun.score >= n - 1 ? 'Nearly all of them.' : 'The ones you missed will come back for practice.' }),
      h('div', { class: 'ww-run-actions' },
        h('button', { type: 'button', class: 'btn primary', text: 'Back to Quiz', onclick: endCardQuiz }),
        h('a', { class: 'btn ghost', href: 'profile.html', text: 'View Profile' })));
    cardRunner.append(body);
    body.querySelector('button')?.focus();
  }

  // ---------- The player: lessons and course quizzes ----------
  let run = null, returnTo = '#learn', lastFocus = null, drawn = 0;
  function openPlayer() {
    if (player.hidden) lastFocus = document.activeElement;
    player.hidden = false; document.body.classList.add('playing');
    for (const n of [$('.masthead'), main]) n.inert = true;
  }
  function closePlayer() {
    run = null; player.hidden = true; player.replaceChildren(); document.body.classList.remove('playing');
    for (const n of [$('.masthead'), main]) n.inert = false;
  }
  function keepPlace() {
    if (run?.kind !== 'lesson' || run.phase !== 'steps') return;
    const r = store.lessons[run.l.id] || (store.lessons[run.l.id] = {});
    if (!r.done) { r.step = run.i; r.at = new Date().toISOString(); save(); }
  }
  function leave() {
    keepPlace();
    const back = run?.backable, to = returnTo; closePlayer();
    if (back) history.back();
    else if (location.hash !== to) location.replace(to); else route();
  }
  function shell({ eyebrow, title, progress, body, foot, label }) {
    const top = h('div', { class: 'p-top' },
      h('button', { type: 'button', class: 'p-close', 'aria-label': label || 'Leave', onclick: leave }, '✕'),
      h('div', { class: 'p-progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(progress[1]), 'aria-valuenow': String(progress[0]), 'aria-label': 'Progress' }, h('span', { style: 'width:' + Math.round(progress[0] / progress[1] * 100) + '%' })),
      h('span', { class: 'p-count' }, progress[2] || ''));
    const card = h('div', { class: 'p-card' }, h('p', { class: 'p-eyebrow' }, eyebrow), h('h2', { id: 'player-title', tabindex: '-1' }, title), body);
    player.replaceChildren(top, h('div', { class: 'p-scroll' }, card), h('div', { class: 'p-foot' }, foot));
    player.querySelector('.p-scroll').scrollTop = 0;
  }
  function startLesson(id) {
    const f = lessonById(id);
    if (!f) { location.replace('#learn'); return; }
    const rec = lessonRec(id);
    run = { kind: 'lesson', backable: run?.backable ?? drawn > 0, c: f.c, l: f.l, n: f.n, phase: 'steps', i: rec && !rec.done && rec.step != null ? Math.min(rec.step, f.l.steps.length - 1) : 0 };
    returnTo = '#subject/' + f.c.id;
    openPlayer(); studied(); drawStep(true);
  }
  function drawStep(focusTitle) {
    const { l, c, n, i } = run, total = l.steps.length;
    const [heading, text] = l.steps[i];
    const last = i === total - 1;
    const back = btn('Back', () => { run.i--; drawStep(true); }, 'btn ghost');
    if (i === 0) back.disabled = true;
    const next = btn(last ? 'Check what I learned' : 'Next', () => {
      if (last) { startCheck(); return; }
      run.i++; const r = store.lessons[l.id] || (store.lessons[l.id] = {}); if (!r.done) r.step = run.i; r.at = new Date().toISOString(); save(); drawStep(true);
    }, 'btn primary');
    shell({ eyebrow: c.name + ' · Lesson ' + n + ' · ' + l.title, title: heading, progress: [i + 1, total + 1, 'Step ' + (i + 1) + ' of ' + total], body: h('p', { class: 'p-text' }, text), foot: [back, next], label: 'Leave the lesson (your place is kept)' });
    (focusTitle ? player.querySelector('h2') : next).focus({ preventScroll: true });
  }
  function startCheck() {
    run.phase = 'check';
    run.queue = run.l.check.map((row, k) => toQ(run.l.id + '.q' + (k + 1), run.c.id, row, run.l.id));
    run.total = run.queue.length; run.firstTry = 0; run.seen = new Set(); run.cleared = 0;
    drawQuestion();
  }
  function startQuiz(subjectId, n) {
    const list = pickQuestions(subjectId, n);
    if (!list.length) { toast('No questions here yet.'); return; }
    returnTo = location.hash || '#quiz';
    if (returnTo.startsWith('#lesson') || returnTo === '#run') returnTo = '#quiz';
    run = { kind: 'quiz', backable: true, subject: subjectId, queue: list, total: list.length, score: 0, k: 0, misses: [] };
    history.pushState(null, '', '#run'); openPlayer(); studied(); drawQuestion();
  }
  function startMistakes() {
    const list = shuffle(store.missed.map(questionById).filter(Boolean)).slice(0, 20);
    store.missed = store.missed.filter(id => questionById(id));
    if (!list.length) { save(); toast('No mistakes saved. Nice.'); route(); return; }
    returnTo = location.hash || '#quiz';
    run = { kind: 'quiz', backable: true, subject: 'mistakes', queue: list, total: list.length, score: 0, k: 0, misses: [] };
    history.pushState(null, '', '#run'); openPlayer(); studied(); drawQuestion();
  }
  function drawQuestion() {
    const lesson = run.kind === 'lesson';
    const q = lesson ? run.queue[0] : run.queue[run.k];
    const options = shuffle([q.a, ...q.w]);
    const pos = lesson ? run.cleared : run.k;
    const eyebrow = lesson ? 'Quick check · ' + run.l.title : (run.subject === 'all' ? 'All subjects' : run.subject === 'mistakes' ? 'My mistakes · ' + (course(q.subject)?.name || '') : course(run.subject)?.name || '') + ' quiz';
    const list = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'player-title' });
    const feedback = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
    const next = btn('Choose an answer', null, 'btn primary');
    next.disabled = true;
    options.forEach((text, k) => {
      const b = h('button', { type: 'button', class: 'option', 'data-key': String(k + 1) }, h('span', { class: 'opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + k)), h('span', null, text));
      b.onclick = () => answer(q, text, b, list, feedback, next);
      list.append(b);
    });
    shell({ eyebrow, title: q.q, progress: [pos, run.total, 'Question ' + Math.min(pos + 1, run.total) + ' of ' + run.total], body: [list, feedback], foot: [next], label: lesson ? 'Leave the lesson' : 'Stop the quiz' });
    player.querySelector('h2').focus({ preventScroll: true });
  }
  function answer(q, chosen, chosenBtn, list, feedback, next) {
    if (list.dataset.done) return;
    list.dataset.done = '1';
    const right = chosen === q.a;
    for (const b of list.children) {
      b.disabled = true;
      const t = b.lastChild.textContent;
      if (t === q.a) { b.classList.add('is-right'); b.append(h('span', { class: 'mark' }, ' ✓ correct')); }
      else if (b === chosenBtn) { b.classList.add('is-wrong'); b.append(h('span', { class: 'mark' }, ' ✗ your answer')); }
    }
    studied();
    const lesson = run.kind === 'lesson';
    if (!lesson || !run.seen.has(q.id)) globalThis.lullReview?.answered({ id: 'learn:' + q.id, from: 'Learn', subject: course(q.subject)?.name || '', prompt: q.q, right: q.a, wrong: q.w, why: q.why }, right);
    let lead;
    if (right) lead = h('strong', null, ['Right!', "Yes, that's it.", 'Correct.', 'Well done.'][Math.floor(Math.random() * 4)]);
    else lead = h('strong', null, 'Not quite. The answer is: ' + q.a + '.');
    feedback.className = 'feedback ' + (right ? 'good' : 'bad');
    feedback.replaceChildren(lead, q.why ? h('p', null, q.why) : '', !right && lesson ? h('p', { class: 'again' }, 'This one will come back in a moment, so you can try it again.') : '');
    if (lesson) {
      const firstTime = !run.seen.has(q.id); run.seen.add(q.id);
      run.queue.shift();
      if (right) { run.cleared++; if (firstTime) run.firstTry++; }
      else run.queue.push(q);
      next.textContent = run.queue.length ? 'Next question' : 'Finish the lesson';
      next.onclick = () => run.queue.length ? drawQuestion() : finishLesson();
    } else {
      if (right) { run.score++; store.missed = store.missed.filter(id => id !== q.id); }
      else { run.misses.push({ q, chosen }); if (!store.missed.includes(q.id)) store.missed.push(q.id); }
      save();
      run.k++;
      next.textContent = run.k < run.total ? 'Next question' : 'See my score';
      next.onclick = () => run.k < run.total ? drawQuestion() : finishQuiz();
    }
    next.disabled = false; next.focus({ preventScroll: true });
    if (!reduceMotion()) feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finishLesson() {
    const { c, l, n } = run;
    const prev = store.lessons[l.id] || {};
    store.lessons[l.id] = { done: true, at: new Date().toISOString(), first: Math.max(prev.done ? prev.first || 0 : 0, run.firstTry), of: run.total, times: (prev.times || 0) + 1 };
    save();
    const nx = c.lessons[n] || null;
    const allDone = doneCount(c) === c.lessons.length;
    const body = [
      h('p', { class: 'p-text' }, 'You got ' + run.firstTry + ' of ' + run.total + ' right first time' + (run.firstTry === run.total ? '. Perfect.' : ', and every one right in the end.')),
      l.see ? h('div', { class: 'tryit' }, h('strong', null, 'See it for yourself'), h('p', null, l.see), h('a', { href: 'index.html#' + c.id }, 'Open the ' + c.name + ' station →')) : ''
    ];
    const foot = [];
    if (nx) foot.push(btn('Back to ' + c.name, leave, 'btn ghost'), btn('Next lesson', () => { location.replace('#lesson/' + nx.id); }, 'btn primary'));
    else foot.push(btn('Back to ' + c.name, leave, 'btn ghost'), btn('Take the ' + c.name + ' quiz', () => { closePlayer(); location.replace('#subject/' + c.id); startQuiz(c.id, 10); }, 'btn primary'));
    shell({ eyebrow: c.name + ' · Lesson ' + n + (allDone && !nx ? ' · subject complete' : ''), title: (allDone && !nx ? 'All ' + c.name + ' lessons done' : 'Lesson done') + ' ✓', progress: [1, 1, ''], body, foot, label: 'Close' });
    player.querySelector('h2').focus({ preventScroll: true });
  }
  function finishQuiz() {
    const { subject, score, total, misses } = run;
    const pct = Math.round(score / total * 100);
    if (subject !== 'mistakes') {
      const prev = store.quizzes[subject] || { best: 0, runs: 0 };
      store.quizzes[subject] = { best: Math.max(prev.best || 0, pct), last: pct, runs: (prev.runs || 0) + 1, at: new Date().toISOString() };
    }
    store.history.unshift({ s: subject, score, n: total, at: new Date().toISOString() });
    store.history = store.history.slice(0, 30);
    save();
    const word = pct === 100 ? 'Perfect score.' : pct >= 80 ? 'Great work.' : pct >= 50 ? 'Good going. Lessons can help with the rest.' : 'A good start. Try the lessons, then come back.';
    const body = [h('p', { class: 'score' }, h('strong', null, score + ' / ' + total), h('span', null, pct + '%')), h('p', { class: 'p-text' }, word)];
    if (misses.length) {
      const ul = h('ul', { class: 'review' });
      for (const m of misses) ul.append(h('li', null, h('span', { class: 'r-q' }, m.q.q), h('span', { class: 'r-a' }, 'Answer: ' + m.q.a), h('span', { class: 'r-you' }, 'You chose: ' + m.chosen)));
      body.push(h('h3', null, 'To go over'), ul);
    }
    const foot = [btn('Done', leave, 'btn ghost')];
    if (misses.length) foot.push(btn('Retry the ' + plural(misses.length, 'miss', 'misses'), () => {
      run = { kind: 'quiz', backable: true, subject: 'mistakes', queue: shuffle(misses.map(m => m.q)), total: misses.length, score: 0, k: 0, misses: [] }; drawQuestion();
    }, 'btn primary'));
    else foot.push(btn('Another quiz', () => { const s = subject === 'mistakes' ? 'all' : subject; run = null; startQuizInPlace(s); }, 'btn primary'));
    shell({ eyebrow: (subject === 'all' ? 'All subjects' : subject === 'mistakes' ? 'My mistakes' : course(subject)?.name) + ' quiz', title: 'Your score', progress: [1, 1, ''], body, foot, label: 'Close' });
    player.querySelector('h2').focus({ preventScroll: true });
  }
  function startQuizInPlace(subjectId) {
    const list = pickQuestions(subjectId, 10);
    run = { kind: 'quiz', backable: true, subject: subjectId, queue: list, total: list.length, score: 0, k: 0, misses: [] };
    drawQuestion();
  }

  addEventListener('keydown', e => {
    if (cardRunner && !cardRunner.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); endCardQuiz(); }
      return;
    }
    if (player.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); leave(); return; }
    if (/^[1-4]$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const b = player.querySelector('.option[data-key="' + e.key + '"]');
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });

  // ---------- Routing ----------
  function route() {
    const hash = location.hash.slice(1) || 'learn';
    const [view, ...rest] = hash.split('/');
    const arg = rest.join('/');
    if (view === 'run') { if (!run) location.replace('#quiz'); return; }
    if (view === 'lesson') { if (run?.kind !== 'lesson' || run.l.id !== arg) startLesson(arg); return; }
    if (!player.hidden) { keepPlace(); closePlayer(); }
    if (cardRunner && !cardRunner.hidden) endCardQuiz();
    L?.closeCard?.();
    drawn++;
    if (view === 'subject') drawSubject(arg);
    else if (view === 'quiz') {
      drawQuiz();
      if (arg === 'today' && L) {
        const list = L.todaysFive(L.cachedDay());
        if (list.length) setTimeout(() => runCardQuiz(list, "Today's 5", { daily: true }), 40);
      }
    }
    else if (view === 'review') drawQuiz({ focusReview: true });
    else if (view === 'library') drawLibrary(arg);
    else if (view === 'progress') drawProgress();
    else drawHome();
    scrollTo(0, 0);
    const back = lastFocus; lastFocus = null;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
  }
  addEventListener('hashchange', route);
  addEventListener('pagehide', keepPlace);
  addEventListener('storage', e => { if (R && e.key === R.KEY && !reviewRun && (location.hash === '#quiz' || location.hash === '#review')) drawQuiz(); });
  save();
  route();
  globalThis.lullLearn = { pickQuestions, poolSize, get store() { return store; } };
})();
