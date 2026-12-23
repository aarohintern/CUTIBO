// OWNER: Hannah. Do not edit: it only hands /admin to AdminApp and everything else to StoreApp.
import { Route, Routes } from 'react-router-dom';
import AdminApp from './admin/AdminApp';
import StoreApp from './store/StoreApp';

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/*" element={<StoreApp />} />
    </Routes>
  );
}
