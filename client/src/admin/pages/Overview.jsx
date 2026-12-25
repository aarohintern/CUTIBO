// OWNER: Hannah. Admin dashboard overview.
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#EEDDE2] bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#81747B]">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold text-[#342832]">{value}</p>
    </div>
  );
}

export default function Overview() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>;
  if (!d) return <p className="text-sm text-[#81747B]">Loading dashboard…</p>;
  const max = Math.max(1, ...d.last_7_days.map((x) => x.revenue));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#342832]">Dashboard overview</h1>
        <p className="mt-1 text-sm text-[#81747B]">Store performance, stock alerts, and order summary.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total revenue" value={money(d.total_revenue)} />
        <Stat label="Total orders" value={d.total_orders} />
        <Stat label="Today's revenue" value={money(d.today.revenue)} />
        <Stat label="Customers" value={d.customers} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#EEDDE2] bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="font-semibold text-[#342832]">Revenue, last 7 days</h2>
          {d.last_7_days.length === 0 ? (
            <p className="mt-4 text-sm text-[#81747B]">No orders in the last 7 days.</p>
          ) : (
            <div className="mt-4 flex h-40 items-end gap-3">
              {d.last_7_days.map((x) => (
                <div key={x.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-[#342832] to-[#C97891]"
                    style={{ height: `${Math.max(8, (x.revenue / max) * 100)}%` }}
                    title={money(x.revenue)}
                  />
                  <span className="text-xs text-[#81747B]">{x.day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#EEDDE2] bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#342832]">Low stock</h2>
          {d.low_stock.length === 0 ? (
            <p className="mt-3 text-sm text-[#81747B]">All products are well stocked.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm">
              {d.low_stock.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b border-[#F8E3E8] pb-2 last:border-0 last:pb-0">
                  <span className="truncate pr-2 text-[#342832]">{p.name}</span>
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-[#EEDDE2] bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-[#342832]">Orders by status</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {d.orders_by_status.length === 0 && <p className="text-sm text-[#81747B]">No orders yet.</p>}
          {d.orders_by_status.map((s) => (
            <span key={s.status} className="rounded-full border border-[#EEDDE2] bg-[#FFF9F6] px-3.5 py-1 text-sm capitalize text-[#342832]">
              {s.status}: <b className="text-[#A95670]">{s.count}</b>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
