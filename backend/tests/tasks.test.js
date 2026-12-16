const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const request = require('supertest');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Task = require('../src/models/Task');

describe('Task API Integration Tests', () => {
  const trustedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  const stamp = Date.now();
  const user1Data = {
    name: 'Task Owner',
    email: `taskflow.tasks.owner.${stamp}@example.com`,
    password: 'Password123',
  };
  const user2Data = {
    name: 'Other User',
    email: `taskflow.tasks.other.${stamp}@example.com`,
    password: 'Password123',
  };

  let ownerAgent;
  let otherAgent;
  let ownerId;
  let otherId;
  let createdTaskId;

  before(async () => {
    await connectDB();

    ownerAgent = request.agent(app);
    otherAgent = request.agent(app);

    const res1 = await ownerAgent
      .post('/api/auth/register')
      .set('Origin', trustedOrigin)
      .send(user1Data);
    assert.equal(res1.status, 201);
    ownerId = res1.body.data.user.id;

    const res2 = await otherAgent
      .post('/api/auth/register')
      .set('Origin', trustedOrigin)
      .send(user2Data);
    assert.equal(res2.status, 201);
    otherId = res2.body.data.user.id;
  });

  after(async () => {
    const userIds = [ownerId, otherId].filter(Boolean);
    if (userIds.length > 0) {
      await Task.deleteMany({ userId: { $in: userIds } });
    }
    await User.deleteMany({
      email: { $in: [user1Data.email.toLowerCase(), user2Data.email.toLowerCase()] },
    });
    await mongoose.connection.close();
  });

  it('1. should create a task for the authenticated user and ignore spoofed userId', async () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await ownerAgent
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({
      title: 'Build TaskFlow API',
      description: 'Implement task CRUD and stats aggregation',
      status: 'in-progress',
      priority: 'high',
      deadline: tomorrow,
      userId: otherId, // Attempted userId spoofing
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.task.title, 'Build TaskFlow API');
    assert.equal(res.body.data.task.status, 'in-progress');
    assert.equal(res.body.data.task.priority, 'high');
    assert.equal(res.body.data.task.userId, ownerId);

    createdTaskId = res.body.data.task._id;
  });

  it('2. should retrieve authenticated user tasks', async () => {
    const res = await ownerAgent.get('/api/tasks');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.tasks.length, 1);
    assert.equal(res.body.data.tasks[0]._id, createdTaskId);
    assert.equal(res.body.data.pagination.total, 1);
  });

  it('3. should retrieve a specific task by ID', async () => {
    const res = await ownerAgent.get(`/api/tasks/${createdTaskId}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.task._id, createdTaskId);
  });

  it('4. should update a task', async () => {
    const res = await ownerAgent
      .put(`/api/tasks/${createdTaskId}`)
      .set('Origin', trustedOrigin)
      .send({
      title: 'Build TaskFlow API v2',
      status: 'completed',
      priority: 'medium',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.task.title, 'Build TaskFlow API v2');
    assert.equal(res.body.data.task.status, 'completed');
    assert.equal(res.body.data.task.priority, 'medium');
  });

  it('5. should reject unauthenticated requests to task endpoints with 401', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 401);

    const statsRes = await request(app).get('/api/tasks/stats');
    assert.equal(statsRes.status, 401);

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({ title: 'No Auth' });
    assert.equal(createRes.status, 401);
  });

  it("6. should reject access to another user's task with 403", async () => {
    const getRes = await otherAgent.get(`/api/tasks/${createdTaskId}`);
    assert.equal(getRes.status, 403);

    const putRes = await otherAgent
      .put(`/api/tasks/${createdTaskId}`)
      .set('Origin', trustedOrigin)
      .send({ title: 'Hacked' });
    assert.equal(putRes.status, 403);

    const delRes = await otherAgent
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Origin', trustedOrigin);
    assert.equal(delRes.status, 403);
  });

  it('7. should reject invalid task IDs with 400', async () => {
    const res = await ownerAgent.get('/api/tasks/not-a-valid-object-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('8. should validate invalid status and priority with 400', async () => {
    const badStatus = await ownerAgent
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({
        title: 'Bad Status Task',
        status: 'archived',
      });
    assert.equal(badStatus.status, 400);

    const badPriority = await ownerAgent
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({
        title: 'Bad Priority Task',
        priority: 'urgent',
      });
    assert.equal(badPriority.status, 400);

    const badQuery = await ownerAgent.get('/api/tasks?status=invalid');
    assert.equal(badQuery.status, 400);
  });

  it('9. should support search, filtering, and deadline sorting', async () => {
    const pastDate = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
    const futureDate = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

    await ownerAgent
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({
        title: 'Write unit tests',
        description: 'Cover auth and task endpoints',
        status: 'todo',
        priority: 'high',
        deadline: pastDate, // Overdue
      });

    await ownerAgent
      .post('/api/tasks')
      .set('Origin', trustedOrigin)
      .send({
        title: 'Deploy backend',
        description: 'Configure production environment',
        status: 'in-progress',
        priority: 'low',
        deadline: futureDate,
      });

    const searchRes = await ownerAgent.get('/api/tasks?search=deploy');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.tasks.length, 1);
    assert.equal(searchRes.body.data.tasks[0].title, 'Deploy backend');

    const filterRes = await ownerAgent.get('/api/tasks?status=todo&priority=high');
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.data.tasks.length, 1);
    assert.equal(filterRes.body.data.tasks[0].title, 'Write unit tests');

    const sortRes = await ownerAgent.get('/api/tasks?sortBy=deadline&order=asc');
    assert.equal(sortRes.status, 200);
    assert.equal(sortRes.body.data.tasks.length, 3);
    assert.equal(sortRes.body.data.tasks[0].title, 'Write unit tests');
  });

  it('10. should support pagination', async () => {
    const page1 = await ownerAgent.get('/api/tasks?page=1&limit=2');
    assert.equal(page1.status, 200);
    assert.equal(page1.body.data.tasks.length, 2);
    assert.equal(page1.body.data.pagination.total, 3);
    assert.equal(page1.body.data.pagination.totalPages, 2);

    const page2 = await ownerAgent.get('/api/tasks?page=2&limit=2');
    assert.equal(page2.status, 200);
    assert.equal(page2.body.data.tasks.length, 1);
  });

  it('11. should return accurate dashboard statistics', async () => {
    const res = await ownerAgent.get('/api/tasks/stats');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    const { stats } = res.body.data;
    assert.equal(stats.total, 3);
    assert.equal(stats.completed, 1);
    assert.equal(stats.pending, 1);
    assert.equal(stats.inProgress, 1);
    assert.equal(stats.overdue, 1);
    assert.equal(stats.completionRate, 33);
  });

  it('12. should delete a task and return 404 afterwards', async () => {
    const delRes = await ownerAgent
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Origin', trustedOrigin);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.success, true);

    const getRes = await ownerAgent.get(`/api/tasks/${createdTaskId}`);
    assert.equal(getRes.status, 404);
  });
});
