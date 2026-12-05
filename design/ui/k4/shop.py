# K4-4f 倉庫 → 商店：先定賣什麼，三個做法各畫一頁（甲推薦：藥水、卷軸、禮物、便當；乙＝甲＋鑰匙；丙＝只有藥水和禮物）
SRCC=open('/home/claude/k4p/chest.py',encoding='utf-8').read()
exec(SRCC[:SRCC.index("SH=[")])
def ken(t,size): return Image.open(KT+t+'.png').convert('RGBA').resize((size,size),Image.NEAREST)
def rdec(k):
    v=A['room'][k]; im=Image.new('RGBA',(v['w'],v['h'])); px=im.load()
    for i,ch in enumerate(v['px']):
        if ch!=' ': px[i%v['w'],i//v['w']]=hx(v['pal'][ord(ch)-35])
    im=im.crop(im.getbbox()); return im
def fit(im,size): s=size/max(im.size); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)

# 12/5 17:08 開發者：甜點禮盒、花束、便當圖示要改 → 照 Kenney 畫法新畫（16 格、外框 2 格、Kenney 調色盤）；鑰匙改用 Kenney Tiny Town 的鑰匙
def _gift(x,y):
    if y in (2,3) and x in (5,6,9,10): return '#fee761'
    if y==4 and 4<=x<=11: return '#fee761' if x in (7,8) else None
    if 5<=y<=6 and 2<=x<=13: return '#fee761' if x in (7,8) else '#ff9493'
    if 7<=y<=13 and 3<=x<=12:
        if x in (7,8): return '#feae34' if y>11 else '#fee761'
        return '#b55088' if y>=12 else '#f6757a'
def _flower(x,y):
    for cx,cy,c,l in [(5,4.5,'#e43b44','#ff9493'),(10.5,4.5,'#fee761','#ffffff'),(7.8,2.8,'#f6757a','#ffffff')]:
        dx,dy=x+.5-cx,y+.5-cy
        if dx*dx+dy*dy<=3.4: return l if dx+dy<-1 else c
    if 6<=y<=8 and 4<=x<=11: return '#63c74d' if (x+y)%3 else '#3e8948'
    if 9<=y<=13:
        w=(13-y)//2+1
        if 7-w<=x<=8+w: return '#e43b44' if y==10 else ('#ffffff' if x<=7 else '#c0cbdc')
def _bento(x,y):
    if not (2<=x<=13 and 4<=y<=12): return None
    if y in (4,12) or x in (2,13): return '#a22633'
    if x==8: return '#a22633'
    if x<8: return '#262b44' if (x,y) in ((4,6),(6,9),(5,10)) else '#ffffff'
    if y<=7: return '#fee761'
    if y<=9: return '#63c74d'
    return '#e43b44'
KTT='/home/claude/dw/design/assets/kenney-tiny-town/tiles/'
def ikon(f,s): return _icon(f).resize((s,s),Image.NEAREST)
IT={'血量藥水（小）':(lambda s:ken('09_07',s),'20'),'體力藥水（小）':(lambda s:ken('09_06',s),'20'),'魔力藥水（小）':(lambda s:ken('09_08',s),'25'),
    '強化卷軸 +2%':(lambda s:mic('s0',s),'40'),'強化卷軸 +6%':(lambda s:mic('s1',s),'120'),
    '甜點禮盒':(lambda s:ikon(_gift,s),'30'),'好酒':(lambda s:fit(rdec('mug'),s),'60'),'花束':(lambda s:ikon(_flower,s),'15'),
    '便當':(lambda s:ikon(_bento,s),'20'),'鑰匙':(lambda s:Image.open(KTT+'09_08.png').convert('RGBA').resize((s,s),Image.NEAREST),'300')}
SETS={'甲':[('藥水',['血量藥水（小）','體力藥水（小）','魔力藥水（小）']),('強化卷軸',['強化卷軸 +2%','強化卷軸 +6%']),('禮物、便當',['甜點禮盒','好酒','花束','便當'])],
      '乙':[('藥水',['血量藥水（小）','體力藥水（小）','魔力藥水（小）']),('強化卷軸、鑰匙（鑰匙這個月還能買 2 把）',['強化卷軸 +2%','強化卷軸 +6%','鑰匙']),('禮物、便當',['甜點禮盒','好酒','花束','便當'])],
      '丙':[('藥水',['血量藥水（小）','體力藥水（小）','魔力藥水（小）']),('禮物',['甜點禮盒','好酒','花束'])]}
def page(k):
    im,g,top,TAG,XB,TB_,ty=base8('商店')
    HB=(G(14),top+G(96),G(LW-28),G(56)); pbox(g,*HB,P('#fff8c8'),r=3,shadow=1)
    FB=(HB[0]+G(8),HB[1]+G(6),G(44),G(44)); pbox(g,*FB,P('#ffd6aa'),r=2,shadow=0,bevel=False)
    y=top+G(162); SEC=[]
    for title,items in SETS[k]:
        hb=(G(14),y,G(LW-28),G(24)); pbox(g,*hb,PAPER2,r=2,shadow=1); y+=G(30); cells=[]
        for i,n in enumerate(items):
            bx=(G(14)+(i%4)*G(91),y+(i//4)*G(92),G(85),G(86)); pbox(g,*bx,WHITE,r=2,shadow=1)
            bb=(bx[0]+G(8),bx[1]+bx[3]-G(24),bx[2]-G(16),G(18)); pbox(g,*bb,GOLD,t=2,r=2,shadow=1); cells.append((n,bx,bb))
        y+=((len(items)+3)//4)*G(92)+G(4); SEC.append((title,hb,cells))
    tabbar(im,g,active='倉庫')
    im=finish(im,g,[hud_text,lambda i:tab_text(i,'倉庫')]); text8(im,TAG,XB,TB_,ty,'商店')
    paste_c(im,tile('07_04',L(36)),*boxc(*FB)); tx=(FB[0]+FB[2]+HB[0]+HB[2])/2*U
    mm(im,tx,(HB[1]+G(19))*U,'商店的瑪莎：「今天要買什麼呀？」',12); mm(im,tx,(HB[1]+G(39))*U,'事務所付錢・買的東西放倉庫',10,SUBC)
    for title,hb,cells in SEC:
        mm(im,*boxc(*hb),title,11)
        for n,bx,bb in cells:
            f,price=IT[n]; paste_c(im,f(L(30)),(bx[0]+bx[2]/2)*U,(bx[1]+G(22))*U)
            nm=n.replace('強化卷軸 ','卷軸 '); mm(im,(bx[0]+bx[2]/2)*U,(bx[1]+G(46))*U,nm,9 if len(nm)>5 else 10)
            mm(im,*boxc(*bb),f'{price} 金',9)
    faces(im,g); return im
def frame(im):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(52),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(60),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
ims=[frame(page('甲')),frame(page('乙')),frame(page('丙'))]
TT=[('甲（定案）：藥水、卷軸、禮物、便當','卷軸用遊戲裡的卷軸圖示'),('乙：甲＋鑰匙','鑰匙很貴、一個月限買幾把'),('丙：只賣藥水和禮物','卷軸、便當都要另外拿')]
fw=ims[0].width; W=fw*3+L(80); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-4f_商店.png'); print(sh.size)
