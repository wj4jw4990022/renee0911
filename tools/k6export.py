# 重跑後要再跑 tools/item_icons.py（§K6-5 Q 版的圖是那支換進來的）
import base64, io, json
from PIL import Image
def src(p, stop): t = open(p, encoding='utf-8').read(); return t[:t.index(stop)] if stop else t
G = {}
exec(src('/home/claude/k4p/k6rare.py', 'from PIL import ImageDraw'), G)
P = {}; exec(src('/home/claude/k4p/k6proc6.py', 'INK=(63,38,49)'), P)
M = {}; exec(src('/home/claude/k4p/k6misc.py', 'INK=(63,38,49)'), M)
cen = G['center']
def uri(im): b = io.BytesIO(); cen(im).save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
out, names = {}, {}
for z, row in enumerate(G['ROWS']):
    for i, (cn, ck, rn, rk) in enumerate(row):
        if ck == '新': out[f'{z}_{i}'] = uri(G['mk'](cn))
        out[f'r{z}_{i}'] = uri(G['old'](rk) if rk else G['mk'](rn))
        names[f'{z}_{i}'] = cn; names[f'r{z}_{i}'] = rn
for z in range(7):
    out[f'g{z}_0'] = uri(G['mat'](z, 'a')); out[f'g{z}_1'] = uri(G['herb'](z)); names[f'g{z}_0'] = G['MATN'][z]; names[f'g{z}_1'] = G['HERBN'][z]
    out[f'p{z}'] = uri(P['ing'](z)); names[f'p{z}'] = P['INGN'][z]
for j in range(6): out[f'l{j}'] = uri(P['lea'](j)); names[f'l{j}'] = P['LEA'][j][0]
for k, n in [('cube', '方塊'), ('pack', '素材包'), ('order', '商會採購單'), ('coin', '古金幣袋')]: out[k] = uri(M['mk2'](n)); names[k] = n
json.dump({'img': out, 'n': names}, open('/home/claude/iconout/k6.json', 'w'), ensure_ascii=False)
print(len(out)); print(names)
