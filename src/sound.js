import { render, room } from './foley.js';
let ctx, out, on = true; const LEVEL = 0.6, takes = {}, last = {}, TAKES = 5;
export function wake() {
  if (ctx) return void (ctx.state === 'suspended' && ctx.resume());
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = on ? LEVEL : 0;
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 6;
  const space = ctx.createConvolver(), wet = ctx.createGain(), tail = ctx.createBuffer(2, ctx.sampleRate * 0.42, ctx.sampleRate);
  for (const side of [0, 1]) tail.copyToChannel(room(ctx.sampleRate, side), side);
  space.normalize = false; space.buffer = tail; wet.gain.value = 0.3;
  out.connect(limit); out.connect(space).connect(wet).connect(limit); 
  const ceiling = ctx.createWaveShaper(); ceiling.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(i / 512 - 1) * 0.9); // rounds off a burst instead of clipping it
  limit.connect(ceiling).connect(ctx.destination);
}
export function setSound(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LEVEL : 0, ctx.currentTime, 0.03); }
// Every hit is a different take at a slightly different speed, so nothing repeats like a machine.
function hit(name, level, { gap = 0.03, pan = 0, speed = 1 } = {}) {
  const now = ctx?.currentTime;
  if (!on || ctx?.state !== 'running' || now - (last[name] ?? -1) < gap) return;
  last[name] = now;
  const take = Math.floor(Math.random() * TAKES), key = name + take;
  if (!takes[key]) { const data = render(name, take, ctx.sampleRate); takes[key] = ctx.createBuffer(1, data.length, ctx.sampleRate); takes[key].copyToChannel(data, 0); }
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = takes[key]; s.playbackRate.value = speed * (0.94 + Math.random() * 0.12); g.gain.value = level * (0.8 + Math.random() * 0.3); p.pan.value = pan;
  s.connect(g).connect(p).connect(out); s.start();
}
export const tick = () => hit('bill', 0.34, { gap: 0.034 });
export const press = () => hit('press', 1, { gap: 0.25 });
export const coin = () => hit('coin', 0.6, { gap: 0.4 });
export const settle = () => hit('settle', 0.55, { gap: 0.12 });
let landed = -1;
export function drop(id, height, pan) { // a tumbling pile, not a drum roll
  if (!ctx || ctx.currentTime - landed < 0.045) return;
  landed = ctx.currentTime; hit(id, 0.5 - height * 0.15, { pan, speed: 1 + height * 0.08 });
}
