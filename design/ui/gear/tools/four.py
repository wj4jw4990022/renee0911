import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
TPL['kunai']=json.loads(json.dumps(TPL['kunai']))
gl=lambda t,c,extra={}: thick(fromT(TPL[t],{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff','g':'#fac846','L':IRN[0],'M':IRN[1],'D':IRN[2],**extra}))
out=[{'n':'飛鏢（苦無）','g':gl('kunai',LEA)},{'n':'手套','g':gl('glove',LEA)},{'n':'箭袋','g':gl('quiver',LEA)},{'n':'魔法書','g':gl('book',LEA)}]
json.dump(out,open('/tmp/ic/four.json','w'),ensure_ascii=False)
