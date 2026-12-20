# 勇者經紀人 音效產生器（離線算好成檔案，遊戲裡只播檔案）
import numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt
SR = 44100
rng = np.random.default_rng(7)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

class W(np.ndarray):
    def _pad(a, b):
        a = np.asarray(a).view(np.ndarray); b = np.asarray(b).view(np.ndarray)
        if a.ndim == 0 or b.ndim == 0 or len(a) == len(b): return a, b
        L = max(len(a), len(b)); return np.pad(a, (0, L - len(a))), np.pad(b, (0, L - len(b)))
    def __add__(self, o): a, b = W._pad(self, o); return (a + b).view(W)
    def __radd__(self, o): a, b = W._pad(o, self); return (a + b).view(W)
def T(d): return (np.arange(int(SR * d)) / SR).view(W)
def z(d): return np.zeros(int(SR * d)).view(W)
def noise(d): return rng.uniform(-1, 1, int(SR * d)).view(W)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), np.asarray(x)).view(W)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), np.asarray(x)).view(W)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), np.asarray(x)).view(W)
def env(n, a, d):  # 快起、指數衰減
    t = np.arange(n) / SR
    e = np.exp(-t / max(d, 1e-4))
    na = max(1, int(SR * a)); e[:na] *= np.linspace(0, 1, na)
    return e
def fade(x, fo=0.01, fi=0.002):
    x = x.copy(); n = int(SR * fo); m = int(SR * fi)
    if n and len(x) > n: x[-n:] *= np.linspace(1, 0, n)
    if m and len(x) > m: x[:m] *= np.linspace(0, 1, m)
    return x
def mix(*parts):  # (start秒, 聲音)
    L = max(int(s * SR) + len(p) for s, p in parts)
    out = np.zeros(L).view(W)
    for s, p in parts: i = int(s * SR); out[i:i + len(p)] += p
    return out
def sine(f, d, ph=0):
    t = T(d)
    if callable(f): return np.sin(2 * np.pi * np.cumsum(f(t)) / SR + ph)
    return np.sin(2 * np.pi * f * t + ph)
def bell(f, d, dec=0.6, ratios=(1, 2.01, 2.76, 4.07, 5.4), amps=(1, .5, .35, .2, .12)):
    out = np.zeros(int(SR * d))
    for r, a in zip(ratios, amps):
        out += a * sine(f * r, d) * env(len(out), .002, dec / (r ** .6))
    return out
def marimba(f, d=.6, dec=.25):
    n = int(SR * d)
    return sine(f, d) * env(n, .002, dec) + .25 * sine(f * 4, d) * env(n, .001, dec / 5) + .1 * sine(f * 10, d) * env(n, .0005, .01)
def knock(f=700, d=.09, dec=.025, nz=.5):
    n = int(SR * d)
    body = sine(lambda t: f * (1 + .4 * np.exp(-t / .006)), d) * env(n, .0008, dec)
    click = bp(noise(d), 1500, 6000) * env(n, .0003, .004)
    return body + nz * click
def swish(d=.18, lo=800, hi=5000, peak=.5, amp=1):
    n = int(SR * d); t = np.arange(n) / n
    e = np.exp(-((t - peak) ** 2) / .04)
    return amp * bp(noise(d), lo, hi) * e
def coin(f=2600, d=.35):
    return bell(f, d, .12, ratios=(1, 1.48, 2.32, 3.1), amps=(1, .6, .4, .2)) + .3 * hp(noise(d), 5000) * env(int(SR * d), .0005, .003)
def saw(f, d, nh=14):
    t = T(d); out = np.zeros(len(t))
    for k in range(1, nh + 1):
        if np.max(f) * k > SR / 2.2: break
        out += ((-1) ** (k + 1)) * np.sin(2 * np.pi * f * k * t) / k
    return out
def brass(f, d, a=.03, rel=.15):
    n = int(SR * d); x = saw(f * (1 + .004 * np.sin(2 * np.pi * 5.5 * T(d))), d)
    e = np.ones(n); na = min(int(SR * a), n // 2); e[:na] = np.linspace(0, 1, na) ** .7
    nr = min(int(SR * rel), n // 2); e[-nr:] *= np.linspace(1, 0, nr)
    # 亮度跟著音量走
    return lp(x, 2200) * e * .8 + lp(x, 900) * e * .4
def thud(f=90, d=.25, dec=.08):
    n = int(SR * d)
    return sine(lambda t: f * (1 + 1.2 * np.exp(-t / .02)), d) * env(n, .001, dec) + .3 * lp(noise(d), 400) * env(n, .001, dec / 2)
def anvil(d=1.1, f=1180):
    n = int(SR * d)
    ratios = (1, 1.58, 2.31, 2.94, 3.87, 5.1); amps = (1, .7, .55, .4, .3, .2)
    ring = np.zeros(n)
    for r, a in zip(ratios, amps): ring += a * sine(f * r * (1 + rng.uniform(-.003, .003)), d) * env(n, .0005, .35 / r ** .5)
    hit = bp(noise(d), 1500, 9000) * env(n, .0003, .006) * 1.2 + thud(140, d, .03) * .6
    return ring * .6 + hit
def norm(x, peak=.89):
    m = np.max(np.abs(x)) or 1
    return x / m * peak
def save(name, x, peak=.89):
    x = fade(norm(x, peak))
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    wav = f'/tmp/sfxgen/wav/{name}.wav'
    os.makedirs('/tmp/sfxgen/wav', exist_ok=True)
    import wave
    with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '44100', '-b:a', '64k', f'{OUT}/{name}.mp3'], check=True)

S = {}
# ---------- 介面 ----------
S['ui_tap'] = knock(820, .08, .018, .35)
S['ui_back'] = knock(560, .08, .016, .25)
S['ui_card'] = swish(.16, 1500, 7000, .45) * .7
S['ui_menu'] = mix((0, swish(.14, 900, 5000, .5)), (.09, swish(.12, 1200, 6000, .5) * .7), (.16, thud(120, .15, .03) * .5))
S['ui_no'] = thud(110, .16, .035) + .3 * knock(300, .1, .02, .1)
S['ui_tut'] = mix((0, marimba(1046.5, .7, .3)), (.15, marimba(784, .9, .4)))
S['ui_help'] = sine(lambda t: 500 + 900 * (1 - np.exp(-t / .02)), .09) * env(int(SR * .09), .002, .025)
S['ui_new'] = mix((0, bell(1046.5, .6, .4)), (.11, bell(1318.5, .6, .4)), (.22, bell(1568, 1.1, .7)))
S['ui_bell'] = mix((0, bell(1760, .8, .35, ratios=(1, 2.4, 3.9, 5.3), amps=(1, .5, .3, .15))), (.12, bell(1760, .8, .3, ratios=(1, 2.4, 3.9, 5.3), amps=(1, .5, .3, .15)) * .6))
S['ui_ask'] = sine(lambda t: 520 + 300 * np.clip(t / .12, 0, 1) ** 2, .18) * env(int(SR * .18), .01, .09) + .2 * sine(lambda t: 1040 + 600 * np.clip(t / .12, 0, 1) ** 2, .18) * env(int(SR * .18), .01, .05)
S['ui_pick'] = knock(420, .14, .04, .3) + thud(150, .14, .03) * .4
# ---------- 錢 ----------
S['coin'] = coin()
def coins(n, spread=.07, base=2400):
    return mix(*[(i * spread * rng.uniform(.7, 1.3), coin(base * rng.uniform(.9, 1.15), .4) * rng.uniform(.6, 1)) for i in range(n)])
S['coins'] = coins(5)
S['pay_month'] = mix((0, bell(2093, .5, .25, ratios=(1, 2.7, 4.2), amps=(1, .4, .2))), (.05, thud(80, .25, .06) * .5), (.25, coins(7, .05)), (.75, thud(95, .3, .05) * .9 + .4 * lp(noise(.3), 1200) * env(int(SR * .3), .001, .04)))
S['coin_out'] = mix((0, swish(.12, 2000, 8000, .3) * .5), (.03, coin(2200, .3) * .7))
S['coin_low'] = mix((0, coin(1900, .25) * .5), (.11, coin(1700, .25) * .35), (.02, lp(noise(.25), 700) * env(int(SR * .25), .01, .05) * .6))
S['sign'] = mix((0, swish(.08, 2500, 9000, .5) * .7), (.1, swish(.1, 2500, 9000, .5) * .6), (.22, swish(.22, 1800, 8000, .4)))
# ---------- 戰鬥 ----------
S['hit_slash'] = mix((0, swish(.07, 1500, 8000, .6, .6)), (.045, knock(240, .12, .03, 1.0) + thud(130, .12, .03) * .6))
S['hit_arrow'] = mix((0, sine(lambda t: 330 * (1 - .1 * t), .18) * env(int(SR * .18), .001, .05) * .5 + bp(noise(.18), 300, 2000) * env(int(SR * .18), .001, .01)), (.07, swish(.06, 2500, 9000, .5, .5)), (.12, thud(170, .12, .025) * .8))
S['hit_magic'] = mix((0, bp(noise(.3), 400, 3000) * np.sin(np.linspace(0, np.pi, int(SR * .3))) ** 2 * .7 + sine(lambda t: 300 + 500 * t / .3, .3) * np.sin(np.linspace(0, np.pi, int(SR * .3))) * .4), (.22, thud(110, .2, .05) * .7 + bell(1400, .3, .12) * .3))
S['hit_crit'] = mix((0, swish(.08, 1200, 8000, .6, .8)), (.05, knock(200, .2, .05, 1.2) + thud(90, .3, .07)), (.07, bell(900, .5, .2, ratios=(1, 1.6, 2.9), amps=(1, .5, .3)) * .3))
S['hurt'] = thud(75, .22, .05) + .5 * bp(noise(.12), 200, 1500) * env(int(SR * .12), .001, .02)
S['miss'] = swish(.14, 1200, 6000, .4) * .8
S['poof'] = mix((0, lp(noise(.35), 1800) * env(int(SR * .35), .005, .09)), (0, sine(lambda t: 700 * np.exp(-t / .1) + 120, .25) * env(int(SR * .25), .002, .07) * .5))
S['elite'] = mix((0, thud(55, .9, .3) * 1.2), (.35, thud(50, .9, .35)))
def strings(fs, d, a=.02, dec=.5):
    n = int(SR * d); x = np.zeros(n)
    for f in fs:
        for dt in (-.006, 0, .007): x += saw(f * (1 + dt), d, 10)
    return lp(x, 2500) * env(n, a, dec)
S['ambush'] = mix((0, strings([233.1, 246.9, 349.2], .8, .005, .25)), (0, thud(60, .4, .1) * .8))
S['potion'] = mix((0, sine(lambda t: 900 + 1500 * np.exp(-t / .01), .06) * env(int(SR * .06), .0005, .015) + bp(noise(.05), 1000, 5000) * env(int(SR * .05), .0003, .004)),
                  (.18, sine(lambda t: 220 + 160 * np.sin(np.pi * np.clip(t / .12, 0, 1)), .14) * env(int(SR * .14), .01, .06) * .8),
                  (.38, sine(lambda t: 200 + 140 * np.sin(np.pi * np.clip(t / .12, 0, 1)), .14) * env(int(SR * .14), .01, .06) * .7))
S['heal'] = mix(*[(i * .06, bell(f, .5, .2) * .5) for i, f in enumerate([784, 988, 1175, 1568])])
S['down'] = mix((0, strings([196, 233.1], 1.2, .02, .5) * .6), (0, sine(lambda t: 330 - 150 * t, 1.0) * env(int(SR * 1.0), .01, .35) * .5))
S['lvup'] = mix(*[(i * .07, marimba(f, .5, .2)) for i, f in enumerate([523.3, 659.3, 784, 1046.5])], (.3, bell(1568, .9, .5) * .6))
# ---------- 野外 ----------
S['pick_mat'] = mix((0, swish(.1, 2000, 7000, .3) * .6), (.06, knock(1100, .06, .012, .5) * .5))
S['chest_drop'] = thud(100, .3, .06) + knock(300, .15, .04, .5) * .5
S['chest_open'] = mix((0, knock(1800, .05, .006, 1)), (.1, lp(bp(noise(.4), 400, 2500) * (1 + .8 * np.sin(2 * np.pi * 32 * T(.4))), 2000) * env(int(SR * .4), .05, .25) * .5), (.45, mix(*[(i * .05, bell(f, .6, .3) * .5) for i, f in enumerate([1318.5, 1568, 2093, 2637])])))
def crackle(d, rate=25):
    x = np.zeros(int(SR * d))
    for _ in range(int(d * rate)):
        i = rng.integers(0, len(x) - 800); g = rng.uniform(.2, 1)
        x[i:i + 800] += g * bp(noise(800 / SR), 1500, 7000) * env(800, .0002, .002)
    return x + .25 * lp(noise(d), 500)
S['campfire'] = crackle(2.2) * np.minimum(1, np.linspace(0, 6, int(SR * 2.2))) * np.minimum(1, np.linspace(5, 0, int(SR * 2.2)))
S['camp_raid'] = mix((0, bp(noise(.6), 1500, 5000) * (.5 + .5 * np.sin(2 * np.pi * 7 * T(.6))) * .4), (.45, lp(saw(70, .7, 20) * (1 + .3 * noise(.7)), 600) * env(int(SR * .7), .08, .3)))
S['torch'] = lp(noise(.5), 900) * np.sin(np.linspace(0, np.pi, int(SR * .5))) ** 1.5 + crackle(.5, 18) * .5
S['arrive'] = mix((0, marimba(784, .6, .3)), (.14, marimba(1046.5, .8, .4)))
# ---------- 鐵匠 ----------
S['anvil'] = anvil()
S['anvil_soft'] = anvil(.8, 1050) * .7
S['quench'] = mix((0, bp(noise(1.0), 1800, 7000) * env(int(SR * 1.0), .01, .3) * .5), (.7, bell(2093, .8, .4) * .6))
S['forge_up'] = mix((0, anvil(.9, 1250)), (.25, mix(*[(i * .05, bell(f, .6, .3) * .45) for i, f in enumerate([1568, 2093, 2637])])))
S['forge_star'] = mix((0, anvil(.8, 1150)), (.22, anvil(.8, 1250) * .8), (.5, bell(1046.5, 1.6, 1.0) + bell(1568, 1.6, .9) * .7), (.6, mix(*[(i * .06, bell(f, .6, .3) * .4) for i, f in enumerate([2093, 2637, 3136, 4186])])))
S['snip'] = mix((0, knock(2500, .05, .006, 1.2)), (.09, knock(2900, .05, .005, 1.2)))
def bubbles(d, n=18):
    x = np.zeros(int(SR * d))
    for _ in range(n):
        i = rng.integers(0, len(x) - 3000); f = rng.uniform(300, 900)
        x[i:i + 3000] += sine(lambda t: f * (1 + 3 * t / .068), 3000 / SR) * env(3000, .002, .015) * rng.uniform(.3, 1)
    return x
S['brew'] = bubbles(1.2) + .15 * lp(noise(1.2), 600)
# ---------- 村子 ----------
S['morning'] = bell(392, 2.8, 1.6, ratios=(.5, 1, 1.19, 1.5, 2, 2.5, 2.67), amps=(.6, 1, .5, .4, .35, .2, .15)) * .8
S['cheers'] = mix((0, knock(520, .15, .05, .4) + knock(610, .15, .05, .3)), (.02, bp(noise(.6), 300, 2500) * env(int(SR * .6), .1, .3) * .2))
S['knock'] = mix((0, knock(230, .12, .04, .6) + thud(160, .12, .03) * .5), (.2, knock(230, .12, .04, .6) + thud(160, .12, .03) * .5))
S['train'] = mix((0, swish(.16, 900, 6000, .5)), (.35, swish(.16, 900, 6000, .5) * .9))
def thunder(d=3.0):
    n = int(SR * d); x = lp(noise(d), 160, 4) * 3
    e = env(n, .05, .9); x *= e * (1 + .6 * np.sin(2 * np.pi * 1.3 * T(d)) ** 2)
    return x + lp(noise(d), 1200) * env(n, .005, .08) * .5
S['thunder'] = thunder()
rain = bp(noise(4.0), 800, 9000) * .3 + lp(noise(4.0), 800) * .25 + crackle(4.0, 60) * .15
k = int(SR * .5); rain[:k] = rain[:k] * np.linspace(0, 1, k) + rain[-k:] * np.linspace(1, 0, k); S['rain'] = rain[:-k]   # 頭尾接起來可以一直放
# ---------- 事務所 ----------
S['stamp'] = thud(120, .2, .04) + knock(350, .1, .02, .6) * .6
S['depart'] = mix((0, lp(bp(noise(.35), 300, 2000) * (1 + .9 * np.sin(2 * np.pi * 45 * T(.35))), 1500) * env(int(SR * .35), .03, .2) * .5), (.3, marimba(659.3, .5, .25) * .6), (.42, marimba(880, .6, .3) * .6))
S['go_out'] = mix((0, swish(.25, 600, 4000, .4)), (.3, thud(110, .2, .04) * .8 + knock(260, .12, .03, .4) * .5))
S['deal'] = mix((0, lp(noise(.08), 2500) * env(int(SR * .08), .001, .015)), (.08, lp(noise(.08), 2500) * env(int(SR * .08), .001, .015) * .7), (.2, coins(3, .06)), (.25, mix((0, marimba(784, .6)), (.12, marimba(1046.5, .7)))))
S['lose'] = mix((0, marimba(392, .6, .3)), (.18, marimba(349.2, .8, .4)))
S['build'] = mix((0, bp(saw(110, .5, 30) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 4 * T(.5)))), 800, 5000) * .4), (.55, knock(400, .1, .02, .7)), (.75, knock(420, .1, .02, .7)), (.95, knock(400, .1, .02, .7)))
S['built'] = mix(*[(i * .05, bell(f, 1.2, .7) * .5) for i, f in enumerate([523.3, 659.3, 784, 1046.5])])
S['office_up'] = mix((0, brass(392, .14)), (.15, brass(523.3, .14)), (.3, brass(659.3, .14)), (.45, brass(784, .7, .03, .35)), (.45, brass(523.3, .7, .03, .35) * .6))
S['poach'] = mix((0, strings([146.8, 155.6], 1.0, .1, .5)), (0, marimba(293.7, .8, .3) * .5), (.3, marimba(277.2, 1.0, .4) * .5))
# ---------- 事件 ----------
S['drama'] = strings([261.6, 329.6, 392], 2.0, .4, 1.2) * np.minimum(1, np.linspace(0, 3, int(SR * 2.0)))
S['trust_up'] = mix((0, bell(1046.5, .6, .3) * .7), (.1, bell(1568, .8, .4) * .6))
S['trust_down'] = mix((0, marimba(466.2, .5, .25)), (.12, marimba(392, .7, .35)))
S['letter'] = mix((0, swish(.18, 1200, 6000, .5)), (.22, swish(.3, 900, 5000, .35) * .9), (.55, knock(900, .05, .01, .5) * .3))
S['alarm'] = mix(*[(i * .32, bell(1250, .5, .25, ratios=(1, 2.3, 3.6, 5.1), amps=(1, .6, .4, .2))) for i in range(6)])

LOUD = {}
for k, v in S.items():
    save(k, v)
print(len(S), 'sounds')
