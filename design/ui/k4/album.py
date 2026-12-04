# K4-1e 勇者 → 相簿：甲＝一頁 6 張、左右翻頁；點一張放大跳小卡；乙＝照年分段往下滑
SRCR=open('/home/claude/k4p/rel.py',encoding='utf-8').read()
exec(SRCR[:SRCR.index("def page_a(")])
def dec(v,pal=None):
    pal=pal or v['pal']; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(pal[ord(ch)-35])
    return im
T=lambda n: Image.open(TILE+n+'.png').convert('RGBA')
def outdoor(seed,grass='#78be60',sky=None,rain=False):
    import random; r=random.Random(seed); im=Image.new('RGBA',(100,54),hx(sky or '#badaf6'))
    d=ImageDraw.Draw(im); d.rectangle([0,30,100,54],fill=hx(grass))
    for k in range(30): x=r.randint(0,98); y=r.randint(32,52); d.rectangle([x,y,x+1,y],fill=hx('#3c8c46'))
    tr=dec(A['wild']['tree'])
    for x in (2,70,86): im.alpha_composite(tr,(x,30-tr.height+4))
    if rain:
        im.alpha_composite(Image.new('RGBA',im.size,(40,50,80,70)))
        for k in range(60): x=r.randint(0,99); y=r.randint(0,50); d.line([x,y,x-1,y+3],fill=hx('#badaf6'))
    return im
def scene(kind):
    if kind=='簽約': bg=dec(A['room']['bg_office'])
    elif kind=='生日': bg=dec(A['room']['bg_tavern'])
    elif kind=='雨': bg=outdoor(2,'#3c8c46','#8b9bb4',rain=True)
    elif kind=='大會': bg=outdoor(5,'#dea070','#ffec96')
    else: bg=outdoor(1 if kind=='精英' else 7)
    im=bg.copy(); hero=T('08_02'); ag=T('08_03'); y=bg.height-22
    if kind=='精英':
        m=dec(A['mon']['z1a']).resize((24,24),Image.NEAREST); im.alpha_composite(m,(64,y-8)); im.alpha_composite(hero,(38,y)); im.alpha_composite(ag,(16,y))
    elif kind=='馬':
        h=dec(A['ride']['horse_stand']); im.alpha_composite(h,(44,y-4)); im.alpha_composite(hero,(28,y)); im.alpha_composite(ag,(72,y))
    elif kind=='生日':
        im.alpha_composite(hero,(36,y)); im.alpha_composite(ag,(56,y)); mg=dec(A['room']['mug']); im.alpha_composite(mg,(46,y-6))
    elif kind=='大會':
        im.alpha_composite(hero,(42,y-4)); im.alpha_composite(ag,(20,y)); im.alpha_composite(T('07_02'),(66,y))
        d=ImageDraw.Draw(im); d.rectangle([46,y-12,53,y-6],fill=hx('#fac846')); d.rectangle([48,y-6,51,y-5],fill=hx('#c8961e'))
    else:
        im.alpha_composite(hero,(36,y)); im.alpha_composite(ag,(56,y))
    return im
PH=[('簽約','簽約那天','第 1 年 春'),('精英','第一次打倒精英怪','第 1 年 夏'),('馬','栗子來的那天','第 1 年 秋'),
    ('雨','他回憶的那場雨','第 1 年 秋'),('大會','武鬥大會四強','第 2 年 秋'),('生日','你陪他過生日','第 2 年 冬')]
def photo_paste(im,kind,box):
    sc=scene(kind); w=int(box[2]*U); h=int(box[3]*U); sc=sc.resize((w,int(w*sc.height/sc.width)),Image.NEAREST)
    cy=(sc.height-h)//2; sc=sc.crop((0,max(0,cy),w,max(0,cy)+h)); im.alpha_composite(sc,(int(box[0]*U),int(box[1]*U)))

def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=sheet_base('相簿')
    BK=(G(14),top+G(96),G(LW-28),G(396)); pbox(g,*BK,P('#f0e6d0'),bevel=False)
    PS=[]
    for i in range(6):
        bx=(BK[0]+G(12)+(i%2)*G(176),BK[1]+G(12)+(i//2)*G(126),G(166),G(118)); on=popup and PH[i][1]==popup
        pbox(g,*bx,GOLDL if on else WHITE,r=2,shadow=2); ph=(bx[0]+G(8),bx[1]+G(8),bx[2]-G(16),G(70)); pbox(g,*ph,OUTC,t=2,r=0,shadow=0,bevel=False); PS.append((bx,ph))
    NV=[]
    for i,t in enumerate(['‹','›']):
        bx=(G(14)+i*G(321),top+G(502),G(44),G(40)); pbox(g,*bx,CREAM2,r=3); NV.append((t,bx))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty,'相簿')
    for (bx,ph),(k,t,d_) in zip(PS,PH):
        photo_paste(im,k,(ph[0]+2,ph[1]+2,ph[2]-4,ph[3]-4))
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(90))*U,t,12); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(106))*U,d_,10,SUBC)
    for t,bx in NV: mm(im,*boxc(*bx),t,20)
    mm(im,L(LW/2),(top+G(514))*U,'第 1 頁 / 共 3 頁',13); mm(im,L(LW/2),(top+G(534))*U,'共 16 張・最新的在最後一頁',10,SUBC)
    faces(im,g)
    if popup: im=photo_card(im,top,popup)
    return im

def photo_card(im,top,who):
    k,t,d_=[p for p in PH if p[1]==who][0]
    g2=lay(); py=top+G(70); PB=(G(20),py,G(LW-40),G(420)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    FR=(G(36),py+G(52),G(LW-72),G(170)); pbox(g2,*FR,WHITE,r=2,shadow=2); ph=(FR[0]+G(8),FR[1]+G(8),FR[2]-G(16),FR[3]-G(16)); pbox(g2,*ph,OUTC,t=2,r=0,shadow=0,bevel=False)
    IN=(G(32),py+G(234),G(LW-64),G(110)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t2 in enumerate(['跟他聊這件事','下一張 ›']):
        bx=(G(36)+i*G(164),py+G(356),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t2,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,t,17); mm(im,*boxc(*X2),'×',18)
    photo_paste(im,k,(ph[0]+2,ph[1]+2,ph[2]-4,ph[3]-4))
    twocol(im,*IN,[('什麼時候','第 1 年 夏 7 月 18 日'),('在哪','森林 ②'),('他那時說','「我們做到了耶！」'),('後來','他提起過 2 次')],ks=12,vs=13)
    for t2,bx in BB: mm(im,*boxc(*bx),t2,14)
    return im

def page_b():
    im,g,top,TAG,XB,TB_,ty=sheet_base('相簿')
    YS=[]; y=top+G(96)
    for yr,items in [('第 1 年',PH[:4]),('第 2 年',PH[4:])]:
        hb=(G(14),y,G(LW-28),G(28)); pbox(g,*hb,PAPER2,r=2,shadow=1); y+=G(36); row=[]
        for i,p in enumerate(items[:3]):
            bx=(G(14)+i*G(122),y,G(116),G(100)); pbox(g,*bx,WHITE,r=2,shadow=2); ph=(bx[0]+G(6),bx[1]+G(6),bx[2]-G(12),G(62)); pbox(g,*ph,OUTC,t=2,r=0,shadow=0,bevel=False); row.append((bx,ph,p))
        YS.append((yr,hb,row,len(items))); y+=G(112)
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')]); sheet_text(im,TAG,XB,TB_,ty,'相簿')
    for yr,hb,row,n in YS:
        mm(im,*boxc(*hb),yr+(f'（{n} 張，往右滑看更多）' if n>3 else f'（{n} 張）'),12)
        for bx,ph,(k,t,d_) in row:
            photo_paste(im,k,(ph[0]+2,ph[1]+2,ph[2]-4,ph[3]-4)); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(84))*U,t,10 if len(t)>6 else 11)
    mm(im,L(LW/2),(y+G(10))*U,'往下滑看更早／更晚的年',12,SUBC)
    faces(im,g)
    return im

def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('第一次打倒精英怪')),frame(page_b())]
TT=[('甲（推薦）：一頁 6 張、左右翻','像翻真的相簿；照片裡有他也有你'),('甲：點一張放大','什麼時候、在哪、他那時說的話'),('乙：照年分段、往下滑','一年一排；年份一多就要滑很久')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1e_相簿.png'); print(sh.size)
