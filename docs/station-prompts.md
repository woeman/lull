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
