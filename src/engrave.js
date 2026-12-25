// Intaglio look: tone becomes the width of engraved lines instead of a shade of gray.
import * as THREE from 'three';

export const ink = { value: new THREE.Color('#14302a') };
export const seal = { value: new THREE.Color('#b8741a') };
const pixel = { value: 1 };
export const setPixelRatio = r => { pixel.value = r; };

const LINES = /* glsl */`
uniform vec3 uInk; uniform float uPixel;
// Lines k wide (0..1) along s. Spacing doubles or halves with distance so it always prints at a similar pitch.
float engraved(float s, float k) {
  float w = max(fwidth(s), 1e-5);
  float lod = log2(w * 3.1 * uPixel), lo = floor(lod), mixing = lod - lo;
  float period = exp2(lo + 1.0), u = s / period, a = w / period;
  float d = abs(fract(u + 0.5) - 0.5), h = k / (2.0 * (2.0 - mixing)), hFine = h * (1.0 - mixing);
  float one = 1.0 - smoothstep(h - a * 0.5, h + a * 0.5, d);
  float two = (1.0 - smoothstep(hFine - a * 0.5, hFine + a * 0.5, 0.5 - d)) * step(0.004, hFine);
  return max(one, two) * smoothstep(0.02, 0.09, k);
}`;

// flat: faces are flat, so lines pick a direction per face. rings: lines circle the y axis.
// reeds: upright lines around the y axis, like a coin's edge.
// cut: [axis, min, max] lets the last piece in a pile be shown as a fraction, with the rest only dotted in.
export function engraving({ color = '#ffffff', map = null, flat = false, rings = false, reeds = false, cut = null, inkOnly = false, sealed = false, crumb = '#fffaf0' } = {}) {
  const m = new THREE.MeshLambertMaterial({ color, map, side: cut ? THREE.DoubleSide : THREE.FrontSide, transparent: inkOnly });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uInk: ink, uPixel: pixel, uSeal: seal, uCrumb: { value: new THREE.Color(crumb) } });
    if (cut) s.uniforms.uCut = { value: new THREE.Vector2(cut[1], cut[2]) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vO, vN; ${cut ? 'attribute float aFill; varying float vFill;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vO = position; vN = normal; ${cut ? 'vFill = aFill;' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vO, vN; uniform vec3 uCrumb, uSeal; ${cut ? 'varying float vFill; uniform vec2 uCut;' : ''} ${LINES}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${sealed ? 'diffuseColor.rgb *= mix(uSeal, vec3(1.0, 0.98, 0.9), 0.6);' : ''}
        vec3 tint = diffuseColor.rgb; diffuseColor.rgb = vec3(1.0); bool ghost = false;
        ${cut ? `ghost = (vO.${cut[0]} - uCut.x) / (uCut.y - uCut.x) > vFill;
        if (ghost) { // the part a dollar no longer reaches
          vec2 g = mod(gl_FragCoord.xy, 5.0 * uPixel) - 2.5 * uPixel;
          if (!gl_FrontFacing || length(g) > 0.85 * uPixel) discard;
        }` : ''}`)
      .replace('#include <opaque_fragment>', `
        float light = clamp(dot(outgoingLight, vec3(0.3333)), 0.0, 1.0);
        float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
        ${rings || inkOnly ? '' : 'light *= mix(0.62, 1.0, smoothstep(0.05, 0.6, facing));'}
        float k = pow(1.0 - light, 1.15)${map && !rings ? ' * 0.6' : ''}; // print stays readable
        float s1 = ${reeds ? 'atan(vO.x, vO.z) * 9.0' : rings ? 'length(vO.xz)' : flat ? '(abs(vN.y) > 0.7 ? vO.x * 0.8 + vO.z * 0.6 : vO.y)' : 'dot(vO, vec3(0.07, 0.99, 0.09))'};
        float s2 = ${rings ? '(vO.x + vO.z) * 0.707' : 'dot(vO, vec3(0.62, 0.45, 0.64))'};
        float cover = max(engraved(s1, ${reeds ? '0.2 + k * 0.45' : 'min(k * 0.95, 0.62)'}), engraved(s2, clamp((k - 0.48) * 1.15, 0.0, 0.6)));
        ${cut ? 'if (!gl_FrontFacing) { tint = uCrumb; cover = 0.0; }' : ''}
        if (ghost) { tint = uInk; cover = 1.0; }
        outgoingLight = mix(tint, uInk, cover);
        ${inkOnly ? 'outgoingLight = uInk; diffuseColor.a = cover * (1.0 - smoothstep(9.0, 12.5, length(vO.xz)));' : ''}
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => [!!map, flat, rings, reeds, inkOnly, sealed, cut?.[0]].join();
  return m;
}

// Printed labels, drawn in code
export function print(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// A guilloche rosette, the looping line-work that makes notes hard to forge
export function rosette(g, x, y, r, { waves = 12, lines = 14, depth = 0.2, inner = 0.45 } = {}) {
  for (let k = 0; k < lines; k++) {
    g.beginPath();
    const base = r * (inner + (1 - inner) * k / lines), phase = k % 2 ? Math.PI : 0;
    for (let i = 0; i <= 360; i++) {
      const a = i / 180 * Math.PI, q = base * (1 + depth * Math.sin(a * waves + phase) * (0.5 + 0.5 * k / lines));
      g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.stroke();
  }
}
