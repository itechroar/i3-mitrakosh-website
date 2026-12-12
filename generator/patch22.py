import glob,re
from theme import conv, themeify_html
EXTRA='''
/* mixed, eye-friendly accents */
#site .hx-sec{background:#f9fafb}#site .hx-sec.hx-alt{background:#eef4f2}#site .hx-strip{background:#f9fafb}
#site .hx-tile{background:#fff}
#site .hx-tile:nth-child(3) .hx-ico{background:#e1f3ee;color:#1b7f70}
#site .hx-tile:nth-child(4) .hx-ico{background:#ebe8fa;color:#5a50b5}
#site .hx-tile:nth-child(5) .hx-ico{background:#fdeedd;color:#a84f18}
#site .hx-tile:nth-child(6) .hx-ico{background:#e6f0f7;color:#1f5a8a}
#site .hx-tile.big{background:linear-gradient(160deg,#1d4b73,#2a6a8f 60%,#2d7c86)}
#site .hx-tile.wide{background:#f1eefb;border-color:#d9d3f3}#site .hx-tile.wide .hx-ico{color:#5a50b5}
#site .hx-hero::before{background:radial-gradient(900px 500px at 85% 15%,rgba(66,140,170,.38),transparent 60%),radial-gradient(700px 420px at 0 100%,rgba(122,104,214,.22),transparent 60%),radial-gradient(500px 300px at 55% 0,rgba(45,160,140,.14),transparent 60%),linear-gradient(180deg,#16314e,#12263d)}
#site .hx-nums{background:linear-gradient(135deg,#1d4b73,#2b7283 55%,#35846f)}
#site .hx-steps li:nth-child(1) .hx-num{border-color:#1f5a8a;color:#1f5a8a}
#site .hx-steps li:nth-child(2) .hx-num{border-color:#1b7f70;color:#1b7f70}
#site .hx-steps li:nth-child(3) .hx-num{border-color:#5a50b5;color:#5a50b5}
#site .hx-steps::before{border-top-color:#cbd8d6}
#site .hx-case:nth-child(1) strong{color:#f2b36b}#site .hx-case:nth-child(2) strong{color:#7fd9c4}#site .hx-case:nth-child(3) strong{color:#c0b8f5}
#site .hx-sec.hx-dark{background:#14304c}
#site .hx-why li:nth-child(2)>span{background:#ebe8fa;color:#5a50b5}#site .hx-why li:nth-child(3)>span{background:#e6f0f7;color:#1f5a8a}#site .hx-why li:nth-child(4)>span{background:#fdeedd;color:#a84f18}
#site .hx-chips span:nth-child(3n+1){color:#1f5a8a}#site .hx-chips span:nth-child(3n+2){color:#1b7f70;border-color:#cfe6e1}#site .hx-chips span:nth-child(3n){color:#5a50b5;border-color:#dcd7f3}
#site .hx-quote:nth-child(2) .hx-av{background:#1b7f70}#site .hx-quote:nth-child(3) .hx-av{background:#5a50b5}
#site .hx-band{background:linear-gradient(120deg,#fdf1e6,#e6f0f7 55%,#ebe8fa)}
#site .hx-tabs button[aria-selected=true]{background:#1f5a8a!important}
'''
for f in glob.glob('web/*.html'):
    t=open(f,encoding='utf-8').read()
    t=conv(t)
    if f.endswith('index.html'): t=t.replace('</style>',EXTRA+'</style>',1)
    t=themeify_html(t)
    if '<link rel="stylesheet" href="theme.css">' not in t:
        t=t.replace('</head>','<link rel="stylesheet" href="theme.css"><link rel="stylesheet" href="icons.css"><link rel="stylesheet" href="enhance.css"><script src="theme.js" defer></script><script src="icons.js" defer></script><script src="enhance.js" defer></script></head>',1)
    open(f,'w',encoding='utf-8').write(t)
print('theme applied')

import shutil
for f in ('theme.css','theme.js','icons.css','icons.js','enhance.css','enhance.js'): shutil.copy(f,'web/'+f)
