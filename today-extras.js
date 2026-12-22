// The rest of Today's journal: rotating daily content for the liberal-arts side of the check-in.
// Each list is picked by the day's date, so everyone sees the same entry on the same day and it changes at midnight.
// All poems and scripture quotations are from public-domain texts or traditional translations;
// mantras marked "after" are short renderings in LULL's own words, not exact quotations.
globalThis.lullTodayExtras = {

// Story words -> other subjects, for the thread of the day. First matches win; up to three are shown.
links: [
  [/chip|semiconductor|nvidia|gpu|data.?cent|\bai\b/, { subject: "Physics", title: "Semiconductors", text: "A chip is silicon doped with tiny amounts of other elements, so it conducts only when told to. Billions of these switches make a GPU.", station: "physics" }],
  [/chip|semiconductor|nvidia|gpu/, { subject: "Geology", title: "Silicon and rare earths", text: "Chips start as quartz sand refined to 99.9999999% pure silicon; magnets and electronics also lean on rare earth elements mined in only a few countries.", station: "geology" }],
  [/data.?cent|power|electric|energy/, { subject: "Physics", title: "Energy turns into heat", text: "Every calculation ends up as heat, which is why data centres need so much power and cooling.", station: "physics" }],
  [/oil|brent|crude|tanker|petrol/, { subject: "Chemistry", title: "Hydrocarbons", text: "Crude oil is a mix of chains of carbon and hydrogen; refining boils it apart by chain length, from petrol to bitumen.", station: "chemistry" }],
  [/oil|brent|crude|tanker/, { subject: "Geology", title: "Where oil comes from", text: "Oil is ancient plankton buried and slowly cooked under sediment for millions of years, then trapped under rock layers.", station: "geology" }],
  [/strait|shipping|tanker|route|port/, { subject: "Geography", title: "Chokepoints", text: "A few narrow straits carry a large share of the world's seaborne oil, so trouble in one moves prices everywhere.", station: "geography" }],
  [/rate|inflation|\bfed\b|reserve bank|\brba\b|interest/, { subject: "Maths", title: "Compounding", text: "Interest builds on interest: at 6% a year a debt doubles in about 12 years (the rule of 72).", station: "mathematics" }],
  [/share|index|nasdaq|asx|s&p|market|fell|rose|%/, { subject: "Maths", title: "The percentage trap", text: "A 3% fall needs a slightly bigger rise (about 3.1%) to get back to where it started.", station: "mathematics" }],
  [/hack|cyber|breach|ransom|password|encrypt/, { subject: "Maths", title: "Prime numbers keep secrets", text: "Much online encryption relies on how easy it is to multiply two huge primes and how hard it is to split the answer back apart.", station: "mathematics" }],
  [/hospital|patient|health|medic/, { subject: "Biology", title: "Why health data matters", text: "Medical records hold details people can't change, like their DNA and history, so a leak lasts a lifetime.", station: "biology" }],
  [/weather|storm|flood|fire|climate|heat/, { subject: "Earth science", title: "Weather vs climate", text: "Weather is today; climate is the 30-year average. One hot week is weather; a warming trend is climate.", station: "geology" }],
  [/insur|claim|premium|motor/, { subject: "Maths", title: "Pooling risk", text: "Insurance works because many people each pay a little for a loss that hits only a few; the law of large numbers makes the total predictable.", station: "mathematics" }],
  [/war|empire|treaty|border|sanction/, { subject: "History", title: "Borders move", text: "LULL's history globe shows the world's borders at 28 moments since 2000 BC.", station: "history" }]
],

poems: [
  { lines: ["Shall I compare thee to a summer's day?", "Thou art more lovely and more temperate:"], who: "William Shakespeare", from: "Sonnet 18 (1609)", device: "Rhetorical question", explain: "A question asked for effect, not for an answer. It sets up the whole sonnet's comparison.", spot: "Spot one in today's news: a headline that asks a question it expects you to answer 'no'." },
  { lines: ["I wandered lonely as a cloud", "That floats on high o'er vales and hills,"], who: "William Wordsworth", from: "1807", device: "Simile", explain: "A comparison using 'like' or 'as': the poet is lonely as a cloud.", spot: "Spot a simile in something you read or hear today." },
  { lines: ["Hope is the thing with feathers –", "That perches in the soul –"], who: "Emily Dickinson", from: "c. 1861", device: "Metaphor", explain: "Saying one thing is another, with no 'like': hope is a bird.", spot: "Business news is full of metaphors: markets 'bleed', prices 'soar'. Spot one." },
  { lines: ["Tyger Tyger, burning bright,", "In the forests of the night;"], who: "William Blake", from: "Songs of Experience (1794)", device: "Alliteration", explain: "Repeating the first sound of nearby words: burning bright.", spot: "Spot alliteration in an ad, a brand name or a headline." },
  { lines: ["Season of mists and mellow fruitfulness,", "Close bosom-friend of the maturing sun;"], who: "John Keats", from: "To Autumn (1819)", device: "Personification", explain: "Giving human traits to something that isn't human: autumn is the sun's close friend.", spot: "Spot a thing described as if it were a person: an economy that 'stumbles', a market that 'panics'." },
  { lines: ["Once upon a midnight dreary, while I pondered, weak and weary,"], who: "Edgar Allan Poe", from: "The Raven (1845)", device: "Internal rhyme", explain: "Rhymes inside a single line: dreary and weary.", spot: "Say the line aloud. Then spot internal rhyme in a song lyric today." },
  { lines: ["Water, water, every where,", "Nor any drop to drink."], who: "Samuel Taylor Coleridge", from: "The Rime of the Ancient Mariner (1798)", device: "Irony", explain: "The opposite of what you'd expect: surrounded by water, dying of thirst.", spot: "Spot an ironic twist in today's story." },
  { lines: ["Look on my Works, ye Mighty, and despair!"], who: "Percy Bysshe Shelley", from: "Ozymandias (1818)", device: "Dramatic irony", explain: "The reader knows more than the speaker: the king's boast stands over empty sand.", spot: "Think of a boast in the news that time has made ironic." },
  { lines: ["To strive, to seek, to find, and not to yield."], who: "Alfred, Lord Tennyson", from: "Ulysses (1842)", device: "Asyndeton", explain: "Leaving out the 'and's between items, so the line drives forward.", spot: "Spot a speech or slogan that lists without 'and'." },
  { lines: ["O my Luve is like a red, red rose", "That's newly sprung in June;"], who: "Robert Burns", from: "1794", device: "Repetition", explain: "'Red, red' repeats a word for warmth and emphasis.", spot: "Spot a repeated word used for emphasis today." },
  { lines: ["Because I could not stop for Death –", "He kindly stopped for me –"], who: "Emily Dickinson", from: "c. 1863", device: "Personification", explain: "Death becomes a polite gentleman with a carriage.", spot: "Spot an abstract idea treated like a person: 'Inflation bites', 'History judges'." },
  { lines: ["The world is charged with the grandeur of God."], who: "Gerard Manley Hopkins", from: "God's Grandeur (1877)", device: "Pun / double meaning", explain: "'Charged' means filled with, and also charged like electricity.", spot: "Spot a word in a headline doing two jobs at once." },
  { lines: ["Life's but a walking shadow, a poor player", "That struts and frets his hour upon the stage"], who: "William Shakespeare", from: "Macbeth (c. 1606)", device: "Extended metaphor", explain: "One comparison carried over several lines: life is an actor's short turn on stage.", spot: "Spot a metaphor that runs through a whole article, like a 'storm' in markets." },
  { lines: ["In the bleak midwinter, frosty wind made moan,"], who: "Christina Rossetti", from: "1872", device: "Onomatopoeia and personification", explain: "The wind 'makes moan': you hear the sound and see a grieving person.", spot: "Spot a word that sounds like what it means: buzz, crash, slump." }
],

idioms: [
  { idiom: "A red herring", means: "A clue that leads you away from the real issue.", origin: "In 1807 the writer William Cobbett told of using a strong-smelling smoked herring to drag hounds off a hare's scent." },
  { idiom: "Steal someone's thunder", means: "Take the credit or attention someone else was due.", origin: "Playwright John Dennis invented a new thunder sound effect in 1709; when another theatre used it, he complained they'd stolen his thunder." },
  { idiom: "Cross the Rubicon", means: "Pass a point of no return.", origin: "In 49 BC Julius Caesar led his army over the Rubicon river into Italy, which was an act of war against Rome." },
  { idiom: "A Pyrrhic victory", means: "A win that costs so much it's barely worth it.", origin: "King Pyrrhus beat the Romans in 279 BC but lost so many men he reportedly said another such victory would ruin him." },
  { idiom: "Achilles' heel", means: "A single weak spot in something strong.", origin: "In Greek myth Achilles was invulnerable except for the heel his mother held when she dipped him in the River Styx." },
  { idiom: "Crocodile tears", means: "Fake sorrow.", origin: "Medieval travellers' tales said crocodiles wept while eating their prey." },
  { idiom: "The writing on the wall", means: "A clear sign that trouble is coming.", origin: "In the Book of Daniel a hand writes on King Belshazzar's wall that his kingdom is finished." },
  { idiom: "Sour grapes", means: "Pretending not to want what you can't have.", origin: "Aesop's fable of the fox who can't reach the grapes and decides they're probably sour anyway." },
  { idiom: "Hoist with his own petard", means: "Harmed by your own scheme.", origin: "From Hamlet (c. 1600): a petard was a small bomb, and the engineer who set it could be blown up ('hoist') by it." },
  { idiom: "Caught red-handed", means: "Caught in the act.", origin: "Old Scottish law spoke of a person taken 'with red hand': with blood still on their hands." },
  { idiom: "Bury the hatchet", means: "Make peace.", origin: "English colonists in North America recorded the Haudenosaunee custom of burying weapons to mark a peace." },
  { idiom: "Turn a blind eye", means: "Choose not to notice.", origin: "The story goes that at Copenhagen in 1801 Nelson put his telescope to his blind eye so he couldn't see the signal to retreat." },
  { idiom: "Cut to the chase", means: "Skip to the point.", origin: "Early Hollywood: editors were told to cut from the slow scenes straight to the chase scene." },
  { idiom: "Break the ice", means: "Ease the first awkwardness.", origin: "Ships called icebreakers cleared frozen rivers so trade could begin; the phrase was used figuratively by the 1500s." },
  { idiom: "Once in a blue moon", means: "Very rarely.", origin: "In medieval England a blue moon stood for something absurd or impossible. By the 1820s the phrase meant something that happens only after a long time." },
  { idiom: "Bite the bullet", means: "Face a hard or painful thing and get through it.", origin: "Francis Grose recorded in the 1780s that soldiers being flogged chewed a bullet so they would not cry out. Kipling used the phrase figuratively in 1891." },
  { idiom: "Let the cat out of the bag", means: "Reveal a secret, on purpose or by accident.", origin: "The phrase is in print by 1760. It is often linked to the old market trick of selling a cat as a piglet, though that link is not proved." }
],

quotes: [
  { text: "The unexamined life is not worth living.", who: "Socrates", where: "at his trial, as told in Plato's Apology (399 BC)", why: "He chose death over giving up philosophy, and the line became the motto of the whole subject." },
  { text: "Man is born free, and everywhere he is in chains.", who: "Jean-Jacques Rousseau", where: "The Social Contract (1762)", why: "The opening line of a book that fed the French Revolution." },
  { text: "It is not from the benevolence of the butcher, the brewer, or the baker that we expect our dinner, but from their regard to their own interest.", who: "Adam Smith", where: "The Wealth of Nations (1776)", why: "The plainest statement of how markets turn self-interest into service." },
  { text: "In the long run we are all dead.", who: "John Maynard Keynes", where: "A Tract on Monetary Reform (1923)", why: "His jab at economists who say problems fix themselves eventually." },
  { text: "Power tends to corrupt, and absolute power corrupts absolutely.", who: "Lord Acton", where: "a letter of 1887", why: "The classic case for checks and balances." },
  { text: "Government of the people, by the people, for the people, shall not perish from the earth.", who: "Abraham Lincoln", where: "the Gettysburg Address (1863)", why: "Ten sentences that defined what democracy is for." },
  { text: "The only thing we have to fear is fear itself.", who: "Franklin D. Roosevelt", where: "his first inaugural address (1933)", why: "Said in the depth of the Depression, when panic itself was wrecking banks." },
  { text: "Injustice anywhere is a threat to justice everywhere.", who: "Martin Luther King Jr.", where: "Letter from Birmingham Jail (1963)", why: "Written in a cell, it argued no one can stand outside an unjust system." },
  { text: "Those who cannot remember the past are condemned to repeat it.", who: "George Santayana", where: "The Life of Reason (1905)", why: "The standard reason for studying history, quoted (and misquoted) ever since." },
  { text: "Ask not what your country can do for you – ask what you can do for your country.", who: "John F. Kennedy", where: "his inaugural address (1961)", why: "A call to public service that shaped a generation." },
  { text: "I think, therefore I am.", who: "René Descartes", where: "Discourse on the Method (1637)", why: "The one thing he found he couldn't doubt, and the start of modern philosophy." },
  { text: "Know thyself.", who: "The Temple of Apollo at Delphi", where: "carved at the entrance, ancient Greece", why: "The Greeks' first rule of wisdom; Socrates made it his life's work." },
  { text: "The philosophers have only interpreted the world, in various ways; the point is to change it.", who: "Karl Marx", where: "Theses on Feuerbach (1845)", why: "Carved on his grave in London; a challenge to every thinker." },
  { text: "Liberty consists in doing what one desires.", who: "John Stuart Mill", where: "On Liberty (1859)", why: "Short for his harm principle: free unless you harm others." },
  { text: "To be, or not to be, that is the question.", who: "William Shakespeare", where: "Hamlet, Act 3, Scene 1 (c. 1600)", why: "Hamlet weighs living against dying, and the line became the play's most famous question." },
  { text: "It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.", who: "Jane Austen", where: "Pride and Prejudice (1813)", why: "The opening sentence sets the novel's irony: the neighbourhood treats marriage as a hunt for fortune." }
],

mantras: [
  { text: "Some things are up to me, and some are not.", who: "Epictetus", tradition: "Stoic", evening: "What did I spend energy on today that wasn't up to me?" },
  { text: "We suffer more often in imagination than in reality.", who: "Seneca", tradition: "Stoic", evening: "Which worry today turned out smaller than I feared?" },
  { text: "Before enlightenment, chop wood, carry water. After enlightenment, chop wood, carry water.", who: "Zen saying", tradition: "Zen", evening: "What ordinary task did I do with full attention?" },
  { text: "When I dance, I dance; when I sleep, I sleep.", who: "after Michel de Montaigne", tradition: "Essays", evening: "When was I fully in one thing today?" },
  { text: "Treat each feeling as a guest: let it in, learn what it brought, let it go.", who: "after Rumi", tradition: "Sufi", evening: "Which feeling visited today, and what did it want?" },
  { text: "A journey of a thousand miles begins beneath your feet.", who: "Laozi", tradition: "Daoist", evening: "What one small step did I take today?" },
  { text: "We are what we repeatedly do.", who: "Will Durant, summing up Aristotle", tradition: "Virtue ethics", evening: "Which habit did I feed today?" },
  { text: "Remember that you will die.", who: "Memento mori", tradition: "Stoic", evening: "If today were the last of its kind, did it count?" },
  { text: "No one steps in the same river twice.", who: "after Heraclitus", tradition: "Early Greek", evening: "What changed in me today?" },
  { text: "Is it not a pleasure to learn something and practise it?", who: "after Confucius, Analects 1.1", tradition: "Confucian", evening: "What did I learn and use today?" },
  { text: "The happiness of your life depends on the quality of your thoughts.", who: "after Marcus Aurelius", tradition: "Stoic", evening: "Which thought kept returning today? Was it worth it?" },
  { text: "Not what we have but what we enjoy makes our abundance.", who: "after Epicurus", tradition: "Epicurean", evening: "What simple thing did I enjoy today?" },
  { text: "Mind comes first: speak or act with a calm mind and ease follows.", who: "after the Dhammapada", tradition: "Buddhist", evening: "When did I act from a calm mind today?" },
  { text: "Waste no more time arguing what a good person should be. Be one.", who: "after Marcus Aurelius", tradition: "Stoic", evening: "Where did I act on my values, not just think about them?" }
],

words: [
  { word: "Disaster", root: "Italian disastro, 'ill-starred': dis- (bad) + astro (star).", note: "From the belief that a bad alignment of stars brought misfortune." },
  { word: "Companion", root: "Latin com- (with) + panis (bread).", note: "Someone you break bread with." },
  { word: "Muscle", root: "Latin musculus, 'little mouse'.", note: "A flexing bicep was thought to look like a mouse under the skin." },
  { word: "Candidate", root: "Latin candidatus, 'dressed in white'.", note: "Romans running for office wore a whitened toga." },
  { word: "Quarantine", root: "Venetian quaranta giorni, 'forty days'.", note: "Ships were held 40 days during plague outbreaks." },
  { word: "Economy", root: "Greek oikos (house) + nomos (rule, management).", note: "It began as running a household." },
  { word: "Nostalgia", root: "Greek nostos (homecoming) + algos (pain).", note: "Coined in 1688 by Johannes Hofer for homesick Swiss soldiers." },
  { word: "Serendipity", root: "Coined by Horace Walpole in 1754.", note: "From a Persian tale, The Three Princes of Serendip, who kept finding things by luck." },
  { word: "Robot", root: "Czech robota, 'forced labour'.", note: "First used in Karel Čapek's 1920 play R.U.R." },
  { word: "Algorithm", root: "From al-Khwarizmi, a 9th-century Persian mathematician in Baghdad.", note: "'Algebra' comes from the title of one of his books." },
  { word: "Clue", root: "Old English cliwen, a ball of thread.", note: "Theseus followed a ball of thread out of the Minotaur's maze." },
  { word: "Panic", root: "Greek panikos, 'of Pan'.", note: "The god Pan was said to cause sudden terror in lonely places." },
  { word: "Trivia", root: "Latin trivium, 'where three roads meet'.", note: "Talk at a crossroads was ordinary and small." },
  { word: "Salient", root: "Latin salire, 'to leap'.", note: "A salient point leaps out at you." }
],

// The same everyday word in each language Will is learning, plus a number to say aloud.
// Burmese is given in script with a rough romanisation; Korean numbers are Sino-Korean.
languages: [
  { id: "my", name: "Burmese" }, { id: "id", name: "Indonesian" }, { id: "zh", name: "Mandarin" }, { id: "ko", name: "Korean" },
  { id: "ja", name: "Japanese" }, { id: "vi", name: "Vietnamese" }, { id: "tr", name: "Turkish" }, { id: "ga", name: "Irish" }
],
langWords: [
  { en: "water",     my: ["ရေ", "ye"], id: ["air"], zh: ["水", "shuǐ"], ko: ["물", "mul"], ja: ["水", "mizu"], vi: ["nước"], tr: ["su"], ga: ["uisce"] },
  { en: "thank you", my: ["ကျေးဇူးတင်ပါတယ်", "kyei-zu tin-ba-de"], id: ["terima kasih"], zh: ["谢谢", "xièxie"], ko: ["감사합니다", "gamsahamnida"], ja: ["ありがとう", "arigatō"], vi: ["cảm ơn"], tr: ["teşekkürler"], ga: ["go raibh maith agat"] },
  { en: "friend",    my: ["သူငယ်ချင်း", "thange-gyin"], id: ["teman"], zh: ["朋友", "péngyou"], ko: ["친구", "chingu"], ja: ["友達", "tomodachi"], vi: ["bạn"], tr: ["arkadaş"], ga: ["cara"] },
  { en: "book",      my: ["စာအုပ်", "sa-ouk"], id: ["buku"], zh: ["书", "shū"], ko: ["책", "chaek"], ja: ["本", "hon"], vi: ["sách"], tr: ["kitap"], ga: ["leabhar"] },
  { en: "sun",       my: ["နေ", "nei"], id: ["matahari"], zh: ["太阳", "tàiyáng"], ko: ["해", "hae"], ja: ["太陽", "taiyō"], vi: ["mặt trời"], tr: ["güneş"], ga: ["grian"] },
  { en: "moon",      my: ["လ", "la"], id: ["bulan"], zh: ["月亮", "yuèliang"], ko: ["달", "dal"], ja: ["月", "tsuki"], vi: ["mặt trăng"], tr: ["ay"], ga: ["gealach"] },
  { en: "to eat",    my: ["စား", "sa"], id: ["makan"], zh: ["吃", "chī"], ko: ["먹다", "meokda"], ja: ["食べる", "taberu"], vi: ["ăn"], tr: ["yemek"], ga: ["ith"] },
  { en: "home",      my: ["အိမ်", "ein"], id: ["rumah"], zh: ["家", "jiā"], ko: ["집", "jip"], ja: ["家", "ie"], vi: ["nhà"], tr: ["ev"], ga: ["teach"] },
  { en: "money",     my: ["ပိုက်ဆံ", "paik-hsan"], id: ["uang"], zh: ["钱", "qián"], ko: ["돈", "don"], ja: ["お金", "okane"], vi: ["tiền"], tr: ["para"], ga: ["airgead"] },
  { en: "tea",       my: ["လက်ဖက်ရည်", "lahpet-yei"], id: ["teh"], zh: ["茶", "chá"], ko: ["차", "cha"], ja: ["お茶", "ocha"], vi: ["trà"], tr: ["çay"], ga: ["tae"] },
  { en: "love",      my: ["အချစ်", "a-chit"], id: ["cinta"], zh: ["爱", "ài"], ko: ["사랑", "sarang"], ja: ["愛", "ai"], vi: ["tình yêu"], tr: ["sevgi"], ga: ["grá"] },
  { en: "dog",       my: ["ခွေး", "khwei"], id: ["anjing"], zh: ["狗", "gǒu"], ko: ["개", "gae"], ja: ["犬", "inu"], vi: ["chó"], tr: ["köpek"], ga: ["madra"] },
  { en: "rain",      my: ["မိုး", "mo"], id: ["hujan"], zh: ["雨", "yǔ"], ko: ["비", "bi"], ja: ["雨", "ame"], vi: ["mưa"], tr: ["yağmur"], ga: ["báisteach"] },
  { en: "fire",      my: ["မီး", "mi"], id: ["api"], zh: ["火", "huǒ"], ko: ["불", "bul"], ja: ["火", "hi"], vi: ["lửa"], tr: ["ateş"], ga: ["tine"] }
],
numbers: {
  my: [["တစ်","tit"],["နှစ်","hnit"],["သုံး","thoun"],["လေး","lei"],["ငါး","nga"],["ခြောက်","chauk"],["ခုနစ်","khun-hnit"],["ရှစ်","shit"],["ကိုး","ko"],["ဆယ်","hse"]],
  id: [["satu"],["dua"],["tiga"],["empat"],["lima"],["enam"],["tujuh"],["delapan"],["sembilan"],["sepuluh"]],
  zh: [["一","yī"],["二","èr"],["三","sān"],["四","sì"],["五","wǔ"],["六","liù"],["七","qī"],["八","bā"],["九","jiǔ"],["十","shí"]],
  ko: [["일","il"],["이","i"],["삼","sam"],["사","sa"],["오","o"],["육","yuk"],["칠","chil"],["팔","pal"],["구","gu"],["십","sip"]],
  ja: [["一","ichi"],["二","ni"],["三","san"],["四","yon"],["五","go"],["六","roku"],["七","nana"],["八","hachi"],["九","kyū"],["十","jū"]],
  vi: [["một"],["hai"],["ba"],["bốn"],["năm"],["sáu"],["bảy"],["tám"],["chín"],["mười"]],
  tr: [["bir"],["iki"],["üç"],["dört"],["beş"],["altı"],["yedi"],["sekiz"],["dokuz"],["on"]],
  ga: [["a haon"],["a dó"],["a trí"],["a ceathair"],["a cúig"],["a sé"],["a seacht"],["a hocht"],["a naoi"],["a deich"]]
},

// One reflection a day, rotating through several traditions.
faith: [
  { text: "To every thing there is a season, and a time to every purpose under the heaven.", source: "Ecclesiastes 3:1 (King James Bible)", tradition: "Christian and Jewish scripture", ask: "What is this season of my life for?" },
  { text: "What doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?", source: "Micah 6:8 (King James Bible)", tradition: "Christian and Jewish scripture", ask: "Where can I be fair, kind and humble tomorrow?" },
  { text: "If I am not for myself, who will be for me? And when I am for myself, what am I? And if not now, when?", source: "Hillel, Pirkei Avot 1:14", tradition: "Jewish", ask: "What have I been putting off that matters?" },
  { text: "Hatred is never ended by hatred in this world; by non-hatred alone is it ended.", source: "Dhammapada, verse 5", tradition: "Buddhist", ask: "Is there a grudge I could set down?" },
  { text: "You have a right to your work, but never to its fruits.", source: "Bhagavad Gita 2.47", tradition: "Hindu", ask: "Did I do today's work well, whatever comes of it?" },
  { text: "We made you into peoples and tribes so that you may come to know one another.", source: "Qur'an 49:13", tradition: "Muslim", ask: "Whom did I get to know a little better today?" },
  { text: "Truly, with hardship comes ease.", source: "Qur'an 94:6", tradition: "Muslim", ask: "What hard thing is also teaching me something?" },
  { text: "The highest good is like water: it benefits all things and does not compete.", source: "Tao Te Ching, 8", tradition: "Daoist", ask: "Where could I yield instead of push?" },
  { text: "What you do not want done to yourself, do not do to others.", source: "Confucius, Analects 15.24", tradition: "Confucian", ask: "Did I treat someone as I'd want to be treated?" },
  { text: "Therefore all things whatsoever ye would that men should do to you, do ye even so to them.", source: "Matthew 7:12 (King James Bible)", tradition: "Christian", ask: "The same rule, in another voice. Where did I keep it today?" },
  { text: "Be still, and know that I am God.", source: "Psalm 46:10 (King James Bible)", tradition: "Christian and Jewish scripture", ask: "When was I still today?" },
  { text: "Charity suffereth long, and is kind.", source: "1 Corinthians 13:4 (King James Bible)", tradition: "Christian", ask: "Where was I patient today?" },
  { text: "Even kings and emperors, with heaps of wealth, cannot compare with an ant filled with the love of God.", source: "Guru Nanak, Guru Granth Sahib", tradition: "Sikh", ask: "What do I have that no money buys?" },
  { text: "The LORD is my shepherd; I shall not want.", source: "Psalm 23:1 (King James Bible)", tradition: "Christian and Jewish scripture", ask: "What did I have enough of today?" }
],

// A painting or a piece of music as a pause. Links go to the work's Wikipedia page.
pauses: [
  { kind: "Painting", title: "The Great Wave off Kanagawa", who: "Katsushika Hokusai", when: "c. 1831", notice: "Find Mount Fuji: tiny, calm and still, under the claw of the wave.", wiki: "The_Great_Wave_off_Kanagawa" },
  { kind: "Painting", title: "The Starry Night", who: "Vincent van Gogh", when: "1889", notice: "The sky moves more than the village. Follow one swirl with your eye.", wiki: "The_Starry_Night" },
  { kind: "Painting", title: "Hunters in the Snow", who: "Pieter Bruegel the Elder", when: "1565", notice: "Tired hunters with one fox to show for it, skaters far below. Find the person carrying wood over the bridge.", wiki: "The_Hunters_in_the_Snow" },
  { kind: "Painting", title: "Girl with a Pearl Earring", who: "Johannes Vermeer", when: "c. 1665", notice: "Look at how few strokes make the pearl: a glint and a reflection.", wiki: "Girl_with_a_Pearl_Earring" },
  { kind: "Painting", title: "Impression, Sunrise", who: "Claude Monet", when: "1872", notice: "The painting that named Impressionism. The orange sun is the same brightness as the grey sky.", wiki: "Impression,_Sunrise" },
  { kind: "Painting", title: "The Fighting Temeraire", who: "J. M. W. Turner", when: "1839", notice: "An old warship towed by a steam tug to be broken up: the sunset is doing the mourning.", wiki: "The_Fighting_Temeraire" },
  { kind: "Painting", title: "Wanderer above the Sea of Fog", who: "Caspar David Friedrich", when: "c. 1818", notice: "We see what he sees, but never his face.", wiki: "Wanderer_above_the_Sea_of_Fog" },
  { kind: "Painting", title: "Shearing the Rams", who: "Tom Roberts", when: "1890", notice: "Australian work made heroic. Find the grinning tar-boy: Roberts used a local girl, Susan Bourne, as the model.", wiki: "Shearing_the_Rams" },
  { kind: "Music", title: "Cello Suite No. 1, Prelude", who: "Johann Sebastian Bach", when: "c. 1720", notice: "One instrument sounds like several: listen for the low note it keeps returning to.", wiki: "Cello_Suites_(Bach)" },
  { kind: "Music", title: "Gymnopédie No. 1", who: "Erik Satie", when: "1888", notice: "Slow and plain on purpose. Count how few notes the right hand plays.", wiki: "Gymnopédies" },
  { kind: "Music", title: "Clair de lune", who: "Claude Debussy", when: "1905", notice: "No steady beat: the tempo breathes. Notice where it speeds up.", wiki: "Clair_de_lune_(Debussy)" },
  { kind: "Music", title: "Winter, from The Four Seasons", who: "Antonio Vivaldi", when: "1725", notice: "Listen for chattering teeth in the strings in the first movement.", wiki: "The_Four_Seasons_(Vivaldi)" },
  { kind: "Music", title: "Moonlight Sonata, first movement", who: "Ludwig van Beethoven", when: "1801", notice: "Three notes rolling under a slow tune. He never called it 'Moonlight'; a critic did after his death.", wiki: "Piano_Sonata_No._14_(Beethoven)" },
  { kind: "Painting", title: "Golden Summer, Eaglemont", who: "Arthur Streeton", when: "1889", notice: "Heat you can almost feel: the whole hillside turns gold against blue.", wiki: "Golden_Summer,_Eaglemont" }
],

evening: [
  "What surprised me today?",
  "What did I learn that I could explain to someone tomorrow?",
  "Whom did I help, and who helped me?",
  "What am I glad I didn't say?",
  "Which idea from today will I still remember in a week?",
  "What would I do differently if I had today again?",
  "What was the best ten minutes of today?",
  "Where did I change my mind today?",
  "What did I notice that I usually walk past?",
  "What small thing went right?",
  "Which question from today is still open?",
  "Who should I thank?",
  "What am I looking forward to tomorrow?",
  "What did I make today?"
],

// Everything Will has built, so each gets a daily nudge. Links assume GitHub Pages is on for each repo.
apps: [
  { name: "Oddly Enough", repo: "oddly-enough", nudge: "Read today's Cedent and step through its eight lenses." },
  { name: "Margin", repo: "margin", nudge: "Chip away at this week's target: questions, flashcards and a TL;DR deck." },
  { name: "Mise", repo: "mise", nudge: "Run one service with Blake and check the margin." },
  { name: "Glowstead", repo: "glowstead", nudge: "Check the farm ledger and plant for next season." },
  { name: "Vassalia", repo: "Anatolia", nudge: "Take one turn in your current campaign." },
  { name: "Cthulhoo", repo: "Cthulhoo", nudge: "Play today's trivia dive. Rare answers sink you deeper." },
  { name: "Cadence", repo: "cadence", nudge: "Five minutes on an odd meter." },
  { name: "Murmur", repo: "murmur", nudge: "Open Murmur for a quiet minute." },
  { name: "Uplink", repo: "intergram", nudge: "Scroll the alien feeds for one new post." },
  { name: "Prudence", repo: "dismal-archive", nudge: "Read one story from the alien collections." },
  { name: "Commonwealth", repo: "Commonwealth", nudge: "Try one Foundations mission on the living economy map." },
  { name: "Kurrajong Downs", repo: "kurrajong-downs", nudge: "Make one decision on the farm." },
  { name: "Mountainside", repo: "Mountainside", nudge: "Check how the Jindabyne lots are selling." },
  { name: "Agora", repo: "Agora", nudge: "One auto-battle with today's philosophers." },
  { name: "Nhuum", repo: "nhuum", nudge: "Solve one puzzle." },
  { name: "The Dismal Studio", repo: "dismal-studio", nudge: "See what's new at the studio." },
  { name: "Ozbot", repo: "ozbot", nudge: "Ask Ozbot one economics question." },
  { name: "Mahjong with Confucius", repo: "mahjong-with-confucius", nudge: "One hand, one saying." },
  { name: "Gullane Links", repo: "gullane-links", nudge: "Play a hole." },
  { name: "Touchline", repo: "touchline", nudge: "Check the team sheet." },
  { name: "Mothership", repo: "mothership", nudge: "Look in on the Mothership." },
  { name: "NT Station", repo: "nt-station", nudge: "Check the station." },
  { name: "LULL", repo: "lull", nudge: "Visit one station you haven't opened this week." }
]
};
