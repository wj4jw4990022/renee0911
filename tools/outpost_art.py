# §A3-4 六個據點的正面圖（開發者 12/23 看對照圖選「五個都換」、小漁港「換」）。圖片大小、門的位置跟舊圖一樣。
# 在專案資料夾跑 python3 tools/outpost_art.py，會直接換掉 js/front.js 裡的那六張。
# 盤子（js/art.js 的 dish）、地圖圖示（js/ui.js）也畫在這裡，12/23 已經換進去；民宅、馬車站開發者選不換，留著當草圖。
import base64, io, json
from PIL import Image, ImageDraw
INK='#3f2631'
def rgb(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
class C:
    def __init__(s,w,h): s.w,s.h=w,h; s.im=Image.new('RGBA',(w,h)); s.st=[]
    def R(s,x,y,w,h,c):
        for j in range(y,y+h):
            for i in range(x,x+w): s.P(i,j,c)
    def P(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h: s.im.putpixel((x,y),rgb(c) if c else (0,0,0,0))
    def A(s,x,y,rows,pal):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.': s.P(x+i,y+j,pal[ch])
    def part(s,fn,n=1):   # 畫一塊，外面描 n 格線，疊上去
        o=s.im; s.im=Image.new('RGBA',(s.w,s.h)); fn(); L=s.im; s.im=o; a=L.load()
        for y in range(s.h):
            for x in range(s.w):
                if a[x,y][3]:
                    for dx in range(-n,n+1):
                        for dy in range(-n,n+1):
                            if (abs(dx)+abs(dy)<=(3 if n==2 else 1)): 
                                if 0<=x+dx<s.w and 0<=y+dy<s.h and not a[x+dx,y+dy][3]: s.im.putpixel((x+dx,y+dy),rgb(INK))
        s.im.alpha_composite(L)
    def done(s):
        L=s.im; s.im=Image.new('RGBA',(s.w,s.h)); return L
def tiles(c,rows,y0,rh,cols,seed=0):   # rows：每排 (x, w)；cols＝亮、中、暗
    l,m,d=cols
    for k,(x,w) in enumerate(rows):
        y=y0+k*rh; c.R(x,y,w,rh,m); c.R(x,y+rh-1,w,1,d); c.R(x,y,w,1,l)
        o=(k%2)*4+3
        for i in range(x+o,x+w-1,8): c.R(i,y,1,rh,d)
        for i in range(x+o+1+(k*5+seed)%16,x+w-5,24): c.R(i,y+1,5,rh-2,l)
def win(c,x,y,w,h,fr='#a8603c',frl='#d08a58',lit=1,box=0):
    a,b,e=('#ffd45a','#fff0a8','#f2a93c') if lit else ('#8ecbf4','#d8f0ff','#5fa0dc')
    c.part(lambda:(c.R(x,y,w,h,fr),c.R(x,y,w,1,frl)))
    c.R(x+1,y+1,w-2,h-2,a); c.R(x+1,y+1,w-2,1,e); c.R(x+2,y+2,1,2,b)
    c.R(x+w//2,y+1,1,h-2,fr); c.R(x+1,y+h//2,w-2,1,fr)
    if box: c.part(lambda:(c.R(x-1,y+h,w+2,2,'#7a4a2e'),[c.R(x-1+i,y+h-1,2,1,k) for i,k in zip(range(0,w+2,2),['#6abf5a','#ff7a8a','#4a9a4a','#ffd45a']*4)]))
    else: c.part(lambda:c.R(x-1,y+h,w+2,1,frl))
def door(c,x,y,w,h,m='#9a5a38',l='#c07a4c',d='#74402a',fr='#7a4a30',iron=0):
    c.part(lambda:(c.R(x-2,y-2,w+4,h+2,fr),c.R(x-2,y-2,w+4,1,l)))
    c.part(lambda:c.R(x,y,w,h,m)); 
    for i in range(x+3,x+w-1,4): c.R(i,y,1,h,d)
    c.R(x,y,1,h,l)
    if iron: c.R(x,y+3,w,1,'#8b9bb4'); c.R(x,y+h-5,w,1,'#8b9bb4')
    c.R(x+w-3,y+h//2,1,3,'#ffd45a')
def stones(c,x,y,w,h=4,cols=('#b4bccc','#8c94a8','#6a7288')):
    c.part(lambda:(c.R(x,y,w,h,cols[1]),c.R(x,y,w,1,cols[0]),c.R(x,y+h-1,w,1,cols[2]),[c.R(i,y,1,h,cols[2]) for i in range(x+7,x+w-2,9)]))
def chimney(c,x,y,h,snow=0):
    c.part(lambda:(c.R(x+1,y+3,6,h,'#6f7990'),c.R(x+1,y+3,1,h,'#8f99ae'),c.R(x+4,y+6,3,1,'#555e74'),c.R(x+1,y+9,3,1,'#555e74')))
    c.part(lambda:(c.R(x,y,8,3,'#8f99ae'),c.R(x,y,8,1,'#f4faff' if snow else '#b4bccc')))
def logs(c,x,y,w,n,cols,rh=5):
    l,m,d=cols
    for k in range(n): c.R(x,y+k*rh,w,rh,m); c.R(x,y+k*rh,w,1,l); c.R(x,y+k*rh+rh-1,w,1,d)
def ends(c,x,y,n,cols,rh=5):
    for k in range(n): c.part(lambda:(c.R(x,y+k*rh,5,4,cols[1]),c.R(x+1,y+k*rh+1,2,2,cols[0]),c.R(x+4,y+k*rh,1,4,cols[2])))
def gable(c,cx,top,half,th,cols,slope=1.0,snow=None):   # 人字屋頂：斜的一條，厚 th
    l,m,d=cols; pts={}
    for i in range(-half,half+1):
        y=top+int(abs(i)*slope)
        for t in range(th): pts[(cx+i,y+t)]=l if t==0 else d if t==th-1 else m
        if (abs(i))%6==5:
            for t in range(1,th-1): pts[(cx+i,y+t)]=d
    c.part(lambda:[c.P(x,y,k) for (x,y),k in pts.items()])
    if snow: 
        w=[4,5,4,3,4,6,5,3]
        for i in range(-half,half+1):
            y=top+int(abs(i)*slope); n=w[(abs(i)//3+(i>0))%8]
            for t in range(n): c.P(cx+i,y-1+t,'#ffffff' if t<n-1 else '#c8def2')
def gfill(c,cx,top,half,slope,ybot,cols):
    l,m,d=cols
    def f():
        for i in range(-half,half+1):
            y=top+int(abs(i)*slope)
            for yy in range(y,ybot): c.P(cx+i,yy,d if yy<y+3 else m if (yy-top)%5 else d)
    f()
# ---- 小東西
def pine(c,x,yb,snow=0,big=1):
    a,b,e=('#5fae58','#3d8648','#2c6438')
    def f():
        c.R(x+6,yb-4,3,4,'#8a5a36')
        for k,(o,w) in enumerate([(6,3),(5,5),(4,7),(3,9),(5,5),(4,7),(3,9),(2,11),(4,7),(2,11),(1,13),(0,15)]):
            y=yb-16+k; c.R(x+o,y,w,1,b); c.R(x+o,y,max(1,w//3),1,a); 
            if k in(3,7,11): c.R(x+o,y,w,1,e)
            if snow and k in(0,1,4,5,8,9): c.R(x+o,y,w-1-(k%4==1),1,'#ffffff')
    c.part(f)
def woodpile(c,x,yb,snow=0):
    def f():
        for r,(o,n) in enumerate([(0,3),(3,2),(6,1)]):
            for i in range(n):
                X,Y=x+o+i*6,yb-5-r*5; c.R(X,Y,5,5,'#a8683c'); c.R(X+1,Y+1,3,3,'#f0c890'); c.P(X+2,Y+2,'#b87a4a')
    c.part(f); c.R(x+5,yb-5,1,5,INK); c.R(x+11,yb-5,1,5,INK); c.R(x+8,yb-10,1,5,INK)
    if snow: c.R(x+6,yb-16,5,2,'#ffffff'); c.R(x+3,yb-11,3,1,'#ffffff'); c.R(x+11,yb-11,3,1,'#ffffff')
def stumpaxe(c,x,yb):
    c.part(lambda:(c.R(x,yb-6,12,6,'#9a6238'),c.R(x,yb-7,12,2,'#f0c890'),c.R(x+3,yb-7,5,1,'#c89058'),c.R(x+3,yb-4,1,4,'#74402a'),c.R(x+8,yb-4,1,3,'#74402a')))
    c.part(lambda:([c.R(x+8+i,yb-10-i*2,2,2,'#c98a50') for i in range(4)],))
    c.part(lambda:(c.R(x+4,yb-13,5,6,'#c0cbdc'),c.R(x+4,yb-13,5,1,'#ffffff'),c.R(x+4,yb-8,5,1,'#8b9bb4')))
def barrel(c,x,yb):
    c.part(lambda:(c.R(x+1,yb-11,8,11,'#a8683c'),c.R(x,yb-9,10,7,'#a8683c'),c.R(x+1,yb-9,2,7,'#d08a58'),c.R(x,yb-9,10,1,'#8b9bb4'),c.R(x,yb-3,10,1,'#8b9bb4'),c.R(x+1,yb-11,8,1,'#f0c890')))
def pot(c,x,yb,k=0):
    m,l,d=[('#d07a4a','#f0a878','#9a5234'),('#e8c890','#fff0cc','#b89058')][k]
    c.part(lambda:(c.R(x+2,yb-11,6,2,l),c.R(x+3,yb-9,4,1,d),c.R(x+1,yb-8,8,7,m),c.R(x,yb-7,10,5,m),c.R(x+2,yb-1,6,1,d),c.R(x+1,yb-7,2,4,l),c.R(x+8,yb-7,2,5,d),c.R(x,yb-4,10,1,'#4aa4b8')))
def palm(c,x,yb):
    def t():
        for i in range(17): c.R(x+7+(i//6),yb-1-i,3,1,'#b87a48' if i%3 else '#86522e')
    c.part(t)
    def f():
        g,l,d='#4fa050','#86cc6a','#347a40'; X,Y=x+10,yb-18
        for s in(-1,1):
            for i,(dx,dy) in enumerate([(0,-1),(1,-2),(2,-3),(3,-3),(4,-3),(5,-3),(6,-2),(7,-1),(8,0),(8,1)]): c.R(X+s*dx,Y+dy,1,3 if i<8 else 2,l if i%3==0 else g)
            for i,(dx,dy) in enumerate([(1,0),(2,1),(3,1),(4,2),(5,3),(5,4),(6,5)]): c.R(X+s*dx,Y+dy,1,2,d)
        c.R(X-1,Y-4,3,3,g)
    c.part(f); c.R(x+9,yb-17,2,2,'#8a4a2a'); c.R(x+12,yb-17,1,2,'#8a4a2a')
def ore(c,x,yb):
    c.part(lambda:(c.R(x+4,yb-11,7,11,'#8c94a8'),c.R(x+1,yb-7,14,7,'#8c94a8'),c.R(x,yb-4,16,4,'#8c94a8'),c.R(x+5,yb-11,4,2,'#b4bccc'),c.R(x+1,yb-7,3,2,'#b4bccc'),c.R(x+10,yb-6,5,6,'#6a7288')))
    for a,b in((6,-8),(3,-4),(11,-5),(8,-3)): c.R(x+a,yb+b,2,2,'#ffc84a'); c.P(x+a,yb+b,'#fff0a8')
def cart(c,x,yb):
    c.part(lambda:([c.R(x+2+i*4,yb-14-(i%2),4,4,k) for i,k in enumerate(['#ffc84a','#f0a83a','#ffd86a','#f0a83a'])],))
    c.part(lambda:(c.R(x,yb-11,20,6,'#7a86a0'),c.R(x+1,yb-5,18,2,'#5a6480'),c.R(x,yb-11,20,1,'#c0cbdc'),c.R(x+4,yb-10,1,6,'#5a6480'),c.R(x+15,yb-10,1,6,'#5a6480')))
    for X in(x+2,x+13): c.part(lambda:(c.R(X,yb-5,5,4,'#3e4660'),c.R(X+1,yb-4,2,2,'#c0cbdc')))
def pick(c,x,yb):
    c.part(lambda:(c.R(x+6,yb-13,2,13,'#c98a50'),c.R(x+6,yb-13,1,13,'#e8b078'))); c.part(lambda:(c.R(x+3,yb-15,8,3,'#c0cbdc'),c.R(x+1,yb-14,2,3,'#c0cbdc'),c.R(x+11,yb-14,2,3,'#8b9bb4'),c.R(x,yb-12,1,2,'#c0cbdc'),c.R(x+13,yb-12,1,2,'#8b9bb4'),c.R(x+3,yb-15,8,1,'#ffffff')))
def snowman(c,x,yb):
    c.part(lambda:(c.R(x+1,yb-8,11,7,'#ffffff'),c.R(x,yb-6,13,4,'#ffffff'),c.R(x+2,yb-1,9,1,'#c8def2'),c.R(x+10,yb-7,2,5,'#c8def2')))
    c.part(lambda:(c.R(x+3,yb-16,7,7,'#ffffff'),c.R(x+2,yb-15,9,5,'#ffffff'),c.R(x+9,yb-14,2,4,'#c8def2'))); c.R(x+2,yb-10,9,2,'#e05a4a'); c.R(x+8,yb-8,2,3,'#c23b3f')
    c.P(x+4,yb-14,INK); c.P(x+8,yb-14,INK); c.R(x+6,yb-13,2,1,'#f0903a'); c.part(lambda:(c.R(x+4,yb-20,5,3,'#5a6988'),c.R(x+2,yb-17,9,1,'#5a6988')))
def sled(c,x,yb):
    c.part(lambda:(c.R(x,yb-8,17,3,'#e05a4a'),c.R(x,yb-8,17,1,'#ff8a78'),c.R(x+3,yb-5,2,3,'#a8683c'),c.R(x+12,yb-5,2,3,'#a8683c'),c.R(x-1,yb-2,18,1,'#c0cbdc'),c.R(x+17,yb-4,1,2,'#c0cbdc')))
def spikes(c,x,yb,n):
    for i in range(n):
        X=x+i*6; c.part(lambda:(c.R(X+1,yb-17,2,2,'#e8b078'),c.R(X,yb-15,4,15,'#a8683c'),c.R(X,yb-15,1,15,'#d08a58'),c.R(X+3,yb-15,1,15,'#74402a')))
    c.part(lambda:(c.R(x-1,yb-9,n*6,2,'#8a5432'),)) ; [c.P(x+1+i*6,yb-9,'#c0cbdc') for i in range(n)]
def torch(c,x,yb):
    c.part(lambda:(c.R(x+1,yb-9,3,1,'#8b9bb4'),c.R(x+2,yb-8,1,8,'#8a5432'),c.R(x,yb-13,5,4,'#f2843a'),c.R(x+1,yb-15,3,3,'#f2a93c'),c.R(x+1,yb-12,2,3,'#ffe68a')))
def lantern(c,x,y): c.part(lambda:(c.R(x,y,5,1,'#8b9bb4'),c.R(x,y+1,5,4,'#ffd45a'),c.R(x+1,y+2,2,2,'#fff6c8'),c.R(x,y+5,5,1,'#8b9bb4')))
# ---- 房子
W3=('#d8965e','#b0693e','#8a4a2e')
def finish(c):   # 外框補到 2 格
    s=c.im.copy(); a=s.load(); ink=rgb(INK); W,H=c.w,c.h
    for y in range(H):
        for x in range(W):
            if a[x,y][3]==0 and any(0<=x+dx<W and 0<=y+dy<H and a[x+dx,y+dy][3] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): c.im.putpixel((x,y),ink)
    return c.im
def forest():
    c=C(158,65); b=62; pine(c,2,b+1)
    c.part(lambda:(c.R(20,b-16,2,17,'#8a5432'),c.R(36,b-16,2,17,'#8a5432'),c.R(19,b-17,20,2,'#b0693e'))); c.part(lambda:(c.R(26,b-12,6,9,'#e8b888'),c.R(25,b-12,8,2,'#e8b888'),c.R(25,b-5,2,2,'#e8b888'),c.R(31,b-5,2,2,'#e8b888'),c.R(27,b-10,4,4,'#c98a5a')))
    stones(c,43,59,70,4); c.part(lambda:logs(c,46,34,64,5,W3)); gfill(c,77,8,36,.72,35,('#c07a4c','#a05c38','#74402a'))
    c.part(lambda:c.R(46,33,63,2,'#8a4a2e'))
    ends(c,42,35,5,W3); ends(c,109,35,5,W3)
    gable(c,77,3,43,7,('#8cc46a','#4f8a4a','#386838'),.72)
    for i in(-30,-18,14,25,36): c.R(77+i,3+int(abs(i)*.72)-1,3,2,'#b4dc84')
    win(c,53,40,11,10); win(c,91,40,11,10); door(c,71,43,13,20)
    c.part(lambda:(c.R(75,30,5,5,'#c98a5a'),c.R(76,34,3,2,'#e8b888'),[ (c.R(77+s*4-(s<0),28,2,2,'#fff0d0'),c.R(77+s*6-(s<0),25,2,4,'#fff0d0'),c.R(77+s*8-(s<0),23,2,3,'#fff0d0'),c.R(77+s*9-(s<0),27,2,1,'#fff0d0')) for s in(-1,1)])); c.P(76,31,INK);c.P(78,31,INK)
    stumpaxe(c,120,b+1); woodpile(c,138,b+1); return finish(c)
def oasis():
    c=C(158,65); b=63; palm(c,0,b); pot(c,24,b,0)
    A=('#fff2d6','#f0d4a4','#cfa873')
    def wall():
        c.R(42,24,72,39,A[1]); c.R(42,24,72,2,A[0]); c.R(42,24,3,39,A[0]); c.R(109,26,5,37,A[2])
        for x,y in((50,31),(98,52),(62,56),(52,48),(100,30),(88,28)): c.R(x,y,5,1,A[2]); c.R(x+2,y+1,4,1,A[2])
    c.part(lambda:(c.R(60,7,34,14,A[1]),c.R(60,7,34,2,A[0]),c.R(60,7,2,14,A[0]),c.R(90,9,4,12,A[2])))
    for x in range(58,95,9): c.part(lambda:(c.R(x,4,5,4,A[1]),c.R(x,4,5,1,A[0])))
    win(c,72,11,10,8,'#3f8a94','#7cc4c4')
    c.part(wall)
    for x in range(40,115,10): c.part(lambda:(c.R(x,20,6,5,A[1]),c.R(x,20,6,1,A[0])))
    for x in(47,57,97,107): c.part(lambda:(c.R(x,27,3,3,'#a8683c'),c.P(x+1,28,'#f0c890')))
    win(c,50,38,11,10,'#3f8a94','#7cc4c4'); win(c,93,38,11,10,'#3f8a94','#7cc4c4'); door(c,71,43,13,20,'#3f8a94','#7cc4c4','#2c6470','#cfa873')
    def awn():
        for i in range(8):
            k=['#e05a4a','#fff6e4'][i%2]; c.R(63+i*4-1,32,4,7,k); c.R(63+i*4-1,39,3,1,k)
        c.R(62,38,32,1,'#c23b3f')
        for i in range(1,8,2): c.R(62+i*4,38,4,1,'#d9c8b0')
    c.part(awn)
    pot(c,119,b,1); 
    c.part(lambda:(c.R(133,b-5,22,5,'#b4a48c'),c.R(133,b-5,22,1,'#e0d4bc'),c.R(140,b-5,1,5,'#8c7c68'),c.R(147,b-5,1,5,'#8c7c68'))); c.part(lambda:(c.R(135,b-8,18,3,'#5cc4dc'),c.R(137,b-8,6,1,'#c8f0f8'))); 
    c.part(lambda:(c.R(135,b-20,2,14,'#a8683c'),c.R(151,b-20,2,14,'#a8683c'))); c.part(lambda:(c.R(132,b-23,24,3,'#e05a4a'),c.R(135,b-26,18,3,'#e05a4a'),c.R(135,b-26,18,1,'#ff8a78'),c.R(132,b-21,24,1,'#c23b3f'))); c.part(lambda:(c.R(142,b-15,5,4,'#a8683c'),c.R(142,b-15,5,1,'#f0c890'))); c.R(144,b-19,1,4,INK)
    return finish(c)
def mine():
    c=C(158,65); b=63; ore(c,3,b); pick(c,22,b)
    chimney(c,94,3,14)
    S=('#a4acbe','#828a9e','#626a80')
    def wall():
        c.R(44,30,66,33,S[1])
        for k in range(7):
            y=30+k*5; c.R(44,y+4,66,1,S[2]); c.R(44,y,66,1,S[0])
            for x in range(44+(k%2)*5+4,110,10): c.R(x,y,1,5,S[2])
    c.part(wall)
    for x in(43,61,88,106): c.part(lambda:(c.R(x,30,5,33,'#8a5432'),c.R(x,30,1,33,'#b87a4a')))
    c.part(lambda:(c.R(42,29,70,4,'#8a5432'),c.R(42,29,70,1,'#b87a4a')))
    c.part(lambda:tiles(c,[(50,54),(47,60),(44,66),(41,72),(38,78)],7,4,('#8a7a9c','#6c5c80','#4e4062')))
    c.part(lambda:(c.R(52,5,50,2,'#8a5432'),c.R(52,5,50,1,'#b87a4a')))
    win(c,50,40,9,10); win(c,95,40,9,10); door(c,71,43,13,20,iron=1)
    def sign(): c.R(64,17,27,13,'#c98a50'); c.R(64,17,27,1,'#f0c890'); c.R(64,29,27,1,'#8a5432')
    c.part(sign)
    for i in range(8): c.R(72+i,19+i,2,2,'#7a4a2e'); c.R(81-i,19+i,2,2,'#7a4a2e')
    c.R(70,19,4,2,'#e8f0f8');c.R(69,21,2,3,'#c0cbdc'); c.R(81,19,4,2,'#e8f0f8');c.R(84,21,2,3,'#c0cbdc')
    lantern(c,65,37); lantern(c,85,37)
    c.part(lambda:(c.R(119,b-1,36,1,'#c0cbdc'),[c.R(x,b,4,1,'#8a5432') for x in range(121,154,8)])); cart(c,126,b-1); return finish(c)
def snow():
    c=C(158,74); b=72; pine(c,2,b,1); sled(c,22,b)
    chimney(c,96,9,22,1)
    for x,y,r in((99,4,4),(103,0,4)): c.part(lambda:(c.R(x,y+1,r+1,r-2,'#eef4fa'),c.R(x+1,y,r-1,r,'#eef4fa')))
    stones(c,45,68,65,4)
    c.part(lambda:logs(c,48,47,59,5,('#c08a64','#96603f','#6e402c'),5))
    gfill(c,77,12,33,1.02,48,('#c08a64','#96603f','#6e402c'))
    ends(c,44,49,4,('#c08a64','#96603f','#6e402c')); ends(c,106,49,4,('#c08a64','#96603f','#6e402c'))
    gable(c,77,8,40,7,('#a87850','#8a5432','#6a3c28'),1.02)
    def sn():
        for i in range(-41,42):
            y=8+int(abs(i)*1.02); n=[5,6,6,5,4,4,6,7,5,4][(abs(i)//3+(2 if i>0 else 0))%10]
            for t in range(n): c.P(77+i,y-3+t,'#ffffff' if t<n-1 else '#bcd6ee')
    c.part(sn)
    for x,l in((41,5),(45,3),(108,3),(112,5)): c.part(lambda:(c.R(x,50,2,l,'#d8f0ff'),c.P(x,50+l,'#a4cbe8')))
    win(c,71,30,13,10); win(c,53,52,10,9); win(c,92,52,10,9); door(c,71,52,13,20,'#b04a3c','#d8705c','#84342c')
    c.part(lambda:(c.R(68,47,19,2,'#ffffff'),c.R(68,49,19,1,'#bcd6ee')))
    woodpile(c,118,b,1); snowman(c,140,b)
    c.R(46,71,20,1,'#ffffff'); c.R(89,71,20,1,'#ffffff'); return finish(c)
def front():
    c=C(158,77); b=75; S=('#a89cb4','#83768f','#5f5470')
    spikes(c,3,b,6); spikes(c,121,b,6)
    def bricks(x,y,w,h):
        c.R(x,y,w,h,S[1])
        for k in range((h+4)//5):
            Y=y+k*5; c.R(x,min(Y+4,y+h-1),w,1,S[2])
            for i in range(x+(k%2)*5+3,x+w-1,10): c.R(i,Y,1,min(5,y+h-Y),S[2])
            for i in range(x+(k*7)%13,x+w-4,19): c.R(i,Y,4,1,S[0])
        c.R(x,y,1,h,S[0])
    def cren(x,y,n,g=8):
        for i in range(n): c.part(lambda:(c.R(x+i*g,y,5,5,S[1]),c.R(x+i*g,y,5,1,S[0]),c.R(x+i*g+4,y+1,1,4,S[2])))
    c.part(lambda:(c.R(77,2,1,18,'#c98a50'),)); c.part(lambda:(c.R(79,2,14,8,'#e05a4a'),c.R(79,2,14,1,'#ff8a78'),c.R(91,5,2,2,None),c.R(84,4,2,4,'#ffd45a'),c.R(83,5,4,2,'#ffd45a')))
    c.part(lambda:bricks(63,20,30,20)); cren(62,16,4)
    c.part(lambda:bricks(56,36,44,39)); cren(57,32,6,8)
    for x in(41,97):
        c.part(lambda:bricks(x,32,18,43)); cren(x-1,27,3,8); c.part(lambda:c.R(x-1,31,20,2,S[0]))
        win(c,x+5,40,8,10,'#5f5470','#a89cb4')
        c.part(lambda:(c.R(x+4,55,10,12,'#c23b3f'),c.R(x+4,67,3,2,'#c23b3f'),c.R(x+11,67,3,2,'#c23b3f'),c.R(x+4,55,10,1,'#ffd45a'),c.R(x+4,56,1,11,'#e8695a'))); c.R(x+8,58,2,6,'#ffd45a'); c.R(x+6,60,6,2,'#ffd45a')
    win(c,73,24,10,9,'#5f5470','#a89cb4')
    c.part(lambda:(c.R(66,49,24,26,S[2]),c.R(68,47,20,2,S[2]),c.R(68,47,20,1,S[0])))
    c.part(lambda:(c.R(69,53,18,22,'#8a5432'),c.R(71,51,14,2,'#8a5432'))); [c.R(x,51,1,24,'#643a24') for x in(73,82)]; c.R(77,51,2,24,INK); c.R(69,57,18,2,'#8b9bb4'); c.R(69,68,18,2,'#8b9bb4'); c.R(75,62,1,3,'#ffd45a'); c.R(80,62,1,3,'#ffd45a')
    torch(c,60,62); torch(c,91,62)
    c.part(lambda:(c.R(73,37,10,7,'#d94c48'),c.R(74,44,8,1,'#d94c48'),c.R(76,45,4,1,'#d94c48'),c.R(73,37,10,1,'#f4766a'))); c.R(77,38,2,7,'#ffd45a'); c.R(74,40,8,2,'#ffd45a'); return finish(c)
def lighthouse(c, x, yb):
    c.part(lambda: ([c.R(x + 2 + (k > 3) * 0, yb - 38 + k * 6, 10, 6, '#fff6e4' if k % 2 else '#e05a4a') for k in range(6)], c.R(x + 1, yb - 14, 12, 14, '#fff6e4'), c.R(x + 1, yb - 14, 12, 6, '#e05a4a'), c.R(x + 2, yb - 38, 2, 24, '#ffffff'), c.R(x + 10, yb - 38, 2, 24, '#c8b4a4')))
    c.part(lambda: (c.R(x + 1, yb - 40, 12, 2, '#8b9bb4'), c.R(x + 1, yb - 40, 12, 1, '#c0cbdc'))); c.part(lambda: (c.R(x + 3, yb - 47, 8, 6, '#ffd45a'), c.R(x + 4, yb - 46, 3, 3, '#fff6c8')))
    c.part(lambda: (c.R(x + 2, yb - 51, 10, 3, '#d94c48'), c.R(x + 4, yb - 53, 6, 2, '#d94c48'), c.R(x + 4, yb - 53, 6, 1, '#f4766a'))); c.part(lambda: c.R(x + 5, yb - 8, 4, 8, '#8a5432'))
def boat(c, x, yb):
    c.part(lambda: (c.R(x, yb - 9, 23, 3, '#d8965e'), c.R(x + 1, yb - 6, 21, 3, '#b0693e'), c.R(x + 3, yb - 3, 17, 2, '#8a4a2e'), c.R(x, yb - 9, 23, 1, '#f0c890'), c.R(x + 1, yb - 6, 21, 1, '#fff6e4')))
def coast():
    c = C(142, 79); b = 69
    for y, k in ((74, '#5aa0dc'), (77, '#4a8ac8')): c.R(0, y, 142, 3, k)
    for x in range(3, 140, 11): c.R(x, 75 + (x % 2) * 2, 4, 1, '#c8e8f8')
    for x in (4, 38, 78, 112): c.part(lambda: (c.R(x, 71, 4, 8, '#8a5432'), c.R(x, 71, 1, 8, '#b87a4a')))
    c.part(lambda: (c.R(0, 70, 122, 3, '#b0793e'), c.R(0, 70, 122, 1, '#e0a868'), [c.R(x, 70, 1, 3, '#8a5432') for x in range(9, 122, 10)])); lighthouse(c, 8, b)
    W = ('#ffffff', '#e4ecf0', '#b4c4d0')
    c.part(lambda: logs(c, 39, 38, 66, 6, W)); gfill(c, 71, 18, 33, .62, 39, ('#ffffff', '#cfe0ea', '#b4c4d0'))
    for x in (38, 101): c.part(lambda: (c.R(x, 38, 4, 31, '#4a84b8'), c.R(x, 38, 1, 31, '#7cb4dc')))
    gable(c, 71, 12, 40, 7, ('#7cb4e4', '#4680bc', '#2e5c90'), .62)
    c.part(lambda: (c.R(66, 27, 11, 9, '#fff6e4'),)); c.R(68, 30, 6, 3, '#e07a4a'); c.R(74, 29, 2, 5, '#e07a4a'); c.P(69, 31, INK); c.R(68, 30, 4, 1, '#f8b088')
    win(c, 46, 47, 11, 10, '#4a84b8', '#7cb4dc'); win(c, 86, 47, 11, 10, '#4a84b8', '#7cb4dc'); door(c, 65, 49, 13, 20, '#4a84b8', '#7cb4dc', '#2e5c90', '#b0793e')
    c.part(lambda: (c.R(64, 8, 9, 4, '#ffffff'), c.R(62, 5, 4, 5, '#ffffff'), c.R(71, 7, 5, 2, '#b4c4d0'), c.R(66, 9, 6, 2, '#cfe0ea'))); c.R(60, 7, 2, 1, '#f2a93c'); c.P(63, 6, INK)
    barrel(c, 107, b)
    boat(c, 118, 78); return finish(c)
def house():
    c=C(51,44); 
    stones(c,4,37,43,4); c.part(lambda:(c.R(5,20,41,17,'#fff0d8'),c.R(5,20,41,2,'#e8cfa8')))
    for x in(4,43): c.part(lambda:(c.R(x,20,4,17,'#b0603c'),c.R(x,20,1,17,'#d8885c')))
    chimney(c,8,2,8)
    c.part(lambda:tiles(c,[(11,29),(8,35),(5,41),(2,47)],6,4,('#f4766a','#d94c48','#a8323a')))
    def dg():
        for i in range(-7,8):
            y=9+abs(i); c.R(19+i,y,1,3,'#d94c48'); c.P(19+i,y,'#f4766a')
            if abs(i)<6: c.R(19+i,y+3,1,20-y-3,'#fff0d8')
    c.part(dg); c.part(lambda:(c.R(17,15,4,3,'#ffd45a'),c.P(17,15,'#fff0a8')))
    door(c,14,25,10,16); win(c,31,25,9,7,box=1); return finish(c)
def coach():
    c=C(85,64)
    c.part(lambda:(c.R(4,58,77,4,'#a89cb4'),c.R(4,58,77,1,'#cfc4d8'),[c.R(x,58,1,4,'#83768f') for x in range(13,80,9)]))
    c.part(lambda:(c.R(12,30,61,28,'#74402a'),[c.R(x,30,1,28,'#5a3022') for x in range(17,72,6)]))
    for x in(8,71): c.part(lambda:(c.R(x,28,6,30,'#c9804a'),c.R(x,28,2,30,'#f0b078'),c.R(x+5,28,1,30,'#9a5a38'))); c.part(lambda:c.R(x-1,54,8,4,'#a89cb4'))
    c.part(lambda:(tiles(c,[(15,55),(12,61),(9,67),(6,73),(3,79)],9,4,('#7c9cf0','#4f70cc','#34509c')),))
    c.part(lambda:(c.R(17,7,51,2,'#ffd45a'),c.R(17,8,51,1,'#e8a03a')))
    for x in(14,67): c.part(lambda:(c.R(x,4,4,5,'#ffd45a'),c.R(x+1,3,2,1,'#fff0a8')))
    def g():
        for i in range(-20,21):
            y=4+int(abs(i)*.75); c.R(42+i,y,1,4,'#4f70cc'); c.P(42+i,y,'#7c9cf0')
            if abs(i)<18: c.R(42+i,y+4,1,max(0,29-y-4),'#c9804a')
    c.part(g)
    c.part(lambda:(c.R(28,15,29,13,'#fff0d0'),c.R(28,27,29,1,'#dcc090')))
    c.A(31,16,['..kk.............kkkkkk..','.kkkk............kyykyk..','kkkkkk...........kyykyk..','k.kkkk...kkk.....kkkkkkk.','..kkkkkkkkkkkkkkkkkkkkkk.','...kkkkkkkk.k....kkkkkkk.','...kkkkkkkk......kk..kk.','...kk....kk.......kwwkkwwk','..kk......kk......kwwkkwwk','..k........k.......kk..kk.'],{'k':'#5a3022','y':'#ffc84a','w':'#c9804a'})
    lantern(c,18,33); lantern(c,62,33)
    c.part(lambda:(c.R(29,34,27,11,'#e8c890'),c.R(29,34,27,1,'#fff0d0'))); 
    for x,k in((31,'#e05a4a'),(39,'#4f70cc'),(47,'#4f9a50')): c.R(x,36,6,7,'#fffaf0'); c.R(x+1,38,4,1,'#b09878'); c.R(x+1,40,3,1,'#b09878'); c.R(x+2,35,2,2,k)
    c.part(lambda:(c.R(27,48,31,2,'#d8965e'),c.R(27,51,31,3,'#d8965e'),c.R(27,53,31,1,'#a8683c'),c.R(29,54,3,4,'#a8683c'),c.R(53,54,3,4,'#a8683c')))
    c.part(lambda:(c.R(16,47,9,11,'#c23b3f'),c.R(16,47,9,1,'#f4766a'),c.R(16,51,9,1,'#ffd45a'),c.R(20,50,2,3,'#ffd45a')))
    c.part(lambda:(c.R(61,53,7,5,'#d07a4a'),c.R(61,53,7,1,'#f0a878'))); c.part(lambda:(c.R(61,48,7,5,'#4f9a50'),c.R(62,47,2,2,'#ff7a8a'),c.R(66,48,2,2,'#ffd45a'),c.R(63,50,2,2,'#ffffff')))
    return finish(c)
def dish():
    c=C(12,9); c.R(4,2,4,1,'#ffc88a'); c.R(3,3,6,2,'#eaa56c'); c.R(4,3,1,1,'#ffe6c0'); c.R(8,4,1,1,'#c07a4c'); c.R(2,5,8,1,'#ffffff'); c.R(3,6,6,1,'#cfd6e4')
    s=c.im.copy(); a=s.load(); 
    for y in range(9):
        for x in range(12):
            if a[x,y][3]==0 and any(0<=x+i<12 and 0<=y+j<9 and a[x+i,y+j][3] for i in range(-2,3) for j in range(-2,3) if abs(i)+abs(j)<=3): c.im.putpixel((x,y),rgb(INK))
    return c.im
def mapic():
    c=C(16,16); R=['............','bbb......bbb','bgbbcccgbbbb','bggbccggcbbb','bgbbcwgcrbrb','bbbbwwccbrbb','bbybwccgrbrb','bbbywccgbbbb','bgbbccyybygb','bggbcccgbbgg','bbbbcccgcbbb','bbb......bbb']
    R=['bbbb....bbbb','bbbbccccbbbb','bggbccccrbbr','gggbcwwcbrrb','bggbwwccbrrb','bbbbwcccrbbr','brbbcccgbbbb','bbrbccggbbrb','bbbrrccgbrbb','bggbcrrrrbbb','bbbbccccbbbb','bbbb....bbbb']
    P={'b':'#f8e4b0','c':'#dcb87a','g':'#5aa046','w':'#5ab4e0','r':'#d8402e'}
    c.part(lambda:c.A(2,2,R,P),2); return c.im
ALL={'dish':dish,'map':mapic,'house':house,'coachstop':coach,'outpost_forest':forest,'outpost_oasis':oasis,'outpost_mine':mine,'outpost_snow':snow,'outpost_front':front, 'outpost_coast':coast}
USE = ['outpost_forest', 'outpost_oasis', 'outpost_mine', 'outpost_coast', 'outpost_snow', 'outpost_front']
if __name__ == '__main__':
    p = 'js/front.js'; t = open(p, encoding='utf-8').read(); a = t.index('const BFRONT = ') + 15; D, n = json.JSONDecoder().raw_decode(t[a:])
    for k in USE:
        im = ALL[k](); assert [im.width, im.height] == D[k][:2], k
        b = io.BytesIO(); im.save(b, 'PNG', optimize=True); D[k][2] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
    open(p, 'w', encoding='utf-8').write(t[:a] + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + t[a + n:]); print('換好', len(USE), '張')
