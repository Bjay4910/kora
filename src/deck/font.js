// Fonts bundled from npm; no CDN.
// Inter (variable) for text, Instrument Serif (regular + italic) for display type.
import interUrl from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import serifUrl from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
import serifItalicUrl from '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url';

const FACES = [
  ['Inter', interUrl, { weight: '100 900' }],
  ['Instrument Serif', serifUrl, { weight: '400', style: 'normal' }],
  ['Instrument Serif', serifItalicUrl, { weight: '400', style: 'italic' }],
];

export async function loadFont() {
  await Promise.all(
    FACES.map(async ([family, url, desc]) => {
      try {
        const face = new FontFace(family, `url(${url}) format("woff2")`, { display: 'swap', ...desc });
        document.fonts.add(await face.load());
      } catch {
        /* fall back to system fonts */
      }
    }),
  );
}
