# 發現：魔王城的怪收穫七折，但任務報酬沒打折（還是用 255）→ Lv30 接任務特別划算。試：魔王城任務也七折。
import json, sim6
from sim3 import BR, ZN
sim6.ZN = [list(z) for z in ZN]; sim6.ZN[6][3] = ZN[6][3] * .7
out = {}
for b in [x[1] for x in BR]:
    r = {(ro, n): sim6.avg(30, 6, b, ro, n, 800, 7) for ro in ('hunt', 'quest') for n in (None, 'take')}
    m = max(r.values(), key=lambda x: x['G']); a = max(r[('hunt', None)], r[('quest', None)], key=lambda x: x['G'])
    out[b] = dict(main=m, art=a, hunt=r[('hunt', None)], quest=r[('quest', None)], mainr=[k for k, v in r.items() if v is m][0])
    print(b, '主力 %.0f %s 躺%.1f  藝人 %.0f 躺%.1f  打怪 %.0f 任務 %.0f' % (m['G'], out[b]['mainr'], m['bed'], a['G'], a['bed'], r[('hunt', None)]['G'], r[('quest', None)]['G']), flush=True)
json.dump(out, open('tune12.json', 'w'), ensure_ascii=False)
