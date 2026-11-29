# 11/29 18:00：Lv30 獵人、火毒、劍士被全面比下去 → 試調 Lv30 技能（都對每隻怪有效；Lv20 不受影響）
import sys, json
import sim6
from tune7 import patch
SP = "            special = False\n"
HAWK = "cmb = s['cmb'] + (10 if L30 and b == '獵人' else 0)"
EVA = "eva = s['eva'] + (40 if st['eva'] > 0 else 0)"
FIRE = "if special and L30 and b == '火毒' and cd5: m2 *= 5 if L45 else 3"
POI = "if mpois and mhp > 0: mhp -= cur['hp'] * .05"
WHIRL = "if L30 and b == '劍士' and cd5: sw *= 2"
V = {
 '獵人': {
   '原本：鷹眼 連擊 +10%': [],
   '鷹眼 連擊 +20%': [(HAWK, HAWK.replace('10 if', '20 if'))],
   '鷹眼 每次交手第一下必爆擊': [(HAWK, HAWK.replace('10 if', '0 if')), (SP, SP + "            if k == 1 and L30 and b == '獵人': cr = True\n")],
   '鷹眼 閃避 +10%（拉開距離）': [(HAWK, HAWK.replace('10 if', '0 if')), (EVA, EVA + " + (10 if L30 and b == '獵人' else 0)")],
 },
 '火毒': {
   '原本：爆炎 每 5 次交手 ×3': [],
   '爆炎 每 3 次交手 ×3': [(FIRE, FIRE.replace('cd5', 'cd3'))],
   '毒霧加強：三轉後每次交手扣怪 10%': [(POI, "if mpois and mhp > 0: mhp -= cur['hp'] * (.10 if L30 else .05)")],
   '爆炎 每 4 次交手 ×3＋毒 8%': [(FIRE, FIRE.replace('cd5', 'cd4')), (POI, "if mpois and mhp > 0: mhp -= cur['hp'] * (.08 if L30 else .05)")],
 },
 '劍士': {
   '原本：旋風斬 每 5 次交手揮擊 ×2': [],
   '旋風斬 每 3 次交手揮擊 ×2': [(WHIRL, WHIRL.replace('cd5', 'cd3'))],
   '旋風斬 每次交手多揮 1 下': [(WHIRL, "if L30 and b == '劍士': sw += 1")],
 },
}
if __name__ != "__main__": V = {}
N = int(sys.argv[1]) if __name__ == "__main__" and len(sys.argv) > 1 else 600
out = {}
for bn, vs in V.items():
    for name, reps in vs.items():
        sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
        for lv, z in [(30, 6)]:
            r = {(ro, n): sim6.avg(lv, z, bn, ro, n, N, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
            m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
            out[f'{bn}|{name}|{lv}'] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)])
            print(bn, name, lv, '主力 %.0f 躺%.1f  藝人 %.0f 躺%.1f  打怪 %.0f 任務 %.0f' % (m['G'], m['bed'], a['G'], a['bed'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open('tune10.json', 'w'), ensure_ascii=False)
