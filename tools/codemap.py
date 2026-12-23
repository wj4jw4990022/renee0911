#!/usr/bin/env python3
# 程式地圖自動產生：重寫 docs/勇者經紀人_程式地圖.md 裡「自動產生」那兩個標記中間的內容。
# 用法：在 repo 最上層跑 `python3 tools/codemap.py`（改了程式、加了 § 代號之後跑一次）。
# 只讀 js/*.js，照 index.html 的載入順序；自動產生的圖檔資料（art.js、front.js、icons6.js、talk.js）只列一行。
import re, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOC = os.path.join(ROOT, 'docs', '勇者經紀人_程式地圖.md')
GEN = {'art.js', 'front.js', 'fountain.js', 'icons6.js', 'talk.js'}
B, E = '<!-- 自動產生：開始（tools/codemap.py，不要手改這段） -->', '<!-- 自動產生：結束 -->'
FN = re.compile(r'^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)')
SEC = re.compile(r'^\s*//\s*(?:={3,}|-{3,})\s*(.*?)\s*(?:={3,}|-{3,})?\s*(?:　(§.*))?$')
TAG = re.compile(r'§([^\s　，、（]+)')

def order():
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    fs = re.findall(r'src="js/([^"?]+)', html)
    rest = sorted(f for f in os.listdir(os.path.join(ROOT, 'js')) if f.endswith('.js') and f not in fs)
    return fs + rest

def scan(f):
    L = open(os.path.join(ROOT, 'js', f), encoding='utf-8').read().split('\n')
    head = ''
    for x in L[:6]:
        if x.startswith('//') and '§' not in x and 'use strict' not in x:
            head = x.lstrip('/ ').replace('勇者經紀人 · ', ''); break
    ftags = TAG.findall(L[0]) if '§' in L[0] else []
    secs = [['（開頭）', [], []]]; pend = []
    for x in L:
        m = SEC.match(x)
        if m and m.group(1) and '§' not in m.group(1)[:1]:
            secs.append([m.group(1), TAG.findall(m.group(2) or ''), []]); continue
        if x.startswith('//') and x.lstrip('/ ').startswith('§') and x is not L[0]:
            pend = TAG.findall(x); continue
        m = FN.match(x)
        if m:
            secs[-1][2].append((m.group(1) or m.group(2), pend)); pend = []
        elif x.strip() and not x.startswith('//'):
            pend = []
    return head, ftags, len(L), secs

def short(s, n=60):
    s = re.sub(r'\s+', ' ', s)
    return s if len(s) <= n else s[:n] + '…'

def build():
    out = [B, '', '## 三、每個檔案的段落和函式（自動產生）', '',
           '格式：`檔名`（行數）＋檔頭 § 代號 → 每個段落（§ 代號）：函式名。函式前面一行有 § 的，括號寫在函式後面。', '']
    rev = collections.defaultdict(list)
    for f in order():
        p = os.path.join(ROOT, 'js', f)
        if not os.path.exists(p): continue
        head, ftags, n, secs = scan(f)
        for t in ftags: rev[t].append(f'`{f}`（整個檔）')
        if f in GEN:
            out.append(f'- `{f}`（{n} 行）自動產生的資料，不要手改。'); continue
        out.append(f'### `{f}`（{n} 行）' + ('　' + ' '.join('§' + t for t in ftags) if ftags else ''))
        if head: out.append(f'{short(head, 110)}')
        out.append('')
        for name, tags, fns in secs:
            if not fns and not tags: continue
            for t in tags: rev[t].append(f'`{f}` 段落「{short(name, 24)}」')
            items = []
            for fn, ft in fns:
                items.append(fn + ('（' + ' '.join('§' + t for t in ft) + '）' if ft else ''))
                for t in ft: rev[t].append(f'`{f}` `{fn}`')
            label = '' if name == '（開頭）' else f'「{short(name, 36)}」'
            out.append(f'- {label}' + (' ' + ' '.join('§' + t for t in tags) if tags else '') + ('：' if label or tags else '') + '、'.join(items))
        out.append('')
    out += ['## 四、代號 → 程式（自動產生）', '',
            '規格樹的代號在程式裡標在哪。找不到的代號＝還沒標，用玩法樹索引或 grep 關鍵字找。', '']
    def key(c):
        m = re.match(r'([A-Z])(\d*)(.*)', c)
        return (0, m.group(1), int(m.group(2) or 0), m.group(3)) if m else (1, c, 0, '')
    for c in sorted(rev, key=key):
        out.append(f'- **{c}**：' + '；'.join(dict.fromkeys(rev[c])))
    out += ['', E]
    return '\n'.join(out)

doc = open(DOC, encoding='utf-8').read()
i, j = doc.index(B), doc.index(E) + len(E)
open(DOC, 'w', encoding='utf-8').write(doc[:i] + build() + doc[j:])
print('ok', DOC)
