# 槍兵：突刺「第一下 ×1.5」＋拿掉分支血量 +15%（給他一個弱點：沒盾、雙手拿槍，比騎士不耐打）
import sys, json
import sim6
from sim3 import PW
from tune8 import T, KB, patch
S0 = sim6.S
def S_nohp(lv, bn):
    s, b, job = S0(lv, bn)
    if bn == '槍兵' and job: s = dict(s); s['hp'] /= 1.15; s['pw'] = PW(s, b)
    return s, b, job
V = {'突刺×1.5＋血量加成拿掉': (T, True), '突刺×1.5＋血量拿掉＋擊退 8%': (T + [KB], True)}
out = {}
for QX in (2.5, 2.2):
    sim6.QX = QX
    for name, (reps, nohp) in V.items():
        sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps); sim6.S = S_nohp if nohp else S0
        for lv, z in [(20, 4), (30, 6)]:
            r = {(ro, n): sim6.avg(lv, z, '槍兵', ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
            m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
            out[f'{QX}|{name}|{lv}'] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)])
            print(QX, name, lv, '主力 %.0f 躺%.1f  藝人 %.0f 躺%.1f  打怪 %.0f 任務 %.0f' % (m['G'], m['bed'], a['G'], a['bed'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open('tune9.json', 'w'), ensure_ascii=False)
