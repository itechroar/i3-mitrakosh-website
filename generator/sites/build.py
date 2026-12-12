import sys; sys.path.insert(0,'.')
import admin_mitra, ngo_mitra
admin_mitra.build('out/admin-mitra'); ngo_mitra.build('out/ngo-mitra'); print('built')
