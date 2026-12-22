// Checks the daily news script with made-up feeds and made-up Gemini replies.
// Run with `node tests/daily-news-check.mjs`.
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FRAMEWORKS, createGemini, runDailyNews, sydneyDate } from '../tools/daily-news.mjs';

const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };

const words = n => Array.from({ length: n }, () => 'plain').join(' ');

function rss(items) {
  const body = items.map(it => `<item><title>${it.title}</title><link>${it.link}</link><description>${it.body}</description><pubDate>${it.date}</pubDate></item>`).join('');
  return `<?xml version="1.0"?><rss><channel>${body}</channel></rss>`;
}

const NOW = new Date('2026-12-22T08:00:00Z');
const DATE = sydneyDate(NOW);
const LINK = 'https://www.abc.net.au/news/2026-12-22/housing-plan/123';
const FEED_TEXT = 'The government said 12 new homes would be finished this year under the housing plan.';

function feedsXml() {
  return rss([{
    title: 'Housing plan sets a 12-home target',
    link: LINK,
    body: FEED_TEXT,
    date: 'Tue, 22 Dec 2026 01:00:00 GMT'
  }]);
}

function goodReading(extra = {}) {
  const frameworks = {};
  for (const lens of FRAMEWORKS) {
    const positions = {};
    for (const p of lens.positions) positions[p.key] = words(30) + ' about ' + p.key.replace(/[^A-Za-z]+/g, ' ');
    frameworks[lens.id] = { summary: 'This lens asks how the housing plan would land for people who rent or build.', positions };
  }
  frameworks.prism.focus = 'North';
  frameworks.ethos.weights = { Duties: 0.4, Consequences: 0.4, Virtues: 0.2 };
  return {
    title: extra.title || 'Housing plan sets a modest homes target',
    summary: extra.summary || 'The government says 12 homes will be finished this year under a new housing plan.',
    reason: extra.reason || 'A slow build leaves renters waiting while the official target stays small.',
    takeaway: extra.takeaway || 'Watch whether the 12 homes actually get built, or stay a promise on paper.',
    frameworks
  };
}

function mockGemini(script) {
  let i = 0;
  return {
    generate: async () => {
      const step = script[Math.min(i, script.length - 1)];
      i++;
      if (step instanceof Error) throw step;
      return typeof step === 'function' ? step() : step;
    },
    calls: () => i
  };
}

function mockFetch({ dead } = {}) {
  return async url => {
    const href = String(url);
    if (dead && href.includes(dead)) return { ok: false, status: 503, text: async () => '' };
    if (href.includes('generativelanguage')) return { ok: false, status: 500, text: async () => '' };
    return { ok: true, status: 200, text: async () => feedsXml() };
  };
}

async function withRoot(fn) {
  const root = await mkdtemp(join(tmpdir(), 'lull-daily-'));
  await mkdir(join(root, 'data/daily'), { recursive: true });
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [] }, null, 2));
  try { return await fn(root); }
  finally { await rm(root, { recursive: true, force: true }); }
}

const pick = { link: LINK, topic: 'housing' };
const quiet = { log() {}, error() {} };

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, goodReading()]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const index = JSON.parse(await readFile(join(root, 'data/daily/index.json'), 'utf8'));
  check(result.status === 'saved', 'good day saves a story');
  check(saved.link === LINK && saved.source === 'ABC News Australia', 'good day keeps the feed link and source');
  check(saved.frameworks?.prism?.focus === 'North', 'good day stores the prism focus');
  check(saved.frameworks?.ethos?.weights?.Duties === 0.4, 'good day stores ethos weights');
  check(index.days.some(d => d.dateISO === DATE), 'good day is listed in the index');
});

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, { title: 'Broken' }, { title: 'Still broken' }]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  let exists = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { exists = false; }
  check(result.status === 'check-failed', 'broken reply fails the checks');
  check(!exists, 'broken reply saves nothing');
});

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet,
    fetchImpl: mockFetch({ dead: 'guardian' }),
    gemini: mockGemini([pick, goodReading()]),
    feeds: [
      { name: 'Guardian Australia', url: 'https://example.test/guardian' },
      { name: 'ABC News Australia', url: 'https://example.test/abc' }
    ]
  });
  check(result.status === 'saved', 'a dead feed does not stop the other feeds');
});

await withRoot(async root => {
  const bad = goodReading({ summary: 'The government says 999 homes will be finished this year under a new housing plan.' });
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, bad, bad]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  let exists = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { exists = false; }
  check(result.status === 'check-failed', 'a wrong number fails the checks');
  check(!exists, 'a wrong number saves nothing');
});

await withRoot(async root => {
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify({ title: 'Already saved', dateISO: DATE }, null, 2));
  let called = 0;
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: { generate: async () => { called++; return pick; }, calls: () => called },
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(result.status === 'exists', 'a day that already exists stops');
  check(called === 0, 'a day that already exists makes no Gemini call');
  check(saved.title === 'Already saved', 'a day that already exists is left unchanged');
});

{
  const seen = [];
  const gemini = createGemini({
    apiKey: 'test-key',
    log: quiet,
    retryDelayMs: 0,
    fetchImpl: async url => {
      seen.push(String(url));
      if (String(url).includes('gemini-3.8-flash')) return { ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' };
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ link: LINK, topic: 'housing' }) }] } }] }) };
    }
  });
  const first = await gemini.generate('pick', { type: 'object' });
  const second = await gemini.generate('pick again', { type: 'object' });
  check(first.topic === 'housing' && second.topic === 'housing', 'a busy Flash model falls back to Flash-Lite');
  check(seen.filter(u => u.includes('gemini-3.8-flash')).length === 1, 'later calls stay on Flash-Lite after Flash was busy');
  check(gemini.calls() === 3, 'the fallback stays inside the daily call limit');
}

{
  let liteCalls = 0;
  const gemini = createGemini({
    apiKey: 'test-key',
    log: quiet,
    retryDelayMs: 0,
    fetchImpl: async url => {
      if (String(url).includes('gemini-3.8-flash')) return { ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' };
      liteCalls++;
      if (liteCalls === 2) return { ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' };
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ title: 'Housing plan' }) }] } }] }) };
    }
  });
  await gemini.generate('pick', { type: 'object' });
  const written = await gemini.generate('write', { type: 'object' });
  check(written.title === 'Housing plan' && gemini.calls() === 4, 'a busy Flash-Lite model is tried once more');
}

if (failures.length) {
  console.error('\n' + failures.length + ' check(s) failed');
  process.exit(1);
}
console.log('\nAll daily-news checks passed');
