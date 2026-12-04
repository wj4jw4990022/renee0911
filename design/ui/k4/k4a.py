# K4-0 手帳翻開的樣子（兩種）＋常駐的資訊列、書籤改成浮在地圖上的現代樣子
exec(open('/home/claude/k3new/base.py').read())
LW,LH,Z=393,852,2; OW,OH=LW*Z,LH*Z
def L(v): return int(v*Z)
# ---- 地圖底圖：拿 K2-4 草圖的地圖部分，上面補天空、下面補草地 ----
_k=Image.open('/tmp/k3/k24.png').convert('RGBA')
_k.paste(_k.crop((1380,935,1665,995)),(565,935))  # 蓋掉舊草圖的紅色說明
_k.paste(_k.crop((1450,935,1525,1000)),(490,935))  # 蓋掉舊的「…」泡泡
src=_k.crop((40,222,940,1105))
# 12/4 12:07 已定：視野放大約 1.7 倍、鏡頭跟著他（他在畫面中間偏下）
ZM=OW/900*1.7; HX,HY=475,808   # 他在這張圖上的位置
mp=src.resize((int(src.width*ZM),int(src.height*ZM)),Image.NEAREST)
def mapbg():
    gc=mp.getpixel((mp.width//2,mp.height-6))
    im=Image.new('RGBA',(OW,OH),gc)
    ox=int(OW/2-HX*ZM); oy=int(OH*0.56-HY*ZM)
    im.alpha_composite(mp,(ox,oy))
    d=ImageDraw.Draw(im); import random; r=random.Random(3); y=oy+mp.height
    for k in range(40):
        x=r.randint(0,OW); yy=r.randint(y+10,OH); d.rectangle([x,yy,x+8,yy+3],fill=tuple(int(c*0.85) for c in gc[:3])+(255,))
    return im
HEAD=(OW/2,OH*0.56-L(40))   # 他頭頂在畫面上的位置
def shadowbox(im,box,r,fill,blur=14,off=6,sa=110,outline=None,w=2):
    sh=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([box[0],box[1]+off,box[2],box[3]+off],radius=r,fill=(0,0,0,sa))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(ov).rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=w); im.alpha_composite(ov)
def ctext(D,cx,y,t,f,fill): D.text((cx-D.textlength(t,font=f)/2,y),t,font=f,fill=fill)
def chrome(im):
    D=ImageDraw.Draw(im)
    D.rounded_rectangle([L(LW/2-62),L(11),L(LW/2+62),L(48)],radius=L(19),fill=(0,0,0,255))
    D.text((L(42),L(16)),'12:59',font=F(L(16),True),fill=(40,40,40))
    D.rounded_rectangle([L(LW-58),L(21),L(LW-32),L(33)],radius=L(4),outline=(40,40,40),width=L(1.3)); D.rectangle([L(LW-56),L(23),L(LW-38),L(31)],fill=(40,40,40))
DARK=(28,18,14,200)
def hud(im):
    # 左上：頭像＋日期錢（半透明深色膠囊）
    shadowbox(im,[L(12),L(58),L(232),L(102)],L(22),DARK,blur=8,off=3,sa=70)
    av=AG.resize((L(30),L(30)),Image.NEAREST); bgc=Image.new('RGBA',(L(36),L(36)),(0,0,0,0)); ImageDraw.Draw(bgc).ellipse([0,0,L(36),L(36)],fill=(240,220,190,255))
    bgc.alpha_composite(av,(L(3),L(2))); im.alpha_composite(bgc,(L(17),L(62)))
    D=ImageDraw.Draw(im)
    D.text((L(60),L(63)),'春 3 月 12 日',font=F(L(14),True),fill='white')
    D.text((L(60),L(82)),'金 1,240',font=F(L(12)),fill=(250,200,70))
    D.text((L(130),L(82)),'晴・下午',font=F(L(12)),fill=(255,255,255,200))
    # 右上：待辦、設定 圓鈕
    for i,(lb,dot) in enumerate([('待辦',True),('設定',False)]):
        cx=L(LW-34-i*50); cy=L(80)
        ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(ov).ellipse([cx-L(20),cy-L(20),cx+L(20),cy+L(20)],fill=DARK); im.alpha_composite(ov)
        D=ImageDraw.Draw(im)
        if lb=='待辦':
            D.rounded_rectangle([cx-L(8),cy-L(9),cx+L(8),cy+L(5)],radius=L(7),outline='white',width=L(1.6)); D.line([cx-L(10),cy+L(5),cx+L(10),cy+L(5)],fill='white',width=L(1.6)); D.ellipse([cx-L(2),cy+L(7),cx+L(2),cy+L(11)],fill='white')
            D.ellipse([cx+L(9),cy-L(19),cx+L(21),cy-L(7)],fill=(230,60,60)); ctext(D,cx+L(15),cy-L(19),'3',F(L(9),True),'white')
        else:
            D.ellipse([cx-L(9),cy-L(9),cx+L(9),cy+L(9)],outline='white',width=L(1.6)); D.ellipse([cx-L(3),cy-L(3),cx+L(3),cy+L(3)],fill='white')
            for a in range(0,360,45):
                import math; r1,r2=L(9),L(12); D.line([cx+r1*math.cos(math.radians(a)),cy+r1*math.sin(math.radians(a)),cx+r2*math.cos(math.radians(a)),cy+r2*math.sin(math.radians(a))],fill='white',width=L(2.5))
    # 第二行：他在哪（小膠囊）
    shadowbox(im,[L(12),L(108),L(190),L(132)],L(12),(28,18,14,160),blur=6,off=2,sa=50)
    D=ImageDraw.Draw(im); D.ellipse([L(22),L(116),L(30),L(124)],fill=(120,200,90)); D.text((L(36),L(111)),'他：森林 ①・打蘑菇怪',font=F(L(12)),fill='white')
TABS=[('他',(222,70,70)),('案子',(80,140,230)),('事務所',(230,175,40)),('倉庫',(90,175,80))]
def icon(D,k,cx,cy,col):
    w=L(1.8)
    if k=='他':
        D.ellipse([cx-L(5),cy-L(10),cx+L(5),cy],outline=col,width=w); D.arc([cx-L(10),cy+L(1),cx+L(10),cy+L(19)],180,360,fill=col,width=w)
    elif k=='案子':
        D.rounded_rectangle([cx-L(9),cy-L(9),cx+L(9),cy+L(10)],radius=L(2),outline=col,width=w); D.line([cx-L(5),cy-L(3),cx+L(5),cy-L(3)],fill=col,width=w); D.line([cx-L(5),cy+L(3),cx+L(3),cy+L(3)],fill=col,width=w)
    elif k=='事務所':
        D.polygon([(cx-L(11),cy-L(1)),(cx,cy-L(11)),(cx+L(11),cy-L(1))],outline=col,width=w); D.rectangle([cx-L(8),cy-L(1),cx+L(8),cy+L(10)],outline=col,width=w); D.rectangle([cx-L(2),cy+L(3),cx+L(2),cy+L(10)],fill=col)
    else:
        D.rounded_rectangle([cx-L(10),cy-L(6),cx+L(10),cy+L(10)],radius=L(2),outline=col,width=w); D.line([cx-L(10),cy-L(1),cx+L(10),cy-L(1)],fill=col,width=w); D.rectangle([cx-L(3),cy-L(3),cx+L(3),cy+L(2)],fill=col)
def navpills(im):
    y=L(LH-124)
    for x0,t in [(12,'◀ 回村子'),(None,'小地圖 ▶')]:
        D=ImageDraw.Draw(im); w=D.textlength(t,font=F(L(13)))+L(28)
        X0=L(x0) if x0 else L(LW-12)-w
        shadowbox(im,[X0,y,X0+w,y+L(30)],L(15),(28,18,14,190),blur=6,off=2,sa=50)
        D=ImageDraw.Draw(im); D.text((X0+L(14),y+L(5)),t,font=F(L(13)),fill='white')
def tabbar(im,active=None,y0=None):
    y0=y0 or L(LH-86)
    shadowbox(im,[L(12),y0,L(LW-12),y0+L(60)],L(22),(28,18,14,215),blur=10,off=4,sa=90)
    D=ImageDraw.Draw(im); n=len(TABS); w=(LW-24)/n
    for i,(t,c) in enumerate(TABS):
        cx=L(12+w*i+w/2)
        on=(t==active)
        if on:
            ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(ov).rounded_rectangle([cx-L(w/2-6),y0+L(6),cx+L(w/2-6),y0+L(54)],radius=L(16),fill=c+(255,)); im.alpha_composite(ov); D=ImageDraw.Draw(im)
        icon(D,t,cx,y0+L(22),'white' if on else c)
        ctext(D,cx,y0+L(36),t,F(L(11),on),'white' if on else (255,255,255,210))
PAPER=(255,248,232,255); INK=(63,38,49); SUB=(140,110,90)
def page(im,top,tabs_active='檔案',full=False):
    D=ImageDraw.Draw(im); c=TABS[0][1]
    # 標題列
    D.rounded_rectangle([L(20),top+L(18),L(26),top+L(42)],radius=L(3),fill=c+(255,))
    D.text((L(34),top+L(14)),'他',font=F(L(22),True),fill=INK)
    D.text((L(64),top+L(22)),'阿雷',font=F(L(13)),fill=SUB)
    # 關閉
    cx,cy=L(LW-34),top+L(30); D.ellipse([cx-L(16),cy-L(16),cx+L(16),cy+L(16)],fill=(240,228,206)); D.line([cx-L(6),cy-L(6),cx+L(6),cy+L(6)],fill=INK,width=L(2)); D.line([cx-L(6),cy+L(6),cx+L(6),cy-L(6)],fill=INK,width=L(2))
    # 小標籤（膠囊，可以左右滑）
    x=L(18); y=top+L(58)
    for t in ['檔案','裝備與寶物','人際','相簿','約定本']:
        f=F(L(13),t==tabs_active); tw=D.textlength(t,font=f)+L(26)
        if t==tabs_active: D.rounded_rectangle([x,y,x+tw,y+L(32)],radius=L(16),fill=c+(255,)); D.text((x+L(13),y+L(6)),t,font=f,fill='white')
        else: D.rounded_rectangle([x,y,x+tw,y+L(32)],radius=L(16),fill=(240,228,206)); D.text((x+L(13),y+L(6)),t,font=f,fill=INK)
        x+=tw+L(8)
    # 內容：檔案
    y=top+L(106)
    shadowbox(im,[L(16),y,L(LW-16),y+L(112)],L(16),(255,255,255,255),blur=8,off=3,sa=40)
    D=ImageDraw.Draw(im)
    box=Image.new('RGBA',(L(84),L(84)),(0,0,0,0)); ImageDraw.Draw(box).rounded_rectangle([0,0,L(84),L(84)],radius=L(14),fill=(250,232,205,255))
    box.alpha_composite(HERO.resize((L(72),L(72)),Image.NEAREST),(L(6),L(6))); im.alpha_composite(box,(L(30),y+L(14)))
    D.text((L(128),y+L(16)),'阿雷',font=F(L(20),True),fill=INK)
    D.text((L(128),y+L(46)),'人類・劍士・Lv 12・24 歲',font=F(L(13)),fill=SUB)
    D.text((L(128),y+L(70)),'簽約第 2 年',font=F(L(13)),fill=SUB)
    y+=L(126)
    rows=[('最近','看起來很開心'),('他怎麼看你','他覺得你還算可靠'),('個性','認真（主）・好勝（副）'),('特點','天生好運'),('人生目標','變最強')]
    if full: rows+= [('喜歡','烤蘑菇、晴天'),('討厭','下雨天出任務')]
    shadowbox(im,[L(16),y,L(LW-16),y+L(len(rows)*44+8)],L(16),(255,255,255,255),blur=8,off=3,sa=40)
    D=ImageDraw.Draw(im)
    for i,(k,v) in enumerate(rows):
        yy=y+L(10+i*44)
        D.text((L(30),yy+L(4)),k,font=F(L(13)),fill=SUB); D.text((L(130),yy+L(2)),v,font=F(L(15)),fill=INK)
        if i<len(rows)-1: D.line([L(30),yy+L(38),L(LW-30),yy+L(38)],fill=(238,228,212),width=2)
def hint(im,x,y,t):
    D=ImageDraw.Draw(im); tw=D.textlength(t,font=F(L(11)))
    D.rounded_rectangle([L(x),L(y),L(x)+tw+L(14),L(y+22)],radius=L(6),fill=(200,60,60,235)); D.text((L(x+7),L(y+3)),t,font=F(L(11)),fill='white')
# ===== 一、平常（新的浮動資訊列和書籤）=====
def normal():
    im=mapbg(); chrome(im); hud(im); navpills(im); tabbar(im)
    hint(im,14,140,'資訊列改成浮在地圖上的膠囊和圓鈕')
    hint(im,14,640,'回村子／小地圖：書籤上方兩顆小膠囊')
    hint(im,14,612,'書籤改成浮在下面的一條，有圖示和顏色')
    hint(im,120,520,'鏡頭跟著他（放大約 1.7 倍）')
    return im
# ===== 甲：從下面拉起來（上面還看得到地圖）=====
def sheetA():
    im=mapbg(); chrome(im); hud(im)
    dim=Image.new('RGBA',(OW,OH),(0,0,0,70)); im.alpha_composite(dim)
    top=L(170)
    shadowbox(im,[0,top,OW,OH+L(40)],L(28),PAPER,blur=16,off=-4,sa=120)
    D=ImageDraw.Draw(im); D.rounded_rectangle([L(LW/2-22),top+L(7),L(LW/2+22),top+L(12)],radius=L(3),fill=(210,190,165))
    page(im,top)
    tabbar(im,active='他')
    hint(im,150,138,'上面還看得到地圖、他在動')
    hint(im,150,184,'往下拉或點 × 收起')
    hint(im,120,736,'書籤一直在，點別條直接換頁')
    return im
# ===== 乙：整本手帳蓋住畫面 =====
def sheetB():
    im=Image.new('RGBA',(OW,OH),(120,70,45,255)); D=ImageDraw.Draw(im)
    # 皮革封面邊
    for y in range(0,OH,6): D.line([0,y,OW,y],fill=(112,66,42,255))
    chrome(im)
    D=ImageDraw.Draw(im)
    pg=[L(10),L(56),L(LW-10),L(LH-96)]
    D.rounded_rectangle(pg,radius=L(10),fill=PAPER)
    for y in range(pg[1]+L(140),pg[3],L(28)): D.line([pg[0]+L(10),y,pg[2]-L(10),y],fill=(240,230,212),width=1)
    page(im,L(52),full=False)
    tabbar(im,active='他')
    hint(im,120,60,'地圖整個蓋掉，像翻開一本手帳')
    hint(im,120,736,'書籤照樣在下面')
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(normal()),frame(sheetA()),frame(sheetB())]
titles=[('一、平常：資訊列和書籤一起換新','（K3 改成現代樣子，這兩條也跟著換）'),('甲、手帳從下面拉起來（推薦）','上面留一條看得到地圖'),('乙、整本手帳蓋住畫面','地圖整個看不到')]
W=sum(i.width for i in ims)+L(80); H=ims[0].height+L(90)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh); x=L(20)
for im,(t1,t2) in zip(ims,titles):
    D.text((x,L(12)),t1,font=F(L(20),True),fill=INK); D.text((x,L(42)),t2,font=F(L(14)),fill=SUB)
    sh.alpha_composite(im,(x,L(76))); x+=im.width+L(20)
sh.convert('RGB').save('草圖_K4-0_手帳翻開.png'); print(sh.size)
