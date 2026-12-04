# K4-2a 案子 → 委託：甲＝兩欄小卡一頁放完（上面選哪塊板子）；點一件跳小卡；乙＝一欄大卡往下滑
SRCR=open('/home/claude/k4p/rel.py',encoding='utf-8').read()
exec(SRCR[:SRCR.index("def page_a(")])
def dec(v,pal=None):
    pal=pal or v['pal']; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(pal[ord(ch)-35])
    return im.crop(im.getbbox())
def spr(kind,size):
    if kind.startswith('z'): im=dec(A['mon'][kind])
    elif kind=='wagon': im=dec(A['ride']['wagon_0'])
    else: im=dec(A['wild'][kind])
    s=size/max(im.size); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
C2=P('#4a6a8a'); tabs2=['委託','排程','跑業務','案件簿']; tw2=[64,64,76,76]
DG={'簡單':(GRN,'white'),'普通':(GOLD,INKC),'困難':(RED,'white')}   # 12/4 16:16 開發者改名
Q=[('z0b','討伐野豬 12 隻','茂林草原 ②','限時 3 天','簡單','260',1,0),
   ('z0c','討伐蜜蜂 15 隻','茂林草原 ③','不限時','簡單','180',0,0),
   ('sprout','採集止血草 10','茂林草原 ①','不限時','簡單','120',0,0),
   ('wagon','護送商人去森林','草原 → 森林 ①','限時 2 天','普通','340',0,0),
   ('mush','交素材：蘑菇傘 8','交給公會','不限時','簡單','150',0,0),
   ('z1b','討伐哥布林 10 隻','幽暗森林 ②','限時 4 天','普通','420',0,0),
   ('z1d','討伐毒蜘蛛 8 隻','幽暗森林 ③','不限時','困難','520',0,0),
   ('z0e','強敵：精英野豬王','茂林草原 ④','限時 5 天','困難','1,400',0,1)]
def base2():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C2); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs2,tw2): pbox(g,x,ty,G(w),G(30),C2 if t=='委託' else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    BD=[]; x=G(14)
    for i,(t,w) in enumerate([('公會',64),('獵人小屋',88),('林間營地',88)]):
        bx=(x,top+G(96),G(w),G(28)); pbox(g,*bx,P('#badaf6') if i==0 else WHITE,r=2,shadow=1); BD.append((t,bx)); x+=G(w)+6
    return im,g,top,TAG,XB,TB_,ty,BD
def text2(im,TAG,XB,TB_,ty,BD):
    mm(im,*boxc(*TAG),'案子',17,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t=='委託' else INKC,stroke=L(1.2) if t=='委託' else 0)
    for t,bx in BD: mm(im,*boxc(*bx),t,12)
def qcard(g,bx,q,on=False):
    pbox(g,*bx,GOLDL if on else (P('#fff8c8') if q[7] else WHITE),r=3,shadow=1)
    if q[7]: ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
    ib=(bx[0]+G(8),bx[1]+G(8),G(38),G(38)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False)
    c1=(bx[0]+G(8),bx[1]+bx[3]-G(28),G(58),G(20)); pbox(g,*c1,PAPER2,t=2,r=2,shadow=1)
    c2=(bx[0]+G(70),bx[1]+bx[3]-G(28),G(48),G(20)); pbox(g,*c2,DG[q[4]][0],t=2,r=2,shadow=1)
    tags=[]
    if q[6]: tb=(bx[0]+bx[2]-G(52),bx[1]-G(8),G(58),G(18)); pbox(g,*tb,P('#f49696'),t=2,r=2,shadow=1); tags.append(tb)
    return ib,c1,c2,tags
def qtext(im,bx,q,ib,c1,c2,tags):
    paste_c(im,spr(q[0],L(28)),*boxc(*ib))
    tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
    mm(im,tx,(bx[1]+G(20))*U,q[1],12 if len(q[1])<8 else 11); mm(im,tx,(bx[1]+G(38))*U,q[2],10,SUBC)
    mm(im,*boxc(*c1),q[3],10); mm(im,*boxc(*c2),q[4],10,DG[q[4]][1])
    cx=(c2[0]+c2[2]+bx[0]+bx[2])/2*U; cy=boxc(*c2)[1]
    ic=uic('金幣',L(11)); w=ImageDraw.Draw(im).textlength(q[5],font=FH(L(11))); x0=cx-(ic.width+L(3)+w)/2
    im.alpha_composite(ic,(int(x0),int(cy-ic.height/2))); ImageDraw.Draw(im).text((x0+ic.width+L(3),cy),q[5],font=FH(L(11)),fill=P('#c98a1c')[:3],anchor='lm')
    for tb in tags: mm(im,*boxc(*tb),'阿雷想接',10)

def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty,BD=base2()
    CS=[]
    for i,q in enumerate(Q):
        bx=(G(14)+(i%2)*G(185),top+G(136)+(i//2)*G(98),G(178),G(90)); CS.append((bx,q,qcard(g,bx,q,popup==q[1])))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text2(im,TAG,XB,TB_,ty,BD)
    for bx,q,r in CS: qtext(im,bx,q,*r)
    mm(im,L(LW/2),(top+G(536))*U,'每個月換新・你幫阿雷接的五五分',11,SUBC)
    faces(im,g)
    if popup: im=quest_card(im,top,popup)
    return im
def quest_card(im,top,who):
    q=[x for x in Q if x[1]==who][0]
    g2=lay(); py=top+G(100); PB=(G(20),py,G(LW-40),G(330)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(76),G(76)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    IN=(G(124),py+G(48),G(LW-40-124),G(92))
    IN2=(G(32),py+G(146),G(LW-64),G(110)); pbox(g2,*IN2,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['幫阿雷接','排進排程']):
        bx=(G(36)+i*G(164),py+G(268),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,q[1],17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,spr(q[0],L(56)),*boxc(*IB))
    twocol(im,*IN,[('地點','茂林草原 ②'),('期限','限時 3 天'),('報酬','260 金')],ks=12,vs=14)
    twocol(im,*IN2,[('難度','簡單（戰力 128／建議 90）'),('限時','報酬多三成，逾期算失敗'),('分法','五五分（事務所 130）'),('阿雷','想接（好勝：想打大隻的）')],ks=12,vs=13)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty,BD=base2()
    CS=[]
    for i,q in enumerate(Q[:4]):
        bx=(G(14),top+G(136)+i*G(98),G(LW-28),G(90)); CS.append((bx,q,qcard(g,bx,q)))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text2(im,TAG,XB,TB_,ty,BD)
    for bx,q,r in CS: qtext(im,bx,q,*r)
    mm(im,L(LW/2),(top+G(536))*U,'往下滑看其他 4 件',12,SUBC)
    faces(im,g)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('討伐野豬 12 隻')),frame(page_b())]
TT=[('甲（推薦）：兩欄小卡、一頁 8 件','難度：簡單綠、普通金、困難紅；強敵委託金框'),('甲：點一件跳小卡','難度、限時、分法、他想不想接'),('乙：一欄大卡往下滑','字大好讀，但要滑才看得完')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-2a_委託.png'); print(sh.size)
