// Employee portal: registration by link, sign-in, and a read-only exit dashboard.
const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const { q } = require('./db');
const { wrap, clean } = require('./util');
const EX = require('./exitdocs');
const IDC = require('./idcard');

const router = express.Router();
const bad = (res, msg, code = 400, extra) => res.status(code).json({ error: msg, ...(extra || {}) });
const EMP_DIR = path.join(__dirname, '..', 'private', 'employee-file');
const lim = (n, ms, msg) => rateLimit({ windowMs: ms, limit: n, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
const loginLimit = lim(Number(process.env.PORTAL_LOGIN_LIMIT || 10), 15 * 60 * 1000, 'Too many sign-in attempts. Try again in 15 minutes.');
const inviteLimit = lim(Number(process.env.PORTAL_INVITE_LIMIT || 120), 15 * 60 * 1000, 'Too many requests. Try again in a few minutes.');
const grace = async () => Number(((await q("SELECT value FROM settings WHERE key = 'portal_grace_days'")).rows[0] || {}).value) || 0;
const CLOSED = (w) => 'Your last working day was ' + w.last_working_day.split('-').reverse().join('-') + ', so dashboard access has closed. Please contact HR if you need a document.';
const DUMMY = bcrypt.hashSync('not-a-real-password', 10);
const dateOrNull = (v) => (EX.isDate(v) ? v : null);

const COMMON = ['password', 'welcome', 'qwerty', 'letmein', 'admin', 'iloveyou', 'abc123', '123456', 'changeme', 'mitrakosh'];
// ctx: names and numbers the password must not contain (the employee's own name, ID, email).
function pwError(p, ctx) {
  p = String(p || '');
  if (p.length < 10) return 'Use at least 10 characters.';
  if (p.length > 100) return 'Use 100 characters or fewer.';
  if (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p)) return 'Use a mix of upper case and lower case letters and at least one number.';
  if (/\s/.test(p)) return 'Do not use spaces.';
  if (/(.)\1{3,}/.test(p)) return 'Do not repeat the same character four or more times.';
  const low = p.toLowerCase();
  if (COMMON.some((w) => low.includes(w))) return 'This password is too easy to guess. Choose something less common.';
  const bits = (ctx || []).map((x) => String(x || '').toLowerCase()).flatMap((x) => x.split(/[\s@._-]+/)).filter((x) => x.length >= 4);
  if (bits.some((b) => low.includes(b))) return 'Do not use your name, ID number or email inside the password.';
  return '';
}

// ---- registration by link
async function inviteRow(token) {
  token = String(token || '');
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const r = (await q("SELECT * FROM exit_case WHERE invite_token = $1 AND invite_token <> ''", [token])).rows[0];
  if (!r) return null;
  if (r.reg_status === 'submitted') return null;
  if (r.invite_expires && new Date(r.invite_expires) < new Date()) return null;
  return r;
}
const GONE = 'This registration link is not valid any more. Ask HR for a new link.';

router.get('/invite/:token', inviteLimit, wrap(async (req, res) => {
  const r = await inviteRow(req.params.token);
  if (!r) return bad(res, GONE, 410);
  const v = r.reg || {};
  // The name and code are set by HR and stay fixed.
  res.json({ uploads: IDC.status(r), upload_rules: IDC.rules(), employee: { name: r.employee_name, code: r.employee_id, designation: r.designation, company: r.company }, expires_at: r.invite_expires, form: EX.SECTIONS, values: { ...v, ...(r.notice_issued_on ? noticeValues(r) : {}), employee_name: r.employee_name || v.employee_name || '', employee_id: r.employee_id || v.employee_id || '', designation: v.designation || r.designation || '', company: v.company || r.company || '' }, locked: { employee_name: !!r.employee_name, employee_id: !!r.employee_id, ...(r.notice_issued_on ? { resignation_date: true, last_working_day: true, notice_period_days: true } : {}) } });
}));

const iso10 = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const noticeValues = (r) => ({ resignation_date: iso10(r.resignation_date), last_working_day: iso10(r.last_working_day), notice_period_days: r.notice_days == null ? '' : r.notice_days });
function mergeValues(r, body) {
  const v = EX.sanitise((body || {}).values, clean);
  if (r.employee_name) v.employee_name = r.employee_name;
  if (r.employee_id) v.employee_id = r.employee_id;
  if (r.notice_issued_on) Object.assign(v, noticeValues(r));
  return v;
}
router.put('/invite/:token/draft', inviteLimit, wrap(async (req, res) => {
  const r = await inviteRow(req.params.token);
  if (!r) return bad(res, GONE, 410);
  const v = mergeValues(r, req.body);
  await q("UPDATE exit_case SET reg = $1::jsonb, reg_status = 'draft', updated_at = now() WHERE id = $2", [JSON.stringify(v), r.id]);
  res.json({ ok: true });
}));
router.post('/invite/:token/submit', inviteLimit, wrap(async (req, res) => {
  const r = await inviteRow(req.params.token);
  if (!r) return bad(res, GONE, 410);
  const v = mergeValues(r, req.body);
  const errors = EX.validate(v);
  const pe = pwError((req.body || {}).password, [r.employee_name, r.employee_id, v.personal_email, v.work_email]);
  if (!r.photo_file) errors.photo = 'Upload your photo.';
  if (!r.signature_file) errors.signature = 'Upload your signature.';
  if (pe) errors.password = pe;
  else if ((req.body || {}).password !== (req.body || {}).confirm) errors.confirm = 'The two passwords do not match.';
  if (Object.keys(errors).length) return res.status(422).json({ error: 'Fix ' + Object.keys(errors).length + ' field' + (Object.keys(errors).length === 1 ? '' : 's') + ' before submitting.', errors });
  const nr = (await q("SELECT nextval('exit_reg_seq') AS n")).rows[0].n, ni = (await q("SELECT nextval('exit_id_seq') AS n")).rows[0].n;
  const no = EX.fmtReg(nr), idn = EX.fmtId(ni);
  const hash = await bcrypt.hash(req.body.password, 10);
  const upd = await q(`UPDATE exit_case SET employee_name=$1, employee_id=$2, designation=$3, company=$4, joining_date=$5, resignation_date=CASE WHEN notice_issued_on IS NOT NULL THEN resignation_date ELSE $6 END, last_working_day=CASE WHEN notice_issued_on IS NOT NULL THEN last_working_day ELSE $7 END, reg=$8::jsonb,
      reg_status='submitted', reg_no=$9, id_no=$10, submitted_at=now(), pw_hash=$11, account_status='active', registered_via='self', invite_token='', invite_used_at=now(), updated_at=now()
    WHERE id=$12 AND invite_token=$13 AND reg_status <> 'submitted'`,
  [v.employee_name, v.employee_id, v.designation, v.company, dateOrNull(v.joining_date), dateOrNull(v.resignation_date), dateOrNull(v.last_working_day), JSON.stringify(v), no, idn, hash, r.id, req.params.token]);
  if (!upd.rowCount) return bad(res, GONE, 410);
  await q("INSERT INTO audit_log (user_email, action, detail) VALUES ('employee', 'employee self-registered', $1)", [no + ' ' + v.employee_name]);
  res.json({ ok: true, registration_no: no, id_no: idn });
}));

IDC.mountInvite(router, inviteLimit, inviteRow, GONE);

// ---- sign in
// Five wrong passwords in a row lock the account for 15 minutes. The message is the same whether the
// ID does not exist, the password is wrong or the account is locked, so it cannot be used to find IDs.
const MAX_FAILS = Number(process.env.PORTAL_MAX_FAILS || 5), LOCK_MIN = 15;
const NOPE = 'The ID number or password is not right. After 5 wrong tries the account is locked for 15 minutes.';
router.post('/login', loginLimit, wrap(async (req, res) => {
  const body = req.body || {};
  if (typeof body.id !== 'string' || typeof body.password !== 'string') return bad(res, NOPE, 401);
  const id = clean(body.id, 40).trim(), pw = body.password.slice(0, 100);
  const r = /^[A-Za-z0-9-]{3,40}$/.test(id) ? (await q("SELECT * FROM exit_case WHERE lower(id_no) = lower($1) AND id_no <> '' AND account_status <> 'none'", [id])).rows[0] : null;
  const okPw = await bcrypt.compare(pw, r && r.pw_hash ? r.pw_hash : DUMMY);
  const locked = r && r.locked_until && new Date(r.locked_until) > new Date();
  if (!r || locked || !okPw) {
    if (r && !locked && !okPw) {
      const n = (await q('UPDATE exit_case SET login_fails = login_fails + 1 WHERE id = $1 RETURNING login_fails', [r.id])).rows[0].login_fails;
      if (n >= MAX_FAILS) { await q("UPDATE exit_case SET locked_until = now() + interval '" + LOCK_MIN + " minutes', login_fails = 0 WHERE id = $1", [r.id]); await q("INSERT INTO audit_log (user_email, action, detail) VALUES ('employee', 'employee account locked', $1)", [r.id_no + ' after repeated wrong passwords']); }
    }
    return bad(res, NOPE, 401);
  }
  if (r.account_status !== 'active') return bad(res, 'Your account is suspended. Please contact HR.', 403, { suspended: true });
  const win = EX.accessWindow(r, await grace());
  if (win.closed) return bad(res, CLOSED(win), 403, { closed: true });
  await new Promise((ok, no) => req.session.regenerate((e) => (e ? no(e) : ok())));
  req.session.empId = r.id;
  await q('UPDATE exit_case SET last_portal_login = now(), login_fails = 0, locked_until = NULL WHERE id = $1', [r.id]);
  res.json({ ok: true });
}));
router.post('/logout', (req, res) => { req.session.destroy(() => { res.clearCookie('nmemp'); res.json({ ok: true }); }); });

async function me(req, res, next) {
  try {
    const id = req.session && req.session.empId;
    if (!id) return bad(res, 'Please sign in.', 401);
    const r = (await q('SELECT * FROM exit_case WHERE id = $1', [id])).rows[0];
    if (!r || r.account_status === 'none') return req.session.destroy(() => bad(res, 'Please sign in.', 401));
    if (r.account_status !== 'active') return req.session.destroy(() => { res.clearCookie('nmemp'); bad(res, 'Your account is suspended. Please contact HR.', 403, { suspended: true }); });
    const win = EX.accessWindow(r, await grace());
    if (win.closed) return req.session.destroy(() => { res.clearCookie('nmemp'); bad(res, CLOSED(win), 403, { closed: true }); });
    req.emp = r; req.win = win; next();
  } catch (e) { next(e); }
}
const released = (x) => x && (x.status === 'ready' || x.status === 'taken');

router.get('/me', me, wrap(async (req, res) => {
  const r = req.emp, reg = { ...(r.reg || {}) };
  reg.pan = EX.mask(reg.pan); reg.uan = EX.mask(reg.uan);
  const clr = {}; (await q('SELECT * FROM exit_clearance WHERE emp_id = $1', [r.id])).rows.forEach((x) => { clr[x.item_key] = x; });
  const ef = {}; (await q('SELECT * FROM emp_file WHERE emp_id = $1', [r.id])).rows.forEach((x) => { ef[x.item_key] = x; });
  const items = EX.EMPFILE.map((d) => { const x = ef[d.key] || {}; const st = x.status || 'pending'; const rel = released(x); return { key: d.key, group: d.group, title: d.title, detail: d.detail, status: st, ready_on: rel ? x.ready_on || '' : '', taken_on: x.taken_on || '', reference: rel ? x.reference || '' : '', download: rel && !!x.stored_name, file_name: rel && x.stored_name ? x.file_name : '' }; });
  const clearance = EX.CLEARANCE.map((d) => { const x = clr[d.key] || {}; return { key: d.key, owner: d.owner, title: d.title, status: x.status || 'pending', cleared_on: x.cleared_on || '' }; });
  res.json({
    locked: true,
    case: { name: r.employee_name, code: r.employee_id, designation: r.designation, company: r.company, joining_date: r.joining_date || '', resignation_date: r.resignation_date || '', last_working_day: r.last_working_day || '' },
    numbers: { registration: r.reg_no, id: r.id_no }, access: req.win, account: { last_login: r.last_portal_login, pw_changed_at: r.pw_changed_at }, uploads: IDC.status(r), submitted_at: r.submitted_at, tenure: EX.tenure(r.joining_date || '', r.last_working_day || null),
    form: EX.SECTIONS, values: reg, groups: EX.EMPFILE_GROUPS, items, clearance,
  });
}));
router.get('/file/:key', me, wrap(async (req, res) => {
  const x = (await q('SELECT * FROM emp_file WHERE emp_id = $1 AND item_key = $2', [req.emp.id, req.params.key])).rows[0];
  if (!released(x) || !x.stored_name) return bad(res, 'This document has not been released yet.', 404);
  res.set({ 'Content-Type': x.mime, 'Content-Disposition': 'inline; filename="' + x.file_name.replace(/"/g, '') + '"', 'X-Content-Type-Options': 'nosniff' });
  res.sendFile(path.join(EMP_DIR, path.basename(x.stored_name)));
}));
router.post('/change-password', loginLimit, me, wrap(async (req, res) => {
  const b = req.body || {}, r = req.emp;
  if (typeof b.current !== 'string' || typeof b.next !== 'string') return bad(res, 'Enter your current and new password.');
  if (!(await bcrypt.compare(b.current.slice(0, 100), r.pw_hash || DUMMY))) return bad(res, 'Your current password is not right.', 403);
  const pe = pwError(b.next, [r.employee_name, r.employee_id, r.id_no, (r.reg || {}).personal_email, (r.reg || {}).work_email]);
  if (pe) return bad(res, pe, 422);
  if (b.next !== b.confirm) return bad(res, 'The two new passwords do not match.', 422);
  if (await bcrypt.compare(b.next, r.pw_hash || DUMMY)) return bad(res, 'Choose a password you have not used just now.', 422);
  await q('UPDATE exit_case SET pw_hash = $1, pw_changed_at = now(), login_fails = 0, locked_until = NULL WHERE id = $2', [await bcrypt.hash(b.next, 10), r.id]);
  // sign out every other session of this account
  try { await q("DELETE FROM session WHERE sess::jsonb ->> 'empId' = $1 AND sid <> $2", [String(r.id), req.sessionID]); } catch (e) {}
  await q("INSERT INTO audit_log (user_email, action, detail) VALUES ('employee', 'employee changed password', $1)", [r.id_no]);
  res.json({ ok: true });
}));
IDC.mountPortal(router, me);
require('./workflow').mountPortal(router, me);
router.use((req, res) => bad(res, 'Not found.', 404));
router.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong on the server.' }); });
module.exports = router;
