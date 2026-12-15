// Catalogue of documents to collect before leaving a company.
// "due" says how the due date is worked out from the last working day (LWD).
const CATS = { letters: 'Exit letters', money: 'Money and tax', benefits: 'Benefits and insurance', legal: 'Legal and clearance' };

const DOCS = [
  { key: 'relieving-letter', issuer: 'HR', cat: 'letters', title: 'Relieving letter', purpose: 'Confirms your official exit and release from duties.',
    when: 'Last working day, or within 30 to 45 days', due: { days: 45 },
    checks: ['Name is spelled correctly', 'Designation is correct', 'Joining and last working dates are correct', 'Full and final settlement status is mentioned', 'Signed by an authorised person'] },
  { key: 'experience-letter', issuer: 'HR', cat: 'letters', title: 'Experience letter', purpose: 'Proves your work experience, role and tenure for future employers.',
    when: 'On or after the last working day', due: { days: 0 },
    checks: ['Role and designation are correct', 'Responsibilities are described', 'Duration of service is correct', 'Skills are mentioned', 'Company seal and signature are present'] },
  { key: 'fnf-settlement', issuer: 'HR and Finance', cat: 'money', title: 'Full and final settlement (F&F)', purpose: 'Clears every financial amount owed between you and the company.',
    when: 'Within 7 to 45 days (differs by company)', due: { days: 45 },
    checks: ['Salary up to the last day is included', 'Deductions are explained', 'Leave encashment is included', 'Net payout matches the statement', 'Amount is received in your bank account'] },
  { key: 'form-16', issuer: 'Payroll and Finance', cat: 'money', title: 'Form 16 (TDS certificate)', purpose: 'Needed to file your income tax return.',
    when: 'By 15 June after the financial year ends', due: { form16: true },
    checks: ['PAN is correct', 'Income details are correct', 'TDS details are correct', 'Figures match Form 26AS'] },
  { key: 'payslips', issuer: 'Payroll portal', cat: 'money', title: 'Salary payslips', purpose: 'Proof of income and pay for loans, visas and new employers.',
    when: 'Before the last working day', due: { days: 0 },
    checks: ['Salary breakdown is shown', 'Deductions are shown', 'Employer details are correct', 'Last 3 to 6 months are downloaded'] },
  { key: 'pf-documents', issuer: 'EPFO portal and HR', cat: 'benefits', title: 'PF documents (UAN)', purpose: 'Lets you transfer or withdraw your provident fund.',
    when: 'After exit; withdrawal is possible after 2 months', due: { days: 60 },
    checks: ['UAN is active', 'KYC is complete (Aadhaar, PAN, bank)', 'Joining date is correct', 'Exit date is updated by the employer'] },
  { key: 'gratuity', issuer: 'HR and Finance', cat: 'benefits', title: 'Gratuity documents', purpose: 'Statutory benefit for 5 or more years of service.',
    when: 'Within 30 days of becoming eligible', due: { days: 30 }, optional: 'Applies only after 5 years of service. Mark as not applicable otherwise.',
    checks: ['Service period is correct', 'Calculation is correct', 'Nomination (Form F) is on file'] },
  { key: 'no-dues', issuer: 'HR', cat: 'legal', title: 'No dues certificate', purpose: 'Confirms every department has cleared you.',
    when: 'On the last working day', due: { days: 0 },
    checks: ['IT assets are returned', 'Finance has approved', 'HR has approved', 'Department head has approved', 'All signatures are present'] },
  { key: 'leave-encashment', issuer: 'Payroll', cat: 'money', title: 'Leave encashment', purpose: 'Payment for leave you have not used.',
    when: 'Along with the full and final settlement', due: { days: 45 },
    checks: ['Leave balance is correct', 'Calculation formula is shown', 'Amount is included in the settlement'] },
  { key: 'form-12bb', issuer: 'Payroll', cat: 'money', title: 'Investment proofs (Form 12BB)', purpose: 'Supports the tax deductions you have claimed.',
    when: 'During exit or the tax cycle', due: { days: 0 },
    checks: ['Proofs match declared investments', 'Rent receipts and HRA details are attached', 'Submitted before the payroll cut-off'] },
  { key: 'health-insurance', issuer: 'HR and the insurer', cat: 'benefits', title: 'Health insurance documents', purpose: 'Lets you continue or port your cover.',
    when: 'Within 30 days of exit', due: { days: 30 },
    checks: ['Cover continues without a gap', 'Policy number and member details are noted', 'Portability request is filed'] },
  { key: 'nda-noncompete', issuer: 'HR and Legal', cat: 'legal', title: 'NDA and non-compete', purpose: 'Defines what you must and must not do after leaving.',
    when: 'During the exit process', due: { days: 0 },
    checks: ['Terms are read in full', 'Duration is noted', 'Restrictions are noted', 'Your signed copy is saved'] },
  { key: 'bonus-letters', issuer: 'HR', cat: 'money', title: 'Bonus letters', purpose: 'Proof of incentives and bonus you have received.',
    when: 'During exit, or after the payout', due: { days: 0 },
    checks: ['Bonus amount is correct', 'Criteria are stated', 'Payment date is stated'] }
];

const STATUSES = ['not_started', 'requested', 'received', 'verified', 'na'];
const iso = (d) => d.toISOString().slice(0, 10);

function dueDate(def, lwd) {
  if (!lwd) return null;
  const d = new Date(lwd + 'T00:00:00Z');
  if (isNaN(d)) return null;
  if (def.due.form16) {
    const fyEnd = d.getUTCMonth() >= 3 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
    return iso(new Date(Date.UTC(fyEnd, 5, 15)));
  }
  d.setUTCDate(d.getUTCDate() + def.due.days);
  return iso(d);
}

// ---- Registration form (fields an IT company normally needs to process an exit)
const DEPTS = ['Engineering', 'Quality assurance', 'DevOps and infrastructure', 'Data and analytics', 'Product and design', 'IT support', 'Human resources', 'Finance', 'Sales and marketing', 'Other'];
const F = (key, label, type, o = {}) => Object.assign({ key, label, type: type || 'text', required: false }, o);
const SECTIONS = [
  { id: 'employee', title: 'Employee details', desc: 'As they appear on your offer letter and payslips.', fields: [
    F('employee_name', 'Full name', 'text', { required: true, max: 120 }), F('employee_id', 'Employee code', 'text', { required: true, max: 40 }),
    F('date_of_birth', 'Date of birth', 'date', { required: true }), F('personal_email', 'Personal email', 'email', { required: true, hint: 'Used after your company email is switched off.' }),
    F('personal_mobile', 'Personal mobile', 'tel', { required: true, hint: '10 digits, without +91.' }),
    F('gender', 'Gender', 'select', { required: true, options: ['Female', 'Male', 'Other', 'Prefer not to say'] }), F('father_name', "Father's or spouse's name", 'text', { max: 120 }),
    F('blood_group', 'Blood group', 'select', { options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] }),
    F('emergency_contact_name', 'Emergency contact name', 'text', { required: true, max: 120 }), F('emergency_contact_phone', 'Emergency contact mobile', 'tel', { required: true, hint: '10 digits, without +91.' }),
    F('current_address', 'Current address', 'textarea', { required: true, full: true, max: 400 }), F('permanent_address', 'Permanent address', 'textarea', { full: true, max: 400, hint: 'Leave blank if it is the same as the current address.' }),
    F('marital_status', 'Marital status', 'select', { options: ['Single', 'Married', 'Other', 'Prefer not to say'] }), F('nationality', 'Nationality', 'text', { max: 60 }),
    F('alternate_mobile', 'Alternate mobile', 'tel', { hint: '10 digits, without +91.' }), F('emergency_relationship', 'Emergency contact is your', 'select', { options: ['Parent', 'Spouse or partner', 'Sibling', 'Friend', 'Other'] }),
    F('languages', 'Languages you speak', 'text', { max: 120 }), F('linkedin_url', 'Professional profile link', 'text', { max: 200, hint: 'LinkedIn or similar. Optional.' })] },
  { id: 'employment', title: 'Employment details', desc: 'Where you work and who you report to.', fields: [
    F('company', 'Company', 'text', { required: true, max: 160 }), F('designation', 'Designation', 'text', { required: true, max: 120 }),
    F('grade', 'Grade or level', 'text', { max: 40, hint: 'For example L3 or Senior Engineer.' }), F('department', 'Department', 'select', { required: true, options: DEPTS }),
    F('employment_type', 'Employment type', 'select', { required: true, options: ['Permanent', 'Probation', 'Contract', 'Intern'] }), F('work_location', 'Work location', 'text', { required: true, max: 120 }),
    F('work_mode', 'Work mode', 'select', { options: ['Office', 'Hybrid', 'Remote'] }), F('client_project', 'Current client or project', 'text', { max: 160 }),
    F('reporting_manager', 'Reporting manager', 'text', { required: true, max: 120 }), F('manager_email', 'Manager email', 'email', { required: true }),
    F('hr_contact', 'HR contact', 'text', { max: 120 }), F('joining_date', 'Date of joining', 'date', { required: true }),
    F('work_email', 'Company email', 'email', { required: true }), F('team_name', 'Team or squad', 'text', { max: 120 }),
    F('cost_centre', 'Cost centre', 'text', { max: 40 }), F('billing_status', 'Billing status', 'select', { options: ['Billable', 'Non-billable', 'Bench'] }),
    F('total_experience', 'Total experience (years)', 'number', { min: 0, max: 60 }), F('prev_employer', 'Previous employer', 'text', { max: 160 }),
    F('shift', 'Shift', 'select', { options: ['General', 'Day', 'Night', 'Rotational'] }), F('primary_skills', 'Primary skills', 'text', { max: 200, hint: 'For example Java, React, AWS, testing.' }),
    F('confirmation_status', 'Probation confirmation', 'select', { options: ['Confirmed', 'On probation', 'Not applicable'] }), F('confirmation_date', 'Confirmed on', 'date'),
    F('promotions_count', 'Promotions at this company', 'number', { min: 0, max: 20 }), F('last_appraisal_year', 'Last appraisal year', 'text', { max: 9, hint: 'For example 2025-26.' })] },
  { id: 'exit', title: 'Exit details', desc: 'Your notice and last day. Document due dates are worked out from the last working day.', fields: [
    F('resignation_date', 'Resignation date', 'date', { required: true }), F('notice_period_days', 'Notice period (days)', 'number', { required: true, min: 0, max: 365 }),
    F('notice_option', 'Notice arrangement', 'select', { required: true, options: ['Serve full notice', 'Early release approved', 'Notice buy-out'] }), F('last_working_day', 'Last working day', 'date', { required: true }),
    F('reason', 'Reason for leaving', 'select', { required: true, options: ['Better opportunity', 'Higher studies', 'Career change', 'Relocation', 'Personal or family', 'Health', 'Compensation', 'Work environment', 'Other'] }),
    F('new_employer', 'New employer (optional)', 'text', { max: 160 }),
    F('exit_type', 'Type of exit', 'select', { required: true, options: ['Resignation', 'Contract end', 'Retirement', 'Mutual separation', 'Termination'] }),
    F('resignation_accepted_on', 'Resignation accepted on', 'date'), F('leave_balance_days', 'Leave balance (days, estimate)', 'number', { min: 0, max: 400 }),
    F('exit_interview_mode', 'Exit interview preference', 'select', { options: ['In person', 'Video call', 'Written form'] }), F('rehire_interest', 'Open to rejoining later', 'select', { options: ['Yes', 'Maybe', 'No'] }),
    F('health_insurance_option', 'Health insurance after exit', 'select', { options: ['Port the group policy', 'Buy an individual policy', 'Not required'] }),
    F('docs_delivery', 'Send my documents by', 'select', { required: true, options: ['Email', 'Courier to address', 'Collect from office'] }),
    F('new_designation', 'Role at the new employer', 'text', { max: 120 }), F('new_join_date', 'Joining date at the new employer', 'date'),
    F('early_release_date', 'Early release requested for', 'date', { hint: 'Only if you asked to leave before your notice ends.' }), F('buyout_days', 'Notice days to buy out', 'number', { min: 0, max: 365 }),
    F('docs_address', 'Address for documents', 'textarea', { full: true, max: 400, hint: 'Needed when you choose courier. Leave blank to use the current address.' }),
    F('exit_feedback', 'Feedback for the company (optional)', 'textarea', { full: true, max: 800 }),
    F('reason_details', 'More about your reason (optional)', 'textarea', { full: true, max: 600 })] },
  { id: 'statutory', title: 'Statutory and payroll', desc: 'Needed for tax, provident fund and the final payment. Only the last 4 digits of the account and Aadhaar are kept.', fields: [
    F('pan', 'PAN', 'text', { required: true, upper: true, max: 10, hint: 'Format: ABCDE1234F.' }), F('uan', 'UAN (provident fund)', 'text', { required: true, max: 12, hint: '12 digits.' }),
    F('aadhaar_last4', 'Aadhaar, last 4 digits', 'text', { max: 4 }), F('bank_name', 'Bank name', 'text', { required: true, max: 80 }),
    F('account_holder', 'Account holder name', 'text', { required: true, max: 120 }),
    F('account_last4', 'Salary account, last 4 digits', 'text', { required: true, max: 4 }), F('ifsc', 'IFSC code', 'text', { required: true, upper: true, max: 11 }),
    F('branch', 'Bank branch', 'text', { max: 120 }), F('tax_regime', 'Income tax regime', 'select', { required: true, options: ['New regime', 'Old regime'], hint: 'Decides whether Form 12BB investment proofs are needed.' }),
    F('esic_number', 'ESIC number (if any)', 'text', { max: 17 }),
    F('account_type', 'Account type', 'select', { options: ['Salary', 'Savings', 'Current'] }), F('pf_option', 'Provident fund after exit', 'select', { options: ['Transfer to new employer', 'Withdraw', 'Keep inactive'] }),
    F('nps_pran', 'NPS PRAN (if any)', 'text', { max: 12, hint: '12 digits.' }), F('prev_form16', 'Income from previous employer this year', 'select', { options: ['Declared and Form 16 given', 'Not applicable', 'Will submit later'] }),
    F('nominee_name', 'Nominee for PF and gratuity', 'text', { max: 120 }), F('nominee_relation', 'Nominee relationship', 'text', { max: 60 })] },
  { id: 'handover', title: 'Handover', desc: 'Knowledge transfer and who takes over your work.', fields: [
    F('kt_status', 'Knowledge transfer', 'select', { required: true, options: ['Not started', 'In progress', 'Completed'] }), F('handover_to', 'Handing over to', 'text', { max: 120 }),
    F('kt_end_date', 'Knowledge transfer ends on', 'date'), F('handover_email', 'Handover person email', 'email'),
    F('open_tickets', 'Open tickets or tasks', 'number', { min: 0, max: 500 }), F('repos_transferred', 'Code repositories transferred', 'select', { options: ['Yes', 'In progress', 'Not applicable'] }),
    F('docs_updated', 'Documentation up to date', 'select', { options: ['Yes', 'In progress', 'Not applicable'] }), F('client_informed', 'Client informed of your exit', 'select', { options: ['Yes', 'Not yet', 'Not applicable'] }),
    F('credentials_rotated', 'Shared passwords and keys rotated', 'select', { options: ['Yes', 'In progress', 'Not applicable'] }), F('handover_date', 'Handover meeting on', 'date'),
    F('handover_notes', 'Handover notes', 'textarea', { full: true, max: 1000, hint: 'Repositories, environments, open tickets and client contacts.' })] },
  { id: 'assets', title: 'Assets and system access', desc: 'Tick everything the company has given you. It tells IT and Admin what to collect and switch off.', fields: [
    F('assets_held', 'Company assets you hold', 'multi', { full: true, options: ['Laptop', 'Monitor', 'Mobile phone', 'SIM card', 'ID card', 'Access card', 'VPN token or MFA device', 'Headset', 'Other'] }),
    F('asset_tag', 'Laptop asset tag', 'text', { max: 40 }), F('laptop_serial', 'Laptop serial number', 'text', { max: 60 }), F('access_card_no', 'Access card number', 'text', { max: 40 }),
    F('github_username', 'Source control username', 'text', { max: 80, hint: 'GitHub, GitLab or Bitbucket.' }), F('data_backup', 'Personal files on the laptop', 'select', { options: ['Already removed', 'Need time to copy them', 'None'] }),
    F('personal_device_code', 'Company code on personal devices', 'select', { options: ['None', 'Removed', 'Not applicable'] }), F('mail_after_exit', 'Company mailbox after exit', 'select', { options: ['Auto-reply with HR contact', 'Switch off without reply'] }),
    F('other_assets', 'Other assets (describe)', 'text', { max: 200 }),
    F('systems_access', 'Systems you can access', 'textarea', { full: true, max: 800, hint: 'Source control, cloud accounts, ticketing, VPN, client portals, shared drives.' })] },
  { id: 'declaration', title: 'Declaration', desc: 'Read each statement and tick it. Type your full name as your signature.', fields: [
    F('decl_accuracy', 'I confirm that the details in this form are true and complete.', 'checkbox', { required: true, full: true }),
    F('decl_assets', 'I will return all company assets and give up all system access before my last working day.', 'checkbox', { required: true, full: true }),
    F('decl_confidential', 'I will keep company and client information confidential after I leave.', 'checkbox', { required: true, full: true }),
    F('decl_no_data', 'I have not kept copies of company or client data, source code or credentials.', 'checkbox', { full: true }),
    F('decl_nonsolicit', 'I understand the non-solicitation and notice terms in my contract.', 'checkbox', { full: true }),
    F('signed_name', 'Signature (type your full name)', 'text', { required: true, max: 120 }), F('signed_date', 'Date', 'date', { required: true })] }
];
const FIELDS = SECTIONS.flatMap((x) => x.fields);
const V = require('./validate');
const EM = { test: (s) => V.email(s).ok }, MB = { test: (s) => V.mobile(s).ok && /^\d{10}$/.test(s) };
const NM = { test: (s) => V.name(s).ok };
const PAT = { pan: [/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid PAN, like ABCDE1234F.'], uan: [/^\d{12}$/, 'UAN has 12 digits.'], personal_mobile: [MB, 'Enter a 10-digit mobile number.'],
  aadhaar_last4: [/^\d{4}$/, 'Enter exactly 4 digits.'], account_last4: [/^\d{4}$/, 'Enter exactly 4 digits.'], ifsc: [/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid IFSC, like HDFC0001234.'],
  personal_email: [EM, 'Enter a valid email address.'], emergency_contact_phone: [MB, 'Enter a 10-digit mobile number.'], alternate_mobile: [MB, 'Enter a 10-digit mobile number.'], nps_pran: [/^\d{12}$/, 'PRAN has 12 digits.'], work_email: [EM, 'Enter a valid email address.'], manager_email: [EM, 'Enter a valid email address.'], handover_email: [EM, 'Enter a valid email address.'],
  father_name: [NM, 'Use letters, spaces and . \' - only.'], emergency_contact_name: [NM, 'Use letters, spaces and . \' - only.'], reporting_manager: [NM, 'Use letters, spaces and . \' - only.'], hr_contact: [NM, 'Use letters, spaces and . \' - only.'], handover_to: [NM, 'Use letters, spaces and . \' - only.'], account_holder: [NM, 'Use letters, spaces and . \' - only.'], linkedin_url: [/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i, 'Enter a valid link.'], work_email: [EM, 'Enter a valid email address.'], handover_email: [EM, 'Enter a valid email address.'], manager_email: [EM, 'Enter a valid email address.'] };
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(new Date(v));

function sanitise(input, clean) {
  const out = {};
  FIELDS.forEach((f) => {
    let v = input ? input[f.key] : undefined;
    if (f.type === 'checkbox') out[f.key] = v === true || v === 'true';
    else if (f.type === 'date') out[f.key] = isDate(v) ? String(v) : '';
    else if (f.type === 'number') { const n = parseInt(v, 10); out[f.key] = Number.isFinite(n) ? Math.min(Math.max(n, f.min || 0), f.max || 365) : ''; }
    else if (f.type === 'select') out[f.key] = f.options.includes(v) ? v : '';
    else if (f.type === 'multi') out[f.key] = Array.isArray(v) ? f.options.filter((o) => v.includes(o)) : [];
    else { v = clean(v, f.max || 200).trim(); if (f.upper) v = v.toUpperCase().replace(/\s+/g, ''); if (['uan', 'personal_mobile', 'emergency_contact_phone', 'alternate_mobile', 'nps_pran'].includes(f.key)) v = v.replace(/[\s-]/g, ''); if (f.type === 'email') v = v.toLowerCase(); out[f.key] = v; }
  });
  return out;
}
function validate(v) {
  const e = {};
  FIELDS.forEach((f) => {
    const x = v[f.key], empty = f.type === 'checkbox' ? !x : f.type === 'multi' ? false : (x === '' || x == null);
    if (f.required && empty) { e[f.key] = f.type === 'checkbox' ? 'Tick this to continue.' : 'Required.'; return; }
    if (!empty && PAT[f.key] && !PAT[f.key][0].test(String(x))) e[f.key] = PAT[f.key][1];
  });
  const d = (k) => (isDate(v[k]) ? new Date(v[k]) : null);
  if (!e.joining_date && !e.resignation_date && d('joining_date') && d('resignation_date') && d('resignation_date') < d('joining_date')) e.resignation_date = 'Must be after the joining date.';
  if (!e.last_working_day && d('resignation_date') && d('last_working_day') && d('last_working_day') < d('resignation_date')) e.last_working_day = 'Cannot be before the resignation date.';
  if (v.personal_mobile && v.emergency_contact_phone && v.personal_mobile === v.emergency_contact_phone && !e.emergency_contact_phone) e.emergency_contact_phone = 'Use a different number from your own mobile.';
  if (!e.kt_end_date && d('kt_end_date') && d('last_working_day') && d('kt_end_date') > d('last_working_day')) e.kt_end_date = 'Must be on or before the last working day.';
  if (!e.date_of_birth && d('date_of_birth')) {
    const age = (Date.now() - d('date_of_birth').getTime()) / 31557600000;
    if (age < 0) e.date_of_birth = 'Cannot be in the future.'; else if (age < 18) e.date_of_birth = 'You must be at least 18 years old.'; else if (age > 80) e.date_of_birth = 'Check the date of birth.';
  }
  if (!e.joining_date && d('joining_date') && d('joining_date') > new Date(Date.now() + 366 * 86400000)) e.joining_date = 'Check the joining date.';
  if (!e.joining_date && !e.date_of_birth && d('joining_date') && d('date_of_birth') && d('joining_date') < new Date(d('date_of_birth').getTime() + 14 * 31557600000)) e.joining_date = 'Joining date is too close to the date of birth.';
  if (!e.signed_name && v.signed_name && v.employee_name && v.signed_name.trim().toLowerCase() !== v.employee_name.trim().toLowerCase()) e.signed_name = 'Type your full name exactly as entered above.';
  if (!e.new_join_date && !e.last_working_day && d('new_join_date') && d('last_working_day') && d('new_join_date') < new Date(d('last_working_day').getTime() - 90 * 86400000)) e.new_join_date = 'Cannot be more than 90 days before your last working day.';
  if (!e.early_release_date && d('early_release_date') && d('resignation_date') && d('early_release_date') < d('resignation_date')) e.early_release_date = 'Cannot be before the resignation date.';
  if (v.alternate_mobile && v.alternate_mobile === v.personal_mobile && !e.alternate_mobile) e.alternate_mobile = 'Use a different number from your personal mobile.';
  return e;
}
function tenure(from, to) {
  if (!isDate(from)) return null;
  const a = new Date(from + 'T00:00:00Z'), b = isDate(to) ? new Date(to + 'T00:00:00Z') : new Date();
  if (b < a) return null;
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (b.getUTCDate() < a.getUTCDate()) m -= 1;
  return { years: Math.floor(m / 12), months: m % 12, text: (m >= 12 ? Math.floor(m / 12) + (Math.floor(m / 12) === 1 ? ' year ' : ' years ') : '') + (m % 12) + (m % 12 === 1 ? ' month' : ' months'), eligible: m >= 60 };
}

// ---- Dashboard access window. Open while the employee is working (including the notice period).
// After the last working day (plus optional grace days, or a date HR sets) the dashboard is locked.
const dstr = (v) => { if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toISOString().slice(0, 10); };
function accessWindow(r, grace, now) {
  const today = dstr(now || new Date()), lwd = dstr(r.last_working_day);
  let until = dstr(r.access_until);
  if (!until && lwd) { const d = new Date(lwd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + (Number(grace) || 0)); until = d.toISOString().slice(0, 10); }
  const closed = !!until && today > until;
  const left = lwd ? Math.round((new Date(lwd + 'T00:00:00Z') - new Date(today + 'T00:00:00Z')) / 86400000) : null;
  const notice = r.notice_issued_on ? { issued_on: dstr(r.notice_issued_on), days: r.notice_days, start: dstr(r.resignation_date), last_working_day: lwd, note: r.notice_note || '', by: r.notice_by || '' } : null;
  return { closed, until, last_working_day: lwd, days_left: left, in_notice: !!notice && !closed && left != null && left >= 0, extended: !!r.access_until, notice };
}
const mask = (v) => { v = String(v || ''); return v.length > 4 ? v.slice(0, 2) + '••••' + v.slice(-2) : v; };

// ---- Clearance (what must be returned or signed off, by owner)
const CLEARANCE = [
  { key: 'laptop', owner: 'IT', title: 'Laptop, charger and bag', detail: 'Device handed over with asset tag checked.' },
  { key: 'peripherals', owner: 'IT', title: 'Monitor and peripherals', detail: 'Keyboard, mouse, headset, docking station.' },
  { key: 'mobile-sim', owner: 'IT', title: 'Company mobile and SIM', detail: 'Phone, SIM card and data card, if issued.' },
  { key: 'email-chat', owner: 'IT', title: 'Email, chat and calendar', detail: 'Mailbox forwarding set up, then accounts switched off.' },
  { key: 'vpn-mfa', owner: 'IT', title: 'VPN, MFA devices and licences', detail: 'VPN profile, security keys and software licences revoked.' },
  { key: 'source-code', owner: 'Engineering', title: 'Source code and CI/CD access', detail: 'Repository, pipeline and package registry access removed; shared secrets rotated.' },
  { key: 'cloud-access', owner: 'Engineering', title: 'Cloud consoles and production access', detail: 'Cloud accounts, databases and admin credentials revoked.' },
  { key: 'project-tools', owner: 'Engineering', title: 'Project tools and shared drives', detail: 'Ownership of Jira, wiki pages and shared folders transferred.' },
  { key: 'client-handover', owner: 'Delivery', title: 'Client project handover', detail: 'Documentation, contacts and open items handed to the new owner.' },
  { key: 'kt-signoff', owner: 'Delivery', title: 'Knowledge transfer sign-off', detail: 'Reporting manager confirms the transfer is complete.' },
  { key: 'id-access-card', owner: 'Admin', title: 'ID card and access card', detail: 'ID card, building access card and parking pass returned.' },
  { key: 'finance-dues', owner: 'Finance', title: 'Advances, loans and expense claims', detail: 'Pending claims settled and corporate card closed.' },
  { key: 'exit-interview', owner: 'HR', title: 'Exit interview', detail: 'Interview held and feedback recorded.' }
];
const ASSET_MAP = { 'laptop': ['Laptop'], 'peripherals': ['Monitor', 'Headset'], 'mobile-sim': ['Mobile phone', 'SIM card'], 'id-access-card': ['ID card', 'Access card'], 'vpn-mfa': ['VPN token or MFA device'] };
const CLEARANCE_STATUS = ['pending', 'cleared', 'na'];

const DURING = ['payslips', 'form-16', 'form-12bb', 'bonus-letters', 'health-insurance', 'pf-documents'];
const EMPFILE_GROUPS = { joining: 'Joining', during: 'During employment', exit: 'Exit' };
const EMPFILE = [
  { key: 'offer-letter', group: 'joining', title: 'Offer letter', detail: 'Signed offer with designation, CTC and joining date.' },
  { key: 'appointment-letter', group: 'joining', title: 'Appointment letter', detail: 'Terms of employment, probation and notice period.' },
  { key: 'joining-kit', group: 'joining', title: 'Joining form and KYC copies', detail: 'Joining form, PAN, Aadhaar, education and past-employer papers.' },
  { key: 'confidentiality-agreement', group: 'joining', title: 'Confidentiality agreement', detail: 'Signed NDA and IP assignment.' },
  { key: 'increment-letters', group: 'during', title: 'Increment letters', detail: 'Every revision of pay.' },
  { key: 'promotion-letter', group: 'during', title: 'Promotion or role-change letter', detail: 'Change of designation or grade.' },
  { key: 'appraisal-letters', group: 'during', title: 'Appraisal records', detail: 'Yearly performance review outcome.' },
  { key: 'id-card-copy', group: 'during', title: 'ID card and access record', detail: 'Card number and access issued.' },
  ...DOCS.map((d) => ({ key: d.key, group: DURING.includes(d.key) ? 'during' : 'exit', title: d.title, detail: d.purpose })),
];
const EMPFILE_STATUS = ['pending', 'ready', 'taken', 'na'];
const fmtReg = (n) => 'NM-APP-' + new Date().getFullYear() + '-' + String(n).padStart(6, '0');
const fmtId = (n) => 'NM-EMP-' + String(n).padStart(6, '0');
module.exports = { accessWindow, fmtReg, fmtId, EMPFILE, EMPFILE_GROUPS, EMPFILE_STATUS, ASSET_MAP, CATS, DOCS, STATUSES, dueDate, SECTIONS, FIELDS, sanitise, validate, tenure, mask, CLEARANCE, CLEARANCE_STATUS, isDate };
