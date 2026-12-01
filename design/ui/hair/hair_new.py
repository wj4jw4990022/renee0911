# 新髮型草圖：沿用 Kenney 16×16 的頭（同一張臉、同樣 2 格粗外框），只換頭髮
import json
from PIL import Image, ImageDraw, ImageFont
KEN = json.load(open('/home/claude/sk/ken.json'))
OUT = '#3f2631'
def mix(a, b, t):
    p = lambda s: [int(s[i:i+2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(x + (y - x) * t) for x, y in zip(p(a), p(b)))
SK = '#f7c282'; SK2 = '#' + ''.join('%02x' % round(int(SK[i:i+2], 16) * f) for i, f in ((1, .91), (3, .79), (5, .78)))
EX = 3   # 畫布左右上各多 3 格（雙馬尾、包包頭用）

def face():
    c = {}
    for x, ch in zip(range(5, 11), 'SSSSSS'): c[(x, 5)] = ch
    for x in range(4, 12): c[(x, 6)] = 'S'
    for x, ch in zip(range(4, 12), 'SSkSSSkS'): c[(x, 7)] = ch
    for x, ch in zip(range(4, 12), 'sSksssks'): c[(x, 8)] = ch
    for x, ch in zip(range(5, 11), 'ssSSSs'): c[(x, 9)] = ch
    return c
def put(c, pts, ch='H'):
    for p in pts: c[p] = ch
def row(y, xs, ch='H'): return [(x, y) for x in xs]
def cap(c):   # 原本短髮的頭頂
    put(c, row(3, range(5, 11))); c[(5, 3)] = c[(10, 3)] = 'h'
    put(c, row(4, range(4, 12))); c[(4, 4)] = c[(11, 4)] = 'h'

def short(c):  cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5), (4, 6)])
def side(c):   cap(c); c[(8, 3)] = 'h'; put(c, row(5, range(4, 10))); c[(11, 5)] = 'H'; put(c, [(4, 6), (5, 6)]); c[(9, 5)] = 'h'
def spiky(c):
    cap(c); put(c, [(5, 2), (7, 2), (8, 2), (10, 2), (7, 1), (10, 1), (4, 3), (11, 3)]); c[(4, 3)] = c[(11, 3)] = 'h'
    put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (10, 5), (11, 5), (4, 6), (11, 6)])
def curly(c):
    put(c, row(2, range(5, 11))); put(c, row(3, range(4, 12))); put(c, row(4, range(3, 13))); put(c, [(3, 5), (4, 5), (5, 5), (6, 5), (8, 5), (9, 5), (11, 5), (12, 5), (3, 6), (4, 6), (11, 6), (12, 6), (3, 7), (12, 7)])
    put(c, [(6, 2), (9, 2), (5, 3), (8, 3), (11, 3), (4, 4), (7, 4), (10, 4), (3, 6), (12, 6), (6, 5)], 'h')
def bob(c):
    cap(c); put(c, row(5, range(4, 12))); c[(6, 5)] = c[(9, 5)] = 'h'
    for y in range(5, 10): put(c, [(3, y), (4, y), (11, y), (12, y)])
    put(c, [(3, 9), (12, 9), (4, 9), (11, 9)], 'h')
def middle(c):
    cap(c); c[(7, 3)] = c[(8, 3)] = 'h'; c[(7, 4)] = c[(8, 4)] = 'S'
    put(c, [(4, 5), (5, 5), (6, 5), (9, 5), (10, 5), (11, 5), (4, 6), (11, 6), (4, 7), (11, 7)]); c[(4, 7)] = c[(11, 7)] = 'h'
def undercut(c):
    put(c, row(2, range(6, 11))); put(c, row(3, range(5, 12))); put(c, row(4, range(5, 12))); c[(11, 3)] = 'h'
    put(c, [(4, 4), (4, 5), (4, 6), (11, 5), (11, 6)], 'h'); put(c, [(5, 5), (6, 5), (7, 5), (10, 5)])
def bowl(c):
    put(c, row(3, range(5, 11))); put(c, row(4, range(4, 12))); put(c, row(5, range(4, 12)))
    put(c, [(4, 6), (11, 6), (4, 7), (11, 7)]); c[(5, 3)] = c[(10, 3)] = 'h'; put(c, [(4, 7), (11, 7)], 'h')
def pixie(c):
    cap(c); put(c, [(4, 5), (5, 5), (6, 5), (7, 5), (11, 5), (4, 6), (5, 6), (4, 7)]); c[(4, 7)] = 'h'; c[(7, 5)] = 'h'
def buzz(c):
    put(c, row(3, range(5, 11)), 'h'); put(c, row(4, range(4, 12)), 'h'); put(c, [(4, 5), (11, 5)], 'h')
    put(c, row(4, range(6, 10)), 'H')
def longs(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5)])
    for y in range(5, 12): put(c, [(3, y), (4, y), (11, y), (12, y)])
    put(c, [(3, 11), (12, 11)], 'h'); put(c, [(5, 10), (10, 10)]); put(c, [(4, 11), (11, 11)], 'h')
def ponytail(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5), (4, 6), (11, 6)])
    put(c, [(12, 3), (12, 4), (13, 4), (13, 5), (14, 5), (13, 6), (14, 6), (14, 7), (15, 7), (14, 8), (15, 8), (15, 9)])
    put(c, [(14, 8), (15, 9), (13, 6)], 'h'); c[(12, 4)] = 'r'
def hime(c):
    cap(c); put(c, row(5, range(4, 12))); c[(7, 5)] = c[(8, 5)] = 'h'
    for y in range(6, 10): put(c, [(4, y), (11, y)])
    put(c, [(4, 9), (11, 9)], 'h')
    for y in range(5, 12): put(c, [(3, y), (12, y)])
    put(c, [(3, 11), (12, 11)], 'h')
def wave(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5)])
    for y in range(5, 12):
        o = (y % 2)
        put(c, [(3 - o, y), (4 - o, y), (11 + o, y), (12 + o, y)])
        if o: put(c, [(4, y), (11, y)])
    put(c, [(2, 6), (13, 6), (2, 8), (13, 8), (2, 10), (13, 10)], 'h'); put(c, [(5, 10), (10, 10)])
def lowtail(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5), (11, 6)])
    for y in range(5, 13): put(c, [(3, y), (4, y)], 'H' if y % 2 else 'h')
    c[(3, 6)] = 'H'; put(c, [(2, 10), (2, 11)], 'H'); c[(3, 12)] = 'r'; c[(4, 12)] = 'r'; put(c, [(3, 13), (4, 13)], 'h')
def twin(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5), (4, 6), (11, 6)])
    for (x, y) in [(3, 4), (2, 4), (2, 5), (1, 5), (2, 6), (1, 6), (2, 7), (1, 7), (2, 8), (1, 8), (1, 9), (2, 9), (1, 10)]:
        c[(x, y)] = 'H'; c[(15 - x, y)] = 'H'
    for (x, y) in [(1, 6), (2, 8), (1, 10)]: c[(x, y)] = c[(15 - x, y)] = 'h'
    c[(3, 4)] = c[(12, 4)] = 'r'
def bun(c):
    cap(c); put(c, [(4, 5), (5, 5), (7, 5), (8, 5), (9, 5), (11, 5), (4, 6), (11, 6)])
    put(c, row(0, range(6, 10))); put(c, row(1, range(6, 10))); put(c, row(-1, range(7, 9)))
    put(c, [(6, 1), (9, 0)], 'h'); put(c, row(2, range(7, 9)), 'r')
def kenhead(name, cut):   # 原本 Kenney 的頭（比較用）
    t = KEN[name]; c = {}
    for y in range(cut):
        for x in range(16):
            ch = t[y * 16 + x]
            if ch not in '.#': c[(x, y)] = ch
    return c

def render(c, body, hc, extra_hair_body=False):
    hk = mix(hc, '#1a1020', .42)
    W, Hh = 16 + EX * 2, 16 + EX
    G = [[None] * W for _ in range(Hh)]
    bt = KEN[body]; cut = 10
    for y in range(cut, 16):
        for x in range(16):
            ch = bt[y * 16 + x]
            if ch == '.': continue
            col = {'S': SK, 's': SK2, '#': OUT, 'C': '#4a7a5a', 'c': mix('#4a7a5a', '#000000', .32), 'H': '#3a4a6a', 'h': mix('#3a4a6a', '#000000', .3)}.get(ch, '#888')
            G[y + EX][x + EX] = col
    # 頭的外框：離頭（含頭髮）切比雪夫 ≤2、曼哈頓 ≤3
    pts = set(c)
    for (x, y) in pts:
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if abs(dx) + abs(dy) <= 3:
                    X, Y = x + dx + EX, y + dy + EX
                    if 0 <= X < W and 0 <= Y < Hh and (x + dx, y + dy) not in pts and (Y - EX < cut or G[Y][X] is None):
                        G[Y][X] = OUT
    for (x, y), ch in c.items():
        G[y + EX][x + EX] = {'H': hc, 'h': hk, 'S': SK, 's': SK2, 'k': '#262b44', 'o': '#e8708a', 'r': '#e84537'}[ch]
    return G

def img(G, z):
    im = Image.new('RGBA', (len(G[0]) * z, len(G) * z), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for y, r in enumerate(G):
        for x, col in enumerate(r):
            if col: d.rectangle([x * z, y * z, x * z + z - 1, y * z + z - 1], fill=col)
    return im

SHORT = [('短髮', short, '原本有'), ('側分', side, '新'), ('刺刺頭', spiky, '原本有，加大'), ('捲髮', curly, '新'), ('中分', middle, '新'),
         ('削邊', undercut, '新'), ('西瓜皮', bowl, '新'), ('精靈短髮', pixie, '新'), ('平頭', buzz, '改：不再像光頭')]
LONG = [('長直髮', longs, '原本有，改對稱'), ('鮑伯頭', bob, '新'), ('馬尾', ponytail, '新'), ('公主切', hime, '新'),
        ('大波浪', wave, '新'), ('側邊辮子', lowtail, '新'), ('雙馬尾', twin, '新'), ('包包頭', bun, '新')]
COLS = ['#6a4428', '#2a2a2e', '#e8c860', '#e07a32', '#b04a32', '#e8a0b8', '#2e4a6a', '#c8a070', '#7a2a3a']

if __name__ == '__main__':
    z = 9
    F = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 26, index=2)
    Fs = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 18, index=2)
    cw = 22 * z; ch = 19 * z + 70
    def sheet(title, L, y0, s, d):
        d.text((20, y0), title, font=F, fill='#4a2e14')
        for i, (n, fn, note) in enumerate(L):
            c = face(); fn(c)
            G = render(c, '07_01', COLS[i % len(COLS)])
            col, rw = i % 5, i // 5
            x, y = 20 + col * cw, y0 + 45 + rw * ch
            s.paste(img(G, z), (x, y), img(G, z))
            d.text((x + cw // 2 - 10, y + 19 * z + 8), n, font=F, fill='#4a2e14', anchor='mt')
            d.text((x + cw // 2 - 10, y + 19 * z + 40), note, font=Fs, fill='#c05a2a' if note == '新' else '#7a5a3a', anchor='mt')
        return y0 + 45 + ((len(L) - 1) // 5 + 1) * ch + 20
    s = Image.new('RGB', (20 + 5 * cw, 2000), '#f3e3c0'); d = ImageDraw.Draw(s)
    d.text((20, 15), '草圖：新髮型（同一張臉、同樣粗外框，只換頭髮；髮色隨機）', font=F, fill='#4a2e14')
    y = sheet('短髮（9 種）', SHORT, 65, s, d)
    y = sheet('長髮（8 種）', LONG, y, s, d)
    d.text((20, y), '雙馬尾、包包頭、側邊辮子會稍微超出原本的頭框（多 1～3 格）', font=Fs, fill='#4a2e14')
    s.crop((0, 0, s.width, y + 45)).save('/home/claude/sk/草圖_新髮型.png')
