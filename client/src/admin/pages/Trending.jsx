// OWNER: Hannah. Admin page: Trending items  (API: /api/products/admin/trending, PUT /api/products/:id)
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

export default function Trending() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/products/admin/trending').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const toggle = async (p) => { try { await api.put(`/products/${p.id}`, { is_trending: !p.is_trending }); await load(); } catch (e) { setError(errMsg(e)); } };

  return (
    <div>
      <h1 className="text-2xl font-bold">Trending items</h1>
      <p className="mt-1 text-sm text-slate-500">Your top sellers. Tick the ones you want to feature as trending in the store.</p>
      {error && <p role="alert" className="mt-3 text-rose-600">{error}</p>}
      <ul className="mt-6 space-y-3">
        {!items && !error && <li className="text-slate-500">Loading…</li>}
        {items?.length === 0 && <li className="text-slate-500">No products yet.</li>}
        {items?.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="w-6 text-center font-bold text-slate-400">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
            <span className="text-sm text-slate-500">{p.sold_count} sold</span>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.is_trending} onChange={() => toggle(p)} /> Trending</label>
          </li>
        ))}
      </ul>
    </div>
  );
}