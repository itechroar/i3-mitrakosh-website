const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const { q } = require('./db');
const { wrap, audit, clean, SAFE_VALUE, EMAIL, V } = require('./util');
const content = require('./content');
const ACC = require('./access');
const R = require('./render');

const router = express.Router();
const UPLOADS = path.join(__dirname, '..', 'uploads');
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });

// Same-site check for anything that changes data.
router.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return bad(res, 'Request blocked.', 403); } catch (e) { return bad(res, 'Request blocked.', 403); } }
  next();
});

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in 15 minutes.' } });

router.post('/login', loginLimit, wrap(async (req, res) => {
  const email = clean(req.body.email, 200).trim().toLowerCase();
  const password = String(req.body.password || '');
  const r = await q('SELECT * FROM users WHERE email = $1', [email]);
  const u = r.rows[0];
  const ok = await bcrypt.compare(password, u ? u.password_hash : DUMMY_HASH);
  if (!u || !ok || !u.active) return bad(res, 'Wrong email or password.', 401);
  await new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
  req.session.user = { id: u.id, email: u.email, name: u.name, role: u.role };
  req.session.csrf = crypto.randomBytes(24).toString('hex');
  await q('UPDATE users SET last_login = now() WHERE id = $1', [u.id]);
  await audit(req, 'login');
  const lr = await ACC.role(u.role);
  res.json({ user: { ...req.session.user, role_label: lr ? lr.label : u.role, perms: lr ? lr.perms : [] }, csrf: req.session.csrf });
}));

router.get('/me', wrap(async (req, res) => {
  if (!req.session.user) return res.json({ user: null });
  const u = await ACC.user(req.session.user.id);
  if (!u || !u.active) return req.session.destroy(() => res.json({ user: null }));
  const r = await ACC.role(u.role);
  req.session.user.role = u.role;
  res.json({ user: { ...req.session.user, role_label: r ? r.label : u.role, perms: r ? r.perms : [] }, csrf: req.session.csrf });
}));

// Everything below needs a signed-in user.
router.use((req, res, next) => {
  if (!req.session.user) return bad(res, 'Please sign in.', 401);
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('x-csrf-token') !== req.session.csrf) return bad(res, 'Your session expired. Reload the page.', 403);
  next();
});
// Role check for every route below (see access.js for the table).
router.use(ACC.authorize(audit));
router.use('/wf', require('./workflow').admin);
const IDC = require('./idcard'); IDC.admin.setAudit(audit);
router.use('/idcards', IDC.admin);
router.use('/offers', require('./offers').makeRouter({ staff: false }));
router.post('/logout', wrap(async (req, res) => { await audit(req, 'logout'); req.session.destroy(() => res.json({ ok: true })); }));

router.post('/password', wrap(async (req, res) => {
  const { current, next: np } = req.body;
  if (String(np || '').length < 10) return bad(res, 'The new password needs at least 10 characters.');
  const r = await q('SELECT password_hash FROM users WHERE id = $1', [req.session.user.id]);
  if (!(await bcrypt.compare(String(current || ''), r.rows[0].password_hash))) return bad(res, 'Your current password is wrong.', 403);
  await q('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(String(np), 12), req.session.user.id]);
  await audit(req, 'password changed');
  res.json({ ok: true });
}));

// ---- Dashboard
router.get('/stats', wrap(async (req, res) => {
  const [a, b, c, d, e] = await Promise.all([
    q("SELECT count(*)::int AS n FROM submissions WHERE status = 'new'"),
    q('SELECT count(*)::int AS n FROM submissions'),
    q("SELECT to_char(d::date,'YYYY-MM-DD') AS day, coalesce(count(s.id),0)::int AS n FROM generate_series(current_date - 13, current_date, '1 day') d LEFT JOIN submissions s ON s.created_at::date = d::date GROUP BY d ORDER BY d"),
    q('SELECT (SELECT count(*) FROM text_overrides)::int AS texts, (SELECT count(*) FROM custom_sections)::int AS sections, (SELECT count(*) FROM media)::int AS media'),
    q('SELECT id, kind, name, email, status, created_at FROM submissions ORDER BY created_at DESC LIMIT 6'),
  ]);
  res.json({ newCount: a.rows[0].n, total: b.rows[0].n, days: c.rows, ...d.rows[0], recent: e.rows });
}));

// ---- Inbox
router.get('/submissions', wrap(async (req, res) => {
  const status = ['new', 'in_progress', 'done', 'spam'].includes(req.query.status) ? req.query.status : null;
  const term = clean(req.query.q, 100).trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1), per = 25;
  const where = [], args = [];
  if (status) { args.push(status); where.push(`status = $${args.length}`); }
  if (term) { args.push('%' + term.replace(/[%_\\]/g, '\\$&') + '%'); where.push(`(name ILIKE $${args.length} OR email ILIKE $${args.length} OR subject ILIKE $${args.length} OR fields::text ILIKE $${args.length})`); }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = (await q(`SELECT count(*)::int AS n FROM submissions ${w}`, args)).rows[0].n;
  const rows = (await q(`SELECT * FROM submissions ${w} ORDER BY created_at DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, args)).rows;
  res.json({ rows, total, page, pages: Math.max(1, Math.ceil(total / per)) });
}));

const csvCell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
router.get('/submissions.csv', wrap(async (req, res) => {
  const rows = (await q('SELECT * FROM submissions ORDER BY created_at DESC')).rows;
  const head = ['ID', 'Date', 'Type', 'Subject', 'Name', 'Email', 'Phone', 'Status', 'Notes', 'Details'];
  const out = [head.map(csvCell).join(',')].concat(rows.map((r) => [r.id, r.created_at.toISOString(), r.kind, r.subject, r.name, r.email, r.phone, r.status, r.notes, Object.entries(r.fields).map(([k, v]) => k + ': ' + v).join(' | ')].map(csvCell).join(',')));
  res.set('Content-Type', 'text/csv; charset=utf-8').set('Content-Disposition', 'attachment; filename="requests.csv"').send('﻿' + out.join('\r\n'));
}));

router.patch('/submissions/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const sets = [], args = [];
  if (req.body.status !== undefined) { if (!['new', 'in_progress', 'done', 'spam'].includes(req.body.status)) return bad(res, 'Unknown status.'); args.push(req.body.status); sets.push(`status = $${args.length}`); }
  if (req.body.notes !== undefined) { args.push(clean(req.body.notes, 4000)); sets.push(`notes = $${args.length}`); }
  if (!sets.length) return bad(res, 'Nothing to change.');
  args.push(id);
  const r = await q(`UPDATE submissions SET ${sets.join(', ')} WHERE id = $${args.length} RETURNING *`, args);
  if (!r.rows[0]) return bad(res, 'Not found.', 404);
  await audit(req, 'request updated', '#' + id);
  res.json(r.rows[0]);
}));
router.delete('/submissions/:id', wrap(async (req, res) => {
  await q('DELETE FROM submissions WHERE id = $1', [parseInt(req.params.id, 10)]);
  await audit(req, 'request deleted', '#' + req.params.id);
  res.json({ ok: true });
}));

// ---- Pages: text, SEO, sections
const pageName = (req, res) => { const n = String(req.params.file); if (!R.isPage(n)) { bad(res, 'Unknown page.', 404); return null; } return n; };

router.get('/pages', wrap(async (req, res) => {
  const order = (f) => (f === 'index.html' ? 0 : f === '404.html' ? 2 : 1);
  const own = R.listPages().sort((x, y) => order(x) - order(y) || x.localeCompare(y)).map((f) => ({ file: f, title: R.describe(f).title, custom: false }));
  const extra = (await q('SELECT slug, title, published FROM custom_pages ORDER BY created_at')).rows.map((r) => ({ file: r.slug + '.html', title: r.title, custom: true, published: r.published }));
  res.json(own.concat(extra));
}));
// ---- SEO check: what a search engine sees on each page, with plain fixes
const cheerio = require('cheerio');
router.get('/seo', wrap(async (req, res) => {
  const content = require('./content');
  const { files, custom } = await content.pageList();
  const names = files.concat(custom.map((p) => p.slug + '.html'));
  const out = [];
  for (const f of names) {
    let html; try { html = await content.page(f); } catch (e) { continue; }
    const $ = cheerio.load(html);
    const title = $('title').first().text().trim(), desc = ($('meta[name="description"]').attr('content') || '').trim();
    const h1 = $('h1').length, noAlt = $('img').filter((i, el) => !$(el).attr('alt') && $(el).attr('alt') !== '').length;
    const words = $('main, #site').first().text().replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
    const issues = [];
    if (title.length < 20 || title.length > 65) issues.push({ level: 'fix', text: 'Title is ' + title.length + ' characters. Aim for 20 to 65.' });
    if (desc.length < 70 || desc.length > 165) issues.push({ level: 'fix', text: 'Description is ' + desc.length + ' characters. Aim for 70 to 165.' });
    if (h1 !== 1) issues.push({ level: 'fix', text: h1 + ' main headings (h1). A page needs exactly one.' });
    if (noAlt) issues.push({ level: 'fix', text: noAlt + ' image(s) have no alt text. Describe each one.' });
    if (words < 150) issues.push({ level: 'tip', text: 'Only ' + words + ' words. Pages with more helpful text tend to rank better.' });
    if (!$('link[rel="canonical"]').length) issues.push({ level: 'tip', text: 'No canonical address is set.' });
    if (!$('script[type="application/ld+json"]').length) issues.push({ level: 'tip', text: 'No structured data (JSON-LD) on this page.' });
    out.push({ file: f, title, description: desc, words, issues, ok: !issues.some((i) => i.level === 'fix') });
  }
  res.json({ pages: out, sitemap: '/sitemap.xml', robots: '/robots.txt', passed: out.filter((p) => p.ok).length, total: out.length });
}));
router.get('/pages/:file', wrap(async (req, res) => {
  const fileName = String(req.params.file);
  if (!R.isPage(fileName)) {
    const cp = (await q('SELECT * FROM custom_pages WHERE slug = $1', [fileName.replace(/\.html$/, '')])).rows[0];
    if (!cp || !/\.html$/.test(fileName)) return bad(res, 'Unknown page.', 404);
    const cs = (await q('SELECT * FROM custom_sections WHERE page = $1 ORDER BY position, id', [fileName])).rows;
    return res.json({ file: fileName, custom: true, page: cp, defaults: { title: cp.title, description: cp.description }, meta: { title: '', description: '' }, texts: [], sections: [], customs: cs, order: [] });
  }
  const n = fileName;
  const d = R.describe(n);
  const [ov, meta, hid, cs] = await Promise.all([
    q("SELECT page, original, replacement FROM text_overrides WHERE page IN ($1,'*')", [n]),
    q('SELECT title, description FROM page_meta WHERE page = $1', [n]),
    q('SELECT heading FROM hidden_sections WHERE page = $1', [n]),
    q('SELECT * FROM custom_sections WHERE page = $1 ORDER BY position, id', [n]),
  ]);
  const savedOrder = (await q('SELECT headings FROM section_order WHERE page = $1', [n])).rows[0];
  const own = new Map(), all = new Map();
  for (const r of ov.rows) (r.page === '*' ? all : own).set(r.original, r.replacement);
  const hidden = new Set(hid.rows.map((r) => r.heading));
  res.json({
    file: n, defaults: { title: d.title, description: d.description }, meta: meta.rows[0] || { title: '', description: '' },
    texts: d.texts.map((t) => ({ ...t, replacement: own.has(t.text) ? own.get(t.text) : (all.has(t.text) ? all.get(t.text) : null), scope: own.has(t.text) ? 'page' : (all.has(t.text) ? 'all' : null) })),
    sections: orderSections(d.sections, savedOrder ? savedOrder.headings : []).map((h) => ({ heading: h, hidden: hidden.has(h) })),
    customs: cs.rows, order: savedOrder ? savedOrder.headings : [],
  });
}));
function orderSections(list, saved) {
  if (!saved || !saved.length) return list;
  const known = list.filter((h) => saved.includes(h)).sort((a, b) => saved.indexOf(a) - saved.indexOf(b));
  let i = 0;
  return list.map((h) => (saved.includes(h) ? known[i++] : h));
}
router.put('/pages/:file/order', wrap(async (req, res) => {
  const n = pageName(req, res); if (!n) return;
  const all = R.describe(n).sections;
  const list = (Array.isArray(req.body.headings) ? req.body.headings : []).map((h) => R.norm(clean(h, 300)));
  if (list.length !== all.length || list.some((h) => !all.includes(h)) || new Set(list).size !== list.length) return bad(res, 'The list of sections does not match this page.');
  await q('INSERT INTO section_order (page, headings) VALUES ($1,$2) ON CONFLICT (page) DO UPDATE SET headings = EXCLUDED.headings', [n, JSON.stringify(list)]);
  content.invalidate(); await audit(req, 'sections reordered', n);
  res.json({ ok: true });
}));
router.delete('/pages/:file/order', wrap(async (req, res) => {
  const n = pageName(req, res); if (!n) return;
  await q('DELETE FROM section_order WHERE page = $1', [n]);
  content.invalidate(); await audit(req, 'section order reset', n);
  res.json({ ok: true });
}));
router.put('/pages/:file/text', wrap(async (req, res) => {
  const n = pageName(req, res); if (!n) return;
  const original = R.norm(clean(req.body.original, 2000));
  const replacement = clean(req.body.replacement, 2000);
  const scope = req.body.all ? '*' : n;
  if (!original) return bad(res, 'Missing text.');
  // Reject if the text is not on this page, so only real text can be targeted.
  if (!R.describe(n).texts.some((t) => t.text === original)) return bad(res, 'That text is not on this page.');
  if (req.body.revert || replacement === '' || replacement === original) {
    await q("DELETE FROM text_overrides WHERE original = $1 AND page IN ($2, '*')", [original, n]);
  } else {
    await q('INSERT INTO text_overrides (page, original, replacement) VALUES ($1,$2,$3) ON CONFLICT (page, original) DO UPDATE SET replacement = EXCLUDED.replacement, updated_at = now()', [scope, original, replacement]);
  }
  content.invalidate();
  await audit(req, 'text edited', n + ': ' + original.slice(0, 60));
  res.json({ ok: true });
}));
router.put('/pages/:file/meta', wrap(async (req, res) => {
  const n = pageName(req, res); if (!n) return;
  await q('INSERT INTO page_meta (page, title, description) VALUES ($1,$2,$3) ON CONFLICT (page) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description', [n, clean(req.body.title, 200), clean(req.body.description, 400)]);
  content.invalidate(); await audit(req, 'SEO edited', n);
  res.json({ ok: true });
}));
router.put('/pages/:file/hidden', wrap(async (req, res) => {
  const n = pageName(req, res); if (!n) return;
  const heading = R.norm(clean(req.body.heading, 300));
  if (!R.describe(n).sections.includes(heading)) return bad(res, 'That section is not on this page.');
  if (req.body.hidden) await q('INSERT INTO hidden_sections (page, heading) VALUES ($1,$2) ON CONFLICT DO NOTHING', [n, heading]);
  else await q('DELETE FROM hidden_sections WHERE page = $1 AND heading = $2', [n, heading]);
  content.invalidate(); await audit(req, req.body.hidden ? 'section hidden' : 'section shown', n + ': ' + heading);
  res.json({ ok: true });
}));

// ---- Custom sections
const IMG = /^\/uploads\/[A-Za-z0-9._-]+$/;
async function readSection(body) {
  const kind = ['text', 'cards', 'rows', 'faq'].includes(body.kind) ? body.kind : null;
  const heading = clean(body.heading, 200).trim();
  if (!kind) return { error: 'Choose a section type.' };
  if (!heading) return { error: 'Add a heading.' };
  if (!R.isPage(String(body.page)) && !(await q('SELECT 1 FROM custom_pages WHERE slug = $1', [String(body.page).replace(/\.html$/, '')])).rows[0]) return { error: 'Unknown page.' };
  const items = (Array.isArray(body.items) ? body.items : []).slice(0, 60).map((i) => ({
    title: clean(i.title, 200), text: clean(i.text, 2000), image: IMG.test(String(i.image || '')) ? i.image : '',
  })).filter((i) => i.title || i.text);
  return { v: { page: String(body.page), after: clean(body.after_heading, 300), kind, heading, intro: clean(body.intro, 600), items, position: parseInt(body.position, 10) || 0, visible: body.visible !== false } };
}
router.post('/sections', wrap(async (req, res) => {
  const { v, error } = await readSection(req.body); if (error) return bad(res, error);
  const r = await q('INSERT INTO custom_sections (page, after_heading, kind, heading, intro, items, position, visible) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *', [v.page, v.after, v.kind, v.heading, v.intro, JSON.stringify(v.items), v.position, v.visible]);
  content.invalidate(); await audit(req, 'section added', v.page + ': ' + v.heading);
  res.json(r.rows[0]);
}));
router.put('/sections/:id', wrap(async (req, res) => {
  const { v, error } = await readSection(req.body); if (error) return bad(res, error);
  const r = await q('UPDATE custom_sections SET page=$1, after_heading=$2, kind=$3, heading=$4, intro=$5, items=$6, position=$7, visible=$8 WHERE id=$9 RETURNING *', [v.page, v.after, v.kind, v.heading, v.intro, JSON.stringify(v.items), v.position, v.visible, parseInt(req.params.id, 10)]);
  if (!r.rows[0]) return bad(res, 'Not found.', 404);
  content.invalidate(); await audit(req, 'section edited', v.page + ': ' + v.heading);
  res.json(r.rows[0]);
}));
router.delete('/sections/:id', wrap(async (req, res) => {
  await q('DELETE FROM custom_sections WHERE id = $1', [parseInt(req.params.id, 10)]);
  content.invalidate(); await audit(req, 'section deleted', '#' + req.params.id);
  res.json({ ok: true });
}));

// ---- New pages
const RESERVED = new Set(['admin', 'api', 'uploads', 'healthz', 'index', 'robots', 'sitemap', 'logo', 'images', 'static']);
const slugify = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
router.post('/custom-pages', wrap(async (req, res) => {
  const title = clean(req.body.title, 120).trim();
  if (!title) return bad(res, 'Add a page title.');
  const slug = slugify(req.body.slug || title);
  if (slug.length < 2) return bad(res, 'The address needs at least 2 letters or digits.');
  if (RESERVED.has(slug) || R.isPage(slug + '.html')) return bad(res, 'That address is already used by the site. Choose another.');
  try {
    const r = await q('INSERT INTO custom_pages (slug, title, subtitle, description, published, in_footer) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [slug, title, clean(req.body.subtitle, 300), clean(req.body.description, 400), req.body.published !== false, !!req.body.in_footer]);
    content.invalidate(); await audit(req, 'page created', slug);
    res.json(r.rows[0]);
  } catch (e) { if (e.code === '23505') return bad(res, 'A page with that address already exists.', 409); throw e; }
}));
router.put('/custom-pages/:slug', wrap(async (req, res) => {
  const title = clean(req.body.title, 120).trim();
  if (!title) return bad(res, 'Add a page title.');
  const r = await q('UPDATE custom_pages SET title=$1, subtitle=$2, description=$3, published=$4, in_footer=$5 WHERE slug=$6 RETURNING *', [title, clean(req.body.subtitle, 300), clean(req.body.description, 400), req.body.published !== false, !!req.body.in_footer, String(req.params.slug)]);
  if (!r.rows[0]) return bad(res, 'Not found.', 404);
  content.invalidate(); await audit(req, 'page edited', req.params.slug);
  res.json(r.rows[0]);
}));
router.delete('/custom-pages/:slug', wrap(async (req, res) => {
  const slug = String(req.params.slug);
  await q('DELETE FROM custom_sections WHERE page = $1', [slug + '.html']);
  await q('DELETE FROM custom_pages WHERE slug = $1', [slug]);
  content.invalidate(); await audit(req, 'page deleted', slug);
  res.json({ ok: true });
}));

// ---- Company details
router.get('/company', wrap(async (req, res) => {
  const set = new Map((await q('SELECT original, replacement FROM global_values')).rows.map((r) => [r.original, r.replacement]));
  res.json(content.companyOriginals().map((o) => ({ original: o, replacement: set.get(o) || '' })));
}));
router.put('/company', wrap(async (req, res) => {
  const original = String(req.body.original || '');
  const replacement = clean(req.body.replacement, 200).trim();
  if (!content.companyOriginals().includes(original)) return bad(res, 'Unknown item.');
  if (!SAFE_VALUE.test(replacement)) return bad(res, 'Do not use these characters: < > " \' ` \\ &  (write "and" instead of &).');
  if (/@/.test(original) && replacement && !EMAIL.test(replacement)) return bad(res, 'Enter a valid email address.');
  if (!replacement) await q('DELETE FROM global_values WHERE original = $1', [original]);
  else await q('INSERT INTO global_values (original, replacement) VALUES ($1,$2) ON CONFLICT (original) DO UPDATE SET replacement = EXCLUDED.replacement, updated_at = now()', [original, replacement]);
  content.invalidate(); await audit(req, 'company detail edited', original.slice(0, 60));
  res.json({ ok: true });
}));

// ---- Media
const TYPES = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({ destination: UPLOADS, filename: (req, f, cb) => cb(null, crypto.randomBytes(12).toString('hex') + (TYPES[f.mimetype] || '.bin')) }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, f, cb) => (TYPES[f.mimetype] ? cb(null, true) : cb(new Error('Only PNG, JPG, WebP and GIF images are allowed.'))),
});
function magicOk(file) {
  const b = Buffer.alloc(12); const fd = fs.openSync(file, 'r'); fs.readSync(fd, b, 0, 12, 0); fs.closeSync(fd);
  return (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0xff && b[1] === 0xd8) || b.toString('ascii', 0, 3) === 'GIF' || (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');
}
router.get('/media', wrap(async (req, res) => res.json((await q('SELECT * FROM media ORDER BY created_at DESC')).rows.map((m) => ({ ...m, url: '/uploads/' + m.filename })))));
router.post('/media', (req, res, next) => upload.single('file')(req, res, (err) => (err ? bad(res, err.code === 'LIMIT_FILE_SIZE' ? 'The image is larger than 5 MB.' : err.message) : next())), wrap(async (req, res) => {
  if (!req.file) return bad(res, 'Choose an image.');
  if (!magicOk(req.file.path)) { fs.unlinkSync(req.file.path); return bad(res, 'That file is not a real image.'); }
  const r = await q('INSERT INTO media (filename, original, mime, size, uploaded_by) VALUES ($1,$2,$3,$4,$5) RETURNING *', [req.file.filename, clean(req.file.originalname, 200), req.file.mimetype, req.file.size, req.session.user.id]);
  await audit(req, 'image uploaded', req.file.originalname);
  res.json({ ...r.rows[0], url: '/uploads/' + r.rows[0].filename });
}));
router.delete('/media/:id', wrap(async (req, res) => {
  const r = await q('DELETE FROM media WHERE id = $1 RETURNING filename', [parseInt(req.params.id, 10)]);
  if (r.rows[0]) { try { fs.unlinkSync(path.join(UPLOADS, path.basename(r.rows[0].filename))); } catch (e) {} }
  await audit(req, 'image deleted', r.rows[0] ? r.rows[0].filename : '');
  res.json({ ok: true });
}));

// ---- Users (administrators only)
// Data Principal requests (DPDP Act 2023): access/export and erasure by email address.
const PRIV = require('./privacy');
router.get('/privacy/export', wrap(async (req, res) => {
  const email = clean(req.query.email, 200).trim().toLowerCase();
  if (!EMAIL.test(email)) return bad(res, V.email(email).error);
  const rows = await PRIV.exportFor(email); await audit(req, 'privacy export', email);
  res.set('Content-Disposition', 'attachment; filename="personal-data-request.json"').json({ email, exported_at: new Date().toISOString(), records: rows });
}));
router.post('/privacy/erase', wrap(async (req, res) => {
  const email = clean(req.body.email, 200).trim().toLowerCase();
  if (!EMAIL.test(email)) return bad(res, V.email(email).error);
  const n = await PRIV.eraseFor(email); await audit(req, 'privacy erase', email + ' (' + n + ' records)');
  res.json({ ok: true, removed: n });
}));
router.post('/privacy/purge', wrap(async (req, res) => { const r = await PRIV.purge(); await audit(req, 'retention purge', JSON.stringify(r)); res.json({ ok: true, ...r }); }));

// ---- Users and roles
const roleList = async () => (await q('SELECT r.key, r.label, r.description, r.perms, r.system, (SELECT count(*)::int FROM users u WHERE u.role = r.key) AS users FROM roles r ORDER BY r.system DESC, r.label')).rows;
// Someone with "manage users" may only hand out roles that are no stronger than their own.
const canGive = (req, roleRow) => !!roleRow && ACC.covers(req.perms, roleRow.perms);
const adminsLeft = async (exceptId) => (await q("SELECT count(*)::int AS n FROM users u JOIN roles r ON r.key = u.role WHERE u.active AND '*' = ANY(r.perms) AND u.id <> $1", [exceptId])).rows[0].n;
router.get('/users', wrap(async (req, res) => {
  const rows = (await q('SELECT u.id, u.email, u.name, u.role, r.label AS role_label, u.active, u.created_at, u.last_login FROM users u LEFT JOIN roles r ON r.key = u.role ORDER BY u.id')).rows;
  res.json(rows);
}));
router.post('/users', wrap(async (req, res) => {
  const email = clean(req.body.email, 200).trim().toLowerCase(), name = clean(req.body.name, 100).trim();
  if (!V.name(name).ok) return bad(res, V.name(name).error);
  if (!EMAIL.test(email)) return bad(res, V.email(email).error);
  if (String(req.body.password || '').length < 10) return bad(res, 'The password needs at least 10 characters.');
  const rr = await ACC.role(String(req.body.role || 'editor'));
  if (!rr) return bad(res, 'Choose a role.');
  if (!canGive(req, rr)) return bad(res, 'You cannot give a role with more access than your own.', 403);
  try {
    const r = await q('INSERT INTO users (email, name, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, email, name, role, active', [email, name, await bcrypt.hash(String(req.body.password), 12), rr.key]);
    await audit(req, 'user added', email + ' as ' + rr.key); res.json(r.rows[0]);
  } catch (e) { if (e.code === '23505') return bad(res, 'A user with that email already exists.', 409); throw e; }
}));
router.put('/users/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const cur = (await q('SELECT * FROM users WHERE id = $1', [id])).rows[0];
  if (!cur) return bad(res, 'Not found.', 404);
  const curRole = await ACC.role(cur.role);
  if (!canGive(req, curRole || { perms: ['*'] })) return bad(res, 'You cannot change a user who has more access than you.', 403);
  const newKey = req.body.role === undefined ? cur.role : String(req.body.role);
  const nr = await ACC.role(newKey);
  if (!nr) return bad(res, 'Choose a role.');
  if (newKey !== cur.role && !canGive(req, nr)) return bad(res, 'You cannot give a role with more access than your own.', 403);
  const active = req.body.active === undefined ? cur.active : !!req.body.active;
  if (id === req.session.user.id && (!active || newKey !== cur.role)) return bad(res, 'You cannot change your own role or disable your own account.');
  if ((!active || newKey !== cur.role) && curRole && curRole.perms.includes('*') && cur.active && (await adminsLeft(id)) < 1) return bad(res, 'At least one active administrator must remain.');
  const name = clean(req.body.name || cur.name, 100).trim();
  if (!V.name(name).ok) return bad(res, V.name(name).error);
  let hash = cur.password_hash;
  if (req.body.password) { if (String(req.body.password).length < 10) return bad(res, 'The password needs at least 10 characters.'); hash = await bcrypt.hash(String(req.body.password), 12); }
  await q('UPDATE users SET name=$1, role=$2, active=$3, password_hash=$4 WHERE id=$5', [name, newKey, active, hash, id]);
  ACC.clear();
  await audit(req, 'user edited', cur.email + (newKey !== cur.role ? ' role ' + cur.role + ' to ' + newKey : '') + (active !== cur.active ? (active ? ' enabled' : ' disabled') : ''));
  res.json({ ok: true });
}));
router.delete('/users/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (id === req.session.user.id) return bad(res, 'You cannot delete your own account.');
  const cur = (await q('SELECT * FROM users WHERE id = $1', [id])).rows[0];
  if (!cur) return bad(res, 'Not found.', 404);
  const curRole = await ACC.role(cur.role);
  if (!canGive(req, curRole || { perms: ['*'] })) return bad(res, 'You cannot delete a user who has more access than you.', 403);
  if (curRole && curRole.perms.includes('*') && cur.active && (await adminsLeft(id)) < 1) return bad(res, 'At least one active administrator must remain.');
  await q('DELETE FROM users WHERE id = $1', [id]); ACC.clear(); await audit(req, 'user deleted', cur.email);
  res.json({ ok: true });
}));

router.get('/roles', wrap(async (req, res) => res.json({ roles: await roleList(), catalog: ACC.CATALOG.map((g) => ({ group: g.group, perms: g.perms.map(([key, label]) => ({ key, label })) })), mine: req.perms })));
function roleBody(req) {
  const label = clean(req.body.label, 60).trim(), description = clean(req.body.description, 200).trim();
  const perms = ACC.normalise((Array.isArray(req.body.perms) ? req.body.perms : []).filter((p) => p !== '*'));
  return { label, description, perms };
}
router.post('/roles', wrap(async (req, res) => {
  const { label, description, perms } = roleBody(req);
  if (label.length < 2) return bad(res, 'Give the role a name.');
  if (!V.noMarkup(label) || !V.noMarkup(description)) return bad(res, 'Remove HTML from the name or description.');
  const key = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  if (key.length < 2) return bad(res, 'Use letters or numbers in the name.');
  if (!ACC.covers(req.perms, perms)) return bad(res, 'You cannot give a role permissions you do not have yourself.', 403);
  try { await q('INSERT INTO roles (key, label, description, perms) VALUES ($1,$2,$3,$4)', [key, label, description, perms]); }
  catch (e) { if (e.code === '23505') return bad(res, 'A role with that name already exists.', 409); throw e; }
  ACC.clear(); await audit(req, 'role created', key + ': ' + perms.join(', ')); res.json({ ok: true, key });
}));
router.put('/roles/:key', wrap(async (req, res) => {
  const cur = await ACC.role(req.params.key);
  if (!cur) return bad(res, 'Not found.', 404);
  if (cur.system) return bad(res, 'Built-in roles cannot be changed. Copy it into a new role instead.', 403);
  const { label, description, perms } = roleBody(req);
  if (label.length < 2) return bad(res, 'Give the role a name.');
  if (!V.noMarkup(label) || !V.noMarkup(description)) return bad(res, 'Remove HTML from the name or description.');
  if (!ACC.covers(req.perms, perms) || !ACC.covers(req.perms, cur.perms)) return bad(res, 'You cannot give or change permissions you do not have yourself.', 403);
  await q('UPDATE roles SET label=$2, description=$3, perms=$4 WHERE key=$1', [cur.key, label, description, perms]);
  ACC.clear(); await audit(req, 'role edited', cur.key + ': ' + perms.join(', ')); res.json({ ok: true });
}));
router.delete('/roles/:key', wrap(async (req, res) => {
  const cur = await ACC.role(req.params.key);
  if (!cur) return bad(res, 'Not found.', 404);
  if (cur.system) return bad(res, 'Built-in roles cannot be deleted.', 403);
  if (!ACC.covers(req.perms, cur.perms)) return bad(res, 'You cannot delete a role with more access than you.', 403);
  const n = (await q('SELECT count(*)::int AS n FROM users WHERE role = $1', [cur.key])).rows[0].n;
  if (n) return bad(res, n + ' user(s) still have this role. Move them to another role first.', 409);
  await q('DELETE FROM roles WHERE key = $1', [cur.key]); ACC.clear(); await audit(req, 'role deleted', cur.key); res.json({ ok: true });
}));

// ---- Settings and activity (administrators only)
const SETTING_KEYS = ['notify_email', 'maintenance', 'maintenance_message', 'captcha', 'portal_grace_days'];
const mail = require('./mail');
router.get('/settings', wrap(async (req, res) => {
  const s = Object.fromEntries((await q('SELECT key, value FROM settings')).rows.map((r) => [r.key, r.value]));
  res.json({ notify_email: s.notify_email || '', maintenance: s.maintenance === 'true', maintenance_message: s.maintenance_message || '', captcha: s.captcha !== 'false', portal_grace_days: Number(s.portal_grace_days) || 0, smtp: mail.configured() });
}));
router.put('/settings', wrap(async (req, res) => {
  const v = { notify_email: clean(req.body.notify_email, 200).trim(), maintenance: req.body.maintenance ? 'true' : 'false', maintenance_message: clean(req.body.maintenance_message, 400), captcha: req.body.captcha === false ? 'false' : 'true', portal_grace_days: String(Math.min(365, Math.max(0, parseInt(req.body.portal_grace_days, 10) || 0))) };
  if (v.notify_email && !EMAIL.test(v.notify_email)) return bad(res, 'Enter a valid email address for notifications.');
  for (const k of SETTING_KEYS) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', [k, v[k]]);
  content.invalidate(); await audit(req, 'settings changed');
  res.json({ ok: true });
}));
router.post('/settings/test-email', wrap(async (req, res) => {
  const to = clean(req.body.to, 200).trim();
  if (!EMAIL.test(to)) return bad(res, 'Enter a valid email address to send the test to.');
  try { await mail.sendTest(to); await audit(req, 'test email sent', to); res.json({ ok: true }); }
  catch (e) { bad(res, 'Could not send: ' + String(e.message).slice(0, 200), 502); }
}));

// ---- Design (administrators only)
const THEME_KEYS = ['theme_primary', 'theme_accent', 'font_pair', 'custom_css'];
router.get('/design', wrap(async (req, res) => {
  const s = Object.fromEntries((await q('SELECT key, value FROM settings')).rows.map((r) => [r.key, r.value]));
  res.json({ primary: s.theme_primary || '', accent: s.theme_accent || '', font_pair: s.font_pair || 'modern', custom_css: s.custom_css || '', defaults: { primary: '#1f5a8a', accent: '#c4601f' }, fonts: Object.entries(R.FONT_PAIRS).map(([k, v]) => ({ key: k, label: v.label })) });
}));
router.put('/design', wrap(async (req, res) => {
  const primary = String(req.body.primary || '').trim(), accent = String(req.body.accent || '').trim();
  if (primary && !R.HEX.test(primary)) return bad(res, 'The main colour must look like #1f5a8a.');
  if (accent && !R.HEX.test(accent)) return bad(res, 'The accent colour must look like #c4601f.');
  const font = R.FONT_PAIRS[req.body.font_pair] ? req.body.font_pair : 'modern';
  const css = clean(req.body.custom_css, 8000);
  const vals = { theme_primary: primary, theme_accent: accent, font_pair: font, custom_css: css };
  for (const k of THEME_KEYS) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', [k, vals[k]]);
  content.invalidate(); await audit(req, 'design changed');
  res.json({ ok: true });
}));
router.get('/activity', wrap(async (req, res) => res.json((await q('SELECT id, user_email, action, detail, created_at FROM audit_log ORDER BY id DESC LIMIT 200')).rows)));


// ---- exit and clearance (administrators only)
const EX = require('./exitdocs');
const dateOrNull = (v) => (EX.isDate(v) ? v : null);
async function exitState(eid) {
  const c = (await q('SELECT * FROM exit_case WHERE id = $1', [eid])).rows[0] || {};
  const reg = c.reg || {};
  const kase = { employee_name: c.employee_name || '', employee_id: c.employee_id || '', designation: c.designation || '', company: c.company || '', joining_date: c.joining_date || '', resignation_date: c.resignation_date || '', last_working_day: c.last_working_day || '', notes: c.notes || '' };
  const registration = { status: c.reg_status || 'none', number: c.reg_no || '', submitted_at: c.submitted_at || null, values: reg, numbers: { registration: c.reg_no || '', id: c.id_no || '' } };
  const clr = {}; (await q('SELECT * FROM exit_clearance WHERE emp_id = $1', [eid])).rows.forEach((r) => { clr[r.item_key] = r; });
  const held = Array.isArray(reg.assets_held) ? reg.assets_held : [];
  const clearance = EX.CLEARANCE.map((d) => { const x = clr[d.key] || {}; const am = EX.ASSET_MAP[d.key]; return { ...d, held: am ? am.some((a) => held.includes(a)) : null, status: x.status || 'pending', cleared_on: x.cleared_on || '', remarks: x.remarks || '', updated_by: x.updated_by || '', updated_at: x.updated_at || null }; });
  const cleared = clearance.filter((x) => x.status !== 'pending').length;
  const ten = EX.tenure(kase.joining_date, kase.last_working_day || null);
  const saved = {}; (await q('SELECT * FROM exit_docs WHERE emp_id = $1', [eid])).rows.forEach((r) => { saved[r.doc_key] = r; });
  const facts = (key) => {
    const f = []; const add = (l, v) => { if (v) f.push({ label: l, value: String(v) }); };
    const bank = reg.bank_name ? reg.bank_name + (reg.account_last4 ? ' ••••' + reg.account_last4 : '') : '';
    if (key === 'relieving-letter') { add('Designation', kase.designation); add('Service', kase.joining_date && kase.last_working_day ? kase.joining_date + ' to ' + kase.last_working_day : ''); add('Notice', reg.notice_option); }
    if (key === 'experience-letter') { add('Designation', kase.designation); add('Department', reg.department); add('Tenure', ten && ten.text); }
    if (key === 'fnf-settlement') { add('Salary account', bank); add('IFSC', reg.ifsc); add('Notice arrangement', reg.notice_option); }
    if (key === 'form-16' || key === 'form-12bb') add('PAN on file', EX.mask(reg.pan));
    if (key === 'form-12bb') add('Tax regime', reg.tax_regime);
    if (key === 'pf-documents') { add('UAN on file', EX.mask(reg.uan)); add('Joined', kase.joining_date); add('Left', kase.last_working_day); }
    if (key === 'gratuity') { add('Service', ten && ten.text); add('Eligibility', ten ? (ten.eligible ? 'Eligible (5 or more years)' : 'Not eligible yet (needs 5 years)') : ''); }
    if (key === 'leave-encashment') add('Leave balance (estimate)', reg.leave_balance_days !== '' && reg.leave_balance_days != null ? reg.leave_balance_days + ' days' : '');
    if (key === 'health-insurance') add('Your choice', reg.health_insurance_option);
    if (['relieving-letter', 'experience-letter', 'form-16'].includes(key)) add('Send by', reg.docs_delivery);
    if (key === 'no-dues') add('Clearance', cleared + ' of ' + clearance.length + ' items signed off');
    if (key === 'nda-noncompete') { add('Client or project', reg.client_project); add('Notice arrangement', reg.notice_option); }
    if (['payslips', 'leave-encashment', 'health-insurance', 'bonus-letters'].includes(key)) add('Employee code', kase.employee_id);
    return f;
  };
  const docs = EX.DOCS.map((d, i) => {
    const s = saved[d.key] || {};
    const checks = d.checks.map((_, n) => !!(Array.isArray(s.checks) && s.checks[n]));
    return { key: d.key, no: i + 1, cat: d.cat, cat_label: EX.CATS[d.cat], issuer: d.issuer, title: d.title, purpose: d.purpose, when: d.when, optional: d.optional || '', check_labels: d.checks, checks,
      status: s.status || 'not_started', received_on: s.received_on || '', reference: s.reference || '', notes: s.notes || '',
      due: EX.dueDate(d, kase.last_working_day), facts: facts(d.key), not_eligible: d.key === 'gratuity' && !!ten && !ten.eligible, updated_at: s.updated_at || null, updated_by: s.updated_by || '' };
  });
  const ef = {}; (await q('SELECT * FROM emp_file WHERE emp_id = $1', [eid])).rows.forEach((r) => { ef[r.item_key] = r; });
  const file = { groups: EX.EMPFILE_GROUPS, items: EX.EMPFILE.map((d) => { const x = ef[d.key] || {}; return { key: d.key, group: d.group, title: d.title, detail: d.detail, status: x.status || 'pending', ready_on: x.ready_on || '', taken_on: x.taken_on || '', reference: x.reference || '', notes: x.notes || '', attachment: x.stored_name ? { name: x.file_name, mime: x.mime, size: x.size } : null, sent_to: x.sent_to || '', sent_at: x.sent_at || null, updated_by: x.updated_by || '' }; }) };
  const portal = { status: c.account_status || 'none', registered_via: c.registered_via || 'admin', last_login: c.last_portal_login || null,
    invite: c.invite_token ? { token: c.invite_token, expires_at: c.invite_expires || null, expired: !!(c.invite_expires && new Date(c.invite_expires) < new Date()) } : null, used_at: c.invite_used_at || null };
  const access = EX.accessWindow(c, Number(((await q("SELECT value FROM settings WHERE key = 'portal_grace_days'")).rows[0] || {}).value) || 0);
  const nreq = (await q(NREQ + ' WHERE r.emp_id = $1 ORDER BY r.created_at DESC LIMIT 10', [eid])).rows;
  const role = await require('./itroles').forEmployee(c);
  return { id: eid, role, portal, access, notice_requests: nreq, case: kase, registration, form: EX.SECTIONS, tenure: ten, categories: EX.CATS, docs, clearance, file };
}
router.param('eid', (req, res, next, v) => {
  if (!/^\d{1,9}$/.test(v)) return bad(res, 'Unknown employee.', 404);
  q('SELECT 1 FROM exit_case WHERE id = $1', [Number(v)]).then((r) => { if (!r.rows.length) return bad(res, 'Unknown employee.', 404); req.eid = Number(v); next(); }).catch(next);
});
router.get('/exit/employees', wrap(async (req, res) => {
  const cases = (await q('SELECT id, employee_name, employee_id, designation, last_working_day, reg_status, reg_no, id_no, reg->>\'department\' AS department, account_status, registered_via, submitted_at, invite_token, invite_expires, last_portal_login FROM exit_case ORDER BY id DESC')).rows;
  const cnt = async (sql) => { const m = {}; (await q(sql)).rows.forEach((r) => { m[r.emp_id] = Number(r.n); }); return m; };
  const taken = await cnt("SELECT emp_id, count(*) n FROM emp_file WHERE status = 'taken' GROUP BY emp_id");
  const rdy = await cnt("SELECT emp_id, count(*) n FROM emp_file WHERE status = 'ready' GROUP BY emp_id");
  const na = await cnt("SELECT emp_id, count(*) n FROM emp_file WHERE status = 'na' GROUP BY emp_id");
  const clr = await cnt("SELECT emp_id, count(*) n FROM exit_clearance WHERE status <> 'pending' GROUP BY emp_id");
  res.json(cases.map((c) => ({ id: c.id, name: c.employee_name, code: c.employee_id, designation: c.designation, department: c.department || '', last_working_day: c.last_working_day || '', status: c.reg_status, registration_no: c.reg_no, id_no: c.id_no, account_status: c.account_status, registered_via: c.registered_via, submitted_at: c.submitted_at || null, last_login: c.last_portal_login || null, invite: c.invite_token ? { token: c.invite_token, expires_at: c.invite_expires || null, expired: !!(c.invite_expires && new Date(c.invite_expires) < new Date()) } : null,
    file_taken: taken[c.id] || 0, file_ready: rdy[c.id] || 0, file_total: EX.EMPFILE.length - (na[c.id] || 0), clearance_done: clr[c.id] || 0, clearance_total: EX.CLEARANCE.length })));
}));
router.post('/exit/employees', wrap(async (req, res) => {
  const b = req.body || {}, name = clean(b.employee_name, 120).trim(), code = clean(b.employee_id, 40).trim();
  if (!name) return bad(res, 'Enter the employee name.');
  if (code && (await q('SELECT 1 FROM exit_case WHERE lower(employee_id) = lower($1)', [code])).rows.length) return bad(res, 'An employee with that code already exists.');
  await q("SELECT setval('exit_emp_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM exit_case), (SELECT last_value FROM exit_emp_seq)))");
  const id = Number((await q("SELECT nextval('exit_emp_seq') AS n")).rows[0].n); // never reused after a removal
  const em = clean(b.email, 200).trim(), pre = EMAIL.test(em) ? { personal_email: em } : {};
  await q('INSERT INTO exit_case (id, employee_name, employee_id, designation, company, reg) VALUES ($1,$2,$3,$4,$5,$6::jsonb)', [id, name, code, clean(b.designation, 120), clean(b.company, 160) || 'I3 Mitrakosh Infotech Private Limited', JSON.stringify(pre)]);
  await audit(req, 'employee added', name);
  res.json({ id });
}));
const dropSessions = (id) => q("DELETE FROM session WHERE (sess::jsonb)->>'empId' = $1", [String(id)]).catch(() => {});
router.post('/exit/e/:eid/invite', wrap(async (req, res) => {
  const c = (await q('SELECT reg_status, account_status FROM exit_case WHERE id = $1', [req.eid])).rows[0];
  if (c.reg_status === 'submitted') return bad(res, 'This employee has already registered.');
  const days = Math.min(Math.max(parseInt((req.body || {}).days, 10) || 14, 1), 60);
  const token = crypto.randomBytes(24).toString('base64url');
  await q("UPDATE exit_case SET invite_token = $1, invite_expires = now() + ($2 || ' days')::interval, invite_used_at = NULL, updated_at = now() WHERE id = $3", [token, String(days), req.eid]);
  await audit(req, 'registration link created', 'employee ' + req.eid);
  res.json(await exitState(req.eid));
}));
router.delete('/exit/e/:eid/invite', wrap(async (req, res) => {
  await q("UPDATE exit_case SET invite_token = '', invite_expires = NULL WHERE id = $1", [req.eid]);
  await audit(req, 'registration link revoked', 'employee ' + req.eid);
  res.json(await exitState(req.eid));
}));
router.post('/exit/e/:eid/account', wrap(async (req, res) => {
  const act = (req.body || {}).action, c = (await q('SELECT reg_status, account_status FROM exit_case WHERE id = $1', [req.eid])).rows[0];
  let password;
  if (act === 'suspend') {
    if (c.account_status !== 'active') return bad(res, 'Only an active account can be suspended.');
    await q("UPDATE exit_case SET account_status = 'suspended' WHERE id = $1", [req.eid]); await dropSessions(req.eid);
  } else if (act === 'activate') {
    if (c.account_status !== 'suspended') return bad(res, 'Only a suspended account can be activated.');
    await q("UPDATE exit_case SET account_status = 'active', login_fails = 0, locked_until = NULL WHERE id = $1", [req.eid]);
  } else if (act === 'reset') {
    if (c.reg_status !== 'submitted') return bad(res, 'The registration must be submitted first. The employee needs an ID number to sign in.');
    const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    do { password = Array.from({ length: 12 }, () => AB[crypto.randomInt(AB.length)]).join(''); } while (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password));
    await q("UPDATE exit_case SET login_fails = 0, locked_until = NULL, pw_changed_at = now(), pw_hash = $1, account_status = CASE WHEN account_status = 'none' THEN 'active' ELSE account_status END WHERE id = $2", [await bcrypt.hash(password, 10), req.eid]);
    await dropSessions(req.eid);
  } else return bad(res, 'Choose suspend, activate or reset.');
  await audit(req, 'employee account ' + act, 'employee ' + req.eid);
  res.json({ ...(await exitState(req.eid)), ...(password ? { temp_password: password } : {}) });
}));
router.delete('/exit/e/:eid', wrap(async (req, res) => {
  await dropSessions(req.eid);
  (await q('SELECT stored_name FROM emp_file WHERE emp_id = $1 AND stored_name <> \'\'', [req.eid])).rows.forEach((r) => fs.unlink(path.join(EMP_DIR, path.basename(r.stored_name)), () => {}));
  for (const t of ['emp_file', 'exit_docs', 'exit_clearance']) await q('DELETE FROM ' + t + ' WHERE emp_id = $1', [req.eid]);
  await q('DELETE FROM exit_case WHERE id = $1', [req.eid]);
  await audit(req, 'employee removed', String(req.eid));
  res.json({ ok: true });
}));

// ---- notice period: HR issues it, the dashboard stays open until the last working day, then locks
const NT = require('./notify');
const dmy = (d) => String(d).slice(0, 10).split('-').reverse().join('-');
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

// ---- requests to extend a last working day: HR asks from the staff panel, the administrator decides here
const NREQ = `SELECT r.*, e.employee_name, e.employee_id AS code, e.designation, e.last_working_day AS current_lwd FROM notice_requests r JOIN exit_case e ON e.id = r.emp_id`;
router.get('/exit/notice-requests', wrap(async (req, res) => {
  res.json((await q(NREQ + " ORDER BY (r.status = 'pending') DESC, r.created_at DESC LIMIT 100")).rows);
}));
router.post('/exit/notice-requests/:id/decision', wrap(async (req, res) => {
  const b = req.body || {}, r = (await q(NREQ + ' WHERE r.id = $1', [parseInt(req.params.id, 10) || 0])).rows[0];
  if (!r) return bad(res, 'Request not found.', 404);
  if (r.status !== 'pending') return bad(res, 'This request was already decided.', 409);
  if (!['approve', 'reject'].includes(b.decision)) return bad(res, 'Choose approve or reject.');
  const note = clean(b.note, 300).trim();
  if (b.decision === 'reject' && note.length < 5) return bad(res, 'Give a short reason for rejecting.');
  if (b.decision === 'approve') {
    const e = (await q('SELECT resignation_date, notice_issued_on FROM exit_case WHERE id = $1', [r.emp_id])).rows[0];
    const nd = new Date(r.new_date).toISOString().slice(0, 10), start = e.resignation_date ? new Date(e.resignation_date).toISOString().slice(0, 10) : nd;
    const days = Math.max(0, Math.round((new Date(nd) - new Date(start)) / 86400000));
    await q('UPDATE exit_case SET last_working_day = $1, notice_days = $2, access_until = NULL, updated_at = now() WHERE id = $3', [nd, days, r.emp_id]);
    await NT.employee(r.emp_id, 'Last working day changed', 'Your last working day is now ' + dmy(nd) + '. Your dashboard stays open until then.', '#/dashboard/overview');
  }
  await q('UPDATE notice_requests SET status = $1, decided_by = $2, decided_at = now(), decision_note = $3 WHERE id = $4', [b.decision === 'approve' ? 'approved' : 'rejected', req.session.user.email, note, r.id]);
  await NT.hr('Extension ' + (b.decision === 'approve' ? 'approved' : 'rejected'), r.employee_name + ': ' + (b.decision === 'approve' ? 'last working day is now ' + dmy(r.new_date) : 'request rejected. ' + note));
  await audit(req, 'notice extension ' + b.decision + 'd', r.employee_name + ' to ' + dmy(r.new_date));
  res.json({ ok: true });
}));
router.post('/exit/e/:eid/notice', wrap(async (req, res) => {
  const b = req.body || {}, days = parseInt(b.notice_days, 10), today = new Date().toISOString().slice(0, 10);
  if (!Number.isInteger(days) || days < 0 || days > 365) return bad(res, 'Notice period must be between 0 and 365 days.');
  const start = b.start_date ? b.start_date : today;
  if (!EX.isDate(start)) return bad(res, 'Enter a valid start date.');
  const lwd = b.last_working_day ? b.last_working_day : addDays(start, days);
  if (!EX.isDate(lwd)) return bad(res, 'Enter a valid last working day.');
  if (lwd < start) return bad(res, 'The last working day cannot be before the start date.');
  const c = (await q('SELECT employee_name, joining_date FROM exit_case WHERE id = $1', [req.eid])).rows[0];
  if (c.joining_date && start < new Date(c.joining_date).toISOString().slice(0, 10)) return bad(res, 'The notice cannot start before the joining date.');
  const note = clean(b.note, 300).trim();
  await q('UPDATE exit_case SET resignation_date = $1, last_working_day = $2, notice_days = $3, notice_issued_on = $4, notice_by = $5, notice_note = $6, access_until = NULL, updated_at = now() WHERE id = $7', [start, lwd, days, today, req.session.user.email, note, req.eid]);
  try { await q("INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ('emp',$1,$2,$3,$4)", [req.eid, 'Notice period issued', 'Your notice period is ' + days + ' days. Your last working day is ' + lwd.split('-').reverse().join('-') + '. This dashboard stays open until then.', '#/dashboard/overview']); } catch (e) {}
  await audit(req, 'notice period issued', c.employee_name + ': ' + days + ' days, last day ' + lwd);
  await NT.admins('Notice period: ' + c.employee_name, days + ' days, last working day ' + dmy(lwd) + '. Issued by ' + req.session.user.email + '.', '#/exit/' + req.eid);
  await NT.hr('Notice period: ' + c.employee_name, days + ' days, last working day ' + dmy(lwd) + '.');
  res.json(await exitState(req.eid));
}));
router.delete('/exit/e/:eid/notice', wrap(async (req, res) => {
  await q('UPDATE exit_case SET notice_issued_on = NULL, notice_days = NULL, notice_by = \'\', notice_note = \'\', resignation_date = NULL, last_working_day = NULL, access_until = NULL, updated_at = now() WHERE id = $1 AND notice_issued_on IS NOT NULL', [req.eid]);
  await audit(req, 'notice period withdrawn', 'employee ' + req.eid);
  await NT.admins('Notice withdrawn', 'A notice period was withdrawn by ' + req.session.user.email + '.', '#/exit/' + req.eid);
  await NT.hr('Notice withdrawn', 'A notice period was withdrawn by the administrator.');
  res.json(await exitState(req.eid));
}));
// keep the dashboard open longer for one employee (or clear the extension)
router.put('/exit/e/:eid/access', wrap(async (req, res) => {
  const v = (req.body || {}).access_until;
  if (v !== null && v !== '' && !EX.isDate(v)) return bad(res, 'Enter a valid date.');
  await q('UPDATE exit_case SET access_until = $1, updated_at = now() WHERE id = $2', [v || null, req.eid]);
  await audit(req, 'dashboard access date changed', 'employee ' + req.eid + ': ' + (v || 'default'));
  await NT.hr('Dashboard access changed', 'Dashboard access for an employee now runs ' + (v ? 'until ' + dmy(v) : 'to the standard date') + '.');
  res.json(await exitState(req.eid));
}));
router.get('/exit/e/:eid', wrap(async (req, res) => res.json(await exitState(req.eid))));

router.use('/exit/roles', require('./itroles').router);
router.put('/exit/e/:eid/role', wrap(async (req, res) => {
  const id = req.body && req.body.role_id; let rid = null;
  if (id !== '' && id != null) { rid = parseInt(id, 10); if (!(rid > 0) || !(await q('SELECT 1 FROM it_roles WHERE id = $1 AND active', [rid])).rowCount) return bad(res, 'Choose a role from the list.'); }
  const r = await q('UPDATE exit_case SET role_id = $1, updated_at = now() WHERE id = $2 RETURNING id', [rid, req.eid]);
  if (!r.rowCount) return bad(res, 'Employee not found.', 404);
  await audit(req, rid ? 'employee role set' : 'employee role cleared'); res.json(await exitState(req.eid));
}));
router.put('/exit/e/:eid/case', wrap(async (req, res) => {
  const b = req.body || {};
  await q(`INSERT INTO exit_case (id, employee_name, employee_id, designation, company, joining_date, resignation_date, last_working_day, notes, updated_at)
    VALUES (${req.eid},$1,$2,$3,$4,$5,$6,$7,$8,now())
    ON CONFLICT (id) DO UPDATE SET employee_name=$1, employee_id=$2, designation=$3, company=$4, joining_date=$5, resignation_date=$6, last_working_day=$7, notes=$8, updated_at=now()`,
  [clean(b.employee_name, 120), clean(b.employee_id, 40), clean(b.designation, 120), clean(b.company, 160), dateOrNull(b.joining_date), dateOrNull(b.resignation_date), dateOrNull(b.last_working_day), clean(b.notes, 2000)]);
  await audit(req, 'exit details updated');
  res.json(await exitState(req.eid));
}));

// Registration form: save a draft, or submit (validated) to get a registration number.
router.put('/exit/e/:eid/registration', wrap(async (req, res) => {
  const v = EX.sanitise((req.body || {}).values, clean);
  const submit = !!(req.body || {}).submit;
  const prev = (await q('SELECT reg_status, reg_no, id_no, submitted_at FROM exit_case WHERE id = $1', [req.eid])).rows[0] || {};
  let errors = {};
  if (submit) { errors = EX.validate(v); if (Object.keys(errors).length) return res.status(422).json({ error: 'Fix ' + Object.keys(errors).length + ' field' + (Object.keys(errors).length === 1 ? '' : 's') + ' before submitting.', errors }); }
  let status = prev.reg_status === 'submitted' ? 'submitted' : (submit ? 'submitted' : 'draft');
  let no = prev.reg_no || '', at = prev.submitted_at || null;
  if (submit && !no) { const n = (await q("SELECT nextval('exit_reg_seq') AS n")).rows[0].n; no = EX.fmtReg(n); }
  if (submit && !at) at = new Date();
  // Identifiers are issued once, on the first successful submission, and never change.
  let idn = prev.id_no || '';
  if (submit && !idn) { const n = (await q("SELECT nextval('exit_id_seq') AS n")).rows[0].n; idn = EX.fmtId(n); }
  await q(`INSERT INTO exit_case (id, employee_name, employee_id, designation, company, joining_date, resignation_date, last_working_day, reg, reg_status, reg_no, submitted_at, id_no, updated_at)
    VALUES (${req.eid},$1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,now())
    ON CONFLICT (id) DO UPDATE SET employee_name=$1, employee_id=$2, designation=$3, company=$4, joining_date=$5, resignation_date=$6, last_working_day=$7, reg=$8::jsonb, reg_status=$9, reg_no=$10, submitted_at=$11, id_no=$12, updated_at=now()`,
  [v.employee_name, v.employee_id, v.designation, v.company, dateOrNull(v.joining_date), dateOrNull(v.resignation_date), dateOrNull(v.last_working_day), JSON.stringify(v), status, no, at, idn]);
  await audit(req, submit ? 'exit registration submitted' : 'exit registration draft saved', no);
  res.json(await exitState(req.eid));
}));

router.put('/exit/e/:eid/docs/:key', wrap(async (req, res) => {
  const def = EX.DOCS.find((d) => d.key === req.params.key);
  if (!def) return bad(res, 'Unknown document.', 404);
  const b = req.body || {};
  if (!EX.STATUSES.includes(b.status)) return bad(res, 'Choose a valid status.');
  const checks = def.checks.map((_, n) => !!(Array.isArray(b.checks) && b.checks[n]));
  await q(`INSERT INTO exit_docs (emp_id, doc_key, status, received_on, reference, notes, checks, updated_at, updated_by)
    VALUES (${req.eid},$1,$2,$3,$4,$5,$6::jsonb,now(),$7)
    ON CONFLICT (emp_id, doc_key) DO UPDATE SET status=$2, received_on=$3, reference=$4, notes=$5, checks=$6::jsonb, updated_at=now(), updated_by=$7`,
  [def.key, b.status, dateOrNull(b.received_on), clean(b.reference, 120), clean(b.notes, 2000), JSON.stringify(checks), req.session.user.email]);
  await audit(req, 'exit document updated', def.title + ' → ' + b.status);
  res.json({ ok: true });
}));
router.put('/exit/e/:eid/clearance/:key', wrap(async (req, res) => {
  const def = EX.CLEARANCE.find((d) => d.key === req.params.key);
  if (!def) return bad(res, 'Unknown clearance item.', 404);
  const b = req.body || {};
  if (!EX.CLEARANCE_STATUS.includes(b.status)) return bad(res, 'Choose a valid status.');
  await q(`INSERT INTO exit_clearance (emp_id, item_key, status, cleared_on, remarks, updated_at, updated_by) VALUES (${req.eid},$1,$2,$3,$4,now(),$5)
    ON CONFLICT (emp_id, item_key) DO UPDATE SET status=$2, cleared_on=$3, remarks=$4, updated_at=now(), updated_by=$5`,
  [def.key, b.status, b.status === 'pending' ? null : dateOrNull(b.cleared_on), clean(b.remarks, 500), req.session.user.email]);
  await audit(req, 'clearance updated', def.title + ' → ' + b.status);
  res.json({ ok: true });
}));

// ---- employee file: what the employee has taken and what is left
const EMP_DIR = path.join(__dirname, '..', 'private', 'employee-file');
fs.mkdirSync(EMP_DIR, { recursive: true });
const EMP_TYPES = { 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx' };
const empUpload = multer({
  storage: multer.diskStorage({ destination: EMP_DIR, filename: (req, f, cb) => cb(null, crypto.randomBytes(16).toString('hex') + (EMP_TYPES[f.mimetype] || '.bin')) }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, f, cb) => (EMP_TYPES[f.mimetype] ? cb(null, true) : cb(new Error('Attach a PDF, PNG, JPG or Word (.docx) file.'))),
});
const empItem = (key) => EX.EMPFILE.find((d) => d.key === key);
router.put('/exit/e/:eid/file/:key', wrap(async (req, res) => {
  const def = empItem(req.params.key);
  if (!def) return bad(res, 'Unknown document.', 404);
  const b = req.body || {};
  if (!EX.EMPFILE_STATUS.includes(b.status)) return bad(res, 'Choose a valid status.');
  const today = new Date().toISOString().slice(0, 10);
  let ready = dateOrNull(b.ready_on), taken = dateOrNull(b.taken_on);
  if (b.status === 'pending' || b.status === 'na') { ready = null; taken = null; }
  if (b.status === 'ready') { taken = null; ready = ready || today; }
  if (b.status === 'taken') { taken = taken || today; ready = ready || taken; }
  await q(`INSERT INTO emp_file (emp_id, item_key, status, ready_on, taken_on, reference, notes, updated_at, updated_by) VALUES (${req.eid},$1,$2,$3,$4,$5,$6,now(),$7)
    ON CONFLICT (emp_id, item_key) DO UPDATE SET status=$2, ready_on=$3, taken_on=$4, reference=$5, notes=$6, updated_at=now(), updated_by=$7`,
  [def.key, b.status, ready, taken, clean(b.reference, 120), clean(b.notes, 1000), req.session.user.email]);
  await audit(req, 'employee file updated', def.title + ' → ' + b.status);
  res.json({ ok: true, ready_on: ready || '', taken_on: taken || '' });
}));
router.post('/exit/e/:eid/file/:key/attachment', (req, res, next) => { if (!empItem(req.params.key)) return bad(res, 'Unknown document.', 404); next(); },
  (req, res, next) => empUpload.single('file')(req, res, (e) => (e ? bad(res, e.code === 'LIMIT_FILE_SIZE' ? 'The file is larger than 5 MB.' : e.message) : next())),
  wrap(async (req, res) => {
    if (!req.file) return bad(res, 'Choose a file to attach.');
    const b = Buffer.alloc(8); const fd = fs.openSync(req.file.path, 'r'); fs.readSync(fd, b, 0, 8, 0); fs.closeSync(fd);
    const ok = (b.toString('ascii', 0, 4) === '%PDF') || (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x50 && b[1] === 0x4b);
    if (!ok) { fs.unlinkSync(req.file.path); return bad(res, 'That file does not look like a real PDF, image or Word document.'); }
    const def = empItem(req.params.key), old = (await q('SELECT stored_name FROM emp_file WHERE item_key = $1 AND emp_id = $2', [def.key, req.eid])).rows[0];
    const name = clean(req.file.originalname, 120).replace(/[^\w .()-]/g, '_') || 'document';
    await q(`INSERT INTO emp_file (emp_id, item_key, status, ready_on, file_name, stored_name, mime, size, updated_at, updated_by) VALUES (${req.eid},$1,'ready',CURRENT_DATE,$2,$3,$4,$5,now(),$6)
      ON CONFLICT (emp_id, item_key) DO UPDATE SET file_name=$2, stored_name=$3, mime=$4, size=$5, status=CASE WHEN emp_file.status IN ('pending','na') THEN 'ready' ELSE emp_file.status END, ready_on=COALESCE(emp_file.ready_on, CURRENT_DATE), updated_at=now(), updated_by=$6`,
    [def.key, name, req.file.filename, req.file.mimetype, req.file.size, req.session.user.email]);
    if (old && old.stored_name) fs.unlink(path.join(EMP_DIR, path.basename(old.stored_name)), () => {});
    await audit(req, 'employee file attached', def.title);
    res.json(await exitState(req.eid));
  }));
router.get('/exit/e/:eid/file/:key/attachment', wrap(async (req, res) => {
  const r = (await q('SELECT file_name, stored_name, mime FROM emp_file WHERE item_key = $1 AND emp_id = $2', [req.params.key, req.eid])).rows[0];
  if (!r || !r.stored_name) return bad(res, 'Nothing is attached.', 404);
  res.set({ 'Content-Type': r.mime, 'Content-Disposition': 'inline; filename="' + r.file_name.replace(/"/g, '') + '"', 'X-Content-Type-Options': 'nosniff' });
  res.sendFile(path.join(EMP_DIR, path.basename(r.stored_name)));
}));
router.delete('/exit/e/:eid/file/:key/attachment', wrap(async (req, res) => {
  const def = empItem(req.params.key); if (!def) return bad(res, 'Unknown document.', 404);
  const r = (await q('SELECT stored_name FROM emp_file WHERE item_key = $1 AND emp_id = $2', [def.key, req.eid])).rows[0];
  if (r && r.stored_name) fs.unlink(path.join(EMP_DIR, path.basename(r.stored_name)), () => {});
  await q("UPDATE emp_file SET file_name='', stored_name='', mime='', size=0, updated_at=now() WHERE item_key = $1 AND emp_id = $2", [def.key, req.eid]);
  await audit(req, 'employee file attachment removed', def.title);
  res.json(await exitState(req.eid));
}));
const MAIL = require('./mail');
router.post('/exit/e/:eid/file/:key/send', wrap(async (req, res) => {
  const def = empItem(req.params.key); if (!def) return bad(res, 'Unknown document.', 404);
  const to = clean((req.body || {}).to, 200).trim();
  if (!EMAIL.test(to)) return bad(res, 'Enter a valid email address.');
  if (!MAIL.configured()) return bad(res, 'Email sending is not set up. Add the SMTP lines to the .env file and restart, or use the draft in your own mail app.', 503);
  const r = (await q('SELECT * FROM emp_file WHERE item_key = $1 AND emp_id = $2', [def.key, req.eid])).rows[0] || {};
  const kase = (await q('SELECT employee_name FROM exit_case WHERE id = $1', [req.eid])).rows[0] || {};
  const note = clean((req.body || {}).message, 1500);
  const text = 'Dear ' + (kase.employee_name || 'employee') + ',\n\n' + (note || ('Please find your ' + def.title.toLowerCase() + (r.stored_name ? ' attached.' : ' details below.'))) + '\n\nRegards,\nHuman Resources\n' + (process.env.COMPANY_NAME || 'I3 Mitrakosh Infotech Private Limited');
  try {
    await MAIL.sendFile(to, def.title, text, r.stored_name ? { filename: r.file_name, path: path.join(EMP_DIR, path.basename(r.stored_name)), contentType: r.mime } : null);
  } catch (e) { console.error(e); return bad(res, 'The email could not be sent. Check the SMTP settings.', 502); }
  await q(`INSERT INTO emp_file (emp_id, item_key, sent_to, sent_at) VALUES ($1,$2,$3,now()) ON CONFLICT (emp_id, item_key) DO UPDATE SET sent_to=$3, sent_at=now()`, [req.eid, def.key, to]);
  await audit(req, 'employee file emailed', def.title + ' → ' + to);
  res.json(await exitState(req.eid));
}));

router.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong on the server.' }); });
module.exports = router;
