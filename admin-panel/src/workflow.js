// Departments, staff accounts, document requests, approvals, uploads and letter data.
const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const { q } = require('./db');
const { wrap, clean, EMAIL, V } = require('./util');
const EX = require('./exitdocs');
const RB = require('./rbac');

const DIR = path.join(__dirname, '..', 'private', 'workflow');
fs.mkdirSync(DIR, { recursive: true });
const bad = (res, msg, code = 400, extra) => res.status(code).json({ error: msg, ...(extra || {}) });
const DUMMY = bcrypt.hashSync('not-a-real-password', 10);
const tok = () => crypto.randomBytes(24).toString('base64url');
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const item = (key) => EX.EMPFILE.find((d) => d.key === key);
const itemTitle = (key) => (item(key) || { title: key }).title;
const OWNERS = [...new Set(EX.CLEARANCE.map((c) => c.owner))];
const lim = (n, msg) => rateLimit({ windowMs: 15 * 60 * 1000, limit: n, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
const staffLoginLimit = lim(Number(process.env.STAFF_LOGIN_LIMIT || 10), 'Too many sign-in attempts. Try again in 15 minutes.');
const staffOpenLimit = lim(Number(process.env.STAFF_OPEN_LIMIT || 60), 'Too many requests. Try again in a few minutes.');
function pwError(p) {
  p = String(p || '');
  if (p.length < 10) return 'Use at least 10 characters.';
  if (p.length > 100) return 'Use 100 characters or fewer.';
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'Include at least one letter and one number.';
  return '';
}

// ---- uploads (PDF, PNG, JPG, Word; 5 MB)
const TYPES = { 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx' };
const uploader = multer({
  storage: multer.diskStorage({ destination: DIR, filename: (req, f, cb) => cb(null, crypto.randomBytes(16).toString('hex') + (TYPES[f.mimetype] || '.bin')) }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, f, cb) => (TYPES[f.mimetype] ? cb(null, true) : cb(new Error('Attach a PDF, PNG, JPG or Word (.docx) file.'))),
});
const takeFile = (req, res, next) => uploader.single('file')(req, res, (err) => (err ? bad(res, err.code === 'LIMIT_FILE_SIZE' ? 'The file is larger than 5 MB.' : err.message) : next()));
function magicOk(file, mime) {
  const b = Buffer.alloc(8); const fd = fs.openSync(file, 'r'); fs.readSync(fd, b, 0, 8, 0); fs.closeSync(fd);
  if (mime === 'application/pdf') return b.toString('ascii', 0, 4) === '%PDF';
  if (mime === 'image/png') return b[0] === 0x89 && b[1] === 0x50;
  if (mime === 'image/jpeg') return b[0] === 0xff && b[1] === 0xd8;
  return b[0] === 0x50 && b[1] === 0x4b;
}
async function saveUpload(req, res, scope, refId, kind, name) {
  if (!req.file) { bad(res, 'Choose a file to attach.'); return null; }
  if (!magicOk(req.file.path, req.file.mimetype)) { fs.unlinkSync(req.file.path); bad(res, 'That file does not look like a real document.'); return null; }
  const r = await q('INSERT INTO uploads (scope, ref_id, by_kind, by_name, file_name, stored_name, mime, size, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id, scope, ref_id, by_kind, by_name, file_name, mime, size, note, created_at',
    [scope, refId, kind, clean(name, 120), clean(req.file.originalname, 200), req.file.filename, req.file.mimetype, req.file.size, clean((req.body || {}).note, 300)]);
  return r.rows[0];
}
async function sendUpload(res, id, allow) {
  const x = (await q('SELECT * FROM uploads WHERE id = $1', [id])).rows[0];
  if (!x || (allow && !(await allow(x)))) return bad(res, 'File not found.', 404);
  res.set({ 'Content-Type': x.mime, 'Content-Disposition': 'inline; filename="' + x.file_name.replace(/["\r\n]/g, '') + '"', 'X-Content-Type-Options': 'nosniff' });
  res.sendFile(path.join(DIR, path.basename(x.stored_name)));
}
const filesOf = async (scope, ids) => {
  if (!ids.length) return {};
  const out = {};
  (await q('SELECT id, scope, ref_id, by_kind, by_name, file_name, mime, size, note, created_at FROM uploads WHERE scope = $1 AND ref_id = ANY($2) ORDER BY created_at', [scope, ids])).rows.forEach((f) => { (out[f.ref_id] = out[f.ref_id] || []).push(f); });
  return out;
};
async function removeUpload(id, scope, ref) {
  const x = (await q('DELETE FROM uploads WHERE id = $1 AND scope = $2 AND ref_id = $3 RETURNING stored_name', [id, scope, ref])).rows[0];
  if (x) { try { fs.unlinkSync(path.join(DIR, path.basename(x.stored_name))); } catch (e) {} }
  return !!x;
}

// ---- requests
async function notify(aud, audId, title, body, link) {
  try { await q('INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ($1,$2,$3,$4,$5)', [aud, audId || 0, clean(title, 120), clean(body, 300), clean(link, 120)]); } catch (e) { console.error('notify failed:', e.message); }
}
async function recompute(id) {
  const r = (await q('SELECT status FROM doc_requests WHERE id = $1', [id])).rows[0];
  if (!r || ['released', 'cancelled'].includes(r.status)) return;
  const a = (await q('SELECT status FROM request_approvals WHERE request_id = $1', [id])).rows;
  const st = a.some((x) => x.status === 'rejected') ? 'rejected' : a.every((x) => x.status === 'approved') ? 'awaiting_admin' : 'in_review';
  await q('UPDATE doc_requests SET status = $2, updated_at = now() WHERE id = $1', [id, st]);
  if (st !== r.status) {
    const rq = (await q('SELECT emp_id, doc_key FROM doc_requests WHERE id = $1', [id])).rows[0]; const t = itemTitle(rq.doc_key);
    if (st === 'awaiting_admin') notify('admin', 0, 'Ready for release', t + ' (application #' + id + ') has every department approval.', '#/apps');
    if (st === 'rejected') notify('emp', rq.emp_id, 'Application returned', 'Your ' + t + ' application needs a change. Open Applications to see the note.', '#/dashboard/applications');
  }
}
// every open application must also be approved by the departments marked "required" (reporting managers)
async function addRequired() {
  const ids = (await q(`INSERT INTO request_approvals (request_id, dept_id)
    SELECT r.id, d.id FROM doc_requests r CROSS JOIN departments d
    WHERE r.status IN ('in_review','awaiting_admin','rejected') AND d.active AND d.required
      AND NOT EXISTS (SELECT 1 FROM request_approvals a WHERE a.request_id = r.id AND a.dept_id = d.id)
    RETURNING request_id`)).rows.map((x) => x.request_id);
  for (const id of [...new Set(ids)]) { await q("UPDATE doc_requests SET status = 'in_review', updated_at = now() WHERE id = $1 AND status = 'awaiting_admin'", [id]); }
}
async function createRequest(empId, docKey, reason, by) {
  if (!item(docKey)) return { error: 'Choose a document from the list.' };
  const open = (await q("SELECT 1 FROM doc_requests WHERE emp_id = $1 AND doc_key = $2 AND status IN ('in_review','awaiting_admin','rejected')", [empId, docKey])).rows[0];
  if (open) return { error: 'You already have an open application for this document.' };
  const r = (await q('INSERT INTO doc_requests (emp_id, doc_key, reason, created_by) VALUES ($1,$2,$3,$4) RETURNING id', [empId, docKey, clean(reason, 500), by])).rows[0];
  await q('INSERT INTO request_approvals (request_id, dept_id) SELECT $1, id FROM departments WHERE active AND (required OR $2 = ANY(doc_keys))', [r.id, docKey]);
  await recompute(r.id);
  (await q('SELECT s.id FROM staff s JOIN request_approvals a ON a.dept_id = s.dept_id WHERE a.request_id = $1 AND s.status = $2', [r.id, 'active'])).rows.forEach((s2) => notify('staff', s2.id, 'New application', itemTitle(docKey) + ' (application #' + r.id + ') is waiting for your department.', '#/'));
  if (by === 'employee') notify('admin', 0, 'New application', itemTitle(docKey) + ' requested by an employee (application #' + r.id + ').', '#/apps');
  return { id: r.id };
}
async function shape(rows) {
  const ids = rows.map((r) => r.id);
  const ap = {}; if (ids.length) (await q('SELECT a.*, d.name AS dept_name FROM request_approvals a JOIN departments d ON d.id = a.dept_id WHERE a.request_id = ANY($1) ORDER BY d.name', [ids])).rows.forEach((a) => { (ap[a.request_id] = ap[a.request_id] || []).push({ dept_id: a.dept_id, dept_name: a.dept_name, status: a.status, note: a.note, decided_by: a.decided_by, decided_at: a.decided_at }); });
  const fl = await filesOf('request', ids);
  return rows.map((r) => ({ id: r.id, emp_id: r.emp_id, employee_name: r.employee_name, emp_code: r.emp_code, doc_key: r.doc_key, title: itemTitle(r.doc_key), reason: r.reason, status: r.status, admin_note: r.admin_note, decided_by: r.decided_by, decided_at: r.decided_at, created_at: r.created_at, created_by: r.created_by, data: r.data || {}, approvals: ap[r.id] || [], files: fl[r.id] || [] }));
}
const REQ_SQL = 'SELECT r.*, c.employee_name, c.employee_id AS emp_code FROM doc_requests r JOIN exit_case c ON c.id = r.emp_id';
async function notifyReleased(r) {
  try {
    const mail = require('./mail'); if (!mail.configured || !mail.configured()) return;
    const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [r.emp_id])).rows[0]; const reg = (emp && emp.reg) || {};
    const to = reg.personal_email || reg.work_email; if (!to) return;
    const set = await letterSettings(), t = itemTitle(r.doc_key);
    await mail.sendFile(to, set.company + ': your ' + t + ' is ready', 'Hello ' + (emp.employee_name || '').split(' ')[0] + ',\n\nYour ' + t + ' has been approved and released. Sign in to the employee portal and open Documents to view, print or save it.\n\nEvery released document carries a verification code that anyone can check on our website.\n\n' + set.company);
  } catch (e) { console.error('release email failed:', e.message); }
}
async function releaseRequest(id, who, note) {
  const r = (await q('SELECT * FROM doc_requests WHERE id = $1', [id])).rows[0];
  await q("UPDATE doc_requests SET status = 'released', admin_note = $2, decided_by = $3, decided_at = now(), updated_at = now() WHERE id = $1", [id, clean(note, 500), who]);
  const today = new Date().toISOString().slice(0, 10);
  await q(`INSERT INTO emp_file (emp_id, item_key, status, ready_on, updated_at, updated_by) VALUES ($1,$2,'ready',$3,now(),$4)
    ON CONFLICT (emp_id, item_key) DO UPDATE SET status = CASE WHEN emp_file.status = 'taken' THEN 'taken' ELSE 'ready' END, ready_on = COALESCE(emp_file.ready_on, $3), updated_at = now(), updated_by = $4`, [r.emp_id, r.doc_key, today, who]);
  notify('emp', r.emp_id, 'Document released', 'Your ' + itemTitle(r.doc_key) + ' is ready. Open Documents to view or print it.', '#/dashboard/documents');
  notifyReleased(r);
}

// ---- letter data: everything the templates need, fetched from the employee's record
async function letterSettings() {
  const s = {}; (await q("SELECT key, value FROM settings WHERE key LIKE 'lh\\_%'")).rows.forEach((x) => { s[x.key.slice(3)] = x.value; });
  return { company: s.company || 'I3 Mitrakosh Infotech Private Limited', address: s.address || '123 Sample Street, Sample City 000000, India', cin: s.cin || 'U00000XX0000PTC000000', phone: s.phone || '+91 00000 00000', email: s.email || 'hr@example.com', website: s.website || 'www.example.com',
    logo: s.logo || '', signatory: s.signatory || 'Authorised Signatory', title: s.title || 'Head, Human Resources', signature: s.signature || '', seal: s.seal || '', place: s.place || 'Sample City' };
}
const vcode = (id) => 'I3V-' + String(id).padStart(6, '0') + '-' + crypto.createHmac('sha256', process.env.SESSION_SECRET || 'x').update('verify:' + id).digest('hex').slice(0, 6).toUpperCase();
function cleanData(b) {
  const o = {}; if (!b || typeof b !== 'object') return o;
  Object.keys(b).slice(0, 40).forEach((k) => { if (/^[a-z][a-z0-9_]{0,30}$/.test(k)) o[k] = clean(String(b[k] == null ? '' : b[k]), 200).trim(); });
  return o;
}
async function letterData(emp, rq) {
  const apr = rq ? (await q("SELECT d.name AS dept, a.decided_by, a.decided_at FROM request_approvals a JOIN departments d ON d.id = a.dept_id WHERE a.request_id = $1 AND a.status = 'approved' ORDER BY a.decided_at", [rq.id])).rows.map((x) => ({ dept: x.dept, by: String(x.decided_by || '').replace(/\s*\(.*\)$/, '').replace(/^.*@.*$/, ''), on: x.decided_at ? new Date(x.decided_at).toISOString().slice(0, 10) : '' })) : [];
  const v = emp.reg || {}; const d = (x) => (x ? String(x).slice(0, 10) : '');
  const jd = d(emp.joining_date) || v.joining_date || '', lwd = d(emp.last_working_day) || v.last_working_day || '';
  const t = EX.tenure(jd, lwd || null);
  const cl = {}; (await q('SELECT item_key, status, cleared_on FROM exit_clearance WHERE emp_id = $1', [emp.id])).rows.forEach((x) => { cl[x.item_key] = x; });
  const roleRow = await require('./itroles').forEmployee(emp);
  return { role: roleRow, letterhead: await letterSettings(),
    employee: { name: emp.employee_name, code: emp.employee_id, designation: emp.designation || v.designation || '', department: v.department || '', grade: v.grade || '', location: v.work_location || '', manager: v.reporting_manager || '', joining_date: jd, resignation_date: d(emp.resignation_date) || v.resignation_date || '', last_working_day: lwd, resignation_accepted_on: v.resignation_accepted_on || '', father_name: v.father_name || '', gender: v.gender || '', address: v.current_address || '', email: v.personal_email || '', tenure: t ? t.text : '', skills: v.primary_skills || '', pan: EX.mask(v.pan), uan: EX.mask(v.uan), notice_days: v.notice_period_days || '' },
    clearance: EX.CLEARANCE.map((c) => ({ owner: c.owner, title: c.title, status: (cl[c.key] || {}).status || 'pending', cleared_on: (cl[c.key] || {}).cleared_on ? String(cl[c.key].cleared_on).slice(0, 10) : '' })),
    numbers: { registration: emp.reg_no || '', id: emp.id_no || '' },
    request: rq ? { id: rq.id, key: rq.doc_key, title: itemTitle(rq.doc_key), status: rq.status, released_on: rq.status === 'released' && rq.decided_at ? String(rq.decided_at.toISOString ? rq.decided_at.toISOString() : rq.decided_at).slice(0, 10) : '', data: rq.data || {}, code: vcode(rq.id), approvals: apr } : null };
}

// =============================== admin router (mounted behind admin sign-in + adminOnly)
const admin = express.Router();
const D_FIELDS = (b) => {
  const name = clean(b.name, 60).trim();
  const docs = (Array.isArray(b.doc_keys) ? b.doc_keys : []).filter((k) => item(k));
  const owners = (Array.isArray(b.clr_owners) ? b.clr_owners : []).map((o) => clean(o, 40).trim()).filter(Boolean).slice(0, 20);
  return { name, description: clean(b.description, 300), doc_keys: docs, clr_owners: owners, signup_open: !!b.signup_open, required: !!b.required, active: b.active !== false };
};
admin.get('/meta', (req, res) => res.json({ items: EX.EMPFILE.map((d) => ({ key: d.key, title: d.title, group: d.group })), groups: EX.EMPFILE_GROUPS, owners: OWNERS, roles: RB.ROLE_LABEL, perms: RB.ROLES }));
admin.get('/departments', wrap(async (req, res) => {
  const rows = (await q(`SELECT d.*, (SELECT count(*) FROM staff s WHERE s.dept_id = d.id AND s.status = 'active')::int AS staff_active, (SELECT count(*) FROM staff s WHERE s.dept_id = d.id AND s.status = 'pending')::int AS staff_pending,
    (SELECT count(*) FROM request_approvals a WHERE a.dept_id = d.id AND a.status = 'pending')::int AS open_items FROM departments d ORDER BY d.name`)).rows;
  const fl = await filesOf('dept', rows.map((r) => r.id));
  res.json(rows.map((r) => ({ ...r, files: fl[r.id] || [] })));
}));
admin.post('/departments', wrap(async (req, res) => {
  const f = D_FIELDS(req.body || {});
  if (!f.name) return bad(res, 'Enter a department name.');
  const slug = slugify(f.name); if (!slug) return bad(res, 'Use letters or numbers in the name.');
  try { const r = await q('INSERT INTO departments (name, slug, description, doc_keys, clr_owners, signup_open, active, required) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id', [f.name, slug, f.description, f.doc_keys, f.clr_owners, f.signup_open, f.active, f.required]); await addRequired(); res.json({ id: r.rows[0].id }); }
  catch (e) { if (e.code === '23505') return bad(res, 'A department with this name already exists.'); throw e; }
}));
admin.put('/departments/:id', wrap(async (req, res) => {
  const f = D_FIELDS(req.body || {}); if (!f.name) return bad(res, 'Enter a department name.');
  try {
    const r = await q('UPDATE departments SET name=$2, description=$3, doc_keys=$4, clr_owners=$5, signup_open=$6, active=$7, required=$8 WHERE id=$1 RETURNING id', [req.params.id, f.name, f.description, f.doc_keys, f.clr_owners, f.signup_open, f.active, f.required]);
    if (!r.rows[0]) return bad(res, 'Department not found.', 404); await addRequired(); res.json({ ok: true });
  } catch (e) { if (e.code === '23505') return bad(res, 'A department with this name already exists.'); throw e; }
}));
admin.delete('/departments/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const open = (await q("SELECT 1 FROM request_approvals a JOIN doc_requests r ON r.id = a.request_id WHERE a.dept_id = $1 AND r.status = 'in_review' AND a.status = 'pending' LIMIT 1", [id])).rows[0];
  if (open) return bad(res, 'This department still has open applications. Reassign or finish them first.');
  const files = (await q("SELECT stored_name FROM uploads WHERE scope = 'dept' AND ref_id = $1", [id])).rows;
  await q("DELETE FROM uploads WHERE scope = 'dept' AND ref_id = $1", [id]);
  await q('DELETE FROM departments WHERE id = $1', [id]);
  files.forEach((f) => { try { fs.unlinkSync(path.join(DIR, path.basename(f.stored_name))); } catch (e) {} });
  await q("DELETE FROM session WHERE (sess::jsonb)->>'staffDept' = $1", [String(id)]).catch(() => {});
  res.json({ ok: true });
}));
admin.post('/departments/:id/files', takeFile, wrap(async (req, res) => { const f = await saveUpload(req, res, 'dept', parseInt(req.params.id, 10), 'admin', req.session.user.name); if (f) res.json(f); }));
admin.delete('/departments/:id/files/:fid', wrap(async (req, res) => res.json({ ok: await removeUpload(parseInt(req.params.fid, 10), 'dept', parseInt(req.params.id, 10)) })));

const STAFF_SQL = 'SELECT s.id, s.dept_id, d.name AS dept_name, s.name, s.email, s.role, s.status, s.registered_via, s.created_at, s.last_login, s.invite_token, s.invite_expires FROM staff s JOIN departments d ON d.id = s.dept_id';
admin.get('/staff', wrap(async (req, res) => res.json((await q(STAFF_SQL + ' ORDER BY d.name, s.name')).rows)));
admin.post('/staff', wrap(async (req, res) => {
  const b = req.body || {}, name = clean(b.name, 80).trim(), email = clean(b.email, 200).trim().toLowerCase();
  const dept = parseInt(b.dept_id, 10), role = b.role;
  if (!V.name(name, "member's name").ok) return bad(res, V.name(name, "member's name").error);
  if (!EMAIL.test(email)) return bad(res, 'Enter a valid email address.');
  if (!RB.ROLES[role]) return bad(res, 'Choose a role.');
  if (!(await q('SELECT 1 FROM departments WHERE id = $1', [dept])).rows[0]) return bad(res, 'Choose a department.');
  let hash = '', status = 'invited', token = tok(), temp = '';
  if (b.mode === 'password') { temp = 'Tmp-' + crypto.randomBytes(5).toString('hex') + '9'; hash = await bcrypt.hash(temp, 10); status = 'active'; token = ''; }
  try {
    const r = await q("INSERT INTO staff (dept_id, name, email, pw_hash, role, status, invite_token, invite_expires, registered_via) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'admin') RETURNING id", [dept, name, email, hash, role, status, token, token ? new Date(Date.now() + 14 * 86400000) : null]);
    res.json({ id: r.rows[0].id, invite_token: token, temp_password: temp });
  } catch (e) { if (e.code === '23505') return bad(res, 'Someone with this email already has a department login.'); throw e; }
}));
admin.put('/staff/:id', wrap(async (req, res) => {
  const b = req.body || {}, name = clean(b.name, 80).trim(), role = b.role, dept = parseInt(b.dept_id, 10);
  if (!name || !RB.ROLES[role]) return bad(res, 'Enter a name and choose a role.');
  if (!(await q('SELECT 1 FROM departments WHERE id = $1', [dept])).rows[0]) return bad(res, 'Choose a department.');
  const r = await q('UPDATE staff SET name=$2, role=$3, dept_id=$4 WHERE id=$1 RETURNING id', [req.params.id, name, role, dept]);
  if (!r.rows[0]) return bad(res, 'Member not found.', 404);
  await q("DELETE FROM session WHERE (sess::jsonb)->>'staffId' = $1", [String(req.params.id)]).catch(() => {});
  res.json({ ok: true });
}));
admin.post('/staff/:id/action', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10), a = (req.body || {}).action;
  const s = (await q('SELECT * FROM staff WHERE id = $1', [id])).rows[0];
  if (!s) return bad(res, 'Member not found.', 404);
  const drop = () => q("DELETE FROM session WHERE (sess::jsonb)->>'staffId' = $1", [String(id)]).catch(() => {});
  if (a === 'approve') { if (s.status !== 'pending') return bad(res, 'This member is not waiting for approval.'); await q("UPDATE staff SET status = 'active' WHERE id = $1", [id]); return res.json({ ok: true }); }
  if (a === 'suspend') { await q("UPDATE staff SET status = 'suspended' WHERE id = $1", [id]); await drop(); return res.json({ ok: true }); }
  if (a === 'activate') { if (!s.pw_hash) return bad(res, 'This member has not set a password yet. Send an invite instead.'); await q("UPDATE staff SET status = 'active' WHERE id = $1", [id]); return res.json({ ok: true }); }
  if (a === 'invite') { const t = tok(); await q("UPDATE staff SET invite_token=$2, invite_expires=$3, status = CASE WHEN status='suspended' THEN status ELSE 'invited' END WHERE id=$1", [id, t, new Date(Date.now() + 14 * 86400000)]); return res.json({ invite_token: t }); }
  if (a === 'reset') { const temp = 'Tmp-' + crypto.randomBytes(5).toString('hex') + '9'; await q("UPDATE staff SET pw_hash=$2, invite_token='', status = CASE WHEN status='suspended' THEN status ELSE 'active' END WHERE id=$1", [id, await bcrypt.hash(temp, 10)]); await drop(); return res.json({ temp_password: temp }); }
  bad(res, 'Unknown action.');
}));
admin.delete('/staff/:id', wrap(async (req, res) => {
  await q('DELETE FROM staff WHERE id = $1', [req.params.id]);
  await q("DELETE FROM session WHERE (sess::jsonb)->>'staffId' = $1", [String(req.params.id)]).catch(() => {});
  res.json({ ok: true });
}));

admin.get('/requests', wrap(async (req, res) => {
  const st = clean(req.query.status, 20), emp = parseInt(req.query.emp, 10);
  const where = [], params = [];
  if (st) { params.push(st); where.push('r.status = $' + params.length); }
  if (emp) { params.push(emp); where.push('r.emp_id = $' + params.length); }
  res.json(await shape((await q(REQ_SQL + (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' ORDER BY r.created_at DESC LIMIT 500', params)).rows));
}));
admin.get('/requests/:id', wrap(async (req, res) => {
  const rows = (await q(REQ_SQL + ' WHERE r.id = $1', [req.params.id])).rows;
  if (!rows[0]) return bad(res, 'Application not found.', 404);
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [rows[0].emp_id])).rows[0];
  res.json({ request: (await shape(rows))[0], letter: await letterData(emp, rows[0]) });
}));
admin.put('/requests/:id/data', wrap(async (req, res) => {
  const r = await q('UPDATE doc_requests SET data = $2, updated_at = now() WHERE id = $1 RETURNING id', [req.params.id, JSON.stringify(cleanData(req.body && req.body.data))]);
  if (!r.rows[0]) return bad(res, 'Application not found.', 404); res.json({ ok: true });
}));
admin.post('/requests', wrap(async (req, res) => {
  const b = req.body || {}, emp = parseInt(b.emp_id, 10);
  if (!(await q('SELECT 1 FROM exit_case WHERE id = $1', [emp])).rows[0]) return bad(res, 'Choose an employee.');
  const r = await createRequest(emp, b.doc_key, b.reason, 'admin');
  if (r.error) return bad(res, r.error);
  res.json({ id: r.id });
}));
admin.post('/requests/:id/decision', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10), b = req.body || {}, who = req.session.user.email;
  const r = (await q('SELECT * FROM doc_requests WHERE id = $1', [id])).rows[0];
  if (!r) return bad(res, 'Application not found.', 404);
  if (b.decision === 'approve') {
    if (r.status !== 'awaiting_admin') return bad(res, 'Every required approval has to be given before the administrator can release this document.');
    if (r.status === 'released') return bad(res, 'Already released.');
    await releaseRequest(id, who, b.note); return res.json({ ok: true });
  }
  if (b.decision === 'reject') { await q("UPDATE doc_requests SET status = 'rejected', admin_note = $2, decided_by = $3, decided_at = now(), updated_at = now() WHERE id = $1", [id, clean(b.note, 500), who]); notify('emp', r.emp_id, 'Application returned', 'Your ' + itemTitle(r.doc_key) + ' application was returned by the administrator.', '#/dashboard/applications'); return res.json({ ok: true }); }
  if (b.decision === 'reopen') { await q("UPDATE request_approvals SET status = 'pending', note = '', decided_by = '', decided_at = NULL WHERE request_id = $1", [id]); await q("UPDATE doc_requests SET status = 'in_review', updated_at = now() WHERE id = $1", [id]); await recompute(id); return res.json({ ok: true }); }
  bad(res, 'Unknown decision.');
}));
admin.put('/requests/:id/approvals/:dept', wrap(async (req, res) => {
  const st = (req.body || {}).status;
  if (!['pending', 'approved', 'rejected'].includes(st)) return bad(res, 'Choose a valid status.');
  const r = await q("UPDATE request_approvals SET status=$3, note=$4, decided_by=$5, decided_at = CASE WHEN $3='pending' THEN NULL ELSE now() END WHERE request_id=$1 AND dept_id=$2 RETURNING id", [req.params.id, req.params.dept, st, clean((req.body || {}).note, 500), req.session.user.email]);
  if (!r.rows[0]) return bad(res, 'Not found.', 404);
  await recompute(parseInt(req.params.id, 10)); res.json({ ok: true });
}));
admin.delete('/requests/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const files = (await q("SELECT stored_name FROM uploads WHERE scope = 'request' AND ref_id = $1", [id])).rows;
  await q("DELETE FROM uploads WHERE scope = 'request' AND ref_id = $1", [id]);
  await q('DELETE FROM doc_requests WHERE id = $1', [id]);
  files.forEach((f) => { try { fs.unlinkSync(path.join(DIR, path.basename(f.stored_name))); } catch (e) {} });
  res.json({ ok: true });
}));
admin.post('/requests/:id/files', takeFile, wrap(async (req, res) => { const f = await saveUpload(req, res, 'request', parseInt(req.params.id, 10), 'admin', req.session.user.name); if (f) res.json(f); }));
admin.delete('/requests/:id/files/:fid', wrap(async (req, res) => res.json({ ok: await removeUpload(parseInt(req.params.fid, 10), 'request', parseInt(req.params.id, 10)) })));
admin.get('/files/:fid', wrap(async (req, res) => sendUpload(res, parseInt(req.params.fid, 10))));
// notifications: one small set of routes mounted for each audience
function notifRoutes(router, who, mw) {
  mw = mw || ((req, res, next) => next());
  router.get('/notifications', mw, wrap(async (req, res) => {
    const [aud, id] = who(req);
    const rows = (await q('SELECT id, title, body, link, is_read, created_at FROM notifications WHERE aud = $1 AND aud_id = $2 ORDER BY created_at DESC LIMIT 30', [aud, id])).rows;
    res.json({ unread: rows.filter((n) => !n.is_read).length, items: rows });
  }));
  router.post('/notifications/read', mw, wrap(async (req, res) => {
    const [aud, id] = who(req);
    await q('UPDATE notifications SET is_read = true WHERE aud = $1 AND aud_id = $2 AND is_read = false', [aud, id]);
    await q("DELETE FROM notifications WHERE is_read AND created_at < now() - interval '60 days'");
    res.json({ ok: true });
  }));
}
notifRoutes(admin, () => ['admin', 0]);
admin.get('/analytics', wrap(async (req, res) => {
  const st = (await q("SELECT status, count(*)::int AS n FROM doc_requests GROUP BY status")).rows;
  const dept = (await q(`SELECT d.id, d.name, count(*) FILTER (WHERE a.status = 'pending' AND r.status = 'in_review')::int AS waiting, count(*) FILTER (WHERE a.status = 'approved')::int AS approved,
      count(*) FILTER (WHERE a.status = 'rejected')::int AS returned, COALESCE(round(avg(EXTRACT(EPOCH FROM (a.decided_at - r.created_at)) / 86400) FILTER (WHERE a.decided_at IS NOT NULL)::numeric, 1), 0)::float AS avg_days
    FROM departments d LEFT JOIN request_approvals a ON a.dept_id = d.id LEFT JOIN doc_requests r ON r.id = a.request_id WHERE d.active GROUP BY d.id, d.name ORDER BY d.name`)).rows;
  const days = (await q(`SELECT to_char(g, 'YYYY-MM-DD') AS day, (SELECT count(*) FROM doc_requests WHERE created_at::date = g)::int AS created, (SELECT count(*) FROM doc_requests WHERE status = 'released' AND decided_at::date = g)::int AS released
    FROM generate_series(current_date - 29, current_date, '1 day') g ORDER BY g`)).rows;
  const top = (await q("SELECT doc_key, count(*)::int AS n FROM doc_requests GROUP BY doc_key ORDER BY n DESC, doc_key LIMIT 6")).rows.map((x) => ({ key: x.doc_key, title: itemTitle(x.doc_key), n: x.n }));
  const avg = (await q("SELECT COALESCE(round(avg(EXTRACT(EPOCH FROM (decided_at - created_at)) / 86400)::numeric, 1), 0)::float AS d FROM doc_requests WHERE status = 'released'")).rows[0].d;
  res.json({ status: st, departments: dept, days, top, avg_days: avg });
}));
const csvCell = (v) => { let t = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
admin.get('/requests.csv', wrap(async (req, res) => {
  const rows = await shape((await q(REQ_SQL + ' ORDER BY r.created_at DESC LIMIT 5000')).rows);
  const head = ['Application', 'Employee', 'Employee code', 'Document', 'Status', 'Applied on', 'Departments', 'Reason'];
  const out = [head.map(csvCell).join(',')].concat(rows.map((r) => [r.id, r.employee_name, r.emp_code, r.title, r.status, String(r.created_at).slice(0, 10), (r.approvals || []).map((a) => a.dept_name + ': ' + a.status).join('; '), r.reason].map(csvCell).join(',')));
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="applications.csv"', 'Cache-Control': 'no-store' }); res.send('\ufeff' + out.join('\r\n'));
}));
admin.post('/requests/bulk', wrap(async (req, res) => {
  const b = req.body || {}, ids = Array.isArray(b.emp_ids) ? b.emp_ids.map((x) => parseInt(x, 10)).filter(Boolean).slice(0, 200) : [];
  if (!ids.length) return bad(res, 'Choose at least one employee.');
  let created = 0, skipped = 0;
  for (const id of ids) { const r = await createRequest(id, clean(b.doc_key, 60), clean(b.reason, 500), 'admin'); if (r.error) { if (/Choose a document/.test(r.error)) return bad(res, r.error); skipped++; } else created++; }
  res.json({ created, skipped });
}));
admin.get('/summary', wrap(async (req, res) => {
  const c = (await q(`SELECT (SELECT count(*) FROM doc_requests WHERE status = 'awaiting_admin')::int AS awaiting, (SELECT count(*) FROM doc_requests WHERE status = 'in_review')::int AS in_review,
    (SELECT count(*) FROM doc_requests WHERE status = 'released')::int AS released, (SELECT count(*) FROM departments WHERE active)::int AS departments,
    (SELECT count(*) FROM staff WHERE status = 'pending')::int AS staff_pending, (SELECT count(*) FROM staff WHERE status = 'active')::int AS staff_active`)).rows[0];
  res.json(c);
}));
admin.get('/letterhead', wrap(async (req, res) => res.json(await letterSettings())));
admin.put('/letterhead', wrap(async (req, res) => {
  const b = req.body || {}, keys = ['company', 'address', 'cin', 'phone', 'email', 'website', 'signatory', 'title', 'place'];
  for (const k of keys) if (typeof b[k] === 'string') await q("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", ['lh_' + k, clean(b[k], 200).trim()]);
  for (const k of ['logo', 'signature', 'seal']) if (typeof b[k] === 'string') {
    const v = b[k]; if (v && !/^\/uploads\/[a-f0-9]+\.(png|jpg|webp|gif)$/.test(v)) return bad(res, 'Choose the image from the gallery.');
    await q("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", ['lh_' + k, v]);
  }
  res.json({ ok: true });
}));
admin.get('/letter/:emp', wrap(async (req, res) => {
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [req.params.emp])).rows[0];
  if (!emp) return bad(res, 'Employee not found.', 404); res.json(await letterData(emp));
}));

// =============================== staff router (/api/staff, own session cookie)
const staff = express.Router();
const sOut = (s, d) => ({ id: s.id, name: s.name, email: s.email, role: s.role, role_label: RB.ROLE_LABEL[s.role], perms: RB.perms(s.role), dept: { id: d.id, slug: d.slug, name: d.name, description: d.description, doc_keys: d.doc_keys, clr_owners: d.clr_owners } });
staff.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) { try { if (new URL(origin).host !== req.headers.host) return bad(res, 'Request blocked.', 403); } catch (e) { return bad(res, 'Request blocked.', 403); } }
  next();
});
staff.post('/login', staffLoginLimit, wrap(async (req, res) => {
  const email = clean((req.body || {}).email, 200).trim().toLowerCase(), pw = String((req.body || {}).password || '').slice(0, 100);
  const s = email ? (await q('SELECT * FROM staff WHERE lower(email) = $1', [email])).rows[0] : null;
  const ok = await bcrypt.compare(pw, s && s.pw_hash ? s.pw_hash : DUMMY);
  if (!s || !ok) return bad(res, 'The email or password is not right.', 401);
  if (s.status === 'pending') return bad(res, 'Your account is waiting for approval by the administrator.', 403, { pending: true });
  if (s.status !== 'active') return bad(res, 'Your account is suspended. Please contact the administrator.', 403, { suspended: true });
  await new Promise((a, b) => req.session.regenerate((e) => (e ? b(e) : a())));
  req.session.staffId = s.id; req.session.staffDept = s.dept_id; req.session.csrf = crypto.randomBytes(24).toString('hex');
  await q('UPDATE staff SET last_login = now() WHERE id = $1', [s.id]);
  res.json({ ok: true, csrf: req.session.csrf });
}));
staff.post('/logout', (req, res) => { req.session.destroy(() => { res.clearCookie('i3staff'); res.json({ ok: true }); }); });
// join by invite link
staff.get('/invite/:token', staffOpenLimit, wrap(async (req, res) => {
  const t = String(req.params.token || ''); if (!/^[A-Za-z0-9_-]{20,64}$/.test(t)) return bad(res, 'This link is not valid any more.', 410);
  const s = (await q("SELECT s.*, d.name AS dept_name FROM staff s JOIN departments d ON d.id = s.dept_id WHERE s.invite_token = $1", [t])).rows[0];
  if (!s || (s.invite_expires && new Date(s.invite_expires) < new Date())) return bad(res, 'This link is not valid any more. Ask the administrator for a new one.', 410);
  res.json({ name: s.name, email: s.email, dept: s.dept_name, role: RB.ROLE_LABEL[s.role] });
}));
staff.post('/invite/:token', staffOpenLimit, wrap(async (req, res) => {
  const t = String(req.params.token || ''); const b = req.body || {};
  const s = /^[A-Za-z0-9_-]{20,64}$/.test(t) ? (await q('SELECT * FROM staff WHERE invite_token = $1', [t])).rows[0] : null;
  if (!s || (s.invite_expires && new Date(s.invite_expires) < new Date())) return bad(res, 'This link is not valid any more. Ask the administrator for a new one.', 410);
  const e = pwError(b.password); if (e) return bad(res, e);
  if (b.password !== b.confirm) return bad(res, 'The two passwords do not match.');
  const name = clean(b.name, 80).trim() || s.name;
  await q("UPDATE staff SET pw_hash=$2, name=$3, status = CASE WHEN status='suspended' THEN status ELSE 'active' END, invite_token='', invite_expires=NULL, registered_via = 'invite' WHERE id=$1", [s.id, await bcrypt.hash(b.password, 10), name]);
  res.json({ ok: true, email: s.email });
}));
// open sign-up page of a department (needs admin approval)
staff.get('/signup/:slug', staffOpenLimit, wrap(async (req, res) => {
  const d = (await q('SELECT name, description FROM departments WHERE slug = $1 AND signup_open AND active', [clean(req.params.slug, 60)])).rows[0];
  if (!d) return bad(res, 'Sign-up is not open for this department.', 404); res.json(d);
}));
staff.post('/signup/:slug', staffOpenLimit, wrap(async (req, res) => {
  const d = (await q('SELECT id FROM departments WHERE slug = $1 AND signup_open AND active', [clean(req.params.slug, 60)])).rows[0];
  if (!d) return bad(res, 'Sign-up is not open for this department.', 404);
  const b = req.body || {}, name = clean(b.name, 80).trim(), email = clean(b.email, 200).trim().toLowerCase();
  if (!V.name(name).ok) return bad(res, V.name(name).error); if (!EMAIL.test(email)) return bad(res, 'Enter a valid email address.');
  const e = pwError(b.password); if (e) return bad(res, e);
  if (b.password !== b.confirm) return bad(res, 'The two passwords do not match.');
  try { await q("INSERT INTO staff (dept_id, name, email, pw_hash, role, status, registered_via) VALUES ($1,$2,$3,$4,'member','pending','signup')", [d.id, name, email, await bcrypt.hash(b.password, 10)]); }
  catch (er) { if (er.code === '23505') return bad(res, 'This email already has a department login.'); throw er; }
  res.json({ ok: true });
}));

async function staffAuth(req, res, next) {
  try {
    const id = req.session && req.session.staffId; if (!id) return bad(res, 'Please sign in.', 401);
    const s = (await q('SELECT s.*, d.id AS d_id FROM staff s JOIN departments d ON d.id = s.dept_id WHERE s.id = $1 AND d.active', [id])).rows[0];
    if (!s || s.status !== 'active') return req.session.destroy(() => bad(res, 'Please sign in.', 401));
    if (!['GET', 'HEAD'].includes(req.method) && req.get('x-csrf-token') !== req.session.csrf) return bad(res, 'Your session expired. Reload the page.', 403);
    req.staff = s; req.dept = (await q('SELECT * FROM departments WHERE id = $1', [s.dept_id])).rows[0]; next();
  } catch (e) { next(e); }
}
const need = (perm) => (req, res, next) => (RB.can(req.staff.role, perm) ? next() : bad(res, 'Your role does not allow this.', 403));
staff.get('/me', (req, res, next) => (req.session && req.session.staffId ? next() : res.json({ staff: null })), staffAuth, wrap(async (req, res) => {
  const c = (await q(`SELECT count(*) FILTER (WHERE a.status = 'pending' AND r.status = 'in_review')::int AS pending, count(*) FILTER (WHERE a.status = 'approved')::int AS approved, count(*) FILTER (WHERE a.status = 'rejected')::int AS rejected FROM request_approvals a JOIN doc_requests r ON r.id = a.request_id WHERE a.dept_id = $1`, [req.dept.id])).rows[0];
  res.json({ staff: sOut(req.staff, req.dept), csrf: req.session.csrf, counts: c, items: EX.EMPFILE.map((d) => ({ key: d.key, title: d.title })), clearance: EX.CLEARANCE.map((c2) => ({ key: c2.key, owner: c2.owner, title: c2.title, detail: c2.detail })) });
}));
staff.use(staffAuth);
notifRoutes(staff, (req) => ['staff', req.staff.id]);

// ---- notice periods, seen and extended (by request) from the HR department panel
const hrOnly = (req, res, next) => (/^human/.test(req.dept.slug || '') ? next() : bad(res, 'Only the HR department can use this.', 403));
staff.get('/notices', need('view'), hrOnly, wrap(async (req, res) => {
  const rows = (await q(`SELECT e.id, e.employee_name, e.employee_id AS code, e.designation, e.notice_days, e.notice_issued_on, e.resignation_date, e.last_working_day, e.access_until,
      (SELECT row_to_json(r) FROM (SELECT id, new_date, reason, status, decision_note FROM notice_requests WHERE emp_id = e.id ORDER BY created_at DESC LIMIT 1) r) AS last_request
    FROM exit_case e WHERE e.notice_issued_on IS NOT NULL ORDER BY e.last_working_day NULLS LAST LIMIT 300`)).rows;
  const grace = Number(((await q("SELECT value FROM settings WHERE key = 'portal_grace_days'")).rows[0] || {}).value) || 0;
  res.json(rows.map((r) => ({ ...r, access: EX.accessWindow(r, grace) })));
}));
staff.post('/notices/:emp/extend', need('edit'), hrOnly, wrap(async (req, res) => {
  const b = req.body || {}, e = (await q('SELECT id, employee_name, last_working_day, notice_issued_on FROM exit_case WHERE id = $1', [parseInt(req.params.emp, 10) || 0])).rows[0];
  if (!e || !e.notice_issued_on) return bad(res, 'No notice period found for this employee.', 404);
  if (!EX.isDate(b.new_date)) return bad(res, 'Enter a valid date.');
  const cur = e.last_working_day ? new Date(e.last_working_day).toISOString().slice(0, 10) : '';
  if (cur && b.new_date <= cur) return bad(res, 'The new date must be after the current last working day.');
  if (b.new_date > new Date(Date.now() + 400 * 86400000).toISOString().slice(0, 10)) return bad(res, 'The new date is too far away.');
  const reason = clean(b.reason, 300).trim(); if (reason.length < 5) return bad(res, 'Give a short reason for the extension.');
  if ((await q("SELECT 1 FROM notice_requests WHERE emp_id = $1 AND status = 'pending'", [e.id])).rowCount) return bad(res, 'An extension request is already waiting for the administrator.', 409);
  await q('INSERT INTO notice_requests (emp_id, requested_by, requested_kind, old_date, new_date, reason) VALUES ($1,$2,$3,$4,$5,$6)', [e.id, req.staff.name + ' (' + req.staff.email + ')', 'staff', e.last_working_day, b.new_date, reason]);
  await require('./notify').admins('Extension requested: ' + e.employee_name, req.staff.name + ' asks to move the last working day to ' + b.new_date.split('-').reverse().join('-') + '. ' + reason, '#/exit/' + e.id);
  res.json({ ok: true });
}));
staff.use('/offers', hrOnly, (req, res, next) => need(req.method === 'GET' ? 'view' : 'edit')(req, res, next), require('./offers').makeRouter({ staff: true }));
const deptRequest = async (req, res) => {
  const rows = (await q(REQ_SQL + ' WHERE r.id = $1 AND EXISTS (SELECT 1 FROM request_approvals a WHERE a.request_id = r.id AND a.dept_id = $2)', [req.params.id, req.dept.id])).rows;
  if (!rows[0]) { bad(res, 'Application not found.', 404); return null; } return rows[0];
};
staff.get('/queue', need('view'), wrap(async (req, res) => {
  const rows = (await q(REQ_SQL + ' JOIN request_approvals a ON a.request_id = r.id AND a.dept_id = $1 ORDER BY r.created_at DESC LIMIT 300', [req.dept.id])).rows;
  const out = await shape(rows); res.json(out.map((r) => ({ ...r, mine: r.approvals.find((a) => a.dept_id === req.dept.id) })));
}));
staff.get('/requests/:id', need('view'), wrap(async (req, res) => {
  const r = await deptRequest(req, res); if (!r) return;
  const emp = (await q('SELECT * FROM exit_case WHERE id = $1', [r.emp_id])).rows[0];
  const sh = (await shape([r]))[0]; const ld = await letterData(emp, r);
  res.json({ request: sh, mine: sh.approvals.find((a) => a.dept_id === req.dept.id), letter: ld, can: RB.perms(req.staff.role) });
}));
staff.put('/requests/:id/data', need('edit'), wrap(async (req, res) => {
  const r = await deptRequest(req, res); if (!r) return;
  if (!['in_review', 'rejected'].includes(r.status)) return bad(res, 'This application is no longer with the departments.');
  await q('UPDATE doc_requests SET data = $2, updated_at = now() WHERE id = $1', [r.id, JSON.stringify(cleanData(req.body && req.body.data))]); res.json({ ok: true });
}));
staff.post('/requests/:id/decision', need('approve'), wrap(async (req, res) => {
  const r = await deptRequest(req, res); if (!r) return;
  if (!['in_review', 'rejected'].includes(r.status)) return bad(res, 'This application is no longer with the departments.');
  const dec = (req.body || {}).decision;
  if (!['approved', 'rejected'].includes(dec)) return bad(res, 'Choose approve or reject.');
  const note = clean((req.body || {}).note, 500).trim();
  if (dec === 'rejected' && !note) return bad(res, 'Write a short reason so the employee knows what to fix.');
  await q('UPDATE request_approvals SET status=$3, note=$4, decided_by=$5, decided_at=now() WHERE request_id=$1 AND dept_id=$2', [r.id, req.dept.id, dec, note, req.staff.name + ' (' + req.dept.name + ')']);
  await recompute(r.id); res.json({ ok: true });
}));
staff.post('/requests/:id/files', need('upload'), takeFile, wrap(async (req, res) => {
  const r = await deptRequest(req, res); if (!r) return;
  const f = await saveUpload(req, res, 'request', r.id, 'staff', req.staff.name + ' (' + req.dept.name + ')'); if (f) res.json(f);
}));
staff.get('/files/:fid', need('view'), wrap(async (req, res) => sendUpload(res, parseInt(req.params.fid, 10), async (x) => {
  if (x.scope === 'dept') return x.ref_id === req.dept.id;
  return !!(await q('SELECT 1 FROM request_approvals WHERE request_id = $1 AND dept_id = $2', [x.ref_id, req.dept.id])).rows[0];
})));
staff.delete('/files/:fid', need('edit'), wrap(async (req, res) => {
  const x = (await q('SELECT * FROM uploads WHERE id = $1', [req.params.fid])).rows[0];
  if (!x) return bad(res, 'File not found.', 404);
  const mine = x.by_name.startsWith(req.staff.name + ' (') || RB.can(req.staff.role, 'team');
  const scoped = x.scope === 'dept' ? x.ref_id === req.dept.id : !!(await q('SELECT 1 FROM request_approvals WHERE request_id = $1 AND dept_id = $2', [x.ref_id, req.dept.id])).rows[0];
  if (!scoped || !mine || x.by_kind === 'admin') return bad(res, 'You cannot remove this file.', 403);
  res.json({ ok: await removeUpload(x.id, x.scope, x.ref_id) });
}));
staff.get('/space', need('view'), wrap(async (req, res) => res.json((await filesOf('dept', [req.dept.id]))[req.dept.id] || [])));
staff.post('/space', need('upload'), takeFile, wrap(async (req, res) => { const f = await saveUpload(req, res, 'dept', req.dept.id, 'staff', req.staff.name + ' (' + req.dept.name + ')'); if (f) res.json(f); }));
// clearance sign-off for the items this department owns
staff.get('/clearance', need('view'), wrap(async (req, res) => {
  const mine = EX.CLEARANCE.filter((c) => req.dept.clr_owners.includes(c.owner));
  if (!mine.length) return res.json({ items: [], employees: [] });
  const emps = (await q("SELECT id, employee_name, employee_id, last_working_day FROM exit_case WHERE account_status <> 'none' OR reg_status = 'submitted' ORDER BY employee_name")).rows;
  const cl = {}; (await q('SELECT * FROM exit_clearance WHERE item_key = ANY($1)', [mine.map((m) => m.key)])).rows.forEach((x) => { cl[x.emp_id + ':' + x.item_key] = x; });
  res.json({ items: mine.map((m) => ({ key: m.key, title: m.title, detail: m.detail })), employees: emps.map((e) => ({ id: e.id, name: e.employee_name, code: e.employee_id, last_working_day: e.last_working_day || '', status: Object.fromEntries(mine.map((m) => [m.key, (cl[e.id + ':' + m.key] || {}).status || 'pending'])) })) });
}));
staff.put('/clearance/:emp/:key', need('approve'), wrap(async (req, res) => {
  const def = EX.CLEARANCE.find((c) => c.key === req.params.key);
  if (!def || !req.dept.clr_owners.includes(def.owner)) return bad(res, 'This item does not belong to your department.', 403);
  const st = (req.body || {}).status; if (!EX.CLEARANCE_STATUS.includes(st)) return bad(res, 'Choose a valid status.');
  if (!(await q('SELECT 1 FROM exit_case WHERE id = $1', [req.params.emp])).rows[0]) return bad(res, 'Employee not found.', 404);
  await q(`INSERT INTO exit_clearance (emp_id, item_key, status, cleared_on, remarks, updated_at, updated_by) VALUES ($1,$2,$3,$4,$5,now(),$6)
    ON CONFLICT (emp_id, item_key) DO UPDATE SET status=$3, cleared_on=$4, remarks=$5, updated_at=now(), updated_by=$6`,
  [req.params.emp, def.key, st, st === 'pending' ? null : new Date().toISOString().slice(0, 10), clean((req.body || {}).remarks, 300), req.staff.name + ' (' + req.dept.name + ')']);
  res.json({ ok: true });
}));
// team (department head)
staff.get('/team', need('team'), wrap(async (req, res) => res.json((await q(STAFF_SQL + ' WHERE s.dept_id = $1 ORDER BY s.name', [req.dept.id])).rows.map((s) => ({ ...s, invite_token: undefined })))));
staff.post('/team/:id/action', need('team'), wrap(async (req, res) => {
  const s = (await q('SELECT * FROM staff WHERE id = $1 AND dept_id = $2', [req.params.id, req.dept.id])).rows[0];
  if (!s || s.id === req.staff.id) return bad(res, 'You cannot change this member.', 403);
  const a = (req.body || {}).action;
  if (a === 'approve' && s.status === 'pending') await q("UPDATE staff SET status = 'active' WHERE id = $1", [s.id]);
  else if (a === 'suspend') { await q("UPDATE staff SET status = 'suspended' WHERE id = $1", [s.id]); await q("DELETE FROM session WHERE (sess::jsonb)->>'staffId' = $1", [String(s.id)]).catch(() => {}); }
  else if (a === 'activate' && s.pw_hash) await q("UPDATE staff SET status = 'active' WHERE id = $1", [s.id]);
  else if (a === 'role' && ['approver', 'member', 'viewer'].includes((req.body || {}).role)) await q('UPDATE staff SET role = $2 WHERE id = $1', [s.id, req.body.role]);
  else return bad(res, 'That action is not available.');
  res.json({ ok: true });
}));
staff.use((req, res) => bad(res, 'Not found.', 404));
staff.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong on the server.' }); });

// =============================== employee portal additions
function mountPortal(router, me) {
  notifRoutes(router, (req) => ['emp', req.emp.id], me);
  router.get('/requests', me, wrap(async (req, res) => {
    const rows = (await q(REQ_SQL + ' WHERE r.emp_id = $1 ORDER BY r.created_at DESC', [req.emp.id])).rows;
    const out = await shape(rows);
    res.json({ requests: out.map((r) => ({ ...r, files: r.files.filter((f) => f.by_kind !== 'staff').map((f) => ({ id: f.id, file_name: f.file_name, by_kind: f.by_kind, by_name: f.by_name, size: f.size, created_at: f.created_at })), admin_note: r.admin_note })),
      catalog: EX.EMPFILE.map((d) => ({ key: d.key, title: d.title, group: d.group, detail: d.detail })), groups: EX.EMPFILE_GROUPS });
  }));
  router.post('/requests', me, wrap(async (req, res) => {
    const r = await createRequest(req.emp.id, (req.body || {}).doc_key, (req.body || {}).reason, 'employee');
    if (r.error) return bad(res, r.error); res.json({ id: r.id });
  }));
  const own = async (req, res) => { const r = (await q('SELECT * FROM doc_requests WHERE id = $1 AND emp_id = $2', [req.params.id, req.emp.id])).rows[0]; if (!r) { bad(res, 'Application not found.', 404); return null; } return r; };
  router.post('/requests/:id/cancel', me, wrap(async (req, res) => {
    const r = await own(req, res); if (!r) return;
    if (!['in_review', 'rejected', 'awaiting_admin'].includes(r.status)) return bad(res, 'This application cannot be cancelled.');
    await q("UPDATE doc_requests SET status = 'cancelled', updated_at = now() WHERE id = $1", [r.id]); res.json({ ok: true });
  }));
  router.post('/requests/:id/files', me, takeFile, wrap(async (req, res) => {
    const r = await own(req, res); if (!r) { if (req.file) fs.unlink(req.file.path, () => {}); return; }
    if (['released', 'cancelled'].includes(r.status)) { if (req.file) fs.unlink(req.file.path, () => {}); return bad(res, 'This application is closed.'); }
    const n = (await q("SELECT count(*)::int AS n FROM uploads WHERE scope = 'request' AND ref_id = $1 AND by_kind = 'employee'", [r.id])).rows[0].n;
    if (n >= 5) { if (req.file) fs.unlink(req.file.path, () => {}); return bad(res, 'You can attach up to 5 files to one application.'); }
    const f = await saveUpload(req, res, 'request', r.id, 'employee', req.emp.employee_name); if (f) res.json(f);
  }));
  router.get('/request-files/:fid', me, wrap(async (req, res) => sendUpload(res, parseInt(req.params.fid, 10), async (x) => x.scope === 'request' && !!(await q('SELECT 1 FROM doc_requests WHERE id = $1 AND emp_id = $2', [x.ref_id, req.emp.id])).rows[0])));
  router.get('/letter/:key', me, wrap(async (req, res) => {
    const x = (await q("SELECT 1 FROM emp_file WHERE emp_id = $1 AND item_key = $2 AND status IN ('ready','taken')", [req.emp.id, req.params.key])).rows[0];
    if (!x) return bad(res, 'This document has not been released yet.', 404);
    const rq = (await q("SELECT * FROM doc_requests WHERE emp_id = $1 AND doc_key = $2 AND status = 'released' ORDER BY decided_at DESC LIMIT 1", [req.emp.id, req.params.key])).rows[0];
    res.json(await letterData(req.emp, rq));
  }));
}

async function seedDefaults() {
  if ((await q('SELECT count(*)::int AS n FROM departments')).rows[0].n) return false;
  const D = [
    ['Human Resources', 'Letters, policies and the exit process.', ['relieving-letter', 'experience-letter', 'no-dues', 'nda-noncompete', 'bonus-letters', 'offer-letter', 'appointment-letter', 'joining-kit', 'confidentiality-agreement', 'increment-letters', 'promotion-letter', 'appraisal-letters', 'health-insurance', 'pf-documents'], ['HR']],
    ['Reporting Managers', 'Managers confirm the exit and approve every document for their team.', [], []],
    ['Finance and Payroll', 'Salary, tax and settlement documents.', ['fnf-settlement', 'form-16', 'payslips', 'leave-encashment', 'form-12bb', 'gratuity'], ['Finance']],
    ['IT and Engineering', 'Laptops, accounts and system access.', [], ['IT', 'Engineering']],
    ['Admin and Delivery', 'Cards, facilities and client handover.', ['id-card-copy'], ['Admin', 'Delivery']],
  ];
  for (const [n, d, k, o] of D) await q('INSERT INTO departments (name, slug, description, doc_keys, clr_owners, required, signup_open) VALUES ($1,$2,$3,$4,$5,$6,$7)', [n, slugify(n), d, k, o, /^Reporting/.test(n), /^Reporting/.test(n)]);
  return true;
}
async function verify(code) {
  if (/^I3C-/i.test(String(code || '').trim())) return require('./idcard').verifyCard(code);
  const m = /^I3V-(\d{6})-([0-9A-F]{6})$/.exec(String(code || '').trim().toUpperCase());
  if (!m || vcode(parseInt(m[1], 10)) !== m[0]) return { found: false };
  const r = (await q("SELECT r.*, c.employee_name FROM doc_requests r JOIN exit_case c ON c.id = r.emp_id WHERE r.id = $1", [parseInt(m[1], 10)])).rows[0];
  if (!r) return { found: false };
  const set = await letterSettings(); const nm = String(r.employee_name || '').split(/\s+/);
  return { found: true, valid: r.status === 'released', status: r.status, document: itemTitle(r.doc_key), employee: nm[0] + (nm.length > 1 ? ' ' + nm[nm.length - 1][0] + '.' : ''), company: set.company, issued: r.status === 'released' && r.decided_at ? new Date(r.decided_at).toISOString().slice(0, 10) : '' };
}
module.exports = { verify, admin, staff, mountPortal, seedDefaults, createRequest, recompute, releaseRequest, letterData, DIR };
