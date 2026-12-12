/* Divine Heritage – homepage GSAP: scroll storytelling, parallax, hover depth */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var wide = window.matchMedia('(min-width: 821px)');

  /* scroll progress line at the very top */
  var bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = 'position:fixed;left:0;top:0;height:3px;width:100%;z-index:80;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#B8872F,#E3B95A,#B8872F);pointer-events:none';
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: .2 } });

  /* hero: copy drifts up and fades, mural eases away, mouse parallax on the idols */
  gsap.to('.hero__copy', { yPercent: -12, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.mural', { yPercent: 10, scale: .96, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  if (fine) {
    var layers = [['.mural__peacock--l', -26], ['.mural__peacock--r', 26], ['.mural__idol--l', 14], ['.mural__idol--c', 22], ['.mural__idol--r', 14], ['.mural__lotus', -16]];
    var tos = layers.map(function (l) {
      return { dx: gsap.quickTo(l[0], 'x', { duration: .9, ease: 'power3' }), dy: gsap.quickTo(l[0], 'y', { duration: .9, ease: 'power3' }), k: l[1] };
    });
    $('.hero').addEventListener('mousemove', function (e) {
      var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      tos.forEach(function (t) { t.dx(nx * t.k); t.dy(ny * t.k * .6); });
    });
  }

  /* section headings: mask reveal */
  $$('.h2').forEach(function (h) {
    if (h.closest('.hero')) return;
    gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', yPercent: 40 }, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true }, onComplete: function () { h.style.clipPath = ''; } });
  });

  /* deity tiles: frame rises, idol settles, label follows */
  ScrollTrigger.batch('.dtile', {
    start: 'top 90%', once: true,
    onEnter: function (els) {
      els.forEach(function (el, i) {
        var tl = gsap.timeline({ delay: i * .1 });
        tl.from(el.querySelector('.gx__f'), { scale: .86, opacity: 0, duration: 1, ease: 'expo.out' }, 0)
          .from(el.querySelector('.gx__i'), { yPercent: 14, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' }, .15)
          .from(el.querySelectorAll('.dtile__name, .dtile__note'), { y: 16, opacity: 0, duration: .7, stagger: .1, ease: 'power2.out' }, .45);
      });
    }
  });
  if (fine) $$('.dtile').forEach(function (t) {
    var f = t.querySelector('.gx');
    t.addEventListener('mousemove', function (e) {
      var r = t.getBoundingClientRect();
      gsap.to(f, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 6, transformPerspective: 800, duration: .6, ease: 'power2.out' });
    });
    t.addEventListener('mouseleave', function () { gsap.to(f, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }); });
  });

  /* collections: mandalas turn with the scroll, pieces arrive from different directions */
  $$('.coll__mandala, .coll__ring, .news__mandala').forEach(function (m) {
    gsap.to(m, { rotation: 90, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  var mah = $('.coll--mahadev .piece--lg .gx');
  if (mah && wide.matches) gsap.fromTo(mah, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.coll--mahadev', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.coll--hanuman .piece').forEach(function (p, i) {
    var g = p.querySelector('.gx'); if (!g) return;
    gsap.from(g, { y: 70 + i * 30, rotation: (i - 1) * 2, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true }, clearProps: 'transform,opacity' });
  });
  $$('.coll--golden .piece').forEach(function (p, i) {
    var g = p.querySelector('.gx'); if (!g) return;
    gsap.from(g, { x: i === 0 ? -80 : 80, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.coll--golden', start: 'top 70%', once: true }, clearProps: 'transform,opacity' });
  });

  /* bestsellers: cards cascade in */
  ScrollTrigger.batch('#bestGrid .pcard', {
    start: 'top 92%', once: true,
    onEnter: function (els) {
      gsap.from(els.map(function (e) { return e.querySelector('.pcard__media'); }), { y: 60, scale: .94, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  });

  /* story + heritage */
  var sg = $('.story__gate');
  if (sg) gsap.from(sg, { scale: .9, rotation: -2, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.story', start: 'top 70%', once: true }, clearProps: 'transform,opacity' });
  gsap.from('.story__steps li', { x: 50, opacity: 0, duration: .9, stagger: .18, ease: 'power3.out', scrollTrigger: { trigger: '.story__steps', start: 'top 85%', once: true } });
  gsap.fromTo('.heritage__mandala img', { rotation: -40, scale: .8 }, { rotation: 40, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.heritage', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.motifs > div', { y: 40, opacity: 0, duration: .9, stagger: .16, ease: 'power3.out', scrollTrigger: { trigger: '.motifs', start: 'top 85%', once: true } });

  /* trust icons pop, voices lift */
  gsap.from('.trust__icon', { scale: .7, opacity: 0, duration: .8, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.trust__grid', start: 'top 88%', once: true } });
  gsap.from('.voice blockquote', { y: 30, opacity: 0, duration: .9, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: '.voices__grid', start: 'top 85%', once: true } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
