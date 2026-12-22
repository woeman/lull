// Data for the daily almanac on Home: poetic words, fun facts, places, quiz decks, deep time and the
// Chinese solar terms. Each daily list is picked by the date, so everyone sees the same entry on the same day.
// Words and facts are written for LULL from standard references (Oxford English Dictionary, Merriam-Webster,
// Encyclopaedia Britannica, NASA). Geologic time and its colours are the Geology station's (ICS chart 2024).
globalThis.lullAlmanac = {

// Elevated words: [word, part of speech, meaning, where it comes from, a line that uses it]
words: [
  ['Petrichor', 'noun', 'The earthy smell that rises when rain falls on dry ground.', 'Coined in 1964 by two Australian scientists, Isabel Bear and Richard Thomas, from Greek petra (stone) + ichor (the fluid in the veins of the gods).', 'After the long drought, the first storm filled the street with petrichor.'],
  ['Desolate', 'adjective', 'Empty and bleak; also, utterly alone and unhappy.', 'Latin desolatus, "left alone", from de- (completely) + solus (alone).', 'The salt flats were desolate under the white noon sun.'],
  ['Susurrus', 'noun', 'A soft whispering or rustling sound.', 'Latin susurrus, "a whisper"; the word imitates the sound it names.', 'The susurrus of the gum trees carried through the open window.'],
  ['Halcyon', 'adjective', 'Calm, peaceful and happy, usually of a time remembered.', 'Greek alkyon, the kingfisher, which legend said calmed the sea while it nested at midwinter.', 'They spoke of the halcyon summers before the war.'],
  ['Gloaming', 'noun', 'Twilight; the soft fading of the light after sunset.', 'Old English glomung, from glom (twilight), related to glow.', 'We walked home in the gloaming, the hills turning blue.'],
  ['Lambent', 'adjective', 'Glowing or flickering softly over a surface; (of wit) light and brilliant.', 'Latin lambere, "to lick", like a flame licking along a log.', 'Lambent candlelight moved across the old maps.'],
  ['Vespertine', 'adjective', 'Of the evening; (of flowers and animals) opening or active in the evening.', 'Latin vesper, "evening", also the evening star.', 'The vespertine flowers opened as the bats came out.'],
  ['Crepuscular', 'adjective', 'Of twilight; (of animals) active at dawn and dusk.', 'Latin crepusculum, "twilight".', 'Kangaroos are crepuscular, grazing at dawn and dusk.'],
  ['Apricity', 'noun', 'The warmth of the sun in winter.', 'Latin apricus, "warmed by the sun"; recorded in English in 1623 and then almost forgotten.', 'She sat on the step in the apricity of a July morning.'],
  ['Numinous', 'adjective', 'Filled with a sense of the holy or the awe-inspiring.', 'Latin numen, "a divine power"; made popular by the theologian Rudolf Otto in 1917.', 'The cathedral at dusk felt numinous, even to a sceptic.'],
  ['Ephemeral', 'adjective', 'Lasting for a very short time.', 'Greek ephemeros, "lasting only a day", from epi (on) + hemera (day).', 'Fame online is ephemeral; the archive is not.'],
  ['Effulgent', 'adjective', 'Shining brightly; radiant.', 'Latin effulgere, "to shine out".', 'The effulgent moon rose over the bay.'],
  ['Penumbra', 'noun', 'The partly shaded outer region of a shadow; by extension, a zone of uncertainty.', 'Latin paene (almost) + umbra (shadow); coined by the astronomer Johannes Kepler in 1604.', 'During the eclipse the Moon slid first into Earth\'s penumbra.'],
  ['Elegiac', 'adjective', 'Mournful, wistful, especially about something lost.', 'Greek elegeia, a poem of lament, from elegos (a song of mourning).', 'The film ends on an elegiac note, with the empty house at dawn.'],
  ['Quiescent', 'adjective', 'Quiet, still and inactive, often for a time.', 'Latin quiescere, "to become quiet", from quies (rest).', 'The volcano has been quiescent for two hundred years.'],
  ['Mellifluous', 'adjective', 'Sweet and smooth to hear.', 'Latin mel (honey) + fluere (to flow): flowing like honey.', 'Her mellifluous voice made the old poem new.'],
  ['Liminal', 'adjective', 'At a threshold; in between two states or places.', 'Latin limen, "threshold".', 'Airports are liminal places, neither here nor there.'],
  ['Hiraeth', 'noun', 'A deep longing for a home you cannot return to, or that never was.', 'Welsh; often said to have no exact English equivalent.', 'The old songs filled him with hiraeth for the valley.'],
  ['Sempiternal', 'adjective', 'Eternal and unchanging; everlasting.', 'Latin semper (always) + aeternus (eternal).', 'The sempiternal turning of the stars.'],
  ['Wistful', 'adjective', 'Having a quiet, sad longing, often for the past.', 'Probably from the old word wistly (intently), shaped by wishful.', 'He gave a wistful smile at the photograph.'],
  ['Sonorous', 'adjective', 'Deep, full and rich in sound; (of speech) impressive.', 'Latin sonor, "sound".', 'The sonorous bells rang across the frozen river.'],
  ['Eventide', 'noun', 'Evening (literary).', 'Old English aefentid: aefen (evening) + tid (time).', 'At eventide the fishing boats came home.'],
  ['Inchoate', 'adjective', 'Only just begun, and not yet fully formed.', 'Latin inchoare, "to begin".', 'An inchoate idea, still looking for its words.'],
  ['Verdant', 'adjective', 'Green with grass or rich growth.', 'Old French verdoyant, from Latin viridis (green).', 'The verdant valley after the autumn rains.'],
  ['Phosphene', 'noun', 'A flash or pattern of light seen when no light enters the eye, as when you press a closed lid.', 'Greek phos (light) + phainein (to show); the English word dates from the mid-19th century.', 'Pressing his palms to his eyes, he watched the phosphenes bloom in the dark.'],
  ['Palimpsest', 'noun', 'A manuscript page scraped clean and written on again, with traces of the earlier text still showing; also anything with older layers visible beneath.', 'Latin palimpsestus, from Greek palimpsestos, "scraped again", from palin (again) + psen (to rub or scrape).', 'The old city is a palimpsest: Roman stone under a medieval lane under a glass tower.'],
  ['Ineffable', 'adjective', 'Too great, beautiful or sacred to be put into words.', 'Latin ineffabilis, "unutterable", from in- (not) + effabilis (speakable), from effari (to speak out).', 'The canyon at sunset had an ineffable stillness.'],
  ['Reverie', 'noun', 'A daydream; a pleasant state of being lost in thought.', 'French reverie, from Middle French delirium, from resver (to wander or be delirious).', 'She drifted into a reverie as the train crossed the plain.'],
  ['Saudade', 'noun', 'A deep, tender longing for someone or something absent, often with the sense that it may not return.', 'Portuguese; usually traced to Latin solitas (solitude), through older forms such as soidade.', 'The fado singer filled the room with saudade for a harbour she had left.'],
  ['Komorebi', 'noun', 'Sunlight filtering through the leaves of trees.', 'Japanese komorebi, written with the characters for tree, leak and sun: light that comes through the leaves.', 'They ate lunch in the komorebi under the camphor trees.'],
  ['Fernweh', 'noun', 'A longing for faraway places; the counterpart of homesickness.', 'German Fernweh: fern (far) + Weh (pain or woe), formed as the opposite of Heimweh (homesickness).', 'A map on the wall was enough to stir fernweh in him.'],
  ['Duende', 'noun', 'A mysterious, almost magical power in a performance or work of art; also, in Spanish folklore, a mischievous household spirit.', 'Spanish, shortened from duen de casa, "master of the house".', 'The dancer had duende: the room went quiet the moment she began.']
],

// Fun facts: [fact, subject, station id]
facts: [
  ['Octopuses have three hearts and blue blood, which carries oxygen with copper instead of iron.', 'Biology', 'biology'],
  ['A day on Venus (sunrise to sunrise) is longer than its year: about 117 Earth days, against a year of 225.', 'Astronomy', 'astronomy'],
  ['Honey found in ancient Egyptian tombs, about 3,000 years old, was still edible.', 'Chemistry', 'chemistry'],
  ['Babies are born with around 300 bones; many fuse as they grow, leaving about 206 in an adult.', 'Anatomy', 'anatomy'],
  ['Australia is wider than the Moon: about 4,000 km east to west, against the Moon\'s 3,475 km.', 'Geography', 'geography'],
  ['Zircon crystals from the Jack Hills of Western Australia are about 4.4 billion years old, the oldest known pieces of Earth.', 'Geology', 'geology'],
  ['There are more possible games of chess than atoms in the observable universe (the Shannon number, about 10^120).', 'Mathematics', 'mathematics'],
  ['Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid of Giza.', 'History', 'history'],
  ['A teaspoon of a neutron star would weigh about as much as a mountain: several billion tonnes.', 'Physics', 'physics'],
  ['Bananas are berries, but strawberries are not.', 'Biology', 'biology'],
  ['The Atlantic widens by about 2.5 cm a year, about as fast as your fingernails grow.', 'Geology', 'geology'],
  ['Light from the Sun takes about 8 minutes 20 seconds to reach us; you always see it as it was.', 'Astronomy', 'astronomy'],
  ['Hot water can sometimes freeze faster than cold water; it is called the Mpemba effect, and why it happens is still argued over.', 'Physics', 'physics'],
  ['The word "salary" may come from the Latin sal (salt); salt was so valuable that the Romans traded and taxed it.', 'Economics', 'economics'],
  ['Your stomach lining replaces itself every few days so the acid does not digest it.', 'Anatomy', 'anatomy'],
  ['Diamond and graphite (pencil lead) are both pure carbon; only the way the atoms are linked differs.', 'Chemistry', 'chemistry'],
  ['If you shuffle a deck of cards well, that order has almost certainly never existed before: 52! is about 8 x 10^67.', 'Mathematics', 'mathematics'],
  ['Socrates wrote nothing down; almost everything we know of him comes from his students, chiefly Plato.', 'Philosophy', 'philosophy'],
  ['Iceland\'s parliament, the Althing, founded in 930, is one of the oldest parliaments still running.', 'Politics', 'politics'],
  ['Saturn would float in a big enough bath: its average density is lower than water\'s.', 'Astronomy', 'astronomy'],
  ['Helium was first detected in sunlight in 1868, and was not isolated on Earth until 1895.', 'Chemistry', 'chemistry'],
  ['Sound travels more than four times faster in seawater than in air: about 1,500 metres a second, against about 340.', 'Physics', 'physics'],
  ['In 1893 New Zealand became the first self-governing country to give women the vote in national elections.', 'Politics', 'politics'],
  ['Shark-like scales appear in the fossil record about 450 million years ago, before the first trees.', 'Biology', 'biology']
],

// Places by time zone, so the Place page has a sensible starting point before anyone shares a location.
// [time zone, place, country, latitude, longitude, population of the country (millions), capital]
places: [
  ['Australia/Sydney', 'Sydney', 'Australia', -33.87, 151.21, 27.2, 'Canberra'],
  ['Australia/Melbourne', 'Melbourne', 'Australia', -37.81, 144.96, 27.2, 'Canberra'],
  ['Australia/Brisbane', 'Brisbane', 'Australia', -27.47, 153.03, 27.2, 'Canberra'],
  ['Australia/Perth', 'Perth', 'Australia', -31.95, 115.86, 27.2, 'Canberra'],
  ['Australia/Adelaide', 'Adelaide', 'Australia', -34.93, 138.6, 27.2, 'Canberra'],
  ['Australia/Hobart', 'Hobart', 'Australia', -42.88, 147.33, 27.2, 'Canberra'],
  ['Australia/Darwin', 'Darwin', 'Australia', -12.46, 130.84, 27.2, 'Canberra'],
  ['Pacific/Auckland', 'Auckland', 'New Zealand', -36.85, 174.76, 5.3, 'Wellington'],
  ['Asia/Tokyo', 'Tokyo', 'Japan', 35.68, 139.69, 124, 'Tokyo'],
  ['Asia/Shanghai', 'Shanghai', 'China', 31.23, 121.47, 1409, 'Beijing'],
  ['Asia/Singapore', 'Singapore', 'Singapore', 1.35, 103.82, 6.0, 'Singapore'],
  ['Asia/Kolkata', 'Kolkata', 'India', 22.57, 88.36, 1451, 'New Delhi'],
  ['Asia/Dubai', 'Dubai', 'United Arab Emirates', 25.2, 55.27, 10.9, 'Abu Dhabi'],
  ['Europe/London', 'London', 'United Kingdom', 51.51, -0.13, 69.1, 'London'],
  ['Europe/Paris', 'Paris', 'France', 48.86, 2.35, 66.5, 'Paris'],
  ['Europe/Berlin', 'Berlin', 'Germany', 52.52, 13.4, 83.5, 'Berlin'],
  ['America/New_York', 'New York', 'United States', 40.71, -74.01, 340, 'Washington, D.C.'],
  ['America/Chicago', 'Chicago', 'United States', 41.88, -87.63, 340, 'Washington, D.C.'],
  ['America/Los_Angeles', 'Los Angeles', 'United States', 34.05, -118.24, 340, 'Washington, D.C.'],
  ['America/Toronto', 'Toronto', 'Canada', 43.65, -79.38, 41.3, 'Ottawa'],
  ['America/Sao_Paulo', 'São Paulo', 'Brazil', -23.55, -46.63, 212, 'Brasília'],
  ['Africa/Johannesburg', 'Johannesburg', 'South Africa', -26.2, 28.05, 64, 'Pretoria'],
  ['Africa/Cairo', 'Cairo', 'Egypt', 30.04, 31.24, 118.4, 'Cairo'],
  ['Asia/Seoul', 'Seoul', 'South Korea', 37.57, 126.98, 51.7, 'Seoul'],
  ['America/Mexico_City', 'Mexico City', 'Mexico', 19.43, -99.13, 131.9, 'Mexico City']
],

// Decks for "Something you know". Each card: [prompt, answer, [wrong answers], longitude, latitude] (the globe turns to the place).
decks: {
  capitals: { name: 'Countries & capitals', note: 'The globe turns to each country.', cards: [
    ['France', 'Paris', ['Lyon', 'Marseille', 'Nice'], 2.35, 48.86], ['Japan', 'Tokyo', ['Osaka', 'Kyoto', 'Yokohama'], 139.69, 35.68],
    ['Australia', 'Canberra', ['Sydney', 'Melbourne', 'Perth'], 149.13, -35.28], ['Canada', 'Ottawa', ['Toronto', 'Vancouver', 'Montreal'], -75.7, 45.42],
    ['Brazil', 'Brasília', ['Rio de Janeiro', 'São Paulo', 'Salvador'], -47.88, -15.79], ['Egypt', 'Cairo', ['Alexandria', 'Luxor', 'Giza'], 31.24, 30.04],
    ['Kenya', 'Nairobi', ['Mombasa', 'Kisumu', 'Nakuru'], 36.82, -1.29], ['India', 'New Delhi', ['Mumbai', 'Kolkata', 'Bengaluru'], 77.21, 28.61],
    ['Turkey', 'Ankara', ['Istanbul', 'Izmir', 'Antalya'], 32.85, 39.93], ['New Zealand', 'Wellington', ['Auckland', 'Christchurch', 'Dunedin'], 174.78, -41.29],
    ['Argentina', 'Buenos Aires', ['Córdoba', 'Rosario', 'Mendoza'], -58.38, -34.6], ['South Korea', 'Seoul', ['Busan', 'Incheon', 'Daegu'], 126.98, 37.57],
    ['Nigeria', 'Abuja', ['Lagos', 'Kano', 'Ibadan'], 7.4, 9.06], ['Morocco', 'Rabat', ['Casablanca', 'Marrakesh', 'Fez'], -6.84, 34.02],
    ['Vietnam', 'Hanoi', ['Ho Chi Minh City', 'Da Nang', 'Hue'], 105.85, 21.03], ['Peru', 'Lima', ['Cusco', 'Arequipa', 'Trujillo'], -77.04, -12.05],
    ['Norway', 'Oslo', ['Bergen', 'Trondheim', 'Stavanger'], 10.75, 59.91], ['Switzerland', 'Bern', ['Zurich', 'Geneva', 'Basel'], 7.45, 46.95],
    ['Mexico', 'Mexico City', ['Guadalajara', 'Monterrey', 'Cancún'], -99.13, 19.43], ['Indonesia', 'Jakarta', ['Surabaya', 'Bali', 'Bandung'], 106.85, -6.21],
    ['South Africa', 'Pretoria', ['Johannesburg', 'Durban', 'Port Elizabeth'], 28.19, -25.75], ['Spain', 'Madrid', ['Barcelona', 'Seville', 'Valencia'], -3.7, 40.42],
    ['Mongolia', 'Ulaanbaatar', ['Erdenet', 'Darkhan', 'Choibalsan'], 106.92, 47.89], ['Chile', 'Santiago', ['Valparaíso', 'Concepción', 'Antofagasta'], -70.67, -33.45]
  ] },
  planets: { name: 'Planets in order', note: 'Counting out from the Sun.', cards: [
    ['First planet from the Sun', 'Mercury', ['Venus', 'Mars', 'Earth']], ['Second planet from the Sun', 'Venus', ['Mercury', 'Mars', 'Earth']],
    ['Fourth planet from the Sun', 'Mars', ['Jupiter', 'Venus', 'Earth']], ['Fifth planet from the Sun', 'Jupiter', ['Saturn', 'Mars', 'Uranus']],
    ['Sixth planet from the Sun', 'Saturn', ['Jupiter', 'Uranus', 'Neptune']], ['Seventh planet from the Sun', 'Uranus', ['Neptune', 'Saturn', 'Jupiter']],
    ['The farthest planet', 'Neptune', ['Uranus', 'Saturn', 'Pluto']], ['The largest planet', 'Jupiter', ['Saturn', 'Neptune', 'Earth']]
  ] },
  elements: { name: 'Element symbols', note: 'The first twenty, and a few famous ones.', cards: [
    ['H', 'Hydrogen', ['Helium', 'Holmium', 'Hafnium']], ['He', 'Helium', ['Hydrogen', 'Hafnium', 'Holmium']], ['C', 'Carbon', ['Calcium', 'Chlorine', 'Copper']],
    ['N', 'Nitrogen', ['Neon', 'Sodium', 'Nickel']], ['O', 'Oxygen', ['Osmium', 'Gold', 'Oganesson']], ['Na', 'Sodium', ['Nitrogen', 'Neon', 'Nickel']],
    ['Fe', 'Iron', ['Fluorine', 'Fermium', 'Francium']], ['Au', 'Gold', ['Silver', 'Aluminium', 'Argon']], ['Ag', 'Silver', ['Gold', 'Argon', 'Aluminium']],
    ['K', 'Potassium', ['Krypton', 'Calcium', 'Phosphorus']], ['Pb', 'Lead', ['Phosphorus', 'Platinum', 'Polonium']], ['Cu', 'Copper', ['Carbon', 'Curium', 'Calcium']]
  ] }
},

// "Something new": a short visual walkthrough of how one thing in LULL works. Each one, once learned, becomes a deck.
walkthroughs: [
  { id: 'mass-spec', title: 'How a mass spectrometer weighs atoms', station: 'index.html#physics', stationName: 'Physics · Mass spectrometer',
    steps: [
      ['Make ions', 'A heated filament fires electrons at the sample gas. Each hit knocks an electron off a molecule, leaving a positive ion.'],
      ['Speed them up', 'Charged plates pull the ions through a slit. Every ion gets the same energy, so lighter ions end up moving faster.'],
      ['Bend them with a magnet', 'A magnetic field pushes the ions sideways into a curve. Light ions bend sharply; heavy ions, carrying more momentum, curve wide.'],
      ['Count them', 'Only ions of one mass fit through the detector slit at a time. Sweeping the magnet\'s strength scans every mass, and the counts form a spectrum of peaks.']
    ],
    cards: [
      ['What does the filament do?', 'Knocks electrons off molecules to make ions', ['Heats the sample until it glows', 'Cools the ions down', 'Measures the charge']],
      ['After the accelerator, which ions move fastest?', 'The lightest', ['The heaviest', 'All move at the same speed', 'The ones with no charge']],
      ['In the magnet, which ions curve most sharply?', 'The lightest', ['The heaviest', 'The slowest', 'Neutral molecules']],
      ['What do the peaks in a mass spectrum show?', 'How many ions of each mass arrived', ['The temperature of the sample', 'The colour of each element', 'The age of the sample']]
    ] }
],

// The 24 solar terms of the Chinese calendar, each starting when the Sun reaches the given ecliptic longitude.
solarTerms: [
  [315, 'Lìchūn', 'Start of Spring'], [330, 'Yǔshuǐ', 'Rain Water'], [345, 'Jīngzhé', 'Awakening of Insects'], [0, 'Chūnfēn', 'Spring Equinox'],
  [15, 'Qīngmíng', 'Clear and Bright'], [30, 'Gǔyǔ', 'Grain Rain'], [45, 'Lìxià', 'Start of Summer'], [60, 'Xiǎomǎn', 'Grain Buds'],
  [75, 'Mángzhòng', 'Grain in Ear'], [90, 'Xiàzhì', 'Summer Solstice'], [105, 'Xiǎoshǔ', 'Minor Heat'], [120, 'Dàshǔ', 'Major Heat'],
  [135, 'Lìqiū', 'Start of Autumn'], [150, 'Chǔshǔ', 'End of Heat'], [165, 'Báilù', 'White Dew'], [180, 'Qiūfēn', 'Autumn Equinox'],
  [195, 'Hánlù', 'Cold Dew'], [210, 'Shuāngjiàng', 'Frost\'s Descent'], [225, 'Lìdōng', 'Start of Winter'], [240, 'Xiǎoxuě', 'Minor Snow'],
  [255, 'Dàxuě', 'Major Snow'], [270, 'Dōngzhì', 'Winter Solstice'], [285, 'Xiǎohán', 'Minor Cold'], [300, 'Dàhán', 'Major Cold']
],
zodiac: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
stems: [['Jiǎ', 'Wood'], ['Yǐ', 'Wood'], ['Bǐng', 'Fire'], ['Dīng', 'Fire'], ['Wù', 'Earth'], ['Jǐ', 'Earth'], ['Gēng', 'Metal'], ['Xīn', 'Metal'], ['Rén', 'Water'], ['Guǐ', 'Water']],
time: (() => {
  const EONS=[['Hadean',4567,4031,[.68,.01,.49],'Earth formed with the Solar System about 4,567 million years ago. A giant impact probably formed the Moon soon after. The oldest known mineral grains, zircons from Western Australia, are about 4,400 million years old.'],
    ['Archean',4031,2500,[.94,.02,.50],'The first continental crust formed and life appeared. Stromatolites, layered mounds built by microbes, are found in rocks about 3,500 million years old. The air had almost no oxygen.'],
    ['Proterozoic',2500,538.8,[.97,.21,.39],'Photosynthesising bacteria filled the air with oxygen in the Great Oxidation Event, about 2,400 million years ago. Complex cells evolved, the Earth froze over in Snowball Earth glaciations, and the first large soft-bodied animals appeared near the end.'],
    ['Phanerozoic',538.8,0,[.60,.85,.87],'The eon of visible life: animals with shells and skeletons, then plants, forests and life on land.']];
  const PERIODS=[['Cambrian',538.8,486.85,[.50,.63,.34],'Most major animal groups appear in the fossil record in the Cambrian explosion. Trilobites are common.'],
    ['Ordovician',486.85,443.1,[0,.57,.44],'Sea life diversifies and the first simple plants spread onto land. It ends with a mass extinction during an ice age.'],
    ['Silurian',443.1,419.62,[.70,.88,.71],'Coral reefs grow, jawed fishes spread, and the first plants with water-carrying tissues appear.'],
    ['Devonian',419.62,358.86,[.80,.55,.22],'The Age of Fishes. The first forests grow and the first four-limbed animals move onto land. A mass extinction strikes in the Late Devonian.'],
    ['Carboniferous',358.86,298.9,[.40,.65,.60],'Vast swamp forests later become coal. High oxygen allows giant insects, and the first reptiles appear.'],
    ['Permian',298.9,251.902,[.94,.25,.16],'The continents join in the supercontinent Pangaea. It ends with the largest mass extinction in Earth’s history, which wiped out most species in the sea.'],
    ['Triassic',251.902,201.4,[.51,.17,.57],'Life recovers. The first dinosaurs and the first mammals appear. It ends with another mass extinction.'],
    ['Jurassic',201.4,143.1,[.20,.70,.79],'Dinosaurs dominate the land while Pangaea breaks apart. The first birds evolve from small dinosaurs.'],
    ['Cretaceous',143.1,66.0,[.50,.78,.31],'Flowering plants appear. It ends when an asteroid strikes Chicxulub, Mexico, and the non-avian dinosaurs die out.'],
    ['Paleogene',66.0,23.04,[.99,.60,.32],'Mammals diversify into the space the dinosaurs left. Ice sheets start to grow on Antarctica.'],
    ['Neogene',23.04,2.58,[1,.90,.10],'Grasslands spread and the first members of the human lineage (hominins) appear in Africa.'],
    ['Quaternary',2.58,0,[.98,.98,.50],'Ice ages come and go in cycles. Our species, Homo sapiens, appears about 300,000 years ago.']];
  const EXTINCTIONS=[445,372,251.902,201.4,66.0];

  return { EONS, PERIODS, EXTINCTIONS };
})()
};
