# 經-4 經紀人能力的畫面：①經紀人資料（點資訊列左邊你的小頭像）②談條件小卡（每項爭取寫成功機會）
SRCB=open('/home/claude/k4p/biz.py',encoding='utf-8').read()
exec(SRCB[:SRCB.index("def page_a(")])
CA=P('#8c6ec8')   # 經紀人自己的顏色（紫）
FAM={'生疏':P('#f0e6d0'),'熟面孔':BLUEL,'熟悉':GRN,'老交情':GOLD}   # 12/4 16:36 開發者改四段名字
AB=[('口才',6,4,'上課 ›',''),('人脈',4,7,'上課 ›',''),('眼光',7,2,'','只能實際做')]
FM=[('公會','guild','熟悉'),('村民','house','老交情'),('商會','shop','熟面孔'),('據點的人','outpost_base','生疏')]
def sheet_agent():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(84),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,CA); pbox(g,*XB,CREAM2)
    return im,g,top,TAG,XB
def page_info():
    im,g,top,TAG,XB=sheet_agent()
    HC=(G(14),top+G(58),G(LW-28),G(84)); pbox(g,*HC,WHITE,bevel=False)
    FB=(HC[0]+G(10),HC[1]+G(10),G(64),G(64)); pbox(g,*FB,P('#e6d8f6'),r=2,shadow=1,bevel=False)
    AC=(G(14),top+G(152),G(LW-28),G(168)); pbox(g,*AC,WHITE,bevel=False)
    RW=[]
    for i,(n,lv,xp,btn,note) in enumerate(AB):
        y=AC[1]+G(30)+i*G(44)
        lb=(AC[0]+G(10),y,G(78),G(34)); pbox(g,*lb,P('#e6d8f6'),r=2,shadow=1)
        for k in range(10): pbox(g,AC[0]+G(96)+k*G(17),y+G(8),G(15),G(18),CA if k<xp else PAPER2,t=2,r=1,shadow=0,bevel=False)
        bb=(AC[0]+AC[2]-G(76),y+G(2),G(66),G(30))
        if btn: pbox(g,*bb,CREAM2,r=3,shadow=1)
        RW.append((n,lv,xp,btn,note,lb,bb,y))
    FC=(G(14),top+G(330),G(LW-28),G(146)); pbox(g,*FC,WHITE,bevel=False)
    FT=[]
    for i,(n,b,f) in enumerate(FM):
        bx=(FC[0]+G(8)+i*G(89),FC[1]+G(30),G(82),G(104)); pbox(g,*bx,CREAM2,r=3,shadow=1)
        cb=(bx[0]+G(8),bx[1]+bx[3]-G(26),bx[2]-G(16),G(18)); pbox(g,*cb,FAM[f],t=2,r=2,shadow=1); FT.append((n,b,f,bx,cb))
    BT=[]
    for i,(a_,b_) in enumerate([('拿手的爭取','報酬最順 ›'),('全部 6 個對象','含還沒開的 ›')]):
        bx=(G(14)+i*G(185),top+G(486),G(180),G(52)); pbox(g,*bx,CREAM2,r=3); BT.append((a_,b_,bx))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*TAG),'經紀人',16,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    paste_c(im,AG.resize((L(52),L(52)),Image.NEAREST),*boxc(*FB))
    cx=(FB[0]+FB[2]+HC[0]+HC[2])/2*U
    mm(im,cx,(HC[1]+G(22))*U,'莉絲',18); mm(im,cx,(HC[1]+G(46))*U,'精靈・以前當過商人',12,SUBC); mm(im,cx,(HC[1]+G(66))*U,'帶過 1 位勇者・現在第 2 年',11,SUBC)
    mm(im,(AC[0]+AC[2]/2)*U,(AC[1]+G(15))*U,'你的能力（做了就長；上課只到 6 級）',12,SUBC)
    for n,lv,xp,btn,note,lb,bb,y in RW:
        mm(im,*boxc(*lb),f'{n} {lv}',14)
        if btn: mm(im,*boxc(*bb),btn,12)
        else: mm(im,*boxc(*bb),note,10,SUBC)
    mm(im,(FC[0]+FC[2]/2)*U,(FC[1]+G(15))*U,'跟誰打交道越多次，就跟他越熟',12,SUBC)
    for n,b,f,bx,cb in FT:
        cx=(bx[0]+bx[2]/2)*U; paste_c(im,fic(n,L(36)),cx,(bx[1]+G(30))*U); mm(im,cx,(bx[1]+G(62))*U,n,11 if len(n)<4 else 10); mm(im,*boxc(*cb),f,10,'white' if f=='熟悉' else INKC)
    for a_,b_,bx in BT:
        c=boxc(*bx); mm(im,c[0],c[1]-L(9),a_,14); mm(im,c[0],c[1]+L(13),b_,11,SUBC)
    faces(im,g)
    return im
def page_lesson():
    im=page_info()
    g2=lay(); top=G(166); py=top+G(150); PB=(G(20),py,G(LW-40),G(270)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IN=(G(32),py+G(52),G(LW-64),G(130)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['去上課','先不要']):
        bx=(G(36)+i*G(164),py+G(206),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'口才：公會的講習',17); mm(im,*boxc(*X2),'×',18)
    twocol(im,*IN,[('得到','口才經驗 +40%（一條的四成）'),('花費','800 金（事務所付）'),('要多久','1 天，這天你不在事務所'),('上限','只算到 6 級，之後要實際去談')],ks=12,vs=13)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def page_nego():
    im,g,top,TAG,XB,TB_,ty=base4(); OT=objtiles(g,top)
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text4(im,TAG,XB,TB_,ty); objtext(im,OT); faces(im,g)
    g2=lay(); py=top+G(40); PB=(G(20),py,G(LW-40),G(480)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(76),G(76)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    IN=(G(32),py+G(140),G(LW-64),G(96)); pbox(g2,*IN,WHITE,bevel=False)
    EY=(G(32),py+G(244),G(LW-64),G(40)); pbox(g2,*EY,P('#e6d8f6'),r=2,shadow=1)
    NB=[]
    for i,(t,pc) in enumerate([('報酬','62%'),('安全','55%'),('名聲','50%'),('期限','68%')]):
        bx=(G(36)+i*G(82),py+G(318),G(76),G(52)); pbox(g2,*bx,P('#badaf6') if t=='報酬' else CREAM2,r=3,shadow=1); NB.append((t,pc,bx))
    BB=[]
    for i,t in enumerate(['就這樣接','試著談']):
        bx=(G(36)+i*G(164),py+G(418),G(152),G(46)); pbox(g2,*bx,CREAM2 if i==0 else GOLD,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'帶回來的案子（剩 2 天決定）',16); mm(im,*boxc(*X2),'×',18)
    paste_c(im,spr('wagon',L(56)),*boxc(*IB))
    mm(im,(G(124)+G(LW-40))/2*U,(py+G(80))*U,'護送商會篷車',16); mm(im,(G(124)+G(LW-40))/2*U,(py+G(104))*U,'茂林草原 → 幽暗森林 ①',11,SUBC)
    twocol(im,*IN,[('難度','普通（戰力 128／建議 140）'),('報酬','600 金（事務所七成、阿雷三成）'),('阿雷適不適合','適合：阿雷喜歡護送，不怕森林')],ks=12,vs=13)
    mm(im,*boxc(*EY),'眼光看出：客戶很在乎準時，晚到會扣錢',12)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(302))*U,'選一項爭取（下面是談成的機會）',12,SUBC)
    for t,pc,bx in NB: c=boxc(*bx); mm(im,c[0],c[1]-L(9),t,13); mm(im,c[0],c[1]+L(12),pc,13,P('#604896')[:3])
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(386))*U,'口才 6 級　＋跟商會熟面孔　＋報酬是你拿手的',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_info()),frame(page_lesson()),frame(page_nego())]
TT=[('經紀人資料（點左上你的小頭像）','三種能力＝經驗條；下面跟誰比較熟'),('點「上課」跳小卡','給一筆經驗、花錢、那天你不在'),('談條件小卡','每項爭取寫談成的機會、為什麼')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_經紀人能力.png'); print(sh.size)
