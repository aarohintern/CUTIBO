// OWNER: Hannah. Admin page: Invoices & PDFs  (API: /api/orders/:id/invoice)
import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import api, { errMsg } from '../../shared/api';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export default function Invoices() {
  const [orders, setOrders] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e))); }, []);

  // The PDF route needs the login token, so fetch it as a file and open it in a new tab
  const open = async (o) => {
    setError('');
    try {
      const r = await api.get(`/orders/${o.id}/invoice`, { responseType: 'blob' });
      window.open(URL.createObjectURL(r.data), '_blank');
    } catch (e) { setError('Could not load the invoice. Please try again.'); }
  };

  const shown = orders?.filter((o) => `${o.order_no} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <h1 className="text-2xl font-bold">Invoices & PDFs</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order number or customer" className="mt-4 w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm" />
      {error && <p role="alert" className="mt-3 text-rose-600">{error}</p>}
      {!orders && !error && <p className="mt-6 text-slate-500">Loading invoices…</p>}
      {shown?.length === 0 && <p className="mt-6 text-slate-500">No invoices match.</p>}
      <ul className="mt-6 space-y-3">
        {shown?.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <FileText size={20} className="text-slate-400" />
            <div className="min-w-0 flex-1"><p className="font-semibold">{o.order_no}</p><p className="truncate text-sm text-slate-500">{o.customer_name} · {new Date(o.created_at).toLocaleDateString('en-IN')}</p></div>
            <span className="font-semibold">{money(o.total)}</span>
            <button onClick={() => open(o)} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Open PDF</button>
          </li>
        ))}
      </ul>
    </div>
  );
}