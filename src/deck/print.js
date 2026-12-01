// ?print mode: every slide (main + backup) rendered flat at 1920x1080, no 3D.
// Used by scripts/pdf.mjs to produce export/Tommy-AI-Pitch.pdf.
import { renderSlide } from './render.js';
import { badge } from './util.js';

export function renderPrint({ slides, backups }) {
  document.body.classList.add('print');
  const all = [...slides, ...backups];
  const mainCount = slides.length;
  const app = document.getElementById('app');
  app.innerHTML = `<div class="print-root">${all
    .map((s, i) => {
      const html = renderSlide(s, i, { mainCount });
      const num = i < mainCount ? `${i + 1} / ${mainCount}` : `${s.label} · backup`;
      return html.replace(
        /<\/section>\s*$/,
        `<div class="print-brand">${badge(34)}<span>Tommy AI · Thomas College Innovation Challenge</span></div>
         <div class="print-num">${num}</div></section>`
      );
    })
    .join('')}</div>`;
  app.querySelectorAll('.slide').forEach((el) => el.classList.add('active'));
  document.documentElement.dataset.ready = 'print';
}
