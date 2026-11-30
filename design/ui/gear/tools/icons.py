# Kenney Tiny Dungeon 風格的裝備圖示（16×16、外框 #3f2631、每種顏色 2～3 層）
import json
K='#3f2631'
T = {
 'cap':["................","................",".......kk.......","......kawk......",".....kkkkkk.....","....kaawaaabk...","...kaawaaaabbk..","...kawaaaaabbk..","...kaaaaaabbbk..","..kddddddddddck.","..kddddddddddck.","...kkkkkkkkkkk..","................","................","................","................"],
 'coif':["................",".....kkkkkk.....","...kkxxxxxxkk...","..kxxxxxxxxxxk..","..kxxxxxxxxxxk..",".kxxxkkkkkkxxxk.",".kxxkddddddkxxk.",".kxxkddddddkxxk.",".kxxkddddddkxxk.",".kxxxkddddkxxxk.",".kxxxxkkkkxxxxk.","..kxxxxxxxxxxk..","...kkkkkkkkkk...","................","................","................"],
 'helm':["................","......kkkk......","....kkawgakk....","...kaawgaaabk...","..kaaawgaaabbk..","..kaaawgaaabbk..","..kkkkkkkkkkkk..","..kaaaagaaabbk..","..kaakagakabbk..","..kbbbbgbbbbck..","..kccccgccccck..","...kkkkkkkkkk...","................","................","................","................"],
 'glove':["................","................","......k.k.k.....",".....kakakak....",".....kakakak.k..",".....kakakakkak.",".....kaaaaaakak.",".....kawaaaaaak.",".....kaaaaaaabk.","......kaaaaabk..","......kccccccк..".replace('к','k'),"......kddddddk..",".......kkkkkk...","................","................","................"],
 'shoe':["................","................","................","................","................","......kkkk......",".....kaaabk.....",".....kawabkkk...",".....kddddabbk..","....kaaaaaaabbk.","....kaaaaaaaabk.","....kccccccccck.",".....kkkkkkkkk..","................","................","................"],
 'boot':["................","................",".....kkkkk......",".....kdddck.....",".....kaaabk.....",".....kawabk.....",".....kaaabk.....",".....kaaabkkk...",".....kaaaaabbk..","....kaaaaaaabbk.","....kaaaaaaaabk.","....kccccccccck.",".....kkkkkkkkk..","................","................","................"],
 'neck':["................","..kk........kk..",".kak........kak.",".kak........kak.","..kak......kak..","...kak....kak...","....kakkkkak....","......kkkk......",".....kbrrbk.....",".....krwrrk.....",".....kbrrbk.....","......kkkk......","................","................","................","................"],
 'ring':["................","................","......kkkk......",".....kuwuuk.....",".....kuuuuk.....","...kaakkkkbbk...","..kawk....kbbk..","..kak......kbk..","..kak......kbk..","..kak......kck..","...kaak..kcck...","....kkkkkkkk....","................","................","................","................"],
 'shield':["................","..kkkkkkkkkkkk..","..kwaaaaaaaabk..","..kaaaaeeaaabk..","..kaaaaeeaaabk..","..keeeeeeeeebk..","..kaaaaeeaaabk..","..kaaaaeeaaabk..","...kaaaeeaabk...","...kaaaeeaabk...","....kaaeeabk....",".....kaaabk.....","......kbbk......",".......kk.......","................","................"],
 'wshield':["................","....kkkkkkkk....","...kmpqpqpqpmk..","..kmpqpqpqpqpmk.","..kpqpqkkpqpqpk.","..kpqpqkmmkqpqk.","..kpqpqkmmkqpqk.","..kpqpqpkkqpqpk.","..kmpqpqpqpqpmk.","...kmpqpqpqpmk..","....kkkkkkkkk...","................","................","................","................","................"],
 'quiver':["................","....k.k.k.......","...kwkrkwk......","...kwkrkwk......","...kkkkkkkk.....","...kgggggbk.....","...kaaaaabk.....","...kawaaabk.....","...kaaaaabk.....","...kaaaaabk.....","...kgggggbk.....","...kaaaaabk.....","...kccccccк.....".replace('к','k'),"....kkkkkk......","................","................"],
 'book':["................","................","...kkkkkkkkkk...","...kaaaaaaaabkk.","...kaaaaaaaabwk.","...kaaaggaaabwk.","...kaagwwgaabwk.","...kaagwwgaabwk.","...kaaaggaaabwk.","...kaaaaaaaabwk.","...kaaaaaaaabwk.","...kbbbbbbbbbwk.","...kkkkkkkkkkkk.","................","................","................"],
}
for n,g in T.items():
    for r in g: assert len(r)==16,(n,r,len(r))
CL = ['#f4e4c1','#e0c38f','#b8925a']; LE=['#d2884a','#a0522d','#763b36']; IR=['#c0cbdc','#8b9bb4','#5a6988']; ST=['#e4edf9','#c0cbdc','#8b9bb4']
MI=['#9ff0ff','#4cc8f0','#0099db']; GO=['#ffec96','#fac846','#d29628']; CU=['#f7a35c','#c8692e','#8a4320']; WD=['#eaa56c','#bd6c4a','#763b36']; SV=['#ffffff','#c0cbdc','#8b9bb4']
def pal(m, g=GO, extra=None):
    p={'k':K,'a':m[0],'b':m[1],'c':m[2],'w':'#ffffff','g':g[1],'d':'#262b44','r':'#e84537','u':'#0099db','x':None,'e':'#e84537','m':IR[1],'p':WD[0],'q':WD[1]}
    if extra: p.update(extra); return p
    return p
ICONS = {
 'head': [('cap',pal(CL,extra={'d':CL[2]})),('cap',pal(LE,extra={'d':LE[2]})),('coif',pal(IR,extra={'x':'chk'})),('helm',pal(ST))],
 'hand': [('glove',pal(CL,extra={'d':CL[2]})),('glove',pal(LE,extra={'d':LE[2]})),('glove',pal(IR,extra={'d':IR[2]})),('glove',pal(ST,extra={'c':GO[1],'d':GO[2]}))],
 'foot': [('shoe',pal(CL,extra={'d':CL[2]})),('boot',pal(LE,extra={'d':LE[2]})),('boot',pal(IR,extra={'d':IR[2]})),('boot',pal(ST,extra={'d':GO[1]}))],
 'acc':  [('neck',pal(WD,extra={'r':'#25956a','w':'#43e1b3'})),('ring',pal(CU,extra={'u':'#e84537'})),('neck',pal(SV,extra={'r':'#0099db','w':'#75e3ff'})),('ring',pal(GO,extra={'u':'#9b4ca3','w':'#d176d0'}))],
 'shield':[('wshield',pal(WD)),('shield',pal(IR,extra={'e':'#e84537'})),('shield',pal(ST,extra={'e':GO[1]})),('shield',pal(MI,extra={'e':GO[0]}))],
 'quiver':[('quiver',pal(CL,extra={'g':CL[2]})),('quiver',pal(LE,extra={'g':LE[2]})),('quiver',pal(WD,extra={'g':GO[1]})),('quiver',pal(MI,extra={'g':GO[1]}))],
 'book': [('book',pal(LE,extra={'g':CL[0]})),('book',pal(['#75b8e8','#3a7cc4','#25507f'])),('book',pal(['#d176d0','#9b4ca3','#5e2a63'])),('book',pal(MI,extra={'g':GO[1]}))],
}
def grid(tpl, p):
    out=[]
    for y,row in enumerate(T[tpl]):
        r=[]
        for x,ch in enumerate(row):
            if ch=='.': r.append(None); continue
            c=p.get(ch)
            if c=='chk' or (ch=='x'): c = p['a'] if (x+y)%2==0 else p['c'] if (x+y)%4==1 else p['b']
            r.append(c)
        out.append(r)
    return out
G = {k:[grid(t,p) for t,p in v] for k,v in ICONS.items()}
json.dump(G, open('/tmp/ic/icons.json','w'))
from PIL import Image, ImageDraw
S=5; names={'head':['布帽','皮帽','鎖子頭盔','板金頭盔'],'hand':['布手套','皮手套','鎖子手套','板金手套'],'foot':['布鞋','皮靴','鎖子靴','板金靴'],'acc':['木項鍊','銅戒指','銀項鍊','金戒指'],'shield':['木盾','鐵盾','鋼盾','秘銀盾'],'quiver':['布箭袋','皮箭袋','精製箭袋','秘銀箭袋'],'book':['入門','中級','高級','秘銀']}
o=Image.new('RGB',(4*100+20, len(G)*100+10),'#f0e2c4')
for i,(k,gs) in enumerate(G.items()):
    for j,g in enumerate(gs):
        for y,r in enumerate(g):
            for x,c in enumerate(r):
                if c: ImageDraw.Draw(o).rectangle([20+j*100+x*S, 10+i*100+y*S, 20+j*100+x*S+S-1, 10+i*100+y*S+S-1], fill=c)
o.save('/tmp/ic/raw.png')
