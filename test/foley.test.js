import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMES, render } from '../src/foley.js';
import { ITEMS } from '../src/data.js';

const rate = 44100;
test('every good has a sound, and every sound is clean, audible and short', () => {
  for (const { id } of ITEMS) assert.ok(NAMES.includes(id), id);
  for (const name of NAMES) for (const take of [0, 4]) {
    const s = render(name, take, rate), peak = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    assert.ok(s.every(Number.isFinite), name);
    assert.ok(peak > 0.04 && peak < 1, `${name} peak ${peak}`);
    assert.ok(Math.abs(s.at(-1)) < 0.001, `${name} ends without a click`);
  }
});
test('takes differ, so a pile never sounds like one sample repeated', () => {
  for (const name of NAMES) assert.notDeepEqual(render(name, 0, rate), render(name, 1, rate));
});
