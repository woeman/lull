# Lull Encyclopedia

[Open Lull](https://woeman.github.io/lull/) · [Stations](https://woeman.github.io/lull/stations.html) · [Learn](https://woeman.github.io/lull/learn.html) · [Profile](https://woeman.github.io/lull/profile.html)

Lull Encyclopedia is a sensible, everyday reference and learning app. Nothing in it is fiction dressed as fact: no story, ship or aliens. It wears six switchable themes (Night Sky by default, plus Museum & Atlas, Museum After Hours, Deep Ocean, Blueprint and Old Atlas). **Home** is the single daily page: one interesting thing to read (today's story from Cedent, or a built-in reading offline), followed behind clear headings by one word, idiom, quote or poem, philosopher, economist and politics idea, the word in eight languages, On this day, the mantra and the reflection, plus Sky, Time and Place. **Stations** groups every subject under Sciences, Mathematics, Humanities, Arts & Culture and Language & Literature. **Learn** holds step-by-step lessons, subject and quick 5-question quizzes, Who's who and optional Due for review practice. **Profile** brings together the knowledge map, the Who's who night sky (Me) and Daily goals & habits. One bar links Home, Stations, Learn and Profile; on a phone it is a tab bar at the bottom. Old links to `today.html` redirect to `home.html`. See [design/README.md](design/README.md) for the palette, fonts and where the art came from.

The stations are grouped by science: **Life** (Anatomy, Biology), **Matter & Energy** (Chemistry, Physics) and **Earth & Space** (Geography, Geology, Astronomy).

Explore a touch-rotatable anatomy atlas, all 118 chemical elements, a globe of the Earth, and nine physics benches.

On a phone, open the link in your browser. The first visit to the stations loads the anatomy atlas (about 22 MB). The Earth atlas (about 30 MB, plus about 30 MB of regional boundaries as you zoom in) downloads the first time you open the globe, and realistic specimens are fetched in small groups of up to about 2 MB as you explore. Everything already loaded is kept for offline use, so stations you have visited keep working without a connection. You can also add Lull to your home screen as an app.

To run a local copy, download and extract the repository, then open `index.html` in a modern browser. Keep the companion files together. Drag a finger to turn the anatomy model, tap a structure to identify it, or open View settings for a detailed view of the face or hands. Drag the globe to rotate it and pinch with two fingers to zoom.

Browse bones and muscles by region and organs by system. In Chemistry, tap the nucleus for isotopes or an outer shell for bonding. Use the spectroscope to magnify individual lines, the Matter panel to change sample temperature, and the Bonding panel to rotate a compound. Calcium and several other elements link directly to structures in Anatomy.

In the [Physics lab](https://woeman.github.io/lull/#physics), touch the moon, drag in the direction of travel, and release to launch. The spectroscopy bench uses the element selected in Chemistry. In the wave tank, drag the two sources to change the interference pattern. In the gas piston, drag the brass handle or adjust the temperature to see the pressure change.

Nine **experiments** each ask one plain question. The page addresses are the first ones they were published under, so old links and saved progress still work:

| Address | Question | What it teaches |
| --- | --- | --- |
| [`#amber-signal`](https://woeman.github.io/lull/#amber-signal) | Which element makes this light? | Split an unlabelled lamp's light and match its two lines |
| [`#quiet-buoy`](https://woeman.github.io/lull/#quiet-buoy) | How can two waves cancel out? | Wave interference in a ripple tank |
| [`#missing-moon`](https://woeman.github.io/lull/#missing-moon) | Can you predict a moon's path? | Orbits from three timed photographs |
| [`#noon-shadow`](https://woeman.github.io/lull/#noon-shadow) | What can a noon shadow tell you? | Latitude from an equinox shadow |
| [`#listening-cabinet`](https://woeman.github.io/lull/#listening-cabinet) | How does sound cross the middle ear? | The three middle-ear bones |
| [`#torn-ensign`](https://woeman.github.io/lull/#torn-ensign) | Where did this flag fly? | Telling two flags apart, then using latitude |
| [`#borrowed-note`](https://woeman.github.io/lull/#borrowed-note) | Can you name a metal by its sound? | Pitch, tension and density |
| [`#white-fragment`](https://woeman.github.io/lull/#white-fragment) | Is this fragment tooth or bone? | Enamel and bone under the microscope |
| [`#third-tremor`](https://woeman.github.io/lull/#third-tremor) | Where did the earthquake start? | Locating an epicentre from P and S waves |

The [**Notebook**](https://woeman.github.io/lull/#field-journal) lists the experiments, opens the string bench, optics rail, induction bench, echo sounder and mass spectrometer, and keeps one saved view per experiment with an optional note, all in the current browser. The seismic, sounding and light measurements are simulated and labelled so.

On the [mass spectrometer](https://woeman.github.io/lull/#mass-spectrometer), identify eleven unknown everyday and industrial samples. Tune the four parts (electron energy at the ion source, accelerating voltage, the magnet's sweep time and the detector slit), sweep the magnet and watch the spectrum draw as the ions land. Bad settings smear or cut off the peaks. Tap a peak to read its isotope ratios, overlay any of 29 reference spectra, and check your answer. The instrument is a simulated 90° magnetic sector: m/z = r²B²e ÷ 2V, with Poisson counting noise. Reference patterns are simplified from 70 eV spectra in the NIST Chemistry WebBook.

The notebook’s **Progress** page keeps a private learner profile on this device: structures inspected, elements studied on a small periodic table, places looked up, lifetime flag quiz results, instruments used, experiments done, active study time per station and the days studied. Its recently explored list returns you to anything you looked at. Add an optional name, download a backup of every LULL save to move it to another device, restore it there, or clear the tracking without touching experiments and saved views. Nothing is sent anywhere.

[Examine the heart](https://woeman.github.io/lull/#heart-specimen) in the realistic Anatomy view. Choose a structure, isolate it and drag to rotate. Tap **Parts** on the display to search the atlas or inspect a specimen. Choose **Open cutaway** to expose the inner surfaces, or choose an individual component to isolate it. Tap a surface to read its name and function. The on-display **−**, **+** and **Reset** controls change magnification or return to the whole figure.

[Open an eye cutaway](https://woeman.github.io/lull/#eye-specimen) to explore 23 named surfaces, including the retina, iris and lens. All 206 bones, 78 organ entries, 535 muscle entries and 28 teeth have specimen studies. The HuBMAP organ models include valves, airway branches and renal pyramids. The Z-Anatomy attachment export adds origin or insertion footprints to 284 muscle entries and selected bone landmarks. Parts also includes landmark notes and labelled tissue schematics. Individual 3D selection depends on the source segmentation. Tissue colours are illustrative. The See-through switch shows the translucent model instead.

In [Biology](https://woeman.github.io/lull/#biology), turn 3D animal and plant cells and tap their structures. DNA and genes shows a double helix built from the start of the human haemoglobin gene (HBB): step along it codon by codon through messenger RNA to the protein, and switch on the single-letter change behind sickle-cell disease. The Food web follows energy through a kelp forest, and removing the sea otters shows a trophic cascade.

In [Geology](https://woeman.github.io/lull/#geology), turn a globe of the tectonic plates with every boundary coloured as divergent, convergent or transform (PB2002), 28 well-known volcanoes and the largest earthquakes recorded since 1900. Rock layers is a cross-section of the Grand Canyon from the Kaibab rim to the Vishnu Schist, with National Park Service ages. The Rock cycle links igneous, sedimentary and metamorphic rock, and Geologic time sets the eons and periods of the ICS chart side by side.

In [Astronomy](https://woeman.github.io/lull/#astronomy), the Solar system orrery places the planets where they are on any date between 1800 and 2050, using NASA JPL orbital elements. Run time forward, turn the view, switch to true distances, and tap a planet for its NASA fact sheet figures. The Night sky shows every star to magnitude 6 with the 88 constellations, plus where the Sun, Moon and planets are today. Moon phases shows the Moon as lit by the Sun on any day, with the next Full and New Moon. The station's code and star catalogue (about 0.4 MB) download the first time it opens.

In [Mathematics](https://woeman.github.io/lull/#mathematics), turn surfaces such as the saddle and the monkey saddle with their level curves and a movable slice, inspect the five Platonic solids with their duals and Euler’s formula, tilt a plane through a double cone to cut a circle, ellipse, parabola or hyperbola, and see the derivative as a tangent slope and the integral as a Riemann sum. Mathematics sits in a new Reason group on the second row of the station bar.

In [Philosophy](https://woeman.github.io/lull/#philosophy), explore a timeline of 90 philosophers from Greek, Indian, Chinese, Islamic, Jewish, European, American and African traditions, linked by who learned from whom; compare the main answers to seven big questions; and try 23 famous thought experiments, from Plato's cave to the Chinese room.

In [History](https://woeman.github.io/lull/#history), turn a globe of the world’s borders at 28 moments from 2000 BC to 2010, play them in sequence, or jump to one of twenty major empires; a timeline lines those empires up against each other. History opens a new Society group.

In [Economics](https://woeman.github.io/lull/#economics), scrub a globe of income per person from 1820 to 2022 (Maddison Project Database via Our World in Data), follow seven historic and modern trade routes, and shift supply and demand in a market for coffee. A timeline places 118 economists from Guan Zhong in ancient China to the present, one row per school of thought; tap anyone for their key work, main idea and who influenced whom (a 3D tunnel view is also available).

In [Politics](https://woeman.github.io/lull/#politics), explore a timeline of 126 political thinkers from Solon and Confucius to the present, linked by influence; browse boards of 31 ideologies, 61 key ideas and 28 systems of government and voting; and watch 44 landmark documents and turning points appear on a globe as time moves forward.

Flat diagrams sit on a solid board with zoom buttons.

Anatomy, biology, map, flag, terrain, geology, astronomy, mathematics, history, economics, politics and philosophy credits and licences are included in the app. Star positions and constellation figures come from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD 3-Clause), which draws on XHIP and the IAU. Plate boundaries are PB2002 (Bird 2003) via [fraxen/tectonicplates](https://github.com/fraxen/tectonicplates) (Open Data Commons Attribution). Optional live terrain uses the internet.

## Learn

`learn.html` teaches every station from the beginning. Each of the twelve subjects has three short lessons
(36 in all). A lesson shows one idea per screen, then asks three to five easy questions; a missed question
comes back at the end of the check until it is right, and each lesson ends with a pointer to try the idea
in its station. The **Quiz** tab mixes every question for one subject or for all of them (5, 10, 20 or every
question, no timer, an explanation after each answer), and missed questions are saved under **My mistakes**
until they are answered correctly. Philosophy, Economics and Politics quizzes also draw on the thinkers data
the stations already use ("Who wrote…?", "Which school…?").

- **Where it is linked.** **Learn** sits in the top bar, every station has a *Start lessons*
  link under the station bar, Today's Quizzes page links to it, and the installed app has a Learn shortcut.
- **Content.** Lessons and questions live in `learn-courses.js`, in a compact format described at the top of
  that file. Lesson and question ids are saved against, so keep them stable once published.
- **Progress.** Saved under `lull.learn` (lessons done and first-try scores, quiz bests and history, mistakes,
  days). The Progress page in the Notebook shows a *Lessons and quizzes* section, counts Learn days in
  *Days studied*, and its backup already includes `lull.learn`.

On phones the station bar is one row that scrolls sideways, so a station starts near the top of the screen.

## Spaced review

Questions you miss wait in Learn as optional practice, spaced further apart each time you get them right.

- **What is saved.** Every answer in Play (all eighteen stations, through `activity.js`) and Learn (lesson checks
  and quizzes, `learn.js`) is passed to `review.js`. A miss is saved with its answers and explanation and is due
  the next day. Play questions that only make sense with their picture or sound are left out.
- **The schedule.** Right when due: the gap grows 1 → 3 → 7 → 14 → 30 days, and after the 30-day gap the question
  counts as learned and leaves the list. Wrong at any point: back to 1 day. A right answer in Play or Learn on or
  after the due day counts too.
- **Where it shows.** `learn.js` shows an optional *Due for review* link on Lessons when questions are waiting,
  and a *Due for review* panel at the top of Quiz (ten questions at a time). Styles are in `review.css`.
- **Storage.** `lull.review` on this device only, so the Progress page backup and restore include it.
  `tests/review.mjs` checks the whole loop.

## Daily reading, Who's who and Daily goals

`today.html` redirects to `home.html` (and maps `#quiz`, `#library` and `#me` to Learn and Profile) so old links
keep working.

- **Daily story and notes on Home.** `today-lib.js` reads `data/cedent/index.json` and the Frameworks desk
  (`data/news/desk.json`, or `data/news/desks/<edition>.json`) from woeman.github.io/oddly-enough, with
  raw GitHub as a fallback and the last 14 days cached in the browser. `today-picks.json` overrides any edition's
  picks. LULL's own daily news in `data/daily/` comes first when there is a file for the day.
- **Charts and the chart of the day.** `charts.html` shows 28 charts of public figures from the Reserve Bank, the
  Australian Bureau of Statistics, APRA, the US Bureau of Labor Statistics and the US Treasury, each explained in plain
  English. One is the chart of the day on Home. They refresh with the morning news, with no AI and no key. See
  [docs/daily-charts.md](docs/daily-charts.md).
- **Home has three tabs**, one file each on top of `almanac.js` (shared helpers, sky maths, canvas stages, tabs):
  - *Today* (`almanac-today.js`): the news (up to four stories, each with one lens picked out and, when the file has
    `long`, a full story to open), four market numbers from `data/daily/markets.json`, then reading cards. Everyone
    chooses their cards, news topics and numbers. Nothing here asks a question.
    Between the news and the numbers is Bubble Gauge (`bubble-gauge.js`): five gauges and a verdict on whether AI is in a
    bubble. [docs/bubble-gauge.md](docs/bubble-gauge.md) has the rules and how to refresh a reading.
  - *Visualise* (`almanac-visualise.js`): the Earth as it is lit now with the wonders to visit
    (`assets/globe-relief.webp`, built by `tools/build-globe-relief.py`), tonight's sky, and deep time as layers of
    rock. All move by touch, mouse and I, J, K, L.
  - *Remember* (`almanac-remember.js`): a few questions about yesterday's page (or today's if there wasn't one) and
    a recall sheet of eight prompts from chosen lists or your own pairs, which also prints at A5.
  - Choices are kept in `lull.home`, recall progress in `lull.recall`. Old links such as `home.html#sky` still work.
  - `tests/preview.html` shows Home with made-up news from `tests/samples/daily/`.
- **Quizzes and Who's who in Learn.** `today-cards.js` and `today-extras.js` join LULL's own philosophy,
  economics and politics libraries inside `learn.html` (`#quiz` for Today's 5 and quick 5-question quizzes,
  `#library` for Who's who).
- **Me and Daily goals in Profile.** `profile.html` includes the Who's who night sky and category bars (Me) plus
  `today/coach/` (Daily goals, checklist, food and move log).
- **Storage.** Progress stays under `lull.today` and `lull.today.days` (included in LULL's Progress backup). The
  coach keeps `daily-coach-v1` and `daily-coach-snap`, which the backup does not include.

## Development

LULL is a static site with no build step. Files loaded with a `?v=` content hash in `index.html` (the first 12 characters of the file's SHA-256) are cached permanently by the service worker (`sw.js`), so run `node tools/bump-hashes.mjs` whenever such a file changes. The Earth atlas files are listed in `lullDataGroups` in `index.html`. The learner profile lives in `profile.js`, which loads before `research-deck.js`; the deck reports activity to it through `learner()` and connects totals and navigation in `connectLearnerProfile()`. It stores its own record in `lull.profile` and reads experiment progress from the existing `lull.field.*` and `lull.quen.*` saves (an old storage name, kept so nobody loses progress).

The mass spectrometer bench lives in `mass-spec.js`, which loads before `research-deck.js` and is mounted as a Physics bench (`massSpectrometer(panel)`) using the deck's shared bench helpers.

New stations are listed in `lazyStations` in `research-deck.js` and load their files (listed in `lullDataGroups`) the first time they open. Each registers itself on `globalThis.lullStations` and draws through `station-gl.js`, a small shared WebGL renderer with a Canvas 2D fallback.

The globe's relief is drawn with WebGL, with the original Canvas 2D renderer as the fallback where WebGL is unavailable. Add `?renderer=canvas` to the address to force the fallback when comparing the two.

To run the smoke tests: `npm install`, `npx playwright install chromium`, then `npm test`.

Historical borders in `history-data.js` are simplified from [historical-basemaps](https://github.com/aourednik/historical-basemaps) by André Ourednik and contributors, licensed under the GNU GPL v3; `tools/build-history-data.py` rebuilds the file from the upstream GeoJSON.
