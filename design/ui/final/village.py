# 定案村子全景：照 js/map.js 的 VLAY 三層排法、正面建築（design/buildings_front/full），1 單位＝1 點
import json, random
from PIL import Image, ImageDraw
BF='/home/claude/bf/'
line=open('/home/claude/renee0911/js/art.js',encoding='utf-8').read().split('\n')[1]
A=json.loads(line[line.index('{'):line.rindex('}')+1])
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def ken(n,cl='#3f6ea0'):
    m={'#':'#3f2631','S':'#f0c090','H':'#6b4423','C':cl,'c':'#2c4f7a','P':'#8a5a34','p':'#6b4423','k':'#3f2631','x':'#ffffff'}
    im=Image.new('RGBA',(16,16),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(A['ken'][n]):
        if ch!='.': px[i%16,i//16]=hx(m.get(ch,'#ff00ff'))
    return im
def wild(name):
    R=A['wild'][name]; im=Image.new('RGBA',(R['w'],R['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
def bimg(n): return Image.open(BF+n+'.png').convert('RGBA')
V_BASE=118; VOFF=[0,-96,-186]; VTOP=-290; VH=170
VFRONT={'gate':'gate','station':'station','stable':'stable','smith':'smith','guild':'guild','tavern':'tavern','stage':'fountain','inn':'inn','clinic':'clinic','temple':'temple','arena':'arena','mayor':'chief','tailor':'tailor','shop':'shop','monument':'monument','grave':'graveyard','rent':'site','office':'office_2','home':'home_2'}
HOUSE=['house','bluehouse','redhouse','longhouse']
def fn(k,i): return HOUSE[i] if k=='house' else VFRONT.get(k)
def fw(k,i,w=None):
    if w: return w
    return Image.open(BF+fn(k,i)+'.png').size[0]
VLAY=[
 [1,[('garden','菜園',0,56),('house','民宅',0),('well','水井',0,30),('house','民宅',1),('laundry','晒衣繩',0,44),('gapT','',0,70),('rent','空地',0),('house','民宅',2),('house','民宅',3),('home','勇者的家',0),('gapL','',0,84),('guild','冒險者公會',0),('smith','鐵匠鋪',0),('tailor','裁縫店',0),('shop','商店',0),('clinic','診所',0)]],
 [2,[('grave','墓園',0),('monument','紀念碑',0),('mayor','村長家',0),('temple','神殿',0),('arena','鬥技場',0)]],
 [0,[('inn','旅館',0),('tavern','酒館',0),('stage','廣場',0),('office','你的事務所',0),('pond','池塘',0,70),('stable','馬廄',0),('station','驛馬車站',0),('gate','村口',0)]],
]
S=[]; STAIR={}
def put(t,e,x):
    k,n,i=e[0],e[1],e[2]; w=fw(k,i,e[3] if len(e)>3 else None); b=dict(k=k,n=n,i=i,t=t,w=w,x=x); S.append(b); return b
x=150; gT=gL=0
for e in VLAY[0][1]:
    b=put(1,e,x)
    if e[0]=='gapT': gT=x+b['w']/2
    if e[0]=='gapL': gL=x+b['w']/2
    x+=b['w']+10
midEnd=x
r=gT-40
for e in reversed(VLAY[1][1]):
    w=fw(e[0],e[2]); r-=w; put(2,e,r); r-=12
STAIR[1]=(gT-26,gT+22); STAIR[0]=(gL+34,gL-14)
x=20
for e in VLAY[2][1]:
    if e[0]=='stable': x=max(x,STAIR[0][0]+40)
    if e[0]=='gate': x=max(x+30,midEnd+20)
    b=put(0,e,x); x+=b['w']+14
VW=max(b['x']+b['w'] for b in S)+60
topL=min(b['x'] for b in S if b['t']==2)-30; topR=max(b['x']+b['w'] for b in S if b['t']==2)+30
X0=min(0,topL-20)
W=int(VW-X0); H=int(VH-VTOP)
im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im)
Y=lambda y: y-VTOP; Xx=lambda x: x-X0
random.seed(5)
for y in range(H): d.line([0,y,W,y],fill=(int(170+50*y/H),int(208+30*y/H),240,255))
pts=[(0,120)]; xx=0
while xx<W: xx+=random.randint(60,140); pts.append((xx,random.randint(40,120)))
d.polygon(pts+[(W,H),(0,H)],fill=hx('#b4cbe0'))
def tree(x,y,fade=0.0,dark=False):
    t=wild('tree')
    if fade: a=t.split()[3]; ov=Image.new('RGBA',t.size,(170,200,190,255)); t=Image.blend(t,ov,fade); t.putalpha(a)
    im.alpha_composite(t,(int(x),int(y-t.height)))
GR='#76a94f'; GR2='#86bb5e'; GR3='#6c9e48'; DIRT='#b08a5e'; EDGE=hx('#4a2f1b'); STONE='#8f8a84'
# 後方一排森林（上層後面）
for xx in range(0,W,11): tree(xx+random.randint(-3,3),Y(V_BASE+VOFF[2]-30)+random.randint(-4,4),fade=.45)
def tier_ground(t,x0,x1,col):
    gy=Y(V_BASE+VOFF[t]); d.rectangle([Xx(x0),gy,Xx(x1),H],fill=hx(col))
    d.line([Xx(x0),gy,Xx(x1),gy],fill=EDGE); d.rectangle([Xx(x0),gy+1,Xx(x1),gy+4],fill=hx(DIRT))
    for k in range(int(Xx(x0)),int(Xx(x1)),7): d.polygon([(k,gy+4),(k+3,gy+8),(k+6,gy+4)],fill=hx(DIRT))
    return gy
def step_down(xs,t,dirr):   # 階梯式草坡：從第 t 層邊緣 xs 往 dirr 方向下到 t-1 層
    gy0=Y(V_BASE+VOFF[t]); gy1=Y(V_BASE+VOFF[t-1]); n=5; h=(gy1-gy0)/n; w=22
    for i in range(n):
        xa=Xx(xs)+dirr*i*w; y=gy0+i*h
        xb=xa+dirr*w
        d.rectangle([min(xa,xb),y,max(xa,xb),gy1],fill=hx(GR if t==1 else GR3))
        d.rectangle([min(xa,xb),y,max(xa,xb),y+3],fill=hx(DIRT)); d.line([min(xa,xb),y,max(xa,xb),y],fill=EDGE)
        for k in range(int(min(xa,xb)),int(max(xa,xb)),6): d.rectangle([k,y-3,k+1,y],fill=hx('#8a5a34'))
# 上層山丘（最左上）
tier_ground(2,X0,topR,GR3); step_down(topR,2,1)
# 中層台地
tier_ground(1,X0,midEnd,GR); step_down(midEnd,1,1)
# 下層大街
gy0=tier_ground(0,X0,VW,GR2)
# 草地上的小點綴
for _ in range(500):
    x=random.randint(0,W); y=random.randint(0,H)
    px=im.getpixel((min(W-1,x),min(H-1,y)))
    if px[:3] in (hx(GR)[:3],hx(GR2)[:3],hx(GR3)[:3]):
        if random.random()<.2: d.ellipse([x,y,x+random.randint(5,10),y+3],fill=hx(DIRT))
        else: d.polygon([(x,y+3),(x+2,y),(x+4,y+3)],fill=hx('#5e8f3e'))
# 路：下層人行道＋車道；商業區鋪石（旅館～事務所、冒險準備區）
def road(t,x0,x1,stone):
    g=V_BASE+VOFF[t]; d.rectangle([Xx(x0),Y(g),Xx(x1),Y(g+(32 if t==0 else 10))],fill=hx(STONE if stone else '#c9a571'))
    if stone:
        for yy in range(int(Y(g)),int(Y(g+(32 if t==0 else 10))),5):
            off=(yy//5)%2*5
            for xx in range(int(Xx(x0))+off,int(Xx(x1)),10): d.line([xx,yy,xx,yy+4],fill=hx('#77726c'))
            d.line([Xx(x0),yy,Xx(x1),yy],fill=hx('#77726c'))
B={b['k']:b for b in S}
road(0,X0,VW,False); road(0,B['inn']['x']-10,B['office']['x']+B['office']['w']+10,True)
road(1,X0,midEnd,False); road(1,B['guild']['x']-10,B['clinic']['x']+B['clinic']['w']+10,True)
road(2,X0,topR,False)
# 溪＋瀑布：中層邊緣流到池塘
px_=B['pond']['x']+40; wy0=Y(V_BASE+VOFF[1]); wy1=Y(V_BASE)
d.rectangle([Xx(px_)-6,wy0-2,Xx(px_)+6,wy1+4],fill=hx('#5ca0e8'));
for yy in range(int(wy0),int(wy1),6): d.line([Xx(px_)-4,yy,Xx(px_)-4,yy+3],fill=hx('#badaf6')); d.line([Xx(px_)+3,yy+3,Xx(px_)+3,yy+6],fill=hx('#badaf6'))
d.ellipse([Xx(B['pond']['x'])+4,wy1-2,Xx(B['pond']['x'])+B['pond']['w']+14,wy1+14],fill=hx('#5ca0e8'),outline=EDGE)
# 階梯：大街↔中層（勇者的家旁木階梯）、中層↔上層（土階）
def stairs(a,lo,hi,wood):
    y0=Y(V_BASE+VOFF[a+1]); y1=Y(V_BASE+VOFF[a]); n=8
    for i in range(n+1):
        x=Xx(hi+(lo-hi)*i/n); y=y0+(y1-y0)*i/n
        d.rectangle([x-8,y,x+8,y+4],fill=hx('#b07848' if wood else DIRT)); d.line([x-8,y,x+8,y],fill=EDGE)
stairs(0,*STAIR[0],True); stairs(1,*STAIR[1],False)
# 建築
from PIL import ImageFont
F=ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',9)
labels=[]
for b in S:
    g=Y(V_BASE+VOFF[b['t']])
    n=fn(b['k'],b['i'])
    if n:
        bi=bimg(n); im.alpha_composite(bi,(int(Xx(b['x'])+(b['w']-bi.width)//2),int(g-bi.height+2)))
    elif b['k']=='garden':
        for k in range(4): d.rectangle([Xx(b['x'])+4+k*13,g-8,Xx(b['x'])+13+k*13,g],fill=hx('#8a5a34')); d.rectangle([Xx(b['x'])+6+k*13,g-12,Xx(b['x'])+11+k*13,g-8],fill=hx('#3c8c46'))
    elif b['k']=='well':
        x=Xx(b['x']); d.rectangle([x+6,g-14,x+24,g],fill=hx('#9a9aa0'),outline=EDGE); d.rectangle([x+4,g-26,x+26,g-22],fill=hx('#b07848'),outline=EDGE); d.line([x+8,g-22,x+8,g-14],fill=EDGE); d.line([x+22,g-22,x+22,g-14],fill=EDGE)
    elif b['k']=='laundry':
        x=Xx(b['x']); d.line([x+4,g-24,x+4,g],fill=EDGE,width=2); d.line([x+40,g-24,x+40,g],fill=EDGE,width=2); d.line([x+4,g-22,x+40,g-20],fill=EDGE)
        for k,c in enumerate(['#de4646','#5ca0e8','#fff6e8']): d.rectangle([x+9+k*10,g-20,x+16+k*10,g-11],fill=hx(c),outline=EDGE)
    if b['n']: labels.append((Xx(b['x'])+b['w']/2,g+6,b['n']))
# 人：勇者在事務所門口、村民、商人
def person(n,x,t,cl):
    p=ken(n,cl); im.alpha_composite(p,(int(Xx(x)),int(Y(V_BASE+VOFF[t])+8)))
HEROX=B['office']['x']+B['office']['w']//2+14
person('08_02',HEROX,0,'#3f6ea0')
kk=list(A['ken'])
for x,t,c in [(B['stage']['x']+20,0,'#c98a1c'),(B['tavern']['x']+30,0,'#a02830'),(B['smith']['x']+40,1,'#784e2c'),(B['guild']['x']+30,1,'#3c8c46'),(B['temple']['x']+20,2,'#b0704a'),(B['well']['x']+5,1,'#de4646'),(B['station']['x']+30,0,'#4a6a8a')]:
    person(kk[(int(x)//7)%len(kk)],x,t,c)
# 前景：樹叢＋柵欄
for xx in range(0,W,26):
    t=wild('tree');
for xx in range(-6,W,28):
    d.ellipse([xx,H-14,xx+30,H+16],fill=hx('#5e8f3e'),outline=EDGE)
for xx in range(0,W,9): d.rectangle([xx,H-24,xx+2,H-12],fill=hx('#b07848'))
d.line([0,H-21,W,H-21],fill=hx('#784e2c'),width=2)
im.save('/home/claude/fin/village_raw.png')
json.dump({'labels':labels,'hero':[Xx(HEROX)+8,Y(V_BASE)+8],'W':W,'H':H,'office':Xx(B['office']['x']+B['office']['w']//2),'guild':[Xx(B['guild']['x']+B['guild']['w']//2),Y(V_BASE+VOFF[1])-60]},open('/home/claude/fin/village.json','w'),ensure_ascii=False)
print(W,H,list(A['ken'])[:12])
