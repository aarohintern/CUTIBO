import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api, { errMsg } from '../../shared/api';
import { useAuth } from '../../shared/AuthContext';

export default function Products() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/products/admin/all').then((r) => setItems(r.data.items)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const toggle = async (p, field) => { await api.put(`/products/${p.id}`, { [field]: !p[field] }).catch((e) => setError(errMsg(e))); load(); };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/products/${p.id}`).catch((e) => setError(errMsg(e)));
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Manage products</h1>
      {error && <p role="alert" className="mt-3 text-rose-600">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500"><tr>
            <th className="p-3 font-medium">Name</th><th className="p-3 font-medium">Category</th><th className="p-3 font-medium">Price</th>
            <th className="p-3 font-medium">Stock</th><th className="p-3 font-medium">Trending</th><th className="p-3 font-medium">Visible</th><th className="p-3" />
          </tr></thead>
          <tbody>
            {!items && <tr><td className="p-4 text-slate-500" colSpan={7}>Loading products…</td></tr>}
            {items?.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 last:border-0">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.category_name}</td>
                <td className="p-3">₹{p.price}</td>
                <td className={`p-3 ${p.stock <= 5 ? 'font-semibold text-rose-600' : ''}`}>{p.stock}</td>
                <td className="p-3"><input type="checkbox" checked={p.is_trending} onChange={() => toggle(p, 'is_trending')} aria-label="Trending" /></td>
                <td className="p-3"><input type="checkbox" checked={p.is_active} onChange={() => toggle(p, 'is_active')} aria-label="Visible" /></td>
                <td className="p-3 text-right">{user.role === 'admin' && <button onClick={() => remove(p)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-500">Add and edit forms come next.</p>
    </div>
  );
}
