// One renderer, one world. Each slide's vignette sits at its own "station";
// the camera flies between stations. Only the current (and departing) station
// renders. Returns null if WebGL is unavailable so the deck falls back to lite mode.
import * as THREE from 'three';
import { SCENES } from './scenes.js';
import { points, easeInOut, C, colors } from './kit.js';

// Soft violet-to-peach sky behind every scene.
function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, colors.sky);
  g.addColorStop(0.55, colors.mist);
  g.addColorStop(1, colors.dusk);
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SPACING = 90;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export function createWorld(canvas, { reduced = false } = {}) {
  if (!webglAvailable()) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = skyTexture();
  scene.fog = new THREE.Fog(C.mist, 30, 70);
  // sky light from above, ink-violet from below: soft ink shadows on flat-shaded faces
  scene.add(new THREE.HemisphereLight(C.white, C.violetDeep, 1.5));
  const fill = new THREE.DirectionalLight(C.peach, 0.7);
  fill.position.set(-10, 4, 8);
  scene.add(fill);
  const sun = new THREE.DirectionalLight(C.white, 1.5);
  sun.position.set(8, 18, 12);
  scene.add(sun);
  scene.add(sun.target);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);

  // build stations
  const stations = {};
  Object.entries(SCENES).forEach(([name, build], i) => {
    const s = build();
    s.origin = new THREE.Vector3(i * SPACING, 0, 0);
    s.group.position.add(s.origin);
    s.group.visible = false;
    s.camPos = new THREE.Vector3(...s.cam.pos).add(s.origin);
    s.camLook = new THREE.Vector3(...s.cam.look).add(s.origin);
    s.t = 0;
    scene.add(s.group);
    stations[name] = s;
  });
  // travel dust along the whole path
  const count = Object.keys(SCENES).length;
  scene.add(points(1600, [count * SPACING + 60, 40, 60], { size: 0.07, opacity: 0.35, center: [((count - 1) * SPACING) / 2, 4, -8] }));

  let current = null;
  let leaving = null;
  const fly = { from: new THREE.Vector3(), fromLook: new THREE.Vector3(), t: 1, dur: 1.6 };
  const look = new THREE.Vector3();
  let enabled = true;
  let dirty = true;
  let last = performance.now();
  let frames = [];

  function goTo(name, { instant = false } = {}) {
    const next = stations[name] || stations.backup;
    if (next === current) return;
    if (leaving && leaving !== next) leaving.group.visible = false;
    leaving = current;
    fly.from.copy(camera.position);
    fly.fromLook.copy(look);
    fly.t = instant || !current ? 1 : 0;
    current = next;
    current.group.visible = true;
    current.t = reduced ? 30 : 0; // reduced motion: jump to the settled end state
    if (fly.t >= 1) {
      camera.position.copy(current.camPos);
      look.copy(current.camLook);
      if (leaving) leaving.group.visible = false;
      leaving = null;
    }
    sun.position.copy(current.origin).add(new THREE.Vector3(8, 18, 12));
    sun.target.position.copy(current.origin);
    dirty = true;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!enabled || document.hidden || !current) return;
    if (reduced && !dirty) return;

    if (fly.t < 1) {
      fly.t = Math.min(1, fly.t + dt / fly.dur);
      const k = easeInOut(fly.t);
      camera.position.lerpVectors(fly.from, current.camPos, k);
      camera.position.y += Math.sin(k * Math.PI) * 5;
      look.lerpVectors(fly.fromLook, current.camLook, k);
      if (fly.t >= 1 && leaving) {
        leaving.group.visible = false;
        leaving = null;
      }
    } else if (!reduced) {
      // subtle idle drift
      const s = now / 1000;
      camera.position.set(current.camPos.x + Math.sin(s * 0.25) * 0.35, current.camPos.y + Math.sin(s * 0.33) * 0.2, current.camPos.z);
    }
    camera.lookAt(look);

    if (!reduced) current.t += dt;
    current.update(current.t, reduced ? 0 : dt);
    if (leaving && !reduced) leaving.update((leaving.t += dt), dt);
    renderer.render(scene, camera);
    dirty = false;

    // adaptive quality: drop resolution if the laptop struggles
    frames.push(dt);
    if (frames.length >= 90) {
      const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
      frames = [];
      if (avg > 0.024 && pixelRatio > 0.75) {
        pixelRatio = pixelRatio > 1 ? 1 : 0.75;
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(window.innerWidth, window.innerHeight, false);
      }
    }
  }
  requestAnimationFrame(frame);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    dirty = true;
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    enabled = false;
    document.body.classList.add('no3d');
  });

  return {
    goTo,
    setEnabled(on) {
      enabled = on;
      dirty = true;
    },
    get pixelRatio() {
      return pixelRatio;
    },
  };
}
