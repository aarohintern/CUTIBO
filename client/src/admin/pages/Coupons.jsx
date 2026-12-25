// OWNER: Hannah. Admin page: Coupons  (API: /coupons)
import CrudPage from '../components/CrudPage';

export default function Coupons() {
  return (
    <CrudPage title="Coupons" listUrl="/coupons" baseUrl="/coupons" addLabel="Add coupon"
      fields={[
        { name: 'code', label: 'Code', required: true, placeholder: 'WELCOME10' },
        { name: 'type', label: 'Type', type: 'select', options: ['percent', 'flat'], required: true, default: 'percent' },
        { name: 'value', label: 'Value (% or ₹)', type: 'number', required: true },
        { name: 'min_order', label: 'Minimum order (₹)', type: 'number', default: 0 },
        { name: 'max_discount', label: 'Max discount (₹, for % coupons)', type: 'number' },
        { name: 'usage_limit', label: 'Usage limit', type: 'number' },
        { name: 'expires_at', label: 'Expires', type: 'datetime' },
        { name: 'is_active', label: 'Active', type: 'checkbox', default: true },
      ]}
      columns={[
        { label: 'Code', render: (r) => <b>{r.code}</b> },
        { label: 'Discount', render: (r) => (r.type === 'percent' ? r.value + '%' : '₹' + r.value) },
        { label: 'Min order', render: (r) => '₹' + r.min_order },
        { label: 'Used', render: (r) => r.used_count + (r.usage_limit ? ' / ' + r.usage_limit : '') },
        { label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
      ]} />
  );
}