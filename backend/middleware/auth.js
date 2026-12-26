import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { fail } from '../utils/http.js';
export default async (req, res, next) => {
  let id;
  try { ({ id } = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET)); }
  catch { throw fail(401, 'Please log in again'); }
  req.user = await User.findById(id);
  if (!req.user) throw fail(401, 'Account not found');
  next();
};
