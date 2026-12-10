# Eye-friendly mixed palette: softer blues, sage/teal, violet and warm coral instead of one harsh navy+orange.
import re,sys
MAP={'#14407a':'#1f5a8a','#0b2447':'#17324d','#0c2547':'#17324d','#0f2a52':'#1d3a5a','#081a36':'#12263d','#0a2147':'#14304c',
'#e8730c':'#c4601f','#c2570a':'#a84f18','#14201f':'#26323f','#4d5b5a':'#55626f','#4d5b6f':'#55627a','#5c6a7e':'#5f6c80','#6b7788':'#6a7688',
'#0f7b6c':'#1b7f70','#0d7a6e':'#1b7f70','#eaf1fb':'#e6f0f7','#e3f4ef':'#e1f3ee','#fff4e9':'#fdf1e6','#f7f8fa':'#f3f6f8','#f4f7fb':'#eef4f2',
'#dbe5f3':'#dbe6ee','#e0e6f0':'#dfe6ec','#e3e8f1':'#e0e7ee','#d9dde5':'#d9e0e7','#b5bdc9':'#aab6c2','#cfe0f7':'#d3e4f2','#b9cbe6':'#bdd0e0',
'#ffa24d':'#f2b36b','#ffb775':'#f2b36b','#ff8a26':'#d76f2a','#3ddc97':'#6fe0b4','#2b3a52':'#33465c','#14233b':'#26323f','#1b2a3f':'#26323f'}
def conv(t):
    return re.sub(r'#[0-9a-fA-F]{6}\b',lambda m:MAP.get(m.group(0).lower(),m.group(0)),t)
if __name__=='__main__':
    for f in sys.argv[1:]:
        t=open(f,encoding='utf-8').read();open(f,'w',encoding='utf-8').write(conv(t))
