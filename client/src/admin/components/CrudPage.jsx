// OWNER: Hannah. One reusable admin screen: table + add/edit form + delete, driven by a field list.
import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import api, { errMsg } from '../../shared/api';

const pad = (n) => String(n).padStart(2, '0');
const toLocal = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

// database row -> form values
const toForm = (fields, row) => Object.fromEntries(fields.map((f) => {
  const v = row?.[f.name];
  let out;
  if (f.type === 'checkbox') out = row ? !!v : f.default ?? true;
  else if (f.type === 'csv') out = (v || []).join(', ');
  else if (f.type === 'lines') out = (v || []).join('\n');
  else if (f.type === 'datetime') out = toLocal(v);
  else out = v ?? f.default ?? '';
  return [f.name, out];
}));

// form values -> JSON for the API
const toPayload = (fields, form) => Object.fromEntries(fields.map((f) => {
  const v = form[f.name];
  let out;
  if (f.type === 'checkbox') out = !!v;
  else if (f.type === 'number') out = v === '' || v == null ? null : Number(v);
  else if (f.type === 'csv') out = String(v).split(',').map((s) => s.trim()).filter(Boolean);
  else if (f.type === 'lines') out = String(v).split('\n').map((s) => s.trim()).filter(Boolean);
  else if (f.type === 'datetime') out = v ? new Date(v).toISOString() : null;
  else out = v === '' ? null : v;
  return [f.name, out];
}));

export default function CrudPage({ title, listUrl, baseUrl, fields, columns, addLabel = 'Add new' }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | row
  const [form, setForm] = useState({});
  const [opts, setOpts] = useState({});
  const [busy, setBusy] = useState(false);

  const load = () => api.get(listUrl).then((r) => setRows(Array.isArray(r.data) ? r.data : r.data.items)).catch((e) => setError(errMsg(e)));
  useEffect(() => {
    load();
    fields.filter((f) => f.optionsUrl).forEach((f) => api.get(f.optionsUrl).then((r) => setOpts((o) => ({ ...o, [f.name]: r.data }))).catch(() => {}));
  }, []);

  const open = (row) => { setEditing(row || 'new'); setForm(toForm(fields, row)); setError(''); };
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const body = toPayload(fields, form);
      if (editing === 'new') await api.post(baseUrl, body); else await api.put(`${baseUrl}/${editing.id}`, body);
      setEditing(null); await load();
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  const remove = async (row) => {
    if (!window.confirm('Delete this item?')) return;
    setError('');
    try {
      const r = await api.delete(`${baseUrl}/${row.id}`);
      if (r.data?.message && r.data.message !== 'Deleted') window.alert(r.data.message); // e.g. product hidden instead of deleted
      await load();
    } catch (err) { setError(errMsg(err)); }
  };

  const input = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none';
  const set = (name, v) => setForm((f) => ({ ...f, [name]: v }));

  const control = (f) => {
    const id = `f-${f.name}`;
    const common = { id, required: f.required, value: form[f.name] ?? '', onChange: (e) => set(f.name, e.target.value), className: input, placeholder: f.placeholder };
    if (f.type === 'textarea' || f.type === 'lines') return <textarea {...common} rows={f.type === 'lines' ? 3 : 3} />;
    if (f.type === 'select') {
      const list = f.options ? f.options.map((o) => ({ v: o, l: o || 'None' })) : (opts[f.name] || []).map((o) => ({ v: o.id, l: o.name }));
      return <select {...common}>{!f.required && !f.options && <option value="">None</option>}{f.required && <option value="" disabled>Choose…</option>}{list.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select>;
    }
    if (f.type === 'number') return <input {...common} type="number" step="any" min="0" />;
    if (f.type === 'datetime') return <input {...common} type="datetime-local" />;
    return <input {...common} type="text" />;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        <button onClick={() => open(null)} className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"><Plus size={16} /> {addLabel}</button>
      </div>
      {error && !editing && <p role="alert" className="mt-3 text-rose-600">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500"><tr>{columns.map((c) => <th key={c.label} className="p-3 font-medium">{c.label}</th>)}<th className="p-3" /></tr></thead>
          <tbody>
            {!rows && <tr><td colSpan={columns.length + 1} className="p-4 text-slate-500">Loading…</td></tr>}
            {rows?.length === 0 && <tr><td colSpan={columns.length + 1} className="p-4 text-slate-500">Nothing here yet. Use the button above to add the first item.</td></tr>}
            {rows?.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0">
                {columns.map((c) => <td key={c.label} className="p-3">{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}
                <td className="whitespace-nowrap p-3 text-right">
                  <button onClick={() => open(r)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => remove(r)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={editing === 'new' ? addLabel : 'Edit item'}>
          <form onSubmit={save} className="my-8 w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{editing === 'new' ? addLabel : 'Edit item'}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close"><X /></button></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {fields.map((f) => f.type === 'checkbox'
                ? <label key={f.name} className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!form[f.name]} onChange={(e) => set(f.name, e.target.checked)} /> {f.label}</label>
                : <div key={f.name} className={['textarea', 'lines'].includes(f.type) || f.wide ? 'sm:col-span-2' : ''}><label htmlFor={`f-${f.name}`} className="text-sm font-medium">{f.label}{f.required && ' *'}</label>{control(f)}{f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}</div>)}
            </div>
            {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
            <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
              <button disabled={busy} className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}