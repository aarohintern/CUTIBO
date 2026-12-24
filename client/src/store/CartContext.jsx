import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export const createStaticCartItem = (product, storeCategory) => ({
  ...product,
  product_id: product.id,
  source: 'static',
  storeCategory,
  qty: 1,
  stock: Number(product.stock ?? 99),
  size: product.size || null,
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; } });
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);

  const same = (a, b) => a.product_id === b.product_id && a.size === b.size;
  const add = (item) => setItems((cur) => cur.some((i) => same(i, item))
    ? cur.map((i) => (same(i, item) ? { ...i, qty: Math.min(i.qty + item.qty, item.stock || 99) } : i)) : [...cur, item]);
  const setQty = (item, qty) => setItems((cur) => cur.map((i) => (same(i, item) ? { ...i, qty: Math.max(1, qty) } : i)));
  const remove = (item) => setItems((cur) => cur.filter((i) => !same(i, item)));
  const clear = () => setItems([]);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return <Ctx.Provider value={{ items, add, setQty, remove, clear, subtotal, count }}>{children}</Ctx.Provider>;
}
