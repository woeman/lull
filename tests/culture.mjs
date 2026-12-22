// Checks for the Arts & Culture stations. Run with `node tests/culture.mjs` (part of `npm test`).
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
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: process.platform === 'darwin' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const failures = [];
const check = (ok, label) => { console.log((ok ? 'ok   ' : 'FAIL ') + label); if (!ok) failures.push(label); };
const watch = page => { const errors = []; page.on('pageerror', e => errors.push(e.message)); return errors; };
// Opens a station from the station bar and waits until it has mounted.
async function open(page, key, query = '') {
  await page.goto(base + '/index.html' + query + '#' + key, { waitUntil: 'load' });
  await page.waitForFunction('stationSession', null, { timeout: 60000 });
  await page.waitForTimeout(600);
}
const info = page => page.locator('#dossier .astro-info').innerText();

try {
  { // Wonders of the World: globe, list filter, height comparison and timeline.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'wonders', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'wonders opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('select[data-wonder]', { label: 'Colossus of Rhodes' }); await page.waitForTimeout(300);
      check(/Chares of Lindos/.test(await info(page)) && /226 BC/.test(await info(page)), 'the Colossus shows its maker and its fall' + query);
      await page.click('[data-group="2"]'); await page.waitForTimeout(300);
      check(await page.locator('select[data-wonder] option').count() === 7, 'the Natural Seven filter lists seven wonders' + query);
      await page.click('[data-group="-1"]');
      await page.click('[data-wonders="heights"]'); await page.waitForTimeout(900);
      const box = await page.locator('canvas.station-view').boundingBox();
      await page.mouse.click(box.x + box.width - 26, box.y + box.height * .6); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) === 'Burj Khalifa', 'tapping the tallest outline picks the Burj Khalifa' + query);
      await page.click('[data-wonders="timeline"]'); await page.waitForTimeout(900);
      await page.mouse.click(box.x + box.width * .5, box.y + 44 + 13); await page.waitForTimeout(300);
      check((await page.locator('#dossier .astro-name').innerText()) === 'Göbekli Tepe', 'the timeline starts with Göbekli Tepe' + query);
      check(await page.evaluate('lullProfile.data.wonders.length') >= 3, 'wonders progress recorded' + query);
      check(errors.length === 0, 'no script errors in Wonders' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Art & Architecture: artists timeline, building styles, columns and arches, colour wheel.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'art', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'art opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('select[data-thinker]', { label: 'Claude Monet' }); await page.waitForTimeout(300);
      check(/Impression, Sunrise/.test(await info(page)) && /Movement/i.test(await info(page)), 'Monet shows his key work and movement' + query);
      await page.click('[data-art="styles"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Gothic' }); await page.waitForTimeout(300);
      check(/flying buttresses/.test(await info(page)), 'the Gothic card explains flying buttresses' + query);
      await page.click('[data-art="parts"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-part]', { label: 'Ionic column' }); await page.waitForTimeout(300);
      check(/volutes/.test(await info(page)), 'the Ionic column names its volutes' + query);
      await page.click('[data-art="colour"]'); await page.waitForTimeout(900);
      await page.click('[data-harmony="triadic"]'); await page.waitForTimeout(300);
      check(/Red, Yellow, Blue/.test(await info(page)), 'the triad from red is red, yellow and blue' + query);
      const box = await page.locator('canvas.station-view').boundingBox();
      // The wheel's centre sits at 38% across and half way down on a wide board; tap the bottom of the ring.
      const r = Math.min(box.width * .27, box.height * .42) * .68;
      await page.mouse.click(box.x + box.width * .38, box.y + box.height * .5 + r); await page.waitForTimeout(300);
      check(/Triadic · Green/.test(await info(page)), 'tapping the bottom of the wheel picks green' + query);
      check(await page.evaluate('lullProfile.data.art.length') >= 4, 'art progress recorded' + query);
      check(errors.length === 0, 'no script errors in Art' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Music: keyboard scales and chords, circle of fifths, musicians, instruments.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'music', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'music opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('select[data-root]', { label: 'F♯' }); await page.waitForTimeout(300);
      check(/F♯ G♯ A♯ B C♯ D♯ E♯ F♯/.test(await info(page)), 'F♯ major is spelled with E♯' + query);
      await page.click('[data-play]'); await page.waitForTimeout(400);
      await page.click('[data-opt="chord"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-root]', { label: 'E♭' }); await page.selectOption('select[data-chord]', { label: 'Dominant seventh' }); await page.waitForTimeout(300);
      check(/E♭ G B♭ D♭/.test(await info(page)), 'E♭7 is E♭ G B♭ D♭' + query);
      await page.click('[data-music="circle"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-key]', { label: 'A major' }); await page.waitForTimeout(300);
      check(/3 sharps: F♯ C♯ G♯/.test(await info(page)) && /F♯ minor/.test(await info(page)), 'A major has three sharps and F♯ minor' + query);
      const box = await page.locator('canvas.station-view').boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 - Math.min(box.width, box.height) * .4); await page.waitForTimeout(300);
      check(/^C major/.test(await page.locator('#dossier .astro-name').innerText()), 'tapping the top of the circle picks C major' + query);
      await page.click('[data-music="instruments"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Oboe' }); await page.waitForTimeout(300);
      check(/double reed/.test(await info(page)), 'the oboe card names its double reed' + query);
      await page.click('[data-music="musicians"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-thinker]', { label: 'Ludwig van Beethoven' }); await page.waitForTimeout(300);
      check(/deaf/.test(await info(page)) && /Joseph Haydn/.test(await info(page)), 'Beethoven shows his teacher Haydn' + query);
      check(await page.evaluate('lullProfile.data.music.length') >= 5, 'music progress recorded' + query);
      check(errors.length === 0, 'no script errors in Music' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Literature & Poetry: living manuscript, pop-up books, character constellations, writers' desks.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'literature', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'literature opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      check(/Rhyme scheme/i.test(await info(page)) && /A B A B/.test(await info(page)) && /Rhyming couplet/.test(await info(page)), 'Sonnet 18 shows its rhyme scheme and notes' + query);
      await page.click('[data-now]'); await page.waitForTimeout(300);
      await page.selectOption('select[data-text]', { label: 'The old pond · Matsuo Bashō' }); await page.waitForTimeout(300);
      check(/Haiku/i.test(await info(page)), 'the old pond is a haiku' + query);
      await page.click('[data-literature="popup"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-book]', { label: 'The Tale of Genji · Murasaki Shikibu' }); await page.waitForTimeout(1500);
      check(/first novel/.test(await info(page)), 'the Genji pop-up calls it the first novel' + query);
      await page.click('[data-literature="constellation"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-cast]', { label: 'Macbeth · William Shakespeare' }); await page.waitForTimeout(300);
      check(/Married to Lady Macbeth/.test(await info(page)), 'Macbeth is linked to Lady Macbeth' + query);
      await page.click('[data-literature="desk"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-desk]', await page.locator('select[data-desk] option', { hasText: 'Emily Dickinson' }).getAttribute('value'));
      await page.waitForTimeout(300);
      await page.locator('#dossier .tunnel-links button', { hasText: 'Herbarium' }).click(); await page.waitForTimeout(300);
      check(/400 plants/.test(await info(page)), 'Dickinson’s desk shows her herbarium' + query);
      check(await page.evaluate('lullProfile.data.literature.length') >= 5, 'literature progress recorded' + query);
      check(errors.length === 0, 'no script errors in Literature' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Mythology & Religion: religions on the globe and timeline, gods and myths boards.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'mythology', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'mythology opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.selectOption('select[data-religion]', { label: 'Sikhism' }); await page.waitForTimeout(300);
      check(/Guru Nanak/.test(await info(page)) && /Gurdwara/.test(await info(page)) && /Canada/.test(await info(page)), 'Sikhism shows its founder, gurdwara and spread' + query);
      await page.click('[data-family="1"]'); await page.waitForTimeout(300);
      check(await page.locator('select[data-religion] option').count() === 4, 'the From India filter lists four religions' + query);
      await page.click('[data-mythology="timeline"]'); await page.waitForTimeout(900);
      const box = await page.locator('canvas.station-view').boundingBox();
      await page.mouse.click(box.x + box.width * .6, box.y + 44 + 4); await page.waitForTimeout(300);
      check(/^Hinduism/.test(await page.locator('#dossier .astro-name').innerText()), 'the top row of the India timeline is Hinduism' + query);
      await page.click('[data-mythology="gods"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Thor' }); await page.waitForTimeout(300);
      check(/Mjölnir/.test(await info(page)) && /Norse/.test(await info(page)), 'Thor’s card names his hammer' + query);
      await page.click('[data-mythology="myths"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'Manu and the fish' }); await page.waitForTimeout(300);
      check(/Matsya/.test(await info(page)) && /Great floods/i.test(await info(page)), 'Manu’s flood myth names Matsya' + query);
      check(await page.evaluate('lullProfile.data.mythology.length') >= 4, 'mythology progress recorded' + query);
      check(errors.length === 0, 'no script errors in Mythology' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Film: frame rates, shot types, screen shapes and milestones.
    for (const query of ['', '?renderer=canvas']) {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
      await open(page, 'film', query);
      check(await page.evaluate('stationSession.webgl') === !query, 'film opens with ' + (query ? 'Canvas 2D' : 'WebGL'));
      await page.click('[data-fps="48"]'); await page.waitForTimeout(300);
      check(/Hobbit/.test(await info(page)) && /345,600/.test(await info(page)), '48 fps names The Hobbit and counts the frames' + query);
      await page.click('[data-play]'); await page.click('[data-step]'); await page.waitForTimeout(300);
      await page.click('[data-film="shots"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-shot]', { label: 'Low angle' }); await page.waitForTimeout(300);
      check(/Citizen Kane/.test(await info(page)) && /powerful/.test(await info(page)), 'the low angle shot explains its effect' + query);
      await page.click('[data-film="ratios"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-ratio]', { index: 1 }); await page.waitForTimeout(300);
      check(/1\.33/.test(await info(page)) && /Edison/.test(await info(page)), 'the 4:3 screen shape is explained' + query);
      await page.click('[data-film="history"]'); await page.waitForTimeout(900);
      await page.selectOption('select[data-card]', { label: 'The Jazz Singer' }); await page.waitForTimeout(300);
      check(/1927/.test(await info(page)) && /spoken words/.test(await info(page)), 'The Jazz Singer card dates sound films' + query);
      check(await page.evaluate('lullProfile.data.film.length') >= 4, 'film progress recorded' + query);
      check(errors.length === 0, 'no script errors in Film' + query + (errors.length ? ': ' + errors.join('; ') : ''));
      await ctx.close();
    }
  }
  { // Activities: every game of every Arts & Culture station plays a full round of ten.
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
    for (const key of ['wonders', 'art', 'music', 'literature', 'mythology', 'film']) {
      await open(page, key, '?a=' + key);
      await page.click(`[data-${key}="play"]`); await page.waitForTimeout(600);
      const games = await page.locator('[data-game]').count();
      let ok = games >= 4;
      for (let g = 0; g < games; g++) {
        await page.locator('[data-game]').nth(g).click();
        for (let r = 0; r < 10; r++) {
          const n = await page.locator('[data-choice]').count();
          if (n < 2) { ok = false; break; }
          await page.locator('[data-choice]').nth(r % n).click();
          await page.locator('[data-next]').click();
        }
        ok = ok && /out of 10/.test(await info(page));
      }
      const best = await page.evaluate(k => Object.keys(JSON.parse(localStorage.getItem('lull.play') || '{}')).filter(x => x.startsWith(k + '.')).length, key);
      check(ok && best === games, key + ': all ' + games + ' games play a full round and keep a best score');
    }
    check(errors.length === 0, 'no script errors in the activities' + (errors.length ? ': ' + errors.join('; ') : ''));
    await ctx.close();
  }
} finally {
  await browser.close(); server.close();
}
if (failures.length) { console.error(failures.length + ' check(s) failed'); process.exit(1); }
