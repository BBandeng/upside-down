// Trailer side effects: one small toon-shaded scene per chapter, kept in the margins beside the video.
// Orthographic camera, 1 unit = 1 CSS px, origin at the section's top-left, y down (flipped in the camera).
import * as THREE from 'https://esm.sh/three@0.170.0';

const Q = new URLSearchParams(location.search);
function gpuTier(gl) {
  if (Q.get('gpu') === 'low') return 'low';
  if (Q.get('gpu') === 'high') return 'high';
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info'), r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    if (/NVIDIA|GeForce|RTX|GTX|Radeon RX|Apple M\d/i.test(r)) return 'high';
    if (/Intel|UHD|Iris|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Microsoft Basic/i.test(r)) return 'low';
  } catch (e) {}
  return 'mid';
}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOutBack = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const rnd = (a, b) => a + Math.random() * (b - a);

const INK = 0x1c1a18;
let grad;
function toon(color, opts = {}) {
  if (!grad) { const d = new Uint8Array([90, 175, 255]); grad = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; }
  return new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts });
}
const OUTLINE = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
// mesh + inverted-hull outline
function solid(geo, mat, line = 1.6) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); g.add(m);
  if (line > 0) { geo.computeBoundingSphere(); const o = new THREE.Mesh(geo, OUTLINE); const r = geo.boundingSphere.radius || 1; o.scale.setScalar(1 + line / r); g.add(o); g.userData.outline = o; }
  g.userData.mesh = m; return g;
}

export function createFx(box) {
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  box.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return { chapter() {}, progress() {}, active() {}, resize() {} }; }
  const tier = gpuTier(renderer.getContext()), LOW = tier === 'low';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1 : 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, 1, -2000, 2000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b2a6, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-0.6, 1, 1.4); scene.add(sun);

  let W = 1, H = 1, Y0 = 0, Y1 = 1, zones = [];
  // margins left and right of the player, from the live layout
  function measure() {
    const r = box.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    cam.left = 0; cam.right = W; cam.top = H; cam.bottom = 0; cam.updateProjectionMatrix();
    const sec = box.parentElement, p = sec.querySelector('.player'), toc = document.getElementById('ud-toc');
    if (!p) return;
    const pr = p.getBoundingClientRect(), tr = toc && getComputedStyle(toc).display !== 'none' ? toc.getBoundingClientRect() : null;
    Y0 = Math.max(0, pr.top - r.top - 60); Y1 = Math.min(H, pr.bottom - r.top + 70);
    const L = { x0: 12, x1: pr.left - r.left - 24 }, Rr = { x0: pr.right - r.left + 24, x1: (tr && tr.left > pr.right ? tr.left : r.right) - r.left - 16 };
    zones = [L, Rr].filter((z) => z.x1 - z.x0 > 50).map((z) => ({ ...z, w: z.x1 - z.x0, cx: (z.x0 + z.x1) / 2 }));
  }
  // y is measured downward in page space; flip for three
  const at = (o, x, y, z = 0) => o.position.set(x, H - y, z);

  // ---------- chapter scenes ----------
  const S = {};
  // 1. fog banks at the edges: thick, then thinning out as the chapter goes on
  S.fog = () => {
    const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    const grp = new THREE.Group(), puffs = [];
    const n = LOW ? 26 : 46;
    for (let i = 0; i < n; i++) {
      const edge = i % 3, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: i % 2 ? 0xb9b3aa : 0xa8a198 }));
      const s = rnd(140, 260); m.scale.set(s * 1.3, s, 1);
      const p = { m, edge, ph: Math.random() * 6.28, sp: rnd(6, 16), u: Math.random(), base: rnd(0.28, 0.55) };
      puffs.push(p); grp.add(m);
    }
    return { grp, update(t, k, life) {
      const thick = (1 - k * 0.75) * life;
      for (const p of puffs) {
        const z = zones[p.edge % Math.max(1, zones.length)] || { x0: 0, x1: 160, w: 160, cx: 80 };
        let x, y;
        if (p.edge === 2) { x = (p.u * W + t * p.sp) % (W + 300) - 150; y = Y1 + 30 - Math.sin(t * 0.3 + p.ph) * 20; }
        else { x = z.cx + (p.u - 0.5) * z.w * 0.8 + Math.sin(t * 0.2 + p.ph) * 30; y = Y0 + ((p.u * 3.7 % 1) * (Y1 - Y0) + t * p.sp * 0.6) % (Y1 - Y0); }
        at(p.m, x, y, -50); p.m.material.opacity = p.base * thick * (0.75 + 0.25 * Math.sin(t * 0.5 + p.ph));
      }
    } };
  };
  // 2. whitebox cubes drift up from the bottom
  S.cubes = () => {
    const grp = new THREE.Group(), cubes = [], mat = toon(0xf1efea), mat2 = toon(0xd9d5ce);
    let next = 0;
    return { grp, update(t, k, life, dt) {
      next -= dt;
      if (next <= 0 && life > 0.5 && cubes.length < (LOW ? 8 : 14) && zones.length) {
        next = rnd(0.45, 0.9);
        const z = zones[Math.floor(Math.random() * zones.length)], s = rnd(24, Math.min(58, z.w * 0.32));
        const c = solid(new THREE.BoxGeometry(s, s, s), Math.random() < 0.3 ? mat2 : mat, LOW ? 1.2 : 1.6);
        c.userData = { ...c.userData, x: rnd(z.x0 + s / 2, z.x1 - s / 2), y: Y1 - 20, v: rnd(34, 62), born: t, spin: new THREE.Vector3(rnd(-0.6, 0.6), rnd(-0.8, 0.8), rnd(-0.4, 0.4)), wob: Math.random() * 6 };
        c.rotation.set(Math.random() * 3, Math.random() * 3, 0); grp.add(c); cubes.push(c);
      }
      for (let i = cubes.length - 1; i >= 0; i--) {
        const c = cubes[i], u = c.userData, a = t - u.born;
        u.y -= u.v * dt * (a < 0.6 ? 2.6 : 1);
        at(c, u.x + Math.sin(t + u.wob) * 6, u.y, 0);
        c.rotation.x += u.spin.x * dt; c.rotation.y += u.spin.y * dt; c.rotation.z += u.spin.z * dt;
        c.scale.setScalar(easeOutBack(a / 0.7) * clamp(life * 1.5) * clamp((u.y - Y0 + 20) / 90));
        if (u.y < Y0 - 20 || life <= 0.01) { grp.remove(c); cubes.splice(i, 1); }
      }
    } };
  };
  // 3. orange gears turning in steps
  function gearGeo(R, teeth, depth) {
    const sh = new THREE.Shape(), r0 = R * 0.78, n = teeth * 4;
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4, r = q === 1 || q === 2 ? R : r0; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.26, 0, Math.PI * 2, true); sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 1, curveSegments: 6 }); g.center(); return g;
  }
  S.gears = () => {
    const grp = new THREE.Group(), gears = [], orange = toon(0xb9675c), dark = toon(0x8f8a83);
    zones.forEach((z, zi) => {
      const R1 = Math.min(z.w * 0.3, 60), R2 = R1 * 0.62, R3 = R1 * 0.5;
      const spec = [[R1, 14, 0.2, 1], [R2, 9, 0.2 + (R1 + R2) * 0.92 / (Y1 - Y0), -1], [R3, 8, 0.74, 1]];
      spec.forEach(([R, teeth, fy, dir], i) => {
        const g = solid(gearGeo(R, teeth, 16), i % 2 ? dark : orange, LOW ? 1.2 : 1.6);
        const x = z.cx + (i % 2 ? (zi ? -1 : 1) * R * 0.35 : 0);
        g.userData = { ...g.userData, x, y: Y0 + fy * (Y1 - Y0), R, dir, teeth, born: i * 0.15 };
        g.rotation.x = 0.35; g.rotation.y = zi ? -0.4 : 0.4; grp.add(g); gears.push(g);
      });
    });
    return { grp, update(t, k, life) {
      for (const g of gears) {
        const u = g.userData, a = clamp(t - u.born);
        at(g, u.x, u.y, 0); g.scale.setScalar(easeOutBack(a / 0.6) * life);
        const step = 0.7, n = Math.floor(t / step), f = (t % step) / step, s = n + easeOutBack(clamp(f / 0.35));   // tick… tick…
        g.userData.mesh.rotation.z = u.dir * s * (Math.PI * 2 / u.teeth); if (g.userData.outline) g.userData.outline.rotation.z = g.userData.mesh.rotation.z;
      }
    } };
  };
  // 4. conveyor belts assembled piece by piece, then running
  S.belts = () => {
    const grp = new THREE.Group(), parts = [], boxes = [], belt = toon(0x8f8a83), frame = toon(0xd9d5ce), roll = toon(0xb9675c), crate = toon(0xf1efea);
    const rows = [0.3, 0.68];
    zones.forEach((z, zi) => rows.forEach((fy, ri) => {
      const len = z.w * 0.92, y = Y0 + fy * (Y1 - Y0) + (zi ? 40 : 0), x0 = z.cx - len / 2, seg = 5, sw = len / seg;
      for (let i = 0; i < seg; i++) {
        const p = solid(new THREE.BoxGeometry(sw - 3, 13, 44), belt, 1.2);
        p.userData = { ...p.userData, tx: x0 + sw * (i + 0.5), ty: y, fx: x0 + sw * (i + 0.5) + rnd(-80, 80) * (zi ? -1 : 1), fy: y - rnd(120, 260), born: 0.2 + (ri * seg + i) * 0.12 };
        grp.add(p); parts.push(p);
        const r = solid(new THREE.CylinderGeometry(6, 6, 38, 10), roll, 1.1); r.rotation.x = Math.PI / 2;
        r.userData = { ...r.userData, tx: x0 + sw * i + 3, ty: y + 9, fx: x0 + sw * i, fy: y + rnd(140, 240), born: 0.3 + (ri * seg + i) * 0.12, roller: true }; grp.add(r); parts.push(r);
      }
      const leg = solid(new THREE.BoxGeometry(8, 46, 8), frame, 1.1); leg.userData = { ...leg.userData, tx: x0 + 10, ty: y + 32, fx: x0 + 10, fy: y + 200, born: 0.9 + ri * 0.3 }; grp.add(leg); parts.push(leg);
      const leg2 = solid(new THREE.BoxGeometry(8, 46, 8), frame, 1.1); leg2.userData = { ...leg2.userData, tx: x0 + len - 10, ty: y + 32, fx: x0 + len - 10, fy: y + 200, born: 1 + ri * 0.3 }; grp.add(leg2); parts.push(leg2);
      boxes.push({ x0, len, y, dir: (zi + ri) % 2 ? -1 : 1, items: [] });
    }));
    let last = 0;
    return { grp, update(t, k, life, dt) {
      for (const p of parts) {
        const u = p.userData, a = clamp((t - u.born) / 0.55), e = easeOutBack(a);
        at(p, u.fx + (u.tx - u.fx) * e, u.fy + (u.ty - u.fy) * e, 0); p.scale.setScalar(clamp(a * 3) * life);
        if (u.roller && t > 2.4) p.rotation.y += dt * 5;
      }
      if (t > 2.6 && life > 0.5 && t - last > 1.1) { last = t; for (const b of boxes) { const s = rnd(21, 31), c = solid(new THREE.BoxGeometry(s, s, s), crate, 1.2); c.userData = { ...c.userData, u: 0, s }; grp.add(c); b.items.push(c); } }
      for (const b of boxes) for (let i = b.items.length - 1; i >= 0; i--) {
        const c = b.items[i], u = c.userData; u.u += dt * 0.22;
        const x = b.dir > 0 ? b.x0 + u.u * b.len : b.x0 + b.len - u.u * b.len;
        at(c, x, b.y - 5 - u.s / 2, 4); c.scale.setScalar(easeOutBack(u.u * 6) * life * (u.u > 0.92 ? (1 - u.u) / 0.08 : 1));
        if (u.u >= 1 || life <= 0.01) { grp.remove(c); b.items.splice(i, 1); }
      }
    } };
  };
  // 5. glass gravity tubes, the lab the player falls into
  S.tubes = () => {
    const grp = new THREE.Group(), tubes = [], glass = new THREE.MeshToonMaterial({ color: 0xbfe3df, transparent: true, opacity: 0.32, depthWrite: false, gradientMap: grad || undefined }), cap = toon(0xd9d5ce), glow = new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.85 });
    zones.forEach((z) => {
      const n = Math.max(2, Math.min(3, Math.floor(z.w / 60)));
      for (let i = 0; i < n; i++) {
        const r = rnd(18, Math.min(34, z.w / (n + 0.3) / 2)), h = rnd((Y1 - Y0) * 0.2, (Y1 - Y0) * 0.36), g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true), glass); g.add(body);
        const rim = solid(new THREE.CylinderGeometry(r + 3, r + 3, 8, 24), cap, 1.1); rim.position.y = -h / 2; g.add(rim);
        const top = solid(new THREE.CylinderGeometry(r + 3, r + 3, 8, 24), cap, 1.1); top.position.y = h / 2; g.add(top);
        const light = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 20), glow); light.rotation.x = -Math.PI / 2; light.position.y = -h / 2 + 4.5; g.add(light);
        const line = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(r, r, h, 12, 1, true)), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 })); g.add(line);
        const dots = []; for (let j = 0; j < (LOW ? 3 : 6); j++) { const d = new THREE.Mesh(new THREE.SphereGeometry(rnd(1.5, 3), 6, 6), glow); g.add(d); dots.push({ d, ph: Math.random() * 6, sp: rnd(0.15, 0.35), rr: rnd(0, r * 0.6) }); }
        g.userData = { x: z.x0 + (i + 0.5) * z.w / n + rnd(-6, 6), y: Y0 + rnd(0.25, 0.75) * (Y1 - Y0), h, born: i * 0.35 + Math.random() * 0.4, dots, light };
        grp.add(g); tubes.push(g);
      }
    });
    return { grp, update(t, k, life) {
      for (const g of tubes) {
        const u = g.userData, a = clamp((t - u.born) / 0.8);
        at(g, u.x, u.y, 0); g.scale.set(life, easeOutBack(a) * life, life); g.visible = a > 0;
        u.light.material.opacity = 0.55 + 0.3 * Math.sin(t * 2 + u.x);
        for (const d of u.dots) { const y = ((t * d.sp + d.ph) % 1) * u.h - u.h / 2; d.d.position.set(Math.cos(t + d.ph) * d.rr, y, Math.sin(t + d.ph) * d.rr); }
      }
    } };
  };
  // 6. the final point: structures fall, bounce and break
  S.collapse = () => {
    const grp = new THREE.Group(), bits = [], mats = [toon(0xf1efea), toon(0xd9d5ce), toon(0xb9b2a6)];
    let next = 0;
    const spawn = (x, y, s, vx, vy, small) => {
      const kind = small ? 0 : Math.floor(Math.random() * 3), geo = kind === 0 ? new THREE.BoxGeometry(s, s, s) : kind === 1 ? new THREE.BoxGeometry(s * 2.4, s * 0.45, s * 0.8) : new THREE.CylinderGeometry(s * 0.32, s * 0.32, s * 2, 8);
      const b = solid(geo, mats[Math.floor(Math.random() * 3)], small ? 1 : 1.5);
      b.userData = { ...b.userData, x, y, vx, vy, s, small, rx: rnd(-3, 3), rz: rnd(-3, 3), hit: 0, age: 0 };
      b.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); grp.add(b); bits.push(b);
    };
    return { grp, update(t, k, life, dt) {
      next -= dt;
      if (next <= 0 && life > 0.5 && bits.length < (LOW ? 14 : 30) && zones.length) { next = rnd(0.18, 0.45); const z = zones[Math.floor(Math.random() * zones.length)]; const s = rnd(24, Math.min(56, z.w * 0.36)); spawn(rnd(z.x0 + s, z.x1 - s), Y0 - 80, s, rnd(-20, 20), rnd(0, 60), false); }
      const floor = Y1 - 56;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i], u = b.userData; u.age += dt;
        u.vy += 1500 * dt; u.x += u.vx * dt; u.y += u.vy * dt; b.rotation.x += u.rx * dt; b.rotation.z += u.rz * dt;
        if (u.y > floor - u.s / 2 && u.vy > 0) {
          u.y = floor - u.s / 2; u.vy *= -0.38; u.vx *= 0.7; u.rx *= 0.6; u.rz *= 0.6; u.hit++;
          if (!u.small && u.hit === 1) { for (let j = 0; j < (LOW ? 2 : 4); j++) spawn(u.x, u.y - 4, u.s * rnd(0.25, 0.4), rnd(-140, 140), rnd(-420, -220), true); }
        }
        at(b, u.x, u.y, 0); b.scale.setScalar(clamp(u.age * 8) * (u.hit > 2 ? clamp(1 - (u.age - 1.2) / 0.6) : 1) * life);
        if ((u.hit > 2 && u.age > 1.8) || life <= 0.01 || u.y > Y1 + 100) { grp.remove(b); bits.splice(i, 1); }
      }
    } };
  };

  // ---------- run ----------
  let cur = null, old = null, curKey = null, on = false, prog = 0, last = performance.now(), raf = 0;
  const make = (key) => { measure(); const s = S[key] && S[key](); if (!s) return null; s.t = 0; s.life = 0; s.key = key; scene.add(s.grp); return s; };
  function chapter(key) {
    if (key === curKey) return; curKey = key;
    if (old) { scene.remove(old.grp); dispose(old.grp); }
    old = cur; if (old) old.leaving = true;
    cur = key ? make(key) : null;
    kick();
  }
  function dispose(g) { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  function loop(ms, fixed) {
    raf = 0; const dt = fixed || Math.min(0.05, (ms - last) / 1000); last = ms;
    for (const s of [old, cur]) if (s) {
      s.t += dt; s.life = s.leaving ? Math.max(0, s.life - dt / 0.5) : Math.min(1, s.life + dt / 0.6);
      s.update(s.t, s === cur ? prog : 1, s.life, dt);
    }
    if (old && old.life <= 0) { scene.remove(old.grp); dispose(old.grp); old = null; }
    renderer.render(scene, cam);
    if (!fixed && on && (cur || old)) raf = requestAnimationFrame(loop);
  }
  function kick() { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  box._step = (sec) => { for (let i = 0; i < sec * 60; i++) loop(performance.now(), 1 / 60); };
  box._dbg = () => ({ W, H, Y0, Y1, zones, cur: cur && cur.key, life: cur && cur.life, n: cur && cur.grp.children.length, on, raf, tier });
  return {
    tier,
    chapter,
    progress(p) { prog = clamp(p); },
    active(v) { on = v; if (v) kick(); },
    resize() { measure(); if (cur && curKey) { const k = curKey; curKey = null; if (cur) { scene.remove(cur.grp); dispose(cur.grp); cur = null; } chapter(k); } else renderer.render(scene, cam); },
  };
}
