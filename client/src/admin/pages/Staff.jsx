// OWNER: Hannah. Admin page: Staff accounts  (API: /api/staff, admin only)
import { useEffect, useState } from 'react';
import { Eye, EyeOff, Trash2, UserPlus } from 'lucide-react';
import api, { errMsg } from '../../shared/api';
import { useAuth } from '../../shared/AuthContext';

export default function Staff() {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/staff').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user?.role]);

  if (user?.role !== 'admin') {
    return (
      <div className="rounded-2xl border border-[#EEDDE2] bg-white p-6 text-sm text-[#81747B]">
        Only admins can manage staff accounts.
      </div>
    );
  }

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/staff', form);
      setNotice(`Added staff account for ${form.name}.`);
      setForm({ name: '', email: '', password: '' });
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (s) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/staff/${s.id}/active`, { is_active: !s.is_active });
      setNotice(`${s.name} is now ${!s.is_active ? 'active' : 'disabled'}.`);
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}'s account?`)) return;
    setError('');
    setNotice('');
    try {
      await api.delete(`/staff/${s.id}`);
      setNotice(`Deleted ${s.name}'s account.`);
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const input = 'w-full rounded-xl border border-[#EEDDE2] bg-[#FFF9F6] px-3.5 py-2.5 text-sm text-[#342832] transition focus:border-brand focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#342832]">Staff accounts</h1>
          <p className="mt-1 text-sm text-[#81747B]">Create, enable/disable, or remove staff logins.</p>
        </div>
        {list && (
          <span className="rounded-full bg-[#F8E3E8] px-3 py-1 text-xs font-semibold text-[#A95670]">
            {list.length} account{list.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <form onSubmit={create} className="rounded-2xl border border-[#EEDDE2] bg-white p-5 shadow-sm">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A95670]">
          <UserPlus size={15} /> Add staff member
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={input}
            aria-label="Name"
          />
          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={input}
            aria-label="Email"
          />
          <div className="relative">
            <input
              required
              minLength={6}
              type={showPass ? 'text' : 'password'}
              placeholder="Password (min 6)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className={`${input} pr-10`}
              aria-label="Password"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-[#81747B] hover:text-[#342832]"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button
            disabled={busy}
            className="rounded-full bg-[#342832] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand disabled:opacity-60"
          >
            {busy ? 'Adding…' : 'Add staff'}
          </button>
        </div>
      </form>

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-[#EEDDE2] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#EEDDE2] bg-[#FFF9F6] text-xs uppercase tracking-wider text-[#81747B]">
            <tr>
              {['Name', 'Email', 'Role', 'Last seen', 'Status', ''].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!list && <tr><td colSpan={6} className="p-4 text-[#81747B]">Loading staff…</td></tr>}
            {list?.length === 0 && <tr><td colSpan={6} className="p-4 text-[#81747B]">No staff accounts yet.</td></tr>}
            {list?.map((s) => (
              <tr key={s.id} className="border-b border-[#F8E3E8] last:border-0 hover:bg-[#FFF9F6]/60">
                <td className="px-4 py-3 font-semibold text-[#342832]">{s.name}</td>
                <td className="px-4 py-3 text-[#594953]">{s.email}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    s.role === 'admin' ? 'bg-[#342832] text-white' : 'bg-[#F8E3E8] text-[#A95670]'
                  }`}>
                    {s.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#81747B]">
                  {s.last_seen ? new Date(s.last_seen).toLocaleString('en-IN') : 'Never'}
                </td>
                <td className="px-4 py-3">
                  {s.role === 'staff' ? (
                    <button
                      type="button"
                      onClick={() => toggle(s)}
                      aria-pressed={s.is_active}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        s.is_active
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {s.is_active ? 'Active' : 'Disabled'}
                    </button>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Active</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {s.role === 'staff' && (
                    <button
                      onClick={() => remove(s)}
                      className="rounded-lg p-2 text-[#81747B] transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
