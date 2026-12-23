const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/dashboard
exports.dashboard = asyncHandler(async (req, res) => {
  const [totals, today, daily, byStatus, lowStock, customers, topProducts] = await Promise.all([
    query(`SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*)::int AS orders FROM orders WHERE status <> 'cancelled'`),
    query(`SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*)::int AS orders FROM orders
           WHERE status <> 'cancelled' AND created_at >= date_trunc('day', NOW())`),
    query(`SELECT to_char(created_at, 'YYYY-MM-DD') AS day, SUM(total) AS revenue, COUNT(*)::int AS orders
           FROM orders WHERE status <> 'cancelled' AND created_at >= NOW() - INTERVAL '7 days'
           GROUP BY day ORDER BY day`),
    query(`SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status`),
    query(`SELECT id, name, stock FROM products WHERE is_active = TRUE AND stock <= 5 ORDER BY stock LIMIT 10`),
    query(`SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'`),
    query(`SELECT id, name, sold_count, price FROM products ORDER BY sold_count DESC LIMIT 5`),
  ]);
  res.json({
    total_revenue: totals.rows[0].revenue,
    total_orders: totals.rows[0].orders,
    today: today.rows[0],
    customers: customers.rows[0].count,
    last_7_days: daily.rows,
    orders_by_status: byStatus.rows,
    low_stock: lowStock.rows,
    top_products: topProducts.rows,
  });
});

// POST /api/admin/heartbeat  (the dashboard calls this every ~30s)
exports.heartbeat = asyncHandler(async (req, res) => {
  await query('UPDATE users SET last_seen = NOW() WHERE id = $1', [req.user.id]);
  res.json({ ok: true });
});

// GET /api/admin/live -> staff/admins seen in the last minute
exports.liveAdmins = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT id, name, email, role, last_seen FROM users
     WHERE role IN ('admin','staff') AND last_seen >= NOW() - INTERVAL '60 seconds' ORDER BY name`);
  res.json(rows);
});

exports.customers = asyncHandler(async (req, res) =>
  res.json((await query(`SELECT id, name, email, phone, is_active, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC`)).rows));
