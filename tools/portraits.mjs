// Lull's portrait check tool. Plain Node, nothing to install.
//   node tools/portraits.mjs check            warns about any thinker/economist without a portrait,
//                                             any missing file, or any missing alt text (part of npm test)
//   node tools/portraits.mjs check --strict   exits non-zero if any warning is found
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_ROOT = fileURLToPath(new URL('..', import.meta.url));
const MAX_BYTES = 120 * 1024;
const PERSON_CATS = new Set(['thinkers', 'economists']);
const isText = v => typeof v === 'string' && v.trim().length > 0;

export async function loadPeople(root = DEFAULT_ROOT) {
  await import(pathToFileURL(join(root, 'today-cards.js')).href);
  return (globalThis.lullTodayCards || []).filter(c => PERSON_CATS.has(c.cat));
}

export function resolvePortraitPath(root, file) {
  if (!isText(file)) return '';
  return file.includes('/') ? join(root, file) : join(root, 'assets/portraits', file);
}

export async function checkPortraits({ root = DEFAULT_ROOT } = {}) {
  const people = await loadPeople(root);
  const byName = new Map(people.map(p => [p.name, p]));
  const jsonPath = join(root, 'assets/portraits/portraits.json');

  const missingPeople = [];
  const missingFiles = [];
  const missingAlt = [];
  const otherWarnings = [];
  const errors = [];

  let entries = [];
  if (!existsSync(jsonPath)) {
    otherWarnings.push('assets/portraits/portraits.json does not exist yet');
  } else {
    try {
      const parsed = JSON.parse(readFileSync(jsonPath, 'utf8'));
      if (!Array.isArray(parsed)) errors.push('assets/portraits/portraits.json must hold a JSON array');
      else entries = parsed;
    } catch (e) {
      errors.push('assets/portraits/portraits.json is not valid JSON: ' + e.message);
    }
  }

  const seen = new Set();
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      otherWarnings.push(`entry #${i + 1} is not an object`);
      continue;
    }
    const label = isText(entry.name) ? entry.name : `entry #${i + 1}`;
    if (!isText(entry.name)) {
      otherWarnings.push(`entry #${i + 1}: missing "name"`);
    } else {
      if (seen.has(entry.name)) otherWarnings.push(`duplicate portrait entry for ${entry.name}`);
      seen.add(entry.name);
      if (!byName.has(entry.name)) otherWarnings.push(`${entry.name} is not a philosopher or economist in today-cards.js`);
    }

    if (!isText(entry.file)) {
      missingFiles.push({ name: label, file: '(missing "file" field)' });
    } else {
      const filePath = resolvePortraitPath(root, entry.file);
      if (!existsSync(filePath)) {
        missingFiles.push({ name: label, file: entry.file });
      } else {
        const size = statSync(filePath).size;
        if (size > MAX_BYTES) {
          otherWarnings.push(`${label} (${entry.file}) is ${(size / 1024).toFixed(1)} KB, over the 120 KB limit`);
        }
      }
    }

    if (!isText(entry.alt)) missingAlt.push(label);
    if (typeof entry.traditional !== 'boolean') otherWarnings.push(`${label}: "traditional" must be true or false`);
  }

  for (const person of people) {
    if (!seen.has(person.name)) missingPeople.push(person);
  }

  const matched = people.length - missingPeople.length;
  return { people, entries, matched, missingPeople, missingFiles, missingAlt, otherWarnings, errors };
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args.find(a => !a.startsWith('-')) || 'check';
  const strict = args.includes('--strict');

  if (cmd !== 'check') {
    console.error('Usage: node tools/portraits.mjs check [--strict]');
    process.exit(1);
  }

  const r = await checkPortraits();
  if (r.errors.length) {
    for (const e of r.errors) console.error('FAIL ' + e);
    process.exit(1);
  }

  const hasWarnings = r.missingPeople.length || r.missingFiles.length || r.missingAlt.length || r.otherWarnings.length;
  if (!hasWarnings) {
    console.log(`ok   all ${r.people.length} thinker portraits present, with files and alt text`);
    return;
  }

  console.log(`ok   ${r.matched} of ${r.people.length} thinker portraits listed`);
  if (r.missingPeople.length) {
    console.warn(`warn ${r.missingPeople.length} without a portrait:`);
    for (const p of r.missingPeople) console.warn(`     - ${p.name} (${p.cat})`);
  }
  if (r.missingFiles.length) {
    console.warn(`warn ${r.missingFiles.length} missing file(s):`);
    for (const m of r.missingFiles) console.warn(`     - ${m.name}: ${m.file}`);
  }
  if (r.missingAlt.length) {
    console.warn(`warn ${r.missingAlt.length} missing alt text:`);
    for (const name of r.missingAlt) console.warn(`     - ${name}`);
  }
  for (const w of r.otherWarnings) console.warn('warn ' + w);

  if (strict) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
