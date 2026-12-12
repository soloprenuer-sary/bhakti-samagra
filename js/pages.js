(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var f = document.querySelector('.ct-form');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = f.checkValidity();
    document.getElementById('ctNote').textContent = ok ? 'Thank you. This demo form does not send anything yet.' : 'Please fill in your name, a valid email and a message.';
  });
  if (reduce || !window.gsap) return;
  gsap.from('.page-hero h1, .page-hero p, .page-hero .crumbs', { opacity: 0, y: 24, duration: .9, stagger: .12, ease: 'power3.out' });
  document.querySelectorAll('[data-fx]').forEach(function (el) {
    var kids = el.dataset.fx === 'stagger' ? el.children : [el];
    gsap.set(kids, { opacity: 0, y: 36 });
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) {
      if (!en.isIntersecting) return; io.unobserve(el);
      gsap.to(kids, { opacity: 1, y: 0, duration: .9, stagger: .14, ease: 'power3.out' });
    }); }, { threshold: .18 });
    io.observe(el);
  });
})();
