// Lull Course page (course.html) — Stage 1 shell:
// Loads course/courses.json and the real story text (course/sample-story.json),
// computes reading times from word counts, extracts one-line hooks from each item's own text,
// links chapters to wings/engines/petrol-engines/lesson/index.html?chapter=<id>,
// and opens a built-in simple reader whenever the external lesson file is missing.
(() => {
  'use strict';

  const WPM_DEFAULT = 200;
  const $ = sel => document.querySelector(sel);

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      node.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function countWords(text) {
    const clean = String(text || '').trim();
    return clean ? clean.split(/\s+/).length : 0;
  }

  function readingMinutes(words, wpm = WPM_DEFAULT) {
    return Math.max(1, Math.round(words / wpm));
  }

  function formatMinutes(mins) {
    return mins + ' min read';
  }

  function firstSentence(text, maxChars = 145) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const m = clean.match(/^.*?[.!?](?=\s|$)/);
    const first = m ? m[0].trim() : clean;
    if (first.length <= maxChars) return first;
    return first.slice(0, maxChars - 1).replace(/\s+\S*$/, '') + '…';
  }

  function chapterWords(ch) {
    return (ch.paragraphs || []).reduce((n, p) => n + countWords(p.text), 0);
  }

  function caseWords(cs) {
    let n = countWords(cs.opening) + countWords(cs.explain);
    for (const c of cs.checks || []) n += countWords(c.do) + countWords(c.result);
    for (const c of cs.causes || []) n += countWords(c.text) + countWords(c.why);
    return n;
  }

  function useWords(u) {
    return countWords(u.notice) + countWords(u.means) + countWords(u.tell);
  }

  function statusLabel(st) {
    if (st === 'finished') return 'Finished';
    if (st === 'started') return 'Started';
    return 'New';
  }

  function buildItems(story, wpm) {
    const chapters = (story.chapters || []).map((ch, idx) => {
      const words = chapterWords(ch);
      return {
        kind: 'chapter',
        index: idx + 1,
        id: ch.id,
        title: ch.title,
        hook: firstSentence(ch.paragraphs?.[0]?.text || ''),
        words,
        minutes: readingMinutes(words, wpm),
        raw: ch
      };
    });
    const cases = (story.cases || []).map((cs, idx) => {
      const words = caseWords(cs);
      return {
        kind: 'case',
        index: idx + 1,
        id: cs.id,
        title: cs.title,
        hook: firstSentence(cs.opening || ''),
        words,
        minutes: readingMinutes(words, wpm),
        raw: cs
      };
    });
    const use = (story.use || []).map((u, idx) => {
      const words = useWords(u);
      return {
        kind: 'use',
        index: idx + 1,
        id: 'use-' + (idx + 1),
        title: u.notice,
        hook: firstSentence(u.means || ''),
        drive: u.drive || '',
        words,
        minutes: readingMinutes(words, wpm),
        raw: u
      };
    });
    return { chapters, cases, use, all: [...chapters, ...cases, ...use] };
  }

  function lessonHref(lesson, item) {
    const param = item.kind === 'chapter' ? 'chapter' : item.kind === 'case' ? 'case' : 'use';
    return lesson.href + '?' + param + '=' + encodeURIComponent(item.id);
  }

  async function probeLesson(url) {
    if (!url) return false;
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      if (res.ok) return true;
      if (res.status === 405) {
        const g = await fetch(url, { method: 'GET', cache: 'no-store' });
        return g.ok;
      }
      return false;
    } catch {
      return false;
    }
  }

  let state = {
    catalog: null,
    course: null,
    lesson: null,
    story: null,
    items: null,
    lessonAvailable: false,
    lastFocused: null
  };

  function getStatus(itemId) {
    const api = globalThis.lullCourse;
    if (api && typeof api.status === 'function' && state.course && state.lesson) {
      return api.status(state.course.id, state.lesson.id, itemId);
    }
    return 'new';
  }

  function markOpen(itemId) {
    const api = globalThis.lullCourse;
    if (api && typeof api.open === 'function' && state.course && state.lesson) {
      api.open(state.course.id, state.lesson.id, itemId);
    }
  }

  function markFinish(itemId) {
    const api = globalThis.lullCourse;
    if (api && typeof api.finish === 'function' && state.course && state.lesson) {
      api.finish(state.course.id, state.lesson.id, itemId);
    }
  }

  function pickContinueTarget() {
    const { chapters, cases } = state.items;
    const api = globalThis.lullCourse;
    if (api && typeof api.next === 'function' && state.course) {
      const n = api.next(state.course.id);
      if (n && n.chapter) {
        const found = state.items.all.find(x => x.id === n.chapter);
        if (found) return { item: found, done: !!n.done, status: n.status || getStatus(found.id) };
      }
    }
    const startedCh = chapters.find(c => getStatus(c.id) === 'started');
    if (startedCh) return { item: startedCh, done: false, status: 'started' };
    const newCh = chapters.find(c => getStatus(c.id) === 'new');
    if (newCh) return { item: newCh, done: false, status: 'new' };
    const startedCase = cases.find(c => getStatus(c.id) === 'started');
    if (startedCase) return { item: startedCase, done: false, status: 'started' };
    const newCase = cases.find(c => getStatus(c.id) === 'new');
    if (newCase) return { item: newCase, done: false, status: 'new' };
    return { item: chapters[0], done: true, status: 'finished' };
  }

  function openItem(item, triggerEl) {
    state.lastFocused = triggerEl || document.activeElement;
    markOpen(item.id);
    renderLists();

    if (item.kind === 'chapter' && state.lessonAvailable) {
      location.href = lessonHref(state.lesson, item);
      return;
    }
    openReader(item);
  }

  function closeReader() {
    const dlg = $('#course-reader');
    if (dlg && dlg.open) dlg.close();
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function openReader(item) {
    const dlg = $('#course-reader');
    if (!dlg) return;
    const status = getStatus(item.id);
    const barLabel = item.kind === 'chapter'
      ? 'Chapter ' + item.index + ' of ' + state.items.chapters.length
      : item.kind === 'case'
        ? 'Case ' + item.index + ' of ' + state.items.cases.length
        : 'Use it · Note ' + item.index + ' of ' + state.items.use.length;

    const closeBtn = el('button', {
      type: 'button',
      class: 'reader-btn quiet',
      text: 'Back to course',
      onclick: () => closeReader()
    });

    const bar = el('div', { class: 'reader-bar' },
      closeBtn,
      el('p', { class: 'reader-bar-title', text: state.course.title + ' · ' + barLabel })
    );

    const bodyNodes = [];

    if (!state.lessonAvailable && item.kind === 'chapter') {
      bodyNodes.push(el('p', {
        class: 'reader-edition-note',
        text: 'The interactive 3D lesson page is not available here yet, so you are reading the chapter text in the plain reader.'
      }));
    }

    bodyNodes.push(
      el('p', { class: 'reader-kicker', text: barLabel }),
      el('h2', { id: 'reader-title', text: item.title }),
      el('p', { class: 'reader-meta', text: formatMinutes(item.minutes) + ' · ' + statusLabel(status) })
    );

    if (item.kind === 'chapter') {
      const prose = el('div', { class: 'reader-prose' },
        (item.raw.paragraphs || []).map(p => el('p', { text: p.text }))
      );
      bodyNodes.push(prose);
    } else if (item.kind === 'case') {
      const cs = item.raw;
      const prose = el('div', { class: 'reader-prose' },
        el('p', { text: cs.opening }),
        el('h3', { text: 'What you can check' }),
        el('ul', { class: 'case-checks' },
          (cs.checks || []).map(chk =>
            el('li', null,
              el('details', null,
                el('summary', { text: chk.do }),
                el('p', { class: 'check-result', text: chk.result })
              )
            )
          )
        ),
        el('h3', { text: 'What is the likeliest cause?' })
      );

      const feedback = el('div', { class: 'case-cause-why', role: 'status', 'aria-live': 'polite', hidden: true });
      const explainWrap = el('div', { class: 'case-explain', hidden: true },
        el('h3', { text: 'Why the clues point there' }),
        el('p', { text: cs.explain })
      );

      const causeButtons = (cs.causes || []).map(cause => {
        const btn = el('button', {
          type: 'button',
          class: 'case-cause-btn',
          text: cause.text,
          onclick: () => {
            causeButtons.forEach(b => b.removeAttribute('data-picked'));
            btn.setAttribute('data-picked', cause.right ? 'right' : 'wrong');
            feedback.hidden = false;
            feedback.textContent = (cause.right ? 'That fits every clue. ' : 'Not this one. ') + cause.why;
            if (cause.right) explainWrap.hidden = false;
          }
        });
        return btn;
      });

      const showExplainBtn = el('button', {
        type: 'button',
        class: 'reader-btn quiet',
        text: 'Read full explanation',
        onclick: () => { explainWrap.hidden = false; showExplainBtn.hidden = true; }
      });

      prose.append(el('div', { class: 'case-causes' }, causeButtons), feedback, el('p', null, showExplainBtn), explainWrap);
      bodyNodes.push(prose);
    } else {
      const u = item.raw;
      const dl = el('dl', { class: 'use-note-dl' },
        el('dt', { text: 'What it means' }),
        el('dd', { text: u.means }),
        el('dt', { text: 'Can you keep driving?' }),
        el('dd', { text: u.drive === 'stop now' ? 'Stop now.' : 'Stop soon.' }),
        el('dt', { text: 'What to do and tell a mechanic' }),
        el('dd', { text: u.tell })
      );
      bodyNodes.push(dl);
    }

    const statusMsg = el('p', {
      class: 'reader-status-msg',
      role: 'status',
      'aria-live': 'polite',
      hidden: status !== 'finished',
      text: status === 'finished' ? 'Marked finished.' : ''
    });

    const allSeq = item.kind === 'chapter'
      ? state.items.chapters
      : item.kind === 'case'
        ? state.items.cases
        : state.items.use;
    const nextItem = allSeq[item.index] || (item.kind === 'chapter' ? state.items.cases[0] : null);

    const finishBtn = el('button', {
      type: 'button',
      class: 'reader-btn primary',
      text: status === 'finished' ? 'Finished' : 'Mark finished',
      onclick: () => {
        markFinish(item.id);
        renderLists();
        finishBtn.textContent = 'Finished';
        statusMsg.textContent = 'Marked finished.';
        statusMsg.hidden = false;
        const metaEl = dlg.querySelector('.reader-meta');
        if (metaEl) metaEl.textContent = formatMinutes(item.minutes) + ' · Finished';
      }
    });

    const actions = el('div', { class: 'reader-actions' }, statusMsg, finishBtn);
    if (nextItem) {
      actions.append(el('button', {
        type: 'button',
        class: 'reader-btn',
        text: 'Next: ' + nextItem.title,
        onclick: () => {
          markOpen(nextItem.id);
          renderLists();
          openReader(nextItem);
          dlg.scrollTop = 0;
        }
      }));
    }
    actions.append(el('button', {
      type: 'button',
      class: 'reader-btn quiet',
      text: 'Return to course',
      onclick: () => closeReader()
    }));

    bodyNodes.push(actions);
    const page = el('div', { class: 'reader-page' }, bodyNodes);
    dlg.replaceChildren(bar, page);
    dlg.scrollTop = 0;
    if (!dlg.open) dlg.showModal();
    closeBtn.focus({ preventScroll: true });
  }

  function renderHero() {
    const { course, lesson } = state;
    $('#course-kicker').textContent = course.kicker + ' · ' + lesson.title;
    $('#course-title').textContent = course.title;
    $('#course-summary').textContent = course.summary;
    const img = $('#course-lead-img');
    img.src = course.leadImage;
    img.alt = course.leadImageAlt;
    $('#course-lead-caption').textContent = course.leadCaption || '';
    document.title = course.title + ' · Course · Lull Encyclopedia';
  }

  function renderContinue() {
    const wrap = $('#course-continue-wrap');
    const target = pickContinueTarget();
    const item = target.item;
    if (!item) { wrap.replaceChildren(); return; }

    let eyebrow = 'Start reading';
    let label = item.title;
    if (target.done) {
      eyebrow = 'Course finished · Open any chapter';
      label = 'Revisit: ' + item.title;
    } else if (target.status === 'started') {
      eyebrow = 'Continue where you left off';
      label = item.kind === 'chapter' ? 'Chapter ' + item.index + ': ' + item.title : item.title;
    } else {
      const anyDone = state.items.all.some(x => getStatus(x.id) !== 'new');
      eyebrow = anyDone ? 'Up next' : 'Begin here';
      label = item.kind === 'chapter' ? 'Chapter ' + item.index + ': ' + item.title : item.title;
    }

    const link = el('a', {
      class: 'course-continue',
      href: lessonHref(state.lesson, item),
      'data-chapter': item.id,
      onclick: e => {
        if (!state.lessonAvailable || item.kind !== 'chapter') e.preventDefault();
        openItem(item, link);
      }
    },
      el('span', { class: 'course-continue-text' },
        el('span', { class: 'course-continue-eyebrow', text: eyebrow }),
        el('span', { class: 'course-continue-title', text: label })
      ),
      el('span', { class: 'course-continue-arrow', 'aria-hidden': 'true', text: '→' })
    );
    wrap.replaceChildren(link);
  }

  function renderLists() {
    renderContinue();
    const target = pickContinueTarget();
    const { chapters, cases, use } = state.items;

    const chDone = chapters.filter(c => getStatus(c.id) === 'finished').length;
    const chMins = chapters.reduce((s, c) => s + c.minutes, 0);
    $('#chapters-lesson-title').textContent = state.lesson.title;
    $('#chapters-meta').textContent = chDone
      ? chDone + ' of ' + chapters.length + ' finished · ' + chMins + ' min total'
      : chapters.length + ' chapters · ' + chMins + ' min total';

    const chList = $('#chapter-list');
    chList.replaceChildren(...chapters.map(ch => {
      const st = getStatus(ch.id);
      const isCurrent = !target.done && target.item.id === ch.id;
      const link = el('a', {
        class: 'chapter-link',
        href: lessonHref(state.lesson, ch),
        'data-chapter': ch.id,
        onclick: e => {
          if (!state.lessonAvailable) e.preventDefault();
          openItem(ch, link);
        }
      },
        el('div', { class: 'entry-top' },
          el('h3', { class: 'entry-title', text: ch.title }),
          el('span', { class: 'entry-meta' },
            el('span', { text: formatMinutes(ch.minutes) }),
            el('span', { 'aria-hidden': 'true', text: '·' }),
            el('span', { class: 'entry-status', 'data-status': st, text: statusLabel(st) })
          )
        ),
        el('p', { class: 'entry-hook', text: ch.hook })
      );
      return el('li', {
        class: 'chapter-item' + (isCurrent ? ' is-current' : ''),
        'data-status': st
      },
        el('div', { class: 'chapter-rail', 'aria-hidden': 'true' },
          el('span', { class: 'chapter-dot', text: String(ch.index) })
        ),
        link
      );
    }));

    const csDone = cases.filter(c => getStatus(c.id) === 'finished').length;
    $('#cases-meta').textContent = csDone
      ? csDone + ' of ' + cases.length + ' finished'
      : cases.length + ' cases';

    const csList = $('#case-list');
    csList.replaceChildren(...cases.map(cs => {
      const st = getStatus(cs.id);
      const btn = el('a', {
        class: 'entry-link',
        href: lessonHref(state.lesson, cs),
        'data-case': cs.id,
        onclick: e => {
          e.preventDefault();
          openItem(cs, btn);
        }
      },
        el('span', { class: 'entry-case-num', text: 'Case ' + cs.index }),
        el('div', { class: 'entry-top' },
          el('h3', { class: 'entry-title', text: cs.title }),
          el('span', { class: 'entry-meta' },
            el('span', { text: formatMinutes(cs.minutes) }),
            el('span', { 'aria-hidden': 'true', text: '·' }),
            el('span', { class: 'entry-status', 'data-status': st, text: statusLabel(st) })
          )
        ),
        el('p', { class: 'entry-hook', text: cs.hook })
      );
      return el('li', { class: 'entry-row', 'data-status': st }, btn);
    }));

    const useDone = use.filter(u => getStatus(u.id) === 'finished').length;
    $('#use-meta').textContent = useDone
      ? useDone + ' of ' + use.length + ' read'
      : use.length + ' notes';

    const useList = $('#use-list');
    useList.replaceChildren(...use.map(u => {
      const st = getStatus(u.id);
      const btn = el('button', {
        type: 'button',
        class: 'entry-link',
        'data-use': u.id,
        onclick: () => openItem(u, btn)
      },
        el('div', { class: 'entry-top' },
          el('h3', { class: 'entry-title', text: u.title }),
          el('span', { class: 'entry-meta' },
            el('span', { text: formatMinutes(u.minutes) }),
            el('span', { 'aria-hidden': 'true', text: '·' }),
            el('span', { class: 'entry-status', 'data-status': st, text: statusLabel(st) })
          )
        ),
        el('p', { class: 'entry-hook' },
          u.drive ? el('span', { class: 'use-drive', 'data-drive': u.drive, text: u.drive }) : null,
          u.hook
        )
      );
      return el('li', { class: 'entry-row', 'data-status': st }, btn);
    }));

    const foot = $('#course-foot');
    foot.textContent = 'Nothing is locked. Every chapter, case and note can be opened in any order and revisited whenever you like.';
  }

  function highlightLearnNav() {
    const learnLink = document.querySelector('.obs-links a[data-nav="learn"]');
    if (learnLink) learnLink.setAttribute('aria-current', 'page');
    // Remove trailing separator next to hidden streak in shared bar.
    const dateSpan = document.querySelector('.obs-meta .obs-date');
    if (dateSpan && dateSpan.textContent.trim().endsWith('·')) {
      dateSpan.textContent = dateSpan.textContent.replace(/\s*·\s*$/, '');
    }
  }

  async function init() {
    highlightLearnNav();
    const dlg = $('#course-reader');
    if (dlg) {
      dlg.addEventListener('cancel', () => {
        if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
          setTimeout(() => state.lastFocused.focus({ preventScroll: true }), 0);
        }
      });
    }

    try {
      const catRes = await fetch('course/courses.json');
      if (!catRes.ok) throw new Error('Could not load course catalogue');
      state.catalog = await catRes.json();
      state.course = state.catalog.courses[0];
      state.lesson = state.course.lessons[0];

      const storyRes = await fetch(state.lesson.storySrc);
      if (!storyRes.ok) throw new Error('Could not load lesson text');
      state.story = await storyRes.json();
      state.items = buildItems(state.story, state.catalog.wordsPerMinute || WPM_DEFAULT);

      renderHero();
      renderLists();

      state.lessonAvailable = await probeLesson(state.lesson.href);
      renderLists();
    } catch (err) {
      const notice = $('#course-notice');
      if (notice) {
        notice.hidden = false;
        notice.replaceChildren(el('p', { text: 'Could not load the course files: ' + err.message }));
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
