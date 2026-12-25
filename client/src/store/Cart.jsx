// OWNER: Hannah. Cart page.
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { itemKey, money, useCart } from './CartContext';
import { Img } from './ui';
import CheckoutSteps from './CheckoutSteps';

const FREE_SHIPPING_ABOVE = 999; // same rule as server/src/controllers/orderController.js
const SHIPPING_FEE = 60;

export default function Cart() {
  const { items, setQty, remove, clear, addToWishlist, subtotal, count } = useCart();
  const nav = useNavigate();

  if (!items.length) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-3xl border border-[#EEDDE2] bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-brand">
          <ShoppingBag size={24} />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-plum">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#81747B]">Add something lovely for your little one.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-brand px-8 py-3 text-sm font-semibold text-white transition hover:bg-plum">
          Start shopping
        </Link>
      </div>
    );
  }

  const left = FREE_SHIPPING_ABOVE - subtotal;
  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const samples = items.filter((i) => i.source === 'static');

  const saveForLater = (item) => {
    addToWishlist(item);
    remove(item);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold text-plum">Your cart ({count})</h1>
          <CheckoutSteps current={1} />
        </div>
        <button
          type="button"
          onClick={() => { if (window.confirm('Remove all items from your cart?')) clear(); }}
          className="text-xs font-semibold text-[#81747B] underline-offset-2 hover:text-rose-600 hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-[#EEDDE2] bg-blush p-4 text-sm text-plum">
        <div className="flex items-center gap-2">
          <Truck size={17} className="shrink-0 text-[#A95670]" />
          <span>
            {left > 0 ? <>Add <b>{money(left)}</b> more for <b>free shipping</b>.</> : <b>You have unlocked free shipping 🎉</b>}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_ABOVE) * 100)}%` }} />
        </div>
      </div>

      <ul className="mt-6 divide-y divide-[#F8E3E8] rounded-3xl border border-[#EEDDE2] bg-white px-5">
        {items.map((i) => (
          <li key={itemKey(i)} className="flex gap-4 py-5">
            <Img src={i.image} name={i.name} className="h-24 w-20 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              {i.slug ? <Link to={`/product/${i.slug}`} className="font-semibold text-plum hover:text-brand">{i.name}</Link> : <span className="font-semibold text-plum">{i.name}</span>}
              {i.source === 'static' && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Sample item</span>}
              {i.size && <p className="text-sm text-[#81747B]">Size {i.size}</p>}
              <p className="mt-0.5 font-bold text-[#A95670]">{money(i.price)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <button onClick={() => setQty(i, i.qty - 1)} disabled={i.qty <= 1} className="h-8 w-8 rounded-full border border-[#EEDDE2] text-plum disabled:opacity-40" aria-label={`Decrease quantity of ${i.name}`}>−</button>
                  <span className="w-5 text-center text-sm font-medium" aria-live="polite">{i.qty}</span>
                  <button onClick={() => setQty(i, Math.min(i.qty + 1, i.stock || 99))} disabled={i.qty >= (i.stock || 99)} className="h-8 w-8 rounded-full border border-[#EEDDE2] text-plum disabled:opacity-40" aria-label={`Increase quantity of ${i.name}`}>+</button>
                </div>
                {i.stock && i.qty >= i.stock && <span className="text-xs text-[#81747B]">Max available</span>}
                <button
                  type="button"
                  onClick={() => saveForLater(i)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#81747B] transition hover:text-brand"
                >
                  <Heart size={13} /> Save for later
                </button>
              </div>
            </div>
            <div className="flex flex-col items-end justify-between">
              <button onClick={() => remove(i)} className="p-2 text-slate-400 hover:text-rose-600" aria-label={`Remove ${i.name}`}><Trash2 size={18} /></button>
              <span className="font-semibold text-plum">{money(i.price * i.qty)}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-2 rounded-3xl border border-[#EEDDE2] bg-blush p-5 text-sm text-plum">
        <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{money(subtotal)}</span></div>
        <div className="flex justify-between"><span>Estimated shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
        <div className="flex justify-between border-t border-[#EEDDE2] pt-2 text-base font-bold">
          <span>Estimated total</span><span>{money(subtotal + shipping)}</span>
        </div>
        <p className="pt-1 text-xs text-[#81747B]">Coupons can be applied on the next step.</p>
      </div>

      {samples.length > 0 && (
        <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          {samples.length} sample item{samples.length > 1 ? 's are' : ' is'} for display only and cannot be ordered yet. Remove {samples.length > 1 ? 'them' : 'it'} to continue.
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Link to="/shop" className="rounded-full border border-[#EEDDE2] bg-white px-6 py-3.5 text-sm font-semibold text-plum transition hover:border-brand hover:text-brand">
          Continue shopping
        </Link>
        <button
          onClick={() => nav('/checkout')}
          disabled={samples.length > 0}
          className="flex-1 rounded-full bg-brand py-3.5 text-sm font-semibold text-white transition hover:bg-plum disabled:cursor-not-allowed disabled:opacity-50"
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
