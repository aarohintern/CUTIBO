const PDFDocument = require('pdfkit');
const { query, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const applyCoupon = require('../utils/coupon');

const FREE_SHIPPING_ABOVE = 999; // adjust to match the real site
const SHIPPING_FEE = 60;
const ADDRESS_FIELDS = ['full_name', 'phone', 'line1', 'city', 'state', 'pincode'];

// POST /api/orders
// body: { items:[{product_id, qty, size}], shipping_address:{...}, coupon_code, payment_method }
// Everything runs in ONE transaction: if any step fails, nothing is saved.
exports.create = asyncHandler(async (req, res) => {
  const { items, shipping_address, coupon_code, payment_method } = req.body;
  if (!Array.isArray(items) || !items.length) throw new AppError('Cart is empty');
  if (!shipping_address || ADDRESS_FIELDS.some((f) => !shipping_address[f])) throw new AppError('Complete shipping address is required');

  const order = await withTransaction(async (db) => {
    const lines = [];
    for (const it of items) {
      const qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1) throw new AppError('Invalid quantity');
      // reduce stock only if enough is left (the WHERE makes it safe when two people buy at once)
      const { rows } = await db.query(
        `UPDATE products SET stock = stock - $2, sold_count = sold_count + $2
         WHERE id = $1 AND is_active = TRUE AND stock >= $2
         RETURNING id, name, price, images`,
        [it.product_id, qty]
      );
      if (!rows[0]) throw new AppError('A product is unavailable or out of stock');
      lines.push({ product_id: rows[0].id, name: rows[0].name, image: rows[0].images[0] || null, size: it.size || null, price: rows[0].price, qty });
    }

    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    let discount = 0;
    let code = null;
    if (coupon_code) {
      const r = await applyCoupon(db, coupon_code, subtotal);
      discount = r.discount;
      code = r.coupon.code;
      const used = await db.query(
        'UPDATE coupons SET used_count = used_count + 1 WHERE id = $1 AND (usage_limit IS NULL OR used_count < usage_limit)', [r.coupon.id]);
      if (!used.rowCount) throw new AppError('Coupon usage limit reached');
    }
    const shipping = subtotal - discount >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

    const { rows } = await db.query(
      `INSERT INTO orders (order_no, user_id, shipping_address, subtotal, discount, shipping, total, coupon_code, payment_method)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      ['CB' + Date.now().toString(36).toUpperCase(), req.user.id, shipping_address, subtotal, discount, shipping,
       subtotal - discount + shipping, code, payment_method === 'online' ? 'online' : 'cod']
    );
    for (const l of lines) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, name, image, size, price, qty) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [rows[0].id, l.product_id, l.name, l.image, l.size, l.price, l.qty]
      );
    }
    return { ...rows[0], items: lines };
  });
  res.status(201).json(order);
});

// Orders with their items attached (one query for orders, one for all items)
async function withItems(orders) {
  if (!orders.length) return orders;
  const { rows } = await query('SELECT * FROM order_items WHERE order_id = ANY($1) ORDER BY id', [orders.map((o) => o.id)]);
  return orders.map((o) => ({ ...o, items: rows.filter((i) => i.order_id === o.id) }));
}

exports.mine = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
  res.json(await withItems(rows));
});

exports.adminList = asyncHandler(async (req, res) => {
  const params = [];
  let where = '';
  if (req.query.status) { params.push(req.query.status); where = 'WHERE o.status = $1'; }
  const { rows } = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o JOIN users u ON u.id = o.user_id ${where} ORDER BY o.created_at DESC`, params);
  res.json(await withItems(rows));
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, payment_status } = req.body;
  const updated = await withTransaction(async (db) => {
    const cur = (await db.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [req.params.id])).rows[0];
    if (!cur) throw new AppError('Order not found', 404);
    // cancelling puts the stock back
    if (status === 'cancelled' && cur.status !== 'cancelled') {
      await db.query(
        `UPDATE products p SET stock = p.stock + oi.qty, sold_count = p.sold_count - oi.qty
         FROM order_items oi WHERE oi.order_id = $1 AND oi.product_id = p.id`, [cur.id]);
    }
    return (await db.query(
      'UPDATE orders SET status = COALESCE($2, status), payment_status = COALESCE($3, payment_status) WHERE id = $1 RETURNING *',
      [cur.id, status || null, payment_status || null])).rows[0];
  });
  res.json(updated);
});

exports.cancel = asyncHandler(async (req, res) => {
  const updated = await withTransaction(async (db) => {
    const cur = (await db.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [req.params.id])).rows[0];
    if (!cur) throw new AppError('Order not found', 404);
    if (cur.user_id !== req.user.id) throw new AppError('Not allowed', 403);
    if (!['placed', 'confirmed'].includes(cur.status)) {
      throw new AppError('Only placed or confirmed orders can be cancelled', 400);
    }
    await db.query(
      `UPDATE products p SET stock = p.stock + oi.qty, sold_count = GREATEST(0, p.sold_count - oi.qty)
       FROM order_items oi WHERE oi.order_id = $1 AND oi.product_id = p.id`, [cur.id]);
    return (await db.query(
      "UPDATE orders SET status = 'cancelled' WHERE id = $1 RETURNING *",
      [cur.id])).rows[0];
  });
  res.json(updated);
});

// GET /api/orders/:id/invoice -> PDF (owner or staff/admin)
exports.invoice = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
  const order = rows[0];
  if (!order) throw new AppError('Order not found', 404);
  if (req.user.role === 'customer' && order.user_id !== req.user.id) throw new AppError('Not allowed', 403);
  const items = (await query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [order.id])).rows;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="invoice-${order.order_no}.pdf"`);
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);
  const a = order.shipping_address;
  doc.fontSize(20).text('Invoice', { align: 'right' });
  doc.fontSize(10).text(`Order: ${order.order_no}`, { align: 'right' }).text(`Date: ${new Date(order.created_at).toDateString()}`, { align: 'right' });
  doc.moveDown().fontSize(12).text('Bill to:', { underline: true });
  doc.fontSize(10).text(`${a.full_name}\n${a.line1}\n${a.city}, ${a.state} - ${a.pincode}\nPhone: ${a.phone}`);
  doc.moveDown();
  items.forEach((i) => doc.text(`${i.name}${i.size ? ` (${i.size})` : ''}  x${i.qty}   Rs. ${i.price * i.qty}`));
  doc.moveDown().text(`Subtotal: Rs. ${order.subtotal}`).text(`Discount: Rs. ${order.discount}`).text(`Shipping: Rs. ${order.shipping}`);
  doc.fontSize(12).text(`Total: Rs. ${order.total}`, { underline: true });
  doc.end();
});
