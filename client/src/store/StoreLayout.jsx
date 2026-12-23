import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import api from '../shared/api';
import { useAuth } from '../shared/AuthContext';
import { useCart } from './CartContext';

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [cats, setCats] = useState([]);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)).catch(() => {}); }, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  const link = 'text-sm font-medium text-slate-700 hover:text-brand';
  const links = (
    <>
      <NavLink to="/" end className={link}>Home</NavLink>
      {cats.map((c) => <NavLink key={c.id} to={`/shop?category=${c.slug}`} className={link}>{c.name}</NavLink>)}
      <NavLink to="/gallery" className={link}>Gallery</NavLink>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-rose-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
          <Link to="/" className="font-display text-2xl font-bold tracking-wide text-brand">CUTIBO</Link>
          <nav className="hidden items-center gap-7 lg:flex">{links}</nav>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="hidden items-center gap-3 sm:flex">
                <Link to="/orders" className={link}>My orders</Link>
                {user.role !== 'customer' && <Link to="/admin" className={link}>Admin</Link>}
                <button onClick={logout} className={link}>Log out</button>
              </div>
            ) : <Link to="/login" className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-brand"><User size={18} /> Sign in</Link>}
            <Link to="/cart" className="relative" aria-label="Cart"><ShoppingBag />
              {count > 0 && <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{count}</span>}
            </Link>
          </div>
        </div>
        {open && <nav className="flex flex-col gap-4 border-t border-rose-100 px-4 py-4 lg:hidden">{links}
          {user && <><Link to="/orders" className={link}>My orders</Link><button onClick={logout} className={`${link} text-left`}>Log out</button></>}</nav>}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="mt-16 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <div><p className="font-display text-2xl font-bold text-white">CUTIBO</p><p className="mt-3 text-sm">Premium kids wear, toys and baby essentials, curated with love in Kerala.</p></div>
          <div><p className="font-semibold text-white">Shop</p><ul className="mt-3 space-y-2 text-sm">{cats.map((c) => <li key={c.id}><Link to={`/shop?category=${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}</ul></div>
          <div><p className="font-semibold text-white">Help</p><p className="mt-3 text-sm">Free shipping on orders above ₹999. Cash on delivery available.</p></div>
        </div>
        <p className="border-t border-slate-800 py-4 text-center text-xs">© {new Date().getFullYear()} Cutibo Kids Bay. Practice project.</p>
      </footer>
    </div>
  );
}
