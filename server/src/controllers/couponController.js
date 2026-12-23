const { query } = require('../config/db');
const { insert, update } = require('../utils/sql');
const asyncHandler = require('../utils/asyncHandler');
const applyCoupon = require('../utils/coupon');

const FIELDS = ['code', 'type', 'value', 'min_order', 'max_discount', 'expires_at', 'usage_limit', 'is_active'];

exports.list = asyncHandler(async (req, res) => res.json((await query('SELECT * FROM coupons ORDER BY created_at DESC')).rows));
exports.create = asyncHandler(async (req, res) => {
  const body = { ...req.body, code: String(req.body.code || '').toUpperCase() };
  res.status(201).json(await insert({ query }, 'coupons', body, FIELDS));
});
exports.update = asyncHandler(async (req, res) => res.json(await update({ query }, 'coupons', req.params.id, req.body, FIELDS)));
exports.remove = asyncHandler(async (req, res) => {
  await query('DELETE FROM coupons WHERE id = $1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// Customer-facing: preview the discount in the cart
exports.validate = asyncHandler(async (req, res) => {
  const { coupon, discount } = await applyCoupon({ query }, req.body.code, Number(req.body.subtotal));
  res.json({ code: coupon.code, discount });
});
