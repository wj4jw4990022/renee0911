# 野外據點 v3：能用 Kenney 正版 16×16 素材的就用（Tiny Farm／Ski／City，CC0），沒有的才用 Claude 照同風格畫的
from make2 import *
from props_k import *
K='/home/claude/kenney/'
def kt(pack,n): return Image.open(f'{K}{pack}/Tiles/tile_{n:04d}.png').convert('RGBA')
def kc(pack,n): im=kt(pack,n); return im.crop(im.getbbox())
def stack(*ims):  # 上下接起來（兩格高的樹）
    w=max(i.width for i in ims); h=sum(i.height for i in ims); c=Image.new('RGBA',(w,h)); y=0
    for i in ims: c.alpha_composite(i,(0,y)); y+=i.height
    return c.crop(c.getbbox())
PINE=kc('farm',15); PINE2=kc('farm',27); BUSH=kc('farm',39); LOGS=kc('ski',31); AXE=kc('farm',87); BRANCH=kc('farm',38)
SHOVEL=kc('farm',86); ROCK1=kc('farm',77); ROCK2=kc('farm',89); ROCK3=kc('ski',81)
KBARREL=kc('farm',85); BUCKET=kc('farm',124); WBUCKET=kc('farm',73); SACK=kc('farm',74); CAN=kc('farm',84)
SNOWPINE=kc('ski',6); SNOWPINE2=kc('ski',30); SNOWMAN=kc('ski',69)
FLAGR=kc('ski',20); HAY=kc('farm',96); BERRY=kc('farm',78)
HERB1=kc('farm',80); HERB2=kc('farm',65); HERB3=kc('farm',53); SPROUT=kc('farm',64); WHEAT=kc('farm',68)
def forest(c):
    capline(c,[(110,170,75),(75,130,60)],1,3,chance=0.55,seed=3)
    put(c,ANTLER,PADL+35,PADT+28,'top')
    put(c,PINE,PADL-34,G); put(c,RACK,PADL-18,G); put(c,PELT,PADL-17,PADT+51,'top')
    put(c,AXE,PADL+86,G); put(c,LOGS,PADL+100,G); put(c,PINE2,PADL+116,G)
    return c
def oasis(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(0.02,0.55,1.18),iswood))
    for x in range(PADL,PADL+86):
        t=top(c,x)
        if t is None or t>PADT+34: continue
        col=(240,225,185) if ((x-PADL)//5)%2==0 else (205,85,70)
        for d in range(1,3): P(c,x,t+d,col)
    put(c,PALM,PADL-20,G); put(c,SACK,PADL-34,G); put(c,POT,PADL+86,G); put(c,WELL,PADL+99,G); put(c,WBUCKET,PADL+115,G)
    return c
def mine(c):
    recolor(c,(0,0,c.width,PADT+34),hsv(0,0.6,0.85))
    for x in range(PADL+84,c.width):
        P(c,x,G-1,(130,130,145)); P(c,x,G-2,O)
    for x in range(PADL+86,c.width,5):
        for y in range(G-1,G+1): P(c,x,y,(120,75,45))
    put(c,CART,PADL+88,G-2); put(c,PICK,PADL+106,G-2)
    put(c,ROCK2,PADL-34,G); put(c,ROCK1,PADL-20,G); put(c,SHOVEL,PADL-8,G)
    put(c,LANTERN,PADL+52,PADT+38,'top')
    return c
def coast(c):
    put(c,NET,PADL+1,PADT+40,'top'); put(c,FISHB,PADL+88,G); put(c,KBARREL,PADL+103,G); put(c,GULL,PADL+28,PADT+4)
    y=G+1
    for x in range(PADL-18,c.width-2):
        P(c,x,y,O); P(c,x,y+1,(170,120,75) if (x//6)%2 else (150,100,60)); P(c,x,y+2,O)
    for x in [PADL-14,PADL+20,PADL+60,PADL+100]:
        for yy in range(y+3,y+9): P(c,x,yy,O); P(c,x+1,yy,(120,80,50)); P(c,x+2,yy,(120,80,50)); P(c,x+3,yy,O)
    for x in range(PADL-18,c.width-2):
        for yy in range(y+6,y+9):
            if c.getpixel((x,yy))[3]==0: P(c,x,yy,(110,170,220) if (x+yy)%5 else (190,225,245))
    put(c,BOAT,PADL+104,y+7); put(c,BUCKET,PADL-14,G)
    return c
def snow(c):
    put(c,CHIM,PADL+57,PADT+10)
    capline(c,[(252,253,255),(252,253,255),(215,230,245)],2,4,seed=5)
    put(c,SMOKE,PADL+59,PADT+1)
    for x in list(range(PADL+2,PADL+14,4))+list(range(PADL+73,PADL+85,4)):
        for d,col in enumerate([(205,232,250),(205,232,250),(170,210,240)]): P(c,x,PADT+33+d,col)
        P(c,x,PADT+36,O); P(c,x-1,PADT+34,O); P(c,x+1,PADT+34,O); P(c,x-1,PADT+35,O); P(c,x+1,PADT+35,O)
    put(c,SNOWPINE,PADL-34,G); put(c,SLED,PADL-18,G)
    put(c,LOGS,PADL+88,G); put(c,SNOWMAN,PADL+104,G); put(c,SNOWPINE2,PADL+118,G)
    return c
def front(c):
    recolor(c,(0,0,c.width,c.height),only(hsv(-0.02,0.6,0.7),iswood))
    put(c,FLAGR,PADL+40,PADT+3)
    put(c,SHIELD,PADL+38,PADT+27,'top')
    for x in list(range(PADL-34,PADL+2,4))+list(range(PADL+86,c.width-4,4)): put(c,STAKE,x,G)
    put(c,BRAZ,PADL+24,G); put(c,BRAZ,PADL+52,G)
    return c
SAFE='/home/claude/sketch/outpost/safe_base.png'
def safe(kind):
    b=Image.open(SAFE).convert('RGBA'); c=Image.new('RGBA',(b.width+20,b.height+8)); c.alpha_composite(b,(10,8))
    W,H=b.width,b.height; gy=8+H-8   # 圍欄內地面大概的底
    items={'forest':[HERB1,BERRY,HERB2],'wild':[HERB3,ROCK1,WHEAT],'mine':[ROCK1,ROCK2,ORE],
           'coast':[HERB2,BUCKET,ROCK1],'snow':[SNOWPINE2,ROCK3,LOGS],'front':[ROCK2,BRAZ,ROCK3]}[kind]
    xs=[10+W*0.22,10+W*0.44,10+W*0.66]
    for x,it in zip(xs,items): put(c,it,int(x-it.width/2),gy-6)
    put(c,SIGN,10+2,8+H-2)
    return c.crop(c.getbbox())
if __name__=='__main__':
    out='/home/claude/sketch/outpost/v3_'
    for k,f in [('forest',forest),('oasis',oasis),('mine',mine),('coast',coast),('snow',snow),('front',front)]:
        im=f(load()); im=im.crop(im.getbbox()); im.save(out+k+'.png'); print(k,im.size)
    for k in ['forest','wild','mine','coast','snow','front']:
        safe(k).save(out+'safe_'+k+'.png')
