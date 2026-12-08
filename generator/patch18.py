s=open('v17.py').read()
ui=open('ui_code.js').read()
def rep(a,b,n=1):
    global s; assert s.count(a)>=1,a; s=s.replace(a,b,n)
# CSS
rep("@media (prefers-reduced-motion:reduce){*{transition:none!important",'''.sw-ov{position:fixed;inset:0;z-index:100;background:rgba(12,37,71,.55);display:flex;align-items:center;justify-content:center;padding:16px;animation:swfade .2s}.sw-ov[hidden]{display:none}
.sw-box{position:relative;background:#ffffff;border-radius:10px;padding:32px;max-width:440px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3);animation:swpop .3s cubic-bezier(.3,1.4,.5,1)}
.sw-t{font-family:'Sora','Inter',sans-serif;font-size:24px;line-height:1.2;margin:14px 0 8px;font-weight:700}.sw-p{color:#4d5b5a;margin-bottom:22px}.sw-b{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.sw-b button,.sw-box button[type=submit]{border:2px solid #14407a;background:#ffffff;color:#14407a;padding:10px 22px;border-radius:3px;font:inherit;font-weight:600;cursor:pointer}
.sw-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0!important;background:transparent!important;font-size:26px!important;line-height:1;color:#4d5b5a!important;padding:0!important;cursor:pointer}.sw-x:hover{color:#c2570a!important;background:transparent!important;box-shadow:none!important;transform:none!important}
.sw-c{stroke-dasharray:145;stroke-dashoffset:145;animation:swdraw .6s .1s forwards}.sw-k{stroke-dasharray:50;stroke-dashoffset:50;animation:swdraw .4s .6s forwards}
.sw-toast{position:fixed;top:20px;right:20px;z-index:110;background:#ffffff;border:1px solid #d9dde5;border-left:4px solid #0d7a6e;border-radius:6px;padding:12px 18px;box-shadow:0 8px 24px rgba(0,0,0,.18);transition:opacity .4s;animation:swin .3s}
@keyframes swfade{from{opacity:0}to{opacity:1}}@keyframes swpop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}@keyframes swdraw{to{stroke-dashoffset:0}}@keyframes swin{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
input[aria-invalid="true"],select[aria-invalid="true"],textarea[aria-invalid="true"]{border-color:#c2570a!important;box-shadow:0 0 0 2px rgba(194,87,10,.2)}
@media (prefers-reduced-motion:reduce){.sw-ov,.sw-box,.sw-toast,.sw-c,.sw-k{animation:none!important}.sw-c,.sw-k{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{transition:none!important''')
# modal markup + triggers
rep("    html=colour(html,k)\n",'''    html=colour(html,k)
    import re as _re
    sel_=lambda i,l,o:f'<label for="{i}" style="display:flex;flex-direction:column;gap:6px;font-weight:600">{l}<select id="{i}" data-label="{l}" style="height:46px;border:1px solid #71817f;border-radius:3px;padding:0 10px;font:inherit;background:#ffffff"><option value="">Choose</option>'+''.join(f'<option>{x}</option>' for x in o)+'</select></label>'
    modal=('<div id="quote-modal" class="sw-ov" hidden role="dialog" aria-modal="true" aria-labelledby="qt"><div class="sw-box" style="max-width:580px;max-height:92vh;overflow:auto;text-align:left"><button type="button" class="sw-x" data-close-quote aria-label="Close">&times;</button>'
     '<h2 id="qt" class="sw-t" style="margin-top:0">Request a quote</h2><p class="sw-p" style="margin-bottom:18px">Tell us what you need. We reply with scope, estimate and timeline in writing.</p>'
     '<form id="quote-form" novalidate style="display:flex;flex-direction:column;gap:14px">'
     +inp("qn","Your name").replace('<input','<input data-label="Name" autocomplete="name"')+inp("qe","Email","email").replace('<input','<input data-label="Email" autocomplete="email"')+inp("qp","Phone (optional)","tel").replace('<input','<input data-label="Phone" autocomplete="tel"')
     +sel_("qs","Service",["Custom software","Web development","Mobile app","ERP system","CRM system","AI automation","Support and maintenance","Not sure yet"])
     +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">'+sel_("qb","Budget range",["Not decided","Below 1 lakh","1 to 5 lakh","5 to 15 lakh","Above 15 lakh"])+sel_("qt2","Timeline",["Flexible","Within 1 month","1 to 3 months","3 to 6 months"])+'</div>'
     +'<label for="qd" style="display:flex;flex-direction:column;gap:6px;font-weight:600">Project details<textarea id="qd" data-label="Details" rows="4" style="border:1px solid #71817f;border-radius:3px;padding:10px 12px;font:inherit;resize:vertical"></textarea></label>'
     '<button type="submit" style="align-self:flex-start">Prepare email</button></form></div></div>')
    html=html.replace('<div id="progress"',modal+'<div id="progress"',1)
    html=html.replace('<nav aria-label="Secondary" style="display:flex;gap:20px">','<nav aria-label="Secondary" style="display:flex;gap:20px"><a href="#quote" data-quote="" style="color:#ffffff;padding:8px 0">Request a quote</a>',1)
    html=_re.sub(r'(Have a project in mind\\?</h2>.*?Contact us</a>)',lambda m:m[1]+'<a href="#quote" data-quote="" style="display:inline-block;border:2px solid #14407a;color:#14407a;padding:11px 24px;border-radius:3px;font-weight:600;margin-left:12px">Request a quote</a>',html,count=1,flags=_re.S)
''')
# JS
ui_web=ui.replace('ROOT_EXPR','root')
i=s.index("JS='''")+6
s=s[:i]+ui_web.replace("'''","\\'\\'\\'")+"\n"+s[i:]
# web: forms.js no-op
s+="\nopen('web/forms.js','w').write('// Form handling, alerts and the quote modal are built into each page.\\n')\n"
open('v18.py','w').write(s)
