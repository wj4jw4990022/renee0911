import json
exec(open('/tmp/ic/shield2.py').read().split("from PIL import")[0])
BK=["................","..kkkkkkkkkkkk..","..kdaaaaaaaaak..","..kdaaaaaaaabk..","..kdaaawwaaabk..","..kdaawggwaabk..","..kdawggggwabk..","..kdawggggwabk..","..kdaawggwaabk..","..kdaaawwaaabk..","..kdaaaaaaaabk..","..kdaaaaaaaabk..","..kdkkkkkkkkkk..","..kdwwwwwwwwwk..","..kkkkkkkkkkkk..","................"]
for r in BK: assert len(r)==16,r
def book(c): return thick(fromT(BK,{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff','g':'#fac846'}))
from PIL import Image, ImageDraw
def toimg(g):
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,))
    return im
ar=json.load(open('/tmp/ic/arrow.json'))['A'][0]; gA=json.load(open('/tmp/ic/redo.json'))[0]['g'][0]
row1=[load('/tmp/ken/t/08_10.png'), big(), ar, load('/tmp/ken/t/10_10.png'), gA, book(LEA)]
row2=[book(LEA), book(AB['mp']), book(AB['cri']), book(AB['reg']), book(AB['hit']), book(['#7a8296','#4a5068','#2a2e40'])]
cell=56; o=Image.new('RGB',(6*70+20,2*80+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for r,row in enumerate((row1,row2)):
    for i,g in enumerate(row):
        x0=20+i*70; y0=10+r*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o.paste(t,(x0+4,y0+4),t)
o.save('/tmp/sk/book2.png')
