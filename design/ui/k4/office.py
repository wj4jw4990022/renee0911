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
    mm(im,L(LW/2),(RY+G(32))*U,'阿雷事務所・第 3 級',12,'white',stroke=L(1.2))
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
ims=[frame(page_a()),frame(page_a('醫務室')),frame(page_b())]
TT=[('甲（推薦）：事務所剖面','像娃娃屋，一間房一種設施；金格＝等級'),('甲：點一間跳小卡','現在、下一級、升級價錢和施工天數'),('乙：兩欄卡片','清楚，但比較像清單')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3a_設施.png'); print(sh.size)
