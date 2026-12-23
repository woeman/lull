// Lull Petrol Engine Interactive Lesson
// Reads ALL lesson prose, chapters, cases, and "Use it" signs dynamically from
// ../story/story.json so any rewritten story.json in the same schema just works.

import { mountEngine, VIEWS } from '../model/engine.js';

const STORAGE_KEY = 'lull.petrol-lesson.v1';
const STORY_URL = new URL('../story/story.json', import.meta.url);
const OVERLAY_VIEWS = new Set(['energy', 'dashboard', 'firing-order']);
const REDUCED_MOTION = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;

const $ = id => document.getElementById(id);

const els = {
  bar: $('lesson-bar'),
  chapterNav: $('chapter-nav'),
  placeReadout: $('place-readout'),
  progressFill: $('progress-fill'),
  enginePane: $('engine-pane'),
  stageArea: document.querySelector('.engine-stage-area'),
  viewport: $('viewport'),
  hudViewName: $('hud-view-name'),
  hudTelemetry: $('hud-telemetry'),
  hudStroke: $('hud-stroke'),
  hudSlow: $('hud-slow'),
  hudRpm: $('hud-rpm'),
  tapHint: $('tap-hint'),
  brandTop: $('brand-top'),
  partSheet: $('part-sheet'),
  partName: $('part-name'),
  partSentence: $('part-sentence'),
  partClose: $('part-close'),
  engineControls: $('engine-controls'),
  btnPlay: $('btn-play'),
  btnPause: $('btn-pause'),
  btnSlow: $('btn-slow'),
  btnSlowM: $('btn-slow-m'),
  btnStep: $('btn-step'),
  btnCut: $('btn-cut'),
  btnMore: $('btn-more'),
  btnSync: $('btn-sync'),
  speedSlider: $('speed-slider'),
  speedOut: $('speed-out'),
  lessonTitle: $('lesson-title'),
  resumeBanner: $('resume-banner'),
  resumeLabel: $('resume-label'),
  btnResume: $('btn-resume'),
  btnRestart: $('btn-restart'),
  heroToc: $('hero-toc'),
  heroTocExtra: $('hero-toc-extra'),
  chaptersRoot: $('chapters-root'),
  casesSection: $('cases-section'),
  casesHeading: $('cases-heading'),
  casesProgressPill: $('cases-progress-pill'),
  casesRoot: $('cases-root'),
  useSection: $('use-section'),
  useIntro: $('use-intro'),
  useFilters: $('use-filters'),
  useRoot: $('use-root'),
  btnTop: $('btn-top')
};

function viewLabel(name) {
  return VIEWS[name]?.label || name.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { pIndex: 0, sectionId: null, cases: {} };
    const parsed = JSON.parse(raw);
    return {
      pIndex: Number.isInteger(parsed?.pIndex) ? parsed.pIndex : 0,
      sectionId: typeof parsed?.sectionId === 'string' ? parsed.sectionId : null,
      cases: parsed?.cases && typeof parsed.cases === 'object' ? parsed.cases : {}
    };
  } catch {
    return { pIndex: 0, sectionId: null, cases: {} };
  }
}

function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors calmly
  }
}

function normalizeDrive(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'stop now') return { key: 'stop now', label: 'Stop now', cls: 'badge-stop-now' };
  if (s === 'stop soon') return { key: 'stop soon', label: 'Stop soon', cls: 'badge-stop-soon' };
  if (s === 'keep driving') return { key: 'keep driving', label: 'Keep driving', cls: 'badge-keep-driving' };
  return { key: s || 'note', label: raw || 'Note', cls: 'badge-stop-soon' };
}

function smoothScrollTo(el, block = 'center') {
  if (!el) return;
  const isMobile = window.innerWidth < 960;
  const behavior = REDUCED_MOTION ? 'auto' : 'smooth';
  if (block === 'top') {
    const offset = isMobile
      ? (els.bar.offsetHeight + els.enginePane.offsetHeight + 16)
      : (els.bar.offsetHeight + 24);
    const y = Math.max(0, window.scrollY + el.getBoundingClientRect().top - offset);
    window.scrollTo({ top: y, behavior });
    return;
  }
  const rect = el.getBoundingClientRect();
  const topBound = isMobile
    ? (els.bar.offsetHeight + els.enginePane.offsetHeight)
    : els.bar.offsetHeight;
  const targetY = topBound + (window.innerHeight - topBound) * (isMobile ? 0.34 : 0.42);
  const y = Math.max(0, window.scrollY + rect.top + Math.min(rect.height * 0.35, 60) - targetY);
  window.scrollTo({ top: y, behavior });
}

// ---------- Boot Lesson ----------
const saved = loadProgress();
let engine = null;
let currentPart = null;
let currentView = 'cut-open';
let activeParagraphEl = null;
let paragraphEls = [];
let sectionTargets = [];
let activeUseFilter = 'all';

let hasInteractedEngine = false;
function updateTapHint(viewName) {
  els.tapHint.hidden = hasInteractedEngine || Boolean(currentPart) || OVERLAY_VIEWS.has(viewName);
}

function syncEngineUI(st) {
  if (!st) return;
  currentView = st.view || currentView;
  const isSlow = Boolean(st.playing && st.slowMotion);
  els.btnPlay.setAttribute('aria-pressed', String(st.playing && !st.slowMotion));
  els.btnPause.setAttribute('aria-pressed', String(!st.playing));
  els.btnSlow.setAttribute('aria-pressed', String(isSlow));
  els.btnSlowM.setAttribute('aria-pressed', String(isSlow));
  els.btnCut.setAttribute('aria-pressed', String(st.cutOpen));
  els.btnMore.classList.toggle('has-slow', isSlow);
  els.speedSlider.value = String(st.rpm);
  els.speedOut.textContent = st.rpm + ' RPM';
  els.hudViewName.textContent = viewLabel(st.view);
  if (st.stroke) els.hudStroke.textContent = st.stroke.name;
  els.hudSlow.hidden = !isSlow;
  els.hudRpm.textContent = st.rpm + ' RPM';
  els.stageArea.classList.toggle('is-dashboard', st.view === 'dashboard');
  updateTapHint(st.view);
}

function showPart(part) {
  currentPart = part;
  if (part) hasInteractedEngine = true;
  els.stageArea.classList.toggle('has-part-sheet', Boolean(part));
  if (!part) {
    els.partSheet.hidden = true;
    updateTapHint(currentView);
    return;
  }
  els.partName.textContent = part.name;
  els.partSentence.textContent = part.sentence;
  els.partSheet.hidden = false;
  els.tapHint.hidden = true;
}

function triggerView(viewName, opts) {
  if (!engine || !viewName || !VIEWS[viewName]) return false;
  return engine.showView(viewName, opts);
}

// Fetch story.json and mount 3D engine in parallel for fast startup
const [storyResp, mountedEngine] = await Promise.all([
  fetch(STORY_URL),
  mountEngine(els.viewport, {
    preserveDrawingBuffer: /[?&]shot=1\b/.test(location.search),
    onState: syncEngineUI,
    onSelect: showPart
  })
]);

engine = mountedEngine;
globalThis.showView = (name, opts) => engine.showView(name, opts);
globalThis.petrolEngine = engine;

if (!storyResp.ok) {
  els.lessonTitle.textContent = 'Could not load lesson';
  throw new Error('Failed to load story.json: ' + storyResp.status);
}
const story = await storyResp.json();

// ---------- Render All Content Dynamically From story.json ----------
if (story.title) {
  els.lessonTitle.textContent = story.title;
  document.title = story.title + ' · Lull';
}

const chapters = Array.isArray(story.chapters) ? story.chapters : [];
const cases = Array.isArray(story.cases) ? story.cases : [];
const useItems = Array.isArray(story.use) ? story.use : [];

// 1. Render Top Nav & Hero TOC
function jumpToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  smoothScrollTo(target, 'top');
  const firstP = target.querySelector('.story-p');
  if (firstP) setActiveParagraph(firstP, { forceView: true });
}

function addNavPill(id, shortLabel, fullTitle) {
  const a = document.createElement('a');
  a.className = 'nav-pill';
  a.href = '#' + id;
  a.dataset.target = id;
  a.title = fullTitle;
  a.innerHTML = '<span class="nav-dot" aria-hidden="true"></span>';
  a.append(document.createTextNode(shortLabel));
  a.addEventListener('click', e => {
    e.preventDefault();
    jumpToSection(id);
  });
  els.chapterNav.append(a);
  return a;
}

chapters.forEach((ch, idx) => {
  const secId = 'chapter-' + (ch.id || (idx + 1));
  addNavPill(secId, `Ch ${idx + 1}`, `Chapter ${idx + 1}: ${ch.title}`);

  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = '#' + secId;
  const num = document.createElement('span');
  num.className = 'toc-num';
  num.textContent = String(idx + 1).padStart(2, '0');
  const titleSpan = document.createElement('span');
  titleSpan.textContent = ch.title;
  a.append(num, titleSpan);
  a.addEventListener('click', e => {
    e.preventDefault();
    jumpToSection(secId);
  });
  li.append(a);
  els.heroToc.append(li);
});

if (cases.length) {
  addNavPill('cases-section', 'Cases', `Cases (${cases.length})`);
}
if (useItems.length) {
  addNavPill('use-section', 'Use it', `Use it (${useItems.length})`);
}
if (cases.length || useItems.length) {
  els.heroTocExtra.hidden = false;
  if (cases.length) {
    const a = document.createElement('a');
    a.href = '#cases-section';
    a.innerHTML = '<strong>Cases</strong><span>' + cases.length + ' to solve</span>';
    a.addEventListener('click', e => { e.preventDefault(); smoothScrollTo(els.casesSection, 'top'); });
    els.heroTocExtra.append(a);
  }
  if (useItems.length) {
    const a = document.createElement('a');
    a.href = '#use-section';
    a.innerHTML = '<strong>Use it</strong><span>' + useItems.length + ' signs</span>';
    a.addEventListener('click', e => { e.preventDefault(); smoothScrollTo(els.useSection, 'top'); });
    els.heroTocExtra.append(a);
  }
}

// 2. Render Chapters & Paragraphs
let globalPIndex = 0;
const chapterMetaByPIndex = [];

chapters.forEach((ch, cIdx) => {
  const secId = 'chapter-' + (ch.id || (cIdx + 1));
  const section = document.createElement('section');
  section.className = 'chapter';
  section.id = secId;
  section.dataset.sectionLabel = `Chapter ${cIdx + 1} · ${ch.title}`;
  section.setAttribute('aria-labelledby', secId + '-title');

  const head = document.createElement('header');
  head.className = 'chapter-head';

  const kicker = document.createElement('span');
  kicker.className = 'chapter-kicker';
  kicker.textContent = `Chapter ${cIdx + 1} of ${chapters.length}`;

  const h2 = document.createElement('h2');
  h2.className = 'chapter-title';
  h2.id = secId + '-title';
  h2.textContent = ch.title;

  head.append(kicker, h2);
  section.append(head);

  const paras = Array.isArray(ch.paragraphs) ? ch.paragraphs : [];
  paras.forEach(pData => {
    const pIdx = globalPIndex++;
    const p = document.createElement('p');
    p.className = 'story-p';
    p.id = 'p-' + pIdx;
    p.dataset.pIndex = String(pIdx);
    p.dataset.chapterId = secId;
    if (pData.view) p.dataset.view = pData.view;
    p.tabIndex = 0;

    const textNode = document.createTextNode(pData.text || '');
    p.append(textNode);

    if (pData.view) {
      const br = document.createElement('br');
      const tag = document.createElement('span');
      tag.className = 'p-view-tag';
      tag.textContent = viewLabel(pData.view);
      p.append(br, tag);
    }

    const activateFromTap = () => {
      setActiveParagraph(p, { forceView: true });
    };
    p.addEventListener('click', activateFromTap);
    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateFromTap();
      }
    });

    section.append(p);
    paragraphEls.push(p);
    chapterMetaByPIndex.push({
      secId,
      label: `Chapter ${cIdx + 1} · ${ch.title}`,
      short: `Ch ${cIdx + 1}/${chapters.length}`
    });
  });

  els.chaptersRoot.append(section);
  sectionTargets.push(section);
});

// 3. Render Cases (opening, 6 checks in any order, 4 causes, explanation)
function updateCasesProgress() {
  if (!cases.length) return;
  const solvedCount = cases.filter((c, i) => saved.cases[c.id || ('case-' + (i + 1))]?.solved).length;
  els.casesProgressPill.textContent = `${solvedCount} of ${cases.length} solved`;
  els.casesProgressPill.classList.toggle('all-solved', solvedCount === cases.length);
}

if (cases.length) {
  els.casesSection.hidden = false;
  els.casesSection.dataset.sectionLabel = 'Cases';
  els.casesHeading.textContent = cases.length === 1 ? 'A case to solve' : `${cases.length} cases`;
  sectionTargets.push(els.casesSection);
  updateCasesProgress();

  cases.forEach((cData, cIdx) => {
    const caseId = cData.id || ('case-' + (cIdx + 1));
    const state = saved.cases[caseId] || { checked: [], tried: [], solved: false };
    if (!Array.isArray(state.checked)) state.checked = [];
    if (!Array.isArray(state.tried)) state.tried = [];
    saved.cases[caseId] = state;

    const card = document.createElement('article');
    card.className = 'case-card' + (state.solved ? ' is-solved' : '');
    card.id = 'case-' + caseId;

    const head = document.createElement('div');
    head.className = 'case-head';
    const num = document.createElement('span');
    num.className = 'case-num';
    num.textContent = `Case ${cIdx + 1} of ${cases.length}`;
    const badge = document.createElement('span');
    badge.className = 'case-badge';
    badge.textContent = 'Solved';
    badge.hidden = !state.solved;
    head.append(num, badge);

    const h3 = document.createElement('h3');
    h3.className = 'case-title';
    h3.textContent = cData.title || `Case ${cIdx + 1}`;

    const opening = document.createElement('p');
    opening.className = 'case-opening';
    opening.textContent = cData.opening || '';

    // Checks subhead + live counter
    const checks = Array.isArray(cData.checks) ? cData.checks : [];
    const checksHead = document.createElement('div');
    checksHead.className = 'case-subhead';
    const checksH4 = document.createElement('h4');
    checksH4.textContent = 'Checks (tap in any order)';
    const checksCounter = document.createElement('span');
    checksCounter.className = 'case-counter';
    const updateChecksCounter = () => {
      checksCounter.textContent = `${state.checked.length} of ${checks.length} checked`;
    };
    updateChecksCounter();
    checksHead.append(checksH4, checksCounter);

    const checksList = document.createElement('div');
    checksList.className = 'checks-list';
    const checkItems = [];

    checks.forEach((ck, kIdx) => {
      const item = document.createElement('div');
      const already = state.checked.includes(kIdx);
      item.className = 'check-item' + (already ? ' is-checked' : '');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'check-btn';
      btn.setAttribute('aria-expanded', String(already));

      const mark = document.createElement('span');
      mark.className = 'check-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✓';

      const doSpan = document.createElement('span');
      doSpan.className = 'check-do';
      doSpan.textContent = ck.do || '';

      btn.append(mark, doSpan);

      if (ck.view) {
        const vp = document.createElement('span');
        vp.className = 'check-view-pill';
        vp.textContent = viewLabel(ck.view);
        btn.append(vp);
      }

      const res = document.createElement('div');
      res.className = 'check-result';
      res.textContent = ck.result || '';
      res.hidden = !already;

      btn.addEventListener('click', () => {
        if (!state.checked.includes(kIdx)) {
          state.checked.push(kIdx);
          item.classList.add('is-checked');
          res.hidden = false;
          btn.setAttribute('aria-expanded', 'true');
          updateChecksCounter();
          saved.sectionId = 'cases-section';
          saveProgress(saved);
        }
        for (const other of checkItems) other.classList.remove('is-active-check');
        item.classList.add('is-active-check');
        if (ck.view) triggerView(ck.view);
      });

      item.append(btn, res);
      checksList.append(item);
      checkItems.push(item);
    });

    // Causes subhead + four choices
    const causes = Array.isArray(cData.causes) ? cData.causes : [];
    const causesHead = document.createElement('div');
    causesHead.className = 'case-subhead';
    const causesH4 = document.createElement('h4');
    causesH4.textContent = 'Choose the likeliest cause';
    causesHead.append(causesH4);

    const causesList = document.createElement('div');
    causesList.className = 'causes-list';

    const explainBox = document.createElement('div');
    explainBox.className = 'case-explain';
    explainBox.hidden = !state.solved;
    const exH5 = document.createElement('h5');
    exH5.textContent = 'Why this fits';
    const exP = document.createElement('p');
    exP.textContent = cData.explain || '';
    explainBox.append(exH5, exP);

    const revealBtn = document.createElement('button');
    revealBtn.type = 'button';
    revealBtn.className = 'r-btn case-explain-toggle';
    revealBtn.textContent = 'Show full explanation';
    revealBtn.hidden = state.solved || state.tried.length === 0;
    revealBtn.addEventListener('click', () => {
      explainBox.hidden = false;
      revealBtn.hidden = true;
    });

    causes.forEach((ca, aIdx) => {
      const wrap = document.createElement('div');
      const wasTried = state.tried.includes(aIdx);
      wrap.className = 'cause-wrap' + (wasTried ? (ca.right ? ' is-right' : ' is-wrong') : '');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cause-btn';
      btn.setAttribute('aria-pressed', String(wasTried));

      const letter = document.createElement('span');
      letter.className = 'cause-letter';
      letter.textContent = String.fromCharCode(65 + aIdx);

      const textSpan = document.createElement('span');
      textSpan.textContent = ca.text || '';
      btn.append(letter, textSpan);

      const fb = document.createElement('div');
      fb.className = 'cause-feedback';
      fb.hidden = !wasTried;

      const verdict = document.createElement('span');
      verdict.className = 'cause-verdict';
      verdict.textContent = ca.right ? 'Fits every clue' : 'Not the best fit';

      const whyP = document.createElement('div');
      whyP.textContent = ca.why || '';
      fb.append(verdict, whyP);

      btn.addEventListener('click', () => {
        if (!state.tried.includes(aIdx)) state.tried.push(aIdx);
        btn.setAttribute('aria-pressed', 'true');
        wrap.classList.add(ca.right ? 'is-right' : 'is-wrong');
        fb.hidden = false;
        if (ca.right) {
          state.solved = true;
          card.classList.add('is-solved');
          badge.hidden = false;
          explainBox.hidden = false;
          revealBtn.hidden = true;
          updateCasesProgress();
          // Gently bring the newly unlocked explanation into view if it fell below the fold
          requestAnimationFrame(() => {
            const er = explainBox.getBoundingClientRect();
            if (er.bottom > window.innerHeight - 16) {
              const delta = Math.min(er.bottom - window.innerHeight + 32, er.top - (window.innerWidth < 960 ? 340 : 80));
              if (delta > 0) window.scrollBy({ top: delta, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
            }
          });
        } else if (!state.solved && explainBox.hidden) {
          revealBtn.hidden = false;
        }
        saved.sectionId = 'cases-section';
        saveProgress(saved);
      });

      wrap.append(btn, fb);
      causesList.append(wrap);
    });

    card.append(head, h3, opening, checksHead, checksList, causesHead, causesList, revealBtn, explainBox);
    els.casesRoot.append(card);
  });
}

// 4. Render "Use it" (10 signs with clear stop now / stop soon / keep driving labels)
if (useItems.length) {
  els.useSection.hidden = false;
  els.useSection.dataset.sectionLabel = 'Use it';
  els.useIntro.textContent = `${useItems.length} real-world signs, what they mean, whether to keep driving or stop, and what to tell a mechanic.`;
  sectionTargets.push(els.useSection);

  const counts = { all: useItems.length, 'stop now': 0, 'stop soon': 0, 'keep driving': 0 };
  const signCards = [];

  useItems.forEach((u, idx) => {
    const d = normalizeDrive(u.drive);
    if (d.key in counts) counts[d.key]++;

    const card = document.createElement('article');
    card.className = 'sign-card';
    card.dataset.drive = d.key;

    const top = document.createElement('div');
    top.className = 'sign-top';

    const num = document.createElement('span');
    num.className = 'sign-num';
    num.textContent = `Sign ${idx + 1} of ${useItems.length}`;

    const badge = document.createElement('span');
    badge.className = 'drive-badge ' + d.cls;
    badge.textContent = d.label;

    top.append(num, badge);

    const notice = document.createElement('h3');
    notice.className = 'sign-notice';
    notice.textContent = u.notice || '';

    const means = document.createElement('p');
    means.className = 'sign-means';
    means.textContent = u.means || '';

    const tell = document.createElement('p');
    tell.className = 'sign-tell';
    const tellStrong = document.createElement('strong');
    tellStrong.textContent = 'What to do & tell a mechanic: ';
    tell.append(tellStrong, document.createTextNode(u.tell || ''));

    card.append(top, notice, means, tell);
    if (u.view && VIEWS[u.view]) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => triggerView(u.view));
    }
    els.useRoot.append(card);
    signCards.push(card);
  });

  // Dynamic urgency filter pills (shows every bucket that has items + All)
  const filterDefs = [
    ['all', `All (${counts.all})`],
    ['stop now', `Stop now (${counts['stop now']})`],
    ['stop soon', `Stop soon (${counts['stop soon']})`],
    ['keep driving', `Keep driving (${counts['keep driving']})`]
  ];
  const filterButtons = [];
  for (const [key, label] of filterDefs) {
    if (key !== 'all' && !counts[key]) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-chip';
    b.dataset.filter = key;
    b.textContent = label;
    b.setAttribute('aria-pressed', String(key === 'all'));
    b.addEventListener('click', () => {
      activeUseFilter = key;
      for (const fb of filterButtons) fb.setAttribute('aria-pressed', String(fb.dataset.filter === key));
      for (const sc of signCards) sc.hidden = key !== 'all' && sc.dataset.drive !== key;
    });
    els.useFilters.append(b);
    filterButtons.push(b);
  }
}

// ---------- Remembered Place Banner ----------
function showResumeBannerIfNeeded() {
  if (saved.sectionId === 'cases-section' && cases.length) {
    els.resumeLabel.textContent = `${cases.length} cases`;
    els.resumeBanner.hidden = false;
  } else if (saved.sectionId === 'use-section' && useItems.length) {
    els.resumeLabel.textContent = `Use it · ${useItems.length} signs`;
    els.resumeBanner.hidden = false;
  } else if (saved.pIndex > 0 && paragraphEls[saved.pIndex]) {
    const meta = chapterMetaByPIndex[saved.pIndex];
    els.resumeLabel.textContent = meta ? meta.label : `Paragraph ${saved.pIndex + 1}`;
    els.resumeBanner.hidden = false;
  }
}
showResumeBannerIfNeeded();

els.btnResume.addEventListener('click', () => {
  els.resumeBanner.hidden = true;
  if (saved.sectionId === 'cases-section') {
    smoothScrollTo(els.casesSection, 'top');
  } else if (saved.sectionId === 'use-section') {
    smoothScrollTo(els.useSection, 'top');
  } else if (paragraphEls[saved.pIndex]) {
    const targetP = paragraphEls[saved.pIndex];
    setActiveParagraph(targetP, { forceView: true });
    smoothScrollTo(targetP, 'center');
  }
});

els.btnRestart.addEventListener('click', () => {
  saved.pIndex = 0;
  saved.sectionId = null;
  saveProgress(saved);
  els.resumeBanner.hidden = true;
  window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  triggerView('cut-open');
});

// ---------- Scroll-Driven Active Paragraph, View Sync & Progress Line ----------
let lastAutoView = null;
let saveTimer = null;

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveProgress(saved);
  }, 350);
}

function setActiveParagraph(pEl, { forceView = false } = {}) {
  if (activeParagraphEl === pEl && !forceView) return;
  if (activeParagraphEl) {
    activeParagraphEl.classList.remove('is-active');
    const oldTag = activeParagraphEl.querySelector('.p-view-tag');
    if (oldTag && activeParagraphEl.dataset.view) oldTag.textContent = viewLabel(activeParagraphEl.dataset.view);
  }
  activeParagraphEl = pEl;
  if (!pEl) return;

  pEl.classList.add('is-active');
  const tag = pEl.querySelector('.p-view-tag');
  if (tag && pEl.dataset.view) tag.textContent = 'Showing · ' + viewLabel(pEl.dataset.view);
  const pIdx = Number(pEl.dataset.pIndex);
  if (Number.isInteger(pIdx)) {
    saved.pIndex = pIdx;
    saved.sectionId = pEl.dataset.chapterId || null;
    scheduleSave();
  }

  const v = pEl.dataset.view;
  if (v && (forceView || v !== lastAutoView)) {
    lastAutoView = v;
    triggerView(v);
  }
}

let lastNavSectionId = null;
function updateNavHighlight(activeSectionId) {
  if (activeSectionId === lastNavSectionId) return;
  lastNavSectionId = activeSectionId;
  let seenActive = false;
  for (const pill of els.chapterNav.querySelectorAll('.nav-pill')) {
    const isCur = pill.dataset.target === activeSectionId;
    pill.classList.toggle('is-current', isCur);
    pill.classList.toggle('is-passed', !isCur && !seenActive && Boolean(activeSectionId));
    if (isCur) {
      seenActive = true;
      // Scroll ONLY the horizontal nav bar — never scrollIntoView() which scrolls the page!
      const nav = els.chapterNav;
      if (nav.scrollWidth > nav.clientWidth) {
        const left = pill.offsetLeft - nav.clientWidth * 0.5 + pill.offsetWidth * 0.5;
        nav.scrollTo({ left: Math.max(0, left), behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    }
  }
}

let enteredUseSection = false;
let scrollRaf = 0;
function evaluateScroll() {
  scrollRaf = 0;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  els.progressFill.style.width = (pct * 100).toFixed(2) + '%';

  const isMobile = window.innerWidth < 960;
  const topBound = isMobile
    ? (els.bar.offsetHeight + els.enginePane.offsetHeight)
    : els.bar.offsetHeight;
  const focalY = topBound + (window.innerHeight - topBound) * (isMobile ? 0.36 : 0.44);

  // Determine which top-level section owns focalY
  let activeSec = null;
  for (const sec of sectionTargets) {
    const r = sec.getBoundingClientRect();
    if (r.top <= focalY + 30) activeSec = sec;
  }

  if (activeSec) {
    updateNavHighlight(activeSec.id);
    if (activeSec.id === 'cases-section') {
      enteredUseSection = false;
      els.placeReadout.textContent = 'Cases';
      if (saved.sectionId !== 'cases-section') {
        saved.sectionId = 'cases-section';
        scheduleSave();
      }
      if (activeParagraphEl) {
        setActiveParagraph(null);
      }
      return;
    }
    if (activeSec.id === 'use-section') {
      els.placeReadout.textContent = 'Use it';
      if (saved.sectionId !== 'use-section') {
        saved.sectionId = 'use-section';
        scheduleSave();
      }
      if (activeParagraphEl) {
        setActiveParagraph(null);
      }
      // Return engine gently from any zoomed case check back to calm full cutaway
      if (!enteredUseSection) {
        enteredUseSection = true;
        if (currentView !== 'cut-open') {
          lastAutoView = 'cut-open';
          triggerView('cut-open');
        }
      }
      return;
    }
  } else {
    enteredUseSection = false;
    updateNavHighlight(null);
    els.placeReadout.textContent = `${Math.round(pct * 100)}%`;
  }
  enteredUseSection = false;

  // Find the paragraph spanning focalY (or closest within reading band)
  let bestP = null;
  let bestDist = Infinity;
  for (const p of paragraphEls) {
    const r = p.getBoundingClientRect();
    if (r.top <= focalY && r.bottom >= focalY) {
      bestP = p;
      bestDist = 0;
      break;
    }
    const center = (r.top + r.bottom) * 0.5;
    const d = Math.abs(center - focalY);
    if (d < bestDist) {
      bestDist = d;
      bestP = p;
    }
  }

  // Only engage auto-paragraph highlight once the first paragraph is near the reading focal line
  if (bestP && bestDist <= 140) {
    const pIdx = Number(bestP.dataset.pIndex);
    const meta = chapterMetaByPIndex[pIdx];
    if (meta) els.placeReadout.textContent = `${meta.short} · ${Math.round(pct * 100)}%`;
    setActiveParagraph(bestP);
  }
}

function onScrollOrResize() {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(evaluateScroll);
}
window.addEventListener('scroll', onScrollOrResize, { passive: true });
window.addEventListener('resize', onScrollOrResize, { passive: true });

// ---------- Wire Engine Controls ----------
els.btnPlay.addEventListener('click', () => engine.play());
els.btnPause.addEventListener('click', () => engine.pause());
els.btnSlow.addEventListener('click', () => engine.setSlowMotion(true));
els.btnSlowM.addEventListener('click', () => engine.setSlowMotion(true));
els.btnStep.addEventListener('click', () => engine.stepStroke());
els.btnCut.addEventListener('click', () => engine.setCutOpen(!engine.getState().cutOpen));
els.speedSlider.addEventListener('input', () => engine.setSpeed(els.speedSlider.value));
els.partClose.addEventListener('click', () => engine.selectPart(null));

els.btnMore.addEventListener('click', () => {
  const expanded = els.engineControls.classList.toggle('is-expanded');
  els.btnMore.setAttribute('aria-expanded', String(expanded));
  els.btnMore.textContent = expanded ? 'Less' : 'More';
});

els.btnSync.addEventListener('click', () => {
  const targetView = activeParagraphEl?.dataset.view || currentView;
  triggerView(targetView);
});

els.btnTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
});
els.brandTop.addEventListener('click', e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
});
els.viewport.addEventListener('pointerdown', () => {
  if (!hasInteractedEngine) {
    hasInteractedEngine = true;
    els.tapHint.hidden = true;
  }
});
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (currentPart) {
    engine.selectPart(null);
  } else if (els.engineControls.classList.contains('is-expanded')) {
    els.engineControls.classList.remove('is-expanded');
    els.btnMore.setAttribute('aria-expanded', 'false');
    els.btnMore.textContent = 'More';
  }
});

// Support optional ?view=<name> query parameter for direct debugging/screenshots
const initView = new URLSearchParams(location.search).get('view');
if (initView && VIEWS[initView]) {
  engine.showView(initView, { immediate: true });
} else {
  evaluateScroll();
}
