/* Demo dome shop: reads the products tagged "demo-dome" from the WordPress store.
   Each product carries three attributes: Model (a .glb address), Pedestal (1-10, the spot in the dome) and Finish.
   Add, remove or reorder products in WordPress and this page follows within about five minutes. */
const STORE = (process.env.STORE_URL || 'https://verdant-magenta-turkey-89.hostingersite.com').replace(/\/$/, '');

/* The dome has 7 pavilions. Only products with Pedestal 1..7 are listed, so nothing can stand outside a pavilion. */
const PAVILIONS = 7;

const attr =(w, name) => {
  const a = (w.attributes || []).find((x) => String(x.name).toLowerCase() === name);
  return a && a.terms && a.terms[0] ? String(a.terms[0].name) : '';
};

export async function loadDomeItems() {
  try {
    const r = await fetch(STORE + '/wp-json/wc/store/v1/products?per_page=100&tag=demo-dome', { next: { revalidate: 300 } });
    if (!r.ok) return [];
    const list = await r.json();
    return list.filter((w) => { const s = parseInt(attr(w, 'pedestal'), 10); return s >= 1 && s <= PAVILIONS; }).map((w) => {
      const unit = Math.pow(10, w.prices.currency_minor_unit);
      const model = attr(w, 'model');
      const img = w.images && w.images[0];
      return {
        id: w.id, slug: w.slug, name: String(w.name).replace(/^Demo\s+/i, ''),
        price: +w.prices.price / unit, finish: attr(w, 'finish') || 'Standard', height: attr(w, 'height'),
        slot: parseInt(attr(w, 'pedestal'), 10) || 99,
        model: /^https:\/\/\S+\.glb$/i.test(model) ? model : '',
        img: img ? img.src : '', thumb: img ? (img.thumbnail || img.src) : ''
      };
    }).sort((a, b) => a.slot - b.slot);
  } catch (e) {
    return [];
  }
}
