# K2-3 野外草圖：草原大入口（三個岔路口）＋每區 4 格越深越暗＋路線入口據點＋王都驛站
import sys, random
sys.argv=['x']
exec(open('/home/claude/sketch/ai/scene.py',encoding='utf-8').read().split("guild=Image.open")[0])
sys.path.insert(0,'/home/claude/sketch/outpost')
import props_k as K
def spr(cat,name):
    R=A[cat][name]; im=Image.new('RGBA',(R['w'],R['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
T='/home/claude/sketch/ai/thick/'; OP='/home/claude/sketch/outpost/'
def kt(p,n): im=Image.open(f'/home/claude/kenney/{p}/Tiles/tile_{n:04d}.png').convert('RGBA'); return im.crop(im.getbbox())
CW,CH,GY=300,150,126
ZONE={'grass':dict(sky=(178,214,240),hill=(170,200,150),gr=(118,176,84),dirt=(190,150,100)),
      'forest':dict(sky=(170,205,215),hill=(110,150,110),gr=(86,140,70),dirt=(150,115,80)),
      'waste':dict(sky=(235,215,175),hill=(215,180,130),gr=(205,170,110),dirt=(180,140,90)),
      'cap':dict(sky=(178,214,240),hill=(165,180,200),gr=(150,150,160),dirt=(170,165,170))}
def darken(im,f):
    if f<=0: return im
    a=np.array(im).astype(float); a[...,:3]=a[...,:3]*(1-f)+np.array([30,20,50])*f*0.6; return Image.fromarray(a.clip(0,255).astype('uint8'))
def bg(z,seed):
    random.seed(seed); c=ZONE[z]; im=Image.new('RGBA',(CW,CH)); d=ImageDraw.Draw(im)
    for y in range(GY): d.line([0,y,CW,y],fill=tuple(int(v*(0.92+0.08*y/GY)) for v in c['sky'])+(255,))
    pts=[(0,70)]+[(x,random.randint(40,75)) for x in range(30,CW,45)]+[(CW,65),(CW,GY),(0,GY)]
    d.polygon(pts,fill=c['hill']+(255,))
    d.rectangle([0,GY-14,CW,CH],fill=c['gr']+(255,))
    d.rectangle([0,GY-3,CW,GY+3],fill=c['dirt']+(255,))
    d.line([0,GY-14,CW,GY-14],fill=tuple(int(v*0.8) for v in c['gr'])+(255,))
    return im
def put(im,s,x,y=GY): im.alpha_composite(s,(int(x),int(y-s.height+1)))
def backrow(im,names,y,n,seed,fade=0.35):
    random.seed(seed)
    for i in range(n):
        s=spr('wild',random.choice(names)); a=s.split()[3]
        s=Image.blend(s,Image.new('RGBA',s.size,(200,215,220,255)),fade); s.putalpha(a)
        put(im,s,i*CW/n+random.randint(-4,4),y+random.randint(-3,2))
def mons(im,zone_i,depth,seed):
    random.seed(seed); pool={0:'aab',1:'abbc',2:'bccd',3:'cdde'}[depth]
    for x in random.sample(range(60,CW-30,30),3 if depth<3 else 4):
        put(im,spr('mon',f'z{zone_i}{random.choice(pool)}'),x,GY+2)
def tag(D,x,y,t,S,col=(74,47,27),fs=17):
    tw=D.textlength(t,font=F(fs)); D.rounded_rectangle([x*S-tw/2-6,y*S,x*S+tw/2+6,y*S+fs+8],radius=6,fill=col); D.text((x*S-tw/2,y*S+2),t,font=F(fs),fill='white')
def crossroad(im,x,kind):
    d=ImageDraw.Draw(im); top=62
    d.polygon([(x-16,GY-12),(x+16,GY-12),(x+4,top),(x-4,top)],fill=(196,156,104,255))
    d.line([(x-16,GY-12),(x-4,top)],fill=(150,115,75,255)); d.line([(x+16,GY-12),(x+4,top)],fill=(150,115,75,255))
    if kind=='forest':
        for k in range(5): s=spr('wild','treeD'); put(im,s.resize((10,19),Image.NEAREST),x-24+k*10,top+2)
    if kind=='waste':
        d.polygon([(x-26,top+2),(x-18,top-10),(x+18,top-10),(x+26,top+2)],fill=(205,160,110,255)); put(im,spr('wild','cactus').resize((8,10),Image.NEAREST),x+6,top+1)
    if kind=='cap':
        c=Image.open(T+'castle.png'); c=c.resize((c.width//3,c.height//3),Image.NEAREST); c=Image.blend(c,Image.new('RGBA',c.size,(170,190,215,255)),0.35); put(im,c,x-c.width//2,top+2)
    put(im,K.SIGN,x+18,GY-6)
HERO=ken('07_00')
OUT=[]
# ---------- 1 草原（大入口） ----------
def grass_cells():
    cells=[]
    c=bg('grass',1); backrow(c,['tree','treeM'],GY-14,12,1)
    put(c,Image.open(T+'gate.png'),-60,GY+2)
    for x,k in [(110,'forest'),(180,'waste'),(250,'cap')]: crossroad(c,x,k)
    put(c,HERO,70,GY+2); put(c,spr('mon','z0a'),280,GY+2)
    cells.append((c,'① 草原（大入口）'))
    for i,(nm,seed) in enumerate([('② 草原平地',2),('③ 茂林草原',3),('④ 草原深處',4)],1):
        c=bg('grass',seed); backrow(c,['tree','treeM','treeD'],GY-14,8+i*4,seed)
        for k in range(i*2): put(c,spr('wild',random.choice(['bush','sprout','rock','stump'])),random.randint(10,CW-20),GY-10)
        mons(c,0,i,seed); cells.append((darken(c,0.12*i),nm))
    return cells
def forest_cells():
    cells=[]
    for i,(nm,seed) in enumerate([('① 森林入口',11),('② 林間小徑',12),('③ 幽暗密林',13),('④ 森林深處',14)]):
        c=bg('forest',seed); backrow(c,['tree','treeD','treeM'],GY-14,14+i*3,seed,fade=0.25)
        for k in range(2+i): put(c,spr('wild',random.choice(['mush','log','stump','bush'])),random.randint(10,CW-20),GY-10)
        if i==0:
            o=Image.open(OP+'v3_forest.png'); put(c,o,30,GY+1); s=Image.open(OP+'v3_safe_forest.png'); put(c,s,200,GY+1); put(c,HERO,170,GY+2)
        else: mons(c,1,i,seed)
        cells.append((darken(c,0.13*i),nm))
    return cells
def capital():
    c=Image.new('RGBA',(CW*2,CH)); a=bg('cap',21); b=bg('cap',22); c.alpha_composite(a,(0,0)); c.alpha_composite(b,(CW,0))
    d=ImageDraw.Draw(c); d.rectangle([0,GY-14,CW*2,CH],fill=(150,150,160,255))
    for x in range(0,CW*2,8): d.line([x,GY-14,x,GY+3],fill=(130,130,140,255))
    put(c,Image.open(T+'castle.png'),10,GY-12); put(c,Image.open(T+'bluehouse.png'),120,GY-12); put(c,Image.open(T+'redhouse.png'),200,GY-12)
    put(c,Image.open(T+'coachstop.png'),300,GY-12)
    for k,(z,lab) in enumerate([(3,'礦坑'),(4,'海岸'),(5,'雪山'),(6,'魔王城')]):
        co=spr('ride','coach_0'); x=395+k*50; put(c,co,x,GY+1); put(c,K.SIGN,x+co.width-6,GY-co.height+8)
    put(c,HERO,380,GY+2)
    return c
S=2
def strip(cells,title,lw=None):
    W=CW*len(cells); im=Image.new('RGBA',(W,CH))
    for i,(c,_) in enumerate(cells): im.alpha_composite(c,(i*CW,0))
    big=im.resize((W*S,CH*S),Image.NEAREST); D=ImageDraw.Draw(big)
    for i,(c,n) in enumerate(cells):
        if i: D.line([i*CW*S,0,i*CW*S,CH*S],fill=(255,255,255,200),width=3)
        tag(D,i*CW+CW/2,4,n,S)
    return big
g=strip(grass_cells(),'草原'); f=strip(forest_cells(),'森林')
cap=capital(); cb=cap.resize((cap.width*S,CH*S),Image.NEAREST); D=ImageDraw.Draw(cb)
tag(D,CW,4,'王都：驛站前四台馬車，車頭掛「礦坑／海岸／雪山／魔王城」牌子',S)
# 草原標註
D2=ImageDraw.Draw(g)
for x,t in [(110,'往西：森林'),(180,'往北：荒地'),(250,'往東：王都')]: tag(D2,x,38,t,S,(120,80,40),15)
tag(D2,20,96,'村口',S,(120,80,40),15)
D3=ImageDraw.Draw(f); tag(D3,75,40,'據點（獵人小屋）',S,(120,80,40),15); tag(D3,230,62,'安全點',S,(120,80,40),15)
# 拼成一張
pad=50; Wt=max(g.width,f.width,cb.width)
sheet=Image.new('RGBA',(Wt+40,g.height+f.height+cb.height+pad*3+60),(250,246,236,255)); D=ImageDraw.Draw(sheet)
y=20
for im,t in [(g,'一、草原＝全世界的大入口：從村口出來，路上三個岔路口（土路往畫面上方遠處延伸＋路標），往右走到底是草原那串'),(f,'二、每區 4 格（以森林為例）：從岔路口轉進來先到入口，入口有據點和安全點；往右一格一格越深越暗、強的怪越多'),(cb,'三、王都：走到驛站前，搭掛那區牌子的馬車去後面四區')]:
    D.text((20,y),t,font=F(22),fill=(60,40,30)); y+=34; sheet.alpha_composite(im,(20,y)); y+=im.height+pad
sheet.save('/home/claude/out/草圖_K2-3_野外.png'); print(sheet.size)
# 手機直式畫面（一格的一段）
ph_w,ph_h=150,325
v=Image.new('RGBA',(ph_w,ph_h),(250,246,236,255))
scene=grass_cells()[0][0].crop((40,0,40+ph_w,CH))
sc=2; part=scene.resize((ph_w,CH),Image.NEAREST)
v.alpha_composite(Image.new('RGBA',(ph_w,ph_h-CH),(118,176,84,255)),(0,CH))
v.alpha_composite(scene,(0,(ph_h-CH)//2-20))
S2=3; P=v.resize((ph_w*S2,ph_h*S2),Image.NEAREST); D=ImageDraw.Draw(P)
D.rectangle([0,0,ph_w*S2,70],fill=(74,47,27,230)); D.text((14,10),'春 3 月 12 日　金 1,240',font=F(22),fill='white'); D.text((ph_w*S2-60,10),'鈴 設',font=F(22),fill='white')
D.text((14,40),'草原（大入口）',font=F(20),fill=(255,230,180))
D.rounded_rectangle([20,90,ph_w*S2-20,250],radius=12,outline=(200,60,60),width=4); D.text((40,150),'這一大塊是空的？',font=F(26),fill=(200,60,60))
bt=ph_h*S2-90; D.rectangle([0,bt,ph_w*S2,ph_h*S2],fill=(240,228,205,255))
for i,t in enumerate(['他','案子','事務所','倉庫']):
    x=i*ph_w*S2/4; D.rounded_rectangle([x+6,bt+8,x+ph_w*S2/4-6,bt+80],radius=10,fill=(210,170,120)); D.text((x+ph_w*S2/8-D.textlength(t,font=F(22))/2,bt+30),t,font=F(22),fill=(60,40,30))
D.rounded_rectangle([12,bt-60,ph_w*S2-12,bt-12],radius=10,fill=(255,255,255,220)); D.text((24,bt-52),'◀ 回村子　　　他在草原打史萊姆　　　小地圖 ▶',font=F(18),fill=(60,40,30))
fr=Image.new('RGBA',(P.width+40,P.height+40),(40,40,40,255)); fr.alpha_composite(P,(20,20)); fr.save('/home/claude/out/草圖_K2-3_手機畫面.png'); print(fr.size)
