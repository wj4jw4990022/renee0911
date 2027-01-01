// 怪物側向版（§C1，方絢 12/24 選甲）：重跑 build_art.py 之後要再跑這支，不然怪會變回正面
// 把 all.json 的 36 隻（35 隻＋守門的稻草人大王 z0g）換進 art.js 的 ART.mon（只換 mon 這一段）。用法：node pack.js js/art.js tools/mon_side/all.json js/art.js
const fs=require('fs');const [,,a,j,o]=process.argv;const src=fs.readFileSync(a,'utf8'),ART=new Function(src+';return ART')(),N=JSON.parse(fs.readFileSync(j));
const from='"mon":'+JSON.stringify(ART.mon);if(src.split(from).length!==2)throw Error('找不到 mon 這一段');
const mon={...ART.mon};for(const k in N){const G=N[k],w=G[0].length,pal=(ART.mon[k]?ART.mon[k].pal:[]).slice();let px='';G.forEach(r=>r.forEach(c=>{if(!c){px+=' ';return;}let i=pal.indexOf(c);if(i<0){pal.push(c);i=pal.length-1;}px+=ART.mch[i];}));mon[k]={w,h:G.length,pal,px};}
const out=src.replace(from,()=>'"mon":'+JSON.stringify(mon));fs.writeFileSync(o,out);
const B=new Function(out+';return ART')();let bad=0;for(const k in N){const M=B.mon[k];if(!ART.mon[k])console.log('新加',k,M.w,M.h);else if(M.w!==ART.mon[k].w||M.h!==ART.mon[k].h)console.log('大小不同',k,M.w,M.h,'原',ART.mon[k].w,ART.mon[k].h);N[k].forEach((r,y)=>r.forEach((c,x)=>{const h=M.px[y*M.w+x];if((h===' '?null:M.pal[B.mch.indexOf(h)])!==c)bad++;}));}
delete ART.mon;delete B.mon;console.log('不一樣的格子',bad,'其他圖沒動',JSON.stringify(ART)===JSON.stringify(B));
