# 介面也照 Kenney 畫風：粗外框、Q 版、肥肥短短、只用遊戲調色盤
exec(open('/home/claude/k3new/base.py').read())
import math
LW,LH,Z=393,852,2; OW,OH=LW*Z,LH*Z
def L(v): return int(v*Z)
U=3                       # 介面一格＝畫面 3 點（約 1.5 個手機點）
GW,GH=OW//U,OH//U
P=lambda c: hx(c)
OUTC=P('#3f2631'); WHITE=P('#ffffff'); CREAM=P('#fff6e8'); CREAM2=P('#ffecd6'); PAPER2=P('#e2d2aa')
GOLD=P('#fac846'); GOLDD=P('#d29628'); GOLDL=P('#ffec96')
RED=P('#de4646'); REDD=P('#a02830'); REDL=P('#f49696')
BLUE=P('#5ca0e8'); BLUED=P('#3468c4'); BLUEL=P('#badaf6')
GRN=P('#78be60'); GRND=P('#3c8c46'); GRNL=P('#78c878')
WOOD=P('#b07848'); WOODD=P('#784e2c'); WOODL=P('#dea070')
INKC=(63,38,49); SUBC=(120,78,44)
HUN='/home/claude/k4/jf-openhuninn-2.0.ttf'; CUB='/home/claude/k4/cubic11.ttf'
_f={}
def FH(n):
    if n not in _f: _f[n]=ImageFont.truetype(HUN,n)
    return _f[n]
def lay(): return Image.new('RGBA',(GW,GH),(0,0,0,0))
def pshape(d,x,y,w,h,fill,r=2):
    # 畫素圓角（階梯）
    d.rectangle([x+r,y,x+w-1-r,y+h-1],fill=fill); d.rectangle([x,y+r,x+w-1,y+h-1-r],fill=fill)
    if r>=2: d.rectangle([x+1,y+1,x+w-2,y+h-2],fill=fill)
def pbox(g,x,y,w,h,fill,t=2,r=3,shadow=2,bevel=True,out=OUTC,dark=None,light=None):
    d=ImageDraw.Draw(g)
    if shadow: pshape(d,x,y+shadow,w,h,(63,38,49,140),r)
    pshape(d,x,y,w,h,out,r)
    pshape(d,x+t,y+t,w-2*t,h-2*t,fill,max(0,r-1))
    if bevel:
        lt=light or tuple(min(255,int(c+(255-c)*0.45)) for c in fill[:3])+(255,)
        dk=dark or tuple(int(c*0.8) for c in fill[:3])+(255,)
        d.rectangle([x+t+1,y+t,x+w-t-2,y+t],fill=lt)
        d.rectangle([x+t+1,y+h-t-2,x+w-t-2,y+h-t-1],fill=dk)
def up(g): return g.resize((GW*U,GH*U),Image.NEAREST)
def G(v): return int(L(v)/U)        # 手機點 → 介面格
def txt(im,x,y,t,n,fill=INKC,stroke=0,sc=OUTC,anchor='la'):
    D=ImageDraw.Draw(im); D.text((x,y),t,font=FH(L(n)),fill=fill,stroke_width=stroke,stroke_fill=sc,anchor=anchor)
def ctxt(im,cx,y,t,n,fill=INKC,stroke=0): txt(im,cx,y,t,n,fill,stroke,anchor='ma')
# 畫素小圖示（12×12），. 空、# 外框、其他照顏色表
ICONS={
'he':["...####....","..#yyyy#...","..#ysys#...","..#yyyy#...","...####....","..#rrrr#...",".#rrrrrr#..",".#rrrrrr#..",".########.."],
'case':[".########.",".#wwwwww#.",".#w####w#.",".#wwwwww#.",".#w###ww#.",".#wwwwww#.",".#w####w#.",".#wwwwww#.",".########."],
'office':["....##....","...#rr#...","..#rrrr#..",".#rrrrrr#.","##########",".#wwwwww#.",".#ww##ww#.",".#ww#bw#.",".########."],
'store':["##########","#bbbbbbbb#","##########","#bbb##bbb#","#bbb##bbb#","#bbbbbbbb#","#bbbbbbbb#","##########"],
'gear':["...#..#...","..######..",".##gggg##.","##gg##gg##",".#g#..#g#.",".#g#..#g#.","##gg##gg##",".##gggg##.","..######..","...#..#..."],
'bell':["....##....","...#yy#...","..#yyyy#..","..#yyyy#..",".#yyyyyy#.",".#yyyyyy#.","##########","....##....","....##...."],
'coin':[".####.","#yyyy#","#y##y#","#y##y#","#yyyy#",".####."],
}
IC={'#':OUTC,'y':GOLD,'s':OUTC,'r':RED,'w':CREAM,'b':WOOD,'g':P('#bebec8')}
def icon(g,name,x,y,col=None,k=2):
    d=ImageDraw.Draw(g)
    for j,row in enumerate(ICONS[name]):
        for i,ch in enumerate(row):
            if ch=='.': continue
            c=IC[ch] if not (col and ch not in '#s') else col
            d.rectangle([x+i*k,y+j*k,x+i*k+k-1,y+j*k+k-1],fill=c)
