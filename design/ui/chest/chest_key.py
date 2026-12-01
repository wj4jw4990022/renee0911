# 草圖：寶箱、鑰匙改用 Kenney 圖（12/1 17:49 開發者「寶箱與鑰匙的圖示改成kenney 的」）
# 寶箱：kenney-tiny-dungeon 07_05／07_07 改色（design/ui/chest/icons，11/29 做好但遊戲沒用）；鑰匙：kenney-tiny-town 09_09（拿掉藍色底影）
import sys
from PIL import Image, ImageDraw, ImageFont
DW = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dw/design'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/kd'
def key(broken=False):
    im = Image.open(f'{DW}/assets/kenney-tiny-town/tiles/09_09.png').convert('RGBA'); px = im.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][:3] == (41, 122, 174): px[x, y] = (0, 0, 0, 0)   # 底下的藍色影子
    if broken:   # 斷掉的：顏色變暗、鑰匙柄中間一道裂痕
        for y in range(16):
            for x in range(16):
                c = px[x, y]
                if c[:3] == (192, 203, 220): px[x, y] = (150, 138, 116, 255)
                elif c[:3] == (139, 155, 180): px[x, y] = (110, 98, 80, 255)
        # 從鑰匙柄中間（x=9）折斷：右半截往右下錯開 1 格，兩邊斷口補外框
        out = Image.new('RGBA', (17, 16)); op = out.load(); O = (63, 38, 49, 255)
        for y in range(16):
            for x in range(16):
                if px[x, y][3] == 0 or x == 9: continue
                if x < 9: op[x, y] = O if x == 8 else px[x, y]
                elif y + 1 < 16: op[x + 1, y + 1] = O if x == 10 else px[x, y]
        return out.crop((0, 2, 17, 15))
    return im.crop((0, 2, 16, 14))
def chest(k, op=False): return Image.open(f'{DW}/ui/chest/icons/chest_{k}_{"open" if op else "closed"}.png').convert('RGBA')
if __name__ == '__main__':
    for b in (0, 1): key(b).save(f'{OUT}/key{"_broken" if b else ""}.png')
    F = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 22, index=2)
    Fs = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 17, index=2)
    import json, re
    s = Image.new('RGB', (760, 640), '#f3e3c0'); d = ImageDraw.Draw(s)
    def up(im, z): return im.resize((im.width * z, im.height * z), Image.NEAREST)
    def put(im, x, y): s.paste(im, (x, y), im)
    d.text((20, 15), '草圖：寶箱、鑰匙改用 Kenney 的圖', font=F, fill='#4a2e14')
    d.text((20, 60), '現在', font=F, fill='#7a5a3a'); d.text((400, 60), '改成 Kenney', font=F, fill='#c05a2a')
    old = Image.open(f'{OUT}/old.png').convert('RGBA'); put(old, 20, 100)
    y = 100
    for k, n in [('wood', '木箱'), ('silver', '銀箱'), ('gold', '金箱')]:
        put(up(chest(k), 3), 400, y); put(up(chest(k, True), 3), 470, y); d.text((540, y + 14), n + '（關／開）', font=Fs, fill='#4a2e14'); y += 62
    put(up(key(), 3), 400, y + 6); put(up(key(True), 3), 470, y + 6); d.text((540, y + 14), '鑰匙／斷掉的', font=Fs, fill='#4a2e14'); y += 62
    d.text((20, y + 20), '裝備頁倉庫一列（實際大小 ×2）', font=F, fill='#4a2e14'); y += 60
    row = Image.new('RGB', (720, 60), '#fff8e8'); rd = ImageDraw.Draw(row); rd.rectangle([0, 0, 719, 59], outline='#3b2616', width=3)
    row.paste(up(chest('silver'), 2), (12, 14), up(chest('silver'), 2)); rd.text((60, 8), '銀箱', font=F, fill='#3b2616'); rd.text((60, 34), '海岸・要 1 把鑰匙・成功率 80%', font=Fs, fill='#7a5a3a')
    rd.rectangle([600, 12, 700, 48], fill='#f2c14e', outline='#3b2616', width=3); rd.text((628, 16), '開箱', font=F, fill='#3b2616')
    s.paste(row, (20, y)); y += 75
    row = Image.new('RGB', (720, 50), '#fff8e8'); rd = ImageDraw.Draw(row); rd.rectangle([0, 0, 719, 49], outline='#3b2616', width=3)
    row.paste(up(key(), 2), (12, 13), up(key(), 2)); rd.text((52, 11), '鑰匙 ×3', font=F, fill='#3b2616')
    row.paste(up(key(True), 2), (220, 13), up(key(True), 2)); rd.text((260, 13), '斷掉的 ×1', font=Fs, fill='#3b2616')
    s.paste(row, (20, y)); y += 65
    d.text((20, y), '大地圖上的寶箱記號：原本是小咖啡色方塊 → 改成 Kenney 木箱（原大小）', font=Fs, fill='#4a2e14')
    s.crop((0, 0, 760, y + 40)).save(f'{OUT}/草圖_寶箱鑰匙_Kenney.png')
