'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, usePathname, useSearchParams } from '../lib/router.jsx';
import { useShop, inr, catUrl } from '../lib/shop.jsx';
import { live } from '../lib/store-api.js';
import { lenis } from '../lib/motion.js';
import { Price } from './Cards.jsx';
import * as I from './Icons.jsx';

const messages = [
  ['Handcrafted devotional art', 'Finished by hand in UV resin'],
  ['New', 'The Golden Heritage collection has arrived'],
  live ? ['Secure checkout', 'Carefully packed'] : ['Prices shown are demo prices', 'Orders are not sent yet']
];

function Announce() {
  const [on, setOn] = useState(0);
  useEffect(() => { const t = setInterval(() => setOn((i) => (i + 1) % messages.length), 5200); return () => clearInterval(t); }, []);
  return (
    <div className="announce" role="region" aria-label="Announcements"><div className="announce__in">
      {messages.map(([a, b], i) => <p key={a} className={'announce__msg' + (i === on ? ' is-on' : '')}>{a}<b>◆</b>{b}</p>)}
    </div></div>
  );
}

const Logo = ({ light, style, size = 34 }) => (
  <Link className="logo" to="/" aria-label="Divine, home" style={style}>
    <span className="logo__row"><img src={'/assets/art/lotus-mark' + (light ? '-light' : '') + '.svg'} alt="" width={size} height={size} /><span className="logo__word">Divine</span></span>
    <span className="logo__tag">Heritage Idols &amp; Divine Art</span>
  </Link>
);

function Tile({ type, c, show }) {
  const { cover } = useShop();
  return (
    <Link className="mtile" to={catUrl(type, c.key)}>
      <span className="mtile__img">{show && <img src={cover(c)} alt="" />}</span>
      <span className="mtile__name">{c.label.replace(/^The | Collection$/g, '')}</span>
    </Link>
  );
}

/* reading the query string needs its own boundary, so the rest of the header is still built on the server */
function Query({ onChange }) {
  const [params] = useSearchParams();
  const q = params.toString();
  useEffect(() => onChange(q), [q, onChange]);
  return null;
}

export function Header() {
  const { D, byId, count, wish, setLayer } = useShop();
  const [menu, setMenu] = useState(null);
  const [seen, setSeen] = useState({});
  useEffect(() => { if (menu) setSeen((s) => ({ ...s, [menu]: true })); }, [menu]);
  const [stuck, setStuck] = useState(false);
  const timer = useRef();
  const ref = useRef();
  const pathname = usePathname();
  const [search, setSearch] = useState('');
  const feat = byId('nataraja') || D.products[0];

  useEffect(() => setMenu(null), [pathname, search]);
  useEffect(() => {
    const scroll = () => setStuck(window.scrollY > 8);
    const key = (e) => e.key === 'Escape' && setMenu(null);
    const size = () => document.documentElement.style.setProperty('--hdr-h', ref.current.offsetHeight + 'px');
    size();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', size);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', size); window.removeEventListener('keydown', key); };
  }, []);

  const hover = (name) => ({
    onMouseEnter: () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMenu(name), 80); },
    onMouseLeave: () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMenu(null), 180); }
  });
  /* touch screens open the menu on the first tap */
  const tap = (name) => (e) => { if (window.matchMedia('(hover: none)').matches && menu !== name) { e.preventDefault(); setMenu(name); } };
  const nav = (on) => (on ? 'page' : undefined);
  const isNew = pathname === '/shop' && /sort=new/.test(search);
  const trigger = (name, to, label) => (
    <div className={name === 'mega' ? 'has-mega' : 'has-drop'} {...hover(name)}>
      <Link to={to} className={name === 'mega' ? 'mega-trigger' : 'drop-trigger'} aria-haspopup="true" aria-expanded={menu === name} onFocus={() => setMenu(name)} onClick={tap(name)}>{label}</Link>
    </div>
  );

  return (
    <>
      <Suspense fallback={null}><Query onChange={setSearch} /></Suspense>
      <a className="skip" href="#main">Skip to content</a>
      <Announce />
      <header className={'hdr' + (stuck ? ' is-stuck' : '')} id="hdr" ref={ref} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(null); }}>
        <div className="wrap hdr__bar">
          <div className="hdr__nav hdr__nav--l">
            <button className="ibtn hdr__burger" type="button" onClick={() => setLayer('menu')} aria-label="Open menu"><I.Menu /></button>
            <nav className="hdr__nav" aria-label="Primary">
              <Link to="/" aria-current={nav(pathname === '/')}>Home</Link>
              <Link to="/shop" aria-current={nav(pathname === '/shop' && !isNew)}>Shop</Link>
              {trigger('mega', '/category/deity', 'Deities')}
              {trigger('drop', '/category/collection', 'Collections')}
            </nav>
          </div>
          <Logo />
          <div className="hdr__nav hdr__nav--r">
            <nav className="hdr__nav" aria-label="Secondary">
              <Link to="/shop?sort=new" aria-current={nav(isNew)}>New Arrivals</Link>
              <Link to="/about" aria-current={nav(pathname === '/about')}>About Us</Link>
              <Link to="/contact" aria-current={nav(pathname === '/contact')}>Contact</Link>
            </nav>
            <div className="hdr__icons">
              <button className="ibtn" type="button" onClick={() => setLayer('search')} aria-label="Search"><I.Search /></button>
              <Link className="ibtn" id="accountBtn" to="/account" aria-label="Account"><I.User /></Link>
              <button className="ibtn" type="button" onClick={() => setLayer('wish')} aria-label="Wishlist"><I.Heart /><span key={wish.length} className="cnt bump" data-n={wish.length}>{wish.length}</span></button>
              <button className="ibtn" type="button" onClick={() => setLayer('bag')} aria-label="Shopping bag"><I.Bag /><span key={count} className="cnt bump" data-n={count}>{count}</span></button>
            </div>
          </div>
        </div>
        <div className="hdr__edge" aria-hidden="true" />
        <div className={'mega' + (menu === 'mega' ? ' is-open' : '')} role="region" aria-label="Shop by deity" {...hover('mega')}>
          <div className="wrap mega__in">
            <div className="mega__tiles">{D.deities.map((d) => <Tile key={d.key} type="deity" c={d} show={seen.mega} />)}</div>
            <Link className="mega__feature" to={'/product/' + feat.id}>
              <div className="mega__fig" style={{ '--plate': feat.plate }}>{seen.mega && <img src={feat.img} alt="" />}</div><p>{feat.name}</p><span className="link-arrow">View the piece</span>
            </Link>
          </div>
          <div className="wrap mega__foot"><Link to="/category/deity">All deities</Link><Link to="/shop">All idols</Link><Link to="/shop?sort=new">New arrivals</Link></div>
        </div>
        <div className={'mega mega--col' + (menu === 'drop' ? ' is-open' : '')} role="region" aria-label="Collections" {...hover('drop')}>
          <div className="wrap mega__in"><div className="mega__tiles">{D.collections.map((c) => <Tile key={c.key} type="collection" c={c} show={seen.drop} />)}</div></div>
          <div className="wrap mega__foot"><Link to="/category/collection">All collections</Link></div>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const { D, toast } = useShop();
  const links = (list) => <ul>{list.map(([label, to]) => <li key={label}><Link to={to}>{label}</Link></li>)}</ul>;
  return (
    <>
      <div className="frieze" aria-hidden="true" />
      <footer className="footer on-dark"><div className="wrap">
        <div className="footer__grid">
          <div>
            <Logo light />
            <p className="footer__about">Divine is a home for devotional art: sculptures of the deities, designed digitally, printed in UV resin and finished by hand, for the quiet corners of your home.</p>
            <div className="footer__social">
              <a href="#" aria-label="Instagram"><I.Instagram /></a><a href="#" aria-label="Facebook"><I.Facebook /></a><a href="#" aria-label="YouTube"><I.Youtube /></a><a href="#" aria-label="WhatsApp"><I.Whatsapp /></a>
            </div>
          </div>
          <div><h4>Shop</h4>{links([...D.deities.slice(0, 6).map((d) => [d.label, catUrl('deity', d.key)]), ['All idols', '/shop']])}</div>
          <div><h4>Customer care</h4>{links([['Track an order', '/track-order'], ['Shipping information', '/shipping'], ['Returns & refunds', '/returns'], ['Care for your idol', '/care'], ['FAQs', '/faq']])}</div>
          <div><h4>Policies</h4>{links([['Privacy policy', '/privacy'], ['Terms of service', '/terms'], ['Shipping policy', '/shipping'], ['Refund policy', '/returns']])}</div>
          <div>
            <h4>Visit &amp; write</h4>
            <div className="footer__contact"><p>[Studio address to be added]</p><p>[Phone number to be added]</p><p>[Support email to be added]</p></div>
            <h4 style={{ marginTop: '1.6rem' }}>Newsletter</h4>
            <form className="field" onSubmit={(e) => { e.preventDefault(); toast('Thank you. Newsletter sign-up is a demo and nothing was sent.'); e.target.reset(); }}>
              <label className="sr" htmlFor="fnews">Email address</label><input id="fnews" type="email" required placeholder="Your email address" /><button type="submit">Join</button>
            </form>
          </div>
        </div>
        <div className="footer__base"><span>© Divine (working name). {live ? '' : 'Demo storefront: products and prices are to be verified.'}</span><span>Crafted with devotion</span></div>
      </div></footer>
    </>
  );
}

function Empty({ wishing, onClose }) {
  return (
    <div className="drawer__empty"><img src="/assets/art/lotus-mark.svg" alt="" />
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem' }}>{wishing ? 'Nothing saved yet' : 'Your bag is empty'}</p>
      <p>{wishing ? 'Tap the heart on any idol to save it here.' : 'Add a sculpture to begin your collection.'}</p>
      <Link className="btn btn--primary" to="/shop" onClick={onClose}>Explore the collection</Link>
    </div>
  );
}

/* bag and wishlist drawer, phone menu, search, quick view and the toast */
export function Overlays() {
  const shop = useShop();
  const { D, byId, cover, bag, wish, layer, setLayer, quick, setQuick, add, setQty, toggleWish, message } = shop;
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('bag');
  const pathname = usePathname();
  const dialog = useRef();
  const input = useRef();
  const close = () => setLayer(null);
  const [seen, setSeen] = useState({});
  useEffect(() => { if (layer) setSeen((s) => ({ ...s, [layer]: true })); }, [layer]);

  useEffect(() => { setLayer(null); setQuick(null); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (layer === 'bag' || layer === 'wish') setTab(layer);
    if (layer === 'search') { setQ(''); setTimeout(() => input.current.focus(), 350); }
    document.body.classList.toggle('is-locked', !!layer);
    if (lenis) lenis[layer ? 'stop' : 'start']();
  }, [layer]);
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && setLayer(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [setLayer]);
  const p = quick ? byId(quick) : null;
  useEffect(() => { const d = dialog.current; if (p && !d.open) d.showModal(); if (!p && d.open) d.close(); }, [p]);

  const wishing = tab === 'wish';
  const items = wishing ? wish.map(byId).filter(Boolean).map((x) => ({ p: x, q: 1 })) : bag;
  const total = bag.reduce((a, x) => a + x.p.price * x.q, 0);
  const term = q.trim().toLowerCase();
  const results = (term
    ? D.products.filter((x) => (x.name + ' ' + x.deityLabel + ' ' + x.finish + ' ' + x.pose).toLowerCase().includes(term))
    : [...D.products].sort((a, b) => a.best - b.best).slice(0, 5)).slice(0, 8);
  const drawer = layer === 'bag' || layer === 'wish';

  return (
    <>
      <aside className={'mnav' + (layer === 'menu' ? ' is-open' : '')} aria-label="Menu" inert={layer !== 'menu'}>
        <div className="mnav__top"><Logo style={{ padding: 0 }} size={30} /><button className="ibtn" type="button" onClick={close} aria-label="Close menu"><I.Close /></button></div>
        <Link to="/">Home</Link><Link to="/shop">Shop all</Link>
        {[['Deities', 'deity', D.deities], ['Collections', 'collection', D.collections]].map(([label, type, list]) => (
          <details key={type}><summary>{label}</summary>{list.map((c) => <Link className="mnav__row" key={c.key} to={catUrl(type, c.key)}>{seen.menu && <img src={cover(c)} alt="" />}{c.label}</Link>)}</details>
        ))}
        <Link to="/shop?sort=new">New Arrivals</Link><Link to="/about">About Us</Link><Link to="/contact">Contact</Link><Link to="/account">My account</Link><Link to="/track-order">Track order</Link>
      </aside>
      <div className={'scrim' + (drawer || layer === 'menu' ? ' is-on' : '')} onClick={close} />

      <aside className={'drawer' + (drawer ? ' is-open' : '')} inert={!drawer} aria-label={wishing ? 'Wishlist' : 'Bag'}>
        <div className="drawer__head"><h3>{wishing ? 'Your Wishlist' : 'Your Bag'}</h3><button className="ibtn" type="button" onClick={close} aria-label="Close"><I.Close /></button></div>
        <div className="drawer__body" data-lenis-prevent="">
          {!items.length ? <Empty wishing={wishing} onClose={close} /> : items.map(({ p: x, q: n }) => (
            <div className="line-item" key={x.id}>
              <Link className="line-item__img" to={'/product/' + x.id} style={{ '--plate': x.plate }}><img src={x.thumb} alt="" /></Link>
              <div><h4>{x.name}</h4><p>{x.finish}{x.h ? ' · ' + x.h + ' cm' : ''}</p>
                {wishing
                  ? <button className="btn btn--ghost" style={{ minHeight: '2.3rem', marginTop: '.6rem', padding: '0 1rem', fontSize: '.65rem' }} type="button" onClick={() => add(x.id)}>Add to bag</button>
                  : <div className="qty"><button type="button" onClick={() => setQty(x.id, n - 1)} aria-label="Decrease quantity">−</button><span>{n}</span><button type="button" onClick={() => setQty(x.id, n + 1)} aria-label="Increase quantity">+</button></div>}
              </div>
              <div style={{ textAlign: 'right' }}><p style={{ color: 'var(--text)', fontWeight: 600 }}>{inr(x.price * n)}</p>
                <button className="link-btn" type="button" style={{ marginTop: '.6rem' }} onClick={() => (wishing ? toggleWish(x.id) : setQty(x.id, 0))}>Remove</button></div>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="drawer__foot">
            {wishing ? <Link className="btn btn--primary btn--block" to="/shop">Continue exploring</Link> : <>
              <div className="drawer__sum"><span>Subtotal</span><span>{inr(total)}</span></div>
              <p className="drawer__note">Shipping and taxes are calculated at checkout.</p>
              <Link className="btn btn--primary btn--block" to="/checkout">Proceed to checkout</Link>
              <Link className="link-btn drawer__view" to="/cart">View your bag</Link>
            </>}
          </div>
        )}
      </aside>

      <div className={'search' + (layer === 'search' ? ' is-open' : '')} inert={layer !== 'search'} role="dialog" aria-label="Search">
        <button className="ibtn search__close" type="button" onClick={close} aria-label="Close search"><I.Close /></button>
        <div className="search__in" data-lenis-prevent="">
          <label className="sr" htmlFor="searchInput">Search idols</label>
          <div className="search__field"><I.Search width="28" height="28" fill="none" stroke="#D8C49E" strokeWidth="1.5" />
            <input id="searchInput" ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a deity or idol" autoComplete="off" /></div>
          <div className="search__results">
            {!term && <p className="search__hint" style={{ margin: '0 0 .6rem' }}>Popular pieces</p>}
            {results.map((x) => (
              <Link className="search__item" key={x.id} to={'/product/' + x.id}>
                <span className="t" style={{ '--plate': x.plate }}>{seen.search && <img src={x.thumb} alt="" />}</span><span><h4>{x.name}</h4><small>{x.deityLabel} · {x.finish}</small></span><span>{inr(x.price)}</span>
              </Link>
            ))}
            {!results.length && <p className="search__hint">No idols match “{q}”. Try a deity, such as Shiva or Hanuman.</p>}
          </div>
        </div>
      </div>

      <dialog className="qv" ref={dialog} aria-label="Quick view" onClose={() => setQuick(null)} onClick={(e) => e.target === dialog.current && setQuick(null)}>
        <button className="ibtn qv__close" type="button" onClick={() => setQuick(null)} aria-label="Close"><I.Close /></button>
        {p && <>
          <div className="qv__media" style={{ '--plate': p.plate }}><img src={p.img} srcSet={p.set || undefined} sizes="(max-width: 640px) 90vw, 420px" alt={p.name + ' sculpture'} /></div>
          <div className="qv__body">
            <span className="eyebrow eyebrow--left">{p.deityLabel}</span><h3>{p.name}</h3>
            <div className="price-line"><Price p={p} /></div>
            <p className="lede" style={{ fontSize: '1rem' }}>{p.desc}</p>
            <p style={{ fontSize: '.9rem', color: 'var(--text-soft)' }}>UV resin · {p.finish}{p.h ? ' · ' + p.h + ' cm tall' : ''}{p.pose ? ' · ' + p.pose : ''}</p>
            <div style={{ display: 'grid', gap: '.7rem', width: '100%', marginTop: '.6rem' }}>
              <button className="btn btn--primary btn--block" type="button" disabled={!p.inStock} onClick={() => { add(p.id); setQuick(null); }}>{p.inStock ? 'Add to bag' : 'Sold out'}</button>
              <Link className="btn btn--ghost btn--block" to={'/product/' + p.id}>View full details</Link>
            </div>
          </div>
        </>}
      </dialog>

      <div className={'toast' + (message ? ' is-on' : '')} role="status" aria-live="polite">{message}</div>
    </>
  );
}
