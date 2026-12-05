# K4-4e 倉庫 → 加工：甲＝上面工坊材料架（加工好的）、中間兩家店（鐵匠熔礦、裁縫做皮布）各一張卡、下面助理自動加工；乙＝清單
SRCM=open('/home/claude/k4p/mats.py',encoding='utf-8').read()
exec(SRCM[:SRCM.index("# 素材：key")])
RACK=[('鐵錠','草原',4),('木材','草原',6),('野豬皮革','草原',3),('鐵錠','森林',2),('蛛絲布','森林',1),('木材','森林',0)]
def ric(n,size):
    if n in ('鐵錠',): return uic('鐵匠',size)
    if n=='木材': return mic('1_1',size)
    if n=='野豬皮革': return mic('0_2',size)
    return mic('1_3',size)
def page_a():
    im,g,top,TAG,XB,TB_,ty=base8('加工')
    RK=(G(14),top+G(96),G(LW-28),G(140)); pbox(g,*RK,P('#784e2c'),r=2,shadow=2,bevel=False)
    d=ImageDraw.Draw(g); RS=[]
    for r_ in range(2):
        y=RK[1]+G(28)+r_*G(54); d.rectangle([RK[0]+G(6),y+G(42),RK[0]+RK[2]-G(6),y+G(47)],fill=P('#dea070'))
        for k in range(3):
            n,z,c=RACK[r_*3+k]; bx=(RK[0]+G(16)+k*G(118),y,G(40),G(40)); pbox(g,*bx,P('#fff8c8') if c else P('#a0683c'),r=2,shadow=0,bevel=False); RS.append((n,z,c,bx))
    SHOP=[]
    for i,(who,face,src,dst,have,cost) in enumerate([('鐵匠老陳：熔礦','08_04','鐵礦 7','鐵錠','3 換 1',8),('裁縫店：做皮布','08_03','野豬皮 5','野豬皮革','3 換 1',8)]):
        bx=(G(14),top+G(246)+i*G(116),G(LW-28),G(108)); pbox(g,*bx,WHITE,r=3,shadow=1)
        fb=(bx[0]+G(10),bx[1]+G(12),G(44),G(44)); pbox(g,*fb,P('#ffd6aa'),r=2,shadow=0,bevel=False)
        pm=[]
        for j,t in enumerate(['−','2','＋']):
            b=(bx[0]+G(10)+j*G(36),bx[1]+G(70),G(32),G(28)); pbox(g,*b,WHITE if j==1 else CREAM2,r=2,shadow=1); pm.append((t,b))
        go=(bx[0]+bx[2]-G(110),bx[1]+G(62),G(100),G(40)); pbox(g,*go,GOLD,r=3,shadow=1)
        SHOP.append((who,face,src,dst,have,cost,bx,fb,pm,go))
    AU=(G(14),top+G(482),G(LW-28),G(48)); pbox(g,*AU,P('#d8ecc0'),r=2,shadow=1)
    SW=(AU[0]+AU[2]-G(62),AU[1]+G(11),G(52),G(26)); pbox(g,*SW,P('#78be60'),r=2,shadow=1)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'加工')
    mm(im,(RK[0]+RK[2]/2)*U,(RK[1]+G(15))*U,'工坊的材料架（加工好的，不佔倉庫）',11,'white',stroke=L(1))
    for n,z,c,bx in RS:
        ic=ric(n,L(28))
        if not c: ic=Image.merge('RGBA',[c_.point(lambda p:int(p*.4)) for c_ in ic.split()[:3]]+[ic.split()[3]])
        paste_c(im,ic,*boxc(*bx)); tx=(bx[0]+bx[2]+G(36))*U
        mm(im,tx,(bx[1]+G(12))*U,f'{z}{n}',10,'white'); mm(im,tx,(bx[1]+G(30))*U,f'× {c}',13,'white',stroke=L(1))
    for who,face,src,dst,have,cost,bx,fb,pm,go in SHOP:
        paste_c(im,tile(face,L(36)),*boxc(*fb)); tx=(fb[0]+fb[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(22))*U,who,14); mm(im,tx,(bx[1]+G(46))*U,f'倉庫 {src} → {dst}（{have}）',11,SUBC)
        for t,b in pm: mm(im,*boxc(*b),t,13)
        ImageDraw.Draw(im).text(((pm[2][1][0]+G(40))*U,(pm[2][1][1]+G(14))*U),f'份・工錢 {cost*2} 金',font=FH(L(11)),fill=INKC,anchor='lm')
        c=boxc(*go); mm(im,c[0],c[1]-L(8),'送去做',13); mm(im,c[0],c[1]+L(9),'半天好',9,SUBC)
    mm(im,(AU[0]+AU[2]/2-G(30))*U,(AU[1]+G(16))*U,'助理自動加工',13); mm(im,(AU[0]+AU[2]/2-G(30))*U,(AU[1]+G(34))*U,'礦或皮布滿 3 個就搬去做（保留幾個在素材頁設）',9,SUBC)
    mm(im,*boxc(*SW),'開',12,'white')
    faces(im,g); return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base8('加工'); RW=[]
    for i,(a_,b_) in enumerate([('鐵礦 7','鐵錠 2'),('硬木 4','木材 1'),('野豬皮 5','野豬皮革 1'),('蜘蛛絲 3','蛛絲布 1')]):
        bx=(G(14),top+G(96)+i*G(62),G(LW-28),G(54)); pbox(g,*bx,WHITE,r=2,shadow=1); go=(bx[0]+bx[2]-G(80),bx[1]+G(12),G(70),G(30)); pbox(g,*go,GOLD,r=2,shadow=1); RW.append((a_,b_,bx,go))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'加工')
    for a_,b_,bx,go in RW: mm(im,(bx[0]+go[0])/2*U,(bx[1]+bx[3]/2)*U,f'{a_}　→　可做 {b_}',13); mm(im,*boxc(*go),'加工',12)
    mm(im,L(LW/2),(top+G(360))*U,'材料架、助理自動加工在下面（要滑）',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_b())]
TT=[('甲（推薦）：材料架＋兩家店','上面加工好的；中間老陳熔礦、裁縫做皮布；下面助理自動'),('乙：一種一行','簡單，但材料架要另外看')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4e_加工.png'); print(sh.size)
