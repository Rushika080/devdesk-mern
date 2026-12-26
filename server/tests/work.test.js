import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Task from '../src/models/Task.js';

process.env.JWT_SECRET = 'test-secret-only-for-automated-tests';
const uri = process.env.MONGO_URI_TEST;
if (!uri || !new URL(uri).pathname.endsWith('_test')) {
  throw new Error('Set MONGO_URI_TEST to a database whose name ends in _test');
}

const owner = request.agent(app);
const other = request.agent(app);
let projectId;
let taskId;

before(async () => {
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  for (const [agent, email] of [[owner, 'a@example.com'], [other, 'b@example.com']]) {
    await agent.post('/api/auth/register').send({ name: 'Test', email, password: 'password123' });
  }
});
after(() => mongoose.disconnect());

test('create and edit a project and task', async () => {
  const project = await owner.post('/api/projects').send({ name: 'DevDesk' });
  assert.equal(project.status, 201);
  projectId = project.body.data._id;
  const task = await owner.post('/api/tasks').send({ project: projectId, title: 'Fix login', priority: 'Low' });
  assert.equal(task.status, 201);
  taskId = task.body.data._id;
  const edited = await owner.patch(`/api/tasks/${taskId}`).send({ status: 'Done' });
  assert.equal(edited.body.data.priority, 'Low'); // untouched fields are kept
  const renamed = await owner.patch(`/api/projects/${projectId}`).send({ name: 'DevDesk v1' });
  assert.equal(renamed.body.data.name, 'DevDesk v1');
  assert.equal((await owner.get(`/api/projects/${projectId}`)).body.data.progress, 100);
});

test('invalid input returns 400', async () => {
  assert.equal((await owner.post('/api/projects').send({ name: ' ' })).status, 400);
  assert.equal((await owner.patch(`/api/tasks/${taskId}`).send({ priority: 'Urgent' })).status, 400);
  assert.equal((await owner.get('/api/tasks?status=Nope')).status, 400);
  assert.equal((await owner.get('/api/projects/123')).status, 400);
});

test("a user cannot move their task into another user's project", async () => {
  const foreignProject = await other.post('/api/projects').send({ name: 'Other project' });
  assert.equal(foreignProject.status, 201);

  const res = await owner.patch(`/api/tasks/${taskId}`).send({ project: foreignProject.body.data._id });
  assert.equal(res.status, 404);
  assert.equal((await owner.get(`/api/tasks/${taskId}`)).body.data.project, projectId);
});

test('search, filter and priority sort', async () => {
  await owner.post('/api/tasks').send({ project: projectId, title: 'Deploy (prod)', priority: 'Critical' });
  const sorted = await owner.get('/api/tasks?sort=priority');
  assert.deepEqual(sorted.body.data.map((t) => t.priority), ['Critical', 'Low']);
  assert.equal((await owner.get('/api/tasks?search=(prod)')).body.data.length, 1);
  assert.equal((await owner.get('/api/tasks?status=Done')).body.data.length, 1);
});

test('another user cannot read, change, delete or add to my data', async () => {
  const attempts = [
    other.get(`/api/projects/${projectId}`),
    other.patch(`/api/projects/${projectId}`).send({ name: 'Taken' }),
    other.delete(`/api/projects/${projectId}`),
    other.get(`/api/tasks/${taskId}`),
    other.patch(`/api/tasks/${taskId}`).send({ title: 'Taken' }),
    other.delete(`/api/tasks/${taskId}`),
    other.post('/api/tasks').send({ project: projectId, title: 'Intruder' }),
  ];
  for (const res of await Promise.all(attempts)) assert.equal(res.status, 404);
  assert.equal((await other.get('/api/tasks')).body.data.length, 0);
  assert.equal((await request(app).get('/api/projects')).status, 401);
});

test('deleting a task, then a project, removes the data', async () => {
  assert.equal((await owner.delete(`/api/tasks/${taskId}`)).status, 200);
  assert.equal((await owner.delete(`/api/projects/${projectId}`)).status, 200);
  assert.equal(await Task.countDocuments({ project: projectId }), 0);
});
