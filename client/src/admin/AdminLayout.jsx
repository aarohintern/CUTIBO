import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, Package, ShoppingCart, Users, FileText, TrendingUp, Tag, Image, LayoutTemplate, Megaphone, Ticket, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../shared/AuthContext';
import api from '../shared/api';

export const NAV = [
  { to: '/admin', label: 'Dashboard overview', icon: LayoutDashboard, end: true },
  { to: '/admin/live', label: 'Live admins', icon: ShieldCheck, live: true },
  { to: '/admin/products', label: 'Manage products', icon: Package },
  { to: '/admin/orders', label: 'Order management', icon: ShoppingCart },
  { to: '/admin/staff', label: 'Staff accounts', icon: Users },
  { to: '/admin/invoices', label: 'Invoices & PDFs', icon: FileText },
  { to: '/admin/trending', label: 'Trending items', icon: TrendingUp },
  { to: '/admin/offers', label: 'Offer section', icon: Tag },
  { to: '/admin/gallery', label: 'Gallery images', icon: Image },
  { to: '/admin/assets', label: 'Visual assets', icon: LayoutTemplate },
  { to: '/admin/banners', label: 'Campaigns & banners', icon: Megaphone },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  // Tell the server this admin is online (powers "Live admins")
  useEffect(() => {
    const beat = () => api.post('/admin/heartbeat').catch(() => {});
    beat();
    const id = setInterval(beat, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white px-4 py-6 shadow-xl transition-transform lg:static lg:translate-x-0 lg:shadow-none lg:border-r lg:border-slate-200 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <img src="/images/cutibo.png" alt="Cutibo" className="mx-3 mb-5 h-10 w-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <p className="px-3 pb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">System tools</p>
        <nav className="space-y-1">
          {NAV.map(({ to, label, icon: Icon, end, live }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3 py-3 text-xs font-semibold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900 ${
                isActive ? 'bg-slate-900 text-white shadow-lg' : live ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <p className="hidden text-sm text-slate-500 lg:block">Signed in as <span className="font-semibold text-slate-800">{user.name}</span> ({user.role})</p>
          <button onClick={logout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"><LogOut size={16} /> Log out</button>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}