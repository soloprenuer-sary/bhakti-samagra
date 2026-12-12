'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '../lib/router.jsx';
import { useShop, inr } from '../lib/shop.jsx';
import { ProductCard, Price } from '../components/Cards.jsx';
import { fine } from '../lib/motion.js';
import * as I from '../components/Icons.jsx';

const Viewer = dynamic(() => import('../three/Viewer.jsx'), { ssr: false, loading: () => <div className="viewer"><p>Loading 3D view</p></div> });

export default function Product({ html }) {
  const { id } = useParams();
  const { byId } = useShop();
  const p = byId(encodeURIComponent(id)) || byId(id);
  if (!p) {
    return (
      <section className="nf wrap"><img src="/assets/art/lotus-mark.svg" alt="" width="64" height="64" /><h1 className="h2">This idol could not be found</h1>
        <p className="lede">The piece you are looking for may have moved. Explore the full collection instead.</p><Link className="btn btn--primary" to="/shop">Explore the collection</Link></section>
    );
  }
  return <Detail p={p} html={html} key={p.id} />;
}

function Gallery({ p }) {
  const photos = p.gallery.length > 1;
  const views = photos ? p.gallery.map((src, i) => ({ label: 'Photo ' + (i + 1), src, set: p.sets?.[i], scale: 1, origin: '50% 50%' })) : [
    { label: 'Full view', src: p.img, scale: 1, origin: '50% 100%' },
    { label: 'Detail', src: p.img, scale: 2.1, origin: '50% 20%' },
    { label: 'Base', src: p.img, scale: 2.1, origin: '50% 92%' }
  ];
  const [hover, setHover] = useState(false);
  useEffect(() => setHover(fine), []);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(null);
  const v = views[view];
  const zoomable = photos || view === 0;
  const point = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  };
  return (
    <>
      <div className="thumbs" role="group" aria-label="Product views">
        {views.map((x, i) => (
          <button key={i} className="thumb" type="button" style={{ '--plate': p.plate }} aria-label={x.label} aria-current={i === view} onClick={() => { setView(i); setZoom(null); }}>
            <img src={x.src} srcSet={x.set || undefined} sizes="100px" alt="" loading="lazy" style={{ transform: 'scale(' + x.scale + ')', transformOrigin: x.origin }} />
          </button>
        ))}
      </div>
      <div className="stage stage--photo" style={{ '--plate': p.plate }}
        onMouseMove={(e) => fine && zoomable && setZoom(point(e))}
        onMouseLeave={() => fine && setZoom(null)}
        onClick={(e) => !fine && zoomable && setZoom(zoom ? null : point(e))}>
        <div className="stage__photo"><img src={v.src} srcSet={v.set || undefined} sizes="(max-width: 980px) 100vw, 560px" fetchPriority="high" alt={p.name + ' sculpture'} style={{ transformOrigin: zoom || v.origin, transform: 'scale(' + (zoom ? 1.9 : v.scale) + ')' }} /></div>
        <span className="stage__hint">{zoomable ? (hover ? 'Hover to zoom' : 'Tap to zoom') : v.label}</span>
      </div>
    </>
  );
}

function Detail({ p, html }) {
  const { D, add, wish, toggleWish, toast } = useShop();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [three, setThree] = useState(false);
  const siblings = D.products.filter((x) => x.deity === p.deity && x.id !== p.id);
  const score = (x) => (x.deity === p.deity ? 0 : 100) + (x.collections.some((c) => p.collections.includes(c)) ? 0 : 50) + x.best;
  const related = D.products.filter((x) => x.id !== p.id).sort((a, b) => score(a) - score(b)).slice(0, 4);

  const specs = [['Deity', p.deityLabel], ['Pose', p.pose || 'To be added'], ['Material', 'UV resin (3D printed)'], ['Finish', p.finish], ['Height', p.h ? p.h + ' cm' : 'To be added'], ['Width and depth', 'To be added'], ['Weight', 'To be added']];

  return (
    <>
      <section className="pdp wrap">
        <nav aria-label="Breadcrumb"><ol className="crumbs"><li><Link to="/">Home</Link></li><li><Link to="/shop">Shop</Link></li><li><Link to={'/shop?deity=' + p.deity}>{p.deityLabel}</Link></li><li aria-current="page">{p.name}</li></ol></nav>
        <div className="pdp__grid">
          <div className="pdp__media">
            <div className="viewtabs" role="group" aria-label="View">
              <button type="button" aria-pressed={!three} onClick={() => setThree(false)}>Photos</button>
              <button type="button" aria-pressed={three} onClick={() => setThree(true)}>{p.model ? '3D model' : '3D shrine view'}</button>
            </div>
            {three
              ? <Viewer p={p} />
              : <div className="gallery"><Gallery p={p} /></div>}
          </div>
          <div className="pdp__info">
            <span className="eyebrow eyebrow--left">{p.deityLabel}</span>
            <h1 className="pdp__title">{p.name}</h1>
            <div className="price-line"><Price p={p} /></div>
            {!p.inStock && <p className="stock-out">Sold out</p>}
            <p className="pdp__lede">{p.desc}</p>
            {siblings.length > 0 && (
              <div className="opt"><h3>Other forms of {p.deityLabel}</h3><div className="variants">
                {[p, ...siblings].map((x) => (
                  <Link key={x.id} className="variant" to={'/product/' + x.id} aria-current={x.id === p.id}><i style={{ '--plate': x.plate }}><img src={x.thumb} alt="" loading="lazy" /></i><span>{x.name.replace(/^Mahayogi |^Shri |^Arulmigu /, '')} · {x.finish}</span></Link>
                ))}
              </div></div>
            )}
            <div className="opt"><h3>Material &amp; size</h3><div className="spec-chips"><span className="spec-chip"><b>Material</b> UV resin</span><span className="spec-chip"><b>Finish</b> {p.finish}</span><span className="spec-chip"><b>Height</b> {p.h ? p.h + ' cm' : 'see specifications'}</span></div></div>
            <div className="buy">
              <div className="qty" role="group" aria-label="Quantity"><button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button><span aria-live="polite">{qty}</span><button type="button" onClick={() => setQty(Math.min(9, qty + 1))} aria-label="Increase quantity">+</button></div>
              <button className="btn btn--primary" type="button" id="addBtn" disabled={!p.inStock} onClick={() => add(p.id, qty)}>{p.inStock ? 'Add to bag' : 'Sold out'}</button>
              <button className="wishbtn" type="button" onClick={() => toggleWish(p.id)} aria-pressed={wish.includes(p.id)} aria-label="Save to wishlist"><I.Heart /></button>
            </div>
            <button className="btn btn--ghost btn--block" type="button" disabled={!p.inStock} onClick={() => { add(p.id, qty); navigate('/checkout'); }}>Buy now</button>
            <ul className="assure">
              <li><I.Truck /><div><b>Delivery information</b><span>Dispatch and delivery timelines are confirmed at checkout.</span></div></li>
              <li><I.Box /><div><b>Carefully packed</b><span>Wrapped and cushioned to arrive intact.</span></div></li>
              <li><I.Help /><div><b>We are here to help</b><span>Write to us with any question about this piece.</span></div></li>
            </ul>
            <section className="pdesc" id="description" aria-labelledby="descTitle">
              <h2 id="descTitle">About this idol</h2>
              {/* WooCommerce descriptions are sanitised in lib/catalog.js before they reach here */}
              {html
                ? <div className="pdesc__body" dangerouslySetInnerHTML={{ __html: html }} />
                : <div className="pdesc__body"><p>{p.desc}</p><p>Each sculpture is designed digitally, printed in UV resin and finished by hand before it is inspected and packed.</p></div>}
              <div><h3>Highlights</h3><ul className="pdesc__list"><li>{p.craft}</li><li>UV resin, {p.finish.toLowerCase()} finish</li>{p.pose && <li>{p.pose}</li>}<li>A compact piece for a shelf, mandir or desk</li></ul></div>
              <div><h3>Specifications</h3><table className="specs"><tbody>{specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table></div>
              <div><h3>In the box</h3><p>The idol, wrapped and cushioned for transit.</p></div>
              <div><h3>Care</h3><p>Dust gently with a soft, dry cloth. Keep away from long direct sunlight and moisture. <Link to="/care">More on care</Link></p></div>
              <div><h3>Shipping and returns</h3><p>See <Link to="/shipping">shipping information</Link> and <Link to="/returns">returns and refunds</Link>.</p></div>
            </section>
          </div>
        </div>
      </section>
      <section className="reviews" aria-labelledby="revTitle"><div className="wrap"><div className="reviews__box">
        <div><div className="reviews__stars" aria-hidden="true">✦ ✦ ✦ ✦ ✦</div><h2 id="revTitle">Customer reviews</h2></div>
        <div><p>There are no reviews for this piece yet. Once customers have shared their feedback, ratings and reviews will appear here.</p><p style={{ marginTop: '1.2rem' }}><button className="btn btn--ghost" type="button" onClick={() => toast('Reviews open once the store is live')}>Write a review</button></p></div>
      </div></div></section>
      <section className="related wrap" aria-labelledby="relTitle">
        <header className="sec-head rv"><span className="eyebrow">You may also admire</span><h2 className="h2" id="relTitle">Related <em>pieces</em></h2><div className="divider" aria-hidden="true" /></header>
        <div className="grid-related">{related.map((x, i) => <ProductCard key={x.id} p={x} delay={i * 0.08} frame={3} />)}</div>
      </section>
      <div className="sticky-buy" id="stickyBuy"><b>{inr(p.price)}</b><button className="btn btn--primary" type="button" disabled={!p.inStock} onClick={() => add(p.id)}>Add to bag</button></div>
    </>
  );
}
