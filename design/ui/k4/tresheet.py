from PIL import Image, ImageDraw, ImageFont
from treicons import icon, I, NM
F=lambda s: ImageFont.truetype('/tmp/full.ttf', s); OL='#3f2631'
A=['clover','wolfking','tear','amulet','crown','dragon','rune','scale','icecore','seal','abyss']; B=['elf','mscale','medal','crystal','belt','rack']
CW,CH=170,190; cols=6
W=40*2+CW*cols; Ht=150+2*CH+60+CH+60+120
img=Image.new('RGB',(W,Ht),'#efe6d6'); d=ImageDraw.Draw(img)
d.text((40,24),'草圖：寶物圖示 17 種 第二版（16×16、外框兩格粗、Kenney 色盤）',font=F(32),fill=OL)
d.text((40,72),'事務所寶物庫、阿雷帶著的格子、拍賣會、金寶箱開到時都換成這些；沒拿到的照舊灰掉。',font=F(20),fill='#5a4650')
def cell(x,y,k):
    d.rounded_rectangle((x+10,y,x+CW-10,y+CH-14),10,fill='#fff8e6',outline=OL,width=4)
    im=icon(k).resize((96,96),Image.NEAREST); img.paste(im,(x+CW//2-48,y+16),im)
    n=NM[k]; f=F(19 if len(n)<=6 else 16); w=d.textlength(n,font=f); d.text((x+CW/2-w/2,y+128),n,font=f,fill=OL)
y=120; d.text((40,y),'野外找到的（11）',font=F(24),fill=OL); y+=40
for i,k in enumerate(A): cell(40+(i%cols)*CW, y+(i//cols)*CH, k)
y+=2*CH+10; d.text((40,y),'跑業務、活動拿到的（6）',font=F(24),fill=OL); y+=40
for i,k in enumerate(B): cell(40+i*CW, y, k)
y+=CH+10; d.text((40,y),'實際在手機上的大小（寶物庫一格約 36 點）：',font=F(22),fill=OL); y+=40
x=40
for k in A+B:
    im=icon(k).resize((36,36),Image.NEAREST); d.rounded_rectangle((x,y,x+46,y+46),6,fill='#fff8e6',outline=OL,width=2); img.paste(im,(x+5,y+5),im); x+=54
img.save('草圖_K4-3c補_寶物圖示.png'); print(img.size)
