# K6-2 採集素材：每區材料＋草藥（14 個）；材料兩種畫法比較
exec(open('/home/claude/k6/k6icons.py',encoding='utf-8').read())
from PIL import ImageDraw,ImageFont
INK=(63,38,49); SUB=(120,78,44)
F=lambda n:ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
S=80; CW=S+40; LW=230; W=LW+7*CW+20
rows=[('甲','灰石頭嵌礦點','a'),('乙（推薦）','整塊結晶','b'),('草藥','每區都不一樣','h')]
H=150+len(rows)*(S+80)+10
im=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(im)
D.text((30,22),'K6-2 採集素材：每區一種材料＋一種草藥',font=F(40),fill=INK)
D.text((30,76),'材料顏色照 K6-1 定稿；草原的材料是硬木，兩種畫法一樣',font=F(26),fill=SUB)
for i,z in enumerate(ORDER): D.text((LW+i*CW+S//2,136),z,font=F(26),fill=SUB,anchor='mm')
for r,(t,sub,k) in enumerate(rows):
    y=160+r*(S+80)
    D.text((30,y+S//2-16),t,font=F(26),fill=INK,anchor='lm'); D.text((30,y+S//2+20),sub,font=F(22),fill=SUB,anchor='lm')
    for i in range(7):
        x=LW+i*CW; D.rounded_rectangle([x-8,y-8,x+S+8,y+S+8],radius=10,fill=(255,255,255),outline=INK,width=4)
        ic=herb(i) if k=='h' else mat(i,k); im.alpha_composite(ic.resize((S,S),Image.NEAREST),(x,y))
        nm=HERBN[i] if k=='h' else MATN[i]
        D.text((x+S//2,y+S+30),nm,font=F(22),fill=INK,anchor='mm')
im.convert('RGB').save('/home/claude/k6/草圖_K6-2_採集素材.png'); print(im.size)
