# K4-5a 地圖上 → 小地圖點一層的小卡＋怪物圖鑑（小地圖本身 K2-3 已定：上面選路線、下面一層一層錯開、藤蔓連起來）
SRCM=open('/home/claude/k4p/mats.py',encoding='utf-8').read()
exec(SRCM[:SRCM.index("C4=")]); C4=P("#3c8c46")
def dec(v):
    im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(v['pal'][ord(ch)-35])
    return im.crop(im.getbbox())
def mon(k,size,shadow=False):
    im=dec(A['mon'][k]); s=size/max(im.size); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
    if shadow: im=Image.merge('RGBA',[c.point(lambda p:60) for c in im.split()[:3]]+[im.split()[3]])
    return im
ZN=['草原','森林','荒地','礦坑','海岸','雪山','魔王城']
MON=[('z1a','蘑菇怪',['森林入口','森林 ①'],86,['1_0']),('z1b','哥布林',['森林 ①','森林 ②'],41,['1_2']),('z1c','樹樁怪',['森林 ②'],12,['1_1']),
     ('z1d','毒蜘蛛',['森林 ②','森林深處'],3,['1_3']),('z1e','哥布林首領（強敵）',['森林深處'],0,['e1'])]
def sheet(tag,col=P('#5ca0e8')):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    top=G(166); pbox(g,G(4),top,G(LW-8),GH-top+20,CREAM,bevel=False,r=4)
    TAG=(G(16),top+G(14),G(84),G(34)); XB=(G(LW-54),top+G(12),G(36),G(36)); pbox(g,*TAG,col); pbox(g,*XB,CREAM2)
    ZB=[]
    for i,z in enumerate(ZN):
        bx=(G(14)+(i%4)*G(91),top+G(58)+(i//4)*G(36),G(85),G(30)); op=i<2
        pbox(g,*bx,(C4 if z=='森林' else CREAM2) if op else P('#d8c8b0'),r=2,shadow=1); ZB.append((z,op,bx))
    return im,g,top,TAG,XB,ZB
def stext(im,TAG,XB,ZB,tag):
    mm(im,*boxc(*TAG),tag,15,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20)
    for z,op,bx in ZB: mm(im,*boxc(*bx),z,13,'white' if z=='森林' else (INKC if op else SUBC),stroke=L(1.2) if z=='森林' else 0)
def page_layer():
    im,g,top,TAG,XB,ZB=sheet('小地圖')
    LY=[('森林入口（地面）','簡單・獵人小屋・採集點',CREAM2),('森林 ①','阿雷在這・普通',GOLD),('森林 ②','偏強的怪・再打倒 34 隻開放',CREAM2),('森林深處','？',P('#d8c8b0'))]
    LB=[]
    for i,(n,sub,c) in enumerate(LY):
        bx=(G(14)+i*G(14),top+G(140)+i*G(70),G(LW-28)-i*G(14),G(60)); pbox(g,*bx,c,r=3,shadow=1); LB.append((n,sub,bx))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); stext(im,TAG,XB,ZB,'小地圖')
    for n,sub,bx in LB:
        tx=(bx[0]+bx[2]/2)*U; mm(im,tx,(bx[1]+G(20))*U,n,14); mm(im,tx,(bx[1]+G(42))*U,sub,11,SUBC)
    paste_c(im,HERO.resize((L(34),L(34)),Image.NEAREST),(LB[1][2][0]+LB[1][2][2]-G(28))*U,(LB[1][2][1]+G(30))*U)
    faces(im,g)
    # 點「森林 ①」跳小卡
    g2=lay(); py=top+G(130); PB=(G(20),py,G(LW-40),G(400)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IN=(G(32),py+G(52),G(LW-64),G(92)); pbox(g2,*IN,WHITE,bevel=False)
    MB=[]
    for i,(k,n,where,kill,drops) in enumerate([m for m in MON if '森林 ①' in m[2]]):
        bx=(G(32)+i*G(110),py+G(176),G(102),G(100)); pbox(g2,*bx,WHITE,r=3,shadow=1); MB.append((k,n,kill,drops,bx))
    BB=[]
    for i,t in enumerate(['叫阿雷去這層','看森林的圖鑑']):
        bx=(G(36)+i*G(164),py+G(334),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'森林 ①',17); mm(im,*boxc(*X2),'×',18)
    twocol(im,*IN,[('難度','普通（戰力 128／建議 140）'),('有什麼','採集點・往下 ② 還要打倒 34 隻'),('委託','公會板 2 件在這層')],ks=12,vs=12)
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(162))*U,'這層的怪',11,SUBC)
    for k,n,kill,drops,bx in MB:
        cx=(bx[0]+bx[2]/2)*U; paste_c(im,mon(k,L(36)),cx,(bx[1]+G(28))*U); mm(im,cx,(bx[1]+G(60))*U,n,12); mm(im,cx,(bx[1]+G(80))*U,f'打倒 {kill} 隻',10,SUBC)
    for t,bx in BB: mm(im,*boxc(*bx),t,14)
    return im
def page_dex(popup=False):
    im,g,top,TAG,XB,ZB=sheet('怪物圖鑑',P('#8c6ec8'))
    PR=(G(14),top+G(140),G(LW-28),G(30)); pbox(g,*PR,P('#fff8c8'),r=2,shadow=1)
    MC=[]
    for i,m in enumerate(MON):
        bx=(G(14)+(i%2)*G(185),top+G(180)+(i//2)*G(112),G(178),G(104)); seen=m[3]>0; on=popup and i==1
        pbox(g,*bx,GOLDL if on else (WHITE if seen else P('#e6dccc')),r=3,shadow=1)
        if 'z1e'==m[0]: ImageDraw.Draw(g).rectangle([bx[0]+2,bx[1]+2,bx[0]+bx[2]-3,bx[1]+bx[3]-3],outline=RED,width=2)
        ib=(bx[0]+G(8),bx[1]+G(10),G(58),G(58)); pbox(g,*ib,CREAM2,r=2,shadow=0,bevel=False); MC.append((m,bx,ib,seen))
    tabbar(im,g)
    im=finish(im,g,[hud_text,lambda i:tab_text(i)]); stext(im,TAG,XB,ZB,'怪物圖鑑')
    mm(im,*boxc(*PR),'森林：見過 4／5 種・紅框＝強敵',12)
    for m,bx,ib,seen in MC:
        k,n,where,kill,drops=m; paste_c(im,mon(k,L(46),shadow=not seen),*boxc(*ib)); tx=(ib[0]+ib[2]+bx[0]+bx[2])/2*U
        nm=n if seen else '？？？'; mm(im,tx,(bx[1]+G(24))*U,nm if len(nm)<6 else nm.replace('（強敵）',''),13,INKC if seen else SUBC)
        mm(im,tx,(bx[1]+G(46))*U,f'打倒 {kill} 隻' if seen else '還沒見過',10,SUBC)
        if seen: paste_c(im,mic(drops[0],L(18)),tx,(bx[1]+G(66))*U)
        mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(90))*U,'出沒：'+'、'.join(where),9,SUBC)
    faces(im,g)
    if popup:
        k,n,where,kill,drops=MON[1]
        g2=lay(); py=top+G(130); PB=(G(20),py,G(LW-40),G(330)); pbox(g2,*PB,CREAM,r=4)
        X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
        IB=(G(36),py+G(50),G(86),G(86)); pbox(g2,*IB,WHITE,r=3,shadow=1)
        IN=(G(32),py+G(150),G(LW-64),G(156)); pbox(g2,*IN,WHITE,bevel=False)
        im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
        mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,n,17); mm(im,*boxc(*X2),'×',18)
        paste_c(im,mon(k,L(66)),*boxc(*IB))
        mm(im,(G(134)+G(LW-40))/2*U,(py+G(76))*U,'阿雷打倒 41 隻',14); mm(im,(G(134)+G(LW-40))/2*U,(py+G(100))*U,'最多一次被打掉一半的血',11,SUBC)
        twocol(im,*IN,[('出沒','森林 ①、森林 ②'),('常掉','哥布林耳環（零件）'),('少見','哥布林的短刀（加成）'),('強敵版','哥布林首領（森林深處）'),('小提醒','成群出現，謹慎的阿雷會早點撤')],ks=12,vs=12)
    return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_layer()),frame(page_dex()),frame(page_dex(True))]
TT=[('小地圖點一層跳小卡','難度、有什麼、這層的怪；「看森林的圖鑑」'),('怪物圖鑑（推薦放小地圖裡）','上面選區；一種一格：打倒幾隻、常掉什麼、出沒'),('點一種怪跳小卡','出沒、常掉、少見、強敵版、小提醒')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5a_小地圖與怪物圖鑑.png'); print(sh.size)
