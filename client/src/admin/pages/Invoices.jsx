// OWNER: Hannah. Admin page: Invoices & PDFs  (API: /api/orders/:id/invoice)
import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import api, { errMsg } from '../../shared/api';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export default function Invoices() {
  const [orders, setOrders] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  // The PDF route needs the login token, so fetch it as a file and open it in a new tab
  const open = async (o) => {
    setError('');
    try {
      const r = await api.get(`/orders/${o.id}/invoice`, { responseType: 'blob' });
      window.open(URL.createObjectURL(r.data), '_blank');
    } catch {
      setError('Could not load the invoice. Please try again.');
    }
  };

  const shown = orders?.filter((o) => `${o.order_no} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#342832]">Invoices & PDFs</h1>
        <p className="mt-1 text-sm text-[#81747B]">Search orders and open printable PDF invoices.</p>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by order number or customer"
        className="w-full max-w-sm rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2.5 text-sm text-[#342832] focus:border-brand focus:outline-none"
      />

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}
      {!orders && !error && <p className="text-sm text-[#81747B]">Loading invoices…</p>}
      {shown?.length === 0 && <p className="text-sm text-[#81747B]">No invoices match.</p>}

      <ul className="space-y-3">
        {shown?.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EEDDE2] bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F5] text-[#A95670]">
              <FileText size={19} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#342832]">{o.order_no}</p>
              <p className="truncate text-sm text-[#81747B]">
                {o.customer_name} · {new Date(o.created_at).toLocaleDateString('en-IN')}
              </p>
            </div>
            <span className="font-semibold text-[#342832]">{money(o.total)}</span>
            <button
              onClick={() => open(o)}
              className="rounded-full bg-[#342832] px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
            >
              Open PDF
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
