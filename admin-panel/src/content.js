// Loads edited content from the database and caches rendered pages until something changes.
const fs = require('fs');
const path = require('path');
const { q } = require('./db');
const R = require('./render');

let loaded = null;
const pageCache = new Map();

function invalidate() { loaded = null; pageCache.clear(); }

async function load() {
  if (loaded) return loaded;
  const [ov, gv, meta, hid, cs, st, cp, so] = await Promise.all([
    q('SELECT page, original, replacement FROM text_overrides'),
    q('SELECT original, replacement FROM global_values'),
    q('SELECT page, title, description FROM page_meta'),
    q('SELECT page, heading FROM hidden_sections'),
    q('SELECT * FROM custom_sections ORDER BY position, id'),
    q('SELECT key, value FROM settings'),
    q('SELECT * FROM custom_pages'),
    q('SELECT page, headings FROM section_order'),
  ]);
  const overrides = new Map();
  for (const r of ov.rows) { if (!overrides.has(r.page)) overrides.set(r.page, new Map()); overrides.get(r.page).set(r.original, r.replacement); }
  const hidden = new Map();
  for (const r of hid.rows) { if (!hidden.has(r.page)) hidden.set(r.page, new Set()); hidden.get(r.page).add(r.heading); }
  loaded = {
    overrides,
    globals: gv.rows.map((r) => [r.original, r.replacement]),
    meta: new Map(meta.rows.map((r) => [r.page, r])),
    hidden,
    customs: cs.rows,
    settings: Object.fromEntries(st.rows.map((r) => [r.key, r.value])),
    pages: new Map(cp.rows.map((r) => [r.slug, r])),
    order: new Map(so.rows.map((r) => [r.page, r.headings])),
  };
  return loaded;
}

async function page(name) {
  if (pageCache.has(name)) return pageCache.get(name);
  const c = await load();
  const html = R.render(name, c, { api: true });
  pageCache.set(name, html);
  return html;
}

async function pageExists(name) {
  if (R.isPage(name)) return true;
  if (!/^[a-z0-9-]{2,60}\.html$/.test(name)) return false;
  const p = (await load()).pages.get(name.replace(/\.html$/, ''));
  return !!(p && p.published);
}
async function pageList() {
  const c = await load();
  return { files: R.listPages().filter((f) => f !== '404.html'), custom: [...c.pages.values()].filter((p) => p.published) };
}

async function settings() { return (await load()).settings; }

// Sample values that the admin can replace with real company details.
function companyOriginals() {
  const file = path.join(__dirname, '..', 'data', 'details.txt');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n')
    .map((l) => { const i = l.indexOf(' => '); return i > 0 ? l.slice(0, i) : null; })
    .filter(Boolean);
}

module.exports = { pageExists, pageList, invalidate, load, page, settings, companyOriginals };
