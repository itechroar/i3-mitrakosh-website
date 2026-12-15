// Role-based access control for the admin panel (website editors, HR, support and so on).
// Department staff keep their own small role set in rbac.js.
//
// A permission is "area.action". A role is a named set of permissions. The server checks the
// permission on every request, from the database, so a change to a role or a disabled account
// takes effect at once and cannot be bypassed by calling the API directly.
const { q } = require('./db');

const CATALOG = [
  { group: 'Requests', perms: [['requests.view', 'See requests from the website'], ['requests.manage', 'Change status and notes'], ['requests.export', 'Download requests as a spreadsheet'], ['requests.delete', 'Delete requests']] },
  { group: 'Website', perms: [['pages.view', 'See pages'], ['pages.edit', 'Edit text, sections and pages'], ['seo.view', 'See the SEO check'], ['company.view', 'See company details'], ['company.edit', 'Change company details'], ['media.view', 'See images'], ['media.manage', 'Upload and delete images'], ['design.edit', 'Change colours, fonts and design']] },
  { group: 'People and paperwork', perms: [['exit.view', 'See exit documents'], ['exit.manage', 'Create and edit exit documents and employee accounts'], ['offers.view', 'See offer letters'], ['offers.manage', 'Prepare, edit and send offer letters'], ['offers.approve', 'Approve and return offer letters'], ['idcards.view', 'See ID cards'], ['idcards.manage', 'Generate ID cards, choose templates, replace photos'], ['idcards.approve', 'Approve, return and revoke ID cards'], ['apps.view', 'See applications'], ['apps.manage', 'Decide and edit applications'], ['depts.view', 'See departments and members'], ['depts.manage', 'Manage departments and members']] },
  { group: 'Access and system', perms: [['users.view', 'See users'], ['users.manage', 'Add, edit and disable users'], ['roles.view', 'See roles'], ['roles.manage', 'Create and change roles'], ['settings.manage', 'Change settings and maintenance mode'], ['activity.view', 'See the activity log'], ['privacy.manage', 'Handle personal data requests']] },
];
const ALL = CATALOG.flatMap((g) => g.perms.map((p) => p[0]));
const LABEL = Object.fromEntries(CATALOG.flatMap((g) => g.perms));
// Granting the second permission also grants the first.
const IMPLIES = { 'offers.manage': ['offers.view'], 'offers.approve': ['offers.view'], 'idcards.manage': ['idcards.view'], 'idcards.approve': ['idcards.view'], 'requests.manage': ['requests.view'], 'requests.export': ['requests.view'], 'requests.delete': ['requests.view'], 'pages.edit': ['pages.view'], 'company.edit': ['company.view'], 'media.manage': ['media.view'], 'exit.manage': ['exit.view'], 'apps.manage': ['apps.view'], 'depts.manage': ['depts.view'], 'users.manage': ['users.view'], 'roles.manage': ['roles.view', 'users.view'] };

const SYSTEM = {
  admin: { label: 'Administrator', description: 'Full access to everything, including roles and settings.', perms: ['*'] },
  editor: { label: 'Editor', description: 'Edits pages and images and answers requests.', perms: ['pages.edit', 'seo.view', 'company.view', 'media.manage', 'requests.manage'] },
  marketing: { label: 'Marketing', description: 'Edits pages, design, images and the SEO details.', perms: ['pages.edit', 'seo.view', 'company.edit', 'media.manage', 'design.edit', 'requests.view'] },
  support: { label: 'Support', description: 'Answers requests and can download them.', perms: ['requests.manage', 'requests.export'] },
  hr: { label: 'HR manager', description: 'Runs exit documents, ID cards and applications and sees departments.', perms: ['exit.manage', 'idcards.manage', 'offers.manage', 'apps.manage', 'depts.view', 'requests.view'] },
  viewer: { label: 'Read-only', description: 'Can look at most things but change nothing.', perms: ['requests.view', 'pages.view', 'seo.view', 'company.view', 'media.view', 'exit.view', 'idcards.view', 'offers.view', 'apps.view', 'depts.view', 'users.view', 'roles.view', 'activity.view'] },
};

function normalise(list) {
  if (!Array.isArray(list)) return [];
  if (list.includes('*')) return ['*'];
  const s = new Set();
  for (const p of list) { if (ALL.includes(p)) { s.add(p); (IMPLIES[p] || []).forEach((x) => s.add(x)); } }
  return [...s].sort();
}
const has = (perms, p) => perms.includes('*') || perms.includes(p);
const covers = (actor, wanted) => actor.includes('*') || wanted.every((p) => p !== '*' && actor.includes(p));

async function seed() {
  for (const [key, r] of Object.entries(SYSTEM)) {
    await q("INSERT INTO roles (key, label, description, perms, system) VALUES ($1,$2,$3,$4,TRUE) ON CONFLICT (key) DO UPDATE SET label = EXCLUDED.label, description = EXCLUDED.description, perms = EXCLUDED.perms, system = TRUE", [key, r.label, r.description, normalise(r.perms)]);
  }
}

// Short cache so every request is not a database round trip; cleared whenever a role or user changes.
const cache = { roles: new Map(), users: new Map() };
const TTL = 10 * 1000;
function clear() { cache.roles.clear(); cache.users.clear(); }
async function role(key) {
  const hit = cache.roles.get(key); if (hit && Date.now() - hit.at < TTL) return hit.v;
  const r = (await q('SELECT key, label, description, perms, system FROM roles WHERE key = $1', [key])).rows[0] || null;
  cache.roles.set(key, { at: Date.now(), v: r }); return r;
}
async function user(id) {
  const hit = cache.users.get(id); if (hit && Date.now() - hit.at < TTL) return hit.v;
  const r = (await q('SELECT id, email, name, role, active FROM users WHERE id = $1', [id])).rows[0] || null;
  cache.users.set(id, { at: Date.now(), v: r }); return r;
}

// ---- Which permission each admin route needs. First match wins. Anything not listed is refused.
// A value is a permission, a list of permissions (any one is enough), or null (any signed-in user).
const ANY_PEOPLE = ['apps.view', 'exit.view', 'depts.view'];
const rule = (re, get, write) => ({ re, get, write: write === undefined ? get : write });
const RULES = [
  rule(/^\/(stats|me)$/, null),
  rule(/^\/submissions\.csv$/, 'requests.export'),
  { re: /^\/submissions(\/|$)/, by: { GET: 'requests.view', DELETE: 'requests.delete' }, other: 'requests.manage' },
  rule(/^\/seo$/, 'seo.view'),
  rule(/^\/(pages|sections|custom-pages)(\/|$)/, 'pages.view', 'pages.edit'),
  rule(/^\/company$/, 'company.view', 'company.edit'),
  rule(/^\/media(\/|$)/, 'media.view', 'media.manage'),
  rule(/^\/design$/, 'design.edit'),
  rule(/^\/settings(\/|$)/, 'settings.manage'),
  rule(/^\/users(\/|$)/, 'users.view', 'users.manage'),
  rule(/^\/roles(\/|$)/, ['roles.view', 'users.manage'], 'roles.manage'),
  rule(/^\/activity$/, 'activity.view'),
  rule(/^\/privacy(\/|$)/, 'privacy.manage'),
  rule(/^\/exit(\/|$)/, 'exit.view', 'exit.manage'),
  rule(/^\/offers\/\d+\/(approve|return)$/, 'offers.approve'),
  rule(/^\/offers(\/|$)/, 'offers.view', 'offers.manage'),
  rule(/^\/idcards\/\d+\/(approve|return|revoke)$/, 'idcards.approve'),
  rule(/^\/idcards(\/|$)/, 'idcards.view', 'idcards.manage'),
  rule(/^\/wf\/(departments|staff)(\/|$)/, 'depts.view', 'depts.manage'),
  rule(/^\/wf\/meta$/, ANY_PEOPLE, 'apps.manage'),
  rule(/^\/wf\/(letter|letterhead)(\/|$)/, ['apps.view', 'exit.view'], 'apps.manage'),
  rule(/^\/wf(\/|$)/, ANY_PEOPLE, 'apps.manage'),
];
function needed(method, path) {
  const p = path.replace(/\/+$/, '') || '/';
  for (const r of RULES) {
    if (!r.re.test(p)) continue;
    if (r.by) return r.by[method] || (['GET', 'HEAD'].includes(method) ? r.by.GET : r.other);
    return ['GET', 'HEAD'].includes(method) ? r.get : r.write;
  }
  return undefined; // not listed: refuse
}
const SKIP = /^\/(login|logout|password)$/;

// Express middleware: runs after sign-in. Loads the current user and role, then checks the route.
function authorize(audit) {
  return async (req, res, next) => {
    try {
      if (SKIP.test(req.path)) return next();
      const u = await user(req.session.user.id);
      if (!u || !u.active) return req.session.destroy(() => res.status(401).json({ error: 'Please sign in.' }));
      const r = await role(u.role);
      const perms = r ? r.perms : [];
      req.session.user.role = u.role;
      req.perms = perms; req.roleInfo = r; req.can = (p) => has(perms, p);
      const need = needed(req.method, req.path);
      const ok = need === null || (need !== undefined && (Array.isArray(need) ? need.some((p) => has(perms, p)) : has(perms, need)));
      if (!ok) { if (!['GET', 'HEAD'].includes(req.method)) audit(req, 'access denied', req.method + ' ' + req.path).catch(() => {}); return res.status(403).json({ error: 'Your role does not allow this.' }); }
      next();
    } catch (e) { next(e); }
  };
}

module.exports = { CATALOG, ALL, LABEL, SYSTEM, normalise, has, covers, seed, role, user, clear, authorize, needed };
