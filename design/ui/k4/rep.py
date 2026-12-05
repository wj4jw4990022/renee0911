# K4-3d 事務所 → 名聲：甲＝等級＋口碑惡名兩把尺＋三家比較＋成就徽章，一頁放完；點等級跳 15 級階梯小卡；乙＝一項一大塊往下滑
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[:SRCV.index("# 帶在身上的：")])
RK=['無名小事務所','街角經紀人','新銳經紀人','地方名經紀','地方龍頭','公會特約事務所','王都經紀公司','王都名門','王室御用經紀','王國首席經紀','傳說經紀人','英雄之家','大陸聯合經紀','萬國名門','不朽名門']
RKN=[0,60,150,300,500,800,1200,1800,2600,3600,5000,7000,10000,14000,20000]
UNL={4:'第 1 位助理、員工宿舍',5:'跑業務商會、招待所、機密案',7:'第 2 位助理',9:'跑業務貴族王室、設施 4 級',11:'第 3 位助理',12:'設施 5 級'}
KB=['良心事務所','風評不錯','有些負評','血汗事務所','人人避之']; EB=['乾淨','有點傳聞','名聲不好','黑心','惡名昭彰']
ACH=[('森林通','金牌',1),('草原通','金牌',1),('傳承到第二代','歷代',1),('蓋滿 7 種設施','事務所',0),('存款 10 萬','金幣',0),('送走第 10 位','歷代',0),
     ('完成一條故事線','說明書',1),('成功抽身','放手',0),('最佳搭檔','信任',0),('武鬥王的經紀人','金牌',0),('打倒魔王','危險',0),('被挖走的回來了','互動',0)]
def scale(g,x,y,w,n,cur,cols):
    sw=(w-(n-1)*G(4))//n; out=[]
    for k in range(n):
        bx=(x+k*(sw+G(4)),y,sw,G(16)); pbox(g,*bx,cols[k] if k==cur else P('#f0e6d0'),t=2,r=1,shadow=1 if k==cur else 0,bevel=False); out.append(bx)
    return out
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base7('名聲')
    LV=(G(14),top+G(96),G(LW-28),G(96)); pbox(g,*LV,GOLDL if popup else P('#fff8c8'),r=3,shadow=1)
    BD=(LV[0]+G(10),LV[1]+G(12),G(64),G(72)); pbox(g,*BD,GOLD,r=3,shadow=1)
    PBR=(LV[0]+G(88),LV[1]+G(50),LV[2]-G(100),G(16)); pbox(g,*PBR,P('#f0e6d0'),t=2,r=1,shadow=0,bevel=False)
    pbox(g,PBR[0],PBR[1],int(PBR[2]*.47),PBR[3],P('#fac846'),t=2,r=1,shadow=0,bevel=False)
    MB=(G(14),top+G(202),G(LW-28),G(112)); pbox(g,*MB,WHITE,bevel=False)
    kc=[GRN,P('#78be60'),GOLD,P('#f49696'),RED]; ec=[GRN,GOLD,P('#dea070'),P('#8c6ec8'),P('#3f2631')]
    K1=scale(g,MB[0]+G(70),MB[1]+G(30),MB[2]-G(84),5,1,kc); K2=scale(g,MB[0]+G(70),MB[1]+G(72),MB[2]-G(84),5,0,ec)
    CP=(G(14),top+G(324),G(LW-28),G(96)); pbox(g,*CP,WHITE,bevel=False)
    BR=[]
    for i,(n,v,c) in enumerate([('莉絲事務所',220,GOLD),('金獅事務所',260,P('#c98a1c')),('銀月經紀社',180,P('#bebec8'))]):
        y=CP[1]+G(26)+i*G(22); w=int((CP[2]-G(150))*v/300)
        pbox(g,CP[0]+G(96),y,w,G(16),c,t=2,r=1,shadow=0,bevel=False); BR.append((n,v,y,w))
    AC=(G(14),top+G(430),G(LW-28),G(106)); pbox(g,*AC,WHITE,bevel=False)
    AS_=[]
    for i,a in enumerate(ACH):
        bx=(AC[0]+G(10)+(i%6)*G(58),AC[1]+G(28)+(i//6)*G(38),G(50),G(32)); pbox(g,*bx,P('#fff8c8') if a[2] else P('#e6dccc'),r=2,shadow=1); AS_.append((a,bx))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'名聲')
    c=boxc(*BD); mm(im,c[0],c[1]-L(12),'第',11); mm(im,c[0],c[1]+L(10),'3 級',17)
    tx=(PBR[0]+PBR[0]+PBR[2])/2*U
    mm(im,tx,(LV[1]+G(24))*U,'新銳經紀人',17); mm(im,*boxc(*PBR),'名聲 220／300',10)
    mm(im,tx,(LV[1]+G(82))*U,'下一級「地方名經紀」：第 1 位助理、員工宿舍 ›',10,SUBC)
    ImageDraw.Draw(im)
    mm(im,(MB[0]+G(36))*U,(MB[1]+G(38))*U,'口碑',13); mm(im,(MB[0]+G(36))*U,(MB[1]+G(80))*U,'惡名',13)
    for bxs,names,cur,sub in [(K1,KB,1,'阿雷和來應徵的人看這個'),(K2,EB,0,'做了多少黑事；不顯示數字')]:
        b=bxs[cur]; mm(im,(b[0]+b[2]/2)*U,(b[1]-G(9))*U,names[cur],11)
    mm(im,(MB[0]+MB[2]/2)*U,(MB[1]+G(100))*U,'口碑看你怎麼對勇者；惡名看你做了多少黑事',10,SUBC)
    mm(im,(CP[0]+CP[2]/2)*U,(CP[1]+G(12))*U,'三家名聲',11,SUBC)
    for n,v,y,w in BR:
        mm(im,(CP[0]+G(50))*U,(y+G(8))*U,n,10); ImageDraw.Draw(im).text(((CP[0]+G(102)+w)*U,(y+G(8))*U),str(v),font=FH(L(10)),fill=INKC,anchor='lm')
    mm(im,(AC[0]+AC[2]/2)*U,(AC[1]+G(14))*U,'事務所的成就 4／30　全部 ›',11,SUBC)
    for a,bx in AS_:
        ic=uic(a[1],L(20))
        if not a[2]: ic=Image.merge('RGBA',[c_.point(lambda p:70) for c_ in ic.split()[:3]]+[ic.split()[3].point(lambda p:int(p*.5))])
        paste_c(im,ic,*boxc(*bx))
    faces(im,g)
    if popup: im=ladder_card(im,top)
    return im
def ladder_card(im,top):
    g2=lay(); py=top+G(40); PB=(G(20),py,G(LW-40),G(500)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    RW=[]
    for i in range(8):
        lv=i+1; bx=(G(32),py+G(50)+i*G(54),G(LW-64),G(48)); cur=lv==3; done=lv<3
        pbox(g2,*bx,GOLDL if cur else (P('#fff8c8') if done else WHITE),r=2,shadow=1)
        nb=(bx[0]+G(6),bx[1]+G(8),G(32),G(32)); pbox(g2,*nb,GOLD if lv<=3 else P('#f0e6d0'),r=2,shadow=0,bevel=False); RW.append((lv,bx,nb))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'事務所等級（共 15 級，往下滑）',16); mm(im,*boxc(*X2),'×',18)
    for lv,bx,nb in RW:
        mm(im,*boxc(*nb),str(lv),13)
        tx=(nb[0]+nb[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(16))*U,f'{RK[lv-1]}（名聲 {RKN[lv-1]}）'+('　← 現在' if lv==3 else ''),12)
        mm(im,tx,(bx[1]+G(34))*U,'開放：'+UNL[lv] if lv in UNL else ('已經有了' if lv<=3 else '—'),10,SUBC)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base7('名聲'); BS=[]
    for i,(t,v,sub) in enumerate([('事務所等級','第 3 級 新銳經紀人','名聲 220／300，下一級開放第 1 位助理'),('口碑','風評不錯','阿雷和來應徵的人看這個'),('惡名','乾淨','做了多少黑事；不顯示數字'),('三家名聲','金獅 260＞你 220＞銀月 180','你衝前面他們也會漲快一點')]):
        bx=(G(14),top+G(96)+i*G(112),G(LW-28),G(104)); pbox(g,*bx,WHITE,r=3,shadow=1); BS.append((t,v,sub,bx))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'名聲')
    for t,v,sub,bx in BS:
        cx=(bx[0]+bx[2]/2)*U; mm(im,cx,(bx[1]+G(22))*U,t,12,SUBC); mm(im,cx,(bx[1]+G(52))*U,v,17); mm(im,cx,(bx[1]+G(82))*U,sub,11,SUBC)
    mm(im,L(LW/2),(top+G(548))*U,'往下滑：成就',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：一頁放完','等級進度、口碑惡名兩把尺、三家比較、成就徽章'),('甲：點等級跳階梯小卡','15 級各叫什麼、要多少名聲、開放什麼'),('乙：一項一大塊往下滑','字大，但比較和成就要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3d_名聲.png'); print(sh.size)
