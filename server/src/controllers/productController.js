const { query } = require('../config/db');
const { insert, update } = require('../utils/sql');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const FIELDS = ['name', 'slug', 'description', 'price', 'mrp', 'category_id', 'images', 'sizes', 'age_group', 'stock', 'is_trending', 'is_active'];
const SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
                FROM products p JOIN categories c ON c.id = p.category_id`;

// GET /api/products?q=&category=<slug>&minPrice=&maxPrice=&sort=&page=&limit=&age_group=&trending=true
exports.list = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, sort, age_group, trending } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);

  const where = ['p.is_active = TRUE'];
  const params = [];
  const ph = (value) => { params.push(value); return `$${params.length}`; }; // adds a value, returns its $n

  if (q) { const p = ph(`%${q}%`); where.push(`(p.name ILIKE ${p} OR p.description ILIKE ${p})`); }
  if (category) where.push(`c.slug = ${ph(category)}`);
  if (age_group) where.push(`p.age_group = ${ph(age_group)}`);
  if (minPrice) where.push(`p.price >= ${ph(Number(minPrice))}`);
  if (maxPrice) where.push(`p.price <= ${ph(Number(maxPrice))}`);
  if (trending === 'true') where.push('p.is_trending = TRUE');

  const orderBy = { newest: 'p.created_at DESC', 'price-asc': 'p.price ASC', 'price-desc': 'p.price DESC', popular: 'p.sold_count DESC' }[sort] || 'p.created_at DESC';
  const whereSql = where.join(' AND ');

  const [items, count] = await Promise.all([
    query(`${SELECT} WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${(page - 1) * limit}`, params),
    query(`SELECT COUNT(*)::int AS total FROM products p JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`, params),
  ]);
  const total = count.rows[0].total;
  res.json({ items: items.rows, total, page, pages: Math.ceil(total / limit) });
});

exports.getBySlug = asyncHandler(async (req, res) => {
  const { rows } = await query(`${SELECT} WHERE p.slug = $1 AND p.is_active = TRUE`, [req.params.slug]);
  if (!rows[0]) throw new AppError('Product not found', 404);
  res.json(rows[0]);
});

// Admin list includes inactive products
exports.adminList = asyncHandler(async (req, res) => res.json({ items: (await query(`${SELECT} ORDER BY p.created_at DESC`)).rows }));

exports.create = asyncHandler(async (req, res) => {
  if (!req.body.name) throw new AppError('Name is required');
  res.status(201).json(await insert({ query }, 'products', { ...req.body, slug: slugify(req.body.name) }, FIELDS));
});

exports.update = asyncHandler(async (req, res) => {
  res.json(await update({ query }, 'products', req.params.id, req.body, FIELDS.filter((f) => f !== 'slug')));
});

exports.remove = asyncHandler(async (req, res) => {
  // products already used in orders can't be deleted (foreign key), so hide them instead
  try {
    await query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    if (err.code !== '23503') throw err;
    await query('UPDATE products SET is_active = FALSE WHERE id = $1', [req.params.id]);
    res.json({ message: 'Product has past orders, so it was hidden instead of deleted' });
  }
});

// GET /api/products/admin/trending -> best sellers, for the admin "Trending items" page
exports.trending = asyncHandler(async (req, res) =>
  res.json((await query('SELECT id, name, sold_count, is_trending, images FROM products WHERE is_active = TRUE ORDER BY sold_count DESC LIMIT 10')).rows));
