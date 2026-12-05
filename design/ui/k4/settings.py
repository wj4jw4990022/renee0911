# K4-5e 設定（點右上齒輪）：甲＝一頁放完、分四段；乙＝上面四個小標籤分頁
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
GRY=P('#c8c0b0')
SECS=[('遊戲',[('時間','速度',('seg',['×1','×3','×10'],0),None),
              ('設定','看選單時',('seg',['走','慢','停'],1),None),
              ('暫停','暫停',('tg',0),None),
              ('月亮','關掉時照樣過日子',('tg',0),'單機版才有；打開就照線上版補日子')]),
      ('顯示',[('文字','字的大小',('seg',['中','大'],0),None),('飄字','飄字',('tg',1),None)]),
      ('存檔',[('還原','清除前的進度',('btn',['還原']),None),('匯出','搬家',('btn',['匯出','匯入']),None)]),
      ('App',[('手機','加到主畫面',('ic','問號'),None),('鈴鐺','通知',('tg',1),None),('重新整理','載入最新版',('btn',['更新']),None)])]
def ctl(g,spec,x1,cy):
    """右邊控制項，x1＝右緣；回傳要寫字的格"""
    out=[]; k=spec[0]
    if k=='seg':
        n=len(spec[1]); w=G(34); x=x1-n*w
        for i,t in enumerate(spec[1]):
            bx=(x+i*w,cy-G(13),w-G(2),G(26)); pbox(g,*bx,GRN if i==spec[2] else PAPER2,r=2,shadow=1); out.append((t,bx,i==spec[2]))
    elif k=='tg':
        bx=(x1-G(50),cy-G(12),G(50),G(24)); pbox(g,*bx,GRN if spec[1] else GRY,r=3,shadow=0,bevel=False)
        kb=(bx[0]+(G(28) if spec[1] else G(4)),cy-G(9),G(18),G(18)); pbox(g,*kb,WHITE,t=2,r=2,shadow=0,bevel=False)
    elif k=='btn':
        x=x1
        for t in reversed(spec[1]):
            bx=(x-G(52),cy-G(13),G(50),G(26)); pbox(g,*bx,CREAM2,r=2,shadow=1); out.append((t,bx,False)); x-=G(56)
    elif k=='ic': out.append(('@'+spec[1],(x1-G(28),cy-G(13),G(26),G(26)),False))
    return out
def rows_draw(g,secs,y,x0,w,rh=G(38)):
    T=[]
    for name,rows in secs:
        if name: T.append(('h',name,(x0+G(4),y,G(80),G(16)))); y+=G(18)
        bg=(x0,y,w,len(rows)*rh+G(6)); pbox(g,*bg,WHITE,r=3,shadow=1); yy=y+G(3)
        for ic,t,spec,tip in rows:
            cy=yy+rh//2; T.append(('r',(ic,t,tip),(x0+G(10),cy),ctl(g,spec,x0+w-G(10),cy))); yy+=rh
        y+=bg[3]+G(6)
    return y,T
def rows_text(im,T):
    D=ImageDraw.Draw(im)
    for kind,a,b,*c in T:
        if kind=='h': D.text((b[0]*U,(b[1]+b[3]/2)*U),a,font=FH(L(12)),fill=SUBC,anchor='lm'); continue
        ic,t,tip=a; x,cy=b
        paste_c(im,uic(ic,L(22)),(x+G(12))*U,cy*U)
        if tip: D.text(((x+G(30))*U,(cy-G(7))*U),t,font=FH(L(13)),fill=INKC,anchor='lm'); D.text(((x+G(30))*U,(cy+G(10))*U),tip,font=FH(L(9)),fill=SUBC,anchor='lm')
        else: D.text(((x+G(30))*U,cy*U),t,font=FH(L(13)),fill=INKC,anchor='lm')
        for tt,bx,on in c[0]:
            if tt.startswith('@'): paste_c(im,uic(tt[1:],L(22)),*boxc(*bx))
            else: mm(im,*boxc(*bx),tt,11,'white' if on else INKC,stroke=L(1) if on else 0)
def shead(g,PN):
    HB=(PN[0]+G(10),PN[1]+G(46),PN[2]-G(20),G(44)); pbox(g,*HB,P('#fff8c8'),r=3,shadow=1)
    CB=(HB[0]+HB[2]-G(44),HB[1]+G(6),G(34),G(32)); pbox(g,*CB,CREAM2,r=2,shadow=1); return HB,CB
def shead_text(im,HB,CB):
    paste_c(im,uic('歷代',L(26)),(HB[0]+G(22))*U,(HB[1]+HB[3]/2)*U)
    tx=(HB[0]+G(40)+CB[0])/2*U; mm(im,tx,(HB[1]+G(15))*U,'莉絲事務所・第 1 代 阿雷',13); mm(im,tx,(HB[1]+G(32))*U,'雲端已存 17:52',10,SUBC)
    paste_c(im,uic('雲端',L(22)),*boxc(*CB))
def base(tag):
    im=mapbg(); chrome2(im); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,70))); g=lay(); hud(im,g)
    PN=(G(6),G(146),G(LW-12),G(LH-146-98)); pbox(g,*PN,CREAM,r=4,shadow=3)
    TAG=(PN[0]+G(10),PN[1]+G(8),G(70),G(32)); XB=(PN[0]+PN[2]-G(44),PN[1]+G(6),G(34),G(34)); pbox(g,*TAG,P('#8a8a8a')); pbox(g,*XB,CREAM2)
    return im,g,PN,TAG,XB
def page_a():
    im,g,PN,TAG,XB=base('設定'); HB,CB=shead(g,PN)
    y,T=rows_draw(g,SECS,HB[1]+HB[3]+G(4),PN[0]+G(10),PN[2]-G(20),rh=G(31))
    RB=(PN[0]+G(10),y+G(2),G(150),G(28)); pbox(g,*RB,REDL)
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*TAG),'設定',15,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20); shead_text(im,HB,CB); rows_text(im,T)
    paste_c(im,uic('危險',L(18)),(RB[0]+G(20))*U,(RB[1]+RB[3]/2)*U); mm(im,(RB[0]+G(32)+RB[0]+RB[2])/2*U,(RB[1]+RB[3]/2)*U,'重新開始',13)
    mm(im,(RB[0]+RB[2]+PN[0]+PN[2])/2*U,(RB[1]+RB[3]/2)*U,'勇者經紀人 v18.57',10,SUBC)
    faces(im,g); return im
def page_b():
    im,g,PN,TAG,XB=base('設定'); HB,CB=shead(g,PN)
    TBs=[]
    for i,t in enumerate(['遊戲','顯示','存檔','App']):
        bx=(PN[0]+G(10)+i*G(62),HB[1]+HB[3]+G(10),G(58),G(28)); pbox(g,*bx,BLUE if i==0 else PAPER2,r=2,shadow=1); TBs.append((t,bx,i==0))
    y,T=rows_draw(g,[('',SECS[0][1])],HB[1]+HB[3]+G(50),PN[0]+G(10),PN[2]-G(20),rh=G(44))
    tabbar(im,g); im=finish(im,g,[hud_text,lambda i:tab_text(i)])
    mm(im,*boxc(*TAG),'設定',15,'white',stroke=L(1.5)); mm(im,*boxc(*XB),'×',20); shead_text(im,HB,CB); rows_text(im,T)
    for t,bx,on in TBs: mm(im,*boxc(*bx),t,12,'white' if on else INKC,stroke=L(1) if on else 0)
    mm(im,(PN[0]+PN[2]/2)*U,(y+G(20))*U,'重新開始放在「存檔」那頁最下面',10,SUBC)
    faces(im,g); return im
ims=[frame(page_a()),frame(page_b())]
TT=[('甲（推薦）：一頁放完','分遊戲、顯示、存檔、App 四段；多一行「關掉時照樣過日子」'),('乙：上面四個小標籤','一次看一段，字比較大，但要點來點去')]
fw=ims[0].width; W=fw*2+L(60); H=ims[0].height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
for i,(a_,b_) in enumerate(TT):
    x=L(20)+i*(fw+L(20)); D.text((x,L(12)),a_,font=F(L(20),True),fill=INKC); D.text((x,L(42)),b_,font=F(L(14)),fill=SUBC); sh.alpha_composite(ims[i],(x,L(80)))
sh.convert('RGB').save('/home/claude/k4p/草圖_K4-5e_設定.png'); print(sh.size)
