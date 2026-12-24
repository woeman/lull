// Temporary: reads the remaining sources once so the real fetcher can be written against them.
import { gzipSync } from 'node:zlib';
const ua = { 'user-agent': 'LullCharts/1.0 (+https://woeman.github.io/lull/)' }, all = {};
const txt = async (k, u) => { try { const r = await fetch(u, { headers: ua, signal: AbortSignal.timeout(60000) }); all[k] = r.ok ? await r.text() : String(r.status); } catch (e) { all[k] = String(e); } };
const ust = async y => txt('ust' + y, `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${y}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${y}&page&_format=csv`);
await Promise.all([txt('a2', 'https://www.rba.gov.au/statistics/tables/csv/a2-data.csv'), txt('f1', 'https://www.rba.gov.au/statistics/tables/csv/f1-data.csv')]);
for (let y = 1990; y <= 2026; y += 6) await Promise.all([0, 1, 2, 3, 4, 5].map(k => y + k).filter(v => v <= 2026).map(ust));
for (let y = 1950; y <= 2026; y += 10) { const r = await fetch('https://api.bls.gov/publicAPI/v1/timeseries/data/', { method: 'POST', headers: { 'content-type': 'application/json', ...ua }, body: JSON.stringify({ seriesid: ['LNS14000000', 'CUUR0000SA0', 'APU0000708111', 'APU0000717311', 'APU000074714'], startyear: String(y), endyear: String(Math.min(2026, y + 9)) }) }).then(r => r.json()).catch(e => ({ status: String(e) })); all['bls' + y] = JSON.stringify(r); console.log('BLS', y, r.status, r.message?.[0] || ''); }
const z = gzipSync(JSON.stringify(all)).toString('base64');
console.log('SIZE', z.length); for (let i = 0; i < z.length; i += 4000) console.log('Z|' + z.slice(i, i + 4000));
