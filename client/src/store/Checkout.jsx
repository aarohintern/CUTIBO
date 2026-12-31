// OWNER: Hannah. Checkout page: address validation, coupon, place order, instant invoice.
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FileText, ShieldCheck, Truck } from 'lucide-react';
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
  phone: (v) => (
    /^[6-9]\d{9}$/.test(v.trim()) && !/^(\d)\1{9}$/.test(v.trim())
      ? ''
      : 'Enter a valid 10-digit Indian mobile number'
  ),
  line1: (v) => (v.trim().length >= 5 ? '' : 'Enter your full address'),
  city: (v) => (v.trim() ? '' : 'Enter your city'),
  state: (v) => (v.trim() ? '' : 'Enter your state'),
  pincode: (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'Enter a valid 6-digit pincode'),
};
const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 60;

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  // remember the last address used on this device
  const [addr, setAddr] = useState(() => {
    try {
      return { full_name: user?.name || '', phone: user?.phone || '', ...JSON.parse(localStorage.getItem('cutibo_addr') || '{}') };
    } catch {
      return { full_name: user?.name || '', phone: user?.phone || '' };
    }
  });
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  if (!user) return <Navigate to="/login?next=/checkout" replace />;
  if (done) return <Confirmation order={done} />;
  if (!items.length || items.some((i) => i.source === 'static')) return <Navigate to="/cart" replace />;

  const discount = coupon?.discount || 0;
  const shipping = subtotal - discount >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleFieldChange = (e, fieldName) => {
    let { value } = e.target;

    // Keep the phone field numeric and restrict it to 10 digits while typing.
    if (fieldName === 'phone') {
      value = value.replace(/\D/g, '').slice(0, 10);
    }

    setAddr((current) => ({ ...current, [fieldName]: value }));

    // Revalidate a field as the user corrects it, if it already has an error.
    if (errors[fieldName]) {
      setErrors((current) => ({
        ...current,
        [fieldName]: RULES[fieldName](value),
      }));
    }
  };

  const handleFieldBlur = (e, fieldName) => {
    const value = String(e.target.value || '').trim();
    setErrors((current) => ({
      ...current,
      [fieldName]: RULES[fieldName](value),
    }));
  };

  const applyCoupon = async (overrideCode) => {
    const clean = String(overrideCode ?? code).trim().toUpperCase();
    if (!clean) return setMsg({ type: 'err', text: 'Enter a coupon code' });
    setCode(clean);
    try {
      const { data } = await api.post('/coupons/validate', { code: clean, subtotal });
      setCoupon(data);
      setMsg({ type: 'ok', text: `Coupon ${data.code} applied. You save ${money(data.discount)}.` });
    } catch (e) {
      setCoupon(null);
      setMsg({ type: 'err', text: errMsg(e) });
    }
  };
  const removeCoupon = () => { setCoupon(null); setCode(''); setMsg({ type: '', text: '' }); };

  const place = async (e) => {
    e.preventDefault();
    const cleaned = Object.fromEntries(FIELDS.map(([k]) => [k, String(addr[k] || '').trim()]));
    const found = Object.fromEntries(FIELDS.map(([k]) => [k, RULES[k](cleaned[k])]).filter(([, m]) => m));
    setErrors(found);
    if (Object.keys(found).length) return setMsg({ type: 'err', text: 'Please fix the highlighted fields.' });

    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size })),
        shipping_address: cleaned,
        coupon_code: coupon?.code,
        payment_method: 'cod',
      });
      localStorage.setItem('cutibo_addr', JSON.stringify(cleaned));
      playOrderSound();
      clear();
      setDone({ ...data, shipping_address: cleaned, note: note.trim() });
    } catch (err) {
      setMsg({ type: 'err', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={place} noValidate className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-5">
      <div className="md:col-span-3">
        <h1 className="font-display text-4xl font-bold text-plum">Checkout</h1>
        <CheckoutSteps current={2} />
        <h2 className="mt-6 font-semibold text-plum">Delivery address</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([k, label, auto]) => (
            <div key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}>
              <label htmlFor={k} className="text-sm font-medium text-plum">{label}</label>
              <input
                id={k}
                type={k === 'phone' ? 'tel' : 'text'}
                inputMode={k === 'phone' || k === 'pincode' ? 'numeric' : undefined}
                pattern={k === 'phone' ? '[0-9]*' : undefined}
                maxLength={k === 'phone' ? 10 : k === 'pincode' ? 6 : undefined}
                autoComplete={auto}
                value={addr[k] || ''}
                aria-invalid={!!errors[k]}
                aria-describedby={errors[k] ? `${k}-err` : undefined}
                onChange={(e) => handleFieldChange(e, k)}
                onBlur={(e) => handleFieldBlur(e, k)}
                className={`mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-plum focus:outline-none ${errors[k] ? 'border-rose-500' : 'border-[#EEDDE2] focus:border-brand'}`}
              />
              {errors[k] && <p id={`${k}-err`} className="mt-1 text-xs text-rose-600">{errors[k]}</p>}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="order-note" className="text-sm font-medium text-plum">Gift note / delivery instructions (optional)</label>
            <input
              id="order-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Ring the doorbell, or add a gift message"
              className="mt-1 w-full rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2.5 text-sm text-plum focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <p className="flex items-center gap-2.5 rounded-2xl border border-[#EEDDE2] bg-blush p-4 text-sm text-plum">
            <ShieldCheck size={18} className="shrink-0 text-[#A95670]" />
            <span><b>Payment:</b> Cash on delivery.</span>
          </p>
          <p className="flex items-center gap-2.5 rounded-2xl border border-[#EEDDE2] bg-blush p-4 text-sm text-plum">
            <Truck size={18} className="shrink-0 text-[#A95670]" />
            <span><b>Delivery:</b> 3–5 business days.</span>
          </p>
        </div>
      </div>

      <aside className="md:col-span-2">
        <div className="rounded-3xl border border-[#EEDDE2] bg-blush p-6 md:sticky md:top-24">
          <h2 className="font-semibold text-plum">Order summary</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-plum">
            {items.map((i) => (
              <li key={itemKey(i)} className="flex justify-between">
                <span className="truncate pr-2">{i.name}{i.size && ` (${i.size})`} × {i.qty}</span>
                <span>{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={!!coupon}
              placeholder="Coupon code"
              aria-label="Coupon code"
              className="min-w-0 flex-1 rounded-xl border border-[#EEDDE2] bg-white px-3 py-2 text-sm uppercase disabled:bg-slate-100"
            />
            {coupon ? (
              <button type="button" onClick={removeCoupon} className="rounded-xl border-2 border-slate-400 px-4 text-sm font-semibold text-slate-600">Remove</button>
            ) : (
              <button type="button" onClick={() => applyCoupon()} className="rounded-xl border-2 border-brand px-4 text-sm font-semibold text-[#A95670] transition hover:bg-brand hover:text-white">Apply</button>
            )}
          </div>

          {!coupon && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[#81747B]">
              <span>Try:</span>
              {['WELCOME10', 'CUTIBO150'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => applyCoupon(c)}
                  className="rounded-full border border-[#EEDDE2] bg-white px-2.5 py-0.5 font-semibold text-[#A95670] hover:border-brand"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {msg.text && <p role={msg.type === 'err' ? 'alert' : 'status'} className={`mt-2 text-sm ${msg.type === 'err' ? 'text-rose-600' : 'text-emerald-700'}`}>{msg.text}</p>}

          <dl className="mt-4 space-y-1 border-t border-rose-200 pt-4 text-sm text-plum">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{money(discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          <button disabled={busy} className="mt-5 w-full rounded-full bg-brand py-3.5 text-sm font-semibold text-white transition hover:bg-plum disabled:opacity-60">
            {busy ? 'Placing order…' : `Place order · ${money(total)}`}
          </button>
        </div>
      </aside>
    </form>
  );
}

function Confirmation({ order }) {
  const a = order.shipping_address;
  const openInvoice = async () => {
    try {
      const r = await api.get(`/orders/${order.id}/invoice`, { responseType: 'blob' });
      window.open(URL.createObjectURL(r.data), '_blank');
    } catch {
      // Fallback: user can open from My Orders
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="flex justify-center"><CheckoutSteps current={3} /></div>
      <h1 className="mt-6 font-display text-4xl font-bold text-plum">Thank you! 🎉</h1>
      <p className="mt-3 text-[#594953]">Your order <b>{order.order_no}</b> is placed. Estimated delivery in 3–5 business days.</p>
      <div className="mt-8 rounded-3xl border border-[#EEDDE2] bg-blush p-6 text-left text-sm text-plum">
        <ul className="space-y-1.5">
          {order.items.map((i) => (
            <li key={i.product_id + (i.size || '')} className="flex justify-between">
              <span>{i.name}{i.size ? ` (${i.size})` : ''} × {i.qty}</span>
              <span>{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t border-rose-200 pt-3 text-base font-bold">
          <span>Total (pay on delivery)</span><span>{money(order.total)}</span>
        </p>
        <p className="mt-4 text-[#594953]">Delivering to {a.full_name}, {a.line1}, {a.city}, {a.state} {a.pincode}.</p>
        {order.note && <p className="mt-2 text-xs text-[#81747B]">Note: {order.note}</p>}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={openInvoice}
          className="inline-flex items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand"
        >
          <FileText size={16} /> Download PDF Invoice
        </button>
        <Link to="/orders" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-plum">View my orders</Link>
        <Link to="/shop" className="rounded-full border-2 border-brand px-6 py-3 text-sm font-semibold text-[#A95670]">Keep shopping</Link>
      </div>
    </div>
  );
}
