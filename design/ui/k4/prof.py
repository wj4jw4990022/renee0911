# K4-1b 勇者 → 檔案（整頁往下滑看得到的全部內容）
SRCD=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRCD[:SRCD.index("def s_normal():")])
import base64 as _b, io as _io
def uic(name,size):
    u=A['ui'][name]; im=Image.open(_io.BytesIO(_b.b64decode(u[2].split(',')[1]))).convert('RGBA'); return im.resize((size,size),Image.NEAREST)
TALL=2560   # 邏輯點高度（整頁）
OH2=TALL*Z; GH2=OH2//U
C1=P('#b0704a')
im=Image.new('RGBA',(OW,OH2),(0,0,0,255))
bg=mapbg(); im.alpha_composite(bg,(0,0)); im.alpha_composite(Image.new('RGBA',(OW,OH2),(0,0,0,70)))
g=Image.new('RGBA',(GW,GH2),(0,0,0,0))
_old=(GH)
# 手帳紙
top=G(170); pbox(g,G(4),top,G(LW-8),GH2-top+20,CREAM,bevel=False,r=4)
d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
pbox(g,G(16),top+G(16),G(70),G(36),C1); pbox(g,G(LW-56),top+G(14),G(38),G(38),CREAM2)
tabs=['檔案','裝備與寶物','人際','相簿','約定本']; tw=[52,96,52,52,64]; x=G(16); ty=top+G(62)
for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(32),C1 if t=='檔案' else PAPER2,r=2,shadow=1); x+=G(w)+4
T=[]   # 之後要寫的字
def sec(y,h,title):
    pbox(g,G(14),y,G(LW-28),h,WHITE,bevel=False)
    T.append(('t',L(28),y*U+L(10),title,14,C1[:3]))
    return y+h+G(12)
def row(y,k,v,sub=None):
    T.append(('t',L(30),y,k,13,SUBC)); T.append(('t',L(126),y-L(2),v,15,INKC))
    if sub: T.append(('t',L(126),y+L(20),sub,11,SUBC))
def bar(y,n,col,tot=10):
    for i in range(tot):
        x=G(126)+i*G(17); pbox(g,x,y,G(14),G(14),col if i<n else PAPER2,t=2,r=1,shadow=0,bevel=False)
y=top+G(108)
# ① 頭卡
y0=y; y=sec(y,G(150),'')
head(g,HERO,G(26),y0+G(16),G(96),bg=P('#ffd6aa'))
pbox(g,G(132),y0+G(46),G(92),G(26),GOLD,r=2,shadow=1)
for i in range(10): pbox(g,G(132)+i*G(21),y0+G(110),G(18),G(10),P('#5ca0e8') if i<6 else PAPER2,t=2,r=1,shadow=0,bevel=False)
T+= [('t',L(132),y0*U+L(14),'阿雷',22,INKC),('c',(G(132)+G(46))*U,(y0+G(46))*U+L(4),'精英獵人 ▾',12,INKC),
     ('t',L(232),(y0+G(48))*U,'← 戴著的稱號，點了換',11,SUBC),
     ('t',L(132),(y0+G(80))*U,'人類・劍士・Lv 12・24 歲・簽約第 2 年',12,SUBC),('t',L(132),(y0+G(124))*U,'經驗：再 380 升 Lv 13',11,SUBC),
     ('icon',L(300),(y0+G(14))*U,'金幣'),('t',L(322),(y0+G(14))*U,'2,310',14,P('#c98a1c')[:3]),('t',L(286),(y0+G(32))*U,'他的錢包',10,SUBC)]
# ② 身體（看得到）
y0=y; y=sec(y,G(150),'身體')
for i,(k,n,c,sub) in enumerate([('體力',7,GRN,None),('健康',9,P('#5ca0e8'),None)]):
    yy=y0+G(42)+i*G(34); bar(yy,n,c); T.append(('t',L(30),yy*U,k,13,SUBC))
T.append(('t',L(30),(y0+G(112))*U,'傷病',13,SUBC)); T.append(('t',L(126),(y0+G(110))*U,'沒事　（舊傷：左膝，下雨天會痛）',14,INKC))
# ③ 心裡（不顯示數字）
y0=y; y=sec(y,G(160),'心裡（不顯示數字，只寫一句）')
for i,(k,v) in enumerate([('最近','看起來很開心'),('他怎麼看你','他覺得你還算可靠'),('心願','想吃遍酒館招牌菜（吃過 2 道）'),('最近的變化','經過那次差點回不來，他變得謹慎多了')]):
    row((y0+G(40)+i*G(28))*U,k,v)
# ④ 他是什麼樣的人
y0=y; y=sec(y,G(330),'他是什麼樣的人（相處越久看得越多）')
items=[('個性','認真（主）・好勝（副）'),('特點','天生好運'),('人生目標','他說：置產家'),('在乎的事','美食・？（還沒說）'),('怎麼叫你','老闆')]
for i,(k,v) in enumerate(items): row((y0+G(40)+i*G(28))*U,k,v)
T.append(('t',L(30),(y0+G(186))*U,'內在（看出來才寫，不顯示數字）',12,SUBC))
inner=[('外向','比較外向'),('隨和','？'),('自律','？'),('敏感','？'),('保守／敢嘗試','？'),('誠實','？')]
for i,(k,v) in enumerate(inner):
    cx=G(26)+(i%2)*G(172); cy=y0+G(208)+(i//2)*G(36)
    pbox(g,cx,cy,G(164),G(30),CREAM2 if v!='？' else P('#f0e6d0'),r=2,shadow=0)
    T.append(('t',(cx+G(8))*U,cy*U+L(6),k,12,SUBC)); T.append(('t',(cx+G(92))*U,cy*U+L(5),v,13,INKC if v!='？' else SUBC))
# ⑤ 能力
y0=y; y=sec(y,G(190),'能力')
T.append(('t',L(30),(y0+G(40))*U,'戰力',13,SUBC)); T.append(('t',L(126),(y0+G(36))*U,'128',20,INKC)); T.append(('t',L(180),(y0+G(42))*U,'（建議：森林 ① 120）',11,SUBC))
ab=[('攻擊','42'),('血量','310'),('防禦','8%'),('速度','6%'),('爆擊','9%'),('閃避','4%'),('連擊','0%'),('回復','3%'),('格擋','0%')]
for i,(k,v) in enumerate(ab):
    cx=G(26)+(i%3)*G(115); cy=y0+G(74)+(i//3)*G(36)
    pbox(g,cx,cy,G(107),G(30),CREAM2,r=2,shadow=0)
    T.append(('t',(cx+G(8))*U,cy*U+L(6),k,12,SUBC)); T.append(('t',(cx+G(60))*U,cy*U+L(5),v,13,INKC))
# ⑥ 稱號
y0=y; y=sec(y,G(110),'稱號（他自己拿到的，可以戴一個）')
for i,(t,on) in enumerate([('精英獵人',True),('不倒翁',True),('？',False),('？',False),('？',False)]):
    cx=G(26)+i*G(66); pbox(g,cx,y0+G(46),G(60),G(30),GOLD if t=='精英獵人' else (CREAM2 if on else P('#f0e6d0')),r=2,shadow=1)
    T.append(('c',(cx+G(30))*U,(y0+G(46))*U+L(6),t,12,INKC if on else SUBC))
T.append(('t',L(30),(y0+G(84))*U,'其他還沒拿到的寫「？」，點了看拿到的條件',11,SUBC))
# ⑦ 看病、祈禱（從診所、神殿點進來也是這頁）
y0=y; y=sec(y,G(96),'診所、神殿點進來也是這頁')
T.append(('t',L(30),(y0+G(40))*U,'受傷、生病時這裡多一顆「帶他去看病」；神殿多一顆「祈禱」',12,INKC))
END=y
# 書籤（固定在畫面最下面，示意畫在第一個畫面的底）
gp=Image.new('RGBA',(GW,GH),(0,0,0,0)); hud(im,gp); g.alpha_composite(gp,(0,0))
im.alpha_composite(g.resize((GW*U,GH2*U),Image.NEAREST))
def W_(im):
    for it in T:
        if it[0]=='t': txt(im,it[1],it[2],it[3],it[4],it[5])
        elif it[0]=='c': ctxt(im,it[1],it[2],it[3],it[4],it[5])
        elif it[0]=='icon': im.alpha_composite(uic(it[3],L(18)),(it[1],it[2]+L(2)))
hud_text(im)
ctxt(im,(G(16)+G(35))*U,(top+G(16))*U+L(7),'勇者',17,'white',stroke=L(1.5)); txt(im,(G(94))*U,(top+G(16))*U+L(10),'阿雷',14,SUBC)
ctxt(im,(G(LW-56)+G(19))*U,(top+G(14))*U+L(6),'×',20,INKC)
x=G(16)
for t,w in zip(tabs,tw):
    ctxt(im,(x+G(w)//2)*U,ty*U+L(7),t,13,'white' if t=='檔案' else INKC,stroke=L(1.2) if t=='檔案' else 0); x+=G(w)+4
W_(im)
faces(im,g)
paste_sprite(im,HERO,G(26),top+G(108)+G(16),G(96))
im=im.crop((0,0,OW,END*U+L(40)))
# 一手機高的位置畫一條虛線＝一開始看到的範圍
D=ImageDraw.Draw(im)
for x in range(0,OW,L(12)): D.line([x,OH-L(110),x+L(6),OH-L(110)],fill=(200,60,60),width=4)
hint(im,150,LH-104,'↑ 虛線以上是一打開看到的，往下滑看其他')
# 書籤條放在最下面
tb=Image.new('RGBA',(OW,L(120)),(0,0,0,0)); gt=Image.new('RGBA',(GW,G(120)),(0,0,0,0))
y=G(10); pbox(gt,G(8),y,G(LW-16),G(82),WOOD)
w=(G(LW-16)-12)//4
for i,(t,ic,c,cl) in enumerate(TABS):
    x=G(8)+6+i*w; on=(t=='勇者'); hh=G(66) if on else G(60); yy=y+G(82)-hh-6
    pbox(gt,x+1,yy,w-2,hh,c if on else TABOFF,r=3,shadow=1); icon(gt,ic,x+w//2-10,yy+4,col=(TABOFF if on else c))
tb.alpha_composite(gt.resize((GW*U,G(120)*U),Image.NEAREST))
for i,(t,ic,c,cl) in enumerate(TABS):
    on=(t=='勇者'); ctxt(tb,(G(8)+6+i*w+w//2)*U,(y+G(82)-6)*U-L(22),t,13,'white' if on else INKC,stroke=L(1.5) if on else 0)
full=Image.new('RGBA',(OW,im.height+tb.height),(30,30,32,255)); full.alpha_composite(im,(0,0)); full.alpha_composite(tb,(0,im.height))
sh=Image.new('RGBA',(full.width+L(40),full.height+L(110)),(250,246,236,255)); Ds=ImageDraw.Draw(sh)
Ds.text((L(20),L(12)),'勇者 → 檔案（整頁拉長給你看）',font=F(L(20),True),fill=INKC)
Ds.text((L(20),L(44)),'書籤固定在最下面；內容一頁往下滑，不再分第三層',font=F(L(14)),fill=SUBC)
sh.alpha_composite(full,(L(20),L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1b_勇者檔案.png'); print(sh.size)
