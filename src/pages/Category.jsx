import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useShop, catUrl } from '../lib/shop.jsx';
import { ProductCard, PageHero } from '../components/Cards.jsx';

const sorts = {
  featured: ['Featured', (a, b) => a.best - b.best],
  'price-asc': ['Price, low to high', (a, b) => a.price - b.price || a.best - b.best],
  'price-desc': ['Price, high to low', (a, b) => b.price - a.price || a.best - b.best],
  name: ['Name, A to Z', (a, b) => a.name.localeCompare(b.name)]
};

export default function Category() {
  const { D, cover } = useShop();
  const params = useParams();
  const [sort, setSort] = useState('featured');
  const type = params.type === 'collection' ? 'collection' : 'deity';
  const groups = type === 'deity' ? D.deities : D.collections;
  const inGroup = (p, k) => (type === 'deity' ? p.deity === k : p.collections.includes(k));
  const count = (k) => D.products.filter((p) => inGroup(p, k)).length;
  const title = type === 'deity' ? 'Shop by deity' : 'Collections';
  const cat = groups.find((g) => g.key === params.key);
  useEffect(() => { document.title = (cat ? cat.label : title) + ' – Divine Heritage Idols'; }, [cat, title]);

  const tiles = (cls) => (
    <div className={'ctiles ' + cls}>
      {groups.map((g) => (
        <Link key={g.key} className={'ctile' + (cat && g.key === cat.key ? ' is-on' : '')} to={catUrl(type, g.key)} aria-current={cat && g.key === cat.key ? 'page' : undefined}>
          <span className="ctile__img"><img src={cover(g)} alt="" loading="lazy" /></span>
          <span className="ctile__name">{g.label}</span><span className="ctile__n">{count(g.key)} {count(g.key) === 1 ? 'piece' : 'pieces'}</span>
        </Link>
      ))}
    </div>
  );

  if (!cat) {
    return (
      <>
        <PageHero title={title} intro={type === 'deity' ? 'Choose the form you pray to' : 'Pieces gathered by form and finish'} crumbs={[[title]]} />
        <section className="sec pattern"><div className="wrap">{tiles('ctiles--lg')}</div></section>
      </>
    );
  }
  const n = count(cat.key);
  const list = D.products.filter((p) => inGroup(p, cat.key)).sort(sorts[sort][1]);
  return (
    <>
      <PageHero title={cat.label} img={cover(cat)} crumbs={[[title, '/category/' + type], [cat.label]]}
        intro={(type === 'deity' && cat.note ? cat.note + '. ' : '') + n + ' handcrafted ' + (n === 1 ? 'piece' : 'pieces') + ' in UV resin, finished by hand'} />
      <nav className="wrap crail" aria-label={title}>{tiles('ctiles--rail')}</nav>
      <section className="wrap cat">
        <div className="cat__bar">
          <p className="shop__count">{n} {n === 1 ? 'idol' : 'idols'}</p>
          <label className="sort"><span className="sr">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>{Object.entries(sorts).map(([k, [label]]) => <option key={k} value={k}>Sort: {label}</option>)}</select>
          </label>
        </div>
        <div className="grid-related">{list.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 0.07} frame={3} />)}</div>
        <p className="center-cta"><Link className="btn btn--ghost" to={'/shop?' + type + '=' + encodeURIComponent(cat.key)}>Filter these in the shop</Link></p>
      </section>
    </>
  );
}
