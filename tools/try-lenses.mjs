// Branch-only trial: runs the stricter lens check over today's saved lenses and prints the result. Saves nothing.
import { readFile } from 'node:fs/promises';
import { FRAMEWORKS, checkLenses, createGemini, readArticle } from './daily-news.mjs';
const day = JSON.parse(await readFile(new URL('../data/daily/2026-12-25.json', import.meta.url), 'utf8'));
const gemini = createGemini({ apiKey: process.env.GEMINI_API_KEY, fetchImpl: fetch, log: console });
await Promise.all(day.stories.map(async story => {
  const page = await readArticle(story.link, fetch);
  if (!page.ok) { console.log('UNREAD ' + story.id + ' ' + page.reason); return; }
  let used = 0;
  const out = await checkLenses({
    story, frameworks: story.frameworks, lenses: FRAMEWORKS, spotlight: story.spotlight?.trimmed ? null : story.spotlight,
    sourceText: [story.title, page.text].join('\n'), callsLeft: () => 5 - used, log: console,
    generate: (prompt, schema) => { used++; return gemini.generate(prompt, schema); }
  });
  console.log('RESULT ' + story.id + ' ' + Object.keys(out.frameworks).length + ' of 8 lenses kept, ' + used + ' calls ' + JSON.stringify(out.why));
  console.log('JSON ' + story.id + ' ' + JSON.stringify({ frameworks: out.frameworks, spotlight: out.spotlight }));
}));
