const { Pool } = require('pg');
require('pg').types.setTypeParser(1082, (v) => v); // keep DATE columns as plain YYYY-MM-DD strings
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
});
pool.on('error', (e) => console.error('Database pool error:', e.message));
module.exports = { pool, q: (text, params) => pool.query(text, params) };
