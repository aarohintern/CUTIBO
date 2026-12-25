// OWNER: Hannah. Admin / staff login, with show-password.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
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
    setBusy(true);
    setError('');
    try {
      await login(email, password, true);
      nav('/admin');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const input = 'mt-1.5 w-full rounded-xl border border-[#EEDDE2] bg-[#FFF9F6] px-3.5 py-2.5 text-sm text-[#342832] transition focus:border-brand focus:bg-white focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#FFF9F6] via-[#FCEBF0] to-[#F8E3E8] p-4">
      <div className="w-full max-w-sm">
        <form onSubmit={submit} className="rounded-3xl border border-[#EEDDE2] bg-white p-8 shadow-xl shadow-rose-900/5">
          <div className="flex flex-col items-center text-center">
            <img src="/images/cutibo.png" alt="Cutibo" className="mb-3 h-12 w-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A95670]">Admin & Staff Portal</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#342832]">Cutibo Admin</h1>
            <p className="mt-1.5 text-sm text-[#81747B]">Sign in with your staff or admin account.</p>
          </div>

          <label className="mt-6 block text-sm font-medium text-[#342832]">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cutibo.in"
              className={input}
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-[#342832]">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${input} mt-0 pr-11`}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#81747B] hover:text-[#342832]"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="mt-6 w-full rounded-full bg-[#342832] py-3 text-sm font-semibold text-white transition hover:bg-brand disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="mt-5 text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#81747B] transition hover:text-brand">
              <ArrowLeft size={14} /> Back to storefront
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
