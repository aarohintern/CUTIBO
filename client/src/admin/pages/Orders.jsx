// OWNER: Hannah. Admin page: Order management  (API: /api/orders)
import { Fragment, useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const PAYMENTS = ['pending', 'paid', 'failed'];
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const badge = {
  placed: 'bg-sky-100 text-sky-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-amber-100 text-amber-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#342832]">Order management</h1>
          <p className="mt-1 text-sm text-[#81747B]">Click an order number to view items and shipping details.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2 text-sm capitalize text-[#342832] focus:border-brand focus:outline-none"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-[#EEDDE2] bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#EEDDE2] bg-[#FFF9F6] text-xs uppercase tracking-wider text-[#81747B]">
            <tr>
              {['Order', 'Customer', 'Date', 'Total', 'Payment', 'Status'].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!orders && <tr><td colSpan={6} className="p-4 text-[#81747B]">Loading orders…</td></tr>}
            {orders?.length === 0 && <tr><td colSpan={6} className="p-4 text-[#81747B]">No orders found.</td></tr>}
            {orders?.map((o) => (
              <Fragment key={o.id}>
                <tr className="border-b border-[#F8E3E8] last:border-0 hover:bg-[#FFF9F6]/60">
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setOpen(open === o.id ? null : o.id)}
                      className="font-semibold text-[#342832] underline-offset-2 hover:text-brand hover:underline"
                    >
                      {o.order_no}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[#342832]">{o.customer_name}</span>
                    <br />
                    <span className="text-xs text-[#81747B]">{o.customer_email}</span>
                  </td>
                  <td className="px-4 py-3 text-[#594953]">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 font-semibold text-[#342832]">{money(o.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.payment_status}
                      onChange={(e) => update(o, { payment_status: e.target.value })}
                      className="rounded-lg border border-[#EEDDE2] bg-white px-2.5 py-1 text-xs capitalize text-[#342832] focus:border-brand focus:outline-none"
                      aria-label="Payment status"
                    >
                      {PAYMENTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => update(o, { status: e.target.value })}
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize focus:outline-none ${badge[o.status]}`}
                      aria-label="Order status"
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
                {open === o.id && (
                  <tr className="border-b border-[#F8E3E8] bg-[#FFF9F6]">
                    <td colSpan={6} className="px-4 py-4">
                      <ul className="space-y-1 text-[#342832]">
                        {o.items.map((i) => (
                          <li key={i.id}>
                            {i.name}{i.size && ` (${i.size})`} × {i.qty}{' '}
                            <span className="text-[#81747B]">at {money(i.price)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-[#594953]">
                        Ship to: {o.shipping_address.full_name}, {o.shipping_address.line1}, {o.shipping_address.city}, {o.shipping_address.state} {o.shipping_address.pincode}. Phone {o.shipping_address.phone}
                      </p>
                      <p className="mt-1 text-[#594953]">
                        Subtotal {money(o.subtotal)}, discount {money(o.discount)}{o.coupon_code && ` (${o.coupon_code})`}, shipping {money(o.shipping)}, paid by {o.payment_method === 'cod' ? 'cash on delivery' : 'online'}.
                      </p>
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
