SRCA=open('/home/claude/k4/k4a.py',encoding='utf-8').read()
exec(SRCA[:SRCA.index("def shadowbox")])
exec(open('/home/claude/k4/pxui.py',encoding='utf-8').read())
TB=96
def chrome2(im):
    D=ImageDraw.Draw(im)
    D.rounded_rectangle([L(LW/2-62),L(11),L(LW/2+62),L(48)],radius=L(19),fill=(0,0,0,255))
    D.text((L(42),L(16)),'13:17',font=F(L(16),True),fill=(40,40,40))
def head(g,sprite,x,y,s,bg=GOLDL):
    pbox(g,x,y,s,s,bg,t=2,r=2,shadow=1,bevel=False)
    return (x,y,s)
def paste_sprite(im,sprite,x,y,s):
    sp=sprite.resize((s*U-4*U,s*U-4*U),Image.NEAREST); im.alpha_composite(sp,(x*U+2*U,y*U+2*U))
def hud(im,g):
    # 左上：日期錢牌子
    pbox(g,G(10),G(56),G(196),G(50),CREAM)
    head(g,AG,G(10)+4,G(56)+4,G(50)-10)
    icon(g,'coin',G(62),G(84),k=1)
    # 他在哪
    pbox(g,G(10),G(110),G(188),G(28),CREAM2,r=2)
    d=ImageDraw.Draw(g); x0,y0=G(20),G(110)+G(14)-3; d.rectangle([x0,y0,x0+5,y0+5],fill=OUTC); d.rectangle([x0+1,y0+1,x0+4,y0+4],fill=GRN)
    # 右上：設定、待辦
    for i,(nm,fill) in enumerate([('gear',CREAM),('bell',GOLDL)]):
        x=G(LW-104+i*50); pbox(g,x,G(58),G(44),G(44),fill); icon(g,nm,x+(G(44)-20)//2,G(58)+(G(44)-20)//2)
    # 紅點
    bx=G(LW-30); by=G(50); pbox(g,bx,by,14,14,RED,t=2,r=3,shadow=0,bevel=False)
def hud_text(im):
    txt(im,L(62),L(60),'春 3 月 12 日',15,INKC)
    txt(im,L(80),L(82),'1,240',13,P('#c98a1c')[:3]); txt(im,L(132),L(82),'晴・下午',13,SUBC)
    txt(im,L(32),L(114),'勇者：森林 ①・打蘑菇怪',12,INKC)
    ctxt(im,(G(LW-30)+7)*U,G(50)*U+L(3),'3',11,'white')
# 12/4 13:22 開發者：書籤太鮮豔 → 平常是淡卡其色，圖示用沉一點的顏色，翻開的那條才整塊上色
TABS=[('勇者','he',P('#b0704a'),None),('案子','case',P('#4a6a8a'),None),('事務所','office',P('#c98a1c'),None),('倉庫','store',P('#3c8c46'),None)]
TABOFF=P('#e2d2aa')
def tabbar(im,g,active=None):
    y=G(LH-TB); pbox(g,G(8),y,G(LW-16),G(82),WOOD)
    w=(G(LW-16)-12)//4
    for i,(t,ic,c,cl) in enumerate(TABS):
        x=G(8)+6+i*w; on=(t==active)
        hh=G(66) if on else G(60); yy=y+G(82)-hh-6
        pbox(g,x+1,yy,w-2,hh,c if on else TABOFF,r=3,shadow=1)
        icon(g,ic,x+w//2-10,yy+4,col=(TABOFF if on else c))
def tab_text(im,active=None):
    w=(G(LW-16)-12)//4
    for i,(t,ic,c,cl) in enumerate(TABS):
        on=(t==active); x=(G(8)+6+i*w+w//2)*U
        y=(G(LH-TB)+G(82)-6)*U-L(22)
        ctxt(im,x,y,t,13,'white' if on else INKC,stroke=L(1.5) if on else 0)
def strip(g):
    y=G(LH-TB-52); pbox(g,G(8),y,G(LW-16),G(44),CREAM); head(g,HERO,G(8)+4,y+4,G(44)-10,bg=P('#ffd6aa'))
    d=ImageDraw.Draw(g); x=G(LW-38); d.polygon([(x,y+G(26)),(x+8,y+G(26)),(x+4,y+G(16))],fill=OUTC)
    pbox(g,G(LW-62),y+G(17),8,8,RED,t=2,r=2,shadow=0,bevel=False)
def strip_text(im):
    y=L(LH-TB-52)+L(12); txt(im,L(62),y,'阿雷：',14,P('#c98a1c')[:3]); txt(im,L(62)+ImageDraw.Draw(im).textlength('阿雷：',font=FH(L(14))),y,'老闆，今天蘑菇怪特別多耶！',14,INKC)
def nav(g):
    y=G(LH-TB-52-42)
    pbox(g,G(10),y,G(92),G(34),CREAM,r=3); pbox(g,G(LW-102),y,G(92),G(34),CREAM,r=3)
    d=ImageDraw.Draw(g); c=y+G(17)
    d.polygon([(G(20),c),(G(20)+7,c-6),(G(20)+7,c+6)],fill=OUTC); d.polygon([(G(LW-20),c),(G(LW-20)-7,c-6),(G(LW-20)-7,c+6)],fill=OUTC)
def nav_text(im):
    y=L(LH-TB-52-42)+L(8); txt(im,L(36),y,'回村子',13,INKC); txt(im,L(LW-94),y,'小地圖',13,INKC)
def hint(im,x,y,t):
    D=ImageDraw.Draw(im); tw=D.textlength(t,font=F(L(11)))
    D.rounded_rectangle([L(x),L(y),L(x)+tw+L(14),L(y+22)],radius=L(6),fill=(200,60,60,235)); D.text((L(x+7),L(y+3)),t,font=F(L(11)),fill='white')
def finish(im,g,texts):
    im.alpha_composite(up(g))
    for f in texts: f(im)
    return im
def faces(im,g):
    paste_sprite(im,AG,G(10)+4,G(56)+4,G(50)-10)
def s_normal():
    im=mapbg(); chrome2(im); g=lay(); hud(im,g); nav(g); strip(g); tabbar(im,g)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    hint(im,14,150,'牌子、按鈕都是粗外框、胖胖短短')
    hint(im,14,560,'回村子、小地圖、對話條')
    hint(im,14,588,'書籤：平常淡卡其色，翻開的那條才上色')
    return im
def s_small():
    im=mapbg(); chrome2(im); g=lay(); hud(im,g); strip(g)
    # 頭上泡泡
    hx,hy=OW/2+L(4),OH*0.56-L(22)
    bw,bh=G(196),G(64); bx=int(hx/U-bw/2); by=int(hy/U)-bh-8
    pbox(g,bx,by,bw,bh,WHITE,bevel=False)
    d=ImageDraw.Draw(g); tx=int(hx/U)
    for k in range(7): d.rectangle([tx-6+k,by+bh-2+k,tx+6-k,by+bh-2+k],fill=WHITE); d.point((tx-7+k,by+bh-2+k),fill=OUTC); d.point((tx+7-k,by+bh-2+k),fill=OUTC)
    # 選項
    opts=['小心別受傷','多打幾隻，晚上請你吃烤蘑菇','（不說話）']
    y0=G(LH-TB-52)-8-3*G(46)
    for i,t in enumerate(opts):
        pbox(g,G(24),y0+i*G(46),G(LW-48),G(40),GOLD if i==0 else CREAM)
    d.rectangle([G(40),y0-10,G(LW-40),y0-6],fill=OUTC); d.rectangle([G(40)+1,y0-9,G(LW-40)-1,y0-7],fill=CREAM2); d.rectangle([G(40)+1,y0-9,G(40)+G(170),y0-7],fill=GOLD)
    tabbar(im,g)
    def t2(im):
        txt(im,bx*U+L(14),by*U+L(10),'老闆，今天蘑菇怪',15,INKC); txt(im,bx*U+L(14),by*U+L(33),'特別多耶！',15,INKC)
        for i,t in enumerate(opts): ctxt(im,OW/2,(y0+i*G(46))*U+L(10),t,15,INKC if i<2 else SUBC)
    im=finish(im,g,[hud_text,strip_text,t2,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    hint(im,14,150,'泡泡、選項也是粗外框')
    return im
def s_sheet():
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70)))
    g=lay(); hud(im,g)
    top=G(240); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    pbox(g,G(16),top+G(16),G(70),G(36),P('#b0704a'))               # 「勇者」名牌
    pbox(g,G(LW-56),top+G(14),G(38),G(38),CREAM2)         # ×
    tabs=['檔案','裝備與寶物','人際','相簿','約定本']; tw=[52,96,52,52,64]; x=G(16); ty=top+G(62)
    for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(32),P('#b0704a') if t=='檔案' else PAPER2,r=2,shadow=1); x+=G(w)+4
    cy=top+G(108); pbox(g,G(16),cy,G(LW-32),G(104),WHITE,bevel=False); head(g,HERO,G(28),cy+G(12),G(80),bg=P('#ffd6aa'))
    ry=cy+G(116); pbox(g,G(16),ry,G(LW-32),G(5*40+10),WHITE,bevel=False)
    for k in range(1,5): d.rectangle([G(28),ry+G(5+k*40),G(LW-28),ry+G(5+k*40)],fill=CREAM2)
    tabbar(im,g,active='勇者')
    rows=[('最近','看起來很開心'),('他怎麼看你','他覺得你還算可靠'),('個性','認真（主）・好勝（副）'),('特點','天生好運'),('人生目標','變最強')]
    def t3(im):
        D=ImageDraw.Draw(im)
        ctxt(im,(G(16)+G(35))*U,(top+G(16))*U+L(7),'勇者',17,'white',stroke=L(1.5))
        txt(im,(G(94))*U,(top+G(16))*U+L(10),'阿雷',14,SUBC)
        ctxt(im,(G(LW-56)+G(19))*U,(top+G(14))*U+L(6),'×',20,INKC)
        x=G(16)
        for t,w in zip(tabs,tw):
            ctxt(im,(x+G(w)//2)*U,ty*U+L(7),t,13,'white' if t=='檔案' else INKC,stroke=L(1.2) if t=='檔案' else 0); x+=G(w)+4
        txt(im,L(120),cy*U+L(18),'阿雷',20,INKC); txt(im,L(120),cy*U+L(48),'人類・劍士・Lv 12・24 歲',13,SUBC); txt(im,L(120),cy*U+L(70),'簽約第 2 年',13,SUBC)
        for i,(k,v) in enumerate(rows):
            yy=ry*U+L(14+i*40); txt(im,L(30),yy+L(2),k,13,SUBC); txt(im,L(128),yy,v,15,INKC)
    im=finish(im,g,[hud_text,t3,lambda i:tab_text(i,'勇者')])
    faces(im,g); paste_sprite(im,HERO,G(28),cy+G(12),G(80))
    hint(im,150,206,'手帳：奶油色紙＋粗外框')
    return im
def s_big():
    gk={'LW':393,'LH':852,'Z':2,'OW':OW,'OH':OH,'KK':8}
    exec(open('/home/claude/k3new/k3core.py',encoding='utf-8').read(),gk)
    sim,org=gk['scene_shot'](57,120); gk['phone_chrome'](sim)
    hx_,hy=gk['toS'](66,gk['FY']-16,org)
    e=gk['emo']('認真',0); e=e.resize((e.width*5,e.height*5),Image.NEAREST); sim.alpha_composite(e,(int(hx_-e.width/2),int(hy-e.height-12)))
    gk['grad'](sim,L(470),L(560),(18,10,8),0,170); gk['grad'](sim,L(560),OH,(18,10,8),170,235)
    im=sim; g=lay()
    pbox(g,G(10),G(58),G(176),G(50),CREAM)
    for i,(nm,fill) in enumerate([('bell',CREAM),('gear',CREAM)]):
        x=G(LW-104+i*50); pbox(g,x,G(58),G(44),G(44),fill)
    opts=[('放手','你想去的話，我不會攔你'),('加碼','他們給得起，我們也給得起'),('念舊','你忘了是誰把你從草原帶出來的？')]
    oy=G(478)
    for i in range(3): pbox(g,G(18),oy+i*G(52),G(LW-36),G(46),GOLD if i==0 else CREAM)
    pbox(g,G(18),G(690),G(70),G(30),GOLD,r=2)
    d=ImageDraw.Draw(g)
    # 晚點再談＝沙漏、紀錄＝三條線（畫素）
    x=G(LW-104)+G(22); y=G(58)+G(22); d.polygon([(x-5,y-7),(x+5,y-7),(x,y)],fill=OUTC); d.polygon([(x-5,y+7),(x+5,y+7),(x,y)],fill=OUTC)
    x=G(LW-54)+G(22)
    for k in (-5,0,5): d.rectangle([x-7,y+k-1,x+7,y+k+1],fill=OUTC)
    def t4(im):
        txt(im,L(22),L(62),'事務所・大事',11,SUBC); txt(im,L(22),L(78),'想談挖角的事',16,INKC)
        ctxt(im,(G(LW-104)+G(22))*U,(G(104))*U,'晚點再談',10,'white',stroke=L(1.2)); ctxt(im,(G(LW-54)+G(22))*U,(G(104))*U,'紀錄',10,'white',stroke=L(1.2))
        for i,(tag,t) in enumerate(opts):
            yy=(oy+i*G(52))*U; ctxt(im,OW/2,yy+L(5),tag,10,P('#a0683a')[:3]); ctxt(im,OW/2,yy+L(19),t,15,INKC)
        ctxt(im,OW/2,(oy+3*G(52))*U+L(2),'（不說話）',13,(255,255,255),stroke=L(1))
        ctxt(im,(G(18)+G(35))*U,G(690)*U+L(5),'阿雷',15,'white',stroke=L(1.5))
        txt(im,L(98),L(697),'信任 高・有點緊張',11,(255,255,255),stroke=L(0.8))
        D=ImageDraw.Draw(im); line='王都那邊有人找我，說要給我兩倍的抽成。我想先聽你怎麼說。'
        f=FH(L(17)); out=[];cur=''
        for ch in line:
            if D.textlength(cur+ch,font=f)>L(LW-44): out.append(cur);cur=ch
            else: cur+=ch
        out.append(cur)
        for i,l in enumerate(out): txt(im,L(22),L(734)+i*L(28),l,17,'white',stroke=L(1.5))
    im=finish(im,g,[t4])
    hint(im,200,124,'大事也換成同一套')
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(s_normal()),frame(s_small()),frame(s_sheet()),frame(s_big())]
titles=[('平常','資訊列、對話條、書籤'),('小事','泡泡＋選項'),('手帳翻開（甲）','勇者 → 檔案'),('大事（劇場式）','選項、名牌照同一套')]
W=sum(i.width for i in ims)+L(100); H=ims[0].height+L(150)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(10)),'介面照遊戲畫風：粗外框、Q 版、肥肥短短（字用遊戲的粉圓體，顏色只用遊戲調色盤）',font=F(L(22),True),fill=INKC)
x=L(20)
for im,(t1,t2) in zip(ims,titles):
    D.text((x,L(64)),t1,font=F(L(20),True),fill=INKC); D.text((x,L(94)),t2,font=F(L(14)),fill=SUBC)
    sh.alpha_composite(im,(x,L(130))); x+=im.width+L(20)
sh.convert('RGB').save('草圖_K4-0_介面照遊戲畫風.png'); print(sh.size)
