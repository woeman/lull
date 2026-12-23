// Lull Course page (course.html) — Stages 1–3:
// Course shell, device progress & deep links (course/progress.js), plain-text fallback
// reader when wings/engines/petrol-engines/lesson/index.html is absent or offline,
// and 2 / 7 / 21-day recall checks with explain/predict and chain-of-events ordering.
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

  function formatDateNice(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return isoStr || '';
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  }

  function hookFrom(text, maxChars = 155) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const sentences = clean.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [clean];
    let out = sentences[0].trim();
    if (out.length < 70 && sentences[1] && (out.length + 1 + sentences[1].trim().length) <= maxChars) {
      out = out + ' ' + sentences[1].trim();
    }
    if (out.length <= maxChars) return out;
    return out.slice(0, maxChars - 1).replace(/\s+\S*$/, '') + '…';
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

  // Deterministic non-identity shuffle for ordering exercises.
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function scrambledIndices(len, seedStr) {
    const arr = Array.from({ length: len }, (_, i) => i);
    if (len < 2) return arr;
    let x = hashSeed(seedStr) || 1;
    for (let i = len - 1; i > 0; i--) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      const j = (x >>> 0) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // Guarantee the starting order is never already solved.
    if (arr.every((v, i) => v === i)) {
      arr.push(arr.shift());
    }
    return arr;
  }

  function buildItems(story, wpm) {
    const chapters = (story.chapters || []).map((ch, idx) => {
      const words = chapterWords(ch);
      return {
        kind: 'chapter',
        index: idx + 1,
        id: ch.id,
        title: ch.title,
        hook: hookFrom(ch.paragraphs?.[0]?.text || ''),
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
        hook: hookFrom(cs.opening || ''),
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
        hook: hookFrom(u.means || ''),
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

  function queryParam(name) {
    try { return new URLSearchParams(location.search).get(name); } catch { return null; }
  }

  function forceReaderMode() {
    return queryParam('reader') === '1';
  }

  async function probeLesson(url) {
    if (!url || forceReaderMode()) return false;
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

  const state = {
    catalog: null,
    course: null,
    lesson: null,
    story: null,
    items: null,
    lessonAvailable: false,
    lastFocused: null,
    activeReaderId: null
  };

  function api() {
    return globalThis.lullCourse;
  }

  function getStatus(itemId) {
    const c = api();
    if (c && state.course && state.lesson) return c.status(state.course.id, state.lesson.id, itemId);
    return 'new';
  }

  function markOpen(itemId) {
    const c = api();
    if (c && state.course && state.lesson) c.open(state.course.id, state.lesson.id, itemId);
  }

  function markFinish(itemId) {
    const c = api();
    if (c && state.course && state.lesson) c.finish(state.course.id, state.lesson.id, itemId);
  }

  function dueChecksForCourse() {
    const c = api();
    if (!c || !state.course || !state.lesson) return [];
    const checksMap = state.lesson.checks || {};
    return c.due().filter(d => d.course === state.course.id && Array.isArray(checksMap[d.chapter]) && checksMap[d.chapter].length > 0);
  }

  function showNotice(message, buttonLabel, onAction) {
    const box = $('#course-notice');
    if (!box) return;
    if (!message) {
      box.hidden = true;
      box.replaceChildren();
      return;
    }
    const dismiss = el('button', {
      type: 'button',
      text: buttonLabel || 'Dismiss',
      onclick: () => {
        if (typeof onAction === 'function') onAction();
        showNotice(null);
      }
    });
    box.hidden = false;
    box.replaceChildren(el('p', { text: message }), dismiss);
  }

  function syncUrl(chapterId, replace = false) {
    const c = api();
    if (!c || !state.course || !state.lesson || typeof history?.replaceState !== 'function') return;
    const url = chapterId
      ? c.buildLink(state.course.id, state.lesson.id, chapterId)
      : c.buildLink(state.course.id, null, null);
    try {
      if (replace) history.replaceState({ chapterId: chapterId || null }, '', url);
      else history.pushState({ chapterId: chapterId || null }, '', url);
    } catch {}
  }

  function pickContinueTarget() {
    const { chapters, cases } = state.items;
    const c = api();
    if (c && state.course) {
      const n = c.next(state.course.id);
      if (n && n.chapter) {
        const found = state.items.all.find(x => x.id === n.chapter);
        if (found) return { item: found, done: !!n.done, status: n.status || getStatus(found.id) };
      }
    }
    const startedCh = chapters.find(ch => getStatus(ch.id) === 'started');
    if (startedCh) return { item: startedCh, done: false, status: 'started' };
    const newCh = chapters.find(ch => getStatus(ch.id) === 'new');
    if (newCh) return { item: newCh, done: false, status: 'new' };
    const startedCs = cases.find(cs => getStatus(cs.id) === 'started');
    if (startedCs) return { item: startedCs, done: false, status: 'started' };
    const newCs = cases.find(cs => getStatus(cs.id) === 'new');
    if (newCs) return { item: newCs, done: false, status: 'new' };
    return { item: chapters[0], done: true, status: 'finished' };
  }

  function openItem(item, triggerEl, opts = {}) {
    state.lastFocused = triggerEl || document.activeElement;
    markOpen(item.id);
    renderAll();

    const online = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (item.kind === 'chapter' && state.lessonAvailable && online && !opts.forceReader) {
      location.href = lessonHref(state.lesson, item);
      return;
    }
    if (!opts.skipUrl) syncUrl(item.id, !!opts.replaceUrl);
    openReader(item);
  }

  function closeReader(opts = {}) {
    const dlg = $('#course-reader');
    state.activeReaderId = null;
    if (dlg && dlg.open) dlg.close();
    if (!opts.skipUrl) syncUrl(null, true);
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function openReader(item) {
    const dlg = $('#course-reader');
    if (!dlg) return;
    state.activeReaderId = item.id;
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

    const offlineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
    if ((!state.lessonAvailable || offlineNow) && item.kind === 'chapter') {
      bodyNodes.push(el('p', {
        class: 'reader-edition-note',
        text: offlineNow
          ? 'You appear to be offline, so this chapter is open in the built-in plain reader.'
          : 'The interactive lesson page is not available here yet, so this chapter is open in the built-in plain reader.'
      }));
    }

    const readerHeading = el('h2', { id: 'reader-title', tabindex: '-1', text: item.title });
    bodyNodes.push(
      el('p', { class: 'reader-kicker', text: barLabel }),
      readerHeading,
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
      text: status === 'finished'
        ? (item.kind === 'chapter' ? 'Finished. A brief recall check will wait for you in 2 days.' : 'Finished.')
        : ''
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
        renderAll();
        finishBtn.textContent = 'Finished';
        statusMsg.textContent = item.kind === 'chapter'
          ? 'Finished. A brief recall check will wait for you in 2 days.'
          : 'Finished.';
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
          renderAll();
          syncUrl(nextItem.id, true);
          openReader(nextItem);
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
    readerHeading.focus({ preventScroll: true });
  }

  /* ---------- Stage 3: Recall checks ---------- */
  function closeRecall() {
    const dlg = $('#course-recall');
    if (dlg && dlg.open) dlg.close();
    renderAll();
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function openRecallCheck(dueItem, triggerEl) {
    const dlg = $('#course-recall');
    const checks = state.lesson?.checks?.[dueItem.chapter];
    if (!dlg || !Array.isArray(checks) || !checks.length) return;
    if (triggerEl) state.lastFocused = triggerEl;

    const chapterObj = state.items.chapters.find(x => x.id === dueItem.chapter);
    const chapterTitle = chapterObj?.title || dueItem.title || dueItem.chapter;
    const ratings = [];
    let partIdx = 0;

    function renderPart() {
      const part = checks[partIdx];
      const total = checks.length;
      const barClose = el('button', {
        type: 'button',
        class: 'reader-btn quiet',
        text: 'Back to course',
        onclick: () => closeRecall()
      });
      const bar = el('div', { class: 'reader-bar' },
        barClose,
        el('p', {
          class: 'reader-bar-title',
          text: 'Recall check · ' + chapterTitle + ' · Part ' + (partIdx + 1) + ' of ' + total
        })
      );

      const page = el('div', { class: 'recall-page' });
      const kindLabel = part.kind === 'order' ? 'Put in order' : 'Explain or predict';
      const promptHeading = el('h2', { id: 'recall-title', class: 'recall-prompt', tabindex: '-1', text: part.prompt });
      page.append(
        el('p', { class: 'recall-part-meta', text: 'Part ' + (partIdx + 1) + ' of ' + total + ' · ' + kindLabel }),
        promptHeading
      );

      const gradeWrap = el('div', { hidden: true });
      function renderGradeControls() {
        const label = part.kind === 'order' ? 'How close was your order?' : 'How close was your answer?';
        const pick = rating => {
          ratings.push({ id: part.id, kind: part.kind, rating });
          partIdx += 1;
          if (partIdx < total) renderPart();
          else renderSummary();
        };
        gradeWrap.replaceChildren(
          el('p', { class: 'recall-hint', text: label }),
          el('div', { class: 'recall-grade-row', role: 'group', 'aria-label': 'Mark how well you recalled this' },
            el('button', { type: 'button', class: 'recall-btn is-primary', 'data-grade': 'got-it', text: 'Got it', onclick: () => pick('got-it') }),
            el('button', { type: 'button', class: 'recall-btn', 'data-grade': 'nearly', text: 'Nearly', onclick: () => pick('nearly') }),
            el('button', { type: 'button', class: 'recall-btn', 'data-grade': 'not-yet', text: 'Not yet', onclick: () => pick('not-yet') })
          )
        );
        gradeWrap.hidden = false;
      }

      if (part.kind === 'order') {
        const steps = part.steps || [];
        const liveMsg = el('p', { class: 'course-sr-only', role: 'status', 'aria-live': 'polite' });
        const c = api();
        let order = scrambledIndices(steps.length, part.id + ':' + (c ? c.today() : ''));
        let checked = false;

        page.append(
          el('p', { class: 'recall-hint', text: 'Use Up and Down to arrange the steps from first to last, then check your order.' }),
          liveMsg
        );

        const list = el('ol', { class: 'order-list' });
        const revealBox = el('div', { class: 'recall-reveal-box', hidden: true });
        const actionRow = el('div', { class: 'recall-action-row' });
        const checkBtn = el('button', {
          type: 'button',
          class: 'reader-btn primary',
          text: 'Check order',
          onclick: () => {
            checked = true;
            actionRow.hidden = true;
            drawOrderList();
            const exact = order.every((stepIdx, pos) => stepIdx === pos);
            revealBox.hidden = false;
            revealBox.replaceChildren(
              el('p', { class: 'recall-reveal-label', text: exact ? 'Every step in order' : 'Correct order' }),
              el('ol', { class: 'recall-correct-chain' }, steps.map(s => el('li', { text: s }))),
              part.answer ? el('p', { class: 'recall-hint', text: part.answer }) : null
            );
            renderGradeControls();
            const firstGrade = gradeWrap.querySelector('button');
            if (firstGrade) firstGrade.focus({ preventScroll: true });
          }
        });
        actionRow.append(checkBtn);

        function drawOrderList(focusMove) {
          list.replaceChildren(...order.map((stepIdx, pos) => {
            const upBtn = el('button', {
              type: 'button',
              class: 'order-move',
              disabled: checked || pos === 0,
              'aria-label': 'Move step ' + (pos + 1) + ' up',
              text: 'Up',
              onclick: () => {
                if (checked || pos === 0) return;
                [order[pos - 1], order[pos]] = [order[pos], order[pos - 1]];
                liveMsg.textContent = 'Moved to position ' + pos + ' of ' + order.length + '.';
                drawOrderList({ pos: pos - 1, dir: 'up' });
              }
            });
            const downBtn = el('button', {
              type: 'button',
              class: 'order-move',
              disabled: checked || pos === order.length - 1,
              'aria-label': 'Move step ' + (pos + 1) + ' down',
              text: 'Down',
              onclick: () => {
                if (checked || pos === order.length - 1) return;
                [order[pos + 1], order[pos]] = [order[pos], order[pos + 1]];
                liveMsg.textContent = 'Moved to position ' + (pos + 2) + ' of ' + order.length + '.';
                drawOrderList({ pos: pos + 1, dir: 'down' });
              }
            });

            const rightControl = checked
              ? el('span', {
                  class: 'order-result-tag' + (stepIdx === pos ? '' : ' is-moved'),
                  text: stepIdx === pos ? 'In place' : 'Step ' + (stepIdx + 1)
                })
              : el('span', { class: 'order-controls' }, upBtn, downBtn);

            return el('li', { class: 'order-item', 'data-step-index': String(stepIdx) },
              el('span', { class: 'order-num', text: String(pos + 1) }),
              el('span', { class: 'order-text', text: steps[stepIdx] }),
              rightControl
            );
          }));

          if (focusMove) {
            const rows = list.querySelectorAll('.order-item');
            const targetRow = rows[focusMove.pos];
            if (targetRow) {
              const buttons = targetRow.querySelectorAll('button.order-move');
              const preferred = focusMove.dir === 'up' ? buttons[0] : buttons[1];
              const fallback = focusMove.dir === 'up' ? buttons[1] : buttons[0];
              (preferred && !preferred.disabled ? preferred : fallback)?.focus({ preventScroll: true });
            }
          }
        }

        drawOrderList();
        page.append(list, actionRow, revealBox, gradeWrap);
      } else {
        const inputId = 'recall-note-' + part.id;
        const input = el('textarea', {
          id: inputId,
          class: 'recall-input',
          rows: '2',
          placeholder: 'Optional: jot a few words before revealing…'
        });
        const revealBox = el('div', { class: 'recall-reveal-box', hidden: true },
          el('p', { class: 'recall-reveal-label', text: 'From ' + chapterTitle }),
          el('p', { class: 'recall-answer-text', text: part.answer })
        );
        const actionRow = el('div', { class: 'recall-action-row' });
        const revealBtn = el('button', {
          type: 'button',
          class: 'reader-btn primary',
          text: 'Reveal answer',
          onclick: () => {
            actionRow.hidden = true;
            revealBox.hidden = false;
            renderGradeControls();
            const firstGrade = gradeWrap.querySelector('button');
            if (firstGrade) firstGrade.focus({ preventScroll: true });
          }
        });
        actionRow.append(revealBtn);

        page.append(
          el('label', { class: 'recall-hint', for: inputId, text: 'Think through your answer, or jot a few words below, then reveal.' }),
          input,
          actionRow,
          revealBox,
          gradeWrap
        );
      }

      dlg.replaceChildren(bar, page);
      dlg.scrollTop = 0;
      if (!dlg.open) dlg.showModal();
      promptHeading.focus({ preventScroll: true });
    }

    function renderSummary() {
      const c = api();
      const partScores = ratings.map(r => r.rating);
      const outcome = c
        ? c.recordCheck(dueItem.course, dueItem.lesson, dueItem.chapter, partScores, { parts: ratings })
        : { rating: 'got-it', days: 7, due: '', completed: false, chapterLink: '' };

      renderAll();
      const remainingDue = dueChecksForCourse();
      const nextDue = remainingDue[0] || null;

      const barClose = el('button', {
        type: 'button',
        class: 'reader-btn quiet',
        text: 'Back to course',
        onclick: () => closeRecall()
      });
      const bar = el('div', { class: 'reader-bar' },
        barClose,
        el('p', { class: 'reader-bar-title', text: 'Recall check · ' + chapterTitle })
      );

      let heading = 'Saved for later';
      let body = '';
      if (outcome.rating === 'not-yet') {
        heading = 'Back in 2 days';
        body = 'This check will return in 2 days (' + formatDateNice(outcome.due) + '). Re-reading "' + chapterTitle + '" now is the quickest way to settle it.';
      } else if (outcome.rating === 'nearly') {
        heading = 'Nearly there';
        body = 'This check will return in ' + outcome.days + ' days (' + formatDateNice(outcome.due) + ') so you can try it once more.';
      } else if (outcome.completed) {
        heading = 'Check finished';
        body = 'You have recalled "' + chapterTitle + '" across the 2, 7 and 21 day intervals. It leaves the due list, and the chapter stays open on the course page whenever you want it.';
      } else {
        heading = 'Good for now';
        body = 'This check will rest for ' + outcome.days + ' days and return on ' + formatDateNice(outcome.due) + '.';
      }

      const actions = el('div', { class: 'recall-summary-actions' });
      if (chapterObj && (outcome.rating === 'not-yet' || outcome.rating === 'nearly')) {
        const chHref = c ? c.buildLink(dueItem.course, dueItem.lesson, dueItem.chapter) : lessonHref(state.lesson, chapterObj);
        const chapterLink = el('a', {
          class: 'reader-btn' + (outcome.rating === 'not-yet' ? ' primary' : ''),
          href: chHref,
          'data-revisit-chapter': chapterObj.id,
          text: 'Open Chapter ' + chapterObj.index + ': ' + chapterObj.title,
          onclick: e => {
            e.preventDefault();
            dlg.close();
            openItem(chapterObj, null);
          }
        });
        actions.append(chapterLink);
      }

      if (nextDue) {
        actions.append(el('button', {
          type: 'button',
          class: 'reader-btn' + (outcome.rating === 'got-it' ? ' primary' : ''),
          text: 'Next check: ' + nextDue.title,
          onclick: () => openRecallCheck(nextDue)
        }));
      }

      actions.append(el('button', {
        type: 'button',
        class: 'reader-btn' + (!nextDue && outcome.rating === 'got-it' ? ' primary' : ' quiet'),
        text: 'Back to course',
        onclick: () => closeRecall()
      }));

      const page = el('div', { class: 'recall-page' },
        el('p', { class: 'recall-part-meta', text: 'Recall check · ' + chapterTitle }),
        el('h2', { id: 'recall-title', class: 'recall-prompt', text: heading }),
        el('div', { class: 'recall-summary-box' },
          el('p', { text: body }),
          actions
        )
      );

      dlg.replaceChildren(bar, page);
      dlg.scrollTop = 0;
      const firstAction = actions.querySelector('a, button');
      (firstAction || barClose).focus({ preventScroll: true });
    }

    renderPart();
  }

  function renderDueLine() {
    const box = $('#course-due');
    if (!box) return;
    const due = dueChecksForCourse();
    if (!due.length) {
      box.hidden = true;
      box.replaceChildren();
      return;
    }

    const first = due[0];
    const extra = due.length - 1;
    const text = el('p', { class: 'course-due-text' },
      due.length === 1 ? 'Recall check ready: ' : due.length + ' recall checks ready: ',
      el('strong', { text: first.title }),
      extra > 0 ? ' and ' + extra + ' more (about 1 min each)' : ' (about 1 min)'
    );
    const btn = el('button', {
      type: 'button',
      class: 'course-due-btn',
      text: 'Begin check',
      onclick: () => openRecallCheck(first, btn)
    });

    box.hidden = false;
    box.replaceChildren(text, btn);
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

    let eyebrow = 'Begin here';
    let label = item.title;
    if (target.done) {
      eyebrow = 'All chapters and cases finished';
      label = 'Revisit Chapter 1: ' + item.title;
    } else if (target.status === 'started') {
      eyebrow = 'Continue where you left off';
      label = item.kind === 'chapter' ? 'Chapter ' + item.index + ': ' + item.title : 'Case ' + item.index + ': ' + item.title;
    } else {
      const anyStartedOrDone = state.items.all.some(x => getStatus(x.id) !== 'new');
      eyebrow = anyStartedOrDone ? 'Continue with' : 'Begin here';
      label = item.kind === 'chapter' ? 'Chapter ' + item.index + ': ' + item.title : 'Case ' + item.index + ': ' + item.title;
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

  function renderAll() {
    renderContinue();
    renderDueLine();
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
      const link = el('a', {
        class: 'entry-link',
        href: lessonHref(state.lesson, cs),
        'data-case': cs.id,
        onclick: e => {
          e.preventDefault();
          openItem(cs, link);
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
      return el('li', { class: 'entry-row', 'data-status': st }, link);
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

    const c = api();
    const forcedToday = queryParam('today');
    const dateNote = c && c.isValidIso(forcedToday) ? ' Viewing date ' + forcedToday + '.' : '';
    $('#course-foot').textContent = 'Nothing is locked. Every chapter, case and note stays open to read or revisit in any order. Progress stays on this device.' + dateNote;
  }

  function applyRoute(search, opts = {}) {
    const c = api();
    if (!c || !state.items) return;
    const parsed = c.parseLink(search);

    if (parsed.fallback && parsed.unknown) {
      const label = parsed.unknown.field === 'course'
        ? 'That course was not found, so here is ' + state.course.title + '.'
        : 'That part of ' + state.course.title + ' was not found, so here is the full course page.';
      showNotice(label, 'Dismiss');
      if (state.activeReaderId) closeReader({ skipUrl: true });
      return;
    }

    if (parsed.chapter) {
      const item = state.items.all.find(x => x.id === parsed.chapter);
      if (item) {
        openItem(item, null, { skipUrl: true, forceReader: opts.forceReader });
        return;
      }
    }

    if (state.activeReaderId) closeReader({ skipUrl: true });
  }

  function highlightLearnNav() {
    const learnLink = document.querySelector('.obs-links a[data-nav="learn"]');
    if (learnLink) learnLink.setAttribute('aria-current', 'page');
    const dateSpan = document.querySelector('.obs-meta .obs-date');
    if (dateSpan && dateSpan.textContent.trim().endsWith('·')) {
      dateSpan.textContent = dateSpan.textContent.replace(/\s*·\s*$/, '');
    }
  }

  async function init() {
    highlightLearnNav();
    const readerDlg = $('#course-reader');
    if (readerDlg) {
      readerDlg.addEventListener('cancel', () => {
        state.activeReaderId = null;
        syncUrl(null, true);
        if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
          setTimeout(() => state.lastFocused.focus({ preventScroll: true }), 0);
        }
      });
    }
    const recallDlg = $('#course-recall');
    if (recallDlg) {
      recallDlg.addEventListener('cancel', () => {
        renderAll();
        if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
          setTimeout(() => state.lastFocused.focus({ preventScroll: true }), 0);
        }
      });
    }

    addEventListener('popstate', () => applyRoute(location.search));
    addEventListener('lull-course', () => { if (state.items) renderAll(); });

    const c = api();
    const brokenSave = c ? c.wasCorrupted() : false;

    try {
      const catRes = await fetch('course/courses.json');
      if (!catRes.ok) throw new Error('Could not load course catalogue');
      state.catalog = await catRes.json();

      const preParse = c ? c.parseLink(location.search) : { course: state.catalog.defaultCourse };
      state.course = state.catalog.courses.find(x => x.id === preParse.course) || state.catalog.courses[0];
      state.lesson = state.course.lessons[0];

      const storyRes = await fetch(state.lesson.storySrc);
      if (!storyRes.ok) throw new Error('Could not load lesson text');
      state.story = await storyRes.json();
      state.items = buildItems(state.story, state.catalog.wordsPerMinute || WPM_DEFAULT);

      if (c) {
        c.register({
          defaultCourse: state.catalog.defaultCourse,
          courses: state.catalog.courses.map(course => ({
            id: course.id,
            title: course.title,
            lessons: course.lessons.map(lesson => ({
              id: lesson.id,
              aliases: lesson.aliases || [],
              title: lesson.title,
              href: lesson.href,
              chapters: lesson.id === state.lesson.id ? state.items.chapters.map(x => ({ id: x.id, title: x.title })) : [],
              cases: lesson.id === state.lesson.id ? state.items.cases.map(x => ({ id: x.id, title: x.title })) : [],
              use: lesson.id === state.lesson.id ? state.items.use.map(x => ({ id: x.id, title: x.title })) : []
            }))
          }))
        });
      }

      renderHero();
      renderAll();

      if (brokenSave) {
        showNotice(
          'Saved course progress on this device could not be read, so the page started fresh.',
          'Start fresh',
          () => { c?.repairCorrupted(); renderAll(); }
        );
      }

      state.lessonAvailable = await probeLesson(state.lesson.href);
      renderAll();
      applyRoute(location.search);
    } catch (err) {
      showNotice('Could not load the course files: ' + err.message, 'Dismiss');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
