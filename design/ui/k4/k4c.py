# 對話保留：書籤上方一條「最近一句」，點開從下面拉起整天的對話紀錄
SRC=open('/home/claude/k4/k4a.py',encoding='utf-8').read()
exec(SRC[:SRC.index("# ===== 一、平常")])
STRIP_Y=LH-86-50
def strip(im,last=('阿雷','老闆，今天蘑菇怪特別多耶！'),new=True):
    y=L(STRIP_Y)
    shadowbox(im,[L(12),y,L(LW-12),y+L(42)],L(21),(28,18,14,205),blur=8,off=3,sa=70)
    hb=Image.new('RGBA',(L(30),L(30)),(0,0,0,0)); ImageDraw.Draw(hb).ellipse([0,0,L(30),L(30)],fill=(250,232,205,255))
    hb.alpha_composite(HERO.resize((L(26),L(26)),Image.NEAREST),(L(2),L(2))); im.alpha_composite(hb,(L(20),y+L(6)))
    D=ImageDraw.Draw(im)
    D.text((L(58),y+L(11)),last[0]+'：',font=F(L(14),True),fill=(250,200,70))
    D.text((L(58)+D.textlength(last[0]+'：',font=F(L(14),True)),y+L(11)),last[1],font=F(L(14)),fill='white')
    if new: D.ellipse([L(LW-58),y+L(16),L(LW-50),y+L(24)],fill=(230,60,60))
    D.polygon([(L(LW-36),y+L(25)),(L(LW-26),y+L(25)),(L(LW-31),y+L(17))],fill='white')
def navpills2(im):
    y=L(STRIP_Y-40)
    for x0,t in [(12,'◀ 回村子'),(None,'小地圖 ▶')]:
        D=ImageDraw.Draw(im); w=D.textlength(t,font=F(L(13)))+L(28)
        X0=L(x0) if x0 else L(LW-12)-w
        shadowbox(im,[X0,y,X0+w,y+L(30)],L(15),(28,18,14,190),blur=6,off=2,sa=50)
        D=ImageDraw.Draw(im); D.text((X0+L(14),y+L(5)),t,font=F(L(13)),fill='white')
def p1():
    im=mapbg(); chrome(im); hud(im); navpills2(im); strip(im); tabbar(im)
    hint(im,14,STRIP_Y-70,'最近一句一直留在這條，點一下看整天的對話')
    hint(im,14,150,'他頭上的泡泡過一陣子會消失，話留在下面這條')
    return im
LOG=[('time','下午・森林 ①'),('he','老闆，今天蘑菇怪特別多耶！'),('me','多打幾隻，晚上請你吃烤蘑菇'),('he','真的？那我再拚一下！'),
     ('time','上午・事務所'),('big','大事：想談挖角的事','你選了「他們給得起，我們也給得起」'),('time','早上・勇者的家'),('he','（伸懶腰）今天天氣不錯。')]
def p2():
    im=mapbg(); chrome(im); hud(im)
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70)))
    top=L(250)
    shadowbox(im,[0,top,OW,OH+L(40)],L(28),PAPER,blur=16,off=-4,sa=120)
    D=ImageDraw.Draw(im); D.rounded_rectangle([L(LW/2-22),top+L(7),L(LW/2+22),top+L(12)],radius=L(3),fill=(210,190,165))
    D.text((L(22),top+L(18)),'對話紀錄',font=F(L(20),True),fill=INK); D.text((L(118),top+L(25)),'春 3 月 12 日',font=F(L(13)),fill=SUB)
    cx,cy=L(LW-34),top+L(32); D.ellipse([cx-L(16),cy-L(16),cx+L(16),cy+L(16)],fill=(240,228,206)); D.line([cx-L(6),cy-L(6),cx+L(6),cy+L(6)],fill=INK,width=L(2)); D.line([cx-L(6),cy+L(6),cx+L(6),cy-L(6)],fill=INK,width=L(2))
    y=top+L(64); f=F(L(14))
    for e in LOG:
        D=ImageDraw.Draw(im)
        if e[0]=='time':
            ctext(D,L(LW/2),y,'— '+e[1]+' —',F(L(11)),SUB); y+=L(24)
        elif e[0] in ('he','me'):
            w=D.textlength(e[1],font=f)+L(24)
            if e[0]=='he':
                hb=Image.new('RGBA',(L(28),L(28)),(0,0,0,0)); ImageDraw.Draw(hb).ellipse([0,0,L(28),L(28)],fill=(250,232,205,255)); hb.alpha_composite(HERO.resize((L(24),L(24)),Image.NEAREST),(L(2),L(2))); im.alpha_composite(hb,(L(16),y))
                x0=L(50); fill=(255,255,255,255)
            else: x0=L(LW-16)-w; fill=(255,236,200,255)
            shadowbox(im,[x0,y,x0+w,y+L(32)],L(14),fill,blur=4,off=2,sa=30)
            D=ImageDraw.Draw(im); D.text((x0+L(12),y+L(6)),e[1],font=f,fill=INK); y+=L(42)
        else:
            shadowbox(im,[L(16),y,L(LW-16),y+L(54)],L(14),(255,248,225,255),blur=4,off=2,sa=30,outline=(230,175,40,255),w=3)
            D=ImageDraw.Draw(im); D.text((L(30),y+L(7)),e[1],font=F(L(14),True),fill=INK); D.text((L(30),y+L(29)),e[2],font=F(L(12)),fill=SUB); D.text((L(LW-60),y+L(16)),'展開 ›',font=F(L(12)),fill=SUB); y+=L(66)
    tabbar(im)
    hint(im,140,222,'點下面那條：從下面拉起整天的對話')
    hint(im,120,640,'↑ 大事收成一張卡，點開看整段')
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(p1()),frame(p2())]
titles=[('平常：最近一句留在書籤上方','（K1 定的「對話平常收成一條」）'),('點那條：整天的對話從下面拉起來','往上滑看更早的；他的話靠左、你的話靠右')]
W=sum(i.width for i in ims)+L(60); H=ims[0].height+L(90)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh); x=L(20)
for im,(t1,t2) in zip(ims,titles):
    D.text((x,L(12)),t1,font=F(L(20),True),fill=INK); D.text((x,L(42)),t2,font=F(L(14)),fill=SUB)
    sh.alpha_composite(im,(x,L(76))); x+=im.width+L(20)
sh.convert('RGB').save('草圖_K4-0_對話紀錄.png'); print(sh.size)
