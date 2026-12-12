'use client';
import { Link } from '../lib/router.jsx';
import { useShop, inr, off } from '../lib/shop.jsx';
import { Heart } from './Icons.jsx';

export function Gate({ p, frame = 1, glow, eager }) {
  return (
    <span className="gx" style={glow ? { '--glow': glow } : undefined}>
      <span className="gx__w"><img className="gx__i" src={p.cut} srcSet={p.cutSet || undefined} sizes="(max-width: 640px) 45vw, 300px" alt={p.name + ' sculpture'} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" /></span>
      <img className="gx__f" src={'/assets/art/gate-frame-' + frame + '.svg'} alt="" loading={eager ? 'eager' : 'lazy'} />
    </span>
  );
}

export function Price({ p }) {
  return <><b>{inr(p.price)}</b>{p.mrp > p.price && <><s>{inr(p.mrp)}</s><em>{off(p)}% off</em></>}</>;
}

export function ProductCard({ p, delay = 0, frame = 1, eager }) {
  const { wish, toggleWish, add, setQuick } = useShop();
  const tag = !p.inStock ? 'Sold out' : p.isNew ? 'New' : off(p) ? off(p) + '% off' : '';
  return (
    <article className={eager ? 'pcard' : 'pcard rv'} style={{ '--d': delay + 's' }}>
      <Link className="pcard__media" to={'/product/' + p.id} style={{ '--plate': p.plate }} aria-label={p.name}>
        {tag && <span className="pcard__tag">{tag}</span>}
        <Gate p={p} frame={frame} eager={eager} />
      </Link>
      <button className="pcard__wish" type="button" onClick={() => toggleWish(p.id)} aria-pressed={wish.includes(p.id)} aria-label={'Save ' + p.name + ' to wishlist'}><Heart /></button>
      <div className="pcard__body">
        <p className="pcard__cat">{p.deityLabel} · {p.finish}</p>
        <h3 className="pcard__name"><Link to={'/product/' + p.id}>{p.name}</Link></h3>
        <p className="pcard__price"><Price p={p} /></p>
        <div className="pcard__actions">
          <button className="btn btn--ghost" type="button" onClick={() => setQuick(p.id)}>Quick view</button>
          <button className="btn btn--primary" type="button" onClick={() => add(p.id)} disabled={!p.inStock}>{p.inStock ? 'Add to bag' : 'Sold out'}</button>
        </div>
      </div>
    </article>
  );
}

export function PageHero({ title, intro, crumbs, img, gate, children }) {
  return (
    <section className="page-hero dark">
      <div className="page-hero__art" aria-hidden="true" />
      {img && <div className="page-hero__photo" aria-hidden="true"><img src={img} alt="" /></div>}
      {gate && <div className="page-hero__gate" aria-hidden="true"><Gate p={gate} /></div>}
      <div className="wrap page-hero__in">
        <nav aria-label="Breadcrumb"><ol className="crumbs"><li><Link to="/">Home</Link></li>
          {crumbs.map(([label, to]) => <li key={label} aria-current={to ? undefined : 'page'}>{to ? <Link to={to}>{label}</Link> : label}</li>)}
        </ol></nav>
        <h1>{title}</h1>
        <p>{intro}</p>
        {children}
      </div>
    </section>
  );
}
