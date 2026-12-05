# K6-1 裝備地區材質：七區七種材質顏色（草原木、森林銅、荒地鐵、礦坑鋼、海岸銀、雪山秘銀、魔王城暗鋼）
# 甲＝整件本體換色（刀身、盔甲片也換）；乙＝照現在只換「1 2 3」那幾格（護手、扣環），刀身維持銀色
import re,json
SRCL=open('/home/claude/k4p/log.py',encoding='utf-8').read()
exec(SRCL[:SRCL.index("ims=[")])
src=open('/home/claude/renee0911/js/loot.js',encoding='utf-8').read()
GI=json.loads(re.search(r'const GEARIC = /\*GEARIC\*/(\{.*?\})/\*END\*/',src).group(1))
H=lambda t:tuple(int(t[i:i+2],16) for i in (1,3,5))
ZN=[('草原','木',[(247,194,130),(207,130,84),(151,105,90)]),('森林','銅',[(242,132,98),(195,75,53),(122,49,35)]),('荒地','鐵',[(139,155,180),(90,105,136),(62,78,110)]),
    ('礦坑','鋼',[(121,167,232),(79,116,156),(61,87,130)]),('海岸','銀',[(235,243,246),(192,203,220),(140,156,181)]),('雪山','秘銀',[(153,216,248),(0,198,244),(0,154,220)]),('魔王城','暗鋼',[(155,76,163),(62,78,110),(38,43,68)])]
METAL={H('#e6ecf5'):0,H('#c0cbdc'):0,H('#8b9bb4'):1,H('#52607c'):2}
WOODC={H('#eaa56c'):0,H('#bd6c4a'):1,H('#763b36'):2}
KEYS=[('onehand','單手劍'),('bow','弓'),('staff','法杖'),('shield','盾'),('head','護額'),('body','衣服'),('hand','手套'),('foot','鞋子')]
def icon(key,ramp,whole):
    ic=GI[key]; im=Image.new('RGBA',(16,16),(0,0,0,0)); px=im.load(); d3=[H(c) for c in ic['d']]
    for y,row in enumerate(ic['r']):
        for x,ch in enumerate(row):
            if ch=='.': continue
            if ch in '123': c=ramp[int(ch)-1]
            else:
                c=H(ic['p'][ch])
                if whole and c in METAL: c=ramp[METAL[c]]
                elif whole and key in ('bow','staff') and c in WOODC: c=ramp[WOODC[c]]
            px[x,y]=c+(255,)
    return im
def panel(whole,title,sub):
    S=60; cw=S+L(18); lw=L(110); W=lw+cw*len(KEYS)+L(30); Hh=L(80)+len(ZN)*(S+L(26))+L(20)
    im=Image.new('RGBA',(W,Hh),(250,246,236,255)); D=ImageDraw.Draw(im)
    D.text((L(16),L(10)),title,font=F(L(20),True),fill=INKC); D.text((L(16),L(40)),sub,font=F(L(13)),fill=SUBC)
    for j,(k,n) in enumerate(KEYS): D.text((lw+j*cw+S//2,L(72)),n,font=FH(L(11)),fill=SUBC,anchor='mm')
    for i,(z,m,ramp) in enumerate(ZN):
        y=L(84)+i*(S+L(26))
        D.text((L(16),y+S//2-L(8)),z,font=FH(L(14)),fill=INKC,anchor='lm'); D.text((L(16),y+S//2+L(10)),m+'製',font=FH(L(11)),fill=SUBC,anchor='lm')
        for j,(k,n) in enumerate(KEYS):
            x=lw+j*cw; D.rounded_rectangle([x-4,y-4,x+S+4,y+S+4],radius=6,fill=(255,255,255),outline=(63,38,49),width=3)
            im.alpha_composite(icon(k,ramp,whole).resize((S,S),Image.NEAREST),(x,y))
    return im
a=panel(True,'甲（推薦）：整件本體換成那區的材質色','刀身、盔甲片、盾面、弓身、杖身都換；一眼看出是哪區做的')
b=panel(False,'乙：照現在，只換小地方','只有護手、扣環、鞋底那幾格換色；刀身一律銀色')
sh=Image.new('RGBA',(a.width+b.width+L(20),max(a.height,b.height)),(250,246,236,255)); sh.alpha_composite(a,(0,0)); sh.alpha_composite(b,(a.width+L(20),0))
sh.convert('RGB').save('/home/claude/k4p/草圖_K6-1_裝備地區材質.png'); print(sh.size)
