// Slide engine: navigation, keyboard, notes, timer, lite mode, fullscreen.
import { esc, fmtTime, badge, fitStage, store, isTypingTarget, prefersReducedMotion } from './util.js';
import { renderSlide } from './render.js';
import { brand } from '../content/brand.js';
import { campus } from '../data/campus.js';

const HELP = [
  ['→ / Space', 'Next slide'],
  ['← ', 'Previous slide'],
  ['Home / End', 'First / last main slide'],
  ['B', 'Jump to backup slides (press again for the next one)'],
  ['1-9, 0 + Enter', 'Jump to a slide number'],
  ['N', 'Speaker notes'],
  ['T', 'Timer (Shift+T resets)'],
  ['F', 'Fullscreen'],
  ['L', 'Lite mode (no 3D)'],
  ['D', 'Open the live demo'],
  ['E', 'Emergency demo (slides 5-6)'],
  ['?', 'This help'],
];

export function createDeck({ slides, backups, world, onOpenDemo, onPlayVideo, demoIsOpen }) {
  const all = [...slides, ...backups];
  const mainCount = slides.length;
  const app = document.getElementById('app');
  const reduced = prefersReducedMotion();
  if (reduced) document.body.classList.add('reduce');

  app.innerHTML = `
    <div class="stage deck" id="stage">
      ${all.map((s, i) => renderSlide(s, i, { mainCount })).join('')}
      <div class="chrome-brand">${badge(34)}<span>${esc(brand.name)} · ${esc(campus.eventName)}</span></div>
      <div class="chrome-num" id="num" aria-live="polite"></div>
      <div class="progress" id="progress"></div>
    </div>
    <aside class="notes" id="notes" aria-label="Speaker notes"></aside>
    <div class="timer" id="timer" aria-live="off"></div>
    <div class="toast" id="toast" role="status"></div>
    <div class="help" id="help" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <div class="help-card">
        <h3>Keyboard shortcuts</h3>
        ${HELP.map(([k, v]) => `<div><kbd>${esc(k)}</kbd>${esc(v)}</div>`).join('')}
        <p style="color:var(--text-dim);margin:12px 0 0">Press ? or Esc to close.</p>
      </div>
    </div>`;

  const stage = document.getElementById('stage');
  fitStage(stage);
  const els = [...stage.querySelectorAll('.slide')];
  const notesEl = document.getElementById('notes');
  const timerEl = document.getElementById('timer');
  const toastEl = document.getElementById('toast');
  const helpEl = document.getElementById('help');

  let current = -1;
  let typed = '';
  let typedTimer = 0;

  // ---------- timer ----------
  const timer = { start: null, slideStart: performance.now() };
  const cumTarget = slides.reduce((acc, s, i) => (acc.push((acc[i - 1] ?? 0) + (s.target || 0)), acc), []);
  const totalTarget = cumTarget[cumTarget.length - 1] || 0;

  function renderTimer() {
    if (!timerEl.classList.contains('open')) return;
    const now = performance.now();
    const total = timer.start ? (now - timer.start) / 1000 : 0;
    const slideT = (now - timer.slideStart) / 1000;
    const s = all[current];
    const target = s.target || 0;
    const isMain = current < mainCount;
    const finishBy = isMain ? cumTarget[current] : null;
    timerEl.innerHTML = `
      <div><small>Total</small> <span class="big ${total > totalTarget ? 'over' : ''}">${fmtTime(total)}</span> <small>/ ${fmtTime(totalTarget)}</small></div>
      ${isMain
        ? `<div><small>Slide ${current + 1}</small> <span class="${slideT > target ? 'over' : 'ok'}">${fmtTime(slideT)}</span> <small>/ ${fmtTime(target)}</small></div>
           <div><small>Finish this slide by ${fmtTime(finishBy)}</small></div>`
        : '<div><small>Backup slide (no target)</small></div>'}
      ${timer.start ? '' : '<div><small>Starts on first slide change</small></div>'}`;
  }
  setInterval(renderTimer, 250);

  // ---------- notes ----------
  function renderNotes() {
    const s = all[current];
    const next = all[current + 1];
    const notes = Array.isArray(s.notes) ? s.notes : [s.notes || '(no notes)'];
    notesEl.innerHTML = `
      <h4>Notes · ${esc(s.label || `Slide ${current + 1}`)}${s.target ? ` · target ${fmtTime(s.target)}` : ''}</h4>
      ${notes.map((n) => `<p>${esc(n)}</p>`).join('')}
      ${next ? `<p class="next">Next: ${esc(next.navTitle || next.title || '')}</p>` : ''}`;
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  // ---------- navigation ----------
  function go(i, { instant = false } = {}) {
    i = Math.max(0, Math.min(all.length - 1, i));
    if (i === current) return;
    const prev = current;
    current = i;
    els.forEach((el, k) => {
      const on = k === i;
      el.classList.toggle('active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
      el.inert = !on;
    });
    const s = all[i];
    const num = document.getElementById('num');
    num.innerHTML = i < mainCount ? `<b>${i + 1}</b> / ${mainCount}` : `<b>${esc(s.label)}</b> · backup`;
    document.getElementById('progress').style.width = `${(Math.min(i + 1, mainCount) / mainCount) * 100}%`;
    if (prev !== -1 && timer.start === null) timer.start = performance.now();
    timer.slideStart = performance.now();
    world?.goTo(s.scene, { instant: instant || reduced || prev === -1 });
    renderNotes();
    renderTimer();
    const hash = i < mainCount ? `#${i + 1}` : `#${s.label}`;
    try { history.replaceState(null, '', hash); } catch { /* file:// in some browsers */ }
  }

  const next = () => go(current + 1);
  const prev = () => go(current - 1);

  function setLite(on, { silent = false } = {}) {
    const forced = !world;
    on = forced ? true : on;
    document.body.classList.toggle('lite', on);
    world?.setEnabled(!on);
    store.set('kora-lite', on ? '1' : '0');
    if (!silent) toast(forced ? '3D unavailable: lite mode' : on ? 'Lite mode on (no 3D)' : '3D on');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  }

  function onKey(e) {
    if (demoIsOpen?.()) return; // the demo owns the keyboard while open
    if (isTypingTarget(e.target)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (helpEl.classList.contains('open') && (k === 'Escape' || k === '?')) {
      helpEl.classList.remove('open');
      return;
    }
    if (/^[0-9]$/.test(k)) {
      typed += k;
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => (typed = ''), 1500);
      toast(`Go to slide ${typed} (Enter)`);
      return;
    }
    switch (k) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ':
        e.preventDefault(); e.shiftKey && k === ' ' ? prev() : next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(mainCount - 1); break;
      case 'Enter':
        if (typed) { const n = parseInt(typed, 10); typed = ''; if (n >= 1 && n <= mainCount) go(n - 1); }
        else if (e.target === document.body) next();
        break;
      case 'n': case 'N': notesEl.classList.toggle('open'); break;
      case 't': timerEl.classList.toggle('open'); if (timer.start === null) timer.start = performance.now(); renderTimer(); break;
      case 'T': timer.start = performance.now(); timer.slideStart = performance.now(); timerEl.classList.add('open'); toast('Timer reset'); renderTimer(); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'l': case 'L': setLite(!document.body.classList.contains('lite')); break;
      case 'b': case 'B': go(current >= mainCount && current < all.length - 1 ? current + 1 : mainCount); break;
      case 'd': case 'D': onOpenDemo?.({}); break;
      case 'e': case 'E':
        if (all[current].id === 'emergency' || all[current].id === 'demo') onOpenDemo?.({ emergency: true });
        break;
      case '?': case 'h': case 'H': helpEl.classList.toggle('open'); break;
      case 'Escape': helpEl.classList.remove('open'); notesEl.classList.remove('open'); break;
      default: return;
    }
  }
  window.addEventListener('keydown', onKey);

  // touch swipe
  let tx = null;
  window.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (tx === null || demoIsOpen?.()) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 60) (dx < 0 ? next() : prev());
    tx = null;
  });

  // in-slide buttons
  stage.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action;
    if (a === 'demo') onOpenDemo?.({});
    if (a === 'demo-emergency') onOpenDemo?.({ emergency: true });
    if (a === 'video') onPlayVideo?.();
  });

  // initial slide from hash (#3 or #B2)
  const h = decodeURIComponent(location.hash.slice(1));
  let start = 0;
  if (/^\d+$/.test(h)) start = Math.min(mainCount, Math.max(1, +h)) - 1;
  else if (/^B\d+$/i.test(h)) start = all.findIndex((s) => s.label?.toUpperCase() === h.toUpperCase());
  go(start < 0 ? 0 : start, { instant: true });

  const params = new URLSearchParams(location.search);
  const wantLite = params.has('lite') || store.get('kora-lite') === '1' || !world;
  setLite(wantLite, { silent: !!world });

  return { go, next, prev, get current() { return current; }, toast, setLite };
}
