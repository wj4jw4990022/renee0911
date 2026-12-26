// §A2-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · capital.js：王都（方絢 12/22：加寬、王城移到最上層正中間、大武具店／大劇院／拍賣場／大競技場／分部，房子本來就在）
//   排法、房子、路人、攤子、路燈、燈籠串、晚上亮窗都在這裡；城牆和石板路在 map.js capBase
'use strict';
// ---------- 位置（從王都左邊起算；腳貼地，寬高是圖的大小） ----------
// t：0 大街、1 中層、2 上層；k：BFRONT 的圖或 CA 的畫法；x：左邊；nx、ny：名牌
const CAPB_L = [
  { id:'castle', n:'王城', t:2, x:282, art:'castle', nx:355, ny:-109 },
  { id:'mer', n:'商會', t:1, x:118, img:'redhouse', door:152, nx:152, ny:-92 },
  { id:'auction', n:'拍賣場', t:1, x:198, art:'auction', door:243, nx:243, ny:-97 },
  { id:'noble', n:'貴族', t:1, x:300, img:'bluehouse', door:334, nx:334, ny:-86 },
  { id:'arena', n:'大競技場', t:1, x:458, art:'arena', door:522, nx:522, ny:-93 },
  { id:'coach', n:'驛站', t:0, x:152, img:'coachstop', door:194, nx:194, ny:-76 },
  { id:'weapon', n:'大武具店', t:0, x:306, art:'weapon', door:345, nx:346, ny:-93 },
  { id:'theater', n:'大劇院', t:0, x:448, art:'theater', door:502, nx:503, ny:-104 },
  { id:'branch', n:'空店面', t:0, x:572, art:'branch', door:614, nx:602, ny:-98 } ];
const capBld = id => CAPB_L.find(b => b.id === id), capDoor = id => CAP.x0 + capBld(id).door;
const CAP_ST = [[400, 432], [56, 90]];   // 石階：[下面那層的 x, 上面那層的 x]（map.js CAPST 用）
const capNmOn = () => capOn() || (typeof CBS !== 'undefined' && !!CBS && !!CBS.hit);   // 招牌釘好的那一下，名字跟著換
const capOn = () => !!(S && S.cb && S.cb.on != null && !S.cb.shut);   // 分部租下來、招牌掛上去了

// ---------- 房子和小東西 ----------
const CA = {};
{ const OL = AK_OL;
const A = CA;
// 六棟房子：正式圖（capart.js；方絢 12/22「可以，六棟都用」）。n：1＝晚上（大競技場另外一張）、2＝還沒租的空店面。圖讀好以前先是空的
const pic = k => { let c = PC[k]; if (c) return c; const F = CAPART[k]; c = PC[k] = document.createElement('canvas'); c.width = F[0]; c.height = F[1]; c.complete = false; const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0); c.complete = true; }; im.src = F[2]; return c; }, PC = {};
Object.keys(CAPART).forEach(pic);
['castle', 'weapon', 'theater', 'auction', 'arena', 'branch'].forEach(k => { A[k] = n => pic(n && CAPART[k + n] ? k + n : k); });
// 攤子、小東西
const goods={fruit:null,flower:(r)=>{[3,10,17,24].forEach((x,i)=>{r(x,16,5,4,'#a8703f');r(x,13,2,3,['#f49696','#ffec96','#be78ff','#fff'][i]);r(x+3,12,2,4,['#de4646','#fac846','#8c6ec8','#f49696'][i]);r(x+2,15,1,2,'#3c8c46');});},bread:r=>{[3,9,15,21].forEach((x,i)=>{r(x,15+i%2,6,4,'#d29628');r(x+1,15+i%2,4,1,'#ffec96');});},toy:r=>{r(3,13,4,7,'#5ca0e8');r(9,14,5,6,'#de4646');r(16,12,3,8,'#fac846');r(22,14,5,5,'#78be60');}};
A.stall=(k,a,b)=>k==='fruit'?akStall(0):akArt('st_'+k,32,30,r=>{[2,28].forEach(x=>{r(x,8,2,14,'#8a5a36');});for(let i=0;i<8;i++){r(i*4,2,4,5,i%2?'#f4eee0':a);r(i*4,7,4,1,i%2?'#c0cbdc':b);r(i*4+1,8,2,1,i%2?'#c0cbdc':b);}r(1,0,30,2,a);goods[k](r);r(0,20,32,3,'#c08a56');r(0,20,32,1,'#e2b07a');r(1,23,30,7,'#a8703f');[8,16,24].forEach(x=>r(x,23,1,7,'#74472a'));});
A.bed=()=>akArt('fbed',26,10,r=>{r(0,5,26,5,'#c0cbdc');r(0,5,26,1,'#fff');for(let i=0;i<6;i++){r(1+i*4,1+i%2,3,4,'#3c8c46');r(1+i*4,i%2,3,2,['#de4646','#ffd23f','#f49696'][i%3]);}});
A.tree=()=>akArt('ctree',18,30,r=>{r(8,22,3,8,'#8a5a36');[[5,0,8],[3,3,12],[1,8,16],[0,13,18],[2,19,14]].forEach(([x,y,w],i)=>{r(x,y,w,5,'#3f8a4c');r(x,y,w-4,2,'#78be60');r(x+w-3,y+2,3,3,'#2c6438');});});
A.flowerbed = A.bed; }

// ---------- 晚上亮窗：把圖裡暖黃色的地方挑出來，夜色蓋上去之後再畫一次（map.js BLD_LIT） ----------
const CAP_LIT = new Map();
// 每棟晚上會亮的地方（照圖上的格子：左、上、寬、高）；只亮窗戶和燈泡，金邊、黃牆不亮。改圖要一起改
const CAP_WIN = { castle:[[71, 32, 4, 7], [58, 40, 4, 5], [85, 40, 4, 5], [67, 49, 4, 5], [76, 49, 4, 5], [49, 51, 4, 6], [94, 51, 4, 6], [38, 65, 4, 6], [105, 65, 4, 6]],
  weapon:[[11, 37, 11, 12], [58, 37, 11, 12]], theater:[[53, 0, 6, 10], [39, 35, 34, 15], [11, 48, 18, 11], [83, 48, 18, 11]],
  auction:[[43, 9, 5, 5], [15, 42, 8, 12], [67, 42, 8, 12]],
  arena:[12, 24, 36, 84, 96, 108].map(x => [x, 26, 7, 13]).concat([[52, 41, 24, 20]]) };
function capLitOf(key, src, w, h){ let c = CAP_LIT.get(key); if (c) return c; if (!src || (src.complete === false)) return null; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], a = d[i + 1], b = d[i + 2]; if (!(d[i + 3] && r > (CAP_WIN[key] ? 215 : 225) && a > 140 && b < 190 && r - b > 75)) d[i + 3] = 0; }
  const W = CAP_WIN[key]; if (W) for (let i = 3; i < d.length; i += 4) { const x = (i >> 2) % w, y = Math.floor((i >> 2) / w); if (!W.some(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3])) d[i] = 0; }
  g.putImageData(D, 0, 0); if (h > 60) g.clearRect(0, h - 27, w, 27);   /* 門口那一排不亮，才不會蓋在路人身上 */ CAP_LIT.set(key, c); return c; }
function capLit(c, x, y, w, h){ if (!c) return; const t = ctx.getTransform(); BLD_LIT.push([c, t.a * x + t.e, t.d * y + t.f, w * t.a, h * t.d]); }

// ---------- 路人：固定那幾個人，各有自己走的一段路和出門的時間 ----------
// [層, 前後（離路面線幾格）, 從哪走到哪, 走一趟幾秒, 幾點出門, 幾點回家, 起步差]
const CAP_WALK = [
  [0, -2, 96, 292, 26, 7, 21, 0], [0, -3, 236, 470, 31, 8, 22, .3], [0, -1, 330, 596, 34, 7, 20, .55], [0, -3, 470, 716, 32, 9, 21, .8], [0, -2, 120, 560, 52, 6.5, 19, .15],   // 後面那排貼著房子腳走（線上 4 格以內），再高就浮在牆上
  [0, 0, 250, 420, 24, 8, 21, .4], [0, -1, 380, 640, 33, 9, 22, .7], [0, 0, 520, 700, 25, 7, 20, .1],   // 他走路中間（線下 2 格），路人都在他後面，不會整個蓋住他
  [1, 0, 120, 300, 26, 8, 20, .2], [1, 2, 210, 470, 34, 9, 21, .6], [1, 1, 440, 640, 28, 8, 22, .9], [1, 3, 480, 740, 34, 10, 20, .35],
  [2, 0, 190, 420, 34, 9, 18, .5], [2, 1, 300, 560, 36, 10, 17, .05] ];
// 站著的人：[層, 前後, x, 臉朝左, 幾點來, 幾點走]（攤子前面、店門口、劇院排隊）
const CAP_STAND = [[0, 31, 262, 0, 9, 18], [0, 32, 312, 1, 10, 18], [0, 31, 396, 0, 9, 18], [0, 32, 444, 1, 10, 17], [0, 31, 532, 0, 8, 17], [0, 32, 580, 1, 9, 18],
  [0, -3, 336, 0, 9, 19], [0, -2, 360, 1, 10, 19], [0, -2, 484, 0, 16, 23], [0, -2, 494, 0, 16.5, 23], [0, -3, 514, 1, 17, 23],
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
  sc4CapBack(a, b, now, G);   // 天空、遠山、外城牆、一整片屋頂（scene4.js）
  { const y0 = Math.floor(G[2] - 136), y1 = Math.ceil(G[0] + 8 + 3 * DH + 64), x0 = Math.floor(a), x1 = Math.ceil(b), o = bgCache('cap', [x0, x1, y0, y1].join(), x0, y0, x1 - x0, y1 - y0, 1, () => capBase(a, b, G, ST)); if (!bgBlit(o)) capBase(a, b, G, ST); }   // v22.35：先畫好存起來
  sc4CapMid(a, b, now, G); sc4Lawn(now, a, b, G);   // 塔頂的旗子、萬家燈火、大街前面的草地
  const tr = (x, t) => see(x - 12, 24) && akPut(ctx, CA.tree(), a + x, G[t] - 5), bd = (x, t) => see(x - 15, 30) && akPut(ctx, CA.bed(), a + x, G[t] - 4);
  [126, 160, 244, 466, 500, 560, 660, 720, 770].forEach(x => tr(x, 2)); [222, 480, 530, 640, 690, 745].forEach(x => bd(x, 2));
  [38, 664, 690, 756].forEach(x => tr(x, 1)); [20, 700, 748].forEach(x => bd(x, 1));   // 最右邊那棵樹讓給異空裂縫（rift.js）
  CAPB_L.forEach(B => { let c, w, q, y; if (B.img) { const F = BFRONT[B.img], im = BFIMG[B.img]; if (!F || !im || !im.complete) return; c = im; w = Math.round(F[0] * (B.sc || 1)); q = Math.round(F[1] * (B.sc || 1)); y = G[B.t] - 6 - q; } else { c = capArt(B, night); w = c.width; q = c.height; y = G[B.t] - 4 - q; }
    if (!see(B.x, w)) return; ctx.drawImage(c, a + B.x, y, w, q); if (B.id === 'branch') capBranch(a + B.x, y, now);
    if (dark && (B.id !== 'branch' || capOn())) { const s = B.img ? c : capArt(B, 1); capLit(capLitOf(B.id, s, w, q), a + B.x, y, w, q); } });
  if (see(15, 114)) { const F = BFRONT.capgate, im = BFIMG.capgate; if (im && im.complete) ctx.drawImage(im, a + 15, G[0] - 2 - F[1]); }   // 入口的石拱門
  { const co = rideCanvas('coach_0', 'ride'); if (see(230, 70)) ctx.drawImage(co, Math.round(CAPCOACH() - co.width / 2), G[0] + 2 - co.height); }   // 一台馬車
  if (typeof cbTieDraw === 'function') cbTieDraw(); if (typeof gwCapGate === 'function') gwCapGate();   // §K0-3：往荒地的城門（gwin.js）
  CAP_LAMP.forEach(([x, t]) => { if (!see(x - 20, 40)) return; akPut(ctx, akLamp(night), a + x, G[t] - 4);
    if (night) { ctx.fillStyle = 'rgba(255,226,122,.18)'; ctx.beginPath(); ctx.arc(a + x, G[t] - 33, 15, 0, 7); ctx.fill(); const c = akLamp(true); capLit(capLitOf('lamp', c, c.width, c.height), a + x - c.width / 2, G[t] - 4 - c.height, c.width, c.height); } });
  CAP_STR.forEach(([x0, x1, t, dy]) => { if (!see(x0, x1 - x0)) return; const n = Math.round((x1 - x0) / 15), Y = G[t] + dy; let px = a + x0, py = Y; ctx.strokeStyle = AK_OL; ctx.lineWidth = 1; const c = akLantern();
    for (let i = 1; i <= n; i++) { const q = i / n, x = a + x0 + (x1 - x0) * q, y = Y + Math.sin(q * Math.PI) * 9; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); px = x; py = y; if (i === n) break; const lx = Math.round(x - c.width / 2), ly = Math.round(y) - 1;
      if (night) { ctx.fillStyle = i % 2 ? 'rgba(255,150,80,.2)' : 'rgba(255,214,110,.2)'; ctx.beginPath(); ctx.arc(x, y + 6, 9, 0, 7); ctx.fill(); } ctx.drawImage(c, lx, ly); if (night) capLit(capLitOf('lantern', c, c.width, c.height), lx, ly, c.width, c.height); } });
  rfCap(now);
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
  if (!capOn()) { R(34, 63, 17, 12, AK_OL); R(36, 65, 13, 8, '#fff6e8'); R(38, 67, 9, 1, '#c83a3a'); R(38, 70, 6, 1, '#8b9bb4'); return; }
  capSign(x + CAPSG[0], y + CAPSG[1]); }
const CAPSG = [9, 50];   // 招牌在分部那張圖上的位置
function capSign(x, y){ const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); }; R(17, 0, 10, 8, AK_OL); R(19, 1, 6, 5, '#de4646'); R(20, 6, 4, 1, '#de4646'); R(21, 2, 2, 3, '#ffec96'); R(20, 3, 4, 1, '#ffec96'); [4, 34].forEach(a => { R(a, 3, 7, 2, '#8a5a34'); }); }

// ---------- 走一趟王都花的時間：加寬以後照原本 480 格那麼久（路人和你都不會多走好幾個小時） ----------
const CAP_K = 480 / (CAP.x1 - CAP.x0), capCut = (a, b) => Math.max(0, Math.min(Math.max(a, b), CAP.x1) - Math.max(Math.min(a, b), CAP.x0)) * (1 - CAP_K);
// 你去商會、貴族：從馬車（或城門）走到石階、爬上中層、走到門口
function capPath(k, x0, spd){ const st = CAP_ST[0], dx = capDoor(k), L = [[x0, CAP.x0 + st[0], 0, 0], [CAP.x0 + st[0], CAP.x0 + st[1], 0, 1], [CAP.x0 + st[1], dx, 1, 1]];
  return L.map(([a, b, t0, t1]) => ({ w:'wild', x0:a, x1:b, y0:capY(t0), y1:capY(t1), hr:Math.hypot(b - a, capY(t0) - capY(t1)) * CAP_K / spd })); }
const capY = t => CAPG[t] + 2;   // 人走在石板路中間（路面從線上 8 格到線下 6 格，房子腳在線上 4 格）；勇者、你、信差都站這裡。原本在線上 7 格，會浮在牆上（方絢 12/26）
// 點王都的房子：說這是哪裡
function capTap(x, y){ const G = CAPG; for (const B of CAPB_L) { const F = B.img ? BFRONT[B.img] : null, w = F ? F[0] * (B.sc || 1) : CA[B.art](0).width, q = F ? F[1] * (B.sc || 1) : CA[B.art](0).height; if (x < CAP.x0 + B.x || x > CAP.x0 + B.x + w || y > G[B.t] + 4 || y < G[B.t] - 6 - q) continue; toast(CAP_TXT[B.id](B)); return true; } return false; }
const CAP_TXT = { castle:() => '王城：國王住在這裡', mer:() => '商會：在選單的「業務」去談生意', noble:() => '貴族的家：在選單的「業務」去拜訪', auction:() => '拍賣場：11 月會辦拍賣會', arena:() => '大競技場：10 月的武鬥大會在這裡比', coach:() => '驛站：搭馬車回村子 15 分鐘',
  weapon:() => '大武具店：賣很好的裝備', theater:() => '大劇院：晚上有戲可以看', branch:() => capOn() ? `${H().name}的王都分部` : '空店面：貼著一張招租' };
