// LULL Profile: the Knowledge map from the Observatory concept art, built only from what this
// device has saved. Mastery for a station is half its three Learn lessons and half its best Learn
// quiz score. The streak counts days with any study in the stations or in Learn.
(() => {
  'use strict';
  const read = key => { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } };
  const learn = read('lull.learn'), profile = read('lull.profile');
  const lessons = learn.lessons || {}, quizzes = learn.quizzes || {};
  const groups = [
    ['Sciences', 'sky', [['astronomy', 'Astronomy'], ['physics', 'Physics'], ['chemistry', 'Chemistry'], ['geology', 'Geology'], ['biology', 'Biology'], ['anatomy', 'Anatomy'], ['geography', 'Geography']]],
    ['Mathematics', 'math', [['mathematics', 'Mathematics']]],
    ['Humanities', 'hum', [['history', 'History'], ['philosophy', 'Philosophy'], ['economics', 'Economics'], ['politics', 'Politics']]]
  ];
  const lessonsDone = id => [1, 2, 3].filter(n => lessons[id + '-' + n]?.done).length;
  const started = id => lessonsDone(id) > 0 || [1, 2, 3].some(n => lessons[id + '-' + n]) || quizzes[id] || (profile.time?.[id] || 0) > 60000;
  const mastery = id => Math.round(50 * lessonsDone(id) / 3 + 50 * Math.min(100, quizzes[id]?.best || 0) / 100);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const bar = pct => { const b = el('span', 'obs-bar'), i = el('i'); i.style.width = pct + '%'; b.append(i); return b; };

  const name = typeof profile.name === 'string' ? profile.name.trim() : '';
  if (name) { const p = document.querySelector('.prof-name'); p.textContent = name; p.hidden = false; }

  const n = globalThis.lullObservatory?.streak() || 0;
  document.getElementById('streak').textContent = n + (n === 1 ? ' day' : ' days');
  const all = groups.flatMap(g => g[2]);
  const overall = Math.round(all.reduce((a, [id]) => a + mastery(id), 0) / all.length);
  document.getElementById('overall').textContent = overall + '%';
  const arc = document.getElementById('overall-arc');
  const ang = Math.max(.001, overall / 100) * 2 * Math.PI, x = 20 + 16 * Math.sin(ang), y = 20 - 16 * Math.cos(ang);
  arc.setAttribute('d', overall >= 100 ? 'M20 4a16 16 0 1 1 -.01 0' : `M20 4A16 16 0 ${overall > 50 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`);

  const box = document.getElementById('groups');
  const C = 2 * Math.PI * 26;
  for (const [label, , list] of groups) {
    const pct = Math.round(list.reduce((a, [id]) => a + mastery(id), 0) / list.length);
    const row = el('div', 'prof-group');
    row.innerHTML = `<svg class="prof-ring" viewBox="0 0 64 64" role="img" aria-label="${label} ${pct}%"><circle class="ticks" cx="32" cy="32" r="29"/><circle class="track" cx="32" cy="32" r="26"/><circle class="val" cx="32" cy="32" r="26" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct / 100)).toFixed(1)}"/></svg>`;
    row.append(el('h3', null, label + ' · ' + pct + '%'), bar(pct));
    const subs = el('div', 'prof-subs');
    for (const [id, name] of list) { const s = el('div', 'prof-sub'); s.append(el('span', null, name + ' · ' + mastery(id) + '%'), bar(mastery(id))); subs.append(s); }
    row.append(subs);
    box.append(row);
  }

  const weak = document.getElementById('weak');
  const tried = all.filter(([id]) => started(id)).sort((a, b) => mastery(a[0]) - mastery(b[0])).filter(([id]) => mastery(id) < 100).slice(0, 3);
  if (!tried.length) weak.append(el('p', 'prof-empty', 'Nothing to revisit yet. Start a lesson in Learn and your weakest subjects will appear here.'));
  for (const [id, name] of tried) {
    const a = el('a'); a.href = 'learn.html#subject/' + id;
    a.append(el('span', null, name + ' · ' + mastery(id) + '%'), el('span', null, 'Study →'));
    weak.append(a);
  }
  if (Array.isArray(learn.missed) && learn.missed.length) {
    const m = document.getElementById('mistakes'); m.hidden = false;
    m.textContent = 'Practise my ' + learn.missed.length + (learn.missed.length === 1 ? ' mistake' : ' mistakes');
  }
})();
