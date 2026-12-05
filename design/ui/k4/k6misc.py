# K6-3c 其他零星的：方塊、素材包、商會採購單、古金幣袋（拍賣會）；名馬用遊戲的馬
exec(open('/home/claude/k6/k6rare.py',encoding='utf-8').read().split("MI=json.load")[0])
from PIL import ImageDraw,ImageFont
M={}
# 方塊：斜看的立方體，上面亮、左右兩面不同深，中間一顆星
M['方塊']=(['.....tt','...ttWttt','.tttWttttt','ttttttttttt','lltttttttrr','llllltrrrrr','llyllrrrrrr','lyyylrrrrrr','llylllrrrrr','llllllrrrrr','..lllrrrr','....lrr'],{'t':C1,'W':W_,'l':C2,'r':C3,'y':Y1})
# 素材包：綁起來的布袋，口露出礦石和葉子
M['素材包']=(['...g..o','..gGgoOo','...ggoo','..kkkkkk','...kkkk','.sssssss','sSssssssss','sSsssssssss','ssssssssssb','ssssssssbb','.sssssbbb','..bbbbbb'],{'g':G2,'G':G3,'o':g2,'O':g3,'k':B3,'s':S2,'S':S1,'b':S3})
# 商會採購單：一張單子、上面幾行字、右下金色封蠟（錢袋圖案）
M['商會採購單']=(['pppppppppp','pkkkkkkkpq','pppppppppq','pkkkkkpppq','pppppppppq','pkkkkkkppq','ppppppyyyq','pppppyYYyy','ppppyYyyYy','qqqqqyyyyy','......yy'],{'p':(255,255,255),'q':g1,'k':g3,'y':Y2,'Y':Y3})
# 古金幣袋：舊皮袋，口綁繩，前面掉出兩枚古金幣
M['古金幣袋']=(['...kkk','..kRRk','...kk','..bbbb','.bBbbbb','bBbbbbbbb','bbbbbbbbb','bbbbbbyyy','.bbbbyYYYy','..bbbyYyYy','....yyYYYyy','....yYyyyYy','.....yyyyy'],{'k':Bd,'R':R3,'b':Bp,'B':S3,'y':Y2,'Y':Y1})
def center(ic):
    b=ic.getbbox(); c=ic.crop(b); o=Image.new('RGBA',(16,16),(0,0,0,0)); o.alpha_composite(c,((16-c.width)//2,(16-c.height)//2)); return o
def mk2(n):
    rows,pal=M[n]; rows=[''.join(c if c in pal else '.' for c in r) for r in rows]
    h=len(rows); w=max(len(r) for r in rows); return center(build(['']*((16-h)//2)+['.'*((16-w)//2)+r for r in rows],pal))
INK=(63,38,49); SUB=(120,78,44)
F=lambda n:ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
S=96; CW=S+90; W=60+4*CW; H=380
im=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(im)
D.text((30,20),'K6-3c 其他零星的',font=F(38),fill=INK)
D.text((30,72),'還沒有圖的：方塊、素材包、商會採購單、古金幣袋（拍賣會）',font=F(24),fill=SUB)
INFO={'方塊':'用一顆，附帶能力重擲','素材包':'木箱開出、打開拿素材','商會採購單':'商會來收購素材','古金幣袋':'拍賣會的拍品'}
for i,n in enumerate(M):
    x=60+i*CW; y=140
    D.rounded_rectangle([x-8,y-8,x+S+8,y+S+8],radius=10,fill=(255,255,255),outline=INK,width=4)
    im.alpha_composite(mk2(n).resize((S,S),Image.NEAREST),(x,y))
    D.text((x+S//2,y+S+34),n,font=F(24),fill=INK,anchor='mm'); D.text((x+S//2,y+S+66),INFO[n],font=F(17),fill=SUB,anchor='mm')
im.convert('RGB').save('/home/claude/k6/草圖_K6-3c_其他.png'); print(im.size)
