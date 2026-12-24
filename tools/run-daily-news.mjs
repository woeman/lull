// Starts the daily news run. Kept apart from tools/daily-news.mjs so that file
// can finish loading before the picture stage imports it again.
import { appendFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newNotes, runDailyNews, sydneyDate } from './daily-news.mjs';
import { checkLines, selfCheck } from './daily-check.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const picturesOnly = process.argv.includes('--pictures-only') || process.env.PICTURES_ONLY === 'true' || process.env.PICTURES_ONLY === '1';
const notes = newNotes();
const dateISO = sydneyDate();
let result = { status: 'crashed' };
let stopped = '';
try { result = await runDailyNews({ picturesOnly, notes, dateISO }); }
catch (e) {
  stopped = 'The run stopped with an error.';
  console.error(e);
}
if (!picturesOnly) {
  // The check never costs the day its stories: if it breaks, the run carries on.
  try {
    const lines = checkLines(await selfCheck({ root, dateISO, notes, stopped }));
    for (const line of lines) console.log(line);
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.map((line, i) => (i ? '- ' : '') + line).join('\n') + '\n');
  } catch (e) { console.error('The self-check could not be saved. ' + (e.message || e)); }
}
if (['exists', 'saved', 'partial', 'markets-only', 'quota'].includes(result.status)) process.exit(0);
process.exit(1);
