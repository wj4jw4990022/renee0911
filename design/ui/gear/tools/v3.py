import json, sys
sys.path.insert(0,'/tmp/ic')
exec(open('/tmp/ic/v2.py').read().split("mine=json.load")[0])   # 取得 load/rec/thick/fromT 等
K='#3f2631'
AB = {'cri':['#ff8a7a','#e84537','#a8281f'],'eva':['#8ee08a','#3fae4a','#25723a'],'hit':['#8fd0ff','#2f8fe0','#1d5a9c'],'aspd':['#ffec96','#fac846','#c8961e'],
      'cmb':['#ffc07a','#f08a2a','#b05a14'],'df':['#e4edf9','#c0cbdc','#8b9bb4'],'reg':['#ffc4dc','#f07aa8','#b04a78'],'hpp':['#e07a8a','#a8324a','#6e1f30'],'mp':['#e0a8f0','#a85cd0','#6e3a96']}
LEA=['#d2884a','#a0522d','#763b36']; IRN=['#c0cbdc','#8b9bb4','#52607c']
TPL = {
 'glove':["................","................",".....kkkk.......","....kaaabk.kk...","....kaaabkkabk..","....kawaabkabk..","....kaaaaabbk...","....kaaaaaabk...","....kaaaaaabk...",".....kaaaabk....",".....kddddk.....",".....kddddk.....","......kkkk......","................","................","................"],
 'quiver':["................",".....k.k.k......","....kwkwkwk.....","....kwkwkwk.....","....kkkkkkk.....","....kawaabk.....","....kdddddk.....","....kaaaabk.....","....kaaaabk.....","....kaaaabk.....","....kdddddk.....","....kaaaabk.....",".....kbbbk......","......kkk.......","................","................"],
 'book':["................","................","....kkkkkkkk....","...kdaaaaaaak...","...kdaawwaaak...","...kdawggwaak...","...kdawggwaak...","...kdaawwaaak...","...kdaaaaaaak...","...kdaaaaaaak...","...kdkkkkkkkk...","...kdwwwwwwwk...","....kkkkkkkk....","................","................","................"],
 'kunai':["................",".......kk.......","......kLLk......","......kLMk......",".....kLLMMk.....",".....kLLMMk.....","......kLMk......",".......kk.......","......kaak......","......kbak......","......kabk......",".......kk.......","......kMMk......",".....kM..Mk.....","......kMMk......","................"],
}
for n,g in TPL.items():
    for r in g: assert len(r)==16,(n,r)
def mk(t, body, accent=None, extra=None):
    p={'k':K,'a':body[0],'b':body[1],'c':body[2],'d':body[2],'w':'#ffffff','g':(accent or body)[1],'L':IRN[0],'M':IRN[1],'D':IRN[2]}
    if extra: p.update(extra)
    return thick(fromT(TPL[t], p))
def top(x): # 數值最大的附帶（血量、魔力的數字是兩倍，先除 2）
    if not x: return None
    return max(x, key=lambda e: e[1]/(2 if e[0] in ('hpp','mp') else 1))[0]
def shield(ab):
    g=load('/tmp/ken/t/08_06.png')
    if not ab: return g
    c=AB[ab]; return rec(g,{'#8b9bb4':c[1]},rows=range(5,10))
def sword(ab):
    g=load('/tmp/ken/t/08_10.png')
    if not ab: return g
    c=AB[ab]; return rec(g,{'#c0cbdc':c[0],'#8b9bb4':c[1]},rows=range(10,12))
ITEMS=[
 ('glove', 1, '皮手套', [['eva',3]], 'hand'),
 ('kunai', 2, '鐵製飛鏢 +2', [['aspd',6]], 'w'),
 ('quiver',3, '精製箭袋', [['cri',6],['eva',4]], 'sub'),
 ('book',  4, '秘銀魔法書', [['mp',20],['reg',8],['hit',6]], 'sub'),
 ('shield',0, '鐵盾', [], 'sub'),
]
OUT=[]
for t,c,n,x,s in ITEMS:
    ab=top(x)
    if t=='shield': g=shield(ab)
    elif t=='kunai': g=mk('kunai', LEA if not ab else AB[ab])
    elif t=='book': g=mk('book', ['#d2884a','#a0522d','#763b36'] if not ab else AB[ab], extra={'g':'#fac846'})
    else: g=mk(t, LEA if not ab else AB[ab])
    OUT.append({'t':t,'c':c,'n':n,'x':x,'ab':ab,'g':g})
# 同一件、換不同附帶能力的顏色樣本（手套）
SW=[{'ab':k,'g':mk('glove',AB[k])} for k in AB]+[{'ab':None,'g':mk('glove',LEA)}]
json.dump({'items':OUT,'sw':SW,'AB':AB}, open('/tmp/ic/v3.json','w'), ensure_ascii=False)
print('ok')
