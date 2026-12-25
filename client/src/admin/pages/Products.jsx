// OWNER: Hannah. Admin page: Manage products  (API: /api/products)
import CrudPage from '../components/CrudPage';

export default function Products() {
  return (
    <CrudPage title="Manage products" listUrl="/products/admin/all" baseUrl="/products" addLabel="Add product"
      fields={[
        { name: 'name', label: 'Name', required: true, wide: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'price', label: 'Price (₹)', type: 'number', required: true },
        { name: 'mrp', label: 'MRP (₹, before discount)', type: 'number' },
        { name: 'category_id', label: 'Category', type: 'select', optionsUrl: '/categories', required: true },
        { name: 'stock', label: 'Stock', type: 'number', required: true, default: 0 },
        { name: 'age_group', label: 'Age group', type: 'select', options: ['', 'Newborn', 'Toddler', 'Preschool', 'Kids'] },
        { name: 'sizes', label: 'Sizes', type: 'csv', placeholder: '0-6M, 6-12M, 1-2Y', hint: 'Separate with commas' },
        { name: 'images', label: 'Image URLs', type: 'lines', hint: 'One link per line. Local images look like /images/kid1.webp' },
        { name: 'is_trending', label: 'Show as trending', type: 'checkbox', default: false },
        { name: 'is_active', label: 'Visible in the store', type: 'checkbox', default: true },
      ]}
      columns={[
        { label: '', render: (r) => r.images?.[0] ? <img src={r.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-brand">{r.name[0]}</span> },
        { label: 'Name', key: 'name' }, { label: 'Category', key: 'category_name' },
        { label: 'Price', render: (r) => '₹' + r.price }, { label: 'Stock', render: (r) => <span className={r.stock <= 5 ? 'font-semibold text-rose-600' : ''}>{r.stock}</span> },
        { label: 'Trending', render: (r) => (v) => (v ? "Yes" : "No")(r.is_trending) }, { label: 'Visible', render: (r) => (v) => (v ? "Yes" : "No")(r.is_active) },
      ]} />
  );
}