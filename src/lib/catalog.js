/* Catalogue, read on the server so product pages arrive as finished HTML.
   Conventions in WordPress (see BACKEND.md):
     categories under a parent "deity" -> Shop by deity; under "collection" -> Collections
     attributes Finish, Height, Pose -> filters; attribute Model (a .glb address) -> 3D viewer
     tag "new" -> New arrivals; an image with "cutout" in its name -> used inside the frames */
import sanitize from 'sanitize-html';
import demo from './demo.js';

const STORE = (process.env.STORE_URL || '').replace(/\/$/, '');

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘' };
function plain(s) {
  return sanitize(String(s || ''), { allowedTags: [], allowedAttributes: {} })
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : entities[e] || m)
    .trim();
}
/* product descriptions keep their formatting, without scripts, styles or event handlers */
const safeHtml = (s) => sanitize(String(s || ''), {
  allowedTags: ['p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'h2', 'h3', 'h4', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'img', 'a', 'div', 'span', 'figure', 'figcaption', 'blockquote'],
  allowedAttributes: { a: ['href'], img: ['src', 'alt', 'loading'] },
  allowedSchemes: ['https', 'http'],
  transformTags: { img: sanitize.simpleTransform('img', { loading: 'lazy' }) }
});

function modelUrl(w) {
  const a = (w.attributes || []).find((x) => x.name.toLowerCase() === 'model');
  const u = a && a.terms && a.terms[0] ? a.terms[0].name : '';
  return /^https:\/\/\S+\.glb$/i.test(u) ? u : '';
}
  function esc(s) { return plain(s).replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”').replace(/'/g, '’'); }
  function url(u) { return /^https?:\/\//i.test(u || '') ? u.replace(/"/g, '%22') : '/assets/art/lotus-mark.svg'; }

  var plates = ['cream', 'champagne', 'sand', 'mist-teal', 'mist-rose', 'mist-pink', 'mist-sky', 'mist-sage', 'mist-saffron', 'mist-lilac'];

  function map(list, cats) {
    list = list.filter(function (w) { return !(w.tags || []).some(function (t) { return t.slug === 'demo-dome'; }); });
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
        model: modelUrl(w), html: safeHtml(w.description),
        thumb: url((photos[0] && (photos[0].thumbnail || photos[0].src)) || ''), set: (photos[0] && photos[0].srcset) || '', cutSet: ((cut || photos[0]) && (cut || photos[0]).srcset) || '',
        sets: photos.map(function (m) { return m.srcset || ''; }), craft: 'Designed digitally, printed in UV resin and finished by hand.',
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



async function get(path) {
  const r = await fetch(STORE + '/wp-json/wc/store/v1' + path, { next: { revalidate: 300 } });
  if (!r.ok) throw new Error('The store did not respond (' + r.status + ')');
  return r.json();
}

/* never show demo prices on a connected store: a failure here shows the error page instead */
export async function loadCatalog() {
  if (!STORE) {
    return { ...demo, products: demo.products.map((p) => ({ ...p, cut: '/assets/cutouts/' + p.id + '.webp', thumb: p.img, gallery: [p.img], inStock: true, html: '', model: '', wcId: null })) };
  }
  const [list, cats] = await Promise.all([get('/products?per_page=100'), get('/products/categories?per_page=100')]);
  return map(list, cats);
}
