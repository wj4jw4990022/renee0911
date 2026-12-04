# 六個拜訪對象（勢力）的代表圖示（12/4 16:40 開發者：不要放房子，放代表各勢力的圖示）
# 照 Kenney：16 格塞滿、Q 版、外框 2 格（自動往外長兩圈）、只用 Kenney 顏色
from PIL import Image
_C={'b':'#5ca0e8','B':'#badaf6','d':'#3468c4','g':'#fac846','G':'#c8961e','y':'#fac846','Y':'#ffec96','R':'#de4646',
    'r':'#de4646','W':'#ffec96','s':'#dea070','S':'#ffd6aa','k':'#b07848','w':'#784e2c','p':'#8c6ec8','P':'#604896','L':'#be78ff','o':'#b07848','O':'#dea070','t':'#a02830','v':'#f5f8fc','V':'#bebec8'}
FAC={
'公會':["................","................","...bbbbbbbbbb...","...bBBBvVBBbd...","...bBbbvVbbbd...","...ggggvVgggd...",
        "...bbbbvVbbbd...","...bbbbvVbbbd...","....bbbvVbbd....","....bbbbbbbd....",".....bbbbdd.....","......bddd......",".......dd.......","................","................","................"],
'村民':["................","................","................","......yyyy......",".....yYYyyy.....",".....yyyyyy.....",".....rrrrrr.....",
        "..yyyyyyyyyyyy..","..yYYyyyyyyyGy..","...GGGGGGGGGG...","................","................","................","................","................","................"],
'商會':["................","................","......wwww......",".......ww.......","......ssss......",".....sSSsss.....","....sSssssss....",
        "...sSsssyyssk...","...sssssyGssk...","...ssssssssSk...","...sssssssssk...","....kkkkkkkk....","................","................","................","................"],
'據點的人':["................","................",".......r........","......rr........","......ryr.r.....",".....ryyrrr.....",".....ryyyyr.....",
        "....rryWyyrr....","....ryyWWyyr....",".....ryyyyr.....","...oo.rrrr.oo...","...oOooooooOo...","....oooooooo....","................","................","................"],
'貴族王室':["................","................","................","...y....y....y..","...yy..yyy..yy..","...yyy.yyy.yyy..","...yyyyyyyyyyy..","...yyyyyyyyyyy..",
        "...yRyyyRyyyRy..","...yyyyyyyyyyy..","...GGGGGGGGGGG..","................","................","................","................","................","................"],
'地下勢力':["................","................","................","................","...pppp..pppp...","..pLLLpppLLLpp..","..pL..pppp..pp..",
        "..pp..pPPp..pp..","..ppppp..ppppp..","...ppp....ppp...","................","................","................","................","................","................"],
}
def _hx(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
def fic(name,size,dark=False):
    rows=FAC[name]; im=Image.new('RGBA',(16,16)); px=im.load(); m=set()
    # 先算上下置中：找出有東西的列
    ys=[y for y,r in enumerate(rows) if r.strip('.')]; dy=(16-(ys[-1]-ys[0]+1))//2-ys[0]
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            if ch!='.' and 0<=y+dy<16: px[x,y+dy]=_hx(_C[ch]); m.add((x,y+dy))
    for _ in range(2):
        add=set()
        for (x,y) in m:
            for a in (-1,0,1):
                for b in (-1,0,1):
                    q=(x+a,y+b)
                    if 0<=q[0]<16 and 0<=q[1]<16 and q not in m: add.add(q)
        for q in add: px[q]=_hx('#3f2631')
        m|=add
    if dark: im=Image.merge('RGBA',[c.point(lambda p:int(p*.55)) for c in im.split()[:3]]+[im.split()[3]])
    return im.resize((size,size),Image.NEAREST)
if __name__=='__main__':
    out=Image.new('RGBA',(6*90,90),(255,246,232,255))
    for i,n in enumerate(FAC): out.alpha_composite(fic(n,80),(i*90+5,5))
    out.save('/tmp/fac.png')
