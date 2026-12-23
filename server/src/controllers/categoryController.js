const { query } = require('../config/db');
const { insert, update } = require('../utils/sql');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const slugify = require('../utils/slugify');

exports.list = asyncHandler(async (req, res) => res.json((await query('SELECT * FROM categories ORDER BY name')).rows));

exports.create = asyncHandler(async (req, res) => {
  if (!req.body.name) throw new AppError('Name is required');
  res.status(201).json(await insert({ query }, 'categories', { ...req.body, slug: slugify(req.body.name) }, ['name', 'slug', 'image']));
});

exports.update = asyncHandler(async (req, res) => res.json(await update({ query }, 'categories', req.params.id, req.body, ['name', 'image'])));

exports.remove = asyncHandler(async (req, res) => {
  await query('DELETE FROM categories WHERE id = $1', [req.params.id]); // fails with 400 if products still use it
  res.json({ message: 'Deleted' });
});
