# §A3-9 廣場噴水池（方絢 12/23 看對照圖選「甲：金球水盤」）。75×50，外框 2 格，水有 6 格動畫。
# 在專案資料夾跑 python3 tools/fountain_art.py：第 1 格換進 js/front.js，第 2～6 格、冬天結冰那張、大事頁用的縮小版寫進 js/fountain.js。
import base64, io, json
from PIL import Image
INK='#3f2631'; W,H=75,50
S1,S2,S3,S4='#eae4da','#cbc3bd','#a49ca2','#7c7484'   # 石頭：亮、中、暗、縫
B0,B1,B2,B3='#f2fbff','#a8e0f8','#56b4ee','#2f7fd0'    # 水：亮到深
def rgb(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
class Cv:
    def __init__(s): s.p={}
    def put(s,cells,line=1,ink=INK):
        n=set(cells)
        for (x,y) in cells:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)) if line else ():
                q=(x+dx,y+dy)
                if q not in n: s.p[q]=ink
        s.p.update(cells)
    def bold(s):   # 整體輪廓往外補一格＝外框 2 格
        a=dict(s.p)
        for (x,y),c in a.items():
            if c!=INK: continue
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                s.p.setdefault((x+dx,y+dy),INK)
    def img(s):
        im=Image.new('RGBA',(W,H))
        for (x,y),c in s.p.items():
            if 0<=x<W and 0<=y<H: im.putpixel((x,y),rgb(c))
        return im
def rect(x,y,w,h,f): return {(i,j):(f(i,j) if callable(f) else f) for j in range(y,y+h) for i in range(x,x+w)}
def ell(cx,cy,rx,ry,f,ok=lambda x,y:True):
    return {(x,y):(f(x,y) if callable(f) else f) for y in range(H) for x in range(W) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and ok(x,y)}
CX=37
def shade(l,r):   # 左上亮、右邊暗
    def f(x,y):
        t=(x-l)/max(1,r-l); return S1 if t<.22 else S2 if t<.72 else S3
    return f
def art(px,x,y,rows,pal): px.update({(x+i,y+j):pal[c] for j,r in enumerate(rows) for i,c in enumerate(r) if c!='.'})
def planter(c,x,fl,winter=False):   # winter：12～2 月是冬天的綠葉、紅果子（方絢 12/23 選「甲：綠葉、紅果子」）
    c.put(rect(x,41,11,6,lambda i,j:'#d08a50' if j==41 else '#a8623a' if (i-x)%4!=3 else '#8a4a2e'))
    g={}
    for cx,cy,r in ((x+2,38,2.4),(x+5,37,2.9),(x+8,38,2.4)):
        g.update(ell(cx,cy,r,r,lambda i,j:('#4f9458' if j<cy else '#2f6e48') if winter else '#6cba4a' if j<cy else '#3f8a3c'))
    c.put(g)
    if winter:
        for a,b in ((x+1,38),(x+4,36),(x+7,38),(x+5,39),(x+9,37)): c.p[(a,b)]='#e8433c'; c.p[(a+1,b)]='#a82c34'
        return
    for i,(a,b) in enumerate(((x+1,37),(x+5,35),(x+8,37),(x+4,39),(x+9,39))):
        col=fl[i%2]; c.p.update({(a,b):col,(a+1,b):col,(a,b+1):col,(a-1,b):col,(a,b-1):col}); c.p[(a,b)]='#ffe27a'
def stream(c,x,y0,y1,w,f):
    for y in range(y0,y1+1):
        for i in range(w):
            k=(y-f*2+i*5)%12
            c.p[(x+i,y)]=B0 if k<3 else B1 if k<6 else B2
        c.p[(x+w,y)]=B3
def arc(c,x0,y0,dx,top,x1y,f):   # 從 (x0,y0) 噴出去，落在 y=x1y
    n=60; seen=[]
    for i in range(n+1):
        t=i/n; x=x0+dx*t; y=y0+(x1y-y0)*t*t-4*top*t*(1-t)
        q=(round(x),round(y))
        if q not in seen: seen.append(q)
    for i,(x,y) in enumerate(seen):
        k=(i-f*2)%12; c.p[(x,y)]=B0 if k<4 else B1 if k<8 else B2
        c.p.setdefault((x+(1 if dx>0 else -1),y),B3); c.p[(x+(1 if dx>0 else -1),y)]=B3
def ice(c):   # 12～2 月：水面結冰（亮面、裂紋），上面水盤和金球兩邊掛冰柱
    I1,I2,I3='#f4fcff','#cfeaf6','#8fc0dc'
    for (x,y),v in list(c.p.items()):
        if v in (B1,B2,B3): c.p[(x,y)]=I3 if y==30 or v==B3 and y<20 else I2
    for x,y,n in ((15,32,6),(20,33,3),(46,31,5),(54,33,4),(27,34,5)):
        for k in range(n):
            if c.p.get((x+k,y))==I2: c.p[(x+k,y)]=I1
    for x,y in ((24,31),(25,32),(26,32),(27,33),(48,33),(49,32),(50,32)):
        if c.p.get((x,y)) in (I1,I2): c.p[(x,y)]=I3
    for x,y,n in ((22,18,8),(25,18,4),(28,18,6),(45,18,7),(48,18,4),(51,18,9),(32,10,4),(41,10,3)):   # 冰柱：上粗下尖
        for k in range(n):
            c.p[(x,y+k)]=I1 if k<n-1 else I2
            if k<n*.6: c.p[(x+1,y+k)]=I2
            c.p[(x+(2 if k<n*.6 else 1),y+k)]=I3
def fountain(f,frozen=False):
    c=Cv()
    # 下面大水盤：盤壁、盤緣、水面
    def wall(x,y):
        r=(y-38)//4; 
        if (y-38)%4==3 or (x+(r%2)*5)%10==0: return S4
        return shade(12,62)(x,y)
    c.put({q:v for q,v in rect(12,36,51,12,wall).items() if not (q[1]>=46 and q[0] in(12,62))})
    c.put(rect(10,45,55,3,lambda x,y:S1 if y==45 else S3 if x>52 else S2))       # 底座
    c.put(ell(CX,33,29,4.6,lambda x,y:S1 if y>33 and x<48 else S2 if x<56 else S3))
    c.put({q:v for q,v in ell(CX,32.4,25.5,2.9,lambda x,y:B3 if y<=30 else B2).items()},1,S4)
    for i in range(6):                                                         # 水面波紋
        x=16+(i*8+(0,1,2,3,2,1)[f])%43; y=31+(i%3)+ (1 if i%2 else 0)
        for k in range(3):
            if c.p.get((x+k,y)) in (B2,B3): c.p[(x+k,y)]=B1
    # 柱子
    c.put(rect(34,20,7,13,shade(34,40))); c.put(rect(32,29,11,3,shade(32,42)))
    # 上面小水盤
    c.put(ell(CX,17,15,7.4,lambda x,y:S4 if y>=23 else shade(22,52)(x,y),lambda x,y:y>=17))
    c.put(rect(21,15,33,2,lambda x,y:S1 if x<42 else S2))
    c.p.update({(x,15):B1 if (x+f)%6<2 else B2 for x in range(24,51)})
    # 中間的徽章：金幣
    c.put(ell(CX,41,4.4,4.4,lambda x,y:'#ffe27a' if x+y<76 else '#f0bc3c'))
    art(c.p,35,39,['..o..','.ooo.','ooooo','.ooo.','.o.o.'],{'o':'#b87420'})
    c.put(rect(35,9,5,6,shade(35,39))); c.put(ell(CX,8,6,3.4,shade(31,43),lambda x,y:y>=7))
    c.put(ell(CX,4,2.4,2.6,lambda x,y:'#ffe27a' if x<37 else '#f0bc3c'))
    planter(c,2,('#f4f0f4','#f08aa8'),frozen); planter(c,62,('#f08aa8','#f4f0f4'),frozen)
    c.bold()
    if frozen: ice(c); return c.img()
    # 水（沒有黑邊，用深藍收邊，跟遊戲裡的水一樣）
    for s in (-1,1): arc(c,CX+4*s,6,9*s,2.5,15,f+(s>0)*3)
    for s,o in ((-1,0),(1,3)): arc(c,CX+16*s,16,6*s,1,32,f+o)
    for x,o in ((27,1),(45,4)): stream(c,x,18,31,2,f+o)
    for i,x in enumerate((15,28,46,59)):                                       # 水花
        k=(f+i*2)%6
        for dx,dy in (((0,0),),((-1,-1),(1,-1)),((-2,-2),(2,-2)),((-2,-1),(2,-1)),((-1,0),(1,0)),((0,-1),))[k]:
            c.p[(x+dx,31+dy)]=B0
    return c.img()
def small(f,frozen=False,snow=False):   # 43×32：廣場那座的縮小版，大事頁、隱藏事件、回憶小劇場的廣場背景用（hidart.js HA_BG.plaza）
    c=Cv(); X=21
    def wall(x,y): return S4 if (y-24)%3==2 or (x+((y-24)//3%2)*4)%8==0 else shade(5,37)(x,y)
    c.put(rect(5,23,33,6,wall)); c.put(rect(4,28,35,2,lambda x,y:S1 if y==28 and x<32 else S3 if x>31 else S2))
    c.put(ell(X,21.5,17,2.9,lambda x,y:S1 if y>21 and x<28 else S2 if x<32 else S3))
    c.put({q:(('#8fc0dc' if q[1]<=20 else '#cfeaf6') if frozen else B3 if q[1]<=20 else B2) for q in ell(X,21.2,14.6,1.8,0)},1,S4)
    c.put(rect(19,15,5,6,shade(19,23)))
    c.put(ell(X,12.5,9.4,3.8,lambda x,y:S4 if y>=15 else shade(12,30)(x,y),lambda x,y:y>=12))
    c.put(rect(12,11,19,1,lambda x,y:S1 if x<24 else S2))
    c.put(rect(20,7,3,3,shade(20,22))); c.put(ell(X,4,2.3,2.3,lambda x,y:'#ffe27a' if x<21 else '#f0bc3c'))
    c.put(ell(X,25.4,2.4,2.4,lambda x,y:'#ffe27a' if x+y<46 else '#f0bc3c')); c.p.update({(21,24):'#b87420',(20,25):'#b87420',(21,25):'#b87420',(22,25):'#b87420',(21,26):'#b87420'})
    c.bold()
    if frozen:
        for x,y,n in ((12,12,6),(16,13,4),(25,13,4),(29,12,5)):
            for k in range(n): c.p[(x,y+k)]='#f4fcff' if k<n-1 else '#cfeaf6'; c.p[(x+1,y+k)]='#8fc0dc'
        for x in (11,12,13,30,31): c.p[(x,21)]='#f4fcff'
        for x,y in ((15,21),(16,22),(17,22)): c.p[(x,y)]='#8fc0dc'
        if snow:
            for x in range(12,31): c.p[(x,11)]='#ffffff'
            for x in (20,21,22): c.p[(x,2)]='#ffffff'
            for x in range(4,39): c.p[(x,28)]='#ffffff'
            for (x,y),v in list(c.p.items()):
                if 22<=y<=24 and v in(S1,S2,S3) and c.p.get((x,y-1)) in(INK,S4): c.p[(x,y)]='#ffffff'
    else:
        for i in range(4):
            x=9+(i*7+(0,1,2,3,2,1)[f])%24; y=20+i%2
            for k in range(2):
                if c.p.get((x+k,y)) in(B2,B3): c.p[(x+k,y)]=B1
        for s in(-1,1): arc(c,X+3*s,5,5*s,1.5,11,f+(s>0)*3); arc(c,X+10*s,11,4*s,1,20,f+(s>0)*3)
        for x,o in((15,1),(26,4)): stream(c,x,13,20,1,f+o)
        for i,x in enumerate((8,15,27,34)):
            if (f+i*2)%6<3: c.p[(x-1,19)]=B0; c.p[(x+1,19)]=B0
    return c.img().crop((0,0,43,32))
def uri(im):
    b=io.BytesIO(); im.save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    fr=[uri(fountain(f)) for f in range(6)]
    p='js/front.js'; t=open(p,encoding='utf-8').read(); a=t.index('const BFRONT = ')+15; D,n=json.JSONDecoder().raw_decode(t[a:])
    D['fountain']=[W,H,fr[0]]; open(p,'w',encoding='utf-8').write(t[:a]+json.dumps(D,separators=(',',':'))+t[a+n:])
    open('js/fountain.js','w',encoding='utf-8').write("""// §A3-9　廣場噴水池的水會流（自動產生：python3 tools/fountain_art.py，不要手改）。第 1 格在 front.js，這裡是第 2～6 格和冬天結冰的樣子
'use strict';
const ftIce = () => { const m = typeof S !== 'undefined' && S ? S.day % 12 : 5; return m === 11 || m < 2; };   // 12、1、2 月噴水池結冰
{ const P = u => { const im = new Image(); im.src = u; return im; }, L = [BFIMG.fountain].concat("""+json.dumps(fr[1:])+""".map(P)), ICE = P("""+json.dumps(uri(fountain(0,True)))+""");
  // 村子、廣場小卡、左上小格都拿 BFIMG.fountain 來畫：每次拿到現在那一格；還沒載好就先用第 1 格
  Object.defineProperty(BFIMG, 'fountain', { get(){ if (ftIce() && ICE.complete && ICE.naturalWidth) return ICE;   // 12、1、2 月結冰：跟他說的「噴水池結冰了」對得上（talk_daily.js SEAS）
    const im = L[Math.floor(performance.now() / 130) % L.length]; return im.complete && im.naturalWidth ? im : L[0]; } }); }
// §A3-9-1　縮小版 43×32：大事頁、隱藏事件、回憶小劇場的廣場背景（hidart.js HA_BG.plaza）。下雪＝結冰積雪，12、1、2 月＝結冰，其他＝流水 6 格
const ftSmall = (() => { const P = u => { const im = new Image(); im.src = u; return im; }, L = """+json.dumps([uri(small(f)) for f in range(6)])+""".map(P), ICE = P("""+json.dumps(uri(small(0,True)))+"""), SNOW = P("""+json.dumps(uri(small(0,True,True)))+""");
  return (now, snow) => { const im = snow ? SNOW : ftIce() ? ICE : L[Math.floor(now / 130) % L.length]; return im.complete && im.naturalWidth ? im : null; }; })();
"""); print('ok')
