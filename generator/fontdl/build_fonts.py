import re,os,shutil,glob
out='fonts_out'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
css=[]
def take(pkgdir, cssname):
    t=open(f'{pkgdir}/{cssname}').read()
    for m in re.finditer(r'/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*\{.*?\})',t,re.S):
        nm,block=m.group(1),m.group(2)
        mm=re.search(r'-(latin-ext|latin)-',nm)
        if not mm: continue
        sub=mm.group(1)
        u=re.search(r'url\(\./files/([^)]+\.woff2)\)',block)
        f=u.group(1)
        block=block.replace(' Variable','')
        shutil.copy(f'{pkgdir}/files/{f}',f'{out}/{f}')
        block=re.sub(r'src:[^;]+;',f'src:url({f}) format("woff2-variations");' if 'wght' in f or 'opsz' in f else f'src:url({f}) format("woff2");',block)
        block=block.replace('format("woff2-variations")','format("woff2")')
        css.append(f'/* {sub} */\n{block}')
for p in ['inter','sora','plus-jakarta-sans','source-sans-3','open-sans','manrope','bricolage-grotesque','figtree','fraunces','merriweather']:
    take(f'node_modules/@fontsource-variable/{p}','wght.css')
for w in ('600','700'): take('node_modules/@fontsource/poppins',f'{w}.css')
open(f'{out}/fonts.css','w').write('/* Self-hosted fonts (SIL Open Font License). No requests are made to Google. */\n'+'\n'.join(css)+'\n')
print(len(css),'faces')
