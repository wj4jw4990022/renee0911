# 寶物 17 種 16×16 圖示 第二版（開發者 12/6 00:06：外框維持兩格粗、照 Kenney 色盤）
# 內容畫在中間 12×12，外框 #3f2631 由程式往外加兩圈；顏色只用 js/loot.js MAT_IMG 裡的 Kenney 色盤
from PIL import Image
PAL={'G':'#479f4a','g':'#84c669','w':'#ffffff','y':'#fdbe53','Y':'#e38628','O':'#bd6c4a','B':'#bd6c4a','b':'#763b36','e':'#eaa56c',
 'S':'#c0cbdc','s':'#8b9bb4','t':'#5a6988','D':'#262b44','C':'#75e3ff','c':'#009adc','R':'#e84537','r':'#c34b35','K':'#ff706d',
 'P':'#d176d0','p':'#9b4ca3','v':'#3d212d','T':'#43e1b3','q':'#25956a','E':'#e4edf9','F':'#c0cbdc'}
I={
'clover':['..ggg.ggg...', '.gwGGqGGGg..', '.gGGGqGGGg..', '.gGGgqgGGg..', '..qqqqqqq...', '.gGGgqgGGg..', '.gGGGqGGGg..', '.gGGGqGGGg..', '..ggg.ggg...', '.....G......', '....G.......', '............'],
'wolfking':["..........S.",".........SS.","........SSs.",".......SSs..","......SSs...",".....SSs....","..y.SSs.....","...yys......","...By.......","..BbYy......",".Bb.........",".b.........."],
'tear':[".....C......",".....C......","....CCc.....","....CCc.....","...CCCcc....","..CwCCccc...","..CwCCccc...","..CCCcccc...","..CCCcccc...","...CCccc....","....cccc....","............"],
'amulet':[".....OO.....","....O..O....","....yyyy....","...yYYYYy...","..yYGGGGYy..","..yYGggGYy..","..yYGwgGYy..","..yYGGGGYy..","...yYYYYY...","....YYYY....","............","............"],
'crown':[".E....E.....",".EE..EEE..E.",".EFE.EFE.EE.",".EFEEEFEEFE.",".EEEEEEEEE..",".EtEEEEtE...",".EEEtEEE....",".FFFFFFF....","............","............","............","............"],
'dragon':[".rr....rr...","rRRr..rRRr..","RKRRrrRRRRr.","RKRRRRRRRRr.","RRRERERERRr.",".RRERERERr..","..RRRRRRr...","...RRRRr....","....RRr.....",".....r......","............","............"],
'rune':["...ssss.....","..sSSSSs....",".sSSSSSSs...",".sScSScSs...",".sScScSSs...",".sSccSSSs...",".sScScSSs...",".sScSScSs...",".ssSSSSss...","..tsssst....","...tttt.....","............"],
'scale':["...TTTTT....","..TTwTTTq...","..TTTTTTq...","..TTTqTTq...","..TTqTqTq...","...TqTqq....","...TTqqq....","....Tqq.....",".....q......","............","............","............"],
'icecore':[".CC....cc...","CwCC..CCcc..","CCCCCCCCccc.","CCCCCCCCccc.",".CCCCCCcccc.","..CCCCcccc..","...CCcccc...","....Cccc....",".....cc.....","............","............","............"],
'seal':["...pppppp...","..pPPPPPPp..",".pPPRRRRPPp.",".pPRwRRRRPp.",".pPRRrrRRPp.",".pPRRrrRRPp.",".pPPRRRRPPp.","..pPPPPPPp..","...pppppp...","..rr....rr..",".rr......rr.","............"],
'abyss':['.p...p...p..', '.pP.pPp.pP..', '.pPppPPppP..', '.pPPPPPPPP..', '.pPRPPcPRP..', '.pPPPPPPPP..', '.vvvvvvvvvv.', '............', '............', '............', '............', '............'],
'elf':[".....g......","....gGg.....","...gGwGg....","...gGGGg....","....gGg.....","....yGy.....","...yY.Yy....","..yY...Yy...","..Y.....Y...","..yY...Yy...","...yYYYy....","............"],
'mscale':[".....y......","....yYy.....","yyyyyYyyyyy.","y....Y....y.","Y....Y....Y.","YY...Y...YY.","OOO..Y..OOO.",".....Y......","...yYYYy....","..OOOOOOO...","............","............"],
'medal':["..RR..cc....","..RRRccc....","...RRcc.....","....Rc......","....yy......","...yYYy.....","..yYyyYy....","..yYwYYY....","..yYYYYY....","...yYYY.....","....OO......","............"],
'crystal':['...PPPP.....', '..PwPPPp....', '.PwPPPPpp...', '.PPPPPPppp..', '.PPPPPpppp..', '..PPPpppp...', '...ppppp....', '..eBBBBBe...', '.eBBBBBBBe..', '.bbbbbbbbb..', '............', '............'],
'belt':["............","bBBByyyyBBBb","BeeByYRYyeeB","BBBByYRYyBBB","bbbbyyyybbbb","............","............","............","............","............","............","............"],
'rack':["...S....S...","...S....S...","...S....S...","...S....S...","..sSs..sSs..","...S....S...","beeeeeeeeeeb","bBBBBBBBBBBb","bbbYbbbbYbbb",".b........b.",".b........b.",".bb......bb."],
}
NM={'clover':'四葉幸運草','wolfking':'哥布林王的短刀','tear':'妖精之淚','amulet':'古代護符','crown':'骷髏王冠碎片','dragon':'骸骨龍心','rune':'矮人符文石','scale':'人魚的鱗片','icecore':'冰龍之心','seal':'魔王的封印','abyss':'深淵王冠',
 'elf':'精靈伯爵的信物','mscale':'商會的金秤','medal':'王國勳章','crystal':'預言水晶','belt':'老舊的冠軍腰帶','rack':'歷代勇者的劍架'}
OL=(0x3f,0x26,0x31,255)
def hexc(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))+(255,)
def icon(k):
    g=I[k]; c=Image.new('RGBA',(12,12),(0,0,0,0)); px=c.load()
    for y,row in enumerate(g[:12]):
        for x,ch in enumerate(row[:12]):
            if ch in PAL: px[x,y]=hexc(PAL[ch])
    c=c.crop(c.getbbox()); im=Image.new('RGBA',(16,16),(0,0,0,0)); im.alpha_composite(c,((16-c.width)//2,(16-c.height)//2))
    # 外框兩圈：第一圈八方向、第二圈四方向（跟素材圖示一樣圓一點）
    for nb in (((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)),((1,0),(-1,0),(0,1),(0,-1))):
        src=im.copy(); sp=src.load(); p=im.load()
        for y in range(16):
            for x in range(16):
                if sp[x,y][3]==0 and any(0<=x+dx<16 and 0<=y+dy<16 and sp[x+dx,y+dy][3] for dx,dy in nb): p[x,y]=OL
    return im
if __name__=='__main__':
    for k in I: icon(k).save(f'/home/claude/sketch/tre_{k}.png')
    print('ok',len(I))
