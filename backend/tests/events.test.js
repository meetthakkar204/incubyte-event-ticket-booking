const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

describe('Events API', () => {
  let adminToken;
  let userToken;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret';
    adminToken = jwt.sign(
      { id: 1, email: 'admin@example.com', role: 'admin' },
      process.env.JWT_SECRET
    );
    userToken = jwt.sign(
      { id: 2, email: 'user@example.com', role: 'user' },
      process.env.JWT_SECRET
    );
  });

  describe('POST /api/events', () => {
    const validEvent = {
      event_code: 'EVT-001',
      name: 'Tech Conference 2026',
      venue: 'Main Auditorium',
      category: 'Technology',
      event_datetime: '2026-12-20T18:00:00.000Z',
      ticket_price: 49.99,
      total_seats: 100,
    };

    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/events').send(validEvent);
      expect(res.status).toBe(401);
    });

    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEvent);
      expect(res.status).toBe(403);
    });

    it('creates an event (201) for admin with unique event_code', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            ...validEvent,
            seats_available: 100,
            created_at: new Date().toISOString(),
          },
        ],
      });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.status).toBe(201);
      expect(res.body.event).toBeDefined();
      expect(res.body.event.event_code).toBe('EVT-001');
      expect(res.body.event.seats_available).toBe(100);
    });

    it('rejects duplicate event_code with 409', async () => {
      const duplicateErr = new Error('duplicate key value');
      duplicateErr.code = '23505';
      pool.query.mockRejectedValueOnce(duplicateErr);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.status).toBe(409);
    });

    it('rejects invalid fields with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: '',
          name: '',
          ticket_price: -10,
          total_seats: -5,
        });

      expect(res.status).toBe(400);
    });

    it('rejects past event_datetime with 400', async () => {
      const pastDate = new Date(Date.now() - 86400000).toISOString();
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validEvent,
          event_datetime: pastDate,
        });

      expect(res.status).toBe(400);
      expect(pool.query).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/events', () => {
    it('returns upcoming events with 200', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            event_code: 'EVT-001',
            name: 'Tech Conference 2026',
            venue: 'Main Auditorium',
            category: 'Technology',
            event_datetime: '2026-12-20T18:00:00.000Z',
            ticket_price: '49.99',
            total_seats: 100,
            seats_available: 100,
          },
        ],
      });

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.events)).toBe(true);
      expect(res.body.events).toHaveLength(1);
    });
  });

  describe('GET /api/events/search', () => {
    it('supports filtering by name, venue, category, date range, and price range', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            event_code: 'EVT-001',
            name: 'Tech Conference 2026',
            venue: 'Main Auditorium',
            category: 'Technology',
            event_datetime: '2026-12-20T18:00:00.000Z',
            ticket_price: '49.99',
            total_seats: 100,
            seats_available: 100,
          },
        ],
      });

      const res = await request(app).get('/api/events/search').query({
        name: 'Tech',
        venue: 'Main',
        category: 'Technology',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        minPrice: '20',
        maxPrice: '100',
      });

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.events)).toBe(true);
      expect(res.body.events).toHaveLength(1);
      expect(pool.query).toHaveBeenCalledTimes(1);
    });

    it('supports general keyword search (q) across name, venue, and category', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app).get('/api/events/search').query({ q: 'Mumbai' });

      expect(res.status).toBe(200);
      expect(pool.query).toHaveBeenCalledTimes(1);
      expect(pool.query.mock.calls[0][0]).toContain('name ILIKE $1 OR venue ILIKE $1 OR category ILIKE $1');
      expect(pool.query.mock.calls[0][1]).toEqual(['%Mumbai%']);
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns 200 with the event details when found', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            event_code: 'EVT-001',
            name: 'Tech Conference 2026',
            venue: 'Main Auditorium',
            category: 'Technology',
            event_datetime: '2026-12-20T18:00:00.000Z',
            ticket_price: '49.99',
            total_seats: 100,
            seats_available: 100,
          },
        ],
      });

      const res = await request(app).get('/api/events/1');

      expect(res.status).toBe(200);
      expect(res.body.event).toBeDefined();
      expect(res.body.event.id).toBe(1);
    });

    it('returns 404 when event ID does not exist', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app).get('/api/events/9999');

      expect(res.status).toBe(404);
    });

    it('returns 400 for non-integer event ID', async () => {
      const res = await request(app).get('/api/events/not-a-number');

      expect(res.status).toBe(400);
      expect(pool.query).not.toHaveBeenCalled();
    });
  });

  describe('PUT /api/events/:id', () => {
    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .put('/api/events/1')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Updated Name' });
      expect(res.status).toBe(403);
    });

    it('updates event details for admin with 200', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            event_code: 'EVT-001',
            name: 'Updated Tech Conference',
            venue: 'Main Auditorium',
            category: 'Technology',
            event_datetime: '2026-12-20T18:00:00.000Z',
            ticket_price: '59.99',
            total_seats: 100,
            seats_available: 100,
          },
        ],
      });

      const res = await request(app)
        .put('/api/events/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-001',
          name: 'Updated Tech Conference',
          venue: 'Main Auditorium',
          category: 'Technology',
          event_datetime: '2026-12-20T18:00:00.000Z',
          ticket_price: 59.99,
          total_seats: 100,
        });

      expect(res.status).toBe(200);
      expect(res.body.event.name).toBe('Updated Tech Conference');
    });

    it('rejects duplicate event_code conflicts with 409', async () => {
      const duplicateErr = new Error('duplicate key value');
      duplicateErr.code = '23505';
      pool.query.mockRejectedValueOnce(duplicateErr);

      const res = await request(app)
        .put('/api/events/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-EXISTING',
          name: 'Updated Tech Conference',
          venue: 'Main Auditorium',
          category: 'Technology',
          event_datetime: '2026-12-20T18:00:00.000Z',
          ticket_price: 59.99,
          total_seats: 100,
        });

      expect(res.status).toBe(409);
    });

    it('rejects updating event_datetime to a past date with 400', async () => {
      const pastDate = new Date(Date.now() - 86400000).toISOString();
      const res = await request(app)
        .put('/api/events/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_datetime: pastDate,
        });

      expect(res.status).toBe(400);
      expect(pool.query).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .delete('/api/events/1')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it('deletes an event for admin with 200', async () => {
      pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });

      const res = await request(app)
        .delete('/api/events/1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('returns 404 when event ID is not found', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app)
        .delete('/api/events/999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .post('/api/events/1/add-seats')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });
      expect(res.status).toBe(403);
    });

    it('adds seats for admin with 200', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            total_seats: 120,
            seats_available: 120,
          },
        ],
      });

      const res = await request(app)
        .post('/api/events/1/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 20 });

      expect(res.status).toBe(200);
      expect(res.body.event.total_seats).toBe(120);
      expect(res.body.event.seats_available).toBe(120);
    });

    it.each([0, -5, 2.5, 'abc'])(
      'rejects invalid seat count (%p) with 400',
      async (invalidSeats) => {
        const res = await request(app)
          .post('/api/events/1/add-seats')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: invalidSeats });

        expect(res.status).toBe(400);
      }
    );
  });
});
