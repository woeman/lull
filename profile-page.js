// LULL Profile: knowledge map, Who's who night sky & card progress (Me), and Daily goals (Coach).
// Built only from what this device has saved. When someone has been away, it celebrates total days
// studied and never mentions missed days or a lost streak.
(() => {
  'use strict';
  const L = globalThis.lullTodayLib;
  const X = globalThis.lullTodayExtras || {};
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

  // Summary: show active streak only when on a run of 2+ days; otherwise show total days studied
  // so returning after a break never shows a lost or 0-day streak.
  const activeStreak = globalThis.lullObservatory?.streak() || 0;
  const totalDays = globalThis.lullObservatory?.studyDays()?.size || 0;
  const statVal = document.getElementById('days-stat');
  const statLab = document.getElementById('days-label');
  if (activeStreak >= 2) {
    statVal.textContent = activeStreak + ' days';
    statLab.textContent = 'Days in a row';
  } else {
    statVal.textContent = totalDays + (totalDays === 1 ? ' day' : ' days');
    statLab.textContent = 'Days studied';
  }

  const all = groups.flatMap(g => g[2]);
  const overall = Math.round(all.reduce((a, [id]) => a + mastery(id), 0) / all.length);
  document.getElementById('overall').textContent = overall + '%';
  const arc = document.getElementById('overall-arc');
  const ang = Math.max(.001, overall / 100) * 2 * Math.PI, x = 20 + 16 * Math.sin(ang), y = 20 - 16 * Math.cos(ang);
  arc.setAttribute('d', overall >= 100 ? 'M20 4a16 16 0 1 1 -.01 0' : `M20 4A16 16 0 ${overall > 50 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`);

  // ---------- Mastery by group ----------
  const box = document.getElementById('groups');
  const C = 2 * Math.PI * 26;
  const groupSummary = [];
  for (const [label, , list] of groups) {
    const pct = Math.round(list.reduce((a, [id]) => a + mastery(id), 0) / list.length);
    groupSummary.push((label === 'Mathematics' ? 'Maths' : label) + ' ' + pct + '%');
    const row = el('div', 'prof-group');
    row.innerHTML = `<svg class="prof-ring" viewBox="0 0 64 64" role="img" aria-label="${label} ${pct}%"><circle class="ticks" cx="32" cy="32" r="29"/><circle class="track" cx="32" cy="32" r="26"/><circle class="val" cx="32" cy="32" r="26" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct / 100)).toFixed(1)}"/></svg>`;
    row.append(el('h3', null, label + ' · ' + pct + '%'), bar(pct));
    const subs = el('div', 'prof-subs');
    for (const [id, sname] of list) { const s = el('div', 'prof-sub'); s.append(el('span', null, sname + ' · ' + mastery(id) + '%'), bar(mastery(id))); subs.append(s); }
    row.append(subs);
    box.append(row);
  }
  document.getElementById('groups-preview').textContent = groupSummary.join(' · ');

  // ---------- Topics to revisit ----------
  const weak = document.getElementById('weak');
  const weakFold = document.getElementById('fold-weak');
  const tried = all.filter(([id]) => started(id)).sort((a, b) => mastery(a[0]) - mastery(b[0])).filter(([id]) => mastery(id) < 100).slice(0, 3);
  if (!tried.length) {
    weak.append(el('p', 'prof-empty', 'Nothing to revisit yet. Start a lesson in Learn and subjects to review will appear here.'));
    document.getElementById('weak-preview').textContent = 'Start a lesson in Learn';
  } else {
    weakFold.open = true;
    document.getElementById('weak-preview').textContent = tried.map(([id, sname]) => sname + ' · ' + mastery(id) + '%').join(' · ');
    for (const [id, sname] of tried) {
      const a = el('a'); a.href = 'learn.html#subject/' + id;
      a.append(el('span', null, sname + ' · ' + mastery(id) + '%'), el('span', null, 'Study →'));
      weak.append(a);
    }
  }
  if (Array.isArray(learn.missed) && learn.missed.length) {
    const m = document.getElementById('mistakes'); m.hidden = false;
    m.textContent = 'Practise my ' + learn.missed.length + (learn.missed.length === 1 ? ' mistake' : ' mistakes');
  }

  // ---------- Me: Who's who stats, constellation night sky & category bars ----------
  function drawMe() {
    const host = document.getElementById('prof-me');
    if (!host || !L) return;
    L.reload();
    host.innerHTML = '';
    const seen = Object.keys(L.store.items).filter(id => L.items.has(id));
    const known = seen.filter(id => L.status(id) === 'known').length;
    const avg = seen.length ? Math.round(seen.reduce((a, id) => a + L.feel(L.store.items[id]), 0) / seen.length) : 0;
    document.getElementById('me-preview').textContent = seen.length
      ? known + ' known · ' + seen.length + ' seen · ' + avg + '% sure'
      : 'Stars for cards you meet in Learn';

    const stats = el('div', 'ww-stats');
    for (const [val, label] of [[known, 'known'], [seen.length, 'seen'], [seen.length ? avg + '%' : '—', 'avg. sure']]) {
      const s = el('div', 'ww-stat');
      s.append(el('b', '', String(val)), el('span', '', label));
      stats.append(s);
    }
    host.append(stats, L.constellation());

    const bars = el('div', 'ww-bars');
    for (const c of L.CATS) {
      const ids = L.all().filter(i => i.source === 'plain' && i.cat === c.id).map(i => i.id);
      if (!ids.length) continue;
      const k = ids.filter(id => L.status(id) === 'known').length;
      const s = ids.filter(id => L.rec(id)).length;
      const row = el('div', 'ww-bar-row ww-' + (L.COLOURS[c.id] || 'gold'));
      row.innerHTML = '<span class="ww-bar-name">' + c.icon + ' ' + L.esc(c.label) + '</span>' +
        '<span class="ww-bar"><i style="width:' + (s / ids.length * 100) + '%" class="seen"></i><i style="width:' + (k / ids.length * 100) + '%" class="known"></i></span>' +
        '<span class="ww-bar-n">' + k + '/' + ids.length + '</span>';
      bars.append(row);
    }
    host.append(el('h3', 'ww-sec', "Where I'm up to"), bars, el('p', 'ww-fine', 'Light bar: seen. Bright bar: known (sure, and answered right more than once).'));

    const shaky = L.all().filter(i => L.status(i.id) === 'shaky').slice(0, 12);
    if (shaky.length) {
      host.append(el('h3', 'ww-sec', 'Not sure yet'));
      const ul = el('ul', 'ww-lib-list');
      for (const i of shaky) {
        const li = el('li');
        const b = el('button', 'ww-lib-row'); b.type = 'button';
        const t = el('span', 'ww-lib-txt');
        t.append(el('span', 'ww-lib-name', i.name), el('span', 'ww-lib-tag', L.catLabel(i.cat) + ' · ' + L.feel(L.store.items[i.id]) + '% sure'));
        b.append(L.medal(i), t);
        b.onclick = () => L.openCard(i, { onChange: drawMe });
        li.append(b); ul.append(li);
      }
      host.append(ul);
    }
    host.append(el('p', 'ww-fine', "Saved in this browser only. The Download backup button on LULL's station Progress page includes it."));
  }
  drawMe();

  // ---------- Daily goals & habits (Daily Coach + apps directory) ----------
  const coachSlot = document.getElementById('prof-coach');
  const goalsPreview = document.getElementById('goals-preview');
  const updateGoalsPreview = summary => {
    if (!summary || !goalsPreview) return;
    goalsPreview.textContent = summary.done ? summary.done + ' of ' + summary.total + ' done today' : 'Your checklist, food, move and apps';
  };
  if (coachSlot && globalThis.DailyCoach?.mount) {
    try {
      const todayIso = L ? L.isoDay() : new Date().toISOString().slice(0, 10);
      const coach = globalThis.DailyCoach.mount(coachSlot, {
        items: [
          {
            id: 'lull-today-5', name: "Today's 5", goal: 'study', best: 'morning',
            open: () => { location.href = 'learn.html#quiz/today'; },
            done: () => { try { return JSON.parse(localStorage.getItem('lull.today') || '{}').quizDay === todayIso; } catch { return false; } }
          },
          {
            id: 'lull-reflection', name: "Today's reflection and mantra", goal: 'reading', best: 'evening',
            open: () => { location.href = 'home.html#reflection'; },
            done: () => { try { return localStorage.getItem('lull.today.reflected') === todayIso; } catch { return false; } }
          }
        ],
        onChange: updateGoalsPreview
      });
      updateGoalsPreview(coach.summary());
    } catch {
      coachSlot.replaceChildren(el('p', 'ww-fine', 'Goals and ticks could not load just now.'));
    }
  }
  const appsSlot = document.getElementById('prof-apps');
  if (appsSlot && Array.isArray(X.apps) && X.apps.length) {
    const more = el('details', 'prof-apps');
    more.append(el('summary', '', 'All ' + X.apps.length + ' apps'));
    const ul = el('ul', 'prof-app-list');
    for (const a of X.apps) {
      const li = el('li');
      const link = el('a', '', a.name); link.href = 'https://woeman.github.io/' + a.repo + '/'; link.target = '_blank'; link.rel = 'noopener';
      li.append(link, el('span', '', ' ' + a.nudge));
      ul.append(li);
    }
    more.append(ul);
    appsSlot.append(more);
  }
})();
