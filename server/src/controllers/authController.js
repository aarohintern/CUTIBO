const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const { query } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const sign = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const send = (res, user, status = 200) =>
  res.status(status).json({ token: sign(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required');
  if (password.length < 6) throw new AppError('Password must be at least 6 characters');
  const hash = await bcrypt.hash(password, 10);
  // role is never read from the request: public signups are always customers
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, phone) VALUES ($1, LOWER($2), $3, $4) RETURNING id, name, email, role`,
    [name, email, hash, phone || null]
  );
  send(res, rows[0], 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required');
  const { rows } = await query('SELECT * FROM users WHERE email = LOWER($1)', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw new AppError('Wrong email or password', 401);
  if (!user.is_active) throw new AppError('Account disabled', 403);
  if (user.role !== 'customer') await query('UPDATE users SET last_seen = NOW() WHERE id = $1', [user.id]);
  send(res, user);
});

// POST /api/auth/google { credential } : the ID token that Google's button gives the browser.
// We verify it with Google, then find or create the customer account for that email.
const googleClient = new OAuth2Client();
exports.google = asyncHandler(async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) throw new AppError('Google sign-in is not configured', 501);
  const { credential } = req.body;
  if (!credential) throw new AppError('Missing Google credential');
  let p;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    p = ticket.getPayload();
  } catch { throw new AppError('Google sign-in failed', 401); }
  if (!p.email || !p.email_verified) throw new AppError('Your Google email is not verified', 401);

  let user = (await query('SELECT * FROM users WHERE email = LOWER($1)', [p.email])).rows[0];
  if (!user) {
    // new customer: the password column is required, so store a random hash nobody knows
    const hash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    user = (await query(
      `INSERT INTO users (name, email, password_hash, google_id) VALUES ($1, LOWER($2), $3, $4) RETURNING *`,
      [p.name || p.email.split('@')[0], p.email, hash, p.sub])).rows[0];
  } else {
    if (!user.is_active) throw new AppError('Account disabled', 403);
    if (!user.google_id) await query('UPDATE users SET google_id = $2 WHERE id = $1', [user.id, p.sub]);
  }
  if (user.role !== 'customer') await query('UPDATE users SET last_seen = NOW() WHERE id = $1', [user.id]);
  send(res, user);
});

exports.me = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT id, name, email, phone, role FROM users WHERE id = $1', [req.user.id]);
  res.json({ user: rows[0] || req.user });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const phone = req.body.phone != null ? String(req.body.phone).trim() || null : null;
  if (name.length < 2) throw new AppError('Name must be at least 2 characters');
  const { rows } = await query(
    'UPDATE users SET name = $2, phone = $3 WHERE id = $1 RETURNING id, name, email, phone, role',
    [req.user.id, name, phone]
  );
  res.json({ user: rows[0] });
});