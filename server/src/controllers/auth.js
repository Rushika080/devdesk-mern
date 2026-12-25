import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { COOKIE_NAME, ONE_DAY_MS, cookieOptions } from '../config/cookie.js';

const toPublic = ({ id, name, email }) => ({ id, name, email });

function startSession(res, user, status) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: ONE_DAY_MS });
  res.status(status).json({ success: true, data: toPublic(user) });
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  startSession(res, user, 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ success: false, error: 'Invalid email or password' });
  }
  startSession(res, user, 200);
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  res.json({ success: true, data: null });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ success: false, error: 'Please log in' });
  res.json({ success: true, data: toPublic(user) });
}

export async function updateName(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ success: false, error: 'Please log in' });
  user.name = req.body.name;
  await user.save();
  res.json({ success: true, data: toPublic(user) });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.userId).select('+passwordHash');
  if (!user) return res.status(401).json({ success: false, error: 'Please log in' });
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    return res.status(401).json({ success: false, error: 'Current password is incorrect' });
  }
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await user.save();
  res.json({ success: true, data: toPublic(user) });
}
