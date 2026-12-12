/* Divine Heritage – shop page: filtering, sorting, load more */
(function () {
  'use strict';
  var D = window.DIVINE, V = window.Divine;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var inr = V.inr;
  var PAGE = 9;
  var sizes = [
    { k: 's1', label: 'Up to 8.5 cm', test: function (h) { return h != null && h <= 8.5; } },
    { k: 's2', label: '8.5 to 10 cm', test: function (h) { return h != null && h > 8.5 && h <= 10; } },
    { k: 's3', label: 'Over 10 cm', test: function (h) { return h != null && h > 10; } },
    { k: 'sx', label: 'Height not listed', test: function (h) { return h == null; } }
  ];
  var presets = [['Any price', null, null], ['Under ₹1,000', null, 1000], ['₹1,000 – ₹1,500', 1000, 1500], ['Above ₹1,500', 1500, null]];

  var params = new URLSearchParams(location.search);
  var list = function (k) { return (params.get(k) || '').split(',').filter(Boolean); };
  var state = {
    deity: list('deity'), finish: list('finish'), size: [], min: null, max: null, stock: false,
    collection: params.get('collection') || null, sort: params.get('sort') || 'featured', shown: PAGE
  };

  /* ---------- filter panel ---------- */
  function check(group, value, label, n, on) {
    return '<label class="check"><input type="checkbox" data-f="' + group + '" value="' + value + '"' + (on ? ' checked' : '') + '><span class="check__box"></span><span>' + label + '</span>' + (n != null ? '<small>' + n + '</small>' : '') + '</label>';
  }
  function renderPanel() {
    $('#fDeity').innerHTML = D.deities.map(function (d) {
      return check('deity', d.key, d.label, D.products.filter(function (p) { return p.deity === d.key; }).length, state.deity.indexOf(d.key) > -1);
    }).join('');
    $('#fFinish').innerHTML = D.finishes.map(function (f) {
      return check('finish', f, f, D.products.filter(function (p) { return p.finish === f; }).length, state.finish.indexOf(f) > -1);
    }).join('');
    $('#fSize').innerHTML = sizes.map(function (s) {
      return check('size', s.k, s.label, D.products.filter(function (p) { return s.test(p.h); }).length, state.size.indexOf(s.k) > -1);
    }).join('');
    $('#fStock').innerHTML = check('stock', '1', 'In stock', D.products.length, state.stock);
    $('#fPresets').innerHTML = presets.map(function (p, i) {
      var on = p[1] === state.min && p[2] === state.max;
      return '<button type="button" class="preset' + (on ? ' is-on' : '') + '" data-preset="' + i + '">' + p[0] + '</button>';
    }).join('');
    $('#pMin').value = state.min == null ? '' : state.min;
    $('#pMax').value = state.max == null ? '' : state.max;
  }

  /* ---------- filter + sort ---------- */
  function matches(p) {
    if (state.deity.length && state.deity.indexOf(p.deity) < 0) return false;
    if (state.finish.length && state.finish.indexOf(p.finish) < 0) return false;
    if (state.collection && p.collections.indexOf(state.collection) < 0) return false;
    if (state.size.length && !sizes.some(function (s) { return state.size.indexOf(s.k) > -1 && s.test(p.h); })) return false;
    if (state.min != null && p.price < state.min) return false;
    if (state.max != null && p.price > state.max) return false;
    return true;
  }
  function sorted(arr) {
    var a = arr.slice();
    var by = {
      featured: function (x, y) { return x.best - y.best; },
      'new': function (x, y) { return (y.isNew - x.isNew) || (x.best - y.best); },
      'price-asc': function (x, y) { return x.price - y.price || x.best - y.best; },
      'price-desc': function (x, y) { return y.price - x.price || x.best - y.best; },
      name: function (x, y) { return x.name.localeCompare(y.name); }
    };
    return a.sort(by[state.sort] || by.featured);
  }

  /* ---------- render ---------- */
  function title() {
    var h1 = $('#shopTitle'), intro = $('#shopIntro'), crumbs = '<li><a href="index.html">Home</a></li><li><a href="shop.html">Shop</a></li>';
    var d = state.deity.length === 1 && !state.collection ? D.deities.filter(function (x) { return x.key === state.deity[0]; })[0] : null;
    var c = state.collection ? D.collections.filter(function (x) { return x.key === state.collection; })[0] : null;
    if (d) { h1.textContent = d.label; intro.textContent = d.note + '. Handcrafted forms of ' + d.label.replace(/^(Lord|Maa) /, '') + ', in UV resin and finished by hand.'; crumbs += '<li aria-current="page">' + d.label + '</li>'; document.title = d.label + ' idols – Divine Heritage Idols'; }
    else if (c) { h1.textContent = c.label; intro.textContent = 'A curated edit from the collection, gathered by form and finish.'; crumbs += '<li aria-current="page">' + c.label + '</li>'; document.title = c.label + ' – Divine Heritage Idols'; }
    else { h1.textContent = state.sort === 'new' ? 'New Arrivals' : 'The Collection'; intro.textContent = 'Sculptures of the deities, designed digitally, printed in UV resin and finished by hand. Browse by deity, or refine by price, finish and size.'; crumbs = crumbs.replace('<li><a href="shop.html">Shop</a></li>', '<li' + (state.sort === 'new' ? '><a href="shop.html">Shop</a></li><li aria-current="page">New Arrivals' : ' aria-current="page">Shop') + '</li>'); document.title = 'The Collection – Divine Heritage Idols'; }
    $('#crumbs').innerHTML = crumbs;
    var gp = d ? V.byId(d.cover) : V.byId('panchmukhi-hanuman');
    $('#phGate').innerHTML = '<span class="gx"><span class="gx__w"><img class="gx__i" src="assets/cutouts/' + gp.id + '.png" alt=""></span><img class="gx__f" src="assets/art/gate-frame-1.svg" alt=""></span>';
    $('#dnav').innerHTML = '<button type="button" class="' + (!state.deity.length && !state.collection ? 'is-on' : '') + '" data-dnav="">All idols</button>' +
      D.deities.map(function (x) { return '<button type="button" class="' + (state.deity.length === 1 && state.deity[0] === x.key && !state.collection ? 'is-on' : '') + '" data-dnav="' + x.key + '">' + x.label.replace(/^Lord /, '') + '</button>'; }).join('');
  }
  function chips() {
    var out = [];
    state.deity.forEach(function (k) { var d = D.deities.filter(function (x) { return x.key === k; })[0]; out.push(['deity', k, d ? d.label : k]); });
    state.finish.forEach(function (k) { out.push(['finish', k, k]); });
    state.size.forEach(function (k) { out.push(['size', k, sizes.filter(function (s) { return s.k === k; })[0].label]); });
    if (state.collection) out.push(['collection', '', D.collections.filter(function (c) { return c.key === state.collection; })[0].label]);
    if (state.min != null || state.max != null) out.push(['price', '', (state.min != null ? inr(state.min) : '₹0') + ' – ' + (state.max != null ? inr(state.max) : 'any')]);
    $('#fChips').innerHTML = out.map(function (c) { return '<span class="fchip">' + c[2] + '<button type="button" data-rm="' + c[0] + '" data-v="' + c[1] + '" aria-label="Remove filter ' + c[2] + '">×</button></span>'; }).join('') +
      (out.length ? '<button class="link-btn" type="button" data-clear>Clear all</button>' : '');
  }
  function interlude() {
    return '<aside class="interlude rv"><div class="interlude__art" aria-hidden="true"></div><div class="interlude__in"><span class="eyebrow">Heritage</span>' +
      '<p class="interlude__q">Every form carries a prayer.</p><p>Designed digitally. Printed in UV resin. Finished by hand.</p><a class="link-arrow" href="index.html#heritage">The story behind the craft</a></div></aside>';
  }
  function render() {
    var all = sorted(D.products.filter(matches)), n = all.length;
    title(); chips();
    $('#shopCount').textContent = n + (n === 1 ? ' idol' : ' idols');
    var grid = $('#shopGrid');
    if (!n) {
      grid.innerHTML = '<div class="empty"><img src="assets/art/lotus-mark.svg" alt="" width="64" height="64"><h2>No idols match these filters</h2><p>Try widening your price range or removing a filter.</p><button class="btn btn--primary" type="button" data-clear>Clear all filters</button></div>';
      $('#loadMore').innerHTML = ''; sync(); return;
    }
    var vis = all.slice(0, state.shown);
    grid.innerHTML = vis.map(function (p, i) { return V.card(p, { delay: (i % 3) * .07, frame: 3 }) + (i === 4 && n >= 7 && state.shown >= 6 ? interlude() : ''); }).join('');
    V.observe(grid);
    $('#loadMore').innerHTML = state.shown < n ?
      '<p>Showing ' + vis.length + ' of ' + n + ' idols</p><div class="meter"><i style="width:' + Math.round(vis.length / n * 100) + '%"></i></div><button class="btn btn--ghost" type="button" id="moreBtn">Load more</button>' :
      (n > PAGE ? '<p>You have seen all ' + n + ' idols</p>' : '');
    sync();
  }
  function sync() {
    var q = new URLSearchParams();
    if (state.deity.length) q.set('deity', state.deity.join(','));
    if (state.finish.length) q.set('finish', state.finish.join(','));
    if (state.collection) q.set('collection', state.collection);
    if (state.sort !== 'featured') q.set('sort', state.sort);
    try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '')); } catch (e) { /* file or sandbox */ }
  }
  function refresh(keepPage) { if (!keepPage) state.shown = PAGE; renderPanel(); render(); }

  /* ---------- events ---------- */
  $('#filters').addEventListener('change', function (e) {
    var t = e.target; if (!t.dataset.f) return;
    var g = t.dataset.f, v = t.value;
    if (g === 'stock') { state.stock = t.checked; }
    else { var i = state[g].indexOf(v); if (t.checked && i < 0) state[g].push(v); if (!t.checked && i > -1) state[g].splice(i, 1); }
    if (g === 'deity') state.collection = null;
    state.shown = PAGE; render();
  });
  var pt;
  function price() {
    clearTimeout(pt);
    pt = setTimeout(function () {
      var a = $('#pMin').value, b = $('#pMax').value;
      state.min = a === '' ? null : +a; state.max = b === '' ? null : +b;
      state.shown = PAGE; chips(); render(); $$('#fPresets .preset').forEach(function (x, i) { x.classList.toggle('is-on', presets[i][1] === state.min && presets[i][2] === state.max); });
    }, 350);
  }
  $('#pMin').addEventListener('input', price); $('#pMax').addEventListener('input', price);
  $('#sort').value = state.sort;
  $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; refresh(); });

  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-preset]'))) { var p = presets[+el.dataset.preset]; state.min = p[1]; state.max = p[2]; refresh(); return; }
    if ((el = t.closest('[data-dnav]'))) { state.deity = el.dataset.dnav ? [el.dataset.dnav] : []; state.collection = null; refresh(); if (window.__lenis) window.__lenis.scrollTo($('.shop').offsetTop - 120); else window.scrollTo({ top: $('.shop').offsetTop - 120, behavior: V.reduce ? 'auto' : 'smooth' }); return; }
    if ((el = t.closest('[data-rm]'))) {
      var g = el.dataset.rm, v = el.dataset.v;
      if (g === 'price') { state.min = state.max = null; } else if (g === 'collection') { state.collection = null; } else { state[g].splice(state[g].indexOf(v), 1); }
      refresh(); return;
    }
    if (t.closest('[data-clear]') || t.id === 'clearAll') { state.deity = []; state.finish = []; state.size = []; state.min = state.max = null; state.stock = false; state.collection = null; refresh(); return; }
    if (t.id === 'moreBtn') { state.shown += PAGE; render(); return; }
  });

  /* mobile filter drawer */
  var panel = $('#filters'), scrim = $('#fScrim'), openBtn = $('#filterOpen');
  function drawer(on) { panel.classList.toggle('is-open', on); scrim.classList.toggle('is-on', on); openBtn.setAttribute('aria-expanded', on); document.body.classList.toggle('is-locked', on); }
  openBtn.addEventListener('click', function () { drawer(true); });
  ['#filterClose', '#filterApply'].forEach(function (s) { $(s).addEventListener('click', function () { drawer(false); }); });
  scrim.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });

  refresh();
})();
