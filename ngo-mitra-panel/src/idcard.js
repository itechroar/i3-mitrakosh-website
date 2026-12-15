// Employee ID cards: photo and signature files, card data built from the registration,
// admin approval, and the card shown on the employee dashboard once it is published.
const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { q } = require('./db');
const { wrap, clean } = require('./util');
const IMG = require('./imgcheck');
const EX = require('./exitdocs');

const DIR = path.join(__dirname, '..', 'private', 'idcard');
fs.mkdirSync(DIR, { recursive: true });
const bad = (res, msg, code = 400, extra) => res.status(code).json({ error: msg, ...(extra || {}) });

const TEMPLATES = [
  { key: 'corporate', name: 'Corporate blue', note: 'Portrait card with a blue header band. Suits most offices.' },
  { key: 'modern', name: 'Modern minimal', note: 'White portrait card with a coloured side stripe and a big photo.' },
  { key: 'executive', name: 'Executive dark', note: 'Dark portrait card with gold lines for leadership and senior staff.' },
  { key: 'landscape', name: 'Classic landscape', note: 'Horizontal card that fits a standard lanyard holder.' },
  { key: 'ocean', name: 'Ocean teal', note: 'Portrait card with a teal header and a round photo. Fresh and friendly.' },
  { key: 'sunset', name: 'Sunset red', note: 'Portrait card with a deep red header. Bold, good for sales and field teams.' },
  { key: 'graphite', name: 'Graphite stripe', note: 'Grey and indigo side stripe, large photo. Quiet and formal.' },
  { key: 'royal', name: 'Royal landscape', note: 'Horizontal purple card with a gold rule. Good for leadership.' },
];
const tpl = (k) => TEMPLATES.some((t) => t.key === k);
const KINDS = { photo: { file: 'photo_file', mime: 'photo_mime', meta: 'photo_meta' }, signature: { file: 'signature_file', mime: 'signature_mime', meta: 'signature_meta' } };
const iso = (d) => new Date(d).toISOString().slice(0, 10);
const day = (v) => (v ? iso(v) : '');

// ---------- files
const mem = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 + 1, files: 1, fields: 4 },
  fileFilter: (req, f, cb) => (['image/png', 'image/jpeg'].includes(f.mimetype) ? cb(null, true) : cb(new Error('The file must be a JPEG or PNG picture.'))) });
const take = (req, res, next) => mem.single('file')(req, res, (err) => (err ? bad(res, err.code === 'LIMIT_FILE_SIZE' ? 'The file is larger than 2 MB.' : err.message) : next()));

// Validates the upload, saves it under a random name, replaces the old file. Returns { error } or { meta }.
async function storeFile(emp, kind, file) {
  const k = KINDS[kind]; if (!k) return { error: 'Unknown file.' };
  if (!file) return { error: 'Choose a ' + kind + ' file.' };
  const c = IMG.check(kind, file.buffer);
  if (!c.ok) return { error: c.error };
  const name = crypto.randomBytes(16).toString('hex') + c.ext;
  fs.writeFileSync(path.join(DIR, name), file.buffer, { mode: 0o600 });
  const old = emp[k.file];
  const meta = { w: c.w, h: c.h, size: c.size, at: new Date().toISOString() };
  await q(`UPDATE exit_case SET ${k.file} = $1, ${k.mime} = $2, ${k.meta} = $3::jsonb, updated_at = now() WHERE id = $4`, [name, c.mime, JSON.stringify(meta), emp.id]);
  if (old) { try { fs.unlinkSync(path.join(DIR, path.basename(old))); } catch (e) {} }
  return { meta };
}
function sendFile(res, emp, kind) {
  const k = KINDS[kind];
  if (!k || !emp[k.file]) return bad(res, 'Not uploaded yet.', 404);
  const p = path.join(DIR, path.basename(emp[k.file]));
  if (!fs.existsSync(p)) return bad(res, 'Not uploaded yet.', 404);
  res.set({ 'Content-Type': emp[k.mime] === 'image/png' ? 'image/png' : 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline' });
  res.sendFile(p);
}
const status = (e) => ({ photo: !!e.photo_file, signature: !!e.signature_file, photo_meta: e.photo_file ? e.photo_meta : null, signature_meta: e.signature_file ? e.signature_meta : null });
const rules = () => ({ photo: IMG.RULES.photo, signature: IMG.RULES.signature });

// ---------- card data, built only from what the employee registered
function build(emp, set) {
  const v = emp.reg || {}, pick = (...ks) => { for (const k of ks) if (v[k]) return String(v[k]); return ''; };
  const joined = emp.joining_date ? day(emp.joining_date) : pick('joining_date');
  return {
    name: emp.employee_name || pick('employee_name'), code: emp.employee_id || pick('employee_id'), id_no: emp.id_no || '',
    designation: emp.designation || pick('designation'), department: pick('department'), company: emp.company || pick('company'),
    location: pick('work_location'), employment_type: pick('employment_type'), joined, blood_group: pick('blood_group'), dob: pick('date_of_birth'),
    work_email: pick('work_email'), emergency_name: pick('emergency_contact_name'), emergency_phone: pick('emergency_contact_phone'),
    address: set.address || '', helpline: set.helpline || '',
  };
}
async function settings() { const o = {}; (await q("SELECT key, value FROM settings WHERE key LIKE 'idcard_%'")).rows.forEach((r) => { o[r.key.slice(7)] = r.value; }); return o; }
const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (const b of crypto.randomBytes(10)) s += A[b % A.length]; return 'I3C-' + s; };
const addYears = (d, n) => { const x = new Date(d); x.setUTCFullYear(x.getUTCFullYear() + n); return iso(x); };
async function note(empId, title, body) { try { await q("INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ('emp',$1,$2,$3,$4)", [empId, clean(title, 120), clean(body, 300), '#/dashboard/idcard']); } catch (e) { console.error('notify failed:', e.message); } }

const eligible = (e) => e.reg_status === 'submitted' && e.account_status !== 'none' && !!e.photo_file && !!e.signature_file;
function why(e) {
  if (e.reg_status !== 'submitted') return 'The employee has not completed the registration yet.';
  if (!e.photo_file) return 'The photo is missing.';
  if (!e.signature_file) return 'The signature is missing.';
  return '';
}

// ---------- admin routes (mounted after the role check; see access.js RULES)
const admin = express.Router();
let audit = async () => {};
admin.setAudit = (fn) => { audit = fn; };
const CARD_SQL = `SELECT c.*, e.employee_name, e.employee_id AS code, e.id_no, e.designation AS emp_designation, e.photo_file <> '' AS has_photo, e.signature_file <> '' AS has_sign
  FROM id_cards c JOIN exit_case e ON e.id = c.emp_id`;
const shape = (c) => ({ id: c.id, emp_id: c.emp_id, template: c.template, status: c.status, card_no: c.card_no, verify_code: c.verify_code, data: c.data, issued_on: day(c.issued_on), valid_until: day(c.valid_until),
  note: c.note, created_by: c.created_by, approved_by: c.approved_by, approved_at: c.approved_at, created_at: c.created_at, updated_at: c.updated_at, has_photo: c.has_photo, has_sign: c.has_sign });

admin.get('/', wrap(async (req, res) => {
  const set = await settings();
  const cards = (await q(CARD_SQL + ' ORDER BY c.updated_at DESC LIMIT 500')).rows.map(shape);
  const waiting = (await q(`SELECT id, employee_name, employee_id, id_no, designation, reg_status, photo_file <> '' AS has_photo, signature_file <> '' AS has_sign
    FROM exit_case e WHERE reg_status = 'submitted' AND NOT EXISTS (SELECT 1 FROM id_cards c WHERE c.emp_id = e.id) ORDER BY submitted_at DESC NULLS LAST LIMIT 500`)).rows
    .map((e) => ({ emp_id: e.id, name: e.employee_name, code: e.employee_id, id_no: e.id_no, designation: e.designation, has_photo: e.has_photo, has_sign: e.has_sign, ready: e.has_photo && e.has_sign }));
  res.json({ templates: TEMPLATES, default_template: tpl(set.template) ? set.template : 'corporate', settings: { address: set.address || '', helpline: set.helpline || '', valid_years: Number(set.valid_years) || 3 }, cards, waiting, rules: rules() });
}));
admin.put('/settings', wrap(async (req, res) => {
  const b = req.body || {};
  if (!tpl(b.default_template)) return bad(res, 'Choose one of the templates.');
  const years = Math.min(10, Math.max(1, parseInt(b.valid_years, 10) || 3));
  const put = (k, v) => q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', [k, v]);
  await put('idcard_template', b.default_template); await put('idcard_valid_years', String(years));
  await put('idcard_address', clean(b.address, 200)); await put('idcard_helpline', clean(b.helpline, 60));
  await audit(req, 'id card settings changed', b.default_template);
  res.json({ ok: true });
}));

async function makeCard(emp, template, by) {
  const set = await settings();
  const t = tpl(template) ? template : (tpl(set.template) ? set.template : 'corporate');
  const years = Number(set.valid_years) || 3, today = iso(new Date());
  const no = 'NM-IDC-' + String((await q("SELECT nextval('idcard_seq') AS n")).rows[0].n).padStart(6, '0');
  const r = await q(`INSERT INTO id_cards (emp_id, template, card_no, verify_code, data, issued_on, valid_until, created_by) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8)
    ON CONFLICT (emp_id) DO NOTHING RETURNING id`, [emp.id, t, no, newCode(), JSON.stringify(build(emp, set)), today, addYears(today, years), by]);
  return r.rows[0] ? r.rows[0].id : null;
}
admin.post('/generate', wrap(async (req, res) => {
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [parseInt((req.body || {}).emp_id, 10) || 0])).rows[0];
  if (!emp) return bad(res, 'Employee not found.', 404);
  if (!eligible(emp)) return bad(res, why(emp));
  const id = await makeCard(emp, (req.body || {}).template, req.session.user.email);
  if (!id) return bad(res, 'This employee already has an ID card.', 409);
  await audit(req, 'id card generated', emp.employee_name);
  res.json({ ok: true, id });
}));
admin.post('/generate-all', wrap(async (req, res) => {
  const rows = (await q("SELECT * FROM exit_case e WHERE reg_status = 'submitted' AND NOT EXISTS (SELECT 1 FROM id_cards c WHERE c.emp_id = e.id)")).rows;
  let made = 0, skipped = 0;
  for (const e of rows) { if (!eligible(e)) { skipped++; continue; } if (await makeCard(e, (req.body || {}).template, req.session.user.email)) made++; }
  await audit(req, 'id cards generated', made + ' cards, ' + skipped + ' skipped');
  res.json({ ok: true, made, skipped });
}));
const load = async (req, res, next) => {
  const c = (await q('SELECT * FROM id_cards WHERE id = $1', [parseInt(req.params.id, 10) || 0])).rows[0];
  if (!c) return bad(res, 'ID card not found.', 404);
  req.card = c; next();
};
const editable = (c) => ['draft', 'returned'].includes(c.status);
admin.put('/:id(\\d+)', wrap(load), wrap(async (req, res) => {
  const b = req.body || {}, c = req.card;
  if (!editable(c)) return bad(res, 'A published or revoked card cannot be changed. Revoke it and generate a new one.', 409);
  const t = b.template === undefined ? c.template : b.template;
  if (!tpl(t)) return bad(res, 'Choose one of the templates.');
  let vu = c.valid_until; if (b.valid_until !== undefined) { if (!EX.isDate(b.valid_until)) return bad(res, 'Enter a valid date.'); vu = b.valid_until; }
  if (new Date(vu) <= new Date(day(c.issued_on))) return bad(res, 'The valid-until date must be after the issue date.');
  await q('UPDATE id_cards SET template = $1, valid_until = $2, status = $3, updated_at = now() WHERE id = $4', [t, vu, 'draft', c.id]);
  await audit(req, 'id card edited', c.card_no);
  res.json({ ok: true });
}));
admin.post('/:id(\\d+)/refresh', wrap(load), wrap(async (req, res) => {
  const c = req.card; if (!editable(c)) return bad(res, 'A published or revoked card cannot be refreshed.', 409);
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [c.emp_id])).rows[0];
  await q("UPDATE id_cards SET data = $1::jsonb, status = 'draft', updated_at = now() WHERE id = $2", [JSON.stringify(build(emp, await settings())), c.id]);
  await audit(req, 'id card data refreshed', c.card_no);
  res.json({ ok: true });
}));
admin.post('/:id(\\d+)/approve', wrap(load), wrap(async (req, res) => {
  const c = req.card; if (!editable(c)) return bad(res, c.status === 'published' ? 'This card is already published.' : 'A revoked card cannot be approved. Generate a new one.', 409);
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [c.emp_id])).rows[0];
  if (!emp || !eligible(emp)) return bad(res, emp ? why(emp) : 'Employee not found.');
  const miss = ['name', 'code', 'designation', 'company'].filter((k) => !(c.data || {})[k]);
  if (miss.length) return bad(res, 'The card is missing ' + miss.join(', ') + '. Refresh it from the registration first.');
  await q("UPDATE id_cards SET status = 'published', approved_by = $1, approved_at = now(), note = '', updated_at = now() WHERE id = $2", [req.session.user.email, c.id]);
  await note(c.emp_id, 'Your ID card is ready', 'Your ID card ' + c.card_no + ' has been approved. Open ID card to view or print it.');
  await audit(req, 'id card approved and published', c.card_no);
  res.json({ ok: true });
}));
admin.post('/:id(\\d+)/return', wrap(load), wrap(async (req, res) => {
  const c = req.card, why_ = clean((req.body || {}).note, 300).trim();
  if (why_.length < 5) return bad(res, 'Say what needs to change, so the employee knows what to fix.');
  if (c.status === 'revoked') return bad(res, 'A revoked card cannot be returned.', 409);
  await q("UPDATE id_cards SET status = 'returned', note = $1, approved_by = '', approved_at = NULL, updated_at = now() WHERE id = $2", [why_, c.id]);
  await note(c.emp_id, 'ID card needs a change', why_);
  await audit(req, 'id card returned', c.card_no + ': ' + why_);
  res.json({ ok: true });
}));
admin.post('/:id(\\d+)/revoke', wrap(load), wrap(async (req, res) => {
  const c = req.card, why_ = clean((req.body || {}).note, 300).trim();
  if (c.status !== 'published') return bad(res, 'Only a published card can be revoked.', 409);
  if (why_.length < 5) return bad(res, 'Give a short reason for revoking the card.');
  await q("UPDATE id_cards SET status = 'revoked', note = $1, revoked_at = now(), updated_at = now() WHERE id = $2", [why_, c.id]);
  await note(c.emp_id, 'ID card withdrawn', 'Your ID card ' + c.card_no + ' is no longer valid.');
  await audit(req, 'id card revoked', c.card_no + ': ' + why_);
  res.json({ ok: true });
}));
admin.delete('/:id(\\d+)', wrap(load), wrap(async (req, res) => {
  if (req.card.status === 'published') return bad(res, 'Revoke a published card before deleting it.', 409);
  await q('DELETE FROM id_cards WHERE id = $1', [req.card.id]);
  await audit(req, 'id card deleted', req.card.card_no);
  res.json({ ok: true });
}));
// photo and signature, viewed or replaced by staff (for example, collected on paper)
const empOf = async (req, res, next) => {
  const e = (await q('SELECT * FROM exit_case WHERE id = $1', [parseInt(req.params.eid, 10) || 0])).rows[0];
  if (!e) return bad(res, 'Employee not found.', 404);
  req.emp = e; next();
};
admin.get('/file/:eid(\\d+)/:kind(photo|signature)', wrap(empOf), (req, res) => sendFile(res, req.emp, req.params.kind));
admin.post('/file/:eid(\\d+)/:kind(photo|signature)', wrap(empOf), take, wrap(async (req, res) => {
  const r = await storeFile(req.emp, req.params.kind, req.file);
  if (r.error) return bad(res, r.error, 422);
  await q("UPDATE id_cards SET status = 'draft', approved_by = '', approved_at = NULL, updated_at = now() WHERE emp_id = $1 AND status IN ('draft','returned','published')", [req.emp.id]);
  await audit(req, 'id card ' + req.params.kind + ' replaced', req.emp.employee_name);
  res.json({ ok: true, meta: r.meta });
}));

// ---------- registration by link (the invite token is the proof of identity)
function mountInvite(router, limit, inviteRow, gone) {
  const own = wrap(async (req, res, next) => { const r = await inviteRow(req.params.token); if (!r) return bad(res, gone, 410); req.emp = r; next(); });
  router.get('/invite/:token/:kind(photo|signature)', limit, own, (req, res) => sendFile(res, req.emp, req.params.kind));
  router.post('/invite/:token/:kind(photo|signature)', limit, own, take, wrap(async (req, res) => {
    const r = await storeFile(req.emp, req.params.kind, req.file);
    if (r.error) return bad(res, r.error, 422);
    res.json({ ok: true, meta: r.meta });
  }));
}

// ---------- employee dashboard
function mountPortal(router, me) {
  router.get('/idcard', me, wrap(async (req, res) => {
    const e = req.emp, c = (await q('SELECT * FROM id_cards WHERE emp_id = $1', [e.id])).rows[0];
    const out = { state: c ? c.status : 'none', uploads: status(e), rules: rules(), can_replace: !c || c.status !== 'published', note: c && c.status === 'returned' ? c.note : '' };
    if (c && c.status === 'published') {
      const expired = c.valid_until && new Date(day(c.valid_until) + 'T23:59:59Z') < new Date();
      out.card = { template: c.template, card_no: c.card_no, verify_code: c.verify_code, issued_on: day(c.issued_on), valid_until: day(c.valid_until), expired: !!expired, approved_at: c.approved_at, data: c.data };
    }
    if (c && c.status === 'revoked') out.note = c.note;
    res.json(out);
  }));
  router.get('/idcard/:kind(photo|signature)', me, (req, res) => sendFile(res, req.emp, req.params.kind));
  router.post('/idcard/:kind(photo|signature)', me, take, wrap(async (req, res) => {
    const c = (await q('SELECT status FROM id_cards WHERE emp_id = $1', [req.emp.id])).rows[0];
    if (c && c.status === 'published') return bad(res, 'Your card is published. Ask HR to withdraw it before you change the ' + req.params.kind + '.', 409);
    const r = await storeFile(req.emp, req.params.kind, req.file);
    if (r.error) return bad(res, r.error, 422);
    await q("UPDATE id_cards SET status = 'draft', note = '', updated_at = now() WHERE emp_id = $1 AND status = 'returned'", [req.emp.id]);
    res.json({ ok: true, meta: r.meta });
  }));
}

// ---------- public check of a card code (name and role only, no photo, no contact details)
async function verifyCard(code) {
  const c = (await q(`SELECT c.*, e.employee_name FROM id_cards c JOIN exit_case e ON e.id = c.emp_id WHERE c.verify_code = $1`, [String(code || '').trim().toUpperCase()])).rows[0];
  if (!c) return { found: false };
  const nm = String(c.employee_name || '').split(/\s+/), d = c.data || {};
  const valid = c.status === 'published' && (!c.valid_until || new Date(day(c.valid_until) + 'T23:59:59Z') >= new Date());
  return { found: true, valid, status: c.status, document: 'Employee ID card', employee: nm[0] + (nm.length > 1 ? ' ' + nm[nm.length - 1][0] + '.' : ''), company: d.company || '', issued: valid ? day(c.issued_on) : '' };
}
module.exports = { admin, mountInvite, mountPortal, verifyCard, TEMPLATES, DIR, rules, status };
