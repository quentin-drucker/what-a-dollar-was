// The ten goods. Each returns { geometry, materials } for one piece, sitting on y = 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { engraving, print, rosette } from './engrave.js';

const INK = '#1d2f2a', FACE = 'Diplomata', TEXT = 'Besley Variable';
const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
const box = (w, h, d, x = 0, y = h / 2, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

function range(geo, axis) {
  geo.computeBoundingBox();
  return [axis, geo.boundingBox.min[axis], geo.boundingBox.max[axis]];
}
function label(bg, word, { size = 74, w = 512, h = 512, trim = '#b23a2a', sub = 'ONE POUND' } = {}) {
  return print(w, h, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = trim; g.fillRect(0, 0, w, h * 0.09); g.fillRect(0, h * 0.91, w, h * 0.09);
    g.strokeStyle = trim; g.lineWidth = 1.6; rosette(g, w / 2, h / 2, h * 0.36, { lines: 9, inner: 0.7, depth: 0.1 });
    g.fillStyle = bg; g.fillRect(w * 0.04, h * 0.36, w * 0.92, h * 0.3);
    g.fillStyle = INK; g.font = `${size}px ${FACE}`; g.fillText(word, w / 2, h * 0.485, w * 0.88);
    g.font = `600 ${h * 0.07}px ${TEXT}`; g.fillText(sub, w / 2, h * 0.61);
  });
}
// Pushes a box's faces outward so it reads as a filled sack
function plump(geo, amount) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, p = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(), half = new THREE.Vector3();
  geo.boundingBox.getCenter(c); geo.boundingBox.getSize(half).multiplyScalar(0.5);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(c).divide(half);
    const x = v.x, y = v.y, z = v.z, bulge = a => 1 - a * a * 0.5;
    v.set(x * (1 - amount + amount * bulge(y) * bulge(z) * 1.4), y * (1 - amount + amount * bulge(x) * bulge(z) * 1.4), z * (1 - amount + amount * bulge(x) * bulge(y) * 1.4));
    p.setXYZ(i, ...v.multiply(half).add(c).toArray());
  }
  geo.computeVertexNormals();
  return geo.translate(0, -Math.min(0, min.y), 0);
}

const MAKERS = {
  bread() {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.quadraticCurveTo(0.25, 0.02, 0.24, 0.24);
    s.bezierCurveTo(0.36, 0.3, 0.3, 0.5, 0, 0.5); s.bezierCurveTo(-0.3, 0.5, -0.36, 0.3, -0.24, 0.24); s.quadraticCurveTo(-0.25, 0.02, -0.22, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 14 })
      .translate(0, 0.03, -0.62).rotateY(Math.PI / 2).scale(1, 0.94, 1);
    const cut = range(g, 'x');
    return { geometry: g, materials: [engraving({ color: '#e9bd80', cut, crumb: '#fff3dc' }), engraving({ color: '#dda55f', cut, crumb: '#fff3dc' })] };
  },
  eggs() {
    const pts = Array.from({ length: 19 }, (_, i) => {
      const a = i / 18 * Math.PI, y = -Math.cos(a);
      return [Math.sin(a) * 0.175 * (1 - y * 0.13), 0.215 + y * 0.215];
    });
    const g = lathe(pts, 24);
    return { geometry: g, materials: engraving({ color: '#f6dcc0', cut: range(g, 'y'), crumb: '#ffc94d' }) };
  },
  milk() {
    const g = lathe([[0, 0], [0.22, 0], [0.245, 0.03], [0.245, 0.62], [0.225, 0.74], [0.15, 0.92], [0.13, 1.02], [0.135, 1.06], [0.165, 1.08], [0.165, 1.15], [0.15, 1.17], [0, 1.18]], 30);
    const map = print(512, 256, (c, w, h) => {
      c.fillStyle = '#fffef8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c0392f'; c.fillRect(0, 0, w, h * 0.31); // canvas top = bottle top: the cap
      c.fillStyle = '#fffef8'; c.fillRect(0, h * 0.31, w, h);
      c.fillStyle = '#c0392f'; c.font = `54px ${FACE}`; c.textAlign = 'center';
      for (const x of [0.25, 0.75]) c.fillText('MILK', w * x, h * 0.772, w * 0.3);
    });
    return { geometry: g, materials: engraving({ map, cut: range(g, 'y'), crumb: '#ffffff' }) };
  },
  coffee() {
    const g = lathe([[0, 0], [0.4, 0], [0.42, 0.02], [0.42, 0.05], [0.4, 0.06], [0.4, 0.7], [0.42, 0.71], [0.42, 0.75], [0.4, 0.77], [0.39, 0.74], [0, 0.74]], 40);
    // Even out v so the label covers the wall of the tin
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * 2, Math.hypot(p.getX(i), p.getZ(i)) < 0.392 ? 0.96 : p.getY(i) / 0.77);
    const map = label('#e8483a', 'COFFEE', { w: 1024, size: 120, trim: '#f7d36a' });
    map.wrapS = THREE.RepeatWrapping;
    return { geometry: g, materials: engraving({ map, cut: range(g, 'y'), crumb: '#7a4a2b' }) };
  },
  sugar() {
    const g = box(0.6, 0.66, 0.36), cut = range(g, 'y');
    const side = engraving({ color: '#8fbfe0', flat: true, cut }), front = engraving({ map: label('#cfe6f5', 'SUGAR', { size: 92, trim: '#2c6fa8' }), flat: true, cut });
    return { geometry: g, materials: [side, side, side, side, front, front] };
  },
  flour() {
    const g = plump(new THREE.BoxGeometry(0.62, 0.4, 0.56, 8, 6, 8).translate(0, 0.2, 0), 0.3), cut = range(g, 'y');
    const plain = engraving({ color: '#efe3c4', cut }), front = engraving({ map: label('#efe3c4', 'FLOUR', { h: 360, size: 92, trim: '#3f6f56' }), cut });
    return { geometry: g, materials: [plain, plain, plain, plain, front, front] };
  },
  potatoes() {
    const g = new THREE.SphereGeometry(0.2, 20, 14), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 14 + 1) * Math.cos(v.z * 11) + 0.06 * Math.sin(v.y * 17 + v.x * 9)).multiply(new THREE.Vector3(1.18, 0.82, 0.92));
      p.setXYZ(i, v.x, v.y + 0.17, v.z);
    }
    g.computeVertexNormals();
    return { geometry: g, materials: engraving({ color: '#cfa36a', cut: range(g, 'x'), crumb: '#fdf0bd' }) };
  },
  bacon() {
    const g = box(1.3, 0.16, 0.86), cut = range(g, 'x');
    const map = print(1024, 640, (c, w, h) => {
      c.fillStyle = '#fbe9da'; c.fillRect(0, 0, w, h);
      for (let row = 0; row < 7; row++) for (const [dy, t, col] of [[0, 30, '#c9483d'], [38, 16, '#d9695a'], [62, 9, '#b83c35']]) {
        c.beginPath(); c.strokeStyle = col; c.lineWidth = t;
        for (let x = -20; x <= w + 20; x += 20) c.lineTo(x, row * h / 7 + dy + 18 + Math.sin(x / 74 + row * 1.7) * 8);
        c.stroke();
      }
      c.fillStyle = '#fffdf4'; c.fillRect(w * 0.31, 0, w * 0.38, h);
      c.fillStyle = '#b23a2a'; c.fillRect(w * 0.31, 0, 12, h); c.fillRect(w * 0.69 - 12, 0, 12, h);
      c.fillStyle = INK; c.font = `88px ${FACE}`; c.fillText('BACON', w / 2, h * 0.46, w * 0.32); c.font = `600 42px ${TEXT}`; c.fillText('ONE POUND', w / 2, h * 0.62);
    });
    const side = engraving({ color: '#e58d7d', flat: true, cut, crumb: '#d9695a' });
    return { geometry: g, materials: [side, side, engraving({ map, flat: true, cut, crumb: '#d9695a' }), side, side, side] };
  },
  gas() {
    const blank = geo => { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.02, 0.5); return geo.toNonIndexed(); };
    const body = box(0.66, 0.78, 0.36), u = body.attributes.uv;
    for (let i = 0; i < u.count; i++) if (i < 16) u.setXY(i, 0.02, 0.5);
    const g = mergeGeometries([
      body.toNonIndexed(), blank(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 18).translate(-0.2, 0.84, 0)), blank(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 18).translate(-0.2, 0.93, 0)),
      blank(new THREE.TorusGeometry(0.14, 0.032, 8, 18, Math.PI).translate(0.12, 0.77, 0)),
    ]);
    const map = print(512, 600, (c, w, h) => {
      c.fillStyle = '#d9402f'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(w / 2, h * 0.5, w * 0.37, 0, 7); c.fill();
      c.strokeStyle = '#1f5b8a'; c.lineWidth = 12; c.stroke();
      c.fillStyle = INK; c.font = `98px ${FACE}`; c.fillText('GAS', w / 2, h * 0.48, w * 0.62); c.font = `600 38px ${TEXT}`; c.fillText('1 GALLON', w / 2, h * 0.61);
    });
    return { geometry: g, materials: engraving({ map, flat: true, cut: range(g, 'y'), crumb: '#ffe9b8' }) };
  },
  stamp() {
    const g = box(0.225, 0.3, 0.015), cut = range(g, 'x');
    const map = print(384, 512, (c, w, h) => {
      c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#a93a4c'; c.fillRect(36, 36, w - 72, h - 72);
      c.strokeStyle = '#fff1e6'; c.lineWidth = 3; rosette(c, w / 2, h * 0.44, w * 0.33, { waves: 9, lines: 10, inner: 0.5 });
      c.fillStyle = '#fff6ea'; c.font = `62px ${FACE}`; c.fillText('1 OZ', w / 2, h * 0.44, w * 0.42);
      c.font = `700 44px ${TEXT}`; c.fillText('LETTER', w / 2, h * 0.83);
      c.fillStyle = '#7f8f86';
      for (let x = 12; x < w; x += 24) for (const y of [2, h - 2]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
      for (let y = 12; y < h; y += 24) for (const x of [2, w - 2]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    });
    const side = engraving({ color: '#fffdf2', flat: true, cut });
    return { geometry: g, materials: [side, side, side, side, engraving({ map, flat: true, cut }), side] };
  },
};
export const makeGood = id => MAKERS[id]();

export function easel() { // an album page: fifty places, however many stamps
  const map = print(1300, 860, (c, w, h) => {
    c.fillStyle = '#f3ecd6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 3; c.setLineDash([3, 9]); c.lineCap = 'round';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) c.strokeRect(w / 2 + (x - 4.5) * 117.5 - 53, 42 + y * 163, 106, 144);
  });
  const side = engraving({ color: '#a8875a', flat: true }), page = engraving({ map, flat: true });
  const g = box(2.6, 1.72, 0.05).rotateX(-0.37).translate(0, 0.06, 0.38);
  const m = new THREE.Mesh(g, [side, side, side, side, page, side]);
  return m;
}
