'use client';
/* /demo-shop-v1: the video tour. One video (config in lib/dome-v1-config.js) plays in short eased moves from stop to stop:
   garden -> hall -> pavilion 1..7 (WordPress products). A wheel gesture, arrow key, swipe, button or dot moves one stop (dots may jump several);
   the video always comes to rest exactly on a stop. Going back plays the reversed copy of the video, so it is just as smooth.
   Speed is ramped (ease in and out) by changing playbackRate every frame, so the video's own timing does not matter. */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { inr } from '../lib/shop.jsx';
import { lenis } from '../lib/motion.js';
import { TOUR } from '../lib/dome-v1-config.js';

const DomeLook = dynamic(() => import('./DomeLook.jsx'), { ssr: false });
const Viewer = dynamic(() => import('../three/Viewer.jsx'), { ssr: false, loading: () => <div className="viewer"><p>Loading 3D view</p></div> });
const ss = (x) => x * x * (3 - 2 * x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/* the 360 picture that belongs to a stop (cube maps in /assets/dome/<station>/) */
const stationOf = (s) => (s.kind === 'start' ? 'e0' : s.kind === 'hall' ? 'hub' : 'p' + s.slot);

export default function DomeShopV1({ items }) {
  const bySlot = {}; items.forEach((p) => { bySlot[p.slot] = p; });
  const stops = TOUR.stops.filter((s) => s.kind !== 'pavilion' || bySlot[s.slot]);
  const last = stops.length - 1;
  const box = useRef(null), vf = useRef(null), vr = useRef(null), st = useRef({ cur: 0, moving: false });
  const [cur, setCur] = useState(0);
  const [moving, setMoving] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(null);
  const [fail, setFail] = useState(false);
  const [look, setLook] = useState(null);                              // { station, grab } while the visitor looks around freely
  const [meta, setMeta] = useState(null);

  /* the site header is hidden once the page is scrolled into the tour (it comes back at the top of the page) */
  useEffect(() => {
    const h = document.documentElement;
    const f = () => h.classList.toggle('dv1-away', window.scrollY > 8);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => { window.removeEventListener('scroll', f); h.classList.remove('dv1-away'); };
  }, []);

  useEffect(() => {
    const A = vf.current, R = vr.current, S = st.current;
    if (!A || !R) return undefined;
    S.exitLook = () => { S.look = false; setLook(null); };
    fetch('/assets/dome/meta.json').then((r) => r.json()).then(setMeta).catch(() => {});
    let dead = false, raf = 0;
    const D = TOUR.duration;
    const tv = (dir, t) => (dir > 0 ? t : D - t);                      // time inside the video that is played for this direction
    const seek = (v, t) => new Promise((res) => {
      if (Math.abs(v.currentTime - t) < 0.02) { res(); return; }
      const done = () => { v.removeEventListener('seeked', done); res(); };
      v.addEventListener('seeked', done); v.currentTime = t;
      setTimeout(done, 1500);
    });
    const show = (v) => { const o = v === A ? R : A; v.classList.remove('off'); o.classList.add('off'); };
    /* only the forward video loads at first; the reversed copy loads the first time the visitor scrolls back */
    A.addEventListener('loadeddata', () => { if (!dead) setReady(true); }, { once: true });
    A.addEventListener('error', () => setFail(true));
    A.load();
    const ensureRev = () => new Promise((res) => {
      if (R.readyState >= 2) { res(); return; }
      R.addEventListener('loadeddata', () => res(), { once: true });
      if (R.preload !== 'auto') { R.preload = 'auto'; R.load(); }
    });
    seek(A, stops[0].t);

    async function travel(target, fast) {
      if (S.moving || S.look || target === S.cur || target < 0 || target > last) return;
      S.moving = true; setMoving(true);
      const dir = target > S.cur ? 1 : -1, v = dir > 0 ? A : R;
      if (dir < 0) await ensureRev();
      const t0 = tv(dir, stops[S.cur].t), t1 = tv(dir, stops[target].t);
      await seek(v, t0); show(v);
      const base = fast ? TOUR.fastSpeed : TOUR.speed, E = TOUR.easeSeconds, start = performance.now();
      await new Promise((resolve) => {
        const tick = () => {
          if (dead) { resolve(); return; }
          const remaining = t1 - v.currentTime, el = (performance.now() - start) / 1000;
          if (remaining <= 0.03) { resolve(); return; }
          const u = Math.min(el / E, remaining / (E * base));
          v.playbackRate = clamp(base * (0.12 + 0.88 * ss(clamp(u, 0, 1))), 0.0625, 8);
          raf = requestAnimationFrame(tick);
        };
        v.playbackRate = base * 0.12;
        v.play().then(() => { raf = requestAnimationFrame(tick); }).catch(() => resolve());
      });
      v.pause(); await seek(v, t1);
      S.cur = target; setCur(target); S.moving = false; setMoving(false);
    }
    S.travel = travel;

    /* input: one wheel gesture = one stop. Trackpad inertia keeps the gesture open, so it cannot trigger a second move. */
    let lastWheel = 0, gesture = false;
    const snap = (rt) => { if (lenis) lenis.scrollTo(window.scrollY + rt, { duration: 0.7, force: true }); else window.scrollBy({ top: rt, behavior: 'smooth' }); };
    const onWheel = (e) => {
      if (S.look) { e.preventDefault(); S.exitLook(); return; }        // scrolling leaves the look-around
      const now = performance.now();
      if (now - lastWheel > 170) gesture = false;
      lastWheel = now;
      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      const inRange = (dir > 0 && S.cur < last) || (dir < 0 && S.cur > 0);
      const rt = el.getBoundingClientRect().top;
      if (Math.abs(rt) > 60 && !S.moving) {                            // tour not filling the screen yet: help the page settle onto it, otherwise let the page scroll
        if (dir > 0 && S.cur === 0 && rt > 0 && rt < window.innerHeight * 0.6) { e.preventDefault(); snap(rt); }
        else if (dir < 0 && S.cur === last && rt < 0 && -rt < window.innerHeight * 0.4) { e.preventDefault(); snap(rt); }
        return;
      }
      if (S.moving || gesture) { if (inRange || S.moving || gesture) e.preventDefault(); return; }
      if (!inRange || Math.abs(e.deltaY) < 8) return;                  // at the ends the page scrolls on as usual
      e.preventDefault(); gesture = true; travel(S.cur + dir, false);
    };
    const onKey = (e) => {
      if (S.look) { if (e.key === 'Escape') S.exitLook(); return; }
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      const r = box.current && box.current.getBoundingClientRect(); if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key) && S.cur < last) { e.preventDefault(); travel(S.cur + 1, false); }
      if (['ArrowUp', 'PageUp'].includes(e.key) && S.cur > 0) { e.preventDefault(); travel(S.cur - 1, false); }
    };
    let ty = null;
    const onTS = (e) => { ty = e.touches[0].clientY; };
    const onTE = (e) => {
      if (S.look || ty === null) return; const dy = ty - e.changedTouches[0].clientY; ty = null;
      if (Math.abs(dy) < 50) return;
      if (dy > 0 && S.cur < last) travel(S.cur + 1, false); else if (dy < 0 && S.cur > 0) travel(S.cur - 1, false);
    };
    const el = box.current;
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTS, { passive: true }); el.addEventListener('touchend', onTE, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      dead = true; cancelAnimationFrame(raf); S.travel = null; S.exitLook = null;
      el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', onTS); el.removeEventListener('touchend', onTE);
      window.removeEventListener('keydown', onKey);
    };
  }, [last]);

  const go = (i, fast) => { const S = st.current; if (S.travel) S.travel(i, fast); };
  // a dot may be several stops away: one continuous fast move
  /* look around: a mouse drag (left or right button) on a resting stop, or the button, opens the 360 picture of that stop */
  const enterLook = (grab) => {
    const S = st.current;
    if (S.moving || S.look || view || !ready) return;
    S.look = true; setLook({ station: stationOf(stops[S.cur]), grab: grab || null });
  };
  const onPD = (e) => {
    if (e.pointerType === 'touch' || (e.target.closest && e.target.closest('button,article,ol,.dv1-modal'))) return;
    st.current.pd = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPM = (e) => {
    const d = st.current.pd;
    if (!d || d.id !== e.pointerId) return;
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 8) return;
    st.current.pd = null; enterLook({ id: e.pointerId, x: e.clientX, y: e.clientY });
  };
  const onPU = () => { st.current.pd = null; };
  const jump = (i) => go(i, Math.abs(i - st.current.cur) > 1);

  if (!items.length || fail) {
    return (
      <section className="dv1-list">
        <h1>{fail ? 'The video could not be shown here' : 'The dome is being set up'}</h1>
        <p>{fail ? 'Your browser could not play the video. The products are listed below.' : 'No demo products were found in the store yet.'}</p>
        <ul>{items.map((p) => <li key={p.id}>{p.name} · {inr(p.price)} {p.model && <button type="button" onClick={() => setView(p)}>View in 3D</button>}</li>)}</ul>
        {view && <Modal p={view} close={() => setView(null)} />}
      </section>
    );
  }

  const s = stops[cur], prod = s.kind === 'pavilion' ? bySlot[s.slot] : null;
  const showUI = ready && !moving && !look;
  return (
    <div className="dv1" ref={box} data-lenis-prevent="" onPointerDown={onPD} onPointerMove={onPM} onPointerUp={onPU} onPointerCancel={onPU} onContextMenu={(e) => e.preventDefault()}>
      <video ref={vf} muted playsInline preload="auto" poster={TOUR.poster} src={TOUR.fwd} aria-label="Walk-through of the dome. Scroll to move." />
      <video ref={vr} className="off" muted playsInline preload="none" src={TOUR.rev} aria-hidden="true" />
      {!ready && <div className="dv1__load"><span>Loading the dome</span></div>}
      {showUI && s.kind === 'start' && (
        <div className="dv1-intro"><small>Demo</small><h1>The Dome of Divine Heritage</h1><p>Scroll to walk in and visit each idol.</p></div>
      )}
      {showUI && s.kind === 'hall' && (
        <div className="dv1-intro"><small>The hall</small><h1>Seven pavilions, one idol each</h1><p>Keep scrolling to visit them.</p></div>
      )}
      {showUI && prod && (
        <div className="dv1-slot" key={s.id}>
          <article className="dv1-card">
            <small>Pavilion {stops.filter((x) => x.kind === 'pavilion').findIndex((x) => x.id === s.id) + 1} of {stops.filter((x) => x.kind === 'pavilion').length}</small>
            <h2>{prod.name}</h2>
            <p>{prod.finish}{prod.height ? ' · ' + prod.height + ' cm' : ''}</p>
            <strong>{inr(prod.price)}</strong>
            {prod.model && <button type="button" onClick={() => setView(prod)}>View in 3D</button>}
          </article>
        </div>
      )}
      {look && <DomeLook key={look.station} station={look.station} meta={meta} grab={look.grab} onFail={() => st.current.exitLook && st.current.exitLook()} />}
      {look && (
        <div className="dv1-lookbar">
          <p>Drag to look all around</p>
          <button type="button" onClick={() => st.current.exitLook && st.current.exitLook()}>Back to the tour</button>
        </div>
      )}
      {ready && !look && (
        <ol className="dv1-dots" aria-label="Stops">
          {stops.map((x, i) => (
            <li key={x.id}><button type="button" className={i === cur ? 'on' : ''} onClick={() => jump(i)}
              aria-label={x.kind === 'start' ? 'Garden entrance' : x.kind === 'hall' ? 'The hall' : 'Pavilion: ' + bySlot[x.slot].name} /></li>
          ))}
        </ol>
      )}
      {ready && !look && (
        <div className="dv1-nav">
          <button type="button" aria-label="Previous stop" disabled={cur === 0 || moving} onClick={() => go(cur - 1, false)}>↑</button>
          <button type="button" aria-label="Next stop" disabled={cur === last || moving} onClick={() => go(cur + 1, false)}>↓</button>
        </div>
      )}
      {showUI && <button type="button" className="dv1-lookbtn" onClick={() => enterLook(null)}>Look around 360</button>}
      {showUI && cur < last && <p className="dv1-hint">{(cur === 0 ? 'Scroll to walk in' : 'Scroll for the next idol') + ' · drag to look around'}</p>}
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
    <div className="dv1-modal" role="dialog" aria-modal="true" aria-label={p.name + ' in 3D'} onClick={close}>
      <div className="dv1-modal__box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="dv1-modal__x" onClick={close} aria-label="Close">×</button>
        <Viewer p={{ model: p.model, cut: p.img }} />
        <h2>{p.name}</h2>
        <p>{p.finish} · {inr(p.price)}</p>
      </div>
    </div>
  );
}
