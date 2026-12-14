require('dotenv').config();
const fs = require('fs'), path = require('path');
const { pool } = require('../src/db');
(async () => {
  if (!process.env.DATABASE_URL) { console.error('Set DATABASE_URL in .env first.'); process.exit(1); }
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'src', 'schema.sql'), 'utf8'));
  await require('../src/access').seed();
  if (await require('../src/workflow').seedDefaults()) console.log('Added the default departments (HR, Finance, IT, Admin).');
  console.log('Database is ready.');
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
