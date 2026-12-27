import sys; sys.path.insert(0,'.')
import admin_mitra, ngo_mitra
admin_mitra.build('out/admin-mitra'); ngo_mitra.build('out/ngo-mitra'); import os, shutil
for slug in ('admin-mitra', 'ngo-mitra'):
    src = os.path.join('photos', slug)
    if os.path.isdir(src):
        os.makedirs(f'out/{slug}/images', exist_ok=True)
        for f in os.listdir(src): shutil.copy(os.path.join(src, f), f'out/{slug}/images/{f}')
print('built')
