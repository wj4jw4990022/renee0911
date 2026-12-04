# 野外據點：同一棟原木小屋當基底，Claude 依區域補細節
import numpy as np, colorsys, sys
from PIL import Image
BASE='/home/claude/sketch/ai/thick/cabin.png'
O=(63,38,49,255)
PADL,PADT,PADR=26,16,30
def load():
    b=Image.open(BASE).convert('RGBA'); W,H=b.size
    c=Image.new('RGBA',(W+PADL+PADR,H+PADT+8),(0,0,0,0)); c.alpha_composite(b,(PADL,PADT)); return c
def P(c,x,y,col): 
    if 0<=x<c.width and 0<=y<c.height: c.putpixel((x,y),col if len(col)==4 else col+(255,))
def spr(c,x0,y0,art,leg):
    rows=[r for r in art.strip('\n').split('\n')]
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in ' .': continue
            P(c,x0+i,y0+j,O if ch=='o' else leg[ch])
def recolor(c,box,fn):
    x0,y0,x1,y1=box
    for y in range(y0,y1):
        for x in range(x0,x1):
            p=c.getpixel((x,y))
            if p[3]==0 or p[:3]==O[:3]: continue
            c.putpixel((x,y),fn(p))
def hsv(dh=0,ds=1,dv=1):
    def f(p):
        h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in p[:3]])
        r,g,b=colorsys.hsv_to_rgb((h+dh)%1,min(1,s*ds),min(1,v*dv)); return (int(r*255),int(g*255),int(b*255),255)
    return f
def iswood(p):
    h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in p[:3]]); return 0.0<=h<=0.12 and s>0.3
def only(fn,cond):
    return lambda p: fn(p) if cond(p) else p
def top(c,x):
    for y in range(c.height):
        if c.getpixel((x,y))[3]>0: return y
    return None
# 屋頂上緣（基底座標 + 偏移）
RX0,RX1=PADL+0,PADL+86
def capline(c,cols,thick,leg,chance=1.0,seed=1):
    rng=np.random.default_rng(seed)
    for x in range(RX0,RX1):
        t=top(c,x)
        if t is None or t>PADT+34: continue
        if rng.random()>chance: continue
        k=thick if isinstance(thick,int) else int(rng.integers(thick[0],thick[1]+1))
        for d in range(1,k+1):
            P(c,x,t+d,cols[min(d-1,len(cols)-1)])
        P(c,x,t,O)
def ground(c): return c

# ---------- 共用小物件 ----------
WOODPILE='''
.oooooooo.
oaoaoaoaoo
obobobobob
oooooooooo
oaoaoaoaoo
obobobobob
oooooooooo
.oaoaoaoao
.obobobobo
.ooooooooo'''
WP={'a':(214,160,104),'b':(150,90,55)}
BARREL='''
.oooooo.
oabbbbao
occcccco
oabbbbao
oabbbbao
occcccco
oabbbbao
.oooooo.'''
BR={'a':(120,70,45),'b':(176,112,70),'c':(160,160,170)}
CRATE='''
oooooooo
oabbbbao
oboaaobo
obaoobao
obaoobao
oboaaobo
oabbbbao
oooooooo'''
CR={'a':(150,95,55),'b':(205,145,90)}
LANTERN='''
.ooo.
oaaao
oyyyo
oyYyo
oyyyo
ooooo'''
LT={'a':(90,90,100),'y':(250,200,80),'Y':(255,245,190)}

def forest(c):
    capline(c,[(110,160,70),(80,125,55)],(1,3),{},chance=0.55,seed=3)
    ANT='''
o.o.......o.o
oao.o...o.oao
.oaoao.oaoao.
..oaaaoaaao..
....oaaao....
.....ooo.....'''
    spr(c,PADL+36,PADT+30,ANT,{'a':(235,220,190)})
    PELT='''
..oo...oo..
.oaaoooaao.
.oabbbbbao.
..obbbbbo..
..obbcbbo..
..obbbbbo..
...obbbo...
...oaoao...
...oo.oo...'''
    # 晒毛皮的木架
    for y in range(PADT+36,PADT+65): P(c,PADL-6,y,O); P(c,PADL-5,y,(140,85,50)); P(c,PADL-4,y,O)
    for x in range(PADL-12,PADL+2): P(c,x,PADT+36,O); P(c,x,PADT+37,(170,105,60)); P(c,x,PADT+38,O)
    spr(c,PADL-16,PADT+39,PELT,{'a':(120,75,45),'b':(165,110,70),'c':(205,160,115)})
    spr(c,PADL+88,PADT+55,WOODPILE,WP)
    BOW='''
.oo...
oaoo..
oa.oo.
oa..oo
oa...o
oa...o
oa...o
oa..oo
oa.oo.
oaoo..
.oo...'''
    spr(c,PADL+82,PADT+43,BOW,{'a':(150,90,50)})
    return c

def oasis(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(0.02,0.55,1.18),iswood))
    # 屋頂蓋上條紋布
    rng=np.random.default_rng(2)
    for x in range(RX0,RX1):
        t=top(c,x)
        if t is None or t>PADT+34: continue
        col=(235,215,170) if ((x-RX0)//4)%2==0 else (200,90,70)
        for d in range(1,3): P(c,x,t+d,col)
    PALM='''
...oo....oo...
..oggo..oggo..
.oggggooggggo.
oggo.oggo.oggo
.oo.oggggo.oo.
...oggoogg o..
..ogo.ob.ogo..
..oo..ob..oo..
......ob......
......oco.....
......ob......
......ob......
......oco.....
......ob......
......ob......
......oco.....
......ob......
......ob......
.....oobo.....
....ooooo.....'''
    spr(c,0,PADT+45,PALM,{'g':(95,160,70),'b':(170,120,70),'c':(130,85,50)})
    POT='''
..oooo..
.oaaaao.
oooooooo
obbbbbbo
oabbbbbo
obbbbbbo
.obbbbo.
..oooo..'''
    PT={'a':(150,80,50),'b':(205,120,75)}
    spr(c,PADL+84,PADT+57,POT,PT); spr(c,PADL+93,PADT+59,POT[:0]+'''
.oooo.
oaaaao
obbbbo
obbbbo
.oooo.''',PT)
    WELL='''
.oooooooooo.
oaaaaaaaaaao
oo..o..o..oo
.o..o..o..o.
.o.oooooo.o.
oooooooooooo
obcbcbcbcbco
occbccbccbco
obcbcbcbcbco
oooooooooooo'''
    spr(c,PADL+98,PADT+54,WELL,{'a':(170,110,65),'b':(200,190,170),'c':(160,150,135)})
    return c

def mine(c):
    recolor(c,(0,0,c.width,PADT+34),hsv(0,0.6,0.85))
    # 鐵軌
    gy=PADT+64
    for x in range(PADL+80,c.width):
        P(c,x,gy-1,(110,110,120)); P(c,x,gy-2,O)
    for x in range(PADL+82,c.width,5):
        for y in range(gy-2,gy+1): P(c,x,y,(120,75,45))
    CART='''
..o.oo.o.oo...
.ocoddocddcoo.
.odddcdddcddo.
oooooooooooooo
oaaaaaaaaaaaao
oabbbbbbbbbbao
oabbbbbbbbbbao
oaaaaaaaaaaaao
.ooooooooooooo.
..ooo....ooo..
.oeeeo..oeeeo.
..ooo....ooo..'''
    spr(c,PADL+86,PADT+51,CART,{'a':(90,90,100),'b':(130,130,140),'c':(240,190,70),'d':(110,105,115),'e':(70,70,80)})
    PICK='''
.oooo.....
oaaaaoo...
.ooooaao..
....obo.o.
....obo..o
....obo...
....obo...
....obo...
....obo...
....obo...
....obo...
.....o....'''
    spr(c,PADL-10,PADT+52,PICK,{'a':(160,165,175),'b':(150,95,55)})
    spr(c,PADL-2,PADT+57,CRATE,CR)
    spr(c,PADL+52,PADT+39,LANTERN,LT)
    ROCK='''
...ooo....
..oaabo...
.oaabbooo.
oaabbbabbo
oabbbbbbbo
oooooooooo'''
    spr(c,PADL-20,PADT+59,ROCK,{'a':(160,155,160),'b':(120,115,125)})
    return c

def coast(c):
    # 牆刷成褪色藍
    recolor(c,(PADL,PADT+31,PADL+86,PADT+59),only(lambda p:(lambda v:(int(80+v*0.45),int(120+v*0.5),int(150+v*0.45),255))(sum(p[:3])/3),iswood))
    # 碼頭：整棟往上墊
    NET='''
oooooooo
oaoaoaoo
o.o.o.ao
oaoaoaoo
.o.o.ao.
.oaoaoo.
..o.ao..
..oooo..'''
    spr(c,PADL+2,PADT+38,NET,{'a':(225,210,170)})
    spr(c,PADL+88,PADT+57,BARREL,BR)
    FISH='''
.o.oo.o.
oaoaaoao
.ooooo..'''
    spr(c,PADL+88,PADT+54,FISH,{'a':(170,190,210)})
    GULL='''
oo...oo
oaooobo
.oaaao.
..ooooo
...oo..'''
    spr(c,PADL+30,PADT+3,GULL,{'a':(245,245,245),'b':(200,200,210)})
    # 碼頭板與柱
    y=PADT+64
    for x in range(PADL-14,c.width-4):
        P(c,x,y,O); P(c,x,y+1,(170,120,75) if (x//6)%2 else (150,100,60)); P(c,x,y+2,O)
    for x in [PADL-10,PADL+20,PADL+60,PADL+100]:
        for yy in range(y+3,y+8): P(c,x,yy,O); P(c,x+1,yy,(120,80,50)); P(c,x+2,yy,O)
    for x in range(PADL-14,c.width-4):
        for yy in range(y+5,y+8):
            if c.getpixel((x,yy))[3]==0: P(c,x,yy,(110,170,220) if (x+yy)%5 else (190,225,245))
    BOAT='''
o.........o
oaoooooooao
.oaaaaaaao.
..ooooooo..'''
    spr(c,PADL+92,PADT+66,BOAT,{'a':(190,110,70)})
    return c

def snow(c):
    # 煙囪
    CH='''
oooooo
oaabao
oaabao
oaaaao
oabaao
oaabao
oaaaao'''
    spr(c,PADL+58,PADT+4,CH,{'a':(150,145,150),'b':(115,110,120)})
    capline(c,[(250,252,255),(250,252,255),(215,230,245)],(2,4),{},seed=5)
    for x in range(PADL+58,PADL+64): P(c,x,PADT+3,O); P(c,x,PADT+4,(250,252,255))
    SMOKE='''
...oo..
..oaao.
.oaaao.
..ooo..
.oo....
oaao...
.oo....'''
    spr(c,PADL+59,PADT-4,SMOKE,{'a':(220,220,225)})
    # 冰柱：屋簷下
    for x in list(range(PADL+1,PADL+13,3))+list(range(PADL+73,PADL+85,3)):
        for d,col in enumerate([(200,230,250),(200,230,250),(170,210,240)]):
            P(c,x,PADT+33+d,col)
        P(c,x,PADT+36,O)
    spr(c,PADL+88,PADT+55,WOODPILE,WP)
    SLED='''
oooooooooooo.
oaaaaaaaaaaoo
.o.o....o.o..
oooooooooooo.
.obbbbbbbbbbo
..oooooooooo.'''
    spr(c,PADL-15,PADT+59,SLED,{'a':(180,60,55),'b':(170,170,180)})
    # 地上積雪
    for x in range(c.width):
        if c.getpixel((x,PADT+64))[3]>0 or x<PADL-16 or x>PADL+100: continue
    return c

def front(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(-0.02,0.6,0.7),iswood))
    FLAG='''
o.......
oooooo..
oaaaaaoo
oabbbaao
oaaaaaoo
oooooo..
o.......
o.......
o.......
o.......'''
    spr(c,PADL+42,PADT-9,FLAG,{'a':(170,45,45),'b':(240,200,80)})
    SH='''
.oooooo.
oaabbaao
oabccbao
oabccbao
.oabbao.
..oaao..
...oo...'''
    spr(c,PADL+39,PADT+28,SH,{'a':(120,120,130),'b':(170,45,45),'c':(240,200,80)})
    STAKE='''
..o..
.oao.
.oao.
oabao
oabao
oabao
oabao
oabao
oabao
oabao
oooooo'''
    for x in list(range(PADL-24,PADL+4,5))+list(range(PADL+84,c.width-4,5)):
        spr(c,x,PADT+54,STAKE,{'a':(150,100,60),'b':(110,70,45)})
    BRZ='''
.o.oo.o.
oyoyyoyo
.oyRRyo.
oooooooo
oaaaaaao
.oaaaao.
..o..o..
.oo..oo.'''
    spr(c,PADL+22,PADT+57,BRZ,{'y':(255,190,60),'R':(230,80,40),'a':(80,75,85)})
    spr(c,PADL+57,PADT+57,BRZ,{'y':(255,190,60),'R':(230,80,40),'a':(80,75,85)})
    return c

def safe(c=None):
    # 安全點：矮木柵欄圍一塊空地，裡面放該區素材（這裡放藥草和礦石）
    c=Image.new('RGBA',(70,30),(0,0,0,0))
    for x in range(2,68):
        if 28<=x<=40: continue
        for y in (16,21): P(c,x,y,O); P(c,x,y+1,(200,140,85)); P(c,x,y+2,O)
    for x in list(range(2,28,6))+list(range(41,68,6)):
        if x>66: x=66
        for y in range(12,28): P(c,x,y,O); P(c,x+1,y,(180,120,70)); P(c,x+2,y,O)
        P(c,x+1,11,O)
    for x in range(0,70): P(c,x,28,(150,110,70)); P(c,x,29,O)
    HERB='''
.o.o.o.
oaoaoao
.oaaao.
oaaaaao
.ooooo.'''
    spr(c,10,22,HERB,{'a':(100,170,80)}); spr(c,50,22,HERB,{'a':(100,170,80)})
    return c

names={'forest':('獵人小屋（森林）',forest),'oasis':('綠洲營地（荒地）',oasis),'mine':('礦工營地（礦坑）',mine),
       'coast':('小漁港（海岸）',coast),'snow':('山屋（雪山）',snow),'front':('前線堡壘（魔王城前）',front)}
for k,(n,f) in names.items():
    im=f(load()); im=im.crop(im.getbbox()); im.save(f'/home/claude/sketch/outpost/{k}.png'); print(k,im.size)
s=safe(); s.save('/home/claude/sketch/outpost/safe.png')
