'use client';
import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import HomeMarkup from '../content/HomeMarkup.jsx';
import { useShop, inr, catUrl } from '../lib/shop.jsx';
import { Gate, ProductCard } from '../components/Cards.jsx';
import { gsap, ScrollTrigger, reduce, fine } from '../lib/motion.js';

import Ribbon from '../components/Ribbon.jsx';

const Mural3D = dynamic(() => import('../three/Mural3D.jsx'), { ssr: false });

const trustIcons = [
  'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
  'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 5 3-5M12 9v11',
  'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  'M2 6h11v10H2zM13 10h5l3 3v3h-8M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  'M4 14v-2a8 8 0 0 1 16 0v2M3 14h4v6H3zM17 14h4v6h-4z'
];
const trust = [
  ['Secure payments', 'Protected checkout with trusted payment partners.'],
  ['Quality craftsmanship', 'Every piece is inspected before it leaves us.'],
  ['Carefully packed', 'Wrapped and cushioned to arrive intact.'],
  ['Reliable shipping', 'Tracked dispatch, with timelines confirmed at checkout.'],
  ['Customer support', 'A real person to help with every question.']
];
const voices = [
  'The detail on the face is remarkable. It has become the centre of our home mandir.',
  'Beautifully finished, and it arrived perfectly packed. A thoughtful gift for the family.',
  'It brings a quiet calm to our prayer corner. The finish looks far more expensive than it is.'
];

function useHomeMotion(ref) {
  useLayoutEffect(() => {
    if (reduce) return undefined;
    let off = () => {};
    const ctx = gsap.context((self) => {
      const $ = self.selector;
      gsap.to('.hero__copy', { yPercent: -12, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.mural', { yPercent: 10, scale: 0.96, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      ScrollTrigger.batch($('.dtile'), {
        start: 'top 90%', once: true,
        onEnter: (els) => els.forEach((el, i) => gsap.timeline({ delay: i * 0.1 })
          .from(el.querySelector('.gx__f'), { scale: 0.86, opacity: 0, duration: 1, ease: 'expo.out' }, 0)
          .from(el.querySelector('.gx__i'), { yPercent: 14, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.15))
      });
      $('.coll__mandala, .coll__ring, .news__mandala').forEach((m) => gsap.to(m, { rotation: 90, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
      $('.coll--hanuman .piece .gx').forEach((g, i) => gsap.from(g, { y: 70 + i * 30, rotation: (i - 1) * 2, opacity: 0, duration: 1.2, clearProps: 'transform,opacity', scrollTrigger: { trigger: g, start: 'top 88%', once: true } }));
      $('.coll--golden .piece .gx').forEach((g, i) => gsap.from(g, { x: i === 0 ? -80 : 80, opacity: 0, duration: 1.3, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.coll--golden', start: 'top 70%', once: true } }));
      gsap.from('.story__gate', { scale: 0.9, rotation: -2, opacity: 0, duration: 1.3, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.story', start: 'top 70%', once: true } });
      gsap.from('.story__steps li', { x: 50, opacity: 0, stagger: 0.18, scrollTrigger: { trigger: '.story__steps', start: 'top 85%', once: true } });
      gsap.from('.trust__icon', { scale: 0.7, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.trust__grid', start: 'top 88%', once: true } });
      /* frames lean towards the pointer */
      if (fine) {
        const cleanups = $('.dtile').map((t) => {
          const f = t.querySelector('.gx');
          const move = (e) => { const r = t.getBoundingClientRect(); gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 10, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 8, transformPerspective: 800, duration: 0.6 }); };
          const leave = () => gsap.to(f, { rotateX: 0, rotateY: 0, duration: 0.8 });
          t.addEventListener('mousemove', move); t.addEventListener('mouseleave', leave);
          return () => { t.removeEventListener('mousemove', move); t.removeEventListener('mouseleave', leave); };
        });
        off = () => cleanups.forEach((c) => c());
      }
    }, ref);
    return () => { off(); ctx.revert(); };
  }, [ref]);
}

/* three.js is the heaviest thing on the site: fetch it last, and not on phones or data-saver */
function useLater() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!fine || window.innerWidth < 981 || navigator.connection?.saveData) return undefined;
    const go = () => (window.requestIdleCallback ? window.requestIdleCallback(() => setReady(true), { timeout: 1500 }) : setTimeout(() => setReady(true), 300));
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, []);
  return ready;
}

export default function Home() {
  const { D, byId, toast } = useShop();
  const ref = useRef();
  useHomeMotion(ref);
  const three = useLater();
  /* the home page names specific pieces; a connected store may not have them */
  let seq = 0;
  const pick = (id) => byId(id) || D.products[seq++ % D.products.length];

  const idol = (id, cls) => { const p = pick(id); return <Link key={cls} className={'mural__idol ' + cls} to={'/product/' + p.id} aria-label={p.name + ', ' + inr(p.price)}><img src={p.cut} alt={p.name + ' sculpture'} /></Link>; };
  const piece = (id, cls = '', n, frame) => {
    const p = pick(id);
    return (
      <Link key={id + cls} className={'piece rv ' + cls} to={'/product/' + p.id} style={{ '--plate': p.plate }} data-n={n}>
        {frame ? <Gate p={p} frame={frame} /> : <span className="piece__img"><img src={p.img} alt={p.name + ' sculpture'} loading="lazy" /></span>}
        <span className="piece__meta"><small>{p.deityLabel}</small><b>{p.name}</b><span>{inr(p.price)}</span></span>
      </Link>
    );
  };

  const slots = {
    ribbon: <Ribbon />,
    idols: [idol('maa-kali', 'mural__idol--l'), idol('panchmukhi-hanuman', 'mural__idol--c'), idol('ayyappa-swamy', 'mural__idol--r')],
    deities: D.deities.slice(0, 8).map((d, i) => {
      const p = pick(d.cover), n = D.products.filter((x) => x.deity === d.key).length;
      return (
        <Link key={d.key} className="dtile rv" style={{ '--d': (i % 4) * 0.08 + 's', '--plate': p.plate }} to={catUrl('deity', d.key)}>
          <Gate p={p} frame={1} /><span className="dtile__name">{d.label}</span><span className="dtile__note">{d.note}{d.note ? ' · ' : ''}{n} {n > 1 ? 'pieces' : 'piece'}</span>
        </Link>
      );
    }),
    mahadev: <>{piece('shiva-mahayogi', 'piece--lg', undefined, 8)}<div className="coll__stack">{piece('nataraja')}{piece('shiva-standing')}</div></>,
    hanuman: ['panchmukhi-hanuman', 'dhyanveer-hanuman', 'ram-rasik-hanuman'].map((id, i) => piece(id, 'piece--gate', ['I', 'II', 'III'][i], 3)),
    goldA: piece('nataraja', 'piece--gate', undefined, 1),
    goldB: piece('murugan-golden', 'piece--gate', undefined, 1),
    best: [...D.products].sort((a, b) => a.best - b.best).slice(0, 8).map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 0.08} />),
    story: (() => { const p = pick('ram-darbar'); return <><Link className="story__gate" to={'/product/' + p.id} aria-label={p.name}><Gate p={p} frame={3} /></Link><figcaption><span>{p.name}</span><span>{inr(p.price)}</span></figcaption></>; })(),
    trust: trust.map(([h, t], i) => <li key={h} className="rv" style={{ '--d': i * 0.08 + 's' }}><span className="trust__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={trustIcons[i]} /></svg></span><h3>{h}</h3><p>{t}</p></li>),
    voices: voices.map((q, i) => <figure key={q} className="voice rv" style={{ '--d': i * 0.1 + 's' }}><blockquote>{q}</blockquote><footer><cite>Customer name, City</cite><span className="sample-tag">Sample</span></footer></figure>)
  };

  /* the converted markup may carry a newsletter form; it sends nothing */
  const submit = (e) => { e.preventDefault(); toast('Thank you. Newsletter sign-up is a demo and nothing was sent.'); e.target.reset(); };

  return (
    <div ref={ref} onSubmit={submit}>
      <HomeMarkup slots={slots} />
      {three && <Mural3D />}
    </div>
  );
}
