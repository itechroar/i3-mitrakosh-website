import json,os
W='max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px'
SERIF="font-family:'Sora','Inter',sans-serif;font-weight:700;letter-spacing:-0.02em"
MUTE='#4d5b5a'
CSS='''body{margin:0}h1,h2,h3,p{margin:0}h1,h2{text-wrap:balance}
a{color:#0f3d3e;text-decoration:none}a:hover{text-decoration:underline;text-underline-offset:4px}
:focus-visible{outline:3px solid #b8862b;outline-offset:2px}
summary{cursor:pointer}
.wide{display:flex;flex-wrap:wrap;gap:0 22px}.narrow{display:none}
@media (max-width:900px){.wide{display:none}.narrow{display:block;width:100%}}
.top{position:sticky;top:0;z-index:5}section{scroll-margin-top:90px}
.row{transition:background .2s}.row:hover{background:#eaf1fb}.row:hover h3{color:#14407a}.row:hover svg{stroke:#c2570a}
.card svg{transition:transform .4s}.card:hover svg{transform:scale(1.05)}.card h3{transition:color .2s}.card:hover h3{color:#c2570a}.card>div{transition:box-shadow .3s,border-color .3s}.card:hover>div{box-shadow:0 8px 24px rgba(20,64,122,.18);border-color:#14407a}
a[style*="border:2px solid"],button{transition:background .2s,color .2s}
a[style*="border:2px solid"]:hover,button:hover{background:#14407a!important;color:#ffffff!important;text-decoration:none}
nav a:hover{color:#c2570a!important;text-decoration:none}
details summary{transition:color .2s}
.quote{transition:border-color .25s,box-shadow .25s,color .25s}.quote:hover{border-color:#14407a!important;box-shadow:0 8px 24px rgba(20,64,122,.15);color:#14407a}details:hover summary{color:#c2570a}
footer a:hover{color:#f08a24!important}

nav a,a[style*="border:2px solid"],button,summary{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-weight:600}
h3{font-family:'Plus Jakarta Sans','Inter',sans-serif;letter-spacing:-0.01em}
nav a{position:relative}nav a::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:2px;background:#e8730c;transform:scaleX(0);transform-origin:0 50%;transition:transform .3s}nav a:hover::after{transform:scaleX(1)}
a[style*="border:2px solid"],button{transition:background .2s,color .2s,transform .2s,box-shadow .2s}
a[style*="border:2px solid"]:hover,button:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(20,64,122,.22)}
.card:hover{transform:translateY(-4px)}.card{transition:transform .3s}
.card svg[viewBox="0 0 640 400"]{transition:transform .6s}.card:hover svg[viewBox="0 0 640 400"]{transform:scale(1.04)}
.row{transition:background .2s,padding-left .25s}.row:hover{padding-left:10px}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes ul{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.h-ul{display:block;height:3px;width:56px;background:#e8730c;margin-top:10px;transform-origin:0 50%}
@keyframes pop{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.chip{transition:border-color .2s,color .2s,transform .2s}.chip:hover{border-color:#e8730c!important;color:#c2570a;transform:translateY(-2px)}
#totop{position:fixed;right:20px;bottom:20px;z-index:9;width:44px;height:44px;border:2px solid #14407a;background:#ffffff;color:#14407a;border-radius:50%;padding:0;opacity:0;pointer-events:none;transition:opacity .3s,background .2s,color .2s}#totop.on{opacity:1;pointer-events:auto}
.sw-ov{position:fixed;inset:0;z-index:100;background:rgba(12,37,71,.55);display:flex;align-items:center;justify-content:center;padding:16px;animation:swfade .2s}.sw-ov[hidden]{display:none}
.sw-box{position:relative;background:#ffffff;border-radius:10px;padding:32px;max-width:440px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3);animation:swpop .3s cubic-bezier(.3,1.4,.5,1)}
.sw-t{font-family:'Sora','Inter',sans-serif;font-size:24px;line-height:1.2;margin:14px 0 8px;font-weight:700}.sw-p{color:#4d5b5a;margin-bottom:22px}.sw-b{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.sw-b button,.sw-box button[type=submit]{border:2px solid #14407a;background:#ffffff;color:#14407a;padding:10px 22px;border-radius:3px;font:inherit;font-weight:600;cursor:pointer}
.sw-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0!important;background:transparent!important;font-size:26px!important;line-height:1;color:#4d5b5a!important;padding:0!important;cursor:pointer}.sw-x:hover{color:#c2570a!important;background:transparent!important;box-shadow:none!important;transform:none!important}
.sw-c{stroke-dasharray:145;stroke-dashoffset:145;animation:swdraw .6s .1s forwards}.sw-k{stroke-dasharray:50;stroke-dashoffset:50;animation:swdraw .4s .6s forwards}
.sw-toast{position:fixed;top:20px;right:20px;z-index:110;background:#ffffff;border:1px solid #d9dde5;border-left:4px solid #0d7a6e;border-radius:6px;padding:12px 18px;box-shadow:0 8px 24px rgba(0,0,0,.18);transition:opacity .4s;animation:swin .3s}
.qbox{max-width:900px;padding:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);max-height:92vh;text-align:left}
.qside{background:#f7f8fa;padding:32px 28px;border-right:1px solid #e3e7ee;overflow:auto}.qmain{padding:32px;overflow:auto;max-height:92vh}.qgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
@media (max-width:760px){.qbox{grid-template-columns:1fr;overflow:auto}.qside{display:none}.qmain{padding:24px 20px}}
.qs{position:relative;cursor:pointer}.qs input{position:absolute;opacity:0;inset:0;cursor:pointer}.qs span{display:inline-block;border:1px solid #b5bdc9;border-radius:999px;padding:6px 14px;font-size:14px;transition:border-color .2s,background .2s,color .2s}
.qs:hover span{border-color:#e8730c;color:#c2570a}.qs input:checked+span{border-color:#14407a;background:#eaf1fb;color:#14407a;font-weight:600}.qs input:focus-visible+span{outline:2px solid #14407a;outline-offset:2px}
.top{transition:box-shadow .3s}.top.scrolled{box-shadow:0 4px 18px rgba(12,37,71,.12)}
.crumb a{text-decoration:underline}.crumb a:hover{color:#c2570a}
@keyframes swfade{from{opacity:0}to{opacity:1}}@keyframes swpop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}@keyframes swdraw{to{stroke-dashoffset:0}}@keyframes swin{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
input[aria-invalid="true"],select[aria-invalid="true"],textarea[aria-invalid="true"]{border-color:#c2570a!important;box-shadow:0 0 0 2px rgba(194,87,10,.2)}
@media (prefers-reduced-motion:reduce){.sw-ov,.sw-box,.sw-toast,.sw-c,.sw-k{animation:none!important}.sw-c,.sw-k{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
@media (max-width:900px){.top{position:static}}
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
def split(h,body,bg='#ffffff',i=''):
    return f'''<section{f' id="{i}"' if i else ''} style="background:{bg}"><div data-reveal="" style="{W};padding-top:72px;padding-bottom:72px;display:flex;flex-wrap:wrap;gap:32px 64px">
<h2 style="flex:1 1 260px;{SERIF};font-size:32px;line-height:1.2">{h}</h2>
<div style="flex:3 1 460px;min-width:0">{body}</div></div></section>
'''
def rows(items):
    return ''.join(f'<div class="row" style="display:flex;flex-wrap:wrap;gap:6px 32px;padding:20px 12px;border-bottom:1px solid #d5dddb"><h3 style="flex:1 1 200px;font-size:18px;font-weight:600">{a}</h3><p style="flex:2 1 280px;color:{MUTE}">{b}</p></div>' for a,b in items)
def btn(t,h,bg='#0f3d3e',fg='#ffffff'): return f'<a href="{h}" style="display:inline-block;background:{bg};color:{fg};padding:13px 24px;border-radius:3px;font-weight:600">{t}</a>'
def top(h,p):
    return f'<section style="background:#0f3d3e;color:#ffffff"><div style="{W};padding-top:64px;padding-bottom:64px"><nav class="crumb" aria-label="Breadcrumb" style="font-size:14px;margin-bottom:16px;color:#d3e0de"><a href="@index" style="color:inherit">Home</a> <span aria-hidden="true">/</span> {h}</nav><h1 style="{SERIF};font-size:clamp(34px,5vw,48px);line-height:1.15;max-width:760px">{h}</h1><p style="margin-top:16px;max-width:600px;color:#d3e0de;font-size:18px">{p}</p></div></section>\n'
services=[('Custom software','Applications shaped around how your organisation already works.'),('Web development','Company websites, customer portals and web applications.'),('Mobile apps','Android and iOS apps for your customers and field teams.'),('ERP and automation','Accounts, HR, inventory and operations in one system.'),('Cloud and DevOps','Migration, deployment, monitoring and backups.'),('AI and data','Dashboards, assistants and reporting built on your own data.')]
index=''.join(f'<a href="@services" style="display:block;color:#14201f;padding:13px 0;border-bottom:1px solid #d5dddb;font-weight:500">{a}</a>' for a,_ in services)
pages={}
def slot(file,label,ratio):
    return f'<div style="position:relative;aspect-ratio:{ratio};background:#e3eae8;border:1px dashed #71817f;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;color:#35433f;font-size:14px">{label}<!--IMG:{file}:{label}--></div>'
office=f'<section id="office" style="background:#ffffff"><div data-reveal="" style="{W};padding-top:72px;padding-bottom:72px"><h2 style="{SERIF};font-size:32px;margin-bottom:28px">Our office</h2><div style="display:flex;flex-wrap:wrap;gap:16px"><div style="flex:2 1 420px">{slot("office-1.jpg","Office photo","16/10")}</div><div style="flex:1 1 260px;display:flex;flex-direction:column;gap:16px">{slot("office-2.jpg","Workspace photo","16/10")}{slot("office-3.jpg","Meeting room photo","16/10")}</div></div></div></section>\n'
team='<section id="team" style="background:#f1f4f3"><div data-reveal="" style="'+W+';padding-top:72px;padding-bottom:72px"><h2 style="'+SERIF+';font-size:32px;margin-bottom:28px">Our team</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr));gap:32px 20px">'+''.join(f'<div>{slot(f"team-{n}.jpg","Team photo","4/5")}<h3 style="margin-top:12px;font-size:18px">[Name]</h3><p style="color:{MUTE}">[Designation]</p></div>' for n in range(1,5))+'</div></div></section>\n'
pages['Main']=('Home',f'''<section style="background:#f1f4f3"><div style="{W};padding-top:80px;padding-bottom:80px;display:flex;flex-wrap:wrap;gap:48px 80px;align-items:flex-end">
<div style="flex:3 1 480px;min-width:0"><h1 style="{SERIF};font-size:clamp(38px,5.5vw,60px);line-height:1.1">Software built around the way your business works</h1>
<p style="margin-top:24px;max-width:560px;font-size:19px;color:{MUTE}">I3 Mitrakosh Infotech Private Limited designs, develops and supports web, mobile and enterprise applications.</p>
<div style="margin-top:32px;display:flex;flex-wrap:wrap;align-items:center;gap:24px">{btn('Discuss your project','@contact')}<a href="@products" style="font-weight:600;padding:12px 0">View our products</a></div></div>
<nav aria-label="Our services" style="flex:1 1 280px;min-width:0;border-top:3px solid #b8862b">{index}</nav></div></section>
'''+split('How we work with clients',rows([('Clear communication','Regular updates and a single point of contact.'),('Estimates agreed upfront','Scope, cost and timeline are settled before work begins.'),('Ownership in writing','Terms for your code and data are set out in the agreement.'),('Security in the build','Access control, backups and safe coding practices.')]))
+split('About the company',f'<p style="{SERIF};font-size:26px;line-height:1.4">In our name, <span lang="hi-Latn">Mitra</span> means friend and <span lang="hi-Latn">Kosh</span> means treasury.</p><p style="margin-top:20px;max-width:640px;color:{MUTE}">We aim to be a partner you can rely on, with technical knowledge you can draw from, from the first discussion through to long-term support.</p>','#f1f4f3','about'))
pages['Main']=(pages['Main'][0],pages['Main'][1]+office+team)
faqs=[('How long does a project take?','It depends on scope. We share a timeline after the discovery discussion.'),('Do you provide support after launch?','Support and maintenance can be included in the agreement.'),('Can you improve our existing software?','Yes. We start by reviewing the current code and setup.')]
steps=''.join(f'<li style="padding:0 0 20px 8px"><h3 style="font-size:18px">{a}</h3><p style="color:{MUTE}">{b}</p></li>' for a,b in [('Discover','We map your goals, users and budget.'),('Design','You review screens and scope before coding starts.'),('Develop','We build in short cycles with regular demos.'),('Support','We test, deploy and maintain after launch.')])
pages['Services']=('Services',top('Services','One team from the first requirement to support after launch.')
+split('What we do',rows(services),i='services')+split('Project stages',f'<ol style="margin:0;padding-left:20px">{steps}</ol>','#f1f4f3')
+split('Technology',rows([('Web','React, Next.js, TypeScript'),('Backend','Node.js, NestJS, Python'),('Mobile','React Native, Expo, Android'),('Data and cloud','PostgreSQL, Docker, AWS')]),i='technologies')
+split('Engagement models',rows([('Fixed price','Suited to a well-defined scope.'),('Time and material','Suited to requirements that will evolve.'),('Dedicated team','Developers who work alongside your staff.')]),'#f1f4f3')
+split('Common questions',''.join(f'<details style="padding:18px 0;border-bottom:1px solid #d5dddb"><summary style="font-weight:600">{q}</summary><p style="margin-top:8px;color:{MUTE}">{a}</p></details>' for q,a in faqs),i='faq'))
pages['Products']=('Products',top('Products','Solutions we can adapt to your organisation.')+''.join(split(a,f'<p style="font-size:19px">{b}</p><div style="margin-top:12px">{rows(c)}</div><p style="margin-top:24px">{btn("Request a demo","@contact")}</p>','#f1f4f3' if n%2 else '#ffffff') for n,(a,b,c) in enumerate([
('School ERP','Run school administration from one place.',[('Admissions and fees','Applications, enrolment and fee collection.'),('Academics','Attendance, examinations and results.')]),
('Billing and inventory','Keep invoices and stock in step.',[('Billing','Invoices and payment records.'),('Stock','Inventory levels and sales reports.')]),
('CRM','Follow every enquiry to its outcome.',[('Leads','Capture and assign new enquiries.'),('History','Follow-ups and customer records.')]),
('HR and payroll','Manage people records and monthly salary.',[('Employees','Records and leave.'),('Payroll','Salary processing.')])])))
pages['Careers']=('Careers',top('Careers','Build software with us.')+split('Open roles',rows([('Full-stack developer','[Location and experience required]'),('Mobile app developer','[Location and experience required]'),('Internship','[Duration and eligibility]')])+f'<p style="margin-top:28px">To apply, send your resume to [YOUR CAREERS EMAIL].</p>'))
field=lambda i,l,t:f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600">{l}<input id="{i}" type="{t}" style="height:46px;border:1px solid #71817f;border-radius:3px;padding:0 12px;font:inherit"></label>'
pages['Contact']=('Contact',top('Contact us','Tell us what you need to build or improve.')+split('Reach us',f'<div style="display:flex;flex-wrap:wrap;gap:40px"><div style="flex:1 1 220px"><p>Email: [YOUR EMAIL]</p><p>Phone: [YOUR PHONE]</p><p>Registered office: [YOUR ADDRESS]</p></div><form style="flex:2 1 300px;display:flex;flex-direction:column;gap:18px">{field("n","Name","text")}{field("e","Email","email")}<label for="m" style="display:flex;flex-direction:column;gap:6px;font-weight:600">Requirement<textarea id="m" rows="5" style="border:1px solid #71817f;border-radius:3px;padding:12px;font:inherit"></textarea></label><button type="button" style="align-self:flex-start;height:48px;padding:0 24px;border:0;border-radius:3px;background:#0f3d3e;color:#ffffff;font:600 16px \'Inter\',sans-serif">Send enquiry</button></form></div>'))

# ---- original illustrations ----
def R(x,y,w,h,f,r=4,e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {e}/>'
def C(x,y,r,f): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>'
def svg(label,body,bg='#dfe8e6',vb='0 0 640 400'): return f'<svg viewBox="{vb}" role="img" aria-label="{label}" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%">{R(0,0,*vb.split()[2:],bg,0)}{body}</svg>'
D,T,G,W_,L='#0f3d3e','#3f7a75','#d6a444','#ffffff','#c3d4d1'
def person(x,y,shirt): return C(x,y,22,'#8a6a55')+f'<path d="M{x-40} {y+110}v-38q0-42 40-42t40 42v38z" fill="{shirt}"/>'
def monitor(x,y,w=130): return R(x,y,w,w*.62,D,6)+R(x+8,y+8,w-16,w*.62-16,W_,2)+''.join(R(x+18,y+20+i*13,(w-50)*(1-i*.18),6,[G,T,L,L][i],3) for i in range(4))+R(x+w/2-6,y+w*.62,12,20,D,0)+R(x+w/2-28,y+w*.62+18,56,7,D,3)
screen=R(60,40,520,300,D,12)+R(74,54,492,272,W_,4)+R(74,54,110,272,'#eef3f2',0)+''.join(R(92,82+i*30,70,9,G if i==0 else L) for i in range(6))+''.join(R(204+i*118,76,104,62,'#eef3f2',6)+R(218+i*118,92,48,8,L)+R(218+i*118,112,70,12,[D,T,G][i]) for i in range(3))+''.join(R(222+i*34,296-h,20,h,T if i%3 else D,2) for i,h in enumerate([46,72,60,96,84,120,104,132,118,140]))+R(30,340,580,16,'#8fa8a4',8)
office_art=R(0,290,640,110,L,0)+''.join(R(40+i*150,40,120,150,W_,4)+R(99+i*150,40,3,150,L,0)+R(40+i*150,112,120,3,L,0) for i in range(4))+R(60,262,520,14,'#8b6b4a',3)+R(80,276,10,90,D,0)+R(550,276,10,90,D,0)+monitor(110,160)+monitor(400,160)+person(320,196,G)+R(590,230,30,60,'#b87b52')+C(605,205,32,T)
desk_art=R(0,300,640,100,'#8b6b4a',0)+monitor(190,70,260)+R(220,322,200,34,W_,6)+R(500,250,44,52,G,6)+R(80,240,60,62,'#b87b52')+C(110,205,44,T)+C(80,225,26,D)
meet_art=R(190,40,260,150,W_,6)+f'<path d="M215 165l50-45 45 20 55-65 55 30" fill="none" stroke="{T}" stroke-width="7"/>'+person(110,200,T)+person(530,200,D)+person(240,232,G)+person(400,232,T)+R(70,300,500,34,'#8b6b4a',17)+R(150,334,14,66,D,0)+R(476,334,14,66,D,0)
def art(label,body,bg='#dfe8e6'): return f'<div style="position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:8px;border:1px solid #d9dded">{svg(label,body,bg)}</div>'
def pic(file,label,body,bg='#dfe8e6'):
    return f'<div style="position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:4px">{svg(label+" illustration",body,bg)}<!--IMG:{file}:{label}--></div>'
def product_art(kind):
    base=R(80,50,480,300,W_,10)+R(80,50,480,44,D,10)+C(106,72,6,G)+R(126,67,110,10,L)
    if kind==0: base+=''.join(R(108,118+i*44,424,32,'#eef3f2')+C(130,134+i*44,10,T)+R(154,129+i*44,120,9,D)+R(440,126+i*44,72,16,G if i==2 else L,8) for i in range(5))
    if kind==1: base+=''.join(R(108,120+i*34,200,10,L) for i in range(6))+''.join(R(340+i*40,320-h,26,h,T) for i,h in enumerate([70,120,95,160,135]))+R(108,300,120,30,G)
    if kind==2: base+=''.join(R(108+i*148,114,128,214,'#eef3f2')+R(122+i*148,128,70,9,D)+''.join(R(120+i*148,152+j*54,104,44,W_)+R(130+i*148,164+j*54,70,8,[T,G,D][i]) for j in range(3-i%2)) for i in range(3))
    if kind==3: base+=''.join(C(160+(i%3)*160,160+(i//3)*110,28,[T,G,D][i%3])+R(116+(i%3)*160,200+(i//3)*110,88,10,L) for i in range(6))
    return base
def head2(h): return f'<h2 style="{SERIF};font-size:32px;line-height:1.2;margin-bottom:28px">{h}</h2>'
def band(h,body,bg='#ffffff',i=''): return f'<section{f" id=\"{i}\"" if i else ""} style="background:{bg}"><div data-reveal="" style="{W};padding-top:72px;padding-bottom:72px">{head2(h)}{body}</div></section>\n'
def cols(items,w=280): return f'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min({w}px,100%),1fr));gap:36px 28px">{"".join(items)}</div>'
def item(a,b,top=''): return f'<div class="card">{top}<h3 style="font-size:19px;margin-top:14px">{a}</h3><p style="color:{MUTE}">{b}</p></div>'
prods=[('School ERP','Admissions, fees, attendance and results.'),('Billing and inventory','Invoices, stock and sales reports.'),('CRM','Enquiries, follow-ups and customer history.'),('HR and payroll','Employee records, leave and salary.')]
inds=[('Education','Administration, examinations and online learning.',office_art),('Retail and trade','Billing, stock and online selling.',product_art(1)),('Professional services','Client records, projects and invoicing.',meet_art),('Public sector','Citizen portals, document workflows and reports.',desk_art)]
def hero_art():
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
 f'<div class="hero-art" style="flex:1 1 400px;min-width:0">{hero_art()}</div></div></section>\n'
 '<section class="stats"><div class="in"><div class="it"><b>100+</b><span>Projects delivered</span></div><div class="it"><b>10+</b><span>Years of experience</span></div><div class="it"><b>25+</b><span>Team members</span></div><div class="it"><b>1 day</b><span>Typical first response</span></div><p class="note">Sample figures. Replace them with your own before publishing.</p></div></section>\n')
home+=split('Services',rows(services))
home+=band('Products',cols([item(a,b,art(a+" screen illustration",product_art(n))) for n,(a,b) in enumerate(prods)],240)+f'<p style="margin-top:32px">{btn("View all products","@products")}</p>','#f1f4f3')
home+=band('Industries we serve',cols([item(a,b,art(a+" illustration",c)) for a,b,c in inds],240))
home+=split('Quality and security',rows([('Code review','Changes are reviewed before release.'),('Testing','Features are tested against agreed requirements.'),('Access control','People get only the access their work needs.'),('Backups','Backup and recovery are planned with each deployment.')]),'#ffffff')
home+=split('How we work with clients',rows([('Clear communication','Regular updates and a single point of contact.'),('Estimates agreed upfront','Scope, cost and timeline are settled before work begins.'),('Ownership in writing','Terms for your code and data are set out in the agreement.')]),'#f1f4f3')
pages['Main']=('Home',home)
officeS=band('Our office',cols([pic('office-1.jpg','Office',office_art),pic('office-2.jpg','Workspace',desk_art),pic('office-3.jpg','Meeting room',meet_art)],300),'#ffffff','office')
av=lambda n:svg("Team member placeholder",person(160,150,[T,D,G,T][n]).replace('v-38','v-38'),'#dfe8e6','0 0 320 320')
teamS=band('Our team',cols([f'<div><div style="position:relative;aspect-ratio:1;overflow:hidden;border-radius:4px">{av(n)}<!--IMG:team-{n+1}.jpg:Team member--></div><h3 style="margin-top:12px;font-size:18px">[Name]</h3><p style="color:{MUTE}">[Designation]</p></div>' for n in range(4)],220),'#f1f4f3','team')
pages['About']=('About',top('About us','A software company that aims to be a reliable partner.')+split('Our name',f'<p style="{SERIF};font-size:26px;line-height:1.4">Mitra means friend and Kosh means treasury.</p><p style="margin-top:20px;color:{MUTE}">We aim to be a partner you can rely on, with technical knowledge you can draw from.</p>')+split('What guides us',rows([('Mission','Build dependable software that makes everyday work simpler.'),('Vision','Be a long-term technology partner to the organisations we serve.'),('Values','Honesty, care for users and responsibility for what we deliver.')]),'#f1f4f3')+officeS+teamS)
pages['Industries']=('Industries',top('Industries','Software shaped to the needs of each sector.')+''.join(split(a,f'<div style="max-width:560px">{art(a+" illustration",c)}</div><p style="margin-top:20px;font-size:19px">{b}</p><p style="margin-top:20px">{btn("Discuss your requirement","@contact")}</p>','#f1f4f3' if n%2 else '#ffffff') for n,(a,b,c) in enumerate(inds)))
k_,m_=pages['Services']
pages['Services']=(k_,m_+split('Support and maintenance',rows([('Issue fixing','Problems are logged, prioritised and resolved.'),('Updates','Security and dependency updates.'),('Training','Guidance for your staff on using the system.')]),'#f1f4f3','support'))
pk,pm=pages['Products']
for n,(a,_) in enumerate(prods):
    mark=f'line-height:1.2">{a}</h2>\n<div style="flex:3 1 460px;min-width:0">'
    assert mark in pm; pm=pm.replace(mark,mark+f'<div style="max-width:560px;margin-bottom:22px">{art(a+" screen illustration",product_art(n),"#cfdedb")}</div>')
pages['Products']=(pk,pm)
ck,cm=pages['Careers']
pages['Careers']=(ck,cm+split('Hiring process',rows([('Apply','Send your resume and the role you want.'),('Discussion','A conversation about your experience.'),('Practical task','A short exercise related to the role.'),('Decision','We tell you the outcome.')]),'#f1f4f3')+band('Life at work',cols([art('Workspace illustration',desk_art),art('Team discussion illustration',meet_art)],320)))
order=['Main','About','Services','Industries','Products','Careers','Contact']
pages={k:pages[k] for k in order}

def add(k,html):
    pages[k]=(pages[k][0],pages[k][1]+html)
def faq(items): return ''.join(f'<details style="padding:18px 0;border-bottom:1px solid #d5dddb"><summary style="font-weight:600">{q}</summary><p style="margin-top:8px;color:{MUTE}">{a}</p></details>' for q,a in items)
def article(i,h,paras,points,bg):
    return split(h,''.join(f'<p style="margin-bottom:16px;max-width:680px">{x}</p>' for x in paras)+'<ul style="margin:0;padding-left:20px;max-width:680px">'+''.join(f'<li style="margin-bottom:8px">{x}</li>' for x in points)+'</ul>',bg,i)
arts=[('erp','Does your business need an ERP?',['An ERP brings accounts, stock, people and operations into one system. It helps most when the same information is typed into several places.','It is a change in how people work, so plan it in stages and start with the area that causes the most rework.'],['Reports take days to assemble from spreadsheets','Stock figures disagree between teams','Approvals get lost in messages and email']),
('web-or-app','Website or mobile app first?',['A website is usually the quicker way to be found and to explain what you offer. An app earns its place when people use your service often.'],['Start with a website if new customers need to discover you','Consider an app for frequent use, camera, location or offline work','Check what your current users already do on their phones']),
('data-safety','Keeping business data safe',['Most protection comes from ordinary habits applied consistently.'],['Give each person their own login','Turn on two-step verification where available','Keep backups in a separate place and test restoring them','Remove access when someone leaves']),
('brief','How to write a software requirement',['A short, clear brief leads to better estimates. It does not need technical language.'],['Describe the problem and who faces it','List what users must be able to do','Separate essential features from later ones','Mention existing systems, budget range and deadline'])]
pages['Insights']=('Insights',top('Insights','Practical guidance for planning software.')+split('Articles',''.join(f'<a href="#{i}" style="display:block;padding:14px 0;border-bottom:1px solid #d5dddb;font-weight:600">{h}</a>' for i,h,_,_ in arts))+''.join(article(i,h,a,b,'#f1f4f3' if n%2==0 else '#ffffff') for n,(i,h,a,b) in enumerate(arts)))
pages['Support']=('Support',top('Support','Help with software we build and maintain for you.')
+split('How a request is handled',rows([('Report','Tell us what happened, where, and attach a screenshot.'),('Prioritise','We agree how urgent it is based on its effect on your work.'),('Resolve','We fix, test and release the change.'),('Confirm','You check the result before the request is closed.')]))
+split('Priority levels',rows([('Critical','The system is unavailable or data is at risk.'),('High','An important function fails and there is no workaround.'),('Normal','A fault with a workaround.'),('Request','A new feature or a change.')])+f'<p style="margin-top:20px;color:{MUTE}">Response times are set out in your support agreement.</p>','#f1f4f3')
+split('Questions and answers',faq([('What should I include in a support request?','The screen you were on, what you did, what you expected and what happened.'),('Can support be added to an existing system?','Yes, after we review the code and setup.'),('Is training available?','Training for your staff can be included in the agreement.'),('How are changes charged?','This depends on your agreement. We confirm cost before starting extra work.')])+f'<p style="margin-top:24px">{btn("Contact support","@contact")}</p>'))
pages['Privacy']=('Privacy policy',top('Privacy policy','Draft for legal review before publishing.')
+split('Information we collect','<p>Details you send through our contact form or by email, such as your name, email address and requirement.</p>')
+split('How we use it','<p>To reply to your enquiry and provide the services you ask for. We do not sell your information.</p>','#f1f4f3')
+split('Retention and security','<p>We keep information only as long as needed for these purposes or required by law, and limit who can access it.</p>')
+split('Your choices','<p>You may ask to see, correct or delete your information by writing to [YOUR EMAIL].</p>','#f1f4f3'))
add('Services',split('What you receive',rows([('Requirement document','Agreed scope, users and priorities.'),('Screen designs','Layouts you review before development.'),('Source code','Handed over under the terms of the agreement.'),('User guide','Instructions for your staff.'),('Deployment notes','How the system is hosted and backed up.')]))
+split('Additional services',rows([('UI and UX design','Research, wireframes and visual design.'),('Quality testing','Functional and regression testing.'),('System integration','Connecting payment, messaging and accounting tools.'),('Website maintenance','Content updates, fixes and monitoring.')]),'#f1f4f3'))
add('Industries',split('Typical needs',rows([('Education','Online admissions, fee reminders and result publishing.'),('Retail and trade','Fast billing, low-stock alerts and daily sales summaries.'),('Professional services','Appointment tracking, project status and invoicing.'),('Public sector','Accessible forms, approval trails and records search.')])))
add('Products',split('Getting started',rows([('Demonstration','See the product with your questions in mind.'),('Fit review','We list what works as it is and what needs changes.'),('Setup and data import','Your records are prepared and loaded.'),('Training and launch','Staff learn the system before going live.')])))
add('About',split('How we behave',rows([('We say what we know','Risks and unknowns are raised early.'),('We keep it understandable','Plain language in documents and discussions.'),('We respect your data','Access is limited to what the work requires.')])))
add('Careers',split('Internship learning areas',rows([('Web development','Building and testing real screens.'),('Mobile development','App basics through to release steps.'),('Quality testing','Writing test cases and reporting defects.')]))
+split('Applicant questions',faq([('Can freshers apply?','Eligibility is stated with each opening.'),('What should my resume include?','Skills, projects you built and links to your work.')]),'#f1f4f3'))
add('Contact',split('What happens next',rows([('We read your enquiry','It goes to someone who can assess it.'),('We arrange a discussion','To understand your goals and constraints.'),('We send a proposal','Scope, estimate and timeline in writing.')]),'#f1f4f3'))
add('Main',split('Common questions',faq([('What kind of software do you build?','Web, mobile and business applications.'),('Can you work with our existing system?','Yes, after reviewing it.'),('How do we begin?','Send us your requirement through the contact page.')]),'#f1f4f3')
+band('Insights',cols([item(f'<a href="@insights">{h}</a>',a[0]) for _,h,a,_ in arts[:3]],280)))
order=['Main','About','Services','Industries','Products','Insights','Support','Careers','Contact','Privacy']
pages={k:pages[k] for k in order}

def inp(i,l,t='text'): return f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600">{l}<input id="{i}" type="{t}" style="height:46px;min-width:0;border:1px solid #71817f;border-radius:3px;padding:0 12px;font:inherit"></label>'
add('Careers',split('Apply online',f'<form style="display:flex;flex-direction:column;gap:18px;max-width:560px">{inp("an","Full name")}{inp("ae","Email","email")}{inp("ap","Phone","tel")}<label for="ar" style="display:flex;flex-direction:column;gap:6px;font-weight:600">Role<select id="ar" style="height:46px;border:1px solid #71817f;border-radius:3px;padding:0 8px;font:inherit;background:#ffffff"><option>Full-stack developer</option><option>Mobile app developer</option><option>Internship</option></select></label>{inp("al","Link to resume or portfolio","url")}<p style="color:{MUTE};font-size:14px">We use these details only to assess your application. See our <a href="@privacy" style="text-decoration:underline">privacy policy</a>.</p><button type="button" style="align-self:flex-start;height:48px;padding:0 24px;border:0;border-radius:3px;background:#0f3d3e;color:#ffffff;font:600 16px \'Inter\',sans-serif">Submit application</button></form>',i='apply'))
griev=rows([('Contact person','[NAME AND DESIGNATION]'),('Email','[GRIEVANCE EMAIL]'),('Phone','[GRIEVANCE PHONE]'),('Address','[YOUR REGISTERED ADDRESS]')])
add('Contact',split('Queries and grievances',griev,i='grievance')+split('Other ways to reach us',rows([('WhatsApp','[YOUR WHATSAPP NUMBER]'),('Working hours','[DAYS AND TIMINGS]'),('Social profiles','[LINKEDIN AND OTHER LINKS]'),('Location map','[GOOGLE MAPS LINK]')]),'#f1f4f3'))
def legal(items): return ''.join(split(h,f'<p style="max-width:680px">{b}</p>','#f1f4f3' if n%2 else '#ffffff') for n,(h,b) in enumerate(items))
pages['Privacy']=('Privacy policy',top('Privacy policy','Draft for legal review before publishing.')+legal([
('Who we are','I3 Mitrakosh Infotech Private Limited, [YOUR REGISTERED ADDRESS].'),
('Information we collect','Details you send through our forms or by email: name, email, phone, your requirement and, for job applications, your resume or portfolio link.'),
('Why we use it','To reply to enquiries, provide services you ask for and assess job applications.'),
('Sharing','We do not sell your information. Service providers who help us run our systems: [LIST PROVIDERS]. We may also disclose information where the law requires it.'),
('How long we keep it','Enquiries: [PERIOD]. Job applications: [PERIOD]. Client records: as the agreement and law require.'),
('Cookies and third parties','[STATE ANY COOKIES, ANALYTICS OR ADVERTISING TOOLS]. Fonts load from Google Fonts and the contact page shows a Google map, so your browser contacts Google when you visit.'),
('Your rights and consent','You may ask to access, correct or erase your information, or withdraw consent, by writing to [GRIEVANCE EMAIL].'),
('Grievances','Contact [NAME AND DESIGNATION] at [GRIEVANCE EMAIL].')]))
pages['Terms']=('Terms of use',top('Terms of use','Draft for legal review before publishing.')+legal([
('Using this website','By using this website you agree to these terms. Please do not misuse it or attempt unauthorised access.'),
('Content','Content is for general information and may change. It is not a binding offer.'),
('Ownership','Unless stated otherwise, the content and branding here belong to I3 Mitrakosh Infotech Private Limited.'),
('Services','Any project or product is governed by a separate written agreement.'),
('External links','We are not responsible for the content of other websites.'),
('Liability','To the extent the law allows, we are not liable for loss arising from use of this website.'),
('Governing law','These terms are governed by the laws of India. Courts at [CITY] have jurisdiction.')]))
order=order+['Terms']
pages={k:pages[k] for k in order}
hidden=('Privacy','Terms')

ADDR='123 Sample Street, Sample City 000000, India'
DUMMY={'[YOUR CIN]':'U00000XX0000PTC000000','[YOUR ADDRESS]':ADDR,'[YOUR REGISTERED ADDRESS]':ADDR,'[YOUR EMAIL]':'info@example.com','[YOUR PHONE]':'+91 00000 00000','[YOUR WHATSAPP NUMBER]':'+91 00000 00000','[YOUR CAREERS EMAIL]':'careers@example.com','[NAME AND DESIGNATION]':'Sample Person, Grievance Officer','[GRIEVANCE EMAIL]':'grievance@example.com','[GRIEVANCE PHONE]':'+91 00000 00000','[DAYS AND TIMINGS]':'Monday to Friday, 10:00 am to 6:00 pm','[LINKEDIN AND OTHER LINKS]':'linkedin.com/company/example','[GOOGLE MAPS LINK]':'maps.example.com/office','[CITY]':'Sample City','[LIST PROVIDERS]':'Sample Hosting Provider and Sample Email Provider','[STATE ANY COOKIES, ANALYTICS OR ADVERTISING TOOLS]':'This sample text assumes no cookies, analytics or advertising tools.','[Location and experience required]':'Sample City, 1 to 3 years of experience','[Duration and eligibility]':'6 months, final-year students and recent graduates'}
PERIODS=['12 months','6 months']
add('Products',split('Sample projects',rows([('Sample project: school portal','Illustrative example. A school needed online fee records; a web portal was planned for staff and parents.'),('Sample project: stock system','Illustrative example. A trader needed accurate stock; billing and inventory were planned as one system.'),('Sample project: field app','Illustrative example. A service team needed visit reports; a mobile app was planned.')]),i='samples'))
def fill(h):
    for p in PERIODS: h=h.replace('[PERIOD]',p,1)
    for a,b in DUMMY.items(): h=h.replace(a,b)
    for n,w in enumerate(['One','Two','Three','Four']):
        h=h.replace('[Name]',f'Team Member {w}',1).replace('[Designation]',['Director','Project Manager','Software Developer','UI Designer'][n],1)
    return h

def P(d,c,w=6): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
code=R(90,60,460,280,D,12)+C(116,84,6,G)+C(138,84,6,T)+''.join(R(120+[0,28,56,56,28,0,28,56][i],112+i*27,[130,220,180,240,120,90,260,150][i],10,[G,W_,T,L,T,G,L,W_][i],5) for i in range(8))
web=product_art(1)
phone=R(235,30,170,340,D,26)+R(247,60,146,278,W_,6)+R(262,76,116,60,T)+''.join(R(262,150+i*44,116,34,'#eef3f2')+C(280,167+i*44,9,[G,T,D][i%3])+R(298,162+i*44,66,9,L) for i in range(4))+C(320,355,7,L)
flow=P('M170 110H320V200H470M320 200V300H170',T)+''.join(R(x,y,140,70,W_,8)+R(x+20,y+20,80,10,D)+R(x+20,y+40,100,9,L) for x,y in [(60,75),(250,165),(440,165),(60,265)])+C(320,110,12,G)
cloud=f'<path d="M200 230a62 62 0 0 1 12-123a90 90 0 0 1 172-8a68 68 0 0 1 48 131z" fill="{W_}"/>'+P('M320 230V280M210 280H430M210 280V300M430 280V300',T)+''.join(R(x,300,110,56,D,6)+C(x+22,328,7,G)+R(x+42,323,48,9,L) for x in [155,265,375])
data=R(70,60,230,280,W_,10)+C(185,180,75,L)+f'<path d="M185 180V105A75 75 0 0 1 252 214Z" fill="{G}"/>'+R(115,285,140,12,D)+R(330,60,240,280,W_,10)+P('M355 290L395 230L435 250L485 160L545 120',T)+''.join(C(x,y,8,D) for x,y in [(395,230),(435,250),(485,160),(545,120)])
shield=f'<path d="M320 55L450 105V200Q450 300 320 355Q190 300 190 200V105Z" fill="{D}"/>'+P('M265 200L305 240L385 155',G,18)
support=person(200,170,T)+P('M165 150a35 35 0 0 1 70 0',D,9)+R(158,142,14,28,D)+R(228,142,14,28,D)+R(330,90,230,80,W_,14)+R(352,114,150,11,D)+R(352,138,110,10,L)+R(300,200,230,80,G,14)+R(322,224,160,11,D)+R(322,248,100,10,W_)+R(60,300,520,16,'#8b6b4a')
place=R(60,50,520,300,W_,10)+P('M60 150H580M60 270H580M200 50V350M430 50V350',L,16)+P('M90 320L250 220L380 250L540 90',T,8)+f'<path d="M320 90c-40 0-62 30-62 62c0 45 62 100 62 100s62-55 62-100c0-32-22-62-62-62z" fill="{G}"/>'+C(320,150,22,D)
learn=R(170,90,300,190,D,10)+R(184,104,272,162,W_,4)+f'<path d="M290 150L370 185L290 220Z" fill="{G}"/>'+R(130,282,380,14,'#8fa8a4',7)+person(90,200,T)+person(550,200,D)
def tiles(h,items,bg='#ffffff'): return band(h,cols([item(a,b,art(a+' illustration',c)) for a,b,c in items],300),bg)
add('Services',tiles('Services in detail',[('Custom software','We start from your process, list the users and build screens around their daily tasks.',flow),('Web development','Responsive sites and portals that work on phones, tablets and desktops.',web),('Mobile apps','Apps planned for real conditions, including small screens and weak networks.',phone),('Cloud and DevOps','Repeatable deployment, monitoring and a tested backup plan.',cloud),('AI and data','Reports and assistants built on your own records, with people checking important decisions.',data),('Quality engineering','Reviews and tests that catch problems before your users do.',code)],'#f1f4f3'))
add('Main',tiles('Why software projects with us stay clear',[('Planned flow','Requirements are written down and agreed before building.',flow),('Careful code','Work is reviewed and tested in small steps.',code),('Protected data','Access and backups are considered from the start.',shield)]))
add('Products',tiles('Works where your team works',[('On the desktop','Detailed screens for office staff.',screen),('On the phone','Quick actions and approvals on the move.',phone),('In the cloud','Access from your branches with managed backups.',cloud)],'#f1f4f3')+split('Common features',rows([('User roles','Each person sees what their job needs.'),('Reports','Filter and export your records.'),('Notifications','Reminders for dues, approvals and follow-ups.'),('Data import','Bring in existing spreadsheet records.')])))
add('Support',tiles('Ways we help',[('Help with issues','Report a problem and follow it to resolution.',support),('Training','Sessions for staff using the system.',learn),('Monitoring and security','Checks on availability, updates and access.',shield)]))
add('Careers',tiles('Learn and grow',[('Mentored work','New joiners work with guidance on real tasks.',meet_art),('Skill building','Time to learn the tools a project needs.',learn),('Good code habits','Reviews help everyone improve.',code)]))
add('Contact',band('Find us',f'<div style="max-width:720px">{art("Illustrated map with a location marker",place)}</div><p style="margin-top:16px;color:{MUTE}">Illustration only. Add your office map link above.</p>'))
add('About',tiles('What we work on',[('Business systems','Tools for daily operations.',screen),('Mobile experiences','Services in your customer\'s hand.',phone),('Data and insight','Records turned into useful reports.',data)]))
add('Industries',tiles('More sectors',[('Healthcare clinics','Appointments, records and billing.',phone),('Logistics','Dispatch, tracking and delivery proof.',place),('Manufacturing','Orders, production stages and stock.',flow)]))
# a picture for every article
_k,_m=pages['Insights']
for i,pict in zip(['erp','web-or-app','data-safety','brief'],[flow,phone,shield,code]):
    a=_m.index(f'<section id="{i}"'); b=_m.index('<div style="flex:3 1 460px;min-width:0">',a)+len('<div style="flex:3 1 460px;min-width:0">')
    _m=_m[:b]+f'<div style="max-width:520px;margin-bottom:20px">{art("Article illustration",pict,"#cfdedb")}</div>'+_m[b:]
pages['Insights']=(_k,_m)
extra=[('tech','Choosing a technology partner',['Look for clear communication and a written scope more than a long list of tools.'],['Ask who will work on your project','Agree who owns the code and data','Ask how support works after launch'],meet_art),('migrate','Moving from spreadsheets to software',['A careful move protects your records and your staff time.'],['Clean duplicate and outdated rows first','Try the import with a small sample','Run old and new side by side for a short period'],data)]
pages['Insights']=(_k,pages['Insights'][1]+''.join(article(i,h,a,b,'#f1f4f3' if n==0 else '#ffffff').replace('<div style="flex:3 1 460px;min-width:0">',f'<div style="flex:3 1 460px;min-width:0"><div style="max-width:520px;margin-bottom:20px">{art("Article illustration",c,"#cfdedb")}</div>',1) for n,(i,h,a,b,c) in enumerate(extra)))
_k,_m=pages['Services']
a_=_m.index('>Services in detail</h2>'); a_=_m.rindex('<section',0,a_); b_=_m.index('</section>\n',a_)+11
det=_m[a_:b_]; _m=_m[:a_]+_m[b_:]; c_=_m.index('</section>\n')+11
pages['Services']=(_k,_m[:c_]+det+_m[c_:])

def ic(d): return f'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f3d3e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:-5px;margin-right:10px"><path d="{d}"/></svg>'
I={'code':'M8 7l-5 5 5 5M16 7l5 5-5 5','web':'M3 5h18v14H3zM3 9h18','phone':'M7 3h10v18H7zM11 18h2','grid':'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z','cloud':'M7 18a4 4 0 010-8 6 6 0 0111.5 1.5A3.3 3.3 0 0118 18z','chart':'M4 4v16h16M8 16v-4M12 16V8M16 16v-6','mail':'M3 6h18v12H3zM3 7l9 7 9-7','call':'M5 4h4l2 5-3 2a11 11 0 005 5l2-3 5 2v4c-9 2-17-6-15-15z','pin':'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 8v4M10 10h4','clock':'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2','user':'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-5 4-7 8-7s8 2 8 7','chat':'M4 5h16v11H9l-5 4z','shield':'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4','check':'M5 12l5 5 9-10','doc':'M6 3h8l4 4v14H6zM9 12h6M9 16h6','link':'M10 14l4-4M8 12l-3 3a3.5 3.5 0 005 5l3-3M16 12l3-3a3.5 3.5 0 00-5-5l-3 3'}
ICONS={'Custom software':'code','Web development':'web','Mobile apps':'phone','ERP and automation':'grid','Cloud and DevOps':'cloud','AI and data':'chart','Web':'web','Backend':'code','Mobile':'phone','Data and cloud':'cloud','Clear communication':'chat','Estimates agreed upfront':'doc','Ownership in writing':'check','Code review':'code','Testing':'check','Access control':'shield','Backups':'cloud','WhatsApp':'chat','Working hours':'clock','Social profiles':'link','Location map':'pin','Contact person':'user','Email':'mail','Phone':'call','Address':'pin','Requirement document':'doc','Screen designs':'web','Source code':'code','User guide':'doc','Deployment notes':'cloud','Issue fixing':'check','Updates':'cloud','Training':'user','User roles':'user','Reports':'chart','Notifications':'chat','Data import':'doc','UI and UX design':'web','Quality testing':'check','System integration':'link','Website maintenance':'grid','Mission':'check','Vision':'chart','Values':'shield'}
def icons(h):
    for t,k in ICONS.items(): h=h.replace(f'font-size:18px;font-weight:600">{t}</h3>',f'font-size:18px;font-weight:600">{ic(I[k])}{t}</h3>')
    for t,k in [('Email: ','mail'),('Phone: ','call'),('Registered office: ','pin')]: h=h.replace(f'<p>{t}',f'<p style="margin-bottom:10px">{ic(I[k])}{t}')
    return h
def check(n,v): return f'<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" name="{n}" value="{v}" style="width:20px;height:20px;accent-color:#0f3d3e">{v}</label>'
BTN="align-self:flex-start;height:48px;padding:0 24px;border:0;border-radius:3px;background:#0f3d3e;color:#ffffff;font:600 16px 'Inter',sans-serif;cursor:pointer"
add('Services',split('Project planner',f'<form data-mail="info@example.com" data-subject="Project requirement" style="display:flex;flex-direction:column;gap:18px"><fieldset style="border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 28px"><legend style="font-weight:600;padding:0">What do you need?</legend>{"".join(check("Need",v) for v in ["Website","Mobile app","Business software","Cloud setup","Support"])}</fieldset><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">When do you want to start?<select name="Start" style="height:46px;max-width:320px;font:inherit;background:#ffffff"><option>Within a month</option><option>In 1 to 3 months</option><option>Just exploring</option></select></label><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Short description<textarea name="Description" rows="4" style="font:inherit;padding:10px"></textarea></label><button type="button" style="{BTN}">Prepare email</button></form>',i='planner'))
MAPQ='123+Sample+Street,+India'
mapblock=band('Office location',f'<!--MAP--><div style="max-width:720px">{art("Illustrated office location map",place)}</div><!--/MAP--><p style="margin-top:16px">{ic(I["pin"])}{ADDR}</p><p style="margin-top:12px"><a href="https://www.google.com/maps/search/?api=1&query={MAPQ}" target="_blank" rel="noopener" style="font-weight:600;text-decoration:underline">Open in Google Maps</a></p>',i='map')
_k,_m=pages['Contact']
a_=_m.index('>Find us</h2>'); a_=_m.rindex('<section',0,a_); b_=_m.index('</section>\n',a_)+11
pages['Contact']=(_k,_m[:a_]+mapblock+_m[b_:])
add('Support',split('Raise a support request',f'<form data-mail="info@example.com" data-subject="Support request" style="display:flex;flex-direction:column;gap:18px;max-width:560px">{inp("sn","Your name")}{inp("sp","Product or project")}<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Priority<select name="Priority" style="height:46px;font:inherit;background:#ffffff"><option>Normal</option><option>High</option><option>Critical</option><option>Request</option></select></label><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">What happened?<textarea name="Details" rows="4" style="font:inherit;padding:10px"></textarea></label><button type="button" style="{BTN}">Prepare email</button></form>',i='ticket'))

def cut(k,h):
    t,m=pages[k]; a=m.index('>'+h+'</h2>'); a=m.rindex('<section',0,a); b=m.index('</section>\n',a)+11
    sec=m[a:b]; pages[k]=(t,m[:a]+m[b:]); return sec
def move(k,h,before=None):
    sec=cut(k,h); t,m=pages[k]
    if before is None: pages[k]=(t,m+sec)
    else:
        a=m.index('>'+before+'</h2>'); a=m.rindex('<section',0,a); pages[k]=(t,m[:a]+sec+m[a:])
cut('Main','Why software projects with us stay clear'); cut('Main','Common questions')
cut('About','What we work on'); cut('Products','Sample projects'); cut('Careers','Life at work')
cut('Services','Support and maintenance')
move('Services','Services in detail','Project stages'); cut('Services','What we do') if False else None
move('Services','Additional services','Technology'); move('Services','What you receive','Technology'); move('Services','Common questions')
def stripe(m):
    import re
    n=[0]
    def f(x):
        n[0]+=1
        return x.group(1)+('#ffffff' if n[0]%2 else '#f4f6f6')+x.group(3)
    return re.sub(r'(<section(?: id="[\w-]+")? style="background:)(#ffffff|#f1f4f3)(")',f,m)
for k in list(pages):
    if k!='Main': pages[k]=(pages[k][0],stripe(pages[k][1]))

NAVY='#14407a';TINTS=['#f7f8fa','#f7f8fa','#f7f8fa']
THEME={k:(NAVY,'#eaf1fb') for k in ['Main','About','Services','Products','Industries','Insights','Support','Careers','Contact','Privacy','Terms','Clients','Work']}
MULTI=['#14407a','#14407a','#14407a']
def colour(h,k):
    import re
    a,t=THEME[k]
    h=re.sub(r'<section style="background:#0f3d3e;color:#ffffff">(<div[^>]*><h1 style=")(.*?)color:#d3e0de',lambda m:f'<section style="background:#f7f8fa;border-bottom:1px solid #d9dde5">{m[1]}color:{NAVY};{m[2]}color:#33404f',h,count=1,flags=re.S)
    h=re.sub(r'<section style="background:#0f3d3e;color:#ffffff">(<div[^>]*><h2 [^>]*>Have a project in mind\?</h2>)<a ([^>]*?)style="[^"]*">Contact us</a>',lambda m:f'<section style="background:#f7f8fa;color:{NAVY};border-top:1px solid #d9dde5">{m[1]}<a {m[2]}style="display:inline-block;border:2px solid {NAVY};color:{NAVY};padding:11px 24px;border-radius:3px;font-weight:600">Contact us</a>',h)
    n=[0]
    def band_(m):
        c=TINTS[n[0]%3]; n[0]+=1; return m[1]+c
    h=re.sub(r'(<section(?: id="[\w-]+")? style="background:)(?:#f1f4f3|#f4f6f6)(?=")',band_,h)
    n=[0]
    def icon(m):
        c=MULTI[n[0]%3]; n[0]+=1; return m[1]+c+m[2]
    h=re.sub(r'(<svg width="22" height="22"[^>]*?stroke=")#0f3d3e(")',icon,h)
    for old,new_ in [('#0f3d3e',NAVY),('#3f7a75','#0d7a6e'),('#0a2b2c','#0c2547'),('#24494a','#2a4a78'),('#dfe8e6','#f3f5f8'),('#cfdedb','#ffffff'),('#eef3f2','#f1f5fb'),('#c3d4d1','#cfdaea'),('#d3e0de','#dbe5f3'),('#d6a444','#f08a24'),('#b8862b','#e8730c')]:
        h=h.replace(old,new_)
    h=h.replace('background:#14407a;color:#ffffff;padding:13px 24px;border-radius:3px;font-weight:600','background:#ffffff;color:#14407a;border:2px solid #14407a;padding:11px 24px;border-radius:3px;font-weight:600')
    h=h.replace('border:0;border-radius:3px;background:#14407a;color:#ffffff;font:600 16px','border:2px solid #14407a;border-radius:3px;background:#ffffff;color:#14407a;font:600 16px')
    return h

def ins(k,before,html):
    t,m=pages[k]; a=m.index('>'+before+'</h2>'); a=m.rindex('<section',0,a); pages[k]=(t,m[:a]+html+m[a:])
def feature(h,p,pts,pic,flip=False,bg='#ffffff'):
    img=f'<div class="card" style="flex:1 1 380px;min-width:0">{art(h+" illustration",pic)}</div>'
    txt=f'<div style="flex:1 1 380px;min-width:0"><h2 style="{SERIF};font-size:32px;line-height:1.2">{h}</h2><p style="margin-top:14px;color:{MUTE};font-size:18px">{p}</p><ul style="margin:18px 0 0;padding:0;list-style:none">'+''.join(f'<li style="padding:8px 0">{ic(I["check"])}{x}</li>' for x in pts)+'</ul></div>'
    return f'<section style="background:{bg}"><div data-reveal="" style="{W};padding-top:64px;padding-bottom:64px;display:flex;flex-wrap:wrap;gap:40px 64px;align-items:center">{txt+img if flip else img+txt}</div></section>\n'
def circ(d): return f'<div style="width:48px;height:48px;border:1px solid #d9dde5;border-radius:50%;display:flex;align-items:center;justify-content:center">{ic(d).replace("margin-right:10px","margin:0")}</div>'
kanban=''.join(R(70+i*180,60,160,280,'#eef3fa',10)+R(84+i*180,76,80,10,D)+''.join(R(84+i*180,104+j*62,132,50,W_,6)+R(94+i*180,116+j*62,70,8,[T,G,D][(i+j)%3])+R(94+i*180,132+j*62,100,7,L) for j in range(3-i%2)) for i in range(3))
checklist=R(150,50,340,300,W_,12)+''.join(R(180,90+i*60,28,28,[T,T,T,G][i],6)+R(226,98+i*60,200,12,L) for i in range(4))+P('M186 104l6 7 12-14',W_,4)+P('M186 164l6 7 12-14',W_,4)+P('M186 224l6 7 12-14',W_,4)
calendar=R(110,60,420,280,W_,12)+R(110,60,420,60,D,12)+''.join(R(140+(i%5)*76,150+(i//5)*54,56,36,[L,L,G,L,T][i%5],6) for i in range(15))
G1='#f1f4f3'
ins('Main','Industries we serve',feature('Business software that fits how you work','We design the screens around the people who use them every day.',['Screens planned with your staff','Roles and permissions for each person','Reports you can filter and export'],screen)+feature('Apps your customers can use','Simple mobile apps for orders, bookings, updates and support.',['Android and iOS versions','Notifications and status updates','Short, clear screens for quick tasks'],phone,True,G1)+feature('Reliable hosting and backups','We plan where the system runs and how it is restored if something fails.',['Managed hosting and monitoring','Regular backups, with restore tests','Updates scheduled with your team'],cloud))
ins('Main','Insights',band('Get started in three steps',cols([item('Tell us what you need','Share your requirement through the contact page.',circ(I['chat'])),item('Review the plan','Receive scope, estimate and timeline in writing.',circ(I['doc'])),item('Start building','Follow progress through regular demonstrations.',circ(I['code']))],280),G1))
ins('About','Our office',feature('Our approach','Good software starts with understanding the work it supports.',['Listen first, then propose','Agree scope before building','Review progress together'],flow,False,G1)+band('Who we help',cols([item('Business owners','Clear costs, schedules and ownership.',circ(I['user'])),item('Managers','Reports and workflows that save time.',circ(I['chart'])),item('Staff and customers','Screens that are quick to learn.',circ(I['phone']))],280)))
ins('Services','Project stages',feature('Design before development','You see and approve the screens before coding starts, which avoids surprises later.',['Wireframes and clickable layouts','Feedback rounds with your team','A scope you have already seen'],web))
ins('Services','Engagement models',feature('Testing before release','Every release is checked against what we agreed.',['Test cases written from your requirements','Fixes verified before handover','Notes on what changed'],checklist,True,G1))
ins('Services','Project planner',feature('Progress you can see','Work is split into small tasks, with regular demonstrations.',['Short work cycles','A shared task board','Regular status updates'],kanban))
ins('Services','Common questions',split('Pricing and contracts',faq([('How is cost decided?','From scope, effort and the engagement model you choose.'),('Is there a written agreement?','Yes. Scope, schedule, ownership and support are written down.'),('Can we change scope later?','Changes are discussed, estimated and approved before work starts.'),('How do payments work?','Payment stages are agreed in the proposal.')])))
ins('Products','Getting started',feature('Built for daily use','Fast screens, clear labels and sensible defaults.',['Search and filters on every list','Print and export options','Works on desktop and mobile'],screen)+feature('Data you can trust','Records are protected and recoverable.',['Role based access','Activity history','Scheduled backups'],shield,True,G1))
add('Industries',feature('Understanding your sector','Each sector has its own rules, vocabulary and busy periods. We learn them first.',['Interviews with the people doing the work','Review of current forms and reports','Software that follows your terms'],meet_art,False,G1)+feature('Planned around your calendar','Admission seasons, financial year ends and festive sales shape when software can change.',['Releases timed around peak periods','Training before go-live','Support during busy weeks'],calendar,True))
ins('Support','Raise a support request',feature('Help when you need it','A clear route from problem to fix.',['One place to report issues','Priority based handling','Confirmation when it is resolved'],support,False,G1)+split('Service hours',rows([('Working hours','Monday to Friday, 10:00 am to 6:00 pm'),('Response','Times are set out in your support agreement'),('Out of hours','Critical issues, if included in your agreement')])))
ins('Careers','Apply online',feature('Learn by building real software','New team members work on genuine tasks with a mentor beside them.',['Guided first projects','Code reviews that teach','Time for learning new tools'],learn,False,G1)+split('Working here (sample, edit to match your policy)',rows([('Learning','Time and support to learn new tools.'),('Mentoring','A senior colleague for each new joiner.'),('Planning','Realistic schedules agreed with the team.'),('Recognition','Good work is noticed and shared.')])))
ins('Contact','Queries and grievances',split('Before you write',rows([('What to include','What you want to build, who will use it and when you need it.'),('Existing systems','Tell us what you use today so we can plan the move.'),('Budget range','A rough range helps us suggest the right approach.')]),'#f1f4f3'))
_k,_m=pages['Insights']
more=[('cost','Estimating a software project',['Estimates improve when requirements are clear, so a short discovery stage is worth the time.'],['List must-have and later features','Agree who approves changes','Ask what the estimate includes'],kanban),('testing','Why testing matters',['Software that is tested before release saves users from avoidable problems.'],['Test the main journeys first','Check on real phones and browsers','Keep a record of fixed issues'],checklist)]
pages['Insights']=(_k,_m+''.join(article(i,h,a,b,'#f1f4f3' if n==0 else '#ffffff').replace('<div style="flex:3 1 460px;min-width:0">',f'<div style="flex:3 1 460px;min-width:0"><div style="max-width:520px;margin-bottom:20px">{art("Article illustration",c,"#cfdedb")}</div>',1) for n,(i,h,a,b,c) in enumerate(more)))


bots=R(120,60,400,280,W_,12)+R(120,60,400,50,D,12)+''.join(R(150,130+i*52,[210,250,170][i],34,[L,T,L][i],17)+C(500-0,147+i*52,0,L) for i in range(3))+C(150,85,10,G)+R(172,79,120,12,L)
crm=R(80,50,480,300,W_,12)+''.join(R(110+i*150,80,130,200,'#eef3fa',8)+R(122+i*150,96,60,9,[D,T,G][i])+''.join(R(122+i*150,124+j*48,106,36,W_,5)+R(130+i*150,134+j*48,60,7,L)+R(130+i*150,146+j*48,80,6,L) for j in range(3-i%2)) for i in range(3))+R(110,300,340,10,L,5)
erp=R(70,50,500,300,W_,12)+R(70,50,500,44,D,12)+''.join(R(95+(i%3)*160,120+(i//3)*100,140,80,'#eef3fa',8)+R(107+(i%3)*160,134+(i//3)*100,50,8,[D,T,G][i%3])+R(107+(i%3)*160,156+(i//3)*100,90,14,[T,G,D][i%3])+R(107+(i%3)*160,182+(i//3)*100,110,6,L) for i in range(6))
mod=[('ERP','Stock, billing, accounts, HR and purchase in one connected system.','grid'),('CRM','Leads, follow-ups, customer history and sales pipeline in one place.','user'),('AI automation','Assistants and workflows that handle repeated tasks and answer common queries.','chart')]
ICONS.update({'ERP systems':'grid','CRM systems':'user','AI automation':'chart'})
home=band('ERP, CRM and AI automation',f'<p style="max-width:640px;color:{MUTE};margin:-12px 0 28px">Software that connects your departments and removes repeated manual work.</p>'+cols([item('ERP systems','Stock, billing, accounts, HR and purchase in one connected system.',circ(I['grid'])),item('CRM systems','Leads, follow-ups and customer history, so no enquiry is missed.',circ(I['user'])),item('AI automation','Assistants and workflows for repeated tasks, reports and common queries.',circ(I['chart']))],280),'#f1f4f3','erp-crm-ai')
ins('Main','Industries we serve',home)
ins('Services','Project stages',band('ERP, CRM and AI automation',f'<p style="max-width:640px;color:{MUTE};margin:-12px 0 28px">Three connected areas we build most often for growing businesses.</p>','#ffffff','erp-crm-ai')+feature('ERP: one system for daily operations','Replace separate spreadsheets with a single, connected system.',['Stock, purchase, billing and accounts','Staff, attendance and payroll records','Approvals and reports for management'],erp,False,G1)+feature('CRM: never lose a customer enquiry','Keep every lead and conversation where your whole team can see it.',['Lead capture from website and calls','Follow-up reminders and task lists','Customer history and sales pipeline'],crm,True)+feature('AI automation: less repeated work','Use AI where it saves time, with a person checking important results.',['Chat assistants for common questions','Automatic data entry from documents','Summaries and reports prepared for review'],bots,False,G1)+split('Before we start',rows([('Process review','We map the work you want to automate.'),('Pilot','A small trial before wider rollout.'),('Human check','Important outputs stay under staff approval.')])))

ICONS.update({'Clear communication ':'chat'})
why=band('Why work with us',cols([item('Plain-language planning','Scope, cost and timeline written in words you can check.',circ(I['doc'])),item('Built with your staff','Screens reviewed by the people who will use them.',circ(I['user'])),item('Secure by default','Roles, access control and backups planned from day one.',circ(I['shield'])),item('Regular demonstrations','See working software every cycle, not only at the end.',circ(I['code'])),item('Ownership in writing','You own the source code and data, as agreed in the contract.',circ(I['check'])),item('Support after launch','Fixes, updates and training under a clear support plan.',circ(I['chat']))],280),'#ffffff')
chips=lambda xs:'<div style="display:flex;flex-wrap:wrap;gap:10px">'+''.join(f'<span class="chip" style="border:1px solid #d9dde5;border-radius:999px;padding:7px 16px;font-size:15px;background:#ffffff">{x}</span>' for x in xs)+'</div>'
tech=band('Technology we use',f'<p style="max-width:640px;color:{MUTE};margin:-12px 0 24px">Mainstream, well supported tools, so your system is easy to maintain.</p>'+chips(['React','Next.js','TypeScript','Node.js','NestJS','Python','React Native','Expo','PostgreSQL','MySQL','Docker','AWS','Linux','Git'])+f'<div style="height:16px"></div>',G1,'tech')
ins('Main','Industries we serve',why)
ins('Main','Quality and security',tech)
ins('About','Our office',band('Our journey (sample, edit with your dates)',cols([item('Founded','Company registered and first project started.',circ(I['check'])),item('First product','Our first ready-made software released to customers.',circ(I['doc'])),item('Growing team','Developers, designers and support staff joined.',circ(I['user'])),item('Today','Web, mobile, ERP, CRM and AI automation projects.',circ(I['chart']))],240),'#ffffff'))
ICONS.update({'Genuine only':'check','With permission':'doc','Unedited':'chat','Responses':'user'})
TAG='<span style="display:inline-block;align-self:flex-start;border:1px solid #71817f;color:#4d5b5a;font-size:12px;padding:2px 8px;border-radius:3px">Sample</span>'
QUOTES=[('The team explained every step in plain language and delivered on the dates we agreed.','Sample Person One','Principal, Sample School'),('Our billing and stock records are now in one place, and reports no longer take days.','Sample Person Two','Owner, Sample Trading Company'),('Support requests were acknowledged quickly and fixed with clear notes.','Sample Person Three','Manager, Sample Services Firm')]
def qcard(q,n,r): return f'<figure class="quote" style="margin:0;border:1px solid #d9dde5;border-radius:8px;padding:28px;display:flex;flex-direction:column;gap:14px;background:#ffffff">{TAG}<blockquote style="margin:0;font-size:18px;line-height:1.5">“{q}”</blockquote><figcaption><strong>{n}</strong><br><span style="color:{MUTE}">{r}</span></figcaption></figure>'
def ctile(n): return f'<div class="quote" style="border:1px solid #d9dde5;border-radius:8px;height:88px;display:flex;align-items:center;justify-content:center;color:#6b7776;font-weight:600;background:#ffffff">Sample Client {n}</div>'
note=f'<p style="margin-bottom:24px;color:{MUTE};max-width:680px">These are sample entries to show the layout. Replace them with real clients and genuine feedback, used with permission.</p>'
clients_sec=band('Our clients',note+cols([ctile(n) for n in range(1,9)],200),'#ffffff','clients')
tests_sec=band('What clients say',cols([qcard(*q) for q in QUOTES],300),'#f1f4f3','testimonials')
sel=lambda n,l,o:f'<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">{l}<select name="{n}" style="height:46px;font:inherit;background:#ffffff">'+''.join(f'<option>{x}</option>' for x in o)+'</select></label>'
fb=f'<form data-mail="info@example.com" data-subject="Client feedback" style="display:flex;flex-direction:column;gap:18px;max-width:560px">{inp("fn","Your name")}{inp("fp","Project or service")}{sel("Rating","How was your experience?",["Excellent","Good","Average","Needs improvement"])}<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Your feedback<textarea name="Feedback" rows="5" style="font:inherit;padding:10px"></textarea></label><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" name="Consent" value="Yes" style="width:20px;height:20px;accent-color:#14407a">You may publish my feedback</label><button type="button" style="{BTN}">Prepare email</button></form>'
pages['Clients']=('Clients',top('Clients and reviews','What our clients say about working with us.')+clients_sec+tests_sec
+split('Share your feedback',fb,i='feedback')
+split('How we publish reviews',rows([('Genuine only','Only feedback from real clients appears here.'),('With permission','Names and companies are shown only with written consent.'),('Unedited','Quotes may be shortened but are never reworded.'),('Responses','We reply to feedback, including critical comments.')]),'#f1f4f3'))
ins('Main','Get started in three steps',band('Trusted by',note+cols([ctile(n) for n in range(1,5)],200),'#ffffff')+band('What clients say',cols([qcard(*q) for q in QUOTES],300)+f'<p style="margin-top:28px">{btn("Read more feedback","@clients")}</p>','#f1f4f3'))
order.insert(order.index('Products')+1,'Clients')
pages={k:pages[k] for k in order}

def case(h,items,pic,flip=False,bg='#ffffff'):
    img=f'<div class="card" style="flex:1 1 380px;min-width:0">{art(h+" illustration",pic)}</div>'
    txt=f'<div style="flex:1 1 380px;min-width:0">{TAG}<h2 style="{SERIF};font-size:28px;line-height:1.2;margin:12px 0 8px">{h}</h2>{rows(items)}</div>'
    return f'<section style="background:{bg}"><div data-reveal="" style="{W};padding-top:64px;padding-bottom:64px;display:flex;flex-wrap:wrap;gap:40px 64px;align-items:center">{txt+img if flip else img+txt}</div></section>\n'
pages['Work']=('Case studies',top('Case studies','How we approach real projects.')+split('About these examples',f'<p style="max-width:640px;color:{MUTE}">These sample case studies show the format. Replace them with real projects, and publish a client\'s name only with their permission.</p>')
+case('School fee and admissions portal',[('Challenge','Fee records and admissions were kept in separate spreadsheets.'),('Approach','One web portal for staff and parents, delivered in stages.'),('Result','[Add your measured result here]')],screen,False,'#f1f4f3')
+case('Stock and billing system',[('Challenge','Stock figures and invoices disagreed between branches.'),('Approach','A single system for billing, stock and daily reports.'),('Result','[Add your measured result here]')],web,True)
+case('Field visit app',[('Challenge','Visit reports were written on paper and entered later.'),('Approach','A mobile app that works with a weak network.'),('Result','[Add your measured result here]')],phone,False,'#f1f4f3'))
def plan(n,pts): return f'<div class="quote" style="border:1px solid #d9dde5;border-radius:8px;padding:28px;background:#ffffff">{TAG}<h3 style="margin-top:12px;font-size:20px">{n}</h3><ul style="margin:14px 0 0;padding:0;list-style:none">'+''.join(f'<li style="padding:6px 0">{ic(I["check"])}{x}</li>' for x in pts)+'</ul></div>'
ins('Support','Raise a support request',band('Support plans',f'<p style="margin-bottom:24px;color:{MUTE}">Sample plans to show the layout. Set the real terms in your agreement.</p>'+cols([plan('Basic',['Issue fixing','Email support']),plan('Standard',['Issue fixing','Updates','Monthly review']),plan('Extended',['Priority handling','Updates','Monthly review','Training sessions'])],260)))
ins('Main','Insights',split('Common questions',faq([('What kind of software do you build?','Web, mobile and business applications.'),('Can you work with our existing system?','Yes, after reviewing it.'),('How do we begin?','Send us your requirement through the contact page.')]),'#f1f4f3'))
ins('Industries','Understanding your sector',split('Records and approvals',rows([('Access records','Who changed what, and when.'),('Approvals','Multi-step sign-off where your rules require it.'),('Archiving','Keeping records for as long as you need them.')])))
_k,_m=pages['Insights']
more2=[('cloud','Cloud hosting in plain language',['Cloud hosting means renting computing capacity instead of owning servers.'],['Choose a region close to your users','Plan backups and test restoring them','Review monthly usage'],cloud),('ux','Designing software people enjoy using',['Software feels easy when each screen has one clear job.'],['Watch real users try a prototype','Remove steps that are not needed','Use the words your staff already use'],screen)]
pages['Insights']=(_k,_m+''.join(article(i,h,a,b,'#f1f4f3' if n==0 else '#ffffff').replace('<div style="flex:3 1 460px;min-width:0">',f'<div style="flex:3 1 460px;min-width:0"><div style="max-width:520px;margin-bottom:20px">{art("Article illustration",c,"#cfdedb")}</div>',1) for n,(i,h,a,b,c) in enumerate(more2)))
order.insert(order.index('Clients')+1,'Work')
pages={k:pages[k] for k in order}
names={'Main':'index','Work':'case-studies','Clients':'clients','Terms':'terms','Insights':'insights','Support':'support','Privacy':'privacy','About':'about','Industries':'industries','Services':'services','Products':'products','Careers':'careers','Contact':'contact'}
JS=r'''const hd = root.querySelector('header.top'); if (hd) { const f = () => hd.classList.toggle('scrolled', window.scrollY > 10); window.addEventListener('scroll', f, { passive: true }); f(); }
const qd = root.querySelector('#qd'), qc = root.querySelector('#qcount'); if (qd && qc) qd.addEventListener('input', () => { qc.textContent = qd.value.length + ' / 1000'; });
(function (root) {
  if (!root || root.__ui) return; root.__ui = 1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  var ICON = {
    success: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#0d7a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M15 27l8 8 14-16"/></svg>',
    error: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#c2570a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M18 18l16 16M34 18L18 34"/></svg>',
    question: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#14407a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M20 21a6 6 0 1 1 8 5.6c-1.4.7-2 1.6-2 3.4M26 36v.5"/></svg>'
  };
  var lastFocus = null;
  function lock(on) { document.body.style.overflow = on ? 'hidden' : ''; }
  function alertBox(o) {
    return new Promise(function (res) {
      var ov = mk('<div class="sw-ov" role="alertdialog" aria-modal="true"><div class="sw-box" style="text-align:center">' + (ICON[o.type] || '') + '<h2 class="sw-t"></h2><p class="sw-p"></p><div class="sw-b"></div></div></div>');
      ov.querySelector('.sw-t').textContent = o.title || '';
      ov.querySelector('.sw-p').textContent = o.text || '';
      var bar = ov.querySelector('.sw-b');
      function done(v) { ov.remove(); if (!root.querySelector('.sw-ov:not([hidden])')) lock(false); res(v); }
      function add(label, v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', function () { done(v); }); bar.appendChild(b); return b; }
      var ok = add(o.confirm || 'OK', true);
      if (o.cancel) add(o.cancel, false);
      ov.addEventListener('click', function (e) { if (e.target === ov) done(false); });
      ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') done(false); });
      root.appendChild(ov); lock(true); ok.focus();
    });
  }
  function toast(msg) {
    var t = mk('<div class="sw-toast" role="status"></div>'); t.textContent = msg; root.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 400); }, 3200);
  }
  function mailto(form, subject, to) {
    var lines = [];
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      if (!el.value) return;
      var label = el.getAttribute('data-label') || el.name || (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.id;
      lines.push(label + ': ' + el.value);
    });
    try { window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')); } catch (e) {}
  }
  var apiMeta = document.querySelector('meta[name="i3-api"]');
  function collect(form) {
    var o = {};
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      if (['file', 'submit', 'button', 'hidden'].indexOf(el.type) > -1 || !(el.value || '').trim()) return;
      var label = el.getAttribute('data-label') || el.name || (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.id;
      o[label] = el.value.trim();
    });
    return o;
  }
  var capMeta = document.querySelector('meta[name="i3-captcha"]');
  function askCaptcha(retry) {
    return fetch(capMeta.content).then(function (r) { return r.json(); }).then(function (c) {
      return new Promise(function (res) {
        var ov = mk('<div class="sw-ov" role="alertdialog" aria-modal="true"><div class="sw-box" style="text-align:center">' + ICON.question + '<h2 class="sw-t">Quick check</h2><p class="sw-p"></p><input type="text" inputmode="numeric" maxlength="3" aria-label="Your answer" style="max-width:140px;text-align:center;border:1px solid #b5bdc9;border-radius:6px;padding:10px;font:inherit;margin-bottom:18px"><div class="sw-b"></div></div></div>');
        ov.querySelector('.sw-p').textContent = (retry ? 'That was not right. ' : 'To stop spam, please answer: ') + c.q;
        var inp = ov.querySelector('input'), bar = ov.querySelector('.sw-b');
        function done(v) { ov.remove(); if (!root.querySelector('.sw-ov:not([hidden])')) lock(false); res(v); }
        var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Continue'; go.addEventListener('click', function () { if (inp.value.trim()) done({ token: c.token, answer: inp.value.trim() }); else inp.focus(); });
        var no = document.createElement('button'); no.type = 'button'; no.textContent = 'Cancel'; no.addEventListener('click', function () { done(null); });
        bar.appendChild(no); bar.appendChild(go);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } if (e.key === 'Escape') done(null); });
        root.appendChild(ov); lock(true); inp.focus();
      });
    });
  }
  function send(form, kind, subject, to, cap, tries) {
    var body = { kind: kind, subject: subject, fields: collect(form) };
    if (cap) body.captcha = cap;
    return fetch(apiMeta.content, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      if (r.ok) return 'api';
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (j.captcha && tries < 3) return askCaptcha(true).then(function (c2) { return c2 ? send(form, kind, subject, to, c2, tries + 1) : 'cancel'; });
        if (r.status === 400) { return alertBox({ type: 'error', title: 'Could not send', text: j.error || 'Please check the form.' }).then(function () { return 'cancel'; }); }
        throw new Error('server');
      });
    });
  }
  function deliver(form, kind, subject, to) {
    if (!apiMeta) { mailto(form, subject, to); return Promise.resolve('mail'); }
    var first = capMeta ? askCaptcha(false) : Promise.resolve(undefined);
    return first.then(function (cap) {
      if (cap === null) return 'cancel';
      return send(form, kind, subject, to, cap, 0);
    }).catch(function () { mailto(form, subject, to); return 'mail'; });
  }
  function okText(how, what) { return how === 'api' ? 'Thank you. We have received your ' + what + ' and will reply soon.' : 'Your email app should open with the details filled in. Press Send to deliver them.'; }
  function check(form, need) {
    var bad = null;
    form.querySelectorAll('input, select, textarea').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      var v = (el.value || '').trim(), req = need && need.indexOf(el.id) > -1;
      var msg = null;
      if (req && !v) msg = 'Please fill in "' + (el.getAttribute('data-label') || el.id) + '".';
      else if (el.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'That email address does not look right. Check it and try again.';
      if (msg && !bad) bad = { el: el, msg: msg };
      if (msg) el.setAttribute('aria-invalid', 'true');
    });
    return bad;
  }
  function shake(box) { if (reduce || !box.animate) return; box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 350 }); }
  var modal = root.querySelector('#quote-modal'), qf = root.querySelector('#quote-form');
  function dirty() { var d = false; qf.querySelectorAll('input, textarea').forEach(function (e) { if (e.value) d = true; }); return d; }
  function openQ(e) { if (e) e.preventDefault(); if (!modal) return; lastFocus = document.activeElement; modal.hidden = false; lock(true); var f = qf.querySelector('input'); if (f) f.focus(); }
  function closeQ(force) {
    if (!modal || modal.hidden) return;
    function hide() { modal.hidden = true; lock(false); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    if (!force && dirty()) alertBox({ type: 'question', title: 'Discard this request?', text: 'What you typed will be cleared.', confirm: 'Yes, discard', cancel: 'Keep editing' }).then(function (ok) { if (ok) { qf.reset(); hide(); } });
    else hide();
  }
  root.querySelectorAll('[data-quote]').forEach(function (a) { a.addEventListener('click', openQ); });
  root.querySelectorAll('[data-close-quote]').forEach(function (b) { b.addEventListener('click', function () { closeQ(false); }); });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeQ(false); });
    modal.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.querySelector('.sw-ov[role=alertdialog]')) closeQ(false); });
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = check(qf, ['qn', 'qe', 'qd']);
      if (bad) { shake(modal.firstChild); alertBox({ type: 'error', title: 'Something is missing', text: bad.msg }).then(function () { bad.el.focus(); }); return; }
      deliver(qf, 'quote', 'Quote request', 'info@example.com').then(function (how) {
        if (how === 'cancel') return;
        alertBox({ type: 'success', title: how === 'api' ? 'Request sent' : 'Request ready', text: okText(how, 'request') }).then(function () { qf.reset(); closeQ(true); toast(how === 'api' ? 'Quote request sent' : 'Quote request prepared'); });
      });
    });
  }
  root.querySelectorAll('form[data-mail]').forEach(function (form) {
    function go(e) {
      e.preventDefault();
      var any = false; form.querySelectorAll('textarea, input').forEach(function (x) { if (['checkbox','radio','file','submit','button','hidden'].indexOf(x.type) < 0 && (x.value || '').trim()) any = true; });
      var bad = check(form, []);
      if (!any) bad = { el: form.querySelector('input'), msg: 'The form is empty. Fill in at least a few details first.' };
      if (bad) { alertBox({ type: 'error', title: 'Check the form', text: bad.msg }).then(function () { if (bad.el) bad.el.focus(); }); return; }
      var subj = form.dataset.subject || 'Website form';
      deliver(form, subj.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') || 'form', subj, form.dataset.mail).then(function (how) {
        if (how === 'cancel') return;
        alertBox({ type: 'success', title: how === 'api' ? 'Sent' : 'Email prepared', text: okText(how, 'message') });
      });
    }
    form.addEventListener('submit', go);
    var b = form.querySelector('button'); if (b) b.addEventListener('click', go);
  });
  window.i3Alert = alertBox; window.i3Toast = toast;
})(root);

const tt = root && root.querySelector('#totop'); if (tt) { tt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); window.addEventListener('scroll', () => tt.classList.toggle('on', window.scrollY > 600), { passive: true }); }
if (!root || !window.IntersectionObserver || !Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const bar = root.querySelector('#progress');
if (bar) { const upd = () => { const h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; }; window.addEventListener('scroll', upd, { passive: true }); upd(); }
const map = new Map();
const io = new IntersectionObserver((list) => list.forEach((e) => { const a = map.get(e.target); if (a && e.isIntersecting) { a.play(); io.unobserve(e.target); } }), { threshold: 0.12 });
const reg = (el, frames, opts) => { if (map.has(el)) return; const a = el.animate(frames, Object.assign({ easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }, opts)); a.pause(); a.onfinish = () => a.cancel(); map.set(el, a); io.observe(el); };
const idx = (el) => Array.prototype.indexOf.call(el.parentNode.children, el);
root.querySelectorAll('main > section:first-child h1, main > section:first-child p, main > section:first-child a').forEach((el, i) => reg(el, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 120 * i }));
root.querySelectorAll('main > section:first-child .card').forEach((el) => reg(el, [{ opacity: 0, transform: 'scale(.92) translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 300 }));
root.querySelectorAll('[data-reveal]').forEach((el) => reg(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 600 }));
root.querySelectorAll('.card, .quote').forEach((el) => { const side = el.getAttribute('style') && el.getAttribute('style').indexOf('flex:1 1 380px') > -1; const i = idx(el); if (side) reg(el, [{ opacity: 0, transform: 'translateX(' + (i === 0 ? '-56px' : '56px') + ')' }, { opacity: 1, transform: 'none' }], { duration: 900 }); else reg(el, [{ opacity: 0, transform: 'translateY(30px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: (i % 4) * 100 }); });
root.querySelectorAll('.chip').forEach((el, i) => reg(el, [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 45 }));
root.querySelectorAll('.row').forEach((el) => reg(el, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: (idx(el) % 6) * 70 }));
root.querySelectorAll('summary, li').forEach((el) => { if (el.closest('main')) reg(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: (idx(el) % 5) * 60 }); });
root.querySelectorAll('main section h2').forEach((h) => { if (h.querySelector('.h-ul') || h.closest('section') === root.querySelector('main > section')) return; const u = document.createElement('span'); u.className = 'h-ul'; h.appendChild(u); reg(u, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: 250 }); });
root.querySelectorAll('.card > svg, .row svg, .quote svg').forEach((el) => { if (el.getAttribute('viewBox') === '0 0 640 400') return; reg(el, [{ opacity: 0, transform: 'scale(.4) rotate(-20deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.6,.5,1)', delay: 150 }); });
const hc = root.querySelector('main > section:first-child .card');
if (hc) { hc.style.animation = 'floaty 6s ease-in-out 1.6s infinite'; }
const hs = root.querySelector('main > section:first-child');
if (hs) { window.addEventListener('scroll', () => { const y = Math.min(window.scrollY, 600); hs.style.backgroundPosition = '0 ' + (y * 0.25) + 'px'; }, { passive: true }); }
root.querySelectorAll('main > section:nth-of-type(n+2) img, main .card > div').forEach((el) => { if (map.has(el)) return; reg(el, [{ clipPath: 'inset(0 0 100% 0)', opacity: 0.2 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 900, delay: 120 }); });'''
LOGO='<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="6" fill="#0f3d3e"/><path d="M11 20h6v18h-6zM21 20h6v18h-6zM31 20h6v18h-6z" fill="#ffffff"/><path d="M24 6l5 5-5 5-5-5z" fill="#d6a444"/></svg>'
font='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&family=Sora:wght@600;700&display=swap">'
def page(k,web):
    t,main=pages[k]
    L=lambda n:(names[n]+'.html') if web else n+'.dc.html'
    nav=''.join(f'<a href="{L(n)}"{" aria-current=\"page\"" if n==k else ""} style="padding:12px 0;font-weight:500;color:#14201f;border-bottom:2px solid {"#b8862b" if n==k else "transparent"}">{pages[n][0]}</a>' for n in order if n not in hidden)
    main_nav=''.join(f'<a href="{L(n)}"{" aria-current=\"page\"" if n==k else ""} style="padding:12px 0;font-weight:500;color:#14201f;border-bottom:2px solid {"#b8862b" if n==k else "transparent"}">{pages[n][0]}</a>' for n in ['Main','About','Services','Products','Industries'])+f'<a href="{L("Contact")}" style="padding:12px 0;font-weight:500;color:#14201f;border-bottom:2px solid {"#e8730c" if k=="Contact" else "transparent"}">Contact us</a><a href="#quote" data-quote="" style="border:2px solid #14407a;color:#14407a;font-weight:600;margin-left:6px">Get a quote</a>'
    navm=nav.replace('padding:12px 0','padding:12px 4px')
    cta='' if k=='Contact' else f'<section style="background:#0f3d3e;color:#ffffff"><div style="{W};padding-top:48px;padding-bottom:48px;display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:center"><h2 style="{SERIF};font-size:28px">Have a project in mind?</h2>{btn("Contact us","@contact","#ffffff","#0f3d3e")}</div></section>'
    float_=f'<a class="float" href="{L("Contact")}" style="background:#d6a444;color:#14201f;padding:12px 18px;border-radius:3px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.25)">Send enquiry</a>'
    foot=lambda h,l:f'<nav aria-label="{h}" style="flex:1 1 140px;display:flex;flex-direction:column;align-items:flex-start"><p style="font-weight:600;color:#ffffff;margin-bottom:6px">{h}</p>'+''.join(f'<a href="{L(n)}" style="color:#d3e0de;padding:7px 0">{pages[n][0]}</a>' for n in l)+'</nav>'
    html=f'''<div id="site" REF style="font-family:'Inter',sans-serif;color:#14201f;background:#ffffff;line-height:1.6"><div id="progress" aria-hidden="true" style="position:fixed;top:0;left:0;height:3px;width:100%;background:#e8730c;transform:scaleX(0);transform-origin:0 0;z-index:10"></div><button id="totop" type="button" aria-label="Back to top"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>
<div style="background:#0a2b2c;color:#d3e0de;font-size:13px"><div style="{W};display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 24px"><p style="padding:8px 0">info@example.com<span style="margin-left:20px">+91 00000 00000</span></p><nav aria-label="Secondary" style="display:flex;gap:20px"><a href="{L('Clients')}" style="color:#ffffff;padding:8px 0">Clients</a><a href="{L('Insights')}" style="color:#ffffff;padding:8px 0">Insights</a><a href="{L('Support')}" style="color:#ffffff;padding:8px 0">Support</a><a href="{L('Careers')}" style="color:#ffffff;padding:8px 0">Careers</a></nav></div></div>
<header class="top" style="background:#ffffff;border-bottom:1px solid #d5dddb"><div style="{W};padding-top:14px;padding-bottom:8px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
<a href="{L('Main')}" style="color:#0f3d3e;display:flex;align-items:center;gap:12px">{LOGO}<span><span style="display:block;{SERIF};font-size:23px;line-height:1.2">I3 Mitrakosh Infotech</span><span style="display:block;font-size:12px;color:{MUTE}">Private Limited</span></span></a>
<nav aria-label="Main" class="wide">{main_nav}</nav><details class="narrow"><summary style="padding:12px 0;font-weight:600">Menu</summary><nav aria-label="Mobile" style="display:flex;flex-direction:column;align-items:flex-start">{navm}</nav></details></div></header>
<main>{main}</main>{cta}
<footer style="background:#0a2b2c;color:#d3e0de;font-size:14px"><div style="{W};padding-top:56px;padding-bottom:32px;display:flex;flex-wrap:wrap;gap:36px"><div style="flex:2 1 280px"><p style="font-weight:600;color:#ffffff;font-size:17px">I3 Mitrakosh Infotech Private Limited</p><p style="margin-top:10px">123 Sample Street, Sample City 000000, India</p><p>info@example.com</p><p>+91 00000 00000</p></div>{foot("Company",["About","Clients","Work","Careers","Insights","Contact"])}{foot("Offerings",["Services","Products","Industries","Support"])}{foot("Legal",["Privacy","Terms"])}</div><div style="{W};padding-top:18px;padding-bottom:28px;border-top:1px solid #24494a;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><p>© 2026 I3 Mitrakosh Infotech Private Limited. CIN: U00000XX0000PTC000000</p><p>Preview with sample contact, team and company data</p></div></footer></div>'''
    for n in names: html=html.replace('@'+names[n]+'"',L(n)+'"')
    import re
    html=re.sub(r'<!--IMG:([^:]+):([^>]*?)-->',lambda m:f'<img src="images/{m[1]}" alt="{m[2]}" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' if web else '',html)
    html=icons(fill(html))
    if web:
        import re
        html=re.sub(r'<!--MAP-->.*?<!--/MAP-->',lambda m:f'<iframe title="Office location map" src="https://maps.google.com/maps?q={MAPQ}&output=embed" loading="lazy" style="width:100%;max-width:720px;height:360px;border:0"></iframe>',html,flags=re.S)
        html=html.replace('>Send enquiry</button>','>Prepare email</button>').replace('>Submit application</button>','>Prepare email</button>')
        for b_ in ['Contact','Careers']:
            if k==b_: html=html.replace('<form ',f'<form data-mail="{"info" if b_=="Contact" else "careers"}@example.com" data-subject="{"Website enquiry" if b_=="Contact" else "Job application"}" ')
    html=colour(html,k)
    import re as _re
    sel_=lambda i,l,o:f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600">{l}<select id="{i}" data-label="{l}" style="height:46px;border:1px solid #71817f;border-radius:3px;padding:0 10px;font:inherit;background:#ffffff"><option value="">Choose</option>'+''.join(f'<option>{x}</option>' for x in o)+'</select></label>'
    fld=lambda i,l,t='text',req=False,ph='',ac='':f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px"><span>{l}{" <span style=\'color:#c2570a\'>*</span>" if req else ""}</span><input id="{i}" type="{t}" data-label="{l}" placeholder="{ph}" autocomplete="{ac}" style="height:46px;min-width:0;border:1px solid #b5bdc9;border-radius:6px;padding:0 12px;font:inherit;font-weight:400"></label>'
    sel_=lambda i,l,o:f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">{l}<select id="{i}" data-label="{l}" style="height:46px;border:1px solid #b5bdc9;border-radius:6px;padding:0 10px;font:inherit;font-weight:400;background:#ffffff">'+''.join(f'<option>{x}</option>' for x in o)+'</select></label>'
    chips_=''.join(f'<label class="qs"><input type="radio" name="Service" data-label="Service" value="{x}"><span>{x}</span></label>' for x in ["Custom software","Website","Mobile app","ERP","CRM","AI automation","Support","Not sure yet"])
    step=lambda n,t,d:f'<li style="display:flex;gap:12px;padding:10px 0"><span style="flex:none;width:28px;height:28px;border:1px solid #14407a;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#14407a">{n}</span><span><b style="display:block;font-size:15px">{t}</b><span style="color:#4d5b5a;font-size:14px">{d}</span></span></li>'
    modal=('<div id="quote-modal" class="sw-ov" hidden role="dialog" aria-modal="true" aria-labelledby="qt"><div class="sw-box qbox"><button type="button" class="sw-x" data-close-quote aria-label="Close">&times;</button>'
     '<aside class="qside"><h3 style="font-family:Sora,Inter,sans-serif;font-size:20px;margin-bottom:6px">What happens next</h3><p style="color:#4d5b5a;font-size:14px">A clear, written response, with no obligation.</p><ol style="list-style:none;margin:14px 0 22px;padding:0">'
     +step(1,"We read your request","A senior team member reviews the details.")+step(2,"We reply in writing","Scope, estimate and timeline, usually within two working days (sample, edit as needed).")+step(3,"We discuss and refine","A short call to agree the plan before any work starts.")+
     '</ol><div style="border-top:1px solid #d9dde5;padding-top:16px;font-size:14px"><b>Prefer to talk?</b><p style="color:#4d5b5a;margin-top:4px">+91 00000 00000<br>info@example.com<br>Monday to Friday, 10:00 am to 6:00 pm</p></div></aside>'
     '<div class="qmain"><h2 id="qt" class="sw-t" style="margin:0 0 4px">Request a quote</h2><p style="color:#4d5b5a;margin-bottom:18px;font-size:15px">Fields marked <span style="color:#c2570a">*</span> are required.</p>'
     '<form id="quote-form" novalidate style="display:flex;flex-direction:column;gap:16px">'
     '<div class="qgrid">'+fld("qn","Name","text",True,"Your full name","name")+fld("qe","Email","email",True,"you@company.com","email")+fld("qp","Phone","tel",False,"Optional","tel")+fld("qc","Company","text",False,"Optional","organization")+'</div>'
     '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:14px;margin-bottom:8px">What do you need?</legend><div style="display:flex;flex-wrap:wrap;gap:8px">'+chips_+'</div></fieldset>'
     '<div class="qgrid">'+sel_("qb","Budget range",["Not decided","Below 1 lakh","1 to 5 lakh","5 to 15 lakh","Above 15 lakh"])+sel_("qt2","Timeline",["Flexible","Within 1 month","1 to 3 months","3 to 6 months"])+'</div>'
     '<label for="qd" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px"><span>Project details <span style="color:#c2570a">*</span></span><textarea id="qd" data-label="Details" maxlength="1000" rows="4" placeholder="What should the software do, and who will use it?" style="border:1px solid #b5bdc9;border-radius:6px;padding:10px 12px;font:inherit;font-weight:400;resize:vertical"></textarea><span id="qcount" style="font-weight:400;font-size:12px;color:#71817f;align-self:flex-end">0 / 1000</span></label>'
     '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between"><button type="submit">Prepare email</button><span style="font-size:12px;color:#71817f;max-width:300px">We use these details only to reply to your request. See our <a href="'+L('Privacy')+'" style="text-decoration:underline">privacy policy</a>.</span></div></form></div></div></div>')
    BL={'Services':('Six areas we cover end to end, from first sketch to long-term support.',1),'Quality and security':('How we keep every release dependable.',0),'How we work with clients':('What you can expect from the first call.',0),'Support and maintenance':('Help that continues after launch.',0)}
    def _sh(m):
        rest,t=m[1],m[2]; b=BL.get(t); extra=''
        if b: extra='<p class="blurb">'+b[0]+'</p>'+('<a class="more" href="#quote" data-quote="">Request a quote</a>' if b[1] else '')
        return '<div class="sh" style="flex:1 1 260px"><h2 style="'+rest+'">'+t+'</h2>'+extra+'</div>'
    html=_re.sub(r'<h2 style="flex:1 1 260px;([^"]*)">([^<]+)</h2>',_sh,html)
    html=html.replace('width:48px;height:48px;border:1px solid #d9dde5;border-radius:50%','width:52px;height:52px;background:#eaf1fb;border-radius:14px')
    html=html.replace('<div id="progress"',modal+'<div id="progress"',1)
    html=html.replace('<nav aria-label="Secondary" style="display:flex;gap:20px">','<nav aria-label="Secondary" style="display:flex;gap:20px"><a href="#quote" data-quote="" style="color:#ffffff;padding:8px 0">Request a quote</a>',1)
    html=_re.sub(r'(Have a project in mind\?</h2>.*?Contact us</a>)',lambda m:m[1]+'<a href="#quote" data-quote="" style="display:inline-block;border:2px solid #14407a;color:#14407a;padding:11px 24px;border-radius:3px;font-weight:600;margin-left:12px">Request a quote</a>',html,count=1,flags=_re.S)
    title=f'{t} | I3 Mitrakosh Infotech Private Limited'
    if web: return f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="{t} - I3 Mitrakosh Infotech Private Limited: web, mobile and business software development.">\n<title>{title}</title>\n<link rel="icon" href="logo.svg" type="image/svg+xml">\n{font}\n<style>{CSS}</style>\n</head>\n<body>\n{html.replace(" REF","")}\n<script>(function(){{const root=document.getElementById("site");\n{JS}\n}})();</script>\n<script src="forms.js"></script>\n</body>\n</html>\n'
    return f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>{title}</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n{font}\n<style>{CSS}</style>\n</helmet>\n{html.replace(" REF"," ref=\"{{ setRoot }}\"")}\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{{"$preview":{{"width":1280,"height":{H[k]}}}}}\'>\nclass Component extends DCLogic {{\nsetRoot = (el) => {{ this.root = el; }};\ncomponentDidMount() {{ const root = this.root;\n{JS}\n}}\nrenderVals() {{ return {{ setRoot: this.setRoot }}; }}\n}}\n</script>\n</body>\n</html>\n'
H={'Work': 2794, 'Clients': 3160, 'Main': 9174, 'About': 4365, 'Services': 9751, 'Industries': 5857, 'Products': 6516, 'Insights': 8021, 'Support': 5048, 'Careers': 4650, 'Contact': 3744, 'Privacy': 2678, 'Terms': 2476}
os.makedirs('web',exist_ok=True)
for k in names:
    open(f'web/{names[k]}.html','w').write(page(k,True)); open(f'site/project/{k}.dc.html','w').write(page(k,False))
c=json.load(open('site/project/canvas.json'))
c['boards']={k+'.dc.html':{'x':i*1360,'y':0,'w':1280,'h':H[k],'title':pages[k][0],'expand':'fill','is_interactive':True} for i,k in enumerate(order)}
c['order']=list(c['boards'])
json.dump(c,open('site/project/canvas.json','w'))

open('web/logo.svg','w').write(LOGO.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
os.makedirs('web/images',exist_ok=True)
open('web/images/README.txt','w').write('Put your photos in this folder with these exact names:\noffice-1.jpg, office-2.jpg, office-3.jpg\nteam-1.jpg, team-2.jpg, team-3.jpg, team-4.jpg\nNames and designations: edit [Name] and [Designation] in about.html.\n')

x=page('Main',True)
a=x.index('<main>')+6; b=x.index('<footer')
nf=x[:a]+top('Page not found','The page you asked for does not exist.')+f'<div style="{W};padding-top:48px;padding-bottom:48px">{btn("Go to home page","index.html")}</div></main>'+x[b:]
open('web/404.html','w').write(nf.replace('<title>Home |','<title>Page not found |'))

open('web/SAMPLE-DATA.txt','w').write('Replace these sample values before publishing:\n'+'\n'.join(sorted(set(DUMMY.values())))+'\nRetention periods: 12 months, 6 months\nTeam Member One to Four, and the three sample projects on products.html\nAlso remove the sample-data note in the footer, and update the top bar and footer contact details.\n')

open('web/forms.js','w').write('''document.querySelectorAll('form').forEach(function (form) {
  var button = form.querySelector('button');
  var to = form.dataset.mail;
  if (!button || !to) return;
  function send() {
    var lines = [];
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'checkbox' && !el.checked) return;
      var label = el.name || (el.closest('label') ? el.closest('label').firstChild.textContent.trim() : el.id);
      lines.push(label + ': ' + el.value);
    });
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(lines.join('\\n'));
  }
  button.addEventListener('click', send);
  form.addEventListener('submit', function (e) { e.preventDefault(); send(); });
});
''')

css=lambda h:h
for k in names:
    for f in [f'web/{names[k]}.html',f'site/project/{k}.dc.html']:
        x=open(f).read().replace('a{color:#0f3d3e','a{color:'+NAVY).replace('#0f3d3e',NAVY).replace('#d6a444','#f08a24').replace('#b8862b','#e8730c'); open(f,'w').write(x)
lg=open('web/logo.svg').read(); open('web/logo.svg','w').write(lg.replace('#0f3d3e',NAVY).replace('#d6a444','#f08a24'))
x=open('web/404.html').read(); open('web/404.html','w').write(x.replace('#0f3d3e',NAVY).replace('#d6a444','#f08a24').replace('#b8862b','#e8730c'))

import glob
vals=sorted(set(DUMMY.values()))+['123+Sample+Street,+India']+['Team Member One','Team Member Two','Team Member Three','Team Member Four']+[f'Sample Client {n}' for n in range(1,9)]+['Sample Person One','Sample Person Two','Sample Person Three','Principal, Sample School','Owner, Sample Trading Company','Manager, Sample Services Firm','Preview with sample contact, team and company data']
open('web/details.txt','w').write('Type your real value after each arrow, then run fill_details.py. Leave blank to keep the sample. Use a single dash to remove the text.\nThe same value can appear in several places; it is replaced everywhere.\n\n'+'\n'.join(v+' => ' for v in vals)+'\n')
open('web/fill_details.py','w').write("""import glob, io\npairs = []\nfor line in io.open('details.txt', encoding='utf-8'):\n    if ' => ' in line:\n        a, b = line.rstrip('\\n').split(' => ', 1)\n        if b.strip():\n            pairs.append((a, '' if b.strip() == '-' else b.strip()))\nfor f in glob.glob('*.html'):\n    s = io.open(f, encoding='utf-8').read()\n    for a, b in pairs:\n        s = s.replace(a, b)\n    io.open(f, 'w', encoding='utf-8').write(s)\nprint('Updated', len(pairs), 'values in the pages')\n""")

open('web/forms.js','w').write('// Form handling, alerts and the quote modal are built into each page.\n')
