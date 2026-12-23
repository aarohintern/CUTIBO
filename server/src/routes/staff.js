const r = require('express').Router();
const c = require('../controllers/staffController');
const { protect, restrictTo } = require('../middleware/auth');
r.use(protect, restrictTo('admin')); // only admins manage staff
r.get('/', c.list);
r.post('/', c.create);
r.patch('/:id/active', c.setActive);
r.delete('/:id', c.remove);
module.exports = r;
