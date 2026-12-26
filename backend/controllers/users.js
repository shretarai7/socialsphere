import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { fail, str } from '../utils/http.js';
import { toCloud } from '../utils/upload.js';

const session = (u) => {
  const { password, ...user } = u.toObject();
  return { user, token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }) };
};
export const register = async (req, res) => {
  const b = req.body ?? {};
  const password = b.password;
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) throw fail(400, 'Password must be 8-72 characters');
  const user = await User.create({
    fullName: str(b.fullName, 60, 'Full name', true), username: str(b.username, 20, 'Username', true),
    email: str(b.email, 100, 'Email', true), password: await bcrypt.hash(password, 12),
  });
  res.status(201).json(session(user));
};
export const login = async (req, res) => {
  const email = str(req.body?.email, 100, 'Email', true).toLowerCase();
  const password = str(req.body?.password, 200, 'Password') && req.body.password;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !password || !(await bcrypt.compare(password, user.password))) throw fail(401, 'Incorrect email or password');
  res.json(session(user));
};
export const me = (req, res) => res.json(req.user);
export const profile = async (req, res) => {
  const user = await User.findById(req.params.id).select('-email');
  if (!user) throw fail(404, 'User not found');
  res.json({ user, totalPosts: await Post.countDocuments({ user: user._id }) });
};
export const updateProfile = async (req, res) => {
  const b = req.body ?? {};
  req.user.fullName = str(b.fullName, 60, 'Full name', true);
  req.user.bio = str(b.bio, 160, 'Bio');
  if (req.file) req.user.profileImage = await toCloud(req.file);
  res.json(await req.user.save());
};
const rx = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const card = 'fullName username profileImage bio';
export const search = async (req, res) => {
  const q = str(req.query.q, 50, 'Search', true);
  res.json(await User.find({ $or: [{ username: rx(q) }, { fullName: rx(q) }] }).select(card).limit(20));
};
export const suggested = async (req, res) =>
  res.json(await User.find({ _id: { $ne: req.user._id } }).select(card).sort({ createdAt: -1 }).limit(5));
