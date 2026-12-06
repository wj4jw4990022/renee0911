const {T,c,vm}=require('./tune.js');
for(const [need,a,g,e] of [[125,2,1.05,.2],[125,1.8,1.08,.25],[120,2,1.08,.2],[130,1.8,1.05,.2],[125,2.2,1.05,.22]]){const ZM=[0,1,2,3,4,5,6].map(z=>+(a*Math.pow(g,z)).toFixed(3));
 const r=T(ZM,e,999,need).map(x=>x[0]+':'+(x[1].y??'推不完')+'年/Lv'+x[1].lv+'/'+x[1].far).join('  ');
 vm.runInContext('PWC={}',c);const g2=['good','friend'].map(md=>md+':'+(vm.runInContext(`run('${md}',${JSON.stringify(ZM)},${e},15,true)`,c).y??'推不完')).join(' ');
 console.log(need,a,g,e,'|',r,'| 第二代',g2);}
