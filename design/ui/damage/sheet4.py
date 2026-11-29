# 草圖：爆擊數字（18:43 開發者：不用「會心」，黃字紅框、比普通大一點）
import sys
from PIL import Image, ImageDraw, ImageFont
A = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/sketch3/'
OUTF = A + '草圖_爆擊數字.png'
FONT = __file__.rsplit('/', 1)[0] + '/../../rooms/cubic11.ttf'
F = {k: ImageFont.truetype(FONT, v) for k, v in {'t': 40, 'h': 32, 's': 24}.items()}
BG, TXT, MU, LINE = (245, 230, 205), (59, 38, 22), (125, 95, 70), (59, 38, 22)
hx, hy = map(float, open(A + 'pos.txt').read().split())
def crop(f):
    im = Image.open(A + f).convert('RGB').crop((0, int((hy - 112) * 3), 393 * 3, int((hy + 44) * 3)))
    return im.resize((786, int(im.height * 2 / 3)), Image.LANCZOS)
P = [('普通攻擊', '白字深色框（24）', crop('v12.png')),
     ('爆擊', '黃字紅框、大一點（32），不寫「會心」', crop('v11.png')),
     ('技能＋爆擊', '技能黃框在勇者頭頂，爆擊數字在怪物頭上', crop('v13.png'))]
full = Image.open(A + 'v13.png').convert('RGB'); fw = 393; fh = int(full.height * fw / full.width); full = full.resize((fw, fh), Image.LANCZOS)
W = 826; out = Image.new('RGB', (W, 4000), BG); d = ImageDraw.Draw(out); y = 24
d.text((20, y), '爆擊數字（改）', font=F['t'], fill=TXT); y += 76
for t, dsc, im in P:
    d.text((20, y), t, font=F['h'], fill=TXT); d.text((20, y + 42), dsc, font=F['s'], fill=MU); y += 82
    d.rectangle((17, y - 3, 20 + im.width + 2, y + im.height + 2), outline=LINE, width=3); out.paste(im, (20, y)); y += im.height + 28
d.text((20, y), '手機實際大小（393 寬）', font=F['h'], fill=TXT); y += 50
d.rectangle((17, y - 3, 20 + fw + 2, y + fh + 2), outline=LINE, width=3); out.paste(full, (20, y)); y += fh + 30
out.crop((0, 0, W, y)).save(OUTF); print(OUTF)
