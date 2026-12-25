import prices from './prices.json' with { type: 'json' };

export const FIRST = prices.first, LAST = prices.last;
const at = year => year - FIRST;
export const cpi = year => prices.cpi[at(year)];
export const wage = year => prices.wage[at(year)];
export const price = (id, year) => prices.items[id][at(year)] ?? null;
export const perDollar = (id, year) => { const p = price(id, year); return p ? 1 / p : 0; };
export const estimated = (id, year) => prices.estimated[id].includes(year);
export const change = year => year > FIRST ? cpi(year) / cpi(year - 1) - 1 : null;
export const worthNow = year => cpi(LAST) / cpi(year);

// one: the piece you see on the coin. mark: how the price is normally quoted.
export const ITEMS = [
  { id: 'bread', name: 'Bread', one: 'loaf', many: 'loaves', note: 'White bread, 1-pound loaf' },
  { id: 'eggs', name: 'Eggs', one: 'egg', many: 'eggs', note: 'Large eggs, priced by the dozen' },
  { id: 'milk', name: 'Milk', one: 'quart', many: 'quarts', note: 'Whole milk, 1-quart bottle' },
  { id: 'coffee', name: 'Coffee', one: 'pound', many: 'pounds', note: 'Ground coffee, 1-pound tin' },
  { id: 'sugar', name: 'Sugar', one: 'pound', many: 'pounds', note: 'White sugar, 1-pound box' },
  { id: 'flour', name: 'Flour', one: 'pound', many: 'pounds', note: 'White flour, 1-pound sack' },
  { id: 'potatoes', name: 'Potatoes', one: 'pound', many: 'pounds', note: 'White potatoes. Each one here stands for a pound' },
  { id: 'bacon', name: 'Bacon', one: 'pound', many: 'pounds', note: 'Sliced bacon, 1-pound pack' },
  { id: 'gas', name: 'Gasoline', one: 'gallon', many: 'gallons', note: 'Regular gasoline, 1-gallon can', missing: 'Our gasoline record starts in 1929' },
  { id: 'stamp', name: 'Stamps', one: 'stamp', many: 'stamps', note: 'Postage for a 1-ounce letter' },
];

// What stood behind a dollar. The ink of the whole scene follows the seal color of the paper money.
export const ERAS = [
  { from: 1913, id: 'gold', title: 'Backed by gold', text: 'A dollar was a fixed weight of gold: $20.67 bought an ounce. Gold certificates carried a gold seal.' },
  { from: 1933, id: 'silver', title: 'Backed by silver', text: 'Gold was called in, but a $1 silver certificate, with its blue seal, could still be traded for silver.' },
  { from: 1968, id: 'trust', title: 'Backed by trust', text: 'The green-seal note is a promise. It has value because people, shops and the tax office accept it.' },
];
export const eraOf = year => ERAS.findLast(e => e.from <= year);

export const money = v => v < 1 ? `${+(v * 100).toFixed(v < 0.1 ? 1 : 0)}¢` : `$${v.toFixed(2)}`;
export const amount = n => n >= 9.95 ? String(Math.round(n)) : n >= 0.995 ? String(+n.toFixed(1)) : String(+n.toFixed(2));
export const percent = v => `${Math.abs(v * 100).toFixed(1)}%`;
const c = (id, year, pieces = 1) => money(price(id, year) * pieces);
const up = (from, to) => `${Math.round(Math.abs(cpi(to) / cpi(from) - 1) * 100)}%`;

const BLS = ['BLS, a century of price change', 'https://www.bls.gov/opub/mlr/2014/article/one-hundred-years-of-price-change-the-consumer-price-index-and-the-american-inflation-experience.htm'];

// Figures in the text come from the same data as the scene, so the two cannot disagree.
export const EVENTS = [
  { year: 1913, prop: 'bank', item: 'bread', title: 'The Federal Reserve is born',
    text: `President Wilson signs the Federal Reserve Act on December 23. The national price record we use also begins this year, so this is our starting dollar.`,
    sources: [['Federal Reserve History', 'https://www.federalreservehistory.org/essays/federal-reserve-act-signed']] },
  { year: 1917, prop: 'helmet', item: 'flour', title: 'America enters the war',
    text: `Harvests are poor, the Allies need wheat, and Washington borrows heavily to pay for the war. Five pounds of flour goes from ${c('flour', 1916, 5)} to ${c('flour', 1917, 5)} in a year. By 1920, prices overall have doubled.`,
    sources: [['Minnesota Historical Society', 'https://www.mnhs.org/mnopedia/search/index/thing/minneapolis-flour-milling-industry-during-world-war-i'], BLS] },
  { year: 1921, prop: 'cubes', item: 'sugar', title: 'The postwar bubble bursts',
    text: `A deep recession follows the war boom, and prices drop ${percent(change(1921))} in one year. Sugar, scarce in 1920, is plentiful again: it falls from ${c('sugar', 1920)} a pound to ${c('sugar', 1921)}.`,
    sources: [BLS, ['Winton on sugar', 'https://www.winton.com/news/the-sweet-and-sour-history-of-sugar-prices']] },
  { year: 1929, prop: 'ticker', item: 'eggs', title: 'Wall Street crashes',
    text: `Stocks collapse in October as the Great Depression sets in. Prices fall ${up(1929, 1933)} by 1933. A dollar buys more, but far fewer people have one: by then about a quarter of workers are unemployed.`,
    sources: [['Federal Reserve History', 'https://www.federalreservehistory.org/essays/great-depression'], ['FDR Library', 'https://www.fdrlibrary.org/great-depression-facts']] },
  { year: 1933, prop: 'gold', item: 'eggs', title: 'Gold is called in',
    text: `Banks close in March. In April, Americans are ordered to hand in nearly all their gold for $20.67 an ounce. In January 1934 the price is reset to $35, so each dollar now stands for much less gold.`,
    sources: [['Executive Order 6102', 'https://www.presidency.ucsb.edu/documents/executive-order-6102-forbidding-the-hoarding-gold-coin-gold-bullion-and-gold-certificates'], ['Federal Reserve History', 'https://www.federalreservehistory.org/essays/gold-reserve-act']] },
  { year: 1942, prop: 'ration', item: 'sugar', title: 'Rationing and price ceilings',
    text: `Washington caps prices and hands out ration books: sugar in May, coffee in November. A dollar still buys plenty on paper. You also need the right stamp, and stock on the shelf.`,
    sources: [['National Park Service on sugar', 'https://www.nps.gov/articles/000/sugar-the-first-and-last-food-rationed-on-the-world-war-ii-home-front.htm'], ['on coffee', 'https://www.nps.gov/articles/000/coffee-rationing-on-the-world-war-ii-home-front.htm']] },
  { year: 1947, prop: 'cage', item: 'bacon', title: 'Prices leave the cage',
    text: `Wartime price controls are gone, and years of held-back demand chase goods that are still scarce. Prices jump ${percent(change(1947))}. Bacon has nearly doubled since the war ended, to ${c('bacon', 1947)} a pound.`,
    sources: [BLS] },
  { year: 1951, prop: 'helmet', item: 'eggs', title: 'The Korean War rush',
    text: `Shoppers remember the last war and stock up. Prices rise ${percent(change(1951))} before the rush fades and new price controls take hold.`,
    sources: [BLS] },
  { year: 1954, prop: 'frost', item: 'coffee', title: 'Frost in Brazil, sticker shock at home',
    text: `A July 1953 frost hits Brazil’s coffee lands, and buyers fear a shortage. A pound climbs to ${c('coffee', 1954)}, while prices overall barely move. Federal investigators later say supply and demand cannot explain it all. One price rising is not inflation.`,
    sources: [['Brazilian coffee library (UFV)', 'https://sbicafe.ufv.br/items/ea66949c-4a36-4e88-8dce-659a79707f02'], ['TIME, 1954', 'https://content.time.com/time/magazine/article/0,9171,936304,00.html']] },
  { year: 1965, prop: 'dime', item: 'bread', title: 'Silver leaves the coins',
    text: `The country is running short of silver. The Coinage Act of 1965 takes it out of dimes and quarters. Look at the edge of one today and you can see the copper core.`,
    sources: [['President Johnson’s signing remarks', 'https://www.presidency.ucsb.edu/documents/remarks-the-signing-the-coinage-act']] },
  { year: 1968, prop: 'silver', item: 'stamp', title: 'Last call for silver',
    text: `June 24 is the final day to trade a silver certificate for silver. From here on, the bill in your wallet is backed by trust.`,
    sources: [['US Mint', 'https://www.usmint.gov/learn/history/historical-documents/treasury-publishes-procedures-exchanging-silver-certificates-for-silver-bullion'], ['New York Fed', 'https://libertystreeteconomics.newyorkfed.org/2015/01/historical-echoes-the-demise-of-silver-certificates/']] },
  { year: 1971, prop: 'window', item: 'milk', title: 'Nixon closes the gold window',
    text: `Foreign governments could still swap dollars for gold, until August 15. The president also freezes wages and prices for 90 days. The dollar’s last working tie to gold is cut.`,
    sources: [['Federal Reserve History', 'https://www.federalreservehistory.org/essays/gold-convertibility-ends']] },
  { year: 1974, prop: 'barrel', item: 'gas', title: 'The oil embargo bites',
    text: `Arab oil producers cut off shipments to the US from October 1973 to March 1974. Gasoline goes from ${c('gas', 1973)} to ${c('gas', 1974)} a gallon, and prices overall rise ${percent(change(1974))}.`,
    sources: [['Federal Reserve History', 'https://www.federalreservehistory.org/essays/oil-shock-of-1973-74']] },
  { year: 1975, prop: 'cubes', item: 'sugar', title: 'Sugar’s wild ride',
    text: `A world shortage lifts sugar from ${c('sugar', 1973)} a pound in 1973 to ${c('sugar', 1975)}. Two years later it is back to ${c('sugar', 1977)}. Food prices can fall as quickly as they rise.`,
    sources: [['US Government Accountability Office', 'https://www.gao.gov/assets/id-75-80.pdf']] },
  { year: 1977, prop: 'frost', item: 'coffee', title: 'The black frost reaches your cup',
    text: `Brazil’s July 1975 frost damages more than half of its coffee plantings, and new trees take four to five years to crop. Coffee averages ${c('coffee', 1977)} a pound, up from ${c('coffee', 1975)} in 1975.`,
    sources: [['Christian Science Monitor', 'https://www.csmonitor.com/1981/0911/091151.html'], ['The Press, 1977', 'https://paperspast.natlib.govt.nz/newspapers/CHP19770526.2.87']] },
  { year: 1980, prop: 'weight', item: 'bread', title: 'The Fed fights back',
    text: `After a second oil shock, prices rise ${percent(change(1980))}. Fed chair Paul Volcker lets interest rates climb to around 20%. A deep recession follows, and by 1983 inflation is down to ${percent(change(1983))}.`,
    sources: [['Federal Reserve History on interest rates', 'https://www.federalreservehistory.org/essays/anti-inflation-measures'], ['on the recession', 'https://www.federalreservehistory.org/essays/recession-of-1981-82']] },
  { year: 1990, prop: 'barrel', item: 'gas', title: 'Iraq invades Kuwait',
    text: `The August invasion rattles oil markets. Gasoline averages ${c('gas', 1990)} a gallon for the year, up from ${c('gas', 1989)}, then slips back once the war is over.`,
    sources: [['Economic Report of the President 1991', 'https://fraser.stlouisfed.org/files/docs/publications/ERP/1991/ERP1991_Chapter3.pdf']] },
  { year: 2008, prop: 'house', item: 'gas', title: 'The housing crash',
    text: `Oil hits a record in July; by fall, banks are failing. Gasoline drops from ${c('gas', 2008)} to ${c('gas', 2009)} the next year, and 2009 is the first year since 1955 that prices overall fall.`,
    sources: [['Bureau of Labor Statistics', 'https://www.bls.gov/opub/mlr/2010/04/art2full.pdf'], ['FDIC', 'https://www.fdic.gov/about/history/deposit-insurance/2000-2009.html']] },
  { year: 2015, prop: 'hen', item: 'eggs', title: 'Bird flu empties the henhouse',
    text: `An outbreak costs farms more than 50 million chickens and turkeys. A dozen eggs averages ${c('eggs', 2015, 12)}, up from ${c('eggs', 2014, 12)}, then falls below ${money(1.7)} once flocks recover.`,
    sources: [['US Department of Agriculture', 'https://www.ers.usda.gov/amber-waves/2018/april/egg-price-impacts-of-the-2014-15-highly-pathogenic-avian-influenza-outbreak']] },
  { year: 2020, prop: 'virus', item: 'gas', title: 'The world stays home',
    text: `The pandemic empties the roads, and gasoline slides to ${c('gas', 2020)}. Groceries go the other way, as people eat at home.`,
    sources: [['Bureau of Labor Statistics', 'https://www.bls.gov/opub/ted/2021/consumer-price-index-2020-in-review.htm']] },
  { year: 2022, prop: 'crates', item: 'bread', title: 'Inflation comes back',
    text: `Tangled supply chains, pandemic spending and Russia’s invasion of Ukraine arrive together. Prices rise ${percent(change(2022))}, the fastest year since 1981.`,
    sources: [['Federal Reserve Board', 'https://www.federalreserve.gov/econres/feds/files/2025071pap.pdf']] },
  { year: 2025, prop: 'penny', item: 'eggs', title: 'Costly eggs, and the last penny',
    text: `Bird flu pushes eggs to a record $6.23 a dozen in March. On November 12 the Mint strikes its last penny for circulation. Each one had been costing 3.69¢ to make.`,
    sources: [['BLS egg prices', 'https://fred.stlouisfed.org/series/APU0000708111'], ['Newsweek on the penny', 'https://www.newsweek.com/us-penny-value-mint-printed-last-one-11036612']] },
  { year: 2026, prop: 'ship', item: 'gas', title: 'The Strait of Hormuz',
    text: `War with Iran halts most tanker traffic through the strait from late February. Gasoline averages ${c('gas', 2026)} a gallon through November, up from ${c('gas', 2025)} in 2025.`,
    sources: [['US Energy Information Administration', 'https://www.eia.gov/todayinenergy/detail.php?id=67424']] },
];
export const eventAt = year => EVENTS.find(e => e.year === year);
export const lastEvent = year => EVENTS.findLast(e => e.year <= year);
