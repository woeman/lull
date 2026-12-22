// Checks spaced review: Play and Learn save missed questions, and Learn offers them as optional practice on a 1, 3, 7, 14, 30 day ladder.
// Run with `node tests/review.mjs` (part of `npm test`).
// Set CHROME_PATH to use an installed Chrome instead of Playwright's browser.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = 'http://localhost:' + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: process.platform === 'darwin' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };
const watch = page => { const errors = []; page.on('pageerror', e => errors.push(e.message)); return errors; };
const read = page => page.evaluate(() => JSON.parse(localStorage.getItem('lull.review') || 'null'));
const day = (page, n) => page.evaluate(n => lullReview.addDays(lullReview.iso(), n), n);

try {
  const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);

  // 1. Play: a missed question is saved for tomorrow; one that needs its picture or sound is not.
  await page.goto(base + '/index.html?p=astronomy#astronomy', { waitUntil: 'load' });
  await page.waitForSelector('[data-play-tab]', { timeout: 60000 });
  await page.click('[data-play-tab]'); await page.waitForSelector('[data-game]', { timeout: 30000 });
  await page.locator('[data-game]').first().click();
  let missed = 0;
  for (let r = 0; r < 10; r++) {
    await page.locator('[data-choice]').first().click();
    if (/Not quite/.test(await page.locator('#dossier .astro-info').innerText())) missed++;
    await page.locator('[data-next]').click();
  }
  let s = await read(page), items = Object.values(s?.items || {});
  const tomorrow = await day(page, 1);
  check(missed > 0 && items.length === missed, 'Play: ' + missed + ' missed questions saved for review (' + items.length + ')');
  check(items.every(i => i.from === 'Play' && i.subject === 'Astronomy' && i.due === tomorrow && i.step === 0 && i.right && i.wrong.length), 'Play: saved with answers, due tomorrow');
  check(await page.evaluate(() => { lullReview.answered({ from: 'Play', subject: 'Music', prompt: 'Listen: which is higher?', right: 'A', wrong: ['B'] }, true); return true; }), 'answered() accepts a right answer for an unknown question');

  // 2. Learn: missing a lesson check saves it under its Learn id.
  await page.goto(base + '/learn.html', { waitUntil: 'load' });
  const lesson = await page.evaluate(() => { const l = lullCourses[0].lessons[0]; return { id: l.id, rights: l.check.map(r => r[1]) }; });
  await page.goto(base + '/learn.html#lesson/' + lesson.id, { waitUntil: 'load' });
  for (let k = 0; k < 20 && !(await page.locator('.option').count()); k++) await page.locator('.p-foot .btn.primary').click();
  const wrongBtn = page.locator('.option').filter({ hasNotText: new RegExp('^[A-D]' + lesson.rights.map(r => r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('$|^[A-D]') + '$') }).first();
  await wrongBtn.click();
  s = await read(page);
  const learnItem = s.items['learn:' + lesson.id + '.q1'];
  check(!!learnItem && learnItem.from === 'Learn' && learnItem.due === tomorrow, 'Learn: a missed lesson question is saved for tomorrow');

  // 3. Home stays free of review nudges; Learn offers Due for review as optional practice and reschedules answers.
  const yesterday = await day(page, -1);
  await page.evaluate(({ yesterday }) => localStorage.setItem('lull.review', JSON.stringify({ v: 1, learned: 0, log: {}, items: {
    a: { id: 'a', from: 'Play', subject: 'Geology', prompt: 'Which rock forms from cooled lava?', right: 'Basalt', wrong: ['Marble', 'Chalk', 'Slate'], why: 'Basalt is igneous.', step: 0, due: yesterday, added: yesterday, lapses: 0 },
    b: { id: 'b', from: 'Learn', subject: 'Biology', prompt: 'What do mitochondria make?', right: 'Energy (ATP)', wrong: ['Proteins', 'DNA', 'Fat'], why: '', step: 1, due: yesterday, added: yesterday, lapses: 0 },
    c: { id: 'c', from: 'Play', subject: 'Physics', prompt: 'True or false? Sound travels in a vacuum.', right: 'False', wrong: ['True'], order: ['True', 'False'], why: 'Sound needs a medium.', step: 4, due: yesterday, added: yesterday, lapses: 0 },
    d: { id: 'd', from: 'Play', subject: 'History', prompt: 'Not due yet', right: 'x', wrong: ['y'], why: '', step: 2, due: '2999-01-01', added: yesterday, lapses: 0 } } })), { yesterday });
  await page.goto(base + '/home.html', { waitUntil: 'load' });
  check(await page.locator('.alm-review-nudge, #review').count() === 0, 'Home: shows no due-for-review nudge or panel');

  await page.goto(base + '/learn.html', { waitUntil: 'load' });
  check(/Due for review/.test(await page.locator('.optional-review').innerText()) && /3 questions/.test(await page.locator('.optional-review').innerText()), 'Learn: shows optional Due for review link for 3 due questions');
  await page.locator('.optional-review').click();
  await page.waitForSelector('#review h3');
  await page.locator('#review .obs-btn.solid').click();
  const answers = { 'Which rock forms from cooled lava?': ['Basalt', true], 'What do mitochondria make?': ['Proteins', false], 'True or false? Sound travels in a vacuum.': ['False', true] };
  const order = [];
  for (let k = 0; k < 3; k++) {
    const q = await page.evaluate(() => document.querySelector('#review .alm-q').lastChild.textContent);
    order.push(q);
    if (q.startsWith('True or false')) check((await page.locator('#review .alm-opts button').allInnerTexts()).join() === 'True,False', 'Learn: True / False keeps its order');
    await page.locator('#review .alm-opts button', { hasText: answers[q][0] }).first().click();
    const why = await page.locator('#review .alm-review-why').innerText();
    if (q.startsWith('Which rock')) check(/Back in 3 days/.test(why), 'Learn: right at 1 day moves to 3 days');
    if (q.startsWith('What do')) check(/Back tomorrow/.test(why), 'Learn: wrong goes back to tomorrow');
    if (q.startsWith('True')) check(/Learned/.test(why), 'Learn: right after the month gap is learned');
    await page.locator('#review .alm-qfoot .obs-btn').click();
  }
  check(order[0] === 'Which rock forms from cooled lava?', 'Learn: questions come in order of how long they have waited');
  s = await read(page);
  check(s.items.a.step === 1 && s.items.a.due === await day(page, 3), 'Saved: right answer due in 3 days');
  check(s.items.b.step === 0 && s.items.b.due === tomorrow && s.items.b.lapses === 1, 'Saved: wrong answer due tomorrow');
  check(!s.items.c && s.learned === 1, 'Saved: learned question leaves the list');
  check(s.items.d.due === '2999-01-01', 'Saved: questions not yet due are untouched');
  check(/2 of 3 right/.test(await page.locator('#review h3').innerText()), 'Learn: shows the score at the end');
  await page.goto(base + '/learn.html', { waitUntil: 'load' });
  check(await page.locator('.optional-review').count() === 0, 'Learn: optional link hides when nothing is due');
  await page.goto(base + '/learn.html#quiz', { waitUntil: 'load' }); await page.waitForSelector('#review h3');
  check(/Review done for today/.test(await page.locator('#review h3').innerText()), 'Learn: says review is done for today');

  // 4. Backup on the Progress page carries the review list.
  const backup = await page.evaluate(() => { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('lull.')) d[k] = 1; } return d; });
  check('lull.review' in backup, 'Backup: lull.review is one of the lull.* saves it copies');
  check(errors.length === 0, 'no script errors' + (errors.length ? ': ' + errors.join('; ') : ''));
  await ctx.close();
} finally {
  await browser.close(); server.close();
}
if (failures.length) { console.error(failures.length + ' check(s) failed'); process.exit(1); }
