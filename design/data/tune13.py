# 魔王城任務打折（0.85）＋三個分支的 Lv30 技能調整，10 分支一起看
import json, sys, sim6
from sim3 import BR, ZN
from tune7 import patch
from tune10 import SP, HAWK, FIRE, POI, WHIRL
QF = float(sys.argv[1]) if len(sys.argv) > 1 else .85
sim6.ZN = [list(z) for z in ZN]; sim6.ZN[6][3] = ZN[6][3] * QF
BASE = [(HAWK, HAWK.replace('10 if', '20 if')), (WHIRL, WHIRL.replace('cd5', 'cd3'))]
FA = [(FIRE, "if special and L30 and b == '火毒' and cd3: m2 *= 5"), (POI, "if mpois and mhp > 0: mhp -= cur['hp'] * (.10 if L30 else .05)")]
FB = [("        if SK and cls == '法師' and cd4: dmg(1.5, crit=False)\n", "        if SK and cls == '法師' and cd4: dmg(1.5, crit=False)\n        if L30 and b == '火毒' and cur is not None: dmg(.8)\n")]
out = {}
for vn, reps in [('不改技能', []), ('獵人＋劍士', BASE), ('＋火毒A', BASE + FA), ('＋火毒B', BASE + FB)]:
    sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
    names = [x[1] for x in BR] if vn in ('不改技能', '獵人＋劍士') else ['火毒']
    for b in names:
        r = {(ro, n): sim6.avg(30, 6, b, ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
        m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
        mr = [k for k, v in r.items() if v is m][0]
        out[f'{vn}|{b}'] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)], mainr=list(mr))
        print(QF, vn, b, '主力 %.0f %s 躺%.1f | 藝人 %.0f 躺%.1f | 打怪 %.0f 任務 %.0f' % (m['G'], mr, m['bed'], a['G'], a['bed'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open(f'tune13_{QF}.json', 'w'), ensure_ascii=False)
