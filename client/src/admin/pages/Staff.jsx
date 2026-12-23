// OWNER: Hannah. Admin page: Staff accounts  (API: /api/staff, admin only)
import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api, { errMsg } from '../../shared/api';
import { useAuth } from '../../shared/AuthContext';

export default function Staff() {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/staff').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { if (user.role === 'admin') load(); }, []);
  if (user.role !== 'admin') return <p className="text-slate-600">Only admins can manage staff accounts.</p>;

  const create = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api.post('/staff', form); setForm({ name: '', email: '', password: '' }); await load(); }
    catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  const toggle = async (s) => { try { await api.patch(`/staff/${s.id}/active`, { is_active: !s.is_active }); await load(); } catch (e) { setError(errMsg(e)); } };
  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}'s account?`)) return;
    try { await api.delete(`/staff/${s.id}`); await load(); } catch (e) { setError(errMsg(e)); }
  };
  const input = 'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none';

  return (
    <div>
      <h1 className="text-2xl font-bold">Staff accounts</h1>
      <form onSubmit={create} className="mt-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-4">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} aria-label="Name" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} aria-label="Email" />
        <input required minLength={6} type="password" placeholder="Password (min 6)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} aria-label="Password" />
        <button disabled={busy} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">{busy ? 'Adding…' : 'Add staff'}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-rose-600">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500"><tr>{['Name', 'Email', 'Role', 'Last seen', 'Active', ''].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {!list && <tr><td colSpan={6} className="p-4 text-slate-500">Loading staff…</td></tr>}
            {list?.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 last:border-0">
                <td className="p-3 font-medium">{s.name}</td><td className="p-3">{s.email}</td><td className="p-3 capitalize">{s.role}</td>
                <td className="p-3 text-slate-500">{s.last_seen ? new Date(s.last_seen).toLocaleString('en-IN') : 'Never'}</td>
                <td className="p-3">{s.role === 'staff' && <input type="checkbox" checked={s.is_active} onChange={() => toggle(s)} aria-label={`Active: ${s.name}`} />}</td>
                <td className="p-3 text-right">{s.role === 'staff' && <button onClick={() => remove(s)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${s.name}`}><Trash2 size={16} /></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}