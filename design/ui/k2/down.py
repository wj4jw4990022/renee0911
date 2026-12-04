# 乙：野外越深越往下走（以森林路線為例）
SRC=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def s_normal():")])
import random
def spr(cat,name):
    R=A[cat][name]; im=Image.new('RGBA',(R['w'],R['h'])); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
def dark(im,f):
    import numpy as np
    a=np.array(im).astype(float); a[...,:3]=a[...,:3]*(1-f)+np.array([20,14,40])*f; return Image.fromarray(a.clip(0,255).astype('uint8'))
def bld(name):
    R=A['bld'][name]; im=Image.new('RGBA',(R['w'],R['h'])); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(A['bpal'][A['bch'].index(ch)])
    return im
CABIN=Image.open('/home/claude/dw/design/buildings_front/full/outpost_forest.png').convert('RGBA')
SAFE=Image.open('/home/claude/dw/design/buildings_front/full/safe_forest.png').convert('RGBA')
WW,FLH,TOP=300,74,46            # 寬、每層高、地面以上天空
NF=4; HH=TOP+FLH*NF
OUT=hx('#3f2631')
def scene():
    random.seed(4)
    im=Image.new('RGBA',(WW,HH),(170,205,215,255)); d=ImageDraw.Draw(im)
    for y in range(TOP+6): d.line([0,y,WW,y],fill=(170,205,215,255))
    gr=[(92,150,74),(78,132,64),(64,110,56),(50,86,50)]
    for f in range(NF):
        gy=TOP+FLH*f+FLH-14      # 這層地面
        top=TOP+FLH*f-(0 if f else 30)
        # 背景：上面那層地底的土牆（第一層是天空＋遠山）
        if f==0:
            pts=[(0,TOP-6)]+[(x,TOP-14-random.randint(0,10)) for x in range(10,WW,22)]+[(WW,TOP-8),(WW,gy),(0,gy)]
            d.polygon(pts,fill=(118,160,118,255))
        else:
            c=tuple(int(v*(1-0.16*f)) for v in (120,90,64))
            d.rectangle([0,TOP+FLH*f-14,WW,gy],fill=c+(255,))
            for k in range(40):
                x=random.randint(0,WW); y=random.randint(TOP+FLH*f-12,gy-4); d.rectangle([x,y,x+3,y+1],fill=tuple(int(v*0.85) for v in c)+(255,))
            for k in range(6):      # 樹根
                x=random.randint(4,WW-4); d.line([x,TOP+FLH*f-14,x+random.randint(-4,4),TOP+FLH*f-2],fill=(96,66,44,255))
        # 背景樹
        for x in range(-4,WW,12 if f<2 else 16):
            t=spr('wild',random.choice(['tree','treeD','treeM'])); t=dark(t,0.18*f+0.15); im.alpha_composite(t,(x,gy-t.height+2))
        # 地面
        d.rectangle([0,gy,WW,gy+14],fill=gr[f]+(255,)); d.line([0,gy,WW,gy],fill=OUT); d.rectangle([0,gy+3,WW,gy+4],fill=(150,110,74,255))
    # 層和層之間的坡（之字形：右、左、右）
    for f in range(NF-1):
        gy=TOP+FLH*f+FLH-14; ny=gy+FLH; right=(f%2==0)
        x0=WW-44 if right else 4
        for k in range(8):
            yy=gy+k*9; xx=x0+(k*4 if right else 36-k*4)
            d.rectangle([xx,yy,xx+12,yy+3],fill=gr[f]+(255,)); d.line([xx,yy,xx+12,yy],fill=OUT); d.rectangle([xx+11,yy+1,xx+12,yy+5],fill=(150,95,55,255))
    return im
SC=scene()
def put(im,s,x,yfoot): im.alpha_composite(s,(int(x),int(yfoot-s.height)))
def gy(f): return TOP+FLH*f+FLH-14
# 入口：據點、安全點柵欄、採集點、弱怪
put(SC,CABIN,6,gy(0)+1)
fx=CABIN.width+10
put(SC,SAFE,fx,gy(0)+1)
MON={f:[spr('mon',k) for k in ks] for f,ks in {0:['z1a','z1a'],1:['z1a','z1b'],2:['z1b','z1c'],3:['z1c','z1d','z1d']}.items()}
for f,ms in MON.items():
    for i,m in enumerate(ms):
        put(SC,dark(m,0.1*f),(250+i*22) if f==0 else (110+i*26 if f%2==0 else 70+i*26),gy(f)+1)
put(SC,spr('wild','mush'),40,gy(1)+1); put(SC,spr('wild','rock'),150,gy(2)+1); put(SC,spr('wild','skull'),30,gy(3)+1)
HERO_X,HERO_F=60,2
put(SC,HERO,HERO_X,gy(HERO_F)+1)
# 精英怪記號
dd=ImageDraw.Draw(SC); ex=150; ey=gy(3)-22; dd.polygon([(ex,ey),(ex+4,ey+6),(ex-4,ey+6)],fill=(250,200,70,255),outline=OUT)
# ---------- 左：整條路線剖面 ----------
K=6
prof=SC.resize((WW*K,HH*K),Image.NEAREST)
D=ImageDraw.Draw(prof)
names=['森林入口（地面）','森林 ①（往下一層）','森林 ②（再往下）','森林深處（最下面）']
notes=['據點獵人小屋・安全點柵欄・採集・弱的怪','普通的怪','偏強的怪・越來越暗','強敵・精英怪出沒・最暗']
for f in range(NF):
    y=(TOP+FLH*f+4)*K if f else 4*K
    lx=WW*K//2-210
    D.rounded_rectangle([lx,y,lx+420,y+92],radius=12,fill=(255,246,232,235),outline=(63,38,49),width=4)
    D.text((lx+16,y+8),names[f],font=F(34,True),fill=(63,38,49)); D.text((lx+16,y+52),notes[f],font=F(22),fill=(120,78,44))
D.text((10,(TOP-36)*K),'← 從草原的岔路口走進來',font=F(28,True),fill=(63,38,49))
# ---------- 右：手機畫面（鏡頭跟著他）----------
def phone_at(hx_,hf,label):
    vw,vh=OW/8,OH/8   # 一格畫素＝畫面 8 點（約 1.7 倍視野）
    cx=hx_+8; cy=gy(hf)-8
    x0=max(0,min(WW-vw,cx-vw/2)); y0=max(0,min(HH-vh,cy-vh*0.55))
    crop=SC.crop((int(x0),int(y0),int(x0+vw)+1,int(y0+vh)+1)).resize(((int(vw)+1)*8,(int(vh)+1)*8),Image.NEAREST).crop((0,0,OW,OH))
    im=crop.copy(); chrome2(im); g=lay(); hud(im,g); nav(g); strip(g); tabbar(im,g)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    hint(im,14,150,label)
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
p1=phone_at(HERO_X,HERO_F,'他在森林 ②：往上看得到 ①、往下看得到深處的邊')
pr=prof
scale=p1.height/pr.height
if scale<1: pr=pr.resize((int(pr.width*scale),p1.height),Image.LANCZOS)
W=pr.width+p1.width+L(80); H=max(pr.height,p1.height)+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); Dd=ImageDraw.Draw(sh)
Dd.text((L(20),L(14)),'乙、越深越往下走（以森林為例）：整條路線剖面',font=F(L(20),True),fill=(63,38,49))
Dd.text((pr.width+L(50),L(14)),'手機畫面（鏡頭跟著他）',font=F(L(20),True),fill=(63,38,49))
sh.alpha_composite(pr,(L(20),L(70))); sh.alpha_composite(p1,(pr.width+L(50),L(70)))
sh.convert('RGB').save('/home/claude/k2down/草圖_K2-3_野外越深越往下.png'); print(sh.size)
