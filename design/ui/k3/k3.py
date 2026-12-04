# K3 對話畫面草圖：小事（不暫停，泡泡＋選項條）／大事（進事務所，聊天樣式）
import sys
src=open('/home/claude/sketch/k2c/k24.py',encoding='utf-8').read().split("# 一、平常")[0]
exec(src)
def emo(name,frame=-1):
    R=A['emo'][name]; w,h,n=R['w'],R['h'],R['n']; im=Image.new('RGBA',(w*n,h)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%(w*n),i//(w*n)]=hx(A['pal'][A['ch'].index(ch)])
    k=n-1 if frame<0 else frame; return im.crop((k*w,0,(k+1)*w,h))
def room(name):
    R=A['room'][name]; im=Image.new('RGBA',(R['w'],R['h'])); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
def bubble(D,x,y,w,txt,mine=False,fs=24):
    lines=[]; cur=''
    for ch in txt:
        if D.textlength(cur+ch,font=F(fs))>w-28: lines.append(cur); cur=ch
        else: cur+=ch
    lines.append(cur); h=len(lines)*(fs+8)+18
    col=(255,236,200) if mine else (255,255,255)
    if mine: x=PW-20-w
    D.rounded_rectangle([x,y,x+w,y+h],radius=16,fill=col,outline=(120,90,60),width=2)
    for i,l in enumerate(lines): D.text((x+14,y+9+i*(fs+8)),l,font=F(fs),fill=(60,40,30))
    return y+h+12
# ---------- 一、小事：不暫停，泡泡浮在他頭上，選項在下緣 ----------
def ex_small(ph,D,bt):
    hx_,hy=int(HX*S2)-120,96+int((HY-26)*S2)-150
    D.rounded_rectangle([hx_-60,hy,hx_+300,hy+92],radius=16,fill='white',outline=(60,40,30),width=3)
    D.text((hx_-44,hy+10),'老闆，剛剛那隻蘑菇怪',font=F(24),fill=(60,40,30)); D.text((hx_-44,hy+48),'掉了一顆金色的蛋耶！',font=F(24),fill=(60,40,30))
    D.polygon([(hx_+110,hy+92),(hx_+134,hy+92),(hx_+126,hy+116)],fill='white')
    note(D,20,160,'視野縮小、鏡頭跟著他走（手指拖曳可以暫時看旁邊，放開回到他身上）',(74,47,27))
    # 選項條（蓋住「回村子／小地圖」那一條）
    y0=bt-160
    D.rounded_rectangle([12,y0,PW-12,bt+60],radius=14,fill=(250,240,220),outline=(120,90,60),width=2)
    opts=['真的？拿回來給我看看','先放背包，晚點再說','（不說話）']
    for i,o in enumerate(opts):
        yy=y0+12+i*68; D.rounded_rectangle([26,yy,PW-26,yy+56],radius=12,fill=(255,255,255),outline=(200,170,130),width=2); D.text((44,yy+12),o,font=F(24),fill=(60,40,30))
    note(D,20,110,'小事：遊戲不停，泡泡浮在他頭上；可以不理，過一陣子自己收起來')
# 視野縮小、鏡頭跟著他：只取他周圍一塊放大
Z=1.7; cw,ch=int(W/Z),int(H/Z); hxp,hyp=158,L2['ys'][2]-8
fx=Image.new('RGBA',(W,H+120),(78,130,64,255)); fx.alpha_composite(f,(0,0))
cx0=max(0,min(W-cw,hxp-cw//2)); cy0=hyp-int(ch*0.5)
fz=fx.crop((cx0,cy0,cx0+cw,cy0+ch)).resize((W,H),Image.NEAREST)
HX,HY=(hxp-cx0)*Z,(hyp-cy0)*Z
p1=phone(fz,'回村子','他在：森林 ①　打蘑菇怪',ex_small)
# ---------- 二、大事：他走進事務所，畫面上半是事務所，下半是聊天 ----------
of=room('bg_office'); sc=Image.new('RGBA',(W,H),(60,45,40,255)); big=of.resize((W,int(of.height*W/of.width)),Image.NEAREST)
sc.alpha_composite(big,(0,100-big.height)); put(sc,HERO,150,100-6+1); put(sc,AG,110,100-6+1)
def ex_big(ph,D,bt):
    # 上半事務所，下半聊天面板
    top=96+300
    D.rectangle([0,top,PW,bt+150],fill=(246,236,218))
    # 頭像＋表情
    av=HERO.resize((96,96),Image.NEAREST); box=Image.new('RGBA',(108,108),(235,215,185,255)); box.alpha_composite(av,(6,6)); ph.alpha_composite(box,(18,top+14))
    e=emo('認真',0).resize((57,57),Image.NEAREST); ph.alpha_composite(e,(100,top+4))
    D.text((140,top+20),'阿雷',font=F(28),fill=(60,40,30)); D.text((140,top+60),'信任 很高　心情 有點煩',font=F(20),fill=(140,110,80))
    y=top+130
    y=bubble(D,18,y,PW-200,'老闆，有件事想跟你談……')
    y=bubble(D,18,y,PW-200,'王都那邊有人來找我，說要給我兩倍的抽成。')
    y=bubble(D,0,y,320,'你怎麼回他的？',mine=True)
    y=bubble(D,18,y,PW-200,'我還沒回。我想先聽你怎麼說。')
    # 選項
    oy=y+6
    opts=['你想去的話，我不會攔你','他們給得起，我們也給得起（答應加抽成）','你忘了是誰把你從草原帶出來的？']
    for i,o in enumerate(opts):
        yy=oy+i*60; D.rounded_rectangle([18,yy,PW-18,yy+50],radius=12,fill=(255,250,240),outline=(200,150,90),width=3); D.text((34,yy+10),o,font=F(22),fill=(60,40,30))
    yy=oy+len(opts)*60
    for i,t in enumerate(['（不說話）','換個話題','晚點再談']):
        x=18+i*(PW-36)/3; D.rounded_rectangle([x+4,yy,x+(PW-36)/3-4,yy+46],radius=12,fill=(225,210,185)); D.text((x+(PW-36)/6-D.textlength(t,font=F(20))/2,yy+10),t,font=F(20),fill=(90,70,50))
    note(D,20,110,'大事：遊戲暫停；上面一小條看得到你們在事務所，下面像聊天一樣往上捲',(74,47,27))
pb=Image.new('RGBA',(PW,H*S2+96+150)); 
p2=phone(sc,'先這樣','他來事務所找你：想談挖角的事',ex_big)
sheet=Image.new('RGBA',(p1.width*2+60,p1.height+80),(250,246,236,255)); D=ImageDraw.Draw(sheet)
D.text((20,14),'一、小事（不暫停）',font=F(28),fill=(60,40,30)); D.text((p1.width+50,14),'二、大事（他走進事務所，暫停，聊天樣式）',font=F(28),fill=(60,40,30))
sheet.alpha_composite(p1,(20,60)); sheet.alpha_composite(p2,(p1.width+40,60))
sheet.save('/home/claude/out/草圖_K3_對話畫面.png'); print(sheet.size)
