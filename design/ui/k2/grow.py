# 還沒開放：沒有藤蔓；達成條件：藤蔓從土裡慢慢長出來（四格）
SRC=open('/home/claude/k2down/conn.py',encoding='utf-8').read()
exec(SRC[:SRC.index("HX=150")])
exec(open('/home/claude/k2down/vine.py',encoding='utf-8').read().split("if __name__")[0]); VT=vine_tile()
def floor_scene(seed=4):
    random.seed(seed); im=base(seed=seed); d=ImageDraw.Draw(im)
    # 地板改成 Kenney 土塊（跟整條路線同一套）
    for f in range(2):
        gy_=g_(f); top=spr('wild','frT' if f==0 else 'sT'); top=dark(top,0.14*f+0.1)
        for x in range(0,WW2,16): im.alpha_composite(top,(x,gy_-2))
        d.rectangle([0,gy_+14,WW2,gy_+15],fill=OUT)
    return im
VX=150
def frame(stage):
    im=floor_scene(); d=ImageDraw.Draw(im)
    gy0,gy1=g_(0),g_(1)
    if stage==0:
        # 什麼都沒有：只有一小塊顏色比較深的土（看得出那裡將來會長）
        d.rectangle([VX+2,gy0+1,VX+13,gy0+4],fill=(120,84,56,255))
    else:
        L_=[0,6,int((gy1-gy0)*0.45),gy1-gy0+2][stage]
        if stage==1:
            sp=spr('wild','sprout'); im.alpha_composite(sp,(VX,gy0-sp.height+3))
            for k in range(3): d.point((VX+3+k*4,gy0-6-k),fill=(255,236,150,255))   # 小亮點
        else:
            y=gy0-2
            while y<gy0-2+L_:
                h=min(16,gy0-2+L_-y); im.alpha_composite(VT.crop((0,0,16,h)),(VX,y)); y+=16
            if stage==2:
                for k in range(4): d.point((VX+2+k*4,gy0-2+L_+2+(k%2)),fill=(255,236,150,255))
            for k in (-1,1): im.alpha_composite(spr('wild','bush'),(VX+k*16,gy0-14))
    return im
K=5
caps=['還沒開放：沒有藤蔓','打倒夠多隻：土裡冒出小芽','藤蔓慢慢往下長','長到下一層：開放了']
ims=[frame(i).crop((90,10,WW2,HH2)).resize(((WW2-90)*K,(HH2-10)*K),Image.NEAREST) for i in range(4)]
W=sum(i.width for i in ims)+L(100); H=ims[0].height+L(150)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh); x=L(20)
D.text((L(20),L(10)),'藤蔓長出來＝下一層開放（勇者同時跟你報告）',font=F(L(20),True),fill=(63,38,49))
for i,(im,c) in enumerate(zip(ims,caps)):
    D.text((x,L(52)),f'{i+1}. {c}',font=F(L(15),True),fill=(63,38,49))
    sh.alpha_composite(im,(x,L(90))); x+=im.width+L(20)
D.text((L(20),L(96)+ims[0].height),'小地圖和換地方小卡：還沒開放的那層，上面不畫藤蔓（只有卡片），開放後藤蔓連上去',font=F(L(14)),fill=(120,78,44))
sh.convert('RGB').save('/home/claude/k2down/草圖_K2-3_藤蔓長出來.png'); print(sh.size)
