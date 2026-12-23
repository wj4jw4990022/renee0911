# 做「試玩版」：給開發者推上線前自己看（跟正式版分開存檔）。用法：python3 tools/preview/build.py 輸出資料夾 存檔.json
import re, sys, os, json, shutil
R = os.path.dirname(os.path.abspath(__file__)) + '/../../'; O, SV = sys.argv[1], sys.argv[2]
os.makedirs(O)
for d in ('js', 'css', 'fonts', 'sfx', 'icons'): shutil.copytree(R + d, O + '/' + d)
h = open(R + 'index.html', encoding='utf-8').read()
used = set(re.findall(r'src="js/([^"?]+)', h)) | {'pv0.js', 'pv1.js'}
for n in ('pv0.js', 'pv1.js'): shutil.copy(R + 'tools/preview/' + n, O + '/js/' + n)
for f in os.listdir(O + '/js'):
    if f not in used: print('沒用到，不放', f); os.remove(O + '/js/' + f)
h = re.sub(r'<link rel="manifest"[^>]*>\n?', '', h)
h, n = re.subn(r'<script>\n// v17\.28：App 模式.*?</script>\n', '', h, flags=re.S); assert n == 1
h, n = re.subn(r'<title>(.*?)</title>', r'<title>\1 試玩版</title>\n<meta name="claude:search" content="像素風經營遊戲「勇者經紀人」v23.14 的試玩版。旁邊的「看重點」可以直接跳到新的動畫和背景。存檔跟正式版分開。">', h); assert n == 1
h = h.replace('<script src="js/opening.js', '<script src="js/pv0.js"></script>\n<script src="js/opening.js', 1).replace('</body>', '<script src="js/pv1.js"></script>\n</body>')
open(O + '/index.html', 'w', encoding='utf-8').write(h)
p = O + '/js/main.js'; s = open(p, encoding='utf-8').read(); a = "if (!window.claude || !window.claude.use) {"; assert s.count(a) == 1
open(p, 'w', encoding='utf-8').write(s.replace(a, 'if (1) {'))   # 試玩版不接雲端存檔
p = O + '/js/ui.js'; s = open(p, encoding='utf-8').read(); assert len(re.findall(r'id="stVer">勇者經紀人 v[\d.]+', s)) == 1
open(p, 'w', encoding='utf-8').write(re.sub(r'(id="stVer">勇者經紀人 v[\d.]+)', r'\1（試玩版）', s))
d = json.load(open(SV)); json.dump({k: d[k] for k in ('guyongzhe_v1', 'gy_album', 'guyongzhe_wipe') if k in d}, open(O + '/pvsave.json', 'w'), ensure_ascii=False)
# 程式全部寫進 index.html（一個 <script> 一個檔，順序不變），上傳時檔案比較少
h = open(O + '/index.html', encoding='utf-8').read()
h = re.sub(r'<script src="(js/[^"?]+)[^"]*"></script>', lambda m: '<script>\n' + open(O + '/' + m.group(1), encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>', h); assert 'src="js/' not in h.split('<script>')[0]
open(O + '/index.html', 'w', encoding='utf-8').write(h); shutil.rmtree(O + '/js')
for f in os.listdir(O + '/sfx'):
    if not f.isascii(): os.rename(O + '/sfx/' + f, O + '/sfx/SoundWeaver_MIT.txt')
print(sum(len(f) for _, _, f in os.walk(O)), '個檔')
