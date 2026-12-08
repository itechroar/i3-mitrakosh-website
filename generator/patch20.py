s=open('v19.py').read()

# ---------- A. CSS layer
css20='''
/* ---- professional polish layer ---- */
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
p{max-width:68ch}
section>div[data-reveal]{padding-top:80px!important;padding-bottom:80px!important}
.hero{background-color:#f7f8fa;background-image:radial-gradient(circle,#d3dbe8 1px,transparent 1.3px),radial-gradient(ellipse at 90% 0%,#e1ecfa,transparent 60%);background-size:26px 26px,100% 100%;border-bottom:1px solid #e3e7ee}
.hero h1{color:#0c2547;font-size:clamp(36px,4.4vw,54px)!important;line-height:1.08!important;letter-spacing:-0.03em}
.hero .lead{font-size:20px;color:#3d4a5c;max-width:520px}
.hero-pts{list-style:none;margin:26px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px;color:#33404f;font-size:15px}
.hero-pts li{display:flex;align-items:center;gap:8px}
.hero-pts svg{flex:none}
.hero-art{position:relative}
.hero-art .fl{animation:floaty 6s ease-in-out infinite}.hero-art .fl2{animation:floaty 7.5s ease-in-out -2s infinite}
.hero-art svg{filter:drop-shadow(0 18px 28px rgba(12,37,71,.14))}
.stats{background:#ffffff;border-bottom:1px solid #e3e7ee}
.stats .in{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));max-width:1120px;margin:0 auto;padding:0 24px}
.stats .it{padding:28px 24px 26px 0;border-right:1px solid #e3e7ee;margin-right:24px}
.stats .it:last-child{border-right:0;margin-right:0}
.stats b{display:block;font:700 34px/1.1 Sora,Inter,sans-serif;color:#0c2547;letter-spacing:-0.02em}
.stats span{display:block;margin-top:6px;color:#4d5b5a;font-size:14px}
.stats .note{grid-column:1/-1;padding:0 0 14px;font-size:12px;color:#71817f;border:0;margin:0}
.sh{align-self:flex-start;position:sticky;top:112px}
.sh .blurb{margin-top:18px;color:#4d5b5a;font-size:16px;max-width:30ch}
.sh .more{display:inline-block;margin-top:16px;font-weight:600;color:#14407a;text-decoration:underline;text-underline-offset:4px}
.sh .more:hover{color:#c2570a}
.card:has(>div[style*="width:52px"]){padding:28px;border:1px solid #e3e7ee;border-radius:14px;background:#ffffff;transition:transform .3s,box-shadow .3s,border-color .3s}
.card:has(>div[style*="width:52px"]):hover{box-shadow:0 14px 34px rgba(12,37,71,.12);border-color:#c7d4e8}
.card>div[style*="width:52px"]{transition:background .25s}
.card:hover>div[style*="width:52px"]{background:#14407a!important;box-shadow:none!important;border-color:transparent!important}
.card:hover>div[style*="width:52px"] svg{stroke:#ffffff!important;transform:none}
.card>div[style*="width:52px"]+h3{margin-top:20px!important}
.row{border-radius:6px}
header.top{backdrop-filter:saturate(1.4) blur(8px);background:rgba(255,255,255,.94)!important}
.wide a[data-quote]::after{display:none}
.wide a[data-quote]{align-self:center;padding:9px 18px!important;border-radius:4px}
footer{background-image:linear-gradient(180deg,#0c2547,#091b37)}
footer p[style*="font-weight:600"]{letter-spacing:0}
.quote{border-radius:12px!important}
.chip{padding:8px 18px!important}
@media (max-width:700px){.stats .it{border-right:0;margin-right:0;border-bottom:1px solid #e3e7ee;padding:20px 0}.sh{position:static}section>div[data-reveal]{padding-top:56px!important;padding-bottom:56px!important}}
'''
mark="@media (max-width:900px){.top{position:static}}'''"
assert mark in s
s=s.replace(mark,"@media (max-width:900px){.top{position:static}}"+css20+"'''",1)

# ---------- B. hero + stats
i=s.index("home=f'<section style=\"background:#f1f4f3\"><div style=\"{W};padding-top:72px")
j=s.index("\n",i)
hero_new='''def hero_art():
    b=R(70,34,400,292,W_,14,'stroke="#d9dde5"')+R(70,34,400,40,D,14)+R(70,58,400,16,D,0)+C(92,54,5,G)+C(108,54,5,'#9fb3cf')+C(124,54,5,'#9fb3cf')
    b+=R(86,90,86,220,'#eef3fa',8)+''.join(R(98,106+i*30,[60,48,56,40,52,44][i],8,[D,L,L,L,L,L][i],4) for i in range(6))
    b+=''.join(R(188+i*92,90,84,54,'#f3f5f8',8)+R(198+i*92,102,34,6,L,3)+R(198+i*92,118,50,12,[D,T,G][i],4) for i in range(3))
    b+=''.join(R(196+i*30,300-hh,20,hh,[D,T][i%2],4) for i,hh in enumerate([46,78,58,100,84,124,108,138]))
    b+='<g class="fl2">'+R(430,96,150,276,D,26)+R(441,112,128,244,W_,16)+R(453,128,104,56,T,10)+''.join(C(466,208+i*36,8,[G,T,D][i])+R(482,202+i*36,62,8,L,4)+R(482,216+i*36,40,6,'#e3e7ee',3) for i in range(3))+'</g>'
    b+='<g class="fl">'+R(22,250,196,96,W_,14,'stroke="#d9dde5"')+R(40,268,64,8,L,4)+R(40,290,160,10,'#eaf1fb',5)+R(40,290,112,10,T,5)+R(40,314,160,10,'#eaf1fb',5)+R(40,314,70,10,G,5)+'</g>'
    return f'<svg viewBox="0 0 640 400" role="img" aria-label="Illustration of a business dashboard with a mobile app" style="display:block;width:100%;height:auto">{b}</svg>'
tick=lambda: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d7a6e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
home=(f'<section class="hero"><div style="{W};padding-top:72px;padding-bottom:72px;display:flex;flex-wrap:wrap;gap:48px;align-items:center"><div style="flex:1.3 1 480px;min-width:0"><h1 style="{SERIF}">Software built around the way your business works</h1><p class="lead" style="margin-top:24px">I3 Mitrakosh Infotech Private Limited designs, develops and supports web, mobile and enterprise applications.</p><div style="margin-top:32px;display:flex;flex-wrap:wrap;gap:16px 20px;align-items:center">{btn("Discuss your project","@contact")}<a href="@services" style="font-weight:600;padding:12px 0;text-decoration:underline;text-underline-offset:5px">Explore our services</a></div>'
 '<ul class="hero-pts"><li>'+tick()+'Plain-language estimates</li><li>'+tick()+'Regular demonstrations</li><li>'+tick()+'Support after launch</li></ul></div>'
 f'<div class="hero-art" style="flex:1 1 400px;min-width:0">{hero_art()}</div></div></section>\\n'
 '<section class="stats"><div class="in"><div class="it"><b>100+</b><span>Projects delivered</span></div><div class="it"><b>10+</b><span>Years of experience</span></div><div class="it"><b>25+</b><span>Team members</span></div><div class="it"><b>1 day</b><span>Typical first response</span></div><p class="note">Sample figures. Replace them with your own before publishing.</p></div></section>\\n')'''
s=s[:i]+hero_new+s[j:]

# ---------- C. section rhythm
old="('Backups','Backup and recovery are planned with each deployment.')]),'#f1f4f3')"
assert old in s
s=s.replace(old,old.replace("'#f1f4f3')","'#ffffff')"),1)
old2="('Ownership in writing','Terms for your code and data are set out in the agreement.')]))"
assert old2 in s
s=s.replace(old2,old2[:-1]+",'#f1f4f3')",1)

# ---------- D. header CTA
old3="Contact us</a>'\n    navm="
assert old3 in s
s=s.replace(old3,"Contact us</a><a href=\"#quote\" data-quote=\"\" style=\"border:2px solid #14407a;color:#14407a;font-weight:600;margin-left:6px\">Get a quote</a>'\n    navm=",1)

# ---------- E. post-process in page()
old4="    html=html.replace('<div id=\"progress\"',modal+'<div id=\"progress\"',1)"
assert old4 in s
post='''    BL={'Services':('Six areas we cover end to end, from first sketch to long-term support.',1),'Quality and security':('How we keep every release dependable.',0),'How we work with clients':('What you can expect from the first call.',0),'Support and maintenance':('Help that continues after launch.',0)}
    def _sh(m):
        rest,t=m[1],m[2]; b=BL.get(t); extra=''
        if b: extra='<p class="blurb">'+b[0]+'</p>'+('<a class="more" href="#quote" data-quote="">Request a quote</a>' if b[1] else '')
        return '<div class="sh" style="flex:1 1 260px"><h2 style="'+rest+'">'+t+'</h2>'+extra+'</div>'
    html=_re.sub(r'<h2 style="flex:1 1 260px;([^"]*)">([^<]+)</h2>',_sh,html)
    html=html.replace('width:48px;height:48px;border:1px solid #d9dde5;border-radius:50%','width:52px;height:52px;background:#eaf1fb;border-radius:14px')
'''
s=s.replace(old4,post+old4,1)
open('v20.py','w').write(s)
import json,re
hh=json.load(open('heights.json'))
s=open('v20.py').read()
s=re.sub(r"^H=\{.*\}$","H="+repr({k:v+20 for k,v in hh.items()}),s,flags=re.M)
open('v20.py','w').write(s)
