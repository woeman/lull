# Daily Fun Facts on Lull Home — Design & Engineering Notes

Branch: `gemini/home-facts`

## Open Decisions Chosen

1. **Daily slot boundaries (local device clock):**
   - **Morning:** `00:00`–`11:59` (slot `0`)
   - **Noon:** `12:00`–`17:59` (slot `1`)
   - **Evening:** `18:00`–`23:59` (slot `2`)
   - Future slots for the current day are never spoiled early; earlier slots today stay one tap away (`Morning`, `Noon`, `Evening` pills).
   - When the page stays open past noon or 6 PM (and no `?time=` override is active), a 30-second timer plus `visibilitychange` listener swaps in the new slot with a soft 260 ms fade-and-rise transition (disabled under `prefers-reduced-motion: reduce`).

2. **Deterministic 25-day cycle across timezones:**
   - Rather than dividing local `T12:00:00` milliseconds by `86400000` (which can shift by one day near UTC±12), `dayIndexFromISO()` parses the local calendar date `YYYY-MM-DD` as `Date.UTC(y, m - 1, d) / 86400000`. Anyone on the same local calendar date and time slot sees the exact same fact.
   - `buildSchedule()` groups the 75 facts by topic (largest topics first), shuffles within each topic with a fixed Mulberry32 seed (`0x4C554C4C`), deals them column-by-column across 25 days (`day = i % 25`), then shuffles the 25 day rows and each day's 3 slots. Because the largest topic has 12 facts (`12 <= 25`), two facts from the same topic can never land on the same day. Because the 25-day cycle repeats in the same order, **any** 25 consecutive calendar days show all 75 facts once with zero repeats — even across a cycle boundary.

3. **Data schema (`data/home-facts.json`):**
   - Plain JSON array of 75 objects with fields: `id`, `hook`, `why`, `topic`, `link`, `linkWords`, `sourceTitle`, `sourceLink`, `originFile`, `originId`, plus optional `courseLink` and `art` (`"engine"`) on petrol-engine facts.
   - `Buildings` facts (5 entries from `wings/building-a-house/{slab,frame,roof}/pack.json`) have no live Learn station yet, so `link` and `linkWords` are left `""` and the UI omits the internal link cleanly.

4. **Engine `course.html` links (ready for handover):**
   - `course.html` does not exist on `main` yet, and probing `fetch('course.html')` at runtime would create a 404 (which `tests/smoke.mjs` fails on).
   - Therefore, every petrol-engine fact currently uses its live, verified `learn.html#lesson/...` URL in `link` and stores its target `courseLink` alongside it so switching once `course.html` lands is a single field swap. All five chapters from `origin/grok/petrol-story:wings/engines/petrol-engines/story/story.json` are covered:
     - `the-key`: `cars-starter-click` (`course.html?course=engines&lesson=petrol-engine&chapter=the-key`)
     - `one-cylinder`: `petrol-40000-volts`, `petrol-smooth-flame`
     - `cylinders-and-flywheel`: `petrol-flywheel-pulses`
     - `where-energy-goes`: `petrol-waste-heat`, `cars-wax-thermostat`
     - `wheels-and-tailpipe`: `petrol-torque-converter`, `petrol-catalytic-honeycomb`

5. **Engine cutaway still (`docs/art/home-facts/engine-cut-open.webp`):**
   - Cropped cleanly from `origin/gemini/petrol-engine:docs/art/petrol-engine/phone-cut-open.png` to isolate the 3D four-cylinder cutaway without HUD pills, padded slightly in `#0b1324` so the top ignition leads breathe, and saved as WebP (`732 × 546`, **49.5 KB**, well under the 150 KB cap).
   - Shown only when a reader opens the `Why?` on an engine fact (`art: "engine"`), leaving the collapsed fact purely typographic.

6. **Kept facts storage (`localStorage` key `lull.facts`):**
   - Stored as `{ "v": 1, "kept": ["<id>", ...] }` on the device.
   - The `Kept (N)` toggle appears beside `Keep` once at least one fact is saved, opening an in-place list where each kept fact can be tapped to read its `why` or removed.

7. **Hiding the old "Fun fact" card & graceful fallback:**
   - `home.html` adds only `home-facts.css`, `home-facts.js`, and one empty `<section id="home-facts" class="hf" aria-label="Daily fact" hidden></section>` directly beneath `#news`.
   - `almanac-today.js` has a two-line edit: skip `c.id === 'fact'` in `drawCards()` when `H.factsOn` is true, and expose `H.drawCards = drawCards`.
   - If `data/home-facts.json` fails to load (offline, 404, or invalid JSON), `#home-facts` remains `hidden` (zero height, zero error) and `#card-fact` stays visible.
   - **Note on `tests/smoke.mjs`:** Lines 433–436 originally asserted 9 cards in `#cards` and clicked `#card-fact .another`. Because `#card-fact` is now hidden whenever `#home-facts` loads, those lines are synced minimally to check `#home-facts` is visible, `#cards article` has 8 remaining cards, and `#card-science .another` cycles cleanly (while `tests/home-facts.mjs` explicitly tests both the normal state and the 404 fallback that restores `#card-fact`).

## Stage 1 Audit: 90 Candidates → 75 Kept

All 90 candidates were sourced strictly from `wings/*/*/pack.json` and `almanac-data.js` (every kept `almanac-data.js` fact was cross-checked by opening an authoritative primary/university/agency page — NASA Science, NOAA, USGS, NIST, OpenStax, Royal Society of Chemistry, Natural History Museum London, McGill OSS, University of Bristol, UC Riverside Physics FAQ, MacTutor, Stanford Encyclopedia of Philosophy, National Science and Media Museum, and ARCE).

Two notable accuracy fixes made during source verification:
- `almanac-data.js` `facts[1]` called Venus's 117-day sunrise-to-sunrise cycle "longer than its year" (225 days), contradicting itself. NASA Science confirms Venus's **axis spin (sidereal day)** is **243 Earth days** (longer than its 225-day orbit), while sunrise-to-sunrise is 117 days because it rotates backward.
- Sound speed in seawater (`facts[21]`) is >4× faster than in air because water is vastly stiffer (higher bulk modulus), not because water is denser (higher density slows sound). Verified via OpenStax University Physics Vol. 1 §17.2.
- Disputed items (`bio-sharks-before-trees`, `phys-mpemba-disputed`, `hist-socrates-wrote-nothing`) explicitly state the scholarly or scientific debate in plain prose.

### The 15 Weakest Facts Cut from the 90
1. `tyres-palm-patch` — Source explains sidewall flattening under load rather than the pressure-vs-weight arithmetic behind palm size.
2. `cars-disc-vs-drum-heat` — Accurate, yet more textbook than stop-and-read-aloud compared with rising tyre pressure, indirect TPMS, wax thermostats, and EV brake corrosion.
3. `cars-battery-light-alternator` — Closer to dashboard troubleshooting and overlapped with the EV 12-volt battery and starter solenoid facts.
4. `elec-fast-charge-80-percent` — Slowing past 80% is checked `ok`, while the lithium-plating cause was unchecked in `check.json`.
5. `sig-24bit-colour` — Pure multiplication (`256³`) rather than a physical surprise.
6. `bldg-concrete-needs-steel` — Solid engineering, less surprising than concrete curing by crystal hydration, termites in steel frames, or cambered roof trusses.
7. `bldg-clay-soil-heave` — Useful soil behaviour, slightly less surprising beside breakfast than the five stronger building facts kept.
8. `astro-saturn-rings-thin` — Opened NASA overview gives width and 10 m height without spelling out collisional flattening on that page.
9. `astro-jupiter-short-day` — Opened NASA overview confirms the 9.9-hour spin without explaining its cause.
10. `geo-crust-thickness` — Opened USGS page states 5 km vs 30 km thicknesses without explaining basalt-vs-granite buoyancy on that page.
11. `geo-water-densest-4c` — Overlapped closely with `chem-ice-floats-lattice`, which tells the hydrogen-bond crystal lattice story more vividly.
12. `earth-australia-wider-moon` — Memorable scale comparison, yet the `why` is just two measurements rather than a physical cause.
13. `math-pi-william-jones` — Notation history rather than a causal mechanism, and weaker than `52!` shuffles or Euclid's proof.
14. `hist-gutenberg-movable-type` — Familiar schoolbook history rather than a genuine surprise.
15. `phys-aluminium-steel-heat` — Narrower and drier than seawater sound speed, neutron stars, light-speed metres, absolute zero, Mpemba effect, braking energy, 1,600× steam expansion, and rockets.

### Final Topic Distribution (75 Facts, Max 12 per Topic)
- Engines: 12
- Electricity: 8
- Physics: 8
- Cars: 7
- Signals: 6
- Chemistry: 6
- Buildings: 5
- Astronomy: 5
- Biology: 5
- Anatomy: 4
- History & Culture: 4
- Earth & Geology: 3
- Mathematics: 2

## Visual, Contrast & Accessibility Checks

- **No gradients, emoji, cartoon art, or stock icons** anywhere in `home-facts.css` or `home-facts.js`.
- **Steady-state WCAG contrast audit across all 6 Lull themes (all ≥ 4.5:1):**
  - Night Sky (default): min **9.16:1** (`.hf-link`: 10.24:1)
  - Museum & Atlas (light): min **7.32:1** (`.hf-link`: 8.94:1)
  - Museum After Hours: min **7.89:1** (`.hf-link`: 10.26:1)
  - Deep Ocean: min **8.72:1** (`.hf-link`: 10.01:1)
  - Blueprint: min **6.50:1** (`.hf-link`: 9.72:1)
  - Old Atlas (light): min **5.41:1** (`.hf-link`: 6.87:1)
- **Layout & large text:** Verified at `390 px` (normal and `24 px` / 150% root font size on the longest 94-character hook `petrol-catalytic-honeycomb`) and `1280 px` desktop — zero horizontal overflow (`scrollWidth <= viewport`), `#home-facts` sits strictly below `#news` without pushing it down.
- **Keyboard & screen reader:** All buttons use native `<button type="button">` with `aria-expanded`, `aria-controls`, `aria-pressed`, visible focus rings (`2px solid var(--obs-gold-2)`), focus preservation across re-renders, and a polite `aria-live` status region.

## Screenshots Saved in `docs/art/home-facts/`
- `morning.png` — 390 px phone, morning slot (`2026-05-11 08:30`)
- `noon.png` — 390 px phone, noon slot with morning one tap away (`2026-05-11 13:15`)
- `evening.png` — 390 px phone, evening slot with morning & noon one tap away (`2026-05-11 19:30`)
- `why-open.png` — 390 px phone, expanded `why` with engine cutaway still, Lull link, and source
- `kept-list.png` — 390 px phone, `Kept` drawer open with two kept facts and an expanded `why`
- `museum-light.png` — 390 px phone in Museum & Atlas light paper theme
- `desktop-1280.png` — 1280 px desktop view showing news above and daily fact directly underneath
- `engine-cut-open.webp` — 49.5 KB WebP still cropped from `origin/gemini/petrol-engine`

## Honest Weak Spots
- **Uneven humanities coverage:** Lull's newest checked `wings/` packs are heavily engineering-oriented (engines, cars, electrical, signals, house-building), so Mathematics (2), Earth & Geology (3), and History & Culture (4) have smaller shares than Engines (12).
- **Five Building facts have no Lull door yet:** `wings/building-a-house/{slab,frame,roof}` do not yet have live Learn stations, so those five facts omit an internal link until those stations ship.
- **No "next fact" preview or archive beyond today:** Earlier slots from the same day stay one tap away, while yesterday's unkept facts are gone — matching the calm daily-drip brief, though anyone who forgets to keep a morning fact before midnight cannot scroll back to yesterday without `?date=`.
- **Engine cutaway image is dark-framed on light themes:** `engine-cut-open.webp` comes from a dark 3D viewport render, so on light parchment themes (Museum & Atlas, Old Atlas) it appears as a dark framed plate rather than a cream engraving.
