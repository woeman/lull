// Smoke test for Lull Encyclopedia. Run with `npm test` after `npm install`
// (and `npx playwright install chromium` the first time).
// Set CHROME_PATH to use an installed Chrome instead of Playwright's browser.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = 'http://localhost:' + server.address().port;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };
const watch = page => { const errors = []; page.on('pageerror', e => errors.push(e.message)); return errors; };
const globe = page => page.waitForFunction("document.querySelector('.earth-globe')", null, { timeout: 120000 });

try {
  { // Every station opens, and the Earth atlas is fetched only when the globe opens.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
    await page.goto(base + '/index.html?stations', { waitUntil: 'load' });
    check(await page.locator('#hologram').count() === 1, 'anatomy model on first load');
    check(!loaded.has('earth-atlas.js') && !loaded.has('boundaries-1.js'), 'Earth atlas not downloaded with the page');
    for (const tab of ['chemistry', 'physics', 'anatomy']) { await page.click('#tab-' + tab); await page.waitForTimeout(800); }
    await page.click('#tab-geography'); await globe(page);
    check(loaded.has('earth-atlas.js'), 'Earth atlas downloaded when the globe opens');
    for (let i = 0; i < 6; i++) await page.click('.atlas-zoom button[aria-label="Zoom in"]');
    await page.waitForTimeout(4000);
    check(loaded.has('boundaries-1.js'), 'boundary packs downloaded on zoom');
    await page.click('[data-geo="flags"]'); await page.waitForTimeout(800);
    check(errors.length === 0, 'no script errors' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // Stations are grouped into bays, and the arrow keys still move through every station.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage();
    await page.goto(base + '/index.html?stations', { waitUntil: 'load' });
    const bays = await page.$$eval('.tab-bay', bays => bays.map(b => b.querySelector('.bay-label').textContent + ':' + [...b.querySelectorAll('[role=tab]')].map(t => t.dataset.mode).join(',')));
    check(bays[0].startsWith('Life:anatomy,biology') && bays[1].startsWith('Matter & Energy:chemistry,physics') && bays[2].startsWith('Earth & Space:geography,geology,astronomy') && bays[3].startsWith('Reason:mathematics,philosophy') && bays[4].startsWith('Society:history,economics'), 'stations grouped by science: ' + bays.join(' | '));
    await page.focus('#tab-anatomy'); await page.keyboard.press('End'); await page.keyboard.press('ArrowRight');
    check(await page.evaluate("document.activeElement.id") === 'tab-anatomy', 'tab keys wrap across bays');
    await ctx.close();
  }
  { // An experiment can send the globe to a site before the atlas has arrived.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    await page.goto(base + '/index.html#noon-shadow', { waitUntil: 'load' }); await page.waitForTimeout(1000);
    await page.getByText('See this place on the globe').first().click(); await globe(page);
    check(errors.length === 0, 'the noon shadow experiment opens the globe' + (errors.length ? ': ' + errors.join('; ') : ''));
    await page.evaluate("geographyMode='flags'; showModule('anatomy'); showModule('geography'); visitPlace('FRA',true)");
    await page.waitForTimeout(2500);
    check((await page.locator('#atlas-record').innerText()).includes('France'), 'flag quiz travels to the answer');
    await ctx.close();
  }
  { // No story wording anywhere: every station, every experiment, the notebook and the other pages.
    const story = /quen(?![a-z])|spaceship|starship|aliens?\b|terran|hologram|shipboard|aboard|on board|vessel.s travels|amber signal|quiet buoy|prudence|uplink|intergram|(lull|quen) observatory/i;
    // An old saved "illustrated" choice must not bring the ship back.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    await ctx.addInitScript(() => { try { localStorage.setItem('lull.view', 'illustrated'); localStorage.setItem('lull-theme', 'archive'); } catch {} });
    const seen = async name => { const text = await page.evaluate("document.body.innerText + document.title"), hit = text.match(story); check(!hit, 'no story wording: ' + name + (hit ? ' (' + hit[0] + ')' : '')); };
    await page.goto(base + '/index.html?view=illustrated', { waitUntil: 'load' });
    check(/Lull Encyclopedia/.test(await page.title()), 'the stations page is called Lull Encyclopedia');
    for (const tab of await page.$$eval('[role=tab][data-mode]', t => t.map(x => x.dataset.mode))) { await page.click('#tab-' + tab); await page.waitForTimeout(tab === 'geography' ? 4000 : 1500); await seen(tab); }
    // Links to the experiments keep their first addresses.
    for (const key of ['amber-signal', 'quiet-buoy', 'missing-moon', 'noon-shadow', 'listening-cabinet', 'torn-ensign', 'borrowed-note', 'white-fragment', 'third-tremor']) {
      await page.goto(base + '/index.html?p=' + key + '#' + key, { waitUntil: 'load' }); await page.waitForTimeout(700);
      check((await page.locator('#dossier h2').innerText()).endsWith('?'), key + ' opens as a plain question');
      await seen(key);
    }
    await page.click('.field-journal-port'); await page.click('[data-field="journal-cases"]');
    check(await page.locator('.field-journal .field-file').count() === 9, 'the notebook lists nine experiments');
    await seen('notebook');
    for (const file of ['home', 'stations', 'learn', 'profile']) { await page.goto(base + '/' + file + '.html', { waitUntil: 'load' }); await page.waitForTimeout(1500); await seen(file); }
    await page.goto(base + '/bookshelf.html', { waitUntil: 'load' }); await page.waitForURL('**/home.html');
    check(true, 'the old bookshelf address goes to Home');
    check(errors.length === 0, 'no script errors' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // A failed download offers a retry.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage();
    let block = true; await page.route('**/elevation.js*', r => block ? r.abort() : r.continue());
    await page.goto(base + '/index.html?stations', { waitUntil: 'load' });
    await page.click('#tab-geography'); await page.getByText('Try again').waitFor({ timeout: 60000 });
    block = false; await page.getByText('Try again').click(); await globe(page);
    check(true, 'retry after a failed atlas download');
    await ctx.close();
  }
  { // The Progress page records study and counts experiments saved before it existed.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    await ctx.addInitScript(() => { if (!localStorage.getItem('lull.field.noon-shadow')) localStorage.setItem('lull.field.noon-shadow', '{"complete":true}'); });
    await page.goto(base + '/index.html?stations', { waitUntil: 'load' });
    await page.click('#tab-chemistry'); await page.waitForTimeout(800);
    await page.selectOption('#element-select', '10'); await page.waitForTimeout(500);
    await page.click('.field-journal-port'); await page.click('[data-field="journal-progress"]');
    const text = await page.locator('.field-journal').innerText();
    check(/elements studied\s*2 \/ 118/.test(text), 'progress counts studied elements');
    check(/Experiments done\s*1 \/ 9/.test(text), 'progress counts an experiment done before tracking');
    await page.locator('.profile-recent .field-file', { hasText: 'Sodium' }).click(); await page.waitForTimeout(500);
    check(await page.evaluate("mode") === 'chemistry' && (await page.locator('#element-select').inputValue()) === '10', 'recently explored link returns to the element');
    await page.reload({ waitUntil: 'load' });
    check(await page.evaluate("JSON.parse(localStorage.getItem('lull.profile')).element.includes('Na')"), 'profile survives a reload');
    check(errors.length === 0, 'no script errors on the Progress page' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // The mass spectrometer sweeps a sample, reads its base peak, and the answer check accepts the right compound.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    await page.goto(base + '/index.html#mass-spectrometer', { waitUntil: 'load' }); await page.waitForTimeout(1000);
    check(await page.locator('[data-experiment="massspec"][aria-pressed="true"]').count() === 1, 'mass spectrometer opens from its address');
    await page.evaluate(() => { const r = document.querySelector('input[aria-label="Sweep time"]'); r.value = 2; r.dispatchEvent(new Event('input')); });
    await page.getByRole('button', { name: 'Scan the sample' }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('.physics-meter dd')].some(d => d.textContent === 'm/z 18'), null, { timeout: 20000 }).catch(() => {});
    check(await page.evaluate(() => [...document.querySelectorAll('.physics-meter dd')].some(d => d.textContent === 'm/z 18')), 'water sample has its base peak at m/z 18');
    await page.selectOption('.field-finding select', 'water'); await page.click('[data-field="mass-check"]');
    check((await page.locator('.field-finding .signal-result').innerText()).includes('Right'), 'sample check accepts water');
    check(errors.length === 0, 'no script errors on the mass spectrometer' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // Astronomy loads on first visit, draws with WebGL (or Canvas 2D on request) and reports to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('astronomy.js') || loaded.has('astronomy-data.js');
      await page.click('#tab-astronomy'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('astronomy-data.js'), 'astronomy data loads only when the station opens' + query);
      check(await page.evaluate("stationSession.webgl") === !query, 'astronomy renderer is ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('.astro-record select', 'Mars'); await page.waitForTimeout(300);
      check((await page.locator('#dossier').innerText()).includes('Olympus Mons'), 'planet facts shown' + query);
      for (const view of ['sky', 'moon', 'system']) { await page.click('[data-astro="' + view + '"]'); await page.waitForTimeout(900); }
      const box = await page.locator('#stage canvas').boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 30, { steps: 5 }); await page.mouse.up();
      check(await page.evaluate("JSON.parse(localStorage.getItem('lull.profile')||'{}').astronomy?.includes('planet:Mars') || lullProfile.data.astronomy.includes('planet:Mars')"), 'astronomy progress recorded' + query);
      check(errors.length === 0, 'no script errors in Astronomy' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Geology loads on first visit, every view draws, and taps report to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('geology.js') || loaded.has('geology-data.js');
      await page.click('#tab-geology'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('geology-data.js') && await page.evaluate("stationSession.webgl") === !query, 'geology loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('.astro-record select', '0'); await page.waitForTimeout(300);
      check((await page.locator('#dossier').innerText()).includes('Hawaiian hotspot'), 'volcano facts shown' + query);
      for (const view of ['layers', 'cycle', 'time']) {
        await page.click('[data-geology="' + view + '"]'); await page.waitForTimeout(900);
        const box = await page.locator('#stage canvas').boundingBox();
        await page.mouse.click(box.x + box.width * (view === 'time' ? .29 : view === 'layers' ? .2 : .5), box.y + box.height * (view === 'cycle' ? .18 : .5));
        await page.waitForTimeout(300);
      }
      const seen = await page.evaluate("lullProfile.data.geology");
      check(seen.includes('volcano:Kīlauea') && seen.some(id => id.startsWith('layer:')) && seen.some(id => id.startsWith('time:')), 'geology progress recorded' + query + ': ' + seen.join(', '));
      check(errors.length === 0, 'no script errors in Geology' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Biology loads on first visit, translates its gene correctly, and reports to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('biology.js');
      await page.click('#tab-biology'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('biology.js') && await page.evaluate("stationSession.webgl") === !query, 'biology loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('.astro-record select', 'Mitochondria'); await page.waitForTimeout(300);
      check((await page.locator('#dossier').innerText()).includes('ATP'), 'organelle facts shown' + query);
      await page.click('[data-biology="dna"]'); await page.waitForTimeout(900);
      check(await page.evaluate("document.querySelector('.dna-protein').textContent") === 'MVHLTPEEKSAVTALWGKVNVDEVGGEALGR', 'HBB gene translates to beta-globin' + query);
      await page.getByText('Sickle-cell variant').click(); await page.waitForTimeout(300);
      check(await page.evaluate("document.querySelector('.dna-protein').textContent.slice(0, 8)") === 'MVHLTPVE', 'sickle-cell variant changes Glu to Val' + query);
      await page.click('[data-biology="eco"]'); await page.waitForTimeout(900);
      const box = await page.locator('#stage canvas').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height * .7);
      check(await page.evaluate("lullProfile.data.biology.length") >= 3, 'biology progress recorded' + query);
      check(errors.length === 0, 'no script errors in Biology' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Mathematics loads on first visit, builds correct solids and conics, and reports to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('mathematics.js');
      await page.click('#tab-mathematics'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('mathematics.js') && await page.evaluate("stationSession.webgl") === !query, 'mathematics loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      const counts = await page.evaluate("Object.entries(lullStations.mathematics._test.SOLIDS).map(([k,s])=>k+':'+s.verts.length+'/'+s.edges.length+'/'+s.faces.length).join(' ')");
      check(counts === 'Tetrahedron:4/6/4 Cube:8/12/6 Octahedron:6/12/8 Dodecahedron:20/30/12 Icosahedron:12/30/20' + '', 'Platonic solids have the right vertices, edges and faces' + query + (query ? '' : ': ' + counts));
      check(await page.evaluate("['Circle','Ellipse','Parabola','Hyperbola'].join()===[0,30,60,80].map(lullStations.mathematics._test.conicFor).join()"), 'plane tilt gives the right conic' + query);
      await page.selectOption('.astro-record select', 'Paraboloid'); await page.waitForTimeout(900);
      check((await page.locator('#dossier').innerText()).includes('x² + y²'), 'surface facts shown' + query);
      for (const view of ['solid', 'conic', 'calc']) { await page.click(`[data-maths="${view}"]`); await page.waitForTimeout(900); }
      const calcText = await page.locator('#dossier').innerText(); check(/slope there/i.test(calcText), 'calculus view shows the slope' + query + (/slope there/i.test(calcText) ? '' : ': ' + calcText.slice(0, 200)));
      check(await page.evaluate("lullProfile.data.mathematics.length") >= 4, 'mathematics progress recorded' + query);
      check(errors.length === 0, 'no script errors in Mathematics' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // History loads its maps on first visit, steps through time, and reports to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('history-data.js');
      await page.click('#tab-history'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('history-data.js') && await page.evaluate("stationSession.webgl") === !query, 'history loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      check(await page.evaluate("lullHistoryData.years.length === 28 && lullStations.history._test.EMPIRES.every(e => lullHistoryData.years.some(y => y.year === e[2] && y.p.some(p => e[1].includes(lullHistoryData.names[p[1]]) || e[1].includes(lullHistoryData.names[p[0]]))))"), 'every empire appears in its snapshot year' + query);
      await page.selectOption('.astro-record select', 'Mongol Empire'); await page.waitForTimeout(900);
      const text = await page.locator('#dossier').innerText();
      check(text.includes('Genghis Khan') && /1279/.test(await page.locator('.astro-record output').innerText()), 'jumping to an empire shows its year and notes' + query);
      await page.click('[data-history="timeline"]'); await page.waitForTimeout(900);
      await page.selectOption('.astro-record select', 'Inca Empire'); await page.waitForTimeout(900);
      check((await page.locator('#dossier').innerText()).includes('quipu'), 'timeline dropdown chooses an empire' + query);
      check(await page.evaluate("lullProfile.data.history.length") >= 2, 'history progress recorded' + query);
      check(errors.length === 0, 'no script errors in History' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Economics loads its data on first visit, shows incomes, routes and a working market, and reports to Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('economics-data.js');
      await page.click('#tab-economics'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('economics-data.js') && await page.evaluate("stationSession.webgl") === !query, 'economics loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('.astro-record select', 'KOR'); await page.waitForTimeout(400);
      check(/\$41,280/.test(await page.locator('#dossier').innerText()), 'South Korea 2022 income shown' + query);
      await page.click('[data-economics="trade"]'); await page.waitForTimeout(900);
      await page.click('[data-route="Manila galleons"]'); await page.waitForTimeout(300);
      check((await page.locator('#dossier').innerText()).includes('Acapulco'), 'trade route notes shown' + query);
      await page.click('[data-economics="market"]'); await page.waitForTimeout(900);
      await page.click('[data-scenario="Frost destroys coffee crops"]'); await page.waitForTimeout(300);
      check(/price[\s\S]*\(up\)[\s\S]*quantity[\s\S]*\(down\)/i.test(await page.locator('#dossier').innerText()), 'a supply cut raises the price and lowers the quantity' + query);
      await page.click('[data-economics="thinkers"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-thinker]', { label: 'John Maynard Keynes' }); await page.waitForTimeout(300);
      let info = await page.locator('#dossier .astro-info').innerText();
      check(info.includes('The General Theory') && /Influenced by[\s\S]*Alfred Marshall/i.test(info) && info.includes('Hyman Minsky'), 'Keynes shows key work and influences' + query);
      await page.click('#dossier .tunnel-links button:text-is("Hyman Minsky")'); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) === 'Hyman Minsky', 'influence link opens the next economist' + query);
      await page.click('.tunnel-legend [data-school="9"]'); await page.waitForTimeout(200);
      check(await page.locator('.tunnel-legend [data-school="9"]').getAttribute('aria-pressed') === 'true', 'a school can be highlighted' + query);
      check(await page.evaluate("lullProfile.data.economics.length") >= 3, 'economics progress recorded' + query);
      check(errors.length === 0, 'no script errors in Economics' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Philosophy loads on first visit: philosophers tunnel, big questions, thought experiments, Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('philosophy-data.js');
      await page.click('#tab-philosophy'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('philosophy-data.js') && await page.evaluate("stationSession.webgl") === !query, 'philosophy loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      const info = () => page.locator('#dossier .astro-info').innerText();
      await page.selectOption('select[data-thinker]', { label: 'Immanuel Kant' }); await page.waitForTimeout(300);
      check(/Critique of Pure Reason/.test(await info()) && /Influenced by[\s\S]*David Hume/i.test(await info()), 'Kant shows key work and influences' + query);
      await page.fill('[data-thinker-search]', 'Simone de Beauvoir'); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) === 'Simone de Beauvoir', 'search finds a philosopher by name' + query);
      await page.click('[data-step="1"]'); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) !== 'Simone de Beauvoir', 'Later steps to the next philosopher in time' + query);
      await page.click('[data-step="-1"]'); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) === 'Simone de Beauvoir', 'Earlier steps back' + query);
      await page.click('[data-tunnel-mode="tunnel"]'); await page.waitForTimeout(300);
      check(await page.locator('[data-tunnel-mode="tunnel"]').getAttribute('aria-pressed') === 'true' && await page.locator('.station-zoom').isHidden(), 'the 3D tunnel is still available as a view' + query);
      await page.click('[data-tunnel-mode="timeline"]'); await page.waitForTimeout(300);
      await page.click('[data-philosophy="questions"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Compatibilism' }); await page.waitForTimeout(300);
      check(/Are we free/i.test(await info()), 'big question card names its question' + query);
      await page.click('#dossier .tunnel-links button:text-is("David Hume")'); await page.waitForTimeout(1200);
      check((await page.locator('#dossier .astro-name').innerText()) === 'David Hume', 'answer card links into the philosophers tunnel' + query);
      await page.click('[data-philosophy="experiments"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'The trolley problem' }); await page.waitForTimeout(300);
      check(/Philippa Foot/.test(await info()), 'thought experiment shows where it comes from' + query);
      check(await page.evaluate("lullProfile.data.philosophy.length") >= 3, 'philosophy progress recorded' + query);
      check(errors.length === 0, 'no script errors in Philosophy' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Politics loads on first visit: thinkers tunnel, boards of ideologies, ideas and systems, landmarks globe, Progress.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      const loaded = new Set(); page.on('request', r => loaded.add(new URL(r.url()).pathname.slice(1)));
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      const early = loaded.has('politics-thinkers.js');
      await page.click('#tab-politics'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
      check(!early && loaded.has('politics-thinkers.js') && await page.evaluate("stationSession.webgl") === !query, 'politics loads on first open with ' + (query ? 'Canvas 2D' : 'WebGL'));
      const info = () => page.locator('#dossier .astro-info').innerText();
      await page.selectOption('select[data-thinker]', { label: 'John Locke' }); await page.waitForTimeout(300);
      check(/Two Treatises/.test(await info()) && /Influenced by[\s\S]*Thomas Hobbes/i.test(await info()), 'Locke shows key work and influences' + query);
      await page.click('[data-politics="ideologies"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Classical liberalism' }); await page.waitForTimeout(300);
      check(/19th-century Britain/.test(await info()), 'ideology card shows its high point' + query);
      await page.click('#dossier .tunnel-links button:text-is("John Locke")'); await page.waitForTimeout(1200);
      check((await page.locator('#dossier .astro-name').innerText()) === 'John Locke' && await page.locator('[data-politics="thinkers"]').getAttribute('aria-pressed') === 'true', 'ideology links into the thinkers tunnel' + query);
      await page.click('[data-politics="concepts"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Harm principle' }); await page.waitForTimeout(300);
      check(/Mill/.test(await info()) && /harm to others/.test(await info()), 'key idea card explains the harm principle' + query);
      const box = await page.locator('canvas.station-view').boundingBox();
      await page.mouse.click(box.x + box.width * .1, box.y + box.height * .2); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) !== 'Harm principle', 'tapping a card on the board selects it' + query);
      await page.click('[data-politics="systems"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Federation' }); await page.waitForTimeout(300);
      check(/divided between national and state/.test(await info()), 'systems card explains a federation' + query);
      await page.click('[data-politics="landmarks"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-landmark]', { label: '1215 · Magna Carta' }); await page.waitForTimeout(300);
      check(/Runnymede/.test(await info()), 'landmark shows place and meaning' + query);
      check(await page.evaluate("lullProfile.data.politics.length") >= 5, 'politics progress recorded' + query);
      check(errors.length === 0, 'no script errors in Politics' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Flat diagrams zoom.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    await page.goto(base + '/index.html?stations', { waitUntil: 'load' });
    await page.click('#tab-geology'); await page.waitForFunction("stationSession", null, { timeout: 60000 });
    await page.click('[data-geology="time"]'); await page.waitForTimeout(900);
    await page.click('.station-zoom button[aria-label="Zoom in"]'); await page.waitForTimeout(300);
    check(await page.locator('.station-zoom').isVisible(), 'flat diagrams have zoom controls');
    check(errors.length === 0, 'no script errors with the zoom' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // The globe relief is drawn with WebGL and matches the Canvas 2D fallback.
    const pixels = async query => {
      const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = watch(page);
      await page.goto(base + '/index.html' + (query || '?stations'), { waitUntil: 'load' });
      await page.click('#tab-geography'); await globe(page);
      await page.evaluate("globeState.autoSpin=false; terrainSettings.live=false; Object.assign(globeState,{lon:86.925,lat:27.988,zoom:240}); earthViewer.redraw()");
      await page.waitForTimeout(6000); await page.evaluate('earthViewer.redraw()'); await page.waitForTimeout(500);
      const result = await page.evaluate("({gpu: !!globeRaster, data: Array.from(document.querySelector('.earth-globe').getContext('2d').getImageData(0, 0, 300, 300).data)})");
      await ctx.close(); return { ...result, errors };
    };
    const gpu = await pixels(''), canvas = await pixels('?renderer=canvas');
    check(gpu.gpu && !canvas.gpu, 'globe relief uses WebGL, ?renderer=canvas uses Canvas 2D');
    let worst = 0; for (let i = 0; i < gpu.data.length; i++) worst = Math.max(worst, Math.abs(gpu.data[i] - canvas.data[i]));
    check(worst <= 4, 'WebGL and Canvas 2D relief match (largest channel difference ' + worst + ')');
    check(!gpu.errors.length && !canvas.errors.length, 'no script errors in either renderer');
  }
  { // Learn: every lesson is well formed, a lesson teaches then checks, a missed answer comes back,
    // a quiz scores and saves mistakes, and Progress on the deck shows the lessons.
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errors = watch(page);
    await page.goto(base + '/learn.html', { waitUntil: 'load' });
    const shape = await page.evaluate(() => {
      const bad = [], ids = new Set();
      for (const c of lullCourses) for (const l of c.lessons) {
        if (ids.has(l.id)) bad.push('duplicate ' + l.id); ids.add(l.id);
        if (l.steps.length < 3 || l.check.length < 3) bad.push(l.id + ' too short');
        for (const q of [...l.check, ...c.more]) if (q.length !== 4 || q[2].length !== 3 || q[2].includes(q[1])) bad.push(l.id + ': ' + q[0]);
      }
      return { subjects: lullCourses.length, bad, all: lullLearn.poolSize('all') };
    });
    check(shape.subjects >= 12 && !shape.bad.length, 'every subject has well-formed lessons' + (shape.bad.length ? ': ' + shape.bad.slice(0, 3).join('; ') : ''));
    check(shape.all > 200, 'the all-subjects quiz has ' + shape.all + ' questions');
    check(await page.locator('a.subject').count() === await page.evaluate('lullCourses.length'), 'Learn lists every subject');
    await page.click('a.subject-anatomy'); await page.click('text=Start the first lesson');
    const steps = await page.evaluate(() => lullCourses[0].lessons[0].steps.length);
    for (let i = 0; i < steps; i++) await page.click('.p-foot .btn.primary');
    check(/Question 1 of/.test(await page.textContent('.p-count')), 'the lesson ends with a quick check');
    const answerOf = () => page.evaluate(() => { const t = document.querySelector('#player-title').textContent; return lullCourses[0].lessons[0].check.find(r => r[0] === t)?.[1]; });
    let first = await answerOf();
    await page.locator('.option').filter({ hasNotText: first }).first().click();
    check(await page.locator('.feedback.bad').count() === 1, 'a wrong answer is explained');
    await page.click('.p-foot .btn.primary');
    for (let k = 0; k < 10 && !(await page.textContent('#player-title')).includes('Lesson done'); k++) {
      const a = await answerOf(); await page.locator('.option', { hasText: a }).first().click(); await page.click('.p-foot .btn.primary');
    }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lull.learn')).lessons['anatomy-1']);
    check(saved?.done && saved.first === saved.of - 1, 'lesson saved as done, with the missed question asked again');
    await page.goto(base + '/learn.html#subject/physics'); await page.click('text=Quick quiz · 10');
    for (let k = 0; k < 10; k++) { await page.locator('.option').first().click(); await page.click('.p-foot .btn.primary'); }
    check(/\d+ \/ 10/.test(await page.textContent('.score')), 'a quiz of ten ends with a score');
    const store = await page.evaluate(() => JSON.parse(localStorage.getItem('lull.learn')));
    check(store.quizzes.physics?.runs === 1 && store.history.length === 1, 'quiz result saved');
    await page.goto(base + '/learn.html#library', { waitUntil: 'load' });
    await page.fill('.ww-search', 'Hayek');
    check(await page.locator('.ww-lib-row', { hasText: 'Friedrich Hayek' }).count() >= 1, "Learn Who's who finds Friedrich Hayek");
    await page.fill('.ww-search', 'お茶');
    check(await page.locator('.ww-lib-row', { hasText: 'お茶' }).count() >= 1, "Learn Who's who searches Japanese words");
    await page.locator('.ww-lib-row').first().click();
    check(await page.locator('.ww-sheet:not([hidden])').count() === 1, "Learn Who's who opens a card sheet");
    await page.keyboard.press('Escape');
    await page.goto(base + '/learn.html#quiz', { waitUntil: 'load' });
    await page.click('#quick-quizzes > summary');
    await page.click('#quiz-today');
    check(await page.locator('.ww-runner:not([hidden]) .ww-opt').count() >= 2, "Learn runs Today's 5 quick quiz");
    await page.keyboard.press('Escape');
    await page.goto(base + '/index.html#anatomy', { waitUntil: 'load' });
    await page.click('.field-journal-port'); await page.click('text=Progress');
    check(/Lessons completed/.test(await page.textContent('.field-journal')), 'notebook Progress shows lessons');
    check(errors.length === 0, 'no script errors in Learn' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // On a phone the stations sit in one sideways row, so the station starts near the top.
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(base + '/index.html#politics', { waitUntil: 'load' }); await page.waitForTimeout(1500);
    const box = await page.locator('.console-head').boundingBox();
    check(box.height < 120, 'phone station bar is one row (' + Math.round(box.height) + ' px tall)');
    const tab = await page.locator('#tab-politics').boundingBox();
    check(tab.x >= 0 && tab.x + tab.width <= 390, 'the chosen station is scrolled into view');
    check(await page.getAttribute('.learn-strip', 'href') === 'learn.html#subject/politics', 'station links to its lessons');
    check(await page.evaluate(() => document.documentElement.scrollWidth) <= 390, 'no sideways page scroll on a phone');
    await ctx.close();
  }
  { // Observatory look: bare address opens Home, Today redirects, 4-item menu, Home folds, Stations and Profile work.
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem('lull.learn', JSON.stringify({ v: 1, lessons: { 'physics-1': { done: true }, 'physics-2': { done: true } }, quizzes: { physics: { best: 80, runs: 1 } }, history: [], missed: ['physics.q1'], days: ['2025-01-10', '2025-01-11'] }));
        localStorage.setItem('lull.today', JSON.stringify({ v: 2, items: { hayek: { box: 2, conf: 80, seen: 2, right: 2, wrong: 0, due: '2025-02-01' } }, days: ['2025-01-10'], streak: 1, last: '2025-01-10', quizzes: 1 }));
      } catch {}
    });
    const page = await ctx.newPage(), errors = watch(page), missing = [];   // the market numbers file is optional
    page.on('response', r => { if (r.status() === 404 && r.url().startsWith(base) && !/markets\.json$/.test(r.url())) missing.push(new URL(r.url()).pathname); });
    await page.goto(base + '/today.html', { waitUntil: 'load' });
    check(/home\.html$/.test(new URL(page.url()).pathname), 'today.html redirects to Home');
    await page.goto(base + '/', { waitUntil: 'load' });
    check(/home\.html$/.test(new URL(page.url()).pathname), 'the bare address opens Home');
    const navItems = await page.locator('.obs-links a').allInnerTexts();
    check(navItems.join(',') === 'Home,Stations,Learn,Profile', 'menu has Home, Stations, Learn and Profile only: ' + navItems.join(','));
    check(await page.locator('#recall-text, #goal-text, .alm-review-nudge, #review').count() === 0, 'Home has no Morning recall or review nudge');
    check(await page.locator('.alm-tabs [role=tab]').allInnerTexts().then(x => x.join(',')) === 'Today,Visualise,Remember', 'Home has three tabs');
    check(await page.locator('#cards article').count() === 9 && await page.locator('#cards .opts, #cards input').count() === 0, 'Today shows nine reading cards and asks nothing');
    check(await page.locator('#card-languages li').count() === 8, 'Today shows the word in eight languages');
    const fact = await page.textContent('#card-fact h3'); await page.click('#card-fact .another');
    check(await page.textContent('#card-fact h3') !== fact, 'Another one shows a different fun fact');
    await page.click('[data-choose]'); await page.click('#choose .pick:has-text("Idiom")'); await page.click('#choose .sheet-head button');
    check(await page.locator('#card-idiom').count() === 1, 'a card switched on appears on Today');
    check(await page.locator('.obs-links a[aria-current=page]').textContent() === 'Home', 'the tab bar marks Home');
    const bar = await page.locator('.obs-links').boundingBox();
    check(bar && bar.y + bar.height >= 840, 'the tab bar sits at the bottom of a phone screen');
    await page.click('.alm-tabs [data-go=visualise]'); await page.waitForTimeout(3200);
    const lon = await page.evaluate(() => lullHome.vis.earth.lon); await page.focus('#v-main'); await page.keyboard.down('j'); await page.waitForTimeout(400); await page.keyboard.up('j');
    check(await page.evaluate(() => lullHome.vis.earth.lon) !== lon, 'J turns the atlas');
    await page.click('text=Take me somewhere'); check(await page.locator('#vis-info h3').count() === 1, 'the atlas visits a wonder');
    await page.click('[data-view=sky]'); await page.waitForTimeout(600); check(/Moon/.test(await page.textContent('#vis-info')), 'the night sky names tonight’s Moon');
    await page.click('[data-view=time]'); await page.click('#vis-info .another'); await page.waitForTimeout(1500);
    check(await page.textContent('#vis-info h3') === 'Neogene', 'Deeper goes down one layer of rock');
    await page.goto(base + '/home.html#remember', { waitUntil: 'load' });
    check(/today/.test(await page.textContent('#quiz .obs-kicker')), 'with no page from yesterday the quiz asks about today');
    await page.locator('#quiz .opts button').first().click();
    check(await page.locator('#quiz .opts button.right').count() === 1, 'a quiz answer is marked');
    check(await page.locator('#sheet li').count() === 8, 'the recall sheet has eight prompts');
    for (let i = 0; i < 8; i++) { const li = page.locator('#sheet li').nth(i); await li.locator('.line').click(); await li.locator('.reveal button').nth(i ? 0 : 1).click(); }
    check(/7 of 8/.test(await page.textContent('#sheet-done')), 'the recall sheet counts what was remembered');
    check(await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('lull.recall')).items).filter(x => x.box === 0).length) === 1, 'a missed prompt is kept for tomorrow');
    await page.goto(base + '/home.html#languages', { waitUntil: 'load' });
    check(await page.locator('#card-languages').isVisible(), 'old links to a part of Home still open it');
    for (const [tile, card, what] of [['Poetry & Devices', '#card-quote blockquote', 'a poem'], ['Idioms & Quotes', '#card-idiom h3', 'an idiom'], ['Daily Languages', '#card-languages li', 'the words']]) {
      await page.goto(base + '/stations.html', { waitUntil: 'load' });
      await page.locator('.station-tile', { hasText: tile }).click(); await page.waitForURL('**/home.html#*'); await page.waitForTimeout(400);
      check(await page.locator(card).first().isVisible() && await page.locator(card).first().evaluate(n => { const r = n.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }), 'the ' + tile + ' tile opens ' + what);
    }
    await page.goto(base + '/stations.html', { waitUntil: 'load' });
    check(await page.locator('.station-tile[href^="index.html#"]').count() >= 12, 'Stations lists every station');
    check(await page.locator('.station-tile[href="index.html#physics"] .station-pips i.on').count() === 2, 'station dots show lessons done');
    check(await page.locator('a[href^="today.html"]').count() === 0, 'Stations links to Home instead of today.html');
    await page.goto(base + '/profile.html', { waitUntil: 'load' });
    check(await page.textContent('#days-label') === 'Days studied' && /2 days/.test(await page.textContent('#days-stat')), 'Profile shows total days studied after time away, not a lost streak');
    check(await page.textContent('.prof-weak').then(t => /Physics · 73%/.test(t)), 'Profile lists Physics to revisit at 73%');
    check(!(await page.locator('#mistakes').isHidden()), 'Profile offers the missed questions');
    check(await page.locator('#prof-me .ww-sky-map').count() === 1 && await page.locator('#prof-coach.dc').count() === 1, 'Profile includes Me constellation and Daily Coach goals');
    check(await page.evaluate(() => document.documentElement.scrollWidth) <= 390, 'no sideways scroll on the new pages');
    check(missing.length === 0, 'no missing files' + (missing.length ? ': ' + missing.join(', ') : ''));
    await page.click('.obs-theme-btn'); await page.click('[data-theme-id=museum]');
    check(await page.evaluate(() => document.documentElement.dataset.lullTheme) === 'museum', 'the theme picker switches to Museum & Atlas');
    check(await page.evaluate(() => localStorage.getItem('lull.look')) === 'museum', 'the chosen theme is saved');
    check(/assets\/museum\/icons\//.test(await page.getAttribute('.obs-links a img', 'src')), 'the tab icons follow the theme');
    await page.goto(base + '/home.html', { waitUntil: 'load' });
    check(await page.evaluate(() => document.documentElement.dataset.lullTheme) === 'museum', 'Home keeps the theme after a reload');
    check(await page.locator('.obs-theme-menu').isHidden(), 'the theme menu starts closed');
    const themes = await page.evaluate(() => lullObservatory.themes.map(t => t.id));
    for (const id of themes) {
      await page.evaluate(id => lullObservatory.setTheme(id), id);
      await page.waitForFunction(() => [...document.querySelectorAll('img[data-art]')].every(i => i.complete), null, { timeout: 10000 }).catch(() => {});
      const ok = await page.evaluate(() => [...document.querySelectorAll('img[data-art]:not([loading=lazy])')].every(i => i.naturalWidth > 0 && !i.hidden));
      check(ok, 'theme ' + id + ' shows its globe and icons');
    }
    check(errors.length === 0, 'no script errors on Home, Stations or Profile' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
  { // After one visit the stations and the atlas work offline.
    const ctx = await browser.newContext(), page = await ctx.newPage(), errors = watch(page);
    await page.goto(base + '/index.html#anatomy', { waitUntil: 'load' });
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(3000);
    await page.click('#tab-geography'); await globe(page); await page.waitForTimeout(2000);
    await ctx.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    check(await page.locator('#hologram').count() === 1, 'stations reload offline');
    await page.click('#tab-geography'); await globe(page);
    check(errors.length === 0, 'globe opens offline' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
} finally {
  await browser.close(); server.close();
}
if (failures.length) { console.error(failures.length + ' check(s) failed'); process.exit(1); }
