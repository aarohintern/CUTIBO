// OWNER: Hannah. Admin page: Order management  (API: /api/orders)
import { Fragment, useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const PAYMENTS = ['pending', 'paid', 'failed'];
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const badge = { placed: 'bg-sky-100 text-sky-700', confirmed: 'bg-indigo-100 text-indigo-700', shipped: 'bg-amber-100 text-amber-700', delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-rose-100 text-rose-700' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/orders', { params: filter ? { status: filter } : {} }).then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { setOrders(null); load(); }, [filter]);

  const update = async (o, body) => {
    setError('');
    try { await api.patch(`/orders/${o.id}/status`, body); await load(); }
    catch (e) { setError(errMsg(e)); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Order management</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm capitalize">
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="mt-3 text-rose-600">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500"><tr>
            {['Order', 'Customer', 'Date', 'Total', 'Payment', 'Status'].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}
          </tr></thead>
          <tbody>
            {!orders && <tr><td colSpan={6} className="p-4 text-slate-500">Loading orders…</td></tr>}
            {orders?.length === 0 && <tr><td colSpan={6} className="p-4 text-slate-500">No orders found.</td></tr>}
            {orders?.map((o) => (
              <Fragment key={o.id}>
                <tr className="border-b border-slate-100">
                  <td className="p-3"><button onClick={() => setOpen(open === o.id ? null : o.id)} className="font-semibold text-slate-900 underline-offset-2 hover:underline">{o.order_no}</button></td>
                  <td className="p-3">{o.customer_name}<br /><span className="text-xs text-slate-500">{o.customer_email}</span></td>
                  <td className="p-3">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="p-3 font-semibold">{money(o.total)}</td>
                  <td className="p-3">
                    <select value={o.payment_status} onChange={(e) => update(o, { payment_status: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs capitalize" aria-label="Payment status">
                      {PAYMENTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-3">
                    <select value={o.status} onChange={(e) => update(o, { status: e.target.value })} className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge[o.status]}`} aria-label="Order status">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
                {open === o.id && (
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <td colSpan={6} className="p-4">
                      <ul className="space-y-1">{o.items.map((i) => <li key={i.id}>{i.name}{i.size && ` (${i.size})`} × {i.qty} <span className="text-slate-500">at {money(i.price)}</span></li>)}</ul>
                      <p className="mt-3 text-slate-600">Ship to: {o.shipping_address.full_name}, {o.shipping_address.line1}, {o.shipping_address.city}, {o.shipping_address.state} {o.shipping_address.pincode}. Phone {o.shipping_address.phone}</p>
                      <p className="mt-1 text-slate-600">Subtotal {money(o.subtotal)}, discount {money(o.discount)}{o.coupon_code && ` (${o.coupon_code})`}, shipping {money(o.shipping)}, paid by {o.payment_method === 'cod' ? 'cash on delivery' : 'online'}.</p>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}