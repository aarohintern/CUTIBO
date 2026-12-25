// OWNER: Hannah. Customer's order history with status tracker and invoice.
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api, { errMsg } from '../shared/api';
import { useAuth } from '../shared/AuthContext';
import { money } from './CartContext';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];

function Tracker({ status }) {
  if (status === 'cancelled') return <p className="mt-3 inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">Cancelled</p>;
  const at = STEPS.indexOf(status);
  return (
    <ol className="mt-3 flex items-center gap-1 text-xs" aria-label={`Order status: ${status}`}>
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center gap-1">
          <span className={`h-2 w-full rounded-full ${i <= at ? 'bg-brand' : 'bg-slate-200'}`} />
          <span className={`capitalize ${i === at ? 'font-semibold text-brand' : 'text-slate-500'}`}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const loadOrders = () => api.get('/orders/mine').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { if (user) loadOrders(); }, [user]);
  if (!user) return <Navigate to="/login?next=/orders" replace />;

  const invoice = async (o) => {
    try { const r = await api.get(`/orders/${o.id}/invoice`, { responseType: 'blob' }); window.open(URL.createObjectURL(r.data), '_blank'); }
    catch { setError('Could not open the invoice. Please try again.'); }
  };

  const cancelOrder = async (o) => {
    if (!window.confirm(`Cancel order ${o.order_no}?`)) return;
    setError('');
    try {
      await api.patch(`/orders/${o.id}/cancel`);
      await loadOrders();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">My orders</h1>
      {error && <p role="alert" className="mt-4 text-rose-600">{error}</p>}
      {!orders && !error && <p className="mt-6 text-slate-500">Loading your orders…</p>}
      {orders?.length === 0 && <div className="mt-8 text-center"><p className="text-slate-500">You have not placed any orders yet.</p><Link to="/shop" className="mt-4 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-white">Start shopping</Link></div>}
      <ul className="mt-6 space-y-4">
        {orders?.map((o) => (
          <li key={o.id} className="rounded-2xl border border-rose-100 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><b>{o.order_no}</b><span className="text-sm text-slate-500">{new Date(o.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span></div>
            <Tracker status={o.status} />
            <ul className="mt-4 space-y-1 text-sm">{o.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.name}{i.size && ` (${i.size})`} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <span className="font-bold">{money(o.total)} <span className="text-xs font-normal capitalize text-slate-500">· {o.payment_method === 'cod' ? 'cash on delivery' : 'online'}, {o.payment_status}</span></span>
              <div className="flex items-center gap-4">
                {['placed', 'confirmed'].includes(o.status) && (
                  <button onClick={() => cancelOrder(o)} className="text-sm font-semibold text-rose-600 hover:underline">
                    Cancel order
                  </button>
                )}
                <button onClick={() => invoice(o)} className="text-sm font-semibold text-brand hover:underline">View invoice</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}