# 槍兵 Lv30 太全能：突刺改「第一下 ×1.5」後，再試調 Lv30 技能「龍之咆哮」、擊退、破甲（都對每隻怪有效）
import sys, json
import sim6
from tune7 import patch, OLD, SP
T = [(OLD, '0'), (SP, SP + "            if k == 1 and first and b == '槍兵' and L15: m2 *= 1.5\n")]
ROAR = ("if L30 and b == '槍兵' and cd5: st['nocounter'] = 2", "if L30 and b == '槍兵' and cd5: st['nocounter'] = 1")
KB = ("(b == '槍兵' and R.random() < .15)", "(b == '槍兵' and R.random() < .08)")
PIERCE = (".5 if (b == '槍兵' and job >= 2)", ".75 if (b == '槍兵' and job >= 2)")
V = {'突刺×1.5': T, '＋咆哮 1 次': T + [ROAR], '＋擊退 8%': T + [KB], '＋破甲減半→1/4': T + [PIERCE], '＋咆哮 1 次＋擊退 8%': T + [ROAR, KB]}
if __name__ != "__main__": V = {}
out = {}
for QX in (2.5, 2.2):
    sim6.QX = QX
    for name, reps in V.items():
        sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
        for lv, z in [(20, 4), (30, 6)]:
            r = {(ro, n): sim6.avg(lv, z, '槍兵', ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
            m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
            out[f'{QX}|{name}|{lv}'] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)])
            print(QX, name, lv, '主力 %.0f 躺%.1f  藝人 %.0f  打怪 %.0f 任務 %.0f' % (m['G'], m['bed'], a['G'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open('tune8.json', 'w'), ensure_ascii=False)
