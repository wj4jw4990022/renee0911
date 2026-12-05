# K4-6b 拍賣會（王都、11 月、3 件、輪到你有 8 秒）：甲＝拍賣台演出；乙＝一張出價卡（現在遊戲的樣子）
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
CUR=P('#a83a3a'); CURD=P('#7a2a2a')
BID=[('07_03','金獅','8,800',GOLD),('08_03','銀月','8,000',P('#9aa8c8')),('07_00','神秘買家','',P('#8a6aa8')),('me','你','',BLUE)]
LOTS=[('寶物','月光項鍊',1),('sword','森林鐵劍・紫',0),('金幣','古金幣袋',0)]
def lic(k,s): return tile('08_08',s) if k=='sword' else (ticon('necklace',s) if k=='寶物' else uic(k,s))
import math
def burst(g,bx,fill,n=11):
    d=ImageDraw.Draw(g); cx=bx[0]+bx[2]/2; cy=bx[1]+bx[3]/2; rx=bx[2]/2; ry=bx[3]/2
    def pts(sh):
        P_=[]
        for k in range(n*2):
            a=k*math.pi/n-math.pi/2; f=1.0 if k%2==0 else 0.74
            P_.append((round(cx+(rx-sh)*f*math.cos(a)),round(cy+(ry-sh)*f*math.sin(a))))
        return P_
    d.polygon([(x+2,y+3) for x,y in pts(0)],fill=(0,0,0,60)); d.polygon(pts(0),fill=OUTC); d.polygon(pts(2),fill=fill)
def burst_text(im,bx,big,small,col=RED,bs=17):
    c=boxc(*bx); mm(im,c[0],c[1]-L(19),'主持人',9,SUBC if col!=WHITE else WHITE)
    ImageDraw.Draw(im).text((c[0],c[1]+L(1)),big,font=FH(L(bs)),fill=col,stroke_width=L(1.5),stroke_fill=OUTC,anchor='mm'); mm(im,c[0],c[1]+L(20),small,10,INKC if col!=WHITE else WHITE)
def timer(g,x,y,w):
    pbox(g,x,y,w,G(16),WHITE,r=2,shadow=0,bevel=False); pbox(g,x+G(3),y+G(3),int((w-G(6))*0.55),G(10),RED,t=0,r=1,shadow=0,bevel=False)
def btns(g,x,y,w):
    bw=(w-G(12))//3; B=[]
    for i,(t,s,c) in enumerate([('加一成','9,680',GRN),('加三成','11,440',GRN),('放棄','',PAPER2)]):
        bx=(x+i*(bw+G(6)),y,bw,G(48)); pbox(g,*bx,c); B.append((t,s,bx,c))
    return B
def btn_text(im,B):
    for t,s,bx,c in B:
        on=c is not PAPER2
        if s: mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(16))*U,s,14,'white' if on else INKC,stroke=L(1.2) if on else 0); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(35))*U,t,10,'white' if on else INKC,stroke=L(1) if on else 0)
        else: mm(im,*boxc(*bx),t,14)
def page_a():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); g=lay(); hud(im,g)
    C=(G(8),G(146),G(LW-16),G(512)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(10),C[1]+G(8),G(150),G(30)); pbox(g,*T,CUR); XB=(C[0]+C[2]-G(42),C[1]+G(6),G(34),G(34)); pbox(g,*XB,CREAM2)
    d=ImageDraw.Draw(g)
    # 舞台：紅布幕＋木台＋展示台
    ST=(C[0]+G(10),C[1]+G(46),C[2]-G(20),G(182)); pbox(g,*ST,CUR,r=2,shadow=0,bevel=False)
    for k in range(9):
        x=ST[0]+G(8)+k*(ST[2]-G(16))//9; d.rectangle([x,ST[1]+G(6),x+G(3),ST[1]+ST[3]-G(54)],fill=CURD)
    pbox(g,ST[0],ST[1]+ST[3]-G(48),ST[2],G(48),WOOD,r=0,shadow=0)
    PD=(ST[0]+ST[2]//2-G(34),ST[1]+G(50),G(68),G(70)); pbox(g,*PD,P('#f4e7c6'),r=2,shadow=1)
    LT=[]
    for i,(k,n,on) in enumerate(LOTS):
        bx=(ST[0]+G(8)+i*G(40),ST[1]+G(8),G(34),G(34)); pbox(g,*bx,GOLDL if on else (PAPER2 if i else WHITE),r=2,shadow=0,bevel=False); LT.append((k,bx))
    HS=(PD[0]+PD[2]+G(30),ST[1]+ST[3]-G(48)-G(56),G(52),G(56))
    SB=(PD[0]+PD[2]+G(4),ST[1]+G(44),ST[0]+ST[2]-PD[0]-PD[2]-G(12),G(86)); burst(g,SB,P('#fff3a8'))
    PR=(C[0]+G(10),ST[1]+ST[3]+G(8),C[2]-G(20),G(44)); pbox(g,*PR,P('#fff8c8'),r=3,shadow=1)
    BD=[]; bw=(C[2]-G(20)-G(18))//4
    for i,b in enumerate(BID):
        bx=(C[0]+G(10)+i*(bw+G(6)),PR[1]+PR[3]+G(8),bw,G(74)); pbox(g,*bx,P('#dbe8ff') if b[0]=='me' else WHITE,r=2,shadow=1)
        tg=(bx[0]+G(4),bx[1]+bx[3]-G(20),bx[2]-G(8),G(15)); pbox(g,*tg,b[3],r=2,shadow=0,bevel=False); BD.append((b,bx,tg))
    HB=(C[0]+G(58),PR[1]+PR[3]+G(90),C[2]-G(68),G(40)); pbox(g,*HB,WHITE,r=3,shadow=1); FB=(C[0]+G(10),HB[1],G(40),G(40)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    TY=HB[1]+HB[3]+G(10); timer(g,C[0]+G(36),TY,C[2]-G(84))
    B=btns(g,C[0]+G(10),TY+G(24),C[2]-G(20))
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'王都拍賣會',13,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    mm(im,(T[0]+T[2]+XB[0])/2*U,(T[1]+T[3]/2)*U,'11 月・第 1／3 件',11,SUBC)
    for k,bx in LT: paste_c(im,lic(k,L(24)),*boxc(*bx))
    paste_c(im,ticon('necklace',L(48)),*boxc(*PD))
    burst_text(im,SB,'8,800！','還有人要加嗎？',bs=16)
    mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+ST[3]-G(32))*U,'月光項鍊',15,'white',stroke=L(1.3)); mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+ST[3]-G(12))*U,'效果：晚上的任務完成，偶爾多給',10,P('#fff8c8'))
    paste_c(im,uic('金幣',L(26)),(PR[0]+G(22))*U,(PR[1]+PR[3]/2)*U)
    mm(im,(PR[0]+PR[2]/2-G(20))*U,(PR[1]+PR[3]/2)*U,'8,800 金',20); ImageDraw.Draw(im).text(((PR[0]+PR[2]-G(10))*U,(PR[1]+PR[3]/2)*U),'金獅出價最高',font=FH(L(11)),fill=SUBC,anchor='rm')
    for b,bx,tg in BD:
        paste_c(im,(AG.resize((L(28),L(28)),Image.NEAREST) if b[0]=='me' else tile(b[0],L(28))),(bx[0]+bx[2]/2)*U,(bx[1]+G(18))*U)
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(42))*U,b[2] or '—',11 if b[2] else 10,INKC if b[2] else SUBC)
        mm(im,*boxc(*tg),b[1],9,'white' if b[0] in ('me',) else INKC)
    paste_c(im,HERO.resize((L(32),L(32)),Image.NEAREST),*boxc(*FB)); mm(im,*boxc(*HB),'老闆，那條項鍊好漂亮……',12)
    paste_c(im,uic('時間',L(18)),(C[0]+G(22))*U,(TY+G(8))*U); ImageDraw.Draw(im).text(((C[0]+C[2]-G(10))*U,(TY+G(8))*U),'5 秒',font=FH(L(12)),fill=RED,anchor='rm')
    btn_text(im,B)
    faces(im,g); return im
def page_b():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); g=lay(); hud(im,g)
    C=(G(20),G(190),G(LW-40),G(420)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(10),C[1]+G(8),G(150),G(30)); pbox(g,*T,CUR); XB=(C[0]+C[2]-G(42),C[1]+G(6),G(34),G(34)); pbox(g,*XB,CREAM2)
    IB=(C[0]+G(12),C[1]+G(50),G(56),G(56)); pbox(g,*IB,P('#f4e7c6'),r=2,shadow=1)
    PR=(C[0]+G(12),C[1]+G(116),C[2]-G(24),G(42)); pbox(g,*PR,P('#fff8c8'),r=3,shadow=1)
    LG=(C[0]+G(12),C[1]+G(166),C[2]-G(24),G(104)); pbox(g,*LG,WHITE,r=2,shadow=1)
    TY=C[1]+G(282); timer(g,C[0]+G(36),TY,C[2]-G(84))
    B=btns(g,C[0]+G(12),TY+G(26),C[2]-G(24))
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'王都拍賣會',13,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    paste_c(im,ticon('necklace',L(40)),*boxc(*IB)); tx=(IB[0]+IB[2]+C[0]+C[2])/2*U
    mm(im,tx,(IB[1]+G(18))*U,'第 1／3 件：月光項鍊',13); mm(im,tx,(IB[1]+G(40))*U,'晚上的任務完成偶爾多給',10,SUBC)
    paste_c(im,uic('金幣',L(24)),(PR[0]+G(20))*U,(PR[1]+PR[3]/2)*U); mm(im,(PR[0]+PR[2]/2-G(16))*U,(PR[1]+PR[3]/2)*U,'8,800 金',18)
    ImageDraw.Draw(im).text(((PR[0]+PR[2]-G(10))*U,(PR[1]+PR[3]/2)*U),'金獅出價最高',font=FH(L(11)),fill=SUBC,anchor='rm')
    for k,t in enumerate(['起標價 6,000','銀月出 7,200','你出 7,920','金獅出 8,800']): mm(im,(LG[0]+LG[2]/2)*U,(LG[1]+G(16)+k*G(24))*U,t,11)
    paste_c(im,uic('時間',L(18)),(C[0]+G(22))*U,(TY+G(8))*U); ImageDraw.Draw(im).text(((C[0]+C[2]-G(10))*U,(TY+G(8))*U),'5 秒',font=FH(L(12)),fill=RED,anchor='rm')
    btn_text(im,B)
    faces(im,g); return im
def states():
    g=Image.new('RGBA',(G(LW),G(140)),(0,0,0,0)); B=[]
    for i,(big,small,col,fill,bs) in enumerate([('8,800！','還有人要加嗎？',RED,P('#fff3a8'),16),('一次、兩次…','最後機會！',RED,P('#ffd0a0'),13),('成交！','金獅得標',WHITE,P('#e84537'),17)]):
        bx=(G(6)+i*G(128),G(20),G(124),G(100)); burst(g,bx,fill); B.append((bx,big,small,col,bs))
    k=OW//G(LW) if OW%G(LW)==0 else OW/G(LW); im=g.resize((OW,round(g.height*OW/G(LW))),Image.NEAREST)
    for bx,big,small,col,bs in B: burst_text(im,bx,big,small,col,bs)
    return im
ims=[frame(page_a())]; ST3=states()
fw=ims[0].width; W=max(fw,ST3.width)+L(40); H=ims[0].height+ST3.height+L(150)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'甲：主持人泡泡改成爆炸框',font=F(L(20),True),fill=INKC); D.text((L(20),L(42)),'尖角外框、淡黃底、價錢紅色大字；照情況換顏色',font=F(L(14)),fill=SUBC)
sh.alpha_composite(ims[0],(L(20),L(80)))
y=L(80)+ims[0].height+L(16); D.text((L(20),y),'三種時候：有人出價／時間快到／成交',font=F(L(16),True),fill=INKC); sh.alpha_composite(ST3,(L(20),y+L(24)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6b_拍賣會_主持人泡泡.png'); print(sh.size)
