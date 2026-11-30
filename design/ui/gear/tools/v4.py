import json, sys
exec(open('/tmp/ic/v2.py').read().split("mine=json.load")[0])
K='#3f2631'
AB={'cri':['#ff8a7a','#e84537','#a8281f'],'reg':['#8ee08a','#3fae4a','#25723a'],'mp':['#8fc8ff','#2f7fe0','#1d4f9c'],'hit':['#e0a8f0','#a85cd0','#6e3a96'],
    'eva':['#a8f4ff','#43c8e0','#1e8aa0'],'aspd':['#ffec96','#fac846','#c8961e'],'cmb':['#ffc07a','#f08a2a','#b05a14'],'df':['#ffffff','#e4edf9','#a8b4c8'],'hpp':['#ffc4dc','#f07aa8','#b04a78']}
LEA=['#d2884a','#a0522d','#763b36']; IRN=['#c0cbdc','#8b9bb4','#52607c']
exec(open('/tmp/ic/v3.py').read().split("for n,g in TPL.items()")[0].split("TPL = {")[0])
TPL=json.loads(json.dumps(eval(open('/tmp/ic/v3.py').read().split("TPL = ")[1].split("\nfor n,g")[0])))
AB={'cri':['#ff8a7a','#e84537','#a8281f'],'reg':['#8ee08a','#3fae4a','#25723a'],'mp':['#8fc8ff','#2f7fe0','#1d4f9c'],'hit':['#e0a8f0','#a85cd0','#6e3a96'],
    'eva':['#a8f4ff','#43c8e0','#1e8aa0'],'aspd':['#ffec96','#fac846','#c8961e'],'cmb':['#ffc07a','#f08a2a','#b05a14'],'df':['#ffffff','#e4edf9','#a8b4c8'],'hpp':['#ffc4dc','#f07aa8','#b04a78']}
TPL['boot']=["................","................",".....kkkkk......",".....kdddck.....",".....kddddk.....",".....kawabk.....",".....kaaabk.....",".....kaaabkkk...",".....kaaaaabbk..","....kaaaaaabbbk.","....kaaaaaaaabk.","....kccccccccck.",".....kkkkkkkkk..","................","................","................"]
def top2(x):
    s=sorted(x, key=lambda e: -e[1]/(2 if e[0] in ('hpp','mp') else 1)); return [e[0] for e in s]
def icon(t, x, two):
    ab=top2(x); m=AB[ab[0]] if ab else None; s2=AB[ab[1]] if (two and len(ab)>1) else m
    if t=='shield':
        g=load('/tmp/ken/t/08_06.png')
        if not m: return g
        g=rec(g,{'#8b9bb4':m[1]},rows=range(5,10))
        return rec(g,{'#c0cbdc':s2[1]},rows=range(8,11)) if two and len(ab)>1 else g
    body=m or (LEA if t!='kunai' else LEA); acc=s2 or body
    p={'k':K,'a':body[0],'b':body[1],'c':body[2],'d':acc[1] if t in ('glove','quiver','boot') else body[2],'w':'#ffffff','g':acc[1] if t=='book' else body[1],'L':IRN[0],'M':acc[1] if (t=='kunai' and two and len(ab)>1) else IRN[1],'D':IRN[2]}
    if t=='book' and not (two and len(ab)>1): p['g']='#fac846'
    if t in ('glove','quiver','boot') and not (two and len(ab)>1): p['d']=body[2]
    return thick(fromT(TPL[t], p))
ITEMS=[('glove',1,'皮手套',[['eva',3]]),('quiver',3,'精製箭袋',[['cri',6],['eva',4]]),('boot',3,'皮靴',[['reg',5],['cri',4]]),('book',4,'秘銀魔法書',[['mp',20],['reg',8],['hit',6]]),('shield',4,'秘銀盾',[['df',9],['cmb',7],['hit',4]])]
OUT=[{'n':n,'c':c,'x':x,'ab':top2(x),'g1':icon(t,x,False),'g2':icon(t,x,True)} for t,c,n,x in ITEMS]
SW=[{'ab':k,'g':thick(fromT(TPL['glove'],{'k':K,'a':AB[k][0],'b':AB[k][1],'c':AB[k][2],'d':AB[k][2],'w':'#ffffff'}))} for k in AB]
json.dump({'items':OUT,'sw':SW,'AB':AB}, open('/tmp/ic/v4.json','w'), ensure_ascii=False); print('ok')
