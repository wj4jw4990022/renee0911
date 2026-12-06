const {T}=require('./tune.js');const res=[];
for(const need of [60,75,90,105])for(const a of [1,1.5,2,2.5])for(const g of [1.05,1.1,1.15,1.2,1.25])for(const e of [.2,.35,.5,.7]){const ZM=[0,1,2,3,4,5,6].map(z=>+(a*Math.pow(g,z)).toFixed(3));const r=T(ZM,e,999,need);const [s,gd,f]=r.map(x=>x[1]);
 const sc=(f.y==null?30:Math.abs(f.y-19))+(gd.y==null?30:Math.abs(gd.y-25))+(s.y!=null?15:0);res.push([+sc.toFixed(1),need,a,g,e,s,gd,f]);}
res.sort((x,y)=>x[0]-y[0]);res.slice(0,8).forEach(r=>console.log(JSON.stringify(r)));
