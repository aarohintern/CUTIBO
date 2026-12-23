exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  // PostgreSQL error codes
  if (err.code === '23505') { status = 409; message = 'Already exists (duplicate value)'; }
  if (err.code === '23503') { status = 400; message = 'Related record does not exist or is still in use'; }
  if (err.code === '23514' || err.code === '23502') { status = 400; message = 'Invalid or missing value'; }
  if (err.code === '22P02') { status = 400; message = 'Invalid id or value format'; }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
