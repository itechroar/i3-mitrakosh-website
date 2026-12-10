# Post-processor: replaces the <main> of web/index.html with the advanced home page.
import re, sys
P='web/index.html'
s=open(P,encoding='utf-8').read()
i=s.find('<main'); j=s.find('</main>')
assert i>0 and j>i

def chk(): return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def arrow(): return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def ic(p): return f'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{p}</svg>'
I={
 'code':ic('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
 'web':ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>'),
 'mob':ic('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),
 'erp':ic('<path d="M4 20V10l8-6 8 6v10M9 20v-6h6v6"/>'),
 'cloud':ic('<path d="M7 18a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 18H7z"/>'),
 'ai':ic('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'),
}

hero=f'''<section class="hx-hero"><div class="hx-wrap hx-herogrid">
<div class="hx-copy">
<p class="hx-pill"><span class="hx-dot"></span>Web, mobile and business software from one team</p>
<h1>Software your team will actually use.</h1>
<p class="hx-lead">I3 Mitrakosh Infotech Private Limited designs, builds and supports the systems that run your school, shop, office or service business, and stays with you after launch.</p>
<div class="hx-cta"><a href="#" data-quote class="hx-btn hx-btn-pri">Get a quote</a><a href="services.html" class="hx-btn hx-btn-ghost">Explore our services {arrow()}</a></div>
<ul class="hx-checks"><li>{chk()}Plain-language estimates</li><li>{chk()}Demos every two weeks</li><li>{chk()}Support after launch</li></ul>
</div>
<div class="hx-stage" aria-hidden="true">
<div class="hx-win"><div class="hx-bar"><i></i><i></i><i></i><span>app.sample-school.in / dashboard</span></div>
<div class="hx-body"><aside><b></b><u class="on"></u><u></u><u></u><u></u><u></u></aside>
<div class="hx-main"><div class="hx-kpis"><div><small>Fees collected</small><strong>₹ 18.4 L</strong><em>+12%</em></div><div><small>Attendance</small><strong>96.2%</strong><em>+1.4%</em></div><div><small>Open tasks</small><strong>23</strong><em class="dn">-5</em></div></div>
<div class="hx-chart"><svg viewBox="0 0 420 130" preserveAspectRatio="none"><defs><linearGradient id="hxg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8730c" stop-opacity=".35"/><stop offset="1" stop-color="#e8730c" stop-opacity="0"/></linearGradient></defs><path d="M0 100 C40 90 60 70 100 74 S160 98 200 62 S270 30 310 48 S380 20 420 10 V130 H0Z" fill="url(#hxg)"/><path class="hx-line" d="M0 100 C40 90 60 70 100 74 S160 98 200 62 S270 30 310 48 S380 20 420 10" fill="none" stroke="#e8730c" stroke-width="2.5" stroke-linecap="round"/></svg></div>
<div class="hx-rows"><p><span></span><b>Admission form 2041</b><em>Approved</em></p><p><span></span><b>Invoice INV-0381</b><em>Paid</em></p><p><span></span><b>Parent query #118</b><em class="wait">Open</em></p></div></div></div></div>
<div class="hx-phone"><div class="hx-notch"></div><small>Today</small><strong>3 new orders</strong><div class="hx-bars"><i style="height:38%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:80%"></i><i style="height:66%"></i><i style="height:92%"></i></div></div>
<div class="hx-toast"><span>{chk()}</span><div><b>Backup completed</b><small>Nightly, encrypted</small></div></div>
</div></div></section>'''

logos=''.join(f'<span class="hx-logo"><svg width="22" height="22" viewBox="0 0 22 22"><{g} fill="currentColor"/></svg>{n}</span>' for g,n in [
 ('circle cx="11" cy="11" r="9"','Sample School'),('rect x="2" y="2" width="18" height="18" rx="4"','Sample Trading'),('path d="M11 1l10 18H1z"','Sample Clinic'),('rect x="2" y="6" width="18" height="10" rx="5"','Sample Logistics'),('path d="M11 1l9 5v10l-9 5-9-5V6z"','Sample Retail')])
strip=f'<section class="hx-strip"><div class="hx-wrap"><p>Sample client names shown for layout. Replace with real clients, used with permission.</p><div class="hx-logos">{logos}</div></div></section>'

def tile(cls,icon,t,d,extra=''):
    return f'<a href="services.html" class="hx-tile {cls}"><span class="hx-ico">{icon}</span><h3>{t}</h3><p>{d}</p>{extra}<span class="hx-more">Learn more {arrow()}</span></a>'
services=f'''<section class="hx-sec"><div class="hx-wrap"><div class="hx-head"><h2>Everything a growing business needs, built to fit</h2><p>From the first screen to the monthly health check, one team looks after your software.</p></div>
<div class="hx-bento">
{tile('big',I['code'],'Custom software','Tools designed around your own process, so staff stop working around the software.','<div class="hx-mini"><i></i><i></i><i></i><i></i></div>')}
{tile('',I['web'],'Web development','Fast, secure websites and portals that are easy to update.')}
{tile('',I['mob'],'Mobile apps','Android and iOS apps your customers and field staff use daily.')}
{tile('',I['erp'],'ERP and automation','Billing, stock, HR and reports in one connected system.')}
{tile('',I['cloud'],'Cloud and DevOps','Reliable hosting, monitoring and tested backups.')}
{tile('wide',I['ai'],'AI and data','Practical automation: document reading, smart search and reports that write themselves, added where it saves real time.')}
</div></div></section>'''

def panel(n,title,desc,pts,mock):
    li=''.join(f'<li>{chk()}{p}</li>' for p in pts)
    return f'<div class="hx-panel" role="tabpanel" id="hxp{n}" {"" if n==0 else "hidden"}><div class="hx-ptext"><h3>{title}</h3><p>{desc}</p><ul class="hx-checks dark">{li}</ul><a href="products.html" class="hx-link">See product details {arrow()}</a></div><div class="hx-pmock" aria-hidden="true">{mock}</div></div>'
def rows(items): return ''.join(f'<p><span></span><b>{a}</b><em>{b}</em></p>' for a,b in items)
def kp(items): return '<div class="hx-kpis">'+''.join(f'<div><small>{a}</small><strong>{b}</strong></div>' for a,b in items)+'</div>'
tabs=[('School ERP','School ERP','Admissions, fees, attendance, exams and parent communication in a single system.',['Online admission and fee receipts','Attendance with parent alerts','Report cards in a few clicks'],kp([('Students','1,240'),('Fees due','₹ 2.1 L'),('Present','96%')])+'<div class="hx-rows">'+rows([('Class 8-A fee reminder','Sent'),('Exam schedule term 2','Draft'),('Transport route 4','Active')])+'</div>'),
('Billing and inventory','Billing and inventory','GST-ready invoices, live stock and supplier records for shops and distributors.',['Invoices, quotes and credit notes','Low-stock alerts and purchase orders','Daily and monthly sales reports'],kp([('Sales today','₹ 74,300'),('Items','3,180'),('Low stock','14')])+'<div class="hx-rows">'+rows([('INV-0381 Sample Traders','Paid'),('PO-0112 Supplier','Sent'),('INV-0382 Walk-in','Paid')])+'</div>'),
('CRM','CRM','Track every enquiry from first call to repeat order, with follow-ups nobody forgets.',['Lead pipeline with reminders','Call, email and visit history','Targets and team reports'],kp([('New leads','48'),('Won','11'),('Follow-ups','9')])+'<div class="hx-pipe"><i style="--h:40%">New</i><i style="--h:64%">Talking</i><i style="--h:48%">Quoted</i><i style="--h:26%">Won</i></div>'),
('HR and payroll','HR and payroll','Employee records, leave, attendance and payslips, plus the exit process through to final documents.',['Leave and attendance rules','Payslips on the employee portal','Exit documents and clearance'],kp([('Employees','86'),('On leave','4'),('Payroll','Ready')])+'<div class="hx-rows">'+rows([('Payslip Nov 2026','Released'),('Leave request #77','Pending'),('Exit clearance','In progress')])+'</div>')]
tb=''.join(f'<button role="tab" aria-selected="{"true" if k==0 else "false"}" aria-controls="hxp{k}" data-hxt="{k}">{t[0]}</button>' for k,t in enumerate(tabs))
pn=''.join(panel(k,t[1],t[2],t[3],t[4]) for k,t in enumerate(tabs))
products=f'<section class="hx-sec hx-alt"><div class="hx-wrap"><div class="hx-head"><h2>Ready-to-run products, tailored to you</h2><p>Start from software that already works, then adjust it to your forms, fees and rules.</p></div><div class="hx-tabs" role="tablist">{tb}</div><div class="hx-panels">{pn}</div></div></section>'

numbers='''<section class="hx-nums"><div class="hx-wrap hx-numgrid"><div><strong data-n="100" data-s="+">100+</strong><span>Projects delivered</span></div><div><strong data-n="10" data-s="+">10+</strong><span>Years of experience</span></div><div><strong data-n="25" data-s="+">25+</strong><span>Team members</span></div><div><strong>1 day</strong><span>Typical first response</span></div></div><p class="hx-note hx-wrap">Sample figures. Replace with your own before publishing.</p></section>'''

steps=[('Discover','We listen, map how your team works today and write down what the software must do.'),('Plan','You get a fixed scope, timeline and price in plain language before any build starts.'),('Build','Short cycles with a working demo every two weeks, so you steer as it grows.'),('Launch and support','Training, data migration, monitoring and a named person to call afterwards.')]
tl=''.join(f'<li><span class="hx-num">{k+1}</span><h3>{a}</h3><p>{b}</p></li>' for k,(a,b) in enumerate(steps))
process=f'<section class="hx-sec"><div class="hx-wrap"><div class="hx-head"><h2>How a project runs</h2><p>Four stages, each with something you can see and approve.</p></div><ol class="hx-steps">{tl}</ol></div></section>'

cs=[('Education','Admissions moved online','72%','less time on fee follow-up','Sample School'),('Retail and trade','One system for billing and stock','3 days → 1 hr','month-end reporting','Sample Trading Company'),('Services','Enquiry-to-order tracking','2.1×','faster quote turnaround','Sample Services Firm')]
cards=''.join(f'<a href="case-studies.html" class="hx-case"><span class="hx-tag">{a}</span><strong>{m}</strong><em>{u}</em><h3>{t}</h3><p>{c} · <i>Sample result</i></p><span class="hx-more">Read the case study {arrow()}</span></a>' for a,t,m,u,c in cs)
cases=f'<section class="hx-sec hx-dark"><div class="hx-wrap"><div class="hx-head"><h2>Results our clients can measure</h2><p>Illustrative examples showing the layout. Add real, approved numbers.</p></div><div class="hx-cases">{cards}</div></div></section>'

why=[('Plain-language planning','No jargon, no surprises in scope or price.'),('Built with your staff','Your team shapes every screen before it ships.'),('Secure by default','Access control, encrypted backups and code review.'),('Ownership in writing','You own the code and data you pay for.')]
wl=''.join(f'<li><span>{chk()}</span><div><h3>{a}</h3><p>{b}</p></div></li>' for a,b in why)
ind=[('Education','School and college management'),('Retail and trade','Billing, stock and suppliers'),('Professional services','Clients, cases and time'),('Public sector','Records, approvals and reports')]
il=''.join(f'<a href="industries.html" class="hx-ind"><b>{a}</b><span>{b}</span>{arrow()}</a>' for a,b in ind)
why_sec=f'<section class="hx-sec"><div class="hx-wrap hx-two"><div><div class="hx-head left"><h2>Why teams choose us</h2><p>The boring parts done properly, so the software keeps working long after launch.</p></div><ul class="hx-why">{wl}</ul></div><div><div class="hx-head left"><h2>Industries we serve</h2></div><div class="hx-inds">{il}</div></div></div></section>'

tech=['React','Node.js','PostgreSQL','Python','Android','iOS','Docker','AWS','Linux','REST APIs']
tech_sec=f'<section class="hx-sec hx-alt hx-tight"><div class="hx-wrap"><div class="hx-head"><h2>Technology we use</h2></div><div class="hx-chips">'+''.join(f'<span>{t}</span>' for t in tech)+'</div></div></section>'

qs=[('The team explained every step in plain language and delivered on the dates we agreed.','Sample Person One','Principal, Sample School'),('Our billing and stock records are now in one place, and reports no longer take days.','Sample Person Two','Owner, Sample Trading Company'),('Support answers quickly and fixes things properly, not with workarounds.','Sample Person Three','Manager, Sample Services Firm')]
qh=''.join(f'<figure class="hx-quote"><div class="hx-stars">★★★★★</div><blockquote>“{q}”</blockquote><figcaption><span class="hx-av">{n.split()[-1][0]}</span><div><b>{n}</b><small>{r}</small></div><i>Sample</i></figcaption></figure>' for q,n,r in qs)
quotes=f'<section class="hx-sec"><div class="hx-wrap"><div class="hx-head"><h2>What clients say</h2><p>Sample feedback for layout. Replace with genuine quotes, used with permission.</p></div><div class="hx-quotes">{qh}</div></div></section>'

faqs=[('What kind of software do you build?','Web, mobile and business applications, from small tools to full ERP systems.'),('Can you work with our existing system?','Yes. We review it first, then extend it or move the data safely to a new one.'),('How do we begin?','Send your requirement through the contact page. You get a plain-language estimate, usually within a day.')]
fq=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in faqs)
ins=[('Does your business need an ERP?','Five signs your spreadsheets have stopped scaling.'),('Website or mobile app first?','How to choose where to spend your first budget.'),('Keeping business data safe','Backups, access and the habits that matter most.')]
ih=''.join(f'<a href="insights.html" class="hx-post"><span class="hx-tag">Insight</span><h3>{a}</h3><p>{b}</p><span class="hx-more">Read article {arrow()}</span></a>' for a,b in ins)
faq=f'<section class="hx-sec hx-alt"><div class="hx-wrap hx-two"><div><div class="hx-head left"><h2>Common questions</h2></div><div class="hx-faq">{fq}</div></div><div><div class="hx-head left"><h2>From our insights</h2></div><div class="hx-posts">{ih}</div></div></div></section>'

band='''<section class="hx-band"><div class="hx-wrap"><div><h2>Tell us what is slowing your team down.</h2><p>We will reply with a plain-language plan and a fixed estimate.</p></div><div class="hx-cta"><a href="#" data-quote class="hx-btn hx-btn-pri">Get a quote</a><a href="contact.html" class="hx-btn hx-btn-ghost">Contact us</a></div></div></section>'''

CSS='''
#site .hx-wrap{box-sizing:content-box;max-width:1120px;margin:0 auto;padding:0 24px}
#site .hx-hero{position:relative;background:#081a36;color:#fff;overflow:hidden;isolation:isolate}
#site .hx-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(900px 500px at 85% 20%,rgba(46,111,201,.45),transparent 60%),radial-gradient(600px 400px at 0 100%,rgba(232,115,12,.18),transparent 60%),linear-gradient(180deg,#0a2147,#081a36)}
#site .hx-hero::after{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;mask-image:linear-gradient(180deg,#000,transparent 85%);-webkit-mask-image:linear-gradient(180deg,#000,transparent 85%)}
#site .hx-herogrid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:48px;align-items:center;padding-top:84px;padding-bottom:96px}
#site .hx-pill{display:inline-flex;align-items:center;gap:10px;font-size:13.5px;color:#cfe0f7;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);padding:7px 14px;border-radius:99px;margin:0 0 24px}
#site .hx-dot{width:8px;height:8px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 4px rgba(61,220,151,.2)}
#site .hx-copy h1{font-family:'Sora','Inter',sans-serif;font-weight:700;font-size:clamp(36px,5vw,60px);line-height:1.06;letter-spacing:-.03em;margin:0 0 22px;color:#fff;max-width:14ch}
#site .hx-lead{font-size:18px;line-height:1.65;color:#c4d3ea;max-width:52ch;margin:0 0 30px}
#site .hx-cta{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
#site a.hx-btn{display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:10px;font-weight:600;font-size:16px;text-decoration:none;border:1px solid transparent;font-family:'Plus Jakarta Sans','Inter',sans-serif}
#site a.hx-btn-pri{background:#e8730c;color:#fff!important;box-shadow:0 10px 24px rgba(232,115,12,.35)}
#site a.hx-btn-pri:hover{background:#ff8a26!important;color:#fff!important;transform:translateY(-2px)}
#site a.hx-btn-ghost{color:#fff!important;border-color:rgba(255,255,255,.3);background:rgba(255,255,255,.06)}
#site a.hx-btn-ghost:hover{background:rgba(255,255,255,.16)!important;color:#fff!important;transform:translateY(-2px)}
#site .hx-band a.hx-btn-ghost{color:#14407a!important;border-color:#14407a;background:#fff}
#site .hx-band a.hx-btn-ghost:hover{background:#14407a!important;color:#fff!important}
#site .hx-checks{list-style:none;display:flex;flex-wrap:wrap;gap:10px 24px;margin:28px 0 0;padding:0;font-size:14.5px;color:#cfe0f7}
#site .hx-checks li{display:flex;align-items:center;gap:8px}
#site .hx-checks svg{color:#3ddc97;flex:none}
#site .hx-checks.dark{color:#2b3a52;flex-direction:column;gap:12px;margin:22px 0 28px;font-size:16px}
#site .hx-checks.dark svg{color:#0f7b6c}
/* mock window */
#site .hx-stage{position:relative;padding:10px 40px 40px 0}
#site .hx-win,#site .hx-pmock{background:#fff;color:#14201f;border-radius:14px;box-shadow:0 40px 80px -20px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.1)}
#site .hx-win{overflow:hidden;transform:perspective(1600px) rotateY(-7deg) rotateX(2deg);transform-origin:100% 50%;animation:hxin .9s cubic-bezier(.2,.7,.2,1) both}
@keyframes hxin{from{opacity:0;transform:perspective(1600px) rotateY(-14deg) translateY(24px)}}
#site .hx-bar{display:flex;align-items:center;gap:6px;padding:10px 14px;background:#eef1f6;border-bottom:1px solid #dfe4ec}
#site .hx-bar i{width:10px;height:10px;border-radius:50%;background:#c9d0dc}
#site .hx-bar i:nth-child(1){background:#ff6b5e}#site .hx-bar i:nth-child(2){background:#ffbd2e}#site .hx-bar i:nth-child(3){background:#28c940}
#site .hx-bar span{margin-left:12px;font-size:11.5px;color:#6b7788;background:#fff;border-radius:6px;padding:3px 12px;flex:1;max-width:260px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#site .hx-body{display:flex;min-height:300px}
#site .hx-body aside{width:54px;background:#0f2a52;padding:14px 12px;display:flex;flex-direction:column;gap:12px;align-items:center}
#site .hx-body aside b{width:26px;height:26px;border-radius:7px;background:#e8730c;margin-bottom:6px}
#site .hx-body aside u{width:22px;height:22px;border-radius:6px;background:rgba(255,255,255,.14)}
#site .hx-body aside u.on{background:rgba(255,255,255,.4)}
#site .hx-main{flex:1;padding:16px;min-width:0;background:#f6f8fc}
#site .hx-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#site .hx-kpis div{background:#fff;border:1px solid #e3e8f1;border-radius:10px;padding:10px 12px}
#site .hx-kpis small{display:block;font-size:11px;color:#6b7788}
#site .hx-kpis strong{display:block;font-family:'Sora',sans-serif;font-size:17px;margin:2px 0;color:#0f2a52}
#site .hx-kpis em{font-style:normal;font-size:11px;font-weight:600;color:#0f7b6c}#site .hx-kpis em.dn{color:#c2570a}
#site .hx-chart{margin:12px 0;background:#fff;border:1px solid #e3e8f1;border-radius:10px;padding:10px 10px 0;height:128px}
#site .hx-chart svg{width:100%;height:100%;display:block}
#site .hx-line{stroke-dasharray:700;stroke-dashoffset:700;animation:hxdraw 1.8s .5s ease-out forwards}
@keyframes hxdraw{to{stroke-dashoffset:0}}
#site .hx-rows{background:#fff;border:1px solid #e3e8f1;border-radius:10px;padding:4px 12px;margin-top:12px}
#site .hx-rows p{display:flex;align-items:center;gap:10px;margin:0;padding:8px 0;border-bottom:1px solid #eef1f6;font-size:12.5px}
#site .hx-rows p:last-child{border:0}
#site .hx-rows span{width:8px;height:8px;border-radius:50%;background:#0f7b6c;flex:none}
#site .hx-rows b{flex:1;font-weight:500;color:#26344b;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#site .hx-rows em{font-style:normal;font-size:11px;font-weight:600;color:#0f7b6c;background:#e3f4ef;padding:2px 8px;border-radius:99px}
#site .hx-rows em.wait{color:#9a4a07;background:#fdebd8}
#site .hx-phone{position:absolute;right:0;bottom:-6px;width:132px;background:#0f2a52;border:5px solid #16345f;border-radius:24px;padding:14px 12px 12px;box-shadow:0 30px 50px -10px rgba(0,0,0,.6);animation:hxfloat 6s ease-in-out infinite}
#site .hx-notch{width:36px;height:5px;border-radius:9px;background:#27487b;margin:0 auto 10px}
#site .hx-phone small{font-size:10px;color:#9db6d9}#site .hx-phone strong{display:block;font-family:'Sora',sans-serif;font-size:14px;margin:2px 0 10px;color:#fff}
#site .hx-bars{display:flex;align-items:flex-end;gap:5px;height:60px}
#site .hx-bars i{flex:1;background:linear-gradient(#ffa24d,#e8730c);border-radius:3px 3px 0 0;transform-origin:bottom;animation:hxgrow .9s .8s both}
@keyframes hxgrow{from{transform:scaleY(0)}}
#site .hx-toast{position:absolute;left:-18px;bottom:8px;display:flex;gap:10px;align-items:center;background:#fff;color:#14201f;border-radius:12px;padding:10px 16px 10px 12px;box-shadow:0 20px 40px -8px rgba(0,0,0,.5);animation:hxfloat 7s 1s ease-in-out infinite}
#site .hx-toast span{width:30px;height:30px;border-radius:50%;background:#e3f4ef;color:#0f7b6c;display:grid;place-items:center}
#site .hx-toast b{display:block;font-size:13px}#site .hx-toast small{font-size:11.5px;color:#6b7788}
@keyframes hxfloat{50%{transform:translateY(-8px)}}
/* sections */
#site .hx-strip{background:#fff;border-bottom:1px solid #e3e8f1;padding:30px 0}
#site .hx-strip p{margin:0 0 18px;text-align:center;font-size:13.5px;color:#5c6a7e}
#site .hx-logos{display:flex;flex-wrap:wrap;justify-content:center;gap:18px 44px}
#site .hx-logo{display:inline-flex;align-items:center;gap:9px;font-family:'Sora',sans-serif;font-weight:600;font-size:17px;color:#8793a6}
#site .hx-sec{padding:92px 0;background:#fff}
#site .hx-sec.hx-alt{background:#f4f7fb}
#site .hx-sec.hx-tight{padding:64px 0}
#site .hx-head{max-width:680px;margin:0 auto 48px;text-align:center}
#site .hx-head.left{margin:0 0 28px;text-align:left}
#site .hx-head h2{font-family:'Sora','Inter',sans-serif;font-weight:700;font-size:clamp(28px,3.4vw,40px);line-height:1.15;letter-spacing:-.025em;margin:0 0 14px;color:#0b2447}
#site .hx-head p{font-size:17px;line-height:1.6;color:#4d5b6f;margin:0}
#site .hx-bento{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
#site .hx-tile{display:flex;flex-direction:column;gap:10px;padding:26px;border:1px solid #e0e6f0;border-radius:18px;background:#fff;text-decoration:none;color:inherit;transition:transform .25s,box-shadow .25s,border-color .25s;position:relative;overflow:hidden}
#site .hx-tile:hover{transform:translateY(-4px);box-shadow:0 18px 40px -16px rgba(20,64,122,.35);border-color:#9db8de}
#site .hx-tile.big{grid-column:span 2;grid-row:span 2;background:linear-gradient(160deg,#0f2f5f,#14407a);color:#fff;border:0}
#site .hx-tile.wide{grid-column:span 4;flex-direction:row;flex-wrap:wrap;align-items:center;gap:18px;background:#fff4e9;border-color:#f6d9bc}
#site .hx-ico{width:48px;height:48px;border-radius:13px;display:grid;place-items:center;background:#eaf1fb;color:#14407a}
#site .hx-tile.big .hx-ico{background:rgba(255,255,255,.14);color:#fff}
#site .hx-tile.wide .hx-ico{background:#fff;color:#c2570a}
#site .hx-tile h3{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:20px;margin:8px 0 0;color:inherit}
#site .hx-tile p{margin:0;color:#4d5b6f;line-height:1.55;font-size:15.5px}
#site .hx-tile.big p{color:#c4d3ea;font-size:17px;max-width:34ch}
#site .hx-tile.big h3{font-size:28px}
#site .hx-more{margin-top:auto;padding-top:10px;display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:14.5px;color:#14407a}
#site .hx-tile.big .hx-more{color:#ffb775}
#site .hx-more svg,#site .hx-link svg{transition:transform .2s}#site a:hover>.hx-more svg,#site .hx-link:hover svg{transform:translateX(4px)}
#site .hx-mini{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:22px;align-items:end;height:90px}
#site .hx-mini i{display:block;border-radius:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2)}
#site .hx-mini i:nth-child(1){height:45%}#site .hx-mini i:nth-child(2){height:70%}#site .hx-mini i:nth-child(3){height:55%;background:#e8730c;border-color:#e8730c}#site .hx-mini i:nth-child(4){height:100%}
/* tabs */
#site .hx-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:34px}
#site .hx-tabs button{font:600 15px 'Plus Jakarta Sans','Inter',sans-serif;padding:11px 20px;border-radius:99px;border:1px solid #cdd6e4;background:#fff;color:#2b3a52;cursor:pointer}
#site .hx-tabs button:hover{background:#eaf1fb!important;color:#14407a!important;transform:none;box-shadow:none}
#site .hx-tabs button[aria-selected=true],#site .hx-tabs button[aria-selected=true]:hover{background:#14407a!important;color:#fff!important;border-color:#14407a}
#site .hx-panel{display:grid;grid-template-columns:1fr 1.05fr;gap:48px;align-items:center;background:#fff;border:1px solid #e0e6f0;border-radius:22px;padding:44px}
#site .hx-panel[hidden]{display:none}
#site .hx-ptext h3{font-family:'Sora',sans-serif;font-size:28px;letter-spacing:-.02em;margin:0 0 12px;color:#0b2447}
#site .hx-ptext p{font-size:17px;line-height:1.6;color:#4d5b6f;margin:0}
#site .hx-link{display:inline-flex;gap:8px;align-items:center;font-weight:600;color:#14407a;text-decoration:none}
#site .hx-pmock{padding:18px;background:linear-gradient(160deg,#eaf1fb,#f7f9fd);box-shadow:none;border:1px solid #dbe5f3}
#site .hx-pmock .hx-kpis div{box-shadow:0 1px 2px rgba(20,64,122,.06)}
#site .hx-pipe{display:flex;align-items:flex-end;gap:12px;height:150px;margin-top:14px;background:#fff;border:1px solid #e3e8f1;border-radius:10px;padding:14px}
#site .hx-pipe i{flex:1;height:var(--h);background:#14407a;border-radius:8px 8px 0 0;font:600 11px 'Inter';color:#fff;font-style:normal;display:flex;justify-content:center;padding-top:6px}
#site .hx-pipe i:last-child{background:#0f7b6c}
/* numbers */
#site .hx-nums{background:linear-gradient(135deg,#0b2447,#14407a);color:#fff;padding:60px 0 40px}
#site .hx-numgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;text-align:center}
#site .hx-numgrid strong{display:block;font-family:'Sora',sans-serif;font-size:clamp(34px,4.5vw,54px);letter-spacing:-.03em}
#site .hx-numgrid span{color:#b9cbe6;font-size:15px}
#site .hx-note{margin-top:28px;text-align:center;font-size:12.5px;color:#8fa8cc}
/* steps */
#site .hx-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:24px;position:relative;counter-reset:s}
#site .hx-steps::before{content:"";position:absolute;left:8%;right:8%;top:22px;border-top:2px dashed #c6d3e8}
#site .hx-steps li{position:relative;text-align:center;padding:0 6px}
#site .hx-num{width:46px;height:46px;border-radius:50%;background:#fff;border:2px solid #14407a;color:#14407a;font:700 18px 'Sora',sans-serif;display:grid;place-items:center;margin:0 auto 18px;position:relative}
#site .hx-steps li:last-child .hx-num{background:#e8730c;border-color:#e8730c;color:#fff}
#site .hx-steps h3{font-size:19px;margin:0 0 8px;color:#0b2447}#site .hx-steps p{margin:0;color:#4d5b6f;line-height:1.55;font-size:15.5px}
/* cases */
#site .hx-sec.hx-dark{background:#081a36;color:#fff}
#site .hx-dark .hx-head h2{color:#fff}#site .hx-dark .hx-head p{color:#b9cbe6}
#site .hx-cases{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
#site .hx-case{display:flex;flex-direction:column;gap:6px;padding:30px;border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);text-decoration:none;color:#fff;transition:transform .25s,border-color .25s,background .25s}
#site .hx-case:hover{transform:translateY(-5px);border-color:#e8730c;background:rgba(255,255,255,.1)}
#site .hx-tag{align-self:flex-start;font-size:12.5px;font-weight:600;color:#14407a;background:#eaf1fb;border-radius:99px;padding:4px 12px}
#site .hx-case .hx-tag{background:rgba(255,255,255,.12);color:#cfe0f7}
#site .hx-case strong{font-family:'Sora',sans-serif;font-size:clamp(34px,3.6vw,46px);letter-spacing:-.03em;margin-top:18px;color:#ffa24d}
#site .hx-case em{font-style:normal;color:#b9cbe6;font-size:15px}
#site .hx-case h3{font-size:20px;margin:18px 0 4px;color:#fff}#site .hx-case p{margin:0 0 10px;color:#9db6d9;font-size:14px}
#site .hx-case .hx-more{color:#ffb775}
/* why / industries */
#site .hx-two{display:grid;grid-template-columns:1fr 1fr;gap:64px}
#site .hx-why{list-style:none;margin:0;padding:0;display:grid;gap:22px}
#site .hx-why li{display:flex;gap:16px}
#site .hx-why li>span{flex:none;width:34px;height:34px;border-radius:50%;background:#e3f4ef;color:#0f7b6c;display:grid;place-items:center}
#site .hx-why h3{margin:0 0 4px;font-size:18px;color:#0b2447}#site .hx-why p{margin:0;color:#4d5b6f;line-height:1.55}
#site .hx-inds{display:grid;gap:12px}
#site .hx-ind{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;padding:20px 22px;border:1px solid #e0e6f0;border-radius:14px;text-decoration:none;color:#14407a;background:#fff;transition:border-color .2s,transform .2s,box-shadow .2s}
#site .hx-ind:hover{border-color:#14407a;transform:translateX(4px);box-shadow:0 10px 24px -14px rgba(20,64,122,.4)}
#site .hx-ind b{font-size:17px;color:#0b2447;font-family:'Plus Jakarta Sans',sans-serif}#site .hx-ind span{grid-column:1;color:#5c6a7e;font-size:14.5px}#site .hx-ind svg{grid-column:2;grid-row:1/3}
#site .hx-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#site .hx-chips span{padding:10px 20px;border-radius:99px;background:#fff;border:1px solid #d5deec;font:600 15px 'Plus Jakarta Sans','Inter',sans-serif;color:#14407a}
/* quotes */
#site .hx-quotes{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
#site .hx-quote{margin:0;display:flex;flex-direction:column;gap:16px;padding:30px;border-radius:18px;border:1px solid #e0e6f0;background:#fff;box-shadow:0 12px 30px -22px rgba(20,64,122,.5)}
#site .hx-stars{color:#e8730c;letter-spacing:3px;font-size:15px}
#site .hx-quote blockquote{margin:0;font-size:18px;line-height:1.55;color:#14233b;flex:1}
#site .hx-quote figcaption{display:flex;align-items:center;gap:12px;font-size:14.5px;position:relative}
#site .hx-quote figcaption b{display:block;color:#0b2447}#site .hx-quote small{color:#5c6a7e}
#site .hx-quote figcaption i{margin-left:auto;font-style:normal;font-size:11.5px;border:1px solid #9aa7b8;border-radius:4px;padding:1px 7px;color:#5c6a7e}
#site .hx-av{width:42px;height:42px;border-radius:50%;background:#14407a;color:#fff;display:grid;place-items:center;font:700 16px 'Sora',sans-serif;flex:none}
/* faq + posts */
#site .hx-faq details{background:#fff;border:1px solid #e0e6f0;border-radius:14px;padding:18px 22px;margin-bottom:12px}
#site .hx-faq summary{cursor:pointer;font-weight:600;color:#0b2447;list-style:none;display:flex;justify-content:space-between;gap:12px}
#site .hx-faq summary::after{content:"+";font-size:22px;line-height:1;color:#e8730c}
#site .hx-faq details[open] summary::after{content:"−"}
#site .hx-faq p{margin:12px 0 0;color:#4d5b6f;line-height:1.6}
#site .hx-posts{display:grid;gap:12px}
#site .hx-post{display:flex;flex-direction:column;gap:6px;padding:20px 22px;background:#fff;border:1px solid #e0e6f0;border-radius:14px;text-decoration:none;color:inherit;transition:border-color .2s,transform .2s}
#site .hx-post:hover{border-color:#14407a;transform:translateY(-3px)}
#site .hx-post h3{margin:6px 0 0;font-size:18px;color:#0b2447}#site .hx-post p{margin:0;color:#4d5b6f;font-size:15px}
#site .hx-post .hx-more{padding-top:4px}
/* band */
#site .hx-band{background:linear-gradient(120deg,#fff4e9,#eaf1fb);border-top:1px solid #e0e6f0;padding:64px 0}
#site .hx-band .hx-wrap{display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
#site .hx-band h2{font-family:'Sora',sans-serif;font-size:clamp(24px,3vw,34px);letter-spacing:-.02em;margin:0 0 8px;color:#0b2447}#site .hx-band p{margin:0;color:#4d5b6f;font-size:17px}
/* responsive */
@media(max-width:1000px){
#site .hx-herogrid{grid-template-columns:1fr;padding-top:56px;padding-bottom:64px}
#site .hx-stage{padding:0 20px 40px 0;max-width:620px}#site .hx-win{transform:none}
#site .hx-bento{grid-template-columns:repeat(2,1fr)}#site .hx-tile.big,#site .hx-tile.wide{grid-column:span 2;grid-row:auto}
#site .hx-panel{grid-template-columns:1fr;padding:28px;gap:28px}
#site .hx-steps{grid-template-columns:repeat(2,1fr);row-gap:36px}#site .hx-steps::before{display:none}
#site .hx-cases,#site .hx-quotes{grid-template-columns:1fr}
#site .hx-two{grid-template-columns:1fr;gap:48px}
#site .hx-numgrid{grid-template-columns:repeat(2,1fr);row-gap:32px}
#site .hx-sec{padding:64px 0}}
@media(max-width:560px){
#site .hx-bento{grid-template-columns:1fr}#site .hx-tile.big,#site .hx-tile.wide{grid-column:auto}#site .hx-tile.wide{flex-direction:column;align-items:flex-start}
#site .hx-steps{grid-template-columns:1fr}
#site .hx-phone{width:104px}#site .hx-toast{left:0}#site .hx-body aside{display:none}
#site .hx-kpis strong{font-size:14px}#site a.hx-btn{width:100%;justify-content:center}}
@media(prefers-reduced-motion:reduce){#site .hx-win,#site .hx-phone,#site .hx-toast,#site .hx-bars i{animation:none}#site .hx-line{animation:none;stroke-dashoffset:0}}
'''

JS='''<script>(function(){var r=document.getElementById('site');if(!r)return;var t=r.querySelectorAll('[data-hxt]');function sel(k){t.forEach(function(b){var on=b.getAttribute('data-hxt')==k;b.setAttribute('aria-selected',on);var p=r.querySelector('#hxp'+b.getAttribute('data-hxt'));if(p)p.hidden=!on;});}t.forEach(function(b){b.addEventListener('click',function(){sel(b.getAttribute('data-hxt'));});b.addEventListener('keydown',function(e){var k=+b.getAttribute('data-hxt');if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var n=(k+(e.key==='ArrowRight'?1:t.length-1))%t.length;sel(n);t[n].focus();}});});})();</script>'''

main='<main>'+hero+strip+services+products+numbers+process+cases+why_sec+tech_sec+quotes+faq+band+JS
s=s[:i]+main+s[j:]
# drop old bottom CTA band that follows main (we ship our own)
k=s.find('</main>')+7
m=re.match(r'<section style="background:#f7f8fa;color:#14407a;border-top:1px solid #d9dde5">.*?</section>',s[k:],re.S)
if m: s=s[:k]+s[k+m.end():]
s=s.replace('</style>',CSS+'</style>',1)
for a in ["querySelectorAll('summary, li')","querySelectorAll('main section h2')","querySelectorAll('main > section:first-child h1, main > section:first-child p, main > section:first-child a')"]:
    s=s.replace(a,"querySelectorAll('.hx-none')")
open(P,'w',encoding='utf-8').write(s)
print('home page rebuilt',len(s))
