# 道具圖示 Q 版（§K6-5，方絢 12/22「要維持Q版 可愛」）：每張圖就是下面的字格，一個字一格、後面是顏色；外框 2 格粗邊自動描
# 畫法：16×16、形狀圓胖、一種材質只用亮暗兩色＋一小塊白亮點，不畫紋路
# 用法（repo 根目錄）：python3 tools/item_icons.py        → 直接換掉 js 裡同代號的圖（loot.js、icons6.js、art.js、life.js、js/data.js（寶物））
#                      python3 tools/item_icons.py 圖.png  → 只把全部圖畫成一張給人看，不改程式
import base64, io, json, re, sys
from PIL import Image
INK = (0x3f, 0x26, 0x31, 255)
rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def art(rows, pal, w=16, h=16):
    cells = {}; x0 = (w - len(rows[0])) // 2; y0 = 2 + (h - 4 - len(rows) + 1) // 2
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != '.': cells[(x0 + i, y0 + j)] = rgb(pal[ch])
    im = Image.new('RGBA', (w, h))
    for x, y in cells:
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                if abs(dx) + abs(dy) <= 3:
                    assert 0 <= x + dx < w and 0 <= y + dy < h, '外框超出圖'
                    im.putpixel((x + dx, y + dy), INK)
    for q, c in cells.items(): im.putpixel(q, c)
    return im
def uri(im): b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
Q = {   # 代號: (名字, 字格, 顏色)
  'pot_h0':('血量藥水 小', ['............', '....kkkk....', '....kKKK....', '....gggG....', '...grrrrG...', '..rWWrrrrR..', '..rWrrrrrR..', '..rrrrrrrR..', '..rrrrrrRR..', '...RRRRRR...'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff'}),
  'pot_h2':('血量藥水 大', ['....kkkk....', '....kKKK....', '...ggggGG...', '..ggggggGG..', '.ggggggggGG.', '.rrrrrrrrrR.', 'rrWWrrrrrrRR', 'rrWrrrrrrrRR', 'rrrrrrrrrrRR', 'rrrrrrrrrRRR', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff'}),
  '0_0':('史萊姆黏液', ['......gg....', '.....gggg...', '....ggggG...', '..gggggggG..', '.ggWWgggggG.', 'ggWWWggggggG', 'ggWWggggggGG', 'ggggggggggGG', 'ggggggggggGG', '.ggggggggGG.', '..GGGGGGGG..'],
    {'g': '#7fdc6a', 'G': '#46a955', 'W': '#ffffff'}),
  '0_1':('蜂蜜', ['..hhhhhhhh..', '.hWWhhhhhhH.', '.hhhhhhhhHH.', '..chhcchcC..', '.cchhcchccC.', 'ccchhcccccCC', 'ccccccccccCC', 'ccccccccccCC', 'ccccccccccCC', '.ccccccccCC.', '..CCCCCCCC..'],
    {'h': '#ffd04a', 'H': '#f5a52e', 'c': '#d98850', 'C': '#a85a3a', 'W': '#ffffff'}),
  'p0':('草原木材', ['....kkkk....', '...kkwwkK...', '...kwccwK...', '...kwccwK...', '...kkwwkK...', '....KKKK....', '.kkkk..kkkk.', 'kkwwkKkkwwkK', 'kwccwKkwccwK', 'kwccwKkwccwK', 'kkwwkKkkwwkK', '.KKKK..KKKK.'],
    {'k': '#c47a50', 'K': '#8f4f3a', 'w': '#ffd9a0', 'c': '#e8a868'}),
  's1':('中階強化卷軸', ['ss........ss', 'sWbbbbbbbbsm', 'smbbbbbbbbsm', 'smbbbbbbbbsm', 'smbbbwwbbbsm', 'smbbwyywbbsm', 'smbbwyywbbsm', 'smbbbwwbbbsm', 'smbbbbbbbbsm', 'smbbbbbbbbsm', 'smBBBBBBBBsm', 'mm........mm'],
    {'s': '#e6edf5', 'm': '#a3b3c8', 'W': '#ffffff', 'b': '#4fb0f5', 'B': '#2f7fd0', 'w': '#ffffff', 'y': '#ffd84a'}),
  'gift_cake':('甜點禮盒', ['.yyy....yyy.', 'yyoyy..yyoyy', '.yyyyooyyyy.', 'pWpppyypppPP', 'pppppyypppPP', '.PPPPooPPPP.', '.ppppyyppPP.', '.ppppyyppPP.', '.ppppyyppPP.', '.ppppyyppPP.', '.PPPPooPPPP.'],
    {'y': '#ffdc58', 'o': '#f0a030', 'p': '#ff9db0', 'P': '#e06a88', 'W': '#ffffff'}),
  'pot_h1':('血量藥水 中', ['....kkkk....', '....kKKK....', '....gggG....', '....gggG....', '...ggggGG...', '..rrrrrrrR..', '.rWWrrrrrrR.', '.rWrrrrrrrR.', '.rrrrrrrrrR.', '.rrrrrrrrRR.', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff'}),
  'pot_s0':('體力藥水 小', ['............', '....kkkk....', '....kKKK....', '....gggG....', '...grrrrG...', '..rWWrrrrR..', '..rWrrrrrR..', '..rrrrrrrR..', '..rrrrrrRR..', '...RRRRRR...'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#7fdc6a', 'R': '#46a955', 'W': '#ffffff'}),
  'pot_s1':('體力藥水 中', ['....kkkk....', '....kKKK....', '....gggG....', '....gggG....', '...ggggGG...', '..rrrrrrrR..', '.rWWrrrrrrR.', '.rWrrrrrrrR.', '.rrrrrrrrrR.', '.rrrrrrrrRR.', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#7fdc6a', 'R': '#46a955', 'W': '#ffffff'}),
  'pot_s2':('體力藥水 大', ['....kkkk....', '....kKKK....', '...ggggGG...', '..ggggggGG..', '.ggggggggGG.', '.rrrrrrrrrR.', 'rrWWrrrrrrRR', 'rrWrrrrrrrRR', 'rrrrrrrrrrRR', 'rrrrrrrrrRRR', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#7fdc6a', 'R': '#46a955', 'W': '#ffffff'}),
  'pot_m0':('魔力藥水 小', ['............', '....kkkk....', '....kKKK....', '....gggG....', '...grrrrG...', '..rWWrrrrR..', '..rWrrrrrR..', '..rrrrrrrR..', '..rrrrrrRR..', '...RRRRRR...'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#58b4f8', 'R': '#2f7fd6', 'W': '#ffffff'}),
  'pot_m1':('魔力藥水 中', ['....kkkk....', '....kKKK....', '....gggG....', '....gggG....', '...ggggGG...', '..rrrrrrrR..', '.rWWrrrrrrR.', '.rWrrrrrrrR.', '.rrrrrrrrrR.', '.rrrrrrrrRR.', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#58b4f8', 'R': '#2f7fd6', 'W': '#ffffff'}),
  'pot_m2':('魔力藥水 大', ['....kkkk....', '....kKKK....', '...ggggGG...', '..ggggggGG..', '.ggggggggGG.', '.rrrrrrrrrR.', 'rrWWrrrrrrRR', 'rrWrrrrrrrRR', 'rrrrrrrrrrRR', 'rrrrrrrrrRRR', '.rrrrrrrRRR.', '..RRRRRRRR..'],
    {'k': '#e8b27a', 'K': '#b9774a', 'g': '#eaf4fb', 'G': '#b9cfe0', 'r': '#58b4f8', 'R': '#2f7fd6', 'W': '#ffffff'}),
  'r0_0':('史萊姆核', ['....gggg....', '..gWWggggG..', '.gWggggggGG.', '.gggyyyyggG.', 'gggyyyyyyggG', 'gggyyyyyyggG', 'gggyyyyyyggG', '.gggyyyygGG.', '.ggggggggGG.', '..gggggGGG..', '....GGGG....'],
    {'g': '#5fd39a', 'G': '#2f9a78', 'y': '#fff08a', 'W': '#ffffff'}),
  'r0_1':('蜂針', ['...yyyyyy...', '..yWWyyyyY..', '.yyWyyyyyYY.', '.kkkkkkkkkk.', '.yyyyyyyyYY.', '.kkkkkkkkkk.', '..yyyyyyYY..', '...kkkkkk...', '....sssm....', '.....sm.....', '.....sm.....'],
    {'y': '#ffd04a', 'Y': '#f0a030', 'k': '#6b4038', 's': '#eef4fa', 'm': '#a3b3c8', 'W': '#ffffff'}),
  '0_2':('野豬皮', ['.hh......hh.', 'hhhh.hh.hhhH', 'hhhhhhhhhhhH', '.hhhhhhhhhH.', '..hllllllH..', '..hllllllH..', '..hllllllH..', '..hllllllH..', '.hhhllllhhH.', 'hhhhhhhhhhHH', 'hhhH.hH.hHHH', '.HH......HH.'],
    {'h': '#a8755c', 'H': '#7a4e42', 'l': '#cf9c7a'}),
  'r0_2':('野豬牙', ['..........w.', '.........ww.', '.........wwv', '.bbb....wwwv', 'bbbbw..wwwwv', 'bbbBwWWwwwvv', 'bbbBwwwwwwv.', 'bbBBwwwwvvv.', '.BBBvvvvvv..'],
    {'w': '#fff6e4', 'v': '#d9c0a0', 'b': '#c98a62', 'B': '#95583f', 'W': '#ffffff'}),
  '0_3':('稻草', ['yyoyyyyyyoyY', '.yyoyyyyoyY.', '..yyoyyoyY..', '...yyyyyY...', '...rrrrrR...', '...rrrrrR...', '..yyyoyyYY..', '.yyoyyyoyYY.', 'yyoyyyyyoyYY', 'yyoyyyyyoyYY', 'YY.YYY.YYY.Y'],
    {'y': '#ffd860', 'o': '#eda83a', 'Y': '#eda83a', 'r': '#e8606a', 'R': '#b8404e'}),
  'r0_3':('粗麻布', ['.ccccrrccccc', 'ccWccrrccccC', 'CCCCCRRCCCCC', '.ccccrrccccc', 'cccccrrccccC', 'CCCCCRRCCCCC', '.ccccrrccccc', 'cccccrrccccC', 'CcCcCRRcCcCc'],
    {'c': '#ecc898', 'C': '#c0905e', 'r': '#e8606a', 'R': '#b8404e', 'W': '#ffffff'}),
  'e0':('金穗稻草', ['.....yy.....', '....yyyY....', 'yy..yWyY..yy', 'yyy.yyyY.yyY', '.yyyoyyoyyY.', '..yyyyyYyY..', '...yyyyyY...', '....rrrR....', '....rrrR....', '...yyoyyo...', '...yyoyyo...'],
    {'y': '#ffe45a', 'o': '#f5b030', 'Y': '#f5b030', 'r': '#e8606a', 'R': '#b8404e', 'W': '#ffffff'}),
  'g0_0':('硬木', ['.......gg...', '......gG....', '.kkkkkkkkkk.', 'kwwwkkkkkkkK', 'wwwwwkkkkkkK', 'wwccwkkKKkkK', 'wwccwkkkkkkK', 'wwwwwkkkkkKK', 'kwwwkKKKKKKK', '.KKKKKKKKKK.'],
    {'k': '#a8663f', 'K': '#7a4434', 'w': '#ffd9a0', 'c': '#e8a868', 'g': '#7fdc6a', 'G': '#46a955'}),
  'g0_1':('止血草', ['....gg......', '...gggG.....', '...gggG.....', 'gg.gggG.....', 'ggggggGrr...', '.gggggrWrrgg', '..gggGrrrRgG', '...ggGGrRggG', '....gGggggG.', '....gGGggG..', '....gG......', '....GG......'],
    {'g': '#7fdc6a', 'G': '#46a955', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff'}),
  'l0':('野豬皮革', ['..llllllrrl.', '.llllllLrrll', 'lldddllLrrll', 'ldllldlLrrlL', 'ldlddllLrrlL', 'ldlllllLRRLL', 'lldddllLRRLL', '.llllllLRRLL', '..LLLLLLRRL.'],
    {'l': '#c98a62', 'L': '#95583f', 'd': '#7a4434', 'r': '#e8606a', 'R': '#b8404e'}),
  's0':('初階強化卷軸', ['ss........ss', 'sWbbbbbbbbsm', 'smbbbbbbbbsm', 'smbbbbbbbbsm', 'smbbbyybbbsm', 'smbbybbybbsm', 'smbbybbybbsm', 'smbbbyybbbsm', 'smbbbbbbbbsm', 'smbbbbbbbbsm', 'smBBBBBBBBsm', 'mm........mm'],
    {'s': '#d99a68', 'm': '#a8663f', 'W': '#ffe0bc', 'b': '#fdebc4', 'B': '#dcb888', 'y': '#b9774a'}),
  's2':('高階強化卷軸', ['ss........ss', 'sWbbbbbbbbsm', 'smbbbbbbbbsm', 'smbbbyybbbsm', 'smbbbyybbbsm', 'smyyyyyyyysm', 'smbyyyyyybsm', 'smbyyyyyybsm', 'smbyybbyybsm', 'smbbbbbbbbsm', 'smBBBBBBBBsm', 'mm........mm'],
    {'s': '#ffdc58', 'm': '#f0a030', 'W': '#ffffff', 'b': '#ff5f62', 'B': '#c83a4c', 'y': '#ffe86a'}),
  'cube':('方塊', ['....tttt....', '..tWWttttt..', 'tttttttttttt', 'llttttttttrr', 'llllttttrrrr', 'llllllrrrrrr', 'llylllrrrrrr', 'lyyyllrrrrrr', 'llylllrrrrrr', '..llllrrrr..', '....llrr....'],
    {'t': '#a8e6ff', 'l': '#5cc0f8', 'r': '#3490e0', 'y': '#fff08a', 'W': '#ffffff'}),
  'gift_flower':('花束', ['....rrrr....', '.pp.rwwr.yy.', 'pppprwwryyyy', 'pwwprrrrywwy', 'pwwpgggGywwy', 'ppppgggGyyyy', '.ppccccccyy.', '..cccccccC..', '...ccccCC...', '...RRRRRR...', '...cccCCC...'],
    {'r': '#ff6a6a', 'R': '#e8606a', 'p': '#ff9dc0', 'y': '#ffd04a', 'w': '#fff8dc', 'g': '#7fdc6a', 'G': '#46a955', 'c': '#fff2d8', 'C': '#dcc09a'}),
  'gift_bento':('便當', ['.bbbbbbbbbb.', 'bwwwwwbyyyyb', 'bwwwwwbyyyyb', 'bwwrrwbYYYYb', 'bwwrrwbbbbbb', 'bwwwwwbggggb', 'bwwwwwbgGgGb', 'bwwwwwbGgGgb', 'BBBBBBBBBBBB', '.BBBBBBBBBB.'],
    {'b': '#e05a5e', 'B': '#a83a48', 'w': '#ffffff', 'r': '#ff5f62', 'y': '#ffdc58', 'Y': '#f0a030', 'g': '#7fdc6a', 'G': '#46a955'}),
  'pack':('素材包', ['...gg..ss...', '...gGggsm...', '...cccccC...', '....rrrR....', '..cccccccC..', '.cWWcccccCC.', 'ccWcccccccCC', 'ccccccccccCC', 'ccccccccccCC', 'cccccccccCCC', '.ccccccCCCC.'],
    {'c': '#ecc090', 'C': '#c08a60', 'g': '#7fdc6a', 'G': '#46a955', 's': '#eef4fa', 'm': '#a3b3c8', 'r': '#e8606a', 'R': '#b8404e', 'W': '#ffffff'}),
  'order':('採購單', ['.pppppppp...', 'pppppppppp..', 'ppnnnnnnpp..', 'pppppppppp..', 'ppnnnnnnpp..', 'pppppppppp..', 'ppnnppyyyyy.', 'pppppyyWyyyY', 'pppppyWyyyyY', 'pppppyyyyyyY', 'PPPPPyyyyyYY', '......YYYYY.'],
    {'p': '#fffaf0', 'P': '#dccba8', 'n': '#8fa0c0', 'y': '#ffd04a', 'Y': '#f0a030', 'W': '#ffffff'}),
  'coin':('古金幣袋', ['...bbbb.....', '....rR......', '...bbbbb....', '..bbbbbbb...', '.bWWbbbbbB..', 'bbWbbbyyyy..', 'bbbbbyyyyyy.', 'bbbbyyWyyyyY', 'bbbbyWyooyyY', 'bbbbyyyooyyY', '.BBByyyyyyYY', '..BBByYYYYY.'],
    {'b': '#b87a56', 'B': '#855040', 'r': '#e8606a', 'R': '#b8404e', 'y': '#ffd84a', 'Y': '#f0a030', 'o': '#f0a030', 'W': '#ffffff'}),
  # 森林、荒地、礦坑（只換看不出是什麼的）
  '1_2':('哥布林耳環', ['.....ss.....', '....oooo....', '..ooWWoooO..', '.oooo..oOOO.', '.oo......OO.', '.oo......OO.', '.ooo....OOO.', '..ooorrOOO..', '....rWrR....', '....rrrR....', '.....RR.....'],
    {'s': '#dfe8f2', 'o': '#f0a058', 'O': '#b86a38', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff'}),
  'r1_1':('古木心', ['...kkkkkk...', '.kkwwwwwwkk.', '.kwwwwwwwwK.', 'kwwccwwccwwK', 'kwccccccccwK', 'kwccccccccwK', 'kwwccccccwwK', 'kwwwccccwwwK', '.kwwwccwwwK.', '.KKwwwwwwKK.', '...KKKKKK...'],
    {'k': '#a8663f', 'K': '#7a4434', 'w': '#ffd9a0', 'c': '#e8805a'}),
  'r1_3':('毒囊', ['....gg.gg...', '.....gGG....', '.....pP.....', '...pppppP...', '..pWWppppP..', '.ppWppppppP.', '.ppppppgppP.', '.ppgppppppP.', '.ppppppgPPP.', '..ppppPPPP..', '...PPPPPP...'],
    {'p': '#c58af0', 'P': '#8f55c0', 'g': '#a8f070', 'G': '#5cb850', 'W': '#ffffff'}),
  'e1':('蛛后的毒牙', ['.bbbbbb.....', 'bbbbbbbB....', '.BBBBBBB....', '.wwwwwwv....', '.wWwwwwwv...', '..wWwwwwvv..', '...wwwwwvv..', '....wwwwvv..', '......wwvv..', '.......ggv..', '........gG..', '........gG..'],
    {'b': '#a870d8', 'B': '#744a9c', 'w': '#fff6e4', 'v': '#d9c0a0', 'g': '#a8f070', 'G': '#5cb850', 'W': '#ffffff'}),
  '2_2':('古老繃帶', ['...tttttt...', '..tWWttttT..', '.ttttttttTT.', '.ttTTTTttTT.', '.ttTttTttTT.', '.ttTtTTttTT.', '.ttTtttttTT.', '.tttTTTtttt.', '..tttttttttt', '...TTTTTTTTT'],
    {'t': '#f6e8c8', 'T': '#c8aa7e', 'W': '#ffffff'}),
  '2_3':('禿鷹羽毛', ['........fff.', '......ffffcF', '.....fffcfFF', '...fffFcfFF.', '..ffffcfFFF.', '..fffcfFF...', '.fffcfFFF...', '.ffcfFF.....', '..cfFF......', '.cc.........', 'cc..........'],
    {'f': '#fff6e4', 'F': '#b5835f', 'c': '#80523f'}),
  'r2_1':('沙蟲牙', ['.bbbbbbbb...', 'bbbbbbbbbB..', '.BBBBBBBB...', '.wwwwwwwwv..', '.wWwwwwwv...', '.wWwwwwwwv..', '..wwwwwwv...', '..wwwwwwwv..', '...wwwwwv...', '....wwwvv...', '.....wv.....'],
    {'b': '#eab466', 'B': '#b87a3c', 'w': '#fff6e4', 'v': '#d9c0a0', 'W': '#ffffff'}),
  'r2_3':('禿鷹利爪', ['..yyyy......', '.yyWyyY.....', '.yyyyyYdd...', '.yyyyYdddd..', '..YYYdWWddd.', '....dddddddD', '......dddddD', '........dddD', '.........ddD', '.........dD.', '........dD..'],
    {'y': '#ffd04a', 'Y': '#f0a030', 'd': '#6e7896', 'D': '#4a5270', 'W': '#ffffff'}),
  '3_0':('碎石塊', ['....sss.....', '...sWWssm...', '..sWssssm...', '..ssssssmm..', '..sssssmmm..', '.sss.mmmsss.', 'sWWssmmsWWsm', 'sWsssmmsWssm', 'ssssmmmssssm', 'sssmmmmsssmm', '.mmmmm.mmmm.'],
    {'s': '#b4c0d2', 'm': '#7a88a2', 'W': '#ffffff'}),
  'r3_0':('原石結晶', ['.....WW.....', '....WWcc....', '...WWcccC...', '...WccccC...', '...WccccC...', '...WccccCW..', '.WcWccccWcC.', 'WWcCccccWcCC', 'WccCcccCWcCC', 'WccCccCCWcCC', '.ccCCCCCcCC.'],
    {'c': '#a8e4ff', 'C': '#5fa8e0', 'W': '#ffffff'}),
  'e3':('符文核心', ['...ssssss...', '.ssWWsssssm.', '.sWscccsssm.', 'ssssscccssmm', 'ssssssccssmm', 'sscccccccsmm', 'sssccsssssmm', 'sssscccsssmm', '.sssscccsmm.', '.ssssssmmmm.', '...mmmmmm...'],
    {'s': '#a3b0c4', 'm': '#6f7d96', 'c': '#ffc04a', 'W': '#ffffff'}),
  '3_1':('蝙蝠翅膀', ['...h........', '...BB.......', '..BBBBBB....', '..BWpBpBBB..', '.BBWpBppBBB.', '.BWppBpppBB.', '.BpppBppppBB', '.BppppBppPPB', 'BBppppBpp..B', 'BppPppBp...B', 'BpP..PBB....', 'BB....BB....'],
    {'p': '#8d8fd0', 'P': '#6a6cac', 'B': '#494b86', 'h': '#fff0d0', 'W': '#b4b6ee'}),
  'r3_1':('蝠翼膜', ['pppppppppp..', 'pWWppppppPB.', 'pWpppppppPBB', 'pkppkkppkppP', 'pkkpkkpkkppP', 'pkkkkkkkkppP', 'pkpkkkkpkppP', 'ppppkkppppP.', 'pppppppppPP.', '.pP.ppP.pP..', '..P..P..P...'],
    {'p': '#e2d2fb', 'P': '#c0a4e4', 'B': '#9d82cc', 'W': '#ffffff', 'k': '#9d82cc'}),
  'l3':('蝠皮', ['.ffffffffff.', '.fWbbbbbbbB.', 'fbbbbbbbbbbB', 'fbkbbkkbbkbB', 'fbkkbkkbkkbB', 'fbkkkkkkkkbB', 'fbkbkkkkbkbB', 'fbbbbkkbbbbB', 'fbbbbbbbbbbB', '.BBBBBBBBBB.', '.ffffffffff.'],
    {'b': '#84649c', 'B': '#5b4376', 'f': '#b796c8', 'k': '#3f2631', 'W': '#ffffff'}),
  # 海岸、雪山、魔王城（只換看不出是什麼的）
  'r4_0':('章魚吸盤', ['...pppppp...', '..pWWppppp..', '.pWppppppPP.', '.pppsdpssPP.', '.ppd...ddpP.', '.pp....sspP.', '.....ppddpP.', '....ssppppP.', '..ppddppPP..', 'pssppppPPP..', 'pddpppPPP...', 'PPPPPPP.....'],
    {'p': '#f0788c', 'P': '#b8455e', 's': '#fff0e8', 'd': '#ffb8b8', 'W': '#ffffff'}),
  '4_2':('魚鱗', ['...kgggGk...', '..gkgWgGkg..', '.gggkgGkggG.', 'kgWggkkgWgGk', 'kggggkkgggGk', 'gkggkggkgGkg', 'ggkkgWggkkgG', 'gWgkgggGkgWG', '.ggkgggGkgG.', '..gGkgGkgG..', '...kkkkkk...'],
    {'g': '#8fe8dc', 'G': '#4fb4bc', 'k': '#2a7c94', 'W': '#ffffff'}),
  'r4_3':('巨鉗', ['...cc..cc...', '..ccc..ccc..', '.cWc....ccc.', '.cWc....ccC.', '.ccc....ccC.', '.cccc..cccC.', '.cccccccccC.', '..cccccccC..', '...ccccCC...', '....kkkk....', '...cccCC....', '...cCCC.....'],
    {'c': '#ff6a55', 'C': '#c23b3f', 'k': '#ffb09a', 'W': '#ffffff'}),
  'e4':('螃蟹王的金鉗', ['...cc..cc...', '..ccc..ccc..', '.cWc....ccc.', '.cWc....ccC.', '.ccc....ccC.', '.cccc..cccC.', '.cccccccccC.', '..cccccccC..', '...ccccCC...', '....kkkk....', '...cccCC....', '...cCCC.....'],
    {'c': '#ffd04a', 'C': '#e8942a', 'k': '#ff6a55', 'W': '#ffffff'}),
  '5_1':('冰狼毛皮', ['.b........b.', '.bb......bb.', '.beb....beb.', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbWbbbbbbWbb', 'BbWWbbbbWWbB', 'BbbWWWWWWbbB', '.BbbWWWWbbB.', '..bbbWWbbb..', '.BbB.bb.BbB.', '.BB..BB..BB.'],
    {'b': '#a8c4ea', 'B': '#6b8cc0', 'e': '#dcebff', 'W': '#ffffff'}),
  '5_2':('雪怪的毛', ['....wwww....', '...wwwwwv...', '....rrrr....', '...wwvwwv...', '..wwvwwvwv..', '.wwwvwwvwwv.', '.wwvwwwvwwv.', 'wwwvwwvwwwvv', 'wwvwwwvwwvwv', '.wv.wwv.wwv.', '.v..wv...v..', '....v.......'],
    {'w': '#ffffff', 'v': '#b4cbe6', 'r': '#6b8cc0'}),
  'r5_2':('雪怪的角', ['.........h..', '........hh..', '.......hhH..', '......hhhH..', '.....hhkHH..', '....hhkhH...', '.hhhhkhhH...', 'hWWhkhhHH...', 'hWhhhhHH....', 'hhhhhHH.....', '.sssss......', '..SSS.......'],
    {'h': '#cfe0f4', 'H': '#8aa6cc', 'k': '#a4bcdc', 's': '#fff6e4', 'S': '#d9c8b0', 'W': '#ffffff'}),
  '5_3':('冰晶碎片', ['.....cc.....', '....cWcC....', '....cWcC....', '....cWcC..c.', '.c..cWcC.cWc', 'cWc.cWcC.cWC', 'cWC.cWcC.cWC', 'cWC.ccCC.cCC', 'ccC.ccCC..C.', '.C...cC.....', '.....C......'],
    {'c': '#a8e4ff', 'C': '#4fa0e0', 'W': '#ffffff'}),
  'e5':('永凍冰晶', ['.....ii.....', '...iiWiiI...', '.iiWWiiiiII.', '.iWWiiiiiII.', '.iWsisisiII.', '.iiisssiiII.', '.iisssssiII.', '.iiisssiiII.', '.iisisisiII.', '.iiiiiiiIII.', '...iiiIII...', '.....II.....'],
    {'i': '#4fd0dc', 'I': '#2486ac', 's': '#ffffff', 'W': '#ffffff'}),
  'r6_0':('惡魔翅膀', ['...h........', '...BB.......', '..BBBBBB....', '..BWpBpBBB..', '.BBWpBppBBB.', '.BWppBpppBB.', '.BpppBppppBB', '.BppppBppPPB', 'BBppppBpp..B', 'BppPppBp...B', 'BpP..PBB....', 'BB....BB....'],
    {'p': '#e84a4a', 'P': '#b02c40', 'B': '#6e1f34', 'h': '#fff0d0', 'W': '#ff8a7a'}),
  '6_1':('魔眼', ['...wwwwww...', '.wwwwwwwwww.', '.wwpppppwww.', 'wwpWWkkppwww', 'wwpWkkkkpwwv', 'wwppkkkkpwwv', 'wwppkkkkpwwv', 'wwwppkkppwvv', '.wwwppppwwv.', '.rwwwwwwvvr.', '..rvvvvvvr..'],
    {'w': '#fff6f0', 'v': '#e0b8c8', 'p': '#c070e8', 'k': '#3f2631', 'r': '#e84a4a', 'W': '#ffffff'}),
  'e6':('禁忌魔導書', ['.pppppppppp.', '.pWpppppppPw', '.pppyyyypPPw', '.ppyyyyyyPPw', '.ppykyyykPPw', 'cccyyyyyyccw', '.pppykykpPPw', '.pppyyyypPPw', '.ppppppppPPw', '.pppppppPPPw', '.wwwwwwwwwww'],
    {'p': '#8a55c0', 'P': '#5c3590', 'y': '#ffe6a0', 'k': '#3f2631', 'c': '#c0cbdc', 'w': '#fff0d8', 'W': '#d0a8f0'}),
  'b1':('深淵結晶', ['.....pp.....', '....pWpP....', '....pWpP..r.', '.r.ppWpPPrR.', '.rRpWppPPrR.', '.rRpWppPPrR.', 'rrRpWppPPRRR', 'rRRppppPPRRR', '.kkkppPPkkk.', '..KkkkkkkK..', '...KKKKKK...'],
    {'p': '#b060f0', 'P': '#6a30b0', 'r': '#ff5f7a', 'R': '#b02c50', 'k': '#6b5a80', 'K': '#4a3c60', 'W': '#f0d8ff'}),
}
TRE = {   # 寶物（js/data.js TRE_IMG）：只換看不出是什麼的兩張
  'scale':('人魚的鱗片', ['...tttttt...', '.tWWtttttbb.', 'tWWtttttttbb', 'tWtppppppttb', 'ttppppppppbb', 'tppoooooopPb', '.ppoooooopP.', '.tpoooooopb.', '..pooooooP..', '..tpoooPPb..', '...tpoPPb...', '....tPb.....'],
    {'t': '#7fe8dc', 'b': '#4aa4dc', 'p': '#ffb0dc', 'P': '#d880d0', 'o': '#ffe4f2', 'W': '#ffffff'}),
  'seal':('魔王的封印', ['..h......h..', '..hh....hh..', '...pppppP...', '...pWpppP...', '...pyppyP...', '....pppP....', '.....pP.....', '...ppppPP...', '.yyyyyyyyyY.', '.pWppppppPP.', '.rrrrrrrrrR.', '.RRRRRRRRRR.'],
    {'p': '#a860d8', 'P': '#6a3a9c', 'y': '#ffd04a', 'Y': '#e8942a', 'h': '#fff0d0', 'r': '#ff5f62', 'R': '#c8323f', 'W': '#ffffff'}),
}
# 小圖版藥水 10×13（選單「照顧」、他喝藥水、頭上買東西的小牌子）：跟上面的小瓶同一個樣子
MINI = ['..kk..', '..kK..', '.gggG.', '.rrrR.', 'rWWrrR', 'rWrrrR', 'rrrrRR', 'rrrrRR', '.RRRR.']
UI = {'照顧':('js/art.js', 'pot_h0'), '體力藥水':('js/life.js', 'pot_s0'), '魔力藥水':('js/life.js', 'pot_m0')}
# 裝備（§K6-5，方絢 12/22 只要這六張換，其他裝備和寶箱不變）：1 2 3＝照地區換的亮中暗色；法杖的木頭也照地區換（loot.js GWOOD），只用亮、中兩色：草原的暗色就是外框色，用了會黏在一起
GPAL = {'o': '#9fe0ff', 'O': '#4fa8ee', 'S': '#e6edf5', 's': '#a9b8cc', 'W': '#ffffff', 'k': '#bd6c4a', 'K': '#763b36', 'h': '#c98a62', 'H': '#95583f', 'y': '#ffd84a', 'Y': '#f0a030', 'w': '#fff6e4', 'v': '#dcc4a4'}
GEAR = {
  'xbow':['..SSSSSSss..', '.SSSsssssss.', 'SS...hH...ss', 'S....hH....s', '.....hH.....', '....1112....', '....2223....', '.....hH.....', '.....hH.....', '....hhHH....'],   # 弩
  'foot':['..wwwwvv....', '..wwwwvv....', '..111122....', '..1W1122....', '..1111122...', '..111111112.', '..1W11111122', '..1111111122', '..3333333333'],   # 鞋子
  'shield':['SSSSSSSSSSss', 'SWSSS12SSSss', 'SWSSS12SSSss', 'SSS111122Sss', 'SSS222233Sss', 'SSSSS12SSsss', '.SSSS23SSss.', '.SSSSSSSsss.', '..SSSSSsss..', '...SSSsss...', '....ssss....'],   # 盾
  'staff':['....oooO....', '...oWooOO...', '...oWooOO...', '.kkoooOOOkk.', '.kkkoOOOkkK.', '..kk1223KK..', '....kkKK....', '.....kK.....', '.....kK.....', '.....kK.....', '.....kK.....', '.....KK.....'],   # 法杖
  'rod':['.....yy.....', '.....yY.....', '..yyyWyyYY..', '...yyyyYY...', '...yyYYYY...', '....1112....', '....2223....', '.....kK.....', '.....kK.....', '.....kK.....', '.....12.....'],   # 短杖
  'lance':['.....SS.....', '....WSSs....', '...WSSSss...', '...SSSsss...', '....1112....', '....2223....', '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....', '.....23.....'],   # 長槍
}
def gear_rows(rows):   # 12 格寬的字格 → 16×16，外框 a 自動描
    g = [['.'] * 16 for _ in range(16)]; y0 = 2 + (12 - len(rows) + 1) // 2
    cells = {(2 + x, y0 + y):c for y, r in enumerate(rows) for x, c in enumerate(r) if c != '.'}
    for x, y in cells:
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                if abs(dx) + abs(dy) <= 3: g[y + dy][x + dx] = 'a'
    for (x, y), c in cells.items(): g[y][x] = c
    return [''.join(r) for r in g]
# 教學卡、選單的圖示（§K0-1-4，方絢 12/23「可以，8 張都做進去」）：python3 tools/item_icons.py tut → 換 js/ui.js 的 TUTIC 那一行和 css 的帶路箭頭
TUTIC = {
  '金幣疊':(['..yyyy......','.yWWyyo.....','.yyyyyo.....','.oooooo.....','.yyyyyoyyyy.','.ooooooWWyyo','.yyyyyyyyyyo','.oooooyooooo','.yyyyyoyyyyo','.oooooyooooo','.yyyyyoyyyyo','..oooo.oooo.'],{'y':'#ffd84a','o':'#e8952e','W':'#ffffff'}),
  '狀態卡':(['...bbbbbb...','ppppbBBbpppP','pppppppppppP','prrpRRRRRRpP','prrpRRRRRRpP','pppppppppppP','pggpGGGGpppP','pggpGGGGpppP','pppppppppppP','pyypYYYYYppP','pyypYYYYYppP','PPPPPPPPPPPP'],{'b':'#c47a50','B':'#8f4f3a','p':'#fff3da','P':'#e0c49a','r':'#d13a4e','R':'#ff5f62','g':'#46a955','G':'#7fdc6a','y':'#e8952e','Y':'#ffd04a'}),
  '聊天心':(['..wwwwwwww..','.wwwwwwwwwm.','wwrrwwrrwwwm','wrrrrrrrrwwm','wrWrrrrrrwwm','wrrrrrrrRwwm','wwrrrrrRwwwm','wwwrrrRwwwwm','.wwwrRwwwwm.','..wwwwwwmm..','..wwm.......','..wm........'],{'w':'#ffffff','m':'#cfdbe8','r':'#ff5f7a','R':'#d13a5e','W':'#ffffff'}),
  '名牌':(['....bbbb....','....bBBb....','pppppppppppp','pWWWWWWWWWWP','pWhhhhWWWWWP','phhhhhhWLLWP','phsssshWWWWP','phsksshWLLWP','pWssssWWWWWP','pvvvvvvWLWWP','pvvvvvvWWWWP','PPPPPPPPPPPP'],{'b':'#ffd84a','B':'#e8952e','p':'#a98af0','P':'#7d58c9','W':'#fff8ea','h':'#8f4f3a','s':'#ffd0a0','k':'#3f2631','v':'#4fb0f5','L':'#b9a08a'}),
  '黑板':(['kkkkkkkkkkkk','kggggggggggK','kgwwwgggwggK','kgwggggwwwgK','kgwwgggggggK','kgwggggwwggK','kgwwwggwwwgK','kgggggggggGK','kGGGGGGGGGGK','kKKKKKwwKKKK','..kk....kk..','.kk......kk.'],{'k':'#d9955e','K':'#a85a3a','g':'#4aa372','G':'#37805a','w':'#ffffff'}),
  '採集籃':(['.....gg.....','.gg.gggG.gg.','gggGrrgGggGG','ggGrWrRpppgG','.ggrrrRpWpP.','kkkkkkkkkkkK','kbbbbbbbbbbK','.kbkkbkkbkK.','.bkbbkbbkbK.','.kbkkbkkbkK.','.bkbbkbbkbK.','..KKKKKKKK..'],{'g':'#7fdc6a','G':'#46a955','r':'#ff5f62','R':'#d13a4e','p':'#b98af0','P':'#7d58c9','W':'#ffffff','k':'#e8b27a','b':'#c98850','K':'#9a5a3a'}),
  '兩個人':(['.hhhh.......', 'hhhhhh......', 'hssssh.oooo.', 'skssksoooooo', 'ssssssosssso', '.ssss.skssks', 'bbbbbbssssss', 'bbbbbB.ssss.', 'bbbbbBrrrrrr', 'bbbbbBrrrrrR', 'bbbbbBrrrrrR', 'bBBBBBrRRRRR'], {'h': '#8f4f3a', 's': '#ffd0a0', 'k': '#3f2631', 'o': '#ffb84a', 'b': '#4fb0f5', 'B': '#2f7fd0', 'r': '#ff5f62', 'R': '#d13a4e'}),
  '案件本':(['bbbbbbbbb...', 'bWppppppb...', 'bpLLLLppb...', 'bppppppgggg.', 'bpLLLpgcccGg', 'bppppgcWccGg', 'bpLLpgcccccg', 'bppppgcccccg', 'bpLLLpgcccg.', 'bppppppgggg.', 'bBBBBBBBB.kk', '..........kk'], {'b': '#c47a50', 'B': '#8f4f3a', 'p': '#fff3da', 'L': '#b9a08a', 'g': '#ffc83a', 'G': '#8fd0f5', 'c': '#bfe6ff', 'W': '#ffffff', 'k': '#8f4f3a'}),
  '篷車':(['..wwwwwwww..', '.wWwwmwwwwm.', 'wWwwwmwwwwmm', 'wwwwwmwwwwmm', 'wwwwwmwwwwmm', 'wwwwwmwwwwmm', 'bbbbbbbbbbbb', 'bBBBBBBBBBBb', '.yyy....yyy.', 'yKKKy..yKKKy', 'yKkKy..yKkKy', '.yyy....yyy.'], {'w': '#fff3da', 'W': '#ffffff', 'm': '#e0c49a', 'b': '#d98850', 'B': '#a85a3a', 'y': '#8f4f3a', 'k': '#8f4f3a', 'K': '#ffc66e'}),
  '帳篷':(['.....yy.....', '.....yY.....', '....yyyY....', '....yyyY....', '...yyyyYY...', '...yyddyY...', '..yyyddyYY..', '..yyddddyY..', '.yyyddddyYY.', '.yyddddddyY.', 'yyyddddddyYY', 'yyyddddddyYY'], {'y': '#ffc66e', 'Y': '#d98f45', 'd': '#7a4636'}),
  '帶路箭頭':(['.....y......', '....yyy.....', '...yyyyy....', '..yyyyyyy...', '.yyyyyyyyy..', 'yyyWyyyyyyo.', '...yyyyo....', '...yyyyo....', '...yyyyo....', '...yyyyo....', '...ooooo....'], {'y': '#ffd84a', 'o': '#e8952e', 'W': '#fff4b8'}),
  '素材堆':(['.......bb...', '......bWbb..', '.....bbbbB..', '.....bbbBB..', '.kkkk.bBBB..', 'kkwwkk.BB...', 'kwccwKgggg..', 'kwccwKgWggG.', 'kkwwkKggggG.', '.KKKKggggggG', '....ggggggGG', '.....GGGGGG.'], {'b': '#6fc4ff', 'B': '#2f7fd0', 'W': '#ffffff', 'k': '#c47a50', 'K': '#8f4f3a', 'w': '#ffd9a0', 'c': '#e8a868', 'g': '#c3cbd8', 'G': '#8b98ad'}),
  '強化劍':(['...ss.......', '..sWsS...g..', '..sWsS..ggg.', '..sWsS.ggggg', '..sWsS...g..', '..sWsS...g..', '..sWsS...g..', '..sWsS......', '.yyyyyy.....', '..ykkY......', '...kk.......', '...yy.......'], {'s': '#dfe8f5', 'S': '#93a4bd', 'W': '#ffffff', 'y': '#ffd84a', 'Y': '#e8952e', 'k': '#8f4f3a', 'g': '#5fd06a'}),
  '盾牌':(['yyyyyyyyyyyy', 'yWbbbssbbbbY', 'ybbbbsSbbbbY', 'ybbbbsSbbbbY', 'ybbbbsSbbbbY', 'ybbbbsSbbbbY', 'ybbyyyyyybBY', '.ybbbkkbbBY.', '.ybbbkkbBBY.', '..ybbbbBBY..', '...yyBBYY...', '.....YY.....'], {'y': '#ffd84a', 'Y': '#e8952e', 'b': '#4fb0f5', 'B': '#2f7fd0', 's': '#ffffff', 'S': '#c8d4e4', 'W': '#bfe6ff', 'k': '#8f4f3a'}),
  '小屋委託':(['pppppppppp..', 'pWWWWWWWWp..', 'pLLLLLWWWp..', 'pWWWWWWWWp..', 'pLLLLWggWp..', 'pWWWWggggp..', 'pLLLggggggp.', 'pWWWWggggpp.', 'pLLgggggggg.', 'pWWWgGGGGg..', 'pWWWWWkkpp..', 'ppppppkkpp..'], {'p': '#e8c890', 'W': '#fff8ea', 'L': '#b9a08a', 'g': '#5fc25a', 'G': '#3a8f4a', 'k': '#8f4f3a'}),
  '夜晚':(['...bbbbbb...', '.bbbbbbbbbb.', '.bbbyyybbWb.', 'bbbyyybbbbbb', 'bbyyybbbbbbb', 'bbyyybbbWbbb', 'bbyyybbbbbbb', 'bbyyyybbbybb', 'bbbyyyyyyybb', '.bbbyyyyybb.', '.bbbbbbbbbb.', '...bbbbbb...'], {'b': '#4a5fb8', 'y': '#ffe27a', 'W': '#ffffff'}),
  '急救箱':(['....kkkk....', '...kk..kk...', 'rrrrrrrrrrrR', 'rWWWWWWWWWWR', 'rWWWWrrWWWWR', 'rWWWWrrWWWWR', 'rWWrrrrrrWWR', 'rWWrrrrrrWWR', 'rWWWWrrWWWWR', 'rWWWWrrWWWWR', 'rmmmmmmmmmmR', 'RRRRRRRRRRRR'], {'k': '#c47a50', 'r': '#ff5f62', 'R': '#d13a4e', 'W': '#ffffff', 'm': '#e3e8f0'}),
  '熱茶':(['....www.....', '...www......', '....www.....', 'mmmmmmmmm...', 'mtttttttm...', 'rrrrrrrrRrr.', 'rWrrrrrrR.rr', 'rWrrrrrrR..r', 'rrrrrrrrR.rr', 'rrrrrrrRRrr.', '.rrrrrRRR...', '..RRRRRR....'], {'w': '#ffffff', 'm': '#bfe6ff', 'r': '#4fb0f5', 'R': '#2f7fd0', 't': '#c47a50', 'W': '#ffffff'}),
  '兩棵樹':(['...g........', '..ggg...g...', '..ggG..ggg..', '.ggggG.ggG..', '..ggG.ggggG.', '.ggggG.ggG..', 'ggggggGgggG.', '..gggGggggG.', '.ggggGggggGG', 'ggggggGgkGG.', '...kK...kK..', '...kK...kK..'], {'g': '#7fdc6a', 'G': '#3fa04e', 'k': '#c47a50', 'K': '#8f4f3a'}),
}
def tut():
    f = 'js/ui.js'; s = open(f, encoding='utf-8').read(); a, b = s.index('/*TUTIC*/') + 9, s.index('/*TUTIC-END*/')
    open(f, 'w', encoding='utf-8').write(s[:a] + json.dumps({k:[16, 16, uri(art(r, p))] for k, (r, p) in TUTIC.items() if k != '帶路箭頭'}, ensure_ascii=False) + s[b:]); 
    f = 'css/style.css'; s = open(f, encoding='utf-8').read(); s, n = re.subn(r'(/\*TUTARW\*/url\(")[^"]+', lambda m: m.group(1) + uri(art(*TUTIC['帶路箭頭'])), s); assert n == 1
    open(f, 'w', encoding='utf-8').write(s); print('換好', len(TUTIC), '張')
def main():
    if sys.argv[1:] == ['tut']: return tut()
    out = {k:art(r, p) for k, (n, r, p) in Q.items()}; mini = {k:art(MINI, Q[c][2], 10, 13) for k, (f, c) in UI.items()}
    if len(sys.argv) > 1:
        L = [*out.values(), *mini.values(), *(art(r, p) for n, r, p in TRE.values())]
        S = Image.new('RGB', (8 * 72, (len(L) + 7) // 8 * 72), (255, 241, 214))
        for i, im in enumerate(L): b = im.resize((im.width * 4, im.height * 4), 0); S.paste(b, (i % 8 * 72 + 4, i // 8 * 72 + 4), b)
        S.save(sys.argv[1]); return
    F = {f:open(f, encoding='utf-8').read() for f in ('js/icons6.js', 'js/loot.js', 'js/art.js', 'js/life.js', 'js/data.js')}
    for k, im in out.items():   # icons6.js 會蓋掉 loot.js 同名的，所以先找 icons6.js
        for f in ('js/icons6.js', 'js/loot.js'):
            F[f], n = re.subn(r'("%s": ?")data:image/png;base64,[^"]+' % k, lambda m: m.group(1) + uri(im), F[f])
            if n: assert n == 1, (k, n); break
        else: raise SystemExit('找不到 ' + k)
    h, tl = F['js/data.js'].split('const TRE_IMG = ', 1); ln, tl = tl.split('\n', 1)
    for k, (n, r, p) in TRE.items(): ln, c = re.subn(r'("%s": ?")data:image/png;base64,[^"]+' % k, lambda m: m.group(1) + uri(art(r, p)), ln); assert c == 1, k
    F['js/data.js'] = h + 'const TRE_IMG = ' + ln + '\n' + tl
    for k, (f, c) in UI.items():
        F[f], n = re.subn(r"""(["']%s["']\s*:\s*\[10, ?13, ?["'])data:image/png;base64,[^"']+""" % k, lambda m: m.group(1) + uri(mini[k]), F[f]); assert n == 1, (k, n)
    a, b = F['js/loot.js'].index('/*GEARIC*/') + 10, F['js/loot.js'].index('/*END*/'); J = json.loads(F['js/loot.js'][a:b])
    for k, r in GEAR.items(): P = {**GPAL, 'k':'#eaa56c', 'K':'#bd6c4a'} if k == 'staff' else GPAL; J[k] = {'r':gear_rows(r), 'p':{'a':'#3f2631', **{c:P[c] for c in sorted(set(''.join(r)) - set('.123'))}}, 'd':J[k]['d']}
    F['js/loot.js'] = F['js/loot.js'][:a] + json.dumps(J, separators=(',', ':')) + F['js/loot.js'][b:]
    for f, t in F.items(): open(f, 'w', encoding='utf-8').write(t)
    print('換好', len(out), '張道具圖、', len(mini), '張小圖、', len(GEAR), '張裝備、', len(TRE), '張寶物')
if __name__ == '__main__': main()
