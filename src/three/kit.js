// Shared low-poly building blocks for the scenes.
import * as THREE from 'three';

export const C = {
  maroon: 0x8b1a1a,
  maroonDeep: 0x5e1010,
  off: 0xf8f6f2,
  black: 0x0b0a0a,
  stone: 0x2a2323,
  stoneLight: 0x3b3232,
  warm: 0xffd8a3,
  green: 0x2fa866,
  red: 0xd32020,
};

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

// Original circular "T" badge (not a college logo).
export function makeBadge(radius = 1) {
  const g = new THREE.Group();
  const disc = mesh(new THREE.CylinderGeometry(radius, radius, radius * 0.3, 32), mat(C.maroon), [], g);
  disc.rotation.x = Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(radius * 0.92, radius * 0.06, 6, 40), mat(C.off), [0, 0, radius * 0.16], g);
  rim.scale.z = 0.6;
  const barGeo = new THREE.BoxGeometry(radius * 1.1, radius * 0.28, radius * 0.12);
  const stemGeo = new THREE.BoxGeometry(radius * 0.3, radius * 0.95, radius * 0.12);
  // "T" on both faces so it reads while spinning
  for (const z of [radius * 0.17, -radius * 0.17]) {
    mesh(barGeo, mat(C.off), [0, radius * 0.3, z], g);
    mesh(stemGeo, mat(C.off), [0, -radius * 0.18, z], g);
  }
  return g;
}

// Canvas texture with a big glyph, for number cubes and coins.
export function glyphTexture(text, { bg = '#8B1A1A', fg = '#F8F6F2', size = 128, font = 800 } = {}) {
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
export function building(w, h, d, { color = C.stone, roof = true, roofColor = C.stoneLight } = {}) {
  const g = new THREE.Group();
  mesh(new THREE.BoxGeometry(w, h, d), mat(color), [0, h / 2, 0], g);
  if (roof) {
    const r = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, h * 0.35, 4), mat(roofColor), [0, h + h * 0.175, 0], g);
    r.rotation.y = Math.PI / 4;
    r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  }
  return g;
}

export function tree(h = 2, color = 0x2b2626) {
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.08, 0.1, h * 0.3, 5), mat(0x3a2c26), [0, h * 0.15, 0], g);
  mesh(new THREE.ConeGeometry(h * 0.3, h * 0.8, 6), mat(color), [0, h * 0.65, 0], g);
  return g;
}

export function points(count, spread, { color = C.off, size = 0.08, opacity = 0.8, center = [0, 0, 0] } = {}) {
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
