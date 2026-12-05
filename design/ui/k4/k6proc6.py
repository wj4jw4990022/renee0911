# K6-3a 第二版：照其他遊戲（當個創世神、星露谷）的畫法——錠斜放、看得到上面和側面；皮革捲起來綁繩；布料折好疊著；木材＝綁起來的木板
exec(open('/home/claude/k6/k6icons.py',encoding='utf-8').read())
from PIL import ImageDraw,ImageFont
def frombox(fn):
    rows=[]
    for y in range(16):
        r=''
        for x in range(16): r+=fn(x,y) or '.'
        rows.append(r)
    return rows
def ingot_fn(x,y,off=0):
    s=x-y; d=x+y-off
    if not(-9<=s<=7 and 11<=d<=19): return None
    if s in(-9,7) and d in(11,19): return None
    if s>=6: return '3' if d>=14 else '2'          # 右上那頭（切面）
    if d<=13 and not(-8<=s<=5): return None      # 上面比較短＝梯形
    if d==11: return 'w' if -6<=s<=2 else '1'     # 上面的亮邊
    if d<=13: return '1'                           # 上面
    if d==14: return 'h'                           # 轉角亮線
    if d<=17: return '2'                           # 側面
    return '3'
INGOT=['','','','',
 '...1ww1111111',
 '...1111111111',
 '..222222222222',
 '..2w2222222223',
 '..222222222223',
 '..333333333333',
 '','','']   # 12/5 19:19 開發者「長方一點，太圓弧」：只斜一格、外框角落方的
# 12/5 19:14 開發者「錠要橫放」
def plank_fn(x,y):
    # 三根木頭疊成小山（下面兩根、上面一根），看得到切口的年輪
    for cx,cy in ((8,5.5),(5,10.5),(11,10.5)):
        e=((x-cx)**2+(y-cy)**2)**.5
        if e<=3.3:
            if e<=0.8: return '3'
            if e>2.5: return 'R'
            if 1.5<=e<=2.0: return '2'
            return 'E'
    return None
PLANK=frombox(plank_fn)
def roll_fn(x,y):
    s=x-y; d=x+y
    if not(-8<=s<=7 and 10<=d<=20): return None
    if s in(-8,7) and d in(10,20): return None
    if s>=4:                                        # 捲起來那頭：一圈一圈
        e=abs(d-15)+abs(s-5)
        return 'o' if e in(0,3) else ('3' if e>=5 else '1')
    if s in(-3,-2): return 'R' if s==-3 else 'r'
    if d<=12: return '1'
    if d<=17: return '2'
    return '3'
ROLL=frombox(roll_fn)
CLOTH=['','',
 '...1111111111',
 '..1w111111113',
 '..22222222223',
 '..2E2222222E3',
 '...3333333333',
 '..1111111111',
 '..1w111111113',
 '..2222222223',
 '..2E222222E23',
 '..33333333333',
 '','']
def ing(i):
    z=ORDER[i]; r=ramp(z); p={'1':r['1'],'2':r['2'],'3':r['3'],'w':(255,255,255),'h':(255,255,255) if z in ('海岸',) else r['1']}
    if i==0: return build(PLANK,{'E':(254,201,156),'1':(234,165,108),'2':(234,165,108),'3':(189,108,74),'R':(189,108,74),'r':(243,205,172)})
    return buildsq(INGOT,p)
LEA=[('野豬皮革','roll',[(193,156,148),(151,105,90),(123,77,62)]),('蛛絲布','cloth',[(255,255,255),(235,239,248),(193,204,221)]),('舊亞麻布','cloth',[(255,216,150),(243,205,172),(223,169,136)]),
     ('蝠皮','roll',[(139,155,180),(82,96,124),(61,87,130)]),('魚鱗皮','roll',[(153,216,248),(99,139,182),(61,87,130)]),('狼皮','roll',[(238,248,254),(192,203,220),(157,174,199)])]
def lea(j):
    n,k,c=LEA[j]
    if k=='roll': return build(ROLL,{'1':c[0],'2':c[1],'3':c[2],'R':(118,59,54),'r':(189,108,74),'o':(63,38,49)})
    return build(CLOTH,{'1':c[0],'2':c[1],'3':c[2],'w':(255,255,255),'E':c[2]})
def buildsq(rows,pal):
    W=16; m=[[None]*W for _ in range(16)]
    for y,r in enumerate(rows):
        for x,ch in enumerate(r.ljust(16,'.')[:16]):
            if ch!='.': m[y][x]=pal[ch]
    out=[row[:] for row in m]
    nb=[(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]
    for _ in range(2):
        cur=[row[:] for row in out]
        for y in range(16):
            for x in range(16):
                if cur[y][x] is None and any(0<=y+dy<16 and 0<=x+dx<16 and cur[y+dy][x+dx] is not None for dx,dy in nb): out[y][x]=O
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y in range(16):
        for x in range(16):
            if out[y][x] is not None: im.putpixel((x,y),out[y][x]+(255,))
    return im
INGN=['草原木材','銅錠','鐵錠','鋼錠','銀錠','秘銀錠','暗鐵錠']
INK=(63,38,49); SUB=(120,78,44)
F=lambda n:ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
S=80; CW=S+40; LW=230; W=LW+7*CW+20; H=150+2*(S+80)+60
im=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(im)
D.text((30,22),'K6-3a 加工品（第六版）',font=F(40),fill=INK)
D.text((30,76),'錠照泰拉瑞亞：長方、只斜一格、角是方的；木材是疊起來的木頭',font=F(26),fill=SUB)
for i,z in enumerate(ORDER): D.text((LW+i*CW+S//2,136),z,font=F(26),fill=SUB,anchor='mm')
def center(ic):
    # 12/5 19:21 開發者「圖示要置中」：照圖示實際大小放到 16 格正中間
    b=ic.getbbox(); c=ic.crop(b); out=Image.new('RGBA',(16,16),(0,0,0,0))
    out.alpha_composite(c,((16-c.width)//2,(16-c.height)//2)); return out
def cell(x,y,ic,nm):
    ic=center(ic)
    D.rounded_rectangle([x-8,y-8,x+S+8,y+S+8],radius=10,fill=(255,255,255),outline=INK,width=4)
    im.alpha_composite(ic.resize((S,S),Image.NEAREST),(x,y)); D.text((x+S//2,y+S+30),nm,font=F(22),fill=INK,anchor='mm')
y=160; D.text((30,y+S//2-16),'金屬錠、木材',font=F(26),fill=INK,anchor='lm'); D.text((30,y+S//2+20),'顏色照 K6-1',font=F(22),fill=SUB,anchor='lm')
for i in range(7): cell(LW+i*CW,y,ing(i),INGN[i])
y=160+S+80; D.text((30,y+S//2-16),'皮革、布料',font=F(26),fill=INK,anchor='lm'); D.text((30,y+S//2+20),'皮捲起來、布疊著',font=F(20),fill=SUB,anchor='lm')
for j in range(6): cell(LW+j*CW,y,lea(j),LEA[j][0])
D.text((LW+6*CW+S//2,y+S//2),'魔王城\n全金屬\n沒有皮',font=F(20),fill=SUB,anchor='mm',align='center')
D.text((30,H-40),'參考：當個創世神的鐵錠和皮革、星露谷的金屬條和布料',font=F(22),fill=SUB)
im.convert('RGB').save('/home/claude/k6/草圖_K6-3a_加工品_第六版.png'); print(im.size)

