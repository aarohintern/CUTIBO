const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) =>
  res.json((await query(`SELECT id, name, email, role, is_active, last_seen, created_at FROM users WHERE role IN ('staff','admin') ORDER BY created_at DESC`)).rows));

exports.create = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required');
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1, LOWER($2), $3, 'staff') RETURNING id, name, email, role`, [name, email, hash]);
  res.status(201).json(rows[0]);
});

exports.setActive = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `UPDATE users SET is_active = $2 WHERE id = $1 AND role = 'staff' RETURNING id, name, email, role, is_active`, [req.params.id, !!req.body.is_active]);
  if (!rows[0]) throw new AppError('Staff account not found', 404);
  res.json(rows[0]);
});

exports.remove = asyncHandler(async (req, res) => {
  await query(`DELETE FROM users WHERE id = $1 AND role = 'staff'`, [req.params.id]);
  res.json({ message: 'Deleted' });
});
