# K4-2b 案子 → 排程：甲＝最上面三種模式＋一年 12 格日曆（遊戲裡一天＝一個月）；點一格跳小卡；乙＝「接下來」一條清單
SRCQ=open('/home/claude/k4p/quest.py',encoding='utf-8').read()
exec(SRCQ[:SRCQ.index("def base2(")])
def base3(act='排程'):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C2); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs2,tw2): pbox(g,x,ty,G(w),G(30),C2 if t==act else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    MB=[]
    for i,t in enumerate(['由我安排','先問我','放手']):
        bx=(G(14)+i*G(123),top+G(96),G(117),G(40)); pbox(g,*bx,P('#badaf6') if i==1 else WHITE,r=3,shadow=2 if i==1 else 1); MB.append((t,bx))
    return im,g,top,TAG,XB,TB_,ty,MB
def text3(im,top,TAG,XB,TB_,ty,MB,act='排程'):
    mm(im,*boxc(*TAG),'案子',17,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t==act else INKC,stroke=L(1.2) if t==act else 0)
    for i,(t,bx) in enumerate(MB): mm(im,*boxc(*bx),t,14,INKC)
    mm(im,L(LW/2),(top+G(150))*U,'先問我：阿雷想接的會先來問你，你點頭才去',11,SUBC)
SEA={'春':P('#78be60'),'夏':P('#5ca0e8'),'秋':P('#c98a1c'),'冬':P('#bebec8')}
# 月、季、圖示、一句、條（任務藍、休假綠、你出門紫）、狀態
MON=[(1,'春',None,'商會案（完成）',None,'過'),(2,'春',None,'休假',GRN,'過'),(3,'春','z0b','討伐野豬',BLUE,'now'),
     (4,'夏','心願','阿雷的生日',BLUE,''),(5,'夏','horse','賽馬大會',BLUE,''),(6,'夏','互動','約定：看星星',P('#8c6ec8'),''),
     (7,'秋','金牌','武鬥大會報名',None,''),(8,'秋','wagon','護送商隊',BLUE,'ask'),(9,'秋','金牌','武鬥大會',None,''),
     (10,'冬','歷代','簽約紀念日',None,''),(11,'冬','金幣','拍賣會',None,''),(12,'冬','鈴鐺','合約到期',None,'')]
def micon(k,size):
    if k=='horse': im=dec(A['ride']['horse_stand']); s=size/max(im.size); return im.resize((int(im.width*s),int(im.height*s)),Image.NEAREST)
    if k in ('wagon',) or k.startswith('z'): return spr(k,size)
    return uic(k,size)
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty,MB=base3()
    CL=[]
    for i,m in enumerate(MON):
        bx=(G(14)+(i%3)*G(123),top+G(166)+(i//3)*G(90),G(117),G(84)); now=m[5]=='now'; past=m[5]=='過'; on=popup==m[0]
        pbox(g,*bx,GOLDL if (now or on) else (P('#f0e6d0') if past else WHITE),r=3,shadow=1)
        dd=ImageDraw.Draw(g); dd.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+5],fill=SEA[m[1]])
        if now: dd.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
        if m[4] is not None: pbox(g,bx[0]+G(8),bx[1]+bx[3]-G(16),bx[2]-G(16),G(9),m[4],t=2,r=1,shadow=0,bevel=False)
        tags=[]
        if now: tb=(bx[0]+bx[2]-G(44),bx[1]-G(8),G(48),G(18)); pbox(g,*tb,GOLD,t=2,r=2,shadow=1); tags.append(('現在',tb))
        if m[5]=='ask': tb=(bx[0]+bx[2]-G(64),bx[1]-G(8),G(68),G(18)); pbox(g,*tb,P('#f49696'),t=2,r=2,shadow=1); tags.append(('等你點頭',tb))
        CL.append((m,bx,tags))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text3(im,top,TAG,XB,TB_,ty,MB)
    for m,bx,tags in CL:
        past=m[5]=='過'
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(18))*U,f'{m[1]} {m[0]} 月',11,SUBC if past else INKC)
        if m[2]: paste_c(im,micon(m[2],L(24)),(bx[0]+bx[2]/2)*U,(bx[1]+G(38))*U)
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+(G(58) if m[2] else G(44)))*U,m[3],11 if len(m[3])<6 else 10,SUBC if past else INKC)
        for t,tb in tags: mm(im,*boxc(*tb),t,10)
    ImageDraw.Draw(im)
    mm(im,L(LW/2),(top+G(536))*U,'藍＝阿雷的工作　綠＝休假　紫＝約定　‹ 第 2 年 ›',11,SUBC)
    faces(im,g)
    if popup: im=month_card(im,top,popup)
    return im
def month_card(im,top,mo):
    g2=lay(); py=top+G(120); PB=(G(20),py,G(LW-40),G(300)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IN=(G(32),py+G(52),G(LW-64),G(150)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['排一件委託','這個月放假']):
        bx=(G(36)+i*G(164),py+G(236),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'夏 6 月',17); mm(im,*boxc(*X2),'×',18)
    twocol(im,*IN,[('阿雷','討伐野豬做完，這個月還空著'),('約定','陪阿雷去看星星（6 月底前）'),('村子','沒有活動'),('你','在事務所')],ks=12,vs=13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(216))*U,'遊戲裡一天＝一個月；空著的月阿雷照個性自己安排',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty,MB=base3()
    rows=[m for m in MON if m[5]!='過'][:6]; RW=[]
    for i,m in enumerate(rows):
        bx=(G(14),top+G(166)+i*G(60),G(LW-28),G(52)); pbox(g,*bx,GOLDL if m[5]=='now' else WHITE,r=3,shadow=1)
        mc=(bx[0]+G(8),bx[1]+G(12),G(66),G(28)); pbox(g,*mc,SEA[m[1]],t=2,r=2,shadow=1); RW.append((m,bx,mc))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text3(im,top,TAG,XB,TB_,ty,MB)
    for m,bx,mc in RW:
        mm(im,*boxc(*mc),f'{m[1]} {m[0]} 月',11,'white',stroke=L(1))
        if m[2]: paste_c(im,micon(m[2],L(26)),(bx[0]+G(98))*U,(bx[1]+bx[3]/2)*U)
        mm(im,(bx[0]+G(120)+bx[0]+bx[2])/2*U,(bx[1]+bx[3]/2)*U,m[3]+('（現在）' if m[5]=='now' else '（等你點頭）' if m[5]=='ask' else ''),13)
    mm(im,L(LW/2),(top+G(536))*U,'往下滑看更後面',12,SUBC)
    faces(im,g)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(6)),frame(page_b())]
TT=[('甲（推薦）：一年 12 格日曆','上面三種模式；一格＝一個月，條＝那段在做什麼'),('甲：點一格跳小卡','那個月他、你、村子、約定；排委託或放假'),('乙：「接下來」一條清單','照順序排，看不出空檔')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-2b_排程.png'); print(sh.size)
