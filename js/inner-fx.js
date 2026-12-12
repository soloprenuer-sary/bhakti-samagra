/* Divine Heritage – shop + product GSAP: the same scroll language as the homepage */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* scroll progress line */
  var bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = 'position:fixed;left:0;top:0;height:3px;width:100%;z-index:80;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#B8872F,#E3B95A,#B8872F);pointer-events:none';
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: .2 } });

  /* shop hero: text rises, gate settles, mandala turns with scroll */
  if ($('.page-hero')) {
    gsap.from('.page-hero .crumbs, .page-hero h1, .page-hero p, .page-hero .dnav', { y: 26, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity' });
    if ($('#phGate')) gsap.from('#phGate .gx', { scale: .86, opacity: 0, duration: 1.2, ease: 'expo.out', clearProps: 'transform,opacity' });
    gsap.to('.page-hero__in', { yPercent: -8, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* product: photo unveils, details follow */
  if ($('.pdp')) {
    gsap.from('.stage', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power4.out', clearProps: 'clipPath' });
    gsap.from('.thumb', { x: -24, opacity: 0, duration: .6, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity' });
    gsap.from('.pdp__info > *', { y: 24, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' });
    var rb = $('.reviews__box');
    if (rb) gsap.from(rb, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: rb, start: 'top 88%', once: true }, clearProps: 'transform,opacity' });
  }

  /* headings: mask reveal */
  $$('.h2').forEach(function (h) {
    gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', yPercent: 40 }, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true }, onComplete: function () { h.style.clipPath = ''; } });
  });

  /* product cards: cascade in (the shop grid is redrawn on filter and sort) */
  function cards(scope) {
    var fresh = $$('.pcard', scope).filter(function (c) { return !c.dataset.fx; });
    if (!fresh.length) return;
    fresh.forEach(function (c) {
      c.dataset.fx = '1';
      if (!fine) return;
      var f = c.querySelector('.pcard__media .gx'); if (!f) return;
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 5, transformPerspective: 800, duration: .6, ease: 'power2.out' });
      });
      c.addEventListener('mouseleave', function () { gsap.to(f, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }); });
    });
    var media = fresh.map(function (c) { return c.querySelector('.pcard__media'); }).filter(Boolean);
    gsap.set(media, { y: 60, scale: .94, opacity: 0 });
    ScrollTrigger.batch(media, {
      start: 'top 94%', once: true,
      onEnter: function (els) { gsap.to(els, { y: 0, scale: 1, opacity: 1, duration: .9, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity' }); }
    });
  }
  cards(document);
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; cards(document.getElementById('main')); ScrollTrigger.refresh(); });
  });
  var grid = document.getElementById('shopGrid');
  if (grid) mo.observe(grid, { childList: true });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
