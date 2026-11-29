# 試調槍兵：把 sim4、sim5 的槍兵規則換掉後重跑第五輪的數字
import sys, types, random, json
import sim6
def patch(mod, reps):
    src = open(mod + '.py').read()
    for a, b in reps: assert a in src, a; src = src.replace(a, b)
    m = types.ModuleType(mod); m.__file__ = mod + '.py'; exec(compile(src, mod + '.py', 'exec'), m.__dict__); return m
V = {
 '原本': [],
 '突刺只多1下': [("(1 if first and b == '槍兵' and L15 else 0)", "0")],
 '咆哮1次＋擊退10%': [("if L30 and b == '槍兵' and cd5: st['nocounter'] = 2", "if L30 and b == '槍兵' and cd5: st['nocounter'] = 1"), ("(b == '槍兵' and R.random() < .15)", "(b == '槍兵' and R.random() < .10)")],
 '突刺只多1下＋咆哮1次': [("(1 if first and b == '槍兵' and L15 else 0)", "0"), ("if L30 and b == '槍兵' and cd5: st['nocounter'] = 2", "if L30 and b == '槍兵' and cd5: st['nocounter'] = 1")],
}
N = int(sys.argv[1]) if len(sys.argv) > 1 else 400
out = {}
for name, reps in V.items():
    sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
    for lv, z in [(20, 4), (30, 6)]:
        for route, nom in [('hunt', None), ('quest', None), ('quest', 'take'), ('hunt', 'take')]:
            k = f'{name}|{lv}|{route}|{nom}'; out[k] = sim6.avg(lv, z, '槍兵', route, nom, N, 99)
            print(k, '%.0f 躺%.1f' % (out[k]['G'], out[k]['bed']))
json.dump(out, open('tune6.json', 'w'), ensure_ascii=False)
