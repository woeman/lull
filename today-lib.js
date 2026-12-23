// Shared Who's who library, card progress (lull.today), daily story loader,
// card detail sheet and constellation sky — shared across Home, Learn and Profile.
// Keeps the exact card IDs (norm, ph:, ec:, po:, pi:, lw:) and lull.today v2 save format
// so everyone's existing progress carries over untouched.
(() => {
  'use strict';
  const SOURCES = ['https://woeman.github.io/oddly-enough/', 'https://raw.githubusercontent.com/woeman/oddly-enough/main/'];
  const PAPER = 'https://woeman.github.io/oddly-enough/';
  const KEY = 'lull.today', DAYS_KEY = 'lull.today.days', REFLECT = 'lull.today.reflected';
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // norm keeps Latin letters only so saved card IDs never drift.
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  // searchKey keeps letters, marks and digits of every script (Japanese, Burmese, Korean, etc.).
  const searchKey = s => String(s || '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isoDay = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDay(d); };
  const dayNum = day => Math.floor(new Date((day?.dateISO || isoDay()) + 'T12:00:00').getTime() / 864e5);
  const pickOf = (list, day, salt = 0) => list && list.length ? list[(dayNum(day) + salt) % list.length] : null;

  // ---------- Library: plain cards joined to LULL's deeper data ----------
  const CATS = globalThis.lullTodayCats || [];
  const COLOURS = { thinkers: 'teal', economists: 'gold', people: 'rose', ideas: 'rose', politics: 'rose', science: 'lilac', mixups: 'lilac', elements: 'lilac', body: 'lilac', languages: 'tone-sky', today: 'gold', due: 'teal', shaky: 'rose' };
  const X = globalThis.lullTodayExtras || {};
  const items = new Map();
  const byName = new Map();
  const add = item => {
    const key = norm(item.name);
    const mine = byName.get(key);
    if (mine && item.source === 'lull') {
      if (item.work && !mine.work) mine.work = item.work;
      if (item.lullIdea && !mine.lullIdea) mine.lullIdea = item.lullIdea;
      if (item.station && !mine.station) mine.station = item.station;
      if (item.school && !mine.school) mine.school = item.school;
      return mine;
    }
    items.set(item.id, item);
    if (!byName.has(key)) byName.set(key, item);
    return item;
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
  for (const board of ['ideologies', 'concepts', 'systems']) {
    for (const [group, list] of ideas[board] || []) {
      for (const [name, who, explain, extra] of list) {
        add({ id: 'pi:' + norm(name).replace(/ /g, '-'), cat: 'ideas', name, tag: group, era: extra || '', idea: explain, lullIdea: explain, why: who ? 'Linked with ' + who + '.' : '', rel: [], source: 'lull', station: 'politics' });
      }
    }
  }
  const LANGS = X.languages || [];
  for (const w of X.langWords || []) {
    for (const L of LANGS) {
      const [word, rom] = w[L.id] || [];
      if (!word) continue;
      const others = (X.langWords || []).filter(o => o !== w && o[L.id]).map(o => o[L.id][0]);
      const id = 'lw:' + L.id + ':' + norm(w.en).replace(/ /g, '-');
      items.set(id, {
        id, cat: 'languages', name: word, tag: L.name, era: rom || '',
        idea: '“' + w.en + '” in ' + L.name + (rom ? ' (' + rom + ')' : ''),
        why: '', rel: [], source: 'plain', lang: L.id, en: w.en,
        q: { q: 'How do you say “' + w.en + '” in ' + L.name + '?', a: word, w: others }
      });
    }
  }
  const all = () => [...items.values()];
  const find = name => {
    if (!name) return null;
    const key = norm(name);
    if (byName.has(key)) return byName.get(key);
    const last = key.split(' ').pop();
    return all().find(i => norm(i.name).split(' ').pop() === last && ['economists', 'thinkers'].includes(i.cat)) || all().find(i => norm(i.name).includes(key)) || null;
  };
  const catLabel = id => Object.fromEntries(CATS.map(c => [c.id, c.label]))[id] || id;

  // ---------- Progress (lull.today) ----------
  const blank = () => ({ v: 2, items: {}, days: [], streak: 0, last: '', quizzes: 0 });
  const BOXES = [1, 1, 3, 7, 14, 30, 60];
  function migrate(st) {
    if (!st || typeof st !== 'object') return blank();
    if (!st.items || typeof st.items !== 'object') st.items = {};
    if ((st.v || 1) >= 2) return st;
    for (const r of Object.values(st.items)) {
      if (!r || typeof r !== 'object') continue;
      const right = +r.right || 0, box = +r.box || 0;
      if (!(+r.seen) && r.self == null && typeof r.conf === 'number') r.self = r.conf;
      if (box > right) {
        r.box = right;
        const soon = addDays(isoDay(), BOXES[right] || 1);
        if (!r.due || r.due > soon) r.due = soon;
      }
    }
    st.v = 2;
    return st;
  }
  let store;
  function reload() {
    try { store = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { store = blank(); }
    try { store = migrate(store); } catch {}
    return store;
  }
  reload();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const rec = id => store.items[id];
  const feel = r => !r ? 0 : r.self != null && (!r.seen || (r.selfAt || 0) >= (r.lastAt || 0)) ? r.self : (r.conf ?? 50);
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

  // ---------- Cedent daily edition ----------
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
  const ETHOS_LINE = { Duties: "Today's moral question is about duty: what is owed, whatever the outcome.", Consequences: "Today's moral question is about consequences: who ends up better or worse off.", Virtues: "Today's moral question is about character: what kind of people this rewards." };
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
  const ECON_TOPICS = [[/oil|tanker|insur|underwrit|risk|claims/, 'Frank Knight'], [/bank|rate|inflation|reserve|recession|stimulus|budget|deficit/, 'John Maynard Keynes'],
    [/chip|ai |nvidia|tech|innovation|startup/, 'Joseph Schumpeter'], [/rule|regulat|court|institution|governance|board|filing|disclos/, 'Douglass North'],
    [/tariff|trade|export|import/, 'David Ricardo'], [/wage|worker|union|labour|labor|strike/, 'Karl Marx'], [/market|price|competition/, 'Adam Smith']];
  const THINK_TOPICS = [[/power|control|surveil|secret|classified|hearing|interrogat/, 'Michel Foucault'], [/state|war|security|order|navy|military/, 'Thomas Hobbes'],
    [/promise|duty|law|rule|honest/, 'Immanuel Kant'], [/harm|safety|welfare|benefit|cost/, 'John Stuart Mill'], [/character|courage|patience|virtue|greed/, 'Aristotle']];
  const ECON_ROTATE = ['Adam Smith', 'John Maynard Keynes', 'Friedrich Hayek', 'Milton Friedman', 'Karl Marx', 'Douglass North', 'Joseph Schumpeter', 'Elinor Ostrom'];
  const THINK_ROTATE = ['Aristotle', 'Immanuel Kant', 'John Stuart Mill', 'Hannah Arendt', 'Thomas Hobbes', 'John Locke', 'Simone de Beauvoir', 'Confucius'];
  const ROTATE = ['Liberalism', 'Libertarianism', 'Conservatism', 'Social democracy', 'Socialism', 'Populism', 'Nationalism', 'Neoliberalism', 'Green politics', 'Rule of law', 'Social contract', 'Tyranny of the majority'];
  const reading = v => Array.isArray(v) ? v.join(' ') : (v || '');

  const sydneyISO = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const daysApart = (fromISO, toISO) => Math.round((new Date(toISO + 'T12:00:00') - new Date(fromISO + 'T12:00:00')) / 864e5);
  const storyKicker = day => {
    if (!day || day.offline) return 'Offline · the library still works';
    const date = day.dateISO ? new Date(day.dateISO + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const stale = day.dateISO && daysApart(day.dateISO, sydneyISO()) > 2;
    if (day.kind === 'daily') return (stale ? 'From' : "Today's story") + (date ? ' · ' + date : '');
    return (stale ? 'From' : "Today's story") + (day.no ? ' · Cedent ' + day.no : '') + (stale && date ? ' · ' + date : '');
  };
  function rememberDay(day) {
    try { const days = JSON.parse(localStorage.getItem(DAYS_KEY) || '{}'); days[day.edition] = day; const keep = Object.keys(days).sort().slice(-30); localStorage.setItem(DAYS_KEY, JSON.stringify(Object.fromEntries(keep.map(k => [k, days[k]])))); } catch {}
  }
  function picksFromFrameworks(fw, text, turn, pick = {}) {
    const why = pick.why || {};
    const byTopic = list => (list.find(([re]) => re.test(text)) || [])[1];
    const focus = fw.prism?.focus;
    const econName = pick.economist || PRISM[focus] || byTopic(ECON_TOPICS) || ECON_ROTATE[turn % ECON_ROTATE.length];
    const econShort = Object.keys(PRISM).find(k => PRISM[k] === econName || norm(econName).endsWith(norm(k)));
    const card = econShort && fw.prism?.cards?.[econShort];
    const economist = { name: econName, why: why[econName] || reading(fw.prism?.positions?.[econShort]) || fw.prism?.summary || '', verdict: card ? card.verdict : '', watch: card ? card.watch : '', lens: 'prism' };
    let thinkers = [];
    if (pick.philosophers?.length) thinkers = pick.philosophers.map(n => ({ name: n, why: why[n] || '' }));
    else {
      const w = fw.ethos?.weights || {}; const top = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
      if (top) thinkers = [{ name: ETHOS[top], why: ETHOS_LINE[top] + ' ' + reading(fw.ethos?.positions?.[top]), lens: 'ethos' }];
      else thinkers = [{ name: byTopic(THINK_TOPICS) || THINK_ROTATE[turn % THINK_ROTATE.length], why: '' }];
    }
    let pol = pick.politics;
    if (!pol) for (const [re, name] of TOPIC_IDEAS) if (re.test(text)) { pol = name; break; }
    if (!pol) pol = ROTATE[turn % ROTATE.length];
    const politics = { name: pol, why: why[pol] || (fw.spectrum?.summary ? 'Across the spectrum today: ' + fw.spectrum.summary : ''), lens: 'spectrum' };
    let thread = pick.thread;
    if (!thread) {
      thread = [];
      const seen = new Set();
      for (const [re, link] of X.links || []) { if (re.test(text) && !seen.has(link.title)) { seen.add(link.title); thread.push(link); } if (thread.length >= 3) break; }
    }
    return { economist, thinkers, politics, thread };
  }
  function mixedEditions(cedentEditions, dailyDays) {
    const list = [
      ...cedentEditions.map(e => ({ id: e.id, no: e.no, dateISO: e.dateISO, kind: 'cedent' })),
      ...dailyDays.map(d => ({ id: 'daily-' + d.dateISO, dateISO: d.dateISO, kind: 'daily', title: d.title }))
    ];
    list.sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '') || (a.kind === b.kind ? 0 : a.kind === 'daily' ? 1 : -1));
    return list;
  }

  async function buildDay(editionId) {
    const dailyIndex = await getLocal('data/daily/index.json');
    const dailyDays = (dailyIndex?.days || []).slice().sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || ''));
    let index = { editions: [] }, picksFile = null, desk = null, cedentOk = true;
    try {
      [index, picksFile, desk] = await Promise.all([getJSON('data/cedent/index.json'), getLocal('today-picks.json'), getJSON('data/news/desk.json').catch(() => null)]);
    } catch (e) {
      cedentOk = false;
      if (!dailyDays.length) throw e;
    }
    const editions = (index.editions || []).slice().sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || ''));
    const mixed = mixedEditions(editions, dailyDays);
    const chosen = (editionId && mixed.find(e => e.id === editionId)) || mixed[mixed.length - 1];
    if (!chosen) throw new Error('No story is available');

    if (chosen.kind === 'daily') {
      const storyFile = await getLocal('data/daily/' + chosen.dateISO + '.json');
      if (!storyFile?.title) {
        if (cedentOk && editions.length) return buildDay(editions[editions.length - 1].id);
        throw new Error('Daily story missing');
      }
      const fw = storyFile.frameworks || {};
      const text = norm([storyFile.title, storyFile.summary, storyFile.reason, fw.spectrum?.summary].join(' '));
      const turn = Math.abs([...'daily-' + chosen.dateISO].reduce((a, c) => a + c.charCodeAt(0), 0));
      const picked = picksFromFrameworks(fw, text, turn);
      const day = {
        kind: 'daily', edition: chosen.id, no: '', date: storyFile.date || chosen.dateISO, dateISO: chosen.dateISO, lead: storyFile.title,
        story: { id: chosen.id, title: storyFile.title, summary: storyFile.summary || '', reason: storyFile.reason || '', takeaway: storyFile.takeaway || fw.prism?.takeaway || '', source: storyFile.source || '', link: storyFile.link || '' },
        hasFrameworks: !!fw.prism, picked: false, frameworks: fw, source: storyFile.source || '', link: storyFile.link || '',
        stories: Array.isArray(storyFile.stories) ? storyFile.stories.filter(x => x && x.title) : [], watch: storyFile.watch || null, topic: storyFile.topic || '',
        ...picked, editions: mixed
      };
      rememberDay(day);
      return day;
    }

    const ed = editions.find(e => e.id === chosen.id) || editions[editions.length - 1];
    let d = desk && desk.edition === ed.id ? desk : null;
    if (!d) d = await getJSON('data/news/desks/' + ed.id + '.json').catch(() => null);
    const pick = picksFile?.editions?.[ed.id] || {};
    const stories = d?.stories || [];
    const story = stories.find(s => s.id === pick.story) || stories.find(s => s.brief === 0) || stories[0] || null;
    const brief = (ed.briefings || [])[story ? story.brief : 0] || { title: ed.lead, summary: '', reason: '' };
    const fw = story?.frameworks || {};
    const text = norm([brief.title, brief.summary, brief.reason, ed.lead, fw.spectrum?.summary].join(' '));
    const turn = Math.abs([...ed.id].reduce((a, c) => a + c.charCodeAt(0), 0));
    const picked = picksFromFrameworks(fw, text, turn, pick);
    const day = {
      kind: 'cedent', edition: ed.id, no: ed.no, date: ed.date, dateISO: ed.dateISO, lead: ed.lead,
      story: story ? { id: story.id, title: brief.title, summary: brief.summary, reason: brief.reason, takeaway: fw.prism?.takeaway || '' } : { id: '', title: brief.title || ed.lead, summary: brief.summary || '', reason: brief.reason || '', takeaway: '' },
      hasFrameworks: !!story, picked: !!picksFile?.editions?.[ed.id], frameworks: fw,
      ...picked,
      editions: mixed.length ? mixed : editions.map(e => ({ id: e.id, no: e.no, dateISO: e.dateISO, kind: 'cedent' }))
    };
    rememberDay(day);
    return day;
  }
  function cachedDay(editionId) {
    try { const days = JSON.parse(localStorage.getItem(DAYS_KEY) || '{}'); if (editionId && days[editionId]) return days[editionId]; const list = Object.values(days).sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '')); return list[list.length - 1] || null; } catch { return null; }
  }
  const fallbackDay = () => ({ edition: '', no: '', date: new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }), dateISO: isoDay(), story: null, economist: null, thinkers: [], politics: null, thread: [], editions: [], offline: true });

  // ---------- Card questions (for Learn's quick 5-question quizzes) ----------
  function pool(item) {
    return all().filter(i => i.cat === item.cat && i.id !== item.id && i.name);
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
  function todaysFive(day) {
    const picked = [];
    const push = i => { if (i && !picked.includes(i) && picked.length < 5) { picked.push(i); return true; } return false; };
    const curated = all().filter(i => i.source === 'plain');
    const oneOf = cat => {
      const list = curated.filter(i => i.cat === cat && !picked.includes(i));
      const tiers = [list.filter(i => due(i.id)), list.filter(i => !rec(i.id)), list];
      for (const t of tiers) if (t.length) return t[Math.floor(Math.random() * t.length)];
      return null;
    };
    const d = day || cachedDay() || fallbackDay();
    let news = [find(d.economist?.name), find(d.thinkers?.[0]?.name), find(d.politics?.name)].filter(Boolean);
    if (news.length) {
      const turn = (dayNum(d) + store.quizzes) % news.length;
      news = [...news.slice(turn), ...news.slice(0, turn)];
      push(news.shift());
    }
    const lw = pickOf(X.langWords, d), L = LANGS[(dayNum(d) + store.quizzes) % (LANGS.length || 1)];
    if (lw && L) push(items.get('lw:' + L.id + ':' + norm(lw.en).replace(/ /g, '-')));
    push(oneOf('body'));
    push(oneOf('elements'));
    const dueNow = shuffle(curated.filter(i => due(i.id) && !picked.includes(i)));
    if (!push(dueNow.shift())) push(news.shift());
    news.forEach(push);
    dueNow.forEach(push);
    const order = ['thinkers', 'economists', 'ideas', 'people', 'science', 'mixups', 'elements', 'body'];
    const unseen = order.map(c => curated.filter(i => i.cat === c && !rec(i.id)));
    for (let round = 0; picked.length < 5 && round < 40; round++) {
      const list = unseen[(store.quizzes + round) % unseen.length];
      if (list.length) push(list[Math.floor(Math.random() * list.length)]);
    }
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

  // ---------- Search ----------
  const hay = new Map();
  const hayOf = i => {
    if (!hay.has(i.id)) {
      const t = [i.name, i.tag, i.era, i.en, i.idea, i.work, i.lullIdea, i.school].filter(Boolean).join(' ');
      hay.set(i.id, [' ' + searchKey(t) + ' ', ' ' + norm(t) + ' ', searchKey(i.name), norm(i.name)]);
    }
    return hay.get(i.id);
  };
  const matches = (i, typed) => {
    const k = searchKey(typed), n = norm(typed), [hk, hn] = hayOf(i);
    if (!k) return false;
    return hk.includes(k) || (!!n && hn.includes(n));
  };
  const nameMatches = (i, typed) => {
    const k = searchKey(typed), n = norm(typed), [, , nk, nn] = hayOf(i);
    return (!!k && nk.includes(k)) || (!!n && nn.includes(n));
  };

  // ---------- Visual helpers (medals, dots, constellation, card sheet) ----------
  const initials = name => name.replace(/\(.*?\)/g, '').split(/[\s-]+/).filter(w => /^[A-ZÀ-Ý]/.test(w)).map(w => w[0]).join('').slice(0, 2) || name[0];
  function medal(item, size = '') {
    const m = el('span', 'ww-medal ww-' + (COLOURS[item?.cat] || 'gold') + (size ? ' ' + size : ''));
    m.setAttribute('aria-hidden', 'true');
    m.textContent = item?.cat === 'elements' ? item.tag : initials(item?.name || '?');
    return m;
  }
  const dots = id => {
    const s = status(id);
    const d = el('span', 'ww-dot ' + s);
    d.title = { new: 'Not seen yet', known: 'Known', shaky: 'Not sure yet', learning: 'Learning' }[s];
    return d;
  };
  function confidence(item, onChange) {
    const r = rec(item.id); const wrap = el('div', 'ww-confidence');
    const label = el('label', 'ww-conf-label'); const id = 'conf-' + Math.random().toString(36).slice(2);
    label.htmlFor = id; label.textContent = 'How sure am I?';
    const val = el('span', 'ww-conf-val');
    const input = el('input'); input.type = 'range'; input.min = 0; input.max = 100; input.step = 5; input.id = id; input.value = r ? feel(r) : 50;
    const word = v => v >= 80 ? 'Solid' : v >= 60 ? 'Fairly sure' : v >= 40 ? 'Hazy' : 'Lost';
    const paint = () => { val.textContent = word(+input.value); input.style.setProperty('--p', input.value + '%'); };
    input.oninput = paint; input.onchange = () => { setConfidence(item.id, +input.value); onChange && onChange(); };
    paint(); label.append(val); wrap.append(label, input);
    const quick = el('div', 'ww-quick');
    const yes = el('button', 'ww-chip', 'I know this'); yes.type = 'button';
    const no = el('button', 'ww-chip', 'Not sure yet'); no.type = 'button';
    yes.onclick = () => { input.value = Math.max(+input.value, 80); paint(); setConfidence(item.id, +input.value); onChange && onChange(); };
    no.onclick = () => { input.value = Math.min(+input.value, 35); paint(); setConfidence(item.id, +input.value); onChange && onChange(); };
    quick.append(yes, no); wrap.append(quick);
    return wrap;
  }

  function constellation() {
    reload();
    const W = 360, H = 260, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'ww-sky-map');
    svg.setAttribute('role', 'img');
    const cats = CATS.map(c => c.id);
    const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
    const pos = new Map(); let n = 0;
    for (const id of Object.keys(store.items)) {
      const it = items.get(id); if (!it) continue;
      const ci = Math.max(0, cats.indexOf(it.cat));
      const ang = (ci / cats.length) * Math.PI * 2 - Math.PI / 2;
      const cx = W / 2 + Math.cos(ang) * 105, cy = H / 2 + Math.sin(ang) * 82;
      const r = 8 + hash(id) * 30, a = hash(id + '*') * Math.PI * 2;
      pos.set(id, [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, it]); n++;
    }
    for (const [id, [x, y, it]] of pos) {
      for (const rid of it.rel || []) {
        if (pos.has(rid) && id < rid && status(id) === 'known' && status(rid) === 'known') {
          const [x2, y2] = pos.get(rid);
          const l = document.createElementNS(NS, 'line');
          l.setAttribute('x1', x); l.setAttribute('y1', y); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
          l.setAttribute('class', 'ww-sky-line'); svg.append(l);
        }
      }
    }
    for (const [id, [x, y, it]] of pos) {
      const c = document.createElementNS(NS, 'circle');
      const conf = feel(store.items[id]);
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', (1.2 + conf / 40).toFixed(2));
      c.setAttribute('class', 'ww-star ww-' + (COLOURS[it.cat] || 'gold') + ' ' + status(id));
      c.style.opacity = (.35 + conf / 155).toFixed(2);
      const t = document.createElementNS(NS, 'title'); t.textContent = it.name + ' · ' + conf + '% sure';
      c.append(t); svg.append(c);
    }
    CATS.forEach((c, ci) => {
      const ang = (ci / cats.length) * Math.PI * 2 - Math.PI / 2;
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', (W / 2 + Math.cos(ang) * 150).toFixed(0));
      t.setAttribute('y', (H / 2 + Math.sin(ang) * 118 + 4).toFixed(0));
      t.setAttribute('class', 'ww-sky-label'); t.setAttribute('text-anchor', 'middle');
      t.textContent = c.label; svg.append(t);
    });
    svg.setAttribute('aria-label', n ? n + ' stars: every card you have met, brighter when you are surer.' : 'An empty sky. Each card you meet adds a star.');
    const wrap = el('figure', 'ww-sky-wrap');
    wrap.append(svg, el('figcaption', 'ww-fine', n ? "Every card you've met is a star. Known cards that relate join into constellations." : 'An empty sky for now. Each card you meet in Learn adds a star.'));
    return wrap;
  }

  // ---------- Card sheet dialog (shared by Learn and Profile) ----------
  let sheetOpener = null, sheetSeq = 0;
  function ensureSheet() {
    let back = $('.ww-sheet-backdrop'), sheet = $('.ww-sheet');
    if (!back) { back = el('div', 'ww-sheet-backdrop'); back.hidden = true; back.onclick = closeCard; document.body.append(back); }
    if (!sheet) { sheet = el('div', 'ww-sheet'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'ww-sheet-title'); sheet.hidden = true; document.body.append(sheet); }
    return { back, sheet };
  }
  function openCard(item, { onChange } = {}) {
    if (!item) return;
    reload();
    const seq = ++sheetSeq;
    const { back, sheet } = ensureSheet();
    if (sheet.hidden) sheetOpener = document.activeElement;
    for (const n of document.body.children) n.inert = n !== sheet && n !== back && !n.matches('script, .toast');
    sheet.innerHTML = ''; sheet.className = 'ww-sheet ww-' + (COLOURS[item.cat] || 'gold');
    const close = el('button', 'ww-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close'); close.onclick = closeCard;
    const head = el('div', 'ww-sheet-head'); head.append(medal(item, 'big'));
    const t = el('div'); const h = el('h2', '', item.name); h.id = 'ww-sheet-title';
    t.append(el('p', 'ww-kicker', catLabel(item.cat)), h);
    const sub = [item.tag, item.era].filter(Boolean).join(' · ');
    if (sub) t.append(el('p', 'ww-sub', sub));
    head.append(t); sheet.append(close, head);
    sheet.append(el('p', 'ww-big-idea', item.idea));
    if (item.why) { const w = el('div', 'ww-note-box'); w.append(el('p', 'ww-note-label', 'Why it matters'), el('p', '', item.why)); sheet.append(w); }
    if (item.source === 'plain' && item.lullIdea && norm(item.lullIdea) !== norm(item.idea)) {
      const w = el('div', 'ww-note-box'); w.append(el('p', 'ww-note-label', "In LULL's words"), el('p', '', item.lullIdea + (item.work ? ' Key work: ' + item.work + '.' : ''))); sheet.append(w);
    }
    const rel = (item.rel || []).map(id => items.get(id)).filter(Boolean);
    if (rel.length) {
      const r = el('div', 'ww-related'); r.append(el('p', 'ww-note-label', 'Related'));
      for (const x of rel) { const b = el('button', 'ww-chip', x.name); b.type = 'button'; b.onclick = () => openCard(x, { onChange }); r.append(b); }
      sheet.append(r);
    }
    sheet.append(confidence(item, () => { onChange && onChange(); }));
    if (item.station) {
      const a = el('a', 'obs-btn ww-station-go', 'Open the ' + item.station[0].toUpperCase() + item.station.slice(1) + ' station →');
      a.href = 'index.html#' + item.station; sheet.append(a);
    }
    back.hidden = false; sheet.hidden = false;
    requestAnimationFrame(() => { if (seq !== sheetSeq) return; sheet.classList.add('up'); back.classList.add('up'); });
    close.focus();
  }
  function closeCard() {
    const sheet = $('.ww-sheet'), back = $('.ww-sheet-backdrop');
    if (!sheet || sheet.hidden) return;
    const seq = ++sheetSeq;
    sheet.classList.remove('up'); back?.classList.remove('up');
    for (const n of document.body.children) n.inert = false;
    const opener = sheetOpener; sheetOpener = null;
    if (opener && opener.isConnected && !opener.closest('[hidden]')) opener.focus({ preventScroll: true });
    setTimeout(() => { if (seq === sheetSeq) { sheet.hidden = true; if (back) back.hidden = true; } }, 220);
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const sheet = $('.ww-sheet');
      if (sheet && !sheet.hidden) { e.preventDefault(); closeCard(); }
    }
  });

  globalThis.lullTodayLib = {
    KEY, DAYS_KEY, REFLECT, PAPER, CATS, COLOURS, LANGS, X,
    items, byName, all, find, catLabel,
    norm, searchKey, esc, shuffle, isoDay, addDays, dayNum, pickOf,
    get store() { return store; }, reload, save, rec, feel, isKnown, status, due, answer, setConfidence, markDay,
    buildDay, cachedDay, fallbackDay, storyKicker, sydneyISO,
    question, todaysFive, themed,
    matches, nameMatches, medal, dots, confidence, constellation, openCard, closeCard
  };
})();
