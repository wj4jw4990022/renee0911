# K2-3 野外第二版：每格疊三層（楓之谷式），階梯式草坡上下；手機直式一格剛好一個畫面高
import sys, random
src=open('/home/claude/sketch/k2c/wild.py',encoding='utf-8').read().split("HERO=ken('07_00')")[0]
exec(src)
HERO=ken('07_00')
W,H=300,330
ZC={'grass':dict(sky=(178,214,240),hill=(170,200,150),gr=(126,186,90),grd=(92,148,66),face=(108,166,78),faced=(94,150,68),dirt=(176,136,92)),
    'forest':dict(sky=(165,200,210),hill=(110,150,110),gr=(92,150,74),grd=(66,116,56),face=(78,130,64),faced=(66,116,56),dirt=(140,106,74))}
def slab(d,x0,x1,y,c,bottom=H):
    # 坡面整片是草，只有邊緣一條土坎、零星泥土斑和草叢
    d.rectangle([x0,y,x1,bottom],fill=c['face']+(255,))
    rng=random.Random(x0*7+y)
    for k in range((x1-x0)//6):
        xx=rng.randint(x0,x1); yy=rng.randint(y+12,min(bottom,y+80))
        d.line([xx,yy,xx+3,yy],fill=c['faced']+(255,)); d.point((xx+1,yy-1),fill=c['faced']+(255,))
    for k in range((x1-x0)//60):
        xx=rng.randint(x0+4,x1-14); yy=rng.randint(y+16,min(bottom-6,y+60)); d.ellipse([xx,yy,xx+10,yy+4],fill=c['dirt']+(255,))
    d.rectangle([x0,y,x1,y+5],fill=c['gr']+(255,))
    d.rectangle([x0,y+6,x1,y+8],fill=c['dirt']+(255,))
    d.line([x0,y,x1,y],fill=(63,38,49,255))
def stairs(d,x,y_top,y_bot,c,dirn=1,step=11,sw=10):
    # 階梯式草坡：每階一塊草台，前緣一排小木樁
    n=(y_bot-y_top)//step
    for k in range(n):
        yy=y_top+(k+1)*step-2
        x0=x+dirn*k*sw if dirn>0 else x-(k+1)*sw
        d.rectangle([x0,yy,x0+sw+8,y_bot],fill=c['face']+(255,))
        d.rectangle([x0,yy,x0+sw+8,yy+3],fill=c['gr']+(255,))
        d.rectangle([x0,yy+4,x0+sw+8,yy+5],fill=c['dirt']+(255,))
        d.line([x0,yy,x0+sw+8,yy],fill=(63,38,49,255))
        px=x0+sw+6 if dirn>0 else x0
        d.rectangle([px,yy+1,px+2,yy+6],fill=(150,95,55,255)); d.point((px+1,yy),fill=(63,38,49,255))
def cell(zone,depth,seed,layout):
    random.seed(seed); c=ZC[zone]; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im)
    for y in range(H): d.line([0,y,W,y],fill=tuple(int(v*(0.9+0.1*y/H)) for v in c['sky'])+(255,))
    pts=[(0,80)]+[(x,random.randint(45,85)) for x in range(30,W,45)]+[(W,75),(W,H),(0,H)]
    d.polygon(pts,fill=c['hill']+(255,))
    T1,T2,T3=layout['ys']
    # 後排樹
    tn=['tree','treeM'] if zone=='grass' else ['tree','treeD','treeM']
    for x in range(-6,W,14 if zone=='grass' else 10):
        s=spr('wild',random.choice(tn)); a=s.split()[3]; s=Image.blend(s,Image.new('RGBA',s.size,(200,215,220,255)),0.35); s.putalpha(a)
        put(im,s,x,T1+2-random.randint(0,4))
    slab(d,*layout['top'],T1,c); slab(d,*layout['mid'],T2,c); slab(d,0,W,T3,c)
    for (x,yt,yb,dr) in layout['stairs']: stairs(d,x,yt,yb,c,dr)
    return im
def darkenim(im,f): return darken(im,f)
L1=dict(ys=(118,206,292),top=(0,170),mid=(110,300),stairs=[(150,118,206,1),(70,206,292,-1)])
L2=dict(ys=(118,206,292),top=(130,300),mid=(0,190),stairs=[(112,118,206,-1),(200,206,292,1)])
def P(im,s,x,y): put(im,s,x,y+1)
# 草原 ①：下層是村口和三個岔路口，中層、上層放怪和採集點
g=cell('grass',0,1,L1); T1,T2,T3=L1['ys']
P(g,Image.open(T+'gate.png').crop((50,0,118,57)),0,T3)
for x,k in [(100,'forest'),(165,'waste'),(235,'cap')]:
    d=ImageDraw.Draw(g); top=T3-30
    d.polygon([(x-11,T3),(x+11,T3),(x+3,top),(x-3,top)],fill=(196,156,104,255)); d.line([(x-11,T3),(x-3,top)],fill=(150,115,75,255)); d.line([(x+11,T3),(x+3,top)],fill=(150,115,75,255))
    for k in (-1,1): put(g,spr('wild','bush'),x+k*14-8,top+6)
    put(g,K.SIGN,x+12,T3+1)
P(g,HERO,72,T3)
for x,m in [(150,'z0a'),(230,'z0b')]: P(g,spr('mon',m),x,T2)
for x,m in [(30,'z0a'),(100,'z0c')]: P(g,spr('mon',m),x,T1)
P(g,K.HERB1 if hasattr(K,'HERB1') else spr('wild','sprout'),250,T2)
# 森林 ①：下層據點、中層安全點、上層怪
f=cell('forest',0,11,L2); T1,T2,T3=L2['ys']
P(f,Image.open(OP+'v3_forest.png'),10,T3); P(f,HERO,150,T3)
P(f,Image.open(OP+'v3_safe_forest.png'),20,T2)
for x,m in [(170,'z1a'),(240,'z1b')]: P(f,spr('mon',m),x,T1)
P(f,spr('mon','z1a'),150,T2)
# 森林 ④：三層都有怪、更暗
f4=cell('forest',3,14,L1); T1,T2,T3=L1['ys']
for x,y,m in [(20,T1,'z1d'),(95,T1,'z1e'),(150,T2,'z1c'),(230,T2,'z1d'),(30,T3,'z1c'),(140,T3,'z1d'),(250,T3,'z1b')]: P(f4,spr('mon',m),x,y)
f4=darken(f4,0.4)
S=2
def lab(im,t,notes):
    b=im.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(b); tag(D,W/2,4,t,S)
    for x,y,n in notes: tag(D,x,y,n,S,(120,80,40),14)
    return b
a=lab(g,'草原 ①（大入口）',[(40,268,'村口'),(165,248,'三個岔路口'),(220,180,'中層'),(60,92,'上層')])
b=lab(f,'森林 ①（入口）',[(60,225,'據點'),(50,140,'安全點'),(220,92,'上層：怪')])
c=lab(f4,'森林 ④（最深處）',[(150,40,'三層都是強怪、整格更暗')])
sheet=Image.new('RGBA',(W*S*3+80,H*S+110),(250,246,236,255)); D=ImageDraw.Draw(sheet)
D.text((20,16),'野外第二版：每格疊三層，用階梯式草坡上下（跟村子一樣），手機直著拿一格剛好一個畫面高',font=F(24),fill=(60,40,30))
for i,im in enumerate([a,b,c]): sheet.alpha_composite(im,(20+i*(W*S+20),60))
sheet.save('/home/claude/out/草圖_K2-3_野外_三層.png'); print(sheet.size)
# 手機畫面：森林 ① 
S2=3; ph=Image.new('RGBA',(W*S2,H*S2+70+150),(250,246,236,255)); ph.alpha_composite(f.resize((W*S2,H*S2),Image.NEAREST),(0,70)); D=ImageDraw.Draw(ph)
D.rectangle([0,0,W*S2,70],fill=(74,47,27,255)); D.text((16,8),'春 3 月 12 日　金 1,240',font=F(24),fill='white'); D.text((16,38),'森林 ①（入口）',font=F(20),fill=(255,230,180))
bt=70+H*S2
D.rounded_rectangle([14,bt+8,W*S2-14,bt+58],radius=12,fill=(255,255,255)); D.text((28,bt+18),'◀ 回村子　　他在打蘑菇怪　　小地圖 ▶',font=F(22),fill=(60,40,30))
for i,t in enumerate(['他','案子','事務所','倉庫']):
    x=i*W*S2/4; D.rounded_rectangle([x+8,bt+70,x+W*S2/4-8,bt+142],radius=12,fill=(210,170,120)); D.text((x+W*S2/8-D.textlength(t,font=F(26))/2,bt+90),t,font=F(26),fill=(60,40,30))
fr=Image.new('RGBA',(ph.width+40,ph.height+40),(40,40,40,255)); fr.alpha_composite(ph,(20,20)); fr.save('/home/claude/out/草圖_K2-3_手機畫面_三層.png'); print(fr.size)
