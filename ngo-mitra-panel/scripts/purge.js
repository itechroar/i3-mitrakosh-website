// Run daily from cron if you do not keep the server running: node scripts/purge.js
require('dotenv').config();
const P = require('../src/privacy'); const { pool } = require('../src/db');
P.purge().then((r) => { console.log('Removed:', r); return pool.end(); }).catch((e) => { console.error(e.message); process.exit(1); });
