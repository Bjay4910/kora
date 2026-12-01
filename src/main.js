import './styles/base.css';
import './styles/slides.css';
import { loadFont } from './deck/font.js';
import { slides, backups } from './content/slides.js';
import { createDeck } from './deck/deck.js';
import { renderPrint } from './deck/print.js';

await loadFont();
const params = new URLSearchParams(location.search);
if (params.has('print')) {
  renderPrint({ slides, backups });
} else {
  createDeck({ slides, backups, world: null });
  document.documentElement.dataset.ready = 'deck';
}
