// ============================================================================
// THE PALETTE. Every color in the deck, demo, 3D scenes and PDF comes from here.
// CSS reads these as custom properties (applyTheme), Three.js reads `hex`.
// Emergency red is reserved for the emergency button and emergency screen.
// ============================================================================

export const palette = {
  violet: '#6D5BD0', // primary
  mist: '#F5F3FF', // background
  ink: '#1E1B3A', // text, dark surfaces, shadows
  peach: '#FFB38A', // warm accent (never text on light)
  mint: '#6FE0BE', // success (icon fills, ink text on top)
  emergency: '#C62F2F', // ONLY the emergency button and screen
  white: '#FFFFFF',
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
// mix(a, b, t): t = 0 gives a, t = 1 gives b
export const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

const P = palette;
// Tints derived from the palette (no new hues).
export const tones = {
  inkMuted: mix(P.ink, P.mist, 0.28), // secondary text, AA on mist and white
  line: mix(P.ink, P.mist, 0.84), // borders
  lineSoft: mix(P.ink, P.mist, 0.92),
  violetDeep: mix(P.violet, P.ink, 0.38), // hover, violet text on tints
  violetSoft: mix(P.violet, P.mist, 0.84), // bubbles, chips
  lilac: mix(P.violet, P.mist, 0.6), // 3D buildings
  peachSoft: mix(P.peach, P.white, 0.6),
  mintSoft: mix(P.mint, P.white, 0.7),
  emergencySoft: mix(P.emergency, P.white, 0.88),
  sky: mix(P.violet, P.mist, 0.78), // 3D background top
  dusk: mix(P.peach, P.mist, 0.45), // 3D background bottom
};

export const colors = { ...P, ...tones };

// Three.js numbers
export const hex = Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, parseInt(v.slice(1), 16)]));

const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

// CSS custom properties: --violet and --violet-rgb (for rgba(var(--violet-rgb), a)).
export function cssVars() {
  return Object.entries(colors)
    .map(([k, v]) => `--${kebab(k)}:${v};--${kebab(k)}-rgb:${rgb(v).join(',')};`)
    .join('');
}

export function applyTheme(root = document.documentElement) {
  root.setAttribute('style', (root.getAttribute('style') || '') + cssVars());
}
