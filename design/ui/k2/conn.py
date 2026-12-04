# 層和層之間怎麼上下：三種新概念（藤蔓／大樹洞／吊籃）
SRC=open('/home/claude/k2down/down.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def scene():")])
WW2=200; NF2=2; HH2=TOP+FLH*NF2
gr=[(92,150,74),(78,132,64)]
def g_(f): return TOP+FLH*f+FLH-14
def base(seed=4,gap=None):
    random.seed(seed)
    im=Image.new('RGBA',(WW2,HH2),(170,205,215,255)); d=ImageDraw.Draw(im)
    pts=[(0,TOP-6)]+[(x,TOP-14-random.randint(0,10)) for x in range(10,WW2,22)]+[(WW2,TOP-8),(WW2,g_(0)),(0,g_(0))]
    d.polygon(pts,fill=(118,160,118,255))
    c=(101,76,54); d.rectangle([0,g_(0),WW2,g_(1)],fill=c+(255,))
    for k in range(40):
        x=random.randint(0,WW2); y=random.randint(g_(0)+16,g_(1)-4); d.rectangle([x,y,x+3,y+1],fill=(86,64,46,255))
    for f in range(NF2):
        for x in range(-4,WW2,12):
            t=spr('wild',random.choice(['tree','treeD','treeM'])); t=dark(t,0.18*f+0.15); im.alpha_composite(t,(x,g_(f)-t.height+2))
    for f in range(NF2):
        gy_=g_(f)
        segs=[(0,WW2)] if (f>0 or gap is None) else [(0,gap[0]),(gap[1],WW2)]
        for x0,x1 in segs:
            d.rectangle([x0,gy_,x1,gy_+13],fill=gr[f]+(255,)); d.line([x0,gy_,x1,gy_],fill=OUT); d.rectangle([x0,gy_+3,x1,gy_+4],fill=(150,110,74,255))
            if gap and f==0:
                for xe in (gap[0],gap[1]): d.line([xe,gy_,xe,gy_+13],fill=OUT)
    return im
HX=150
def vine():
    gap=(140,164); im=base(gap=gap); d=ImageDraw.Draw(im)
    # 洞口邊的草、往下垂的藤蔓（兩條粗藤＋葉子），一路垂到下一層地面
    for vx in (147,156):
        for y in range(g_(0)+2,g_(1)):
            off=int(1.5*math.sin(y/5+vx))
            d.rectangle([vx+off,y,vx+off+2,y],fill=(60,120,50,255)); d.point((vx+off-1,y),fill=OUT); d.point((vx+off+3,y),fill=OUT)
        for y in range(g_(0)+6,g_(1)-4,7):
            off=int(1.5*math.sin(y/5+vx)); d.ellipse([vx+off+2,y,vx+off+6,y+3],fill=(108,176,84,255),outline=OUT)
    # 洞口上方一圈草叢
    for x in (136,166): im.alpha_composite(spr('wild','bush'),(x-6,g_(0)-12))
    # 他正在爬
    h=HERO; im.alpha_composite(h,(146,g_(0)+26))
    return im
def tree_hollow():
    im=base(seed=5); d=ImageDraw.Draw(im)
    x0,x1=134,170; top=g_(0)-46
    # 大樹：樹冠在上層、樹幹穿過土層、樹根在下層
    d.rectangle([x0,top+20,x1,g_(1)+2],fill=(120,80,48,255),outline=OUT)
    for y in range(top+24,g_(1),6): d.line([x0+4,y,x0+8,y+3],fill=(96,62,38,255)); d.line([x1-8,y+2,x1-4,y+5],fill=(96,62,38,255))
    d.ellipse([x0-22,top-14,x1+22,top+34],fill=(78,140,64,255),outline=OUT); d.ellipse([x0-8,top-22,x1+8,top+14],fill=(92,160,74,255),outline=OUT)
    for k,dx in enumerate((-14,-6,6,14)): d.line([x0+18+dx,g_(1)-2,x0+18+dx*2,g_(1)+4],fill=OUT,width=3)
    # 上下兩個樹洞門（拱形）＋木招牌
    for gy_ in (g_(0),g_(1)):
        d.rectangle([x0+10,gy_-16,x1-10,gy_],fill=(40,26,20,255)); d.ellipse([x0+10,gy_-22,x1-10,gy_-10],fill=(40,26,20,255))
        d.arc([x0+9,gy_-23,x1-9,gy_-9],180,360,fill=OUT); d.line([x0+9,gy_-16,x0+9,gy_],fill=OUT); d.line([x1-9,gy_-16,x1-9,gy_],fill=OUT)
    # 樹幹裡的螺旋木梯（透過剖開的一小塊看到）
    d.rectangle([x0+6,g_(0)+16,x1-6,g_(1)-24],fill=(70,46,30,255),outline=OUT)
    for k,y in enumerate(range(g_(0)+20,g_(1)-26,7)):
        xa=x0+8 if k%2==0 else x0+18; d.rectangle([xa,y,xa+10,y+2],fill=(190,140,90,255),outline=OUT)
    im.alpha_composite(HERO,(x0+10,g_(0)+16+18))
    return im
def lift():
    gap=(136,170); im=base(seed=6,gap=gap); d=ImageDraw.Draw(im)
    # 洞口上方木架＋滑輪，繩子吊一個木頭吊籃
    xa,xb=gap
    d.rectangle([xa-4,g_(0)-30,xa-1,g_(0)+2],fill=(150,95,55,255),outline=OUT); d.rectangle([xb+1,g_(0)-30,xb+4,g_(0)+2],fill=(150,95,55,255),outline=OUT)
    d.rectangle([xa-6,g_(0)-33,xb+6,g_(0)-29],fill=(176,120,72,255),outline=OUT)
    cx=(xa+xb)//2; d.ellipse([cx-4,g_(0)-30,cx+4,g_(0)-22],fill=(180,180,190,255),outline=OUT)
    by=g_(0)+30
    for rx in (xa+4,xb-4): d.line([rx,g_(0)-26,rx,by],fill=(210,180,130,255))
    d.rectangle([xa+1,by,xb-1,by+8],fill=(176,120,72,255),outline=OUT)
    for x in range(xa+5,xb-2,6): d.line([x,by+1,x,by+7],fill=(130,86,50,255))
    im.alpha_composite(HERO,(cx-8,by-15))
    # 旁邊一根拉桿
    d.line([xb+10,g_(0),xb+16,g_(0)-12],fill=(120,80,48,255),width=2); d.ellipse([xb+14,g_(0)-15,xb+19,g_(0)-10],fill=(222,70,70,255),outline=OUT)
    return im
K=6
items=[(vine(),'甲、往下垂的藤蔓（推薦）','地上一個洞口，粗藤一路垂到下一層，他抓著爬下去（楓之谷式）'),
       (tree_hollow(),'乙、大樹洞','一棵大樹穿過土層，上下各一個樹洞門，裡面是木梯'),
       (lift(),'丙、木頭吊籃','洞口上搭木架和滑輪，吊籃載他上下')]
ims=[im.resize((im.width*K,im.height*K),Image.NEAREST) for im,_,_ in items]
W=sum(i.width for i in ims)+L(80); H=ims[0].height+L(150)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); Dd=ImageDraw.Draw(sh); x=L(20)
for im,(_,t1,t2) in zip(ims,items):
    Dd.text((x,L(14)),t1,font=F(L(20),True),fill=(63,38,49))
    for i,ln in enumerate([t2[k:k+20] for k in range(0,len(t2),20)]): Dd.text((x,L(46)+i*L(22)),ln,font=F(L(14)),fill=(120,78,44))
    sh.alpha_composite(im,(x,L(120))); x+=im.width+L(20)
sh.convert('RGB').save('/home/claude/k2down/草圖_K2-3_上下層怎麼走.png'); print(sh.size)
