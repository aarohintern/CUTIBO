const { Pool, types } = require('pg');
types.setTypeParser(1700, parseFloat); // NUMERIC -> JS number (pg returns strings by default)

// One pool, reused across serverless invocations
const pool = global._pgPool || (global._pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 5,
}));

const query = (text, params) => pool.query(text, params);

// Runs fn(client) inside BEGIN/COMMIT, and ROLLBACK if anything throws
async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
