// Four market numbers for LULL. Reads free public data and saves data/daily/markets.json.
// Gemini never supplies, guesses or rounds a number. Plain Node 20, no packages.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const UA = 'LullDailyNews/1.0 (+https://woeman.github.io/lull/)';

export const MEANINGS = {
  oil: {
    above: 'Brent crude is above its average over the past year, which tends to lift fuel costs here.',
    near: 'Brent crude is near its average over the past year, which tends to leave fuel costs close to recent levels.',
    below: 'Brent crude is below its average over the past year, which tends to ease fuel costs here.'
  },
  us10y: {
    above: 'The US 10-year yield is above its average over the past year, which tends to keep world borrowing costs firmer.',
    near: 'The US 10-year yield is near its average over the past year, which tends to leave world borrowing costs close to recent levels.',
    below: 'The US 10-year yield is below its average over the past year, which tends to ease world borrowing costs that Australian rates often follow.'
  },
  btc: {
    above: 'Bitcoin is above its average over the past year, so this volatile price is stronger than its recent year.',
    near: 'Bitcoin is near its average over the past year, so the price is close to where it has sat over that year.',
    below: 'Bitcoin is below its average over the past year, so this volatile price is weaker than its recent year.'
  },
  audusd: {
    above: 'The Australian dollar is above its average over the past year, which tends to make imports and overseas trips cost less in Australian dollars.',
    near: 'The Australian dollar is near its average over the past year, which tends to leave import and travel costs close to recent levels.',
    below: 'The Australian dollar is below its average over the past year, which tends to make imports and overseas trips dearer.'
  }
};

export const SPECS = {
  oil: {
    id: 'oil',
    name: 'Brent crude',
    unit: 'US dollars a barrel',
    source: 'US Energy Information Administration, via FRED',
    link: 'https://fred.stlouisfed.org/series/DCOILBRENTEU',
    min: 5,
    max: 300,
    maxJump: 0.25,
    bigAt: 3,
    bigKind: 'pct'
  },
  us10y: {
    id: 'us10y',
    name: 'US 10-year Treasury yield',
    unit: 'per cent',
    source: 'US Department of the Treasury',
    link: 'https://home.treasury.gov/policy-issues/financing-the-government/interest-rate-statistics',
    min: 0,
    max: 25,
    maxJump: 1,
    bigAt: 0.10,
    bigKind: 'points'
  },
  btc: {
    id: 'btc',
    name: 'Bitcoin',
    unit: 'US dollars',
    source: 'Powered by CoinGecko',
    link: 'https://www.coingecko.com/en/coins/bitcoin',
    min: 100,
    max: 2000000,
    maxJump: 0.4,
    bigAt: 5,
    bigKind: 'pct'
  },
  audusd: {
    id: 'audusd',
    name: 'Australian dollar',
    unit: 'US dollars for one Australian dollar',
    source: 'Board of Governors of the Federal Reserve System, via FRED',
    link: 'https://fred.stlouisfed.org/series/DEXUSAL',
    min: 0.2,
    max: 1.5,
    maxJump: 0.08,
    bigAt: 1,
    bigKind: 'pct'
  }
};

const round = (n, d) => {
  const f = 10 ** d;
  return Math.round((n + Number.EPSILON) * f) / f;
};

const decimals = id => (id === 'audusd' ? 4 : id === 'btc' ? 0 : 2);

export function levelFor(id, value, average, historyDays) {
  if (!Number.isFinite(value) || !Number.isFinite(average) || average === 0) return '';
  if (!Number.isFinite(historyDays) || historyDays < 274) return '';
  if (id === 'us10y') {
    const gap = value - average;
    if (Math.abs(gap) <= 0.10) return 'near';
    return gap > 0 ? 'above' : 'below';
  }
  const gap = Math.abs(value - average) / Math.abs(average);
  if (gap <= 0.02) return 'near';
  return value > average ? 'above' : 'below';
}

export function meaningFor(id, level) {
  return MEANINGS[id]?.[level] || '';
}

function cleanSeries(rows) {
  const out = [];
  for (const row of rows || []) {
    const date = String(row.date || '');
    const value = Number(row.value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(value)) continue;
    out.push({ date, value });
  }
  out.sort((a, b) => a.date.localeCompare(b.date));
  const dedup = [];
  for (const row of out) {
    if (dedup.length && dedup[dedup.length - 1].date === row.date) dedup[dedup.length - 1] = row;
    else dedup.push(row);
  }
  return dedup;
}

function daysBetween(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
}

function yearSlice(series, asOf) {
  const cut = new Date(Date.parse(asOf + 'T00:00:00Z') - 365 * 864e5).toISOString().slice(0, 10);
  return series.filter(r => r.date >= cut && r.date <= asOf);
}

export function weeklyYear(series, asOf) {
  const year = yearSlice(series, asOf);
  if (!year.length) return [];
  const points = [];
  let next = year[0].date;
  for (const row of year) {
    if (row.date >= next) {
      points.push({ date: row.date, value: row.value });
      const d = new Date(Date.parse(row.date + 'T00:00:00Z') + 7 * 864e5);
      next = d.toISOString().slice(0, 10);
    }
  }
  const last = year[year.length - 1];
  if (!points.length || points[points.length - 1].date !== last.date) points.push({ date: last.date, value: last.value });
  return points;
}

export function buildItem(id, rows, kept) {
  const spec = SPECS[id];
  const series = cleanSeries(rows);
  if (series.length < 2) throw new Error(id + ' has too little history');
  const latest = series[series.length - 1];
  const prev = series[series.length - 2];
  if (latest.value < spec.min || latest.value > spec.max) throw new Error(id + ' is outside a believable range');
  const jump = spec.bigKind === 'points' ? Math.abs(latest.value - prev.value) : Math.abs(latest.value - prev.value) / Math.abs(prev.value);
  if (jump > spec.maxJump) throw new Error(id + ' moved too far from the previous value to trust');
  const year = yearSlice(series, latest.date);
  const historyDays = daysBetween(year[0].date, latest.date);
  const values = year.map(r => r.value);
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  const d = decimals(id);
  const value = round(latest.value, d);
  const previousValue = round(prev.value, d);
  const change = round(value - previousValue, id === 'btc' ? 0 : d);
  const changePct = id === 'us10y' ? null : round((change / previousValue) * 100, 2);
  const level = levelFor(id, latest.value, average, historyDays);
  const move = id === 'us10y' ? Math.abs(change) : Math.abs(changePct);
  const big = move >= spec.bigAt;
  return {
    id,
    name: spec.name,
    value,
    unit: spec.unit,
    asOf: latest.date,
    previous: { value: previousValue, date: prev.date },
    change,
    changePct,
    yearAverage: round(average, d),
    yearLow: round(Math.min(...values), d),
    yearHigh: round(Math.max(...values), d),
    level,
    meaning: meaningFor(id, level),
    year: weeklyYear(series, latest.date).map(p => ({ date: p.date, value: round(p.value, d) })),
    source: spec.source,
    link: spec.link,
    big,
    why: ''
  };
}

export function keepLast(id, kept) {
  if (!kept || kept.id !== id || !Number.isFinite(Number(kept.value)) || !kept.asOf) return null;
  return { ...kept, why: kept.why || '' };
}

async function getText(url, fetchImpl) {
  const r = await fetchImpl(url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(url + ' returned ' + r.status);
  return r.text();
}

function parseFred(csv) {
  const rows = [];
  for (const line of String(csv).split(/\r?\n/).slice(1)) {
    const [date, raw] = line.split(',');
    if (!date || raw === undefined || raw === '' || raw === '.') continue;
    rows.push({ date, value: Number(raw) });
  }
  return rows;
}

function parseTreasury(csv) {
  const lines = String(csv).split(/\r?\n/).filter(Boolean);
  const header = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
  const idx = header.findIndex(h => h === '10 Yr');
  if (idx < 0) throw new Error('Treasury file has no 10-year column');
  const rows = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(',');
    const m = String(cols[0] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) continue;
    const date = m[3] + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0');
    const value = Number(cols[idx]);
    if (!Number.isFinite(value)) continue;
    rows.push({ date, value });
  }
  return rows;
}

function parseBitcoin(json) {
  const data = JSON.parse(json);
  const rows = [];
  for (const pair of data.prices || []) {
    const date = new Date(pair[0]).toISOString().slice(0, 10);
    rows.push({ date, value: Number(pair[1]) });
  }
  return rows;
}

export async function loadSeries(id, fetchImpl, now = new Date()) {
  if (id === 'oil') return parseFred(await getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=DCOILBRENTEU', fetchImpl));
  if (id === 'audusd') return parseFred(await getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXUSAL', fetchImpl));
  if (id === 'btc') return parseBitcoin(await getText('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=365&interval=daily', fetchImpl));
  if (id === 'us10y') {
    const year = now.getUTCFullYear();
    const parts = [];
    for (const y of [year - 1, year]) {
      const url = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/' + y + '/all?type=daily_treasury_yield_curve&field_tdr_date_value=' + y + '&page&_format=csv';
      parts.push(...parseTreasury(await getText(url, fetchImpl)));
    }
    return parts;
  }
  throw new Error('unknown market id ' + id);
}

export async function readMarkets(root) {
  try { return JSON.parse(await readFile(join(root, 'data/daily/markets.json'), 'utf8')); }
  catch { return { updated: '', items: [] }; }
}

export async function refreshMarkets(opts = {}) {
  const root = opts.root || join(dirname(fileURLToPath(import.meta.url)), '..');
  const fetchImpl = opts.fetchImpl || fetch;
  const now = opts.now || new Date();
  const log = opts.log || console;
  const previous = opts.previous || await readMarkets(root);
  const prevById = Object.fromEntries((previous.items || []).map(it => [it.id, it]));
  const items = [];
  const notes = [];
  for (const id of ['oil', 'us10y', 'btc', 'audusd']) {
    try {
      const rows = opts.series?.[id] || await loadSeries(id, fetchImpl, now);
      items.push(buildItem(id, rows));
    } catch (e) {
      const kept = keepLast(id, prevById[id]);
      notes.push(id + ': ' + (e.message || e));
      log.error?.('Market source failed for ' + id + '. ' + (e.message || e));
      if (kept) items.push(kept);
    }
  }
  const file = { updated: now.toISOString(), items };
  await mkdir(join(root, 'data/daily'), { recursive: true });
  await writeFile(join(root, 'data/daily/markets.json'), JSON.stringify(file, null, 2) + '\n');
  return { file, notes };
}

export function checkMarkets(file) {
  const errors = [];
  if (!file || !Array.isArray(file.items)) return ['markets file is missing items'];
  for (const id of ['oil', 'us10y', 'btc', 'audusd']) {
    const item = file.items.find(it => it.id === id);
    if (!item) { errors.push(id + ' is missing'); continue; }
    if (!Number.isFinite(item.value)) errors.push(id + ' has no value');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.asOf || '')) errors.push(id + ' has no source date');
    if (item.level && !['above', 'near', 'below'].includes(item.level)) errors.push(id + ' has a bad level');
    if (item.level && item.meaning !== meaningFor(id, item.level)) errors.push(id + ' meaning does not match its level');
    if (id === 'us10y' && item.changePct != null) errors.push('the 10-year change must not be stored as per cent');
    if (!item.big && item.why) errors.push(id + ' has a why line without a big move');
  }
  return errors;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const result = await refreshMarkets();
  if (!result.file.items.length) process.exit(1);
}
