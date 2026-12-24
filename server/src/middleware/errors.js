export const notFound = (req, res) => res.status(404).json({ success: false, error: 'Route not found' });

// Express 5 forwards errors from async handlers here
export function errorHandler(err, req, res, next) {
  const send = (status, error) => res.status(status).json({ success: false, error });
  if (err.name === 'ValidationError' || err.name === 'CastError') return send(400, err.message);
  if (err.code === 11000) return send(409, 'Email already registered');
  if (err.status < 500) return send(err.status, err.message);
  console.error(err);
  send(500, 'Something went wrong');
}
