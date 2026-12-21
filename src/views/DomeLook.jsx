'use client';
/* Free look-around for /demo-shop-v1. Shows the 360 picture of the current stop (cube map, 6 faces in /assets/dome/<station>/)
   over the video, and lets the visitor drag to look in any direction (left or right button, finger, arrow keys).
   `station`: e0 (garden), hub (hall) or pN (pavilion N). `grab`: the pointer that started the drag, handed over so the drag carries on. */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const BASE = '/assets/dome/';
const FACES = { px: [[1, 0, 0], [0, 1, 0]], nx: [[-1, 0, 0], [0, 1, 0]], py: [[0, 1, 0], [0, 0, 1]], ny: [[0, -1, 0], [0, 0, -1]], pz: [[0, 0, 1], [0, 1, 0]], nz: [[0, 0, -1], [0, 1, 0]] };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* where the camera starts looking (yaw, pitch, field of view), same as the 360 page */
function aim(id, meta) {
  if (id[0] === 'e') return [0, 0.03, 68];
  if (id === 'hub') return [0, 0.04, 75];
  const st = meta && meta.stations && meta.stations[id];
  const h = st && st.hot && st.hot.find((x) => x.n === +id.slice(1));
  if (!h) return [0, 0.03, 68];
  const d = h.dir;
  return [Math.atan2(-d[0], -d[2]), Math.asin(clamp(d[1], -1, 1)) * 0.5, 62];
}

export default function DomeLook({ station, meta, grab, onReady, onFail }) {
  const box = useRef(null), canvas = useRef(null);

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { onFail && onFail(); return undefined; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(75, 1, 0.01, 10); cam.rotation.order = 'YXZ';
    const [y0, p0, f0] = aim(station, meta);
    let yaw = y0, pitch = p0, ty = y0, tp = p0, fov = f0, dead = false, raf = 0, loaded = 0, last = performance.now(), op = 0;
    const mats = [], texs = [];
    const tl = new THREE.TextureLoader();
    Object.keys(FACES).forEach((f) => {
      const [dd, uu] = FACES[f];
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.006, 2.006), mat);
      m.up.set(uu[0], uu[1], uu[2]); m.position.set(dd[0], dd[1], dd[2]); m.lookAt(0, 0, 0);
      scene.add(m); mats.push(mat);
      tl.load(BASE + station + '/' + f + '.jpg', (t) => {
        if (dead) { t.dispose(); return; }
        t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
        mat.map = t; mat.needsUpdate = true; texs.push(t); renderer.initTexture(t);
        loaded += 1; if (loaded === 6) onReady && onReady();
      }, undefined, () => { if (!dead) onFail && onFail(); });
    });

    const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();

    let drag = false, vy = 0, vp = 0, pid = null, lx = 0, ly = 0;
    const begin = (id, x, y) => { pid = id; drag = true; vy = vp = 0; lx = x; ly = y; };
    const down = (e) => { if (pid !== null) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ } begin(e.pointerId, e.clientX, e.clientY); };
    const move = (e) => {
      if (e.pointerId !== pid) return;
      const per = (cam.fov * Math.PI / 180) / el.clientHeight;
      const dx = (e.clientX - lx) * per, dy = (e.clientY - ly) * per; lx = e.clientX; ly = e.clientY;
      ty += dx; tp += dy; vy = dx * 60; vp = dy * 60;
    };
    const up = (e) => { if (e.pointerId === pid) { pid = null; drag = false; } };
    const key = (e) => {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') ty -= 0.12; if (e.key === 'ArrowRight') ty += 0.12; if (e.key === 'ArrowUp') tp += 0.08; if (e.key === 'ArrowDown') tp -= 0.08;
    };
    const ctx = (e) => e.preventDefault();
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', ctx); window.addEventListener('keydown', key);
    /* the drag that opened the look-around carries on here */
    if (grab) { try { cv.setPointerCapture(grab.id); } catch (_) { /* pointer already released */ } begin(grab.id, grab.x, grab.y); }

    const frame = (now) => {
      if (dead) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag) { ty += vy * dt; tp += vp * dt; vy *= Math.exp(-dt * 3.2); vp *= Math.exp(-dt * 3.2); }
      tp = clamp(tp, -1.45, 1.45);
      const k = drag ? 18 : 9;
      yaw += (ty - yaw) * (1 - Math.exp(-dt * k)); pitch += (tp - pitch) * (1 - Math.exp(-dt * k));
      op = Math.min(1, op + dt * 4);                                   // dissolve in over the video
      if (loaded === 6) mats.forEach((m) => { m.opacity = op; });
      cam.fov = fov; cam.updateProjectionMatrix(); cam.rotation.set(pitch, yaw, 0);
      renderer.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame((t) => { last = t; frame(t); });

    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect();
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up);
      cv.removeEventListener('contextmenu', ctx); window.removeEventListener('keydown', key);
      mats.forEach((m) => m.dispose()); texs.forEach((t) => t.dispose()); scene.children.forEach((c) => c.geometry && c.geometry.dispose());
      renderer.dispose();
    };
  }, [station]);

  return <div className="dv1-look" ref={box}><canvas ref={canvas} aria-label="360 look-around. Drag to look." /></div>;
}
