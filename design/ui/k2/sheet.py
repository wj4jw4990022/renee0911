import json,sys,glob
from PIL import Image,ImageDraw,ImageFont
line=open(sys.argv[1],encoding='utf-8').read().split('\n')[1]
A=json.loads(line[line.index('{'):line.rindex('}')+1])
def hx(c):c=c.lstrip('#');return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def bld(n):
    B=A['bld'][n];im=Image.new('RGBA',(B['w'],B['h']),(0,0,0,0));p=im.load()
    for i,ch in enumerate(B['px']):
        if ch==' ':continue
        c=A['bpal'][A['bch'].index(ch)];c='#8cc0e0' if c=='W' else '#e8f6ff' if c=='Wh' else c
        p[i%B['w'],i//B['w']]=hx(c)
    return im
F=ImageFont.truetype(glob.glob('/usr/share/fonts/**/NotoSansCJK*.ttc',recursive=True)[0],14,index=3)
names=[('office_1','事務所1'),('office_4','事務所4'),('guild','公會'),('smith','鐵匠鋪'),('tavern','酒館'),('inn','旅館'),('clinic','診所'),('temple','神殿'),('arena','鬥技場'),('mayor','村長家'),('stage','廣場'),('stable','馬廄'),('station','驛站'),('gate','村口'),('home_1','勇者的家'),('house_0','民宅'),('shop_0','商店'),('cap_castle','王都城堡')]
S=3;cols=6;cw=80*S;ch=95*S
rows=(len(names)+cols-1)//cols
sh=Image.new('RGBA',(cols*cw,rows*ch),hx('#f3e0b2'));d=ImageDraw.Draw(sh)
for i,(n,t) in enumerate(names):
    im=bld(n);im=im.resize((im.width*S,im.height*S),Image.NEAREST)
    x=(i%cols)*cw;y=(i//cols)*ch
    sh.alpha_composite(im,(x+(cw-im.width)//2,y+ch-30-im.height))
    d.text((x+cw//2-d.textlength(t,font=F)//2,y+ch-24),t,font=F,fill=(59,38,22))
sh.save('現有建築參考圖.png');print(sh.size)
