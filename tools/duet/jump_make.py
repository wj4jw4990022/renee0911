#!/usr/bin/env python3
# 測試跳關頁的存檔和清單：python3 tools/duet/jump_make.py 專案資料夾
#   從專案資料夾裡「真的玩過的存檔」抄出 start/jp-*.json，並寫好 jump.json（跳關頁照它排按鈕）。等級、錢、裝備一律不改；
#   只拿掉沒用掉的舊卷軸和洗鍊石、把速度改回 ×1、拿掉月底截的那張圖。要補一格：在 REAL 加一行再跑一次。標 HARD 的是本來就有的難度存檔（等級調過）。
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); P = sys.argv[1]
N = '試玩紀錄/新金錢數字試跑_1224/'; Q = '試玩紀錄/新價錢試跑_1224/'; X = '試玩紀錄/細跑_全職業/'; V = X + '從新遊戲_v23.25/'
A, B, C, D = (N + k for k in ('A_2小時不看廣告/', 'B_2小時看滿/', 'C_30分看滿/', 'D_2小時看滿_戰士/')); ST = Q + '工具/起點存檔/'; M = Q + '法師盜賊/'
CL = { 'war':'warrior', 'arc':'archer', 'mag':'mage', 'thi':'thief' }
DEBT = '這局月底會缺錢，原本玩到這裡就是這樣'; RICH = '錢比一般玩家多很多，不要拿來看錢'
# (走到哪, 時間點, 職業, 來源, 提醒)
REAL = [
 ('new', 'm2', 'war', '存檔快照/新節奏_04_第2個月初_faster-start.json', ''), ('new', 'm3', 'war', '存檔快照/新節奏_06_第3個月初_faster-start.json', ''), ('new', 'm4', 'war', '存檔快照/新節奏_第4個月初_跳過教學_faster-start.json', '這局的教學是跳過的'),
 ('z0', 'gate', 'war', ST + '戰士_1_第4區剛開_森林.json', ''), ('z0', 'gate', 'arc', ST + '弓手_1_第4區剛開_森林.json', ''), ('z0', 'gate', 'mag', ST + '法師_3_第4區剛開_森林.json', ''), ('z0', 'gate', 'thi', ST + '盜賊_1_第4區剛開_森林.json', ''),
 ('z1', 'open', 'war', D + '存檔/第2區剛開_7月2週.json', ''), ('z1', 'open', 'arc', A + '存檔/第2區剛開_6月3週.json', ''), ('z1', 'open', 'mag', M + '法師_1/存檔/第2區剛開_9月2週.json', ''), ('z1', 'open', 'thi', M + '盜賊_1/存檔/第2區剛開_11月3週.json', ''),
 ('z1', 'mid', 'mag', V + '法師_1/存檔/月初前一週_13月.json', ''),
 ('z2', 'open', 'war', D + '存檔/第3區剛開_32月2週.json', ''), ('z2', 'open', 'arc', B + '存檔/第3區剛開_20月3週.json', ''), ('z2', 'open', 'mag', M + '法師_1/存檔/第3區剛開_25月3週.json', ''), ('z2', 'open', 'thi', M + '盜賊_3/存檔/第3區剛開_25月1週.json', ''),
 ('z2', 'mid', 'arc', A + '歷史/37.json', ''), ('z2', 'mid', 'mag', V + '法師_1/存檔/月初前一週_32月.json', DEBT),
 ('z3', 'open', 'war', D + '存檔/第4區剛開_59月1週.json', ''), ('z3', 'open', 'arc', B + '存檔/第4區剛開_45月4週.json', ''), ('z3', 'open', 'mag', M + '法師_1/存檔/第4區剛開_47月2週.json', DEBT), ('z3', 'open', 'thi', M + '盜賊_3/存檔/第4區剛開_51月4週.json', ''),
 ('z3', 'mid', 'arc', A + '歷史/67.json', ''), ('z3', 'mid', 'mag', M + '法師_1/存檔/最新一週.json', ''), ('z3', 'mid', 'thi', M + '盜賊_3/存檔/最新一週.json', ''),
 ('z4', 'open', 'war', X + '資金調緊_中_礦坑/戰士_2/存檔/第5區剛開_66月3週.json', ''), ('z4', 'open', 'arc', A + '存檔/第5區剛開_75月4週.json', ''), ('z4', 'open', 'mag', V + '法師_1/存檔/第5區剛開_62月3週.json', RICH), ('z4', 'open', 'thi', D + '存檔/第5區剛開_137月3週.json', ''),
 ('z4', 'mid', 'war', D + '歷史/223.json', ''), ('z4', 'mid', 'arc', A + '歷史/91.json', DEBT), ('z4', 'mid', 'mag', V + '法師_1/存檔/月初前一週_78月.json', RICH), ('z4', 'mid', 'thi', D + '歷史/157.json', ''),
 ('z5', 'open', 'war', D + '存檔/第6區剛開_245月1週.json', ''), ('z5', 'open', 'arc', C + '存檔/第6區剛開_174月2週.json', RICH), ('z5', 'open', 'mag', X + '海岸細跑_v23.20/法師_2/存檔/第6區剛開_83月3週.json', RICH), ('z5', 'open', 'thi', B + '存檔/第6區剛開_186月2週.json', ''),
 ('z5', 'mid', 'war', D + '歷史/259.json', ''), ('z5', 'mid', 'arc', C + '歷史/199.json', RICH), ('z5', 'mid', 'thi', B + '歷史/199.json', ''),
]
# 難度那一串做的：真的存檔，等級、裝備調成第一次去打的樣子
HARD = [('z2', 'gate', 'war', 'hard-1', 0), ('z3', 'gate', 'thi', 'hard-2', 0), ('z3', 'gate', 'mag', 'hard-14', 0), ('z4', 'gate', 'war', 'hard-4', 0), ('z4', 'gate', 'arc', 'hard-12', 0), ('z5', 'gate', 'war', 'hard-6', 0),
        ('z6', 'open', 'war', 'hard-7', 0), ('z6', 'gate', 'war', 'hard-8', 0), ('z6', 'gate', 'arc', 'hard-13', 0), ('z6', 'gate', 'war', 'half-1', 1)]
def load(p):
    o = json.load(open(p, encoding='utf-8')); o = o.get('guyongzhe_v1', o); return json.loads(o) if isinstance(o, str) else o
def zone(o):   # 他現在走到哪一區：照打贏過的守門算（zOpen 只是「開放了」那句說過沒有，調過的存檔會對不上）
    g = o.get('gateWon') or {}; z = 0
    while z < 6 and g.get(str(z)): z += 1
    return z
def info(o): return { 'day':o['day'], 'wk':o.get('wk') or 0, 'lv':o['hero']['lv'], 'gold':round(o['gold']), 'name':o['hero']['name'], 'gen':o.get('gen') or 1 }
cells = [{ 'z':'new', 't':'m1', 'c':'', 'pay':0, 's':'new', 'src':'new' }]
for z, t, c, p, note in REAL:
    o = load(os.path.join(P, p)); k = f'jp-{z}-{t}-{c}'
    if o['hero']['cls'] != CL[c]: sys.exit(f'{k}：職業對不上 {p}')
    if z != 'new' and str(zone(o)) != z[1]: sys.exit(f'{k}：開到的地區對不上 {p}')
    for b in (o.get('mat'), o['hero'].get('mats')):   # 沒用掉的舊卷軸、洗鍊石拿掉：讀進來會換成一大疊傳說卷軸，一般玩家不會有（難度那幾份也是這樣做）
        for x in ('s0', 's1', 's2', 'cube'): (b or {}).pop(x, None)
    o.pop('mShot', None); o['speed'] = 1; o['paused'] = 0
    json.dump(o, open(os.path.join(here, 'start', k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    cells.append({ 'z':z, 't':t, 'c':c, 'pay':0, 's':k, 'src':'real', 'from':p, **({ 'note':note } if note else {}), **info(o) })
for z, t, c, k, pay in HARD:
    o = load(os.path.join(here, 'start', k + '.json'))
    if o['hero']['cls'] != CL[c] or str(zone(o)) != z[1]: sys.exit(f'{k}：職業或地區對不上 {o["hero"]["cls"]} {zone(o)}')
    cells.append({ 'z':z, 't':t, 'c':c, 'pay':pay, 's':k, 'src':'tuned', **({ 'note':DEBT } if k == 'hard-14' else {}), **info(o) })
pw = json.load(open(os.path.join(here, 'jump_pw.json'), encoding='utf-8'))   # 戰力：打開遊戲看到的（平常的戰力），換過規則要重抄；沒有的那格就不寫
for x in cells:
    if x['s'] in pw: x['pw'] = pw[x['s']]
st = json.load(open(os.path.join(here, 'jump_story.json'), encoding='utf-8'))
for g in st:
    for s in g['list']:
        if not os.path.exists(os.path.join(here, 'start', s[0] + '.json')): sys.exit('沒有這個存檔：' + s[0])
json.dump({ 'cells':cells, 'story':st }, open(os.path.join(here, 'jump.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('存檔', len(REAL), '份，格子', len(cells), '，劇情', sum(len(g['list']) for g in st))
