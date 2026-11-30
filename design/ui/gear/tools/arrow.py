import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
exec(open('/tmp/ic/redo.py').read().split("for n,g in N.items()")[0].split("N={")[0])
a=load('/tmp/ken/tt/09_11.png')
def color(g, c):
    if not c: return g
    return [[(c[1] if (px=='#c0cbdc' and y>=8) else px) for x,px in enumerate(r)] for y,r in enumerate(g)]
def bundle(c):
    base=color(a,c); out=[[None]*16 for _ in range(16)]
    for dx,dy in ((-3,0),(0,3),(0,0)):
        for y in range(16):
            for x in range(16):
                px=base[y][x]; X,Y=x+dx,y+dy
                if px and 0<=X<16 and 0<=Y<16: out[Y][X]=px
    return out
gA=json.load(open('/tmp/ic/redo.json'))[0]['g']
rows=[('箭 A（單支）',[color(a,None),color(a,AB['cri']),color(a,AB['eva'])]),('箭 B（三支一束）',[bundle(None),bundle(AB['cri']),bundle(AB['eva'])]),('手套 A',gA)]
from PIL import Image, ImageDraw
S=8; o=Image.new('RGB',(3*150+20,3*150+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for i,(n,gs) in enumerate(rows):
    for j,g in enumerate(gs):
        x0=20+j*150; y0=10+i*150; dr.rectangle([x0-6,y0-6,x0+16*S+6,y0+16*S+6],outline='#3f2631',width=4,fill='#fff8e8')
        for y,r in enumerate(g):
            for x,c in enumerate(r):
                if c: dr.rectangle([x0+x*S,y0+y*S,x0+x*S+S-1,y0+y*S+S-1],fill=c)
o.save('/tmp/sk/arrow.png')
json.dump({'A':rows[0][1],'B':rows[1][1]},open('/tmp/ic/arrow.json','w'))
