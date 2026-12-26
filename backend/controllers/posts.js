import { isValidObjectId } from 'mongoose';
import Post from '../models/Post.js';
import { fail, str } from '../utils/http.js';
import { toCloud } from '../utils/upload.js';

const populated = (q) => q.populate('user comments.user', 'fullName username profileImage');
const send = async (res, id, status = 200) => res.status(status).json(await populated(Post.findById(id)));
const find = async (id) => {
  const post = isValidObjectId(id) && await Post.findById(id);
  if (!post) throw fail(404, 'Post not found');
  return post;
};
const own = (a, b) => String(a) === String(b);

export const list = async (req, res) => {
  const limit = 8, { user, before } = req.query;
  const q = str(req.query.q, 100, 'Search');
  const by = { liked: '$likes', commented: '$comments' }[req.query.sort];
  if (by) {
    const skip = Math.max(parseInt(req.query.skip) || 0, 0);
    const found = await Post.aggregate([{ $addFields: { score: { $size: by } } }, { $sort: { score: -1, _id: -1 } }, { $skip: skip }, { $limit: limit + 1 }, { $project: { score: 0 } }]);
    await Post.populate(found, { path: 'user comments.user', select: 'fullName username profileImage' });
    return res.json({ posts: found.slice(0, limit), hasMore: found.length > limit });
  }
  const filter = {};
  if (isValidObjectId(user)) filter.user = user;
  if (isValidObjectId(before)) filter._id = { $lt: before };
  if (q) filter.text = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const posts = await populated(Post.find(filter).sort({ _id: -1 }).limit(limit + 1));
  res.json({ posts: posts.slice(0, limit), hasMore: posts.length > limit });
};
export const one = async (req, res) => send(res, (await find(req.params.id))._id);
export const create = async (req, res) => {
  const text = str(req.body?.text, 2000, 'Post');
  if (!text && !req.file) throw fail(400, 'Write something or add an image');
  const image = req.file ? await toCloud(req.file) : '';
  const post = await Post.create({ user: req.user._id, username: req.user.username, text, image });
  await send(res, post._id, 201);
};
export const update = async (req, res) => {
  const post = await find(req.params.id);
  if (!own(post.user, req.user._id)) throw fail(403, 'You can only edit your posts');
  post.text = str(req.body?.text, 2000, 'Post');
  if (!post.text && !post.image) throw fail(400, 'A post cannot be empty');
  await post.save();
  await send(res, post._id);
};
export const remove = async (req, res) => {
  const post = await find(req.params.id);
  if (!own(post.user, req.user._id)) throw fail(403, 'You can only delete your posts');
  await post.deleteOne();
  res.status(204).end();
};
export const like = async (req, res) => {
  const { _id } = await find(req.params.id), { _id: user, username } = req.user;
  const added = await Post.updateOne({ _id, 'likes.user': { $ne: user } }, { $push: { likes: { user, username } } });
  if (!added.modifiedCount) await Post.updateOne({ _id }, { $pull: { likes: { user } } });
  await send(res, _id);
};
export const comment = async (req, res) => {
  const text = str(req.body?.text, 500, 'Comment', true);
  const { _id } = await find(req.params.id);
  await Post.updateOne({ _id }, { $push: { comments: { user: req.user._id, username: req.user.username, text } } });
  await send(res, _id, 201);
};
export const uncomment = async (req, res) => {
  const post = await find(req.params.id);
  const c = post.comments.id(req.params.commentId);
  if (!c) throw fail(404, 'Comment not found');
  if (!own(c.user, req.user._id) && !own(post.user, req.user._id)) throw fail(403, 'Not allowed');
  await Post.updateOne({ _id: post._id }, { $pull: { comments: { _id: c._id } } });
  await send(res, post._id);
};
export const trending = async (req, res) => {
  const recent = await Post.find({ text: /#/ }).sort({ _id: -1 }).limit(200).select('text');
  const count = {};
  for (const { text } of recent)
    for (const tag of new Set(text.toLowerCase().match(/#[\p{L}\p{N}_]+/gu))) count[tag] = (count[tag] || 0) + 1;
  res.json(Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag, posts]) => ({ tag, posts })));
};
