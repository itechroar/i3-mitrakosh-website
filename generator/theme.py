# Eye-friendly mixed palette: softer blues, sage/teal, violet and warm coral instead of one harsh navy+orange.
import re,sys
MAP={'#14407a':'#1f5a8a','#0b2447':'#17324d','#0c2547':'#17324d','#0f2a52':'#1d3a5a','#081a36':'#12263d','#0a2147':'#14304c',
'#e8730c':'#c4601f','#c2570a':'#a84f18','#14201f':'#26323f','#4d5b5a':'#55626f','#4d5b6f':'#55627a','#5c6a7e':'#5f6c80','#6b7788':'#6a7688',
'#0f7b6c':'#1b7f70','#0d7a6e':'#1b7f70','#eaf1fb':'#e6f0f7','#e3f4ef':'#e1f3ee','#fff4e9':'#fdf1e6','#f7f8fa':'#f3f6f8','#f4f7fb':'#eef4f2',
'#dbe5f3':'#dbe6ee','#e0e6f0':'#dfe6ec','#e3e8f1':'#e0e7ee','#d9dde5':'#d9e0e7','#b5bdc9':'#aab6c2','#cfe0f7':'#d3e4f2','#b9cbe6':'#bdd0e0',
'#ffa24d':'#f2b36b','#ffb775':'#f2b36b','#ff8a26':'#d76f2a','#3ddc97':'#6fe0b4','#2b3a52':'#33465c','#14233b':'#26323f','#1b2a3f':'#26323f'}
def conv(t):
    return re.sub(r'#[0-9a-fA-F]{6}\b',lambda m:MAP.get(m.group(0).lower(),m.group(0)),t)

# ---- CSS variables so the colour theme can be switched in the browser
VARS={'#1f5a8a':'pri','#17324d':'pri-d','#1d3a5a':'pri-2','#12263d':'pri-3','#14304c':'pri-4','#c4601f':'acc','#a84f18':'acc-d','#1b7f70':'sec','#5a50b5':'ter',
'#e6f0f7':'pri-t','#e1f3ee':'sec-t','#fdf1e6':'acc-t','#ebe8fa':'ter-t','#eef4f2':'alt','#f3f6f8':'bg'}
def _v(m):
    h=m.group(0).lower()
    return 'var(--c-%s,%s)'%(VARS[h],h) if h in VARS else m.group(0)
HEX=re.compile(r'#[0-9a-fA-F]{6}\b')
def themeify_css(t):
    t=re.sub(r'var\(--c-[a-z0-9-]+,(#[0-9a-fA-F]{6})\)',r'\1',t)   # idempotent
    return HEX.sub(_v,t)
def themeify_html(t):
    t=re.sub(r'(<style[^>]*>)(.*?)(</style>)',lambda m:m.group(1)+themeify_css(m.group(2))+m.group(3),t,flags=re.S)
    t=re.sub(r'(\sstyle=")([^"]*)(")',lambda m:m.group(1)+themeify_css(m.group(2))+m.group(3),t)
    return t

if __name__=='__main__':
    for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
        t=open(f,encoding='utf-8').read()
        t=conv(t) if '--nomap' not in sys.argv else t
        t=themeify_css(t) if f.endswith('.css') else themeify_html(t)
        open(f,'w',encoding='utf-8').write(t)
