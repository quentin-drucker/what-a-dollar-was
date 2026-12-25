// Coin and counter sounds, made from sine partials and noise. No audio files.
let ctx, out, noise, on = true, last = 0;
export function wake() {
  if (ctx) return void (ctx.state === 'suspended' && ctx.resume());
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = on ? 0.5 : 0;
  const soft = ctx.createDynamicsCompressor(); soft.threshold.value = -16; out.connect(soft).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function setSound(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.03); }
function tone(f, level, decay, delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0002, t + decay);
  o.connect(g).connect(out); o.start(t); o.stop(t + decay + 0.02);
}
function hiss(f, q, level, decay) {
  const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0002, t + decay);
  s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.1, decay);
}
const ready = () => ctx?.state === 'running' && on;
export const tick = () => { if (ready()) { hiss(5200, 5, 0.13, 0.025); tone(3100, 0.012, 0.03); } }; // one reed of the coin's edge
export const chime = () => { if (ready()) for (const [f, l, d] of [[1244, 0.07, 1.5], [2489 * 1.19, 0.035, 1.1], [4470, 0.016, 0.7]]) tone(f, l, d); }; // a silver dollar set ringing
const BODY = { bread: [190, 900], eggs: [900, 3800], milk: [1650, 4200], coffee: [620, 2600], sugar: [240, 1900], flour: [130, 700], potatoes: [210, 800], bacon: [170, 1100], gas: [410, 1700], stamp: [1200, 5200] };
export function drop(id, height) {
  if (!ready() || ctx.currentTime - last < 0.035) return;
  last = ctx.currentTime;
  const [f, n] = BODY[id], k = 0.94 + height * 0.3 + Math.random() * 0.08, glass = id === 'milk' || id === 'coffee' || id === 'gas';
  tone(f * k, glass ? 0.05 : 0.09, glass ? 0.22 : 0.07); hiss(n * k, 1.4, 0.09, 0.05);
}
