// Bubble Gauge: a daily look at whether AI is in a bubble. Lull and Gaffa both show data/daily/bubble.json.
//   node tools/bubble-gauge.mjs run     the morning job
//   node tools/bubble-gauge.mjs status  every reading, its colour and when it goes out of date
//   node tools/bubble-gauge.mjs plain   write today's file with no Gemini call
// The colours and the verdict come from checked readings and fixed rules. Gemini only writes the short
// daily lines, on the free key, and a line that fails a check is replaced by a plain one written by rule.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ANGLES, COLOURS, ECONOMISTS, GAUGES, PAST, STAGES, TERMS, TRACK, stageFor } from './bubble-bank.mjs';

export const MAX_REQUESTS = 6; // usually two: one to write and one to check. Retries count.
const KEEP_DAYS = 45, LOOK_BACK = 14, MAX_REPEAT = 0.3, NEED = 8;
const UA = 'LullDailyNews/1.0 (+https://woeman.github.io/lull/)';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d || '');
const dayNumber = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5);
const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const readJSON = async (path, blank) => { try { return JSON.parse(await readFile(path, 'utf8')); } catch { return blank; } };
const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- Colours and verdict ---------- */
function answer(gauge, side, ledger, today) {
  const rule = gauge[side], r = ledger.readings?.[gauge.id + '.' + side];
  const base = { q: rule.q, rule: rule.rule, yes: null };
  if (!r || !isDay(r.until) || !isDay(r.asOf) || !r.sources?.length || !r.v) return { ...base, why: 'No checked reading.' };
  if (r.until < today) return { ...base, why: 'The last reading, from ' + long(r.asOf) + ', is too old to use.' };
  if (Object.values(r.v).some(x => typeof x !== 'number' || !Number.isFinite(x))) return { ...base, why: 'No checked reading.' };
  return { ...base, yes: Boolean(rule.yes(r.v)), say: r.say, when: r.when, asOf: r.asOf, sources: r.sources, figures: rule.derived ? rule.derived(r.v).map(String) : [] };
}

export function readGauges(ledger, today) {
  return GAUGES.map(g => {
    const puffed = answer(g, 'puffed', ledger, today), leak = answer(g, 'leak', ledger, today);
    // A gauge needs both answers. With one missing it shows no colour at all.
    const known = puffed.yes !== null && leak.yes !== null;
    const colour = !known ? 'none' : puffed.yes && leak.yes ? 'red' : puffed.yes || leak.yes ? 'amber' : 'green';
    const o = ledger.other?.[g.id], other = o && isDay(o.until) && o.until >= today ? { say: o.say, when: o.when, name: o.name, link: o.link } : null;
    return { id: g.id, name: g.name, about: g.about, word: g.word, colour, label: COLOURS[colour], puffed, leak, other };
  });
}

const NUMBER = ['none', 'one', 'two', 'three', 'four', 'five'];
const names = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1);
export function verdict(gauges) {
  const answers = gauges.flatMap(g => [g.puffed.yes, g.leak.yes]), read = answers.filter(x => x !== null).length;
  const up = gauges.filter(g => g.puffed.yes), out = gauges.filter(g => g.leak.yes);
  const counts = { puffed: up.length, leaking: out.length, read, of: answers.length };
  if (read < NEED) return { stage: null, counts, name: 'Not enough fresh evidence', line: 'Too many readings are out of date to give a verdict today.', next: '' };
  const id = stageFor(up.length, out.length), s = STAGES[id];
  const missing = 4 - out.length;
  const next = id === 'shakeout'
    ? 'It stops being a shakeout when fewer than four gauges are losing air.'
    : (out.length ? NUMBER[out.length][0].toUpperCase() + NUMBER[out.length].slice(1) + (out.length === 1 ? ' gauge is' : ' gauges are') + ' losing air: ' + names(out.map(g => g.name)) + '. ' : 'No gauge is losing air. ')
      + (NUMBER[missing][0].toUpperCase() + NUMBER[missing].slice(1)) + ' more would make it a shakeout.';
  return { stage: id, counts, name: s.name, line: s.line, means: s.means, next };
}

/* ---------- What each day is given to say, so that days differ ---------- */
const AI = /\b(AI|A\.I\.|artificial intelligence|Nvidia|OpenAI|Anthropic|chatbots?|data ?cent(?:re|er)s?)\b/i;
const FIT = {
  chips: /\b(chips?|GPUs?|processors?|semiconductors?|Nvidia)\b/i,
  loans: /\b(debt|bonds?|bondholders?|loans?|lenders?|borrow\w*|credit)\b/i,
  funding: /\b(funding round|fundrais\w+|valuation|valued at|listing|IPO|float(?:ed)?|venture)\b/i,
  spending: /\b(capex|capital (?:spending|expenditure)|data ?cent(?:re|er)s?)\b/i,
  sales: /\b(revenue|subscribers?|paying customers|run rate)\b/i
};
// A story is linked only where its own title, summary or why line is about AI and about that gauge.
export function findLinks(day, markets, today) {
  const links = {};
  if (day?.dateISO === today) {
    const taken = {};
    for (const [gauge, fits] of Object.entries(FIT)) {
      const story = (day.stories || []).find(s => { const t = [s.title, s.summary, s.why].join(' '); return AI.test(t) && fits.test(t) && (taken[s.id] || 0) < 2; });
      if (story) { taken[story.id] = (taken[story.id] || 0) + 1; links[gauge] = [{ kind: 'story', id: story.id, title: story.title, from: story.source || '', dateISO: day.dateISO }]; }
    }
  }
  // The one price on the page that bears on this: what the US government pays to borrow sets the floor for every data centre loan.
  const y = markets?.items?.find(i => i.id === 'us10y');
  if (y && isDay(y.asOf) && dayNumber(today) - dayNumber(y.asOf) <= 6 && ['above', 'below'].includes(y.level)) (links.loans ||= []).push({ kind: 'market', id: 'us10y', title: 'US 10-year yield: ' + y.value.toFixed(2) + '%, ' + y.level + ' its year average of ' + y.yearAverage.toFixed(2) + '%', from: y.source, dateISO: y.asOf });
  return links;
}

export function plan({ dateISO, gauges, links, log }) {
  const n = dayNumber(dateISO), before = (log?.days || []).filter(d => d.dateISO < dateISO).sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const last = id => { const i = before.findLastIndex(d => d.economists?.includes(id)); return i < 0 ? 0 : i + 1; };
  const uses = id => before.filter(d => d.economists?.includes(id)).length;
  // Whoever has been away longest goes first. Three speak for a gauge and one for the takeaway.
  const queue = [...ECONOMISTS].sort((a, b) => last(a.id) - last(b.id) || ECONOMISTS.indexOf(a) - ECONOMISTS.indexOf(b));
  const pick = {}, used = new Set();
  const end = queue.filter(e => e.fits.includes('end'))[0]; used.add(end.id);
  for (const e of queue) {
    if (used.size >= 4) break; if (used.has(e.id)) continue;
    const g = e.fits.find(f => f !== 'end' && !pick[f]); if (g) { pick[g] = e; used.add(e.id); }
  }
  const line = e => ({ id: e.id, name: e.name, years: e.years, link: e.link, says: e.says[uses(e.id) % e.says.length] });
  return {
    dateISO, end: line(end),
    gauges: gauges.map((g, i) => {
      let angle = ANGLES[(n + i) % ANGLES.length]; const past = PAST[Math.floor((n + i) / ANGLES.length) % PAST.length];
      return { id: g.id, angle: angle.id, ask: angle.ask, past: angle.id === 'past' ? past : null, economist: pick[g.id] ? line(pick[g.id]) : null, links: links[g.id] || [] };
    })
  };
}

/* ---------- Checks on the written lines ---------- */
const numbersIn = t => [...String(t || '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m => String(+m[0].replace(/,/g, '')));
const BANNED = [
  [/\b(you should|investors should|time to (?:buy|sell)|(?:buy|sell|dump|short) (?:the )?(?:shares?|stocks?|Nvidia|Oracle)|good buy|bargain|safe bet)\b/i, 'gives investment advice'],
  [/\b(?:will|is going to|is about to|is certain to|is bound to) (?:burst|pop|crash|collapse|fall|rise|soar|fail)\b/i, 'states the future as fact'],
  [/\b(?:is|this is) (?:definitely|clearly|certainly) (?:a|not a) bubble\b/i, 'claims certainty'],
  [/buckle up|only time will tell|game.changer|in a world where|house of cards/i, 'uses a stock phrase'],
  [/[\u2013\u2014]/, 'has a dash in it'], [/[<>*_#`]|https?:/i, 'has markup or an address in it'], [/!/, 'has an exclamation mark']
];
const MONTH = /\b(January|February|March|April|May|June|July|August|September|October|November|December|quarter)\b/;
const shingles = t => { const w = String(t).toLowerCase().replace(/[^a-z0-9$%. ]/g, ' ').split(/\s+/).filter(Boolean), out = new Set(); for (let i = 0; i + 4 <= w.length; i++) out.add(w.slice(i, i + 4).join(' ')); return out; };
export function repeated(text, earlier) {
  const a = shingles(text); if (!a.size) return 0;
  return Math.max(0, ...earlier.map(e => { const b = shingles(e); let n = 0; for (const x of a) if (b.has(x)) n++; return n / a.size; }));
}
const opening = t => String(t).toLowerCase().split(/\s+/).slice(0, 4).join(' ');

export function evidenceFor(g, p, day) {
  const linked = p.links.map(l => { const s = l.kind === 'story' && (day?.stories || []).find(x => x.id === l.id); return s ? 'Today\'s linked story: ' + [s.title, s.summary, s.why, ...(s.long?.paragraphs || []).map(x => x.text)].join(' ').slice(0, 2600) : 'Today\'s price: ' + l.title + ' (' + long(l.dateISO) + ')'; });
  return [
    g.about + '.',
    ...[g.puffed, g.leak].flatMap(a => a.yes === null ? [a.why] : [a.say + ' (' + a.when + ')' + (a.figures.length ? ' Worked out from that: ' + a.figures.join(', ') + '.' : '')]),
    g.other ? 'The calmer side: ' + g.other.say + ' (' + g.other.when + ')' : '',
    ...linked, p.past ? 'Past boom: ' + p.past.say : '', p.economist ? p.economist.says : ''
  ].filter(Boolean);
}

// Every fault a line has. No faults means it may be shown.
export function checkLine(text, { min, max, evidence, economist, others = [], earlier = [] }) {
  const faults = [], t = String(text || '').trim(), n = words(t);
  if (n < min || n > max) faults.push('is ' + n + ' words, not ' + min + ' to ' + max);
  for (const [re, what] of BANNED) if (re.test(t)) faults.push(what);
  const allowed = new Set(numbersIn(evidence.join(' '))), stray = numbersIn(t).filter(x => !allowed.has(x));
  if (stray.length) faults.push('has a figure that is not in its evidence: ' + stray.join(', '));
  if (numbersIn(t).some(x => x.includes('.') || +x > 31) && !MONTH.test(t)) faults.push('gives a figure without saying which month or quarter it is from');
  const last = economist?.name.split(' ').at(-1);
  if (economist && !t.includes(economist.name)) faults.push('does not name ' + economist.name);
  for (const e of ECONOMISTS) { const name = e.name.split(' ').at(-1); if (name !== last && new RegExp('\\b' + name + '\\b').test(t)) faults.push('names ' + e.name + ', who was not asked for'); }
  const same = repeated(t, earlier); if (same > MAX_REPEAT) faults.push('repeats an earlier day');
  if (earlier.some(e => opening(e) === opening(t))) faults.push('opens like an earlier day');
  if (repeated(t, others) > MAX_REPEAT) faults.push('repeats another line on the page');
  return faults;
}

/* ---------- Lines written by rule, for when Gemini is away or a line fails ---------- */
function plainLine(g, p) {
  const known = [g.puffed, g.leak].filter(a => a.yes !== null), a = known.length ? known[dayNumber(p.dateISO || '2026-01-01') % known.length] : null;
  if (!a) return g.puffed.why || 'No checked reading today.';
  return [a.say, p.economist?.says].filter(Boolean).join(' ');
}
const plainEnd = (v, p) => [v.stage ? v.counts.puffed + ' of 5 gauges are puffed up and ' + v.counts.leaking + ' of 5 are losing air.' : v.line, v.means && v.stage ? 'That is what the rules call a ' + v.name.toLowerCase() + '.' : '', p.end.says].filter(Boolean).join(' ');

/* ---------- Writing the day ---------- */
const LINES = { type: 'object', properties: { lines: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, text: { type: 'string' } }, required: ['id', 'text'] } } }, required: ['lines'] };
const CLAIMS = { type: 'object', properties: { claims: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, problem: { type: 'string' } }, required: ['id', 'problem'] } } }, required: ['claims'] };
const RULES = [
  'You write Bubble Gauge, a short daily section in a news app. It asks whether AI is in a bubble. Readers are bright adults who do not work in finance.',
  'Use everyday words and short sentences. If you must use a money word, explain it in the same sentence. Australian spelling. Write US$ before American money.',
  'Use only the evidence given for that line. Never add a figure, name, date, cause or quote. Copy figures exactly. When you give a figure, say which month or quarter it is from.',
  'The colours and the verdict are already decided by fixed rules. Agree with them and do not announce them. Do not predict, and give no advice about shares or money.',
  'Where an economist is given, use their full name once and apply their idea to this evidence. Do not claim they have said anything about AI. Name no other economist.',
  'No dashes, exclamation marks, headings, lists or web addresses. No stock phrases.'
];

async function writeLines({ gemini, gauges, today, v, day, log, dateISO, note }) {
  const recent = (log.days || []).filter(d => d.dateISO < dateISO).slice(-LOOK_BACK);
  const jobs = today.gauges.map((p, i) => ({ id: p.id, min: 20, max: 62, economist: p.economist, ask: p.ask, evidence: evidenceFor(gauges[i], p, day), earlier: recent.map(d => d.texts?.[p.id]).filter(Boolean) })).filter((_, i) => gauges[i].colour !== 'none');
  jobs.push({
    id: 'end', min: 35, max: 90, economist: today.end, earlier: recent.map(d => d.texts?.end).filter(Boolean),
    ask: 'The takeaway. In plain words, say where we are, why, and the one or two things to watch for next. Give the main point first.',
    evidence: ['The verdict from the rules: ' + v.name + '. ' + v.line + ' ' + (v.means || ''), v.counts.puffed + ' of 5 gauges are puffed up. ' + v.counts.leaking + ' of 5 are losing air. ' + v.next, ...gauges.map(g => g.name + ' is at ' + g.label + '. ' + [g.puffed, g.leak].filter(a => a.yes !== null).map(a => a.say + ' (' + a.when + ')').join(' ')), today.end.says]
  });
  const good = {}, faults = {};
  const block = j => ['LINE ' + j.id + ' (' + j.min + ' to ' + j.max + ' words)', 'How to come at it today: ' + j.ask, j.economist ? 'Economist to use: ' + j.economist.name + '. Idea: ' + j.economist.says : 'No economist in this line.', 'Evidence:\n- ' + j.evidence.join('\n- '), j.earlier.length ? 'Already said on other days, so say something different and open differently:\n- ' + j.earlier.slice(-6).join('\n- ') : '', faults[j.id]?.length ? 'Your last try was refused because it ' + faults[j.id].join('; it ') + '.' : ''].filter(Boolean).join('\n');
  for (let round = 0; round < 2; round++) {
    const left = jobs.filter(j => !good[j.id]); if (!left.length) break;
    const got = await gemini.generate([...RULES, '', 'Write one paragraph for each line below. Return JSON with a lines array of {id, text}.', '', ...left.map(block)].join('\n'), LINES);
    const tried = {};
    for (const j of left) {
      const text = String(got?.lines?.find(l => l.id === j.id)?.text || '').replace(/\s+/g, ' ').trim();
      faults[j.id] = checkLine(text, { ...j, others: Object.values({ ...good, ...tried }) }); if (!faults[j.id].length) tried[j.id] = text;
    }
    if (Object.keys(tried).length) {
      const checked = await gemini.generate(['You are a strict fact checker. For each line, compare every claim with its evidence only. Report a line when it says something the evidence does not support, puts a figure in the wrong month, quarter or company, claims an economist spoke about AI, predicts, advises, or contradicts the verdict. A plain explanation of a common money word is allowed. Return JSON with a claims array of {id, problem}. Empty if all are supported.', '', 'The verdict: ' + v.name + '. ' + v.line, ...left.filter(j => tried[j.id]).map(j => 'LINE ' + j.id + ': ' + tried[j.id] + '\nEvidence:\n- ' + j.evidence.join('\n- '))].join('\n\n'), CLAIMS);
      if (!Array.isArray(checked?.claims)) throw new Error('The fact check gave no answer.');
      for (const [id, text] of Object.entries(tried)) { const p = checked.claims.filter(c => c.id === id || !jobs.some(j => j.id === c.id)); if (p.length) faults[id] = p.map(c => 'failed the fact check: ' + String(c.problem).slice(0, 200)); else good[id] = text; }
    }
    Object.assign(note.good, good); note.faults = Object.fromEntries(Object.entries(faults).filter(([id]) => !good[id]));
  }
  return good;
}

/* ---------- Figures that can be read without anyone's help ---------- */
async function getText(url, fetchImpl) { const r = await fetchImpl(url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(new URL(url).host + ' returned ' + r.status); return r.text(); }

export const COMPANIES = [
  { name: 'Microsoft', cik: '0000789019', spent: 'PaymentsToAcquirePropertyPlantAndEquipment' },
  { name: 'Alphabet', cik: '0001652044', spent: 'PaymentsToAcquirePropertyPlantAndEquipment' },
  { name: 'Amazon', cik: '0001018724', spent: 'PaymentsToAcquireProductiveAssets' },
  { name: 'Meta', cik: '0001326801', spent: 'PaymentsToAcquirePropertyPlantAndEquipment' }
];
// Companies often report the year so far. The three months are that, less the year so far one quarter earlier.
export function quarterValue(rows, end) {
  const span = r => (Date.parse(r.end) - Date.parse(r.start)) / 864e5, at = rows.filter(r => r.end === end && r.start), one = at.find(r => span(r) > 80 && span(r) < 100);
  if (one) return one.val;
  const e = new Date(end + 'T00:00:00Z'), before = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() - 2, 0)).toISOString().slice(0, 10);
  for (const r of at.sort((a, b) => span(a) - span(b))) { const p = rows.find(x => x.end === before && x.start === r.start); if (p && span(r) < 380) return r.val - p.val; }
  return null;
}
async function refreshSpending(ledger, { fetchImpl, today }) {
  const old = ledger.readings['spending.puffed'], next = new Date(old.asOf + 'T00:00:00Z');
  const end = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 4, 0)).toISOString().slice(0, 10);
  if (dayNumber(today) - dayNumber(end) < 20) return ''; // nobody has reported the next quarter yet
  let spent = 0, cash = 0;
  for (const c of COMPANIES) {
    const load = async tag => JSON.parse(await getText('https://data.sec.gov/api/xbrl/companyconcept/CIK' + c.cik + '/us-gaap/' + tag + '.json', fetchImpl)).units?.USD || [];
    const s = quarterValue(await load(c.spent), end), m = quarterValue(await load('NetCashProvidedByUsedInOperatingActivities'), end);
    if (s === null || m === null) return c.name + ' has not reported the quarter to ' + long(end) + ' yet.';
    if (s < 5e9 || s > 3e11 || m < -5e10 || m > 3e11) throw new Error(c.name + ' gave a figure outside a believable range');
    spent += s / 1e9; cash += m / 1e9;
  }
  if (Math.abs(spent / old.v.spent - 1) > 0.6 || Math.abs(cash / old.v.cash - 1) > 0.6) throw new Error('The four companies\' total moved too far to trust without a look');
  spent = +spent.toFixed(1); cash = +cash.toFixed(1);
  const e = new Date(end + 'T00:00:00Z'), month = (d, y) => d.toLocaleDateString('en-AU', { month: 'long', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' });
  ledger.readings['spending.puffed'] = {
    v: { spent, cash }, say: `Microsoft, Alphabet, Amazon and Meta spent US$${spent} billion on buildings and equipment. After running costs, their businesses made US$${cash} billion in cash.`,
    when: month(new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() - 2, 1))) + ' to ' + month(e, true), asOf: end, until: new Date(e.getTime() + 143 * 864e5).toISOString().slice(0, 10),
    sources: COMPANIES.map(c => ({ name: c.name + '\'s filings', link: 'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=' + c.cik + '&type=10-Q' }))
  };
  return 'New company filings read, for the quarter to ' + long(end) + '.';
}
async function refreshCredit(ledger, { fetchImpl, today }) {
  const rows = (await getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=NFCICREDIT', fetchImpl)).split(/\r?\n/).slice(1).map(l => l.split(',')).filter(r => isDay(r[0]) && r[1] && Number.isFinite(+r[1]));
  const [date, raw] = rows.at(-1) || [], v = +(+raw).toFixed(3); if (!date || Math.abs(v) > 8 || dayNumber(today) - dayNumber(date) > 40) throw new Error('FRED gave no usable credit index');
  const o = ledger.other.loans; if (date <= o.asOf && v === o.v) return '';
  Object.assign(o, { v, asOf: date, say: `The wider loan market is ${v > 0.5 ? 'under strain too' : v > 0.1 ? 'a little tighter than usual' : 'calm'}. On FRED, the Chicago Fed's credit index was ${v}, where zero is average and higher means tighter.`, when: 'week to ' + long(date), until: new Date(Date.parse(date) + 35 * 864e5).toISOString().slice(0, 10) });
  return 'New credit index read.';
}

/* ---------- The whole day ---------- */
export function build({ dateISO, gauges, v, today, texts = {}, log }) {
  const before = (log.days || []).filter(d => d.dateISO < dateISO).at(-1), by = id => texts[id] ? 'ai' : 'rule';
  const lines = gauges.map((g, i) => ({ text: texts[g.id] || plainLine(g, { ...today.gauges[i], dateISO }), by: by(g.id) }));
  const changed = before ? gauges.filter(g => before.colours?.[g.id] && before.colours[g.id] !== g.colour).map(g => g.name + ' went from ' + COLOURS[before.colours[g.id]] + ' to ' + g.label + '.') : [];
  const trim = a => ({ q: a.q, rule: a.rule, yes: a.yes, ...(a.yes === null ? { why: a.why } : { say: a.say, when: a.when, sources: a.sources }) });
  return {
    v: 1, dateISO, stage: v.stage, name: v.name, line: v.line, next: v.next, counts: v.counts,
    track: TRACK.map(id => ({ id, name: STAGES[id].name, means: STAGES[id].means })),
    gauges: gauges.map((g, i) => ({ id: g.id, name: g.name, about: g.about, colour: g.colour, label: g.label, today: lines[i], links: today.gauges[i].links, puffed: trim(g.puffed), leak: trim(g.leak), other: g.other, word: g.word, past: today.gauges[i].past && texts[g.id] ? { name: today.gauges[i].past.name, link: today.gauges[i].past.link } : null })),
    takeaway: { text: texts.end || plainEnd(v, today), by: by('end') },
    economists: [...today.gauges.map(p => p.economist), today.end].filter(Boolean).map(({ name, years, says, link }) => ({ name, years, says, link })),
    terms: TERMS, changed
  };
}

export function checkFile(f) {
  const bad = [], add = t => bad.push(t);
  if (!isDay(f?.dateISO)) add('no date'); if (f?.gauges?.length !== 5) return [...bad, 'not five gauges'];
  for (const g of f.gauges) {
    if (g.colour !== 'none') for (const a of [g.puffed, g.leak]) if (a.yes === null || !a.say || !a.when || !a.sources?.length || a.sources.some(s => !/^https:\/\//.test(s.link))) add(g.id + ' has a colour without dated, sourced evidence');
    if (!g.today?.text) add(g.id + ' has nothing to say'); if (!g.word?.means) add(g.id + ' explains no word');
  }
  if (!f.takeaway?.text) add('no takeaway'); if ((f.economists || []).length < 3) add('fewer than three economists');
  if (f.stage && !STAGES[f.stage]) add('unknown stage'); if (f.stage && f.stage !== stageFor(f.counts.puffed, f.counts.leaking)) add('the stage does not match the count');
  return bad;
}

async function save(path, data) { await mkdir(dirname(path), { recursive: true }); await writeFile(path + '.tmp', JSON.stringify(data, null, 2) + '\n'); await rename(path + '.tmp', path); }

export async function runBubbleGauge({ root = ROOT, dateISO, gemini = null, fetchImpl = null, log: say = console } = {}) {
  const at = name => join(root, 'data/daily', name);
  const ledger = await readJSON(at('bubble-ledger.json'), null); if (!ledger) throw new Error('The ledger of readings is missing.');
  const log = await readJSON(at('bubble-log.json'), { days: [] }), saved = await readJSON(at('bubble.json'), null);
  const same = saved?.dateISO === dateISO ? saved : null;
  if (same && [...same.gauges.map(g => g.today.by), same.takeaway.by].every(x => x === 'ai')) return { status: 'exists', file: same };
  if (fetchImpl) for (const read of [refreshSpending, refreshCredit]) try { const said = await read(ledger, { fetchImpl, today: dateISO }); if (said) say.log?.('Bubble Gauge: ' + said); } catch (e) { say.error?.('Bubble Gauge kept its last reading. ' + (e.message || e)); }
  const day = await readJSON(at(dateISO + '.json'), null), markets = await readJSON(at('markets.json'), null);
  const gauges = readGauges(ledger, dateISO), v = verdict(gauges), today = plan({ dateISO, gauges, links: findLinks(day, markets, dateISO), log });
  const note = { good: {}, faults: {}, stopped: '' };
  if (gemini) try { await writeLines({ gemini, gauges, today, v, day, log, dateISO, note }); } catch (e) { note.stopped = String(e.message || e).slice(0, 200); say.error?.('Bubble Gauge stopped writing. ' + note.stopped); }
  for (const [id, why] of Object.entries(note.faults)) say.error?.('Bubble Gauge wrote the ' + id + ' line by rule, because the written one ' + why.join('; ') + '.');
  const file = build({ dateISO, gauges, v, today, texts: note.good, log }), bad = checkFile(file);
  if (bad.length) throw new Error('Today\'s file did not pass: ' + bad.join('; '));
  log.days = [...log.days.filter(d => d.dateISO !== dateISO), { dateISO, stage: v.stage, colours: Object.fromEntries(gauges.map(g => [g.id, g.colour])), economists: [...today.gauges.map(p => p.economist?.id), today.end.id].filter(Boolean), angles: Object.fromEntries(today.gauges.map(p => [p.id, p.angle])), texts: { ...Object.fromEntries(file.gauges.map(g => [g.id, g.today.text])), end: file.takeaway.text } }].sort((a, b) => a.dateISO.localeCompare(b.dateISO)).slice(-KEEP_DAYS);
  await save(at('bubble.json'), file); await save(at('bubble-log.json'), log); await save(at('bubble-ledger.json'), ledger);
  return { status: 'saved', file, byRule: [...file.gauges.filter(g => g.today.by === 'rule').map(g => g.name), ...(file.takeaway.by === 'rule' ? ['takeaway'] : [])], stale: gauges.filter(g => g.colour === 'none').map(g => g.name) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createGemini, sydneyDate } = await import('./daily-news.mjs');
  const dateISO = sydneyDate(), what = process.argv[2] || 'status';
  if (what === 'status') {
    const ledger = await readJSON(join(ROOT, 'data/daily/bubble-ledger.json'), {}), gauges = readGauges(ledger, dateISO), v = verdict(gauges);
    for (const g of gauges) { console.log(g.name + ': ' + g.label); for (const side of ['puffed', 'leak']) { const a = g[side], r = ledger.readings[g.id + '.' + side]; console.log('  ' + a.q + ' ' + (a.yes === null ? a.why : a.yes ? 'Yes.' : 'No.') + ' ' + (r ? r.say + ' [' + r.when + ', good until ' + r.until + ']' : '')); } }
    console.log(v.name + '. ' + v.line + ' ' + v.next);
  } else if (what === 'run' || what === 'plain') {
    // Never fails the job: the page keeps yesterday's gauge, which says its own date.
    try {
      let n = 0; const key = process.env.GEMINI_API_KEY;
      const gemini = what === 'run' && key ? createGemini({ apiKey: key, fetchImpl: fetch, reserve: async () => ++n <= MAX_REQUESTS }) : null;
      const r = await runBubbleGauge({ dateISO, gemini, fetchImpl: what === 'run' ? fetch : null });
      console.log('Bubble Gauge: ' + r.status + '. ' + r.file.name + '. ' + (r.byRule?.length ? 'Written by rule: ' + r.byRule.join(', ') + '. ' : '') + (r.stale?.length ? 'Out of date, needs a checked reading: ' + r.stale.join(', ') + '. ' : '') + n + ' free Gemini requests.');
    } catch (e) { console.error('Bubble Gauge was not updated. ' + (e.message || e)); }
  } else { console.error('Use run, plain or status.'); process.exitCode = 1; }
}
