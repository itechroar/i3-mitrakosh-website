const express = require('express');
const rateLimit = require('express-rate-limit');
const { q } = require('./db');
const { wrap, clean, V } = require('./util');
const mail = require('./mail');
const captcha = require('./captcha');
const content = require('./content');

const router = express.Router();
const limit = rateLimit({ windowMs: 60 * 60 * 1000, limit: Number(process.env.SUBMIT_RATE_LIMIT || 8), standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests from this address. Please try again later.' } });

const keyOf = (fields, names) => Object.keys(fields).find((k) => names.includes(k.toLowerCase()));
const pick = (fields, names) => { const k = keyOf(fields, names); return k ? fields[k] : ''; };
const NOTICE_VERSION = process.env.NOTICE_VERSION || '2026-12';

const challengeLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
const challengeRoute = [challengeLimit, (req, res) => res.set('Cache-Control', 'no-store').json(captcha.challenge())];

router.post('/', limit, wrap(async (req, res) => {
  const b = req.body || {};
  const set = await content.settings();
  if (set.captcha !== 'false' && !captcha.verify(b.captcha && b.captcha.token, b.captcha && b.captcha.answer)) return res.status(400).json({ error: 'The answer to the question was not right. Please try again.', captcha: true });
  const kind = /^[a-z0-9-]{2,40}$/.test(String(b.kind)) ? String(b.kind) : 'form';
  const subject = clean(b.subject, 120);
  if (!V.noMarkup(subject)) return res.status(400).json({ error: 'Please remove links or code from the form.' });
  const fields = {};
  const entries = Object.entries(b.fields && typeof b.fields === 'object' && !Array.isArray(b.fields) ? b.fields : {}).slice(0, 30);
  for (const [k, v] of entries) {
    const key = clean(k, 60).trim(); const val = clean(typeof v === 'object' ? '' : v, 3000).trim();
    if (!key || !val) continue;
    if (!V.noMarkup(key) || !V.noMarkup(val)) return res.status(400).json({ error: 'Please remove HTML tags or code from "' + key.slice(0, 40) + '" and try again.' });
    fields[key] = val;
  }
  if (!Object.keys(fields).length) return res.status(400).json({ error: 'The form is empty.' });

  // DPDP Act 2023 s.6: consent must be a clear, affirmative action tied to the notice. Keep proof of it.
  if (process.env.CONSENT_REQUIRED !== 'false') {
    const ck = keyOf(fields, ['consent']);
    if (!ck || !/agree|consent/i.test(fields[ck])) return res.status(400).json({ error: 'Please tick the box to agree to the Privacy Policy before sending.', consent: true });
    fields[ck] = 'Given on ' + new Date().toISOString() + ' (notice version ' + NOTICE_VERSION + ')';
  }

  const emailKey = keyOf(fields, ['email', 'your email']);
  let email = '';
  if (emailKey) { const e = V.email(fields[emailKey]); if (!e.ok) return res.status(400).json({ error: e.error, field: emailKey }); email = e.value; fields[emailKey] = email; }
  const nameKey = keyOf(fields, ['name', 'your name', 'full name']);
  let name = '';
  if (nameKey) { const n = V.name(fields[nameKey]); if (!n.ok) return res.status(400).json({ error: n.error, field: nameKey }); name = n.value; fields[nameKey] = name; }
  const phoneKey = keyOf(fields, ['phone', 'mobile', 'phone number', 'mobile number']);
  let phone = '';
  if (phoneKey) { const p = V.phone(fields[phoneKey]); if (!p.ok) return res.status(400).json({ error: p.error, field: phoneKey }); phone = p.value; fields[phoneKey] = phone; }

  const r = await q('INSERT INTO submissions (kind, subject, name, email, phone, fields, ip) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id', [kind, subject, name, email, phone, JSON.stringify(fields), req.ip || '']);
  mail.notify(set.notify_email || process.env.NOTIFY_EMAIL, { kind, email, fields }).catch((e) => console.error('mail failed:', e.message));
  res.json({ ok: true, id: r.rows[0].id });
}));

module.exports = router;
module.exports.challengeRoute = challengeRoute;
