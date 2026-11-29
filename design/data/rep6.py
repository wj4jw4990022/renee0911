# 第五輪定案版（11/29 17:57）：整理 sim6.json＋骸骨魔王成功率
import json, random, sim5
from sim3 import BR
from sim6 import S
d = json.load(open('sim6.json')); B = [b[1] for b in BR]
res = {}
for lv in (20, 30, 45):
    M = {}; A = {}
    for b in B:
        g = lambda r, n: d[f'{lv}_{b}_{r}_{n}']
        M[b] = max([(g(r, n)['G'], r, n, g(r, n)) for r in ('hunt', 'quest') for n in ('None', 'take')], key=lambda x: x[0])
        A[b] = max([(g(r, 'None')['G'], r, 'None', g(r, 'None')) for r in ('hunt', 'quest')], key=lambda x: x[0])
    cs = sorted([(M[m][0] + A[a][0], m, a) for m in B for a in B], reverse=True)
    res[lv] = dict(M={b: [M[b][0], M[b][1], M[b][2], M[b][3]['bed'], d[f'{lv}_{b}_hunt_None']['G'], d[f'{lv}_{b}_quest_None']['G']] for b in B},
                   A={b: [A[b][0], A[b][1], A[b][3]['bed']] for b in B}, combos=[[round(c[0]), c[1], c[2]] for c in cs])
R = random.Random(5); boss = {}
for lv in (20, 24):
    for b in B:
        s, bb, job = S(lv, b); w = sum(sim5.boss_fight(s, b if job else bb[0], bb[0], R, job, 300)[0] for _ in range(500))
        boss[f'{lv}_{b}'] = w / 500
res['boss'] = boss
json.dump(res, open('rep6.json', 'w'), ensure_ascii=False)
for lv in (20, 30, 45):
    print('== Lv', lv)
    for b in B: m = res[lv]['M'][b]; a = res[lv]['A'][b]; print(f' {b} 主力 {m[0]:.0f}（{m[1]}/{m[2]}）躺{m[3]:.1f} 打怪{m[4]:.0f} 任務{m[5]:.0f} | 藝人 {a[0]:.0f} {a[1]} 躺{a[2]:.1f}')
    c = res[lv]['combos']; L = [(x[1], x[2]) for x in c]
    print(' top', c[:5], ' bottom', c[-3:])
    for p in [('獵人', '騎士'), ('騎士', '刺客'), ('槍兵', '槍兵')]: print(' ', p, L.index(p) + 1)
print({k: round(v * 100) for k, v in boss.items()})
