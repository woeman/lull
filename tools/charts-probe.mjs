// Temporary: prints what each source offers so the real fetcher can be written against it.
import { gzipSync } from 'node:zlib';
const all = {};
await Promise.all(['f1.1', 'f6', 'd1', 'd2', 'c1', 'c4', 'c5', 'c6', 'e2', 'e13', 'g1', 'g2', 'g3', 'g4', 'h1', 'h2', 'h3', 'h4', 'h5', 'i1', 'i2', 'i5', 'a6-data-from-1984'].map(async f => {
  const n = f.includes('data') ? f : f + '-data';
  try { const r = await fetch(`https://www.rba.gov.au/statistics/tables/csv/${n}.csv`, { headers: { 'user-agent': 'LullCharts/1.0 (+https://woeman.github.io/lull/)' }, signal: AbortSignal.timeout(60000) }); all[f] = r.ok ? await r.text() : String(r.status); } catch (e) { all[f] = String(e); }
}));
const z = gzipSync(JSON.stringify(all)).toString('base64');
console.log('SIZE', z.length); for (let i = 0; i < z.length; i += 4000) console.log('Z|' + z.slice(i, i + 4000));
