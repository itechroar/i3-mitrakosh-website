const express = require('express');
const rateLimit = require('express-rate-limit');
const { q } = require('./db');
const { wrap, clean, EMAIL } = require('./util');
const mail = require('./mail');
const captcha = require('./captcha');
const content = require('./content');

const router = express.Router();
const limit = rateLimit({ windowMs: 60 * 60 * 1000, limit: Number(process.env.SUBMIT_RATE_LIMIT || 8), standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests from this address. Please try again later.' } });

const pick = (fields, names) => { for (const k of Object.keys(fields)) if (names.includes(k.toLowerCase())) return fields[k]; return ''; };

const challengeLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
const challengeRoute = [challengeLimit, (req, res) => res.set('Cache-Control', 'no-store').json(captcha.challenge())];

router.post('/', limit, wrap(async (req, res) => {
  const b = req.body || {};
  const set = await content.settings();
  if (set.captcha !== 'false' && !captcha.verify(b.captcha && b.captcha.token, b.captcha && b.captcha.answer)) return res.status(400).json({ error: 'The answer to the question was not right. Please try again.', captcha: true });
  const kind = /^[a-z0-9-]{2,40}$/.test(String(b.kind)) ? String(b.kind) : 'form';
  const subject = clean(b.subject, 120);
  const fields = {};
  const entries = Object.entries(b.fields && typeof b.fields === 'object' && !Array.isArray(b.fields) ? b.fields : {}).slice(0, 30);
  for (const [k, v] of entries) { const key = clean(k, 60).trim(); const val = clean(v, 3000).trim(); if (key && val) fields[key] = val; }
  if (!Object.keys(fields).length) return res.status(400).json({ error: 'The form is empty.' });
  const email = clean(pick(fields, ['email', 'your email']), 200);
  if (email && !EMAIL.test(email)) return res.status(400).json({ error: 'The email address does not look right.' });
  const name = clean(pick(fields, ['name', 'your name', 'full name']), 200);
  const phone = clean(pick(fields, ['phone', 'mobile', 'phone number']), 50);
  const r = await q('INSERT INTO submissions (kind, subject, name, email, phone, fields, ip) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id', [kind, subject, name, email, phone, JSON.stringify(fields), req.ip || '']);
  const s = await content.settings();
  mail.notify(s.notify_email || process.env.NOTIFY_EMAIL, { kind, email, fields }).catch((e) => console.error('mail failed:', e.message));
  res.json({ ok: true, id: r.rows[0].id });
}));

module.exports = router;
module.exports.challengeRoute = challengeRoute;
