import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../shared/api';
import { money, useCart } from './CartContext';
import { Img } from './ui';

export default function ProductPage() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  useEffect(() => { api.get(`/products/${slug}`).then((r) => setP(r.data)).catch((e) => setError(errMsg(e))); }, [slug]);

  if (error) return <p role="alert" className="p-10 text-rose-600">{error}</p>;
  if (!p) return <p className="p-10 text-slate-500">Loading product…</p>;

  const needSize = p.sizes.length > 0 && !size;
  const addToCart = (goCart) => {
    if (needSize) return setError('Please choose a size.');
    add({ product_id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] || null, size: size || null, qty, stock: p.stock });
    if (goCart) nav('/cart');
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
      <div>
        <Img src={p.images[img]} name={p.name} className="aspect-[4/5] w-full rounded-3xl" />
        {p.images.length > 1 && <div className="mt-3 flex gap-2">{p.images.map((s, i) => <button key={s} onClick={() => setImg(i)} className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand' : 'border-transparent'}`}><img src={s} alt="" className="h-full w-full object-cover" /></button>)}</div>}
      </div>
      <div>
        <p className="text-sm font-semibold text-plum">{p.category_name}</p>
        <h1 className="mt-1 font-display text-4xl font-bold">{p.name}</h1>
        <p className="mt-3 text-2xl font-bold text-brand">{money(p.price)}{p.mrp > p.price && <span className="ml-3 text-base font-normal text-slate-400 line-through">{money(p.mrp)}</span>}</p>
        <p className="mt-4 text-slate-600">{p.description}</p>
        {p.sizes.length > 0 && (
          <div className="mt-6"><p className="text-sm font-semibold">Size</p>
            <div className="mt-2 flex flex-wrap gap-2">{p.sizes.map((s) => <button key={s} onClick={() => { setSize(s); setError(''); }} className={`rounded-full border px-4 py-2 text-sm ${size === s ? 'border-brand bg-brand text-white' : 'border-slate-300'}`}>{s}</button>)}</div></div>
        )}
        <div className="mt-6 flex items-center gap-3">
          <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-10 w-10 rounded-full border text-lg" aria-label="Decrease">−</button>
          <span className="w-6 text-center font-semibold">{qty}</span>
          <button onClick={() => setQty(Math.min(p.stock, qty + 1))} className="h-10 w-10 rounded-full border text-lg" aria-label="Increase">+</button>
          <span className="text-sm text-slate-500">{p.stock > 0 ? `${p.stock} in stock` : 'Sold out'}</span>
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-rose-600">{error}</p>}
        <div className="mt-6 flex gap-3">
          <button disabled={p.stock === 0} onClick={() => addToCart(false)} className="flex-1 rounded-full border-2 border-brand py-3 font-semibold text-brand disabled:opacity-40">Add to cart</button>
          <button disabled={p.stock === 0} onClick={() => addToCart(true)} className="flex-1 rounded-full bg-brand py-3 font-semibold text-white hover:bg-plum disabled:opacity-40">Buy now</button>
        </div>
      </div>
    </div>
  );
}
