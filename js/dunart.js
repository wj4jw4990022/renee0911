// §F3-洞　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dunart.js：草原坑洞（副本）新畫的圖。外框一律兩格粗（#3f2631），跟遊戲一樣（方絢 12/22 看過會動草圖說「非常好」，圖照搬）
//   頭目草帽地鼠王（四種姿勢 × 三種難度的毛色）、小地鼠、包著布的套裝、碎片、草帽、洞穴剖面；勇者、你、怪、草地、房子都是遊戲裡原本的圖
'use strict';
const DGA = (() => {
const OL = '#3f2631';
const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const MIXC = new Map(), mix = (a, b, t) => { const key = a + b + t; let v = MIXC.get(key); if (v) return v; if (MIXC.size > 6000) MIXC.clear(); MIXC.set(key, v = mix0(a, b, t)); return v; };   // 同樣的兩色同樣的比例只算一次（洞壁一張有十幾萬格）
const mix0 = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// §K-順-5：整張洞壁一格一格畫要停半秒以上，先寫進一塊記憶體、最後一次放上去，畫出來一樣。用法：px(x, y, 色)…，畫完 px.done()
function plot(g, w, h){ const D = g.createImageData(w, h), B = new Uint32Array(D.data.buffer), M = new Map(), rgb = k => { let v = M.get(k); if (v === undefined) { const n = parseInt(k.slice(1), 16); M.set(k, v = (0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0); } return v; };
  const px = (x, y, k) => { B[y * w + x] = rgb(k); }; px.done = () => g.putImageData(D, 0, 0); return px; }
// 一張格子圖；out() 在外面描兩格外框（斜角少一格，跟遊戲裡的小人同一套規則）
function grid(w, h) {
  const G = Array.from({ length: h }, () => Array(w).fill(null));
  const o = {
    G, w, h,
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) G[y][x] = c; },
    rect(x, y, W, H, c) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o.set(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c, only) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!only || (G[y] && G[y][x]))) o.set(x, y, c); },
    out() { const S = G.map(r => r.slice());
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!S[y][x]) { let n = 0; for (let dy = -2; dy <= 2 && !n; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && S[y + dy] && S[y + dy][x + dx]) { n = 1; break; } if (n) G[y][x] = OL; } return o; },
    cv() { const c = mkCv(w, h), g = c.getContext('2d'); G.forEach((r, y) => r.forEach((k, x) => { if (k) { g.fillStyle = k; g.fillRect(x, y, 1, 1); } })); return c; }
  };
  return o;
}
function rows(R, pal) { const g = grid(R[0].length + 4, R.length + 4); R.forEach((r, y) => [...r].forEach((c, x) => { if (pal[c]) g.set(x + 2, y + 2, pal[c]); })); return g.out().cv(); }

// ---- 頭目：草帽地鼠王（提議）。pose：idle、wind（舉爪）、slam（爪子插進地裡）、tired（吐舌頭）----
function moleKing(pose, tone, f) {
  const g = grid(52, 48), T = { n: ['#96706a', '#6f4e55', '#b99186'], h: ['#8a6684', '#5f4468', '#ae88a4'], m: ['#6a5a8c', '#453a66', '#8f7cb4'] }[tone] || ['#96706a', '#6f4e55', '#b99186'];
  let [B, D, L] = T; const angry = pose === 'wind', tired = pose === 'tired', slam = pose === 'slam';
  if (angry) { B = mix(B, '#e84537', .42); D = mix(D, '#8a1f1a', .4); L = mix(L, '#ff8a6a', .45); }
  const cx = 26, dn = tired ? 4 : slam ? 5 : angry ? -1 : f ? 1 : 0, paw = '#f2a58c', pawD = '#cf7a68', cl = '#fff6e0', clD = '#d9c3a0';
  // 腳
  [-1, 1].forEach(s => { g.ell(cx + s * 7, 43, 5, 2.4, paw); g.rect(cx + s * 7 - 3, 44, 2, 1, pawD); g.rect(cx + s * 7 + 1, 44, 2, 1, pawD); });
  // 身體
  const by = 30 + dn * .7, rx = tired ? 16 : 14.6, ry = tired ? 12 : 13.5;
  g.ell(cx, by, rx, ry, D); g.ell(cx - 1, by - 1, rx - 1.6, ry - 1.6, B); g.ell(cx - 5, by - 6, 6, 4, L, 1);
  g.ell(cx, by + 5, 9, 7, '#e9c39c'); g.ell(cx - 1, by + 4, 7.4, 5.6, '#f6d8b2');
  [[-3, 8], [2, 9], [0, 6]].forEach(([a, b]) => g.rect(cx + a, by + b, 2, 1, '#d9a982'));
  // 臉
  const fy = by - 5;
  if (tired) { [-1, 1].forEach(s => { g.rect(cx + s * 7 - 2, fy, 4, 1, '#262b44'); g.rect(cx + s * 7 - (s > 0 ? 2 : -1), fy + 1, 1, 1, '#262b44'); }); g.rect(cx + 8, fy + 3, 3, 2, '#f28a7a'); g.rect(cx - 11, fy + 3, 3, 2, '#f28a7a'); }
  else { [-1, 1].forEach(s => { g.rect(cx + s * 7 - 1, fy - 1, 3, 4, '#262b44'); g.set(cx + s * 7, fy - 1, '#ffffff'); if (angry) { g.rect(cx + s * 7 - 1, fy - 1, 3, 4, '#fff0a0'); g.rect(cx + s * 7, fy, 1, 2, '#e02a1a'); for (let i = 0; i < 6; i++) { g.set(cx + s * (4 + i), fy - 2 - i * .5, OL); g.set(cx + s * (4 + i), fy - 3 - i * .5, OL); } } }); }
  g.ell(cx, fy + 3, 5.4, 3.6, '#f6d8b2'); g.ell(cx, fy + 1.4, 3.2, 2.2, '#f0718a'); g.rect(cx - 2, fy, 2, 1, '#ffc0cc');
  [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { g.set(cx + s * (6 + i), fy + 3 + (i > 1 ? 1 : 0), D); g.set(cx + s * (6 + i), fy + 5 + (i > 1 ? 1 : 0), D); } });
  if (angry) { g.rect(cx - 5, fy + 6, 11, 6, OL); g.rect(cx - 4, fy + 7, 9, 4, '#8a1f2a'); g.rect(cx - 2, fy + 9, 5, 2, '#f0718a'); g.rect(cx - 2, fy + 6, 2, 3, '#ffffff'); g.rect(cx + 1, fy + 6, 2, 3, '#ffffff'); }
  else if (tired) { g.rect(cx - 3, fy + 6, 7, 3, OL); g.rect(cx - 1, fy + 7, 4, f ? 6 : 5, '#f0718a'); g.rect(cx, fy + 8, 1, 3, '#cf4a68'); }
  else { g.rect(cx - 3, fy + 6, 7, 1, OL); g.rect(cx - 2, fy + 7, 2, 3, '#ffffff'); g.rect(cx + 1, fy + 7, 2, 3, '#ffffff'); }
  // 草帽（從農夫那裡偷的）：帽簷、帽頂、紅帶子、破一角
  const hy = by - 13.4, S1 = '#ffe08a', S2 = '#f2c14e', S3 = '#c98f2c';
  g.ell(cx, hy + 3, 15, 2.8, S3); g.ell(cx, hy + 2, 14.6, 2.2, S2); g.ell(cx, hy - 2, 8, 5.4, S2); g.ell(cx - 2, hy - 4, 4, 2, S1);
  g.rect(cx - 8, hy, 17, 2, '#d5463a'); g.rect(cx - 8, hy + 1, 17, 1, '#a02a24');
  for (let i = -13; i < 14; i += 4) g.set(cx + i, hy + 3, S1); for (let i = -5; i < 6; i += 3) g.set(cx + i, hy - 1 - (i & 1), S3);
  g.set(cx + 14, hy + 2, null); g.set(cx + 13, hy + 1, null); g.set(cx + 12, hy + 4, null);
  // 手和爪子
  const arm = (x, y, up) => { g.ell(x, y, 5, 4.6, pawD); g.ell(x - .5, y - .5, 4.2, 3.8, paw); for (let i = -1; i <= 1; i++) { const X = x + i * 3; if (up > 0) { g.rect(X - 1, y - 9, 2, 6, cl); g.set(X, y - 9, clD); g.rect(X, y - 7, 1, 4, clD); } else if (up < 0) { g.rect(X - 1, y + 3, 2, 4, cl); g.rect(X, y + 3, 1, 4, clD); } else { g.rect(X - 1, y + 3, 2, 4, cl); g.rect(X, y + 4, 1, 3, clD); } } };
  if (angry) { arm(cx - 18, 15 + (f ? 1 : 0), 1); arm(cx + 18, 15 + (f ? 1 : 0), 1); [-1, 1].forEach(s => g.ell(cx + s * 15, 22, 3, 5, D)); }
  else if (slam) { arm(cx - 17, 39, -1); arm(cx - 7, 41, -1); }
  else if (tired) { arm(cx - 17, 38, 0); arm(cx + 17, 38, 0); }
  else { arm(cx - 15, 32 + (f ? 1 : 0), 0); arm(cx + 15, 32 + (f ? 1 : 0), 0); }
  return g.out().cv();
}
// ---- §F3-洞-2 金錢副本頭目：貪吃金蟾（方絢 12/24 看過草圖「可以」）。只有最外圈是兩格粗，身體裡用同色系深淺分開（方絢 12/24「怪物都只有外框是兩格粗的線條」）；bare＝不畫屁股下的金幣堆（跳起來的時候金幣堆留在原地）----
function toad(pose, f, bare){
 const g=grid(62,56),cx=31,angry=pose==='wind',tired=pose==='tired',slam=pose==='slam',puff=pose==='puff';
 let B='#7da446',D='#52743a',L='#a9c964';if(angry){B='#c9603a';D='#8a3428';L='#ef9a62';}
 const Y='#f2c14e',YL='#fff3a0',YD='#c98f2c',be='#f3e3ae',beD='#d6bd7c';
 const dn=tired?5:slam?6:angry?-2:f?1:0, ry=(tired?11:slam?10:angry?15:puff?14.5+f*.6:13), rx=tired||slam?19:angry?17:puff?20+f*.6:17.4, by=33+dn*.6;
 // 金幣堆
 if(!bare){g.ell(cx,47,27,6,YD);g.ell(cx,46,26,5,Y);[[-26,1],[-22,-1],[22,-1],[26,1],[-15,3],[-8,4],[0,4],[8,4],[15,3]].forEach(([a,b],i)=>{g.ell(cx+a*.94,47+b,2.8,1.8,'#a8701f');g.ell(cx+a*.94,46.4+b,2.4,1.3,i&1?YL:'#ffd96a');});}
 // 後腿
 [-1,1].forEach(s=>{g.ell(cx+s*17,by+6,6.5,6,D);g.ell(cx+s*16.5,by+5,5,4.6,B);g.ell(cx+s*18,43,5,1.8,L);});
 // 身體
 g.ell(cx,by,rx,ry,D);g.ell(cx-1,by-1,rx-1.8,ry-1.8,B);g.ell(cx-7,by-ry*.55,6,3,L,1);
 // 肚子
 g.ell(cx,by+5,rx-6,ry-6,beD);g.ell(cx-1,by+4,rx-7.5,ry-7.4,be);
 [1,4,7].forEach(k=>{if(k<ry-4)g.rect(cx-6+k*.4,by+k+2,12-k*.8,1,beD);});
 // 背上的金幣疙瘩
 [[-13,-5],[13,-5],[-15,1],[15,1]].forEach(([a,b])=>{g.ell(cx+a,by+b,2.6,2.6,YD);g.ell(cx+a-.4,by+b-.4,1.9,1.9,Y);g.set(cx+a-1,by+b-1,YL);});
 // 凸眼睛
 const ey=by-ry+1;[-1,1].forEach(s=>{const x=cx+s*8;g.ell(x,ey,5,4.8,D);g.ell(x-.4,ey-.4,4,3.8,B);
  if(tired){g.rect(x-2,ey,5,1,'#262b44');g.set(x-s*2,ey+1,'#262b44');}
  else{g.ell(x,ey,2.9,2.9,angry?'#fff0a0':'#ffe27a');g.rect(x-(angry?0:2),ey-(angry?1:0),angry?1:4,angry?3:2,angry?'#e02a1a':'#262b44');if(!angry)g.set(x-2,ey-1,'#fff');
   if(angry)for(let i=0;i<6;i++){g.set(x+s*(i-2),ey-3-i*.4,'#5e1f1c');}}});
 // 嘴
 const my=by-ry+8;
 if(angry){g.ell(cx,my+3,9.6,4.8,D);g.ell(cx,my+3,8.6,3.8,'#7a1c26');g.ell(cx,my+5,5,1.8,'#f0718a');}
 else if(tired){for(let i=-9;i<=9;i++)g.set(cx+i,my+(Math.abs(i)>6?1:0),D);g.rect(cx+1,my+1,5,f?8:7,'#f0718a');g.rect(cx+3,my+2,1,4,'#cf4a68');[-1,1].forEach(s=>g.rect(cx+s*12-1,my,3,2,'#f28a7a'));}
 else if(slam){g.rect(cx-9,my,19,1,D);}
 else if(puff){[-1,1].forEach(s=>{g.ell(cx+s*11,my+2,5,4.4,D);g.ell(cx+s*11-.4,my+1.6,4,3.4,L);g.rect(cx+s*11-1,my+3,2,1,'#f28a7a');});g.ell(cx,my+1,2.4,2,D);}   // 鼓肚子騙人：臉頰鼓起來，身體還是綠的
 else for(let i=-11;i<=11;i++)g.set(cx+i,my+(Math.abs(i)>8?-1:0),D);
 if(pose==='idle'){g.ell(cx,my+2,5,5,D);g.ell(cx,my+2,4,4,YD);g.ell(cx-.4,my+1.6,3.2,3.2,Y);g.rect(cx-1,my,2,4,YD);g.rect(cx-3,my,1,2,YL);}
 // 前腳
 if(angry)[-1,1].forEach(s=>{g.ell(cx+s*20,21,4,8,D);g.ell(cx+s*20,20,2.8,7,B);g.ell(cx+s*20,14,4,3.4,B);[-1,0,1].forEach(i=>{const X=cx+s*20+i*5;g.rect(X-(i>0?2:i<0?0:1),10-(i?0:1),2,4,B);g.ell(X,8-(i?0:2),1.6,1.6,L);});});
 else [-1,1].forEach(s=>{const x=cx+s*(slam?15:10);g.ell(x,42,3.6,4,D);g.ell(x,41,2.6,3,B);[-1,0,1].forEach(i=>g.ell(x+i*3,45,1.6,1.3,L));});
 return g.out().cv();}
// 金蟾坐的金幣堆（跳起來時留在原地）
const coinPile = () => { const g = grid(62, 18), cx = 31; g.ell(cx, 9, 27, 6, '#c98f2c'); g.ell(cx, 8, 26, 5, '#f2c14e'); [[-26, 1], [-22, -1], [22, -1], [26, 1], [-15, 3], [-8, 4], [0, 4], [8, 4], [15, 3], [-12, -2], [4, -3], [12, -1]].forEach(([a, b], i) => { g.ell(cx + a * .94, 9 + b, 2.8, 1.8, '#a8701f'); g.ell(cx + a * .94, 8.4 + b, 2.4, 1.3, i & 1 ? '#fff3a0' : '#ffd96a'); }); return g.out().cv(); };
// ---- §F3-洞-3 經驗副本頭目：背晶大蝸牛（方絢 12/24 看過草圖「可以」；12/26 改經驗副本，石頭、木頭換成記憶晶石）；外框規矩同上 ----
function snail(pose, f){
 const g=grid(72,62),angry=pose==='wind',tired=pose==='tired',slam=pose==='slam';
 let S='#a77a55',SD='#6f4a3a',SL='#d3a878';const B0='#d9b98c',BD='#a88460',BL='#f6e0b8';let B=B0;
 if(angry){S=mix(S,'#e84537',.4);SD=mix(SD,'#8a1f1a',.4);SL=mix(SL,'#ff8a6a',.4);B=mix(B,'#ff8a6a',.4);}
 const dn=angry?-3:tired?3:slam?1:f?1:0,sx=42+(angry?2:0),sy=32+dn;
 const cry=(x,y,h,c,d,l)=>{for(let j=0;j<h;j++){const w=Math.min(3,1+Math.floor(j/2));g.rect(x-w,y-h+j,w*2,1,c);g.rect(x-w,y-h+j,1,1,l);g.rect(x+w-1,y-h+j,1,1,d);}g.rect(x-3,y,6,4,c);g.rect(x+2,y,1,4,d);g.rect(x-3,y,1,4,l);};
 // 殼上的東西先畫（被殼壓住底）
 cry(sx-9,sy-10,8,'#6fc3df','#3d87ad','#d3f6ff');cry(sx+1,sy-14,10,'#b58be0','#7a55a8','#ead6ff');
 cry(sx+17,sy-3,6,'#6fc3df','#3d87ad','#d3f6ff');cry(sx+10,sy-9,9,'#f2c14e','#c98f2c','#fff3a0');
 // 身體（腳）
 const my=52;g.ell(37,my,26,3.6,BD);g.ell(36,my-1,25,2.8,B);for(let i=14;i<60;i+=5)g.rect(i,my+1,2,1,BD);
 // 殼
 g.ell(sx,sy+5,17,15.4,SD);g.ell(sx-1,sy+4,15.4,13.8,S);g.ell(sx-6,sy-3,6,3.4,SL,1);
 // 螺旋
 for(let a=0;a<15.5;a+=.06){const r=1+a*.78;g.set(sx+1+Math.cos(a)*r*1.04,sy+5+Math.sin(a)*r*.95,mix(S,SD,.75));}
 [[-10,8],[9,10],[4,-6]].forEach(([a,b],i)=>{const c=['#6fc3df','#f2c14e','#6fc3df'][i];g.rect(sx+a,sy+b,3,3,c);g.set(sx+a,sy+b,'#fff');});
 // 頭
 const hx=slam?13:angry?19:17,hy=tired?47:slam?45:angry?31:37+(f?1:0);
 if(!slam&&!tired){g.ell((hx+23)/2+1,(hy+50)/2,6.4,(52-hy)/2,BD);g.ell((hx+23)/2,(hy+50)/2,5,(52-hy)/2-1,B);}else{g.ell(22,48,8,5,B);}
 g.ell(hx,hy,8,6.8,BD);g.ell(hx-.6,hy-.6,6.8,5.7,B);g.ell(hx-3,hy-3,3,1.4,BL);
 // 觸角眼
 [[-5,-1],[4,1]].forEach(([a,s])=>{const L=tired?4:slam?6:9;for(let j=0;j<L;j++)g.rect(hx+a+s*j*.25-1,hy-5-j,2,1,BD);const ex=hx+a+s*L*.25,ey=hy-6-L;
  g.ell(ex,ey,2.9,2.9,'#fff');if(tired)g.rect(ex-2,ey,4,1,'#262b44');else if(angry){g.ell(ex,ey,2.9,2.9,'#fff0a0');g.rect(ex-1,ey,2,2,'#e02a1a');for(let i=-3;i<4;i++)g.set(ex+i,ey-1-i*s*.5,'#8a1f1a');}else g.rect(ex-1,ey-1,2,3,'#262b44');});
 // 嘴、腮紅
 if(angry){g.ell(hx-1,hy+2,3.8,2.5,BD);g.ell(hx-1,hy+2,2.8,1.6,'#8a1f2a');g.rect(hx-3,hy,1,2,'#fff');g.rect(hx,hy,1,2,'#fff');}
 else if(slam){g.ell(hx-2,hy+2,2.4,1.6,'#7a4a34');}
 else if(tired){g.rect(hx-4,hy+2,6,1,'#7a4a34');g.rect(hx-3,hy+3,3,f?4:3,'#f0718a');}
 else{g.rect(hx-4,hy+2,5,1,'#7a4a34');g.set(hx+1,hy+1,'#7a4a34');}
 g.rect(hx+3,hy+1,2,1,'#f28a7a');
 return g.out().cv();}

// 蝸牛縮進殼裡滾：只剩殼，螺旋和礦石跟著轉（f＝0～7，一圈八格）
function shell(f){ const g = grid(48, 46), cx = 24, cy = 23, S = '#a77a55', SD = '#6f4a3a', a0 = -f * Math.PI / 4;
  [['#6fc3df', '#d3f6ff', 0], ['#b58be0', '#ead6ff', 1.3], ['#6fc3df', '#d3f6ff', 2.6], ['#b58be0', '#ead6ff', 3.9], ['#f2c14e', '#fff3a0', 5.1]].forEach(([c, l, a]) => { const x = cx + Math.cos(a + a0) * 17.4, y = cy + Math.sin(a + a0) * 16.4; g.ell(x, y, 3.6, 3.4, c); g.rect(x - 2, y - 2, 2, 1, l); });
  g.ell(cx, cy, 17, 16, SD); g.ell(cx - 1, cy - 1, 15.4, 14.4, S); g.ell(cx - 6, cy - 8, 6, 3.2, '#d3a878', 1);
  for (let a = 0; a < 15.5; a += .06) { const r = 1 + a * .8; g.set(cx + Math.cos(a + a0) * r * 1.04, cy + Math.sin(a + a0) * r * .97, mix(S, SD, .75)); }
  return g.out().cv(); }
// 記憶晶石（藍、紫、金）和碎開後的光點：甩出來的、打贏掉的、裂縫變大時掉的
const mem = i => rows(['...a...', '..aAb..', '..aAb..', '.aAabb.', '.aAabb.', '.aAabb.', '..aab..', '...b...'], [{ a: '#6fc3df', A: '#d3f6ff', b: '#3d87ad' }, { a: '#b58be0', A: '#ead6ff', b: '#7a55a8' }, { a: '#f2c14e', A: '#fff3a0', b: '#c98f2c' }][i]);
const orb = () => rows(['.aa.', 'aAAa', 'aAAa', '.aa.'], { a: '#8fe6f2', A: '#ffffff' });
// 副本的券：右上角、小卡用。k＝0 副本入場券（金黃）、1 金錢副本券（橘紅，印金幣）、2 經驗副本券（青綠，印記憶晶石）、3 特殊票券（紫）；要跟倉庫的經驗券（藍）、掉寶券（草綠）分得出來（方絢 12/27）
const TK_C = [['#f2c14e', '#fff3a0', '#c98f2c'], ['#ea6a48', '#ffc2a6', '#a83a2a'], ['#25a99c', '#a6f0e2', '#12695f'], ['#b58be0', '#ead6ff', '#7a55a8']],
  TK_P = { 1:[['.yyyy.', 'yWyyyo', 'yyooyo', 'yyooyo', 'yyyyyo', '.oooo.'], { y:'#ffd84a', W:'#fffbe0', o:'#b9701c' }], 2:[['..WA..', '.WWAA.', 'WWAAAB', 'WAAABB', '.AABB.', '..AB..'], { W:'#ffffff', A:'#c9f7ff', B:'#5fb6d8' }] };
const ticket = (k = 0) => { const g = grid(22, 14), [B, L, K] = TK_C[k], p = TK_P[k]; g.rect(2, 2, 18, 10, B); g.rect(2, 2, 18, 1, L); g.rect(2, 11, 18, 1, K); [[2, 6], [2, 7], [19, 6], [19, 7]].forEach(([x, y]) => g.set(x, y, null)); for (let y = 3; y < 11; y += 2) g.set(14, y, K);
  if (p) p[0].forEach((r, y) => [...r].forEach((c, x) => { if (p[1][c]) g.set(x + 6, y + 4, p[1][c]); })); else { g.rect(5, 5, 7, 4, L); g.rect(6, 6, 5, 2, K); } return g.out().cv(); };
const hat = () => { const g = grid(36, 16), cx = 18, hy = 8; g.ell(cx, hy + 3, 15, 2.8, '#c98f2c'); g.ell(cx, hy + 2, 14.6, 2.2, '#f2c14e'); g.ell(cx, hy - 1, 8, 5, '#f2c14e'); g.ell(cx - 2, hy - 3, 4, 2, '#ffe08a'); g.rect(cx - 8, hy + 1, 17, 1, '#d5463a'); return g.out().cv(); };
// 小地鼠（提議）
const miniMole = () => rows(['....aaaa....', '..aaabbaaa..', '.aabbbbbbaa.', '.abkbbbbkba.', '.abkbppbkba.', 'paabcppcbaap', 'pwabcccccawp', 'wwaacwwcaaww', '..aaccccaa..', '..aaaaaaaa..', '...pp..pp...'], { a: '#6f4e55', b: '#96706a', c: '#f6d8b2', k: '#262b44', p: '#f0718a', w: '#fff6e0' });
// 包著布的套裝（布、繩子）
const bundle = (f) => { const g = grid(26, 24); g.ell(13, 15, 8.6, 5.6, '#c9b48c'); g.ell(12.4, 14, 8, 5.2, '#efe2c0'); g.ell(10, 12, 4, 2.2, '#fff8e4');
  g.rect(12, 9, 2, 11, '#c9483a'); g.rect(5, 14, 16, 2, '#c9483a'); g.rect(12, 9, 1, 11, '#e8695a'); g.rect(5, 14, 16, 1, '#e8695a');
  const s = f ? 1 : 0; g.ell(9, 6 + s, 3.4, 2.4, '#efe2c0'); g.ell(17, 6 - s, 3.4, 2.4, '#efe2c0'); g.rect(11, 6, 4, 3, '#f2c14e'); g.rect(11, 8, 4, 1, '#c98f2c'); g.rect(8, 6 + s, 2, 1, '#c9b48c'); g.rect(17, 6 - s, 2, 1, '#c9b48c');
  g.rect(7, 17, 2, 1, '#c9b48c'); g.rect(17, 11, 2, 1, '#c9b48c'); return g.out().cv(); };
const cloth = () => { const g = grid(28, 16); for (let x = 3; x < 25; x++) { const y = 5 + Math.round(Math.sin(x * .7) * 1.6); g.rect(x, y, 1, 6, '#efe2c0'); g.set(x, y + 5, '#c9b48c'); if (x % 6 < 2) g.rect(x, y, 1, 5, '#d9c9a2'); } return g.out().cv(); };
const potionM = () => rows(['..ww..', '..gg..', '.gggg.', 'gbbbbg', 'gBbbbg', 'gbbbbg', '.gggg.'], { w: '#a0683a', g: '#dff2ff', b: '#3f8ae0', B: '#a8d8ff' });   // 魔力藥水：跟血量藥水同一個瓶子
const potion = () => rows(['..ww..', '..gg..', '.gggg.', 'grrrrg', 'gRrrrg', 'grrrrg', '.gggg.'], { w: '#a0683a', g: '#dff2ff', r: '#e84537', R: '#ff9a8a' });
const coin = () => rows(['.yyy.', 'yYyyo', 'yYyyo', 'yyyyo', '.ooo.'], { y: '#f2c14e', Y: '#fff3a0', o: '#c98f2c' });
const shard = () => rows(['..a..', '.aAb.', 'aAabb', '.abb.', '..b..'], { a: '#f2d27a', A: '#fff8dc', b: '#d9a93e' });
const carrot = () => rows(['.g.g.', '..g..', '.ooo.', '.oOo.', '..o..', '..o..'], { g: '#5fb04a', o: '#f08a2a', O: '#ffc07a' });
const crate = () => { const g = grid(32, 20); g.rect(2, 2, 28, 16, '#a0683a'); g.rect(2, 2, 28, 4, '#c98a4a'); g.rect(2, 2, 28, 1, '#e2ac6a'); g.rect(2, 11, 28, 1, '#6b452d'); g.rect(9, 6, 1, 12, '#6b452d'); g.rect(22, 6, 1, 12, '#6b452d'); return (() => { const G = grid(36, 24); g.G.forEach((r, y) => r.forEach((c, x) => c && G.set(x + 2, y + 2, c))); return G.out().cv(); })(); };

// ---- 洞穴剖面（提議）：三層，一層一關。座標：地面的腳底是 y=0 ----
const CAVE = { x0: 40, y0: 30, w: 400, h: 470,
  rooms: [{ a: 142, b: 338, top: 58, fl: 128 }, { a: 142, b: 344, top: 168, fl: 238 }, { a: 128, b: 352, top: 276, fl: 366 }],
  shafts: [{ x: 200, a: 4, b: 128, w: 15 }, { x: 322, a: 128, b: 238, w: 13 }, { x: 160, a: 238, b: 366, w: 13 }] };
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function caveCv(open, wood) {   // wood＝1 森林的樹洞（woodart.js）：牆偏木頭色、沒有木架、多幾條樹根；2 荒地的古墓（tombart.js，§F3-洞-墓）：沙岩色，沒有木架和樹根
  const tomb = wood === 2;
  const C = CAVE, c = mkCv(C.w, C.h), g = c.getContext('2d'), wob = (v, k) => Math.sin(v / 7 + k) * 2 + Math.sin(v / 17 + k * 2) * 3;
  const step = v => Math.round(v / 2) * 2;
  const room = (x, y) => C.rooms.findIndex((r, i) => { const bot = r.fl + 9, t = r.top + step(wob(step(x), i)), mid = (r.top + bot) / 2, k = Math.max(0, (Math.abs(y - mid) / (bot - mid)) ** 4) * 12, L = r.a + step(wob(step(y), i + 3) + k), R = r.b - step(wob(step(y), i + 5) + k); return y >= t && y < bot && x >= L && x <= R; });
  const shaft = (x, y) => C.shafts.some((s, i) => y >= s.a + 8 && y < s.b - 4 && Math.abs(x - s.x - step(Math.sin(y / 11 + i) * 1.5)) <= s.w + step(Math.sin(y / 5) * 1));
  const air = Array.from({ length: C.h }, () => new Int8Array(C.w).fill(-1));
  if (open) for (let j = 0; j < C.h; j++) for (let i = 0; i < C.w; i++) { const X = i + C.x0, Y = j + C.y0; let r = room(X, Y); if (r < 0 && shaft(X, Y)) r = 9; air[j][i] = r; }
  const px = plot(g, C.w, C.h);
  for (let j = 0; j < C.h; j++) for (let i = 0; i < C.w; i++) {
    const X = i + C.x0, Y = j + C.y0, r = air[j][i];
    if (r < 0) { // 土：越深越暗，一塊一塊的石子
      let edge = 0; if (open) for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && air[j + dy] && air[j + dy][i + dx] >= 0) { edge = 1; break; }
      const d = Math.min(1, Y / 380), bx = X >> 2, by = Y >> 1, n = hsh(bx, by); let k = tomb ? mix('#b88a56', '#5a4038', d) : mix('#8a5a41', '#4d3340', d);
      if (n > .95) k = mix(k, '#2a1a22', .3); else if (n < .035) k = mix(k, '#ffd9a8', .16); if (((Y + step(Math.sin(X / 23) * 4)) % 46) < 2) k = mix(k, '#2a1a22', .16);
      px(i, j, edge ? OL : k);
    } else if (r === 9) px(i, j, mix('#4a3230', '#33232f', Math.min(1, Y / 340)));
    else { const R = C.rooms[r], fl = R.fl; let k = (tomb ? ['#8f7350', '#7d6248', '#6b5446'] : wood ? ['#74523a', '#65483c', '#574042'] : ['#6b4c40', '#5d4344', '#523a4c'])[r];
      if (Y >= fl - 6) { k = (tomb ? ['#d2a66a', '#be9462', '#aa865a'] : ['#b07a52', '#9c6a50', '#8a5f5c'])[r]; if (Y < fl - 4) k = mix(k, '#ffe0b0', .28); else if (hsh(X >> 1, Y >> 1) > .93) k = mix(k, '#3f2631', .25); if (Y > fl + 6) k = mix(k, '#3f2631', .3); }
      else { const n = hsh((X + ((Y >> 3) & 1) * 6) >> 3, (Y >> 3) + r * 40); if (n > .8) k = mix(k, '#2a1a22', .16); else if (n < .12) k = mix(k, '#ffd9a8', .08); if (Y > fl - 12) k = mix(k, '#2a1a22', .18); }
      px(i, j, k); }
  }
  px.done();
  { const solid = (x, y, a, b) => { x = Math.round(x - C.x0); y = Math.round(y - C.y0); for (let j = -b; j <= b; j += 2) for (let i = -a; i <= a; i += 2) { const R = air[y + j]; if (!R || R[x + i] === undefined || R[x + i] >= 0) return false; } return true; }; SBG.soil(g, C, solid, open, mix); if (open) SBG.walls(g, C, (x, y, n) => { const R = air[Math.round(y - C.y0)]; return !!R && R[Math.round(x - C.x0)] === n; }); }
  if (open) { // 垂下來的樹根、木架
    const P = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x - C.x0), Math.round(y - C.y0), w, h); };
    const R = C.rooms; (tomb ? [] : [[165, 0, 14], [178, 0, 9], [232, 0, 18], [262, 0, 10], [300, 0, 15], [186, 1, 9], [282, 1, 12], [216, 2, 12], [330, 2, 16], ...(wood ? [[150, 2, 26], [172, 2, 14], [262, 2, 20], [288, 2, 11], [342, 2, 22]] : [])]).forEach(([x, r, n]) => { const y0 = R[r].top + 1; for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i / 3 + x) * 2); P(X - 2, y0 + i, 6, 2, OL); } for (let i = 0; i < n - 1; i++) { const X = x + Math.round(Math.sin(i / 3 + x) * 2); P(X, y0 + i, 2, 1, i % 4 ? '#a87850' : '#c99a6a'); } });
    if (!wood) { [[184, 1], [252, 1], [306, 1], [200, 2], [310, 2]].forEach(([x, r]) => { const t = R[r].top + 4, f = R[r].fl - 6; P(x - 5, t, 10, f - t, OL); P(x - 3, t, 6, f - t, '#8b5a34'); P(x - 3, t, 2, f - t, '#b07a48'); for (let y = t + 8; y < f; y += 13) P(x - 1, y, 3, 1, '#5e3c26'); });
    [[176, 252, 1], [244, 314, 1], [192, 318, 2]].forEach(([a, b, r]) => { const t = R[r].top + 2; P(a - 2, t, b - a + 4, 9, OL); P(a, t + 2, b - a, 5, '#8b5a34'); P(a, t + 2, b - a, 2, '#b07a48'); for (let x = a + 9; x < b; x += 17) P(x, t + 5, 5, 1, '#5e3c26'); }); }
  }
  return c;
}
return { OL, mkCv, mix, plot, grid, moleKing, toad, snail, shell, mem, orb, coinPile, ticket, hat, miniMole, bundle, cloth, potion, potionM, coin, shard, carrot, crate, CAVE, caveCv, hsh };
})();
