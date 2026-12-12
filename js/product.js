/* Divine Heritage – product detail page */
(function () {
  'use strict';
  var D = window.DIVINE, V = window.Divine;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var inr = V.inr, off = V.off, root = $('#pdpRoot');
  var id = new URLSearchParams(location.search).get('p');
  var p = V.byId(id);

  if (!p) {
    document.title = 'Idol not found – Divine Heritage Idols';
    root.innerHTML = '<section class="nf wrap"><img src="assets/art/lotus-mark.svg" alt="" width="64" height="64"><h1 class="h2">This idol could not be found</h1><p class="lede">The piece you are looking for may have moved. Explore the full collection instead.</p><a class="btn btn--primary" href="shop.html">Explore the collection</a></section>';
    return;
  }

  /* ---------- SEO ---------- */
  document.title = p.name + ' – ' + p.deityLabel + ' idol | Divine Heritage Idols';
  var meta = $('meta[name="description"]');
  meta.setAttribute('content', p.name + ': ' + p.desc + ' UV resin, ' + p.finish.toLowerCase() + ' finish' + (p.h ? ', ' + p.h + ' cm tall' : '') + '. ' + inr(p.price) + '.');
  var ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc,
    image: [new URL(p.img, location.href).href], material: 'UV resin', color: p.finish, brand: { '@type': 'Brand', name: 'Divine' },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: String(p.price), url: location.href }
  });
  document.head.appendChild(ld);

  /* ---------- views (the single photo, shown three ways) ---------- */
  var views = [
    { label: 'Full view', scale: 1, origin: '50% 100%' },
    { label: 'Detail', scale: 2.1, origin: '50% 20%' },
    { label: 'Base', scale: 2.1, origin: '50% 92%' }
  ];
  var siblings = D.products.filter(function (x) { return x.deity === p.deity && x.id !== p.id; });
  var related = D.products.filter(function (x) { return x.id !== p.id; }).sort(function (a, b) {
    var s = function (x) { return (x.deity === p.deity ? 0 : 100) + (x.collections.some(function (c) { return p.collections.indexOf(c) > -1; }) ? 0 : 50) + x.best; };
    return s(a) - s(b);
  }).slice(0, 4);
  var heart = V.icons.heart;
  var pressed = (V.store.get('dh.wish', []).indexOf(p.id) > -1);

  var icoTruck = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>';
  var icoBox = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>';
  var icoHelp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/></svg>';

  root.innerHTML =
    '<section class="pdp wrap">' +
    '<nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="index.html">Home</a></li><li><a href="shop.html">Shop</a></li><li><a href="shop.html?deity=' + p.deity + '">' + p.deityLabel + '</a></li><li aria-current="page">' + p.name + '</li></ol></nav>' +
    '<div class="pdp__grid">' +
    '<div class="gallery"><div class="thumbs" role="group" aria-label="Product views">' +
    views.map(function (v, i) { return '<button class="thumb" type="button" data-view="' + i + '" style="--plate:' + p.plate + '" aria-label="' + v.label + '" aria-current="' + (i === 0) + '"><img src="' + p.img + '" alt="" style="transform:scale(' + v.scale + ');transform-origin:' + v.origin + '"></button>'; }).join('') +
    '</div><div class="stage stage--photo" id="stage" style="--plate:' + p.plate + '"><div class="stage__photo"><img id="stageImg" src="' + p.img + '" alt="' + p.name + ' sculpture"></div><span class="stage__hint" id="stageHint">Hover to zoom</span></div></div>' +
    '<div class="pdp__info">' +
    '<span class="eyebrow eyebrow--left">' + p.deityLabel + '</span>' +
    '<h1 class="pdp__title">' + p.name + '</h1>' +
    '<div class="price-line"><b>' + inr(p.price) + '</b><s>' + inr(p.mrp) + '</s><em>' + off(p) + '% off</em></div>' +
    '<p class="pdp__lede">' + p.desc + '</p>' +
    (siblings.length ? '<div class="opt"><h3>Other forms of ' + p.deityLabel + '</h3><div class="variants">' +
      [p].concat(siblings).map(function (x) { return '<a class="variant" href="product.html?p=' + x.id + '" aria-current="' + (x.id === p.id) + '"><i style="--plate:' + x.plate + '"><img src="' + x.img + '" alt=""></i><span>' + x.name.replace(/^Mahayogi |^Shri |^Arulmigu /, '') + ' · ' + x.finish + '</span></a>'; }).join('') + '</div></div>' : '') +
    '<div class="opt"><h3>Material &amp; size</h3><div class="spec-chips"><span class="spec-chip"><b>Material</b> UV resin</span><span class="spec-chip"><b>Finish</b> ' + p.finish + '</span><span class="spec-chip"><b>Height</b> ' + (p.h ? p.h + ' cm' : 'see specifications') + '</span></div></div>' +
    '<div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" id="qMinus" aria-label="Decrease quantity">−</button><span id="qVal" aria-live="polite">1</span><button type="button" id="qPlus" aria-label="Increase quantity">+</button></div>' +
    '<button class="btn btn--primary" type="button" id="addBtn">Add to bag</button>' +
    '<button class="wishbtn" type="button" id="wishBtn" data-wish="' + p.id + '" aria-pressed="' + pressed + '" aria-label="Save to wishlist">' + heart + '</button></div>' +
    '<button class="btn btn--ghost btn--block" type="button" id="buyBtn">Buy now</button>' +
    '<ul class="assure"><li>' + icoTruck + '<div><b>Delivery information</b><span>Dispatch and delivery timelines are confirmed at checkout.</span></div></li>' +
    '<li>' + icoBox + '<div><b>Carefully packed</b><span>Wrapped and cushioned to arrive intact.</span></div></li>' +
    '<li>' + icoHelp + '<div><b>We are here to help</b><span>Write to us with any question about this piece.</span></div></li></ul>' +
    '<div class="acc">' +
    '<details open><summary>Description</summary><p>' + p.desc + ' Each sculpture is designed digitally, printed in UV resin and finished by hand before it is inspected and packed.</p></details>' +
    '<details><summary>Specifications</summary><table class="specs"><tbody>' +
    [['Deity', p.deityLabel], ['Pose', p.pose], ['Material', 'UV resin (3D printed)'], ['Finish', p.finish], ['Height', p.h ? p.h + ' cm' : 'To be added'], ['Weight', 'To be added'], ['Reference', p.id]]
      .map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></details>' +
    '<details><summary>Dimensions</summary><p>' + (p.h ? 'Height: ' + p.h + ' cm. ' : 'Height to be added. ') + 'Width and depth to be added. A compact piece, suited to a shelf, a mandir or a desk.</p></details>' +
    '<details><summary>Craftsmanship</summary><p>' + p.craft + '</p></details>' +
    '<details><summary>Care</summary><p>Dust gently with a soft, dry cloth. Keep away from prolonged direct sunlight and moisture to preserve the finish.</p></details>' +
    '</div></div></div></section>' +
    '<section class="reviews" aria-labelledby="revTitle"><div class="wrap"><div class="reviews__box"><div><div class="reviews__stars" aria-hidden="true">✦ ✦ ✦ ✦ ✦</div><h2 id="revTitle">Customer reviews</h2></div><div><p>There are no reviews for this piece yet. Once customers have shared their feedback, ratings and reviews will appear here.</p><p style="margin-top:1.2rem"><button class="btn btn--ghost" type="button" data-toast="Reviews are not part of this demo">Write a review</button></p></div></div></div></section>' +
    '<section class="related wrap" aria-labelledby="relTitle"><header class="sec-head rv"><span class="eyebrow">You may also admire</span><h2 class="h2" id="relTitle">Related <em>pieces</em></h2><div class="divider" aria-hidden="true"></div></header><div class="grid-related">' +
    related.map(function (x, i) { return V.card(x, { delay: i * .08, frame: 3 }); }).join('') + '</div></section>' +
    '<div class="sticky-buy" id="stickyBuy"><b>' + inr(p.price) + '</b><button class="btn btn--primary" type="button" id="stickyAdd">Add to bag</button></div>';

  V.observe(root);

  /* ---------- gallery: views + zoom ---------- */
  var stage = $('#stage'), img = $('#stageImg'), hint = $('#stageHint'), view = 0, touchZoom = false;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function setView(i) {
    view = i; touchZoom = false;
    $$('.thumb').forEach(function (t, k) { t.setAttribute('aria-current', k === i); });
    img.style.transformOrigin = views[i].origin; img.style.transform = 'scale(' + views[i].scale + ')';
    hint.textContent = i === 0 ? (fine ? 'Hover to zoom' : 'Tap to zoom') : views[i].label;
  }
  $$('.thumb').forEach(function (t) { t.addEventListener('click', function () { setView(+t.dataset.view); }); });
  stage.addEventListener('mousemove', function (e) {
    if (!fine || view !== 0) return;
    var r = stage.getBoundingClientRect();
    img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    img.style.transform = 'scale(1.9)';
  });
  stage.addEventListener('mouseleave', function () { if (view === 0 && fine) { img.style.transformOrigin = '50% 50%'; img.style.transform = 'scale(1)'; } });
  stage.addEventListener('click', function (e) {
    if (fine || view !== 0) return;
    touchZoom = !touchZoom;
    var r = stage.getBoundingClientRect();
    img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    img.style.transform = touchZoom ? 'scale(1.9)' : 'scale(1)';
  });

  /* ---------- buying ---------- */
  var qty = 1, qv = $('#qVal');
  $('#qMinus').addEventListener('click', function () { qty = Math.max(1, qty - 1); qv.textContent = qty; });
  $('#qPlus').addEventListener('click', function () { qty = Math.min(9, qty + 1); qv.textContent = qty; });
  $('#addBtn').addEventListener('click', function () { V.addToBag(p.id, qty); });
  $('#stickyAdd').addEventListener('click', function () { V.addToBag(p.id, 1); });
  $('#buyBtn').addEventListener('click', function () { V.addToBag(p.id, qty); V.openLayer('bag', this); });
})();
