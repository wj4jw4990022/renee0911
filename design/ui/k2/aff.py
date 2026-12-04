# 改成越深越往下之後，跟著改的三個地方：草原岔路口、小地圖、換地方
SRC=open('/home/claude/k2down/down.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def scene():")])
# ---------- 一、草原入口（地面）：村口 → 三個岔路口 → 草原自己的藤蔓往下 ----------
W1,H1=380,150; G0=96
def grass_scene():
    random.seed(9); im=Image.new('RGBA',(W1,H1),(178,214,240,255)); d=ImageDraw.Draw(im)
    pts=[(0,58)]+[(x,40+random.randint(0,14)) for x in range(10,W1,26)]+[(W1,52),(W1,G0),(0,G0)]
    d.polygon(pts,fill=(170,200,150,255))
    d.rectangle([0,G0-20,W1,G0],fill=(150,196,110,255))
    # 地面土塊（上緣草）
    top=spr('wild','frT'); mid=spr('wild','frM')
    for x in range(0,W1,16): im.alpha_composite(top,(x,G0-2)); im.alpha_composite(mid,(x,G0+14))
    d.rectangle([0,G0+30,W1,G0+31],fill=OUT)
    d.rectangle([0,G0+32,W1,H1],fill=(92,66,50,255))
    # 村口大門
    gt=Image.open('/home/claude/dw/design/buildings_front/full/gate.png').convert('RGBA')
    if gt.height>70: gt=gt.resize((gt.width*60//gt.height,60),Image.NEAREST)
    im.alpha_composite(gt,(2,G0-gt.height+1))
    # 三個岔路口：往畫面上方遠處的小土路＋木牌
    for x,_ in [(110,'森林'),(180,'荒地'),(250,'王都')]:
        d.polygon([(x-9,G0-1),(x+9,G0-1),(x+3,G0-34),(x-3,G0-34)],fill=(196,156,104,255))
        d.line([(x-9,G0-1),(x-3,G0-34)],fill=OUT); d.line([(x+9,G0-1),(x+3,G0-34)],fill=OUT)
        for k in (-1,1): im.alpha_composite(spr('wild','bush'),(x+k*16-8,G0-38))
        sg=spr('wild','sign'); im.alpha_composite(sg,(x+10,G0-sg.height+1))
    # 草原自己往下：藤蔓
    vx=330
    for y in range(G0-2,H1,16): im.alpha_composite(VT,(vx,y))
    for k in (-1,1): im.alpha_composite(spr('wild','bush'),(vx+k*16,G0-14))
    for k,(m,x) in enumerate([('z0a',70),('z0b',292)]): im.alpha_composite(spr('mon',m),(x,G0-15))
    im.alpha_composite(HERO,(140,G0-15))
    return im
GS=grass_scene(); K1=5
gimg=GS.resize((W1*K1,H1*K1),Image.NEAREST); Dg=ImageDraw.Draw(gimg)
def tag(D,x,y,t,sz=26):
    w=D.textlength(t,font=F(sz,True))+24; D.rounded_rectangle([x,y,x+w,y+sz+16],radius=10,fill=(255,246,232,240),outline=(63,38,49),width=4); D.text((x+12,y+6),t,font=F(sz,True),fill=(63,38,49))
tag(Dg,8,8,'村口')
for x,t in [(110,'往森林'),(180,'往荒地'),(250,'往王都')]: tag(Dg,x*K1-60,(G0-60)*K1,t,24)
tag(Dg,(330-30)*K1,(G0+40)*K1,'草原自己往下：草原平地 →',22)
# ---------- 二、手機：小地圖（每條路線直的一條往下）----------
SRCD=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRCD[SRCD.index("TB=96"):SRCD.index("def s_normal():")])
def phone_frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
SC=None
_g={}
_D=open("/home/claude/k2down/down.py",encoding="utf-8").read(); exec(_D[:_D.index("# ---------- 左")],_g)
def bgmap():
    S=_g['SC']; gy=_g['gy']; vw,vh=OW/8,OH/8; cx=54+8; cy=gy(1)+30
    x0=max(0,min(S.width-vw,cx-vw/2)); y0=max(0,min(S.height-vh,cy-vh*0.55))
    return S.crop((int(x0),int(y0),int(x0+vw)+1,int(y0+vh)+1)).resize(((int(vw)+1)*8,(int(vh)+1)*8),Image.NEAREST).crop((0,0,OW,OH)).convert('RGBA')
def s_mini():
    im=bgmap(); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,90))); g=lay()
    top=G(120); pbox(g,G(6),top,G(LW-12),GH-top+20,CREAM,bevel=False,r=4)
    pbox(g,G(16),top+G(14),G(84),G(34),P('#7fa6c9'))
    pbox(g,G(LW-56),top+G(12),G(38),G(38),CREAM2)
    cols=[('草原',['入口','平地','茂林','深處'],4,0),('森林',['入口','①','②','深處'],2,1),('荒地',['入口','①','②','深處'],1,-1),('礦坑',['？','？','？','？'],0,-1),('海岸',['？']*4,0,-1),('雪山',['？']*4,0,-1),('魔王城',['？']*4,0,-1)]
    cw=G(48); x0=G(16)
    shade=[P('#badaf6'),P('#96b6d4'),P('#7fa6c9'),P('#4a6a8a')]
    for i,(z,cs,op,here) in enumerate(cols):
        x=x0+i*(cw+3)
        for k in range(4):
            y=top+G(96)+k*G(66)
            pbox(g,x,y,cw,G(56),shade[k] if k<op else P('#e2d2aa'),r=2,shadow=1)
            if k<3: ImageDraw.Draw(g).rectangle([x+cw//2-1,y+G(56),x+cw//2+1,y+G(66)],fill=OUTC if k<op-1 else P('#bebec8'))
    pbox(g,G(16),top+G(372),G(LW-32),G(110),WHITE,bevel=False)
    tabbar(im,g)
    def t(im):
        ctxt(im,(G(16)+G(42))*U,(top+G(14))*U+L(7),'小地圖',16,'white',stroke=L(1.5))
        ctxt(im,(G(LW-56)+G(19))*U,(top+G(12))*U+L(6),'×',20,INKC)
        txt(im,L(22),(top+G(62))*U,'每條路線一直排：上面是入口（地面），越下面越深',12,SUBC)
        for i,(z,cs,op,here) in enumerate(cols):
            x=x0+i*(cw+3); ctxt(im,(x+cw//2)*U,(top+G(78))*U-L(4),z,12,INKC)
            for k in range(4):
                y=top+G(96)+k*G(66); ctxt(im,(x+cw//2)*U,y*U+L(18),cs[k],12,INKC if k<op else SUBC)
        txt(im,L(28),(top+G(384))*U,'森林 ①（勇者在這）',15,INKC)
        txt(im,L(28),(top+G(410))*U,'普通的怪：毒蘑菇、哥布林　素材：蘑菇孢子、樹皮',12,SUBC)
        txt(im,L(28),(top+G(432))*U,'往下一層（②）：再打倒 34 隻開放',12,SUBC)
    im=finish(im,g,[t,lambda i:tab_text(i)])
    # 勇者所在格放小頭
    x=x0+1*(cw+3); y=top+G(96)+1*G(66)
    hb=HERO.resize((L(26),L(26)),Image.NEAREST); im.alpha_composite(hb,(x*U+cw*U-L(24),y*U+G(56)*U-L(26)))
    hint(im,120,600,'小地圖：直的一條一條，越下面越深')
    return im
def s_change():
    im=bgmap(); g=lay(); hud(im,g); strip(g); tabbar(im,g)
    y0=G(LH-TB-52)-8-G(260); pbox(g,G(14),y0,G(LW-28),G(260),CREAM)
    opts=[('森林入口（地面）','安全・獵人小屋'),('森林 ①','現在在這裡'),('森林 ②','有點危險・建議戰力 150'),('森林深處','很危險・精英怪出沒')]
    fills=[WHITE,GOLD,WHITE,P('#e2d2aa')]
    for i,(a,b) in enumerate(opts):
        pbox(g,G(26)+i*G(10),y0+G(36)+i*G(54),G(LW-52)-i*G(10),G(46),fills[i],r=3,shadow=1)
        if i<3: 
            dd=ImageDraw.Draw(g); vx=G(40)+i*G(10)
            dd.rectangle([vx,y0+G(36)+i*G(54)+G(46),vx+3,y0+G(36)+(i+1)*G(54)],fill=P('#3c8c46'))
    def t(im):
        txt(im,L(30),y0*U+L(10),'換地方：一層一層往下排（叫他去哪一層）',13,SUBC)
        for i,(a,b) in enumerate(opts):
            yy=(y0+G(36)+i*G(54))*U; txt(im,L(48)+i*L(10),yy+L(12),a,15,INKC); txt(im,L(220),yy+L(14),b,12,SUBC)
    im=finish(im,g,[hud_text,strip_text,lambda i:tab_text(i),t])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    hint(im,14,150,'換地方的小卡也照上下排')
    return im
p2=phone_frame(s_mini()); p3=phone_frame(s_change())
sc=p2.height/ (gimg.height*1.0)
gw=gimg
W=max(gw.width, p2.width*2+L(40))+L(40); H=gw.height+p2.height+L(220)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'一、草原入口（地面）：村口 → 三個岔路口（往森林、荒地、王都）→ 草原自己爬藤蔓往下',font=F(L(18),True),fill=(63,38,49))
D.text((L(20),L(40)),'走到木牌轉進往上延伸的小土路、淡出，接到那條路線的入口（地面），再一層一層往下',font=F(L(14)),fill=(120,78,44))
sh.alpha_composite(gw,(L(20),L(70)))
y2=L(70)+gw.height+L(30)
D.text((L(20),y2),'二、小地圖',font=F(L(18),True),fill=(63,38,49)); D.text((p2.width+L(60),y2),'三、換地方的小卡',font=F(L(18),True),fill=(63,38,49))
sh.alpha_composite(p2,(L(20),y2+L(36))); sh.alpha_composite(p3,(p2.width+L(60),y2+L(36)))
sh.convert('RGB').save('/home/claude/k2down/草圖_K2-3_跟著改的三個地方.png'); print(sh.size)
