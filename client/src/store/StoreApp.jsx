// OWNER: Aiswarya. Original storefront and customer shopping routes.
import { useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Home as HomeIcon, Sparkles } from 'lucide-react';

import OriginalStorefront from './OriginalStorefront';

import StoreLayout from './StoreLayout';
import Shop from './Shop';
import ProductPage from './ProductPage';
import Cart from './Cart';
import Checkout from './Checkout';
import AccountAuthRoute from './AccountAuthRoute';
import MyOrders from './MyOrders';
import Gallery from './Gallery';
import StaticProductDetail from './StaticProductDetail';
import OurCollections from './OurCollections';
import Wishlist from './Wishlist';
import SearchResults from './SearchResults';
import Profile from './Profile';

function FloatingDressSwitcher() {
  const nav = useNavigate();
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const gender = pathname === '/dresses' ? params.get('gender') : null;
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  let nextLabel = 'Girls Dresses';
  let badge = 'Girls';
  let go = () => nav('/dresses?gender=Girls');
  let Icon = Sparkles;

  if (gender === 'Girls') {
    nextLabel = 'Boys & Unisex';
    badge = 'Boys';
    go = () => nav('/dresses?gender=Unisex');
  } else if (gender === 'Unisex') {
    nextLabel = 'Back to Home';
    badge = 'Home';
    Icon = HomeIcon;
    go = () => nav('/');
  }

  // Phones have no hover: the first tap opens the label, the second tap switches
  const handleClick = () => {
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (!canHover && !open) {
      setOpen(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOpen(false), 3500);
      return;
    }
    setOpen(false);
    go();
  };

    const shown = 'ml-2 max-w-[260px] pr-2 opacity-100';
  const hidden = 'max-w-0 p-0 opacity-0 group-hover:ml-2 group-hover:max-w-[260px] group-hover:pr-2 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[260px] group-focus-visible:pr-2 group-focus-visible:opacity-100';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Switch view: ${nextLabel}`}
      title={`Switch to ${nextLabel}`}
      className="group fixed bottom-5 left-5 z-[1150] flex h-12 min-w-[48px] items-center overflow-hidden rounded-full border border-[#EEDDE2] bg-white/95 p-2 text-[#342832] shadow-lg shadow-rose-900/10 backdrop-blur transition-all duration-300 hover:border-brand"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCEBF0] text-[#A95670]">
        <Icon size={17} />
      </span>
      <span className={`flex items-center gap-2 overflow-hidden whitespace-nowrap transition-all duration-300 ${open ? shown : hidden}`}>
        <span className="text-xs font-semibold">{nextLabel}</span>
        <span className="rounded-full bg-[#342832] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          {badge}
        </span>
      </span>
    </button>
  );
}
export default function StoreApp() {
  return (
    <>
      <Routes>
        {/* Original CUTIBO storefront */}
        <Route path="/" element={<OriginalStorefront />} />
        <Route path="/dresses" element={<OriginalStorefront />} />
        <Route path="/toys" element={<OriginalStorefront />} />
        <Route path="/accessories" element={<OriginalStorefront />} />
        <Route path="/essentials" element={<OriginalStorefront />} />
        <Route path="/our-collections" element={<OurCollections />} />

        {/* Existing customer shopping features */}
        <Route element={<StoreLayout />}>
          <Route path="shop" element={<Shop />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="product/:slug" element={<ProductPage />} />
          <Route path="cart" element={<Cart />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="login" element={<AccountAuthRoute />} />
          <Route path="signup" element={<AccountAuthRoute />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="profile" element={<Profile />} />
          <Route path="gallery" element={<Gallery />} />
        </Route>
        <Route
          path="/static-product/:category/:id"
          element={<StaticProductDetail />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FloatingDressSwitcher />
    </>
  );
}
