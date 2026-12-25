// Branch-only trial: puts the mended lenses in a copy of today's file, blanks all of insurance's and one of markets',
// and lets the real news run write the blank ones again on the free key. Nothing is committed.
import { readFile, writeFile } from 'node:fs/promises';
import { newNotes, runDailyNews } from './daily-news.mjs';
const dateISO = '2026-12-25';
const path = new URL('../data/daily/' + dateISO + '.json', import.meta.url);
const mended = JSON.parse(await readFile(new URL('./try-lenses-data.json', import.meta.url), 'utf8'));
const day = JSON.parse(await readFile(path, 'utf8'));
for (const story of day.stories) {
  if (story.id === 'insurance') { delete story.frameworks; delete story.spotlight; } else story.frameworks = mended[story.id].frameworks;
}
day.complete = false;
day.missing = ['markets.lenses', 'insurance.lenses'];
await writeFile(path, JSON.stringify(day, null, 2) + '\n');
const notes = newNotes();
const result = await runDailyNews({ dateISO, now: new Date('2026-12-25T10:00:00Z'), imageKey: '', notes, comic: false });
const after = JSON.parse(await readFile(path, 'utf8'));
console.log('RESULT ' + result.status + ' missing ' + JSON.stringify(after.missing) + ' ' + JSON.stringify(notes.lens));
for (const story of after.stories) console.log('RESULT ' + story.id + ' ' + Object.keys(story.frameworks || {}).length + ' lenses');
for (const id of ['markets', 'insurance']) { const s = after.stories.find(x => x.id === id); console.log('JSON ' + id + ' ' + JSON.stringify({ frameworks: id === 'markets' ? { game: s.frameworks?.game } : s.frameworks, spotlight: s.spotlight })); }
