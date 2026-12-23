import { useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

function Stat({ label, value }) {
  return <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>;
}

export default function Overview() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(errMsg(e))); }, []);

  if (error) return <p role="alert" className="text-rose-600">{error}</p>;
  if (!d) return <p className="text-slate-500">Loading dashboard…</p>;
  const max = Math.max(1, ...d.last_7_days.map((x) => x.revenue));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard overview</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total revenue" value={money(d.total_revenue)} />
        <Stat label="Total orders" value={d.total_orders} />
        <Stat label="Today's revenue" value={money(d.today.revenue)} />
        <Stat label="Customers" value={d.customers} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
          <h2 className="font-semibold">Revenue, last 7 days</h2>
          {d.last_7_days.length === 0 ? <p className="mt-4 text-sm text-slate-500">No orders in the last 7 days.</p> : (
            <div className="mt-4 flex h-40 items-end gap-3">
              {d.last_7_days.map((x) => (
                <div key={x.day} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-lg bg-slate-900" style={{ height: `${(x.revenue / max) * 100}%` }} title={money(x.revenue)} />
                  <span className="text-xs text-slate-500">{x.day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-semibold">Low stock</h2>
          {d.low_stock.length === 0 ? <p className="mt-3 text-sm text-slate-500">All products are well stocked.</p> : (
            <ul className="mt-3 space-y-2 text-sm">{d.low_stock.map((p) => <li key={p.id} className="flex justify-between"><span className="truncate pr-2">{p.name}</span><span className="font-semibold text-rose-600">{p.stock} left</span></li>)}</ul>
          )}
        </section>
      </div>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">Orders by status</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {d.orders_by_status.length === 0 && <p className="text-sm text-slate-500">No orders yet.</p>}
          {d.orders_by_status.map((s) => <span key={s.status} className="rounded-full bg-slate-100 px-3 py-1 text-sm capitalize">{s.status}: <b>{s.count}</b></span>)}
        </div>
      </section>
    </div>
  );
}
