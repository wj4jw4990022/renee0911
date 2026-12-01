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
            if px[x, y][3] == 0 and any(0 <= x+dx < 16 and 0 <= y+dy < 16 and px[x+dx, y+dy][3] and px[x+dx, y+dy] != INK for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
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

ICONS = {
  'jelly': jelly(), 'honey': kenney('town', '07_10'), 'tusk': tusk('#fcbc8f', '#eaa56c'), 'straw': straw(),
  'spore': kenney('town', '02_05'), 'bark': kenney('town', '08_10'), 'earring': earring('#c0cbdc', '#8b9bb4', '#84c669'), 'silk': silk(),
  'gtusk': tusk('#fdbe53', '#e38628'), 'gearring': earring('#fdbe53', '#e38628', '#e84537'),
}
for k, im in ICONS.items(): im.save(f'{OUT}/{k}.png')
sheet = Image.new('RGBA', (64 * len(ICONS), 64), (255, 248, 232, 255))
for i, im in enumerate(ICONS.values()): sheet.alpha_composite(im.resize((64, 64), Image.NEAREST), (i * 64, 0))
sheet.save(f'{OUT}/_all.png'); print('ok', len(ICONS))
