import { Suspense, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, useLocation, useParams } from 'react-router-dom';
import { Header, Footer, Overlays } from './components/Shell.jsx';
import { gsap, ScrollTrigger, lenis, reduce } from './lib/motion.js';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Category from './pages/Category.jsx';
import Product from './pages/Product.jsx';
import { Cart, Checkout, Confirmed, Wishlist, Track, Account } from './pages/Flow.jsx';
import { About, Contact, Info, NotFound } from './pages/Static.jsx';

const titles = { '/': 'Divine – Heritage Idols & Divine Art', '/shop': 'The Collection', '/cart': 'Your bag', '/checkout': 'Checkout', '/order-confirmed': 'Order confirmed', '/wishlist': 'Wishlist', '/track-order': 'Track your order', '/account': 'My account', '/about': 'About Us', '/contact': 'Contact', '/faq': 'FAQs', '/shipping': 'Shipping information', '/returns': 'Returns and refunds', '/privacy': 'Privacy policy', '/terms': 'Terms of service', '/care': 'Care for your idol' };

/* scroll position, page title, reveal-on-scroll and the shared scroll motion, once per page */
function usePage() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    document.title = 'Divine Heritage Idols';
    if (titles[pathname]) document.title = titles[pathname] + (pathname === '/' ? '' : ' – Divine Heritage Idols');
    const target = hash && document.querySelector(hash);
    if (lenis) lenis.scrollTo(target || 0, { immediate: true, force: true, offset: target ? -96 : 0 });
    else if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const main = document.getElementById('main');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const watch = () => main.querySelectorAll('.rv:not(.is-in)').forEach((n) => io.observe(n));
    watch();
    /* React redraws lists on filter and sort: watch the new cards too */
    const mo = new MutationObserver(watch);
    mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  useLayoutEffect(() => {
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.h2').forEach((h) => gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', yPercent: 40 }, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 1.1, ease: 'power4.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
      if (document.querySelector('.page-hero')) gsap.from('.page-hero .crumbs, .page-hero h1, .page-hero p', { y: 26, opacity: 0, stagger: 0.12, clearProps: 'transform,opacity' });
      gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [pathname]);
  return pathname;
}

/* old .html addresses from the static site keep working */
function Legacy() {
  const { page } = useParams();
  const { search } = useLocation();
  const q = new URLSearchParams(search);
  useEffect(() => {
    const name = page.replace(/\.html$/, '');
    let to = name === 'index' ? '/' : '/' + name + search;
    if (name === 'product') to = '/product/' + q.get('p');
    if (name === 'category') to = '/category/' + (q.get('type') || 'deity') + (q.get('key') ? '/' + q.get('key') : '');
    location.replace(to);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
const Page = () => { const { page } = useParams(); return page.endsWith('.html') ? <Legacy /> : <NotFound />; };

export default function App() {
  const pathname = usePage();
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <Header />
      <main id="main" key={pathname}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/category/:type/:key?" element={<Category />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmed" element={<Confirmed />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/track-order" element={<Track />} />
            <Route path="/account" element={<Account />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            {['faq', 'shipping', 'returns', 'privacy', 'terms', 'care'].map((n) => <Route key={n} path={'/' + n} element={<Info name={n} />} />)}
            <Route path="/:page" element={<Page />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Overlays />
    </>
  );
}
