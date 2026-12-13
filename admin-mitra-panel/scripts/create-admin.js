require('dotenv').config();
const bcrypt = require('bcryptjs');
const readline = require('readline');
const { pool } = require('../src/db');
function ask(rl, q) { return new Promise((r) => rl.question(q, r)); }
(async () => {
  let email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD, name = process.env.ADMIN_NAME || 'Administrator';
  if (!email || !password) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    email = await ask(rl, 'Admin email: ');
    name = (await ask(rl, 'Name (Administrator): ')) || name;
    password = await ask(rl, 'Password (at least 10 characters): ');
    rl.close();
  }
  email = String(email).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error('That email address does not look right.'); process.exit(1); }
  if (String(password).length < 10) { console.error('The password must have at least 10 characters.'); process.exit(1); }
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (email, name, password_hash, role) VALUES ($1,$2,$3,'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin', active = TRUE`,
    [email, name, hash]);
  console.log('Admin account saved for ' + email);
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
