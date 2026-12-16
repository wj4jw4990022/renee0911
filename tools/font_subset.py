# v22.32（開發者 12/16「不然換字體？」→ 選甲源泉圓體）：介面字型換成源泉圓體 TW（SIL OFL，見 fonts/GenSenRounded2-OFL.txt），
#   只放「遊戲裡用到的字」做成兩個子集：中（500，內文）、粗（700，名字、標題、數字）。原本的粉圓只有一種粗細，要靠整頁描邊變粗，手機畫起來很頓。
# 用法：python3 tools/font_subset.py <放 GenSenRounded2TW-M.otf、GenSenRounded2TW-B.otf 的資料夾>
# 完整字型：https://github.com/ButTaiwan/gensen-font 的 otf/TW。改了遊戲文字、出現新字時重跑一次。
import glob, subprocess, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = set()
for f in glob.glob(os.path.join(root, 'js', '*.js')) + [os.path.join(root, 'index.html'), os.path.join(root, 'manifest.webmanifest')]:
    s |= set(open(f, encoding='utf-8').read())
s |= set(chr(c) for c in range(0x20, 0x7f))
s |= set('，。、！？：；「」『』（）《》〈〉…—～·・％＋－×÷→←↑↓★☆♪♥❤✓✔✕✗○●◎△▲▽▼□■◆◇０１２３４５６７８９')
tmp = os.path.join(root, 'tools', '_chars.txt')
open(tmp, 'w', encoding='utf-8').write(''.join(sorted(c for c in s if ord(c) >= 0x20)))
for w in ('M', 'B'):
    subprocess.run(['pyftsubset', os.path.join(sys.argv[1], f'GenSenRounded2TW-{w}.otf'), '--text-file=' + tmp, '--flavor=woff2', '--layout-features=*',
                    '--output-file=' + os.path.join(root, 'fonts', f'GenSenRounded2TW-{w}-sub.woff2')], check=True)
os.remove(tmp); print('ok', len(s), '字')
