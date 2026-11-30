import json, sys
from PIL import Image
sys.path.insert(0,'/tmp/ic')
K='#3f2631'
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
def rec(g, m, rows=None):
    return [[(m.get(c,c) if (rows is None or y in rows) else c) if c else None for c in r] for y,r in enumerate(g)]
L,M,D,Wh='#c0cbdc','#8b9bb4','#52607c','#ffffff'
Wb,Bb,rb,bb='#bd6c4a','#eaa56c','#763b36','#f7c282'
TIER_METAL=[{L:Bb,M:Wb,D:rb},{},{L:'#b8e4f8',M:'#6fb0dc',D:'#3d6f9c'},{L:'#ffd75a',M:'#e0a030',D:'#a06a14'}]
TIER_WOOD=[{},{Bb:L,Wb:M,rb:D,bb:'#e4edf9'},{Bb:'#b8e4f8',Wb:'#6fb0dc',rb:'#3d6f9c',bb:'#ffffff'},{Bb:'#ffd75a',Wb:'#e0a030',rb:'#a06a14',bb:'#fff3c4'}]
D_='/tmp/ken/t/'; T_='/tmp/ken/tt/'
def thick(g):
    # Kenney 的外框是 2 格：把形狀往外再描一圈
    out=[r[:] for r in g]
    for y in range(16):
        for x in range(16):
            if g[y][x] is None and any(0<=y+dy<16 and 0<=x+dx<16 and g[y+dy][x+dx] is not None for dy,dx in ((0,1),(1,0),(0,-1),(-1,0))):
                out[y][x]=K
    return out
def fromT(rows, pal):
    return [[None if ch=='.' else pal.get(ch, ch) for ch in r] for r in rows]
mine=json.load(open('/tmp/ic/icons.json'))
OUT={}
# 武器
OUT['onehand']=[rec(load(D_+'08_10.png'),TIER_METAL[t]) for t in range(4)]
big=load(D_+'08_11.png')
OUT['twohand']=[rec(big,{Wb:Wb,Bb:Bb} if t==0 else {Bb:[L,'#b8e4f8','#ffd75a'][t-1],Wb:[M,'#6fb0dc','#e0a030'][t-1]},rows=range(0,10)) for t in range(4)]
lan=load(D_+'10_11.png'); OUT['lance']=[rec(lan,TIER_METAL[t],rows=range(0,7)) for t in range(4)]
OUT['dagger']=[rec(load(D_+'08_07.png'),TIER_METAL[t],rows=range(0,11)) for t in range(4)]
bow=load(T_+'09_10.png'); OUT['bow']=[rec(bow,TIER_WOOD[t]) for t in range(4)]
st=load(D_+'10_10.png'); OUT['staff']=[rec(st,TIER_WOOD[t]) for t in range(4)]
rd=load(D_+'10_09.png'); OUT['rod']=[rec(rd,TIER_WOOD[t]) for t in range(4)]
P={'k':K}
xb=["................","................","................","..kkkkkkkkkkkk..",".kMLLLLLLLLLLMk.","..kkkkkWWkkkkk..","......kWWk......",".....kWbbWk.....",".....kWbbWk.....","......kWWk......","......kWWk......","......kWWk......","......kBBk......",".......kk.......","................","................"]
dt=["................","................",".......kk.......","......kLLk......","......kLMk......","..kkkkkLMkkkkk..","..kLLLLDDMMMMk..","..kkkkkMMkkkkk..","......kMDk......","......kMDk......",".......kk.......","................","................","................","................","................"]
for n,rows in (('xbow',xb),('darts',dt)):
    base=fromT(rows,{'k':K,'L':L,'M':M,'D':D,'W':Wb,'B':Bb,'b':bb})
    OUT[n]=[thick(rec(base,TIER_METAL[t] if n=='darts' else {**TIER_METAL[t], **({} if t==0 else {})})) for t in range(4)]
# 盾
OUT['shield']=[load(D_+'08_05.png')]+[rec(load(D_+'08_06.png'),TIER_METAL[t]) for t in (1,2,3)]
# 頭盔：從人物切
def crop(g, y0, y1, face=None):
    rows=[r[:] for r in g[y0:y1]]
    if face:
        rows=[[('#262b44' if c in face else c) for c in r] for r in rows]
    w=len(rows); pad=(16-w-1)//2
    bottom=[None]*16
    for x in range(16):
        if rows[-1][x] is not None: bottom[x]=K
    g2=[[None]*16 for _ in range(pad)]+rows+[bottom]
    while len(g2)<16: g2.append([None]*16)
    return g2[:16]
h1=load(D_+'08_01.png'); h0=load(D_+'08_00.png')
OUT['head']=[thick(mine['head'][0]),thick(mine['head'][1]),crop(h1,1,10,face={'#e19a65','#262b44','#f7c282'}),rec(crop(h0,1,10),{L:'#e4edf9',M:'#c0cbdc',D:'#8b9bb4'})]
for k in ('hand','foot','acc','quiver','book'):
    OUT[k]=[thick(g) for g in mine[k]]
json.dump(OUT, open('/tmp/ic/icons2.json','w'))
print({k:len(v) for k,v in OUT.items()})
