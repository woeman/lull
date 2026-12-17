# LULL

[Open LULL](https://woeman.github.io/lull/) · [Stations](https://woeman.github.io/lull/stations.html) · [Learn](https://woeman.github.io/lull/learn.html) · [Profile](https://woeman.github.io/lull/profile.html) · [Open the Bookshelf](https://woeman.github.io/lull/bookshelf.html)

LULL now wears the **Observatory at Night** look from the concept art: deep navy, midnight glass cards and burnished gold, with the globe, the anatomical figure and the subject icons cut from the mock-ups. **Home** is a daily check-in: the globe (or the figure) beside today's philosopher, economist, politics idea, word, quiz subject and quote, all picked by the date from LULL's own libraries. **Stations** groups every subject under Sciences, Mathematics, Humanities and Language & Literature. **Profile** is a knowledge map built from what this device has saved: study streak, mastery per group and station, and the topics to revisit. One bar links Home, Stations, Learn, Today and Profile; on a phone it is a tab bar at the bottom. See [design/README.md](design/README.md) for the palette, fonts and where the art came from. The original ship view is still available from the stations page's **Illustrated view** button.

The stations are grouped by science: **Life** (Anatomy, Biology), **Matter & Energy** (Chemistry, Physics) and **Earth & Space** (Geography, Geology, Astronomy).

Aboard the Quen Research Vessel, explore a touch-rotatable anatomy atlas, all 118 chemical elements, a holographic Earth, and nine physics benches. Five illustrated rooms share a single projection deck.

On a phone, open the research deck link in your browser. The first visit loads the illustrated rooms and the anatomy atlas (about 25 MB). The Earth atlas (about 30 MB, plus about 30 MB of regional boundaries as you zoom in) downloads the first time you open the globe, and realistic specimens are fetched in small groups of up to about 2 MB as you explore. Everything the deck has loaded is kept for offline use, so stations you have visited keep working without a connection. You can also add LULL to your home screen as an app. The separate Bookshelf is a much smaller entry point.

To run a local copy, download and extract the repository, then open `index.html` in a modern browser. Keep the companion files together. Drag a finger to turn the anatomy model, tap a structure to identify it, or open Projection settings for a detailed view of the face or hands. Drag the globe to rotate it and pinch with two fingers to zoom.

Browse bones and muscles by region and organs by system. In Chemistry, tap the nucleus for isotopes or an outer shell for bonding. Use the spectroscope to magnify individual lines, the Matter panel to change sample temperature, and the Bonding panel to rotate a compound. Calcium and several other elements link directly to structures in Anatomy.

In the [Physics lab](https://woeman.github.io/lull/#physics), touch the moon, drag in the direction of travel, and release to launch. The spectroscopy bench uses the element selected in Chemistry. In the wave tank, drag the two sources to change the interference pattern. In the gas piston, drag the brass handle or adjust the temperature to see the pressure change.

In [The Amber Signal](https://woeman.github.io/lull/#amber-signal), resolve an unknown optical signal, measure its peaks, and test an element from Chemistry against both wavelengths. File your finding in the Quen observation log or download a copy. Progress and field notes stay in your browser.

The [Quen field journal](https://woeman.github.io/lull/#field-journal) opens all nine investigations. Start with [The Quiet Buoy](https://woeman.github.io/lull/#quiet-buoy) to test wave cancellation. Reconstruct four timed sightings in The Missing Moon, measure an equinox shadow and inspect candidate sites on Earth in The Noon Shadow, or follow the three left middle-ear bones in The Listening Cabinet. Pin the current instrument plate from any case and add a reflection. The journal stores one plate per case in the current browser.

Start [The Torn Ensign](https://woeman.github.io/lull/#torn-ensign) to compare a scrap of cloth with the Terran flags and plot four candidate ports. In The Borrowed Note, identify a wire using pitch and density. In The White Fragment, compare mineral composition with ground sections of bone and enamel. In The Third Tremor, measure three seismograms and plot their distance bands on Earth. The journal’s Benches tab also opens the string bench, optics rail, induction bench, echo sounder and mass spectrometer. Each accepts a pin and a field note. The seismic and sounding records are simulated.

On the [mass spectrometer](https://woeman.github.io/lull/#mass-spectrometer), identify eleven unknown samples gathered on the vessel's travels. Tune the four stations (electron energy at the ion source, accelerating voltage, the magnet's sweep time and the detector slit), sweep the magnet and watch the spectrum draw as the ions land. Bad settings smear or cut off the peaks. Tap a peak to read its isotope ratios, overlay any of 29 reference spectra, and file your identification in the sample register. The instrument is a simulated 90° magnetic sector: m/z = r²B²e ÷ 2V, with Poisson counting noise. Reference patterns are simplified from 70 eV spectra in the NIST Chemistry WebBook.

The journal’s **Progress** page keeps a private learner profile on this device: structures inspected, elements studied on a small periodic table, places looked up, lifetime flag quiz results, instruments used, investigations filed, active study time per station and the days studied. Its recently explored list returns you to anything you looked at. Add an optional name, download a backup of every LULL save to move it to another device, restore it there, or clear the tracking without touching investigations and pinned evidence. Nothing is sent anywhere.

[Examine the heart](https://woeman.github.io/lull/#heart-specimen) in the realistic Anatomy view. Choose a structure, isolate it and drag to rotate. Tap **Parts** on the display to search the atlas or inspect a specimen. Choose **Open cutaway** to expose the inner surfaces, or choose an individual component to isolate it. Tap a surface to read its name and function. The on-display **−**, **+** and **Reset** controls change magnification or return to the whole figure.

[Open an eye cutaway](https://woeman.github.io/lull/#eye-specimen) to explore 23 named surfaces, including the retina, iris and lens. All 206 bones, 78 organ entries, 535 muscle entries and 28 teeth have specimen studies. The HuBMAP organ models include valves, airway branches and renal pyramids. The Z-Anatomy attachment export adds origin or insertion footprints to 284 muscle entries and selected bone landmarks. Parts also includes landmark notes and labelled tissue schematics. Individual 3D selection depends on the source segmentation. Tissue colours are illustrative. The Hologram switch restores the Quen projection.

In [Biology](https://woeman.github.io/lull/#biology), turn 3D animal and plant cells and tap their structures. DNA and genes shows a double helix built from the start of the human haemoglobin gene (HBB): step along it codon by codon through messenger RNA to the protein, and switch on the single-letter change behind sickle-cell disease. The Food web follows energy through a kelp forest, and removing the sea otters shows a trophic cascade.

In [Geology](https://woeman.github.io/lull/#geology), turn a globe of the tectonic plates with every boundary coloured as divergent, convergent or transform (PB2002), 28 well-known volcanoes and the largest earthquakes recorded since 1900. Rock layers is a cross-section of the Grand Canyon from the Kaibab rim to the Vishnu Schist, with National Park Service ages. The Rock cycle links igneous, sedimentary and metamorphic rock, and Geologic time sets the eons and periods of the ICS chart side by side.

In [Astronomy](https://woeman.github.io/lull/#astronomy), the Solar system orrery places the planets where they are on any date between 1800 and 2050, using NASA JPL orbital elements. Run time forward, turn the view, switch to true distances, and tap a planet for its NASA fact sheet figures. The Night sky shows every star to magnitude 6 with the 88 constellations, plus where the Sun, Moon and planets are today. Moon phases shows the Moon as lit by the Sun on any day, with the next Full and New Moon. The station's code and star catalogue (about 0.4 MB) download the first time it opens.

In [Mathematics](https://woeman.github.io/lull/#mathematics), turn surfaces such as the saddle and the monkey saddle with their level curves and a movable slice, inspect the five Platonic solids with their duals and Euler’s formula, tilt a plane through a double cone to cut a circle, ellipse, parabola or hyperbola, and see the derivative as a tangent slope and the integral as a Riemann sum. Mathematics sits in a new Reason group on the second row of the station bar.

In [Philosophy](https://woeman.github.io/lull/#philosophy), explore a timeline of 90 philosophers from Greek, Indian, Chinese, Islamic, Jewish, European, American and African traditions, linked by who learned from whom; compare the main answers to seven big questions; and try 23 famous thought experiments, from Plato's cave to the Chinese room.

In [History](https://woeman.github.io/lull/#history), turn a globe of the world’s borders at 28 moments from 2000 BC to 2010, play them in sequence, or jump to one of twenty major empires; a timeline lines those empires up against each other. History opens a new Society group.

In [Economics](https://woeman.github.io/lull/#economics), scrub a globe of income per person from 1820 to 2022 (Maddison Project Database via Our World in Data), follow seven historic and modern trade routes, and shift supply and demand in a market for coffee. A timeline places 118 economists from Guan Zhong in ancient China to the present, one row per school of thought; tap anyone for their key work, main idea and who influenced whom (a 3D tunnel view is also available).

In [Politics](https://woeman.github.io/lull/#politics), explore a timeline of 126 political thinkers from Solon and Confucius to the present, linked by influence; browse boards of 31 ideologies, 61 key ideas and 28 systems of government and voting; and watch 44 landmark documents and turning points appear on a globe as time moves forward.

Flat diagrams sit on a solid board with zoom buttons. The **Room** menu under the stations switches the ship’s room and can fade the ship artwork to *Faded* or *Plain*; the choice is saved on the device.

The Bookshelf opens Intergram, Oddly Enough and the Prudence literary archive. Each is an independently maintained publication.

Anatomy, biology, map, flag, terrain, geology, astronomy, mathematics, history, economics, politics and philosophy credits and licences are included in the app. Star positions and constellation figures come from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD 3-Clause), which draws on XHIP and the IAU. Plate boundaries are PB2002 (Bird 2003) via [fraxen/tectonicplates](https://github.com/fraxen/tectonicplates) (Open Data Commons Attribution). Optional live terrain and the three bookshelf destinations use the internet.

## Learn

`learn.html` teaches every station from the beginning. Each of the twelve subjects has three short lessons
(36 in all). A lesson shows one idea per screen, then asks three to five easy questions; a missed question
comes back at the end of the check until it is right, and each lesson ends with a pointer to try the idea
in its station. The **Quiz** tab mixes every question for one subject or for all of them (5, 10, 20 or every
question, no timer, an explanation after each answer), and missed questions are saved under **My mistakes**
until they are answered correctly. Philosophy, Economics and Politics quizzes also draw on the thinkers data
the stations already use ("Who wrote…?", "Which school…?").

- **Where it is linked.** **Learn** sits in the header of both views, every station has a *Start lessons*
  link under the station bar, Today's Quizzes page links to it, and the installed app has a Learn shortcut.
- **Content.** Lessons and questions live in `learn-courses.js`, in a compact format described at the top of
  that file. Lesson and question ids are saved against, so keep them stable once published.
- **Progress.** Saved under `lull.learn` (lessons done and first-try scores, quiz bests and history, mistakes,
  days). The Progress page in the Field journal shows a *Lessons and quizzes* section, counts Learn days in
  *Days studied*, and its backup already includes `lull.learn`.

On phones the station bar is one row that scrolls sideways, so a station starts near the top of the screen.

## Spaced review

Questions you miss come back on the almanac Home, further apart each time you get them right.

- **What is saved.** Every answer in Play (all eighteen stations, through `activity.js`) and Learn (lesson checks
  and quizzes, `learn.js`) is passed to `review.js`. A miss is saved with its answers and explanation and is due
  the next day. Play questions that only make sense with their picture or sound are left out.
- **The schedule.** Right when due: the gap grows 1 → 3 → 7 → 14 → 30 days, and after the 30-day gap the question
  counts as learned and leaves the list. Wrong at any point: back to 1 day. A right answer in Play or Learn on or
  after the due day counts too.
- **Where it shows.** `review-home.js` adds a reminder under the date on the Today page and a *Spaced review*
  panel at the top of Practice on the Place page (ten questions at a time). Styles are in `review.css`.
- **Storage.** `lull.review` on this device only, so the Progress page backup and restore include it.
  `tests/review.mjs` checks the whole loop.

## Today

`today.html` is the daily check-in page, linked as **Today** in the header of both views. It follows the
newest Cedent edition from Oddly Enough, so publishing a new edition changes Today with no edit here.

- **Where the picks come from.** Today reads `data/cedent/index.json` and the Frameworks desk
  (`data/news/desk.json`, or `data/news/desks/<edition>.json`) from woeman.github.io/oddly-enough, with
  raw GitHub as a fallback and the last 14 days cached in the browser. The Prism lens's focus gives the
  economist of the day, the Ethos lens's heaviest weight gives the thinker, and the story's own words give
  the politics idea. Editions with no desk are matched by topic, then take turns.
- **Editor's picks.** `today-picks.json` overrides any of those for an edition: `story`, `economist`,
  `philosophers` (one or more), `politics`, `why` (one line per name) and `thread` (the thread of the
  day, each step `{subject, title, text}`). No. 5 has one: North on the AI margin call, Foucault and
  Hobbes on power, checks and balances, then semiconductors and the geology of silicon.
- **The rest of the day.** `today-extras.js` holds the poems, idioms, quotes, mantras, words, the word
  in each of Will's eight languages, the faith reflections, the art and music pauses, the evening
  questions and the list of Will's apps. Each rotates by date. On this day comes from Wikimedia's feed.
- **The library.** `today-cards.js` is the plain-English who's who (thinkers, economists, politicians,
  political ideas, maths and science, elements, the body). Today joins it to LULL's own philosophy,
  economics and politics data, so every name LULL knows can be quizzed.
- **Goals and ticks.** `today/coach/` is the Daily Coach module (goals, the next-app nudge, ticks for
  every app, food and activity). Today adds two of its own items: Today's 5 and the reflection.
- **Storage.** Progress is kept under `lull.today` and `lull.today.days`, so LULL's Progress backup
  carries it. The coach keeps `daily-coach-v1` and `daily-coach-snap`, which the backup does not include.

## Development

LULL is a static site with no build step. Files loaded with a `?v=` content hash in `index.html` (the first 12 characters of the file's SHA-256) are cached permanently by the service worker (`sw.js`), so update the hash whenever such a file changes. The Earth atlas files are listed in `lullDataGroups` in `index.html`. The learner profile lives in `profile.js`, which loads before `research-deck.js`; the deck reports activity to it through `learner()` and connects totals and navigation in `connectLearnerProfile()`. It stores its own record in `lull.profile` and reads investigation progress from the existing `lull.field.*` and `lull.quen.*` saves.

The mass spectrometer bench lives in `mass-spec.js`, which loads before `research-deck.js` and is mounted as a Physics bench (`massSpectrometer(panel)`) using the deck's shared bench helpers.

New stations are listed in `lazyStations` in `research-deck.js` and load their files (listed in `lullDataGroups`) the first time they open. Each registers itself on `globalThis.lullStations` and draws through `station-gl.js`, a small shared WebGL renderer with a Canvas 2D fallback.

The globe's relief is drawn with WebGL, with the original Canvas 2D renderer as the fallback where WebGL is unavailable. Add `?renderer=canvas` to the address to force the fallback when comparing the two.

To run the smoke tests: `npm install`, `npx playwright install chromium`, then `npm test`.

Historical borders in `history-data.js` are simplified from [historical-basemaps](https://github.com/aourednik/historical-basemaps) by André Ourednik and contributors, licensed under the GNU GPL v3; `tools/build-history-data.py` rebuilds the file from the upstream GeoJSON.
