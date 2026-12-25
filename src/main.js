import '@fontsource/diplomata';
import '@fontsource-variable/besley';
import './style.css';
import { FIRST, LAST, ITEMS, EVENTS, eraOf, lastEvent, eventAt, price, perDollar, estimated, wage, worthNow, change, percent, amount, money } from './data.js';
import { createStage } from './stage.js';
import { rosette } from './engrave.js';
import { ICONS, sealOf } from './icons.js';
import * as sound from './sound.js';

const $ = s => document.querySelector(s);
for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = ICONS[i.dataset.icon];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const INKS = { gold: ['#33280f', '#e0a516', '#ebe2b8'], silver: ['#142a45', '#5b98d2', '#d5e3ee'], trust: ['#12352a', '#47a06b', '#d3e4d5'] };
const HOME = { year: FIRST, item: 0 };
const state = { year: LAST, item: 0 };

await Promise.all(['40px Diplomata', '600 40px "Besley Variable"'].map(f => document.fonts.load(f))).catch(() => {});

let stage;
try {
  stage = createStage($('#stage'), ITEMS, { onSelect: choose, onDrop: sound.drop, still: () => calm.matches });
} catch (error) { // the figures still work without 3D
  console.error(error);
  stage = { select() {}, amounts() {}, prop() {}, inkTo() {}, each() {}, foot: () => ({ x: 0, y: 0, near: -1 }), front: 0 };
  hint('This browser could not start 3D graphics, so the piles are missing. The prices and history still work.', 0);
}

// Labels on the coin
const labels = ITEMS.map((item, i) => {
  const b = document.createElement('button');
  b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = item.name;
  b.onclick = () => { stage.select(i); choose(i); };
  b.onfocus = () => { if (b.matches(':focus-visible')) stage.select(i); };
  $('#labels').append(b);
  return b;
});
stage.each(() => {
  const placed = [];
  // Front to back. The caption below names the front good; the centerpiece hides the one right behind it.
  labels.map((b, i) => ({ b, i, ...stage.foot(i) })).sort((p, q) => q.near - p.near).forEach(({ b, i, x, y, near, width }) => {
    const w = b.offsetWidth, h = b.offsetHeight, off = x < -20 || x > width + 20;
    let show = i === state.item || off ? 0 : Math.max(0, Math.min(1, (near + 0.97) * 8));
    x = Math.max(w / 2 + 2, Math.min(width - w / 2 - 2, x));
    if (show) { // where two labels would touch, the one behind moves up
      for (const p of placed) if (Math.abs(p.x - x) < (p.w + w) / 2 + 4) y = Math.min(y, p.y - h - 4);
      if (y < h / 2) show = 0; else placed.push({ x, y, w }); // no room on the smallest screens
    }
    b.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    b.style.opacity = show; b.style.visibility = show ? 'visible' : 'hidden';
  });
});

// The chart follows the chosen good
const chart = $('#chart'), time = $('#time'), SPAN = LAST - FIRST;
Object.assign(time, { min: FIRST, max: LAST });
const pos = year => (year - FIRST) / SPAN * 100;
$('#ticks').innerHTML = EVENTS.map(e => `<i data-year="${e.year}" style="left:${pos(e.year)}%"></i>`).join('')
  + [1913, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2026].map(y => `<span style="left:${pos(y)}%"${(y % 20 && y !== 1913 && y !== 2026) || y === 1920 ? ' class="minor"' : y === 1940 || y === 1980 || y === 2000 ? ' class="mid"' : ''}>${y}</span>`).join('');
const cite = e => e.sources.map(([name, url]) => `<a href="${url}">${name}</a>`).join(', ');
let peak = 1;
function placePin() {
  const { year } = state, n = perDollar(ITEMS[state.item].id, year), track = $('#track');
  track.style.setProperty('--at', pos(year) / 100); track.style.setProperty('--level', n ? 1 - n / peak * 0.96 : 1);
  $('#past rect').setAttribute('width', year - FIRST);
  $('#pin .tag').textContent = year;
  const w = track.clientWidth, half = $('#pin .tag').offsetWidth / 2 + 6, x = Math.max(half - 6, Math.min(w - half + 6, pos(year) / 100 * w));
  for (const s of $('#ticks').querySelectorAll('span')) s.classList.toggle('under', Math.abs(s.offsetLeft + s.offsetWidth * (s === s.parentNode.querySelector('span') ? 0.5 : s === s.parentNode.lastElementChild ? -0.5 : 0) - x) < half + s.offsetWidth / 2);
}
new ResizeObserver(() => peak && $('#past') && placePin()).observe($('#track'));
function drawChart() {
  const { id, name, many } = ITEMS[state.item], pts = [];
  let max = 0;
  for (let y = FIRST; y <= LAST; y++) { const n = perDollar(id, y); if (n) pts.push([y - FIRST, n]); max = Math.max(max, n); }
  const xy = pts.map(([x, n]) => `${x} ${(100 - n / max * 96).toFixed(2)}`).join('L');
  chart.setAttribute('viewBox', `0 0 ${SPAN} 100`);
  const area = `M${pts[0][0]} 100L${xy}L${SPAN} 100Z`; // the years already travelled are inked in; the rest wait in outline
  chart.innerHTML = `<clipPath id="past"><rect y="-10" height="120"/></clipPath><path class="area" d="${area}"/><path class="curve" d="M${xy}"/><g clip-path="url(#past)"><path class="area" d="${area}"/><path class="curve" d="M${xy}"/></g>`;
  peak = max;
  $('#axis').textContent = `${name} per dollar. Peak: ${amount(max)} ${many}`;
}

function show({ quiet = false, snap = false } = {}) {
  const { year } = state, item = ITEMS[state.item], era = eraOf(year), told = lastEvent(year), now = eventAt(year);
  const field = $('#year'); if (document.activeElement !== field || !quiet) field.value = year;
  time.value = year; placePin();
  time.setAttribute('aria-valuetext', `${year}${now ? `, ${now.title}` : ''}`);
  $('#worth').innerHTML = year === LAST ? 'This is today’s dollar.' : `One dollar then had the buying power of <b>$${worthNow(year).toFixed(2)}</b> in ${LAST}.`;
  const c = change(year);
  $('#rate').textContent = c == null ? 'Our price record begins here.' : Math.abs(c) < 0.0005 ? 'Prices held steady that year.' : `Prices ${c > 0 ? 'rose' : 'fell'} ${percent(c)} ${year === LAST ? 'from 2025, through November' : 'that year'}.`;

  if (document.body.dataset.era !== era.id) {
    if (document.body.dataset.era) sound.coin();
    document.body.dataset.era = era.id;
    const [ink, seal, paper] = INKS[era.id];
    for (const [k, v] of Object.entries({ ink, seal, paper })) document.documentElement.style.setProperty(`--${k}`, v);
    $('meta[name=theme-color]').content = paper;
    $('#era i').innerHTML = sealOf(era.id); $('#era h2').textContent = era.title; $('#era p').textContent = era.text;
    stage.inkTo(ink, seal); drawPlate();
  }
  if ($('#story').dataset.year !== String(told.year)) {
    $('#story').dataset.year = told.year;
    $('#story h2').textContent = told.title; $('#story .text').textContent = told.text;
    $('#cited').innerHTML = `Source${told.sources.length > 1 ? 's' : ''}: ${cite(told)}`;
  }
  const ago = year - told.year;
  $('#story .when').textContent = ago ? `${told.year}, ${ago} year${ago > 1 ? 's' : ''} earlier` : String(year);
  $('#event').classList.toggle('now', !ago);
  stage.prop(ago <= 1 ? told.prop : null);
  $('#before').disabled = !EVENTS.some(e => e.year < year); $('#after').disabled = !EVENTS.some(e => e.year > year);
  for (const t of $('#ticks').querySelectorAll('i')) { t.classList.toggle('on', +t.dataset.year === year); t.classList.toggle('done', +t.dataset.year < year); }

  const list = ITEMS.map(x => perDollar(x.id, year)), n = list[state.item], p = price(item.id, year);
  stage.amounts(list, snap);
  labels.forEach((b, i) => { b.lastChild.textContent = list[i] ? `${amount(list[i])} ${+amount(list[i]) === 1 || list[i] < 1 ? ITEMS[i].one : ITEMS[i].many}` : 'no record'; });
  if (!n) { $('#bought').innerHTML = `<b>${item.name}</b>`; $('#cost').textContent = `${item.missing}.`; return; }
  const star = estimated(item.id, year) ? '*' : '', part = n < 0.995;
  $('#bought').innerHTML = `$1 ${year === LAST ? 'buys' : 'bought'} <b>${amount(n)}${star}</b> ${part ? `of a ${item.one}` : +amount(n) === 1 ? item.one : item.many}<span> of ${item.name.toLowerCase()}</span>`;
  if (['bread', 'eggs', 'stamp'].includes(item.id)) $('#bought span').remove();
  const w = wage(year), dozen = item.id === 'eggs' ? 12 : 1, mins = w ? p * dozen / w * 60 : null;
  $('#cost').textContent = `${item.note}: ${money(p * dozen)}${star}. ${w ? `That ${year === LAST ? 'takes' : 'took'} ${mins < 1.5 ? `${Math.round(mins * 60)} seconds` : `${Math.round(mins)} minutes`} to earn at the $${w.toFixed(2)} minimum wage.` : 'There was no federal minimum wage yet.'}`;
}
function choose(i) {
  if (i === state.item) return;
  state.item = i; sound.wake(); sound.settle(); drawChart(); show();
}
let landing;
function go(year, { quiet = true, follow = false } = {}) {
  year = Math.max(FIRST, Math.min(LAST, Math.round(year)));
  if (year === state.year) return;
  state.year = year; sound.tick();
  const e = eventAt(year);
  clearTimeout(landing); if (e) landing = setTimeout(sound.press, 90); // the press falls where you stop, not on every event you pass
  if (e) { if (follow) { const i = ITEMS.findIndex(x => x.id === e.item); stage.select(i, true); state.item = i; drawChart(); } }
  show({ quiet });
}

// Travel: play, glide, and everything that interrupts them
let ride = 0;
function halt() { cancelAnimationFrame(ride); ride = 0; $('#play').classList.remove('playing'); $('#play span').textContent = 'Play'; }
function glide(to, done) {
  halt();
  if (calm.matches) { go(to); done?.(); return; }
  const from = state.year, t0 = performance.now(), length = Math.min(2600, 500 + Math.abs(to - from) * 22);
  const frame = t => {
    const k = Math.max(0, Math.min(1, (t - t0) / length)), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    go(from + (to - from) * e);
    if (k < 1) ride = requestAnimationFrame(frame); else { ride = 0; done?.(); }
  };
  ride = requestAnimationFrame(frame);
}
function toEvent(e) {
  sound.wake(); settle();
  const i = ITEMS.findIndex(x => x.id === e.item);
  stage.select(i, true); state.item = i; drawChart(); show();
  glide(e.year);
}
function play() {
  if ($('#play').classList.contains('playing')) return halt();
  halt(); settle(); sound.wake();
  if (state.year === LAST) go(FIRST, { follow: true });
  $('#play').classList.add('playing'); $('#play span').textContent = 'Pause';
  let next = performance.now() + 700;
  const frame = t => {
    if (t >= next) {
      if (state.year >= LAST) return halt();
      go(state.year + 1, { follow: true });
      next = t + (eventAt(state.year) ? 6500 : 420); // time to read
    }
    ride = requestAnimationFrame(frame);
  };
  ride = requestAnimationFrame(frame);
}
function step(by) { halt(); settle(); sound.wake(); go(state.year + by); }

let hintTimer;
function hint(text, ms = 9000) { clearTimeout(hintTimer); $('#hint').textContent = text; $('#hint').classList.toggle('on', !!text); if (text && ms) hintTimer = setTimeout(() => $('#hint').classList.remove('on'), ms); }
const settle = () => $('#hint').classList.remove('on');

$('#play').onclick = play;
time.oninput = () => { halt(); settle(); sound.wake(); go(+time.value); };
$('#before').onclick = () => toEvent(EVENTS.findLast(e => e.year < state.year));
$('#after').onclick = () => toEvent(EVENTS.find(e => e.year > state.year));
const turn = by => { const i = (state.item + by + ITEMS.length) % ITEMS.length; stage.select(i, true); choose(i); };
$('#left').onclick = () => turn(-1); $('#right').onclick = () => turn(1);
let rolled = 0;
$('#stage').addEventListener('wheel', e => {
  if (document.documentElement.scrollHeight > innerHeight + 1) return; // small screens scroll the page instead
  e.preventDefault(); rolled += e.deltaMode ? e.deltaY * 30 : e.deltaY;
  const n = Math.trunc(rolled / 50); if (n) { rolled -= n * 50; step(Math.max(-3, Math.min(3, n))); }
}, { passive: false });
$('#stage').addEventListener('pointerdown', () => { sound.wake(); settle(); });
const field = $('#year');
field.onfocus = () => { halt(); field.select(); };
field.onchange = () => { const y = parseInt(field.value, 10); if (y >= FIRST && y <= LAST) { sound.wake(); settle(); glide(y); } else { hint(`Prices here run from ${FIRST} to ${LAST}.`, 4000); field.value = state.year; } };
field.onkeydown = e => { if (e.key === 'Enter') field.blur(); };
addEventListener('keydown', e => {
  if ($('#book').open || e.ctrlKey || e.metaKey || e.altKey || e.target === field || e.target === time) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
});

function mute(on) { sound.setSound(on); $('#sound > span').textContent = on ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', on); try { localStorage.setItem('dollar-sound', on ? '1' : '0'); } catch { /* private mode */ } }
$('#sound').onclick = () => { sound.wake(); mute($('#sound').getAttribute('aria-pressed') !== 'true'); };
try { if (localStorage.getItem('dollar-sound') === '0') mute(false); } catch { /* private mode */ }

let undo = null, undoTimer;
$('#reset').onclick = () => {
  const b = $('#reset > span'), to = undo ?? HOME;
  clearTimeout(undoTimer);
  undo = undo ? null : { ...state }; b.textContent = undo ? 'Undo reset' : 'Reset';
  if (undo) undoTimer = setTimeout(() => { undo = null; b.textContent = 'Reset'; }, 8000);
  stage.select(to.item, true); state.item = to.item; drawChart(); show(); glide(to.year);
};

$('#sources').onclick = () => {
  halt();
  const table = $('#book table');
  if (!table.rows.length) {
    const quoted = { eggs: ['Eggs, dozen', 12], milk: ['Milk, quart', 1], sugar: ['Sugar, lb', 1], flour: ['Flour, lb', 1], bread: ['Bread, lb', 1], coffee: ['Coffee, lb', 1], potatoes: ['Potatoes, lb', 1], bacon: ['Bacon, lb', 1], gas: ['Gasoline, gal', 1], stamp: ['Stamp', 1] };
    let html = `<thead><tr><th scope="col">Year</th>${ITEMS.map(x => `<th scope="col">${quoted[x.id][0]}</th>`).join('')}<th scope="col">$1 in ${LAST}</th></tr></thead><tbody>`;
    for (let y = LAST; y >= FIRST; y--) html += `<tr><th scope="row">${y}</th>${ITEMS.map(x => { const p = price(x.id, y); return `<td>${p ? money(p * quoted[x.id][1]) + (estimated(x.id, y) ? '*' : '') : 'none'}</td>`; }).join('')}<td>$${worthNow(y).toFixed(2)}</td></tr>`;
    table.innerHTML = html + '</tbody>';
    $('#history').innerHTML = EVENTS.map(e => `<li><b>${e.year}, ${e.title}.</b> ${cite(e)}</li>`).join('');
  }
  $('#book').showModal();
};
$('#book').onclick = e => { if (e.target === $('#book')) $('#book').close(); };

// Guilloche behind the coin, in the seal color of the time
function drawPlate() {
  const c = $('#plate'), r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  c.width = w * r; c.height = h * r; g.scale(r, r);
  g.strokeStyle = INKS[eraOf(state.year).id][1]; g.lineWidth = 0.8; g.globalAlpha = 0.38;
  const size = Math.max(w * 0.56, h * 0.72);
  rosette(g, w / 2, h * 0.5, size, { waves: 24, lines: 26, inner: 0.52, depth: 0.09 });
}
let again; addEventListener('resize', () => { clearTimeout(again); again = setTimeout(drawPlate, 120); });

drawChart(); show({ snap: true });
if (import.meta.env.DEV) window.dollar = { state, go, stage, halt };
// Open on today's dollar, then run the years backward until the pile is whole
if (calm.matches) go(FIRST);
else { let begun = false; const begin = () => { if (!begun) { begun = true; if (state.year === LAST && !ride) glide(FIRST); } }; setTimeout(begin, 1100); }
hint('Drag the coin to turn it. Drag the timeline, or type a year, to travel.');
