"""Optional photo slots: drop images/photo-<page>.jpg to replace a header illustration; images/photo-home-team.jpg adds a team photo on the home page."""
import re
SITE='/home/claude/work/cms/site'
for n in ['services','products','industries','case-studies','insights','support','clients','careers','contact']:
    p=f'{SITE}/{n}.html'; s=open(p).read()
    if 'pg-photo' in s: continue
    tag=f'<img class="pg-art" src="images/hero-{n}.svg" alt="" width="520" height="300" decoding="async">'
    assert tag in s,n
    s=s.replace(tag,tag+f'<img class="pg-photo" src="images/photo-{n}.jpg" alt="" width="520" height="300" decoding="async" onerror="this.remove()">',1)
    open(p,'w').write(s)
p=f'{SITE}/index.html'; s=open(p).read()
if 'hx-photo' not in s:
    i=s.find('<h2>Why teams choose us</h2>'); assert i>0
    j=s.find('<ul class="hx-why">',i); assert j>0
    s=s[:j]+'<img class="hx-photo" src="images/photo-home-team.jpg" alt="The I3 Mitrakosh team at work" width="560" height="360" loading="lazy" decoding="async" onerror="this.remove()">'+s[j:]
    open(p,'w').write(s)
c=open(f'{SITE}/enhance.css').read()
if 'pg-photo' not in c: open(f'{SITE}/enhance.css','a').write('''
/* Optional photos: shown when the file exists, otherwise the illustration stays */
.pg-hero .pg-photo{position:absolute;right:max(24px,calc((100% - 1120px)/2 + 12px));top:50%;transform:translateY(-50%);width:min(440px,40vw);aspect-ratio:520/300;height:auto;object-fit:cover;border-radius:16px;box-shadow:0 18px 40px -14px rgba(6,24,46,.55);border:3px solid rgba(255,255,255,.85)}
.pg-hero .pg-art:has(+ .pg-photo){display:none}
@media(max-width:900px){.pg-hero .pg-photo{display:none}}
.hx-photo{display:block;width:100%;height:auto;aspect-ratio:560/360;object-fit:cover;border-radius:16px;margin:0 0 22px;box-shadow:0 14px 34px -16px rgba(15,47,95,.4)}
''')
print('ok')
