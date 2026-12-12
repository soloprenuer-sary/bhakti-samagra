/* Divine Heritage – three alternative homepage layouts (previews) */
(function () {
  'use strict';
  var D = window.DIVINE, V = window.Divine;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var inr = V.inr, byId = V.byId, off = V.off;
  var layout = document.body.dataset.layout;
  var root = $('#lay');
  var SHAPES = ['cusp', 'ogee', 'round', 'gable'];

  function gate(p, shape, scene) {
    var win = scene
      ? '<img class="scene" src="assets/art/mural-scene.svg" alt=""><img class="cut" src="assets/cutouts/' + p.id + '.png" alt="' + p.name + ' sculpture">'
      : '<img src="' + p.img + '" alt="' + p.name + ' sculpture" loading="lazy">';
    return '<span class="gate-wrap"><span class="gate gate--' + shape + '"><span class="gate__win" style="--plate:' + p.plate + '">' + win + '</span>' +
      '<img class="gate__ring" src="assets/art/ring-' + shape + '.svg" alt=""></span></span>';
  }
  function fig(p, shape, scene) {
    return '<figure class="fig"><a href="product.html?p=' + p.id + '">' + gate(p, shape, scene) +
      '<figcaption><small>' + p.deityLabel + '</small><b>' + p.name + '</b><span>' + inr(p.price) + '</span></figcaption></a></figure>';
  }
  var P = byId;
  var best = D.products.slice().sort(function (a, b) { return a.best - b.best; });

  /* ---------- A · Gateway Hall: a symmetrical arcade of different gates ---------- */
  function renderA() {
    var feats = [['shiva-mahayogi', 'ogee'], ['panchmukhi-hanuman', 'cusp'], ['ram-darbar', 'round']];
    root.innerHTML =
      '<section class="la-hero"><div class="wrap la-hero__top"><span class="lay-name">Layout A · Gateway Hall</span>' +
      '<h1>Where Divinity Meets <em>Timeless</em> Artistry</h1><p>Discover exquisite expressions of devotion, handcrafted to bring grace, beauty and serenity into your sacred spaces.</p>' +
      '<div style="display:flex;gap:1.6rem;flex-wrap:wrap;justify-content:center"><a class="btn btn--primary" href="shop.html">Explore the collection</a><a class="link-arrow" href="#hall">Enter the hall</a></div></div>' +
      '<div class="la-arcade">' + fig(P('vighnaharta-ganesha'), 'round') + fig(P('shiva-mahayogi'), 'ogee') + fig(P('panchmukhi-hanuman'), 'cusp', true) + fig(P('maa-kali'), 'ogee') + fig(P('krishna-shyamsundar'), 'round') + '</div>' +
      '<div class="la-plinth"></div></section><div class="frieze" aria-hidden="true"></div>' +
      '<section class="la-hall dark on-dark" id="hall"><div class="wrap"><header class="sec-head"><span class="eyebrow">The hall of forms</span><h2 class="h2">Three gates, <em>three devotions</em></h2></header><div class="la-feats">' +
      feats.map(function (f) {
        var p = P(f[0]);
        return '<article class="la-feat">' + gate(p, f[1]) + '<h3>' + p.name + '</h3><p>' + p.desc + '</p><span class="price">' + inr(p.price) + '<s>' + inr(p.mrp) + '</s></span><button class="btn btn--light" type="button" data-add="' + p.id + '">Add to bag</button></article>';
      }).join('') + '</div></div></section>' +
      '<div class="lotus-band" aria-hidden="true"></div>' +
      '<section class="sec pattern"><div class="wrap"><header class="sec-head"><span class="eyebrow">Bestselling idols</span><h2 class="h2">Pieces <em>treasured</em> in the home</h2><div class="divider"></div></header><div class="grid-products" style="display:grid;grid-template-columns:repeat(4,1fr);gap:2.4rem 1.4rem">' +
      best.slice(0, 4).map(function (p, i) { return V.card(p, { delay: i * .08 }); }).join('') + '</div></div></section>' +
      '<section class="la-quote"><div class="wrap"><p>“Every form carries a prayer.”</p><a class="btn btn--light" href="shop.html">View the full collection</a></div></section>';
  }

  /* ---------- B · Editorial Gallery: asymmetric magazine spread + horizontal shelf ---------- */
  function renderB() {
    var cards = best.slice(4, 8);
    root.innerHTML =
      '<section class="lb-hero wrap"><div><span class="lay-name" style="color:var(--accent)">Layout B · Editorial Gallery</span>' +
      '<h1>Divine art for the <em>sacred</em> home</h1><p class="lede">Handcrafted idols in UV resin, finished by hand. Begin with a deity.</p>' +
      '<ol class="lb-index">' + D.deities.slice(0, 6).map(function (d) { var n = D.products.filter(function (p) { return p.deity === d.key; }).length; return '<li><a href="shop.html?deity=' + d.key + '"><span>' + d.label + '</span><small>' + n + ' ' + (n > 1 ? 'pieces' : 'piece') + '</small></a></li>'; }).join('') + '</ol></div>' +
      '<div class="lb-compose"><div class="lb-g1">' + gate(P('shiva-mahayogi'), 'ogee', true) + '</div><div class="lb-g2">' + gate(P('maa-kali'), 'round') + '</div><div class="lb-g3">' + gate(P('nataraja'), 'gable') + '</div><div class="lb-badge">Handcrafted<br>UV resin<br>Hand-finished</div></div></section>' +
      '<section class="lb-shelf"><div class="wrap lb-shelf__head"><div><span class="eyebrow eyebrow--left">The shelf</span><h2 class="h2" style="margin-top:.6rem">Every piece, <em>one gate at a time</em></h2></div>' +
      '<div class="lb-arrows"><button type="button" data-shelf="-1" aria-label="Scroll left">←</button><button type="button" data-shelf="1" aria-label="Scroll right">→</button></div></div>' +
      '<div class="lb-row" id="shelf">' + D.products.map(function (p, i) { return fig(p, SHAPES[i % 4]); }).join('') + '</div></section>' +
      '<section class="lb-band"><p>Rising unstained from the water: the lotus, the oldest symbol of purity.</p></section>' +
      '<div class="wrap lb-grid"><article class="lb-feat on-dark"><div>' + gate(P('ram-darbar'), 'cusp') + '</div><div><span class="eyebrow eyebrow--left">Featured</span><h3>Ram Darbar</h3><p>' + P('ram-darbar').desc + '</p><div class="price">' + inr(P('ram-darbar').price) + '</div><a class="btn btn--light" href="product.html?p=ram-darbar">View the piece</a></div></article>' +
      cards.map(function (p) { return V.card(p); }).join('') + '</div>';
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-shelf]'); if (!b) return;
      $('#shelf').scrollBy({ left: +b.dataset.shelf * 320, behavior: 'smooth' });
    });
  }

  /* ---------- C · Sanctum Terrace: full-bleed dusk scene, sticky story, rail ---------- */
  function renderC() {
    var terrace = [['vighnaharta-ganesha', 9], ['shiva-mahayogi', 10], ['maa-kali', 12], ['panchmukhi-hanuman', 15], ['ayyappa-swamy', 12], ['krishna-shyamsundar', 12], ['nataraja', 10]];
    var rows = [['shiva-mahayogi', 'ogee'], ['panchmukhi-hanuman', 'round'], ['ram-darbar', 'gable']];
    root.innerHTML =
      '<section class="lc-hero"><div class="lc-hero__sun" aria-hidden="true"></div><div class="wrap lc-hero__top"><span class="lay-name">Layout C · Sanctum Terrace</span>' +
      '<h1>Where Divinity Meets <em>Timeless</em> Artistry</h1><p>Step onto the terrace at dusk: every sculpture stands in its own light.</p>' +
      '<div style="display:flex;gap:1.6rem;flex-wrap:wrap;justify-content:center"><a class="btn btn--light" href="shop.html">Explore the collection</a></div></div>' +
      '<div class="lc-terrace">' + terrace.map(function (t) { var p = P(t[0]); return '<a href="product.html?p=' + p.id + '" aria-label="' + p.name + '"><img style="--k:' + t[1] + '" src="assets/cutouts/' + p.id + '.png" alt="' + p.name + ' sculpture"></a>'; }).join('') + '</div>' +
      '<div class="lc-slab"></div></section><div class="lc-pond" aria-hidden="true"></div>' +
      '<section class="lc-scroll"><div class="wrap lc-scroll__in"><div class="lc-sticky"><span class="big" aria-hidden="true">I</span><span class="eyebrow eyebrow--left">Three gates</span><h2 class="h2">A different <em>doorway</em> for each devotion</h2><p class="lede">Each gate is carved in its own style, and each frames a single form.</p><a class="link-arrow" href="shop.html">Browse everything</a></div>' +
      '<div class="lc-stack">' + rows.map(function (r) { var p = P(r[0]); return '<div class="row rv">' + gate(p, r[1]) + '<div><small class="eyebrow eyebrow--left" style="font-size:.66rem">' + p.deityLabel + '</small><h3>' + p.name + '</h3><p>' + p.desc + '</p><span class="price">' + inr(p.price) + '</span><a class="btn btn--primary" href="product.html?p=' + p.id + '">View</a></div></div>'; }).join('') + '</div></div></section>' +
      '<section class="lc-rail on-dark dark"><div class="wrap" style="margin-bottom:2rem"><span class="eyebrow">Bestselling idols</span><h2 class="h2" style="margin-top:.6rem">Pieces <em>treasured</em> in the home</h2></div><div class="lc-railrow">' +
      best.slice(0, 8).map(function (p) { return V.card(p); }).join('') + '</div></section>';
  }

  /* ---------- switcher ---------- */
  var links = [['layout-a.html', 'A · Gateway Hall', 'a'], ['layout-b.html', 'B · Editorial Gallery', 'b'], ['layout-c.html', 'C · Sanctum Terrace', 'c'], ['index.html', 'Current home', ''], ['previews.html', 'All previews', 'hub']];
  document.body.insertAdjacentHTML('beforeend', '<nav class="lay-switch" aria-label="Layout previews">' + links.map(function (l) { return '<a href="' + l[0] + '"' + (l[2] === layout ? ' aria-current="page"' : '') + '>' + l[1] + '</a>'; }).join('') + '</nav>');

  ({ a: renderA, b: renderB, c: renderC })[layout]();
  V.observe(root);
})();
