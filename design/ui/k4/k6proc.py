# K6-3a 加工品：金屬錠、木材 7＋皮革、布料 6；錠甲＝一條、錠乙＝兩條疊
exec(open('/home/claude/k6/k6icons.py',encoding='utf-8').read())
from PIL import ImageDraw,ImageFont
INGOT1=['','','','',
 '.....1111111',
 '....11w111113',
 '...2222222233',
 '...2222222233',
 '...222222223',
 '...33333333',
 '','']
INGOT2=['','',
 '......1111111',
 '.....11w11113',
 '....22222223',
 '...1111111113',
 '..11w111113233',
 '..2222222223',
 '..22222222233',
 '..2222222223',
 '..333333333','']
PLANK=['','','',
 '....11111111',
 '...1w1112111',
 '...22222222223',
 '...2122222122',
 '...33333333333',
 '..11111111111',
 '..1w11211111',
 '..222222222223',
 '..333333333333','']
HIDE=['','',
 '...h......h',
 '...hhhhhhhh',
 '..hhLLhphhhh',
 '...hLhhhhphh',
 '...hhhphhhhh',
 '..hhhhhhhphhh',
 '...hhphhhhhs',
 '...hhhhhhhs',
 '...hs.....hs','']
ROLL=['','','',
 '....eee1111111',
 '...eEEEe111111',
 '...eEsEe222222',
 '...eEEEe222222',
 '...eEEEe222222',
 '....eee3333333','','']
def ing(i,style):
    z=ORDER[i]; r=ramp(z); p={'1':r['1'],'2':r['2'],'3':r['3'],'w':(255,255,255)}
    if i==0: return build(PLANK,p)
    return build(INGOT1 if style=='a' else INGOT2,p)
LEA=[('野豬皮革','h',[(193,156,148),(151,105,90),(123,77,62)]),('蛛絲布','r',[(255,255,255),(235,239,248),(193,204,221)]),('舊亞麻布','r',[(255,216,150),(243,205,172),(223,169,136)]),
     ('蝠皮','h',[(139,155,180),(82,96,124),(61,87,130)]),('魚鱗皮','h',[(153,216,248),(99,139,182),(61,87,130)]),('狼皮','h',[(238,248,254),(192,203,220),(157,174,199)])]
def lea(j):
    n,k,c=LEA[j]
    if k=='h': return build(HIDE,{'h':c[1],'L':c[0],'p':c[0] if j in (4,5) else c[1],'s':c[2]})
    return build(ROLL,{'1':c[0],'2':c[1],'3':c[2],'e':c[2],'E':c[1],'s':c[2]})
INGN=['草原木材','銅錠','鐵錠','鋼錠','銀錠','秘銀錠','暗鐵錠']
INK=(63,38,49); SUB=(120,78,44)
F=lambda n:ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
S=80; CW=S+40; LW=230; W=LW+7*CW+20; H=150+3*(S+80)+60
im=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(im)
D.text((30,22),'K6-3a 加工品：金屬錠、木材＋皮革、布料',font=F(40),fill=INK)
D.text((30,76),'顏色照 K6-1；草原是木材（兩片木板），甲乙一樣',font=F(26),fill=SUB)
for i,z in enumerate(ORDER): D.text((LW+i*CW+S//2,136),z,font=F(26),fill=SUB,anchor='mm')
def cell(x,y,ic,nm):
    D.rounded_rectangle([x-8,y-8,x+S+8,y+S+8],radius=10,fill=(255,255,255),outline=INK,width=4)
    im.alpha_composite(ic.resize((S,S),Image.NEAREST),(x,y)); D.text((x+S//2,y+S+30),nm,font=F(22),fill=INK,anchor='mm')
for r,(t,sub,st) in enumerate([('錠甲','一條，格子空比較多','a'),('錠乙（推薦）','兩條疊，塞滿格子','b')]):
    y=160+r*(S+80)
    D.text((30,y+S//2-16),t,font=F(26),fill=INK,anchor='lm'); D.text((30,y+S//2+20),sub,font=F(22),fill=SUB,anchor='lm')
    for i in range(7): cell(LW+i*CW,y,ing(i,st),INGN[i])
y=160+2*(S+80)
D.text((30,y+S//2-16),'皮革、布料',font=F(26),fill=INK,anchor='lm'); D.text((30,y+S//2+20),'皮攤開、布捲一捲',font=F(22),fill=SUB,anchor='lm')
for j in range(6): cell(LW+j*CW,y,lea(j),LEA[j][0])
D.text((LW+6*CW+S//2,y+S//2),'魔王城\n全金屬\n沒有皮',font=F(20),fill=SUB,anchor='mm',align='center')
D.text((30,H-40),'皮革、布料的顏色照原本的素材（野豬皮、蜘蛛絲、古老繃帶、蝙蝠翅膀、魚鱗、冰狼毛皮）',font=F(22),fill=SUB)
im.convert('RGB').save('/home/claude/k6/草圖_K6-3a_加工品.png'); print(im.size)
