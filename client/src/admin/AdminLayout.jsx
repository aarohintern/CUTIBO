// OWNER: Hannah. Admin sidebar, header, and layout.
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, Package, ShoppingCart, Users, FileText, TrendingUp, Tag, Image, LayoutTemplate, Megaphone, Ticket, Menu, LogOut, ExternalLink, X } from 'lucide-react';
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
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    nav('/', { replace: true });
    logout();
  };

  // Tell the server this admin is online (powers "Live admins")
  useEffect(() => {
    const beat = () => api.post('/admin/heartbeat').catch(() => {});
    beat();
    const id = setInterval(beat, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-[#342832] lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-white px-4 py-6 shadow-xl transition-transform lg:static lg:translate-x-0 lg:border-r lg:border-[#EEDDE2] lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between px-3">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img src="/images/cutibo.png" alt="Cutibo" className="h-9 w-auto" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="font-display text-lg font-bold tracking-wide text-[#342832]">CUTIBO</span>
          </Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-[#FFF1F5] lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <p className="px-3 pb-3 text-[11px] font-bold uppercase tracking-widest text-[#A95670]">System tools</p>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ to, label, icon: Icon, end, live }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#342832] ${
                  isActive
                    ? 'bg-[#342832] text-white shadow-sm'
                    : live
                      ? 'text-brand hover:bg-[#FFF1F5]'
                      : 'text-[#594953] hover:bg-[#FFF1F5] hover:text-[#342832]'
                }`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t border-[#EEDDE2] pt-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#81747B] transition hover:bg-[#FFF1F5] hover:text-[#342832]"
          >
            <ExternalLink size={15} /> View storefront
          </Link>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-20 bg-[#342832]/30 backdrop-blur-[1px] lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#EEDDE2] bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-[#342832] hover:bg-[#FFF1F5] lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <p className="hidden text-sm text-[#81747B] lg:block">
            Signed in as <span className="font-semibold text-[#342832]">{user?.name}</span>{' '}
            <span className="ml-1 rounded-full bg-[#F8E3E8] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#A95670]">{user?.role}</span>
          </p>
          <div className="flex items-center gap-2">
            <Link to="/" className="rounded-full border border-[#EEDDE2] px-3 py-1.5 text-xs font-semibold text-[#342832] hover:bg-[#FFF1F5] lg:hidden">
              Store
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-[#594953] transition hover:bg-[#FFF1F5] hover:text-brand">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
