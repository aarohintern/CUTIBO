// OWNER: Hannah. Cart page.
import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { money, useCart } from './CartContext';
import { Img } from './ui';

const FREE_SHIPPING_ABOVE = 999; // same rule as server/src/controllers/orderController.js

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const nav = useNavigate();

  if (!items.length) {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Add something lovely for your little one.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-brand px-8 py-3 font-semibold text-white hover:bg-plum">Start shopping</Link>
      </div>
    );
  }

  const left = FREE_SHIPPING_ABOVE - subtotal;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Your cart</h1>

      <div className="mt-6 rounded-2xl bg-blush p-4 text-sm">
        {left > 0 ? <>Add <b>{money(left)}</b> more for <b>free shipping</b>.</> : <b>You have unlocked free shipping 🎉</b>}
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_ABOVE) * 100)}%` }} /></div>
      </div>

      <ul className="mt-6 divide-y">
        {items.map((i) => (
          <li key={i.product_id + (i.size || '')} className="flex gap-4 py-4">
            <Img src={i.image} name={i.name} className="h-24 w-20 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <Link to={`/product/${i.slug}`} className="font-semibold hover:text-brand">{i.name}</Link>
              {i.size && <p className="text-sm text-slate-500">Size {i.size}</p>}
              <p className="font-bold text-brand">{money(i.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <button onClick={() => setQty(i, i.qty - 1)} disabled={i.qty <= 1} className="h-8 w-8 rounded-full border disabled:opacity-40" aria-label={`Decrease quantity of ${i.name}`}>−</button>
                <span className="w-5 text-center" aria-live="polite">{i.qty}</span>
                <button onClick={() => setQty(i, Math.min(i.qty + 1, i.stock || 99))} disabled={i.qty >= (i.stock || 99)} className="h-8 w-8 rounded-full border disabled:opacity-40" aria-label={`Increase quantity of ${i.name}`}>+</button>
                {i.stock && i.qty >= i.stock && <span className="text-xs text-slate-500">Max available</span>}
              </div>
            </div>
            <div className="flex flex-col items-end justify-between">
              <button onClick={() => remove(i)} className="p-2 text-slate-400 hover:text-rose-600" aria-label={`Remove ${i.name}`}><Trash2 size={18} /></button>
              <span className="font-semibold">{money(i.price * i.qty)}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between rounded-2xl bg-blush p-5"><span className="font-semibold">Subtotal</span><span className="text-xl font-bold">{money(subtotal)}</span></div>
      <p className="mt-2 text-xs text-slate-500">Shipping and coupons are applied at checkout.</p>
      <button onClick={() => nav('/checkout')} className="mt-4 w-full rounded-full bg-brand py-3.5 font-semibold text-white hover:bg-plum">Proceed to checkout</button>
    </div>
  );
}