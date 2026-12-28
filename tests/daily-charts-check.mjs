// Checks the charts and the chart of the day without going online: the reader, the safety rules, the planning and the saved files.
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARTS } from '../tools/charts/list.mjs';
import { FACTS, factFor, tieFor } from '../tools/charts/facts.mjs';
import { blsRows, checkCharts, planDays, rbaColumn, refreshCharts, sydneyDate, thin, treasuryRows, trouble, yearOnYear } from '../tools/daily-charts.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = async f => JSON.parse(await readFile(join(root, 'data/daily', f), 'utf8'));
let bad = 0; const ok = (t, name) => { if (!t) bad++; console.log((t ? 'ok   ' : 'FAIL ') + name); }, throws = f => { try { f(); return false; } catch { return true; } };
const quiet = { error() {} };

// ---------- Reading ----------
const csv = 'F9 A TABLE\nTitle,One,Two\nSource,ABS / RBA,CANSTAR data; RBA\nSeries ID,AAA,BBB\n31/03/2026,1.5,9\n30-Jun-2026,,8\n30/09/2026,2.5,7\n,,\n';
ok(JSON.stringify(rbaColumn(csv, 'AAA', ['ABS, RBA'])) === '[["2026-03-31",1.5],["2026-09-30",2.5]]', 'a table column is read, both kinds of date, and an empty cell is skipped');
ok(throws(() => rbaColumn(csv, 'BBB', ['RBA'])), 'a column that belongs to a private company is refused');
ok(throws(() => rbaColumn(csv, 'ZZZ', ['RBA'])), 'a column that is not there is refused');
ok(JSON.stringify(treasuryRows('Date,"2 Yr","10 Yr"\n12/02/2026,4.8,5\n12/01/2026,4.7,4.9\n', ['2 Yr', '10 Yr'])) === '[["2026-12-01",4.7,4.9],["2026-12-02",4.8,5]]', 'the Treasury file is read oldest first');
ok(JSON.stringify(blsRows({ data: [{ year: '2026', period: 'M02', value: '4.1' }, { year: '2026', period: 'M01', value: '-' }, { year: '2025', period: 'M13', value: '4' }] })) === '[["2026-02-28",4.1]]', 'a missing month and a yearly average are skipped');
ok(yearOnYear([['2025-01-31', 200], ['2026-01-31', 207]])[0][1] === 3.5, 'a yearly change is worked out from the index');
const L = { min: 0, max: 10, atLeast: 2 }, good = [['2026-01-31', 1], ['2026-02-28', 2]];
ok(!trouble(L, good, good, '2026-03-05'), 'good figures pass');
ok(trouble(L, [...good, ['2026-03-01', 99]], good, '2026-03-05') && trouble(L, [...good, ['2027-03-01', 2]], good, '2026-03-05') && trouble(L, good.slice(0, 1), good, '2026-03-05') && trouble(L, [['2025-01-31', 1], ['2025-02-28', 1]], good, '2026-03-05') && trouble(L, [...good].reverse(), good, '2026-03-05'), 'wild, future, missing, old and jumbled figures are all refused');
const many = Array.from({ length: 900 }, (_, i) => [new Date(Date.UTC(1950, i, 1)).toISOString().slice(0, 10), i === 451 ? 50 : i % 7]), few = thin(many, 120, p => p[0] === many[77][0]);
ok(few.length < 200 && few.includes(many[451]) && few.includes(many[77]) && few[0] === many[0] && few.at(-1) === many.at(-1) && few.every(p => many.includes(p)), 'a thinned chart keeps its peak, its marks and its ends, and invents nothing');

// ---------- The saved files ----------
const file = await read('charts.json'), daily = await read('chart-of-the-day.json'), today = daily.days.find(d => d.title).date, S = Object.fromEntries(file.charts.flatMap(c => c.lines.map(l => [l.id, l.points])));
ok(!checkCharts(file, daily, today).length, 'the saved files pass their own check'); ok(file.charts.length === CHARTS.length, 'every chart has its figures');
ok(CHARTS.every(c => c.shows.length < 220 && c.matters.length < 220), 'every chart is explained briefly');
ok(!/[\u2013\u2014]|!/.test(CHARTS.map(c => c.shows + c.matters + c.title).join('')), 'the words keep to the house style');
const cards = FACTS.map(f => factFor(f, S, file.charts, today)).filter(Boolean);
ok(cards.length >= 40, cards.length + ' of ' + FACTS.length + ' facts are true today'); ok(new Set(FACTS.map(f => f.id)).size === FACTS.length, 'no two facts share a name');
ok(cards.every(c => c.title.length <= 60 && c.fact.length <= 260 && !/NaN|undefined|null|Infinity|\d{5,}/.test(c.title + c.fact)), 'every fact is short and has no holes');
ok(cards.every(c => c.marks.every(m => S[m.line]?.some(p => p[0] === m.date))), 'every mark sits on a real point');
ok(factFor({ id: 'x', chart: 'inflation', make: () => false }, S, file.charts, today) === null, 'a fact that is no longer true stays silent');

// ---------- Planning ----------
const ahead = daily.days.filter(d => d.date >= today);
ok(ahead.length >= 30 && ahead.every((d, i) => !i || Date.parse(d.date) - Date.parse(ahead[i - 1].date) === 864e5), 'the days ahead have no gap');
ok(new Set(ahead.map(d => d.id)).size === ahead.length && ahead.every((d, i) => !i || d.chart !== ahead[i - 1].chart), 'nothing repeats in the days ahead, and no chart runs twice in a row');
let plan = { days: [] }; const shown = []; for (let n = 0; n < 120; n++) { const t = new Date(Date.parse('2027-02-01') + n * 864e5).toISOString().slice(0, 10); plan = { days: await planDays({ S, charts: file.charts, before: plan, today: t }) }; shown.push(plan.days.find(d => d.date === t).id); }
const rest = shown.map((id, i) => i - shown.lastIndexOf(id, i - 1)).filter((g, i) => shown.lastIndexOf(shown[i], i - 1) >= 0 && i); ok(Math.min(...rest) >= 40, 'over 120 days a fact rests at least 40 before it returns (shortest was ' + Math.min(...rest) + ')');
const rba = { id: 'markets', title: 'Reserve Bank lifts the cash rate again', summary: 'The RBA raised interest rates.', why: '' };
// These start from an empty plan: the saved one may already have a story on today's chart, which a later run rightly keeps.
const fresh = { days: [] }, tied = await planDays({ S, charts: file.charts, before: fresh, today, stories: [rba] }), t0 = tied.find(d => d.date === today); ok(t0.chart === 'cash-rate' && t0.story?.title === rba.title, 'a story about the cash rate brings up the cash rate');
ok((await planDays({ S, charts: file.charts, before: { days: tied }, today, stories: [] })).find(d => d.date === today).story?.title === rba.title, 'a later run the same day keeps it');
ok(!(await planDays({ S, charts: file.charts, before: fresh, today, stories: [{ id: 'tech', title: 'A new phone goes on sale', summary: 'It folds.', why: '' }] })).find(d => d.date === today).story, 'a story about something else is left alone');
const story = (title, summary = '') => ({ title, summary, why: '' });
ok(!tieFor('unemployment', story('US unemployment rises as Australian shares fall')) && !tieFor('inflation', story('Inflation climbs in Japan')) && !tieFor('cash-rate', story('Reserve Bank of New Zealand cuts the cash rate')) && !tieFor('mortgage', story('Three killed in Sydney fire', 'The home loan rate was not involved.')), 'the wrong country, or a sad story, never gets a chart');
ok(tieFor('unemployment', story('Australian unemployment falls to 4.2%')) && tieFor('us-inflation', story('US inflation cools')) && tieFor('approvals', story('Sydney misses its housing target')), 'the right country does');

// ---------- When a source fails ----------
const dir = await mkdtemp(join(tmpdir(), 'charts-')); await mkdir(join(dir, 'data/daily'), { recursive: true });
await writeFile(join(dir, 'data/daily/charts.json'), JSON.stringify(file)); await writeFile(join(dir, 'data/daily/chart-of-the-day.json'), JSON.stringify(daily));
const down = await refreshCharts({ root: dir, now: new Date(today + 'T02:00:00Z'), log: quiet, fetchImpl: async () => { throw new Error('no connection'); } });
ok(down.file.charts.length === file.charts.length && JSON.stringify(down.file.charts.map(c => c.lines)) === JSON.stringify(file.charts.map(c => c.lines)), 'with every source down, the last figures and their dates stay');
ok(down.notes.length >= CHARTS.length, 'and each one says so in the log');
const wild = await refreshCharts({ root: dir, now: new Date(today + 'T02:00:00Z'), log: quiet, sources: { got: { unemployment: S.unemployment.map((p, i, a) => i === a.length - 1 ? [p[0], 480] : p) }, notes: [] } });
ok(wild.file.charts.find(c => c.id === 'unemployment').lines[0].points.at(-1)[1] === S.unemployment.at(-1)[1], 'a wild figure is not published');
ok(sydneyDate(new Date('2026-12-24T14:00:00Z')) === '2026-12-25', 'the day turns over at midnight in Sydney');

// ---------- The morning job ----------
const job = await readFile(join(root, '.github/workflows/daily-news.yml'), 'utf8'), step = job.split('- name:').find(s => s.includes('tools/daily-charts.mjs')) || '';
ok(step.includes('continue-on-error: true') && step.includes('timeout-minutes: 5') && !/secrets\./.test(step), 'the charts can\u2019t hold up the news, and use no key');
ok(job.indexOf('tools/run-daily-news.mjs') < job.indexOf('tools/daily-charts.mjs') && job.indexOf('tools/daily-charts.mjs') < job.indexOf('git add data/daily'), 'they run after the stories and before the save');
console.log(bad ? '\n' + bad + ' chart checks FAILED' : '\nAll chart checks passed'); process.exit(bad ? 1 : 0);
