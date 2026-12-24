// Lull's station tool. Plain Node, nothing to install. The rules it enforces are in docs/station-rulebook.md.
//   node tools/stations.mjs check             every station that has files (part of npm test)
//   node tools/stations.mjs check circuits    one or more stations by id
//   node tools/stations.mjs status            where every started station is up to
//   node tools/stations.mjs build             Claude only: rewrites wings/live.js and the rulebook's map
//   node tools/stations.mjs build --with circuits   local preview that adds a station not live yet; don't commit it
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_ROOT = fileURLToPath(new URL('..', import.meta.url));
const FILES = ['pack.json', 'lessons.json', 'check.json'];
const KINDS = ['fact', 'claim', 'hypothetical', 'worked'];
const VERDICTS = ['ok', 'wrong', 'cannot open'];
const isText = v => typeof v === 'string' && v.trim().length > 0;
const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
// Every number written in digits, with thousands separators removed, so 300,000 and 300 000 match.
const numbers = s => (String(s).replace(/(\d)[,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(n => String(Number(n)));
const list = v => Array.isArray(v) ? v : [];
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export function loadMap(root = DEFAULT_ROOT) {
  const map = JSON.parse(readFileSync(join(root, 'wings/map.json'), 'utf8')), stations = new Map();
  for (const floor of map.floors) for (const wing of floor.wings) for (const s of wing.stations) {
    if (stations.has(s.id)) throw new Error('wings/map.json uses the id "' + s.id + '" twice');
    stations.set(s.id, { ...s, wing, floor: floor.name });
  }
  return { map, stations };
}

// Lesson ids already in learn-courses.js: a new station may point back to these, and never reuse one.
async function existingCourses(root) {
  await import(pathToFileURL(join(root, 'learn-courses.js')).href);
  return new Map(globalThis.lullCourses.filter(c => !c.wing).map(c => [c.id, c]));
}

export function findFolders(root = DEFAULT_ROOT) {
  const out = [], base = join(root, 'wings');
  for (const wing of readdirSync(base)) {
    if (!statSync(join(base, wing)).isDirectory()) continue;
    for (const id of readdirSync(join(base, wing))) if (statSync(join(base, wing, id)).isDirectory()) out.push({ wing, id, dir: join(base, wing, id) });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

function readStation(folder, errors) {
  const data = {};
  for (const name of readdirSync(folder.dir)) if (!FILES.includes(name)) errors.push(name + ' does not belong here. A station folder holds only ' + FILES.join(', '));
  for (const name of FILES) {
    const path = join(folder.dir, name);
    if (!existsSync(path)) continue;
    try {
      const value = JSON.parse(readFileSync(path, 'utf8'));
      if (isObject(value)) data[name.replace('.json', '')] = value; else errors.push(name + ' must hold one JSON object');
    } catch (e) { errors.push(name + ' is not valid JSON: ' + e.message); }
  }
  return data;
}

function checkPack(pack, folder, errors, warnings) {
  const facts = new Map();
  if (pack.station !== folder.id) errors.push('pack.json: "station" must be "' + folder.id + '"');
  if (pack.wing !== folder.wing) errors.push('pack.json: "wing" must be "' + folder.wing + '"');
  if (!isText(pack.researched_by)) errors.push('pack.json: say who researched it in "researched_by"');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pack.date || '')) errors.push('pack.json: "date" must look like 2026-12-23');
  if (!Array.isArray(pack.left_out)) errors.push('pack.json: "left_out" must be a list, even if it is empty');
  for (const f of list(pack.facts)) {
    if (!isObject(f)) { errors.push('pack.json: every fact must be an object'); continue; }
    const at = 'pack ' + (f.id || '(no id)');
    if (!/^F\d+$/.test(f.id || '')) errors.push(at + ': fact ids look like F1, F2, F3');
    if (facts.has(f.id)) errors.push(at + ': this id is used twice');
    facts.set(f.id, f);
    if (!isText(f.says)) errors.push(at + ': "says" is empty');
    if (!KINDS.includes(f.kind)) errors.push(at + ': "kind" must be one of ' + KINDS.join(', '));
    if (f.kind === 'claim' && !isText(f.who)) errors.push(at + ': a claim must name who said it in "who"');
    if (f.kind === 'worked') { if (!list(f.from).length) errors.push(at + ': a worked fact must list the facts it comes from in "from"'); continue; }
    const sources = list(f.sources).filter(isObject);
    if (!sources.length) errors.push(at + ': needs a source');
    for (const s of sources) {
      if (!/^https?:\/\/[^\s/]+\.[^\s/]+/.test(s.url || '')) errors.push(at + ': a source needs a full web address');
      if (!isText(s.title)) errors.push(at + ': a source needs a title');
      if (!isText(s.words)) errors.push(at + ': copy the exact words from the page into "words"');
      else if (words(s.words) > 30) warnings.push(at + ': keep the copied words to about 25');
    }
    if (f.kind === 'fact' && numbers(f.says).length && new Set(sources.map(s => s.url)).size < 2) warnings.push(at + ': has a number but only one source');
  }
  for (const f of facts.values()) for (const id of list(f.from)) if (!facts.has(id)) errors.push('pack ' + f.id + ': "from" points at ' + id + ', which is not in the pack');
  if (!list(pack.lessons).length) errors.push('pack.json: no lessons are planned');
  for (const l of list(pack.lessons)) {
    if (!isObject(l)) { errors.push('pack.json: every planned lesson must be an object'); continue; }
    if (!isText(l.title) || !isText(l.idea)) errors.push('pack lesson ' + l.n + ': needs a title and an idea');
    if (!list(l.facts).length) errors.push('pack lesson ' + l.n + ': lists no facts');
    for (const id of list(l.facts)) if (!facts.has(id)) errors.push('pack lesson ' + l.n + ': lists ' + id + ', which is not in the pack');
  }
  return facts;
}

const US = /\b(colors?|centers?|fibers?|aluminum|gray|liters?|kilometers?|organiz\w+|recogniz\w+|analyz\w+|vapor)\b/i;
function checkLessons(st, folder, station, facts, courses, errors, warnings) {
  if (st.id !== folder.id) errors.push('lessons.json: "id" must be "' + folder.id + '"');
  if (!isText(st.intro) || words(st.intro) > 25) errors.push('lessons.json: "intro" must be one sentence of 25 words or fewer');
  if (typeof st.live !== 'boolean') errors.push('lessons.json: "live" must be true or false (only Claude sets true)');
  const known = new Set([...courses.values()].flatMap(c => c.lessons.map(l => l.id)));
  if (!Array.isArray(st.theory)) errors.push('lessons.json: "theory" must be a list, empty if no older lesson fits');
  for (const id of list(st.theory)) if (!known.has(id)) errors.push('theory: "' + id + '" is not a lesson in learn-courses.js');
  const lessons = list(st.lessons), prompts = new Set();
  if (lessons.length < 4 || lessons.length > 8) errors.push('lessons.json: has ' + lessons.length + ' lessons; aim for 5, never under 4 or over 8');

  // Text shown to the reader must cite facts in the pack, and may only use numbers those facts hold.
  const cite = (at, text, ids) => {
    if (!list(ids).length) errors.push(at + ': "facts" is empty. Point it at the pack');
    const used = [];
    for (const id of list(ids)) if (facts.has(id)) used.push(facts.get(id)); else errors.push(at + ': ' + id + ' is not in the pack');
    const allowed = new Set(used.flatMap(f => numbers(f.says)));
    const stray = [...new Set(numbers(text))].filter(n => !allowed.has(n));
    if (stray.length && used.length) errors.push(at + ': the number ' + stray.join(', ') + ' is not in ' + list(ids).join(', '));
    for (const f of used) {
      if (f.kind === 'hypothetical' && !/\b(if|say|suppose|imagine|example|made-up|pretend)\b/i.test(text)) errors.push(at + ': ' + f.id + ' is hypothetical, so the text must say so ("Suppose...", "for example")');
      if (f.kind === 'claim' && !String(f.who).split(/\W+/).some(w => w.length > 3 && text.toLowerCase().includes(w.toLowerCase()))) warnings.push(at + ': ' + f.id + ' is a claim, so name who says it (' + f.who + ')');
    }
    if (/\bquen\b|\baliens?\b|research vessel/i.test(text)) errors.push(at + ': no ship, no Quen, no aliens');
    const us = text.match(US); if (us) warnings.push(at + ': use Australian spelling for "' + us[0] + '"');
    return used;
  };
  const question = (at, q) => {
    if (!isObject(q)) { errors.push(at + ': must be an object'); return; }
    if (!isText(q.ask) || !isText(q.right) || !isText(q.why)) errors.push(at + ': needs "ask", "right" and "why"');
    const wrong = list(q.wrong);
    if (wrong.length !== 3 || !wrong.every(isText)) errors.push(at + ': needs exactly three wrong answers');
    if (new Set([q.right, ...wrong].map(a => String(a).trim().toLowerCase())).size !== wrong.length + 1) errors.push(at + ': two answers are the same');
    if (prompts.has(q.ask)) errors.push(at + ': this question is asked twice'); prompts.add(q.ask);
    if (words(q.why || '') > 30) warnings.push(at + ': keep "why" to one short sentence');
    if (wrong.length === 3 && String(q.right).length > 1.6 * Math.max(...wrong.map(w => String(w).length)) && String(q.right).length > 25) warnings.push(at + ': the right answer is much longer than the others, which gives it away');
    // Wrong answers are left out: they are meant to hold numbers the pack doesn't.
    cite(at, [q.ask, q.right, q.why].join(' '), q.facts);
  };

  lessons.forEach((l, i) => {
    const id = folder.id + '-' + (i + 1);
    if (!isObject(l)) { errors.push(id + ': every lesson must be an object'); return; }
    if (l.id !== id) errors.push('lesson ' + (i + 1) + ': the id must be "' + id + '"');
    if (known.has(l.id)) errors.push(id + ': this id already belongs to a published lesson');
    if (!isText(l.title)) errors.push(id + ': needs a title');
    const steps = list(l.steps), check = list(l.check);
    if (steps.length < 5 || steps.length > 6) errors.push(id + ': has ' + steps.length + ' steps; it needs 5 or 6');
    if (check.length !== 4) errors.push(id + ': has ' + check.length + ' questions; it needs 4');
    steps.forEach((s, k) => {
      const at = id + ' step ' + (k + 1);
      if (!isObject(s) || !isText(s.heading) || !isText(s.text)) { errors.push(at + ': needs a heading and text'); return; }
      const n = words(s.text);
      if (n < 20 || n > 40) errors.push(at + ': has ' + n + ' words; it needs 20 to 35, never over 40');
      else if (n > 35) warnings.push(at + ': has ' + n + ' words; aim for 35 or fewer');
      const used = cite(at, s.heading + '. ' + s.text, s.facts);
      if (numbers(s.text).length > 2 && !used.some(f => f.kind === 'worked')) warnings.push(at + ': has more than two numbers');
      if (k === steps.length - 1 && /^why\b.*\bmatters?\b/i.test(s.heading)) errors.push(at + ': don\'t use "Why X matters" as the last heading');
    });
    check.forEach((q, k) => question(id + ' question ' + (k + 1), q));
  });
  if (lessons.filter(l => /^picture\b/i.test(list(l?.steps)[0]?.text || '')).length > 1) errors.push('only one lesson in a station may start with "Picture"');
  if (st.more !== undefined && !Array.isArray(st.more)) errors.push('lessons.json: "more" must be a list of questions');
  list(st.more).forEach((q, k) => question('extra question ' + (k + 1), q));
  if (station.licensed) warnings.push('licensed work in Australia: read it once more for "how it works", never "how to"');
  if (station.takeItIn) warnings.push('brakes and steering: every path must end at "take it in"');
}

function usedFacts(st) {
  const ids = new Set();
  for (const l of list(st.lessons)) for (const x of [...list(l?.steps), ...list(l?.check)]) list(x?.facts).forEach(i => ids.add(i));
  for (const q of list(st.more)) list(q?.facts).forEach(i => ids.add(i));
  return ids;
}
const answered = f => /^(fixed|kept):\s*\S/i.test(f?.answer || '');
function checkCheck(ch, st, facts, errors) {
  if (!isText(ch.checked_by)) errors.push('check.json: say who checked it in "checked_by"');
  const verdicts = isObject(ch.facts) ? ch.facts : {};
  for (const [id, v] of Object.entries(verdicts)) {
    if (!facts.has(id)) errors.push('check.json: ' + id + ' is not in the pack');
    if (!VERDICTS.includes(v)) errors.push('check.json: ' + id + ' must be one of ' + VERDICTS.join(', '));
  }
  const missing = [...usedFacts(st)].filter(id => facts.has(id) && facts.get(id).kind !== 'worked' && !verdicts[id]);
  if (missing.length) errors.push('check.json: no verdict for ' + missing.join(', ') + '. Open the source of every fact the lessons use');
  if (!Array.isArray(ch.flags)) errors.push('check.json: "flags" must be a list, even if it is empty');
  const seen = new Set();
  for (const f of list(ch.flags)) {
    if (!isObject(f) || !/^C\d+$/.test(f.id || '') || seen.has(f.id)) { errors.push('check.json: flag ids look like C1, C2, C3, each used once'); continue; }
    seen.add(f.id);
    if (!isText(f.where) || !isText(f.problem)) errors.push('check.json ' + f.id + ': needs "where" and "problem"');
    if (isText(f.answer) && !/^(fixed|kept|needs pack):\s*\S/i.test(f.answer)) errors.push('check.json ' + f.id + ': "answer" must start with "fixed:", "kept:" or "needs pack:"');
  }
}

// The status is worked out from the files, so nobody has to set it and it can't be wrong.
export function statusOf({ pack, lessons, check }) {
  if (lessons?.live === true) return 'live';
  if (check?.claude_read) return 'read by Claude';
  if (check) { const flags = list(check.flags); return !flags.length ? 'checked' : flags.every(answered) ? 'fixed' : 'flagged'; }
  if (lessons) return 'written';
  return pack ? 'researched' : 'empty';
}

export async function checkStations({ root = DEFAULT_ROOT, only = [] } = {}) {
  const { stations } = loadMap(root), courses = await existingCourses(root), results = [];
  for (const s of stations.values()) if (!!s.existing !== courses.has(s.id)) results.push({ id: s.id, status: 'map', errors: ['wings/map.json and learn-courses.js disagree about whether this station already exists'], warnings: [] });
  for (const folder of findFolders(root)) {
    if (only.length && !only.includes(folder.id)) continue;
    const errors = [], warnings = [], station = stations.get(folder.id), data = readStation(folder, errors);
    if (!station || station.wing.id !== folder.wing) errors.push('wings/' + folder.wing + '/' + folder.id + ' is not on the map (wings/map.json)');
    else if (station.existing) errors.push('this station already exists in learn-courses.js');
    else if (data.pack) {
      const facts = checkPack(data.pack, folder, errors, warnings);
      if (data.lessons) checkLessons(data.lessons, folder, station, facts, courses, errors, warnings);
      if (data.check && data.lessons) checkCheck(data.check, data.lessons, facts, errors);
      else if (data.check) errors.push('check.json is here but lessons.json is not');
    } else if (data.lessons || data.check) errors.push('there is no pack.json, so nothing here can be checked');
    const status = statusOf(data);
    if (data.lessons?.live === true && (!data.check?.claude_read || !list(data.check.flags).every(answered))) errors.push('live is true, but the station has open flags or no Claude read');
    results.push({ id: folder.id, status, errors, warnings, folder, station, data });
  }
  for (const id of only) if (!results.some(r => r.id === id)) results.push({ id, status: 'empty', errors: [stations.has(id) ? 'no files yet in wings/' + stations.get(id).wing.id + '/' + id : 'not on the map (wings/map.json)'], warnings: [] });
  return results;
}

// ---------- Building what the app loads ----------
export function liveScript(results, extra = []) {
  const row = q => [q.ask, q.right, q.wrong, q.why];
  const courses = results.filter(r => r.data?.lessons && r.station && (r.status === 'live' || extra.includes(r.id))).map(r => ({
    id: r.id, name: r.station.name, bay: r.station.wing.bay, wing: r.station.wing.name, intro: r.data.lessons.intro, theory: r.data.lessons.theory,
    lessons: r.data.lessons.lessons.map(l => ({ id: l.id, title: l.title, steps: l.steps.map(s => [s.heading, s.text]), check: l.check.map(row) })),
    more: list(r.data.lessons.more).map(row)
  }));
  return '// Built by `node tools/stations.mjs build` from the station folders in wings/. Don\'t edit it by hand.\n'
    + 'globalThis.lullCourses.push(' + (courses.length ? '\n' + courses.map(c => JSON.stringify(c)).join(',\n') + '\n' : '') + ');\n';
}
const START = '<!-- map: built by node tools/stations.mjs build -->', END = '<!-- /map -->';
export function mapText(root, liveIds) {
  const { map, stations } = loadMap(root), all = [...stations.values()], ready = s => s.existing || liveIds.includes(s.id);
  const lines = [map.floors.length + ' floors, ' + map.floors.reduce((n, f) => n + f.wings.length, 0) + ' wings, ' + all.length + ' stations. ' + all.filter(ready).length + ' are in the app (✓). **L** means licensed work, **T** means "take it in" (see Safety).'];
  for (const floor of map.floors) {
    lines.push('', '**' + floor.name + '**', '');
    for (const wing of floor.wings) lines.push('- ' + wing.name + ' (`' + wing.id + '`): ' + wing.stations.map(s => s.name + ' `' + s.id + '`' + (ready(s) ? ' ✓' : '') + (s.licensed ? ' **L**' : '') + (s.takeItIn ? ' **T**' : '')).join(', '));
  }
  return lines.join('\n');
}
const rulebookWith = (text, map) => {
  const a = text.indexOf(START), b = text.indexOf(END);
  if (a < 0 || b < a) throw new Error('docs/station-rulebook.md has lost its map markers');
  return text.slice(0, a + START.length) + '\n' + map + '\n' + text.slice(b);
};
const liveIdsOf = results => results.filter(r => r.status === 'live').map(r => r.id);

async function main([command = 'check', ...args]) {
  const root = DEFAULT_ROOT, livePath = join(root, 'wings/live.js'), bookPath = join(root, 'docs/station-rulebook.md');
  if (command === 'status') {
    const results = await checkStations();
    if (!results.length) console.log('No station has been started.');
    for (const r of results) console.log(r.id.padEnd(24) + r.status.padEnd(16) + (r.errors.length ? r.errors.length + ' to fix' : 'passes'));
    return 0;
  }
  if (command === 'check' || command === 'build') {
    const extra = command === 'build' && args[0] === '--with' ? args.slice(1) : [];
    const results = await checkStations({ only: command === 'check' ? args : [] });
    let failed = 0;
    for (const r of results) {
      if (command === 'check') {
        console.log((r.errors.length ? 'FAIL ' : 'ok   ') + r.id + ' (' + r.status + ')');
        for (const w of r.warnings) console.log('     look: ' + w);
      }
      if (command === 'check' || r.status === 'live' || extra.includes(r.id)) { failed += r.errors.length; for (const e of r.errors) console.log('     fix ' + r.id + ': ' + e); }
    }
    if (command === 'build') {
      if (failed) { console.log('Nothing built: fix the lines above first.'); return 1; }
      writeFileSync(livePath, liveScript(results, extra));
      if (!extra.length) writeFileSync(bookPath, rulebookWith(readFileSync(bookPath, 'utf8'), mapText(root, liveIdsOf(results))));
      console.log('Built wings/live.js: ' + (liveIdsOf(results).concat(extra).join(', ') || 'no new stations live yet') + (extra.length ? ' (preview only, don\'t commit)' : ''));
      return 0;
    }
    if (!args.length) {
      const book = readFileSync(bookPath, 'utf8');
      const fresh = readFileSync(livePath, 'utf8') === liveScript(results) && book === rulebookWith(book, mapText(root, liveIdsOf(results)));
      console.log((fresh ? 'ok   ' : 'FAIL ') + 'wings/live.js and the rulebook map match the station files');
      if (!fresh) { console.log('     fix: Claude runs node tools/stations.mjs build'); failed++; }
    }
    console.log(failed ? failed + ' to fix' : 'All station checks passed');
    return failed ? 1 : 0;
  }
  console.log('Use: node tools/stations.mjs check [ids] | status | build');
  return 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main(process.argv.slice(2));
