# Lull · A calmer daily check-in

**UI and UX audit · 12 December 2026 · [Reviewed revision 28e36cf](https://github.com/woeman/lull/tree/28e36cff13f70ad1fbe7d3feb92970fd74cba229)**

Make **Today** the front door. Give it one illustrated question from the news, a short set of five and three ways to think about the story. Keep the hologram, the Quen seal and the sense of looking out from a research vessel. Give each relevant card a link to its full station.

The daily experience already exists in [today.html](https://woeman.github.io/lull/today.html). The biggest opportunity is to put its best material within reach. On a phone, following the main link currently leads to twelve stations. Following **Today** leads to **Log dinner**. Neither screen tells a returning learner what they could learn in the next three minutes.

[Ranked findings](#ten-problems-in-priority-order) · [Home layout](#proposed-home) · [Navigation](#navigation-and-content) · [Quiz and profile](#quiz-and-profile) · [Visual system](#visual-system) · [Delivery order](#suggested-delivery-order)

[Home on phone](ui-audit/home-phone.png) · [Home on desktop](ui-audit/home-desktop.png) · [Quiz on phone](ui-audit/quiz-phone.png) · [Quiz on desktop](ui-audit/quiz-desktop.png) · [Feedback](ui-audit/quiz-feedback-phone.png)

## What I checked

I opened the [published start page](https://woeman.github.io/lull/) and [Today](https://woeman.github.io/lull/today.html) at **390 × 844** and **1440 × 900** CSS pixels. I inspected the station controls, Today, [Quizzes](https://woeman.github.io/lull/today.html#quiz), [Who's who](https://woeman.github.io/lull/today.html#library) and [Me](https://woeman.github.io/lull/today.html#me). I tried searches, the empty review queue and keyboard navigation in an Elements question. I closed the question without submitting it. Scoring, persistence and edition fallback findings come from source inspection.

These are browser viewport checks with no prior results, in dark appearance during the Sydney evening. They cover Cedent No. 6, “Wall Street steadies”. The Coach prompt and page heights vary with time, content and state. The review did not include a physical handset, participant testing or a full accessibility assessment.

**Where learning starts today**

The table gives the distance from the top of the Today document in CSS pixels. The first screen ends at 844 or 900.

| Landmark | Phone | Desktop |
|---|---:|---:|
| Earlier “Today's 5” shortcut in Coach | 670 | 684 |
| Lead story heading | 1,544 | 1,518 |
| Economist, philosopher, politics idea | 2,090 / 2,739 / 3,338 | 2,120 / 2,120 / 2,120 |
| Dedicated “Start today's 5” action | 3,886 | 2,905 |
| Daily languages section | 4,048 | 3,067 |
| Your apps today | 6,523 | 4,019 |
| Full document height | 7,115 | 4,510 |

## Ten problems in priority order

Ranking weighs whether a problem stops a daily visit, blocks a specific task or undermines trust in the result. Each check below describes the proposed behaviour.

### 1. The default launch asks you to operate a station

The [entry page](../index.html#L14-L20) defaults to plain view. The [installed app](../manifest.webmanifest#L1-L7) opens the same root. You meet a body model, inspector, 12 tabs and Fullscreen. Today is a [dynamically inserted link](../plain-view.js#L80-L108), just 92 × 38 on desktop.

**Fix** — Route a bare launch to Today. Leave the deck intact as **Explore stations** in Library and **Open station** on relevant cards. Resolve existing station fragments and explicit view preferences before choosing the landing screen. Update the brand link, installed launch, service worker registration and [offline shell](../sw.js#L49-L64) together.

**Check** — A fresh visit and an installed launch both start on the learning prompt. Direct links to `index.html#anatomy`, `#chemistry`, `#amber-signal` and `?view=illustrated` still work. Back returns to the originating card.

### 2. The learning prompt loses the first screen to Coach

On both screens I saw “0/11”, “11 to go”, Food, Move, Goals and a dinner prompt. The narrow Coach panel left much of the desktop empty. [drawToday](../today.js#L409-L452) puts it first, then repeats people in a [thread](../today.js#L323-L345) and full features before reaching the main quiz button. The early shortcut helps if you already know its name.

**Fix** — Put a short headline, one question and **Start today’s 5** first. Combine the thread and feature articles into three compact rows with detail on tap. Move food, movement and goals to an optional **Daily Coach** entry under Apps. Keep its data and let users pin it.

**Check** — At both reviewed widths, the headline, daily start, Anatomy and Elements are visible before scrolling. Reading, practising and leaving are all valid ways to finish a visit. No outstanding chore count appears on the default home.

### 3. A shared CSS class blocks languages and the app directory

I saw Languages behind the Quizzes heading on both screens. Its tile measured the entire viewport. On the phone, all eight daily word buttons and “All 23 apps” inherited `pointer-events: none`. [The backdrop](../today.css#L21-L23) and [a colour family](../today.css#L78-L80) both use `.sky`. That also affects [journal sections](../today.js#L348-L390), [quiz tiles](../today.js#L455-L469), progress rows and card sheets.

**Fix** — Give the decorative element its own class, such as `.journal-backdrop`, and reserve `.tone-sky` for colour variables. Remove the generic positioning rule. Keep fixed positioning, negative stacking and pointer suppression on the backdrop alone.

**Check** — Tap Languages, each of the eight words and the app directory at both sizes. The correct destinations open. The language progress row stays in its list. No quiz text appears under another heading.

### 4. A card can count as known before the first question

[“I know this”](../today.js#L269-L272) sets confidence to at least 80. [setConfidence](../today.js#L76-L92) then moves a fresh item into box 2, enough for “known” with zero right answers. The profile promises repeated correct answers. The [quiz](../today.js#L605-L619) also supplies a 75 or 30 rating from correctness after revealing the answer.

**Fix** — Keep self-rating, attempted answers and review dates separate. Ask **How sure are you?** before revealing the answer. Leave it optional and unset. Give “Known” an explainable rule, such as the two most recent scored attempts being correct on different days. A quick card rating can queue practice.

**Check** — Rate an unseen card “Sure”. It stays untested. Get it right while unsure and see both facts recorded. Skip a rating and the confidence denominator stays unchanged.

### 5. Any quiz can finish the day, yet the daily set can miss both sciences

[todaysFive](../today.js#L224-L245) prioritises three current-affairs picks and a word, then draws from reviews or fresh cards. Neither Anatomy nor Elements has a reserved place. [finish](../today.js#L621-L630) marks the day after every mode. A themed round can turn the home button into “Another 5”. The empty “Due for review” tile also lets you open a dead end.

**Fix** — Reserve one question each for Anatomy, Elements, a rotating news perspective, a selected language and a due card. Substitute a fresh card when no review is due. Freeze the five unique IDs and option order on start. Track the daily set separately from targeted practice. Show “All caught up” as text when the queue is empty.

**Check** — Finish Elements first and the daily set is still available. Reload midway through it and see the same next question. Completing the fifth daily question changes Today exactly once.

### 6. Phone navigation collides with the content

On Today the intended bottom tabs appeared over the brand, with the tab bar starting about 15 px above the viewport. The [fixed navigation](../today.css#L29-L40) sits [inside a filtered sticky header](../today.html#L16-L25). In the deck, Mathematics needed 62 px in a 57 px slot at a [10.53 px font size](../plain-view.css#L113-L115). Fullscreen occupied a 44 × 206 strip.

**Fix** — Put phone navigation beside the header in the DOM, outside filtered ancestors. Account for the bottom safe area and reserve its space in the scroll container. Within stations, replace the [three tiers of tabs](../index.html#L42-L67) with the current station and a labelled **Change station** sheet organised by subject. Put Fullscreen beside the model.

**Check** — At 320, 390 and 430 px, scroll to both ends and increase text size. Every destination remains reachable, the active tab is marked, and controls never cover the brand or the final row.

### 7. Searching in the language being learned can return the whole library

The 610-entry directory initially showed 80 results and told me to narrow the remaining 530. “Lithium” and “ocha” worked. Pasting **お茶** returned the unfiltered list beginning with Socrates. [The normaliser](../today.js#L14) erases non-Latin text and the [search path](../today.js#L474-L501) treats the result as empty. The phone’s category strip also hides later topics off-screen.

**Fix** — Give search its own Unicode-aware key. Apply NFKC and locale-aware case handling, preserve letters, marks and digits across scripts, and index native words, readings, meanings and alternate names. Retain the old card IDs for saved progress. Use a visible **Topics** button, active filter and **Show more**.

**Check** — お茶, ocha and tea all find the Japanese card. Tea also finds other languages. A query with no match offers to clear the filters. All cards are reachable without knowing a surname.

### 8. The quiz lets focus and unsaved work escape

In the live Elements question, Shift+Tab from “Stop the quiz” reached Languages behind the overlay. Progress was conveyed by dots. The [dialogs](../today.html#L34-L36) declare modality but the [runner](../today.js#L583-L619) only moves initial focus. It writes an answer on Next, so closing after seeing the result can lose it. “Back to Today” only closes the runner when started from Quizzes.

**Fix** — Use a native modal dialog or make the background inert. Focus the question, announce “2 of 5”, use grouped radio inputs and save once on **Check answer**. Replace the × with **Save & exit**. Escape saves and returns to the invoker. **Back to Today** must navigate to Today. Apply the same focus rules to card sheets.

**Check** — Complete the flow with Tab, Shift+Tab, arrow keys and Enter. Exit immediately after feedback and resume. One attempt is recorded, the document behind the dialog never takes focus and the next prompt is announced.

### 9. A new learning day depends on a new issue of Cedent

[buildDay](../today.js#L133-L192) combines editorial choices, framework matches and rotations. A rotating idea can inherit a general story summary that never explains the connection. [Daily picks](../today.js#L294-L295) use the publication date. A slow news week can repeat words and poems, while the [router](../today.js#L637-L656) can leave an earlier edition on screen after returning to Today.

**Fix** — Use the local calendar for practice and journal picks. Keep the edition ID, publication date and source alongside the story. Label a supported connection **From this story** and an unrelated rotation **From the library**. Show the date of cached content even when disconnected. Give the archive an explicit **Return to today** action. Preserve in-progress questions when news refreshes.

**Check** — Advance the local date with the same issue, then try offline and open an archive link. The journal moves on, the source date stays honest and a five-question set remains available from the local library even when no edition is cached.

### 10. The profile cannot answer “How am I doing in this topic?”

[Me](../today.js#L503-L529) showed 0% confidence before any ratings. The totals include all recognised records, while the topic bars only count `source === 'plain'` cards. A single average hides where confidence and accuracy differ. The separate [station profile](../profile.js#L9-L14) owns the [backup controls](../profile.js#L185-L216).

**Fix** — Create one **Progress** view with a shared list of unique card IDs per topic. Show coverage, recent accuracy, explicit confidence and a review action. Keep station activity in a separate section. Put backup and restore beside a clear “Saved in this browser” notice.

**Check** — A new topic reads “No attempts yet”. An imported station card changes the same totals as its topic row. A learner can open the cards they got wrong while feeling sure, review them and see what changed.

## Proposed home

![Desktop Today with illustrated quartz and chip, one start button, three perspectives and a practice and journal column](ui-audit/home-desktop.png)

<img src="ui-audit/home-phone.png" width="320" alt="Phone Today with Start today’s 5, Anatomy, Elements and three perspectives visible above five labelled tabs">

The mock-ups use the reviewed issue as an example. “From quartz to Wall Street” and the questions are proposed editorial copy. The seal and wordmark come from [Lull’s own header](../index.html#L25-L37). The sepia journal plates bring a human scale to the ship’s dark windows.

| Area | Phone · 390 × 844 | Desktop · 1440 × 900 |
|---|---|---|
| Navigation | 56 px top bar with identity, local date and Apps. Five labelled destinations at the bottom. | 78 px top bar. Same destinations in the same order, with My apps at the right. |
| Daily thread | A shallow illustration fades into a short headline and two lines of context. The 54 px button starts at y = 367 in the mock-up. | A 384 px feature gives the headline and action a quiet left edge. Art occupies the right. A source link sits beside the date. |
| Practice | Anatomy and Elements are adjacent, single-tap shortcuts immediately below the button. | Both sit in the right column with All quizzes above. |
| Three perspectives | Compact rows show a small engraving, name and field. Tap for the question and connection. | The wider left column exposes each question. Use the same card when opened from Library. |
| Journal | A short preview follows the three rows. The Journal tab is always available. | Three preview lines for a word, poem and reflection. View all opens the day’s complete entry. |

Keep just one filled action. **Start today’s 5** becomes **Resume · 2 of 5** after a pause, then **Review today’s answers**. Give a completed day a quiet closing line and an optional link back to the journal. If the story fails to load, use a saved card as the prompt and label the source. The button works independently of the news request.

## Navigation and content

Keep one set of section names across both sizes. Preserve the current hash URLs as aliases so existing bookmarks still work. Give each section a heading, a real link and an active state. Restore the last filter, scroll position and focus when someone returns from a card.

| Destination | What lives here | First useful action |
|---|---|---|
| **Today** · `#today` | Current thread, daily five, perspectives, journal preview and dated Cedent archive | Start or resume the set, or read a perspective |
| **Library** · `#library` | People → philosophers, politicians, economists. Ideas → political ideologies, maths, science. Science topics include anatomy and elements. Languages, saved cards and Explore stations | Search by name, idea, symbol or native word |
| **Practice** · `#quiz` | Daily five, Anatomy, Elements, review queue and all other topics | Start a set with a visible question count |
| **Journal** · `#journal` | Words, literature, contemplation and previous days | Read the first entry or jump to a preferred section |
| **Progress** · `#me` | Profile, subject history, review, station activity, preferences and backups | Choose a topic to see the next useful review |

**Apps** opens a sheet from anywhere outside a question. Show pinned tools first, then a searchable directory seeded from [the existing app list](../today-extras.js#L195-L219). Verify each destination and store its full URL so a repo rename or custom domain is easy to fix. Mark external destinations, preserve Lull’s place and let users unpin or reorder suggestions. Keep the existing station Field journal available as **My notes** to distinguish it from the daily reading.

**Quick cards** answer one question in the first two lines. Use the same structure for a person, ideology or concept. Start with a name and field, a plain-language definition and an example. Offer **Practise this**, **Save** and a quieter link to a related card or station. For current affairs, add one question tied to a dated source. For instance, Hayek’s card could ask “What might a chip price tell a buyer that a production report misses?” Treat it as a question for the reader. Avoid attributing a view on a modern event to a historical figure.

**Journal** groups the existing material into three sections. Remember the last open section and allow any to be hidden.

- **Languages** gives one word in each selected language, with original script, reading where supplied, meaning and a practice action. Start with [the eight available languages](../today-extras.js#L111-L125) and allow individual selection and ordering. Rotate the quiz language independently of the reading list.
- **Literature** pairs a poem with a device and a prompt to find it in the text. Follow with an idiom in a sentence, an attributed quote and the art or music interlude.
- **Reflection** offers a mantra, an optional religious reading with tradition and source, and an evening question. Keep personal reflection outside scoring and streaks.

## Quiz and profile

![Desktop anatomy quiz with one luminous lung illustration, four possible answers and optional confidence](ui-audit/quiz-desktop.png)

| Choosing an answer | After Check answer |
|---|---|
| <img src="ui-audit/quiz-phone.png" width="310" alt="Phone question two of five with gas exchange selected and confidence set to Unsure"> | <img src="ui-audit/quiz-feedback-phone.png" width="310" alt="Phone feedback confirms the correct answer, keeps Unsure and suggests a review tomorrow"> |

The example adapts [Lull’s existing organ cards](../today-cards.js#L384-L389). It asks about function, so the illustration can identify the organ without giving away the answer. For an identification question, hide any giveaway art or label until feedback. Provide an equivalent text question when identification depends on sight.

1. **Choose.** Show one prompt, four full-width options and a visible question count. Let the learner change the answer before checking. Enable Check answer after selection. No timer or auto-advance.
2. **Rate if useful.** Offer Guessing, Unsure or Sure, with no default. A second tap can clear the rating. Make this skippable with keyboard and touch.
3. **Explain.** Show the result in words with an icon. If incorrect, label both the chosen and correct answers and give one short explanation. Persist the outcome once, keyed by session and question. Next question moves focus to the new prompt.
4. **Schedule.** A miss or a correct-but-unsure answer comes back tomorrow. Extend intervals after repeated successful recall. Keep the existing review intervals where appropriate. Show the next review date before moving on.
5. **Close.** Summarise the result, offer one manageable review and link to Today. Save the session’s local date, edition, questions and position on exit. An interrupted set stays resumable across midnight and counts toward its original day.

**Example topic rows** with illustrative results

| Topic | Known | Last five attempts | Confidence | Next step |
|---|---|---|---|---|
| Anatomy | 6 of 21 cards | 4 correct | Sure on 2 of 4 rated · 1 unrated | Review 2 cards |
| Elements | 0 of 29 cards | No attempts yet | No ratings | Try a question |

Open a row to compare **correct but unsure** with **wrong but sure**. Show each card’s latest answer, rating, date and next review. Keep the existing constellation as a secondary illustration of coverage. Always provide equivalent text. When migrating `lull.today`, retain counts and due dates. Label older ratings as legacy because the app supplied defaults. Where individual dates are missing, collect new evidence before making a dated recall claim.

## Visual system

Aim for a reading room aboard the Quen vessel. Keep the original gold orbit, a distant horizon and one carefully lit object per scene. Use the hologram at full scale when someone chooses a station. Keep it still during a quiz. Give journal engravings a paper background and consistent 3:2 crop. Avoid animated noise beneath reading text.

| Role | Specification |
|---|---|
| Type | Georgia for the story, question and section heads. Helvetica Neue with system sans-serif fallbacks for actions, body and navigation. Preserve language tags and use native script fallbacks. Reserve monospace for technical readouts inside stations. |
| Scale | Phone / desktop in CSS px. Headline 29 / 61, question 28 / 43, section 23 / 29, body 16 / 18–19, metadata 14 / 15. Use 12–13 only for short navigation and category labels. Allow 1.1–1.2 line height on headings and 1.45–1.6 on body copy. |
| Surfaces | Deep ink `#0C1820`, header `#0A151D`, raised control `#142630`, separators `#30434B`. Use a stronger `#587786` outline for controls. Keep rows flat and corners around 12 px. |
| Text | Ivory `#F6F0DF` for headings, pale grey `#D4DFDF` for prose, muted `#ACC0C5` for metadata. Calculated contrast against deep ink is 15.8, 13.2 and 9.5 to one respectively. Check text over art separately. |
| Signals | Gold `#F1CA89` for the main action and selection, dark `#182021` on gold. Sea glass `#99D8CD` for links and confirmation, coral `#EAAD9D` for corrections. Combine colour with a label, marker or icon. |
| Rhythm | Use a 4 px base. Allow 8–12 px within related controls, 16–24 px inside groups and 32–48 px between sections. At 390 px use 20 px gutters. At 1440 px centre a 1,240 px frame with an approximately 60/34 split and the balance for the gutter. |
| Reflow | Below 960 px stack the columns. Below 720 px move navigation to the bottom. On short screens shrink the art before the type. At large text sizes let headings, answers and navigation wrap and allow vertical scrolling. Keep the last action clear of safe areas. |

Give every interactive area at least 44 × 44 CSS px, including header links. Use a visible 3 px focus ring with an offset, preserve keyboard order and respect reduced motion. Keep the existing automatic light theme with equivalent contrast checks. Load text and actions immediately. Defer the station renderer and off-screen images until needed.

## Suggested delivery order

- **Repair first.** Scope the backdrop, fix navigation containment and keyboard focus, and preserve native-script queries. Add regression cases for all eight word buttons, the directory, お茶 and the dialog tab loop.
- **Change the landing experience.** Build the Today shell around the existing content, move Coach, add Journal and the app directory, and retain station routes. Check a cold launch, cached launch, old bookmark and installed launch before changing the default.
- **Make progress trustworthy.** Version the session and rating data, then test a fresh profile and a restored profile. Cover a sure miss, an unsure success, a skipped rating, reload after feedback, one full daily set and a separate themed set.

Extend [the smoke suite](../tests/smoke.mjs) with both reviewed sizes. Before shipping, try the core tasks on a real phone with larger text and slower loading. The practical test is whether a returning learner can start in one tap, explain what they learned and find what to revisit tomorrow.
