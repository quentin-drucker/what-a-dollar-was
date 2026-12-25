// Where each piece sits in its pile, in the order the pile is built.
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - 0.5;

function layers(count, nx, nz, dx, dy, dz, { shrink = 0, cross = false, wobble = 0.05 } = {}) {
  const out = [];
  for (let l = 0; out.length < count; l++) {
    const w = Math.max(1, nx - l * shrink), d = Math.max(1, nz - l * shrink), turn = cross && l % 2;
    for (let z = d - 1; z >= 0; z--) for (let x = 0; x < w && out.length < count; x++) {
      const px = (x - (w - 1) / 2) * dx, pz = (z - (d - 1) / 2) * dz;
      out.push({ x: turn ? pz : px, y: l * dy, z: turn ? px : pz, turn: (turn ? Math.PI / 2 : 0) + rnd() * wobble });
    }
  }
  return out;
}
export const SLOTS = {
  bread: layers(18, 1, 3, 1, 0.5, 0.62, { cross: true, wobble: 0.1 }),
  eggs: layers(50, 5, 5, 0.38, 0.33, 0.38, { shrink: 1, wobble: 6 }),
  milk: layers(12, 4, 3, 0.56, 1.25, 0.56),
  coffee: layers(5, 2, 1, 0.92, 0.8, 0.9, { shrink: 0, wobble: 0.3 }),
  sugar: layers(20, 3, 2, 0.66, 0.68, 0.44, { wobble: 0.08 }),
  flour: layers(33, 3, 3, 0.66, 0.42, 0.62, { wobble: 0.2 }),
  potatoes: layers(70, 6, 5, 0.37, 0.27, 0.37, { shrink: 1, wobble: 6 }),
  bacon: layers(5, 1, 2, 1.2, 0.17, 0.95, { wobble: 0.14 }),
  gas: layers(6, 3, 2, 0.82, 1.1, 0.62, { wobble: 0.1 }),
  // A sheet of stamps, ten across, standing on an easel
  stamp: Array.from({ length: 50 }, (_, i) => ({ x: (i % 10 - 4.5) * 0.235, y: 0.24 + (4 - Math.floor(i / 10)) * 0.31, z: 0.35 - (4 - Math.floor(i / 10)) * 0.12, turn: 0, lean: -0.37 })),
};
