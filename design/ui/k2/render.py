import json, sys
from PIL import Image, ImageDraw, ImageFont
line=open(sys.argv[1],encoding='utf-8').read().split('\n')[1]
A=json.loads(line[line.index('{'):line.rindex('}')+1])
WIN={'day':['#8cc0e0','#e8f6ff'],'night':['#ffd678','#fff2c0']}
def hx(c):
    c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def bld(name,mode='day'):
    B=A['bld'][name]; im=Image.new('RGBA',(B['w'],B['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(B['px']):
        if ch==' ': continue
        c=A['bpal'][A['bch'].index(ch)]
        c=WIN[mode][0] if c=='W' else WIN[mode][1] if c=='Wh' else c
        px[i%B['w'],i//B['w']]=hx(c)
    return im,B
def spr(grp,name):
    R=A[grp][name]; im=Image.new('RGBA',(R['w'],R['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch==' ': continue
        px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
S=3
FONT=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc',13,index=2) if False else None
import glob
fp=[f for f in glob.glob('/usr/share/fonts/**/NotoSansCJK*.ttc',recursive=True)]
F=lambda s: ImageFont.truetype(fp[0],s,index=3)  # TC
EDGE=(74,47,27,255)

# ---------- 大街 ----------
order=[('fork','村子後方'),('inn','旅館'),('tavern','酒館'),('stage','廣場'),('office_4','你的事務所'),('fork','冒險準備區'),('fork','住宅區'),('stable','馬廄'),('station','驛馬車站'),('gate','村口')]
GAP=8; x=10; items=[]
for k,n in order:
    w = 52 if k=='fork' else A['bld'][k]['w']
    if k=='station': w+=40
    items.append((k,n,x,w)); x+=w+GAP
W=x+40  # + 草原 edge
H=120
GROUND=78
strip=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(strip)
d.rectangle([0,0,W,GROUND-14],fill=hx('#bfe3f2'))
d.rectangle([0,GROUND-14,W,H],fill=hx('#8fc06a'))
d.rectangle([0,GROUND,W,GROUND+14],fill=hx('#d8b884')); d.line([0,GROUND,W,GROUND],fill=hx('#b08a55')); d.line([0,GROUND+14,W,GROUND+14],fill=hx('#b08a55'))
d.rectangle([W-38,GROUND-14,W,H],fill=hx('#7fb35a'))
for k,n,x0,w in items:
    if k=='fork':
        cx=x0+w//2
        d.polygon([(cx-9,GROUND+1),(cx+9,GROUND+1),(cx+14,GROUND-16),(cx+16,GROUND-30),(cx+10,GROUND-30),(cx+6,GROUND-16)],fill=hx('#cfae78'),outline=hx('#a07c48'))
        sg,_=bld('post_sign'); strip.alpha_composite(sg,(cx-sg.width-6,GROUND-sg.height+2))
        continue
    im,B=bld(k)
    strip.alpha_composite(im,(x0+(w-B['w'])//2 if k!='station' else x0,GROUND-B['h']+2))
    if k=='station':
        c=spr('ride','coach_0'); strip.alpha_composite(c,(x0+B['w']+2,GROUND-c.height+6))
    if k=='stable':
        hs=spr('ride','horse_stand'); strip.alpha_composite(hs,(x0+w-hs.width-2,GROUND-hs.height+8))
# 人
def person(dd,x,y,col):
    dd.rectangle([x,y,x+4,y+7],fill=hx(col),outline=EDGE)
    dd.rectangle([x,y-4,x+4,y],fill=hx('#f0c090'),outline=EDGE)
off=[i for i in items if i[0]=='office_4'][0]
stg=[i for i in items if i[0]=='stage'][0]
person(d,off[2]+off[3]//2+12,GROUND+2,'#3f6ea0')   # 勇者 at office door
for dx,c in [(6,'#c9b8e8'),(20,'#e3a6a6'),(40,'#a6c9e3')]:
    person(d,stg[2]+dx,GROUND+3,c)
big=strip.resize((W*S,H*S),Image.NEAREST)
D=ImageDraw.Draw(big)
# bubble at office
bx=(off[2]+off[3]//2+12)*S; by=(GROUND-8)*S
D.rounded_rectangle([bx-14,by-62,bx+30,by-16],radius=10,fill='white',outline=EDGE,width=3); D.text((bx-1,by-62),'!',font=F(34),fill=(168,53,47))
# labels
for k,n,x0,w in items:
    cx=(x0+w/2)*S; t=n+('↑' if k=='fork' else '')
    tw=D.textlength(t,font=F(22))
    col=(255,255,255) if k!='fork' else (255,240,200)
    D.rounded_rectangle([cx-tw/2-8,(GROUND+20)*S,cx+tw/2+8,(GROUND+20)*S+34],radius=8,fill=(74,47,27) if k!='fork' else (160,104,58))
    D.text((cx-tw/2,(GROUND+20)*S+3),t,font=F(22),fill=col)
D.text(((W-36)*S,(GROUND-12)*S),'→ 草原',font=F(22),fill=EDGE)
big.save('/home/claude/sketch/k2/street.png')

# ---------- 事務所外觀＋設施 ----------
im,B=bld('office_4'); s2=6
CW,CH,OX,OY=200,124,25,24
cv=Image.new('RGBA',(CW,CH),(0,0,0,0)); g=ImageDraw.Draw(cv)
g.rectangle([0,0,CW,OY+62],fill=hx('#bfe3f2')); g.rectangle([0,OY+62,CW,CH],fill=hx('#8fc06a'))
# 員工宿舍：後面小屋
dorm,DB=bld('house_2'); dorm=dorm.resize((int(DB['w']*.8),int(DB['h']*.8)),Image.NEAREST); cv.alpha_composite(dorm,(OX+4,OY+62-dorm.height+4))
ox=OX+38; oy=OY+70-B['h']
cv.alpha_composite(im,(ox,oy))
# 招待所：右側加一間
ann,AB=bld('home_1'); ann=ann.resize((int(AB['w']*.75),int(AB['h']*.75)),Image.NEAREST); cv.alpha_composite(ann,(ox+B['w']-6,OY+70-ann.height+2))
g=ImageDraw.Draw(cv)
# 醫務室 紅十字招牌（門旁）
dx=ox+B['door']+8; dy=oy+B['dy']-14
g.rectangle([dx,dy,dx+8,dy+8],fill=hx('#ffffff'),outline=EDGE); g.rectangle([dx+3,dy+1,dx+5,dy+7],fill=hx('#d03030')); g.rectangle([dx+1,dy+3,dx+7,dy+5],fill=hx('#d03030'))
# 訓練室 木樁（院子左前）
tx=ox-10; g.rectangle([tx,OY+62,tx+3,OY+74],fill=hx('#8a5a34'),outline=EDGE); g.rectangle([tx-3,OY+65,tx+6,OY+67],fill=hx('#8a5a34'),outline=EDGE)
# 情報站 鴿子籠（屋頂）+ 鴿子
px_,py_=ox+20,oy+6
g.rectangle([px_,py_,px_+9,py_+7],fill=hx('#c89a5a'),outline=EDGE); g.polygon([(px_-1,py_),(px_+4,py_-4),(px_+10,py_)],fill=hx('#a8352f'),outline=EDGE)
g.ellipse([px_+14,py_-10,px_+18,py_-7],fill=hx('#e8e8f0'),outline=EDGE)
# 廚房 煙囪＋煙
cx_=ox+B['w']-22; cy_=oy+4
g.rectangle([cx_,cy_,cx_+5,cy_+10],fill=hx('#9a6b4a'),outline=EDGE)
for i,(a,b,r) in enumerate([(1,-5,3),(4,-11,4),(1,-18,5)]): g.ellipse([cx_+a,cy_+b,cx_+a+r,cy_+b+r],fill=(235,235,235,200))
# 交誼廳 暖燈窗＋笑聲泡泡（右側窗）
wx=ox+B['w']-20; wy=oy+B['h']-34
g.rectangle([wx,wy,wx+6,wy+6],fill=hx('#ffd678'),outline=EDGE)
s2=5
big2=cv.resize((CW*s2,CH*s2),Image.NEAREST); D2=ImageDraw.Draw(big2)
def lab(x,y,t,ax,ay):
    x*=s2;y*=s2;ax*=s2;ay*=s2
    D2.line([x,y,ax,ay],fill=(168,53,47),width=3)
    tw=D2.textlength(t,font=F(26)); D2.rounded_rectangle([x-tw/2-8,y-20,x+tw/2+8,y+20],radius=8,fill=(255,250,240),outline=EDGE,width=3); D2.text((x-tw/2,y-17),t,font=F(26),fill=EDGE)
lab(34,14,'員工宿舍：後面小屋',OX+14,OY+50)
lab(34,112,'訓練室：院子木樁',tx+1,OY+68)
lab(92,8,'情報站：鴿子籠',px_+4,py_-2)
lab(160,10,'廚房：吃飯時間冒煙',cx_+3,cy_-14)
lab(96,116,'醫務室：紅十字招牌',dx+4,dy+8)
lab(166,46,'交誼廳：晚上暖燈、笑聲',wx+3,wy+3)
lab(150,114,'招待所：側邊一間，有客人亮燈',ox+B['w']+12,OY+66)
big2.save('/home/claude/sketch/k2/office.png')
print(strip.size, big.size, big2.size)
