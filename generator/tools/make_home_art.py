"""Illustrated tops for the home page service cards and article cards."""
SITE='/home/claude/work/cms/site'
B,O,T,V='#1f5a8a','#c4601f','#1b9b7a','#7a5bd0'
def w(inner,label,bg):
    return f'<div class="hx-vis" style="background:{bg}"><svg viewBox="0 0 280 110" role="img" aria-label="{label}" preserveAspectRatio="xMidYMid meet">{inner}</svg></div>'
def r(x,y,wd,h,c,rx=4,op=1): return f'<rect x="{x}" y="{y}" width="{wd}" height="{h}" rx="{rx}" fill="{c}" opacity="{op}"/>'
def sh(x,y,wd,h,rx=10,fill='#fff'): return f'<rect x="{x}" y="{y+3}" width="{wd}" height="{h}" rx="{rx}" fill="#1b2a44" opacity=".08"/><rect x="{x}" y="{y}" width="{wd}" height="{h}" rx="{rx}" fill="{fill}" stroke="#dfe6ec"/>'
def t(x,y,s,sz=9,c='#26323f',wt=700,a='start'): return f'<text x="{x}" y="{y}" font-size="{sz}" font-weight="{wt}" fill="{c}" text-anchor="{a}" font-family="Inter,sans-serif">{s}</text>'

web = w(sh(50,14,180,84)+r(50,14,180,16,'#e8eef5',10)+r(50,24,180,6,'#e8eef5',0)+'<circle cx="60" cy="22" r="2.5" fill="#f26b5b"/><circle cx="68" cy="22" r="2.5" fill="#f4b63f"/><circle cx="76" cy="22" r="2.5" fill="#3dbe8b"/>'
        +r(62,38,70,8,B,4)+r(62,52,100,5,'#d5dde6',3)+r(62,62,84,5,'#d5dde6',3)+r(62,78,38,12,O,6)+r(164,38,54,50,'#dbe7f4',8)+r(172,48,38,6,B,3,.6)+r(172,60,26,6,B,3,.4),'Website illustration','#eaf2fa')
mob = w(sh(104,6,72,100,14)+r(130,11,20,3,'#cfd8e2',2)+r(114,22,52,9,'#e8eef5',4)+r(114,36,52,9,'#e8eef5',4)+r(114,50,52,9,'#e8eef5',4)+r(114,64,34,9,'#e8eef5',4)+f'<circle cx="122" cy="26.5" r="3" fill="{T}"/><circle cx="122" cy="40.5" r="3" fill="{O}"/><circle cx="122" cy="54.5" r="3" fill="{B}"/>'+r(114,84,52,12,T,6)+sh(190,40,62,34,9)+t(200,55,'New order',8)+t(200,67,'&#8377; 4,200',9,T)+sh(30,22,62,34,9)+t(40,37,'Synced',8)+r(40,44,38,5,'#e1e8ef',3),'Mobile app illustration','#e8f6f1')
erp = w('<path d="M140 55L70 30M140 55L210 30M140 55L70 82M140 55L210 82" stroke="#9db8de" stroke-width="2" stroke-dasharray="3 4"/>'+f'<circle cx="140" cy="55" r="19" fill="{B}"/>'+'<path d="M131 55h18M140 46v18" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
        +''.join(sh(x,y,52,26,8)+t(x+26,y+17,n,9,c,700,'middle') for x,y,n,c in [(44,17,'Billing',O),(184,17,'Stock',T),(44,69,'HR',V),(184,69,'Reports',B)]),'Connected ERP modules','#f1eefb')
cloud = w(sh(40,12,200,86)+f'<circle cx="62" cy="34" r="4" fill="{T}"/>'+r(74,31,70,6,'#d5dde6',3)+r(190,28,38,12,T,6,.18)+t(209,37,'Up',8,T,700,'middle')+f'<circle cx="62" cy="54" r="4" fill="{T}"/>'+r(74,51,56,6,'#d5dde6',3)+r(190,48,38,12,T,6,.18)+t(209,57,'Up',8,T,700,'middle')
        +f'<circle cx="62" cy="74" r="4" fill="{O}"/>'+r(74,71,64,6,'#d5dde6',3)+r(176,68,52,12,O,6,.18)+t(202,77,'Backup',8,O,700,'middle'),'Hosting and backups','#fdf1e6')
mini = ('<div class="hx-vis big"><svg viewBox="0 0 280 110" role="img" aria-label="Custom software workflow" preserveAspectRatio="xMidYMid meet">'
        +'<rect x="20" y="10" width="140" height="90" rx="10" fill="#fff" opacity=".12" stroke="#fff" stroke-opacity=".25"/><circle cx="32" cy="22" r="3" fill="#fff" opacity=".5"/><circle cx="42" cy="22" r="3" fill="#fff" opacity=".5"/><circle cx="52" cy="22" r="3" fill="#fff" opacity=".5"/>'
        +r(32,36,60,6,'#fff',3,.7)+r(44,50,84,6,'#fff',3,.35)+r(44,62,66,6,'#fff',3,.35)+r(32,76,48,6,O,3)
        +'<path d="M160 55h28" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 4"/>'
        +'<rect x="188" y="20" width="72" height="26" rx="8" fill="#fff" opacity=".92"/>'+t(224,37,'Request',9,'#0f2f5f',700,'middle')
        +'<rect x="188" y="64" width="72" height="26" rx="8" fill="'+O+'"/>'+t(224,81,'Approved',9,'#fff',700,'middle')+'<path d="M224 46v18" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></svg></div>')
erp_post = w(r(40,34,70,46,'#fff',8)+r(48,44,54,5,'#d5dde6',3)+r(48,54,40,5,'#d5dde6',3)+r(48,64,48,5,'#d5dde6',3)+'<path d="M122 57h28" stroke="'+B+'" stroke-width="2.5" stroke-linecap="round"/><path d="M144 51l7 6-7 6" fill="none" stroke="'+B+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'+sh(164,24,80,62,9)+r(172,34,22,16,B,4,.85)+r(198,34,38,16,T,4,.85)+r(172,56,64,6,'#e1e8ef',3)+r(172,68,44,6,'#e1e8ef',3),'Spreadsheets becoming one system','#eaf2fa')
web_post = w(sh(40,22,120,70,9)+r(40,22,120,14,'#e8eef5',9)+r(40,30,120,6,'#e8eef5',0)+r(52,46,50,7,B,3)+r(52,58,84,5,'#d5dde6',3)+r(52,68,64,5,'#d5dde6',3)+sh(180,14,56,90,12)+r(194,20,28,3,'#cfd8e2',2)+r(188,32,40,8,'#e8eef5',4)+r(188,46,40,8,'#e8eef5',4)+r(188,60,26,8,'#e8eef5',4)+r(188,84,40,10,O,5)+t(140,16,'?',0),'Website or mobile app','#fdf1e6')
safe_post = w('<path d="M140 12l42 14v28c0 24-18 40-42 48-24-8-42-24-42-48V26z" fill="'+B+'"/><path d="M140 12l42 14v28c0 24-18 40-42 48z" fill="#000" opacity=".12"/><rect x="124" y="50" width="32" height="26" rx="6" fill="#fff"/><path d="M130 50v-7a10 10 0 0120 0v7" fill="none" stroke="#fff" stroke-width="4"/><circle cx="140" cy="62" r="3.5" fill="'+B+'"/>'+r(48,84,34,8,T,4,.5)+r(198,24,34,8,O,4,.5),'Backups and access control','#e8f6f1')

CSS='''
/* Illustrated tops on the home page cards */
.hx-vis{margin:-26px -26px 14px;height:118px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #e5ebf1}
.hx-vis svg{width:100%;height:100%;display:block}
.hx-vis.big{margin:0;height:130px;border:0;border-radius:12px;background:rgba(255,255,255,.06);margin-top:18px}
.hx-post .hx-vis{margin:-20px -22px 12px;height:104px;border-radius:14px 14px 0 0}
.hx-tile.big .hx-mini{display:none!important}
@media(max-width:600px){.hx-vis{height:100px}}
'''
s=open(f'{SITE}/index.html').read()
if 'hx-vis' not in s:
    for name,vis in [('Web development',web),('Mobile apps',mob),('ERP and automation',erp),('Cloud and DevOps',cloud)]:
        a=f'<span class="hx-ico">'
        i=s.find(f'<h3>{name}</h3>'); assert i>0,name
        j=s.rfind('<span class="hx-ico">',0,i); assert j>0
        s=s[:j]+vis+s[j:]
    i=s.find('<div class="hx-mini">'); assert i>0
    s=s[:i]+mini+s[i:]
    for title,vis in [('Does your business need an ERP?',erp_post),('Website or mobile app first?',web_post),('Keeping business data safe',safe_post)]:
        i=s.find(f'<h3>{title}</h3>',s.find('class="hx-posts"')); assert i>0,title
        j=s.rfind('<span class="hx-tag">',0,i)
        s=s[:j]+vis+s[j:]
    open(f'{SITE}/index.html','w').write(s)
c=open(f'{SITE}/enhance.css').read()
if 'hx-vis' not in c: open(f'{SITE}/enhance.css','a').write(CSS)
print('ok')
