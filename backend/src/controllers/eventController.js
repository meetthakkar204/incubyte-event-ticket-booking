const { pool } = require('../config/db');

function validateFutureDatetime(value) {
  const parsed = new Date(value);
  if (!value || Number.isNaN(parsed.getTime())) {
    return 'Valid event_datetime is required';
  }
  if (parsed <= new Date()) {
    return 'event_datetime must be in the future';
  }
  return null;
}

async function getUpcomingEvents(req, res) {
  try {
    const result = await pool.query(
      'SELECT * FROM events WHERE event_datetime > NOW() ORDER BY event_datetime ASC'
    );
    return res.status(200).json({ events: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function searchEvents(req, res) {
  const {
    q,
    name,
    venue,
    city,
    state,
    category,
    startDate,
    from,
    endDate,
    to,
    minPrice,
    maxPrice,
  } = req.query;

  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${q}%`);
    conditions.push(
      `(name ILIKE $${values.length} OR venue ILIKE $${values.length} OR category ILIKE $${values.length})`
    );
  }
  if (name) {
    values.push(`%${name}%`);
    conditions.push(`name ILIKE $${values.length}`);
  }
  if (venue) {
    values.push(`%${venue}%`);
    conditions.push(`venue ILIKE $${values.length}`);
  }
  if (city) {
    values.push(`%${city}%`);
    conditions.push(`venue ILIKE $${values.length}`);
  }
  if (state) {
    values.push(`%${state}%`);
    conditions.push(`venue ILIKE $${values.length}`);
  }
  if (category) {
    values.push(category);
    conditions.push(`LOWER(category) = LOWER($${values.length})`);
  }

  const dateFrom = startDate || from;
  if (dateFrom) {
    values.push(dateFrom);
    conditions.push(`event_datetime >= $${values.length}`);
  }

  const dateTo = endDate || to;
  if (dateTo) {
    values.push(dateTo);
    conditions.push(`event_datetime <= $${values.length}`);
  }

  if (minPrice !== undefined && minPrice !== '') {
    values.push(Number(minPrice));
    conditions.push(`ticket_price >= $${values.length}`);
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    values.push(Number(maxPrice));
    conditions.push(`ticket_price <= $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `SELECT * FROM events ${whereClause} ORDER BY event_datetime ASC`;

  try {
    const result = await pool.query(query, values);
    return res.status(200).json({ events: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function createEvent(req, res) {
  const {
    event_code,
    name,
    venue,
    category,
    event_datetime,
    ticket_price,
    total_seats,
  } = req.body || {};

  if (
    typeof event_code !== 'string' ||
    !event_code.trim() ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof venue !== 'string' ||
    !venue.trim() ||
    typeof category !== 'string' ||
    !category.trim() ||
    !event_datetime ||
    typeof ticket_price !== 'number' ||
    ticket_price < 0 ||
    !Number.isInteger(total_seats) ||
    total_seats < 0
  ) {
    return res.status(400).json({
      error:
        'Valid event_code, name, venue, category, event_datetime, non-negative ticket_price, and integer total_seats are required',
    });
  }

  const dateError = validateFutureDatetime(event_datetime);
  if (dateError) {
    return res.status(400).json({ error: dateError });
  }

  try {
    const result = await pool.query(
      `INSERT INTO events (event_code, name, venue, category, event_datetime, ticket_price, total_seats, seats_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
       RETURNING *`,
      [
        event_code.trim(),
        name.trim(),
        venue.trim(),
        category.trim(),
        event_datetime,
        ticket_price,
        total_seats,
      ]
    );
    return res.status(201).json({ event: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Event code already exists' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateEvent(req, res) {
  const { id } = req.params;
  const {
    event_code,
    name,
    venue,
    category,
    event_datetime,
    ticket_price,
    total_seats,
  } = req.body || {};

  if (event_datetime !== undefined) {
    const dateError = validateFutureDatetime(event_datetime);
    if (dateError) {
      return res.status(400).json({ error: dateError });
    }
  }

  try {
    const result = await pool.query(
      `UPDATE events
       SET event_code = COALESCE($1, event_code),
           name = COALESCE($2, name),
           venue = COALESCE($3, venue),
           category = COALESCE($4, category),
           event_datetime = COALESCE($5, event_datetime),
           ticket_price = COALESCE($6, ticket_price),
           total_seats = COALESCE($7, total_seats)
       WHERE id = $8
       RETURNING *`,
      [
        event_code ?? null,
        name ?? null,
        venue ?? null,
        category ?? null,
        event_datetime ?? null,
        ticket_price ?? null,
        total_seats ?? null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ event: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Event code already exists' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteEvent(req, res) {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM events WHERE id = $1 RETURNING id',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function addSeats(req, res) {
  const { id } = req.params;
  const { seats } = req.body || {};

  if (!Number.isInteger(seats) || seats < 1) {
    return res.status(400).json({ error: 'seats must be a positive integer' });
  }

  try {
    const result = await pool.query(
      `UPDATE events
       SET total_seats = total_seats + $1,
           seats_available = seats_available + $1
       WHERE id = $2
       RETURNING *`,
      [seats, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ event: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getEventById(req, res) {
  const numericId = Number(req.params.id);
  if (!Number.isInteger(numericId) || numericId < 1) {
    return res.status(400).json({ error: 'Valid event ID is required' });
  }

  try {
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [
      numericId,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ event: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getUpcomingEvents,
  searchEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
};
