# K2-4 上方資訊列＋浮在地圖上的東西＋經紀人出門時右下小格子
import sys
src=open('/home/claude/sketch/k2c/tiers_wild.py',encoding='utf-8').read().split("S=2\ndef lab")[0]
exec(src)
AG=ken('08_03','#8a3a5a')
S2=3; PW=W*S2
def phone(scene,title,line2,extra=None):
    ph=Image.new('RGBA',(PW,H*S2+96+150),(250,246,236,255))
    ph.alpha_composite(scene.resize((W*S2,H*S2),Image.NEAREST),(0,96)); D=ImageDraw.Draw(ph)
    D.rectangle([0,0,PW,96],fill=(74,47,27,255))
    head=AG.resize((48,48),Image.NEAREST); bgc=Image.new('RGBA',(56,56),(240,220,190,255)); bgc.alpha_composite(head,(4,4)); ph.alpha_composite(bgc,(12,10))
    D.text((82,10),'春 3 月 12 日　金 1,240',font=F(26),fill='white')
    D.text((82,46),line2,font=F(21),fill=(255,230,180))
    # 鈴鐺、齒輪（用字代替圖示）
    for i,(t,dot) in enumerate([('待辦',True),('設定',False)]):
        x=PW-150+i*74; D.rounded_rectangle([x,14,x+64,56],radius=10,fill=(110,75,45)); D.text((x+8,20),t,font=F(20),fill='white')
        if dot: D.ellipse([x+52,8,x+68,24],fill=(230,60,60))
    bt=96+H*S2
    D.rounded_rectangle([14,bt+8,PW-14,bt+58],radius=12,fill=(255,255,255))
    D.text((28,bt+18),'◀ '+title,font=F(22),fill=(60,40,30)); D.text((PW-150,bt+18),'小地圖 ▶',font=F(22),fill=(60,40,30))
    for i,t in enumerate(['他','案子','事務所','倉庫']):
        x=i*PW/4; D.rounded_rectangle([x+8,bt+70,x+PW/4-8,bt+142],radius=12,fill=(210,170,120)); D.text((x+PW/8-D.textlength(t,font=F(26))/2,bt+90),t,font=F(26),fill=(60,40,30))
    if extra: extra(ph,D,bt)
    fr=Image.new('RGBA',(ph.width+40,ph.height+40),(40,40,40,255)); fr.alpha_composite(ph,(20,20)); return fr
def note(D,x,y,t,col=(200,60,60)):
    tw=D.textlength(t,font=F(22)); D.rounded_rectangle([x,y,x+tw+20,y+36],radius=8,fill=col); D.text((x+10,y+4),t,font=F(22),fill='white')
# 一、平常：他在森林 ①
f1=f.copy()
def ex1(ph,D,bt):
    # 他頭上的泡泡
    hx_,hy=150*S2+8,96+(L2['ys'][2]-16)*S2-60
    D.rounded_rectangle([hx_-6,hy,hx_+58,hy+46],radius=12,fill='white',outline=(60,40,30),width=3); D.text((hx_+6,hy+4),'…',font=F(28),fill=(60,40,30))
    note(D,hx_+70,hy,'他想找你聊（點了跳對話）')
    note(D,20,100,'上方資訊列：頭像／日期／錢／待辦／設定，第二行是他在哪、在做什麼',(74,47,27))
    note(D,20,bt-46,'下緣一條：回村子／小地圖')
p1=phone(f1,'回村子','他在：森林 ①　打蘑菇怪',ex1)
# 二、經紀人出門談事：大畫面是你在的地方（王都），右下小格子是他
cap=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(cap)
for y in range(H): d.line([0,y,W,y],fill=(178,214,240,255))
d.polygon([(0,170),(60,120),(140,160),(220,110),(300,150),(300,H),(0,H)],fill=(165,180,200,255))
d.rectangle([0,292,W,H],fill=(150,150,160,255))
for x in range(0,W,8): d.line([x,292,x,H],fill=(130,130,140,255))
put(cap,Image.open(T+'redhouse.png'),10,292); put(cap,Image.open(T+'bluehouse.png'),100,292); put(cap,Image.open(T+'castle.png'),190,292)
put(cap,AG,70,293); put(cap,spr('room','patron') if 'patron' in A['room'] else HERO,95,293)
def ex2(ph,D,bt):
    # 右下小格子：他現在的樣子（森林 ① 的一段）
    pw,phh=330,250; x0,y0=PW-pw-16,bt-phh-70
    mini=f.crop((105,220,105+110,220+83)).resize((pw,phh),Image.NEAREST)
    D.rounded_rectangle([x0-6,y0-40,x0+pw+6,y0+phh+6],radius=12,fill=(74,47,27))
    ph.alpha_composite(mini,(x0,y0)); D.text((x0+8,y0-34),'他：森林 ① 打蘑菇怪',font=F(20),fill='white')
    D.rectangle([x0,y0+phh-30,x0+pw,y0+phh],fill=(0,0,0,150)); D.text((x0+8,y0+phh-28),'體力 ■■■■□　藥水 3',font=F(18),fill='white')
    note(D,x0-330,y0+phh-40,'點小格子＝跟大畫面對調')
    hx_,hy=70*S2,96+(292-16)*S2-56
    D.rounded_rectangle([hx_-6,hy,hx_+150,hy+46],radius=12,fill='white',outline=(60,40,30),width=3); D.text((hx_+6,hy+8),'談生意中…',font=F(22),fill=(60,40,30))
    note(D,20,100,'外出提示：你在王都談合約，還要 2 天回來',(74,47,27))
p2=phone(cap,'回村子（還要 2 天）','你在：王都談合約　他在：森林 ①',ex2)
sheet=Image.new('RGBA',(p1.width*2+60,p1.height+80),(250,246,236,255)); D=ImageDraw.Draw(sheet)
D.text((20,14),'一、平常（你在村子，看他在野外）',font=F(28),fill=(60,40,30)); D.text((p1.width+50,14),'二、你出門談事情：右下小格子顯示他在幹嘛',font=F(28),fill=(60,40,30))
sheet.alpha_composite(p1,(20,60)); sheet.alpha_composite(p2,(p1.width+40,60))
sheet.save('/home/claude/out/草圖_K2-4_資訊列與小格子.png'); print(sheet.size)
