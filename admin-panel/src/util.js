const { q } = require('./db');
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
async function audit(req, action, detail = '') {
  try {
    const u = req.session && req.session.user;
    await q('INSERT INTO audit_log (user_id, user_email, action, detail) VALUES ($1,$2,$3,$4)', [u ? u.id : null, u ? u.email : '', action, String(detail).slice(0, 500)]);
  } catch (e) { console.error('audit failed:', e.message); }
}
const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max);
// Company details end up inside HTML and inline scripts, so a few characters are not allowed.
const SAFE_VALUE = /^[^<>"'`\\&\r\n]{0,200}$/;
const V = require('./validate');
const EMAIL = { test: (s) => V.email(s).ok };
module.exports = { wrap, audit, clean, SAFE_VALUE, EMAIL, V };
