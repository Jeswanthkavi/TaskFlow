const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const {
  generateToken,
  getAuthCookieOptions,
  parseExpiresInToMs,
} = require('../src/utils/generateToken');

describe('Auth API Integration Tests', () => {
  const trustedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  const testEmail = `taskflow.auth.test.${Date.now()}@example.com`;
  const testUser = {
    name: 'Test Developer',
    email: testEmail,
    password: 'Password123',
  };

  let agent;

  before(async () => {
    await connectDB();
    await User.deleteMany({ email: testEmail.toLowerCase() });
    agent = request.agent(app);
  });

  after(async () => {
    await User.deleteMany({ email: testEmail.toLowerCase() });
    await mongoose.connection.close();
  });

  it('should register a new user and set an HttpOnly JWT cookie with valid Origin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', trustedOrigin)
      .send(testUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail.toLowerCase());
    assert.equal(res.body.data.user.name, testUser.name);
    assert.equal(res.body.data.user.password, undefined);

    const cookies = res.headers['set-cookie'];
    assert.ok(Array.isArray(cookies) && cookies.length > 0);
    assert.ok(cookies.some((c) => c.startsWith('token=') && c.includes('HttpOnly')));
  });

  it('should reject duplicate email registration with 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', trustedOrigin)
      .send(testUser);

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('should reject invalid registration inputs with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', trustedOrigin)
      .send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  });

  it('should reject invalid login credentials with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', trustedOrigin)
      .send({
        email: testUser.email,
        password: 'WrongPassword123',
      });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('should reject unauthenticated access to /api/auth/me with 401', async () => {
    const res = await request(app).get('/api/auth/me');

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('should reject invalid token on /api/auth/me with 401', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', ['token=invalid.jwt.token']);

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('should log in successfully with valid credentials and persist session cookie', async () => {
    const res = await agent
      .post('/api/auth/login')
      .set('Origin', trustedOrigin)
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail.toLowerCase());

    const cookies = res.headers['set-cookie'];
    assert.ok(Array.isArray(cookies) && cookies.length > 0);
    assert.ok(cookies.some((c) => c.startsWith('token=') && c.includes('HttpOnly')));
  });

  it('should allow access to protected /api/auth/me with valid session cookie', async () => {
    const res = await agent.get('/api/auth/me');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail.toLowerCase());
    assert.equal(res.body.data.user.password, undefined);
  });

  it('should log out and block subsequent access to /api/auth/me', async () => {
    const logoutRes = await agent
      .post('/api/auth/logout')
      .set('Origin', trustedOrigin);
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);

    const meRes = await agent.get('/api/auth/me');
    assert.equal(meRes.status, 401);
    assert.equal(meRes.body.success, false);
  });

  it('should keep JWT and cookie expiration consistent across JWT_EXPIRES_IN formats', async () => {
    assert.equal(parseExpiresInToMs(3600), 3600 * 1000);
    assert.equal(parseExpiresInToMs('3600'), 3600);
    assert.equal(parseExpiresInToMs('15m'), 15 * 60 * 1000);
    assert.equal(parseExpiresInToMs('2h'), 2 * 60 * 60 * 1000);
    assert.equal(parseExpiresInToMs('7d'), 7 * 24 * 60 * 60 * 1000);

    for (const val of [3600, '3600', '15m', '2h', '7d']) {
      const signed = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
        expiresIn: val,
      });
      const decodedVal = jwt.verify(signed, process.env.JWT_SECRET);
      assert.equal(
        decodedVal.exp - decodedVal.iat,
        Math.floor(parseExpiresInToMs(val) / 1000)
      );
    }

    const originalExpiresIn = process.env.JWT_EXPIRES_IN;
    try {
      process.env.JWT_EXPIRES_IN = '2h';

      const token = generateToken('507f1f77bcf86cd799439011');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const cookieOptions = getAuthCookieOptions();

      assert.equal((decoded.exp - decoded.iat) * 1000, cookieOptions.maxAge);
      assert.equal(cookieOptions.maxAge, 2 * 60 * 60 * 1000);

      const loginRes = await request(app)
        .post('/api/auth/login')
        .set('Origin', trustedOrigin)
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      assert.equal(loginRes.status, 200);
      const tokenCookie = loginRes.headers['set-cookie'].find((c) =>
        c.startsWith('token=')
      );
      assert.ok(tokenCookie);
      assert.ok(tokenCookie.includes('Max-Age=7200'));
    } finally {
      process.env.JWT_EXPIRES_IN = originalExpiresIn;
    }
  });

  it('should reject untrusted Origin header on state-changing requests with 403', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example.com')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('should reject missing Origin header on POST requests with 403', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('should reject missing Origin header on PUT and DELETE requests with 403', async () => {
    const putRes = await request(app)
      .put('/api/tasks/507f1f77bcf86cd799439011')
      .send({ title: 'No Origin' });
    assert.equal(putRes.status, 403);
    assert.equal(putRes.body.success, false);

    const deleteRes = await request(app).delete(
      '/api/tasks/507f1f77bcf86cd799439011'
    );
    assert.equal(deleteRes.status, 403);
    assert.equal(deleteRes.body.success, false);
  });
});
