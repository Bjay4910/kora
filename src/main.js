import './styles/base.css';
import './styles/slides.css';
import { loadFont } from './deck/font.js';
import { slides, backups } from './content/slides.js';
import { createDeck } from './deck/deck.js';
import { renderPrint } from './deck/print.js';
import { prefersReducedMotion } from './deck/util.js';

await loadFont();
const params = new URLSearchParams(location.search);

if (params.has('print')) {
  renderPrint({ slides, backups });
} else {
  let world = null;
  if (!params.has('no3d')) {
    const { createWorld } = await import('./three/world.js');
    world = createWorld(document.getElementById('bg3d'), { reduced: prefersReducedMotion() });
  }
  if (!world) document.body.classList.add('no3d');
  createDeck({ slides, backups, world });
  document.documentElement.dataset.ready = 'deck';
}
