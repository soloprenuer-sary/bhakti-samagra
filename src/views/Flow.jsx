'use client';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from '../lib/router.jsx';
import { useShop, inr, store } from '../lib/shop.jsx';
import { call, config, live } from '../lib/store-api.js';
import { ProductCard } from '../components/Cards.jsx';

const Blank = ({ title, text }) => (
  <div className="blank"><img src="/assets/art/lotus-mark.svg" alt="" width="64" height="64" /><h1>{title}</h1><p>{text}</p><Link className="btn btn--primary" to="/shop">Explore the collection</Link></div>
);
const Steps = ({ at }) => <ol className="steps">{['Bag', 'Details and payment', 'Confirmation'].map((s, i) => <li key={s} aria-current={i === at ? 'step' : undefined}>{i + 1}. {s}</li>)}</ol>;
const subtotal = (items) => items.reduce((a, x) => a + x.p.price * x.q, 0);

function Lines({ items, edit }) {
  const { setQty } = useShop();
  return items.map(({ p, q }) => (
    <div className="line-item" key={p.id}>
      <Link className="line-item__img" to={'/product/' + p.id} style={{ '--plate': p.plate }}><img src={p.thumb} alt="" /></Link>
      <div><h4>{p.name}</h4><p>{p.finish}{p.h ? ' · ' + p.h + ' cm' : ''}</p>
        {edit
          ? <div className="qty"><button type="button" onClick={() => setQty(p.id, q - 1)} aria-label="Decrease quantity">−</button><span>{q}</span><button type="button" onClick={() => setQty(p.id, q + 1)} aria-label="Increase quantity">+</button></div>
          : <p>Quantity {q}</p>}
      </div>
      <div style={{ textAlign: 'right' }}><p><b>{inr(p.price * q)}</b></p>{edit && <button className="link-btn" type="button" onClick={() => setQty(p.id, 0)}>Remove</button>}</div>
    </div>
  ));
}

export function Cart() {
  const { bag, ready } = useShop();
  if (!ready) return <div className="flow wrap" />;
  if (!bag.length) return <div className="flow wrap"><Blank title="Your bag is empty" text="Add a sculpture to begin your collection" /></div>;
  const mrp = bag.reduce((a, x) => a + x.p.mrp * x.q, 0), sub = subtotal(bag);
  return (
    <div className="flow wrap"><Steps at={0} /><h1>Your bag</h1>
      <div className="flow__grid">
        <div><Lines items={bag} edit /><p style={{ marginTop: '1.4rem' }}><Link className="link-arrow" to="/shop">Continue shopping</Link></p></div>
        <aside className="panel flow__side"><h2>Summary</h2>
          <div className="sum"><span>Price before offers</span><span>{inr(mrp)}</span></div>
          {mrp > sub && <div className="sum"><span>You save</span><span>{inr(mrp - sub)}</span></div>}
          <div className="sum sum--total"><span>Subtotal</span><span>{inr(sub)}</span></div><p>Shipping is calculated at checkout</p>
          <Link className="btn btn--primary btn--block" to="/checkout">Proceed to checkout</Link>
        </aside>
      </div>
    </div>
  );
}

const states = 'AN:Andaman and Nicobar|AP:Andhra Pradesh|AR:Arunachal Pradesh|AS:Assam|BR:Bihar|CH:Chandigarh|CT:Chhattisgarh|DN:Dadra and Nagar Haveli|DD:Daman and Diu|DL:Delhi|GA:Goa|GJ:Gujarat|HR:Haryana|HP:Himachal Pradesh|JK:Jammu and Kashmir|JH:Jharkhand|KA:Karnataka|KL:Kerala|LA:Ladakh|LD:Lakshadweep|MP:Madhya Pradesh|MH:Maharashtra|MN:Manipur|ML:Meghalaya|MZ:Mizoram|NL:Nagaland|OR:Odisha|PY:Puducherry|PB:Punjab|RJ:Rajasthan|SK:Sikkim|TN:Tamil Nadu|TS:Telangana|TR:Tripura|UP:Uttar Pradesh|UK:Uttarakhand|WB:West Bengal'
  .split('|').map((s) => s.split(':'));
const payNames = { cod: 'Cash on delivery', bacs: 'Bank transfer', cheque: 'Cheque', razorpay: 'Online payment (Razorpay)', cashfree: 'Online payment (Cashfree)' };
const fields = [
  ['email', 'Email', { type: 'email', autoComplete: 'email' }, true],
  ['first_name', 'First name', { autoComplete: 'given-name' }],
  ['last_name', 'Last name', { autoComplete: 'family-name' }],
  ['phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', inputMode: 'numeric', pattern: '[6-9][0-9]{9}', title: '10 digit Indian mobile number' }, true],
  ['address_1', 'Address', { autoComplete: 'street-address' }, true],
  ['city', 'City', { autoComplete: 'address-level2' }],
  ['postcode', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric', pattern: '[1-9][0-9]{5}', title: '6 digit PIN code' }]
];

const remember = (record) => store.set('dh.orders', [record, ...store.get('dh.orders', [])].slice(0, 10));
/* orders are kept on this device; null until they have been read */
function useOrders() {
  const [list, setList] = useState(null);
  useEffect(() => setList(store.get('dh.orders', [])), []);
  return list;
}

export function Checkout() {
  const { bag, clearBag, ready } = useShop();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [payment, setPayment] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  if (done) return null;
  if (!ready) return <div className="flow wrap" />;
  if (!bag.length) return <div className="flow wrap"><Blank title="Your bag is empty" text="Add a sculpture before checking out" /></div>;

  const address = (v) => ({ first_name: v.first_name, last_name: v.last_name, address_1: v.address_1, city: v.city, state: v.state, postcode: v.postcode, country: 'IN', phone: v.phone });
  const record = (v, id) => ({ id, at: new Date().toISOString(), email: v.email, name: v.first_name, city: v.city, total: subtotal(bag), items: bag.map((x) => ({ name: x.p.name, q: x.q, total: x.p.price * x.q })) });
  const finish = (rec) => { remember(rec); setDone(true); clearBag(); };
  const showCart = (c) => { setCart(c); setPayment((c.payment_methods || [])[0] || ''); };

  async function prepare(v) {
    await call('/cart');
    await call('/cart/items', { method: 'DELETE' });
    for (const x of bag) await call('/cart/add-item', { method: 'POST', body: { id: x.p.wcId, quantity: x.q } });
    return call('/cart/update-customer', { method: 'POST', body: { billing_address: { ...address(v), email: v.email }, shipping_address: address(v) } });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const form = e.currentTarget;
    const bad = [...form.elements].find((el) => el.willValidate && !el.checkValidity());
    if (bad) { setError('Please check: ' + bad.closest('label').firstChild.textContent); bad.focus(); return; }
    const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, String(x).trim()]));
    if (!live) {
      const rec = record(v, 'DEMO-' + Date.now().toString(36).toUpperCase());
      finish(rec);
      navigate('/order-confirmed?o=' + rec.id);
      return;
    }
    try {
      if (!cart) { setBusy('Checking delivery…'); showCart(await prepare(v)); setBusy(''); return; }
      setBusy('Placing your order…');
      const o = await call('/checkout', { method: 'POST', body: { billing_address: { ...address(v), email: v.email }, shipping_address: address(v), customer_note: v.note || '', payment_method: payment } });
      const next = o.payment_result && o.payment_result.redirect_url;
      finish(record(v, String(o.order_id)));
      if (payment !== 'cod' && payment !== 'bacs' && /^https:\/\//i.test(next || '')) location.href = next;
      else navigate('/order-confirmed?o=' + o.order_id);
    } catch (x) { setError(x.message); setBusy(''); }
  }

  /* any change to the address means delivery and payment options must be asked again */
  const change = (e) => { if (cart && !['payment', 'rate', 'note'].includes(e.target.name)) setCart(null); };
  const money = (x) => inr(+x / 10 ** cart.totals.currency_minor_unit);
  const rates = cart?.shipping_rates?.[0]?.shipping_rates || [];
  const methods = cart?.payment_methods || [];
  const pickRate = (r) => call('/cart/select-shipping-rate', { method: 'POST', body: { package_id: cart.shipping_rates[0].package_id, rate_id: r.rate_id } }).then(showCart, (x) => setError(x.message));

  return (
    <div className="flow wrap"><Steps at={1} /><h1>Checkout</h1>
      {!live && <p className="notice">This store is in demo mode. No payment is taken and no order is sent.</p>}
      <div className="flow__grid">
        <form className="panel" noValidate onSubmit={submit} onChange={change}>
          <h2>Contact and delivery</h2>
          <div className="form">
            {fields.map(([name, label, attrs, full]) => <label key={name} className={full ? 'full' : undefined}>{label}<input name={name} required {...attrs} /></label>)}
            <label className="full">State<select name="state" autoComplete="address-level1" required defaultValue=""><option value="">Choose a state</option>{states.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="full">Order note (optional)<textarea name="note" rows="3" /></label>
          </div>
          {cart && <>
            {rates.length > 1 && <fieldset><legend><h2>Delivery</h2></legend>{rates.map((r) => (
              <label className="radio" key={r.rate_id}><input type="radio" name="rate" checked={r.selected} onChange={() => pickRate(r)} />{r.name} · {money(r.price)}</label>
            ))}</fieldset>}
            <fieldset><legend><h2>Payment</h2></legend>
              {methods.length
                ? methods.map((m) => <label className="radio" key={m}><input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} />{payNames[m] || m}</label>)
                : <p>No payment method is available for this address</p>}
            </fieldset>
          </>}
          <p className="form__error" role="alert">{error}</p>
          <button className="btn btn--primary btn--block" type="submit" disabled={!!busy || (!!cart && !methods.length)}>{busy || (!live ? 'Place demo order' : cart ? 'Place order' : 'Continue to payment')}</button>
        </form>
        <aside className="panel flow__side"><h2>Your order</h2><Lines items={bag} />
          {cart ? <>
            <div className="sum"><span>Items</span><span>{money(cart.totals.total_items)}</span></div>
            <div className="sum"><span>Shipping</span><span>{money(cart.totals.total_shipping || 0)}</span></div>
            {+cart.totals.total_tax > 0 && <div className="sum"><span>Tax</span><span>{money(cart.totals.total_tax)}</span></div>}
            <div className="sum sum--total"><span>Total</span><span>{money(cart.totals.total_price)}</span></div>
          </> : <div className="sum sum--total"><span>Subtotal</span><span>{inr(subtotal(bag))}</span></div>}
        </aside>
      </div>
    </div>
  );
}

const OrderTable = ({ o }) => (
  <table className="ordlist"><tbody>
    {o.items.map((i) => <tr key={i.name}><td>{i.name} × {i.q}</td><td style={{ textAlign: 'right' }}>{inr(+i.total)}</td></tr>)}
    <tr><th>Items total</th><th style={{ textAlign: 'right' }}>{inr(+o.total)}</th></tr>
  </tbody></table>
);

export function Confirmed() {
  const [params] = useSearchParams();
  const list = useOrders();
  if (!list) return <div className="flow wrap" />;
  const o = list.find((x) => x.id === params.get('o'));
  if (!o) return <div className="flow wrap"><Blank title="No recent order found" text="Orders placed on this device appear here" /></div>;
  return (
    <div className="flow wrap"><Steps at={2} /><h1>Thank you, {o.name}</h1><p>Your order number is <b>{o.id}</b></p>
      <p className="notice">{live ? 'A confirmation is sent to ' + o.email : 'This was a demo order. Nothing was charged or sent.'}</p>
      <div className="panel"><OrderTable o={o} /></div>
      <p style={{ marginTop: '1.6rem' }}><Link className="btn btn--primary" to="/shop">Continue shopping</Link> <Link className="btn btn--ghost" to="/track-order">Track your order</Link></p>
    </div>
  );
}

export function Wishlist() {
  const { wish, byId, ready } = useShop();
  if (!ready) return <div className="flow wrap" />;
  const list = wish.map(byId).filter(Boolean);
  if (!list.length) return <div className="flow wrap"><Blank title="Nothing saved yet" text="Tap the heart on any idol to keep it here" /></div>;
  return <div className="flow wrap"><h1>Your wishlist</h1><div className="grid-related">{list.map((p) => <ProductCard key={p.id} p={p} frame={3} />)}</div></div>;
}

function Recent() {
  const list = useOrders();
  if (!list || !list.length) return null;
  return (
    <><h2>Orders from this device</h2>{list.map((o) => (
      <div className="panel" key={o.id}><p><b>{o.id}</b> · {new Date(o.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p><OrderTable o={o} /></div>
    ))}</>
  );
}

export const Track = () => (
  <div className="flow wrap"><div className="doc"><h1>Track your order</h1>
    {config.trackUrl
      ? <><p>Enter your order number and billing email on our tracking page</p><p><a className="btn btn--primary" href={config.trackUrl}>Open order tracking</a></p></>
      : <p>Live tracking opens when the store goes live. Your confirmation email will carry the courier details.</p>}
    <Recent /><p>Need help? <Link to="/contact">Write to us</Link> with your order number.</p>
  </div></div>
);

export const Account = () => (
  <div className="flow wrap"><div className="doc"><h1>My account</h1>
    {config.accountUrl
      ? <><p>Sign in to see your orders and saved addresses</p><p><a className="btn btn--primary" href={config.accountUrl}>Sign in or register</a></p></>
      : <p>Customer sign in opens when the store goes live. You can order as a guest.</p>}
    <p><Link className="link-arrow" to="/wishlist">Your wishlist</Link></p><p><Link className="link-arrow" to="/track-order">Track an order</Link></p><Recent />
  </div></div>
);
