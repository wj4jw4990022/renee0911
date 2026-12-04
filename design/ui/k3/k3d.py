# K3 螢幕大小怎麼適應：同一個大事畫面放在三種螢幕
from PIL import Image, ImageDraw, ImageFilter
SRC=open('/home/claude/k3new/k3core.py',encoding='utf-8').read()
def render(lw,lh,island=True,kk=8):
    u=lw/393  # 字和按鈕照寬度放大
    g={'LW':393,'LH':lh/u,'Z':2*u,'OW':lw*2,'OH':lh*2,'KK':kk}
    exec(SRC,g); g['hint']=lambda *a:None
    if not island: g['phone_chrome']=lambda im:None
    return g['mockA'](), g
def frame(im,g,rad):
    L=g['L']; OW,OH=im.size
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,OW,OH],radius=L(rad),fill=255)
    fr=Image.new('RGBA',(OW+L(20),OH+L(20)),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle([0,0,fr.width,fr.height],radius=L(rad+8),fill=(30,30,32,255))
    fr.paste(im,(L(10),L(10)),m); return fr
a,ga=render(393,852); b,gb=render(375,667,island=False)
# 平板：整個螢幕都是畫面，鏡頭一樣近（畫素放大一倍）
pad,gc=render(820,1180,island=False,kk=16)
fa=frame(a,ga,52); fb=frame(b,gb,14); fc=frame(pad,gc,30)
F=ga['F']; L=lambda v:int(v*2)
H=max(fa.height,fb.height,fc.height)+L(120)
W=fa.width+fb.width+fc.width+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
x=L(20)
items=[(fa,'iPhone 15 Pro（你的手機）','寬 393・高 852：選項字置中'),
       (fb,'矮一點的手機（iPhone SE）','寬 375：字和選項照寬度縮一點點；高度矮，鏡頭往上讓人物不被選項蓋到'),
       (fc,'平板（iPad，跟手機同比例）','整個螢幕都是畫面、鏡頭一樣近；字和選項照寬度放大約 2 倍，字幕和選項往下貼一點')]
for im,t1,t2 in items:
    D.text((x,L(14)),t1,font=F(L(18),True),fill=(63,38,49))
    for i,ln in enumerate([t2[k:k+30] for k in range(0,len(t2),30)]): D.text((x,L(40)+i*L(20)),ln,font=F(L(13)),fill=(120,90,60))
    sh.alpha_composite(im,(x,L(100))); x+=im.width+L(30)
sh.convert('RGB').save('草圖_K3_螢幕大小.png'); print(sh.size)
