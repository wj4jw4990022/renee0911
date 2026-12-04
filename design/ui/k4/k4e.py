# 點勇者的選單：甲＝圍著他冒出胖圓鈕／乙＝下方半高卡片
SRC=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def s_normal():")])
import base64 as _b
def uic(name,size):
    u=A['ui'][name]; im=Image.open(io.BytesIO(_b.b64decode(u[2].split(',')[1]))).convert('RGBA')
    return im.resize((size,size),Image.NEAREST)
import io
MX,MY=L(197),L(468)   # 他身體中心（畫面點）
def base():
    im=mapbg(); chrome2(im); g=lay(); hud(im,g); nav(g); strip(g); tabbar(im,g); return im,g
def labels(im,items):
    for x,y,t in items: ctxt(im,x,y,t,12,'white',stroke=L(1.3))
BTN=[('加油','說話'),('休息','休息'),('回村','往上'),('換地方','快轉'),('方針','危險'),('檔案','個性')]
def radial(im,g,r=L(108),sel=None):
    # 他腳下一圈亮光
    d=ImageDraw.Draw(g); cx,cy=int(MX/U),int((MY+L(24))/U); d.ellipse([cx-16,cy-4,cx+16,cy+4],outline=GOLD,width=2)
    pos=[]
    n=len(BTN)
    for i,(t,ic) in enumerate(BTN):
        a=math.radians(-90-80+i*160/(n-1))   # 上半圈
        x=MX+r*math.cos(a)*1.3; y=MY-L(14)+r*math.sin(a)
        s=G(52); bx,by=int(x/U)-s//2,int(y/U)-s//2
        pbox(g,bx,by,s,s,GOLD if t==sel else CREAM,r=4)
        pos.append((bx,by,s,t,ic))
    return pos
def fan(im,g,sel=None):
    d=ImageDraw.Draw(g); cx,cy=int(MX/U),int((MY+L(24))/U); d.ellipse([cx-16,cy-4,cx+16,cy+4],outline=GOLD,width=2)
    pos=[]; w,h=G(118),G(40)
    for i,(t,ic) in enumerate(BTN):
        side=-1 if i<3 else 1; k=i%3
        x=MX+side*(L(32)+L(14)*(1-abs(k-1)))+(-w*U if side<0 else 0)
        y=MY-L(150)+k*L(50)
        bx,by=int(x/U),int(y/U); pbox(g,bx,by,w,h,GOLD if t==sel else CREAM,r=3)
        pos.append((bx,by,w,h,t,ic))
    return pos
def fan_draw(im,pos):
    for bx,by,w,h,t,ic in pos:
        ii=uic(ic,L(24)); im.alpha_composite(ii,(bx*U+L(8),by*U+(h*U-ii.height)//2))
        txt(im,bx*U+L(38),by*U+(h*U)//2-L(10),t,15,INKC)
def radial_draw(im,pos):
    for bx,by,s,t,ic in pos:
        ii=uic(ic,L(30)); im.alpha_composite(ii,(bx*U+(s*U-ii.width)//2,by*U+(s*U-ii.height)//2-L(2)))
        ctxt(im,bx*U+s*U//2,by*U+s*U+L(2),t,12,'white',stroke=L(1.4))
def namechip(im,g):
    w=G(150); x=int(MX/U)-w//2; y=int((MY+L(34))/U)
    pbox(g,x,y,w,G(28),CREAM2,r=2)
    return lambda im: ctxt(im,MX,y*U+L(6),'阿雷・森林 ①・打怪中',12,INKC)
def s_A():
    im,g=base()
    pos=fan(im,g); nm=namechip(im,g)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i),nm])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10); fan_draw(im,pos)
    hint(im,14,150,'點他：左右各冒出 3 顆胖鈕，字寫在鈕裡')
    hint(im,14,560,'點旁邊空的地方就收起來')
    return im
def s_A2():
    im,g=base()
    pos=fan(im,g,sel='換地方')
    # 點了戰術方針：下方升起一張小卡
    y0=G(LH-TB-52)-8-G(214); pbox(g,G(14),y0,G(LW-28),G(214),CREAM)
    opts=[('森林入口','安全・獵人小屋在這'),('森林 ①','現在在這裡'),('森林 ②','有點危險・建議戰力 150'),('森林深處','很危險・精英怪出沒')]
    for i,(t,sub) in enumerate(opts): pbox(g,G(26),y0+G(36)+i*G(42),G(LW-52),G(36),GOLD if i==1 else (P('#e2d2aa') if i==3 else WHITE),r=3,shadow=1)
    def t(im):
        txt(im,L(30),y0*U+L(10),'換地方：叫他現在去別格（同一條路線）',13,SUBC)
        for i,(a,b) in enumerate(opts):
            yy=(y0+G(36)+i*G(42))*U; txt(im,L(42),yy+L(8),a,15,INKC); txt(im,L(160),yy+L(10),b,12,SUBC)
    im=finish(im,g,[hud_text,strip_text,lambda i:tab_text(i),t])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10); fan_draw(im,pos)
    hint(im,14,150,'例：點「換地方」，下面升起這條路線的格子')
    hint(im,14,180,'太危險的他可能不去（看個性、信任）')
    return im
def s_B():
    im,g=base()
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,60)))
    y0=G(LH-TB-8)-G(300); pbox(g,G(6),y0,G(LW-12),G(300),CREAM,r=4)
    head(g,HERO,G(18),y0+G(12),G(44))
    for i,(t,ic) in enumerate(BTN):
        cx=G(18)+(i%3)*G(120); cy=y0+G(70)+(i//3)*G(62)
        pbox(g,cx,cy,G(112),G(52),WHITE,r=3,shadow=1)
    def t(im):
        txt(im,L(72),y0*U+L(14),'阿雷',16,INKC); txt(im,L(72),y0*U+L(36),'森林 ①・打怪中・看起來很有精神',12,SUBC)
        for i,(tt,ic) in enumerate(BTN):
            cx=G(18)+(i%3)*G(120); cy=y0+G(70)+(i//3)*G(62)
            ii=uic(ic,L(24)); im.alpha_composite(ii,(cx*U+L(8),cy*U+L(14))); txt(im,cx*U+L(38),cy*U+L(16),tt,14,INKC)
        txt(im,L(24),(y0+G(200))*U,'下班後換成：陪他去…、聊心事、回家睡、找朋友',12,SUBC)
    im=finish(im,g,[hud_text,t,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(18),y0+G(12),G(44))
    hint(im,14,150,'點他：下面升起半高的卡片')
    return im
def s_states():
    # 不同時候冒出的鈕（甲）
    im,g=base()
    rows=[('打怪中','加油・休息・回村・換地方・方針・檔案'),('下班、閒著','陪他去…・聊心事・回家睡・找朋友・去練劍・檔案'),('在事務所','聊心事・給零用錢・拍拍肩・明天去哪・採集日・檔案'),('出任務中','加油・方針・回村（任務失敗）・檔案'),('你出門跑業務','只能看檔案；要說的話請助理傳')]
    y0=G(170); pbox(g,G(10),y0,G(LW-20),G(410),CREAM,r=4)
    def t(im):
        txt(im,L(24),y0*U+L(12),'圍著他的鈕，照他在做什麼換',15,INKC)
        for i,(a,b) in enumerate(rows):
            yy=y0*U+L(48+i*62); txt(im,L(24),yy,a,14,P('#b0704a')[:3]); txt(im,L(24),yy+L(22),b,12,INKC)
        txt(im,L(24),y0*U+L(410-50),'交情解鎖的（拍拍肩、散步、慶功宴…）',11,SUBC); txt(im,L(24),y0*U+L(410-32),'放在「在事務所」和「下班」',11,SUBC)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i),t])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(s_A()),frame(s_A2()),frame(s_states())]
titles=[('甲第三版：字改短','加油・休息・回村・換地方・方針・檔案'),('點了要再選的','例：換地方，下面升起小卡'),('不同時候冒出不同的鈕','照他在做什麼換')]
W=sum(i.width for i in ims)+L(100); H=ims[0].height+L(110)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh); x=L(20)
for im,(t1,t2) in zip(ims,titles):
    D.text((x,L(14)),t1,font=F(L(20),True),fill=INKC); D.text((x,L(44)),t2,font=F(L(14)),fill=SUBC)
    sh.alpha_composite(im,(x,L(90))); x+=im.width+L(20)
sh.convert('RGB').save('/home/claude/k4/草圖_K4-1_點勇者的選單_第三版.png'); print(sh.size)
