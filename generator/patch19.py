s=open('v18.py').read()
a=s.index("    modal=('<div id=\"quote-modal\"")
b=s.index("    html=html.replace('<div id=\"progress\"',modal")
newmodal='''    fld=lambda i,l,t='text',req=False,ph='',ac='':f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px"><span>{l}{" <span style=\\'color:#c2570a\\'>*</span>" if req else ""}</span><input id="{i}" type="{t}" data-label="{l}" placeholder="{ph}" autocomplete="{ac}" style="height:46px;min-width:0;border:1px solid #b5bdc9;border-radius:6px;padding:0 12px;font:inherit;font-weight:400"></label>'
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
'''
s=s[:a]+newmodal+s[b:]
css='''.qbox{max-width:900px;padding:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);max-height:92vh;text-align:left}
.qside{background:#f7f8fa;padding:32px 28px;border-right:1px solid #e3e7ee;overflow:auto}.qmain{padding:32px;overflow:auto;max-height:92vh}.qgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
@media (max-width:760px){.qbox{grid-template-columns:1fr;overflow:auto}.qside{display:none}.qmain{padding:24px 20px}}
.qs{position:relative;cursor:pointer}.qs input{position:absolute;opacity:0;inset:0;cursor:pointer}.qs span{display:inline-block;border:1px solid #b5bdc9;border-radius:999px;padding:6px 14px;font-size:14px;transition:border-color .2s,background .2s,color .2s}
.qs:hover span{border-color:#e8730c;color:#c2570a}.qs input:checked+span{border-color:#14407a;background:#eaf1fb;color:#14407a;font-weight:600}.qs input:focus-visible+span{outline:2px solid #14407a;outline-offset:2px}
.top{transition:box-shadow .3s}.top.scrolled{box-shadow:0 4px 18px rgba(12,37,71,.12)}
.crumb a{text-decoration:underline}.crumb a:hover{color:#c2570a}
@keyframes swfade'''
assert s.count('@keyframes swfade',1)>=1
s=s.replace('@keyframes swfade',css,1)
# breadcrumb
old="<h1 style=\"{SERIF};font-size:clamp(34px,5vw,48px);line-height:1.15;max-width:760px\">{h}</h1>"
assert old in s
s=s.replace(old,"<nav class=\"crumb\" aria-label=\"Breadcrumb\" style=\"font-size:14px;margin-bottom:16px;color:#d3e0de\"><a href=\"@index\" style=\"color:inherit\">Home</a> <span aria-hidden=\"true\">/</span> {h}</nav>"+old,1)
# JS additions: header shadow, char counter
i=s.index("JS=r'''")+7
s=s[:i]+"const hd = root.querySelector('header.top'); if (hd) { const f = () => hd.classList.toggle('scrolled', window.scrollY > 10); window.addEventListener('scroll', f, { passive: true }); f(); }\nconst qd = root.querySelector('#qd'), qc = root.querySelector('#qcount'); if (qd && qc) qd.addEventListener('input', () => { qc.textContent = qd.value.length + ' / 1000'; });\n"+s[i:]
open('v19.py','w').write(s)
