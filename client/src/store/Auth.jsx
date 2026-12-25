// OWNER: Hannah. Customer sign in / register, with show-password and Google sign-in.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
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
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(f.email, f.password);
        nav(loggedIn?.role !== 'customer' && !next.startsWith('/checkout') ? '/admin' : next);
      } else {
        await register(f.name, f.email, f.password);
        nav(next);
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const input = 'mt-1.5 w-full rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2.5 text-sm text-[#342832] transition focus:border-brand focus:outline-none';

  return (
    <div className="mx-auto my-10 max-w-4xl px-4">
      <div className="grid overflow-hidden rounded-3xl border border-[#EEDDE2] bg-white shadow-lg shadow-rose-900/5 md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#FFF9F6] via-[#FCEBF0] to-[#F8E3E8] p-10 md:flex">
          <div>
            <img src="/images/cutibo.png" alt="Cutibo" className="h-12 w-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <p className="mt-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A95670]">
              <Sparkles size={14} /> The Little Luxury Boutique
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-[#342832]">
              Softly curated for little moments.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#77656E]">
              Sign in to track your orders, save delivery details for faster checkout, and download invoices anytime.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A95670]">
            Free shipping above ₹999 · Cash on delivery
          </p>
        </div>

        <form onSubmit={submit} className="mx-auto w-full max-w-sm p-8 md:p-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A95670]">Customer Account</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#342832]">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h1>

          {GOOGLE_CLIENT_ID && (
            <>
              <div ref={googleBtn} className="mt-6 flex justify-center" />
              <div className="my-5 flex items-center gap-3 text-xs text-[#81747B]">
                <span className="h-px flex-1 bg-[#EEDDE2]" />
                or use email
                <span className="h-px flex-1 bg-[#EEDDE2]" />
              </div>
            </>
          )}

          {mode === 'register' && (
            <label className="mt-5 block text-sm font-medium text-[#342832]">
              Name
              <input
                required
                autoComplete="name"
                value={f.name}
                onChange={(e) => setF({ ...f, name: e.target.value })}
                className={input}
              />
            </label>
          )}

          <label className="mt-4 block text-sm font-medium text-[#342832]">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
              className={input}
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-[#342832]">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={show ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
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
            <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="mt-6 w-full rounded-full bg-brand py-3 text-sm font-semibold text-white transition hover:bg-plum disabled:opacity-60"
          >
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <button
            type="button"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            className="mt-4 w-full text-center text-sm font-medium text-[#A95670] transition hover:text-[#342832]"
          >
            {mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}
          </button>

          <div className="mt-6 border-t border-[#EEDDE2] pt-4 text-center">
            <Link to="/admin/login" className="text-xs font-semibold text-[#81747B] transition hover:text-brand">
              Staff or Admin? Sign in at the Admin Portal →
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
