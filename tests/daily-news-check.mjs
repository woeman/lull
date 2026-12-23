// Checks the daily news script with made-up feeds and made-up Gemini replies.
// Run with `node tests/daily-news-check.mjs`.
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FRAMEWORKS, MAX_CALLS, australianise, checkStory, createGemini, readArticle, runDailyNews, sydneyDate, wordCount } from '../tools/daily-news.mjs';

const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };

const words = n => Array.from({ length: n }, () => 'plain').join(' ');
const para = fact => words(28) + ' ' + fact + ' ' + words(4);

function rss(items) {
  const body = items.map(it => `<item><title>${it.title}</title><link>${it.link}</link><description>${it.body}</description><pubDate>${it.date}</pubDate></item>`).join('');
  return `<?xml version="1.0"?><rss><channel>${body}</channel></rss>`;
}

const NOW = new Date('2026-12-22T08:00:00Z');
const DATE = sydneyDate(NOW);
const LINK = 'https://www.abc.net.au/news/2026-12-22/housing-plan/123';
const LINK2 = 'https://www.abc.net.au/news/2026-12-22/canberra-homes/456';
const FEED_TEXT = 'The government said 12 new homes would be finished this year under the housing plan.';
const ARTICLE = [
  'The housing minister in Canberra said on Tuesday that 12 new homes would be finished this year.',
  'The plan covers public housing in Canberra and nearby towns, and the minister said builders had already signed the first contracts.',
  'Renters in Canberra have waited while the official target stayed small, and community groups asked for a clearer timetable.',
  'The government said the 12 homes were a first step, not the whole answer, and that more sites would be named later in the year.',
  'Local councils in Canberra said they would check the work as it went, and that neighbours would be told before building started.',
  'The minister said the cost would be shared with the builders, and that no figure beyond the 12 homes had been promised for this year.',
  'People who rent nearby said they wanted the homes finished on time, because a late start would leave families waiting through another winter.',
  'The report said the first contracts cover Canberra only, and that other cities were not part of this year’s first stage.',
  'A Canberra community worker said the plan would matter only if the 12 homes were actually built and opened to renters.',
  'Officials said they would publish a short update after the first homes were finished, so people could see whether the timetable held.'
].join(' ');

function articleHtml(text = ARTICLE) {
  return `<!doctype html><html><body><article><h1>Housing plan</h1><p>${text}</p></article></body></html>`;
}

function feedsXml(items) {
  return rss(items || [{
    title: 'Housing plan sets a 12-home target',
    link: LINK,
    body: FEED_TEXT,
    date: 'Tue, 22 Dec 2026 01:00:00 GMT'
  }]);
}

function sourceItem(text = ARTICLE) {
  return {
    title: 'Housing plan sets a 12-home target',
    link: LINK,
    body: FEED_TEXT,
    source: 'ABC News Australia',
    text: 'Housing plan sets a 12-home target\n' + FEED_TEXT + '\n' + text
  };
}

function goodReading(extra = {}) {
  const frameworks = {};
  for (const lens of FRAMEWORKS) {
    const positions = {};
    for (const p of lens.positions) positions[p.key] = para('In Canberra the plan still names 12 homes.');
    frameworks[lens.id] = { summary: 'This lens asks how the 12 homes in Canberra would land for people who rent.', positions };
  }
  frameworks.prism.focus = 'North';
  frameworks.ethos.weights = { Duties: 0.4, Consequences: 0.4, Virtues: 0.2 };
  return {
    title: extra.title || 'Canberra housing plan names 12 homes this year',
    summary: extra.summary || 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
    reason: extra.reason || 'A slow build leaves renters in Canberra waiting while the official target stays small.',
    takeaway: extra.takeaway || 'Watch whether the 12 homes in Canberra actually get built, or stay a promise on paper.',
    topic: extra.topic || 'housing',
    frameworks: extra.frameworks || frameworks
  };
}

function mockGemini(script) {
  let i = 0;
  const prompts = [];
  return {
    generate: async prompt => {
      prompts.push(String(prompt || ''));
      const step = script[Math.min(i, script.length - 1)];
      i++;
      if (step instanceof Error) throw step;
      return typeof step === 'function' ? step() : step;
    },
    calls: () => i,
    prompts: () => prompts
  };
}

function mockFetch({ dead, pages } = {}) {
  return async url => {
    const href = String(url);
    if (dead && href.includes(dead)) return { ok: false, status: 503, text: async () => '' };
    if (href.includes('generativelanguage')) return { ok: false, status: 500, text: async () => '' };
    if (pages && pages[href]) {
      const page = pages[href];
      return { ok: page.status === 200, status: page.status, text: async () => page.body };
    }
    if (href.startsWith('https://www.abc.net.au/')) {
      return { ok: true, status: 200, text: async () => articleHtml() };
    }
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

check(wordCount(ARTICLE) >= 120, 'the made-up article is long enough to count as source text');
check(MAX_CALLS === 10, 'the daily Gemini call cap is 10');

{
  const item = sourceItem();
  const ok = checkStory({ ...goodReading(), source: item.source, link: item.link }, item);
  check(ok.length === 0, 'a full reading passes the source checks' + (ok.length ? ': ' + ok.join('; ') : ''));
  check(checkStory({ ...goodReading(), source: item.source, link: item.link }, { ...item, text: FEED_TEXT }).some(e => e.includes('120 words')), 'source text shorter than 120 words fails');
  check(checkStory({ ...goodReading({ title: 'A modest homes target this year' }), source: item.source, link: item.link }, item).some(e => e.includes('title must name')), 'a title with no source name fails');
  check(checkStory({ ...goodReading({ summary: 'Twelve homes will be finished this year under a new building plan.' }), source: item.source, link: item.link }, item).some(e => e.includes('summary must name')), 'a summary with no source name fails');
  check(checkStory({ ...goodReading({ title: 'Canberra housing plan names 12 homes' }), source: item.source, link: item.link }, item).length === 0, 'a title with no day or date still passes');
  check(checkStory({ ...goodReading({ summary: 'A minister in Canberra says 12 homes will be finished under a new housing plan.' }), source: item.source, link: item.link }, item).some(e => e.includes('summary must say when')), 'a summary with no day or date fails');
  const bare = goodReading();
  bare.frameworks.spectrum.summary = 'This lens asks how a building plan would land for people who rent or build.';
  for (const key of Object.keys(bare.frameworks.spectrum.positions)) bare.frameworks.spectrum.positions[key] = words(30);
  check(checkStory({ ...bare, source: item.source, link: item.link }, item).some(e => e.includes('Spectrum needs a specific fact')), 'a lens with no specific fact fails');
  const stock = goodReading();
  stock.frameworks.spectrum.positions['Far left'] = para('Radical perspectives argue about the 12 homes in Canberra.');
  check(checkStory({ ...stock, source: item.source, link: item.link }, item).some(e => e.includes('stock phrase')), 'a stock phrase fails');
  const us = goodReading({ reason: 'A slow build leaves renters waiting while the defense of the official target stays small.' });
  check(checkStory({ ...us, source: item.source, link: item.link }, item).some(e => e.includes('US spelling')), 'US spelling fails');
  check(australianise('Growers are organizing a defense of the crop.', '') === 'Growers are organising a defence of the crop.', 'US spelling is changed to Australian spelling');
  check(australianise('Organizing starts in Canberra.', '') === 'Organising starts in Canberra.', 'a capitalised US spelling keeps its capital');
  check(australianise('The Department of Defense met in Canberra.', 'The Department of Defense met in Canberra.') === 'The Department of Defense met in Canberra.', 'a proper name is left alone');
  check(australianise('See https://example.com/organizing/defense for the note.', '') === 'See https://example.com/organizing/defense for the note.', 'a link is left alone');
}

{
  const blocked = await readArticle(LINK, async () => ({ ok: false, status: 403, text: async () => 'no' }));
  check(!blocked.ok && blocked.reason === 'page is blocked', 'a blocked page is refused');
  const short = await readArticle(LINK, async () => ({ ok: true, status: 200, text: async () => articleHtml('Too short to use.') }));
  check(!short.ok && short.reason.includes('120 words'), 'a short page is refused');
  const paywalled = await readArticle(LINK, async () => ({ ok: true, status: 200, text: async () => '<html><body>Subscribe to continue reading this story.</body></html>' }));
  check(!paywalled.ok && paywalled.reason === 'page is paywalled', 'a paywalled page is refused');
  const open = await readArticle(LINK, async () => ({ ok: true, status: 200, text: async () => articleHtml() }));
  check(open.ok && wordCount(open.text) >= 120, 'a readable page gives its text');
}

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, goodReading(), { claims: [] }]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const index = JSON.parse(await readFile(join(root, 'data/daily/index.json'), 'utf8'));
  check(result.status === 'saved', 'good day saves a story');
  check(saved.link === LINK && saved.source === 'ABC News Australia', 'good day keeps the feed link and source');
  check(saved.topic === 'housing', 'good day stores the topic from the reading');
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
  await writeFile(join(root, 'data/daily/2026-12-21.json'), JSON.stringify({ title: 'Yesterday stays', dateISO: '2026-12-21' }, null, 2));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [{ dateISO: '2026-12-21', title: 'Yesterday stays', topic: 'housing', source: 'ABC News Australia' }] }, null, 2));
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, { title: 'Broken' }, { title: 'Still broken' }]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const yesterday = JSON.parse(await readFile(join(root, 'data/daily/2026-12-21.json'), 'utf8'));
  let today = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { today = false; }
  check(result.status === 'check-failed', 'a draft that fails twice does not save');
  check(!today && yesterday.title === 'Yesterday stays', 'a failed draft keeps the previous story');
});

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet,
    fetchImpl: mockFetch({ dead: 'guardian' }),
    gemini: mockGemini([pick, goodReading(), { claims: [] }]),
    feeds: [
      { name: 'Guardian Australia', url: 'https://example.test/guardian' },
      { name: 'ABC News Australia', url: 'https://example.test/abc' }
    ]
  });
  check(result.status === 'saved', 'a dead feed does not stop the other feeds');
});

await withRoot(async root => {
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet,
    fetchImpl: mockFetch({
      pages: {
        [LINK]: { status: 403, body: 'blocked' },
        [LINK2]: { status: 200, body: articleHtml() }
      }
    }),
    gemini: mockGemini([pick, goodReading({ title: 'Canberra homes plan names 12 houses this year' })]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  check(result.status !== 'saved', 'one blocked page with no other readable story saves nothing');
});

await withRoot(async root => {
  const fetchImpl = async url => {
    const href = String(url);
    if (href.includes('example.test/abc')) {
      return {
        ok: true, status: 200, text: async () => feedsXml([
          { title: 'Housing plan sets a 12-home target', link: LINK, body: FEED_TEXT, date: 'Tue, 22 Dec 2026 01:00:00 GMT' },
          { title: 'Canberra homes plan names 12 houses', link: LINK2, body: FEED_TEXT, date: 'Tue, 22 Dec 2026 02:00:00 GMT' }
        ])
      };
    }
    if (href === LINK) return { ok: false, status: 403, text: async () => 'blocked' };
    if (href === LINK2) return { ok: true, status: 200, text: async () => articleHtml() };
    return { ok: false, status: 404, text: async () => '' };
  };
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl,
    gemini: mockGemini([pick, goodReading(), { claims: [] }]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(result.status === 'saved' && saved.link === LINK2, 'a blocked page makes the script choose another story');
});

await withRoot(async root => {
  const bad = goodReading({ summary: 'A minister in Canberra says 999 homes will be finished this year under a new housing plan.' });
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
  check(written.title === 'Housing plan' && gemini.calls() === 5 && gemini.calls() <= MAX_CALLS, 'a busy Flash-Lite model is tried once more');
}

{
  const gemini = createGemini({
    apiKey: 'test-key',
    log: quiet,
    retryDelayMs: 0,
    fetchImpl: async () => ({ ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' })
  });
  let stopped = '';
  for (let i = 0; i < 4; i++) {
    try { await gemini.generate('pick', { type: 'object' }); }
    catch (e) { stopped = String(e.message || e); }
  }
  check(gemini.calls() === 10, 'busy models may use all 10 calls');
  check(stopped.includes('stopped after 10 Gemini calls'), 'an eleventh Gemini call is refused by our own cap');
}

await withRoot(async root => {
  const reading = goodReading({ reason: 'A slow build leaves renters in Canberra waiting while the official target is still organizing.' });
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([pick, reading, { claims: [] }]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(result.status === 'saved', 'a US spelling is corrected before the checks');
  check(saved.reason.includes('organising') && !saved.reason.includes('organizing'), 'the saved story uses Australian spelling');
});

await withRoot(async root => {
  const gemini = mockGemini([
    pick,
    goodReading({ title: 'A modest homes target' }),
    { title: 'Canberra housing plan names 12 homes' },
    { claims: [] }
  ]);
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini,
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(result.status === 'saved' && saved.title === 'Canberra housing plan names 12 homes', 'a title with no source name is replaced on its own');
  check(saved.summary === goodReading().summary, 'a title-only retry leaves the rest of the reading unchanged');
  check(gemini.prompts().some(p => p.includes('Write one new title')), 'the retry asks for a new title only');
  check(gemini.calls() === 4, 'a title-only retry uses one extra Gemini call before the fact check');
});

await withRoot(async root => {
  const fixed = para('Canberra renters are still waiting on those 12 homes.');
  const gemini = mockGemini([
    pick,
    goodReading(),
    { claims: [{ paragraph: 'Macro / Demand', problem: 'The source does not say shoppers bought cheaper homes.' }] },
    { replacements: [{ paragraph: 'Macro / Demand', text: fixed }] },
    { claims: [] }
  ]);
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini,
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(result.status === 'saved', 'a fact-check rewrite can still save');
  check(saved.frameworks.macro.positions.Demand[0] === fixed, 'only the named paragraph is rewritten');
  check(saved.title === goodReading().title, 'a fact-check rewrite leaves the title unchanged');
  check(gemini.prompts().some(p => p.includes('List every claim the source does not support')), 'the fact check asks for unsupported claims');
});

await withRoot(async root => {
  await writeFile(join(root, 'data/daily/2026-12-21.json'), JSON.stringify({ title: 'Yesterday stays', dateISO: '2026-12-21' }, null, 2));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [{ dateISO: '2026-12-21', title: 'Yesterday stays', topic: 'housing', source: 'ABC News Australia' }] }, null, 2));
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini([
      pick,
      goodReading(),
      { claims: [{ paragraph: 'summary', problem: 'The source does not say this.' }] },
      { replacements: [{ paragraph: 'summary', text: 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.' }] },
      { claims: [{ paragraph: 'summary', problem: 'The source still does not say this.' }] }
    ]),
    feeds: [{ name: 'ABC News Australia', url: 'https://example.test/abc' }]
  });
  const yesterday = JSON.parse(await readFile(join(root, 'data/daily/2026-12-21.json'), 'utf8'));
  let today = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { today = false; }
  check(result.status === 'fact-failed', 'a fact check that still fails saves nothing');
  check(!today && yesterday.title === 'Yesterday stays', 'a failed fact check keeps the previous story');
});

if (failures.length) {
  console.error('\n' + failures.length + ' check(s) failed');
  process.exit(1);
}
console.log('\nAll daily-news checks passed');
