# K4-3e 事務所 → 收支：甲＝上面錢、中間一年 12 個月長條、下面這個月進出、最下面報告本；點月份跳月報（助理寫的）；乙＝一個月一行清單
SRCV=open('/home/claude/k4p/vault.py',encoding='utf-8').read()
exec(SRCV[:SRCV.index("# 帶在身上的：")])
INC=[320,280,410,0,0,0,0,0,0,0,0,0]; OUT=[210,260,260,0,0,0,0,0,0,0,0,0]
LAST=[(380,240),(300,350),(520,260),(450,300),(610,280),(400,420),(700,310),(560,300),(480,520),(650,330),(720,360),(900,410)]   # 去年
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base7('收支')
    MO=(G(14),top+G(96),G(LW-28),G(70)); pbox(g,*MO,P('#fff8c8'),r=3,shadow=1)
    CH=(G(14),top+G(176),G(LW-28),G(150)); pbox(g,*CH,WHITE,bevel=False)
    d=ImageDraw.Draw(g); bw=G(10); base_y=CH[1]+CH[3]-G(28); BX=[]
    for m in range(12):
        x=CH[0]+G(18)+m*G(28); i_,o_=INC[m],OUT[m]
        hi=max(G(3),int(G(84)*i_/450)); ho=max(G(3),int(G(84)*o_/450)); cur=m==2
        if m>2: d.rectangle([x,base_y-G(4),x+bw*2+G(2),base_y-1],fill=P('#f0e6d0')); BX.append((m,x)); continue
        pbox(g,x,base_y-hi,bw,hi,P('#78be60'),t=2,r=0,shadow=0,bevel=False); pbox(g,x+bw+G(2),base_y-ho,bw,ho,P('#f49696'),t=2,r=0,shadow=0,bevel=False)
        if cur: d.rectangle([x-G(4),CH[1]+G(26),x+G(26),base_y+G(2)],outline=GOLD,width=3)
        BX.append((m,x))
    d.rectangle([CH[0]+G(10),base_y,CH[0]+CH[2]-G(10),base_y+1],fill=OUTC)
    IO=(G(14),top+G(336),G(LW-28),G(130)); pbox(g,*IO,WHITE,bevel=False)
    RB=[]
    for i,(a_,b_) in enumerate([('報告本','助理每月記 ›'),('年度總結','第 1 年的 ›')]):
        bx=(G(14)+i*G(185),top+G(476),G(180),G(52)); pbox(g,*bx,CREAM2,r=3); RB.append((a_,b_,bx))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'收支')
    paste_c(im,uic('金幣',L(30)),(MO[0]+G(30))*U,(MO[1]+MO[3]/2)*U)
    mm(im,(MO[0]+G(130))*U,(MO[1]+G(24))*U,'事務所的錢',11,SUBC); mm(im,(MO[0]+G(130))*U,(MO[1]+G(48))*U,'1,240 金',20)
    mm(im,(MO[0]+G(280))*U,(MO[1]+G(24))*U,'這個月',11,SUBC); mm(im,(MO[0]+G(280))*U,(MO[1]+G(48))*U,'+150',18,P('#3c8c46')[:3])
    mm(im,(CH[0]+CH[2]/2)*U,(CH[1]+G(14))*U,'第 2 年（綠＝進來、粉紅＝出去；點一個月看月報）',10,SUBC)
    for m,x in BX: mm(im,(x+bw)*U,(base_y+G(14))*U,str(m+1),9,INKC if m==2 else SUBC)
    mm(im,(IO[0]+IO[2]/2)*U,(IO[1]+G(14))*U,'這個月（春 3 月）',11,SUBC)
    twocol(im,IO[0],IO[1]+G(24),IO[2]//2,G(100),[('委託','+180'),('跑業務','+150'),('賣素材','+80')],ks=11,vs=12)
    twocol(im,IO[0]+IO[2]//2,IO[1]+G(24),IO[2]//2,G(100),[('助理','−60'),('設施','−45'),('藥水車費','−155')],ks=11,vs=12)
    for a_,b_,bx in RB: c=boxc(*bx); mm(im,c[0],c[1]-L(9),a_,14); mm(im,c[0],c[1]+L(13),b_,11,SUBC)
    faces(im,g)
    if popup: im=report_card(im,top)
    return im
def report_card(im,top):
    g2=lay(); py=top+G(70); PB=(G(20),py,G(LW-40),G(440)); pbox(g2,*PB,P('#fffaf0'),r=4)
    d=ImageDraw.Draw(g2)
    for k in range(9): d.rectangle([PB[0]+G(16),py+G(96)+k*G(28),PB[0]+PB[2]-G(16),py+G(96)+k*G(28)],fill=P('#badaf6'))   # 筆記本橫線
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    FB=(G(36),py+G(14),G(44),G(44)); pbox(g2,*FB,P('#d8ecc0'),r=2,shadow=1,bevel=False)
    TIP=(G(32),py+G(350),G(LW-64),G(70)); pbox(g2,*TIP,P('#fff8c8'),r=2,shadow=1)
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    paste_c(im,tile('07_01',L(34)),*boxc(*FB))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(28))*U,'春 3 月的月報',16); mm(im,(PB[0]+PB[2]/2)*U,(py+G(52))*U,'助理小豆記',11,SUBC)
    lines=[('進來','410 金'),('　委託（五五分）','180'),('　跑業務（七三分）','150'),('　賣素材','80'),('出去','260 金'),('　助理薪水','60'),('　設施維護','45'),('　藥水、跑業務車費…','155'),('月底剩','1,240 金')]
    for k,(a_,b_) in enumerate(lines):
        y=(py+G(86)+k*G(28))*U; dr=ImageDraw.Draw(im)
        dr.text(((PB[0]+G(30))*U,y),a_,font=FH(L(12)),fill=INKC if not a_.startswith('　') else SUBC,anchor='lm')
        dr.text(((PB[0]+PB[2]-G(30))*U,y),b_,font=FH(L(12)),fill=INKC,anchor='rm')
    c=boxc(*TIP); mm(im,c[0],c[1]-L(10),'小豆：下個月要補藥水，草藥快沒了',12); mm(im,c[0],c[1]+L(12),'預估下個月花 280 金左右',11,SUBC)
    mm(im,*boxc(*X2),'×',18)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base7('收支'); RW=[]
    for i,m in enumerate([3,2,1]):
        bx=(G(14),top+G(96)+i*G(60),G(LW-28),G(52)); pbox(g,*bx,WHITE,r=3,shadow=1); RW.append((m,bx))
    tabbar(im,g,active='事務所')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'事務所')]); text7(im,TAG,XB,TB_,ty,'收支')
    for m,bx in RW:
        i_,o_=INC[m-1],OUT[m-1]; mm(im,(bx[0]+G(50))*U,(bx[1]+bx[3]/2)*U,f'春 {m} 月',13)
        mm(im,(bx[0]+bx[2]/2+G(30))*U,(bx[1]+bx[3]/2)*U,f'進 {INC[m-1]}　出 {OUT[m-1]}　月報 ›',12)
    mm(im,L(LW/2),(top+G(300))*U,'往下滑看更早的月份',12,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：錢、一年長條、這個月','點一個月看月報；報告本、年度總結'),('甲：月報（助理寫的筆記本）','進來、出去、月底剩多少＋一句建議'),('乙：一個月一行','簡單，但看不出一年的起伏')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-3e_收支.png'); print(sh.size)
