# Station prompts

Copy one block at a time. The rules live in [station-rulebook.md](station-rulebook.md), so the prompts stay short. These are written for round 1 (Circuits, The power grid, Sending information). For a later round, change the folders and the round number. Once the rulebook is on `main`, Claude's branch for the round is named in place of `claude/lull-rulebook-g7dbcr`.

## 1. Research: Gemini, one fresh chat a station

Round 1 used longer prompts, because the rulebook wasn't on `main` yet. From round 2, fill in the four gaps:

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md first and follow it. You are the researcher.

Create the branch research-<STATION ID> from main. Add one file and touch nothing else: wings/<WING ID>/<STATION ID>/pack.json

Station: <NAME>, five lessons, starting from things a reader meets in daily life:
<FIVE LESSON IDEAS, ONE A LINE>

Open every page you cite. Real facts only: no ship, no Quen, no aliens, no made-up plots.
Run node tools/stations.mjs check <STATION ID> and fix what it says. Commit and push. Do not merge.
Then give me the branch link, the number of facts and what you left out. If you can't push, print the file in full.
```

## 2. Write: Grok, one prompt for all the stations

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/stations-round-1 from claude/lull-rulebook-g7dbcr. Write five lessons for each of these three stations, from the pack.json in its folder:
1. wings/electrical/circuits/lessons.json (theory: physics-3)
2. wings/power/power-grid/lessons.json (theory: physics-3, physics-5)
3. wings/signals/sending-information/lessons.json (theory: physics-2)

If a pack.json is missing, skip that station and tell me.
Use only facts in that station's pack, and list the fact ids on every step and question. Start each lesson with something the reader has seen or used, then explain it. Licensed work gets "how it works", never "how to". Never say or imply that a safety switch stops every electric shock. No ship, no Quen, no aliens, no made-up plots.

Add only those three files. Run node tools/stations.mjs check circuits power-grid sending-information and fix what it says.
Commit and push after each station. Do not merge. Then give me the branch link and anything a pack was missing.
```

### Round 2: engines, one Grok prompt a station

The three packs are checked and on `claude/lull-rulebook-g7dbcr`. Each prompt has its own branch and file, so all three can run at once. Two lessons from round 1 are built in: no more than two numbers in a step, and a reason whenever a sum and a stated limit differ.

**Petrol engines**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-petrol-engines from claude/lull-rulebook-g7dbcr. Write five lessons for the Petrol engines station from the facts in wings/engines/petrol-engines/pack.json. Add one file and touch nothing else: wings/engines/petrol-engines/lessons.json (theory: physics-3, physics-7, chemistry-3)

Use only facts in that pack, and list the fact ids on every step and question. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Show a worked sum one stage at a time. If two figures differ, say why in the same step: for example, petrol holds 32 to 35 megajoules a litre because there are two ways of measuring it, and the worked sum uses 32.
Safety: keep the carbon monoxide and hot radiator warnings plain and complete. Explain how things work, never how to repair them, and end any fault at "take it to a mechanic".
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check petrol-engines and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

**Jet engines**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-jet-engines from claude/lull-rulebook-g7dbcr. Write five lessons for the Jet engines station from the facts in wings/engines/jet-engines/pack.json. Add one file and touch nothing else: wings/engines/jet-engines/lessons.json (theory: physics-1, physics-7)

Use only facts in that pack, and list the fact ids on every step and question. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Show a worked sum one stage at a time. If two figures differ, say why. For example, spread the bypass sum over two steps: first that 10 parts go around the core for every 1 that goes through it, then that this makes 90.9% of all the air.
Safety: say what the safety rules require, never that flying has no risk. Name Rolls-Royce in the sentence whenever you use its figures for the Trent 1000.
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check jet-engines and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

**Electric drive**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-electric-drive from claude/lull-rulebook-g7dbcr. Write five lessons for the Electric drive station from the facts in wings/engines/electric-drive/pack.json. Add one file and touch nothing else: wings/engines/electric-drive/lessons.json (theory: physics-3, physics-5)

Use only facts in that pack, and list the fact ids on every step and question. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Show a worked sum one stage at a time. The 20 kilowatt-hours per 100 kilometres is an example, so say "suppose". If a sum and a stated limit differ, say why in the same step.
Safety: high-voltage car parts, home chargers and overhead wires get "how it works", never "how to". Work on them is for trained or licensed people, and overhead wires are always treated as live.
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check electric-drive and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

### Round 3: car problems, one Grok prompt a station

The three packs are checked and on `claude/lull-rulebook-g7dbcr`. Each prompt has its own branch and file, so all three can run at once.

**A car that won't start**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-wont-start from claude/lull-rulebook-g7dbcr. Write five lessons, with four questions each (20 in all), for the station "A car that won't start" from the facts in wings/car-problems/wont-start/pack.json. Add one file and touch nothing else: wings/car-problems/wont-start/lessons.json (theory: physics-3, physics-5, chemistry-3)

Use only facts in that pack, and list the fact ids on every step and question. Many facts hold three or four points, so use one or two in a step and leave the rest. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Name the carmaker or motoring club in the sentence whenever the fact does.
Wrong answers must be believable to a newcomer and still clearly wrong. No silly ones.
Safety: explain how things work, never how to repair them, with no repair steps at all. Brakes, steering, airbags and high-voltage faults end at "take it in". The jump-starting lesson explains why each safety rule exists. It is not a set of steps: never number the clamps or tell the reader to connect anything. High-voltage parts are never touched, and every high-voltage fault ends at a qualified technician.
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check wont-start and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

**Warning lights**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-warning-lights from claude/lull-rulebook-g7dbcr. Write five lessons, with four questions each (20 in all), for the station "Warning lights" from the facts in wings/car-problems/warning-lights/pack.json. Add one file and touch nothing else: wings/car-problems/warning-lights/lessons.json (theory: physics-3, physics-5, chemistry-3)

Use only facts in that pack, and list the fact ids on every step and question. Many facts hold three or four points, so use one or two in a step and leave the rest. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Name the carmaker or motoring club in the sentence whenever the fact does.
Wrong answers must be believable to a newcomer and still clearly wrong. No silly ones.
Safety: explain how things work, never how to repair them, with no repair steps at all. Brakes, steering, airbags and high-voltage faults end at "take it in". Red means stop safely, and say so plainly for oil pressure, overheating and brakes. Brake, steering, airbag and high-voltage lights end at "stop safely and take it in". Never tell the reader to clear a code, unplug a battery or reset a light.
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check warning-lights and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

**Overheating**

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/station-overheating from claude/lull-rulebook-g7dbcr. Write five lessons, with four questions each (20 in all), for the station "Overheating" from the facts in wings/car-problems/overheating/pack.json. Add one file and touch nothing else: wings/car-problems/overheating/lessons.json (theory: physics-3, physics-7, chemistry-6)

Use only facts in that pack, and list the fact ids on every step and question. Many facts hold three or four points, so use one or two in a step and leave the rest. Start each lesson with something the reader has seen, heard or used, then explain it in plain English for a newcomer. Read the pack's left_out list too, and don't put anything from it back in.

Numbers: no more than two in a step. Name the carmaker or motoring club in the sentence whenever the fact does.
Wrong answers must be believable to a newcomer and still clearly wrong. No silly ones.
Safety: explain how things work, never how to repair them, with no repair steps at all. Brakes, steering, airbags and high-voltage faults end at "take it in". Keep the hot radiator cap, steam and fan warnings whole. Keep the coolant poisoning warnings whole for people and for pets, with 13 11 26 and Triple Zero (000) exactly as the facts give them. Burn first aid is 20 minutes of cool running water, with no ice or creams.
No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check overheating and fix what it says, including the "look" notes. Commit and push. Do not merge and do not open a pull request. Then give me the branch link and anything the pack was missing.
```

### Round 4: brake noises, tyres and servicing, one Grok prompt

The three packs are checked and on `claude/lull-rulebook-g7dbcr`. One prompt covers all three stations, on one branch.

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/stations-round-4 from claude/lull-rulebook-g7dbcr. Write three stations, one after the other. Each has five lessons with four questions each (20 questions a station). Add these three files and touch nothing else:
1. Brake noises: wings/car-problems/brake-noises/lessons.json (theory: physics-1, physics-3, physics-7)
2. Tyres: wings/car-problems/tyres/lessons.json (theory: physics-1, physics-7, chemistry-7)
3. Servicing: wings/car-problems/servicing/lessons.json (theory: physics-1, chemistry-3, physics-3)

Facts
- Use only the facts in the pack.json beside each file, and list the fact ids on every step and question. Many facts hold three or four points, so use one or two in a step and leave the rest.
- Read each pack's left_out list too, and don't put anything from it back in.
- When a fact names a club, carmaker, agency or state, name it in your sentence. One club's advice is not a rule for everyone.
- No more than two numbers in a step.

Writing
- Start each lesson with something the reader has seen, heard or used, then explain it in plain English for someone who has never opened a bonnet.
- Explain every car word the first time each lesson uses it, in a few words in the same sentence: caliper, rotor, master cylinder, hydraulic, contact patch, sidewall, aspect ratio, aquaplaning, crankshaft, viscosity, lien and the rest. Readers can open any lesson first, so explain it again in a later lesson.
- Plain wording. Write "have it towed to a mechanic" or "book it in with a mechanic", never "take it in".
- No ship, no Quen, no aliens, no made-up plots.

Questions
- Ask only about something that lesson teaches in its steps.
- Wrong answers must be believable to a newcomer, about as long as the right one, and still clearly wrong. No silly ones. Don't let the right answer stand out as the longest or most careful.

Safety
- Every warning says three things: what the danger is, why it happens, and what to do.
- Explain how things work, never how to repair, lift or change anything. No repair steps at all.
- Brakes: weak, soft or sinking brakes mean don't drive the car, have it towed to a mechanic. Keep two pieces of advice apart: with working ABS in a hard stop, hold the pedal down and steer, and don't pump; pumping is only for a pedal that has failed. Keep the brake failure advice whole and in order: pump, handbrake gradually, lower gear, then stop and don't drive on.
- Tyres: a bulge, deep cut or showing cords means the tyre must be replaced at a tyre shop. In a blowout: firm grip, ease off the accelerator, no sudden braking. Don't teach wheel changing or using a jack. Name the state when you give a tread rule, and give 1.5 mm as the legal minimum, never as a safe target.
- Servicing: never get under a car held up only by a jack, and never open a hot radiator cap. High-voltage work is for trained technicians only. The lesson on quotes and bills is general information, not legal advice: say so in the lesson, say which agency or state says each thing, and end at the reader's state consumer protection agency.

Run node tools/stations.mjs check brake-noises tyres servicing and fix what it says, including the "look" notes. Commit after each station, then push. Do not merge and do not open a pull request. Then give me the branch link and anything the packs were missing.
```

### Round 5: steam, diesel and two-stroke engines, one Grok prompt

The three packs are checked and on `claude/lull-rulebook-g7dbcr`. One prompt covers all three stations, on one branch.

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md and docs/lesson-rules.md on the branch claude/lull-rulebook-g7dbcr first, and follow them. You are the writer.

Create the branch grok/stations-round-5 from claude/lull-rulebook-g7dbcr. Write three stations, one after the other. Each has five lessons with four questions each (20 questions a station). Add these three files and touch nothing else:
1. Steam engines: wings/engines/steam-engines/lessons.json (theory: physics-1, physics-3, physics-7)
2. Diesel engines: wings/engines/diesel-engines/lessons.json (theory: physics-3, physics-7, chemistry-7)
3. Two-stroke engines: wings/engines/two-stroke-engines/lessons.json (theory: physics-1, physics-3, chemistry-3)

Facts
- Use only the facts in the pack.json beside each file, and list the fact ids on every step and question. Many facts hold three or four points, so use one or two in a step and leave the rest.
- Read each pack's left_out list too, and don't put anything from it back in.
- When a fact names a club, agency, museum or manual, name it in your sentence, and only for what that fact says it said. Where two of them differ, follow one and name it.
- Keep the year when a fact has one, above all for the world's electricity (steam F35) and the 2016 forecast (two-stroke F33).
- No more than two numbers in a step.

Writing
- Start each lesson with something the reader has seen, heard or used, then explain it in plain English for someone who has never looked inside an engine.
- Write whole sentences with a subject and a verb, never clipped ones.
- Explain every engine word the first time each lesson uses it, in a few words in the same sentence: piston, cylinder, crankshaft, stroke, condenser, vacuum, turbine, compression ratio, governor, turbocharger, common rail, AdBlue, port, crankcase, scavenging and the rest. Readers can open any lesson first, so explain it again in a later lesson.
- Say plainly that James Watt did not invent the steam engine, and that the kettle story is most likely a myth.
- No ship from the old app, no Quen, no aliens, no made-up plots. Real ships and trains from the packs are fine.

Questions
- Ask only about something that lesson teaches in its steps.
- Wrong answers must be believable to a newcomer, about as long as the right one, and still clearly wrong. No silly ones, and never use another source's real advice as a wrong answer. Don't let the right answer stand out as the longest or most careful.

Safety
- Every warning says three things: what the danger is, why it happens, and what to do. Keep the pack's warnings whole, over two steps if one is too long.
- Explain how things work, never how to run, repair, tune or adjust anything. Leave out how to operate a boiler, any oil and petrol mixing ratio, carburettor settings and anything about removing or bypassing emission controls.
- Steam: boilers can explode, and in Australia running one is licensed work. Say so.
- Diesel: for the wrong fuel, or AdBlue in the diesel tank, the reader does not start the engine or turn on the ignition. For the wrong fuel, write "have it towed to a mechanic", never "take it in". Never suggest siphoning or draining a tank yourself. Say that diesel exhaust can cause cancer, and where it builds up.
- Two-stroke: never run a petrol engine in a shed, garage or any closed-in space, because of carbon monoxide. Give the fresh air and urgent medical help advice in the same lesson. For noise, say the hearing damage is permanent and give the pack's advice on hearing protection.

Run node tools/stations.mjs check steam-engines diesel-engines two-stroke-engines and fix what it says, including the "look" notes. Commit after each station, then push. Do not merge and do not open a pull request. Then give me the branch link and anything the packs were missing.
```

## 3. Check: Gemini, a fresh chat that did none of the research

In round 1 Grok wrote each station on its own branch, so Claude gathered the lessons on its branch and the check starts there.

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md on the branch claude/lull-rulebook-g7dbcr first and follow it. You are the checker. You did not write any of this, so trust none of it.

Create the branch gemini/check-round-1 from claude/lull-rulebook-g7dbcr. For each station below, read pack.json and lessons.json, open the source of every fact the lessons use, and write check.json in the same folder:
1. wings/electrical/circuits/
2. wings/power/power-grid/
3. wings/signals/sending-information/

Flag problems only. Never rewrite, add or fix anything. Look for sources that don't say it, claims or examples told as fact, steps that say more than their fact, questions with two right answers, any "how to" on licensed work, and anything a newcomer wouldn't follow. Flag any ship, Quen, aliens or made-up plots.

Add only those three check.json files, with "answer" left empty. Run node tools/stations.mjs check circuits power-grid sending-information.
Commit and push. Do not merge. Then give me the branch link and the number of flags for each station.
```

## 4. Fix: Grok

```
Repo: github.com/woeman/lull. Read docs/station-rulebook.md on the branch gemini/check-round-1 first and follow it. You are the fixer.

Create the branch grok/fixes-round-1 from gemini/check-round-1. Answer every flag in the check.json of:
1. wings/electrical/circuits/
2. wings/power/power-grid/
3. wings/signals/sending-information/

Fix the text in lessons.json, then fill in the flag's "answer", starting with "fixed:", "kept:" or "needs pack:". If a fact is wrong, take it out of the lesson. Don't add new facts, edit pack.json, delete a flag or change anything else in check.json. No ship, no Quen, no aliens, no made-up plots.

Run node tools/stations.mjs check circuits power-grid sending-information and fix what it says.
Commit and push. Do not merge. Then give me the branch link and any flag you kept or couldn't fix.
```
