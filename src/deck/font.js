// Inter (variable, latin subset) bundled from npm; no CDN.
import interUrl from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';

export async function loadFont() {
  try {
    const face = new FontFace('Inter', `url(${interUrl}) format("woff2")`, { weight: '100 900', display: 'swap' });
    document.fonts.add(await face.load());
  } catch {
    /* fall back to system fonts */
  }
}
