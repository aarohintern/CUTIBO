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
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#342832]">Trending items</h1>
        <p className="mt-1 text-sm text-[#81747B]">Your top sellers. Tick the ones you want to feature as trending in the store.</p>
      </div>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}
      <ul className="space-y-3">
        {!items && !error && <li className="text-sm text-[#81747B]">Loading…</li>}
        {items?.length === 0 && <li className="text-sm text-[#81747B]">No products yet.</li>}
        {items?.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 rounded-2xl border border-[#EEDDE2] bg-white p-4 shadow-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF1F5] text-xs font-bold text-[#A95670]">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-semibold text-[#342832]">{p.name}</span>
            <span className="text-sm text-[#81747B]">{p.sold_count} sold</span>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#342832]">
              <input type="checkbox" checked={p.is_trending} onChange={() => toggle(p)} className="accent-brand" /> Trending
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
