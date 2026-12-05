# K6-3b 少見部位 25 個新圖＋常見改名後要新畫的 3 個（野豬皮、白骨、魔像石板）
# 野豬牙、生鏽礦鎬、魔像核心改當少見部位，直接用遊戲現在的圖
exec(open('/home/claude/k6/k6icons.py',encoding='utf-8').read())
import base64,io
W_=(255,255,255); w2=(235,243,246); g1=(192,203,220); g2=(139,155,180); g3=(90,105,136); g4=(62,78,110); g5=(38,43,68)
G1=(198,229,141); G2=(132,198,105); G3=(78,151,76)
R1=(255,112,109); R2=(232,69,55); R3=(170,44,35); R4=(122,49,35)
Y1=(254,231,97); Y2=(253,190,83); Y3=(227,134,40); O3=(186,102,42)
B1=(234,165,108); B2=(189,108,74); B3=(118,59,54); Bp=(151,105,90); Bd=(123,77,62)
S1=(243,205,172); S2=(223,169,136); S3=(193,156,148)
C1=(153,216,248); C2=(0,198,244); C3=(0,154,220); L1=(207,231,247); L2=(183,210,235); L3=(121,167,232); L4=(79,116,156)
P1=(209,118,208); P2=(155,76,163); P3=(61,33,45)
def ring(r,cols,cx=5.5,cy=5.5):
    rows=[]
    for y in range(12):
        s=''
        for x in range(12):
            e=((x-cx)**2+(y-cy)**2)**.5
            s+= '.' if e>r else cols[min(int((r-e)/(r/len(cols))),len(cols)-1)]
        rows.append(s)
    return rows
I={}
I['史萊姆核']=(ring(5.2,'eebbcdd'),{'b':G2,'c':G1,'d':Y1,'e':G3})
I['蜂針']=(['........nn','.......nwn','......nwn','.....nnn','....nnn','.yyyn','yykyky','ykyyky','yyykyk','.kyyk'],{'n':g2,'w':W_,'y':Y2,'k':g5})
I['粗麻布']=(['tttttttttt','tTtTtTtTtT','tttttttttt','TtTtTtTtTt','tttttttttt','tTtTtTtTtT','tttttttttt','ssssssssss','s.ss.ss.s'],{'t':S2,'T':B2,'s':Bp})
I['野豬皮']=(['.h......h','.hhhhhhhh','hhLLhkhhhh','.hLhhhhkhh','.hhkhhhhhh','hhhhhhkhhhh','.hhkhhhhhs','.hhhhhhhs','.hs.....hs'],{'h':Bp,'L':S3,'k':Bd,'s':Bd})
I['毒菇傘']=(['...pppp','.ppPgppp','pPgpppgpp','pPpppppppp','ppgpppPpgp','pppppppppp','qqqqqqqqqq','.q.q.q.q.q'],{'p':P2,'P':P1,'g':G1,'q':P3})
I['古木心']=(ring(5.6,'abcdeG'),{'a':B3,'b':B2,'c':B1,'d':B2,'e':G2,'G':G1})
I['哥布林皮帶']=(['yyyy','yk.ybbbbbbbb','yk.ybBbbBbbBb','yk.ybbbbbbbbs','yyyy.sssssss'],{'y':Y2,'k':Y3,'.':None,'b':Bd,'B':P3,'s':B3})
I['毒囊']=(['....kk','...kkkk','...gggg','..gwgggg','.gwGgggGg','.ggggGgggg','.gggGggggG','..ggggggGG','...GGGGGG','.....G'],{'k':P3,'g':G2,'G':G3,'w':W_})
I['仙人掌花']=(['..r..r','.rRrrRr','rRRyyRRr','.rRyyRr','..rrrr','...gg','..gGGg','..gGGg','..ggGg'],{'r':R1,'R':R2,'y':Y1,'g':G2,'G':G3})
I['沙蟲牙']=(['ii','iWi','iiii','.iiiI','.iiiII','..iiiI','..iiiII','...iiII','....iII','.....II'],{'i':S1,'W':W_,'I':S3})
I['古代金飾']=(['..Y..Y','...YY','..YYYY','.YyyyyY','YyyrryyY','YyrRRryY','YyyrryyY','.YyyyyY','..YYYY'],{'y':Y1,'Y':Y3,'r':R2,'R':R3})
I['禿鷹利爪']=(['yyyy','yYyyk','yyykk','.kkkkk','..kkkk','...kkkw','...kkkk','..kkk','.kkk','kk'],{'y':Y2,'Y':Y1,'k':g4,'w':g2})
I['原石結晶']=(['......1','.1...12','.12..123.1','.12212231213','..1223122123','.rrrrrrrrrr','.dddddddddd'],{'1':Y1,'2':Y2,'3':Y3,'r':g2,'d':g3})
I['蝠翼膜']=(['kkk','kmmkk','kmmmmkk','kmmmmmmkk','kkmmmmmmmk','kmkkmmmmmk','kmmmkkmmmk','kmmmmmkkmk','.kmmmmmmkk','..kmmmmmmk','...kk.kk.k'],{'k':g5,'m':g3})
I['白骨']=(['ww......ww','wWw....wWw','.wwwwwwwww','.wwwwwwwwg','wwg....wwg','gg......gg'],{'w':w2,'W':W_,'g':g1})
I['魔像石板']=(['gggggggggg','grrrrrrrrrd','rrrcrrrrrrd','rrrccccrrrd','rrrrrrcrrrd','rrcccccrrrd','rrrrrrrrrrd','dddddddddd'],{'g':g1,'r':g2,'d':g3,'c':C2})
I['章魚吸盤']=(['......rrr','....rrrRRr','...rrRsSRr','..rrRRsRRr','..rRsSRRr','.rRRsRRr','.rRRRRr','.rsSRr','rrsRRr','rRRr'],{'r':R2,'R':R3,'s':R1,'S':S1})
I['海星核']=(['...oooo','..oWyooo','.oWyyyooO','.oyy1yyoO','.oy111yoO','.oyy1yyoO','..ooyooOO','...OOOO'],{'o':Y3,'O':O3,'y':Y2,'1':Y1,'W':W_})
I['魚叉頭']=(['....g','...gWg','...gwg','..gwwgg','..gwwgg','.ggwwggg','gg.gg.gg','...bb','...bb','...bb'],{'g':g2,'w':g1,'W':W_,'b':B2})
I['巨鉗']=(['..rrrrrr','.rRRRRRrr','rRRRRRRRr','rRRrkkkkk','rRRk','rRRrrrr','.rRRRRrr','..rrrrr'],{'r':R2,'R':R1,'k':R4})
I['雪精結晶']=(['....w','...wLw','..wLwLw','.wLwWwLw','wLwWWWwLw','.wLwWwLw','..wLwLw','...wLw','....w'],{'w':L2,'L':C1,'W':W_})
I['冰狼牙']=(['wwwwwww','wWwwwwb','wWwwwwb','.wwwwb','.wwwwb','..wwwb','..wwb','...wb','...b'],{'w':w2,'W':W_,'b':L2})
I['雪怪的角']=(['.........hh','........hHs','.......hhHs','......hHhs','.....hhHhs','....hHhhs','...hhHhs','..hHhhss','.hhHhss','hhHhss','hhhss','hss'],{'h':w2,'H':g1,'s':S3})
I['冰晶核心']=(['...cccc','..cWcccC','.cWcccccC','cccCCcccCC','ccCCCCccCC','.cCCCccCC','..CCccCC','...CCCC'],{'c':C1,'C':C2,'W':W_})
I['惡魔翅膀']=(['kkk','krrkk','krrrrkk','krrrrrrkk','kkrrrrrrrk','krkkrrrrrk','krrrkkrrrk','krrrrrkkrk','.krrrrrrkk','..krrrrrrk','...kk.kk.k'],{'k':P3,'r':R3})
I['魔眼淚']=(['...p','...p','..pPp','..pPp','.pPPPp','pPWPPPp','pPWPPPp','pPPPPPq','.pPPPq','..qqq'],{'p':P2,'P':P1,'W':W_,'q':P3})
I['斷劍']=(['......ww','.....wWg','....wWg.','...wWg','..wWg','kkwg','.kk','.hkk','hh.k'],{'w':g1,'W':W_,'g':g3,'k':P2,'h':Y3})
I['暗黑水晶']=(['....p','...pPp','...pPPp','..pPWPp','..pPWPq','..pPPPq','.pPPPqq','.pPPqq','..qqqq'],{'p':P2,'P':P1,'W':W_,'q':P3})
def mk(n):
    rows,pal=I[n]; pal={k:v for k,v in pal.items() if v is not None}
    rows=[''.join(c if c in pal else '.' for c in r) for r in rows]
    h=len(rows); w=max(len(r) for r in rows); ox=(16-w)//2; oy=(16-h)//2
    return build(['']*oy+['.'*ox+r for r in rows],pal)
MI=json.load(open('/tmp/matimg.json'))
def old(k): return Image.open(io.BytesIO(base64.b64decode(MI[k].split(',')[1]))).convert('RGBA')
def center(ic):
    b=ic.getbbox(); c=ic.crop(b); o=Image.new('RGBA',(16,16),(0,0,0,0)); o.alpha_composite(c,((16-c.width)//2,(16-c.height)//2)); return o
# 每區四種怪：（常見名, 常見圖, 少見名, 少見圖）
ROWS=[
 [('史萊姆黏液','0_0','史萊姆核',None),('蜂蜜','0_1','蜂針',None),('野豬皮','新','野豬牙','0_2'),('稻草','0_3','粗麻布',None)],
 [('蘑菇孢子','1_0','毒菇傘',None),('樹皮','1_1','古木心',None),('哥布林耳環','1_2','哥布林皮帶',None),('蜘蛛絲','1_3','毒囊',None)],
 [('仙人掌刺','2_0','仙人掌花',None),('沙蟲殼','2_1','沙蟲牙',None),('古老繃帶','2_2','古代金飾',None),('禿鷹羽毛','2_3','禿鷹利爪',None)],
 [('碎石塊','3_0','原石結晶',None),('蝙蝠翅膀','3_1','蝠翼膜',None),('白骨','新','生鏽礦鎬','3_2'),('魔像石板','新','魔像核心','3_3')],
 [('章魚墨汁','4_0','章魚吸盤',None),('海星碎片','4_1','海星核',None),('魚鱗','4_2','魚叉頭',None),('蟹殼','4_3','巨鉗',None)],
 [('萬年雪','5_0','雪精結晶',None),('冰狼毛皮','5_1','冰狼牙',None),('雪怪的毛','5_2','雪怪的角',None),('冰晶碎片','5_3','冰晶核心',None)],
 [('小惡魔角','6_0','惡魔翅膀',None),('魔眼','6_1','魔眼淚',None),('黑鐵碎片','6_2','斷劍',None),('暗黑魔法書頁','6_3','暗黑水晶',None)]]
from PIL import ImageDraw,ImageFont
INK=(63,38,49); SUB=(120,78,44); NEWC=(250,200,70)
F=lambda n:ImageFont.truetype('/home/claude/k4/jf-openhuninn-2.0.ttf',n)
S=64; PW=2*S+70; LW=120; W=LW+4*(PW+30)+10; RH=S+70; H=170+7*RH+50
im=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(im)
D.text((24,18),'K6-3b 少見部位（每格左＝常見、右＝少見）',font=F(38),fill=INK)
D.text((24,70),'金框＝這次新畫的；野豬牙、生鏽礦鎬、魔像核心改當少見，用遊戲現在的圖',font=F(24),fill=SUB)
D.text((24,104),'所以常見那邊要新畫野豬皮、白骨、魔像石板；全部放格子正中間',font=F(24),fill=SUB)
ZNAME=['草原','森林','荒地','礦坑','海岸','雪山','魔王城']
def cell(x,y,ic,nm,new):
    D.rounded_rectangle([x-6,y-6,x+S+6,y+S+6],radius=8,fill=(255,255,255),outline=NEWC if new else INK,width=5 if new else 3)
    im.alpha_composite(center(ic).resize((S,S),Image.NEAREST),(x,y)); D.text((x+S//2,y+S+24),nm,font=F(18 if len(nm)<5 else 15),fill=INK,anchor='mm')
for r,row in enumerate(ROWS):
    y=160+r*RH; D.text((24,y+S//2),ZNAME[r],font=F(26),fill=INK,anchor='lm')
    for c,(cn,ck,rn,rk) in enumerate(row):
        x=LW+c*(PW+30)
        cell(x,y,mk(cn) if ck=='新' else old(ck),cn,ck=='新')
        cell(x+S+40,y,old(rk) if rk else mk(rn),rn,rk is None)
        D.text((x+S+20,y+S//2),'›',font=F(26),fill=SUB,anchor='mm')
im.convert('RGB').save('/home/claude/k6/草圖_K6-3b_少見部位.png'); print(im.size)
