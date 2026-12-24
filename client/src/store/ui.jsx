import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createApiCartItem, money, useCart } from './CartContext';

// Product image, or a soft placeholder when the product has no photo yet
export function Img({ src, name, className = '' }) {
  return src
    ? <img src={src} alt={name} loading="lazy" className={`object-cover ${className}`} />
    : <div className={`flex items-center justify-center bg-gradient-to-br from-rose-100 to-fuchsia-100 font-display text-4xl text-brand ${className}`}>{name?.[0]}</div>;
}

export function ProductCard({ p }) {
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  const { add, toggleWishlist, isWishlisted } = useCart();
  const [size, setSize] = useState('');
  const sizes = Array.isArray(p.sizes) ? p.sizes : [];
  const wishlistItem = createApiCartItem(p);
  const wishlisted = isWishlisted(wishlistItem);

  return (
    <article className="group relative">
      <div className="relative overflow-hidden rounded-3xl bg-blush">
        <Link to={`/product/${p.slug}`} aria-label={`View ${p.name}`}>
          <Img src={p.images?.[0]} name={p.name} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-105" />
        </Link>
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">{off}% off</span>}
        {p.stock === 0 && <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 py-1.5 text-center text-xs font-medium text-white">Sold out</span>}
        <button
          type="button"
          onClick={() => toggleWishlist(wishlistItem)}
          aria-label={`${wishlisted ? "Remove" : "Add"} ${p.name} ${wishlisted ? "from" : "to"} wishlist`}
          aria-pressed={wishlisted}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-xl text-brand shadow transition hover:scale-105"
        >
          {wishlisted ? '♥' : '♡'}
        </button>
      </div>
      <Link to={`/product/${p.slug}`} className="text-inherit no-underline">
        <h3 className="mt-3 truncate text-sm font-semibold">{p.name}</h3>
      </Link>
      <p className="text-sm"><span className="font-bold text-brand">{money(p.price)}</span>{off > 0 && <span className="ml-2 text-slate-400 line-through">{money(p.mrp)}</span>}</p>
      {sizes.length > 0 && (
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Size
          <select
            value={size}
            onChange={(event) => setSize(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Choose a size</option>
            {sizes.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      )}
      <button
        type="button"
        disabled={p.stock === 0 || (sizes.length > 0 && !size)}
        onClick={() => add({ ...createApiCartItem(p, size), stock: p.stock })}
        className="mt-3 w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-plum disabled:cursor-not-allowed disabled:opacity-50"
      >
        Add to Cart
      </button>
    </article>
  );
}
