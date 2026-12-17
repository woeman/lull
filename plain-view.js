// Plain view: the same stations and content with no ship, room artwork, story
// investigations or themed wording. The choice is set before the page paints by
// the small script in index.html's <head> (?view=plain, ?view=illustrated, or
// the saved lull.view), which puts data-view="plain" on <html>. Styles live in
// plain-view.css; research-deck.js reads lullPlainView to skip the room motion
// and the investigations.
(() => {
  const root = document.documentElement;
  const plain = root.dataset.view === 'plain';

  // Themed wording and its plain replacement. Applied to text and to the
  // aria-label, title, placeholder and alt attributes.
  const words = [
    [/LULL · Quen Research Vessel/g, 'LULL · Learning stations'],
    [/The Quen Research Vessel/g, 'Learning stations'],
    [/Quen [Rr]esearch [Vv]essel/g, 'LULL'],
    [/Anatomy hologram/g, 'Anatomy model'],
    [/Anatomy projector/g, 'Anatomy'],
    [/Anatomy cabinet/g, 'Anatomy'],
    [/Projection layers/g, 'Layers'],
    [/Projection settings/g, 'View settings'],
    [/Atomic projection/g, 'Atom'],
    [/Nuclear projection/g, 'Nucleus'],
    [/^Hologram$/, 'See-through'],
    [/Realistic specimen/g, 'Realistic'],
    [/Terrestrial survey/g, 'World atlas'],
    [/Terran flag register/g, 'Flags of the world'],
    [/Terran register/g, 'flags'],
    [/Terran flags/g, 'Flags'],
    [/Terran atlas/g, 'Atlas'],
    [/ · flag register/g, ' · flag'],
    [/Instrument rack/g, 'Physics labs']
  ];
  const attributes = ['aria-label', 'title', 'placeholder', 'alt'];
  const plainWords = text => {
    let out = text;
    for (const [from, to] of words) out = out.replace(from, to);
    return out;
  };
  const fixNode = node => {
    if (node.nodeType === 3) {
      const next = plainWords(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1 || node.nodeName === 'SCRIPT' || node.nodeName === 'STYLE') return;
    fixAttributes(node);
    for (const child of node.childNodes) fixNode(child);
  };
  const fixAttributes = element => {
    for (const name of attributes) {
      const value = element.getAttribute(name);
      if (value) { const next = plainWords(value); if (next !== value) element.setAttribute(name, next); }
    }
  };

  // The switch between the two views. It reloads the page so each view starts clean.
  function choose(view) {
    try { localStorage.setItem('lull.view', view); } catch {}
    // Drop any ?view= and reload. location.replace() to the same address with a
    // #station hash only scrolls, so it would not change the view.
    const url = new URL(location.href);
    url.searchParams.delete('view');
    try { history.replaceState(history.state, '', url); } catch {}
    location.reload();
  }
  function installSwitch() {
    const header = document.querySelector('header');
    if (!header) return;
    const actions = document.createElement('div');
    actions.className = 'header-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'view-switch';
    button.setAttribute('aria-pressed', String(plain));
    button.title = plain ? 'Show the illustrated view' : 'Show a plain view with no artwork';
    button.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="3.5" width="15" height="13" rx="1.5"/><path d="M2.5 7.5h15M7 7.5v9"/></svg><span>' + (plain ? 'Illustrated view' : 'Plain view') + '</span>';
    button.onclick = () => choose(plain ? 'illustrated' : 'plain');
    actions.append(button);
    // Today, the daily check-in page, sits first in both views.
    const today = document.createElement('a');
    today.className = 'today-port';
    today.href = 'today.html';
    today.title = "Today's thread, three lenses, words and your daily list";
    today.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="3.2"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/></svg><span>Today</span>';
    actions.prepend(today);
    // Learn: step-by-step lessons and quizzes for every station.
    const learn = document.createElement('a');
    learn.className = 'learn-port';
    learn.href = 'learn.html';
    learn.title = 'Step-by-step lessons and quizzes for every subject';
    learn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 5.5 10 2.5l7.5 3-7.5 3Z"/><path d="M5.5 7v4.5c1.2 1.3 2.7 2 4.5 2s3.3-.7 4.5-2V7M17.5 5.5v5"/></svg><span>Learn</span>';
    actions.prepend(learn);
    if (plain) {
      const journal = header.querySelector('.field-journal-port');
      if (journal) actions.prepend(journal);
    } else {
      const shelf = header.querySelector('.shelf-port');
      if (shelf) actions.append(shelf);
    }
    header.append(actions);
    installLearnStrip();
  }

  // Under the station bar: a link to this station's lessons, and on phones the
  // chosen station is kept in view in the sideways-scrolling bar.
  const subjectNames = { anatomy: 'Anatomy', biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics', geography: 'Geography', geology: 'Geology', astronomy: 'Astronomy', mathematics: 'Mathematics', philosophy: 'Philosophy', history: 'History', economics: 'Economics', politics: 'Politics', wonders: 'Wonders of the World', art: 'Art & Architecture', music: 'Music', literature: 'Literature & Poetry', mythology: 'Mythology & Religion', film: 'Film' };
  function installLearnStrip() {
    const head = document.querySelector('.console-head'), tabs = head?.querySelector('.tabs');
    if (!head || !tabs) return;
    const strip = document.createElement('a');
    strip.className = 'learn-strip';
    head.after(strip);
    const update = () => {
      const tab = tabs.querySelector('[role=tab][aria-selected=true]');
      const mode = tab?.dataset.mode;
      if (!mode || !subjectNames[mode]) { strip.hidden = true; return; }
      strip.hidden = false;
      strip.href = 'learn.html#subject/' + mode;
      strip.innerHTML = '<span><b>New to ' + subjectNames[mode] + '?</b> Learn it step by step, then check yourself.</span><span class="learn-go">Start lessons →</span>';
      if (matchMedia('(max-width:640px)').matches) {
        const t = tab.getBoundingClientRect(), b = tabs.getBoundingClientRect();
        if (t.left < b.left || t.right > b.right) tabs.scrollBy({ left: t.left - b.left - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    new MutationObserver(update).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    update();
  }

  if (plain) {
    fixNode(document.body || root);
    new MutationObserver(records => {
      for (const r of records) {
        if (r.type === 'characterData') fixNode(r.target);
        else if (r.type === 'attributes') fixAttributes(r.target);
        else for (const n of r.addedNodes) fixNode(n);
      }
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', installSwitch, { once: true });
  else installSwitch();
  globalThis.lullView = { plain, choose, plainWords };
})();
