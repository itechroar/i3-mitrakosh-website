import os, re, shutil, sys, json
SP = os.path.dirname(os.path.abspath(__file__))
CMS = os.path.join(SP, 'cms')
BR = {
 'admin-mitra': dict(name='Admin Mitra', legal='Admin Mitra Services Private Limited', mark='AM', pre='AM', domain='adminmitra.example', theme='indigo', db='adminmitra',
                      phone='+91 99999 00011', addr='Plot 14, Business Park, Sector 62, Noida, Uttar Pradesh 201301', email='hello@adminmitra.example', site='sites/out/admin-mitra', cta='Book a walkthrough', exist='Services', font='Bricolage', h1='Six desks, one monthly rhythm', h2='Things owners ask first'),
 'ngo-mitra': dict(name='NGO Mitra', legal='NGO Mitra Foundation Services', mark='NM', pre='NM', domain='ngomitra.example', theme='earth', db='ngomitra',
                      phone='+91 99999 00022', addr='12, Gandhi Marg, Lajpat Nagar, New Delhi 110024', email='hello@ngomitra.example', site='sites/out/ngo-mitra', cta='Get a demo', exist='Solutions', font='Fraunces', h1='Everything your NGO runs on', h2='Good things to ask'),
}
CK = {'admin-mitra': 'am', 'ngo-mitra': 'nm'}
TEXT = ('.js', '.html', '.css', '.md', '.json', '.yml', '.yaml', '.sql', '.txt', '.example', '.sh')
def clone(slug, outroot):
    b = BR[slug]; dst = os.path.join(outroot, slug + '-admin')
    if os.path.exists(dst): shutil.rmtree(dst)
    ign = shutil.ignore_patterns('node_modules', '.env', 'uploads', 'private', '*.log', 'site', 'details.txt', 'package-lock.json')
    shutil.copytree(CMS, dst, ignore=ign)
    for d in ('uploads', 'private'): os.makedirs(os.path.join(dst, d), exist_ok=True); open(os.path.join(dst, d, '.gitkeep'), 'w').close()
    shutil.copy(os.path.join(CMS, 'package-lock.json'), dst)
    site = os.path.join(dst, 'site'); shutil.copytree(os.path.join(SP, b['site']), site)
    for fn in os.listdir(os.path.join(SP, 'fontdl', 'fonts_out')): shutil.copy(os.path.join(SP, 'fontdl', 'fonts_out', fn), os.path.join(site, 'fonts', fn))  # panels load /fonts/fonts.css
    os.remove(os.path.join(site, 'robots.txt')) if os.path.exists(os.path.join(site, 'robots.txt')) else None
    open(os.path.join(dst, 'data', 'details.txt'), 'w').write(
        'Type your real value after each arrow, then restart. Leave blank to keep the sample. Use a single dash to remove the text.\nThe same value can appear in several places; it is replaced everywhere.\n\n' +
        f"{b['phone']} => \n{b['addr']} => \n{b['email']} => \n")
    reps = [("I3 Mitrakosh Infotech Private Limited", b['legal']), ("I3 Mitrakosh Infotech", b['name']), ("I3 Mitrakosh", b['name']),
            ("i3mitrakosh.example", b['domain']), ("I3V-", b['pre'] + 'V-'), ("I3-EMP-", b['pre'] + '-EMP-'), ("I3-APP-", b['pre'] + '-APP-'),
            ("I3-", b['pre'] + '-'), ("'I3/'", "'" + b['pre'] + "/'"), ("'I3'", "'" + b['mark'] + "'"), (">I3<", ">" + b['mark'] + "<"), ("i3-mitrakosh-site-cms", slug + "-site-cms"),
            ("i3site", b['db'] + 'site'), ("i3sid", CK[slug] + "sid"), ("i3emp", CK[slug] + "emp"), ("i3staff", CK[slug] + "staff"), ("POSTGRES_USER: i3", "POSTGRES_USER: " + b['pre'].lower()), ("-U i3 ", "-U " + b['pre'].lower() + " "), ("postgres://i3:", "postgres://" + b['pre'].lower() + ":")]
    for root, _, files in os.walk(dst):
        for f in files:
            if not f.endswith(TEXT) and f not in ('Dockerfile',): continue
            p = os.path.join(root, f)
            if os.path.relpath(p, dst).startswith('site' + os.sep): continue
            t = open(p, encoding='utf8').read(); o = t
            for a, c in reps: t = t.replace(a, c)
            if t != o: open(p, 'w', encoding='utf8').write(t)
    sm = os.path.join(dst, 'test', 'smoke.js'); t = open(sm).read()
    for a, c in [("'/logo.svg'", "'/favicon.svg'"), ("r.json.length >= 12", "r.json.length >= 6"), ("texts.length > 40", "texts.length > 20"), ("'Why teams choose us'", repr(b['h1'])),
                 ("'Common questions'", repr(b['h2'])), (">Common questions<", ">" + b['h2'] + "<"), ("after_heading: 'Services'", "after_heading: " + repr(b['h1'])), (">Services<", ">" + b['h1'] + "<"),
                 ("info@example.com", b['email']), ("'Request a quote'", repr(b['cta'])), ("r.text.includes('Sora')", "r.text.includes('" + b['font'] + "')"), ("title: 'Services' }, 'a'); ok('existing", "title: '" + b['exist'] + "' }, 'a'); ok('existing"), ("const want = [heads[1], heads[0], ...heads.slice(2)];", "const want = [heads[2], heads[1], heads[0], ...heads.slice(3)];"), ("pos(r.text, heads[1]) > -1 && pos(r.text, heads[1]) < pos(r.text, heads[0])", "pos(r.text, heads[2]) > -1 && pos(r.text, heads[2]) < pos(r.text, heads[1])"), ("i3-2001", b['pre'].lower() + "-2001"), (" && !r.text.includes(heroTitle));", ");"), ("+91 00000 00000", b['phone'])]:
        t = t.replace(a, c)
    t = t.replace("r.text.includes('services.html') && !r.text.includes('404.html')", "r.text.includes('about.html') && !r.text.includes('404.html')")
    t = t.replace("r.text.includes('fonts/fonts.css')", "r.text.includes('fonts.css')").replace("!r.text.includes('brand-colours') && r.text.includes('" + b['font'] + "')", "!r.text.includes('brand-colours') && r.text.includes('fonts.css')")
    open(sm, 'w').write(t)
    # default colour palette for the admin, portals and verify pages
    tj = os.path.join(dst, 'admin', 'theme.js'); t = open(tj).read()
    t = t.replace("localStorage.getItem(KEY) || ''", "localStorage.getItem(KEY) || '" + b['theme'] + "'"); open(tj, 'w').write(t)
    # brand fonts for the admin, portals and verify pages
    FONTS = {'Bricolage': ("Bricolage Grotesque", "Figtree", "Bricolage+Grotesque:wght@600;700&family=Figtree:wght@400;500;600;700"),
             'Fraunces': ("Fraunces", "Source Sans 3", "Fraunces:wght@600;700&family=Source+Sans+3:wght@400;500;600;700")}
    fh, fb, q = FONTS[b['font']]
    import re
    for d in ('admin', 'portal', 'staff', 'verify'):
        p = os.path.join(dst, d, 'index.html')
        if os.path.exists(p):
            t = open(p).read()
            open(p, 'w').write(t)
    pc = os.path.join(dst, 'admin', 'polish.css'); t = open(pc).read()
    t = t.replace("--f-head:Sora,Inter,system-ui,sans-serif;--f-body:Inter,system-ui,sans-serif;", "--f-head:'" + fh + "',system-ui,sans-serif;--f-body:'" + fb + "',system-ui,sans-serif;")
    open(pc, 'w').write(t)
    import glob
    for d in ('admin', 'portal', 'staff', 'verify'):
        for p in glob.glob(os.path.join(dst, d, '*.css')):
            t = open(p).read()
            t2 = t.replace('Sora,', "'" + fh + "',").replace('Plus Jakarta Sans', fb).replace('Inter,', "'" + fb + "',").replace('font:400 12px Inter;', "font:400 12px '" + fb + "';").replace(' Inter;', " '" + fb + "';")
            if t2 != t: open(p, 'w').write(t2)
    for f in ('README.md',):
        p = os.path.join(dst, f); t = open(p).read()
        t = f"# {b['name']} website and admin panel\n\nSample website for **{b['legal']}** with the full admin panel: editable pages, enquiries inbox, employee exit documents, employee portal, department portal with approvals, notifications and document verification. Everything below applies to this site. All names and figures are sample data.\n\n" + t.split('\n', 1)[1].lstrip('\n') if t.startswith('# ') else t
        open(p, 'w').write(t)
    return dst
if __name__ == '__main__':
    out = sys.argv[1]
    for s in BR: print(clone(s, out))
