// Turns the raw source files into src/prices.json. Run: npm run data
import { readFileSync, writeFileSync } from 'node:fs';
const raw = name => readFileSync(new URL(`./raw/${name}.csv`, import.meta.url), 'utf8')
  .split(/\r?\n/).filter(l => l && l[0] !== '#').slice(1).map(l => l.split(','));
const FIRST = 1913, LAST = 2026, years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);

// Mean of the months BLS published. Three months is the least we call an average.
function yearly(id) {
  const months = {};
  for (const [d, v] of raw(id)) if (v && v !== '.') (months[d.slice(0, 4)] ??= []).push(+v);
  return Object.fromEntries(Object.entries(months).filter(([, v]) => v.length > 2).map(([y, v]) => [y, v.reduce((a, b) => a + b) / v.length]));
}
// The value in force on December 31 (or on the last day we have).
function yearEnd(rows) {
  return Object.fromEntries(years.map(y => [y, +(rows.filter(([d]) => d.slice(0, 4) <= y).at(-1)?.[1] ?? NaN)]));
}
const foods = raw('foods-1913-1978');
const old = (column, pieces) => Object.fromEntries(foods.map(r => [r[0], +r[column] / 100 / pieces]));
const since = (table, from, pieces = 1) => Object.fromEntries(Object.entries(table).filter(([y]) => y >= from).map(([y, v]) => [y, v / pieces]));

// Dollars per piece, where a piece is the thing you see on the coin.
const items = {
  bread: { ...old(2, 1), ...yearly('APU0000702111') },
  eggs: { ...old(4, 12), ...since(yearly('APU0000708111'), 1980, 12) },
  milk: { ...old(5, 2), ...since(yearly('APU0000709111'), 1980, 2), ...since(yearly('APU0000709112'), 1996, 4) },
  coffee: { ...old(7, 1), ...yearly('APU0000717311') },
  sugar: { ...old(8, 5), ...yearly('APU0000715211') },
  flour: { ...old(1, 5), ...yearly('APU0000701111') },
  potatoes: { ...old(6, 10), ...since(yearly('APU0000712111'), 1980), ...since(yearly('APU0000712112'), 1986) },
  bacon: { ...old(3, 1), ...yearly('APU0000704111') },
  gas: { ...Object.fromEntries(raw('gasoline-1929-1975').map(([y, v]) => [y, +v])), ...yearly('APU000074714') },
  stamp: Object.fromEntries(Object.entries(yearEnd(raw('stamps'))).map(([y, v]) => [y, v / 100])),
};
const sig = v => v == null || Number.isNaN(v) ? null : +v.toPrecision(5);
const out = { first: FIRST, last: LAST, cpi: years.map(y => sig(yearly('CPIAUCNS')[y])), wage: years.map(y => sig(yearEnd(raw('FEDMINNFRWG'))[y])), items: {}, estimated: {} };
for (const [id, table] of Object.entries(items)) {
  const row = years.map(y => sig(table[y]));
  out.estimated[id] = [];
  // A gap of one or two years is filled on a straight line in log price, and marked as an estimate.
  for (let i = 1; i < row.length - 1; i++) {
    if (row[i] != null || row[i - 1] == null) continue;
    const gap = row.slice(i, i + 3).findIndex(v => v != null);
    if (gap < 1) continue;
    row[i] = sig(row[i - 1] * (row[i + gap] / row[i - 1]) ** (1 / (gap + 1)));
    out.estimated[id].push(years[i]);
  }
  out.items[id] = row;
}
writeFileSync(new URL('../src/prices.json', import.meta.url), JSON.stringify(out));
for (const [id, row] of Object.entries(out.items)) {
  const n = row.map(v => v ? 1 / v : 0), at = y => n[y - FIRST].toFixed(2);
  console.log(id.padEnd(9), 'missing', years.filter((_, i) => row[i] == null).join(' ').slice(0, 30) || 'none', '| est', out.estimated[id].join(), '| max', Math.max(...n).toFixed(1), years[n.indexOf(Math.max(...n))], '|', [1913, 1950, 1977, 2026].map(at).join('  '));
}
