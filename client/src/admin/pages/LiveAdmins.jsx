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
    <div>
      <h1 className="text-2xl font-bold">Live admins</h1>
      <p className="mt-1 text-sm text-slate-500">Admins and staff active in the last minute. Updates every 15 seconds.</p>
      {error && <p role="alert" className="mt-4 text-rose-600">{error}</p>}
      <ul className="mt-6 space-y-3">
        {list?.length === 0 && <li className="text-slate-500">Nobody else is online right now.</li>}
        {list?.map((u) => (
          <li key={u.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="font-semibold">{u.name}</span>
            <span className="text-sm text-slate-500">{u.email}</span>
            <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs capitalize">{u.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
