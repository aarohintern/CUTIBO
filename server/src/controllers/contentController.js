// One generic CRUD controller for banners, offers, gallery and visual assets
const { query } = require('../config/db');
const { insert, update } = require('../utils/sql');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const TYPES = {
  banners: { table: 'banners', fields: ['title', 'image', 'link', 'position', 'sort_order', 'is_active'], sorted: true, active: true },
  offers: { table: 'offers', fields: ['title', 'description', 'badge', 'starts_at', 'ends_at', 'is_active'], active: true },
  gallery: { table: 'gallery_images', fields: ['image', 'caption', 'sort_order', 'is_active'], sorted: true, active: true },
  assets: { table: 'visual_assets', fields: ['key', 'label', 'url'] },
};
const cfg = (req) => {
  const t = TYPES[req.params.type];
  if (!t) throw new AppError('Unknown content type', 404);
  return t;
};
const order = (t) => (t.sorted ? 'ORDER BY sort_order, id DESC' : 'ORDER BY id DESC');

exports.publicList = asyncHandler(async (req, res) => {
  const t = cfg(req);
  res.json((await query(`SELECT * FROM ${t.table} ${t.active ? 'WHERE is_active = TRUE' : ''} ${order(t)}`)).rows);
});
exports.adminList = asyncHandler(async (req, res) => {
  const t = cfg(req);
  res.json((await query(`SELECT * FROM ${t.table} ${order(t)}`)).rows);
});
exports.create = asyncHandler(async (req, res) => {
  const t = cfg(req);
  res.status(201).json(await insert({ query }, t.table, req.body, t.fields));
});
exports.update = asyncHandler(async (req, res) => {
  const t = cfg(req);
  res.json(await update({ query }, t.table, req.params.id, req.body, t.fields));
});
exports.remove = asyncHandler(async (req, res) => {
  const t = cfg(req);
  await query(`DELETE FROM ${t.table} WHERE id = $1`, [req.params.id]);
  res.json({ message: 'Deleted' });
});
