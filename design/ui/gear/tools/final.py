# 11/30 定案的裝備圖示：每個圖示一張 16×16 範本，'1''2''3'＝換色的亮／中／暗（附帶能力最大那項的顏色；沒附帶＝預設材質色）。
# 用法：python3 final.py <design 資料夾> <輸出 json> [預覽 png]
# 輸出給 main 的 js/loot.js（GEARIC 那一段）。
import sys, json
from PIL import Image
D = sys.argv[1].rstrip('/'); T = D + '/assets/kenney-tiny-dungeon/tiles/'; TT = D + '/assets/kenney-tiny-town/tiles/'
K = '#3f2631'
AB = {'cri':['#ff8a7a','#e84537','#a8281f'],'reg':['#8ee08a','#3fae4a','#25723a'],'mp':['#8fc8ff','#2f7fe0','#1d4f9c'],'hit':['#e0a8f0','#a85cd0','#6e3a96'],
      'eva':['#a8f4ff','#43c8e0','#1e8aa0'],'aspd':['#ffec96','#fac846','#c8961e'],'cmb':['#ffc07a','#f08a2a','#b05a14'],'df':['#7a8296','#4a5068','#2a2e40'],'hpp':['#ffc4dc','#f07aa8','#b04a78']}
LEA = ['#d2884a','#a0522d','#763b36']; IRN = ['#c0cbdc','#8b9bb4','#52607c']; GEM = ['#ffffff','#e6ecf5','#8b9bb4']
IRON4 = ['#e6ecf5','#c0cbdc','#8b9bb4','#52607c']; GOLD = ['#fff3c4','#ffd75a','#c8961e']
L1, L2, L3 = '1', '2', '3'

def load(p):
    im = Image.open(p).convert('RGBA'); g = []
    for y in range(16):
        r = []
        for x in range(16):
            px = im.getpixel((x, y)); c = None if px[3] == 0 else '#%02x%02x%02x' % px[:3]
            r.append(None if c == '#297aae' else c)
        g.append(r)
    return g
def thick(g):
    out = [r[:] for r in g]
    for y in range(16):
        for x in range(16):
            if g[y][x] is None and any(0 <= y+dy < 16 and 0 <= x+dx < 16 and g[y+dy][x+dx] is not None for dy, dx in ((0,1),(1,0),(0,-1),(-1,0))): out[y][x] = K
    return out
def fromT(rows, pal):
    for r in rows: assert len(r) == 16, r
    return [[None if ch == '.' else pal.get(ch, ch) for ch in r] for r in rows]
def rec(g, m, rows=None, cols=None):
    return [[(m.get(c, c) if ((rows is None or y in rows) and (cols is None or x in cols)) else c) if c else None for x, c in enumerate(r)] for y, r in enumerate(g)]

I = {}   # 名字 → (格子, 預設色)
# ---- 武器（只換護手、握把、寶石） ----
I['onehand'] = (rec(load(T+'08_10.png'), {'#c0cbdc':L1, '#8b9bb4':L2}, rows=range(10, 12)), IRN)
I['twohand'] = (rec(rec(load(T+'08_11.png'), {'#e84537':L1}, rows=[10]), {'#e84537':L2}, rows=[11]), IRN)   # 13:35 維持原圖，只換寶石
I['lance']   = (rec(load(T+'10_11.png'), {'#8b9bb4':L2}, rows=[5]), IRN)
I['dagger']  = (rec(rec(load(T+'08_07.png'), {'#8b9bb4':L2}, rows=[9]), {'#c0cbdc':L1}, rows=[10]), IRN)
I['bow']     = (rec(load(TT+'09_10.png'), {'#c0cbdc':L1, '#8b9bb4':L2}, rows=range(5, 11), cols=range(8, 12)), IRN)
I['staff']   = (rec(rec(load(T+'10_10.png'), {'#75e3ff':L1}, cols=[7]), {'#75e3ff':L2}, cols=[8]), GEM)
I['rod']     = (rec(rec(load(T+'10_09.png'), {'#d176d0':L1}, cols=[7]), {'#d176d0':L2}, cols=[8]), GEM)
XB = ["................","................","................","..kkkkkkkkkkkk..",".kMLLLLLLLLLLMk.","..kkkkkWWkkkkk..","......kWWk......",".....kW11Wk.....",".....kW22Wk.....","......kWWk......","......kWWk......","......kWWk......","......kBBk......",".......kk.......","................","................"]
I['xbow']    = (thick(fromT(XB, {'k':K,'L':IRN[0],'M':IRN[1],'W':'#bd6c4a','B':'#eaa56c'})), IRN)
KU = ["................",".......kk.......","......kLLk......","......kLMk......",".....kLLMMk.....",".....kLLMMk.....","......kLMk......",".......kk.......","......k12k......","......k21k......","......k12k......",".......kk.......","......kMMk......",".....kM..Mk.....","......kMMk......","................"]
I['darts']   = (thick(fromT(KU, {'k':K,'L':IRN[0],'M':IRN[1],'D':IRN[2]})), LEA)   # 飛鏢＝苦無
# ---- 副手 ----
src = load(T+'08_06.png'); inner = [row[5:11] for row in src[5:11]]
def big_shield():
    g = [[None]*16 for _ in range(16)]
    for y in range(6):
        for x in range(6):
            c = inner[y][x]
            if c == K: continue
            if c == '#8b9bb4': c = L2   # 盾面斜紋
            for dy in (0, 1):
                for dx in (0, 1): g[2+y*2+dy][2+x*2+dx] = c
    return thick(thick(g))
I['shield'] = (big_shield(), IRN)
I['quiver'] = (rec(load(TT+'09_11.png'), {'#c0cbdc':L2}, rows=range(8, 16)), IRN)   # 「箭」：只換箭羽
BK = ["................","..kkkkkkkkkkkk..","..k3111111111k..","..k3111111112k..","..k3111ww1112k..","..k311wggw112k..","..k31wggggw12k..","..k31wggggw12k..","..k311wggw112k..","..k3111ww1112k..","..k3111111112k..","..k3111111112k..","..k3kkkkkkkkkk..","..k3wwwwwwwwwk..","..kkkkkkkkkkkk..","................"]
I['book'] = (thick(fromT(BK, {'k':K,'w':'#ffffff','g':'#fac846'})), LEA)
# ---- 防具、飾品（整件換色；戒指只換寶石） ----
C1 = [".kkkkwoppoqkkkk.","kaaakpppppqkaaak","kaaakpppppqkaabk","kbbbkpoppoqkbbck","kcccckqqqrkkkckk",".kkkkkkkkkkkkcbk","...........kbkck","..........kbk.kc",".........kbk...k",".........kk.....","................"]
HB = ["................"]*4 + [".....kkkkkk....."] + [r.replace('a','1').replace('b','2').replace('c','3') for r in C1]   # hb5.py 的 C1（四角鉚釘）
I['head'] = (thick(fromT(HB, {'k':K,'w':IRON4[0],'p':IRON4[1],'q':IRON4[2],'r':IRON4[3],'o':IRON4[3]})), LEA)   # 護額 C1
arm = Image.open(D + '/final/equipment/armor1.png').convert('RGBA').resize((16, 16), Image.NEAREST); ag = [[None]*16 for _ in range(16)]
for y in range(16):
    for x in range(16):
        p = arm.getpixel((x, y))
        if p[3]: c = '#%02x%02x%02x' % p[:3]; ag[y][x] = {'#966036':L2, '#7a4a2a':L3, '#3b2616':K}.get(c, c)
I['body'] = (thick(ag), ['#c0844e', '#966036', '#7a4a2a'])
GL = [r.replace('a','1').replace('b','2').replace('d','3') for r in ["................",".....kk.kk.kk...","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","....kabkabkabk..","..kkkaaaaaaaabk.",".kabkaaaaaaaabk.",".kaaaaaaaaaaabk.","..kaaaaaaaaaabk.","...kaaaaaaaabk..","....kddddddddk..","....kddddddddk..","....kddddddddk..",".....kkkkkkkk...","................"]]   # lib.py 的 GL
I['hand'] = (thick(fromT(GL, {'k':K})), LEA)   # 張開的手
BT = [r.replace('a','1').replace('b','2').replace('c','3').replace('d','3') for r in ["................","................",".....kkkkk......",".....kdddck.....",".....kddddk.....",".....kawabk.....",".....kaaabk.....",".....kaaabkkk...",".....kaaaaabbk..","....kaaaaaabbbk.","....kaaaaaaaabk.","....kccccccccck.",".....kkkkkkkkk..","................","................","................"]]   # v4.py 的 boot
I['foot'] = (thick(fromT(BT, {'k':K,'w':'#ffffff'})), LEA)
RING = ["................","................","......kkkk......",".....k1223k.....","....k212233k....","....kkk223kk....","...kyykkkkyyk...","..kyykk..kkzyk..","..kyk......kzk..","..kyk......kzk..","..kyk......kzk..","..kyyk....kzzk..","...kyykkkkzzk...","....kkyyzzkk....","......kkkk......","................"]
I['acc'] = (thick(fromT(RING, {'k':K,'y':GOLD[1],'z':GOLD[2]})), GEM)

# ---- 輸出：每格一個字元；'1''2''3' 換色；其他字元查色盤 ----
out = {}
for n, (g, dflt) in I.items():
    pal = {}; rows = []
    for r in g:
        s = ''
        for c in r:
            if c is None: s += '.'
            elif c in (L1, L2, L3): s += c
            else:
                if c not in pal: pal[c] = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ'[len(pal)]
                s += pal[c]
        rows.append(s)
    out[n] = {'r':rows, 'p':{v:k for k, v in pal.items()}, 'd':dflt}
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print('icons', len(out))

if len(sys.argv) > 3:   # 預覽：每種圖示 × （沒附帶＋9 色）
    from PIL import ImageDraw
    keys = list(AB); S = 3; cell = 16*S + 8
    o = Image.new('RGB', (cell*(len(keys)+1) + 10, cell*len(out) + 10), '#f0e2c4'); dr = ImageDraw.Draw(o)
    for i, (n, ic) in enumerate(out.items()):
        for j, ab in enumerate([None] + keys):
            c3 = AB[ab] if ab else ic['d']; x0 = 5 + j*cell; y0 = 5 + i*cell
            dr.rectangle([x0, y0, x0+cell-4, y0+cell-4], fill='#fff8e8', outline='#3f2631', width=2)
            for y, r in enumerate(ic['r']):
                for x, ch in enumerate(r):
                    if ch == '.': continue
                    col = c3[int(ch)-1] if ch in '123' else ic['p'][ch]
                    dr.rectangle([x0+2+x*S, y0+2+y*S, x0+2+x*S+S-1, y0+2+y*S+S-1], fill=col)
    o.save(sys.argv[3])
