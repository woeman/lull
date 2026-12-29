// Checks that the daily news fills its own gaps: spare stories, blank lenses, the comic and the self-check.
// Made-up feeds and made-up Gemini replies only. Run with `node tests/daily-gaps-check.mjs`.
import { mkdtemp, mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { claimLine, longText, LENS_REFUSED, checkLenses, lensOf, longUnits, unitsToParagraphs, writeLongRead, LENS_MAX_OUTPUT_TOKENS, LENS_TIMEOUT_MS, lensRewrites, lensStops, strayNumbers, FRAMEWORKS, LENS_QUIET, checkDay, createGemini, lensFilled, mixFeeds, checkStory, newNotes, publishedLine, quickReadWords, runDailyNews, sydneyDate } from '../tools/daily-news.mjs';
import { MAX_PICTURES_PER_DAY } from '../tools/daily-pictures.mjs';
import { findGaps, selfCheck } from '../tools/daily-check.mjs';

const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };
const REPO = new URL('../data/daily/', import.meta.url);
const quiet = { log() {}, error() {} };
const TOPICS = ['markets', 'politics', 'tech', 'insurance'];
const NOW = new Date('2026-12-23T19:17:00Z');
const DATE = sydneyDate(NOW);
const words = n => Array.from({ length: n }, () => 'plain').join(' ');

// Each made-up town has its own event, so no two stories look like the same one.
const LEAD = { markets: 'shares and interest rates', politics: 'a parliament vote', tech: 'new software and data', insurance: 'insurance premiums and claims' };
const article = (town, topic) => [
  `The council in ${town} said on Wednesday that 12 people would work on ${LEAD[topic]} this year.`,
  `Residents of ${town} have waited a long time for this, and local groups asked for a clearer timetable before anything was signed.`,
  `The council said the 12 workers were a first step, not the whole answer, and that more would be named later in the year.`,
  `Officials in ${town} said they would check the work as it went, and that neighbours would be told before any change began.`,
  `People who live nearby said they wanted it finished on time, because a late start would leave families waiting through another winter.`,
  `A community worker in ${town} said the plan would matter only if the 12 workers were actually hired and trained for ${LEAD[topic]}.`,
  `Officials said they would publish a short update after the first month, so that people could see whether the timetable held.`
].join(' ');
const item = (topic, town, extra = {}) => ({
  topic, town, title: extra.title || `${town} council votes on ${LEAD[topic]}`,
  link: `https://www.abc.net.au/news/2026-12-24/${topic}-${town.toLowerCase()}/1`,
  body: extra.body || `${town} has a plan for ${LEAD[topic]}.`,
  date: extra.date || 'Wed, 23 Dec 2026 12:00:00 GMT', text: extra.text || article(town, topic), status: extra.status || 200
});
const rss = items => '<?xml version="1.0"?><rss><channel>' + items.map(it => `<item><title>${it.title}</title><link>${it.link}</link><description>${it.body}</description><pubDate>${it.date}</pubDate></item>`).join('') + '</channel></rss>';

// feeds: { name: { topics, items } }
function world(feedMap, pages = {}) {
  const feeds = Object.entries(feedMap).map(([name, f], i) => ({ name, url: 'https://example.test/feed/' + i, topics: f.topics }));
  const all = Object.values(feedMap).flatMap(f => f.items);
  return {
    feeds,
    fetchImpl: async url => {
      const href = String(url);
      const i = feeds.findIndex(f => f.url === href);
      if (i >= 0) return { ok: true, status: 200, text: async () => rss(Object.values(feedMap)[i].items) };
      const own = pages[href] || all.find(it => it.link === href);
      if (own) return { ok: own.status === 200, status: own.status, text: async () => `<html><body><article><p>${own.text}</p></article></body></html>` };
      return { ok: true, status: 200, text: async () => '<html><body><p>No dated meeting is listed.</p></body></html>' };
    }
  };
}

const lensBlock = (lens, town) => ({
  summary: `The 12 workers in ${town} can be read as a question of who waits and who pays.`,
  misses: `Private costs behind the 12 workers in ${town} sit outside the official count.`,
  positions: Object.fromEntries(lens.positions.map(p => [p.key, `${p.key} starts from who waits. ${words(50)} In ${town} the plan still names 12 workers, and residents are still waiting for them.`])),
  ...(lens.id === 'prism' ? { focus: 'North' } : {}),
  ...(lens.id === 'ethos' ? { weights: { Duties: 0.4, Consequences: 0.4, Virtues: 0.2 } } : {})
});
const LOOK_OK = { ok: true, lettering: false, likeness: false, extraLimbs: false, wrongCharacter: false, seenText: '', alt: 'A wide engraving of a town hall.' };
const comic = title => ({
  title, story: 'x', panels: [
    { who: 'Gaffer', says: 'The plan is simple.', scene: title + ' kitchen table.' },
    { who: 'Woman', says: 'Simple is the word they used last year.', scene: title + ' same table.' },
    { who: 'Greyhound', says: 'The keys are still on the hook.', scene: title + ' same table.' }
  ]
});

// Answers by reading the prompt, the way the real model would. Options bend one answer at a time.
function model(all, opts = {}) {
  let calls = 0;
  const prompts = [];
  const townOf = text => (all.find(it => text.includes(it.link)) || all.find(it => text.includes(it.text.slice(0, 60))) || { town: 'Bega' }).town;
  const section = (text, id) => { const parts = text.split('\nTOPIC '); return parts.filter(p => p.startsWith(id + ' ')).join('\n'); };
  return {
    calls: () => calls, prompts, count: re => prompts.filter(p => re.test(p)).length,
    generate: async prompt => {
      calls++;
      const text = String(prompt);
      prompts.push(text);
      const bent = opts.bend?.(text, prompts);
      if (bent !== undefined) return bent;
      if (/^Decide which news stories truly fit/.test(text)) {
        return { stories: TOPICS.filter(id => text.includes('\nTOPIC ' + id + ' ')).map(id => {
          const links = [...section(text, id).matchAll(/Link: (\S+)/g)].map(m => m[1]);
          const good = links.filter(link => { const it = all.find(x => x.link === link); return it && (opts.fits ? opts.fits(it, id) : it.topic === id); });
          return { id, links: good, refused: links.map((link, i) => ({ n: i + 1, link, why: 'not about this topic' })).filter(r => !good.includes(r.link)) };
        }) };
      }
      if (/^You choose one news story for each topic/.test(text)) {
        return { stories: TOPICS.filter(id => text.includes('\nTOPIC ' + id + ' ')).map((id, i) => ({ id, link: section(text, id).match(/Link: (\S+)/)?.[1], event: '', people: '', impact: '', rank: i + 1 })) };
      }
      if (/^Write the short part/.test(text)) {
        return { stories: text.split('\nTOPIC ').slice(1).map(part => {
          const id = part.split('\n')[0].trim(), town = townOf(part);
          return { id, title: `${town} plans ${LEAD[id]}`, summary: `The council in ${town} said on Wednesday that 12 people will work on ${LEAD[id]}.`, why: `Families in ${town} are still waiting on the 12 workers they were promised.`, picture: '' };
        }) };
      }
      if (/^Check each short story/.test(text) || /^Check this long read/.test(text) || /^Check these lens readings/.test(text)) return { claims: [] };
      if (/longer read|strict editor|Rewrite this long read/.test(text.slice(0, 200))) {
        const town = townOf(text);
        return { paragraphs: [{ heading: 'The count', text: `${town} has a promise of 12 workers, and residents there have heard promises like it before.` }] };
      }
      if (/^(Write lens readings|Rewrite only the failed parts)/.test(text)) {
        const town = opts.lensTown || townOf(text), line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
        const lenses = FRAMEWORKS.filter(lens => line.includes('(' + lens.id + ')'));
        return {
          frameworks: Object.fromEntries(lenses.map(lens => [lens.id, lensBlock(lens, town)])),
          ...(/Also return a spotlight/.test(text) ? { spotlight: { lens: 'behav', position: FRAMEWORKS.find(f => f.id === 'behav').positions[0].key, text: `People in ${town} remember the last promise when they hear about 12 workers.`, fits: 'habits of mind' } } : {})
        };
      }
      if (/Picture check/.test(text)) return LOOK_OK;
      if (/Pick the lightest/.test(text)) return { id: 'tech' };
      if (/Write five different three-panel comics/.test(text)) return { scripts: ['One', 'Two', 'Three', 'Four', 'Five'].map(comic) };
      if (/Score each comic script/.test(text)) return { scores: [9, 8, 7, 6, 5].map(n => ({ funny: n, clear: n, kind: n })) };
      return { text: '', date: '', source: '', link: '', reasons: [] };
    }
  };
}

const PICTURES = JSON.parse(await readFile(new URL('art/index.json', REPO), 'utf8')).pictures;
const SAMPLE = new URL('art/' + PICTURES[0].file, REPO);
async function withRoot(fn) {
  const root = await mkdtemp(join(tmpdir(), 'lull-gaps-'));
  await mkdir(join(root, 'data/daily/art'), { recursive: true });
  await mkdir(join(root, 'data/daily/comic-reference'), { recursive: true });
  await copyFile(new URL('comic-reference/characters.webp', REPO), join(root, 'data/daily/comic-reference/characters.webp'));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [] }));
  for (const topic of TOPICS) for (const p of PICTURES.filter(x => x.topics.includes(topic)).slice(0, 2)) await copyFile(new URL('art/' + p.file, REPO), join(root, 'data/daily/art', p.file));
  try { return await fn(root); } finally { await rm(root, { recursive: true, force: true }); }
}
const read = async (root, file) => JSON.parse(await readFile(join(root, 'data/daily', file), 'utf8'));
const readDay = async root => { try { return await read(root, DATE + '.json'); } catch { return null; } };
async function run(root, w, gemini, extra = {}) {
  const lines = [];
  const log = { log: x => lines.push(String(x)), error: x => lines.push(String(x)) };
  const result = await runDailyNews({ root, now: NOW, dateISO: DATE, log, fetchImpl: w.fetchImpl, feeds: w.feeds, gemini, catalog: PICTURES, skipMarkets: true, imageKey: '', comic: false, ...extra });
  return { result, lines, day: await readDay(root) };
}
const ids = day => (day?.stories || []).map(s => s.id).sort().join(',');
const story = (day, id) => day?.stories?.find(s => s.id === id);
const basic = (over = {}) => ({
  Money: { topics: ['markets'], items: [item('markets', 'Albury')] },
  Canberra: { topics: ['politics'], items: [item('politics', 'Ballina')] },
  Gadgets: { topics: ['tech'], items: [item('tech', 'Cowra')] },
  Cover: { topics: ['insurance'], items: [item('insurance', 'Dubbo')] },
  ...over
});
const itemsOf = feedMap => Object.values(feedMap).flatMap(f => f.items);
async function yesterday(root, stories) {
  await writeFile(join(root, 'data/daily/2026-12-23.json'), JSON.stringify({ dateISO: '2026-12-23', title: 'x', stories }));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [{ dateISO: '2026-12-23', title: 'x' }] }));
}

{
  const mixed = mixFeeds([1, 2, 3].map(n => ({ source: 'Busy', n })).concat([{ source: 'Small', n: 4 }, { source: 'Other', n: 5 }]));
  check(mixed.map(x => x.n).join('') === '14523', 'the feeds take turns, so one busy feed cannot fill the list');
}

await withRoot(async root => {
  // A repeat sits first in the feed, and the same event sits second under another link.
  const old = item('tech', 'Echuca'), again = { ...item('tech', 'Echuca'), link: 'https://www.abc.net.au/news/2026-12-24/other/2' }, spare = item('tech', 'Forbes', { title: 'Forbes hospital tries robot nurses' });
  const f = basic({ Gadgets: { topics: ['tech'], items: [old, again, spare] } });
  await yesterday(root, [{ id: 'tech', title: old.title, link: old.link }]);
  const g = model(itemsOf(f));
  const { day, lines } = await run(root, world(f), g);
  check(ids(day) === 'insurance,markets,politics,tech' && story(day, 'tech').link === spare.link, 'a repeat as first pick gives way to the next tech story');
  check(!g.prompts.find(p => /^Decide which/.test(p)).includes(old.link), 'a story Lull has run is taken out before Gemini sees the list');
  check(lines.some(l => l.includes('tech: left out') && l.includes('Lull already ran it on Wednesday 23 December')), 'the log says a repeat was left out, and which day it ran');
});

await withRoot(async root => {
  const locked = item('politics', 'Gympie', { status: 403 }), spare = item('politics', 'Hobart');
  const f = basic({ Canberra: { topics: ['politics'], items: [locked, spare] } });
  const { day, lines } = await run(root, world(f), model(itemsOf(f)));
  check(story(day, 'politics')?.link === spare.link && day.stories.length === 4, 'a page that cannot be opened gives way to the next politics story');
  check(lines.some(l => l.includes('politics: left out') && l.includes('could not be read')), 'the log says which page could not be opened');
});

await withRoot(async root => {
  // Ten stories that do not fit hide the good one behind the first list.
  const noise = Array.from({ length: 11 }, (_, i) => ({ ...item('other', 'Town' + i), topic: 'other', title: 'Quiet day number ' + i + ' at beach ' + i, link: 'https://www.abc.net.au/news/2026-12-24/quiet/' + i, text: article('Town' + i, 'politics') }));
  const good = item('politics', 'Ipswich');
  const f = basic({ Canberra: { topics: ['politics'], items: [...noise, good] } });
  const g = model(itemsOf(f));
  const { day, lines } = await run(root, world(f), g);
  check(story(day, 'politics')?.link === good.link && day.stories.length === 4, 'an empty topic looks wider and still finds its story');
  check(g.count(/^Decide which/) === 2 && !/TOPIC markets/.test(g.prompts.filter(p => /^Decide which/.test(p))[1]), 'the second look asks only for the empty topic');
  check(lines.filter(l => l.startsWith('politics: left out')).length >= 10, 'every candidate Gemini refused leaves a reason in the log');
});

await withRoot(async root => {
  // No insurance feed has anything. The story sits in the business feed.
  const f = basic({ Cover: { topics: ['insurance'], items: [] }, Money: { topics: ['markets'], items: [item('markets', 'Albury'), item('insurance', 'Junee')] } });
  const { day } = await run(root, world(f), model(itemsOf(f)));
  check(story(day, 'insurance')?.title.includes('Junee'), 'an empty topic can use a fitting story from any other feed');
});

await withRoot(async root => {
  // Gemini wrongly says a bushfire is insurance.
  const fire = { ...item('insurance', 'Kiama', { title: 'Kiama bushfire claims the lookout track', body: 'Walkers left Kiama as the fire spread.', text: article('Kiama', 'politics') }) };
  const f = basic({ Cover: { topics: ['insurance'], items: [fire] } });
  const { day, lines, result } = await run(root, world(f), model(itemsOf(f)));
  check(!story(day, 'insurance') && day.stories.length === 3, 'a bushfire is refused as insurance even when Gemini says it fits');
  check(lines.some(l => l.includes('never mentions insurance')) && result.status === 'partial', 'an empty topic stays empty rather than taking a wrong story');
});

await withRoot(async root => {
  const bad = item('markets', 'Lismore'), spare = item('markets', 'Mudgee');
  const f = basic({ Money: { topics: ['markets'], items: [bad, spare] } });
  const g = model(itemsOf(f), { bend: text => /^Check each short story/.test(text) && text.includes('Lismore plans') ? { claims: [{ topic: 'markets', problem: 'The source never says this.' }] } : undefined });
  const { day } = await run(root, world(f), g);
  check(story(day, 'markets')?.link === spare.link && day.stories.length === 4, 'a story that fails its fact check twice gives way to the next one');
  check(!JSON.stringify(day).includes('Lismore'), 'nothing of the failed story is saved');
});

await withRoot(async root => {
  const f = Object.fromEntries(Object.entries(basic()).map(([name, feed]) => [name, { ...feed, items: feed.items.map(it => ({ ...it, status: 404 })) }]));
  const { day, result } = await run(root, world(f), model(itemsOf(f)));
  check(!day && result.status !== 'saved', 'a day with nothing readable saves no story file');
});

{
  // The main model breaks once, then twice in a row.
  const seen = [];
  const replies = ['{"cut": "off', '{"n":1}', '{"cut": "off', '{"cut": "off', '{"n":2}', '{"n":3}'];
  const gemini = createGemini({ apiKey: 'k', log: quiet, retryDelayMs: 0, fetchImpl: async url => {
    seen.push(String(url).includes('lite') ? 'backup' : 'main');
    return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: replies[seen.length - 1] }] } }] }) };
  } });
  const out = [await gemini.generate('a', {}), await gemini.generate('b', {}), await gemini.generate('c', {})].map(x => x.n).join('');
  check(out === '123' && seen.join(' ') === 'main main main main backup main', 'after a broken reply the main model is asked again, and the next call goes back to it');
}
{
  const seen = [];
  const gemini = createGemini({ apiKey: 'k', log: quiet, retryDelayMs: 0, fetchImpl: async url => {
    const lite = String(url).includes('lite');
    seen.push(lite ? 'backup' : 'main');
    if (!lite && seen.length === 1) return { ok: false, status: 503, text: async () => '{}' };
    return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"n":1}' }] } }] }) };
  } });
  for (let i = 0; i < 6; i++) await gemini.generate('x', {});
  check(seen.slice(0, 2).join() === 'main,backup' && seen.at(-1) === 'main', 'a busy main model gets another go after a few calls on the backup');
}
{
  let left = 2, sent = 0;
  const gemini = createGemini({ apiKey: 'k', log: quiet, retryDelayMs: 0, reserve: async () => left-- > 0, fetchImpl: async () => { sent++; return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: 'broken' }] } }] }) }; } });
  let limited = false;
  try { await gemini.generate('x', {}); } catch (e) { limited = Boolean(e.lensLimit); }
  check(limited && sent === 2, 'a retry counts as a paid lens call, so the limit of 30 holds');
}
{
  // On 26 December eight of the 30 paid calls were lost to replies cut off at 8192 tokens.
  let sent = null;
  const gemini = createGemini({ apiKey: 'k', log: quiet, maxOutputTokens: LENS_MAX_OUTPUT_TOKENS, timeoutMs: LENS_TIMEOUT_MS, fetchImpl: async (url, init) => { sent = JSON.parse(init.body); return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"n":1}' }] } }] }) }; } });
  await gemini.generate('x', {});
  check(sent.generationConfig.maxOutputTokens >= 16384 && LENS_TIMEOUT_MS > 90000, 'a long lens check has room to finish its reply');
  const flow = await readFile(new URL('../.github/workflows/daily-news.yml', import.meta.url), 'utf8');
  const job = Number(flow.match(/runs-on: [^\n]+\n\s+timeout-minutes: (\d+)/)[1]);
  const step = Number(flow.match(/id: news\n(?:\s+#[^\n]*\n)*\s+timeout-minutes: (\d+)/)[1]);
  check(step + 5 + 9 < job, 'the writing step stops early enough for what it has to be saved and published');
}

await withRoot(async root => {
  // Behav comes back as filler the first three times, then properly.
  const f = basic();
  let blanks = 0;
  const g = model(itemsOf(f), { bend: (text, prompts) => {
    if (!/^(Write lens readings|Rewrite only)/.test(text) || !text.includes('(behav)') || !text.includes('Albury') || blanks >= 3) return undefined;
    blanks++;
    const line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
    return { frameworks: Object.fromEntries(FRAMEWORKS.filter(l => line.includes('(' + l.id + ')')).map(l => [l.id, l.id === 'behav' ? { summary: LENS_QUIET, misses: LENS_QUIET, positions: Object.fromEntries(l.positions.map(p => [p.key, LENS_QUIET])) } : lensBlock(l, 'Albury')])) };
  } });
  const { day, lines } = await run(root, world(f), g);
  check(blanks === 3 && day.stories.every(s => FRAMEWORKS.every(l => lensFilled(s.frameworks[l.id]))), 'a blank lens is tried again in the same run until it is written');
  check(lines.some(l => l.includes('Trying the blank lenses on markets again')) && day.complete, 'a day with every lens written is complete');
});

await withRoot(async root => {
  const f = basic();
  const g = model(itemsOf(f), { bend: text => {
    if (!/^(Write lens readings|Rewrite only)/.test(text) || !text.includes('(behav)')) return undefined;
    const line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
    return { frameworks: Object.fromEntries(FRAMEWORKS.filter(l => l.id !== 'behav' && line.includes('(' + l.id + ')')).map(l => [l.id, lensBlock(l, text.match(/Albury|Ballina|Cowra|Dubbo/)[0])])), spotlight: { lens: 'behav', position: 'Anchoring', text: 'People remember the last promise when they hear a new one.', fits: 'habits of mind' } };
  } });
  const { day } = await run(root, world(f), g);
  check(day.stories.every(s => !s.frameworks.behav && s.spotlight.lens !== 'behav' && lensFilled(s.frameworks[s.spotlight.lens])), 'a lens that never comes is left out, and the story opens on one that is written');
  check(!JSON.stringify(day).includes(LENS_QUIET) && !day.complete, 'no filler line is saved, and the day is not called complete');
  const later = await run(root, world(f), model(itemsOf(f)));
  check(later.day.complete && later.day.stories.every((s, i) => s.title === day.stories[i].title && lensFilled(s.frameworks.behav)), 'a later run fills the missing lens and keeps the stories');
});

await withRoot(async root => {
  // Long readings would push the quick read past 350 words.
  const f = basic();
  const g = model(itemsOf(f), { bend: (text, prompts) => {
    const first = prompts.filter(p => /^Write the short part/.test(p)).length < 2;
    if (/^Write the short part/.test(text)) return { stories: text.split('\nTOPIC ').slice(1).map(part => {
      const id = part.split('\n')[0].trim(), town = part.match(/Albury|Ballina|Cowra|Dubbo/)[0];
      return { id, title: `${town} plans ${LEAD[id]}`, summary: `The council in ${town} said on Wednesday that 12 people will work on ${LEAD[id]} for the many families who were promised it and who still wait${first ? ' each and every day in this town of ours' : ''}.`, why: `Families in ${town} are still waiting on the 12 workers they were promised, and a late start means one more winter without help.`, picture: '' };
    }) };
    if (!/Also return a spotlight/.test(text)) return undefined;
    const town = text.match(/Albury|Ballina|Cowra|Dubbo/)[0], line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
    return { frameworks: Object.fromEntries(FRAMEWORKS.filter(l => line.includes('(' + l.id + ')')).map(l => [l.id, lensBlock(l, town)])), spotlight: { lens: 'behav', position: 'Anchoring', text: `People in ${town} remember the last promise when they hear about 12 workers, and so they weigh every new promise against the one that was never kept for them in the end.`, fits: 'habits of mind' } };
  } });
  const { day, lines } = await run(root, world(f), g);
  check(day.stories.length === 4 && quickReadWords(day) <= 350 && lines.some(l => l.includes('spotlight reading to stay under 350')), 'a quick read that runs long loses a spare reading, never a story');
  check(lines.some(l => l.includes('summary must be 30 words or fewer')), 'a summary over 30 words is sent back');
});

const imageRun = (over = {}) => ({ comic: true, imageKey: 'paid', apiKey: 'free', retryDelayMs: 0, drawImage: async () => readFile(SAMPLE), ...over });
await withRoot(async root => {
  const f = basic();
  const drawn = [];
  const g = model(itemsOf(f));
  const { day } = await run(root, world(f), g, imageRun({
    lensGemini: g,
    drawImage: async ({ prompt }) => { drawn.push(prompt); return readFile(SAMPLE); },
    look: async ({ prompt }) => /comic panel 1,/.test(prompt) && /One kitchen/.test(drawn.at(-1)) ? { ...LOOK_OK, ok: false, lettering: true, seenText: 'S.L.' } : LOOK_OK
  }));
  check(day.comic?.title === 'Two' && day.comic.panels.length === 3, 'a panel that fails twice moves on to the next best script');
  check(drawn.slice(0, 4).every(p => !/comic panel/.test(p)) && (await read(root, 'pictures.json')).count === 9, 'four drawings, one failed panel and a full comic use 9 of the 10 pictures');
  check(/no screens, signs, papers, number plates/.test(drawn[5]), 'a panel redrawn for lettering is told what to leave out');
});
await withRoot(async root => {
  const f = basic();
  const g = model(itemsOf(f));
  const { day } = await run(root, world(f), g, imageRun({ lensGemini: g, look: async ({ prompt }) => /comic panel/.test(prompt) ? { ...LOOK_OK, ok: false, lettering: true, seenText: 'S.L.' } : LOOK_OK }));
  const count = (await read(root, 'pictures.json')).count;
  const log = await read(root, 'pictures-log.json');
  check(!day.comic && count <= MAX_PICTURES_PER_DAY && day.stories.length === 4 && day.stories.every(s => s.art.file.includes(DATE)), 'when every script fails, the stories and drawings stay and the limit holds');
  check(/lettering: S\.L\./.test(log.skipped) && /too few/.test(log.skipped), 'the picture log says why there is no comic');
});

// ---------- 24 December 2026, as it was saved that morning ----------
const real = JSON.parse(await readFile(new URL('./samples/daily-news/gaps-2026-12-24.json', import.meta.url), 'utf8'));
async function realMorning(root) {
  await writeFile(join(root, 'data/daily', DATE + '.json'), JSON.stringify(real.day));
  await writeFile(join(root, 'data/daily/2026-12-23.json'), JSON.stringify(real.before));
  await writeFile(join(root, 'data/daily/index.json'), JSON.stringify({ days: [{ dateISO: '2026-12-23', title: 'x' }, { dateISO: DATE, title: 'y' }] }));
  await writeFile(join(root, 'data/daily/lens-calls.json'), JSON.stringify({ dateISO: DATE, count: 9 }));
  await writeFile(join(root, 'data/daily/pictures.json'), JSON.stringify({ dateISO: DATE, count: 4 }));
  for (const s of real.day.stories) await copyFile(SAMPLE, join(root, 'data/daily', s.art.file.replace('data/daily/', '')));
}
const HEAD = real.abc.map(row => ({ ...item('other', 'Nowra'), topic: row.topic || 'other', title: row.title, body: row.body || row.title, link: row.link, date: row.date }));
const realFeeds = () => ({
  'ABC News Australia': { topics: ['politics', 'insurance'], items: HEAD.filter(x => real.abc.find(r => r.link === x.link).feed === 'news') },
  'ABC politics': { topics: ['politics'], items: HEAD.filter(x => real.abc.find(r => r.link === x.link).feed === 'politics') },
  'Guardian Australia': { topics: ['politics', 'insurance'], items: [item('politics', 'Orange')] },
  'Guardian technology': { topics: ['tech'], items: [{ ...item('tech', 'Penrith'), title: real.before.stories.find(s => s.id === 'tech').title, link: real.before.stories.find(s => s.id === 'tech').link }, item('tech', 'Queanbeyan')] },
  'BBC technology': { topics: ['tech'], items: [item('tech', 'Rockhampton')] }
});
await withRoot(async root => {
  // The morning itself: nothing saved yet, with the headlines the ABC feeds carried.
  await yesterday(root, real.before.stories);
  const f = realFeeds();
  const g = model(itemsOf(f));
  const { day } = await run(root, world(f), g);
  const fit = g.prompts.find(p => /^Decide which/.test(p));
  check(real.before.stories.every(s => !fit.includes(s.link)), 'replay: none of the stories from the day before is offered again');
  check(fit.includes('politics-orange') && Boolean(story(day, 'politics')), 'replay: the politics list reaches past the ABC feed and fills the topic');
  check(Boolean(story(day, 'tech')) && story(day, 'tech').link !== real.before.stories.find(s => s.id === 'tech').link, 'replay: tech moves past the repeat and fills the topic');
});
await withRoot(async root => {
  // The second run on 24 December: two stories, one blank lens, nine lens calls and four pictures used.
  await realMorning(root);
  const facts = s => JSON.stringify(s);
  const pages = Object.fromEntries(real.day.stories.map(s => [s.link, { status: 200, text: [...new Set(facts(s).match(/[A-Z][A-Za-z]+|\d[\d.,]*\d|\d/g))].join(' ') + ' ' + words(130) + ' death injury crash' }]));
  const f = realFeeds();
  const lead = real.day.stories.find(s => s.id === 'insurance');
  let paid = 0;
  const g = model(itemsOf(f), { bend: text => {
    if (!/^(Write lens readings|Rewrite only)/.test(text) || !text.includes('TITLE: ' + lead.title)) return undefined;
    const line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
    asked.push(line);
    return { frameworks: { behav: lensBlock(FRAMEWORKS.find(l => l.id === 'behav'), 'Suncorp') } };
  } });
  const asked = [];
  // The made-up lens names 12 workers, so the made-up page does too.
  pages[lead.link].text += ' 12 workers';
  const lensGemini = { generate: (p, s) => { paid++; return g.generate(p, s); }, calls: () => paid, tokens: () => ({ in: 0, out: 0, total: 0 }) };
  let pictures = 0;
  const { day, result } = await run(root, world(f, pages), g, imageRun({ lensGemini, drawImage: async () => { pictures++; return readFile(SAMPLE); }, look: async () => LOOK_OK }));
  const was = id => real.day.stories.find(s => s.id === id), now = id => story(day, id);
  const same = (id, keys) => keys.every(k => JSON.stringify(now(id)[k]) === JSON.stringify(was(id)[k]));
  check(ids(day) === 'insurance,markets,politics,tech', 'second run on 24 December: all four stories are there');
  check(same('insurance', ['title', 'summary', 'why', 'long', 'art', 'link', 'lead']) && same('markets', ['title', 'summary', 'why', 'long', 'art', 'link', 'frameworks', 'spotlight']), 'second run: the insurance and markets stories, long reads and drawings are kept word for word');
  check(FRAMEWORKS.filter(l => l.id !== 'behav').every(l => JSON.stringify(now('insurance').frameworks[l.id]) === JSON.stringify(was('insurance').frameworks[l.id])) && lensFilled(now('insurance').frameworks.behav), 'second run: only the blank Behav lens is written, and the other seven are untouched');
  check(asked.length === 1 && /^Behav \(behav\)\.?$/.test(asked[0]), 'second run: Gemini is asked for Behav alone');
  check(day.comic?.panels?.length === 3 && pictures === 5 && (await read(root, 'pictures.json')).count === 9, 'second run: two drawings and the comic use 5 of the 6 pictures left');
  check((await read(root, 'lens-calls.json')).count === 9 + paid && paid <= 21 && result.status === 'saved', 'second run: ' + paid + ' of the 21 paid lens calls left are used, and ' + (g.calls() - paid) + ' story calls');
  check(checkDay(day, { catalog: PICTURES }).length === 0, 'second run: the finished day passes the day check');
});

// ---------- What went wrong at 11:21 AM on 24 December ----------
await withRoot(async root => {
  // The article never gives its own date. The checker refuses any date it cannot see.
  const undated = { ...item('tech', 'Cowra'), text: article('Cowra', 'tech').replace(' on Wednesday', '') };
  const f = basic({ Gadgets: { topics: ['tech'], items: [undated] } });
  const base = model(itemsOf(f));
  const g = { ...base, generate: async prompt => {
    const text = String(prompt), part = text.split('\nTOPIC ').find(x => x.startsWith('tech')) || '';
    const answer = await base.generate(prompt);
    if (/^Write the short part/.test(text)) for (const row of answer.stories) if (row.id === 'tech') row.summary = 'The council in Cowra said on 23 December that 12 people will work on new software and data.';
    if (/^Check each short story/.test(text) && part && !part.includes('PUBLISHED: 23 December 2026')) return { claims: [{ topic: 'tech', problem: 'The source text does not mention the date 23 December.' }] };
    return answer;
  } };
  const { day } = await run(root, world(f), g);
  check(story(day, 'tech')?.summary.includes('23 December'), 'the fact check is told the day the news site gave, so an honest date is not refused');
  const base2 = { title: 'Cowra plans new software', summary: 'The council in Cowra said on 23 December that work would start.', why: 'Families in Cowra are still waiting on the workers they were promised.', source: 'Gadgets', link: undated.link, published: '23 December 2026' };
  const source2 = { source: 'Gadgets', link: undated.link, text: undated.text };
  const nums = over => checkStory({ ...base2, ...over }, source2).filter(e => /^number/.test(e));
  check(!nums({}).length && nums({ published: undefined }).length === 1, 'the published day may be written in a story, and only when the feed gave it');
  check(nums({ summary: base2.summary.replace('23 December', '22 December') }).length === 1 && nums({ why: 'About 23 families in Cowra are waiting.' }).length === 1, 'any other day, or the same number used for something else, is still refused');
  check(publishedLine({ published: Date.parse('2026-12-23T20:00:00Z') }) === 'PUBLISHED: 24 December 2026' && publishedLine({}) === '', 'the published day is in Sydney time, and left out when the feed gives none');
});
await withRoot(async root => {
  const moved = item('markets', 'Lismore');
  const f = basic({ Money: { topics: ['markets'], items: [moved] } });
  const g = model(itemsOf(f), { bend: text => /^Check each short story/.test(text) && text.includes('Lismore plans') ? { claims: [{ topic: 'markets', problem: 'The source puts this event on another day.' }] } : undefined });
  const { day } = await run(root, world(f), g);
  check(!story(day, 'markets') && day.stories.length === 3, 'a date the fact check still objects to is refused as before');
});
await withRoot(async root => {
  // The first answer passes over everything without a word, as the lighter model did.
  const f = basic();
  let asked = 0;
  const g = model(itemsOf(f), { bend: text => /^Decide which/.test(text) && ++asked === 1 ? { stories: TOPICS.map(id => ({ id, links: id === 'tech' ? [] : itemsOf(f).filter(x => x.topic === id).map(x => x.link), refused: [] })) } : undefined });
  const { day, lines } = await run(root, world(f), g);
  check(story(day, 'tech')?.link === itemsOf(f).find(x => x.topic === 'tech').link && asked === 2, 'stories passed over without a reason get a second look');
  check(lines.some(l => l.includes('passed over 1 without a reason')), 'the log says so');
});
await withRoot(async root => {
  const f = basic();
  let asked = 0;
  const g = model(itemsOf(f), { bend: text => /^Decide which/.test(text) ? (asked++, { stories: TOPICS.map(id => ({ id, links: id === 'tech' ? [] : itemsOf(f).filter(x => x.topic === id).map(x => x.link), refused: [] })) }) : undefined });
  const notes = newNotes();
  const { day } = await run(root, world(f), g, { notes });
  check(!story(day, 'tech') && asked === 2 && notes.turnedDown.some(x => x.topic === 'tech' && /gave no reason/.test(x.why)), 'a story passed over twice stays out, so the run cannot loop');
});

// ---------- Full write-ups that kept failing on 25 December ----------
{
  const units = longUnits([{ heading: 'One', text: 'Dr. Lee said it cost $1.5 million. J. Park agreed. It ends here.' }, { heading: '', text: 'A second part.' }]);
  check(units.map(u => u.text).join('|') === 'One|Dr. Lee said it cost $1.5 million.|J. Park agreed.|It ends here.|A second part.', 'a write-up is split into whole sentences');
  check(JSON.stringify(unitsToParagraphs(units)) === JSON.stringify([{ heading: 'One', text: 'Dr. Lee said it cost $1.5 million. J. Park agreed. It ends here.' }, { heading: '', text: 'A second part.' }]), 'and goes back together unchanged');
  check(claimLine({ n: 5, sentence: 'J. Park agreed.' }, units) === 2 && claimLine({ n: 4, sentence: 'x' }, units) === 3 && claimLine({ sentence: 'nothing like it at all here' }, units) === -1, 'a refused sentence is found by its own words first');
}
{
  const facts = Array.from({ length: 40 }, (_, i) => `Officials in Cowra counted visitors at gate number ${i + 1} and wrote the total in a public register that anybody could read.`);
  const source = { name: 'Gadgets', link: 'https://www.abc.net.au/news/1', text: 'Cowra opened a new map room this week. ' + facts.join(' ') };
  const good = i => `At gate ${i}, the tally went into a register open to all comers in Cowra, which is a modest sort of glamour.`;
  const page = lines => ({ paragraphs: [{ heading: 'The map room', text: lines.slice(0, 8).join(' ') }, { heading: '', text: lines.slice(8).join(' ') }] });
  const lines16 = Array.from({ length: 16 }, (_, i) => good(i + 1));
  const invented = 'Getaway drivers would find the Cowra map room about as roomy as a bunk bed on a quiet night.';
  const story = { id: 'tech', summary: 'Cowra opened a map room.' };
  const go = async ({ draft, claims, repair, extra, calls = 40 }) => {
    const prompts = [], lines = [], why = [];
    let used = 0;
    const gemini = { generate: async prompt => {
      used++; prompts.push(prompt);
      if (/^Write the longer read|^You are a strict editor|^Rewrite this long read/.test(prompt)) return draft;
      if (/^Check this long read/.test(prompt)) return { claims: claims(prompt.split('LONG READ:')[1].split('SOURCES:')[0], prompts.filter(p => /^Check this long read/.test(p)).length) };
      if (/^Some lines of this long read/.test(prompt)) return repair(prompt);
      if (/^This long read is/.test(prompt)) return extra;
      throw new Error('unexpected prompt');
    } };
    const long = await writeLongRead({ gemini, story, sources: [source], sad: false, callsLeft: () => calls - used, log: { log() {}, error: x => lines.push(x) }, apiKey: '', failed: x => why.push(x) });
    const checks = prompts.filter(p => /^Check this long read/.test(p));
    return { long, prompts, lines, why, checks, used };
  };
  const refuse = text => shown => shown.split('\n').filter(l => l.includes(text)).map(l => ({ n: parseInt(l, 10), sentence: l.replace(/^\d+\. /, ''), problem: 'The source does not mention it.' }));
  const withBad = [...lines16.slice(0, 5), invented, ...lines16.slice(5)];
  const lineOf = p => Number(p.split('REFUSED LINES:')[1].match(/"n":(\d+)/)[1]);

  const mended = await go({ draft: page(withBad), claims: refuse('Getaway drivers'), repair: p => ({ lines: [{ n: lineOf(p), text: 'Gate 20 got its own line in the same Cowra register.' }, { n: 2, text: 'A line nobody asked to change.' }] }) });
  check(mended.long && !longText(mended.long).includes('Getaway') && longText(mended.long).includes('Gate 20 got its own line'), 'only the refused sentence is mended');
  check(mended.long && lines16.every(l => longText(mended.long).includes(l)) && !longText(mended.long).includes('nobody asked'), 'every sentence that passed is kept word for word');
  check(mended.checks.length === 2 && mended.used === 5, 'a write-up with one bad sentence takes five calls');

  const cut = await go({ draft: page(withBad), claims: refuse('Getaway drivers'), repair: p => ({ lines: [{ n: lineOf(p), text: 'Getaway drivers were seen in Cowra.' }] }) });
  check(cut.long && !longText(cut.long).includes('Getaway') && cut.long.words >= 300, 'a sentence that is still wrong after mending is cut, and the rest is saved');
  const lastSeen = cut.checks[cut.checks.length - 1];
  check(cut.long.paragraphs.every(p => longUnits([p]).every(u => lastSeen.includes('. ' + (u.heading ? 'HEADING: ' : '') + u.text + '\n'))) && !lastSeen.includes('Getaway'), 'the exact text that is saved has passed a full check');

  const never = await go({ draft: page(withBad), claims: shown => [{ n: 2, sentence: shown.split('\n')[2].replace(/^\d+\. /, ''), problem: 'Not in the source.' }], repair: () => ({ lines: [] }), extra: { paragraphs: [] } });
  check(never.long === null && never.why.length > 0, 'a write-up that never passes a full check is not saved');
  const silent = await go({ draft: page(withBad), claims: () => undefined, repair: () => ({ lines: [] }) });
  check(silent.long === null, 'no answer from the fact check is not a pass');
  const lost = await go({ draft: page(withBad), claims: () => [{ sentence: 'Words that are nowhere in this piece at all.', problem: 'Wrong.' }], repair: () => ({ lines: [] }) });
  check(lost.long === null, 'a claim that fits no sentence is never waved through');

  const thin = await go({ draft: page([...lines16.slice(0, 12), invented, invented.replace('bunk', 'camp'), invented.replace('bunk', 'sofa'), invented.replace('bunk', 'day')]), claims: refuse('Getaway drivers'), repair: () => ({ lines: [] }), extra: { paragraphs: [{ text: [21, 22, 23, 24, 25].map(good).join(' ') }] } });
  check(thin.long && thin.long.words >= 300 && longText(thin.long).includes('gate 25') && thin.checks[thin.checks.length - 1].includes('gate 25'), 'a write-up cut too short gets more facts from the article, and those are checked too');
  const figure = await go({ draft: page([...lines16, 'The Cowra map room drew 4,321 people on its first day alone, by one count.']), claims: () => [], repair: () => ({ lines: [] }) });
  check(figure.long && !longText(figure.long).includes('4,321') && figure.used === 3, 'a sentence with a figure the article never gives is cut without another call');
  check(!/comparison that makes a big number/.test(mended.prompts[0]) && ['longer read', 'strict editor', 'Some lines'].every(w => mended.prompts.find(p => p.includes(w)).includes('A fact check reads every sentence')), 'the writer, the editor and the mending all see what the fact check refuses');
}
await withRoot(async root => {
  // One story that never passes must not starve the other three.
  const f = basic();
  const g = model(itemsOf(f), { bend: text => /^Check this long read/.test(text) && text.includes('Albury has a promise') ? { claims: [{ sentence: 'Nothing here fits.', problem: 'Wrong.' }] } : undefined });
  const { day } = await run(root, world(f), g);
  check(['politics', 'tech', 'insurance'].every(id => story(day, id)?.long) && !story(day, 'markets')?.long, 'one write-up that keeps failing leaves enough calls for the others');
});

// ---------- The lens fact check, one sentence at a time ----------
{
  const lens = lensOf('geopol'), other = lensOf('behav');
  const source = 'Bryce Adams released a free map of Melbourne. It uses open street maps and live transport feeds. ' + 'The map covers 4,500 square kilometres. '.repeat(20);
  const para = name => `${name} shapes how a free map of Melbourne is seen. Bryce Adams used open street maps and live transport feeds. A shared map gives people a common picture of the place they live in. Free tools could let more people draw their own city, and that is worth something on its own. The map covers 4,500 square kilometres, which is a lot of ground for one person to describe.`;
  const block = l => ({ summary: 'A free map of Melbourne says something about who describes a city.', misses: 'It cannot see how much fun the map is to use.', positions: Object.fromEntries(l.positions.map(p => [p.key, [para(p.key)]])) });
  const legal = 'Adams faces severe exposure to digital rights disputes.';
  const go = async ({ bad = [], claims, repair = () => ({ lines: [] }), calls = 10, spotlight = null }) => {
    const frameworks = { geopol: block(lens), behav: block(other) };
    for (const text of bad) frameworks.geopol.positions.Constraints = [para('Constraints') + ' ' + text];
    const prompts = [];
    const out = await checkLenses({
      story: { id: 'tech' }, frameworks, lenses: [lens, other], spotlight, sourceText: source, callsLeft: () => calls - prompts.length, log: { log() {}, error() {} },
      generate: async prompt => { prompts.push(prompt); return /^Check these lens readings/.test(prompt) ? { claims: claims(prompt.split('LINES:')[1], prompts.length) } : repair(prompt); }
    });
    return { ...out, prompts, text: JSON.stringify(out.frameworks), before: frameworks };
  };
  const refuse = words => shown => shown.split('\n').filter(l => l.includes(words)).map(l => ({ n: parseInt(l, 10), sentence: l.replace(/^\d+\. \[[^\]]*\] /, ''), problem: 'The source does not say this.' }));
  const lineOf = p => Number(p.split('REFUSED:')[1].match(/"n":(\d+)/)[1]);

  const clean = await go({ claims: () => [] });
  check(clean.prompts.length === 1 && JSON.stringify(clean.frameworks) === JSON.stringify(clean.before), 'lenses that pass take one check and are kept word for word');
  const mended = await go({ bad: [legal], claims: refuse('digital rights'), repair: p => ({ lines: [{ n: lineOf(p), text: 'One person with open data could redraw a city.' }, { n: 1, text: 'A line nobody asked to change.' }] }) });
  check(!mended.text.includes('digital rights') && mended.text.includes('could redraw a city') && !mended.text.includes('nobody asked') && mended.prompts.length === 3, 'a made-up legal risk about a real person is refused, and only that sentence is mended');
  check(JSON.stringify(mended.frameworks.behav) === JSON.stringify(mended.before.behav) && mended.text.includes(para('Constraints')), 'the sentences and lenses that passed are untouched');
  const cut = await go({ bad: [legal], claims: refuse('Adams'), repair: p => ({ lines: JSON.parse(p.split('REFUSED:')[1].split('LINES:')[0]).map(c => ({ n: c.n, text: 'Adams wants to be famous.' })) }) });
  check(!cut.text.includes('Adams'), 'a sentence still refused after mending is cut');
  check(Object.values(cut.frameworks).every(f => Object.values(f.positions).every(t => t[0].split(' ').length >= 30)), 'every lens that is kept still has something to say');
  const thin = await go({ claims: shown => shown.split('\n').filter(l => l.includes('/ Constraints]')).map(l => ({ n: parseInt(l, 10), sentence: '', problem: 'Not in the source.' })) });
  check(!thin.frameworks.geopol && thin.why.geopol && thin.frameworks.behav, 'a lens with too little left is dropped with its reason, and the others stay');
  const silent = await go({ claims: () => undefined });
  check(!Object.keys(silent.frameworks).length && Object.keys(silent.why).length === 2, 'no answer from the lens check is not a pass');
  const lost = await go({ claims: () => [{ sentence: 'Words that are nowhere in these lenses at all.', problem: 'Wrong.' }] });
  check(!Object.keys(lost.frameworks).length, 'a lens claim that fits no sentence is never waved through');
  const figure = await go({ bad: [legal], claims: (shown, n) => n === 1 ? refuse('digital rights')(shown) : [], repair: p => ({ lines: [{ n: lineOf(p), text: 'Adams mapped 9,999 streets.' }] }) });
  check(!figure.text.includes('9,999') && !figure.text.includes('digital rights'), 'a mended sentence with a new figure is cut');
  const poor = await go({ bad: [legal], claims: refuse('digital rights'), calls: 1 });
  check(poor.prompts.length === 1 && !poor.text.includes('digital rights') && poor.frameworks.geopol, 'with no calls left to mend, the refused sentence is cut and the rest is kept');
  const spot = await go({ claims: refuse('/ spotlight]'), spotlight: { lens: 'geopol', position: 'Actors', text: 'Adams wants to beat the big studios at their own game in Melbourne.', fits: 'It fits.' } });
  check(spot.spotlight.trimmed && spot.spotlight.lens === 'geopol' && spot.frameworks.geopol, 'the main lens line is checked too, and a refused one is left out');
  check([mended.prompts[0], mended.prompts[1]].every(p => p.includes(LENS_REFUSED)), 'the lens check and the mending share one list of what is refused');
}

// ---------- One bad lens costs one lens ----------
check(!strayNumbers('It pays $6.00 a share, or 1,200 in all, and 7.50 more.', 'It pays $6 a share, or 1200 in all, and 7.5 more.').length && strayNumbers('It pays 6.05.', 'It pays 6.').join() === '6.05', '6.00 and 6 are the same number, and 6.05 is not');
check(!strayNumbers('Servers worth $19 million, and $143 million.', 'Servers worth $19.04m, and $142.8m.').length && strayNumbers('Prices rose 4 per cent, on 18 servers.', 'Prices rose 3.8 per cent, on $19.04m.').join() === '4,18', '$19.04m may be called $19 million, but 3.8 per cent is not 4');
{
  const lens = lensOf('behav');
  const near = 'Behav / Anchoring has 92 words and needs 60 to 90', far = 'Behav / Anchoring has 31 words and needs 60 to 90', factless = 'Behav / Herding needs a specific fact from the story';
  check(!lensRewrites([near]).length && lensRewrites([far]).length === 1 && lensRewrites([factless]).length === 1, 'a reading two words over does not cost another call');
  check(!lensStops([near, factless], lens).length && lensStops([far], lens).length === 1, 'one reading with no fact of its own does not blank the lens');
  check(lensStops([factless, factless.replace('Herding', 'Anchoring')], lens).length === 2 && lensStops(['Behav needs a specific fact from the story'], lens).length === 1, 'a lens where half the readings have no fact is still left out');
}
await withRoot(async root => {
  // On 28 December one figure in one lens threw away all eight of the insurance story's lenses, already checked and paid for.
  const f = basic();
  const g = model(itemsOf(f), { bend: text => {
    if (!/^(Write lens readings|Rewrite only)/.test(text) || !text.includes('(geopol)') || !text.includes('Albury')) return undefined;
    const line = text.match(/(?:Write only|Rewrite) these lenses: (.*)/)[1];
    const blocks = Object.fromEntries(FRAMEWORKS.filter(l => line.includes('(' + l.id + ')')).map(l => [l.id, lensBlock(l, 'Albury')]));
    blocks.geopol.positions.Actors += ' It pays 777 dollars.';
    return { frameworks: blocks, spotlight: { lens: 'behav', position: 'Anchoring', text: 'People in Albury remember the last promise when they hear a new one.', fits: 'habits of mind' } };
  } });
  const { day, lines } = await run(root, world(f), g);
  const s = day.stories.find(x => x.title.includes('Albury'));
  check(s && !s.frameworks.geopol && FRAMEWORKS.filter(l => l.id !== 'geopol').every(l => lensFilled(s.frameworks[l.id])), 'a wrong figure in one lens leaves out that lens and keeps the other seven');
  check(!lines.some(l => l.includes('kept its last saved version')), 'the story is not put back to how it was before its lenses');
});

// ---------- The self-check ----------
await withRoot(async root => {
  const notes = newNotes();
  const f = basic({ Gadgets: { topics: ['tech'], items: [item('tech', 'Cowra', { status: 403 })] } });
  const g = model(itemsOf(f));
  await run(root, world(f), g, imageRun({ lensGemini: g, notes, look: async ({ prompt }) => /comic panel/.test(prompt) ? { ...LOOK_OK, ok: false, lettering: true, seenText: 'S.L.' } : LOOK_OK }));
  const report = await selfCheck({ root, dateISO: DATE, notes, comicOn: true });
  const saved = await read(root, 'news-check.json');
  check(!report.ok && saved.dateISO === DATE && saved.stories === 3 && saved.gaps.map(x => x.what).join('|') === 'No tech story|No comic', 'the self-check names what is missing');
  check(/could not be opened/.test(saved.gaps[0].why) && /lettering/.test(saved.gaps[1].why), 'the self-check says why, in plain words');
  check(saved.leftOut.some(x => x.topic === 'tech' && /could not be read/.test(x.why)), 'the self-check lists the stories left out and the reasons');
});
await withRoot(async root => {
  const notes = newNotes();
  const f = basic();
  const g = model(itemsOf(f));
  await run(root, world(f), g, imageRun({ lensGemini: g, notes, look: async () => LOOK_OK }));
  const report = await selfCheck({ root, dateISO: DATE, notes, comicOn: true });
  check(report.ok && report.gaps.length === 0 && report.stories === 4, 'a full day has no gaps, so no alert');
  const day = await readDay(root);
  delete day.stories[0].frameworks.behav;
  check(findGaps(day, {}, { comicOn: true }).map(x => x.what).join() === 'The Behav lens is missing on the markets story', 'one missing lens is a gap');
  for (const s of day.stories) s.summary += ' Two people died.';
  delete day.comic;
  check(!findGaps(day, {}, { comicOn: true }).some(x => x.what === 'No comic'), 'a day of only sad stories is not told off for having no comic');
});
await withRoot(async root => {
  const report = await selfCheck({ root, dateISO: DATE, notes: newNotes(), stopped: 'The run stopped with an error.', comicOn: true });
  check(report.gaps.length === 5 && report.gaps.every(x => x.why), 'a run that crashed still reports every gap with a reason');
  check(findGaps(real.day, {}, { comicOn: true }).map(x => x.what).join('|') === 'No politics story|No tech story|The Behav lens is missing on the insurance story|No comic', 'on 24 December the self-check would have named all four gaps');
});

if (failures.length) {
  console.error('\n' + failures.length + ' check(s) failed');
  process.exit(1);
}
console.log('\nAll daily-gaps checks passed');
