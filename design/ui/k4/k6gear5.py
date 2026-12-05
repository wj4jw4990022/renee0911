# K6-1 定稿（開發者 12/5 19:00「可以」）
# 原第四輪：開發者「木製 咖啡色 銅製 深銅色」（照改法二）
# 原第三輪：開發者選丁，但荒地（鐵）跟礦坑（鋼）太像 → 荒地改深鐵灰；改法二連魔王城一起改紫
# 原第二輪：開發者喜歡乙（刀身銀色、只換小地方），想看別的建議
# 丙＝乙＋弓身、杖身（木頭的地方）也換那區顏色；丁＝丙＋格子左下角一顆那區顏色的小寶石
import re,json
from PIL import Image,ImageDraw,ImageFont
Z=2
def L(v): return int(v*Z)
INKC=(63,38,49); SUBC=(120,78,44)
_f={}
def FH(n):
    if n not in _f: _f[n]=ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
    return _f[n]
src=open('/home/claude/renee0911/js/loot.js',encoding='utf-8').read()
GI=json.loads(re.search(r'const GEARIC = /\*GEARIC\*/(\{.*?\})/\*END\*/',src).group(1))
H=lambda t:tuple(int(t[i:i+2],16) for i in (1,3,5))
ZN=[('草原','木',[(247,194,130),(207,130,84),(151,105,90)]),('森林','銅',[(242,132,98),(195,75,53),(122,49,35)]),('荒地','鐵',[(139,155,180),(90,105,136),(62,78,110)]),
    ('礦坑','鋼',[(121,167,232),(79,116,156),(61,87,130)]),('海岸','銀',[(235,243,246),(192,203,220),(140,156,181)]),('雪山','秘銀',[(153,216,248),(0,198,244),(0,154,220)]),('魔王城','暗鋼',[(155,76,163),(62,78,110),(38,43,68)])]
WOODC={H('#eaa56c'):0,H('#bd6c4a'):1,H('#763b36'):2}
KEYS=[('onehand','單手劍'),('bow','弓'),('staff','法杖'),('shield','盾'),('head','護額'),('body','衣服'),('hand','手套'),('foot','鞋子')]
def icon(key,ramp,wood):
    ic=GI[key]; im=Image.new('RGBA',(16,16),(0,0,0,0)); px=im.load()
    for y,row in enumerate(ic['r']):
        for x,ch in enumerate(row):
            if ch=='.': continue
            if ch in '123': c=ramp[int(ch)-1]
            else:
                c=H(ic['p'][ch])
                if wood and key in ('bow','staff') and c in WOODC: c=ramp[WOODC[c]]
            px[x,y]=c+(255,)
    return im
GEM=['..wwww..','.wwoowww','wwoaaoww','woaabbow','wobbbbow','wwobbowww'[:8],'.wwooww.','..wwww..']
def gem(ramp,s):
    im=Image.new('RGBA',(8,8),(0,0,0,0)); px=im.load()
    for y,r in enumerate(GEM):
        for x,ch in enumerate(r):
            if ch=='o': px[x,y]=INKC+(255,)
            elif ch=='a': px[x,y]=ramp[0]+(255,)
            elif ch=='b': px[x,y]=ramp[1]+(255,)
            elif ch=='w': px[x,y]=(255,255,255,255)
    return im.resize((8*s,8*s),Image.NEAREST)
def panel(wood,withgem,title,sub):
    S=60; cw=S+L(18); lw=L(70); W=lw+cw*len(KEYS)+L(10); Hh=L(80)+len(ZN)*(S+L(26))+L(10)
    im=Image.new('RGBA',(W,Hh),(250,246,236,255)); D=ImageDraw.Draw(im)
    D.text((L(16),L(10)),title,font=FH(L(20)),fill=INKC); D.text((L(16),L(40)),sub,font=FH(L(13)),fill=SUBC)
    for j,(k,n) in enumerate(KEYS): D.text((lw+j*cw+S//2,L(72)),n,font=FH(L(11)),fill=SUBC,anchor='mm')
    for i,(z,m,ramp) in enumerate(ZN):
        y=L(84)+i*(S+L(26))
        D.text((L(16),y+S//2-L(8)),z,font=FH(L(14)),fill=INKC,anchor='lm'); D.text((L(16),y+S//2+L(10)),m+'製',font=FH(L(11)),fill=SUBC,anchor='lm')
        for j,(k,n) in enumerate(KEYS):
            x=lw+j*cw; D.rounded_rectangle([x-4,y-4,x+S+4,y+S+4],radius=6,fill=(255,255,255),outline=(63,38,49),width=3)
            im.alpha_composite(icon(k,ramp,wood).resize((S,S),Image.NEAREST),(x,y))
            if withgem: im.alpha_composite(gem(ramp,3),(x-10,y+S-14))
    return im

import copy
Z0=list(ZN)
def withZ(irn):
    global ZN
    ZN=[z if z[0]!='荒地' else ('荒地','鐵',irn) for z in Z0]
# 定稿：顏色都換成 Kenney 調色盤裡最接近的
DI=[(90,105,136),(62,78,110),(38,43,68)]
WD=[(189,108,74),(118,59,54),(63,38,49)]      # 木＝咖啡色
CU=[(227,134,40),(186,102,42),(122,49,35)]      # 銅＝深銅色
DM=[(209,118,208),(155,76,163),(61,33,45)]    # 暗鋼＝紫
ZN=[('草原','木',WD) if z[0]=='草原' else ('森林','銅',CU) if z[0]=='森林' else ('荒地','鐵',DI) if z[0]=='荒地' else ('魔王城','暗鋼',DM) if z[0]=='魔王城' else z for z in Z0]
json.dump({z[0]:[z[1],z[2]] for z in ZN},open('/home/claude/k4p/k6_zone_ramp.json','w'),ensure_ascii=False)
a=panel(True,True,'K6-1 定稿','弓身杖身換色＋左下角小寶石；木咖啡、銅深銅、鐵暗灰、魔王城紫')
a.convert('RGB').save('/home/claude/k4p/草圖_K6-1_裝備地區材質_定稿.png'); print(a.size)
