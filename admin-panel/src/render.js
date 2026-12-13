// Turns the original site pages into the live pages: applies text edits,
// SEO fields, hidden sections, custom sections and company details.
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const SITE = path.join(__dirname, '..', 'site');
const NAME_RE = /^[a-z0-9-]+\.html$/;
const SKIP = new Set(['script', 'style', 'noscript', 'textarea', 'title', 'svg', 'path']);
const MUTE = 'var(--mute,#4d5b5a)';
const W = 'max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px';
const SERIF = "font-family:var(--fd,'Sora','Inter',sans-serif);font-weight:700;letter-spacing:-0.02em";

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const SITE_NAME = 'I3 Mitrakosh Infotech Private Limited';
const FONT_PAIRS = {
  modern: { label: 'Modern (Sora and Inter)', head: 'Sora', ui: 'Plus Jakarta Sans', body: 'Inter', link: 'Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&family=Sora:wght@600;700' },
  classic: { label: 'Classic (Merriweather and Source Sans)', head: 'Merriweather', ui: 'Source Sans 3', body: 'Source Sans 3', link: 'Merriweather:wght@700&family=Source+Sans+3:wght@400;500;600;700' },
  friendly: { label: 'Friendly (Poppins and Open Sans)', head: 'Poppins', ui: 'Poppins', body: 'Open Sans', link: 'Open+Sans:wght@400;500;600&family=Poppins:wght@600;700' },
  clean: { label: 'Clean (Manrope and Inter)', head: 'Manrope', ui: 'Manrope', body: 'Inter', link: 'Inter:wght@400;500;600&family=Manrope:wght@600;700' },
};
const HEX = /^#[0-9a-fA-F]{6}$/;
function mix(hex, to, t) {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), b = [1, 3, 5].map((i) => parseInt(to.slice(i, i + 2), 16));
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function applyTheme(html, set) {
  const primary = HEX.test(set.theme_primary || '') ? set.theme_primary : null;
  const accent = HEX.test(set.theme_accent || '') ? set.theme_accent : null;
  const vars = [];
  if (primary) vars.push('--c-pri:' + primary, '--c-pri-d:' + mix(primary, '#000000', 0.55), '--c-pri-2:' + mix(primary, '#000000', 0.45), '--c-pri-3:' + mix(primary, '#000000', 0.68), '--c-pri-4:' + mix(primary, '#000000', 0.5), '--c-pri-t:' + mix(primary, '#ffffff', 0.9));
  if (accent) vars.push('--c-acc:' + accent, '--c-acc-d:' + mix(accent, '#000000', 0.22));
  if (primary) vars.push('--pri:' + primary, '--pri-d:' + mix(primary, '#000000', 0.45), '--soft:' + mix(primary, '#ffffff', 0.9));
  if (accent) vars.push('--acc:' + accent, '--acc-d:' + mix(accent, '#000000', 0.12));
  if (vars.length) html = html.replace('</head>', '<style id="brand-colours">:root{' + vars.join(';') + '}</style></head>');
  const fp = FONT_PAIRS[set.font_pair];
  if (fp && set.font_pair !== 'modern' && !/family=Sora/.test(html)) {
    html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/, '');
    html = html.replace('</head>', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + fp.link + '&display=swap"><style id="brand-fonts">:root{--fd:\'' + fp.head + '\',Georgia,serif;--fb:\'' + fp.body + '\',system-ui,sans-serif}</style></head>');
  } else if (fp && set.font_pair !== 'modern') {
    html = html.replace(/(fonts\.googleapis\.com\/css2\?family=)[^"]*?(&(?:amp;)?display=swap)/, (m, a, b) => a + fp.link.replace(/&family=/g, b.startsWith('&amp;') ? '&amp;family=' : '&family=') + b)
      .replace(/'Sora'/g, "'" + fp.head + "'").replace(/Sora,/g, "'" + fp.head + "',").replace(/'Plus Jakarta Sans'/g, "'" + fp.ui + "'").replace(/'Inter'/g, "'" + fp.body + "'").replace(/,Inter,/g, ",'" + fp.body + "',");
  }
  const css = String(set.custom_css || '').replace(/<\/?style/gi, '').replace(/</g, '');
  if (css.trim()) html = html.replace('</head>', '<style id="custom-css">' + css + '</style></head>');
  return html;
}

function listPages() { return fs.readdirSync(SITE).filter((f) => NAME_RE.test(f)).sort(); }
function isPage(name) { return NAME_RE.test(name) && fs.existsSync(path.join(SITE, name)); }
const rawCache = new Map();
function raw(name) {
  if (!rawCache.has(name)) rawCache.set(name, fs.readFileSync(path.join(SITE, name), 'utf8'));
  return rawCache.get(name);
}

function eachText($, fn) {
  $('body *').each((_, el) => {
    if (SKIP.has(el.name)) return;
    for (const n of el.children || []) {
      if (n.type !== 'text') continue;
      const t = norm(n.data);
      if (t.length > 1) fn(n, t, el);
    }
  });
}

function sectionHeading($, el) { return norm($(el).find('h1, h2').first().text()); }
function topSections($) { return $('#site section').toArray(); }

// What the admin sees for a page, from the original file.
const descCache = new Map();
function describe(name) {
  if (descCache.has(name)) return descCache.get(name);
  const $ = cheerio.load(raw(name));
  const seen = new Map(), popup = new Map();
  eachText($, (n, t, el) => {
    const inModal = $(el).closest('#quote-modal').length > 0;
    const m = inModal ? popup : seen;
    if (!m.has(t)) m.set(t, { text: t, tag: inModal ? 'quote pop-up' : el.name, count: 0 });
    m.get(t).count++;
  });
  for (const [t, v] of popup) if (!seen.has(t)) seen.set(t, v);
  const sections = [];
  for (const s of topSections($)) { const h = sectionHeading($, s); if (h && !sections.includes(h)) sections.push(h); }
  const out = {
    title: norm($('title').text()),
    description: $('meta[name="description"]').attr('content') || '',
    texts: [...seen.values()],
    sections,
  };
  descCache.set(name, out);
  return out;
}

function customHtml(c) {
  const items = Array.isArray(c.items) ? c.items : [];
  const img = (i) => (i.image && /^\/uploads\/[A-Za-z0-9._-]+$/.test(i.image) ? `<img src="${esc(i.image)}" alt="${esc(i.title || '')}" loading="lazy" style="width:100%;height:180px;object-fit:cover;border-radius:6px;display:block">` : '');
  let body = '';
  if (c.kind === 'text') {
    body = items.map((i) => `<p style="max-width:760px;margin-bottom:14px;color:${MUTE}">${esc(i.text || i.title || '')}</p>`).join('');
  } else if (c.kind === 'cards') {
    body = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:36px 28px">` +
      items.map((i) => `<div class="card">${img(i)}<h3 style="font-size:19px;margin-top:14px">${esc(i.title || '')}</h3><p style="color:${MUTE}">${esc(i.text || '')}</p></div>`).join('') + '</div>';
  } else if (c.kind === 'rows') {
    body = items.map((i) => `<div class="row" style="display:flex;flex-wrap:wrap;gap:6px 32px;padding:20px 12px;border-bottom:1px solid #d5dddb"><h3 style="flex:1 1 200px;font-size:18px;font-weight:600">${esc(i.title || '')}</h3><p style="flex:2 1 280px;color:${MUTE}">${esc(i.text || '')}</p></div>`).join('');
  } else if (c.kind === 'faq') {
    body = items.map((i) => `<details style="padding:18px 0;border-bottom:1px solid #d5dddb"><summary style="font-weight:600">${esc(i.title || '')}</summary><p style="margin-top:8px;color:${MUTE}">${esc(i.text || '')}</p></details>`).join('');
  }
  const intro = c.intro ? `<p style="max-width:640px;color:${MUTE};margin:-12px 0 28px">${esc(c.intro)}</p>` : '';
  return `<section data-custom="${c.id}" style="background:#ffffff"><div data-reveal="" style="${W};padding-top:72px;padding-bottom:72px"><h2 style="${SERIF};font-size:32px;line-height:1.2;margin-bottom:28px">${esc(c.heading)}</h2>${intro}${body}</div></section>\n`;
}

// A new page is the shell of an existing inner page (header, footer, hero) with its own title.
function skeleton(pg) {
  const $ = cheerio.load(raw('terms.html'));
  const secs = $('main > section');
  secs.slice(1).remove();
  const first = secs.first();
  first.find('h1').text(pg.title);
  const p = first.find('h1').next('p');
  if (pg.subtitle) p.text(pg.subtitle); else p.remove();
  const crumb = first.find('nav.crumb, .crumbs');
  if (crumb.length) crumb.contents().last().replaceWith(crumb.is('.crumbs') ? ' / ' + esc(pg.title) : ' ' + esc(pg.title));
  $('title').text(pg.title + ' | ' + SITE_NAME);
  $('meta[name="description"]').attr('content', pg.description || pg.subtitle || pg.title);
  return $.html();
}

// content = { overrides: Map(page -> Map(original -> replacement)), globals: [[orig, repl]],
//             meta: Map(page -> {title, description}), hidden: Map(page -> Set(heading)), customs: [..] }
function render(name, content, opts = {}) {
  const slug = name.replace(/\.html$/, '');
  const cp = content.pages && content.pages.get(slug);
  const $ = cheerio.load(cp ? skeleton(cp) : raw(name));
  const page = content.overrides.get(name) || new Map();
  const all = content.overrides.get('*') || new Map();

  eachText($, (n, t) => {
    const rep = page.has(t) ? page.get(t) : all.get(t);
    if (rep === undefined) return;
    const lead = n.data.match(/^\s*/)[0], trail = n.data.match(/\s*$/)[0];
    n.data = lead + rep + trail;
  });

  const meta = content.meta.get(name);
  if (meta && meta.title) $('title').text(meta.title);
  if (meta && meta.description) $('meta[name="description"]').attr('content', meta.description);

  const hidden = content.hidden.get(name) || new Set();
  for (const s of topSections($)) { if (hidden.has(sectionHeading($, s))) $(s).remove(); }

  const order = content.order && content.order.get(name);
  if (order && order.length) {
    const ranked = $('main > section').toArray().filter((s) => order.includes(sectionHeading($, s)));
    const sorted = [...ranked].sort((a, b) => order.indexOf(sectionHeading($, a)) - order.indexOf(sectionHeading($, b)));
    const htmls = sorted.map((s) => $.html(s));
    ranked.forEach((slot, i) => $(slot).replaceWith(htmls[i]));
  }

  const customs = content.customs.filter((c) => c.page === name && c.visible)
    .sort((a, b) => a.position - b.position || a.id - b.id);
  for (const c of customs) {
    const html = customHtml(c);
    let anchor = null;
    if (c.after_heading) anchor = topSections($).find((s) => sectionHeading($, s) === c.after_heading) || null;
    if (anchor) { $(anchor).after(html); continue; }
    const cta = topSections($).find((s) => sectionHeading($, s) === 'Have a project in mind?');
    const lastSec = topSections($).slice(-1)[0];
    if (cta) $(cta).before(html); else if (lastSec && !$('footer nav[aria-label="Company"]').length) $(lastSec).before(html); else if ($('footer').length) $('footer').first().before(html); else $('#site').append(html);
  }

  if (opts.api) $('head').append('<meta name="i3-api" content="/api/submit">');
  if (opts.api && content.settings.captcha !== 'false') $('head').append('<meta name="i3-captcha" content="/api/challenge">');
  const extra = (content.pages ? [...content.pages.values()] : []).filter((x) => x.published && x.in_footer);
  if (extra.length) {
    const nav = $('footer nav[aria-label="Company"]').first();
    const style = nav.find('a').last().attr('style') || '';
    for (const x of extra) nav.append(`<a href="${esc(x.slug)}.html" style="${style}">${esc(x.title)}</a>`);
  }
  let out = $.html();
  out = applyTheme(out, content.settings);
  const globals = [...content.globals].sort((a, b) => b[0].length - a[0].length);
  for (const [orig, repl] of globals) out = out.split(orig).join(repl);
  return out;
}

module.exports = { SITE, FONT_PAIRS, HEX, SITE_NAME, skeleton, listPages, isPage, describe, render, norm, esc };
