# K4-6d 年度大賞典禮（王都、你和阿雷搭驛馬車去）：甲＝舞台一個獎一個獎揭曉；乙＝一張得獎名單
SRCA=open('/home/claude/k4p/auction3.py',encoding='utf-8').read()
exec(SRCA[:SRCA.index("def page_a():")])
NAVY=P('#3a3f6a'); NAVYD=P('#2a2e50')
AW=['最佳事務所','最佳勇者','人氣王','最幸福勇者','最佳搭檔','最操事務所']
NOM=[('07_03','雷歐','金獅',GOLD,0),('he','阿雷','你家',BLUE,1),('08_03','雪兒','銀月',P('#9aa8c8'),0)]
def face(k,s): return HERO.resize((s,s),Image.NEAREST) if k=='he' else tile(k,s)
def page_a():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,120))); g=lay(); hud(im,g); d=ImageDraw.Draw(g)
    C=(G(8),G(146),G(LW-16),G(468)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(10),C[1]+G(8),G(160),G(30)); pbox(g,*T,GOLD); XB=(C[0]+C[2]-G(42),C[1]+G(6),G(34),G(34)); pbox(g,*XB,CREAM2)
    ST=(C[0]+G(10),C[1]+G(46),C[2]-G(20),G(250)); pbox(g,*ST,NAVY,r=2,shadow=0,bevel=False)
    for k in range(9):
        x=ST[0]+G(8)+k*(ST[2]-G(16))//9; d.rectangle([x,ST[1]+G(6),x+G(3),ST[1]+ST[3]-G(40)],fill=NAVYD)
    pbox(g,ST[0],ST[1]+ST[3]-G(34),ST[2],G(34),WOOD,r=0,shadow=0)
    AWB=(ST[0]+ST[2]//2-G(80),ST[1]+G(10),G(160),G(32)); pbox(g,*AWB,GOLDL,r=2,shadow=1)
    NB=[]; nw=G(92)
    for i,n in enumerate(NOM):
        bx=(ST[0]+G(14)+i*(nw+G(12)),ST[1]+G(116),nw,G(92))
        if n[4]:
            d.polygon([(bx[0]+G(10),ST[1]+G(46)),(bx[0]+bx[2]-G(10),ST[1]+G(46)),(bx[0]+bx[2]+G(6),bx[1]+bx[3]),(bx[0]-G(6),bx[1]+bx[3])],fill=P('#5a5f8a'))
        pbox(g,*bx,GOLDL if n[4] else WHITE,r=2,shadow=1)
        tg=(bx[0]+G(8),bx[1]+bx[3]-G(22),bx[2]-G(16),G(16)); pbox(g,*tg,n[3],r=2,shadow=0,bevel=False); NB.append((n,bx,tg))
    SB=(ST[0]+G(4),ST[1]+G(40),G(170),G(74)); burst(g,SB,P('#fff3a8'),n=10)
    HB=(C[0]+G(58),ST[1]+ST[3]+G(10),C[2]-G(68),G(52)); pbox(g,*HB,WHITE,r=3,shadow=1); FB=(C[0]+G(10),HB[1]+G(4),G(42),G(42)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    DT=[]
    for k in range(6):
        b=(C[0]+C[2]//2-G(88)+k*G(30),HB[1]+HB[3]+G(16),G(14),G(14)); pbox(g,*b,GOLD if k<2 else PAPER2,t=2,r=2,shadow=0,bevel=False)
    NX=(C[0]+C[2]-G(130),HB[1]+HB[3]+G(44),G(120),G(36)); pbox(g,*NX,GRN)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'年度大賞・王都',13,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    mm(im,*boxc(*AWB),'最佳勇者',15)
    for n,bx,tg in NB:
        paste_c(im,face(n[0],L(36)),(bx[0]+bx[2]/2)*U,(bx[1]+G(28))*U); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(58))*U,n[1],13)
        mm(im,*boxc(*tg),n[2],9,'white' if n[2]=='你家' else INKC)
        if n[4]: paste_c(im,uic('金牌',L(26)),(bx[0]+bx[2]-G(4))*U,(bx[1]+G(4))*U)
    c=boxc(*SB); mm(im,c[0],c[1]-L(14),'主持人：得獎的是……',9,SUBC)
    ImageDraw.Draw(im).text((c[0],c[1]+L(7)),'阿雷！',font=FH(L(17)),fill=RED,stroke_width=L(1.5),stroke_fill=OUTC,anchor='mm')
    mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+ST[3]-G(17))*U,'入圍：等級、做完的案子、武鬥大會名次',10,'white',stroke=L(1))
    paste_c(im,HERO.resize((L(32),L(32)),Image.NEAREST),*boxc(*FB)); c=boxc(*HB)
    mm(im,c[0],c[1]-L(10),'（上台）謝謝大家……',12); mm(im,c[0],c[1]+L(10),'最要謝謝的，是莉絲老闆。',12)
    mm(im,(C[0]+C[2]//2)*U,(HB[1]+HB[3]+G(36))*U,'第 2／6 個獎',10,SUBC)
    mm(im,*boxc(*NX),'下一個獎 ›',13,'white',stroke=L(1.2))
    faces(im,g); return im
def page_b():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); g=lay(); hud(im,g)
    C=(G(20),G(170),G(LW-40),G(470)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(10),C[1]+G(8),G(150),G(30)); pbox(g,*T,GOLD)
    R=[]
    for k,(a,who,me) in enumerate(zip(AW,['莉絲事務所','阿雷','雪兒（銀月）','阿雷','莉絲＆阿雷','金獅經紀'],[1,1,0,1,1,0])):
        bx=(C[0]+G(12),C[1]+G(48)+k*G(56),C[2]-G(24),G(48)); pbox(g,*bx,P('#dbe8ff') if me else WHITE,r=2,shadow=1); R.append((a,who,bx,me))
    OK=(C[0]+G(60),C[1]+G(390),C[2]-G(120),G(34)); pbox(g,*OK,GRN)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'年度大賞',14,'white',stroke=L(1.2))
    for a,who,bx,me in R:
        cy=(bx[1]+bx[3]/2)*U; paste_c(im,uic('金牌' if me else '銀牌',L(22)),(bx[0]+G(18))*U,cy)
        mm(im,(bx[0]+G(36)+bx[0]+bx[2]/2)/2*U,cy,a,12,SUBC); mm(im,(bx[0]+bx[2]/2+bx[0]+bx[2])/2*U,cy,who,13)
    mm(im,*boxc(*OK),'知道了',14,'white',stroke=L(1.2))
    faces(im,g); return im
ims=[frame(page_a()),frame(page_b())]
TT=[('甲（推薦）：舞台一個獎一個獎揭曉','主持人爆炸框喊名字、入圍三人、得獎的人打燈；阿雷上台說感言'),('乙：一張得獎名單','六個獎一次列完；你家得的淡藍')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6d_年度大賞.png'); print(sh.size)
