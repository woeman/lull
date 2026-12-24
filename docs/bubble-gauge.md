# Bubble Gauge

A daily section on Lull's Home (Today) and in Gaffa. It asks whether AI is in a bubble, shows five gauges, and ends with one verdict.

## How a colour is decided

Each gauge asks the same two questions. **Is it puffed up?** and **Is air coming out?** No to both is Steady (green), yes to one is Watch (amber), yes to both is Warning (red). If either answer is missing or out of date, the gauge shows No reading (grey) and says why.

| Gauge | Puffed up: yes when | Air coming out: yes when |
|---|---|---|
| Spending | Microsoft, Alphabet, Amazon and Meta spend more on building than the cash their businesses make | two of the four cut their plans, or one cuts by a tenth or more |
| Chips | a few very large buyers make up more than a third of Nvidia's sales | Nvidia expects to sell less next quarter than last |
| Funding | AI takes more than half the money going into young companies | a leading AI lab has to cut the size or price of its fundraising |
| Loans | Oracle spends more than the cash its business makes | the extra interest Oracle pays is up by half or more in about six months |
| Sales | the two biggest labs sell less than a quarter of what the big four spend on building | the two labs' sales grow by less than a tenth in about three months |

The cut-offs are our own choices, not an official test. The page shows each rule beside its answer.

The verdict counts the yes answers. It needs at least 8 of the 10.

| Verdict | Puffed up | Losing air |
|---|---|---|
| Shakeout | any | 4 or 5 |
| Wobble | 3 or more | 2 or 3 |
| Frenzy | 3 or more | 0 or 1 |
| Settling | 0 to 2 | 2 or 3 |
| Calm | 0 to 2 | 0 or 1 |

Rules, economists, past booms, angles and plain-word meanings are all in `tools/bubble-bank.mjs`.

## The readings, and keeping them fresh

`data/daily/bubble-ledger.json` holds the ten readings, plus a calmer-side line for each gauge (`other`). Each has its figures (`v`), a sentence (`say`), its period (`when`), the date it describes (`asOf`), its sources, and `until`, the last day it may be used. After that the gauge goes grey by itself. Nothing old is passed off as new.

Two are read by the job: the four companies' spending and cash (from their filings at the US regulator, about three weeks after a quarter ends) and the Chicago Fed's credit index (weekly, from FRED). The other readings are checked by a person or by Claude, about once a month:

1. Run `node tools/bubble-gauge.mjs status`. It lists each reading and the day it runs out.
2. Read the newest figure at its source: company results, Crunchbase's monthly count, and reports of a lab's fundraising, sales or borrowing costs.
3. Change `v`, `say`, `when`, `asOf`, `until` and `sources` together. Monthly figures last about two and a half months, quarterly ones until about three weeks after the next results.
4. Run `node tests/bubble-gauge-check.mjs`.

Two spread series on FRED, from ICE and Moody's, may not be republished, so they are not used.

## The morning job

The last two steps of `.github/workflows/daily-news.yml` run after the news has been saved and published. They have their own time limits and cannot fail the news.

1. Read the ledger and work out the colours and the verdict by rule.
2. Link a gauge to one of today's stories only when that story is about AI and about that gauge. Loans also shows the US 10-year yield from the numbers on Home.
3. Give each gauge one of seven ways to come at it, a different one for each gauge and a week before the same one returns. Pick the economists who have been away longest.
4. Ask Gemini for the five short lines and the takeaway, then ask it to check them against the evidence. Usually two requests, at most six, on the free `GEMINI_API_KEY`. The paid key is never used.
5. Refuse a line with a figure that is not in its evidence, a figure with no month or quarter, advice, a prediction, the wrong economist, or too much in common with the last 14 days. It gets one more try, then a plain line written by rule takes its place.
6. Save `bubble.json` (the page), `bubble-log.json` (the last 45 days, to avoid repeats) and the ledger.

If the whole thing fails, the last gauge stays with its own date on it. After seven days it is hidden.

## The page

`bubble-art.js` and `bubble-art.css` hold the lettering, the dials and the safe reader. Gaffa has its own copies (`js/bubble-art.js`, `css/bubble-art.css`), so change both. `bubble-gauge.js` and `bubble-gauge.css` are Lull's section. It can be switched off under the button that chooses Home's cards.
