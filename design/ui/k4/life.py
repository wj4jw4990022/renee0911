# K4-6f 阿雷的一生（這一代結束時跳出來）：甲＝整頁一本「一生」，照片串起時間線、遺憾、最後一句；乙＝直接用歷代那張小卡
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
PURP=P('#8c6ec8'); GRNT=P('#3c8c46')
TL=[(18,'互動','跟莉絲事務所簽約'),(21,'z1d','打倒精英毒蜘蛛'),(24,'金牌','武鬥大會冠軍・武鬥王'),(27,'戀人','跟雪兒結婚'),(33,'代表作','年度大賞・最佳搭檔'),(46,'休息','退休，回村裡開了間小店')]
def page_a(alive=True):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,140))); g=lay(); hud(im,g); d=ImageDraw.Draw(g)
    C=(G(8),G(146),G(LW-16),G(574)); pbox(g,*C,P('#fffaf0'),r=4,shadow=3)
    PF=(C[0]+G(12),C[1]+G(12),G(84),G(84)); pbox(g,*PF,WOOD,r=2,shadow=1); pbox(g,PF[0]+G(8),PF[1]+G(8),PF[2]-G(16),PF[3]-G(16),P('#dbe8ff'),r=0,shadow=0,bevel=False)
    TG=(PF[0]+PF[2]+G(10),C[1]+G(70),G(118),G(20)); pbox(g,*TG,PURP,r=2,shadow=0,bevel=False)
    HP=(C[0]+G(12),C[1]+G(106),C[2]-G(24),G(30)); pbox(g,*HP,P('#e6f2d8'),r=2,shadow=1)
    # 時間線
    x0=C[0]+G(50); y0=C[1]+G(150); RW=[]
    d.rectangle([x0-1,y0+G(8),x0+1,y0+G(6)*0+len(TL)*G(40)-G(14)],fill=OUTC)
    for i,(age,ic,t) in enumerate(TL):
        y=y0+i*G(40); dot=(x0-G(7),y+G(4),G(14),G(14)); pbox(g,*dot,GOLD if ic in('金牌','代表作') else WHITE,t=2,r=2,shadow=0,bevel=False)
        ph=(x0+G(14),y,G(34),G(34)); pbox(g,*ph,WHITE,r=1,shadow=1); RW.append((age,ic,t,y,ph))
    RG=(C[0]+G(12),y0+len(TL)*G(40)+G(4),C[2]-G(24),G(48)); pbox(g,*RG,P('#ececec'),r=2,shadow=1)
    LW_=(C[0]+G(12),RG[1]+RG[3]+G(8),C[2]-G(24),G(50)); pbox(g,*LW_,P('#fff8c8'),r=3,shadow=1)
    B1=(C[0]+G(12),C[1]+C[3]-G(48),(C[2]-G(30))//2,G(36)); B2=(B1[0]+B1[2]+G(6),B1[1],B1[2],G(36)); pbox(g,*B1,CREAM2); pbox(g,*B2,GRN)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    paste_c(im,HERO.resize((L(52),L(52)),Image.NEAREST),*boxc(*PF))
    tx=(PF[0]+PF[2]+C[0]+C[2])/2*U
    mm(im,tx,(C[1]+G(26))*U,'阿雷的一生',18); mm(im,tx,(C[1]+G(50))*U,'第 1 代・跟你合作 28 年',12,SUBC)
    mm(im,*boxc(*TG),'武鬥王',10,'white',stroke=L(1))
    ImageDraw.Draw(im).text(((TG[0]+TG[2]+G(8))*U,(TG[1]+TG[3]/2)*U),'18～46 歲',font=FH(L(10)),fill=SUBC,anchor='lm')
    mm(im,*boxc(*HP),'他這一生過得很幸福',13,GRNT[:3])
    for age,ic,t,y,ph in RW:
        ImageDraw.Draw(im).text(((x0-G(12))*U,(y+G(11))*U),str(age),font=FH(L(11)),fill=SUBC,anchor='rm')
        paste_c(im,mon(ic,L(24)) if ic.startswith('z') else uic(ic,L(22)),*boxc(*ph))
        ImageDraw.Draw(im).text(((ph[0]+ph[2]+G(10))*U,(y+G(17))*U),t,font=FH(L(12)),fill=INKC,anchor='lm')
    c=boxc(*RG); mm(im,c[0],c[1]-L(11),'遺憾',10,SUBC); mm(im,c[0],c[1]+L(9),'答應帶他去看海，沒做到',12,P('#6b6f75'))
    c=boxc(*LW_); mm(im,c[0],c[1]-L(11),'他最後對你說',10,SUBC); mm(im,c[0],c[1]+L(9),'「老闆，跟你一起的日子，很好。」',12)
    mm(im,*boxc(*B1),'看一起的照片',12); mm(im,*boxc(*B2),'選下一代 ›',13,'white',stroke=L(1.2))
    mm(im,(C[0]+C[2]/2)*U,(C[1]+C[3]-G(62))*U,'他的人生還在繼續，老了以後這裡會補上後半段',9,SUBC)
    faces(im,g); return im
LEG=open('/home/claude/k4p/legacy.py',encoding='utf-8').read()
NS={}; exec(LEG[:LEG.index("ims=[")],NS)
ims=[frame(page_a()),NS['frame'](NS['page_a'](True))]
TT=[('甲（推薦）：整頁「阿雷的一生」','這一代結束時跳出來：過得好不好、照片串起的時間線、遺憾、最後一句'),('乙：直接用歷代那張小卡','跟事務所→歷代點開的一樣，比較簡單')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(13)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-6f_阿雷的一生.png'); print(sh.size)
