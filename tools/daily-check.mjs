// The news run checks itself: what is missing today, and why. The answer is saved in
// data/daily/news-check.json, where the outside timer reads it and emails Will if there is a gap.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FRAMEWORKS, TOPICS, isSadStory, lensFilled } from './daily-news.mjs';
import { COMIC_ON } from './daily-pictures.mjs';

const NAMES = { markets: 'markets', politics: 'politics', tech: 'tech', insurance: 'insurance' };
const plain = (text, max = 260) => String(text || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export function findGaps(day, notes = {}, { comicOn = COMIC_ON, stopped = '' } = {}) {
  const gaps = [];
  const add = (what, why, fallback) => gaps.push({ what, why: plain(why || stopped || fallback) });
  const stories = day?.stories || [];
  for (const { id } of TOPICS) {
    const story = stories.find(s => s.id === id);
    if (!story) { add('No ' + NAMES[id] + ' story', notes.empty?.[id], 'The run stopped before it was written.'); continue; }
    if (!story.long?.paragraphs?.length) add('No full story for ' + NAMES[id], notes.long?.[id], 'It was not written in this run.');
    const blank = FRAMEWORKS.filter(lens => !lensFilled(story.frameworks?.[lens.id]));
    if (blank.length === FRAMEWORKS.length) add('No lenses on the ' + NAMES[id] + ' story', notes.lens?.[id + '.' + blank[0].id], 'No paid lens call was left, or Gemini could not be reached.');
    else for (const lens of blank) add('The ' + lens.name + ' lens is missing on the ' + NAMES[id] + ' story', notes.lens?.[id + '.' + lens.id], 'No paid lens call was left for it.');
  }
  // On a day of only sad stories the rules leave the comic out, so that is not a gap.
  const light = stories.some(s => !isSadStory([s.title, s.summary, s.why].filter(Boolean).join(' ')));
  if (comicOn && light && !day.comic?.panels?.length) add('No comic', notes.pictures?.log?.skipped, notes.pictures?.reason ? 'The picture stage was skipped: ' + notes.pictures.reason + '.' : 'The picture stage did not finish.');
  if (comicOn && !stories.length) add('No comic', '', 'There was no story to draw.');
  return gaps;
}

export async function selfCheck({ root, dateISO, notes, stopped = '', now = new Date(), comicOn }) {
  const file = name => join(root, 'data/daily', name);
  const load = async name => { try { return JSON.parse(await readFile(file(name), 'utf8')); } catch { return null; } };
  const day = await load(dateISO + '.json');
  const lens = await load('lens-calls.json');
  const pictures = await load('pictures.json');
  const gaps = findGaps(day, notes, { comicOn, stopped });
  const report = {
    dateISO,
    checkedAt: now.toISOString(),
    ok: gaps.length === 0,
    stories: day?.stories?.length || 0,
    gaps,
    used: { paidLensCalls: lens?.dateISO === dateISO ? lens.count : 0, pictures: pictures?.dateISO === dateISO ? pictures.count : 0 },
    leftOut: (notes?.turnedDown || []).slice(0, 120).map(row => ({ topic: row.topic, title: plain(row.title, 140), source: plain(row.source, 60), why: plain(row.why, 160) }))
  };
  await mkdir(join(root, 'data/daily'), { recursive: true });
  await writeFile(file('news-check.json'), JSON.stringify(report, null, 2) + '\n');
  return report;
}

export function checkLines(report) {
  if (report.ok) return ['Self-check: all four stories, every lens and the comic are there.'];
  return ['Self-check: ' + report.gaps.length + (report.gaps.length === 1 ? ' gap.' : ' gaps.'), ...report.gaps.map(gap => gap.what + '. ' + gap.why)];
}
