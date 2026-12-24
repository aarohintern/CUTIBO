// OWNER: Aiswarya. Original storefront and customer shopping routes.
import { Navigate, Route, Routes } from 'react-router-dom';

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
export default function StoreApp() {
  return (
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
  );
}
