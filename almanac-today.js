// Today: the first tab of Lull Home. Short things to read and nothing to answer.
// The morning's news comes first (data/daily/), then the market numbers, then reading cards.
// Everyone chooses their own cards, news topics and numbers; the choices are kept under lull.home.
// What was on the page is noted there too, so Remember can ask about it the next day.
(() => {
  'use strict';
  const H = globalThis.lullHome, { $, h, ext, A, X, L, TODAY, dayNum, dayNumber, home, saveHome } = H;
  const at = (list, n) => list && list.length ? list[((n % list.length) + list.length) % list.length] : null;
  const station = (id, name) => ({ href: 'index.html#' + id, label: name });

  // ---------- The reading cards ----------
  // view(n) returns what the card shows on day n. "more" cards can be cycled, which simply shows
  // another day's pick. quiz(n) gives Remember a question about that day's pick.
  // Every word here comes from LULL's own libraries.
  const WORDS = [...A.words.map(w => ({ word: w[0], pos: w[1], means: w[2], origin: w[3] })), ...(X.words || []).map(w => ({ word: w.word, means: w.note, origin: w.root }))];
  const bySubject = {};
  for (const f of A.facts) (bySubject[f[1]] ||= []).push(f);
  const factSubjects = Object.keys(bySubject);
  // One subject after another, so facts are shared evenly however far you cycle.
  const factAt = n => at(bySubject[at(factSubjects, n)], Math.floor(n / factSubjects.length));
  const plain = cat => (globalThis.lullTodayCards || []).filter(c => c.cat === cat);
  const SCIENCE = [plain('elements'), plain('body'), plain('science')];
  const ARTS = [
    (X.pauses || []).map(p => ({ title: p.title, sub: p.who + ', ' + p.when, text: p.notice, go: p.kind === 'Music' ? station('music', 'Music') : station('art', 'Art & Architecture'), out: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p.wiki).replace(/%2C/g, ','), outText: p.kind === 'Music' ? 'About this piece' : 'See the painting' })),
    (globalThis.lullFilm?.milestones || []).flatMap(m => m[1]).map(f => ({ title: f[0], sub: [f[1], f[3]].filter(Boolean).join(', '), text: f[2], go: station('film', 'Film') })),
    (globalThis.lullInstruments || []).flatMap(m => m[1]).map(i => ({ title: i[0], sub: i[1], text: i[2], go: station('music', 'Music') })),
    (globalThis.lullArtStyles || []).flatMap(m => m[1]).map(s => ({ title: s[0], sub: s[1], text: s[2], go: station('art', 'Art & Architecture') }))
  ].filter(l => l.length);
  const STORIES = [
    (globalThis.lullMythology?.myths || []).flatMap(m => m[1]).map(m => ({ title: m[0], sub: m[1], text: m[2], go: station('mythology', 'Mythology & Religion') })),
    (globalThis.lullLiterature?.books || []).map(b => ({ title: b[0], sub: b[1] + ', ' + b[2], text: b[5], go: station('literature', 'Literature & Poetry') }))
  ].filter(l => l.length);
  const THINKERS = [
    ['Philosopher', plain('thinkers'), station('philosophy', 'Philosophy')],
    ['Economist', plain('economists'), station('economics', 'Economics')],
    ['Political idea', plain('ideas'), station('politics', 'Politics')]
  ];
  const mixed = (lists, n) => at(at(lists, n), Math.floor(n / lists.length));
  const WONDERS = globalThis.lullWonders?.wonders || [];
  const wonderSlug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Gouache illustrations live in assets/wonders/<slug>.webp; only today's wonder image is loaded.
  const WONDER_ART = {
    'petra': 'Petra’s carved Treasury lit by lanterns at the end of the moonlit blue walls of the Siq gorge under a starry night sky.',
    'great-pyramid-of-giza': 'The Great Pyramid of Giza rising in weathered limestone blocks at rose-gold first light, with two smaller pyramids across the desert plateau and two camels along a dune.',
    'hanging-gardens-of-babylon': 'Stepped Babylonian terraces of vaulted brick, cobalt tilework, palms, vines and falling water glowing by torchlight beside the Euphrates under a crescent moon.',
    'temple-of-artemis-at-ephesus': 'A monumental white marble Ionic temple surrounded by double rows of tall fluted columns and glowing bronze braziers under a deep-blue Anatolian twilight sky.',
    'statue-of-zeus-at-olympia': 'The colossal seated ivory-and-gold statue of Zeus holding winged Nike and an eagle-topped sceptre inside the shadowed Doric temple at Olympia, reflected in a dark oil basin.',
    'mausoleum-at-halicarnassus': 'The marble Mausoleum at Halicarnassus catching rose-amber first light above the Aegean hills, with its relief-carved base, Ionic colonnade, stepped pyramid roof and four-horse chariot.',
    'colossus-of-rhodes': 'The towering bronze Colossus of Rhodes with a spiked sun crown and blazing torch standing on a marble pedestal beside the ancient harbour wall beneath breaking storm clouds.',
    'lighthouse-of-alexandria': 'The three-tiered limestone Lighthouse of Alexandria rising above foaming moonlit waves on Pharos island, its summit fire casting a bright beam past sailing ships.',
    'great-wall-of-china': 'The stone Great Wall of China and its square Ming watchtowers winding along steep mountain ridges above mist-filled valleys at silver-gold dawn.',
    'colosseum': 'Rome’s travertine Colosseum at deep-blue dusk, its intact four-storey outer wall stepping down to the ruined inner arcades with warm golden light inside the arches.',
    'chichen-itza': 'The nine-tiered stone pyramid of El Castillo at Chichén Itzá ringed by Yucatán jungle, with low amber sunset casting a stepped shadow down its balustrade beneath an indigo sky.',
    'machu-picchu': 'The stone walls and green terraces of Machu Picchu perched along an Andean ridge at misty first light, with the steep peak of Huayna Picchu rising behind.',
    'taj-mahal': 'The white marble Taj Mahal with its central onion dome and four corner minarets glowing under a full moon and reflected in the dark Charbagh pool between cypresses.',
    'christ-the-redeemer': 'The Art Deco statue of Christ the Redeemer with outstretched arms atop rocky Corcovado peak beneath storm-clearing dusk clouds overlooking Guanabara Bay and Sugarloaf Mountain.',
    'grand-canyon': 'Shafts of golden sunset breaking through purple storm clouds over the layered red and ochre cliffs of the Grand Canyon, with the Colorado River winding far below.',
    'great-barrier-reef': 'Turquoise coral shoals, a pale sandbar and white breaking swells of the Great Barrier Reef curving through the deep sapphire Coral Sea at golden dawn.',
    'harbour-of-rio-de-janeiro': 'The granite dome of Sugarloaf Mountain and steep coastal peaks rising from the twilight waters of Guanabara Bay, dotted with tiny sailboats and soft shore lights.',
    'mount-everest': 'Mount Everest’s dark pyramidal summit and blowing plume of snow glowing in rose-gold alpenglow above the icy shadow of the Khumbu valley and Nuptse.',
    'northern-lights-aurora': 'Luminous emerald and violet curtains of the northern lights rippling across a starry sky above snowy Norwegian fjord peaks, with one warm cabin window by the water.',
    'paricutin-volcano': 'The half-buried stone church ruin of San Juan Parangaricutiro rising from dark cooled lava rock beneath the quiet cinder cone of Parícutin volcano at dusk.',
    'victoria-falls': 'The wide curtain of Victoria Falls plunging into a narrow basalt chasm beneath a full moon, with billowing plumes of mist and a faint lunar rainbow.',
    'gobekli-tepe': 'The excavated stone ring of Göbekli Tepe in low golden morning light, with two tall carved T-shaped limestone pillars at the centre and shorter T-pillars around the wall.',
    'stonehenge': 'The weathered ring of standing stones and lintels at Stonehenge catching amber sunrise light through low morning mist on Salisbury Plain.',
    'abu-simbel': 'The rock-cut facade of Abu Simbel at Nubian desert dawn, with four colossal seated statues of Ramesses II flanking the portal and the second statue’s fallen head resting below.',
    'parthenon': 'The honey-coloured marble ruins of the Parthenon atop the rocky Acropolis at deep-blue dusk, showing its eight front Doric columns and broken pediment.',
    'terracotta-army': 'Rows of life-sized grey clay Qin soldiers and horses standing in parallel earthen trenches near Xi’an, lit by a warm raking shaft against deep shadow.',
    'teotihuacan': 'The broad stone Avenue of the Dead and the colossal five-tiered Pyramid of the Sun at Teotihuacan glowing beneath dramatic amber-and-indigo storm clouds at sunset.',
    'hagia-sophia': 'Istanbul’s rose-ochre Hagia Sophia at twilight, its massive central dome lit from within around its ring of base windows and framed by four slender minarets.',
    'borobudur': 'Perforated bell-shaped stone stupas and a seated Buddha atop Borobudur’s volcanic-stone terraces overlooking a misty Javanese palm valley and twin volcanoes at sunrise.',
    'angkor-wat': 'The five lotus-bud sandstone towers and long galleries of Angkor Wat silhouetted against rose-indigo dawn and reflected in the lotus-leaved pond.',
    'great-zimbabwe': 'The curving mortarless granite walls and solid Conical Tower of Great Zimbabwe lit by a single shaft of golden sun breaking through dark storm clouds.',
    'alhambra': 'The terracotta towers and palaces of Granada’s Alhambra glowing at twilight atop the wooded Sabika hill with the snow-capped Sierra Nevada rising behind.',
    'forbidden-city': 'Beijing’s Hall of Supreme Harmony in the Forbidden City at winter twilight, its snow-dusted imperial yellow roofs and glowing lanterns rising above three tiers of white marble terraces.',
    'moai-of-easter-island': 'The solemn row of volcanic-stone moai statues standing along the coastal stone platform at Ahu Tongariki on Rapa Nui beneath brooding twilight storm clouds and Pacific surf.',
    'statue-of-liberty': 'The green copper Statue of Liberty rising from her stone pedestal and star-shaped fort above dark New York Harbor waters at dusk, her raised torch glowing warm gold.',
    'eiffel-tower': 'The Eiffel Tower glowing warm gold through its iron latticework against a deep-blue Paris evening sky and reflecting across the dark Seine beside a stone bridge.',
    'panama-canal': 'A cargo ship transiting the twin concrete chambers and steel mitre gates of the Panama Canal’s Miraflores Locks beneath misty rainforest hills at golden dawn.',
    'golden-gate-bridge': 'San Francisco’s International Orange Golden Gate Bridge stretching from the Marin Headlands cliffs across banks of curling coastal fog at twilight.',
    'sydney-opera-house': 'The white tiled sail-like shells of the Sydney Opera House on Bennelong Point glowing warmly from within and reflecting across dark blue Sydney Harbour at dusk.',
    'burj-khalifa': 'Dubai’s Burj Khalifa rising in slender stepped setbacks into a starry midnight-blue sky, towering above surrounding buildings and mirrored in the dark lake below.'
  };
  const wantedWonder = (new URLSearchParams(location.search).get('wonder') || '').trim().toLowerCase();
  const forcedWonder = wantedWonder ? WONDERS.findIndex(w => wonderSlug(w[0]) === wantedWonder) : -1;
  const wonderArt = w => { const slug = wonderSlug(w[0]), alt = WONDER_ART[slug]; return alt ? { file: 'assets/wonders/' + slug + '.webp', alt } : null; };
  const pickWonder = (n, offset) => forcedWonder >= 0 ? at(WONDERS, forcedWonder + offset * 11) : at(WONDERS, n * 11);
  const firstSentences = (text, max = 170) => { let out = ''; for (const s of text.match(/[^]*?[.!?]+["”’]?(?=\s|$)\s*/g) || [text]) { if (out && (out + s).length > max) break; out += s; } return out.trim(); };
  const asks = (q, a, wrong, from) => ({ q, a, wrong: H.shuffle([...new Set(wrong.filter(w => w && w !== a))]).slice(0, 3), from });
  const SAY = X.languages || [];

  const CARDS = [
    { id: 'word', name: 'Word of the day', on: true,
      view: n => { const w = at(WORDS, n); return { title: w.word, tag: w.pos, cls: 'is-word', text: w.means, small: w.origin }; },
      quiz: n => { const w = at(WORDS, n); return asks('Which word was it? “' + w.means + '”', w.word, WORDS.map(x => x.word), 'the word of the day'); } },
    { id: 'fact', name: 'Fun fact', on: true, more: true,
      view: n => { const f = factAt(n * 7); return { title: f[0], cls: 'is-fact', go: station(f[2], f[1]) }; } },
    { id: 'languages', name: 'One word, eight languages', on: true, view: n => ({ words: at(X.langWords, n) }),
      quiz: n => { const w = at(X.langWords, n), lang = at(SAY.filter(l => w[l.id]), n); return asks('How do you say “' + w.en + '” in ' + lang.name + '?', w[lang.id][0], X.langWords.filter(o => o[lang.id]).map(o => o[lang.id][0]), 'the word in eight languages'); } },
    { id: 'how', name: 'How it works', on: true, more: true, view: n => ({ walk: at(A.walkthroughs, n) }),
      quiz: n => { const c = at(A.walkthroughs, n).cards[0]; return asks(c[0], c[1], c[2], 'the how it works card'); } },
    { id: 'thinker', name: 'A thinker or idea', on: true, more: true,
      view: n => { const [kind, list, go] = at(THINKERS, n), c = at(list, Math.floor(n / 3)); return { kicker: kind, title: c.name, sub: [c.tag, c.era].filter(Boolean).join(' · '), text: c.idea, go }; },
      quiz: n => { const [kind, list] = at(THINKERS, n), c = at(list, Math.floor(n / 3)); return asks((kind === 'Political idea' ? 'Which idea is this? ' : 'Whose big idea is this? ') + '“' + c.idea + '”', c.name, list.map(x => x.name), 'the thinker or idea'); } },
    { id: 'science', name: 'A bit of science', on: true, more: true,
      view: n => { const c = mixed(SCIENCE, n), el = c.cat === 'elements'; return { title: c.name, tag: el ? c.tag : '', sub: el ? 'Element ' + c.era : c.tag, text: c.idea, go: el || c.tag === 'Chemistry' ? station('chemistry', 'Chemistry') : c.cat === 'body' ? station('anatomy', 'Anatomy') : c.tag === 'Physics' ? station('physics', 'Physics') : c.tag === 'Biology' ? station('biology', 'Biology') : station('mathematics', 'Mathematics') }; } },
    { id: 'world', name: 'Wonder of the day', on: true, more: true,
      view: (n, offset = 0) => { const w = pickWonder(n, offset); if (!w) return {}; return { cls: 'is-wonder', art: wonderArt(w), lost: w[10] != null, title: w[0], sub: [w[4], w[6]].filter(Boolean).join(' · '), text: firstSentences(w[14]), atlas: WONDERS.indexOf(w) }; },
      quiz: n => { const w = at(WONDERS, n * 11), where = x => x[4]; if (where(w).includes(';')) return null; return asks('Where is ' + (/^(Great (?!Zimbabwe)|Statue|Temple|Hanging|Colossus|Lighthouse|Mausoleum)/.test(w[0]) ? 'the ' : '') + w[0] + '?', where(w), WONDERS.map(where).filter(x => !x.includes(';')), 'the place to see'); } },
    { id: 'arts', name: 'Art, music and film', on: true, more: true, view: n => mixed(ARTS, n) },
    { id: 'quote', name: 'Quote or poem', on: true, more: true,
      view: n => { if (n % 2 === 0) { const p = at(X.poems, n / 2); return { lines: p.lines, sub: p.who + ', ' + p.from }; } const q = at(X.quotes, (n - 1) / 2); return { lines: ['“' + q.text + '”'], sub: q.who + (q.where ? ', ' + q.where : '') }; },
      quiz: n => { if (n % 2 === 0) return null; const q = at(X.quotes, (n - 1) / 2); return asks('Who said it? “' + q.text + '”', q.who, X.quotes.map(x => x.who), 'the quote'); } },
    { id: 'idiom', name: 'Idiom', more: true, view: n => { const i = at(X.idioms, n); return { title: i.idiom, text: i.means, small: i.origin }; },
      quiz: n => { const i = at(X.idioms, n); return asks('What does “' + i.idiom + '” mean?', i.means, X.idioms.map(x => x.means), 'the idiom'); } },
    { id: 'story', name: 'A myth or a book', more: true, view: n => mixed(STORIES, n) },
    { id: 'otd', name: 'On this day', view: () => ({ otd: true }) },
    { id: 'calendar', name: 'Chinese calendar', view: () => ({ calendar: true }) },
    { id: 'reflection', name: 'Mantra and reflection', view: n => ({ mantra: at(X.mantras, n + 2), faith: at(X.faith, n + 4) }) }
  ];
  const isOn = c => home.cards[c.id] ?? !!c.on;
  let asPoem = false, visiting = '';   // a card opened from an old link shows for this visit even when it is switched off

  // ---------- News ----------
  const TOPICS = [['markets', 'Markets'], ['politics', 'Politics'], ['tech', 'AI & tech'], ['insurance', 'Insurance']];
  const NUMBERS = [['oil', 'Oil'], ['us10y', 'US 10-year'], ['btc', 'Bitcoin'], ['audusd', 'Aussie dollar']];
  const topicOn = id => home.topics[id] ?? true, numberOn = id => home.numbers[id] ?? true;
  const topicName = s => (TOPICS.find(t => t[0] === s.id) || [])[1] || s.topic || 'News';
  // Older files hold a single story with its reason; newer ones hold up to four.
  function storiesOf(day) {
    if (!day?.story?.title) return [];
    if (day.stories?.length) return day.stories.filter(s => !TOPICS.some(t => t[0] === s.id) || topicOn(s.id)).slice(0, 4);
    if (TOPICS.every(t => !topicOn(t[0]))) return [];
    return [{ topic: day.topic || (day.kind === 'cedent' ? 'Cedent ' + (day.no || '') : 'News'), title: day.story.title, summary: day.story.summary, why: day.story.reason, frameworks: day.frameworks, source: day.source, link: day.link, lead: true }];
  }
  const LENSES = [['spectrum', 'Spectrum'], ['prism', 'Prism'], ['ethos', 'Ethos'], ['signal', 'Signal'], ['macro', 'Macro'], ['geopol', 'Geopol'], ['game', 'Game'], ['behav', 'Behav']];
  const lensName = id => (LENSES.find(l => l[0] === String(id || '').toLowerCase()) || [, id])[1];
  const WHO = { Smith: 'Adam Smith', Marx: 'Karl Marx', Keynes: 'John Maynard Keynes', Hayek: 'Friedrich Hayek', Friedman: 'Milton Friedman', North: 'Douglass North', Buchanan: 'James Buchanan' };
  const words = v => Array.isArray(v) ? v.join(' ') : (v || '');

  // Pictures are engravings kept beside the day's file. A story without one simply starts with its words.
  const artSrc = f => /^(https?:|data\/)/.test(f) ? f : 'data/daily/' + (/\//.test(f) ? f : 'art/' + f);
  const plate = (a, lead) => { if (!a?.file) return null; const img = h('img', { src: artSrc(a.file), alt: a.alt || '', width: a.width || 1080, height: a.height || 608, loading: lead ? null : 'lazy', decoding: 'async' }), fig = h('figure', { class: 'plate' }, img); img.addEventListener('error', () => fig.remove()); return fig; };
  function lensBlock(fw, id) {
    const block = fw?.[id]; if (!block) return null;
    const positions = Object.entries(block.positions || {}).filter(([, t]) => words(t));
    if (!block.summary && !positions.length && !block.misses) return null;
    return [
      block.summary ? h('p', { class: 'lens-sum', text: block.summary }) : null,
      positions.length ? h('div', { class: 'lens-list' }, positions.map(([k, t]) => h('section', null, h('h4', { text: WHO[k] || k }), h('p', { text: words(t) })))) : null,
      block.misses ? h('p', { class: 'lens-misses' }, h('b', { text: 'What this lens misses' }), block.misses) : null
    ];
  }
  function lensRead(s) {
    const fw = s.frameworks || {}, have = LENSES.filter(([id]) => fw[id] && (fw[id].summary || fw[id].positions || fw[id].misses));
    if (!have.length) return null;
    const mainId = have.some(([id]) => id === String(s.spotlight?.lens || '').toLowerCase()) ? String(s.spotlight.lens).toLowerCase() : have[0][0];
    const body = h('div', { class: 'lens-body', 'aria-live': 'polite' });
    const paint = id => {
      const bits = [].concat(h('h3', { class: 'lens-name', text: lensName(id) }), lensBlock(fw, id) || []).filter(Boolean);
      body.replaceChildren(...bits);
    };
    paint(mainId);
    const others = have.filter(([id]) => id !== mainId);
    const pick = others.length ? h('label', { class: 'lens-pick' }, h('span', { text: 'Look through another lens' }),
      h('select', { 'aria-label': 'Look through another lens', onchange: e => {
        const id = e.target.value || mainId, head = body.querySelector('.lens-name') || body;
        const top = head.getBoundingClientRect().top;
        paint(id);
        const next = (body.querySelector('.lens-name') || body).getBoundingClientRect().top;
        window.scrollBy(0, next - top);
      } },
        h('option', { value: mainId, text: lensName(mainId) + ' (main lens)' }),
        others.map(([id, name]) => h('option', { value: id, text: name })))) : null;
    return h('div', { class: 'news-lens-read' }, body, pick);
  }
  function storyFoot(s) {
    const foot = h('div', { class: 'card-foot' }), long = longRead(s);
    if (long) foot.append(h('button', { type: 'button', class: 'obs-btn long-btn', onclick: () => openLong(s, long), text: 'Read the full story' }), h('span', { class: 'small long-min', text: long.minutes + ' min' }));
    if (/^https?:/.test(s.link || '')) foot.append(ext(s.link, s.source || 'Read the report', 'go'));
    else if (day.kind === 'cedent' && L?.PAPER) foot.append(ext(L.PAPER + '#news/cedent/' + encodeURIComponent(day.edition), 'Read Cedent ' + (day.no || ''), 'go'));
    else if (s.source) foot.append(h('span', { class: 'small', text: s.source }));
    return foot.children.length ? foot : null;
  }
  const leadStory = s => h('article', { class: 'news-lead' + (s.art?.file ? '' : ' no-art') }, plate(s.art, true), h('div', { class: 'news-words' }, h('span', { class: 'obs-kicker', text: topicName(s) }), h('h3', { text: s.title }), s.summary ? h('p', { text: s.summary }) : null, s.why ? h('p', { class: 'news-why', text: s.why }) : null, lensRead(s), storyFoot(s)));
  // The other stories show their picture, headline and why. A tap opens the rest.
  const nextStory = s => h('details', { class: 'news-item' + (s.art?.file ? '' : ' no-art') }, h('summary', null, plate(s.art), h('div', { class: 'news-words' }, h('span', { class: 'obs-kicker', text: topicName(s) }), h('h3', { text: s.title }), s.why ? h('p', { class: 'news-why', text: s.why }) : null, h('span', { class: 'news-more', 'aria-hidden': 'true' }))), h('div', { class: 'news-rest' }, s.summary ? h('p', { text: s.summary }) : null, lensRead(s), storyFoot(s)));

  let day = null;
  function drawNews() {
    const box = $('#news'), stories = storiesOf(day);
    box.hidden = !stories.length; box.textContent = '';
    if (!stories.length) return;
    const list = day.editions || [], i = list.findIndex(e => e.id === day.edition);
    const when = new Date((day.dateISO || TODAY) + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
    box.append(h('div', { class: 'sec-head' }, h('h2', { text: day.dateISO === TODAY ? 'This morning' : when }),
      list.length > 1 && i >= 0 ? h('div', { class: 'news-days' },
        h('button', { type: 'button', 'aria-label': 'Earlier news', disabled: i <= 0, onclick: () => loadDay(list[i - 1].id), text: '‹' }),
        h('button', { type: 'button', 'aria-label': 'Later news', disabled: i >= list.length - 1, onclick: () => loadDay(list[i + 1].id), text: '›' })) : null));
    box.append(leadStory(stories[0]));
    if (stories.length > 1) box.append(h('div', { class: 'news-rows', 'data-count': stories.length - 1 }, stories.slice(1).map(nextStory)));
    const w = day.watch;
    if (w?.text && !(w.date && w.date < TODAY)) box.append(h('p', { class: 'news-watch' }, h('b', { text: 'Coming up' }), w.text + ' ', /^https?:/.test(w.link || '') ? ext(w.link, w.source || 'Source') : null));
    if (day.kind === 'daily') box.append(h('p', { class: 'fine', text: 'Summaries written by AI from the linked reports.' + (stories.some(s => s.art?.file) ? ' Pictures drawn by AI.' : '') }));
  }

  // ---------- Market numbers ----------
  const two = new Intl.NumberFormat('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const showValue = m => { const v = +m.value; if (!isFinite(v)) return String(m.value ?? ''); return m.id === 'us10y' ? two.format(v) + '%' : m.id === 'btc' ? 'US$' + H.num.format(v) : m.id === 'audusd' ? 'US ' + two.format(v * 100) + 'c' : m.id === 'oil' ? 'US$' + two.format(v) : two.format(v) + (m.unit ? ' ' + m.unit : ''); };
  function showChange(m) {
    const raw = m.id === 'us10y' ? m.change : m.changePct ?? m.change;
    if (raw == null || raw === '' || !isFinite(+raw)) return null;
    const v = +raw, flat = Math.abs(v) < .005, size = two.format(Math.abs(v)) + (m.id === 'us10y' ? ' pts' : m.changePct != null ? '%' : '');
    return h('span', { class: 'mk-change ' + (flat ? 'flat' : v > 0 ? 'up' : 'down'), 'aria-label': flat ? 'no change' : (v > 0 ? 'up ' : 'down ') + size }, h('i', { 'aria-hidden': 'true', text: flat ? '=' : v > 0 ? '▲' : '▼' }), ' ' + size);
  }
  const yearOf = m => (Array.isArray(m.year) ? m.year : []).map(p => +(typeof p === 'number' ? p : Array.isArray(p) ? p[1] : p?.value ?? p?.v)).filter(isFinite);
  function yearLine(m) {
    const all = yearOf(m); if (all.length < 3) return h('span', { class: 'mk-line' });
    const avg = +m.yearAverage, has = m.yearAverage != null && isFinite(avg), lo = Math.min(...all, has ? avg : Infinity), hi = Math.max(...all, has ? avg : -Infinity), W = 160, Q = 48, y = v => 5 + (Q - 10) * (1 - (v - lo) / ((hi - lo) || 1)), x = i => 2 + (W - 8) * i / (all.length - 1);
    const pts = all.map((v, i) => x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('L');
    return h('span', { class: 'mk-line', html: '<svg viewBox="0 0 ' + W + ' ' + Q + '" role="img" aria-label="' + H.esc('The past year' + (m.level ? ': now ' + m.level + ' its average' : '')) + '"><path class="area" d="M' + pts + 'L' + x(all.length - 1).toFixed(1) + ' ' + Q + 'L2 ' + Q + 'Z"/>' + (has ? '<path class="avg" d="M2 ' + y(avg).toFixed(1) + 'H' + (W - 6) + '"/>' : '') + '<path class="now" d="M' + pts + '"/><circle cx="' + x(all.length - 1).toFixed(1) + '" cy="' + y(all.at(-1)).toFixed(1) + '" r="3"/></svg>' });
  }
  async function drawMarkets() {
    const box = $('#markets'); box.hidden = true; box.textContent = '';
    if (home.numbers.strip === false) return;
    let file = null; try { const r = await fetch('data/daily/markets.json', { cache: 'no-cache' }); if (r.ok) file = await r.json(); } catch {}
    const items = (file?.items || []).filter(m => m && m.value != null && m.value !== '' && numberOn(m.id));
    if (!items.length) return;
    box.append(h('div', { class: 'sec-head' }, h('h2', { text: 'The numbers' })), h('ul', { class: 'mk' }, items.map(m => {
      const asOf = String(m.asOf || '').slice(0, 10), old = asOf && asOf < H.YESTERDAY;
      return h('li', null,
        h('div', { class: 'mk-name' }, h('span', { text: (NUMBERS.find(n => n[0] === m.id) || [, m.name])[1] || m.name }), h('b', { text: showValue(m) }), showChange(m)),
        yearLine(m),
        h('div', { class: 'mk-words' }, m.meaning ? h('p', { text: m.meaning }) : null, m.big && m.why ? h('p', { class: 'news-why', text: m.why }) : null, old ? h('p', { class: 'fine', text: 'As of ' + new Date(asOf + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }) }) : null));
    })));
    if (items.some(m => yearOf(m).length > 2)) box.append(h('p', { class: 'fine', text: 'Each line is the past year. The dashes are its average.' }));
    const from = [...new Map(items.filter(m => m.source).map(m => [m.source, m])).values()];
    if (from.length) box.append(h('p', { class: 'fine mk-from' }, from.map((m, i) => [i ? ' · ' : '', /^https?:/.test(m.link || '') ? ext(m.link, m.source) : m.source]).flat()));
    box.hidden = false;
  }

  // The chart of the day (chart-day.js). It can be switched off under Choose cards.
  function drawChart() { const box = $('#chart-day'); if (home.numbers.chart === false) { box.hidden = true; box.replaceChildren(); } else globalThis.lullChartDay?.day(box); }

  // ---------- Drawing a reading card ----------
  async function fillOnThisDay(box) {
    const [, mm, dd] = TODAY.split('-'), key = 'lull.today.otd.' + mm + dd;
    let data = null; try { data = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
    if (!data) try {
      const r = await fetch('https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/' + mm + '/' + dd);
      if (r.ok) { data = ((await r.json()).selected || []).slice(0, 12).map(e => ({ year: e.year, text: e.text })); try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {} }
    } catch {}
    box.textContent = '';
    if (!data?.length) { box.append(h('p', { class: 'small', text: 'History for this date loads when you are online.' })); return; }
    box.append(h('ul', { class: 'otd' }, data.slice(0, 3).sort((a, b) => a.year - b.year).map(e => h('li', null, h('b', { text: String(e.year) }), ' ' + e.text))), h('p', { class: 'small', text: 'From Wikipedia’s On this day.' }));
  }
  function walkBody(box, foot, walk) {
    const canvas = h('canvas', { 'aria-hidden': 'true' }), head = h('h3', { text: walk.title }), text = h('p'), dots = h('span', { class: 'dots', 'aria-hidden': 'true' });
    const next = h('button', { type: 'button', class: 'obs-btn', onclick: () => { step = (step + 1) % walk.steps.length; t0 = performance.now(); show(); } });
    let step = 0, t0 = performance.now();
    const s = H.stage(canvas, (g, w, ht, t) => {
      const o = { step, st: H.reduce ? 99 : (performance.now() - t0) / 1000, pal: H.pal(), rgba: H.rgba, font: H.font, reduce: H.reduce };
      (walk.draw || globalThis.lullMassSpecWalk)(g, w, ht, t, o);
    });
    const show = () => {
      s.dirty = true; text.textContent = ''; text.append(h('b', { text: walk.steps[step][0] + '. ' }), walk.steps[step][1]);
      dots.textContent = ''; walk.steps.forEach((_, k) => dots.append(h('i', { class: k <= step ? 'on' : null })));
      next.textContent = step === walk.steps.length - 1 ? 'From the start' : 'Next step';
      // Read to the end once, and its questions can join your recall sheet.
      if (step === walk.steps.length - 1 && !H.store.learned.includes(walk.id)) { H.store.learned.push(walk.id); H.save(); }
    };
    show(); box.append(canvas, head, text, h('div', { class: 'walk-foot' }, dots, next));
    foot.append(h('a', { class: 'go', href: walk.station, text: 'Go to ' + walk.stationName.split(' · ')[0] }));
  }
  function langBody(box, foot, w) {
    box.append(h('h3', { text: '“' + w.en + '”' }), h('ul', { class: 'langs' }, SAY.filter(l => w[l.id]).map(l => h('li', null, h('small', { text: l.name }), h('b', { lang: l.id, text: w[l.id][0] }), w[l.id][1] ? h('span', { text: w[l.id][1] }) : null))));
    foot.append(h('a', { class: 'go', href: 'learn.html#library', text: 'All the words' }));
  }
  function reflectionBody(box, v) {
    const KEY = L?.REFLECT || 'lull.today.reflected', btn = h('button', { type: 'button', class: 'obs-btn', text: 'I’ve sat with this' });
    const sync = () => { let done = false; try { done = localStorage.getItem(KEY) === TODAY; } catch {} if (done) { btn.textContent = 'Ticked for today'; btn.disabled = true; } };
    btn.onclick = () => { try { localStorage.setItem(KEY, TODAY); } catch {} sync(); }; sync();
    if (v.mantra) box.append(h('blockquote', null, h('p', { text: v.mantra.text })), h('p', { class: 'small', text: v.mantra.who + ' · ' + v.mantra.tradition }));
    if (v.faith) box.append(h('blockquote', null, h('p', { text: v.faith.text })), h('p', { class: 'small', text: v.faith.source }), h('p', { text: v.faith.ask }));
    box.append(btn);
  }
  function calendarBody(box) {
    const c = H.chinese, { sky } = H; if (!c) { box.append(h('p', { text: 'This browser can’t show the Chinese calendar.' })); return; }
    const lon = sky.moonSun(sky.days(H.now.getTime())).sun, cur = [...A.solarTerms].sort((a, b) => ((lon - a[0] + 360) % 360) - ((lon - b[0] + 360) % 360))[0];
    box.append(h('h3', { text: 'Year of the ' + c.animal }), h('p', { text: c.month + ', day ' + c.day + '. Solar term: ' + cur[1] + ', “' + cur[2] + '”.' }), h('p', { class: 'small', text: 'The lunar month begins at each new Moon.' }));
  }
  function drawCard(card, offset = 0) {
    const n = dayNum + offset, v = card.id === 'fact' && offset ? (f => ({ title: f[0], cls: 'is-fact', go: station(f[2], f[1]) }))(factAt(dayNum * 7 + offset)) : card.view(n, offset);
    const box = h('div', { class: 'card-body' }), foot = h('div', { class: 'card-foot' });
    const node = h('article', { class: 'obs-card read ' + (v.cls || ''), id: 'card-' + card.id }, h('span', { class: 'obs-kicker', text: v.kicker ? card.name + ': ' + v.kicker.toLowerCase() : card.name }), box, foot);
    if (v.walk) walkBody(box, foot, v.walk);
    else if (v.words) langBody(box, foot, v.words);
    else if (v.otd) fillOnThisDay(box);
    else if (v.calendar) calendarBody(box);
    else if (v.mantra || v.faith) reflectionBody(box, v);
    else {
      if (v.art?.file) {
        const img = h('img', { src: v.art.file, alt: v.art.alt || '', width: 1200, height: 900, loading: 'lazy', decoding: 'async' });
        const fig = h('figure', { class: 'wonder-art' }, img, v.lost ? h('figcaption', { class: 'wonder-note', text: 'As it may have looked' }) : null);
        img.addEventListener('error', () => fig.remove());
        box.append(fig);
      }
      if (v.lines) box.append(h('blockquote', null, v.lines.map(l => h('p', { text: l }))));
      if (v.title) box.append(h('h3', null, v.title, v.tag ? h('small', { text: v.tag }) : null));
      if (v.sub) box.append(h('p', { class: 'small', text: v.sub }));
      if (v.text) box.append(h('p', { text: v.text }));
      if (v.small) box.append(h('p', { class: 'small', text: v.small }));
      if (v.go) foot.append(h('a', { class: 'go', href: v.go.href, text: 'Go to ' + v.go.label }));
      if (v.atlas != null) foot.append(h('button', { type: 'button', class: 'go', text: 'Find it on the atlas', onclick: () => H.go('visualise', { wonder: v.atlas }) }));
      if (v.out) foot.append(ext(v.out, v.outText, 'go'));
    }
    if (card.more) foot.append(h('button', { type: 'button', class: 'another', text: 'Another one', onclick: () => { const fresh = drawCard(card, offset + 1); node.replaceWith(fresh); fresh.querySelector('.another').focus({ preventScroll: true }); } }));
    if (!foot.children.length) foot.remove();
    return node;
  }
  function drawCards() {
    const list = CARDS.filter(c => isOn(c) || c.id === visiting);
    $('#cards').replaceChildren(...list.map(c => drawCard(c, c.id === 'quote' && asPoem ? Math.abs(dayNum % 2) : 0)));
    $('#cards-empty').hidden = !!list.length;
    note();
  }

  // What was on the page today, for tomorrow's questions. Three days are plenty.
  function note() {
    if (day && day.dateISO === TODAY || !home.seen[TODAY]) home.seen[TODAY] = { cards: [], news: day?.dateISO === TODAY ? storiesOf(day).map(s => ({ topic: topicName(s), title: s.title })) : [] };
    home.seen[TODAY].cards = CARDS.filter(isOn).map(c => c.id);
    for (const k of Object.keys(home.seen).sort().slice(0, -3)) delete home.seen[k];
    saveHome();
  }

  // ---------- Choosing cards ----------
  const chip = (name, on, set) => { const b = h('button', { type: 'button', class: 'pick', 'aria-pressed': String(on), text: name }); b.onclick = () => { const to = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(to)); set(to); saveHome(); }; return b; };
  function choose() {
    const d = $('#choose'), group = (title, kids) => h('section', null, h('h3', { text: title }), h('div', { class: 'picks' }, kids));
    d.textContent = ''; d.setAttribute('aria-label', 'Choose your cards');
    d.append(h('div', { class: 'sheet-head' }, h('h2', { text: 'Your Today page' }), h('button', { type: 'button', class: 'obs-btn solid', text: 'Done', onclick: () => d.close() })),
      group('Reading cards', CARDS.map(c => chip(c.name, isOn(c), v => { home.cards[c.id] = v; drawCards(); }))),
      group('News', TOPICS.map(([id, name]) => chip(name, topicOn(id), v => { home.topics[id] = v; drawNews(); note(); }))),
      group('Bubble Gauge', [chip('Show Bubble Gauge', home.bubble !== false, v => { home.bubble = v; H.drawBubble?.(); })]),
      group('Market numbers', [chip('Show the numbers', home.numbers.strip !== false, v => { home.numbers.strip = v; drawMarkets(); }), chip('Chart of the day', home.numbers.chart !== false, v => { home.numbers.chart = v; drawChart(); }), ...NUMBERS.map(([id, name]) => chip(name, numberOn(id), v => { home.numbers[id] = v; drawMarkets(); }))]),
      h('button', { type: 'button', class: 'plain', text: 'Back to the starting set', onclick: () => { home.cards = {}; home.topics = {}; home.numbers = {}; home.bubble = true; saveHome(); H.drawBubble?.(); drawNews(); drawMarkets(); drawChart(); drawCards(); choose(); } }));
    if (!d.open) d.showModal();
  }
  document.querySelectorAll('[data-choose]').forEach(b => b.addEventListener('click', choose));
  $('#choose').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  // ---------- The full story ----------
  // Most mornings the short version is enough. This is the magazine version, for whoever wants it.
  function longRead(s) {
    const parts = (s.long?.paragraphs || []).filter(p => p?.text); if (!parts.length) return null;
    const count = +s.long.words || parts.reduce((n, p) => n + p.text.split(/\s+/).length, 0);
    return { parts, sources: (s.long.sources || []).filter(x => x?.name || x?.link), minutes: Math.max(1, Math.round(count / 200)) };
  }
  function openLong(s, long) {
    const d = $('#reader'), back = () => h('button', { type: 'button', class: 'obs-btn', text: 'Back to the news', onclick: () => d.close() });
    const when = new Date((day?.dateISO || TODAY) + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'long' });
    d.setAttribute('aria-label', s.title);
    d.replaceChildren(h('div', { class: 'reader-bar' }, back(), h('span', { class: 'small', text: when + ' · ' + long.minutes + ' min read' })),
      h('article', { class: 'reader-page' }, h('span', { class: 'obs-kicker', text: topicName(s) }), h('h2', { text: s.title }), plate(s.art, true),
        h('div', { class: 'reader-text' }, long.parts.map(p => [p.heading ? h('h3', { text: p.heading }) : null, h('p', { text: p.text })]).flat()),
        h('footer', { class: 'reader-foot' }, long.sources.length ? h('h3', { text: 'Where it comes from' }) : null,
          long.sources.length ? h('ul', null, long.sources.map(x => h('li', null, /^https?:/.test(x.link || '') ? ext(x.link, x.name || x.link) : x.name))) : null,
          h('p', { class: 'fine', text: 'Written by AI from the reports listed here.' }), back())));
    d.showModal(); d.scrollTop = 0;
    // One step in the history, so the phone's back button closes the story instead of leaving Lull.
    if (self === top && !history.state?.reader) history.pushState({ reader: true }, '');
  }
  // The page behind never moves, so closing lands on the same spot.
  addEventListener('popstate', () => { if ($('#reader').open) $('#reader').close(); });

  // ---------- Loading ----------
  async function loadDay(id) {
    if (new URLSearchParams(location.search).get('sample') === 'lenses') {
      try {
        const file = await fetch('tests/samples/lenses/day.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null);
        if (file?.stories?.length) {
          day = { kind: 'daily', edition: 'sample-lenses', date: file.date, dateISO: file.dateISO, story: { title: file.title, summary: file.summary, reason: file.reason }, stories: file.stories, frameworks: file.frameworks, source: file.source, link: file.link, topic: file.topic, watch: file.watch || null, editions: [] };
          drawNews(); note(); return;
        }
      } catch {}
    }
    const cached = L?.cachedDay(id);
    if (!day && cached) { day = cached; drawNews(); }
    try { const fresh = await L.buildDay(id); if (fresh) day = fresh; } catch { if (cached) day = cached; }
    drawNews(); note();
  }
  H.openers.today = (detail, first) => {
    // Quotes and poems share a card and take turns by day, so a link to the poem opens the nearest one.
    asPoem = detail === 'poem'; if (asPoem) detail = 'quote';
    if (detail) visiting = detail;
    else if (first && forcedWonder >= 0 && !visiting) visiting = 'world';
    if (first) { drawCards(); drawMarkets(); drawChart(); loadDay((location.hash.match(/^#today\/([\w-]+)/) || [])[1]); }
    else if (detail) drawCards();
    if (detail) requestAnimationFrame(() => document.getElementById('card-' + detail)?.scrollIntoView({ block: 'center' }));
  };
  H.cards = CARDS; H.cardOn = isOn; H.dayNumber = dayNumber;
  H.newsToday = () => storiesOf(day && day.dateISO === TODAY ? day : null).map(s => ({ topic: topicName(s), title: s.title }));
})();
