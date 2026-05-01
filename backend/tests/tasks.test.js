'use strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_for_jest';
process.env.JWT_EXPIRE = '1h';
process.env.MONGO_URI = 'placeholder';

const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

async function createUser(data) {
  const res = await request(app).post('/api/v1/auth/register').send(data);
  return res.body.token;
}

async function createAdmin(data) {
  await request(app).post('/api/v1/auth/register').send(data);
  await User.findOneAndUpdate({ email: data.email }, { role: 'admin' });
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: data.email, password: data.password });
  return res.body.token;
}

describe('Tasks API', () => {
  let userToken;
  let adminToken;

  beforeEach(async () => {
    userToken = await createUser({ name: 'Task User', email: 'taskuser@example.com', password: 'password123' });
    adminToken = await createAdmin({ name: 'Admin User', email: 'admin@example.com', password: 'password123' });
  });

  describe('GET /api/v1/tasks', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/api/v1/tasks');
      expect(res.status).toBe(401);
    });

    it('returns empty task list for a new user', async () => {
      const res = await request(app).get('/api/v1/tasks').set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('POST /api/v1/tasks', () => {
    it('creates a task for an authenticated user', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'My Task', description: 'Test' });
      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('My Task');
    });

    it('returns 400 when title is missing', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ description: 'No title' });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/v1/tasks/:id', () => {
    it('updates a task and allows partial update', async () => {
      const { body: { data: task } } = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Original' });

      const res = await request(app)
        .put(`/api/v1/tasks/${task._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ status: 'done' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('done');
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    it('deletes a task owned by the user', async () => {
      const { body: { data: task } } = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'To Delete' });

      const res = await request(app)
        .delete(`/api/v1/tasks/${task._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
    });

    it('returns 404 when task does not exist', async () => {
      const res = await request(app)
        .delete('/api/v1/tasks/000000000000000000000000')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/v1/tasks/admin', () => {
    it('returns 403 for non-admin users', async () => {
      const res = await request(app)
        .get('/api/v1/tasks/admin')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it('returns all tasks for admin users', async () => {
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Admin sees this' });

      const res = await request(app)
        .get('/api/v1/tasks/admin')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('Task isolation', () => {
    it('does not return tasks belonging to another user', async () => {
      const otherToken = await createUser({ name: 'Other', email: 'other@example.com', password: 'password123' });

      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'User A task' });

      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${otherToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });
});
