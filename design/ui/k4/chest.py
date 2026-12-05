# K4-4c 倉庫 → 寶箱：甲＝上面鑰匙、下面寶箱架（木、銀、金三層），點一個開箱；乙＝一個一行清單
SRCP=open('/home/claude/k4p/potion.py',encoding='utf-8').read()
exec(SRCP[:SRCP.index("STOCK=")])
KT='/home/claude/dw/design/assets/kenney-tiny-dungeon/tiles/'
# 12/5 16:47 開發者：寶箱圖示用 Kenney 的（07_06 關著、07_07 打開）；銀箱、金箱只換顏色（Kenney 同一套調色盤）
# 12/5 16:50 開發者選甲：木頭顏色＝哪一區（照遊戲各區的配色，換成 Kenney 調色盤裡最近的），鐵條＝木、銀、金
CWOOD=['#eaa56c','#bd6c4a','#763b36']; BAND=['#c0cbdc','#8b9bb4','#5a6988']
ZONEC={'草原':['#63c74d','#3e8948','#265c42'],'森林':['#3e8948','#265c42','#193c3e'],'荒地':['#ead4aa','#e4a672','#b86f50'],
    '礦坑':['#8b9bb4','#5a6988','#3a4466'],'海岸':['#2ce8f5','#0099db','#124e89'],'雪山':['#ffffff','#c0cbdc','#8b9bb4'],'魔王城':['#b55088','#68386c','#3e2731']}
TIERC={'木':['#b86f50','#743f39','#3f2631'],'銀':['#c0cbdc','#8b9bb4','#5a6988'],'金':['#fee761','#feae34','#f77622']}
def chest(kind,size,open_=False,zone='草原'):
    im=Image.open(KT+('07_07' if open_ else '07_05')+'.png').convert('RGBA'); px=im.load()
    m=dict(zip(CWOOD,ZONEC[zone])); m.update(dict(zip(BAND,TIERC[kind])))
    for y in range(im.height):
        for x in range(im.width):
            r,g_,b_,a_=px[x,y]
            if a_:
                h='#%02x%02x%02x'%(r,g_,b_)
                if h in m: px[x,y]=hx(m[h])
    return im.resize((size,size),Image.NEAREST)
def key(size):   # 12/5 17:10 開發者：Kenney 有鑰匙圖示 → 用 Kenney Tiny Town 09_09
    return Image.open('/home/claude/dw/design/assets/kenney-tiny-town/tiles/09_09.png').convert('RGBA').resize((size,size),Image.NEAREST)
SH=[('金',[('森林',1)]),('銀',[('草原',2),('森林',1)]),('木',[('草原',4),('森林',3)])]
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base8('寶箱')
    KB=(G(14),top+G(96),G(LW-28),G(62)); pbox(g,*KB,P('#fff8c8'),r=3,shadow=1)
    CB=(G(14),top+G(168),G(LW-28),G(300)); pbox(g,*CB,WHITE,bevel=False)   # 12/5 17:12 開發者：不要咖啡色底
    d=ImageDraw.Draw(g); SL=[]
    for r_,(k,lst) in enumerate(SH):
        y=CB[1]+G(36)+r_*G(90); pbox(g,CB[0]+G(6),y+G(62),CB[2]-G(12),G(10),P('#dea070'),t=2,r=0,shadow=1,bevel=False)   # 層板（粗外框）
        x=CB[0]+G(88)
        for z,n in lst:   # 同一區同一種疊一格，右下寫幾個
            bx=(x,y+G(10),G(48),G(48)); SL.append((k,z,bx,n)); x+=G(70)
        SL.append(('label',k,(CB[0]+G(10),y+G(18),G(64),G(30)),False))
    NT=(G(14),top+G(478),G(LW-28),G(54)); pbox(g,*NT,P('#fff8c8'),r=2,shadow=1)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'寶箱')
    paste_c(im,key(L(34)),(KB[0]+G(40))*U,(KB[1]+KB[3]/2)*U); mm(im,(KB[0]+G(130))*U,(KB[1]+G(22))*U,'鑰匙 3 把',15); mm(im,(KB[0]+G(130))*U,(KB[1]+G(44))*U,'斷了不能修',10,SUBC)
    mm(im,(KB[0]+G(270))*U,(KB[1]+G(22))*U,'寶箱 11／20',13); mm(im,(KB[0]+G(270))*U,(KB[1]+G(44))*U,'阿雷身上還背 2 個',10,SUBC)
    mm(im,(CB[0]+CB[2]/2)*U,(CB[1]+G(16))*U,'寶箱架（點一個開）',11,SUBC)
    for k,z,bx,on in SL:
        if k=='label':
            mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(6))*U,z+'箱',14); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(26))*U,{'金':'要鑰匙・斷 25%','銀':'要鑰匙・斷 10%','木':'不用鑰匙'}[z],8,SUBC)
        else:
            ci=chest(k,L(44),zone=z); im.alpha_composite(ci,(int((bx[0]+bx[2]/2)*U-ci.width/2),int((bx[1]+G(52))*U-ci.height)+L(2))); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]-G(2))*U,z,10)   # 12/5 17:13 開發者：名字放上面、像放在架子上
            if on>1: mm(im,(bx[0]+bx[2]+G(4))*U,(bx[1]+bx[3]-G(6))*U,f'×{on}',12)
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
    paste_c(im,chest('金',L(84),open_=True,zone='森林'),(PB[0]+PB[2]/2)*U,(py+G(100))*U)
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
        paste_c(im,chest(k,L(30),zone=z),(bx[0]+G(26))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+G(52)+ob[0])/2*U,(bx[1]+bx[3]/2)*U,f'{z}的{k}箱',13); mm(im,*boxc(*ob),'開',13)
    mm(im,L(LW/2),(top+G(520))*U,'往下滑看其他 3 個',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[SRCV.index("def tic("):SRCV.index("def page_a(")])
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：寶箱架','箱子顏色＝哪一區、鐵條＝木銀金；架上放關著的'),('甲：點一個開箱','箱子打開發光，跳出開到什麼'),('乙：一個一行清單','每個旁邊一顆「開」，但要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4c_寶箱.png'); print(sh.size)
