'use client';
/* Demo dome shop: one scroll tour with a 360 look-around where it makes sense.
   Scrolling walks the camera in through the garden, pergola, steps and doorway (stations e0..e5), into the hall with the lamp (hub),
   then to pavilion 1, 2, 3 ... in WordPress order (one stop per product).
   In the hall you can drag to look all round (up to the dome too). At a pavilion the product is shown, and a
   "Look around 360" button opens free look from that spot; "Back to the tour" returns to scrolling.
   Pictures: cube-map panoramas from blender_work/scripts/idol/dome_360.py (Shrine_Courtyard_v9).
   Pavilion n <-> WordPress product with attribute Pedestal = n (only 1..7 exist, see lib/demo-dome.js). */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import * as THREE from 'three';
import { inr } from '../lib/shop.jsx';

const Viewer = dynamic(() => import('../three/Viewer.jsx'), { ssr: false, loading: () => <div className="viewer"><p>Loading 3D view</p></div> });

const BASE = '/assets/dome/';
const FACES = { px: [[1, 0, 0], [0, 1, 0]], nx: [[-1, 0, 0], [0, 1, 0]], py: [[0, 1, 0], [0, 0, 1]], ny: [[0, -1, 0], [0, 0, -1]], pz: [[0, 0, 1], [0, 1, 0]], nz: [[0, 0, -1], [0, 1, 0]] };
const ENTRY = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5'];           // garden -> doorway, looking straight ahead
const yawOf = (d) => Math.atan2(-d[0], -d[2]);
const pitchOf = (d) => Math.asin(Math.max(-1, Math.min(1, d[1])));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smoother = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const PLATEAU = 0.12;                                          // rest at a stop, as a share of the segment

/* scroll length of the segment that ends at station id (in screens): short walk-in steps, long moves between pavilions */
const segLen = (idA, idB) => (idB[0] === 'e' ? 0.5 : idB === 'hub' ? 0.8 : idA === 'hub' ? 1.3 : 1.4);
const isDwell = (id) => id === 'e0' || id === 'hub' || id[0] === 'p';

function makeEngine(canvas, box, root, meta, ids, hooks) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(75, 1, 0.01, 10);
  cam.rotation.order = 'YXZ';
  const loader = new THREE.ImageBitmapLoader(); loader.setOptions({ imageOrientation: 'flipY' });   /* decoded off the main thread */
  const cache = new Map(), queue = [];
  const NS = ids.length - 1;
  const lens = []; for (let i = 0; i < NS; i++) lens.push(segLen(ids[i], ids[i + 1]));
  const cum = [0]; lens.forEach((l, i) => cum.push(cum[i] + l));
  const total = cum[NS];
  const hubIdx = ids.indexOf('hub');
  let yaw = 0, pitch = 0.03, fov = 68, ty = 0, tp = 0.03, tf = 68;
  let slow = 0, ready0 = false, drag = false, vy = 0, vp = 0, look = false, dead = false, sp = 0, held = ids[0], aimed = -2, stopNow = -2, last = performance.now();

  function build(id) {
    const group = new THREE.Group(); const mats = []; const texs = [];
    const jobs = Object.keys(FACES).map((f) => {
      const [dd, uu] = FACES[f];
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.006, 2.006), mat);
      m.up.set(uu[0], uu[1], uu[2]); m.position.set(dd[0], dd[1], dd[2]); m.lookAt(0, 0, 0);
      group.add(m); mats.push(mat);
      return new Promise((res, rej) => loader.load(BASE + id + '/' + f + '.jpg', (bmp) => {
        const t = new THREE.Texture(bmp); t.flipY = false; t.needsUpdate = true;
        t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
        mat.map = t; mat.needsUpdate = true; texs.push(t); res();
      }, undefined, rej));
    });
    group.visible = false; scene.add(group);
    const e = { id, group, mats, texs, op: 0, warm: false, up: 0 };
    e.ready = Promise.all(jobs).then(() => { texs.forEach((t) => queue.push([e, t])); });
    return e;
  }
  function ensure(id) { if (!cache.has(id)) cache.set(id, build(id)); return cache.get(id); }
  function drop(id) {
    const e = cache.get(id); if (!e) return;
    scene.remove(e.group); e.mats.forEach((m) => m.dispose()); e.texs.forEach((t) => t.dispose()); e.group.children.forEach((c) => c.geometry.dispose());
    cache.delete(id);
  }

  function size() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size); ro.observe(box); size();

  /* where the camera looks (and how wide) when it rests at a station */
  function aim(id) {
    if (id[0] === 'e') return [0, 0.03, 68];
    if (id === 'hub') return [0, 0.04, 75];
    const d = meta.stations[id].hot.find((h) => h.n === +id.slice(1)).dir;
    return [yawOf(d), pitchOf(d) * 0.5, 62];
  }
  const canDrag = () => look || stopNow === hubIdx;

  function frame(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;

    /* one picture per frame goes to the GPU, so nothing stalls */
    slow = slow * 0.8 + dt * 0.2;
    if (queue.length && (slow < 0.022 || !ready0)) {
      const q = queue.shift();
      if (cache.get(q[0].id) === q[0]) { renderer.initTexture(q[1]); q[0].up += 1; if (q[0].up >= 6) q[0].warm = true; }
    }

    /* scroll -> smoothed progress -> segment k, position f inside it */
    const rect = root.getBoundingClientRect();
    const raw = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight), 0, 1);
    sp += (raw - sp) * (1 - Math.exp(-dt * 4));
    const x = sp * total;
    let k = 0; while (k < NS - 1 && x >= cum[k + 1]) k++;
    const f = clamp((x - cum[k]) / lens[k], 0, 1);
    const idA = ids[k], idB = ids[k + 1];
    const pa = isDwell(idA) ? PLATEAU : 0, pb = isDwell(idB) ? PLATEAU : 0;
    const g = clamp((f - pa) / (1 - pa - pb), 0, 1);
    const b = smoother(g);                                           // one long continuous ease: the dissolve overlaps the whole move

    const need = new Set([idA, idB, ids[k + 2], f < 0.5 ? ids[k - 1] : null, held].filter(Boolean));   /* keep the picture on screen until its replacement is ready */
    need.forEach(ensure);
    [...cache.keys()].forEach((id) => { if (!need.has(id)) drop(id); });
    const A = cache.get(idA), B = cache.get(idB);

    /* pictures: A underneath, B dissolving in; if one is not on the GPU yet, keep the last good one */
    const okA = A.warm, okB = B.warm;
    if (okA && b < 0.01) held = idA; else if (okB && b > 0.99) held = idB;
    cache.forEach((e) => {
      let o = 0;
      if (e === A) o = okA ? 1 : 0; else if (e === B) o = okB ? b : 0;
      if (e.id === held && !(e === A && okA) && !(e === B && okB)) o = 1;
      e.op = o; e.mats.forEach((m) => { m.opacity = o; }); e.group.visible = o > 0.001;
      e.group.renderOrder = e === B ? 2 : e === A ? 1 : 0;
    });

    /* camera: guided along the tour, free to look around in look mode or in the hall */
    const atA = f <= pa && isDwell(idA), atB = f >= 1 - pb && isDwell(idB);
    const s = atA ? k : atB ? k + 1 : -1;
    if (!look) {
      if (s < 0) {
        const [ya, pa2, fa] = aim(idA), [yb, pb2, fb] = aim(idB);
        ty = yaw + wrap(ya + wrap(yb - ya) * b - yaw);
        tp = pa2 + (pb2 - pa2) * b;
        tf = fa + (fb - fa) * b - 8 * Math.sin(Math.PI * b);        // slight push-in while moving
        vy = vp = 0; aimed = -1;
      } else if (s !== aimed) {
        aimed = s; const [ya, pa2, fa] = aim(ids[s]);
        ty = yaw + wrap(ya - yaw); tp = pa2; tf = fa;
      }
    }
    if (s !== stopNow) { stopNow = s; hooks.stop(s); }
    if (!(s < 0 && !look) && !drag) {
      if (!look && s === 0) ty += 0;
      ty += vy * dt; tp += vp * dt; vy *= Math.exp(-dt * 3.2); vp *= Math.exp(-dt * 3.2);
    }
    tp = clamp(tp, -1.45, 1.45);
    const kk = s < 0 && !look ? 3.2 : drag ? 18 : 9;
    yaw += (ty - yaw) * (1 - Math.exp(-dt * kk));
    pitch += (tp - pitch) * (1 - Math.exp(-dt * kk));
    fov += (tf - fov) * (1 - Math.exp(-dt * 4));
    cam.fov = fov; cam.updateProjectionMatrix(); cam.rotation.set(pitch, yaw, 0);
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }

  /* look around: only in the hall, or after pressing "Look around 360" at a pavilion */
  let lx = 0, ly = 0, id0 = null;
  const down = (e) => { if (id0 !== null || !canDrag()) return; id0 = e.pointerId; canvas.setPointerCapture(e.pointerId); drag = true; vy = vp = 0; lx = e.clientX; ly = e.clientY; };
  const move = (e) => {
    if (e.pointerId !== id0) return;
    const per = (cam.fov * Math.PI / 180) / box.clientHeight;
    const dx = (e.clientX - lx) * per, dy = (e.clientY - ly) * per; lx = e.clientX; ly = e.clientY;
    ty += dx; tp += dy; vy = dx * 60; vp = dy * 60;
  };
  const up = (e) => { if (e.pointerId === id0) { id0 = null; drag = false; } };
  const key = (e) => { if (!canDrag() || (e.target && /input|textarea|select/i.test(e.target.tagName))) return; if (e.key === 'ArrowLeft') ty -= 0.12; if (e.key === 'ArrowRight') ty += 0.12; if (e.key === 'ArrowUp') tp += 0.08; if (e.key === 'ArrowDown') tp -= 0.08; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up); window.addEventListener('keydown', key);

  async function start() {
    requestAnimationFrame((t) => { last = t; frame(t); });         /* the loop uploads pictures, one per frame */
    for (const id of [ids[0], ids[1], ids[2]]) { const e = ensure(id); await e.ready; while (!e.warm) await new Promise((r) => setTimeout(r, 30)); }
    ready0 = true;
  }
  return {
    start,
    setLook(v) { look = v; if (!v) { aimed = -2; } else { vy = vp = 0; } },
    dispose() {
      dead = true; ro.disconnect(); window.removeEventListener('keydown', key);
      cache.forEach((e) => { e.mats.forEach((m) => m.dispose()); e.texs.forEach((t) => t.dispose()); });
      renderer.dispose();
    },
    scrollFor(i) { return cum[clamp(i, 0, NS)] / total; }
  };
}

export default function DomeShop({ items }) {
  const live = items.map((p) => p.slot).sort((a, b) => a - b);
  const bySlot = {}; items.forEach((p) => { bySlot[p.slot] = p; });
  const ids = [...ENTRY, 'hub', ...live.map((k) => 'p' + k)];
  const NS = ids.length - 1;
  const hubIdx = ids.indexOf('hub');
  const rootEl = useRef(null), box = useRef(null), canvas = useRef(null), eng = useRef(null);
  const [meta, setMeta] = useState(null);
  const [stop, setStop] = useState(0);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(null);
  const [fail, setFail] = useState(false);
  const [look, setLook] = useState(false);
  const idsKey = ids.join(',');

  useEffect(() => { fetch(BASE + 'meta.json').then((r) => r.json()).then(setMeta).catch(() => setFail(true)); }, []);
  useEffect(() => {
    if (!meta || !canvas.current || live.length < 1) return undefined;
    let e;
    try { e = makeEngine(canvas.current, box.current, rootEl.current, meta, ids, { stop: setStop }); } catch (err) { setFail(true); return undefined; }
    eng.current = e;
    e.start().then(() => setReady(true)).catch(() => setFail(true));
    return () => { e.dispose(); eng.current = null; };
  }, [meta, idsKey]);

  /* look mode freezes the page scroll, so a drag can go in any direction */
  useEffect(() => {
    if (eng.current) eng.current.setLook(look);
    const el = document.documentElement;
    el.style.overflow = look ? 'hidden' : '';
    return () => { el.style.overflow = ''; };
  }, [look]);
  useEffect(() => { if (stop !== hubIdx && !(stop >= 0 && ids[stop] && ids[stop][0] === 'p')) setLook(false); }, [stop]);

  const goStop = (i) => {
    const r = rootEl.current; if (!r || !eng.current) return;
    setLook(false);
    const top = r.getBoundingClientRect().top + window.scrollY, span = r.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * eng.current.scrollFor(i), behavior: 'smooth' });
  };

  if (!items.length || fail || live.length < 1) {
    return (
      <section className="dome-list">
        <h1>{fail ? 'The dome could not be shown here' : 'The dome is being set up'}</h1>
        <p>{fail ? 'Your browser could not start the 3D view. The products are listed below.' : 'No demo products were found in the store yet.'}</p>
        <div className="dome-grid">
          {items.map((p) => (
            <article key={p.id} className="dome-tile">
              {p.thumb && <img src={p.thumb} alt={p.name} loading="lazy" />}
              <h2>{p.name}</h2><p>{p.finish} · {inr(p.price)}</p>
              {p.model && <button type="button" onClick={() => setView(p)}>View in 3D</button>}
            </article>
          ))}
        </div>
        {view && <Modal p={view} close={() => setView(null)} />}
      </section>
    );
  }

  const here = stop >= 0 ? ids[stop] : '';
  const pav = here[0] === 'p' ? +here.slice(1) : 0;
  const prod = pav ? bySlot[pav] : null;
  const dwellIdx = ids.map((id, i) => (isDwell(id) ? i : -1)).filter((i) => i >= 0);
  const pageH = Math.round((ids.slice(0, -1).reduce((s, id, i) => s + segLen(id, ids[i + 1]), 0) + 1) * 100);
  return (
    <div className="dome-scroll" ref={rootEl} style={{ height: pageH + 'svh' }}>
      <div className={'dome360' + (look ? ' is-look' : '')} ref={box}>
        <canvas ref={canvas} className={'dome360__canvas' + (look ? ' look' : '') + (here === 'hub' ? ' free' : '')} aria-label="Walk-through of the dome. Scroll to move." />
        {!ready && <div className="dome360__load"><span>Loading the dome</span></div>}
        {ready && stop === 0 && !look && (
          <div className="dome-intro"><small>Demo</small><h1>The Dome of Divine Heritage</h1><p>Scroll to walk in and visit each idol.</p></div>
        )}
        {ready && here === 'hub' && !look && (
          <div className="dome-intro"><small>The hall</small><h1>Look all around</h1><p>Drag to look, up to the dome too. Keep scrolling to visit the idols.</p></div>
        )}
        {ready && prod && !look && (
          <div className="dome__slot is-on" key={stop}>
            <article className="dome-card">
              <small>Pavilion {live.indexOf(pav) + 1} of {live.length}</small>
              <h2>{prod.name}</h2>
              <p>{prod.finish}{prod.height ? ' · ' + prod.height + ' cm' : ''}</p>
              <strong>{inr(prod.price)}</strong>
              <div className="dome-card__row">
                {prod.model && <button type="button" onClick={() => setView(prod)}>View in 3D</button>}
                <button type="button" className="ghost" onClick={() => setLook(true)}>Look around 360</button>
              </div>
            </article>
          </div>
        )}
        {ready && look && (
          <div className="dome-look">
            <p>Drag to look all around</p>
            <button type="button" onClick={() => setLook(false)}>Back to the tour</button>
          </div>
        )}
        {ready && here === 'hub' && !look && (
          <button type="button" className="dome-lookbtn" onClick={() => setLook(true)}>Look around 360</button>
        )}
        {ready && !look && (
          <ol className="dome-dots" aria-label="Stops">
            {dwellIdx.map((i) => (
              <li key={ids[i]}><button type="button" className={i === stop ? 'on' : ''} onClick={() => goStop(i)}
                aria-label={ids[i] === 'e0' ? 'Garden entrance' : ids[i] === 'hub' ? 'The hall' : 'Pavilion: ' + bySlot[+ids[i].slice(1)].name} /></li>
            ))}
          </ol>
        )}
        {ready && !look && stop >= 0 && stop < hubIdx && <p className="dome-hint">Scroll to walk in</p>}
        {ready && !look && pav > 0 && <p className="dome-hint">Scroll for the next idol</p>}
      </div>
      {view && <Modal p={view} close={() => setView(null)} />}
    </div>
  );
}

function Modal({ p, close }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [close]);
  return (
    <div className="dome-modal" role="dialog" aria-modal="true" aria-label={p.name + ' in 3D'} onClick={close}>
      <div className="dome-modal__box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="dome-modal__x" onClick={close} aria-label="Close">×</button>
        <Viewer p={{ model: p.model, cut: p.img }} />
        <h2>{p.name}</h2>
        <p>{p.finish} · {inr(p.price)}</p>
      </div>
    </div>
  );
}
