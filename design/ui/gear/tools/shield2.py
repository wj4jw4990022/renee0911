import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
src=load('/tmp/ken/t/08_06.png')
inner=[row[5:11] for row in src[5:11]]
def big(m=None):
    g=[[None]*16 for _ in range(16)]
    for y in range(6):
        for x in range(6):
            c=inner[y][x]
            if c==K: continue
            if m and c=='#8b9bb4': c=m
            for dy in (0,1):
                for dx in (0,1): g[2+y*2+dy][2+x*2+dx]=c
    return thick(thick(g))
from PIL import Image, ImageDraw
def toimg(g):
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,))
    return im
ar=json.load(open('/tmp/ic/arrow.json'))['A'][0]; gA=json.load(open('/tmp/ic/redo.json'))[0]['g'][0]; k2=json.load(open('/tmp/ic/icons2.json'))
row1=[load('/tmp/ken/t/08_10.png'), big(), ar, load('/tmp/ken/t/10_10.png'), gA, k2['book'][0]]
row2=[big(), big(AB['cri'][1]), big('#4a5068'), big(AB['reg'][1]), big(AB['mp'][1]), big(AB['aspd'][1])]
cell=56; o=Image.new('RGB',(6*70+20,2*80+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for r,row in enumerate((row1,row2)):
    for i,g in enumerate(row):
        x0=20+i*70; y0=10+r*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o.paste(t,(x0+4,y0+4),t)
o.save('/tmp/sk/shield2.png'); json.dump(big(),open('/tmp/ic/shield2.json','w'))
