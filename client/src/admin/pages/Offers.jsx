// OWNER: Hannah. Admin page: Offer section  (API: /content/offers)
import CrudPage from '../components/CrudPage';

export default function Offers() {
  return (
    <CrudPage title="Offer section" listUrl="/content/offers/admin" baseUrl="/content/offers" addLabel="Add offer"
      fields={[
        { name: 'title', label: 'Title', required: true, wide: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'badge', label: 'Badge text (e.g. 20% OFF)' },
        { name: 'starts_at', label: 'Starts', type: 'datetime' },
        { name: 'ends_at', label: 'Ends', type: 'datetime' },
        { name: 'is_active', label: 'Shown on the site', type: 'checkbox', default: true },
      ]}
      columns={[
        { label: 'Title', key: 'title' }, { label: 'Badge', key: 'badge' },
        { label: 'Ends', render: (r) => (r.ends_at ? new Date(r.ends_at).toLocaleDateString('en-IN') : 'No end date') },
        { label: 'Shown', render: (r) => (r.is_active ? 'Yes' : 'No') },
      ]} />
  );
}