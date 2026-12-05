# K4-4d 倉庫 → 鐵匠：甲＝上面「打造／強化」切換；打造＝選部位、選哪區、配方格、稀有度機會、敲 3 下；強化＝選一件、卷軸、成功機會；乙＝打造一步一頁
SRCM=open('/home/claude/k4p/mats.py',encoding='utf-8').read()
exec(SRCM[:SRCM.index("# 素材：key")])
SRCE=open('/home/claude/k4p/equip.py',encoding='utf-8').read()
exec(SRCE[SRCE.index("import re as _re"):SRCE.index("SLOTS=")])
PARTS=['武器','副手','衣服','護額','手套','鞋子','戒指']
RCOL=[('白',P('#f5f8fc'),55),('綠',P('#78be60'),30),('藍',P('#5ca0e8'),12),('紫',P('#8c6ec8'),2.7),('金',P('#fac846'),.3)]
RCOL2=[('白',P('#f5f8fc'),25),('綠',P('#78be60'),45),('藍',P('#5ca0e8'),23),('紫',P('#8c6ec8'),6),('金',P('#fac846'),1)]
def seg(g,top,act):
    SB=[]
    for i,t in enumerate(['打造','強化']):
        bx=(G(14)+i*G(185),top+G(96),G(180),G(34)); pbox(g,*bx,P('#badaf6') if t==act else CREAM2,r=2,shadow=2 if t==act else 1); SB.append((t,bx))
    return SB
def page_make():
    im,g,top,TAG,XB,TB_,ty=base8('鐵匠'); SB=seg(g,top,'打造')
    PT=[]
    for i,p in enumerate(PARTS):
        bx=(G(14)+i*G(52),top+G(140),G(46),G(46)); pbox(g,*bx,GOLDL if p=='武器' else WHITE,r=2,shadow=1); PT.append((p,bx))
    ZB=[]; x=G(14)
    for i,(z,ok) in enumerate([('草原',1),('森林',1),('荒地',0)]):
        bx=(x,top+G(194),G(72),G(28)); pbox(g,*bx,P('#badaf6') if z=='森林' else (WHITE if ok else P('#f0e6d0')),r=2,shadow=1); ZB.append((z,ok,bx)); x+=G(78)
    RB=(G(14),top+G(230),G(LW-28),G(156)); pbox(g,*RB,WHITE,bevel=False)
    SLT=[]
    for i,(lab,mk,n,have,need) in enumerate([('本體','1_0',2,3,2),('零件','1_2',2,2,2),('零件','1_3',2,1,2),('加成','e1',1,1,1)]):
        bx=(RB[0]+G(10)+i*G(88),RB[1]+G(30),G(80),G(84)); ok=have>=need; plus=lab=='加成'
        pbox(g,*bx,P('#fff8c8') if plus else (P('#d8ecc0') if ok else P('#f8d8d8')),r=2,shadow=1); SLT.append((lab,mk,have,need,ok,bx))
    OD=(G(14),top+G(396),G(LW-28),G(60)); pbox(g,*OD,WHITE,bevel=False)
    tot=sum(c[2] for c in RCOL2); x=OD[0]+G(10); w=OD[2]-G(20); BRS=[]
    for n,c,p in RCOL2:
        ww=max(G(12),int(w*p/tot)); pbox(g,x,OD[1]+G(28),ww,G(20),c,t=2,r=0,shadow=0,bevel=False); BRS.append((n,p,x,ww)); x+=ww
    GO=(G(14),top+G(466),G(LW-28),G(56)); pbox(g,*GO,GOLD,r=3)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'鐵匠')
    for t,bx in SB: mm(im,*boxc(*bx),t,14)
    for p,bx in PT: paste_c(im,gear(GK[p],L(30)),*boxc(*bx))
    for z,ok,bx in ZB: mm(im,*boxc(*bx),z+('' if ok else '（缺）'),11,INKC if ok else SUBC)
    ImageDraw.Draw(im).text(((G(14)+3*G(78)+G(6))*U,(top+G(208))*U),'要 10 級',font=FH(L(10)),fill=SUBC,anchor='lm')
    mm(im,(RB[0]+RB[2]/2)*U,(RB[1]+G(15))*U,'森林的武器：要放什麼（綠＝夠、紅＝不夠）',11,SUBC)
    NMS={'1_0':'鐵錠（材料架）','1_2':'哥布林耳環','1_3':'蜘蛛絲','e1':'哥布林首領的金耳環'}
    for lab,mk,have,need,ok,bx in SLT:
        cx=(bx[0]+bx[2]/2)*U; mm(im,cx,(bx[1]+G(12))*U,lab,10,SUBC)
        paste_c(im,(uic('鐵匠',L(26)) if mk=='1_0' else mic(mk,L(26))),cx,(bx[1]+G(34))*U); n=NMS[mk]; mm(im,cx,(bx[1]+G(54))*U,n if len(n)<6 else n[:5]+'…',9)
        mm(im,cx,(bx[1]+G(68))*U,f'{have}／{need}' if lab!='加成' else '可不放',10,P('#3c8c46')[:3] if ok else P('#a02830')[:3])
    mm(im,(RB[0]+RB[2]/2)*U,(RB[1]+G(140))*U,'工錢 48 金（事務所付）・本體要先熔好放在材料架',10,SUBC)
    mm(im,(OD[0]+OD[2]/2)*U,(OD[1]+G(14))*U,'放了加成，做出來的機會',10,SUBC)
    for n,p,x,ww in BRS:
        if ww>G(24): mm(im,(x+ww/2)*U,(OD[1]+G(38))*U,f'{n} {p:g}%',9)
    ImageDraw.Draw(im)
    mm(im,*boxc(*GO)[:1],(GO[1]+G(20))*U,'材料不夠：先預訂',15) if False else None
    c=boxc(*GO); mm(im,c[0],c[1]-L(9),'材料還差 1 個：先預訂',15); mm(im,c[0],c[1]+L(13),'湊齊了通知你，回來看老陳敲 3 下',10,SUBC)
    faces(im,g); return im
def page_up():
    im,g,top,TAG,XB,TB_,ty=base8('鐵匠'); SB=seg(g,top,'強化')
    SL=[]
    for i,(p,r,pl) in enumerate([('武器','綠','+3'),('副手','白','+1'),('衣服','綠','+4'),('護額','白','+1'),('手套','白','+2'),('鞋子','藍','+2'),('戒指','紫','+5')]):
        bx=(G(14)+i*G(52),top+G(140),G(46),G(46)); pbox(g,*bx,GOLDL if p=='武器' else WHITE,r=2,shadow=1)
        d=ImageDraw.Draw(g); d.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=RAR[r],width=2)
        cb=(bx[0]+bx[2]-G(22),bx[1]+bx[3]-G(12),G(28),G(16)); pbox(g,*cb,GOLD,t=2,r=2,shadow=1); SL.append((p,pl,bx,cb))
    IT=(G(14),top+G(198),G(LW-28),G(110)); pbox(g,*IT,WHITE,bevel=False)
    IB=(IT[0]+G(10),IT[1]+G(14),G(80),G(80)); pbox(g,*IB,WHITE,r=3,shadow=1); ImageDraw.Draw(g).rectangle([IB[0]+2,IB[1]+2,IB[0]+IB[2]-3,IB[1]+IB[3]-3],outline=RAR['綠'],width=3)
    SC=[]
    for i,(t,p,price,have) in enumerate([('+2%',100,40,2),('+6%',60,120,1),('+12%',30,600,0)]):
        bx=(G(14)+i*G(123),top+G(318),G(117),G(92)); pbox(g,*bx,P('#badaf6') if i==1 else (WHITE if have else P('#f0e6d0')),r=2,shadow=2 if i==1 else 1); SC.append((t,p,price,have,bx))
    GO=(G(14),top+G(466),G(LW-28),G(56)); pbox(g,*GO,GOLD,r=3)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'鐵匠')
    for t,bx in SB: mm(im,*boxc(*bx),t,14)
    for p,pl,bx,cb in SL: paste_c(im,gear(GK[p],L(28)),*boxc(*bx)); mm(im,*boxc(*cb),pl,8)
    paste_c(im,gear('onehand',L(60)),*boxc(*IB))
    tx=(IB[0]+IB[2]+IT[0]+IT[2])/2*U
    mm(im,tx,(IT[1]+G(26))*U,'森林的鐵劍　+3 → +4',15); mm(im,tx,(IT[1]+G(52))*U,'攻擊 38 → 40（+6%）',13,P('#3c8c46')[:3]); mm(im,tx,(IT[1]+G(76))*U,'阿雷的・事務所付工錢＝送他',10,SUBC)
    mm(im,L(LW/2),(top+G(312))*U,'',1)
    for t,p,price,have,bx in SC:
        cx=(bx[0]+bx[2]/2)*U; mm(im,cx,(bx[1]+G(18))*U,{100:'一定成功',60:'六成',30:'三成'}[p],10,SUBC); mm(im,cx,(bx[1]+G(40))*U,'卷軸 '+t,15); mm(im,cx,(bx[1]+G(62))*U,f'倉庫有 {have} 張',10,INKC if have else SUBC); mm(im,cx,(bx[1]+G(80))*U,f'買一張 {price} 金' if p>30 else '商店不賣',9,SUBC)
    mm(im,L(LW/2),(top+G(432))*U,'成功失敗都用掉一次機會；綠色裝備能用 6 次',11,SUBC)
    c=boxc(*GO); mm(im,c[0],c[1]-L(9),'用 +6% 卷軸強化（六成）',15); mm(im,c[0],c[1]+L(13),'工錢 30 金・老陳敲 3 下',10,SUBC)
    faces(im,g); return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base8('鐵匠')
    ST=[]
    for i,t in enumerate(['① 做什麼','② 哪一區','③ 加成','④ 敲']):
        bx=(G(14)+i*G(92),top+G(96),G(86),G(32)); pbox(g,*bx,P('#badaf6') if i==0 else P('#f0e6d0'),r=2,shadow=1); ST.append((t,bx))
    PT=[]
    for i,p in enumerate(PARTS):
        bx=(G(14)+(i%2)*G(185),top+G(140)+(i//2)*G(86),G(178),G(78)); pbox(g,*bx,WHITE,r=3,shadow=1); PT.append((p,bx))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'鐵匠')
    for t,bx in ST: mm(im,*boxc(*bx),t,12)
    for p,bx in PT: paste_c(im,gear(GK[p],L(40)),(bx[0]+G(40))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+G(110))*U,(bx[1]+bx[3]/2)*U,p,15)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_make()),frame(page_up()),frame(page_b())]
TT=[('甲（推薦）：打造——一頁選完','部位、哪一區、配方夠不夠、做出來的機會'),('甲：切到「強化」','選一件、看強化後多多少、選卷軸'),('乙：打造一步一頁','比較不會亂，但要點四次')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4d_鐵匠.png'); print(sh.size)
