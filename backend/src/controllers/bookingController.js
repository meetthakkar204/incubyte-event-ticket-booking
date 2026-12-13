const { pool } = require('../config/db');

const MAX_TICKETS_PER_BOOKING = 10;

async function bookTickets(req, res) {
  const { id: eventId } = req.params;
  const { tickets } = req.body || {};

  if (!Number.isInteger(tickets) || tickets < 1 || tickets > MAX_TICKETS_PER_BOOKING) {
    return res.status(400).json({
      error: `tickets must be a whole integer between 1 and ${MAX_TICKETS_PER_BOOKING}`,
    });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const eventResult = await client.query(
      'SELECT id, ticket_price, seats_available, event_datetime FROM events WHERE id = $1 FOR UPDATE',
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];
    if (new Date(event.event_datetime) <= new Date()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cannot book a past or started event' });
    }

    if (event.seats_available < tickets) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Not enough seats available' });
    }

    const totalPrice = Number(event.ticket_price) * tickets;

    await client.query(
      'UPDATE events SET seats_available = seats_available - $1 WHERE id = $2 RETURNING id, seats_available',
      [tickets, eventId]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, event_id, tickets_count, total_price, status, booked_at)
       VALUES ($1, $2, $3, $4, 'confirmed', NOW())
       RETURNING *`,
      [req.user.id, eventId, tickets, totalPrice]
    );

    await client.query('COMMIT');
    return res.status(201).json({ booking: bookingResult.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
}

async function getMyBookings(req, res) {
  try {
    const result = await pool.query(
      `SELECT b.*, e.event_code, e.name AS event_name, e.venue, e.category, e.event_datetime, e.ticket_price
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.user_id = $1
       ORDER BY b.booked_at DESC`,
      [req.user.id]
    );
    return res.status(200).json({ bookings: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function cancelBooking(req, res) {
  const { id: bookingId } = req.params;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const bookingResult = await client.query(
      `SELECT b.id, b.user_id, b.event_id, b.tickets_count, b.status, e.event_datetime
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    if (booking.user_id !== req.user.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'You do not own this booking' });
    }

    if (booking.status === 'cancelled') {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Booking is already cancelled' });
    }

    if (new Date(booking.event_datetime) <= new Date()) {
      await client.query('ROLLBACK');
      return res
        .status(400)
        .json({ error: 'Cannot cancel a booking after the event has started' });
    }

    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', cancelled_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      'UPDATE events SET seats_available = seats_available + $1 WHERE id = $2',
      [booking.tickets_count, booking.event_id]
    );

    await client.query('COMMIT');
    return res.status(200).json({ booking: updatedBooking.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
}

module.exports = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
