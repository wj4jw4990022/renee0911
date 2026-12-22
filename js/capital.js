// §B1-2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · capital.js：王都（方絢 12/22：加寬、王城移到最上層正中間、大武具店／大劇院／拍賣場／大競技場／分部，房子本來就在）
//   排法、房子、路人、攤子、路燈、燈籠串、晚上亮窗都在這裡；城牆和石板路在 map.js capBase
'use strict';
// ---------- 位置（從王都左邊起算；腳貼地，寬高是圖的大小） ----------
// t：0 大街、1 中層、2 上層；k：BFRONT 的圖或 CA 的畫法；x：左邊；nx、ny：名牌
const CAPB_L = [
  { id:'castle', n:'王城', t:2, x:278, img:'castle', sc:1.5, nx:355, ny:-113 },
  { id:'mer', n:'商會', t:1, x:118, img:'redhouse', door:152, nx:152, ny:-92 },
  { id:'auction', n:'拍賣場', t:1, x:196, art:'auction', door:243, nx:243, ny:-91 },
  { id:'noble', n:'貴族', t:1, x:300, img:'bluehouse', door:334, nx:334, ny:-86 },
  { id:'arena', n:'大競技場', t:1, x:456, art:'arena', door:522, nx:522, ny:-93 },
  { id:'coach', n:'驛站', t:0, x:152, img:'coachstop', door:194, nx:194, ny:-76 },
  { id:'weapon', n:'大武具店', t:0, x:302, art:'weapon', door:346, nx:346, ny:-93 },
  { id:'theater', n:'大劇院', t:0, x:446, art:'theater', door:504, nx:504, ny:-101 },
  { id:'branch', n:'空店面', t:0, x:570, art:'branch', door:614, nx:602, ny:-98 } ];
const capBld = id => CAPB_L.find(b => b.id === id), capDoor = id => CAP.x0 + capBld(id).door;
const CAP_ST = [[400, 432], [56, 90]];   // 石階：[下面那層的 x, 上面那層的 x]（map.js CAPST 用）
const capNmOn = () => capOn() || (typeof CBS !== 'undefined' && !!CBS && !!CBS.hit);   // 招牌釘好的那一下，名字跟著換
const capOn = () => !!(S && S.cb && S.cb.on != null && !S.cb.shut);   // 分部租下來、招牌掛上去了

// ---------- 房子和小東西（草圖的畫法；正式圖好了換掉 CA 裡同名的就行，大小不變） ----------
const CA = {};
{ const OL = AK_OL;
const base=(r,x,y,w,h)=>{r(x,y,w,h,'#8b9bb4');for(let j=0;j<h;j+=4){r(x,y+j,w,1,'#c0cbdc');for(let i=(j/4%2)*4;i<w;i+=8)r(x+i,y+j,1,Math.min(4,h-j),'#5a6988');}};
const wall=(r,x,y,w,h,c='#f4e6c8',d='#dcc49a')=>{r(x,y,w,h,c);r(x+w-2,y,2,h,d);for(let i=0;i<w*h/60;i++){const a=(i*37+11)%(w-6),b=(i*23+7)%(h-2);r(x+a,y+b,4,1,d);}};
const roof=(r,x,y,w,h,s,C)=>{for(let j=0;j<h;j++){const k=Math.round((h-j)*s),X=x+k,W=w-2*k;r(X,y+j,W,1,j%5===4?C[2]:C[1]);if(j%5===0)r(X,y+j,W,1,C[0]);for(let i=(Math.floor(j/5)%2)*3;i<W;i+=6)if(j%5!==4)r(X+i,y+j,1,1,C[2]);}r(x,y+h,w,1,OL);};
const win=(r,x,y,w,h,n,round)=>{r(x-1,y-1,w+2,h+2,'#8a5a34');r(x,y,w,h,n?'#ffe27a':'#ffd23f');r(x,y,w,1,'#fff3b0');r(x,y+h-1,w,1,'#e8a02c');r(x+(w>>1),y,1,h,'#8a5a34');if(h>6)r(x,y+(h>>1),w,1,'#8a5a34');r(x-2,y+h+1,w+4,1,'#6b4423');};
const door=(r,x,y,w,h,c='#a8622e')=>{r(x-2,y-1,w+4,h+1,'#6b4423');r(x+1,y-3,w-2,2,'#6b4423');r(x,y,w,h,c);r(x+1,y-1,w-2,1,c);r(x+(w>>1),y-1,1,h+1,OL);for(let i=2;i<w;i+=3)r(x+i,y,1,h,'#8a4a24');r(x+(w>>1)-2,y+(h>>1),1,2,'#ffd23f');r(x+(w>>1)+2,y+(h>>1),1,2,'#ffd23f');};
const awn=(r,x,y,w,a,b)=>{for(let i=0;i<w;i+=4){const c=(i/4)%2?a:b;r(x+i,y,Math.min(4,w-i),5,c);r(x+i,y+5,Math.min(3,w-i),1,c);}r(x,y,w,1,'#fff3d0');r(x,y+6,w,1,OL);};
const flag=(r,x,y,a,b)=>{r(x,y,1,11,'#8a5a34');r(x+1,y,7,5,a);r(x+1,y+3,7,1,b);r(x+6,y+1,2,2,b);};
const sword=(r,x,y,f)=>{for(let i=0;i<12;i++){r(x+(f?-i:i),y+i,2,1,i<9?'#e8eef6':'#8a5a34');}r(x+(f?-10:7),y+9,5,1,'#f2c14e');};
const A = CA;
// 大武具店 84x80：深灰紫瓦、橘棚、大盾牌雙劍招牌、櫥窗盔甲武器
A.weapon=n=>akArt('B_weapon'+n,84,80,r=>{const R=['#8d86a8','#5f5a7c','#443e5c'];
 roof(r,4,14,76,18,.45,R);wall(r,8,33,68,20);r(8,33,2,20,'#a8703f');r(74,33,2,20,'#a8703f');r(8,51,68,2,'#a8703f');r(28,33,2,18,'#a8703f');r(54,33,2,18,'#a8703f');
 win(r,14,38,9,10,n);win(r,61,38,9,10,n);
 // 正面山牆＋招牌
 for(let j=0;j<18;j++){const w=2+j*2;r(42-j-1,5+j,w,1,j<2?R[0]:'#f4e6c8');r(42-j-3,5+j,3,1,R[1]);r(42+j-0,5+j,3,1,R[1]);r(42-j-3,5+j,1,1,OL);r(42+j+2,5+j,1,1,OL);}
 r(33,15,18,20,OL);r(35,17,14,12,'#c83a3a');r(37,29,10,3,'#c83a3a');r(40,32,4,2,'#c83a3a');r(35,17,14,1,'#f49696');r(41,17,2,16,'#f2c14e');r(35,22,14,2,'#f2c14e');sword(r,29,15);sword(r,54,15,1);
 r(6,53,72,21,'#a8703f');for(let i=6;i<78;i+=6)r(i,53,1,21,'#8a5a34');base(r,5,74,74,6);
 // 櫥窗
 [[11],[53]].forEach(([x],k)=>{r(x-1,60,22,14,'#6b4423');r(x,61,20,12,n?'#ffe9a0':'#ffeec0');r(x,71,20,2,'#d8a06a');if(!k){r(x+3,63,5,8,'#96b6d4');r(x+2,64,7,2,'#cce2f4');r(x+4,62,3,1,'#cce2f4');r(x+12,62,1,8,'#e8eef6');r(x+11,69,3,1,'#f2c14e');r(x+16,62,1,8,'#e8eef6');r(x+15,69,3,1,'#f2c14e');}else{r(x+2,64,7,6,'#3468c4');r(x+4,64,2,7,'#f2c14e');r(x+13,63,1,8,'#a8703f');r(x+11,62,5,3,'#cce2f4');}});
 awn(r,9,54,24,'#fff3d0','#e8852c');awn(r,51,54,24,'#fff3d0','#e8852c');door(r,36,60,12,20);r(33,79,18,1,'#c0cbdc');
 r(70,3,5,14,'#8b9bb4');r(69,3,7,2,'#c0cbdc');});
// 大劇院 112x88：酒紅紫圓頂、金飾、三個拱門紅幕、燈泡招牌
A.theater=n=>akArt('B_theater'+n,112,88,r=>{const P=['#b77cc4','#80488e','#5a2f68'];
 for(let j=0;j<22;j++){const w=Math.round(Math.sqrt(1-Math.pow((22-j)/23,2))*24);r(56-w,8+j,w*2,1,j%5===4?P[2]:j%5===0?P[0]:P[1]);for(let q=-2;q<=2;q++)r(56+Math.round(q*w/2.5),8+j,1,1,P[2]);}
 r(54,2,4,6,'#f2c14e');r(55,0,2,2,'#ffec96');
 r(28,30,56,3,'#f2c14e');r(28,32,56,1,'#a87420');
 roof(r,2,30,28,10,.35,P);roof(r,82,30,28,10,.35,P);
 wall(r,6,41,100,40,'#fbeedd','#e0c4a8');r(26,33,60,8,'#fbeedd');r(4,41,104,2,'#f2c14e');r(4,43,104,1,OL);
 // 面具招牌
 r(40,33,32,15,OL);r(42,35,28,11,'#a02830');[[46,0],[59,1]].forEach(([x,s])=>{const c=s?'#8fc4f0':'#ffec96';r(x,36,8,7,c);r(x+1,43,6,1,c);r(x+1,38,2,1,OL);r(x+5,38,2,1,OL);if(s){r(x+2,42,4,1,OL);r(x+1,43,1,1,OL);r(x+6,43,1,1,OL);}else{r(x+2,42,4,1,OL);r(x+1,41,1,1,OL);r(x+6,41,1,1,OL);}});
 for(let i=0;i<16;i++){r(40+i*2,33,1,1,i%2?'#fff6c8':'#f2c14e');r(40+i*2,47,1,1,i%2?'#f2c14e':'#fff6c8');}
 [12,22,84,94].forEach(x=>win(r,x,47,6,9,n));
 // 柱子
 [6,32,53-0,76,102].forEach((x,i)=>{if(i===2)return;r(x,44,4,37,'#e8d4bc');r(x,44,1,37,'#fff6e8');r(x-1,44,6,2,'#f2c14e');r(x-1,79,6,2,'#c0a080');});
 [[37,10],[50,12],[65,10]].forEach(([x,w])=>{r(x-1,54,w+2,28,OL);r(x+1,52,w-2,2,OL);r(x,55,w,27,n?'#ffd86a':'#7a3a20');r(x+1,54,w-2,1,n?'#ffd86a':'#7a3a20');r(x,55,3,25,'#c83a3a');r(x+w-3,55,3,25,'#c83a3a');r(x,55,w,4,'#de4646');r(x+1,55,1,25,'#f07a6a');r(x,59,w,1,'#f2c14e');});
 // 海報
 [[14,'#5ca0e8'],[92,'#78be60']].forEach(([x,c])=>{r(x-1,60,13,17,'#f2c14e');r(x,61,11,15,c);r(x+3,64,5,5,'#ffd6aa');r(x+3,63,5,2,'#784e2c');r(x+2,69,7,5,'#a02830');});
 base(r,4,81,104,4);r(34,85,44,3,'#c0cbdc');r(34,87,44,1,'#8b9bb4');r(47,81,18,7,'#c83a3a');r(47,81,1,7,'#f2c14e');r(64,81,1,7,'#f2c14e');});
// 拍賣場 90x78：銅綠屋頂、白柱、金槌
A.auction=n=>akArt('B_auction'+n,90,78,r=>{const G=['#8fd0b0','#4f9a80','#33695c'];
 r(40,1,10,8,'#fbeedd');win(r,43,3,4,5,n);for(let j=0;j<5;j++)r(45-j-1,-4+j+0,2*j+2,1,G[1]);r(38,8,14,1,'#f2c14e');
 roof(r,2,9,86,16,.6,G);
 for(let j=0;j<15;j++){r(45-j*2-1,12+j,j*4+2,1,'#fbeedd');r(45-j*2-3,12+j,3,1,G[2]);r(45+j*2,12+j,3,1,G[2]);}
 // 槌子
 r(36,18,11,6,'#f2c14e');r(36,18,11,1,'#ffec96');r(38,18,1,6,'#a87420');r(44,18,1,6,'#a87420');for(let i=0;i<8;i++)r(46+i,21+(i>>1),2,2,'#a8703f');
 r(6,27,78,4,'#e8d4bc');r(6,27,78,1,'#fff6e8');r(6,30,78,1,OL);
 wall(r,8,31,74,40,'#f0dcc0','#d4b48c');
 [9,24,61,76].forEach(x=>{r(x,31,5,40,'#fff6e8');r(x+3,31,2,40,'#d8c4a8');r(x-1,31,7,2,'#c0a080');r(x-1,68,7,3,'#c0a080');});
 win(r,16,36,6,11,n);win(r,68,36,6,11,n);win(r,16,53,6,9,n);win(r,68,53,6,9,n);
 [[31,0],[54,1]].forEach(([x])=>{r(x,33,5,20,'#2f7a68');r(x,33,1,20,'#8fd0b0');r(x+1,38,3,4,'#f2c14e');r(x+2,53,1,2,'#2f7a68');});
 r(37,33,16,8,OL);r(38,34,14,6,'#ffec96');r(40,36,10,1,'#a87420');r(40,38,7,1,'#a87420');
 door(r,39,49,12,22,'#8c4a2a');base(r,4,71,82,4);r(32,72,26,3,'#c0cbdc');r(28,75,34,3,'#c0cbdc');r(28,77,34,1,'#8b9bb4');r(40,71,10,7,'#2f7a68');r(40,71,1,7,'#f2c14e');r(49,71,1,7,'#f2c14e');});
// 大競技場 128x80：兩層拱窗、沙石色、紅金旗
A.arena=n=>akArt('B_arena'+n,128,80,r=>{const S=['#fbe8b8','#e4c484','#b8904e','#8a6432'];
 [[6,0],[32,1],[60,0],[88,1],[114,0]].forEach(([x,k])=>flag(r,x,k?2:0,k?'#f2c14e':'#de4646',k?'#c89628':'#a02830'));
 for(let i=6;i<122;i+=8)r(i,10,5,4,S[1]);r(4,14,120,5,S[1]);r(4,14,120,1,S[0]);r(4,18,120,1,S[3]);
 r(6,19,116,26,S[1]);r(2,45,124,4,S[0]);r(2,48,124,1,S[3]);r(4,49,120,25,S[1]);
 for(let j=22;j<74;j+=6)for(let i=(j%12?4:10);i<122;i+=14)if(j<44||j>50)r(i,j,6,1,S[2]);r(116,19,6,26,S[2]);r(119,49,5,25,S[2]);
 for(let i=0;i<9;i++){const x=11+i*12;if(i===4)continue;r(x,25,8,16,S[3]);r(x+1,23,6,2,S[3]);r(x+1,26,6,15,n?'#ffb84a':'#5a3a2a');r(x+2,24,4,2,n?'#ffb84a':'#5a3a2a');if(!n){r(x+1,37,6,4,'#784e2c');}r(x,41,8,1,S[0]);}
 for(let i=0;i<8;i++){const x=9+i*14+(i>3?4:0);if(i===3||i===4)continue;r(x,54,10,20,S[3]);r(x+1,52,8,2,S[3]);r(x+1,55,8,19,n?'#ff9a3a':'#4a2e22');r(x+2,53,6,2,n?'#ff9a3a':'#4a2e22');}
 // 中間大門
 r(46,17,36,57,S[0]);r(46,17,36,2,'#fff6e8');r(46,17,1,57,S[3]);r(81,17,1,57,S[3]);r(50,40,28,34,S[3]);r(53,37,22,3,S[3]);r(57,35,14,2,S[3]);r(52,42,24,32,n?'#ffb84a':'#4a2e22');r(55,39,18,3,n?'#ffb84a':'#4a2e22');
 for(let i=54;i<76;i+=5)r(i,41,2,16,'#8b9bb4');r(52,46,24,2,'#8b9bb4');r(52,53,24,2,'#8b9bb4');for(let i=54;i<76;i+=5)r(i,57,2,2,'#c0cbdc');
 r(55,20,18,14,OL);r(56,21,16,12,'#a02830');r(59,23,10,7,'#f2c14e');r(61,30,6,2,'#f2c14e');r(60,23,2,2,'#ffec96');r(57,24,2,3,'#f2c14e');r(69,24,2,3,'#f2c14e');
 [[48],[78]].forEach(([x])=>{r(x-1,44,3,14,'#de4646');r(x,44,1,14,'#f2c14e');});
 base(r,2,74,124,6);r(50,74,28,6,'#c9a56a');});
// 分部 62x86：窄窄三層、紅瓦（跟村裡事務所同一家）、樓上小房間亮燈、一樓店面
A.branch=n=>akArt('B_branch'+n,62,86,r=>{const v=n===2,W=(x,y,w,h)=>{win(r,x,y,w,h,n===1);if(v){r(x,y,w,h,'#5a6988');r(x,y,w,1,'#8b9bb4');r(x+(w>>1),y,1,h,'#8a5a34');}};const R=['#f07a5a','#c83a32','#8e2430'];
 r(46,2,6,14,'#8b9bb4');r(45,2,8,2,'#c0cbdc');roof(r,2,6,58,18,.5,R);
 r(22,8,18,17,'#8e2430');r(24,10,14,15,'#f4e6c8');for(let j=0;j<5;j++)r(31-j*2-2,4+j,j*4+4,1,R[1]);W(27,13,8,8);
 wall(r,6,25,50,22);r(6,25,2,22,'#a8703f');r(54,25,2,22,'#a8703f');r(6,45,50,2,'#a8703f');r(6,46,50,1,'#784e2c');
 W(12,30,9,10);W(41,30,9,10);W(27,30,8,10);if(!v)[[11],[40]].forEach(([x])=>{r(x,41,11,3,'#a8622e');r(x+1,39,2,2,'#de4646');r(x+5,39,2,2,'#ffd23f');r(x+8,39,2,2,'#de4646');});
 wall(r,6,47,50,33,'#fbeedd');r(6,47,2,33,'#a8703f');r(54,47,2,33,'#a8703f');
 r(8,49,46,10,OL);r(9,50,44,8,'#c98a4a');r(9,50,44,1,'#e8b878');r(9,57,44,1,'#8a5a34');
 r(11,62,18,13,'#6b4423');r(12,63,16,11,v?'#5a6988':n?'#ffe27a':'#ffeec0');r(12,70,16,2,'#a8703f');if(!v){r(14,67,5,3,'#fff6e8');r(21,66,4,4,'#5ca0e8');}r(19,63,1,11,'#6b4423');
 door(r,37,62,11,18);if(v){for(let i=0;i<3;i++){r(11,63+i*4,18,2,'#a8703f');r(11,64+i*4,18,1,'#74472a');}}base(r,5,80,52,6);r(33,80,19,2,'#c0cbdc');r(34,84,17,2,'#c0cbdc');});
// 攤子、小東西
const goods={fruit:null,flower:(r)=>{[3,10,17,24].forEach((x,i)=>{r(x,16,5,4,'#a8703f');r(x,13,2,3,['#f49696','#ffec96','#be78ff','#fff'][i]);r(x+3,12,2,4,['#de4646','#fac846','#8c6ec8','#f49696'][i]);r(x+2,15,1,2,'#3c8c46');});},bread:r=>{[3,9,15,21].forEach((x,i)=>{r(x,15+i%2,6,4,'#d29628');r(x+1,15+i%2,4,1,'#ffec96');});},toy:r=>{r(3,13,4,7,'#5ca0e8');r(9,14,5,6,'#de4646');r(16,12,3,8,'#fac846');r(22,14,5,5,'#78be60');}};
A.stall=(k,a,b)=>k==='fruit'?akStall(0):akArt('st_'+k,32,30,r=>{[2,28].forEach(x=>{r(x,8,2,14,'#8a5a36');});for(let i=0;i<8;i++){r(i*4,2,4,5,i%2?'#f4eee0':a);r(i*4,7,4,1,i%2?'#c0cbdc':b);r(i*4+1,8,2,1,i%2?'#c0cbdc':b);}r(1,0,30,2,a);goods[k](r);r(0,20,32,3,'#c08a56');r(0,20,32,1,'#e2b07a');r(1,23,30,7,'#a8703f');[8,16,24].forEach(x=>r(x,23,1,7,'#74472a'));});
A.bed=()=>akArt('fbed',26,10,r=>{r(0,5,26,5,'#c0cbdc');r(0,5,26,1,'#fff');for(let i=0;i<6;i++){r(1+i*4,1+i%2,3,4,'#3c8c46');r(1+i*4,i%2,3,2,['#de4646','#ffd23f','#f49696'][i%3]);}});
A.tree=()=>akArt('ctree',18,30,r=>{r(8,22,3,8,'#8a5a36');[[5,0,8],[3,3,12],[1,8,16],[0,13,18],[2,19,14]].forEach(([x,y,w],i)=>{r(x,y,w,5,'#3f8a4c');r(x,y,w-4,2,'#78be60');r(x+w-3,y+2,3,3,'#2c6438');});});
A.flowerbed = A.bed; }

// ---------- 晚上亮窗：把圖裡暖黃色的地方挑出來，夜色蓋上去之後再畫一次（map.js BLD_LIT） ----------
const CAP_LIT = new Map();
function capLitOf(key, src, w, h, extra){ let c = CAP_LIT.get(key); if (c) return c; if (!src || (src.complete === false)) return null; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], a = d[i + 1], b = d[i + 2]; if (!(d[i + 3] && ((r > 225 && a > 140 && b < 190 && r - b > 75) || (extra && extra.includes(r * 65536 + a * 256 + b))))) d[i + 3] = 0; }
  g.putImageData(D, 0, 0); if (h > 60) g.clearRect(0, h - 27, w, 27);   /* 門口那一排不亮，才不會蓋在路人身上 */ CAP_LIT.set(key, c); return c; }
function capLit(c, x, y, w, h){ if (!c) return; const t = ctx.getTransform(); BLD_LIT.push([c, t.a * x + t.e, t.d * y + t.f, w * t.a, h * t.d]); }
const CAP_FIRE = [0xffb84a, 0xff9a3a];   // 大競技場拱窗裡的火光

// ---------- 路人：固定那幾個人，各有自己走的一段路和出門的時間 ----------
// [層, 前後（離路面線幾格）, 從哪走到哪, 走一趟幾秒, 幾點出門, 幾點回家, 起步差]
const CAP_WALK = [
  [0, -10, 96, 292, 26, 7, 21, 0], [0, -12, 236, 470, 31, 8, 22, .3], [0, -9, 330, 596, 34, 7, 20, .55], [0, -11, 470, 716, 32, 9, 21, .8], [0, -10, 120, 560, 52, 6.5, 19, .15],
  [0, 3, 250, 420, 24, 8, 21, .4], [0, 4, 380, 640, 33, 9, 22, .7], [0, 2, 520, 700, 25, 7, 20, .1],
  [1, 0, 120, 300, 26, 8, 20, .2], [1, 2, 210, 470, 34, 9, 21, .6], [1, 1, 440, 640, 28, 8, 22, .9], [1, 3, 480, 740, 34, 10, 20, .35],
  [2, 0, 190, 420, 34, 9, 18, .5], [2, 1, 300, 560, 36, 10, 17, .05] ];
// 站著的人：[層, 前後, x, 臉朝左, 幾點來, 幾點走]（攤子前面、店門口、劇院排隊）
const CAP_STAND = [[0, 31, 262, 0, 9, 18], [0, 32, 312, 1, 10, 18], [0, 31, 396, 0, 9, 18], [0, 32, 444, 1, 10, 17], [0, 31, 532, 0, 8, 17], [0, 32, 580, 1, 9, 18],
  [0, -7, 336, 0, 9, 19], [0, -6, 360, 1, 10, 19], [0, -6, 484, 0, 16, 23], [0, -6, 494, 0, 16.5, 23], [0, -7, 514, 1, 17, 23],
  [1, -1, 236, 0, 12, 19], [1, -1, 252, 1, 12.5, 19], [1, 0, 500, 0, 13, 21], [1, 0, 512, 0, 13.5, 21], [1, 0, 540, 1, 14, 21], [1, 3, 604, 0, 9, 18], [1, 3, 638, 1, 10, 18]];
const CAP_CLOTH = ['#b0563a', '#3f7a68', '#7a4a8a', '#4a6a9a', '#a8803a', '#5a7a4a', '#9a4a5a', '#6a6a7a'];
const capMan = i => CAP_MAN[i] || (CAP_MAN[i] = { seed:'cap-man' + i * 7, name:'', sex:i % 2 ? 'm' : 'f', age:20 + (i * 13) % 45, _cloth:CAP_CLOTH[(i * 5) % 8] }), CAP_MAN = [];
let CAP_T = 0, CAP_LT = 0;   // 路人的時間：時鐘停住就不走
const capShow = (a, b) => { const hr = hourOf() % 24; return clamp(Math.min(hr - a, b - hr) / .3, 0, 1); };
function capPeople(now, front){ const L = [], seen = (x, t) => Math.abs(x - cam.x) < 180 / cam.z + 20;
  CAP_WALK.forEach(([t, dy, x0, x1, T, a, b, ph], i) => { if ((t === 0 && dy > 0) !== front) return; const al = capShow(a, b); if (al <= 0) return; const q = (CAP_T / T + ph) % 2, r = q < 1 ? q : 2 - q, k = clamp((r - .06) / .88, 0, 1), x = CAP.x0 + x0 + (x1 - x0) * k; if (!seen(x)) return;
    L.push([CAPG[t] + dy, () => drawSprite(ctx, capMan(i), Math.round(x), CAPG[t] + dy, false, now, { moving:k > 0 && k < 1 && G_MUL > 0, left:q >= 1, noEmo:true }), al]); });
  CAP_STAND.forEach(([t, dy, x, lf, a, b], j) => { if ((t === 0 && dy > 0) !== front) return; const al = capShow(a, b), X = CAP.x0 + x; if (al <= 0 || !seen(X)) return; const i = 20 + j;
    L.push([CAPG[t] + dy, () => drawSprite(ctx, capMan(i), X, CAPG[t] + dy, false, now + i * 137, { moving:false, left:!!lf, noEmo:true, expr:i % 3 ? 'normal' : 'happy' }), al]); });
  if (front) capStalls(L); else if (hourOf() % 24 >= 8 && hourOf() < 19) L.push([CAPG[1] + 1, () => akPut(ctx, CA.stall('toy', '#78be60', '#3c8c46'), CAP.x0 + 620, CAPG[1] + 5), 1]);
  L.sort((p, q) => p[0] - q[0]).forEach(([, f, al]) => { ctx.save(); ctx.globalAlpha = al; f(); ctx.restore(); }); }
// 大街前面三個攤子：早上 8 點擺出來，晚上 7 點收
function capStalls(L){ const al = capShow(8, 19); if (al <= 0) return; [['fruit', 286], ['flower', 420, '#5ca0e8', '#3468c4'], ['bread', 556, '#f2c14e', '#c89628']].forEach(([k, x, a, b]) => L.push([CAPG[0] + 29, () => akPut(ctx, CA.stall(k, a, b), CAP.x0 + x, CAPG[0] + 34), al])); }

// ---------- 畫王都 ----------
const CAP_LAMP = [[141, 0], [390, 0], [564, 0], [668, 0], [106, 1], [292, 1], [444, 1], [596, 1], [728, 1], [262, 2], [450, 2], [610, 2]];
const CAP_STR = [[141, 300, 0, -40], [390, 446, 0, -40], [564, 668, 0, -40], [106, 196, 1, -36], [292, 444, 1, -40], [596, 728, 1, -40]];   // 燈籠串掛在兩根路燈中間
function capArt(b, night){ return b.id === 'branch' ? CA.branch(capOn() ? (night ? 1 : 0) : 2) : CA[b.art](night ? 1 : 0); }
function drawCapital(now, h){ const a = CAP.x0, b = CAP.x1 + 14, G = CAPG, ST = CAPST(), hr = hourOf() % 24, night = hr >= 19 || hr < 6, dark = hr >= 18 || hr < 7.5;
  { const dt = clamp((now - CAP_LT) / 1000, 0, .1); CAP_LT = now; if (!S.paused) CAP_T += dt * clamp(G_MUL, 0, 3); }
  const hw = 180 / cam.z + 10, see = (x, w) => a + x + w > cam.x - hw && a + x < cam.x + hw;
  ctx.fillStyle = VC.sky1; ctx.fillRect(a, -2000, b - a, 2000 + G[2]);
  { const y0 = Math.floor(G[2] - 110), y1 = Math.ceil(G[0] + 8 + 3 * DH + 64), x0 = Math.floor(a), x1 = Math.ceil(b), o = bgCache('cap', [x0, x1, y0, y1].join(), x0, y0, x1 - x0, y1 - y0, 1, () => capBase(a, b, G, ST)); if (!bgBlit(o)) capBase(a, b, G, ST); }   // v22.35：先畫好存起來
  const tr = (x, t) => see(x - 12, 24) && akPut(ctx, CA.tree(), a + x, G[t] - 5), bd = (x, t) => see(x - 15, 30) && akPut(ctx, CA.bed(), a + x, G[t] - 4);
  [126, 160, 244, 466, 500, 560, 660, 720, 770].forEach(x => tr(x, 2)); [222, 480, 530, 640, 690, 745].forEach(x => bd(x, 2));
  [38, 664, 690, 756, 780].forEach(x => tr(x, 1)); [20, 700, 768].forEach(x => bd(x, 1));
  CAPB_L.forEach(B => { let c, w, q, y; if (B.img) { const F = BFRONT[B.img], im = BFIMG[B.img]; if (!F || !im || !im.complete) return; c = im; w = Math.round(F[0] * (B.sc || 1)); q = Math.round(F[1] * (B.sc || 1)); y = G[B.t] - 6 - q; } else { c = capArt(B, night); w = c.width; q = c.height; y = G[B.t] - 4 - q; }
    if (!see(B.x, w)) return; ctx.drawImage(c, a + B.x, y, w, q); if (B.id === 'branch') capBranch(a + B.x, y, now);
    if (dark && (B.id !== 'branch' || capOn())) { const s = B.img ? c : capArt(B, 1); capLit(capLitOf(B.id, s, w, q, B.id === 'arena' ? CAP_FIRE : null), a + B.x, y, w, q); } });
  if (see(15, 114)) { const F = BFRONT.capgate, im = BFIMG.capgate; if (im && im.complete) ctx.drawImage(im, a + 15, G[0] - 2 - F[1]); }   // 入口的石拱門
  { const co = rideCanvas('coach_0', 'ride'); if (see(230, 70)) ctx.drawImage(co, Math.round(CAPCOACH() - co.width / 2), G[0] + 2 - co.height); }   // 一台馬車
  cbTieDraw(); if (typeof gwCapGate === 'function') gwCapGate();   // §K0-3：往荒地的城門（gwin.js）
  CAP_LAMP.forEach(([x, t]) => { if (!see(x - 20, 40)) return; akPut(ctx, akLamp(night), a + x, G[t] - 4);
    if (night) { ctx.fillStyle = 'rgba(255,226,122,.18)'; ctx.beginPath(); ctx.arc(a + x, G[t] - 33, 15, 0, 7); ctx.fill(); const c = akLamp(true); capLit(capLitOf('lamp', c, c.width, c.height), a + x - c.width / 2, G[t] - 4 - c.height, c.width, c.height); } });
  CAP_STR.forEach(([x0, x1, t, dy]) => { if (!see(x0, x1 - x0)) return; const n = Math.round((x1 - x0) / 15), Y = G[t] + dy; let px = a + x0, py = Y; ctx.strokeStyle = AK_OL; ctx.lineWidth = 1; const c = akLantern();
    for (let i = 1; i <= n; i++) { const q = i / n, x = a + x0 + (x1 - x0) * q, y = Y + Math.sin(q * Math.PI) * 9; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); px = x; py = y; if (i === n) break; const lx = Math.round(x - c.width / 2), ly = Math.round(y) - 1;
      if (night) { ctx.fillStyle = i % 2 ? 'rgba(255,150,80,.2)' : 'rgba(255,214,110,.2)'; ctx.beginPath(); ctx.arc(x, y + 6, 9, 0, 7); ctx.fill(); } ctx.drawImage(c, lx, ly); if (night) capLit(capLitOf('lantern', c, c.width, c.height), lx, ly, c.width, c.height); } });
  capPeople(now, false);
  const gd = rideCanvas('guard', 'wild'); [[100, 130, 0, .4], [130, 290, 1, 1.3], [560, 700, 1, .7], [240, 300, 2, 0], [410, 470, 2, 2]].forEach(([x0, x1, t, ph]) => {   // 衛兵巡邏
    const q = (Math.sin(now / 4000 + ph) + 1) / 2, x = a + x0 + (x1 - x0) * q, left = Math.cos(now / 4000 + ph) < 0; if (!see(x - a - 15, 30)) return; ctx.save(); ctx.translate(Math.round(x), G[t] - gd.height); if (left) ctx.scale(-1, 1); ctx.drawImage(gd, -gd.width / 2, 0); ctx.restore(); });
  if (typeof drawExit === 'function') drawExit(signX('c'), G[0] - 1, ['荒地', '海岸']);   /* v19.86：王都大街最右端一根路標、兩塊牌子 */
  nameTag(ctx, '王都', a + 72, G[0] - 76, 'hero'); CAPB_L.forEach(B => { if (see(B.nx - 40, 80)) nameTag(ctx, B.id === 'branch' && capNmOn() ? `${h ? h.name : ''}・王都分部` : B.n, a + B.nx, G[B.t] + B.ny, B.id === 'branch' && capNmOn() ? 'hero' : 'npc'); });
  if (CAPB && performance.now() - CAPB.t < 1600 && h && !heroHidden(h)) ENC_BUB = [CAPB.text, h.x, h.y, 24]; }
// 走在大街前面的人和攤子：畫在他前面
{ const f0 = drawVilFront; drawVilFront = function(now){ if (cam.x > CAP.x0 - 60 && cam.x < CAP.x1 + 60) try { capPeople(now, true); } catch (e) { if (!scnErr++) console.error(e); } return f0.apply(this, arguments); }; }
// 分部的門面：沒租時釘著木板、貼一張招租；租了掛上招牌（盾牌和星星）
function capBranch(x, y, now){ const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  if (!capOn()) { R(40, 60, 21, 12, AK_OL); R(42, 62, 17, 8, '#fff6e8'); R(44, 64, 13, 1, '#c83a3a'); R(44, 67, 9, 1, '#8b9bb4'); return; }
  capSign(x + 11, y + 52); }
function capSign(x, y){ const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); }; R(17, 0, 10, 8, AK_OL); R(19, 1, 6, 5, '#de4646'); R(20, 6, 4, 1, '#de4646'); R(21, 2, 2, 3, '#ffec96'); R(20, 3, 4, 1, '#ffec96'); [4, 34].forEach(a => { R(a, 3, 7, 2, '#8a5a34'); }); }

// ---------- 走一趟王都花的時間：加寬以後照原本 480 格那麼久（路人和你都不會多走好幾個小時） ----------
const CAP_K = 480 / (CAP.x1 - CAP.x0), capCut = (a, b) => Math.max(0, Math.min(Math.max(a, b), CAP.x1) - Math.max(Math.min(a, b), CAP.x0)) * (1 - CAP_K);
// 你去商會、貴族：從馬車（或城門）走到石階、爬上中層、走到門口
function capPath(k, x0, spd){ const st = CAP_ST[0], dx = capDoor(k), L = [[x0, CAP.x0 + st[0], 0, 0], [CAP.x0 + st[0], CAP.x0 + st[1], 0, 1], [CAP.x0 + st[1], dx, 1, 1]];
  return L.map(([a, b, t0, t1]) => ({ w:'wild', x0:a, x1:b, y0:capY(t0), y1:capY(t1), hr:Math.hypot(b - a, capY(t0) - capY(t1)) * CAP_K / spd })); }
const capY = t => CAPG[t] - 7;
// 點王都的房子：說這是哪裡
function capTap(x, y){ const G = CAPG; for (const B of CAPB_L) { const F = B.img ? BFRONT[B.img] : null, w = F ? F[0] * (B.sc || 1) : CA[B.art](0).width, q = F ? F[1] * (B.sc || 1) : CA[B.art](0).height; if (x < CAP.x0 + B.x || x > CAP.x0 + B.x + w || y > G[B.t] + 4 || y < G[B.t] - 6 - q) continue; toast(CAP_TXT[B.id](B)); return true; } return false; }
const CAP_TXT = { castle:() => '王城：國王住在這裡', mer:() => '商會：在選單的「業務」去談生意', noble:() => '貴族的家：在選單的「業務」去拜訪', auction:() => '拍賣場：11 月會辦拍賣會', arena:() => '大競技場：10 月的武鬥大會在這裡比', coach:() => '驛站：搭馬車回村子 15 分鐘',
  weapon:() => '大武具店：賣很好的裝備', theater:() => '大劇院：晚上有戲可以看', branch:() => capOn() ? `${H().name}的王都分部` : '空店面：貼著一張招租' };
