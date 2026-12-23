import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../shared/api';
import { ProductCard } from './ui';

const AGES = [['0–1', 'Newborn'], ['1–3', 'Toddler'], ['3–5', 'Preschool'], ['5–6', 'Kids']];
const RIBBON = ['New arrivals just in', 'Kids fashion 2026', 'Shop boys & girls', 'Toys & baby essentials', 'Free shipping available', 'Loved by parents across Kerala'];

export default function Home() {
  const [cats, setCats] = useState([]);
  const [fresh, setFresh] = useState([]);
  const [banner, setBanner] = useState(null);
  useEffect(() => {
    api.get('/categories').then((r) => setCats(r.data)).catch(() => {});
    api.get('/products?limit=8').then((r) => setFresh(r.data.items)).catch(() => {});
    api.get('/content/banners').then((r) => setBanner(r.data[0] || null)).catch(() => {});
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-100 via-blush to-fuchsia-100">
        {banner && <img src={banner.image} alt={banner.title || ''} className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-32">
          <p className="text-sm font-semibold text-plum">Curated with love</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl font-bold leading-tight md:text-7xl">Premium fashion for every kid</h1>
          <p className="mt-5 max-w-lg text-lg text-slate-600">Trendy, comfortable and vibrant, perfectly curated for your growing little ones.</p>
          <Link to="/shop" className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 font-semibold text-white shadow-lg hover:bg-plum">Shop now</Link>
        </div>
      </section>

      <div className="overflow-hidden bg-brand py-3 text-sm font-semibold text-white" aria-hidden="true">
        <div className="flex w-max animate-[ribbon_30s_linear_infinite] gap-10 whitespace-nowrap">{[...RIBBON, ...RIBBON, ...RIBBON].map((t, i) => <span key={i}>{t} ✦</span>)}</div>
      </div>
      <style>{'@keyframes ribbon{to{transform:translateX(-33.33%)}} @media (prefers-reduced-motion:reduce){[aria-hidden] div{animation:none!important}}'}</style>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-display text-3xl font-bold">Shop by collection</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {cats.map((c, i) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`} className={`flex aspect-square items-end rounded-3xl p-5 font-display text-2xl font-bold text-white transition-transform hover:-translate-y-1 ${['bg-brand', 'bg-plum', 'bg-orange-500', 'bg-teal-500'][i % 4]}`}>{c.name}</Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between"><h2 className="font-display text-3xl font-bold">New arrivals</h2><Link to="/shop" className="text-sm font-semibold text-brand">View all</Link></div>
        {fresh.length === 0 ? <p className="mt-6 text-slate-500">Products will appear here once they are added.</p>
          : <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{fresh.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4">
        <h2 className="font-display text-3xl font-bold">Find the perfect fit</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {AGES.map(([yrs, label]) => (
            <Link key={yrs} to={`/shop?age_group=${encodeURIComponent(label)}`} className="rounded-3xl border-2 border-rose-100 p-6 text-center hover:border-brand">
              <p className="font-display text-4xl font-bold text-brand">{yrs}</p><p className="font-semibold">{label}</p><p className="text-sm text-slate-500">years</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-4 text-center">
        <p className="text-sm font-semibold text-plum">Our story</p>
        <h2 className="mt-2 font-display text-4xl font-bold">Childhood is a masterpiece.</h2>
        <p className="mt-4 text-slate-600">Founded in Kerala with a passion for quality, Cutibo blends comfort with timeless style, from cloud-soft dresses to premium toys, daily essentials and accessories.</p>
      </section>
    </>
  );
}
