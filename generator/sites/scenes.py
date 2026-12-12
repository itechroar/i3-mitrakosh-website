from art import person, ICONS

def _ic(name, x, y, s=1.0, color='#fff', sw=2):
    return f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</g>'

def _shadow(i):
    return (f'<filter id="s{i}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#1b2540" flood-opacity=".18"/></filter>')

def wrap(vb, inner, label, extra=''):
    return f'<svg class="art" viewBox="{vb}" role="img" aria-label="{label}" xmlns="http://www.w3.org/2000/svg"><defs>{extra}</defs>{inner}</svg>'

# ------------------------------------------------------------------ ADMIN MITRA
def admin_hero(P):
    pri, acc, soft, ink = P['pri'], P['acc'], P['soft'], P['ink']
    bars = ''.join(f'<rect x="{150+i*26}" y="{252-h}" width="16" height="{h}" rx="4" fill="{pri if i!=4 else acc}"/>' for i, h in enumerate([26, 40, 34, 52, 60, 46]))
    rows = ''
    for i, (nm, st, col) in enumerate([('Leave request', 'Approved', '#1F9D6B'), ('Vendor invoice', 'Needs you', acc)]):
        y = 280 + i * 22
        rows += (f'<circle cx="160" cy="{y+4}" r="6" fill="{soft}"/><rect x="174" y="{y-2}" width="{70+i*14}" height="7" rx="3.5" fill="#D5DAE8"/>'
                 f'<rect x="300" y="{y-5}" width="64" height="16" rx="8" fill="{col}" opacity=".16"/><text x="332" y="{y+7}" font-size="9.5" font-weight="700" fill="{col}" text-anchor="middle">{st}</text>')
    side = ''.join(f'<rect x="62" y="{108+i*30}" width="58" height="9" rx="4.5" fill="{"#fff" if i==0 else "#ffffff55"}"/>' for i in range(6))
    inner = f'''
<path d="M60 90c10-60 120-80 220-70s220 20 240 120-20 200-120 250S130 440 70 360 50 150 60 90z" fill="{soft}"/>
<circle cx="500" cy="60" r="34" fill="{acc}" opacity=".25"/><circle cx="52" cy="400" r="20" fill="{pri}" opacity=".18"/>
<g filter="url(#s1)"><rect x="40" y="60" width="400" height="300" rx="18" fill="#fff"/></g>
<rect x="40" y="60" width="400" height="34" rx="18" fill="#EEF1F8"/><rect x="40" y="80" width="400" height="14" fill="#EEF1F8"/>
<circle cx="60" cy="77" r="5" fill="#F26B5B"/><circle cx="76" cy="77" r="5" fill="#F4B63F"/><circle cx="92" cy="77" r="5" fill="#3DBE8B"/>
<path d="M40 94h96v248a18 18 0 0 1-18 18H58a18 18 0 0 1-18-18z" fill="{pri}"/>
<rect x="62" y="108" width="0" height="0"/>{side}
<text x="150" y="120" font-size="15" font-weight="800" fill="{ink}">Today at a glance</text>
<g>{''.join(f'<rect x="{150+i*94}" y="132" width="84" height="48" rx="10" fill="{c}" opacity=".13"/><rect x="{162+i*94}" y="144" width="30" height="7" rx="3.5" fill="{c}"/><text x="{162+i*94}" y="170" font-size="17" font-weight="800" fill="{ink}">{v}</text>' for i, (c, v) in enumerate([(pri, '128'), (acc, '14'), ('#1F9D6B', '96%')]))}</g>
<g>{bars}</g><text x="150" y="254" font-size="0"> </text>
{rows}
<g filter="url(#s1)"><rect x="290" y="324" width="196" height="64" rx="16" fill="#fff"/></g>
<circle cx="320" cy="356" r="17" fill="#1F9D6B" opacity=".15"/>{_ic('check', 308, 344, 1.0, '#1F9D6B')}
<text x="346" y="349" font-size="12" font-weight="800" fill="{ink}">Payroll processed</text><text x="346" y="367" font-size="11" fill="#6B7490">128 employees, on time</text>
<g filter="url(#s1)"><rect x="352" y="22" width="170" height="64" rx="16" fill="#fff"/></g>
<rect x="366" y="36" width="36" height="36" rx="10" fill="{acc}" opacity=".16"/>{_ic('calendar', 372, 42, 1.0, acc)}
<text x="412" y="52" font-size="12" font-weight="800" fill="{ink}">GST return</text><text x="412" y="69" font-size="11" fill="#6B7490">Filed 3 days early</text>
{person(522, 436, 0.85, '#B9774F', acc, '#241812', 'b')}
{person(36, 436, 0.78, '#D9A27A', pri, '#2B1B14', 'a')}
<ellipse cx="270" cy="428" rx="230" ry="8" fill="#1b2540" opacity=".06"/>'''
    return wrap('0 0 560 450', inner, 'A dashboard showing approvals, payroll and filings handled for a company', _shadow(1))

def admin_team(P):
    pri, acc, soft = P['pri'], P['acc'], P['soft']
    inner = f'''
<rect x="0" y="40" width="520" height="330" rx="28" fill="{soft}"/>
<circle cx="440" cy="90" r="46" fill="{acc}" opacity=".2"/><rect x="40" y="70" width="110" height="70" rx="14" fill="#fff" opacity=".9"/>
{_ic('chart', 62, 82, 1.9, pri)}<rect x="104" y="92" width="34" height="7" rx="3.5" fill="#D5DAE8"/><rect x="104" y="108" width="24" height="7" rx="3.5" fill="#D5DAE8"/>
<rect x="0" y="336" width="520" height="34" rx="0" fill="{pri}" opacity=".14"/>
{person(110, 340, 1.05, '#C98B62', pri, '#2B1B14', 'a')}{person(205, 345, 1.15, '#8A5A3B', acc, '#1C130E', 'c')}{person(300, 340, 1.08, '#E0B08A', '#2A3350', '#4A2E1B', 'b')}{person(395, 345, 1.0, '#B9774F', '#1F9D6B', '#241812', 'a')}
<rect x="330" y="86" width="132" height="58" rx="14" fill="#fff"/>{_ic('shield', 346, 98, 1.5, '#1F9D6B')}<text x="380" y="110" font-size="12" font-weight="800" fill="#26323F">ISO-style</text><text x="380" y="127" font-size="11" fill="#6B7490">audit trail</text>'''
    return wrap('0 0 520 390', inner, 'The Admin Mitra team at work')

def admin_panel(P):
    pri, acc, soft = P['pri'], P['acc'], P['soft']
    docs = ''.join(f'<g transform="translate({40+i*26} {60-i*12}) rotate({-6+i*5} 60 80)"><rect width="150" height="190" rx="12" fill="#fff" stroke="#0000001a"/><rect x="16" y="20" width="70" height="9" rx="4.5" fill="{pri if i==2 else "#C9CFE0"}"/>' + ''.join(f'<rect x="16" y="{46+j*18}" width="{118-(j%3)*22}" height="6" rx="3" fill="#E1E5F0"/>' for j in range(7)) + '</g>' for i in range(3))
    chk = ''.join(f'<rect x="250" y="{70+i*54}" width="230" height="42" rx="12" fill="#fff" stroke="#0000001a"/><circle cx="274" cy="{91+i*54}" r="11" fill="{"#1F9D6B" if i<3 else "#D5DAE8"}"/>{_ic("check", 266, 83+i*54, 0.67, "#fff", 2.6) if i<3 else ""}<rect x="296" y="{85+i*54}" width="{110-i*6}" height="8" rx="4" fill="#C9CFE0"/><text x="468" y="{96+i*54}" font-size="10" font-weight="700" fill="{"#1F9D6B" if i<3 else acc}" text-anchor="end">{"Done" if i<3 else "Next"}</text>' for i in range(4))
    inner = f'<rect width="520" height="330" rx="26" fill="{soft}"/>{docs}{chk}<circle cx="470" cy="30" r="14" fill="{acc}" opacity=".5"/>'
    return wrap('0 0 520 330', inner, 'Documents and a compliance checklist')

def admin_contact(P):
    pri, acc, soft = P['pri'], P['acc'], P['soft']
    inner = f'''<rect width="480" height="330" rx="26" fill="{soft}"/>
<g transform="translate(70 80)"><rect width="240" height="160" rx="16" fill="#fff" stroke="#0000001a"/><path d="M8 10l112 84L232 10" fill="none" stroke="{pri}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="112" width="70" height="8" rx="4" fill="#D5DAE8"/><rect x="24" y="128" width="46" height="8" rx="4" fill="#D5DAE8"/></g>
<g transform="translate(300 60)"><path d="M40 0a40 40 0 0 1 40 40c0 30-40 80-40 80S0 70 0 40A40 40 0 0 1 40 0z" fill="{acc}"/><circle cx="40" cy="40" r="14" fill="#fff"/></g>
<circle cx="64" cy="270" r="18" fill="{pri}" opacity=".2"/><circle cx="410" cy="260" r="26" fill="{acc}" opacity=".2"/>
{person(380, 318, 0.72, '#C98B62', pri, '#2B1B14', 'b')}'''
    return wrap('0 0 480 330', inner, 'Get in touch with Admin Mitra')

# ------------------------------------------------------------------ NGO MITRA
def ngo_hero(P):
    pri, acc, soft, ink, cl = P['pri'], P['acc'], P['soft'], P['ink'], P['clay']
    inner = f'''
<defs></defs>
<rect width="560" height="460" fill="#EAF5EE"/><circle cx="400" cy="120" r="64" fill="{acc}"/><circle cx="400" cy="120" r="92" fill="{acc}" opacity=".22"/>
<path d="M0 270c80-50 150-60 230-30s150 30 330-20v230H0z" fill="#9CCDB2"/>
<path d="M0 320c90-40 190-50 290-20s180 20 270-10v180H0z" fill="#5BA487"/>
<path d="M0 380c120-30 220-30 330-5s160 10 230-10v100H0z" fill="{pri}"/>
<g transform="translate(70 190)"><rect width="120" height="72" fill="#F6E3C2"/><path d="M-10 0L60 -46 130 0z" fill="{cl}"/><rect x="48" y="30" width="26" height="42" fill="{pri}"/><rect x="14" y="20" width="22" height="20" fill="#fff"/><rect x="88" y="20" width="22" height="20" fill="#fff"/><rect x="58" y="-24" width="4" height="26" fill="#fff" opacity="0"/></g>
<g transform="translate(470 250)"><rect x="-5" y="-6" width="10" height="70" rx="4" fill="#7A5A3A"/><circle cx="0" cy="-30" r="46" fill="#3E8C6C"/><circle cx="-26" cy="-8" r="26" fill="#4EA27F"/><circle cx="28" cy="-12" r="28" fill="#4EA27F"/></g>
{person(150, 408, 0.92, '#C98B62', acc, '#2B1B14', 'b')}{person(228, 414, 0.78, '#8A5A3B', '#fff', '#1C130E', 'a')}{person(298, 410, 1.0, '#E0B08A', cl, '#4A2E1B', 'c')}{person(372, 414, 0.62, '#B9774F', pri, '#241812', 'a')}
<g filter="url(#s2)"><rect x="318" y="196" width="212" height="74" rx="18" fill="#fff"/></g>
<circle cx="350" cy="233" r="19" fill="{cl}" opacity=".16"/>{_ic('heart', 338, 221, 1.0, cl)}
<text x="380" y="226" font-size="11.5" fill="#6B7A72">Raised this month</text><text x="380" y="251" font-size="20" font-weight="800" fill="{ink}">₹4,82,000</text>
<g filter="url(#s2)"><rect x="14" y="60" width="206" height="62" rx="18" fill="#fff"/></g>
<rect x="28" y="73" width="36" height="36" rx="11" fill="{pri}" opacity=".14"/>{_ic('receipt', 34, 79, 1.0, pri)}
<text x="76" y="88" font-size="12" font-weight="800" fill="{ink}">80G receipts sent</text><text x="76" y="106" font-size="11" fill="#6B7A72">214 donors, automatically</text>'''
    return wrap('0 0 560 460', inner, 'Volunteers and children in front of a community school, with donation and receipt cards', _shadow(2))

def ngo_team(P):
    pri, acc, soft, cl = P['pri'], P['acc'], P['soft'], P['clay']
    inner = f'''
<rect width="520" height="390" rx="30" fill="{soft}"/>
<circle cx="90" cy="90" r="44" fill="{acc}" opacity=".7"/><path d="M0 300c100-40 200-40 300-10s160 10 220-20v120H0z" fill="#9CCDB2"/><path d="M0 340c110-30 220-30 330-5s130 5 190-10v65H0z" fill="{pri}" opacity=".9"/>
{person(120, 350, 1.0, '#C98B62', pri, '#2B1B14', 'b')}{person(210, 356, 1.12, '#8A5A3B', acc, '#1C130E', 'a')}{person(300, 352, 0.7, '#E0B08A', cl, '#4A2E1B', 'c')}{person(380, 356, 1.05, '#B9774F', '#fff', '#241812', 'b')}
<g transform="translate(420 60)"><rect width="84" height="58" rx="14" fill="#fff"/>{_ic('heart', 12, 14, 1.2, cl)}<text x="46" y="28" font-size="13" font-weight="800" fill="#26323F">42</text><text x="46" y="44" font-size="9.5" fill="#6B7A72">villages</text></g>'''
    return wrap('0 0 520 390', inner, 'The NGO Mitra team with community partners')

def ngo_panel(P):
    pri, acc, soft, cl = P['pri'], P['acc'], P['soft'], P['clay']
    def node(x, y, ic, t, col):
        return f'<g transform="translate({x} {y})"><circle r="46" fill="#fff" stroke="#0000001a"/><circle r="34" fill="{col}" opacity=".14"/>{_ic(ic, -14, -14, 1.17, col)}<text y="68" font-size="12.5" font-weight="800" fill="#26323F" text-anchor="middle">{t}</text></g>'
    inner = f'''<rect width="520" height="330" rx="28" fill="{soft}"/>
<path d="M120 150C170 90 210 90 260 150M260 150c50 60 90 60 140 0" fill="none" stroke="{acc}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>
<path d="M170 150h180" stroke="{pri}" stroke-width="3" opacity="0"/>
{node(90, 150, 'users', 'Donors', cl)}{node(260, 150, 'receipt', 'Receipts, 80G', pri)}{node(430, 150, 'sprout', 'Programmes', '#2F8F5B')}
<rect x="60" y="256" width="400" height="38" rx="19" fill="#fff"/><rect x="60" y="256" width="276" height="38" rx="19" fill="{acc}"/><text x="198" y="280" font-size="12.5" font-weight="800" fill="#2B2208" text-anchor="middle">69% of the year's goal reached</text>'''
    return wrap('0 0 520 330', inner, 'From donors to receipts to programmes')

def ngo_contact(P):
    pri, acc, soft, cl = P['pri'], P['acc'], P['soft'], P['clay']
    inner = f'''<rect width="480" height="330" rx="28" fill="{soft}"/>
<circle cx="380" cy="90" r="46" fill="{acc}" opacity=".7"/><path d="M0 250c100-40 190-40 290-10s140 10 190-10v100H0z" fill="#9CCDB2"/>
<g transform="translate(60 70)"><rect width="220" height="140" rx="16" fill="#fff" stroke="#0000001a"/><path d="M8 10l102 74L212 10" fill="none" stroke="{pri}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>{_ic('heart', 92, 86, 1.6, cl)}</g>
{person(350, 318, 0.8, '#C98B62', pri, '#2B1B14', 'b')}{person(420, 322, 0.6, '#8A5A3B', cl, '#1C130E', 'a')}'''
    return wrap('0 0 480 330', inner, 'Say hello to NGO Mitra')

def pattern_dots(color, op=.12):
    return f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22'%3E%3Ccircle cx='2' cy='2' r='1.6' fill='{color.replace('#','%23')}' fill-opacity='{op}'/%3E%3C/svg%3E\")"
