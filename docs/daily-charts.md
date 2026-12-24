# Charts and the chart of the day

`charts.html` shows 28 charts of public figures for Australia and the United States. One of them is the **chart of the day**, on Home and at the top of the charts page, told as a surprising true fact. Gaffa shows the same one.

No AI writes, reads or rounds any of it, and nothing here costs money or needs a key.

## Files

| File | What it does |
|---|---|
| `tools/charts/list.mjs` | Every chart: where its figures come from, who owns them, its plain-English words and the range its figures must fall in |
| `tools/charts/facts.mjs` | The fun facts, and the rules for joining a news story |
| `tools/daily-charts.mjs` | Reads the sources, checks them, plans the days and saves the two files below |
| `data/daily/charts.json` | Every chart with its whole history |
| `data/daily/chart-of-the-day.json` | Today and the next five weeks, with thinned copies of the charts they use. Gaffa reads this one |
| `chart-draw.js`, `chart-draw.css` | The drawing. Gaffa keeps copies as `js/chart.js` and `css/chart.css` |
| `chart-day.js`, `charts-page.js`, `charts.css` | The chart of the day and the charts page |
| `tests/daily-charts-check.mjs` | Checks all of the above without going online |

## Where the figures come from

- **Australian Bureau of Statistics, APRA and the Reserve Bank**, all read from the Reserve Bank's statistical tables. All three publish under Creative Commons Attribution 4.0 and ask to be named, which each chart does. The Bureau's own data service was shut until 4 January 2027 when this was built, and the Reserve Bank's tables carry the same figures.
- **US Bureau of Labor Statistics**: its public data service, version 1, which needs no key and allows 25 requests a day. A normal morning uses one. US public domain, with credit asked for.
- **US Treasury**: its daily yield file. A US government work.

Two rules keep other people's figures out:

- **Private figures in Reserve Bank tables.** Each column names its owner in a "Source" row. The reader refuses a column whose owner is not on the chart's list, so figures from Canstar, the ASX, WM/Reuters, NAB or the Melbourne Institute can't get in, even if a table is rearranged.
- **FRED.** Its [terms](https://fred.stlouisfed.org/legal/) do not allow storing its content without written consent, so no chart is read from FRED. The US charts use the agencies that FRED itself gets them from, and link to the matching FRED page.

## Each morning

The *Daily news* job runs `node tools/daily-charts.mjs` straight after the news, so the chart can join one of that day's stories. It has five minutes, and if it fails the news is saved all the same.

Each source stands alone. If one can't be read, or a figure is outside its believable range, dated in the future, older than what is saved, or much of the history has gone missing, the last good figures stay, with their own dates. The page shows the date of every figure.

## The chart of the day

- Each fact builds its own sentence from the figures, and stays silent when they no longer bear it out. "Prices have doubled since 2001" will move to 2002 by itself. "The highest on record" goes quiet if a new record makes the rest of the sentence wrong.
- A fact rests at least 40 days before it returns while there are enough others, and the same chart does not come up two days running.
- Five weeks are planned ahead, so if the job is late or missed there is still a new chart each day.
- **Joining the news.** The default is a fact on its own. A chart joins a story only when the story names the same figure in the same country (`TIES` in `facts.mjs`), and never when someone was hurt or killed. The page then adds "In today's news" and the story's title. It never says one caused the other.

## Adding one

- **A chart:** find the column's Series ID in a Reserve Bank table or on the BLS site, check who owns it and what they allow, add it to `list.mjs` with its words, then run the test.
- **A fact:** add it to `facts.mjs`. Work out every number from the figures, and return nothing when the claim is not true. History that the figures can't prove, such as "in the Great Depression", goes in only with a check that the date is still the one it describes.
- `charts.html?chartday=2027-01-05` and `home.html?chartday=2027-01-05` show the chart planned for that day.
