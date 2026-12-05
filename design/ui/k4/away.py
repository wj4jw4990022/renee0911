# K4-5d 你不在的這段時間（回來時）：阿雷先打招呼一句，再看一張卡片
# 甲＝一張卡放完、一件一行，點了跳小卡；乙＝一頁一件，翻頁看完
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
SRCQ=open('/home/claude/k4p/quest.py',encoding='utf-8').read()
exec(SRCQ[SRCQ.index("def spr("):SRCQ.index("C2=")])
OR=P('#e86a17')
ROWS=[('互動','阿雷的生活','休息 2 天、跟阿鷹去釣魚、照顧小栗','心情很好',None),
      ('金牌','武鬥大會重播','阿雷打了 3 場','看重播',P('#fff8c8')),
      ('任務','阿雷想接的委託','3 件，沒點頭的會過期','你決定',P('#f8d8d8')),
      ('商隊','跑業務帶回的案子','莉絲帶回 2 件','挑案子',P('#f8d8d8')),
      ('金幣','收支','收 1,060 金・付 440 金','+620',None),
      ('代表作','相簿新照片','釣到大魚、小栗吃胡蘿蔔','2 張',None),
      ('近況','其他','金獅最近常去商會','1 件',None)]
def scene(dim=70):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,dim))); g=lay(); hud(im,g); return im,g
def greet(g):
    GB=(G(76),G(152),G(LW-96),G(50)); pbox(g,*GB,WHITE,r=3,shadow=1)
    FB=(G(18),G(153),G(48),G(48)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False); return GB,FB
def greet_text(im,GB,FB):
    paste_c(im,HERO.resize((L(38),L(38)),Image.NEAREST),*boxc(*FB))
    c=boxc(*GB); mm(im,c[0],c[1]-L(10),'老闆回來啦！這幾天我過得很悠閒，',12); mm(im,c[0],c[1]+L(10),'還釣到一條大魚喔！',12)
def card_a(g):
    PN=(G(10),G(214),G(LW-20),G(486)); pbox(g,*PN,CREAM,r=4,shadow=3)
    TG=(PN[0]+G(12),PN[1]+G(10),G(200),G(30)); pbox(g,*TG,BLUE)
    RW=[]; y=PN[1]+G(50)
    for r in ROWS:
        bx=(PN[0]+G(10),y,PN[2]-G(20),G(52)); pbox(g,*bx,r[4] or WHITE,r=2,shadow=1)
        ib=(bx[0]+G(7),bx[1]+G(6),G(40),G(40)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False)
        cb=(bx[0]+bx[2]-G(66),bx[1]+G(14),G(58),G(24)); pbox(g,*cb,OR if r[4] else PAPER2,r=2,shadow=1)
        RW.append((r,bx,ib,cb)); y+=G(57)
    OK=(PN[0]+G(70),y+G(4),PN[2]-G(140),G(34)); pbox(g,*OK,GRN)
    return PN,TG,RW,OK
def card_a_text(im,PN,TG,RW,OK):
    mm(im,*boxc(*TG),'你不在的這段時間・4 天',13,'white',stroke=L(1.2))
    for r,bx,ib,cb in RW:
        paste_c(im,uic(r[0],L(28)),*boxc(*ib)); tx=(ib[0]+ib[2]+cb[0])/2*U
        mm(im,tx,(bx[1]+G(17))*U,r[1],13); mm(im,tx,(bx[1]+G(37))*U,r[2],10,SUBC)
        mm(im,*boxc(*cb),r[3],11,'white' if r[4] else INKC,stroke=L(1) if r[4] else 0)
    mm(im,*boxc(*OK),'都看完了',14,'white',stroke=L(1.2))
def page1():
    im,g=scene(); GB,FB=greet(g); PN,TG,RW,OK=card_a(g)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    greet_text(im,GB,FB); card_a_text(im,PN,TG,RW,OK); faces(im,g); return im
def page2():
    im,g=scene(); GB,FB=greet(g); PN,TG,RW,OK=card_a(g)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    greet_text(im,GB,FB); card_a_text(im,PN,TG,RW,OK)
    g2=lay(); C=(G(30),G(280),G(LW-60),G(300)); pbox(g2,*C,CREAM,r=4,shadow=3)
    T=(C[0]+G(12),C[1]+G(10),G(150),G(30)); pbox(g2,*T,GOLD)
    M=[]
    for i,(rd,who,res) in enumerate([('第 1 場','對上 銀月的雪兒','？'),('第 2 場','？？？','？'),('第 3 場','？？？','？')]):
        bx=(C[0]+G(12),C[1]+G(52)+i*G(46),C[2]-G(24),G(40)); pbox(g2,*bx,WHITE,r=2,shadow=1); M.append((rd,who,bx))
    B1=(C[0]+G(12),C[1]+G(198),C[2]-G(24),G(38)); pbox(g2,*B1,GRN)
    B2=(C[0]+G(12),C[1]+G(246),C[2]-G(24),G(38)); pbox(g2,*B2,PAPER2)
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,90))); im.alpha_composite(up(g2))
    mm(im,*boxc(*T),'武鬥大會重播',13,'white',stroke=L(1.2))
    for rd,who,bx in M:
        ImageDraw.Draw(im).text(((bx[0]+G(12))*U,(bx[1]+bx[3]/2)*U),rd,font=FH(L(12)),fill=SUBC,anchor='lm'); mm(im,(bx[0]+bx[2]/2+G(20))*U,(bx[1]+bx[3]/2)*U,who,12)
    mm(im,*boxc(*B1),'一場一場看（最後才揭曉）',13,'white',stroke=L(1.2)); mm(im,*boxc(*B2),'直接看結果',13)
    faces(im,g); return im
def page3():
    im,g=scene(); GB,FB=greet(g)
    PN=(G(10),G(214),G(LW-20),G(486)); pbox(g,*PN,CREAM,r=4,shadow=3)
    TG=(PN[0]+G(12),PN[1]+G(10),G(170),G(30)); pbox(g,*TG,BLUE)
    Q=[]
    for i,(z,t,day) in enumerate([('z0b','討伐野豬 12 隻','剩 3 天'),('z1d','精英毒蜘蛛（強敵委託）','剩 5 天'),('z0a','幫農家趕走史萊姆','剩 1 天')]):
        bx=(PN[0]+G(10),PN[1]+G(90)+i*G(88),PN[2]-G(20),G(78)); pbox(g,*bx,WHITE,r=2,shadow=1)
        y1=(bx[0]+bx[2]-G(132),bx[1]+G(42),G(58),G(26)); n1=(bx[0]+bx[2]-G(68),bx[1]+G(42),G(58),G(26)); pbox(g,*y1,GRN,r=2,shadow=1); pbox(g,*n1,PAPER2,r=2,shadow=1)
        Q.append((z,t,day,bx,y1,n1))
    for k in range(7):
        dx=(PN[0]+PN[2]/2-G(66)+k*G(20),PN[1]+G(372),G(12),G(12)); pbox(g,*dx,BLUE if k==2 else PAPER2,t=2,r=2,shadow=0,bevel=False)
    BP=(PN[0]+G(12),PN[1]+G(400),G(110),G(36)); BN=(PN[0]+PN[2]-G(122),PN[1]+G(400),G(110),G(36)); pbox(g,*BP,PAPER2); pbox(g,*BN,GRN)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)]); greet_text(im,GB,FB)
    mm(im,*boxc(*TG),'3／7　阿雷想接的委託',12,'white',stroke=L(1.2))
    mm(im,(PN[0]+PN[2]/2)*U,(PN[1]+G(62))*U,'沒點頭的，過期就作廢',11,SUBC)
    for z,t,day,bx,y1,n1 in Q:
        paste_c(im,mon(z,L(34)),(bx[0]+G(30))*U,(bx[1]+bx[3]/2)*U)
        mm(im,(bx[0]+G(58)+bx[0]+bx[2]-G(10))/2*U,(bx[1]+G(22))*U,t,12)
        mm(im,(bx[0]+G(58)+y1[0])/2*U,(bx[1]+G(55))*U,day,11,SUBC)
        mm(im,*boxc(*y1),'接',12,'white',stroke=L(1)); mm(im,*boxc(*n1),'不接',12)
    mm(im,*boxc(*BP),'‹ 上一件',13); mm(im,*boxc(*BN),'下一件 ›',13,'white',stroke=L(1.2))
    faces(im,g); return im
ims=[frame(page1()),frame(page2()),frame(page3())]
TT=[('甲（推薦）：一張卡放完','阿雷先說一句，下面一件一行；要你決定的粉紅、重播淡黃'),('甲：點一行跳小卡','例：武鬥大會重播，一場一場看或直接看結果'),('乙：一頁一件，翻頁看完','共 7 頁，每頁點完按「下一件」')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5d_你不在的這段時間.png'); print(sh.size)
