// Temporary: pictures of Visualise with WebGL, printed to the log. Removed with the temporary check.
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join } from 'node:path';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = new URL(q.url, 'http://x').pathname.slice(1); const b = await readFile(join(process.cwd(), p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8123);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, w, h, hash, tap] of [['atlas', 390, 760, 'visualise', '#vis-info .obs-btn'], ['desk', 1100, 760, 'visualise', '']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Australia/Sydney', locale: 'en-AU' }), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8123/home.html#' + hash); await p.waitForTimeout(4000); if (tap) { await p.click(tap); await p.waitForTimeout(3500); }
  console.log('GL', await p.evaluate(() => !!document.createElement('canvas').getContext('webgl')));
  const s = (await p.screenshot({ type: 'jpeg', quality: 55 })).toString('base64'); for (let i = 0; i < s.length; i += 4000) console.log('SHOT ' + name + ' ' + s.slice(i, i + 4000)); await c.close();
}
await b.close(); srv.close();
