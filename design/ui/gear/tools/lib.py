from PIL import Image
K='#3f2631'
AB={'cri':['#ff8a7a','#e84537','#a8281f'],'reg':['#8ee08a','#3fae4a','#25723a'],'mp':['#8fc8ff','#2f7fe0','#1d4f9c'],'hit':['#e0a8f0','#a85cd0','#6e3a96'],
    'eva':['#a8f4ff','#43c8e0','#1e8aa0'],'aspd':['#ffec96','#fac846','#c8961e'],'cmb':['#ffc07a','#f08a2a','#b05a14'],'df':['#7a8296','#4a5068','#2a2e40'],'hpp':['#ffc4dc','#f07aa8','#b04a78']}
LEA=['#d2884a','#a0522d','#763b36']
def load(p):
    im=Image.open(p).convert('RGBA'); g=[]
    for y in range(16):
        r=[]
        for x in range(16):
            px=im.getpixel((x,y)); c=None if px[3]==0 else '#%02x%02x%02x'%px[:3]
            if c=='#297aae': c=None
            r.append(c)
        g.append(r)
    return g
def thick(g):
    out=[r[:] for r in g]
    for y in range(16):
        for x in range(16):
            if g[y][x] is None and any(0<=y+dy<16 and 0<=x+dx<16 and g[y+dy][x+dx] is not None for dy,dx in ((0,1),(1,0),(0,-1),(-1,0))): out[y][x]=K
    return out
def fromT(rows,pal): return [[None if ch=='.' else pal.get(ch,ch) for ch in r] for r in rows]
def toimg(g):
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,))
    return im
_src=load('/tmp/ken/t/08_06.png'); _inner=[row[5:11] for row in _src[5:11]]
def shield(m=None):
    g=[[None]*16 for _ in range(16)]
    for y in range(6):
        for x in range(6):
            c=_inner[y][x]
            if c==K: continue
            if m and c=='#8b9bb4': c=m
            for dy in (0,1):
                for dx in (0,1): g[2+y*2+dy][2+x*2+dx]=c
    return thick(thick(g))
BK=["................","..kkkkkkkkkkkk..","..kdaaaaaaaaak..","..kdaaaaaaaabk..","..kdaaawwaaabk..","..kdaawggwaabk..","..kdawggggwabk..","..kdawggggwabk..","..kdaawggwaabk..","..kdaaawwaaabk..","..kdaaaaaaaabk..","..kdaaaaaaaabk..","..kdkkkkkkkkkk..","..kdwwwwwwwwwk..","..kkkkkkkkkkkk..","................"]
def book(c): return thick(fromT(BK,{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff','g':'#fac846'}))
GL=["................",".....kk.kk.kk...","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","..kkkaaaaaaaabk.",".kabkaaaaaaaabk.",".kaaaaaaaaaaabk.","..kaaaaaaaaaabk.","...kaaaaaaaabk..","....kddddddddk..","....kddddddddk..","....kddddddddk..",".....kkkkkkkk...","................"]
def glove(c): return thick(fromT(GL,{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff'}))
for t in (BK,GL):
    for r in t: assert len(r)==16,r
def arrow(c=None):
    a=load('/tmp/ken/tt/09_11.png')
    return [[(c[1] if (c and px=='#c0cbdc' and y>=8) else px) for x,px in enumerate(r)] for y,r in enumerate(a)]
def sheet(rows, path):
    from PIL import ImageDraw
    cell=56; n=max(len(r) for r in rows); o=Image.new('RGB',(n*70+20,len(rows)*80+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
    for r,row in enumerate(rows):
        for i,g in enumerate(row):
            x0=20+i*70; y0=10+r*80; dr.rectangle([x0,y0,x0+cell,y0+cell],outline='#3f2631',width=3,fill='#fff8e8'); t=toimg(g).resize((48,48),Image.NEAREST); o.paste(t,(x0+4,y0+4),t)
    o.save(path)
