'use client';
/* Page motion: smooth-scroll resets, the page-change curtain, reveal on scroll and the shared GSAP scroll effects. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger, lenis, reduce, fine } from '../lib/motion.js';

export default function Fx() {
  const pathname = usePathname();
  const curtain = useRef();
  const first = useRef(true);

  useLayoutEffect(() => {
    const hash = window.location.hash;
    const target = hash ? document.querySelector(hash) : null;
    if (lenis) { lenis.resize(); lenis.scrollTo(target || 0, { immediate: true, force: true, offset: target ? -96 : 0 }); }
    if (first.current) { first.current = false; return undefined; }
    if (reduce) return undefined;
    const t = gsap.timeline()
      .set(curtain.current, { display: 'grid', yPercent: 0 })
      .fromTo(curtain.current.firstChild, { scale: 0.6, rotation: -60, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.18 })
      .to(curtain.current, { yPercent: -101, duration: 0.45, ease: 'power3.inOut' })
      .set(curtain.current, { display: 'none' });
    return () => { t.kill(); gsap.set(curtain.current, { display: 'none' }); };
  }, [pathname]);

  useEffect(() => {
    const main = document.getElementById('main');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const watch = () => main.querySelectorAll('.rv:not(.is-in)').forEach((n) => io.observe(n));
    watch();
    /* lists are redrawn on filter and sort: watch the new cards too */
    const mo = new MutationObserver(watch);
    mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  useLayoutEffect(() => {
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      const all = (s) => gsap.utils.toArray(s);
      const through = (trigger) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: 0.6 });

      all('.h2').forEach((h) => gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', yPercent: 40 }, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 1.1, ease: 'power4.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
      all('.divider').forEach((d) => gsap.from(d, { scaleX: 0, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: d, start: 'top 92%', once: true } }));
      if (document.querySelector('.page-hero')) {
        all('.page-hero__gate, .page-hero__photo').forEach((el) => gsap.to(el, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: 0.6 } }));
      }
      /* the repeating bands slide sideways; the pond scene drifts up and down inside its own frame */
      all('.lotus-band').forEach((b) => gsap.fromTo(b, { backgroundPositionX: '0px' }, { backgroundPositionX: '-320px', ease: 'none', scrollTrigger: through(b) }));
      gsap.to('.hdr__edge', { backgroundPositionX: '-1600px', ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      all('.frieze').forEach((b) => gsap.fromTo(b, { backgroundPositionY: '0%' }, { backgroundPositionY: '100%', ease: 'none', scrollTrigger: through(b) }));
      all('.piece .gx, .piece__img').forEach((el) => gsap.fromTo(el, { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: through(el.parentElement) }));
      all('.heritage__mandala img').forEach((el) => gsap.fromTo(el, { rotation: -40, scale: 0.8 }, { rotation: 40, scale: 1.08, ease: 'none', scrollTrigger: through('.heritage') }));

      /* grids arrive in small waves */
      const waves = (selector, vars) => {
        const els = all(selector).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
        if (!els.length) return;
        gsap.set(els, vars);
        ScrollTrigger.batch(els, { start: 'top 94%', once: true, onEnter: (b) => gsap.to(b, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' }) });
      };
      waves('#main .pcard__media .gx', { y: 50, scale: 0.9, opacity: 0 });
      waves('#main .ctiles--lg .ctile', { y: 60, rotation: 2, opacity: 0 });
      waves('#main .motifs > div, #main .voice blockquote, #main .assure li, #main .pdesc > div, #main .doc > *', { y: 36, opacity: 0 });
      waves('.footer__grid > div', { y: 44, opacity: 0 });

      gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [pathname]);

  /* main buttons lean towards the pointer; product frames tilt. One listener covers every page. */
  useEffect(() => {
    if (reduce || !fine) return undefined;
    let button = null, card = null;
    const releaseButton = () => { if (button) gsap.to(button, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, .5)', clearProps: 'transform' }); button = null; };
    const releaseCard = () => { if (card) gsap.to(card.querySelector('.gx'), { rotateX: 0, rotateY: 0, duration: 0.8 }); card = null; };
    const move = (e) => {
      const b = e.target.closest?.('.btn--primary:not(:disabled):not(.btn--block)');
      if (b !== button) releaseButton();
      if (b) { button = b; const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4 }); }
      const c = e.target.closest?.('.pcard');
      if (c !== card) releaseCard();
      if (c && c.querySelector('.gx')) { card = c; const r = c.getBoundingClientRect(); gsap.to(c.querySelector('.gx'), { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 9, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 6, transformPerspective: 800, duration: 0.6 }); }
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointermove', move); releaseButton(); releaseCard(); };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="curtain" ref={curtain} aria-hidden="true"><img src="/assets/art/lotus-mark-light.svg" alt="" width="84" height="84" /></div>
    </>
  );
}
