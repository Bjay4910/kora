// One lightweight low-poly vignette per slide. Each builder returns:
//   { group, cam: { pos, look }, update(t, dt) }   (t = seconds since the slide was entered)
// Camera pos/look are relative to the group origin. Text sits on the left of the
// slide, so most cameras look slightly left of the subject to push it right.
import * as THREE from 'three';
import { C, mat, glow, mesh, makeBadge, glyphTexture, building, tree, points, easeOut, easeInOut, clamp01 } from './kit.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- 1. campus at dusk lighting up around a phone and laptop ----------
function campus() {
  const g = new THREE.Group();
  const ground = mesh(new THREE.CircleGeometry(34, 24), mat(C.violetSoft), [0, 0, 0], g);
  ground.rotation.x = -Math.PI / 2;
  const path = mesh(new THREE.PlaneGeometry(2.2, 22), mat(C.champagneSoft), [0, 0.01, 2], g);
  path.rotation.x = -Math.PI / 2;

  // buildings in an arc behind the devices
  const blds = [
    [-9, -9, 5, 6, 4], [-3.5, -12, 6, 8, 4], [3, -11, 5, 6.5, 4], [9, -9, 5, 5, 4],
    [13, -4, 4, 4.5, 4], [-13, -4, 4, 5, 4], [6.5, -16, 7, 9, 4],
  ];
  const windows = [];
  for (const [x, z, w, h, d] of blds) {
    const b = building(w, h, d, { roof: h < 8 });
    b.position.set(x, 0, z);
    b.lookAt(0, 0, 4);
    g.add(b);
    const cols = Math.floor(w / 1.1);
    const rows = Math.floor((h - 1) / 1.3);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const v = new THREE.Vector3(-w / 2 + 0.75 + c * ((w - 1.5) / Math.max(1, cols - 1)), 1 + r * 1.3, d / 2 + 0.02);
        windows.push({ local: v, parent: b, delay: rand(0.2, 3.2), lit: Math.random() > 0.2, accent: Math.random() > 0.85 });
      }
  }
  const winGeo = new THREE.PlaneGeometry(0.42, 0.6);
  const winMat = new THREE.MeshBasicMaterial({ color: C.white });
  const inst = new THREE.InstancedMesh(winGeo, winMat, windows.length);
  const m4 = new THREE.Matrix4();
  const off = new THREE.Color(C.violetDeep);
  windows.forEach((w, i) => {
    w.parent.updateMatrix();
    m4.compose(w.local, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)).premultiply(w.parent.matrix);
    inst.setMatrixAt(i, m4);
    inst.setColorAt(i, off);
  });
  g.add(inst);

  for (let i = 0; i < 16; i++) {
    const a = rand(0, Math.PI * 2);
    const r = rand(7, 16);
    const t = tree(rand(1.6, 2.8));
    t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 3);
    if (Math.abs(t.position.x) < 3 && t.position.z > -2) continue;
    g.add(t);
  }

  // laptop + phone at the centre
  const dev = new THREE.Group();
  mesh(new THREE.BoxGeometry(3.2, 0.14, 2.1), mat(C.ink), [0, 0.07, 0], dev);
  const lid = new THREE.Group();
  lid.position.set(0, 0.14, -1.02);
  lid.rotation.x = -0.25;
  mesh(new THREE.BoxGeometry(3.2, 2.1, 0.1), mat(C.ink), [0, 1.05, 0], lid);
  const screenMat = new THREE.MeshBasicMaterial({ color: C.violet });
  mesh(new THREE.PlaneGeometry(2.9, 1.8), screenMat, [0, 1.05, 0.06], lid);
  const lb = makeBadge(0.42);
  lb.position.set(0, 1.05, 0.12);
  lid.add(lb);
  dev.add(lid);
  const phone = new THREE.Group();
  mesh(new THREE.BoxGeometry(0.95, 1.9, 0.12), mat(C.ink), [0, 0, 0], phone);
  const phoneScreen = new THREE.MeshBasicMaterial({ color: C.white });
  mesh(new THREE.PlaneGeometry(0.82, 1.7), phoneScreen, [0, 0, 0.07], phone);
  for (let i = 0; i < 3; i++) mesh(new THREE.PlaneGeometry(0.5, 0.16), new THREE.MeshBasicMaterial({ color: i % 2 ? C.violet : C.line }), [i % 2 ? 0.12 : -0.12, 0.45 - i * 0.32, 0.08], phone);
  phone.position.set(2.4, 1.05, 0.6);
  phone.rotation.set(-0.1, -0.35, 0);
  dev.add(phone);
  dev.position.set(0, 0, 3);
  g.add(dev);

  const lamp = new THREE.PointLight(C.champagne, 0, 16, 1.6);
  lamp.position.set(0, 2.5, 4.5);
  g.add(lamp);
  const stars = points(500, [80, 30, 40], { size: 0.09, opacity: 0.5, color: C.white, center: [0, 22, -18] });
  g.add(stars);

  const col = new THREE.Color();
  const warm = new THREE.Color(C.champagne);
  const accent = new THREE.Color(C.violet);
  return {
    group: g,
    cam: { pos: [1, 6, 24], look: [-7.5, 2.5, 0] },
    update(t) {
      windows.forEach((w, i) => {
        const k = w.lit ? clamp01((t - w.delay) / 0.5) : 0;
        col.copy(off).lerp(w.accent ? accent : warm, k);
        inst.setColorAt(i, col);
      });
      inst.instanceColor.needsUpdate = true;
      const on = easeOut(t / 1.2);
      lamp.intensity = 25 * on * (0.9 + 0.1 * Math.sin(t * 2));
      screenMat.color.setHex(C.violet).multiplyScalar(0.3 + 0.7 * on);
      phoneScreen.color.setHex(C.white).multiplyScalar(0.2 + 0.8 * easeOut((t - 0.4) / 1));
      phone.position.y = 1.05 + Math.sin(t * 1.4) * 0.06;
      stars.rotation.y = t * 0.004;
    },
  };
}

// ---------- 2. problem: floating app windows + "one number only" cubes ----------
function problem() {
  const g = new THREE.Group();
  const wins = [];
  const panelMat = mat(C.lilac);
  const barMat = mat(C.violetSoft);
  for (let i = 0; i < 9; i++) {
    const w = new THREE.Group();
    const W = rand(2.4, 3.6), H = W * 0.65;
    mesh(new THREE.BoxGeometry(W, H, 0.08), panelMat, [], w);
    mesh(new THREE.BoxGeometry(W, 0.3, 0.1), barMat, [0, H / 2 - 0.15, 0.01], w);
    for (let k = 0; k < 3; k++) mesh(new THREE.CircleGeometry(0.06, 8), mat(k === 0 ? C.champagne : C.inkMuted), [-W / 2 + 0.2 + k * 0.18, H / 2 - 0.15, 0.07], w);
    w.position.set(rand(-1, 12), rand(-4, 4.5), rand(-8, -1));
    w.rotation.set(rand(-0.2, 0.2), rand(-0.5, 0.1), rand(-0.1, 0.1));
    w.userData = { y: w.position.y, s: rand(0.4, 0.9), p: rand(0, 6) };
    g.add(w);
    wins.push(w);
  }
  const cubes = [];
  for (let i = 0; i < 5; i++) {
    const tex = glyphTexture(String(i + 1));
    const c = mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), [rand(0, 10), rand(-3.5, 3.5), rand(-3, 1.5)], g);
    c.userData = { y: c.position.y, r: rand(0.2, 0.5), p: rand(0, 6) };
    cubes.push(c);
  }
  g.add(points(200, [30, 16, 14], { size: 0.05, opacity: 0.4, center: [4, 0, -5] }));
  return {
    group: g,
    cam: { pos: [0, 0, 13], look: [-4.5, 0, 0] },
    update(t) {
      for (const w of wins) w.position.y = w.userData.y + Math.sin(t * w.userData.s + w.userData.p) * 0.25;
      for (const c of cubes) {
        c.rotation.x = t * c.userData.r + c.userData.p;
        c.rotation.y = t * c.userData.r * 0.8;
        c.position.y = c.userData.y + Math.sin(t * 0.7 + c.userData.p) * 0.3;
      }
    },
  };
}

// ---------- 3. meet: "K" badge stepping out of a chat bubble ----------
function meet() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const W = 5.2, H = 3.4, R = 0.9;
  s.moveTo(-W / 2 + R, -H / 2);
  s.lineTo(-W / 2 + 1.6, -H / 2);
  s.lineTo(-W / 2 + 0.7, -H / 2 - 1.1);
  s.lineTo(-W / 2 + 2.4, -H / 2);
  s.lineTo(W / 2 - R, -H / 2);
  s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R);
  s.lineTo(W / 2, H / 2 - R);
  s.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2);
  s.lineTo(-W / 2 + R, H / 2);
  s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R);
  s.lineTo(-W / 2, -H / 2 + R);
  s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2);
  const bubble = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1, curveSegments: 5 }), mat(C.white), [0, 0, -0.25], g);
  const dots = [0, 1, 2].map((i) => mesh(new THREE.SphereGeometry(0.26, 10, 8), mat(C.lilac), [-0.9 + i * 0.9, 0, 0.45], g));
  const badge = makeBadge(1.05);
  g.add(badge);
  const sparks = points(120, [10, 8, 6], { size: 0.07, opacity: 0.6, center: [2, 1, 0] });
  g.add(sparks);
  g.position.x = 1;
  return {
    group: g,
    cam: { pos: [0, 0.6, 17], look: [-5, 0.6, 0] },
    update(t) {
      const k = easeInOut(clamp01((t - 0.5) / 1.6));
      badge.position.set(k * 2.4, k * 2, 0.1 + k * 2.2);
      badge.scale.setScalar(0.55 + k * 0.6);
      badge.rotation.y = (1 - k) * Math.PI * 2 + Math.sin(t * 0.8) * 0.25 * k;
      badge.position.y += Math.sin(t * 1.5) * 0.12 * k;
      dots.forEach((d, i) => {
        d.position.y = Math.max(0, Math.sin(t * 5 - i * 0.7)) * 0.25 * (1 - k * 0.7);
        d.material = k > 0.9 && i === 1 ? mat(C.champagne) : mat(C.lilac);
      });
      bubble.rotation.y = Math.sin(t * 0.5) * 0.06;
      sparks.rotation.z = t * 0.03;
    },
  };
}

// ---------- 4. six orbiting islands ----------
function islands() {
  const g = new THREE.Group();
  const hub = makeBadge(1.1);
  hub.position.y = 1.6;
  g.add(hub);
  mesh(new THREE.CylinderGeometry(1.4, 1.8, 0.6, 8), mat(C.lilac), [0, 0.2, 0], g);
  const ring = new THREE.Group();
  g.add(ring);
  const props = [
    (p) => { for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.9 - i * 0.1, 0.18, 0.6), mat(i % 2 ? C.white : C.violet), [0, 0.35 + i * 0.19, 0], p); },
    (p) => { const b = mesh(new THREE.SphereGeometry(0.45, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.white), [0, 0.25, 0], p); b.rotation.x = Math.PI; b.position.y = 0.7; },
    (p) => { const b = building(0.9, 1, 0.8, { color: C.white, roofColor: C.violet }); b.position.y = 0.25; p.add(b); },
    (p) => { const b = building(0.7, 0.8, 0.7, { color: C.mist, roofColor: C.champagne }); b.position.set(-0.2, 0.25, 0); p.add(b); const t = tree(1); t.position.set(0.45, 0.25, 0.2); p.add(t); },
    (p) => { mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 5), mat(C.inkMuted), [0, 0.95, 0], p); const f = mesh(new THREE.BoxGeometry(0.6, 0.35, 0.04), mat(C.champagne), [0.3, 1.45, 0], p); f.userData.flag = true; },
    (p) => { for (let i = 0; i < 3; i++) { mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.45, 6), mat(i === 1 ? C.violet : C.mint), [-0.35 + i * 0.35, 0.5, 0], p); mesh(new THREE.SphereGeometry(0.13, 8, 6), mat(C.champagneSoft), [-0.35 + i * 0.35, 0.85, 0], p); } },
  ];
  const isles = props.map((prop, i) => {
    const p = new THREE.Group();
    mesh(new THREE.CylinderGeometry(1.25, 1.05, 0.45, 7), mat(i % 2 ? C.champagneSoft : C.violetSoft), [0, 0, 0], p);
    const rock = mesh(new THREE.ConeGeometry(1.05, 1.6, 7), mat(C.lilac), [0, -1.02, 0], p);
    rock.rotation.x = Math.PI;
    prop(p);
    const a = (i / 6) * Math.PI * 2;
    p.position.set(Math.cos(a) * 5.4, 0, Math.sin(a) * 5.4);
    p.userData.p = i;
    ring.add(p);
    return p;
  });
  g.add(points(220, [26, 12, 26], { size: 0.06, opacity: 0.5, center: [0, 2, 0] }));
  return {
    group: g,
    cam: { pos: [0, 10, 23], look: [-8.5, 0, 0] },
    update(t) {
      ring.rotation.y = t * 0.12;
      isles.forEach((p) => {
        p.position.y = Math.sin(t * 0.9 + p.userData.p) * 0.3;
        p.rotation.y = -ring.rotation.y;
      });
      hub.rotation.y = Math.sin(t * 0.6) * 0.5;
      hub.position.y = 1.6 + Math.sin(t * 1.2) * 0.12;
    },
  };
}

// ---------- 5. snowy campus with a glowing alert ----------
function snow() {
  const g = new THREE.Group();
  const ground = mesh(new THREE.CircleGeometry(30, 20), mat(C.snow), [], g);
  ground.rotation.x = -Math.PI / 2;
  const blds = [[-7, -8, 5, 5], [-1, -11, 6, 7], [6, -9, 5, 5.5], [11, -4, 4, 4]];
  for (const [x, z, w, h] of blds) {
    const b = building(w, h, 4, { roof: false, color: C.lilac });
    mesh(new THREE.BoxGeometry(w + 0.3, 0.35, 4.3), mat(C.snow), [0, h + 0.17, 0], b);
    for (let i = 0; i < Math.floor(w / 1.2); i++) mesh(new THREE.PlaneGeometry(0.45, 0.6), new THREE.MeshBasicMaterial({ color: Math.random() > 0.4 ? C.champagne : C.violetDeep }), [-w / 2 + 0.8 + i * 1.2, h * 0.55, 2.01], b);
    b.position.set(x, 0, z);
    g.add(b);
  }
  for (let i = 0; i < 12; i++) {
    const t = tree(rand(1.5, 2.6), C.mist);
    t.position.set(rand(-14, 14), 0, rand(-6, 6) - 2);
    if (Math.abs(t.position.x - 2) < 3 && t.position.z > -4) continue;
    g.add(t);
  }
  // blue light call poles
  for (const [x, z] of [[-5, 0], [8, 1.5], [-10, -3]]) {
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 6), mat(C.inkMuted), [x, 1.2, z], g);
    mesh(new THREE.SphereGeometry(0.2, 8, 6), glow(C.violet, 2.2), [x, 2.5, z], g);
  }
  // alert beacon (champagne: emergency red is kept for the emergency button and screen)
  const beacon = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.4, 6), mat(C.inkMuted), [0, 1.7, 0], beacon);
  const bulb = mesh(new THREE.IcosahedronGeometry(0.55, 1), glow(C.champagne, 1.4), [0, 3.7, 0], beacon);
  const ringMat = new THREE.MeshBasicMaterial({ color: C.champagne, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  const rings = [0, 1].map(() => {
    const r = mesh(new THREE.RingGeometry(0.7, 0.85, 32), ringMat.clone(), [0, 3.7, 0], beacon);
    return r;
  });
  const light = new THREE.PointLight(C.champagne, 18, 14, 1.6);
  light.position.set(0, 3.7, 0.5);
  beacon.add(light);
  beacon.position.set(3, 0, -1);
  g.add(beacon);

  const N = 1200;
  const flakes = points(N, [36, 18, 22], { size: 0.11, opacity: 0.7, color: C.violetSoft, center: [2, 8, -2] });
  const speeds = Float32Array.from({ length: N }, () => rand(0.6, 1.4));
  g.add(flakes);
  return {
    group: g,
    cam: { pos: [-1, 4, 17], look: [-6.5, 2.4, 0] },
    update(t, dt) {
      const p = flakes.geometry.attributes.position;
      for (let i = 0; i < N; i++) {
        let y = p.getY(i) - speeds[i] * dt * 1.4;
        if (y < 0) y += 18;
        p.setY(i, y);
        p.setX(i, p.getX(i) + Math.sin(t + i) * dt * 0.15);
      }
      p.needsUpdate = true;
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      bulb.material.emissiveIntensity = 0.8 + pulse * 0.8;
      light.intensity = 10 + pulse * 18;
      rings.forEach((r, i) => {
        const k = ((t * 0.6 + i * 0.5) % 1);
        r.scale.setScalar(1 + k * 3);
        r.material.opacity = 0.7 * (1 - k);
      });
    },
  };
}

// ---------- 6. demo: soft stage behind the device frames ----------
function demo() {
  const g = new THREE.Group();
  const plat = mesh(new THREE.CylinderGeometry(7, 7.5, 0.4, 32), mat(C.stage), [3, -4.5, -3], g);
  const ring = mesh(new THREE.TorusGeometry(7.1, 0.06, 6, 64), glow(C.champagne, 1), [3, -4.25, -3], g);
  ring.rotation.x = Math.PI / 2;
  const shapes = [];
  for (let i = 0; i < 9; i++) {
    const geo = i % 3 === 0 ? new THREE.IcosahedronGeometry(rand(0.4, 0.8), 0) : i % 3 === 1 ? new THREE.OctahedronGeometry(rand(0.4, 0.7), 0) : new THREE.TetrahedronGeometry(rand(0.5, 0.8), 0);
    const m = mesh(geo, mat(i % 2 ? C.violet : C.champagne), [rand(-6, 12), rand(-3, 5), rand(-9, -3)], g);
    m.userData = { y: m.position.y, r: rand(0.1, 0.4), p: rand(0, 6) };
    shapes.push(m);
  }
  g.add(points(260, [30, 16, 12], { size: 0.06, opacity: 0.45, center: [3, 0, -6] }));
  return {
    group: g,
    cam: { pos: [0, 0.5, 13], look: [-1, 0, 0] },
    update(t) {
      plat.rotation.y = t * 0.05;
      for (const s of shapes) {
        s.rotation.x = t * s.userData.r;
        s.rotation.y = t * s.userData.r * 1.3;
        s.position.y = s.userData.y + Math.sin(t * 0.6 + s.userData.p) * 0.35;
      }
    },
  };
}

// ---------- 7. network of connectors with travelling pulses ----------
function network() {
  const g = new THREE.Group();
  const core = makeBadge(0.9);
  core.position.set(0, 0, 0);
  g.add(core);
  const engine = mesh(new THREE.IcosahedronGeometry(0.9, 0), mat(C.violetDeep), [4, 0.4, -1], g);
  const nodes = [];
  for (let i = 0; i < 10; i++) {
    const a = -1.1 + (i / 9) * 2.2;
    const n = mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), mat(i % 2 ? C.white : C.champagne), [4 + Math.cos(a) * 5.5, Math.sin(a) * 4.5, -1 + Math.sin(i) * 1.5], g);
    nodes.push(n);
  }
  const student = mesh(new THREE.SphereGeometry(0.5, 10, 8), mat(C.mint), [-4, 0, 0.5], g);
  const segs = [[student.position, core.position], [core.position, engine.position], ...nodes.map((n) => [engine.position, n.position])];
  const lineGeo = new THREE.BufferGeometry().setFromPoints(segs.flat());
  g.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: C.lilac, transparent: true, opacity: 0.8 })));
  const pulses = segs.map((s, i) => ({ s, m: mesh(new THREE.SphereGeometry(0.1, 6, 4), glow(i < 2 ? C.champagne : C.violet, 1.2), [], g), o: Math.random() }));
  g.position.set(5, 1, -2);
  return {
    group: g,
    cam: { pos: [-1, 0.5, 15], look: [-1, 0, 0] },
    update(t) {
      for (const p of pulses) {
        const k = (t * 0.45 + p.o) % 1;
        p.m.position.lerpVectors(p.s[0], p.s[1], k);
      }
      engine.rotation.y = t * 0.4;
      engine.rotation.x = t * 0.2;
      core.rotation.y = Math.sin(t * 0.7) * 0.4;
      nodes.forEach((n, i) => (n.rotation.y = t * 0.3 + i));
    },
  };
}

// ---------- 8. growth: coin stacks and a "$5" coin ----------
function growth() {
  const g = new THREE.Group();
  const coinGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.16, 18);
  const stacks = [];
  for (let s = 0; s < 5; s++) {
    const st = new THREE.Group();
    const n = 1 + s * 2;
    for (let i = 0; i < n; i++) mesh(coinGeo, mat(i % 2 ? C.white : C.champagneSoft), [rand(-0.04, 0.04), 0.08 + i * 0.17, rand(-0.04, 0.04)], st);
    st.position.set(0 + s * 1.3, -0.6, -4 - s * 0.3);
    st.userData.n = n;
    g.add(st);
    stacks.push(st);
  }
  const face = glyphTexture('$5');
  const coin = new THREE.Group();
  const rim = mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.3, 32), mat(C.champagne), [], coin);
  rim.rotation.x = Math.PI / 2;
  const faceMat = new THREE.MeshBasicMaterial({ map: face });
  mesh(new THREE.CircleGeometry(1.45, 32), faceMat, [0, 0, 0.16], coin);
  const back = mesh(new THREE.CircleGeometry(1.45, 32), faceMat, [0, 0, -0.16], coin);
  back.rotation.y = Math.PI;
  coin.position.set(1.6, 3.2, 0);
  g.add(coin);
  g.add(points(200, [24, 14, 12], { size: 0.06, opacity: 0.45, center: [2, 0, -4] }));
  return {
    group: g,
    cam: { pos: [0, 0.5, 18], look: [-7, 0.5, 0] },
    update(t) {
      stacks.forEach((st, i) => (st.scale.y = easeOut((t - i * 0.18) / 0.9) || 0.001));
      coin.rotation.y = Math.sin(t * 0.8) * 0.5;
      coin.position.y = 3.2 + Math.sin(t * 1.2) * 0.2;
    },
  };
}

// ---------- 9. trust: shield with check ----------
function shield() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, 2.4);
  s.lineTo(2, 1.7);
  s.lineTo(2, 0);
  s.quadraticCurveTo(1.8, -1.9, 0, -2.7);
  s.quadraticCurveTo(-1.8, -1.9, -2, 0);
  s.lineTo(-2, 1.7);
  s.closePath();
  const sh = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1, curveSegments: 6 }), mat(C.violet), [], g);
  const check = new THREE.Group();
  mesh(new THREE.BoxGeometry(0.4, 1.2, 0.3), mat(C.white), [-0.55, -0.15, 0], check).rotation.z = 0.8;
  mesh(new THREE.BoxGeometry(0.4, 2.3, 0.3), mat(C.white), [0.45, 0.25, 0], check).rotation.z = -0.65;
  check.position.set(0, -0.1, 0.8);
  g.add(check);
  const orbit = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    mesh(new THREE.OctahedronGeometry(0.22, 0), mat(i % 2 ? C.champagne : C.mint), [Math.cos(a) * 3.6, Math.sin(a) * 0.5, Math.sin(a) * 3.6], orbit);
  }
  g.add(orbit);
  g.add(points(200, [24, 14, 12], { size: 0.06, opacity: 0.45, center: [0, 0, -4] }));
  g.position.x = 1;
  return {
    group: g,
    cam: { pos: [0, 0.5, 16], look: [-5.5, 0, 0] },
    update(t) {
      const k = easeOut(t / 1.2);
      sh.rotation.y = Math.sin(t * 0.6) * 0.3;
      check.rotation.y = sh.rotation.y;
      check.scale.setScalar(0.01 + 0.99 * easeOut((t - 0.5) / 0.7));
      orbit.rotation.y = t * 0.3;
      orbit.scale.setScalar(k || 0.001);
    },
  };
}

// ---------- 10. road: rising stepping stones with a hopping badge ----------
function road() {
  const g = new THREE.Group();
  const stones = [];
  for (let i = 0; i < 5; i++) {
    const st = mesh(new THREE.CylinderGeometry(1, 1.15, 0.4, 8), mat(i === 2 ? C.violet : i === 4 ? C.champagne : C.lilac), [-6 + i * 3.3, -3 + i * 1.1, -2 - i * 0.6], g);
    stones.push(st);
  }
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 5), mat(C.inkMuted), [7.2, 2.4, -4.4], g);
  const flag = mesh(new THREE.BoxGeometry(0.9, 0.5, 0.04), mat(C.champagne), [7.65, 3.1, -4.4], g);
  const hopper = makeBadge(0.45);
  g.add(hopper);
  g.add(points(220, [30, 16, 14], { size: 0.06, opacity: 0.45, center: [0, 0, -5] }));
  return {
    group: g,
    cam: { pos: [0, 0, 15], look: [0, 0, 0] },
    update(t) {
      const cyc = (t * 0.7) % 5;
      const i = Math.floor(cyc), f = cyc - i;
      const a = stones[i].position, b = stones[Math.min(4, i + 1)].position;
      const hop = i < 4 ? f : 0;
      hopper.position.lerpVectors(a, b, easeInOut(hop));
      hopper.position.y += 0.75 + Math.sin(hop * Math.PI) * 1.2;
      hopper.rotation.y = t * 1.5;
      flag.rotation.y = Math.sin(t * 3) * 0.2;
    },
  };
}

// ---------- backups: calm grid and dust ----------
function backup() {
  const g = new THREE.Group();
  const grid = new THREE.GridHelper(60, 30, C.lilac, C.violetSoft);
  grid.position.y = -4;
  g.add(grid);
  const dust = points(300, [40, 16, 20], { size: 0.06, opacity: 0.4 });
  g.add(dust);
  return {
    group: g,
    cam: { pos: [0, 2, 14], look: [0, 0, 0] },
    update(t) {
      dust.rotation.y = t * 0.01;
    },
  };
}

export const SCENES = { campus, problem, meet, islands, snow, demo, network, growth, shield, road, backup };
