# K4-4a 倉庫 → 素材：甲＝格子進度＋分類小鈕＋圖示格（數量在右下），點一格跳小卡設定；乙＝照地區分組的清單
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[:SRCV.index("# 帶在身上的：")])
import json,base64,io
MI=json.load(open('/tmp/matimg.json'))
def mic(k,size): im=Image.open(io.BytesIO(base64.b64decode(MI[k].split(',')[1]))).convert('RGBA'); return im.resize((size,size),Image.NEAREST)
C4=P('#3c8c46'); tabs4=['素材','藥水','寶箱','鐵匠','加工','商店']; tw4=[50,50,50,50,50,50]
def base8(act='素材'):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C4); pbox(g,*XB,CREAM2)
    x=G(14); ty=top+G(56); TB_=[]
    for t,w in zip(tabs4,tw4): pbox(g,x,ty,G(w),G(30),C4 if t==act else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    return im,g,top,TAG,XB,TB_,ty
def text8(im,TAG,XB,TB_,ty,act='素材'):
    mm(im,*boxc(*TAG),'倉庫',17,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,12,'white' if t==act else INKC,stroke=L(1.2) if t==act else 0)
# 素材：key、數量、可以賣
ITEMS=[('0_0',24,1),('0_1',12,1),('0_2',8,1),('0_3',3,0),('1_0',18,1),('1_1',9,1),('1_2',2,1),('1_3',1,0),('2_2',3,0),('2_3',6,1),('3_2',1,0),
       ('e0',2,0),('e1',1,0),('2_0',5,1),('2_1',4,1),('b0',1,0),('3_0',7,1),('3_1',2,1)]
def page_a(popup=None):
    im,g,top,TAG,XB,TB_,ty=base8()
    CP=(G(14),top+G(96),G(LW-28),G(34)); pbox(g,*CP,WHITE,bevel=False)
    pbox(g,CP[0]+G(90),CP[1]+G(9),G(170),G(16),P('#f0e6d0'),t=2,r=1,shadow=0,bevel=False); pbox(g,CP[0]+G(90),CP[1]+G(9),int(G(170)*18/30),G(16),P('#78be60'),t=2,r=1,shadow=0,bevel=False)
    EX=(CP[0]+CP[2]-G(70),CP[1]+G(4),G(62),G(26)); pbox(g,*EX,CREAM2,r=2,shadow=1)
    FL=[]; x=G(14)
    for i,(t,w) in enumerate([('全部',52),('常見',52),('少見',52),('採集',52),('精英魔王',80)]):
        bx=(x,top+G(140),G(w),G(28)); pbox(g,*bx,P('#badaf6') if i==0 else WHITE,r=2,shadow=1); FL.append((t,bx)); x+=G(w)+G(6)
    GR=(G(14),top+G(178),G(LW-28),G(296)); pbox(g,*GR,WHITE,bevel=False)
    SL=[]
    for i in range(30):
        bx=(GR[0]+G(10)+(i%6)*G(58),GR[1]+G(10)+(i//6)*G(56),G(52),G(50))
        it=ITEMS[i] if i<len(ITEMS) else None; on=it and popup==it[0]
        pbox(g,*bx,GOLDL if on else (CREAM2 if it else P('#f0e6d0')),r=2,shadow=1 if it else 0)
        cb=None
        if it: cb=(bx[0]+bx[2]-G(24),bx[1]+bx[3]-G(12),G(30),G(16)); pbox(g,*cb,WHITE,t=2,r=2,shadow=1)
        SL.append((it,bx,cb))
    NT=(G(14),top+G(484),G(LW-28),G(48)); pbox(g,*NT,P('#fff8c8'),r=2,shadow=1)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty)
    mm(im,(CP[0]+G(46))*U,(CP[1]+CP[3]/2)*U,'倉庫格子',11,SUBC); mm(im,(CP[0]+G(175))*U,(CP[1]+CP[3]/2)*U,'18／30',10)
    mm(im,*boxc(*EX),'擴充 ›',11)
    for t,bx in FL: mm(im,*boxc(*bx),t,11)
    for it,bx,cb in SL:
        if it:
            paste_c(im,mic(it[0],L(30)),(bx[0]+bx[2]/2)*U,(bx[1]+G(22))*U); mm(im,*boxc(*cb),str(it[1]),10)
            if it[2]: paste_c(im,uic('金幣',L(11)),(bx[0]+G(9))*U,(bx[1]+G(9))*U)
    c=boxc(*NT); mm(im,c[0],c[1]-L(10),'金幣小圖＝可以賣（助理會幫你賣）',11); mm(im,c[0],c[1]+L(11),'點一格設定：可以賣、留幾個、能不能拿去交委託',10,SUBC)
    faces(im,g)
    if popup: im=mat_card(im,top)
    return im
def mat_card(im,top):
    g2=lay(); py=top+G(80); PB=(G(20),py,G(LW-40),G(420)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(68),G(68)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    IN=(G(32),py+G(132),G(LW-64),G(100)); pbox(g2,*IN,WHITE,bevel=False)
    ST=(G(32),py+G(242),G(LW-64),G(110)); pbox(g2,*ST,WHITE,bevel=False)
    SW=[]
    for i,(k,on) in enumerate([('可以賣',1),('能拿去交委託',1)]):
        sb=(ST[0]+ST[2]-G(74),ST[1]+G(8)+i*G(34),G(64),G(26)); pbox(g2,*sb,P('#78be60') if on else P('#f0e6d0'),r=2,shadow=1); SW.append((k,on,sb))
    PM=[]
    for i,t in enumerate(['−','3','＋']):
        bx=(ST[0]+ST[2]-G(118)+i*G(38),ST[1]+G(76),G(34),G(26)); pbox(g2,*bx,WHITE if i==1 else CREAM2,r=2,shadow=1); PM.append((t,bx))
    BB=[]
    for i,t in enumerate(['現在賣 21 個','先不要']):
        bx=(G(36)+i*G(164),py+G(362),G(152),G(44)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'史萊姆黏液',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,mic('0_0',L(52)),*boxc(*IB))
    mm(im,(G(116)+G(LW-40))/2*U,(py+G(72))*U,'有 24 個・常見',14); mm(im,(G(116)+G(LW-40))/2*U,(py+G(96))*U,'茂林草原的史萊姆掉的',11,SUBC)
    twocol(im,*IN,[('賣價','一個 4 金'),('能做什麼','草原裝備的零件、強化'),('委託要','公會板「交黏液 10 個」')],ks=12,vs=12)
    for k,on,sb in SW:
        ImageDraw.Draw(im).text(((ST[0]+G(14))*U,(sb[1]+sb[3]/2)*U),k,font=FH(L(12)),fill=INKC,anchor='lm'); mm(im,*boxc(*sb),'開' if on else '關',12,'white' if on else SUBC)
    ImageDraw.Draw(im).text(((ST[0]+G(14))*U,(ST[1]+G(89))*U),'至少留幾個（不賣、不加工）',font=FH(L(12)),fill=INKC,anchor='lm')
    for t,bx in PM: mm(im,*boxc(*bx),t,13)
    for t,bx in BB: mm(im,*boxc(*bx),t,14)
    return im
NM={'0_0':'史萊姆黏液','0_1':'蜂蜜','0_2':'野豬牙','0_3':'稻草','1_0':'蘑菇孢子','1_1':'樹皮','1_2':'哥布林耳環','2_0':'仙人掌刺','2_1':'沙蟲殼','2_3':'禿鷹羽毛'}
def page_b():
    im,g,top,TAG,XB,TB_,ty=base8(); RW=[]; y=top+G(96)
    for area,keys in [('茂林草原',['0_0','0_1','0_2','0_3']),('幽暗森林',['1_0','1_1','1_2']),('乾涸荒地',['2_0','2_1','2_3'])]:
        hb=(G(14),y,G(LW-28),G(26)); pbox(g,*hb,PAPER2,r=2,shadow=1); y+=G(32); rows=[]
        for k in keys:
            bx=(G(14),y,G(LW-28),G(38)); pbox(g,*bx,WHITE,r=2,shadow=1); rows.append((k,bx)); y+=G(42)
        RW.append((area,hb,rows))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty)
    cnt=dict((a,b) for a,b,c in ITEMS)
    import re
    src=open('/home/claude/renee0911/js/loot.js',encoding='utf-8').read()
    for area,hb,rows in RW:
        mm(im,*boxc(*hb),area,12)
        for k,bx in rows:
            paste_c(im,mic(k,L(24)),(bx[0]+G(22))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+bx[3]/2)*U,f'{NM.get(k,k)}　× {cnt.get(k,0)}',12)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a('0_0')),frame(page_b())]
TT=[('甲（推薦）：格子一頁放完','上面格子用了多少、分類小鈕；一格一種，數量在右下'),('甲：點一格跳小卡','有幾個、哪裡掉的、能做什麼；可以賣、留幾個'),('乙：照地區分組的清單','名字看得清楚，但要滑很久')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4a_素材.png'); print(sh.size)
