#!/usr/bin/env python3
"""把八條人生故事的台詞（專案資料夾 人生故事台詞_1224/可用台詞_*.json）收成 js/lifeway_lines.js。
用法：python3 tools/lifeway_lines.py <放 json 的資料夾>"""
import collections, glob, json, os, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'js', 'lifeway_lines.js')
data = collections.OrderedDict((r, {}) for r in '湯人師單襪號爸龍')
seen = set()
for path in sorted(glob.glob(os.path.join(src, '可用台詞_*.json'))):
    for x in json.load(open(path, encoding='utf-8')):
        key = (x['route'], x['slot'], x['voice'], x['text'])
        if key in seen:
            continue
        seen.add(key)
        data[x['route']].setdefault(x['slot'], {}).setdefault(x['voice'], []).append(x['text'])
with open(out, 'w', encoding='utf-8') as f:
    f.write('// §B8-台詞　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）\n')
    f.write('// 勇者經紀人 · lifeway_lines.js：八條人生故事的台詞（方絢 12/24、12/25 用 API 跑的，檢查過）。由 tools/lifeway_lines.py 產生，改句子請改專案資料夾的 json 再重跑\n')
    f.write('//   LWL[哪一條][場合][說話樣子]；none＝別人說的。{n} 他自己、{m} 師父、{s} 小可、{k} 小米\n')
    f.write("'use strict';\nconst LWL = {\n")
    for r, slots in data.items():
        f.write(f"  '{r}':{{\n")
        for s in sorted(slots):
            f.write(f"    '{s}':" + json.dumps(slots[s], ensure_ascii=False, separators=(',', ':')) + ',\n')
        f.write('  },\n')
    f.write('};\n')
print({r: sum(len(t) for v in s.values() for t in v.values()) for r, s in data.items()}, len(seen))
