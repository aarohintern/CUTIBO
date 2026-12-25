// OWNER: Hannah. Checkout page: address validation, coupon, place order.
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api, { errMsg } from '../shared/api';
import { useAuth } from '../shared/AuthContext';
import { itemKey, money, useCart } from './CartContext';
import CheckoutSteps from './CheckoutSteps';
import { playOrderSound } from './sounds';

const FIELDS = [
  ['full_name', 'Full name', 'name'], ['phone', 'Phone (10 digits)', 'tel'], ['line1', 'Address', 'street-address'],
  ['city', 'City', 'address-level2'], ['state', 'State', 'address-level1'], ['pincode', 'Pincode (6 digits)', 'postal-code'],
];
const RULES = {
  full_name: (v) => (v.trim().length >= 2 ? '' : 'Enter your full name'),
  phone: (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile number'),
  line1: (v) => (v.trim().length >= 5 ? '' : 'Enter your full address'),
  city: (v) => (v.trim() ? '' : 'Enter your city'),
  state: (v) => (v.trim() ? '' : 'Enter your state'),
  pincode: (v) => (/^\d{6}$/.test(v) ? '' : 'Enter a valid 6-digit pincode'),
};
const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 60;

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  // remember the last address used on this device
  const [addr, setAddr] = useState(() => { try { return { full_name: user?.name || '', ...JSON.parse(localStorage.getItem('cutibo_addr') || '{}') }; } catch { return {}; } });
  const [errors, setErrors] = useState({});
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  if (!user) return <Navigate to="/login?next=/checkout" replace />;
  if (done) return <Confirmation order={done} />;
  if (!items.length || items.some((i) => i.source === 'static')) return <Navigate to="/cart" replace />; // sample items cannot be ordered

  const discount = coupon?.discount || 0;
  const shipping = subtotal - discount >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;

  const applyCoupon = async () => {
    if (!code.trim()) return setMsg({ type: 'err', text: 'Enter a coupon code' });
    try { const { data } = await api.post('/coupons/validate', { code, subtotal }); setCoupon(data); setMsg({ type: 'ok', text: `Coupon ${data.code} applied. You save ${money(data.discount)}.` }); }
    catch (e) { setCoupon(null); setMsg({ type: 'err', text: errMsg(e) }); }
  };
  const removeCoupon = () => { setCoupon(null); setCode(''); setMsg({ type: '', text: '' }); };

  const place = async (e) => {
    e.preventDefault();
    const found = Object.fromEntries(FIELDS.map(([k]) => [k, RULES[k](addr[k] || '')]).filter(([, m]) => m));
    setErrors(found);
    if (Object.keys(found).length) return setMsg({ type: 'err', text: 'Please fix the highlighted fields.' });

    setBusy(true); setMsg({ type: '', text: '' });
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size })),
        shipping_address: addr, coupon_code: coupon?.code, payment_method: 'cod',
      });
      localStorage.setItem('cutibo_addr', JSON.stringify(addr));
      playOrderSound();
      clear(); setDone({ ...data, shipping_address: addr });
    } catch (err) { setMsg({ type: 'err', text: errMsg(err) }); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={place} noValidate className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-5">
      <div className="md:col-span-3">
        <h1 className="font-display text-4xl font-bold">Checkout</h1>
        <CheckoutSteps current={2} />
        <h2 className="mt-6 font-semibold">Delivery address</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([k, label, auto]) => (
            <div key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}>
              <label htmlFor={k} className="text-sm font-medium">{label}</label>
              <input id={k} autoComplete={auto} value={addr[k] || ''} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined}
                onChange={(e) => { setAddr({ ...addr, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: '' }); }}
                className={`mt-1 w-full rounded-xl border px-3 py-2.5 focus:outline-none ${errors[k] ? 'border-rose-500' : 'border-slate-300 focus:border-brand'}`} />
              {errors[k] && <p id={`${k}-err`} className="mt-1 text-xs text-rose-600">{errors[k]}</p>}
            </div>
          ))}
        </div>
        <p className="mt-6 rounded-xl bg-blush p-4 text-sm"><b>Payment:</b> cash on delivery. Pay when your order arrives.</p>
      </div>

      <aside className="md:col-span-2">
        <div className="rounded-3xl bg-blush p-6 md:sticky md:top-24">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="mt-3 space-y-1 text-sm">{items.map((i) => <li key={itemKey(i)} className="flex justify-between"><span className="truncate pr-2">{i.name}{i.size && ` (${i.size})`} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} disabled={!!coupon} placeholder="Coupon code" aria-label="Coupon code" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100" />
            {coupon ? <button type="button" onClick={removeCoupon} className="rounded-xl border-2 border-slate-400 px-4 text-sm font-semibold text-slate-600">Remove</button>
              : <button type="button" onClick={applyCoupon} className="rounded-xl border-2 border-brand px-4 text-sm font-semibold text-brand">Apply</button>}
          </div>
          {msg.text && <p role={msg.type === 'err' ? 'alert' : 'status'} className={`mt-2 text-sm ${msg.type === 'err' ? 'text-rose-600' : 'text-emerald-700'}`}>{msg.text}</p>}
          <dl className="mt-4 space-y-1 border-t border-rose-200 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{money(discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          <button disabled={busy} className="mt-5 w-full rounded-full bg-brand py-3.5 font-semibold text-white hover:bg-plum disabled:opacity-60">{busy ? 'Placing order…' : `Place order · ${money(total)}`}</button>
        </div>
      </aside>
    </form>
  );
}

function Confirmation({ order }) {
  const a = order.shipping_address;
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="flex justify-center"><CheckoutSteps current={3} /></div>
      <h1 className="mt-6 font-display text-4xl font-bold">Thank you! 🎉</h1>
      <p className="mt-3 text-slate-600">Your order <b>{order.order_no}</b> is placed.</p>
      <div className="mt-8 rounded-3xl bg-blush p-6 text-left text-sm">
        <ul className="space-y-1">{order.items.map((i) => <li key={i.product_id + (i.size || '')} className="flex justify-between"><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
        <p className="mt-4 flex justify-between border-t border-rose-200 pt-3 text-base font-bold"><span>Total (pay on delivery)</span><span>{money(order.total)}</span></p>
        <p className="mt-4 text-slate-600">Delivering to {a.full_name}, {a.line1}, {a.city}, {a.state} {a.pincode}.</p>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/orders" className="rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-plum">View my orders</Link>
        <Link to="/shop" className="rounded-full border-2 border-brand px-6 py-3 font-semibold text-brand">Keep shopping</Link>
      </div>
    </div>
  );
}