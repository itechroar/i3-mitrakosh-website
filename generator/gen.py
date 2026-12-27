import os, shutil, html, re
from art import icon, person
import scenes as S

HERE = os.path.dirname(os.path.abspath(__file__))
BASE_CSS = open(os.path.join(HERE, 'base.css')).read()

JS = """(function(){
var b=document.querySelector('.burger'),n=document.querySelector('nav.main');
var tp=document.querySelector('.top');function sc(){if(tp)tp.classList.toggle('scrolled',window.scrollY>8)}sc();window.addEventListener('scroll',sc,{passive:true});
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
var f=document.getElementById('cf');
if(f){
 var api=document.querySelector('meta[name="i3-api"]'),cm=document.querySelector('meta[name="i3-captcha"]'),tok='',cw=document.getElementById('capw'),cq=document.getElementById('capq'),ci=document.getElementById('capi'),ok=document.querySelector('.ok-msg'),er=document.querySelector('.err-msg');
 function loadCap(){if(!cm||!cw)return;fetch(cm.content).then(function(r){return r.json()}).then(function(c){tok=c.token;cq.textContent=c.q;cw.hidden=false;ci.value=''}).catch(function(){})}
 loadCap();
 f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),to=f.dataset.to;
  if(er)er.style.display='none';
  if(api){
   var body={kind:'contact',subject:d.get('topic')||'Enquiry',fields:{name:d.get('name'),phone:d.get('phone'),email:d.get('email'),topic:d.get('topic'),message:d.get('message'),Consent:d.get('consent')||''}};
   if(cm)body.captcha={token:tok,answer:ci.value.trim()};
   fetch(api.content,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){
    if(x.ok){f.reset();if(ok){ok.textContent='Thank you. We have received your message and will reply soon.';ok.style.display='block'}loadCap()}
    else{if(er){er.textContent=(x.j&&x.j.error)||'Please check the form and try again.';er.style.display='block'}loadCap()}
   }).catch(function(){if(er){er.textContent='Could not send right now. Please email us instead.';er.style.display='block'}});
   return;}
  var body2='Name: '+d.get('name')+'\\nPhone: '+d.get('phone')+'\\nEmail: '+d.get('email')+'\\n\\n'+d.get('message');
  if(ok)ok.style.display='block';
  window.location.href='mailto:'+to+'?subject='+encodeURIComponent(d.get('topic')||'Enquiry')+'&body='+encodeURIComponent(body2);});
}
if(window.innerWidth<761){document.querySelectorAll('[data-aos=fade-left],[data-aos=fade-right]').forEach(function(e){e.setAttribute('data-aos','fade-up')})}
if(window.AOS){try{AOS.init({duration:750,easing:'ease-out-cubic',once:true,offset:70,disable:window.matchMedia('(prefers-reduced-motion: reduce)').matches})}catch(e){}}
var spb=document.querySelector('.sp'),tt=document.querySelector('.totop');
function prog(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;if(spb)spb.style.transform='scaleX('+(m>0?Math.min(1,window.scrollY/m):0)+')';if(tt)tt.classList.toggle('show',window.scrollY>700)}
prog();window.addEventListener('scroll',prog,{passive:true});
var els=document.querySelectorAll('[data-count]');
if(els.length&&'IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var el=e.target,t=el.textContent,m=t.match(/^([^\\d]*)([\\d,]*\\.?\\d+)(.*)$/);if(!m)return;var num=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,com=m[2].indexOf(',')>-1,t0=null;
  function f(n){return com?n.toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec}):n.toFixed(dec)}
  function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1500),v=num*(1-Math.pow(1-p,3));el.textContent=m[1]+f(v)+m[3];if(p<1)requestAnimationFrame(step);else el.textContent=t}
  requestAnimationFrame(step)})},{threshold:.6});
 els.forEach(function(el){io.observe(el)});
}
})();"""

def avatar(skin, shirt, hair, kind, bg):
    return f'<svg viewBox="-51 -176 102 102" role="img" aria-hidden="true"><rect x="-51" y="-176" width="102" height="102" fill="{bg}"/>' + person(0, -34, 1.0, skin, shirt, hair, kind).replace('<ellipse cx="0" cy="2" rx="30" ry="5" fill="#000" opacity=".12"/>', '') + '</svg>'

def dl(i, n=3, step=100):
    return f' data-aos="fade-up" data-aos-delay="{(i % n) * step}"'

def cards(items, cols='g3'):
    out = []
    for i, (ic, t, d) in enumerate(items):
        out.append(f'<div class="card"{dl(i)}><div class="ico">{icon(ic)}</div><h3>{t}</h3><p>{d}</p></div>')
    return f'<div class="grid {cols}">' + ''.join(out) + '</div>'

def link_cards(items):
    out = []
    for i, (ic, t, d, href) in enumerate(items):
        out.append(f'<a class="card"{dl(i)} href="{href}"><div class="ico">{icon(ic)}</div><h3>{t}</h3><p>{d}</p><span class="more">Learn more {icon("arrow")}</span></a>')
    return '<div class="grid g3">' + ''.join(out) + '</div>'

def head(eyebrow, title, lead='', c=False):
    return f'<div class="head{" c" if c else ""}" data-aos="fade-up"><div class="eyebrow">{eyebrow}</div><h2>{title}</h2>' + (f'<p>{lead}</p>' if lead else '') + '</div>'

STAT_ICONS = [('business', 'building'), ('ngo', 'heart'), ('payslip', 'file'), ('receipt', 'receipt'), ('donation', 'wallet'), ('filing', 'check'), ('rating', 'star'), ('state', 'globe')]
def stat_icon(label, i):
    l = label.lower()
    for k, v in STAT_ICONS:
        if k in l:
            return v
    return ['users', 'chart', 'clock', 'star'][i % 4]

def stats(items):
    return '<div class="stats">' + ''.join(f'<div class="stat" data-aos="fade-up" data-aos-delay="{i * 100}"><i class="si">{icon(stat_icon(b, i))}</i><b data-count>{a}</b><span>{b}</span></div>' for i, (a, b) in enumerate(items)) + '</div>'

def steps(items):
    ics = ['target', 'bolt', 'award', 'rocket']
    return '<div class="steps">' + ''.join(f'<div class="step" data-aos="fade-up" data-aos-delay="{i * 150}"><i class="stic">{icon(ics[i % 4])}</i><h3>{t}</h3><p>{d}</p></div>' for i, (t, d) in enumerate(items)) + '</div>'

def quotes(items, av):
    out = []
    for i, (q, n, r) in enumerate(items):
        out.append(f'<figure class="quote"{dl(i)}><div class="stars" aria-label="5 out of 5">★★★★★</div><p>“{q}”</p><figcaption class="who">{av[i % len(av)]}<div><b>{n}</b><span>{r}</span></div></figcaption></figure>')
    return '<div class="grid g3">' + ''.join(out) + '</div>'

def faq(items):
    return '<div class="faq">' + ''.join(f'<details data-aos="fade-up" data-aos-delay="{i * 60}"><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(items)) + '</div>'

def checks(items):
    return '<ul class="list">' + ''.join(f'<li data-aos="fade-left" data-aos-delay="{i * 90}">{icon("check")}<div><b>{t}</b><span>{d}</span></div></li>' for i, (t, d) in enumerate(items)) + '</ul>'

def band(S_, title, text, label, href='contact.html'):
    return f'<section><div class="wrap"><div class="band" data-aos="zoom-in"><div><h2>{title}</h2><p>{text}</p></div><a class="btn acc" href="{href}">{label} {icon("arrow")}</a></div></div></section>'

def contact_body(S_, art, topics):
    opts = ''.join(f'<option>{t}</option>' for t in topics)
    return f'''<section><div class="wrap contact-grid">
<form class="form" id="cf" data-to="{S_['email']}">
<h2 style="font-size:1.6rem">{S_['form_title']}</h2>
<div class="row"><label>Your name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" type="tel" autocomplete="tel"></label></div>
<div class="row"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Topic<select name="topic">{opts}</select></label></div>
<label>How can we help?<textarea name="message" required></textarea></label>
<button class="btn" type="submit">Send message {icon("arrow")}</button>
<label id="capw" hidden>Quick check: <span id="capq"></span><input id="capi" inputmode="numeric" maxlength="3" autocomplete="off"></label>
<div class="ok-msg" role="status">Thank you. Your email app should open with the message ready to send.</div><div class="err-msg" role="alert"></div>
</form>
<div class="info">
<div class="art-box">{art}</div>
<div class="card">{icon("pin", 28)}<div><h3>Visit</h3><p>{S_['address']}</p></div></div>
<div class="card">{icon("phone", 28)}<div><h3>Call</h3><p>{S_['phone']}<br>Mon to Sat, 9:30 am to 6:30 pm</p></div></div>
<div class="card">{icon("mail", 28)}<div><h3>Write</h3><p>{S_['email']}</p></div></div>
</div></div></section>'''

def logo(S_):
    return S_['logo']

def animate(b):
    for pat in (r'(<div class="plan[^"]*")(>)', r'(<form class="form")( )', r'(<div class="tblwrap")(>)', r'(<div class="info")(>)'):
        k = [0]
        def add(m):
            k[0] += 1
            return m.group(1) + f' data-aos="fade-up" data-aos-delay="{(k[0] - 1) % 3 * 120}"' + m.group(2)
        b = re.sub(pat, add, b)
    return b

def page(S_, slug, title, desc, body, hero_html=None):
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == slug else ""}>{t}</a>' for t, h in S_['nav'])
    foot_nav = ''.join(f'<a href="{h}">{t}</a>' for t, h in S_['nav'])
    foot_more = ''.join(f'<a href="{h}">{t}</a>' for t, h in S_['foot_more'])
    t = title if slug == 'index.html' else f"{title} | {S_['name']}"
    return f'''<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title><meta name="description" content="{desc}">
<meta property="og:title" content="{t}"><meta property="og:description" content="{desc}"><meta name="theme-color" content="{S_['P']['pri']}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="compliance.css">
<link rel="stylesheet" href="aos.css"><link rel="stylesheet" href="style.css"><noscript><style>[data-aos]{{opacity:1!important;transform:none!important}}</style></noscript></head>
<body><div class="sp" aria-hidden="true"></div><a class="skip" href="#site">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="index.html" aria-label="{S_['name']} home">{S_['logo']}<span>{S_['name']}<small>{S_['tag']}</small></span></a>
<nav class="main" aria-label="Main">{nav}</nav>
<a class="btn" href="contact.html">{S_['cta']}</a>
<button class="burger" aria-label="Menu" aria-expanded="false"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></header>
<main id="site">{animate(body)}</main>
<footer><div class="wrap"><div class="cols">
<div><a class="brand" href="index.html">{S_['logo']}<span>{S_['name']}<small>{S_['tag']}</small></span></a><p>{S_['foot_text']}</p></div>
<div><h4>Explore</h4><nav aria-label="Company">{foot_nav}</nav></div><div><h4>Legal</h4>{foot_more}</div>
<div><h4>Contact</h4><p class="fi">{icon("pin", 18)}<span>{S_['address']}</span></p><a class="fi" href="tel:{S_['phone'].replace(' ', '')}">{icon("phone", 18)}<span>{S_['phone']}</span></a><a class="fi" href="mailto:{S_['email']}">{icon("mail", 18)}<span>{S_['email']}</span></a></div></div>
<div class="fine"><span>© <span id="yr">2026</span> {S_['legal']}. All names, figures and contact details on this site are sample content.</span><span><a href="#" data-cookie-settings>Cookie settings</a> &nbsp;·&nbsp; Design and development by <a href="https://developer.example" target="_blank" rel="noopener">Sample Developer</a></span></div></div></footer>
<a class="totop" href="#site" aria-label="Back to top">{icon("arrow", 22)}</a><script src="aos.js"></script><script src="validate.js"></script><script src="compliance.js" data-company="{S_['legal']}" data-email="{S_['email']}" data-privacy="privacy.html" data-cookies="cookie-policy.html" data-categories=""></script><script src="site.js"></script></body></html>'''

def phwrap(art, key):
    """Optional photo: shown over the illustration when images/photo-<key>.jpg exists, removed otherwise."""
    if not art: return art
    return f'<div class="phwrap">{art}<img class="ph" src="images/photo-{key}.jpg" alt="" width="640" height="480" decoding="async" onerror="this.remove()"></div>'

def pagehero(S_, crumb, title, lead, art):
    return f'<section class="pagehero"><div class="wrap"><div><div class="crumbs"><a href="index.html">Home</a> / {crumb}</div><h1>{title}</h1><p>{lead}</p></div><div>{phwrap(art, crumb.lower())}</div></div></section>'

def hero(S_, kicker_ic, kicker, h1, lead, ticks, art, ctas):
    return (f'<section class="hero"><div class="wrap"><div><span class="kicker">{icon(kicker_ic)}{kicker}</span><h1>{h1}</h1><p class="lead">{lead}</p>'
            f'<div class="cta">{ctas}</div><ul class="ticks">' + ''.join(f'<li>{icon("check")}{t}</li>' for t in ticks) + f'</ul></div><div>{phwrap(art, "home")}</div></div></section>')

def split(art, inner, rev=False):
    return f'<div class="split{" rev" if rev else ""}"><div class="art-box" data-aos="{"fade-left" if rev else "fade-right"}">{art}</div><div data-aos="{"fade-right" if rev else "fade-left"}">{inner}</div></div>'

def blocks(items):
    out = []
    for ic, t, d, pts in items:
        out.append(f'<div class="block" data-aos="fade-up"><div class="ico">{icon(ic)}</div><div><h3>{t}</h3><p>{d}</p><ul class="list">' + ''.join(f'<li>{icon("check")}<span style="color:var(--ink)">{p}</span></li>' for p in pts) + '</ul></div></div>')
    return ''.join(out)

def team(members):
    return '<div class="team">' + ''.join(f'<div class="member" data-aos="zoom-in" data-aos-delay="{i * 90}">{av}<b>{n}</b><span>{r}</span></div>' for i, (av, n, r) in enumerate(members)) + '</div>'

import re, sys
sys.path.insert(0, os.path.join(HERE, 'vendor'))
import legal as LEGAL

def write_fonts(families, dest):
    src = os.path.join(HERE, 'vendor', 'fonts')
    os.makedirs(dest, exist_ok=True)
    css = open(os.path.join(src, 'fonts.css')).read()
    out = ['/* Self-hosted fonts (SIL Open Font License). No requests are made to Google. */']
    for m in re.finditer(r'(/\* [\w-]+ \*/\s*@font-face\s*\{.*?\})', css, re.S):
        blk = m.group(1)
        fam = re.search(r"font-family: '([^']+)'", blk).group(1)
        if families is None or fam in families:
            out.append(blk)
            f = re.search(r'url\(([^)]+\.woff2)\)', blk).group(1)
            shutil.copy(os.path.join(src, f), os.path.join(dest, f))
    open(os.path.join(dest, 'fonts.css'), 'w').write('\n'.join(out) + '\n')

def legal_cfg(S_):
    c = dict(S_['legal_cfg']); c.setdefault('company', S_['legal']); c.setdefault('email', S_['email']); c.setdefault('phone', S_['phone']); c.setdefault('address', S_['address'])
    c.update(refund_page='refund-cancellation.html', privacy_page='privacy.html', cookies_page='cookie-policy.html', version='2026-12', effective='13 December 2026')
    c.setdefault('officer_email', c['email']); c.setdefault('ret_enq', 12); c.setdefault('ret_job', 6); c.setdefault('ck', 'i3')
    return c

def legal_page(S_, key, crumb):
    title, lead, secs = LEGAL.build(legal_cfg(S_))[key]
    out = pagehero(S_, crumb, title, lead + ' <span class="lg-ver">Version 2026-12 · Draft for legal review before publishing.</span>', '')
    for h, body in secs:
        sid = re.sub(r'[^a-z0-9]+', '-', h.lower()).strip('-')
        out += f'<section class="legal" id="{sid}"><div class="wrap"><h2>{h}</h2><div class="lbody">{body}</div></div></section>'
    return out

def terms(S_): return legal_page(S_, 'terms', 'Terms and conditions')
def privacy(S_): return legal_page(S_, 'privacy', 'Privacy policy')
def refund(S_): return legal_page(S_, 'refund', 'Refund and cancellation')
def cookies(S_): return legal_page(S_, 'cookies', 'Cookie policy')

def nf(S_):
    return pagehero(S_, 'Not found', 'That page is not here', 'The link may be old, or the page may have moved. Try the home page or tell us what you were looking for.', '') + '<section><div class="wrap"><a class="btn" href="index.html">Go to the home page</a></div></section>'

def write_site(S_, pages, outdir):
    os.makedirs(outdir, exist_ok=True)
    for f in os.listdir(outdir):
        p = os.path.join(outdir, f)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    css = ':root{' + ';'.join(f'--{k}:{v}' for k, v in S_['vars'].items()) + '}' + BASE_CSS + S_.get('css', '')
    open(os.path.join(outdir, 'style.css'), 'w').write(css)
    open(os.path.join(outdir, 'site.js'), 'w').write(JS + "\ndocument.getElementById('yr')&&(document.getElementById('yr').textContent=new Date().getFullYear());")
    open(os.path.join(outdir, 'favicon.svg'), 'w').write(S_['logo'].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
    for v in ('aos.js', 'aos.css', 'compliance.js', 'compliance.css', 'validate.js'):
        shutil.copy(os.path.join(HERE, 'vendor', v), os.path.join(outdir, v))
    write_fonts(S_['font_families'], os.path.join(outdir, 'fonts'))
    open(os.path.join(outdir, 'fonts.css'), 'w').write(open(os.path.join(outdir, 'fonts', 'fonts.css')).read().replace('url(', 'url(fonts/'))
    for slug, (title, desc, body) in pages.items():
        open(os.path.join(outdir, slug), 'w').write(page(S_, slug, title, desc, body))
    def sitemap_html(groups):
        secs = ''.join(f'<section class="legal" id="{re.sub(chr(91)+"^a-z0-9"+chr(93)+"+", "-", h.lower()).strip("-")}"><div class="wrap"><h2>{h}</h2><div class="lbody"><ul>' + ''.join(f'<li><a href="{n}">{t}</a></li>' for t, n in items) + '</ul></div></div></section>' for h, items in groups)
        return page(S_, 'sitemap.html', 'Sitemap and page index', f"Every page on the {S_['name']} website in one list, grouped by topic, so you can find what you need quickly.", pagehero(S_, 'Sitemap', 'Sitemap', 'Every page on this website, in one list.', '') + secs)
    import seo
    fam = S_['font_families']; pre = []
    for fm in fam[:2]:
        fn = fm.lower().replace(' ', '-') + '-latin-wght-normal.woff2'
        if os.path.exists(os.path.join(outdir, 'fonts', fn)): pre.append(fn)
    v = S_['vars']
    rep = seo.apply(outdir, dict(base='https://www.' + S_['domain'], name=S_['name'], legal=S_['legal'], email=S_['email'], phone=S_['phone'], address=S_['address'],
        developer='Sample Developer', dev_url='https://developer.example', pri=v['pri'], acc=v['acc'], font_head=v['fd'], font_body=v['fb'], font_weight=v['fw'],
        og_line=S_['tag'], preload=pre), sitemap_html)
    for n, r in rep:
        if r: print('SEO', S_['name'], n, '; '.join(r))
