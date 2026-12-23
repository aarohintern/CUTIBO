const AppError = require('./AppError');

// Validates a coupon for a subtotal -> { coupon, discount }. `db` is the pool or a transaction client.
module.exports = async function applyCoupon(db, code, subtotal) {
  const { rows } = await db.query('SELECT * FROM coupons WHERE code = $1 AND is_active = TRUE', [String(code).toUpperCase()]);
  const c = rows[0];
  if (!c) throw new AppError('Invalid coupon');
  if (c.expires_at && new Date(c.expires_at) < new Date()) throw new AppError('Coupon expired');
  if (c.usage_limit && c.used_count >= c.usage_limit) throw new AppError('Coupon usage limit reached');
  if (subtotal < Number(c.min_order)) throw new AppError(`Minimum order for this coupon is ₹${c.min_order}`);

  let discount = c.type === 'percent' ? (subtotal * Number(c.value)) / 100 : Number(c.value);
  if (c.type === 'percent' && c.max_discount) discount = Math.min(discount, Number(c.max_discount));
  discount = Math.min(Math.round(discount), subtotal);
  return { coupon: c, discount };
};
