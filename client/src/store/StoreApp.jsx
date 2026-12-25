// OWNER: Aiswarya. Original storefront and customer shopping routes.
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

  let nextLabel = 'Girls Dresses';
  let badge = 'Girls';
  let onClick = () => nav('/dresses?gender=Girls');
  let Icon = Sparkles;

  if (gender === 'Girls') {
    nextLabel = 'Boys & Unisex';
    badge = 'Boys';
    onClick = () => nav('/dresses?gender=Unisex');
  } else if (gender === 'Unisex') {
    nextLabel = 'Back to Home';
    badge = 'Home';
    Icon = HomeIcon;
    onClick = () => nav('/');
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Switch view: ${nextLabel}`}
      title={`Switch to ${nextLabel}`}
      className="fixed bottom-5 left-5 z-[1150] flex items-center gap-2 rounded-full border border-[#EEDDE2] bg-white/95 px-3.5 py-2.5 text-xs font-semibold text-[#342832] shadow-lg shadow-rose-900/10 backdrop-blur transition hover:-translate-y-0.5 hover:border-brand hover:text-brand"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCEBF0] text-[#A95670]">
        <Icon size={15} />
      </span>
      <span>{nextLabel}</span>
      <span className="rounded-full bg-[#342832] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
        {badge}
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
