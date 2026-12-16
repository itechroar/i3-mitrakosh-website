// Offer letters. Prepared and edited by HR or the administrator (every save keeps a version),
// approved by the administrator, sent to the candidate by email or link, answered by the candidate.
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { q } = require('./db');
const { wrap, clean } = require('./util');
const V = require('./validate');
const NT = require('./notify');
const mail = require('./mail');

const bad = (res, msg, code = 400, extra) => res.status(code).json({ error: msg, ...(extra || {}) });
const TEMPLATES = [
  { key: 'classic', name: 'Classic letterhead', note: 'Centred letterhead, serif text, a quiet and traditional look.' },
  { key: 'modern', name: 'Modern sidebar', note: 'Coloured side panel with the key terms, clean sans-serif text.' },
  { key: 'formal', name: 'Formal boxed', note: 'Boxed header and a ruled key-terms table. Suits larger companies.' },
  { key: 'executive', name: 'Executive navy', note: 'Full-width navy header with a gold rule and serif text. For senior roles.' },
  { key: 'elegant', name: 'Elegant bordered', note: 'Double-bordered page with a monogram. Calm and ceremonial.' },
  { key: 'corporate', name: 'Corporate band', note: 'Blue accent bar, reference panel and striped tables.' },
  { key: 'tech', name: 'Tech gradient', note: 'Dark gradient header and card-style key terms. For product and IT teams.' },
  { key: 'royal', name: 'Royal crest', note: 'Maroon and gold crest with an ornamental divider. Ceremonial and premium.' },
  { key: 'minimal', name: 'Minimal mono', note: 'Black and white, lots of space, small and precise. For design-led firms.' },
  { key: 'swiss', name: 'Swiss grid', note: 'Bold left-aligned header with a red marker and a strict grid.' },
  { key: 'sunrise', name: 'Sunrise warm', note: 'Warm orange accents with a coloured side edge. Friendly and energetic.' },
  { key: 'legal', name: 'Legal formal', note: 'Double rules, justified serif text and upper-case headings, like a deed.' },
];
const DEFAULT_BENEFITS = ['Provident fund and gratuity as per law', 'Group medical insurance for you and your family', 'Group accident cover', 'Paid leave and public holidays as per company policy', 'Maternity and paternity benefits as per law', 'Learning budget and paid certification support', 'Laptop and accessories for work'];
const DEFAULT_RESPONSIBILITIES = ['Design, build and maintain the features assigned to your team, to the quality standard of the company', 'Write clear, tested and documented work, and take part in reviews of your own and others\' work', 'Plan your tasks with your manager, give regular status updates and raise risks early', 'Work with other teams and, where needed, with clients, in a polite and professional way', 'Keep learning, and share what you learn with the team', 'Follow security, privacy and quality processes in every task'];
const DEFAULT_NEXT_STEPS = ['Read this letter and its annexures carefully. Ask HR if anything is unclear.', 'Accept the offer online, or sign and return it, before the validity date.', 'Send the documents listed under "Documents to bring" to HR before your joining date.', 'You will receive your joining instructions, system access details and induction plan a few days before you join.', 'Hand in your resignation to your present employer, and complete your notice, so that you can join on time.'];
const DEFAULT_DOCUMENTS = ['Two passport-size photographs', 'Proof of identity (Aadhaar or passport) and PAN card', 'Proof of address', 'Education certificates and mark sheets', 'Relieving letter and last three payslips from your previous employer', 'Bank account details for salary credit'];
const DEFAULT_TERMS = [
  { title: 'Nature of employment and probation', text: 'This is an offer of full-time employment. For the first period stated in the key terms (the probation period) we will assess your work, conduct and fit with the team. Your employment is confirmed in writing only after a satisfactory review. The company may extend probation once, by up to three months, if more time is needed to decide. Until confirmation, either side may end the employment with 15 days written notice.' },
  { title: 'Compensation, payment and tax', text: 'Your salary is paid monthly, in arrears, into your bank account by the last working day of the month. The figures in Annexure A are gross amounts before deductions. The company will deduct income tax at source (TDS) as the law requires, together with your share of provident fund and any other statutory deduction. Each year you will declare your investments so that tax can be worked out correctly, and you will receive Form 16.' },
  { title: 'Variable pay, bonus and revisions', text: 'Any variable pay, bonus, joining bonus or increment is at the discretion of the company and depends on company results and your own performance. It is not part of your fixed salary unless this letter says so. Salary is reviewed once a year under the company policy, and a review does not guarantee an increase.' },
  { title: 'Place of work, transfer and remote work', text: 'You will be based at the work location in the key terms. The company may ask you to work from another office or a client site in India, with reasonable notice, and may allow remote or hybrid work under its policy. Travel on company work will be reimbursed under the travel policy.' },
  { title: 'Working hours, leave and holidays', text: 'Your normal working hours are in the key terms, and you may be asked to work extra hours when the business needs it. You will get paid leave, sick leave and public holidays as set out in the leave policy in force. Leave is earned each month, and unused leave is carried forward or encashed only as that policy states. Unapproved absence may be treated as loss of pay.' },
  { title: 'Duties and reporting', text: 'You will do the work described under "Role and responsibilities" in this letter and any other reasonable work linked to your role. You will report to the person named in the key terms, and the company may change your reporting line, duties or title as the business changes, while keeping your pay the same or better.' },
  { title: 'Confidentiality', text: 'You will keep secret all non-public information about the company, its clients, staff and systems, both during employment and after it ends. You will use such information only for company work, and you will return all company material and devices on leaving.' },
  { title: 'Ownership of work and intellectual property', text: 'All software, designs, documents, ideas and other work you create in the course of your job, or using company time, tools or information, belong to the company. You agree to sign any paper needed to confirm this. Work you made before joining, and listed by you in writing at joining, remains yours.' },
  { title: 'Outside work and conflict of interest', text: 'While you work with us you will not take up other paid work, run a business, or work for a competitor or a client of the company, unless the company gives written permission. You will tell your manager at once about any situation in which your own interests could conflict with the company.' },
  { title: 'Background verification and documents', text: 'This offer depends on satisfactory verification of your identity, education, past employment and address, and on you providing the documents listed under "Documents to bring" in this letter on or before the date of joining. If any information you gave proves false or incomplete, the company may withdraw the offer or end your employment without notice.' },
  { title: 'Data protection and information security', text: 'You will handle personal data according to the Digital Personal Data Protection Act, 2023 and the company data protection and information security policies. You will use company systems only for work, keep your passwords safe, and report any suspected data incident to the security team at once. The company will use your own personal data for HR, payroll and legal purposes as described in its privacy notice for employees.' },
  { title: 'Code of conduct and workplace safety', text: 'You will follow the company code of conduct and the policies shared with you. The company does not tolerate discrimination, harassment or bribery. Complaints of sexual harassment are handled by the Internal Committee under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.' },
  { title: 'Notice and ending of employment', text: 'After confirmation, either side may end the employment by giving the notice period in the key terms in writing, or by paying salary for the shortfall. The company may end employment without notice or pay in lieu in the case of serious misconduct, fraud, breach of confidentiality or a criminal offence. On leaving you will complete handover, return company property and complete exit formalities before your final settlement, which is paid within the time allowed by law.' },
  { title: 'Entire agreement and changes', text: 'This letter, with its annexures and the company policies, is the whole agreement about your employment and replaces earlier discussions. The company may update its policies from time to time and will tell you. Any change to this letter must be in writing and signed by the company.' },
  { title: 'Acceptance and joining', text: 'Please accept this offer, by signing and returning it or by accepting online, on or before the validity date. If you do not join on the date stated without prior written agreement, the company may withdraw the offer. The company may also withdraw the offer before you join if any condition in this letter is not met.' },
  { title: 'Governing law', text: 'This letter is governed by the laws of India. The courts at the city of the company\'s registered office have jurisdiction over any dispute.' },
];
const S = (v, n) => clean(v, n).trim();
const day = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(new Date(v));
const money = (n) => Number.isFinite(n) && n >= 0 && n <= 1e10;

// Checks and cleans the letter fields. Returns { data } or { errors }.
function check(raw) {
  const b = raw && typeof raw === 'object' ? raw : {}, e = {}, d = {};
  const text = (k, label, max, req) => { const v = S(b[k], max); if (req && !v) e[k] = label + ' is required.'; else if (v && !V.noMarkup(v)) e[k] = 'Remove the tags or script from ' + label.toLowerCase() + '.'; d[k] = v; };
  text('candidate_name', 'Candidate name', 100, true); if (d.candidate_name && !V.name(d.candidate_name).ok) e.candidate_name = 'Use letters, spaces and . \' - only.';
  text('candidate_email', 'Candidate email', 160, true); d.candidate_email = d.candidate_email.toLowerCase(); if (d.candidate_email && !V.email(d.candidate_email).ok) e.candidate_email = 'Enter a valid email address.';
  text('candidate_mobile', 'Mobile', 20, false); if (d.candidate_mobile && !V.mobile(d.candidate_mobile).ok) e.candidate_mobile = 'Enter a valid 10-digit Indian mobile number.';
  text('candidate_address', 'Address', 300, false);
  text('position', 'Position', 100, true); text('department', 'Department', 100, false); text('location', 'Work location', 100, false);
  text('employment_type', 'Employment type', 40, false); text('reporting_to', 'Reporting to', 100, false); text('working_hours', 'Working hours', 100, false);
  text('intro', 'Opening paragraph', 1500, false); text('closing', 'Closing paragraph', 800, false);
  text('signatory_name', 'Signatory name', 100, true); text('signatory_title', 'Signatory title', 100, true);
  text('company', 'Company name', 160, true); text('company_address', 'Company address', 300, false);
  text('company_tagline', 'Tagline', 100, false); text('company_phone', 'Company phone', 40, false); text('company_website', 'Website', 120, false);
  text('company_cin', 'CIN', 25, false); text('company_gstin', 'GSTIN', 20, false); text('company_email', 'Company email', 160, false);
  d.company_cin = d.company_cin.toUpperCase(); d.company_gstin = d.company_gstin.toUpperCase();
  if (d.company_cin && !/^[A-Z0-9]{10,25}$/.test(d.company_cin)) e.company_cin = 'Use letters and digits only, for example U72900MH2015PTC000000.';
  if (d.company_gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(d.company_gstin)) e.company_gstin = 'A GSTIN has 15 characters, for example 27ABCDE1234F1Z5.';
  if (d.company_email && !V.email(d.company_email).ok) e.company_email = 'Enter a valid email address.';
  if (d.company_website && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/[\w\-./%?=&#]*)?$/i.test(d.company_website)) e.company_website = 'Enter a website such as www.example.com.';
  if (d.company_phone && !/^[+\d][\d\s()-]{6,}$/.test(d.company_phone)) e.company_phone = 'Enter a valid phone number.';
  for (const k of ['company_logo', 'company_signature', 'company_seal']) { const v = S(b[k], 80); if (v && !/^\/uploads\/[a-f0-9]+\.(png|jpg|webp|gif)$/.test(v)) e[k] = 'Choose the image from the gallery.'; d[k] = v; }
  for (const k of ['offer_date', 'joining_date', 'valid_until']) { d[k] = S(b[k], 10); if (!isDate(d[k])) e[k] = 'Enter a valid date.'; }
  if (!e.offer_date && !e.joining_date && d.joining_date < d.offer_date) e.joining_date = 'Joining date cannot be before the offer date.';
  if (!e.offer_date && !e.valid_until && d.valid_until < d.offer_date) e.valid_until = 'The offer cannot expire before it is made.';
  const num = (k, label, lo, hi) => { const v = Number(b[k]); if (b[k] === '' || b[k] == null || !Number.isInteger(v) || v < lo || v > hi) e[k] = label + ' must be a whole number from ' + lo + ' to ' + hi + '.'; d[k] = Number.isInteger(v) ? v : null; };
  num('probation_months', 'Probation (months)', 0, 24); num('notice_days', 'Notice period (days)', 0, 180);
  const ctc = Number(b.ctc); if (!Number.isInteger(ctc) || ctc < 1 || !money(ctc)) e.ctc = 'Enter the yearly CTC in rupees as a whole number.'; d.ctc = Number.isInteger(ctc) ? ctc : 0;
  d.components = [];
  if (Array.isArray(b.components)) {
    if (b.components.length > 15) e.components = 'Use at most 15 salary components.';
    for (const c of b.components.slice(0, 15)) {
      const name = S(c && c.name, 60), cnote = S(c && c.note, 240), amt = Number(c && c.annual);
      if (!name && !amt) continue;
      if (!name || !V.noMarkup(name)) { e.components = 'Every component needs a name.'; break; }
      if (!Number.isInteger(amt) || amt < 0 || !money(amt)) { e.components = 'Amounts must be whole rupees, not negative.'; break; }
      if (cnote && !V.noMarkup(cnote)) { e.components = 'Remove the tags or script from the notes.'; break; } d.components.push({ name, annual: amt, note: cnote });
    }
    if (!e.components && !e.ctc && d.components.length && Math.abs(d.components.reduce((t, c) => t + c.annual, 0) - d.ctc) > 1) e.components = 'The components add up to ' + d.components.reduce((t, c) => t + c.annual, 0).toLocaleString('en-IN') + ', which is not the CTC of ' + d.ctc.toLocaleString('en-IN') + '.';
  } else e.components = 'Add the salary components.';
  if (!d.components.length && !e.components) e.components = 'Add at least one salary component.';
  d.terms = [];
  if (Array.isArray(b.terms)) {
    if (b.terms.length > 20) e.terms = 'Use at most 20 terms.';
    for (const t of b.terms.slice(0, 20)) { const title = S(t && t.title, 80), tx = S(t && t.text, 2000); if (!title && !tx) continue; if (!V.noMarkup(title + tx)) { e.terms = 'Remove the tags or script from the terms.'; break; } d.terms.push({ title, text: tx }); }
  }
  for (const [k, label] of [['benefits', 'benefits'], ['documents', 'documents'], ['responsibilities', 'responsibilities'], ['next_steps', 'steps']]) {
    d[k] = [];
    if (Array.isArray(b[k])) {
      if (b[k].length > 15) e[k] = 'Use at most 15 ' + label + '.';
      for (const x of b[k].slice(0, 15)) { const t = S(x, 200); if (!t) continue; if (!V.noMarkup(t)) { e[k] = 'Remove the tags or script from the ' + label + '.'; break; } d[k].push(t); }
    }
  }
  return Object.keys(e).length ? { errors: e } : { data: d };
}

const settingsKeys = ['company', 'address', 'tagline', 'gstin', 'signatory', 'signatory_title', 'valid_days'];
async function defaults() {
  const s = {}; (await q("SELECT key, value FROM settings WHERE key LIKE 'offer_%'")).rows.forEach((r) => { s[r.key.slice(6)] = r.value; });
  const lh = {}; (await q("SELECT key, value FROM settings WHERE key LIKE 'lh\\_%'")).rows.forEach((r) => { lh[r.key.slice(3)] = r.value; });
  const co = { company: s.company || lh.company || 'I3 Mitrakosh Infotech Private Limited', company_address: s.address || lh.address || '2nd Floor, Sample Tower, Pune 411001, Maharashtra', company_tagline: s.tagline || '', company_cin: lh.cin || '', company_gstin: s.gstin || '', company_phone: lh.phone || '', company_email: lh.email || '', company_website: lh.website || '', company_logo: lh.logo || '', company_signature: lh.signature || '', company_seal: lh.seal || '' };
  const today = new Date().toISOString().slice(0, 10), add = (n) => { const x = new Date(today + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  return { settings: { company: co.company, address: co.company_address, tagline: co.company_tagline, gstin: co.company_gstin, signatory: s.signatory || lh.signatory || 'Meera Kulkarni', signatory_title: s.signatory_title || lh.title || 'Head of Human Resources', valid_days: Number(s.valid_days) || 7 }, company_defaults: co,
    terms: DEFAULT_TERMS, benefits: DEFAULT_BENEFITS, documents: DEFAULT_DOCUMENTS, responsibilities: DEFAULT_RESPONSIBILITIES, next_steps: DEFAULT_NEXT_STEPS, today, templates: TEMPLATES,
    blank: { benefits: DEFAULT_BENEFITS, documents: DEFAULT_DOCUMENTS, responsibilities: DEFAULT_RESPONSIBILITIES, next_steps: DEFAULT_NEXT_STEPS, offer_date: today, valid_until: add(Number(s.valid_days) || 7), joining_date: add(30), probation_months: 6, notice_days: 60, employment_type: 'Full-time, permanent', working_hours: '9:30 am to 6:30 pm, Monday to Friday', intro: 'Thank you for the time you gave us during the selection process. We enjoyed meeting you, and we were impressed by your skills, your experience and the way you approach problems. We are pleased to offer you the position described below.\n\nThis letter sets out the main terms of your employment. The key terms are on this page, your pay is explained in Annexure A, and the detailed conditions follow. Please read all of it before you accept.', closing: 'We believe you will do well with us, and we look forward to welcoming you on your joining date. If you have any question about this letter, please write to the HR team before you accept.' } };
}
const newToken = () => crypto.randomBytes(16).toString('hex');
const SELECT = 'id, ref_no, status, template, version, candidate_name, candidate_email, position, valid_until, note, created_by, approved_by, approved_at, sent_at, sent_to, sent_version, responded_at, response_name, response_note, created_at, updated_at';
const row = (o) => ({ ...o, valid_until: day(o.valid_until) });

// ---------- router used by the admin panel and (with limits) by the HR department panel
function makeRouter(opt) {
  const r = express.Router(), staffMode = !!opt.staff;
  const who = (req) => (staffMode ? req.staff.name + ' (' + req.staff.email + ')' : req.session.user.email);
  const log = (req, action, detail) => q('INSERT INTO audit_log (user_email, action, detail) VALUES ($1,$2,$3)', [staffMode ? 'hr:' + req.staff.email : req.session.user.email, action, detail]).catch(() => {});
  const load = wrap(async (req, res, next) => {
    const o = (await q('SELECT * FROM offers WHERE id = $1', [parseInt(req.params.id, 10) || 0])).rows[0];
    if (!o) return bad(res, 'Offer not found.', 404); req.offer = o; next();
  });
  const link = (req, o) => (process.env.SITE_URL ? process.env.SITE_URL.replace(/\/$/, '') : req.protocol + '://' + req.get('host')) + '/offer/#' + o.token;
  const FROZEN = ['accepted', 'declined', 'withdrawn'];

  r.get('/', wrap(async (req, res) => {
    const rows = (await q('SELECT ' + SELECT + ' FROM offers ORDER BY updated_at DESC LIMIT 500')).rows.map(row);
    res.json({ offers: rows, ...(await defaults()) });
  }));
  r.put('/settings', wrap(async (req, res) => {
    const b = req.body || {}, v = { company: S(b.company, 160), address: S(b.address, 300), tagline: S(b.tagline, 100), gstin: S(b.gstin, 20).toUpperCase(), signatory: S(b.signatory, 100), signatory_title: S(b.signatory_title, 100), valid_days: String(Math.min(60, Math.max(1, parseInt(b.valid_days, 10) || 7))) };
    if (!v.company || !v.signatory || !v.signatory_title) return bad(res, 'Company, signatory name and title are required.');
    for (const k of settingsKeys) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', ['offer_' + k, v[k]]);
    await log(req, 'offer settings changed', v.company);
    res.json({ ok: true });
  }));
  r.post('/', wrap(async (req, res) => {
    const t = TEMPLATES.some((x) => x.key === (req.body || {}).template) ? req.body.template : 'classic';
    const c = check((req.body || {}).data); if (c.errors) return bad(res, 'Please fix the highlighted fields.', 422, { errors: c.errors });
    const ref = 'OFR-' + new Date().getFullYear() + '-' + String((await q("SELECT nextval('offer_seq') AS n")).rows[0].n).padStart(5, '0');
    const o = (await q('INSERT INTO offers (ref_no, template, data, candidate_name, candidate_email, position, valid_until, token, created_by) VALUES ($1,$2,$3::jsonb,$4,$5,$6,$7,$8,$9) RETURNING id', [ref, t, JSON.stringify(c.data), c.data.candidate_name, c.data.candidate_email, c.data.position, c.data.valid_until, newToken(), who(req)])).rows[0];
    await q('INSERT INTO offer_versions (offer_id, version, template, data, saved_by, change_note) VALUES ($1,1,$2,$3::jsonb,$4,$5)', [o.id, t, JSON.stringify(c.data), who(req), 'First draft']);
    await log(req, 'offer letter created', ref + ' for ' + c.data.candidate_name);
    res.json({ ok: true, id: o.id, ref_no: ref });
  }));
  r.get('/:id(\\d+)', load, wrap(async (req, res) => {
    const o = req.offer, vs = (await q('SELECT version, template, saved_by, change_note, created_at FROM offer_versions WHERE offer_id = $1 ORDER BY version DESC', [o.id])).rows;
    res.json({ offer: row({ ...o, token: undefined }), data: o.data, versions: vs, link: ['sent', 'accepted', 'declined'].includes(o.status) ? link(req, o) : '' });
  }));
  r.get('/:id(\\d+)/versions/:v(\\d+)', load, wrap(async (req, res) => {
    const v = (await q('SELECT version, template, data, saved_by, change_note, created_at FROM offer_versions WHERE offer_id = $1 AND version = $2', [req.offer.id, req.params.v])).rows[0];
    if (!v) return bad(res, 'Version not found.', 404); res.json(v);
  }));
  // Every save keeps a new version. An approved, pending or sent letter goes back to draft so the change is checked again.
  r.put('/:id(\\d+)', load, wrap(async (req, res) => {
    const o = req.offer; if (FROZEN.includes(o.status)) return bad(res, 'A ' + o.status + ' offer cannot be edited. Duplicate it to make a new one.', 409);
    const t = TEMPLATES.some((x) => x.key === (req.body || {}).template) ? req.body.template : o.template;
    const c = check((req.body || {}).data); if (c.errors) return bad(res, 'Please fix the highlighted fields.', 422, { errors: c.errors });
    const ver = o.version + 1;
    await q("UPDATE offers SET template = $1, data = $2::jsonb, candidate_name = $3, candidate_email = $4, position = $5, valid_until = $6, version = $7, status = 'draft', note = '', approved_by = '', approved_at = NULL, updated_at = now() WHERE id = $8", [t, JSON.stringify(c.data), c.data.candidate_name, c.data.candidate_email, c.data.position, c.data.valid_until, ver, o.id]);
    await q('INSERT INTO offer_versions (offer_id, version, template, data, saved_by, change_note) VALUES ($1,$2,$3,$4::jsonb,$5,$6)', [o.id, ver, t, JSON.stringify(c.data), who(req), S((req.body || {}).change_note, 200) || 'Edited']);
    await log(req, 'offer letter edited', o.ref_no + ' (version ' + ver + ')');
    res.json({ ok: true, version: ver });
  }));
  r.post('/:id(\\d+)/submit', load, wrap(async (req, res) => {
    const o = req.offer; if (o.status !== 'draft') return bad(res, 'Only a draft can be sent for approval.', 409);
    await q("UPDATE offers SET status = 'pending', note = '', updated_at = now() WHERE id = $1", [o.id]);
    await NT.admins('Offer waiting for approval', o.ref_no + ' for ' + o.candidate_name + ' (' + o.position + ') was sent for approval by ' + who(req) + '.', '#/offers');
    await log(req, 'offer sent for approval', o.ref_no); res.json({ ok: true });
  }));
  if (!staffMode) {
    r.post('/:id(\\d+)/approve', load, wrap(async (req, res) => {
      const o = req.offer; if (!['pending', 'draft'].includes(o.status)) return bad(res, 'Only a draft or pending offer can be approved.', 409);
      await q("UPDATE offers SET status = 'approved', approved_by = $1, approved_at = now(), note = '', updated_at = now() WHERE id = $2", [req.session.user.email, o.id]);
      await NT.hr('Offer approved', o.ref_no + ' for ' + o.candidate_name + ' is approved. You can send it to the candidate.');
      await log(req, 'offer approved', o.ref_no); res.json({ ok: true });
    }));
    r.post('/:id(\\d+)/return', load, wrap(async (req, res) => {
      const o = req.offer, n = S((req.body || {}).note, 300); if (n.length < 5) return bad(res, 'Say what should change.');
      if (!['pending', 'approved'].includes(o.status)) return bad(res, 'Only a pending or approved offer can be returned.', 409);
      await q("UPDATE offers SET status = 'draft', note = $1, approved_by = '', approved_at = NULL, updated_at = now() WHERE id = $2", [n, o.id]);
      await NT.hr('Offer returned', o.ref_no + ' for ' + o.candidate_name + ' needs a change: ' + n);
      await log(req, 'offer returned', o.ref_no + ': ' + n); res.json({ ok: true });
    }));
  }
  r.post('/:id(\\d+)/send', load, wrap(async (req, res) => {
    const o = req.offer, b = req.body || {};
    if (!['approved', 'sent'].includes(o.status)) return bad(res, 'The offer must be approved before it is sent.', 409);
    if (o.valid_until && day(o.valid_until) < new Date().toISOString().slice(0, 10)) return bad(res, 'The offer validity date has passed. Edit the letter and set a new date.', 409);
    const url = link(req, o), to = o.candidate_email, d = o.data, msg = S(b.message, 600);
    let mailed = false;
    if (b.mode === 'email') {
      if (!mail.configured()) return bad(res, 'Email sending is not set up on the server. Use "Get a link" and share it yourself, or add the SMTP lines to the .env file.', 400);
      const lines = ['Dear ' + d.candidate_name + ',', '', msg || 'Please find your offer of employment from ' + d.company + ' for the position of ' + d.position + '.', '', 'Open your offer letter: ' + url, 'Reference: ' + o.ref_no, 'This offer is valid until ' + day(o.valid_until).split('-').reverse().join('-') + '.', '', 'Regards,', d.signatory_name, d.signatory_title, d.company];
      const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const html = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2937;max-width:560px"><p>Dear ' + esc(d.candidate_name) + ',</p><p>' + esc(msg || 'Please find your offer of employment from ' + d.company + ' for the position of ' + d.position + '.') + '</p><p><a href="' + esc(url) + '" style="background:#0b2a6b;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block">Open your offer letter</a></p><p style="color:#5b6577">Reference ' + esc(o.ref_no) + '. This offer is valid until ' + esc(day(o.valid_until).split('-').reverse().join('-')) + '.</p><p>Regards,<br>' + esc(d.signatory_name) + '<br>' + esc(d.signatory_title) + '<br>' + esc(d.company) + '</p></div>';
      try { await mail.sendOffer(to, 'Your offer letter from ' + d.company + ' (' + o.ref_no + ')', lines.join('\n'), html); mailed = true; } catch (e) { console.error('offer mail failed:', e.message); return bad(res, 'The email could not be sent. Check the SMTP settings and try again, or use "Get a link".', 502); }
    }
    await q("UPDATE offers SET status = 'sent', sent_at = now(), sent_to = $1, sent_version = version, responded_at = NULL, response_name = '', response_note = '', updated_at = now() WHERE id = $2", [mailed ? to : 'link', o.id]);
    await NT.admins('Offer sent', o.ref_no + ' was ' + (mailed ? 'emailed to ' + to : 'released by link') + ' (' + o.candidate_name + ').', '#/offers');
    await log(req, 'offer sent', o.ref_no + (mailed ? ' by email to ' + to : ' by link'));
    res.json({ ok: true, mailed, link: url });
  }));
  r.post('/:id(\\d+)/withdraw', load, wrap(async (req, res) => {
    const o = req.offer; if (['accepted', 'declined', 'withdrawn'].includes(o.status)) return bad(res, 'This offer is already closed.', 409);
    await q("UPDATE offers SET status = 'withdrawn', note = $1, updated_at = now() WHERE id = $2", [S((req.body || {}).note, 300), o.id]);
    await log(req, 'offer withdrawn', o.ref_no); res.json({ ok: true });
  }));
  r.post('/:id(\\d+)/duplicate', load, wrap(async (req, res) => {
    const o = req.offer, ref = 'OFR-' + new Date().getFullYear() + '-' + String((await q("SELECT nextval('offer_seq') AS n")).rows[0].n).padStart(5, '0');
    const n = (await q('INSERT INTO offers (ref_no, template, data, candidate_name, candidate_email, position, valid_until, token, created_by) VALUES ($1,$2,$3::jsonb,$4,$5,$6,$7,$8,$9) RETURNING id', [ref, o.template, JSON.stringify(o.data), o.candidate_name, o.candidate_email, o.position, o.valid_until, newToken(), who(req)])).rows[0];
    await q('INSERT INTO offer_versions (offer_id, version, template, data, saved_by, change_note) VALUES ($1,1,$2,$3::jsonb,$4,$5)', [n.id, o.template, JSON.stringify(o.data), who(req), 'Copy of ' + o.ref_no]);
    await log(req, 'offer duplicated', o.ref_no + ' to ' + ref); res.json({ ok: true, id: n.id });
  }));
  r.delete('/:id(\\d+)', load, wrap(async (req, res) => {
    if (!['draft', 'withdrawn'].includes(req.offer.status)) return bad(res, 'Only a draft or withdrawn offer can be deleted. Withdraw it first.', 409);
    await q('DELETE FROM offers WHERE id = $1', [req.offer.id]); await log(req, 'offer deleted', req.offer.ref_no); res.json({ ok: true });
  }));
  return r;
}

// ---------- the candidate opens the link (no sign-in; the long random token is the key)
const publicRouter = express.Router();
const openLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.OFFER_OPEN_LIMIT || 80), standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Try again in a few minutes.' } });
const respLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.OFFER_RESPOND_LIMIT || 15), standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again later.' } });
const TOK = /^[a-f0-9]{32}$/;
publicRouter.use((req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }); next(); });
const byToken = wrap(async (req, res, next) => {
  const o = TOK.test(req.params.token) ? (await q('SELECT * FROM offers WHERE token = $1', [req.params.token])).rows[0] : null;
  if (!o) return bad(res, 'This offer link is not valid. Please check the email you received.', 404);
  req.offer = o; next();
});
publicRouter.get('/:token', openLimit, byToken, wrap(async (req, res) => {
  const o = req.offer, out = { ref_no: o.ref_no, status: o.status };
  if (o.status === 'withdrawn') return res.json({ ...out, withdrawn: true });
  if (!o.sent_version) return res.json({ ...out, status: 'draft', notReady: true });
  const v = (await q('SELECT template, data FROM offer_versions WHERE offer_id = $1 AND version = $2', [o.id, o.sent_version])).rows[0];
  const revising = ['draft', 'pending', 'approved'].includes(o.status);
  const expired = o.status === 'sent' && o.valid_until && day(o.valid_until) < new Date().toISOString().slice(0, 10);
  res.json({ ...out, revising, expired: !!expired, can_respond: o.status === 'sent' && !expired, template: v.template, data: v.data, valid_until: day(o.valid_until), responded_at: o.responded_at, response_name: o.response_name });
}));
publicRouter.post('/:token/respond', respLimit, byToken, wrap(async (req, res) => {
  const o = req.offer, b = req.body || {};
  if (o.status !== 'sent') return bad(res, o.status === 'accepted' || o.status === 'declined' ? 'You have already answered this offer.' : 'This offer cannot be answered right now.', 409);
  if (o.valid_until && day(o.valid_until) < new Date().toISOString().slice(0, 10)) return bad(res, 'This offer has expired. Please contact HR.', 409);
  if (!['accept', 'decline'].includes(b.decision)) return bad(res, 'Choose accept or decline.');
  const typed = S(b.name, 100), norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
  if (!typed || norm(typed) !== norm(o.candidate_name)) return bad(res, 'Type your full name exactly as it appears in the letter (' + o.candidate_name + ').', 422);
  if (b.decision === 'accept' && b.agree !== true) return bad(res, 'Tick the box to confirm you accept the terms.', 422);
  const note = S(b.note, 300);
  await q('UPDATE offers SET status = $1, responded_at = now(), response_name = $2, response_note = $3, updated_at = now() WHERE id = $4', [b.decision === 'accept' ? 'accepted' : 'declined', typed, note, o.id]);
  await NT.admins('Offer ' + (b.decision === 'accept' ? 'accepted' : 'declined'), o.candidate_name + ' ' + (b.decision === 'accept' ? 'accepted' : 'declined') + ' ' + o.ref_no + (note ? ': ' + note : '.'), '#/offers');
  await NT.hr('Offer ' + (b.decision === 'accept' ? 'accepted' : 'declined'), o.candidate_name + ' ' + (b.decision === 'accept' ? 'accepted' : 'declined') + ' ' + o.ref_no + '.');
  await q('INSERT INTO audit_log (user_email, action, detail) VALUES ($1,$2,$3)', ['candidate', 'offer ' + (b.decision === 'accept' ? 'accepted' : 'declined'), o.ref_no]).catch(() => {});
  res.json({ ok: true });
}));
module.exports = { makeRouter, publicRouter, check, TEMPLATES, DEFAULT_TERMS };
