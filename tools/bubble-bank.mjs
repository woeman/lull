// The fixed parts of Bubble Gauge: the five gauges and the rule behind each colour, the economists,
// the past booms and the plain-words list. Written and checked by hand. Gemini never changes these.

const share = (a, b) => (b ? a / b : NaN);

// Two questions to a gauge. "puffed": is it stretched? "leak": is air coming out?
// Neither is Steady (green), one is Watch (amber), both are Warning (red).
export const GAUGES = [
  {
    id: 'spending', name: 'Spending', about: 'What the four biggest tech companies spend on building',
    word: { term: 'Capex', means: 'Short for capital expenditure: money spent on things that last, such as buildings, chips and power gear.' },
    puffed: { q: 'Is it puffed up?', rule: 'Yes when the four spend more on building than the cash their businesses make after running costs.', yes: v => share(v.spent, v.cash) > 1, derived: v => [share(v.spent, v.cash).toFixed(2), (v.spent - v.cash).toFixed(1)] },
    leak: { q: 'Is air coming out?', rule: 'Yes when two or more of the four cut their plans, or one cuts by a tenth or more.', yes: v => v.cuts >= 2 || v.biggestCutPct >= 10 }
  },
  {
    id: 'chips', name: 'Chips', about: 'What Nvidia, the main maker of AI chips, is selling',
    word: { term: 'Guidance', means: 'A company\'s own forecast of what it will sell next. A forecast below the last result is an early sign of trouble.' },
    puffed: { q: 'Is it puffed up?', rule: 'Yes when a few very large buyers make up more than a third of Nvidia\'s sales.', yes: v => v.share > 100 / 3 },
    leak: { q: 'Is air coming out?', rule: 'Yes when Nvidia expects to sell less next quarter than it did last quarter.', yes: v => v.next < v.last }
  },
  {
    id: 'funding', name: 'Funding', about: 'The money investors put into AI companies',
    word: { term: 'Valuation', means: 'What investors agree a whole company is worth when they buy a slice of it. It is a price people accept, not money in the bank.' },
    puffed: { q: 'Is it puffed up?', rule: 'Yes when AI takes more than half of all the money going into young companies.', yes: v => share(v.ai, v.total) > 0.5, derived: v => [Math.round(share(v.ai, v.total) * 100)] },
    leak: { q: 'Is air coming out?', rule: 'Yes when a leading AI lab has to cut the size or price of its latest fundraising.', yes: v => v.cut >= 1 }
  },
  {
    id: 'loans', name: 'Loans', about: 'The borrowing behind AI data centres',
    word: { term: 'Credit spread', means: 'The extra interest a borrower pays on top of what the US government pays. When it widens, lenders are more worried about being paid back.' },
    puffed: { q: 'Is it puffed up?', rule: 'Yes when Oracle, the big builder that leans most on borrowing, spends more than the cash its business makes.', yes: v => v.leftOver < 0 },
    leak: { q: 'Is air coming out?', rule: 'Yes when the extra interest Oracle pays has risen by half or more in about six months.', yes: v => share(v.now, v.before) >= 1.5, derived: v => [share(v.now, v.before).toFixed(1)] }
  },
  {
    id: 'sales', name: 'Sales', about: 'What the AI labs earn, set against what is being spent',
    word: { term: 'Run rate', means: 'The latest month\'s sales times twelve. It shows the pace, not a year that has really happened.' },
    puffed: { q: 'Is it puffed up?', rule: 'Yes when the two biggest AI labs sell less than a quarter of what the big four spend on building.', yes: v => share(v.pace, v.spend) < 0.25, derived: v => [Math.round(share(v.pace, v.spend) * 100)] },
    leak: { q: 'Is air coming out?', rule: 'Yes when the two labs\' combined sales grow by less than a tenth in about three months.', yes: v => share(v.now, v.before) < 1.1, derived: v => [Math.round((share(v.now, v.before) - 1) * 100)] }
  }
];

export const COLOURS = { green: 'Steady', amber: 'Watch', red: 'Warning', none: 'No reading' };

// Where things stand, from how many gauges are puffed up and how many are losing air.
export const STAGES = {
  calm: { name: 'Calm', line: 'Little sign of a bubble.', means: 'Few gauges are puffed up and few are losing air.' },
  frenzy: { name: 'Frenzy', line: 'Stretched, and still being pumped up.', means: 'Three or more gauges are puffed up, and no more than one is losing air.' },
  wobble: { name: 'Wobble', line: 'Stretched, and some air is getting out.', means: 'Three or more gauges are puffed up, and two or three are losing air.' },
  shakeout: { name: 'Shakeout', line: 'The air is coming out of most of it.', means: 'Four or more gauges are losing air.' },
  settling: { name: 'Settling', line: 'Slowing down without much stretch left.', means: 'No more than two gauges are puffed up, and two or three are losing air.' }
};
export const TRACK = ['calm', 'frenzy', 'wobble', 'shakeout', 'settling'];

export function stageFor(puffed, leaking) {
  if (leaking >= 4) return 'shakeout';
  if (puffed >= 3) return leaking >= 2 ? 'wobble' : 'frenzy';
  return leaking >= 2 ? 'settling' : 'calm';
}

// Economists. "says" is the idea in plain words, a different side of it each time. "fits" are gauges, or "end" for the takeaway.
export const ECONOMISTS = [
  { id: 'malthus', name: 'Thomas Malthus', years: '1766 to 1834', fits: ['chips', 'spending'], link: 'https://en.wikipedia.org/wiki/General_glut', says: ['Thomas Malthus warned of a glut: more goods made than people will buy at a price that pays.', 'Thomas Malthus argued that making more does not guarantee buyers, so whole industries can overbuild.'] },
  { id: 'keynes', name: 'John Maynard Keynes', years: '1883 to 1946', fits: ['funding', 'spending'], link: 'https://www.chicagobooth.edu/review/keyness-beauty-contest', says: ['John Maynard Keynes likened markets to a beauty contest where you win by guessing who the other judges will pick.', 'John Maynard Keynes said investors often guess what others will pay next, instead of what a thing will earn.'] },
  { id: 'minsky', name: 'Hyman Minsky', years: '1919 to 1996', fits: ['loans', 'spending'], link: 'https://levyweb.bard.edu/wp-content/uploads/2024/02/wp74.pdf', says: ['Hyman Minsky sorted borrowers into three: those who can repay in full, those who can only cover the interest, and those who must borrow more or sell something to cover either.', 'Hyman Minsky argued that long good times tempt people to borrow more, and that this is what makes good times end.'] },
  { id: 'shiller', name: 'Robert Shiller', years: 'born 1946', fits: ['funding', 'sales'], link: 'https://www.nobelprize.org/prizes/economic-sciences/2013/shiller/lecture/', says: ['Robert Shiller describes a bubble as excitement that spreads from person to person, with rising prices as the news that spreads it.', 'Robert Shiller studies the stories people tell about why this time is different, and how those stories move prices.'] },
  { id: 'kindleberger', name: 'Charles Kindleberger', years: '1910 to 2003', fits: ['loans', 'funding'], link: 'https://www.progress.org/wiki/kindleberger-manias-panics-crashes/', says: ['Charles Kindleberger traced past manias from a real invention, to easy credit, to euphoria, to distress.', 'Charles Kindleberger found that easy loans feed almost every mania he studied.'] },
  { id: 'perez', name: 'Carlota Perez', years: 'born 1939', fits: ['end'], link: 'https://www.irishtimes.com/business/2025/08/23/brace-for-a-crash-before-the-golden-age-of-ai', says: ['Carlota Perez says a new technology goes through a rush of overbuilding first, and the years when most people gain from it come after.', 'Carlota Perez notes that past rushes, railways among them, left behind things that people went on using.'] },
  { id: 'schumpeter', name: 'Joseph Schumpeter', years: '1883 to 1950', fits: ['sales', 'chips', 'end'], link: 'https://www.econlib.org/library/Enc/CreativeDestruction.html', says: ['Joseph Schumpeter called it creative destruction: new industries grow by knocking over old ones, and some of the newcomers fall too.', 'Joseph Schumpeter saw failures as part of how an economy renews itself, not proof that the invention was worthless.'] },
  { id: 'fama', name: 'Eugene Fama', years: 'born 1939', fits: ['end'], link: 'https://shleifer.scholars.harvard.edu/publications/bubbles-fama', says: ['Eugene Fama doubts that anyone can reliably spot a bubble before it ends, so treat every gauge like this one with care.', 'Eugene Fama argues that calling something a bubble is easy afterwards and unreliable beforehand.'] }
];

// Past booms, each with its own source.
export const PAST = [
  { id: 'dotcom', say: 'The Nasdaq share index peaked on 10 March 2000, fell 78% by late 2002 and did not pass its old record until April 2015.', link: 'https://fortune.com/2015/04/23/nasdaq-supasses-internet-bubble-peak-to-set-new-record/', name: 'Fortune' },
  { id: 'microsoft', say: 'Microsoft stayed in business and kept growing after 2000, yet its shares took until October 2016 to pass their December 1999 record.', link: 'https://www.geekwire.com/2016/microsoft-closes-week-time-stock-high-59-96-eclipsing-previous-1999-record-signaling-new-era/', name: 'GeekWire' },
  { id: 'railways', say: 'In 1846 Britain approved 9,500 miles of new railway. About a third was never built, but the rest became a large part of the network used today.', link: 'https://en.wikipedia.org/wiki/Railway_mania', name: 'Wikipedia' }
];

// Seven ways into a gauge. Each day the five gauges take five different ones, and a gauge waits a week for the same one again.
export const ANGLES = [
  { id: 'number', ask: 'Turn the main figure into something easy to picture, such as dollars out for every dollar in.' },
  { id: 'today', ask: 'Start from today\'s linked story or price and say what it does and does not tell us. With nothing linked, start from the newest dated reading.' },
  { id: 'both', ask: 'Give the worried reading in one sentence and the calm reading in the next.' },
  { id: 'how', ask: 'Explain how this part works to someone who has never thought about it, then where it stands.' },
  { id: 'who', ask: 'Say who would lose first if this went wrong, and who would not.' },
  { id: 'next', ask: 'Say what would turn this gauge better or worse, using its two rules.' },
  { id: 'past', ask: 'Compare it with the past boom you are given, and say one way it is different.' }
];

// Words that get a plain explanation wherever they turn up. The app underlines the first one it meets; a tap explains it.
export const TERMS = [
  { term: 'FRED', match: '\\bFRED\\b', means: 'A free website of economic figures run by the Federal Reserve Bank of St. Louis, a branch of America\'s central bank. Anyone can look things up on it.' },
  { term: 'Chicago Fed\'s credit index', match: 'Chicago Fed\'s credit index', means: 'A weekly score for how easy it is to borrow in the US. Zero is the long-run average. Above zero means loans are harder to get than usual.' },
  { term: 'Credit spread', match: 'credit spreads?', means: 'The extra interest a borrower pays on top of what the US government pays. Wider means lenders are more worried.' },
  { term: 'Points', match: '(?<=\\d )points?', means: 'Percentage points. If a loan goes from 5% to 6%, that is up one point.' },
  { term: 'Capex', match: 'capex|capital expenditure', means: 'Money spent on things that last, such as buildings, chips and power gear.' },
  { term: 'Data centres', match: 'data ?cent(?:re|er)s?', means: 'Warehouses full of computers. AI runs in them, and they use a great deal of power.' },
  { term: 'Round', match: 'latest round|funding rounds?|fundraising', means: 'One go at raising money, when a company sells new shares to investors.' },
  { term: 'Listing', match: 'listed on the share market|listing|share sale', means: 'When a company first sells its shares to the public. Also called a float or an IPO.' },
  { term: 'Pace', match: 'sell at a pace|combined pace|current pace|run rate', means: 'The latest month\'s sales times twelve. It shows the speed now, not a full year.' },
  { term: 'Glut', match: 'gluts?', means: 'Too much of something for sale, so the price tends to fall.' },
  { term: 'Government debt', match: 'US government debt|government bonds?', means: 'Loans to the US government. They are treated as about the safest there are, so other loans are compared with them.' },
  { term: 'US 10-year yield', match: '10-year yield', means: 'The interest the US government pays to borrow for ten years. Many other interest rates move with it.' },
  { term: 'Quarter', match: '(?:September|last|next|this) quarter|quarter to', means: 'Three months. Large companies report their results every quarter.' },
  { term: 'Bonds', match: 'bondholders?|bonds?', means: 'Loans that can be bought and sold. Whoever holds the bond is owed the money.' }
];
