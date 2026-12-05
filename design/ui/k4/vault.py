# K4-3c 事務所 → 寶物庫：甲＝上面阿雷帶著的 3 格、中間帶在身上的寶物格、下面鎮店之寶木架；點一件跳小卡；乙＝兩個小分頁
SRCA=open('/home/claude/k4p/assist.py',encoding='utf-8').read()
exec(SRCA[:SRCA.index("AS=[")])
SRCE=open('/home/claude/k4p/equip.py',encoding='utf-8').read()
exec(SRCE[SRCE.index("# 寶物圖示"):SRCE.index("def treasure_card")])
# 帶在身上的：名稱、圖示、等級（0＝還沒拿到）、帶著的人
CAR=[('四葉幸運草','clover',2,'阿雷'),('旅人的指南針','compass',1,'阿雷'),('月光項鍊','necklace',3,''),('勇者的護符','信任',1,''),
     ('鬥士的腰帶','戰力',2,''),('疾風靴','體力',1,''),('骸骨龍心','心願',0,''),('深淵王冠','金牌',0,''),('賢者的眼鏡','情報站',1,''),
     ('吟遊詩人的豎琴','月亮',0,''),('戰士的銀牌','銀牌',2,''),('古老的銅牌','銅牌',0,''),('??','寶物',0,''),('??','寶物',0,''),('消失的商隊・帳本','說明書',1,'獨特')]
TOWN=[('精靈伯爵的信物','信任',1,1),('商會的金秤','金幣',2,1),('王國勳章','金牌',0,0),('預言水晶','情報站',0,0),('老舊的冠軍腰帶','戰力',1,0),('歷代勇者的劍架','歷代',0,0)]
def tic(n,size):
    if n in ('clover','compass','necklace'): return ticon(n,size)
    return uic(n,size)
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=base7('寶物庫')
    CB=(G(14),top+G(96),G(LW-28),G(78)); pbox(g,*CB,P('#fff8c8'),bevel=False)
    CS=[]
    for i in range(3):
        bx=(CB[0]+G(124)+i*G(76),CB[1]+G(10),G(58),G(58)); pbox(g,*bx,WHITE if i<2 else P('#f0e6d0'),r=3,shadow=1)
        if i<2: ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
        CS.append(bx)
    GB=(G(14),top+G(184),G(LW-28),G(208)); pbox(g,*GB,WHITE,bevel=False)
    GS=[]
    for i,t in enumerate(CAR):
        bx=(GB[0]+G(10)+(i%5)*G(70),GB[1]+G(30)+(i//5)*G(58),G(62),G(50)); got=t[2]>0; on=popup==t[0]
        pbox(g,*bx,GOLDL if on else (WHITE if got else P('#e6dccc')),r=3,shadow=1)
        if t[3]=='獨特': ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=P('#8c6ec8'),width=2)
        tg=None
        if got: tg=(bx[0]+bx[2]-G(24),bx[1]+bx[3]-G(12),G(30),G(16)); pbox(g,*tg,GOLD,t=2,r=2,shadow=1)
        hg=None
        if t[3]=='阿雷': hg=(bx[0]-G(6),bx[1]-G(6),G(22),G(20)); pbox(g,*hg,P('#ffd6aa'),t=2,r=2,shadow=1)
        GS.append((t,bx,tg,hg))
    SH=(G(14),top+G(402),G(LW-28),G(134)); pbox(g,*SH,P('#784e2c'),r=2,shadow=2,bevel=False)
    d=ImageDraw.Draw(g); TS=[]
    for r_ in range(2):
        py_=SH[1]+G(28)+r_*G(52); d.rectangle([SH[0]+G(6),py_+G(40),SH[0]+SH[2]-G(6),py_+G(46)],fill=P('#dea070'))   # 木板
        d.rectangle([SH[0]+G(6),py_+G(46),SH[0]+SH[2]-G(6),py_+G(47)],fill=OUTC)
        for k in range(3):
            i=r_*3+k; t=TOWN[i]; bx=(SH[0]+G(22)+k*G(118),py_,G(40),G(40))
            if t[2]: pbox(g,*bx,P('#fff8c8'),r=2,shadow=1,bevel=False)
            else: pbox(g,*bx,P('#a0683c'),r=2,shadow=0,bevel=False)
            rb=None
            if t[3]: rb=(bx[0]+G(46),py_+G(4),G(56),G(16)); pbox(g,*rb,P('#f49696'),t=2,r=2,shadow=1)
            TS.append((t,bx,rb))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'寶物庫')
    mm(im,(CB[0]+G(62))*U,(CB[1]+G(30))*U,'阿雷帶著',14); mm(im,(CB[0]+G(62))*U,(CB[1]+G(52))*U,'（在村子裡才能換）',9,SUBC)
    for bx,n in zip(CS,['clover','compass',None]):
        if n: paste_c(im,tic(n,L(36)),*boxc(*bx))
        else: mm(im,*boxc(*bx),'＋',22,SUBC)
    mm(im,(GB[0]+GB[2]/2)*U,(GB[1]+G(15))*U,'帶在身上的（拿到 10／15 種；紫框＝故事線獨特）',11,SUBC)
    for t,bx,tg,hg in GS:
        got=t[2]>0; ic=tic(t[1],L(30))
        if not got: ic=Image.merge('RGBA',[c.point(lambda p:60) for c in ic.split()[:3]]+[ic.split()[3].point(lambda p:int(p*.5))])
        paste_c(im,ic,*boxc(*bx))
        if tg: mm(im,*boxc(*tg),f'{t[2]} 級',9)
        if hg: paste_c(im,HERO.resize((L(16),L(16)),Image.NEAREST),*boxc(*hg))
    mm(im,(SH[0]+SH[2]/2)*U,(SH[1]+G(14))*U,'鎮店之寶（放著就有用；粉紅＝招待所展示中）',11,'white',stroke=L(1))
    for t,bx,rb in TS:
        if t[2]: paste_c(im,tic(t[1],L(28)),*boxc(*bx))
        else: mm(im,*boxc(*bx),'？',16,'white')
        ImageDraw.Draw(im)
        if rb: mm(im,*boxc(*rb),'展示中',9)
        mm(im,(bx[0]+G(78))*U,(bx[1]+G(32))*U,t[0] if t[2] else '？？？',9,'white')
    faces(im,g)
    if popup: im=vault_card(im,top)
    return im
def vault_card(im,top):
    g2=lay(); py=top+G(100); PB=(G(20),py,G(LW-40),G(350)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(76),G(76)); pbox(g2,*IB,WHITE,r=3,shadow=1); ImageDraw.Draw(g2).rectangle([IB[0]+2,IB[1]+2,IB[0]+IB[2]-3,IB[1]+IB[3]-3],outline=GOLD,width=2)
    for k in range(5): pbox(g2,G(126)+k*G(22),py+G(100),G(18),G(14),P('#fac846') if k<3 else P('#f0e6d0'),t=2,r=1,shadow=0,bevel=False)
    IN=(G(32),py+G(140),G(LW-64),G(130)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['給阿雷帶','先不要']):
        bx=(G(36)+i*G(164),py+G(288),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'月光項鍊',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,tic('necklace',L(60)),*boxc(*IB))
    ImageDraw.Draw(im).text((G(126)*U,(py+G(74))*U),'3 級（再 2 個升 4 級）',font=FH(L(13)),fill=INKC,anchor='lm')
    twocol(im,*IN,[('效果','晚上的任務表現好（+60%）'),('怎麼拿到','晚上的任務做完偶爾給'),('帶過的人','前一代的凱爾（帶了 4 年）'),('阿雷','想帶這個（他說晚上比較安心）')],ks=12,vs=12)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base7('寶物庫')
    SB=[]
    for i,t in enumerate(['帶在身上的','鎮店之寶']):
        bx=(G(14)+i*G(185),top+G(96),G(180),G(32)); pbox(g,*bx,P('#badaf6') if i==0 else CREAM2,r=2,shadow=1); SB.append((t,bx))
    RW=[]
    for i,t in enumerate(CAR[:6]):
        bx=(G(14),top+G(138)+i*G(64),G(LW-28),G(58)); pbox(g,*bx,WHITE,r=3,shadow=1); ib=(bx[0]+G(8),bx[1]+G(8),G(42),G(42)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False); RW.append((t,bx,ib))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'寶物庫')
    for t,bx in SB: mm(im,*boxc(*bx),t,13)
    for t,bx,ib in RW:
        paste_c(im,tic(t[1],L(30)),*boxc(*ib)); tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(20))*U,t[0]+(f'・{t[2]} 級' if t[2] else '・還沒拿到'),13); mm(im,tx,(bx[1]+G(40))*U,'阿雷帶著' if t[3]=='阿雷' else '在庫裡',11,SUBC)
    mm(im,L(LW/2),(top+G(536))*U,'往下滑看其他 9 種',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('月光項鍊')),frame(page_b())]
TT=[('甲（推薦）：一頁看完全部寶物','上面阿雷帶著、中間帶在身上的、下面鎮店之寶木架'),('甲：點一件跳小卡','等級進度、效果、怎麼拿到、誰帶過'),('乙：兩個小分頁＋清單','一行一件字比較多，但要切換、要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3c_寶物庫.png'); print(sh.size)
