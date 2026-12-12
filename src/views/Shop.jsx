'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from '../lib/router.jsx';
import { useShop, inr } from '../lib/shop.jsx';
import { ProductCard, PageHero } from '../components/Cards.jsx';
import { Close } from '../components/Icons.jsx';

const PAGE = 9;
const sizes = [
  { k: 's1', label: 'Up to 8.5 cm', test: (h) => h != null && h <= 8.5 },
  { k: 's2', label: '8.5 to 10 cm', test: (h) => h != null && h > 8.5 && h <= 10 },
  { k: 's3', label: 'Over 10 cm', test: (h) => h != null && h > 10 },
  { k: 'sx', label: 'Height not listed', test: (h) => h == null }
];
const presets = [['Any price', null, null], ['Under ₹1,000', null, 1000], ['₹1,000 – ₹1,500', 1000, 1500], ['Above ₹1,500', 1500, null]];
const sorts = {
  featured: ['Featured', (a, b) => a.best - b.best],
  new: ['New arrivals', (a, b) => b.isNew - a.isNew || a.best - b.best],
  'price-asc': ['Price, low to high', (a, b) => a.price - b.price || a.best - b.best],
  'price-desc': ['Price, high to low', (a, b) => b.price - a.price || a.best - b.best],
  name: ['Name, A to Z', (a, b) => a.name.localeCompare(b.name)]
};

function Check({ label, n, on, change }) {
  return <label className="check"><input type="checkbox" checked={on} onChange={change} /><span className="check__box" /><span>{label}</span><small>{n}</small></label>;
}

export default function Shop() {
  const { D, byId } = useShop();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const list = (k) => (params.get(k) || '').split(',').filter(Boolean);
  const num = (k) => (params.get(k) ? +params.get(k) : null);
  const deity = list('deity'), finish = list('finish'), size = list('size');
  const min = num('min'), max = num('max'), stock = params.get('stock') === '1';
  const collection = params.get('collection'), q = (params.get('q') || '').toLowerCase(), sort = params.get('sort') || 'featured';

  const set = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      const s = Array.isArray(v) ? v.join(',') : v;
      if (s === null || s === '' || s === false) next.delete(k); else next.set(k, s === true ? '1' : s);
    });
    setParams(next, { replace: true });
    setShown(PAGE);
  };
  const flip = (k, values, v) => set({ [k]: values.includes(v) ? values.filter((x) => x !== v) : [...values, v], ...(k === 'deity' ? { collection: null } : {}) });
  const clear = () => set({ deity: null, finish: null, size: null, min: null, max: null, stock: null, collection: null, q: null });

  useEffect(() => { document.body.classList.toggle('is-locked', open); return () => document.body.classList.remove('is-locked'); }, [open]);

  const all = D.products.filter((p) =>
    (!q || (p.name + ' ' + p.deityLabel + ' ' + p.finish + ' ' + p.pose).toLowerCase().includes(q)) &&
    (!stock || p.inStock) && (!deity.length || deity.includes(p.deity)) && (!finish.length || finish.includes(p.finish)) &&
    (!collection || p.collections.includes(collection)) && (!size.length || sizes.some((s) => size.includes(s.k) && s.test(p.h))) &&
    (min == null || p.price >= min) && (max == null || p.price <= max)
  ).sort((sorts[sort] || sorts.featured)[1]);
  const vis = all.slice(0, shown);

  const d = deity.length === 1 && !collection ? D.deities.find((x) => x.key === deity[0]) : null;
  const c = collection ? D.collections.find((x) => x.key === collection) : null;
  const title = d ? d.label : c ? c.label : sort === 'new' ? 'New Arrivals' : 'The Collection';
  const intro = d ? (d.note ? d.note + '. ' : '') + 'Handcrafted forms in UV resin, finished by hand.'
    : c ? 'A curated edit from the collection, gathered by form and finish.'
    : 'Sculptures of the deities, designed digitally, printed in UV resin and finished by hand. Browse by deity, or refine by price, finish and size.';
  const hero = (d && byId(d.cover)) || byId('panchmukhi-hanuman') || D.products[0];

  const chips = [
    ...deity.map((k) => [D.deities.find((x) => x.key === k)?.label || k, () => flip('deity', deity, k)]),
    ...finish.map((k) => [k, () => flip('finish', finish, k)]),
    ...size.map((k) => [sizes.find((s) => s.k === k)?.label || k, () => flip('size', size, k)]),
    ...(c ? [[c.label, () => set({ collection: null })]] : []),
    ...(min != null || max != null ? [[(min != null ? inr(min) : '₹0') + ' – ' + (max != null ? inr(max) : 'any'), () => set({ min: null, max: null })]] : [])
  ];

  return (
    <>
      <PageHero title={title} intro={intro} gate={hero} crumbs={title === 'The Collection' ? [['Shop']] : [['Shop', '/shop'], [title]]}>
        <div className="dnav" role="group" aria-label="Browse by deity">
          <button type="button" className={!deity.length && !collection ? 'is-on' : ''} onClick={() => set({ deity: null, collection: null })}>All idols</button>
          {D.deities.map((x) => <button key={x.key} type="button" className={d && d.key === x.key ? 'is-on' : ''} onClick={() => set({ deity: x.key, collection: null })}>{x.label.replace(/^Lord /, '')}</button>)}
        </div>
      </PageHero>

      <section className="shop wrap" aria-label="Products">
        <div className="shop__bar">
          <div className="shop__left">
            <button className="btn btn--ghost filter-toggle" type="button" onClick={() => setOpen(true)} aria-expanded={open}>Filters</button>
            <p className="shop__count" aria-live="polite">{all.length} {all.length === 1 ? 'idol' : 'idols'}</p>
          </div>
          <label className="sort"><span className="sr">Sort by</span>
            <select value={sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? null : e.target.value })}>
              {Object.entries(sorts).map(([k, [label]]) => <option key={k} value={k}>Sort: {label}</option>)}
            </select>
          </label>
        </div>
        <div className="shop__layout">
          <aside className={'filters' + (open ? ' is-open' : '')} aria-label="Filters" data-lenis-prevent="">
            <div className="filters__head"><h2>Filter</h2><button className="ibtn" type="button" onClick={() => setOpen(false)} aria-label="Close filters"><Close fill="none" stroke="currentColor" strokeWidth="1.5" /></button></div>
            <details className="fgroup" open><summary>Deity</summary><div>{D.deities.map((x) => <Check key={x.key} label={x.label} n={D.products.filter((p) => p.deity === x.key).length} on={deity.includes(x.key)} change={() => flip('deity', deity, x.key)} />)}</div></details>
            <details className="fgroup" open><summary>Price</summary>
              <div className="presets">{presets.map(([label, a, b]) => <button key={label} type="button" className={'preset' + (a === min && b === max ? ' is-on' : '')} onClick={() => set({ min: a, max: b })}>{label}</button>)}</div>
              <div className="pricebox">
                {[['min', 'Min ₹', min], ['max', 'Max ₹', max]].map(([k, ph, v]) => <label key={k}><span className="sr">{ph}</span><input type="number" min="0" step="50" placeholder={ph} inputMode="numeric" value={v ?? ''} onChange={(e) => set({ [k]: e.target.value })} /></label>)}
              </div>
            </details>
            <details className="fgroup" open><summary>Material &amp; finish</summary><p className="fnote">Every piece is UV resin.</p><div>{D.finishes.map((f) => <Check key={f} label={f} n={D.products.filter((p) => p.finish === f).length} on={finish.includes(f)} change={() => flip('finish', finish, f)} />)}</div></details>
            <details className="fgroup" open><summary>Size</summary><div>{sizes.map((s) => <Check key={s.k} label={s.label} n={D.products.filter((p) => s.test(p.h)).length} on={size.includes(s.k)} change={() => flip('size', size, s.k)} />)}</div></details>
            <details className="fgroup" open><summary>Availability</summary><Check label="In stock" n={D.products.filter((p) => p.inStock).length} on={stock} change={() => set({ stock: !stock })} /></details>
            <button className="btn btn--ghost btn--block" type="button" style={{ marginTop: '1rem' }} onClick={clear}>Clear all filters</button>
            <button className="btn btn--primary btn--block filters__apply" type="button" style={{ marginTop: '.7rem' }} onClick={() => setOpen(false)}>Show results</button>
          </aside>
          <div className={'scrim' + (open ? ' is-on' : '')} onClick={() => setOpen(false)} />
          <div className="shop__main">
            <div className="fchips" aria-label="Active filters">
              {chips.map(([label, remove]) => <span className="fchip" key={label}>{label}<button type="button" onClick={remove} aria-label={'Remove filter ' + label}>×</button></span>)}
              {chips.length > 0 && <button className="link-btn" type="button" onClick={clear}>Clear all</button>}
            </div>
            <div className="grid-shop">
              {vis.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 3) * 0.07} frame={3} eager={i < 3} />)}
              {!all.length && <div className="empty"><img src="/assets/art/lotus-mark.svg" alt="" width="64" height="64" /><h2>No idols match these filters</h2><p>Try widening your price range or removing a filter.</p><button className="btn btn--primary" type="button" onClick={clear}>Clear all filters</button></div>}
            </div>
            <div className="loadmore">
              {shown < all.length
                ? <><p>Showing {vis.length} of {all.length} idols</p><div className="meter"><i style={{ width: Math.round(vis.length / all.length * 100) + '%' }} /></div><button className="btn btn--ghost" type="button" onClick={() => setShown(shown + PAGE)}>Load more</button></>
                : all.length > PAGE && <p>You have seen all {all.length} idols</p>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
