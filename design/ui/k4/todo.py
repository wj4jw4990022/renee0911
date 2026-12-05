# K4-5b 地圖上 → 待辦（點右上鈴鐺）：甲＝鈴鐺下面掉下一張小清單、照急不急分三段，點一條直接跳到那頁；乙＝整頁像手帳
SRCX=open('/home/claude/k4p/mapdex.py',encoding='utf-8').read()
exec(SRCX[:SRCX.index("ZN=[")])
SRCC=open('/home/claude/k4p/chest.py',encoding='utf-8').read()
exec(SRCC[SRCC.index("KT='"):SRCC.index("def key(size):")])
ITEMS=[('要你決定',P('#f49696'),[('wagon','跑業務帶回的案子：護送商會篷車','剩 2 天','案子 › 跑業務'),('z0b','阿雷想接：討伐野豬 12 隻','等你點頭','案子 › 委託')]),
       ('快到期',P('#fff8c8'),[('互動','約定：陪阿雷去看星星','剩 2 天','勇者 › 約定本'),('金牌','武鬥大會報名（助理提醒）','下個月','活動')]),
       ('好消息',P('#d8ecc0'),[('鐵匠','預訂的森林鐵劍材料湊齊了','去打造','倉庫 › 鐵匠'),('chest','寶箱有 3 個可以開','','倉庫 › 寶箱')])]
def ico(k,s):
    if k=='wagon': return spr('wagon',s) if 'spr' in globals() else uic('商隊',s)
    if k.startswith('z'): return mon(k,s)
    if k=='chest': return chest('木',s,zone='草原')
    return uic(k,s)
def drop(g,im_hook=None):
    pass
def page_a():
    im=mapbg(); chrome2(im); g=lay(); hud(im,g)
    PN=(G(20),G(118),G(LW-40),G(510)); pbox(g,*PN,CREAM,r=4,shadow=3)
    d=ImageDraw.Draw(g)
    for k in range(6): d.line([G(LW-86)-k,G(118)-k-1,G(LW-86)+k,G(118)-k-1],fill=OUTC)   # 指向鈴鐺的小尖角
    y=PN[1]+G(44); RW=[]
    for title,col,rows in ITEMS:
        hb=(PN[0]+G(10),y,PN[2]-G(20),G(22)); RW.append(('h',title,hb,None)); y+=G(28)
        for r in rows:
            bx=(PN[0]+G(10),y,PN[2]-G(20),G(56)); pbox(g,*bx,col,r=3,shadow=1); ib=(bx[0]+G(8),bx[1]+G(7),G(42),G(42)); pbox(g,*ib,WHITE,r=2,shadow=0,bevel=False)
            tb=None
            if r[2]: tb=(bx[0]+bx[2]-G(76),bx[1]-G(6),G(80),G(18)); pbox(g,*tb,WHITE,t=2,r=2,shadow=1)
            RW.append(('r',r,bx,(ib,tb))); y+=G(62)
        y+=G(4)
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,(PN[0]+PN[2]/2)*U,(PN[1]+G(22))*U,'待辦（6 件）　點一條直接去那頁',13)
    for kind,r,bx,ex in RW:
        if kind=='h': ImageDraw.Draw(im).text(((bx[0]+G(4))*U,(bx[1]+bx[3]/2)*U),r,font=FH(L(12)),fill=SUBC,anchor='lm'); continue
        ib,tb=ex; paste_c(im,ico(r[0],L(32)),*boxc(*ib)); tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(21))*U,r[1],12 if len(r[1])<14 else 11); mm(im,tx,(bx[1]+G(40))*U,r[3]+' ›',10,SUBC)
        if tb: mm(im,*boxc(*tb),r[2],10)
    faces(im,g); return im
def page_b():
    im,g,top,TAG,XB,ZB=sheet('待辦',P('#de4646'))
    # 蓋掉區域小鈕：待辦頁不用
    pbox(g,G(10),top+G(52),G(LW-20),G(80),CREAM,bevel=False,t=0,r=0,shadow=0) if False else None
    y=top+G(60); RW=[]
    for title,col,rows in ITEMS:
        for r in rows:
            bx=(G(14),y,G(LW-28),G(64)); pbox(g,*bx,col,r=3,shadow=1); RW.append((r,bx)); y+=G(72)
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*TAG),'待辦',15,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for r,bx in RW:
        paste_c(im,ico(r[0],L(30)),(bx[0]+G(30))*U,(bx[1]+bx[3]/2)*U); tx=(bx[0]+G(56)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(24))*U,r[1],12); mm(im,tx,(bx[1]+G(46))*U,(r[2]+'・' if r[2] else '')+r[3]+' ›',10,SUBC)
    faces(im,g); return im
def sheet(tag,col):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    TAG=(G(16),top+G(14),G(84),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,col); pbox(g,*XB,CREAM2)
    return im,g,top,TAG,XB,None
SRCQ=open('/home/claude/k4p/quest.py',encoding='utf-8').read()
exec(SRCQ[SRCQ.index("def spr("):SRCQ.index("C2=")])
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_b())]
TT=[('甲（推薦）：鈴鐺下面掉下一張清單','分三段：要你決定（粉紅）、快到期（黃）、好消息（綠）'),('乙：翻開一整頁','跟手帳同一套，但要多一層才看得到地圖')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5b_待辦.png'); print(sh.size)
