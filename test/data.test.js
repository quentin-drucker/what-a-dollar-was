import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST, LAST, ITEMS, EVENTS, ERAS, price, perDollar, cpi, worthNow, change, amount, money, eraOf } from '../src/data.js';
import { SLOTS } from '../src/slots.js';

const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);

test('every item has a price every year, except gasoline before 1929', () => {
  for (const { id } of ITEMS) for (const y of years)
    assert.equal(price(id, y) == null, id === 'gas' && y < 1929, `${id} ${y}`);
});
test('no price more than triples or falls by two thirds in a year (catches transcription slips)', () => {
  for (const { id } of ITEMS) for (const y of years.slice(1)) {
    const a = price(id, y - 1), b = price(id, y);
    if (a && b) assert.ok(b / a < 3 && b / a > 1 / 3, `${id} ${y}: ${a} to ${b}`);
  }
});
test('published figures come out right', () => {
  assert.equal(worthNow(1950).toFixed(2), '13.84');
  assert.equal((change(1980) * 100).toFixed(1), '13.5');
  assert.equal((change(2022) * 100).toFixed(1), '8.0');
  assert.equal(money(price('stamp', 2026)), '82¢');
  assert.equal(amount(perDollar('stamp', 1913)), '50');
  assert.equal(money(price('coffee', 1977)), '$3.47');
});
test('claims made in the event texts hold', () => {
  assert.ok(cpi(1920) / cpi(1913) > 2, 'doubled by 1920');
  assert.ok(price('bacon', 1947) / price('bacon', 1945) > 1.8, 'bacon nearly doubled');
  assert.ok(Math.abs(change(1954)) < 0.01, 'coffee rose while prices barely moved');
  assert.deepEqual(years.filter(y => y > 1954 && change(y) < 0), [1955, 2009]);
  assert.ok(years.filter(y => y > 1981 && y !== 2022).every(y => change(y) < change(2022)) && change(1981) > change(2022));
  assert.ok(price('eggs', 2016) * 12 < 1.7);
  assert.ok(price('sugar', 1921) < price('sugar', 1920) / 2, 'sugar fell hard in 1921');
  assert.ok(price('gas', 1991) < price('gas', 1990), 'gasoline slipped back after the Gulf War');
  assert.ok(price('bread', 2020) > price('bread', 2019) && price('bacon', 2020) < price('bacon', 2019) * 1.1);
});
test('events are in order, one per year, and point at real items', () => {
  EVENTS.forEach((e, i) => {
    assert.ok(!i || e.year > EVENTS[i - 1].year);
    assert.ok(ITEMS.some(x => x.id === e.item) && perDollar(e.item, e.year) > 0, String(e.year));
    assert.doesNotMatch(e.text, /NaN|undefined|null/);
    assert.ok(e.sources.length && e.sources.every(([name, url]) => name && new URL(url).protocol === 'https:'), `${e.year} needs sources`);
  });
  assert.equal(eraOf(1932), ERAS[0]); assert.equal(eraOf(1933), ERAS[1]); assert.equal(eraOf(2026), ERAS[2]);
});
test('the coin has room for the most any dollar ever bought', () => {
  for (const { id } of ITEMS) assert.ok(SLOTS[id].length >= Math.max(...years.map(y => perDollar(id, y))), id);
});
