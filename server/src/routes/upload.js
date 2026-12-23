// OWNER: Aiswarya. Image upload (e.g. Cloudinary). Stub for now.
const r = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
r.post('/', protect, restrictTo('admin', 'staff'), (req, res) => res.status(501).json({ message: 'Image upload not built yet' }));
module.exports = r;
