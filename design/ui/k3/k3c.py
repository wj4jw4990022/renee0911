# K3 大事第三版：現代遊戲對話（資訊列和書籤收起、鏡頭推近、字和選項浮在畫面上）
exec(open('base.py').read())
import math
PAL=[hx(c) for c in A['pal']]
OUT=hx('#3f2631')
# ---------- 場景（畫素單位）----------
of=room('bg_office')
SW,SH=112,214
sc=Image.new('RGBA',(SW,SH),(236,222,190,255)); d=ImageDraw.Draw(sc)
RX,RY=6,40
# 地板：取房間左下沒有桌子的地方，往下鋪滿
tile=of.crop((0,44,40,54))
for y in range(RY+44,SH,10):
    for x in range(-40,SW,40): sc.alpha_composite(tile,(x+((y//10)%2)*20,y))
# 牆腳線延伸到兩側
band=of.crop((0,40,1,44))
for x in range(SW): sc.alpha_composite(band,(x,RY+40))
sc.alpha_composite(of,(RX,RY))
# 天花板橫樑、兩側柱子
d.rectangle([0,0,SW,7],fill=hx('#784e2c')); d.line([0,7,SW,7],fill=OUT); d.line([0,3,SW,3],fill=hx('#5e3c22'))
for x in (1,SW-6):
    d.rectangle([x,0,x+4,RY+44],fill=hx('#b07848'),outline=OUT)
# 吊燈兩盞
for lx in (34,80):
    d.line([lx,8,lx,18],fill=OUT); d.polygon([(lx-5,24),(lx+5,24),(lx+3,18),(lx-3,18)],fill=hx('#c89628'),outline=OUT); d.rectangle([lx-2,24,lx+2,26],fill=hx('#fff8c8'))
# 地毯
ry=RY+66
d.rectangle([22,ry,90,ry+26],fill=hx('#a02830'),outline=OUT); d.rectangle([25,ry+3,87,ry+23],outline=hx('#fac846'))
for x in range(28,86,6): d.point((x,ry+13),fill=hx('#fac846'))
# 盆栽
px0=96; d.rectangle([px0,RY+38,px0+8,RY+47],fill=hx('#b0704a'),outline=OUT)
for (a,b) in [(-3,-12),(2,-15),(7,-11),(0,-8),(5,-6)]: d.ellipse([px0+a,RY+38+b,px0+a+6,RY+38+b+7],fill=hx('#78be60'),outline=OUT)
# 人物：你（經紀人）在左、他在右，面對面
FY=RY+82
def put(im,s,x,yfoot): im.alpha_composite(s,(x,yfoot-s.height))
# 腳下影子
for x in (38,58): d.ellipse([x+2,FY-2,x+14,FY+1],fill=(80,30,30,120))
put(sc,AG,38,FY); put(sc,HERO.transpose(Image.FLIP_LEFT_RIGHT),58,FY)
# ---------- 手機畫面（邏輯 393×852，輸出 2 倍）----------
LW,LH=393,852; Z=2; OW,OH=LW*Z,LH*Z
K=8  # 每個畫素在輸出上 8 點（＝邏輯 4 點）
vw,vh=OW/K,OH/K
def scene_shot(cx,cy,dim=0.0):
    x0=int(cx-vw/2); y0=int(cy-vh*0.42)
    im=sc.crop((x0,y0,x0+math.ceil(vw)+1,y0+math.ceil(vh)+1)).resize(((math.ceil(vw)+1)*K,(math.ceil(vh)+1)*K),Image.NEAREST).crop((0,0,OW,OH))
    # 吊燈的暖光、四周暗角
    glow=Image.new('RGBA',(OW,OH),(0,0,0,0)); g=ImageDraw.Draw(glow)
    for lx in (34,80):
        gx=(lx-x0)*K; gy=(25-y0)*K
        for r in range(260,0,-20): g.ellipse([gx-r,gy-r*0.7,gx+r,gy+r*0.7],fill=(255,220,140,6))
    im.alpha_composite(glow)
    vig=Image.new('L',(OW,OH),0); v=ImageDraw.Draw(vig)
    for i in range(60):
        a=int(150*(1-i/60)**2); v.rectangle([i*6,i*9,OW-i*6,OH-i*9],outline=a,width=7)
    im.alpha_composite(Image.new('RGBA',(OW,OH),(20,10,10,255)),(0,0)) if False else None
    dark=Image.new('RGBA',(OW,OH),(25,14,12,255)); dark.putalpha(vig.filter(ImageFilter.GaussianBlur(30)))
    im.alpha_composite(dark)
    return im,(x0,y0)
def L(v): return int(v*Z)
def toS(ax,ay,org): return (ax-org[0])*K,(ay-org[1])*K
def grad(im,y_from,y_to,col,a0,a1):
    ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); o=ImageDraw.Draw(ov)
    for y in range(y_from,min(y_to,OH)):
        t=(y-y_from)/max(1,(y_to-y_from)); o.line([0,y,OW,y],fill=col+(int(a0+(a1-a0)*t),))
    im.alpha_composite(ov)
def shadowbox(im,box,r,fill,blur=14,off=6,sa=110):
    sh=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([box[0],box[1]+off,box[2],box[3]+off],radius=r,fill=(0,0,0,sa))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(ov).rounded_rectangle(box,radius=r,fill=fill); im.alpha_composite(ov)
def phone_chrome(im):
    D=ImageDraw.Draw(im)
    D.rounded_rectangle([L(LW/2-62),L(11),L(LW/2+62),L(48)],radius=L(19),fill=(0,0,0,255))
    D.text((L(42),L(16)),'12:17',font=F(L(16),True),fill='white')
    D.rounded_rectangle([L(LW-58),L(21),L(LW-32),L(33)],radius=L(4),outline=(255,255,255,200),width=L(1.3)); D.rectangle([L(LW-56),L(23),L(LW-38),L(31)],fill='white')
def topbar(im,topic):
    D=ImageDraw.Draw(im)
    grad(im,0,L(140),(15,8,6),150,0)
    D=ImageDraw.Draw(im)
    # 左上：話題小標
    D.text((L(18),L(62)),'事務所・大事',font=F(L(11)),fill=(255,220,150,230))
    D.text((L(18),L(78)),topic,font=F(L(17),True),fill='white')
    # 右上：圓形小按鈕
    for i,(ic,lb) in enumerate([('≡','紀錄'),('◷','晚點再談')]):
        cx=L(LW-36-i*58); cy=L(80)
        ov=Image.new('RGBA',(OW,OH),(0,0,0,0)); ImageDraw.Draw(ov).ellipse([cx-L(19),cy-L(19),cx+L(19),cy+L(19)],fill=(20,12,10,140),outline=(255,255,255,90),width=2); im.alpha_composite(ov)
        D=ImageDraw.Draw(im)
        if ic=='≡':
            for k in (-6,0,6): D.line([cx-L(8),cy+L(k),cx+L(8),cy+L(k)],fill='white',width=L(1.6))
        else:
            D.arc([cx-L(9),cy-L(9),cx+L(9),cy+L(9)],start=0,end=360,fill='white',width=L(1.6)); D.line([cx,cy,cx,cy-L(6)],fill='white',width=L(1.6)); D.line([cx,cy,cx+L(5),cy+L(3)],fill='white',width=L(1.6))
        D.text((cx-D.textlength(lb,font=F(L(10)))/2,cy+L(21)),lb,font=F(L(10)),fill=(255,255,255,220))
def hint(im,x,y,t):
    D=ImageDraw.Draw(im); tw=D.textlength(t,font=F(L(11)))
    D.rounded_rectangle([L(x),L(y),L(x)+tw+L(14),L(y+22)],radius=L(6),fill=(200,60,60,235)); D.text((L(x+7),L(y+3)),t,font=F(L(11)),fill='white')
LINE=['王都那邊有人找我，說要給我兩倍的抽成。','我想先聽你怎麼說。']
OPTS=[('放手','你想去的話，我不會攔你'),('加碼','他們給得起，我們也給得起'),('念舊','你忘了是誰把你從草原帶出來的？')]
def wrap(D,txt,w,f):
    out=[];cur=''
    for ch in txt:
        if D.textlength(cur+ch,font=f)>w: out.append(cur);cur=ch
        else: cur+=ch
    return out+[cur]
# ===== 甲：劇場式（下方漸層字幕＋右側浮出選項）=====
def mockA():
    im,org=scene_shot(57,120); phone_chrome(im); topbar(im,'想談挖角的事')
    hx_,hy=toS(66,FY-16,org)
    # 說話的人頭上小小的表情
    e=emo('認真',0); e=e.resize((e.width*5,e.height*5),Image.NEAREST); im.alpha_composite(e,(int(hx_-e.width/2),int(hy-e.height-12)))
    grad(im,L(470),L(560),(18,10,8),0,170); grad(im,L(560),OH,(18,10,8),170,235)
    D=ImageDraw.Draw(im)
    # 選項：靠右浮起的長條
    oy=L(478)
    for i,(tag,t) in enumerate(OPTS):
        y=oy+i*L(50); x0=L(56); x1=L(LW-14)
        shadowbox(im,[x0,y,x1,y+L(42)],L(21),(30,18,14,215),blur=10,off=4,sa=90)
        D=ImageDraw.Draw(im)
        D.rounded_rectangle([x0,y,x1,y+L(42)],radius=L(21),outline=(250,200,70,200) if i==0 else (255,255,255,70),width=3)
        D.ellipse([x0+L(10),y+L(9),x0+L(34),y+L(33)],fill=(250,200,70,255)); D.text((x0+L(22)-D.textlength('◆',font=F(L(11)))/2,y+L(12)),'◆',font=F(L(11)),fill=(60,35,20))
        D.text((x0+L(44),y+L(5)),tag,font=F(L(10)),fill=(250,200,70,255))
        D.text((x0+L(44),y+L(17)),t,font=F(L(14)),fill='white')
    y=oy+3*L(50); D.text((L(LW-14)-D.textlength('（不說話）',font=F(L(13))),y+L(2)),'（不說話）',font=F(L(13)),fill=(255,255,255,170))
    # 名字＋這一句（下方字幕）
    ny=L(694)
    D.text((L(24),ny),'阿雷',font=F(L(18),True),fill=(250,200,70))
    D.text((L(24)+D.textlength('阿雷',font=F(L(18),True))+L(10),ny+L(5)),'信任 高・有點緊張',font=F(L(11)),fill=(255,255,255,170))
    D.line([L(24),ny+L(30),L(140),ny+L(30)],fill=(250,200,70,160),width=2)
    for i,l in enumerate(wrap(D,''.join(LINE),L(LW-48),F(L(17)))): D.text((L(24),ny+L(40)+i*L(27)),l,font=F(L(17)),fill='white')
    hint(im,10,160,'資訊列、底部書籤收起；鏡頭推近你們兩個')
    hint(im,70,434,'輪到你：選項從右邊浮出，蓋在畫面上')
    hint(im,10,662,'他說的話：下方字幕，點一下換下一句')
    return im
# ===== 乙：泡泡式（頭上泡泡＋下方浮起的選項卡）=====
def bubble(im,cx,bottom,lines,name=None,mine=False,maxw=None):
    D=ImageDraw.Draw(im); f=F(L(15))
    w=max(D.textlength(l,font=f) for l in lines)+L(28); h=len(lines)*L(23)+L(20)+(L(16) if name else 0)
    x0=max(L(12),min(cx-w/2,OW-L(12)-w)); y0=bottom-h-L(12)
    fill=(255,244,214,250) if mine else (255,255,255,250)
    shadowbox(im,[x0,y0,x0+w,y0+h],L(16),fill,blur=12,off=5,sa=100)
    D=ImageDraw.Draw(im)
    D.polygon([(cx-L(9),y0+h-1),(cx+L(9),y0+h-1),(cx,y0+h+L(11))],fill=fill)
    ty=y0+L(10)
    if name: D.text((x0+L(14),ty-L(2)),name,font=F(L(11),True),fill=(176,112,72)); ty+=L(16)
    for i,l in enumerate(lines): D.text((x0+L(14),ty+i*L(23)),l,font=f,fill=(63,38,49))
def mockB():
    im,org=scene_shot(57,120); phone_chrome(im); topbar(im,'想談挖角的事')
    hx_,hy=toS(66,FY-16,org); ax,ay=toS(46,FY-16,org)
    bubble(im,hx_,hy-L(4),['王都那邊有人找我，','說要給我兩倍的抽成。','我想先聽你怎麼說。'],name='阿雷・有點緊張')
    # 下方選項卡（毛玻璃感）
    top=L(560)
    reg=im.crop((0,top,OW,OH)).filter(ImageFilter.GaussianBlur(18))
    card=Image.new('RGBA',(OW,OH-top),(0,0,0,0)); m=Image.new('L',card.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(26),fill=255)
    tint=Image.new('RGBA',card.size,(255,246,228,200)); reg.alpha_composite(tint); card.paste(reg,(0,0),m)
    im.alpha_composite(card,(0,top))
    D=ImageDraw.Draw(im)
    D.rounded_rectangle([L(LW/2-20),top+L(8),L(LW/2+20),top+L(12)],radius=4,fill=(176,140,110))
    D.text((L(20),top+L(20)),'你要怎麼回？',font=F(L(13)),fill=(120,90,60))
    for i,(tag,t) in enumerate(OPTS):
        y=top+L(44)+i*L(56); x0=L(16); x1=L(LW-16)
        shadowbox(im,[x0,y,x1,y+L(48)],L(14),(255,255,255,255),blur=8,off=3,sa=50)
        D=ImageDraw.Draw(im)
        tc={'放手':(92,160,232),'加碼':(200,150,40),'念舊':(200,90,140)}[tag]
        D.rounded_rectangle([x0+L(10),y+L(13),x0+L(52),y+L(35)],radius=L(11),fill=tc+(255,)); D.text((x0+L(31)-D.textlength(tag,font=F(L(12),True))/2,y+L(15)),tag,font=F(L(12),True),fill='white')
        D.text((x0+L(62),y+L(12)),t,font=F(L(15)),fill=(63,38,49))
    y=top+L(44)+3*L(56)+L(4)
    D.text((OW/2-D.textlength('（不說話）',font=F(L(13)))/2,y),'（不說話）',font=F(L(13)),fill=(140,110,80))
    hint(im,10,160,'資訊列、底部書籤收起；鏡頭推近你們兩個')
    hint(im,200,362,'只留最新一句；前面的話看右上「紀錄」')
    hint(im,10,532,'輪到你：選項卡從下面滑上來')
    return im
a=mockA(); b=mockB()
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
fa,fb=frame(a),frame(b)
sheet=Image.new('RGBA',(fa.width*2+L(60),fa.height+L(70)),(250,246,236,255)); D=ImageDraw.Draw(sheet)
D.text((L(20),L(14)),'甲、劇場式：下方字幕＋右側浮出選項（推薦）',font=F(L(20),True),fill=(63,38,49))
D.text((fa.width+L(40),L(14)),'乙、泡泡式：頭上泡泡＋下方選項卡',font=F(L(20),True),fill=(63,38,49))
sheet.alpha_composite(fa,(L(20),L(54))); sheet.alpha_composite(fb,(fa.width+L(40),L(54)))
sheet=sheet.resize((sheet.width//2*1,sheet.height//2*1),Image.LANCZOS) if False else sheet
sheet.convert('RGB').save('草圖_K3_大事_第三版_現代.png'); print(sheet.size)
