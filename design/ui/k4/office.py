# K4-3a 事務所 → 設施：甲＝事務所剖面（像娃娃屋，一間一間房），點一間跳小卡；乙＝兩欄卡片
SRCC=open('/home/claude/k4p/casebook.py',encoding='utf-8').read()
exec(SRCC[:SRCC.index("ST={")])
C3=P('#c98a1c'); tabs3=['設施','助理','寶物庫','名聲','收支','歷代']; tw3=[50,50,62,50,50,50]
def dec2(v):
    im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(v['pal'][ord(ch)-35])
    return im.crop(im.getbbox())
def ficon(n,size):
    if n in ('醫務室','訓練室','情報站'): return uic(n,size)
    if n=='交誼廳': return uic('酒窖',size)
    k={'招待所':'bed_rent','廚房':'dish','員工宿舍':'bed_house'}[n]; im=dec2(A['room'][k]); s=size/max(im.size)
    return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
# 名稱、等級、最高、狀態（''／施工中／鎖）、一句
FAC=[('情報站',1,3,'',''),('員工宿舍',0,3,'鎖','第 4 級開放'),('醫務室',2,3,'施工中','升 3 級：剩 1 天'),('訓練室',1,3,'',''),
     ('交誼廳',2,3,'',''),('廚房',1,3,'',''),('招待所',0,3,'鎖','第 5 級開放')]
def base6():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(84),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C3); pbox(g,*XB,CREAM2)
    x=G(14); ty=top+G(56); TB_=[]
    for t,w in zip(tabs3,tw3): pbox(g,x,ty,G(w),G(30),C3 if t=='設施' else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    return im,g,top,TAG,XB,TB_,ty
def text6(im,TAG,XB,TB_,ty):
    mm(im,*boxc(*TAG),'事務所',16,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,12,'white' if t=='設施' else INKC,stroke=L(1.2) if t=='設施' else 0)
def pips(g,x,y,lv,mx,w=G(18)):
    for k in range(mx): pbox(g,x+k*(w+G(4)),y,w,G(15),P('#fac846') if k<lv else P('#f0e6d0'),t=2,r=1,shadow=0,bevel=False)
def room(g,bx,f,on=False):
    n,lv,mx,st,_=f; lock=st=='鎖'
    pbox(g,*bx,GOLDL if on else (P('#bebec8') if lock else P('#fff0d0')),r=0,shadow=0,bevel=False)
    d=ImageDraw.Draw(g)
    if not lock: d.rectangle([bx[0]+2,bx[1]+bx[3]-G(10),bx[0]+bx[2]-3,bx[1]+bx[3]-3],fill=P('#dea070'))   # 木地板
    if not lock: pips(g,bx[0]+bx[2]//2-(mx*G(22)-G(4))//2,bx[1]+bx[3]-G(32),lv,mx)
    tg=None
    if st=='施工中':
        for k in range(0,bx[2],G(14)): d.line([bx[0]+k,bx[1]+2,bx[0]+k+G(10),bx[1]+G(10)],fill=GOLD,width=3)   # 施工黃黑條
        tg=(bx[0]+bx[2]-G(60),bx[1]-G(8),G(64),G(18)); pbox(g,*tg,GOLD,t=2,r=2,shadow=1)
    return tg
def roomtext(im,bx,f,tg):
    n,lv,mx,st,note=f; lock=st=='鎖'; cx=(bx[0]+bx[2]/2)*U
    ic=ficon(n,L(26)) if not lock else uic('鎖',L(22))
    paste_c(im,ic,cx,(bx[1]+G(22))*U)
    mm(im,cx,(bx[1]+G(44))*U,n,12,SUBC if lock else INKC)
    if lock: mm(im,cx,(bx[1]+G(62))*U,note,10,SUBC)
    if tg: mm(im,*boxc(*tg),'施工中',10)
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=base6(); d=ImageDraw.Draw(g)
    # 屋頂
    X0,X1=G(30),G(LW-30); RY=top+G(100); TOPY=top+G(150)
    pts=[(X0-G(10),TOPY),((X0+X1)//2,RY),(X1+G(10),TOPY)]
    d.polygon(pts,fill=OUTC); d.polygon([(X0+G(2),TOPY-G(4)),((X0+X1)//2,RY+G(8)),(X1-G(2),TOPY-G(4))],fill=P('#c84848'))
    WB=(X0,TOPY,X1-X0,G(330)); pbox(g,*WB,P('#a0683c'),r=0,shadow=2,bevel=False)
    FL=[[0,1],[2,3],[4,5,6]]; RM=[]; fy=TOPY+G(8)
    for row in FL:
        n=len(row); w=(WB[2]-G(16)-(n-1)*G(6))//n
        for k,i in enumerate(row):
            bx=(WB[0]+G(8)+k*(w+G(6)),fy,w,G(98)); RM.append((bx,FAC[i],room(g,bx,FAC[i],popup==FAC[i][0])))
        fy+=G(106)
    BT=(G(14),top+G(492),G(LW-28),G(44)); pbox(g,*BT,WHITE,bevel=False)
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text6(im,TAG,XB,TB_,ty)
    mm(im,L(LW/2),(RY+G(32))*U,'莉絲事務所・第 3 級',12,'white',stroke=L(1.2))
    for bx,f,tg in RM: roomtext(im,bx,f,tg)
    paste_c(im,HERO.resize((L(20),L(20)),Image.NEAREST),(RM[4][0][0]+RM[4][0][2]-G(14))*U,(RM[4][0][1]+G(22))*U)
    mm(im,*boxc(*BT),'每月維護 45 金・點一間看效果、升級',12,SUBC)
    faces(im,g)
    if popup: im=fac_card(im,top)
    return im
def fac_card(im,top):
    g2=lay(); py=top+G(110); PB=(G(20),py,G(LW-40),G(340)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(64),G(64)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    pips(g2,G(116),py+G(92),2,3,w=G(24))
    IN=(G(32),py+G(128),G(LW-64),G(130)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['升到 3 級','先不要']):
        bx=(G(36)+i*G(164),py+G(276),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'醫務室',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,ficon('醫務室',L(44)),*boxc(*IB))
    ImageDraw.Draw(im).text((G(116)*U,(py+G(70))*U),'2 級（最高 3 級）',font=FH(L(13)),fill=INKC,anchor='lm')
    twocol(im,*IN,[('現在','重傷少躺 2 天、急救費 7 折、輕傷當天好'),('下一級','少躺 3 天、55 折、留舊傷機會減半'),('升級','5,000 金・施工 3 天（這段不能用）'),('維護','每月 +5 金')],ks=12,vs=12)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im

def rdec(k):
    v=A['room'][k]; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(v['pal'][ord(ch)-35])
    return im
INT={'醫務室':('bg_clinic',[('cross',44,6),('bed_clinic',8,None),('bed_clinic',56,None)]),
     '訓練室':('bg_house',[('dummy',40,None)]),
     '情報站':('bg_office',[]),
     '交誼廳':('bg_tavern',[('ctable',10,None),('ctable',60,None),('mug',18,None)]),
     '廚房':('bg_tavern',[('fire0',38,None),('dish',14,None)]),
     '招待所':('bg_private',[('bed_rent',8,None)]),
     '員工宿舍':('bg_rent',[('bed_house',10,None),('bed_house',56,None)])}
def interior(n,w,h,dark=False):
    bg,props=INT[n]; im=rdec(bg).copy()
    for k,x,y in props:
        sp=rdec(k); im.alpha_composite(sp,(x,(im.height-6-sp.height) if y is None else y))
    s=max(w/im.width,h/im.height); im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.NEAREST)
    im=im.crop(((im.width-w)//2,im.height-h,(im.width-w)//2+w,im.height))
    if dark: im=Image.merge('RGBA',[c.point(lambda p:int(p*.35)) for c in im.split()[:3]]+[im.split()[3]])
    return im
def page_a2(popup=None):
    im,g,top,TAG,XB,TB_,ty=base6(); d=ImageDraw.Draw(g)
    X0,X1=G(26),G(LW-26); TOPY=top+G(184)
    WB=(X0,TOPY,X1-X0,G(296)); pbox(g,*WB,P('#b07848'),r=0,shadow=0,bevel=False)
    # 石頭地基
    FB=(X0-G(6),TOPY+WB[3]-G(4),WB[2]+G(12),G(16)); pbox(g,*FB,P('#bebec8'),r=0,shadow=2,bevel=False)
    for k,xx in enumerate(range(FB[0]+G(12),FB[0]+FB[2]-G(4),G(22))): d.rectangle([xx,FB[1]+2,xx+1,FB[1]+FB[3]-3],fill=P('#8b9bb4'))
    d.rectangle([FB[0]+2,FB[1]+FB[3]//2,FB[0]+FB[2]-3,FB[1]+FB[3]//2+1],fill=P('#8b9bb4'))
    # 屋頂（Kenney 風：粗外框、紅瓦一排一排、煙囪冒煙）
    RT=TOPY-G(70); ex=G(16); tw=G(110)
    CH=(X1-G(78),RT-G(8),G(28),G(40)); pbox(g,*CH,P('#bebec8'),r=0,shadow=0,bevel=False)
    for k,(dx,dy,rr) in enumerate([(2,-12,6),(16,-20,5)]): d.ellipse([CH[0]+G(dx),CH[1]+G(dy),CH[0]+G(dx)+G(rr*2),CH[1]+G(dy)+G(rr*2)],fill=P('#f5f8fc'),outline=OUTC,width=2)
    poly=[(X0-ex,TOPY),(X0+tw,RT),(X1-tw,RT),(X1+ex,TOPY)]
    d.polygon([(x,y) for x,y in poly],fill=OUTC)
    inner=[(X0-ex+G(5),TOPY-G(2)),(X0+tw+G(1),RT+G(3)),(X1-tw-G(1),RT+G(3)),(X1+ex-G(5),TOPY-G(2))]
    d.polygon(inner,fill=P('#c84848'))
    tl=Image.new('RGBA',g.size,(0,0,0,0)); td=ImageDraw.Draw(tl)   # 瓦片畫在另一層，再用屋頂形狀裁掉，不會冒出邊外
    for k in range(1,6):   # 一排排瓦片
        yy=RT+G(3)+k*G(11)
        td.rectangle([0,yy,g.size[0],yy+1],fill=P('#a02830'))
        off=G(7) if k%2 else 0
        for xx in range(off,g.size[0],G(14)): td.rectangle([xx,yy-G(9),xx+1,yy],fill=P('#a02830'))
    mk=Image.new('L',g.size,0); ImageDraw.Draw(mk).polygon([(X0-ex+G(8),TOPY-G(5)),(X0+tw+G(3),RT+G(6)),(X1-tw-G(3),RT+G(6)),(X1+ex-G(8),TOPY-G(5))],fill=255)
    g.paste(tl,(0,0),Image.composite(tl.split()[3],Image.new('L',g.size,0),mk))
    d.rectangle([X0+tw,RT+G(3),X1-tw,RT+G(6)],fill=P('#f49696'))   # 屋脊亮邊
    d.rectangle([X0-ex+G(2),TOPY-G(5),X1+ex-G(2),TOPY],fill=OUTC); d.rectangle([X0-ex+G(4),TOPY-G(4),X1+ex-G(4),TOPY-G(2)],fill=P('#784e2c'))   # 屋簷木條
    for cx_ in ((X0+X1)//2-G(50),(X0+X1)//2+G(40)):   # 閣樓小窗（亮燈）
        wb=(cx_-G(14),RT+G(18),G(28),G(26)); pbox(g,*wb,P('#fac846'),t=2,r=1,shadow=0,bevel=False)
        d.rectangle([wb[0]+wb[2]//2-1,wb[1],wb[0]+wb[2]//2,wb[1]+wb[3]],fill=OUTC); d.rectangle([wb[0],wb[1]+wb[3]//2-1,wb[0]+wb[2],wb[1]+wb[3]//2],fill=OUTC)
    for yy in range(CH[1]+G(8),CH[1]+G(20),G(8)): d.rectangle([CH[0]+2,yy,CH[0]+CH[2]-3,yy+1],fill=P('#8b9bb4'))
    pbox(g,CH[0]-G(3),CH[1]-G(4),CH[2]+G(6),G(8),P('#8b9bb4'),t=2,r=0,shadow=0,bevel=False)
    FL=[[0,1],[2,3],[4,5,6]]; RM=[]; fy=TOPY+G(8)
    for row in FL:
        n=len(row); w=(WB[2]-G(16)-(n-1)*G(8))//n
        for k,i in enumerate(row):
            bx=(WB[0]+G(8)+k*(w+G(8)),fy,w,G(88)); pbox(g,*bx,OUTC,r=0,shadow=0,bevel=False); RM.append((bx,FAC[i]))
        d.rectangle([WB[0]+2,fy-G(8)+G(96),WB[0]+WB[2]-3,fy-G(8)+G(96)+1],fill=P('#dea070'))
        fy+=G(96)
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text6(im,TAG,XB,TB_,ty)
    for bx,f in RM:
        x,y=int((bx[0]+2)*U),int((bx[1]+2)*U); w,h=int((bx[2]-4)*U),int((bx[3]-4)*U)
        im.alpha_composite(interior(f[0],w,h,dark=f[3]=='鎖'),(x,y))
    g3=lay(); PL=[]
    for bx,f in RM:
        n,lv,mx,st,note=f; lock=st=='鎖'
        pw=min(G(108),bx[2]-G(14)); pl=(bx[0]+(bx[2]-pw)//2,bx[1]+G(6),pw,G(34)); pbox(g3,*pl,P('#fff0d0') if not lock else P('#d8c8b0'),r=2,shadow=1)
        tg=None
        if st=='施工中':
            dd=ImageDraw.Draw(g3)
            for k in range(0,bx[2]-G(8),G(16)): pbox(g3,bx[0]+G(4)+k,bx[1]+bx[3]-G(30),G(8),G(8),GOLD if (k//G(16))%2==0 else OUTC,t=1,r=0,shadow=0,bevel=False)
            tg=(bx[0]+bx[2]-G(60),bx[1]+bx[3]-G(14),G(64),G(18)); pbox(g3,*tg,GOLD,t=2,r=2,shadow=1)
        if not lock: pips(g3,pl[0]+pl[2]//2-(mx*G(16)-G(3))//2,pl[1]+pl[3]-G(15),lv,mx,w=G(13))
        PL.append((bx,f,pl,tg))
    SG=(G(LW//2-86),TOPY-G(15),G(172),G(26)); pbox(g3,*SG,P('#fac846'),r=2,shadow=1)
    for lx in (SG[0]-G(16),SG[0]+SG[2]+G(4)): pbox(g3,lx,SG[1]+G(4),G(12),G(16),P('#ffec96'),t=2,r=1,shadow=1)   # 兩邊小燈
    BT=(G(14),top+G(494),G(LW-28),G(36)); pbox(g3,*BT,WHITE,bevel=False)
    im.alpha_composite(up(g3))
    mm(im,*boxc(*SG),'莉絲事務所・第 3 級',12)
    for bx,f,pl,tg in PL:
        lock=f[3]=='鎖'; cx=(pl[0]+pl[2]/2)*U
        if lock:
            paste_c(im,uic('鎖',L(26)),(bx[0]+bx[2]/2)*U,(bx[1]+G(62))*U)
            mm(im,cx,(pl[1]+G(11))*U,f[0],11,SUBC); mm(im,cx,(pl[1]+G(26))*U,f[4],9,SUBC)
        else: mm(im,cx,(pl[1]+G(11))*U,f[0],11)
        if tg: mm(im,*boxc(*tg),'施工中',10)
    paste_c(im,HERO.resize((L(22),L(22)),Image.NEAREST),(RM[4][0][0]+RM[4][0][2]-G(18))*U,(RM[4][0][1]+G(68))*U)
    mm(im,*boxc(*BT),'每月維護 45 金・點一間看效果、升級',12,SUBC)
    faces(im,g)
    if popup: im=fac_card(im,top)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base6(); CS=[]
    for i,f in enumerate(FAC):
        bx=(G(14)+(i%2)*G(185),top+G(96)+(i//2)*G(104),G(178),G(96)); lock=f[3]=='鎖'
        pbox(g,*bx,P('#f0e6d0') if lock else WHITE,r=3,shadow=1)
        ib=(bx[0]+G(8),bx[1]+G(10),G(40),G(40)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False)
        if not lock: pips(g,bx[0]+G(60),bx[1]+G(44),f[1],f[2])
        CS.append((f,bx,ib))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text6(im,TAG,XB,TB_,ty)
    for f,bx,ib in CS:
        lock=f[3]=='鎖'; paste_c(im,ficon(f[0],L(28)) if not lock else uic('鎖',L(22)),*boxc(*ib))
        tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U; mm(im,tx,(bx[1]+G(24))*U,f[0],13,SUBC if lock else INKC)
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(78))*U,f[4] if f[4] else '點了看效果、升級',10,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a2()),frame(page_a2('醫務室')),frame(page_a())]
TT=[('甲第二版：房間裡看得到擺設','屋頂用事務所建築圖；名牌＋金格＝等級'),('點一間跳小卡（不變）','現在、下一級、升級價錢和施工天數'),('對照：第一版','')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3a_設施_第二版.png'); print(sh.size)
