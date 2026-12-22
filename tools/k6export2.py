# 藥水（小＝Kenney 09_07/06/08；中、大＝potion.py 的畫法）、禮物（shop.py）、鑰匙（Kenney Tiny Town 09_09）
# 重跑後要再跑 tools/item_icons.py（§K6-5 Q 版的圖是那支換進來的）
import base64, io, json
from PIL import Image
hx = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
eq = open('/home/claude/k4p/equip.py', encoding='utf-8').read(); G = {'Image':Image, 'hx':hx}
exec(eq[eq.index("# 寶物圖示"):eq.index("def _clover")], G)
po = open('/home/claude/k4p/potion.py', encoding='utf-8').read(); exec(po[po.index("KC={"):po.index("STOCK=")], G)
sh = open('/home/claude/k4p/shop.py', encoding='utf-8').read(); exec(sh[sh.index("def _gift"):sh.index("KTT=")], G)
def uri(im): b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
out = {}
for k, t in [('h', '血量'), ('s', '體力'), ('m', '魔力')]:
    out['pot_' + k + '0'] = uri(Image.open({'h':'/home/claude/kt/d09_07.png', 's':'/home/claude/kt/d09_06.png', 'm':'/home/claude/kt/d09_08.png'}[k]).convert('RGBA'))
    out['pot_' + k + '1'] = uri(G['pot'](t, '中', 16)); out['pot_' + k + '2'] = uri(G['pot'](t, '大', 16))
for k, f in [('cake', '_gift'), ('flower', '_flower'), ('bento', '_bento')]: out['gift_' + k] = uri(G['_icon'](G[f]))
out['key'] = uri(Image.open('/home/claude/kt/t09_09.png').convert('RGBA'))
json.dump(out, open('/home/claude/iconout/k6b.json', 'w')); print(len(out))
