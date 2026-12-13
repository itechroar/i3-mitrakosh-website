// Checks that this server is ready. Run: npm run doctor
require('dotenv').config();
const fs = require('fs'), path = require('path');
const { pool } = require('../src/db');
const mail = require('../src/mail');
const res = [];
const say = (ok, msg) => { res.push(ok); console.log((ok ? 'OK    ' : 'FIX   ') + msg); };
(async () => {
  say(Number(process.versions.node.split('.')[0]) >= 18, 'Node.js ' + process.versions.node + ' (18 or newer needed)');
  const prod = process.env.NODE_ENV === 'production';
  say(!!process.env.DATABASE_URL, 'DATABASE_URL is set');
  say(!!process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24 && process.env.SESSION_SECRET !== 'change-me', 'SESSION_SECRET is long and not the example value');
  say(prod, 'NODE_ENV=production (needed for secure cookies on a live site)');
  if (prod) say(process.env.TRUST_PROXY === '1', 'TRUST_PROXY=1 (needed behind nginx, Caddy, Render, Railway, Docker proxies)');
  try {
    await pool.query('SELECT 1'); say(true, 'Database connection works');
    const t = await pool.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_name IN ('users','submissions','custom_pages','text_overrides')");
    say(t.rows[0].n === 4, 'Database tables exist (run: npm run migrate)');
    const a = await pool.query("SELECT count(*)::int AS n FROM users WHERE role='admin' AND active").catch(() => ({ rows: [{ n: 0 }] }));
    say(a.rows[0].n > 0, 'At least one administrator exists (run: npm run create-admin)');
  } catch (e) { say(false, 'Database connection failed: ' + e.message); }
  const up = path.join(__dirname, '..', 'uploads');
  try { fs.accessSync(up, fs.constants.W_OK); say(true, 'uploads/ folder is writable (keep it on storage that survives restarts)'); } catch (e) { say(false, 'uploads/ folder is not writable'); }
  say(fs.existsSync(path.join(__dirname, '..', 'site', 'index.html')), 'Site files found');
  if (mail.configured()) { try { await mail.check(); say(true, 'Email server accepts the connection'); } catch (e) { say(false, 'Email server check failed: ' + e.message); } }
  else console.log('INFO  Email alerts are off (SMTP_HOST is empty). Requests are still saved.');
  await pool.end();
  console.log(res.every(Boolean) ? '\nAll good.' : '\nFix the lines marked FIX, then run this again.');
  process.exit(res.every(Boolean) ? 0 : 1);
})();
