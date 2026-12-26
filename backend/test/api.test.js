import { test, before, after, mock } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { v2 as cloudinary } from 'cloudinary';

process.env.JWT_SECRET = 'test-only-secret';
let db, api, User, a, b, postId;
const as = (who, method, url) => request(api)[method](url).set('Authorization', `Bearer ${who.token}`);
const png = Buffer.from('89504e470d0a1a0a', 'hex');
const file = { filename: 'a.png', contentType: 'image/png' };

before(async () => {
  // Always a throwaway in-memory database: MONGO_URI is never read
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  api = (await import('../app.js')).default;
  User = (await import('../models/User.js')).default;
  await User.init();
  mock.method(cloudinary.uploader, 'upload_stream', (o, cb) => ({ end: () => cb(null, { secure_url: 'https://img.test/a.png' }) }));
});
after(async () => { await mongoose.disconnect(); await db.stop(); });

const signup = (username) => request(api).post('/api/auth/register')
  .send({ fullName: `Test ${username}`, username, email: `${username}@test.dev`, password: 'Passw0rd!' });

test('registration hashes passwords and rejects duplicates', async () => {
  const res = await signup('asha');
  assert.equal(res.status, 201);
  assert.equal(res.body.user.password, undefined);
  a = res.body; b = (await signup('ravi')).body;
  assert.notEqual((await User.findById(a.user._id).select('+password')).password, 'Passw0rd!');
  assert.equal((await signup('asha')).status, 409);
});
test('login and protected routes', async () => {
  const login = (password) => request(api).post('/api/auth/login').send({ email: 'asha@test.dev', password });
  assert.equal((await login('Passw0rd!')).status, 200);
  assert.equal((await login('wrong-password')).status, 401);
  assert.equal((await request(api).get('/api/posts')).status, 401);
  assert.equal((await as({ token: 'bad' }, 'get', '/api/auth/me')).status, 401);
  assert.equal((await as(a, 'get', '/api/auth/me')).body.username, 'asha');
});
test('text, image, combined and empty posts', async () => {
  const text = await as(a, 'post', '/api/posts').send({ text: 'Hello (world)' });
  assert.equal(text.status, 201); postId = text.body._id;
  const image = await as(a, 'post', '/api/posts').attach('image', png, file);
  assert.equal(image.status, 201); assert.equal(image.body.image, 'https://img.test/a.png');
  const both = await as(a, 'post', '/api/posts').field('text', 'both').attach('image', png, file);
  assert.equal(both.status, 201); assert.equal(both.body.text, 'both');
  assert.equal((await as(a, 'post', '/api/posts').send({ text: '   ' })).status, 400);
  assert.equal((await as(a, 'post', '/api/posts').attach('image', png, { filename: 'a.txt', contentType: 'text/plain' })).status, 400);
});
test('like, unlike and no duplicates', async () => {
  const like = () => as(b, 'post', `/api/posts/${postId}/like`);
  assert.deepEqual((await like()).body.likes.map((l) => l.username), ['ravi']);
  assert.equal((await like()).body.likes.length, 0);
  await Promise.all([like(), like(), like()]);
  assert.ok((await as(b, 'get', `/api/posts/${postId}`)).body.likes.length <= 1);
});
test('comments and permissions', async () => {
  const add = (who, text) => as(who, 'post', `/api/posts/${postId}/comments`).send({ text });
  assert.equal((await add(b, '')).status, 400);
  const mine = (await add(a, 'from owner')).body.comments.at(-1);
  const theirs = (await add(b, 'from ravi')).body.comments.at(-1);
  assert.equal(theirs.username, 'ravi');
  const del = (who, c) => as(who, 'delete', `/api/posts/${postId}/comments/${c._id}`);
  assert.equal((await del(b, mine)).status, 403);
  assert.equal((await del(b, theirs)).status, 200);
  const again = (await add(b, 'moderate me')).body.comments.at(-1);
  assert.equal((await del(a, again)).status, 200);
});
test('search and suggestions', async () => {
  assert.equal((await as(a, 'get', '/api/users/search?q=rav')).body[0].username, 'ravi');
  assert.equal((await as(a, 'get', '/api/users/search?q=Test%20ash')).body[0].username, 'asha');
  assert.equal((await as(a, 'get', '/api/users/search?q=.*')).body.length, 0);
  assert.equal((await as(a, 'get', '/api/posts?q=(world)')).body.posts.length, 1);
  const s = (await as(a, 'get', '/api/users/suggested')).body;
  assert.deepEqual(s.map((u) => u.username), ['ravi']);
  assert.equal(s[0].email, undefined);
});
test('trending hashtags', async () => {
  await as(a, 'post', '/api/posts').send({ text: '#React #react #node' });
  await as(b, 'post', '/api/posts').send({ text: 'more #react' });
  const res = await as(a, 'get', '/api/posts/trending');
  assert.deepEqual(res.body[0], { tag: '#react', posts: 2 });
  await mongoose.connection.db.collection('posts').deleteMany({ text: /#/ });
});
test('profile editing', async () => {
  const res = await as(a, 'put', '/api/users/profile').field('fullName', 'Asha K').field('bio', 'Hi').attach('image', png, file);
  assert.equal(res.body.bio, 'Hi'); assert.equal(res.body.profileImage, 'https://img.test/a.png');
  assert.equal((await as(a, 'put', '/api/users/profile').send({ fullName: '' })).status, 400);
});
test('pagination has no repeats', async () => {
  for (let i = 0; i < 8; i++) await as(a, 'post', '/api/posts').send({ text: `post ${i}` });
  const one = (await as(a, 'get', '/api/posts')).body;
  assert.equal(one.posts.length, 8); assert.equal(one.hasMore, true);
  assert.equal(one.posts[0].text, 'post 7');
  const two = (await as(a, 'get', `/api/posts?before=${one.posts.at(-1)._id}`)).body;
  assert.equal(two.posts.length, 3); assert.equal(two.hasMore, false);
});
test('most liked and most commented sorting', async () => {
  const first = (await as(a, 'get', `/api/posts/${postId}`)).body;
  if (!first.likes.length) await as(b, 'post', `/api/posts/${postId}/like`);
  for (const sort of ['liked', 'commented']) {
    const res = await as(a, 'get', `/api/posts?sort=${sort}`);
    assert.equal(res.body.posts[0]._id, postId);
    assert.ok(res.body.posts[0].user.username);
    const next = await as(a, 'get', `/api/posts?sort=${sort}&skip=8`);
    assert.ok(next.body.posts.every((p) => !res.body.posts.some((q) => q._id === p._id)));
  }
});
test('only the owner can delete a post', async () => {
  assert.equal((await as(b, 'delete', `/api/posts/${postId}`)).status, 403);
  assert.equal((await as(a, 'delete', `/api/posts/${postId}`)).status, 204);
  assert.equal((await as(a, 'get', `/api/posts/${postId}`)).status, 404);
});
test('exactly two collections', async () => {
  assert.deepEqual((await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort(), ['posts', 'users']);
});
