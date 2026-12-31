# 圖片素材清單 第 2 步：照 extract.js 撈出來的圖，量外框、找哪個程式用，寫成清單（md）和看圖用的網頁（html）。
# 用法（在 repo 根目錄）：
#   node tools/asset_list/extract.js > /tmp/assets.json
#   python3 tools/asset_list/build.py /tmp/assets.json <輸出資料夾>
# 輸出：<輸出資料夾>/勇者經紀人_圖片素材清單.md、勇者經紀人_圖片素材清單.html
# 只讀程式和圖，不改圖、不改遊戲、不跑遊戲。
import base64, glob, html, io, json, os, re, subprocess, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = json.load(open(sys.argv[1], encoding='utf-8'))
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
VER = (re.search(r'<title>[^<]*?v?(\d+\.\d+)', open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()) or [None, '?'])[1]
COMMIT = subprocess.run(['git', '-C', ROOT, 'log', '-1', '--format=%h %cd', '--date=format:%m/%d'], capture_output=True, text=True).stdout.strip()

# ---------- 每一組圖：用在哪個畫面、存在哪、怎麼來的、畫風 ----------
G = {
 'ken':  ('人物', '勇者、村民、你（經紀人）的身體', '地圖上所有走來走去的人、屋裡、大事畫面',
          '`js/art.js` 的 `ART.ken`', '`map.js` `drawSprite`（換髮色膚色、加髮型、加 2 格外框後才畫）', '底圖是 Kenney 小人；遊戲裡畫的時候才描外框（`map.js` 1467 行「粗外框」），所以底圖量起來是細邊，畫面上是 2 格'),
 'emo':  ('人物', '頭上的心情泡泡（會動）', '地圖上人物頭上', '`js/art.js` 的 `ART.emo`', '`map.js` `emoStrip`',
          '原圖外框 1 格；12/17 起遊戲畫的時候外面再描一圈，畫面上是 2 格'),
 'mon':  ('怪物', '怪物、精英、魔王', '野外、打怪、怪物圖鑑、守門、闖村', '`js/art.js` 的 `ART.mon`', '`map.js` `drawMonster`、`monCanvas`；`wild.js` `monPic`', ''),
 'front':('房子', '村子、王都、據點的房子（正面）', '村子三層、王都、野外據點、看村子小地圖、跑業務小窗',
          '`js/front.js` 的 `BFRONT`（王都城門在 `map.js` 94 行；王都六棟在 `js/capart.js` 的 `CAPART`，12/22 換上，v23.10 已推）', '`map.js` 村子那段（`fName`、`VLAY`）、`wild.js`、`biz.js`、`vlook.js`、`vcard.js`',
          '換圖：把 png 放進 `docs/草圖/AI模式房屋/`，跑 `node tools/swap_front.js`；王都六棟放進裡面的「王都」資料夾，跑 `python3 tools/build_capart.py`'),
 'bld':  ('房子', '斜角小建築和路邊小東西（舊版）', '只剩路燈、長椅、木箱、木桶、花台還在畫（村子路邊、隱藏事件背景）', '`js/art.js` 的 `ART.bld`',
          '`map.js` `drawIso`（`p_lamp` 等）、`hidart.js`', '大部分是 v17 的斜角房子，v19 起房子改用正面圖，這裡只剩小東西在用'),
 'wild': ('野外', '野外的樹、石頭、草、柵欄、田', '草原、森林、荒地', '`js/art.js` 的 `ART.wild`', '`map.js` 野外那段（`zoneStrip`、`drawRideSpr`）', ''),
 'ride': ('野外', '馬、馬車、篷車', '騎馬、搭馬車、出門回來、跑業務', '`js/art.js` 的 `ART.ride`', '`map.js` `drawRideSpr`；`agwalk.js`、`trip.js`', ''),
 'room': ('屋裡', '屋裡的背景、家具、屋裡的人', '勇者的家、租屋、旅館、酒館、診所、事務所、鬥技場的路人', '`js/art.js` 的 `ART.room`（果汁杯在 `youth.js`）',
          '`map.js` `RM`、`rPerson`；`meet.js`、`biz.js`、`hidart.js`', '背景圖整張不透明，量不出外框，照規格樹 K2-6 是剖面小屋、外框兩格'),
 'ui':   ('圖示', '介面小圖示', '上方資訊、選單、說明框、跳字', '`js/art.js` 的 `ART.ui`', '`ui.js` `IC(名字)`；`map.js` 買東西跳字', ''),
 'ui+':  ('圖示', '後來補的介面圖示', '天氣（左上）、體力魔力藥水、小地圖', '`ui.js` 10～14 行、`life.js` 983 行', '`ui.js` `IC`', ''),
 'gear': ('裝備', '裝備圖示（現行）', '裝備頁、打造、倉庫、別的勇者手上的武器', '`js/loot.js` 的 `GEARIC`；套裝件自己的圖在 `js/tset.js` 的 `SET_IC`', '`loot.js` `gearGrid`、`gearURL`、`itURL`；`map.js` `eqGrid`；`tset.js` `setIcURL`',
          '顏色照地區和材質換；這裡用預設色'),
 'eq':   ('裝備', '舊的裝備圖（武器、防具）', '現在畫面上都沒在用（只有打不開的舊裝備頁會用防具圖）', '`js/art.js` 的 `ART.eq`、`ART.equrl`', '`map.js` `eqGrid`、`eqImg`（找不到新圖才用）',
          'v22.43 起武器改用新圖；防具圖只剩舊裝備頁'),
 'k6':   ('素材', '素材圖示（新）：少見部位、採集、加工品、皮布、雜項', '倉庫、打造、加工、掉落跳出來、採購單', '`js/icons6.js` 的 `K6IMG`（併進 `MAT_IMG`）',
          '`loot.js` `matImgTag`、`matFx`', '會蓋掉 `MAT_IMG` 同名的舊圖'),
 'mat':  ('素材', '怪物掉的素材圖示', '倉庫、打造、掉落跳出來', '`js/loot.js` 的 `MAT_IMG`', '`loot.js` `matImgTag`、`matFx`', ''),
 'k6b':  ('素材', '藥水、禮物、鑰匙圖示', '倉庫藥水、商店、送禮', '`js/icons6.js` 的 `K6IMG2`', '`ware.js`、`loot.js`', ''),
 'fac':  ('圖示', '跑業務六個對象的圖示', '業務頁（公會、村民、商會、外地、貴族、地下）', '`js/icons6.js` 的 `FACIMG`', '`biz.js` `facImg`', ''),
 'tre':  ('裝備', '寶物圖示', '寶物庫、開寶箱、他帶著的寶物', '`js/data.js` 的 `TRE_IMG`', '`loot.js`、`office9.js`', '規格樹 E：16 格、外框兩格粗'),
 'chest':('裝備', '寶箱、鑰匙圖示', '倉庫寶箱、開寶箱', '`js/loot.js` 的 `CHEST_IMG`、`KEY_IMG`', '`loot.js`、`ware.js`', ''),
 'misc': ('房子', '事務所舊的設施圖', '事務所剖面圖的屋頂、招牌、地基', '`js/office5.js` 的 `OF5_ORIG`', '`office5.js`', ''),
 'code': ('程式裡的小圖', '寫在程式裡的小圖（字排成的圖）', '隱藏事件、大事背景、墓園、提示手指、小書籤圖示等', '各檔案（見每張的位置）', '同一行的程式',
          '隱藏事件那批照程式的色盤上了色、加了程式會描的 2 格外框；其他的顏色是示意（程式裡另外上色），外框以程式為準'),
}
ORDER = ['ken', 'emo', 'mon', 'front', 'bld', 'wild', 'ride', 'room', 'ui', 'ui+', 'gear', 'eq', 'tre', 'chest', 'k6', 'mat', 'k6b', 'fac', 'misc', 'code']

FRONT_N = {'arena': '鬥技場', 'bluehouse': '藍屋（王都皇室房屋）', 'chief': '村長家', 'clinic': '診所', 'fountain': '噴水池', 'gate': '村口大門', 'graveyard': '墓園', 'guild': '公會',
  'home_1': '勇者的家 1', 'home_2': '勇者的家 2', 'home_3': '勇者的家 3', 'home_4': '勇者的家 4', 'house': '民宅', 'inn': '旅館', 'longhouse': '長屋', 'monument': '歷代勇者紀念碑',
  'office_1': '事務所 1 級', 'office_2': '事務所 2 級', 'office_3': '事務所 3 級', 'office_4': '事務所 4 級', 'redhouse': '紅屋（王都皇室房屋）', 'rent': '租屋', 'site': '空地',
  'shop': '商店', 'smith': '鐵匠鋪', 'stable': '馬廄', 'station': '驛站', 'tailor': '裁縫店', 'tavern': '酒館', 'temple': '神殿', 'CAPART.castle': '王城', 'CAPART.weapon': '大武具店', 'CAPART.theater': '大劇院', 'CAPART.auction': '拍賣場', 'CAPART.arena': '大競技場', 'CAPART.arena1': '大競技場（晚上）', 'CAPART.branch': '王都分部', 'CAPART.branch2': '空店面（分部還沒租）',
  'coachstop': '馬車站',
  'outpost_forest': '獵人小屋（森林據點）', 'outpost_oasis': '綠洲營地（荒地據點）', 'outpost_mine': '礦工營地（礦坑據點）', 'outpost_coast': '小漁港（海岸據點）',
  'outpost_snow': '山屋（雪山據點）', 'outpost_front': '前線堡壘（魔王城據點）', 'safe_wild': '安全點・草原', 'safe_forest': '安全點・森林', 'safe_base': '安全點・荒地',
  'safe_mine': '安全點・礦坑', 'safe_coast': '安全點・海岸', 'safe_snow': '安全點・雪山', 'safe_front': '安全點・魔王城', 'capgate': '王都城門'}
EMO_N = {}
UI_SKIP = set()
FAC_N = {'guild': '公會', 'vil': '村民', 'mer': '商會', 'out': '外地', 'noble': '貴族', 'under': '地下'}
K6B_N = {'pot_h0': '血量藥水 小', 'pot_h1': '血量藥水 中', 'pot_h2': '血量藥水 大', 'pot_s0': '體力藥水 小', 'pot_s1': '體力藥水 中', 'pot_s2': '體力藥水 大',
  'pot_m0': '魔力藥水 小', 'pot_m1': '魔力藥水 中', 'pot_m2': '魔力藥水 大', 'gift_cake': '甜點禮盒', 'gift_flower': '花束', 'gift_bento': '便當', 'key': '鑰匙'}
GEAR_N = {'onehand': '單手劍', 'twohand': '雙手劍', 'lance': '長槍', 'dagger': '匕首', 'bow': '弓', 'staff': '法杖', 'rod': '短杖', 'xbow': '弩', 'darts': '飛鏢', 'shield': '盾',
  'quiver': '箭袋', 'book': '魔法書', 'head': '頭', 'body': '身體', 'hand': '手', 'foot': '腳', 'acc': '飾品'}
ROOM_N = {'barkeep': '酒保', 'bed_clinic': '診所的床', 'bed_house': '家裡的床', 'bed_rent': '租屋的床', 'bedroll': '睡袋', 'bg_alley': '背景・小巷', 'bg_camp': '背景・營地',
  'bg_clinic': '背景・診所', 'bg_house': '背景・家', 'bg_office': '背景・事務所', 'bg_private': '背景・包廂', 'bg_rent': '背景・租屋', 'bg_tavern': '背景・酒館', 'bg_ug': '背景・地下',
  'bg_visit': '背景・拜訪', 'billboard': '看板', 'blk_clinic': '診所（黑底）', 'blk_house': '家（黑底）', 'blk_rent': '租屋（黑底）', 'bucket': '水桶', 'cam_man': '攝影師', 'coach': '教練',
  'counter': '櫃台', 'crate': '木箱', 'crib': '嬰兒床', 'cross': '十字架', 'ctable': '圓桌', 'dad': '爸爸', 'dish': '盤子', 'doctor': '醫生', 'dummy': '木人樁', 'fire0': '火 1',
  'fire1': '火 2', 'fire2': '火 3', 'flask': '藥瓶', 'foe_archer': '對手・弓手', 'foe_knight': '對手・騎士', 'foe_viking': '對手・維京', 'hood': '兜帽人', 'hooded': '兜帽人 2',
  'host': '主持人', 'iv': '點滴', 'lamp': '燈', 'mom': '媽媽', 'mug': '啤酒杯', 'patron': '酒客', 'pic': '畫', 'picnic': '野餐墊', 'placard': '牌子', 'rug': '地毯', 'stall': '攤子',
  'stool': '凳子', 'table': '桌子', 'winR_d': '右窗・白天', 'winR_n': '右窗・晚上', 'win_d': '窗・白天', 'win_n': '窗・晚上', 'cw0': '人群 1', 'cw1': '人群 2', 'cw2': '人群 3',
  'cw3': '人群 4', 'cw4': '人群 5', 'juice': '果汁杯'}
RIDE_N = lambda k: (k.replace('horse_runF_', '馬・往前跑 ').replace('horse_run_', '馬・跑 ').replace('horse_stand', '馬・站').replace('coach_', '馬車 ').replace('wagon_', '篷車 '))
KEN_N = {'07_00': '人物底圖 1', '07_01': '人物底圖 2', '07_02': '人物底圖 3', '07_04': '人物底圖 4', '08_02': '人物底圖 5', '08_03': '人物底圖 6', '09_03': '人物底圖 7', '09_04': '人物底圖 8'}
BLD_N = {'p_lamp': '路燈', 'p_crate': '木箱', 'p_barrel': '木桶', 'p_bench': '長椅', 'p_flowers': '花台'}
CODE_N = {'BY_PINE': '墓園的松樹', 'BY_FL': '墓前的花', 'BY_ST': '墓碑', 'ghost': '幽靈', 'stone': '石頭', 'bigstone': '大石頭', 'cross': '十字架', 'chest': '寶箱', 'fish': '魚',
  'house': '房子', 'city': '城鎮', 'board': '告示板', 'dog': '狗', 'bell': '鈴', 'bluestone': '藍色石頭', 'snowman': '雪人', 'snowsmall': '小雪人', 'golem': '石像', 'cart': '推車',
  'table': '桌子', 'fountain': '噴泉', 'axe': '斧頭', 'bag': '袋子', 'ladder': '梯子', 'lamp': '燈', 'mug': '杯子', 'fire0': '營火 1', 'fire1': '營火 2', 'fire2': '營火 3', 'heart': '愛心',
  'S5': '打造星星', 'G': '墓碑（結局小圖）', 'HW_CRUTCH': '受傷走回來撐的樹枝', 'HAND_PX': '「點牠」白手指', 'TF_BAG': '錢袋', 'R': '小地圖格', 'he': '書籤・勇者', 'case': '書籤・案子', 'office': '書籤・事務所',
  'gear': '書籤・裝備', 'hour': '書籤・沙漏', 'menu': '書籤・選單', 'CR': '礦坑水晶', 'IR': '冰柱', 'Y_JUICE': '果汁杯'}

EQ_N = {}
for i, a in enumerate(['布衣', '皮甲', '鎖子甲', '板甲']): EQ_N[f'armor{i}'] = a
for w, wn in [('sword', '劍'), ('bow', '弓'), ('dagger', '匕首'), ('staff', '杖')]:
    for i, m in enumerate(['木製', '鐵製', '鋼製', '秘銀']): EQ_N[f'{w}{i}'] = m + wn
WILD_N = {'atree': '樹（秋）', 'atreeD': '樹（秋、深）', 'atreeM': '樹（秋、中）', 'bush': '草叢', 'cactus': '仙人掌', 'farm': '農田', 'fcol': '花', 'fence': '柵欄', 'field': '田地',
  'fg0': '前景草 1', 'fg1': '前景草 2', 'g0': '地面 1', 'g1': '地面 2', 'g2': '地面 3', 'guard': '守衛（王都衛兵、擋路的守衛）', 'hay': '乾草堆', 'log': '木頭', 'mush': '蘑菇', 'pillar': '石柱',
  'pillar2': '石柱 2', 'rock': '石頭', 'sign': '木牌', 'skull': '骷髏', 'sprout': '芽', 'stree': '小樹', 'streeD': '小樹（深）', 'streeM': '小樹（中）', 'stump': '樹樁',
  'tree': '樹', 'treeD': '樹（深）', 'treeM': '樹（中）', 'xsign': '打叉木牌', 'satree': '小秋樹', 'satreeM': '小秋樹（中）', 'frB': '森林地面・下', 'frM': '森林地面・中', 'frT': '森林地面・上',
  'rB': '荒地地面・下', 'rM': '荒地地面・中', 'rT': '荒地地面・上', 'sB': '草原地面・下', 'sM': '草原地面・中', 'sT': '草原地面・上', 's0': '草地 1', 's1': '草地 2'}
def nice(o):
    g, k = o['g'], o['k']
    if isinstance(o.get('n'), str) and o['n']: return o['n']
    if g in ('emo', 'ui', 'ui+'): return k
    return {'eq': EQ_N, 'wild': WILD_N, 'front': FRONT_N, 'fac': FAC_N, 'k6b': K6B_N, 'gear': GEAR_N, 'room': ROOM_N, 'ken': KEN_N, 'bld': BLD_N, 'code': CODE_N}.get(g, {}).get(k) or (RIDE_N(k) if g == 'ride' else '')

# ---------- 畫出來 ----------
def img_of(o):
    if 'url' in o:
        im = Image.open(io.BytesIO(base64.b64decode(o['url'].split(',', 1)[1]))).convert('RGBA')
    else:
        h, w = len(o['rows']), max(len(r) for r in o['rows'])
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); P = im.load()
        for y, r in enumerate(o['rows']):
            for x, c in enumerate(r):
                if c and c.startswith('#'):
                    c = c.lstrip('#'); c = ''.join(ch * 2 for ch in c) if len(c) == 3 else c; P[x, y] = (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)
    return im

def outline(im):
    W, H = im.size; P = im.load()
    op = lambda x, y: 0 <= x < W and 0 <= y < H and P[x, y][3] >= 128
    dark = lambda x, y: op(x, y) and (P[x, y][0] * .3 + P[x, y][1] * .59 + P[x, y][2] * .11) < 85
    n_op = sum(1 for y in range(H) for x in range(W) if op(x, y))
    if not n_op: return '空白', 0, 0
    if n_op > W * H * .97: return '整張不透明', 0, 0
    b = d1 = d2 = 0
    for y in range(H):
        for x in range(W):
            if not op(x, y): continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if not op(x + dx, y + dy):
                    b += 1
                    if dark(x, y):
                        d1 += 1
                        if dark(x - dx, y - dy): d2 += 1
                    break
    r1, r2 = d1 / b, d2 / b
    if r1 >= .7 and r2 >= .55: return '粗邊 2 格', r1, r2
    if r1 >= .7: return '細邊 1 格', r1, r2
    if r1 >= .35: return '外框不完整', r1, r2
    return '沒有深色外框', r1, r2

# ---------- 哪個程式用 ----------
JS = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'js', '*.js'))):
    b = os.path.basename(f)
    if b in ('art.js', 'front.js', 'fountain.js', 'icons6.js', 'capart.js'): continue
    t = open(f, encoding='utf-8').read()
    JS[b] = re.sub(r"data:image/[^'\"`]+", '', t)
JS['index.html'] = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

def users(o):
    g, k = o['g'], o['k']
    if k.startswith('CAPART.'): return ['capital.js', 'branch.js', 'capnew.js'] + (['horse.js（路上遠景）'] if k == 'CAPART.castle' else [])
    if g == 'bld': return {'p_lamp': ['map.js（村子路燈）', 'hidart.js'], 'p_bench': ['hidart.js']}.get(k, [])
    if g in ('ken', 'emo', 'mon', 'k6', 'mat', 'tre', 'gear', 'chest', 'k6b', 'fac', 'eq', 'misc'): return None   # 程式組字叫用，看那一組的說明
    if g == 'code': return [o['src']]
    q = re.escape(k)
    if g in ('ui', 'ui+'):
        pat = re.compile(r"(IC\(|ui\[|TIPA\(|tfUi\(|buyImg\(|\bic\s*:\s*|data-ic=\\?[\"']?|ICS?\s*\(|\[\s*)['\"]" + q + r"['\"]")
    else:
        alt = {'front': [k, k.rsplit('_', 1)[0] if re.search(r'_\d$', k) else k], 'bld': [k, k[2:] if k.startswith('p_') else k]}.get(g, [k])
        pat = re.compile('|'.join(r"['\"`]" + re.escape(a) + r"['\"`_]" for a in set(alt)) + (r'|\.' + q + r'\b' if g == 'room' else ''))
    r = [f for f, t in JS.items() if pat.search(t)]
    if not r:   # 程式組字叫用（例：'horse_run_' + 格數、'cw' + i）或放在表裡
        base = re.sub(r'(_?\d+|_[dn])$', '', k)
        p2 = re.compile(r"['\"`]" + re.escape(base) + (r"_?['\"`]|" if base != k else '') + r"['\"`]" + q + r"['\"`]")
        r = [f + '（組字）' if base != k else f for f, t in JS.items() if p2.search(t)]
    if not r and g in ('ui', 'ui+'): r = [f for f, t in JS.items() if re.search(r"['\"]" + q + r"['\"]", t)]
    return r

# ---------- 畫風結論 ----------
NEW_FRONT = {os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, 'docs/草圖/AI模式房屋/*.png')) if not os.path.basename(p).startswith('暫用_')}
def verdict(o, meas):
    g, k = o['g'], o['k']
    if g == 'front':
        if k == 'capgate': return '新', '12/17 重畫、2 格外框'
        if k == 'smith': return '新', 'v22.37 Claude 畫'
        if k in NEW_FRONT: return '新', 'v22.47～v22.50、12/18 重畫（`docs/草圖/AI模式房屋/`）'
        if o['k'].startswith('CAPART.'): return '新', ''
        if k == 'fountain': return '新', '12/23 重畫（`tools/fountain_art.py`）'
        if k.startswith('outpost_'): return '新', '12/23 重畫（`tools/outpost_art.py`）'
        if k.startswith('safe_'): return '不用', 'v23.09 起安全點改用程式畫的香菇木、仙人掌等（artkit.js akSafe），舊圖沒在畫'
        if k in ('house', 'coachstop'): return '新', '開發者 12/23 看過對照圖，選維持現在的樣子'
        if meas == '粗邊 2 格': return '沒重畫', '外框是 2 格，但還是 v19 外部 AI 畫的圖，12/16 畫風修正那批沒有重畫'
        return '舊', '還是 v19 外部 AI 畫的圖，外框不是 2 格（' + meas + '）'
    if g == 'ken': return '新', '畫的時候才描 2 格外框'
    if g == 'emo': return '新', '畫的時候外面再描一圈，變 2 格'
    if g == 'eq': return ('不用', '只有舊的裝備頁會用，那一頁現在沒有按鈕能打開') if k.startswith('armor') else ('不用', 'v22.43 起武器改用新裝備圖（GEARIC）')
    if g == 'mat' and o.get('cover'): return '不用', '被 K6 同名新圖蓋掉，遊戲裡看不到'
    if g == 'bld' and k not in ('p_lamp', 'p_bench'): return '不用', 'v17 斜角圖，v19 房子改正面圖後沒在畫'
    if g == 'room' and (meas == '整張不透明' or k.startswith(('bg_', 'blk_'))): return '背景', '整張背景，沒有外框'
    if g == 'wild' and o.get('fill', 0) > .75: return '背景', '地面、天空這類一整塊的底圖，沒有外框'
    if g == 'code' and not o.get('real'): return '看程式', '程式畫的時候才上色，外框照程式'
    if g == 'misc': return '背景', '只借屋頂、招牌、地基'
    if k == 'z0e': return '新', '人工看過：粗邊 2 格，只有王冠兩側 1 格，程式會誤量成細邊'
    if meas == '粗邊 2 格': return '新', ''
    if meas == '整張不透明': return '背景', ''
    return '舊', meas

# ---------- 跑一遍 ----------
mat_keys = {o['k'] for o in A if o['g'] == 'k6'}
for o in A:
    if o['g'] == 'mat' and o['k'] in mat_keys: o['cover'] = 1
rows_by_g = {}
for o in A:
    if o['g'] == 'code' and o['k'] == 'R' and o['src'].startswith('ui.js'): continue   # 跟 ui+ 的小地圖同一張
    im = img_of(o); m, r1, r2 = outline(im)
    if o['k'] == 'z0e': m = '粗邊 2 格（只有王冠兩側 1 格）'   # 人工看過，程式會誤量
    o['fill'] = sum(im.getchannel('A').histogram()[128:]) / max(1, im.width * im.height)
    v, why = verdict(o, m)
    us = users(o)
    b = io.BytesIO(); im.save(b, 'PNG')
    rows_by_g.setdefault(o['g'], []).append(dict(o=o, w=im.width, h=im.height, m=m, v=v, why=why, us=us, n=nice(o), uri='data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()))

# 草圖、原圖檔案
DRAFT = []
for pat in ['docs/草圖/**/*', '草圖/**/*', 'tools/ai_art/*', 'icons/*']:
    for p in sorted(glob.glob(os.path.join(ROOT, pat), recursive=True)):
        if not re.search(r'\.(png|jpe?g|gif|webp)$', p, re.I): continue
        rel = os.path.relpath(p, ROOT)
        try:
            im = Image.open(p); w, h = im.size; t = im.convert('RGB'); t.thumbnail((160, 120)); b = io.BytesIO(); t.save(b, 'JPEG', quality=70)
            uri = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
        except Exception: w = h = 0; uri = ''
        kind = '手機圖示' if rel.startswith('icons/') else '換房子用的原圖（進遊戲的版本）' if re.match(r'docs/草圖/AI模式房屋/[^/]+\.png$', rel) else '舊房子圖（已換掉）' if '舊檔案' in rel else '原圖' if ('原圖' in rel or 'ai_art' in rel) else '草圖'
        DRAFT.append(dict(rel=rel, w=w, h=h, uri=uri, kind=kind))

# 程式現場畫的（沒有存成圖）
LIVE = [
 ('map.js', '村子地形、階梯、池塘、野外地面、礦坑、海岸、雪山、魔王城地形、天空、天氣、屋內剖面小屋、新家具（v20.87）、在家吃飯的桌子凳子和食物（v22.98）、馬廄和旅館的房間（v21.26）、跳字、傷害數字'),
 ('wild.js', '藤蔓、繩子、木梯、礦坑水晶和礦車、海岸、守門的柵門、小地圖卡'),
 ('hidart.js', '隱藏事件和大事畫面的背景（山、雨、雪、霧、牆、地板）'),
 ('gwin.js', '打倒守門的勝利畫面（白閃、橫幅、柵門拉開）'),
 ('mcamp.js', '野外帳篷、營火'), ('ot.js', '加班野外晚餐（柴堆、串肉、便當盒）、喝藥水'),
 ('tufa2.js', '突發事件的小道具'), ('lifev.js', '婚禮、喜酒、道別等人生大事'), ('trip.js', '出門回來、搭馬車'), ('raid.js', '半夜魔物闖村'), ('defgate.js', '怪物潮：柵欄、拒馬、傭兵的箭'),
 ('daily.js', '每天固定時間的小事'), ('care.js', '照顧頁陪他做的動畫'), ('craftfx.js', '做藥水、強化的動畫'), ('smith.js', '打造敲鐵砧'),
 ('tset.js', '套裝蓋章、湊齊演出'), ('office5.js', '事務所剖面五間'), ('bye.js', '過世的信、墓園'), ('letter_home.js', '寫給家裡的信（牛皮紙）'),
 ('potrun.js', '緊急送藥'), ('vcard.js', '旅館廣場民宅小卡上的小畫面'), ('agwalk.js', '你跑業務走在路上'), ('tip51.js', '守門「點牠」手指、驚嘆號'),
 ('drama.js', '大事開場標題卡'), ('biz.js', '跑業務小窗'), ('meet.js', '經紀人列小場景'),
]

# ---------- 寫 md ----------
VMARK = {'新': '✅ 新', '舊': '⚠️ 舊', '沒重畫': '🔸 沒重畫', '背景': '背景', '不用': '（不用）', '看程式': '看程式'}
L = [f'# 勇者經紀人｜圖片素材清單（v{VER}，GitHub {COMMIT}）', '',
     '**用途**：查圖不用進遊戲。遊戲裡的圖幾乎都存在程式裡（不是一張一張圖檔），這份把它們全部列出來：叫什麼、多大、用在哪個畫面、哪個程式用、是不是新畫風（外框 2 格粗）。',
     '**看圖**：專案資料夾 `圖片素材清單/勇者經紀人_圖片素材清單.html`，打開就是每張圖的縮圖，可以打字找、只看舊畫風（不用進遊戲）。',
     '**怎麼更新**：每次推新版跑一次（在 repo 根目錄）：`node tools/asset_list/extract.js > /tmp/a.json && python3 tools/asset_list/build.py /tmp/a.json /tmp/al`，md 放 repo `docs/`，md 和 html 都放專案資料夾 `圖片素材清單/`（html 有縮圖、檔案大，不放 repo）。',
     '**外框怎麼量的**：程式看每張圖最外圈那一格是不是深色、往裡一格是不是也是深色。「粗邊 2 格」＝新畫風；「細邊 1 格」「外框不完整」「沒有深色外框」＝不是新畫風。有些圖是遊戲畫的時候才描外框（人物、心情泡泡），清單裡照遊戲畫面算。', '']
cnt = {}
for g in ORDER:
    for r in rows_by_g.get(g, []): cnt[r['v']] = cnt.get(r['v'], 0) + 1
L.append(f"**總共 {sum(cnt.values())} 張**：新畫風 {cnt.get('新', 0)}、舊畫風 {cnt.get('舊', 0)}、外框對但沒重畫 {cnt.get('沒重畫', 0)}、整張背景 {cnt.get('背景', 0)}、要看程式 {cnt.get('看程式', 0)}、已經不用 {cnt.get('不用', 0)}。另外還有程式現場畫、沒有存成圖的（第三節），和草圖檔（第四節）。")
L += ['', '## 一、舊畫風的圖（還沒換成粗邊 2 格）', '', '⚠️ 舊＝外框不是 2 格粗。🔸 沒重畫＝外框量起來是 2 格，但圖本身是早期畫的，12/16 畫風修正那批沒重畫（看起來可能跟新的不太一樣，要不要重畫請開發者看圖決定）。', '']
old = [(g, r) for g in ORDER for r in rows_by_g.get(g, []) if r['v'] in ('舊', '沒重畫')]
og = {}
for g, r in old: og.setdefault(g, []).append(r)
for g in ORDER:
    if g not in og: continue
    rs = og[g]
    for vv in ('舊', '沒重畫'):
        rr = [r for r in rs if r['v'] == vv]
        if not rr: continue
        L.append(f"- **{G[g][1]}**｜{VMARK[vv]}（{len(rr)} 張）：" + '、'.join(f"{r['n'] or r['o']['k']}（`{r['o']['k']}`）" for r in rr))
        why = sorted({r['why'] for r in rr if r['why']})
        if why: L.append(f"  - 原因：{'；'.join(why)}")
L += ['', '## 二、每一組圖', '']
for g in ORDER:
    rs = rows_by_g.get(g)
    if not rs: continue
    cat, title, screen, store, code, note = G[g]
    if g == 'bld': screen = '只剩路燈（村子路邊）、長椅（隱藏事件背景）還在畫，其他都沒在用'
    L += [f'### {cat}・{title}（{len(rs)} 張）', '', f'- 用在：{screen}', f'- 存在：{store}', f'- 程式：{code}']
    if note: L.append(f'- 備註：{note}')
    L += ['', '| 代號 | 名字 | 大小 | 外框（量的） | 畫風 | 哪個程式用 |', '|---|---|---|---|---|---|']
    for r in rs:
        us = '（看上面「程式」）' if r['us'] is None else ('、'.join(r['us']) if r['us'] else ('沒在用' if r['v'] == '不用' else '找不到（可能沒在用）'))
        L.append(f"| `{r['o']['k']}` | {r['n']} | {r['w']}×{r['h']} | {r['m']} | {VMARK[r['v']]}{('：' + r['why']) if r['why'] and r['v'] != '新' else ''} | {us} |")
    L.append('')
L += ['## 三、程式現場畫的（沒有存成圖，要看樣子看草圖或進遊戲）', '', '這些是程式一格一格畫的，沒有圖可以列；新畫的都照「外框 2 格粗」畫（規格樹 K總-6）。', '', '| 檔案 | 畫什麼 |', '|---|---|']
L += [f'| `js/{f}` | {d} |' for f, d in LIVE]
L += ['', '## 四、草圖和原圖檔案（不在遊戲裡，給人看的）', '', '| 檔案 | 種類 | 大小 |', '|---|---|---|']
L += [f"| `{d['rel']}` | {d['kind']} | {d['w']}×{d['h']} |" for d in DRAFT]
L += ['', '專案資料夾（claude.ai 專案的檔案）另外還有很多試跑截圖和草圖，那些是討論用的，不在這份清單裡。', '']
open(os.path.join(OUT, '勇者經紀人_圖片素材清單.md'), 'w', encoding='utf-8').write('\n'.join(L))

# ---------- 寫 html ----------
E = html.escape
H = ['<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
     f'<title>勇者經紀人 圖片素材清單 v{VER}</title><style>',
     'body{font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif;margin:0;background:#f6f0e2;color:#3f2631}header{position:sticky;top:0;background:#3f2631;color:#fff;padding:10px 14px;z-index:2}',
     'header h1{font-size:17px;margin:0 0 6px}header input{width:100%;box-sizing:border-box;padding:7px;border-radius:6px;border:0;font-size:15px}.f{margin-top:6px;font-size:13px}.f label{margin-right:10px}',
     'main{padding:10px 12px}h2{font-size:16px;margin:22px 0 4px;border-bottom:2px solid #3f2631}p.d{font-size:13px;margin:2px 0 8px;color:#6a4a3a}',
     '.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}.c{background:#fff;border:2px solid #3f2631;border-radius:8px;padding:6px;font-size:12px;text-align:center}',
     '.c .im{height:84px;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/12px 12px;border-radius:4px;margin-bottom:4px}',
     '.c img{image-rendering:pixelated;max-width:100%;max-height:84px}.c b{display:block;font-size:13px}.c code{font-size:11px;color:#7a6a5a;word-break:break-all}',
     '.t{display:inline-block;padding:1px 6px;border-radius:9px;font-size:11px;margin-top:3px}.t新{background:#d8f0d0}.t舊{background:#ffd9b0}.t沒重畫{background:#ffeeb0}.t背景,.t不用,.t看程式{background:#e6e6e6}',
     '.u{color:#7a6a5a;font-size:11px;margin-top:2px}.hide{display:none}</style></head><body>',
     f'<header><h1>勇者經紀人 圖片素材清單（v{E(VER)}）</h1><input id="q" placeholder="找名字或代號，例如：酒館、史萊姆、tavern"><div class="f">',
     '<label><input type="checkbox" id="old"> 只看舊畫風和沒重畫</label><label><input type="checkbox" id="dr" checked> 顯示草圖</label></div></header><main>',
     f'<p class="d">共 {sum(cnt.values())} 張遊戲圖：新畫風 {cnt.get("新", 0)}、舊畫風 {cnt.get("舊", 0)}、外框對但沒重畫 {cnt.get("沒重畫", 0)}、背景 {cnt.get("背景", 0)}。「舊」＝外框不是 2 格粗。點一張看大圖。清單文字版：勇者經紀人_圖片素材清單.md</p>']
for g in ORDER:
    rs = rows_by_g.get(g)
    if not rs: continue
    cat, title, screen, store, code, note = G[g]
    H.append(f'<section><h2>{E(cat)}・{E(title)}（{len(rs)}）</h2><p class="d">用在：{E(screen)}｜存在：{E(store.replace("`", ""))}｜程式：{E(code.replace("`", ""))}{("｜" + E(note.replace("`", ""))) if note else ""}</p><div class="g">')
    for r in rs:
        z = max(1, min(4, 84 // max(r['w'], r['h'], 1)))
        us = '' if r['us'] is None else ('、'.join(r['us']) if r['us'] else '找不到誰用')
        H.append(f'<div class="c" data-v="{r["v"]}" data-s="{E(r["n"] + " " + r["o"]["k"] + " " + title + " " + cat)}"><div class="im"><img src="{r["uri"]}" width="{r["w"] * z}" height="{r["h"] * z}" alt=""></div>'
                 f'<b>{E(r["n"] or r["o"]["k"])}</b><code>{E(r["o"]["k"])}</code> {r["w"]}×{r["h"]}<br><span class="t t{r["v"]}">{E(r["v"])}・{E(r["m"])}</span>' + (f'<div class="u">{E(us)}</div>' if us else '') + '</div>')
    H.append('</div></section>')
H.append('<section class="drs"><h2>草圖和原圖檔案（不在遊戲裡）</h2><div class="g">')
for d in DRAFT:
    H.append(f'<div class="c dr" data-v="草圖" data-s="{E(d["rel"] + " " + d["kind"])}"><div class="im">' + (f'<img src="{d["uri"]}" alt="" style="image-rendering:auto">' if d['uri'] else '') +
             f'</div><b>{E(os.path.basename(d["rel"]))}</b><code>{E(os.path.dirname(d["rel"]))}</code><br><span class="t">{E(d["kind"])}</span></div>')
H.append('</div></section></main><script>')
H.append('''const q=document.getElementById('q'),old=document.getElementById('old'),dr=document.getElementById('dr');
function f(){const s=q.value.trim().toLowerCase();document.querySelectorAll('.c').forEach(c=>{let on=!s||c.dataset.s.toLowerCase().includes(s);if(old.checked&&c.dataset.v!=='舊'&&c.dataset.v!=='沒重畫')on=false;if(!dr.checked&&c.classList.contains('dr'))on=false;c.classList.toggle('hide',!on);});
document.querySelectorAll('section').forEach(x=>x.classList.toggle('hide',!x.querySelector('.c:not(.hide)')));}
q.addEventListener('input',f);old.addEventListener('change',f);dr.addEventListener('change',f);
document.querySelectorAll('.c img').forEach(i=>i.addEventListener('click',()=>{const w=window.open('');if(!w)return;const b=w.document.body;b.style.cssText='margin:0;background:#222;display:flex;align-items:center;justify-content:center;height:100vh';const n=new Image();n.src=i.src;n.style.cssText='image-rendering:pixelated;max-width:96vw;max-height:96vh;min-width:50vw;object-fit:contain';b.appendChild(n);}));''')
H.append('</script></body></html>')
open(os.path.join(OUT, '勇者經紀人_圖片素材清單.html'), 'w', encoding='utf-8').write('\n'.join(H))
print('ok', cnt, len(DRAFT))

# ---------- 手寫的補充：extract.js 撈不到、寫在程式裡直接畫的（12/22） ----------
def patch():
    p = os.path.join(OUT, '勇者經紀人_圖片素材清單.md'); t = open(p, encoding='utf-8').read()
    def after(key, rows):
        nonlocal t
        i = t.find(key)
        if i < 0: print('補充找不到位置：', key); return
        j = t.index('\n', i) + 1; t = t[:j] + rows + '\n' + t[j:]
    after('| `好痛` |', EX_EMO); after('| `空心` |', EX_IC); after('| `js/craftfx.js` |', EX_JS)
    open(p, 'w', encoding='utf-8').write(t.rstrip() + '\n\n' + EX_ART)
EX_EMO = '| `流血` | 流血（受傷，兩滴血） | 19×19 | 細邊 1 格 | ✅ 新 | `map.js`（EMO_OF 上面，借「好痛」的泡泡框） |'
EX_IC = '| `雞腿` | 雞腿 | 14×14 | 粗邊 2 格 | ✅ 新 | why.js（程式裡直接畫） |\n| `破旗` | 破旗 | 17×16 | 粗邊 2 格 | ✅ 新 | why.js（程式裡直接畫） |\n| `好旗` | 好旗 | 15×15 | 粗邊 2 格 | ✅ 新 | why.js（程式裡直接畫） |\n| `空錢包` | 空錢包 | 16×14 | 粗邊 2 格 | ✅ 新 | why.js（程式裡直接畫） |\n| `往下箭` | 往下箭 | 12×11 | 粗邊 2 格 | ✅ 新 | why.js（程式裡直接畫） |'
EX_JS = '| `js/fightfx.js` | 打倒怪掉的錢：小金幣 `ff_coin`、一小疊硬幣 `ff_pile`、一疊小鈔票 `ff_bill`、一袋錢 `ff_bag`（外框兩格；後三張已放進 v23.10，已推） |\n| `js/grass5.js` | 草原中段小期待：烤雞、南瓜濃湯、莓果派、提燈、稻草人大王黑影、武器亮光 |\n| `js/backtale.js` | 離線回來講趣事的 11 個小畫面：蘿蔔、母雞、帽子、稻草人、青蛙、靴子、貓籃子、南瓜、地鼠、羊等 |'
EX_ART = """## 程式直接畫的小東西（`js/artkit.js`，§美-1，12/22，v23.09）

外框都是 2 格，由 `akArt` 自動描。

| 名字 | 是什麼 | 用在哪 |
|---|---|---|
| `akWell、akGarden、akLaundry` | 水井、菜園、曬衣繩 | 村子 |
| `akLamp` | 路燈（日、夜） | 王都 |
| `akBeam、akLantern` | 木架、吊燈 | 礦坑 |
| `akFlag、akTorch` | 紅旗、火把 | 魔王城 |
| `akIce` | 冰柱 | 雪山 |
| `AK_SAFE` | 香菇木、仙人掌盆栽、礦石箱、曬魚架、雪堆、骨頭堆 | 各區入口 |
| `akHall、akChand、akTable、akCandle、akFood` | 晚宴的房間、吊燈、長桌、燭台、菜 | 貴族晚宴 |
| `akOldHome、akTree` | 老家的房子、蘋果樹 | 回老家 |
| `akFence、akStall` | 柵欄、攤子（好的、壞的） | 魔物闖村 |
| `dfWall、dfSpike、dfPlank、dfArrow` | 削尖的木柵欄（好的、撞破的）、拒馬、掉在地上的木板、箭 | 怪物潮（`js/defgate.js`） |
| `akBaby、akTowel、akStar、akBox` | 寶寶、毛巾、星星、搬家箱子 | 演出 |
| `akThink、akSay、akSign` | 小泡泡、台詞泡泡、橫幅牌子 | 演出、屋裡 |
| `圖示：馬、喇叭、音符、音量` | 選單圖示 | 照顧、設定、賽馬 |

## 草原坑洞的圖（`js/dunart.js`、`js/dungeon.js`，§F3-洞，12/22，v23.10 已推）

外框都是 2 格 #3f2631，程式直接畫，沒有存成圖檔。

| 名稱 | 是什麼 | 用在哪 |
|---|---|---|
| `moleKing` | 草帽地鼠王：平常、生氣、拍地、累了各 2 格；普通、困難、惡夢三種顏色 | 坑洞第 3 關 |
| `miniMole` | 小地鼠 | 坑洞第 2 關 |
| `bundle、cloth、crate` | 布包、掀開的布、木箱 | 鑑定 |
| `hat、carrot、coin、shard、potion` | 草帽、蘿蔔、金幣、守田人碎片、藥水 | 坑洞、碎片 |
| `caveCv` | 三層洞穴的剖面、泥土 | 坑洞 |
| `stagebg.js` 的 `soil、walls、shroom` | 土裡的草根、石頭、骨頭、陶罐、水晶；洞壁紋路、爪痕、小地道；發光的菇（藍綠、紫）（12/24，v23.39） | 坑洞 |
| `dunHole` | 草原地圖上的坑洞（石頭、木樁、繩子） | 草原地圖、洞口小卡 |
| `woodart.js` 的 `spider` | 織巢大蛛：平常、鼓臉頰、生氣、撲、落地、累了、翻肚；普通、困難、惡夢三種顏色（12/29，等推上線） | 樹洞第 3 關、選副本 |
| `woodart.js` 的 `tree、web` | 森林的老樹（包著蛛網、露出樹洞）、會斷掉的蛛網（等推上線） | 森林地圖、樹洞打開、小卡 |
| `woodart.js` 的 `cave、cocoon、mini、ball、wrapped、bundle、wisp、shard` | 樹洞裡面、吊著的絲繭、小蜘蛛、絲球、被絲包住的他、包著套裝的絲繭、飄走的絲、蛛絲碎片（等推上線） | 樹洞、鑑定、碎片 |
| `dunIcon` | 副本圖示：洞口和梯子（19×17，所有副本共用，不換） | 右上「選單」下面的副本快捷 |

## 故事線動畫的圖（`js/storyplay.js`，§故-2-3-演，12/22，v23.12 已推上線）

外框都是 2 格 #3f2631，程式直接畫，沒有存成圖檔。人物、村子、草原、怪物、金幣用現有的圖。

| 名稱 | 是什麼 | 用在哪 |
|---|---|---|
| 鐵匠鋪裡面 | 石牆、爐子、架子、木箱；煙囪、木樑、鐵鍊、盾牌、馬蹄鐵、風箱（`js/stagebg.js`，12/24，v23.39） | 第一段、第三段 |
| 街上的路燈、插劍的木桶 | 近看用的大張（`js/stagebg.js`，12/24，v23.39） | 鐵匠鋪門口、坑洞回村鑑定 |
| 斗篷客人 | 看不到臉的客人 | 第一段回憶 |
| 斷劍、委託單、野豬牙、布包、拓印、燒焦的布 | 手上拿的東西 | 三段 |
| 野豬窩、土堆、骨頭 | 草原深處 | 第二段 |
| 特寫三張 | 斷劍、燒焦的布、拓印 | 第二段 |
| 事務所裡面 | 門、公佈欄、窗、吊燈、畫、桌子 | 第 2、3 章開頭、留一手的結局 |
| 他的房間 | 床、小燈、門 | 第 2 章晚上 |
| 小屋（外面、裡面） | 刻滿閉眼記號的小屋、掛滿劍的牆 | 第 3 章 |
| 森林舊爐子、鐵盒、腳印、燒掉的事務所 | 森林場景的東西 | 第 2、3 章現場 |
| 斗篷人（正面、背面、掀開帽子） | 背後繡著閉著的眼睛 | 第 2、3 章現場 |
| 帳本（合上、打開）、撕下的頁、信、長布包、修好的舊劍、名單 | 手上拿的東西 | 第 2、3 章 |
| 特寫六張 | 最舊那頁、撕掉的邊、信的封口、斗篷人的臉、刻名字的劍、名單 | 第 2、3 章 |
| 商隊：金老闆的高帽和金鍊、黑衣人的帽兜、車夫的草帽 | 蓋在現有的小人上 | 消失的商隊各章（`js/story_mer.js`） |
| 商隊：翻倒的篷車、暗格、綁繩子的貨箱、鞋 | 荒地場景的東西 | 商隊第 1 章 |
| 商隊：沙丘、腳印拖痕、帳篷、行李、毯子裡睡的人 | 黃昏和晚上的荒地 | 商隊第 2 章 |
| 商隊：貨倉（石牆、床、毯子、睡著的人）、坑道（木架、鐵軌、燈） | 礦坑裡面 | 商隊第 3、4 章 |
| 商隊：點燈的篷車（兩格輪子）、車輪的記號 | 坑道裡的車 | 商隊第 4 章 |
| 商隊：貨單、地圖、名牌、湯、錢袋、商會的牌子、燈 | 手上、桌上、委託單 | 商隊各章 |
| 商隊特寫：貨單、牆上的名字、名牌正反面、地圖五格、錢袋 | 放大看的圖 | 商隊各章 |
| 雙面人：灰鼠（戴帽、沒戴帽）、攤主、送信的人、守燈塔的人、戴兜帽的他 | 蓋在現有的小人上 | 雙面人各章（`js/story_under.js`） |
| 雙面人：事務所打開的窗、黑市的攤子和小燈 | 事務所、礦坑裡面 | 雙面人開頭、第 1 章 |
| 雙面人：晚上和天亮的海邊、兩座燈塔、礁石、燈塔裡疊到塔頂的書架 | 海岸的場景 | 雙面人第 2、3 章 |
| 雙面人：點燈的小船 | 海面上 | 雙面人第 4 章 |
| 雙面人：抄本、一疊紙、鑰匙、紀錄本、舊帳本、兩面硬幣（大、小、側面）、被吹走的帽子、腳印 | 手上、桌上、地上、委託單 | 雙面人各章 |
| 雙面人特寫：抄本、鑰匙、書架年份、紀錄本封面和翻開、灰鼠的臉 | 放大看的圖 | 雙面人各章 |
| 最深處的聲音：帽子有雪的隊長、冰裡穿舊盔甲的人、披毯子的人、冰裡睡著的五個人、據點的人 | 蓋在現有的小人上 | 最深處的聲音各章（`js/story_out.js`） |
| 最深處的聲音：滿月的海、水底（水草、光線、氣泡） | 海岸的場景 | 第 1 章 |
| 最深處的聲音：冰洞、冰柱、一格一格的冰（小、大、很新、裂開、破掉） | 雪山的場景 | 第 2～4 章 |
| 最深處的聲音：貝殼（暗、亮）、徽章、徽章的畫、日記（合、開）、旗子、牌子、外衣、碎冰、拖痕、腳印、火盆 | 手上、桌上、地上、委託單 | 各章 |
| 最深處的聲音特寫：貝殼、徽章、紙上的徽章、日記封面、撕掉的後半本、寫你的那一頁、牌子、冰裡的手 | 放大看的圖 | 各章 |
| 證物：不亮的貝殼 | 案件簿 | 第 1 章（`js/story.js`） |
| 四個職業的衣服（戰士、弓手、法師）、每次轉職加的東西（肩邊、大肩甲、箭筒、皮背心、水晶球、飛刀帶、短刀、金邊） | 蓋在勇者身上 | 規格樹 B6-1（`js/clslook.js`） |
| 經紀人的種族特徵（精靈長耳、魔族角、樹人葉子、妖狐耳朵和尾巴、天使光環和翅膀；站著和躺著） | 蓋在經紀人身上 | 規格樹 H1-3（`js/agentlook.js`） |
| 經紀人專用髮型 7 種、衣服 5 種（裙裝、褲裝、西裝、背心、長大衣）、配件 6 種（眼鏡、單片眼鏡、眼罩、小花、蝴蝶結、圍巾） | 蓋在經紀人身上 | 規格樹 H1-3（`js/agentlook.js`） |
| 精靈伯爵：伯爵（戴家徽、手包布、背影、跪下）、管家（戴帽、脫帽）、從前那位勇者（背影、臉被光遮住） | 蓋在現有的小人上 | 精靈伯爵的請託各章（`js/story_noble.js`） |
| 精靈伯爵：坐著、睡著、站起來的雪怪 | 雪怪窩 | 第 2 章 |
| 精靈伯爵：伯爵家（白天、拉上窗簾）、去王都的路、馬車裡面、雪怪窩、丟掉的營地、擺滿瓶子的冰洞、白光 | 場景 | 各章 |
| 精靈伯爵：請帖、茶杯、茶壺、錶盒、懷錶（合、開）、閉眼盒子、兩半照片、紙堆、帳篷、瓶子、圍巾、家徽、帽子、毯子、雪球、委託單 | 手上、桌上、地上 | 各章 |
| 精靈伯爵特寫：蠟印、第四個杯子、懷錶、半張照片、合照（用你的長相）、刮出來的半個字、寫著你名字的瓶子、牌子 | 放大看的圖 | 各章 |
| 證物：伯爵的請帖 | 案件簿 | 第 1 章（`js/story.js`） |
| 被遺忘的勇者：公會長（戴帽、脫帽）、阿遠（披斗篷、拿下帽子、手臂包布、一百二十年前）、手按著手臂的斗篷人 | 蓋在現有的小人上 | 被遺忘的勇者各章（`js/story_guild.js`） |
| 被遺忘的勇者：會動的盔甲（站著、眼睛亮、舉劍） | 守衛室 | 第 2 章 |
| 被遺忘的勇者：公會裡面（名牌牆、櫃台）、走去公會的路（白天、傍晚）、魔王城裡面（守衛室、走廊大門、月光階梯大廳、王座） | 場景 | 各章 |
| 被遺忘的勇者：名牌、鏟平的木板、拓印、炭筆、鐵鎚、小燈、日記後半本、拼好的日記、他的劍（乾淨、帶血、包起來）、帶血的布、舊本子 | 手上、桌上、地上 | 各章 |
| 被遺忘的勇者特寫：鏟平的那塊、石頭上的半個字、拓印、日記兩頁、寫著你名字的最後一頁、劍柄和血、帶血的布、阿遠的臉、念紀錄的本子、牆上那句話、拓印背面的名字 | 放大看的圖 | 各章 |
"""
patch()
