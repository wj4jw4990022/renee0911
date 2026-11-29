# 技能名稱放哪（三選一）草圖：用 shoot2.py 的 v10～v12
import sys
from PIL import Image, ImageDraw, ImageFont
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/sketch2/'
OUTF = sys.argv[2] if len(sys.argv) > 2 else SRC + '草圖_技能名稱位置.png'
FONT = __file__.rsplit('/', 1)[0] + '/../../rooms/cubic11.ttf'
F = {k: ImageFont.truetype(FONT, v) for k, v in {'t': 40, 'h': 32, 's': 24}.items()}
BG, TXT, MU = (245, 230, 205), (59, 38, 22), (125, 95, 70)
hx, hy = map(float, open(SRC + 'pos.txt').read().split())
P = [(10, 'A｜勇者腳下（建議）', ['血條下面跳黃框約 1 秒。離打鬥最近，', '上面的名字牌、數字都不會被擋到。']),
     (11, 'B｜左下角狀態框', ['「在草原打史萊姆」那格暫時變成黃底技能名。', '地圖最乾淨，但離勇者遠、容易沒注意到。']),
     (12, 'C｜戰鬥區上方橫條', ['整條半透明橫幅。最醒目，但每幾次交手就跳，', '會一直蓋住畫面，比較適合魔王的大招。'])]
rows = []
for v, t, ds in P:
    im = Image.open(SRC + f'v{v}.png').convert('RGB').crop((0, int((hy - 140) * 3), 1179, int((hy + 110) * 3)))
    rows.append((t, ds, im.resize((786, im.height * 2 // 3), Image.LANCZOS)))
W = 826; H = 160 + sum(r[2].height + 150 for r in rows)
out = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(out); y = 24
d.text((20, y), '技能名稱放哪', font=F['t'], fill=TXT); y += 56
d.text((20, y), '例：戰士「重擊」。三種位置都在手機實際比例截圖上畫。', font=F['s'], fill=MU); y += 56
for t, ds, im in rows:
    d.text((20, y), t, font=F['h'], fill=TXT); y += 44
    for ln in ds: d.text((20, y), ln, font=F['s'], fill=MU); y += 32
    y += 8; d.rectangle((17, y - 3, 22 + im.width, y + im.height + 2), outline=TXT, width=3); out.paste(im, (20, y)); y += im.height + 30
out.crop((0, 0, W, y)).save(OUTF); print(OUTF)
