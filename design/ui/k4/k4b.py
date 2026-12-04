# 平常畫面上，對話出現在哪：小事（泡泡＋選項，不暫停）／大事（劇場式，K3 已定）
SRC=open('/home/claude/k4/k4a.py',encoding='utf-8').read()
exec(SRC[:SRC.index("# ===== 一、平常")])
def smalltalk():
    im=mapbg(); chrome(im); hud(im)
    D=ImageDraw.Draw(im)
    # 他頭上的泡泡（蓋掉地圖上原本的「…」）
    hx,hy=OW/2+L(4),OH*0.56-L(22)
    lines=['老闆，今天蘑菇怪','特別多耶！']; f=F(L(15))
    w=max(D.textlength(l,font=f) for l in lines)+L(28); h=len(lines)*L(23)+L(18)
    x0=hx-w/2; y0=hy-h-L(14)
    shadowbox(im,[x0,y0,x0+w,y0+h],L(16),(255,255,255,250),blur=10,off=4,sa=90)
    D=ImageDraw.Draw(im); D.polygon([(hx-L(9),y0+h-1),(hx+L(9),y0+h-1),(hx,y0+h+L(11))],fill=(255,255,255,250))
    for i,l in enumerate(lines): D.text((x0+L(14),y0+L(9)+i*L(23)),l,font=f,fill=INK)
    # 選項：從書籤上方浮起（蓋住回村子／小地圖那兩顆），字置中
    opts=['小心別受傷','多打幾隻，晚上請你吃烤蘑菇','（不說話）']
    y=L(LH-86-12-3*48)
    for i,t in enumerate(opts):
        yy=y+i*L(48)
        shadowbox(im,[L(24),yy,L(LW-24),yy+L(40)],L(20),(28,18,14,215),blur=8,off=3,sa=80,outline=(250,200,70,200) if i==0 else (255,255,255,70),w=3)
        D=ImageDraw.Draw(im); ctext(D,L(LW/2),yy+L(8),t,F(L(15)),'white' if i<2 else (255,255,255,170))
    # 不理會：選項上緣一條慢慢變短的線
    D.rounded_rectangle([L(40),y-L(12),L(LW-40),y-L(8)],radius=L(2),fill=(255,255,255,60)); D.rounded_rectangle([L(40),y-L(12),L(40+190),y-L(8)],radius=L(2),fill=(250,200,70,230))
    tabbar(im)
    hint(im,14,150,'遊戲不暫停，他照樣在打怪')
    hint(im,150,346,'他的話：泡泡冒在他頭上')
    hint(im,14,566,'沒回的話，金色這條跑完就自己收起來')
    hint(im,14,538,'你的回答：從書籤上方浮起來（暫時蓋住回村子／小地圖）')
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
small=frame(smalltalk())
big=Image.open('/home/claude/k3new/草圖_K3_螢幕大小.png').convert('RGBA')
big=big.crop((L(20),L(100),L(20)+small.width,L(100)+small.height))
ims=[small,big]
titles=[('小事：泡泡＋選項（不暫停）','路上、村子裡隨口聊，他頭上冒泡泡'),('大事：劇場式（K3 已定）','他來事務所找你，畫面暫停、資訊列書籤收起')]
W=sum(i.width for i in ims)+L(60); H=ims[0].height+L(90)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh); x=L(20)
for im,(t1,t2) in zip(ims,titles):
    D.text((x,L(12)),t1,font=F(L(20),True),fill=INK); D.text((x,L(42)),t2,font=F(L(14)),fill=SUB)
    sh.alpha_composite(im,(x,L(76))); x+=im.width+L(20)
sh.convert('RGB').save('草圖_K4-0_對話出現在哪.png'); print(sh.size)
