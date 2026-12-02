// ============================================================================
// THE PALETTE (dark theme). Every color in the deck, demo, 3D scenes, PDF and
// favicon comes from here. CSS reads these as custom properties (applyTheme),
// Three.js reads `hex`.
// Champagne is used sparingly: badge ring, Approve buttons, key numbers and
// the accent line on quotes.
// Emergency red is reserved for the emergency button, SOS controls and the
// emergency screen.
// ============================================================================

export const palette = {
  midnight: '#0D0B1E', // page background
  surface: '#16132E', // cards, panels
  raised: '#1F1B3D', // raised surfaces, Kora's chat bubbles
  text: '#F5F3FA', // body text
  textMuted: '#A9A5C4', // secondary text
  violet: '#6C4DF5', // primary fill: buttons, student bubbles
  violetStart: '#7C5CFF', // gradient start (badges, highlights)
  lavender: '#B79CFF', // accent and highlight; gradient end; 3D light
  champagne: '#E8C98B', // sparing accent
  mint: '#6FE0BE', // success
  emergency: '#C62F2F', // ONLY emergency button, SOS controls and screen
  white: '#FFFFFF', // text on violet and red fills
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
// mix(a, b, t): t = 0 gives a, t = 1 gives b
export const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

const P = palette;
// Tints derived from the palette (no new hues).
export const tones = {
  bezel: mix(P.midnight, '#000000', 0.45), // device frames
  violetDeep: mix(P.violet, P.midnight, 0.45), // gradient end on fills
  violetTint: mix(P.violet, P.surface, 0.8), // subtle violet surface
  lavenderSoft: mix(P.lavender, P.raised, 0.55), // 3D buildings
  champagneSoft: mix(P.champagne, P.raised, 0.55), // 3D accents
  champagneTint: mix(P.champagne, P.surface, 0.86), // offline / saved banners
  mintTint: mix(P.mint, P.surface, 0.84), // success surfaces
  emergencyTint: mix(P.emergency, P.surface, 0.8), // emergency surfaces
  // 3D world
  sky: mix(P.violet, P.midnight, 0.86), // sky, top
  horizon: mix(P.lavender, P.midnight, 0.8), // sky, near the horizon
  fog: mix(P.violet, P.midnight, 0.9),
  ground: mix(P.raised, P.violet, 0.12),
  snow: mix(P.textMuted, P.raised, 0.7), // moonlit snow
  stage: mix(P.raised, P.midnight, 0.3), // demo platform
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
