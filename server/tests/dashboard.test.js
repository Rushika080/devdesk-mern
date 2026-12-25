import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret-only-for-automated-tests';
const uri = process.env.MONGO_URI_TEST;
if (!uri || !new URL(uri).pathname.endsWith('_test')) {
  throw new Error('Set MONGO_URI_TEST to a database whose name ends in _test');
}
before(async () => {
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
});
after(() => mongoose.disconnect());

test('dashboard counts only my data and requires login', async () => {
  assert.equal((await request(app).get('/api/dashboard/stats')).status, 401);
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({ name: 'D', email: 'd@example.com', password: 'password123' });
  const project = await agent.post('/api/projects').send({ name: 'P' });
  await agent.post('/api/tasks').send({ project: project.body.data._id, title: 'T' });
  const { data } = (await agent.get('/api/dashboard/stats')).body;
  assert.equal(data.projects, 1);
  assert.equal(data.byStatus.find((s) => s.name === 'Todo').value, 1);
  assert.equal(data.activity.length, 2);
});
