# K4-5c 動態：時間放左上角或右上角（小牌掛在每一行的上角）
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
def page_feed2(side):
    im,g,top,TAG,XB,TB_,act=base9('動態'); RW=[]
    for i,(t,ic,s) in enumerate(FEED):
        bx=(G(14),top+G(98)+i*G(68),G(LW-28),G(60)); pbox(g,*bx,WHITE,r=2,shadow=1)
        ib=(bx[0]+G(8),bx[1]+G(10),G(40),G(40)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False)
        cw=G(44); cx=bx[0]+G(56) if side=='L' else bx[0]+bx[2]-cw-G(8)
        ch=(cx,bx[1]+G(6),cw,G(18)); pbox(g,*ch,CL,r=2,shadow=0,bevel=False)
        RW.append((t,ic,s,bx,ib,ch))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); text9(im,TAG,XB,TB_,act)
    for t,ic,s,bx,ib,ch in RW:
        paste_c(im,mon(ic,L(28)) if ic.startswith('z') else uic(ic,L(26)),*boxc(*ib)); tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
        mm(im,tx,(bx[1]+G(40))*U,s,12 if len(s)<16 else 11)
        mm(im,*boxc(*ch),t,10,'white',stroke=L(1))
    mm(im,L(LW/2),(top+G(540))*U,'阿雷做了什麼、變了什麼，都寫在這裡',11,SUBC)
    faces(im,g); return im
ims=[frame(page_feed2('L')),frame(page_feed2('R'))]
TT=[('甲（推薦）：左上角、收在格子裡','時間緊貼圖示右邊，先看時間再讀事情'),('乙：右上角、收在格子裡','先讀事情，時間在右邊角落')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5c_動態時間位置_格內.png'); print(sh.size)
