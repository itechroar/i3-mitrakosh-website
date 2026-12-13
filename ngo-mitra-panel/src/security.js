// Shared hardening: cross-site request checks, JSON shape checks, rate limits, headers.
const rateLimit = require('express-rate-limit');

const SAFE = ['GET', 'HEAD', 'OPTIONS'];
const allowed = () => String(process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

// CSRF layer 1: a state-changing request must come from this site.
// Uses Origin, then Referer, then Fetch Metadata. Cookies are also SameSite=Strict and the
// admin and staff APIs additionally need the per-session X-CSRF-Token header.
function sameSite(req, res, next) {
  if (SAFE.includes(req.method)) return next();
  const deny = () => res.status(403).json({ error: 'Request blocked.' });
  const host = String(req.headers.host || '').toLowerCase();
  const src = req.headers.origin || req.headers.referer;
  if (src) {
    let h; try { h = new URL(src).host.toLowerCase(); } catch (e) { return deny(); }
    if (h !== host && !allowed().includes(h)) return deny();
  } else if (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site'])) return deny();
  next();
}

// CSRF layer 2 and input shape: bodies must be JSON (or an upload) so a plain HTML form cannot post here.
function jsonOnly(req, res, next) {
  if (SAFE.includes(req.method)) return next();
  const t = String(req.headers['content-type'] || '').toLowerCase();
  if (!t && Number(req.headers['content-length'] || 0) === 0) return next();
  if (t.startsWith('application/json') || t.startsWith('multipart/form-data')) return next();
  return res.status(415).json({ error: 'Unsupported request type.' });
}

// Remove prototype-pollution keys from parsed JSON, and cap depth.
function cleanBody(req, res, next) {
  const walk = (o, d) => {
    if (d > 8) throw new Error('deep');
    if (Array.isArray(o)) return o.forEach((x) => walk(x, d + 1));
    if (o && typeof o === 'object') { for (const k of Object.keys(o)) { if (k === '__proto__' || k === 'constructor' || k === 'prototype') delete o[k]; else walk(o[k], d + 1); } }
  };
  try { if (req.body && typeof req.body === 'object') walk(req.body, 0); } catch (e) { return res.status(400).json({ error: 'The request is not valid.' }); }
  next();
}

const apiLimit = rateLimit({ windowMs: 60 * 1000, limit: Number(process.env.API_RATE_LIMIT || 600), standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Slow down and try again.' } });

const PERMISSIONS = 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()';

module.exports = { sameSite, jsonOnly, cleanBody, apiLimit, PERMISSIONS };
