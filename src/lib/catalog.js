/* Catalogue and WooCommerce Store API adapter.
   Conventions in WordPress (see BACKEND.md):
     categories under a parent "deity" -> Shop by deity; under "collection" -> Collections
     attributes Finish, Height, Pose -> filters; attribute Model (a .glb address) -> 3D viewer
     tag "new" -> New arrivals; an image with "cutout" in its name -> used inside the frames */
import demo from './demo.js';

export const config = {
  api: import.meta.env.VITE_STORE_API || '',
  accountUrl: import.meta.env.VITE_ACCOUNT_URL || '',
  trackUrl: import.meta.env.VITE_TRACK_URL || ''
};
export const live = !!config.api;
const cfg = config;

function modelUrl(w) {
  const a = (w.attributes || []).find((x) => x.name.toLowerCase() === 'model');
  const u = a && a.terms && a.terms[0] ? a.terms[0].name : '';
  return /^https:\/\/\S+\.glb$/i.test(u) ? u : '';
}
  var base = cfg.api.replace(/\/$/, '') + '/wc/store/v1';
  var token = null, nonce = null;
  try { token = localStorage.getItem('dh.token'); } catch (e) { /* storage unavailable */ }

  function call(path, opts) {
    opts = opts || {};
    var headers = { 'Accept': 'application/json' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (token) headers['Cart-Token'] = token;
    if (nonce) headers['Nonce'] = nonce;
    return fetch(base + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined }).then(function (r) {
      var t = r.headers.get('Cart-Token'), n = r.headers.get('Nonce');
      if (t) { token = t; try { localStorage.setItem('dh.token', t); } catch (e) { /* ignore */ } }
      if (n) nonce = n;
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(plain(j.message || 'The store did not respond (' + r.status + ')'));
        return j;
      });
    });
  }

  /* text from WordPress is escaped before it goes anywhere near innerHTML */
  function plain(s) { var d = new DOMParser().parseFromString(String(s || ''), 'text/html'); return (d.body.textContent || '').trim(); }
  /* no markup characters survive, and no HTML entities are left to show up in titles */
  function esc(s) { return plain(s).replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”').replace(/'/g, '’'); }
  /* product descriptions keep their formatting, without scripts, styles or event handlers */
  function safeHtml(s) {
    var d = new DOMParser().parseFromString(String(s || ''), 'text/html');
    var ok = /^(P|BR|UL|OL|LI|STRONG|B|EM|I|H2|H3|H4|TABLE|THEAD|TBODY|TR|TD|TH|IMG|A|DIV|SPAN|FIGURE|FIGCAPTION|BLOCKQUOTE)$/;
    Array.prototype.slice.call(d.body.querySelectorAll('*')).forEach(function (el) {
      if (!ok.test(el.tagName)) { el.remove(); return; }
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        var n = a.name.toLowerCase();
        var keep = n === 'alt' || ((n === 'src' || n === 'href') && /^(https?:|\/)/i.test(a.value.trim()));
        if (!keep) el.removeAttribute(a.name);
      });
      if (el.tagName === 'IMG') el.setAttribute('loading', 'lazy');
    });
    return d.body.innerHTML;
  }
  function url(u) { return /^https?:\/\//i.test(u || '') ? u.replace(/"/g, '%22') : '/assets/art/lotus-mark.svg'; }

  var plates = ['cream', 'champagne', 'sand', 'mist-teal', 'mist-rose', 'mist-pink', 'mist-sky', 'mist-sage', 'mist-saffron', 'mist-lilac'];

  function map(list, cats) {
    var root = function (slug) { return cats.filter(function (c) { return c.slug === slug && !c.parent; })[0]; };
    var kids = function (slug) { var r = root(slug); return r ? cats.filter(function (c) { return c.parent === r.id && c.count > 0; }) : []; };
    var dCats = kids('deity'), cCats = kids('collection');
    var finishes = [];
    var products = list.map(function (w, i) {
      var attr = function (name) {
        var a = (w.attributes || []).filter(function (x) { return plain(x.name).toLowerCase().indexOf(name) === 0; })[0];
        return a && a.terms && a.terms[0] ? esc(a.terms[0].name) : '';
      };
      var mine = (w.categories || []).map(function (c) { return c.id; });
      var deity = dCats.filter(function (c) { return mine.indexOf(c.id) > -1; })[0];
      var unit = Math.pow(10, w.prices.currency_minor_unit);
      var price = +w.prices.price / unit, mrp = +w.prices.regular_price / unit;
      var imgs = w.images || [];
      var isCut = function (m) { return /cutout/i.test((m.name || '') + ' ' + (m.alt || '') + ' ' + (m.src || '')); };
      var cut = imgs.filter(isCut)[0];
      var photos = imgs.filter(function (m) { return !isCut(m); });
      if (!photos.length) photos = imgs;
      var main = url(photos[0] && photos[0].src);
      var finish = attr('finish') || 'Standard';
      if (finishes.indexOf(finish) < 0) finishes.push(finish);
      var tags = (w.tags || []).map(function (t) { return t.slug; });
      var h = parseFloat(attr('height'));
      return {
        id: encodeURIComponent(w.slug), wcId: w.id, name: esc(w.name),
        deity: deity ? deity.slug : 'other', deityLabel: deity ? esc(deity.name) : 'Sculpture',
        finish: finish, h: isNaN(h) ? null : h, pose: attr('pose') || '', price: price, mrp: mrp > price ? mrp : price,
        plate: 'var(--p-' + plates[i % plates.length] + ')',
        collections: cCats.filter(function (c) { return mine.indexOf(c.id) > -1; }).map(function (c) { return c.slug; }),
        best: i + 1, isNew: tags.indexOf('new') > -1, desc: esc(w.short_description) || esc(w.description).slice(0, 220),
        model: modelUrl(w), html: safeHtml(w.description), craft: 'Designed digitally, printed in UV resin and finished by hand.',
        img: main, cut: cut ? url(cut.src) : main, gallery: photos.map(function (m) { return url(m.src); }),
        inStock: w.is_in_stock !== false
      };
    });
    if (!products.length) throw new Error('The store has no published products yet');
    var group = function (arr, key) {
      return arr.map(function (c) {
        var first = products.filter(function (p) { return key === 'deity' ? p.deity === c.slug : p.collections.indexOf(c.slug) > -1; })[0];
        return { key: c.slug, label: esc(c.name), note: esc(c.description), cover: first && first.id, image: c.image ? url(c.image.src) : '' };
      }).filter(function (x) { return x.cover; });
    };
    return { products: products, deities: group(dCats, 'deity'), collections: group(cCats, 'collection'), finishes: finishes };
  }


export { call };

export async function loadCatalog() {
  if (!live) {
    demo.products.forEach((p) => Object.assign(p, { cut: '/assets/cutouts/' + p.id + '.png', gallery: [p.img], inStock: true, html: '', model: '', wcId: null }));
    return demo;
  }
  try {
    const c = JSON.parse(sessionStorage.getItem('dh.catalog'));
    if (c && Date.now() - c.at < 5 * 60000 && c.api === cfg.api) return c.data;
  } catch (e) { /* no cache */ }
  const [list, cats] = await Promise.all([call('/products?per_page=100'), call('/products/categories?per_page=100')]);
  const data = map(list, cats);
  try { sessionStorage.setItem('dh.catalog', JSON.stringify({ at: Date.now(), api: cfg.api, data })); } catch (e) { /* storage unavailable */ }
  return data;
}
