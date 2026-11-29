# 草圖：勇者名字放腳下（shoot3.py 的截圖）＋對照原本（shoot2.py 的 v9）
import sys
from PIL import Image, ImageDraw, ImageFont
A = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/sketch3/'
B = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/sketch2/'
OUTF = A + (sys.argv[3] if len(sys.argv) > 3 else '草圖_勇者名字放腳下.png')
FONT = __file__.rsplit('/', 1)[0] + '/../../rooms/cubic11.ttf'
F = {k: ImageFont.truetype(FONT, v) for k, v in {'t': 40, 'h': 32, 's': 24}.items()}
BG, TXT, MU, LINE = (245, 230, 205), (59, 38, 22), (125, 95, 70), (59, 38, 22)
def crop(src, f):
    hx, hy = map(float, open(src + 'pos.txt').read().split())
    im = Image.open(src + f).convert('RGB').crop((0, int((hy - 112) * 3), 393 * 3, int((hy + 44) * 3)))
    return im.resize((786, int(im.height * 2 / 3)), Image.LANCZOS)
P = [('原本：名字在頭上', '頭上要放名字、數字、技能框、說話泡泡，會擠', crop(B, 'v9.png')),
     ('改成：名字在腳下（血條下面）', '頭上空出來；名字和血條在一起，一眼看出是誰的血', crop(A, 'v9.png')),
     ('技能＋爆擊', '技能黃框貼在頭頂，不會再壓到名字', crop(A, 'v10.png')),
     ('說話', '說話泡泡也直接貼在頭頂', crop(A, 'bub.png'))]
full = Image.open(A + 'v10.png').convert('RGB'); fw = 393; fh = int(full.height * fw / full.width); full = full.resize((fw, fh), Image.LANCZOS)
W = 786 + 40
out = Image.new('RGB', (W, 6000), BG); d = ImageDraw.Draw(out); y = 24
d.text((20, y), '勇者名字放腳下', font=F['t'], fill=TXT); y += 56
for ln in ['打怪時在血條下面；不打怪時直接在腳下。', '村子裡、旗下藝人、隊友都用同一個規則。']:
    d.text((20, y), ln, font=F['s'], fill=MU); y += 34
y += 20
for t, dsc, im in P:
    d.text((20, y), t, font=F['h'], fill=TXT); d.text((20, y + 42), dsc, font=F['s'], fill=MU); y += 82
    d.rectangle((17, y - 3, 20 + im.width + 2, y + im.height + 2), outline=LINE, width=3); out.paste(im, (20, y)); y += im.height + 28
d.text((20, y), '手機實際大小（393 寬）', font=F['h'], fill=TXT); y += 50
d.rectangle((17, y - 3, 20 + fw + 2, y + fh + 2), outline=LINE, width=3); out.paste(full, (20, y)); y += fh + 30
out.crop((0, 0, W, y)).save(OUTF); print(OUTF)
