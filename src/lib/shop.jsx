import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export const inr = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const off = (p) => Math.round((1 - p.price / p.mrp) * 100);
export const catUrl = (type, key) => '/category/' + type + '/' + encodeURIComponent(key);
export const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

export function ShopProvider({ catalog, children }) {
  const [cart, setCart] = useState(() => store.get('dh.cart', {}));
  const [wish, setWish] = useState(() => store.get('dh.wish', []));
  const [layer, setLayer] = useState(null); // 'bag' | 'wish' | 'menu' | 'search'
  const [quick, setQuick] = useState(null);
  const [message, setMessage] = useState('');
  const timer = useRef();

  useEffect(() => store.set('dh.cart', cart), [cart]);
  useEffect(() => store.set('dh.wish', wish), [wish]);

  const toast = useCallback((text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2600);
  }, []);

  const value = useMemo(() => {
    const D = catalog;
    const byId = (id) => D.products.find((p) => p.id === id);
    const cover = (c) => {
      const p = byId(c.cover) || D.products.find((x) => x.collections.includes(c.key));
      return c.image || (p ? p.img : '/assets/art/lotus-mark.svg');
    };
    const bag = Object.keys(cart).map((k) => ({ p: byId(k), q: cart[k] })).filter((x) => x.p);
    return {
      D, byId, cover, bag, wish, toast, layer, setLayer, quick, setQuick, message,
      count: bag.reduce((a, x) => a + x.q, 0),
      add(id, q = 1) {
        const p = byId(id);
        if (!p) return;
        if (!p.inStock) { toast(p.name + ' is sold out'); return; }
        setCart((c) => ({ ...c, [id]: Math.min(9, (c[id] || 0) + q) }));
        toast(p.name + ' added to your bag');
      },
      setQty(id, q) {
        setCart((c) => { const n = { ...c }; if (q < 1) delete n[id]; else n[id] = Math.min(9, q); return n; });
      },
      clearBag: () => setCart({}),
      toggleWish(id) {
        if (!wish.includes(id)) toast(byId(id).name + ' saved to your wishlist');
        setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
      }
    };
  }, [catalog, cart, wish, layer, quick, message, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
