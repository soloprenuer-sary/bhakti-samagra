'use client';
/* The hero mural rebuilt in Three.js. Each artwork layer is placed exactly where the HTML version
   draws it, then pushed to its own depth, so the window gains real parallax. The HTML stays
   underneath (invisible) for links, screen readers and as the fallback without WebGL. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { reduce, fine } from '../lib/motion.js';

const PAD = 0.3; // extra canvas around the mural, for the peacocks and the tilt
const LAYERS = [
  ['.mural__scene img', -60, 0, { mask: '/assets/art/arch-mask.svg' }],
  ['.mural__idol--l img', 26, 0.55], ['.mural__idol--r img', 26, 0.7],
  ['.mural__idol--c img', 52, 0.4],
  ['.mural__frame', 70, 0.1],
  ['.mural__peacock--l', 105, 0.95], ['.mural__peacock--r', 105, 0.95, { flip: true }],
  ['.mural__lotus--l', 120, 1.05], ['.mural__lotus--r', 120, 1.05]
];

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/* SVG and PNG alike are drawn to a canvas first, so every texture has a real pixel size */
async function texture(el, w, h, opts = {}) {
  const img = await load(el.currentSrc || el.src);
  const k = Math.min(2, window.devicePixelRatio || 1);
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w * k)); c.height = Math.max(2, Math.round(h * k));
  const g = c.getContext('2d');
  if (opts.flip) { g.translate(c.width, 0); g.scale(-1, 1); }
  g.drawImage(img, 0, 0, c.width, c.height);
  if (opts.mask) { g.globalCompositeOperation = 'destination-in'; g.drawImage(await load(opts.mask), 0, 0, c.width, c.height); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* position inside the mural using layout offsets, which ignore CSS transforms */
function box(el, root) {
  let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function useLayers(mural) {
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!mural) return undefined;
    let dead = false, timer;
    const stage = mural.querySelector('.mural__stage');
    async function build() {
      try {
        await Promise.all([...stage.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
        const W = stage.offsetWidth, H = stage.offsetHeight;
        const layers = await Promise.all(LAYERS.map(async ([sel, z, delay, opts]) => {
          const el = stage.querySelector(sel);
          if (!el) return null;
          const b = box(el, stage);
          if (!b.w || !b.h) return null;
          return { key: sel, z, delay, w: b.w, h: b.h, x: b.x + b.w / 2 - W / 2, y: H / 2 - (b.y + b.h / 2), map: await texture(el, b.w, b.h, opts) };
        }));
        if (!dead) setState({ W, H, layers: layers.filter(Boolean) });
      } catch (e) { /* the HTML mural stays visible */ }
    }
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(build, 200); });
    ro.observe(stage);
    return () => { dead = true; clearTimeout(timer); ro.disconnect(); };
  }, [mural]);
  return state;
}

function Motes({ W, H }) {
  const ref = useRef();
  const { positions, dot } = useMemo(() => {
    const positions = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) positions.set([(Math.random() - 0.5) * W * 1.3, (Math.random() - 0.5) * H, -30 + Math.random() * 170], i * 3);
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,236,170,1)'); r.addColorStop(0.35, 'rgba(255,190,80,.7)'); r.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return { positions, dot: new THREE.CanvasTexture(c) };
  }, [W, H]);
  useFrame((_, dt) => {
    const a = ref.current.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let y = a.getY(i) + dt * (8 + (i % 7) * 3);
      if (y > H / 2) y = -H / 2;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(y / 40 + i) * dt * 4);
    }
    a.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial map={dot} size={7} transparent depthWrite={false} opacity={0.85} sizeAttenuation />
    </points>
  );
}

function Scene({ W, H, layers, onReady }) {
  const { camera, size } = useThree();
  const group = useRef();
  const meshes = useRef([]);
  const pointer = useRef({ x: 0, y: 0 });
  const clock = useRef(0);
  const frames = useRef(0);
  const dist = 1200;

  useEffect(() => {
    /* at rest one world unit is one CSS pixel, so the 3D layers line up with the HTML */
    camera.fov = 2 * Math.atan(size.height / 2 / dist) * 180 / Math.PI;
    camera.position.set(0, 0, dist); camera.far = 4000; camera.updateProjectionMatrix();
  }, [camera, size]);
  useEffect(() => {
    if (!fine) return undefined;
    const move = (e) => { pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 }; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame((state, dt) => {
    /* hide the flat artwork only once the 3D copy has been drawn over it */
    if (++frames.current === 3) onReady();
    clock.current += Math.min(dt, 0.05);
    const t = clock.current;
    const idle = fine ? 0 : Math.sin(t * 0.5) * 0.25; // phones have no pointer: sway gently
    const g = group.current;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (pointer.current.x + idle) * 0.34, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.current.y * 0.16, 3, dt);
    layers.forEach((l, i) => {
      const m = meshes.current[i];
      if (!m) return;
      /* starts flat, exactly over the HTML artwork, then the layers part into depth */
      const p = reduce ? 1 : THREE.MathUtils.clamp((t - l.delay) / 1.4, 0, 1);
      const z = l.z * (1 - Math.pow(1 - p, 3));
      const s = (dist - z) / dist; // keeps the same apparent size at depth
      m.position.set(l.x * s, l.y * s, z);
      const sway = l.key.includes('peacock') ? Math.sin(t * 0.9 + (l.key.endsWith('r') ? 3 : 0)) * 0.02 : 0;
      m.rotation.z = sway;
      m.scale.setScalar(s);
    });
  });

  return (
    <group ref={group}>
      {layers.map((l, i) => (
        <mesh key={l.key} ref={(m) => { meshes.current[i] = m; }} renderOrder={l.z}>
          <planeGeometry args={[l.w, l.h]} />
          <meshBasicMaterial map={l.map} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {!reduce && <Motes W={W} H={H} />}
    </group>
  );
}

export default function Mural3D() {
  const [mural, setMural] = useState(null);
  const [webgl] = useState(() => { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); });
  useEffect(() => { setMural(document.getElementById('mural')); }, []);
  const state = useLayers(webgl ? mural : null);
  const ready = useMemo(() => () => mural && mural.classList.add('mural--3d'), [mural]);
  if (!mural || !state) return null;
  return createPortal(
    <div className="mural__gl" aria-hidden="true" style={{ inset: `-${PAD * 100}%` }}>
      <Canvas flat dpr={[1, 2]} gl={{ alpha: true, antialias: true }} style={{ pointerEvents: 'none' }}>
        <Scene {...state} onReady={ready} />
      </Canvas>
    </div>,
    mural.querySelector('.mural__stage')
  );
}
