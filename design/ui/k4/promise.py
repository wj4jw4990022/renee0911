# K4-1f 勇者 → 約定本：甲＝進行中的一張張卡＋過去的蓋章格；點一條跳小卡；乙＝全部照期限排成一條清單往下滑
SRCR=open('/home/claude/k4p/rel.py',encoding='utf-8').read()
exec(SRCR[:SRCR.index("def page_a(")])
NOW=[('陪他去看星星','互動','剩 2 天',GOLD,'第 2 年 冬・聊心事'),('這季不排雪山','危險','剩 1 季',BLUEL,'第 2 年 秋・談判'),
     ('出勤獎金四成','金幣','一直有效',PAPER2,'第 2 年 秋・談判'),('幫他存到買房的錢','心願','進行中',PAPER2,'第 1 年 夏・他許願')]
PAST=[('放三天假',1),('陪他過生日',1),('別排森林 ④',0),('來看他比賽',1),('請他吃大餐',1),('送他新弓',0)]
def stamp(g,cx,cy,ok):
    pbox(g,cx-G(14),cy-G(14),G(28),G(28),WHITE,t=2,r=3,shadow=1,bevel=False)
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=sheet_base('約定本')
    NB=(G(14),top+G(96),G(LW-28),G(262)); pbox(g,*NB,WHITE,bevel=False)
    RW=[]
    for i,p in enumerate(NOW):
        bx=(NB[0]+G(10),NB[1]+G(30)+i*G(57),NB[2]-G(20),G(50)); on=popup==p[0]
        pbox(g,*bx,GOLDL if on else CREAM2,r=3,shadow=1); ib=(bx[0]+G(8),bx[1]+G(7),G(36),G(36)); pbox(g,*ib,WHITE,r=2,shadow=0,bevel=False)
        cb=(bx[0]+bx[2]-G(86),bx[1]+G(14),G(76),G(22)); pbox(g,*cb,p[3],t=2,r=2,shadow=1); RW.append((p,bx,ib,cb))
    PB_=(G(14),top+G(370),G(LW-28),G(150)); pbox(g,*PB_,WHITE,bevel=False)
    PC=[]
    for i,(t,ok) in enumerate(PAST):
        bx=(PB_[0]+G(10)+(i%3)*G(118),PB_[1]+G(30)+(i//3)*G(56),G(110),G(48)); pbox(g,*bx,CREAM2 if ok else P('#f0e6d0'),r=3,shadow=1)
        stamp(g,bx[0]+G(20),bx[1]+bx[3]//2,ok); PC.append((t,ok,bx))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty,'約定本')
    mm(im,(NB[0]+NB[2]/2)*U,(NB[1]+G(15))*U,'還在進行的（快到期的排前面）',12,SUBC)
    for p,bx,ib,cb in RW:
        paste_c(im,uic(p[1],L(26)),*boxc(*ib))
        cx_=(ib[0]+ib[2]+cb[0])/2*U; mm(im,cx_,(bx[1]+G(17))*U,p[0],14); mm(im,cx_,(bx[1]+G(36))*U,p[4],10,SUBC)
        mm(im,*boxc(*cb),p[2],11)
    mm(im,(PB_[0]+PB_[2]/2)*U,(PB_[1]+G(15))*U,'以前的（勾＝做到、叉＝沒做到）　全部 9 條 ›',12,SUBC)
    for t,ok,bx in PC:
        paste_c(im,uic('打勾' if ok else '打叉',L(20)),(bx[0]+G(20))*U,(bx[1]+bx[3]/2)*U)
        mm(im,(bx[0]+G(66))*U,(bx[1]+bx[3]/2)*U,t,11 if len(t)<6 else 10)
    faces(im,g)
    if popup: im=promise_card(im,top,popup)
    return im
def promise_card(im,top,who):
    p=[q for q in NOW if q[0]==who][0]
    g2=lay(); py=top+G(100); PB=(G(20),py,G(LW-40),G(340)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IN=(G(32),py+G(52),G(LW-64),G(150)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['去安排','這次沒辦法…']):
        bx=(G(36)+i*G(164),py+G(276),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'約定：'+p[0],17); mm(im,*boxc(*X2),'×',18)
    twocol(im,*IN,[('什麼時候答應','第 2 年 冬 3 日・聊心事'),('你說的','「好，下次放晴就去」'),('期限','剩 2 天（冬 12 日前）'),('他','前天提了一次')],ks=12,vs=13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(222))*U,'做到了他會記很久；沒做到比一開始拒絕更傷',11,SUBC)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(244))*U,'「這次沒辦法，下次一定」可以延一次（還能用 1 次）',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=sheet_base('約定本')
    rows=[(p[0],p[1],p[2],p[3]) for p in NOW]+[(t,'打勾' if ok else '打叉','做到了' if ok else '沒做到',GRN if ok else RED) for t,ok in PAST[:3]]
    RW=[]
    for i,r in enumerate(rows):
        bx=(G(14),top+G(96)+i*G(60),G(LW-28),G(52)); pbox(g,*bx,CREAM2 if i<4 else P('#f0e6d0'),r=3,shadow=1)
        cb=(bx[0]+bx[2]-G(90),bx[1]+G(15),G(78),G(22)); pbox(g,*cb,r[3],t=2,r=2,shadow=1); RW.append((r,bx,cb))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty,'約定本')
    for r,bx,cb in RW:
        paste_c(im,uic(r[1],L(24)),(bx[0]+G(26))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+G(52)+cb[0])/2*U,(bx[1]+bx[3]/2)*U,r[0],14)
        mm(im,*boxc(*cb),r[2],11,'white' if r[3] in (GRN,RED) else INKC)
    mm(im,L(LW/2),(top+G(96)+len(rows)*G(60)+G(8))*U,'往下滑看更早的',12,SUBC)
    faces(im,g)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('陪他去看星星')),frame(page_b())]
TT=[('甲（推薦）：進行中＋以前的','上面還在進行的，下面以前的蓋章'),('甲：點一條跳小卡','怎麼答應的、期限、去安排、延一次'),('乙：一條清單往下滑','全部照期限排，越久越長')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1f_約定本.png'); print(sh.size)
