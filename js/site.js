/* Divine Heritage – shared shell: header, mega-menu, bag, wishlist, search, quick view, footer */
(function () {
  'use strict';
  var D = window.DIVINE;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  var inr = function (n) { return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var off = function (p) { return Math.round((1 - p.price / p.mrp) * 100); };
  var byId = function (id) { return D.products.filter(function (p) { return p.id === id; })[0]; };
  var countBy = function (k, v) { return D.products.filter(function (p) { return p[k] === v; }).length; };
  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  var cart = store.get('dh.cart', {});
  var wish = store.get('dh.wish', []);

  var I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4A8 8 0 1 1 8 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/></svg>'
  };

  /* ---------- product card (also used by home, shop, product pages) ---------- */
  function card(p, opts) {
    opts = opts || {};
    var pressed = wish.indexOf(p.id) > -1;
    return '<article class="pcard rv" data-id="' + p.id + '" style="--d:' + (opts.delay || 0) + 's">' +
      '<a class="pcard__media" href="product.html?p=' + p.id + '" style="--plate:' + p.plate + '" aria-label="' + p.name + '">' +
      (p.isNew ? '<span class="pcard__tag">New</span>' : '<span class="pcard__tag">' + off(p) + '% off</span>') +
      '<span class="gx"><span class="gx__w"><img class="gx__i" src="assets/cutouts/' + p.id + '.png" alt="' + p.name + ' sculpture" loading="lazy"></span><img class="gx__f" src="assets/art/gate-frame-' + (opts.frame || 1) + '.svg" alt=""></span></a>' +
      '<button class="pcard__wish" type="button" data-wish="' + p.id + '" aria-pressed="' + pressed + '" aria-label="Save ' + p.name + ' to wishlist">' + I.heart + '</button>' +
      '<div class="pcard__body"><p class="pcard__cat">' + p.deityLabel + ' · ' + p.finish + '</p>' +
      '<h3 class="pcard__name"><a href="product.html?p=' + p.id + '">' + p.name + '</a></h3>' +
      '<p class="pcard__price"><b>' + inr(p.price) + '</b><s>' + inr(p.mrp) + '</s><em>' + off(p) + '% off</em></p>' +
      '<div class="pcard__actions"><button class="btn btn--ghost" type="button" data-qv="' + p.id + '">Quick view</button>' +
      '<button class="btn btn--primary" type="button" data-add="' + p.id + '">Add to bag</button></div></div></article>';
  }

  /* ---------- shell markup ---------- */
  var msgs = [
    'Handcrafted devotional art<b>◆</b>Finished by hand in UV resin',
    'New<b>◆</b>The Golden Heritage collection has arrived',
    'Prices shown are demo prices<b>◆</b>Checkout is not connected yet'
  ];
  var deityLinks = D.deities.map(function (d) {
    return '<li><a href="shop.html?deity=' + d.key + '">' + d.label + '<small>' + countBy('deity', d.key) + '</small></a></li>';
  }).join('');
  var colLinks = D.collections.map(function (c) {
    var n = D.products.filter(function (p) { return p.collections.indexOf(c.key) > -1; }).length;
    return '<li><a href="shop.html?collection=' + c.key + '">' + c.label + '<small>' + n + '</small></a></li>';
  }).join('');
  var finishLinks = D.finishes.map(function (f) {
    return '<li><a href="shop.html?finish=' + encodeURIComponent(f) + '">' + f + '<small>' + countBy('finish', f) + '</small></a></li>';
  }).join('');
  var feat = byId('nataraja');

  var shell =
    '<a class="skip" href="#main">Skip to content</a>' +
    '<div class="announce" role="region" aria-label="Announcements"><div class="announce__in">' +
    msgs.map(function (m, i) { return '<p class="announce__msg' + (i ? '' : ' is-on') + '">' + m + '</p>'; }).join('') + '</div></div>' +
    '<header class="hdr" id="hdr"><div class="wrap hdr__bar">' +
    '<div class="hdr__nav hdr__nav--l"><button class="ibtn hdr__burger" type="button" data-open="menu" aria-label="Open menu">' + I.menu + '</button>' +
    '<nav class="hdr__nav" aria-label="Primary">' +
    '<a href="index.html" data-nav="home">Home</a><a href="shop.html" data-nav="shop">Shop</a>' +
    '<div class="has-mega"><a href="shop.html" class="mega-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega">Deities</a></div>' +
    '<div class="has-drop"><button class="drop-trigger" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="drop">Collections</button>' +
    '<div class="drop" id="drop">' + D.collections.map(function (c) { return '<a href="shop.html?collection=' + c.key + '">' + c.label + '</a>'; }).join('') + '</div></div>' +
    '</nav></div>' +
    '<a class="logo" href="index.html" aria-label="Divine, home"><span class="logo__row"><img src="assets/art/lotus-mark.svg" alt="" width="34" height="34"><span class="logo__word">Divine</span></span><span class="logo__tag">Heritage Idols &amp; Divine Art</span></a>' +
    '<div class="hdr__nav hdr__nav--r"><nav class="hdr__nav" aria-label="Secondary"><a href="shop.html?sort=new" data-nav="new">New Arrivals</a><a href="about.html" data-nav="about">About Us</a><a href="contact.html" data-nav="contact">Contact</a></nav>' +
    '<div class="hdr__icons">' +
    '<button class="ibtn" type="button" data-open="search" aria-label="Search">' + I.search + '</button>' +
    '<button class="ibtn" type="button" id="accountBtn" data-toast="Customer accounts are not part of this demo" aria-label="Account">' + I.user + '</button>' +
    '<button class="ibtn" type="button" data-open="wish" aria-label="Wishlist">' + I.heart + '<span class="cnt" id="wishCnt" data-n="0">0</span></button>' +
    '<button class="ibtn" type="button" data-open="bag" aria-label="Shopping bag">' + I.bag + '<span class="cnt" id="bagCnt" data-n="0">0</span></button>' +
    '</div></div></div>' +
    '<div class="hdr__edge" aria-hidden="true"></div>' +
    '<div class="mega" id="mega" role="region" aria-label="Deities and collections"><div class="wrap mega__in">' +
    '<div><h4>Shop by deity</h4><ul>' + deityLinks + '</ul></div>' +
    '<div><h4>Collections</h4><ul>' + colLinks + '</ul></div>' +
    '<div><h4>By finish</h4><ul>' + finishLinks + '</ul><h4 style="margin-top:1.6rem">Explore</h4><ul><li><a href="shop.html">All idols<small>' + D.products.length + '</small></a></li><li><a href="shop.html?sort=new">New arrivals</a></li></ul></div>' +
    '<a class="mega__feature" href="product.html?p=' + feat.id + '"><div class="mega__fig" style="--plate:' + feat.plate + '"><img src="' + feat.img + '" alt=""></div><p>' + feat.name + '</p><span class="link-arrow">View the piece</span></a>' +
    '</div></div></header>' +
    '<aside class="mnav" id="mnav" aria-label="Menu" aria-hidden="true"><div class="mnav__top"><a class="logo" href="index.html" style="padding:0"><span class="logo__row"><img src="assets/art/lotus-mark.svg" alt="" width="30" height="30"><span class="logo__word" style="font-size:1.6rem">Divine</span></span></a><button class="ibtn" type="button" data-close aria-label="Close menu">' + I.close + '</button></div>' +
    '<a href="index.html">Home</a><a href="shop.html">Shop all</a>' +
    '<details><summary>Deities</summary>' + D.deities.map(function (d) { return '<a href="shop.html?deity=' + d.key + '">' + d.label + '</a>'; }).join('') + '</details>' +
    '<details><summary>Collections</summary>' + D.collections.map(function (c) { return '<a href="shop.html?collection=' + c.key + '">' + c.label + '</a>'; }).join('') + '</details>' +
    '<a href="shop.html?sort=new">New Arrivals</a><a href="about.html" data-nav="about">About Us</a><a href="contact.html" data-nav="contact">Contact</a></aside>' +
    '<div class="scrim" id="scrim"></div>' +
    '<aside class="drawer" id="drawer" aria-hidden="true" aria-label="Bag"><div class="drawer__head"><h3 id="drawerTitle">Your Bag</h3><button class="ibtn" type="button" data-close aria-label="Close">' + I.close + '</button></div><div class="drawer__body" id="drawerBody"></div><div class="drawer__foot" id="drawerFoot"></div></aside>' +
    '<div class="search" id="search" aria-hidden="true" role="dialog" aria-label="Search"><button class="ibtn search__close" type="button" data-close aria-label="Close search">' + I.close + '</button><div class="search__in"><label class="sr" for="searchInput">Search idols</label><div class="search__field">' + I.search.replace('<svg', '<svg width="28" height="28" fill="none" stroke="#D8C49E" stroke-width="1.5"') + '<input id="searchInput" type="search" placeholder="Search for a deity or idol" autocomplete="off"></div><div class="search__results" id="searchResults"></div></div></div>' +
    '<dialog class="qv" id="qv" aria-label="Quick view"><button class="ibtn qv__close" type="button" data-qvclose aria-label="Close">' + I.close + '</button><div class="qv__media" id="qvMedia"><img id="qvImg" src="" alt=""></div><div class="qv__body" id="qvBody"></div></dialog>' +
    '<div class="toast" id="toast" role="status" aria-live="polite"></div>';

  var footer =
    '<div class="frieze" aria-hidden="true"></div><footer class="footer on-dark"><div class="wrap"><div class="footer__grid">' +
    '<div><a class="logo" href="index.html"><span class="logo__row"><img src="assets/art/lotus-mark-light.svg" alt="" width="34" height="34"><span class="logo__word">Divine</span></span><span class="logo__tag">Heritage Idols &amp; Divine Art</span></a>' +
    '<p class="footer__about">Divine is a home for devotional art: sculptures of the deities, designed digitally, printed in UV resin and finished by hand, for the quiet corners of your home.</p>' +
    '<div class="footer__social"><a href="#" aria-label="Instagram">' + I.ig + '</a><a href="#" aria-label="Facebook">' + I.fb + '</a><a href="#" aria-label="YouTube">' + I.yt + '</a><a href="#" aria-label="WhatsApp">' + I.wa + '</a></div></div>' +
    '<div><h4>Shop</h4><ul>' + D.deities.slice(0, 6).map(function (d) { return '<li><a href="shop.html?deity=' + d.key + '">' + d.label + '</a></li>'; }).join('') + '<li><a href="shop.html">All idols</a></li></ul></div>' +
    '<div><h4>Customer care</h4><ul><li><a href="#">Track an order</a></li><li><a href="#">Shipping information</a></li><li><a href="#">Returns &amp; refunds</a></li><li><a href="#">Care for your idol</a></li><li><a href="#">FAQs</a></li></ul></div>' +
    '<div><h4>Policies</h4><ul><li><a href="#">Privacy policy</a></li><li><a href="#">Terms of service</a></li><li><a href="#">Shipping policy</a></li><li><a href="#">Refund policy</a></li></ul></div>' +
    '<div><h4>Visit &amp; write</h4><div class="footer__contact"><p>[Studio address to be added]</p><p>[Phone number to be added]</p><p>[Support email to be added]</p></div>' +
    '<h4 style="margin-top:1.6rem">Newsletter</h4><form class="field" data-newsletter><label class="sr" for="fnews">Email address</label><input id="fnews" type="email" required placeholder="Your email address"><button type="submit">Join</button></form></div>' +
    '</div><div class="footer__base"><span>© Divine (working name). Demo storefront: products and prices taken from the seller’s listings, to be verified.</span><span>Crafted with devotion</span></div></div></footer>';

  document.body.insertAdjacentHTML('afterbegin', shell);
  document.body.insertAdjacentHTML('beforeend', footer);

  /* ---------- helpers ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }
  function saveBadges() {
    var n = Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0);
    var b = $('#bagCnt'), w = $('#wishCnt');
    b.textContent = n; b.dataset.n = n; w.textContent = wish.length; w.dataset.n = wish.length;
    store.set('dh.cart', cart); store.set('dh.wish', wish);
    $$('[data-wish]').forEach(function (el) { el.setAttribute('aria-pressed', wish.indexOf(el.dataset.wish) > -1); });
  }
  function bump(el) { if (reduce || !el.animate) return; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' }); }

  function addToBag(id, qty) {
    var p = byId(id); if (!p) return;
    cart[id] = (cart[id] || 0) + (qty || 1);
    saveBadges(); bump($('#bagCnt')); toast(p.name + ' added to your bag');
    if (drawerMode === 'bag' && $('#drawer').classList.contains('is-open')) renderDrawer();
  }
  function toggleWish(id) {
    var i = wish.indexOf(id), p = byId(id);
    if (i > -1) wish.splice(i, 1); else { wish.push(id); toast(p.name + ' saved to your wishlist'); }
    saveBadges(); bump($('#wishCnt'));
    if (drawerMode === 'wish' && $('#drawer').classList.contains('is-open')) renderDrawer();
  }

  /* ---------- drawer (bag + wishlist) ---------- */
  var drawerMode = 'bag';
  function renderDrawer() {
    var bag = drawerMode === 'bag';
    $('#drawerTitle').textContent = bag ? 'Your Bag' : 'Your Wishlist';
    $('#drawer').setAttribute('aria-label', bag ? 'Bag' : 'Wishlist');
    var items = bag ? Object.keys(cart).map(function (k) { return { p: byId(k), q: cart[k] }; }) : wish.map(function (k) { return { p: byId(k), q: 1 }; });
    items = items.filter(function (x) { return x.p; });
    var body = $('#drawerBody'), foot = $('#drawerFoot');
    if (!items.length) {
      body.innerHTML = '<div class="drawer__empty"><img src="assets/art/lotus-mark.svg" alt=""><p style="font-family:var(--font-display);font-size:1.7rem">' + (bag ? 'Your bag is empty' : 'Nothing saved yet') + '</p><p>' + (bag ? 'Add a sculpture to begin your collection.' : 'Tap the heart on any idol to save it here.') + '</p><a class="btn btn--primary" href="shop.html">Explore the collection</a></div>';
      foot.innerHTML = ''; foot.style.display = 'none'; return;
    }
    foot.style.display = '';
    body.innerHTML = items.map(function (x) {
      var p = x.p;
      return '<div class="line-item"><a class="line-item__img" href="product.html?p=' + p.id + '" style="--plate:' + p.plate + '"><img src="' + p.img + '" alt=""></a><div>' +
        '<h4>' + p.name + '</h4><p>' + p.finish + (p.h ? ' · ' + p.h + ' cm' : '') + '</p>' +
        (bag ? '<div class="qty"><button type="button" data-qty="dec" data-id="' + p.id + '" aria-label="Decrease quantity">−</button><span>' + x.q + '</span><button type="button" data-qty="inc" data-id="' + p.id + '" aria-label="Increase quantity">+</button></div>' :
          '<button class="btn btn--ghost" style="min-height:2.3rem;margin-top:.6rem;padding:0 1rem;font-size:.65rem" type="button" data-add="' + p.id + '">Add to bag</button>') +
        '</div><div style="text-align:right"><p style="color:var(--text);font-weight:600">' + inr(p.price * x.q) + '</p><button class="link-btn" type="button" data-remove="' + p.id + '" style="margin-top:.6rem">Remove</button></div></div>';
    }).join('');
    if (bag) {
      var total = items.reduce(function (a, x) { return a + x.p.price * x.q; }, 0);
      foot.innerHTML = '<div class="drawer__sum"><span>Subtotal</span><span>' + inr(total) + '</span></div><p class="drawer__note">Shipping and taxes are calculated at checkout.</p><button class="btn btn--primary btn--block" type="button" data-toast="Checkout is not connected in this demo">Proceed to checkout</button>';
    } else {
      foot.innerHTML = '<a class="btn btn--primary btn--block" href="shop.html">Continue exploring</a>';
    }
  }
  var lastFocus = null;
  function layer(el, on) {
    el.classList.toggle(el.id === 'mnav' ? 'is-open' : 'is-open', on);
    el.setAttribute('aria-hidden', !on);
    $('#scrim').classList.toggle('is-on', on && el.id !== 'search');
    document.body.classList.toggle('is-locked', on);
  }
  function closeAll() {
    ['#drawer', '#mnav', '#search'].forEach(function (s) { var el = $(s); if (el.classList.contains('is-open')) layer(el, false); });
    $('#scrim').classList.remove('is-on'); document.body.classList.remove('is-locked');
    if (lastFocus) { lastFocus.focus(); lastFocus = null; }
  }
  function openLayer(kind, trigger) {
    closeAll(); lastFocus = trigger || null;
    if (kind === 'bag' || kind === 'wish') { drawerMode = kind; renderDrawer(); layer($('#drawer'), true); $('#drawer [data-close]').focus(); }
    if (kind === 'menu') { layer($('#mnav'), true); $('#mnav [data-close]').focus(); }
    if (kind === 'search') { layer($('#search'), true); renderSearch(''); setTimeout(function () { $('#searchInput').focus(); }, 350); }
  }
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    var list = q ? D.products.filter(function (p) { return (p.name + ' ' + p.deityLabel + ' ' + p.finish + ' ' + p.pose).toLowerCase().indexOf(q) > -1; }) : D.products.slice().sort(function (a, b) { return a.best - b.best; }).slice(0, 5);
    var out = list.slice(0, 8).map(function (p) {
      return '<a class="search__item" href="product.html?p=' + p.id + '"><span class="t" style="--plate:' + p.plate + '"><img src="' + p.img + '" alt=""></span><span><h4>' + p.name + '</h4><small>' + p.deityLabel + ' · ' + p.finish + '</small></span><span>' + inr(p.price) + '</span></a>';
    }).join('');
    $('#searchResults').innerHTML = out || '<p class="search__hint">No idols match “' + q + '”. Try a deity, such as Shiva or Hanuman.</p>';
    if (!q) $('#searchResults').insertAdjacentHTML('afterbegin', '<p class="search__hint" style="margin:0 0 .6rem">Popular pieces</p>');
  }
  $('#searchInput').addEventListener('input', function (e) { renderSearch(e.target.value); });

  /* ---------- quick view ---------- */
  var qv = $('#qv');
  function openQV(id) {
    var p = byId(id); if (!p) return;
    $('#qvMedia').style.setProperty('--plate', p.plate);
    var img = $('#qvImg'); img.src = p.img; img.alt = p.name + ' sculpture';
    $('#qvBody').innerHTML = '<span class="eyebrow eyebrow--left">' + p.deityLabel + '</span><h3>' + p.name + '</h3>' +
      '<div class="price-line"><b>' + inr(p.price) + '</b><s>' + inr(p.mrp) + '</s><em>' + off(p) + '% off</em></div>' +
      '<p class="lede" style="font-size:1rem">' + p.desc + '</p>' +
      '<p style="font-size:.9rem;color:var(--text-soft)">UV resin · ' + p.finish + (p.h ? ' · ' + p.h + ' cm tall' : '') + ' · ' + p.pose + '</p>' +
      '<div style="display:grid;gap:.7rem;width:100%;margin-top:.6rem"><button class="btn btn--primary btn--block" type="button" data-add="' + p.id + '" data-closeqv>Add to bag</button>' +
      '<a class="btn btn--ghost btn--block" href="product.html?p=' + p.id + '">View full details</a></div>';
    if (qv.showModal) qv.showModal(); else qv.setAttribute('open', '');
  }
  qv.addEventListener('click', function (e) { if (e.target === qv) qv.close(); });

  /* ---------- delegated events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el = t.closest('[data-add]');
    if (el) { addToBag(el.dataset.add, 1); if (el.hasAttribute('data-closeqv')) qv.close(); return; }
    el = t.closest('[data-wish]'); if (el) { toggleWish(el.dataset.wish); return; }
    el = t.closest('[data-qv]'); if (el) { openQV(el.dataset.qv); return; }
    el = t.closest('[data-qvclose]'); if (el) { qv.close(); return; }
    el = t.closest('[data-open]'); if (el) { openLayer(el.dataset.open, el); return; }
    el = t.closest('[data-toast]'); if (el) { toast(el.dataset.toast); return; }
    el = t.closest('[data-remove]');
    if (el) { var id = el.dataset.remove; if (drawerMode === 'bag') delete cart[id]; else wish.splice(wish.indexOf(id), 1); saveBadges(); renderDrawer(); return; }
    el = t.closest('[data-qty]');
    if (el) { var k = el.dataset.id; cart[k] = (cart[k] || 1) + (el.dataset.qty === 'inc' ? 1 : -1); if (cart[k] < 1) delete cart[k]; saveBadges(); renderDrawer(); return; }
    if (t.closest('[data-close]') || t === $('#scrim')) { closeAll(); return; }
    var a = t.closest('#mnav a'); if (a) closeAll();
  });
  document.addEventListener('submit', function (e) {
    if (e.target.matches('[data-newsletter]')) { e.preventDefault(); toast('Thank you. Newsletter sign-up is a demo and nothing was sent.'); e.target.reset(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); closeMenus(); } });

  /* ---------- mega menu + collections dropdown ---------- */
  var mega = $('#mega'), trig = $('.mega-trigger'), drop = $('#drop'), dtrig = $('.drop-trigger'), mt, dt;
  function openMega(on) { clearTimeout(mt); mega.classList.toggle('is-open', on); trig.setAttribute('aria-expanded', on); }
  function openDrop(on) { clearTimeout(dt); drop.classList.toggle('is-open', on); dtrig.setAttribute('aria-expanded', on); }
  function closeMenus() { openMega(false); openDrop(false); }
  [trig.parentNode, mega].forEach(function (n) {
    n.addEventListener('mouseenter', function () { openDrop(false); clearTimeout(mt); mt = setTimeout(function () { openMega(true); }, 80); });
    n.addEventListener('mouseleave', function () { clearTimeout(mt); mt = setTimeout(function () { openMega(false); }, 180); });
  });
  trig.addEventListener('focus', function () { openMega(true); });
  trig.addEventListener('click', function (e) { if (window.matchMedia('(hover: none)').matches) { e.preventDefault(); openMega(!mega.classList.contains('is-open')); } });
  mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== trig) openMega(false); });
  dtrig.parentNode.addEventListener('mouseenter', function () { openMega(false); clearTimeout(dt); openDrop(true); });
  dtrig.parentNode.addEventListener('mouseleave', function () { clearTimeout(dt); dt = setTimeout(function () { openDrop(false); }, 180); });
  dtrig.addEventListener('click', function () { openDrop(!drop.classList.contains('is-open')); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-drop, .has-mega, .mega')) closeMenus(); });

  /* ---------- announcement rotation, sticky shadow, current page ---------- */
  var am = $$('.announce__msg'), ai = 0;
  if (am.length > 1 && !reduce) setInterval(function () { am[ai].classList.remove('is-on'); ai = (ai + 1) % am.length; am[ai].classList.add('is-on'); }, 5200);
  var hdr = $('#hdr');
  window.addEventListener('scroll', function () { hdr.classList.toggle('is-stuck', window.scrollY > 8); }, { passive: true });
  var page = (location.pathname.split('/').pop() || 'index.html');
  var cur = page === 'shop.html' ? (/sort=new/.test(location.search) ? 'new' : 'shop') : page === 'index.html' || page === '' ? 'home' : page === 'about.html' ? 'about' : page === 'contact.html' ? 'contact' : '';
  var navEl = $('[data-nav="' + cur + '"]'); if (navEl) navEl.setAttribute('aria-current', 'page');

  /* ---------- reveal on scroll ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  function observe(root) {
    $$('.rv', root || document).forEach(function (n) { if (io) io.observe(n); else n.classList.add('is-in'); });
  }

  saveBadges();
  window.Divine = { card: card, inr: inr, off: off, byId: byId, observe: observe, toast: toast, addToBag: addToBag, saveBadges: saveBadges, icons: I, reduce: reduce, store: store, openLayer: openLayer };
  document.addEventListener('DOMContentLoaded', function () { observe(); });
  if (document.readyState !== 'loading') observe();
})();
