// Branch-only trial: writes today's missing lenses with the new limits, on the free key only. Nothing is committed.
import { readFile, writeFile } from 'node:fs/promises';
import { createGemini, LENS_MAX_OUTPUT_TOKENS, LENS_TIMEOUT_MS, newNotes, runDailyNews } from './daily-news.mjs';
const dateISO = '2026-12-26';
const path = new URL('../data/daily/' + dateISO + '.json', import.meta.url);
await writeFile(new URL('../data/daily/lens-calls.json', import.meta.url), JSON.stringify({ dateISO, count: 0 }));
const lensGemini = createGemini({ apiKey: process.env.GEMINI_API_KEY, fetchImpl: fetch, maxOutputTokens: LENS_MAX_OUTPUT_TOKENS, timeoutMs: LENS_TIMEOUT_MS });
const before = JSON.parse(await readFile(path, 'utf8'));
const notes = newNotes();
const result = await runDailyNews({ dateISO, imageKey: '', lensGemini, notes, comic: false });
const after = JSON.parse(await readFile(path, 'utf8'));
console.log('RESULT ' + result.status + ' missing ' + JSON.stringify(after.missing) + ' ' + JSON.stringify(notes.lens) + ' lens calls ' + lensGemini.calls() + ' ' + JSON.stringify(lensGemini.tokens()));
for (const s of after.stories) {
  const old = before.stories.find(x => x.id === s.id);
  const fresh = Object.fromEntries(Object.entries(s.frameworks || {}).filter(([id]) => !old.frameworks?.[id]));
  console.log('JSON ' + s.id + ' ' + JSON.stringify({ frameworks: fresh, spotlight: old.spotlight ? undefined : s.spotlight }));
}
