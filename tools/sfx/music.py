# 勇者經紀人 背景音樂和環境聲（真樂器音色，方絢 12/20「不要 8bit 了」）：鋼琴、木吉他、笛子、單簧管、豎琴、拇指琴、弦樂、銅管、音樂盒、輕鼓、殘響
# 事先算好成 mp3，遊戲裡只播檔案（js/sfx.js §K總-10-8）。用法：python3 tools/sfx/music.py sfx（全部重算約 2 分鐘）
import numpy as np, subprocess, os, sys, wave
from scipy.signal import fftconvolve, butter, lfilter
SR = 44100; rng = np.random.default_rng(7)
NM = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def midi(s): return 12 * (int(s[-1]) + 1) + NM[s[:-1]]
def hz(m): return 440 * 2 ** ((m - 69) / 12)
CH = {'D':['D','F#','A'],'A':['A','C#','E'],'Bm':['B','D','F#'],'F#m':['F#','A','C#'],'C':['C','E','G'],'Am':['A','C','E'],'F':['F','A','C'],
      'G':['G','B','D'],'Em':['E','G','B'],'E':['E','G#','B'],'Dm':['D','F','A'],'A#':['A#','D','F'],'B':['B','D#','F#']}
def env(n, a, r, d_n):
    e = np.ones(n); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    ri = int(r * SR); 
    if d_n < n: e[d_n:] *= np.exp(-np.arange(n - d_n) / max(1, ri) * 4)
    return e
def piano(f, d, v=1):
    n = int((d + 1.6) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * (1 + .0004 * k * k)
        if fk > 9000: break
        x += np.sin(2 * np.pi * fk * t) / k ** 1.4 * np.exp(-t * (1.2 + .7 * k) * (1 + f / 1500))
    return x * env(n, .004, .25, int(d * SR)) * v
def pluck(f, d, v=1):
    n = int((d + 1.0) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 12):
        if f * k > 8000: break
        x += np.sin(2 * np.pi * f * k * t + k) * (1 / k) * np.sin(np.pi * k * .2) * np.exp(-t * (2.2 + k * 1.3))
    return x * env(n, .002, .2, int(d * SR)) * v
def flute(f, d, v=1):
    n = int((d + .4) * SR); t = np.arange(n) / SR
    vib = 1 + .006 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .25) * 3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    b, a = butter(2, min(.99, f * 3 / (SR / 2))); x += lfilter(b, a, rng.standard_normal(n)) * .12
    e = env(n, .07, .12, int(d * SR)) * (1 - .15 * np.clip(t / max(d, .1), 0, 1))
    return x * e * v
def strings(f, d, v=1, att=.35):
    n = int((d + .8) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for det in (-.004, 0, .005):
        vib = 1 + .003 * np.sin(2 * np.pi * (4.8 + det * 100) * t)
        ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR
        for k in range(1, 9):
            if f * k > 7000: break
            x += np.sin(k * ph) / k * np.exp(-k * .18)
    return x / 3 * env(n, att, .4, int(d * SR)) * v
def bell(f, d, v=1):
    n = int((d + 2.2) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + .35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 4) + .15 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)
    return x * env(n, .002, 1.0, n) * v
def bass(f, d, v=1):
    n = int((d + .5) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    return x * np.exp(-t * 1.1) * env(n, .006, .15, int(d * SR)) * v
def noise(n, lo, hi):
    b, a = butter(2, [lo / (SR / 2), min(.99, hi / (SR / 2))], 'band'); return lfilter(b, a, rng.standard_normal(n))
def kick(v=1):
    n = int(.35 * SR); t = np.arange(n) / SR; f = 50 + 70 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * v
def shaker(v=1):
    n = int(.09 * SR); t = np.arange(n) / SR; return noise(n, 5000, 12000) * np.minimum(t / .01, 1) * np.exp(-t * 45) * v * .5
def brush(v=1):
    n = int(.25 * SR); t = np.arange(n) / SR; return noise(n, 1500, 7000) * np.exp(-t * 14) * v * .6
def tom(v=1, f0=95):
    n = int(.6 * SR); t = np.arange(n) / SR; f = f0 * (1 + .4 * np.exp(-t * 20)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + noise(n, 80, 400) * .3 * np.exp(-t * 20)) * np.exp(-t * 5) * v
def marimba(f, d, v=1):
    n = int((d + .9) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 18) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
    return x * env(n, .002, .3, n) * v
def wood(v=1):
    n = int(.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1150 * t) + .5 * np.sin(2 * np.pi * 1730 * t)) * np.exp(-t * 60) * v * .5
def brass(f, d, v=1):
    n = int((d + .3) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    bright = 1 - .6 * np.clip(t / .25, 0, 1)
    for k in range(1, 14):
        if f * k > 8000: break
        x += np.sin(2 * np.pi * f * k * t) / k * np.exp(-k * (.45 - .3 * bright))
    return x * env(n, .03, .12, int(d * SR)) * v * .8
def snare(v=1):
    n = int(.2 * SR); t = np.arange(n) / SR; return (noise(n, 1200, 9000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .6) * v * .7
def wind(n, lvl):
    x = noise(n, 250, 1400); t = np.arange(n) / SR
    g = .5 + .5 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 3.1 + 1)
    g = np.clip(g, 0, 1) ** 1.5; return x * (0.25 + g) * lvl
def clarinet(f, d, v=1):
    n = int((d + .25) * SR); t = np.arange(n) / SR
    vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .2) * 3, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = sum(np.sin(k * ph) / k ** 1.1 for k in (1, 3, 5, 7, 9) if f * k < 8000) + .08 * np.sin(2 * ph)
    return x * env(n, .03, .1, int(d * SR)) * v
def kalimba(f, d, v=1):
    n = int((d + 1.2) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 25) + .15 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 8)
    return x * env(n, .002, .5, n) * v
def pizz(f, d, v=1):
    return pluck(f, min(d, .12), v)
INST = dict(clarinet=clarinet, kalimba=kalimba, pizz=pizz, brass=brass, marimba=marimba, piano=piano, pluck=pluck, flute=flute, strings=strings, bell=bell, bass=bass)
def reverb(x, size=2.2, wet=.25):
    n = int(size * SR); t = np.arange(n) / SR; ir = rng.standard_normal(n) * np.exp(-t / (size / 5))
    b, a = butter(1, 5000 / (SR / 2)); ir = lfilter(b, a, ir); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    return x * (1 - wet * .5) + fftconvolve(x, ir)[:len(x)] * wet * 2.2
def song(bpm, mel, chords, lead, lead_v, comp, drums, wet=.25, lead_oct=0, wnd=0):
    e8 = 60 / bpm / 2; bars = len(chords); total = int(round(bars * 8 * e8 * SR)); TAIL = 5 * SR
    out = np.zeros(total + TAIL); add = lambda s, y: out.__setitem__(slice(s, s + len(y)), out[s:s + len(y)] + y[:len(out) - s])
    at = lambda i8: int(round(i8 * e8 * SR))
    pos = 0
    for b, bar in enumerate(mel):
        for tok in bar.split():
            nm, d = tok.split(':'); d = float(d)
            if nm != '-': add(at(pos), INST[lead](hz(midi(nm) + 12 * lead_oct), d * e8 * .95, lead_v * (0.9 + .1 * rng.random())))
            pos += d
        pos = (b + 1) * 8
    for b, c in enumerate(chords):
        tones = CH[c]; m = [60 + NM[x] - (12 if NM[x] > 7 else 0) for x in tones]; root = 36 + NM[tones[0]] + (12 if NM[tones[0]] < 4 else 0)
        for kind, vol, *opt in comp:
            if kind == 'arp':   # 吉他／鋼琴分解和弦，八分或十六分
                step = opt[0]; pat = [0, 1, 2, 1, 3, 1, 2, 1]; inst = opt[1] if len(opt) > 1 else 'pluck'
                for i in range(int(8 / step)):
                    k = pat[i % 8]; mm = m[k] if k < 3 else m[0] + 12
                    add(at(b * 8 + i * step), INST[inst](hz(mm), step * e8 * 1.6, vol * (1 if i % 2 == 0 else .75)))
            elif kind == 'pad':
                for mm in m: add(at(b * 8), strings(hz(mm), 8 * e8, vol))
            elif kind == 'stab':   # 每拍和弦（低音弦樂，颱風用）
                for i in range(8): add(at(b * 8 + i), strings(hz(root + 12), e8 * .8, vol * (1.2 if i % 2 == 0 else .8), att=.02))
            elif kind == 'bass':
                style = opt[0]
                if style == 'drive':
                    for q in range(8): add(at(b * 8 + q), bass(hz(root + (12 if q % 4 == 3 else 0)), e8 * .9, vol))
                elif style == 'long':
                    add(at(b * 8), bass(hz(root), 4 * e8, vol)); add(at(b * 8 + 4), bass(hz(root + 7), 4 * e8, vol * .85))
                else:
                    for q in range(4): add(at(b * 8 + q * 2), bass(hz(root + (0 if q % 2 == 0 else 7)), 2 * e8, vol))
        for q in range(8):
            for ch in drums[q]:
                s = at(b * 8 + q)
                if ch == 'k': add(s, kick(.9))
                elif ch == 'h': add(s, shaker(.6))
                elif ch == 's': add(s, brush(.8))
                elif ch == 't': add(s, tom(.7))
                elif ch == 'w': add(s, wood(.7))
                elif ch == 'S': add(s, snare(.8))
                elif ch == 'T': add(s, tom(.6, 70))
    out = reverb(out, wet=wet)
    if wnd: out += wind(len(out), wnd) * np.max(np.abs(out))
    m = out[:total].copy(); m[:TAIL] += out[total:total + TAIL]
    return m / np.max(np.abs(m)) * .85
def save(name, x, d):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16); w8 = f'/tmp/{name}.wav'
    with wave.open(w8, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w8, '-b:a', '96k', f'{d}/{name}.mp3'], check=True, stdin=subprocess.DEVNULL)

CH.update({'Gm':['G','A#','D'], 'Cm':['C','D#','G'], 'D#':['D#','G','A#'], 'G#':['G#','C','D#'], 'Fm':['F','G#','C']})
def harp(f, d, v=1):
    n = int((d + 1.8) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 8):
        if f * k > 8000: break
        x += np.sin(2 * np.pi * f * k * t) / k ** 1.6 * np.exp(-t * (1.0 + k * .9))
    return x * env(n, .003, 1.2, n) * v
INST['harp'] = harp
OUT = sys.argv[1]; Z = {}

MA = ['A5:2 C6:2 A5:2 F5:2','G5:4 E5:2 G5:2','F5:2 A5:2 D6:3 C6:1','C6:6 -:2','A5:2 C6:2 F6:3 E6:1','E6:2 C6:2 A5:4','D6:2 F6:2 A5:2 D6:2','C6:6 -:2',
 'F6:3 E6:1 D6:2 C6:2','E6:2 G6:2 C6:4','D6:2 C6:2 A5:2 F5:2','E5:2 A5:2 C6:4','C6:2 A5:2 F5:2 A5:2','G5:2 C6:2 E6:4','F6:3 E6:1 C6:2 A5:2','F5:6 -:2']
CA = ['F','C','Dm','C','F','Am','Dm','C','F','C','Dm','Am','F','C','F','F']
def birds(sec):
    n = int(sec * SR); x = np.zeros(n); r = np.random.default_rng(11); t0 = .5
    while t0 < sec - 1:
        f0 = r.uniform(2600, 4200)
        for j in range(r.integers(2, 6)):
            L = int(r.uniform(.05, .11) * SR); tt = np.arange(L) / SR; f = f0 * (1 + r.choice([.25, -.15, .35]) * tt / tt[-1])
            y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) ** 2
            s = int((t0 + j * .13) * SR); x[s:s + L] += y[:max(0, n - s)] * r.uniform(.4, 1)
        t0 += r.uniform(1.2, 3.5)
    return x + noise(n, 300, 1200) * .04
def crickets(sec):
    n = int(sec * SR); t = np.arange(n) / SR
    tr = (np.sin(2 * np.pi * 28 * t) > .3) * (np.sin(2 * np.pi * .9 * t) > -.2)
    return np.sin(2 * np.pi * 4400 * t) * tr * .5 + np.sin(2 * np.pi * 3900 * t) * (np.sin(2 * np.pi * 31 * t + 1) > .4) * (np.sin(2 * np.pi * .6 * t + 2) > 0) * .3
def thunder():
    n = int(4 * SR); t = np.arange(n) / SR; e = np.exp(-t * 1.2) * (1 - np.exp(-t * 8)) * (1 + .5 * np.sin(2 * np.pi * 1.3 * t))
    return noise(n, 30, 180) * e * 3
def norm(x, p=.85): return x / np.max(np.abs(x)) * p
# 1 村子：暖暖午後放完，停 20 秒，鳥叫補空檔
vil = song(76, MA, CA, 'flute', .5, [('arp', .32, 1), ('bass', .55, 'walk')], ['.', '.', 'h', '.', '.', '.', 'h', '.'], wet=.22, lead_oct=-1)
save('bgm_vil', vil, OUT)
# 2 雨天輕版：同一首旋律，豎琴輕輕彈、沒有鼓和低音，配正常大小的雨聲
rl = song(66, MA, CA, 'harp', .55, [('pad', .05)], ['.'] * 8, wet=.35, lead_oct=-1)
save('bgm_rain', rl, OUT)
# 3 晚上：同一首旋律更慢、只剩豎琴分解和弦＋蟲鳴
nt = song(54, MA, CA, 'harp', .45, [('arp', .14, 2, 'harp')], ['.'] * 8, wet=.4, lead_oct=-1)
save('bgm_night', nt, OUT)
# 4 颱風：先一聲遠雷，再進低音銅管和鼓
T8 = song(80, ['D5:6 F5:2','E5:4 C#5:4','D5:4 F5:2 A5:2','G5:6 -:2','A#5:4 A5:2 G5:2','A5:4 F5:2 D5:2','E5:2 F5:2 G5:2 E5:2','A5:6 -:2',
 'D6:4 C6:2 A#5:2','A5:4 F5:4','G5:2 A#5:2 D6:2 C6:2','A5:6 -:2','A#5:2 A5:2 G5:2 F5:2','E5:2 G5:2 A#5:4','A5:2 G5:2 E5:2 C#5:2','D5:6 -:2'],
 ['Dm','A','Dm','Gm','Gm','Dm','C','A','Dm','Dm','Gm','A','Gm','C','A','Dm'], 'brass', .45, [('stab', .16), ('pad', .07), ('bass', .55, 'long')], ['kT', '.', 't', '.', 'k', 'T', '.', 't'], wet=.3, wnd=.2)
save('bgm_storm', T8, OUT)

# 下雪天：音樂盒加弦樂（方絢 12/20 選）
save('bgm_snow', song(60, ['D6:4 B5:2 G5:2','E6:4 B5:4','C6:2 E6:2 G6:4','F#6:6 -:2','G6:4 D6:2 B5:2','B5:4 G5:2 E5:2','E6:4 C6:2 G5:2','G5:6 -:2',
 'E6:4 G6:2 E6:2','D6:4 A5:2 F#5:2','F#6:4 D6:2 B5:2','G6:4 E6:4','E6:2 C6:2 G5:2 C6:2','D6:2 F#6:2 A6:4','B6:4 A6:2 F#6:2','G6:6 -:2'],
 ['G','Em','C','D','G','Em','C','G','C','D','Bm','Em','C','D','G','G'], 'bell', .5, [('pad', .09), ('bass', .35, 'long')], ['.'] * 8, wet=.4), OUT)
# 環境聲（一直循環）：鳥叫、蟲鳴；打雷（颱風那首前、午後雷陣雨閃電時）
save('amb_birds', norm(birds(24)), OUT); save('amb_crickets', norm(crickets(12)), OUT); save('thunder', norm(thunder(), .9), OUT)
# 野外每區一首（方絢 12/20「不要戰鬥，換成草原、森林…依地區製作」）

# 草原：開闊明亮、笛子配吉他、輕輕的沙鈴，G 大調
Z['bgm_z0'] = (96, lambda: song(96, ['D6:2 B5:2 G5:2 B5:2','C6:4 E6:2 C6:2','B5:2 D6:2 G6:3 F#6:1','E6:6 -:2','D6:2 G6:2 F#6:2 E6:2','D6:4 B5:2 G5:2','A5:2 C6:2 E6:2 D6:2','D6:6 -:2',
 'E6:3 D6:1 C6:2 E6:2','D6:2 B5:2 G5:4','C6:2 E6:2 A6:3 G6:1','F#6:6 -:2','G6:2 E6:2 C6:2 E6:2','D6:2 F#6:2 A6:2 F#6:2','G6:3 F#6:1 D6:2 B5:2','G5:6 -:2'],
 ['G','C','G','C','G','G','Am','D','C','G','Am','D','C','D','G','G'], 'flute', .45, [('arp', .3, 1), ('bass', .5, 'walk')], ['.', 'h', '.', 'h', '.', 'h', '.', 'h'], wet=.22, lead_oct=-1))
# 森林：有點神祕、單簧管配豎琴、木魚，D 小調（多利亞）
Z['bgm_z1'] = (84, lambda: song(84, ['D5:2 F5:2 A5:3 G5:1','F5:2 E5:2 D5:4','C5:2 E5:2 G5:3 F5:1','E5:6 -:2','D5:2 F5:2 A5:2 C6:2','B5:3 A5:1 G5:4','A5:2 G5:2 F5:2 E5:2','D5:6 -:2',
 'F5:2 A5:2 D6:3 C6:1','A5:2 G5:2 E5:4','G5:2 B5:2 D6:2 B5:2','A5:6 -:2','C6:2 A5:2 F5:2 A5:2','B5:2 G5:2 E5:2 G5:2','A5:3 G5:1 E5:2 C#5:2','D5:6 -:2'],
 ['Dm','Dm','C','C','Dm','G','Dm','Dm','Dm','C','G','Am','F','G','A','Dm'], 'clarinet', .45, [('arp', .24, 1, 'harp'), ('pad', .05), ('bass', .45, 'long')], ['.', '.', 'w', '.', '.', 'w', '.', 'w'], wet=.32))
# 荒地：乾乾的沙漠風、撥弦像中東的琴、手鼓，E 調（升高的那種小調）
Z['bgm_z2'] = (92, lambda: song(92, ['E5:2 F5:2 G#5:2 A5:2','B5:3 A5:1 G#5:2 F5:2','E5:2 G#5:2 B5:2 D6:2','C6:3 B5:1 A5:4','G#5:2 A5:2 B5:2 C6:2','B5:3 A5:1 G#5:4','F5:2 G#5:2 A5:2 G#5:2','E5:6 -:2',
 'A5:2 B5:2 C6:2 D6:2','E6:3 D6:1 C6:4','B5:2 C6:2 D6:2 B5:2','G#5:6 -:2','A5:2 C6:2 E6:2 C6:2','D6:2 C6:2 B5:2 A5:2','G#5:2 F5:2 G#5:2 F5:2','E5:6 -:2'],
 ['E','Am','E','Am','E','E','Dm','E','Am','Am','E','E','Am','Dm','E','E'], 'pizz', .7, [('arp', .2, 1), ('pad', .04), ('bass', .5, 'walk')], ['k', '.', 'w', 'h', 'k', 'k', 'w', 'h'], wet=.2))
# 礦坑：空空的回音、拇指琴、很低的弦樂墊底，A 小調、慢
Z['bgm_z3'] = (72, lambda: song(72, ['A5:4 -:2 E5:2','G5:4 -:2 C6:2','B5:4 -:2 G5:2','A5:6 -:2','C6:4 -:2 A5:2','D6:4 -:2 F5:2','E5:4 -:2 G#5:2','A5:6 -:2',
 'E6:4 -:2 C6:2','D6:4 -:2 B5:2','C6:4 -:2 A5:2','B5:6 -:2','A5:4 -:2 C6:2','B5:4 -:2 D6:2','C6:2 B5:2 G#5:4','A5:6 -:2'],
 ['Am','C','G','Am','Am','Dm','E','Am','Am','G','Am','E','F','G','E','Am'], 'kalimba', .6, [('pad', .08), ('bass', .45, 'long')], ['.', '.', '.', '.', '.', '.', '.', 'w'], wet=.5))
# 海岸：海風、吉他、笛子，C 大調，輕快
Z['bgm_z4'] = (88, lambda: song(88, ['E5:2 G5:2 C6:3 B5:1','A5:2 C6:2 F6:4','E6:3 D6:1 C6:2 G5:2','A5:6 -:2','F5:2 A5:2 C6:3 D6:1','E6:2 D6:2 B5:4','C6:3 B5:1 A5:2 G5:2','G5:6 -:2',
 'E6:2 G6:2 E6:2 C6:2','F6:2 A6:2 F6:2 C6:2','E6:2 D6:2 C6:2 B5:2','A5:6 -:2','F5:2 A5:2 C6:2 F6:2','E6:2 C6:2 G5:2 E5:2','D5:2 G5:2 B5:2 D6:2','C6:6 -:2'],
 ['C','F','C','Am','F','G','C','G','C','F','C','Am','F','C','G','C'], 'flute', .45, [('arp', .3, .5), ('pad', .04), ('bass', .45, 'long')], ['.', 'h', '.', 'h', '.', 'h', '.', 'h'], wet=.25, lead_oct=-1))
# 雪山：冷、鈴鐺加弦樂、很慢，E 小調
Z['bgm_z5'] = (66, lambda: song(66, ['B5:4 E6:2 G6:2','F#6:4 D6:4','E6:4 C6:2 A5:2','B5:6 -:2','G5:2 B5:2 E6:4','D6:2 F#6:2 A6:4','G6:4 E6:2 B5:2','C6:6 -:2',
 'A5:4 C6:2 E6:2','B5:4 D6:2 G6:2','A6:4 F#6:2 D6:2','B5:6 -:2','C6:2 E6:2 G6:2 E6:2','D6:2 B5:2 F#5:2 B5:2','G5:2 F#5:2 D#5:2 F#5:2','E5:6 -:2'],
 ['Em','D','Am','Em','Em','D','Em','C','Am','G','D','Em','C','Bm','B','Em'], 'bell', .5, [('pad', .1), ('bass', .35, 'long')], ['.'] * 8, wet=.45))
# 魔王城：暗、低音弦樂和銅管、慢慢壓過來，但不是戰鬥曲，D 小調
Z['bgm_z6'] = (70, lambda: song(70, ['D5:4 F5:2 E5:2','D5:4 C#5:4','D5:2 F5:2 A5:2 G#5:2','A5:6 -:2','A#5:4 A5:2 G5:2','F5:4 E5:4','F5:2 G5:2 A5:2 C#6:2','D6:6 -:2',
 'D6:4 C6:2 A#5:2','A5:4 F5:4','G5:2 A#5:2 D6:2 A#5:2','A5:6 -:2','A#5:2 A5:2 G5:2 F5:2','E5:4 G5:4','F5:2 E5:2 D5:2 C#5:2','D5:6 -:2'],
 ['Dm','A','Dm','A','Gm','Dm','A','Dm','A#','Dm','Gm','A','Gm','C','A','Dm'], 'brass', .4, [('pad', .1), ('arp', .14, 2, 'piano'), ('bass', .55, 'long')], ['T', '.', '.', '.', 't', '.', '.', '.'], wet=.38))
for k, (bpm, f) in Z.items():
    if k == 'bgm_z5': save(k, f(), OUT)   # 其他六區改用外掛的樂器重做（方絢 12/20「其他地區，參考外掛插件」）：tools/sfx/zones_plugin.js；這裡留著旋律和和弦（zones.json 從這裡抄的）
print('ok')
