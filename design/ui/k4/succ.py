# K4-6e 接班候選人（選下一代）：甲＝一頁列完、點一位跳小卡；乙＝一位一位面試
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
REL=P('#fff3a8'); OUTS=WHITE
CAND=[('08_01','小晴','徒弟',1,'劍士',19,2,['好勝','想變最強'],'師父常說你是個好老闆。'),
      ('08_02','阿杰','公會新人',0,'弓手',18,1,['開朗','想出名'],'我會努力的！'),
      ('07_00','洛克','慕名而來',0,'魔法師',24,3,['謹慎','想存錢'],'聽說你們事務所很有名。'),
      ('09_04','黑鴉','有前科的人',0,'盜賊',27,4,['自由','想重新開始'],'給我一次機會就好。')]
def base(title):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(146); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    T=(G(16),top+G(12),G(150),G(32)); pbox(g,*T,P('#8c6ec8'))
    return im,g,top,T
def bub(g,y):
    HB=(G(62),y,G(LW-76),G(44)); pbox(g,*HB,WHITE,r=3,shadow=1); FB=(G(14),y+G(1),G(42),G(42)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False); return HB,FB
def bub_t(im,HB,FB,t):
    paste_c(im,HERO.resize((L(32),L(32)),Image.NEAREST),*boxc(*FB)); c=boxc(*HB); mm(im,c[0],c[1]-L(9),'阿雷（退休了）',9,SUBC); mm(im,c[0],c[1]+L(8),t,12)
def page_list(pop=False):
    im,g,top,T=base('接班')
    HB,FB=bub(g,top+G(54))
    R=[]
    for i,c in enumerate(CAND):
        bx=(G(14),top+G(110)+i*G(76),G(LW-28),G(68)); pbox(g,*bx,REL if c[3] else WHITE,r=2,shadow=1)
        ib=(bx[0]+G(8),bx[1]+G(8),G(52),G(52)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False)
        tg=(bx[0]+bx[2]-G(96),bx[1]+G(8),G(88),G(18)); pbox(g,*tg,GOLD if c[3] else PAPER2,r=2,shadow=0,bevel=False)
        R.append((c,bx,ib,tg))
    NB=(G(14),top+G(420),G(LW-28),G(34)); pbox(g,*NB,PAPER2)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'接班・選下一代',13,'white',stroke=L(1.2)); mm(im,(T[0]+T[2]+G(LW-16))/2*U,(T[1]+T[3]/2)*U,'莉絲事務所・第 2 代',11,SUBC)
    bub_t(im,HB,FB,'老闆，小晴就拜託你了。')
    for c,bx,ib,tg in R:
        paste_c(im,tile(c[0],L(40)),*boxc(*ib)); tx=(ib[0]+ib[2]+tg[0])/2*U
        mm(im,tx,(bx[1]+G(18))*U,f'{c[1]}・{c[4]}',13); mm(im,tx,(bx[1]+G(36))*U,f'{c[5]} 歲・{c[6]} 級・'+'、'.join(c[7]),10,SUBC); mm(im,tx,(bx[1]+G(54))*U,'「'+c[8]+'」',10)
        mm(im,*boxc(*tg),c[2],10,INKC)
        if c[3]: mm(im,(tg[0]+tg[2]/2)*U,(tg[1]+G(32))*U,'跟阿雷有關',9,P('#b07020'))
    mm(im,*boxc(*NB),'先空著（太久好的會被金獅、銀月簽走）',11)
    if pop:
        g2=lay(); C=(G(24),G(230),G(LW-48),G(372)); pbox(g2,*C,CREAM,r=4,shadow=3)
        PB=(C[0]+G(12),C[1]+G(12),G(76),G(76)); pbox(g2,*PB,REL,r=2,shadow=1)
        rows=[('來歷','阿雷帶了三年的徒弟'),('職業','劍士・19 歲・2 級'),('個性','好勝'),('人生目標','想變最強'),('一開始','比較信任你'),('記得','師父教的劍法、師父說的話')]
        RB=(C[0]+G(12),C[1]+G(98),C[2]-G(24),G(196)); pbox(g2,*RB,WHITE,r=2,shadow=1)
        OK=(C[0]+G(12),C[1]+G(300),(C[2]-G(30))//2,G(38)); NO=(OK[0]+OK[2]+G(6),OK[1],OK[2],G(38)); pbox(g2,*OK,GRN); pbox(g2,*NO,PAPER2)
        im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,100))); im.alpha_composite(up(g2))
        paste_c(im,tile('08_01',L(52)),*boxc(*PB)); tx=(PB[0]+PB[2]+C[0]+C[2])/2*U
        mm(im,tx,(PB[1]+G(24))*U,'小晴',17); mm(im,tx,(PB[1]+G(52))*U,'「師父常說你是個好老闆。」',11)
        twocol(im,*RB,rows,ks=11,vs=12)
        mm(im,*boxc(*OK),'簽下小晴',14,'white',stroke=L(1.2)); mm(im,*boxc(*NO),'再想想',13)
    faces(im,g); return im
def page_iv():
    im,g,top,T=base('接班')
    C=(G(14),top+G(56),G(LW-28),G(430)); pbox(g,*C,REL,r=3,shadow=2)
    PB=(C[0]+C[2]//2-G(50),C[1]+G(16),G(100),G(100)); pbox(g,*PB,WHITE,r=2,shadow=1)
    SB=(C[0]+G(16),C[1]+G(176),C[2]-G(32),G(48)); pbox(g,*SB,WHITE,r=3,shadow=1)
    RB=(C[0]+G(16),C[1]+G(234),C[2]-G(32),G(120)); pbox(g,*RB,WHITE,r=2,shadow=1)
    BP=(C[0]+G(16),C[1]+G(370),G(80),G(40)); OK=(C[0]+G(104),C[1]+G(370),C[2]-G(208),G(40)); BN=(C[0]+C[2]-G(96),C[1]+G(370),G(80),G(40))
    pbox(g,*BP,PAPER2); pbox(g,*OK,GRN); pbox(g,*BN,PAPER2)
    NB=(G(14),C[1]+C[3]+G(10),G(LW-28),G(32)); pbox(g,*NB,PAPER2)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*T),'接班・選下一代',13,'white',stroke=L(1.2)); mm(im,(T[0]+T[2]+G(LW-16))/2*U,(T[1]+T[3]/2)*U,'第 1／4 位',11,SUBC)
    paste_c(im,tile('08_01',L(68)),*boxc(*PB))
    mm(im,(C[0]+C[2]/2)*U,(C[1]+G(136))*U,'小晴・劍士',17); mm(im,(C[0]+C[2]/2)*U,(C[1]+G(160))*U,'徒弟・跟阿雷有關',11,P('#b07020'))
    mm(im,*boxc(*SB),'「師父常說你是個好老闆。」',13)
    twocol(im,*RB,[('年紀','19 歲・2 級'),('個性','好勝'),('人生目標','想變最強'),('一開始','比較信任你')],ks=11,vs=12)
    mm(im,*boxc(*BP),'‹',18); mm(im,*boxc(*OK),'簽下小晴',14,'white',stroke=L(1.2)); mm(im,*boxc(*BN),'›',18)
    mm(im,*boxc(*NB),'先空著',12)
    faces(im,g); return im
ims=[frame(page_list()),frame(page_list(True)),frame(page_iv())]
TT=[('甲（推薦）：一頁列完','跟阿雷有關的淡黃＋金牌來歷；退休的阿雷在上面說一句'),('甲：點一位跳小卡','來歷、職業、個性、人生目標、記得什麼；簽下／再想想'),('乙：一位一位面試','大頭像一次一位，左右翻；比較像面試')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6e_接班候選人.png'); print(sh.size)
