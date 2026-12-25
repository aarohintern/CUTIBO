// OWNER: Hannah. Cart + wishlist state, saved in the browser, synced with DB catalog, with toast & chime.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import api from '../shared/api';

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

// Soft two-note chime using Web Audio API (no external audio file needed)
const playCartChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.24);
    });
    setTimeout(() => ctx.close().catch(() => {}), 500);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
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
  const [catalogByName, setCatalogByName] = useState({});
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  // Load real DB products once so storefront items automatically resolve to DB catalog items
  useEffect(() => {
    api.get('/products?limit=50')
      .then((r) => {
        const list = r.data?.items || [];
        const map = {};
        list.forEach((p) => {
          if (p.name) map[p.name.trim().toLowerCase()] = p;
        });
        setCatalogByName(map);
      })
      .catch(() => {});
  }, []);

  const resolveCatalogItem = (item, map = catalogByName) => {
    if (!item || item.source !== 'static' || !item.name) return item;
    const match = map[item.name.trim().toLowerCase()];
    if (!match) return item;
    const resolved = createApiCartItem(match, item.size);
    return { ...resolved, qty: item.qty || 1 };
  };

  // Upgrade any previously stored static items in cart/wishlist once DB catalog loads
  useEffect(() => {
    if (!Object.keys(catalogByName).length) return;
    setItems((curr) => curr.map((i) => resolveCatalogItem(i, catalogByName)));
    setWishlist((curr) => curr.map((i) => resolveCatalogItem(i, catalogByName)));
  }, [catalogByName]);

  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem('wishlist', JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const notify = (name) => {
    playCartChime();
    setToast(name || 'Item');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 3000);
  };

  const same = (a, b) => itemKey(a) === itemKey(b);
  const add = (rawItem) => {
    const item = resolveCatalogItem(rawItem);
    setItems((current) => {
      const quantity = Math.max(1, Number(item.qty) || 1);
      const existing = current.find((entry) => same(entry, item));
      if (!existing) return [...current, { ...item, qty: quantity }];
      const stock = Number(item.stock ?? existing.stock ?? 99);
      return current.map((entry) => (same(entry, item) ? { ...entry, qty: Math.min(entry.qty + quantity, stock) } : entry));
    });
    notify(item.name);
  };
  const setQty = (item, qty) => setItems((current) => current.map((entry) => (
    same(entry, item) ? { ...entry, qty: Math.min(Math.max(1, qty), Number(entry.stock ?? 99) || 99) } : entry
  )));
  const remove = (item) => setItems((current) => current.filter((entry) => !same(entry, item)));
  const clear = () => setItems([]);

  const addToWishlist = (rawItem) => {
    const item = resolveCatalogItem(rawItem);
    setWishlist((current) => (current.some((e) => same(e, item)) ? current : [...current, item]));
  };
  const removeFromWishlist = (item) => setWishlist((current) => current.filter((e) => !same(e, item)));
  const toggleWishlist = (rawItem) => {
    const item = resolveCatalogItem(rawItem);
    setWishlist((current) => (current.some((e) => same(e, item)) ? current.filter((e) => !same(e, item)) : [...current, item]));
  };
  const isWishlisted = (rawItem) => {
    const item = resolveCatalogItem(rawItem);
    return wishlist.some((e) => same(e, item));
  };
  const moveToCart = (item) => { add({ ...item, qty: 1 }); removeFromWishlist(item); };

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const wishlistCount = wishlist.length;

  return (
    <Ctx.Provider value={{ items, add, setQty, remove, clear, subtotal, count, wishlist, wishlistCount, addToWishlist, removeFromWishlist, toggleWishlist, isWishlisted, moveToCart }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[1200] flex max-w-sm items-center gap-3 rounded-2xl border border-[#EEDDE2] bg-white px-4 py-3 text-sm text-[#342832] shadow-xl shadow-rose-900/10"
        >
          <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{toast}</p>
            <p className="text-xs text-[#81747B]">Added to your bag</p>
          </div>
          <Link
            to="/cart"
            onClick={() => setToast(null)}
            className="shrink-0 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-plum"
          >
            View cart
          </Link>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[#81747B] hover:bg-[#FFF1F5]"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </Ctx.Provider>
  );
}
