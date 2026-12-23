# Course Shell Notes (`gemini/course-shell`)

Design choices, verification notes, and the exact sentence grounding for every recall check in the **Engines** course (`One second inside an engine`).

---

## Design and Implementation Decisions

1. **Book-first layout matching `home.html`**
   - `course.html` loads `observatory.css` and `observatory-nav.js`, so every font (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`, and `Cormorant Garamond` / `Source Serif 4` on light paper themes) and all six Lull themes work seamlessly.
   - To keep the course page quiet and book-like, `course/course.css` uses flat theme surfaces with zero CSS gradients, zero emoji, zero card grids, and hides the shared bar's study-streak readout on `course.html`.
   - At 390 px (phone first), the opening spread shows the title, one honest sentence, the large Continue control naming the exact chapter you are up to, the cutaway engine plate, and the quiet due line above the bottom tab bar. At 1280 px, the opening spread sits in two columns like a book title spread, followed by a marginalia layout (`230 px` section column beside a single ~700 px reading path) with right-aligned reading times and statuses.
   - All typography and key spacing in `course/course.css` use `rem` units so browser large-text preferences scale the layout cleanly without horizontal overflow.
   - Light paper themes (`Museum & Atlas`, `Old Atlas`) use darkened semantic status colours (`#255a3c` and `#8e2c1a`) so every label stays above 5.4:1 contrast across both dark and light themes (minimum measured contrast: **7.23:1** in Night Sky, **5.44:1** in Museum & Atlas).

2. **Lead image (`course/lead-engine.webp`)**
   - Extracted from `origin/gemini/petrol-engine:docs/art/petrol-engine/phone-cut-open.png` and cropped to the cutaway 3D engine still (`736 × 540`) without the phone viewport HUD overlays or controls, saved as WebP at **59 KB** (well under the 200 KB limit). No images were generated.

3. **Reading time and one-line hooks**
   - Reading times are computed directly from word counts in `course/sample-story.json` at **200 words per minute** (calm adult technical reading speed), rounded to whole minutes with a 1-minute floor (`3 min read` for each of the 5 chapters and 3 cases, `1 min read` for each of the 10 "Use it" notes).
   - Every item's one-line hook is taken verbatim from its own text (`paragraphs[0].text` for chapters, `opening` for cases, `means` for "Use it" notes; short opening sentences under 70 characters include the following sentence up to 155 characters, matching `almanac-today.js`).

4. **Lesson links and missing/offline fallback reader**
   - Chapter links point to `wings/engines/petrol-engines/lesson/index.html?chapter=<chapter id>`.
   - On load (and when offline), `course/course.js` probes whether that lesson file is present. When it is missing or the browser is offline, opening any chapter opens the built-in plain reader using `course/sample-story.json`, letting the learner read every chapter, work through the interactive checks and causes of all three cases, inspect every "Use it" note, and mark items finished.
   - Deep links of the form `course.html?course=engines&lesson=petrol-engine&chapter=<id>` open the requested chapter (or case/note). `petrol-engines` is accepted as a lesson alias so callers using either singular or plural share the exact same `lull.course` record. Any unknown course, lesson, or chapter id falls back calmly to the Engines course page with a dismissible notice.

5. **Device progress (`course/progress.js`) and recall schedule**
   - Stored under `lull.course` in `localStorage`. Missing, truncated, primitive, array, or half-corrupted saves never throw; `lullCourse.wasCorrupted()` lets the UI show a quiet recovery notice, and the next write (or clicking "Start fresh") repairs storage.
   - Reopening a finished chapter never demotes it back to `started`.
   - `lullCourse.next('engines')` resumes the most recently opened `started` chapter first, then the next unread chapter in path order, then unfinished cases, and finally offers a clean revisit of Chapter 1 once everything is finished.
   - Finishing a chapter schedules a 3-part recall check at **2, 7, and 21 days** (cases and "Use it" notes do not clutter the chapter recall queue).
   - **Self-marking transitions**:
     - `Got it` on all 3 parts advances along `2 → 7 → 21` days and completes the chapter's recall ladder after the 21-day check.
     - `Nearly` (if no part was `Not yet`) repeats the current interval (`2 → 2`, `7 → 7`, `21 → 21`) for another calm pass.
     - `Not yet` on any part resets the chapter to **2 days** and presents a direct link back to that exact chapter right on the summary screen.
   - Date override `?today=YYYY-MM-DD` is strictly validated (impossible calendar dates such as `2026-02-31` are ignored) and uses UTC calendar arithmetic so daylight-saving transitions never shift due dates.

---

## Recall Checks and Grounding Sentences

Every check below uses **only** facts present in its own chapter of `course/sample-story.json` (copied from `origin/grok/petrol-story:wings/engines/petrol-engines/story/story.json`). Each chapter has two explain/predict prompts and one chain-of-events ordering prompt (15 checks in total).

### Chapter 1: The key (`the-key`)

| Check ID | Kind | Prompt | Grounding sentence(s) in `the-key` |
| --- | --- | --- | --- |
| `the-key-1` | Explain / predict | You turn the key and hear a click, and the engine does not turn. What is making that click, and why did the engine not turn? | Para 3: *"The key does not pour that burst straight into the starter. It sends a small current to a starter relay, a switch whose coil turns magnetic and closes the heavy circuit the starter needs. If the battery cannot supply enough voltage, you hear a click and the engine does not turn. The click is the starter being asked to work, and the battery failing to answer with enough current."* |
| `the-key-2` | Explain / predict | A car started easily on a warm evening, then struggles on a cold morning after a week of short trips. What are the two things the cold does, and why did short trips matter? | Para 4: *"Cold slows the chemical reactions inside the battery, so the battery supplies less power just when the starter asks for the most. Cold also thickens the engine oil, and thicker oil makes the engine harder to turn over."* Para 6: *"The alternator, a generator driven by the running engine, supplies the lights and pushes current back into the battery, replacing what the start used. Short trips leave the alternator too little time to do that, so a battery can manage yesterday's drive and still be too weak for the next cold morning."* |
| `the-key-3` | Put in order | Put the steps from turning the key to recharging the battery in order. | Para 3: *"It sends a small current to a starter relay, a switch whose coil turns magnetic and closes the heavy circuit the starter needs."* Para 2: *"The starter motor is the electric motor that turns the engine over for those first turns. It needs a large, brief burst of current, more than the lights ask for, and the battery is built to give that burst."* Para 6: *"The alternator, a generator driven by the running engine, supplies the lights and pushes current back into the battery, replacing what the start used."* |

### Chapter 2: One cylinder (`one-cylinder`)

| Check ID | Kind | Prompt | Grounding sentence(s) in `one-cylinder` |
| --- | --- | --- | --- |
| `one-cylinder-1` | Explain / predict | A valve stays open as the piston rises to compress the mixture. What happens to the mixture, and why can the burn no longer push properly? | Para 4: *"Because an open chamber cannot hold the push the burn is about to make. Valves, the flaps that open and close the paths in and out, shut. Only then does the rising piston compress the trapped mixture. Leave a valve open and the rising piston shoves the mixture back out, and the burn would have nothing sealed in to press against."* |
| `one-cylinder-2` | Explain / predict | Instead of burning steadily across the cylinder from the spark, the fuel lights on its own ahead of the flame. What is this called, and what does it risk? | Para 6: *"Because the spark starts a flame, and the flame burns steadily across the cylinder instead of setting the whole mixture off at once. ... Fuel that lights on its own, ahead of the flame, is knock, and the pressure spike it makes can damage parts."* |
| `one-cylinder-3` | Put in order | Put the four strokes of one cylinder in order, starting with a fresh breath. | Para 2: *"The piston draws fuel and air in, squeezes them, is driven down by the burn, and pushes the leftovers out."* Para 3: *"On the intake stroke the piston moves down and pulls fuel and air in. Petrol arrives as a fine mist from the injectors..."* Para 4: *"Valves, the flaps that open and close the paths in and out, shut. Only then does the rising piston compress the trapped mixture."* Para 6: *"Because the spark starts a flame, and the flame burns steadily across the cylinder... Burning the compressed mixture raises temperature and pressure, and the expanding gas drives the piston down."* Para 8: *"The piston rises and pushes that gas out through an open valve..."* |

### Chapter 3: Several cylinders and a heavy wheel (`cylinders-and-flywheel`)

| Check ID | Kind | Prompt | Grounding sentence(s) in `cylinders-and-flywheel` |
| --- | --- | --- | --- |
| `cylinders-and-flywheel-1` | Explain / predict | Why do a multi-cylinder engine's cylinders fire one at a time in a set order rather than all together for one huge shove? | Para 1: *"The cylinders fire one at a time, in a set order, rather than all at once, so another cylinder can be on its power stroke while the first is getting ready."* Para 2: *"Because a single shared explosion would hit the crankshaft once and then leave it waiting through the same empty strokes. Firing in order spaces the power strokes out. ... What changes is how often a push arrives, so the waits between shoves grow shorter and the spin grows less ragged."* |
| `cylinders-and-flywheel-2` | Explain / predict | A worn spark plug stops one cylinder from burning properly. Why does the engine run roughly even with a heavy flywheel on the crankshaft? | Para 4: *"A heavy flywheel on the crankshaft stores rotational energy from each firing and smooths the pulses out. It is not making extra power."* Para 7: *"If fuel in one cylinder fails to burn properly, that cylinder misfires and misses its push. Worn spark plugs can cause that misfire, along with hard starting and rough running. The firing order is still there, but one shove is absent, and the flywheel cannot invent a push that never happened. The beat you hear as roughness is a gap the flywheel could not fill."* |
| `cylinders-and-flywheel-3` | Put in order | Put the chain from pressing the accelerator to a higher reading on the rev counter in order. | Para 6: *"Pressing the accelerator opens the throttle, and more air and fuel enter the cylinders. More mixture, burned in the same way, lets the crankshaft speed up. The flywheel still smooths the pulses, but the pulses arrive more often because the whole cycle is repeating faster."* Para 3: *"Each piston moves up and down. The crankshaft converts that straight motion into rotary motion..."* Para 5: *"The rev counter is showing that beat, not the speed of the road. It measures how fast the crankshaft is spinning, in revolutions per minute, and the dial is marked in thousands."* |

### Chapter 4: Where the energy goes (`where-energy-goes`)

| Check ID | Kind | Prompt | Grounding sentence(s) in `where-energy-goes` |
| --- | --- | --- | --- |
| `where-energy-goes-1` | Explain / predict | After a coolant leak, the temperature gauge no longer looks high. Why can that reading mislead you? | Para 8: *"The temperature gauge shows how hot the coolant is. After a leak, that gauge can mislead if the sensor is no longer in liquid."* |
| `where-energy-goes-2` | Explain / predict | You switch off a hot engine and think about loosening the radiator cap to check the level. What happens if you open it, and why? | Para 9: *"Never remove the radiator cap or the coolant reservoir cap while the engine is hot. The cooling system stays under high pressure, and the temperature can rise after the engine is switched off, so boiling coolant and steam can spray out and cause severe scalds. The pressure is what keeps very hot coolant liquid, and releasing it makes the coolant boil violently into steam."* |
| `where-energy-goes-3` | Put in order | Put the path that carries waste heat from the burning cylinders out to the outside air in order. | Para 2: *"Most of the burn becomes waste heat, and the exhaust and cooling system must carry it away or the metal will not stay within safe limits."* Para 6: *"The engine carries heat away in coolant. ... A water pump pushes it through passages around the chambers where fuel burns."* Para 7: *"Hot coolant has to give its heat up in the radiator, where fins let passing air take it. When the car crawls, a fan forces air through those fins. A thermostat keeps coolant out of the radiator until the engine is warm, then holds the temperature steady."* |

### Chapter 5: To the wheels and out of the tailpipe (`wheels-and-tailpipe`)

| Check ID | Kind | Prompt | Grounding sentence(s) in `wheels-and-tailpipe` |
| --- | --- | --- | --- |
| `wheels-and-tailpipe-1` | Explain / predict | A petrol car has a catalytic converter and the garage door is open. Why is it still deadly to leave the engine running inside? | Para 5: *"The converter does little while the engine is cold, until exhaust heat brings it up to temperature."* Para 6: *"Carbon monoxide is the pollutant that makes a closed garage deadly. It is produced when petrol burns incompletely, and you cannot see it, smell it or taste it. When it is breathed in, it competes with oxygen and binds to haemoglobin in the blood at least 200 times as strongly as oxygen, so the blood carries less oxygen. Never leave a petrol car running inside a garage, even with the garage door open. Carbon monoxide can build up there, and breathing it can kill within minutes. The converter cannot make that running car safe indoors."* |
| `wheels-and-tailpipe-2` | Explain / predict | Why is a flashing check engine light treated as urgent compared with a steady one? | Para 7: *"A steady check engine light usually allows limited careful driving before a mechanic is booked. A flashing check engine light is urgent, because it can mean a misfire, and unburned fuel can damage the catalytic converter."* |
| `wheels-and-tailpipe-3` | Put in order | Put the path that carries spin from the crankshaft out to two cornering wheels in order. | Para 1: *"The crankshaft is spinning smoothly, but the wheels cannot simply copy its speed. ... The gearbox changes that ratio between engine and wheels."* Para 2: *"Changing the ratio also changes the turning force, which is called torque. A low gear turns the wheels more slowly and gives them more torque, which helps when the car is starting or climbing. A high gear turns the wheels faster and gives less torque, which suits steady cruising. In a manual car the clutch breaks the flow of power while that change is made. An automatic uses a torque converter, which passes the turning force through fluid and lets the car stop without stalling the engine."* Para 3: *"A differential sits between the drive axles and lets that happen. Without it, the two wheels would be tied to one speed while the corner asked for two."* |

---

## Screenshots Included

Phone (`390 × 844`) and desktop (`1280 × 900`) screenshots in this directory:

- `first-visit-phone.png`, `first-visit-desktop.png`
- `halfway-phone.png`, `halfway-path-phone.png`, `halfway-desktop.png`
- `all-finished-phone.png`, `all-finished-desktop.png`
- `check-due-phone.png`, `check-due-desktop.png`
- `recall-check-phone.png`, `recall-check-desktop.png`
- `recall-order-phone.png`, `recall-order-desktop.png`
- `broken-save-phone.png`, `broken-save-desktop.png`
- `offline-lesson-phone.png`, `offline-lesson-desktop.png`
- `paper-theme-phone.png`, `paper-theme-desktop.png` (Museum & Atlas theme check)

---

## Honest Assessment: What Is Weakest

1. **External lesson hand-off is probed, not yet tested against the live 3D lesson.** Because `wings/engines/petrol-engines/lesson/index.html` is being built on another branch tonight, the live navigation path into that page is verified by URL format and `HEAD` probe logic, while interactive clicks here exercise the plain-text fallback reader. Once that branch merges, the lesson page will need to load `course/progress.js` (or call `globalThis.lullCourse.open` / `finish`) so progress stays in sync both ways.
2. **Dark 3D cutaway image against light paper themes.** `course/lead-engine.webp` is rendered on a deep observatory-navy backdrop (`#0b1324`), so in `Museum & Atlas` and `Old Atlas` it sits inside a framed dark plate rather than ink-on-parchment. It still reads cleanly as an inset technical plate, though a light-ground render would integrate even more softly in light themes.
3. **Long "Use it" list at the bottom.** All ten roadside notes are shown in full so nothing is hidden or locked, which makes the page fairly tall on a 390 px phone; adding a subtle jump link or compact filter once a second lesson arrives would help keep the bottom index easy to scan.
4. **Offline cold start without prior service-worker visit.** If the user opens `course.html` while already online and then loses connection, clicking any chapter opens the built-in plain reader smoothly. A completely cold offline first load still relies on `sw.js` caching `course/courses.json` and `course/sample-story.json` from a prior visit (since `sw.js` was intentionally left untouched).
