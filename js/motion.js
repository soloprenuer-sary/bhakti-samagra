/* Divine Heritage – one motion system: Lenis smooth scrolling driven by GSAP's ticker.
   Loaded before the page animation scripts. Without Lenis or GSAP the page scrolls natively. */
(function () {
  'use strict';
  if (!window.gsap) return;
  gsap.defaults({ ease: 'power3.out', duration: .9 });
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (!window.Lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* wheel and trackpad are eased; touch keeps the phone's own momentum */
  var lenis = new Lenis({ lerp: .1, smoothWheel: true, allowNestedScroll: true, anchors: { offset: -96 } });
  window.__lenis = lenis;
  if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* hold the page still while a drawer, menu or search is open */
  var body = document.body;
  new MutationObserver(function () {
    if (body.classList.contains('is-locked') || body.style.overflow === 'hidden') lenis.stop(); else lenis.start();
  }).observe(body, { attributes: true, attributeFilter: ['class', 'style'] });
})();
