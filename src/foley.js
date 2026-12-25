// The sounds of a counting house, modeled as samples: struck bodies (a few damped, inharmonic modes), paper and powder
// (shaped noise), and the small second and third contacts that make a set-down object sound real. No audio files.
const TAU = Math.PI * 2;
function random(seed) { let a = seed * 0x9e3779b1 | 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Noise through a two-pole band: from..to Hz sweep, width in octaves-ish (q), rise and decay in seconds.
function brush(out, rate, r, { at = 0, level, from, to = from, q = 0.8, rise = 0.002, decay, grain = 0 }) {
  let low = 0, band = 0, gate = 1, soft = 0; const start = Math.floor(at * rate), n = Math.min(out.length - start, Math.floor((rise + decay * 7) * rate));
  for (let i = 0; i < n; i++) {
    const t = i / rate, f = from + (to - from) * Math.min(1, t / (rise + decay * 2)), k = 2 * Math.sin(Math.PI * Math.min(f, rate / 7) / rate);
    if (grain && i % Math.floor(rate / grain) === 0) gate = 0.25 + 0.75 * r() ** 2; // fibers and crumbs, not smooth hiss
    const env = (t < rise ? t / rise : Math.exp(-(t - rise) / decay)) * gate;
    low += k * band; band += k * ((r() * 2 - 1) - low - band / q);
    soft += Math.min(1, TAU * f * 1.6 / rate) * (band - soft); // air and distance dull the top
    out[start + i] += soft * env * level * 1.6;
  }
}
// A struck body: modes are [Hz, level, decay]. A soft contact (blunt, seconds) takes the edge off the high ones.
function strike(out, rate, r, { at = 0, level, modes, blunt = 0.001 }) {
  const start = Math.floor(at * rate);
  for (const [hz, amp, decay] of modes) {
    const f = hz * (0.985 + 0.03 * r()), a = amp * level * Math.exp(-((f * blunt) ** 2)) * (0.75 + 0.5 * r()), phase = r() * TAU, n = Math.min(out.length - start, Math.floor(decay * 7 * rate));
    for (let i = 0; i < n; i++) { const t = i / rate; out[start + i] += a * Math.sin(TAU * f * t + phase) * Math.exp(-t / decay) * Math.min(1, t / 0.0015); }
  }
}
const WOOD = [[118, 1, 0.045], [207, 0.7, 0.032], [342, 0.4, 0.02], [561, 0.2, 0.012]]; // the counter under everything
const TIN = [[286, 0.8, 0.05], [463, 0.7, 0.045], [797, 0.5, 0.035], [1240, 0.32, 0.028], [1985, 0.16, 0.02]];
const GLASS = [[1130, 0.35, 0.05], [2270, 0.4, 0.06], [3790, 0.22, 0.04], [5480, 0.1, 0.025]];
// A 38 mm silver dollar rings in close pairs that beat against each other.
const COIN = [[3080, 0.5, 0.34], [3104, 0.42, 0.3], [5210, 0.3, 0.2], [5262, 0.24, 0.18], [7430, 0.12, 0.1]];

const RECIPES = {
  // One banknote passing the thumb. At speed this becomes the riffle of a counted stack.
  bill: [0.16, (o, s, r) => { brush(o, s, r, { level: 0.5, from: 1100, to: 2500, q: 0.7, rise: 0.007, decay: 0.012, grain: 1500 }); brush(o, s, r, { at: 0.012, level: 0.3, from: 520, q: 0.8, decay: 0.014 }); }],
  // The press comes down on paper: weight, felt, then the sheet lifting.
  press: [0.75, (o, s, r) => {
    strike(o, s, r, { level: 0.4, modes: [[74, 0.8, 0.08], [121, 0.9, 0.06], [188, 0.8, 0.045], [317, 0.5, 0.03]], blunt: 0.0012 }); brush(o, s, r, { level: 1.9, from: 420, q: 0.6, rise: 0.003, decay: 0.03 });
    strike(o, s, r, { at: 0.014, level: 0.26, modes: TIN, blunt: 0.0006 }); brush(o, s, r, { at: 0.2, level: 0.34, from: 1100, to: 2700, q: 0.6, rise: 0.07, decay: 0.05, grain: 900 }); }],
  // A silver dollar set down on the counter: three contacts, closer each time.
  coin: [1.5, (o, s, r) => { [[0, 1], [0.115, 0.5], [0.178, 0.26], [0.212, 0.14]].forEach(([at, k]) => { strike(o, s, r, { at, level: 0.13 * k, modes: COIN, blunt: 0.00009 }); strike(o, s, r, { at, level: 0.34 * k, modes: WOOD, blunt: 0.001 }); }); }],
  // The heavy coin settling into place after a turn.
  settle: [0.3, (o, s, r) => { strike(o, s, r, { level: 0.42, modes: WOOD, blunt: 0.0016 }); brush(o, s, r, { level: 0.35, from: 420, q: 0.7, decay: 0.018 }); }],
  bread: [0.25, (o, s, r) => { brush(o, s, r, { level: 0.8, from: 210, q: 0.7, rise: 0.006, decay: 0.032 }); brush(o, s, r, { level: 0.14, from: 2300, q: 0.7, rise: 0.004, decay: 0.022, grain: 700 }); }],
  eggs: [0.14, (o, s, r) => { strike(o, s, r, { level: 0.2, modes: [[690, 0.8, 0.008], [1420, 0.6, 0.006], [2550, 0.3, 0.004]] , blunt: 0.0002 }); brush(o, s, r, { level: 0.3, from: 1900, q: 0.9, decay: 0.005 }); strike(o, s, r, { at: 0.004, level: 0.12, modes: WOOD, blunt: 0.001 }); }],
  milk: [0.4, (o, s, r) => { strike(o, s, r, { level: 0.3, modes: GLASS, blunt: 0.00012 }); strike(o, s, r, { level: 0.2, modes: WOOD, blunt: 0.001 }); }],
  coffee: [0.35, (o, s, r) => { strike(o, s, r, { level: 0.24, modes: TIN, blunt: 0.0004 }); brush(o, s, r, { at: 0.008, level: 0.24, from: 2000, q: 0.6, rise: 0.008, decay: 0.03, grain: 500 }); }],
  gas: [0.5, (o, s, r) => { strike(o, s, r, { level: 0.36, modes: TIN.map(([f, a, d]) => [f * 0.56, a, d * 1.7]), blunt: 0.0007 }); brush(o, s, r, { at: 0.03, level: 0.4, from: 300, to: 480, q: 2.2, rise: 0.03, decay: 0.06 }); }],
  sugar: [0.3, (o, s, r) => { brush(o, s, r, { level: 0.55, from: 330, q: 0.7, decay: 0.022 }); brush(o, s, r, { at: 0.006, level: 0.2, from: 2400, q: 0.6, rise: 0.006, decay: 0.035, grain: 1900 }); }],
  flour: [0.35, (o, s, r) => { brush(o, s, r, { level: 1, from: 150, q: 0.7, rise: 0.007, decay: 0.045 }); brush(o, s, r, { at: 0.015, level: 0.16, from: 1000, q: 0.5, rise: 0.025, decay: 0.045 }); }],
  potatoes: [0.25, (o, s, r) => { strike(o, s, r, { level: 0.34, modes: WOOD.map(([f, a, d]) => [f * 1.25, a, d * 0.8]), blunt: 0.0015 }); brush(o, s, r, { level: 0.35, from: 480, q: 0.8, decay: 0.012 }); }],
  bacon: [0.2, (o, s, r) => { brush(o, s, r, { level: 0.55, from: 620, to: 380, q: 0.7, rise: 0.002, decay: 0.02 }); brush(o, s, r, { at: 0.012, level: 0.16, from: 2600, q: 0.6, rise: 0.006, decay: 0.02, grain: 1100 }); }],
  stamp: [0.12, (o, s, r) => { brush(o, s, r, { level: 0.3, from: 1900, q: 0.8, rise: 0.002, decay: 0.009, grain: 1600 }); strike(o, s, r, { level: 0.1, modes: WOOD, blunt: 0.0012 }); }],
};
export const NAMES = Object.keys(RECIPES);
export function render(name, take, rate) {
  const [seconds, make] = RECIPES[name], out = new Float32Array(Math.ceil(seconds * rate)), fade = Math.floor(0.01 * rate);
  make(out, rate, random(take * 97 + NAMES.indexOf(name) * 1009 + 1));
  // Level by the loudest 30 ms, so paper and iron can be mixed by one set of gains.
  const win = Math.floor(0.03 * rate); let sum = 0, loud = 0, peak = 0;
  for (let i = 0; i < out.length; i++) { sum += out[i] ** 2 - (i >= win ? out[i - win] ** 2 : 0); loud = Math.max(loud, sum); peak = Math.max(peak, Math.abs(out[i])); }
  const gain = Math.min(0.16 / Math.sqrt(loud / win), 0.85 / peak);
  for (let i = 0; i < out.length; i++) out[i] *= gain;
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
// A small wood-paneled room: early reflections, then a short dark tail.
export function room(rate, side) {
  const r = random(31 + side), out = new Float32Array(Math.floor(0.42 * rate)); let low = 0;
  for (let i = 0; i < out.length; i++) { const t = i / rate; low += (0.42 * Math.exp(-t * 5) + 0.05) * ((r() * 2 - 1) - low); out[i] = t < 0.006 ? 0 : low * Math.exp(-t / 0.075) * 0.5; }
  for (const [t, k] of [[0.008, 0.5], [0.013, 0.36], [0.021, 0.28], [0.031, 0.18]]) out[Math.floor((t + side * 0.0017) * rate)] += k;
  return out;
}
