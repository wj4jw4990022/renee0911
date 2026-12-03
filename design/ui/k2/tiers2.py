import sys, random
exec(open('zones.py',encoding='utf-8').read().split('# ② 冒險準備區')[0])
from PIL import Image, ImageDraw
W,H=860,340
G0,G1,G2=300,205,115
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
for y in range(H): d.line([0,y,W,y],fill=(int(178+40*y/H),int(214+22*y/H),240,255))
# 遠山、雲
d.polygon([(0,140),(110,60),(210,110),(320,40),(450,105),(560,50),(690,100),(860,55),(860,340),(0,340)],fill=hx('#b4cbe0'))
for cx,cy in [(120,30),(420,22),(700,34)]:
    for dx,r in [(0,10),(12,13),(26,9)]: d.ellipse([cx+dx-r,cy-r,cx+dx+r,cy+r],fill=(255,255,255,220))
# 後面的森林（填滿上方空白）
random.seed(3)
def tree(x,y,sc=1.0,fade=0):
    t=wild('tree');
    if sc!=1: t=t.resize((int(t.width*sc),int(t.height*sc)),Image.NEAREST)
    if fade:
        a=t.split()[3]; ov=Image.new('RGBA',t.size,(170,200,190,255)); t=Image.blend(t,ov,fade); t.putalpha(a)
    im.alpha_composite(t,(int(x),int(y-t.height)))
for x in range(300,W,13): tree(x+random.randint(-3,3),G1-8+random.randint(-6,4),1.1,.45)
for x in range(0,330,14): tree(x+random.randint(-3,3),G2-4+random.randint(-5,3),1.0,.5)
# 地形：用多邊形畫連續的坡
def land(poly,top_col='#6fae4e'):
    d.polygon(poly,fill=hx('#a88660'))
def edge_grass(pts):
    d.line(pts,fill=hx('#6fae4e'),width=6); d.line(pts,fill=EDGE,width=1)
# 中層台地：0~600 平，600~700 緩坡下到大街
mid=[(0,G1),(600,G1),(700,G0),(0,G0)]
land(mid)
# 上層山丘：0~280 平，280~350 緩坡下到台地
top=[(0,G2),(280,G2),(350,G1),(0,G1)]
land(top)
# 土坡上的石頭、陰影
for _ in range(90):
    x=random.randint(0,690); y=random.randint(G1+10,G0-6)
    if x>600 and y< G1+(x-600)*(G0-G1)/100+4: continue
    d.ellipse([x,y,x+6,y+4],fill=hx('#8c7b6a'))
for _ in range(40):
    x=random.randint(0,340); y=random.randint(G2+10,G1-6)
    if x>280 and y< G2+(x-280)*(G1-G2)/70+4: continue
    d.ellipse([x,y,x+6,y+4],fill=hx('#8c7b6a'))
for _ in range(260):
    x=random.randint(0,695); y=random.randint(G2+6,G0-4)
    inside=(y>G1 and (x<600 or y> G1+(x-600)*(G0-G1)/100+3)) or (y>G2 and y<G1 and (x<280 or y> G2+(x-280)*(G1-G2)/70+3))
    if inside: d.polygon([(x,y+4),(x+2,y),(x+4,y+4)],fill=hx('#7fa85a'))
for x,y in [(40,G0-6),(140,G0-30),(230,G1+20),(520,G0-30),(60,G1-0+30),(190,G2+40),(330,G1+50)]:
    im.alpha_composite(wild('bush'),(x,y-14))
edge_grass([(0,G1),(600,G1),(700,G0)])
edge_grass([(0,G2),(280,G2),(350,G1)])
# 瀑布：從山丘邊流下，經過台地，到大街的池塘
d.rectangle([258,G2+2,268,G1],fill=hx('#7fb8e8')); d.line([260,G2+4,260,G1],fill=(255,255,255),width=1)
d.rectangle([255,G1,275,G1+4],fill=hx('#7fb8e8'))
d.rectangle([292,G1+2,300,G0-2],fill=hx('#7fb8e8')); d.line([294,G1+4,294,G0],fill=(255,255,255))
d.line([268,G1+2,296,G1+2],fill=hx('#7fb8e8'),width=3)
# 地面
d.rectangle([0,G0,W,H],fill=hx('#8fc06a')); d.rectangle([0,G0,W,G0+12],fill=hx('#d8b884')); d.line([0,G0,W,G0],fill=hx('#b08a55'))
d.ellipse([276,G0-2,330,G0+12],fill=hx('#5b8fd0'),outline=EDGE)
# 小橋（台地上跨過溪）
d.rectangle([262,G1-3,282,G1+1],fill=hx('#a0683a'),outline=EDGE)
# 石階：勇者的家下面切進土坡 → 大街；坡上自然小路
def steps(x,y0,y1,n,dx):
    h=(y1-y0)/n
    for i in range(n):
        xx=x+i*dx; yy=y0+i*h; d.rectangle([xx,yy,xx+14,yy+h],fill=hx('#c9c2b0'),outline=EDGE)
steps(398,G1,G0,8,5)
# 緩坡上的小路（踏石）
for i in range(9): x=600+i*11; y=G1+i*(G0-G1)/9+3; d.ellipse([x,y,x+9,y+4],fill=hx('#d8b884'),outline=hx('#b08a55'))
for i in range(7): x=282+i*10; y=G2+i*(G1-G2)/7+3; d.ellipse([x,y,x+9,y+4],fill=hx('#d8b884'),outline=hx('#b08a55'))
L=[]
def P(name,x,yg,lab,sc=1.0):
    b=bld(name)
    if sc!=1: b=b.resize((int(b.width*sc),int(b.height*sc)),Image.NEAREST)
    im.alpha_composite(b,(int(x),int(yg-b.height+3))); L.append((x+b.width/2,yg,lab)); return b.width
def O(img,x,yg,lab=None):
    im.alpha_composite(img,(int(x),int(yg-img.height+2)))
    if lab: L.append((x+img.width/2,yg,lab))
# 上層
O(graveyard(),8,G2,'墓園'); O(monument(),58,G2,'紀念碑'); P('mayor',92,G2,'村長家',.85); P('temple',146,G2,'神殿',.9); P('arena',200,G2,'鬥技場',.8)
# 中層：住宅區（左）
O(wild('field').crop((0,0,40,35)).resize((30,26)),4,G1,'菜園'); P('house_0',38,G1,'民宅',.75); O(well(),74,G1,'水井'); P('house_2',98,G1,'民宅',.75)
O(line_clothes(),134,G1,'晒衣繩'); P('house_3',176,G1,'民宅',.75); P('home_0',212,G1,'空房',.85)
tree(246,G1+2,1.0)
P('home_1',306,G1,'勇者的家',.85)
tree(352,G1+2,1.1)
# 中層：冒險準備區（右）
P('guild',372,G1,'冒險者公會',.8); O(board(),424,G1); P('smith',446,G1,'鐵匠鋪',.8); O(tailor().resize((31,31),Image.NEAREST),486,G1,'裁縫店')
P('shop_0',520,G1,'商店',.75); P('clinic',556,G1,'診所',.8); O(dummy(),594,G1)
# 大街
P('inn',6,G0,'旅館',.85); P('tavern',50,G0,'酒館',.85); P('stage',98,G0,'廣場',.8); P('office_4',168,G0,'你的事務所',.9)
L.append((303,G0+6,'池塘（瀑布下）'))
tree(345,G0+1,1.0); tree(440,G0+1,1.1)
P('stable',470,G0,'馬廄',.85); P('station',525,G0,'驛馬車站',.85); tree(640,G0+1,1.0); P('gate',720,G0,'村口',.85)
d.text((806,G0-14),'→草原',fill=EDGE)
# 前景
for x in range(-10,W,40): im.alpha_composite(wild('bush').resize((24,24)),(x+random.randint(0,10),H-22))
d.line([0,H-9,W,H-9],fill=hx('#6b4423'),width=2)
for x in range(0,W,10): d.line([x,H-17,x,H-7],fill=hx('#6b4423'))
person(d,408,G1+40,'#3f6ea0')
S=2; big=im.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(big)
for x,y,t in L:
    tw=D.textlength(t,font=F(17)); X=x*S; Y=(y+4)*S
    D.rounded_rectangle([X-tw/2-5,Y,X+tw/2+5,Y+24],radius=6,fill=(74,47,27,230)); D.text((X-tw/2,Y+1),t,font=F(17),fill=(255,255,255))
for y,t in [(G2,'上層：山丘'),(G1,'中層：台地'),(G0,'下層：大街')]:
    D.rounded_rectangle([W*S-170,y*S-60,W*S-6,y*S-30],radius=8,fill=(168,53,47)); D.text((W*S-162,y*S-58),t,font=F(19),fill='white')
for x,y,t in [(420,(G1+G0)/2,'石階'),(655,(G1+G0)/2-14,'緩坡小路'),(318,(G2+G1)/2-8,'緩坡小路'),(240,(G2+G1)/2+6,'瀑布')]:
    tw=D.textlength(t,font=F(16)); D.rounded_rectangle([x*S-4,y*S-2,x*S+tw+4,y*S+22],radius=5,fill=(255,250,240,230)); D.text((x*S,y*S),t,font=F(16),fill=EDGE)
fx,fy,fw,fh=150,95,140,215
D.rectangle([fx*S,fy*S,(fx+fw)*S,(fy+fh)*S],outline=(168,53,47),width=5)
D.rounded_rectangle([fx*S,fy*S-34,fx*S+238,fy*S-4],radius=6,fill=(168,53,47)); D.text((fx*S+8,fy*S-32),'手機一個畫面大約這麼多',font=F(17),fill='white')
big.save('tiers2.png'); print(big.size)
