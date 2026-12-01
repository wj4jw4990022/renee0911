# 素材、卷軸圖示 v3（12/1 21:03 開發者「還是不夠像。Kenney 的風格是 16x16、外線條很粗、圖案很 Q」）
# 照 Kenney tiny-town／tiny-dungeon 量出來的規則：
#  1. 外框 2 格粗（#3f2631），轉角一格一格收圓（5×5 去掉四個角的範圍往外長）
#  2. 裡面的分界、洞、花紋也用外框色、2 格寬
#  3. 圖案縮在中間（上下左右大約各留 1～2 格），形狀短胖、左右對稱、細節很少；顏色 2 階＋1～2 格白色反光
#  4. 有現成的直接用 Kenney（蜂蜜、蘑菇、樹皮、礦鎬、頭燈），拿掉 tiny-town 底下的藍色影子
import sys, os
from PIL import Image, ImageDraw
KEN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
hx = lambda s: tuple(int(s.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)) + (255,)
K = '#3f2631'; INK = hx(K); SHADOW = (41, 122, 174)
KER = [(dx, dy) for dx in range(-2, 3) for dy in range(-2, 3) if (dx, dy) != (0, 0) and not (abs(dx) == 2 and abs(dy) == 2)]

def kenney(pack, tile):
    im = Image.open(f'{KEN}/kenney-tiny-{pack}/tiles/{tile}.png').convert('RGBA'); px = im.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][:3] == SHADOW: px[x, y] = (0, 0, 0, 0)
    return im
def bold(im):   # 2 格粗外框
    px = im.load(); out = im.copy(); o = out.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3] == 0 and any(0 <= x+dx < 16 and 0 <= y+dy < 16 and px[x+dx, y+dy][3] for dx, dy in KER): o[x, y] = INK
    return out
def new(): im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def P(d, pts, c): d.point(pts, fill=hx(c))
def R(d, b, c): d.rectangle(b, fill=hx(c))
def E(d, b, c): d.ellipse(b, fill=hx(c))

def jelly():   # 史萊姆黏液：一滴果凍
    im, d = new(); E(d, (3, 6, 12, 13), '#84c669'); d.polygon([(6, 7), (7, 3), (8, 3), (9, 7)], fill=hx('#84c669')); R(d, (4, 12, 11, 13), '#479f4a'); P(d, [(5, 8), (6, 8), (5, 9)], '#ffffff'); return bold(im)
def tusk(lt, dk):   # 野豬牙：短胖彎牙＋牙根
    im, d = new(); d.polygon([(3, 9), (4, 6), (6, 4), (9, 3), (12, 3), (12, 4), (9, 6), (7, 8), (7, 9)], fill=hx(lt)); R(d, (3, 9, 7, 12), dk); P(d, [(5, 5), (6, 5)], '#ffffff'); R(d, (3, 9, 7, 9), K); return bold(im)
def straw():   # 稻草：一綑，中間綁繩（外框色 2 格）
    im, d = new(); d.polygon([(3, 2), (12, 2), (10, 7), (10, 8), (12, 13), (3, 13), (5, 8), (5, 7)], fill=hx('#fdbe53'))
    for x in (6, 9): d.line((x, 3, x, 12), fill=hx('#e38628'))
    R(d, (3, 7, 12, 8), K); return bold(im)
def earring(ring, dk, gem):   # 耳環：胖圈（洞＝外框色 2 格）＋寶石
    im, d = new(); E(d, (4, 2, 11, 9), ring); R(d, (7, 5, 8, 6), K); P(d, [(5, 4), (5, 5)], '#ffffff'); R(d, (9, 7, 10, 8), dk); R(d, (6, 10, 9, 13), gem); P(d, [(6, 10)], '#ffffff'); return bold(im)
def silk():   # 蜘蛛絲：一軸白線
    im, d = new(); R(d, (3, 2, 12, 3), '#bd6c4a'); R(d, (3, 12, 12, 13), '#bd6c4a'); R(d, (5, 4, 10, 11), '#ffffff'); R(d, (5, 6, 10, 6), '#c0cbdc'); R(d, (5, 9, 10, 9), '#c0cbdc'); return bold(im)
def cactus():   # 仙人掌刺：一段仙人掌，兩隻手
    im, d = new(); R(d, (6, 2, 9, 13), '#65a556'); R(d, (2, 5, 3, 8), '#65a556'); R(d, (2, 8, 6, 9), '#65a556'); R(d, (12, 4, 13, 7), '#65a556'); R(d, (9, 7, 13, 8), '#65a556')
    R(d, (8, 3, 9, 12), '#479f4a'); P(d, [(6, 4), (6, 5)], '#84c669'); return bold(im)
def wormshell():   # 沙蟲殼：一節一節的圓殼
    im, d = new(); d.chord((2, 4, 13, 17), 180, 360, fill=hx('#f7c282')); R(d, (2, 10, 13, 12), '#cf8254'); R(d, (5, 5, 5, 10), K); R(d, (10, 5, 10, 10), K); P(d, [(3, 8), (4, 7)], '#ffffff'); return bold(im)
def bandage():   # 古老繃帶：一捲（中間洞＝外框色）＋拖一截
    im, d = new(); E(d, (2, 3, 10, 11), '#f7c282'); R(d, (5, 6, 7, 8), K); R(d, (8, 9, 13, 12), '#f7c282'); R(d, (10, 9, 10, 12), '#e19a65'); P(d, [(4, 4), (3, 5)], '#ffffff'); return bold(im)
def feather():   # 禿鷹羽毛：胖羽毛，中間一條外框色羽軸
    im, d = new(); d.polygon([(12, 2), (13, 3), (13, 6), (9, 10), (6, 12), (4, 11), (5, 8), (9, 4)], fill=hx('#bd6c4a')); d.line((12, 3, 5, 11), fill=hx(K)); P(d, [(9, 5), (10, 4)], '#e19a65'); return bold(im)
def rock():   # 碎石塊
    im, d = new(); d.polygon([(3, 7), (6, 3), (10, 3), (13, 7), (12, 12), (4, 12)], fill=hx('#8b9bb4')); R(d, (4, 10, 12, 12), '#5a6988'); P(d, [(6, 5), (7, 5), (6, 6)], '#c0cbdc'); return bold(im)
def wing():   # 蝙蝠翅膀：胖胖的翅膀，骨＝外框色
    im, d = new(); d.polygon([(2, 4), (13, 3), (13, 10), (11, 12), (9, 10), (7, 12), (5, 10), (3, 11), (2, 8)], fill=hx('#5a6988')); R(d, (3, 4, 12, 4), K); R(d, (7, 5, 7, 9), K); P(d, [(4, 6), (5, 6)], '#8b9bb4'); return bold(im)
def core():   # 魔像核心：圓石頭中間一顆藍寶石
    im, d = new(); E(d, (3, 3, 12, 12), '#8b9bb4'); R(d, (6, 6, 9, 9), '#009adc'); P(d, [(6, 6)], '#75e3ff'); R(d, (4, 10, 11, 11), '#5a6988'); P(d, [(5, 4), (4, 5)], '#ffffff'); return bold(im)
def ink():   # 章魚墨汁：一小瓶黑墨
    im, d = new(); R(d, (6, 2, 9, 4), '#bd6c4a'); R(d, (4, 5, 11, 13), '#c0cbdc'); R(d, (4, 8, 11, 13), '#262b44'); P(d, [(5, 6), (5, 9)], '#ffffff'); return bold(im)
def star():   # 海星碎片：胖海星
    im, d = new(); d.polygon([(7, 2), (9, 2), (10, 6), (13, 6), (13, 8), (11, 10), (12, 13), (10, 13), (8, 11), (6, 13), (4, 13), (5, 10), (3, 8), (3, 6), (6, 6)], fill=hx('#f28462'))
    P(d, [(7, 4), (8, 7), (6, 8), (10, 8)], '#fcbc8f'); P(d, [(8, 9)], '#c34b35'); return bold(im)
def scale(c1, c2):   # 魚鱗：一片胖鱗片＋一道外框色鱗紋
    im, d = new(); E(d, (3, 2, 12, 11), c1); d.polygon([(4, 8), (11, 8), (8, 13), (7, 13)], fill=hx(c1)); d.arc((4, 6, 11, 14), 200, 340, fill=hx(K)); R(d, (8, 9, 10, 10), c2); P(d, [(5, 4), (5, 5), (6, 4)], '#ffffff'); return bold(im)
def crab():   # 蟹殼：紅色圓殼＋兩隻小鉗
    im, d = new(); d.chord((3, 5, 12, 16), 180, 360, fill=hx('#e84537')); R(d, (3, 10, 12, 11), '#c34b35'); E(d, (1, 3, 4, 6), '#e84537'); E(d, (11, 3, 14, 6), '#e84537'); P(d, [(6, 7), (7, 7)], '#ff706d'); return bold(im)
def snow():   # 萬年雪：一團雪
    im, d = new(); E(d, (2, 6, 9, 13), '#e4edf9'); E(d, (6, 3, 13, 10), '#ffffff'); R(d, (4, 11, 12, 12), '#c0cbdc'); P(d, [(9, 5)], '#75e3ff'); return bold(im)
def pelt():   # 冰狼毛皮：攤開的毛皮
    im, d = new(); R(d, (4, 3, 11, 12), '#c0cbdc'); R(d, (2, 3, 3, 5), '#c0cbdc'); R(d, (12, 3, 13, 5), '#c0cbdc'); R(d, (2, 10, 3, 12), '#c0cbdc'); R(d, (12, 10, 13, 12), '#c0cbdc')
    R(d, (7, 4, 8, 11), '#8b9bb4'); P(d, [(5, 4), (5, 5)], '#ffffff'); return bold(im)
def tuft():   # 雪怪的毛：一撮白毛
    im, d = new(); E(d, (3, 6, 12, 13), '#ffffff'); d.polygon([(3, 9), (4, 3), (6, 6), (8, 2), (10, 6), (12, 3), (12, 9)], fill=hx('#ffffff')); R(d, (4, 11, 11, 12), '#c0cbdc'); return bold(im)
def crystal(lt, md, dk):   # 冰晶碎片／深淵結晶
    im, d = new(); d.polygon([(7, 2), (10, 6), (10, 13), (4, 13), (4, 6)], fill=hx(md)); d.polygon([(7, 2), (10, 6), (10, 13), (7, 13)], fill=hx(dk)); P(d, [(5, 6), (5, 7), (6, 5)], lt); return bold(im)
def horn():   # 小惡魔角：短胖彎角
    im, d = new(); d.polygon([(3, 13), (9, 13), (9, 9), (11, 6), (12, 2), (10, 3), (6, 6), (4, 9)], fill=hx('#c34b35')); R(d, (3, 11, 9, 13), '#763b36'); R(d, (3, 11, 9, 11), K); P(d, [(7, 6), (6, 7)], '#ff706d'); return bold(im)
def eye():   # 魔眼
    im, d = new(); E(d, (2, 3, 13, 12), '#ffffff'); E(d, (5, 4, 10, 11), '#9b4ca3'); R(d, (7, 6, 8, 9), K); P(d, [(6, 5)], '#ffffff'); R(d, (3, 10, 12, 11), '#c0cbdc'); return bold(im)
def shard():   # 黑鐵碎片
    im, d = new(); d.polygon([(3, 12), (5, 4), (12, 3), (11, 9), (6, 13)], fill=hx('#52607c')); d.polygon([(5, 4), (12, 3), (8, 7)], fill=hx('#8b9bb4')); P(d, [(6, 5)], '#c0cbdc'); return bold(im)
def page():   # 暗黑魔法書頁：紫色紙，字＝外框色
    im, d = new(); R(d, (3, 2, 12, 13), '#9b4ca3'); R(d, (5, 5, 10, 5), K); R(d, (5, 8, 9, 8), K); R(d, (5, 11, 10, 11), K); P(d, [(11, 2), (12, 3)], '#d176d0'); P(d, [(11, 11)], '#69ffd4'); return bold(im)
def ankh():   # 法老護符：金色 ankh＋藍寶石
    im, d = new(); E(d, (5, 1, 10, 7), '#fdbe53'); R(d, (7, 3, 8, 5), K); R(d, (3, 7, 12, 9), '#fdbe53'); R(d, (6, 7, 9, 13), '#fdbe53'); R(d, (7, 8, 8, 9), '#009adc'); R(d, (8, 10, 9, 13), '#e38628'); return bold(im)
def heart():   # 雪怪王之心
    im, d = new(); E(d, (2, 3, 8, 9), '#43e1b3'); E(d, (7, 3, 13, 9), '#43e1b3'); d.polygon([(2, 7), (13, 7), (8, 13), (7, 13)], fill=hx('#43e1b3')); d.polygon([(8, 5), (13, 7), (8, 13)], fill=hx('#25956a')); P(d, [(4, 5), (5, 4)], '#ffffff'); return bold(im)
def badge():   # 黑騎士的徽章：金邊盾＋紫十字
    im, d = new(); d.polygon([(2, 2), (13, 2), (13, 9), (8, 13), (7, 13), (2, 9)], fill=hx('#fdbe53')); d.polygon([(4, 4), (11, 4), (11, 8), (8, 11), (7, 11), (4, 8)], fill=hx('#262b44'))
    R(d, (7, 5, 8, 9), '#d176d0'); R(d, (6, 6, 9, 6), '#d176d0'); return bold(im)
def skull():   # 魔王的骸骨
    im, d = new(); E(d, (3, 2, 12, 10), '#e4edf9'); R(d, (5, 9, 10, 13), '#e4edf9'); R(d, (5, 5, 6, 7), K); R(d, (9, 5, 10, 7), K); R(d, (7, 11, 8, 13), K); P(d, [(4, 3), (5, 3)], '#ffffff'); return bold(im)
def scroll(rib):   # 卷軸：胖羊皮紙卷，綁帶顏色＝成功率
    im, d = new(); R(d, (4, 4, 11, 11), '#f7c282'); R(d, (2, 3, 3, 12), '#eaa56c'); R(d, (12, 3, 13, 12), '#eaa56c'); R(d, (7, 3, 8, 12), rib); P(d, [(5, 5), (5, 6)], '#ffffff'); return bold(im)

def wing():   # 蝙蝠翅膀（重畫：下緣一彎一彎）
    im, d = new(); d.polygon([(2, 3), (6, 2), (13, 5), (13, 8), (11, 10), (10, 8), (8, 11), (7, 9), (5, 12), (4, 9), (2, 9)], fill=hx('#5a6988')); R(d, (3, 4, 9, 4), K); P(d, [(4, 6), (5, 6)], '#8b9bb4'); return bold(im)
def pelt():   # 冰狼毛皮（重畫：一塊毛皮，下緣毛毛的）
    im, d = new(); R(d, (3, 3, 12, 9), '#8b9bb4'); d.polygon([(3, 9), (12, 9), (12, 11), (11, 13), (9, 11), (8, 13), (6, 11), (5, 13), (3, 11)], fill=hx('#8b9bb4'))
    R(d, (3, 3, 12, 4), '#c0cbdc'); P(d, [(5, 6), (9, 7)], '#5a6988'); return bold(im)
ICONS = {
  'jelly': jelly(), 'honey': kenney('town', '07_10'), 'tusk': tusk('#ffffff', '#eaa56c'), 'straw': straw(),
  'spore': kenney('town', '02_05'), 'bark': kenney('town', '08_10'), 'earring': earring('#c0cbdc', '#8b9bb4', '#84c669'), 'silk': silk(),
  'cactus': cactus(), 'wormshell': wormshell(), 'bandage': bandage(), 'vfeather': feather(),
  'rock': rock(), 'wing': wing(), 'pick': kenney('town', '09_07'), 'core': core(),
  'ink': ink(), 'star': star(), 'fscale': scale('#43e1b3', '#25956a'), 'crab': crab(),
  'snow': snow(), 'pelt': pelt(), 'tuft': tuft(), 'ice': crystal('#ffffff', '#75e3ff', '#009adc'),
  'horn': horn(), 'eye': eye(), 'shard': shard(), 'page': page(),
  'gtusk': tusk('#fdbe53', '#bd6c4a'), 'gearring': earring('#fdbe53', '#e38628', '#e84537'), 'ankh': ankh(), 'lamp': kenney('town', '10_08'),
  'kscale': scale('#fdbe53', '#e38628'), 'heart': heart(), 'badge': badge(),
  'skull': skull(), 'abyss': crystal('#ff706d', '#e84537', '#9b4ca3'),
  'scroll100': scroll('#c0cbdc'), 'scroll60': scroll('#009adc'), 'scroll10': scroll('#e84537'),
}
for k, im in ICONS.items(): im.save(f'{OUT}/{k}.png')
N = len(ICONS); sheet = Image.new('RGBA', (64 * 10, 64 * ((N + 9) // 10)), (255, 248, 232, 255))
for i, im in enumerate(ICONS.values()): sheet.alpha_composite(im.resize((64, 64), Image.NEAREST), ((i % 10) * 64, (i // 10) * 64))
sheet.save(f'{OUT}/_all.png'); print('ok', N)
