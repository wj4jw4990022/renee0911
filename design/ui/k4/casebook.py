# K4-2d 案子 → 案件簿：甲＝6 本故事書 3×2 一頁放完，點一本跳小卡看各章；乙＝一條清單全部攤開往下滑
SRCB=open('/home/claude/k4p/biz.py',encoding='utf-8').read()
exec(SRCB[:SRCB.index("def page_a(")])
def base5():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C2); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs2,tw2): pbox(g,x,ty,G(w),G(30),C2 if t=='案件簿' else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    return im,g,top,TAG,XB,TB_,ty
def text5(im,TAG,XB,TB_,ty):
    mm(im,*boxc(*TAG),'案子',17,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t=='案件簿' else INKC,stroke=L(1.2) if t=='案件簿' else 0)
ST={'進行中':(BLUEL,INKC),'等條件':(GOLDL,INKC),'完結':(GOLD,INKC),'還沒開始':(PAPER2,SUBC),'還不能接':(P('#f0e6d0'),SUBC)}
# 書名、對象、建築、章數、做完幾章、狀態、封面色
BK=[('消失的商隊','商會','shop',4,2,'進行中',P('#5ca0e8')),('鐵匠的秘密','村民','house',3,3,'完結',P('#c98a1c')),
    ('被遺忘的勇者','公會','guild',5,1,'等條件',P('#4a6a8a')),('？？？','據點的人','outpost_base',4,0,'還沒開始',P('#78be60')),
    ('？？？','貴族王室','castle',5,0,'還不能接',P('#8c6ec8')),('？？？','地下勢力','tavern',4,0,'還不能接',P('#3f2631'))]
def book(g,bx,b,on=False):
    pbox(g,*bx,GOLDL if on else WHITE,r=3,shadow=2 if on else 1)
    cv=(bx[0]+G(10),bx[1]+G(10),G(46),G(62)); lock=b[5]=='還不能接'
    pbox(g,*cv,P('#bebec8') if lock else b[6],r=2,shadow=1)
    d=ImageDraw.Draw(g); d.rectangle([cv[0]+G(6),cv[1]+2,cv[0]+G(8),cv[1]+cv[3]-3],fill=OUTC)   # 書背
    dots=[]
    for k in range(b[3]):
        dx=(bx[0]+G(66)+k*G(20),bx[1]+G(48),G(17),G(17)); pbox(g,*dx,GOLD if k<b[4] else PAPER2,t=2,r=1,shadow=0,bevel=False); dots.append(dx)
    sc=(bx[0]+G(10),bx[1]+bx[3]-G(26),bx[2]-G(20),G(18)); pbox(g,*sc,ST[b[5]][0],t=2,r=2,shadow=1)
    return cv,sc
def booktext(im,bx,b,cv,sc):
    lock=b[5]=='還不能接'
    paste_c(im,fic(b[1],L(34),dark=lock),*boxc(*cv))
    tx=(bx[0]+G(66)+bx[0]+bx[2]-G(6))/2*U
    mm(im,tx,(bx[1]+G(20))*U,b[0],12 if len(b[0])<6 else 11,SUBC if b[0]=='？？？' else INKC)
    mm(im,tx,(bx[1]+G(37))*U,b[1],10,SUBC)
    t=b[5]+(f' {b[4]}/{b[3]}' if b[5] in ('進行中','等條件') else '')
    mm(im,*boxc(*sc),t,10,ST[b[5]][1])
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=base5(); BS=[]
    for i,b in enumerate(BK):
        bx=(G(14)+(i%2)*G(185),top+G(96)+(i//2)*G(122),G(178),G(114)); BS.append((bx,b,book(g,bx,b,popup==b[0])))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text5(im,TAG,XB,TB_,ty)
    for bx,b,(cv,sc) in BS: booktext(im,bx,b,cv,sc)
    mm(im,L(LW/2),(top+G(470))*U,'每個對象一本；第一章通常是一件看似普通的機密案',11,SUBC)
    mm(im,L(LW/2),(top+G(490))*U,'金點＝做完的章；解開的寫清楚，後面只有問號',11,SUBC)
    faces(im,g)
    if popup: im=book_card(im,top)
    return im
def book_card(im,top):
    g2=lay(); py=top+G(60); PB=(G(20),py,G(LW-40),G(460)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    CH=[('✓','第 1 章　礁岩灘的空篷車','篷車在海邊找到，貨不見了',GOLD),('✓','第 2 章　帳本上的暗號','你選了「交給商會」',GOLD),
        ('▶','第 3 章　誰在半夜點燈？','要：跟商會「熟悉」＋眼光 5',BLUEL),('？','第 4 章　？？？','「燈滅之後，船去了哪裡？」',P('#f0e6d0'))]
    RW=[]
    for i,c in enumerate(CH):
        bx=(G(32),py+G(52)+i*G(76),G(LW-64),G(68)); pbox(g2,*bx,WHITE if c[0]!='？' else P('#f8f2e6'),r=3,shadow=1)
        mk=(bx[0]+G(8),bx[1]+G(18),G(32),G(32)); pbox(g2,*mk,c[3],r=2,shadow=1); RW.append((c,bx,mk))
    RB=(G(32),py+G(360),G(LW-64),G(30)); pbox(g2,*RB,P('#fff8c8'),r=2,shadow=1)
    GO=(G(36),py+G(400),G(LW-72),G(46)); pbox(g2,*GO,GOLD,r=3)
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'消失的商隊（商會）',17); mm(im,*boxc(*X2),'×',18)
    for c,bx,mk in RW:
        paste_c(im,uic({'✓':'打勾','▶':'播放','？':'問號'}[c[0]],L(20)),*boxc(*mk))
        tx=(mk[0]+mk[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(24))*U,c[1],13,SUBC if c[0]=='？' else INKC); mm(im,tx,(bx[1]+G(46))*U,c[2],11,SUBC)
    mm(im,*boxc(*RB),'結局：？？？（聽說有別處拿不到的寶物）',11,SUBC)
    mm(im,*boxc(*GO),'去跑業務找商會',15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base5(); RW=[]
    for i,b in enumerate(BK[:4]):
        bx=(G(14),top+G(96)+i*G(108),G(LW-28),G(100)); pbox(g,*bx,WHITE,r=3,shadow=1)
        cv,sc=book(g,(bx[0],bx[1],G(178),bx[3]),b)
        RW.append((b,bx,cv,sc))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text5(im,TAG,XB,TB_,ty)
    for b,bx,cv,sc in RW:
        booktext(im,(bx[0],bx[1],G(178),bx[3]),b,cv,sc)
        lines={'消失的商隊':['✓ 礁岩灘的空篷車','✓ 帳本上的暗號','▶ 誰在半夜點燈？'],'鐵匠的秘密':['✓ 老陳的舊槌子','✓ 熔爐裡的信','✓ 他的女兒'],
               '被遺忘的勇者':['✓ 紀念碑少了一個名字','？「他最後去了哪裡？」'],'？？？':['還沒開始（要跟據點的人更熟）']}[b[0]]
        for k,l in enumerate(lines):
            l=l.replace('✓ ','').replace('▶ ','')
            mm(im,(bx[0]+G(178)+bx[0]+bx[2])/2*U,(bx[1]+G(26)+k*G(24))*U,l,11,INKC if l[0]!='？' else SUBC)
    mm(im,L(LW/2),(top+G(536))*U,'往下滑看其他 2 本',12,SUBC)
    faces(im,g)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('消失的商隊')),frame(page_b())]
TT=[('甲（推薦）：6 本書一頁放完','每本：對象、做完幾章、現在的狀態'),('甲：點一本跳小卡','各章：做完的寫清楚，下一章要什麼'),('乙：全部攤開往下滑','章名都看得到，但要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-2d_案件簿.png'); print(sh.size)
