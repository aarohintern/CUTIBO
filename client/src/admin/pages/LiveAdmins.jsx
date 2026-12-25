// OWNER: Hannah. Admin page: Live admins & staff.
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../shared/api';

export default function LiveAdmins() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => api.get('/admin/live').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
    load();
    const id = setInterval(load, 15000); // refresh every 15 seconds
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#342832]">Live admins</h1>
        <p className="mt-1 text-sm text-[#81747B]">Admins and staff active in the last minute. Updates every 15 seconds.</p>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}

      <ul className="space-y-3">
        {!list && !error && <li className="text-sm text-[#81747B]">Checking active sessions…</li>}
        {list?.length === 0 && <li className="text-sm text-[#81747B]">Nobody else is online right now.</li>}
        {list?.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EEDDE2] bg-white p-4 shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="font-semibold text-[#342832]">{u.name}</span>
            <span className="text-sm text-[#81747B]">{u.email}</span>
            <span className="ml-auto rounded-full bg-[#F8E3E8] px-3 py-0.5 text-xs font-semibold capitalize text-[#A95670]">
              {u.role}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
