# 用法：python3 tools/talk2js.py <repo 資料夾>
# 把 docs/台詞/0x_大事_*.md 轉成 js/talk.js（大事台詞資料）
import re, json, glob, sys
root = sys.argv[1]
out = {}
for f in sorted(glob.glob(root + '/docs/台詞/0[1-9]_大事_*.md')):
    txt = open(f, encoding='utf-8').read()
    for sec in re.split(r'\n## ', txt)[1:]:
        head, body = sec.split('\n', 1)
        m = re.match(r'(\d+)(?:-(\w+))?\.\s*(.+)', head.strip())   # 17-shop＝大事 17 裡「開店夢」專用的那一套 → BIGT['17_shop']（§B4）
        if not m: continue
        no, name = (m.group(1) + '_' + m.group(2) if m.group(2) else int(m.group(1))), m.group(3).strip()
        ev = {'n': name, 'open': [], 'tone': {}, 'rounds': [], 'end': []}
        parts = re.split(r'\n### ', '\n' + body)
        cur_round = None
        for p in parts[1:]:
            ph, pb = (p.split('\n', 1) + [''])[:2]
            ph = ph.strip()
            lines = [l.rstrip() for l in pb.split('\n')]
            if ph.startswith('開場・'):   # v22.59：開場分幾句組（進門、多久、這段時間、想要），每組挑一句
                L = ev.setdefault('openP', {}).setdefault(ph[3:].strip(), [])
                for l in lines:
                    l = l.strip()
                    if l.startswith('- '): L.append(l[2:].strip())
            elif ph.startswith('開場'):
                mf = re.match(r'開場（(.+?)）', ph); fk = mf.group(1) if mf and mf.group(1) not in ('三選一', '共用', '照在乎的事', '轉職前') else None   # v19.15：分情況的開場（得獎／落選、想去／怕去……）
                for l in lines:
                    l = l.strip()
                    if l.startswith('- 語氣'):
                        for k, v in re.findall(r'【(.+?)】「(.+?)」', l): ev['tone'][k] = v
                    elif l.startswith('- **他：**'): (ev.setdefault('openF', {}).setdefault(fk, []) if fk else ev['open']).append(l[len('- **他：**'):].strip())
                    else:
                        mb = re.match(r'- \*\*(.+?)\*\*：(.+)', l)
                        if mb: ev.setdefault('openBy', {})[mb.group(1)] = mb.group(2).strip()
            elif ph.startswith('你'):
                cur_round = {'you': [], 'him': []}; ev['rounds'].append(cur_round)
                for l in lines:
                    mm = re.match(r'\s*\d+\.\s*(?:\[(.+?)\]\s*)?(.+)', l)
                    if mm:
                        y = {'a': mm.group(1) or '', 't': mm.group(2).strip()}; mc = re.match(r'▸\s*(.+?)：(.*)', y['t'])   # 選項也可以寫條件：「1. [關心] ▸ 說過河：……」（§K3-1-3）
                        if mc: y['c'], y['t'] = mc.group(1).strip(), mc.group(2).strip()
                        cur_round['you'].append(y)
            elif ph.startswith('他') and cur_round is not None:
                item = None
                for l in lines:
                    mm = re.match(r'\s*(\d+)\.\s*(.*)', l)
                    if mm and mm.group(1) == '0': cur_round.setdefault('mute', []).append(mm.group(2).strip())   # 0.＝你沒說話時他回的
                    elif mm:
                        item = []; cur_round['him'].append(item); rest = mm.group(2).strip()
                        if rest: item.append(rest)
                    elif l.strip().startswith('✖') and item is not None: bd = cur_round.setdefault('bad', {}); i0 = len(cur_round['him']) - 1; bd[i0] = (bd[i0] + '｜' if i0 in bd else '') + l.strip()[1:].strip()   # v22.59：寫好幾句 ✖ 的用「｜」接起來，說錯時挑一句   # v20.99：說法說錯時他改說這句
                    elif l.strip().startswith('▸') and item is not None: item.append(l.strip())
                    elif l.strip() and item is not None and not l.strip().startswith('#'): item.append(l.strip())
            elif ph.startswith('最後一句'): ev['last'] = [l.strip()[2:].strip() for l in lines if l.strip().startswith('- ')]   # 告別：聊完、打開告別頁之前說的那一句
            elif not ph.startswith('收尾'): print('沒認出的標題（這段不會進遊戲）：', no, ph)
            elif ph.startswith('收尾'):
                for l in lines:
                    l = l.strip()
                    if l.startswith('- ') and '**他：**' in l: ev['end'].append(l[2:].strip())   # v22.60：只收他說的話；「之後……」「你選……」這種說明不收（以前會被當成台詞講出來）
        out[no] = ev
def br(s):  # 一行回話 → {c:條件, t:台詞, fx:效果}
    c = ''
    mm = re.match(r'▸\s*(.+?)：(.*)', s)
    if mm: c, s = mm.group(1).strip(), mm.group(2).strip()
    fx = '；'.join(re.findall(r'〔(.+?)〕', s)); s = re.sub(r'〔.+?〕', '', s).strip()
    s = s.replace('**他：**', '').strip()
    return {'c': c, 't': s, 'fx': fx}
for no, ev in out.items():
    if 'openP' in ev: ev['openP'] = {k: [br(x if x.startswith('▸') else x) for x in v] for k, v in ev['openP'].items()}
    if 'last' in ev: ev['last'] = [dict(x, t=x['t'].strip('「」')) for x in map(br, ev['last'])]
    for r in ev['rounds']:
        r['him'] = [[br(x) for x in it] for it in r['him']]
        if 'bad' in r: bd = r['bad']; r['bad'] = [bd.get(i, '') for i in range(len(r['him']))]
    E = []
    for e in ev['end']:
        cond = ''
        mm = re.match(r'〔(.+?)〕\s*(.*)', e)
        if mm: cond, e = mm.group(1), mm.group(2)
        mm = re.match(r'(.+?)時多一來回：(.*)', e)
        if mm: cond, e = mm.group(1), mm.group(2)
        E.append({'c': cond, 't': e.split('**他：**', 1)[-1].strip(), 'fx': ''})
    ev['end'] = E
js = '// 自動產生（design 工具 talk2js.py 從 docs/台詞/ 轉的），不要手改；台詞改了就重轉\n// v19.2：大事台詞（第一批 28 種），記號見 docs/台詞/00_寫法說明.md\nconst BIGT = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(root + '/js/talk.js', 'w', encoding='utf-8').write(js)
print(len(out), sum(len(e['rounds']) for e in out.values()), len(js))
