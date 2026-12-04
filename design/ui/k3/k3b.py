# K3 大事第二版：兩種比較自然的做法
import sys
src=open('/home/claude/sketch/k2c/k3.py',encoding='utf-8').read().split("# ---------- 一、小事")[0]
exec(src)
# 事務所內景放大，你和他面對面站在桌前
of=room('bg_office'); sc=Image.new('RGBA',(W,H),(70,50,40,255))
ox=(W-of.width)//2; oy=150; sc.alpha_composite(of,(ox,oy))
d=ImageDraw.Draw(sc); d.rectangle([0,oy+of.height,W,H],fill=(150,96,60,255))
d.rectangle([0,0,ox,oy+of.height],fill=(70,50,40,255)); d.rectangle([ox+of.width,0,W,oy+of.height],fill=(70,50,40,255))
fy=oy+of.height-6
HB=HERO.transpose(Image.FLIP_LEFT_RIGHT)
put(sc,AG,ox+30,fy+1); put(sc,HB,ox+50,fy+1)
# 室內：鏡頭拉到剛好看整間事務所
Z=W/(of.width+12); cw,ch=int(W/Z),int(H/Z); cx=ox+of.width//2; cy=oy+of.height//2+18
cx0=cx-cw//2; cy0=cy-int(ch*0.45)
scz=sc.crop((cx0,cy0,cx0+cw,cy0+ch)).resize((W,H),Image.NEAREST)
def P(x,y): return int((x-cx0)*Z*S2), 96+int((y-cy0)*Z*S2)
def sbub(D,x,y,lines,mine=False,tailx=None):
    w=max(D.textlength(l,font=F(24)) for l in lines)+30; h=len(lines)*34+18
    col=(255,236,200) if mine else (255,255,255)
    D.rounded_rectangle([x,y,x+w,y+h],radius=16,fill=col,outline=(60,40,30),width=3)
    for i,l in enumerate(lines): D.text((x+15,y+9+i*34),l,font=F(24),fill=(60,40,30))
    tx=tailx if tailx else x+w/2
    D.polygon([(tx-12,y+h-2),(tx+12,y+h-2),(tx,y+h+22)],fill=col); D.line([(tx-12,y+h),(tx,y+h+22),(tx+12,y+h)],fill=(60,40,30),width=3)
def opts_panel(D,bt,opts,extra=('（不說話）','換個話題','晚點再談')):
    y0=bt-110
    D.rounded_rectangle([12,y0,PW-12,bt+140],radius=14,fill=(250,240,220),outline=(120,90,60),width=2)
    for i,o in enumerate(opts):
        yy=y0+12+i*60; D.rounded_rectangle([26,yy,PW-26,yy+50],radius=12,fill=(255,255,255),outline=(200,150,90),width=2); D.text((42,yy+10),o,font=F(22),fill=(60,40,30))
    yy=y0+12+len(opts)*60
    for i,t in enumerate(extra):
        x=26+i*(PW-52)/3; D.rounded_rectangle([x+4,yy,x+(PW-52)/3-4,yy+44],radius=12,fill=(225,210,185)); D.text((x+(PW-52)/6-D.textlength(t,font=F(20))/2,yy+9),t,font=F(20),fill=(90,70,50))
    return y0
OPTS=['你想去的話，我不會攔你','他們給得起，我們也給得起（答應加抽成）','你忘了是誰把你從草原帶出來的？']
# 甲：泡泡直接冒在兩人頭上（跟小事一樣），只留最新兩句；左上「前面說了什麼」可以展開
def exA(ph,D,bt):
    hx_,hy=P(ox+58,fy-16); ax,ay=P(ox+38,fy-16)
    sbub(D,hx_-200,hy-150,['王都那邊有人找我，','說要給我兩倍的抽成。','我想先聽你怎麼說。'],tailx=hx_)
    e=emo('認真',0).resize((57,57),Image.NEAREST); ph.alpha_composite(e,(hx_+40,hy-70))
    D.rounded_rectangle([20,110,250,154],radius=12,fill=(255,255,255,230),outline=(120,90,60),width=2); D.text((34,118),'≡ 前面說了什麼',font=F(22),fill=(60,40,30))
    opts_panel(D,bt,OPTS)
    note(D,20,170,'甲：在畫面裡面講，泡泡冒在頭上，跟小事同一套',(74,47,27))
pA=phone(scz,'','他來事務所找你：想談挖角的事',exA)
# 乙：遊戲常見的對話框：畫面照樣，下方一個框（他的頭像＋名字＋這一句），點一下下一句，輪到你才出選項
def exB(ph,D,bt):
    y0=opts_panel(D,bt,OPTS)
    by=y0-210
    D.rounded_rectangle([12,by,PW-12,by+196],radius=16,fill=(255,250,240),outline=(74,47,27),width=4)
    av=HERO.resize((112,112),Image.NEAREST); box=Image.new('RGBA',(124,124),(235,215,185,255)); box.alpha_composite(av,(6,6)); ph.alpha_composite(box,(28,by+20))
    e=emo('認真',0).resize((48,48),Image.NEAREST); ph.alpha_composite(e,(120,by+6))
    D.rounded_rectangle([170,by-22,300,by+20],radius=10,fill=(74,47,27)); D.text((190,by-18),'阿雷',font=F(24),fill='white')
    D.text((172,by+40),'王都那邊有人找我，說要給我',font=F(26),fill=(60,40,30)); D.text((172,by+80),'兩倍的抽成。我想先聽你怎麼說。',font=F(26),fill=(60,40,30))
    D.text((PW-150,by+150),'▼ 紀錄',font=F(20),fill=(140,110,80))
    note(D,20,170,'乙：遊戲常見的對話框，一次一句，點一下換下一句',(74,47,27))
pB=phone(scz,'','他來事務所找你：想談挖角的事',exB)
sheet=Image.new('RGBA',(pA.width*2+60,pA.height+80),(250,246,236,255)); D=ImageDraw.Draw(sheet)
D.text((20,14),'甲、泡泡冒在頭上（跟小事同一套）',font=F(28),fill=(60,40,30)); D.text((pA.width+50,14),'乙、下方對話框（一次一句）',font=F(28),fill=(60,40,30))
sheet.alpha_composite(pA,(20,60)); sheet.alpha_composite(pB,(pA.width+40,60))
sheet.save('/home/claude/out/草圖_K3_大事_兩種.png'); print(sheet.size)
