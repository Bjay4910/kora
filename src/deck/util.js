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

// Kora logo (assets/kora-logo/kora-icon.svg). Imported through Vite, so it is
// inlined as a data URI and the single-file offline build needs no network.
// Used as an <img> so repeated copies never clash on SVG gradient ids.
import koraIcon from '../../assets/kora-logo/kora-icon.svg';
export const LOGO_URL = koraIcon;
// The 3D scenes still extrude this K outline (src/three/kit.js).
import { K_PATH } from './kpath.js';
export { K_PATH };

// size in px; extra = optional class, e.g. 'glow' for the soft violet halo
export const logo = (size = 48, extra = '', label = `${brand.name} logo`) =>
  `<img class="logo${extra ? ' ' + extra : ''}" src="${koraIcon}" width="${size}" height="${size}" style="--s:${size}px" alt="${esc(label)}" draggable="false">`;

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
