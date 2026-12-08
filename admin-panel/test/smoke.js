// Integration test: needs DATABASE_URL pointing at an empty test database.
process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test-secret-test-secret-test-secret';
process.env.SUBMIT_RATE_LIMIT = '200';
require('dotenv').config();
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../src/db');
const http = require('http');

let fails = 0;
const ok = (name, cond, extra) => { if (cond) console.log('  ok   ' + name); else { fails++; console.log('  FAIL ' + name + (extra ? ' -> ' + extra : '')); } };

(async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'src', 'schema.sql'), 'utf8'));
  await pool.query('TRUNCATE users, settings, text_overrides, global_values, page_meta, hidden_sections, custom_sections, submissions, media, audit_log RESTART IDENTITY CASCADE');
  await pool.query("INSERT INTO users (email,name,password_hash,role) VALUES ('boss@test.com','Boss',$1,'admin'),('ed@test.com','Ed',$2,'editor')", [await bcrypt.hash('correct-horse-1', 10), await bcrypt.hash('editor-pass-123', 10)]);
  const app = require('../server');
  const server = http.createServer(app); await new Promise((r) => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const jar = {};
  async function call(method, url, body, who = 'a', extra = {}) {
    const h = {};
    if (jar[who]) h.cookie = jar[who];
    if (jar[who + 'csrf'] && method !== 'GET') h['x-csrf-token'] = jar[who + 'csrf'];
    Object.assign(h, extra.headers || {});
    if (body && !extra.raw) h['content-type'] = 'application/json';
    const r = await fetch(base + url, { method, headers: h, body: extra.raw ? body : body ? JSON.stringify(body) : undefined, redirect: 'manual' });
    const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (sc.length) jar[who] = sc.map((c) => c.split(';')[0]).join('; ');
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) {}
    return { status: r.status, json, text, headers: r.headers };
  }
  async function login(who, email, pw) { const r = await call('POST', '/api/admin/login', { email, password: pw }, who); if (r.json && r.json.csrf) jar[who + 'csrf'] = r.json.csrf; return r; }

  const pos = (text, head) => text.search(new RegExp('<h[12][^>]*>' + head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  async function solve() {
    const c = await call('GET', '/api/challenge', null, 'cap');
    const m = /What is (\d+) (plus|times) (\d+)\?/.exec(c.json.q);
    return { token: c.json.token, answer: String(m[2] === 'plus' ? +m[1] + +m[3] : +m[1] * +m[3]) };
  }
  console.log('Public site');
  let r = await call('GET', '/');
  ok('home renders', r.status === 200 && r.text.includes('I3 Mitrakosh'));
  ok('api meta injected', r.text.includes('name="i3-api"'));
  ok('site CSP header', (r.headers.get('content-security-policy') || '').includes("script-src 'self' 'unsafe-inline'"));
  r = await call('GET', '/nope'); ok('404 page', r.status === 404 && r.text.includes('<html'));
  r = await call('GET', '/details.txt'); ok('details.txt is not public', r.status === 404);
  r = await call('GET', '/logo.svg'); ok('static asset', r.status === 200);
  r = await call('GET', '/healthz'); ok('health', r.json && r.json.ok);

  console.log('Form submission');
  r = await call('POST', '/api/submit', { kind: 'quote', subject: 'Quote request', fields: { Name: '=1+1', Email: 'asha@example.org', Details: 'Need a CRM' } }, 'p');
  ok('captcha required by default', r.status === 400 && r.json.captcha === true);
  let cap = await solve();
  r = await call('POST', '/api/submit', { kind: 'quote', fields: { Name: 'x' }, captcha: { token: cap.token, answer: String(+cap.answer + 1) } }, 'p'); ok('wrong captcha answer refused', r.status === 400 && r.json.captcha);
  r = await call('POST', '/api/submit', { kind: 'quote', fields: { Name: 'x' }, captcha: { token: cap.token.replace(/.$/, '0'), answer: cap.answer } }, 'p'); ok('forged captcha refused', r.status === 400);
  cap = await solve();
  r = await call('POST', '/api/submit', { kind: 'quote', subject: 'Quote request', fields: { Name: '=1+1', Email: 'asha@example.org', Details: 'Need a CRM' }, captcha: cap }, 'p');
  ok('quote saved with captcha', r.status === 200 && r.json.ok);
  r = await call('POST', '/api/submit', { kind: 'quote', subject: 'Quote request', fields: { Name: 'Replay' }, captcha: cap }, 'p'); ok('captcha cannot be reused', r.status === 400);
  r = await call('GET', '/'); ok('captcha meta on pages', r.text.includes('<meta name="i3-captcha"'));
  r = await call('POST', '/api/submit', { kind: 'quote', fields: { Name: 'X', Email: 'not-an-email' }, captcha: await solve() }, 'p'); ok('bad email rejected', r.status === 400);
  r = await call('POST', '/api/submit', { kind: 'quote', fields: {}, captcha: await solve() }, 'p'); ok('empty rejected', r.status === 400);

  console.log('Auth');
  r = await call('GET', '/api/admin/stats', null, 'a'); ok('stats needs login', r.status === 401);
  r = await login('a', 'boss@test.com', 'wrong'); ok('wrong password refused', r.status === 401);
  r = await login('a', 'nobody@test.com', 'x'); ok('unknown user refused', r.status === 401);
  r = await login('a', 'boss@test.com', 'correct-horse-1'); ok('admin login', r.status === 200 && r.json.user.role === 'admin');
  r = await call('POST', '/api/admin/sections', { page: 'index.html', kind: 'text', heading: 'X' }, 'a', { headers: { 'x-csrf-token': 'wrong' } }); ok('bad CSRF refused', r.status === 403);
  r = await call('POST', '/api/admin/sections', { page: 'index.html', kind: 'text', heading: 'X' }, 'a', { headers: { origin: 'http://evil.example' } }); ok('foreign origin refused', r.status === 403);
  await login('e', 'ed@test.com', 'editor-pass-123');
  r = await call('GET', '/api/admin/users', null, 'e'); ok('editor cannot list users', r.status === 403);
  r = await call('GET', '/api/admin/settings', null, 'e'); ok('editor cannot read settings', r.status === 403);

  console.log('Inbox');
  r = await call('GET', '/api/admin/stats', null, 'a'); ok('dashboard counts', r.json.newCount === 1 && r.json.days.length === 14);
  r = await call('GET', '/api/admin/submissions?status=new', null, 'a'); ok('list new', r.json.rows.length === 1);
  const sid = r.json.rows[0].id;
  r = await call('GET', '/api/admin/submissions?q=crm', null, 'a'); ok('search', r.json.rows.length === 1);
  r = await call('PATCH', '/api/admin/submissions/' + sid, { status: 'done', notes: 'Called back' }, 'e'); ok('editor updates status', r.status === 200 && r.json.status === 'done');
  r = await call('PATCH', '/api/admin/submissions/' + sid, { status: 'bogus' }, 'a'); ok('bad status refused', r.status === 400);
  r = await call('GET', '/api/admin/submissions.csv', null, 'a'); ok('csv export, formula guarded', r.status === 200 && r.text.includes('"\'=1+1"') && !r.text.includes('"=1+1"'));

  console.log('Page content');
  r = await call('GET', '/api/admin/pages', null, 'a'); ok('page list', r.json.length >= 12);
  r = await call('GET', '/api/admin/pages/index.html', null, 'a');
  ok('page texts listed', r.json.texts.length > 40 && r.json.sections.some((s) => s.heading === 'Services'));
  const heroTitle = r.json.texts.find((t) => t.tag === 'h1').text;
  r = await call('PUT', '/api/admin/pages/index.html/text', { original: heroTitle, replacement: 'Brand new headline' }, 'e'); ok('edit text', r.status === 200);
  r = await call('GET', '/'); ok('edit shown on live page', r.text.includes('Brand new headline') && !r.text.includes(heroTitle));
  r = await call('GET', '/about.html'); ok('edit stays on its own page', !r.text.includes('Brand new headline'));
  r = await call('PUT', '/api/admin/pages/index.html/text', { original: 'Not on page at all', replacement: 'x' }, 'a'); ok('unknown text refused', r.status === 400);
  r = await call('PUT', '/api/admin/pages/index.html/text', { original: heroTitle, replacement: '<script>alert(1)</script>' }, 'a');
  r = await call('GET', '/'); ok('HTML in text is escaped', !r.text.includes('<script>alert(1)</script>') && r.text.includes('&lt;script&gt;alert(1)'));
  r = await call('PUT', '/api/admin/pages/index.html/text', { original: heroTitle, revert: true }, 'a'); r = await call('GET', '/'); ok('revert works', r.text.includes(heroTitle));
  r = await call('PUT', '/api/admin/pages/index.html/meta', { title: 'Custom SEO title', description: 'Custom description here' }, 'a');
  r = await call('GET', '/'); ok('SEO applied', r.text.includes('<title>Custom SEO title</title>') && r.text.includes('content="Custom description here"'));
  r = await call('PUT', '/api/admin/pages/index.html/hidden', { heading: 'Common questions', hidden: true }, 'a');
  r = await call('GET', '/'); ok('section hidden', !r.text.includes('>Common questions<'));
  r = await call('PUT', '/api/admin/pages/index.html/hidden', { heading: 'Common questions', hidden: false }, 'a');
  r = await call('GET', '/'); ok('section shown again', r.text.includes('>Common questions<'));
  r = await call('POST', '/api/admin/sections', { page: 'index.html', kind: 'cards', heading: 'Our clients <b>', after_heading: 'Services', items: [{ title: 'Acme School', text: 'ERP rollout <img src=x onerror=alert(1)>', image: '/uploads/ab.png' }, { title: 'Evil', image: 'javascript:alert(1)' }] }, 'e');
  ok('custom section created', r.status === 200); const secId = r.json.id;
  r = await call('GET', '/');
  ok('custom section rendered', r.text.includes('Our clients &lt;b&gt;') && r.text.includes('Acme School'));
  ok('custom section is escaped', !r.text.includes('<img src=x') && !r.text.includes('javascript:alert'));
  ok('custom section after Services', r.text.indexOf('Our clients') > r.text.indexOf('>Services<'));
  r = await call('PUT', '/api/admin/sections/' + secId, { page: 'index.html', kind: 'faq', heading: 'Edited faq', items: [{ title: 'Q', text: 'A' }] }, 'a'); ok('custom section edited', r.status === 200);
  r = await call('DELETE', '/api/admin/sections/' + secId, null, 'a'); r = await call('GET', '/'); ok('custom section deleted', !r.text.includes('Edited faq'));

  console.log('Company details');
  r = await call('GET', '/api/admin/company', null, 'a'); ok('company list', r.json.some((c) => c.original === 'info@example.com'));
  r = await call('PUT', '/api/admin/company', { original: 'info@example.com', replacement: 'hello@i3mitrakosh.in' }, 'a'); ok('company saved', r.status === 200);
  r = await call('GET', '/contact.html'); ok('email replaced everywhere (incl. scripts)', r.text.includes('hello@i3mitrakosh.in') && !r.text.includes('info@example.com'));
  r = await call('PUT', '/api/admin/company', { original: 'info@example.com', replacement: "x';alert(1);'" }, 'a'); ok('unsafe characters refused', r.status === 400);
  r = await call('PUT', '/api/admin/company', { original: 'random string', replacement: 'x' }, 'a'); ok('unknown detail refused', r.status === 400);
  r = await call('PUT', '/api/admin/company', { original: '+91 00000 00000', replacement: '+91 98765 43210' }, 'a'); r = await call('GET', '/'); ok('phone replaced', r.text.includes('+91 98765 43210'));

  console.log('Media');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
  async function up(buf, name, type) { const fd = new FormData(); fd.append('file', new Blob([buf], { type }), name); return call('POST', '/api/admin/media', fd, 'a', { raw: true }); }
  r = await up(png, 'logo.png', 'image/png'); ok('image upload', r.status === 200 && /^\/uploads\//.test(r.json.url), JSON.stringify(r.json));
  const url = r.json && r.json.url;
  r = await call('GET', url); ok('uploaded image served', r.status === 200 && r.headers.get('x-content-type-options') === 'nosniff');
  r = await up(Buffer.from('<svg onload=alert(1)>'), 'x.svg', 'image/svg+xml'); ok('svg refused', r.status === 400);
  r = await up(Buffer.from('this is not an image'), 'fake.png', 'image/png'); ok('fake image refused', r.status === 400);
  r = await call('GET', '/api/admin/media', null, 'a'); const mid = r.json[0].id;
  r = await call('DELETE', '/api/admin/media/' + mid, null, 'a'); r = await call('GET', url); ok('image deleted', r.status === 404);

  console.log('Users and settings');
  r = await call('POST', '/api/admin/users', { email: 'new@test.com', name: 'New', password: 'short', role: 'editor' }, 'a'); ok('short password refused', r.status === 400);
  r = await call('POST', '/api/admin/users', { email: 'new@test.com', name: 'New', password: 'long-enough-pass', role: 'editor' }, 'a'); ok('user created', r.status === 200);
  r = await call('POST', '/api/admin/users', { email: 'new@test.com', name: 'New', password: 'long-enough-pass' }, 'a'); ok('duplicate refused', r.status === 409);
  r = await call('PUT', '/api/admin/users/1', { active: false }, 'a'); ok('cannot lock yourself out', r.status === 400);
  r = await call('DELETE', '/api/admin/users/1', null, 'a'); ok('cannot delete yourself', r.status === 400);
  r = await call('POST', '/api/admin/password', { current: 'bad', next: 'another-long-one' }, 'a'); ok('password change needs current', r.status === 403);
  r = await call('PUT', '/api/admin/settings', { notify_email: 'bad', maintenance: false }, 'a'); ok('bad notify email refused', r.status === 400);
  r = await call('PUT', '/api/admin/settings', { notify_email: 'n@test.com', maintenance: true, maintenance_message: 'Back at 6 <b>pm</b>' }, 'a'); ok('maintenance on', r.status === 200);
  r = await call('GET', '/'); ok('maintenance page (escaped)', r.status === 503 && r.text.includes('Back at 6 &lt;b&gt;'));
  r = await call('GET', '/api/admin/stats', null, 'a'); ok('admin still works in maintenance', r.status === 200);
  await call('PUT', '/api/admin/settings', { notify_email: '', maintenance: false }, 'a'); r = await call('GET', '/'); ok('maintenance off', r.status === 200);
  r = await call('GET', '/api/admin/activity', null, 'a'); ok('activity log', r.json.length > 10 && r.json.some((a) => a.action === 'text edited'));

  console.log('New pages and layout');
  r = await call('POST', '/api/admin/custom-pages', { title: 'Our partners', subtitle: 'Companies we work with', in_footer: true }, 'e'); ok('page created', r.status === 200 && r.json.slug === 'our-partners');
  r = await call('POST', '/api/admin/custom-pages', { title: 'Services' }, 'a'); ok('existing address refused', r.status === 400);
  r = await call('POST', '/api/admin/custom-pages', { title: 'Admin' }, 'a'); ok('reserved address refused', r.status === 400);
  r = await call('POST', '/api/admin/custom-pages', { title: 'Our partners' }, 'a'); ok('duplicate refused', r.status === 409);
  r = await call('GET', '/our-partners.html'); ok('new page is live', r.status === 200 && r.text.includes('<h1') && r.text.includes('Our partners') && r.text.includes('Companies we work with'));
  ok('new page keeps the site header and footer', r.text.includes('Request a quote') && r.text.includes('Company'));
  ok('new page title in browser tab', r.text.includes('<title>Our partners | I3 Mitrakosh'));
  r = await call('GET', '/'); ok('footer link added', r.text.includes('href="our-partners.html"'));
  r = await call('POST', '/api/admin/sections', { page: 'our-partners.html', kind: 'cards', heading: 'Partner list <i>', items: [{ title: 'Acme', text: 'Hosting partner' }] }, 'e'); ok('section on new page', r.status === 200);
  r = await call('GET', '/our-partners.html'); ok('new page shows its section (escaped)', r.text.includes('Partner list &lt;i&gt;') && r.text.includes('Acme') && !r.text.includes('Using this website'));
  r = await call('GET', '/sitemap.xml'); ok('sitemap lists new page', r.text.includes('our-partners.html') && r.text.includes('services.html') && !r.text.includes('404.html'));
  r = await call('GET', '/robots.txt'); ok('robots keeps admin out', r.text.includes('Disallow: /admin/'));
  r = await call('GET', '/api/admin/pages/our-partners.html', null, 'a'); ok('admin sees new page', r.json.custom && r.json.customs.length === 1);
  r = await call('PUT', '/api/admin/custom-pages/our-partners', { title: 'Our partners', published: false }, 'a');
  r = await call('GET', '/our-partners.html'); ok('unpublished page is hidden', r.status === 404);
  r = await call('GET', '/sitemap.xml'); ok('unpublished page not in sitemap', !r.text.includes('our-partners'));
  r = await call('DELETE', '/api/admin/custom-pages/our-partners', null, 'a'); r = await call('GET', '/api/admin/pages', null, 'a'); ok('page deleted', !r.json.some((p) => p.file === 'our-partners.html'));
  r = await call('GET', '/api/admin/pages/index.html', null, 'a');
  const heads = r.json.sections.map((s) => s.heading);
  const swapped = [heads[2], heads[1], ...heads.slice(3, 1 + 0), ...heads.slice(0, 1), ...heads.slice(3)];
  const want = [heads[1], heads[0], ...heads.slice(2)];
  r = await call('PUT', '/api/admin/pages/index.html/order', { headings: want }, 'e'); ok('reorder saved', r.status === 200);
  r = await call('GET', '/'); ok('sections reordered on live page', pos(r.text, heads[1]) > -1 && pos(r.text, heads[1]) < pos(r.text, heads[0]));
  r = await call('PUT', '/api/admin/pages/index.html/order', { headings: ['nope'] }, 'a'); ok('bad order refused', r.status === 400);
  r = await call('DELETE', '/api/admin/pages/index.html/order', null, 'a'); r = await call('GET', '/'); ok('order restored', pos(r.text, heads[0]) < pos(r.text, heads[1]));

  console.log('Design');
  r = await call('PUT', '/api/admin/design', { primary: 'red', accent: '' }, 'a'); ok('bad colour refused', r.status === 400);
  r = await call('PUT', '/api/admin/design', { primary: '#1a6b3c', accent: '#7a1fa2', font_pair: 'classic', custom_css: 'h1{letter-spacing:0}</style><script>alert(1)</script>' }, 'e'); ok('editor cannot change design', r.status === 403);
  r = await call('PUT', '/api/admin/design', { primary: '#1a6b3c', accent: '#7a1fa2', font_pair: 'classic', custom_css: 'h1{letter-spacing:0}</style><script>alert(1)</script>' }, 'a'); ok('design saved', r.status === 200);
  r = await call('GET', '/services.html');
  ok('main colour applied', r.text.includes('#1a6b3c') && !r.text.includes('#14407a'));
  ok('accent colour applied', r.text.includes('#7a1fa2') && !r.text.includes('#e8730c'));
  ok('fonts applied', r.text.includes('Merriweather') && r.text.includes('Source+Sans+3') && !r.text.includes('Sora'));
  ok('custom css added, cannot break out', r.text.includes('id="custom-css"') && !r.text.includes('<script>alert(1)'));
  await call('PUT', '/api/admin/design', { primary: '', accent: '', font_pair: 'modern', custom_css: '' }, 'a');
  r = await call('GET', '/services.html'); ok('design reset', r.text.includes('#14407a') && r.text.includes('Sora') && !r.text.includes('custom-css'));

  console.log('Captcha switch and email');
  r = await call('PUT', '/api/admin/settings', { notify_email: '', maintenance: false, captcha: false }, 'a');
  r = await call('POST', '/api/submit', { kind: 'quote', fields: { Name: 'NoCaptcha' } }, 'p'); ok('works when captcha is off', r.status === 200);
  r = await call('GET', '/'); ok('no captcha meta when off', !r.text.includes('<meta name="i3-captcha"'));
  await call('PUT', '/api/admin/settings', { notify_email: '', maintenance: false, captcha: true }, 'a');
  r = await call('POST', '/api/admin/settings/test-email', { to: 'x@y.co' }, 'a'); ok('test email says SMTP missing', r.status === 502 && /not set up/.test(r.json.error));
  const { SMTPServer } = require('smtp-server');
  const got = [];
  const smtp = new SMTPServer({ authOptional: true, disabledCommands: ['STARTTLS'], onData(stream, session, cb) { let b = ''; stream.on('data', (d) => (b += d)); stream.on('end', () => { got.push(b); cb(); }); } });
  await new Promise((rs) => smtp.listen(0, '127.0.0.1', rs));
  process.env.SMTP_HOST = '127.0.0.1'; process.env.SMTP_PORT = String(smtp.server.address().port); process.env.SMTP_IGNORE_TLS = '1'; process.env.SMTP_FROM = 'site@test.com';
  r = await call('POST', '/api/admin/settings/test-email', { to: 'owner@test.com' }, 'a'); ok('test email sent', r.status === 200, JSON.stringify(r.json));
  ok('test email arrived', got.length === 1 && got[0].includes('Test email from your website admin'));
  await call('PUT', '/api/admin/settings', { notify_email: 'owner@test.com', maintenance: false, captcha: true }, 'a');
  r = await call('POST', '/api/submit', { kind: 'quote', fields: { Name: 'Mail Me', Email: 'visitor@x.org', Details: 'Hello there' }, captcha: await solve() }, 'p'); ok('request saved', r.status === 200);
  for (let i = 0; i < 30 && got.length < 2; i++) await new Promise((rs) => setTimeout(rs, 100));
  ok('alert email for new request', got.length === 2 && got[1].includes('Mail Me') && got[1].includes('Reply-To: visitor@x.org'));
  smtp.close();
  r = await call('GET', '/api/admin/settings', null, 'a'); ok('settings show email ready', r.json.smtp === true && r.json.captcha === true);

  console.log('Exit documents');
  r = await call('GET', '/api/admin/exit', null, 'a'); ok('exit checklist lists 13 documents', r.status === 200 && r.json.docs.length === 13 && r.json.docs[0].title === 'Relieving letter');
  r = await call('PUT', '/api/admin/exit/case', { employee_name: 'Asha Rao', designation: 'Engineer', last_working_day: '2026-12-31', joining_date: 'nonsense' }, 'a');
  ok('exit details saved, bad date ignored', r.status === 200 && r.json.case.employee_name === 'Asha Rao' && r.json.case.joining_date === '');
  const rl = r.json.docs.find((d) => d.key === 'relieving-letter'), f16 = r.json.docs.find((d) => d.key === 'form-16');
  ok('due dates follow last working day', rl.due === '2027-02-14' && f16.due === '2027-06-15', rl.due + ' ' + f16.due);
  r = await call('PUT', '/api/admin/exit/docs/payslips', { status: 'received', received_on: '2026-12-20', reference: '=HYPERLINK("x")', notes: 'ok', checks: [true, false, true] }, 'a');
  ok('document update saved', r.status === 200);
  r = await call('GET', '/api/admin/exit', null, 'a'); const ps = r.json.docs.find((d) => d.key === 'payslips');
  ok('document state returned', ps.status === 'received' && ps.received_on === '2026-12-20' && ps.checks.join() === 'true,false,true,false');
  r = await call('PUT', '/api/admin/exit/docs/payslips', { status: 'bogus' }, 'a'); ok('bad status refused', r.status === 400);
  r = await call('PUT', '/api/admin/exit/docs/nope', { status: 'verified' }, 'a'); ok('unknown document refused', r.status === 404);
  r = await call('GET', '/api/admin/exit', null, 'e'); ok('editors cannot open exit documents', r.status === 403);

  console.log('Exit registration and clearance');
  await pool.query('DELETE FROM exit_case'); await pool.query('DELETE FROM exit_docs'); await pool.query('DELETE FROM exit_clearance'); await pool.query('DELETE FROM emp_file');
  const reg = { employee_name: 'Asha Rao', employee_id: 'I3-1042', date_of_birth: '1993-04-12', personal_email: 'asha@example.com', personal_mobile: '9876543210', current_address: 'Bengaluru', company: 'I3 Mitrakosh Infotech Private Limited', designation: 'Senior Engineer', department: 'Engineering', employment_type: 'Permanent', work_location: 'Bengaluru', reporting_manager: 'Vikram Nair', manager_email: 'v@example.com', joining_date: '2023-06-01', resignation_date: '2026-11-20', notice_period_days: 45, notice_option: 'Serve full notice', last_working_day: '2027-01-04', reason: 'Better opportunity', pan: 'abcde1234f', uan: '100123456789', bank_name: 'HDFC Bank', account_last4: '7734', ifsc: 'HDFC0001234', kt_status: 'In progress', gender: 'Female', emergency_contact_name: 'Ravi Rao', emergency_contact_phone: '9123456780', work_email: 'asha.rao@i3.example', exit_type: 'Resignation', docs_delivery: 'Email', account_holder: 'Asha Rao', tax_regime: 'New regime', leave_balance_days: 12, health_insurance_option: 'Port the group policy', assets_held: ['Laptop', 'ID card', 'Nonsense'], decl_accuracy: true, decl_assets: true, decl_confidential: true, signed_name: 'Asha Rao', signed_date: '2026-12-08' };
  r = await call('PUT', '/api/admin/exit/registration', { values: { employee_name: 'Asha Rao' }, submit: true }, 'a'); ok('incomplete registration refused with field errors', r.status === 422 && r.json.errors.pan && r.json.errors.decl_accuracy);
  r = await call('PUT', '/api/admin/exit/registration', { values: { ...reg, pan: 'BAD', uan: '12', personal_mobile: '123', ifsc: 'x', signed_name: 'Someone Else' }, submit: true }, 'a');
  ok('bad PAN, UAN, mobile, IFSC and signature refused', r.status === 422 && r.json.errors.pan && r.json.errors.uan && r.json.errors.personal_mobile && r.json.errors.ifsc && r.json.errors.signed_name);
  r = await call('PUT', '/api/admin/exit/registration', { values: { ...reg, employee_name: 'Asha Rao', pan: 'ABCDE1234F' }, submit: false }, 'a'); ok('draft saves', r.status === 200 && r.json.registration.status === 'draft' && r.json.registration.number === '');
  r = await call('PUT', '/api/admin/exit/registration', { values: reg, submit: true }, 'a');
  ok('valid registration submitted with number', r.status === 200 && r.json.registration.status === 'submitted' && /^EXIT-\d{4}-\d{4}$/.test(r.json.registration.number), JSON.stringify(r.json.error));
  const num = r.json.registration.number;
  ok('two identifiers issued with the right formats', /^EXIT-\d{4}-\d{4}$/.test(r.json.registration.numbers.registration) && /^I3-EX-\d{6}$/.test(r.json.registration.numbers.id) && Object.keys(r.json.registration.numbers).length === 2, JSON.stringify(r.json.registration.numbers));
  const ids1 = JSON.stringify(r.json.registration.numbers);
  ok('unknown asset option dropped', r.json.registration.values.assets_held.join() === 'Laptop,ID card');
  ok('clearance knows which assets are held', r.json.clearance.find((x) => x.key === 'laptop').held === true && r.json.clearance.find((x) => x.key === 'peripherals').held === false && r.json.clearance.find((x) => x.key === 'kt-signoff').held === null);
  ok('leave and tax details reach the documents', r.json.docs.find((d) => d.key === 'leave-encashment').facts.some((f) => f.value === '12 days') && r.json.docs.find((d) => d.key === 'form-12bb').facts.some((f) => f.value === 'New regime'));
  ok('PAN is upper-cased', r.json.registration.values.pan === 'ABCDE1234F');
  ok('registration feeds the summary and due dates', r.json.case.last_working_day === '2027-01-04' && r.json.docs.find((d) => d.key === 'relieving-letter').due === '2027-02-18');
  const gr = r.json.docs.find((d) => d.key === 'gratuity'), pf = r.json.docs.find((d) => d.key === 'pf-documents');
  ok('gratuity flagged not eligible under 5 years', gr.not_eligible === true && gr.facts.some((f) => /Not eligible/.test(f.value)));
  ok('PF shows masked UAN, not the full number', pf.facts.some((f) => f.value === '10••••89') && !JSON.stringify(r.json.docs).includes('100123456789'));
  r = await call('PUT', '/api/admin/exit/registration', { values: { ...reg, designation: 'Lead Engineer' }, submit: true }, 'a'); ok('re-submitting keeps every issued number', JSON.stringify(r.json.registration.numbers) === ids1 && r.json.registration.number === num && r.json.case.designation === 'Lead Engineer');
  r = await call('PUT', '/api/admin/exit/clearance/laptop', { status: 'cleared', cleared_on: '2027-01-04', remarks: 'Asset tag LT-884' }, 'a'); ok('clearance item signed off', r.status === 200);
  r = await call('GET', '/api/admin/exit', null, 'a'); const nd = r.json.docs.find((d) => d.key === 'no-dues'); ok('no dues shows clearance progress', r.json.clearance.length === 13 && nd.facts.some((f) => f.value.startsWith('1 of 13')));
  r = await call('PUT', '/api/admin/exit/clearance/laptop', { status: 'bogus' }, 'a'); ok('bad clearance status refused', r.status === 400);
  r = await call('PUT', '/api/admin/exit/registration', { values: reg, submit: true }, 'e'); ok('editors cannot change the registration', r.status === 403);

  console.log('Employee file');
  r = await call('GET', '/api/admin/exit', null, 'a'); ok('file lists joining, employment and exit documents', r.json.file.items.length >= 21 && r.json.file.items.some((i) => i.key === 'offer-letter' && i.status === 'pending') && r.json.file.items.some((i) => i.key === 'payslips'));
  r = await call('PUT', '/api/admin/exit/file/offer-letter', { status: 'ready', reference: 'OL-2019-114' }, 'a'); ok('mark ready stamps the date', r.status === 200 && /^\d{4}-\d{2}-\d{2}$/.test(r.json.ready_on) && r.json.taken_on === '');
  r = await call('PUT', '/api/admin/exit/file/offer-letter', { status: 'taken', reference: 'OL-2019-114' }, 'a'); ok('mark taken stamps the date', r.json.taken_on !== '' && r.json.ready_on !== '');
  r = await call('PUT', '/api/admin/exit/file/offer-letter', { status: 'pending' }, 'a'); ok('back to pending clears dates', r.json.taken_on === '' && r.json.ready_on === '');
  r = await call('PUT', '/api/admin/exit/file/offer-letter', { status: 'bogus' }, 'a'); ok('bad file status refused', r.status === 400);
  r = await call('PUT', '/api/admin/exit/file/nope', { status: 'ready' }, 'a'); ok('unknown file item 404', r.status === 404);
  const fd = new FormData(); fd.append('file', new Blob([Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\n')], { type: 'application/pdf' }), 'offer.pdf');
  r = await call('POST', '/api/admin/exit/file/offer-letter/attachment', fd, 'a', { raw: true }); const ol = r.json && r.json.file && r.json.file.items.find((i) => i.key === 'offer-letter');
  ok('PDF attached and item becomes ready', r.status === 200 && ol.status === 'ready' && ol.attachment.name === 'offer.pdf', r.text.slice(0, 120));
  r = await call('GET', '/api/admin/exit/file/offer-letter/attachment', null, 'a'); ok('attachment downloads with right type', r.status === 200 && (r.headers.get('content-type') || '').startsWith('application/pdf') && r.text.startsWith('%PDF'));
  r = await call('GET', '/api/admin/exit/file/offer-letter/attachment', null, 'e'); ok('editor cannot download attachment', r.status === 403);
  r = await call('GET', '/uploads/../private/employee-file/x', null); ok('attachments are not publicly served', r.status === 404);
  const fd2 = new FormData(); fd2.append('file', new Blob([Buffer.from('MZ not a pdf')], { type: 'application/pdf' }), 'fake.pdf');
  r = await call('POST', '/api/admin/exit/file/appointment-letter/attachment', fd2, 'a', { raw: true }); ok('fake PDF refused', r.status === 400);
  const fd3 = new FormData(); fd3.append('file', new Blob(['x'], { type: 'text/html' }), 'x.html');
  r = await call('POST', '/api/admin/exit/file/appointment-letter/attachment', fd3, 'a', { raw: true }); ok('HTML upload refused', r.status === 400);
  r = await call('POST', '/api/admin/exit/file/offer-letter/send', { to: 'not-an-email' }, 'a'); ok('send needs a valid address', r.status === 400);
  r = await call('POST', '/api/admin/exit/file/offer-letter/send', { to: 'asha@example.com' }, 'a'); ok('send reports a clear error when mail cannot go out', (r.status === 503 && /not set up/i.test(r.json.error)) || (r.status === 502 && /could not be sent/i.test(r.json.error)), r.status + ' ' + r.text.slice(0, 80));
  r = await call('PUT', '/api/admin/exit/file/offer-letter', { status: 'taken' }, 'e'); ok('editors cannot change the employee file', r.status === 403);
  r = await call('DELETE', '/api/admin/exit/file/offer-letter/attachment', null, 'a'); ok('attachment removed', r.status === 200 && !r.json.file.items.find((i) => i.key === 'offer-letter').attachment);

  console.log('Admin files and logout');
  r = await call('GET', '/admin/'); ok('admin page served (strict CSP)', r.status === 200 && (r.headers.get('content-security-policy') || '').includes("script-src 'self';") && !(r.headers.get('content-security-policy') || '').includes("script-src 'self' 'unsafe-inline'"));
  r = await call('POST', '/api/admin/logout', {}, 'a'); r = await call('GET', '/api/admin/stats', null, 'a'); ok('logout ends session', r.status === 401);
  r = await call('GET', '/api/admin/me', null, 'p'); ok('me when signed out', r.json.user === null);

  server.close(); await pool.end();
  console.log(fails ? `\n${fails} check(s) FAILED` : '\nAll checks passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
