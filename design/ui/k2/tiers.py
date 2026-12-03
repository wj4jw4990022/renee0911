import sys
sys.argv=[sys.argv[0],sys.argv[1]]
exec(open('zones.py',encoding='utf-8').read().split('# ② 冒險準備區')[0])
from PIL import Image, ImageDraw
W,H=840,330
G0,G1,G2=290,195,100   # 地面、台地、山丘 的地面高度
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
# 背景：天空、遠山（視差）
for y in range(H): d.line([0,y,W,y],fill=(int(175+40*y/H),int(215+20*y/H),240,255))
d.polygon([(0,150),(90,70),(170,120),(260,50),(360,110),(470,40),(580,105),(680,60),(820,120),(820,330),(0,330)],fill=hx('#a9c4d8'))
d.polygon([(0,190),(120,130),(230,170),(330,120),(450,160),(560,125),(700,165),(820,140),(820,330),(0,330)],fill=hx('#9cc08a'))
def plat(x0,x1,y,depth,wall='#8a8f99'):
    import random; random.seed(x0+y)
    d.rectangle([x0,y,x1,y+depth],fill=hx('#a88660'))
    d.rectangle([x0,y+depth//2,x1,y+depth],fill=hx('#9a7854'))
    for _ in range((x1-x0)*depth//500):
        rx=random.randint(x0,x1-8); ry=random.randint(y+10,y+depth-8); d.ellipse([rx,ry,rx+7,ry+5],fill=hx('#8c7b6a'),outline=hx('#6e5f50'))
    d.rectangle([x0,y,x1,y+6],fill=hx('#6fae4e')); d.line([x0,y,x1,y],fill=EDGE)
    for xx in range(x0,x1,9): d.polygon([(xx,y+6),(xx+4,y+11),(xx+8,y+6)],fill=hx('#6fae4e'))
    d.line([x1,y,x1,y+depth],fill=hx('#7d5f42'),width=2); d.line([x0,y,x0,y+depth],fill=hx('#7d5f42'),width=2)
# 山丘（上層）左邊
plat(0,330,G2,G1-G2+8)
# 台地（中層）兩塊：左＝住宅區、右＝冒險準備區
plat(0,400,G1,G0-G1+8)
plat(470,760,G1,G0-G1+8)
# 地面
d.rectangle([0,G0,W,H],fill=hx('#8fc06a')); d.rectangle([0,G0,W,G0+12],fill=hx('#d8b884')); d.line([0,G0,W,G0],fill=hx('#b08a55'))
# 石階
def stairs(x,y_top,y_bot,dirn=1,n=8):
    h=(y_bot-y_top)/n
    for i in range(n):
        xx=x+dirn*i*6; yy=y_top+i*h
        d.rectangle([min(xx,xx+dirn*14),yy,max(xx,xx+dirn*14),yy+h],fill=hx('#c9c2b0'),outline=EDGE)
stairs(402,G1,G0,1)        # 地面 ↔ 住宅區（右側往下）
stairs(762,G1,G0,1,7)      # 地面 ↔ 冒險準備區（右端往下到村口旁）
stairs(332,G2,G1,1)        # 住宅區 ↔ 山丘
# 斜坡上的鬥技場：放在山丘邊緣
def put(name,x,yg,scale=1.0,flip=False):
    b=bld(name) if name in A['bld'] else name
    if scale!=1: b=b.resize((int(b.width*scale),int(b.height*scale)),Image.NEAREST)
    if flip: b=b.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(b,(int(x),int(yg-b.height+3))); return b.width
L=[]  # 標籤 (x中心, y, 文字)
def P(name,x,yg,lab,sc=1.0):
    w=put(name,x,yg,sc); L.append((x+w/2,yg,lab)); return w
# 上層 山丘
im.alpha_composite(graveyard(),(10,G2-18)); L.append((32,G2,'墓園'))
im.alpha_composite(monument(),(62,G2-42)); L.append((75,G2,'紀念碑'))
P('mayor',100,G2,'村長家',.9)
P('temple',165,G2,'神殿',.95)
P('arena',245,G2,'鬥技場',.85)
# 中層 左：住宅區
im.alpha_composite(wild('field').crop((0,0,40,35)).resize((32,28)),(6,G1-26)); L.append((22,G1,'菜園'))
P('house_0',44,G1,'民宅',.8)
im.alpha_composite(well(),(84,G1-24)); L.append((95,G1,'水井'))
P('house_2',110,G1,'民宅',.8)
im.alpha_composite(line_clothes(),(150,G1-22)); L.append((170,G1,'晒衣繩'))
P('house_3',196,G1,'民宅',.8)
P('home_0',240,G1,'空房',.9)
P('home_1',350,G1,'勇者的家',.85)
# 中層 右：冒險準備區
P('guild',478,G1,'冒險者公會',.85)
im.alpha_composite(board(),(532,G1-20))
P('smith',556,G1,'鐵匠鋪',.85)
im.alpha_composite(tailor().resize((33,32),Image.NEAREST),(598,G1-30)); L.append((614,G1,'裁縫店'))
P('shop_0',636,G1,'商店',.8)
P('clinic',676,G1,'診所',.85)
im.alpha_composite(dummy(),(714,G1-15))
# 地面：大街
P('inn',6,G0,'旅館',.85)
P('tavern',52,G0,'酒館',.85)
P('stage',104,G0,'廣場',.85)
P('office_4',176,G0,'你的事務所',.9)
# 樹、間隔
for x,y in [(255,G0),(445,G0),(300,G2),(455,G1+2),(740,G1)]:
    im.alpha_composite(wild('tree'),(x,y-30))
P('stable',508,G0,'馬廄',.85)
P('station',560,G0,'驛馬車站',.85)
d.ellipse([628,G0+2,668,G0+12],fill=hx('#5b8fd0'),outline=EDGE); L.append((648,G0+4,'池塘'))
P('gate',690,G0,'村口',.85)
d.text((800,G0-14),'→草原',fill=EDGE)
# 前景（最靠鏡頭，半遮）
for x in range(0,W,46):
    im.alpha_composite(wild('bush').resize((22,22)),(x+8,H-20))
d.line([0,H-8,W,H-8],fill=hx('#6b4423'),width=2)
for x in range(0,W,10): d.line([x,H-16,x,H-6],fill=hx('#6b4423'))
# 勇者（走石階）
person(d,418,G1+44,'#3f6ea0')
S=2; big=im.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(big)
for x,y,t in L:
    tw=D.textlength(t,font=F(17)); X=x*S; Y=(y+4)*S
    D.rounded_rectangle([X-tw/2-5,Y,X+tw/2+5,Y+24],radius=6,fill=(74,47,27,230)); D.text((X-tw/2,Y+1),t,font=F(17),fill=(255,255,255))
# 層名
for y,t in [(G2,'上層：山丘'),(G1,'中層：台地'),(G0,'下層：大街')]:
    D.rounded_rectangle([W*S-176,y*S-60,W*S-6,y*S-30],radius=8,fill=(168,53,47)); D.text((W*S-168,y*S-58),t,font=F(19),fill='white')
for x,y,t in [(408,(G1+G0)/2,'石階'),(770,(G1+G0)/2,'石階'),(338,(G2+G1)/2,'石階')]:
    D.text((x*S+30,y*S-10),t,font=F(17),fill=EDGE)
# 手機畫面框
fx,fy,fw,fh=150,90,140,215
D.rectangle([fx*S,fy*S,(fx+fw)*S,(fy+fh)*S],outline=(168,53,47),width=5)
D.rounded_rectangle([fx*S,fy*S-34,fx*S+238,fy*S-4],radius=6,fill=(168,53,47)); D.text((fx*S+8,fy*S-32),'手機一個畫面大約這麼多',font=F(17),fill='white')
big.save('tiers.png'); print(big.size)
