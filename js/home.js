/* Divine Heritage – homepage */
(function () {
  'use strict';
  var D = window.DIVINE, V = window.Divine;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var inr = V.inr, byId = V.byId, reduce = V.reduce;

  /* ---------- hero: idols standing in the mural window ---------- */
  function idol(p, cls) {
    return '<a class="mural__idol ' + cls + '" href="product.html?p=' + p.id + '" aria-label="' + p.name + ', ' + inr(p.price) + '"><img src="assets/cutouts/' + p.id + '.png" alt="' + p.name + ' sculpture"></a>';
  }
  $('#muralIdols').innerHTML = idol(byId('maa-kali'), 'mural__idol--l') + idol(byId('panchmukhi-hanuman'), 'mural__idol--c') + idol(byId('ayyappa-swamy'), 'mural__idol--r');

  /* ---------- a temple gate around a photo (a different carved frame per section) ---------- */
  var FR = { cusp: 1, gable: 1, ogee: 8, round: 3, green: 3 };
  function gate(p, shape, ring) {
    var n = FR[ring || shape] || 1, glow = n === 8 ? '#E8F2D0' : n === 3 ? '#FFE9A6' : '#FFE9A6';
    return '<span class="gx" style="--glow:' + glow + '"><span class="gx__w"><img class="gx__i" src="assets/cutouts/' + p.id + '.png" alt="' + p.name + ' sculpture" loading="lazy"></span>' +
      '<img class="gx__f" src="assets/art/gate-frame-' + n + '.svg" alt=""></span>';
  }

  /* ---------- shop by deity ---------- */
  $('#deityGrid').innerHTML = D.deities.slice(0, 8).map(function (d, i) {
    var p = byId(d.cover), n = D.products.filter(function (x) { return x.deity === d.key; }).length;
    return '<a class="dtile rv" style="--d:' + ((i % 4) * .08) + 's;--plate:' + p.plate + '" href="shop.html?deity=' + d.key + '">' +
      gate(p, 'cusp') +
      '<span class="dtile__name">' + d.label + '</span><span class="dtile__note">' + d.note + ' · ' + n + (n > 1 ? ' pieces' : ' piece') + '</span></a>';
  }).join('');

  /* ---------- collections ---------- */
  function piece(p, cls, n, shape, ring) {
    return '<a class="piece rv ' + (cls || '') + '" href="product.html?p=' + p.id + '" style="--plate:' + p.plate + '"' + (n ? ' data-n="' + n + '"' : '') + '>' +
      (shape ? gate(p, shape, ring) : '<span class="piece__img"><img src="' + p.img + '" alt="' + p.name + ' sculpture" loading="lazy"></span>') +
      '<span class="piece__meta"><small>' + p.deityLabel + '</small><b>' + p.name + '</b><span>' + inr(p.price) + '</span></span></a>';
  }
  $('#collMahadev').insertAdjacentHTML('beforeend',
    piece(byId('shiva-mahayogi'), 'piece--lg', null, 'ogee') +
    '<div class="coll__stack">' + piece(byId('nataraja')) + piece(byId('shiva-standing')) + '</div>');
  $('#collHanuman').innerHTML = ['panchmukhi-hanuman', 'dhyanveer-hanuman', 'ram-rasik-hanuman'].map(function (id, i) {
    return piece(byId(id), 'piece--gate', ['I', 'II', 'III'][i], 'round');
  }).join('');
  var gold = $('#collGolden .coll__center');
  gold.insertAdjacentHTML('beforebegin', piece(byId('nataraja'), 'piece--gate', null, 'gable'));
  gold.insertAdjacentHTML('afterend', piece(byId('murugan-golden'), 'piece--gate', null, 'gable'));

  /* ---------- bestselling ---------- */
  $('#bestGrid').innerHTML = D.products.slice().sort(function (a, b) { return a.best - b.best; }).slice(0, 8)
    .map(function (p, i) { return V.card(p, { delay: (i % 4) * .08 }); }).join('');

  /* ---------- story ---------- */
  var ram = byId('ram-darbar');
  $('#storyFrame').innerHTML = '<a class="story__gate" href="product.html?p=' + ram.id + '" aria-label="' + ram.name + '">' + gate(ram, 'cusp', 'green') + '</a>' +
    '<figcaption><span>' + ram.name + '</span><span>' + inr(ram.price) + '</span></figcaption>';

  /* ---------- trust ---------- */
  var tIcons = [
    '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 5 3-5M12 9v11"/>',
    '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    '<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/><path d="M19 20c0 1.5-2 2-5 2"/>'
  ];
  var trust = [
    ['Secure payments', 'Protected checkout with trusted payment partners.'],
    ['Quality craftsmanship', 'Every piece is inspected before it leaves us.'],
    ['Carefully packed', 'Wrapped and cushioned to arrive intact.'],
    ['Reliable shipping', 'Tracked dispatch, with timelines confirmed at checkout.'],
    ['Customer support', 'A real person to help with every question.']
  ];
  $('#trustGrid').innerHTML = trust.map(function (t, i) {
    return '<li class="rv" style="--d:' + (i * .08) + 's"><span class="trust__icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + tIcons[i] + '</svg></span><h3>' + t[0] + '</h3><p>' + t[1] + '</p></li>';
  }).join('');

  /* ---------- voices (placeholders) ---------- */
  var voices = [
    'The detail on the face is remarkable. It has become the centre of our home mandir.',
    'Beautifully finished, and it arrived perfectly packed. A thoughtful gift for the family.',
    'It brings a quiet calm to our prayer corner. The finish looks far more expensive than it is.'
  ];
  $('#voiceGrid').innerHTML = voices.map(function (q, i) {
    return '<figure class="voice rv" style="--d:' + (i * .1) + 's"><blockquote>' + q + '</blockquote><footer><cite>Customer name, City</cite><span class="sample-tag">Sample</span></footer></figure>';
  }).join('');
  V.observe();

  /* ---------- hero entrance (no gate: the mural simply arrives) ---------- */
  if (reduce || !window.gsap) return;
  gsap.ticker.lagSmoothing(0);
  gsap.set('.hero__eyebrow, .hero__text, .hero__cta, .hero__facts', { opacity: 0, y: 22 });
  gsap.set('.hero__title .hl > span', { yPercent: 112 });
  gsap.set('.mural__scene, .mural__frame', { opacity: 0, scale: .96 });
  gsap.set('.mural__idol img', { opacity: 0, y: 60 });
  gsap.set('.mural__peacock, .mural__lotus', { opacity: 0 });
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.hero__eyebrow', { opacity: 1, y: 0, duration: .8 }, 0)
    .to('.hero__title .hl > span', { yPercent: 0, duration: 1.1, stagger: .13 }, .05)
    .to('.hero__text, .hero__cta, .hero__facts', { opacity: 1, y: 0, duration: .9, stagger: .11 }, .55)
    .to('.mural__scene, .mural__frame', { opacity: 1, scale: 1, duration: 1.3 }, .15)
    .to('.mural__idol img', { opacity: 1, y: 0, duration: 1.1, stagger: .14, ease: 'expo.out', onComplete: function () { gsap.set('.mural__idol img', { clearProps: 'opacity,transform' }); } }, .7)
    .to('.mural__peacock, .mural__lotus', { opacity: 1, duration: 1, stagger: .1 }, 1.1);
})();
