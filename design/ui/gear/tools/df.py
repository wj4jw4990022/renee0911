import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
C={'白（現在）':['#ffffff','#e4edf9','#a8b4c8'],'鋼鐵黑':['#7a8296','#4a5068','#2a2e40'],'藏青':['#7a8fd0','#3a4fa0','#232f66'],'岩石棕灰':['#c8b49a','#8f7a62','#5e4e3c'],'古銅':['#e0a868','#a86a2e','#6e4218']}
gl=lambda c: thick(fromT(TPL['glove'],{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff'}))
out={'cand':[{'n':n,'g':gl(c)} for n,c in C.items()],
 'ref':[{'n':'沒附帶（皮）','g':gl(LEA)}]+[{'n':{'cri':'爆擊','reg':'回復','mp':'魔力','hit':'命中','eva':'閃避','aspd':'攻速','cmb':'連擊','hpp':'血量'}[k],'g':gl(AB[k])} for k in ['cri','reg','mp','hit','eva','aspd','cmb','hpp']],
 'sh':[{'n':'沒附帶（鐵）','g':load('/tmp/ken/t/08_06.png')}]+[{'n':n,'g':rec(load('/tmp/ken/t/08_06.png'),{'#8b9bb4':c[1]},rows=range(5,10))} for n,c in C.items()]}
json.dump(out,open('/tmp/ic/df.json','w'),ensure_ascii=False)
