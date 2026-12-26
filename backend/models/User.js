import { Schema, model } from 'mongoose';
export default model('User', new Schema({
  fullName: { type: String, required: true, maxlength: 60 },
  username: { type: String, required: true, unique: true, lowercase: true, match: [/^[a-z0-9_]{3,20}$/, 'Username: 3-20 letters, numbers or _'] },
  email: { type: String, required: true, unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true, select: false },
  profileImage: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 160 },
}, { timestamps: true }));
