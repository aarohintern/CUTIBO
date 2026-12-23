const r = require('express').Router();
const c = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');
r.use(protect, restrictTo('admin', 'staff'));
r.get('/dashboard', c.dashboard);
r.post('/heartbeat', c.heartbeat);
r.get('/live', c.liveAdmins);
r.get('/customers', restrictTo('admin'), c.customers);
module.exports = r;
