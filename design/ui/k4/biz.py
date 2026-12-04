# K4-2c 案子 → 跑業務：甲＝上面 6 個對象、下面這一趟怎麼跑，一頁放完；帶回來的案子跳小卡談條件；乙＝一步一頁
SRCS=open('/home/claude/k4p/sched.py',encoding='utf-8').read()
exec(SRCS[:SRCS.index("SEA={")])
def bld(k,size,dark=False):
    v=A['bld'][k]; pal=[{'W':'#dea070','Wh':'#f2c14e'}.get(c,c) for c in A['bpal']]; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(pal[A['bch'].index(ch)])
    im=im.crop(im.getbbox())
    if dark: im=Image.merge('RGBA',[c.point(lambda p:int(p*.55)) for c in im.split()[:3]]+[im.split()[3]])
    s=size/max(im.size); return im.resize((int(im.width*s),int(im.height*s)),Image.NEAREST)
LVC={'一般':PAPER2,'內部':BLUEL,'機密':GOLD}
OBJ=[('公會','guild','內部',0,''),('村民','house_1','內部',0,''),('商會','shop_0','一般',0,''),
     ('據點的人','stable','一般',0,''),('貴族王室','cap_castle','',1,'第 9 級開放'),('地下勢力','tavern','',2,'還不知道門路')]
def base4():
    im,g,top,TAG,XB,TB_,ty,MB=base3('跑業務')
    return im,g,top,TAG,XB,TB_,ty
def text4(im,TAG,XB,TB_,ty):
    mm(im,*boxc(*TAG),'案子',17,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t=='跑業務' else INKC,stroke=L(1.2) if t=='跑業務' else 0)
def objtiles(g,top,sel='商會'):
    OT=[]
    for i,o in enumerate(OBJ):
        bx=(G(14)+(i%3)*G(123),top+G(96)+(i//3)*G(92),G(117),G(86)); lock=o[3]>0
        pbox(g,*bx,GOLDL if o[0]==sel else (P('#f0e6d0') if lock else WHITE),r=3,shadow=2 if o[0]==sel else 1)
        if o[0]==sel: ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
        cb=None
        if not lock: cb=(bx[0]+bx[2]-G(40),bx[1]+bx[3]-G(14),G(46),G(18)); pbox(g,*cb,LVC[o[2]],t=2,r=2,shadow=1)
        OT.append((o,bx,cb))
    return OT
def objtext(im,OT):
    for o,bx,cb in OT:
        cx=(bx[0]+bx[2]/2)*U; lock=o[3]>0
        paste_c(im,bld(o[1],L(40),dark=lock),cx,(bx[1]+G(30))*U)
        mm(im,cx,(bx[1]+G(62))*U,o[0],12,SUBC if lock else INKC)
        if lock: mm(im,cx,(bx[1]+G(77))*U,o[4],9,SUBC)
        else: mm(im,*boxc(*cb),o[2],10)
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base4(); OT=objtiles(g,top)
    TP=(G(14),top+G(286),G(LW-28),G(196)); pbox(g,*TP,WHITE,bevel=False)
    AB=[]
    for i,t in enumerate(['談案子','應酬','無酬協助']):
        bx=(TP[0]+G(10)+i*G(117),TP[1]+G(30),G(109),G(34)); pbox(g,*bx,P('#badaf6') if i==0 else CREAM2,r=3,shadow=2 if i==0 else 1); AB.append((t,bx))
    KB=[]; x=TP[0]+G(10)
    for i,(t,w) in enumerate([('討伐',48),('護送',48),('採集',48),('代言',48),('特殊',48)]):
        bx=(x,TP[1]+G(76),G(w),G(28)); pbox(g,*bx,P('#badaf6') if t=='護送' else WHITE,r=2,shadow=1); KB.append((t,bx)); x+=G(w)+5
    GB=(TP[0]+TP[2]-G(10)-G(66),TP[1]+G(76),G(66),G(28)); pbox(g,*GB,CREAM2,r=2,shadow=1)
    GO=(G(14),top+G(492),G(LW-28),G(46)); pbox(g,*GO,GOLD,r=3)
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text4(im,TAG,XB,TB_,ty); objtext(im,OT)
    mm(im,(TP[0]+TP[2]/2)*U,(TP[1]+G(16))*U,'這一趟：商會（搭驛站去王都）',12,SUBC)
    for t,bx in AB: mm(im,*boxc(*bx),t,14)
    for t,bx in KB: mm(im,*boxc(*bx),t,12)
    mm(im,*boxc(*GB),'＋送禮',11)
    twocol(im,TP[0],TP[1]+G(112),TP[2],G(76),[('要多久','來回 2 天＋談 1 天'),('花多少','80 金＋車費 60'),('會帶回','1 件護送案（一般）')],ks=12,vs=13)
    mm(im,*boxc(*GO),'出發',17)
    faces(im,g)
    if popup: im=case_card(im,top)
    return im
def case_card(im,top):
    g2=lay(); py=top+G(60); PB=(G(20),py,G(LW-40),G(440)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(76),G(76)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    LV=(G(LW-40-60),py+G(46),G(54),G(20)); pbox(g2,*LV,LVC['一般'],t=2,r=2,shadow=1)
    IN=(G(32),py+G(140),G(LW-64),G(112)); pbox(g2,*IN,WHITE,bevel=False)
    NB=[]
    for i,t in enumerate(['報酬','安全','名聲','期限']):
        bx=(G(36)+i*G(82),py+G(290),G(76),G(36)); pbox(g2,*bx,P('#badaf6') if t=='報酬' else CREAM2,r=3,shadow=1); NB.append((t,bx))
    BB=[]
    for i,t in enumerate(['就這樣接','試著談']):
        bx=(G(36)+i*G(164),py+G(376),G(152),G(46)); pbox(g2,*bx,CREAM2 if i==0 else GOLD,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'帶回來的案子（剩 2 天決定）',16); mm(im,*boxc(*X2),'×',18)
    paste_c(im,spr('wagon',L(56)),*boxc(*IB)); mm(im,*boxc(*LV),'一般',10)
    mm(im,(G(124)+G(LW-40))/2*U,(py+G(80))*U,'護送商會篷車',16); mm(im,(G(124)+G(LW-40))/2*U,(py+G(104))*U,'茂林草原 → 幽暗森林 ①',11,SUBC)
    twocol(im,*IN,[('天數','限時 2 天'),('難度','普通（戰力 128／建議 140）'),('報酬','600 金（事務所七成、他三成）'),('客戶在乎','準時到')],ks=12,vs=13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(272))*U,'要談的話，選一項爭取：',12,SUBC)
    for t,bx in NB: mm(im,*boxc(*bx),t,13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(348))*U,'報酬 +三成；談不成照原條件接，交情不掉',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base4(); OT=objtiles(g,top,sel=None)
    ST=[]
    for i,t in enumerate(['① 去找誰','② 做什麼','③ 出發']):
        bx=(G(14)+i*G(123),top+G(296),G(117),G(34)); pbox(g,*bx,P('#badaf6') if i==0 else P('#f0e6d0'),r=3,shadow=1); ST.append((t,bx))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text4(im,TAG,XB,TB_,ty); objtext(im,OT)
    for t,bx in ST: mm(im,*boxc(*bx),t,13)
    mm(im,L(LW/2),(top+G(360))*U,'選一個對象 → 下一頁選做什麼 → 再下一頁出發',12,SUBC)
    faces(im,g)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：一頁選完就出發','上面 6 個對象（小牌＝拿得到的等級）；下面這一趟'),('甲：帶回來的案子跳小卡','看條件、選一項爭取，或就這樣接'),('乙：一步一頁','比較不會亂，但要多點兩下')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-2c_跑業務.png'); print(sh.size)
