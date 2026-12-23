// Today: LULL's daily check-in. Each day follows the newest Cedent edition from Oddly Enough:
// the Frameworks desk for that edition chooses an economist, a thinker and a politics idea of the day
// (today-picks.json can override any of them), and Today's 5 quizzes those plus cards due for review.
// The who's-who library is today-cards.js (plain English) joined to LULL's own libraries.
// Progress is kept in this browser under lull.today, so LULL's Progress backup includes it.
(() => {
  'use strict';
  const SOURCES = ['https://woeman.github.io/oddly-enough/', 'https://raw.githubusercontent.com/woeman/oddly-enough/main/'];
  const PAPER = 'https://woeman.github.io/oddly-enough/';
  const KEY = 'lull.today', DAYS_KEY = 'lull.today.days';
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  // norm keeps Latin letters only, so it must not be changed: card IDs (and so saved progress) are
  // built from it. Search uses its own key, which keeps letters, marks and digits of every script.
  const searchKey = s => String(s || '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isoDay = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDay(d); };

  // ---------- Library: plain cards joined to LULL's deeper data ----------
  const CATS = globalThis.lullTodayCats || [];
  const COLOURS = { thinkers: 'teal', economists: 'gold', people: 'rose', ideas: 'rose', politics: 'rose', science: 'lilac', mixups: 'lilac', elements: 'lilac', body: 'lilac', languages: 'tone-sky', today: 'gold', due: 'teal', shaky: 'rose' };
  const X = globalThis.lullTodayExtras || {};
  const items = new Map();   // id -> item
  const byName = new Map();  // normalised name -> item
  const add = item => {
    const key = norm(item.name);
    const mine = byName.get(key);
    if (mine && item.source === 'lull') { // a plain card already covers this name: keep it, add LULL's facts
      if (item.work && !mine.work) mine.work = item.work;
      if (item.lullIdea && !mine.lullIdea) mine.lullIdea = item.lullIdea;
      if (item.station && !mine.station) mine.station = item.station;
      if (item.school && !mine.school) mine.school = item.school;
      return mine;
    }
    items.set(item.id, item); if (!byName.has(key)) byName.set(key, item); return item;
  };
  const stationFor = { thinkers: 'philosophy', economists: 'economics', ideas: 'politics', people: 'politics', politics: 'politics', science: 'mathematics', elements: 'chemistry', body: 'anatomy' };
  for (const c of globalThis.lullTodayCards || []) add({ ...c, source: 'plain', station: stationFor[c.cat] });
  const lullThinkers = (data, cat, station, prefix) => {
    if (!data) return;
    for (const t of data.thinkers) {
      const [name, dates, from, work, idea, school] = t;
      add({ id: prefix + norm(name).replace(/ /g, '-'), cat, name, tag: data.schools[school], school: data.schools[school], era: dates, idea, lullIdea: idea, work, why: work && work !== 'No writings survive' ? 'Key work: ' + work + '.' : '', rel: [], source: 'lull', station });
    }
  };
  lullThinkers(globalThis.lullPhilosophyThinkers, 'thinkers', 'philosophy', 'ph:');
  lullThinkers(globalThis.lullEconomicsThinkers, 'economists', 'economics', 'ec:');
  lullThinkers(globalThis.lullPoliticsThinkers, 'thinkers', 'politics', 'po:');
  const ideas = globalThis.lullPoliticsIdeas || {};
  for (const board of ['ideologies', 'concepts', 'systems']) for (const [group, list] of ideas[board] || []) for (const [name, who, explain, extra] of list) {
    add({ id: 'pi:' + norm(name).replace(/ /g, '-'), cat: 'ideas', name, tag: group, era: extra || '', idea: explain, lullIdea: explain, why: who ? 'Linked with ' + who + '.' : '', rel: [], source: 'lull', station: 'politics' });
  }
  // Language words: one card per word per language, so each is tracked on its own.
  const LANGS = X.languages || [];
  for (const w of X.langWords || []) for (const L of LANGS) {
    const [word, rom] = w[L.id] || []; if (!word) continue;
    const others = (X.langWords || []).filter(o => o !== w && o[L.id]).map(o => o[L.id][0]);
    items.set('lw:' + L.id + ':' + norm(w.en).replace(/ /g, '-'), { id: 'lw:' + L.id + ':' + norm(w.en).replace(/ /g, '-'), cat: 'languages', name: word, tag: L.name, era: rom || '', idea: '“' + w.en + '” in ' + L.name + (rom ? ' (' + rom + ')' : ''), why: '', rel: [], source: 'plain', lang: L.id, en: w.en,
      q: { q: 'How do you say “' + w.en + '” in ' + L.name + '?', a: word, w: others } });
  }
  const all = () => [...items.values()];
  const find = name => {
    if (!name) return null;
    const key = norm(name);
    if (byName.has(key)) return byName.get(key);
    const last = key.split(' ').pop();
    return all().find(i => norm(i.name).split(' ').pop() === last && ['economists', 'thinkers'].includes(i.cat)) || all().find(i => norm(i.name).includes(key)) || null;
  };
  const catLabel = id => ({ ...Object.fromEntries(CATS.map(c => [c.id, c.label])) })[id] || id;

  // ---------- Progress ----------
  // Each card's record: box, due and the right/wrong counts come from quiz answers only; conf is how
  // sure you said you were after answering; self is the card's own "How sure am I?" rating.
  const blank = () => ({ v: 2, items: {}, days: [], streak: 0, last: '', quizzes: 0 });
  let store;
  try { store = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { store = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const rec = id => store.items[id];
  const BOXES = [1, 1, 3, 7, 14, 30, 60];
  // Older saves let a self-rating push a card into box 2 ("known") with no right answers. Quiz answers
  // can raise the box by at most one per right answer, so a box above the right count was never earned:
  // lower it, keep everything else, and keep the old rating as the card's self-rating.
  function migrate(st) {
    if (!st || typeof st !== 'object') return blank();
    if (!st.items || typeof st.items !== 'object') st.items = {};
    if ((st.v || 1) >= 2) return st;
    for (const r of Object.values(st.items)) {
      if (!r || typeof r !== 'object') continue;
      const right = +r.right || 0, box = +r.box || 0;
      if (!(+r.seen) && r.self == null && typeof r.conf === 'number') r.self = r.conf;
      if (box > right) { r.box = right; const soon = addDays(isoDay(), BOXES[right] || 1); if (!r.due || r.due > soon) r.due = soon; }
    }
    st.v = 2;
    return st;
  }
  try { store = migrate(store); save(); } catch {}
  // How sure you feel: your newest rating, whether given on the card or after a quiz answer.
  const feel = r => !r ? 0 : r.self != null && (!r.seen || (r.selfAt || 0) >= (r.lastAt || 0)) ? r.self : (r.conf ?? 50);
  // Known needs real answers: box 2 or more (two right answers, the second one sure) and still sure.
  const isKnown = r => !!r && (r.seen || 0) > 0 && r.box >= 2 && r.right >= 2 && r.conf >= 70;
  const status = id => { const r = rec(id); if (!r) return 'new'; if (isKnown(r)) return 'known'; if (feel(r) < 50) return 'shaky'; if (!r.seen) return 'new'; return 'learning'; };
  const due = id => { const r = rec(id); return !!r && !!r.due && r.due <= isoDay(); };
  const fresh = () => ({ box: 0, conf: 50, seen: 0, right: 0, wrong: 0, due: isoDay() });
  function answer(id, correct, conf) {
    const r = store.items[id] || (store.items[id] = fresh());
    r.seen++; correct ? r.right++ : r.wrong++;
    r.box = correct ? (conf >= 60 ? Math.min(r.box + 1, 6) : Math.max(r.box, 1)) : 0;
    r.conf = conf; r.last = isoDay(); r.lastAt = Date.now(); r.due = addDays(isoDay(), BOXES[r.box]);
    save();
  }
  // A self-rating is kept on its own and never moves the box or the known status. A low one asks
  // for practice: the card comes up for review by tomorrow at the latest.
  function setConfidence(id, conf) {
    const r = store.items[id] || (store.items[id] = { ...fresh(), due: addDays(isoDay(), 1) });
    r.self = conf; r.selfAt = Date.now();
    if (conf < 45) { const soon = addDays(isoDay(), 1); if (!r.due || r.due > soon) r.due = soon; }
    save();
  }
  function markDay() {
    const t = isoDay(); if (store.days.includes(t)) return;
    store.streak = store.last === addDays(t, -1) ? store.streak + 1 : 1;
    store.last = t; store.days.push(t); store.days = store.days.slice(-400); save();
  }

  // ---------- The day's edition ----------
  async function getJSON(path) {
    let lastErr;
    for (const base of SOURCES) {
      try { const r = await fetch(base + path, { cache: 'no-cache' }); if (r.ok) return await r.json(); lastErr = new Error(r.status); } catch (e) { lastErr = e; }
    }
    throw lastErr;
  }
  async function getLocal(path) { try { const r = await fetch(path, { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch { return null; } }
  const PRISM = { Smith: 'Adam Smith', Marx: 'Karl Marx', Keynes: 'John Maynard Keynes', Hayek: 'Friedrich Hayek', Friedman: 'Milton Friedman', North: 'Douglass North', Buchanan: 'James Buchanan' };
  const ETHOS = { Duties: 'Immanuel Kant', Consequences: 'John Stuart Mill', Virtues: 'Aristotle' };
  const ETHOS_LINE = { Duties: 'Today\'s moral question is about duty: what is owed, whatever the outcome.', Consequences: 'Today\'s moral question is about consequences: who ends up better or worse off.', Virtues: 'Today\'s moral question is about character: what kind of people this rewards.' };
  const TOPIC_IDEAS = [
    [/hearing|committee|congress|senate|inquiry|oversight/, 'Checks and balances'],
    [/lobby|subsid|bail ?out|rescue/, 'Rent-seeking'],
    [/independen|central bank|\bfed\b|reserve bank|\brba\b/, 'Separation of powers'],
    [/budget|deficit|myefo|spending|tax/, 'Public choice'],
    [/hack|cyber|breach|ransom|data/, 'Social contract'],
    [/tanker|strait|oil|war|sanction|tariff|border/, 'Sovereignty'],
    [/election|vote|poll|ballot/, 'Median voter theorem'],
    [/rules|regulat|disclos|filing|guarantee|norm/, 'Institutions as rules of the game']
  ];
  // For editions that came out before the Frameworks desk: match the story's words, else take turns.
  const ECON_TOPICS = [[/oil|tanker|insur|underwrit|risk|claims/, 'Frank Knight'], [/bank|rate|inflation|reserve|recession|stimulus|budget|deficit/, 'John Maynard Keynes'],
    [/chip|ai |nvidia|tech|innovation|startup/, 'Joseph Schumpeter'], [/rule|regulat|court|institution|governance|board|filing|disclos/, 'Douglass North'],
    [/tariff|trade|export|import/, 'David Ricardo'], [/wage|worker|union|labour|labor|strike/, 'Karl Marx'], [/market|price|competition/, 'Adam Smith']];
  const THINK_TOPICS = [[/power|control|surveil|secret|classified|hearing|interrogat/, 'Michel Foucault'], [/state|war|security|order|navy|military/, 'Thomas Hobbes'],
    [/promise|duty|law|rule|honest/, 'Immanuel Kant'], [/harm|safety|welfare|benefit|cost/, 'John Stuart Mill'], [/character|courage|patience|virtue|greed/, 'Aristotle']];
  const ECON_ROTATE = ['Adam Smith', 'John Maynard Keynes', 'Friedrich Hayek', 'Milton Friedman', 'Karl Marx', 'Douglass North', 'Joseph Schumpeter', 'Elinor Ostrom'];
  const THINK_ROTATE = ['Aristotle', 'Immanuel Kant', 'John Stuart Mill', 'Hannah Arendt', 'Thomas Hobbes', 'John Locke', 'Simone de Beauvoir', 'Confucius'];
  const ROTATE = ['Liberalism', 'Libertarianism', 'Conservatism', 'Social democracy', 'Socialism', 'Populism', 'Nationalism', 'Neoliberalism', 'Green politics', 'Rule of law', 'Social contract', 'Tyranny of the majority'];
  const reading = v => Array.isArray(v) ? v.join(' ') : (v || '');

  async function buildDay(editionId) {
    if (globalThis.lullTodayLib?.buildDay) return globalThis.lullTodayLib.buildDay(editionId);
    const dailyIndex = await getLocal('data/daily/index.json');
    const dailyDays = (dailyIndex?.days || []).slice().sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || ''));
    const dailyPick = editionId && String(editionId).startsWith('daily-') ? dailyDays.find(d => 'daily-' + d.dateISO === editionId) : (!editionId && dailyDays.length ? dailyDays[dailyDays.length - 1] : null);
    if (dailyPick) {
      const storyFile = await getLocal('data/daily/' + dailyPick.dateISO + '.json');
      if (storyFile?.title) {
        const fw = storyFile.frameworks || {};
        const mixed = dailyDays.map(d => ({ id: 'daily-' + d.dateISO, dateISO: d.dateISO, kind: 'daily' }));
        const focus = fw.prism?.focus;
        const econName = PRISM[focus] || 'Adam Smith';
        const w = fw.ethos?.weights || {}; const top = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
        return {
          kind: 'daily', edition: 'daily-' + dailyPick.dateISO, no: '', date: storyFile.date || dailyPick.dateISO, dateISO: dailyPick.dateISO, lead: storyFile.title,
          story: { id: 'daily-' + dailyPick.dateISO, title: storyFile.title, summary: storyFile.summary || '', reason: storyFile.reason || '', takeaway: storyFile.takeaway || '' },
          hasFrameworks: true, frameworks: fw, source: storyFile.source || '', link: storyFile.link || '',
          economist: { name: econName, why: reading(fw.prism?.positions?.[focus]) || fw.prism?.summary || '', lens: 'prism' },
          thinkers: [{ name: ETHOS[top] || 'Aristotle', why: (ETHOS_LINE[top] || '') + ' ' + reading(fw.ethos?.positions?.[top]), lens: 'ethos' }],
          politics: { name: 'Liberalism', why: fw.spectrum?.summary || '', lens: 'spectrum' },
          thread: [], editions: mixed
        };
      }
    }
    const [index, picksFile, desk] = await Promise.all([getJSON('data/cedent/index.json'), getLocal('today-picks.json'), getJSON('data/news/desk.json').catch(() => null)]);
    const editions = (index.editions || []).slice().sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || ''));
    const ed = editions.find(e => e.id === editionId) || editions[editions.length - 1];
    let d = desk && desk.edition === ed.id ? desk : null;
    if (!d) d = await getJSON('data/news/desks/' + ed.id + '.json').catch(() => null);
    const pick = picksFile?.editions?.[ed.id] || {};
    const stories = d?.stories || [];
    const story = stories.find(s => s.id === pick.story) || stories.find(s => s.brief === 0) || stories[0] || null;
    const brief = (ed.briefings || [])[story ? story.brief : 0] || { title: ed.lead, summary: '', reason: '' };
    const fw = story?.frameworks || {};
    const text = norm([brief.title, brief.summary, brief.reason, ed.lead, fw.spectrum?.summary].join(' '));
    const why = pick.why || {};

    // Economist: the editor's pick, else the Prism lens's focus.
    const focus = fw.prism?.focus;
    const turn = Math.abs([...ed.id].reduce((a, c) => a + c.charCodeAt(0), 0));
    const byTopic = list => (list.find(([re]) => re.test(text)) || [])[1];
    const econName = pick.economist || PRISM[focus] || byTopic(ECON_TOPICS) || ECON_ROTATE[turn % ECON_ROTATE.length];
    const econShort = Object.keys(PRISM).find(k => PRISM[k] === econName || norm(econName).endsWith(norm(k)));
    const card = econShort && fw.prism?.cards?.[econShort];
    const economist = { name: econName, why: why[econName] || reading(fw.prism?.positions?.[econShort]) || fw.prism?.summary || '', verdict: card ? card.verdict : '', watch: card ? card.watch : '', lens: 'prism' };

    // Thinkers: the editor's picks, else the philosopher behind the Ethos lens's heaviest weight.
    let thinkers = [];
    if (pick.philosophers?.length) thinkers = pick.philosophers.map(n => ({ name: n, why: why[n] || '' }));
    else {
      const w = fw.ethos?.weights || {}; const top = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
      if (top) thinkers = [{ name: ETHOS[top], why: ETHOS_LINE[top] + ' ' + reading(fw.ethos?.positions?.[top]), lens: 'ethos' }];
      else thinkers = [{ name: byTopic(THINK_TOPICS) || THINK_ROTATE[turn % THINK_ROTATE.length], why: '' }];
    }

    // Politics: the editor's pick, else matched from the story's own words, else a rotating idea.
    let pol = pick.politics;
    if (!pol) for (const [re, name] of TOPIC_IDEAS) if (re.test(text)) { pol = name; break; }
    if (!pol) pol = ROTATE[Math.abs([...ed.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % ROTATE.length];
    const politics = { name: pol, why: why[pol] || (fw.spectrum?.summary ? 'Across the spectrum today: ' + fw.spectrum.summary : '') , lens: 'spectrum' };

    // Thread of the day: the three lenses, then other subjects the story touches.
    let thread = pick.thread;
    if (!thread) {
      thread = [];
      const seen = new Set();
      for (const [re, link] of X.links || []) { if (re.test(text) && !seen.has(link.title)) { seen.add(link.title); thread.push(link); } if (thread.length >= 3) break; }
    }
    const day = {
      kind: 'cedent', edition: ed.id, no: ed.no, date: ed.date, dateISO: ed.dateISO, lead: ed.lead,
      story: story ? { id: story.id, title: brief.title, summary: brief.summary, reason: brief.reason, takeaway: fw.prism?.takeaway || '' } : { id: '', title: brief.title || ed.lead, summary: brief.summary || '', reason: brief.reason || '', takeaway: '' },
      hasFrameworks: !!story, picked: !!picksFile?.editions?.[ed.id],
      economist, thinkers, politics, thread,
      editions: [...editions.map(e => ({ id: e.id, no: e.no, dateISO: e.dateISO, kind: 'cedent' })), ...dailyDays.map(d => ({ id: 'daily-' + d.dateISO, dateISO: d.dateISO, kind: 'daily' }))].sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '') || (a.kind === 'daily' ? 1 : -1))
    };
    try { const days = JSON.parse(localStorage.getItem(DAYS_KEY) || '{}'); days[day.edition] = day; const keep = Object.keys(days).sort().slice(-14); localStorage.setItem(DAYS_KEY, JSON.stringify(Object.fromEntries(keep.map(k => [k, days[k]])))); } catch {}
    return day;
  }
  function cachedDay(editionId) {
    try { const days = JSON.parse(localStorage.getItem(DAYS_KEY) || '{}'); if (editionId && days[editionId]) return days[editionId]; const list = Object.values(days).sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '')); return list[list.length - 1] || null; } catch { return null; }
  }
  // A day with no edition at all (first visit, offline): a quiet, library-only day.
  const fallbackDay = () => ({ edition: '', no: '', date: new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }), story: null, economist: { name: 'Adam Smith', why: '' }, thinkers: [{ name: 'Socrates', why: '' }], politics: { name: 'Liberalism', why: '' }, editions: [], offline: true });

  // ---------- Questions ----------
  function pool(item) {
    const cats = item.cat === 'people' || item.cat === 'ideas' ? [item.cat] : [item.cat];
    const plainFirst = all().filter(i => cats.includes(i.cat) && i.id !== item.id && i.name);
    return plainFirst;
  }
  function options(right, wrongs) { return shuffle([right, ...shuffle([...new Set(wrongs.filter(w => w && w !== right))]).slice(0, 3)]); }
  function question(item) {
    if (item.q) return { item, q: item.q.q, a: item.q.a, opts: options(item.q.a, item.q.w) };
    const others = pool(item);
    if (item.cat === 'elements') {
      const kind = Math.floor(Math.random() * 3);
      if (kind === 0) return { item, q: 'What is the symbol for ' + item.name + '?', a: item.tag, opts: options(item.tag, others.map(o => o.tag)) };
      if (kind === 1) return { item, q: 'Which element has the symbol ' + item.tag + '?', a: item.name, opts: options(item.name, others.map(o => o.name)) };
      return { item, q: 'Which element is this? “' + item.idea + '”', a: item.name, opts: options(item.name, others.map(o => o.name)) };
    }
    if (item.cat === 'body') {
      if (Math.random() < .5) return { item, q: 'What does the ' + item.name.toLowerCase() + ' do?', a: item.idea, opts: options(item.idea, others.map(o => o.idea)) };
      return { item, q: 'Which part of the body? “' + item.idea + '”', a: item.name, opts: options(item.name, others.map(o => o.name)) };
    }
    const plainOthers = others.filter(o => o.source === 'plain');
    const names = (plainOthers.length >= 3 ? plainOthers : others).map(o => o.name);
    const tags = others.map(o => o.tag).filter(t => t && t !== item.tag);
    if (item.tag && tags.length >= 3 && Math.random() < .4) {
      const what = item.cat === 'people' ? 'Which party and country go with ' : item.cat === 'ideas' ? 'Which phrase sums up ' : 'Which school or label fits ';
      return { item, q: what + item.name + '?', a: item.tag, opts: options(item.tag, tags) };
    }
    const lead = item.cat === 'ideas' ? 'Which idea is this?' : item.cat === 'people' ? 'Who is this?' : 'Whose big idea is this?';
    return { item, q: lead + ' “' + item.idea + '”', a: item.name, opts: options(item.name, names) };
  }
  // Today's 5: one of the day's current-affairs picks (they take turns), the word of the day in one
  // language, one Anatomy card, one Elements card, then a card due for review, or else a second
  // current-affairs pick. Any slot whose pool is empty falls back to the next card that fits.
  function todaysFive(day) {
    const picked = [];
    const push = i => { if (i && !picked.includes(i) && picked.length < 5) { picked.push(i); return true; } return false; };
    const curated = all().filter(i => i.source === 'plain');
    const oneOf = cat => { // due first, then a card not met yet, then any card in the subject
      const list = curated.filter(i => i.cat === cat && !picked.includes(i));
      const tiers = [list.filter(i => due(i.id)), list.filter(i => !rec(i.id)), list];
      for (const t of tiers) if (t.length) return t[Math.floor(Math.random() * t.length)];
      return null;
    };
    let news = [];
    if (day) {
      news = [find(day.economist?.name), find(day.thinkers?.[0]?.name), find(day.politics?.name)].filter(Boolean);
      const turn = (dayNum(day) + store.quizzes) % (news.length || 1);
      news = [...news.slice(turn), ...news.slice(0, turn)];
      push(news.shift());
      const lw = pickOf(X.langWords, day), L = LANGS[(dayNum(day) + store.quizzes) % (LANGS.length || 1)];
      if (lw && L) push(items.get('lw:' + L.id + ':' + norm(lw.en).replace(/ /g, '-')));
    }
    push(oneOf('body'));
    push(oneOf('elements'));
    const dueNow = shuffle(curated.filter(i => due(i.id) && !picked.includes(i)));
    if (!push(dueNow.shift())) push(news.shift());
    news.forEach(push);
    dueNow.forEach(push);
    const order = ['thinkers', 'economists', 'ideas', 'people', 'science', 'mixups', 'elements', 'body'];
    const unseen = order.map(c => curated.filter(i => i.cat === c && !rec(i.id)));
    for (let round = 0; picked.length < 5 && round < 40; round++) { const list = unseen[(store.quizzes + round) % unseen.length]; if (list.length) push(list[Math.floor(Math.random() * list.length)]); }
    shuffle(curated).forEach(push);
    return picked.slice(0, 5);
  }
  function themed(cat) {
    let list = all().filter(i => i.source === 'plain' && (cat === 'politics' ? ['ideas', 'people'].includes(i.cat) : i.cat === cat));
    if (cat === 'shaky') list = all().filter(i => status(i.id) === 'shaky' || (rec(i.id) && rec(i.id).wrong > rec(i.id).right));
    if (cat === 'due') list = all().filter(i => due(i.id));
    const dueFirst = shuffle(list.filter(i => due(i.id)));
    return [...new Set([...dueFirst, ...shuffle(list)])].slice(0, 5);
  }

  // ---------- Drawing ----------
  const initials = name => name.replace(/\(.*?\)/g, '').split(/[\s-]+/).filter(w => /^[A-ZÀ-Ý]/.test(w)).map(w => w[0]).join('').slice(0, 2) || name[0];
  function medal(item, size = '') {
    const m = el('span', 'medal ' + (COLOURS[item?.cat] || 'gold') + ' ' + size);
    m.setAttribute('aria-hidden', 'true');
    m.textContent = item?.cat === 'elements' ? item.tag : initials(item?.name || '?');
    return m;
  }
  const dots = id => { const s = status(id); const d = el('span', 'dot ' + s); d.title = { new: 'Not seen yet', known: 'Known', shaky: 'Not sure yet', learning: 'Learning' }[s]; return d; };

  function confidence(item, onChange) {
    const r = rec(item.id); const wrap = el('div', 'confidence');
    const label = el('label', 'conf-label'); const id = 'conf-' + Math.random().toString(36).slice(2);
    label.htmlFor = id; label.textContent = 'How sure am I?';
    const val = el('span', 'conf-val');
    const input = el('input'); input.type = 'range'; input.min = 0; input.max = 100; input.step = 5; input.id = id; input.value = r ? feel(r) : 50;
    const word = v => v >= 80 ? 'Solid' : v >= 60 ? 'Fairly sure' : v >= 40 ? 'Hazy' : 'Lost';
    const paint = () => { val.textContent = word(+input.value); input.style.setProperty('--p', input.value + '%'); };
    input.oninput = paint; input.onchange = () => { setConfidence(item.id, +input.value); onChange && onChange(); };
    paint(); label.append(val); wrap.append(label, input);
    const quick = el('div', 'quick');
    const yes = el('button', 'chip', 'I know this'); yes.type = 'button';
    const no = el('button', 'chip', 'Not sure yet'); no.type = 'button';
    yes.onclick = () => { input.value = Math.max(+input.value, 80); paint(); setConfidence(item.id, +input.value); onChange && onChange(); };
    no.onclick = () => { input.value = Math.min(+input.value, 35); paint(); setConfidence(item.id, +input.value); onChange && onChange(); };
    quick.append(yes, no); wrap.append(quick);
    return wrap;
  }

  function feature(kind, label, entry, item) {
    const art = el('article', 'feature ' + (COLOURS[item?.cat] || (kind === 'politics' ? 'rose' : 'gold')));
    const head = el('div', 'feature-head');
    head.append(medal(item || { name: entry.name, cat: kind === 'politics' ? 'ideas' : kind }, 'big'));
    const t = el('div', 'feature-title');
    t.append(el('p', 'kicker', label), el('h3', '', item?.name || entry.name));
    const sub = [item?.tag, item?.era].filter(Boolean).join(' · '); if (sub) t.append(el('p', 'sub', sub));
    head.append(t); art.append(head);
    if (item?.idea) art.append(el('p', 'idea', item.idea));
    if (entry.why) { const w = el('div', 'why-today'); w.append(el('p', 'why-label', 'Why today'), el('p', '', entry.why)); if (entry.verdict) w.append(el('p', 'verdict', entry.verdict + (entry.watch ? ' · Watching: ' + entry.watch : ''))); art.append(w); }
    const foot = el('div', 'feature-foot');
    if (item) { const more = el('button', 'link-btn', 'Open card'); more.type = 'button'; more.dataset.card = item.id; more.onclick = () => openCard(item); foot.append(more, dots(item.id)); }
    art.append(foot);
    return art;
  }

  let currentDay = null;
  const dayNum = day => Math.floor(new Date((day?.dateISO || isoDay()) + 'T12:00:00').getTime() / 864e5);
  const pickOf = (list, day, salt = 0) => list && list.length ? list[(dayNum(day) + salt) % list.length] : null;
  const section = (cls, kicker, title) => { const s = el('article', 'jcard ' + cls); s.append(el('p', 'kicker', kicker)); if (title) s.append(el('h3', '', title)); return s; };
  const ext = (href, text) => { const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };

  // Goals, ticks and the food and move log come from the Daily Coach module (today/coach/).
  // It is mounted once and kept, so moving between editions doesn't reset it.
  let coachEl = null, lastDay = null;
  const REFLECT = 'lull.today.reflected';
  function coachSlot() {
    if (coachEl) return coachEl;
    coachEl = el('div', 'coach-slot'); coachEl.id = 'coach';
    if (!globalThis.DailyCoach?.mount) { coachEl.append(el('p', 'coach-empty', 'Your goals and today\'s ticks will sit here.')); return coachEl; }
    try {
      coachEl.__coach = globalThis.DailyCoach.mount(coachEl, {
        items: [
          { id: 'lull-today-5', name: 'Today\'s 5', goal: 'study', best: 'morning',
            open: () => { location.hash = '#today'; if (lastDay) runQuiz(todaysFive(lastDay), 'Today\'s 5', { daily: true }); },
            done: () => store.quizDay === isoDay() },
          { id: 'lull-reflection', name: 'Today\'s reflection and mantra', goal: 'reading', best: 'evening',
            open: () => { location.hash = '#today'; setTimeout(() => $('.jcard.faith')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); },
            done: () => { try { return localStorage.getItem(REFLECT) === isoDay(); } catch { return false; } } }
        ]
      });
    } catch (e) { coachEl.replaceChildren(el('p', 'fine', 'Goals and ticks could not load just now.')); }
    return coachEl;
  }
  const coachRefresh = () => { try { coachEl?.__coach?.refresh?.(); } catch {} };

  function threadOfDay(day) {
    const box = el('section', 'thread'); box.setAttribute('aria-label', 'Thread of the day');
    box.append(el('p', 'kicker', 'Thread of the day'));
    const steps = [];
    if (!(day.thread || []).some(t => /econom/i.test(t.subject))) steps.push({ subject: 'Economics', title: day.economist.name, item: find(day.economist.name) });
    if (!(day.thread || []).some(t => /philos/i.test(t.subject))) day.thinkers.forEach(t => steps.push({ subject: 'Philosophy', title: t.name, item: find(t.name) }));
    for (const t of day.thread || []) steps.push({ ...t, item: find(t.title) });
    if (!steps.some(t => /politic/i.test(t.subject))) { // politics goes after the economics and philosophy steps
      let at = 0; steps.forEach((t, i) => { if (/econom|philos/i.test(t.subject)) at = i + 1; });
      steps.splice(at, 0, { subject: 'Politics', title: day.politics.name, item: find(day.politics.name) });
    }
    const ol = el('ol', 'thread-line');
    for (const st of steps) {
      const li = el('li', 'thread-step ' + (COLOURS[st.item?.cat] || ({ Economics: 'gold', Philosophy: 'teal', Politics: 'rose' })[st.subject] || 'lilac'));
      const b = el(st.item || st.station ? 'button' : 'div', 'thread-node'); if (b.tagName === 'BUTTON') b.type = 'button';
      b.append(el('span', 'thread-subject', st.subject), el('span', 'thread-title', st.title));
      if (st.text) b.append(el('span', 'thread-text', st.text));
      if (st.item) { b.dataset.card = st.item.id; b.onclick = () => openCard(st.item); }
      else if (st.station) b.onclick = () => { location.href = 'index.html#' + st.station; };
      li.append(b); ol.append(li);
    }
    box.append(ol);
    return box;
  }

  function journal(day, v) {
    const j = el('div', 'journal');
    // Languages: one word in every language, plus a number to say aloud.
    const lw = pickOf(X.langWords, day), num = dayNum(day) % 10;
    if (lw) {
      const s = section('tone-sky words', 'Word of the day, eight ways', '“' + lw.en + '”');
      const grid = el('div', 'lang-grid');
      for (const L of LANGS) { const [w, r] = lw[L.id] || []; if (!w) continue; const c = el('button', 'lang'); c.type = 'button'; c.lang = L.id; c.append(el('span', 'lang-name', L.name), el('span', 'lang-word', w)); if (r) c.append(el('span', 'lang-rom', r)); const it = items.get('lw:' + L.id + ':' + norm(lw.en).replace(/ /g, '-')); if (it) { c.dataset.card = it.id; c.onclick = () => openCard(it); c.append(dots(it.id)); } grid.append(c); }
      s.append(grid);
      const nums = el('p', 'lang-num'); nums.innerHTML = '<b>Number of the day: ' + (num + 1) + '</b> · ' + LANGS.map(L => { const n = X.numbers?.[L.id]?.[num]; return n ? '<span lang="' + L.id + '">' + esc(n[0]) + '</span>' + (n[1] ? ' <i>' + esc(n[1]) + '</i>' : '') : ''; }).filter(Boolean).join(' · ');
      s.append(nums); j.append(s);
    }
    const word = pickOf(X.words, day, 3);
    if (word) { const s = section('gold', 'English word', word.word); s.append(el('p', 'root', word.root), el('p', '', word.note)); j.append(s); }
    const poem = pickOf(X.poems, day, 1);
    if (poem) {
      const s = section('rose poem', 'Poem · ' + poem.device);
      const bq = el('blockquote', 'verse'); poem.lines.forEach(l => bq.append(el('span', '', l))); s.append(bq, el('p', 'attr', poem.who + ', ' + poem.from));
      const d = el('details', 'device'); d.append(el('summary', '', 'What is ' + poem.device.toLowerCase() + '?'), el('p', '', poem.explain)); s.append(d, el('p', 'spot', poem.spot)); j.append(s);
    }
    const quote = pickOf(X.quotes, day, 5);
    if (quote) { const s = section('teal', 'Quote of the day'); s.append(el('blockquote', 'pull', '“' + quote.text + '”'), el('p', 'attr', quote.who + ', ' + quote.where), el('p', '', quote.why)); j.append(s); }
    const idiom = pickOf(X.idioms, day, 7);
    if (idiom) { const s = section('lilac', 'Idiom', idiom.idiom); s.append(el('p', '', idiom.means), el('p', 'root', idiom.origin)); j.append(s); }
    const mantra = pickOf(X.mantras, day, 2);
    if (mantra) { const s = section('gold mantra', 'Mantra for the day · ' + mantra.tradition); s.append(el('p', 'mantra-text', mantra.text), el('p', 'attr', mantra.who), el('p', 'evening-return', 'Tonight: ' + mantra.evening)); j.append(s); }
    const faith = pickOf(X.faith, day, 4);
    if (faith) { const s = section('teal faith', 'Reflection · ' + faith.tradition); s.append(el('blockquote', 'pull', faith.text), el('p', 'attr', faith.source), el('p', 'evening-return', faith.ask));
      const sat = el('button', 'link-btn', 'I\'ve sat with this'); sat.type = 'button';
      const mark = () => { try { if (localStorage.getItem(REFLECT) === isoDay()) { sat.textContent = 'Ticked for today'; sat.disabled = true; } } catch {} };
      sat.onclick = () => { try { localStorage.setItem(REFLECT, isoDay()); } catch {} mark(); coachRefresh(); toast('Ticked on today\'s list'); };
      mark(); s.append(sat); j.append(s); }
    const pause = pickOf(X.pauses, day, 6);
    if (pause) { const s = section('rose pause', 'A pause · ' + pause.kind, pause.title); s.append(el('p', 'attr', pause.who + ', ' + pause.when), el('p', '', pause.notice)); const l = el('p', 'hero-links'); l.append(ext('https://en.wikipedia.org/wiki/' + encodeURIComponent(pause.wiki).replace(/%2C/g, ','), pause.kind === 'Music' ? 'About this piece' : 'See the painting')); s.append(l); j.append(s); }
    const hist = section('lilac history', 'On this day'); hist.append(el('p', 'fine', 'Looking up this date…')); j.append(hist); onThisDay(hist);
    const apps = section('tone-sky apps', 'Your apps today');
    const three = [0, 1, 2].map(k => pickOf(X.apps, day, k * 7 + 11)).filter((a, i, arr) => a && arr.indexOf(a) === i);
    const ul = el('ul', 'app-list');
    if (coachEl?.__coach) apps.append(el('p', 'fine', 'Your daily list up top picks the next app for you. Every app is here too:'));
    else for (const a of three) { const li = el('li'); li.append(ext('https://woeman.github.io/' + a.repo + '/', a.name), el('span', '', ' ' + a.nudge)); ul.append(li); }
    const more = el('details', 'all-apps'); if (coachEl?.__coach) more.open = false; more.append(el('summary', '', 'All ' + (X.apps || []).length + ' apps'));
    const ul2 = el('ul', 'app-list small'); for (const a of X.apps || []) { const li = el('li'); li.append(ext('https://woeman.github.io/' + a.repo + '/', a.name), el('span', '', ' ' + a.nudge)); ul2.append(li); } more.append(ul2);
    apps.append(ul, more); j.append(apps);
    const ev = section('gold evening', 'Evening question'); ev.append(el('p', 'mantra-text', pickOf(X.evening, day, 9))); j.append(ev);
    v.append(el('h2', 'rest-title', 'The rest of the day'), j);
  }

  async function onThisDay(box) {
    const d = new Date(); const mm = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    const key = 'lull.today.otd.' + mm + dd; let data = null;
    try { data = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
    if (!data) {
      try { const r = await fetch('https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/' + mm + '/' + dd); if (r.ok) { const j = await r.json(); data = (j.selected || []).slice(0, 12).map(e => ({ year: e.year, text: e.text, page: e.pages?.[0]?.content_urls?.desktop?.page || '' })); try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {} } } catch {}
    }
    box.querySelector('.fine')?.remove();
    if (!data || !data.length) { box.append(el('p', 'fine', 'Not available offline.')); return; }
    const picks = shuffle(data).slice(0, 3).sort((a, b) => a.year - b.year);
    const ul = el('ul', 'otd'); for (const e of picks) { const li = el('li'); li.append(el('b', '', String(e.year)), el('span', '', ' ' + e.text)); ul.append(li); }
    box.append(ul, el('p', 'fine', 'From Wikipedia\'s On this day.'));
  }

  function openTodayLenses(day) {
    const names = ['spectrum', 'prism', 'ethos', 'signal', 'macro', 'geopol', 'game', 'behav'];
    let at = 0;
    const back = el('div', 'sheet-backdrop'); const panel = el('div', 'sheet');
    const close = () => { back.remove(); panel.remove(); };
    back.onclick = close;
    const paint = () => {
      const id = names[at], block = day.frameworks?.[id] || {};
      panel.innerHTML = '';
      const x = el('button', 'close', '×'); x.type = 'button'; x.onclick = close;
      panel.append(x, el('p', 'kicker', 'Lens ' + (at + 1) + ' of 8'), el('h2', '', id[0].toUpperCase() + id.slice(1)));
      if (block.summary) panel.append(el('p', '', block.summary));
      for (const [key, text] of Object.entries(block.positions || {})) panel.append(el('p', '', key + ': ' + reading(text)));
      const nav = el('p', 'hero-links');
      const prev = el('button', 'link-btn', 'Previous'); prev.type = 'button'; prev.disabled = at <= 0; prev.onclick = () => { at--; paint(); };
      const next = el('button', 'link-btn', at >= names.length - 1 ? 'Done' : 'Next lens'); next.type = 'button'; next.onclick = () => { if (at >= names.length - 1) close(); else { at++; paint(); } };
      nav.append(prev, next); panel.append(nav);
    };
    paint(); document.body.append(back, panel); back.hidden = false; panel.hidden = false;
  }

  function drawToday(day) {
    lastDay = day; const v = $('#view-today'); v.innerHTML = '';
    v.append(coachSlot());
    const dateLine = el('div', 'dateline');
    const prev = el('button', 'ed-nav', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Earlier edition');
    const next = el('button', 'ed-nav', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Later edition');
    const list = day.editions || []; const at = list.findIndex(e => e.id === day.edition);
    prev.disabled = at <= 0; next.disabled = at < 0 || at >= list.length - 1;
    prev.onclick = () => { location.hash = '#today/' + list[at - 1].id; }; next.onclick = () => { location.hash = '#today/' + list[at + 1].id; };
    const dl = el('p', 'date'); dl.textContent = (day.date || '') + (day.no ? ' · Cedent ' + day.no : '');
    dateLine.append(prev, dl, next); v.append(dateLine);

    const hero = el('div', 'hero');
    const h = el('h1', 'hero-title'); h.id = 'today-title'; h.textContent = day.story?.title || 'Your daily check-in';
    const stale = day.dateISO && Math.round((new Date(isoDay() + 'T12:00:00') - new Date(day.dateISO + 'T12:00:00')) / 864e5) > 2;
    const kicker = day.offline ? 'Offline · the library still works' : day.kind === 'daily' ? ((stale ? 'From' : 'Today\'s story') + (day.date ? ' · ' + day.date : '')) : ((stale ? 'From' : 'Today\'s story') + (day.no ? ' · Cedent ' + day.no : ''));
    hero.append(el('p', 'kicker', kicker), h);
    if (day.story?.summary) hero.append(el('p', 'hero-sum', day.story.summary));
    if (day.story?.reason) hero.append(el('p', 'hero-reason', day.story.reason));
    if (day.kind === 'daily' && day.link) {
      const links = el('p', 'hero-links');
      links.append(ext(day.link, 'Read the original' + (day.source ? ' · ' + day.source : '')));
      if (day.hasFrameworks) { const b = el('button', 'link-btn', 'All eight lenses'); b.type = 'button'; b.onclick = () => openTodayLenses(day); links.append(b); }
      hero.append(links, el('p', 'fine', 'Summary written by AI from the linked report.'));
    } else if (day.edition) {
      const links = el('p', 'hero-links');
      links.append(ext(PAPER + '#news/cedent/' + encodeURIComponent(day.edition), 'Read Cedent ' + (day.no || '')));
      if (day.story?.id && day.hasFrameworks) links.append(ext(PAPER + '#news/frameworks/' + encodeURIComponent(day.story.id) + '/prism', 'All eight lenses'));
      hero.append(links);
    }
    v.append(hero);
    v.append(threadOfDay(day));

    const grid = el('div', 'features');
    grid.append(feature('economists', 'Economist of the day', day.economist, find(day.economist.name)));
    day.thinkers.forEach((t, i) => grid.append(feature('thinkers', day.thinkers.length > 1 ? 'Thinker of the day · ' + (i + 1) : 'Thinker of the day', t, find(t.name))));
    grid.append(feature('politics', 'Politics idea of the day', day.politics, find(day.politics.name)));
    v.append(grid);
    if (day.story?.takeaway) { const tk = el('blockquote', 'takeaway'); tk.append(el('p', '', day.story.takeaway), el('cite', '', 'The economists, on today\'s story')); v.append(tk); }

    const go = el('button', 'go', ''); go.type = 'button'; go.id = 'start-today';
    const doneToday = store.days.includes(isoDay());
    go.innerHTML = '<span class="go-main">' + (doneToday ? 'Another 5' : 'Start today\'s 5') + '</span><span class="go-sub">' + (store.streak > 1 && store.last >= addDays(isoDay(), -1) ? store.streak + ' days in a row' : 'A news pick, a word, Anatomy, Elements and a review') + '</span>';
    go.onclick = () => runQuiz(todaysFive(day), 'Today\'s 5', { daily: true });
    v.append(go);

    journal(day, v);
    const also = el('div', 'also'); also.append(el('p', 'kicker', 'Go deeper in LULL'));
    for (const [hash, name] of [['economics', 'Economics'], ['philosophy', 'Philosophy'], ['politics', 'Politics'], ['chemistry', 'Chemistry'], ['anatomy', 'Anatomy'], ['history', 'History']]) { const a = el('a', 'pill', name); a.href = 'index.html#' + hash; also.append(a); }
    v.append(also);
    if (!day.picked && day.edition) v.append(el('p', 'fine', 'Picks chosen automatically from this edition\'s Frameworks desk.'));
  }

  function drawQuizzes() {
    const v = $('#view-quiz'); v.innerHTML = '';
    v.append(el('h2', 'view-title', 'Quizzes'), el('p', 'view-sub', 'Five questions each. Cards you miss come back sooner.'));
    // Learn: step-by-step lessons for every station, then fuller quizzes.
    const learn = el('a', 'learn-link'); learn.href = 'learn.html';
    learn.innerHTML = '<span class="ll-k">New</span><strong>Learn step by step</strong><span>Short lessons for all twelve subjects, one idea at a time, then a quiz.</span>';
    v.append(learn);
    const grid = el('div', 'quiz-grid');
    const dueCount = all().filter(i => due(i.id)).length;
    if (!dueCount) v.append(el('p', 'fine', 'All caught up: nothing is due for review.'));
    const modes = [['today', 'Today\'s 5', '☀️', 'The day\'s picks, Anatomy, Elements and a review'], ...(dueCount ? [['due', 'Due for review', '🔁', dueCount + ' waiting']] : []), ['shaky', 'My shaky ones', '🌫️', 'The ones you marked unsure'], ...CATS.map(c => [c.id, c.label, c.icon, c.blurb])];
    for (const [id, name, icon, blurb] of modes) {
      const b = el('button', 'quiz-tile ' + (COLOURS[id] || '')); b.type = 'button'; b.id = 'quiz-' + id;
      b.innerHTML = '<span class="qi">' + icon + '</span><span class="qn">' + esc(name) + '</span><span class="qb">' + esc(blurb) + '</span>';
      b.onclick = () => {
        const list = id === 'today' ? todaysFive(currentDay) : themed(id);
        if (!list.length) { toast(id === 'due' ? 'Nothing due today. Nice.' : 'Nothing here yet. Mark a card “Not sure yet” to add it.'); return; }
        runQuiz(list, name, { daily: id === 'today' });
      };
      grid.append(b);
    }
    v.append(grid);
  }

  let libCat = 'all', libQuery = '';
  // Search text per card: name (the native word for a language card), label, reading, meaning and
  // more, in both the Unicode key and the old accent-folding key, so お茶, ocha, tea and Godel all work.
  const hay = new Map();
  const hayOf = i => {
    if (!hay.has(i.id)) { const t = [i.name, i.tag, i.era, i.en, i.idea, i.work, i.lullIdea, i.school].filter(Boolean).join(' '); hay.set(i.id, [' ' + searchKey(t) + ' ', ' ' + norm(t) + ' ', searchKey(i.name), norm(i.name)]); }
    return hay.get(i.id);
  };
  const matches = (i, typed) => {
    const k = searchKey(typed), n = norm(typed), [hk, hn] = hayOf(i);
    if (!k) return false; // only punctuation or symbols: nothing to look for, so nothing matches
    return hk.includes(k) || (!!n && hn.includes(n));
  };
  const nameMatches = (i, typed) => { const k = searchKey(typed), n = norm(typed), [, , nk, nn] = hayOf(i); return (!!k && nk.includes(k)) || (!!n && nn.includes(n)); };
  function drawLibrary() {
    const v = $('#view-library'); v.innerHTML = '';
    v.append(el('h2', 'view-title', 'Who\'s who'), el('p', 'view-sub', 'Heard a name? Type it. ' + items.size + ' people and ideas.'));
    const s = el('input', 'search'); s.type = 'search'; s.placeholder = 'Try Hayek, liberalism, Foucault…'; s.value = libQuery; s.setAttribute('aria-label', 'Search the library');
    const chips = el('div', 'chips');
    for (const [id, name] of [['all', 'All'], ['thinkers', 'Thinkers'], ['economists', 'Economists'], ['ideas', 'Ideas'], ['people', 'Politicians'], ['science', 'Maths & science'], ['mixups', 'Often confused'], ['elements', 'Elements'], ['body', 'Body'], ['languages', 'Languages']]) {
      const c = el('button', 'chip' + (libCat === id ? ' on' : ''), name); c.type = 'button'; c.setAttribute('aria-pressed', libCat === id);
      c.onclick = () => { libCat = id; drawLibrary(); }; chips.append(c);
    }
    const list = el('ul', 'lib-list');
    const paint = () => {
      list.innerHTML = '';
      const typed = libQuery.trim();
      let rows = all().filter(i => (libCat === 'all' || i.cat === libCat));
      if (typed) rows = rows.filter(i => matches(i, typed)).sort((a, b) => (nameMatches(b, typed) - nameMatches(a, typed)) || (a.source === b.source ? 0 : a.source === 'plain' ? -1 : 1));
      else rows = rows.sort((a, b) => (a.source === b.source ? 0 : a.source === 'plain' ? -1 : 1));
      for (const i of rows.slice(0, 80)) {
        const li = el('li'); const b = el('button', 'lib-row'); b.type = 'button'; b.dataset.card = i.id;
        const txt = el('span', 'lib-txt'); txt.append(el('span', 'lib-name', i.name), el('span', 'lib-tag', [i.tag, i.era].filter(Boolean).join(' · ')));
        b.append(medal(i), txt, dots(i.id)); b.onclick = () => openCard(i); li.append(b); list.append(li);
      }
      if (!rows.length) {
        const li = el('li', 'empty', typed ? 'No matches for “' + typed + '”' + (libCat === 'all' ? '. Try a surname, a word or its meaning.' : ' in this topic.') : 'Nothing here yet.');
        if (typed && libCat !== 'all') { const clear = el('button', 'link-btn', 'Search every topic'); clear.type = 'button'; clear.onclick = () => { libCat = 'all'; drawLibrary(); $('.search')?.focus(); }; li.append(' ', clear); }
        list.append(li);
      }
      else if (rows.length > 80) list.append(el('li', 'empty', (rows.length - 80) + ' more. Narrow it with a search.'));
    };
    s.oninput = () => { libQuery = s.value; paint(); };
    v.append(s, chips, list); paint();
  }

  function drawMe() {
    const v = $('#view-me'); v.innerHTML = '';
    let name = ''; try { name = JSON.parse(localStorage.getItem('lull.profile') || '{}').name || ''; } catch {}
    v.append(el('h2', 'view-title', name ? name + '\'s progress' : 'My progress'));
    const seen = Object.keys(store.items).filter(id => items.has(id));
    const known = seen.filter(id => status(id) === 'known').length;
    const avg = seen.length ? Math.round(seen.reduce((a, id) => a + feel(store.items[id]), 0) / seen.length) : 0;
    const stats = el('div', 'stats');
    for (const [n, l] of [[store.streak && store.last >= addDays(isoDay(), -1) ? store.streak : 0, 'day streak'], [known, 'known'], [seen.length, 'seen'], [avg + '%', 'avg. sure']]) { const s = el('div', 'stat'); s.append(el('b', '', String(n)), el('span', '', l)); stats.append(s); }
    v.append(stats, constellation());
    const bars = el('div', 'bars');
    for (const c of CATS) {
      const ids = all().filter(i => i.source === 'plain' && i.cat === c.id).map(i => i.id); if (!ids.length) continue;
      const k = ids.filter(id => status(id) === 'known').length, s = ids.filter(id => rec(id)).length;
      const row = el('div', 'bar-row ' + (COLOURS[c.id] || ''));
      row.innerHTML = '<span class="bar-name">' + c.icon + ' ' + esc(c.label) + '</span><span class="bar"><i style="width:' + (s / ids.length * 100) + '%" class="seen"></i><i style="width:' + (k / ids.length * 100) + '%" class="known"></i></span><span class="bar-n">' + k + '/' + ids.length + '</span>';
      bars.append(row);
    }
    v.append(el('h3', 'sec', 'Where I\'m up to'), bars, el('p', 'fine', 'Light bar: seen. Bright bar: known (sure, and answered right more than once).'));
    const shaky = all().filter(i => status(i.id) === 'shaky').slice(0, 12);
    if (shaky.length) {
      v.append(el('h3', 'sec', 'Not sure yet'));
      const ul = el('ul', 'lib-list');
      for (const i of shaky) { const li = el('li'); const b = el('button', 'lib-row'); b.type = 'button'; const t = el('span', 'lib-txt'); t.append(el('span', 'lib-name', i.name), el('span', 'lib-tag', catLabel(i.cat) + ' · ' + feel(store.items[i.id]) + '% sure')); b.append(medal(i), t); b.onclick = () => openCard(i); li.append(b); ul.append(li); }
      v.append(ul);
    }
    v.append(el('p', 'fine', 'Saved in this browser only. The Download backup button on LULL\'s Progress page includes it.'));
  }

  // The profile as a night sky: each card you've met is a star in its subject's cluster,
  // brighter the surer you are, and known cards that relate are joined into constellations.
  function constellation() {
    const W = 360, H = 260, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'sky-map'); svg.setAttribute('role', 'img');
    const cats = CATS.map(c => c.id);
    const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
    const pos = new Map(); let n = 0;
    for (const id of Object.keys(store.items)) {
      const it = items.get(id); if (!it) continue;
      const ci = Math.max(0, cats.indexOf(it.cat === 'people' ? 'people' : it.cat)); const ang = (ci / cats.length) * Math.PI * 2 - Math.PI / 2;
      const cx = W / 2 + Math.cos(ang) * 105, cy = H / 2 + Math.sin(ang) * 82;
      const r = 8 + hash(id) * 30, a = hash(id + '*') * Math.PI * 2;
      pos.set(id, [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, it]); n++;
    }
    for (const [id, [x, y, it]] of pos) for (const rid of it.rel || []) if (pos.has(rid) && id < rid && status(id) === 'known' && status(rid) === 'known') {
      const [x2, y2] = pos.get(rid); const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x); l.setAttribute('y1', y); l.setAttribute('x2', x2); l.setAttribute('y2', y2); l.setAttribute('class', 'sky-line'); svg.append(l);
    }
    for (const [id, [x, y, it]] of pos) {
      const c = document.createElementNS(NS, 'circle'); const conf = feel(store.items[id]);
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', (1.2 + conf / 40).toFixed(2));
      c.setAttribute('class', 'star ' + (COLOURS[it.cat] || 'gold') + ' ' + status(id)); c.style.opacity = (.35 + conf / 155).toFixed(2);
      const t = document.createElementNS(NS, 'title'); t.textContent = it.name + ' · ' + conf + '% sure'; c.append(t); svg.append(c);
    }
    CATS.forEach((c, ci) => { const ang = (ci / cats.length) * Math.PI * 2 - Math.PI / 2; const t = document.createElementNS(NS, 'text'); t.setAttribute('x', (W / 2 + Math.cos(ang) * 150).toFixed(0)); t.setAttribute('y', (H / 2 + Math.sin(ang) * 118 + 4).toFixed(0)); t.setAttribute('class', 'sky-label'); t.setAttribute('text-anchor', 'middle'); t.textContent = c.label; svg.append(t); });
    svg.setAttribute('aria-label', n ? n + ' stars: every card you have met, brighter when you are surer.' : 'An empty sky. Each card you meet adds a star.');
    const wrap = el('figure', 'sky-wrap'); wrap.append(svg, el('figcaption', 'fine', n ? 'Every card you\'ve met is a star. Known cards that relate join into constellations.' : 'An empty sky for now. Each card you meet adds a star.'));
    return wrap;
  }

  // ---------- Dialogs ----------
  // While the card sheet or the quiz is open, everything behind it is inert, so Tab and Shift+Tab
  // stay inside the dialog. Closing it gives focus back to the button that opened it, or to the
  // same button redrawn, or to the page if that button has gone.
  const openers = new Map();
  function holdFocus(dialog) {
    if (!openers.has(dialog)) openers.set(dialog, document.activeElement);
    for (const n of document.body.children) n.inert = n !== dialog && !n.matches('script, .toast') && !(n.matches('.sheet-backdrop') && dialog.matches('.sheet'));
  }
  function releaseFocus(dialog) {
    const opener = openers.get(dialog); openers.delete(dialog);
    const other = ['.runner', '.sheet'].map(sel => $(sel)).find(d => d !== dialog && openers.has(d));
    if (other) { holdFocus(other); return; }
    for (const n of document.body.children) n.inert = false;
    const visible = n => n && n.isConnected && !n.closest('[hidden]') && n.getClientRects().length;
    let target = opener;
    if (!visible(target) && opener?.id) target = document.getElementById(opener.id);
    if (!visible(target) && opener?.dataset?.card) target = [...document.querySelectorAll('[data-card]')].find(n => n.dataset.card === opener.dataset.card && visible(n));
    if (!visible(target) && current() === 'today') target = $('#start-today');
    if (!visible(target)) target = $('#main');
    target?.focus({ preventScroll: target.id === 'main' ? false : true });
  }

  // ---------- Card sheet ----------
  function openCard(item) {
    const sheet = $('.sheet'), back = $('.sheet-backdrop');
    holdFocus(sheet);
    sheet.innerHTML = ''; sheet.className = 'sheet ' + (COLOURS[item.cat] || '');
    const close = el('button', 'close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close'); close.onclick = closeCard;
    const head = el('div', 'sheet-head'); head.append(medal(item, 'big'));
    const t = el('div'); const h = el('h2', '', item.name); h.id = 'sheet-title'; t.append(el('p', 'kicker', catLabel(item.cat)), h);
    const sub = [item.tag, item.era].filter(Boolean).join(' · '); if (sub) t.append(el('p', 'sub', sub));
    head.append(t); sheet.append(close, head);
    sheet.append(el('p', 'big-idea', item.idea));
    if (item.why) { const w = el('div', 'why-today'); w.append(el('p', 'why-label', 'Why it matters'), el('p', '', item.why)); sheet.append(w); }
    if (item.source === 'plain' && item.lullIdea && norm(item.lullIdea) !== norm(item.idea)) { const w = el('div', 'deeper'); w.append(el('p', 'why-label', 'In LULL\'s words'), el('p', '', item.lullIdea + (item.work ? ' Key work: ' + item.work + '.' : ''))); sheet.append(w); }
    const rel = (item.rel || []).map(id => items.get(id)).filter(Boolean);
    if (rel.length) { const r = el('div', 'related'); r.append(el('p', 'why-label', 'Related')); for (const x of rel) { const b = el('button', 'chip', x.name); b.type = 'button'; b.onclick = () => openCard(x); r.append(b); } sheet.append(r); }
    sheet.append(confidence(item, () => { refreshViews(); }));
    if (item.station) { const a = el('a', 'pill', 'Open the ' + item.station[0].toUpperCase() + item.station.slice(1) + ' station'); a.href = 'index.html#' + item.station; sheet.append(a); }
    back.hidden = false; sheet.hidden = false; requestAnimationFrame(() => { sheet.classList.add('up'); back.classList.add('up'); });
    close.focus();
  }
  function closeCard() { const sheet = $('.sheet'), back = $('.sheet-backdrop'); if (sheet.hidden || !openers.has(sheet)) return; sheet.classList.remove('up'); back.classList.remove('up'); releaseFocus(sheet); setTimeout(() => { if (!sheet.classList.contains('up')) { sheet.hidden = true; back.hidden = true; } }, 220); }
  $('.sheet-backdrop').onclick = closeCard;
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('.runner').hidden) endQuiz(); else if (!$('.sheet').hidden) closeCard(); } });

  // ---------- Quiz runner ----------
  // A run is the daily set only when it starts from Today's 5; themed rounds never finish the day.
  let run = null;
  function runQuiz(list, title, opts = {}) {
    const r = $('.runner');
    if (!list.length) return;
    run = { list: list.map(question), i: 0, score: 0, title, daily: !!opts.daily };
    r.hidden = false; holdFocus(r); requestAnimationFrame(() => r.classList.add('up')); askNext();
  }
  function endQuiz(to) {
    const r = $('.runner'); if (r.hidden || !openers.has(r)) return;
    r.classList.remove('up'); run = null;
    if (to && current() !== to) { location.hash = '#' + to; route(); }
    refreshViews(); releaseFocus(r);
    setTimeout(() => { if (!r.classList.contains('up')) { r.hidden = true; r.innerHTML = ''; } }, 220);
  }
  function askNext() {
    const r = $('.runner'); r.innerHTML = '';
    const top = el('div', 'run-top'); const x = el('button', 'close', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Stop the quiz'); x.onclick = endQuiz;
    const prog = el('div', 'progress'); run.list.forEach((_, k) => prog.append(el('i', k < run.i ? 'done' : k === run.i ? 'now' : '')));
    top.append(el('p', 'kicker', run.title), prog, x); r.append(top);
    if (run.i >= run.list.length) return finish();
    const qq = run.list[run.i];
    const body = el('div', 'run-body ' + (COLOURS[qq.item.cat] || ''));
    body.append(el('p', 'run-cat', catLabel(qq.item.cat)), el('h2', 'run-q', qq.q));
    const opts = el('div', 'opts');
    qq.opts.forEach(o => { const b = el('button', 'opt', o); b.type = 'button'; b.onclick = () => reveal(qq, o, opts); opts.append(b); });
    body.append(opts); r.append(body); opts.querySelector('button')?.focus();
  }
  function reveal(qq, chosen, opts) {
    const right = chosen === qq.a; if (right) run.score++;
    // Save the attempt now, so closing after the result keeps it. Moving the slider afterwards
    // re-saves the same single attempt with the new rating, starting from the record as it was.
    const before = store.items[qq.item.id] ? { ...store.items[qq.item.id] } : null;
    let saved = null;
    const commit = conf => {
      if (saved === conf) return;
      if (before) store.items[qq.item.id] = { ...before }; else delete store.items[qq.item.id];
      answer(qq.item.id, right, conf); saved = conf;
    };
    for (const b of opts.children) { b.disabled = true; if (b.textContent === qq.a) b.classList.add('right'); else if (b.textContent === chosen) b.classList.add('wrong'); }
    const item = qq.item; const card = el('div', 'reveal');
    const head = el('div', 'feature-head'); head.append(medal(item)); const t = el('div'); t.append(el('h3', '', (right ? '✓ ' : '') + item.name)); const sub = [item.tag, item.era].filter(Boolean).join(' · '); if (sub) t.append(el('p', 'sub', sub)); head.append(t);
    card.append(head, el('p', '', item.idea));
    const conf = el('div', 'confidence');
    const label = el('label', 'conf-label', 'How sure are you about this now? '); const val = el('span', 'conf-val');
    const input = el('input'); input.type = 'range'; input.min = 0; input.max = 100; input.step = 5; input.value = right ? 75 : 30; input.id = 'run-conf'; label.htmlFor = 'run-conf';
    const word = v => v >= 80 ? 'Solid' : v >= 60 ? 'Fairly sure' : v >= 40 ? 'Hazy' : 'Lost';
    const paint = () => { val.textContent = word(+input.value); input.style.setProperty('--p', input.value + '%'); }; input.oninput = paint; paint();
    input.onchange = () => commit(+input.value);
    commit(+input.value);
    label.append(val); conf.append(label, input); card.append(conf);
    const next = el('button', 'go small', run.i === run.list.length - 1 ? 'Finish' : 'Next'); next.type = 'button';
    next.onclick = () => { commit(+input.value); run.i++; askNext(); };
    card.append(next); opts.after(card); next.focus({ preventScroll: true }); card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function finish() {
    store.quizzes++;
    if (run.daily) { store.quizDay = isoDay(); markDay(); }
    save(); coachRefresh();
    const r = $('.runner'); const body = el('div', 'run-body done');
    const n = run.list.length;
    body.append(el('p', 'run-cat', run.title), el('h2', 'run-q', run.score + ' out of ' + n),
      el('p', 'run-sub', run.score === n ? 'Clean sweep.' : run.score >= n - 1 ? 'Nearly all of them.' : 'The ones you missed come back tomorrow.'));
    if (run.daily) body.append(el('p', 'run-sub', store.streak > 1 ? store.streak + ' days in a row.' : 'Day one of the streak.'));
    else if (!store.days.includes(isoDay())) body.append(el('p', 'run-sub', 'Today\'s 5 is still waiting for you.'));
    const back = el('button', 'go small', 'Back to Today'); back.type = 'button'; back.onclick = () => endQuiz('today');
    const me = el('button', 'link-btn', 'See where I\'m up to'); me.type = 'button'; me.onclick = () => endQuiz('me');
    body.append(back, me); r.append(body); back.focus();
  }

  // ---------- Shell ----------
  let toastTimer;
  function toast(text) { let t = $('.toast'); if (!t) { t = el('div', 'toast'); t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = text; t.classList.add('up'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('up'), 2600); }
  function refreshViews() { const v = current(); if (v === 'me') drawMe(); if (v === 'library') { const y = scrollY; drawLibrary(); scrollTo(0, y); } if (v === 'today' && currentDay) drawToday(currentDay); if (v === 'quiz') drawQuizzes(); }
  const current = () => (location.hash.replace('#', '').split('/')[0] || 'today');
  function route() {
    let v = current(); if (!['today', 'quiz', 'library', 'me'].includes(v)) v = 'today';
    for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
    for (const a of document.querySelectorAll('.tabs a')) a.setAttribute('aria-current', a.dataset.view === v ? 'page' : 'false');
    if (v === 'quiz') drawQuizzes(); if (v === 'library') drawLibrary(); if (v === 'me') drawMe();
    const ed = location.hash.match(/^#today\/([\w-]+)/); if (v === 'today' && ed && currentDay && currentDay.edition !== ed[1]) load(ed[1]);
  }
  addEventListener('hashchange', route);
  const tabbar = $('.tabs');
  if (tabbar && globalThis.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--tabbar-h', tabbar.offsetHeight + 'px')).observe(tabbar);

  async function load(editionId) {
    const cached = cachedDay(editionId);
    if (!currentDay) { currentDay = cached || fallbackDay(); drawToday(currentDay); }
    try { currentDay = await buildDay(editionId); }
    catch { if (cached) currentDay = cached; else if (!currentDay) currentDay = fallbackDay(); }
    drawToday(currentDay);
  }
  route();
  const start = location.hash.match(/^#today\/([\w-]+)/);
  load(start ? start[1] : undefined);
  globalThis.lullToday = { find, items, question, todaysFive, buildDay, store: () => store };
})();
