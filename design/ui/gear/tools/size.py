import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
ar=json.load(open('/tmp/ic/arrow.json'))['A'][0]; gA=json.load(open('/tmp/ic/redo.json'))[0]['g'][0]
k2=json.load(open('/tmp/ic/icons2.json'))
items=[('劍',load('/tmp/ken/t/08_10.png')),('圓盾',load('/tmp/ken/t/08_06.png')),('箭',ar),('法杖',load('/tmp/ken/t/10_10.png')),('手套',gA),('魔法書',k2['book'][0]),('衣服',None)]
from PIL import Image, ImageDraw
def toimg(g):
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,))
    return im
cell=56; o=Image.new('RGB',(len(items)*70+20,2*80+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for i,(n,g) in enumerate(items):
    if g is None: continue
    im=toimg(g); bb=im.getbbox()
    for row in range(2):
        x0=20+i*70; y0=10+row*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8')
        if row==0: t=im.resize((48,48),Image.NEAREST); o.paste(t,(x0+4,y0+4),t)
        else:
            c=im.crop(bb); w,h=c.size; s=44/max(w,h); t=c.resize((max(1,round(w*s)),max(1,round(h*s))),Image.NEAREST); o.paste(t,(x0+(cell-t.width)//2+1,y0+(cell-t.height)//2+1),t)
o.save('/tmp/sk/size.png'); print('ok')
SH=["................",".....kkkkkk.....","...kkLLLLLLkk...","..kLLLMMMMLLDk..","..kLLMMMMMMLDk..",".kLLMMMLLMMMLDk.",".kLMMMLwwLMMMDk.",".kLMMMLwwLMMMDk.",".kLLMMMLLMMMLDk.","..kLLMMMMMMLDk..","..kDLLMMMMLDDk..","...kkDDDDDDkk...",".....kkkkkk.....","................","................","................"]
for r in SH: assert len(r)==16,r
def sh(c): return thick(fromT(SH,{'k':K,'L':'#c0cbdc','M':c,'D':'#52607c','w':'#ffffff'}))
row=[('鐵',sh('#8b9bb4')),('爆擊',sh(AB['cri'][1])),('防禦',sh('#4a5068')),('回復',sh(AB['reg'][1]))]
o2=Image.new('RGB',(len(items)*70+20,3*80+10),'#f0e2c4'); o2.paste(o,(0,0)); dr=ImageDraw.Draw(o2)
for i,(n,g) in enumerate([('劍',items[0][1]),('新圓盾',sh('#8b9bb4')),('箭',ar),('法杖',items[3][1]),('手套',gA),('魔法書',k2['book'][0])]):
    x0=20+i*70; y0=10+2*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o2.paste(t,(x0+4,y0+4),t)
o2.save('/tmp/sk/size.png')
o3=Image.new('RGB',(4*70+20,90),'#f0e2c4'); dr=ImageDraw.Draw(o3)
for i,(n,g) in enumerate(row):
    x0=20+i*70; dr.rectangle([x0,10,x0+cell,10+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o3.paste(t,(x0+4,14),t)
o3.save('/tmp/sk/shields.png')
