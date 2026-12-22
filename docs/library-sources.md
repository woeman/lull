# Library sources

These notes cover the entries added on branch `grok/bigger-library`. The first section records the first batch of 20. Later sections cover every entry added after that. Each claim was checked against the named source. Nothing here was invented.

## Almanac words (`almanac-data.js`)

### Phosphene
- Meaning: Merriam-Webster, “an impression of light that occurs without light entering the eye…” https://www.merriam-webster.com/dictionary/phosphene
- Origin: Merriam-Webster word history, Greek *phōs* (light) and *phainein* (to show); first known use 1852. Same Greek pair in Etymonline: https://www.etymonline.com/word/phosphene

### Palimpsest
- Meaning: Merriam-Webster senses 1 and 2 (reused writing material; something with layers beneath the surface). https://www.merriam-webster.com/dictionary/palimpsest
- Origin: Merriam-Webster, Latin *palimpsestus* from Greek *palimpsēstos* “scraped again”, from *palin* + *psēn*. Etymonline: https://www.etymonline.com/word/palimpsest

### Ineffable
- Meaning: Merriam-Webster, “incapable of being expressed in words”. https://www.merriam-webster.com/dictionary/ineffable
- Origin: Merriam-Webster, Latin *ineffabilis*, from *in-* + *effabilis*, from *effari* “to speak out”. Etymonline: https://www.etymonline.com/word/ineffable

### Reverie
- Meaning: Merriam-Webster, “daydream” and “the condition of being lost in thought”. https://www.merriam-webster.com/dictionary/reverie
- Origin: Merriam-Webster, French *rêverie*, from Middle French delirium, from *resver* “to wander, be delirious”. Etymonline gives the same chain: https://www.etymonline.com/word/reverie

### Saudade
- Meaning: Priberam, grateful remembrance of an absent person or of something one is deprived of, and the sorrow that absence causes. https://dicionario.priberam.org/saudade
- Sense in literature: Britannica Kids, Portuguese “yearning”, melancholy longing in Portuguese and Brazilian lyric poetry. https://kids.britannica.com/scholars/article/saudade/65882
- Origin: Priberam, Latin *solitas, -atis*, solitude. Older forms such as *soidade* are discussed in Leo Pap, “On the etymology of Portuguese SAUDADE”, *WORD* 43.1 (1992).

### Komorebi
- Meaning: Jisho.org, 木漏れ日, “sunlight filtering through trees”. https://jisho.org/word/%E6%9C%A8%E6%BC%8F%E3%82%8C%E6%97%A5
- Origin: Wiktionary etymology, compound of 木 (tree) + 漏れ (leaking through) + 日 (sunlight). https://en.wiktionary.org/wiki/%E6%9C%A8%E6%BC%8F%E3%82%8C%E6%97%A5

### Fernweh
- Meaning: Duden, “Sehnsucht nach der Ferne, nach fernen Ländern” (longing for distant places). https://www.duden.de/rechtschreibung/Fernweh
- Origin and contrast with *Heimweh*: DWDS, word split *fern* + *Weh*; “in gegensätzlicher Bedeutung zu Heimweh”. https://www.dwds.de/wb/Fernweh

### Duende
- Meaning: RAE, household spirit, and “encanto misterioso e inefable”. https://dle.rae.es/duende
- Origin: RAE, “De *duen de [casa]* ‘dueño de [la casa]’.”

## Almanac facts (`almanac-data.js`)

### Helium first detected in sunlight in 1868; isolated on Earth in 1895
- Station: `chemistry` (existing hash on `index.html`).
- American Physical Society, “August 18 and October 20, 1868: Discovery of Helium”: Janssen and Lockyer, 1868; William Ramsay isolated the gas from cleveite in 1895. https://www.aps.org/apsnews/2014/08/discovery-of-helium-1868
- Physics Today, 18 August 1868: Lockyer and Frankland named the element helium after Greek *helios*. https://physicstoday.aip.org/news/helium-discovered

### Sound more than four times faster in seawater than in air
- Station: `physics`.
- NOAA National Ocean Service fact sheet: sound in air about 340 m/s; in seawater about 1,500 m/s; “over four times faster” in seawater. https://cdn.oceanservice.noaa.gov/oceanserviceprod/about/environmental-compliance/final-fact-sheets/NOS%20Final%20PEIS_Fact%20Sheet_Basics%20of%20Underwater%20Sound.pdf
- OpenStax College Physics 2e, Table 17.1: air 331 m/s at 0 °C and 343 m/s at 20 °C; sea water 1,540 m/s at 20 °C. https://openstax.org/books/college-physics-2e/pages/17-2-speed-of-sound-frequency-and-wavelength

### New Zealand, 1893, first self-governing country to give women the parliamentary vote
- Station: `politics`.
- NZ History, Manatū Taonga — Ministry for Culture and Heritage: on 19 September 1893 the governor signed the Electoral Act; New Zealand became the first self-governing country in which women had the right to vote in parliamentary elections. https://nzhistory.govt.nz/politics/womens-suffrage
- The fact is a dated legal event, stated without taking a side.

### Shark-like scales about 450 million years ago, before the first trees
- Station: `biology`.
- Natural History Museum, London: earliest fossil evidence for sharks or their ancestors is scales dating to 450 million years ago; the page states sharks appear in the fossil record before trees existed. Curator Emma Bernard notes scientists still debate whether those scales were true sharks, so the entry says “shark-like scales”. https://www.nhm.ac.uk/discover/shark-evolution-a-450-million-year-timeline.html
- New York State Museum: Gilboa trees *Eospermatopteris*, about 380–385 million years ago, among the first plants with a tree-like form. https://www.nysm.nysed.gov/paleontology/paleobotany/news/re-examining-earths-oldest-trees
- Stein et al., *Current Biology* (2020): origin of trees and forests in the Mid Devonian, 393–383 million years ago. https://www.cell.com/current-biology/fulltext/S0960-9822(19)31569-6

## Almanac places (`almanac-data.js`)

Population is country population in millions, matching the existing list. Figures are World Bank `SP.POP.TOTL` for 2025, rounded to one decimal. Coordinates are the same two-decimal city points already used in the capitals deck in `almanac-data.js`.

### Cairo, Egypt
- IANA zone `Africa/Cairo`: local `/usr/share/zoneinfo/zone.tab`; GeoNames lists Cairo as capital (PPLC) in that zone. https://www.geonames.org/360630/cairo.html
- Coordinates 30.04, 31.24: Wikipedia Cairo, 30°2′40″N 31°14′9″E. https://en.wikipedia.org/wiki/Cairo
- Capital: Cairo. Population 118.4 million: World Bank Egypt 2025, 118,365,995. https://api.worldbank.org/v2/country/EGY/indicator/SP.POP.TOTL?format=json&mrnev=6

### Seoul, South Korea
- IANA zone `Asia/Seoul`: zone.tab; GeoNames lists Seoul as capital. https://www.geonames.org/1835848/seoul.html
- Coordinates 37.57, 126.98: GeoNames 37.56600, 126.97840, rounded as in the existing capitals card.
- Capital: Seoul. Population 51.7 million: World Bank Korea, Rep. 2025, 51,684,564. https://api.worldbank.org/v2/country/KR/indicator/SP.POP.TOTL

### Mexico City, Mexico
- IANA zone `America/Mexico_City`: zone.tab; GeoNames lists Mexico City as capital. https://www.geonames.org/3530597/mexico-city.html
- Coordinates 19.43, −99.13: GeoNames 19.42847, −99.12766.
- Capital: Mexico City. Population 131.9 million: World Bank Mexico 2025, 131,946,900. https://api.worldbank.org/v2/country/MEX/indicator/SP.POP.TOTL?date=2023%3A2025&format=json

## Idioms (`today-extras.js`)

### Once in a blue moon
- Meaning and origin: Gary Martin, Phrase Finder. Medieval “blue moon” meant something absurd or impossible (William Barlow, 1528). The “rarely / a long time” sense is in Pierce Egan, *Real Life in London* (1821). The later calendar meanings are separate. https://www.phrases.org.uk/meanings/once-in-a-blue-moon.html
- Sky & Telescope also separates the older “rare” phrase from the 20th-century full-moon definitions. https://skyandtelescope.org/stargazing-and-observing/what-is-a-blue-moon/

### Bite the bullet
- Phrase Finder: Francis Grose, *A Classical Dictionary of the Vulgar Tongue* (1796), soldiers chewing a bullet under the cat-o’-nine-tails; Rudyard Kipling, *The Light That Failed* (1891), “Bite on the bullet”. https://www.phrases.org.uk/meanings/bite-the-bullet.html
- Word Histories cites the 1788 edition of Grose for the same flogging practice. https://wordhistories.net/2017/07/24/bite-the-bullet-origin/

### Let the cat out of the bag
- Phrase Finder: first known print use in *The London Magazine*, 1760. The pig-in-a-poke market story is the more plausible of the common theories, but Martin finds no direct documentary link. The origin line in the app says that link is not proved. https://www.phrases.org.uk/meanings/let-the-cat-out-of-the-bag.html

## Quotes (`today-extras.js`)

### “To be, or not to be, that is the question.”
- William Shakespeare, *Hamlet*, Act 3, Scene 1.
- Project Gutenberg eBook 1524: “To be, or not to be, that is the question:” https://www.gutenberg.org/files/1524/1524-h/1524-h.htm
- Folger Shakespeare Library prints the same speech with slightly different punctuation: “To be or not to be—that is the question:” https://www.folger.edu/explore/shakespeares-works/hamlet/read/3/1/
- The library entry follows the Gutenberg wording.

### “It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.”
- Jane Austen, *Pride and Prejudice* (1813), opening sentence of Chapter I.
- Project Gutenberg eBook 1342. The HTML drop cap reads “I T is”; the sentence is otherwise this text. https://www.gutenberg.org/files/1342/1342-h/1342-h.htm

# Entries added to finish the library

Counts after this addition: 120 words, 120 facts, 60 places, 60 idioms, 60 quotes. Existing entries were kept.

## Almanac words

### Zephyr
- Meaning (noun): A light, gentle breeze, especially one from the west.
- Dictionary check: noun: A light wind from the west.; noun: Any light refreshing wind; a gentle breeze.; verb: To blow or move like a zephyr, or light breeze.. https://api.dictionaryapi.dev/api/v2/entries/en/zephyr
- Origin written in the library: Latin zephyrus, from Greek zephyros, the west wind.
- Wiktionary etymology note: {{ety|en|:uder|la:zephyrus<t:west wind>||text=++|tree=1|doublet=zefir,zéphire,Zephyr,Zephyrus}} The confectionery sense is a {{sl|en|ru|зефи́р|nocap=1}}.. https://en.wiktionary.org/wiki/Zephyr

### Gossamer
- Meaning (noun): Fine strands of cobweb floating in the air, or any cloth or film that is similarly light.
- Dictionary check: noun: A fine film or strand as of cobwebs, floating in the air or caught on bushes, etc.; noun: A soft, sheer fabric.; adjective: Tenuous, light, filmy or delicate.. https://api.dictionaryapi.dev/api/v2/entries/en/gossamer
- Origin written in the library: Middle English gossomer, recorded from about 1300 for webs drifting in late summer.
- Wiktionary etymology note: From {{inh|en|enm|gossomer}}, {{m|enm|gosesomer}}, {{m|enm|gossummer}} (attested since around 1300, and only in reference to webs or other light things), usually thought to derive from {{m|enm|gos||goose}} + {{m|enm|somer||summer}}<ref name="MED">{{R:MED|gọ̄s-sŏmer|n|MED19120}}</. https://en.wiktionary.org/wiki/Gossamer

### Ethereal
- Meaning (adjective): Extremely light, delicate or otherworldly; of the upper air.
- Dictionary check: adjective: Pertaining to the hypothetical upper, purer air, or to the higher regions beyond the earth or beyond the atmosphere; celestial; otherworldly.; adjective: Consisting of ether; hence, exceedingly light or airy; tenuous; spiritlike; characterized by extreme delicacy, as form, manner, thought, etc.. https://api.dictionaryapi.dev/api/v2/entries/en/ethereal
- Origin written in the library: Latin aetherius, from Greek aitherios, of the upper air or heaven.
- Wiktionary etymology note: From {{bor|en|la|aetherius|t=of or pertaining to the [[ether]], the sky, [[Heaven]] or the air or upper air}}, from {{der|en|grc|αἰθέριος|t=of or pertaining to the upper air}}. {{surface analysis|en|ether|-ial}}.. https://en.wiktionary.org/wiki/Ethereal

### Evanescent
- Meaning (adjective): Fading quickly; lasting only a moment.
- Dictionary check: adjective: Disappearing, vanishing.; adjective: Barely there; almost imperceptible.. https://api.dictionaryapi.dev/api/v2/entries/en/evanescent
- Origin written in the library: French evanescent, from Latin evanescens, vanishing, from evanescere.
- Wiktionary etymology note: {{root|en|ine-pro|*h₁weh₂-}} Borrowed from {{bor|en|fr|évanescent|t=evanescent}}, from {{der|en|la|ēvānēscēns|t=disappearing, vanishing}}, {{glossary|present}} {{glossary|participle}} of {{m|la|ēvānēscō|t=to disappear, vanish; to die out, fade away; to lapse}},<ref>{{R:OED Online. https://en.wiktionary.org/wiki/Evanescent

### Quixotic
- Meaning (adjective): Idealistic and romantic to the point of being impractical.
- Dictionary check: adjective: Possessing or acting with the desire to do noble and romantic deeds, without thought of realism and practicality; exceedingly idealistic.; adjective: Impulsive.. https://api.dictionaryapi.dev/api/v2/entries/en/quixotic
- Origin written in the library: From Don Quixote, the knight in Cervantes' novel who sets out to do noble deeds.
- Wiktionary etymology note: Derived from {{der|en|es|Quixote}}, the surname of {{w|Don Quixote}}, the title character in the novel by {{w|Miguel de Cervantes}}, {{suffix|en||-ic}}.. https://en.wiktionary.org/wiki/Quixotic

### Sylvan
- Meaning (adjective): Of woods or woodland; wooded.
- Dictionary check: noun: One who resides in the woods.; noun: A fabled deity of the wood; a faun, a satyr.; adjective: Pertaining to the forest, or woodlands.. https://api.dictionaryapi.dev/api/v2/entries/en/sylvan
- Origin written in the library: Latin silva, a wood or forest; the English adjective is also spelled silvan.
- Wiktionary etymology note: [[File:3 Ponds Trail (8) (15614614146).jpg|thumb|A [[hardwood]] [[forest]] in the {{w|Lehigh Gap}} in the {{w|Appalachian Mountains}}, Pennsylvania, USA, in [[autumn]]]] {{ety|en|:der|la:silvānus}} Borrowed from {{bor|en|la-med|sylvanus}}, possibly via {{bor|en|frm|sylvain}}, fro. https://en.wiktionary.org/wiki/Sylvan

### Nimbus
- Meaning (noun): A halo or circle of light; also a dark rain cloud.
- Dictionary check: noun: A circle of light; a halo.; noun: A gray rain cloud.. https://api.dictionaryapi.dev/api/v2/entries/en/nimbus
- Origin written in the library: Latin nimbus, a rain cloud. The cloud sense in meteorology was given by Luke Howard.
- Wiktionary etymology note: {{lbor|en|la|nimbus|t=dark cloud}}. {{doublet|en|nimb}}.  {{senseno|en|cloud|uc=1}} (“grey rain cloud”) was {{coinage|en|Luke Howard|w=Luke Howard (meteorologist)|nat=the British|occ=chemist and amateur meteorologist|nocap=1}} (1772–1864):<ref>{{cite-journal|en|author=[[w:Luke Ho. https://en.wiktionary.org/wiki/Nimbus

### Orison
- Meaning (noun): A prayer.
- Dictionary check: noun: A prayer.; noun: Mystical contemplation or communion.. https://api.dictionaryapi.dev/api/v2/entries/en/orison
- Origin written in the library: Middle English orisoun, from Old French oreison, from Latin oratio, speech or prayer.
- Wiktionary etymology note: From {{inh|en|enm|orisoun}}, from {{der|en|xno|oreison}}, {{m|fro|oresoun}} etc. and {{der|en|fro|oraisun}} etc., from {{der|en|la|ōrātiō|ōrātiō, ōrātiōnem|discourse, prayer}} (whence also English {{doublet|en|notext=1|oration}}).. https://en.wiktionary.org/wiki/Orison

### Plangent
- Meaning (adjective): Loud and mournful in sound; also, of waves, beating or dashing.
- Dictionary check: adjective: Having a loud, mournful sound.; adjective: Beating, dashing, as waves.. https://api.dictionaryapi.dev/api/v2/entries/en/plangent
- Origin written in the library: Latin plangens, beating or lamenting, from plangere.
- Wiktionary etymology note: {{ety|en|:der|la:plangēns}} From {{der|en|la|plangēns}}, present participle of {{m|la|plangō||to beat; to lament}}.. https://en.wiktionary.org/wiki/Plangent

### Welkin
- Meaning (noun): The sky, or the vault of heaven (literary).
- Dictionary check: noun: The sky, the region of clouds; the upper air; aether; the heavens.. https://api.dictionaryapi.dev/api/v2/entries/en/welkin
- Origin written in the library: Middle English welkne, weather, heavens, and earlier a cloud.
- Wiktionary etymology note: {{ety|en|:inh|enm:welkne}} {{inh+|en|enm|welkne|t=weather; heavens; {{q|earlier}} cloud}},<ref>{{R:MED Online|entry=welken|pos=n|id=MED52126}}</ref> from {{inh|en|ang|wolcnu|t=sky, heavens}}, plural form of {{m|ang|wolcn|t=cloud}},<ref>{{R:OED Online|pos=n|id=226977|date=December. https://en.wiktionary.org/wiki/Welkin

### Cerulean
- Meaning (adjective): Sky blue.
- Dictionary check: noun: (color) A greenish-blue color.; noun: Any of various lycaenid butterflies of the genus Jamides.; adjective: Sky-blue.. https://api.dictionaryapi.dev/api/v2/entries/en/cerulean
- Origin written in the library: Latin caeruleus, blue, from caelum, sky or heaven.
- Wiktionary etymology note: {{ety|en|:af|la:caeruleus<bor><t:blue><pos:from {{af|nocat=1|la|caelum<t:sky, heaven>|-uleus<t:diminutive suffix>}}>|-an|tree=1}} {{af|type=adap|en|caeruleus<t:blue><pos:from {{af|nocat=1|la|caelum<t:sky, heaven>|-uleus<pos:diminutive suffix>}}>|-an}}.. https://en.wiktionary.org/wiki/Cerulean

### Diaphanous
- Meaning (adjective): Light and translucent; so fine that light passes through.
- Dictionary check: adjective: Transparent or translucent; allowing light to pass through; capable of being seen through.; adjective: Of a fine, almost transparent, texture; gossamer; light and insubstantial.. https://api.dictionaryapi.dev/api/v2/entries/en/diaphanous
- Origin written in the library: Medieval Latin diaphanus, from Greek diaphanes, showing through, from dia (through) and phainein (to show).
- Wiktionary etymology note: From {{bor|en|la-med|diaphanus}}, from {{der|en|grc|διαφανής}}, from {{m|grc|δια-|t=through}} + {{m|grc|φαίνω|t=to shine, appear}}.. https://en.wiktionary.org/wiki/Diaphanous

### Ebullient
- Meaning (adjective): Cheerful and full of energy; originally, boiling or bubbling.
- Dictionary check: adjective: Enthusiastic; high-spirited.; adjective: (of a liquid) Boiling or agitated as if boiling.. https://api.dictionaryapi.dev/api/v2/entries/en/ebullient
- Origin written in the library: Latin ebulliens, boiling up, from ebullire.
- Wiktionary etymology note: Borrowing from {{uder|en|la|ēbulliēns}}, present participle of {{m|la|ēbulliō||to boil}}, from {{m|la|bulliō||to bubble up}} (English {{m|en|boil}}). Compare {{m|en|bubbling}}, {{m|en|bubbly}}, and {{m|en|perky}}, which use a similar metaphor.. https://en.wiktionary.org/wiki/Ebullient

### Felicity
- Meaning (noun): Great happiness; also an apt and pleasing way of putting something.
- Dictionary check: noun: Happiness.; noun: An apt and pleasing style in speech, writing, etc.. https://api.dictionaryapi.dev/api/v2/entries/en/felicity
- Origin written in the library: Middle English felicite, from Latin felicitas, happiness or good fortune.
- Wiktionary etymology note: {{root|en|ine-pro|*dʰeh₁(y)-}} From {{inh|en|enm|felicite|t=bliss, happiness, joy; delight, pleasure; a source of happiness; good fortune; prosperity; well-being; of a planet: in an influential position}}{{nb...|felicitee, felicyte, felycite, felycitee, felycyte|otherforms=1}},<r. https://en.wiktionary.org/wiki/Felicity

### Incandescent
- Meaning (adjective): Glowing with heat, or shining very brightly.
- Dictionary check: noun: An incandescent lamp or bulb; adjective: Emitting light as a result of being heated; adjective: Shining very brightly. https://api.dictionaryapi.dev/api/v2/entries/en/incandescent
- Origin written in the library: French incandescent, from Latin incandescere, to glow, from candere, to shine.
- Wiktionary etymology note: {{bor+|en|fr|incandescent}}, from {{der|en|la|incandescens}}, from {{m|la|incandesco|t=be heated, glow}}, from {{af|la|in-|pos1=intensifying prefix|candesco|t2=become white|nocat=1}}, from {{m|la|candidus|t=white}}.. https://en.wiktionary.org/wiki/Incandescent

### Iridescent
- Meaning (adjective): Showing shifting rainbow colours as the light changes.
- Dictionary check: adjective: Producing a display of lustrous, rainbow-like colors; prismatic.; adjective: Brilliant, lustrous, or colorful.. https://api.dictionaryapi.dev/api/v2/entries/en/iridescent
- Origin written in the library: Coined around 1800 from Latin iris, rainbow, and the suffix -escent.
- Wiktionary etymology note: Coined around 1800, from {{af|en|lang1=la|iris|alt1=iris, iridis|t1=rainbow|-escent}}.. https://en.wiktionary.org/wiki/Iridescent

### Labyrinthine
- Meaning (adjective): Like a maze; intricate and hard to follow.
- Dictionary check: adjective: Physically resembling a labyrinth; with the qualities of a maze.; adjective: Convoluted, baffling, confusing, perplexing.. https://api.dictionaryapi.dev/api/v2/entries/en/labyrinthine
- Origin written in the library: From labyrinth, Greek labyrinthos, a maze.
- Wiktionary etymology note: From {{suffix|en|labyrinth|ine}} from {{der|en|grc|λᾰβύρῐνθος||a maze}}.. https://en.wiktionary.org/wiki/Labyrinthine

### Limpid
- Meaning (adjective): Clear and transparent; also, of writing, easy to follow.
- Dictionary check: adjective: Clear, transparent or bright.. https://api.dictionaryapi.dev/api/v2/entries/en/limpid
- Origin written in the library: French limpide, from Latin limpidus, clear.
- Wiktionary etymology note: {{etymon|en|:der|fr:limpide|tree=1}} From {{der|en|fr|limpide}}, from {{der|en|la|limpidus}}.. https://en.wiktionary.org/wiki/Limpid

### Luminous
- Meaning (adjective): Giving off light; brightly lit.
- Dictionary check: adjective: Emitting light; glowing brightly.; adjective: Brightly illuminated.. https://api.dictionaryapi.dev/api/v2/entries/en/luminous
- Origin written in the library: Middle French lumineus, from Latin luminosus, full of light.
- Wiktionary etymology note: {{root|en|ine-pro|*lewk-}} Borrowed from {{bor|en|frm|lumineus}}, from {{der|en|la|lūminōsus}}.. https://en.wiktionary.org/wiki/Luminous

### Nebulous
- Meaning (adjective): Hazy or cloud-like; also vague and poorly defined.
- Dictionary check: adjective: In the form of a cloud or haze; hazy.; adjective: Vague or ill-defined.. https://api.dictionaryapi.dev/api/v2/entries/en/nebulous
- Origin written in the library: Latin nebulosus, misty, from nebula, mist or cloud.
- Wiktionary etymology note: {{ety|en|:inh|enm:nebulous|:afeq|nebula|-ous}} {{inh+|en|enm|nebulous}}, from {{der|en|frm|nebuleus}}, from {{der|en|la|nebulōsus||full of mist, foggy, cloudy}}, from {{m|la|nebula||mist, vapour, cloud}}, from {{der|en|ine-pro|*nébʰos||cloud, vapor, fog, moist, sky}}. {{surf|en|n. https://en.wiktionary.org/wiki/Nebulous

### Opalescent
- Meaning (adjective): Showing a milky play of colour, like an opal.
- Dictionary check: adjective: Exhibiting a milky iridescence like that of an opal.. https://api.dictionaryapi.dev/api/v2/entries/en/opalescent
- Origin written in the library: From opal and the suffix -escent; first recorded in 1814.
- Wiktionary etymology note: From {{suffix|en|opal|escent}}, after {{m|en|opalescence}} or {{der|en|fr|opalescent}}. First attested in 1814.<ref>{{R:OED Online|pos=adj|id=1104848646}}</ref>. https://en.wiktionary.org/wiki/Opalescent

### Pellucid
- Meaning (adjective): Transparent, or clearly expressed.
- Dictionary check: adjective: Allowing the passage of light; transparent.; adjective: Easily understood; clear.. https://api.dictionaryapi.dev/api/v2/entries/en/pellucid
- Origin written in the library: Latin pellucidus, shining through, from per (through) and lucidus (bright).
- Wiktionary etymology note: {{etymon|en|:lbor|la:pellūcidus|tree=1}} The {{glossary|adjective}} is a {{lbor|en|la|pellūcidus|nocap=1}}, {{m|la|perlucidus|t=transparent, pellucid; very bright; very understandable}}, from {{m|la|per-|pos={{glossary|prefix}} meaning ‘through; throughout; completely, thoroughly. https://en.wiktionary.org/wiki/Pellucid

### Resplendent
- Meaning (adjective): Shining brilliantly; splendid to look at.
- Dictionary check: adjective: Shiny and colourful, and thus pleasing to the eye.; adjective: Exhibiting the property of resplendency in Peano arithmetic.. https://api.dictionaryapi.dev/api/v2/entries/en/resplendent
- Origin written in the library: Latin resplendere, to shine back, from re- and splendere, to shine.
- Wiktionary etymology note: From the obsolete sense of the English verb {{m|en|splendish||to shine}}, from {{uder|en|la|splendere||to shine}}, or from {{suffix|en|resplend|ent}}, from {{uder|en|la|resplendere||to shine back, glitter}}.. https://en.wiktionary.org/wiki/Resplendent

### Winsome
- Meaning (adjective): Charming in an open, engaging way.
- Dictionary check: adjective: Charming, engaging, winning; inspiring approval and trust, especially if in an innocent manner.. https://api.dictionaryapi.dev/api/v2/entries/en/winsome
- Origin written in the library: Old English wynsum, pleasant, from wynn, joy.
- Wiktionary etymology note: {{root|en|ine-pro|*wenh₁-}} {{inh+|en|enm|wynsom}}, {{m|enm|winsom}}, {{m|enm|winsome}}, {{m|enm|winsum}}, {{m|enm|wunsum|t=beautiful; agreeable, gracious, pleasant; generous; of situations: favourable, propitious}}, from {{inh|en|ang|wynsum|t=joyful, merry, pleasant; winsome}}, . https://en.wiktionary.org/wiki/Winsome

### Wanderlust
- Meaning (noun): A strong urge to travel.
- Dictionary check: noun: A strong impulse or longing to travel.; verb: To feel a strong impulse or longing to travel.; verb: To roam or travel widely.. https://api.dictionaryapi.dev/api/v2/entries/en/wanderlust
- Origin written in the library: German Wanderlust, a love of wandering.
- Wiktionary etymology note: {{root|en|ine-pro|*wendʰ-|*lew-}} {{ety|en|:bor|de:Wanderlust|tree=1}} {{bor+|en|de|Wanderlust|t=an urge to travel; a love of the ‘great outdoors’}}, from {{m|de|wandern|t=to wander; to hike}} + {{m|de|Lust|t=a desire, a wish to do or have something; fun, pleasure}}; analysable a. https://en.wiktionary.org/wiki/Wanderlust

### Nocturne
- Meaning (noun): A work of art about the night; often a dreamy piano piece.
- Dictionary check: noun: A work of art relating or dedicated to the night.; noun: A dreamlike or pensive composition, usually for the piano.. https://api.dictionaryapi.dev/api/v2/entries/en/nocturne
- Origin written in the library: French nocturne, from Latin nocturnus, of the night.
- Wiktionary etymology note: {{word|en|ine|nókʷts}} Borrowed from {{bor|en|fr|nocturne|lit=nocturnal}}, from {{der|en|la|nocturnus}}. {{doublet|en|notturno}}.. https://en.wiktionary.org/wiki/Nocturne

### Aureole
- Meaning (noun): A halo of light around a holy figure, or any ring of light.
- Dictionary check: noun: A circle of light or halo around the head of a deity or a saint.; noun: (by extension) Any luminous or colored ring that encircles something.. https://api.dictionaryapi.dev/api/v2/entries/en/aureole
- Origin written in the library: Medieval Latin aureola corona, golden crown.
- Wiktionary etymology note: From {{inh|en|enm|aureole}}, from {{der|en|fro|aureole|}}, from {{der|en|la-med|aureola|}} ({{m|la|corona|}}) ({{m-g|golden (crown)}}). {{dbt|en|oriole}}.. https://en.wiktionary.org/wiki/Aureole

### Bucolic
- Meaning (adjective): Of the countryside; pastoral and rural.
- Dictionary check: adjective: Rustic, pastoral, country-styled.; adjective: Relating to the pleasant aspects of rustic country life.. https://api.dictionaryapi.dev/api/v2/entries/en/bucolic
- Origin written in the library: Latin bucolicus, from Greek boukolikos, of herdsmen.
- Wiktionary etymology note: {{PIE word|en|gʷṓws}} {{root|en|ine-pro|*kʷel-}} {{bor+|en|la|būcolicus}}, from {{der|en|grc|βουκολικός||rustic, pastoral; meter used by pastoral poets|lit=pertaining to cowherds}}.. https://en.wiktionary.org/wiki/Bucolic

### Cynosure
- Meaning (noun): A centre of attention; originally the constellation Ursa Minor, or the North Star used as a guide.
- Dictionary check: noun: (usually capitalized) Ursa Minor or Polaris, the North Star, used as a guide by navigators.; noun: That which serves to guide or direct; a guiding star.. https://api.dictionaryapi.dev/api/v2/entries/en/cynosure
- Origin written in the library: Middle French Cynosure, from Latin Cynosura, from Greek Kynosoura, dog's tail, the Greek name for Ursa Minor.
- Wiktionary etymology note: From {{bor|en|frm|Cynosure||Ursa Minor; Polaris}}, from {{der|en|la|Cynosūra||Ursa Minor}}, from {{der|en|grc|Κυνοσούρα||Ursa Minor|lit=dog’s tail}}, from {{m|grc|κύων|κυνός|dog's}} + {{m|grc|οὐρά||tail}}.. https://en.wiktionary.org/wiki/Cynosure
- Merriam-Webster: a centre of attention; originally Ursa Minor or the North Star. https://www.merriam-webster.com/dictionary/cynosure

### Chatoyant
- Meaning (adjective): Showing a shifting band of light, like a cat's eye.
- Dictionary check: noun: A hard stone, such as the cat's-eye, which presents on a polished surface, and in the interior, an undulating or wavy light.; adjective: (jewelry) Having a certain optical reflectance effect, which can be likened to the sheen of a spool of silk.. https://api.dictionaryapi.dev/api/v2/entries/en/chatoyant
- Origin written in the library: French chatoyant, from chatoyer, to gleam like a cat's eye, from chat, cat.
- Wiktionary etymology note: From {{bor|en|fr|chatoyant}}, present participle of {{m|fr|chatoyer||to iridesce, like a cat's eye}}, from {{m|fr|chat||cat|pos=because of the reflective qualities of a cat's eye}}.. https://en.wiktionary.org/wiki/Chatoyant

### Aplomb
- Meaning (noun): Self-assurance and poise.
- Dictionary check: noun: Self-confidence; poise; composure.; noun: The apparent elegance and precision exhibited by a confident, accomplished dancer.. https://api.dictionaryapi.dev/api/v2/entries/en/aplomb
- Origin written in the library: French aplomb, uprightness, from a plomb, according to the plumb line.
- Wiktionary etymology note: {{ubor|en|fr|aplomb||[[plumb line]]}}. . https://en.wiktionary.org/wiki/Aplomb

### Aureate
- Meaning (adjective): Golden in colour or shine; also, of language, elaborately ornate.
- Dictionary check: adjective: Golden in color or shine.; adjective: Of language: characterized by the use of (excessively) ornamental or grandiose terms, often of Latin or French origin.. https://api.dictionaryapi.dev/api/v2/entries/en/aureate
- Origin written in the library: Latin aureatus, adorned with gold, from aureus, golden.
- Wiktionary etymology note: Borrowed from {{bor|en|la|aureatus||adorned or decorated with gold}}. Equivalent to {{af|en|aureus|-ate|lang1=la|t1=golden, gilded|id2=adjective|pos2=adjective-forming suffix}}. . https://en.wiktionary.org/wiki/Aureate

### Azure
- Meaning (adjective): Sky blue.
- Dictionary check: noun: A blue colour on a coat of arms, represented in engraving by horizontal parallel lines.; noun: The clear blue colour of the sky; also, a pigment or dye of this colour.; verb: To colour blue.. https://api.dictionaryapi.dev/api/v2/entries/en/azure
- Origin written in the library: Old French azur, from Arabic lazaward, lapis lazuli; the l was dropped as if it were the article.
- Wiktionary etymology note: From {{inh|en|enm|asure}}, from {{der|en|fro|azur}}, derived from {{der|en|ar|لَازَوَرْد|t=lapis lazuli}}, dropping the '''''l''''' as if it were equivalent to the French article {{m|fr|l'}}. The Arabic is from {{der|en|fa-cls|لاجورد|tr=lājward|t=lapis lazuli}}, from the region o. https://en.wiktionary.org/wiki/Azure

### Balm
- Meaning (noun): A fragrant ointment, or anything that soothes.
- Dictionary check: noun: Any of various aromatic resins exuded from certain plants, especially trees of the genus Commiphora of Africa, Arabia and India and Myroxylon of South America.; noun: A plant or tree yielding such substance.; verb: To anoint with balm, or with anything medicinal.. https://api.dictionaryapi.dev/api/v2/entries/en/balm
- Origin written in the library: Middle English basme or baume, from Latin balsamum, balsam.
- Wiktionary etymology note: {{inh+|en|enm|bawme}}, borrowed from {{der|en|xno|-}} and {{der|en|frm|baume}}, from {{der|en|fro|basme}}, from {{der|en|la|balsamum}}, itself from {{der|en|grc|βάλσαμον}}. The spelling was modified around the 16th century to conform to Latin etymology. {{dbt|en|balsam|desman}}. . https://en.wiktionary.org/wiki/Balm

### Cadence
- Meaning (noun): A rhythmic flow of sound, or the beat of a movement.
- Dictionary check: noun: The act or state of declining or sinking.; noun: Balanced, rhythmic flow.; verb: To give a cadence to.. https://api.dictionaryapi.dev/api/v2/entries/en/cadence
- Origin written in the library: Middle French cadence, from Italian cadenza, the close of a musical phrase, from Latin cadere, to fall.
- Wiktionary etymology note: {{root|en|ine-pro|*ḱh₂d-}} {{bor+|en|frm|cadence}}, from {{der|en|roa-oit|cadenza|t=conclusion of a phrase of music}}, from {{der|en|la|*cadentia|lit=a falling}}, form of {{m|la|cadēns}}, the present participle of {{m|la|cadō|t=to fall, to cease}}. The Latin verb is inherited, vi. https://en.wiktionary.org/wiki/Cadence

### Clarion
- Meaning (noun): A shrill trumpet, or a clear call to action.
- Dictionary check: noun: A medieval brass instrument, related to the trumpet, or its sound.; noun: A different type of musical instrument resembling an organ.; verb: To sound a clarion (trumpet-like instrument).. https://api.dictionaryapi.dev/api/v2/entries/en/clarion
- Origin written in the library: Medieval Latin clario, from Latin clarus, clear.
- Wiktionary etymology note: The is derived from , , from , , from , , , from , ; ultimately from . The is from an use of the noun.. https://en.wiktionary.org/wiki/Clarion

### Dulcet
- Meaning (adjective): Sweet and pleasant, especially of a voice or musical sound.
- Dictionary check: adjective: Sweet, especially when describing voice or tones; melodious.; adjective: Generally pleasing; agreeable.. https://api.dictionaryapi.dev/api/v2/entries/en/dulcet
- Origin written in the library: Old French doucet, from dolz or dulce, sweet, from Latin dulcis.
- Wiktionary etymology note: From {{inh|en|enm|doucet}}, from {{der|en|fro|doucet}}, from {{m|fro|dulz}}, {{m|fro|dulce||sweet, pleasant}} + diminutive {{m|fro|-et}}, from {{der|en|la|dulcis||sweet, pleasant}}. Cognate with {{cog|es|dulce}}, {{cog|fr|doux}}, {{cog|it|dolce}}, {{cog|pt|doce}}, and {{cog|ro|du. https://en.wiktionary.org/wiki/Dulcet

### Elysian
- Meaning (adjective): Blissful or heavenly; of Elysium, the paradise of Greek myth.
- Dictionary check: adjective: Of or pertaining to Elysian or Elysium, the location.; adjective: Blissful, happy, heavenly.. https://api.dictionaryapi.dev/api/v2/entries/en/elysian
- Origin written in the library: From Elysium, Greek Elysion, the home of the blessed dead; in English by 1579.
- Wiktionary etymology note: etymology checked against Wiktionary. https://en.wiktionary.org/wiki/Elysian

### Epiphany
- Meaning (noun): A sudden insight or realisation; also the Christian feast of the visit of the Magi.
- Dictionary check: noun: The appearance of Jesus Christ to the Magi on the twelfth day after Christmas.; noun: An annual Christian feast celebrating this event.; noun: An illuminating realization or discovery, often resulting in a personal feeling of elation, awe, or wonder.. https://api.dictionaryapi.dev/api/v2/entries/en/epiphany
- Origin written in the library: Greek epiphaneia, a manifestation or appearance.
- Wiktionary etymology note: From , from , from , from , from , from + . English Epiphany (of Christ) since the 14th century, generic use since the 17th century.. https://en.wiktionary.org/wiki/Epiphany

### Florid
- Meaning (adjective): Elaborately ornate, or flushed with a rosy colour.
- Dictionary check: adjective: Having a rosy or pale red colour; ruddy.; adjective: Elaborately ornate; flowery.. https://api.dictionaryapi.dev/api/v2/entries/en/florid
- Origin written in the library: Latin floridus, flowering, from flos, flower.
- Wiktionary etymology note: {{etymon|en|:uder|fr:floride<ety:uder<la:flōridus>>|tree=1}} {{root|en|ine-pro|*bʰleh₃-}} From {{uder|en|fr|floride||flourishing}}, from {{uder|en|la|floridus||flowery, blooming}}. {{doublet|en|Florida}}. . https://en.wiktionary.org/wiki/Florid

### Fugue
- Meaning (noun): A musical form in which a theme is taken up in turn by several voices.
- Dictionary check: noun: A contrapuntal piece of music wherein a particular melody is played in a number of voices, each voice introduced in turn by playing the melody.; noun: Anything in literature, poetry, film, painting, etc., that resembles a fugue in structure or in its elaborate complexity and formality.; verb: To improvise, in singing, by introducing vocal ornamentation to fill gaps etc.. https://api.dictionaryapi.dev/api/v2/entries/en/fugue
- Origin written in the library: Italian fuga, from Latin fuga, flight; the theme seems to flee and be pursued.
- Wiktionary etymology note: Borrowed from , from , from , from ; compare . Apparently from the metaphor that the first part starts alone on its course, and is pursued by later parts. .. https://en.wiktionary.org/wiki/Fugue

### Idyll
- Meaning (noun): A short pastoral poem, or a peaceful, simple scene or time.
- Dictionary check: noun: Any poem or short written piece composed in the style of Theocritus' short pastoral poems, the Idylls.; noun: An episode or series of events or circumstances of pastoral or rural simplicity, fit for an idyll; a carefree or lighthearted experience.. https://api.dictionaryapi.dev/api/v2/entries/en/idyll
- Origin written in the library: Latin idyllium, from Greek eidyllion, a short poem, from eidos, form.
- Wiktionary etymology note: {{root|en|ine-pro|*weyd-}} From {{uder|en|la|īdyllium}}, from {{uder|en|grc|εἰδύλλιον|}}, from diminutive of {{m|grc|εἶδος||form, shape}}. . https://en.wiktionary.org/wiki/Idyll

### Incarnadine
- Meaning (adjective): Flesh-coloured, or crimson like blood.
- Dictionary check: noun: The pale pink or pale red colour of flesh; carnation.; noun: The blood-red colour of raw flesh; crimson.; verb: To make flesh-coloured.. https://api.dictionaryapi.dev/api/v2/entries/en/incarnadine
- Origin written in the library: French incarnadin, from Italian incarnadino, from incarnato, flesh-coloured.
- Wiktionary etymology note: {{root|en|ine-pro|*(s)ker-|id=cut}} The {{glossary|adjective}} is derived from {{der|en|fr|incarnadin}}, {{m|fr|incarnadine}}, from {{der|en|it|incarnadino}}, a variant of {{m|it|incarnatino|t=carnation; flesh colour}}, from {{m|it|incarnato|t=embodied, incarnate}} + {{m|it|-ino|. https://en.wiktionary.org/wiki/Incarnadine

### Jocund
- Meaning (adjective): Cheerful and light-hearted.
- Dictionary check: adjective: Jovial; exuberant; lighthearted; merry and in high spirits; exhibiting happiness.. https://api.dictionaryapi.dev/api/v2/entries/en/jocund
- Origin written in the library: Old French jocond, from Latin iucundus, pleasant.
- Wiktionary etymology note: From {{der|en|fro|jocond}}, from {{uder|en|la|iūcundus||pleasant, agreeable}}. {{doublet|en|jucund}}. . https://en.wiktionary.org/wiki/Jocund

### Knell
- Meaning (noun): The sound of a bell rung slowly, especially for a death; also a sign that something is ending.
- Dictionary check: noun: The sound of a bell knelling; a toll (particularly one signalling a death).; noun: A sign of the end or demise of something or someone.; verb: To ring a bell slowly, especially for a funeral; to toll.. https://api.dictionaryapi.dev/api/v2/entries/en/knell
- Origin written in the library: Old English cnyllan, to strike or toll.
- Wiktionary etymology note: From {{inh|en|enm|knyllen}}, from {{inh|en|ang|cnyllan|t=to strike; knock; clap}}, from {{inh|en|gmw-pro|*knuʀlijan}}, from {{inh|en|gem-pro|*knuzlijaną|t=to beat; push; mash}}, from {{der|en|ine-pro|*gen-|t=to squeeze, pinch, kink, ball up}}. . https://en.wiktionary.org/wiki/Knell

### Languor
- Meaning (noun): A pleasant dreamy stillness, or a tired listlessness.
- Dictionary check: noun: A state of the body or mind caused by exhaustion or disease and characterized by a languid or weary feeling; lassitude; an instance of this.; noun: Melancholy caused by lovesickness, sadness, etc.; an instance of this.. https://api.dictionaryapi.dev/api/v2/entries/en/languor
- Origin written in the library: Middle English langour, from Latin languor, faintness or weariness.
- Wiktionary etymology note: {{root|en|ine-pro|*(s)leg-|*(s)leh₁g-}} The {{glossary|noun}} is derived from {{inh|en|enm|langore}}, {{m|enm|langour|t=disease, illness; misery, sadness; suffering; condition or event causing sadness, suffering, etc.; unwholesomeness; idleness, inertia; depression, self-disgust;. https://en.wiktionary.org/wiki/Languor

### Lilt
- Meaning (noun): A light, springing rhythm in speech, song or movement.
- Dictionary check: noun: Animated, brisk motion; spirited rhythm; sprightliness.; noun: A lively song or dance; a cheerful tune.; verb: To do something rhythmically, with animation and quickness, usually of music.. https://api.dictionaryapi.dev/api/v2/entries/en/lilt
- Origin written in the library: Middle English lilten or lulten, to sound cheerfully.
- Wiktionary etymology note: From {{inh|en|enm|lilten}}, {{m|enm|lulten}}. . https://en.wiktionary.org/wiki/Lilt

### Lucent
- Meaning (adjective): Shining, or clear and translucent.
- Dictionary check: adjective: Emitting light; shining, luminous.; adjective: Translucent; clear, lucid.. https://api.dictionaryapi.dev/api/v2/entries/en/lucent
- Origin written in the library: Latin lucens, shining, from lucere, to shine.
- Wiktionary etymology note: {{root|en|ine-pro|*lewk-}} From {{bor|en|la|lūcēns|lūcentem}}, the present participle of {{m|la|lūceō|lūcēre|to shine}}. . https://en.wiktionary.org/wiki/Lucent

### Mirth
- Meaning (noun): Merriment; cheerful laughter and high spirits.
- Dictionary check: noun: The emotion usually following humour and accompanied by laughter; merriment; jollity; gaiety.; noun: That which causes merriment.. https://api.dictionaryapi.dev/api/v2/entries/en/mirth
- Origin written in the library: Old English myrgth, joy or pleasure.
- Wiktionary etymology note: From {{inh|en|enm|merth}}, {{m|enm|myrthe}}, {{m|enm|murhthe}}, from {{inh|en|ang|myrgþ|t=mirth, joy}}, from {{inh|en|gmw-pro|*murgīþu|*murgiþu|t=briefness, brevity}}; equivalent to {{af|en|merry|-th|id2=abstract nominal|pos2=abstract nominal suffix}}. Cognate with {{cog|dum|merc. https://en.wiktionary.org/wiki/Mirth

### Murmuration
- Meaning (noun): A low murmur; also a flock of starlings in flight.
- Dictionary check: noun: An act or instance of murmuring.; noun: (collective) A flock of starlings.. https://api.dictionaryapi.dev/api/v2/entries/en/murmuration
- Origin written in the library: Latin murmuratio, a murmuring. The flock sense is a later English use.
- Wiktionary etymology note: 1350–1400; {{bor|en|la-med|murmuratio||murmuring, grumbling}}, equivalent to {{af|en|murmur|-ation}}. The {{m-g|flock of starlings}} sense is probably derived from the sound of the very large groups that starlings form at dusk. . https://en.wiktionary.org/wiki/Murmuration

### Nadir
- Meaning (noun): The lowest point; in astronomy, the point directly beneath the observer.
- Dictionary check: noun: The point of the celestial sphere, directly opposite the zenith; inferior pole of the horizon; point of the celestial sphere directly under the place of observation.; noun: The lowest point; time of greatest depression.; verb: To extend (a beehive) by adding an empty box at the base.. https://api.dictionaryapi.dev/api/v2/entries/en/nadir
- Origin written in the library: Medieval Latin nadir, from Arabic nazir as-samt, the point opposite the zenith.
- Wiktionary etymology note: From {{bor|en|la-med|nadir}}, from {{der|en|ar|نَظِير السَّمْت}}, composed of {{m|ar|نَظِير||counterpart, corresponding to}} and {{m|ar|سمت|السَّمْت|the zenith}}. . https://en.wiktionary.org/wiki/Nadir

### Nemesis
- Meaning (noun): A rival or downfall; a just punishment that catches up with someone.
- Dictionary check: noun: An archenemy; noun: (chiefly non-North American usage) A person or character who specifically brings about the downfall of another person or character.. https://api.dictionaryapi.dev/api/v2/entries/en/nemesis
- Origin written in the library: From Nemesis, the Greek goddess of retribution.
- Wiktionary etymology note: {{root|en|ine-pro|*nem-|id=distribute}} From the Greek goddess of retribution [[Nemesis]] ({{der|en|grc|Νέμεσις}}); unrelated to {{m|en|nemes}}, which is from Egyptian. . https://en.wiktionary.org/wiki/Nemesis

### Oracle
- Meaning (noun): A shrine or person believed to give divine advice; also a wise authority.
- Dictionary check: noun: A shrine dedicated to some prophetic deity.; noun: A person such as a priest through whom the deity is supposed to respond with prophecy or advice.; verb: To utter oracles or prophecies.. https://api.dictionaryapi.dev/api/v2/entries/en/oracle
- Origin written in the library: Latin oraculum, from orare, to speak or pray.
- Wiktionary etymology note: From {{inh|en|enm|oracle}}, from {{der|en|fro|oracle|g=m}}, from {{der|en|la|ōrāculum|g=n}}. . https://en.wiktionary.org/wiki/Oracle

### Paean
- Meaning (noun): A song of praise or triumph.
- Dictionary check: noun: A chant or song, especially a hymn of thanksgiving for deliverance or victory, to Apollo or sometimes another god or goddess; hence any song sung to solicit victory in battle.; noun: (by extension) Any loud and joyous song; a song of triumph.; verb: To sing a paean; to praise.. https://api.dictionaryapi.dev/api/v2/entries/en/paean
- Origin written in the library: Latin paean, from Greek paian, a hymn, originally to Apollo.
- Wiktionary etymology note: [[File:Six Greek sculptors (1915) (14596983099).jpg|thumb|A statue of the [[Greek]] and [[Roman]] [[god]] [[Apollo]], possibly an early work of {{w|Phidias}}, in the collection of the Museo delle Terme (now part of the {{w|National Roman Museum}}) in [[Rome]], [[Italy]].<ref>{{ci. https://en.wiktionary.org/wiki/Paean

### Pensive
- Meaning (adjective): Deeply thoughtful, often with a touch of sadness.
- Dictionary check: adjective: Having the appearance of deep, often melancholic, thinking.; adjective: Looking thoughtful, especially from sadness.. https://api.dictionaryapi.dev/api/v2/entries/en/pensive
- Origin written in the library: Old French pensif, thoughtful, from penser, to think.
- Wiktionary etymology note: {{root|en|ine-pro|*(s)pend-}} From {{inh|en|enm|pensif}}, {{m|enm|pensyfe}}, {{m|enm|pencyve}}, from {{der|en|fro|pensif|t=thoughtful}}, from {{m|fro|penser|t=to think}} (from {{uder|en|la|pēnsō}}) + {{m|fr|-if}} (English {{m|en|-ive}}). . https://en.wiktionary.org/wiki/Pensive

### Redolent
- Meaning (adjective): Fragrant; also strongly suggestive of something.
- Dictionary check: adjective: Fragrant or aromatic; having a sweet scent.; adjective: Having the smell of the article in question.. https://api.dictionaryapi.dev/api/v2/entries/en/redolent
- Origin written in the library: Latin redolens, giving off a smell, from redolere.
- Wiktionary etymology note: {{root|en|ine-pro|*h₃ed- (smell)}} From {{inh|en|enm|redolent}} (first attested in 1400), from {{der|en|fro|redolent}}, from {{der|en|la|redolentem}}, present participle of {{m|la|redoleō||to emit a scent}}, from {{m|la|red-}} + {{m|la|oleō||to smell}}. . https://en.wiktionary.org/wiki/Redolent

### Requiem
- Meaning (noun): A Mass for the dead, or music written for such a Mass.
- Dictionary check: noun: A mass (especially Catholic) to honor and remember a dead person.; noun: A musical composition for such a mass.. https://api.dictionaryapi.dev/api/v2/entries/en/requiem
- Origin written in the library: Latin requiem, rest, the first word of the introit Requiem aeternam.
- Wiktionary etymology note: {{root|en|ine-pro|*kʷyeh₁-}} From {{inh|en|enm|requiem}}, from {{der|en|la|requiem}}, the first word of the [[introit]] for the traditional requiem mass, an alternative [[accusative case]] of {{der|en|la|requiēs||rest, repose}}, from {{m|la|re-||again}} + {{m|la|quiēs||rest, quie. https://en.wiktionary.org/wiki/Requiem

### Rivulet
- Meaning (noun): A very small stream.
- Dictionary check: noun: A small brook or stream; a streamlet.; noun: Perizoma affinitatum, a geometrid moth.. https://api.dictionaryapi.dev/api/v2/entries/en/rivulet
- Origin written in the library: Italian rivoletto, a little stream, from rivo, a brook.
- Wiktionary etymology note: From {{der|en|it|rivoletto}}, diminutive of {{m|it|rivolo||trickle, little stream}}, diminutive of {{m|it|rivo||stream, brook, creek}}, ultimately from {{der|en|la|rīvulus}}, diminutive of {{m|la|rīvus}}. {{surf|en|la:rīvus|-ule|-et}}. . https://en.wiktionary.org/wiki/Rivulet

### Seraphic
- Meaning (adjective): Angelic; pure and serene.
- Dictionary check: adjective: Of or relating to a seraph or the seraphim.; adjective: Pure and sublime; angelic.. https://api.dictionaryapi.dev/api/v2/entries/en/seraphic
- Origin written in the library: Medieval Latin seraphicus, from seraphim, from Hebrew saraf.
- Wiktionary etymology note: From {{bor|en|la-med|seraphicus}}, from {{der|en|la-lat|seraphīm}}, {{m|la|seraphīn}}, from {{der|en|he|שָׂרָף|tr=saráf|t=seraph}}. {{surf|en|seraph|-ic}}. . https://en.wiktionary.org/wiki/Seraphic

### Solace
- Meaning (noun): Comfort in sorrow or loneliness.
- Dictionary check: noun: Comfort or consolation in a time of loneliness or distress.; noun: A source of comfort or consolation.; verb: To give solace to; comfort; cheer; console.. https://api.dictionaryapi.dev/api/v2/entries/en/solace
- Origin written in the library: Old French solas, from Latin solacium, consolation.
- Wiktionary etymology note: From {{der|en|fro|solas}}, from {{der|en|la|sōlācium|t=consolation}}, root from {{der|en|ine-pro|*selh₂-|t=mercy, comfort}}. . https://en.wiktionary.org/wiki/Solace

### Sonnet
- Meaning (noun): A poem of fourteen lines, usually in iambic pentameter, with a set rhyme scheme.
- Dictionary check: noun: A fixed verse form of Italian origin consisting of fourteen lines that are typically five-foot iambics and rhyme according to one of a few prescribed schemes.; verb: To compose sonnets.; verb: To celebrate in sonnets; to write a sonnet about.. https://api.dictionaryapi.dev/api/v2/entries/en/sonnet
- Origin written in the library: French sonnet, from Italian sonetto, a little song.
- Wiktionary etymology note: Borrowed from {{bor|en|frm|sonnet}}, from {{der|en|it|sonetto}}, from {{der|en|pro|sonet||a song}}, diminutive of {{m|pro|son||song, sound}}, from {{der|en|la|sonus||sound}}.  [[File:Rossetti on sonnet, 1880.jpg|400px|thumb|A '''sonnet''' about '''sonnets''' by [[w:Dante Gabriel . https://en.wiktionary.org/wiki/Sonnet

### Talisman
- Meaning (noun): An object believed to bring luck or protection.
- Dictionary check: noun: A magical object providing protection against ill will, or the supernatural, or conferring the wearer with a boon such as good luck, good health, or power(s).. https://api.dictionaryapi.dev/api/v2/entries/en/talisman
- Origin written in the library: French talisman; the further history runs through Arabic tilsam and Greek telesma.
- Wiktionary etymology note: {{root|en|ine-pro|*kʷel-}} From {{bor|en|fr|talisman}}, partly from {{der|en|ar|طِلَّسْم||payment}}, from {{der|en|grc|τέλεσμα||payment}}; and partly directly from {{der|en|gkm|-}} {{m|grc|τέλεσμα||talisman, religious rite, completion}}, from {{m|grc|τελέω||to perform religious r. https://en.wiktionary.org/wiki/Talisman

### Threnody
- Meaning (noun): A song or poem of lament for the dead.
- Dictionary check: noun: A song or poem of lamentation or mourning for a dead person; a dirge; an elegy.. https://api.dictionaryapi.dev/api/v2/entries/en/threnody
- Origin written in the library: Greek threnodia, a lament, from threnos, a dirge, and oide, a song.
- Wiktionary etymology note: From {{bor|en|grc|θρηνῳδία||lamentation}}. Compare the {{cog|la-new|thrēnōdia}}. . https://en.wiktionary.org/wiki/Threnody

### Tintinnabulation
- Meaning (noun): The ringing or tinkling of bells.
- Dictionary check: noun: A tinkling sound, as of a bell or of breaking glass.; noun: The ringing of bells.. https://api.dictionaryapi.dev/api/v2/entries/en/tintinnabulation
- Origin written in the library: From Latin tintinnabulum, a bell; the noun was popularised by Edgar Allan Poe.
- Wiktionary etymology note: Noun of action from {{m|en|tintinnabulate}}, from {{uder|en|la|tintinnabulum||a bell}}, from {{m|la|tintinō}}, a reduplicated form of {{m|la|tinnio|tinniō|ring, jingle}}. . https://en.wiktionary.org/wiki/Tintinnabulation

### Umbra
- Meaning (noun): The fully dark inner part of a shadow; also the dark centre of a sunspot.
- Dictionary check: noun: The fully shaded inner region of a shadow cast by an opaque object.; noun: The central region of a sunspot.. https://api.dictionaryapi.dev/api/v2/entries/en/umbra
- Origin written in the library: Latin umbra, shadow.
- Wiktionary etymology note: Borrowed from {{bor|en|la|umbra||shadow, ghost}}. {{doublet|en|umber}}. . https://en.wiktionary.org/wiki/Umbra

### Utopia
- Meaning (noun): An imagined perfect society or place.
- Dictionary check: noun: A world in which everything and everyone works in perfect harmony.. https://api.dictionaryapi.dev/api/v2/entries/en/utopia
- Origin written in the library: New Latin Utopia, the island in Thomas More's book of 1516, from Greek ou (not) and topos (place).
- Wiktionary etymology note: {{etymon|en|:der|la-new:Ūtopia|tree=1}} From {{der|en|la-new|Ūtopia}}, the name of a fictional island possessing a seemingly perfect socio-politico-legal system in the book ''{{w|Utopia (book)|Utopia}}'' (1516) by {{w|Sir Thomas More}}. Coined from {{der|en|grc|οὐ||not}} + {{m|gr. https://en.wiktionary.org/wiki/Utopia

### Vesper
- Meaning (noun): The evening; also the bell that calls people to evening prayer.
- Dictionary check: noun: The bell that summons worshipers to vespers; the vesper-bell; noun: The evening.. https://api.dictionaryapi.dev/api/v2/entries/en/vesper
- Origin written in the library: Latin vesper, evening, also the evening star.
- Wiktionary etymology note: From {{uder|en|fro|vespre}}, from {{uder|en|la|vesper||evening star}}. The martini name was {{coinage|en|Ian Fleming|in=1953|nat=English|occ=novelist|nocap=1}} in his novel ''{{w|Casino Royale (novel)|Casino Royale}}'', where fictional secret agent {{w|James Bond}} concocts the r. https://en.wiktionary.org/wiki/Vesper

### Vestige
- Meaning (noun): A faint remaining trace of something that has mostly gone.
- Dictionary check: noun: The mark of the foot left on the earth.; noun: (by extension) A faint mark or visible sign left by something which is lost, or has perished, or is no longer present.. https://api.dictionaryapi.dev/api/v2/entries/en/vestige
- Origin written in the library: French vestige, from Latin vestigium, a footprint or trace.
- Wiktionary etymology note: From {{bor|en|fr|vestige}}, from {{der|en|la|vestīgium||footstep, footprint, track, the sole of the foot, a trace, mark}}. {{doublet|en|vestigium}}. . https://en.wiktionary.org/wiki/Vestige

### Wold
- Meaning (noun): An open, rolling upland, often a tract of high open country.
- Dictionary check: noun: An unforested or deforested plain, a grassland, a moor.; noun: A wood or forest, especially a wooded upland.. https://api.dictionaryapi.dev/api/v2/entries/en/wold
- Origin written in the library: Old English wald or weald, a forest or wooded upland; the sense later shifted toward open country.
- Wiktionary etymology note: From {{inh|en|enm|wald}}, {{m|enm|walde}}, {{m|enm|weld}}, {{m|enm|welde}}, {{m|enm|wold}}, {{m|enm|wolde}}, {{m|enm|woolde}}, {{m|enm|wæld}}, from {{inh|en|ang|wald}}, {{m|ang|weald}}, from {{inh|en|gmw-pro|*walþu}}, from {{inh|en|gem-pro|*walþuz|t=forest}}, possibly from a {{in. https://en.wiktionary.org/wiki/Wold

### Zenith
- Meaning (noun): The highest point; in astronomy, the point in the sky directly overhead.
- Dictionary check: noun: The point in the sky vertically above a given position or observer; the point in the celestial sphere opposite the nadir.; noun: The highest point in the sky reached by a celestial body.. https://api.dictionaryapi.dev/api/v2/entries/en/zenith
- Origin written in the library: Medieval Latin cenit, from Arabic samt, path or direction, in samt ar-ra's, the path over the head.
- Wiktionary etymology note: {{root|en|ine-pro|*mey- (change)}} {{root|en|ar|س م ت}} [[File:Zenith-Nadir-Horizon.svg|thumb|300px|right|Diagram showing the relationship between the '''zenith''', the [[nadir]], and different types of [[horizon]]. Note that the '''zenith''' is opposite the nadir.]] {{ety|en|:in. https://en.wiktionary.org/wiki/Zenith

### Hygge
- Meaning (noun): A Danish sense of cosiness, warmth and convivial ease.
- Dictionary check: noun: Cosiness, conviviality.; adjective: Cosy, convivial.. https://api.dictionaryapi.dev/api/v2/entries/en/hygge
- Origin written in the library: Danish hygge, comfort or cosiness.
- Wiktionary etymology note: {{bor+|en|da|hygge}}, {{bor|en|nn|hygge}} or {{bor|en|nb|hygge}}. . https://en.wiktionary.org/wiki/Hygge

### Fika
- Meaning (noun): A Swedish coffee break, taken as a pause with others.
- Dictionary check: noun: The practice of taking a break from daily activities to enjoy coffee.. https://api.dictionaryapi.dev/api/v2/entries/en/fika
- Origin written in the library: Swedish fika, a coffee break.
- Wiktionary etymology note: {{ety|en|:bor|sv:fika|text=+|tree=1}} . https://en.wiktionary.org/wiki/Fika

### Umami
- Meaning (noun): The savoury taste of foods such as seaweed, aged cheese and ripe tomatoes; one of the basic tastes.
- Dictionary check: noun: One of the five basic tastes, the savory taste of foods such as seaweed, cured fish, aged cheeses and meats.. https://api.dictionaryapi.dev/api/v2/entries/en/umami
- Origin written in the library: Japanese umami, from umai, delicious, and mi, taste.
- Wiktionary etymology note: {{etymon|en|:ubor|ja:旨味|tree=1}} From {{bor|en|ja|旨味}}, {{m|ja|うまみ|tr=umami}}, from {{m|ja|旨い|t=delicious|tr=umai}} + {{m|ja|み|tr=-mi|t=-ness}}, which describes the quality of a pleasant, savory taste. . https://en.wiktionary.org/wiki/Umami

### Maelstrom
- Meaning (noun): A powerful whirlpool, or any violent confusion.
- Dictionary check: noun: A large and violent whirlpool.; noun: Any violent or turbulent situation.. https://api.dictionaryapi.dev/api/v2/entries/en/maelstrom
- Origin written in the library: Dutch maelstrom, from malen, to grind or whirl, and strom, stream; first used of a whirlpool off Norway.
- Wiktionary etymology note: [[File:Maelstrom-Clarke.jpg|thumb|An [[illustration]] from 1919 by {{w|Harry Clarke}} of a [[boat#Noun|boat]] [[catch#Verb|caught]] in a maelstrom ''(sense 1)'' for {{w|Edgar Allan Poe}}’s [[short story]] ''{{w|A Descent into the Maelström}}'' (1841).{{ref|group=n|name=n1|From {{. https://en.wiktionary.org/wiki/Maelstrom

### Chrysalis
- Meaning (noun): The pupa of a butterfly, or the hard case around it; also a sheltered stage of growth.
- Dictionary check: noun: The pupa of a butterfly or moth, enclosed inside a cocoon, in which metamorphosis takes place.; noun: The cocoon itself.. https://api.dictionaryapi.dev/api/v2/entries/en/chrysalis
- Origin written in the library: Latin chrysalis, from Greek chrysallis, from chrysos, gold, for the metallic sheen of some pupae.
- Wiktionary etymology note: From {{bor|en|la|chrysalis}}, variant of {{m|la|chrȳsallis}}, from {{der|en|grc|χρυσαλλίς}}, usually derived from {{m|grc|χρυσός||[[gold]], [[golden]]}} + -αλλ- + {{m|grc|-ις||[[-id]]: ''[[form]]ing [[feminine]] [[noun]]s''}} but compare {{m|grc|θρυαλλίς}} and {{m|grc|ἀρυβαλλίς}}. https://en.wiktionary.org/wiki/Chrysalis
- Merriam-Webster: the pupa of a butterfly; also the hardened outer layer. The dictionary API’s “inside a cocoon” wording was not used. https://www.merriam-webster.com/dictionary/chrysalis

### Quintessence
- Meaning (noun): The purest or most perfect example of something.
- Dictionary check: noun: A thing that is the most perfect example of its type; the most perfect embodiment of something; epitome, prototype.; noun: A pure substance.; verb: To reduce to its purest and most concentrated essence.. https://api.dictionaryapi.dev/api/v2/entries/en/quintessence
- Origin written in the library: Medieval Latin quinta essentia, the fifth essence, thought to be the substance of the heavenly bodies.
- Wiktionary etymology note: {{PIE word|en|pénkʷe}} {{root|en|ine-pro|*h₁es-}} From {{inh|en|enm|-}}, borrowed from {{der|en|frm|-}}, from {{der|en|la-med|quinta essentia|t=fifth essence, [[aether]]}}, equivalent to {{af|en|quint-|essence}}. "Essence" in this context is a synonym for "element". In pre-atomic. https://en.wiktionary.org/wiki/Quintessence

### Verve
- Meaning (noun): Energy, spirit and enthusiasm, especially in art or performance.
- Dictionary check: noun: Excitement of imagination such as that which animates a poet, artist, or musician, in composing or performing; noun: Artistic energy and enthusiasm. https://api.dictionaryapi.dev/api/v2/entries/en/verve
- Origin written in the library: French verve, animation or spirit.
- Wiktionary etymology note: {{root|en|ine-pro|*werh₁-|*dʰeh₁-}} {{bor+|en|fr|verve|t=animation; caprice, whim; rapture; spirit; vigour; type of expression}},<ref>{{R:OED Online|pos=n|id=222815|date=June 2018}}</ref> probably from {{der|en|la-lat|verva}}, a variant of {{der|en|la|verba|t=words; discourse; ex. https://en.wiktionary.org/wiki/Verve

### Aestival
- Meaning (adjective): Of or belonging to summer.
- Dictionary check: adjective: Of or relating to summer.; adjective: Coming forth in the summer.. https://api.dictionaryapi.dev/api/v2/entries/en/aestival
- Origin written in the library: Latin aestivalis, of summer, from aestas, summer.
- Wiktionary etymology note: From [[Latin]] ''[[aestivalis]]''. . https://en.wiktionary.org/wiki/Aestival

### Hinterland
- Meaning (noun): The country lying inland from a coast, or the region around a city or port.
- Dictionary check: noun: The land immediately next to, and inland from, a coast.; noun: The rural territory surrounding an urban area, especially a port.. https://api.dictionaryapi.dev/api/v2/entries/en/hinterland
- Origin written in the library: German Hinterland, land behind, from hinter (behind) and Land (land).
- Wiktionary etymology note: Borrowed from {{bor|en|de|Hinterland}}, from {{compound|de|hinter|Land|t1=behind|t2=land|nocat=1}}, cognate to {{cog|en|hinder||back, rear}} + {{m|en|land}}. First used in English in 1888 by {{w|George Chisholm}} in his work ''Handbook of Commercial Geography'' originally as {{m|. https://en.wiktionary.org/wiki/Hinterland

### Onomatopoeia
- Meaning (noun): The forming of a word that imitates the sound it names, or such a word.
- Dictionary check: noun: The property of a word of sounding like what it represents.; noun: A word that sounds like what it represents, such as "gurgle" or "hiss".. https://api.dictionaryapi.dev/api/v2/entries/en/onomatopoeia
- Origin written in the library: Latin onomatopoeia, from Greek onomatopoiia, the making of a name.
- Wiktionary etymology note: {{etymon|en|:bor|la:onomatopoeïa|:af<surf>|onomato-|-poeia|tree=1}} {{bor+|en|la|onomatopoeïa}}, from {{der|en|grc|ὀνοματοποιΐα||the coining of a word in imitation of a sound}}, from {{m|grc|ὀνοματοποιέω||to coin names}}, from {{m|grc|ὄνομα||name}} + {{m|grc|ποιέω||to make, to do. https://en.wiktionary.org/wiki/Onomatopoeia

### Oblivion
- Meaning (noun): The state of being forgotten, or of being unaware.
- Dictionary check: noun: The state of forgetting completely, of being oblivious, unconscious, unaware, as when sleeping, drunk, or dead.; noun: The state of being completely forgotten, of being reduced to a state of non-existence, extinction, or nothingness, incl. through war and destruction. (Figuratively) for an area like hell, a wasteland.; verb: To consign to oblivion; to efface utterly.. https://api.dictionaryapi.dev/api/v2/entries/en/oblivion
- Origin written in the library: Latin oblivio, forgetfulness, from oblivisci, to forget.
- Wiktionary etymology note: {{inh+|en|enm|oblivion}}, from {{der|en|xno|oblivion}}, from {{der|en|la|oblīviō||forgetfulness}}, from {{m|la|oblīvīscor||to forget}}. . https://en.wiktionary.org/wiki/Oblivion

### Rime
- Meaning (noun): Ice formed when fog droplets freeze onto a cold surface.
- Dictionary check: noun: Ice formed by the rapid freezing of cold water droplets of fog on to a cold surface.; noun: A coating or sheet of ice so formed.; verb: To freeze or congeal into hoarfrost.. https://api.dictionaryapi.dev/api/v2/entries/en/rime
- Origin written in the library: Old English hrim, frost.
- Wiktionary etymology note: [[File:Windbuchencom.jpg|thumb|'''Rime''' ({{senseno|en|frozen dew}}) on [[beech]] [[tree#Noun|trees]]]] {{root|en|ine-pro|*krey-}}  The {{glossary|noun}} is derived from {{inh|en|enm|rim}}, {{m|enm|rime}}, {{m|enm|rym}}, {{m|enm|ryme|t=hoar frost; rime}},<ref>{{R:MED Online|entr. https://en.wiktionary.org/wiki/Rime

### Oriel
- Meaning (noun): A projecting window, often polygonal, built out from an upper storey.
- Dictionary check: noun: A large polygonal recess in a building, such as a bay window, forming a protrusion on the outer wall.; noun: A gallery for minstrels.. https://api.dictionaryapi.dev/api/v2/entries/en/oriel
- Origin written in the library: Middle English oriel, from Old French oriol, a gallery or porch.
- Wiktionary etymology note: From {{inh|en|enm|oriel}}, from {{der|en|fro|oriol||gallery, corridor}}, {{der|en|la-lat|oriolum||portico, hall}}, probably from {{der|en|la|aureolus||gilded}}, applied to an apartment decorated with gilding. See {{m|en|oriole}}. Or a diminutive of Latin {{m|la|os||mouth}}. . https://en.wiktionary.org/wiki/Oriel

### Beatific
- Meaning (adjective): Blissful, or showing a calm, blessed happiness.
- Dictionary check: adjective: Blessed, blissful, heavenly; adjective: Having a benign appearance. https://api.dictionaryapi.dev/api/v2/entries/en/beatific
- Origin written in the library: Latin beatificus, making blessed, from beatus, blessed.
- Wiktionary etymology note: From {{bor|en|la|beātificus||making happy or blessed}}, from {{m|la|beātus||blessed}} + {{m|la|-ficus||making}}. {{root|en|ine-pro|*dʰeh₁-}} . https://en.wiktionary.org/wiki/Beatific

### Brume
- Meaning (noun): Mist or fog.
- Dictionary check: noun: Mist, fog, vapour.. https://api.dictionaryapi.dev/api/v2/entries/en/brume
- Origin written in the library: French brume, from Latin bruma, winter or winter cold.
- Wiktionary etymology note: {{etymon|en|:bor|fr:brume|tree=1}} Borrowed from {{bor|en|fr|brume}}, from {{der|en|la|brūma||winter solstice; winter; winter cold}}. ''Brūma'' is derived from {{m|la|brevima}}, {{m|la|brevissima||shortest}}, the {{glossary|superlative}} of {{m|la|brevis||brief; short}} (the wint. https://en.wiktionary.org/wiki/Brume

### Cairn
- Meaning (noun): A heap of stones raised as a memorial or a landmark.
- Dictionary check: noun: A rounded or conical heap of stones erected by early inhabitants of the British Isles, apparently as a sepulchral monument.; noun: A pile of stones heaped up as a landmark, to guide travelers on land or at sea, or to arrest attention, as in surveying, or in leaving traces of an exploring party, etc.. https://api.dictionaryapi.dev/api/v2/entries/en/cairn
- Origin written in the library: Scottish cairn, from Scottish Gaelic carn, a heap of stones.
- Wiktionary etymology note: From {{bor|en|sco|cairn}}, from {{der|en|gd|càrn}}, from {{der|en|sga|carn}}, from {{der|en|cel-pro|*karnos}}, from {{der|en|ine-pro|*ḱerh₂-||horn}}.  Compare {{cog|cy|carn}}, {{cog|kw|carn}}. {{doublet|en|carn|horn}}. . https://en.wiktionary.org/wiki/Cairn

### Dirge
- Meaning (noun): A mournful song or piece of music for the dead.
- Dictionary check: noun: A mournful poem or piece of music composed or performed as a memorial to a dead person.; noun: A song or piece of music that is considered too slow, bland or boring.; verb: To sing dirges. https://api.dictionaryapi.dev/api/v2/entries/en/dirge
- Origin written in the library: Middle English dirige, from Latin dirige, direct, the opening word of a funeral antiphon.
- Wiktionary etymology note: From {{inh|en|enm|dirige}}, from {{der|en|la|dirige||steer, direct}}, from the beginning of the first antiphon in [[matins]] for the dead, ''{{lang|la|Dirige, Domine, deus meus, in conspectu tuo viam meam}}''. {{doublet|en|dirige}}. . https://en.wiktionary.org/wiki/Dirge

### Loam
- Meaning (noun): A fertile soil that mixes sand, silt and clay, usually with organic matter.
- Dictionary check: noun: A type of soil; an earthy mixture of sand, silt and clay, with organic matter to which its fertility is chiefly due.; noun: A mixture of sand, clay, and other materials, used in making moulds for large castings, often without a pattern.; verb: To cover, smear, or fill with loam.. https://api.dictionaryapi.dev/api/v2/entries/en/loam
- Origin written in the library: Old English lam, clay or earth.
- Wiktionary etymology note: {{root|en|ine-pro|*h₂leyH-}} From {{inh|en|enm|lom}}, {{m|enm|lome}}, from {{inh|en|ang|lām|t=clay, mud, mire, earth}}, from {{inh|en|gmw-pro|*laim}}, from {{inh|en|gem-pro|*laimaz}}, {{m|gem-pro|*laimô|t=clay}}, from {{der|en|ine-pro|*h₂leyH-|t=to smear}}. Cognate with {{cog|stq. https://en.wiktionary.org/wiki/Loam

## Almanac facts

### The Moon is slowly moving away from Earth, getting about 3.8 centimetres, or 1.5 inches, farther away each year.
- Station: `astronomy`.
- NASA, lunar laser ranging: the Moon’s distance increases by 1.5 inches (3.8 centimetres) a year. https://www.nasa.gov/missions/apollo/apollo-11/the-apollo-experiment-that-keeps-on-giving/

### Gravity on the Moon's surface is about one-sixth of gravity on Earth, which is why astronauts appear to bounce as they walk.
- Station: `astronomy`.
- NASA Moon facts: surface gravity is about one-sixth of Earth’s. https://science.nasa.gov/moon/facts/

### The Moon turns once on its axis in the same time it takes to orbit Earth, so the same side always faces us.
- Station: `astronomy`.
- NASA, tidal locking: the Moon turns once in the same time it takes to orbit Earth, so the same side faces us. https://science.nasa.gov/moon/tidal-locking/

### Jupiter has the shortest day in the solar system: it spins once in about 9.9 hours.
- Station: `astronomy`.
- NASA Jupiter facts: Jupiter has the shortest day, about 9.9 hours. https://science.nasa.gov/jupiter/jupiter-facts/

### Olympus Mons on Mars is the largest volcano in the solar system. NASA gives its height as 21.9 kilometres, about 22 kilometres.
- Station: `astronomy`.
- NASA Science, Olympus Mons: the volcano is 21.9 kilometres tall. https://science.nasa.gov/photojournal/pj-olympus-mons-26/

### Saturn's main rings stretch a vast distance from the planet, yet they are typically only about 10 metres thick.
- Station: `astronomy`.
- NASA Saturn facts: the main rings are typically about 10 metres thick. https://science.nasa.gov/saturn/facts/

### The Sun accounts for 99.8 per cent of the mass of the solar system.
- Station: `astronomy`.
- NASA Sun facts: the Sun holds 99.8 per cent of the solar system’s mass. https://science.nasa.gov/sun/facts/

### The speed of light in a vacuum is exactly 299,792,458 metres per second.
- Station: `physics`.
- The speed of light in vacuum is exactly 299,792,458 metres per second. BIPM SI Brochure, and NIST. https://www.bipm.org/en/measurement-units/si-defining-constants

### Since 1983 the metre has been defined as the distance light travels in a vacuum in 1/299,792,458 of a second.
- Station: `physics`.
- Since 1983 the metre is the distance light travels in vacuum in 1/299,792,458 of a second. BIPM. https://www.bipm.org/en/si-base-units/metre

### Absolute zero is -273.15 °C, the temperature at which a system has its lowest energy.
- Station: `physics`.
- Britannica, absolute zero: −273.15 °C. https://www.britannica.com/science/absolute-zero

### At absolute zero, molecular motion does not completely stop: molecules still have a residual zero-point energy.
- Station: `physics`.
- Britannica, absolute zero: molecular motion does not cease; zero-point energy remains. Same page.

### Sunlight takes about 43 minutes to travel from the Sun to Jupiter, about 13 minutes to reach Mars, and about 80 minutes to reach Saturn.
- Station: `physics`.
- NASA Mars facts: sunlight takes 13 minutes to travel from the Sun to Mars. https://science.nasa.gov/mars/facts/ NASA Jupiter facts: 43 minutes to Jupiter. https://science.nasa.gov/jupiter/jupiter-facts/ NASA Saturn facts: 80 minutes to Saturn. https://science.nasa.gov/saturn/facts/

### A water molecule is bent, not straight: the two hydrogen atoms meet the oxygen at an angle of 104.5 degrees.
- Station: `chemistry`.
- Britannica, water: the H–O–H angle is 104.5 degrees. https://www.britannica.com/science/water

### Ice is less dense than liquid water, which is why ice floats.
- Station: `chemistry`.
- Britannica, water: ice is less dense than liquid water, so ice floats. Same page.

### Liquid water is densest at about 4 °C.
- Station: `chemistry`.
- Britannica, water: liquid water is densest at about 4 °C. Same page.

### At sea level, pure water boils at 100 °C; at higher altitude it boils at a lower temperature.
- Station: `chemistry`.
- Britannica, water: pure water boils at 100 °C at sea level, and at a lower temperature at higher altitude. Same page.

### Oxygen is a colourless, odourless gas. It makes up 21 per cent of the atmosphere by volume and about 46 per cent of Earth's crust by mass.
- Station: `chemistry`.
- Britannica, oxygen: colourless and odourless; 21 per cent of the atmosphere by volume and 46 per cent of the crust by mass. https://kids.britannica.com/scholars/article/oxygen/57841

### Carl Wilhelm Scheele discovered oxygen around 1772, and Joseph Priestley independently discovered it in 1774. Antoine Lavoisier later named it.
- Station: `chemistry`.
- Britannica, oxygen: Scheele about 1772, Priestley 1774, Lavoisier named it. Same page.

### Gold has atomic number 79. It resists corrosion and tarnish, and pure gold is so soft that it is usually mixed with other metals for jewellery.
- Station: `chemistry`.
- Britannica, gold: atomic number 79; resists corrosion; pure gold is soft and usually alloyed. https://www.britannica.com/science/gold-chemical-element

### Earth's crust is about 30 kilometres thick on average under the continents, and only about 5 kilometres thick under the oceans.
- Station: `geology`.
- NASA Earth facts: the crust goes about 30 kilometres deep on average on land, and about 5 kilometres under the ocean floor. https://science.nasa.gov/earth/facts/ USGS, This Dynamic Earth: oceanic crust generally about 5 km; continental crust averages about 30 km. https://pubs.usgs.gov/gip/dynamic/inside.html

### Earth's tectonic plates move roughly as fast as fingernails grow.
- Station: `geology`.
- NASA Earth facts: the North American plate moves roughly at a rate equal to the growth of our fingernails. https://science.nasa.gov/earth/facts/

### On the Mohs scale of mineral hardness, talc is 1 and diamond is 10. Friedrich Mohs devised the scale in 1812.
- Station: `geology`.
- Britannica, Mohs hardness: talc 1, diamond 10; Mohs devised the scale in 1812. https://www.britannica.com/science/Mohs-hardness

### Earth's magnetic field has reversed many times. NASA puts the average interval at about 300,000 years, though the gaps between reversals vary widely.
- Station: `geology`.
- NASA Earth facts: a magnetic reversal takes place about every 300,000 years on average, but the timing is very irregular. https://science.nasa.gov/earth/facts/

### The Moon's crust is about 40 kilometres thick on the near side and up to about 60 kilometres thick on the far side.
- Station: `geology`.
- NASA Moon composition: crust about 40 kilometres thick on the near side and 60 kilometres on the far side. https://science.nasa.gov/moon/composition/

### In green plants, photosynthesis uses light to turn carbon dioxide and water into sugar and oxygen. A common summary is 6CO2 + 6H2O → C6H12O6 + 6O2.
- Station: `biology`.
- Britannica, photosynthesis: light, carbon dioxide and water make sugar and oxygen; the summary equation is 6CO2 + 6H2O → C6H12O6 + 6O2. https://www.britannica.com/science/photosynthesis

### Almost all of the oxygen in Earth's atmosphere is produced by photosynthesis.
- Station: `biology`.
- Britannica, photosynthesis: nearly all atmospheric oxygen comes from photosynthesis. Same page.

### A chlorophyll molecule has a central magnesium atom, and its structure is remarkably similar to that of haemoglobin.
- Station: `biology`.
- Britannica, chlorophyll: a magnesium atom sits at the centre, and the molecule resembles haemoglobin. https://www.britannica.com/science/chlorophyll

### In DNA, adenine pairs with thymine, and cytosine pairs with guanine.
- Station: `biology`.
- Britannica, DNA: adenine pairs with thymine, and cytosine with guanine. https://www.britannica.com/science/DNA

### In 1953 James Watson and Francis Crick described DNA as a double helix, drawing on work that included Rosalind Franklin and Maurice Wilkins.
- Station: `biology`.
- Britannica, DNA: Watson and Crick described the double helix in 1953, drawing on Franklin and Wilkins. Same page.

### Mitochondria make most of a cell's ATP. Human red blood cells have no mitochondria, and the human mitochondrial genome contains 37 genes.
- Station: `biology`.
- Britannica, mitochondrion: makes most of the cell’s ATP; red blood cells have none; the human mitochondrial genome has 37 genes. https://www.britannica.com/science/mitochondrion

### The human heart has four chambers and sits between the lungs, slightly to the left of centre, behind the breastbone.
- Station: `anatomy`.
- World Heart Federation: the heart sits between the lungs, slightly left of centre. https://world-heart-federation.org/what-is-cvd/ Britannica, heart: four chambers, behind the breastbone. https://www.britannica.com/science/heart

### A healthy adult heart at rest typically beats 60 to 100 times a minute. The World Heart Federation says the heart pumps up to about 7,500 litres of blood a day.
- Station: `anatomy`.
- American Heart Association: resting heart rate 60 to 100 beats a minute. https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse World Heart Federation: pumps up to 7,500 litres a day. https://world-heart-federation.org/what-is-cvd/

### The heartbeat begins in the sinoatrial node, a cluster of pacemaker cells in the right atrium.
- Station: `anatomy`.
- Britannica, heart: the beat begins in the sinoatrial node in the right atrium. https://www.britannica.com/science/heart

### The right lung has three lobes. The left lung has two, because the heart takes up space on that side.
- Station: `anatomy`.
- NHLBI: the right lung has three lobes and the left has two, because the heart takes space on the left. https://www.nhlbi.nih.gov/health/lungs/respiratory-system

### The smallest airways end in alveoli, the tiny sacs where oxygen enters the blood and carbon dioxide leaves it. Britannica puts the number in adult lungs at about 300 million.
- Station: `anatomy`.
- Britannica, pulmonary alveolus: about 300 million alveoli, where oxygen enters the blood and carbon dioxide leaves it. https://kids.britannica.com/scholars/article/pulmonary-alveolus/61879 NHLBI gives a lower figure, about 150 million, so the entry attributes the count to Britannica.

### Earth's ocean covers about 71 per cent of the planet's surface.
- Station: `geography`.
- NASA Earth facts: Earth’s global ocean covers about 71 per cent of the planet’s surface. https://science.nasa.gov/earth/facts/

### Near the surface, Earth's atmosphere is about 78 per cent nitrogen and 21 per cent oxygen.
- Station: `geography`.
- NASA Earth facts: near the surface, the atmosphere is 78 per cent nitrogen and 21 per cent oxygen. https://science.nasa.gov/earth/facts/

### The average depth of the ocean is about 3,682 metres. The deepest known point, Challenger Deep, is about 10,935 metres down.
- Station: `geography`.
- NOAA: average ocean depth 3,682 metres; Challenger Deep 10,935 metres. https://oceanexplorer.noaa.gov/ocean-fact/ocean-depth/

### Mauna Kea in Hawaii is taller from its base on the sea floor to its summit than Mount Everest is above sea level.
- Station: `geography`.
- NASA Earth facts: Hawaii’s Mauna Kea is taller from base to summit than Mount Everest, but most of it is underwater. https://science.nasa.gov/earth/facts/ USGS: Mauna Kea’s total height is nearly 10,211 metres, higher than Everest above sea level. https://www.usgs.gov/faqs/how-big-are-hawaiian-volcanoes

### The Nile is about 6,650 kilometres long. Britannica calls it the longest river, though some researchers argue that the Amazon is longer.
- Station: `geography`.
- Britannica: the Nile is about 6,650 kilometres and is widely called the longest river; Britannica also notes the Amazon may be longer depending on the measurement. https://kids.britannica.com/students/article/Nile-River/276101 and https://kids.britannica.com/scholars/article/How-Long-Is-the-Amazon-River/649523

### The Sahara is the world's largest hot desert, covering about 8,600,000 square kilometres.
- Station: `geography`.
- Britannica, Sahara: the largest hot desert, about 8,600,000 square kilometres. https://www.britannica.com/place/Sahara

### Pi is the ratio of a circle's circumference to its diameter. It is irrational, so its decimal digits never end and never settle into a repeating pattern.
- Station: `mathematics`.
- Britannica, pi: circumference divided by diameter; irrational, so the digits neither end nor repeat. https://www.britannica.com/science/pi-mathematics

### The symbol π was first used for this ratio by William Jones in 1706, and was later popularised by Leonhard Euler.
- Station: `mathematics`.
- MacTutor, University of St Andrews: William Jones used π for the ratio in 1706; Euler popularised it. https://mathshistory.st-andrews.ac.uk/HistTopics/Pi_through_the_ages/

### In a right-angled triangle, the square on the longest side equals the sum of the squares on the other two sides: a² + b² = c².
- Station: `mathematics`.
- Britannica, Pythagorean theorem: a² + b² = c². https://www.britannica.com/science/Pythagorean-theorem

### A prime number is a whole number greater than 1 that can be divided evenly only by 1 and itself. Euclid proved that there are infinitely many primes.
- Station: `mathematics`.
- Britannica, prime number: greater than 1, divisible only by 1 and itself; Euclid proved there are infinitely many. https://www.britannica.com/science/prime-number

### Every whole number greater than 1 can be written as a product of primes in exactly one way, apart from the order of the factors.
- Station: `mathematics`.
- The fundamental theorem of arithmetic: every integer greater than 1 has a unique prime factorisation, apart from order. Britannica, prime number, same page.

### The Rosetta Stone, found in 1799, carries the same decree in Egyptian hieroglyphs, demotic script and Greek. It is now in the British Museum.
- Station: `history`.
- Britannica, Rosetta Stone: found in 1799; the same decree in hieroglyphs, demotic and Greek; now in the British Museum. https://www.britannica.com/topic/Rosetta-Stone

### Thomas Young and Jean-François Champollion did the main work of deciphering the Rosetta Stone's Egyptian scripts.
- Station: `history`.
- Britannica, Rosetta Stone: Thomas Young and Jean-François Champollion did the main decipherment. Same page.

### William Shakespeare was baptised on 26 April 1564 and died on 23 April 1616, both in Stratford-upon-Avon.
- Station: `history`.
- Britannica, Shakespeare: baptised 26 April 1564 and died 23 April 1616, both in Stratford-upon-Avon. https://www.britannica.com/biography/William-Shakespeare

### A Chinese copy of the Diamond Sutra, completed on 11 May 868, is the world's earliest dated printed book. It is held by the British Library.
- Station: `history`.
- British Library, International Dunhuang Project: this copy of the Diamond Sutra is the world's earliest dated printed book, completed on 11 May 868. The same page notes that earlier examples of printing exist. https://idp.bl.uk/learn/buddhism-on-the-silk-roads/articles/buddhist-texts-the-diamond-sutra/

### The Gutenberg Bible was completed about 1455 at Mainz. It is the first complete book still surviving in the West that was printed from movable type.
- Station: `history`.
- Britannica, Gutenberg Bible: completed about 1455 at Mainz; the first complete book extant in the West and one of the earliest printed from movable type. The same entry notes that Jikji, printed in Korea in 1377, is the world's oldest extant book printed from movable metal type. https://kids.britannica.com/scholars/article/Gutenberg-Bible/38593

### Almost everything Plato wrote takes the form of a dialogue. The Apology is the exception: it presents the defence speech Socrates gave in 399 BCE.
- Station: `philosophy`.
- Stanford Encyclopedia of Philosophy, Plato: almost all of Plato’s writings are dialogues; the Apology presents Socrates’ defence. https://plato.stanford.edu/entries/plato/

### In 335 BCE Aristotle set up his school in Athens at the Lyceum, a ground dedicated to Apollo Lykeios.
- Station: `philosophy`.
- Stanford Encyclopedia of Philosophy, Aristotle: in 335 BCE he founded the Lyceum, dedicated to Apollo Lykeios. https://plato.stanford.edu/entries/aristotle/

### Aristotle's Nicomachean Ethics is generally thought to be named for his son Nicomachus.
- Station: `philosophy`.
- Britannica, Nicomachean Ethics: generally thought to be named for Aristotle’s son Nicomachus. https://www.britannica.com/topic/Nicomachean-Ethics

### In the sixth century BCE, Thales of Miletus treated water as the fundamental stuff of the world.
- Station: `philosophy`.
- Stanford Encyclopedia of Philosophy, presocratics: Thales treated water as the fundamental stuff. https://plato.stanford.edu/entries/presocratics/

### Aristotle treated water as one of four elements, along with earth, air and fire. That view lasted until experiments in the late 18th century showed water is a compound.
- Station: `philosophy`.
- Britannica, water: Aristotle counted water as one of four elements; late-18th-century experiments showed water is a compound. https://www.britannica.com/science/water

### Gross domestic product measures the value of final goods and services produced in a country. One common method adds spending by households, businesses and government, plus exports, minus imports.
- Station: `economics`.
- Australian Bureau of Statistics: GDP by the expenditure approach is final consumption expenditure by households and government, plus gross capital formation, plus exports, minus imports. Gross capital formation is spending on investment, including by businesses. https://www.abs.gov.au/statistics/detailed-methodology-information/concepts-sources-methods/australian-system-national-accounts-concepts-sources-and-methods/edition-8/chapter-2-overview-conceptual-framework/aggregates

### GDP differs from gross national product, which counts production by a country's residents wherever they are, rather than production inside the country's borders.
- Station: `economics`.
- Britannica, GDP and GNP: GNP counts production by residents wherever it occurs. Same GDP page, and https://www.britannica.com/money/gross-national-product

### Coins were invented in Lydia, in western Turkey, around 660 BC.
- Station: `economics`.
- British Museum, Lydian: coins were invented in Lydia around 660 BC. https://www.britishmuseum.org/collection/term/x107891

### In Australia the Consumer Price Index is calculated by the Australian Bureau of Statistics. From late 2025 the ABS began publishing a complete monthly CPI.
- Station: `economics`.
- Australian Bureau of Statistics: the ABS calculates the CPI, and the first complete monthly CPI was released for October 2025 on 26 November 2025. https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/consumer-price-index-australia/oct-2025

### The Bank of England opened for business on 1 August 1694, with a staff of just 17 clerks and two gatekeepers.
- Station: `economics`.
- Bank of England history: the Bank opened for business on 1 August 1694 in the Mercers' Hall, with 17 clerks and two gatekeepers. The same page dates the foundation to 27 July 1694. https://www.bankofengland.co.uk/about/history

### The Australian Constitution came into effect on 1 January 1901, when the Commonwealth of Australia was proclaimed.
- Station: `politics`.
- Parliament of Australia: the Constitution took effect when the Commonwealth was proclaimed on 1 January 1901. Federation timeline, same APH page as above.

### The first Parliament of the Commonwealth of Australia was opened on 9 May 1901 in Melbourne's Exhibition Building.
- Station: `politics`.
- Parliament of Australia: the first Parliament opened on 9 May 1901 in Melbourne’s Exhibition Building. https://www.aph.gov.au/Visit_Parliament/Art/Stories/The_first_sitting_of_the_Commonwealth_Parliament_1901

### India's Constitution was adopted in 1949 and came into force on 26 January 1950, the day India marks as Republic Day.
- Station: `politics`.
- Press Information Bureau, Government of India: the Constitution was adopted in 1949 and came into force on 26 January 1950, celebrated as Republic Day. https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=156184&id=156184

### The United States Constitution became binding when New Hampshire, the ninth state, ratified it on 21 June 1788. Government under it began on 4 March 1789.
- Station: `politics`.
- National Archives, Constitution questions and answers: the Constitution became binding when New Hampshire, the ninth state, ratified it on 21 June 1788; proceedings under it began on 4 March 1789. https://www.archives.gov/founding-docs/constitution-q-and-a

### In Switzerland, a popular initiative to amend the Constitution needs 100,000 signatures collected within 18 months.
- Station: `politics`.
- Presence Switzerland, Direct Democracy: a popular initiative needs 100,000 signatures collected within 18 months. https://www.aboutswitzerland.eda.admin.ch/en/direct-democracy

### The Great Barrier Reef was inscribed as a World Heritage site in 1981 and covers about 348,000 square kilometres.
- Station: `wonders`.
- UNESCO: the Great Barrier Reef was inscribed in 1981 and covers about 348,000 square kilometres. https://whc.unesco.org/en/list/154/

### UNESCO describes the Great Barrier Reef as the world's largest collection of coral reefs, with 400 types of coral, 1,500 species of fish and 4,000 types of mollusc.
- Station: `wonders`.
- UNESCO: the world’s largest collection of coral reefs, with 400 types of coral, 1,500 species of fish and 4,000 types of mollusc. Same page.

### The Ming dynasty Great Wall runs for about 8,850 kilometres. The wall was designated a World Heritage site in 1987.
- Station: `wonders`.
- UNESCO periodic report: the Ming Great Wall is 8,851.8 kilometres, about 8,850; inscribed in 1987. https://whc.unesco.org/en/list/438/ China’s 2009 survey announced 8,851.8 kilometres. http://www.ncha.gov.cn/art/2009/4/18/art_722_112099.html

### The Great Wall is not visible to the naked eye from the Moon, and astronauts in low orbit generally cannot see it without a camera lens.
- Station: `wonders`.
- NASA: the Great Wall is not visible from the Moon and is difficult or impossible to see from Earth orbit without a high-powered lens. https://www.nasa.gov/image-article/great-wall/

### In 2020 China and Nepal jointly declared Mount Everest's height to be 8,848.86 metres. The first confirmed summit was by Edmund Hillary and Tenzing Norgay on 29 May 1953.
- Station: `wonders`.
- In 2020 China and Nepal jointly announced Everest’s height as 8,848.86 metres. Hillary and Tenzing reached the summit on 29 May 1953. Britannica, Mount Everest. https://www.britannica.com/place/Mount-Everest

### Leonardo da Vinci painted the Mona Lisa between about 1503 and 1519. It hangs in the Louvre in Paris.
- Station: `art`.
- Louvre collections: Leonardo da Vinci, Portrait of Lisa Gherardini, 1503–1519, oil on poplar, on display at the Musée du Louvre. https://collections.louvre.fr/en/ark:/53355/cl010062370

### Emily Kam Kngwarray, a senior Anmatyerr artist, painted Alhalkere, her paternal clan country north of Alice Springs. The National Gallery of Australia describes those paintings as a response to that land and its seasons.
- Station: `art`.
- National Gallery of Australia: Kngwarray was a senior Anmatyerr artist and custodian of Alhalkere, her paternal clan country; her paintings respond to that land, including its contours, seasons, flooding waters and plants. Alhalkere is north of Alice Springs. https://nga.gov.au/exhibitions/emily-kam-kngwarray-paintings-from-utopia/

### Katsushika Hokusai's print Under the Wave off Kanagawa, from about 1831, shows a towering wave about to crash down on three boats, with Mount Fuji small in the hollow of the wave.
- Station: `art`.
- British Museum: colour woodblock print, about 1831; fishermen in three boats, a towering wave about to crash down on them, Mount Fuji low in the hollow of the wave. https://www.britishmuseum.org/collection/object/A_2008-3008-1

### Artemisia Gentileschi's Self Portrait as Saint Catherine of Alexandria, painted about 1615 to 1617, was only discovered in 2017. She holds a martyr's palm and leans on a broken wheel studded with iron spikes.
- Station: `art`.
- National Gallery, London: painted about 1615–17; she holds a martyr's palm and leans on a broken wheel studded with iron spikes; the painting was discovered in 2017. https://www.nationalgallery.org.uk/paintings/artemisia-gentileschi-self-portrait-as-saint-catherine-of-alexandria

### Edo artists in Benin City carved this sixteenth-century ivory pendant, thought to represent Queen Mother Idia. The Oba wore such a mask on the hip during important ceremonies.
- Station: `art`.
- British Museum: sixteenth-century ivory pendant mask made by Edo artists in Benin City; thought to represent Queen Mother Idia; worn by the Oba on the hip during important ceremonies. https://www.britishmuseum.org/collection/object/E_Af1910-0513-1

### A standard modern piano has 88 keys, covering seven octaves plus a few extra notes.
- Station: `music`.
- Britannica, piano: a standard modern piano has 88 keys, seven octaves plus a few notes. https://kids.britannica.com/scholars/article/piano/59886

### Beethoven's deafness became total about 1819. At the premiere of the Ninth Symphony he did not notice the applause until a soloist turned him to face the audience.
- Station: `music`.
- Britannica, Ludwig van Beethoven: deafness became total about 1819; at the Ninth Symphony premiere he remained unaware of the applause until one of the soloists made him turn to face the audience. https://kids.britannica.com/scholars/article/Ludwig-van-Beethoven/109398

### A sitar typically has 6 or 7 main strings above the frets and 11 to 13 sympathetic strings beneath them, and the frets can be moved.
- Station: `music`.
- Britannica, sitar: typically 6–7 main strings above the frets and 11–13 sympathetic strings beneath; the frets are movable. https://kids.britannica.com/scholars/article/sitar/68015

### Antonio Stradivari began placing his own label on violins in 1666, and he set the proportions of the modern violin.
- Station: `music`.
- Britannica, Antonio Stradivari: he began to place his own label on violins in 1666, and set the proportions of the modern violin. https://kids.britannica.com/scholars/article/Antonio-Stradivari/69872

### Hildegard of Bingen, a German abbess, collected 77 lyric poems, each with a musical setting of her own, in Symphonia armonie celestium revelationum.
- Station: `music`.
- Britannica, St Hildegard: German abbess and composer; she collected 77 lyric poems, each with a musical setting composed by her, in Symphonia armonie celestium revelationum. https://kids.britannica.com/scholars/article/St-Hildegard/40445

### Shakespeare wrote 154 sonnets. Sonnet 18 begins "Shall I compare thee to a summer's day?"
- Station: `literature`.
- Britannica, Shakespeare: 154 sonnets; Sonnet 18 begins “Shall I compare thee to a summer’s day?” https://www.britannica.com/biography/William-Shakespeare

### The Tale of Genji, written by Murasaki Shikibu and likely completed about 1010, is generally considered the world's first novel.
- Station: `literature`.
- Britannica, The Tale of Genji: written by Murasaki Shikibu, likely completed about 1010, and generally considered the world's first novel. https://kids.britannica.com/scholars/article/The-Tale-of-Genji/71039

### Don Quixote, by Miguel de Cervantes, was published in two parts, in 1605 and 1615, and is considered a prototype of the modern novel.
- Station: `literature`.
- Britannica, Don Quixote: published in two parts, 1605 and 1615, and considered a prototype of the modern novel. https://kids.britannica.com/scholars/article/Don-Quixote/30894

### Rabindranath Tagore was awarded the Nobel Prize in Literature in 1913.
- Station: `literature`.
- Nobel Prize, Literature 1913: awarded to Rabindranath Tagore. https://www.nobelprize.org/prizes/literature/1913/summary/

### Chinua Achebe's Things Fall Apart, published in 1958, was one of the first modern novels to present African life from an African perspective.
- Station: `literature`.
- Britannica, Things Fall Apart: first novel by Chinua Achebe, published in 1958; one of the first modern novels to present African life from an African perspective. https://kids.britannica.com/scholars/article/Things-Fall-Apart/486865

### In Greek mythology Zeus is the chief god, a sky and weather god whose weapon is the thunderbolt. The Romans identified him with Jupiter.
- Station: `mythology`.
- Britannica, Zeus: chief Greek god, sky and weather, thunderbolt; identified with Jupiter. https://www.britannica.com/topic/Zeus

### After the defeat of the Titans, Zeus, Poseidon and Hades divided the world: Zeus the sky, Poseidon the sea, and Hades the underworld.
- Station: `mythology`.
- Britannica, Greek mythology: after the Titans, Zeus, Poseidon and Hades divided sky, sea and underworld. https://www.britannica.com/topic/Greek-mythology

### The Olympian gods were said to live on Mount Olympus. Lists of the twelve vary, and Dionysus is often said to have replaced Hestia.
- Station: `mythology`.
- Britannica, Olympian: the gods lived on Olympus; the list of twelve varies, and Dionysus is often said to have replaced Hestia. https://www.britannica.com/topic/Olympian-god

### In the myth, Prometheus stole fire from the gods and gave it to humans. Zeus punished him by chaining him while an eagle ate his liver.
- Station: `mythology`.
- Britannica, Prometheus: he stole fire for humans and was chained while an eagle ate his liver. https://www.britannica.com/topic/Prometheus-Greek-god

### The story of Persephone, taken to the underworld by Hades, was used to explain the turning of the seasons.
- Station: `mythology`.
- Britannica, Persephone: her abduction by Hades was used to explain the seasons. https://www.britannica.com/topic/Persephone-Greek-mythology

### A moving picture is seen as motion through apparent motion: a rapid series of still pictures is perceived as movement.
- Station: `film`.
- Tan and Visch, Nature Humanities and Social Sciences Communications: the experience of movement from a series of still pictures is studied as apparent motion. The same article describes the persistence-of-vision account, that afterimages bridge the gaps between frames, as false and misleading. https://www.nature.com/articles/s41599-018-0111-y

### Auguste and Louis Lumière built the Cinématographe, a camera that could also project film. The word cinema comes from that name.
- Station: `film`.
- Britannica, Lumière brothers: they devised the Cinématographe, and “cinema” comes from that name. https://kids.britannica.com/scholars/article/Lumi%C3%A8re-brothers/49338

### On 28 December 1895 the Lumière brothers gave a celebrated public screening at the Grand Café on the boulevard des Capucines in Paris.
- Station: `film`.
- Britannica, history of film: the celebrated public screening was on 28 December 1895 at the Grand Café, Paris. https://kids.britannica.com/scholars/article/History-of-film/110699

### Workers Leaving the Lumière Factory was the first film on the programme at the Lumière brothers' public paying screening on 28 December 1895.
- Station: `film`.
- Institut Lumière: the Cinématographe projected the first films on 28 December 1895 at the Grand Café, before the spectators of the first public paying screening. https://www.institut-lumiere.org/musee-lumiere-fr
- Catalogue Lumière: the 28 December 1895 programme opened with La Sortie de l'usine Lumière à Lyon. https://catalogue-lumiere.com/faq-movies/

### The early Lumière camera photographed and projected at 16 frames a second.
- Station: `film`.
- Britannica, motion-picture technology: the Cinématographe ran at 16 frames a second. https://kids.britannica.com/scholars/article/motion-picture-technology/110700

## Almanac places

Population is country population in millions, World Bank `SP.POP.TOTL` for 2025, rounded to one decimal. https://api.worldbank.org/v2/country/ARG/indicator/SP.POP.TOTL?format=json&date=2025 The same query, with the country codes below, returned every figure used here. Coordinates are Wikipedia city points, rounded to two decimals. IANA zones are the names in the local `/usr/share/zoneinfo/zone.tab`.

### Rome, Italy
- IANA zone `Europe/Rome`.
- Coordinates 41.89, 12.48, from Wikipedia 41.89333333, 12.48277778. https://en.wikipedia.org/wiki/Rome
- Capital: Rome. Population 58.9 million: World Bank ITA 2025, 58,943,146. https://api.worldbank.org/v2/country/ITA/indicator/SP.POP.TOTL?format=json&date=2025

### Madrid, Spain
- IANA zone `Europe/Madrid`.
- Coordinates 40.42, -3.7, from Wikipedia 40.4169, -3.7033. https://en.wikipedia.org/wiki/Madrid
- Capital: Madrid. Population 49.4 million: World Bank ESP 2025, 49,359,198. https://api.worldbank.org/v2/country/ESP/indicator/SP.POP.TOTL?format=json&date=2025

### Amsterdam, Netherlands
- IANA zone `Europe/Amsterdam`.
- Coordinates 52.37, 4.89, from Wikipedia 52.37277778, 4.89361111. https://en.wikipedia.org/wiki/Amsterdam
- Capital: Amsterdam. Population 18.1 million: World Bank NLD 2025, 18,087,118. https://api.worldbank.org/v2/country/NLD/indicator/SP.POP.TOTL?format=json&date=2025
- Amsterdam is the constitutional capital of the Netherlands.

### Stockholm, Sweden
- IANA zone `Europe/Stockholm`.
- Coordinates 59.33, 18.07, from Wikipedia 59.32944444, 18.06861111. https://en.wikipedia.org/wiki/Stockholm
- Capital: Stockholm. Population 10.6 million: World Bank SWE 2025, 10,596,620. https://api.worldbank.org/v2/country/SWE/indicator/SP.POP.TOTL?format=json&date=2025

### Athens, Greece
- IANA zone `Europe/Athens`.
- Coordinates 37.98, 23.73, from Wikipedia 37.98416667, 23.72805556. https://en.wikipedia.org/wiki/Athens
- Capital: Athens. Population 10.4 million: World Bank GRC 2025, 10,369,461. https://api.worldbank.org/v2/country/GRC/indicator/SP.POP.TOTL?format=json&date=2025

### Istanbul, Turkey
- IANA zone `Europe/Istanbul`.
- Coordinates 41.01, 28.96, from Wikipedia 41.01361111, 28.955. https://en.wikipedia.org/wiki/Istanbul
- Capital: Ankara. Population 85.9 million: World Bank TUR 2025, 85,878,556. https://api.worldbank.org/v2/country/TUR/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Turkey is Ankara, not Istanbul.

### Moscow, Russia
- IANA zone `Europe/Moscow`.
- Coordinates 55.76, 37.62, from Wikipedia 55.75583333, 37.61777778. https://en.wikipedia.org/wiki/Moscow
- Capital: Moscow. Population 143.5 million: World Bank RUS 2025, 143,513,328. https://api.worldbank.org/v2/country/RUS/indicator/SP.POP.TOTL?format=json&date=2025

### Dublin, Ireland
- IANA zone `Europe/Dublin`.
- Coordinates 53.35, -6.26, from Wikipedia 53.35, -6.26027778. https://en.wikipedia.org/wiki/Dublin
- Capital: Dublin. Population 5.5 million: World Bank IRL 2025, 5,475,422. https://api.worldbank.org/v2/country/IRL/indicator/SP.POP.TOTL?format=json&date=2025

### Lisbon, Portugal
- IANA zone `Europe/Lisbon`.
- Coordinates 38.73, -9.15, from Wikipedia 38.72527778, -9.15. https://en.wikipedia.org/wiki/Lisbon
- Capital: Lisbon. Population 11.4 million: World Bank PRT 2025, 11,405,627. https://api.worldbank.org/v2/country/PRT/indicator/SP.POP.TOTL?format=json&date=2025

### Vienna, Austria
- IANA zone `Europe/Vienna`.
- Coordinates 48.21, 16.37, from Wikipedia 48.2083, 16.3725. https://en.wikipedia.org/wiki/Vienna
- Capital: Vienna. Population 9.2 million: World Bank AUT 2025, 9,206,585. https://api.worldbank.org/v2/country/AUT/indicator/SP.POP.TOTL?format=json&date=2025

### Warsaw, Poland
- IANA zone `Europe/Warsaw`.
- Coordinates 52.23, 21.01, from Wikipedia 52.23, 21.01111111. https://en.wikipedia.org/wiki/Warsaw
- Capital: Warsaw. Population 36.4 million: World Bank POL 2025, 36,415,130. https://api.worldbank.org/v2/country/POL/indicator/SP.POP.TOTL?format=json&date=2025

### Nairobi, Kenya
- IANA zone `Africa/Nairobi`.
- Coordinates -1.29, 36.82, from Wikipedia -1.28638889, 36.81722222. https://en.wikipedia.org/wiki/Nairobi
- Capital: Nairobi. Population 57.5 million: World Bank KEN 2025, 57,532,493. https://api.worldbank.org/v2/country/KEN/indicator/SP.POP.TOTL?format=json&date=2025

### Lagos, Nigeria
- IANA zone `Africa/Lagos`.
- Coordinates 6.46, 3.39, from Wikipedia 6.45611111, 3.39361111. https://en.wikipedia.org/wiki/Lagos
- Capital: Abuja. Population 237.5 million: World Bank NGA 2025, 237,527,782. https://api.worldbank.org/v2/country/NGA/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Nigeria is Abuja, not Lagos.

### Casablanca, Morocco
- IANA zone `Africa/Casablanca`.
- Coordinates 33.53, -7.58, from Wikipedia 33.53333333, -7.58333333. https://en.wikipedia.org/wiki/Casablanca
- Capital: Rabat. Population 38.4 million: World Bank MAR 2025, 38,430,770. https://api.worldbank.org/v2/country/MAR/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Morocco is Rabat, not Casablanca.

### Accra, Ghana
- IANA zone `Africa/Accra`.
- Coordinates 5.55, -0.2, from Wikipedia 5.55, -0.2. https://en.wikipedia.org/wiki/Accra
- Capital: Accra. Population 35.1 million: World Bank GHA 2025, 35,064,272. https://api.worldbank.org/v2/country/GHA/indicator/SP.POP.TOTL?format=json&date=2025

### Bangkok, Thailand
- IANA zone `Asia/Bangkok`.
- Coordinates 13.75, 100.49, from Wikipedia 13.7525, 100.49416667. https://en.wikipedia.org/wiki/Bangkok
- Capital: Bangkok. Population 71.6 million: World Bank THA 2025, 71,619,863. https://api.worldbank.org/v2/country/THA/indicator/SP.POP.TOTL?format=json&date=2025

### Jakarta, Indonesia
- IANA zone `Asia/Jakarta`.
- Coordinates -6.18, 106.83, from Wikipedia -6.18, 106.83. https://en.wikipedia.org/wiki/Jakarta
- Capital: Jakarta. Population 285.7 million: World Bank IDN 2025, 285,721,236. https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&date=2025
- Jakarta remains Indonesia’s capital until a presidential decree moves it. Constitutional Court decision 71/PUU-XXIV/2026, 12 May 2026. https://www.mkri.id/berita/waktu-pemindahan-ikn-bergantung-pada-pemberlakuan-keputusan-presiden-25031

### Manila, Philippines
- IANA zone `Asia/Manila`.
- Coordinates 14.6, 120.98, from Wikipedia 14.5958, 120.9772. https://en.wikipedia.org/wiki/Manila
- Capital: Manila. Population 116.8 million: World Bank PHL 2025, 116,786,962. https://api.worldbank.org/v2/country/PHL/indicator/SP.POP.TOTL?format=json&date=2025
- Manila is the capital of the Philippines.

### Ho Chi Minh City, Vietnam
- IANA zone `Asia/Ho_Chi_Minh`.
- Coordinates 10.78, 106.7, from Wikipedia 10.77555556, 106.70194444. https://en.wikipedia.org/wiki/Ho_Chi_Minh_City
- Capital: Hanoi. Population 101.6 million: World Bank VNM 2025, 101,598,527. https://api.worldbank.org/v2/country/VNM/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Vietnam is Hanoi. The IANA zone is Asia/Ho_Chi_Minh.

### Karachi, Pakistan
- IANA zone `Asia/Karachi`.
- Coordinates 24.86, 67.01, from Wikipedia 24.86, 67.01. https://en.wikipedia.org/wiki/Karachi
- Capital: Islamabad. Population 255.2 million: World Bank PAK 2025, 255,219,554. https://api.worldbank.org/v2/country/PAK/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Pakistan is Islamabad, not Karachi.

### Dhaka, Bangladesh
- IANA zone `Asia/Dhaka`.
- Coordinates 23.76, 90.39, from Wikipedia 23.76444444, 90.38888889. https://en.wikipedia.org/wiki/Dhaka
- Capital: Dhaka. Population 175.7 million: World Bank BGD 2025, 175,686,899. https://api.worldbank.org/v2/country/BGD/indicator/SP.POP.TOTL?format=json&date=2025

### Riyadh, Saudi Arabia
- IANA zone `Asia/Riyadh`.
- Coordinates 24.64, 46.72, from Wikipedia 24.6383, 46.715. https://en.wikipedia.org/wiki/Riyadh
- Capital: Riyadh. Population 37.0 million: World Bank SAU 2025, 36,973,555. https://api.worldbank.org/v2/country/SAU/indicator/SP.POP.TOTL?format=json&date=2025

### Buenos Aires, Argentina
- IANA zone `America/Argentina/Buenos_Aires`.
- Coordinates -34.6, -58.38, from Wikipedia -34.60388889, -58.38138889. https://en.wikipedia.org/wiki/Buenos_Aires
- Capital: Buenos Aires. Population 45.9 million: World Bank ARG 2025, 45,851,378. https://api.worldbank.org/v2/country/ARG/indicator/SP.POP.TOTL?format=json&date=2025

### Lima, Peru
- IANA zone `America/Lima`.
- Coordinates -12.06, -77.04, from Wikipedia -12.06, -77.0375. https://en.wikipedia.org/wiki/Lima
- Capital: Lima. Population 34.6 million: World Bank PER 2025, 34,576,665. https://api.worldbank.org/v2/country/PER/indicator/SP.POP.TOTL?format=json&date=2025

### Santiago, Chile
- IANA zone `America/Santiago`.
- Coordinates -33.44, -70.65, from Wikipedia -33.4375, -70.65. https://en.wikipedia.org/wiki/Santiago
- Capital: Santiago. Population 19.9 million: World Bank CHL 2025, 19,859,921. https://api.worldbank.org/v2/country/CHL/indicator/SP.POP.TOTL?format=json&date=2025

### Bogotá, Colombia
- IANA zone `America/Bogota`.
- Coordinates 4.71, -74.07, from Wikipedia 4.71111111, -74.07222222. https://en.wikipedia.org/wiki/Bogotá
- Capital: Bogotá. Population 53.4 million: World Bank COL 2025, 53,425,635. https://api.worldbank.org/v2/country/COL/indicator/SP.POP.TOTL?format=json&date=2025

### Vancouver, Canada
- IANA zone `America/Vancouver`.
- Coordinates 49.26, -123.11, from Wikipedia 49.26083333, -123.11388889. https://en.wikipedia.org/wiki/Vancouver
- Capital: Ottawa. Population 41.7 million: World Bank CAN 2025, 41,651,653. https://api.worldbank.org/v2/country/CAN/indicator/SP.POP.TOTL?format=json&date=2025
- Capital of Canada is Ottawa, not Vancouver.

### Helsinki, Finland
- IANA zone `Europe/Helsinki`.
- Coordinates 60.17, 24.94, from Wikipedia 60.17083333, 24.9375. https://en.wikipedia.org/wiki/Helsinki
- Capital: Helsinki. Population 5.6 million: World Bank FIN 2025, 5,644,426. https://api.worldbank.org/v2/country/FIN/indicator/SP.POP.TOTL?format=json&date=2025

### Oslo, Norway
- IANA zone `Europe/Oslo`.
- Coordinates 59.91, 10.74, from Wikipedia 59.91333333, 10.73888889. https://en.wikipedia.org/wiki/Oslo
- Capital: Oslo. Population 5.6 million: World Bank NOR 2025, 5,610,870. https://api.worldbank.org/v2/country/NOR/indicator/SP.POP.TOTL?format=json&date=2025

### Copenhagen, Denmark
- IANA zone `Europe/Copenhagen`.
- Coordinates 55.68, 12.57, from Wikipedia 55.67611111, 12.56833333. https://en.wikipedia.org/wiki/Copenhagen
- Capital: Copenhagen. Population 6.0 million: World Bank DNK 2025, 6,009,169. https://api.worldbank.org/v2/country/DNK/indicator/SP.POP.TOTL?format=json&date=2025

### Kuala Lumpur, Malaysia
- IANA zone `Asia/Kuala_Lumpur`.
- Coordinates 3.15, 101.7, from Wikipedia 3.14777778, 101.69527778. https://en.wikipedia.org/wiki/Kuala_Lumpur
- Capital: Kuala Lumpur. Population 36.0 million: World Bank MYS 2025, 35,977,838. https://api.worldbank.org/v2/country/MYS/indicator/SP.POP.TOTL?format=json&date=2025

### Addis Ababa, Ethiopia
- IANA zone `Africa/Addis_Ababa`.
- Coordinates 9.04, 38.75, from Wikipedia 9.03583333, 38.7525. https://en.wikipedia.org/wiki/Addis_Ababa
- Capital: Addis Ababa. Population 135.5 million: World Bank ETH 2025, 135,472,051. https://api.worldbank.org/v2/country/ETH/indicator/SP.POP.TOTL?format=json&date=2025

### Kathmandu, Nepal
- IANA zone `Asia/Kathmandu`.
- Coordinates 27.71, 85.32, from Wikipedia 27.71, 85.32. https://en.wikipedia.org/wiki/Kathmandu
- Capital: Kathmandu. Population 29.6 million: World Bank NPL 2025, 29,618,118. https://api.worldbank.org/v2/country/NPL/indicator/SP.POP.TOTL?format=json&date=2025

### Prague, Czech Republic
- IANA zone `Europe/Prague`.
- Coordinates 50.09, 14.42, from Wikipedia 50.0875, 14.42138889. https://en.wikipedia.org/wiki/Prague
- Capital: Prague. Population 10.9 million: World Bank CZE 2025, 10,912,670. https://api.worldbank.org/v2/country/CZE/indicator/SP.POP.TOTL?format=json&date=2025

### Budapest, Hungary
- IANA zone `Europe/Budapest`.
- Coordinates 47.49, 19.05, from Wikipedia 47.4925, 19.05138889. https://en.wikipedia.org/wiki/Budapest
- Capital: Budapest. Population 9.5 million: World Bank HUN 2025, 9,513,965. https://api.worldbank.org/v2/country/HUN/indicator/SP.POP.TOTL?format=json&date=2025

## Idioms

### The last straw
- Meaning: The small final addition that makes a burden impossible to bear.
- Origin written in the library: The older image was a feather breaking a horse's back, used by John Bramhall in 1655. The camel version was in print by 1799, before Dickens used it.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/the-last-straw.html

### A white elephant
- Meaning: A possession that costs more trouble than it is worth.
- Origin written in the library: In parts of Asia, albino elephants were sacred and costly to keep. A gift of one could ruin the person who received it. Phrase Finder dates the first English use of the figurative sense to 1851.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/white-elephant.html

### Red tape
- Meaning: Excessive official rules and paperwork.
- Origin written in the library: Legal papers were tied with red tape from at least the late 17th century. The fully figurative sense appears in Edward Bulwer-Lytton's Alice, or the Mysteries (1838).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/red-tape.html

### Raining cats and dogs
- Meaning: Raining very heavily.
- Origin written in the library: No one knows the precise source. The modern wording is in Jonathan Swift's Polite Conversation (1738). Stories that animals fell from roofs are later guesses.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/raining-cats-and-dogs.html

### A piece of cake
- Meaning: An easy task.
- Origin written in the library: The earliest citation found so far is Ogden Nash, Primrose Path (1936). Cake and pie were already used as images of something pleasant.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/piece-of-cake.html

### Barking up the wrong tree
- Meaning: Following a mistaken idea.
- Origin written in the library: Hunting dogs sometimes bark under the wrong tree. The earliest printed citation found is James Kirke Paulding's Westward Ho! (1832).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/barking-up-the-wrong-tree.html

### Beat around the bush
- Meaning: Avoid coming to the point.
- Origin written in the library: In bird hunts, beaters drove birds from bushes so others could catch them. The phrase is in the medieval poem Generydes, about 1440.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/beat-around-the-bush.html

### Curiosity killed the cat
- Meaning: Too much inquisitiveness can get you into trouble.
- Origin written in the library: The older proverb was 'care killed the cat', where care meant worry. Ben Jonson used that form in 1598. The curiosity wording is much later.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/curiosity-killed-the-cat.html

### Hit the nail on the head
- Meaning: Say or do exactly the right thing.
- Origin written in the library: The exact origin is unknown. The phrase is already in The Book of Margery Kempe, about 1438.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/hit-the-nail-on-the-head.html

### On the ball
- Meaning: Alert and in command of what is happening.
- Origin written in the library: It shortens 'keep your eye on the ball'. A cricket or rounders setting is recorded in 1864. The Greenwich time-ball story is a later myth.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/on-the-ball.html

### Speak of the devil
- Meaning: Said when someone arrives just as they are being talked about.
- Origin written in the library: The older form was 'speak of the Devil and he will appear'. Giovanni Torriano recorded 'Talk of the Devil' in English in 1666.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/speak-of-the-devil.html

### Throw in the towel
- Meaning: Give up.
- Origin written in the library: In boxing, a corner throws a towel into the ring to concede. A sponge came first. A towel in the ring is recorded in Sydney in 1904.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/throw-in-the-towel.html

### Under the weather
- Meaning: Slightly unwell.
- Origin written in the library: The phrase began in nautical language, for a ship or sailor in difficulty. The ill sense is around by 1810. The story about sick sailors under the weather deck is poorly supported.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/under-the-weather.html

### Back to the drawing board
- Meaning: Start again after a plan has failed.
- Origin written in the library: Peter Arno's New Yorker cartoon of 1941 shows a designer walking away from a crashed plane, saying he must go back to the drawing board.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/back-to-the-drawing-board.html

### Between a rock and a hard place
- Meaning: Facing two poor choices.
- Origin written in the library: An American phrase of the early 20th century. The earliest printed citation found is in Dialect Notes (1921).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/between-a-rock-and-a-hard-place.html

### Break a leg
- Meaning: Good luck, said to a performer before going on stage.
- Origin written in the library: The theatrical sense is first found in print in 1948. Why the wish took this form has not been settled.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/break-a-leg.html

### Cut corners
- Meaning: Do a job cheaply or hastily by skipping a proper step.
- Origin written in the library: It began as driving a carriage as tightly as possible around a corner, recorded in 1831. The figurative shortcut sense follows later in the 19th century.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/cut-corners.html

### Play devil's advocate
- Meaning: Argue the opposite case in order to test an idea.
- Origin written in the library: From Latin advocatus diaboli. In the 16th century this was a real Vatican role, arguing against a proposed canonisation.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/devils-advocate.html

### Jump on the bandwagon
- Meaning: Join a cause once it looks successful.
- Origin written in the library: A bandwagon carried a circus band. By the 1890s, joining a politician's bandwagon meant showing support. Theodore Roosevelt used the image in 1899.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/jump-on-the-bandwagon.html

### Let sleeping dogs lie
- Meaning: Leave a settled problem alone.
- Origin written in the library: The idea is that a woken dog may turn unpredictable. Chaucer put a version of it in Troilus and Criseyde, about 1380.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/let-sleeping-dogs-lie.html

### Spill the beans
- Meaning: Reveal a secret.
- Origin written in the library: The Greek bean-vote story does not fit the dates. The phrase is American and first appears in print in the early 20th century, by 1908.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/spill-the-beans.html

### Straight from the horse's mouth
- Meaning: From the person who knows best.
- Origin written in the library: Racing tips were trusted when they came from people close to the horse. The phrase is in print by 1896.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/straight-from-the-horses-mouth.html

### A wild goose chase
- Meaning: A hopeless search.
- Origin written in the library: Shakespeare used the phrase in Romeo and Juliet. In his day it named a kind of horse race. The modern sense of a futile hunt came later.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/wild-goose-chase.html

### Out of the blue
- Meaning: Suddenly and without warning.
- Origin written in the library: It shortens 'a bolt from the blue', a thunderbolt from a clear sky. Thomas Carlyle used that image in 1837.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/out-of-the-blue.html

### Through thick and thin
- Meaning: Through every difficulty.
- Origin written in the library: It began as a literal description of pushing through thicket and thin wood. The modern wording is in print by 1662.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/through-thick-and-thin.html

### Cost an arm and a leg
- Meaning: Cost a great deal of money.
- Origin written in the library: The story about portrait painters charging by the limb is false. The phrase is American and appears in print by 1949.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/arm-and-a-leg.html

### Don't count your chickens
- Meaning: Do not rely on a gain before it is certain.
- Origin written in the library: Thomas Howell printed 'Counte not thy Chickens that vnhatched be' in 1570.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/count-your-chickens.html

### Take it with a grain of salt
- Meaning: Accept a claim, but with some doubt.
- Origin written in the library: Pliny the Elder wrote of taking a remedy with a grain of salt. The English figurative sense is in use by the 17th century.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/take-with-a-grain-of-salt.html

### Pigs might fly
- Meaning: That is very unlikely.
- Origin written in the library: An older form, 'pigs fly with their tails forward', is in John Withals's dictionary of 1616. It is a comic way of saying something will not happen.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/pigs-might-fly.html

### A chip off the old block
- Meaning: A person who closely resembles a parent.
- Origin written in the library: The earlier form was 'a chip of the same block'. Robert Sanderson used it in a sermon printed in 1621.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/chip-off-the-old-block.html

### A dark horse
- Meaning: Someone little known who suddenly does well.
- Origin written in the library: In racing, a dark horse was one whose form was unknown. Benjamin Disraeli used the phrase in The Young Duke (1831).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/dark-horse.html

### A fish out of water
- Meaning: Someone in a situation that does not suit them.
- Origin written in the library: Chaucer compared a monk away from the cloister to a fish out of water. The modern wording is in Samuel Purchas's Pilgrimage (1613).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/fish-out-of-water.html

### A fly in the ointment
- Meaning: A small flaw that spoils the whole.
- Origin written in the library: Ecclesiastes 10:1 says dead flies spoil the ointment. The familiar English phrase is in print by 1707.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/fly-in-the-ointment.html

### The elephant in the room
- Meaning: An obvious problem that nobody wants to mention.
- Origin written in the library: The phrase is American. The precise source is unknown. The earliest citation found is in the Charleston Gazette in July 1952.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/elephant-in-the-room.html

### Actions speak louder than words
- Meaning: What a person does shows more than what they say.
- Origin written in the library: Phrase Finder traces the proverb to John Pym and records it in 1628.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/actions-speak-louder-than-words.html

### All that glitters is not gold
- Meaning: A shiny or attractive thing may not be valuable.
- Origin written in the library: The older wording was 'all that glisters is not gold', used by Shakespeare in The Merchant of Venice. The idea is older than the play.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/all-that-glitters-is-not-gold.html

### As the crow flies
- Meaning: In a straight line, not by the road.
- Origin written in the library: It alludes to a bird flying straight from one place to another. A citation that explains the phrase dates from 1767.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/as-the-crow-flies.html

### Beauty is in the eye of the beholder
- Meaning: People disagree about what is beautiful.
- Origin written in the library: The thought is ancient. The familiar English wording appears in Margaret Wolfe Hungerford's novel Molly Bawn (1878).
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/beauty-is-in-the-eye-of-the-beholder.html

### Blood is thicker than water
- Meaning: Family ties are closer than other ties.
- Origin written in the library: The English proverb is in Allan Ramsay's Scots Proverbs (1737). A later claim that the saying originally meant the opposite has no historical basis.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/blood-is-thicker-than-water.html

### Get cold feet
- Meaning: Lose courage at the last moment.
- Origin written in the library: Why the phrase was coined is unclear. It is in print by 1896, including in Stephen Crane's Maggie: A Girl of the Streets.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/cold-feet.html

### Every cloud has a silver lining
- Meaning: Even a bad situation may hold some good.
- Origin written in the library: Milton wrote of a cloud turning forth her silver lining in Comus (1634). The proverbial form became common in Victorian England.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/every-cloud-has-a-silver-lining.html

### In the nick of time
- Meaning: Just in time.
- Origin written in the library: A nick was a notch used for exact measure. By Shakespeare's time, 'in the nick' meant at the precise moment.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/in-the-nick-of-time.html

### Rome wasn't built in a day
- Meaning: A large task takes time.
- Origin written in the library: A French version is in Li Proverbe au Vilain, about 1190. The English wording appears in Richard Taverner's translation of Erasmus in 1545.
- Gary Martin, Phrase Finder. https://www.phrases.org.uk/meanings/rome-wasnt-built-in-a-day.html

## Quotes

Each quotation was copied from the Project Gutenberg plain text, with line wraps joined. Italic underscores around a ship name were not kept, because they are markup. Curly apostrophes and quotation marks were kept where the Gutenberg file uses them.

### “Call me Ishmael.”
- Herman Melville, Moby-Dick (1851).
- Project Gutenberg eBook 2701. https://www.gutenberg.org/ebooks/2701
- Why this line: The first sentence gives the narrator a name and leaves everything else about him open.

### “It is a far, far better thing that I do, than I have ever done; it is a …”
- Charles Dickens, A Tale of Two Cities (1859).
- Project Gutenberg eBook 98. https://www.gutenberg.org/ebooks/98
- Why this line: Sydney Carton speaks these words at the end, choosing another man's life over his own.

### “Curiouser and curiouser!”
- Lewis Carroll, Alice's Adventures in Wonderland (1865).
- Project Gutenberg eBook 11. https://www.gutenberg.org/ebooks/11
- Why this line: Alice, growing and shrinking, notices that even her grammar has slipped.

### “You see, but you do not observe.”
- Arthur Conan Doyle, The Adventures of Sherlock Holmes (1892).
- Project Gutenberg eBook 1661. https://www.gutenberg.org/ebooks/1661
- Why this line: Holmes tells Watson that looking is not the same as noticing.

### “Marley was dead: to begin with.”
- Charles Dickens, A Christmas Carol (1843).
- Project Gutenberg eBook 46. https://www.gutenberg.org/ebooks/46
- Why this line: The opening insists on the death that the rest of the story will not leave alone. The Gutenberg text prints MARLEY in capitals; the library uses Marley.

### “All children, except one, grow up.”
- J. M. Barrie, Peter Pan (1911).
- Project Gutenberg eBook 16. https://www.gutenberg.org/ebooks/16
- Why this line: The first sentence sets Peter apart from every other child.

### “I do not wish them to have power over men; but over themselves.”
- Mary Wollstonecraft, A Vindication of the Rights of Woman (1792).
- Project Gutenberg eBook 3420. https://www.gutenberg.org/ebooks/3420
- Why this line: She asks for authority over one's own life, rather than rule over other people.

### “Hope is the thing with feathers That perches in the soul, And sings the tune without the words, And never stops at all,”
- Emily Dickinson, Poems.
- Project Gutenberg eBook 12242. https://www.gutenberg.org/ebooks/12242
- Why this line: Hope is pictured as a bird that keeps singing, even with no words. Line breaks are joined with spaces.

### “The horror! The horror!”
- Joseph Conrad, Heart of Darkness (1899).
- Project Gutenberg eBook 219. https://www.gutenberg.org/ebooks/219
- Why this line: Kurtz's last words, reported by Marlow, close a journey into violence and self-deception.

### “Listen to them—the children of the night. What music they make!”
- Bram Stoker, Dracula (1897).
- Project Gutenberg eBook 345. https://www.gutenberg.org/ebooks/345
- Why this line: The Count speaks of the wolves outside the castle, and the ordinary night turns strange. The Gutenberg text prints two hyphens; the library uses a dash.

### “The artist is the creator of beautiful things.”
- Oscar Wilde, The Picture of Dorian Gray (1891).
- Project Gutenberg eBook 174. https://www.gutenberg.org/ebooks/174
- Why this line: The preface opens with a claim Wilde then spends the novel testing.

### “I prefer to be true to myself, even at the hazard of incurring the ridicule of others, rather than to be false, and incur my own abhorrence.”
- Frederick Douglass, Narrative of the Life of Frederick Douglass (1845).
- Project Gutenberg eBook 23. https://www.gutenberg.org/ebooks/23
- Why this line: He chooses self-respect over the comfort of agreeing with other people.

### “Stately, plump Buck Mulligan came from the stairhead, bearing a bowl of …”
- James Joyce, Ulysses (1922).
- Project Gutenberg eBook 4300. https://www.gutenberg.org/ebooks/4300
- Why this line: The novel begins on a Martello tower, with a shaving bowl treated like a ritual object.

### “If we had a keen vision and feeling of all ordinary human life, it would be like hearing the grass grow and the squirrel’s heart beat”
- George Eliot, Middlemarch (1871–72).
- Project Gutenberg eBook 145. https://www.gutenberg.org/ebooks/145
- Why this line: A clean excerpt from the sentence about hearing ordinary life too keenly. The full sentence continues past this clause.

### “I celebrate myself, and sing myself, And what I assume you shall assume, For every atom belonging to me as good belongs to you.”
- Walt Whitman, Song of Myself, in Leaves of Grass.
- Project Gutenberg eBook 1322. https://www.gutenberg.org/ebooks/1322
- Why this line: The poem claims one person's life as something every reader can share. Line breaks are joined with spaces.

### “I am Dracula; and I bid you welcome, Mr. Harker, to my house.”
- Bram Stoker, Dracula (1897).
- Project Gutenberg eBook 345. https://www.gutenberg.org/ebooks/345
- Why this line: The Count introduces himself with formal courtesy that already feels unsafe.

### “There was no possibility of taking a walk that day.”
- Charlotte Brontë, Jane Eyre (1847).
- Project Gutenberg eBook 1260. https://www.gutenberg.org/ebooks/1260
- Why this line: The novel opens by shutting Jane indoors, where the story of the house begins.

### “Happy families are all alike; every unhappy family is unhappy in its own…”
- Leo Tolstoy, Anna Karenina (1878), Constance Garnett translation.
- Project Gutenberg eBook 1399. https://www.gutenberg.org/ebooks/1399
- Why this line: The first sentence sets family life as the book's subject.

### “One morning, when Gregor Samsa woke from troubled dreams, he found himse…”
- Franz Kafka, The Metamorphosis (1915), David Wyllie translation.
- Project Gutenberg eBook 5200. https://www.gutenberg.org/ebooks/5200
- Why this line: The change is stated at once, without explanation.

### “The truth is rarely pure and never simple.”
- Oscar Wilde, The Importance of Being Earnest (1895).
- Project Gutenberg eBook 844. https://www.gutenberg.org/ebooks/844
- Why this line: Algernon tosses off the line as wit, and the play keeps proving it.

### “The heart has its reasons, which reason does not know.”
- Blaise Pascal, Pensées (1670).
- Project Gutenberg eBook 18269. https://www.gutenberg.org/ebooks/18269
- Why this line: Feeling can know something that argument alone cannot reach. The Gutenberg page for this ebook does not name the English translator.

### “The Moving Finger writes; and, having writ, Moves on: nor all thy Piety nor Wit Shall lure it back to cancel half a Line, Nor all thy Tears wash out a Word of it.”
- Omar Khayyam, Rubaiyat, translated by Edward FitzGerald (1859).
- Project Gutenberg eBook 246. https://www.gutenberg.org/ebooks/246
- Why this line: What has been written cannot be called back. Line breaks are joined with spaces.

### “All warfare is based on deception.”
- Sun Tzu, The Art of War, translated by Lionel Giles (1910).
- Project Gutenberg eBook 132. https://www.gutenberg.org/ebooks/132
- Why this line: A short rule: a campaign turns on what the other side is led to believe.

### “I was born a slave; but I never knew it till six years of happy childhood had passed away.”
- Harriet Jacobs, Incidents in the Life of a Slave Girl (1861).
- Project Gutenberg eBook 11030. https://www.gutenberg.org/ebooks/11030
- Why this line: The first sentence shows a child learning, late, what her life already was.

### “Where the mind is without fear and the head is held high; Where knowledge is free;”
- Rabindranath Tagore, Gitanjali, translated by the author.
- Project Gutenberg eBook 7164. https://www.gutenberg.org/ebooks/7164
- Why this line: The poem asks for a country where thought is not afraid and knowledge is not shut away. Line breaks are joined with spaces.

### “There is grandeur in this view of life, with its several powers, having been originally breathed by the Creator into a few forms or into one;”
- Charles Darwin, On the Origin of Species, sixth edition.
- Project Gutenberg eBook 2009. https://www.gutenberg.org/ebooks/2009
- Why this line: A clean excerpt from the book's last sentence, ending at the semicolon.

### “I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach”
- Henry David Thoreau, Walden (1854).
- Project Gutenberg eBook 205. https://www.gutenberg.org/ebooks/205
- Why this line: A clean excerpt from the sentence about living deliberately. The sentence continues after “teach”.

### “It ought to signify the proper use of fresh air, light, warmth, cleanliness, quiet, and the proper selection and administration of diet—all at the least expense of vital power to the patient.”
- Florence Nightingale, Notes on Nursing (1859).
- Project Gutenberg eBook 17366. https://www.gutenberg.org/ebooks/17366
- Why this line: Nursing, for her, is the care of air, light, quiet and food. The Gutenberg text prints two hyphens before “all”; the library uses a dash.

### “Is it not pleasant to learn with a constant perseverance and application?”
- Confucius, Analects, translated by James Legge.
- Project Gutenberg eBook 3330. https://www.gutenberg.org/ebooks/3330
- Why this line: The Analects open by treating steady learning as a pleasure.

### “a woman must have money and a room of her own if she is to write fiction”
- Virginia Woolf, A Room of One's Own (1929).
- Project Gutenberg Australia. http://gutenberg.net.au/ebooks02/0200791h.html
- Why this line: She ties the freedom to write to money and a room that belongs to the writer. The excerpt keeps the lower-case opening of the clause in the essay.

### “There is no place like home.”
- L. Frank Baum, The Wonderful Wizard of Oz (1900).
- Project Gutenberg eBook 55. https://www.gutenberg.org/ebooks/55
- Why this line: Dorothy says this to the Scarecrow. In the book it is not the charm that takes her home.

### “Look within; within is the fountain of all good. Such a fountain, where springing waters can never fail, so thou dig still deeper and deeper.”
- Marcus Aurelius, Meditations.
- Project Gutenberg eBook 2680. https://www.gutenberg.org/ebooks/2680
- Why this line: The good he is looking for is found by looking inward. The Gutenberg page for this ebook does not name the English translator.

### “It was on a dreary night of November that I beheld the accomplishment of…”
- Mary Shelley, Frankenstein (1818).
- Project Gutenberg eBook 84. https://www.gutenberg.org/ebooks/84
- Why this line: Victor describes the night the creature first opens its eyes.

### “Reader, I married him.”
- Charlotte Brontë, Jane Eyre (1847).
- Project Gutenberg eBook 1260. https://www.gutenberg.org/ebooks/1260
- Why this line: Jane ends the courtship in four words, speaking straight to the reader.

### “It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity,”
- Charles Dickens, A Tale of Two Cities (1859).
- Project Gutenberg eBook 98. https://www.gutenberg.org/ebooks/98
- Why this line: A clean excerpt from the opening, which stacks opposites until the age of the French Revolution sounds like any age.

### “O Thou bright jewel in my aim I strive To comprehend thee.”
- Phillis Wheatley, On Virtue, in Poems on Various Subjects (1773).
- Project Gutenberg eBook 409. https://www.gutenberg.org/ebooks/409
- Why this line: The poem begins by reaching toward virtue. Line breaks are joined with spaces.

### “You don’t know about me without you have read a book by the name of The Adventures of Tom Sawyer; but that ain’t no matter.”
- Mark Twain, Adventures of Huckleberry Finn (1884).
- Project Gutenberg eBook 76. https://www.gutenberg.org/ebooks/76
- Why this line: Huck is the narrator, and he introduces himself in his own voice.

### “Lo! the Spear-Danes' glory through splendid achievements”
- Anonymous, Beowulf, translated by Lesslie Hall.
- Project Gutenberg eBook 16328. https://www.gutenberg.org/ebooks/16328
- Why this line: The poem opens by calling up the old fame of the Danish kings.

### “I am no bird; and no net ensnares me; I am a free human being with an independent will, which I now exert to leave you.”
- Charlotte Brontë, Jane Eyre (1847).
- Project Gutenberg eBook 1260. https://www.gutenberg.org/ebooks/1260
- Why this line: Jane refuses to be kept, and claims a will of her own.

### “Till this moment, I never knew myself.”
- Jane Austen, Pride and Prejudice (1813).
- Project Gutenberg eBook 1342. https://www.gutenberg.org/ebooks/1342
- Why this line: Elizabeth sees, suddenly, how little she had understood her own judgement.

### “Achilles’ wrath, to Greece the direful spring”
- Homer, the Iliad, translated by Alexander Pope.
- Project Gutenberg eBook 6130. https://www.gutenberg.org/ebooks/6130
- Why this line: Pope's first line names the anger that drives the poem.

### “Nothing is so painful to the human mind as a great and sudden change.”
- Mary Shelley, Frankenstein (1818).
- Project Gutenberg eBook 84. https://www.gutenberg.org/ebooks/84
- Why this line: Victor says a sudden change can undo a mind more than a slow loss.

### “It may be answered that one should wish to be both, but, because it is difficult to unite them in one person, it is much safer to be feared than loved, when, of the two, either must be dispensed with.”
- Niccolò Machiavelli, The Prince, translated by W. K. Marriott.
- Project Gutenberg eBook 1232. https://www.gutenberg.org/ebooks/1232
- Why this line: A clean excerpt from the answer to whether it is better to be loved or feared.

### “If all Men are born Free, how is it that all Women are born Slaves?”
- Mary Astell, Some Reflections Upon Marriage, fourth edition (1730). Astell died in 1731.
- Project Gutenberg eBook 61143. https://www.gutenberg.org/ebooks/61143
- The opened plain text reads: If _all Men are born Free_, how is it that all Women are born Slaves? The underscores mark italics. https://www.gutenberg.org/files/61143/61143-0.txt
- Why this line: She asks how a claim that men are born free can stand beside the subjection of women. The quotation keeps the capitalisation of the Gutenberg text.
