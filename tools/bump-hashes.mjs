// Updates the ?v= content hashes in index.html (the first 12 characters of each file's SHA-256),
// so phones that keep a saved copy fetch the files that changed. Run: node tools/bump-hashes.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url), page = new URL('index.html', root);
let changed = 0;
const html = readFileSync(page, 'utf8').replace(/([\w./-]+\.(?:js|css))\?v=([0-9a-f]{12})/g, (all, file, old) => {
  const hash = createHash('sha256').update(readFileSync(new URL(file, root))).digest('hex').slice(0, 12);
  if (hash !== old) { changed++; console.log(file, old, '->', hash); }
  return file + '?v=' + hash;
});
writeFileSync(page, html);
console.log(changed + ' hashes updated in ' + fileURLToPath(page));
