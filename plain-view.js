// The station page's bar: puts the Notebook button in the header and adds the
// "Start lessons" link under the station tabs. Styles live in plain-view.css.
(() => {
  function install() {
    const header = document.querySelector('header'), notebook = header?.querySelector('.field-journal-port');
    if (notebook) {
      const actions = document.createElement('div');
      actions.className = 'header-actions';
      actions.append(notebook);
      header.append(actions);
    }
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

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
