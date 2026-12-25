// OWNER: Hannah. Customer sign in / register, with show-password and Google sign-in.
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { errMsg } from '../shared/api';
import { useAuth } from '../shared/AuthContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID; // the Google button only shows when this is set

export default function Auth() {
  const { user, login, register, googleLogin } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const googleBtn = useRef(null);

  // Load Google's sign-in script and draw its button
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || user) return;
    const init = () => {
      if (!googleBtn.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp) => {
          try { await googleLogin(resp.credential); nav(next); } catch (e) { setError(errMsg(e)); }
        },
      });
      window.google.accounts.id.renderButton(googleBtn.current, { theme: 'outline', size: 'large', shape: 'pill', width: 300, text: 'continue_with' });
    };
    if (window.google?.accounts?.id) return init();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    document.head.appendChild(s);
  }, []);

  if (user) return <Navigate to={next} replace />;

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { mode === 'login' ? await login(f.email, f.password) : await register(f.name, f.email, f.password); nav(next); }
    catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  const input = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-brand focus:outline-none';

  return (
    <div className="mx-auto my-12 flex max-w-4xl overflow-hidden rounded-3xl bg-blush shadow-sm">
      <img src="/images/kid1.webp" alt="" className="hidden w-1/2 object-cover md:block" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <form onSubmit={submit} className="mx-auto w-full max-w-sm flex-1 p-8 md:p-10">
        <h1 className="font-display text-3xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>

        {GOOGLE_CLIENT_ID && (
          <>
            <div ref={googleBtn} className="mt-6 flex justify-center" />
            <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-300" />or use email<span className="h-px flex-1 bg-slate-300" /></div>
          </>
        )}

        {mode === 'register' && <label className="mt-5 block text-sm font-medium">Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} /></label>}
        <label className="mt-4 block text-sm font-medium">Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={input} /></label>
        <label className="mt-4 block text-sm font-medium">Password
          <span className="relative mt-1 block">
            <input type={show ? 'text' : 'password'} required minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={`${input} mt-0 pr-11`} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        {error && <p role="alert" className="mt-4 text-sm text-rose-600">{error}</p>}
        <button disabled={busy} className="mt-6 w-full rounded-full bg-brand py-3 font-semibold text-white hover:bg-plum disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="mt-4 w-full text-sm text-plum">{mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}</button>
      </form>
    </div>
  );
}