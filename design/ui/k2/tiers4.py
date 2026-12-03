import sys, random
exec(open('zones.py',encoding='utf-8').read().split('# ② 冒險準備區')[0])
from PIL import Image, ImageDraw
OUT=hx('#3f2631')
def front(w,h,wall,roof,floors=1,door=True,win=2,chim=False,sign=None,awn=None,flag=False,trim=None):
    rh=max(10,int(w*0.32)); W_=w+8; H_=h+rh+(10 if chim else 0)+(10 if flag else 0)
    im=Image.new('RGBA',(W_,H_),(0,0,0,0)); d=ImageDraw.Draw(im)
    top=H_-h
    d.rectangle([4,top,4+w-1,H_-1],fill=hx(wall),outline=OUT)
    if trim: d.rectangle([4,top,4+w-1,top+2],fill=hx(trim)); d.rectangle([4,H_-4,4+w-1,H_-1],fill=hx(trim),outline=OUT)
    # 屋頂（梯形，左右出簷）
    d.polygon([(0,top+1),(W_-1,top+1),(W_-1-rh*0.9,top-rh),(rh*0.9,top-rh)],fill=hx(roof),outline=OUT)
    for yy in range(top-rh+4,top,4): d.line([rh*0.9*(1-(yy-(top-rh))/rh)+2,yy,W_-3-rh*0.9*(1-(yy-(top-rh))/rh),yy],fill=tuple(max(0,c-25) for c in hx(roof)[:3])+(255,))
    if chim: cx=int(W_*0.72); d.rectangle([cx,top-rh-8,cx+5,top-rh+4],fill=hx('#9a6b4a'),outline=OUT)
    if flag: fx=W_//2; d.line([fx,top-rh-12,fx,top-rh],fill=OUT); d.polygon([(fx+1,top-rh-12),(fx+9,top-rh-9),(fx+1,top-rh-6)],fill=hx('#c9473b'),outline=OUT)
    fh=h//floors
    for f in range(floors):
        y0=top+f*fh+5
        n=win
        for i in range(n):
            if f==floors-1 and door and i==n//2 and n%2==1: continue
            x=4+int((i+1)*w/(n+1))-4; d.rectangle([x,y0,x+7,y0+7],fill=hx('#8cc0e0'),outline=OUT); d.line([x+4,y0,x+4,y0+7],fill=OUT)
    if door: dx=4+w//2-5; d.rectangle([dx,H_-15,dx+10,H_-1],fill=hx('#7a4a2a'),outline=OUT); d.point((dx+8,H_-8),fill=hx('#f2c14e'))
    if awn:
        ay=H_-19
        for i in range(0,w,6): d.rectangle([4+i,ay,4+i+5,ay+4],fill=hx(awn if (i//6)%2==0 else '#fffaf0'),outline=OUT)
    if sign:
        sx=W_-14; sy=top+fh*(floors-1)+3
        d.rectangle([sx,sy,sx+11,sy+9],fill=hx('#fff6d8'),outline=OUT); sign(d,sx,sy)
    return im
def sg_cross(d,x,y): d.rectangle([x+5,y+1,x+6,y+8],fill=hx('#d03030')); d.rectangle([x+2,y+4,x+9,y+5],fill=hx('#d03030'))
def sg_mug(d,x,y): d.rectangle([x+3,y+2,x+7,y+7],fill=hx('#f2c14e'),outline=OUT); d.line([x+8,y+3,x+9,y+5],fill=OUT)
def sg_bed(d,x,y): d.rectangle([x+2,y+5,x+9,y+7],fill=hx('#5b8fd0')); d.rectangle([x+2,y+3,x+4,y+5],fill=hx('#ffffff'))
def sg_sword(d,x,y): d.line([x+2,y+8,x+9,y+1],fill=OUT); d.line([x+3,y+5,x+6,y+8],fill=OUT)
def sg_anvil(d,x,y): d.rectangle([x+2,y+3,x+9,y+5],fill=hx('#555555')); d.rectangle([x+4,y+5,x+7,y+8],fill=hx('#555555'))
def sg_bag(d,x,y): d.ellipse([x+3,y+2,x+8,y+8],fill=hx('#c98a1c'),outline=OUT)
def sg_needle(d,x,y): d.line([x+2,y+7,x+9,y+2],fill=hx('#3f6ea0')); d.ellipse([x+5,y+4,x+8,y+7],outline=hx('#a8352f'))
def sg_star(d,x,y): d.polygon([(x+5,y+1),(x+7,y+5),(x+10,y+5),(x+7,y+7),(x+8,y+9),(x+5,y+7),(x+2,y+9),(x+3,y+7),(x+1,y+5),(x+4,y+5)],fill=hx('#f2c14e'))
def temple():
    im=front(46,40,'#efe6d2','#3f6ea0',win=2,trim='#c9a466'); T=Image.new('RGBA',(im.width,im.height+26),(0,0,0,0)); T.alpha_composite(im,(0,26)); d=ImageDraw.Draw(T)
    cx=T.width//2; d.rectangle([cx-7,8,cx+7,40],fill=hx('#efe6d2'),outline=OUT); d.polygon([(cx-10,9),(cx,-1+1),(cx+10,9)],fill=hx('#3f6ea0'),outline=OUT); d.ellipse([cx-3,14,cx+3,20],fill=hx('#f2c14e'),outline=OUT)
    return T
def arena():
    im=Image.new('RGBA',(70,34),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([0,8,69,33],fill=hx('#9aa0aa'),outline=OUT)
    for x in range(0,70,8): d.rectangle([x,4,x+4,8],fill=hx('#9aa0aa'),outline=OUT)
    for x in (10,30,50): d.rectangle([x,14,x+6,24],fill=hx('#c9473b'),outline=OUT)
    d.rectangle([29,20,40,33],fill=hx('#3b2a20'),outline=OUT)
    for x in (2,66): d.line([x,0,x,8],fill=OUT); d.polygon([(x,0),(x+6,2),(x,4)],fill=hx('#c9473b'))
    return im
def fountain():
    im=Image.new('RGBA',(48,24),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([2,14,45,23],fill=hx('#b8bcc6'),outline=OUT); d.rectangle([6,15,41,18],fill=hx('#7fb8e8'))
    d.rectangle([21,5,26,15],fill=hx('#b8bcc6'),outline=OUT); d.ellipse([17,0,30,7],fill=hx('#7fb8e8'),outline=OUT)
    return im
def gate():
    im=Image.new('RGBA',(44,44),(0,0,0,0)); d=ImageDraw.Draw(im)
    for x in (0,34): d.rectangle([x,8,x+9,43],fill=hx('#8c8c96'),outline=OUT); d.polygon([(x-1,8),(x+4,0),(x+10,8)],fill=hx('#c9473b'),outline=OUT)
    d.rectangle([9,10,34,16],fill=hx('#a0683a'),outline=OUT); return im
def stable():
    im=front(48,26,'#a0683a','#b5523b',win=0,door=False); d=ImageDraw.Draw(im)
    for x in (8,22,36): d.rectangle([x,im.height-16,x+9,im.height-1],fill=hx('#6b4423'),outline=OUT); d.line([x,im.height-16,x+9,im.height-1],fill=OUT)
    return im
G=lambda w,h,wall,roof,**k: front(w,h,wall,roof,**k)
B={
 'inn':G(40,40,'#d9b98c','#b5523b',floors=2,win=3,sign=sg_bed,chim=True),
 'tavern':G(42,32,'#a0683a','#8a5a34',win=3,sign=sg_mug,chim=True),
 'office':G(64,48,'#f3e3b8','#3f6ea0',floors=2,win=3,flag=True,trim='#e0a83a'),
 'guild':G(56,44,'#efe0c0','#3f6ea0',floors=2,win=3,sign=sg_sword,trim='#a0683a'),
 'smith':G(40,30,'#6e7280','#4a4f5a',win=1,sign=sg_anvil,chim=True),
 'tailor':G(32,28,'#f2d7c8','#5aa24f',win=1,awn='#a8352f',sign=sg_needle),
 'shop':G(34,28,'#e8d3a8','#c9473b',win=1,awn='#3f6ea0',sign=sg_bag),
 'clinic':G(36,28,'#f6f3ea','#5aa24f',win=1,sign=sg_cross),
 'house_a':G(30,24,'#d9b98c','#c9473b',win=1),'house_b':G(30,24,'#e8d3a8','#3f6ea0',win=1,chim=True),
 'house_c':G(30,24,'#c9a983','#5aa24f',win=1),'house_d':G(30,24,'#d9c4a0','#8a5a34',win=1,chim=True),
 'rent':G(28,22,'#cdbb9a','#9a7a5a',win=1),
 'home':G(36,28,'#f3e3b8','#3f6ea0',win=2,chim=True),
 'mayor':G(44,32,'#efe6d2','#3f6ea0',win=2,flag=True,trim='#c9a466'),
 'station':G(32,24,'#d9b98c','#3f6ea0',win=1,sign=sg_star),
}
W,H=1100,340
G0,G1,G2=300,228,160
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
for y in range(H): d.line([0,y,W,y],fill=(int(178+40*y/H),int(214+22*y/H),240,255))
d.polygon([(0,150),(110,80),(230,125),(360,60),(500,120),(640,70),(780,115),(930,65),(1100,110),(1100,340),(0,340)],fill=hx('#b4cbe0'))
random.seed(5)
for cx,cy in [(140,40),(470,30),(820,46)]:
    for dx,r in [(0,10),(12,13),(26,9)]: d.ellipse([cx+dx-r,cy-r,cx+dx+r,cy+r],fill=(255,255,255,220))
def tree(x,y,sc=1.0,fade=0):
    t=wild('tree')
    if sc!=1: t=t.resize((int(t.width*sc),int(t.height*sc)),Image.NEAREST)
    if fade:
        a=t.split()[3]; ov=Image.new('RGBA',t.size,(170,200,190,255)); t=Image.blend(t,ov,fade); t.putalpha(a)
    im.alpha_composite(t,(int(x),int(y-t.height)))
for x in range(0,W,12): tree(x+random.randint(-3,3),(G2+2 if x<380 else G1+2 if x<860 else G0-6)+random.randint(-6,2),1.1,.5)
# 地形：草坡＋階梯式（每一階一小段平台＋一小段土坎）
GR='#86bb5e'; GR2='#76a94f'; DIRT='#b08a5e'; DIRT2='#9a7650'
def stepped(x_start,x_end,y_top,y_bot,n):
    pts=[]; w=(x_end-x_start)/n; h=(y_bot-y_top)/n
    for i in range(n):
        x0=x_start+i*w; y=y_top+i*h
        pts+= [(x0,y),(x0+w*0.7,y),(x0+w*0.7+2,y+h)]
    return pts
def terrace(x_flat_end,x_ramp_end,y_top,y_bot,n):
    poly=[(0,y_top),(x_flat_end,y_top)]+stepped(x_flat_end,x_ramp_end,y_top,y_bot,n)+[(x_ramp_end,y_bot),(0,y_bot)]
    d.polygon(poly,fill=hx(GR2))
    # 土坎：每一階的立面露泥土
    w=(x_ramp_end-x_flat_end)/n; h=(y_bot-y_top)/n
    for i in range(n):
        x0=x_flat_end+i*w+w*0.7; y=y_top+i*h
        d.polygon([(x0,y),(x0+2,y+h),(x0+w*0.3+2,y+h),(x0+w*0.3,y+h-1)],fill=hx(DIRT))
        d.line([x_flat_end+i*w,y,x0,y],fill=EDGE); d.line([x0,y,x0+2,y+h],fill=hx(DIRT2))
        # 每一階前緣的小木樁（階梯感）
        for k in range(0,int(w*0.7),6): d.rectangle([x_flat_end+i*w+k,y,x_flat_end+i*w+k+1,y+3],fill=hx('#8a5a34'))
    d.line([(0,y_top),(x_flat_end,y_top)],fill=EDGE)
    # 平台前緣：一圈露出來的泥土邊（不是整面牆）
    d.rectangle([0,y_top+1,x_flat_end,y_top+5],fill=hx(DIRT))
    for x in range(0,int(x_flat_end),7): d.polygon([(x,y_top+5),(x+3,y_top+9),(x+6,y_top+5)],fill=hx(DIRT))
mid_end, mid_ramp = 740, 960
top_end, top_ramp = 290, 450
terrace(mid_end,mid_ramp,G1,G0,6)
terrace(top_end,top_ramp,G2,G1,5)
# 草坡面上的泥土斑、小花、草
for _ in range(220):
    x=random.randint(0,mid_ramp); y=random.randint(G2+8,G0-4)
    inside=(y>G1+8 and x<mid_end) or (G2+8<y<G1 and x<top_end)
    if not inside: continue
    r=random.random()
    if r<.25: d.ellipse([x,y,x+random.randint(6,14),y+3],fill=hx(DIRT))
    elif r<.33: d.point((x,y),fill=hx(random.choice(['#f2d16b','#e3a6a6','#ffffff'])))
    else: d.polygon([(x,y+3),(x+2,y),(x+4,y+3)],fill=hx('#5e8f3e'))
# 溪與瀑布
d.rectangle([262,G2+5,270,G1],fill=hx('#7fb8e8')); d.line([264,G2+6,264,G1],fill='white')
d.line([268,G1+2,282,G1+2],fill=hx('#7fb8e8'),width=3)
d.rectangle([278,G1+5,285,G0-2],fill=hx('#7fb8e8')); d.line([280,G1+6,280,G0],fill='white')
# 地面：草地＋泥土路（不是一整條平平的路）
d.rectangle([0,G0,W,H],fill=hx(GR))
for x in range(0,W,3):
    jit=random.randint(-1,1)
    d.line([x,G0+2+jit,x,G0+11+jit],fill=hx('#c9a571'))
d.line([0,G0+1,W,G0+1],fill=hx('#9a7650'))
for _ in range(160):
    x=random.randint(0,W); y=random.choice([G0+random.randint(0,2),G0+random.randint(11,14)])
    d.polygon([(x,y+3),(x+2,y),(x+4,y+3)],fill=hx('#5e8f3e'))
for _ in range(40):
    x=random.randint(0,W); d.ellipse([x,G0+4,x+5,G0+7],fill=hx('#b89768'))
def paving(x0,x1,y0,y1):
    d.rectangle([x0,y0,x1,y1],fill=hx('#8f8a84'))
    row=0
    for y in range(int(y0),int(y1),3):
        off=0 if row%2==0 else 3
        for x in range(int(x0)+off,int(x1),6):
            d.rectangle([x,y,min(x+4,x1),y+1],fill=hx(random.choice(['#b4aea6','#a7a19a','#bdb7ae'])))
        row+=1
    d.line([x0,y0,x1,y0],fill=hx('#6e6a64')); d.line([x0,y1,x1,y1],fill=hx('#6e6a64'))
# 商業區鋪石板路：大街的旅館～事務所～池塘、冒險準備區那段台地
paving(0,330,G0+1,G0+12)
paving(470,790,G1+1,G1+6)
d.ellipse([262,G0-2,314,G0+12],fill=hx('#5b8fd0'),outline=EDGE)
# 勇者家旁的木頭階梯（土階＋木樁）
for i in range(6):
    x=452+i*8; y=G1+i*(G0-G1)/6+5
    d.rectangle([x,y,x+14,y+(G0-G1)/6],fill=hx(DIRT),outline=hx(DIRT2)); d.line([x,y,x+14,y],fill=hx('#8a5a34'),width=2)
# 柵欄、草堆、花（村莊感）
def fence(x0,x1,y):
    d.line([x0,y-4,x1,y-4],fill=hx('#8a5a34'),width=1); d.line([x0,y-7,x1,y-7],fill=hx('#8a5a34'),width=1)
    for x in range(int(x0),int(x1)+1,6): d.rectangle([x,y-9,x+1,y],fill=hx('#8a5a34'))
fence(0,34,G1); fence(140,186,G1); fence(800,900,G0); fence(330,400,G0)
for x in (618,980): im.alpha_composite(wild('hay'),(x,G0-9))
for x in (50,120,520): im.alpha_composite(bld('p_flowers'),(x,G0-10)) if False else None
L=[]
def O(img,x,yg,lab=None):
    im.alpha_composite(img,(int(x),int(yg-img.height+1)))
    if lab: L.append((x+img.width/2,yg,lab))
# 上層（山丘）
O(graveyard(),8,G2,'墓園'); O(monument(),62,G2,'紀念碑'); O(B['mayor'],98,G2,'村長家'); tree(152,G2+1); O(temple(),168,G2,'神殿'); O(arena(),222,G2,'鬥技場')
# 中層 住宅（左）
O(wild('field').crop((0,0,40,35)).resize((30,26)),6,G1,'菜園'); O(B['house_a'],40,G1,'民宅'); O(well(),78,G1,'水井'); O(B['house_b'],104,G1,'民宅')
O(line_clothes(),142,G1,'晒衣繩'); tree(190,G1+1); tree(214,G1+1,1.1); tree(238,G1+1)
O(B['rent'],296,G1,'空房'); O(B['house_c'],334,G1,'民宅'); O(B['home'],390,G1,'勇者的家'); tree(436,G1+1,1.1)
# 中層 冒險準備（右）
O(B['guild'],490,G1,'冒險者公會'); O(board(),556,G1); O(B['smith'],580,G1,'鐵匠鋪'); O(B['tailor'],628,G1,'裁縫店'); O(B['shop'],668,G1,'商店')
O(B['clinic'],714,G1,'診所'); O(dummy(),758,G1+6)
# 下層 大街
O(B['inn'],8,G0,'旅館'); O(B['tavern'],62,G0,'酒館'); O(fountain(),118,G0,'廣場'); O(B['office'],176,G0,'你的事務所')
L.append((288,G0+6,'池塘（瀑布下）')); tree(330,G0+1); tree(410,G0+1)
O(stable(),560,G0,'馬廄'); O(wild('hay'),616,G0); O(B['station'],660,G0,'驛馬車站'); tree(760,G0+1); tree(880,G0+1)
O(gate(),1010,G0,'村口'); d.text((1058,G0-14),'→草原',fill=EDGE)
for x in range(-10,W,40): im.alpha_composite(wild('bush').resize((24,24)),(x+random.randint(0,10),H-22))
d.line([0,H-9,W,H-9],fill=hx('#6b4423'),width=2)
for x in range(0,W,10): d.line([x,H-17,x,H-7],fill=hx('#6b4423'))
person(d,470,G1+26,'#3f6ea0')
S=2; big=im.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(big)
for x,y,t in L:
    tw=D.textlength(t,font=F(16)); X=x*S; Y=(y+3)*S
    D.rounded_rectangle([X-tw/2-5,Y,X+tw/2+5,Y+22],radius=6,fill=(74,47,27,225)); D.text((X-tw/2,Y),t,font=F(16),fill='white')
for y,t in [(G2,'上層：山丘'),(G1,'中層：台地'),(G0,'下層：大街')]:
    D.rounded_rectangle([W*S-170,y*S-80,W*S-6,y*S-52],radius=8,fill=(168,53,47)); D.text((W*S-162,y*S-79),t,font=F(18),fill='white')
for x,y,t in [(482,(G1+G0)/2-4,'木階梯'),(850,(G1+G0)/2-18,'階梯式草坡'),(372,(G2+G1)/2-16,'階梯式草坡'),(226,(G2+G1)/2+8,'瀑布')]:
    tw=D.textlength(t,font=F(15)); D.rounded_rectangle([x*S-4,y*S-2,x*S+tw+4,y*S+20],radius=5,fill=(255,250,240,230)); D.text((x*S,y*S-1),t,font=F(15),fill=EDGE)
fx,fy,fw,fh=150,100,140,210
D.rectangle([fx*S,fy*S,(fx+fw)*S,(fy+fh)*S],outline=(168,53,47),width=5)
D.rounded_rectangle([fx*S,fy*S-32,fx*S+238,fy*S-4],radius=6,fill=(168,53,47)); D.text((fx*S+8,fy*S-31),'手機一個畫面大約這麼多',font=F(17),fill='white')
big.save('tiers4.png'); print(big.size)
