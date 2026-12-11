const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

/**
 * Tests the PostgreSQL connection by querying the current database timestamp.
 * @returns {Promise<Date>} The current timestamp from PostgreSQL.
 */
async function testConnection() {
  const result = await pool.query('SELECT NOW()');
  return result.rows[0].now;
}

module.exports = {
  pool,
  testConnection,
};
