const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Verifies the Bearer token and attaches req.user
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) throw new AppError('Please log in', 401);
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw new AppError('Invalid or expired token', 401); }
  const { rows } = await query('SELECT id, name, email, role, is_active FROM users WHERE id = $1', [payload.id]);
  if (!rows[0] || !rows[0].is_active) throw new AppError('Account not available', 401);
  req.user = rows[0];
  next();
});

// Role guard: restrictTo('admin') or restrictTo('admin','staff')
exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(new AppError('Not allowed', 403));
  next();
};
