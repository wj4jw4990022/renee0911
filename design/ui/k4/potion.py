# K4-4b 倉庫 → 藥水：甲＝上面阿雷身上帶的、中間藥水櫃 3×3（血量體力魔力 × 小中大）、下面草藥請診所做；點一瓶跳小卡；乙＝清單
SRCM=open('/home/claude/k4p/mats.py',encoding='utf-8').read()
exec(SRCM[:SRCM.index("# 素材：key")])
SRCE=open('/home/claude/k4p/equip.py',encoding='utf-8').read()
exec(SRCE[SRCE.index("# 寶物圖示"):SRCE.index("def _clover")])
KC={'血量':('#de4646','#f49696','#a02830'),'體力':('#78be60','#b6e48c','#3c8c46'),'魔力':('#5ca0e8','#badaf6','#3468c4')}
def pot(kind,size_k,size):
    c,l,dk=KC[kind]; r={'小':3.2,'中':4.2,'大':5.2}[size_k]; cy=10.5 if size_k!='大' else 9.6
    def f(x,y):
        if 6<=x<=9 and y in (1,2): return '#b07848'   # 木塞
        if 7<=x<=8 and 3<=y<=4: return '#e6ecf5'      # 瓶頸
        dx,dy=x+.5-8,y+.5-cy
        if dx*dx+dy*dy<=r*r:
            if dy<-r*.25: return '#e6ecf5'            # 上面空的玻璃
            return l if dx+dy<-1 else (dk if dx+dy>2 else c)
    return _icon(f).resize((size,size),Image.NEAREST)
STOCK={('血量','小'):6,('血量','中'):3,('血量','大'):0,('體力','小'):2,('體力','中'):0,('體力','大'):0,('魔力','小'):1,('魔力','中'):0,('魔力','大'):0}
def page_a(popup=False):
    im,g,top,TAG,XB,TB_,ty=base8('藥水')
    BG=(G(14),top+G(96),G(LW-28),G(78)); pbox(g,*BG,P('#fff8c8'),r=3,shadow=1)
    BS=[]
    for i,(k,n,need) in enumerate([('血量',3,3),('體力',1,0),('魔力',0,0)]):
        bx=(BG[0]+G(110)+i*G(82),BG[1]+G(10),G(72),G(58)); pbox(g,*bx,WHITE,r=2,shadow=1); BS.append((k,n,need,bx))
    CB=(G(14),top+G(184),G(LW-28),G(226)); pbox(g,*CB,P('#a0683c'),r=2,shadow=2,bevel=False)
    d=ImageDraw.Draw(g); CS=[]
    for r_,k in enumerate(['血量','體力','魔力']):
        y=CB[1]+G(32)+r_*G(64); d.rectangle([CB[0]+G(6),y+G(52),CB[0]+CB[2]-G(6),y+G(57)],fill=P('#dea070'))
        for c_,sz in enumerate(['小','中','大']):
            bx=(CB[0]+G(78)+c_*G(92),y,G(82),G(50)); n=STOCK[(k,sz)]; on=popup and k=='血量' and sz=='中'
            pbox(g,*bx,GOLDL if on else (P('#fff0d0') if n else P('#c9a27a')),r=2,shadow=0,bevel=False)
            cb=(bx[0]+bx[2]-G(26),bx[1]+bx[3]-G(14),G(30),G(16)); pbox(g,*cb,WHITE,t=2,r=2,shadow=1); CS.append((k,sz,n,bx,cb,y))
    HB=(G(14),top+G(420),G(LW-28),G(110)); pbox(g,*HB,WHITE,bevel=False)
    MK=(HB[0]+HB[2]-G(120),HB[1]+G(56),G(110),G(40)); pbox(g,*MK,GOLD,r=3,shadow=1)
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'藥水')
    paste_c(im,HERO.resize((L(30),L(30)),Image.NEAREST),(BG[0]+G(54))*U,(BG[1]+G(22))*U); mm(im,(BG[0]+G(54))*U,(BG[1]+G(48))*U,'阿雷身上',11); mm(im,(BG[0]+G(54))*U,(BG[1]+G(64))*U,'每天早上補',9,SUBC)
    for k,n,need,bx in BS:
        paste_c(im,pot(k,'小',L(26)),(bx[0]+bx[2]/2)*U,(bx[1]+G(20))*U); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(46))*U,f'{n}／至少 {need}',10)
    mm(im,(CB[0]+CB[2]/2)*U,(CB[1]+G(15))*U,'事務所的藥水櫃（小＝商店買；中、大＝草藥請診所做）',10,'white',stroke=L(1))
    for k,sz,n,bx,cb,y in CS:
        if sz=='小': mm(im,(CB[0]+G(40))*U,(y+G(25))*U,k,13,'white',stroke=L(1.2))
        ic=pot(k,sz,L(32))
        if not n: ic=Image.merge('RGBA',[c_.point(lambda p:int(p*.45)) for c_ in ic.split()[:3]]+[ic.split()[3]])
        paste_c(im,ic,(bx[0]+bx[2]/2-G(10))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+bx[2]-G(18))*U,(bx[1]+G(14))*U,sz,11,SUBC); mm(im,*boxc(*cb),str(n),10)
    mm(im,(HB[0]+HB[2]/2)*U,(HB[1]+G(16))*U,'做中、大級藥水',11,SUBC)
    cxh=(HB[0]+MK[0])/2*U
    paste_c(im,uic('草原',L(22)),cxh-L(46),(HB[1]+G(52))*U); mm(im,cxh+L(12),(HB[1]+G(52))*U,'草藥 14 個',13)
    mm(im,cxh,(HB[1]+G(78))*U,'3 個做 1 瓶中級，工錢 20 金',10,SUBC)
    mm(im,*boxc(*MK),'請診所做',13)
    faces(im,g)
    if popup: im=pot_card(im,top)
    return im
def pot_card(im,top):
    g2=lay(); py=top+G(110); PB=(G(20),py,G(LW-40),G(330)); pbox(g2,*PB,CREAM,r=4)
    X2=(G(LW-62),py+G(10),G(32),G(32)); pbox(g2,*X2,CREAM2,r=2)
    IB=(G(36),py+G(52),G(68),G(68)); pbox(g2,*IB,WHITE,r=3,shadow=1)
    IN=(G(32),py+G(132),G(LW-64),G(118)); pbox(g2,*IN,WHITE,bevel=False)
    BB=[]
    for i,t in enumerate(['現在給阿雷 1 瓶','先不要']):
        bx=(G(36)+i*G(164),py+G(266),G(152),G(46)); pbox(g2,*bx,GOLD if i==0 else CREAM2,r=3); BB.append((t,bx))
    im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,110))); im.alpha_composite(up(g2))
    mm(im,(PB[0]+PB[2]/2)*U,(py+G(26))*U,'中級血量藥水',17); mm(im,*boxc(*X2),'×',18)
    paste_c(im,pot('血量','中',L(56)),*boxc(*IB))
    mm(im,(G(116)+G(LW-40))/2*U,(py+G(72))*U,'櫃子裡有 3 瓶',14); mm(im,(G(116)+G(LW-40))/2*U,(py+G(96))*U,'荒地、礦坑用這級',11,SUBC)
    twocol(im,*IN,[('效果','回一半血量'),('怎麼來','草藥 3 個＋工錢 20 金，診所做'),('商店','買不到（只賣小級）'),('助理','照「至少帶幾瓶」自動補')],ks=12,vs=12)
    for t,bx in BB: mm(im,*boxc(*bx),t,14 if len(t)<6 else 12)
    return im
def page_b():
    im,g,top,TAG,XB,TB_,ty=base8('藥水'); RW=[]
    for i,(k,sz) in enumerate([(k,sz) for k in ['血量','體力','魔力'] for sz in ['小','中','大']]):
        bx=(G(14),top+G(96)+i*G(48),G(LW-28),G(42)); pbox(g,*bx,WHITE,r=2,shadow=1); RW.append((k,sz,bx))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'藥水')
    for k,sz,bx in RW:
        paste_c(im,pot(k,sz,L(28)),(bx[0]+G(24))*U,(bx[1]+bx[3]/2)*U); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+bx[3]/2)*U,f'{sz}級{k}藥水　櫃子 {STOCK[(k,sz)]} 瓶',12)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page_a()),frame(page_a(True)),frame(page_b())]
TT=[('甲（推薦）：身上、藥水櫃、做藥水','上面阿雷帶著幾瓶；中間木頭藥水櫃；下面草藥'),('甲：點一瓶跳小卡','效果、怎麼來、商店買不買得到'),('乙：一種一行清單','簡單，但看不出阿雷身上帶多少')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4b_藥水.png'); print(sh.size)
