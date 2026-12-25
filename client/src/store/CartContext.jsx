// OWNER: Hannah. Cart + wishlist state, saved in the browser. (Reviewed and merged with Aiswarya's version.)
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

const readStoredItems = (key) => {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

// Unique key for a cart line: sample (static) items and database items never collide
export const itemKey = (item) => {
  const collection = item.source === 'static' ? item.storeCategory : 'catalog';
  return `${collection}:${item.product_id}:${item.size || ''}`;
};

// Display-only products that live in the front-end code, not in the database
export const createStaticCartItem = (product, storeCategory) => ({
  ...product,
  product_id: product.id,
  source: 'static',
  storeCategory,
  qty: 1,
  stock: Number(product.stock ?? 99),
  size: product.size || null,
});

// Real products from the API; these are the only ones that can be ordered
export const createApiCartItem = (product, size = null) => ({
  product_id: product.id,
  source: 'catalog',
  slug: product.slug,
  name: product.name,
  category: product.category_name || product.category || '',
  price: Number(product.price || 0),
  image: product.images?.[0] || product.image || null,
  size: size || null,
  qty: 1,
  stock: Number(product.stock ?? 99),
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStoredItems('cart'));
  const [wishlist, setWishlist] = useState(() => readStoredItems('wishlist'));

  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem('wishlist', JSON.stringify(wishlist)), [wishlist]);

  const same = (a, b) => itemKey(a) === itemKey(b);
  const add = (item) => setItems((current) => {
    const quantity = Math.max(1, Number(item.qty) || 1);
    const existing = current.find((entry) => same(entry, item));
    if (!existing) return [...current, { ...item, qty: quantity }];
    const stock = Number(item.stock ?? existing.stock ?? 99);
    return current.map((entry) => (same(entry, item) ? { ...entry, qty: Math.min(entry.qty + quantity, stock) } : entry));
  });
  const setQty = (item, qty) => setItems((current) => current.map((entry) => (
    same(entry, item) ? { ...entry, qty: Math.min(Math.max(1, qty), Number(entry.stock ?? 99) || 99) } : entry
  )));
  const remove = (item) => setItems((current) => current.filter((entry) => !same(entry, item)));
  const clear = () => setItems([]);

  const addToWishlist = (item) => setWishlist((current) => (current.some((e) => same(e, item)) ? current : [...current, item]));
  const removeFromWishlist = (item) => setWishlist((current) => current.filter((e) => !same(e, item)));
  const toggleWishlist = (item) => setWishlist((current) => (current.some((e) => same(e, item)) ? current.filter((e) => !same(e, item)) : [...current, item]));
  const isWishlisted = (item) => wishlist.some((e) => same(e, item));
  const moveToCart = (item) => { add({ ...item, qty: 1 }); removeFromWishlist(item); };

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const wishlistCount = wishlist.length;

  return (
    <Ctx.Provider value={{ items, add, setQty, remove, clear, subtotal, count, wishlist, wishlistCount, addToWishlist, removeFromWishlist, toggleWishlist, isWishlisted, moveToCart }}>
      {children}
    </Ctx.Provider>
  );
}