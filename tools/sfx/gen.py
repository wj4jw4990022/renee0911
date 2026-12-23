# 勇者經紀人 音效產生器（8-bit 版；用法 python3 tools/sfx/gen.py sfx，開發者 12/20「音效要點復古 8-bit 風格的感覺」）
# 跟老遊戲機一樣：方波（四種寬度）、三角波、雜訊三種聲音，音量和音高一格一格變（一秒 60 格）。
# 事先算好成 mp3，遊戲裡只播檔案。用法：python3 gen8.py 輸出資料夾
import numpy as np, subprocess, os, sys, wave
SR = 44100; FR = SR // 60   # 一格＝1/60 秒
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(8)
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)   # MIDI 音號 → 頻率
def N(s):  # 'C5' → 頻率
    names = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
    k = s[:-1]; o = int(s[-1]); return NOTE(12 * (o + 1) + names[k])

def chan(kind, freqs, vols, duty=.5, short=False):
    """freqs、vols：每一格的音高、音量（0～15）。kind：sq 方波、tri 三角波、nz 雜訊（freqs 當雜訊的快慢）"""
    n = len(vols); out = np.zeros(n * FR); ph = 0.0
    lfsr = 1
    for i in range(n):
        f = freqs[i] if hasattr(freqs, '__len__') else freqs; v = max(0, min(15, vols[i])) / 15
        seg = np.zeros(FR)
        if v > 0 and f > 0:
            if kind == 'sq':
                p = (ph + np.arange(FR) * f / SR) % 1; seg = np.where(p < duty, 1.0, -1.0) * v; ph = (ph + FR * f / SR) % 1
            elif kind == 'tri':
                p = (ph + np.arange(FR) * f / SR) % 1; t = np.abs(p * 2 - 1) * 2 - 1; seg = np.round(t * 7.5) / 7.5 * v; ph = (ph + FR * f / SR) % 1
            else:  # 雜訊：照 f 的快慢換一次值（短模式＝金屬感）
                step = max(1, int(SR / f)); vals = []
                for j in range(0, FR, step):
                    bit = (lfsr ^ (lfsr >> (6 if short else 1))) & 1; lfsr = (lfsr >> 1) | (bit << 14)
                    vals.append(1.0 if lfsr & 1 else -1.0)
                seg = np.repeat(vals, step)[:FR] * v
        out[i * FR:(i + 1) * FR] = seg
    return out
def mix(*parts):
    L = max(int(s * FR) + len(p) for s, p in parts); out = np.zeros(L)
    for s, p in parts: i = int(s * FR); out[i:i + len(p)] += p
    return out
def dec(n, a=15, b=0):  # 音量一格一格往下
    return [round(a + (b - a) * i / max(1, n - 1)) for i in range(n)]
def sweep(f0, f1, n): return [f0 * (f1 / f0) ** (i / max(1, n - 1)) for i in range(n)]
def notes(seq, duty=.5, kind='sq', vol=12, rel=2, hold=None):
    """seq：[(音, 幾格)]；每個音開頭響、尾巴降一點"""
    fs, vs = [], []
    for k, (nm, n) in enumerate(seq):
        f = N(nm) if isinstance(nm, str) else nm
        last = k == len(seq) - 1 and hold
        vv = dec(n, vol, max(0, vol - (8 if not last else vol))) if not last else dec(n, vol, 0)
        fs += [f] * n; vs += vv
    return chan(kind, fs, vs, duty)
# 開發者 12/20「用外掛的」：這些改用外掛 SoundWeaver 的錄音（MIT 授權，見 sfx/外掛音效授權_SoundWeaver_MIT.txt），這裡不再蓋掉；對照表在 tools/sfx/外掛對照.txt
PLUG = set('thunder ui_tap ui_back ui_no ui_help ui_menu ui_card ui_new ui_ask ui_pick ui_bell ui_tut sign coin coins coin_out coin_low pay_month lvup office_up trust_up trust_down deal lose letter stamp built go_out depart pick_mat'.split())
def save(name, x, peak=.85):
    if name in PLUG: return
    m = np.max(np.abs(x)) or 1; x = x / m * peak
    x = np.round(x * 127) / 127   # 8 位元的粗顆粒
    n = int(SR * .004); x[-n:] *= np.linspace(1, 0, n)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    os.makedirs('/tmp/sfxgen/wav8', exist_ok=True); w8 = f'/tmp/sfxgen/wav8/{name}.wav'
    with wave.open(w8, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w8, '-ac', '1', '-ar', '44100', '-b:a', '64k', f'{OUT}/{name}.mp3'], check=True)

S = {}
# ---------- 介面 ----------
S['ui_tap'] = chan('sq', [1320, 1320], [9, 3], .25)
S['ui_back'] = chan('sq', [880, 660], [8, 3], .25)
S['ui_card'] = chan('nz', sweep(9000, 3000, 5), [3, 6, 5, 3, 1], short=False) * .7
S['ui_menu'] = mix((0, chan('sq', [N('C6')] * 3, [9, 6, 2], .25)), (3, chan('sq', [N('G6')] * 4, [9, 6, 3, 1], .25)))
S['ui_no'] = chan('sq', sweep(160, 110, 8), dec(8, 11, 0), .5)
S['ui_tut'] = notes([('C6', 6), ('G5', 14)], .5, vol=11, hold=True)
S['ui_help'] = chan('sq', sweep(700, 1600, 4), [8, 9, 7, 2], .25)
S['ui_new'] = notes([('C5', 4), ('E5', 4), ('G5', 4), ('C6', 22)], .125, vol=12, hold=True)
S['ui_bell'] = mix((0, chan('sq', [N('G6')] * 10, dec(10, 10, 0), .125)), (8, chan('sq', [N('G6')] * 14, dec(14, 7, 0), .125)))
S['ui_ask'] = chan('sq', sweep(420, 900, 8), [6, 9, 10, 10, 9, 7, 4, 1], .5)
S['ui_pick'] = notes([('E5', 3), ('B5', 6)], .25, vol=11, hold=True)
# ---------- 錢 ----------
S['coin'] = notes([('B5', 4), ('E6', 20)], .5, vol=12, hold=True)
S['coins'] = mix((0, S['coin']), (6, S['coin'] * .8), (12, S['coin'] * .65))
S['pay_month'] = mix((0, notes([('G5', 3), ('B5', 3), ('D6', 3), ('G6', 24)], .5, vol=12, hold=True)),
                     (0, chan('tri', [N('G3')] * 12, dec(12, 15, 0))), (14, S['coin'] * .8), (20, S['coin'] * .7), (26, S['coin'] * .6),
                     (34, chan('nz', [800] * 6, dec(6, 12, 0))), (34, chan('tri', sweep(140, 70, 6), dec(6, 15, 0))))
S['coin_out'] = notes([('E6', 3), ('B5', 10)], .5, vol=9, hold=True)
S['coin_low'] = mix((0, notes([('E4', 5), ('C4', 14)], .5, vol=10, hold=True)), (0, chan('nz', [1500] * 4, [4, 3, 2, 1])))
S['sign'] = mix((0, chan('nz', [12000] * 3, [5, 4, 1])), (5, chan('nz', [12000] * 3, [5, 4, 1])), (10, chan('nz', sweep(12000, 6000, 8), dec(8, 6, 0))))
# ---------- 戰鬥 ----------
S['hit_slash'] = mix((0, chan('nz', sweep(16000, 2500, 6), [12, 15, 11, 7, 4, 1])), (1, chan('sq', sweep(300, 90, 4), [12, 9, 5, 2], .5)))
S['hit_arrow'] = mix((0, chan('sq', sweep(1800, 500, 5), [9, 8, 6, 4, 2], .125)), (4, chan('nz', [3000] * 4, [12, 8, 4, 1])))
S['hit_magic'] = mix((0, chan('sq', [f * (1 + .03 * (i % 2)) for i, f in enumerate(sweep(300, 1400, 10))], [5, 7, 9, 10, 11, 11, 10, 8, 5, 2], .125)), (8, chan('nz', [5000] * 6, dec(6, 11, 0), short=True)))
S['hit_crit'] = mix((0, chan('nz', sweep(16000, 1500, 10), dec(10, 15, 0))), (0, chan('sq', sweep(400, 70, 8), dec(8, 15, 0), .5)), (2, chan('sq', [N('E6')] * 8, dec(8, 8, 0), .125)))
S['hurt'] = mix((0, chan('sq', sweep(330, 110, 8), dec(8, 14, 0), .5)), (0, chan('nz', [2500] * 4, [12, 8, 4, 1])))
S['miss'] = chan('nz', sweep(18000, 9000, 4), [4, 6, 4, 1])
S['poof'] = chan('nz', sweep(6000, 700, 14), dec(14, 13, 0))
S['elite'] = mix((0, chan('tri', sweep(110, 82, 40), dec(40, 15, 0))), (0, chan('nz', [600] * 8, dec(8, 15, 0))), (18, chan('nz', [500] * 10, dec(10, 15, 0))), (18, chan('tri', sweep(98, 73, 30), dec(30, 14, 0))))
S['ambush'] = chan('sq', [N('A#4') if (i // 2) % 2 else N('B4') for i in range(30)], dec(30, 12, 0), .5) + chan('tri', [N('A#2')] * 30, dec(30, 15, 0))
S['potion'] = mix((0, chan('sq', [1800, 1200], [12, 4], .25)), (8, chan('tri', sweep(700, 300, 6), dec(6, 15, 4))), (16, chan('tri', sweep(650, 280, 6), dec(6, 14, 3))))
S['heal'] = notes([('G5', 2), ('B5', 2), ('D6', 2), ('G6', 2), ('B6', 2), ('D7', 10)], .25, vol=9, hold=True)
S['down'] = chan('sq', [f * (1 + .02 * np.sin(i / 2)) for i, f in enumerate(sweep(N('C5'), N('C3'), 48))], dec(48, 12, 0), .5)
S['lvup'] = mix((0, notes([('C5', 3), ('E5', 3), ('G5', 3), ('C6', 3), ('E6', 3), ('G6', 3), ('C7', 26)], .5, vol=12, hold=True)), (18, chan('tri', [N('C4')] * 26, dec(26, 15, 0))))
# ---------- 野外 ----------
S['pick_mat'] = notes([('A6', 2), ('E7', 6)], .25, vol=9, hold=True)
S['chest_drop'] = mix((0, chan('tri', sweep(140, 60, 8), dec(8, 15, 0))), (0, chan('nz', [1200] * 4, [12, 8, 4, 1])))
S['chest_open'] = mix((0, chan('nz', [8000] * 2, [12, 3], short=True)), (4, chan('sq', sweep(200, 400, 10), [4] * 10, .5)),
                      (14, notes([('G5', 3), ('C6', 3), ('E6', 3), ('G6', 3), ('C7', 24)], .5, vol=12, hold=True)))
def crackle(frames, rate=.35, vmax=7):
    vs = [int(rng.uniform(2, vmax)) if rng.random() < rate else 0 for _ in range(frames)]
    return chan('nz', [int(rng.uniform(3000, 12000)) for _ in range(frames)], vs) + chan('nz', [400] * frames, [1] * frames)
S['campfire'] = mix((0, crackle(120)), (0, chan('nz', [300] * 12, list(range(1, 13)))))
S['camp_raid'] = mix((0, chan('nz', [9000] * 20, [3 + (i % 3) for i in range(20)])), (20, chan('sq', [70 + 6 * (i % 2) for i in range(36)], dec(36, 12, 0), .5)))
S['torch'] = chan('nz', sweep(800, 3000, 24), [2, 4, 6, 8, 10, 11, 12, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1, 1, 0])
S['arrive'] = notes([('G5', 6), ('C6', 18)], .25, vol=11, hold=True)
# ---------- 鐵匠 ----------
def anvil(f=1250, v=15, n=30):
    return mix((0, chan('nz', [9000] * 3, [v, 8, 2], short=True)), (0, chan('sq', [f] * n, dec(n, v - 3, 0), .125)), (0, chan('sq', [f * 1.5] * (n // 2), dec(n // 2, v - 6, 0), .25)), (0, chan('tri', sweep(150, 70, 4), dec(4, 15, 0))))
S['anvil'] = anvil()
S['anvil_soft'] = anvil(1050, 11, 20)
S['quench'] = mix((0, chan('nz', [14000] * 40, dec(40, 9, 0))), (30, notes([('C7', 20)], .125, vol=10, hold=True)))
S['forge_up'] = mix((0, anvil()), (8, notes([('C6', 3), ('E6', 3), ('G6', 3), ('C7', 20)], .5, vol=11, hold=True)))
S['forge_star'] = mix((0, anvil()), (10, anvil(1350)), (22, notes([('C6', 3), ('E6', 3), ('G6', 3), ('C7', 3), ('E7', 3), ('G7', 34)], .5, vol=12, hold=True)), (22, chan('tri', [N('C4')] * 34, dec(34, 15, 0))))
S['snip'] = mix((0, chan('nz', [16000] * 2, [12, 2], short=True)), (5, chan('nz', [16000] * 2, [12, 2], short=True)))
S['brew'] = sum_ = mix(*[(i * 4 + int(rng.integers(0, 3)), chan('tri', sweep(rng.uniform(300, 600), rng.uniform(600, 900), 3), [12, 9, 3])) for i in range(16)])
# ---------- 村子 ----------
S['morning'] = mix((0, notes([('G5', 30)], .25, vol=8, hold=True)), (30, notes([('E5', 30)], .25, vol=7, hold=True)), (60, notes([('C5', 50)], .25, vol=7, hold=True)))
S['cheers'] = mix((0, chan('sq', [N('A5')] * 4, [10, 7, 3, 1], .25)), (2, chan('sq', [N('C#6')] * 6, [10, 8, 5, 3, 1, 0], .25)), (0, chan('nz', [3000] * 3, [8, 4, 1])))
S['knock'] = mix((0, chan('tri', sweep(220, 120, 4), [15, 12, 6, 1])), (12, chan('tri', sweep(220, 120, 4), [15, 12, 6, 1])))
S['train'] = mix((0, chan('nz', sweep(14000, 4000, 6), [5, 9, 11, 8, 4, 1])), (20, chan('nz', sweep(14000, 4000, 6), [5, 9, 11, 8, 4, 1])))
S['thunder'] = mix((0, chan('nz', [3000] * 3, [15, 12, 8])), (2, chan('nz', [180] * 120, [int(12 * np.exp(-i / 40) * (0.7 + 0.3 * np.sin(i / 6))) for i in range(120)])))
rain = chan('nz', [11000] * 240, [int(rng.uniform(3, 5)) for _ in range(240)]) + crackle(240, .5, 5) * .7
k = 30 * FR; rain[:k] = rain[:k] * np.linspace(0, 1, k) + rain[-k:] * np.linspace(1, 0, k); S['rain'] = rain[:-k]   # 頭尾接起來可以一直放
# ---------- 事務所 ----------
S['stamp'] = mix((0, chan('tri', sweep(180, 70, 6), dec(6, 15, 0))), (0, chan('nz', [2000] * 4, [14, 9, 4, 1])))
S['depart'] = notes([('C5', 4), ('E5', 4), ('G5', 10)], .25, vol=8, hold=True)
S['go_out'] = mix((0, chan('nz', sweep(10000, 3000, 10), [2, 5, 8, 9, 8, 6, 4, 2, 1, 0])), (12, S['knock'][:6 * FR]))
S['deal'] = mix((0, S['coin']), (10, notes([('G5', 4), ('C6', 4), ('E6', 4), ('G6', 20)], .5, vol=11, hold=True)))
S['lose'] = notes([('E5', 8), ('C5', 8), ('A4', 22)], .5, vol=10, hold=True)
S['build'] = mix(*[(i * 8, chan('nz', [2500] * 5, [10, 12, 8, 4, 1])) for i in range(3)], *[(30 + i * 9, chan('tri', sweep(260, 120, 4), [15, 11, 5, 1])) for i in range(3)])
S['built'] = mix((0, notes([('C5', 3), ('E5', 3), ('G5', 3), ('C6', 40)], .5, vol=12, hold=True)), (9, notes([('E6', 40)], .25, vol=8, hold=True)), (9, chan('tri', [N('C4')] * 40, dec(40, 15, 0))))
S['office_up'] = mix((0, notes([('G4', 5), ('G4', 3), ('C5', 5), ('E5', 5), ('G5', 8), ('E5', 4), ('G5', 30)], .5, vol=12, hold=True)),
                     (0, chan('tri', [N('C3')] * 30 + [N('G3')] * 30, dec(60, 15, 4))))
S['poach'] = mix((0, notes([('D5', 16), ('C#5', 30)], .125, vol=10, hold=True)), (0, chan('tri', [N('D3')] * 16 + [N('C#3')] * 30, dec(46, 15, 0))))
# ---------- 事件 ----------
S['drama'] = mix((0, notes([('C4', 8), ('E4', 8), ('G4', 8), ('C5', 8), ('E5', 8), ('G5', 8), ('C6', 40)], .5, vol=7, hold=True)), (0, chan('tri', [N('C3')] * 88, dec(88, 12, 0))))
S['trust_up'] = notes([('C6', 6), ('G6', 16)], .25, vol=10, hold=True)
S['trust_down'] = notes([('A#4', 6), ('G4', 16)], .5, vol=9, hold=True)
S['letter'] = mix((0, chan('nz', sweep(12000, 5000, 8), [3, 6, 8, 7, 5, 3, 1, 0])), (10, chan('nz', sweep(12000, 5000, 10), [3, 5, 7, 7, 6, 4, 3, 2, 1, 0])), (22, notes([('A6', 3), ('D7', 8)], .25, vol=7, hold=True)))
S['alarm'] = mix(*[(i * 10, chan('sq', [1250 if j < 5 else 1000 for j in range(10)], [12] * 9 + [2], .5)) for i in range(8)])

# ---------- 新動畫的聲音（方絢 12/23「都加，先給我聽」；js/feelsnd.js）§K總-10-細 ----------
pad = lambda n: chan('tri', [100] * n, [0] * n)
S['rumble'] = chan('nz', [240 + 60 * np.sin(i / 5) for i in range(420)], [round(min(1, i / 60, (420 - i) / 90) * (9 + 3 * np.sin(i / 9) + rng.uniform(-1, 1))) for i in range(420)]) + chan('tri', [46 + 5 * np.sin(i / 7) for i in range(420)], [round(min(1, i / 60, (420 - i) / 90) * 13) for i in range(420)])   # 地面在震
S['horde'] = mix(*[(int(i * 3.4 + rng.integers(0, 3)), chan('tri', sweep(rng.uniform(120, 190), 60, 4), [round(v * k) for v in (15, 11, 6, 2) for k in [min(1, .25 + i / 25, (104 - i) / 25)]])) for i in range(104)], *[(int(i * 3.4), chan('nz', [rng.uniform(900, 2200)] * 3, [round(v * min(1, .25 + i / 25, (104 - i) / 25)) for v in (7, 4, 1)])) for i in range(104)])   # 一大群怪跑過去
S['growl'] = mix((0, chan('sq', [78 + 10 * np.sin(i * 1.3) - i * .5 for i in range(40)], [4, 8, 11, 12] + dec(36, 12, 0), .125)), (0, chan('nz', [700] * 40, [3, 5, 7, 8] + dec(36, 8, 0))))
S['evil_laugh'] = mix(*[(i * 13, mix((0, chan('sq', sweep(f, f * .72, 10), [7, 12, 13, 12, 10, 8, 6, 4, 2, 0], .25)), (0, chan('tri', sweep(f / 2, f * .36, 10), dec(10, 15, 0))))) for i, f in enumerate([233, 220, 208, 196, 185, 175, 165, 147])])   # 哈哈哈哈
S['stomp'] = mix((0, chan('tri', sweep(120, 34, 14), dec(14, 15, 0))), (0, chan('nz', sweep(900, 300, 12), dec(12, 13, 0))))
S['smash'] = mix((0, chan('nz', sweep(9000, 500, 26), dec(26, 15, 0))), (0, chan('tri', sweep(160, 32, 22), dec(22, 15, 0))), *[(10 + int(i * 5 + rng.integers(0, 3)), chan('nz', [rng.uniform(2500, 9000)] * 3, [9 - i * .5, 5 - i * .3, 1], short=True)) for i in range(11)])   # 屋頂被砸、瓦片掉一地
S['cough'] = mix((0, chan('nz', sweep(2600, 1100, 6), [6, 12, 11, 7, 3, 0])), (0, chan('sq', sweep(260, 170, 5), [5, 8, 6, 3, 0], .125)), (12, chan('nz', sweep(2300, 900, 7), [5, 11, 10, 7, 4, 2, 0])), (12, chan('sq', sweep(240, 150, 6), [4, 7, 6, 4, 2, 0], .125)))
S['nail'] = mix((0, chan('nz', [6000] * 2, [12, 4], short=True)), (0, chan('sq', sweep(620, 430, 5), [10, 7, 4, 2, 0], .25)), (0, chan('tri', sweep(230, 110, 4), [15, 10, 5, 1])))
S['chop'] = mix((0, chan('nz', sweep(5000, 1400, 5), [14, 10, 6, 3, 0])), (0, chan('tri', sweep(300, 120, 5), [15, 11, 6, 2, 0])))
S['tree_fall'] = mix((0, chan('nz', [380 + (i % 5) * 60 for i in range(40)], [3 + (i % 5 == 0) * 6 for i in range(40)])), (44, chan('nz', sweep(6000, 600, 22), dec(22, 13, 0))), (46, chan('tri', sweep(120, 40, 14), dec(14, 15, 0))))
S['clink'] = mix((0, chan('sq', [N('E7')] * 16, dec(16, 9, 0), .125)), (0, chan('sq', [N('B6')] * 12, dec(12, 7, 0), .25)), (4, chan('sq', [N('G#7')] * 18, dec(18, 7, 0), .125)), (0, chan('nz', [14000] * 2, [7, 2], short=True)))
S['boing'] = chan('sq', sweep(330, 760, 9), [6, 9, 9, 8, 7, 5, 4, 2, 0], .25)
S['toss_up'] = mix((0, chan('nz', sweep(2500, 12000, 18), [2, 4, 6, 7, 8, 8, 7, 7, 6, 5, 5, 4, 3, 3, 2, 2, 1, 0])), (0, chan('sq', sweep(300, 1100, 18), [5, 6, 7, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0], .25)))
S['clap'] = mix(*[(int(i * 4.2 + rng.integers(0, 4)), chan('nz', [rng.uniform(5000, 9000)] * 2, [round(rng.uniform(6, 11) * min(1, (26 - i) / 10)), 2])) for i in range(26)])   # 大家拍手
S['baby'] = mix((0, chan('sq', [620 + 40 * np.sin(i / 2) + (60 if i < 14 else -4 * (i - 14)) for i in range(30)], [4, 8, 10] + [10] * 14 + dec(13, 9, 0), .25)), (40, chan('sq', [660 + 40 * np.sin(i / 2) + (50 if i < 12 else -5 * (i - 12)) for i in range(28)], [4, 8, 9] + [9] * 12 + dec(13, 8, 0), .25)))
S['holy'] = mix(*[(i * 7, chan('sq', [N(n)] * 40, dec(40, 6, 0), .125)) for i, n in enumerate(['C6', 'E6', 'G6', 'B6', 'D7', 'G6', 'B6', 'D7', 'E7', 'G7'])], (0, chan('tri', [N('C4')] * 110, [round(min(1, i / 20, (110 - i) / 40) * 11) for i in range(110)])))
S['sword_out'] = mix((0, chan('nz', sweep(5000, 16000, 12), [3, 5, 7, 9, 10, 9, 7, 5, 3, 2, 1, 0], short=True)), (8, chan('sq', [N('A6')] * 18, dec(18, 6, 0), .125)))
S['lock'] = mix((0, chan('nz', [9000] * 2, [10, 2], short=True)), (9, chan('nz', [6000] * 2, [11, 3], short=True)), (9, chan('sq', [900, 700], [7, 3], .25)))
S['rattle'] = mix(*[(i * 4, chan('nz', [3500 + 900 * (i % 2)] * 2, [9, 3], short=True)) for i in range(7)])
S['chomp'] = mix((0, chan('nz', sweep(3000, 1200, 4), [12, 9, 4, 0])), (0, chan('sq', sweep(420, 160, 5), [11, 8, 5, 2, 0], .5)))
S['cart_bell'] = mix(*[(i * 11, chan('sq', [N('E7') if i % 2 else N('G7')] * 12, dec(12, 8, 0), .125)) for i in range(4)])
_b = 9; _m = ['C5','E5','G5','E5','A5','G5','E5','C5','D5','F5','A5','F5','G5','B4','D5','G5', 'C5','E5','G5','C6','A5','G5','E5','G5','F5','D5','B4','D5','C5','E5','C5','C5']; _l = ['C3','G3','A3','E3','F3','C3','G3','G3','C3','G3','F3','C3','D3','G3','C3','C3']
S['party'] = mix((0, notes([(n, _b) for n in _m], .25, vol=7)), *[(i * _b * 2, chan('tri', [N(n)] * (_b * 2 - 2), dec(_b * 2 - 2, 11, 3))) for i, n in enumerate(_l)], *[(i * _b * 2 + _b, chan('nz', [7000] * 3, [5, 2, 0])) for i in range(16)])   # 慶功宴的小曲（約 5 秒）

ONLY = set(sys.argv[2:])   # 後面加名字＝只重做那幾個
for k, v in S.items():
    if not ONLY or k in ONLY: save(k, v)
print(len(S), 'sounds')
