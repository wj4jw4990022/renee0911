# 把 shoot2.py 的截圖拼成草圖（手機 2 倍大）
import sys
from PIL import Image, ImageDraw, ImageFont
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/sketch2/'
OUTF = sys.argv[2] if len(sys.argv) > 2 else SRC + '草圖_傷害數字_新版.png'
FONT = __file__.rsplit('/', 1)[0] + '/../../rooms/cubic11.ttf'
F = {k: ImageFont.truetype(FONT, v) for k, v in {'t': 40, 'h': 32, 's': 24}.items()}
BG, TXT, MU, LINE = (245, 230, 205), (59, 38, 22), (125, 95, 70), (59, 38, 22)
hx, hy = map(float, open(SRC + 'pos.txt').read().split())
DS = 3; K = 2 / DS                      # 截圖 3 倍 → 草圖 2 倍
top, bot = hy - 112, hy + 28            # CSS px
P = [(1, '打中', '白色數字＋怪物頭上血條（白色那段是剛被打掉的）'),
     (2, '連擊', '連續跳兩個數字，前一個往上飄、變淡'),
     (3, '爆擊', '黃色大一點的數字＋小字「會心！」'),
     (4, '被打', '紅色數字；防禦高時只是數字變小，不另外標'),
     (5, '閃避', '「閃！」，不跳數字'),
     (6, '格擋', '淺藍「擋！」＋很小的淺藍數字（只扣一點）'),
     (7, '回復', '打倒一隻後綠色 +數字＋綠色小星星'),
     (8, '技能', '頭上黃框跳技能名稱（約 1 秒）＋簡單特效，例：戰士「重擊」')]
W = int(393 * 2) + 40; ph = int((bot - top) * 2)
rows = []
for v, t, d in P:
    im = Image.open(SRC + f'v{v}.png').convert('RGB').crop((0, int(top * DS), 393 * DS, int(bot * DS)))
    rows.append((t, d, im.resize((393 * 2, ph), Image.LANCZOS)))
full = Image.open(SRC + 'v9.png').convert('RGB'); fw = 393; fh = int(full.height * fw / full.width); full = full.resize((fw, fh), Image.LANCZOS)
H = 150 + len(rows) * (ph + 110) + fh + 160
out = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(out)
y = 24
d.text((20, y), '傷害數字（新版・做法 1）', font=F['t'], fill=TXT); y += 56
for ln in ['兩邊都顯示數字＋怪物頭上血條；九種能力各自的樣子。', '3 倍速只顯示被打的數字；設定頁「特效」可以關。']:
    d.text((20, y), ln, font=F['s'], fill=MU); y += 34
y += 20
for t, dsc, im in rows:
    d.text((20, y), t, font=F['h'], fill=TXT); d.text((20, y + 42), dsc, font=F['s'], fill=MU); y += 82
    d.rectangle((17, y - 3, 20 + im.width + 2, y + im.height + 2), outline=LINE, width=3); out.paste(im, (20, y)); y += im.height + 28
d.text((20, y), '手機實際大小（393 寬）：打中＋被打同時出現', font=F['h'], fill=TXT); y += 50
d.rectangle((17, y - 3, 20 + fw + 2, y + fh + 2), outline=LINE, width=3); out.paste(full, (20, y)); y += fh + 30
out = out.crop((0, 0, W, y)); out.save(OUTF); print(OUTF, out.size)
