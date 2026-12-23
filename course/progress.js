// Lull Course progress and spaced recall scheduling (course/progress.js).
//
// Keeps progress on this device under the key `lull.course`. Survives a missing,
// unreadable or corrupted save without throwing, and exposes `globalThis.lullCourse`
// with open(course, lesson, chapter), finish(course, lesson, chapter), next(course),
// due(asOf), status(course, lesson, chapter), recordCheck(...), and link helpers.
//
// Recall schedule: when a chapter is finished, it returns after 2, 7 and 21 days.
// Got it moves to the next gap (and completes after 21 days). Nearly repeats the
// current gap. Not yet resets to 2 days with a link back to the exact chapter.
//
// The separate lesson page (wings/engines/petrol-engines/lesson/index.html) can load
// this file standalone and call open/finish/next/due directly.
(() => {
  'use strict';

  const KEY = 'lull.course';
  const GAPS = [2, 7, 21];
  const VALID_STATUS = new Set(['new', 'started', 'finished']);
  const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

  // Default outline so standalone callers (such as the external lesson page) can ask
  // for next('engines') even before courses.json and sample-story.json have loaded.
  const DEFAULT_CATALOG = {
    defaultCourse: 'engines',
    courses: {
      engines: {
        id: 'engines',
        title: 'Engines',
        lessons: {
          'petrol-engine': {
            id: 'petrol-engine',
            aliases: ['petrol-engines'],
            title: 'One second inside an engine',
            href: 'wings/engines/petrol-engines/lesson/index.html',
            chapters: [
              { id: 'the-key', title: 'The key' },
              { id: 'one-cylinder', title: 'One cylinder' },
              { id: 'cylinders-and-flywheel', title: 'Several cylinders and a heavy wheel' },
              { id: 'where-energy-goes', title: 'Where the energy goes' },
              { id: 'wheels-and-tailpipe', title: 'To the wheels and out of the tailpipe' }
            ],
            cases: [
              { id: 'only-clicks', title: 'It only clicks' },
              { id: 'cranks-wont-fire', title: "It cranks strongly but won't fire" },
              { id: 'needle-climbs', title: 'The needle climbs in slow traffic' }
            ],
            use: Array.from({ length: 10 }, (_, i) => ({ id: 'use-' + (i + 1), title: 'Note ' + (i + 1) }))
          }
        }
      }
    }
  };

  let catalog = cloneDefaultCatalog();
  let storageOverride = null;
  let memoryFallback = null;
  let corruptedFlag = false;

  function cloneDefaultCatalog() {
    return JSON.parse(JSON.stringify(DEFAULT_CATALOG));
  }

  function getStorage() {
    if (storageOverride) return storageOverride;
    try { return globalThis.localStorage || null; } catch { return null; }
  }

  function isValidIso(str) {
    if (typeof str !== 'string' || !ISO_RE.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function iso(d = new Date()) {
    if (typeof d === 'string' && isValidIso(d)) return d;
    const dt = d instanceof Date && !Number.isNaN(d.getTime()) ? d : new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }

  function addDays(day, n) {
    const base = isValidIso(day) ? day : iso();
    const [y, m, d] = base.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + Number(n || 0)));
    return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
  }

  function diffDays(fromDay, toDay) {
    if (!isValidIso(fromDay) || !isValidIso(toDay)) return 0;
    const [y1, m1, d1] = fromDay.split('-').map(Number);
    const [y2, m2, d2] = toDay.split('-').map(Number);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  }

  function queryParam(name, search) {
    const raw = typeof search === 'string'
      ? search
      : (globalThis.location && typeof globalThis.location.search === 'string' ? globalThis.location.search : '');
    if (!raw) return null;
    try {
      const val = new URLSearchParams(raw).get(name);
      return val == null ? null : val.trim();
    } catch {
      return null;
    }
  }

  function today(override, search) {
    if (isValidIso(override)) return override;
    const fromUrl = queryParam('today', search);
    if (isValidIso(fromUrl)) return fromUrl;
    return iso();
  }

  function blank() {
    return { v: 1, items: {}, checks: {}, last: {} };
  }

  function cleanId(v) {
    return String(v || '').trim();
  }

  function canonicalLesson(courseId, lessonId) {
    const cId = cleanId(courseId);
    const lId = cleanId(lessonId);
    const course = catalog.courses[cId];
    if (!course) return lId;
    if (course.lessons[lId]) return lId;
    for (const lesson of Object.values(course.lessons)) {
      if (Array.isArray(lesson.aliases) && lesson.aliases.includes(lId)) return lesson.id;
    }
    return lId;
  }

  function itemKey(courseId, lessonId, chapterId) {
    const cId = cleanId(courseId);
    const lId = canonicalLesson(cId, lessonId);
    const chId = cleanId(chapterId);
    return cId + '/' + lId + '/' + chId;
  }

  function findItemMeta(courseId, lessonId, chapterId) {
    const cId = cleanId(courseId);
    const lId = canonicalLesson(cId, lessonId);
    const chId = cleanId(chapterId);
    const lesson = catalog.courses[cId]?.lessons?.[lId];
    if (!lesson) return null;
    const chIdx = (lesson.chapters || []).findIndex(x => x.id === chId);
    if (chIdx >= 0) return { kind: 'chapter', index: chIdx + 1, item: lesson.chapters[chIdx], lesson };
    const csIdx = (lesson.cases || []).findIndex(x => x.id === chId);
    if (csIdx >= 0) return { kind: 'case', index: csIdx + 1, item: lesson.cases[csIdx], lesson };
    const uIdx = (lesson.use || []).findIndex(x => x.id === chId);
    if (uIdx >= 0) return { kind: 'use', index: uIdx + 1, item: lesson.use[uIdx], lesson };
    return null;
  }

  function isRecallEligible(courseId, lessonId, chapterId) {
    const meta = findItemMeta(courseId, lessonId, chapterId);
    if (meta) return meta.kind === 'chapter';
    // Unregistered ids: treat obvious use-* ids as notes, everything else as a chapter so
    // callers with future chapters still receive spaced checks.
    return !/^use-\d+$/i.test(cleanId(chapterId));
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = blank();
    let hadInvalidRoot = false;
    if (raw.items !== undefined && (typeof raw.items !== 'object' || raw.items === null || Array.isArray(raw.items))) {
      hadInvalidRoot = true;
    }
    if (raw.checks !== undefined && (typeof raw.checks !== 'object' || raw.checks === null || Array.isArray(raw.checks))) {
      hadInvalidRoot = true;
    }
    if (raw.last !== undefined && (typeof raw.last !== 'object' || raw.last === null || Array.isArray(raw.last))) {
      hadInvalidRoot = true;
    }
    if (hadInvalidRoot && !raw.items && !raw.checks) return null;

    if (raw.items && typeof raw.items === 'object' && !Array.isArray(raw.items)) {
      for (const [k, rec] of Object.entries(raw.items)) {
        if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
        const cId = cleanId(rec.course);
        const lId = canonicalLesson(cId, rec.lesson);
        const chId = cleanId(rec.chapter);
        if (!cId || !lId || !chId) continue;
        const st = VALID_STATUS.has(rec.status) ? rec.status : 'started';
        const key = itemKey(cId, lId, chId);
        out.items[key] = {
          course: cId,
          lesson: lId,
          chapter: chId,
          status: st,
          openedOn: isValidIso(rec.openedOn) ? rec.openedOn : null,
          finishedOn: isValidIso(rec.finishedOn) ? rec.finishedOn : null,
          lastOpened: isValidIso(rec.lastOpened) ? rec.lastOpened : null
        };
      }
    }

    if (raw.checks && typeof raw.checks === 'object' && !Array.isArray(raw.checks)) {
      for (const rec of Object.values(raw.checks)) {
        if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
        const cId = cleanId(rec.course);
        const lId = canonicalLesson(cId, rec.lesson);
        const chId = cleanId(rec.chapter);
        if (!cId || !lId || !chId) continue;
        const completed = Boolean(rec.completed);
        const stepNum = Number.isInteger(rec.step) && rec.step >= 0 && rec.step < GAPS.length ? rec.step : 0;
        const dueDate = isValidIso(rec.due) ? rec.due : null;
        if (!completed && !dueDate) continue;
        const key = itemKey(cId, lId, chId);
        out.checks[key] = {
          course: cId,
          lesson: lId,
          chapter: chId,
          step: stepNum,
          due: completed ? null : dueDate,
          finishedOn: isValidIso(rec.finishedOn) ? rec.finishedOn : null,
          lastReviewed: isValidIso(rec.lastReviewed) ? rec.lastReviewed : null,
          lastRating: typeof rec.lastRating === 'string' ? rec.lastRating : null,
          completed,
          history: Array.isArray(rec.history) ? rec.history.filter(h => h && typeof h === 'object').slice(-20) : []
        };
      }
    }

    if (raw.last && typeof raw.last === 'object' && !Array.isArray(raw.last)) {
      for (const [cId, rec] of Object.entries(raw.last)) {
        if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
        const lId = canonicalLesson(cId, rec.lesson);
        const chId = cleanId(rec.chapter);
        if (!cId || !lId || !chId) continue;
        out.last[cleanId(cId)] = {
          lesson: lId,
          chapter: chId,
          at: isValidIso(rec.at) ? rec.at : null
        };
      }
    }

    return out;
  }

  function read() {
    const store = getStorage();
    let rawStr = null;
    if (store) {
      try { rawStr = store.getItem(KEY); } catch { rawStr = null; }
    } else if (memoryFallback != null) {
      rawStr = memoryFallback;
    }

    if (rawStr == null) {
      corruptedFlag = false;
      return blank();
    }

    let parsed;
    try {
      parsed = JSON.parse(rawStr);
    } catch {
      corruptedFlag = true;
      return blank();
    }

    const normalized = normalizeState(parsed);
    if (!normalized) {
      corruptedFlag = true;
      return blank();
    }
    corruptedFlag = false;
    return normalized;
  }

  function write(state) {
    const serialized = JSON.stringify(state);
    memoryFallback = serialized;
    corruptedFlag = false;
    const store = getStorage();
    if (store) {
      try { store.setItem(KEY, serialized); } catch {}
    }
    try {
      if (typeof globalThis.dispatchEvent === 'function' && typeof globalThis.CustomEvent === 'function') {
        globalThis.dispatchEvent(new globalThis.CustomEvent('lull-course'));
      }
    } catch {}
  }

  function register(def) {
    if (!def || typeof def !== 'object') return;
    const nextCat = cloneDefaultCatalog();
    if (typeof def.defaultCourse === 'string' && def.defaultCourse.trim()) {
      nextCat.defaultCourse = def.defaultCourse.trim();
    }
    const list = Array.isArray(def.courses) ? def.courses : Object.values(def.courses || {});
    for (const c of list) {
      if (!c || !c.id) continue;
      const lessonsMap = {};
      const lList = Array.isArray(c.lessons) ? c.lessons : Object.values(c.lessons || {});
      for (const l of lList) {
        if (!l || !l.id) continue;
        lessonsMap[l.id] = {
          id: l.id,
          aliases: Array.isArray(l.aliases) ? l.aliases.slice() : [],
          title: l.title || l.id,
          href: l.href || '',
          chapters: Array.isArray(l.chapters) ? l.chapters.map(x => ({ id: x.id, title: x.title || x.id })) : [],
          cases: Array.isArray(l.cases) ? l.cases.map(x => ({ id: x.id, title: x.title || x.id })) : [],
          use: Array.isArray(l.use) ? l.use.map(x => ({ id: x.id, title: x.title || x.id })) : []
        };
      }
      nextCat.courses[c.id] = {
        id: c.id,
        title: c.title || c.id,
        lessons: lessonsMap
      };
    }
    catalog = nextCat;
  }

  function open(course, lesson, chapter, opts) {
    const cId = cleanId(course);
    const lId = canonicalLesson(cId, lesson);
    const chId = cleanId(chapter);
    if (!cId || !lId || !chId) return null;

    const day = today(opts?.today);
    const s = read();
    const key = itemKey(cId, lId, chId);
    const existing = s.items[key];
    // Reopening a finished item keeps it finished so finished items stay easy to revisit.
    const nextStatus = existing && existing.status === 'finished' ? 'finished' : 'started';
    const rec = {
      course: cId,
      lesson: lId,
      chapter: chId,
      status: nextStatus,
      openedOn: existing?.openedOn || day,
      finishedOn: existing?.finishedOn || null,
      lastOpened: day
    };
    s.items[key] = rec;
    s.last[cId] = { lesson: lId, chapter: chId, at: day };
    write(s);
    return rec;
  }

  function finish(course, lesson, chapter, opts) {
    const cId = cleanId(course);
    const lId = canonicalLesson(cId, lesson);
    const chId = cleanId(chapter);
    if (!cId || !lId || !chId) return null;

    const day = today(opts?.today);
    const s = read();
    const key = itemKey(cId, lId, chId);
    const existing = s.items[key];
    const rec = {
      course: cId,
      lesson: lId,
      chapter: chId,
      status: 'finished',
      openedOn: existing?.openedOn || day,
      finishedOn: existing?.finishedOn || day,
      lastOpened: day
    };
    s.items[key] = rec;
    s.last[cId] = { lesson: lId, chapter: chId, at: day };

    // Schedule spaced recall (2, 7, 21 days) the first time a chapter is finished.
    if (isRecallEligible(cId, lId, chId) && !s.checks[key]) {
      s.checks[key] = {
        course: cId,
        lesson: lId,
        chapter: chId,
        step: 0,
        due: addDays(day, GAPS[0]),
        finishedOn: day,
        lastReviewed: null,
        lastRating: null,
        completed: false,
        history: []
      };
    }

    write(s);
    return rec;
  }

  function status(course, lesson, chapter) {
    const cId = cleanId(course);
    const lId = canonicalLesson(cId, lesson);
    const chId = cleanId(chapter);
    if (!cId || !lId || !chId) return 'new';
    const s = read();
    return s.items[itemKey(cId, lId, chId)]?.status || 'new';
  }

  function buildLink(course, lesson, chapter, opts) {
    const params = new URLSearchParams();
    if (course) params.set('course', cleanId(course));
    if (lesson) params.set('lesson', canonicalLesson(course, lesson));
    if (chapter) params.set('chapter', cleanId(chapter));
    const todayParam = opts?.today ?? queryParam('today');
    if (isValidIso(todayParam)) params.set('today', todayParam);
    const qs = params.toString();
    return 'course.html' + (qs ? '?' + qs : '');
  }

  function next(course) {
    const cId = cleanId(course) || catalog.defaultCourse || 'engines';
    const courseDef = catalog.courses[cId];
    if (!courseDef) return null;

    const s = read();
    const lessons = Object.values(courseDef.lessons || {});
    const allChapters = [];
    const allCases = [];
    for (const l of lessons) {
      (l.chapters || []).forEach((ch, idx) => allChapters.push({ course: cId, lesson: l.id, chapter: ch.id, title: ch.title, kind: 'chapter', index: idx + 1 }));
      (l.cases || []).forEach((cs, idx) => allCases.push({ course: cId, lesson: l.id, chapter: cs.id, title: cs.title, kind: 'case', index: idx + 1 }));
    }
    if (!allChapters.length && !allCases.length) return null;

    const stOf = entry => s.items[itemKey(entry.course, entry.lesson, entry.chapter)]?.status || 'new';
    const last = s.last[cId];

    // 1. Most recently opened started chapter, else earliest started chapter.
    if (last) {
      const lastStartedCh = allChapters.find(x => x.lesson === last.lesson && x.chapter === last.chapter && stOf(x) === 'started');
      if (lastStartedCh) return { ...lastStartedCh, status: 'started', done: false };
    }
    const firstStartedCh = allChapters.find(x => stOf(x) === 'started');
    if (firstStartedCh) return { ...firstStartedCh, status: 'started', done: false };

    // 2. First unread chapter in path order.
    const firstNewCh = allChapters.find(x => stOf(x) === 'new');
    if (firstNewCh) return { ...firstNewCh, status: 'new', done: false };

    // 3. All chapters finished: move on to cases.
    if (last) {
      const lastStartedCase = allCases.find(x => x.lesson === last.lesson && x.chapter === last.chapter && stOf(x) === 'started');
      if (lastStartedCase) return { ...lastStartedCase, status: 'started', done: false };
    }
    const firstStartedCase = allCases.find(x => stOf(x) === 'started');
    if (firstStartedCase) return { ...firstStartedCase, status: 'started', done: false };
    const firstNewCase = allCases.find(x => stOf(x) === 'new');
    if (firstNewCase) return { ...firstNewCase, status: 'new', done: false };

    // 4. Everything finished: easy revisit starting at chapter 1.
    const first = allChapters[0] || allCases[0];
    return { ...first, status: 'finished', done: true };
  }

  function due(asOf) {
    const day = today(asOf);
    const s = read();
    const out = [];
    for (const [key, rec] of Object.entries(s.checks)) {
      if (rec.completed || !isValidIso(rec.due) || rec.due > day) continue;
      const meta = findItemMeta(rec.course, rec.lesson, rec.chapter);
      out.push({
        key,
        course: rec.course,
        lesson: rec.lesson,
        chapter: rec.chapter,
        title: meta?.item?.title || rec.chapter,
        chapterIndex: meta?.index || 0,
        step: rec.step,
        interval: GAPS[rec.step] || GAPS[0],
        due: rec.due,
        overdueDays: Math.max(0, diffDays(rec.due, day)),
        finishedOn: rec.finishedOn,
        lastReviewed: rec.lastReviewed,
        lastRating: rec.lastRating,
        chapterLink: buildLink(rec.course, rec.lesson, rec.chapter, { today: isValidIso(asOf) ? asOf : undefined })
      });
    }
    out.sort((a, b) => a.due.localeCompare(b.due) || (a.chapterIndex - b.chapterIndex) || a.chapter.localeCompare(b.chapter));
    return out;
  }

  function normalizeRating(r) {
    const clean = String(r || '').toLowerCase().replace(/[_\s]+/g, '-').trim();
    if (clean === 'got-it' || clean === 'gotit' || clean === 'good') return 'got-it';
    if (clean === 'nearly' || clean === 'close') return 'nearly';
    if (clean === 'not-yet' || clean === 'notyet' || clean === 'again') return 'not-yet';
    return null;
  }

  function combineRatings(ratings) {
    const clean = (ratings || []).map(normalizeRating).filter(Boolean);
    if (!clean.length) return 'not-yet';
    if (clean.includes('not-yet')) return 'not-yet';
    if (clean.includes('nearly')) return 'nearly';
    return 'got-it';
  }

  function recordCheck(course, lesson, chapter, rating, opts) {
    const cId = cleanId(course);
    const lId = canonicalLesson(cId, lesson);
    const chId = cleanId(chapter);
    const norm = Array.isArray(rating) ? combineRatings(rating) : normalizeRating(rating);
    if (!cId || !lId || !chId || !norm) return null;

    const day = today(opts?.today);
    const s = read();
    const key = itemKey(cId, lId, chId);
    const rec = s.checks[key] || {
      course: cId,
      lesson: lId,
      chapter: chId,
      step: 0,
      due: addDays(day, GAPS[0]),
      finishedOn: s.items[key]?.finishedOn || day,
      lastReviewed: null,
      lastRating: null,
      completed: false,
      history: []
    };

    const prevStep = rec.step;
    let nextDays = null;

    if (norm === 'got-it') {
      const nextStep = rec.step + 1;
      if (nextStep >= GAPS.length) {
        rec.completed = true;
        rec.due = null;
        rec.step = GAPS.length - 1;
      } else {
        rec.completed = false;
        rec.step = nextStep;
        nextDays = GAPS[nextStep];
        rec.due = addDays(day, nextDays);
      }
    } else if (norm === 'nearly') {
      rec.completed = false;
      nextDays = GAPS[rec.step] || GAPS[0];
      rec.due = addDays(day, nextDays);
    } else {
      // Not yet brings the chapter back in 2 days with a link to the exact chapter.
      rec.completed = false;
      rec.step = 0;
      nextDays = GAPS[0];
      rec.due = addDays(day, nextDays);
    }

    rec.lastReviewed = day;
    rec.lastRating = norm;
    rec.history = (rec.history || []).slice(-19);
    rec.history.push({
      date: day,
      rating: norm,
      fromStep: prevStep,
      nextDue: rec.due,
      parts: Array.isArray(opts?.parts) ? opts.parts.slice() : null
    });

    s.checks[key] = rec;
    write(s);

    return {
      course: cId,
      lesson: lId,
      chapter: chId,
      rating: norm,
      step: rec.step,
      due: rec.due,
      days: nextDays,
      completed: rec.completed,
      chapterLink: buildLink(cId, lId, chId, { today: opts?.today })
    };
  }

  function parseLink(search) {
    const raw = typeof search === 'string'
      ? search
      : (globalThis.location && typeof globalThis.location.search === 'string' ? globalThis.location.search : '');
    const params = new URLSearchParams(raw);
    const reqCourse = cleanId(params.get('course'));
    const reqLesson = cleanId(params.get('lesson'));
    const reqChapter = cleanId(params.get('chapter'));
    const reqToday = cleanId(params.get('today'));
    const validToday = isValidIso(reqToday) ? reqToday : null;

    const defaultCourseId = catalog.defaultCourse && catalog.courses[catalog.defaultCourse]
      ? catalog.defaultCourse
      : Object.keys(catalog.courses)[0];
    const defaultCourse = catalog.courses[defaultCourseId];
    const defaultLessonId = defaultCourse ? Object.keys(defaultCourse.lessons)[0] : '';

    if (reqCourse && !catalog.courses[reqCourse]) {
      return {
        course: defaultCourseId,
        lesson: defaultLessonId,
        chapter: null,
        kind: null,
        today: validToday,
        fallback: true,
        unknown: { field: 'course', value: reqCourse }
      };
    }

    const courseId = reqCourse || defaultCourseId;
    const courseDef = catalog.courses[courseId];
    const resolvedLessonId = reqLesson ? canonicalLesson(courseId, reqLesson) : Object.keys(courseDef.lessons)[0];

    if (reqLesson && !courseDef.lessons[resolvedLessonId]) {
      return {
        course: courseId,
        lesson: Object.keys(courseDef.lessons)[0],
        chapter: null,
        kind: null,
        today: validToday,
        fallback: true,
        unknown: { field: 'lesson', value: reqLesson }
      };
    }

    if (!reqChapter) {
      return {
        course: courseId,
        lesson: resolvedLessonId,
        chapter: null,
        kind: null,
        today: validToday,
        fallback: false,
        unknown: null
      };
    }

    const meta = findItemMeta(courseId, resolvedLessonId, reqChapter);
    if (!meta) {
      return {
        course: courseId,
        lesson: resolvedLessonId,
        chapter: null,
        kind: null,
        today: validToday,
        fallback: true,
        unknown: { field: 'chapter', value: reqChapter }
      };
    }

    return {
      course: courseId,
      lesson: resolvedLessonId,
      chapter: meta.item.id,
      kind: meta.kind,
      today: validToday,
      fallback: false,
      unknown: null
    };
  }

  function reset() {
    memoryFallback = null;
    corruptedFlag = false;
    const store = getStorage();
    if (store) {
      try { store.removeItem(KEY); } catch {}
    }
    try {
      if (typeof globalThis.dispatchEvent === 'function' && typeof globalThis.CustomEvent === 'function') {
        globalThis.dispatchEvent(new globalThis.CustomEvent('lull-course'));
      }
    } catch {}
  }

  function wasCorrupted() {
    read();
    return corruptedFlag;
  }

  function repairCorrupted() {
    if (!wasCorrupted()) return false;
    write(blank());
    return true;
  }

  function setStorage(mockStorage) {
    storageOverride = mockStorage || null;
    memoryFallback = null;
    corruptedFlag = false;
  }

  globalThis.lullCourse = {
    KEY,
    GAPS,
    open,
    finish,
    next,
    due,
    status,
    recordCheck,
    combineRatings,
    read,
    reset,
    register,
    parseLink,
    buildLink,
    iso,
    today,
    addDays,
    diffDays,
    isValidIso,
    wasCorrupted,
    repairCorrupted,
    setStorage
  };
})();
