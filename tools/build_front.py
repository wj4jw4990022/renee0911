# v19.3：把 design-wip 的 design/buildings_front/full/*.png（外部 AI 正面建築，Claude 統一過）包成 js/front.js
# 用法：python3 tools/build_front.py <design/buildings_front/full 資料夾>
import base64, glob, json, os, sys
from PIL import Image
src = sys.argv[1]; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP = ['arena', 'bluehouse', 'chief', 'clinic', 'fountain', 'gate', 'graveyard', 'guild', 'home_1', 'home_2', 'home_3', 'home_4', 'house', 'inn', 'longhouse', 'monument',
        'office_1', 'office_2', 'office_3', 'office_4', 'redhouse', 'site', 'shop', 'smith', 'stable', 'station', 'tailor', 'tavern', 'temple',
        'coachstop', 'outpost_forest', 'outpost_oasis', 'outpost_mine', 'outpost_coast', 'outpost_snow', 'outpost_front', 'safe_wild', 'safe_forest', 'safe_base', 'safe_mine', 'safe_coast', 'safe_snow', 'safe_front']
out = {}
for k in KEEP:
    p = os.path.join(src, k + '.png'); im = Image.open(p)
    out[k] = [im.width, im.height, 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()]
js = '// 自動產生（tools/build_front.py），不要手改。正面建築：design-wip design/buildings_front/full（外部 AI 產圖、Claude 統一）\nconst BFRONT = ' + json.dumps(out, separators=(',', ':')) + ';\nconst BFIMG = {}; Object.keys(BFRONT).forEach(k => { const im = new Image(); im.src = BFRONT[k][2]; BFIMG[k] = im; });\n'
open(os.path.join(root, 'js', 'front.js'), 'w').write(js); print(len(out), len(js)); print('接著要跑 tools/swap_front.js、outpost_art.py、fountain_art.py，不然會變回舊圖')
