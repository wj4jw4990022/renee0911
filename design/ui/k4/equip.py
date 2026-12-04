# K4-1c 勇者 → 裝備與寶物：一個畫面放完（紙娃娃：他在中間、7 格圍著他；下面寶物 3 格）
SRC=open('/home/claude/k4p/prof2.py',encoding='utf-8').read()
exec(SRC[:SRC.index("def page(popup=None):")])
a=SRC.index("def mm("); b=SRC.index("def page(popup=None):")
exec(SRC[a:b])
def eqimg(name,size):
    u=A['equrl'][name]; im=Image.open(_io.BytesIO(_b.b64decode(u.split(',')[1]))).convert('RGBA'); im=im.crop(im.getbbox()); 
    s=size/max(im.size); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
def pix(rows,cmap,k):
    h=len(rows); w=max(len(r) for r in rows); im=Image.new('RGBA',(w,h)); px=im.load()
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch!='.': px[i,j]=cmap[ch]
    return im.resize((w*k,h*k),Image.NEAREST)
CM={'#':OUTC,'b':P('#b07848'),'B':P('#dea070'),'s':P('#bebec8'),'S':P('#f5f8fc'),'g':P('#fac846'),'G':P('#ffec96'),'r':P('#de4646'),'d':P('#784e2c')}
ICON={
'護額':["..########..",".##ssssssss##.","##sSSSSSSSSs##","#ssssrrrrssss#","##ssssssssss##",".############."],
'手套':["..####......",".#bBBb#.....","#bBBBBb####.","#bbBBBbbBBb#","#bbbbbbbbbb#","#bbbbbbbbb#.",".#bbbbbbb#..","..#ddddd#...","..#######..."],
'鞋子':["...######...","...#bBBb#...","...#bBBb#...","...#bbbb#####","..#bbbbbbBBb#","..#bbbbbbbbbb#","..############"],
'戒指':["....####....","...#gGGg#...","..#g#rr#g#..",".#g#....#g#.",".#g#....#g#.","..#g#..#g#..","...#gggg#...","....####...."],
'副手':["..########..",".#ssssssss#.",".#sSSbbSSs#.",".#sSbBBbSs#.",".#ssbBBbss#.","..#ssbbss#..","...#ssss#...","....####...."],
}
import re as _re, json as _json
_ls=open('/home/claude/renee0911/js/loot.js',encoding='utf-8').read()
GEARIC=_json.loads(_re.search(r'/\*GEARIC\*/(\{.*?\})/\*END\*/',_ls).group(1))
def gear(key,size):
    ic=GEARIC[key]; im=Image.new('RGBA',(16,16)); px=im.load()
    for y,r in enumerate(ic['r']):
        for x,ch in enumerate(r):
            if ch=='.': continue
            c=ic['d'][int(ch)-1] if ch in '123' else ic['p'][ch]; px[x,y]=hx(c)
    return im.resize((size,size),Image.NEAREST)
GK={'武器':'onehand','副手':'shield','衣服':'body','護額':'head','手套':'hand','鞋子':'foot','戒指':'acc'}
RAR={'白':P('#f5f8fc'),'綠':P('#78be60'),'藍':P('#5ca0e8'),'紫':P('#8c6ec8'),'金':P('#fac846')}
SLOTS=[('護額','白','+1',None),('衣服','綠','+4',None),('手套','白','+2',None),('鞋子','藍','+2',None),('武器','綠','+3',None),('副手','白','+1',None),('戒指','紫','+5',None),('戒指','白','+1',None)]
# 寶物圖示（照 Kenney：16 格塞滿、Q 版、外框 2 格、只用 Kenney 顏色）
def _icon(fill):
    im=Image.new('RGBA',(16,16)); px=im.load(); m=set()
    for y in range(16):
        for x in range(16):
            c=fill(x,y)
            if c: px[x,y]=hx(c); m.add((x,y))
    for _ in range(2):   # 外框 2 格
        add=set()
        for (x,y) in m:
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    q=(x+dx,y+dy)
                    if 0<=q[0]<16 and 0<=q[1]<16 and q not in m: add.add(q)
        for q in add: px[q]=hx('#3f2631')
        m|=add
    return im
def _clover(x,y):
    if (x in (7,8) and (y<=3 or y>=12)) or (y in (7,8) and (x<=3 or x>=12)): return None   # 四片葉子中間的缺口
    if x in (7,8) and y in (7,8): return '#3f2631'
    if x in (7,8) or y in (7,8):
        if any(((x-cx)**2+(y-cy)**2)<=8.6 for cx,cy in [(5.5,5.5),(9.5,5.5),(5.5,9.5),(9.5,9.5)]): return '#3c8c46'
    for cx,cy in [(5.5,5.5),(9.5,5.5),(5.5,9.5),(9.5,9.5)]:
        dx,dy=x-cx,y-cy
        if dx*dx+dy*dy<=8.6:
            return '#b6e48c' if dx+dy<-1.2 else ('#3c8c46' if dx+dy>1.2 else '#78be60')
    if 7<=x<=8 and 7<=y<=8: return '#3c8c46'
def _compass(x,y):
    dx,dy=x-7.5,y-7.5; r=(dx*dx+dy*dy)**.5
    if r>5.6: return None
    if r>3.9: return '#ffec96' if dx+dy<-2 else ('#c8961e' if dx+dy>2 else '#fac846')
    if x in (7,8) and 4<=y<=7: return '#de4646'
    if x in (7,8) and 8<=y<=11: return '#3468c4'
    return '#ffffff' if dx+dy<0 else '#e6ecf5'
def _neck(x,y):
    import math
    for cx,cy in [(8,11.5)]:
        dx,dy=x-cx+.5,y-cy+.5
        if dx*dx+dy*dy<=6.5: return '#badaf6' if dx+dy<-1 else ('#3468c4' if dx+dy>1 else '#5ca0e8')
    if 2<=y<=10:
        import math
        e=((x-7.5)/5.2)**2+((y-1.5)/8.5)**2
        if 0.72<=e<=1.12: return '#fac846'
ticon=lambda n,size: _icon({'clover':_clover,'compass':_compass,'necklace':_neck}[n]).resize((size,size),Image.NEAREST)
def paste_c(im,sp,cx,cy): im.alpha_composite(sp,(int(cx-sp.width/2),int(cy-sp.height/2)))
def treasure_card(im,top):
    g2=lay(); py=top+G(130); PB=(G(20),py,G(LW-40),G(290)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(80),G(80)); pbox(g2,*IB,WHITE,r=3,shadow=1); ImageDraw.Draw(g2).rectangle([IB[0]+2,IB[1]+2,IB[0]+IB[2]-3,IB[1]+IB[3]-3],outline=GOLD,width=2)
    BB=[]
    for i,t in enumerate(['換一個','放回寶物庫']):
        bx=(G(36)+i*G(160),py+G(224),G(150),G(48)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'寶物：四葉幸運草',16); mm(im,*boxc(*X2),'×',18)
    paste_c(im,ticon('clover',L(64)),*boxc(*IB))
    twocol(im,G(126),py+G(48),G(LW-40-126),G(90),[('等級','2 級（再 3 個升 3 級）'),('效果','好事比較常發生'),('帶了多久','1 年 2 個月'),('阿雷覺得','用習慣了')],ks=12,vs=13)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(166))*U,'寶物是事務所的，借阿雷帶；',11,SUBC)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(186))*U,'拿走用很久的，阿雷會有點不滿',11,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im

def page(popup=None):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,C1); pbox(g,*XB,CREAM2)
    x=G(16); ty=top+G(56); TB_=[]
    for t,w in zip(tabs,tw): pbox(g,x,ty,G(w),G(30),C1 if t=='裝備與寶物' else PAPER2,r=2,shadow=1); TB_.append((t,x,G(w))); x+=G(w)+4
    # 紙娃娃區
    PD=(G(14),top+G(96),G(LW-28),G(250)); pbox(g,*PD,WHITE,bevel=False)
    cx=PD[0]+PD[2]//2; 
    SB=[]; CHIPS=[]
    sz=G(62)
    left=[0,1,2,3]; right=[4,5,6,7]
    for k,i in enumerate(left):
        bx=(PD[0]+G(14),PD[1]+G(12)+k*G(58),sz,G(52)); SB.append((i,bx))
    for k,i in enumerate(right):
        bx=(PD[0]+PD[2]-G(14)-sz,PD[1]+G(12)+k*G(58),sz,G(52)); SB.append((i,bx))
    for i,bx in SB:
        nm,rar,plus,_=SLOTS[i]; pbox(g,*bx,WHITE,r=3,shadow=1)
        dd=ImageDraw.Draw(g); dd.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=RAR[rar],width=2)
        if popup==nm: dd.rectangle([bx[0]-2,bx[1]-2,bx[0]+bx[2]+1,bx[1]+bx[3]+1],outline=GOLD,width=2)
        if plus:   # 12/4 16:01 開發者：小牌改掛外側下角（左排左下、右排右下），壓在那一格自己的框上，不會靠近別格
            outer_left = bx[0] < PD[0]+PD[2]//2
            CHIPS.append((plus,((bx[0]-G(6)) if outer_left else (bx[0]+bx[2]-G(22)),bx[1]+bx[3]-G(20),G(28),G(18))))
    for _,cb in CHIPS: pbox(g,*cb,GOLD,t=2,r=2,shadow=1)
    # 中間的他（站在一小塊草地上）
    HB=(cx-G(60),PD[1]+G(36),G(120),G(150)); pbox(g,*HB,P('#ffecd6'),r=3,shadow=0,bevel=False)
    FB=(cx-G(70),PD[1]+G(196),G(140),G(40)); pbox(g,*FB,P('#e2d2aa'),r=2,shadow=1)
    # 寶物 3 格
    # 12/4 16:03 開發者「寶物還沒好」→ 跟裝備同一套：格子只放圖示、等級掛外側下角小牌、點了跳小卡
    TR=(G(14),top+G(356),G(LW-28),G(118)); pbox(g,*TR,WHITE,bevel=False)
    TS=[]; TCH=[]
    for i in range(3):
        bx=(TR[0]+G(16)+i*G(74),TR[1]+G(36),G(62),G(62)); on=(popup=='四葉幸運草' and i==0)
        pbox(g,*bx,(GOLDL if on else WHITE) if i<2 else P('#f0e6d0'),r=3,shadow=1); TS.append(bx)
        if i<2:
            dd=ImageDraw.Draw(g); dd.rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2)
            cb=(bx[0]+bx[2]-G(26),bx[1]+bx[3]-G(16),G(34),G(18)); TCH.append(cb)
    for cb in TCH: pbox(g,*cb,GOLD,t=2,r=2,shadow=1)
    BUB=(TR[0]+G(240),TR[1]+G(36),G(112),G(62)); pbox(g,*BUB,P('#fff8c8'),r=3,shadow=1)
    dd=ImageDraw.Draw(g); tx=BUB[0]; ty2=BUB[1]+G(24)
    for k in range(5): dd.line([tx-k-1,ty2-4+k,tx-k-1,ty2+4-k],fill=OUTC)   # 泡泡尾巴（往左指他帶著的）
    for k in range(3): dd.line([tx-k,ty2-2+k,tx-k,ty2+2-k],fill=P('#fff8c8'))
    BT=[]
    for i,(a_,b_) in enumerate([('鐵匠','強化・打造 ›'),('寶物庫','換寶物 ›'),('能力','九種能力 ›')]):
        bx=(G(14)+i*G(122),top+G(484),G(116),G(52)); pbox(g,*bx,CREAM2,r=3); BT.append((a_,b_,bx))
    tabbar(im,g,active='勇者')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'勇者')])
    mm(im,*boxc(*TAG),'勇者',17,'white',stroke=L(1.5)); ImageDraw.Draw(im).text(((TAG[0]+TAG[2])*U+L(10),boxc(*TAG)[1]),'阿雷',font=FH(L(14)),fill=SUBC,anchor='lm')
    mm(im,*boxc(*XB),'×',20)
    for t,x,w in TB_: mm(im,*boxc(x,ty,w,G(30)),t,13,'white' if t=='裝備與寶物' else INKC,stroke=L(1.2) if t=='裝備與寶物' else 0)
    for i,bx in SB:
        nm,rar,plus,eq=SLOTS[i]; cxp,cyp=boxc(*bx)
        ic=gear(GK[nm],L(36))
        im.alpha_composite(ic,(int(cxp-ic.width/2),int(cyp-ic.height/2)))   # 圖示上下左右置中、不寫字

    for t,cb in CHIPS: mm(im,*boxc(*cb),t,11)
    # 他（大）
    hcx,hcy=boxc(*HB); big=HERO.resize((L(100),L(100)),Image.NEAREST); im.alpha_composite(big,(int(hcx-big.width/2),int(hcy-big.height/2)))
    mm(im,*boxc(*FB),'戰力 128',16)
    D=ImageDraw.Draw(im)
    mm(im,(TR[0]+TR[2]/2)*U,(TR[1]+G(17))*U,'帶著的寶物（在村子裡才能換）',12,SUBC)
    for i,(bx,n) in enumerate(zip(TS,['clover','compass',None])):
        cxp,cyp=boxc(*bx)
        if n: paste_c(im,ticon(n,L(40)),cxp,cyp)
        else: mm(im,cxp,cyp,'＋',24,SUBC)
    for t,cb in zip(['2 級','1 級'],TCH): mm(im,*boxc(*cb),t,10)
    bcx,bcy=boxc(*BUB); mm(im,bcx,bcy-L(13),'阿雷想帶',11,SUBC)
    ic=ticon('necklace',L(22)); im.alpha_composite(ic,(int(bcx-L(40)),int(bcy+L(10)-ic.height/2))); mm(im,bcx+L(10),bcy+L(10),'月光項鍊',12)
    for a_,b_,bx in BT:
        cxp,cyp=boxc(*bx); mm(im,cxp,cyp-L(8),a_,15); mm(im,cxp,cyp+L(12),b_,11,SUBC)
    faces(im,g)
    if popup=='四葉幸運草': return treasure_card(im,top)
    if popup:
        g2=lay(); py=top+G(130); PB=(G(20),py,G(LW-40),G(270)); pbox(g2,*PB,CREAM,r=4)
        X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
        IB=(G(36),py+G(52),G(80),G(80)); pbox(g2,*IB,WHITE,r=3,shadow=1); ImageDraw.Draw(g2).rectangle([IB[0]+2,IB[1]+2,IB[0]+IB[2]-3,IB[1]+IB[3]-3],outline=RAR['綠'],width=2)
        rowsb=(G(126),py+G(52),G(LW-40-126+20-20),G(80))
        BB=[]
        for i,t in enumerate(['去鐵匠強化','換別件']):
            bx=(G(36)+i*G(160),py+G(204),G(150),G(48)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
        im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'武器：野豬牙劍 +3',16); mm(im,*boxc(*X2),'×',18)
        ic=gear('onehand',L(64)); cxp,cyp=boxc(*IB); im.alpha_composite(ic,(int(cxp-ic.width/2),int(cyp-ic.height/2)))
        twocol(im,G(126),py+G(48),G(LW-40-126+20-20),G(90),[('稀有度','綠'),('哪一區','草原・木材'),('攻擊','+18'),('爆擊','+2%')],ks=12,vs=13)
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(166))*U,'裝備是阿雷的（送的）；強化是事務所付工錢',11,SUBC)
        for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a_=frame(page()); b_=frame(page('四葉幸運草'))
W=a_.width*2+L(60); H=a_.height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'勇者 → 裝備與寶物',font=F(L(20),True),fill=INKC); D.text((L(20),L(42)),'寶物跟裝備同一套：只放圖示、等級掛在右下小牌',font=F(L(14)),fill=SUBC)
D.text((a_.width+L(40),L(12)),'例：點「四葉幸運草」跳小卡',font=F(L(20),True),fill=INKC); D.text((a_.width+L(40),L(42)),'等級、效果、帶了多久、換一個',font=F(L(14)),fill=SUBC)
sh.alpha_composite(a_,(L(20),L(80))); sh.alpha_composite(b_,(a_.width+L(40),L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1c_裝備與寶物.png'); print(sh.size)
