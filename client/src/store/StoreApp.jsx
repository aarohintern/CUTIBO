// OWNER: Aiswarya. Store routes. Add any new store page here (Hannah does not need to edit this file).
import { Navigate, Route, Routes } from 'react-router-dom';
import StoreLayout from './StoreLayout';
import Home from './Home';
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
      <Route element={<StoreLayout />}>
        <Route index element={<Home />} />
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
