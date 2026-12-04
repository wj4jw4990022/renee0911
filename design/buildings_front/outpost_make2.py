# 野外據點 v2：加上去的東西都照 16×16 Kenney 風格（粗胖、1 格深色外框、2～3 個色階）
import numpy as np, colorsys
from PIL import Image
BASE='/home/claude/sketch/ai/thick/cabin.png'
O=(63,38,49,255)
PADL,PADT,PADR=34,18,38
def load():
    b=Image.open(BASE).convert('RGBA'); W,H=b.size
    c=Image.new('RGBA',(W+PADL+PADR,H+PADT+10),(0,0,0,0)); c.alpha_composite(b,(PADL,PADT)); return c
def P(c,x,y,col):
    if 0<=x<c.width and 0<=y<c.height: c.putpixel((x,y),tuple(col)+((255,) if len(col)==3 else ()))
def prop(art,leg):
    """只畫填色，外框自動加（Kenney 式 1 格深色外框）；回傳 16 格寬的小圖"""
    rows=[r for r in art if r is not None]
    h=len(rows); w=max(len(r) for r in rows)
    # 外框 2 格（量過 Kenney Tiny 的外框大多是 2 格）
    im=Image.new('RGBA',(w+4,h+4),(0,0,0,0))
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in ' .': continue
            P(im,i+2,j+2,O if ch=='o' else leg[ch])
    a=np.array(im); op=a[...,3]>0
    for _ in range(2):
        add=np.zeros_like(op)
        for dy,dx in [(0,1),(0,-1),(1,0),(-1,0)]:
            add|=np.roll(np.roll(op,dy,0),dx,1)
        add&=~op; a[add]=O; op=op|add
    return Image.fromarray(a)
def put(c,im,x,y,anchor='bottom'):
    c.alpha_composite(im,(x,y-im.height+1) if anchor=='bottom' else (x,y))
G=PADT+64   # 地面那一列
def recolor(c,box,fn):
    x0,y0,x1,y1=box
    for y in range(y0,y1):
        for x in range(x0,x1):
            p=c.getpixel((x,y))
            if p[3]==0 or p[:3]==O[:3]: continue
            c.putpixel((x,y),fn(p))
def hsv(dh=0,ds=1,dv=1):
    def f(p):
        h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in p[:3]])
        r,g,b=colorsys.hsv_to_rgb((h+dh)%1,min(1,s*ds),min(1,v*dv)); return (int(r*255),int(g*255),int(b*255),255)
    return f
def iswood(p):
    h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in p[:3]]); return h<=0.12 and s>0.3
def only(fn,cond): return lambda p: fn(p) if cond(p) else p
def gray(base,k):  return lambda p:(lambda v:(int(base[0]+v*k),int(base[1]+v*k),int(base[2]+v*k),255))(sum(p[:3])/3)
def top(c,x):
    for y in range(c.height):
        if c.getpixel((x,y))[3]>0: return y
def capline(c,cols,lo,hi,chance=1.0,seed=1):
    rng=np.random.default_rng(seed)
    for x in range(PADL,PADL+86):
        t=top(c,x)
        if t is None or t>PADT+34 or rng.random()>chance: continue
        k=int(rng.integers(lo,hi+1))
        for d in range(1,k+1): P(c,x,t+d,cols[min(d-1,len(cols)-1)])

# ---------- 16×16 小物件（只寫填色） ----------
WOOD={'c':(222,168,110),'d':(176,112,66),'b':(140,84,50)}
def woodpile():
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    log=prop(['.cc.','cddc','cddc','.cc.'],WOOD)
    for (x,y) in [(0,10),(5,10),(10,10),(2,5),(7,5),(5,0)]: im.alpha_composite(log,(x,y))
    return im
BARREL=prop(['...bbbbbb...','..bccddddb..','.iiiiiiiiii.','.bccdddddbb.','.bccdddddbb.','.bccdddddbb.','.iiiiiiiiii.','.bccdddddbb.','..bccdddbb..','...bbbbbb...'],{**WOOD,'i':(150,150,165)})
CRATE=prop(['dddddddddddd','dccccccccccd','dcboooooobcd','dcobcccccocd','dcocbcccbocd','dcoccbbccocd','dcoccbbccocd','dcocbcccbocd','dcobcccccocd','dcboooooobcd','dccccccccccd','dddddddddddd'],{'c':(214,158,96),'d':(160,100,58),'b':(190,130,75)})
ANTLER=prop(['c.c........c.c','c.c.c....c.c.c','ccc.c....c.ccc','.cccc....cccc.','...ccc..ccc...','.....cbbc.....','.....bbbb.....','......bb......'],{'c':(238,224,196),'b':(150,95,60)})
PELT=prop(['bb........bb','bbbbbbbbbbbb','.bbccccccbb.','..bccccccb..','..bcceeccb..','..bccccccb..','.bbccccccbb.','bbbbbbbbbbbb','bb........bb'],{'b':(120,74,46),'c':(176,120,76),'e':(214,170,120)})
RACK=prop(['pppppppppppppp','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p','p............p'],{'p':(150,92,54)})
STUMP=prop(['.....ss.......','....sssh......','....ssshh.....','.......hh.....','..cccccccccc..','.cddddddddddc.','.cdccccccccdc.','.bbbbbbbbbbbb.','.bbabbbbbabbb.','.bbabbbbbabbb.','bbbbbbbbbbbbbb'],{'s':(180,185,195),'h':(150,92,54),'c':(222,168,110),'d':(176,112,66),'b':(140,84,50),'a':(110,64,40)})
PALM=prop(['..gg......gg..','.ggggg..ggggg.','gggGgggggGgggg','gG..ggGGgg..Gg','g..gg.tt.gg..g','...g..tt..g...','......tT......','.....ttT......','.....tT.......','.....tt.......','......tt......','......tT......','.....ttT......','.....tT.......','......tt......','......tT......','.....tttt.....'],{'g':(110,180,80),'G':(70,135,60),'t':(190,135,80),'T':(140,95,55)})
POT=prop(['...aaaa...','..aaaaaa..','..dbbbbd..','.cbbbbbbd.','cbbbbbbbbd','cbbbbbbbbd','cbbbbbbbbd','.cbbbbbbd.','..dddddd..'],{'a':(150,80,50),'b':(205,122,76),'c':(235,160,110),'d':(160,90,55)})
WELL=prop(['aaaaaaaaaaaaaa','.aaaaaaaaaaaa.','..p...r....p..','..p...r....p..','..p..kkk...p..','..p..kkk...p..','ssssssssssssss','sSsSsSsSsSsSsS','SsSsSsSsSsSsSs','sSsSsSsSsSsSsS','ssssssssssssss'],{'a':(176,112,66),'p':(150,92,54),'r':(225,210,170),'k':(130,90,60),'s':(205,195,175),'S':(160,150,135)})
CART=prop(['..y.yy.yy.y...','.yYyyYyyYyyy..','mmmmmmmmmmmmmm','mMMMMMMMMMMMMm','mMMMMMMMMMMMMm','mmmmmmmmmmmmmm','.ww......ww...','wWWw....wWWw..','.ww......ww...'],{'y':(250,205,70),'Y':(200,150,40),'m':(110,110,125),'M':(150,150,165),'w':(80,80,95),'W':(130,130,145)})
PICK=prop(['.sssss......','s....hss....','.....h..s...','....h.......','...h........','..h.........','.h..........','h...........'],{'s':(175,180,195),'h':(150,92,54)})
ROCKS=prop(['....sss.......','...sSSss..ss..','..sSSSSssSSss.','.sSSSSSSsSSSSs','sSSSSSSSSSSSSs'],{'s':(175,170,175),'S':(130,125,135)})
LANTERN=prop(['.mm.','mmmm','myym','myym','mmmm'],{'m':(90,90,105),'y':(255,215,90)})
NET=prop(['pppppppppppp','n.n.n.n.n.n.','.n.n.n.n.n.n','n.n.n.n.n.n.','.n.n.n.n.n.n','n.n.n.n.n.n.','.n.n.n.n.n..','..n.n.n.n...'],{'p':(150,92,54),'n':(230,215,175)})
FISHB=prop(['.f.ff...ff.f','fFffF..fFffF','...bbbbbb...','..bccddddb..','.iiiiiiiiii.','.bccdddddbb.','.bccdddddbb.','.iiiiiiiiii.','..bccdddbb..','...bbbbbb...'],{**WOOD,'i':(150,150,165),'f':(170,195,215),'F':(120,145,170)})
GULL=prop(['......ww....','.....wwwy...','ww..wwww....','.wwwwwww....','..gwwww.....','....w.w.....'],{'w':(250,250,250),'g':(200,200,210),'y':(250,190,60)})
BOAT=prop(['b............b','bbbbbbbbbbbbbb','.cbbbbbbbbbbc.','..cccccccccc..'],{'b':(200,115,70),'c':(150,80,50)})
SLED=prop(['rrrrrrrrrrrr..','RRRRRRRRRRRRr.','.s..s....s..s.','ssssssssssssss','............ss'],{'r':(210,70,60),'R':(160,45,45),'s':(175,180,195)})
SMOKE=prop(['..ww..','.wwww.','.wwww.','..ww..','ww....','ww....'],{'w':(225,225,232)})
CHIM=prop(['ssssss','sSsSss','ssSsSs','sSssSs','ssSsss','sSssSs','ssssss'],{'s':(160,155,160),'S':(120,115,125)})
FLAG=prop(['p.........','prrrrrr...','prryrrrr..','prrrrrr...','p.........','p.........','p.........','p.........'],{'p':(150,92,54),'r':(190,50,50),'y':(245,205,80)})
SHIELD=prop(['ssssssss','srryyrrs','srryyrrs','syyyyyys','.srryrs.','..sRRs..','...ss...'],{'s':(150,150,165),'r':(190,50,50),'R':(140,35,35),'y':(245,205,80)})
STAKE=prop(['.w.','www','wWw','wWw','wWw','wWw','wWw','wWw','wWw','wWw','wWw','www'],{'w':(165,110,65),'W':(120,76,46)})
BRAZ=prop(['..y..y..','.yYyyYy.','.yRRRRy.','iiiiiiii','.iIIIIi.','..i..i..','.ii..ii.'],{'y':(255,200,70),'Y':(255,245,180),'R':(235,90,40),'i':(80,78,92),'I':(120,118,132)})
HERB=prop(['.g..g..g.','gGg.gGgg.','.gGgGgGg.','..gGGGg..','...ggg...'],{'g':(110,180,80),'G':(70,135,60)})
ORE=prop(['...ss.....','..sySs.ss.','.ssSyssSys','sSSSSSSSSs'],{'s':(160,155,165),'S':(120,115,125),'y':(250,205,70)})
SIGN=prop(['pppppppp','pccccccp','pcoccocp','pccccccp','pppppppp','...pp...','...pp...','...pp...'],{'p':(150,92,54),'c':(214,158,96)})

def forest(c):
    capline(c,[(110,170,75),(75,130,60)],1,3,chance=0.55,seed=3)
    put(c,ANTLER,PADL+35,PADT+28,'top')
    put(c,RACK,PADL-20,G); put(c,PELT,PADL-19,PADT+51,'top')
    put(c,STUMP,PADL+86,G); put(c,woodpile(),PADL+102,G)
    return c
def oasis(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(0.02,0.55,1.18),iswood))
    for x in range(PADL,PADL+86):
        t=top(c,x)
        if t is None or t>PADT+34: continue
        col=(240,225,185) if ((x-PADL)//5)%2==0 else (205,85,70)
        for d in range(1,3): P(c,x,t+d,col)
    put(c,PALM,PADL-20,G); put(c,POT,PADL+86,G); put(c,WELL,PADL+99,G)
    return c
def mine(c):
    recolor(c,(0,0,c.width,PADT+34),hsv(0,0.6,0.85))
    for x in range(PADL+84,c.width):
        P(c,x,G-1,(130,130,145)); P(c,x,G-2,O)
    for x in range(PADL+86,c.width,5):
        for y in range(G-1,G+1): P(c,x,y,(120,75,45))
    put(c,CART,PADL+88,G-2)
    put(c,ROCKS,PADL-32,G); put(c,CRATE,PADL-15,G); put(c,PICK,PADL+106,G-2)
    put(c,LANTERN,PADL+52,PADT+38,'top')
    return c
def coast(c,wall=None):
    if wall: recolor(c,(PADL,PADT+31,PADL+86,PADT+65),only(wall,iswood))
    put(c,NET,PADL+1,PADT+40,'top'); put(c,FISHB,PADL+88,G); put(c,GULL,PADL+28,PADT+4)
    y=G+1
    for x in range(PADL-18,c.width-2):
        P(c,x,y,O); P(c,x,y+1,(170,120,75) if (x//6)%2 else (150,100,60)); P(c,x,y+2,O)
    for x in [PADL-14,PADL+20,PADL+60,PADL+100]:
        for yy in range(y+3,y+9): P(c,x,yy,O); P(c,x+1,yy,(120,80,50)); P(c,x+2,yy,(120,80,50)); P(c,x+3,yy,O)
    for x in range(PADL-18,c.width-2):
        for yy in range(y+6,y+9):
            if c.getpixel((x,yy))[3]==0: P(c,x,yy,(110,170,220) if (x+yy)%5 else (190,225,245))
    put(c,BOAT,PADL+104,y+7)
    return c
def snow(c):
    put(c,CHIM,PADL+57,PADT+10)
    capline(c,[(252,253,255),(252,253,255),(215,230,245)],2,4,seed=5)
    put(c,SMOKE,PADL+59,PADT+1)
    for x in list(range(PADL+2,PADL+14,4))+list(range(PADL+73,PADL+85,4)):
        for d,col in enumerate([(205,232,250),(205,232,250),(170,210,240)]): P(c,x,PADT+33+d,col)
        P(c,x,PADT+36,O); P(c,x-1,PADT+34,O); P(c,x+1,PADT+34,O); P(c,x-1,PADT+35,O); P(c,x+1,PADT+35,O)
    put(c,woodpile(),PADL+88,G); put(c,SLED,PADL-20,G)
    return c
def front(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(-0.02,0.6,0.7),iswood))
    put(c,FLAG,PADL+42,PADT+1)
    put(c,SHIELD,PADL+38,PADT+27,'top')
    for x in list(range(PADL-34,PADL+2,4))+list(range(PADL+86,c.width-4,4)): put(c,STAKE,x,G)
    put(c,BRAZ,PADL+24,G); put(c,BRAZ,PADL+52,G)
    return c
def safe():
    c=Image.new('RGBA',(80,34),(0,0,0,0))
    for x in range(2,78):
        if 32<=x<=46: continue
        for y in (18,24): P(c,x,y,O); P(c,x,y+1,(205,145,88)); P(c,x,y+2,O)
    for x in [2,10,18,26,47,55,63,71]:
        for y in range(13,32): P(c,x,y,O); P(c,x+1,y,(180,120,70)); P(c,x+2,y,(150,95,55)); P(c,x+3,y,O)
        for i in range(4): P(c,x+i,12,O)
    for x in range(80): P(c,x,32,(150,110,70)); P(c,x,33,O)
    put(c,HERB,8,31); put(c,ORE,58,31); put(c,SIGN,34,31)
    return c
if __name__=='__main__':
    out='/home/claude/sketch/outpost/'
    for k,f in [('forest',forest),('oasis',oasis),('mine',mine),('coast',coast),('snow',snow),('front',front)]:
        im=f(load()); im=im.crop(im.getbbox()); im.save(out+k+'.png'); print(k,im.size)
    for k,w in [('a',None),('b',gray((70,68,62),0.52)),('c',gray((140,135,125),0.45))]:
        im=coast(load(),w); im=im.crop(im.getbbox()); im.save(out+'coast_'+k+'.png')
    safe().save(out+'safe.png')
    # 小物件一覽（每格 16×16）
    items=[('鹿角',ANTLER),('毛皮',PELT),('樹樁斧頭',STUMP),('柴堆',woodpile()),('棕櫚樹',PALM),('陶罐',POT),('石井',WELL),('礦車',CART),('十字鎬',PICK),('石堆',ROCKS),('木箱',CRATE),('漁網',NET),('魚桶',FISHB),('海鷗',GULL),('小船',BOAT),('雪橇',SLED),('煙',SMOKE),('旗子',FLAG),('盾徽',SHIELD),('尖木樁',STAKE),('火盆',BRAZ),('藥草',HERB),('礦石',ORE),('木牌',SIGN)]
    import pickle; pickle.dump([(n,np.array(i)) for n,i in items],open(out+'items.pkl','wb'))
    for n,i in items: print(n,i.size)
