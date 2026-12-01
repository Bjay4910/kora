import './styles/base.css';
import './styles/slides.css';
import { loadFont } from './deck/font.js';
import { slides, backups } from './content/slides.js';
import { createDeck } from './deck/deck.js';

await loadFont();
createDeck({ slides, backups, world: null });
