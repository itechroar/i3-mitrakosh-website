"""I3 compliance pass: self-hosted fonts, consent + validation scripts, four legal pages, footer links, gated map."""
import glob, re, shutil, os, sys
sys.path.insert(0, 'sites/vendor')
import legal as LEGAL

COMPANY = 'I3 Mitrakosh Infotech Private Limited'
CFG = dict(kind='software', company=COMPANY, email='info@example.com', phone='+91 00000 00000', address='123 Sample Street, Sample City 000000, India',
           officer='Sample Person', officer_title='Grievance Officer and Data Protection contact', officer_email='grievance@example.com', city='Sample City',
           host='Sample Hosting Provider', mailer='Sample Email Provider', host_region='India', ret_enq=12, ret_job=6, effective='13 December 2026',
           version='2026-12', refund_page='refund-cancellation.html', privacy_page='privacy.html', cookies_page='cookie-policy.html', ck='i3', theme_key='i3-theme')

# fonts + compliance assets
shutil.rmtree('web/fonts', ignore_errors=True); shutil.copytree('fontdl/fonts_out', 'web/fonts')
for f in ('compliance.js', 'compliance.css', 'validate.js'): shutil.copy('sites/vendor/' + f, 'web/' + f)
LEGAL_CSS = '.lg-ver{display:block;margin-top:10px;font-size:14px;opacity:.85}.lbody table.lt{width:100%;border-collapse:collapse;font-size:15px}.lbody .lt-wrap{overflow-x:auto;margin:6px 0 14px}.lbody .lt th,.lbody .lt td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid #d9e1e8}.lbody .lt th{background:var(--c-bg,#f3f6f8);font-weight:600}.lbody p{margin:0 0 12px;max-width:760px;line-height:1.65}.lbody ul{margin:0 0 12px;padding-left:20px;max-width:760px;line-height:1.65}.lbody li{margin:4px 0}'
open('web/compliance.css', 'a').write(LEGAL_CSS)

H2 = "font-family:'Sora','Inter',sans-serif;font-weight:700;letter-spacing:-0.02em;font-size:32px;line-height:1.2"
SEC = '<section id="{id}" style="background:{bg}"><div data-reveal="" style="max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px;padding-top:64px;padding-bottom:64px;display:flex;flex-wrap:wrap;gap:24px 64px"><div class="sh" style="flex:1 1 260px"><h2 style="' + H2 + '">{h}</h2></div><div class="lbody" style="flex:3 1 460px;min-width:0">{body}</div></div></section>\n'

def main_html(key, crumb):
    title, lead, secs = LEGAL.build(CFG)[key]
    out = ('<main><section style="background:var(--c-pri,#1f5a8a);color:#ffffff"><div style="max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px;padding-top:64px;padding-bottom:64px">'
           '<nav class="crumb" aria-label="Breadcrumb" style="font-size:14px;margin-bottom:16px;color:#dbe6ee"><a href="index.html" style="color:inherit">Home</a> <span aria-hidden="true">/</span> ' + crumb + '</nav>'
           '<h1 style="font-family:\'Sora\',\'Inter\',sans-serif;font-weight:700;letter-spacing:-0.02em;font-size:clamp(34px,5vw,48px);line-height:1.15;max-width:760px">' + title + '</h1>'
           '<p style="margin-top:16px;max-width:680px;color:#dbe6ee;font-size:18px">' + lead + ' <span class="lg-ver">Version 2026-12. Draft for legal review before publishing.</span></p></div></section>\n')
    for i, (h, body) in enumerate(secs):
        sid = re.sub(r'[^a-z0-9]+', '-', h.lower()).strip('-')
        out += SEC.format(id=sid, bg='#ffffff' if i % 2 == 0 else 'var(--c-bg,#f3f6f8)', h=h, body=body)
    return out + '</main>'

# new legal pages cloned from the existing privacy page shell
shell = open('web/privacy.html', encoding='utf-8').read()
def make(name, key, crumb, desc):
    t = shell
    t = re.sub(r'<main>.*?</main>', lambda m: main_html(key, crumb), t, flags=re.S)
    t = re.sub(r'<title>.*?</title>', f'<title>{crumb} | {COMPANY}</title>', t, count=1)
    t = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', t, count=1)
    open('web/' + name, 'w', encoding='utf-8').write(t)
make('privacy.html', 'privacy', 'Privacy policy', 'How I3 Mitrakosh Infotech Private Limited collects, uses and protects personal data under the DPDP Act 2023.')
shell = open('web/privacy.html', encoding='utf-8').read()
make('terms.html', 'terms', 'Terms and conditions', 'Terms and conditions for using the I3 Mitrakosh Infotech Private Limited website and services.')
make('refund-cancellation.html', 'refund', 'Refund and cancellation', 'Refund and cancellation policy for I3 Mitrakosh Infotech Private Limited services.')
make('cookie-policy.html', 'cookies', 'Cookie policy', 'The cookies and browser storage used on the I3 Mitrakosh Infotech Private Limited website.')

FOOT_OLD = '<a href="privacy.html" style="color:#dbe6ee;padding:7px 0">Privacy policy</a><a href="terms.html" style="color:#dbe6ee;padding:7px 0">Terms of use</a>'
L = lambda h, t: f'<a href="{h}" style="color:#dbe6ee;padding:7px 0">{t}</a>'
FOOT_NEW = L('privacy.html', 'Privacy policy') + L('terms.html', 'Terms and conditions') + L('refund-cancellation.html', 'Refund and cancellation') + L('cookie-policy.html', 'Cookie policy') + L('privacy.html#grievance-officer', 'Grievance officer') + L('sitemap.html', 'Sitemap') + '<a href="#" data-cookie-settings style="color:#dbe6ee;padding:7px 0">Cookie settings</a>'
FONT_RE = re.compile(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^>]*>')
EMBED = '<div data-embed-src="https://maps.google.com/maps?q=123+Sample+Street,+India&amp;output=embed" data-embed-title="Office location map" data-embed-label="Google Maps" style="width:100%;max-width:720px;min-height:360px"></div>'
SCRIPTS = '<script src="validate.js"></script><script src="compliance.js" data-company="' + COMPANY + '" data-email="info@example.com" data-privacy="privacy.html" data-cookies="cookie-policy.html" data-categories="embeds"></script>'
for f in glob.glob('web/*.html'):
    t = open(f, encoding='utf-8').read()
    t = FONT_RE.sub('<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="compliance.css">', t)
    if 'compliance.css' not in t: t = t.replace('</head>', '<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="compliance.css"></head>', 1)
    t = t.replace(FOOT_OLD, FOOT_NEW)
    t = t.replace('<p>Preview with sample contact, team and company data</p>', '<p>Design and development by <a href="https://developer.example" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Sample Developer</a></p>')
    t = re.sub(r'<iframe title="Office location map"[^>]*></iframe>', EMBED, t)
    if 'compliance.js' not in t: t = t.replace('</body>', SCRIPTS + '</body>', 1)
    open(f, 'w', encoding='utf-8').write(t)
print('compliance applied')
