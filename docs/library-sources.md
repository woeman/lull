# Library sources — first batch of 20

These notes cover the 20 entries added on branch `grok/bigger-library`. Each claim below was checked against the named source. Nothing here was invented.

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
