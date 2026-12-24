import jwt from 'jsonwebtoken';
import { COOKIE_NAME } from '../config/cookie.js';

export function requireAuth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies[COOKIE_NAME], process.env.JWT_SECRET).sub;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Please log in' });
  }
}
