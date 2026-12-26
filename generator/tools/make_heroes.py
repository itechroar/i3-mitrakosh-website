"""Original header illustrations for the inner pages of the I3 site. Writes images/hero-*.svg and adds them to each page header."""
import os, re
SITE = '/home/claude/work/cms/site'
W, H = 520, 300
O, T, WH = '#e07a2f', '#35c2a0', '#ffffff'

def svg(inner, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">'
            '<defs><filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#06182e" flood-opacity=".35"/></filter></defs>'
            f'<circle cx="430" cy="70" r="90" fill="#fff" opacity=".06"/><circle cx="90" cy="250" r="60" fill="#fff" opacity=".05"/>{inner}</svg>')

def card(x, y, w, h, body='', r=14, fill=WH, op=1):
    return f'<g filter="url(#s)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" opacity="{op}"/></g>{body}'
def bar(x, y, w, c='#d5dde6', h=7):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{c}"/>'
def dots(x, y):
    return ''.join(f'<circle cx="{x+i*14}" cy="{y}" r="4" fill="{c}"/>' for i, c in enumerate(['#f26b5b', '#f4b63f', '#3dbe8b']))
def pill(x, y, w, t, c):
    return f'<rect x="{x}" y="{y}" width="{w}" height="18" rx="9" fill="{c}" opacity=".18"/><text x="{x+w/2}" y="{y+13}" font-size="10" font-weight="700" text-anchor="middle" fill="{c}" font-family="Inter,sans-serif">{t}</text>'
def label(x, y, t, s=12, c='#26323f', w=700, anchor='start'):
    return f'<text x="{x}" y="{y}" font-size="{s}" font-weight="{w}" fill="{c}" text-anchor="{anchor}" font-family="Inter,sans-serif">{t}</text>'
def ico(x, y, d, c, s=1.2, sw=2):
    return f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"><path d="{d}"/></g>'
P = dict(code='M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14', gear='M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
         mail='M3 6h18v12H3zM3 7l9 6 9-6', phone='M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z', pin='M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
         star='M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', check='M5 12.5l4.5 4.5L19 7', bulb='M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z',
         users='M16 19v-1.5a3.5 3.5 0 00-3.5-3.5h-5A3.5 3.5 0 004 17.5V19M10 11a3 3 0 100-6 3 3 0 000 6zM20 19v-1.5a3.5 3.5 0 00-2.5-3.3M15.5 5.2a3 3 0 010 5.6',
         school='M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5', shop='M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9M10 20v-5h4v5',
         brief='M3 8h18v12H3zM9 8V5h6v3M3 13h18', bank='M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18', chat='M4 5h16v11H9l-5 4z', help='M12 17v.01M9.5 9.5a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5', layers='M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5')

def services():
    b = card(90, 50, 300, 190, dots(110, 70) + bar(110, 92, 110) + bar(110, 108, 160, '#e4eaf0') + bar(110, 124, 130, '#e4eaf0') + bar(110, 140, 170, '#e4eaf0') + ico(120, 165, P['code'], '#1f5a8a', 1.6) + label(160, 187, 'Custom software', 13) + bar(160, 197, 100, '#e4eaf0'))
    b += card(330, 130, 130, 120, ico(350, 146, 'M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM11 18h2', O, 1.5) + bar(350, 192, 80, '#e4eaf0') + bar(350, 206, 56, '#e4eaf0') + pill(350, 220, 54, 'Live', T))
    b += card(60, 196, 150, 64, ico(76, 210, P['gear'], T, 1.3) + label(112, 232, 'Support', 12) + label(112, 247, 'after launch', 10, '#6b7a89', 500))
    return svg(b, 'Software, mobile and support illustration')

def products():
    tiles = [('ERP', P['layers'], '#1f5a8a'), ('Billing', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', O), ('CRM', P['users'], T), ('HR', P['brief'], '#7a5bd0')]
    b = ''
    for i, (n, d, c) in enumerate(tiles):
        x, y = 90 + (i % 2) * 170, 46 + (i // 2) * 120
        b += card(x, y, 150, 104, f'<rect x="{x+16}" y="{y+16}" width="40" height="40" rx="11" fill="{c}" opacity=".15"/>' + ico(x + 24, y + 24, d, c, 1.0) + label(x + 16, y + 78, n, 14) + bar(x + 16, y + 88, 70, '#e4eaf0', 6))
    b += f'<circle cx="440" cy="64" r="26" fill="{O}"/>' + ico(428, 52, P['check'], WH, 1.0, 2.6)
    return svg(b, 'Ready-to-run business products')

def industries():
    items = [(P['school'], 'Education', 100, 70, '#1f5a8a'), (P['shop'], 'Retail', 260, 40, O), (P['brief'], 'Services', 190, 160, T), (P['bank'], 'Public sector', 362, 168, '#7a5bd0')]
    b = '<path d="M150 100 L300 80 M300 80 L250 190 M250 190 L400 180 M150 100 L250 190" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-dasharray="4 6" fill="none"/>'
    for ic, n, x, y, c in items:
        b += card(x, y, 150, 82, f'<circle cx="{x+34}" cy="{y+41}" r="22" fill="{c}" opacity=".16"/>' + ico(x + 22, y + 29, ic, c, 1.0) + label(x + 66, y + 46, n, 12))
    return svg(b, 'Sectors we build software for')

def cases():
    bars = ''.join(f'<rect x="{130+i*44}" y="{210-h}" width="28" height="{h}" rx="6" fill="{O if i==4 else "#1f5a8a"}" opacity="{1 if i==4 else .85}"/>' for i, h in enumerate([40, 62, 54, 90, 126]))
    b = card(100, 44, 290, 210, label(124, 78, 'Month-end reporting', 13) + label(124, 96, 'Before and after the new system', 10, '#6b7a89', 500) + bars + '<line x1="118" y1="212" x2="370" y2="212" stroke="#d5dde6"/>')
    b += card(340, 150, 130, 84, f'<circle cx="372" cy="192" r="20" fill="{T}" opacity=".18"/>' + ico(360, 180, P['check'], T, 1.0, 2.6) + label(400, 188, '3 days', 14) + label(400, 206, 'down to 1 hr', 10, '#6b7a89', 500))
    return svg(b, 'Results chart')

def insights():
    b = card(90, 60, 170, 190, bar(108, 80, 90, O, 9) + bar(108, 104, 130) + bar(108, 120, 116, '#e4eaf0') + bar(108, 136, 138, '#e4eaf0') + bar(108, 152, 100, '#e4eaf0') + f'<rect x="108" y="176" width="134" height="56" rx="10" fill="#1f5a8a" opacity=".1"/>' + ico(120, 188, 'M4 18l5-6 4 3 6-8', '#1f5a8a', 1.2))
    b += card(280, 100, 170, 150, bar(298, 120, 70, T, 9) + bar(298, 144, 130) + bar(298, 160, 110, '#e4eaf0') + bar(298, 176, 126, '#e4eaf0') + bar(298, 192, 90, '#e4eaf0') + bar(298, 208, 112, '#e4eaf0'))
    b += f'<circle cx="400" cy="70" r="34" fill="{O}"/>' + ico(386, 56, P['bulb'], WH, 1.2, 2)
    return svg(b, 'Articles and ideas')

def support():
    b = card(80, 50, 230, 120, f'<circle cx="112" cy="88" r="16" fill="#1f5a8a" opacity=".15"/>' + ico(102, 78, P['users'], '#1f5a8a', .8) + label(140, 84, 'Ticket #1042', 13) + label(140, 100, 'Report export is slow', 11, '#6b7a89', 500) + pill(100, 124, 60, 'Open', O) + pill(170, 124, 80, 'Assigned', T))
    b += card(230, 150, 220, 100, ico(250, 168, P['chat'], '#1f5a8a', 1.3) + label(290, 184, 'We are on it', 13) + bar(250, 204, 150, '#e4eaf0') + bar(250, 220, 110, '#e4eaf0'))
    b += f'<circle cx="440" cy="64" r="30" fill="{T}"/>' + ico(428, 52, P['check'], WH, 1.0, 2.8)
    return svg(b, 'Support ticket and reply')

def clients():
    def q(x, y, n):
        stars = ''.join(ico(x + 18 + i * 20, y + 18, P['star'], O, .75, 1.6).replace('fill="none"', f'fill="{O}"') for i in range(5))
        return card(x, y, 190, 100, stars + bar(x + 18, y + 54, 150, '#e4eaf0') + bar(x + 18, y + 68, 110, '#e4eaf0') + f'<circle cx="{x+26}" cy="{y+88}" r="0"/>')
    b = q(80, 50, 1) + q(250, 110, 2) + q(110, 170, 3)
    b += f'<circle cx="420" cy="64" r="28" fill="{O}"/>' + label(420, 80, '&#8220;', 40, WH, 800, 'middle')
    return svg(b, 'Client reviews')

def careers():
    av = lambda x, y, c: f'<circle cx="{x}" cy="{y}" r="20" fill="{c}"/><circle cx="{x}" cy="{y-5}" r="7" fill="#fff" opacity=".9"/><path d="M{x-12} {y+14}a12 10 0 0124 0z" fill="#fff" opacity=".9"/>'
    b = card(90, 70, 190, 150, dots(108, 88) + label(108, 118, 'const team = [', 12, '#1f5a8a', 700) + label(124, 138, 'build(), ship(),', 12, '#6b7a89', 500) + label(124, 158, 'support()', 12, '#6b7a89', 500) + label(108, 178, '];', 12, '#1f5a8a', 700) + bar(108, 194, 80, T, 8))
    b += av(340, 90, '#1f5a8a') + av(400, 140, O) + av(340, 190, T) + av(430, 210, '#7a5bd0')
    return svg(b, 'Team and code')

def contact():
    b = card(90, 70, 200, 130, ico(112, 92, P['mail'], '#1f5a8a', 1.6) + label(160, 108, 'Write to us', 14) + bar(112, 132, 150, '#e4eaf0') + bar(112, 148, 120, '#e4eaf0') + pill(112, 168, 70, 'Reply in 1 day', T).replace('width="70"', 'width="96"'))
    b += card(270, 150, 150, 90, ico(292, 168, P['phone'], O, 1.3) + label(330, 186, 'Call us', 13) + label(330, 204, 'Mon to Fri', 10, '#6b7a89', 500))
    b += f'<circle cx="420" cy="80" r="30" fill="{O}"/>' + ico(408, 68, P['pin'], WH, 1.0, 2.2)
    return svg(b, 'Mail, phone and location')

HEROES = {'services': services, 'products': products, 'industries': industries, 'case-studies': cases, 'insights': insights, 'support': support, 'clients': clients, 'careers': careers, 'contact': contact}

for name, fn in HEROES.items():
    open(f'{SITE}/images/hero-{name}.svg', 'w').write(fn())
    p = f'{SITE}/{name}.html'; s = open(p).read()
    if 'pg-art' in s: continue
    m = re.search(r'<main><section style="', s)
    assert m, name
    s = s.replace('<main><section style="', '<main><section class="pg-hero" style="position:relative;overflow:hidden;', 1)
    # put the picture right after the opening of the inner container
    s = s.replace('padding-bottom:64px">', f'padding-bottom:64px"><img class="pg-art" src="images/hero-{name}.svg" alt="" width="520" height="300" loading="eager" decoding="async">', 1) if False else s
    s = re.sub(r'(<main><section class="pg-hero"[^>]*>)', rf'\1<img class="pg-art" src="images/hero-{name}.svg" alt="" width="520" height="300" decoding="async">', s, 1)
    open(p, 'w').write(s)
css=open(f'{SITE}/enhance.css').read()
if 'pg-art' not in css: open(f'{SITE}/enhance.css', 'a').write('\n/* Header illustrations on inner pages */\n.pg-hero .pg-art{position:absolute;right:max(24px,calc((100% - 1120px)/2 + 12px));top:50%;transform:translateY(-50%);width:min(440px,40vw);height:auto;pointer-events:none}\n@media(max-width:900px){.pg-hero .pg-art{display:none}}\n.pg-hero>div{position:relative}\n')
print('ok')
