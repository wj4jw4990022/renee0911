# 第五輪：主力＋旗下藝人的搭配（11/29 開發者選 A：組合可以用，但主力的弱點躲不掉）
# 一年 12 個月。任務報酬 ×2.2（17:57 由 ×2.5 改）。輕傷躺 1 個月、重傷 4 個月。
# 主力：每年 2 件公會指名（只有主力能接，難度 ×1.1、報酬 ×1.5），其他月份走自己最賺的路（打怪或一般任務）。
# 藝人：一般任務（照新規則真的打一遍）或打怪，走自己最賺的路；接不到指名委託。
import random, json, sys
import sim4, sim5
from sim3 import hero, BR, gear, PW, ZN
QX = 2.2   # 11/29 17:57 依建議 ×2.5 → ×2.2

def S(lv, bn):
    mat, job, fg = gear(lv); b = [x for x in BR if x[1] == bn][0]
    s = hero(b, lv, job, mat, fg); s['pw'] = PW(s, b); return s, b, job

def year(lv, z, bn, route, nom, R):
    """route: 'hunt' 打怪 / 'quest' 一般任務；nom: 'take' 接指名 / 'skip' 不接 / None 不能接（藝人）"""
    s, b, job = S(lv, bn); bb = bn if job else b[0]
    gold = ZN[z][3] * (.85 if z == 6 else 1); m = 0; G = 0; bed = 0; light = heavy = nd = 0; nomN = nomOK = 0   # 魔王城任務報酬 ×0.85（11/29 18:09）
    noms = {0, 6} if nom else set()
    while m < 12:
        if m in noms and nom == 'take':
            r = sim5.mission(s, bb, b[0], z, R, job, 1.1, 3); nomN += 1
            if r['ok']: G += gold * 12 * 1.1 * 1.5 * 1.5 * QX; nomOK += 1
            m += 3 + r['extra']
        elif route == 'quest':
            r = sim5.mission(s, bb, b[0], z, R, job, 1.3, 3)
            if r['ok']: G += gold * 12 * 1.3 * 1.5 * QX
            m += 3 + r['extra']
        else:
            r = sim4.month(s, bb, b[0], z, R, job); G += r['G']; m += 1
        if r['heavy']: heavy += 1; m += 4; bed += 4
        elif r['light']: light += 1; m += 1; bed += 1
        if r['nd']: nd += 1
    return dict(G=G, bed=bed, light=light, heavy=heavy, nd=nd, nomN=nomN, nomOK=nomOK)

def avg(lv, z, bn, route, nom, N, seed):
    R = random.Random(seed); acc = {}
    for _ in range(N):
        for k, v in year(lv, z, bn, route, nom, R).items(): acc[k] = acc.get(k, 0) + v
    return {k: v / N for k, v in acc.items()}

if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    out = {}
    for lv, z in [(20, 4), (30, 6), (45, 6)]:
        for bn in [b[1] for b in BR]:
            for route in ('hunt', 'quest'):
                for nom in (None, 'take'):   # None＝不接指名（藝人也是 None）
                    k = f'{lv}_{bn}_{route}_{nom}'
                    out[k] = avg(lv, z, bn, route, nom, N, hash(k) & 0xffff)
                    o = out[k]; print(k, 'G %6.0f 躺 %.1f 重傷 %.2f 瀕死 %.2f 指名 %.1f/%.1f' % (o['G'], o['bed'], o['heavy'], o['nd'], o['nomOK'], o['nomN']))
    json.dump(out, open('sim6.json', 'w'), ensure_ascii=False)
