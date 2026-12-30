#!/usr/bin/env python3
# 人生故事草圖 → js/lwroomN.js：去掉示範用的字、勇者和經紀人換成遊戲裡的本人
#   用法：python3 tools/lwconv.py 草圖.js js/lwroomN.js "檔頭說明" "KIT 解構那一行" ["舊⇒新" …]
import re, sys
src, out, head, kit, *subs = sys.argv[1:]
s = open(src, encoding='utf8').read()
s = s[s.index('(() => {') + len('(() => {'):]
s = s[s.index('\n', 1) + 1:] if s.lstrip().startswith('const {') or s.lstrip().startswith('const { D') else s
s = re.sub(r'^S0\.\w+\.txt = .*\n', '', s, flags=re.M)
s = re.sub(r"\{ n:'[^']*', at:[^\n]*? d\(g", '{ d(g', s)
for x in subs:
    a, b = x.split('⇒', 1)
    n = s.count(a)
    print(n, a[:60])
    s = s.replace(a, b)
open(out, 'w', encoding='utf8').write("// §B8-畫　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）\n// 勇者經紀人 · " + head + "\n'use strict';\n(() => {\n" + kit + "\n" + s)
