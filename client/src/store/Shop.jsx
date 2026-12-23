import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../shared/api';
import { ProductCard } from './ui';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); n.delete('page'); setParams(n); };

  useEffect(() => {
    setData(null);
    api.get(`/products?${params.toString()}&limit=12`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [params]);

  const page = Number(params.get('page') || 1);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold capitalize">{params.get('category') || params.get('age_group') || 'All products'}</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input defaultValue={params.get('q') || ''} onKeyDown={(e) => e.key === 'Enter' && set('q', e.target.value)} placeholder="Search, then press Enter" className="rounded-full border border-slate-300 px-4 py-2 text-sm focus:border-brand focus:outline-none" />
        <select value={params.get('sort') || ''} onChange={(e) => set('sort', e.target.value)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">
          <option value="">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="popular">Most popular</option>
        </select>
      </div>
      {error && <p role="alert" className="mt-6 text-rose-600">{error}</p>}
      {!data && !error && <p className="mt-8 text-slate-500">Loading products…</p>}
      {data?.items.length === 0 && <p className="mt-8 text-slate-500">No products match. Try a different search or category.</p>}
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">{data?.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {data?.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button disabled={page <= 1} onClick={() => setParams({ ...Object.fromEntries(params), page: page - 1 })} className="rounded-full border px-5 py-2 text-sm disabled:opacity-40">Previous</button>
          <span className="text-sm">Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setParams({ ...Object.fromEntries(params), page: page + 1 })} className="rounded-full border px-5 py-2 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
