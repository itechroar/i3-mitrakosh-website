// One place to tell the administrators and the HR department about something.
const { q } = require('./db');
const { clean } = require('./util');
async function admins(title, body, link) {
  try { await q("INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ('admin', 0, $1, $2, $3)", [clean(title, 120), clean(body, 300), link || '']); } catch (e) { console.error('notify failed:', e.message); }
}
async function hr(title, body, link) {
  try {
    const rows = (await q("SELECT s.id FROM staff s JOIN departments d ON d.id = s.dept_id WHERE d.slug LIKE 'human%' AND s.status = 'active'")).rows;
    for (const s of rows) await q("INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ('staff', $1, $2, $3, '')", [s.id, clean(title, 120), clean(body, 300)]);
  } catch (e) { console.error('notify failed:', e.message); }
}
async function employee(empId, title, body, link) {
  try { await q("INSERT INTO notifications (aud, aud_id, title, body, link) VALUES ('emp', $1, $2, $3, $4)", [empId, clean(title, 120), clean(body, 300), link || '']); } catch (e) { console.error('notify failed:', e.message); }
}
module.exports = { admins, hr, employee };
