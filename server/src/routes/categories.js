const r = require('express').Router();
const c = require('../controllers/categoryController');
const { protect, restrictTo } = require('../middleware/auth');
r.get('/', c.list);
r.post('/', protect, restrictTo('admin', 'staff'), c.create);
r.put('/:id', protect, restrictTo('admin', 'staff'), c.update);
r.delete('/:id', protect, restrictTo('admin'), c.remove);
module.exports = r;
