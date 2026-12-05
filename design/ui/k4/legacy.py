# K4-3f 事務所 → 歷代：甲＝一代一張相框、由上往下用線連起來（最上面是現在這代），下面紀念碑；點一位跳「他的一生」；乙＝紀念碑石牆
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[:SRCV.index("# 帶在身上的：")])
GEN=[('第 2 代','阿雷','HERO','第 5 年起・現在','26 歲・合作第 2 年',['森林通'],'now'),
     ('第 1 代','凱爾','08_00','第 1～4 年','退休當教練・現在 24 歲住村裡',['武鬥王','有家室的人','最好的搭檔'],'retired')]
def face(k,size): return HERO.resize((size,size),Image.NEAREST) if k=='HERO' else tile(k,size)
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base7('歷代'); d=ImageDraw.Draw(g)
    NX=(G(14),top+G(96),G(LW-28),G(48)); pbox(g,*NX,P('#f0e6d0'),r=3,shadow=0,bevel=False)
    d.rectangle([G(LW//2)-2,top+G(144),G(LW//2)+1,top+G(380)],fill=OUTC)   # 連起來的線
    CS=[]
    for i,gn in enumerate(GEN):
        bx=(G(14),top+G(160)+i*G(130),G(LW-28),G(116)); now=gn[6]=='now'; on=popup and i==1
        pbox(g,*bx,GOLDL if on else (P('#fff8c8') if now else WHITE),r=3,shadow=2)
        if now: d.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
        fr=(bx[0]+G(10),bx[1]+G(12),G(76),G(90)); pbox(g,*fr,P('#a0683c'),r=1,shadow=1,bevel=False)
        ph=(fr[0]+G(6),fr[1]+G(6),fr[2]-G(12),fr[3]-G(12)); pbox(g,*ph,P('#badaf6') if now else P('#ffd6aa'),t=2,r=0,shadow=0,bevel=False)
        tg=(bx[0]+G(4),bx[1]-G(8),G(54),G(18)); pbox(g,*tg,GOLD if now else PAPER2,t=2,r=2,shadow=1)
        ch=[]; tot=sum(G(14*len(t)+14) for t in gn[5])+G(5)*(len(gn[5])-1); x=(bx[0]+G(92)+bx[0]+bx[2])//2-tot//2
        for t in gn[5]:
            w=G(14*len(t)+14); cb=(x,bx[1]+G(82),w,G(20)); pbox(g,*cb,P('#e6d8f6'),t=2,r=2,shadow=1); ch.append((t,cb)); x+=w+G(5)
        CS.append((gn,bx,ph,tg,ch))
    MO=(G(14),top+G(430),G(LW-28),G(90)); pbox(g,*MO,P('#bebec8'),r=3,shadow=2)
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'歷代')
    mm(im,*boxc(*NX),'下一代：還沒決定（阿雷退休或離開後再挑）',11,SUBC)
    for gn,bx,ph,tg,ch in CS:
        paste_c(im,face(gn[2],L(50)),*boxc(*ph)); mm(im,*boxc(*tg),gn[0],10)
        tx=(bx[0]+G(92)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(22))*U,gn[1],17); mm(im,tx,(bx[1]+G(46))*U,gn[3],11,SUBC); mm(im,tx,(bx[1]+G(64))*U,gn[4],11)
        for t,cb in ch: mm(im,*boxc(*cb),t,10)
    c=boxc(*MO); mm(im,c[0],c[1]-L(18),'村子後方的紀念碑',13); mm(im,c[0],c[1]+L(4),'刻了 1 個名字・送走 1 位勇者',11,P('#3f2631')[:3]); mm(im,c[0],c[1]+L(24),'去看 ›',12)
    faces(im,g)
    if popup: im=life_card(im,top)
    return im
def life_card(im,top):
    g2=lay(); py=top+G(40); PB=(G(20),py,G(LW-40),G(500)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    FB=(G(36),py+G(50),G(64),G(64)); pbox(g2,*FB,P('#ffd6aa'),r=3,shadow=1,bevel=False)
    d=ImageDraw.Draw(g2); d.rectangle([G(60)-1,py+G(136),G(60)+1,py+G(330)],fill=OUTC)
    TL=[('18 歲','跟你簽約'),('19 歲','武鬥大會拿冠軍'),('20 歲','跟米娜結婚'),('21 歲','打倒骸骨龍'),('22 歲','退休，留下來當教練'),('現在 24 歲','住在村裡，女兒剛出生')]
    for k in range(len(TL)): pbox(g2,G(52),py+G(132)+k*G(36),G(16),G(16),GOLD,t=2,r=2,shadow=0,bevel=False)
    QB=(G(32),py+G(352),G(LW-64),G(56)); pbox(g2,*QB,P('#fff8c8'),r=2,shadow=1)
    BB=[]
    for i,t in enumerate(['請他回來坐坐','看一起的照片']):
        bx=(G(36)+i*G(164),py+G(430),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'凱爾的一生',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,tile('08_00',L(48)),*boxc(*FB))
    mm(im,(G(112)+G(LW-40))/2*U,(py+G(70))*U,'第 1 代・跟你合作 4 年',13); mm(im,(G(112)+G(LW-40))/2*U,(py+G(94))*U,'他這一生過得很幸福',13,P('#3c8c46')[:3])
    for k,(a_,b_) in enumerate(TL):
        y=(py+G(140)+k*G(36))*U; dr=ImageDraw.Draw(im)
        dr.text((G(80)*U,y),a_,font=FH(L(12)),fill=SUBC,anchor='lm'); dr.text((G(170)*U,y),b_,font=FH(L(13)),fill=INKC,anchor='lm')
    c=boxc(*QB); mm(im,c[0],c[1]-L(10),'他最後對你說的話',10,SUBC); mm(im,c[0],c[1]+L(10),'「有你在，我才敢一直往前走。」',13)
    for t,bx in BB: mm(im,*boxc(*bx),t,14)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base7('歷代')
    ST=(G(30),top+G(110),G(LW-60),G(380)); pbox(g,*ST,P('#bebec8'),r=4,shadow=2)
    d=ImageDraw.Draw(g)
    for k in range(6): d.rectangle([ST[0]+G(16),ST[1]+G(100)+k*G(44),ST[0]+ST[2]-G(16),ST[1]+G(100)+k*G(44)+1],fill=P('#8b9bb4'))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'歷代')
    mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+G(40))*U,'莉絲事務所 歷代勇者',16)
    mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+G(122))*U,'第 1 代　凱爾　第 1～4 年　武鬥王',13)
    mm(im,(ST[0]+ST[2]/2)*U,(ST[1]+G(166))*U,'第 2 代　阿雷　第 5 年起',13)
    mm(im,L(LW/2),(top+G(520))*U,'點名字看他的一生',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：一代一張相框','最上面是現在這代，線連到前一代；下面紀念碑'),('甲：點一位看「他的一生」','一路發生的事、他最後說的話、過得好不好'),('乙：像紀念碑一樣的石板','很有感覺，但看不到臉和現在過得怎樣')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3f_歷代.png'); print(sh.size)
