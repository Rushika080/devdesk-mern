import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';

process.env.JWT_SECRET = 'test-secret-only-for-automated-tests';
const uri = process.env.MONGO_URI_TEST;
if (!uri || !new URL(uri).pathname.endsWith('_test')) {
  throw new Error('Set MONGO_URI_TEST to a database whose name ends in _test');
}

const account = { name: 'Asha', email: 'asha@example.com', password: 'password123' };
const agent = request.agent(app); // keeps cookies between requests

before(async () => {
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await User.init(); // build the unique email index
});
after(() => mongoose.disconnect());

test('register stores a hash and sets an HTTP-only cookie', async () => {
  const res = await agent.post('/api/auth/register').send(account);
  assert.equal(res.status, 201);
  assert.match(res.headers['set-cookie'][0], /HttpOnly/);
  assert.equal(res.body.data.passwordHash, undefined);
  const saved = await User.findOne({ email: account.email }).select('+passwordHash');
  assert.notEqual(saved.passwordHash, account.password);
});

test('the bcrypt byte limit applies only when setting a password', async () => {
  const longUtf8Password = 'é'.repeat(37);
  assert.equal(Buffer.byteLength(longUtf8Password, 'utf8'), 74);

  const registration = await request(app).post('/api/auth/register').send({
    name: 'Unicode',
    email: 'unicode@example.com',
    password: longUtf8Password,
  });
  assert.equal(registration.status, 400);

  const login = await request(app).post('/api/auth/login').send({
    email: account.email,
    password: longUtf8Password,
  });
  assert.equal(login.status, 401);
  assert.equal(login.body.error, 'Invalid email or password');

  const currentPassword = await agent.patch('/api/users/me/password').send({
    currentPassword: longUtf8Password,
    newPassword: 'newpassword123',
  });
  assert.equal(currentPassword.status, 401);
  assert.equal(currentPassword.body.error, 'Current password is incorrect');

  const newPassword = await agent.patch('/api/users/me/password').send({
    currentPassword: account.password,
    newPassword: longUtf8Password,
  });
  assert.equal(newPassword.status, 400);
});

test('duplicate email returns 409', async () => {
  const res = await request(app).post('/api/auth/register').send(account);
  assert.equal(res.status, 409);
});

test('invalid input returns 400', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'bad', password: '1' });
  assert.equal(res.status, 400);
});

test('wrong password returns 401', async () => {
  const res = await request(app).post('/api/auth/login').send({ ...account, password: 'wrongpass1' });
  assert.equal(res.status, 401);
});

test('login, read profile, log out', async () => {
  assert.equal((await agent.post('/api/auth/login').send(account)).status, 200);
  assert.equal((await agent.get('/api/users/me')).body.data.email, account.email);
  await agent.post('/api/auth/logout');
  assert.equal((await agent.get('/api/users/me')).status, 401);
});

test('update name and change password with the current password', async () => {
  await agent.post('/api/auth/login').send(account);

  const nameRes = await agent.patch('/api/users/me').send({ name: '  Asha Rao  ' });
  assert.equal(nameRes.status, 200);
  assert.equal(nameRes.body.data.name, 'Asha Rao');
  assert.equal(nameRes.body.data.passwordHash, undefined);
  assert.equal((await agent.patch('/api/users/me').send({ name: '   ' })).status, 400);

  const wrongPassword = await agent.patch('/api/users/me/password').send({
    currentPassword: 'wrongpass1', newPassword: 'newpassword123',
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal((await agent.patch('/api/users/me/password').send({
    currentPassword: account.password, newPassword: 'short',
  })).status, 400);

  const passwordRes = await agent.patch('/api/users/me/password').send({
    currentPassword: account.password, newPassword: 'newpassword123',
  });
  assert.equal(passwordRes.status, 200);
  assert.equal(passwordRes.body.data.name, 'Asha Rao');
  assert.equal(passwordRes.body.data.passwordHash, undefined);
  assert.equal((await request(app).post('/api/auth/login').send(account)).status, 401);
  assert.equal((await request(app).post('/api/auth/login').send({
    email: account.email, password: 'newpassword123',
  })).status, 200);
});

test('profile updates require authentication', async () => {
  assert.equal((await request(app).patch('/api/users/me').send({ name: 'Asha' })).status, 401);
  assert.equal((await request(app).patch('/api/users/me/password').send({
    currentPassword: account.password, newPassword: 'newpassword123',
  })).status, 401);
});

test('a forged token is rejected', async () => {
  const res = await request(app).get('/api/users/me').set('Cookie', 'token=forged');
  assert.equal(res.status, 401);
});
