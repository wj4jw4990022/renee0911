# K4-4c 倉庫 → 寶箱：甲＝上面鑰匙、下面寶箱架（木、銀、金三層），點一個開箱；乙＝一個一行清單
SRCP=open('/home/claude/k4p/potion.py',encoding='utf-8').read()
exec(SRCP[:SRCP.index("STOCK=")])
CC={'木':('#b07848','#dea070','#784e2c','#c8961e'),'銀':('#bebec8','#f5f8fc','#8b9bb4','#5ca0e8'),'金':('#fac846','#ffec96','#c8961e','#de4646')}
def chest(kind,size,open_=False):
    c,l,dk,lock=CC[kind]
    def f(x,y):
        if not (2<=x<=13): return None
        if open_:
            if 1<=y<=3: return l if y<3 else dk     # 掀起來的蓋子
            if 5<=y<=7 and 4<=x<=11: return '#ffec96' if y<7 else '#fac846'   # 裡面發光
            if 4<=y<=7: return None
        else:
            if 3<=y<=6: return l if y<=4 else c
            if y==7: return dk
        if 8<=y<=13: return dk if y==13 else c
        return None
    im=_icon(f); px=im.load()
    if not open_:
        for (x,y) in [(7,6),(8,6),(7,7),(8,7),(7,8),(8,8)]: px[x,y]=hx(lock)
    for x in (4,11):
        for y in range(8 if open_ else 3,13): px[x,y]=hx(dk)
    return im.resize((size,size),Image.NEAREST)
def key(size):
    def f(x,y):
        dx,dy=x+.5-5,y+.5-6
        if 4<=dx*dx+dy*dy<=9: return '#fac846'
        if 7<=x<=13 and 5<=y<=6: return '#fac846'
        if x in (10,12) and 7<=y<=8: return '#fac846'
    return _icon(f).resize((size,size),Image.NEAREST)
SH=[('金',[('森林',1)]),('銀',[('草原',2),('森林',1)]),('木',[('草原',4),('森林',3)])]
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base8('寶箱')
    KB=(G(14),top+G(96),G(LW-28),G(62)); pbox(g,*KB,P('#fff8c8'),r=3,shadow=1)
    CB=(G(14),top+G(168),G(LW-28),G(300)); pbox(g,*CB,P('#784e2c'),r=2,shadow=2,bevel=False)
    d=ImageDraw.Draw(g); SL=[]
    for r_,(k,lst) in enumerate(SH):
        y=CB[1]+G(36)+r_*G(90); d.rectangle([CB[0]+G(6),y+G(62),CB[0]+CB[2]-G(6),y+G(68)],fill=P('#dea070'))
        x=CB[0]+G(88)
        for z,n in lst:   # 同一區同一種疊一格，右下寫幾個
            bx=(x,y+G(10),G(48),G(48)); SL.append((k,z,bx,n)); x+=G(70)
        SL.append(('label',k,(CB[0]+G(10),y+G(18),G(64),G(30)),False))
    NT=(G(14),top+G(478),G(LW-28),G(54)); pbox(g,*NT,P('#fff8c8'),r=2,shadow=1)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'寶箱')
    paste_c(im,key(L(34)),(KB[0]+G(40))*U,(KB[1]+KB[3]/2)*U); mm(im,(KB[0]+G(130))*U,(KB[1]+G(22))*U,'鑰匙 3 把',15); mm(im,(KB[0]+G(130))*U,(KB[1]+G(44))*U,'斷了不能修',10,SUBC)
    mm(im,(KB[0]+G(270))*U,(KB[1]+G(22))*U,'寶箱 11／20',13); mm(im,(KB[0]+G(270))*U,(KB[1]+G(44))*U,'阿雷身上還背 2 個',10,SUBC)
    mm(im,(CB[0]+CB[2]/2)*U,(CB[1]+G(16))*U,'寶箱架（點一個開）',11,'white',stroke=L(1))
    for k,z,bx,on in SL:
        if k=='label':
            mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(6))*U,z+'箱',14,'white',stroke=L(1.2)); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(26))*U,{'金':'要鑰匙・斷 25%','銀':'要鑰匙・斷 10%','木':'不用鑰匙'}[z],8,'white')
        else:
            paste_c(im,chest(k,L(40)),*boxc(*bx)); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+bx[3]+G(2))*U,z,9,'white')
            if on>1: mm(im,(bx[0]+bx[2]+G(2))*U,(bx[1]+bx[3]-G(6))*U,f'×{on}',12,'white',stroke=L(1.2))
    c=boxc(*NT); mm(im,c[0],c[1]-L(10),'木：金幣、素材包、卷軸｜銀：卷軸、精英素材、方塊',10); mm(im,c[0],c[1]+L(11),'金：那一區的寶物＋方塊或好卷軸',10)
    faces(im,g)
    if popup: im=open_card(im,top)
    return im
def open_card(im,top):
    g2=lay(); py=top+G(100); PB=(G(20),py,G(LW-40),G(350)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    RB=(G(32),py+G(170),G(LW-64),G(100)); pbox(g2,*RB,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['再開一個','好']):
        bx=(G(36)+i*G(164),py+G(286),G(152),G(46)); pbox(g2,*bx,CREAM2 if i==0 else GOLD,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'森林的金箱',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,chest('金',L(84),open_=True),(PB[0]+PB[2]/2)*U,(py+G(100))*U)
    for k in range(6):
        import math
        a=k*math.pi/3; paste_c(im,Image.new('RGBA',(L(6),L(6)),hx('#ffec96')),(PB[0]+PB[2]/2+math.cos(a)*G(60))*U,(py+G(96)+math.sin(a)*G(40))*U)
    paste_c(im,tic('clover',L(40)),(RB[0]+G(40))*U,(RB[1]+RB[3]/2)*U)
    mm(im,(RB[0]+G(80)+RB[0]+RB[2])/2*U,(RB[1]+G(30))*U,'四葉幸運草 → 寶物庫',14); mm(im,(RB[0]+G(80)+RB[0]+RB[2])/2*U,(RB[1]+G(54))*U,'重複了！升到 3 級',12,P('#3c8c46')[:3]); mm(im,(RB[0]+G(80)+RB[0]+RB[2])/2*U,(RB[1]+G(78))*U,'另外：方塊 1 個・鑰匙沒斷',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
exec(SRCV[SRCV.index("def tic("):SRCV.index("def page_a(")]) if False else None
def page_b():
    im,g,top,TAG,XB,TB_,ty=base8('寶箱'); RW=[]
    rows=[(k,z) for k,lst in SH for z,n in lst for _ in range(n)][:8]
    for i,(k,z) in enumerate(rows):
        bx=(G(14),top+G(96)+i*G(52),G(LW-28),G(46)); pbox(g,*bx,WHITE,r=2,shadow=1); ob=(bx[0]+bx[2]-G(70),bx[1]+G(8),G(60),G(30)); pbox(g,*ob,GOLD,r=2,shadow=1); RW.append((k,z,bx,ob))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'寶箱')
    for k,z,bx,ob in RW:
        paste_c(im,chest(k,L(30)),(bx[0]+G(26))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+G(52)+ob[0])/2*U,(bx[1]+bx[3]/2)*U,f'{z}的{k}箱',13); mm(im,*boxc(*ob),'開',13)
    mm(im,L(LW/2),(top+G(520))*U,'往下滑看其他 3 個',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[SRCV.index("def tic("):SRCV.index("def page_a(")])
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：寶箱架','上面鑰匙和格子；金銀木三層，下面寫是哪區的'),('甲：點一個開箱','箱子打開發光，跳出開到什麼'),('乙：一個一行清單','每個旁邊一顆「開」，但要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4c_寶箱.png'); print(sh.size)
