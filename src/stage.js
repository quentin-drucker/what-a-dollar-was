import * as THREE from 'three';
import { engraving, print, rosette, setPixelRatio, ink, seal } from './engrave.js';
import { makeGood, easel } from './goods.js';
import { makeVignette } from './vignettes.js';
import { SLOTS } from './slots.js';

const RADIUS = 5.35, COIN = 7.7, STEP = Math.PI * 2;
const spring = (s, target, k, d, dt) => { s.v += ((target - s.x) * k - s.v * d) * dt; s.x += s.v * dt; };

export function createStage(canvas, items, { onSelect, onDrop, still }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 1, 80);
  const sun = new THREE.DirectionalLight('#fff', Math.PI * 0.86);
  sun.position.set(-7, 13, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 2, far: 34 });
  scene.add(sun, new THREE.AmbientLight('#fff', Math.PI * 0.34));

  // The coin: reeded edge, raised rim, lettering
  const table = new THREE.Group();
  scene.add(table);
  const edge = new THREE.CylinderGeometry(COIN, COIN, 0.62, 160, 1, true);
  const face = print(2048, 2048, (g, w) => {
    g.fillStyle = '#eef1ec'; g.fillRect(0, 0, w, w);
    g.translate(w / 2, w / 2); g.strokeStyle = 'rgba(29,47,42,.6)'; g.lineWidth = 2.5;
    rosette(g, 0, 0, w * 0.405, { waves: 40, lines: 5, inner: 0.965, depth: 0.016 });
    rosette(g, 0, 0, w * 0.17, { waves: 20, lines: 9, inner: 0.72, depth: 0.08 });
    const words = 'ONE DOLLAR ★ IN GOODS WE TRUST ★ ONE DOLLAR ★ IN GOODS WE TRUST ★ ';
    g.fillStyle = '#1d2f2a'; g.font = '62px Diplomata';
    const widths = [...words].map(ch => g.measureText(ch).width + 9), total = widths.reduce((a, b) => a + b);
    let a = 0;
    [...words].forEach((ch, i) => { const half = widths[i] / total * Math.PI; a += half; g.save(); g.rotate(a); g.fillText(ch, 0, -w * 0.443); g.restore(); a += half; });
  });
  const top = new THREE.Mesh(new THREE.CircleGeometry(COIN - 0.1, 128).rotateX(-Math.PI / 2), engraving({ map: face, rings: true, sealed: true }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(COIN - 0.1, 0.1, 12, 200).rotateX(Math.PI / 2), engraving({ sealed: true }));
  const side = new THREE.Mesh(edge.translate(0, -0.31, 0), engraving({ sealed: true, reeds: true }));
  top.receiveShadow = true; side.castShadow = rim.receiveShadow = true; // the coin shades only the page under it

  table.add(top, rim, side);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(13, 64).rotateX(-Math.PI / 2).translate(0, 0, 0), engraving({ inkOnly: true, rings: true }));
  ground.position.y = -0.66; ground.receiveShadow = true;
  scene.add(ground);

  // Goods
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const piles = items.map(({ id }, i) => {
    const angle = i / items.length * STEP, holder = new THREE.Group(), { geometry, materials } = makeGood(id), slots = SLOTS[id];
    holder.position.set(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS); holder.rotation.y = angle;
    const fill = new THREE.InstancedBufferAttribute(new Float32Array(slots.length), 1);
    geometry.setAttribute('aFill', fill);
    const mesh = new THREE.InstancedMesh(geometry, materials, slots.length);
    mesh.castShadow = id !== 'stamp'; mesh.receiveShadow = true; mesh.frustumCulled = false;
    holder.add(mesh);
    if (id === 'stamp') { const e = easel(); e.castShadow = e.receiveShadow = true; e.position.z = -0.32; holder.add(e); }
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.2, 10).translate(0, 1.1, 0));
    hit.visible = false; hit.userData.index = i; holder.add(hit);
    table.add(holder);
    return { id, holder, mesh, fill, slots, hit, count: 0, target: 0, state: slots.map(() => ({ x: 0, v: 0 })), live: true };
  });
  function drawPile(pile, dt) {
    if (!pile.live) return;
    const gap = pile.target - pile.count;
    pile.count = still() || Math.abs(gap) < 0.002 ? pile.target : pile.count + gap * (1 - Math.exp(-dt * 7)) + Math.sign(gap) * Math.min(Math.abs(gap), dt * 0.35);
    let moving = pile.count !== pile.target;
    pile.slots.forEach((slot, i) => {
      const s = pile.state[i], want = pile.count > i + 0.004 ? 1 : 0, before = s.x;
      if (still()) { s.x = want; s.v = 0; } else spring(s, want, want ? 210 : 260, want ? 15 : 30, dt);
      if (Math.abs(s.x - want) > 0.002 || Math.abs(s.v) > 0.01) moving = true; else { s.x = want; s.v = 0; }
      if (want && before < 0.75 && s.x >= 0.75) onDrop(pile.id, i / pile.slots.length, Math.sin(pile.holder.rotation.y + turn.x) * 0.5);
      const k = Math.max(0.0001, s.x), drop = Math.max(0, 1 - s.x);
      P.set(slot.x, slot.y + drop * 1.1, slot.z); Q.setFromEuler(E.set(slot.lean ?? 0, slot.turn, 0)); S.set(k, k * (2 - k > 0.6 ? 2 - k : 0.6), k);
      pile.mesh.setMatrixAt(i, M.compose(P, Q, S));
      pile.fill.setX(i, Math.min(1.01, Math.max(0, pile.count - i + (pile.count - i > 0.995 ? 0.02 : 0))));
    });
    pile.mesh.instanceMatrix.needsUpdate = pile.fill.needsUpdate = true;
    pile.live = moving;
    wake();
  }

  // Centerpiece
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.7], [1.35, 1.7], [1.4, 1.65], [1.4, 1.54], [1.22, 1.46], [1.16, 0.26], [1.42, 0.16], [1.5, 0.1], [1.5, 0]].reverse().map(v => new THREE.Vector2(...v)), 64), engraving({ sealed: true }));
  pedestal.castShadow = pedestal.receiveShadow = true;
  const center = new THREE.Group(); // stays facing the viewer while the coin turns
  scene.add(center); center.add(pedestal);
  const props = {}, rise = { x: 0, v: 0 };
  let shown = null, wanted = null;
  function drawProp(dt) {
    const goal = wanted === shown && shown ? 1 : 0;
    if (still()) { rise.x = goal; rise.v = 0; } else spring(rise, goal, goal ? 120 : 300, goal ? 13 : 34, dt);
    if (rise.x < 0.03 && wanted !== shown) {
      if (shown) center.remove(props[shown]);
      shown = wanted; rise.x = rise.v = 0;
      if (shown) { props[shown] ??= makeVignette(shown); center.add(props[shown]); }
      wake();
    }
    if (shown) {
      const k = Math.max(0.001, rise.x);
      props[shown].position.y = 1.7; props[shown].scale.setScalar(k * 1.3); props[shown].rotation.y = (1 - rise.x) * 2.4;
    }
    if (Math.abs(rise.x - goal) > 0.001 || Math.abs(rise.v) > 0.01 || wanted !== shown) wake();
  }

  // Turning the coin
  const turn = { x: 0, v: 0 };
  let goal = 0, held = null, awake = 1, front = 0;
  const wake = () => { awake = 0.4; };
  const step = STEP / items.length;
  const wrap = i => ((i % items.length) + items.length) % items.length;
  function select(i, quiet) {
    const near = Math.round(goal / -step), delta = ((i - wrap(near)) + items.length * 1.5) % items.length - items.length / 2;
    goal = -(near + Math.round(delta)) * step; front = i; wake();
    if (!quiet) onSelect(i);
  }
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(mouse, camera);
    return ray.intersectObjects(piles.map(q => q.hit))[0]?.object.userData.index;
  }
  canvas.addEventListener('pointerdown', e => { if (e.button) return; held = { id: e.pointerId, x: e.clientX, last: e.clientX, t: e.timeStamp, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId) { canvas.style.cursor = pick(e) === undefined ? 'grab' : 'pointer'; return; }
    const dx = e.clientX - held.last, dt = Math.max(4, e.timeStamp - held.t);
    if (Math.abs(e.clientX - held.x) > 5) held.moved = true;
    if (!held.moved) return;
    canvas.style.cursor = 'grabbing';
    turn.x += dx * dragScale; turn.v = dx * dragScale / dt * 1000; held.last = e.clientX; held.t = e.timeStamp; wake();
  });
  function letGo(e) {
    if (held?.id !== e.pointerId) return;
    if (e.timeStamp - held.t > 90) turn.v = 0; // held still before letting go: no fling
    if (held.moved) { goal = Math.round((turn.x + Math.max(-0.9, Math.min(0.9, turn.v * 0.12))) / step) * step; front = wrap(Math.round(-goal / step)); onSelect(front); wake(); }
    else if (e.type === 'pointerup') { const i = pick(e); if (i !== undefined) select(i); }
    held = null; canvas.style.cursor = 'grab';
  }
  canvas.addEventListener('pointerup', letGo); canvas.addEventListener('pointercancel', letGo);

  let dragScale = 0.005, W = 1, H = 1, colors = null, onFrame = () => {};
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    const ratio = Math.min(2, devicePixelRatio || 1), narrow = W < 700 && innerWidth <= 700;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); setPixelRatio(ratio);
    camera.aspect = W / H;
    // Wide: the whole coin and its labels fit. Narrow: the coin runs off the sides and the front pile fills the view.
    const half = Math.tan(camera.fov / 2 * Math.PI / 180), width = narrow ? 8.6 : 16.6, height = narrow ? 8.2 : 11.6;
    const dist = Math.max(width / 2 / (half * camera.aspect), height / 2 / half) + (narrow ? 5 : 3);
    const tilt = 0.47;
    camera.position.set(0, Math.sin(tilt) * dist + 0.8, Math.cos(tilt) * dist);
    camera.lookAt(0, narrow ? 0.9 : 0.55, narrow ? 1.4 : 0.2);
    camera.updateProjectionMatrix();
    dragScale = 2 * half * camera.aspect * (dist - RADIUS) / W / RADIUS;
    wake();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop(now => {
    timer.update(now);
    const dt = Math.min(0.05, timer.getDelta());
    if (!held?.moved) {
      if (still()) { turn.x = goal; turn.v = 0; } else for (let i = 0; i < 2; i++) spring(turn, goal, 55, 13, dt / 2);
      if (Math.abs(turn.x - goal) > 0.0004) wake();
    }
    table.rotation.y = turn.x;
    piles.forEach((q, i) => q.holder.scale.setScalar(1.08 + 0.34 * Math.max(0, Math.cos(i * step + turn.x) * 2.2 - 1.2))); // the front pile steps forward
    for (const pile of piles) drawPile(pile, dt);
    drawProp(dt);
    if (colors) {
      const k = still() ? 1 : 1 - Math.exp(-dt * 4);
      ink.value.lerp(colors.ink, k); seal.value.lerp(colors.seal, k); wake();
      if (Math.abs(seal.value.r - colors.seal.r) + Math.abs(seal.value.b - colors.seal.b) < 0.003) colors = null;
    }
    if (awake <= 0) return;
    awake -= dt;
    renderer.render(scene, camera);
    onFrame();
  });

  return {
    select, wake, info: renderer.info, get front() { return front; },
    amounts(list, snap) { piles.forEach((q, i) => { q.target = list[i]; if (snap) q.count = q.target; q.live = true; }); wake(); },
    prop(id) { wanted = id; wake(); },
    inkTo(a, b) { colors = { ink: new THREE.Color(a), seal: new THREE.Color(b) }; wake(); },
    each(f) { onFrame = f; },
    // Where pile i's label goes (below it at the front, above it at the back), and how near the viewer it is (1 front, -1 back)
    foot(i) {
      const a = i * step + turn.x;
      const near = Math.cos(a), back = Math.max(0, Math.min(1, 0.45 - near * 0.9));
      P.set(Math.sin(a) * (RADIUS + 2.7), back * 2.9 - 0.2, near * (RADIUS + 1.9)).project(camera);
      return { x: (P.x + 1) / 2 * W, y: (1 - P.y) / 2 * H, near, width: W };
    },
  };
}
