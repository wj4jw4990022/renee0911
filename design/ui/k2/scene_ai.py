import json, random
from PIL import Image, ImageDraw, ImageFont
import glob, numpy as np
line=open('/home/claude/renee0911/js/art.js',encoding='utf-8').read().split('\n')[1]
A=json.loads(line[line.index('{'):line.rindex('}')+1])
fp=glob.glob('/usr/share/fonts/**/NotoSansCJK*.ttc',recursive=True)[0]; F=lambda s: ImageFont.truetype(fp,s,index=3)
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
EDGE=hx('#4a2f1b')
def ken(n,cl='#3f6ea0'):
    m={'#':'#3f2631','S':'#f0c090','H':'#6b4423','C':cl,'c':'#2c4f7a','P':'#8a5a34','p':'#6b4423','k':'#3f2631','x':'#ffffff'}
    im=Image.new('RGBA',(16,16),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(A['ken'][n]):
        if ch!='.': px[i%16,i//16]=hx(m.get(ch,'#ff00ff'))
    return im
def wild(name):
    R=A['wild'][name]; im=Image.new('RGBA',(R['w'],R['h']),(0,0,0,0)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
def recolor_roof(im,hue_to=0.6):
    hsv=np.array(im.convert('RGB').convert('HSV')).astype(int); a=np.array(im)[...,3]
    h,sat,v=hsv[...,0],hsv[...,1],hsv[...,2]
    red=((h<12)|(h>245))&(sat>110)&(v>110)
    hsv[...,0]=np.where(red,int(hue_to*255),h)
    out=Image.fromarray(hsv.astype(np.uint8),'HSV').convert('RGB'); out.putalpha(Image.fromarray(a)); return out
guild=Image.open('guild.png'); smith=Image.open('smith.png'); tailor=Image.open('tailor.png'); shop=Image.open('shop.png'); clinic=Image.open('clinic.png'); rent=Image.open('rent.png'); house=Image.open('house.png'); inn=Image.open('inn.png'); tav=Image.open('tavern.png'); fou=Image.open('fountain.png')
houseB=recolor_roof(house,0.6); houseG=recolor_roof(house,0.3)
W,H=880,260; G0,G1=225,150
random.seed(2)
im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im)
for y in range(H): d.line([0,y,W,y],fill=(int(178+40*y/H),int(214+22*y/H),240,255))
d.polygon([(0,110),(120,40),(260,90),(400,30),(520,85),(640,50),(880,80),(880,260),(0,260)],fill=hx('#b4cbe0'))
def tree(x,y,fade=.5):
    t=wild('tree'); 
    if fade: a=t.split()[3]; ov=Image.new('RGBA',t.size,(170,200,190,255)); t=Image.blend(t,ov,fade); t.putalpha(a)
    im.alpha_composite(t,(x,y-t.height))
d.polygon([(660,G1+10),(780,G1-10),(880,G1+5),(880,G0),(660,G0)],fill=hx('#9cc08a'))
for x in range(0,W,12): tree(x+random.randint(-3,3),G1+2+random.randint(-5,2))
# 台地（0~460，之後階梯下到大街）
GR2='#76a94f'; DIRT='#b08a5e'
steps=5; xe,xr=710,850
pts=[(0,G1),(xe,G1)]
for i in range(steps):
    w=(xr-xe)/steps; h=(G0-G1)/steps; x0=xe+i*w; y=G1+i*h; pts+=[(x0,y),(x0+w*.7,y),(x0+w*.7+2,y+h)]
d.polygon(pts+[(xr,G0),(0,G0)],fill=hx(GR2))
for i in range(steps):
    w=(xr-xe)/steps; h=(G0-G1)/steps; x0=xe+i*w+w*.7; y=G1+i*h
    d.polygon([(x0,y),(x0+2,y+h),(x0+w*.3+2,y+h),(x0+w*.3,y+h-1)],fill=hx(DIRT))
    for k in range(0,int(w*.7),6): d.rectangle([xe+i*w+k,y,xe+i*w+k+1,y+3],fill=hx('#8a5a34'))
d.line([0,G1,xe,G1],fill=EDGE); d.rectangle([0,G1+1,xe,G1+5],fill=hx(DIRT))
for x in range(0,xe,7): d.polygon([(x,G1+5),(x+3,G1+9),(x+6,G1+5)],fill=hx(DIRT))
for _ in range(120):
    x=random.randint(0,xe); y=random.randint(G1+10,G0-4); r=random.random()
    if r<.25: d.ellipse([x,y,x+random.randint(6,12),y+3],fill=hx(DIRT))
    else: d.polygon([(x,y+3),(x+2,y),(x+4,y+3)],fill=hx('#5e8f3e'))
# 地面 + 商業區鋪石
d.rectangle([0,G0,W,H],fill=hx('#86bb5e'))
d.rectangle([0,G0+1,W,G0+12],fill=hx('#c9a571'))
def paving(x0,x1,y0,y1):
    d.rectangle([x0,y0,x1,y1],fill=hx('#8f8a84')); row=0
    for y in range(y0,y1,3):
        off=0 if row%2==0 else 3
        for x in range(x0+off,x1,6): d.rectangle([x,y,min(x+4,x1),y+1],fill=hx(random.choice(['#b4aea6','#a7a19a','#bdb7ae'])))
        row+=1
paving(0,330,G0+1,G0+12); paving(0,430,G1+1,G1+6)
L=[]
def O(img,x,yg,lab=None):
    im.alpha_composite(img,(x,yg-img.height+1))
    if lab: L.append((x+img.width/2,yg,lab))
# 台地：冒險準備區（公會、鐵匠、裁縫、商店）
O(clinic,4,G1,'診所'); O(shop,58,G1,'商店'); O(tailor,146,G1,'裁縫店'); O(smith,232,G1,'鐵匠鋪'); O(guild,326,G1,'冒險者公會'); tree(412,G1+1,0)
O(house,432,G1,'民宅'); O(rent,488,G1,'空房（出租）'); O(houseB,536,G1,'民宅'); O(ken('07_00'),600,G1,None)
# 大街：旅館、酒館、廣場
O(inn,4,G0,'旅館'); O(tav,92,G0,'酒館'); O(fou,190,G0,'廣場'); tree(275,G0+1,0)
O(ken('07_00','#a8352f'),300,G0+2); O(ken('07_00','#5aa24f'),215,G0+2)
O(ken('07_00'),790,G0-(G0-G1)//2-6)
# 前景
for x in range(-10,W,40): im.alpha_composite(wild('bush').resize((24,24)),(x+random.randint(0,8),H-20))
S=3; big=im.resize((W*S,H*S),Image.NEAREST); D=ImageDraw.Draw(big)
for x,y,t in L:
    tw=D.textlength(t,font=F(20)); X=x*S; Y=(y+3)*S
    D.rounded_rectangle([X-tw/2-6,Y,X+tw/2+6,Y+28],radius=7,fill=(74,47,27,225)); D.text((X-tw/2,Y+1),t,font=F(20),fill='white')
D.rounded_rectangle([620*S,160*S-12,620*S+300,160*S+20],radius=7,fill=(255,250,240,235)); D.text((620*S+8,160*S-10),'← 勇者（Kenney 小人，16 格高）',font=F(19),fill=(74,47,27))
big.save('scene.png'); print(big.size)
