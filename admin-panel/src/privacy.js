// Retention and data-principal requests (DPDP Act 2023: storage limitation, access, correction, erasure).
const { q } = require('./db');
const ENQ_MONTHS = Number(process.env.RETAIN_ENQUIRY_MONTHS || 12);
const JOB_MONTHS = Number(process.env.RETAIN_APPLICATION_MONTHS || 6);
const IP_DAYS = Number(process.env.RETAIN_IP_DAYS || 180);

async function purge() {
  const jobs = await q("DELETE FROM submissions WHERE kind ~* '(career|job|appl)' AND created_at < now() - ($1 || ' months')::interval", [String(JOB_MONTHS)]);
  const enq = await q("DELETE FROM submissions WHERE created_at < now() - ($1 || ' months')::interval", [String(ENQ_MONTHS)]);
  const ips = await q("UPDATE submissions SET ip = '' WHERE ip <> '' AND created_at < now() - ($1 || ' days')::interval", [String(IP_DAYS)]);
  const logs = await q("DELETE FROM audit_log WHERE created_at < now() - interval '180 days'");
  return { applications: jobs.rowCount, enquiries: enq.rowCount, ipCleared: ips.rowCount, auditLog: logs.rowCount };
}
async function exportFor(email) {
  const e = String(email || '').trim().toLowerCase();
  return (await q('SELECT id, kind, subject, name, email, phone, fields, status, created_at FROM submissions WHERE lower(email) = $1 ORDER BY created_at', [e])).rows;
}
async function eraseFor(email) {
  const e = String(email || '').trim().toLowerCase();
  const r = await q('DELETE FROM submissions WHERE lower(email) = $1', [e]);
  return r.rowCount;
}
function schedule() {
  const run = () => purge().then((r) => console.log('retention purge', JSON.stringify(r))).catch((e) => console.error('purge failed:', e.message));
  setTimeout(run, 60 * 1000).unref(); setInterval(run, 24 * 60 * 60 * 1000).unref();
}
module.exports = { purge, exportFor, eraseFor, schedule };
