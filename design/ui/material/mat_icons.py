# 草圖用：草原、森林的素材圖示（16×16）。12/1 開發者 20:42「維持 kenney 的風格」：
# 有現成的直接用 Kenney（蜂蜜＝tiny-town 07_10、蘑菇孢子＝tiny-town 02_05、樹皮＝tiny-town 08_10，拿掉底下藍色影子，跟鑰匙一樣）；
# 沒有的自己畫，只用 Kenney 調色盤的顏色、Kenney 的深色外框 #3f2631（1 格）、兩階明暗＋一點反光。
import sys, os
from PIL import Image, ImageDraw
KEN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
hx = lambda s: tuple(int(s.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)) + (255,)
INK = hx('#3f2631'); SHADOW = (41, 122, 174)

def kenney(pack, tile):
    im = Image.open(f'{KEN}/kenney-tiny-{pack}/tiles/{tile}.png').convert('RGBA'); px = im.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][:3] == SHADOW and y >= 12: px[x, y] = (0, 0, 0, 0)   # 底下的藍色影子
    return im

def outline(im):
    px = im.load(); out = im.copy(); o = out.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3] == 0 and any(0 <= x+dx < 16 and 0 <= y+dy < 16 and px[x+dx, y+dy][3] and px[x+dx, y+dy] != INK for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1))):
                o[x, y] = INK
    return out
def new(): im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)

def jelly():   # 史萊姆黏液：Kenney 綠（#84c669 亮、#479f4a 暗）
    im, d = new(); d.ellipse((2, 6, 13, 14), fill=hx('#84c669')); d.polygon([(6, 7), (8, 2), (10, 7)], fill=hx('#84c669'))
    d.rectangle((3, 12, 12, 13), fill=hx('#479f4a')); d.point([(10, 9), (11, 10)], fill=hx('#479f4a'))
    d.point([(5, 8), (5, 9), (6, 8)], fill=hx('#ffffff')); return outline(im)
def tusk(lt, dk):   # 野豬牙：象牙（#fcbc8f／#eaa56c 根部）；金色版（#fdbe53／#e38628）
    im, d = new(); d.polygon([(3, 13), (6, 13), (6, 9), (8, 6), (11, 4), (13, 2), (10, 3), (6, 5), (4, 8)], fill=hx(lt))
    d.rectangle((3, 12, 6, 13), fill=hx(dk)); d.point([(5, 8), (6, 7)], fill=hx('#ffffff')); return outline(im)
def straw():   # 稻草：#fdbe53／#e38628，綁繩 #bd6c4a
    im, d = new()
    for x in range(4, 12): d.line((x, 2 + (x % 2), x, 14), fill=hx('#fdbe53' if x % 2 else '#e38628'))
    d.rectangle((4, 8, 11, 9), fill=hx('#bd6c4a')); d.point([(5, 9), (7, 9), (9, 9), (11, 9)], fill=hx('#763b36')); return outline(im)
def earring(ring, ring2, gem):   # 耳環：銀 #c0cbdc／#8b9bb4、金 #fdbe53／#e38628
    im, d = new(); d.ellipse((3, 1, 12, 11), outline=hx(ring), width=2); d.arc((3, 1, 12, 11), 20, 160, fill=hx(ring2), width=1)
    d.ellipse((6, 10, 9, 14), fill=hx(gem)); d.point([(7, 11)], fill=hx('#ffffff')); return outline(im)
def silk():   # 蜘蛛絲：一捲白絲 #ffffff／#c0cbdc
    im, d = new(); d.ellipse((2, 2, 13, 13), fill=hx('#ffffff')); d.arc((4, 4, 11, 11), 0, 300, fill=hx('#8b9bb4'))
    d.arc((6, 6, 9, 9), 90, 360, fill=hx('#8b9bb4')); d.chord((2, 2, 13, 13), 20, 160, fill=hx('#c0cbdc'))
    d.line((12, 10, 15, 14), fill=hx('#c0cbdc')); return outline(im)

def rock(lt, dk, hl):
    im, d = new(); d.polygon([(3, 7), (6, 3), (11, 4), (13, 9), (11, 13), (4, 13)], fill=hx(lt)); d.polygon([(4, 12), (11, 12), (13, 9), (12, 8), (8, 11)], fill=hx(dk))
    d.point([(6, 5), (7, 5)], fill=hx(hl)); return outline(im)
def cactus():
    im, d = new(); d.rounded_rectangle((4, 3, 11, 14), 3, fill=hx('#65a556')); d.line((7, 5, 7, 13), fill=hx('#479f4a'))
    for p in [(3, 6), (12, 8), (3, 11), (12, 4), (8, 2)]: d.point([p], fill=hx('#ffffff'))
    return outline(im)
def shell(lt, dk):   # 一段一段的殼
    im, d = new(); d.pieslice((1, 3, 14, 18), 180, 360, fill=hx(lt))
    for x in (4, 7, 10): d.line((x, 4, x - 1, 10), fill=hx(dk))
    d.rectangle((2, 10, 13, 10), fill=hx(dk)); return outline(im)
def bandage():
    im, d = new(); d.ellipse((2, 4, 10, 12), fill=hx('#f7c282')); d.ellipse((4, 6, 8, 10), fill=hx('#cf8254')); d.ellipse((5, 7, 7, 9), fill=hx('#f7c282'))
    d.polygon([(8, 10), (14, 12), (13, 14), (7, 12)], fill=hx('#f7c282')); d.line((10, 11, 12, 13), fill=hx('#e19a65')); return outline(im)
def feather(c1, c2):
    im, d = new(); d.polygon([(12, 2), (14, 4), (7, 12), (4, 12), (4, 10)], fill=hx(c1)); d.line((13, 3, 3, 13), fill=hx(c2)); d.point([(3, 14)], fill=hx(c2)); return outline(im)
def wing():
    im, d = new(); d.polygon([(2, 4), (8, 3), (14, 6), (12, 9), (10, 8), (8, 11), (6, 9), (3, 12)], fill=hx('#5a6988'))
    d.line((2, 4, 12, 8), fill=hx('#262b44')); d.point([(5, 5), (6, 5)], fill=hx('#8b9bb4')); return outline(im)
def core():
    im, d = new(); d.ellipse((2, 2, 13, 13), fill=hx('#8b9bb4')); d.ellipse((5, 5, 10, 10), fill=hx('#009adc')); d.ellipse((6, 6, 8, 8), fill=hx('#75e3ff'))
    d.arc((2, 2, 13, 13), 20, 160, fill=hx('#52607c')); d.point([(4, 4)], fill=hx('#ffffff')); return outline(im)
def ink():
    im, d = new(); d.rectangle((6, 2, 9, 4), fill=hx('#bd6c4a')); d.polygon([(5, 5), (10, 5), (12, 9), (12, 14), (3, 14), (3, 9)], fill=hx('#c0cbdc'))
    d.rectangle((4, 9, 11, 13), fill=hx('#262b44')); d.point([(4, 6), (4, 7)], fill=hx('#ffffff')); return outline(im)
def star():
    im, d = new(); d.polygon([(8, 1), (10, 6), (15, 7), (11, 10), (12, 15), (8, 12), (4, 15), (5, 10), (1, 7), (6, 6)], fill=hx('#f28462'))
    d.polygon([(8, 5), (9, 8), (7, 8)], fill=hx('#fcbc8f')); d.point([(5, 8), (11, 8), (8, 11)], fill=hx('#c34b35')); return outline(im)
def scale(c1, c2, c3):
    im, d = new(); d.pieslice((2, -4, 13, 14), 30, 150, fill=hx(c1)); d.ellipse((2, 0, 13, 14), fill=hx(c1)); d.arc((4, 3, 11, 12), 30, 150, fill=hx(c2))
    d.point([(5, 3), (6, 3)], fill=hx(c3)); return outline(im)
def crab():
    im, d = new(); d.chord((1, 4, 14, 16), 180, 360, fill=hx('#e84537')); d.rectangle((1, 10, 14, 11), fill=hx('#c34b35'))
    d.point([(5, 6), (6, 6)], fill=hx('#ff706d')); d.point([(9, 7), (11, 8)], fill=hx('#c34b35')); return outline(im)
def snow():
    im, d = new(); d.ellipse((2, 5, 10, 13), fill=hx('#e4edf9')); d.ellipse((7, 3, 14, 11), fill=hx('#ffffff')); d.ellipse((5, 9, 13, 14), fill=hx('#c0cbdc'))
    d.point([(9, 5)], fill=hx('#75e3ff')); return outline(im)
def pelt(lt, dk):
    im, d = new(); d.polygon([(3, 3), (12, 3), (14, 7), (12, 13), (8, 11), (3, 13), (1, 8)], fill=hx(lt))
    for p in [(5, 6), (9, 5), (7, 9), (11, 9)]: d.line((p[0], p[1], p[0] + 1, p[1] + 1), fill=hx(dk))
    return outline(im)
def tuft():
    im, d = new()
    for x, h_ in [(4, 4), (6, 2), (8, 3), (10, 2), (12, 5)]: d.line((8, 14, x, h_), fill=hx('#ffffff'), width=2)
    d.ellipse((5, 10, 11, 14), fill=hx('#e4edf9')); d.point([(7, 12)], fill=hx('#c0cbdc')); return outline(im)
def crystal(lt, md, dk):
    im, d = new(); d.polygon([(7, 1), (10, 6), (9, 14), (5, 14), (4, 6)], fill=hx(md)); d.polygon([(7, 1), (10, 6), (7, 14)], fill=hx(dk))
    d.polygon([(11, 7), (14, 10), (12, 14), (10, 14)], fill=hx(md)); d.point([(6, 4), (6, 5)], fill=hx(lt)); return outline(im)
def horn():
    im, d = new(); d.polygon([(4, 14), (9, 14), (10, 9), (12, 5), (13, 1), (9, 4), (6, 8)], fill=hx('#c34b35')); d.line((5, 13, 8, 13), fill=hx('#763b36'))
    d.point([(7, 9), (8, 7)], fill=hx('#ff706d')); return outline(im)
def eye():
    im, d = new(); d.ellipse((2, 2, 13, 13), fill=hx('#ffffff')); d.ellipse((5, 4, 11, 11), fill=hx('#9b4ca3')); d.ellipse((7, 6, 9, 9), fill=hx('#262b44'))
    d.line((3, 9, 5, 10), fill=hx('#e84537')); d.point([(8, 6)], fill=hx('#ffffff')); return outline(im)
def shard():
    im, d = new(); d.polygon([(3, 12), (6, 3), (13, 2), (11, 9), (6, 14)], fill=hx('#52607c')); d.polygon([(6, 3), (13, 2), (9, 6)], fill=hx('#8b9bb4'))
    d.line((4, 12, 10, 8), fill=hx('#262b44')); return outline(im)
def page():
    im, d = new(); d.polygon([(3, 2), (12, 2), (13, 13), (4, 14)], fill=hx('#9b4ca3')); d.polygon([(10, 2), (12, 2), (13, 5)], fill=hx('#d176d0'))
    for y in (5, 8, 11): d.line((5, y, 10, y), fill=hx('#262b44'))
    d.point([(11, 10)], fill=hx('#69ffd4')); return outline(im)
def ankh():
    im, d = new(); d.ellipse((5, 1, 10, 7), outline=hx('#fdbe53'), width=2); d.rectangle((2, 7, 13, 8), fill=hx('#fdbe53')); d.rectangle((7, 7, 8, 14), fill=hx('#fdbe53'))
    d.point([(2, 8), (13, 8), (7, 14)], fill=hx('#e38628')); d.point([(7, 3)], fill=hx('#009adc')); return outline(im)
def heart():
    im, d = new(); d.ellipse((2, 3, 8, 9), fill=hx('#43e1b3')); d.ellipse((7, 3, 13, 9), fill=hx('#43e1b3')); d.polygon([(2, 7), (13, 7), (8, 14)], fill=hx('#43e1b3'))
    d.polygon([(8, 6), (13, 7), (8, 14)], fill=hx('#25956a')); d.point([(4, 5), (5, 5)], fill=hx('#ffffff')); return outline(im)
def badge():
    im, d = new(); d.polygon([(2, 2), (13, 2), (13, 9), (8, 14), (2, 9)], fill=hx('#fdbe53')); d.polygon([(4, 4), (11, 4), (11, 8), (8, 11), (4, 8)], fill=hx('#262b44'))
    d.line((6, 6, 9, 6), fill=hx('#9b4ca3')); d.line((7, 5, 7, 8), fill=hx('#d176d0')); return outline(im)
def skull():
    im, d = new(); d.ellipse((2, 1, 13, 11), fill=hx('#e4edf9')); d.rectangle((5, 10, 10, 14), fill=hx('#e4edf9')); d.rectangle((4, 5, 6, 7), fill=hx('#3f2631')); d.rectangle((9, 5, 11, 7), fill=hx('#3f2631'))
    d.point([(7, 9), (8, 9)], fill=hx('#3f2631')); d.line((6, 12, 6, 14), fill=hx('#8b9bb4')); d.line((9, 12, 9, 14), fill=hx('#8b9bb4')); return outline(im)
def scroll(rib, rib2):   # 卷軸：羊皮紙卷（#f7c282／#eaa56c）＋綁帶顏色＝成功率
    im, d = new(); d.rectangle((3, 4, 12, 12), fill=hx('#f7c282')); d.ellipse((1, 3, 5, 13), fill=hx('#eaa56c')); d.ellipse((10, 3, 14, 13), fill=hx('#eaa56c'))
    d.ellipse((2, 6, 4, 10), fill=hx('#cf8254')); d.line((6, 6, 10, 6), fill=hx('#cf8254')); d.line((6, 10, 9, 10), fill=hx('#cf8254'))
    d.rectangle((7, 3, 8, 13), fill=hx(rib)); d.point([(7, 13), (8, 14)], fill=hx(rib2)); return outline(im)

# ---- v2（12/1 20:58 開發者「外圍粗線條、Q 版」）：拿掉 1 格細線，形狀圓胖、內部分界用外框色 ----
K = '#3f2631'
def tusk(lt, dk):
    im, d = new(); d.ellipse((1, 1, 15, 17), fill=hx(lt)); d.ellipse((5, -1, 17, 13), fill=(0, 0, 0, 0)); d.rectangle((0, 13, 16, 16), fill=(0, 0, 0, 0))
    d.rectangle((2, 10, 6, 12), fill=hx(dk)); d.point([(3, 6), (4, 4)], fill=hx('#ffffff')); return outline(im)
def straw():
    im, d = new(); d.polygon([(3, 2), (12, 2), (10, 8), (13, 14), (2, 14), (5, 8)], fill=hx('#fdbe53'))
    for x in (6, 9): d.line((x, 3, x, 13), fill=hx('#e38628'))
    d.rectangle((4, 7, 11, 9), fill=hx('#bd6c4a')); d.line((4, 8, 11, 8), fill=hx(K)); return outline(im)
def earring(ring, ring2, gem):
    im, d = new(); d.ellipse((3, 1, 12, 10), outline=hx(ring), width=3); d.arc((3, 1, 12, 10), 30, 150, fill=hx(ring2), width=1)
    d.rectangle((5, 10, 10, 14), fill=hx(gem)); d.point([(6, 11), (7, 11)], fill=hx('#ffffff')); return outline(im)
def silk():
    im, d = new(); d.rectangle((3, 2, 12, 4), fill=hx('#bd6c4a')); d.rectangle((3, 12, 12, 14), fill=hx('#bd6c4a'))
    d.rectangle((4, 5, 11, 11), fill=hx('#ffffff')); d.line((4, 7, 11, 7), fill=hx('#c0cbdc')); d.line((4, 9, 11, 9), fill=hx('#c0cbdc'))
    d.point([(5, 6)], fill=hx('#ffffff')); return outline(im)
def cactus():
    im, d = new(); d.rounded_rectangle((5, 2, 10, 14), 2, fill=hx('#65a556')); d.rounded_rectangle((1, 5, 4, 10), 1, fill=hx('#65a556')); d.rectangle((3, 9, 5, 10), fill=hx('#65a556'))
    d.rounded_rectangle((11, 4, 14, 8), 1, fill=hx('#65a556')); d.rectangle((10, 7, 12, 8), fill=hx('#65a556'))
    d.line((8, 4, 8, 13), fill=hx('#479f4a')); d.point([(6, 4), (6, 5)], fill=hx('#84c669')); return outline(im)
def bandage():
    im, d = new(); d.ellipse((1, 3, 11, 13), fill=hx('#f7c282')); d.ellipse((4, 6, 8, 10), fill=hx(K)); d.ellipse((5, 7, 7, 9), fill=hx('#cf8254'))
    d.rectangle((7, 10, 14, 13), fill=hx('#f7c282')); d.line((10, 10, 10, 13), fill=hx('#e19a65')); d.point([(3, 5), (4, 4)], fill=hx('#ffffff')); return outline(im)
def feather(c1, c2):
    im, d = new(); d.ellipse((3, 1, 14, 9), fill=hx(c1)); d.polygon([(3, 6), (12, 7), (5, 12)], fill=hx(c1))
    d.line((13, 3, 3, 12), fill=hx(c2), width=1); d.line((3, 12, 1, 14), fill=hx(K)); d.point([(9, 3), (10, 3)], fill=hx('#cf8254')); return outline(im)
def wing():
    im, d = new(); d.polygon([(1, 3), (9, 2), (14, 4), (14, 9), (12, 11), (10, 9), (8, 12), (6, 9), (3, 12), (2, 8)], fill=hx('#5a6988'))
    d.line((2, 4, 13, 5), fill=hx(K)); d.line((6, 4, 6, 9), fill=hx(K)); d.line((10, 5, 10, 8), fill=hx(K)); d.point([(3, 6), (4, 6)], fill=hx('#8b9bb4')); return outline(im)
def scale(c1, c2, c3):
    im, d = new(); d.pieslice((2, 0, 13, 22), 200, 340, fill=hx(c1)); d.ellipse((2, 2, 13, 14), fill=hx(c1))
    d.arc((4, 6, 11, 16), 200, 340, fill=hx(c2)); d.arc((4, 9, 11, 19), 200, 340, fill=hx(c2)); d.point([(5, 4), (6, 4), (5, 5)], fill=hx(c3)); return outline(im)
def crab():
    im, d = new(); d.chord((2, 4, 13, 16), 180, 360, fill=hx('#e84537')); d.rectangle((2, 10, 13, 11), fill=hx('#c34b35'))
    d.ellipse((0, 4, 3, 8), fill=hx('#e84537')); d.ellipse((12, 4, 15, 8), fill=hx('#e84537'))
    d.point([(6, 6), (7, 6)], fill=hx('#ff706d')); d.point([(9, 8), (10, 7)], fill=hx('#c34b35')); return outline(im)
def pelt(lt, dk):
    im, d = new(); d.rounded_rectangle((4, 3, 11, 13), 2, fill=hx(lt))
    for x, y in [(1, 2), (12, 2), (1, 11), (12, 11)]: d.rectangle((x, y, x + 2, y + 2), fill=hx(lt))
    d.line((7, 4, 7, 12), fill=hx(dk)); d.point([(5, 5), (6, 5)], fill=hx('#ffffff')); return outline(im)
def tuft():
    im, d = new(); d.ellipse((2, 6, 13, 14), fill=hx('#ffffff')); d.polygon([(3, 9), (4, 2), (7, 7), (8, 1), (10, 7), (12, 3), (12, 10)], fill=hx('#ffffff'))
    d.line((5, 11, 10, 11), fill=hx('#c0cbdc')); d.point([(6, 7), (9, 8)], fill=hx('#e4edf9')); return outline(im)
def horn():
    im, d = new(); d.polygon([(3, 14), (10, 14), (11, 9), (13, 5), (14, 1), (10, 3), (6, 7), (4, 10)], fill=hx('#c34b35'))
    d.rectangle((3, 12, 10, 14), fill=hx('#763b36')); d.point([(7, 8), (8, 7), (9, 6)], fill=hx('#ff706d')); return outline(im)
def ankh():
    im, d = new(); d.ellipse((4, 1, 11, 8), outline=hx('#fdbe53'), width=3); d.rectangle((2, 7, 13, 9), fill=hx('#fdbe53')); d.rectangle((6, 7, 9, 14), fill=hx('#fdbe53'))
    d.point([(7, 4), (8, 4)], fill=hx('#009adc')); d.line((7, 10, 7, 13), fill=hx('#e38628')); return outline(im)

# ---- v2 修：牙改用跟角一樣的彎形、耳環洞放大、鱗片簡化、羽毛改斜的長葉形 ----
def tusk(lt, dk, sh='#c0cbdc'):
    im, d = new(); d.polygon([(3, 14), (9, 14), (10, 9), (12, 5), (13, 1), (9, 3), (6, 7), (4, 10)], fill=hx(lt))
    d.polygon([(9, 14), (10, 9), (12, 5), (13, 1), (11, 7), (8, 11)], fill=hx(sh)); d.rectangle((3, 12, 9, 14), fill=hx(dk)); d.point([(6, 9), (7, 8)], fill=hx('#ffffff')); return outline(im)
def earring(ring, ring2, gem):
    im, d = new(); d.ellipse((2, 0, 13, 10), outline=hx(ring), width=2); d.arc((2, 0, 13, 10), 30, 150, fill=hx(ring2), width=1)
    d.rectangle((5, 10, 10, 14), fill=hx(gem)); d.point([(6, 11), (7, 11)], fill=hx('#ffffff')); return outline(im)
def scale(c1, c2, c3):
    im, d = new(); d.ellipse((2, 1, 13, 12), fill=hx(c1)); d.polygon([(2, 7), (13, 7), (8, 14)], fill=hx(c1))
    d.polygon([(8, 4), (13, 7), (8, 14)], fill=hx(c2)); d.point([(4, 4), (5, 3), (4, 5)], fill=hx(c3)); return outline(im)
def feather(c1, c2):
    im, d = new(); d.polygon([(14, 1), (13, 6), (9, 10), (5, 12), (4, 11), (5, 8), (8, 4)], fill=hx(c1))
    d.line((13, 2, 4, 11), fill=hx(c2)); d.line((4, 11, 1, 14), fill=hx(K)); d.point([(9, 3), (10, 3), (12, 2)], fill=hx('#cf8254')); return outline(im)

# ---- v2 再修：牙不要半邊陰影（像刀），改內側一條彎的陰影；鱗片加兩道鱗紋 ----
def tusk(lt, dk, sh='#c0cbdc'):
    im, d = new(); d.polygon([(2, 14), (9, 14), (10, 10), (12, 6), (13, 2), (12, 0), (9, 3), (6, 7), (3, 10)], fill=hx(lt))
    d.line((9, 13, 10, 9), fill=hx(sh)); d.line((10, 9, 12, 4), fill=hx(sh)); d.rectangle((2, 12, 9, 14), fill=hx(dk)); d.line((2, 12, 9, 12), fill=hx(K))
    d.point([(5, 9), (6, 8)], fill=hx('#ffffff') if lt != '#ffffff' else hx('#e4edf9')); return outline(im)
def scale(c1, c2, c3):
    im, d = new(); d.ellipse((2, 1, 13, 12), fill=hx(c1)); d.polygon([(2, 7), (13, 7), (8, 14)], fill=hx(c1))
    d.arc((3, 4, 12, 13), 20, 160, fill=hx(c2)); d.arc((4, 7, 11, 15), 25, 155, fill=hx(c2)); d.point([(4, 4), (5, 3), (4, 5)], fill=hx(c3)); return outline(im)

# ---- v2 第三次：牙用粗弧線（底粗尖細）像野豬的獠牙；鱗紋用外框色 ----
def tusk(lt, dk, sh='#c0cbdc'):
    im, d = new(); d.arc((1, 1, 19, 25), 185, 235, fill=hx(lt), width=5); d.arc((1, 1, 19, 25), 230, 275, fill=hx(lt), width=3)
    d.arc((3, 3, 17, 23), 200, 260, fill=hx(sh), width=1); d.rectangle((1, 11, 6, 14), fill=hx(dk)); d.line((1, 11, 6, 11), fill=hx(K)); return outline(im)
def scale(c1, c2, c3):
    im, d = new(); d.ellipse((2, 1, 13, 12), fill=hx(c1)); d.polygon([(2, 7), (13, 7), (8, 14)], fill=hx(c1))
    d.arc((4, 2, 11, 9), 30, 150, fill=hx(c2)); d.arc((4, 5, 11, 12), 30, 150, fill=hx(c2)); d.point([(4, 4), (5, 3)], fill=hx(c3)); return outline(im)

def scale(c1, c2, c3):   # 鱗片：一道 ∩ 的鱗紋（不要像笑臉）
    im, d = new(); d.ellipse((2, 1, 13, 12), fill=hx(c1)); d.polygon([(2, 7), (13, 7), (8, 14)], fill=hx(c1))
    d.arc((4, 6, 11, 14), 200, 340, fill=hx(c2)); d.polygon([(8, 9), (11, 9), (8, 13)], fill=hx(c2)); d.point([(4, 4), (5, 3), (4, 5)], fill=hx(c3)); return outline(im)

def scale(c1, c2, c3):   # 鱗片：三片疊在一起（屋瓦那樣），分界用外框色
    im, d = new()
    for b in [(1, 1, 8, 8), (7, 1, 14, 8)]: d.ellipse(b, fill=hx(c1)); d.arc(b, 20, 160, fill=hx(c2))
    d.ellipse((4, 6, 11, 14), fill=hx(c1)); d.arc((4, 6, 11, 14), 200, 340, fill=hx(K)); d.arc((4, 6, 11, 14), 30, 150, fill=hx(c2))
    d.point([(3, 3), (9, 3), (6, 9)], fill=hx(c3)); return outline(im)
def tint(im, mp):
    px = im.load()
    for y in range(16):
        for x in range(16):
            c = px[x, y]
            if c[3] and c[:3] in mp: px[x, y] = mp[c[:3]] + (255,)
    return im

ICONS = {
  'jelly': jelly(), 'honey': kenney('town', '07_10'), 'tusk': tusk('#ffffff', '#eaa56c'), 'straw': straw(),
  'spore': kenney('town', '02_05'), 'bark': kenney('town', '08_10'), 'earring': earring('#c0cbdc', '#8b9bb4', '#84c669'), 'silk': silk(),
  'gtusk': tusk('#fdbe53', '#bd6c4a', '#e38628'), 'gearring': earring('#fdbe53', '#e38628', '#e84537'),
  'cactus': cactus(), 'wormshell': shell('#f7c282', '#cf8254'), 'bandage': bandage(), 'vfeather': feather('#bd6c4a', '#763b36'),
  'rock': rock('#8b9bb4', '#5a6988', '#c0cbdc'), 'wing': wing(), 'pick': kenney('town', '09_07'), 'core': core(),
  'ink': ink(), 'star': star(), 'fscale': scale('#43e1b3', '#25956a', '#ffffff'), 'crab': crab(),
  'snow': snow(), 'pelt': pelt('#c0cbdc', '#8b9bb4'), 'tuft': tuft(), 'ice': crystal('#ffffff', '#75e3ff', '#009adc'),
  'horn': horn(), 'eye': eye(), 'shard': shard(), 'page': page(),
  'ankh': ankh(), 'lamp': kenney('town', '10_08'), 'kscale': scale('#fdbe53', '#e38628', '#ffffff'), 'heart': heart(), 'badge': badge(),
  'skull': skull(), 'abyss': crystal('#ff706d', '#e84537', '#9b4ca3'),
  'scroll100': scroll('#c0cbdc', '#8b9bb4'), 'scroll60': scroll('#009adc', '#262b44'), 'scroll10': scroll('#e84537', '#fdbe53'),
}
for k, im in ICONS.items(): im.save(f'{OUT}/{k}.png')
N = len(ICONS); sheet = Image.new('RGBA', (64 * 10, 64 * ((N + 9) // 10)), (255, 248, 232, 255))
for i, im in enumerate(ICONS.values()): sheet.alpha_composite(im.resize((64, 64), Image.NEAREST), ((i % 10) * 64, (i // 10) * 64))
sheet.save(f'{OUT}/_all.png'); print('ok', len(ICONS))
