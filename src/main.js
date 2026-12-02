import { applyTheme } from './theme.js';
import './styles/base.css';
import './styles/slides.css';
import './styles/demo.css';
import { loadFont } from './deck/font.js';
import { slides, backups } from './content/slides.js';
import { createDeck } from './deck/deck.js';
import { renderPrint } from './deck/print.js';
import { createDemo } from './demo/demo.js';
import { prefersReducedMotion } from './deck/util.js';

applyTheme(); // palette -> CSS custom properties, before anything renders

const VIDEO_SRC = 'media/demo-video.mp4'; // copied from assets/demo-video.mp4 at build time if present

await loadFont();
const params = new URLSearchParams(location.search);

if (params.has('print')) {
  renderPrint({ slides, backups });
} else {
  start();
}

async function start() {
  const demoRoute = location.hash === '#demo' || /\/demo\/?$/.test(location.pathname);

  let world = null;
  if (!params.has('no3d')) {
    const { createWorld } = await import('./three/world.js');
    world = createWorld(document.getElementById('bg3d'), { reduced: prefersReducedMotion() });
  }
  if (!world) document.body.classList.add('no3d');

  let deck;
  const demo = createDemo({
    onClose: ({ standalone }) => {
      // after a /demo visit, land on the demo slide
      if (standalone) deck?.go(slides.findIndex((s) => s.id === 'demo'));
    },
  });

  deck = createDeck({
    slides,
    backups,
    world,
    demoIsOpen: () => demo.isOpen() || !!document.querySelector('.video-layer'),
    onOpenDemo: (opts) => demo.open(opts),
    onPlayVideo: playVideo,
  });

  probeVideo();
  if (demoRoute) demo.open({ standalone: true });
  document.documentElement.dataset.ready = 'deck';
}

// Show the "Play video demo" button only if the video file actually loads.
function probeVideo() {
  const btn = document.getElementById('video-btn');
  // eslint-disable-next-line no-undef
  if (!btn || !__HAS_DEMO_VIDEO__) return;
  const v = document.createElement('video');
  v.preload = 'metadata';
  v.muted = true;
  v.addEventListener('loadedmetadata', () => (btn.hidden = false), { once: true });
  v.addEventListener('error', () => (btn.hidden = true), { once: true });
  v.src = VIDEO_SRC;
}

function playVideo() {
  if (document.querySelector('.video-layer')) return;
  const layer = document.createElement('div');
  layer.className = 'video-layer';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-label', 'Demo video');
  layer.innerHTML = `<video src="${VIDEO_SRC}" controls autoplay playsinline></video><button type="button">Close (Esc)</button>`;
  const close = () => {
    layer.remove();
    window.removeEventListener('keydown', onKey, true);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  layer.querySelector('button').addEventListener('click', close);
  window.addEventListener('keydown', onKey, true);
  document.body.appendChild(layer);
  layer.querySelector('button').focus();
}
