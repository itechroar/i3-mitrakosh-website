"""SEO pass for the I3 site: sitemap.xml, sitemap page, robots, canonical, Open Graph, JSON-LD, share image."""
import re, sys
sys.path.insert(0, 'sites/vendor')
import seo
d = open('web/details.txt', encoding='utf-8').read()
if 'Sample Developer' not in d:
    open('web/details.txt', 'a', encoding='utf-8').write('Sample Developer => \nhttps://developer.example => \nhttps://www.i3mitrakosh.example => \n')
f = open('web/fill_details.py', encoding='utf-8').read()
if 'glob.glob(\'*.xml\')' not in f:
    f = f.replace("for f in glob.glob('*.html'):", "for f in glob.glob('*.html') + glob.glob('*.xml') + glob.glob('*.txt') + glob.glob('.well-known/*'):\n    if f == 'details.txt': continue")
    open('web/fill_details.py', 'w', encoding='utf-8').write(f)
shell = open('web/privacy.html', encoding='utf-8').read()
H2 = "font-family:'Sora','Inter',sans-serif;font-weight:700;letter-spacing:-0.02em;font-size:32px;line-height:1.2"
def sitemap_html(groups):
    hero = shell[shell.index('<main>'):shell.index('</section>', shell.index('<main>')) + 10]
    hero = re.sub(r'<h1[^>]*>.*?</h1>', lambda m: re.sub(r'>.*<', '>Sitemap<', m.group(0)), hero, flags=re.S)
    hero = re.sub(r'(<p style="margin-top:16px[^>]*>).*?</p>', r'\1Every page on this website, in one list.</p>', hero, flags=re.S)
    hero = re.sub(r'(</a> <span aria-hidden="true">/</span> ).*?(</nav>)', r'\1Sitemap\2', hero, flags=re.S)
    secs = ''
    for i, (h, items) in enumerate(groups):
        secs += ('<section id="' + re.sub(r'[^a-z0-9]+', '-', h.lower()).strip('-') + '" style="background:' + ('#ffffff' if i % 2 == 0 else 'var(--c-bg,#f3f6f8)') + '"><div data-reveal="" style="max-width:1120px;margin:0 auto;padding:64px 24px;display:flex;flex-wrap:wrap;gap:24px 64px"><div class="sh" style="flex:1 1 260px"><h2 style="' + H2 + '">' + h + '</h2></div><div class="lbody" style="flex:3 1 460px;min-width:0"><ul>' + ''.join('<li><a href="%s">%s</a></li>' % (n, t) for t, n in items) + '</ul></div></div></section>\n')
    t = re.sub(r'<main>.*?</main>', lambda m: hero.replace('<main>', '<main>', 1) + secs + '</main>', shell, flags=re.S) if hero.startswith('<main>') else shell
    t = re.sub(r'<title>.*?</title>', '<title>Sitemap and page index | I3 Mitrakosh Infotech Private Limited</title>', t, count=1)
    return re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Every page on the I3 Mitrakosh Infotech website in one list, grouped by topic, so you can find what you need quickly.">', t, count=1)
rep = seo.apply('web', dict(base='https://www.i3mitrakosh.example', name='I3 Mitrakosh Infotech', legal='I3 Mitrakosh Infotech Private Limited', email='info@example.com', phone='+91 00000 00000',
    address='123 Sample Street, Sample City 000000, India', developer='Sample Developer', dev_url='https://developer.example', pri='#1f5a8a', acc='#a06d00',
    font_head="'Sora',sans-serif", font_body="'Inter',sans-serif", font_weight=700, og_line='Custom software, web and mobile apps, ERP and CRM for growing organisations.',
    preload=['inter-latin-wght-normal.woff2', 'sora-latin-wght-normal.woff2'], logo_file='logo.svg'), sitemap_html)
for n, r in rep:
    if r: print('SEO', n, '; '.join(r))
