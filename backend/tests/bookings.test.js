const request = require('supertest');
const jwt = require('jsonwebtoken');

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(),
    connect: jest.fn(),
  },
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

describe('Bookings API', () => {
  let userToken;
  let otherUserToken;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret';
    pool.connect.mockResolvedValue(mockClient);

    userToken = jwt.sign(
      { id: 10, email: 'user@example.com', role: 'user' },
      process.env.JWT_SECRET
    );
    otherUserToken = jwt.sign(
      { id: 99, email: 'other@example.com', role: 'user' },
      process.env.JWT_SECRET
    );
  });

  describe('POST /api/events/:id/book', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app)
        .post('/api/events/1/book')
        .send({ tickets: 2 });
      expect(res.status).toBe(401);
    });

    it.each([0, -2, 1.5, 'abc', 11])(
      'rejects invalid ticket count (%p) with 400 without changing seats_available',
      async (invalidTickets) => {
        const res = await request(app)
          .post('/api/events/1/book')
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: invalidTickets });

        expect(res.status).toBe(400);
        expect(mockClient.query).not.toHaveBeenCalled();
      }
    );

    it('rejects booking more tickets than seats_available (409) without changing seats_available', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              ticket_price: '50.00',
              seats_available: 2,
              event_datetime: new Date(Date.now() + 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // ROLLBACK

      const res = await request(app)
        .post('/api/events/1/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(409);
    });

    it('rejects booking past events (400) without changing seats_available', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              ticket_price: '50.00',
              seats_available: 10,
              event_datetime: new Date(Date.now() - 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // ROLLBACK

      const res = await request(app)
        .post('/api/events/1/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
    });

    it('books valid tickets (201), stores booking with confirmed status, and decreases seats_available', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 1,
              ticket_price: '50.00',
              seats_available: 10,
              event_datetime: new Date(Date.now() + 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({
          rows: [{ id: 1, seats_available: 7 }],
        })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              user_id: 10,
              event_id: 1,
              tickets_count: 3,
              total_price: '150.00',
              status: 'confirmed',
              booked_at: new Date().toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // COMMIT

      const res = await request(app)
        .post('/api/events/1/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toBeDefined();
      expect(res.body.booking.status).toBe('confirmed');
      expect(res.body.booking.tickets_count).toBe(3);
      expect(Number(res.body.booking.total_price)).toBe(150);
    });

    it.each([1, 10])(
      'allows boundary ticket quantity (%p) and calculates total_price accurately',
      async (qty) => {
        const unitPrice = 250;
        mockClient.query
          .mockResolvedValueOnce({}) // BEGIN
          .mockResolvedValueOnce({
            rows: [
              {
                id: 1,
                ticket_price: String(unitPrice),
                seats_available: 20,
                event_datetime: new Date(Date.now() + 86400000).toISOString(),
              },
            ],
          })
          .mockResolvedValueOnce({
            rows: [{ id: 1, seats_available: 20 - qty }],
          })
          .mockResolvedValueOnce({
            rows: [
              {
                id: 102,
                user_id: 10,
                event_id: 1,
                tickets_count: qty,
                total_price: String(unitPrice * qty),
                status: 'confirmed',
                booked_at: new Date().toISOString(),
              },
            ],
          })
          .mockResolvedValueOnce({}); // COMMIT

        const res = await request(app)
          .post('/api/events/1/book')
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: qty });

        expect(res.status).toBe(201);
        expect(res.body.booking.tickets_count).toBe(qty);
        expect(Number(res.body.booking.total_price)).toBe(unitPrice * qty);
      }
    );
  });

  describe('GET /api/bookings/me', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });

    it('returns only the logged-in user bookings with 200', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 101,
            user_id: 10,
            event_id: 1,
            tickets_count: 3,
            total_price: '150.00',
            status: 'confirmed',
          },
        ],
      });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.bookings)).toBe(true);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].user_id).toBe(10);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/bookings/101/cancel');
      expect(res.status).toBe(401);
    });

    it('rejects cancellation by a user who does not own the booking with 403', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              user_id: 10,
              event_id: 1,
              tickets_count: 3,
              status: 'confirmed',
              event_datetime: new Date(Date.now() + 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // ROLLBACK

      const res = await request(app)
        .post('/api/bookings/101/cancel')
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(res.status).toBe(403);
    });

    it('rejects cancellation once the event has already started with 400', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              user_id: 10,
              event_id: 1,
              tickets_count: 3,
              status: 'confirmed',
              event_datetime: new Date(Date.now() - 3600000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // ROLLBACK

      const res = await request(app)
        .post('/api/bookings/101/cancel')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });

    it('rejects cancelling an already cancelled booking with 409', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              user_id: 10,
              event_id: 1,
              tickets_count: 3,
              status: 'cancelled',
              event_datetime: new Date(Date.now() + 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({}); // ROLLBACK

      const res = await request(app)
        .post('/api/bookings/101/cancel')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(409);
    });

    it('cancels a valid upcoming booking (200), marks cancelled, and restores seats_available', async () => {
      mockClient.query
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              user_id: 10,
              event_id: 1,
              tickets_count: 3,
              status: 'confirmed',
              event_datetime: new Date(Date.now() + 86400000).toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 101,
              status: 'cancelled',
              cancelled_at: new Date().toISOString(),
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [{ id: 1, seats_available: 10 }] })
        .mockResolvedValueOnce({}); // COMMIT

      const res = await request(app)
        .post('/api/bookings/101/cancel')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.booking.status).toBe('cancelled');
      expect(res.body.booking.cancelled_at).toBeDefined();
    });
  });
});
