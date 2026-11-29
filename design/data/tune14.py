# 弩手 Lv30 也被比下去（0.85 版）→ 試「穿甲箭」加料
import json, sim6
from sim3 import ZN
from tune7 import patch
from tune10 import SP
sim6.ZN = [list(z) for z in ZN]; sim6.ZN[6][3] = ZN[6][3] * .85
AIM = "if special and L15 and b == '弩手' and cd4: cr = True; m2 *= (4 / s['crd']) if L45 else 1"
V = {'穿甲箭＋爆擊 +10%': [(SP, SP + "            if L30 and b == '弩手' and cr is None and R.random() < .10: cr = True\n")],
     '穿甲箭＋瞄準變每 2 次交手': [(AIM, AIM.replace("and cd4", "and (cd4 or (L30 and i % 2 == 1))"))]}
out = {}
for vn, reps in V.items():
    sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
    r = {(ro, n): sim6.avg(30, 6, '弩手', ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
    m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
    out[vn] = dict(main=m, art=a); print(vn, '主力 %.0f 躺%.1f | 藝人 %.0f 躺%.1f' % (m['G'], m['bed'], a['G'], a['bed']), flush=True)
json.dump(out, open('tune14.json', 'w'), ensure_ascii=False)
