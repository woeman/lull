// Checks Bubble Gauge's rules, its written lines and what happens when something breaks. Needs no network and no key.
//   node tests/bubble-gauge-check.mjs
import { cp, mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAX_REQUESTS, checkFile, checkLine, evidenceFor, findLinks, plan, quarterValue, readGauges, repeated, runBubbleGauge, verdict } from '../tools/bubble-gauge.mjs';
import { ANGLES, ECONOMISTS, GAUGES, stageFor } from '../tools/bubble-bank.mjs';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'), daily = join(HERE, 'data/daily');
let failed = 0; const ok = (yes, what) => { console.log((yes ? 'ok   ' : 'FAIL ') + what); if (!yes) failed++; };
const json = async p => JSON.parse(await readFile(p, 'utf8')), copy = x => JSON.parse(JSON.stringify(x));
const quiet = { log() {}, error() {} };
const ledger = await json(join(daily, 'bubble-ledger.json'));
// A day on which every reading counts, whatever the real ones say by now.
const DAY = '2026-12-24', fresh = copy(ledger); for (const r of [...Object.values(fresh.readings), ...Object.values(fresh.other)]) r.until = '2027-12-31';
const later = n => new Date(Date.parse(DAY) + n * 864e5).toISOString().slice(0, 10);

/* Readings, colours and the verdict */
ok(GAUGES.every(g => ['puffed', 'leak'].every(s => ledger.readings[g.id + '.' + s])), 'every gauge has both its readings in the ledger');
ok(Object.values(ledger.readings).every(r => r.say && r.when && r.asOf && r.until && r.sources.length && r.sources.every(s => /^https:\/\//.test(s.link))), 'every reading has words, a period, an end date and a source');
const all = readGauges(fresh, DAY); ok(all.every(g => g.colour !== 'none'), 'fresh readings give every gauge a colour');
const old = copy(fresh); old.readings['chips.leak'].until = later(-1); const chips = readGauges(old, DAY).find(g => g.id === 'chips');
ok(chips.colour === 'none' && chips.label === 'No reading' && /too old/.test(chips.leak.why), 'an out-of-date reading takes the colour away and says why');
const gone = copy(fresh); delete gone.readings['loans.puffed']; ok(readGauges(gone, DAY).find(g => g.id === 'loans').colour === 'none', 'a missing reading takes the colour away');
const bare = copy(fresh); bare.readings['sales.puffed'].sources = []; ok(readGauges(bare, DAY).find(g => g.id === 'sales').colour === 'none', 'a reading with no source counts for nothing');
const thin = copy(fresh); for (const k of ['chips.leak', 'loans.puffed', 'sales.puffed']) delete thin.readings[k];
ok(verdict(readGauges(thin, DAY)).stage === null, 'seven readings out of ten give no verdict'); ok(verdict(all).stage !== null, 'ten out of ten do');
ok([[0, 0, 'calm'], [2, 1, 'calm'], [3, 0, 'frenzy'], [5, 1, 'frenzy'], [5, 2, 'wobble'], [3, 3, 'wobble'], [5, 4, 'shakeout'], [0, 5, 'shakeout'], [1, 2, 'settling']].every(([p, l, want]) => stageFor(p, l) === want), 'the count of gauges gives the right stage');

/* Quarters worked out from the year so far */
const rows = [{ start: '2026-01-01', end: '2026-06-30', val: 100 }, { start: '2026-01-01', end: '2026-09-30', val: 170 }];
ok(quarterValue(rows, '2026-09-30') === 70, 'three months are worked out from nine less six');
ok(quarterValue([...rows, { start: '2026-07-01', end: '2026-09-30', val: 71 }], '2026-09-30') === 71, 'a reported quarter is used as it is'); ok(quarterValue(rows, '2026-12-31') === null, 'a quarter nobody has reported is left alone');

/* The words */
const evidence = ['Three buyers made up 36% of sales. (quarter to 25 October 2026)'], line = (t, o = {}) => checkLine(t, { min: 5, max: 60, evidence, ...o });
ok(!line('In the quarter to October, three buyers made up 36% of what was sold.').length, 'a fair line passes');
ok(line('In the quarter to October, three buyers made up 63% of what was sold.').some(f => /not in its evidence/.test(f)), 'a figure from nowhere is refused');
ok(line('Three buyers made up 36% of everything that was sold.').some(f => /which month/.test(f)), 'a figure with no month or quarter is refused');
ok(line('You should sell the shares before other people work it out.').some(f => /advice/.test(f)), 'advice is refused'); ok(line('The whole thing is about to burst, and soon.').some(f => /future/.test(f)), 'a prediction is refused');
ok(line('Robert Shiller would look at the story people tell each other.', { economist: ECONOMISTS.find(e => e.id === 'minsky') }).length >= 2, 'the wrong economist is refused');
ok(repeated('three buyers made up a third of all the sales', ['three buyers made up a third of all the sales']) === 1, 'a line said before is noticed');

/* Forty days running */
const log = { days: [] }; let dull = 0, few = 0, same = 0; const angles = new Set();
for (let i = 0; i < 40; i++) {
  const d = later(i), p = plan({ dateISO: d, gauges: all, links: {}, log }), who = [...p.gauges.map(g => g.economist?.id), p.end.id].filter(Boolean), was = log.days.at(-1);
  if (new Set(p.gauges.map(g => g.angle)).size < 5) dull++; if (who.length < 3 || new Set(who).size < who.length) few++; if (was && who.every(w => was.economists.includes(w))) same++;
  p.gauges.forEach(g => angles.add(g.id + g.angle)); log.days.push({ dateISO: d, economists: who });
}
ok(!dull, 'the five gauges come at it five different ways every day'); ok(angles.size === 5 * ANGLES.length, 'every gauge gets every angle'); ok(!few, 'each day has at least three different economists'); ok(!same, 'the same economists never come two days running');
ok(new Set(log.days.flatMap(d => d.economists)).size === ECONOMISTS.length, 'every economist gets a turn');

/* Links to the news */
const day = { dateISO: DAY, stories: [{ id: 'tech', title: 'Nvidia chips pile up', summary: 'x', why: 'y' }, { id: 'markets', title: 'Car loans rise', summary: 'x', why: 'y' }] };
ok(findLinks(day, null, DAY).chips?.[0].id === 'tech', 'a chip story is linked to Chips'); ok(!findLinks(day, null, DAY).loans, 'a loan story that is not about AI is left out'); ok(!Object.keys(findLinks({ ...day, dateISO: later(-1) }, null, DAY)).length, 'yesterday\'s story is never called today\'s');

/* Whole mornings, in a spare folder */
async function morning(gemini, change, dateISO = later(1), fetchImpl = null) {
  const root = await mkdtemp(join(tmpdir(), 'bubble-')), dir = join(root, 'data/daily'); await mkdir(dir, { recursive: true });
  const l = copy(fresh); change?.(l); await writeFile(join(dir, 'bubble-ledger.json'), JSON.stringify(l)); await cp(join(daily, 'bubble-log.json'), join(dir, 'bubble-log.json'));
  return { ...await runBubbleGauge({ root, dateISO, gemini, fetchImpl, log: quiet }), dir };
}
let calls = 0; const down = { generate: async () => { calls++; throw new Error('429'); } }, nonsense = { generate: async p => { calls++; return p.startsWith('You are a strict') ? { claims: [] } : { lines: GAUGES.map(g => ({ id: g.id, text: 'It will crash! 999%' })) }; } };
const a = await morning(down); ok(a.status === 'saved' && a.byRule.length === 6 && !checkFile(a.file).length, 'with Gemini down, the page is still written, by rule'); ok(calls === 1, 'and it stops asking');
calls = 0; const b = await morning(nonsense); ok(b.byRule.length === 6 && !JSON.stringify(b.file).includes('999%'), 'lines that fail the checks never reach the page'); ok(calls <= MAX_REQUESTS, 'it stays inside its limit of requests');
const c = await morning(null, l => { l.readings['chips.puffed'].until = later(0); }); ok(c.file.gauges[1].colour === 'none' && c.stale.includes('Chips'), 'a stale gauge is greyed out on the page and named in the job\'s log');
const e = await morning(null, null, later(1), async () => { throw new Error('offline'); }); ok(e.status === 'saved' && JSON.stringify((await json(join(e.dir, 'bubble-ledger.json'))).readings) === JSON.stringify(fresh.readings), 'when a source cannot be reached, the last reading stays');
const bad = copy(a.file); bad.gauges[0].puffed.sources = []; ok(checkFile(bad).length > 0, 'a file with a colour and no source is refused'); ok(!checkFile(await json(join(daily, 'bubble.json'))).length, 'the file on the page now passes');
ok(evidenceFor(all[0], { links: [] }, null).length >= 3, 'the writer is given its evidence');

/* The timer */
const yml = await readFile(join(HERE, '.github/workflows/daily-news.yml'), 'utf8'), at = yml.indexOf('Write today\'s Bubble Gauge'), part = yml.slice(at);
ok(at > yml.indexOf('pages/builds') && at > yml.lastIndexOf('tools/daily-news.mjs'), 'the job runs after the news is saved and published'); ok((part.match(/continue-on-error: true/g) || []).length === 2, 'and cannot fail the news'); ok(!/GEMINI_IMAGE_KEY/.test(part), 'and never sees the paid key');

console.log(failed ? '\n' + failed + ' Bubble Gauge checks failed' : '\nAll Bubble Gauge checks passed'); process.exitCode = failed ? 1 : 0;
