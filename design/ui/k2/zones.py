import json, sys, glob
from PIL import Image, ImageDraw, ImageFont
line=open(sys.argv[1],encoding='utf-8').read().split('\n')[1]
A=json.loads(line[line.index('{'):line.rindex('}')+1])
fp=glob.glob('/usr/share/fonts/**/NotoSansCJK*.ttc',recursive=True)[0]
F=lambda s: ImageFont.truetype(fp,s,index=3)
EDGE=(74,47,27,255)
def hx(c):
    c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def bld(name):
    B=A['bld'][name]; im=Image.new('RGBA',(B['w'],B['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(B['px']):
        if ch==' ': continue
        c=A['bpal'][A['bch'].index(ch)]; c='#8cc0e0' if c=='W' else '#e8f6ff' if c=='Wh' else c
        px[i%B['w'],i//B['w']]=hx(c)
    return im
def wild(name):
    R=A['wild'][name]; im=Image.new('RGBA',(R['w'],R['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch==' ': continue
        px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
S=3; GROUND=86; H=130
def person(d,x,y,col,kid=False):
    h=5 if kid else 7
    d.rectangle([x,y,x+4,y+h],fill=hx(col),outline=EDGE); d.rectangle([x,y-4,x+4,y],fill=hx('#f0c090'),outline=EDGE)
# 自己畫的簡單物件（新東西，先代替）
def well():
    im=Image.new('RGBA',(22,26),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([2,6,4,20],fill=hx('#8a5a34'),outline=EDGE); d.rectangle([17,6,19,20],fill=hx('#8a5a34'),outline=EDGE)
    d.polygon([(0,7),(11,0),(21,7)],fill=hx('#b5523b'),outline=EDGE)
    d.ellipse([1,15,20,25],fill=hx('#9aa0a8'),outline=EDGE); d.ellipse([5,17,16,22],fill=hx('#3c6eb4'))
    return im
def line_clothes():
    im=Image.new('RGBA',(40,24),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([1,2,2,23],fill=hx('#6b4423')); d.rectangle([37,2,38,23],fill=hx('#6b4423')); d.line([2,4,37,4],fill=EDGE)
    for x,c in [(6,'#e3a6a6'),(15,'#ffffff'),(24,'#a6c9e3'),(31,'#f2d16b')]: d.rectangle([x,5,x+5,12],fill=hx(c),outline=EDGE)
    return im
def monument():
    im=Image.new('RGBA',(26,44),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([2,36,23,43],fill=hx('#8c8c96'),outline=EDGE); d.polygon([(7,36),(9,4),(13,0),(17,4),(19,36)],fill=hx('#b8bcc6'),outline=EDGE)
    for y in (12,18,24,30): d.line([10,y,16,y],fill=hx('#6e7280'))
    return im
def grave(cross=False):
    im=Image.new('RGBA',(10,12),(0,0,0,0)); d=ImageDraw.Draw(im)
    if cross: d.rectangle([4,0,5,11],fill=hx('#a8a8b0'),outline=EDGE); d.rectangle([1,3,8,4],fill=hx('#a8a8b0'),outline=EDGE)
    else: d.rounded_rectangle([1,1,8,11],radius=3,fill=hx('#a8a8b0'),outline=EDGE)
    return im
def tailor():
    im=bld('shop_2'); d=ImageDraw.Draw(im)
    d.rectangle([4,8,16,15],fill=hx('#fff6d8'),outline=EDGE); d.line([7,11,13,11],fill=hx('#a8352f')); d.ellipse([12,9,15,12],outline=hx('#3f6ea0'))
    return im
def rent(base):
    im=base.copy(); d=ImageDraw.Draw(im)
    d.rectangle([12,im.height-16,30,im.height-9],fill=hx('#fff6d8'),outline=EDGE)
    return im
def dummy():
    im=Image.new('RGBA',(10,16),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([4,2,5,15],fill=hx('#8a5a34'),outline=EDGE); d.rectangle([1,5,8,6],fill=hx('#8a5a34'),outline=EDGE); d.ellipse([2,0,7,4],fill=hx('#d8b884'),outline=EDGE)
    return im
def board():
    im=Image.new('RGBA',(20,22),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([2,10,3,21],fill=hx('#6b4423')); d.rectangle([16,10,17,21],fill=hx('#6b4423'))
    d.rectangle([0,1,19,13],fill=hx('#a0683a'),outline=EDGE)
    for x,y in [(2,3),(8,4),(13,3),(4,8)]: d.rectangle([x,y,x+4,y+4],fill=hx('#fff6d8'),outline=EDGE)
    return im
def graveyard():
    im=Image.new('RGBA',(44,20),(0,0,0,0))
    for x,y,c in [(2,6,0),(13,8,1),(24,6,0),(34,8,1)]: im.alpha_composite(grave(bool(c)),(x,y))
    d=ImageDraw.Draw(im); d.line([0,19,43,19],fill=hx('#6b4423'),width=2)
    for x in range(0,44,6): d.line([x,14,x,19],fill=hx('#6b4423'))
    return im
def back_sign():
    im=bld('post_sign'); return im.transpose(Image.FLIP_LEFT_RIGHT)

def zone(fname,title,items,people):
    GAP=6; x=8; pl=[]
    for it in items:
        im=it[1]; pl.append((it,x)); x+=im.width+GAP
    W=x+6
    st=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(st)
    d.rectangle([0,0,W,GROUND-16],fill=hx('#bfe3f2')); d.rectangle([0,GROUND-16,W,H],fill=hx('#8fc06a'))
    d.rectangle([0,GROUND,W,GROUND+12],fill=hx('#d8b884')); d.line([0,GROUND,W,GROUND],fill=hx('#b08a55')); d.line([0,GROUND+12,W,GROUND+12],fill=hx('#b08a55'))
    for (lab,im,*o),x0 in pl:
        dy=o[0] if o else 0
        st.alpha_composite(im,(x0,GROUND-im.height+2+dy))
    for f in people: f(d,pl)
    big=st.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(big)
    for (lab,im,*o),x0 in pl:
        if not lab: continue
        cx=(x0+im.width/2)*S; tw=D.textlength(lab,font=F(21))
        new='＊' in lab
        D.rounded_rectangle([cx-tw/2-7,(GROUND+18)*S,cx+tw/2+7,(GROUND+18)*S+32],radius=8,fill=(160,104,58) if '大街' in lab else (122,90,58) if new else (74,47,27))
        D.text((cx-tw/2,(GROUND+18)*S+3),lab,font=F(21),fill=(255,255,255))
    big.save(fname); return big.size

# ② 冒險準備區
zone('z2.png','冒險準備區',[
 ('診所',bld('clinic')),('',dummy(),0),('',bld('p_bench'),0),
 ('商店',bld('shop_0')),('',bld('p_barrel'),0),
 ('裁縫店＊',tailor()),
 ('鐵匠鋪',bld('smith')),
 ('冒險者公會',bld('guild')),('',board(),0),
 ('← 回大街',back_sign())],
 [lambda d,pl:[person(d,pl[6][1]+50,GROUND+2,'#7a9a5a'),person(d,pl[7][1]+20,GROUND+3,'#b07a5a'),person(d,pl[1][1]+12,GROUND+2,'#3f6ea0')]])
# ③ 住宅區
h=[bld('house_0'),bld('house_1'),bld('house_2'),bld('house_3')]
zone('z3.png','住宅區',[
 ('菜園',wild('field').crop((0,0,48,35))),
 ('民宅',h[0]),('民宅',h[1]),
 ('水井＊',well()),
 ('民宅',h[2]),('晒衣繩＊',line_clothes()),('民宅',h[3]),
 ('空房（出租）＊',rent(bld('home_0'))),
 ('勇者的家',bld('home_1')),
 ('← 回大街',back_sign())],
 [lambda d,pl:[person(d,pl[3][1]+26,GROUND+4,'#e3a6a6',True),person(d,pl[3][1]+33,GROUND+4,'#a6c9e3',True),
   d.rectangle([pl[3][1]-6,GROUND+6,pl[3][1]-1,GROUND+9],fill=hx('#f2a64a'),outline=EDGE),
   person(d,pl[8][1]+30,GROUND+2,'#3f6ea0')]])
# ④ 村子後方
zone('z4.png','村子後方',[
 ('墓園＊',graveyard()),
 ('歷代勇者紀念碑＊',monument()),
 ('村長家',bld('mayor')),('',bld('p_flowers'),0),
 ('鬥技場',bld('arena')),
 ('神殿',bld('temple')),
 ('← 回大街',back_sign())],
 [lambda d,pl:[person(d,pl[5][1]+30,GROUND+2,'#3f6ea0')]])
# 墓園墓碑後補
im=Image.open('z4.png')
print('ok')
