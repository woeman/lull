// Daily drip of fun facts on Lull Home (home.html).
// Three facts a day by the device clock: morning, from noon, and from 6 PM.
// Deterministic 25-day cycle: every device sees the same fact for a given date and slot,
// all 75 facts appear before any repeats, and no topic appears twice on the same day.
// Kept facts stay on this device under localStorage key "lull.facts".
(() => {
  'use strict';

  const KEY = 'lull.facts';
  const DATA_URL = 'data/home-facts.json';
  const ENGINE_ART = 'docs/art/home-facts/engine-cut-open.webp';
  const SLOTS = ['morning', 'noon', 'evening'];
  const SLOT_LABELS = { morning: 'Morning', noon: 'Noon', evening: 'Evening' };
  const SEED = 0x4c554c4c; // "LULL"

  // ---------- Deterministic PRNG & 25-day schedule ----------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(items, rng) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // Integer calendar day index independent of local timezone or DST.
  function dayIndexFromISO(isoDate) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!m) return null;
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return Math.floor(dt.getTime() / 86400000);
  }

  function localISO(date) {
    const d = date instanceof Date ? date : new Date();
    return (
      d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0')
    );
  }

  function slotForHour(hour) {
    if (hour < 12) return 0;
    if (hour < 18) return 1;
    return 2;
  }

  // Parse optional ?date=YYYY-MM-DD&time=HH:MM overrides; fall back to device local clock.
  function parseDateTime(search, now = new Date()) {
    const params = new URLSearchParams(search != null ? search : (typeof location !== 'undefined' ? location.search : ''));
    const rawDate = (params.get('date') || '').trim();
    const rawTime = (params.get('time') || '').trim();

    let dateISO = localISO(now);
    let dateOverridden = false;
    if (rawDate && dayIndexFromISO(rawDate) !== null) {
      dateISO = rawDate;
      dateOverridden = true;
    }

    let hour = now.getHours();
    let minute = now.getMinutes();
    let timeOverridden = false;
    const tm = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(rawTime);
    if (tm) {
      hour = Number(tm[1]);
      minute = Number(tm[2]);
      timeOverridden = true;
    }

    return {
      dateISO,
      dayIndex: dayIndexFromISO(dateISO),
      hour,
      minute,
      slot: slotForHour(hour),
      slotKey: SLOTS[slotForHour(hour)],
      overridden: dateOverridden || timeOverridden
    };
  }

  // Group facts into N days of 3 slots so:
  // 1) Every fact appears exactly once in each N-day cycle (75 facts -> 25 days).
  // 2) No topic ever appears twice on the same day (guaranteed when max topic count <= N).
  // 3) Day order and within-day slot order are deterministically mixed.
  function buildSchedule(facts) {
    if (!Array.isArray(facts) || facts.length < 3) return [];
    const usable = facts.length - (facts.length % 3);
    const numDays = usable / 3;
    const rng = mulberry32(SEED);

    const byTopic = new Map();
    for (const f of facts.slice(0, usable)) {
      const t = String(f.topic || 'General');
      if (!byTopic.has(t)) byTopic.set(t, []);
      byTopic.get(t).push(f);
    }

    // Largest topics first, deterministic tie-break by name, facts shuffled within each topic.
    const orderedTopics = [...byTopic.entries()]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

    const flat = [];
    for (const [, list] of orderedTopics) {
      for (const item of seededShuffle(list, rng)) flat.push(item);
    }

    // Column-wise placement across numDays columns guarantees any two items of the same topic
    // land on distinct days whenever max(topicCount) <= numDays (here max 12 <= 25).
    const days = Array.from({ length: numDays }, () => []);
    for (let i = 0; i < usable; i++) {
      days[i % numDays].push(flat[i]);
    }

    // Deterministically permute day order and slot order inside each day.
    return seededShuffle(days, rng).map(trio => seededShuffle(trio, rng));
  }

  function pickForDateTime(schedule, dt) {
    if (!schedule.length || dt.dayIndex == null) return null;
    const n = schedule.length;
    const cycleDay = ((dt.dayIndex % n) + n) % n;
    const trio = schedule[cycleDay];
    const slot = Math.max(0, Math.min(2, dt.slot));
    return {
      cycleDay,
      trio,
      slot,
      fact: trio[slot]
    };
  }

  // ---------- Kept storage (localStorage key "lull.facts") ----------
  function loadKept(validIds) {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.kept) ? raw.kept : []);
      const seen = new Set();
      const clean = [];
      for (const id of list) {
        if (typeof id !== 'string' || seen.has(id)) continue;
        if (validIds && !validIds.has(id)) continue;
        seen.add(id);
        clean.push(id);
      }
      return clean;
    } catch {
      return [];
    }
  }

  function saveKept(ids) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, kept: ids }));
    } catch {}
  }

  // Expose pure helpers for testing and inspection.
  const api = {
    KEY,
    SLOTS,
    SLOT_LABELS,
    dayIndexFromISO,
    localISO,
    slotForHour,
    parseDateTime,
    buildSchedule,
    pickForDateTime,
    loadKept,
    saveKept
  };
  globalThis.lullHomeFacts = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- DOM integration on home.html ----------
  if (typeof document === 'undefined') return;

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const kid of kids.flat()) {
      if (kid != null && kid !== false) node.append(kid.nodeType ? kid : String(kid));
    }
    return node;
  }

  function start() {
    const root = document.getElementById('home-facts');
    if (!root) return;

    fetch(DATA_URL, { cache: 'no-cache' })
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(data => {
        const list = Array.isArray(data) ? data : (Array.isArray(data?.facts) ? data.facts : null);
        if (!list || list.length < 3) throw new Error('Invalid facts payload');
        mount(root, list);
      })
      .catch(() => {
        // Silent fallback: keep #home-facts hidden so the old Fun fact card shows with no gap or error.
        root.hidden = true;
      });
  }

  function mount(root, facts) {
    const schedule = buildSchedule(facts);
    if (!schedule.length) return;

    const byId = new Map(facts.map(f => [f.id, f]));
    const validIds = new Set(byId.keys());
    let kept = loadKept(validIds);
    let dt = parseDateTime();
    let pick = pickForDateTime(schedule, dt);
    if (!pick) return;

    let activeSlot = pick.slot;
    let whyOpen = false;
    let keptOpen = false;
    let openKeptId = null;

    // Tell almanac-today.js to hide the old "Fun fact" card now that the daily fact is ready.
    const H = globalThis.lullHome;
    if (H) {
      H.factsOn = true;
      if (typeof H.drawCards === 'function' && document.getElementById('card-fact')) {
        H.drawCards();
      }
    }

    const announce = el('p', { class: 'hf-sr', 'aria-live': 'polite' });

    function setAnnounce(msg) {
      announce.textContent = '';
      if (!msg) return;
      requestAnimationFrame(() => { announce.textContent = msg; });
    }

    function isKept(id) {
      return kept.includes(id);
    }

    function toggleKeep(id, focusBack) {
      if (isKept(id)) {
        kept = kept.filter(x => x !== id);
        if (openKeptId === id) openKeptId = null;
        if (!kept.length) keptOpen = false;
        saveKept(kept);
        setAnnounce('Removed from kept facts.');
      } else {
        kept = [id, ...kept];
        saveKept(kept);
        setAnnounce('Saved to kept facts.');
      }
      render({ animate: false, focusTarget: focusBack || '.hf-keep' });
    }

    function buildWhyContent(fact, idPrefix, { includeArt = true } = {}) {
      const bodyParts = [
        el('p', { class: 'hf-why-text', text: fact.why })
      ];

      if (fact.link && fact.linkWords) {
        bodyParts.push(
          el('div', { class: 'hf-go-row' },
            el('a', { class: 'hf-link', href: fact.link, text: fact.linkWords })
          )
        );
      }

      if (fact.sourceTitle && fact.sourceLink) {
        bodyParts.push(
          el('p', { class: 'hf-source' },
            'Source: ',
            el('a', { href: fact.sourceLink, target: '_blank', rel: 'noopener', text: fact.sourceTitle })
          )
        );
      }

      let fig = null;
      if (includeArt && fact.art === 'engine') {
        const img = el('img', {
          src: ENGINE_ART,
          alt: 'Cutaway diagram of a four-cylinder petrol engine showing pistons, valves, spark leads, crankshaft and flywheel.',
          width: 732,
          height: 546,
          loading: 'lazy',
          decoding: 'async'
        });
        fig = el('figure', { class: 'hf-art' }, img);
        img.addEventListener('error', () => fig.remove());
      }

      return el(
        'div',
        { class: 'hf-why' + (fig ? ' has-art' : ''), id: idPrefix },
        fig,
        el('div', { class: 'hf-why-body' }, bodyParts)
      );
    }

    function render({ animate = false, focusTarget = null } = {}) {
      const fact = pick.trio[activeSlot];
      const availableCount = pick.slot + 1;
      const saved = isKept(fact.id);

      // Top metadata row: slot switcher (earlier facts today one tap away) + topic.
      const metaLeft = availableCount > 1
        ? el('div', { class: 'hf-slots', role: 'group', 'aria-label': 'Today’s facts' },
            SLOTS.slice(0, availableCount).map((key, idx) =>
              el('button', {
                type: 'button',
                class: 'hf-slot',
                'data-slot': key,
                'aria-pressed': String(idx === activeSlot),
                onclick: () => {
                  if (idx === activeSlot) return;
                  activeSlot = idx;
                  whyOpen = false;
                  render({ animate: true, focusTarget: '.hf-slot[data-slot="' + key + '"]' });
                  setAnnounce(SLOT_LABELS[key] + ' fact: ' + pick.trio[idx].hook);
                },
                text: SLOT_LABELS[key]
              })
            )
          )
        : el('span', { class: 'hf-slot-single', text: SLOT_LABELS[SLOTS[activeSlot]] });

      const topRow = el('div', { class: 'hf-meta' },
        metaLeft,
        el('span', { class: 'hf-topic', text: fact.topic })
      );

      // Main serif fact button: tapping the fact opens the why in place.
      const hookBtn = el('button', {
        type: 'button',
        class: 'hf-hook-btn',
        'aria-expanded': String(whyOpen),
        'aria-controls': 'hf-why-panel',
        onclick: () => {
          whyOpen = !whyOpen;
          render({ animate: false, focusTarget: '.hf-hook-btn' });
        }
      },
        el('span', { class: 'hf-hook', text: fact.hook }),
        el('span', { class: 'hf-cue', 'aria-hidden': 'true', text: whyOpen ? 'Hide why' : 'Why?' })
      );

      const whyPanel = whyOpen ? buildWhyContent(fact, 'hf-why-panel') : null;

      // Footer actions: Keep button + Kept list toggle (when anything is kept).
      const keepBtn = el('button', {
        type: 'button',
        class: 'hf-keep',
        'aria-pressed': String(saved),
        onclick: () => toggleKeep(fact.id),
        text: saved ? 'Kept' : 'Keep'
      });

      const keptToggle = kept.length
        ? el('button', {
            type: 'button',
            class: 'hf-kept-btn',
            'aria-expanded': String(keptOpen),
            'aria-controls': 'hf-kept-panel',
            onclick: () => {
              keptOpen = !keptOpen;
              render({ animate: false, focusTarget: '.hf-kept-btn' });
            },
            text: keptOpen ? 'Close kept (' + kept.length + ')' : 'Kept (' + kept.length + ')'
          })
        : null;

      const actions = el('div', { class: 'hf-actions' }, keepBtn, keptToggle);

      // Kept facts list panel (in place).
      let keptPanel = null;
      if (keptOpen && kept.length) {
        const items = kept.map(id => {
          const item = byId.get(id);
          if (!item) return null;
          const expanded = openKeptId === id;
          return el('li', { class: 'hf-kept-item' + (expanded ? ' is-open' : '') },
            el('div', { class: 'hf-kept-row' },
              el('button', {
                type: 'button',
                class: 'hf-kept-hook',
                'aria-expanded': String(expanded),
                'aria-controls': 'hf-kept-why-' + item.id,
                onclick: () => {
                  openKeptId = expanded ? null : item.id;
                  render({ animate: false, focusTarget: '.hf-kept-hook[aria-controls="hf-kept-why-' + item.id + '"]' });
                }
              },
                el('span', { class: 'hf-kept-topic', text: item.topic }),
                el('span', { class: 'hf-kept-line', text: item.hook })
              ),
              el('button', {
                type: 'button',
                class: 'hf-kept-remove',
                'aria-label': 'Remove kept fact: ' + item.hook,
                onclick: () => toggleKeep(item.id, kept.length > 1 ? '.hf-kept-btn' : '.hf-keep'),
                text: 'Remove'
              })
            ),
            expanded ? buildWhyContent(item, 'hf-kept-why-' + item.id, { includeArt: false }) : null
          );
        }).filter(Boolean);

        keptPanel = el('div', { class: 'hf-kept-panel', id: 'hf-kept-panel' },
          el('div', { class: 'hf-kept-head' },
            el('h3', { text: 'Kept facts' }),
            el('span', { class: 'hf-kept-note', text: 'Saved on this device' })
          ),
          el('ul', { class: 'hf-kept-list' }, items)
        );
      }

      const stage = el('div', { class: 'hf-stage' + (animate ? ' is-entering' : '') },
        hookBtn,
        whyPanel
      );

      root.dataset.slot = SLOTS[activeSlot];
      root.dataset.factId = fact.id;
      root.replaceChildren(...[topRow, stage, actions, keptPanel, announce].filter(Boolean));
      root.hidden = false;

      if (focusTarget) {
        const target = root.querySelector(focusTarget);
        if (target) target.focus({ preventScroll: true });
      }
    }

    render({ animate: false });

    // Live clock check so a new fact arrives softly at noon and 6 PM without reloading.
    if (!dt.overridden) {
      const checkClock = () => {
        const nextDt = parseDateTime();
        if (nextDt.dateISO === dt.dateISO && nextDt.slot === dt.slot) return;
        const wasOnLatest = activeSlot === pick.slot;
        dt = nextDt;
        pick = pickForDateTime(schedule, dt);
        if (!pick) return;
        if (wasOnLatest || nextDt.slot < activeSlot) {
          activeSlot = pick.slot;
          whyOpen = false;
        }
        render({ animate: true });
        setAnnounce(SLOT_LABELS[SLOTS[activeSlot]] + ' fact: ' + pick.trio[activeSlot].hook);
      };
      setInterval(checkClock, 30000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkClock();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
