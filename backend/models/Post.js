import { Schema, model } from 'mongoose';
const ref = { type: Schema.Types.ObjectId, ref: 'User', required: true };
const schema = new Schema({
  user: ref,
  username: { type: String, required: true },
  text: { type: String, default: '', maxlength: 2000 },
  image: { type: String, default: '' },
  likes: [{ _id: false, user: ref, username: String }],
  comments: [{ user: ref, username: String, text: { type: String, required: true, maxlength: 500 }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });
schema.index({ createdAt: -1 });
schema.index({ user: 1, createdAt: -1 });
export default model('Post', schema);
