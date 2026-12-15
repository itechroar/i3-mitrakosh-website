require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const PgStore = require('connect-pg-simple')(session);
const { pool, q } = require('./src/db');
const content = require('./src/content');
const R = require('./src/render');

const prod = process.env.NODE_ENV === 'production';
if (!process.env.DATABASE_URL) { console.error('Set DATABASE_URL in .env'); process.exit(1); }
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 24 || process.env.SESSION_SECRET === 'change-me') {
  if (prod) { console.error('Set a long random SESSION_SECRET in .env'); process.exit(1); }
  process.env.SESSION_SECRET = 'development-only-secret-change-me-please';
}

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: 'same-origin' }, referrerPolicy: { policy: 'strict-origin-when-cross-origin' }, hsts: prod ? { maxAge: 31536000, includeSubDomains: true, preload: false } : false }));
const SEC = require('./src/security');
app.use((req, res, next) => { res.set('Permissions-Policy', SEC.PERMISSIONS); next(); });
app.use(['/admin', '/portal', '/staff', '/verify', '/offer', '/api'], (req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow, noarchive'); next(); });
app.use('/api', SEC.apiLimit, SEC.sameSite, SEC.jsonOnly);

const csp = (extra) => (req, res, next) => { res.set('Content-Security-Policy', extra); next(); };
const SITE_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; frame-src https://maps.google.com https://www.google.com; connect-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'";
const ADMIN_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'none'";

app.get('/healthz', async (req, res) => { try { await q('SELECT 1'); res.json({ ok: true }); } catch (e) { res.status(500).json({ ok: false }); } });

// Admin panel
const sessionMw = session({
  store: new PgStore({ pool, createTableIfMissing: true }),
  name: 'i3sid', secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, rolling: true,
  cookie: { httpOnly: true, sameSite: 'strict', secure: prod, maxAge: 8 * 60 * 60 * 1000 },
});
app.get(/^\/admin$/, (req, res) => res.redirect('/admin/'));
app.use('/admin', csp(ADMIN_CSP), (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, express.static(path.join(__dirname, 'admin'), { index: 'index.html' }));
app.use('/api/admin', csp(ADMIN_CSP), express.json({ limit: '1mb' }), SEC.cleanBody, sessionMw, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, require('./src/admin'));
// Employee portal (registration by link, sign-in, read-only dashboard)
const portalSession = session({
  store: new PgStore({ pool, createTableIfMissing: true }),
  name: 'i3emp', secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, rolling: true,
  cookie: { httpOnly: true, sameSite: 'strict', secure: prod, maxAge: 2 * 60 * 60 * 1000 },
});
app.get(/^\/portal$/, (req, res) => res.redirect('/portal/'));
app.use('/portal', csp(ADMIN_CSP), (req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }); next(); }, express.static(path.join(__dirname, 'portal'), { index: 'index.html' }));
app.use('/api/portal', csp(ADMIN_CSP), express.json({ limit: '80kb' }), SEC.cleanBody, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, portalSession, require('./src/portal'));
// Department staff portal (sign-in, join by link or sign-up, department dashboard)
const staffSession = session({
  store: new PgStore({ pool, createTableIfMissing: true }),
  name: 'i3staff', secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, rolling: true,
  cookie: { httpOnly: true, sameSite: 'strict', secure: prod, maxAge: 4 * 60 * 60 * 1000 },
});
app.get(/^\/staff$/, (req, res) => res.redirect('/staff/'));
const verifyLimit = require('express-rate-limit')({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many checks. Try again in a minute.' } });
app.get('/api/verify/:code', verifyLimit, (req, res, next) => { res.set({ 'Cache-Control': 'no-store' }); require('./src/workflow').verify(req.params.code).then((r) => res.json(r)).catch(next); });
app.use('/api/offer', express.json({ limit: '20kb' }), SEC.cleanBody, require('./src/offers').publicRouter);
app.get(/^\/offer$/, (req, res) => res.redirect('/offer/'));
app.use('/offer', csp(ADMIN_CSP), express.static(path.join(__dirname, 'offer'), { index: 'index.html' }));
app.get(/^\/verify$/, (req, res) => res.redirect('/verify/'));
app.use('/verify', csp(ADMIN_CSP), express.static(path.join(__dirname, 'verify'), { index: 'index.html' }));
app.use('/staff', csp(ADMIN_CSP), (req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }); next(); }, express.static(path.join(__dirname, 'staff'), { index: 'index.html' }));
app.use('/api/staff', csp(ADMIN_CSP), express.json({ limit: '80kb' }), SEC.cleanBody, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, staffSession, require('./src/workflow').staff);
app.use('/api/submit', express.json({ limit: '30kb' }), SEC.cleanBody, require('./src/public'));
app.get('/api/challenge', ...require('./src/public').challengeRoute);

// Self-hosted fonts (no request goes to Google)
app.use('/fonts', express.static(path.join(R.SITE, 'fonts'), { index: false, maxAge: '30d', setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }));
// Uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { index: false, dotfiles: 'deny', maxAge: '7d', setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }));


// ---- Search engine helpers: real domain in canonical/share tags, noindex for private areas
const SEO_PLACEHOLDER = 'https://www.i3mitrakosh.example';
const baseUrl = (req) => (process.env.SITE_URL || (req.protocol + '://' + req.get('host'))).replace(/\/+$/, '');
const attr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function seoFix(html, req, name) {
  const base = baseUrl(req);
  let h = html.split(SEO_PLACEHOLDER).join(base);
  const title = (h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
  const desc = (h.match(/<meta name="description" content="([^"]*)"/i) || [])[1];
  if (title) h = h.replace(/(<meta property="og:title" content=")[^"]*"/i, '$1' + attr(title.trim()) + '"').replace(/(<meta name="twitter:title" content=")[^"]*"/i, '$1' + attr(title.trim()) + '"');
  if (desc) h = h.replace(/(<meta property="og:description" content=")[^"]*"/i, '$1' + desc + '"').replace(/(<meta name="twitter:description" content=")[^"]*"/i, '$1' + desc + '"');
  if (!/rel="canonical"/i.test(h) && name !== '404.html') h = h.replace('</head>', '<link rel="canonical" href="' + attr(base + (name === 'index.html' ? '/' : '/' + name)) + '"></head>');
  return h;
}

// Public site
app.use(async (req, res, next) => {
  try { const s = await content.settings(); if (s.maintenance === 'true') { res.status(503).set('Retry-After', '3600').type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Back soon</title><body style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 24px;color:#14201f"><h1>We will be back soon</h1><p style="color:#4d5b5a">${R.esc(s.maintenance_message || 'The website is being updated.')}</p></body>`); return; } } catch (e) { return next(e); }
  next();
});
app.get(['/', '/:name'], async (req, res, next) => {
  const name = req.params.name || 'index.html';
  if (!(await content.pageExists(name))) return next();
  res.set('Content-Security-Policy', SITE_CSP).set('Cache-Control', 'no-cache').type('html').send(seoFix(await content.page(name), req, name));
});
app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /portal/\nDisallow: /staff/\nDisallow: /verify/\nDisallow: /offer/\nDisallow: /api/\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`));
app.get('/sitemap.xml', async (req, res) => {
  const { files, custom } = await content.pageList();
  const base = baseUrl(req);
  const mod = (f) => { try { return fs.statSync(path.join(R.SITE, f)).mtime.toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const rows = files.map((f) => [f === 'index.html' ? '/' : '/' + f, mod(f)]).concat(custom.map((p) => ['/' + p.slug + '.html', new Date(p.updated_at || Date.now()).toISOString().slice(0, 10)]));
  res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows.map(([u, d]) => `  <url><loc>${R.esc(base + u)}</loc><lastmod>${d}</lastmod></url>`).join('\n') + '\n</urlset>\n');
});
app.use(express.static(R.SITE, { index: false, extensions: false, maxAge: '1h', setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }));
app.use(async (req, res, next) => {
  try { res.status(404).set('Content-Security-Policy', SITE_CSP).set('X-Robots-Tag', 'noindex').type('html').send(seoFix(await content.page('404.html'), req, '404.html')); } catch (e) { next(e); }
});
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' });
  if (err && err.type === 'entity.too.large') return res.status(413).json({ error: 'The request is too large.' });
  console.error(err); res.status(500).type('text').send('Server error');
});

const port = Number(process.env.PORT || 3000);
if (require.main === module) { require('./src/privacy').schedule(); }
if (require.main === module) require('./src/access').seed().catch((e) => console.error('role setup failed:', e.message)).then(() => app.listen(port, () => console.log(`Site: http://localhost:${port}   Admin: http://localhost:${port}/admin/`)));
module.exports = app;
