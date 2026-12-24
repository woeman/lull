// Checks the daily news script with made-up feeds and made-up Gemini replies.
// Run with `node tests/daily-news-check.mjs`.
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, rm, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { COMIC_ON, IMAGE_MODEL, MAX_PICTURES_PER_DAY } from '../tools/daily-pictures.mjs';
import {
  FRAMEWORKS, LENS_QUIET, MAX_CALLS, MAX_PAID_LENS_CALLS, australianise, checkDay, checkLong, checkStory, choosePicture, createGemini, fitsTopic, formatDate, keepFactClaim, lastWeekApprovalMissing, lensNewsMissing, monthOnWrongEvent, quotedFigureAsFact, quickReadWords, repairSummary, watchLinkAllowed, weekdayClash,
  readArticle, runDailyNews, sydneyDate, wordCount
} from '../tools/daily-news.mjs';
import { buildItem, checkMarkets, levelFor, meaningFor, refreshMarkets } from '../tools/daily-numbers.mjs';

const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };

const words = n => Array.from({ length: n }, () => 'plain').join(' ');
const para = fact => words(64) + ' ' + fact + ' ' + words(8);

function rss(items) {
  const body = items.map(it => `<item><title>${it.title}</title><link>${it.link}</link><description>${it.body}</description><pubDate>${it.date}</pubDate></item>`).join('');
  return `<?xml version="1.0"?><rss><channel>${body}</channel></rss>`;
}

const NOW = new Date('2026-12-22T08:00:00Z');
const DATE = sydneyDate(NOW);
const LINKS = {
  markets: 'https://www.abc.net.au/news/2026-12-22/markets-homes/1',
  politics: 'https://www.abc.net.au/news/2026-12-22/politics-homes/2',
  tech: 'https://www.abc.net.au/news/2026-12-22/tech-homes/3',
  insurance: 'https://www.abc.net.au/news/2026-12-22/insurance-homes/4'
};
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

const TOPICS = ['markets', 'politics', 'tech', 'insurance'];
const TITLES = {
  markets: 'Canberra housing plan names 12 market homes',
  politics: 'Canberra minister sets a 12-home politics plan',
  tech: 'Canberra builders sign tech contracts for 12 homes',
  insurance: 'Canberra renters wait on 12 insured homes'
};

function feedItems() {
  return TOPICS.map((id, i) => ({
    title: TITLES[id],
    link: LINKS[id],
    body: FEED_TEXT,
    date: 'Tue, 22 Dec 2026 0' + (i + 1) + ':00:00 GMT'
  }));
}

function sourceItem(link = LINKS.markets) {
  return {
    title: 'Housing plan sets a 12-home target',
    link,
    body: FEED_TEXT,
    source: 'ABC News Australia',
    text: 'Housing plan sets a 12-home target\n' + FEED_TEXT + '\n' + ARTICLE
  };
}

function frameworks() {
  const out = {};
  for (const lens of FRAMEWORKS) {
    const positions = {};
    for (const p of lens.positions) {
      positions[p.key] = p.key + ' starts from who waits for housing. ' + words(52) + ' In Canberra the plan still names 12 homes, and renters are still waiting.';
    }
    out[lens.id] = {
      summary: 'The 12 homes in Canberra can be read as a question of who waits and who pays.',
      misses: 'Private costs behind the 12 homes in Canberra sit outside the official count.',
      positions
    };
  }
  out.prism.focus = 'North';
  out.ethos.weights = { Duties: 0.4, Consequences: 0.4, Virtues: 0.2 };
  return out;
}

function reading(id, extra = {}) {
  return {
    title: extra.title || TITLES[id],
    summary: extra.summary || 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
    why: extra.why || 'Renters in Canberra are still waiting on the 12 homes.',
    topic: extra.topic || id,
    spotlight: extra.spotlight || { lens: 'spectrum', position: 'Centre', text: 'A Centre reading asks whether the 12 homes in Canberra are a compromise the evidence can support.', fits: 'a public housing choice' },
    picture: extra.picture || id + '.webp',
    frameworks: extra.frameworks || frameworks(),
    reason: extra.reason,
    takeaway: extra.takeaway
  };
}

function goodReading(extra = {}) {
  const base = reading('markets', extra);
  return {
    ...base,
    reason: extra.reason || base.why,
    takeaway: extra.takeaway || 'Watch whether the 12 homes in Canberra actually get built.'
  };
}

const CATALOG = TOPICS.map(id => ({
  file: id + '.webp', width: 900, height: 500, alt: 'A calm drawing for ' + id + '.',
  topics: [id], themes: [id], mood: 'calm', joke: false
})).concat([
  { file: 'joke.webp', width: 900, height: 500, alt: 'A joke drawing.', topics: ['insurance'], themes: ['storm'], mood: 'bright', joke: true },
  { file: 'spare.webp', width: 900, height: 500, alt: 'A spare calm drawing.', topics: ['markets', 'politics', 'tech', 'insurance'], themes: ['calm'], mood: 'calm', joke: false }
]);

function mockGemini(script) {
  let i = 0;
  const prompts = [];
  return {
    generate: async prompt => {
      prompts.push(String(prompt || ''));
      const step = script[Math.min(i, script.length - 1)];
      i++;
      if (step instanceof Error) throw step;
      return typeof step === 'function' ? step(prompt) : step;
    },
    calls: () => i,
    prompts: () => prompts
  };
}

function fitReply(ids = TOPICS) {
  return { stories: ids.map(id => ({ id, link: LINKS[id] })) };
}

function pickReply(ids = TOPICS) {
  return {
    stories: ids.map((id, i) => ({
      id, link: LINKS[id], event: 'event-' + id, people: 'renters', impact: 'homes', rank: i + 1
    }))
  };
}

function longDraft(extra = '') {
  return {
    paragraphs: [{
      heading: 'The Canberra count',
      text: 'Canberra still has a promise of 12 homes, and the minister said on Tuesday that builders had already signed the first contracts. ' + extra
    }]
  };
}

function shortReply(ids = TOPICS, readings = {}) {
  return {
    stories: ids.map(id => {
      const row = readings[id] || reading(id);
      return { id, title: row.title, summary: row.summary, why: row.why, picture: row.picture };
    })
  };
}

function lensReply(id = 'markets') {
  const row = reading(id);
  return { frameworks: row.frameworks, spotlight: row.spotlight };
}

function lensSteps(id = 'markets', reply = lensReply(id)) {
  return [reply, reply, { claims: [] }];
}

function dayScript(ids = TOPICS, readings = {}) {
  const script = [fitReply(ids), pickReply(ids), shortReply(ids, readings), { claims: [] }];
  for (const id of ids) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of ids) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  return script;
}

function mockFetch({ dead, pages, block } = {}) {
  return async url => {
    const href = String(url);
    if (dead && href.includes(dead)) return { ok: false, status: 503, text: async () => '' };
    if (href.includes('generativelanguage')) return { ok: false, status: 500, text: async () => '' };
    if (href.includes('rba.gov.au') || href.includes('abs.gov.au')) return { ok: true, status: 200, text: async () => '<html><body><p>No dated meeting is listed in this short note for the coming week.</p></body></html>' };
    if (pages && pages[href]) {
      const page = pages[href];
      return { ok: page.status === 200, status: page.status, text: async () => page.body };
    }
    if (block && href === block) return { ok: false, status: 403, text: async () => 'blocked' };
    if (href.startsWith('https://www.abc.net.au/news/')) return { ok: true, status: 200, text: async () => articleHtml() };
    const topic = TOPICS.find(id => href.endsWith('/' + id));
    const items = topic ? feedItems().filter(it => it.link === LINKS[topic]) : feedItems();
    if (href.includes('example.test')) return { ok: true, status: 200, text: async () => rss(items) };
    return { ok: true, status: 200, text: async () => rss(items) };
  };
}

async function withRoot(fn) {
  const root = await mkdtemp(join(tmpdir(), 'lull-daily-'));
  await mkdir(join(root, 'data/daily/art'), { recursive: true });
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [] }, null, 2));
  await writeFile(join(root, 'data/daily/art/index.json'), JSON.stringify({ pictures: CATALOG }, null, 2));
  try { return await fn(root); }
  finally { await rm(root, { recursive: true, force: true }); }
}

const quiet = { log() {}, error() {} };
const feeds = TOPICS.map(id => ({ name: 'ABC News Australia', url: 'https://example.test/' + id, topics: [id] }));

async function run(root, script, extra = {}) {
  return runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(extra.fetch || {}),
    gemini: extra.gemini || mockGemini(script), feeds, catalog: extra.catalog || CATALOG, skipMarkets: extra.skipMarkets !== false,
    marketSeries: extra.marketSeries, imageKey: extra.imageKey ?? '', apiKey: extra.apiKey,
    drawImage: extra.drawImage, picturesOnly: extra.picturesOnly, look: extra.look, comic: extra.comic
  });
}

check(wordCount(ARTICLE) >= 120, 'the made-up article is long enough to count as source text');
check(MAX_CALLS === 40, 'the daily Gemini call cap is 40');
check(MAX_PAID_LENS_CALLS === 30, 'the daily paid lens call cap is 30');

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
  bare.frameworks.spectrum.misses = 'This lens cannot see the private costs of a building plan.';
  for (const key of Object.keys(bare.frameworks.spectrum.positions)) bare.frameworks.spectrum.positions[key] = words(30);
  check(checkStory({ ...bare, source: item.source, link: item.link }, item).some(e => e.includes('Spectrum needs a specific fact')), 'a lens with no specific fact fails');
  const shortLens = goodReading();
  shortLens.frameworks.spectrum.positions['Far left'] = para('In Canberra the plan still names 12 homes.').split(' ').slice(0, 40).join(' ');
  check(checkStory({ ...shortLens, source: item.source, link: item.link }, item, { lenses: true }).some(e => e.includes('60 to 90')), 'a new lens position under 60 words fails');
  const longLens = goodReading();
  longLens.frameworks.spectrum.positions['Far left'] = words(91) + ' Canberra 12 homes.';
  check(checkStory({ ...longLens, source: item.source, link: item.link }, item, { lenses: true }).some(e => e.includes('60 to 90')), 'a new lens position over 90 words fails');
  check(checkStory({ ...goodReading(), source: item.source, link: item.link }, item, { lenses: true }).length === 0, 'a full-length lens reading of 60 to 90 words passes');
  const oldLens = goodReading();
  for (const key of Object.keys(oldLens.frameworks.spectrum.positions)) oldLens.frameworks.spectrum.positions[key] = words(30) + ' Canberra 12 homes.';
  delete oldLens.frameworks.spectrum.misses;
  check(!checkStory({ ...oldLens, source: item.source, link: item.link }, item).some(e => /60 to 90|misses/.test(e)), 'an old day file with shorter lenses and no misses line still passes');
  const stock = goodReading();
  stock.frameworks.spectrum.positions['Far left'] = para('Radical perspectives argue about the 12 homes in Canberra.');
  check(checkStory({ ...stock, source: item.source, link: item.link }, item).some(e => e.includes('stock phrase')), 'a stock phrase fails');
  const us = goodReading({ reason: 'A slow build leaves renters waiting while the defense of the official target stays small.' });
  check(checkStory({ ...us, source: item.source, link: item.link }, item).some(e => e.includes('US spelling')), 'US spelling fails');
  check(australianise('Growers are organizing a defense of the crop.', '') === 'Growers are organising a defence of the crop.', 'US spelling is changed to Australian spelling');
  check(australianise('Organizing starts in Canberra.', '') === 'Organising starts in Canberra.', 'a capitalised US spelling keeps its capital');
  check(australianise('The Department of Defense met in Canberra.', 'The Department of Defense met in Canberra.') === 'The Department of Defense met in Canberra.', 'a proper name is left alone');
  check(australianise('See https://example.com/organizing/defense for the note.', '') === 'See https://example.com/organizing/defense for the note.', 'a link is left alone');
  const unsupported = { ...reading('markets'), why: 'This will reshape shopping habits in distant cities next spring.', source: item.source, link: item.link };
  check(checkStory(unsupported, item).some(e => e.includes('why line is not supported')), 'an unsupported why line fails');
  const badLens = { ...reading('markets'), spotlight: { lens: 'weather', position: 'Centre', text: 'A short reading about the 12 homes in Canberra today.', fits: 'a poor fit' }, source: item.source, link: item.link };
  check(checkStory(badLens, item).some(e => e.includes('spotlight lens')), 'a spotlight that is not one of the lenses fails');
}

{
  const blocked = await readArticle(LINKS.markets, async () => ({ ok: false, status: 403, text: async () => 'no' }));
  check(!blocked.ok && blocked.reason === 'page is blocked', 'a blocked page is refused');
  const short = await readArticle(LINKS.markets, async () => ({ ok: true, status: 200, text: async () => articleHtml('Too short to use.') }));
  check(!short.ok && short.reason.includes('120 words'), 'a short page is refused');
  const paywalled = await readArticle(LINKS.markets, async () => ({ ok: true, status: 200, text: async () => '<html><body>Subscribe to continue reading this story.</body></html>' }));
  check(!paywalled.ok && paywalled.reason === 'page is paywalled', 'a paywalled page is refused');
  const open = await readArticle(LINKS.markets, async () => ({ ok: true, status: 200, text: async () => articleHtml() }));
  check(open.ok && wordCount(open.text) >= 120, 'a readable page gives its text');
}

await withRoot(async root => {
  const result = await run(root, dayScript());
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const index = JSON.parse(await readFile(join(root, 'data/daily/index.json'), 'utf8'));
  check(result.status === 'saved', 'four good stories save');
  check(saved.stories.length === 4 && saved.stories[0].lead === true, 'four good stories are saved with the lead first');
  check(saved.reason === saved.stories[0].why && saved.takeaway === saved.stories[0].why, 'the lead why line is kept in reason and takeaway');
  check(saved.title === saved.stories[0].title && saved.frameworks?.prism?.focus === 'North', 'the lead still fills the old top-level fields');
  check(index.days[0].topics.join(',') === 'markets,politics,tech,insurance', 'the index lists the topics saved that day');
  check(quickReadWords(saved) <= 350, 'four good stories stay inside the quick read');
  check(saved.stories.every(s => s.long?.paragraphs?.length && s.long.sources?.length), 'four good stories keep a long read');
});

await withRoot(async root => {
  const result = await run(root, dayScript(['markets', 'politics', 'tech']), { fetch: { block: LINKS.insurance } });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check((result.status === 'saved' || result.status === 'partial') && saved.stories.length === 3, 'a missing topic still saves the others');
  check(!saved.stories.some(s => s.id === 'insurance'), 'the missing topic is not filled with an old story');
});

await withRoot(async root => {
  const broken = { stories: [{ id: 'markets', title: 'Broken', summary: 'Broken', why: '', picture: 'markets.webp' }, ...shortReply(['politics', 'tech', 'insurance']).stories] };
  const script = [fitReply(), pickReply(), broken, broken, broken];
  script.push({ claims: [] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  const result = await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check((result.status === 'saved' || result.status === 'partial') && saved.stories[0].id !== 'markets', 'a failed lead makes the next story the lead');
  check(saved.stories[0].lead === true && saved.title === saved.stories[0].title, 'the new lead fills the old top-level fields');
});

{
  const day = {
    title: 'One', summary: 'Canberra story one.', why: 'Canberra renters wait.',
    stories: [
      { id: 'markets', title: 'Canberra housing plan names 12 homes', summary: 'A', why: 'Renters in Canberra wait.', spotlight: { lens: 'spectrum' }, art: { file: 'markets.webp' }, link: LINKS.markets, lead: true },
      { id: 'politics', title: 'Canberra housing plan names 12 homes today', summary: 'B', why: 'Renters in Canberra wait.', spotlight: { lens: 'macro' }, art: { file: 'politics.webp' }, link: LINKS.markets, lead: false }
    ]
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(CATALOG.map(p => p.file)) }).some(e => e.includes('same event')), 'the same event twice fails');
}

{
  const long = 'word '.repeat(40).trim();
  const day = {
    stories: TOPICS.map((id, i) => ({
      id, title: long, summary: long, why: long, spotlight: { lens: 'spectrum', text: long },
      art: { file: id + '.webp' }, link: LINKS[id], lead: i === 0
    }))
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(CATALOG.map(p => p.file)) }).some(e => e.includes('quick read')), 'a quick read over 350 words fails');
}

{
  const day = {
    stories: [{ id: 'markets', title: 'Canberra plan', summary: 'Canberra plan today.', why: 'Renters in Canberra wait.', spotlight: { lens: 'spectrum' }, art: { file: 'missing.webp' }, link: LINKS.markets, lead: true }]
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(CATALOG.map(p => p.file)) }).some(e => e.includes('does not exist')), 'a picture that does not exist fails');
}

{
  const day = {
    stories: [
      { id: 'markets', title: 'Canberra markets plan', summary: 'Canberra plan today.', why: 'Renters in Canberra wait.', spotlight: { lens: 'spectrum' }, art: { file: 'spare.webp' }, link: LINKS.markets, lead: true },
      { id: 'politics', title: 'Canberra politics plan', summary: 'Canberra plan today.', why: 'Renters in Canberra wait.', spotlight: { lens: 'spectrum' }, art: { file: 'spare.webp' }, link: LINKS.politics, lead: false }
    ]
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(CATALOG.map(p => p.file)) }).some(e => e.includes('repeated')), 'a picture repeated in one day fails');
}

{
  const day = {
    stories: [{ id: 'insurance', title: 'Flood kills two in town', summary: 'Two people died today.', why: 'Families lost homes.', spotlight: { lens: 'spectrum' }, art: { file: 'joke.webp' }, link: LINKS.insurance, lead: true }]
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(['joke.webp']), sad: { insurance: true } }).some(e => e.includes('joke picture')), 'a joke picture on a sad story fails');
}

{
  const day = {
    stories: [{ id: 'markets', title: 'Canberra plan', summary: 'Canberra plan today.', why: 'Renters in Canberra wait.', spotlight: { lens: 'spectrum' }, art: { file: 'markets.webp' }, link: LINKS.markets, lead: true }],
    watch: { text: 'A vote is coming.', date: '2026-12-24' }
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(['markets.webp']) }).some(e => e.includes('watch item needs a source')), 'a watch item with no source fails');
  check(checkDay({ ...day, watch: { text: 'A vote is coming.', date: '2026-12-24', source: 'ABC News Australia', link: 'https://www.abc.net.au/news/wrong' } }, { catalog: CATALOG, files: new Set(['markets.webp']) }).some(e => e.includes('watch link')), 'a watch link that is not one of today\'s sources fails');
}

{
  const old = { title: 'Queensland beats Northern Territory in mango harvest', summary: 'Queensland leads the mango crop.', reason: 'Growers feel the change.' };
  check(checkDay(old).length === 0, 'an old file with no stories list still works');
}

await withRoot(async root => {
  const broken = { stories: TOPICS.map(id => ({ id, title: 'Broken', summary: 'Broken', why: '', picture: id + '.webp' })) };
  const result = await run(root, [fitReply(), pickReply(), broken, broken]);
  let exists = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { exists = false; }
  check(result.status !== 'saved' && !exists, 'a broken reply saves no story file');
});

await withRoot(async root => {
  const first = await run(root, dayScript());
  const before = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  let called = 0;
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: { generate: async () => { called++; return pickReply(); }, calls: () => called },
    feeds, catalog: CATALOG, skipMarkets: true, imageKey: ''
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(first.status === 'saved' && result.status === 'saved' && saved.stories[0].title === before.stories[0].title && saved.stories.every(story => story.long && story.frameworks), 'a finished day keeps its saved stories');
  check(called <= 1, 'a finished day may still ask for a missing watch line');
});

await withRoot(async root => {
  await run(root, dayScript());
  const path = join(root, 'data/daily', DATE + '.json');
  const day = JSON.parse(await readFile(path, 'utf8'));
  day.stories[0].frameworks.signal.positions.Transmission = [para('In Canberra the radio network still names 12 homes.')];
  await writeFile(path, JSON.stringify(day));
  const script = [...lensSteps('markets'), { text: '', date: '', source: '', link: '' }];
  await run(root, script);
  const saved = JSON.parse(await readFile(path, 'utf8'));
  check(saved.stories[0].frameworks && /radio/i.test(JSON.stringify(saved.stories[0].frameworks)), 'saved lenses stay even if a later check would rewrite them');
});

{
  const seen = [];
  const gemini = createGemini({
    apiKey: 'test-key', log: quiet, retryDelayMs: 0,
    fetchImpl: async url => {
      seen.push(String(url));
      if (String(url).includes('gemini-3.8-flash')) return { ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' };
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ link: LINKS.markets, topic: 'housing' }) }] } }] }) };
    }
  });
  const first = await gemini.generate('pick', { type: 'object' });
  const second = await gemini.generate('pick again', { type: 'object' });
  check(first.topic === 'housing' && second.topic === 'housing', 'a busy Flash model falls back to Flash-Lite');
  check(seen.filter(u => u.includes('gemini-3.8-flash')).length === 1, 'later calls stay on Flash-Lite after Flash was busy');
}

{
  const gemini = createGemini({
    apiKey: 'test-key', log: quiet, retryDelayMs: 0,
    fetchImpl: async () => ({ ok: false, status: 503, text: async () => '{"error":{"message":"busy"}}' })
  });
  let stopped = '';
  for (let i = 0; i < 20; i++) {
    try { await gemini.generate('pick', { type: 'object' }); }
    catch (e) { stopped = String(e.message || e); }
  }
  check(gemini.calls() === 40, 'busy models may use all 40 calls');
  check(stopped.includes('stopped after 40 Gemini calls'), 'a further Gemini call is refused by our own cap');
}

{
  const seen = [];
  const notes = [];
  const gemini = createGemini({
    apiKey: 'test-key', log: { log() {}, error(line) { notes.push(String(line)); } }, retryDelayMs: 0,
    fetchImpl: async url => {
      seen.push(String(url));
      if (seen.length === 1) {
        return { ok: false, status: 429, text: async () => JSON.stringify({ error: { code: 429, message: 'quota', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier' }] }, { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '0s' }] } }) };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ ok: true }) }] } }] }) };
    }
  });
  const reply = await gemini.generate('pick', { type: 'object' });
  check(reply.ok === true && seen.length === 2 && seen.every(url => url.includes('gemini-3.8-flash')), 'a per-minute 429 waits and then succeeds on the same model');
  check(notes.some(line => line.includes('per-minute') && line.includes('Waiting 0 seconds')), 'a per-minute limit logs the model and the wait');
}

{
  const seen = [];
  const gemini = createGemini({
    apiKey: 'test-key', log: quiet, retryDelayMs: 0,
    fetchImpl: async url => {
      seen.push(String(url));
      if (String(url).includes('gemini-3.8-flash')) {
        return { ok: false, status: 429, text: async () => JSON.stringify({ error: { code: 429, message: 'quota', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }) };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ ok: true }) }] } }] }) };
    }
  });
  const reply = await gemini.generate('pick', { type: 'object' });
  check(reply.ok === true && seen.some(url => url.includes('gemini-3.8-flash')) && seen.some(url => url.includes('gemini-3.5-flash-lite')), 'a per-day 429 on the first model carries on with the next model');
}

function series(start, days, value, last) {
  const rows = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.parse(start + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10);
    rows.push({ date, value: i === days - 1 && last != null ? last : value });
  }
  return rows;
}

check(levelFor('oil', 110, 100, 360) === 'above', 'a level above the yearly average is above');
check(levelFor('oil', 101, 100, 360) === 'near', 'a level within 2 per cent of the average is near');
check(levelFor('oil', 90, 100, 360) === 'below', 'a level below the yearly average is below');
check(levelFor('us10y', 4.18, 4.10, 360) === 'near', 'the 10-year is near within 0.10 percentage points');
check(levelFor('oil', 130, 100, 100) === '', 'under nine months of history leaves the level empty');

{
  const oilRows = series('2025-11-01', 410, 80);
  oilRows[oilRows.length - 1] = { date: '2026-12-15', value: 83.33 };
  oilRows[oilRows.length - 2] = { date: '2026-12-14', value: 84.28 };
  const oil = buildItem('oil', oilRows.filter(row => row.date <= '2026-12-15'));
  check(oil.asOf === '2026-12-15', 'an old oil date is kept as the source date');
  const ten = buildItem('us10y', series('2025-12-01', 400, 4.1, 4.2));
  check(ten.changePct == null && Math.abs(ten.change - 0.1) < 1e-9, 'the 10-year change is in percentage points');
}

await withRoot(async root => {
  const previous = {
    updated: '2026-12-21T00:00:00.000Z',
    items: [{ id: 'oil', name: 'Brent crude', value: 80, unit: 'US dollars a barrel', asOf: '2026-12-10', previous: { value: 79, date: '2026-12-09' }, change: 1, changePct: 1.2, yearAverage: 78, yearLow: 70, yearHigh: 90, level: 'above', meaning: 'kept', year: [], source: 'test', link: 'https://example.test/oil', big: false, why: '' }]
  };
  await writeFile(join(root, 'data/daily/markets.json'), JSON.stringify(previous, null, 2));
  const result = await refreshMarkets({
    root, now: NOW, log: quiet,
    fetchImpl: async () => ({ ok: false, status: 503, text: async () => '' }),
    series: {
      us10y: series('2025-12-01', 400, 4.1),
      btc: series('2025-12-01', 400, 50000),
      audusd: series('2025-12-01', 400, 0.65)
    }
  });
  const oil = result.file.items.find(it => it.id === 'oil');
  check(oil && oil.value === 80 && oil.asOf === '2026-12-10', 'a number source that is down keeps its last value and date');
});

await withRoot(async root => {
  const markets = {
    updated: NOW.toISOString(),
    items: ['oil', 'us10y', 'btc', 'audusd'].map(id => ({
      id, name: id, value: 1, unit: 'x', asOf: '2026-12-22', previous: { value: 1, date: '2026-12-21' },
      change: id === 'btc' ? 4000 : 1, changePct: id === 'us10y' ? null : 6, yearAverage: 1, yearLow: 1, yearHigh: 1,
      level: 'near', meaning: meaningFor(id, 'near'), year: [], source: 'test', link: 'https://example.test', big: id === 'btc', why: ''
    }))
  };
  await writeFile(join(root, 'data/daily/markets.json'), JSON.stringify(markets, null, 2));
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini(dayScript().concat([{ reasons: [{ id: 'btc', why: '' }] }])),
    feeds, catalog: CATALOG, skipMarkets: true, imageKey: ''
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily/markets.json'), 'utf8'));
  const btc = saved.items.find(it => it.id === 'btc');
  check(result.status === 'saved' && btc.big === true && btc.why === '', 'a big move with no reason in the articles leaves why empty');
  check(checkMarkets(saved).length === 0, 'saved market numbers pass their checks');
});

{
  const sourceText = ARTICLE;
  const base = {
    paragraphs: [{ heading: 'Canberra', text: 'The minister in Canberra said 12 homes would be finished this year.' }],
    sources: [{ name: 'ABC News Australia', link: LINKS.markets }],
    words: 12
  };
  check(checkLong({ ...base, paragraphs: [{ text: 'Canberra will finish 999 homes this year.' }], words: 7 }, { sourceText }).some(e => e.includes('not in the sources')), 'a long read with an unsupported fact fails');
  const tooLong = { ...base, paragraphs: [{ text: words(460) + ' Canberra 12' }], words: 462 };
  check(checkLong(tooLong, { sourceText }).some(e => e.includes('450')), 'a long read that is too long fails');
  check(checkLong({ ...base, paragraphs: [{ text: 'What a joke the Canberra flood was for the 12 homes.' }], words: 12 }, { sourceText, sad: true }).some(e => e.includes('jokes')), 'a long read with a joke on a sad story fails');
  check(checkLong({ ...base, sources: [] }, { sourceText }).some(e => e.includes('needs sources')), 'a long read with no sources fails');
check(checkLong({ ...base, paragraphs: [{ text: sourceText.split('. ')[0] + '.' }], words: 12 }, { sourceText }).some(e => e.includes('copied')), 'a long read that copies a source sentence fails');
check(monthOnWrongEvent('Independent evaluators revealed in November that agents hid evidence.', 'The report comes weeks after the IPO in November valued the company.'), 'a summary that dates a report by another event\'s month fails');
check(!monthOnWrongEvent('The commission released the returns in December.', 'The commission released the returns in December after the November election.'), 'a summary month that matches the source event passes');
check(checkLong({ ...base, paragraphs: [{ text: 'The Canberra team spent three months embedded at the local evaluator checking the 12 homes.' }], words: 14 }, { sourceText: sourceText + ' Five researchers spent three months embedded at Anthropic.' }).some(e => e.includes('wrong place')), 'a long read that names the wrong host for an embedding fails');
}

check(!keepFactClaim({ paragraph: 'Prism / Marx: Marx would ask who pays.', problem: 'Karl Marx is not mentioned in the source text.' }, ARTICLE), 'a fact check that only rejects a lens opinion is ignored');
check(keepFactClaim({ paragraph: 'Prism / Marx: Marx would ask about 999 homes.', problem: '999 is not in the source.' }, ARTICLE), 'a lens paragraph with a figure the source does not contain still fails');
check(keepFactClaim({ paragraph: 'Signal / Transmission: Rescue travelled through emergency radio networks.', problem: 'Emergency radio networks are not in the source.' }, ARTICLE), 'a lens claim about a news detail the source does not report is kept');
check(lensNewsMissing('Rescue travelled through emergency radio networks.', ARTICLE), 'a lens that names a radio network the source does not report fails');
check(!lensNewsMissing('Builders had already signed the first contracts in Canberra.', ARTICLE), 'a lens detail that is in the source passes');
check(!lensNewsMissing('A contract lens asks how the effect could travel from Canberra.', 'The minister in Canberra named 12 homes.'), 'a lens may use the word contract without inventing a hired contract');
check(checkLong({ paragraphs: [{ text: 'Anthropic found that agents hid evidence in the Canberra plan for 12 homes.' }], sources: [{ name: 'ABC News Australia', link: LINKS.markets }], words: 13 }, { sourceText: 'Metr found that agents hid evidence in Canberra.' }).some(e => e.includes('wrong finder')), 'a long read that names the wrong finder fails');
check(weekdayClash('Works paused on Tuesday 23 December 2026.'), 'a weekday that does not match the date fails');
check(!weekdayClash('Works paused on Wednesday 23 December 2026.'), 'a weekday that matches the date passes');
check(checkStory({ ...goodReading({ summary: 'A minister in Canberra says 12 homes will be finished on Wednesday.' }), source: sourceItem().source, link: sourceItem().link }, sourceItem()).some(e => e.includes('weekday that is not in the source')), 'a summary weekday missing from the source fails');
check(checkStory({ ...goodReading({ summary: 'A minister in Canberra says 12 homes will be finished on Wednesday.' }), source: sourceItem().source, link: sourceItem().link }, { ...sourceItem(), text: sourceItem().text + ' Posted Wed 23 Dec 2026.' }).some(e => e.includes('weekday that is not in the source')), 'a posted Wed stamp does not support a Wednesday summary');
check(lastWeekApprovalMissing('The minister granted final approval for 12 homes in December.', 'The minister gave the final go-ahead last week for 12 homes.'), 'a summary that dates a last-week approval as this month fails');
check(!lastWeekApprovalMissing('The minister gave the final go-ahead last week for 12 homes.', 'The minister gave the final go-ahead last week for 12 homes.'), 'a summary that says last week passes');
check(repairSummary('The commission released the list on Wednesday.', 'The commission released the list today.') === 'The commission released the list today.', 'a weekday missing from the source is repaired to today');
check(repairSummary('The minister granted final approval today.', 'The minister gave the final go-ahead last week.').includes('last week'), 'a last-week approval is repaired to say last week');
check(!watchLinkAllowed('https://www.abc.net.au/news/2026-12-23/wrong-link/1', [{ link: LINKS.insurance }]), 'a watch link that is not one of today\'s sources is refused');
check(watchLinkAllowed(LINKS.insurance, [{ link: LINKS.insurance }]), 'a watch link from today\'s story is allowed');
check(australianise('Builders specialize in Canberra homes.') === 'Builders specialise in Canberra homes.', 'specialize is rewritten to Australian spelling');
check(australianise("West Australia's Environment Minister") === "Western Australia's Environment Minister", 'West Australia is rewritten to Western Australia');
check(quotedFigureAsFact('The approved venture will dredge the seabed over a 15-year period.', 'Kununurra angler Brad Pasfield remains opposed. Brad Pasfield said "15 years is a very long time."'), 'a quoted figure told as a settled fact fails');
check(!quotedFigureAsFact('Brad Pasfield said 15 years is a long time for the Cambridge Gulf.', 'Kununurra angler Brad Pasfield remains opposed. Brad Pasfield said "15 years is a very long time."'), 'a quoted figure named to its speaker passes');
check(choosePicture(CATALOG, 'politics.webp', { topic: 'politics', sad: false, usedToday: new Set(), usedRecently: new Set(), storyText: 'A calm harbour note about trade.', exists: () => true }).file === 'spare.webp', 'a picture whose theme is absent gives way to a picture whose theme is in the story');
check(choosePicture(CATALOG, 'politics.webp', { topic: 'politics', sad: false, usedToday: new Set(), usedRecently: new Set(), storyText: 'A harbour note with no picture theme.', exists: () => true }).file === 'politics.webp', 'a picture whose theme is absent stays if no better picture fits');
check(!fitsTopic({ title: 'Molly Picklum claims surfing crown', body: 'She won at Pipeline.', topics: ['politics'] }, 'politics'), 'a sport story is not treated as politics');
check(fitsTopic({ title: 'Canberra minister sets a housing plan', body: 'The government named 12 homes.', topics: ['politics', 'insurance'] }, 'politics'), 'a politics story on a shared feed still fits');

await withRoot(async root => {
  const script = [fitReply(), pickReply(), shortReply(), { claims: [] }];
  for (const id of TOPICS) script.push({ paragraphs: [{ text: 'Canberra will finish 999 homes.' }] }, { paragraphs: [{ text: 'Canberra will finish 999 homes.' }] });
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  const result = await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 4, 'a failed long read still saves the story');
  check(saved.stories.every(s => !s.long), 'a story is saved without long when the long read fails');
  check(saved.complete === false && saved.missing.some(item => item.endsWith('.long')), 'a day missing a long read is not marked complete');
});

{
  const day = {
    stories: [{ id: 'markets', title: 'Canberra housing plan names 12 homes', summary: 'A minister in Canberra says 12 homes will be finished this year.', why: 'Renters in Canberra wait on the 12 homes.', art: { file: 'markets.webp' }, source: 'ABC News Australia', link: LINKS.markets, lead: true }]
  };
  check(checkDay(day, { catalog: CATALOG, files: new Set(CATALOG.map(p => p.file)) }).length === 0, 'a short story with no long read and no lenses still passes');
}

await withRoot(async root => {
  const quota = new Error('Gemini free limit is used up.');
  quota.quota = true;
  const result = await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, quota]);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 4 && saved.stories.every(s => s.title && !s.long), 'a free-limit stop still saves the finished short stories');
  check(result.status === 'partial' && saved.complete === false, 'a free-limit stop finishes with the day marked incomplete');
  check(saved.missing_why === 'Google said the daily limit is reached.', 'a free-limit stop saves the reason in missing_why');
});

await withRoot(async root => {
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const before = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const script = [];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  const result = await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.every((s, i) => s.title === before.stories[i].title), 'a later run does not rewrite a finished short story');
  check(result.status === 'saved' && saved.complete === true && saved.stories.every(s => s.long && s.frameworks), 'a later run fills only the missing long reads and lenses');

  let calls = 0;
  const counted = { generate: async () => { calls++; return { text: '', date: '', source: '', link: '' }; }, calls: () => calls };
  await run(root, [], { gemini: counted });
  const third = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(calls <= 1, 'a second start on a finished day writes no story, long read or lens again (' + calls + ' call)');
  check(JSON.stringify(third.stories) === JSON.stringify(saved.stories), 'a second start on a finished day leaves the stories as they are');
});

await withRoot(async root => {
  const picks = {
    stories: [
      { id: 'markets', link: LINKS.markets, event: 'event-markets', people: 'renters', impact: 'homes', rank: 3 },
      { id: 'politics', link: LINKS.politics, event: 'event-politics', people: 'renters', impact: 'homes', rank: 2 },
      { id: 'tech', link: LINKS.tech, event: 'event-tech', people: 'renters', impact: 'homes', rank: 4 },
      { id: 'insurance', link: LINKS.insurance, event: 'event-insurance', people: 'renters', impact: 'homes', rank: 1 }
    ]
  };
  await run(root, [fitReply(), picks, shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const before = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const script = [];
  for (const id of ['insurance', 'politics', 'markets', 'tech']) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of ['insurance', 'politics', 'markets', 'tech']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(before.stories[0].id === 'insurance' && saved.stories[0].id === 'insurance' && saved.stories[0].lead === true, 'a later run keeps the saved lead');
  check(saved.stories.map(s => s.title).join('|') === before.stories.map(s => s.title).join('|'), 'a later run keeps the saved story order');
});

await withRoot(async root => {
  const reply = shortReply();
  reply.stories.forEach(row => { row.id = row.id[0].toUpperCase() + row.id.slice(1); });
  await run(root, [fitReply(), pickReply(), reply, { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 4 && saved.stories.every(story => story.title), 'a short draft with capitalised topic ids still saves');
});

await withRoot(async root => {
  const reply = shortReply().stories.map(({ id, ...rest }) => rest);
  await run(root, [fitReply(), pickReply(), reply, { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 4 && saved.stories.map(story => story.id).join(',') === TOPICS.join(','), 'a short draft returned as a bare list still saves in topic order');
});

await withRoot(async root => {
  const script = [fitReply(), pickReply(), shortReply(), { claims: [{ paragraph: 'summary', problem: '999 is not in the source' }] }];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  const result = await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 4, 'an unlabelled fact claim does not block the other stories');
  check(result.status === 'saved' || result.status === 'partial', 'an unlabelled fact claim still leaves a day file');
});

await withRoot(async root => {
  const broken = { stories: [{ id: 'markets', title: 'Broken', summary: 'Broken', why: '', picture: 'markets.webp' }, ...shortReply(['politics', 'tech', 'insurance']).stories] };
  const script = [fitReply(), pickReply(), broken, { stories: [{ id: 'markets', title: 'Broken', summary: 'Broken', why: '', picture: 'markets.webp' }] }, { stories: [{ id: 'markets', title: 'Broken', summary: 'Broken', why: '', picture: 'markets.webp' }] }, { claims: [] }];
  for (const id of ['politics', 'tech', 'insurance']) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  const result = await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.length === 3 && !saved.stories.some(s => s.id === 'markets'), 'one bad story out of four still saves the other three');
  check(saved.stories.every(s => s.title && s.summary && s.why), 'the three saved stories keep their short parts');
});

await withRoot(async root => {
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const bad = lensReply('markets');
  bad.spotlight = { ...bad.spotlight, fits: '' };
  const script = [];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  script.push(bad, bad, lensReply('markets'), lensReply('markets'), { claims: [] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const markets = saved.stories.find(story => story.id === 'markets');
  check(Boolean(markets?.spotlight?.fits) && Boolean(markets?.frameworks?.prism), 'a lens reply with no spotlight fit is asked again and can then save');
});

await withRoot(async root => {
  const longArticle = ARTICLE + ' ' + Array.from({ length: 40 }, () => 'The Canberra housing plan still names 12 homes and the minister said builders had already signed the first contracts.').join(' ');
  const pages = Object.fromEntries(Object.values(LINKS).map(link => [link, { status: 200, body: articleHtml(longArticle) }]));
  const shortLong = { paragraphs: [{ heading: 'Canberra', text: 'The minister in Canberra said 12 homes would be finished this year after builders signed the first contracts.' }] };
  const fullLong = { paragraphs: [{ heading: 'Canberra', text: ('The minister in Canberra said on Tuesday that 12 homes would be finished this year. ' + 'Builders had already signed the first contracts, and renters in Canberra were still waiting for a clearer timetable. ').repeat(12) }] };
  const script = [fitReply(), pickReply(), shortReply(), { claims: [] }];
  for (const id of TOPICS) script.push(shortLong, shortLong, fullLong, { claims: [] });
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await run(root, script, { fetch: { pages } });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.every(story => story.long && story.long.words >= 300), 'a short long read is rewritten when the sources can fill 300 words');
});

await withRoot(async root => {
  const replies = JSON.parse(await readFile(new URL('./samples/daily-news/replies.json', import.meta.url), 'utf8'));
  const bushfire = await readFile(new URL('./samples/daily-news/bushfire.html', import.meta.url), 'utf8');
  const sandMine = await readFile(new URL('./samples/daily-news/sand-mine.html', import.meta.url), 'utf8');
  const SAND = 'https://www.abc.net.au/news/2026-12-22/sand-mine/9';
  const FIRE = 'https://www.abc.net.au/news/2026-12-22/bushfire/8';
  check(!fitsTopic({ title: 'Bushfire closes the highway', body: 'A bushfire burned beside the highway near Hobart.', topics: ['politics', 'insurance'] }, 'insurance'), 'a bushfire story is not treated as insurance');
  const fetchImpl = async url => {
    const href = String(url);
    if (href === FIRE) return { ok: true, status: 200, text: async () => bushfire };
    if (href === SAND) return { ok: true, status: 200, text: async () => sandMine };
    if (href.includes('rba.gov.au') || href.includes('abs.gov.au')) return { ok: true, status: 200, text: async () => '<html><body><p>No dated meeting is listed.</p></body></html>' };
    if (href.startsWith('https://www.abc.net.au/news/')) return { ok: true, status: 200, text: async () => articleHtml() };
    if (href.endsWith('/markets')) return { ok: true, status: 200, text: async () => rss([{ title: 'Sand mine opens near Newcastle', link: SAND, body: 'A sand mine opened near Newcastle after a council visit.', date: 'Tue, 22 Dec 2026 01:00:00 GMT' }]) };
    if (href.endsWith('/insurance')) return { ok: true, status: 200, text: async () => rss([{ title: 'Bushfire closes the highway', link: FIRE, body: 'A bushfire burned beside the highway near Hobart.', date: 'Tue, 22 Dec 2026 02:00:00 GMT' }]) };
    const topic = TOPICS.find(id => href.endsWith('/' + id));
    const items = topic ? feedItems().filter(it => it.link === LINKS[topic]) : feedItems();
    return { ok: true, status: 200, text: async () => rss(items) };
  };
  const script = [replies.fitNone, pickReply(['politics', 'tech']), shortReply(['politics', 'tech']), { claims: [] }];
  for (const id of ['politics', 'tech']) script.push(longDraft(), longDraft(), { claims: [] });
  for (const id of ['politics', 'tech']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await runDailyNews({ root, now: NOW, dateISO: DATE, log: quiet, fetchImpl, gemini: mockGemini(script), feeds, catalog: CATALOG, skipMarkets: true, imageKey: '' });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.stories.some(story => story.link === FIRE || story.id === 'insurance'), 'the bushfire story is refused for insurance');
  check(!saved.stories.some(story => story.link === SAND || story.id === 'markets'), 'the sand mine story is refused for markets');
});

await withRoot(async root => {
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const weak = lensReply('markets');
  weak.frameworks.spectrum.summary = 'Too short';
  weak.frameworks.spectrum.positions['Far left'] = 'short';
  const stillWeak = { frameworks: { spectrum: weak.frameworks.spectrum }, spotlight: weak.spotlight };
  const script = [];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  script.push(weak, weak, stillWeak, stillWeak, { claims: [] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const markets = saved.stories.find(story => story.id === 'markets');
  check(Boolean(markets?.frameworks?.prism?.summary) && markets.frameworks.prism.summary !== LENS_QUIET, 'a good lens is kept when another lens fails');
  check(markets?.frameworks && !markets.frameworks.spectrum && saved.missing.includes('markets.lenses'), 'a lens that still fails is left out, never shown as filler, and counts as missing');
});

await withRoot(async root => {
  const replies = JSON.parse(await readFile(new URL('./samples/daily-news/replies.json', import.meta.url), 'utf8'));
  const workflow = await readFile(new URL('../.github/workflows/daily-news.yml', import.meta.url), 'utf8');
  check(!/^\s*push:/m.test(workflow) && /workflow_dispatch:/.test(workflow) && /cron: '17 19 \* \* \*'/.test(workflow) && /cron: '17 21 \* \* \*'/.test(workflow), 'the workflow keeps the morning times and the manual button, and has no push trigger');
  let calls = 0;
  const gemini = createGemini({
    apiKey: 'test-key', log: quiet, retryDelayMs: 0,
    fetchImpl: async () => {
      calls++;
      return { ok: false, status: 429, text: async () => JSON.stringify(replies.quota) };
    }
  });
  let stopped = '';
  try { await gemini.generate('pick', { type: 'object' }); }
  catch (e) { stopped = String(e.message || e); }
  check(stopped.includes('free limit is used up') && calls === 2, 'a daily limit on every model stops only after the last model');
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.missing_why === 'Google said the daily limit is reached.', 'a daily-limit stop saves the reason in missing_why');
});

await withRoot(async root => {
  await run(root, dayScript());
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.date === formatDate(DATE) && saved.date === 'Tuesday 22 December', 'the saved day date is written in words');
  check(!/\d{4}-\d{2}-\d{2}/.test(saved.date), 'the day date is never written as 2026-12-24');
});

await withRoot(async root => {
  const seen = [];
  const gemini = createGemini({
    apiKey: 'test-key', log: quiet, retryDelayMs: 0,
    fetchImpl: async url => {
      seen.push(String(url));
      if (String(url).includes('gemini-3.8-flash')) {
        return { ok: false, status: 429, text: async () => JSON.stringify({ error: { code: 429, message: 'quota', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }) };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ ok: true }) }] } }] }) };
    }
  });
  const first = await gemini.generate('pick', { type: 'object' });
  const second = await gemini.generate('pick again', { type: 'object' });
  check(first.ok === true && second.ok === true, 'a daily limit on one model still lets the next model answer');
  check(seen.filter(url => url.includes('gemini-3.8-flash')).length === 1, 'a model that hit its daily limit is not called again in this run');
  check(seen.filter(url => url.includes('gemini-3.5-flash-lite')).length === 2, 'later calls stay on the backup model');
});

await withRoot(async root => {
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const weak = lensReply('markets');
  weak.frameworks.spectrum.summary = 'Too short';
  const rewritten = lensReply('markets');
  const script = [];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  script.push(weak, rewritten, rewritten, { claims: [{ paragraph: 'Spectrum / Far left: Canberra will finish 999 homes.', problem: '999 is not in the source.' }] });
  for (const id of ['politics', 'tech', 'insurance']) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const markets = saved.stories.find(story => story.id === 'markets');
  check(markets?.frameworks && !markets.frameworks.spectrum && saved.missing.includes('markets.lenses'), 'a rewritten lens flagged by the fact check is left out and counts as missing');
  check(Boolean(markets?.frameworks?.prism?.summary) && markets.frameworks.prism.summary !== LENS_QUIET, 'a lens the fact check did not flag is kept');
});

await withRoot(async root => {
  const result = await run(root, [{ not: 'a topic reply' }, { still: 'unreadable' }, pickReply(), shortReply(), { claims: [] }]);
  let exists = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { exists = false; }
  check(!exists && result.status !== 'saved', 'two unreadable topic replies save no new stories');
});

await withRoot(async root => {
  const script = dayScript();
  script[script.length - 1] = { text: 'A vote is due on Thursday 24 December.', date: '2026-12-24', source: 'ABC News Australia', link: LINKS.markets };
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.watch?.date === '2026-12-24', 'Coming up keeps watch.date as 2026-12-24 for the page');
  check(/Thursday 24 December/.test(saved.watch?.text || '') && !/2026-12-24/.test(saved.watch?.text || ''), 'readers see the Coming up date in words');
});

await withRoot(async root => {
  const script = dayScript();
  script[script.length - 1] = { text: 'A vote is due soon.', date: 'not a date', source: 'ABC News Australia', link: LINKS.markets };
  await run(root, script);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.watch, 'an unreadable Coming up date leaves the watch line out');
});

const REPO_ART = new URL('../data/daily/art/', import.meta.url);
const COMIC_SHEET = new URL('../data/daily/comic-reference/characters.webp', import.meta.url);
const LOOK_OK = { ok: true, lettering: false, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: '', alt: 'A wide engraving of houses on a seesaw.' };
const COMIC_OK = {
  title: 'The small print',
  story: 'markets',
  panels: [
    { who: 'Gaffer', says: 'The plan is twelve homes. Simple.', scene: 'Medium shot of the kitchen table. The Gaffer, the woman and the greyhound sit together. Gaffer looks sure. Morning light from the window.' },
    { who: 'Woman', says: 'Simple is the word they used for the timetable.', scene: 'Same kitchen table and light. The woman turns a blank sheet toward the Gaffer, one eyebrow raised. The greyhound watches.' },
    { who: 'Greyhound', says: 'The keys are still on the hook.', scene: 'Same kitchen table. The greyhound sits calm and looks at the Gaffer. The woman waits. The keys hang by the door.' }
  ]
};
const COMIC_FIVE = { scripts: [COMIC_OK, COMIC_OK, COMIC_OK, COMIC_OK, COMIC_OK] };
const SCORE_OK = { scores: [8, 7, 7, 6, 6].map(n => ({ funny: n, clear: n, kind: n })) };
const SCORE_LOW = { scores: Array.from({ length: 5 }, () => ({ funny: 4, clear: 4, kind: 4 })) };

function comicWithTitle(title, lastLine = COMIC_OK.panels[2].says) {
  return {
    title,
    story: 'markets',
    panels: COMIC_OK.panels.map((panel, i) => ({ ...panel, says: i === 2 ? lastLine : panel.says }))
  };
}

function longComic(title) {
  const comic = comicWithTitle(title);
  comic.panels[0] = { ...comic.panels[0], says: 'This spoken line is clearly more than one word longer than the fourteen word limit allows.' };
  return comic;
}

function pictureWriter(extra = {}) {
  let comicChecks = 0;
  let comicWrites = 0;
  const prompts = [];
  return {
    generate: async prompt => {
      const text = String(prompt || '');
      prompts.push(text);
      if (/Picture check/.test(text)) return extra.look || LOOK_OK;
      if (/Pick the lightest/.test(text)) return { id: extra.light || 'markets' };
      if (/Write five different three-panel comics/.test(text)) {
        comicWrites++;
        if (typeof extra.scripts === 'function') return extra.scripts(comicWrites, text);
        return extra.scripts || COMIC_FIVE;
      }
      if (/Score each comic script/.test(text)) {
        comicChecks++;
        if (typeof extra.check === 'function') return extra.check(comicChecks, text);
        if (extra.checkFail) return SCORE_LOW;
        return extra.check || SCORE_OK;
      }
      throw new Error('unexpected picture writing prompt');
    },
    comicChecks: () => comicChecks,
    comicWrites: () => comicWrites,
    prompts: () => prompts
  };
}

async function withPictureRoot(fn) {
  return withRoot(async root => {
    await mkdir(join(root, 'data/daily/comic-reference'), { recursive: true });
    for (const picture of CATALOG) {
      await copyFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART), join(root, 'data/daily/art', picture.file));
    }
    await copyFile(COMIC_SHEET, join(root, 'data/daily/comic-reference/characters.webp'));
    return fn(root);
  });
}

async function savedDay(root, readings = {}) {
  await run(root, dayScript(TOPICS, readings));
  return JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
}

check(IMAGE_MODEL === 'gemini-3.1-flash-image', 'the picture model name is kept in one constant');
check(MAX_PICTURES_PER_DAY === 10, 'the daily picture cap is 10');

check(COMIC_ON === true, 'the daily comic is switched on');

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter();
  const draws = [];
  await run(root, [], {
    picturesOnly: true, comic: false, gemini: writer, imageKey: 'test-image',
    drawImage: async req => { draws.push(req.prompt); return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART)); }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.comic, 'with the comic off, no comic is saved');
  check(!writer.prompts().some(prompt => /comic|Pick the lightest/i.test(prompt.replace(/wrongCharacter[^\n]*/g, ''))), 'with the comic off, no comic script is asked for');
  check(draws.length === saved.stories.length && draws.every(prompt => !/comic panel/.test(prompt)), 'with the comic off, no comic panel is drawn');
  check(saved.stories.every(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'with the comic off, stories still get their drawings');
});

await withPictureRoot(async root => {
  const before = await savedDay(root);
  const artBefore = before.stories.map(story => story.art.file).join('|');
  await run(root, [], { picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: '' });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.map(story => story.art.file).join('|') === artBefore, 'a missing picture key leaves the saved engravings');
  check(!saved.comic, 'a missing picture key draws no comic');
  let counted = false;
  try { await readFile(join(root, 'data/daily/pictures.json')); counted = true; } catch {}
  check(!counted, 'a missing picture key does not start the picture count');
});

await withPictureRoot(async root => {
  await savedDay(root);
  await writeFile(join(root, 'data/daily/pictures.json'), JSON.stringify({ dateISO: DATE, count: 10 }, null, 2));
  let draws = 0;
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    drawImage: async () => { draws++; return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART)); }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(draws === 0, 'the limit of 10 pictures stops further drawing');
  check(saved.stories.every(story => !/\/\d{4}-\d{2}-\d{2}-/.test(story.art.file)), 'the picture limit leaves the saved engravings');
});

await withPictureRoot(async root => {
  await savedDay(root);
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    drawImage: async () => { throw new Error('picture failed'); }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.every(story => CATALOG.some(picture => story.art.file.endsWith(picture.file))), 'a failed picture keeps the saved engraving');
  check(!saved.comic, 'a failed picture leaves the comic out');
});

await withPictureRoot(async root => {
  const day = await savedDay(root);
  const insurance = day.stories.find(story => story.id === 'insurance');
  insurance.title = 'Canberra renters wait after homes were lost';
  insurance.summary = 'Renters in Canberra lost their homes this year.';
  insurance.why = 'People who lost their homes in Canberra are still waiting.';
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(day, null, 2));
  const drawn = [];
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    drawImage: async req => {
      drawn.push(req.prompt);
      return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
    }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const sadStory = saved.stories.find(story => story.id === 'insurance');
  check(sadStory && !sadStory.art.file.endsWith(DATE + '-insurance.webp'), 'a sad story keeps a calm saved engraving');
  check(saved.stories.filter(story => story.id !== 'insurance').every(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'stories that are not sad get a drawn picture');
  check(drawn.every(prompt => !/lost their homes/i.test(prompt)), 'a sad story is not sent to the picture model');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter({ checkFail: true });
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: writer, imageKey: 'test-image',
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.comic, 'a comic that fails its check is left out');
  check(writer.comicChecks() === 2 && writer.comicWrites() === 2, 'none funny asks once for five new scripts and scores them again');
  check(writer.prompts().some(prompt => /below 6/.test(prompt) && /Write five new scripts/.test(prompt)), 'the second comic ask says why the first scripts failed');
  check(saved.stories.every(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'story pictures still save when the comic is left out');
});

await withPictureRoot(async root => {
  await savedDay(root);
  let draws = 0;
  const drawImage = async () => {
    draws++;
    return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
  };
  await run(root, [], { picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image', drawImage });
  const first = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const firstDraws = draws;
  await run(root, [], { picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image', drawImage });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(first.stories.every(story => story.art.file.endsWith('.webp') && story.art.width === 900 && story.art.height === 507), 'drawn story pictures are 900 by 507');
  check(first.comic?.panels?.length === 3 && first.comic.panels.every(panel => panel.says && panel.who), 'a passing comic is saved in the day file');
  check(draws === firstDraws, 'a later run draws only the missing pictures');
  check(saved.comic?.title === first.comic.title, 'a later run keeps the saved comic');
  const count = JSON.parse(await readFile(join(root, 'data/daily/pictures.json'), 'utf8'));
  check(count.count === firstDraws && count.count <= 10, 'the picture count is saved before each call');
  let comicBytes = 0;
  try { comicBytes = (await readFile(join(root, 'data/daily/art', DATE + '-comic-1.webp'))).length; } catch {}
  check(comicBytes > 0, 'comic panels are saved beside the story pictures');
});

{
  const workflow = await readFile(new URL('../.github/workflows/daily-news.yml', import.meta.url), 'utf8');
  check(/pictures_only:/.test(workflow) && /grok\/daily-pictures/.test(workflow), 'the manual button can run pictures only on grok/daily-pictures');
  check(!/^\s*push:/m.test(workflow), 'the picture workflow still has no push trigger');
}

await withPictureRoot(async root => {
  await savedDay(root);
  let looks = 0;
  const keys = [];
  const models = [];
  const imageBytes = await readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
  const fetchImpl = async (url, init) => {
    const href = String(url);
    if (href.includes('flash-lite') && /Picture check/.test(String(init?.body || ''))) {
      looks++;
      keys.push(init.headers['x-goog-api-key']);
      models.push(href);
      if (looks <= 2) return { ok: false, status: 500, text: async () => 'check failed' };
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(LOOK_OK) }] } }] }) };
    }
    if (href.includes('gemini-3.1-flash-image')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/webp', data: imageBytes.toString('base64') } }] } }] }) };
    }
    return mockFetch()(url);
  };
  const writerFetch = async (url, init) => {
    const href = String(url);
    const body = String(init?.body || '');
    if (href.includes('flash-lite') && /Picture check/.test(body)) return fetchImpl(url, init);
    if (href.includes('gemini-3.1-flash-image')) return fetchImpl(url, init);
    const reply = /Pick the lightest/.test(body) ? { id: 'markets' }
      : /Write five different three-panel comics/.test(body) ? COMIC_FIVE
      : /Score each comic script/.test(body) ? SCORE_OK
      : null;
    if (reply) return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) };
    return mockFetch()(url);
  };
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: writerFetch,
    feeds, catalog: CATALOG, skipMarkets: true,
    picturesOnly: true, comic: true, imageKey: 'paid-image', apiKey: 'free-key', retryDelayMs: 0
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(looks >= 3 && keys.every(key => key === 'paid-image') && models.every(url => url.includes('gemini-3.5-flash-lite')), 'a picture check uses the paid key and Flash-Lite, and retries a failed check');
  check(saved.stories.some(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'a picture is published after a check answers on a retry');
});

await withPictureRoot(async root => {
  await savedDay(root);
  let draws = 0;
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: pictureWriter(), feeds, catalog: CATALOG, skipMarkets: true,
    picturesOnly: true, comic: true, imageKey: 'paid-image', apiKey: 'free-key',
    look: async () => { throw new Error('check never answered'); },
    drawImage: async () => { draws++; return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART)); }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(draws === 1, 'drawing stops for the run when no picture check answers');
  check(saved.stories.every(story => CATALOG.some(picture => story.art.file.endsWith(picture.file))), 'a picture with no answering check is not published');
});

await withPictureRoot(async root => {
  await savedDay(root);
  let imageCalls = 0;
  const imageBytes = await readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
  const fetchImpl = async (url, init) => {
    const href = String(url);
    if (href.includes('gemini-3.1-flash-image')) {
      imageCalls++;
      if (imageCalls === 1) return { ok: false, status: 429, text: async () => '{}' };
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/webp', data: imageBytes.toString('base64') } }] } }] }) };
    }
    if (href.includes('flash-lite')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(LOOK_OK) }] } }] }) };
    }
    return mockFetch()(url);
  };
  const writerFetch = async (url, init) => {
    const href = String(url);
    const body = String(init?.body || '');
    if (href.includes('gemini-3.1-flash-image') || href.includes('flash-lite')) return fetchImpl(url, init);
    const reply = /Pick the lightest/.test(body) ? { id: 'markets' }
      : /Write five different three-panel comics/.test(body) ? COMIC_FIVE
      : /Score each comic script/.test(body) ? SCORE_OK
      : /Picture check/.test(body) ? LOOK_OK
      : null;
    if (reply) return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) };
    return mockFetch()(url);
  };
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: writerFetch,
    feeds, catalog: CATALOG, skipMarkets: true,
    picturesOnly: true, comic: true, imageKey: 'paid-image', apiKey: 'free-key', retryDelayMs: 0
  });
  const count = JSON.parse(await readFile(join(root, 'data/daily/pictures.json'), 'utf8'));
  check(imageCalls > count.count && count.count <= 10, 'a 429 picture call gives the daily count back');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const looks = [];
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    look: async ({ prompt, images }) => { looks.push({ prompt, n: images.length }); return LOOK_OK; },
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const comicLooks = looks.filter(row => /comic panel/.test(row.prompt));
  check(comicLooks.some(row => row.n === 2 && /character sheet/.test(row.prompt) && /panel 1/.test(row.prompt)), 'the comic checker gets the character sheet with panel 1');
  check(comicLooks.some(row => row.n === 3 && /panel 2/.test(row.prompt) && /panel 1/.test(row.prompt)), 'the comic checker gets panel 1 with panels 2 and 3');
  check(comicLooks.every(row => /edges and margins/.test(row.prompt) && /seenText/.test(row.prompt)), 'the picture check looks at the edges and copies out any text');
  check(comicLooks.some(row => /panel 2/.test(row.prompt) && /new angle or a new expression is not wrongCharacter/.test(row.prompt)), 'panels 2 and 3 fail wrongCharacter only when a face, clothes or the dog clearly differ');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const draws = [];
  const writer = pictureWriter();
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: writer, imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async req => {
      draws.push(req);
      return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
    }
  });
  const comicDraws = draws.filter(req => /ink and wash/.test(req.prompt));
  check(comicDraws.length >= 3, 'the comic panels are drawn');
  check(comicDraws.every(req => !/Panel \d of 3/.test(req.prompt) && !/The small print/.test(req.prompt) && !/twelve homes/.test(req.prompt)), 'the comic drawing prompt leaves out the panel number, the title and the spoken line');
  check(comicDraws.every(req => /What is seen:/.test(req.prompt)), 'the comic drawing prompt describes only what is seen');
  check(comicDraws.slice(1).every(req => req.images.length === 2 && /same place, the same moment, and the same light/.test(req.prompt)), 'panels 2 and 3 use panel 1 as the reference for the room and the light');
  check(writer.prompts().some(prompt => /Write five different three-panel comics/.test(prompt)), 'the comic writer asks for five scripts in one call');
  check(writer.prompts().some(prompt => /Score each comic script/.test(prompt) && /funny, clear and kind/.test(prompt)), 'a second call scores each script from 1 to 10 for funny, clear and kind');
});

await withPictureRoot(async root => {
  await savedDay(root);
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    look: async () => ({ ok: true, lettering: false, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: 'Panel 1 of 3', alt: 'A panel with words in the margin.' }),
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.comic, 'any copied text means the picture check fails');
  check(saved.stories.every(story => CATALOG.some(picture => story.art.file.endsWith(picture.file))), 'a story picture with copied text is not published');
});

await withPictureRoot(async root => {
  const day = await savedDay(root);
  const notes = [];
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: { log() {}, error(line) { notes.push(String(line)); } },
    fetchImpl: mockFetch(), gemini: pictureWriter(), feeds, catalog: CATALOG, skipMarkets: true,
    picturesOnly: true, comic: true, imageKey: 'test-image',
    look: async () => ({ ok: false, lettering: true, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: 'Score', alt: 'A picture with a word.' }),
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  check(notes.some(line => /picture failed its check twice/.test(line) && /lettering/.test(line)), 'a story picture that fails its check twice logs the story and the reason');
  check(day.stories.length === 4, 'the failed picture check still leaves the saved stories');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter({
    scripts: { scripts: [comicWithTitle('Kept one'), longComic('Too long'), comicWithTitle('Kept two'), comicWithTitle('Kept three'), comicWithTitle('Kept four')] },
    check: (_n, text) => {
      const count = (text.match(/"title"/g) || []).length;
      return { scores: Array.from({ length: count }, (_, i) => ({ funny: /Too long/.test(text) && i === 1 ? 10 : i === 0 ? 9 : 7, clear: 8, kind: 8 })) };
    }
  });
  await run(root, [], {
    picturesOnly: true, gemini: writer, imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(writer.comicWrites() === 1, 'one script over the word limit does not ask for five new scripts when two or more pass');
  check(saved.comic?.title === 'Kept one', 'the comic uses a script that passed even when another script failed the local checks');
  check(!writer.prompts().some(prompt => /Score each comic script/.test(prompt) && /Too long/.test(prompt)), 'a script that failed the local checks is not sent to the scorer');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter({
    scripts: (n, text) => n === 1
      ? { scripts: [comicWithTitle('Only one'), longComic('Long A'), longComic('Long B'), longComic('Long C'), longComic('Long D')] }
      : { scripts: [comicWithTitle('Second try'), comicWithTitle('Second two'), comicWithTitle('Second three'), comicWithTitle('Second four'), comicWithTitle('Second five')] }
  });
  await run(root, [], {
    picturesOnly: true, gemini: writer, imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(writer.comicWrites() === 2, 'fewer than two passing scripts asks once more for five scripts');
  check(writer.prompts().some(prompt => /over 14 words/.test(prompt) && /Long A/.test(prompt)), 'the second comic ask names what failed');
  check(Boolean(saved.comic), 'a comic is saved after the second set of scripts passes');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter({
    scripts: { scripts: [
      comicWithTitle('High but unkind'),
      comicWithTitle('Clear and kind'),
      comicWithTitle('Just enough'),
      comicWithTitle('Also enough'),
      comicWithTitle('Last enough')
    ] },
    check: {
      scores: [
        { funny: 10, clear: 10, kind: 5 },
        { funny: 8, clear: 8, kind: 8 },
        { funny: 7, clear: 7, kind: 7 },
        { funny: 6, clear: 6, kind: 6 },
        { funny: 6, clear: 6, kind: 6 }
      ]
    }
  });
  await run(root, [], {
    picturesOnly: true, gemini: writer, imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.comic?.title === 'Clear and kind', 'the comic chooses the highest total with at least 6 for funny, clear and kind');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const writer = pictureWriter({
    check: n => n === 1 ? SCORE_LOW : { scores: [
      { funny: 6, clear: 6, kind: 6 },
      { funny: 9, clear: 8, kind: 8 },
      { funny: 7, clear: 7, kind: 7 },
      { funny: 6, clear: 6, kind: 6 },
      { funny: 6, clear: 6, kind: 6 }
    ] },
    scripts: n => n === 1 ? COMIC_FIVE : { scripts: [
      comicWithTitle('Retry low'),
      comicWithTitle('Retry best'),
      comicWithTitle('Retry mid'),
      comicWithTitle('Retry four'),
      comicWithTitle('Retry five')
    ] }
  });
  await run(root, [], {
    picturesOnly: true, gemini: writer, imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(writer.comicWrites() === 2 && writer.comicChecks() === 2, 'a first score with none funny asks once for five new scripts and scores again');
  check(saved.comic?.title === 'Retry best', 'the second score can still choose a comic');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const answers = ['none', 'no text', 'N/A', 'no visible text', 'scribbled lines that only suggest print'];
  let turn = 0;
  await run(root, [], {
    picturesOnly: true, gemini: pictureWriter(), imageKey: 'test-image',
    look: async () => ({ ok: false, lettering: true, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: answers[turn++ % answers.length], alt: 'A wide engraving with no readable words.' }),
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories.every(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'seenText answers such as none, no text, N/A, no visible text and scribbled print are treated as empty');
  check(saved.comic?.panels?.length === 3, 'a comic still saves when the checker answers that there is no visible text');
});

await withPictureRoot(async root => {
  await savedDay(root);
  const notes = [];
  const looks = [];
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: { log() {}, error(line) { notes.push(String(line)); } },
    fetchImpl: mockFetch(), gemini: pictureWriter(), feeds, catalog: CATALOG, skipMarkets: true,
    picturesOnly: true, imageKey: 'test-image',
    look: async ({ prompt }) => {
      looks.push(prompt);
      if (/comic panel/.test(prompt)) return { ok: false, lettering: true, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: 'Panel 1 of 3', alt: 'A panel with words.' };
      return LOOK_OK;
    },
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(!saved.comic, 'a comic panel that fails twice leaves the comic out');
  check(notes.some(line => /comic panel 1 picture failed its check twice/.test(line) && /lettering/.test(line)), 'a comic panel that fails its check twice logs the reason');
});

await withPictureRoot(async root => {
  const day = await savedDay(root);
  const older = '2026-12-21';
  day.dateISO = older;
  await writeFile(join(root, 'data/daily', older + '.json'), JSON.stringify(day, null, 2));
  await rm(join(root, 'data/daily', DATE + '.json'));
  await run(root, [], {
    picturesOnly: true, comic: true, gemini: pictureWriter(), imageKey: 'test-image',
    drawImage: async () => readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART))
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', older + '.json'), 'utf8'));
  let todayExists = true;
  try { await readFile(join(root, 'data/daily', DATE + '.json')); } catch { todayExists = false; }
  check(!todayExists && saved.stories.every(story => story.art.file.endsWith(older + '-' + story.id + '.webp')), 'a pictures-only run uses the newest saved day and saves pictures under that date');
});

await withRoot(async root => {
  const result = await run(root, dayScript());
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const positions = Object.values(saved.stories[0].frameworks.spectrum.positions).map(text => wordCount(Array.isArray(text) ? text.join(' ') : text));
  check(result.status === 'saved' && positions.every(n => n >= 60 && n <= 90), 'saved lens positions stay between 60 and 90 words');
  check(Boolean(saved.stories[0].frameworks.spectrum.misses), 'a saved lens keeps its misses line');
});

await withRoot(async root => {
  await run(root, [fitReply(), pickReply(), shortReply(), { claims: [] }, Object.assign(new Error('Gemini free limit is used up.'), { quota: true })]);
  const script = [];
  for (const id of TOPICS) script.push(longDraft(), longDraft(), { claims: [] });
  let paidCalls = 0;
  const lensGemini = {
    generate: async prompt => {
      paidCalls++;
      if (/Check these lens readings/.test(String(prompt))) return { claims: [] };
      return lensReply('markets');
    },
    calls: () => paidCalls,
    tokens: () => ({ in: 10, out: 20, total: 30 })
  };
  await writeFile(join(root, 'data/daily/lens-calls.json'), JSON.stringify({ dateISO: DATE, count: 27 }, null, 2));
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: mockGemini(script.concat([{ text: '', date: '', source: '', link: '' }])),
    lensGemini, feeds, catalog: CATALOG, skipMarkets: true, imageKey: 'paid-key', apiKey: 'free-key'
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const count = JSON.parse(await readFile(join(root, 'data/daily/lens-calls.json'), 'utf8'));
  check(count.count === 30, 'the paid lens count is saved before each call and stops at 30');
  check(paidCalls === 3, 'a run at the paid limit makes only the calls that remain');
  check(saved.stories.some(story => story.frameworks) && saved.complete === false, 'a run that stops half way saves the lenses that passed');
  check(result.status === 'partial', 'a half-way lens stop leaves the day incomplete');
});

await withRoot(async root => {
  let freeLens = 0;
  const gemini = mockGemini(dayScript());
  const wrapped = {
    generate: async (prompt, schema) => {
      if (/Write lens readings|Check these lens readings/.test(String(prompt))) freeLens++;
      return gemini.generate(prompt, schema);
    },
    calls: () => gemini.calls(),
    prompts: () => gemini.prompts()
  };
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, fetchImpl: mockFetch(),
    gemini: wrapped, feeds, catalog: CATALOG, skipMarkets: true, imageKey: '', apiKey: 'free-key'
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  let counted = false;
  try { await readFile(join(root, 'data/daily/lens-calls.json')); counted = true; } catch {}
  check(saved.stories.every(story => story.frameworks?.prism), 'a missing paid key still writes the lenses on the free key');
  check(freeLens >= 8, 'a missing paid key writes four lenses in a call, twice a story');
  check(!counted, 'a missing paid key does not start the paid lens count');
});

await withRoot(async root => {
  const old = {
    dateISO: DATE,
    date: 'Tuesday 22 December',
    title: 'Canberra housing plan names 12 market homes',
    summary: 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
    reason: 'Renters in Canberra are still waiting on the 12 homes.',
    takeaway: 'Renters in Canberra are still waiting on the 12 homes.',
    source: 'ABC News Australia',
    link: LINKS.markets,
    topic: 'markets',
    complete: true,
    missing: [],
    stories: TOPICS.map((id, i) => {
      const fw = frameworks();
      for (const lens of FRAMEWORKS) {
        delete fw[lens.id].misses;
        for (const key of Object.keys(fw[lens.id].positions)) fw[lens.id].positions[key] = [words(30) + ' In Canberra the plan still names 12 homes.'];
      }
      return {
        id, topic: id, title: TITLES[id], summary: 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
        why: 'Renters in Canberra are still waiting on the 12 homes.',
        spotlight: { lens: 'spectrum', position: 'Centre', text: 'A Centre reading asks whether the 12 homes in Canberra are a compromise the evidence can support.', fits: 'a public housing choice' },
        frameworks: fw,
        art: { file: 'data/daily/art/' + id + '.webp', alt: 'A calm drawing for ' + id + '.', width: 900, height: 500 },
        source: 'ABC News Australia', link: LINKS[id], lead: i === 0,
        long: { paragraphs: [{ heading: 'Canberra', text: 'The minister in Canberra said 12 homes would be finished this year after builders signed the first contracts.' }], sources: [{ name: 'ABC News Australia', link: LINKS[id] }], words: 18 }
      };
    })
  };
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(old, null, 2));
  const result = await run(root, [{ text: '', date: '', source: '', link: '' }]);
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.stories[0].frameworks.spectrum.positions['Far left'], 'an old day file with shorter lenses still opens and keeps its lenses');
  check(result.status === 'saved' || result.status === 'partial', 'an old day file still saves on a later run');
});

await withRoot(async root => {
  await savedDay(root);
  const before = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  for (const story of before.stories) {
    delete story.frameworks;
    delete story.spotlight;
  }
  const tech = before.stories.find(story => story.id === 'tech');
  tech.long.paragraphs[0].text += ' Anthropic recently found the same fault.';
  before.complete = false;
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(before, null, 2));
  const techArticle = ARTICLE + ' Metr found a fault in the Canberra housing software.';
  const script = [longDraft(), longDraft(), { claims: [] }];
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, gemini: mockGemini(script), feeds, catalog: CATALOG, skipMarkets: true,
    fetchImpl: mockFetch({ pages: { [LINKS.tech]: { status: 200, body: articleHtml(techArticle) } } })
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const good = ['markets', 'politics', 'insurance'].map(id => saved.stories.find(story => story.id === id));
  const savedTech = saved.stories.find(story => story.id === 'tech');
  check(good.every(story => story?.frameworks?.prism && story?.frameworks?.spectrum), 'one failing old story still saves the good lenses on the other three');
  check(savedTech?.frameworks?.prism && savedTech?.frameworks?.spectrum, 'a long-read failure keeps the good lenses on that story');
  check(!JSON.stringify(savedTech?.long || {}).includes('Anthropic recently found the same fault.'), 'a long read that fails the fact check is not left published');
  check(!savedTech?.long || checkLong(savedTech.long, { summary: savedTech.summary, sourceText: techArticle }).length === 0, 'a rewritten long read still has to pass the same fact checks');
  check(checkLong({ paragraphs: [{ heading: 'The Canberra count', text: tech.long.paragraphs[0].text }], sources: tech.long.sources, words: wordCount(tech.long.paragraphs[0].text) }, { summary: tech.summary, sourceText: techArticle }).includes('long read names the wrong finder'), 'the finder fact check still fails the old tech long read');
});

await withRoot(async root => {
  await savedDay(root);
  const before = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  for (const story of before.stories) {
    delete story.frameworks;
    delete story.spotlight;
  }
  const tech = before.stories.find(story => story.id === 'tech');
  tech.long.paragraphs.push({ heading: 'The fault', text: 'Anthropic recently found the same fault in the Canberra housing software.' });
  tech.long.words = wordCount(tech.long.paragraphs.map(paragraph => paragraph.text).join(' '));
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(before, null, 2));
  const techArticle = ARTICLE + ' Metr found a fault in the Canberra housing software.';
  const badLong = longDraft('Anthropic recently found the same fault.');
  const script = [badLong, badLong];
  for (const id of TOPICS) script.push(...lensSteps(id));
  script.push({ text: '', date: '', source: '', link: '' });
  await runDailyNews({
    root, now: NOW, dateISO: DATE, log: quiet, gemini: mockGemini(script), feeds, catalog: CATALOG, skipMarkets: true,
    fetchImpl: mockFetch({ pages: { [LINKS.tech]: { status: 200, body: articleHtml(techArticle) } } })
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  const savedTech = saved.stories.find(story => story.id === 'tech');
  check(savedTech?.frameworks?.spectrum, 'a failed long-read rewrite still keeps that story and its new lenses');
  check(!JSON.stringify(saved).includes('Anthropic recently found the same fault.'), 'a paragraph that fails the fact check is not published');
  check(savedTech?.long?.paragraphs?.some(paragraph => paragraph.text.includes('12 homes')), 'a long-read paragraph that still passes is kept');
});

await withPictureRoot(async root => {
  const day = await savedDay(root);
  const markets = day.stories.find(story => story.id === 'markets');
  const politics = day.stories.find(story => story.id === 'politics');
  politics.title = markets.title;
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(day, null, 2));
  let draws = 0;
  await run(root, [{ text: '', date: '', source: '', link: '' }], {
    imageKey: 'test-image',
    look: async () => LOOK_OK,
    drawImage: async () => {
      draws++;
      return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
    }
  });
  check(draws > 0, 'the picture stage still runs after a failed save');
});

await withRoot(async root => {
  await savedDay(root);
  const day = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  for (const story of day.stories) {
    delete story.frameworks;
    delete story.spotlight;
  }
  const markets = day.stories.find(story => story.id === 'markets');
  day.stories.find(story => story.id === 'politics').title = markets.title;
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(day, null, 2));
  let paidCalls = 0;
  const notes = [];
  const lensGemini = {
    generate: async prompt => {
      paidCalls++;
      if (/Check these lens readings/.test(String(prompt))) return { claims: [] };
      return lensReply('markets');
    },
    calls: () => paidCalls,
    tokens: () => ({ in: 10, out: 20, total: 30 })
  };
  const result = await runDailyNews({
    root, now: NOW, dateISO: DATE, log: { log() {}, error(line) { notes.push(String(line)); } },
    fetchImpl: mockFetch(), gemini: mockGemini([{ text: '', date: '', source: '', link: '' }]),
    lensGemini, feeds, catalog: CATALOG, skipMarkets: true, imageKey: 'paid-key', apiKey: 'free-key'
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(paidCalls > 0, 'the paid lens run makes paid calls');
  check(saved.stories.every(story => !story.frameworks), 'paid calls that save nothing leave the day without lenses');
  check(result.status === 'lens-unsaved', 'paid calls with nothing saved finish red');
  check(notes.includes('Paid lens calls were made and no lens was saved.'), 'paid calls with nothing saved say why in one line');
});

{
  const workflow = await readFile(new URL('../.github/workflows/daily-news.yml', import.meta.url), 'utf8');
  const commitAt = workflow.indexOf('Commit today\'s files');
  const keyAt = workflow.indexOf('Stop if GEMINI_API_KEY is missing');
  const newsAt = workflow.indexOf('Write today\'s stories and market numbers');
  const commit = workflow.slice(commitAt, workflow.indexOf('Request a Pages build'));
  const news = workflow.slice(newsAt, workflow.indexOf('- name:', newsAt));
  check(keyAt >= 0 && newsAt > keyAt && commitAt > newsAt, 'the key check still runs before the news step and the commit');
  check(/id: key/.test(workflow.slice(keyAt, newsAt)) && /id: news/.test(news), 'the key check and the news step are named for the commit rule');
  check(/if: always\(\) && steps\.key\.outcome == 'success' && \(steps\.news\.outcome == 'success' \|\| steps\.news\.outcome == 'failure'\)/.test(commit), 'the commit step still runs when the news step fails');
  check(!/continue-on-error:\s*true/.test(news), 'a failed news step still leaves the run red');
  check(/git add data\/daily/.test(commit) && !/git add (?!data\/daily)/.test(commit), 'the commit step still saves only data/daily');
  check(/Refusing to commit on \$BRANCH/.test(commit) && /Refusing to save a test push onto main/.test(commit) && /Pictures only saves to grok\/daily-pictures, never to main/.test(commit) && /grok\/daily-pictures saves only from the manual button/.test(commit), 'the commit step keeps every branch rule');
  check(/steps\.key\.outcome == 'success'/.test(commit), 'a failed key check does not commit');
}

function runStarter(cwd, env, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['tools/run-daily-news.mjs'], {
      cwd, env, stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('the daily news command did not finish'));
    }, timeoutMs);
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { out += chunk; });
    child.on('error', err => { clearTimeout(timer); reject(err); });
    child.on('close', code => { clearTimeout(timer); resolve({ code, out }); });
  });
}

await withPictureRoot(async root => {
  await savedDay(root);
  const draws = [];
  await run(root, [], {
    picturesOnly: true, gemini: pictureWriter(), imageKey: 'test-image',
    drawImage: async req => { draws.push(/comic panel/.test(req.prompt) ? 'comic' : 'story'); return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART)); }
  });
  const saved = JSON.parse(await readFile(join(root, 'data/daily', DATE + '.json'), 'utf8'));
  check(saved.comic?.panels?.length === 3, 'a comic is drawn by default');
  check(draws.lastIndexOf('story') < draws.indexOf('comic') && draws.filter(kind => kind === 'story').length === saved.stories.length, 'every story is drawn before the first comic panel');
});

for (const [what, broken] of [
  ['the comic writer fails', { gemini: () => { const writer = pictureWriter(); return { generate: async prompt => { if (/three-panel comics/.test(prompt)) throw new Error('writer failed'); return writer.generate(prompt); } }; } }],
  ['the comic scripts are nonsense', { gemini: () => pictureWriter({ scripts: { scripts: [null, 'words', { panels: 'none' }] } }) }],
  ['the second comic panel cannot be drawn', { failPanel: 2 }]
]) {
  await withPictureRoot(async root => {
    await savedDay(root);
    const path = join(root, 'data/daily', DATE + '.json');
    const before = JSON.parse(await readFile(path, 'utf8'));
    before.stories[0].frameworks = { game: { summary: 'Two sides share one market.', misses: 'The weather.', positions: { 'Both cooperate': 'They share the count.' } } };
    await writeFile(path, JSON.stringify(before, null, 2));
    let panels = 0;
    await run(root, [], {
      picturesOnly: true, gemini: broken.gemini ? broken.gemini() : pictureWriter(), imageKey: 'test-image',
      drawImage: async req => {
        if (/comic panel/.test(req.prompt) && ++panels >= broken.failPanel) throw new Error('panel failed');
        return readFile(new URL('au-01-mining-truck-red-dirt.webp', REPO_ART));
      }
    });
    const saved = JSON.parse(await readFile(path, 'utf8'));
    const words = day => JSON.stringify(day.stories.map(({ art, ...rest }) => rest));
    check(!saved.comic, 'no comic is saved when ' + what);
    check(words(saved) === words(before), 'stories, long reads and lenses are untouched when ' + what);
    check(saved.stories.every(story => story.art.file.endsWith(DATE + '-' + story.id + '.webp')), 'story drawings are kept when ' + what);
    let left = false;
    try { await readFile(join(root, 'data/daily/art', DATE + '-comic-1.webp')); left = true; } catch {}
    check(!left, 'no stray comic panel is left when ' + what);
  });
}

async function pictureCommandRoot() {
  const root = await mkdtemp(join(tmpdir(), 'lull-news-cmd-'));
  const repo = fileURLToPath(new URL('..', import.meta.url));
  await mkdir(join(root, 'tools'), { recursive: true });
  await mkdir(join(root, 'data/daily/art'), { recursive: true });
  await mkdir(join(root, 'data/daily/comic-reference'), { recursive: true });
  for (const file of ['daily-news.mjs', 'daily-pictures.mjs', 'daily-numbers.mjs', 'daily-check.mjs', 'run-daily-news.mjs']) {
    await copyFile(join(repo, 'tools', file), join(root, 'tools', file));
  }
  await copyFile(join(repo, 'data/daily/art/index.json'), join(root, 'data/daily/art/index.json'));
  await copyFile(join(repo, 'data/daily/art/au-01-mining-truck-red-dirt.webp'), join(root, 'data/daily/art/au-01-mining-truck-red-dirt.webp'));
  await copyFile(join(repo, 'data/daily/art/au-02-wheat-field-silo.webp'), join(root, 'data/daily/art/au-02-wheat-field-silo.webp'));
  await copyFile(join(repo, 'data/daily/comic-reference/characters.webp'), join(root, 'data/daily/comic-reference/characters.webp'));
  const dateISO = sydneyDate();
  const day = {
    dateISO,
    date: formatDate(dateISO),
    title: 'Canberra housing plan names 12 market homes',
    summary: 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
    reason: 'Renters in Canberra are still waiting on the 12 homes.',
    takeaway: 'Renters in Canberra are still waiting on the 12 homes.',
    source: 'ABC News Australia',
    link: LINKS.markets,
    topic: 'markets',
    complete: false,
    missing: [],
    stories: [{
      id: 'markets',
      topic: 'markets',
      title: 'Canberra housing plan names 12 market homes',
      summary: 'A minister in Canberra says 12 homes will be finished this year under a new housing plan.',
      why: 'Renters in Canberra are still waiting on the 12 homes.',
      art: { file: 'data/daily/art/au-01-mining-truck-red-dirt.webp', alt: 'A heavy mining truck drives through a terraced open pit, with dust behind it and bare hills beyond.', width: 900, height: 507 },
      source: 'ABC News Australia',
      link: LINKS.markets,
      lead: true
    }]
  };
  await writeFile(join(root, 'data/daily', dateISO + '.json'), JSON.stringify(day, null, 2));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [{ dateISO, title: day.title, topic: 'markets', source: day.source, topics: ['markets'] }] }, null, 2));
  return { root, dateISO };
}

function commandEnv(extra = {}) {
  const env = { ...process.env, PICTURES_ONLY: 'true', ...extra };
  delete env.GEMINI_API_KEY;
  delete env.GEMINI_IMAGE_KEY;
  for (const [key, value] of Object.entries(extra)) {
    if (value == null) delete env[key];
    else env[key] = value;
  }
  env.PICTURES_ONLY = 'true';
  return env;
}

{
  const { root } = await pictureCommandRoot();
  try {
    const result = await runStarter(root, commandEnv());
    check(result.code !== 13, 'a pictures-only command with no picture key does not exit 13');
    check(result.code === 0, 'a pictures-only command with no picture key finishes');
    check(!/unsettled top-level await/i.test(result.out), 'a pictures-only command does not hang on a circular load');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

{
  const { root, dateISO } = await pictureCommandRoot();
  try {
    await writeFile(join(root, 'stand-in.mjs'), `
      import { readFile } from 'node:fs/promises';
      const image = (await readFile(new URL('./data/daily/art/au-01-mining-truck-red-dirt.webp', import.meta.url))).toString('base64');
      const look = { ok: true, lettering: false, likeness: false, extraLimbs: false, wrongCharacter: false, alt: 'A wide engraving of houses on a seesaw.' };
      const comic = { title: 'The small print', story: 'markets', panels: [
        { who: 'Gaffer', says: 'The plan is twelve homes. Simple.', scene: 'Medium shot of the kitchen table. The Gaffer, the woman and the greyhound sit together.' },
        { who: 'Woman', says: 'Simple is the word they used for the timetable.', scene: 'Same kitchen table. The woman turns a blank sheet toward the Gaffer.' },
        { who: 'Greyhound', says: 'The keys are still on the hook.', scene: 'Same kitchen table. The greyhound sits calm and looks at the Gaffer.' }
      ] };
      globalThis.fetch = async (url, init) => {
        const href = String(url);
        const body = String(init?.body || '');
        if (!href.includes('generativelanguage.googleapis.com')) return { ok: false, status: 503, text: async () => '' };
        let reply;
        if (href.includes('gemini-3.1-flash-image')) reply = { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/webp', data: image } }] } }] };
        else if (/Picture check/.test(body)) reply = { candidates: [{ content: { parts: [{ text: JSON.stringify(look) }] } }] };
        else if (/Pick the lightest/.test(body)) reply = { candidates: [{ content: { parts: [{ text: JSON.stringify({ id: 'markets' }) }] } }] };
        else if (/Write five different three-panel comics/.test(body)) reply = { candidates: [{ content: { parts: [{ text: JSON.stringify({ scripts: [comic, comic, comic, comic, comic] }) }] } }] };
        else if (/Score each comic script/.test(body)) reply = { candidates: [{ content: { parts: [{ text: JSON.stringify({ scores: [1, 2, 3, 4, 5].map(() => ({ funny: 8, clear: 8, kind: 8 })) }) }] } }] };
        else reply = { candidates: [{ content: { parts: [{ text: '{}' }] } }] };
        return { ok: true, status: 200, text: async () => JSON.stringify(reply) };
      };
    `);
    const result = await runStarter(root, commandEnv({
      GEMINI_API_KEY: 'stand-in-writing',
      GEMINI_IMAGE_KEY: 'stand-in-picture',
      NODE_OPTIONS: '--import ' + join(root, 'stand-in.mjs')
    }), 30000);
    let savedPicture = 0;
    try { savedPicture = (await readFile(join(root, 'data/daily/art', dateISO + '-markets.webp'))).length; } catch {}
    check(result.code !== 13, 'a pictures-only command with a stand-in picture service does not exit 13');
    check(savedPicture > 0, 'a pictures-only command with a stand-in picture service saves a picture file');
    check(!result.out.includes('stand-in-picture') && !result.out.includes('stand-in-writing'), 'the pictures-only command does not print a key');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}


{
  // The outside morning timer, and two starts on one morning.
  const flow = await readFile(new URL('../.github/workflows/daily-news.yml', import.meta.url), 'utf8');
  check(/^concurrency:\n  group: daily-news-\$\{\{ github\.ref \}\}\n  cancel-in-progress: false$/m.test(flow), 'only one daily news run works at a time, and a second one waits');
  check(flow.includes('ref: ${{ github.ref_name }}'), 'a run that waited checks out the newest save');
  check(flow.includes("cron: '17 19 * * *'") && flow.includes("cron: '17 21 * * *'"), 'the GitHub timer stays on as a backup');
  check(!/push[^\n]*(--force|-f )/.test(flow), 'the daily save never force-pushes');

  const code = await readFile(new URL('../tools/morning-timer/Code.gs', import.meta.url), 'utf8');
  const timer = ({ token = 'made-up-key', status = 204, existing = [], report = null, reportStatus = 200 } = {}) => {
    const calls = [];
    const made = [];
    const removed = [];
    const mails = [];
    const builder = {};
    for (const name of ['timeBased', 'atHour', 'nearMinute', 'everyDays', 'inTimezone']) builder[name] = value => { made.at(-1)[name] = value ?? true; return builder; };
    builder.create = () => { made.at(-1).created = true; };
    const context = {
      console: quiet,
      PropertiesService: { getScriptProperties: () => ({ getProperty: key => (key === 'GITHUB_TOKEN' ? token : null) }) },
      UrlFetchApp: { fetch: (url, options) => { calls.push({ url, options }); return url.startsWith('https://woeman.github.io/') ? { getResponseCode: () => reportStatus, getContentText: () => (typeof report === 'string' ? report : JSON.stringify(report)) } : { getResponseCode: () => status }; } },
      Utilities: { formatDate: () => '2026-12-25' },
      Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@example.test' }) },
      MailApp: { sendEmail: (to, subject, body) => mails.push({ to, subject, body }) },
      ScriptApp: {
        getProjectTriggers: () => existing.map(name => ({ getHandlerFunction: () => name })),
        deleteTrigger: trigger => removed.push(trigger.getHandlerFunction()),
        newTrigger: name => { made.push({ name }); return builder; }
      }
    };
    vm.runInNewContext(code, context);
    const attempt = fn => { try { context[fn](); return ''; } catch (e) { return String(e.message); } };
    return { calls, made, removed, mails, attempt };
  };
  const base = 'https://api.github.com/repos/woeman/lull/actions/workflows/daily-news.yml';

  const set = timer({ existing: ['startMorningNews', 'somethingElse'] });
  check(set.attempt('setUp') === '' && set.calls.length === 1 && set.calls[0].options.method === 'put' && set.calls[0].url === base + '/enable', 'setting up the timer tests the key without starting the news');
  check(set.made.length === 2 && set.made[0].name === 'startMorningNews' && set.made[0].atHour === 6 && set.made[0].nearMinute === 17 && set.made[0].everyDays === 1 && set.made[0].inTimezone === 'Australia/Sydney' && set.made[0].created, 'the timer runs daily near 6:17 AM Sydney time');
  check(set.made[1].name === 'checkMorningNews' && set.made[1].atHour === 7 && set.made[1].nearMinute === 30 && set.made[1].inTimezone === 'Australia/Sydney' && set.mails.length === 0, 'the check runs daily near 7:30 AM, and setting up sends no email');
  check(set.removed.join() === 'startMorningNews', 'setting up twice replaces the old timer and touches no other');

  const start = timer();
  check(start.attempt('startMorningNews') === '' && start.calls.length === 1 && start.calls[0].url === base + '/dispatches' && start.calls[0].options.method === 'post' && start.calls[0].options.payload === '{"ref":"main"}', 'the timer starts one full news run on main');
  check(timer({ status: 200 }).attempt('startMorningNews') === '', 'either success answer from GitHub counts');

  const refused = timer({ status: 401 });
  const why = refused.attempt('setUp');
  check(why.includes('401') && !why.includes('made-up-key') && refused.made.length === 0, 'a refused key is explained, never printed, and sets no timer');
  const fine = timer({ report: { dateISO: '2026-12-25', gaps: [] } });
  check(fine.attempt('checkMorningNews') === '' && fine.mails.length === 0 && fine.calls.length === 1, 'a morning with no gaps sends no email and starts no second run');
  const gappy = timer({ report: { dateISO: '2026-12-25', gaps: [{ what: 'No tech story', why: '6 stories were looked at: 6 had run already.' }] } });
  check(gappy.attempt('checkMorningNews') === '' && gappy.mails.length === 1 && gappy.mails[0].to === 'owner@example.test' && gappy.mails[0].body.includes('No tech story. 6 stories were looked at') && !gappy.mails[0].body.includes('made-up-key'), 'a gap sends the owner one email that says what is missing and why');
  check(gappy.calls.filter(c => c.url.endsWith('/dispatches')).length === 1, 'a gap asks GitHub for one more try');
  for (const [label, over] of [['old', { report: { dateISO: '2026-12-24', gaps: [] } }], ['missing', { reportStatus: 404 }], ['broken', { report: '<html>' }]]) {
    const late = timer(over);
    check(late.attempt('checkMorningNews') === '' && late.mails.length === 1 && late.mails[0].body.includes('isn\'t in Lull yet'), 'a run that never saved is reported too (' + label + ' check file)');
  }
  const stuck = timer({ status: 401, reportStatus: 404 });
  check(stuck.attempt('checkMorningNews') === '' && stuck.mails.length === 1 && stuck.mails[0].body.includes('could not be asked to try again'), 'the email still goes out when the key has expired');
  check(timer({ token: '' }).attempt('setUp').includes('GITHUB_TOKEN is missing'), 'a missing key is explained');
  check(!/github_pat_|ghp_/.test(code), 'no key is written in the timer code');
}

if (failures.length) {
  console.error('\n' + failures.length + ' check(s) failed');
  process.exit(1);
}
console.log('\nAll daily-news checks passed');
