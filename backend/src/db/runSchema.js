const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function runSchema() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  try {
    await pool.query(sql);
    console.log('Database schema applied successfully.');
  } catch (err) {
    console.error('Failed to apply database schema:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runSchema();
