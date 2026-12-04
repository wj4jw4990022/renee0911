# K4-1b 勇者 → 檔案 第二版：一個畫面放完，細節點了跳小卡
SRCD=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRCD[:SRCD.index("def s_normal():")])
import base64 as _b, io as _io
def uic(name,size):
    u=A['ui'][name]; im=Image.open(_io.BytesIO(_b.b64decode(u[2].split(',')[1]))).convert('RGBA'); return im.resize((size,size),Image.NEAREST)
C1=P('#b0704a')
tabs=['檔案','裝備與寶物','人際','相簿','約定本']; tw=[52,96,52,52,64]
def mm(im,cx,cy,t,n,fill=INKC,stroke=0):
    ImageDraw.Draw(im).text((cx,cy),t,font=FH(L(n)),fill=fill,stroke_width=stroke,stroke_fill=OUTC,anchor='mm')
def boxc(x,y,w,h): return ((x+w/2)*U,(y+h/2)*U)    # 介面格 → 畫面中心
def twocol(im,x,y,w,h,rows,ks=13,vs=14):
    # 兩欄（項目、內容）整塊在框裡置中，每列上下置中
    D=ImageDraw.Draw(im); kw=max(D.textlength(k,font=FH(L(ks))) for k,_ in rows); vw=max(D.textlength(v,font=FH(L(vs))) for _,v in rows)
    gap=L(18); tot=kw+gap+vw; x0=(x+w/2)*U-tot/2; rh=h*U/len(rows)
    for i,(k,v) in enumerate(rows):
        cy=y*U+rh*(i+0.5)
        D.text((x0+kw,cy),k,font=FH(L(ks)),fill=SUBC,anchor='rm'); D.text((x0+kw+gap,cy),v,font=FH(L(vs)),fill=INKC,anchor='lm')
def page(popup=None):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36))
    pbox(g,*TAG,C1); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(30),C1 if t=='檔案' else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    HC=(G(14),top+G(96),G(LW-28),G(100)); pbox(g,*HC,WHITE,bevel=False)
    head(g,HERO,G(24),HC[1]+G(12),G(76),bg=P('#ffd6aa'))
    TT=(G(110),HC[1]+G(36),G(88),G(24)); pbox(g,*TT,GOLD,r=2,shadow=1)
    for i in range(10): pbox(g,G(110)+i*G(19),HC[1]+G(82),G(16),G(8),P('#5ca0e8') if i<6 else PAPER2,t=2,r=1,shadow=0,bevel=False)
    BD=(G(14),top+G(212),G(LW-28),G(80)); pbox(g,*BD,WHITE,bevel=False)
    bars=[]
    for i,(k,n,c) in enumerate([('體力',7,GRN),('健康',9,P('#5ca0e8'))]):
        yy=BD[1]+G(12)+i*G(24); bars.append((k,yy))
        for j in range(10): pbox(g,G(64)+j*G(14),yy,G(11),G(11),c if j<n else PAPER2,t=2,r=1,shadow=0,bevel=False)
    MD=(G(14),top+G(304),G(LW-28),G(140)); pbox(g,*MD,WHITE,bevel=False)
    BT=[]
    for i,(a,b) in enumerate([('戰力 128','九種能力 ›'),('內在 1/6','看出來的 ›'),('稱號 2','全部稱號 ›')]):
        bx=(G(14)+i*G(122),top+G(460),G(116),G(58)); pbox(g,*bx,GOLD if popup==a.split()[0] else CREAM2,r=3); BT.append((a,b,bx))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')])
    mm(im,*boxc(*TAG),'勇者',17,'white',stroke=L(1.5)); ImageDraw.Draw(im).text(((TAG[0]+TAG[2])*U+L(10),boxc(*TAG)[1]),'阿雷',font=FH(L(14)),fill=SUBC,anchor='lm')
    mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t=='檔案' else INKC,stroke=L(1.2) if t=='檔案' else 0)
    txt(im,L(110),HC[1]*U+L(8),'阿雷',20,INKC); mm(im,*boxc(*TT),'精英獵人 ▾',12)
    txt(im,L(110),(HC[1]+G(64))*U,'人類・劍士・Lv 12・24 歲・第 2 年',11,SUBC)
    im.alpha_composite(uic('金幣',L(18)),(L(300),HC[1]*U+L(12))); txt(im,L(320),HC[1]*U+L(10),'2,310',14,P('#c98a1c')[:3])
    D=ImageDraw.Draw(im)
    for k,yy in bars: D.text((L(52),(yy+G(11)/2)*U),k,font=FH(L(12)),fill=SUBC,anchor='rm')
    D.text((L(52),(BD[1]+G(66))*U),'傷病',font=FH(L(12)),fill=SUBC,anchor='rm'); D.text((L(64),(BD[1]+G(66))*U),'沒事（舊傷：左膝）',font=FH(L(13)),fill=INKC,anchor='lm')
    mm(im,L(300),(BD[1]+G(24))*U,'最近',12,SUBC); mm(im,L(300),(BD[1]+G(46))*U,'看起來很開心',13)
    twocol(im,*MD,[('阿雷怎麼看你','阿雷覺得你還算可靠'),('心願','想吃遍酒館招牌菜（2 道）'),('個性','認真（主）・好勝（副）'),('人生目標','阿雷說：置產家'),('特點','天生好運')])
    for a,b,bx in BT:
        cx,cy=boxc(*bx); mm(im,cx,cy-L(9),a,15); mm(im,cx,cy+L(13),b,11,SUBC)
    faces(im,g); paste_sprite(im,HERO,G(24),HC[1]+G(12),G(76))
    if popup:
        g2=lay(); py=top+G(150); PB=(G(20),py,G(LW-40),G(250)); pbox(g2,*PB,CREAM,r=4)
        ab=[('攻擊','42'),('血量','310'),('防禦','8%'),('速度','6%'),('爆擊','9%'),('閃避','4%'),('連擊','0%'),('回復','3%'),('格擋','0%')]
        cells=[]
        for i,(k,v) in enumerate(ab):
            c=(G(32)+(i%3)*G(111),py+G(58)+(i//3)*G(40),G(103),G(32)); pbox(g2,*c,WHITE,r=2,shadow=1); cells.append((k,v,c))
        X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
        im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'戰力 128（建議：森林 ① 120）',15); mm(im,*boxc(*X2),'×',18)
        for k,v,c in cells:
            cx,cy=boxc(*c); D=ImageDraw.Draw(im); D.text((cx-L(4),cy),k,font=FH(L(12)),fill=SUBC,anchor='rm'); D.text((cx+L(6),cy),v,font=FH(L(14)),fill=INKC,anchor='lm')
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(200))*U,'裝備、寶物、等級、年紀都會影響',11,SUBC); mm(im,(PB[0]+PB[2]/2)*U,(py+G(220))*U,'點一項看怎麼算出來的',11,SUBC)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a=frame(page()); b=frame(page('戰力'))
W=a.width*2+L(60); H=a.height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'第三版：字在框內置中',font=F(L(20),True),fill=INKC); D.text((L(20),L(42)),'最常看的都在這；下面三顆鈕點了跳小卡',font=F(L(14)),fill=SUBC)
D.text((a.width+L(40),L(12)),'例：點「戰力」跳出九種能力',font=F(L(20),True),fill=INKC); D.text((a.width+L(40),L(42)),'內在、稱號也一樣跳小卡，點 × 關掉',font=F(L(14)),fill=SUBC)
sh.alpha_composite(a,(L(20),L(80))); sh.alpha_composite(b,(a.width+L(40),L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1b_勇者檔案_第三版.png'); print(sh.size)
