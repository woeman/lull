/* Daily Coach module: goals, a "do this next" nudge, daily ticks for all of Will's apps,
   and a quick food and activity log. Self-contained: it renders into one element and keeps
   its own localStorage keys ("daily-coach-v1", "daily-coach-snap").

   Use:
     <link rel="stylesheet" href="coach.css">
     <script src="foods.js"></script>
     <script src="coach.js"></script>
     const coach = DailyCoach.mount(document.getElementById("coach"), { items: [...] });

   Options (all optional):
     site    base address of the apps (default https://woeman.github.io)
     tabs    false hides the module's own Today/Food/Move/Goals switcher (default true)
     tab     first tab to show: "today" | "food" | "move" | "goals"
     items   extra checklist items from the host page, e.g. a daily reflection:
             { id, name, goal, best, days, open(), done() }  (open/done are functions; done() → true ticks it)
     onChange(summary)  called after every change with { done, total, next, kcal, protein, steps }
   Returns { show(tab), tick(id, on=true), refresh(), summary() }. */
(() => {
"use strict";

const KEY = "daily-coach-v1";
const SNAP = "daily-coach-snap";
const VERSION = "0.2.0";

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dstr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split("-").map(Number); return dstr(new Date(y, m - 1, d + n)); };
const weekday = s => { const [y, m, d] = s.split("-").map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; }; // 0 = Monday
const nowMins = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const uid = () => Math.random().toString(36).slice(2, 9);
const num = v => { const n = parseFloat(String(v).replace(/[^\d.]/g, "")); return isFinite(n) ? n : 0; };
const fmt = n => Math.round(n).toLocaleString("en-AU");
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const ALL = [0, 1, 2, 3, 4, 5, 6];
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); } catch (e) {} return out; }
};
const readJSON = k => { try { return JSON.parse(LS.get(k)); } catch (e) { return null; } };

/* ---------- the app catalogue ----------
   days: 0 = Monday. Daily apps run every day; the rest rotate a few times a week so every app
   gets a turn without the list getting long. Will can change any of it on the Goals tab. */
function catalogue(site) {
  const a = (id, name, path, goal, best, days, prefixes, type = "prefix", on = true) =>
    ({ id, name, url: path === null ? "" : site + path, goal, best, days, on, detect: { type, prefixes } });
  return [
    { ...a("food", "Log your food", null, "health", "any", ALL, [], "food"), builtin: "food" },
    { ...a("move", "Move", null, "health", "any", ALL, [], "move"), builtin: "move" },
    // every day
    a("margin", "Margin", "/margin/", "study", "morning", ALL, ["study-xp-v1", "margin-v1"], "margin"),
    a("cedent", "Cedent (today's paper)", "/oddly-enough/#news", "reading", "morning", ALL, ["cedent"]),
    a("cthulhoo", "Cthulhoo", "/Cthulhoo/", "fun", "any", ALL, ["cthulhoo"]),
    a("cadence", "Cadence", "/cadence/", "music", "evening", ALL, ["cadence."], "cadence"),
    // most days
    a("lull", "A LULL station", "/lull/", "study", "afternoon", [0, 2, 4, 6], ["lull.field", "lull.specimen"]),
    // rotation, about three a day
    a("uplink", "Uplink", "/oddly-enough/#uplink", "fun", "evening", [0, 3], ["oddly-uplink"]),
    a("nhuum", "Nhuum", "/nhuum/", "fun", "evening", [0], ["nhuum"]),
    a("glowstead", "Glowstead", "/glowstead/", "study", "any", [0, 3], ["glowstead"]),
    a("murmur", "Murmur", "/murmur/", "music", "evening", [1, 4], ["murmur"]),
    a("commonwealth", "Commonwealth", "/Commonwealth/", "study", "afternoon", [1], ["commonwealth"]),
    a("prudence", "Prudence", "/dismal-archive/", "reading", "evening", [1], ["prudence"]),
    a("comics", "The Funny Pages", "/oddly-enough/#comics", "reading", "evening", [2, 6], ["oddly-v4", "oddly-doomer", "oddly-yohaku", "doomer"]),
    a("mise", "Mise", "/mise/", "study", "evening", [2], ["mise", "margin-sam"]),
    a("mahjong", "Mahjong with Confucius", "/mahjong-with-confucius/", "fun", "evening", [2], ["mahjong"]),
    a("ozbot", "OzBot", "/ozbot/", "study", "afternoon", [3], ["ozbot"]),
    a("agora", "Agora", "/Agora/", "fun", "evening", [4], ["agora"]),
    a("touchline", "Touchline", "/touchline/", "fun", "evening", [4], ["touchline"]),
    a("vassalia", "Vassalia", "/Anatolia/", "fun", "evening", [5], ["anatolia81", "vassalia"]),
    a("bullwaddy", "Bullwaddy Station", "/nt-station/", "fun", "afternoon", [5], ["bullwaddy"]),
    a("gullane", "Gullane Links", "/gullane-links/", "fun", "afternoon", [5], ["gullane"]),
    a("dismal", "The Dismal Studio", "/dismal-studio/", "reading", "evening", [6], ["dismal"]),
    a("kurrajong", "Kurrajong Downs", "/kurrajong-downs/", "study", "afternoon", [6], ["kurrajong"]),
    // off until there's a live page or Will turns them on
    a("mountainside", "Mountainside", "/Mountainside/", "fun", "evening", [6], ["hsj-", "harbourline"], "prefix", false),
    a("mothership", "Mothership", "/mothership/", "study", "evening", [3], ["mothership"], "prefix", false)
  ];
}
const GOALS = () => [
  { id: "study", name: "Study", weight: 3 },
  { id: "health", name: "Health", weight: 3 },
  { id: "reading", name: "Reading and reflection", weight: 2 },
  { id: "music", name: "Music", weight: 2 },
  { id: "fun", name: "Play", weight: 1 }
];

/* ---------- markup ---------- */
const TEMPLATE = `
<div class="dc-head">
  <div><div class="dc-date" data-r="date"></div><div class="dc-sub" data-r="summary"></div></div>
  <div class="dc-ring" data-r="ring" aria-hidden="true"></div>
</div>
<nav class="dc-tabs" data-r="tabs">
  <button data-tab="today" class="dc-on">Today</button><button data-tab="food">Food</button><button data-tab="move">Move</button><button data-tab="goals">Goals</button>
</nav>
<section class="dc-view" data-v="today">
  <div class="dc-next" data-r="next"></div>
  <div class="dc-week" data-r="week"></div>
  <ul class="dc-list" data-r="list"></ul>
  <div class="dc-body" data-r="bodyRow"></div>
</section>
<section class="dc-view" data-v="food" hidden>
  <div class="dc-totals" data-r="foodTotals"></div>
  <div class="dc-search"><input data-r="foodQ" type="search" placeholder="Add food… (try “eggs” or “flat white”)" autocomplete="off" enterkeyhint="search"></div>
  <div class="dc-results" data-r="foodResults"></div>
  <div data-r="foodQuick"></div>
  <details class="dc-quickadd">
    <summary>Something else? Add your own</summary>
    <form data-r="customFood" class="dc-form">
      <label class="dc-wide">Name<input name="fname" required placeholder="e.g. Mum's lasagne"></label>
      <label>kcal<input name="kcal" inputmode="numeric" required></label>
      <label>Protein g<input name="p" inputmode="decimal"></label>
      <label>Carbs g<input name="c" inputmode="decimal"></label>
      <label>Fat g<input name="f" inputmode="decimal"></label>
      <label class="dc-wide dc-check"><input type="checkbox" name="keep" checked> Keep it in my foods</label>
      <button class="dc-btn dc-primary dc-wide">Add</button>
    </form>
  </details>
  <h3 class="dc-h">Today</h3>
  <div data-r="foodLog"></div>
  <button class="dc-btn dc-ghost" data-r="copyYesterday">Copy yesterday's food</button>
  <p class="dc-fine">Values are rough averages for a typical serve. Close enough is good enough.</p>
</section>
<section class="dc-view" data-v="move" hidden>
  <div class="dc-steps">
    <div class="dc-kicker">Steps today</div>
    <input data-r="steps" class="dc-steps-input" inputmode="numeric" placeholder="0" aria-label="Steps today">
    <div class="dc-steps-quick"><button class="dc-chip" data-steps="500">+500</button><button class="dc-chip" data-steps="1000">+1,000</button><button class="dc-chip" data-steps="2000">+2,000</button></div>
    <div class="dc-bars" data-r="stepBars"></div>
    <p class="dc-fine">Type in what your phone's health app shows. A web page can't read it for you.</p>
  </div>
  <h3 class="dc-h">What did you do?</h3>
  <div class="dc-chips" data-r="actType"></div>
  <div class="dc-chips" data-r="actMins"></div>
  <div class="dc-chips" data-r="actEffort"></div>
  <button class="dc-btn dc-primary" data-r="addAct">Log it</button>
  <div data-r="actLog"></div>
  <div class="dc-totals dc-gap" data-r="actWeek"></div>
</section>
<section class="dc-view" data-v="goals" hidden>
  <h3 class="dc-h">What matters most</h3>
  <p class="dc-fine">The next-app card picks by how much an app's goal matters, how long since you last did it, and the time of day.</p>
  <div data-r="goalList"></div>
  <button class="dc-btn dc-ghost" data-r="addGoal">Add a goal</button>
  <h3 class="dc-h">Apps</h3>
  <p class="dc-fine">Daily apps show every day. The rest take turns through the week, so every app gets a go without a long list.</p>
  <div data-r="appList"></div>
  <button class="dc-btn dc-ghost" data-r="addApp">Add an app</button>
  <h3 class="dc-h">Body targets</h3>
  <form data-r="targets" class="dc-form">
    <label>Calories<input name="kcal" inputmode="numeric"></label>
    <label>Protein g<input name="protein" inputmode="numeric"></label>
    <label>Steps<input name="steps" inputmode="numeric"></label>
    <label>Active min / week<input name="activeWeek" inputmode="numeric"></label>
  </form>
  <h3 class="dc-h">Your data</h3>
  <p class="dc-fine">Everything stays in this browser on this device. Nothing is sent anywhere. Save a backup now and then.</p>
  <div class="dc-row-btns">
    <button class="dc-btn dc-ghost" data-r="exportBtn">Save a backup</button>
    <label class="dc-btn dc-ghost">Load a backup<input type="file" data-r="importFile" accept="application/json" hidden></label>
  </div>
  <details class="dc-more">
    <summary>How the automatic ticks work</summary>
    <p>Margin and Cadence record the days you use them, so they tick themselves. For the other apps, this page notices when an app's saved progress changes while you're away, and ticks it with a small dot. Open this page first each day so it has something to compare with.</p>
    <p>It only works in the same browser on the same device as your apps. On an iPhone, an app added to the home screen keeps its own separate storage, so use it in Safari for the automatic ticks.</p>
  </details>
  <button class="dc-btn dc-danger" data-r="resetBtn">Clear everything</button>
</section>
<div class="dc-toast" data-r="toast" role="status" aria-live="polite"></div>
<dialog class="dc-sheet" data-r="sheet"><form method="dialog" data-r="sheetForm"></form></dialog>`;

/* ---------- mount ---------- */
function mount(root, opts = {}) {
  if (!root) throw new Error("DailyCoach.mount needs an element");
  const site = (opts.site || "https://woeman.github.io").replace(/\/$/, "");
  const hostItems = (opts.items || []).map(it => ({ goal: "reading", best: "any", days: ALL.slice(), on: true, ...it, host: true, detect: { type: "host" } }));
  root.classList.add("dc");
  root.innerHTML = TEMPLATE;
  const R = n => root.querySelector(`[data-r="${n}"]`);
  const RR = s => [...root.querySelectorAll(s)];
  if (opts.tabs === false) R("tabs").hidden = true;

  /* ---------- state ---------- */
  let S;
  function load() {
    S = readJSON(KEY);
    if (!S || S.v !== 1) S = { v: 1, goals: GOALS(), apps: catalogue(site), targets: {}, myFoods: [], favs: [], days: {}, seenApps: [] };
    S.targets = Object.assign({ kcal: 2200, protein: 140, steps: 8000, activeWeek: 150 }, S.targets || {});
    S.goals ||= GOALS(); S.apps ||= catalogue(site); S.myFoods ||= []; S.favs ||= []; S.days ||= {};
    // add catalogue apps and goals that came out after this save was made
    S.seenApps ||= S.apps.map(a => a.id);
    for (const a of catalogue(site)) if (!S.seenApps.includes(a.id)) { if (!S.apps.some(x => x.id === a.id)) S.apps.push(a); S.seenApps.push(a.id); }
    for (const g of GOALS()) if (!S.goals.some(x => x.id === g.id) && S.apps.some(a => a.goal === g.id)) S.goals.push(g);
    // host items keep their callbacks; their on/off, goal, time and days are saved
    S.hostCfg ||= {};
    for (const h of hostItems) Object.assign(h, S.hostCfg[h.id] || {});
  }
  function save() {
    const keys = Object.keys(S.days).sort();
    while (keys.length > 120) delete S.days[keys.shift()];
    for (const h of hostItems) S.hostCfg[h.id] = { on: h.on, goal: h.goal, best: h.best, days: h.days };
    if (!LS.set(KEY, JSON.stringify(S))) toast("Couldn't save. Storage may be full.");
    if (opts.onChange) try { opts.onChange(summary()); } catch (e) {}
  }
  function day(t = today()) {
    const d = S.days[t] ||= { ticks: {}, skip: {}, steps: 0, acts: [], food: [] };
    d.ticks ||= {}; d.skip ||= {}; d.acts ||= []; d.food ||= []; d.steps ||= 0;
    return d;
  }
  const peek = t => S.days[t] || null;
  const everything = () => hostItems.concat(S.apps);
  const goalOf = id => S.goals.find(g => g.id === id) || { name: "Other", weight: 1 };
  const scheduled = (a, t = today()) => a.on && (a.days || []).includes(weekday(t));
  const todays = () => everything().filter(a => scheduled(a));
  const isDone = (a, t = today()) => { const d = peek(t); if (!d) return false; const v = d.ticks[a.id]; return v === "m" || v === "a"; };
  const isSkipped = (a, t = today()) => !!(peek(t) && peek(t).skip[a.id]);

  /* ---------- spotting use of other apps ---------- */
  function fingerprint(prefixes) {
    let h = 2166136261, n = 0;
    const keys = LS.keys().filter(k => k && !k.startsWith("daily-coach") && prefixes.some(p => k.startsWith(p))).sort();
    for (const k of keys) { const s = k + "\u0000" + (LS.get(k) || ""); n += s.length; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } }
    return keys.length ? (h >>> 0).toString(36) + ":" + n : "";
  }
  const marginToday = () => { const o = readJSON("study-xp-v1"); return !!(o && o.streak && o.streak.last === today()); };
  const cadenceToday = () => { const o = readJSON("cadence.stats"); return !!(o && Array.isArray(o.days) && o.days.includes(new Date().toDateString())); };
  const mondayOf = t => addDays(t, -weekday(t));

  function detect() {
    const t = today(), d = day(t), snap = readJSON(SNAP) || {}, fresh = {};
    let changed = false;
    for (const a of everything()) {
      const tp = a.detect?.type;
      if (tp === "host") { if (scheduled(a, t) && !d.ticks[a.id] && typeof a.done === "function") { try { if (a.done()) { d.ticks[a.id] = "a"; changed = true; } } catch (e) {} } continue; }
      if (!tp || tp === "food" || tp === "move") continue;
      const fp = fingerprint(a.detect.prefixes || []);
      fresh[a.id] = fp;
      if (!scheduled(a, t) || d.ticks[a.id]) continue; // already ticked, or you unticked it
      let used = (tp === "margin" && marginToday()) || (tp === "cadence" && cadenceToday());
      if (!used && snap.date === t && snap.fp && a.id in snap.fp && snap.fp[a.id] !== fp) used = true;
      if (used) { d.ticks[a.id] = "a"; changed = true; }
    }
    if (!d.ticks.food && d.food.length >= 3 && new Set(d.food.map(f => mealName(f.m))).size >= 2) { d.ticks.food = "a"; changed = true; }
    if (!d.ticks.move && (d.steps >= S.targets.steps || d.acts.reduce((s, x) => s + x.mins, 0) >= 20)) { d.ticks.move = "a"; changed = true; }
    LS.set(SNAP, JSON.stringify({ date: t, fp: fresh }));
    if (changed) save();
  }

  function appNote(a) {
    if (a.detect?.type === "margin") {
      const o = readJSON("study-xp-v1"); if (!o || !o.n) return "";
      if (o.wk && o.wk.key === mondayOf(today()) && o.wk.b) {
        const q = Math.max(0, o.n.q - o.wk.b.q), fc = Math.max(0, o.n.fc - o.wk.b.fc), tl = Math.max(0, (o.n.tldr || 0) - (o.wk.b.tldr || 0));
        return o.wk.done ? "Weekly target met" : `This week ${Math.min(q, 25)}/25 questions, ${Math.min(fc, 40)}/40 cards, ${Math.min(tl, 1)}/1 deck`;
      }
      return o.streak && o.streak.cur > 1 && o.streak.last >= addDays(today(), -1) ? `${o.streak.cur}-day study streak` : "";
    }
    if (a.detect?.type === "cadence") {
      const o = readJSON("cadence.stats"); if (!o || !o.days) return "";
      const y = new Date(Date.now() - 864e5).toDateString();
      return o.streak > 1 && (o.days.includes(new Date().toDateString()) || o.days.includes(y)) ? `${o.streak}-day playing streak` : "";
    }
    if (a.builtin === "food") { const d = peek(today()); return d && d.food.length ? `${fmt(d.food.reduce((s, f) => s + f.kcal * f.q, 0))} of ${fmt(S.targets.kcal)} kcal` : mealName(nowMins()) + " next"; }
    if (a.builtin === "move") { const d = peek(today()); const st = d ? d.steps : 0, mins = d ? d.acts.reduce((s, x) => s + x.mins, 0) : 0; return `${fmt(st)} steps${mins ? ` · ${mins} min active` : ""}`; }
    return a.note || "";
  }

  /* ---------- what's next ---------- */
  const period = (m = nowMins()) => m < 720 ? "morning" : m < 1020 ? "afternoon" : "evening";
  function daysSince(a) { for (let i = 1; i <= 14; i++) if (isDone(a, addDays(today(), -i))) return i; return 14; }
  function score(a) {
    const p = period(), fit = a.best === p ? 1 : a.best === "any" ? 0.5 : 0;
    let s = (goalOf(a.goal).weight || 1) * 10 + fit * 6 + Math.min(daysSince(a), 7) * 2;
    if (a.builtin === "food") { const d = peek(today()), meal = mealName(nowMins()); s += (!d || !d.food.some(f => mealName(f.m) === meal)) ? 4 : -8; }
    if (a.builtin === "move" && p === "morning") s -= 4;
    if (a.days && a.days.length < 7) s += 3; // a rotation app only gets today
    return s;
  }
  function reason(a) {
    const g = goalOf(a.goal), ds = daysSince(a), p = period(), bits = [];
    bits.push(g.weight >= 3 ? `${g.name} matters most to you` : g.name);
    if (a.best === p) bits.push(`good for the ${p}`);
    if (!a.builtin && a.days && a.days.length < 7) bits.push("its turn today");
    else if (!a.builtin && ds >= 2 && ds < 14) bits.push(`${ds} days since last time`);
    return bits.join(" · ");
  }
  const pickNext = () => todays().filter(a => !isDone(a) && !isSkipped(a)).sort((x, y) => score(y) - score(x))[0] || null;

  function mealName(m) { return m < 660 ? "Breakfast" : m < 900 ? "Lunch" : m < 1050 ? "Afternoon" : "Dinner"; }
  const MEALS = ["Breakfast", "Lunch", "Afternoon", "Dinner"];

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, undo) {
    const el = R("toast");
    el.innerHTML = esc(msg) + (undo ? ` <button class="dc-link" data-undo>Undo</button>` : "");
    el.classList.add("dc-on");
    if (undo) el.querySelector("[data-undo]").onclick = () => { undo(); el.classList.remove("dc-on"); };
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("dc-on"), undo ? 5000 : 2200);
  }

  /* ---------- tabs ---------- */
  let tab = ["today", "food", "move", "goals"].includes(opts.tab) ? opts.tab : "today";
  function show(name) {
    tab = name;
    RR(".dc-view").forEach(v => v.hidden = v.dataset.v !== name);
    RR(".dc-tabs button").forEach(b => b.classList.toggle("dc-on", b.dataset.tab === name));
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
    render();
  }
  R("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.tab); });
  function openApp(a) {
    if (a.builtin === "food") return show("food");
    if (a.builtin === "move") return show("move");
    if (typeof a.open === "function") return a.open();
    if (a.url) window.open(a.url, "_blank", "noopener");
  }

  /* ---------- TODAY ---------- */
  function dayComplete(t) { const l = everything().filter(a => scheduled(a, t) && !isSkipped(a, t)); return l.length > 0 && l.every(a => isDone(a, t)); }
  function streak() { let n = dayComplete(today()) ? 1 : 0; for (let i = 1; i < 120; i++) { if (dayComplete(addDays(today(), -i))) n++; else break; } return n; }
  function renderHeader() {
    R("date").textContent = new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });
    const l = todays(), done = l.filter(a => isDone(a)).length, live = l.filter(a => !isSkipped(a)).length || 1, st = streak();
    R("ring").style.setProperty("--dc-p", Math.min(1, done / live));
    R("ring").textContent = `${done}/${live}`;
    R("summary").textContent = done >= live ? "All done for today" : `${live - done} to go` + (st > 1 ? ` · ${st}-day streak` : "");
  }
  function renderNext() {
    const a = pickNext(), el = R("next");
    if (!a) {
      const any = todays().length;
      el.className = "dc-next dc-alldone";
      el.innerHTML = `<div class="dc-kicker">${any ? "That's everything" : "Nothing set for today"}</div><div class="dc-next-name">${any ? "Rest now." : "Add apps in Goals."}</div><div class="dc-why">${any ? "Your routine is done for today. Nice work." : ""}</div>`;
      return;
    }
    const meal = mealName(nowMins());
    const label = a.builtin === "food" ? (meal === "Afternoon" ? "Log a snack" : `Log ${meal.toLowerCase()}`) : a.builtin === "move" ? "Get moving" : a.name;
    const btn = a.builtin === "food" ? "Open food log" : a.builtin === "move" ? "Log steps or a walk" : `Open ${a.name}`;
    const note = appNote(a);
    el.className = "dc-next";
    el.innerHTML = `<div class="dc-kicker">Do this next</div><div class="dc-next-name">${esc(label)}</div>
      <div class="dc-why">${esc(reason(a))}${note ? `<br>${esc(note)}` : ""}</div>
      <button class="dc-btn dc-primary dc-big" data-x="open">${esc(btn)}</button>
      <div class="dc-next-row"><button class="dc-link" data-x="done">Mark done</button><button class="dc-link" data-x="skip">Not today</button></div>`;
    el.querySelector('[data-x="open"]').onclick = () => openApp(a);
    el.querySelector('[data-x="done"]').onclick = () => tick(a, true);
    el.querySelector('[data-x="skip"]').onclick = () => skip(a);
  }
  function renderWeek() {
    let h = "";
    for (let i = 6; i >= 0; i--) {
      const t = addDays(today(), -i), l = everything().filter(a => scheduled(a, t) && !isSkipped(a, t)), done = l.filter(a => isDone(a, t)).length;
      h += `<div class="dc-wd${i === 0 ? " dc-now" : ""}" title="${t}: ${done} of ${l.length}"><span class="dc-dot" style="--dc-f:${l.length ? done / l.length : 0}"></span><span>${DAYS[weekday(t)]}</span></div>`;
    }
    R("week").innerHTML = h;
  }
  function renderList() {
    const d = day();
    const l = todays().sort((x, y) => (isDone(x) - isDone(y)) || (isSkipped(x) - isSkipped(y)) || (score(y) - score(x)));
    R("list").innerHTML = l.map(a => {
      const done = isDone(a), sk = isSkipped(a), auto = d.ticks[a.id] === "a", note = appNote(a);
      return `<li class="dc-item${done ? " dc-done" : ""}${sk ? " dc-skipped" : ""}" data-id="${esc(a.id)}">
        <button class="dc-tick" data-act="tick" aria-label="${done ? "Untick" : "Tick"} ${esc(a.name)}" aria-pressed="${done}">${done ? "✓" : ""}${auto ? '<i class="dc-auto" title="Ticked automatically"></i>' : ""}</button>
        <button class="dc-item-main" data-act="open"><span class="dc-nm">${esc(a.name)}</span><span class="dc-nt">${sk ? "Not today · tap the circle to bring it back" : esc(note || goalOf(a.goal).name)}</span></button>
        <button class="dc-go" data-act="open" aria-label="Open ${esc(a.name)}">${a.url ? "↗" : "›"}</button></li>`;
    }).join("");
  }
  R("list").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = everything().find(x => x.id === b.closest("li").dataset.id); if (!a) return;
    if (b.dataset.act === "open") return openApp(a);
    if (isSkipped(a)) { delete day().skip[a.id]; save(); return render(); }
    tick(a, !isDone(a));
  });
  function tick(a, on) {
    const d = day(), prev = d.ticks[a.id];
    d.ticks[a.id] = on ? "m" : "x"; delete d.skip[a.id];
    save(); render();
    if (on) toast(`${a.builtin ? "Done" : a.name + " done"}.`, () => { if (prev) d.ticks[a.id] = prev; else delete d.ticks[a.id]; save(); render(); });
  }
  function skip(a) { const d = day(); d.skip[a.id] = 1; save(); render(); toast(`${a.name} moved off today.`, () => { delete d.skip[a.id]; save(); render(); }); }
  function renderBody() {
    const d = day(), T = S.targets, k = d.food.reduce((s, f) => s + f.kcal * f.q, 0), p = d.food.reduce((s, f) => s + f.p * f.q, 0);
    const mini = (go, v, l, f) => `<button class="dc-mini" data-go="${go}"><span class="dc-mv">${v}</span><span class="dc-ml">${l}</span><span class="dc-bar"><i style="--dc-f:${Math.min(1, f)}"></i></span></button>`;
    R("bodyRow").innerHTML = mini("food", fmt(k), `of ${fmt(T.kcal)} kcal`, k / T.kcal) + mini("food", fmt(p) + "g", `of ${fmt(T.protein)}g protein`, p / T.protein) + mini("move", fmt(d.steps), `of ${fmt(T.steps)} steps`, d.steps / T.steps);
  }
  R("bodyRow").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) show(b.dataset.go); });

  /* ---------- FOOD ---------- */
  const foodKey = f => f.name + "|" + f.serve;
  const FOODLIST = (window.FOODS || []).map(([name, serve, kcal, p, c, f, tags]) => ({ name, serve, kcal, p, c, f, tags }));
  const allFoods = () => S.myFoods.map(f => ({ ...f, mine: true })).concat(FOODLIST);
  function searchFoods(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return [];
    return allFoods().map(f => {
      const hay = (f.name + " " + f.serve + " " + (f.tags || "")).toLowerCase();
      if (!words.every(w => hay.includes(w))) return null;
      return [(f.name.toLowerCase().startsWith(words[0]) ? 3 : 0) + (f.mine ? 2 : 0) + (S.favs.includes(foodKey(f)) ? 2 : 0), f];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]);
  }
  function recentFoods() {
    const seen = new Map();
    for (let i = 0; i <= 14; i++) { const d = peek(addDays(today(), -i)); if (d) for (const f of d.food.slice().reverse()) if (!seen.has(foodKey(f))) seen.set(foodKey(f), f); }
    return [...seen.values()].slice(0, 12);
  }
  function addFood(f, q = 1) {
    const d = day(), entry = { id: uid(), name: f.name, serve: f.serve, kcal: +f.kcal || 0, p: +f.p || 0, c: +f.c || 0, f: +f.f || 0, q, m: nowMins() };
    d.food.push(entry); save(); R("foodQ").value = ""; renderFood(); renderHeader();
    toast(`Added ${f.name}.`, () => { d.food = d.food.filter(x => x.id !== entry.id); save(); renderFood(); });
  }
  function renderFood() {
    const d = day(), T = S.targets;
    const t = d.food.reduce((a, f) => ({ kcal: a.kcal + f.kcal * f.q, p: a.p + f.p * f.q, c: a.c + f.c * f.q, f: a.f + f.f * f.q }), { kcal: 0, p: 0, c: 0, f: 0 });
    const left = T.kcal - t.kcal;
    R("foodTotals").innerHTML = `<div class="dc-tot"><span class="dc-mv">${fmt(t.kcal)}</span> kcal <span class="dc-ml dc-right">${left >= 0 ? fmt(left) + " left" : fmt(-left) + " over"}</span></div>
      <div class="dc-bar dc-wide-bar"><i style="--dc-f:${Math.min(1, t.kcal / T.kcal)}"></i></div>
      <div class="dc-macros"><span><b>${fmt(t.p)}g</b> protein <small>of ${fmt(T.protein)}</small></span><span><b>${fmt(t.c)}g</b> carbs</span><span><b>${fmt(t.f)}g</b> fat</span></div>`;
    renderFoodResults();
    const favs = allFoods().filter(f => S.favs.includes(foodKey(f))), rec = recentFoods().filter(f => !S.favs.includes(foodKey(f)));
    const chip = (f, star) => `<button class="dc-chip" data-food="${esc(foodKey(f))}">${star ? "★ " : ""}${esc(f.name)} <small>${esc(f.serve)}</small></button>`;
    R("foodQuick").innerHTML = (favs.length ? `<div class="dc-label">Favourites</div><div class="dc-chips">${favs.map(f => chip(f, true)).join("")}</div>` : "")
      + (rec.length ? `<div class="dc-label">Recent</div><div class="dc-chips">${rec.map(f => chip(f)).join("")}</div>` : "")
      + (!favs.length && !rec.length ? `<p class="dc-fine">Type a food above. The ones you add show up here next time, so most days are one tap.</p>` : "");
    const groups = MEALS.map(m => [m, d.food.filter(f => mealName(f.m) === m)]).filter(g => g[1].length);
    R("foodLog").innerHTML = groups.length ? groups.map(([m, items]) => `<div class="dc-meal"><div class="dc-meal-h">${m}<span>${fmt(items.reduce((s, f) => s + f.kcal * f.q, 0))} kcal</span></div>
      ${items.map(f => `<div class="dc-entry" data-id="${f.id}"><button class="dc-star${S.favs.includes(foodKey(f)) ? " dc-on" : ""}" data-act="fav" aria-label="Favourite">★</button>
        <div class="dc-e-main"><span class="dc-nm">${esc(f.name)}</span><span class="dc-nt">${f.q !== 1 ? f.q + " × " : ""}${esc(f.serve)} · ${fmt(f.kcal * f.q)} kcal · ${fmt(f.p * f.q)}g protein</span></div>
        <div class="dc-qty"><button data-act="less" aria-label="Less">−</button><button data-act="more" aria-label="More">+</button></div></div>`).join("")}</div>`).join("")
      : `<p class="dc-fine">Nothing logged yet today.</p>`;
    const y = peek(addDays(today(), -1));
    R("copyYesterday").hidden = !(y && y.food.length) || d.food.length > 0;
  }
  function renderFoodResults() {
    const q = R("foodQ").value.trim(), res = searchFoods(q);
    R("foodResults").innerHTML = q ? (res.length ? res.map(f => `<button class="dc-result" data-food="${esc(foodKey(f))}"><span class="dc-nm">${esc(f.name)}</span><span class="dc-nt">${esc(f.serve)} · ${fmt(f.kcal)} kcal · ${fmt(f.p)}g protein</span><span class="dc-plus">+</span></button>`).join("")
      : `<p class="dc-fine">No match. Add it below with a rough guess for kcal and protein.</p>`) : "";
    R("foodQuick").hidden = !!q;
  }
  R("foodQ").addEventListener("input", renderFoodResults);
  R("foodQ").addEventListener("keydown", e => { if (e.key === "Enter") { const r = searchFoods(e.target.value.trim())[0]; if (r) addFood(r); } });
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-food]"); if (!b) return;
    const f = allFoods().find(x => foodKey(x) === b.dataset.food) || recentFoods().find(x => foodKey(x) === b.dataset.food);
    if (f) addFood(f);
  });
  R("foodLog").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const d = day(), f = d.food.find(x => x.id === b.closest(".dc-entry").dataset.id); if (!f) return;
    if (b.dataset.act === "fav") { const k = foodKey(f); S.favs = S.favs.includes(k) ? S.favs.filter(x => x !== k) : S.favs.concat(k); if (!allFoods().some(x => foodKey(x) === k)) S.myFoods.push({ name: f.name, serve: f.serve, kcal: f.kcal, p: f.p, c: f.c, f: f.f }); }
    if (b.dataset.act === "more") f.q = Math.round((f.q + 0.5) * 2) / 2;
    if (b.dataset.act === "less") {
      if (f.q <= 0.5) { d.food = d.food.filter(x => x !== f); save(); renderFood(); renderHeader(); return toast(`Removed ${f.name}.`, () => { d.food.push(f); save(); renderFood(); }); }
      f.q = Math.round((f.q - 0.5) * 2) / 2;
    }
    save(); renderFood(); renderHeader();
  });
  R("customFood").addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target, fd = new FormData(form);
    const f = { name: String(fd.get("fname") || "").trim(), serve: "1 serve", kcal: num(fd.get("kcal")), p: num(fd.get("p")), c: num(fd.get("c")), f: num(fd.get("f")) };
    if (!f.name) return;
    if (fd.get("keep") && !S.myFoods.some(x => foodKey(x) === foodKey(f))) S.myFoods.push(f);
    form.reset(); form.elements.keep.checked = true; form.closest("details").open = false;
    addFood(f);
  });
  R("copyYesterday").onclick = () => {
    const y = peek(addDays(today(), -1)); if (!y) return;
    const d = day(), added = y.food.map(f => ({ ...f, id: uid() }));
    d.food.push(...added); save(); renderFood(); renderHeader();
    toast(`Copied ${added.length} items from yesterday.`, () => { const ids = new Set(added.map(x => x.id)); d.food = d.food.filter(x => !ids.has(x.id)); save(); renderFood(); });
  };

  /* ---------- MOVE ---------- */
  const ACTS = ["Walk", "Run", "Gym", "Cycle", "Swim", "Yoga", "Sport", "Stretch", "Other"], MINS = [10, 20, 30, 45, 60, 90], EFFORT = ["Easy", "Moderate", "Hard"];
  const pick = { type: "Walk", mins: 30, effort: "Moderate" };
  const chips = (el, items, cur, key, f = x => x) => { el.innerHTML = items.map(x => `<button class="dc-chip${x === cur ? " dc-on" : ""}" data-k="${key}" data-v="${x}">${f(x)}</button>`).join(""); };
  function weekActive() { const mon = mondayOf(today()); let m = 0; for (let i = 0; i < 7; i++) { const d = peek(addDays(mon, i)); if (d) for (const a of d.acts) m += a.effort === "Hard" ? a.mins * 2 : a.mins; } return m; }
  function renderMove() {
    const d = day(), T = S.targets, inp = R("steps");
    if (document.activeElement !== inp) inp.value = d.steps ? fmt(d.steps) : "";
    let max = T.steps, bars = "";
    for (let i = 6; i >= 0; i--) { const x = peek(addDays(today(), -i)); max = Math.max(max, x ? x.steps : 0); }
    for (let i = 6; i >= 0; i--) { const t = addDays(today(), -i), x = peek(t), s = x ? x.steps : 0; bars += `<div class="dc-sb${s >= T.steps ? " dc-hit" : ""}${i === 0 ? " dc-now" : ""}" title="${t}: ${fmt(s)}"><i style="--dc-h:${s / max}"></i><span>${DAYS[weekday(t)]}</span></div>`; }
    R("stepBars").innerHTML = `<div class="dc-goal-line" style="--dc-g:${T.steps / max}"></div>` + bars;
    chips(R("actType"), ACTS, pick.type, "type"); chips(R("actMins"), MINS, pick.mins, "mins", x => x + " min"); chips(R("actEffort"), EFFORT, pick.effort, "effort");
    R("actLog").innerHTML = d.acts.length ? `<h3 class="dc-h">Today</h3>` + d.acts.map((a, i) => `<div class="dc-entry dc-card"><div class="dc-e-main"><span class="dc-nm">${esc(a.type)}</span><span class="dc-nt">${a.mins} min · ${esc(a.effort.toLowerCase())}</span></div><div class="dc-qty"><button data-del="${i}" aria-label="Remove">×</button></div></div>`).join("") : "";
    const wa = weekActive();
    R("actWeek").innerHTML = `<div class="dc-tot"><span class="dc-mv">${wa}</span> active minutes this week <span class="dc-ml dc-right">of ${T.activeWeek}</span></div><div class="dc-bar dc-wide-bar"><i style="--dc-f:${Math.min(1, wa / T.activeWeek)}"></i></div><p class="dc-fine">Hard minutes count double. The week starts on Monday.</p>`;
  }
  root.addEventListener("click", e => { const c = e.target.closest("[data-k]"); if (!c) return; pick[c.dataset.k] = c.dataset.k === "mins" ? +c.dataset.v : c.dataset.v; renderMove(); });
  R("addAct").onclick = () => { const d = day(), entry = { ...pick, m: nowMins() }; d.acts.push(entry); save(); detect(); renderMove(); renderHeader(); toast(`Logged ${pick.mins} min ${pick.type.toLowerCase()}.`, () => { d.acts = d.acts.filter(x => x !== entry); save(); renderMove(); }); };
  R("actLog").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (!b) return; day().acts.splice(+b.dataset.del, 1); save(); renderMove(); });
  R("steps").addEventListener("change", e => { day().steps = Math.round(num(e.target.value)); save(); detect(); renderMove(); renderHeader(); });
  RR("[data-steps]").forEach(b => b.onclick = () => { day().steps += +b.dataset.steps; save(); detect(); renderMove(); renderHeader(); });

  /* ---------- GOALS ---------- */
  function renderGoals() {
    R("goalList").innerHTML = S.goals.map(g => `<div class="dc-goal" data-id="${esc(g.id)}"><input class="dc-g-name" value="${esc(g.name)}" aria-label="Goal name">
      <div class="dc-seg">${[1, 2, 3].map(w => `<button data-w="${w}" class="${g.weight === w ? "dc-on" : ""}">${["Low", "Mid", "High"][w - 1]}</button>`).join("")}</div>
      <button class="dc-x" data-act="delgoal" aria-label="Remove goal">×</button></div>`).join("");
    const when = a => a.days.length === 7 ? "every day" : a.days.length ? a.days.map(i => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]).join(", ") : "no days";
    R("appList").innerHTML = everything().map(a => `<div class="dc-app${a.on ? "" : " dc-off"}" data-id="${esc(a.id)}">
      <label class="dc-switch"><input type="checkbox" ${a.on ? "checked" : ""} data-act="on" aria-label="Show ${esc(a.name)}"><span></span></label>
      <div class="dc-e-main"><span class="dc-nm">${esc(a.name)}</span><span class="dc-nt">${esc(goalOf(a.goal).name)} · ${a.best === "any" ? "any time" : a.best} · ${when(a)}</span></div>
      <button class="dc-link" data-act="edit">Edit</button></div>`).join("");
    const f = R("targets");
    for (const k of Object.keys(S.targets)) if (f.elements[k] && document.activeElement !== f.elements[k]) f.elements[k].value = S.targets[k];
  }
  R("goalList").addEventListener("click", e => {
    const row = e.target.closest(".dc-goal"); if (!row) return;
    const g = S.goals.find(x => x.id === row.dataset.id);
    if (e.target.dataset.w) { g.weight = +e.target.dataset.w; save(); renderGoals(); }
    if (e.target.dataset.act === "delgoal") {
      if (S.goals.length <= 1) return toast("Keep at least one goal.");
      S.goals = S.goals.filter(x => x !== g); everything().forEach(a => { if (a.goal === g.id) a.goal = S.goals[0].id; }); save(); renderGoals();
    }
  });
  R("goalList").addEventListener("change", e => { if (!e.target.classList.contains("dc-g-name")) return; const g = S.goals.find(x => x.id === e.target.closest(".dc-goal").dataset.id); g.name = e.target.value.trim() || g.name; save(); renderGoals(); });
  R("addGoal").onclick = () => { S.goals.push({ id: uid(), name: "New goal", weight: 2 }); save(); renderGoals(); RR(".dc-g-name").pop().select(); };
  R("appList").addEventListener("change", e => { if (e.target.dataset.act !== "on") return; const a = everything().find(x => x.id === e.target.closest(".dc-app").dataset.id); a.on = e.target.checked; save(); renderGoals(); renderHeader(); });
  R("appList").addEventListener("click", e => { if (e.target.dataset.act === "edit") editApp(everything().find(x => x.id === e.target.closest(".dc-app").dataset.id)); });
  R("addApp").onclick = () => editApp(null);
  function editApp(a) {
    const isNew = !a, fixed = !!(a && (a.builtin || a.host));
    const cur = a || { id: uid(), name: "", url: "https://", goal: S.goals[0].id, best: "any", days: ALL.slice(), on: true, detect: { type: "prefix", prefixes: [] } };
    const sheet = R("sheet"), form = R("sheetForm");
    form.innerHTML = `<h3 class="dc-h">${isNew ? "Add an app" : "Edit " + esc(cur.name)}</h3>
      ${fixed ? "" : `<label>Name<input name="aname" value="${esc(cur.name)}" required></label><label>Link<input name="url" type="url" value="${esc(cur.url)}" inputmode="url"></label>`}
      <label>Goal<select name="goal">${S.goals.map(g => `<option value="${esc(g.id)}" ${g.id === cur.goal ? "selected" : ""}>${esc(g.name)}</option>`).join("")}</select></label>
      <label>Best time<select name="best">${["any", "morning", "afternoon", "evening"].map(b => `<option ${b === cur.best ? "selected" : ""}>${b}</option>`).join("")}</select></label>
      <div class="dc-label">Days</div>
      <div class="dc-days">${DAYS.map((d, i) => `<label><input type="checkbox" name="d${i}" ${cur.days.includes(i) ? "checked" : ""}><span>${d}</span></label>`).join("")}</div>
      ${fixed ? "" : `<details class="dc-more"><summary>Automatic tick (advanced)</summary><label>Saved-data names to watch, comma separated<input name="prefixes" value="${esc((cur.detect?.prefixes || []).join(", "))}" placeholder="e.g. glowstead"></label><p class="dc-fine">Only works for apps on the same site, in this same browser.</p></details>`}
      <div class="dc-row-btns"><button class="dc-btn dc-primary" value="save">Save</button><button class="dc-btn dc-ghost" value="cancel" formnovalidate>Cancel</button>
      ${!isNew && !fixed ? `<button class="dc-btn dc-danger" value="delete" formnovalidate>Remove</button>` : ""}</div>`;
    sheet.returnValue = ""; sheet.showModal();
    sheet.onclose = () => {
      const v = sheet.returnValue;
      if (v === "delete") { S.apps = S.apps.filter(x => x.id !== cur.id); save(); return render(); }
      if (v !== "save") return;
      const fd = new FormData(form);
      if (!fixed) { cur.name = String(fd.get("aname") || "").trim() || "App"; cur.url = String(fd.get("url") || "").trim(); cur.detect = { ...(cur.detect || { type: "prefix" }), prefixes: String(fd.get("prefixes") || "").split(",").map(s => s.trim()).filter(Boolean) }; }
      cur.goal = fd.get("goal"); cur.best = fd.get("best"); cur.days = ALL.filter(i => fd.get("d" + i));
      if (isNew) { S.apps.push(cur); S.seenApps.push(cur.id); }
      save(); render();
    };
  }
  R("targets").addEventListener("input", e => { const v = Math.round(num(e.target.value)); if (v > 0) { S.targets[e.target.name] = v; save(); } });
  R("exportBtn").onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `daily-coach-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  R("importFile").addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const o = JSON.parse(await file.text());
      if (!o || o.v !== 1 || !Array.isArray(o.apps)) throw 0;
      if (confirm("Replace everything here with this backup?")) { LS.set(KEY, JSON.stringify(o)); load(); render(); toast("Backup loaded."); }
    } catch (err) { toast("That file isn't a Daily Coach backup."); }
    e.target.value = "";
  });
  R("resetBtn").onclick = () => { if (confirm("Clear all your goals, logs and settings on this device?")) { LS.del(KEY); LS.del(SNAP); load(); show("today"); } };

  /* ---------- render ---------- */
  function render() {
    detect(); renderHeader();
    if (tab === "today") { renderNext(); renderWeek(); renderList(); renderBody(); }
    if (tab === "food") renderFood();
    if (tab === "move") renderMove();
    if (tab === "goals") renderGoals();
  }
  function summary() {
    const l = todays(), d = day(), n = pickNext();
    return { done: l.filter(a => isDone(a)).length, total: l.filter(a => !isSkipped(a)).length, next: n ? { id: n.id, name: n.name } : null,
      kcal: Math.round(d.food.reduce((s, f) => s + f.kcal * f.q, 0)), protein: Math.round(d.food.reduce((s, f) => s + f.p * f.q, 0)), steps: d.steps };
  }
  const refresh = () => { if (root.isConnected) render(); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.addEventListener("focus", refresh);
  window.addEventListener("storage", e => { if (e.key !== KEY && e.key !== SNAP) refresh(); });
  let lastDay = today();
  setInterval(() => { if (!document.hidden && today() !== lastDay) { lastDay = today(); refresh(); } }, 60000);

  load(); show(tab);
  return {
    show,
    refresh,
    summary,
    tick(id, on = true) { const a = everything().find(x => x.id === id); if (a) tick(a, on); }
  };
}

window.DailyCoach = { mount, version: VERSION };
})();
