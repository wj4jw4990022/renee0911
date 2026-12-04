# K3 螢幕大小怎麼適應：同一個大事畫面放在三種螢幕
from PIL import Image, ImageDraw, ImageFilter
SRC=open('/home/claude/k3new/k3core.py',encoding='utf-8').read()
def render(lw,lh,island=True):
    g={'LW':lw,'LH':lh,'Z':2,'OW':lw*2,'OH':lh*2}
    exec(SRC,g); g['hint']=lambda *a:None
    if not island: g['phone_chrome']=lambda im:None
    return g['mockA'](), g
def frame(im,g,rad):
    L=g['L']; OW,OH=im.size
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(rad),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(rad+8),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a,ga=render(393,852); b,gb=render(375,667,island=False)
# 平板：中間一欄 480 寬，兩邊用同一個畫面放大、模糊、壓暗
c,gc=render(480,1180,island=False)
PW_,PH_=820*2,1180*2
pad=c.resize((PW_,int(c.height*PW_/c.width))).crop((0,0,PW_,PH_)).filter(ImageFilter.GaussianBlur(30))
pad.alpha_composite(Image.new('RGBA',pad.size,(20,12,10,150)))
pad.alpha_composite(c,((PW_-c.width)//2,0))
fa=frame(a,ga,52); fb=frame(b,gb,14); fc=frame(pad,gc,30)
F=ga['F']; L=ga['L']
sc=0.62; fc=fc.resize((int(fc.width*sc),int(fc.height*sc)),Image.LANCZOS)
H=max(fa.height,fb.height,fc.height)+L(120)
W=fa.width+fb.width+fc.width+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
x=L(20)
items=[(fa,'iPhone 15 Pro（你的手機）','寬 393・高 852：照這張排'),
       (fb,'矮一點的手機（iPhone SE）','高度矮：鏡頭往上讓人物不被選項蓋到，字幕、選項大小不變'),
       (fc,'平板（iPad，縮小顯示）','中間一欄跟手機一樣，兩邊是同一個畫面放大模糊')]
for im,t1,t2 in items:
    D.text((x,L(14)),t1,font=F(L(18),True),fill=(63,38,49))
    for i,ln in enumerate([t2[k:k+30] for k in range(0,len(t2),30)]): D.text((x,L(40)+i*L(20)),ln,font=F(L(13)),fill=(120,90,60))
    sh.alpha_composite(im,(x,L(100))); x+=im.width+L(30)
sh.convert('RGB').save('草圖_K3_螢幕大小.png'); print(sh.size)
