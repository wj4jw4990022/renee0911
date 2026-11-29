import random, json, sys
import sim3, sim4
from sim3 import hero, mons, ZN, BR, gear, PW, ZPW
def fight(s, b, cls, z, R, job, SK, gen, ROUNDS, rtl, hp0, pots0, RMv=1, boss=False):
    RM = RMv; cleared = False
    H = s['hp']; hp = hp0; pots = pots0; K = G = E = 0; hits = 0; inj = None; nd = 0; rt = 0
    cur = None; mhp = 0; first = True; frozen = 0; poison = []; mpois = False
    st = dict(blk=0, spd=0, eva=0, nocounter=0, heal=2, guard=1, revive=1)
    L15, L30, L45 = SK and job >= 1, SK and job >= 2, SK and job >= 3
    def kill():
        nonlocal K, G, E, hp, cur, mpois
        K += 1; g = cur['gold'] * RM * (1.3 if cls == '盜賊' else 1)
        if SK and cls == '盜賊' and R.random() < .3: g *= 1.5
        if L30 and b == '俠盜' and R.random() < .3: g *= 1.5
        G += g; E += cur['exp'] * RM; hp = min(H, hp + H * s['reg'] / 100); cur = None; mpois = False
    def newmon():
        nonlocal cur, mhp, first
        cur = gen()
        if cur is not None: mhp = cur['hp']; first = True
    def dmg(mult=1.0, crit=None, pierce=False):
        nonlocal mhp, hits, hp
        if not (L30 and b == '僧侶' and cd4) and R.random() < cur['ev']: return 0   # 淨化（11/29）：每 4 次交手全部必中
        a = s['atk'] * (1.3 if L15 and b == '劍士' and hp < H / 2 else 1)
        d = a * R.uniform(.8, 1.2) * mult
        c = crit if crit is not None else R.random() < s['cri'] / 100
        if c: d *= s['crd']
        if b == '火毒': d *= 1.15
        if b == '僧侶' and cur['ud']: d *= 2
        df = cur['df'] * (0 if (L30 and b == '弩手') else .5 if (b == '槍兵' and job >= 2) else 1)
        d *= 1 - df; mhp -= d; hits += 1
        if cur['nm'] == '仙人掌怪': hp -= d * .03
        return d
    for i in range(ROUNDS):
        if cur is None: newmon()
        if cur is None: cleared = True; break
        cd4, cd5, cd3 = i % 4 == 3, i % 5 == 4, i % 3 == 2
        # 技能狀態
        if L15 and b == '騎士' and cd5: st['blk'] = 2
        if L15 and b == '刺客' and cd5: st['spd'] = 2
        if L15 and b == '俠盜' and cd5: st['eva'] = 2
        if L30 and b == '槍兵' and cd5: st['nocounter'] = 2
        if L15 and b == '冰雷' and cd4: st['nocounter'] = max(st['nocounter'], 2 if L45 else 1)
        spd = s['spd'] + (50 if st['spd'] > 0 else 0)
        sw = 0 if frozen else 2 + (R.random() < spd / 100) + (1 if first and b == '槍兵' else 0) + 0
        frozen = 0
        if SK and cls == '弓手' and cd4: sw += 2
        if L15 and b == '獵人' and cd4: sw += 4 if L45 else 2
        if L30 and b == '劍士' and cd3: sw *= 2   # 旋風斬（11/29 18:09）：每 3 次交手
        if cur['nm'] == '章魚' and R.random() < .2: sw = max(0, sw - 1)
        mult = 1.0
        if L45 and b == '槍兵' and cd5: hp -= H * .1; mult = 2.5
        if L45 and b == '刺客': mult *= 1.25
        if SK and cls == '法師' and cd4: dmg(1.5, crit=False)
        if L30 and b == '火毒' and cur is not None: dmg(1.6 if L45 else .8)   # 爆炎（11/29 18:09）：每次交手先放一發小爆炎；四轉隕石 ×1.6
        if L45 and b == '俠盜' and cd3: dmg(3.0); G -= 20
        if mpois and mhp > 0: mhp -= cur['hp'] * .05
        k = 0; special = True
        while k < sw:
            if mhp <= 0:
                over = -mhp; kill(); newmon()
                if cur is None: break
                if L30 and b == '冰雷': mhp -= over
                if mhp <= 0: continue
            k += 1
            m2 = mult; cr = None
            if special and SK and cls == '戰士' and cd4: m2 *= 2
            if special and L15 and b == '弩手' and cd4: cr = True; m2 *= (4 / s['crd']) if L45 else 1
            # 爆炎（11/29 18:09）改成每次交手先放一發小爆炎 ×0.8（見上面）
            if L30 and b == '背刺' : pass
            if k == 1 and L30 and b == '刺客' and i % 2 == 1: cr = True
            if L45 and b == '劍士' and cd3: cr = True   # 無雙：旋風斬必爆擊（跟著改每 3 次）
            special = False
            if L30 and b == '弩手' and cr is None and R.random() < .10: cr = True   # 穿甲箭（11/29 18:09）：再加爆擊 +10%
            if k == 1 and first and b == '槍兵' and L15: m2 *= 1.5   # 突刺（11/29）：先出手那一下 ×1.5
            dmg(m2, cr)
            if L15 and b == '火毒': mpois = True
            cmb = s['cmb'] + (20 if L30 and b == '獵人' else 0)   # 鷹眼（11/29 18:09）：+20%
            if R.random() < cmb / 100: sw += 1 if (b == '獵人' and k <= 4) or k <= 2 else 0
        first = False
        if cur is not None and mhp <= 0: kill()
        if cur is not None and boss and i % 4 == 3: cur = dict(cur); cur['atk'] = cur['atk0'] * 2.5
        elif cur is not None and boss: cur['atk'] = cur['atk0']
        if cur is not None:
            if cur['nm'] == '海星': mhp = min(cur['hp'], mhp + cur['hp'] * .05)
            skip = st['nocounter'] > 0 or (b == '冰雷' and R.random() < .2) or (b == '槍兵' and R.random() < .15) or (cur['nm'] == '石魔像' and i % 3 == 2)
            n = 0 if skip else (2 if cur['sp'] == 2 else 1)
            for _ in range(n):
                eva = s['eva'] + (40 if st['eva'] > 0 else 0)
                if R.random() < eva / 100: continue
                d = cur['atk'] * R.uniform(.8, 1.2) * (.6 if cur['sp'] == 2 else 1)
                if cur['nm'] == '野豬' and R.random() < .2: d *= 2
                if cur['nm'] == '惡魔之眼' and R.random() < .2: d *= 2
                if cur['nm'] == '雪怪' and mhp < cur['hp'] / 2: d *= 1.3
                d *= 1 - s['df'] / 100 * (.5 if cur['nm'] == '暗黑法師' else 1)
                blk = s['blk'] + (40 if st['blk'] > 0 else 0)
                if R.random() < blk / 100:
                    d *= .2 if b == '騎士' else .3
                    if b == '騎士': mhp -= s['atk'] * .5 * (1 - cur['df'])
                hp -= d
                if cur['nm'] in ('蘑菇怪', '毒蜘蛛') and R.random() < (.2 if cur['nm'] == '蘑菇怪' else .3):
                    poison += [H * (.03 if cur['nm'] == '蘑菇怪' else .04)] * (2 if cur['nm'] == '蘑菇怪' else 3)
                if cur['nm'] == '冰晶' and R.random() < .2: frozen = 1
                fr = d / H
                if R.random() < max(0, fr - .04) * .4: inj = 'heavy' if (fr > .18 and R.random() < .5) else 'light'; break
            if cur is not None and mhp <= 0: kill()
        for k2 in ('blk', 'spd', 'eva', 'nocounter'): st[k2] = max(0, st[k2] - 1)
        if poison: hp -= poison.pop(0)
        if b == '僧侶': hp = min(H, hp + H * .02)
        if L30 and b == '僧侶' and cd4: poison.clear()   # 淨化：解毒
        if L30 and b == '騎士': hp = min(H, hp + H * .03)
        if L15 and b == '僧侶' and hp < H / 2 and st['heal']: st['heal'] -= 1; hp = min(H, hp + H * .25)
        if inj: break
        if hp <= 0:
            if L45 and b == '騎士' and st['guard']: st['guard'] = 0; hp = 1
            elif L45 and b == '僧侶' and st['revive']: st['revive'] = 0; hp = H * .3
            else: nd = 1; break
        if hp < .35 * H and pots: pots -= 1; hp = min(H, hp + .4 * H)
        if hp < rtl * H: rt = 1; break
    if cur is None and not (inj or nd or rt): cleared = True
    return dict(K=K, cleared=cleared, hp=hp, pots=pots, light=inj == 'light', heavy=inj == 'heavy', nd=nd, rt=rt)

def mission(s, b, cls, z, R, job, k, days, SK=True, kind='slay'):
    ms = mons(z); rates = [m['rate'] for m in ms]
    q = []
    for d in range(days):
        day = [dict(m) for m in R.choices(ms, rates, k=4)]
        if d == days - 1 and kind == 'slay':
            bm = dict(ms[2]); bm['hp'] *= 3; bm['atk'] *= 1.5; bm['nm'] = bm['nm'] + '王'; day.append(bm)
        q += day
    for m in q: m['hp'] *= k; m['atk'] *= 1 + (k - 1) * .5
    it = iter(q); hp = s['hp']; pots = 3
    for d in range(days + 1):   # 打不完可以延長一天
        r = fight(s, b, cls, z, R, job, SK, lambda: next(it, None), 13, .25, hp, pots)
        if r['cleared']: return dict(ok=1, light=0, heavy=0, nd=0, extra=d >= days)
        if r['light'] or r['heavy'] or r['nd'] or r['rt']:
            return dict(ok=0, light=r['light'] or (r['rt'] and R.random() < .5), heavy=r['heavy'] or (r['nd'] and R.random() < .6), nd=r['nd'] and R.random() < .4, extra=0)
        hp = min(s['hp'], r['hp'] + s['hp'] * .5); pots = r['pots'] + (1 if d % 2 else 0)
    return dict(ok=0, light=0, heavy=0, nd=0, extra=1)

def boss_fight(s, b, cls, R, job, D, SK=True):
    # 魔王：難度 D，血＝D×3×25；攻擊照怪物表的魔王；最多 2 天（26 次交手），每 4 次交手蓄力 ×2.5
    import monsters_ref
    hpB, atkB = monsters_ref.BOSS[D]
    bm = dict(nm='魔王', hp=hpB, atk=atkB, atk0=atkB, df=.2, ev=0, sp=1, rate=1, ud=1 if D == 300 else 0, exp=0, gold=0)
    left = [bm]; hp = s['hp']
    for d in range(2):
        r = fight(s, b, cls, 6, R, job, SK, lambda: left.pop() if left else None, 13, .2, hp, 3, boss=True)
        if r['cleared']: return 1, r
        if r['nd'] or r['heavy'] or r['light'] or r['rt']: return 0, r
        hp = min(s['hp'], r['hp'] + s['hp'] * .5)
    return 0, r
