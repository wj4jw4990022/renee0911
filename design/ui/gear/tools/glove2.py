import json
import json
exec(open('/tmp/ic/shield2.py').read().split("GL=["................",".....kk.kk.kk...","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","..kkkaaaaaaaabk.",".kabkaaaaaaaabk.",".kaaaaaaaaaaabk.","..kaaaaaaaaaabk.","...kaaaaaaaabk..","....kddddddddk..","....kddddddddk..","....kddddddddk..",".....kkkkkkkk...","................"]
for r in GL: assert len(r)==16,r
def glove(c): return thick(fromT(GL,{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff'}))
from PIL import Image, ImageDraw
def toimg(g):
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,))
    return im
ar=json.load(open('/tmp/ic/arrow.json'))['A'][0]
row1=[load('/tmp/ken/t/08_10.png'), big(), ar, load('/tmp/ken/t/10_10.png'), glove(LEA), book(LEA)]
row2=[glove(LEA), glove(AB['eva']), glove(AB['cri']), glove(AB['reg']), glove(AB['hit']), glove(['#7a8296','#4a5068','#2a2e40'])]
cell=56; o=Image.new('RGB',(6*70+20,2*80+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for r,row in enumerate((row1,row2)):
    for i,g in enumerate(row):
        x0=20+i*70; y0=10+r*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o.paste(t,(x0+4,y0+4),t)
o.save('/tmp/sk/glove2.png')
