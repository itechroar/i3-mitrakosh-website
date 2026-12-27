"""Adds optional wide photo bands between text-only sections. Safe to re-run. Band disappears if its photo is missing."""
import re
SITE='/home/claude/work/cms/site/'
BANDS=[ # page, heading of section to put the band before, key
 ('index','How a project runs','home-process'),
 ('index','Technology we use','home-tech'),
 ('services','Project stages','services-workshop'),
 ('services','Engagement models','services-team'),
 ('products','Getting started','products-demo'),
 ('industries','Typical needs','industries-field'),
 ('case-studies','School fee and admissions portal','cases-review'),
 ('clients','Our clients','clients-meeting'),
 ('support','Ways we help','support-desk'),
 ('careers','Hiring process','careers-interview'),
 ('careers','Learn and grow','careers-learning'),
 ('contact','Office location','contact-office'),
]
for page,head,key in BANDS:
    f=SITE+page+'.html'; s=open(f,encoding='utf-8').read()
    if f'photo-band-{key}.jpg' in s: continue
    m=re.search(r'<h2[^>]*>\s*'+re.escape(head)+r'\s*</h2>',s)
    if not m: print('NOT FOUND',page,head); continue
    st=s.rfind('<section',0,m.start())
    band=(f'<section class="photo-band"><figure><img src="images/photo-band-{key}.jpg" alt="" width="1400" height="480" decoding="async" '
          'onerror="this.closest(\'section\').remove()"></figure></section>\n')
    s=s[:st]+band+s[st:]; open(f,'w',encoding='utf-8').write(s); print('added',page,key)
