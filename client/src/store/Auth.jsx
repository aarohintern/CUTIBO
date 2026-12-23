// OWNER: Hannah. Customer sign in / register.
import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { errMsg } from '../shared/api';
import { useAuth } from '../shared/AuthContext';

export default function Auth() {
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  if (user) return <Navigate to={next} replace />;

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try { mode === 'login' ? await login(f.email, f.password) : await register(f.name, f.email, f.password); nav(next); }
    catch (err) { setError(errMsg(err)); }
  };
  const input = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-brand focus:outline-none';
  return (
    <form onSubmit={submit} className="mx-auto my-16 w-full max-w-sm rounded-3xl bg-blush p-8">
      <h1 className="font-display text-3xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      {mode === 'register' && <label className="mt-5 block text-sm font-medium">Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} /></label>}
      <label className="mt-4 block text-sm font-medium">Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={input} /></label>
      <label className="mt-4 block text-sm font-medium">Password<input type={show ? 'text' : 'password'} required minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={input} /></label>
      <label className="mt-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
      {error && <p role="alert" className="mt-4 text-sm text-rose-600">{error}</p>}
      <button className="mt-6 w-full rounded-full bg-brand py-3 font-semibold text-white hover:bg-plum">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="mt-4 w-full text-sm text-plum">{mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}</button>
    </form>
  );
}