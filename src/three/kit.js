// Shared low-poly building blocks for the scenes.
import * as THREE from 'three';

import { hex, colors } from '../theme.js';
import { K_PATH } from '../deck/kpath.js';

// Scene colors, all from the theme palette (src/theme.js). Keys name the role
// in the midnight world: muted lavender buildings, champagne accents, pearl objects.
export const C = {
  violet: hex.violet,
  violetDeep: hex.violetDeep,
  violetSoft: hex.ground, // grounds, island tops
  snow: hex.snow,
  stage: hex.stage,
  lilac: hex.lavenderSoft, // buildings
  lavender: hex.lavender,
  champagne: hex.champagne,
  champagneSoft: hex.champagneSoft,
  mint: hex.mint,
  mintSoft: hex.mintTint,
  mist: hex.textMuted, // secondary objects
  white: hex.text, // pearl objects, lit screens
  ink: hex.bezel, // device bodies
  inkMuted: hex.raised, // poles, stems
  line: hex.textMuted,
};
export { colors };

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0.05, ...opts }));
  }
  return matCache.get(key);
}
export const glow = (color, intensity = 1.6) => mat(color, { emissive: color, emissiveIntensity: intensity });

export function mesh(geo, material, [x = 0, y = 0, z = 0] = [], parent) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
}

// "K" outline from the shared SVG path (absolute M/H/V/L/h/v/l commands only).
function kShape(size) {
  const shape = new THREE.Shape();
  const tokens = K_PATH.match(/[a-zA-Z]|-?\d*\.?\d+/g);
  let x = 0, y = 0, cmd = '';
  const k = size / 32;
  const put = (first) => (first ? shape.moveTo((x - 16) * k, (16 - y) * k) : shape.lineTo((x - 16) * k, (16 - y) * k));
  for (let i = 0; i < tokens.length; ) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const n = () => parseFloat(tokens[i++]);
    if (cmd === 'z' || cmd === 'Z') break;
    if (cmd === 'M' || cmd === 'L') { x = n(); y = n(); put(cmd === 'M'); if (cmd === 'M') cmd = 'L'; }
    else if (cmd === 'l') { x += n(); y += n(); put(false); }
    else if (cmd === 'H') { x = n(); put(false); }
    else if (cmd === 'h') { x += n(); put(false); }
    else if (cmd === 'V') { y = n(); put(false); }
    else if (cmd === 'v') { y += n(); put(false); }
    else i++;
  }
  return shape;
}

// Original circular "K" badge: violet disc, thin champagne rim (not a college logo).
export function makeBadge(radius = 1) {
  const g = new THREE.Group();
  const disc = mesh(new THREE.CylinderGeometry(radius, radius, radius * 0.3, 32), mat(C.violet), [], g);
  disc.rotation.x = Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(radius * 0.97, radius * 0.035, 6, 48), mat(C.champagne, { emissive: C.champagne, emissiveIntensity: 0.35 }), [0, 0, 0], g);
  rim.scale.z = 1.4;
  const kGeo = new THREE.ExtrudeGeometry(kShape(radius * 1.25), { depth: radius * 0.1, bevelEnabled: false });
  // "K" on both faces so it reads while spinning
  mesh(kGeo, mat(C.white), [0, 0, radius * 0.15], g);
  const back = mesh(kGeo, mat(C.white), [0, 0, -radius * 0.15], g);
  back.rotation.y = Math.PI;
  return g;
}

// Canvas texture with a big glyph, for number cubes and coins.
export function glyphTexture(text, { bg = colors.violet, fg = colors.white, size = 128, font = 800 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, size, size);
  x.fillStyle = fg;
  x.font = `${font} ${size * 0.6}px Inter, system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, size / 2, size / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Simple building with optional gable roof.
export function building(w, h, d, { color = C.lilac, roof = true, roofColor = C.violetDeep } = {}) {
  const g = new THREE.Group();
  mesh(new THREE.BoxGeometry(w, h, d), mat(color), [0, h / 2, 0], g);
  if (roof) {
    const r = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, h * 0.35, 4), mat(roofColor), [0, h + h * 0.175, 0], g);
    r.rotation.y = Math.PI / 4;
    r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  }
  return g;
}

export function tree(h = 2, color = C.mint) {
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.08, 0.1, h * 0.3, 5), mat(C.violetDeep), [0, h * 0.15, 0], g);
  mesh(new THREE.ConeGeometry(h * 0.3, h * 0.8, 6), mat(color), [0, h * 0.65, 0], g);
  return g;
}

export function points(count, spread, { color = C.lavender, size = 0.08, opacity = 0.5, center = [0, 0, 0] } = {}) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = center[0] + (Math.random() - 0.5) * spread[0];
    pos[i * 3 + 1] = center[1] + (Math.random() - 0.5) * spread[1];
    pos[i * 3 + 2] = center[2] + (Math.random() - 0.5) * spread[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false });
  return new THREE.Points(geo, m);
}

export const easeOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t) => Math.min(1, Math.max(0, t));
