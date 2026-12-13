const request = require('supertest');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

describe('Authentication API & Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret';
  });

  describe('POST /api/auth/register', () => {
    it('returns 201 with user details (excluding password_hash) for valid input', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [] }) // no existing user
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              name: 'Alice',
              email: 'alice@example.com',
              role: 'user',
              created_at: new Date().toISOString(),
            },
          ],
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe('alice@example.com');
      expect(res.body.user.password_hash).toBeUndefined();
    });

    it('rejects duplicate email with 409', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1, email: 'alice@example.com' }],
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(409);
    });

    it('rejects missing or invalid fields with 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: '',
          email: 'not-an-email',
        });

      expect(res.status).toBe(400);
    });

    it('ignores role: "admin" in request body and always assigns role "user"', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [] }) // no existing user
        .mockResolvedValueOnce({
          rows: [
            {
              id: 2,
              name: 'Mallory',
              email: 'mallory@example.com',
              role: 'user',
              created_at: new Date().toISOString(),
            },
          ],
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Mallory',
          email: 'mallory@example.com',
          password: 'password123',
          role: 'admin',
        });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
      expect(pool.query).toHaveBeenCalledTimes(2);
      expect(pool.query.mock.calls[1][1][3]).toBe('user');
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns 200 with a JWT token for valid credentials', async () => {
      const passwordHash = await bcrypt.hash('password123', 10);
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Alice',
            email: 'alice@example.com',
            password_hash: passwordHash,
            role: 'user',
          },
        ],
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(typeof res.body.token).toBe('string');
    });

    it('rejects unknown email with 401', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unknown@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(401);
    });

    it('rejects wrong password with 401', async () => {
      const passwordHash = await bcrypt.hash('password123', 10);
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Alice',
            email: 'alice@example.com',
            password_hash: passwordHash,
            role: 'user',
          },
        ],
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'alice@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('Auth & Admin Middleware', () => {
    function createProtectedTestApp() {
      const { authenticate, requireAdmin } = require('../src/middleware/auth');
      const testApp = express();
      testApp.get('/admin-only', authenticate, requireAdmin, (req, res) => {
        res.status(200).json({ ok: true });
      });
      return testApp;
    }

    it('rejects requests with missing token with 401', async () => {
      const testApp = createProtectedTestApp();
      const res = await request(testApp).get('/admin-only');
      expect(res.status).toBe(401);
    });

    it('rejects requests with invalid token with 401', async () => {
      const testApp = createProtectedTestApp();
      const res = await request(testApp)
        .get('/admin-only')
        .set('Authorization', 'Bearer invalid.token.here');
      expect(res.status).toBe(401);
    });

    it('blocks non-admin users (role: user) from admin-only endpoints with 403', async () => {
      const testApp = createProtectedTestApp();
      const userToken = jwt.sign(
        { id: 1, email: 'alice@example.com', role: 'user' },
        process.env.JWT_SECRET
      );

      const res = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it('allows admin users (role: admin) on admin-only endpoints with 200', async () => {
      const testApp = createProtectedTestApp();
      const adminToken = jwt.sign(
        { id: 2, email: 'admin@example.com', role: 'admin' },
        process.env.JWT_SECRET
      );

      const res = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });
});
