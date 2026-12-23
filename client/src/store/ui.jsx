import { Link } from 'react-router-dom';
import { money } from './CartContext';

// Product image, or a soft placeholder when the product has no photo yet
export function Img({ src, name, className = '' }) {
  return src
    ? <img src={src} alt={name} loading="lazy" className={`object-cover ${className}`} />
    : <div className={`flex items-center justify-center bg-gradient-to-br from-rose-100 to-fuchsia-100 font-display text-4xl text-brand ${className}`}>{name?.[0]}</div>;
}

export function ProductCard({ p }) {
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  return (
    <Link to={`/product/${p.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-3xl bg-blush">
        <Img src={p.images?.[0]} name={p.name} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-105" />
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">{off}% off</span>}
        {p.stock === 0 && <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 py-1.5 text-center text-xs font-medium text-white">Sold out</span>}
      </div>
      <h3 className="mt-3 truncate text-sm font-semibold">{p.name}</h3>
      <p className="text-sm"><span className="font-bold text-brand">{money(p.price)}</span>{off > 0 && <span className="ml-2 text-slate-400 line-through">{money(p.mrp)}</span>}</p>
    </Link>
  );
}
