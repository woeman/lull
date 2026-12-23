// Verification suite for Lull Home daily fun facts (data/home-facts.json, home-facts.js, home-facts.css).
// Run with: node tests/home-facts.mjs
// Set CHROME_PATH to use an installed Chrome instead of Playwright's bundled browser.
import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const failures = [];
const check = (ok, label) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + label);
  if (!ok) failures.push(label);
};

// ---------- 1. Data & editorial rules (data/home-facts.json) ----------
const factsPath = path.join(root, 'data/home-facts.json');
const facts = JSON.parse(fs.readFileSync(factsPath, 'utf8'));

check(Array.isArray(facts) && facts.length === 75, `data/home-facts.json has 75 entries (got ${facts.length})`);

const REQUIRED = ['id', 'hook', 'why', 'topic', 'link', 'linkWords', 'sourceTitle', 'sourceLink', 'originFile', 'originId'];
const badFields = [];
const badHooks = [];
const badWhys = [];
const badSources = [];
const dupIds = [];
const dupHooks = [];
const seenIds = new Set();
const seenHooks = new Set();
const topicCounts = new Map();

for (const f of facts) {
  for (const k of REQUIRED) {
    if (typeof f[k] !== 'string') badFields.push(`${f.id || '?'}:${k}`);
  }
  if (seenIds.has(f.id)) dupIds.push(f.id);
  seenIds.add(f.id);

  const hk = (f.hook || '').trim();
  const hkKey = hk.toLowerCase();
  if (seenHooks.has(hkKey)) dupHooks.push(f.id);
  seenHooks.add(hkKey);

  const words = hk.split(/\s+/).filter(Boolean);
  if (words.length < 4 || words.length > 18 || !hk.endsWith('.') || hk.includes('!') || /did you know/i.test(hk)) {
    badHooks.push(`${f.id} (${words.length}w)`);
  }

  const why = (f.why || '').trim();
  const sents = why.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sents.length < 2 || sents.length > 3 || why.includes('!') || /did you know/i.test(why)) {
    badWhys.push(`${f.id} (${sents.length} sents)`);
  }

  if (!f.sourceTitle?.trim() || !/^https?:\/\/\S+/.test(f.sourceLink || '')) {
    badSources.push(f.id);
  }
  if ((f.link && !f.linkWords?.trim()) || (!f.link && f.linkWords?.trim())) {
    badFields.push(`${f.id}:link/linkWords mismatch`);
  }

  topicCounts.set(f.topic, (topicCounts.get(f.topic) || 0) + 1);
}

check(badFields.length === 0, 'all required fields present and paired' + (badFields.length ? ': ' + badFields.join(', ') : ''));
check(badHooks.length === 0, 'all hooks are complete statements <= 18 words, no ! or "Did you know"' + (badHooks.length ? ': ' + badHooks.join(', ') : ''));
check(badWhys.length === 0, 'all why entries are 2-3 plain sentences with no !' + (badWhys.length ? ': ' + badWhys.join(', ') : ''));
check(dupIds.length === 0 && dupHooks.length === 0, 'no duplicate ids or hooks');
check(badSources.length === 0, 'all entries have source titles and http(s) source links');

const maxTopic = Math.max(...topicCounts.values());
check(maxTopic <= 12, `no more than 12 entries from one topic (max=${maxTopic})`);

// Verify every originFile + originId exists in the repo
const almCtx = { globalThis: {} };
almCtx.globalThis = almCtx;
vm.runInNewContext(fs.readFileSync(path.join(root, 'almanac-data.js'), 'utf8'), almCtx);
const almFacts = almCtx.lullAlmanac.facts;

const packCache = new Map();
const badOrigins = [];
for (const f of facts) {
  if (f.originFile === 'almanac-data.js') {
    const m = /^facts\[(\d+)\]$/.exec(f.originId);
    if (!m || Number(m[1]) >= almFacts.length) badOrigins.push(`${f.id}:${f.originId}`);
  } else {
    const abs = path.join(root, f.originFile);
    if (!fs.existsSync(abs)) {
      badOrigins.push(`${f.id}:missing ${f.originFile}`);
    } else {
      if (!packCache.has(abs)) {
        const p = JSON.parse(fs.readFileSync(abs, 'utf8'));
        packCache.set(abs, new Set((p.facts || []).map(x => x.id)));
      }
      if (!packCache.get(abs).has(f.originId)) badOrigins.push(`${f.id}:${f.originFile}#${f.originId}`);
    }
  }
}
check(badOrigins.length === 0, 'every originFile and originId resolves in the repo' + (badOrigins.length ? ': ' + badOrigins.join(', ') : ''));

// Verify engine WebP still exists and is under 150 KB
const artPath = path.join(root, 'docs/art/home-facts/engine-cut-open.webp');
const artSize = fs.existsSync(artPath) ? fs.statSync(artPath).size : 0;
check(artSize > 0 && artSize < 150 * 1024, `engine cutaway WebP exists and is under 150 KB (${(artSize / 1024).toFixed(1)} KB)`);

// Verify every non-empty internal link resolves statically against repo lessons & stations
const coursesCtx = { globalThis: {} };
coursesCtx.globalThis = coursesCtx;
vm.runInNewContext(fs.readFileSync(path.join(root, 'learn-courses.js'), 'utf8'), coursesCtx);
const knownLessons = new Set();
for (const c of Object.values(coursesCtx.lullCourses || {})) {
  for (const l of c.lessons || []) knownLessons.add(l.id);
}
const walkWings = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkWings(full);
    else if (entry.name === 'lessons.json') {
      const d = JSON.parse(fs.readFileSync(full, 'utf8'));
      for (const l of d.lessons || []) knownLessons.add(l.id);
    }
  }
};
walkWings(path.join(root, 'wings'));
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const indexIds = new Set([...indexHtml.matchAll(/id="tab-([a-z0-9-]+)"/g)].map(m => m[1]));
indexIds.add('heart-specimen');

const badLinks = [];
for (const f of facts) {
  if (!f.link) continue;
  if (f.link.startsWith('learn.html#lesson/')) {
    const lid = f.link.slice('learn.html#lesson/'.length);
    if (!knownLessons.has(lid)) badLinks.push(`${f.id}:${f.link}`);
  } else if (f.link.startsWith('index.html#')) {
    const hash = f.link.slice('index.html#'.length);
    if (!indexIds.has(hash)) badLinks.push(`${f.id}:${f.link}`);
  } else {
    badLinks.push(`${f.id}:unexpected link ${f.link}`);
  }
}
check(badLinks.length === 0, 'all internal links resolve to existing Learn lessons or stations' + (badLinks.length ? ': ' + badLinks.join(', ') : ''));

// ---------- 2. Drip schedule & time-slot rules (home-facts.js) ----------
const hfCtx = { URLSearchParams, globalThis: {} };
hfCtx.globalThis = hfCtx;
vm.runInNewContext(fs.readFileSync(path.join(root, 'home-facts.js'), 'utf8'), hfCtx);
const HF = hfCtx.lullHomeFacts;

check(
  HF.slotForHour(0) === 0 && HF.slotForHour(8) === 0 && HF.slotForHour(11) === 0 &&
  HF.slotForHour(12) === 1 && HF.slotForHour(15) === 1 && HF.slotForHour(17) === 1 &&
  HF.slotForHour(18) === 2 && HF.slotForHour(21) === 2 && HF.slotForHour(23) === 2,
  'three daily time windows map to morning (<12), noon (12-17), evening (>=18)'
);

const schedule = HF.buildSchedule(facts);
check(schedule.length === 25, `schedule builds 25 daily trios (${schedule.length})`);

// Determinism: same date + time yields exact same fact
const pA = HF.pickForDateTime(schedule, HF.parseDateTime('?date=2026-05-11&time=08:30'));
const pB = HF.pickForDateTime(HF.buildSchedule(facts), HF.parseDateTime('?date=2026-05-11&time=11:59'));
const pNoon = HF.pickForDateTime(schedule, HF.parseDateTime('?date=2026-05-11&time=12:00'));
const pEve = HF.pickForDateTime(schedule, HF.parseDateTime('?date=2026-05-11&time=18:00'));
check(pA.fact.id === pB.fact.id, 'same date and morning window show the same fact');
check(new Set([pA.fact.id, pNoon.fact.id, pEve.fact.id]).size === 3, 'morning, noon and evening show three distinct facts');

// No repeats across ANY 25 consecutive days, and never the same topic twice in a day
let topicRepeatDays = 0;
let windowFailures = 0;
for (const startISO of ['2026-01-01', '2026-05-11', '2026-12-20']) {
  const seen = new Set();
  const baseMs = Date.UTC(...startISO.split('-').map((n, i) => i === 1 ? Number(n) - 1 : Number(n)));
  for (let d = 0; d < 25; d++) {
    const iso = new Date(baseMs + d * 86400000).toISOString().slice(0, 10);
    const dayTopics = new Set();
    for (const time of ['08:00', '13:00', '19:00']) {
      const picked = HF.pickForDateTime(schedule, HF.parseDateTime(`?date=${iso}&time=${time}`));
      seen.add(picked.fact.id);
      dayTopics.add(picked.fact.topic);
    }
    if (dayTopics.size !== 3) topicRepeatDays++;
  }
  if (seen.size !== 75) windowFailures++;
}
check(windowFailures === 0, 'all 75 facts appear with zero repeats across any 25 consecutive days');
check(topicRepeatDays === 0, 'no topic ever repeats on the same day');

// ---------- 3. Browser tests (Playwright + headless Chrome) ----------
let chromium = null;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.log('SKIP browser tests: playwright package is not installed on this computer');
}

if (chromium) {
  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
    '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'
  };
  const server = createServer(async (req, res) => {
    const rel = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'home.html';
    try {
      const body = await readFile(path.join(root, rel));
      res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    // 3a. Morning, noon, evening, earlier-today tap, why open, Keep + lull.facts persistence, engine art, contrast, overflow
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const errs = [];
    const missing = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('response', r => { if (r.status() === 404 && r.url().startsWith(base) && !/markets\.json$/.test(r.url())) missing.push(new URL(r.url()).pathname); });

    // Morning
    await page.goto(`${base}/home.html?date=2026-05-11&time=08:30`, { waitUntil: 'networkidle' });
    await page.locator('#home-facts').waitFor({ state: 'visible' });
    const mHook = await page.textContent('#home-facts .hf-hook');
    check(await page.locator('#home-facts .hf-slot').count() === 0 && /Morning/i.test(await page.textContent('#home-facts .hf-slot-single')), 'morning shows only the morning slot');
    check(await page.locator('#card-fact').count() === 0, 'old Fun fact card is hidden when daily fact is showing');
    check(await page.evaluate(() => document.getElementById('home-facts').textContent.includes('null')) === false, 'no stray "null" text rendered');

    // Noon: shows noon fact and keeps morning one tap away
    await page.goto(`${base}/home.html?date=2026-05-11&time=13:15`, { waitUntil: 'networkidle' });
    await page.locator('#home-facts').waitFor({ state: 'visible' });
    const nHook = await page.textContent('#home-facts .hf-hook');
    check(nHook !== mHook, 'noon replaces the morning fact');
    check(await page.locator('#home-facts .hf-slot').count() === 2, 'noon shows Morning and Noon buttons');
    await page.click('#home-facts .hf-slot[data-slot="morning"]');
    check(await page.textContent('#home-facts .hf-hook') === mHook, 'tapping Morning brings back today’s morning fact');

    // Evening: shows evening fact, opens why in place with engine still, tests Keep under lull.facts
    await page.goto(`${base}/home.html?date=2026-05-11&time=19:30`, { waitUntil: 'networkidle' });
    await page.locator('#home-facts').waitFor({ state: 'visible' });
    const eHook = await page.textContent('#home-facts .hf-hook');
    check(eHook !== mHook && eHook !== nHook, 'evening shows a third distinct fact');
    check(await page.locator('#home-facts .hf-slot').count() === 3, 'evening shows Morning, Noon and Evening buttons');

    // Keyboard activation on the fact button opens why in place
    await page.focus('#home-facts .hf-hook-btn');
    await page.keyboard.press('Enter');
    await page.locator('#home-facts .hf-why').waitFor({ state: 'visible' });
    check(await page.getAttribute('#home-facts .hf-hook-btn', 'aria-expanded') === 'true', 'Enter key opens the why panel in place');
    check(await page.locator('#home-facts .hf-link').count() === 1, 'why panel includes one Lull link below the explanation');
    const imgLoaded = await page.evaluate(() => {
      const img = document.querySelector('#home-facts .hf-art img');
      return !!(img && img.complete && img.naturalWidth > 0);
    });
    check(imgLoaded, 'engine cutaway WebP still loads cleanly on engine facts');

    // Keep persists under localStorage key "lull.facts"
    await page.click('#home-facts .hf-keep');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lull.facts') || 'null'));
    check(Array.isArray(stored?.kept) && stored.kept.length === 1, 'Keep saves fact ID under localStorage key lull.facts');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#home-facts').waitFor({ state: 'visible' });
    check(await page.getAttribute('#home-facts .hf-keep', 'aria-pressed') === 'true', 'kept state persists across reload');
    await page.click('#home-facts .hf-kept-btn');
    check(await page.locator('#home-facts .hf-kept-item').count() === 1, 'Kept list displays saved facts');
    await page.click('#home-facts .hf-kept-remove');
    check(await page.locator('#home-facts .hf-kept-panel').count() === 0 && await page.getAttribute('#home-facts .hf-keep', 'aria-pressed') === 'false', 'Remove removes fact from kept list');

    // Longest hook & large text (24px) overflow check at 390px
    const longestFact = facts.reduce((a, b) => b.hook.length > a.hook.length ? b : a);
    let lDate = '2026-05-10', lTime = '13:00';
    for (let d = 0; d < 25; d++) {
      const iso = new Date(Date.UTC(2026, 4, 1 + d)).toISOString().slice(0, 10);
      const t = HF.pickForDateTime(schedule, HF.parseDateTime(`?date=${iso}&time=19:00`)).trio;
      const idx = t.findIndex(x => x.id === longestFact.id);
      if (idx >= 0) { lDate = iso; lTime = ['08:30', '13:00', '19:30'][idx]; break; }
    }
    await page.goto(`${base}/home.html?date=${lDate}&time=${lTime}`, { waitUntil: 'networkidle' });
    await page.locator('#home-facts').waitFor({ state: 'visible' });
    await page.evaluate(() => { document.documentElement.style.fontSize = '24px'; });
    await page.waitForTimeout(80);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= 390), 'no horizontal overflow at 390px on longest hook with 24px large text');

    check(errs.length === 0, 'no page errors on home.html' + (errs.length ? ': ' + errs.join('; ') : ''));
    check(missing.length === 0, 'no missing local files on home.html' + (missing.length ? ': ' + missing.join(', ') : ''));
    await ctx.close();

    // 3b. Failure fallback: if data/home-facts.json fails to load, old Fun fact card shows with no gap or error
    {
      const fCtx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
      const fPage = await fCtx.newPage();
      const fErrs = [];
      fPage.on('pageerror', e => fErrs.push(e.message));
      await fPage.route('**/data/home-facts.json*', route => route.fulfill({ status: 500, body: '' }));
      await fPage.goto(`${base}/home.html`, { waitUntil: 'networkidle' });
      await fPage.waitForTimeout(200);
      const hfHidden = await fPage.evaluate(() => {
        const n = document.getElementById('home-facts');
        return n.hidden && n.getBoundingClientRect().height === 0;
      });
      const oldCardVisible = await fPage.locator('#card-fact').isVisible();
      check(hfHidden && oldCardVisible && fErrs.length === 0, 'fallback hides #home-facts cleanly and shows old Fun fact card on fetch failure');
      await fCtx.close();
    }

    // 3c. Desktop 1280px check: sits below #news without pushing it down, no overflow
    {
      const dCtx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
      const dPage = await dCtx.newPage();
      await dPage.goto(`${base}/home.html?date=2026-05-11&time=19:30`, { waitUntil: 'networkidle' });
      await dPage.locator('#home-facts').waitFor({ state: 'visible' });
      const pos = await dPage.evaluate(() => {
        const news = document.getElementById('news');
        const hf = document.getElementById('home-facts');
        return {
          belowNews: news.hidden || hf.getBoundingClientRect().top >= news.getBoundingClientRect().bottom - 1,
          noOverflow: document.documentElement.scrollWidth <= 1280
        };
      });
      check(pos.belowNews && pos.noOverflow, 'at 1280px daily fact sits directly below news with zero overflow');
      await dCtx.close();
    }

    // 3d. Open every unique internal link in real browser and verify none are broken
    {
      const lCtx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
      const lPage = await lCtx.newPage();
      const uniqueLinks = [...new Set(facts.map(f => f.link).filter(Boolean))];
      const broken = [];
      for (const link of uniqueLinks) {
        const lErrs = [];
        const l404 = [];
        const onE = e => lErrs.push(e.message);
        const onR = r => { if (r.status() === 404 && r.url().startsWith(base)) l404.push(new URL(r.url()).pathname); };
        lPage.on('pageerror', onE);
        lPage.on('response', onR);
        await lPage.goto('about:blank');
        await lPage.goto(`${base}/${link}`, { waitUntil: 'load' });
        await lPage.waitForTimeout(180);
        const ok = link.startsWith('learn.html#lesson/')
          ? await lPage.evaluate(() => { const p = document.querySelector('.player'); return !!(p && !p.hidden); })
          : await lPage.evaluate(() => !!document.querySelector('.tabs button[aria-selected=true]'));
        lPage.off('pageerror', onE);
        lPage.off('response', onR);
        if (!ok || lErrs.length || l404.length) broken.push(link);
      }
      check(broken.length === 0, `all ${uniqueLinks.length} unique internal links open cleanly in browser` + (broken.length ? ': ' + broken.join(', ') : ''));
      await lCtx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

console.log(`\n${failures.length ? failures.length + ' failed' : 'All checks passed.'}`);
process.exit(failures.length ? 1 : 0);
