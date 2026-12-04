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
    TR=(G(14),top+G(356),G(LW-28),G(118)); pbox(g,*TR,WHITE,bevel=False)
    TS=[]
    for i in range(3):
        bx=(TR[0]+G(14)+i*G(66),TR[1]+G(34),G(58),G(58)); pbox(g,*bx,CREAM2 if i<2 else P('#f0e6d0'),r=3,shadow=1); TS.append(bx)
    BUB=(TR[0]+G(216),TR[1]+G(34),G(118),G(58)); pbox(g,*BUB,P('#fff8c8'),r=3,shadow=0)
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
    mm(im,(TR[0]+TR[2]/2)*U,(TR[1]+G(16))*U,'帶著的寶物（從事務所寶物庫借的，在村子裡才能換）',11,SUBC)
    for i,(bx,(n,lv)) in enumerate(zip(TS,[('四葉幸運草','2 級'),('旅人的指南針','1 級'),('空','')])):
        cxp,cyp=boxc(*bx)
        if n!='空': ic=uic('寶物',L(26)); im.alpha_composite(ic,(int(cxp-ic.width/2),int(cyp-L(12)-ic.height/2)))
        mm(im,cxp,cyp+L(6) if n!='空' else cyp,n,9 if len(n)>5 else 10,INKC if n!='空' else SUBC)
        if lv: mm(im,cxp,cyp+L(19),lv,10,SUBC)
    bcx,bcy=boxc(*BUB); mm(im,bcx,bcy-L(10),'他說：',10,SUBC); mm(im,bcx,bcy+L(8),'「想帶月光項鍊」',11)
    for a_,b_,bx in BT:
        cxp,cyp=boxc(*bx); mm(im,cxp,cyp-L(8),a_,15); mm(im,cxp,cyp+L(12),b_,11,SUBC)
    faces(im,g)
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
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(166))*U,'裝備是他的（送給他的）；強化是事務所付工錢',11,SUBC)
        for t,bx in BB: mm(im,*boxc(*bx),t,15)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a_=frame(page()); b_=frame(page('武器'))
W=a_.width*2+L(60); H=a_.height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(12)),'勇者 → 裝備與寶物',font=F(L(20),True),fill=INKC); D.text((L(20),L(42)),'8 格只放圖示；強化幾級＝外側下角的金色小牌',font=F(L(14)),fill=SUBC)
D.text((a_.width+L(40),L(12)),'例：點「武器」跳小卡',font=F(L(20),True),fill=INKC); D.text((a_.width+L(40),L(42)),'看數字、去鐵匠強化、換別件',font=F(L(14)),fill=SUBC)
sh.alpha_composite(a_,(L(20),L(80))); sh.alpha_composite(b_,(a_.width+L(40),L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-1c_裝備與寶物.png'); print(sh.size)
