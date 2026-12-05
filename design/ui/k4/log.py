# K4-5c 地圖上 → 紀錄（點書籤上方那條最近一句）：甲＝一張拉起來的紀錄、上面三個小標籤（對話／動態／信）；乙＝全部混在一條時間線
SRCX=open('/home/claude/k4p/mapdex.py',encoding='utf-8').read()
exec(SRCX[:SRCX.index("ZN=[")])
CL=P('#5ca0e8')
def base9(act):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    d=ImageDraw.Draw(g); d.rectangle([GW//2-14,top+5,GW//2+14,top+7],fill=PAPER2)
    TAG=(G(16),top+G(14),G(70),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,CL); pbox(g,*XB,CREAM2)
    TB_=[]
    if act:
        for i,t in enumerate(['對話','動態','信']):
            bx=(G(14)+i*G(66),top+G(56),G(60),G(30)); pbox(g,*bx,CL if t==act else PAPER2,r=2,shadow=1); TB_.append((t,bx))
        dot=(TB_[2][1][0]+TB_[2][1][2]-G(8),top+G(52),G(12),G(12)); pbox(g,*dot,RED,t=2,r=2,shadow=0,bevel=False)
    return im,g,top,TAG,XB,TB_,act
def text9(im,TAG,XB,TB_,act):
    mm(im,*boxc(*TAG),'紀錄',16,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for t,bx in TB_: mm(im,*boxc(*bx),t,13,'white' if t==act else INKC,stroke=L(1.2) if t==act else 0)
def bubble(g,x,y,w,h,col): pbox(g,x,y,w,h,col,r=3,shadow=1)
def page_talk():
    im,g,top,TAG,XB,TB_,act=base9('對話'); y=top+G(98); B=[]
    for kind,t in [('sec','下午・森林 ①'),('he','老闆，今天蘑菇怪特別多耶！'),('me','多打幾隻，晚上請你吃烤蘑菇'),('he','真的？那我再拚一下！'),('sec','上午・事務所'),('big',('大事：想談挖角的事','你選了「他們給得起，我們也給得起」')),('sec','早上・阿雷的家'),('he','（伸懶腰）今天天氣不錯。')]:
        if kind=='sec': B.append((kind,t,(G(14),y,G(LW-28),G(18)))); y+=G(26)
        elif kind=='he': bx=(G(58),y,G(min(LW-80,len(t)*14+30)),G(40)); bubble(g,*bx,WHITE); fb=(G(14),y,G(38),G(38)); pbox(g,*fb,P('#ffd6aa'),r=2,shadow=0,bevel=False); B.append((kind,t,bx,fb)); y+=G(50)
        elif kind=='me': w=G(min(LW-80,len(t)*14+30)); bx=(G(LW-14)-w,y,w,G(40)); bubble(g,*bx,P('#fff8c8')); B.append((kind,t,bx)); y+=G(50)
        else: bx=(G(14),y,G(LW-28),G(60)); pbox(g,*bx,P('#fff8c8'),r=3,shadow=1); ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=GOLD,width=2); B.append((kind,t,bx)); y+=G(70)
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); text9(im,TAG,XB,TB_,act)
    for it in B:
        kind=it[0]
        if kind=='sec': mm(im,*boxc(*it[2]),'— '+it[1]+' —',11,SUBC)
        elif kind=='he': mm(im,*boxc(*it[2]),it[1],13); paste_c(im,HERO.resize((L(30),L(30)),Image.NEAREST),*boxc(*it[3]))
        elif kind=='me': mm(im,*boxc(*it[2]),it[1],13)
        else: c=boxc(*it[2]); mm(im,c[0],c[1]-L(11),it[1][0]+'　展開 ›',14); mm(im,c[0],c[1]+L(12),it[1][1],11,SUBC)
    mm(im,L(LW/2),(top+G(540))*U,'往上滑看更早的日子',11,SUBC)
    faces(im,g); return im
FEED=[('下午','z1d','阿雷打倒了精英毒蜘蛛！'),('下午','互動','經過那次，阿雷變得謹慎多了。'),('上午','金幣','商會的篷車案做完，事務所收 420 金'),('上午','人際','阿雷跟獵人阿鷹成了好朋友'),('早上','鐵匠','小豆把 6 個鐵礦搬去給老陳'),('昨天','歷代','凱爾來事務所坐了一下午')]
def page_feed():
    im,g,top,TAG,XB,TB_,act=base9('動態'); RW=[]
    for i,(t,ic,s) in enumerate(FEED):
        bx=(G(14),top+G(98)+i*G(66),G(LW-28),G(58)); pbox(g,*bx,WHITE,r=2,shadow=1); ib=(bx[0]+G(8),bx[1]+G(8),G(42),G(42)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False); RW.append((t,ic,s,bx,ib))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); text9(im,TAG,XB,TB_,act)
    for t,ic,s,bx,ib in RW:
        paste_c(im,mon(ic,L(30)) if ic.startswith('z') else uic(ic,L(28)),*boxc(*ib)); tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(20))*U,s,12 if len(s)<16 else 11); mm(im,tx,(bx[1]+G(42))*U,t,10,SUBC)
    mm(im,L(LW/2),(top+G(510))*U,'阿雷做了什麼、變了什麼，都寫在這裡',11,SUBC)
    faces(im,g); return im
def page_mail():
    im,g,top,TAG,XB,TB_,act=base9('信'); RW=[]
    for i,(who,face,t,new) in enumerate([('凱爾（第 1 代）','08_00','女兒會走路了！',1),('精靈伯爵','07_00','請貴事務所來一趟',0),('阿雷的媽媽','07_03','那孩子有沒有好好吃飯？',0)]):
        bx=(G(14),top+G(98)+i*G(66),G(LW-28),G(58)); pbox(g,*bx,P('#fff8c8') if new else WHITE,r=2,shadow=1); RW.append((who,face,t,new,bx))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); text9(im,TAG,XB,TB_,act)
    for who,face,t,new,bx in RW:
        paste_c(im,tile(face,L(32)),(bx[0]+G(28))*U,(bx[1]+bx[3]/2)*U); tx=(bx[0]+G(56)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(20))*U,who+('　新的' if new else ''),12); mm(im,tx,(bx[1]+G(40))*U,'「'+t+'」',11,SUBC)
    # 打開凱爾的信
    g2=lay(); py=top+G(250); PB=(G(28),py,G(LW-56),G(270)); pbox(g2,*PB,P('#fffaf0'),r=3,shadow=3)
    d=ImageDraw.Draw(g2)
    for k in range(6): d.rectangle([PB[0]+G(16),py+G(64)+k*G(28),PB[0]+PB[2]-G(16),py+G(64)+k*G(28)],fill=P('#badaf6'))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,90))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(28))*U,'凱爾的信',16)
    for k,l in enumerate(['莉絲老闆：','女兒會走路了，第一步就往門口走，','米娜說像我，一下都坐不住。','聽說阿雷打倒了毒蜘蛛，','替我跟他說一聲「幹得好」。','　　　　　　　　　　　凱爾']):
        ImageDraw.Draw(im).text(((PB[0]+G(22))*U,(py+G(54)+k*G(28))*U),l,font=FH(L(12)),fill=INKC,anchor='lm')
    faces(im,g); return im
def page_mix():
    im,g,top,TAG,XB,TB_,act=base9(None); y=top+G(60); RW=[]
    for kind,t,s in [('對話','he','老闆，今天蘑菇怪特別多耶！'),('動態','z1d','阿雷打倒了精英毒蜘蛛！'),('對話','me','多打幾隻，晚上請你吃烤蘑菇'),('信','08_00','凱爾來信：女兒會走路了！'),('動態','互動','經過那次，阿雷變得謹慎多了。'),('動態','金幣','商會的篷車案做完，事務所收 420 金')]:
        bx=(G(14),y,G(LW-28),G(58)); pbox(g,*bx,{'對話':WHITE,'動態':P('#e6ecf5'),'信':P('#fff8c8')}[kind],r=2,shadow=1); RW.append((kind,t,s,bx)); y+=G(66)
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); text9(im,TAG,XB,TB_,act)
    for kind,t,s,bx in RW:
        ic=HERO.resize((L(28),L(28)),Image.NEAREST) if t=='he' else (AG.resize((L(28),L(28)),Image.NEAREST) if t=='me' else (mon(t,L(28)) if t.startswith('z') else (tile(t,L(28)) if '_' in t else uic(t,L(26)))))
        paste_c(im,ic,(bx[0]+G(26))*U,(bx[1]+bx[3]/2)*U); tx=(bx[0]+G(52)+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(20))*U,s,12 if len(s)<16 else 11); mm(im,tx,(bx[1]+G(40))*U,kind,10,SUBC)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_talk()),frame(page_feed()),frame(page_mail()),frame(page_mix())]
TT=[('甲（推薦）：對話','阿雷的話靠左白色、你的話靠右淡黃；大事收成一張卡'),('甲：動態','阿雷做了什麼、變了什麼，一行一件'),('甲：信','新的淡黃；點了打開一張信紙'),('乙：全部混在一條','照時間排，但對話會被打斷')]
fw=ims[0].width; W=fw*4+L(100); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5c_紀錄.png'); print(sh.size)
