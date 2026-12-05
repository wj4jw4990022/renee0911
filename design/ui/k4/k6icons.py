# K6-2 採集素材圖示：內部用字母畫，外框 2 格自動加
import json
from PIL import Image
O=(63,38,49)
def build(rows,pal):
    W=16; m=[[None]*W for _ in range(16)]
    for y,r in enumerate(rows):
        for x,ch in enumerate(r.ljust(16,'.')[:16]):
            if ch!='.': m[y][x]=pal[ch]
    out=[row[:] for row in m]
    # 第一圈：上下左右＋斜角；第二圈：上下左右
    for nb in ([(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)],[(1,0),(-1,0),(0,1),(0,-1)]):
        cur=[row[:] for row in out]
        for y in range(16):
            for x in range(16):
                if cur[y][x] is None and any(0<=y+dy<16 and 0<=x+dx<16 and cur[y+dy][x+dx] is not None for dx,dy in nb): out[y][x]=O
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y in range(16):
        for x in range(16):
            if out[y][x] is not None: im.putpixel((x,y),out[y][x]+(255,))
    return im
RG={'g':(192,203,220),'r':(139,155,180),'d':(90,105,136)}
Z=json.load(open('/home/claude/k4p/k6_zone_ramp.json',encoding='utf-8'))
ORDER=['草原','森林','荒地','礦坑','海岸','雪山','魔王城']
def ramp(z): r=[tuple(c) for c in Z[z][1]]; return {'1':r[0],'2':r[1],'3':r[2]}
# 甲：灰石頭嵌那區顏色的礦
ORE_A=['','','',
 '.....rrrrrr',
 '....rg11rrrr',
 '...rr1223rrrr',
 '...rrr33rr12r',
 '...rrrrrrr23r',
 '...r12rrrrrrr',
 '...r23rr12rrr',
 '...rrrrr23rrr',
 '...ddddddddd',
 '....ddddddd']
# 乙：整塊那區顏色的結晶，底下一點灰石
ORE_B=['','',
 '.......1',
 '......112',
 '..1...122',
 '..12..1223.1',
 '..122.1223.12',
 '..1223122312231',
 '...22312231223',
 '...rrrrrrrrrr',
 '...dddddddddd',
 '....dddddddd']
LOG=['','','',
 '....eeewwwwwww',
 '...eFFFewwwwwww',
 '..eFFrFFexxxxxx',
 '..eFrFrFexxxxxk',
 '..eFFrFFexxxxkk',
 '...eFFFexxxkkk',
 '....eeekkkkkk',
 '','']
HERB={
 '止血草':(['','',
 '......ll',
 '.....llm',
 '..ll.lmm.ll',
 '..lmmlmmlmm',
 '...mmlmlmm',
 '....mmlmm.r',
 '.....mlm.rR',
 '......s.rR',
 '......s',
 '.....sss',
 '....ssss'],{'l':(132,198,105),'m':(78,151,76),'s':(71,159,74),'r':(232,69,55),'R':(170,44,35)}),
 '月光菇':(['','',
 '.....hhhh',
 '...hhcccch',
 '..hccwcccch',
 '..cccccwccc',
 '..cccccccbb',
 '...bbbbbbb',
 '......ee',
 '......ee',
 '.....eeef',
 '.....eeef',
 '....ffff'],{'h':(207,231,247),'c':(121,167,232),'b':(79,116,156),'w':(238,248,254),'e':(235,243,246),'f':(192,203,220)}),
 '沙漠薄荷':(['','',
 '.......l',
 '......lll',
 '..ll..lml..ll',
 '..lml.lml.lml',
 '...lmmlmlmml',
 '....mmlmlmm',
 '.....mmmm',
 '......s',
 '....yyyyy',
 '...yyyyyyy',
 '...zzzzzzz'],{'l':(198,229,141),'m':(132,198,105),'s':(78,151,76),'y':(255,216,150),'z':(225,154,101)}),
 '夜光苔':(['','','',
 '....mm.mm',
 '...mmymmmmm',
 '..mmmmmmymmm',
 '..mymmmmmmmm',
 '..MMMMMMMMMM',
 '..rrrrrrrrrr',
 '..rrrrrrrrrr',
 '..dddddddddd',
 '...dddddddd'],{'m':(132,198,105),'M':(78,151,76),'y':(254,231,97),'r':(139,155,180),'d':(90,105,136)}),
 '海鹽結晶':(['','','',
 '......wwww',
 '......wwwg',
 '..www.wwwg',
 '..wwwgggggww',
 '..wwwgwwwgwwg',
 '..ggggwwwgwwg',
 '...wwwgggggg',
 '...wwwgwwwg',
 '...gggggggg'],{'w':(238,248,254),'g':(157,174,199)}),
 '雪蓮':(['','',
 '.......w',
 '......wwb',
 '...w..wwb..w',
 '...wwbwwbbww',
 '....wwwyywwb',
 '..wwwwyyyywwww',
 '..bwwwwyywwwwb',
 '...bbwwwwwwbb',
 '....bbbbbbbb',
 '.....llll',
 '......ll'],{'w':(238,248,254),'b':(183,210,235),'y':(254,231,97),'l':(78,151,76)}),
 '魔血花':(['','',
 '......rr',
 '...rr.rRr.rr',
 '...rRrrRrrRr',
 '....rRRkkRr',
 '..rrRRkkkkRrr',
 '..rRRRkkkkRRr',
 '...rRRRkkRRr',
 '....RRRRRRR',
 '......pp',
 '.....pp.p',
 '....p..pp'],{'r':(232,69,55),'R':(170,44,35),'k':(61,33,45),'p':(155,76,163)}),
}
MATN=['硬木','銅礦','鐵礦','精鋼礦','銀礦','秘銀礦','暗鐵礦']
HERBN=['止血草','月光菇','沙漠薄荷','夜光苔','海鹽結晶','雪蓮','魔血花']
def mat(i,style):
    z=ORDER[i]
    if i==0: return build(LOG,{'w':tuple(Z[z][1][0]),'x':tuple(Z[z][1][0]),'k':tuple(Z[z][1][1]),'e':tuple(Z[z][1][1]),'F':(234,165,108),'r':(189,108,74)})
    p=dict(RG); p.update(ramp(z)); return build(ORE_A if style=='a' else ORE_B,p)
def herb(i): rows,p=HERB[HERBN[i]]; return build(rows,p)
