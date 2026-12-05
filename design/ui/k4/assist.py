# K4-3b 事務所 → 助理：甲＝上面助理（最多 3 位）、中間怎麼做（預設＋安全底線＋藥水＋提醒）、下面安全點採集工，一頁放完；點一位跳小卡
SRCO=open('/home/claude/k4p/office.py',encoding='utf-8').read()
exec(SRCO[:SRCO.index("# 名稱、等級")])
def base7(act='助理'):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(84),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C3); pbox(g,*XB,CREAM2)
    x=G(14); ty=top+G(56); TB_=[]
    for t,w in zip(tabs3,tw3): pbox(g,x,ty,G(w),G(30),C3 if t==act else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    return im,g,top,TAG,XB,TB_,ty
def text7(im,TAG,XB,TB_,ty,act='助理'):
    mm(im,*boxc(*TAG),'事務所',16,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,12,'white' if t==act else INKC,stroke=L(1.2) if t==act else 0)
AS=[('小豆','07_01','手腳快','勤快','搬礦去鐵匠'),('阿福','07_04','會殺價','愛聊天','在商店補藥水')]
SP=[('茂林草原入口','2/3 人','今天 12 草藥・4 礦'),('幽暗森林入口','1/3 人','今天 6 草藥・2 礦')]
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=base7()
    PS=[]
    for i in range(3):
        bx=(G(14)+i*G(123),top+G(96),G(117),G(132)); on=popup and i==0
        if i<2:
            pbox(g,*bx,GOLDL if on else WHITE,r=3,shadow=1)
            fb=(bx[0]+bx[2]//2-G(22),bx[1]+G(8),G(44),G(44)); pbox(g,*fb,P('#d8ecc0'),r=2,shadow=0,bevel=False)
            cb=(bx[0]+G(14),bx[1]+G(76),bx[2]-G(28),G(18)); pbox(g,*cb,BLUEL,t=2,r=2,shadow=1)
            PS.append(('p',AS[i],bx,fb,cb))
        else:
            pbox(g,*bx,P('#f0e6d0'),r=3,shadow=1); PS.append(('e',None,bx,None,None))
    HW=(G(14),top+G(238),G(LW-28),G(176)); pbox(g,*HW,WHITE,bevel=False)
    PR=[]
    for i,t in enumerate(['省錢','平衡','全力支援','自訂']):
        w=[66,66,92,66][i]; x=HW[0]+G(10)+sum(G(v)+G(6) for v in [66,66,92,66][:i])
        bx=(x,HW[1]+G(30),G(w),G(30)); pbox(g,*bx,P('#badaf6') if t=='平衡' else CREAM2,r=2,shadow=2 if t=='平衡' else 1); PR.append((t,bx))
    RW=[]
    for i,(k,v) in enumerate([('安全底線','一個月開銷（約 600 金）'),('藥水','血量至少 3 瓶・體力 0・魔力 0'),('提醒','8 項開著（武鬥大會、生日…）')]):
        bx=(HW[0]+G(10),HW[1]+G(70)+i*G(34),HW[2]-G(20),G(28)); pbox(g,*bx,CREAM2,r=2,shadow=1); RW.append((k,v,bx))
    SPB=(G(14),top+G(424),G(LW-28),G(110)); pbox(g,*SPB,WHITE,bevel=False)
    ST_=[]
    for i,sp in enumerate(SP):
        bx=(SPB[0]+G(10)+i*G(178),SPB[1]+G(30),G(168),G(68)); pbox(g,*bx,P('#d8ecc0'),r=3,shadow=1); ST_.append((sp,bx))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty)
    for kind,a,bx,fb,cb in PS:
        cx=(bx[0]+bx[2]/2)*U
        if kind=='p':
            paste_c(im,tile(a[1],L(36)),*boxc(*fb)); mm(im,cx,(bx[1]+G(64))*U,a[0],13); mm(im,*boxc(*cb),a[2],10)
            mm(im,cx,(bx[1]+G(108))*U,'在做：',9,SUBC); mm(im,cx,(bx[1]+G(122))*U,a[4],10)
        else:
            mm(im,cx,(bx[1]+G(52))*U,'＋',24,SUBC); mm(im,cx,(bx[1]+G(82))*U,'貼徵人',13); mm(im,cx,(bx[1]+G(102))*U,'（宿舍 2 級才有第 3 位）',8,SUBC)
    mm(im,(HW[0]+HW[2]/2)*U,(HW[1]+G(15))*U,'怎麼做（點一行改）',12,SUBC)
    for t,bx in PR: mm(im,*boxc(*bx),t,12)
    for k,v,bx in RW:
        ImageDraw.Draw(im)
        mm(im,(bx[0]+G(40))*U,(bx[1]+bx[3]/2)*U,k,11,SUBC); mm(im,(bx[0]+G(80)+bx[0]+bx[2])/2*U,(bx[1]+bx[3]/2)*U,v+' ›',11)
    mm(im,(SPB[0]+SPB[2]/2)*U,(SPB[1]+G(15))*U,'安全點的採集工（每月 10 金一位）',12,SUBC)
    for (n,p_,today),bx in ST_:
        cx=(bx[0]+bx[2]/2)*U; mm(im,cx,(bx[1]+G(16))*U,n,12); mm(im,cx,(bx[1]+G(36))*U,'採集工 '+p_,11,SUBC); mm(im,cx,(bx[1]+G(54))*U,today,11)
    faces(im,g)
    if popup: im=asst_card(im,top)
    return im
JOBS=['搬貨加工','補藥水','賣素材','交素材委託','記帳月報','送補給','提醒行程','蒐集情報']
def asst_card(im,top):
    g2=lay(); py=top+G(60); PB=(G(20),py,G(LW-40),G(452)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    FB=(G(36),py+G(50),G(64),G(64)); pbox(g2,*FB,P('#d8ecc0'),r=3,shadow=1,bevel=False)
    IN=(G(32),py+G(126),G(LW-64),G(110)); pbox(g2,*IN,WHITE,bevel=False)
    JB=[]
    for i,j in enumerate(JOBS):
        on=i in (0,1,2,3,4,6)
        bx=(G(34)+(i%3)*G(110),py+G(270)+(i//3)*G(36),G(104),G(30)); pbox(g2,*bx,P('#badaf6') if on else P('#f0e6d0'),r=2,shadow=1); JB.append((j,on,bx))
    BB=[]
    for i,t in enumerate(['臨時吩咐','解雇（多付一個月）']):
        bx=(G(36)+i*G(164),py+G(390),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'助理：小豆',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,tile('07_01',L(52)),*boxc(*FB))
    mm(im,(G(112)+G(LW-40))/2*U,(py+G(70))*U,'手腳快・勤快・熟練 2 級',13); mm(im,(G(112)+G(LW-40))/2*U,(py+G(94))*U,'第 2 年・每月 40 金',11,SUBC)
    twocol(im,*IN,[('他最近','做得挺開心的'),('在做','背 11 個鐵礦去鐵匠'),('今年','加工 86 次、補藥水 24 次'),('提醒','滿一年了，可能會想加薪')],ks=12,vs=13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(254))*U,'他負責的（淡藍＝有做；點一下切換）',11,SUBC)
    for j,on,bx in JB: mm(im,*boxc(*bx),j,11,INKC if on else SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,14 if len(t)<6 else 12)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base7(); CS=[]
    for i,a in enumerate(AS):
        bx=(G(14),top+G(96)+i*G(210),G(LW-28),G(200)); pbox(g,*bx,WHITE,r=3,shadow=1)
        fb=(bx[0]+G(10),bx[1]+G(10),G(56),G(56)); pbox(g,*fb,P('#d8ecc0'),r=2,shadow=0,bevel=False)
        JB=[]
        for k,j in enumerate(JOBS):
            jb=(bx[0]+G(10)+(k%4)*G(88),bx[1]+G(80)+(k//4)*G(34),G(82),G(28)); on=(k in (0,1,2,3,4,6)) if i==0 else (k in (5,7))
            pbox(g,*jb,P('#badaf6') if on else P('#f0e6d0'),r=2,shadow=1); JB.append((j,on,jb))
        CS.append((a,bx,fb,JB))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty)
    for a,bx,fb,JB in CS:
        paste_c(im,tile(a[1],L(44)),*boxc(*fb)); tx=(fb[0]+fb[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(24))*U,f'{a[0]}・{a[2]}・{a[3]}',14); mm(im,tx,(bx[1]+G(48))*U,'在做：'+a[4],11,SUBC)
        for j,on,jb in JB: mm(im,*boxc(*jb),j,10,INKC if on else SUBC)
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(170))*U,'安全底線、藥水、提醒 › 　 臨時吩咐 ›',11,SUBC)
    mm(im,L(LW/2),(top+G(536))*U,'往下滑：空位、安全點採集工',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('小豆')),frame(page_b())]
TT=[('甲（推薦）：人、規則、採集工一頁','上面助理（最多 3 位）、中間怎麼做、下面安全點'),('甲：點一位跳小卡','專長個性、最近怎樣、在做什麼、負責哪幾項'),('乙：一位一張大卡往下滑','每人的工作攤開，但規則和採集工要滑')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3b_助理.png'); print(sh.size)
