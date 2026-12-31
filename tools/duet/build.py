#!/usr/bin/env python3
# 把這個分支的遊戲做成「給 Duet 的試玩版」：python3 tools/duet/build.py 輸出資料夾 版本字
#   輸出的資料夾放進 main 的 duet/，網址就是 …/renee0911/duet/ ；正式版的檔案一個都不動。
#   跟正式版不同的只有：存檔換成 DUETLS（見 duet0.js）、離線快取另外一份、標題和設定頁的版本字、不讓搜尋引擎收錄。
import re, os, sys, shutil, glob, time, json
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out, ver = sys.argv[1], sys.argv[2]; starts = os.path.join(root, 'tools/duet/start')
if os.path.exists(out) and os.listdir(out): sys.exit('輸出資料夾要是空的：' + out)
rd = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
def wr(p, s):
    p = os.path.join(out, p); os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def sub1(s, a, b, what):
    if s.count(a) != 1: sys.exit(f'{what}：找到 {s.count(a)} 次，應該剛好 1 次')
    return s.replace(a, b)
JUMP = '<a href="jump.html" style="display:flex;align-items:center;justify-content:center;min-height:44px;margin:0 0 8px;border:3px solid #3f2631;border-radius:6px;background:#f7c64a;color:#3f2631;font-weight:700;text-decoration:none">測試跳關</a>'   # 只有試玩版的設定頁有
for d in ('css', 'fonts', 'icons', 'sfx'): shutil.copytree(os.path.join(root, d), os.path.join(out, d), ignore=shutil.ignore_patterns('.DS_Store'))
idx = rd('index.html'); v = re.search(r'<title>勇者經紀人 v([\d.]+)</title>', idx).group(1); stamp = v + '-duet' + time.strftime('%m%d%H%M', time.gmtime(time.time() + 8 * 3600)); n = 0
for f in re.findall(r'src="(js/[^"?]+)', idx):
    s = rd(f); n += len(re.findall(r'\blocalStorage\b', s)); s = re.sub(r'\b(?:window\.)?localStorage\b', 'DUETLS', s)
    if re.search(r'\b(?:sessionStorage|indexedDB)\b|\bcaches\.', s): sys.exit(f + '：用了別種儲存，試玩版還沒處理')
    if f == 'js/ui.js': s = sub1(s, f'勇者經紀人 v{v}</div>', f'勇者經紀人 試玩版 {ver}</div>' + JUMP, '設定頁版本字')
    if f == 'js/stay.js': s = sub1(s, 'cpyHr = t => cpyD(t).getHours()', 'cpyHr = t => duetHr(t)', '看鐘點')
    wr(f, s)
shutil.copy(os.path.join(root, 'tools/duet/duet0.js'), os.path.join(out, 'js/duet0.js'))
idx = idx.replace(f'?v={v}', f'?v={stamp}')
idx = sub1(idx, f'<title>勇者經紀人 v{v}</title>', f'<title>勇者經紀人 試玩版 {ver}</title>\n<meta name="robots" content="noindex,nofollow">', '標題')
idx = sub1(idx, 'name="apple-mobile-web-app-title" content="勇者經紀人"', 'name="apple-mobile-web-app-title" content="勇者經紀人 試玩版"', '主畫面名字')
idx = sub1(idx, '<body>', f'<body>\n<script src="js/duet0.js?v={stamp}"></script>', 'body'); wr('index.html', idx)
css = os.path.join(out, 'css/style.css'); s = open(css, encoding='utf-8').read(); open(css, 'w', encoding='utf-8').write(s.replace(f'?v={v}', f'?v={stamp}'))
sw = sub1(rd('sw.js'), "const CACHE = 'guyongzhe-app';", "const CACHE = 'duet-app';", '快取名'); sw = re.sub(r'\bcaches\.match\(', 'dm(', sw)
wr('sw.js', sw + "\n// 試玩版：只在自己那份快取裡找，不碰正式版的\nasync function dm(r, o){ return (await caches.open(CACHE)).match(r, o); }\n")
wr('manifest.webmanifest', rd('manifest.webmanifest').replace('"勇者經紀人"', '"勇者經紀人 試玩版"'))
wr('README.md', '這個資料夾是給 Duet 試玩的版本，由 duet-trial 分支的 tools/duet/build.py 自動做出來，不要直接改這裡，也不要拿這裡的程式當正式版看。\n')
shutil.copy(os.path.join(root, 'tools/duet/guide.html'), os.path.join(out, 'guide.html'))   # 給 Duet 看的試玩說明：…/renee0911/duet/guide.html
st = rd('stats.html')   # 後台數據頁（設定頁的「後台數據」打開它，js/lag.js lagOpen）：讀試玩版自己那份存檔和紀錄（名字前面多 duet_）
for a in ("localStorage.getItem('gy_stats')", "localStorage.getItem('gy_lag')", "localStorage.getItem('guyongzhe_v1')", 'const STAT_DUET = 0'):
    st = sub1(st, a, a.replace("getItem('", "getItem('duet_").replace('STAT_DUET = 0', 'STAT_DUET = 1'), '後台數據頁：' + a)
wr('stats.html', st)
for f in ('jump.html', 'jump.json'): shutil.copy(os.path.join(root, 'tools/duet', f), os.path.join(out, f))   # 測試跳關頁：…/renee0911/duet/jump.html（清單由 jump_make.py 做）
os.makedirs(os.path.join(out, 'mail'), exist_ok=True); shutil.copy(os.path.join(root, 'mail/sample.json'), os.path.join(out, 'mail/letters.json'))   # 信箱：試玩版放兩封範例信（正式版的 mail/letters.json 不動）
for p in (sorted(glob.glob(os.path.join(starts, '*.json'))) if starts else []):   # 起始進度：遊戲存檔本身，或試跑工具存的整包瀏覽器資料（取裡面的存檔）
    o = json.load(open(p, encoding='utf-8')); o = o.get('guyongzhe_v1', o); o = json.loads(o) if isinstance(o, str) else o
    if not o.get('hero') or not re.fullmatch(r'[a-z0-9_-]+\.json', os.path.basename(p)): sys.exit('起始進度不能用（檔名只能小寫英數，內容要是存檔）：' + p)
    wr('start/' + os.path.basename(p), json.dumps(o, ensure_ascii=False, separators=(',', ':')))
print('做好了：', out, '底版', v, '存檔改了', n, '處')
