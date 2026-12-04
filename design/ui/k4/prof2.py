# K4-1b 勇者 → 檔案 第二版：一個畫面放完，細節點了跳小卡
SRCD=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRCD[:SRCD.index("def s_normal():")])
import base64 as _b, io as _io
def uic(name,size):
    u=A['ui'][name]; im=Image.open(_io.BytesIO(_b.b64decode(u[2].split(',')[1]))).convert('RGBA'); return im.resize((size,size),Image.NEAREST)
C1=P('#b0704a')
tabs=['檔案','裝備與寶物','人際','相簿','約定本']; tw=[52,96,52,52,64]
def page(popup=None):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    pbox(g,G(16),top+G(14),G(70),G(34),C1); pbox(g,G(LW-54),top+G(12),G(36),G(36),CREAM2)
    x=G(16); ty=top+G(56)
    for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(30),C1 if t=='檔案' else PAPER2,r=2,shadow=1); x+=G(w)+4
    T=[]
    # 頭卡
    y=top+G(96); pbox(g,G(14),y,G(LW-28),G(100),WHITE,bevel=False)
    head(g,HERO,G(24),y+G(12),G(76),bg=P('#ffd6aa'))
    pbox(g,G(110),y+G(36),G(88),G(24),GOLD,r=2,shadow=1)
    for i in range(10): pbox(g,G(110)+i*G(19),y+G(82),G(16),G(8),P('#5ca0e8') if i<6 else PAPER2,t=2,r=1,shadow=0,bevel=False)
    T+=[('t',L(110),y*U+L(8),'阿雷',20,INKC),('c',(G(110)+G(44))*U,(y+G(36))*U+L(3),'精英獵人 ▾',12,INKC),('t',L(110),(y+G(64))*U,'人類・劍士・Lv 12・24 歲・第 2 年',11,SUBC),
        ('icon',L(300),(y+G(10))*U,'金幣'),('t',L(320),(y+G(10))*U,'2,310',14,P('#c98a1c')[:3])]
    # 身體
    y=top+G(212); pbox(g,G(14),y,G(LW-28),G(80),WHITE,bevel=False)
    for i,(k,n,c) in enumerate([('體力',7,GRN),('健康',9,P('#5ca0e8'))]):
        yy=y+G(10)+i*G(22); T.append(('t',L(26),yy*U,k,12,SUBC))
        for j in range(10): pbox(g,G(66)+j*G(15),yy+G(2),G(12),G(12),c if j<n else PAPER2,t=2,r=1,shadow=0,bevel=False)
    T.append(('t',L(26),(y+G(54))*U,'傷病',12,SUBC)); T.append(('t',L(66),(y+G(52))*U,'沒事（舊傷：左膝）',13,INKC))
    T.append(('t',L(232),(y+G(10))*U,'最近',12,SUBC)); T.append(('t',L(232),(y+G(28))*U,'看起來很開心',13,INKC))
    # 心裡＋為人
    y=top+G(304); pbox(g,G(14),y,G(LW-28),G(140),WHITE,bevel=False)
    rows=[('他怎麼看你','他覺得你還算可靠'),('心願','想吃遍酒館招牌菜（2 道）'),('個性','認真（主）・好勝（副）'),('人生目標','他說：置產家'),('特點','天生好運')]
    for i,(k,v) in enumerate(rows):
        yy=(y+G(12)+i*G(25))*U; T.append(('t',L(26),yy+L(2),k,12,SUBC)); T.append(('t',L(120),yy,v,14,INKC))
    # 三顆胖鈕：戰力／內在／稱號
    y=top+G(460)
    for i,(a,b) in enumerate([('戰力 128','九種能力 ›'),('內在 1/6','看出來的 ›'),('稱號 2','全部稱號 ›')]):
        x=G(14)+i*G(122); pbox(g,x,y,G(116),G(58),GOLD if popup==a.split()[0] else CREAM2,r=3)
        T.append(('c',(x+G(58))*U,y*U+L(6),a,15,INKC)); T.append(('c',(x+G(58))*U,y*U+L(32),b,11,SUBC))
    tabbar(im,g,active='勇者')
    im.alpha_composite(g.resize((GW*U,GH*U),Image.NEAREST)) if False else None
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')])
    for it in T:
        if it[0]=='t': txt(im,it[1],it[2],it[3],it[4],it[5])
        elif it[0]=='c': ctxt(im,it[1],it[2],it[3],it[4],it[5])
        elif it[0]=='icon': im.alpha_composite(uic(it[3],L(18)),(it[1],it[2]+L(2)))
    ctxt(im,(G(16)+G(35))*U,(top+G(14))*U+L(6),'勇者',17,'white',stroke=L(1.5)); txt(im,(G(94))*U,(top+G(14))*U+L(9),'阿雷',14,SUBC)
    ctxt(im,(G(LW-54)+G(18))*U,(top+G(12))*U+L(5),'×',20,INKC)
    x=G(16)
    for t,w in zip(tabs,tw): ctxt(im,(x+G(w)//2)*U,ty*U+L(6),t,13,'white' if t=='檔案' else INKC,stroke=L(1.2) if t=='檔案' else 0); x+=G(w)+4
    faces(im,g); paste_sprite(im,HERO,G(24),top+G(96)+G(12),G(76))
    g2=lay()
    PT=[]
    if popup=='戰力':
        py=top+G(150); pbox(g2,G(20),py,G(LW-40),G(250),CREAM,r=4)
        ab=[('攻擊','42'),('血量','310'),('防禦','8%'),('速度','6%'),('爆擊','9%'),('閃避','4%'),('連擊','0%'),('回復','3%'),('格擋','0%')]
        for i,(k,v) in enumerate(ab):
            cx=G(32)+(i%3)*G(111); cy=py+G(58)+(i//3)*G(40)
            pbox(g2,cx,cy,G(103),G(32),WHITE,r=2,shadow=1); PT+=[('t',(cx+G(8))*U,cy*U+L(7),k,12,SUBC),('t',(cx+G(58))*U,cy*U+L(6),v,14,INKC)]
        pbox(g2,G(LW-62),py+G(10),G(32),G(32),CREAM2,r=2)
        PT+=[('t',L(36),py*U+L(14),'戰力 128　（建議：森林 ① 120）',15,INKC),('c',(G(LW-62)+G(16))*U,(py+G(10))*U+L(4),'×',18,INKC),
             ('t',L(36),(py+G(184))*U,'裝備、寶物、等級、年紀都會影響；點一項看怎麼算出來的',11,SUBC)]
    if popup:
        im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110)))
        im.alpha_composite(up(g2))
        for it in PT:
            if it[0]=='t': txt(im,it[1],it[2],it[3],it[4],it[5])
            elif it[0]=='c': ctxt(im,it[1],it[2],it[3],it[4],it[5])
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a=frame(page()); b=frame(page('戰力'))
W=a.width*2+L(60); H=a.height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'甲、一個畫面放完',font=F(L(20),True),fill=INKC); D.text((L(20),L(42)),'最常看的都在這；下面三顆鈕點了跳小卡',font=F(L(14)),fill=SUBC)
D.text((a.width+L(40),L(12)),'例：點「戰力」跳出九種能力',font=F(L(20),True),fill=INKC); D.text((a.width+L(40),L(42)),'內在、稱號也一樣跳小卡，點 × 關掉',font=F(L(14)),fill=SUBC)
sh.alpha_composite(a,(L(20),L(80))); sh.alpha_composite(b,(a.width+L(40),L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1b_勇者檔案_第二版.png'); print(sh.size)
