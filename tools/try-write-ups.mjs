// Branch-only trial: writes today's four full stories again with the new rules and prints them. Saves nothing.
import { readFile } from 'node:fs/promises';
import { createGemini, isSadStory, longText, readArticle, writeLongRead } from './daily-news.mjs';
const day = JSON.parse(await readFile(new URL('../data/daily/2026-12-25.json', import.meta.url), 'utf8'));
const gemini = createGemini({ apiKey: process.env.GEMINI_API_KEY, fetchImpl: fetch, log: console });
for (const story of [...day.stories].reverse()) {
  const page = await readArticle(story.link, fetch);
  if (!page.ok) { console.log('UNREAD ' + story.id + ' ' + page.reason); continue; }
  const text = [story.title, page.text].join('\n');
  const before = gemini.calls();
  let why = '';
  const long = await writeLongRead({
    gemini, story, sources: [{ name: story.source, link: story.link, text }], sad: isSadStory(text + ' ' + story.title + ' ' + story.summary),
    callsLeft: () => Math.min(40 - gemini.calls(), 10 + before - gemini.calls() + 1), log: console, apiKey: process.env.GEMINI_API_KEY, failed: x => { why = x; }
  });
  console.log('RESULT ' + story.id + ' ' + (long ? long.words + ' words' : 'none. ' + why) + ', ' + (gemini.calls() - before) + ' calls');
  if (long) { console.log('JSON ' + story.id + ' ' + JSON.stringify(long)); }
}
