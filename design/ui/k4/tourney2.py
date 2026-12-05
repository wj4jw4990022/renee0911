# K4-6a 武鬥大會報名（7 月）：甲＝地圖上跳一張小卡；乙＝翻開一整頁對戰表
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
ENT=[('he','阿雷','你家'),('07_03','雷歐','金獅'),('08_03','雪兒','銀月'),('08_04','巴德','前任'),('07_04','格魯','外地'),('09_04','米菈','外地'),('07_02','索恩','外地'),('07_00','老魯','外地')]
TAGC={'你家':BLUE,'金獅':GOLD,'銀月':P('#9aa8c8'),'前任':P('#f49696'),'外地':PAPER2}
def face(k,s): return HERO.resize((s,s),Image.NEAREST) if k=='he' else tile(k,s)
def bet_row(g,x,y,w):
    R=(x,y,w,G(40)); pbox(g,*R,P('#fff8c8'),r=2,shadow=1)
    m=(x+w-G(132),y+G(8),G(28),G(24)); v=(x+w-G(100),y+G(8),G(60),G(24)); p_=(x+w-G(36),y+G(8),G(28),G(24))
    for b in (m,p_): pbox(g,*b,CREAM2,r=2,shadow=1)
    pbox(g,*v,WHITE,r=2,shadow=0,bevel=False); return R,m,v,p_
def bet_text(im,R,m,v,p_):
    paste_c(im,uic('金幣',L(20)),(R[0]+G(16))*U,(R[1]+R[3]/2)*U)
    mm(im,(R[0]+G(28)+m[0])/2*U,(R[1]+G(13))*U,'押阿雷贏',12); mm(im,(R[0]+G(28)+m[0])/2*U,(R[1]+G(29))*U,'贏了拿 4 倍',9,SUBC)
    mm(im,*boxc(*m),'−',14); mm(im,*boxc(*p_),'＋',13); mm(im,*boxc(*v),'100 金',11)
def page_a():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,90))); g=lay(); hud(im,g)
    C=(G(14),G(150),G(LW-28),G(540)); pbox(g,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(12),C[1]+G(10),G(220),G(32)); pbox(g,*T,GOLD); XB=(C[0]+C[2]-G(44),C[1]+G(8),G(34),G(34)); pbox(g,*XB,CREAM2)
    BB=(C[0]+G(62),C[1]+G(54),C[2]-G(74),G(48)); pbox(g,*BB,WHITE,r=3,shadow=1); FB=(C[0]+G(12),C[1]+G(54),G(44),G(44)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    E=[]; cw=(C[2]-G(24)-G(18))//4
    for i,e in enumerate(ENT):
        bx=(C[0]+G(12)+(i%4)*(cw+G(6)),C[1]+G(140)+(i//4)*G(96),cw,G(88)); pbox(g,*bx,WHITE,r=2,shadow=1)
        tg=(bx[0]+G(6),bx[1]+bx[3]-G(22),bx[2]-G(12),G(16)); pbox(g,*tg,TAGC[e[2]],r=2,shadow=0,bevel=False); E.append((e,bx,tg))
    BL=(C[0]+C[2]-G(120),C[1]+G(338),G(108),G(22))
    R=bet_row(g,C[0]+G(12),C[1]+G(368),C[2]-G(24))
    OK=(C[0]+G(12),C[1]+G(420),C[2]-G(24),G(38)); pbox(g,*OK,GRN)
    NO=(C[0]+G(12),C[1]+G(466),(C[2]-G(30))//2,G(34)); WT=(NO[0]+NO[2]+G(6),NO[1],NO[2],G(34)); pbox(g,*NO,PAPER2); pbox(g,*WT,PAPER2)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'武鬥大會・第 3 屆・8 月',13,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    paste_c(im,HERO.resize((L(34),L(34)),Image.NEAREST),*boxc(*FB)); c=boxc(*BB)
    mm(im,c[0],c[1]-L(9),'老闆，我想參加！',12); mm(im,c[0],c[1]+L(10),'這次一定要贏雷歐那傢伙。',12)
    mm(im,(C[0]+C[2]/2)*U,(C[1]+G(122))*U,'參加的 8 位',12,SUBC)
    for e,bx,tg in E:
        paste_c(im,face(e[0],L(30)),(bx[0]+bx[2]/2)*U,(bx[1]+G(24))*U); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(52))*U,e[1],12); mm(im,*boxc(*tg),e[2],9,'white' if e[2] in ('你家',) else INKC)
    mm(im,*boxc(*BL),'看對戰表 ›',11,SUBC)
    bet_text(im,*R)
    mm(im,*boxc(*OK),'報名',15,'white',stroke=L(1.3)); mm(im,*boxc(*NO),'不報名',13); mm(im,*boxc(*WT),'等我回來才開打',12)
    mm(im,(C[0]+C[2]/2)*U,(C[1]+G(520))*U,'你不在時照樣比，全部錄下來，回來看重播',10,SUBC)
    faces(im,g); return im
def page_b():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(146); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    T=(G(16),top+G(12),G(110),G(32)); XB=(G(LW-54),top+G(10),G(36),G(36)); pbox(g,*T,GOLD); pbox(g,*XB,CREAM2)
    # 對戰表：左 4 人、右 4 人，中間冠軍
    d=ImageDraw.Draw(g); S=[]; y0=top+G(66)
    for side in (0,1):
        for i in range(4):
            e=ENT[side*4+i]; bx=(G(12) if side==0 else G(LW-12-96),y0+i*G(64),G(96),G(52)); pbox(g,*bx,P('#dbe8ff') if e[0]=='he' else WHITE,r=2,shadow=1); S.append((e,bx))
    for side in (0,1):
        xa=G(108) if side==0 else G(LW-108); xb=G(128) if side==0 else G(LW-128); xc=G(148) if side==0 else G(LW-148)
        for p in range(2):
            ya=y0+(2*p)*G(64)+G(26); yb=y0+(2*p+1)*G(64)+G(26); ym=(ya+yb)//2
            for yy in (ya,yb): d.rectangle([min(xa,xb),yy-1,max(xa,xb),yy+1],fill=OUTC)
            d.rectangle([xb-1,ya,xb+1,yb],fill=OUTC); d.rectangle([min(xb,xc),ym-1,max(xb,xc),ym+1],fill=OUTC)
        ya=y0+G(58); yb=y0+G(186); d.rectangle([xc-1,ya,xc+1,yb],fill=OUTC)
        xd=G(LW//2-22) if side==0 else G(LW//2+22); d.rectangle([min(xc,xd),y0+G(121),max(xc,xd),y0+G(123)],fill=OUTC)
    CB=(G(LW//2-22),y0+G(104),G(44),G(40)); pbox(g,*CB,GOLDL,r=2,shadow=1)
    R=bet_row(g,G(14),y0+G(278),G(LW-28))
    OK=(G(14),y0+G(330),G(LW-28),G(38)); pbox(g,*OK,GRN)
    NO=(G(14),y0+G(376),G(LW-34)//2,G(34)); WT=(NO[0]+NO[2]+G(6),NO[1],NO[2],G(34)); pbox(g,*NO,PAPER2); pbox(g,*WT,PAPER2)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'武鬥大會',14,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    mm(im,(G(130)+G(LW-54))/2*U,(top+G(28))*U,'第 3 屆・8 月・村子鬥技場',11,SUBC)
    for e,bx in S:
        paste_c(im,face(e[0],L(26)),(bx[0]+G(20))*U,(bx[1]+bx[3]/2)*U); tx=(bx[0]+G(38)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(18))*U,e[1],12); mm(im,tx,(bx[1]+G(36))*U,e[2],9,SUBC)
    paste_c(im,uic('金牌',L(26)),*boxc(*CB))
    mm(im,L(LW/2),(y0+G(248))*U,'阿雷：「老闆，我想參加！」',12)
    bet_text(im,*R)
    mm(im,*boxc(*OK),'報名',15,'white',stroke=L(1.3)); mm(im,*boxc(*NO),'不報名',13); mm(im,*boxc(*WT),'等我回來才開打',12)
    faces(im,g); return im
def page_c():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(146); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    T=(G(16),top+G(12),G(110),G(32)); XB=(G(LW-54),top+G(10),G(36),G(36)); pbox(g,*T,GOLD); pbox(g,*XB,CREAM2)
    # 對戰表：左 4 人、右 4 人，中間冠軍
    BB=(G(66),top+G(56),G(LW-80),G(48)); pbox(g,*BB,WHITE,r=3,shadow=1); FB=(G(14),top+G(56),G(46),G(46)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    d=ImageDraw.Draw(g); S=[]; y0=top+G(122)
    for side in (0,1):
        for i in range(4):
            e=ENT[side*4+i]; bx=(G(12) if side==0 else G(LW-12-96),y0+i*G(64),G(96),G(52)); pbox(g,*bx,P('#dbe8ff') if e[0]=='he' else WHITE,r=2,shadow=1); S.append((e,bx))
    for side in (0,1):
        xa=G(108) if side==0 else G(LW-108); xb=G(128) if side==0 else G(LW-128); xc=G(148) if side==0 else G(LW-148)
        for p in range(2):
            ya=y0+(2*p)*G(64)+G(26); yb=y0+(2*p+1)*G(64)+G(26); ym=(ya+yb)//2
            for yy in (ya,yb): d.rectangle([min(xa,xb),yy-1,max(xa,xb),yy+1],fill=OUTC)
            d.rectangle([xb-1,ya,xb+1,yb],fill=OUTC); d.rectangle([min(xb,xc),ym-1,max(xb,xc),ym+1],fill=OUTC)
        ya=y0+G(58); yb=y0+G(186); d.rectangle([xc-1,ya,xc+1,yb],fill=OUTC)
        xd=G(LW//2-22) if side==0 else G(LW//2+22); d.rectangle([min(xc,xd),y0+G(121),max(xc,xd),y0+G(123)],fill=OUTC)
    CB=(G(LW//2-22),y0+G(104),G(44),G(40)); pbox(g,*CB,GOLDL,r=2,shadow=1)
    R=bet_row(g,G(14),y0+G(262),G(LW-28))
    OK=(G(14),y0+G(312),G(LW-28),G(38)); pbox(g,*OK,GRN)
    NO=(G(14),y0+G(358),G(LW-34)//2,G(34)); WT=(NO[0]+NO[2]+G(6),NO[1],NO[2],G(34)); pbox(g,*NO,PAPER2); pbox(g,*WT,PAPER2)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'武鬥大會',14,'white',stroke=L(1.2)); mm(im,*boxc(*XB),'×',20)
    mm(im,(G(130)+G(LW-54))/2*U,(top+G(28))*U,'第 3 屆・8 月・村子鬥技場',11,SUBC)
    for e,bx in S:
        paste_c(im,face(e[0],L(26)),(bx[0]+G(20))*U,(bx[1]+bx[3]/2)*U); tx=(bx[0]+G(38)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(18))*U,e[1],12); mm(im,tx,(bx[1]+G(36))*U,e[2],9,SUBC)
    paste_c(im,uic('金牌',L(26)),*boxc(*CB))
    paste_c(im,HERO.resize((L(34),L(34)),Image.NEAREST),*boxc(*FB)); c=boxc(*BB)
    mm(im,c[0],c[1]-L(9),'老闆，我想參加！',12); mm(im,c[0],c[1]+L(10),'這次一定要贏雷歐那傢伙。',12)
    bet_text(im,*R)
    mm(im,*boxc(*OK),'報名',15,'white',stroke=L(1.3)); mm(im,*boxc(*NO),'不報名',13); mm(im,*boxc(*WT),'等我回來才開打',12)
    mm(im,L(LW/2),(y0+G(410))*U,'你不在時照樣比，全部錄下來，回來看重播',10,SUBC)
    faces(im,g); return im
ims=[frame(page_c())]
TT=[('合併版：乙的對戰表＋甲的阿雷對話','上面阿雷頭像說一句，下面整頁對戰表、押注、三個鈕')]
fw=ims[0].width; W=fw+L(40); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
x=L(20); D.text((x,L(12)),TT[0][0],font=F(L(20),True),fill=INKC); D.text((x,L(42)),TT[0][1],font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[0],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6a_武鬥大會報名_合併.png'); print(sh.size)
