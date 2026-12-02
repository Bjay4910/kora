// Small shared helpers.
import { brand } from '../content/brand.js';

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const fmtTime = (sec) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const store = {
  get(k) {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, v); } catch { /* storage unavailable */ }
  },
};

// Original circular "K" badge (violet gradient, champagne ring). Not a college logo.
// The same outline is extruded for the 3D badge (src/three/kit.js).
import { K_PATH } from './kpath.js';
export { K_PATH };
export const badgeSvg = () =>
  `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${K_PATH}" fill="currentColor"/></svg>`;

export const badge = (size = 48, label = `${brand.name} badge`) =>
  `<span class="badge" style="--s:${size}px" role="img" aria-label="${esc(label)}">${badgeSvg()}</span>`;

// Fit a fixed 1920x1080 stage element into the window.
export function fitStage(el) {
  const fit = () => {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    el.style.left = `${(window.innerWidth - 1920 * s) / 2}px`;
    el.style.top = `${(window.innerHeight - 1080 * s) / 2}px`;
    el.style.transform = `scale(${s})`;
  };
  fit();
  window.addEventListener('resize', fit);
  return fit;
}

export function isTypingTarget(t) {
  if (!t) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
}
