import sys,json; sys.path.insert(0,'/tmp/ic')
from lib import *
from PIL import Image, ImageDraw, ImageFont
IRON=['#e6ecf5','#c0cbdc','#8b9bb4','#52607c']
# A：正面，大鐵片+四角鉚釘+刻紋，兩條飄帶往右下
A=[
"................",
"................",
"................",
"...kkkkkkkkkk...",
"..kwppppppppqk..",
"kkkpopppppopqkkk",
"kaapppkkkpppqaak",
"kbbppkpppkppqbbk",
"kccpppkkkpppqcck",
"kkkpopppppopqkck",
"..kqqqqqqqqqrkbk",
"...kkkkkkkkkkcbk",
"............kcbk",
"...........kcbk.",
"............kk..",
"................"]
# B：斜看成一圈，前面鐵片，後面打結兩條帶子
B=[
"................",
"................",
"................",
"....kkkkkkkk....",
"..kkwpppppppkk..",
".kakpopppppokbk.",
"kabkpppkkpppkcbk",
"kabkppkppkppkcck",
"kabkpopppppokckk",
".kakqqqqqqqqkkbbk",
"..kkkkkkkkkkkcbk",
"...........kbkck",
"..........kbk.kck",
"..........kk...kk",
"................",
"................"]
B=[r[:16].ljust(16,'.') for r in B]
def mk(T,c=None):
    a,b,cc = c if c else LEA
    return thick(fromT(T,{'k':K,'a':a,'b':b,'c':cc,'w':IRON[0],'p':IRON[1],'q':IRON[2],'r':IRON[3],'o':IRON[3]}))
def render(items,path):
    S=7;W=150;font=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',20)
    img=Image.new('RGB',(W*len(items),190),'#f0e2c4');d=ImageDraw.Draw(img)
    hx=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))
    for i,(n,g) in enumerate(items):
        x0=i*W+(W-16*S)//2;y0=10
        d.rectangle([x0-6,y0-6,x0+16*S+6,y0+16*S+6],fill='#fdf6e6',outline='#3f2631',width=3)
        for y,r in enumerate(g):
            for x,c in enumerate(r):
                if c: d.rectangle([x0+x*S,y0+y*S,x0+x*S+S-1,y0+y*S+S-1],fill=hx(c))
        d.text((i*W+W//2,150),n,fill='#3f2631',font=font,anchor='ma')
    img.save(path)
render([('A 原色',mk(A)),('A 紅',mk(A,AB['cri'])),('A 藍',mk(A,AB['mp'])),('B 原色',mk(B)),('B 紅',mk(B,AB['cri'])),('B 藍',mk(B,AB['mp']))],'/tmp/sk/headband2.png')
