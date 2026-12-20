# 勇者經紀人 背景音樂產生器（8-bit，開發者 12/20「有背景音樂嗎」→「可以」）
# 兩首，頭尾接得起來可以一直放：村子白天（C 大調、輕鬆）、野外打怪（A 小調、節奏快）
# 四個聲部跟老遊戲機一樣：方波主旋律、方波和弦分解、三角波低音、雜訊鼓
# 用法：python3 tools/sfx/bgm.py sfx
import numpy as np, subprocess, os, sys, wave
SR = 44100; FPS = 60
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
NM = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def F(s): k, o = s[:-1], int(s[-1]); return 440 * 2 ** ((12 * (o + 1) + NM[k] - 69) / 12)
CH = {'D':['D','F#','A'], 'A':['A','C#','E'], 'Bm':['B','D','F#'], 'F#m':['F#','A','C#'], 'C':['C','E','G'], 'Am':['A','C','E'], 'F':['F','A','C'], 'G':['G','B','D'], 'Em':['E','G','B'], 'E':['E','G#','B']}

def stepenv(n, a, d, sus, rel_at=None):
    """音量一秒 60 格一格一格變：a 起音格數、d 衰減到 sus 的格數"""
    fr = np.arange(n) * FPS // SR; v = np.empty(n)
    v[:] = sus
    v = np.where(fr < a, (fr + 1) / max(a, 1), v)
    m = (fr >= a) & (fr < a + d); v[m] = 1 - (1 - sus) * (fr[m] - a + 1) / max(d, 1)
    if rel_at is not None: r = fr >= rel_at; v[r] = v[r] * np.maximum(0, 1 - (fr[r] - rel_at) / 4)
    return np.round(v * 15) / 15
def sq(f, n, duty, vib=0):
    t = np.arange(n) / SR
    ph = f * t + (vib * np.sin(2 * np.pi * 5.5 * t) * f / (2 * np.pi * 5.5) if vib else 0)
    return np.where((ph % 1) < duty, 1.0, -1.0)
def tri(f, n):
    p = (f * np.arange(n) / SR) % 1; return np.round((np.abs(p * 2 - 1) * 2 - 1) * 7.5) / 7.5
_l = [1]
def nz(n, rate, short=False):
    step = max(1, int(SR / rate)); k = n // step + 2; vals = np.empty(k)
    l = _l[0]
    for i in range(k):
        b = (l ^ (l >> (6 if short else 1))) & 1; l = (l >> 1) | (b << 14); vals[i] = 1.0 if l & 1 else -1.0
    _l[0] = l; return np.repeat(vals, step)[:n]

def song(bpm, bars, mel, chords, lead_duty, arp_duty, bass_style, drum_style, vols, echo=0):
    e8 = 60 / bpm / 2; total = int(round(bars * 8 * e8 * SR)); out = {k: np.zeros(total + SR) for k in 'LHBD'}
    at = lambda i8: int(round(i8 * e8 * SR))
    # 主旋律
    pos = 0
    for b, bar in enumerate(mel):
        for tok in bar.split():
            nm, d = tok.split(':'); d = float(d); s, e = at(pos), at(pos + d); n = e - s
            if nm != '-': out['L'][s:e] += sq(F(nm), n, lead_duty, vib=.004 if d >= 3 else 0) * stepenv(n, 1, 6, .55, rel_at=max(1, int(d * e8 * FPS) - 3))
            pos += d
        pos = (b + 1) * 8
    # 和弦分解（十六分音符）、低音、鼓
    for b, c in enumerate(chords):
        tones = CH[c]
        for i in range(16):
            s, e = at(b * 8 + i / 2), at(b * 8 + (i + 1) / 2); n = e - s
            nmn = tones[[0, 1, 2, 1][i % 4]] + ('5' if tones[[0, 1, 2, 1][i % 4]] in ('C', 'C#', 'D') and c not in ('C',) else '4')
            out['H'][s:e] += sq(F(nmn), n, arp_duty) * stepenv(n, 1, 3, .3)
        root = tones[0]
        if bass_style == 'walk':   # 四分音符：根音、五度輪流
            for q in range(4):
                nm = (root + '2') if q % 2 == 0 else (tones[2] + ('3' if NM[tones[2]] < NM[root] else '2'))
                s, e = at(b * 8 + q * 2), at(b * 8 + q * 2 + 2); n = e - s
                out['B'][s:e] += tri(F(nm), n) * stepenv(n, 1, 2, .9, rel_at=int(2 * e8 * FPS) - 2)
        elif bass_style == 'long':  # 二分音符：根音、五度，拉長比較開闊
            for q in range(2):
                nm = (root + '2') if q == 0 else (tones[2] + ('3' if NM[tones[2]] < NM[root] else '2'))
                s, e = at(b * 8 + q * 4), at(b * 8 + q * 4 + 4); n = e - s
                out['B'][s:e] += tri(F(nm), n) * stepenv(n, 1, 8, .7, rel_at=int(4 * e8 * FPS) - 3)
        else:                      # 八分音符一直推，偶數拍跳八度
            for q in range(8):
                nm = root + ('2' if q % 2 == 0 else '3')
                s, e = at(b * 8 + q), at(b * 8 + q + 1); n = e - s
                out['B'][s:e] += tri(F(nm), n) * stepenv(n, 1, 2, .85, rel_at=int(e8 * FPS) - 1)
        for q in range(8):
            s = at(b * 8 + q)
            def hit(kind):
                if kind == 'k':
                    n = int(.12 * SR); f = 150 * (55 / 150) ** (np.arange(n) / n); ph = np.cumsum(f) / SR
                    out['D'][s:s + n] += (np.round((np.abs((ph % 1) * 2 - 1) * 2 - 1) * 7.5) / 7.5) * stepenv(n, 1, 7, 0)
                elif kind == 's':
                    n = int(.14 * SR); out['D'][s:s + n] += nz(n, 7000) * stepenv(n, 1, 8, 0) * .8
                else:
                    n = int(.05 * SR); out['D'][s:s + n] += nz(n, 15000, short=False) * stepenv(n, 1, 3, 0) * .35
            pat = drum_style[q]
            for ch in pat:
                if ch != '.': hit(ch)
    if echo:   # 回音：主旋律、和弦晚一點再小聲響一次（兩次），聽起來比較空、比較遠
        for k in 'LH':
            for j, g in ((1, .38), (2, .16)):
                d = int(echo * j * SR); x = out[k].copy(); out[k][d:] += x[:-d] * g
    mix = sum(out[k] * vols[k] for k in 'LHBD')
    # 頭尾接起來：超出最後一小節的尾音折回開頭
    m = mix[:total].copy(); m[:SR] += mix[total:total + SR]; return m

def save(name, x):
    x = x / (np.max(np.abs(x)) or 1) * .8; x = np.round(x * 127) / 127
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16); os.makedirs('/tmp/bgm_wav', exist_ok=True); w8 = f'/tmp/bgm_wav/{name}.wav'
    with wave.open(w8, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w8, '-ac', '1', '-ar', '44100', '-b:a', '64k', f'{OUT}/{name}.mp3'], check=True)

# ---------- 村子：D 大調，96 拍，16 小節（開發者 12/20：遼闊、輕鬆的草原感，「比較適合村莊」）----------
vil_ch = ['D','A','Bm','G', 'D','G','A','A', 'G','A','F#m','Bm', 'G','A','D','D']
vil_mel = ['A5:4 F#5:2 A5:2', 'E6:6 C#6:2', 'D6:4 B5:2 F#5:2', 'G5:6 -:2',
           'F#5:2 A5:2 D6:4', 'B5:2 D6:2 G6:4', 'E6:4 C#6:2 A5:2', 'A5:6 -:2',
           'B5:4 D6:2 G6:2', 'E6:4 C#6:2 E6:2', 'F#6:4 C#6:2 A5:2', 'B5:6 -:2',
           'D6:2 B5:2 G5:2 D6:2', 'C#6:2 E6:2 A6:4', 'F#6:4 E6:2 C#6:2', 'D6:6 -:2']
vil = song(96, 16, vil_mel, vil_ch, .25, .125, 'long', ['k', '.', 'h', '.', '.', '.', 'h', 'h'], {'L':.45, 'H':.1, 'B':.5, 'D':.22}, echo=60 / 96 * .75)
# ---------- 野外（草原冒險）：G 大調，120 拍，16 小節（開發者 12/20：一樣要遼闊、復古，出門比村子多一點往前走的感覺）----------
wild_ch = ['G','D','Em','C', 'G','D','C','D', 'Em','C','G','D', 'C','D','G','G']
wild_mel = ['D5:2 G5:2 B5:3 A5:1', 'A5:4 F#5:2 D5:2', 'E5:2 G5:2 B5:2 E6:2', 'D6:3 C6:1 G5:4',
            'B5:2 D6:2 G6:3 F#6:1', 'E6:2 D6:2 A5:4', 'G5:2 C6:2 E6:2 D6:2', 'D6:6 -:2',
            'E6:3 D6:1 B5:4', 'C6:2 E6:2 G6:4', 'D6:2 B5:2 G5:2 B5:2', 'A5:4 D6:4',
            'E6:2 G6:2 E6:2 C6:2', 'F#6:3 E6:1 D6:4', 'G6:4 D6:2 B5:2', 'G5:6 -:2']
wild = song(120, 16, wild_mel, wild_ch, .5, .125, 'drive', ['kh', 'h', 'sh', 'h', 'kh', 'h', 'sh', 'h'], {'L':.45, 'H':.1, 'B':.45, 'D':.3}, echo=60 / 120 * .75)
save('bgm_vil', vil); save('bgm_wild', wild)
print('ok', len(vil) / SR, len(wild) / SR)
