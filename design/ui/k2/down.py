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
    gr=[(92,150,74),(78,132,64),(64,110,56),(50,86,50)]
    def g_(f): return TOP+FLH*f+FLH-14
    def wcol(f): return tuple(int(v*(1-0.16*f)) for v in (120,90,64))
    # 1 背景：最上層天空遠山；下面每層是上一層的地底土牆
    pts=[(0,TOP-6)]+[(x,TOP-14-random.randint(0,10)) for x in range(10,WW,22)]+[(WW,TOP-8),(WW,g_(0)),(0,g_(0))]
    d.polygon(pts,fill=(118,160,118,255))
    for f in range(1,NF):
        c=wcol(f); d.rectangle([0,g_(f-1),WW,g_(f)],fill=c+(255,))
        for k in range(50):
            x=random.randint(0,WW); y=random.randint(g_(f-1)+16,g_(f)-4); d.rectangle([x,y,x+3,y+1],fill=tuple(int(v*0.85) for v in c)+(255,))
        for k in range(6):
            x=random.randint(4,WW-4); d.line([x,g_(f-1)+14,x+random.randint(-4,4),g_(f-1)+26],fill=(96,66,44,255))
    slopes=[]
    for f in range(NF-1):
        ya=g_(f); yb=g_(f+1); right=(f%2==0)
        xa=WW-112 if right else 112; xb2=WW if right else 0
        slopes.append((f,xa,ya,xb2,yb,right))
    # 3 每層的樹
    for f in range(NF):
        for x in range(-4,WW,12 if f<2 else 16):
            t=spr('wild',random.choice(['tree','treeD','treeM'])); t=dark(t,0.18*f+0.15); im.alpha_composite(t,(x,g_(f)-t.height+2))
    # 4 坡：上一層的地到邊緣變成一片往下的土坡（實心，蓋在下一層的樹前面）
    for f,xa,ya,xb2,yb,right in slopes:
        ec=tuple(int(v*(1-0.12*f)) for v in (150,112,76))
        d.polygon([(xa,ya),(xb2,yb),(xa,yb)],fill=ec+(255,))
        for k in range(40):
            t=random.random(); u=random.random(); x=xa+(xb2-xa)*t*u; y=ya+(yb-ya)*t+6
            d.rectangle([x,y,x+3,y+1],fill=tuple(int(v*0.82) for v in ec)+(255,))
    # 5 每層地面（往下走的那一側，地面只到坡頂）
    for f in range(NF):
        gy_=g_(f); x0,x1=0,WW
        for ff,xa,ya,xb2,yb,right in slopes:
            if ff==f: x0,x1=(0,xa) if right else (xa,WW)
        d.rectangle([x0,gy_,x1,gy_+13],fill=gr[f]+(255,)); d.line([x0,gy_,x1,gy_],fill=OUT); d.rectangle([x0,gy_+3,x1,gy_+4],fill=(150,110,74,255))
    # 6 坡面：一條長草的邊＋踩出來的泥土小路＋小石頭
    for f,xa,ya,xb2,yb,right in slopes:
        for k in range(5): d.line([(xa,ya+k),(xb2,yb+k)],fill=gr[f]+(255,) if k<4 else OUT)
        d.line([(xa,ya-1),(xb2,yb-1)],fill=OUT)
        for k in range(1,10):
            t=k/10; x=xa+(xb2-xa)*t; y=ya+(yb-ya)*t; d.rectangle([x-2,y+1,x+2,y+2],fill=(176,136,92,255))
        for k in (2,5,8):
            t=k/10; x=xa+(xb2-xa)*t; y=ya+(yb-ya)*t
            d.rectangle([x+3,y-3,x+5,y-1],fill=(150,150,150,255)); d.point((x+3,y-3),fill=OUT); d.line([(x-4,y),(x-4,y-4)],fill=(108,166,78,255))
    return im
SC=scene()
def put(im,s,x,yfoot): im.alpha_composite(s,(int(x),int(yfoot-s.height)))
def gy(f): return TOP+FLH*f+FLH-14
# 入口：據點、安全點柵欄、採集點、弱怪
put(SC,CABIN,6,gy(0)+1)
fx=CABIN.width+14
dd0=ImageDraw.Draw(SC)
dd0.rectangle([fx,gy(0)-3,fx+78,gy(0)+2],fill=(150,110,70,255))              # 翻過的土
for k in range(6): put(SC,spr('wild','sprout'),fx+2+k*12,gy(0)-1)
put(SC,spr('wild','fence'),fx-1,gy(0)+3)
put(SC,AG.transpose(Image.FLIP_LEFT_RIGHT),fx+60,gy(0)-2)                    # 採集工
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
