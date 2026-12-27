# Daily news

Each Sydney morning Lull saves four short stories, four market numbers and one line on what to watch. The quick read is the titles, summaries, why lines, spotlight readings, number lines and the watch line. It stays at 350 words or fewer. The long read opens when someone taps a story. It is not counted in those 350 words.

## Topics

One story each, from the last 24 hours where one fits, and from the last seven days where none does.

- **markets:** financial markets and the economy
- **politics:** Australian politics, or world politics that affects Australia
- **tech:** AI and technology
- **insurance:** insurers, premiums, disasters and cover, and regulators such as APRA and ASIC

Pick the most important story in each topic, not a filler. Ask how many people it affects, and how much. Four different events. Nothing covered in the last three days, unless something new has happened. If no honest why line can be written, the story is too small.

How a story is found:

1. Anything Lull ran in the last three days, and any event already used today, comes off the list first.
2. The feeds take turns, so one busy feed can't fill the list. Gemini sees up to 10 candidates from the last 24 hours and 6 older ones for each topic.
3. Gemini names up to four that truly fit, best first, and gives a reason for each one it refuses. A story passed over without a reason gets one more look.
4. The best one is opened and written. If it is a repeat, can't be opened, touches a blocked subject or fails a check, the next one is tried.
5. If a topic is still empty, Lull looks again, up to twice more, at candidates it has not seen yet, then at fitting stories from any other feed. It stops looking when too few Gemini calls are left for the long reads.

The writer and the fact check are both told the day the news site published the story, because the article often leaves it out. An event the article puts on another day must keep that day. The day is saved with the story as `published`.

No check is relaxed to fill a topic. An empty topic is better than a wrong story. A bushfire is not insurance, and an insurance article must mention insurance. The log gives a plain reason for every candidate left out.

Keep the safety rules: blocked subjects, a readable article only, facts only from the source, no copied sentences, Australian spelling, and the fact check that catches made-up or "what if" figures told as real.

## Story fields

The day file is `data/daily/YYYY-MM-DD.json`. Old files with no `stories` list still work. The lead fills the old top-level fields: title, summary, reason, takeaway, source, link, topic and frameworks. `reason` and `takeaway` are the lead's why line.

`stories` holds up to four, lead first. The lead is the biggest of the four. If the lead fails, the next one becomes the lead. If a topic fails after all its tries, save the others. Save no story file only when all four fail. Never put an old story in place of a missing one. A later run keeps the saved lead and story order. `rank` may be saved so that order stays stable.

The day is written in stages, and each finished stage is saved before the next Gemini call:

1. One call chooses the stories. One call writes the short part of every story still missing: title, summary, why, picture, source and link. Each story gets at most 6,000 characters of source text and at most 12 fitting pictures. If a draft fails a check, only the failed stories are rewritten. A fact check follows, and each claim names its topic. A claim blocks only that story, which then gets one rewrite and a second check. The day file is saved even if the long reads and lenses are still missing.
2. The long read is written for each story, lead first, and the file is saved after each one.
3. The eight lenses are written four at a time, so two calls a story, and the file is saved after each story. Lens writing and the lens fact check use `GEMINI_IMAGE_KEY` when that paid key is present, and the free key when it is missing. Each position is 60 to 90 words. Each lens keeps a summary and adds `misses`. If a reply fails a check, only the failed lenses are rewritten. A reading a few words over or under (50 to 100) is kept without another call, and one reading with no fact of its own does not blank its lens. A wrong figure or a US spelling is caught in the lens it sits in, so it costs that lens and not the story's others. A lens that still fails is left out, never shown as filler, and counts as missing. Once every story has had its turn, the missing lenses are tried up to twice more, and a later run tries again. Nothing is saved without its fact check, which reads the lenses one sentence at a time (`checkLenses` in `tools/daily-news.mjs`). A lens may argue and judge, but a made-up fact is refused even inside an argument: a figure or name the article doesn't give, what a real person or agency wants or risks, or a hint of legal, money or safety trouble. The writer, the check and the mending step share that list (`LENS_REFUSED`). Refused sentences are mended once, in one call, and the lenses they sit in are read again. A sentence refused a second time is cut. If that leaves a position under 30 words, the lens is left out and tried again later. The main lens is always one that is written. A lens reply may use up to 24,576 tokens, Gemini's thinking included, and gets 150 seconds, because a long check that is cut off wastes a call. At most 30 paid lens calls a day, retries included, counted in `data/daily/lens-calls.json` before each call. When that limit is reached, the run saves what passed and stops.
4. After the stories are saved, one picture is drawn for each story that is not sad, and then one three-panel comic is drawn if a light story remains. If drawing fails, the page keeps the saved engraving.

A story with no long read or no lenses is still valid. Home shows the short story and leaves out the full-story button. If a story has no lenses, Home shows nothing in their place.

If the four stories and the numbers run past 350 words, the spotlight readings are left out first, last story first, then the watch line, so a story is not lost. Such a spotlight keeps `lens` and `position` and says `trimmed`. A summary aims for 30 words or fewer.

`complete` is true only when every saved story has its short part, its long read and all eight lenses. `missing` lists what is still absent, such as `tech.long` or `insurance.lenses`. A later run fills only the missing parts. It does not stop just because today's file exists, and it does not rewrite a finished part. If Google's free limit is reached, the run saves what passed and finishes without an error.

Each story has:

- `id`: markets, politics, tech or insurance
- `topic`, `title` (under 70 characters), `summary` (one sentence), `why` (one sentence, 25 words or fewer)
- `spotlight`: `{lens, position, text, fits}`, once the lenses exist. `text` is 35 words or fewer. Two stories may share a lens.
- `frameworks`: all eight lenses, once that stage has passed. Each lens has `summary`, `misses` and `positions`. A story may be saved before then. Old files with shorter positions and no `misses` still open.
- `art`: `{file, alt, width, height}`. Alt describes the drawing only.
- `source`, `link`, `lead`
- `long`, when the longer read passes: `{paragraphs, sources, words}`

`watch` is `{text, date, source, link}`: one sentence on one confirmed thing in the next seven days. The link must be one of that day's story links, or the Reserve Bank or Bureau of Statistics calendar. A later run drops a saved watch whose link is not one of those. Leave it out if nothing can be confirmed.

`index.json` keeps the lead's date, title, topic and source, and adds `topics` with the ids saved that day.

## Long read

`paragraphs` is a list of `{heading, text}`. Headings are optional and short. No Markdown or HTML. `sources` lists every article used, each with name and link. `words` is the word count.

Aim for 300 to 450 words. If the sources cannot honestly fill 300, write less. Never pad, and never repeat the summary. Gemini may read up to three public articles on the same event. Every fact, figure, name and quote must come from them. The fact check covers the long read sentence by sentence.

Write in your own words, with at most one short quote, named to its speaker. Where sources disagree, say so. Never invent a scene, a quote, a thought or a detail. No "imagine" passages told as real.

Voice: a witty magazine columnist talking to a smart friend. Dry humour, vivid verbs, short sentences mixed with long ones. The humour comes from the facts themselves: an odd true detail, two figures that sit strangely side by side, or plain understatement. A big number is compared only with another number from the sources, because an invented comparison is refused by the fact check. Open on the strangest or most telling true detail, never on "In a move that" or a summary. Shape: the hook, what happened, how it got here, who wins and who pays, and a last line that is a telling fact. Explain jargon in the same sentence. Australian spelling.

Joke about systems, jargon, money and absurd situations. Never joke about victims, a person's looks, or any group of people, and take no side in politics. If the story involves deaths, injuries or people losing their homes, drop the humour and write plainly and warmly. No "buckle up", "in a world where", "only time will tell", "game changer", rhetorical questions one after another, or exclamation marks.

Make it in two steps: write it, then one strict edit that cuts dull or clichéd lines and anything the sources do not support. If the edit cuts a full draft under 300 words, keep the draft when the draft still passes. If the sources can fill 300 words and the read is still short, ask for a fuller one, and ask once more if it is still short. Then fact-check.

The writer, the editor and the mending step all see the same list of what the fact check refuses (`LONG_REFUSED` in `tools/daily-news.mjs`). The check numbers every heading and sentence, and names the ones it refuses. Only those are changed: first each one is mended once, and after that any sentence still refused is cut. Sentences that passed stay word for word. If the cuts take it under 300 words, one or two paragraphs of unused facts are added. The whole text is checked again after every change, up to five times, and it is saved only when a full check refuses nothing. A true read of 220 to 299 words is kept if there is nothing more to add. Each story leaves at least four Gemini calls for every story still waiting.

If the long read fails, or has not been written yet, save the story without `long`. The reason goes in `data/daily/news-check.json`.

If the source says an approval happened last week, the summary must say last week. A weekday that is not in the source is removed before the story is checked, and a failed short draft may be rewritten twice. West Australia is rewritten to Western Australia. A later run drops a saved short story that fails the source checks or puts a month on the wrong event, and drops a long read that states a quoted figure as if it were a settled fact, copies a source sentence, or adds an outlook the source does not report. A fact check that only says a thinker or lens is absent is ignored. A fact check that names a news detail the source does not report still counts.

## Pictures

Each story is first given a Cedent drawing from `data/daily/art/`, listed in `data/daily/art/index.json`. Each entry has file, width, height, alt, topics, themes and mood (calm, tense or bright). A joke drawing is marked so a sad story cannot use it. Each topic has at least 12 pictures. Files are WebP, at most 900 pixels wide and under 120 KB.

Gemini picks a picture by themes and mood. The code checks that the file exists. No picture repeats within one day, or within ten days while another fit remains. If nothing fits, use a calm general picture for that topic. Deaths, injuries or lost homes: calm pictures only.

To add a picture, copy a Cedent engraving into `data/daily/art/` as WebP, look at it, and add a row to the index. Leave out any drawing that shows words, a brand, a price or a real person. Never take a picture from a news site.

After the stories are saved, a last stage may draw a new picture for each story that is not sad. The writing key stays `GEMINI_API_KEY`. Pictures and picture checks use `GEMINI_IMAGE_KEY`. Checks use the Flash-Lite model. If a check call fails, it is tried again up to twice on the same picture. A picture is redrawn only when a check says something is wrong. If no check ever answers, that picture is not published and drawing stops for this run. If the picture key is missing, the stage is skipped and the page keeps the saved engravings. The image model is `gemini-3.1-flash-image` at 1K. A pictures-only run uses the newest saved day that has stories if today's file is not there, and saves the pictures under that day's date.

Send two Cedent engravings with every story picture as style references. The new picture is one strong idea in big shapes, wide, saved as `data/daily/art/YYYY-MM-DD-<topic>.webp` at 900 by 507 and under 150 KB. Then that story's `art` and `alt` are updated. Sad stories keep a calm saved engraving.

Never more than 10 pictures a day, counting redraws, retries and both morning runs. The count is saved in `data/daily/pictures.json` before each image-model call. A 429 or 503 is not charged, so that count is given back. The 8:17 run draws only what is missing.

No picture may contain lettering, numbers, logos, flags of parties, or the likeness of a real person. The picture key looks at each finished picture with Flash-Lite. If it shows lettering, a real likeness, extra limbs or the wrong character, it is redrawn once. If it still fails, the story keeps its saved engraving.

Drawn files older than 60 days are deleted, and those old stories are pointed back to a saved engraving.

Home credits the pictures as drawn by AI. The comic is saved in the day file and is not shown in Lull.

## Comic

The comic is switched on. It is written and drawn last, after every story drawing, and it shares the limit of 10 pictures a day. If any part of it fails, the day is saved without a comic, and the stories, lenses and story drawings stay as they are. To turn it off, open `tools/daily-pictures.mjs`, change `export const COMIC_ON = true;` to `false`, and change the matching check in `tests/daily-news-check.mjs`.

The character sheet is `data/daily/comic-reference/characters.webp`. It is sent with every panel, and panel 1 is sent with panels 2 and 3. The comic checker gets the same pictures, and the prompt says which picture is which.

The style is ink and wash on cream paper, with natural proportions, real faces and muted colours. The characters are the Gaffer (flat cap, moustache, waxed jacket), the young woman in the mustard jumper, and the greyhound.

The writing key first writes five three-panel scripts, one short line each, 14 words at most and 12 for the last, about the lightest story of the day. The joke comes from the news, with a turn in panel 3. Joke about systems, jargon and money, never about victims, a real person, someone's looks or any group, and take no side in politics. If every story is sad, there is no comic.

Each script that keeps to those limits is scored from 1 to 10 for funny, clear and kind. The highest total with at least 6 for all three is drawn. If one of its panels fails, the next best script is tried, as long as three of the day's 10 pictures are left. If fewer than two scripts keep to the limits, or none scores high enough, five new scripts are asked for once. If there is still no good one, there is no comic. `data/daily/pictures-log.json` keeps the last run's scripts, scores and picture checks.

Panels are saved as `data/daily/art/YYYY-MM-DD-comic-1.webp` to `-3.webp`, 1080 by 930, with the top quarter left empty for words. The day file keeps `"comic": {"title", "story", "panels": [{"file", "alt", "who", "says"}]}`. The words are never drawn in the picture. If a panel fails its picture check after one redraw, the next script is tried. If none is left, there is no comic that run.

## Numbers

`data/daily/markets.json` has `updated` and `items`. Gemini never supplies, guesses or rounds a number, and never writes the number lines.

- oil: Brent crude, US dollars a barrel. US Energy Information Administration via FRED, `DCOILBRENTEU`.
- us10y: US 10-year Treasury yield, per cent. US Treasury daily yield curve.
- btc: Bitcoin, US dollars. CoinGecko public prices. The saved source line is "Powered by CoinGecko".
- audusd: one Australian dollar in US dollars. Federal Reserve H.10 via FRED, `DEXUSAL`.

The Reserve Bank's published US dollar rate is the WM/Reuters fix, and RBA terms do not allow republishing that third-party rate without consent. Coinbase market-data terms do not allow showing those prices in a public app. EIA's own site refused the download, so oil comes through FRED.

Each item has id, name, value, unit, asOf, previous, change, changePct, yearAverage, yearLow, yearHigh, level, meaning, year, source, link, big and why. `asOf` is the source's own date. `year` is one value a week for the past year, oldest first. `level` is above, near or below the past-year average. Near means within 2 per cent, or within 0.10 percentage points for the 10-year. Under nine months of history, leave level empty. The 10-year's change is in percentage points. `meaning` is a fixed sentence for that number and level. Never call a number good, bad, cheap, right or due to move.

`big` is true when oil moves 3% or more, Bitcoin 5% or more, the Australian dollar 1% or more, or the 10-year 0.10 percentage points or more. `why` stays empty unless `big` is true and one of that day's articles gives a reason. That sentence names who gives the reason, and it goes through the fact check.

If a source fails, keep its last value and old asOf. Reject a missing or wildly out-of-line value. Numbers save even when stories fail, and stories save even when numbers fail.

The charts page and the chart of the day are refreshed by the same job, straight after the stories. See [daily-charts.md](daily-charts.md).

## Feeds

ABC News, ABC business, ABC politics, Guardian Australia, Guardian Australia business, Guardian Australian politics, Guardian technology, BBC World, BBC business, BBC technology, SBS News, APRA, Insurance Business Australia, and Reserve Bank media releases. A feed is added only after it opens and its articles can be read without a login.

The watch line may also use the Reserve Bank board calendar and the Bureau of Statistics release calendar.

To add a feed, open it, open one article without a login, then add the name, URL and topics in `tools/daily-news.mjs`. To add a topic, add it to `TOPICS`, give it feeds, and give it at least 12 pictures.

## Limits

At most 40 Gemini calls a run for the stories. The job may take 55 minutes. The writing step stops at 38, and whatever has passed by then is still saved and published. The models are `gemini-3.8-flash`, then `gemini-3.5-flash-lite`. A per-minute limit waits for the delay Google gives, up to 65 seconds, and tries the same model again at most three times. After one broken reply the main model is asked again before the lighter one is used, and the next call goes back to the main model. After a busy main model, the lighter one answers a few calls first. A per-day limit marks that model used up and moves to the next model. The run stops only when every model is used up for the day, then saves what passed. The morning runs stay at 6:17 AM and 8:17 AM Sydney time. GitHub's timer can be late or miss a morning, so an outside timer can start the same run ([docs/morning-timer.md](morning-timer.md)). Only one run works at a time, and a second one waits and then fills only what is missing.

After each run Lull checks itself and saves `data/daily/news-check.json`: the date, each gap with its reason, the paid calls and pictures used, and every candidate left out and why. A missing story, long read, lens or comic is a gap. No comic on a day of only sad stories is not. The outside timer reads that file at about 7:30 AM, emails Will if there is a gap or no file for today, and asks for one more run.

The picture stage has its own limit of 10 pictures a day. A manual run may tick **pictures only**, which leaves the stories alone. That run is for `grok/daily-pictures` and never saves to `main`. Start the job with `node tools/run-daily-news.mjs`.

Bubble Gauge is written after all of this, by its own steps, with up to six more calls on the free key. See [docs/bubble-gauge.md](bubble-gauge.md).
