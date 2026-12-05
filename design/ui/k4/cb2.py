# K4-2d 案件簿 換概念（12/5 14:20 開發者：書本的感覺不像，換個概念）：甲線索板、乙卷宗夾、丙尋寶路線
SRCC=open('/home/claude/k4p/casebook.py',encoding='utf-8').read()
exec(SRCC[:SRCC.index("def book(")])
import random
CORK=P('#c98a5a'); CORKD=P('#a0683c'); KRAFT=P('#dea070'); PARCH=P('#fff0d0')
def cork(g,box,col=CORK,dot=CORKD,seed=3):
    r=random.Random(seed); d=ImageDraw.Draw(g); pbox(g,*box,col,bevel=False,r=2)
    for k in range(int(box[2]*box[3]/40)):
        x=r.randint(box[0]+4,box[0]+box[2]-5); y=r.randint(box[1]+4,box[1]+box[3]-5); d.rectangle([x,y,x+1,y],fill=dot)
def pin(g,cx,cy,c=RED):
    pbox(g,cx-G(7),cy-G(7),G(14),G(14),c,t=2,r=2,shadow=1,bevel=False)
def stat(b): return b[5]+(f' {b[4]}/{b[3]}' if b[5] in ('進行中','等條件') else '')
# ── 甲 線索板 ──
def page_board():
    im,g,top,TAG,XB,TB_,ty=base5()
    BD=(G(10),top+G(94),G(LW-20),G(436)); cork(g,BD)
    OFF=[0,3,2,-1,1,-2]
    def cpos(i): return (G(20)+(i%2)*G(182)+G(OFF[i]),top+G(108)+(i//2)*G(140)+G(abs(OFF[i])),G(168),G(118))
    a=cpos(0); c=cpos(5); d=ImageDraw.Draw(g)   # 紅線：商會 ↔ 地下勢力（兩個故事有關聯），畫在卡片下面
    x1,y1=a[0]+a[2]//2,a[1]+G(4); x2,y2=c[0]+c[2]//2,c[1]+G(4)
    for k in range(0,60,2): d.line([x1+(x2-x1)*k/60,y1+(y2-y1)*k/60,x1+(x2-x1)*(k+1)/60,y1+(y2-y1)*(k+1)/60],fill=P('#a02830'),width=4)
    CS=[]
    for i,b in enumerate(BK):
        off=[0,3,2,-1,1,-2][i]
        bx=(G(20)+(i%2)*G(182)+G(off),top+G(108)+(i//2)*G(140)+G(abs(off)),G(168),G(118)); lock=b[5]=='還不能接'
        pbox(g,*bx,P('#ece6dc') if lock else P('#fffaf0'),r=1,shadow=2,bevel=False)
        ib=(bx[0]+G(8),bx[1]+G(16),G(42),G(42)); pbox(g,*ib,b[6] if not lock else P('#bebec8'),r=2,shadow=0,bevel=False)
        sl=[]
        for k in range(b[3]):
            sx=(bx[0]+G(56)+k*G(21),bx[1]+G(64),G(18),G(18)); pbox(g,*sx,P('#fff8c8') if k<b[4] else P('#f0e6d0'),t=2,r=0,shadow=1,bevel=False); sl.append((k,sx))
        st=(bx[0]+bx[2]-G(88),bx[1]+bx[3]-G(16),G(84),G(22)); pbox(g,*st,ST[b[5]][0],t=2,r=1,shadow=2,bevel=False)
        pin(g,bx[0]+bx[2]//2,bx[1]+G(4),[RED,BLUE,GRN,GOLD,P('#8c6ec8'),RED][i])
        CS.append((b,bx,ib,sl,st))
    for b,bx,ib,sl,st in CS: pin(g,bx[0]+bx[2]//2,bx[1]+G(4),RED if b[0]!='鐵匠的秘密' else GOLD)
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text5(im,TAG,XB,TB_,ty)
    for b,bx,ib,sl,st in CS:
        lock=b[5]=='還不能接'
        paste_c(im,fic(b[1],L(32),dark=lock),*boxc(*ib))
        tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U; mm(im,tx,(bx[1]+G(26))*U,b[0],12 if len(b[0])<6 else 11,SUBC if b[0]=='？？？' else INKC); mm(im,tx,(bx[1]+G(46))*U,b[1],10,SUBC)
        for k,sx in sl:
            if k<b[4]: paste_c(im,uic('打勾',L(13)),*boxc(*sx))
        mm(im,*boxc(*st),stat(b),10,ST[b[5]][1])
    faces(im,g); return im
# ── 乙 卷宗夾 ──
def page_folder():
    im,g,top,TAG,XB,TB_,ty=base5(); CS=[]
    for i,b in enumerate(BK):
        bx=(G(14)+(i%2)*G(185),top+G(104)+(i//2)*G(140),G(178),G(126)); lock=b[5]=='還不能接'
        col=P('#d8c8b0') if lock else KRAFT
        tab=(bx[0]+G(6),bx[1],G(70),G(22)); pbox(g,*tab,col,r=2,shadow=0,bevel=False)
        for k in range(b[3]):   # 露出來的紙＝章數，做完的是白紙
            pg=(bx[0]+G(84)+k*G(16),bx[1]+G(6),G(13),G(20)); pbox(g,*pg,WHITE if k<b[4] else P('#f0e6d0'),t=2,r=0,shadow=0,bevel=False)
        body=(bx[0],bx[1]+G(16),bx[2],bx[3]-G(16)); pbox(g,*body,col,r=2,shadow=2)
        ib=(body[0]+G(10),body[1]+G(14),G(44),G(44)); pbox(g,*ib,P('#fff0d0'),r=2,shadow=0,bevel=False)
        stp=(body[0]+G(14),body[1]+body[3]-G(32),body[2]-G(28),G(24)); d=ImageDraw.Draw(g)
        c=P('#a02830') if b[5] in ('進行中','等條件') else (P('#c8961e') if b[5]=='完結' else P('#8c7c6c'))
        d.rectangle([stp[0],stp[1],stp[0]+stp[2],stp[1]+stp[3]],outline=c,width=3)
        CS.append((b,bx,tab,body,ib,stp,c))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text5(im,TAG,XB,TB_,ty)
    for b,bx,tab,body,ib,stp,c in CS:
        lock=b[5]=='還不能接'
        mm(im,*boxc(*tab),b[1],10)
        paste_c(im,fic(b[1],L(34),dark=lock),*boxc(*ib))
        tx=(ib[0]+ib[2]+body[0]+body[2])/2*U; mm(im,tx,(body[1]+G(28))*U,b[0],12 if len(b[0])<6 else 11,SUBC if b[0]=='？？？' else INKC)
        mm(im,tx,(body[1]+G(48))*U,f'{b[3]} 章',10,SUBC)
        mm(im,*boxc(*stp),stat(b),11,c[:3])
    mm(im,L(LW/2),(top+G(534))*U,'露出來的紙＝章數，白的＝做完；紅章＝還在辦',11,SUBC)
    faces(im,g); return im
# ── 丙 尋寶路線 ──
def page_trail():
    im,g,top,TAG,XB,TB_,ty=base5()
    PA=(G(10),top+G(94),G(LW-20),G(440)); pbox(g,*PA,PARCH,bevel=False,r=2)
    RW=[]; d=ImageDraw.Draw(g)
    for i,b in enumerate(BK):
        y=top+G(102)+i*G(72); lock=b[5]=='還不能接'
        ib=(G(18),y+G(14),G(46),G(46)); pbox(g,*ib,P('#bebec8') if lock else b[6],r=2,shadow=1)
        n=b[3]; x0=G(84); x1=G(LW-50); cy=y+G(46)
        xs=[x0+(x1-x0)*k//n for k in range(n)]+[x1]
        for k in range(len(xs)-1):   # 虛線路
            for t in range(xs[k],xs[k+1],G(8)): d.rectangle([t,cy-1,t+G(4),cy+1],fill=P('#a0683c') if not lock else P('#bebec8'))
        stops=[]
        for k,x in enumerate(xs[:-1]):
            sb=(x-G(10),cy-G(10),G(20),G(20))
            col=GOLD if k<b[4] else (P('#badaf6') if k==b[4] and b[5] in ('進行中','等條件') else P('#f0e6d0'))
            pbox(g,*sb,col,t=2,r=3,shadow=1,bevel=False); stops.append((k,sb))
        xb=(x1-G(12),cy-G(12),G(24),G(24))
        RW.append((b,y,ib,stops,xb,lock))
    tabbar(im,g,active='案子')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'案子')]); text5(im,TAG,XB,TB_,ty)
    for b,y,ib,stops,xb,lock in RW:
        paste_c(im,fic(b[1],L(34),dark=lock),*boxc(*ib))
        mm(im,(G(84)+G(LW-50))/2*U,(y+G(20))*U,f'{b[0]}・{b[1]}　{stat(b)}',12,SUBC if lock or b[0]=='？？？' else INKC)
        for k,sb in stops:
            if k<b[4]: paste_c(im,uic('打勾',L(13)),*boxc(*sb))
            elif k==b[4] and b[5] in ('進行中','等條件'): paste_c(im,uic('播放',L(13)),*boxc(*sb))
        X=uic('打叉',L(22)) if b[5]!='完結' else uic('寶箱',L(22)) if '寶箱' in A['ui'] else uic('金牌',L(22))
        paste_c(im,X if not lock else X.point(lambda p:p),*boxc(*xb))
    mm(im,L(LW/2),(top+G(540))*U,'一條路一個故事；金＝走過、藍＝現在、紅叉＝結局（寶藏）',10,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_board()),frame(page_folder()),frame(page_trail())]
TT=[('甲（推薦）：線索板','軟木板釘線索卡；紅線＝兩個故事有關聯'),('乙：卷宗夾','牛皮紙夾＋紅色印章；露出來的紙＝章數'),('丙：尋寶路線','一條路一個故事，走到紅叉是結局')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-2d_案件簿_換概念.png'); print(sh.size)
