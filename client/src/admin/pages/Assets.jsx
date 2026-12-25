// OWNER: Hannah. Admin page: Visual assets  (API: /content/assets)
import CrudPage from '../components/CrudPage';

export default function Assets() {
  return (
    <CrudPage title="Visual assets" listUrl="/content/assets/admin" baseUrl="/content/assets" addLabel="Add asset"
      fields={[
        { name: 'key', label: 'Key (e.g. logo, favicon)', required: true },
        { name: 'label', label: 'Label' },
        { name: 'url', label: 'File URL', required: true, wide: true },
      ]}
      columns={[
        { label: 'Preview', render: (r) => (r.image || r.url) ? <img src={r.image || r.url} alt="" className="h-10 w-10 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /> : null },
        { label: 'Key', key: 'key' }, { label: 'Label', key: 'label' }, { label: 'URL', render: (r) => <span className="block max-w-xs truncate">{r.url}</span> },
      ]} />
  );
}