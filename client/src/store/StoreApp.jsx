// OWNER: Aiswarya. Original storefront and customer shopping routes.
import { Navigate, Route, Routes } from 'react-router-dom';

import OriginalStorefront from './OriginalStorefront';

import StoreLayout from './StoreLayout';
import Shop from './Shop';
import ProductPage from './ProductPage';
import Cart from './Cart';
import Checkout from './Checkout';
import Auth from './Auth';
import MyOrders from './MyOrders';
import Gallery from './Gallery';

export default function StoreApp() {
  return (
    <Routes>
      {/* Original CUTIBO storefront */}
      <Route path="/" element={<OriginalStorefront />} />
      <Route path="/dresses" element={<OriginalStorefront />} />
      <Route path="/toys" element={<OriginalStorefront />} />
      <Route path="/accessories" element={<OriginalStorefront />} />
      <Route path="/essentials" element={<OriginalStorefront />} />

      {/* Existing customer shopping features */}
      <Route element={<StoreLayout />}>
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="login" element={<Auth />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="gallery" element={<Gallery />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
