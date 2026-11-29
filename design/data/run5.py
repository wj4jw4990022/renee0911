import random, json, sim5, sim4
from sim3 import hero, BR, gear, PW, ZN
R = random.Random(11)
import sys
def stats(lv, b):
    mat, job, fg = gear(lv); s = hero(b, lv, job, mat, fg); s['pw'] = PW(s, b); return s, job
out = {'mis': {}, 'boss': {}}
for lv, z in [(16, 3), (30, 6)]:
    for b in BR:
        s, job = stats(lv, b); row = {}
        for k in (1.0, 1.3, 1.6):
            n = 800; ok = li = he = nd = 0
            for _ in range(n):
                r = sim5.mission(s, b[1], b[0], z, R, job, k, 3)
                ok += r['ok']; li += bool(r['light']); he += bool(r['heavy']); nd += bool(r['nd'])
            row[k] = dict(p=ok / n, light=li / n, heavy=he / n, nd=nd / n)
        h = sim4.run(lv, z, b[1], N=800)
        row['hunt'] = h
        out['mis'][f'{lv}_{z}_{b[1]}'] = row
        print(lv, ZN[z][0], b[1], ' '.join('k%.1f %3.0f%%(傷%2.0f 重%2.0f)' % (k, row[k]['p']*100, row[k]['light']*100, row[k]['heavy']*100) for k in (1.0, 1.3, 1.6)), 'hunt G %.0f' % h['G'])
for lv in ([] if len(sys.argv)>1 else (16, 20, 24)):
    for b in BR:
        s, job = stats(lv, b); n = 500; w = 0
        for _ in range(n): w += sim5.boss_fight(s, b[1], b[0], R, job, 300)[0]
        out['boss'][f'{lv}_{b[1]}'] = w / n
    print('骸骨魔王 Lv', lv, ' '.join('%s %.0f%%' % (b[1], out['boss'][f'{lv}_{b[1]}'] * 100) for b in BR))
json.dump(out, open('run5.json', 'w'))
