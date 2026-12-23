// Tests for Lull Course shell (course.html, course/progress.js, course/course.js, course/courses.json).
// Covers progress persistence, broken saves, calendar dates & ?today=YYYY-MM-DD,
// 2 / 7 / 21-day recall schedule, Not yet -> 2 days + exact chapter link, deep links
// & unknown-id fallback, offline/missing lesson reader, contrast >= 4.5:1 and keyboard navigation.
// Run with `node tests/course.mjs`.
// Set CHROME_PATH to use an installed Chrome instead of Playwright's bundled browser.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url));
const failures = [];
const check = (ok, label) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + label);
  if (!ok) failures.push(label);
};

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); },
    clear: () => map.clear(),
    _map: map
  };
}

function loadProgress(code, search = '') {
  const storage = makeStorage();
  const sandbox = {
    console,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    JSON,
    URLSearchParams,
    localStorage: storage,
    location: { search }
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'course/progress.js' });
  return { api: sandbox.lullCourse, storage, sandbox };
}

// =========================================================================
// 1. Content & asset invariants (pure Node, no browser required)
// =========================================================================
const [progressSrc, coursesRaw, storyRaw, cssRaw, webpStat] = await Promise.all([
  readFile(join(root, 'course/progress.js'), 'utf8'),
  readFile(join(root, 'course/courses.json'), 'utf8'),
  readFile(join(root, 'course/sample-story.json'), 'utf8'),
  readFile(join(root, 'course/course.css'), 'utf8'),
  stat(join(root, 'course/lead-engine.webp'))
]);

const coursesJson = JSON.parse(coursesRaw);
const storyJson = JSON.parse(storyRaw);
const engines = coursesJson.courses.find(c => c.id === 'engines');
const petrol = engines?.lessons?.find(l => l.id === 'petrol-engine');

check(!!engines && !!petrol, 'Catalogue: Engines course and petrol-engine lesson exist');
check(petrol?.href === 'wings/engines/petrol-engines/lesson/index.html', 'Catalogue: lesson links to wings/engines/petrol-engines/lesson/index.html');
check(storyJson.chapters.length === 5 && storyJson.cases.length === 3 && storyJson.use.length === 10, 'Sample story: 5 chapters, 3 cases and 10 Use it notes');
check(webpStat.size > 0 && webpStat.size < 200 * 1024, 'Lead image: course/lead-engine.webp is under 200 KB (' + Math.round(webpStat.size / 1024) + ' KB)');
check(!/linear-gradient|radial-gradient|conic-gradient/i.test(cssRaw), 'Styles: course/course.css contains no CSS gradients');

for (const ch of storyJson.chapters) {
  const list = petrol?.checks?.[ch.id] || [];
  const hasExplain = list.some(q => q.kind === 'explain' && q.prompt && q.answer);
  const hasOrder = list.some(q => q.kind === 'order' && Array.isArray(q.steps) && q.steps.length >= 3);
  check(list.length === 3 && hasExplain && hasOrder, 'Recall checks: chapter "' + ch.id + '" has 3 checks including explain/predict and ordering');
}

// =========================================================================
// 2. Unit tests: progress, dates, links, recall ladder & broken saves
// =========================================================================
{
  const { api, storage } = loadProgress(progressSrc);

  // Missing save
  check(api.wasCorrupted() === false, 'Missing save: not flagged as corrupted');
  check(api.status('engines', 'petrol-engine', 'the-key') === 'new', 'Missing save: chapter status defaults to new');
  check(api.next('engines')?.chapter === 'the-key', 'Missing save: next(engines) returns first chapter (the-key)');
  check(api.due('2026-12-24').length === 0, 'Missing save: due() is empty');

  // Open, finish, reopen (must stay finished), alias normalization
  api.open('engines', 'petrol-engine', 'the-key', { today: '2026-12-24' });
  check(api.status('engines', 'petrol-engine', 'the-key') === 'started', 'open() marks a new chapter as started');
  check(api.next('engines')?.chapter === 'the-key' && api.next('engines')?.status === 'started', 'next(engines) returns the started chapter');

  api.finish('engines', 'petrol-engines', 'the-key', { today: '2026-12-24' });
  check(api.status('engines', 'petrol-engine', 'the-key') === 'finished', 'finish() accepts petrol-engines alias and marks chapter finished');
  check(api.next('engines')?.chapter === 'one-cylinder', 'next(engines) moves to Chapter 2 (one-cylinder) after Chapter 1 finishes');

  api.open('engines', 'petrol-engine', 'the-key', { today: '2026-12-25' });
  check(api.status('engines', 'petrol-engine', 'the-key') === 'finished', 'Reopening a finished chapter keeps it finished');

  // Finishing a case does not add a chapter recall check
  api.finish('engines', 'petrol-engine', 'only-clicks', { today: '2026-12-24' });
  check(api.due('2027-01-01').every(d => d.chapter !== 'only-clicks'), 'Cases do not enter the chapter recall due queue');

  // Dates & 2 / 7 / 21-day schedule
  check(api.addDays('2026-12-30', 2) === '2027-01-01', 'Dates: addDays crosses year boundary cleanly');
  check(api.addDays('2028-02-28', 2) === '2028-03-01', 'Dates: addDays handles leap day 2028-02-29');
  check(!api.isValidIso('2026-02-30') && !api.isValidIso('2026-13-01') && api.isValidIso('2026-12-24'), 'Dates: isValidIso rejects impossible calendar dates');

  check(api.due('2026-12-24').length === 0 && api.due('2026-12-25').length === 0, 'Recall: finished chapter is not due on day 0 or day 1');
  const d2 = api.due('2026-12-26');
  check(d2.length === 1 && d2[0].chapter === 'the-key' && d2[0].due === '2026-12-26' && d2[0].interval === 2, 'Recall: finished chapter comes back after 2 days');

  // Not yet -> back in 2 days with link to exact chapter
  const notYet = api.recordCheck('engines', 'petrol-engine', 'the-key', ['got-it', 'not-yet', 'got-it'], { today: '2026-12-26' });
  check(notYet.rating === 'not-yet' && notYet.days === 2 && notYet.due === '2026-12-28', 'Recall: Not yet resets to 2 days (2026-12-28)');
  check(notYet.chapterLink.includes('course=engines') && notYet.chapterLink.includes('lesson=petrol-engine') && notYet.chapterLink.includes('chapter=the-key'), 'Recall: Not yet returns a link to the exact chapter');

  // Nearly -> stays at current gap (2 days)
  const nearly = api.recordCheck('engines', 'petrol-engine', 'the-key', ['got-it', 'nearly', 'got-it'], { today: '2026-12-28' });
  check(nearly.rating === 'nearly' && nearly.days === 2 && nearly.due === '2026-12-30', 'Recall: Nearly holds the current interval');

  // Got it -> 7 days -> 21 days -> complete
  const step7 = api.recordCheck('engines', 'petrol-engine', 'the-key', ['got-it', 'got-it', 'got-it'], { today: '2026-12-30' });
  check(step7.days === 7 && step7.due === '2027-01-06' && !step7.completed, 'Recall: Got it at 2 days moves to 7 days (2027-01-06)');
  check(api.due('2027-01-05').length === 0 && api.due('2027-01-06').length === 1, 'Recall: 7-day check appears on exact due date');

  const step21 = api.recordCheck('engines', 'petrol-engine', 'the-key', 'got-it', { today: '2027-01-06' });
  check(step21.days === 21 && step21.due === '2027-01-27' && !step21.completed, 'Recall: Got it at 7 days moves to 21 days (2027-01-27)');

  const done21 = api.recordCheck('engines', 'petrol-engine', 'the-key', 'got-it', { today: '2027-01-27' });
  check(done21.completed === true && done21.due === null && api.due('2028-01-01').length === 0, 'Recall: Got it at 21 days finishes the check ladder');

  // Re-finishing an already scheduled/completed chapter preserves its recall state
  api.finish('engines', 'petrol-engine', 'the-key', { today: '2027-02-01' });
  check(api.due('2027-02-05').length === 0, 'Recall: re-finishing a chapter does not reset its existing recall record');

  // All chapters + cases finished -> next(engines).done === true
  for (const id of ['one-cylinder', 'cylinders-and-flywheel', 'where-energy-goes', 'wheels-and-tailpipe', 'cranks-wont-fire', 'needle-climbs']) {
    api.finish('engines', 'petrol-engine', id, { today: '2026-12-24' });
  }
  const allDoneNext = api.next('engines');
  check(allDoneNext.done === true && allDoneNext.chapter === 'the-key', 'All finished: next(engines) marks course done and points to Chapter 1 for revisit');

  // Broken saves
  for (const [name, bad] of [
    ['truncated JSON', '{bad'],
    ['empty string', ''],
    ['JSON null', 'null'],
    ['JSON array', '[1,2,3]'],
    ['JSON primitive', '"hello"'],
    ['wrong items type', '{"v":1,"items":"broken","checks":null}']
  ]) {
    storage.setItem(api.KEY, bad);
    const corrupted = api.wasCorrupted();
    const st = api.status('engines', 'petrol-engine', 'the-key');
    const nxt = api.next('engines');
    const d = api.due('2026-12-24');
    check(corrupted && st === 'new' && nxt?.chapter === 'the-key' && d.length === 0, 'Broken save (' + name + '): survives without throwing and flags corruption');
  }

  // Partial record corruption inside otherwise valid JSON
  storage.setItem(api.KEY, JSON.stringify({
    v: 1,
    items: {
      bad: null,
      weird: { course: 'engines', lesson: 'petrol-engine', chapter: 'the-key', status: 999 },
      good: { course: 'engines', lesson: 'petrol-engine', chapter: 'one-cylinder', status: 'finished' }
    },
    checks: {
      badDate: { course: 'engines', lesson: 'petrol-engine', chapter: 'the-key', step: 99, due: 'not-a-date' }
    }
  }));
  check(api.status('engines', 'petrol-engine', 'the-key') === 'started' && api.status('engines', 'petrol-engine', 'one-cylinder') === 'finished' && api.due('2027-01-01').length === 0, 'Broken save (partial): normalizes invalid fields and drops bad dates cleanly');

  // Write heals broken save
  storage.setItem(api.KEY, '{broken');
  api.open('engines', 'petrol-engine', 'the-key', { today: '2026-12-24' });
  check(!api.wasCorrupted() && api.status('engines', 'petrol-engine', 'the-key') === 'started', 'Broken save: next write heals lull.course cleanly');
}

// Deep links & ?today=YYYY-MM-DD parsing
{
  const { api } = loadProgress(progressSrc, '?today=2027-02-10');
  check(api.today() === '2027-02-10', 'Links: ?today=YYYY-MM-DD overrides today()');
  check(api.buildLink('engines', 'petrol-engine', 'one-cylinder') === 'course.html?course=engines&lesson=petrol-engine&chapter=one-cylinder&today=2027-02-10', 'Links: buildLink preserves valid ?today param');

  const okLink = api.parseLink('?course=engines&lesson=petrol-engine&chapter=where-energy-goes');
  check(!okLink.fallback && okLink.course === 'engines' && okLink.lesson === 'petrol-engine' && okLink.chapter === 'where-energy-goes' && okLink.kind === 'chapter', 'Links: valid chapter link parses cleanly');

  const aliasLink = api.parseLink('?course=engines&lesson=petrol-engines&chapter=the-key');
  check(!aliasLink.fallback && aliasLink.lesson === 'petrol-engine' && aliasLink.chapter === 'the-key', 'Links: petrol-engines alias resolves to petrol-engine');

  const caseLink = api.parseLink('?course=engines&lesson=petrol-engine&chapter=only-clicks');
  check(!caseLink.fallback && caseLink.chapter === 'only-clicks' && caseLink.kind === 'case', 'Links: valid case link parses cleanly');

  const badCh = api.parseLink('?course=engines&lesson=petrol-engine&chapter=missing-ch');
  check(badCh.fallback && badCh.chapter === null && badCh.unknown?.field === 'chapter', 'Links: unknown chapter id falls back to course page');

  const badLesson = api.parseLink('?course=engines&lesson=unknown-lesson&chapter=the-key');
  check(badLesson.fallback && badLesson.chapter === null && badLesson.unknown?.field === 'lesson', 'Links: unknown lesson id falls back to course page');

  const badCourse = api.parseLink('?course=not-a-course&lesson=petrol-engine&chapter=the-key');
  check(badCourse.fallback && badCourse.course === 'engines' && badCourse.chapter === null, 'Links: unknown course id falls back to default course page');

  const badToday = loadProgress(progressSrc, '?today=2026-02-31').api;
  check(badToday.today() !== '2026-02-31' && badToday.isValidIso(badToday.today()), 'Links: invalid ?today date is ignored safely');
}

// =========================================================================
// 3. Browser end-to-end checks (Playwright + Chromium)
// =========================================================================
let playwright;
try {
  playwright = await import('playwright');
} catch {
  console.log('SKIP browser tests: playwright package is not installed in this environment');
}

if (playwright) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'course.html';
    try {
      const body = await readFile(join(root, path));
      res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(0);
  const base = 'http://localhost:' + server.address().port;

  let browser;
  try {
    browser = await playwright.chromium.launch({
      executablePath: process.env.CHROME_PATH || undefined,
      args: process.platform === 'darwin' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    });
  } catch (err) {
    server.close();
    console.error('FAIL browser launch failed: ' + err.message);
    process.exit(1);
  }

  try {
    // 3a. First visit at 390px and 1280px, no streaks, no overflow, contrast >= 4.5:1
    for (const [label, vp] of [['390px phone', { width: 390, height: 844 }], ['1280px desktop', { width: 1280, height: 900 }]]) {
      const ctx = await browser.newContext({ viewport: vp, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + '/course.html', { waitUntil: 'networkidle' });
      await page.waitForSelector('.chapter-item');

      const info = await page.evaluate(() => ({
        title: document.querySelector('#course-title')?.textContent,
        continueText: document.querySelector('.course-continue')?.textContent?.replace(/\s+/g, ' ').trim(),
        continueHref: document.querySelector('.course-continue')?.getAttribute('href'),
        chapters: document.querySelectorAll('#chapter-list .chapter-item').length,
        cases: document.querySelectorAll('#case-list .entry-row').length,
        use: document.querySelectorAll('#use-list .entry-row').length,
        dueHidden: document.querySelector('#course-due')?.hidden,
        streakVisible: !!document.querySelector('.obs-streak') && getComputedStyle(document.querySelector('.obs-streak')).display !== 'none',
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
      }));
      check(info.title === 'Engines' && info.chapters === 5 && info.cases === 3 && info.use === 10, 'Browser (' + label + '): renders Engines with 5 chapters, 3 cases and 10 Use it notes');
      check(/Chapter 1: The key/.test(info.continueText) && info.continueHref === 'wings/engines/petrol-engines/lesson/index.html?chapter=the-key', 'Browser (' + label + '): Continue button names Chapter 1 and points to lesson URL');
      check(info.dueHidden && !info.streakVisible && !info.overflow, 'Browser (' + label + '): no due line on first visit, no streak, no horizontal overflow');
      check(errors.length === 0, 'Browser (' + label + '): zero script errors' + (errors.length ? ' (' + errors.join('; ') + ')' : ''));
      await ctx.close();
    }

    // 3b. Deep link, missing-lesson plain reader, finish chapter, ?today=+2 days recall check, Not yet -> 2 days + chapter link
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));

      // Valid deep link opens exact chapter in plain reader when lesson file is missing
      await page.goto(base + '/course.html?course=engines&lesson=petrol-engine&chapter=the-key&today=2026-12-24', { waitUntil: 'networkidle' });
      await page.waitForSelector('#course-reader[open]');
      check(await page.locator('#reader-title').innerText() === 'The key', 'Browser deep link: opens Chapter 1 (The key) in fallback reader');
      await page.click('text=Mark finished');
      check(await page.evaluate(() => lullCourse.status('engines', 'petrol-engine', 'the-key')) === 'finished', 'Browser reader: Mark finished persists to lull.course');
      await page.keyboard.press('Escape');
      check(!(await page.evaluate(() => document.querySelector('#course-reader').open)), 'Keyboard: Escape closes reader dialog');

      // Unknown id falls back to course page
      await page.goto(base + '/course.html?course=engines&lesson=petrol-engine&chapter=unknown-id&today=2026-12-24', { waitUntil: 'networkidle' });
      check(!(await page.evaluate(() => document.querySelector('#course-reader').open)) && await page.locator('#course-title').innerText() === 'Engines', 'Browser deep link: unknown chapter falls back to course page');

      // Future ?today=2026-12-26 shows quiet due line and runs 3-part check with explain + order
      await page.goto(base + '/course.html?today=2026-12-26', { waitUntil: 'networkidle' });
      await page.waitForSelector('#course-due:not([hidden])');
      check(/Recall check ready.*The key/i.test(await page.locator('#course-due').innerText()), 'Browser ?today=+2d: quiet due line shows The key');

      await page.click('.course-due-btn');
      await page.waitForSelector('.recall-input');
      await page.fill('.recall-input', 'Relay clicks, weak battery cannot crank.');
      await page.click('text=Reveal answer');
      await page.click('[data-grade="got-it"]');
      await page.click('text=Reveal answer');
      await page.click('[data-grade="got-it"]');
      await page.waitForSelector('.order-list');
      await page.locator('.order-move').nth(1).click();
      await page.click('text=Check order');
      await page.click('[data-grade="not-yet"]');

      const revisit = page.locator('[data-revisit-chapter="the-key"]');
      const href = await revisit.getAttribute('href');
      check(!!href && href.includes('chapter=the-key'), 'Browser recall: Not yet offers a direct link back to Chapter 1');
      await revisit.click();
      await page.waitForSelector('#course-reader[open]');
      check(await page.locator('#reader-title').innerText() === 'The key', 'Browser recall: clicking Not yet chapter link opens The key');

      check(errors.length === 0, 'Browser full flow: zero script errors' + (errors.length ? ' (' + errors.join('; ') + ')' : ''));
      await ctx.close();
    }

    // 3c. Broken save in real browser + reduced motion + contrast >= 4.5:1 across dark and light themes
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
      await ctx.addInitScript(() => localStorage.setItem('lull.course', '{corrupted'));
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + '/course.html', { waitUntil: 'networkidle' });
      await page.waitForSelector('#course-notice:not([hidden])');
      check(/could not be read/i.test(await page.locator('#course-notice').innerText()), 'Browser broken save: shows calm recovery notice');
      await page.click('#course-notice button');
      check(await page.locator('#course-notice').isHidden() && await page.evaluate(() => !lullCourse.wasCorrupted()), 'Browser broken save: Start fresh heals lull.course');

      // Reduced motion disables transitions on Continue button
      const dur = await page.evaluate(() => getComputedStyle(document.querySelector('.course-continue')).transitionDuration);
      check(dur === '0s', 'Accessibility: prefers-reduced-motion removes transitions (' + dur + ')');

      // Contrast >= 4.5:1 in both Night Sky and Museum & Atlas
      for (const theme of ['observatory', 'museum']) {
        await page.evaluate(t => lullObservatory.setTheme(t), theme);
        const minContrast = await page.evaluate(() => {
          const parse = s => { const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] } : null; };
          const lum = ({ r, g, b }) => { const f = v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
          const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
          const bgOf = el => { for (let c = el; c; c = c.parentElement) { const p = parse(getComputedStyle(c).backgroundColor); if (p && p.a > 0.5) return p; } return parse(getComputedStyle(document.body).backgroundColor); };
          let min = 99;
          for (const el of document.querySelectorAll('main *')) {
            const st = getComputedStyle(el);
            if (st.display === 'none' || el.closest('[hidden]') || el.disabled) continue;
            if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
            const fg = parse(st.color), bg = bgOf(el);
            if (fg && bg) min = Math.min(min, ratio(fg, bg));
          }
          return +min.toFixed(2);
        });
        check(minContrast >= 4.5, 'Contrast (' + theme + '): minimum text contrast is ' + minContrast + ':1 (>= 4.5:1)');
      }

      check(errors.length === 0, 'Browser broken-save & a11y: zero script errors' + (errors.length ? ' (' + errors.join('; ') + ')' : ''));
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

if (failures.length) {
  console.error(failures.length + ' check(s) failed');
  process.exit(1);
}
console.log('All course checks passed.');
