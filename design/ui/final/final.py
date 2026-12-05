# 定案後的主畫面總圖：上＝村子三層全景；下＝平常（村子）、你出門時（野外＋小窗）、手帳翻開、書籤與小標籤一覽
import json
SRC=open('/home/claude/k4/k4d.py',encoding='utf-8').read()
exec(SRC[:SRC.index('ims=[frame(')])
VJ=json.load(open('/home/claude/fin/village.json',encoding='utf-8'))
VR0=Image.open('/home/claude/fin/village_raw.png').convert('RGBA')
VR=Image.new('RGBA',(VR0.width,VR0.height+200),hx('#86bb5e')); VR.alpha_composite(VR0,(0,0))
LB={t:(x,y) for x,y,t in VJ['labels']}
GXc,GYc=LB['冒險者公會']; SMX,SMY=LB['鐵匠鋪']
HX0,HY0=GXc+46,GYc-6+8   # 勇者站在中層，公會和鐵匠之間
VR.alpha_composite(HERO.resize((16,16),Image.NEAREST),(int(HX0),int(HY0)))
def crop_bg(src,cx,cy_frac_bottom=None,cy=None,vw=160):
    vh=int(vw*LH/LW); x0=int(cx-vw/2)
    y0=(src.height-vh) if cy is None else int(cy-vh*0.56)
    x0=max(0,min(src.width-vw,x0)); y0=max(0,min(src.height-vh,y0))
    c=src.crop((x0,y0,x0+vw,y0+vh)); k=OW/vw
    return c.resize((OW,int(vh*k)),Image.NEAREST).crop((0,0,OW,OH)).convert('RGBA'),(x0,y0,k)
def bubble_emo(im,name,x,y,sc=5):
    e=emo(name,0); e=e.resize((e.width*sc,e.height*sc),Image.NEAREST); im.alpha_composite(e,(int(x-e.width/2),int(y-e.height)))
def bang(g,x,y):
    pbox(g,x,y,14,22,GOLD,t=2,r=3,shadow=1,bevel=False); d=ImageDraw.Draw(g); d.rectangle([x+6,y+4,x+7,y+13],fill=OUTC); d.rectangle([x+6,y+16,x+7,y+17],fill=OUTC)
# ---------- ① 平常（村子） ----------
def s_village():
    bg,(x0,y0,k)=crop_bg(VR,HX0+8,cy=HY0+8,vw=170)
    im=bg; chrome2(im); g=lay(); hud(im,g); nav(g); strip(g); tabbar(im,g)
    hxp=(HX0+8-x0)*k; hyp=(HY0-y0)*k
    gx,gy=SMX,SMY-80; bang(g,int((gx-x0)*k/U)-7,int((gy-y0)*k/U)-10)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    bubble_emo(im,'開心',hxp,hyp-L(4))
    hint(im,14,146,'① 資訊牌：點頭像＝你的資料；日期、金幣、天氣時段')
    hint(im,200,30,'② 齒輪＝設定　鈴鐺＝等你處理的事')
    hint(im,14,172,'③ 勇者在哪、在做什麼')
    hint(im,int((gx-x0)*k/Z)-40,int((gy-y0)*k/Z)-46,'④ 建築上的！＝鐵匠打好了、公會新案子')
    hint(im,int(hxp/Z)-60,int(hyp/Z)-96,'⑤ 頭上表情泡泡，點了說話；點勇者本人跳選單')
    hint(im,120,LH-TB-52-36,'⑥ 回村子／小地圖')
    hint(im,120,LH-TB-52+30,'⑦ 對話條：最新一句，點了看紀錄')
    hint(im,120,LH-TB+72,'⑧ 書籤：勇者、案子、事務所、倉庫')
    return im
# ---------- ② 你出門時（勇者在野外，右下小窗＝你） ----------
WILD=Image.open('/home/claude/out/草圖_K2-3_野外越深越往下.png').convert('RGBA').crop((40,140,1720,1880))
def s_out():
    # 勇者在森林 ①→② 的藤蔓上（左邊那條）
    bg,(x0,y0,k)=crop_bg(WILD,355,cy=1120,vw=520)
    im=bg; chrome2(im); g=lay(); hud(im,g); nav(g); strip(g); tabbar(im,g)
    # 你出門的那一行
    pbox(g,G(10),G(142),G(220),G(28),GOLDL,r=2)
    # 小窗（約畫面寬四分之一）
    sw,sh=G(104),G(132); sx,sy=G(LW)-sw-G(10),G(LH-TB-52-42)-sh-G(8)
    pbox(g,sx,sy,sw,sh,CREAM)
    im=finish(im,g,[hud_text,nav_text,strip_text,lambda i:tab_text(i)])
    faces(im,g); paste_sprite(im,HERO,G(8)+4,G(LH-TB-52)+4,G(44)-10)
    # 小窗裡：王都的你（縮小的鏡頭）
    cap=Image.new('RGBA',((sw-6)*U,(sh-36)*U),hx('#b4cbe0'))
    dd=ImageDraw.Draw(cap); dd.rectangle([0,cap.height*0.62,cap.width,cap.height],fill=hx('#86bb5e')); dd.rectangle([0,cap.height*0.62,cap.width,cap.height*0.7],fill=hx('#8f8a84'))
    try:
        cs=Image.open('/home/claude/bf/castle.png').convert('RGBA'); cs=cs.resize((cs.width*2,cs.height*2),Image.NEAREST); cap.alpha_composite(cs,(cap.width//2-cs.width//2,int(cap.height*0.62)-cs.height+4))
    except Exception: pass
    ag=AG.resize((64,64),Image.NEAREST); cap.alpha_composite(ag,(cap.width//2-32,int(cap.height*0.62)-6))
    im.alpha_composite(cap,((sx+3)*U,(sy+3)*U))
    txt(im,L(34),L(147),'你在王都・還要 2 天回來',12,INKC)
    ctxt(im,(sx+sw/2)*U,(sy+sh-32)*U,'王都・談合約',11,INKC); ctxt(im,(sx+sw/2)*U,(sy+sh-17)*U,'還要 2 天',11,SUBC)
    hint(im,14,176,'你出門時多一行')
    hint(im,LW-250,LH-TB-52-42-132-40,'⑨ 小窗＝你（經紀人），點了大小對調')
    hint(im,14,250,'野外：越深越往下、爬藤蔓；鏡頭跟著勇者')
    return im
# ---------- ③ 手帳翻開（底圖換成村子） ----------
def s_book():
    global mapbg
    def mapbg(): return crop_bg(VR,HX0+8,cy=HY0+8,vw=170)[0]
    im=s_sheet()
    return im
# ---------- 一覽卡 ----------
def card_panel(w,h):
    im=Image.new('RGBA',(w,h),(0,0,0,0)); g=Image.new('RGBA',(w//U,h//U),(0,0,0,0))
    rows=[('勇者',P('#b0704a'),['檔案','裝備與寶物','人際','相簿','約定本']),('案子',P('#4a6a8a'),['委託','排程','跑業務','案件簿']),('事務所',P('#c98a1c'),['設施','助理','寶物庫','名聲','收支','歷代']),('倉庫',P('#3c8c46'),['素材','藥水','寶箱','鐵匠','加工','商店'])]
    y=G(60); boxes=[]
    for name,c,tabs in rows:
        pbox(g,G(10),y,w//U-G(20),G(96),CREAM); pbox(g,G(22),y+G(12),G(84),G(34),c)
        x=G(22); ty=y+G(54); tb=[]
        for t in tabs:
            tw=G(18+15*len(t)); pbox(g,x,ty,tw,G(30),PAPER2,r=2,shadow=1); tb.append((x,tw,t)); x+=tw+4
        boxes.append((name,y,tb)); y+=G(108)
    my=y+G(40); pbox(g,G(10),my,w//U-G(20),G(252),CREAM)
    menu=[('馬上',['撤退回村','換一格','休息一下','加油！']),('戰術方針',['保守一點','照你的習慣','拚一點']),('明天',['去哪一格','採集日']),('一起',['陪他去','聊心事','拍拍肩','看檔案'])]
    yy=my+G(46); mb=[]
    for lab,bs in menu:
        x=G(110); row=[]
        for b in bs:
            bw=G(22+15*len(b)); pbox(g,x,yy,bw,G(30),GOLDL if b=='照你的習慣' else WHITE,r=2,shadow=1); row.append((x,bw,b)); x+=bw+5
        mb.append((lab,yy,row)); yy+=G(50)
    im.alpha_composite(g.resize((g.width*U,g.height*U),Image.NEAREST))
    txt(im,L(12),L(14),'四個書籤＝翻開手帳，上面一排小標籤（最多兩層）',17,INKC)
    for name,y,tb in boxes:
        ctxt(im,(G(22)+G(42))*U,(y+G(12))*U+L(7),name,16,'white',stroke=L(1.5))
        for x,tw,t in tb: ctxt(im,(x+tw/2)*U,(y+G(54))*U+L(6),t,13,INKC)
    txt(im,L(12),(my-G(34))*U,'點勇者本人跳出的選單',17,INKC)
    for lab,yy,row in mb:
        txt(im,L(22),yy*U+L(6),lab,13,SUBC)
        for x,bw,b in row: ctxt(im,(x+bw/2)*U,yy*U+L(6),b,13,INKC)
    txt(im,L(22),(my+G(252))*U+L(14),'書籤平常淡卡其色，翻開的那條才整塊上色',13,SUBC)
    txt(im,L(22),(my+G(252))*U+L(36),'小事＝頭上泡泡＋下面選項；大事＝劇場式（資訊列、書籤收起）',13,SUBC)
    return im
ims=[frame(s_village()),frame(s_out()),frame(s_book())]
PW=L(470); cp=card_panel(PW,ims[0].height)
pan=VR0.resize((VR0.width*2,VR0.height*2),Image.NEAREST)
W=sum(i.width for i in ims)+PW+L(110)
sc=W/(pan.width+L(40)); pan=VR0.resize((int(VR0.width*2*sc),int(VR0.height*2*sc)),Image.NEAREST)
H=L(150)+pan.height+L(130)+ims[0].height+L(30)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(10)),'定案後的主畫面（全部合在一起）：粗外框、Q 版胖短、粉圓體、只用遊戲調色盤',font=F(L(24),True),fill=INKC)
D.text((L(20),L(52)),'背景：楓之谷式一張連續的村子、上下三層，建築都是正面；層和層之間走階梯，鏡頭跟著勇者（放大約 1.7 倍，手機一次看到約兩層）',font=F(L(15)),fill=SUBC)
py=L(90); sh.alpha_composite(pan,(L(20),py)); s=pan.width/VR0.width
FL=F(L(11),True)
for x,y,t in VJ['labels']:
    tw=D.textlength(t,font=FL); cx=L(20)+x*s; cy=py+y*s
    D.rounded_rectangle([cx-tw/2-L(5),cy,cx+tw/2+L(5),cy+L(18)],radius=L(5),fill=(63,38,49,220)); D.text((cx-tw/2,cy+L(1)),t,font=FL,fill='white')
for t,yy in [('上層山丘',-186),('中層台地：住宅區（左）＋冒險準備區（右）',-96),('下層大街（商業區鋪石板）',0)]:
    D.text((L(26),py+(118+yy+290)*s-L(36)),t,font=F(L(14),True),fill=INKC,stroke_width=L(2),stroke_fill='white')
y2=py+pan.height+L(30)
titles=[('平常（勇者在村子）','資訊列、浮在地圖上的東西、對話條、書籤'),('你出門時（勇者在野外）','大畫面照樣看勇者，右下小窗是你'),('手帳翻開','奶油色紙＋粗外框，上面小標籤'),('','')]
x=L(20)
for im,(t1,t2) in zip(ims+[cp],titles):
    if t1: D.text((x,y2),t1,font=F(L(20),True),fill=INKC); D.text((x,y2+L(30)),t2,font=F(L(14)),fill=SUBC)
    sh.alpha_composite(im,(x,y2+L(70))); x+=im.width+L(24)
sh.convert('RGB').save('/home/claude/fin/草圖_定案主畫面_全部.png'); print(sh.size)
