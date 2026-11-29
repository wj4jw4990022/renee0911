# 試調槍兵「突刺」（11/29 17:53 開發者：太全能就改技能效果，每隻怪都要能用）
# 先出手（槍兵本身）保留：每次交手第一下多揮 1 下；只換 Lv15 技能「突刺」的效果。
import sys, types, json
import sim6
def patch(mod, reps):
    src = open(mod + '.py').read()
    for a, b in reps: assert a in src, (mod, a); src = src.replace(a, b)
    m = types.ModuleType(mod); exec(compile(src, mod + '.py', 'exec'), m.__dict__); return m
OLD = "(1 if first and b == '槍兵' and L15 else 0)"
SP = "            special = False\n"
V = {
 '原本：先出手變 2 下': [],
 '第一下傷害 ×1.5': [(OLD, '0'), (SP, SP + "            if k == 1 and first and b == '槍兵' and L15: m2 *= 1.5\n")],
 '第一下必爆擊': [(OLD, '0'), (SP, SP + "            if k == 1 and first and b == '槍兵' and L15: cr = True\n")],
 '第一下讓怪這次不能回擊': [(OLD, '0'), (SP, SP + "            if k == 1 and first and b == '槍兵' and L15: st['nocounter'] = max(st['nocounter'], 1)\n")],
}
if __name__ != "__main__": V = {}
N = int(sys.argv[1]) if __name__ == "__main__" and len(sys.argv) > 1 else 600
out = {}
for name, reps in V.items():
    sim6.sim4 = patch('sim4', reps); sim6.sim5 = patch('sim5', reps)
    for lv, z in [(20, 4), (30, 6)]:
        for route in ('hunt', 'quest'):
            for nom in (None, 'take'):
                k = f'{name}|{lv}|{route}|{nom}'; out[k] = sim6.avg(lv, z, '槍兵', route, nom, N, 7)
        print(name, lv, ' '.join('%s/%s %.0f 躺%.1f' % (r, n, out[f'{name}|{lv}|{r}|{n}']['G'], out[f'{name}|{lv}|{r}|{n}']['bed']) for r in ('hunt', 'quest') for n in (None, 'take')), flush=True)
json.dump(out, open('tune7.json', 'w'), ensure_ascii=False)
