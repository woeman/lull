// LULL spaced review: questions you miss come back to you, further apart each time you get them right.
//
// Play (all eighteen stations, through activity.js) and Learn (learn.js) report every answer here.
// A missed question is saved with its answers and explanation, and is due again the next day.
// Each time you get it right when it is due, the gap grows: 1 day, then 3, then 7, 14 and 30.
// Right after the 30-day gap, it counts as learned and leaves the list. Wrong at any point: back to 1 day.
// The almanac Home (home.html) shows what is due today in its Practice panel, with a reminder on the Today page.
//
// Kept on this device under lull.review (so backup and restore in the profile include it); nothing is sent anywhere.
(() => {
  'use strict';
  const KEY = 'lull.review', GAPS = [1, 3, 7, 14, 30], MAX = 400, DAY = 864e5;
  const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addDays = (day, n) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const blank = () => ({ v: 1, items: {}, learned: 0, log: {} });
  function read() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!s || typeof s !== 'object' || typeof s.items !== 'object' || !s.items) return blank();
    return Object.assign(blank(), s);
  }
  function write(s) {
    // Keep the list a sensible size: drop the questions that are furthest along (or oldest) first.
    const ids = Object.keys(s.items);
    if (ids.length > MAX) ids.sort((a, b) => (s.items[b].step - s.items[a].step) || s.items[a].added.localeCompare(s.items[b].added)).slice(0, ids.length - MAX).forEach(id => delete s.items[id]);
    // Only a month of the daily log is needed.
    const cut = addDays(iso(), -40);
    for (const d of Object.keys(s.log)) if (d < cut) delete s.log[d];
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
    try { dispatchEvent(new CustomEvent('lull-review')); } catch {}
  }
  // A short, stable id from the question text and its right answer.
  function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

  // A question as the rest of LULL describes it:
  //   {id?, from: 'Play' | 'Learn', subject: 'Astronomy', prompt, right, wrong: [..], why, options?, keepOrder?}
  // keepOrder (with options) shows the answers in their original order, for True / False and A-or-B questions.
  function clean(q) {
    const right = String(q.right ?? ''), prompt = String(q.prompt ?? '');
    if (!prompt || !right) return null;
    const wrong = [...new Set((q.wrong || []).map(String))].filter(w => w && w !== right).slice(0, 3);
    if (!wrong.length) return null;
    return { id: q.id || (String(q.from || 'q').toLowerCase() + ':' + (q.subject || '') + ':' + hash(prompt + '|' + right)), from: q.from || '', subject: q.subject || '', prompt, right, wrong, why: String(q.why || ''), order: q.keepOrder && Array.isArray(q.options) ? q.options.map(String) : null };
  }
  function bump(s, day, right) { const l = s.log[day] || (s.log[day] = [0, 0]); l[right ? 0 : 1]++; }

  // Every answer in Play or Learn comes through here.
  //   Wrong: the question is saved (or sent back to the start) and comes back tomorrow.
  //   Right: if it was due, it moves on to a longer gap. Otherwise nothing changes.
  function answered(question, right) {
    const q = clean(question); if (!q) return;
    const s = read(), today = iso(), item = s.items[q.id];
    if (!right) {
      s.items[q.id] = Object.assign(item || { added: today, lapses: 0 }, q, { step: 0, due: addDays(today, GAPS[0]), last: today, lapses: (item?.lapses || 0) + (item ? 1 : 0) });
      write(s); return;
    }
    if (item && item.due <= today) { advance(s, item, today); write(s); }
  }
  function advance(s, item, today) {
    const next = item.step + 1;
    if (next >= GAPS.length) { delete s.items[item.id]; s.learned++; return null; }
    item.step = next; item.due = addDays(today, GAPS[next]); item.last = today;
    return item.due;
  }
  // An answer given in the review itself. Returns what happens next: {learned} or {due, days}.
  function grade(id, right) {
    const s = read(), today = iso(), item = s.items[id];
    if (!item) return null;
    bump(s, today, right);
    let out;
    if (right) { const due = advance(s, item, today); out = due ? { due, days: GAPS[item.step] } : { learned: true }; }
    else { item.step = 0; item.due = addDays(today, GAPS[0]); item.last = today; item.lapses = (item.lapses || 0) + 1; out = { due: item.due, days: GAPS[0] }; }
    write(s); return out;
  }
  // Station names for the Play games (activity.js only knows the station's key).
  const NAMES = { art: 'Art & Architecture', literature: 'Literature & Poetry', mythology: 'Mythology & Religion' };
  const subject = key => NAMES[key] || String(key || '').replace(/^./, c => c.toUpperCase());
  function list() { return Object.values(read().items); }
  function due(day = iso()) { return list().filter(i => i.due <= day).sort((a, b) => a.due.localeCompare(b.due) || a.step - b.step); }
  function summary() {
    const s = read(), today = iso(), items = Object.values(s.items), later = items.filter(i => i.due > today).sort((a, b) => a.due.localeCompare(b.due));
    const log = s.log[today] || [0, 0];
    return { due: items.length - later.length, waiting: later.length, next: later[0]?.due || null, nextCount: later.filter(i => i.due === later[0]?.due).length, learned: s.learned, doneToday: log[0] + log[1], rightToday: log[0] };
  }
  function forget(id) { const s = read(); if (s.items[id]) { delete s.items[id]; write(s); } }

  globalThis.lullReview = { KEY, GAPS, answered, grade, due, list, summary, forget, subject, iso, addDays, DAY };
})();
