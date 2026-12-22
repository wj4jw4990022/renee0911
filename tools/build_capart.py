# 王都六棟房子的圖 → js/capart.js（方絢 12/22「可以，六棟都用」）
# 用法：python3 tools/build_capart.py　圖放在 docs/草圖/AI模式房屋/王都/，照原大小、外框 2 格已經含在裡面
# 「空店面」（還沒租的分部）由分部那張改：窗戶不亮、花拿掉、一樓櫥窗釘上木板
import base64, io, json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, 'docs/草圖/AI模式房屋/王都')
SRC = {'castle': '1_王城', 'weapon': '2_大武具店', 'theater': '3_大劇院', 'auction': '4_拍賣場', 'arena': '5_大競技場', 'arena1': '5_大競技場_晚上', 'branch': '6_王都分部'}
def load(n): return Image.open(os.path.join(D, n + '.png')).convert('RGBA')
def empty(im):
    im = im.copy(); p = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = p[x, y]
            if not a: continue
            if r > 215 and g > 140 and r - b > 75: p[x, y] = (139, 155, 180, 255) if r + g + b > 520 else (90, 105, 136, 255)   # 暖黃的窗 → 暗的
    for y in range(36, 44):   # 花盆裡的花
        for x in range(10, 52):
            r, g, b, a = p[x, y]
            if (r > 150 and g < 90) or (g > r and g > b): p[x, y] = (116, 71, 42, 255)
    for y in range(63, 74):   # 櫥窗釘木板
        for x in range(12, 28):
            k = (y - 63) % 4; p[x, y] = [(200, 149, 98, 255), (168, 112, 63, 255), (168, 112, 63, 255), (74, 45, 40, 255)][k]
    for x, y in [(13, 64), (26, 64), (13, 68), (26, 68), (13, 72), (26, 72)]: p[x, y] = (232, 238, 246, 255)
    return im
P = {k: load(n) for k, n in SRC.items()}; P['branch2'] = empty(P['branch'])
def url(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
out = '// 自動產生的資料，不要手改（tools/build_capart.py）：王都六棟房子　§A2-5\nconst CAPART = {' + ',\n'.join(f'"{k}":[{im.width},{im.height},"{url(im)}"]' for k, im in P.items()) + '};\n'
open(os.path.join(R, 'js/capart.js'), 'w').write(out); P['branch2'].save(os.path.join(D, '6_王都分部_空店面.png'))
print('ok', {k: im.size for k, im in P.items()}, len(out))
