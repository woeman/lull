// The charts page and the chart of the day. Reads free public tables and saves two files:
//   data/daily/charts.json            every chart, with its whole history
//   data/daily/chart-of-the-day.json  the next few weeks of daily charts, for Lull and Gaffa
// No AI and no key. Every figure is read from its source, and every sentence with a figure in it is put
// together here from those figures. Plain Node 20, no packages. docs/daily-charts.md explains the rest.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CHARTS, EXTRAS } from './charts/list.mjs';
import { FACTS, factFor, tieFor } from './charts/facts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'LullDailyCharts/1.0 (+https://woeman.github.io/lull/)';
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const AHEAD = 35;       // days planned ahead, so a run of missed mornings still leaves a new chart each day
const REST = 40;        // a fact rests at least this many days before it comes back
const day = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const sydneyDate = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

// ---------- Reading the sources ----------
async function text(url, o, fetchImpl) {
  const r = await fetchImpl(url, { ...o, headers: { 'user-agent': UA, ...(o?.headers || {}) }, signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(url + ' returned ' + r.status);
  return r.text();
}
function cells(line) {
  const out = []; let s = '', q = false;
  for (const c of line) { if (c === '"') q = !q; else if (c === ',' && !q) { out.push(s.trim()); s = ''; } else s += c; }
  out.push(s.trim()); return out;
}
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function isoDate(s) {
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/); const k = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  return k < 0 ? '' : m[3] + '-' + String(k + 1).padStart(2, '0') + '-' + m[1].padStart(2, '0');
}
// One column of a Reserve Bank table. Each column names the owner of its figures in the "Source" row. If that is not
// who we expect, the column is refused, so a figure that belongs to a private company can never slip in.
export function rbaColumn(csv, id, owners) {
  const rows = String(csv).replace(/^\ufeff/, '').split(/\r?\n/).map(cells), row = n => rows.find(r => r[0] === n) || [];
  const k = row('Series ID').indexOf(id); if (k < 1) throw new Error(id + ' is not in the table');
  const owner = (row('Source')[k] || '').replace(/\s*[;,/]\s*/g, ', ');
  if (!owners.includes(owner)) throw new Error(id + ' now says its source is "' + owner + '", so it was not used');
  return rows.map(r => [isoDate(r[0]), r[k] === '' || r[k] == null ? NaN : Number(r[k])]).filter(p => p[0] && Number.isFinite(p[1]));
}
export function treasuryRows(csv, columns) {
  const lines = String(csv).split(/\r?\n/).filter(Boolean).map(cells), at = columns.map(c => lines[0].indexOf(c));
  if (at.includes(-1)) throw new Error('the Treasury file has no column called ' + columns[at.indexOf(-1)]);
  return lines.slice(1).map(r => { const m = r[0].match(/^(\d\d)\/(\d\d)\/(\d{4})$/); return m && [m[3] + '-' + m[1] + '-' + m[2], ...at.map(i => r[i] === '' ? NaN : Number(r[i]))]; }).filter(r => r && r.slice(1).every(Number.isFinite)).sort((a, b) => a[0] < b[0] ? -1 : 1);
}
const lastOfMonth = rows => [...new Map(rows.map(r => [r[0].slice(0, 7), r])).values()];
const monthEnd = (y, m) => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
export function blsRows(series) {
  return (series?.data || []).filter(d => /^M(0\d|1[0-2])$/.test(d.period) && Number.isFinite(Number(d.value)) && d.value !== '-').map(d => [monthEnd(+d.year, +d.period.slice(1)), Number(d.value)]).sort((a, b) => a[0] < b[0] ? -1 : 1);
}
const merge = (old, fresh) => [...new Map([...(old || []), ...fresh]).entries()].sort((a, b) => a[0] < b[0] ? -1 : 1);
const tidy = v => Math.round(v * 1e4) / 1e4;

// Reads everything the charts need. Each source is on its own: one that fails leaves the others alone.
export async function readSources({ fetchImpl = fetch, saved = {}, now = new Date() } = {}) {
  const got = {}, notes = [], all = [...CHARTS.flatMap(c => c.lines), ...EXTRAS], year = now.getUTCFullYear();
  const fail = (lines, e) => { for (const l of lines) notes.push(l.id + ': ' + (e.message || e)); };
  const tables = Map.groupBy ? Map.groupBy(all.filter(l => l.table), l => l.table) : all.filter(l => l.table).reduce((m, l) => m.set(l.table, [...(m.get(l.table) || []), l]), new Map());
  await Promise.all([...tables].map(async ([table, lines]) => {
    let csv; try { csv = await text('https://www.rba.gov.au/statistics/tables/csv/' + table + '.csv', null, fetchImpl); } catch (e) { return fail(lines, e); }
    for (const l of lines) try { got[l.id] = rbaColumn(csv, l.series, l.owners).filter(p => !l.since || p[0] >= l.since).slice(-(l.keep || 0)).map(([d, v]) => [d, l.scale ? tidy(v * l.scale) : v]); } catch (e) { fail([l], e); }
  }));
  const ust = all.filter(l => l.treasury);
  if (ust.length) try {
    // The whole history is read once. After that only this year and last year are.
    const have = saved[ust[0].id] || [], first = have.length > 300 ? year - 1 : 1990, rows = [];
    for (let y = first; y <= year; y += 6) rows.push(...(await Promise.all(Array.from({ length: Math.min(6, year - y + 1) }, (_, i) => text('https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/' + (y + i) + '/all?type=daily_treasury_yield_curve&field_tdr_date_value=' + (y + i) + '&page&_format=csv', null, fetchImpl)))).flatMap(t => treasuryRows(t, ust[0].treasury)));
    const recent = lastOfMonth(rows.sort((a, b) => a[0] < b[0] ? -1 : 1)).map(r => [r[0], tidy(r[2] - r[1])]);
    for (const l of ust) got[l.id] = [...have.filter(p => p[0].slice(0, 7) < recent[0][0].slice(0, 7)), ...recent];
  } catch (e) { fail(ust, e); }
  const bls = all.filter(l => l.bls);
  if (bls.length) try {
    const raw = saved.bls || {}, full = bls.every(l => (raw[l.bls] || []).length > 100), next = { ...raw };
    for (let y = full ? year - 3 : 1950; y <= year; y += 10) {
      const j = JSON.parse(await text('https://api.bls.gov/publicAPI/v1/timeseries/data/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seriesid: bls.map(l => l.bls), startyear: String(y), endyear: String(Math.min(year, y + 9)) }) }, fetchImpl));
      if (j.status !== 'REQUEST_SUCCEEDED') throw new Error('the US Bureau of Labor Statistics said ' + (j.message?.[0] || j.status));
      for (const s of j.Results?.series || []) next[s.seriesID] = merge(next[s.seriesID], blsRows(s));
    }
    got.bls = next;
    for (const l of bls) got[l.id] = l.yearOnYear ? yearOnYear(next[l.bls]) : next[l.bls];
  } catch (e) { fail(bls, e); }
  return { got, notes };
}
export function yearOnYear(rows) {
  const by = new Map(rows.map(r => [r[0].slice(0, 7), r[1]]));
  return rows.map(([d, v]) => { const was = by.get((+d.slice(0, 4) - 1) + d.slice(4, 7)); return was ? [d, Math.round((v / was - 1) * 1000) / 10] : null; }).filter(Boolean);
}

// ---------- Deciding whether to trust a fresh reading ----------
export function trouble(line, fresh, saved, today) {
  if (!fresh?.length) return 'nothing was read';
  if (fresh.some(p => !ISO.test(p[0]) || !Number.isFinite(p[1]))) return 'a figure or a date could not be read';
  if (fresh.some((p, i) => i && p[0] <= fresh[i - 1][0])) return 'the dates are out of order';
  const last = fresh.at(-1);
  if (last[0] > day(today, 7)) return 'the newest figure is dated in the future';
  const wild = fresh.find(p => p[1] < line.min || p[1] > line.max); if (wild) return wild[1] + ' on ' + wild[0] + ' is outside a believable range';
  if (fresh.length < (line.atLeast || 24)) return 'only ' + fresh.length + ' figures came back';
  if (saved?.length && fresh.length < saved.length * 0.95) return 'only ' + fresh.length + ' figures came back, and ' + saved.length + ' are saved';
  if (saved?.length && last[0] < saved.at(-1)[0]) return 'the newest figure is older than the saved one';
  return '';
}

// ---------- Putting the files together ----------
const readJson = async f => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return null; } };
export async function refreshCharts(o = {}) {
  const root = o.root || ROOT, now = o.now || new Date(), today = sydneyDate(now), log = o.log || console;
  const dir = join(root, 'data/daily'), old = await readJson(join(dir, 'charts.json')), before = await readJson(join(dir, 'chart-of-the-day.json'));
  const saved = {}; for (const c of old?.charts || []) for (const l of c.lines) saved[l.id] = l.points;
  const perYear = CHARTS.flatMap(c => c.lines).filter(l => l.bls); saved.bls = Object.fromEntries(perYear.map(l => [l.bls, l.yearOnYear ? old?.raw?.[l.bls] : saved[l.id]]).filter(x => x[1]));
  const { got, notes } = o.sources || await readSources({ fetchImpl: o.fetchImpl, saved, now });
  const S = {}, checked = {};
  for (const c of CHARTS) for (const l of c.lines) {
    const why = got[l.id] ? trouble(l, got[l.id], saved[l.id], today) : '';
    if (got[l.id] && !why) { S[l.id] = got[l.id]; checked[l.id] = today; }
    else { if (why) notes.push(l.id + ': ' + why); if (saved[l.id]) S[l.id] = saved[l.id]; checked[l.id] = (old?.charts || []).flatMap(x => x.lines).find(x => x.id === l.id)?.checked || ''; }
  }
  for (const l of EXTRAS) if (got[l.id]) { const why = trouble(l, got[l.id], null, today); if (why) notes.push(l.id + ': ' + why); else S[l.id] = got[l.id]; }
  for (const n of notes) log.error?.('Chart source kept its last figures. ' + n);
  // A chart with a line missing is left off until every line has been read once.
  const charts = CHARTS.filter(c => c.lines.every(l => S[l.id])).map(c => ({
    id: c.id, group: c.group, title: c.title, kind: c.kind || 'line', unit: c.unit, every: c.every, shows: c.shows, matters: c.matters, terms: c.terms || [], note: c.note ? c.note(S) || old?.charts?.find(x => x.id === c.id)?.note || '' : '',
    source: c.source, link: c.link, licence: c.licence || '', fred: c.fred || '',
    lines: c.lines.map(l => ({ id: l.id, name: l.name, checked: checked[l.id], points: S[l.id] }))
  }));
  if (!charts.length) throw new Error('no chart could be read, so nothing was saved');
  const file = { updated: now.toISOString(), charts, raw: Object.fromEntries(perYear.filter(l => l.yearOnYear).map(l => [l.bls, (got.bls || saved.bls)[l.bls]])) };
  const plan = await planDays({ S, charts, before, today, stories: await storiesFor(dir, today) });
  const wanted = new Set(plan.filter(d => d.date >= today).map(d => d.chart)), marked = new Set(plan.flatMap(d => (d.marks || []).map(m => m.line + m.date)));
  const daily = { updated: now.toISOString(), days: plan, charts: Object.fromEntries(charts.filter(c => wanted.has(c.id)).map(c => [c.id, { title: c.title, kind: c.kind, unit: c.unit, every: c.every, shows: c.shows, matters: c.matters, source: c.source, link: c.link, licence: c.licence, fred: c.fred, lines: c.lines.map(l => ({ id: l.id, name: l.name, points: thin(l.points, 130, p => marked.has(l.id + p[0])) })) }])) };
  const errors = checkCharts(file, daily, today); if (errors.length) throw new Error('the charts did not pass their own check: ' + errors.join('; '));
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'charts.json'), pack(file)); await writeFile(join(dir, 'chart-of-the-day.json'), pack(daily));
  return { file, daily, notes };
}
// One line for each point list, so the saved files stay small and a day's change is easy to read.
const pack = x => JSON.stringify(x, null, 1).replace(/\[\s+"([^"\n]*)",\s+(-?[\d.e+-]+)\s+\]/g, '["$1",$2]').replace(/\],\s+\["/g, '],["') + '\n';
async function storiesFor(dir, today) {
  const d = await readJson(join(dir, today + '.json')); if (d?.dateISO !== today) return [];
  return (d.stories || []).map(s => ({ id: s.id || '', title: s.title || '', summary: s.summary || '', why: s.why || '' })).filter(s => s.title);
}

// Fewer points for a small picture. Every point kept is a real one: each stretch keeps its highest and its lowest.
export function thin(points, most, must = () => false) {
  if (points.length <= most) return points;
  const keep = new Set([0, points.length - 1]), step = points.length / (most / 2);
  for (let i = 0; i < points.length; i += step) { const a = Math.floor(i), b = Math.min(points.length, Math.floor(i + step)); let hi = a, lo = a; for (let k = a; k < b; k++) { if (points[k][1] > points[hi][1]) hi = k; if (points[k][1] < points[lo][1]) lo = k; } keep.add(hi).add(lo); }
  points.forEach((p, i) => { if (must(p)) keep.add(i); });
  return [...keep].sort((a, b) => a - b).map(i => points[i]);
}

// ---------- The chart of the day ----------
// Days already shown stay as they were. Days ahead are drawn from the facts that are true today, longest rested first.
export async function planDays({ S, charts, before, today, stories = [] }) {
  const past = (before?.days || []).filter(d => d.date < today).slice(-REST), used = new Map(past.map(d => [d.id, d.date])), days = [];
  const ok = FACTS.map(f => ({ f, card: factFor(f, S, charts, today) })).filter(x => x.card), order = new Map(FACTS.map((f, i) => [f.id, i]));
  const set = before?.days?.find(d => d.date === today), keep = set && ok.find(x => x.f.id === set.id);
  for (let n = 0; n < AHEAD; n++) {
    const date = day(today, n), recent = [...past, ...days].slice(-3).map(d => d.chart);
    const rested = x => { const u = used.get(x.f.id); return u ? (Date.parse(date) - Date.parse(u)) / 864e5 : 9999; };
    let pick = n === 0 ? keep : null, story = n === 0 && keep ? set.story || null : null;
    // A story only takes today's place, and only when it is plainly about the same figure.
    if (n === 0 && !story) for (const x of [...ok].sort((a, b) => rested(b) - rested(a) || order.get(a.f.id) - order.get(b.f.id))) {
      const s = rested(x) > 13 && stories.find(s => tieFor(x.card.chart, s)); if (s) { pick = x; story = { id: s.id, title: s.title }; break; }
    }
    pick ||= [...ok].sort((a, b) => (rested(b) >= REST) - (rested(a) >= REST) || recent.includes(a.card.chart) - recent.includes(b.card.chart) || (rested(a) >= REST ? 0 : rested(b) - rested(a)) || order.get(a.f.id) - order.get(b.f.id))[0];
    if (!pick) break;
    used.set(pick.f.id, date); days.push({ date, ...pick.card, ...(story ? { story } : {}) });
  }
  // Yesterday and before keep only what is needed to know when each fact last ran.
  return [...past.map(d => ({ date: d.date, id: d.id, chart: d.chart })), ...days];
}

export function checkCharts(file, daily, today) {
  const e = [];
  for (const c of file.charts) {
    if (!c.title || !c.shows || !c.matters || !c.source || !/^https:\/\//.test(c.link)) e.push(c.id + ' is missing its words or its source');
    for (const l of c.lines) if (!l.points?.length || l.points.some(p => !ISO.test(p[0]) || !Number.isFinite(p[1]))) e.push(l.id + ' has a bad point');
  }
  const ahead = daily.days.filter(d => d.date >= today);
  if (ahead[0]?.date !== today) e.push('there is no chart for today');
  for (const d of ahead) { if (!d.title || !d.fact || !daily.charts[d.chart]?.lines?.length) e.push(d.date + ' is incomplete'); if (/NaN|undefined|null|Infinity/.test(d.title + d.fact)) e.push(d.id + ' has a hole in its sentence'); }
  if (new Set(ahead.map(d => d.date)).size !== ahead.length) e.push('a day is planned twice');
  return e;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { const r = await refreshCharts(); const t = r.daily.days.find(d => d.date === sydneyDate()); console.log(r.file.charts.length + ' charts saved. Today: ' + t.title + (t.story ? ' (goes with "' + t.story.title + '")' : '')); }
  catch (e) { console.error('The charts were not changed. ' + (e.message || e)); process.exitCode = 1; }
}
