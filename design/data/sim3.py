import random, math, json, sys
src = open('stats.py').read().split("L = []; a = L.append")[0]; ns = {}; exec(src, ns)
msrc = open('monsters.py').read().split("L=[]; a=L.append")[0]; exec(msrc, ns)
BR, hero, ZN, avg, M, T, gear = ns['BR'], ns['hero'], ns['ZN'], ns['avg'], ns['M'], ns['T'], ns['gear']
ENTRY = ns['ENTRY']
BASE = [(D * 3, .09 * s['hp'] / (1 - s['df'] / 100)) for (n, D, e, g), (lv, s) in zip(ZN, ENTRY)]
def mons(z):
    bh, ba = BASE[z]; n, D, e, g = ZN[z]; out = []
    for nm, t, df, ev, sp, sk, rate, ud in M[z]:
        hm, am, _, rm = T[t]
        if nm == '稻草人': hm *= 1.15; am *= .6
        zk = .7 if z == 6 else 1
        out.append(dict(nm=nm, hp=bh * hm, atk=ba * am, df=df / 100, ev=ev / 100, sp=sp, rate=rate, ud=ud, exp=e * rm * zk, gold=g * rm * zk))
    return out
ROUNDS = 13
CARRY = 1; RISK = 1; INJ_K = 0.4; INJ_0 = 0.04
PW = ns['pw']
ZPW = []
def month(s, b, z, R):
    ms = mons(z); rates = [m['rate'] for m in ms]
    r0 = s['pw'] / ZPW[z]; RM = 1 if not RISK else (1 if r0 >= 1.3 else 1.6 if r0 >= .85 else 2.0)
    hp = s['hp']; pots = 2; K = G = E = 0; hits = 0; inj = None; nd = 0; rt = 0; pu = 0
    cur = None; mhp = 0; first = True; frozen = 0; poison = []
    spear = b == '槍兵' and s.get('job', 0) >= 2
    for i in range(ROUNDS):
        if cur is None: cur = R.choices(ms, rates)[0]; mhp = cur['hp']; first = True
        # 勇者出手
        sw = 0 if frozen else 2 + (R.random() < s['spd'] / 100) + (1 if first and b == '槍兵' else 0)
        frozen = 0
        if cur['nm'] == '章魚' and R.random() < .2: sw = max(0, sw - 1)
        k = 0
        while k < sw:
            if mhp <= 0:
                if not CARRY: break
                K += 1; G += cur['gold'] * RM * (1.3 if b in ('刺客', '俠盜', '盜賊') else 1); E += cur['exp'] * RM; hp = min(s['hp'], hp + s['hp'] * s['reg'] / 100)
                cur = R.choices(ms, rates)[0]; mhp = cur['hp']
            k += 1
            if R.random() < cur['ev']: continue
            d = s['atk'] * R.uniform(.8, 1.2)
            if R.random() < s['cri'] / 100: d *= s['crd']
            if b == '火毒': d *= 1.15
            if b == '僧侶' and cur['ud']: d *= 2
            df = cur['df'] * (.5 if spear else 1)
            d *= 1 - df; mhp -= d; hits += 1
            if cur['nm'] == '仙人掌怪': hp -= d * .03
            if R.random() < s['cmb'] / 100: sw += 1 if b == '獵人' or k <= 2 else 0
        first = False
        if mhp <= 0:
            K += 1; G += cur['gold'] * RM * (1.3 if b in ('刺客', '俠盜', '盜賊') else 1); E += cur['exp'] * RM
            hp = min(s['hp'], hp + s['hp'] * s['reg'] / 100); cur = None
        else:
            if cur['nm'] == '海星': mhp = min(cur['hp'], mhp + cur['hp'] * .05)
            skip = (b == '冰雷' and R.random() < .2) or (b == '槍兵' and R.random() < .15) or (cur['nm'] == '石魔像' and i % 3 == 2)
            n = 0 if skip else (2 if cur['sp'] == 2 else 1)
            for _ in range(n):
                if R.random() < s['eva'] / 100: continue
                d = cur['atk'] * R.uniform(.8, 1.2) * (.6 if cur['sp'] == 2 else 1)
                if cur['nm'] == '野豬' and R.random() < .2: d *= 2
                if cur['nm'] == '惡魔之眼' and R.random() < .2: d *= 2
                if cur['nm'] == '雪怪' and mhp < cur['hp'] / 2: d *= 1.3
                dfh = s['df'] / 100 * (.5 if cur['nm'] == '暗黑法師' else 1)
                d *= 1 - dfh
                if R.random() < s['blk'] / 100:
                    d *= .2 if b == '騎士' else .3
                    if b == '騎士': mhp -= s['atk'] * .5 * (1 - cur['df'])
                hp -= d
                if cur['nm'] in ('蘑菇怪', '毒蜘蛛') and R.random() < (.2 if cur['nm'] == '蘑菇怪' else .3): poison += [s['hp'] * (.03 if cur['nm'] == '蘑菇怪' else .04)] * (2 if cur['nm'] == '蘑菇怪' else 3)
                if cur['nm'] == '冰晶' and R.random() < .2: frozen = 1
                fr = d / s['hp']
                if R.random() < max(0, fr - INJ_0) * INJ_K: inj = 'heavy' if (fr > .18 and R.random() < .5) else 'light'; break
        if cur is not None and mhp <= 0:
            K += 1; G += cur['gold'] * RM; E += cur['exp'] * RM; cur = None
        if poison: hp -= poison.pop(0)
        if b == '僧侶': hp = min(s['hp'], hp + s['hp'] * .02)
        if inj: break
        if hp <= 0: nd = 1; break
        if hp < .35 * s['hp'] and pots: pots -= 1; pu += 1; hp = min(s['hp'], hp + .4 * s['hp'])
        if R.random() < .002: inj = 'light'; break
        if hp < .3 * s['hp']: rt = 1; break
    return dict(K=K, G=G, E=E, hits=hits, light=inj == 'light', heavy=inj == 'heavy', nd=nd, rt=rt, pu=pu)
def zpw():
    out = []
    for (lv, _) in ENTRY:
        mat, job, fg = gear(lv); bs = BR if job else [b for i, b in enumerate(BR) if b[0] not in [x[0] for x in BR[:i]]]
        out.append(sum(PW(hero(b, lv, job, mat, fg), b) for b in bs) / len(bs))
    return out
ZPW[:] = zpw()
def run(lv, z, N=2000, only=None, seed=1):
    R = random.Random(seed); mat, job, fg = gear(lv)
    bs = BR if job else [b for i, b in enumerate(BR) if b[0] not in [x[0] for x in BR[:i]]]
    if only: bs = [b for b in BR if b[1] == only]
    acc = dict(K=0, G=0, E=0, hits=0, light=0, heavy=0, nd=0, rt=0, pu=0); n = 0
    for b in bs:
        s = hero(b, lv, job, mat, fg); s['job'] = job; s['pw'] = PW(s, b); bn = b[1] if job else b[0]
        for _ in range(N // len(bs) if not only else N):
            r = month(s, bn, z, R); n += 1
            for k in acc: acc[k] += r[k]
    o = {k: v / n for k, v in acc.items()}; o['hpk'] = acc['hits'] / max(1, acc['K'])
    return o
if __name__ == '__main__':
    CARRY = int(sys.argv[1]); RISK = int(sys.argv[2]); globals().update(CARRY=CARRY, RISK=RISK)
    LV = [1, 6, 12, 16, 20, 25, 30, 40, 45]; res = {}
    for lv in LV:
        res[lv] = [run(lv, z) for z in range(7)]
    json.dump(res, open(f'sim2_{CARRY}{RISK}.json', 'w'))
    for lv in LV:
        print('Lv', lv, 'atk', round(avg(lv)['atk']))
        for z, o in enumerate(res[lv]):
            print('  ', ZN[z][0], 'hpk %.1f K %.1f G %.0f E %.0f L%.0f H%.0f ND%.1f RT%.0f pot%.1f' % (o['hpk'], o['K'], o['G'], o['E'], o['light']*100, o['heavy']*100, o['nd']*100, o['rt']*100, o['pu']))
