# K4-1d 勇者 → 人際：甲＝分區一頁（家人戀人＋馬／認識的人頭像格）、乙＝關係圖；點一個人跳小卡
SRC=open('/home/claude/k4p/prof2.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def page(popup=None):")])
TILE='/home/claude/dw/design/assets/kenney-tiny-dungeon/tiles/'
def tile(n,size):
    im=Image.open(TILE+n+'.png').convert('RGBA'); return im.resize((size,size),Image.NEAREST)
def horse(size):
    v=A['ride']['horse_stand']; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(v['pal'][ord(ch)-35])
    im=im.crop(im.getbbox()); s=size/max(im.size); return im.resize((int(im.width*s),int(im.height*s)),Image.NEAREST)
def paste_c(im,sp,cx,cy): im.alpha_composite(sp,(int(cx-sp.width/2),int(cy-sp.height/2)))
# 交情四段＋特別關係的顏色
REL={'認識':(PAPER2,INKC),'朋友':(BLUEL,INKC),'好朋友':(GRN,'white'),'摯友':(GOLD,INKC),'勁敵':(RED,'white'),'交往中':(P('#f49696'),INKC)}
PEOPLE=[('老陳','08_04','摯友','矮人・鐵匠',''),('銀月的凱','09_04','好朋友','精靈・弓手','休息 2 天'),('獵人阿鷹','09_03','好朋友','人類・獵人',''),
        ('莉亞','07_00','朋友','神殿見習生',''),('助理小豆','07_01','朋友','事務所助理',''),('旅館的朵拉','07_03','朋友','旅館老闆娘',''),('金獅的雷恩','08_00','勁敵','金獅的勇者','')]
def sheet_base(act='人際'):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C1); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(30),C1 if t==act else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    return im,g,top,TAG,XB,TB_,ty
def sheet_text(im,TAG,XB,TB_,ty,act='人際'):
    mm(im,*boxc(*TAG),'勇者',17,'white',stroke=L(1.5)); ImageDraw.Draw(im).text(((TAG[0]+TAG[2])*U+L(10),boxc(*TAG)[1]),'阿雷',font=FH(L(14)),fill=SUBC,anchor='lm')
    mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t==act else INKC,stroke=L(1.2) if t==act else 0)
def chipbox(g,cx,cy,w,kind):
    c,_=REL[kind]; bx=(cx-w//2,cy-G(9),w,G(18)); pbox(g,*bx,c,t=2,r=2,shadow=1); return bx

def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=sheet_base()
    # 一、最親近：戀人（家人）、馬
    LV=(G(14),top+G(96),G(178),G(112)); HS=(G(201),top+G(96),G(178),G(112))
    for b in (LV,HS): pbox(g,*b,WHITE,bevel=False)
    LF=(LV[0]+G(10),LV[1]+G(30),G(56),G(56)); pbox(g,*LF,P('#ffd6aa'),r=2,shadow=1,bevel=False)
    HF=(HS[0]+G(10),HS[1]+G(30),G(56),G(56)); pbox(g,*HF,P('#d8ecc0'),r=2,shadow=1,bevel=False)
    lc=chipbox(g,LV[0]+G(122),LV[1]+G(72),G(70),'交往中')
    hc=(HS[0]+G(87),HS[1]+G(63),G(70),G(18)); pbox(g,*hc,BLUEL,t=2,r=2,shadow=1)
    # 二、認識的人：4 格 × 2 排
    GR=(G(14),top+G(220),G(LW-28),G(232)); pbox(g,*GR,WHITE,bevel=False)
    TL=[]
    for i in range(8):
        bx=(GR[0]+G(8)+(i%4)*G(89),GR[1]+G(30)+(i//4)*G(100),G(82),G(94))
        on=popup and i<len(PEOPLE) and PEOPLE[i][0]==popup
        pbox(g,*bx,GOLDL if on else (CREAM2 if i<len(PEOPLE) else P('#f0e6d0')),r=3,shadow=1); TL.append(bx)
        if i<len(PEOPLE):
            nm,t_,kind,_,cd=PEOPLE[i]; cb=chipbox(g,bx[0]+bx[2]//2,bx[1]+bx[3]-G(14),G(60),kind)
            if cd:   # 休息中：外側上角掛一塊灰牌（跟強化小牌同一種掛法）
                pbox(g,bx[0]+bx[2]-G(34),bx[1]-G(6),G(40),G(18),P('#bebec8'),t=2,r=2,shadow=1)
    # 三、下面兩顆鈕
    BT=[]
    for i,(a_,b_) in enumerate([('全部 11 人','照交情排 ›'),('約朋友來','交誼廳 2 級起 ›')]):
        bx=(G(14)+i*G(185),top+G(466),G(180),G(52)); pbox(g,*bx,CREAM2,r=3); BT.append((a_,b_,bx))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty)
    # 字
    mm(im,(LV[0]+LV[2]/2)*U,(LV[1]+G(15))*U,'家人・戀人',12,SUBC); mm(im,(HS[0]+HS[2]/2)*U,(HS[1]+G(15))*U,'他的馬',12,SUBC)
    paste_c(im,tile('08_03',L(44)),*boxc(*LF)); paste_c(im,horse(L(46)),*boxc(*HF))
    mm(im,(LV[0]+G(122))*U,(LV[1]+G(44))*U,'米娜',16); mm(im,*boxc(*lc),'交往中',11)
    mm(im,(LV[0]+G(122))*U,(LV[1]+G(98))*U,'酒館的女兒',10,SUBC)
    mm(im,(HS[0]+G(122))*U,(HS[1]+G(42))*U,'栗子',16); mm(im,*boxc(*hc),'默契',11)
    mm(im,(HS[0]+G(122))*U,(HS[1]+G(88))*U,'7 歲・你送的',10,SUBC)
    mm(im,(GR[0]+GR[2]/2)*U,(GR[1]+G(15))*U,'認識的人（交情好的排前面）',12,SUBC)
    for i,bx in enumerate(TL):
        cx,cy=boxc(*bx)
        if i<len(PEOPLE):
            nm,t_,kind,_,cd=PEOPLE[i]
            paste_c(im,tile(t_,L(36)),cx,(bx[1]+G(26))*U)
            mm(im,cx,(bx[1]+G(56))*U,nm,11 if len(nm)<5 else 10)
            mm(im,cx,(bx[1]+bx[3]-G(14))*U,kind,10,REL[kind][1])
            if cd: mm(im,(bx[0]+bx[2]-G(14))*U,(bx[1]+G(3))*U,'休息',10)
        else:
            mm(im,cx,cy-L(10),'還有',11,SUBC); mm(im,cx,cy+L(10),'4 人 ›',13)
    for a_,b_,bx in BT:
        cx,cy=boxc(*bx); mm(im,cx,cy-L(9),a_,15); mm(im,cx,cy+L(13),b_,11,SUBC)
    faces(im,g)
    if popup: im=person_card(im,top,popup)
    return im

def person_card(im,top,who):
    nm,t_,kind,sub,cd=[p for p in PEOPLE if p[0]==who][0]
    g2=lay(); py=top+G(110); PB=(G(20),py,G(LW-40),G(330)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    FB=(G(36),py+G(50),G(72),G(72)); pbox(g2,*FB,P('#ffd6aa'),r=3,shadow=1,bevel=False)
    # 交情四段：一格一格，現在這段亮起
    ST=['認識','朋友','好朋友','摯友']; SB=[]
    for i,s in enumerate(ST):
        bx=(G(122)+i*G(60),py+G(96),G(56),G(24)); c=REL[s][0] if ST.index(kind)>=i else P('#f0e6d0'); pbox(g2,*bx,c,t=2,r=2,shadow=1 if s==kind else 0); SB.append((s,bx))
    IN=(G(32),py+G(134),G(LW-64),G(126)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['約來交誼廳','看一起的照片']):
        bx=(G(36)+i*G(164),py+G(270),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,nm,17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,tile(t_,L(56)),*boxc(*FB))
    mm(im,(G(122)+G(118))*U,(py+G(68))*U,sub+'・銀月事務所',12,SUBC)
    for s,bx in SB: mm(im,*boxc(*bx),s,11,REL[s][1] if ST.index(kind)>=ST.index(s) else SUBC)
    twocol(im,*IN,[('怎麼認識','第 1 年夏天在森林 ② 碰到'),('最近','上週一起打倒精英毒蜘蛛'),('一起出任務','會幫打（+40%）'),('現在','休息中，再 2 天')],ks=12,vs=13)
    for t,bx in BB: mm(im,*boxc(*bx),t,14)
    return im

def page_b():
    im,g,top,TAG,XB,TB_,ty=sheet_base()
    MP=(G(14),top+G(96),G(LW-28),G(352)); pbox(g,*MP,WHITE,bevel=False)
    cx,cy=MP[0]+MP[2]//2, MP[1]+G(168)
    pts=[]; R=G(130); RY=G(124)
    peo=PEOPLE+[('米娜','08_03','交往中','','')]
    d=ImageDraw.Draw(g)
    W={'認識':1,'朋友':2,'好朋友':3,'摯友':5,'勁敵':3,'交往中':5}
    for i,p in enumerate(peo):
        a=-math.pi/2+i*2*math.pi/len(peo); x=cx+int(R*math.cos(a)); y=cy+int(RY*math.sin(a)); pts.append((p,x,y))
        col=REL[p[2]][0]
        if p[2]=='勁敵':   # 勁敵＝紅色虛線
            n=12
            for k in range(0,n,2):
                x1=cx+(x-cx)*k/n; y1=cy+(y-cy)*k/n; x2=cx+(x-cx)*(k+1)/n; y2=cy+(y-cy)*(k+1)/n; d.line([x1,y1,x2,y2],fill=col,width=W[p[2]])
        else:
            d.line([cx,cy,x,y],fill=OUTC,width=W[p[2]]+2); d.line([cx,cy,x,y],fill=col,width=W[p[2]])
    pbox(g,cx-G(34),cy-G(34),G(68),G(68),P('#ffd6aa'),r=3,shadow=1,bevel=False)
    for p,x,y in pts: pbox(g,x-G(24),y-G(24),G(48),G(48),CREAM2,r=2,shadow=1,bevel=False)
    HS=(G(14),top+G(458),G(178),G(60)); pbox(g,*HS,WHITE,bevel=False)
    B2=(G(201),top+G(458),G(178),G(60)); pbox(g,*B2,CREAM2,r=3)
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty)
    paste_c(im,HERO.resize((L(52),L(52)),Image.NEAREST),cx*U,cy*U)
    for p,x,y in pts:
        paste_c(im,tile(p[1],L(34)),x*U,y*U)
        mm(im,x*U,(y+G(34))*U,p[0],10,stroke=0)
    paste_c(im,horse(L(36)),(HS[0]+G(32))*U,(HS[1]+HS[3]/2)*U); mm(im,(HS[0]+G(116))*U,(HS[1]+G(20))*U,'栗子',14); mm(im,(HS[0]+G(116))*U,(HS[1]+G(42))*U,'默契・7 歲',11,SUBC)
    cx2,cy2=boxc(*B2); mm(im,cx2,cy2-L(9),'線越粗＝越要好',13); mm(im,cx2,cy2+L(13),'紅虛線＝勁敵',11,SUBC)
    faces(im,g)
    return im

def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('銀月的凱')),frame(page_b())]
TT=[('甲（推薦）：分區一頁','上面戀人、馬；下面認識的人，交情好的排前面'),('甲：點一個人跳小卡','交情四段、怎麼認識、最近、能不能一起出任務'),('乙：關係圖','他在中間，線越粗越要好；人一多會擠')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1d_人際.png'); print(sh.size)
