# K4-6c 賽馬大會（每年 5 月、村口外草原）：甲＝一條一條跑道看他們跑；乙＝只跳名次卡（遊戲現在的樣子）
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
GRS=P('#5c8f47'); GRSD=P('#4a7a3a'); DIRT=P('#c9a26a')
def hcol(c):
    im=dec(A['ride']['horse_run_0']).copy(); px=im.load(); src={(0xbd,0x6c,0x4a):c[0],(0xea,0xa5,0x6c):c[1],(0x76,0x3b,0x36):c[2]}
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3] and p[:3] in src: px[x,y]=src[p[:3]]+(255,)
    return im
HC={'栗':((0xbd,0x6c,0x4a),(0xea,0xa5,0x6c),(0x76,0x3b,0x36)),'白':((0xc0,0xcb,0xdc),(0xff,0xff,0xff),(0x8b,0x9b,0xb4)),'黑':((0x3a,0x44,0x66),(0x5a,0x69,0x88),(0x26,0x2b,0x44)),'灰':((0x8b,0x9b,0xb4),(0xc0,0xcb,0xdc),(0x5a,0x69,0x88)),'金':((0xe4,0xa6,0x72),(0xf7,0xc2,0x82),(0xb8,0x6f,0x50))}
RUN=[('he','阿雷・栗子','栗',0.62,'你家',BLUE),('08_03','雪兒・月影','白',0.70,'銀月',P('#9aa8c8')),('07_04','格魯・黑風','黑',0.55,'外地',PAPER2),('07_02','索恩・灰石','灰',0.47,'外地',PAPER2),('09_04','米菈・金穗','金',0.40,'外地',PAPER2)]
def hcol2(name,c):
    im=dec(A['ride'][name]).copy(); px=im.load(); src={(0xbd,0x6c,0x4a):c[0],(0xea,0xa5,0x6c):c[1],(0x76,0x3b,0x36):c[2]}
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3] and p[:3] in src: px[x,y]=src[p[:3]]+(255,)
    return im
def riding(k,coat):
    """照遊戲裡騎馬的畫法：先畫馬，人坐上去，再把馬背和馬頭那一層蓋在人前面（腿被馬身擋住）"""
    hb=hcol2('horse_run_0',coat); hf=hcol2('horse_runF_0',coat)
    f=(HERO.resize((16,16),Image.NEAREST) if k=='he' else tile(k,16))
    W_=max(hb.width,24); H_=hb.height+8; c=Image.new('RGBA',(W_,H_),(0,0,0,0)); gy=H_
    c.alpha_composite(hb,(0,gy-hb.height))
    c.alpha_composite(f,(11-8,gy-9-16))
    c.alpha_composite(hf,(0,gy-hf.height))
    return c,0
def face(k,s): return HERO.resize((s,s),Image.NEAREST) if k=='he' else tile(k,s)
def page_a():
    im=mapbg(); chrome2(im); g=lay(); hud(im,g); d=ImageDraw.Draw(g)
    T=(G(10),G(150),G(LW-20),G(40)); pbox(g,*T,BLUE)
    # 看台＋村民
    CR=(G(10),G(198),G(LW-20),G(54)); pbox(g,*CR,WOOD,r=2,shadow=1)
    BUB=[(G(30),'加油！'),(G(150),'阿雷衝啊！'),(G(276),'雪兒好快！')]
    for x,t in BUB: pbox(g,x,CR[1]-G(14),G(84),G(24),WHITE,r=3,shadow=1)
    # 跑道
    TR=(G(10),G(258),G(LW-20),G(5*48+12)); pbox(g,*TR,GRS,r=2,shadow=1)
    L_=[]
    for i,r in enumerate(RUN):
        y=TR[1]+G(6)+i*G(48)
        if i%2: d.rectangle([TR[0]+3,y,TR[0]+TR[2]-4,y+G(48)-1],fill=GRSD)
        d.rectangle([TR[0]+3,y+G(46),TR[0]+TR[2]-4,y+G(47)],fill=P('#f4f4e8'))
        L_.append((r,y))
    fx=TR[0]+TR[2]-G(30)
    for k in range(0,TR[3]-G(12),G(8)):
        for j in range(2): d.rectangle([fx+j*G(6),TR[1]+G(6)+k+((j)%2)*G(4)%G(8),fx+j*G(6)+G(5),TR[1]+G(6)+k+G(3)],fill=WHITE if (k//G(8)+j)%2==0 else OUTC)
    # 現在名次＋阿雷一句
    OR=(G(10),TR[1]+TR[3]+G(8),G(LW-20),G(40)); pbox(g,*OR,P('#fff8c8'),r=3,shadow=1)
    HB=(G(60),OR[1]+OR[3]+G(8),G(LW-70),G(40)); pbox(g,*HB,WHITE,r=3,shadow=1); FB=(G(10),HB[1],G(42),G(42)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    BT=(G(10),HB[1]+HB[3]+G(8),G(LW-20),G(30)); pbox(g,*BT,CREAM,r=2,shadow=1)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'賽馬大會・5 月・村口外草原',14,'white',stroke=L(1.3))
    for k,(x,t) in enumerate(BUB): mm(im,(x+G(42))*U,(CR[1]-G(2))*U,t,10)
    for k,t in enumerate(['07_00','08_00','07_03','09_03','08_04','07_01','08_02']):
        try: paste_c(im,tile(t,L(26)),(CR[0]+G(28)+k*G(50))*U,(CR[1]+G(34))*U)
        except Exception: pass
    for (r,y) in L_:
        x=TR[0]+G(40)+int((TR[2]-G(110))*r[3])
        rc,oy=riding(r[0],HC[r[2]]); sc=L(48)/rc.width; rc=rc.resize((L(48),round(rc.height*sc)),Image.NEAREST)
        im.alpha_composite(rc,(int(x*U-rc.width/2),int((y+G(45))*U-rc.height)))
        ImageDraw.Draw(im).text(((TR[0]+G(8))*U,(y+G(24))*U),str(RUN.index(r)+1),font=FH(L(11)),fill=WHITE,stroke_width=L(1),stroke_fill=OUTC,anchor='lm')
        if r[0]=='he': ImageDraw.Draw(im).rectangle([(x-G(14))*U,(y+G(46))*U,(x+G(18))*U,(y+G(47))*U],fill=P('#5ca0e8'))
    mm(im,(fx+G(6))*U,(TR[1]-G(0))*U,'終點',9,'white',stroke=L(1))
    c=boxc(*OR); mm(im,c[0],c[1],'現在：① 雪兒　② 阿雷　③ 格魯　④ 索恩　⑤ 米菈',12)
    paste_c(im,HERO.resize((L(32),L(32)),Image.NEAREST),*boxc(*FB)); mm(im,*boxc(*HB),'栗子，最後一段了，衝啊！',12)
    mm(im,*boxc(*BT),'你：全力衝・押阿雷 100 金（3.2 倍）',11,SUBC)
    faces(im,g); return im
def page_b():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,100))); g=lay(); hud(im,g)
    C=(G(24),G(200),G(LW-48),G(380)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(10),C[1]+G(8),G(120),G(30)); pbox(g,*T,BLUE)
    R=[]; order=[1,0,2,3,4]
    for k,i in enumerate(order):
        bx=(C[0]+G(12),C[1]+G(50)+k*G(50),C[2]-G(24),G(44)); pbox(g,*bx,P('#dbe8ff') if RUN[i][0]=='he' else WHITE,r=2,shadow=1); R.append((k,RUN[i],bx))
    OK=(C[0]+G(60),C[1]+G(310),C[2]-G(120),G(34)); pbox(g,*OK,GRN)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'賽馬大會',14,'white',stroke=L(1.3))
    for k,r,bx in R:
        cy=(bx[1]+bx[3]/2)*U
        if k<3: paste_c(im,uic(['金牌','銀牌','銅牌'][k],L(24)),(bx[0]+G(20))*U,cy)
        else: mm(im,(bx[0]+G(20))*U,cy,str(k+1),14,SUBC)
        paste_c(im,face(r[0],L(26)),(bx[0]+G(50))*U,cy); mm(im,(bx[0]+G(70)+bx[0]+bx[2]-G(50))/2*U,cy,r[1],13)
        ImageDraw.Draw(im).text(((bx[0]+bx[2]-G(10))*U,cy),['3.2','2.1','4.0','5.5','8.0'][RUN.index(r)]+' 倍',font=FH(L(10)),fill=SUBC,anchor='rm')
    mm(im,*boxc(*OK),'知道了',14,'white',stroke=L(1.2))
    faces(im,g); return im
ims=[frame(page_a()),frame(page_b())]
TT=[('甲（推薦）：一條一條跑道看他們跑','村民在看台加油、阿雷在下面說一句；跑完再跳名次'),('乙：只跳名次卡','遊戲現在的樣子：選完直接看結果')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6c_賽馬.png'); print(sh.size)
