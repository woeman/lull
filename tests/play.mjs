// Checks the Play tab of the twelve original stations. Run with `node tests/play.mjs` (part of `npm test`).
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
  const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = watch(page);
  for (const key of ['anatomy', 'chemistry', 'geography', 'physics', 'astronomy', 'geology', 'biology', 'mathematics', 'history', 'economics', 'politics', 'philosophy']) {
    await page.goto(base + '/index.html?p=' + key + '#' + key, { waitUntil: 'load' });
    await page.waitForSelector('[data-play-tab]', { timeout: 60000 });
    await page.click('[data-play-tab]'); await page.waitForSelector('[data-game]', { timeout: 30000 });
    const games = await page.locator('[data-game]').count();
    let ok = games >= 3;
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
    check(ok, key + ': all ' + games + ' games play a full round');
    const other = page.locator('#controls button:not([data-play-tab])').first();
    if (await other.count()) { await other.click(); await page.waitForTimeout(600); check(await page.locator('[data-game]').count() === 0 && await page.locator('[data-play-tab]').count() === 1, key + ': another control leaves Play and brings the station back'); }
  }
  check(errors.length === 0, 'no script errors in Play' + (errors.length ? ': ' + errors.join('; ') : ''));
  await ctx.close();
} finally {
  await browser.close(); server.close();
}
if (failures.length) { console.error(failures.length + ' check(s) failed'); process.exit(1); }
