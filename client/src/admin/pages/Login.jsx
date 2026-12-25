// OWNER: Hannah. Admin / staff login, with show-password.
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../shared/AuthContext';
import { errMsg } from '../../shared/api';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user && user.role !== 'customer') return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(email, password, true); nav('/admin'); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };
  const input = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-900 focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-white to-sky-50 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl">
        <img src="/images/cutibo.png" alt="Cutibo" className="mb-3 h-12 w-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <h1 className="text-2xl font-bold">Cutibo admin</h1>
        <p className="mt-1 text-sm text-slate-500">Log in with your staff or admin account.</p>
        <label className="mt-6 block text-sm font-medium">Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="mt-4 block text-sm font-medium">Password
          <span className="relative mt-1 block">
            <input type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} mt-0 pr-11`} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button disabled={busy} className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </div>
  );
}