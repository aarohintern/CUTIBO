const r = require('express').Router();
const c = require('../controllers/contentController');
const { protect, restrictTo } = require('../middleware/auth');
// public:  GET /api/content/banners | offers | gallery | assets
r.get('/:type', c.publicList);
// admin:   everything below
r.get('/:type/admin', protect, restrictTo('admin', 'staff'), c.adminList);
r.post('/:type', protect, restrictTo('admin', 'staff'), c.create);
r.put('/:type/:id', protect, restrictTo('admin', 'staff'), c.update);
r.delete('/:type/:id', protect, restrictTo('admin', 'staff'), c.remove);
module.exports = r;
