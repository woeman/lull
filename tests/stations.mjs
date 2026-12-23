// Tests the station pipeline: a good sample station passes, common mistakes are caught, and Learn shows a
// station from wings/ without disturbing the original subjects. Uses a made-up sample, never published.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStations, liveScript } from '../tools/stations.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'lull-stations-'));
const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };

mkdirSync(join(tmp, 'wings/electrical/circuits'), { recursive: true });
for (const f of ['wings/map.json', 'learn-courses.js']) cpSync(join(root, f), join(tmp, f));
const source = n => ({ title: 'Sample page', publisher: 'Test', url: 'https://example.org/' + n, words: 'sample words copied from a page' });
const sample = () => ({
  pack: {
    station: 'circuits', wing: 'electrical', researched_by: 'test', date: '2026-12-23', left_out: [],
    lessons: [{ n: 1, title: 'Sample', idea: 'Sample', facts: ['F1', 'F2'] }],
    facts: [
      { id: 'F1', says: 'The sample loop has 1,200 parts', kind: 'fact', who: 'Test', sources: [source(1), source(2)] },
      { id: 'F2', says: 'A sample mango costs $2', kind: 'hypothetical', who: 'Test', sources: [source(1)] },
      { id: 'F3', says: '12 divided by 6 is 2', kind: 'worked', from: ['F1'] }
    ]
  },
  lessons: {
    id: 'circuits', intro: 'A sample station that is only used by the tests.', theory: ['physics-3'], live: true,
    lessons: [1, 2, 3, 4, 5].map(n => ({
      id: 'circuits-' + n, title: 'Sample lesson',
      steps: [1, 2, 3, 4, 5].map(k => ({ heading: 'Sample step', facts: ['F1'], text: 'This sample step exists so the tests can check that a well formed lesson passes, with all 1200 parts of the loop in one place.' })),
      check: [1, 2, 3, 4].map(k => ({ ask: 'Sample question ' + 'abcde'[n - 1] + 'abcd'[k - 1] + '?', right: 'Right', wrong: ['Wrong a', 'Wrong b', 'Wrong 99'], why: 'It is a sample.', facts: ['F1'] }))
    }))
  },
  check: { checked_by: 'test', date: '2026-12-23', claude_read: '2026-12-23', facts: { F1: 'ok' }, flags: [{ id: 'C1', where: 'circuits-1 step 1', problem: 'Sample', answer: 'fixed: sample' }] }
});
async function run(change = () => {}) {
  const s = sample(); change(s);
  for (const name of ['pack', 'lessons', 'check']) {
    const path = join(tmp, 'wings/electrical/circuits', name + '.json');
    if (s[name] === undefined) rmSync(path, { force: true }); else writeFileSync(path, JSON.stringify(s[name]));
  }
  return (await checkStations({ root: tmp })).find(r => r.id === 'circuits');
}
const step = s => s.lessons.lessons[1].steps[2];

try {
  const good = await run();
  check(good.status === 'live' && !good.errors.length, 'a well-formed station passes' + (good.errors.length ? ': ' + good.errors[0] : ''));
  for (const [label, change, expect] of [
    ['a fact that is not in the pack', s => { step(s).facts = ['F9']; }, /F9 is not in the pack/],
    ['a step with no fact', s => { step(s).facts = []; }, /"facts" is empty/],
    ['a number the pack never gave', s => { step(s).text += ' It is 77.'; }, /number 77/],
    ['an example price told as real', s => { step(s).facts = ['F1', 'F2']; step(s).text += ' It costs $2.'; }, /hypothetical/],
    ['a step that is too long', s => { step(s).text += ' and more words again'.repeat(6); }, /never over 40/],
    ['a wrong lesson id', s => { s.lessons.lessons[0].id = 'circuits-9'; }, /id must be "circuits-1"/],
    ['two wrong answers', s => { s.lessons.lessons[0].check[0].wrong.pop(); }, /three wrong answers/],
    ['a theory link that does not exist', s => { s.lessons.theory = ['physics-99']; }, /physics-99/],
    ['science fiction', s => { step(s).text = step(s).text.replace('sample', 'Quen'); }, /no Quen/],
    ['a claim with nobody named', s => { s.pack.facts[0].kind = 'claim'; s.pack.facts[0].who = ''; }, /must name who/],
    ['a source with no address', s => { s.pack.facts[0].sources[0].url = ''; }, /full web address/],
    ['a fact the checker skipped', s => { s.check.facts = {}; }, /no verdict for F1/],
    ['going live with an open flag', s => { s.check.flags[0].answer = ''; }, /open flags/],
    ['going live without a Claude read', s => { delete s.check.claude_read; }, /no Claude read/]
  ]) { const r = await run(change); check(r.errors.some(e => expect.test(e)), 'catches ' + label); }
  const notLive = change => s => { s.lessons.live = false; delete s.check.claude_read; change(s); };
  check((await run(s => { delete s.lessons; delete s.check; })).status === 'researched', 'status: researched');
  check((await run(s => { s.lessons.live = false; delete s.check; })).status === 'written', 'status: written');
  check((await run(notLive(s => { s.check.flags[0].answer = 'needs pack: sample'; }))).status === 'flagged', 'status: flagged');
  check((await run(notLive(() => {}))).status === 'fixed', 'status: fixed');
  check((await run(notLive(s => { s.check.flags = []; }))).status === 'checked', 'status: checked');

  // Learn, on a phone, with the sample station live and with an older save from the original subjects.
  const live = liveScript([await run()]);
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    try { const body = path === join('wings', 'live.js') ? live : await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  }).listen(0);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { if (!localStorage.getItem('lull.learn')) localStorage.setItem('lull.learn', JSON.stringify({ v: 1, lessons: { 'anatomy-1': { done: true, first: 4, of: 4 } }, quizzes: { physics: { best: 80, runs: 1 } }, history: [], missed: [], days: ['2026-01-10'] })); });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    const learn = 'http://localhost:' + server.address().port + '/learn.html', shot = name => process.env.SHOTS ? page.screenshot({ path: join(process.env.SHOTS, name + '.png') }) : null;
    await page.goto(learn, { waitUntil: 'load' });
    check(await page.evaluate(() => lullCourses.slice(0, 18).every(c => !c.wing) && lullCourses.at(-1).id === 'circuits'), 'the original 18 subjects still come first');
    await page.click('#bay-engineering > summary');
    check(await page.locator('#bay-engineering .wing-name').textContent() === 'Electrical' && await page.locator('#bay-engineering a.subject-circuits').isVisible(), 'the station sits under Engineering, in its wing');
    await page.locator('#bay-engineering').scrollIntoViewIfNeeded(); await shot('learn-floor');
    check(/1 of 8 lessons done/.test(await page.locator('a.subject-anatomy').textContent()), 'older progress is kept');
    await page.click('a.subject-circuits');
    check(await page.locator('.theory a').getAttribute('href') === '#lesson/physics-3', 'the station points back to its theory');
    check(await page.locator('a[href="index.html#circuits"]').count() === 0, 'no link to a room that does not exist');
    check(await page.evaluate(() => document.documentElement.scrollWidth) <= 390, 'no sideways scroll at 390 px');
    await shot('learn-station');
    await page.click('text=Start the first lesson');
    check(/Step 1 of 5/.test(await page.textContent('.p-count')), 'its first lesson opens');
    await shot('learn-lesson');
    for (let i = 0; i < 5; i++) await page.click('.p-foot .btn.primary');
    for (let i = 0; i < 4; i++) { await page.locator('.option', { hasText: 'Right' }).click(); await page.click('.p-foot .btn.primary'); }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lull.learn')).lessons);
    check(saved['circuits-1']?.done && saved['anatomy-1']?.done && saved['anatomy-1'].first === 4, 'progress saves beside the older lessons');
    check(!errors.length, 'no script errors' + (errors.length ? ': ' + errors.join('; ') : ''));
  } finally { await browser.close(); server.close(); }
} finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(failures.length ? failures.length + ' failed' : 'Station tests passed');
process.exitCode = failures.length ? 1 : 0;
