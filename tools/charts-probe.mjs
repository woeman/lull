// Temporary: prints what each source offers so the real fetcher can be written against it.
const get = async (u, h = {}) => { try { const r = await fetch(u, { headers: { 'user-agent': 'LullCharts/1.0 (+https://woeman.github.io/lull/)', ...h }, signal: AbortSignal.timeout(60000) }); return [r.status, await r.text()]; } catch (e) { return [0, String(e)]; } };
const say = (...x) => console.log(...x);
const abs = [['CPI', '1+2+3.10001.10+20.50.M+Q'], ['LF', 'M13+M9+M12.3.1599.20.AUS.M'], ['ANA_AGG', '..20.AUS.Q'], ['WPI', '3+1.THRPEB.7.TOT.20.AUS.Q'], ['ERP_Q', '1+3.3.TOT.AUS.Q'], ['RES_DWELL_ST', '..Q'], ['BIRTHS_SUMMARY', '..AUS.A'], ['BA_GCCSA', '1.9.TOT.100.10.AUS.M'], ['AWE', '.....AUS.H'], ['HSI_M', '7.TOT.CUR.20.AUS.M']];
for (const [f, k] of abs) {
  const [s, t] = await get(`https://data.api.abs.gov.au/rest/data/ABS,${f}/${k}?startPeriod=2025&detail=full`, { accept: 'application/vnd.sdmx.data+csv;labels=both' });
  const L = t.split(/\r?\n/); say('## ABS', f, k, s, L.length); say(L[0]?.slice(0, 500)); const seen = new Set();
  for (const l of L.slice(1).reverse()) { const key = l.replace(/,(19|20)\d\d(-\w+)?[:,].*/, ''); if (key && !seen.has(key) && seen.size < 30) { seen.add(key); say(l.slice(0, 330)); } }
}
const [fs, ft] = await get('https://data.api.abs.gov.au/rest/dataflow/ABS?detail=allstubs', { accept: 'application/json, application/vnd.sdmx.structure+json' });
say('## flows', fs, ft.length); try { const j = JSON.parse(ft); const l = j.data?.dataflows || Object.values(j.references || {}); say(l.map(f => f.id + '=' + (f.name || f.names?.en)).filter(x => /price|wage|labour|national acc|popul|birth|dwell|overseas|earn|spend|alcohol|lending|building app|motor/i.test(x)).join('\n').slice(0, 9000)); } catch (e) { say(ft.slice(0, 500)); }
for (const f of ['f1.1', 'f5', 'f6', 'd1', 'd2', 'e2', 'c1', 'c1.1', 'c2', 'c4', 'c5', 'c6', 'a6', 'b2', 'i2']) {
  const [s, t] = await get(`https://www.rba.gov.au/statistics/tables/csv/${f}-data.csv`); const L = t.split(/\r?\n/).filter(x => x.replace(/,/g, '').trim());
  say('## RBA', f, s, L.length); if (s !== 200) continue; for (const l of [...L.slice(0, 12), ...L.slice(-1)]) say(l.slice(0, 1500));
}
const bls = await fetch('https://api.bls.gov/publicAPI/v1/timeseries/data/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seriesid: ['LNS14000000', 'CUUR0000SA0', 'APU0000708111', 'APU0000717311', 'APU000074714', 'APU0000702111', 'CES0500000003'], startyear: '2017', endyear: '2026' }) }).then(r => r.json()).catch(e => ({ e: String(e) }));
say('## BLS', bls.status, bls.message, (bls.Results?.series || []).map(s => s.seriesID + ' ' + s.data.length + ' ' + JSON.stringify(s.data[0])).join('\n'));
const [ts, tt] = await get('https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/1990/all?type=daily_treasury_yield_curve&field_tdr_date_value=1990&page&_format=csv'); say('## UST', ts, tt.slice(0, 300));
