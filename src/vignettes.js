// The engraved centerpiece for each kind of event. All stand on y = 0, about 2 units tall.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { engraving, print, rosette } from './engrave.js';

const V2 = p => new THREE.Vector2(...p), INK = '#1d2f2a';
const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
const join = list => mergeGeometries(list.map(g => { const n = g.index ? g.toNonIndexed() : g; return n; }));
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const rod = (r, h, x = 0, y = 0, z = 0, r2 = r, n = 14) => new THREE.CylinderGeometry(r2, r, h, n).translate(x, y + h / 2, z);
const turned = (pts, n = 40) => new THREE.LatheGeometry(pts.map(V2), n);
const group = (...list) => { const g = new THREE.Group(); g.add(...list); return g; };
const flat = (color, more) => engraving({ color, flat: true, ...more });
const round = color => engraving({ color });

function coin(text, color, edge) {
  const map = print(512, 512, (c, w) => {
    c.fillStyle = color; c.fillRect(0, 0, w, w); c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.arc(w / 2, w / 2, w * 0.45, 0, 7); c.stroke(); rosette(c, w / 2, w / 2, w * 0.41, { waves: 16, lines: 8, inner: 0.78, depth: 0.07 });
    c.fillStyle = INK; c.font = '150px Diplomata'; c.fillText(text, w / 2, w * 0.52, w * 0.56);
  });
  const g = new THREE.CylinderGeometry(1, 1, 0.16, 72);
  return mesh(g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2), [engraving({ color: edge }), flat('#fff', { map }), flat('#fff', { map })]);
}
const bars = color => {
  const s = new THREE.Shape([[-0.3, 0], [0.3, 0], [0.21, 0.3], [-0.21, 0.3]].map(V2));
  const bar = (x, y) => new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(x, y, -0.6);
  const g = mesh(join([bar(-0.66, 0), bar(0, 0), bar(0.66, 0), bar(-0.33, 0.35), bar(0.33, 0.35), bar(0, 0.7)]), flat(color));
  g.rotation.y = 0.5; g.scale.setScalar(1.25);
  return group(g);
};
const barrel = () => {
  const pts = [[0, 0], [0.7, 0]];
  for (const y of [0.02, 0.62, 1.22, 1.84]) pts.push([0.7, y], [0.76, y + 0.03], [0.76, y + 0.07], [0.7, y + 0.1]);
  return group(mesh(turned([...pts, [0.68, 1.9], [0, 1.9]]), round('#33695f')), mesh(rod(0.11, 0.06, 0.35, 1.9), round('#e0b24a')));
};
const helmet = () => group(mesh(turned([[1.12, 0.32], [1.15, 0.36], [0.82, 0.52], [0.76, 0.86], [0.55, 1.16], [0.28, 1.29], [0, 1.32]]), round('#a9a873')), mesh(rod(0.5, 0.42, 0, 0, 0, 0.42, 30), flat('#a87546')));
const frost = () => {
  const parts = [];
  for (let i = 0; i < 6; i++) {
    const arm = [box(0.1, 1.05, 0.1)];
    for (const [y, l] of [[0.45, 0.42], [0.72, 0.3]]) for (const s of [-1, 1]) arm.push(box(0.08, l, 0.08).rotateZ(s * 0.95).translate(0, y, 0));
    for (const a of arm) parts.push(a.rotateZ(i * Math.PI / 3).translate(0, 1.2, 0));
  }
  return group(mesh(join(parts), flat('#cfe9f3')));
};

const MAKERS = {
  barrel, helmet, frost,
  gold: () => bars('#f0c04a'), silver: () => bars('#d5dfe4'),
  bank() {
    const p = [box(2.6, 0.12, 1.5), box(2.4, 0.12, 1.35, 0, 0.12), box(2.2, 0.16, 1.2, 0, 1.44), box(1.5, 1.2, 0.6, 0, 0.24, -0.15)];
    const cols = []; for (let i = 0; i < 6; i++) cols.push(rod(0.1, 1.2, -0.92 + i * 0.368, 0.24, 0.42, 0.085));
    const roof = new THREE.ExtrudeGeometry(new THREE.Shape([[-1.2, 0], [1.2, 0], [0, 0.5]].map(V2)), { depth: 1.25, bevelEnabled: false }).translate(0, 1.6, -0.62);
    return group(mesh(join([...p, roof]), flat('#e4e2cf')), mesh(join(cols), round('#f1efdf')));
  },
  ticker() {
    const strip = new THREE.BufferGeometry(), pos = [], uv = [], n = 60;
    for (let i = 0; i <= n; i++) { const t = i / n, x = 0.35 + t * 1.1, y = 1.0 - t * 1.0 + Math.sin(t * 9) * 0.1 * (1 - t), z = 0.25 + Math.sin(t * 6) * 0.22; pos.push(x, y, z - 0.12, x, y, z + 0.12); uv.push(t * 3, 0, t * 3, 1); }
    const idx = []; for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    strip.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); strip.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); strip.setIndex(idx); strip.computeVertexNormals();
    const map = print(1024, 96, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.font = '700 58px Besley Variable'; c.fillText('SELL  SELL  SELL  SELL', w / 2, h / 2, w * 0.96); });
    map.wrapS = THREE.RepeatWrapping;
    const paper = flat('#fff', { map }); paper.side = THREE.DoubleSide;
    const glass = []; for (let i = 0; i < 10; i++) glass.push(new THREE.TorusGeometry(0.72, 0.014, 6, 40, Math.PI).rotateY(i * Math.PI / 10).translate(0, 1.15, 0));
    return group(mesh(turned([[0, 0], [0.92, 0], [0.92, 0.12], [0.78, 0.2], [0.78, 0.36], [0, 0.38]]), round('#8a5a35')),
      mesh(join([rod(0.3, 0.7, 0, 0.38), rod(0.5, 0.08, 0, 1.08), rod(0.34, 0.16, 0, 1.16), new THREE.TorusGeometry(0.72, 0.03, 8, 50).rotateX(Math.PI / 2).translate(0, 0.42, 0)]), round('#e0b24a')), mesh(join(glass), round('#dfeeee')), mesh(strip, paper));
  },
  cubes() {
    const c = []; for (const [n, y] of [[3, 0], [2, 1], [1, 2]]) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) c.push(box(0.56, 0.56, 0.56, 0, 0, 0).rotateY((x * 7 + z * 3 + y) % 5 * 0.06 - 0.1).translate((x - (n - 1) / 2) * 0.64, y * 0.57, (z - (n - 1) / 2) * 0.64));
    const m = mesh(join(c), flat('#ffffff')); m.rotation.y = 0.6; return group(m);
  },
  ration() {
    const map = print(700, 900, (c, w, h) => {
      c.fillStyle = '#e9dcae'; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(24, 24, w - 48, h - 48);
      c.fillStyle = INK; c.font = '64px Diplomata'; c.fillText('WAR', w / 2, 100); c.fillText('RATION BOOK', w / 2, 178, w * 0.82);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { c.lineWidth = 3; c.setLineDash([7, 6]); c.strokeRect(52 + x * 120, 250 + y * 98, 116, 94); c.setLineDash([]); c.fillStyle = (x + y) % 2 ? '#a93a4c' : '#2c6fa8'; c.font = '700 44px Besley Variable'; c.fillText(String(y * 5 + x + 1), 110 + x * 120, 300 + y * 98); }
    });
    const side = flat('#d8c78e'), b = mesh(box(1.5, 1.95, 0.12), [side, side, side, side, flat('#fff', { map }), side]);
    b.rotation.set(-0.16, 0.22, 0); return group(b);
  },
  cage() {
    const p = [rod(0.86, 0.1, 0, 0, 0, 0.86, 40), new THREE.TorusGeometry(0.8, 0.03, 8, 40).rotateX(Math.PI / 2).translate(0, 1.15, 0), new THREE.TorusGeometry(0.12, 0.03, 8, 20).translate(0, 2.05, 0)];
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; if (i > 2 && i < 7) continue; p.push(rod(0.022, 1.1, Math.cos(a) * 0.8, 0.08, Math.sin(a) * 0.8, 0.022, 6)); }
    for (let i = 0; i < 9; i++) p.push(new THREE.TorusGeometry(0.8, 0.02, 6, 24, Math.PI).rotateY(i * Math.PI / 9).translate(0, 1.15, 0));
    const map = print(420, 260, (c, w, h) => { c.fillStyle = '#fff3cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b23a2a'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = INK; c.font = '120px Diplomata'; c.fillText('$', w / 2, h * 0.54); });
    const tag = mesh(box(0.62, 0.38, 0.04), flat('#fff', { map })); tag.position.set(0.55, 1.05, 1.05); tag.rotation.set(0, 0.2, 0.35);
    return group(mesh(join(p), round('#d9a93f')), tag);
  },
  dime() { const a = coin('10¢', '#dfe6e8', '#c4713d'); a.position.y = 1; a.rotation.y = 0.75; a.scale.z = 1.8; return group(a); },
  penny() { const a = coin('1¢', '#d98a52', '#b9683a'); a.position.y = 1; a.rotation.y = 0.35; return group(a); },
  window() {
    const s = new THREE.Shape(); s.moveTo(-0.95, 0); s.lineTo(-0.95, 1.3); s.absarc(0, 1.3, 0.95, Math.PI, 0, true); s.lineTo(0.95, 0);
    const h = new THREE.Path(); h.moveTo(-0.68, 0.35); h.lineTo(-0.68, 1.3); h.absarc(0, 1.3, 0.68, Math.PI, 0, true); h.lineTo(0.68, 0.35); s.holes.push(h);
    const map = print(512, 640, (c, w, hh) => { c.fillStyle = '#e8c258'; c.fillRect(0, 0, w, hh); c.strokeStyle = INK; c.lineWidth = 4; for (let y = 0; y < hh; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#fffdf2'; c.fillRect(30, 250, w - 60, 170); c.strokeRect(30, 250, w - 60, 170); c.fillStyle = '#a5322a'; c.font = '84px Diplomata'; c.fillText('CLOSED', w / 2, 340, w * 0.8); });
    const side = flat('#e8c258');
    return group(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -0.17), flat('#e4e2cf')), mesh(box(1.42, 1.66, 0.06, 0, 0.33, -0.04), [side, side, side, side, flat('#fff', { map }), side]), mesh(box(2.2, 0.12, 0.8, 0, 0.24, 0.1), flat('#8a5a35')));
  },
  weight() {
    const map = print(1024, 512, (c, w, h) => { c.fillStyle = '#6f7f86'; c.fillRect(0, 0, w, h); c.fillStyle = '#fffdf2'; c.font = '190px Diplomata'; for (const x of [0, 0.5, 1]) c.fillText('20%', w * x, h * 0.5, w * 0.34); });
    const g = turned([[0.95, 0], [1, 0.06], [0.9, 1.2], [0.8, 1.3]], 48);
    return group(mesh(g, engraving({ map })), mesh(turned([[0.8, 1.3], [0.3, 1.38], [0.2, 1.42], [0.2, 1.56], [0, 1.56]]), round('#6f7f86')), mesh(new THREE.TorusGeometry(0.24, 0.07, 12, 30).translate(0, 1.76, 0), round('#6f7f86')));
  },
  house() {
    const roof = new THREE.ExtrudeGeometry(new THREE.Shape([[-1.05, 0], [1.05, 0], [0, 0.8]].map(V2)), { depth: 1.5, bevelEnabled: false }).translate(0, 1.05, -0.75);
    const map = print(256, 170, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#a5322a'; c.font = '700 52px Besley Variable'; c.fillText('BANK', w / 2, h * 0.32); c.fillText('OWNED', w / 2, h * 0.7); });
    const side = flat('#fffdf2'), sign = mesh(box(0.7, 0.46, 0.04), [side, side, side, side, flat('#fff', { map }), side]); sign.position.set(0.75, 0.3, 1.1);
    const g = group(mesh(box(1.8, 1.05, 1.3), flat('#f0dcae')), mesh(roof, flat('#b1503c')), mesh(join([box(0.34, 0.62, 0.05, -0.35, 0, 0.65), box(0.22, 0.6, 0.22, -0.55, 1.45, -0.2)]), flat('#7a4a2b')), mesh(join([box(0.36, 0.34, 0.05, 0.3, 0.45, 0.65)]), flat('#9fc7da')), sign, mesh(rod(0.03, 0.4, 0.75, 0, 1.08), flat('#7a4a2b')));
    return g;
  },
  hen() {
    const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 26, 18).scale(sx, sy, sz).translate(x, y, z);
    const cone = (r, h, x, y, z, rz) => new THREE.ConeGeometry(r, h, 16).rotateZ(rz).translate(x, y, z);
    const tail = [0, 1, 2].map(i => ball(0.34, -0.86 - i * 0.03, 0.95 + i * 0.2, (i - 1) * 0.1, 1, 0.42, 0.3).translate(0, 0, 0));
    return group(mesh(join([ball(0.72, 0, 0.82, 0, 1.15, 0.86, 0.85), ball(0.36, 0.62, 1.32, 0, 0.85, 1.3, 0.85), ball(0.27, 0.72, 1.72, 0), ...tail]), round('#fff8ec')), mesh(ball(0.42, -0.08, 0.86, 0.5, 1.15, 0.72, 0.4), round('#efdfc6')),
      mesh(join([ball(0.1, 0.6, 1.98, 0), ball(0.12, 0.72, 2.02, 0), ball(0.1, 0.84, 1.97, 0), ball(0.08, 0.93, 1.52, 0, 1, 1.5, 1)]), round('#c8362c')), mesh(join([cone(0.09, 0.26, 1.05, 1.7, 0, -Math.PI / 2), rod(0.03, 0.3, 0.05, 0, 0.2), rod(0.03, 0.3, 0.05, 0, -0.2)]), round('#e6a53a')), mesh(ball(0.035, 0.86, 1.8, 0.21), flat(INK)));
  },
  virus() {
    const s = [], up = new THREE.Vector3(0, 1, 0), N = 38;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y), q = new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      s.push(rod(0.035, 0.24, 0, 0.68, 0, 0.035, 8).applyQuaternion(q), new THREE.SphereGeometry(0.09, 12, 8).translate(0, 0.94, 0).applyQuaternion(q));
    }
    return group(mesh(new THREE.SphereGeometry(0.72, 40, 28).translate(0, 1.1, 0), round('#a9b8b0')), mesh(join(s).translate(0, 1.1, 0), round('#c8473c')));
  },
  crates() {
    const crate = (color, x, y, z, turn) => {
      const p = [box(1.7, 0.6, 0.66)]; for (let i = 0; i < 15; i++) p.push(box(0.05, 0.54, 0.72, -0.78 + i * 0.111, 0.03));
      const m = mesh(join(p), flat(color)); m.position.set(x, y, z); m.rotation.y = turn; return m;
    };
    return group(crate('#c8473c', 0, 0, -0.38, 0), crate('#2f7f86', 0.06, 0, 0.38, 0.03), crate('#e0a63c', -0.05, 0.62, -0.1, 0.12), crate('#3f6f9f', 0.1, 1.24, 0, -0.22));
  },
  ship() {
    const s = new THREE.Shape(); s.moveTo(-1.45, -0.27); s.lineTo(0.95, -0.27); s.quadraticCurveTo(1.45, -0.18, 1.6, 0); s.quadraticCurveTo(1.45, 0.18, 0.95, 0.27); s.lineTo(-1.45, 0.27);
    const hull = new THREE.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2);
    const pipes = [rod(0.05, 2, 0, 0, 0).rotateZ(Math.PI / 2).translate(1.05, 0.56, 0)]; for (let i = 0; i < 4; i++) pipes.push(new THREE.SphereGeometry(0.21, 22, 12, 0, 7, 0, Math.PI / 2).translate(-0.45 + i * 0.44, 0.46, 0));
    const g = group(mesh(hull, flat('#a5322a')), mesh(join([box(0.4, 0.62, 0.5, -1.1, 0.46), box(0.5, 0.1, 0.62, -1.1, 1.08), box(0.16, 0.34, 0.2, -1.22, 1.18)]), flat('#fffdf2')), mesh(join(pipes), round('#d9c79a')),
      mesh(new THREE.TorusGeometry(1.75, 0.03, 6, 80).scale(1, 0.42, 1).rotateX(Math.PI / 2).translate(0, 0.05, 0), round('#6fa7b5')));
    g.rotation.y = 0.35; g.position.y = 0.1; return group(g);
  },
};
export const makeVignette = id => MAKERS[id]();
export const VIGNETTES = Object.keys(MAKERS);
