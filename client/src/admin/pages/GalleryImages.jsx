// OWNER: Hannah. Admin page: Gallery images  (API: /content/gallery)
import CrudPage from '../components/CrudPage';

export default function GalleryImages() {
  return (
    <CrudPage title="Gallery images" listUrl="/content/gallery/admin" baseUrl="/content/gallery" addLabel="Add image"
      fields={[
        { name: 'image', label: 'Image URL', required: true, wide: true },
        { name: 'caption', label: 'Caption' },
        { name: 'sort_order', label: 'Order', type: 'number', default: 0 },
        { name: 'is_active', label: 'Shown on the site', type: 'checkbox', default: true },
      ]}
      columns={[
        { label: 'Image', render: (r) => (r.image || r.url) ? <img src={r.image || r.url} alt="" className="h-10 w-10 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /> : null },
        { label: 'Caption', key: 'caption' }, { label: 'Order', key: 'sort_order' },
        { label: 'Shown', render: (r) => (r.is_active ? 'Yes' : 'No') },
      ]} />
  );
}