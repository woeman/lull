// Remember: the third tab of Lull Home, for whoever wants to test themselves. Nothing here is needed to use Lull.
//   The quiz    a few multiple-choice questions about yesterday's page, or today's if there was no yesterday
//   The sheet   eight prompts on paper: say the answer, tap to check, mark it. Misses come back tomorrow,
//               hits come back later and later. Choose the lists, add your own pairs, print it at A5.
// Everything is kept on this device under lull.recall. The prompts come from LULL's own libraries.
(() => {
  'use strict';
  const H = globalThis.lullHome, { $, h, A, X, L, TODAY, YESTERDAY, dayNumber, addDays, shuffle } = H;
  const SIZE = 8, GAPS = [1, 3, 7, 14, 30, 60, 120];
  const data = Object.assign({ lists: {}, own: [], items: {}, day: null, quiz: null }, H.readJSON('lull.recall') || {});
  const save = () => { try { localStorage.setItem('lull.recall', JSON.stringify(data)); } catch {} };

  const fill = (box, ...kids) => box.replaceChildren(...kids.filter(Boolean));

  // ---------- The lists ----------
  const cards = cat => (globalThis.lullTodayCards || []).filter(c => c.cat === cat);
  const idea = c => ({ k: c.id, q: 'The big idea of ' + c.name, a: c.idea, lib: c.id });
  const LISTS = [
    { id: 'elements', name: 'Elements', on: true, all: () => cards('elements').map(c => ({ k: c.id, q: 'Element ' + c.era + ', name and symbol', a: c.name + ', ' + c.tag, lib: c.id })) },
    { id: 'capitals', name: 'Capitals', on: true, all: () => (A.decks.capitals?.cards || []).map(c => ({ k: 'cap-' + c[0], q: 'The capital of ' + c[0], a: c[1] })) },
    { id: 'body', name: 'Bones and organs', on: true, all: () => cards('body').map(c => ({ k: c.id, q: c.tag === 'Bone' ? c.name + ': what is it?' : 'The main job of the ' + c.name.toLowerCase(), a: c.idea, lib: c.id })) },
    { id: 'philosophers', name: 'Philosophers', on: true, all: () => cards('thinkers').map(idea) },
    { id: 'stars', name: 'Constellations', on: true, all: () => Object.entries(globalThis.lullAstronomyData?.cons || {}).filter(([, c]) => c[5] === 1 && c[0] !== c[2]).map(([id, c]) => ({ k: 'con-' + id, q: 'What the constellation ' + c[0] + ' stands for', a: c[2] })) },
    { id: 'languages', name: 'Languages', all: () => X.langWords.flatMap(w => X.languages.filter(l => w[l.id]).map(l => ({ k: 'say-' + w.en + '-' + l.id, q: '“' + w.en + '” in ' + l.name, a: w[l.id].join(', ') }))) },
    { id: 'economists', name: 'Economists', all: () => cards('economists').map(idea) },
    { id: 'ideas', name: 'Political ideas', all: () => cards('ideas').map(c => ({ k: c.id, q: c.name + ' in a sentence', a: c.idea, lib: c.id })) },
    { id: 'words', name: 'Words', all: () => A.words.map(w => ({ k: 'word-' + w[0], q: w[0] + ', ' + w[1], a: w[2] })) },
    { id: 'how', name: 'How things work', on: true, all: () => A.walkthroughs.filter(w => H.store.learned.includes(w.id)).flatMap(w => w.cards.map((c, i) => ({ k: 'how-' + w.id + '-' + i, q: c[0], a: c[1] }))) }
  ];
  const isOn = l => data.lists[l.id] ?? !!l.on;
  const own = () => data.own.map(o => ({ k: 'own-' + o.id, q: o.q, a: o.a }));
  const mix = n => { let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; return (Math.imul(x, 0xC2B2AE35) ^ x >>> 16) >>> 0; };
  const order = (list, seed) => { const out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = mix(seed * 97 + i) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  const everything = () => new Map([...own(), ...LISTS.flatMap(l => l.all())].map(p => [p.k, p]));

  // Today's prompts: what is due first, then your own new pairs, then one from each list in turn.
  function pick(skip = [], round = 0) {
    const seed = dayNumber(TODAY) * 31 + round, groups = [own(), ...order(LISTS.filter(isOn), seed).map(l => l.all())], pool = new Map(groups.flat().map(p => [p.k, p]));
    const free = p => !skip.includes(p.k) && !out.includes(p.k), out = [], left = () => SIZE - skip.length - out.length, it = p => data.items[p.k];
    const due = [...pool.values()].filter(p => it(p)?.due <= TODAY && free(p)).sort((a, b) => it(a).due < it(b).due ? -1 : 1);
    out.push(...due.slice(0, Math.max(0, left())).map(p => p.k));
    const fresh = groups.map((g, i) => order(g.filter(p => !it(p) && free(p)), seed + i));
    for (let i = 0, idle = 0; left() > 0 && idle < fresh.length; i++) { const p = fresh[i % fresh.length].pop(); if (p) { out.push(p.k); idle = 0; } else idle++; }
    if (left() > 0) out.push(...[...pool.values()].filter(p => it(p) && free(p)).sort((a, b) => it(a).due < it(b).due ? -1 : 1).slice(0, left()).map(p => p.k));
    return out;
  }
  function today() {
    const known = everything();
    if (data.day?.date !== TODAY) data.day = { date: TODAY, keys: [], done: {}, round: 0 };
    const d = data.day; d.keys = d.keys.filter(k => known.has(k)); if (!d.keys.length) d.keys = pick([], d.round);
    save(); return d.keys.map(k => known.get(k)).filter(Boolean);
  }
  // Keep the lines already marked and choose the rest again.
  function repick() { const d = data.day; if (d?.date === TODAY) { d.keys = d.keys.filter(k => d.done[k]); d.keys.push(...pick(d.keys, d.round)); } drawSheet(); }

  // ---------- The sheet ----------
  function mark(p, ok) {
    const r = data.items[p.k] || { box: 0 };
    r.box = ok ? Math.min(r.box + 1, GAPS.length - 1) : 0; r.due = addDays(TODAY, GAPS[r.box]); data.items[p.k] = r;
    data.day.done[p.k] = ok ? 'hit' : 'miss'; save(); if (p.lib) L?.answer?.(p.lib, ok, ok ? 75 : 30);
    if (data.day.keys.every(k => data.day.done[k])) L?.markDay?.();
  }
  function line(p) {
    const was = data.day.done[p.k], li = h('li', { class: was || null });
    const b = h('button', { type: 'button', class: 'line', 'aria-expanded': String(!!was) }, h('span', { text: p.q }), was ? h('span', { class: 'mark', text: was === 'hit' ? 'Got it' : 'Back tomorrow' }) : h('i', { text: 'Check' }));
    const out = h('div', { class: 'reveal', hidden: !was }, h('p', { text: p.a }));
    if (!was) {
      const say = ok => { mark(p, ok); const next = line(p); li.replaceWith(next); drawDone(); (next.nextElementSibling?.querySelector('.line') || next.querySelector('.line')).focus({ preventScroll: true }); };
      out.append(h('button', { type: 'button', text: 'I had it', onclick: () => say(true) }), h('button', { type: 'button', text: 'Not yet', onclick: () => say(false) }));
    }
    b.onclick = () => { out.hidden = !out.hidden; b.setAttribute('aria-expanded', String(!out.hidden)); };
    li.append(b, out); return li;
  }
  function drawDone() {
    const d = data.day, box = $('#sheet-done'), all = d.keys.length && d.keys.every(k => d.done[k]); box.hidden = !all; if (!all) return;
    const right = d.keys.filter(k => d.done[k] === 'hit').length, miss = d.keys.length - right;
    box.textContent = right + ' of ' + d.keys.length + '. ' + (miss ? (miss === 1 ? 'The one you missed comes' : 'The ' + miss + ' you missed come') + ' back tomorrow.' : 'All of these can rest for a few days.');
    $('#sheet-more').hidden = false;
  }
  function drawSheet() {
    const list = today(), sheet = $('#sheet'), foot = $('#sheet-foot');
    fill(sheet, h('h2', { text: 'Recall sheet' }), h('p', { class: 'small', text: list.length ? 'Say or write the answer, then tap to check.' : 'No lists are switched on. Choose one or two, or add your own.' }),
      list.length ? h('ol', null, list.map(line)) : null, h('p', { class: 'paper-done', id: 'sheet-done', role: 'status', hidden: true }));
    fill(foot, h('button', { type: 'button', class: 'obs-btn', id: 'sheet-more', hidden: true, text: 'Another sheet', onclick: () => { const d = data.day; d.round++; d.done = {}; d.keys = pick([], d.round); drawSheet(); $('#sheet').scrollIntoView({ block: 'nearest' }); } }),
      h('button', { type: 'button', class: 'obs-btn', text: 'Choose lists', onclick: lists }), list.length ? h('button', { type: 'button', class: 'plain', text: 'Print it at A5', onclick: () => print(list) }) : null);
    drawDone();
  }

  // ---------- Lists and your own pairs ----------
  function lists() {
    const d = $('#choose'), q = h('input', { type: 'text', maxlength: 160, 'aria-label': 'Question', placeholder: 'Question', autocomplete: 'off' }), a = h('input', { type: 'text', maxlength: 240, 'aria-label': 'Answer', placeholder: 'Answer', autocomplete: 'off' });
    const mine = h('ul', { class: 'own-list' }), drawMine = () => mine.replaceChildren(...data.own.map(o => h('li', null, h('span', { text: o.q }), h('button', { type: 'button', class: 'plain', text: 'Remove', 'aria-label': 'Remove ' + o.q, onclick: () => { data.own = data.own.filter(x => x !== o); delete data.items['own-' + o.id]; save(); drawMine(); repick(); } }))));
    const form = h('form', { class: 'own' }, q, a, h('button', { type: 'submit', class: 'obs-btn', text: 'Add it' }));
    form.addEventListener('submit', e => { e.preventDefault(); if (!q.value.trim() || !a.value.trim()) { (q.value.trim() ? a : q).focus(); return; } data.own.push({ id: Date.now().toString(36), q: q.value.trim(), a: a.value.trim() }); save(); q.value = a.value = ''; q.focus(); drawMine(); repick(); });
    drawMine(); d.setAttribute('aria-label', 'Your recall lists');
    d.replaceChildren(h('div', { class: 'sheet-head' }, h('h2', { text: 'Your recall lists' }), h('button', { type: 'button', class: 'obs-btn solid', text: 'Done', onclick: () => d.close() })),
      h('section', null, h('h3', { text: 'Ask me about' }), h('div', { class: 'picks' }, LISTS.map(l => { const b = h('button', { type: 'button', class: 'pick', 'aria-pressed': String(isOn(l)), text: l.name }); b.onclick = () => { data.lists[l.id] = !isOn(l); b.setAttribute('aria-pressed', String(isOn(l))); save(); repick(); }; return b; })),
        h('p', { class: 'small', text: 'How things work asks about the cards you have finished on Today.' })),
      h('section', null, h('h3', { text: 'Add your own' }), form, mine));
    if (!d.open) d.showModal();
  }

  // ---------- On paper ----------
  function print(list) {
    document.querySelector('.print-sheet')?.remove();
    const when = new Date(TODAY + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
    document.body.append(h('div', { class: 'print-sheet' }, h('section', null, h('h1', { text: 'Recall sheet' }), h('p', { text: when }), h('ol', null, list.map(p => h('li', { text: p.q })))),
      h('section', null, h('h1', { text: 'Answers' }), h('p', { text: when }), h('ol', null, list.map(p => h('li', null, p.q, h('em', { text: p.a })))))));
    document.body.classList.add('printing'); addEventListener('afterprint', () => { document.body.classList.remove('printing'); document.querySelector('.print-sheet')?.remove(); }, { once: true });
    window.print();
  }

  // ---------- Questions about yesterday's page ----------
  let set = null, at = 0, right = 0;
  function questions() {
    const seen = H.seen[YESTERDAY], n = dayNumber(seen ? YESTERDAY : TODAY), ids = seen ? seen.cards : H.cards.filter(H.cardOn).map(c => c.id);
    const from = order(H.cards.filter(c => c.quiz && ids.includes(c.id)), n);
    return { fallback: !seen, list: from.map(c => c.quiz(n)).filter(q => q && q.a && q.wrong.length > 1).slice(0, 4) };
  }
  function drawQuiz() {
    const box = $('#quiz'), kicker = set.fallback ? 'From today’s page' : 'From yesterday’s page';
    if (data.quiz?.date === TODAY) { box.replaceChildren(h('span', { class: 'obs-kicker', text: kicker }), h('h2', { text: data.quiz.right + ' of ' + data.quiz.total }), h('p', { text: 'That’s it for today. There are new questions tomorrow, if you feel like it.' })); return; }
    if (!set.list.length) { box.hidden = true; return; }
    const q = set.list[at], foot = h('div', { class: 'quiz-foot', role: 'status' }, h('span', { class: 'small', text: (at + 1) + ' of ' + set.list.length }));
    const opts = h('div', { class: 'opts' }, shuffle([q.a, ...q.wrong]).map(o => h('button', { type: 'button', text: o, onclick: e => {
      const ok = o === q.a; if (ok) right++; e.currentTarget.classList.add(ok ? 'right' : 'wrong');
      for (const b of opts.children) { b.disabled = true; if (b.textContent === q.a) b.classList.add('right'); }
      const last = at === set.list.length - 1, next = h('button', { type: 'button', class: 'obs-btn solid', text: last ? 'Finish' : 'Next', onclick: () => { if (last) { data.quiz = { date: TODAY, right, total: set.list.length }; save(); L?.markDay?.(); } else at++; drawQuiz(); $('#quiz').querySelector('.opts button')?.focus({ preventScroll: true }); } });
      foot.replaceChildren(h('span', { class: 'small', text: ok ? 'Yes.' : 'It was “' + q.a + '”.' }), next); next.focus({ preventScroll: true });
    } })));
    fill(box, h('span', { class: 'obs-kicker', text: kicker }), h('h2', { text: q.q }), set.fallback && at === 0 ? h('p', { class: 'small' }, 'No page from yesterday, so these are about today’s. ', h('button', { type: 'button', class: 'plain', text: 'Read it first', onclick: () => H.go('today') })) : null, opts, foot);
  }

  H.openers.remember = (detail, first) => { if (!first) return; set = questions(); drawQuiz(); drawSheet(); };
})();
