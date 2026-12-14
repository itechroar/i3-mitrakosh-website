"""Search-engine setup for a built static site: canonical, Open Graph, Twitter cards, JSON-LD,
sitemap.xml, a visitor sitemap page, robots.txt, humans.txt, security.txt and a social share image.
Works on any folder of finished .html pages. Nothing here needs a service or an account."""
import os, re, html, json, datetime, glob

TODAY = datetime.date.today().isoformat()
NOINDEX = {'404.html'}

def _t(s, pat):
    m = re.search(pat, s, re.S | re.I); return html.unescape(m.group(1)).strip() if m else ''

def read_pages(outdir):
    pages = []
    for f in sorted(glob.glob(os.path.join(outdir, '*.html'))):
        name = os.path.basename(f); s = open(f, encoding='utf-8').read()
        pages.append(dict(name=name, path=f, src=s, title=_t(s, r'<title>(.*?)</title>'), desc=_t(s, r'<meta name="description" content="([^"]*)"')))
    return pages

def url(cfg, name): return cfg['base'].rstrip('/') + '/' + ('' if name == 'index.html' else name)

def og_image(outdir, cfg):
    """1200x630 share card in the site's own colours and fonts."""
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        return False
    logo = ''
    for n in ('logo.svg', 'favicon.svg'):
        p = os.path.join(outdir, n)
        if os.path.exists(p): logo = open(p).read(); break
    logo = re.sub(r'<\?xml[^>]*>', '', logo)
    doc = f'''<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="fonts/fonts.css"><style>
html,body{{margin:0}}body{{width:1200px;height:630px;background:{cfg['pri']};color:#fff;font-family:{cfg['font_body']};position:relative;overflow:hidden}}
.bar{{position:absolute;left:0;top:0;bottom:0;width:18px;background:{cfg['acc']}}}
.in{{position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}}
.lg{{width:84px;height:84px;margin-bottom:40px}}.lg svg{{width:100%;height:100%}}
h1{{font:{cfg['font_weight']} 76px/1.08 {cfg['font_head']};margin:0 0 22px;letter-spacing:-.02em}}
p{{font-size:32px;line-height:1.4;margin:0;max-width:880px;opacity:.9}}
.u{{position:absolute;left:96px;bottom:48px;font-size:24px;opacity:.75}}</style>
<div class="bar"></div><div class="in"><div class="lg">{logo}</div><h1>{html.escape(cfg['name'])}</h1><p>{html.escape(cfg['og_line'])}</p></div><div class="u">{html.escape(re.sub(r'^https?://', '', cfg['base']))}</div>'''
    tmp = os.path.join(outdir, '_og.html'); open(tmp, 'w', encoding='utf-8').write(doc)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        pg.goto('file://' + os.path.abspath(tmp)); pg.wait_for_timeout(600); pg.screenshot(path=os.path.join(outdir, 'og-image.png')); b.close()
    os.remove(tmp); return True

def jsonld(cfg, pg, home):
    org = {'@type': 'Organization', '@id': cfg['base'].rstrip('/') + '/#org', 'name': cfg['name'], 'legalName': cfg['legal'], 'url': cfg['base'].rstrip('/') + '/',
           'logo': url(cfg, cfg['logo_file']), 'email': cfg['email'], 'telephone': cfg['phone'],
           'address': {'@type': 'PostalAddress', 'streetAddress': cfg['address'], 'addressCountry': 'IN'},
           'contactPoint': [{'@type': 'ContactPoint', 'contactType': 'customer support', 'email': cfg['email'], 'telephone': cfg['phone'], 'areaServed': 'IN', 'availableLanguage': ['en', 'hi']}]}
    out = []
    if pg['name'] == 'index.html':
        out.append(dict({'@context': 'https://schema.org'}, **org))
        out.append({'@context': 'https://schema.org', '@type': 'WebSite', 'name': cfg['name'], 'url': cfg['base'].rstrip('/') + '/', 'inLanguage': 'en-IN', 'publisher': {'@id': cfg['base'].rstrip('/') + '/#org'}})
    else:
        crumb = re.sub(r'\s*\|.*$', '', pg['title']) or pg['name']
        out.append({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': url(cfg, 'index.html')}, {'@type': 'ListItem', 'position': 2, 'name': crumb, 'item': url(cfg, pg['name'])}]})
        typ = 'ContactPage' if pg['name'] == 'contact.html' else 'AboutPage' if pg['name'] == 'about.html' else 'WebPage'
        out.append({'@context': 'https://schema.org', '@type': typ, 'name': crumb, 'url': url(cfg, pg['name']), 'description': pg['desc'], 'inLanguage': 'en-IN', 'isPartOf': {'@id': cfg['base'].rstrip('/') + '/#org'}})
    return ''.join('<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>' for o in out)

def apply(outdir, cfg, sitemap_page=None):
    cfg = dict(cfg); cfg.setdefault('lang', 'en-IN'); cfg.setdefault('logo_file', 'favicon.svg' if os.path.exists(os.path.join(outdir, 'favicon.svg')) else 'logo.svg')
    have_og = og_image(outdir, cfg)
    pages = read_pages(outdir)
    if sitemap_page:
        groups = [('Main pages', [(p['title'].split(' | ')[0], p['name']) for p in pages if p['name'] not in NOINDEX and not re.search(r'privacy|terms|refund|cookie|sitemap', p['name'])]),
                  ('Policies', [(p['title'].split(' | ')[0], p['name']) for p in pages if re.search(r'privacy|terms|refund|cookie', p['name'])])]
        open(os.path.join(outdir, 'sitemap.html'), 'w', encoding='utf-8').write(sitemap_page(groups)); pages = read_pages(outdir)
    pre = ''.join(f'<link rel="preload" href="fonts/{f}" as="font" type="font/woff2" crossorigin>' for f in cfg.get('preload', []))
    report = []
    for pg in pages:
        s = pg['src']; add = ''
        if 'lang="en"' in s[:200]: s = s.replace('<html lang="en"', f'<html lang="{cfg["lang"]}"', 1)
        title, desc = pg['title'], pg['desc']
        if pg['name'] in NOINDEX:
            if 'name="robots"' not in s: add += '<meta name="robots" content="noindex,follow">'
        else:
            if 'rel="canonical"' not in s: add += f'<link rel="canonical" href="{url(cfg, pg["name"])}">'
            if 'name="robots"' not in s: add += '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">'
            if 'rel="alternate" hreflang' not in s: add += f'<link rel="alternate" hreflang="{cfg["lang"]}" href="{url(cfg, pg["name"])}"><link rel="alternate" hreflang="x-default" href="{url(cfg, pg["name"])}">'
            if 'property="og:type"' not in s:
                e = html.escape
                if 'property="og:title"' not in s: add += f'<meta property="og:title" content="{e(title)}">'
                if 'property="og:description"' not in s and desc: add += f'<meta property="og:description" content="{e(desc)}">'
                add += f'<meta property="og:type" content="{"website" if pg["name"] == "index.html" else "article"}"><meta property="og:url" content="{url(cfg, pg["name"])}"><meta property="og:site_name" content="{e(cfg["name"])}"><meta property="og:locale" content="en_IN">'
                if have_og: add += f'<meta property="og:image" content="{url(cfg, "og-image.png")}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(cfg["name"])}">'
                add += '<meta name="twitter:card" content="summary_large_image">' + f'<meta name="twitter:title" content="{e(title)}">' + (f'<meta name="twitter:description" content="{e(desc)}">' if desc else '') + (f'<meta name="twitter:image" content="{url(cfg, "og-image.png")}">' if have_og else '')
            if 'name="author"' not in s: add += f'<meta name="author" content="{html.escape(cfg["developer"])}">'
            add += '<link rel="sitemap" type="application/xml" title="Sitemap" href="sitemap.xml"><link rel="author" href="humans.txt">'
            if 'application/ld+json' not in s: add += jsonld(cfg, pg, pg['name'] == 'index.html')
        if 'rel="preload"' not in s: add += pre
        if add: s = s.replace('</head>', add + '</head>', 1)
        open(pg['path'], 'w', encoding='utf-8').write(s)
        # lint
        n_h1 = len(re.findall(r'<h1[\s>]', s)); imgs = re.findall(r'<img\b[^>]*>', s); noalt = [i for i in imgs if not re.search(r'\balt="', i)]
        rep = []
        if not (20 <= len(title) <= 65): rep.append(f'title is {len(title)} characters (aim for 20 to 65)')
        if pg['name'] not in NOINDEX and not (70 <= len(desc) <= 165): rep.append(f'description is {len(desc)} characters (aim for 70 to 165)')
        if n_h1 != 1: rep.append(f'{n_h1} h1 headings (need exactly 1)')
        if noalt: rep.append(f'{len(noalt)} image(s) without alt text')
        report.append((pg['name'], rep))
    live = [p['name'] for p in pages if p['name'] not in NOINDEX]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{url(cfg, n)}</loc><lastmod>{TODAY}</lastmod></url>\n' for n in live) + '</urlset>\n'
    open(os.path.join(outdir, 'sitemap.xml'), 'w').write(sm)
    open(os.path.join(outdir, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /portal/\nDisallow: /staff/\nDisallow: /verify/\nDisallow: /api/\n\nSitemap: {cfg["base"].rstrip("/")}/sitemap.xml\n')
    open(os.path.join(outdir, 'humans.txt'), 'w').write(f'/* TEAM */\nDesign and development: {cfg["developer"]}\nSite: {cfg["dev_url"]}\n\n/* SITE */\nLast update: {TODAY}\nLanguage: English (India)\nStandards: HTML5, CSS3, WCAG 2.1 AA aims, DPDP Act 2023 notices\nFonts: self-hosted, SIL Open Font License\n')
    os.makedirs(os.path.join(outdir, '.well-known'), exist_ok=True)
    exp = (datetime.date.today() + datetime.timedelta(days=365)).isoformat() + 'T00:00:00.000Z'
    open(os.path.join(outdir, '.well-known', 'security.txt'), 'w').write(f'Contact: mailto:{cfg["email"]}\nExpires: {exp}\nPreferred-Languages: en, hi\nCanonical: {cfg["base"].rstrip("/")}/.well-known/security.txt\n')
    return report
