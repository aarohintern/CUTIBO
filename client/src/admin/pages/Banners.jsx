// OWNER: Hannah. Admin page: Campaigns & banners  (API: /content/banners)
import CrudPage from '../components/CrudPage';

export default function Banners() {
  return (
    <CrudPage title="Campaigns & banners" listUrl="/content/banners/admin" baseUrl="/content/banners" addLabel="Add banner"
      fields={[
        { name: 'title', label: 'Title' },
        { name: 'image', label: 'Image URL', required: true, wide: true },
        { name: 'link', label: 'Link (where it goes when clicked)' },
        { name: 'position', label: 'Position', type: 'select', options: ['home-hero'], default: 'home-hero' },
        { name: 'sort_order', label: 'Order (smaller shows first)', type: 'number', default: 0 },
        { name: 'is_active', label: 'Shown on the site', type: 'checkbox', default: true },
      ]}
      columns={[
        { label: 'Image', render: (r) => (r.image || r.url) ? <img src={r.image || r.url} alt="" className="h-10 w-10 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /> : null },
        { label: 'Title', key: 'title' }, { label: 'Position', key: 'position' }, { label: 'Order', key: 'sort_order' },
        { label: 'Shown', render: (r) => (r.is_active ? 'Yes' : 'No') },
      ]} />
  );
}