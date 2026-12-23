// OWNER: Hannah (frozen: every admin route is already registered, so nobody needs to edit this file).
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../shared/AuthContext';
import AdminLayout from './AdminLayout';
import Login from './pages/Login';
import Overview from './pages/Overview';
import LiveAdmins from './pages/LiveAdmins';
import Orders from './pages/Orders';
import Invoices from './pages/Invoices';
import Staff from './pages/Staff';
import Products from './pages/Products';
import Trending from './pages/Trending';
import Offers from './pages/Offers';
import GalleryImages from './pages/GalleryImages';
import Assets from './pages/Assets';
import Banners from './pages/Banners';
import Coupons from './pages/Coupons';

function AdminOnly({ children }) {
  const { user } = useAuth();
  return user && user.role !== 'customer' ? children : <Navigate to="/admin/login" replace />;
}

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route element={<AdminOnly><AdminLayout /></AdminOnly>}>
        <Route index element={<Overview />} />
        <Route path="live" element={<LiveAdmins />} />
        <Route path="orders" element={<Orders />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="staff" element={<Staff />} />
        <Route path="products" element={<Products />} />
        <Route path="trending" element={<Trending />} />
        <Route path="offers" element={<Offers />} />
        <Route path="gallery" element={<GalleryImages />} />
        <Route path="assets" element={<Assets />} />
        <Route path="banners" element={<Banners />} />
        <Route path="coupons" element={<Coupons />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
