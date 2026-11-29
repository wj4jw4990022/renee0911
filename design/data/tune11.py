# tune10 第二批：獵人、火毒、劍士再試
import sys, json
import sim6
from tune7 import patch
from tune10 import SP, HAWK, EVA, FIRE, POI, WHIRL
V = {
 '獵人': {
   '鷹眼 連擊 +30%': [(HAWK, HAWK.replace('10 if', '30 if'))],
   '鷹眼 連擊 +20%＋閃避 +5%': [(HAWK, HAWK.replace('10 if', '20 if')), (EVA, EVA + " + (5 if L30 and b == '獵人' else 0)")],
 },
 '火毒': {
   '毒會傳給下一隻': [("G += g; E += cur['exp'] * RM; hp = min(H, hp + H * s['reg'] / 100); cur = None; mpois = False", "G += g; E += cur['exp'] * RM; hp = min(H, hp + H * s['reg'] / 100); cur = None; mpois = mpois and L30 and b == '火毒'")],
   '爆炎 每 3 次交手 ×5': [(FIRE, "if special and L30 and b == '火毒' and cd3: m2 *= 5")],
   '毒會傳給下一隻＋爆炎 每 4 次': [("G += g; E += cur['exp'] * RM; hp = min(H, hp + H * s['reg'] / 100); cur = None; mpois = False", "G += g; E += cur['exp'] * RM; hp = min(H, hp + H * s['reg'] / 100); cur = None; mpois = mpois and L30 and b == '火毒'"), (FIRE, FIRE.replace('cd5', 'cd4'))],
 },
 '劍士': {
   '旋風斬 每 4 次交手揮擊 ×2': [(WHIRL, WHIRL.replace('cd5', 'cd4'))],
   '旋風斬 每 2 次交手多揮 1 下': [(WHIRL, "if L30 and b == '劍士' and i % 2 == 1: sw += 1")],
 },
}
out = {}
for bn, vs in V.items():
    for name, reps in vs.items():
        sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
        r = {(ro, n): sim6.avg(30, 6, bn, ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
        m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
        out[f'{bn}|{name}|30'] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)])
        print(bn, name, '主力 %.0f 躺%.1f  藝人 %.0f 躺%.1f  打怪 %.0f 任務 %.0f' % (m['G'], m['bed'], a['G'], a['bed'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open('tune11.json', 'w'), ensure_ascii=False)
