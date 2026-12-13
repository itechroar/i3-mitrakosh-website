// One place for the "is this a real email / mobile / name" rules. Server side is the
// authority; the browser copy in validate.js (site, admin, portal, staff) only helps people.
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/;

function email(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  if (!s) return { ok: false, value: '', error: 'Enter an email address.' };
  const [local] = s.split('@');
  if (s.length > 254 || (local || '').length > 64 || /\.\./.test(s) || /^\.|\.@/.test(s) || !EMAIL_RE.test(s)) return { ok: false, value: s, error: 'Enter a valid email address, like name@company.com.' };
  return { ok: true, value: s, error: '' };
}

// Indian mobile: 10 digits starting 6-9. Accepts +91, 91, 0 prefixes, spaces, dashes, brackets.
function mobile(v) {
  let d = String(v == null ? '' : v).replace(/[\s\-().]/g, '');
  if (!d) return { ok: false, value: '', error: 'Enter a mobile number.' };
  if (!/^\+?\d+$/.test(d)) return { ok: false, value: d, error: 'Use digits only, like 98765 43210.' };
  d = d.replace(/^\+/, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(d) || /^(\d)\1{9}$/.test(d)) return { ok: false, value: d, error: 'Enter a valid 10-digit Indian mobile number that starts with 6, 7, 8 or 9.' };
  return { ok: true, value: '+91' + d, error: '' };
}

// Any phone: Indian mobile, or an international number in E.164 (+ then 8 to 15 digits).
function phone(v) {
  const raw = String(v == null ? '' : v).replace(/[\s\-().]/g, '');
  if (/^\+(?!91)\d{8,15}$/.test(raw)) return { ok: true, value: raw, error: '' };
  const m = mobile(raw);
  if (m.ok) return m;
  if (/^0?\d{2,5}\d{6,8}$/.test(raw) && /^0\d{9,12}$/.test(raw)) return { ok: true, value: raw, error: '' }; // landline with STD code
  return { ok: false, value: raw, error: m.error || 'Enter a valid phone number.' };
}

function name(v, label = 'name') {
  const s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  if (s.length < 2) return { ok: false, value: s, error: `Enter your ${label}.` };
  if (s.length > 100) return { ok: false, value: s, error: `Use 100 characters or fewer for the ${label}.` };
  if (/[<>{}\[\]\\\/=;"`$%^*|~]|https?:|\d{4,}/i.test(s) || !/\p{L}/u.test(s)) return { ok: false, value: s, error: `Use letters, spaces and . ' - only in the ${label}.` };
  return { ok: true, value: s, error: '' };
}

const pincode = (v) => { const s = String(v || '').replace(/\s/g, ''); return /^[1-9]\d{5}$/.test(s) ? { ok: true, value: s, error: '' } : { ok: false, value: s, error: 'Enter a 6-digit PIN code.' }; };
const pan = (v) => { const s = String(v || '').replace(/\s/g, '').toUpperCase(); return /^[A-Z]{5}\d{4}[A-Z]$/.test(s) ? { ok: true, value: s, error: '' } : { ok: false, value: s, error: 'PAN looks like ABCDE1234F.' }; };
const gstin = (v) => { const s = String(v || '').replace(/\s/g, '').toUpperCase(); return /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s) ? { ok: true, value: s, error: '' } : { ok: false, value: s, error: 'GSTIN has 15 characters, like 22AAAAA0000A1Z5.' }; };

// Text boxes: no markup. Rejects tags and script-looking input instead of silently rewriting it.
const noMarkup = (v) => !/<\s*\/?\s*[a-z!?]|javascript\s*:|data\s*:\s*text\/html/i.test(String(v == null ? '' : v));

module.exports = { email, mobile, phone, name, pincode, pan, gstin, noMarkup, EMAIL_RE };
