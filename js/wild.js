// 勇者經紀人 · wild.js：v19.4 野外每區 4 格、越深越往下爬藤蔓（K2-3 12/4 14:17 定，草圖 design-wip design/ui/k2/草圖_K2-3_野外越深越往下.png）
// 每格一層：入口那層在路上（據點、安全點、弱的怪），往下爬藤蔓到下一格；還沒開放的格子藤蔓不長，打倒夠多隻後藤蔓從土裡長出來
'use strict';
const VINEX = (z, c) => { const R = ZONES[z].rect0; if (!z && !c) return R[0] + 432; if (!c && [1, 2, 4, 5].includes(z)) return R[2] - 130;   /* v19.72：有出口的路線，往下的藤蔓讓給出口 */ return c % 2 ? R[0] + 46 : R[2] - 30; };   // v19.66：草原往下的藤蔓讓給岔路口，放在草藥田和岔路中間   // v19.58 照草圖 02-03：地面往下的在右邊、①往②在左邊、②往深處在右邊   // 之字形：左右交替
const layY = y => clamp(Math.floor((y - RY0 + 30) / DH), 0, 3);
const routeOf = x => ZONES.findIndex(Z => Z.rect0 && x >= Z.rect0[0] - 8 && x <= Z.rect0[2] + 14);
// 勇者往下一層、往上一層：先走到藤蔓那裡，再沿藤蔓爬
function wildWay(h){ return gateWay(h) || layWay(h) || forkWay(h); }
// v19.63 楓之谷式換場景：村口大門是傳送門——要出村：一過村口就從草原那頭的大門出來；要回村：先走到草原大門，再從村口出來
const ENTX = () => ZONES[0].rect0[0] + 46;
function safeEnd(z){ const R = ZONES[z].rect0; if (!z) return ENTX() + 70 + 84; const F = OUTPOST[z] && BFRONT[OUTPOST[z]]; return R[0] + 2 + (F ? F[0] + 8 : 0) + 84; }   // v19.64～65：門口到安全點末端不出怪（每條路線都是）   // 草原那頭大門的門口
function gateWay(h){ if (h.leg && h.leg.mode === 'tele') return null; const z0 = ZONES[0].rect0[0], y = clamp(h.y, RY0, RY1);
  if (h.x > GX + 1.5 && h.x < z0) { if (h.tx >= CAP.x0 && h.leg && h.leg.mode === 'coach') { forkJump(h, CAPCOACH(), true); return [h.x, y]; }   // v19.72：村子的驛馬車＝付錢、瞬間到王都
    forkJump(h, h.tx >= z0 ? ENTX() : GX, true); return [h.x, h.tx >= z0 ? y : GY]; }
  if (h.tx <= GX + 1.5 && h.leg && h.leg.mode === 'coach' && wGroup(h.x) === 'c') { const cx = CAPCOACH(); if (Math.abs(h.x - cx) > 1.5) return [cx, y]; forkJump(h, GX, true); h.y = GY; return [h.x, h.y]; }   // 從王都坐馬車回村子
  if (h.tx <= GX + 1.5 && h.x >= z0 && h.x < ZONES[0].rect0[2] + 14 && layY(h.y) === 0) { if (Math.abs(h.x - ENTX()) > 1.5) return [ENTX(), y]; forkJump(h, GX, true); h.y = GY; return [h.x, h.y]; }
  return null; }
// v19.16 岔路口（A2-4、K2-3 12/4 14:17 草圖「跟著改的三個地方」）：草原地面三個木牌＋往上的小土路（往森林、往荒地、往王都）；
//   要去別條路線先走到那個木牌、轉進小路淡出，從那條路線入口最左邊出現；回來從入口最左邊走出去、從小路走回那個路口
const FORKK = { f:.92 }, FORK_N = { f:'森林' };   // v19.72（開發者 16:32 改地圖連法）：草原只能去森林，岔路只剩「往森林」一條、在最右端
function wGroup(x){ if (x <= ZONES[0].rect0[2] + 14) return 'g'; if (x <= ZONES[1].rect0[2] + 14) return 'f'; if (x <= CAP.x1 + 14) return 'c'; if (x <= ZONES[2].rect0[2] + 14) return 'w';
  for (let z = 3; z < ZONES.length; z++) if (x <= ZONES[z].rect0[2] + 14) return 'm' + z; return 'm' + (ZONES.length - 1); }   // v19.70：礦坑、海岸、雪山、魔王城（m3～m6）要從王都坐馬車去
const entM = k => ZONES[+k.slice(1)].rect0[0] + 4;
const forkX = k => { const R = ZONES[0].rect0; return R[0] + (R[2] - R[0]) * FORKK[k]; };
// v19.72（開發者 16:32～16:38）地圖連法：村子→草原→森林→王都；王都→荒地→礦坑；王都→海岸→雪山→魔王城。出口＝每個地區入口那層最右端（木牌＋往遠處的小路）；王都大街右端兩條（往荒地、往海岸）
const PARENT = { f:'g', c:'f', w:'c', m3:'w', m4:'c', m5:'m4', m6:'m5' }, KZ = { g:0, f:1, w:2, m3:3, m4:4, m5:5, m6:6 }, KNM = { g:'草原', f:'森林', c:'王都', w:'荒地', m3:'礦坑', m4:'海岸', m5:'雪山', m6:'魔王城' };
const entryX = k => k === 'c' ? CAP.x0 + 72 : ZONES[KZ[k]].rect0[0] + 4;
const EXITS = { g:['f'], f:['c'], c:['w', 'm4'], w:['m3'], m4:['m5'], m5:['m6'] };
const exitX = (p, k) => p === 'g' ? forkX('f') : p === 'c' ? CAP.x0 + (k === 'w' ? 384 : 428) : ZONES[KZ[p]].rect0[2] - 64;
const entX = k => entryX(k);
const ancOf = k => { const a = []; let c = k; while (c && PARENT[c]) { a.push(PARENT[c]); c = PARENT[c]; } return a; };
const CAPFARE = k => 20 + 15 * Math.max(0, ancOf(k).length - 2);   // 王都馬車：越遠越貴（荒地、海岸 20 金，再往後每一區多 15）
let FORKFX = null;   // 畫面：小路上淡出的那個他（不存檔）
function forkJump(h, nx, plain){ const d0 = Math.hypot(h.tx - h.x, h.ty - h.y); FORKFX = { t:performance.now(), x:h.x, y:h.y, up:wGroup(h.x) === 'g', plain:!!plain }; h.x = nx;
  const d1 = Math.hypot(h.tx - h.x, h.ty - h.y); if (h.leg && d0 > 1) { h.leg.dist *= d1 / d0; h.leg.spd *= d1 / d0; } }   // 抄近路：剩下的路程照比例縮，到的時間不變
function forkWay(h){ if (layY(h.y) !== 0 || (h.leg && h.leg.mode === 'tele')) return null;
  if (h.act === 'mission' && h.mission && !['go', 'back', 'home', 'free', 'nout', 'prep', 'camp'].includes(mPhase(h))) return null;   // 護送、救援這些照劇情走
  const gh = wGroup(h.x), gt = wGroup(h.tx); if (gh === gt) return null; const y = clamp(h.y, RY0, RY1);
  // 王都的馬車：付錢、瞬間到任何已開放的地區（隔一區以上、錢夠、不是很省的人才坐）
  if (gh === 'c' && gt !== 'g' && gt !== 'f' && ancOf(gt).length >= 3 && zoneOpen(KZ[gt]) && h.wallet >= CAPFARE(gt) && !(h.goal === 'etf' || hx(h, 'H') < .3) || (gh === 'c' && CAPB && CAPB.k === gt)) {
    const cx = CAPCOACH(), now = performance.now(), zn = KNM[gt];
    if (Math.abs(h.x - cx) > 1.5) return [cx, y];
    if (typeof offline === 'undefined' || !offline) { if (!CAPB || CAPB.k !== gt) { CAPB = { k:gt, t:now, text:pickS([`去${zn}！`, `麻煩載我去${zn}`, `${zn}，出發！`]) }; return [h.x, h.y]; } if (now - CAPB.t < 1400) return [h.x, h.y]; }
    CAPB = null; const fare = CAPFARE(gt); h.wallet -= fare; trPay(h, fare); forkJump(h, entryX(gt), true); return [h.x, h.y]; }
  const down = ancOf(gt).includes(gh);
  if (down) { let k = gt; while (PARENT[k] !== gh) k = PARENT[k];   // 往下一區：走到這區的出口（木牌、小路），往遠處走淡出
    const ex = exitX(gh, k); if (Math.abs(h.x - ex) > 1.5) return [ex, y]; forkJump(h, entryX(k)); return [h.x, h.y]; }
  const en = entryX(gh); if (h.x - en > 1.5) return [en, y]; forkJump(h, exitX(PARENT[gh], gh), true); return [h.x, h.y]; }   // 往回：走到入口，從上一區的出口出來
// 畫面：小路上的他淡出、新地方的他淡入（map.js 畫勇者前呼叫；回傳他自己要乘的透明度）
function forkFx(h, now){ const F = FORKFX; if (!F) return 1; const a = (now - F.t) / 700; if (a < 0 || a >= 1) { FORKFX = null; return 1; }
  const al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - a); try { drawSprite(ctx, h, Math.round(F.x + (F.plain ? 0 : F.up ? 30 * a : -4 * a)), Math.round(F.y - (F.plain ? 0 : F.up ? 20 * a : 0)), false, now, { moving:true, left:!F.up });   /* v19.62：沿著斜的岔路往右上走遠 */ } catch (e) {} ctx.globalAlpha = al; return a; }
function layWay(h){ const Lh = layY(h.y), zt = routeOf(h.tx), zh = routeOf(h.x); let Lt = layY(h.ty);
  if (zh < 0 || (Lh === 0 && Lt === 0)) return null;
  if (zt !== zh) Lt = 0; if (Lh === Lt) return null;
  const down = Lt > Lh, c = down ? Lh : Lh - 1, vx = VINEX(zh, c);
  if (Math.abs(h.x - vx) > 1.5) return [vx, clamp(h.y, RY0 + Lh * DH, RY1 + Lh * DH)];
  return [vx, down ? RY0 + (c + 1) * DH + 4 : RY1 + c * DH - 4]; }
// 這格的怪照比例出（入口弱六成普通四成……最深處偏強三成強敵七成）
function cellSpecies(z, ph){ const c = cellOf(z), mix = CELL_MIX[c], x = Math.random(); let want = 0, acc = 0; for (let i = 0; i < 4; i++) { acc += mix[i]; if (x < acc) { want = i; break; } }
  for (let k = 0; k < 80; k++) { const p = Math.random() * 6, idx = 'acbd'.indexOf(monKey('z' + z, p).slice(-1)); if (typeof matTier === 'function' ? matTier(z, idx) === want : idx === want) return p; }
  return ph; }
// 勇者今天去哪一格：打得安全的格子裡最深的那格；你指定的看個性信任；探路的人新格開的那天一定去看一次；路痴偶爾走錯
function pickCell(h, z){ const top = cellOpen(z); let c = 0;
  for (let i = 0; i <= top; i++) if (ratio(h, cellD(z, i)) >= 1.3) c = i;
  if (S.cellNew && S.cellNew[z] != null && hasT(h, 'curious')) { c = S.cellNew[z]; S.cellNew[z] = null; }
  const pin = S.pinCell; if (pin && pin.z === z && pin.day >= S.day - 1 && pin.c <= top) { const risky = danger(ratio(h, cellD(z, pin.c))).i;
    if (!risky || hasT(h, 'loyal') || hasT(h, 'brave') || (h.trust >= 60 && heeds())) c = pin.c; else if (!offline) say(pickS([`${CELL_N[z][pin.c]}太危險了，我先在${CELL_N[z][c]}打`, '那一格我還打不贏啦'])); }
  return c; }
function cellKill(z, c){ if (z == null || z < 0) return; S.cellK = S.cellK || {}; const k = z + '_' + c; S.cellK[k] = (S.cellK[k] || 0) + 1;
  if (c === cellOpen(z) && c < 3 && S.cellK[k] >= Math.round(CELL_NEED * (hasT(H(), 'curious') ? .8 : 1))) cellOpenUp(z, c + 1); }
function cellOpenUp(z, c){ S.cellOpen = S.cellOpen || {}; if ((S.cellOpen[z] || 0) >= c) return; S.cellOpen[z] = c; S.cellNew = S.cellNew || {}; S.cellNew[z] = c;
  S.vineGrow = { z, c, t:performance.now() }; ev('good', '新地方', `${CELL_N[z][c - 1]}的地上冒出藤蔓，可以往下到「${CELL_N[z][c]}」了`);
  if (!offline) say(pickS([`${CELL_N[z][c]}開了！下面好像更深`, '藤蔓長出來了，下面還有路', '我聽到下面有聲音……'])); }
const cellKills = (z, c) => ((S.cellK || {})[z + '_' + c]) || 0;
// 委託寫到格子（F1：「茂林草原：討伐野豬 20 隻」）；還沒開的格子不出委託
function cellTag(o){ if (!o || o.cell != null || o.z == null || o.z < 0 || !ZONES[o.z]) return; const top = cellOpen(o.z);
  o.cell = o.boss || o.boss2 || o.rv ? 3 : o.ag === 'exam' ? Math.min(3, top) : ri(0, top);
  if (!(o.boss || o.boss2 || o.rv)) { if (o.D) o.D = Math.round(o.D * CELL_D[o.cell]); if (o.reward) o.reward = Math.round(o.reward * [.9, 1, 1.15, 1.3][o.cell]); if (o.n && !o.n.includes('：')) o.n = `${CELL_N[o.z][o.cell]}：${o.n}`; } }
function cellTagAll(){ try { (S.offers || []).forEach(cellTag); (S.agTasks || []).forEach(cellTag); } catch (e) { console.error(e); } }
// ---------- 畫：地底的層、土塊地板、藤蔓、據點、安全點、岔路口木牌 ----------
const WC = { wall:['#5a3a2a', '#4a2f22', '#3d261c', '#311f18'], blk:'#8a5a36', blk2:'#6a4228', top:'#74c058', ol:'#3f2631', vine:'#3c8c46', vine2:'#5bb05a', leaf:'#74c058' };
const OUTPOST = ['', 'outpost_forest', 'outpost_oasis', 'outpost_mine', 'outpost_coast', 'outpost_snow', 'outpost_front'], SAFEP = ['safe_wild', 'safe_forest', 'safe_base', 'safe_mine', 'safe_coast', 'safe_snow', 'safe_front'];
// v19.59 野外每層的樹（照草圖 02-03：森林是 Kenney 樹一排；其他路線用自己的東西）、變暗的小圖、藤蔓一節（design-wip design/ui/k2/vine.py）
const WTREE = [['tree', 'bush', 'treeM'], ['tree', 'treeD', 'treeM'], ['cactus', 'rock', 'satree'], ['rock', 'crys', 'rock', 'pillar2'], ['tree', 'rock', 'bush'], ['stree', 'streeD', 'streeM'], ['pillar2', 'skull', 'rock']];
const WLAY = { 3:[null, [['mrock', 'mrock', 'crys', 'mrock', 'pillar2', 'mrock'], 16], [['mrock', 'crys', 'mrock', 'mrock', 'crysP', 'mrock'], 15], [['mrock', 'crysP', 'mrock', 'skull', 'mrock', 'mrock'], 14]], 2:[null, [['cactus', 'rock', 'satree'], 14], [['rock', 'pillar2', 'cactus'], 12], [['pillar2', 'skull', 'rock'], 11]], 0:[null, [['bush', 'bush', 'sprout'], 22], [['tree', 'bush', 'treeM', 'tree'], 13], [['treeD', 'treeM', 'treeD'], 9]] };   // v19.67：草原平地＝矮草叢、茂林草原＝樹叢、草原深處＝又密又暗的樹
const WDK = {};
// v19.74（開發者 16:47「道路要依照地區進行重繪」）：每個地區自己的顏色——天空、遠山、地面那層的背景、路（上緣、路面、小點）、層和層之間的土牆（橫的岩層）、洞口旁的草叢
const ZT = { 2:{ sky:'#f6e8c8', far:'#e9cc92', far2:'#dcb676', gb:'#efd7a2', rim:'#f4dca4', body:'#dcb474', spk:'#c49a5a', wall:['#c9945a', '#b9844e', '#a87442'], bush:'cactus', path:'#e6c58a', rope:1 },
  3:{ sky:'#e3e6ea', far:'#b6b5ba', far2:'#8c8178', gb:'#a39686', rim:'#c9bba6', body:'#a8957f', spk:'#7a6a5a', wall:['#5a5048', '#4e453e', '#433a33'], bush:'rock', path:'#b6a690', ladder:1, mine:1, jag:1 } };   // v19.75 礦坑：灰色岩山＋礦坑口、碎石路、地下是坑道（石塊牆、木頭支架、吊燈、礦石），層和層之間用木梯   // rope：層和層之間用繩索（開發者 16:52「荒地不應該是藤蔓，換繩索」）
function themeFloor(T, x0, x1, y, f){ const m = c => f ? monMix(c, '#140e28', f) : c, w = x1 - x0;
  ctx.fillStyle = m(T.body); ctx.fillRect(x0, y, w, 16); ctx.fillStyle = m(T.rim); ctx.fillRect(x0, y, w, 3); ctx.fillStyle = m(T.spk); for (let x = x0 + 3, i = 0; x < x1; x += 7, i++) ctx.fillRect(x, y + 5 + (i * 5) % 8, 2, 1);
  ctx.fillStyle = WC.ol; ctx.fillRect(x0, y + 16, w, 2); }
// 出口：從路面往右上斜著伸向遠處的小路、盡頭兩邊各一叢草、木牌立在路口左邊（跟草原的岔路同一套）
function drawExit(x, G0, name, col, bush){ x = Math.round(x); const x1 = x + 40, y1 = G0 - 34, bc = rideCanvas(bush || 'bush', 'wild'), sg = rideCanvas('sign', 'wild');
  ctx.fillStyle = col || '#c49c68'; ctx.beginPath(); ctx.moveTo(x - 6, G0); ctx.lineTo(x + 14, G0); ctx.lineTo(x1 + 3, y1); ctx.lineTo(x1 - 2, y1); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = WC.ol; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 6, G0); ctx.lineTo(x1 - 2, y1); ctx.moveTo(x + 14, G0); ctx.lineTo(x1 + 3, y1); ctx.stroke();
  ctx.drawImage(sg, x - 20, G0 + 2 - sg.height); nameTag(ctx, '往' + name, x1, y1 - 6, 'npc'); }
function wDark(n, f){ const k = n + f.toFixed(2); if (WDK[k]) return WDK[k]; const src = rideCanvas(n, 'wild'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(20,14,40,${f})`; g.fillRect(0, 0, c.width, c.height); return WDK[k] = c; }
let LADT = null;
function ladderTile(){ if (LADT) return LADT; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');   // v19.75：木梯一節（兩根直木、外框兩格，中間一根橫木）
  g.fillStyle = '#3f2631'; g.fillRect(0, 0, 6, 16); g.fillRect(10, 0, 6, 16); g.fillRect(6, 5, 4, 6); g.fillStyle = '#a8763e'; g.fillRect(2, 0, 2, 16); g.fillRect(12, 0, 2, 16); g.fillRect(6, 7, 4, 2); g.fillStyle = '#cf9a5c'; g.fillRect(2, 0, 1, 16); g.fillRect(12, 0, 1, 16); return LADT = c; }
function mineArt(){ if (RIDE_CACHE.has('wild:crys')) return; const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };   // v19.75：礦坑自己畫的小東西（礦石、礦車），放進背景那排
  const crys = (b, l, d) => mk(6, 6, g => { const R = ['..oo..', '.obbo.', 'oblbdo', 'obbbdo', 'obbddo', 'oooooo'], P = { o:'#3f2631', b, l, d }; R.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); });   /* v19.75（開發者 17:08「礦石可以少一點、小一點，像小碎石」；17:09「碎石大小是怪物的 3 分之 1」→ 6×6，怪物 16 格） */
  RIDE_CACHE.set('wild:crys', crys('#8fd3f4', '#e8f8ff', '#4f8fc4')); RIDE_CACHE.set('wild:crysP', crys('#c49af0', '#f4e8ff', '#7e5cc0'));
  RIDE_CACHE.set('wild:mrock', mk(14, 9, g => { const R = ['....oooooo....', '..oolllbbboo..', '.olbbbbbbbbbo.', 'olbbbbbbbbbbdo', 'obbbbbbbbbbddo', 'obbbbbbbbbdddo', 'obbddbbbbddddo', '.oddddddddddo.', '..oooooooooo..'], P = { o:'#3f2631', b:'#7a7068', l:'#9a9088', d:'#5a5048' }; R.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); }));   // 坑道裡的灰色大石頭（不用外面那種土黃色石頭）
  RIDE_CACHE.set('wild:mcart', mk(22, 15, g => { const o = '#3f2631'; g.fillStyle = '#e8b84a'; g.fillRect(5, 1, 4, 3); g.fillStyle = '#8c8c98'; g.fillRect(9, 0, 5, 4); g.fillRect(14, 2, 3, 2); g.fillStyle = o; g.fillRect(1, 3, 20, 9); g.fillStyle = '#7d8692'; g.fillRect(3, 5, 16, 5); g.fillStyle = '#a9b3bf'; g.fillRect(3, 5, 16, 1); g.fillStyle = '#5f6872'; g.fillRect(3, 8, 16, 2); g.fillStyle = o; g.fillRect(3, 11, 6, 4); g.fillRect(13, 11, 6, 4); g.fillStyle = '#5a5a66'; g.fillRect(5, 12, 2, 2); g.fillRect(15, 12, 2, 2); })); }
function mineWall(z, c, x0, x1, yA, yB, f, now){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z], gy = RY1 + c * DH;   // 坑道：石塊牆＋木頭支架＋吊燈＋牆上的礦石
  { const W0 = monMix(T.wall[0], '#000000', f), sh = [monMix(T.wall[1], '#000000', f), monMix(T.wall[2], '#000000', f + .1), monMix(T.wall[0], '#ffffff', .06)];   // v19.75（開發者 17:12「下層的背景不像在礦坑裡」）：凹凸不平的岩壁（深淺一塊一塊）＋從天花板垂下的鐘乳石＋裂縫，不再是整齊的石磚
    for (let y = yA; y < yB; y += 4) for (let x = x0 - (x0 % 4); x < x1 + 14; x += 4) { const v = Math.sin(x / 19 + y / 11 + c) + Math.sin(x / 7.3 - y / 9 + z) * .7 + rnd(x * 3 + y * 7) * .6; if (v > 1.1) { ctx.fillStyle = sh[2]; ctx.fillRect(x, y, 5, 5); } else if (v < -1.1) { ctx.fillStyle = sh[1]; ctx.fillRect(x, y, 5, 5); } else if (v < -.4) { ctx.fillStyle = sh[0]; ctx.fillRect(x, y, 5, 5); } }
    ctx.fillStyle = monMix(W0, '#000000', .35); for (let i = 0; i < (x1 - x0) / 60; i++) { let x = Math.round(x0 + rnd(i * 17 + 9) * (x1 - x0)), y = Math.round(yA + 14 + rnd(i * 23 + 4) * (yB - yA - 34)); for (let k = 0; k < 9; k++) { ctx.fillRect(x, y, 2, 2); x += rnd(i + k * 5) > .5 ? 2 : -2; y += 2; } }   // 裂縫
    for (let x = x0, i = 0; x < x1 + 14; i++) { const w = 6 + Math.round(rnd(i * 31 + 2) * 8), h = 4 + Math.round(rnd(i * 13 + 7) * 12); ctx.fillStyle = '#2e2420'; ctx.beginPath(); ctx.moveTo(x, yA); ctx.lineTo(x + w, yA); ctx.lineTo(x + w / 2, yA + h + 2); ctx.fill(); ctx.fillStyle = sh[1]; ctx.beginPath(); ctx.moveTo(x + 2, yA); ctx.lineTo(x + w - 2, yA); ctx.lineTo(x + w / 2, yA + h); ctx.fill(); x += w + 4 + Math.round(rnd(i * 7 + 1) * 26); }   // 鐘乳石
    ctx.fillStyle = 'rgba(10,6,18,.22)'; ctx.fillRect(x0, yA, x1 - x0 + 14, 6); }
  for (let i = 0; i < (x1 - x0) / 40; i++) { const x = Math.round(x0 + 6 + rnd(i * 13 + 5) * (x1 - x0 - 12)), y = Math.round(yA + 10 + rnd(i * 7 + 3) * (yB - yA - 30)); ctx.fillStyle = c === 3 ? '#c49af0' : i % 3 ? '#8fd3f4' : '#e8b84a'; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); }
  const lad = [VINEX(z, c - 1), c < 3 ? VINEX(z, c) : -999], step = 112;
  for (let x = x0 + 70 + c * 30; x < x1 - 30; x += step) { if (lad.some(v => Math.abs(v - x - 24) < 44)) continue; const top = gy - 46, wo = '#8a5a34', o = '#2e1e18';
    ctx.fillStyle = o; ctx.fillRect(x - 1, top, 8, 47); ctx.fillRect(x + 43, top, 8, 47); ctx.fillRect(x - 4, top - 2, 58, 8); ctx.fillStyle = monMix(wo, '#000000', f * .6); ctx.fillRect(x + 1, top + 4, 4, 42); ctx.fillRect(x + 45, top + 4, 4, 42); ctx.fillRect(x - 2, top, 54, 4);
    const lx = x + 25, ly = top + 10; ctx.fillStyle = 'rgba(255,214,120,.16)'; ctx.beginPath(); ctx.arc(lx, ly, 13 + Math.sin(now / 300 + x) * 1, 0, 7); ctx.fill(); ctx.fillStyle = o; ctx.fillRect(lx, top + 6, 1, 3); ctx.fillRect(lx - 3, ly - 2, 7, 7); ctx.fillStyle = '#ffd86a'; ctx.fillRect(lx - 1, ly, 3, 3); } }
let ROPET = null;
function ropeTile(){ if (ROPET) return ROPET; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');   // v19.74：繩索一節（16 格，外框 2 格、兩股麻繩扭在一起、每節一個結）
  g.fillStyle = '#3f2631'; g.fillRect(4, 0, 8, 16); g.fillStyle = '#c9a26c'; g.fillRect(6, 0, 4, 16); g.fillStyle = '#9c7646';   // v19.74（開發者 16:58「繩索要邊匡兩格粗」）：外框左右各 2 格
  for (let y = 0; y < 16; y += 4) { g.fillRect(6, y, 2, 2); g.fillRect(8, y + 2, 2, 2); } g.fillStyle = '#e2c494'; for (let y = 1; y < 16; y += 4) g.fillRect(8, y, 1, 1);
  g.fillStyle = '#3f2631'; g.fillRect(2, 9, 12, 7); g.fillStyle = '#b48a56'; g.fillRect(4, 11, 8, 3); g.fillStyle = '#e2c494'; g.fillRect(5, 11, 2, 1); return ROPET = c; }
function drawStake(x, y){ ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 4, y - 14, 8, 15); ctx.fillRect(x - 5, y - 16, 10, 4); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x - 2, y - 12, 4, 11); ctx.fillStyle = '#c08a56'; ctx.fillRect(x - 2, y - 12, 1, 11); }   // 綁繩子的木樁
let VINET = null;
function vineTile(){ if (VINET) return VINET; const R = ['....aabcbbaa....', '..aaaabcbbaa....', '.aaaaabcbbaa....', 'aaadccbcbbaa....', 'aacccccbcbbaa...', 'aaacccabcbbaa...', '.aaaaaabcbbaa...', '..aaaaabcbbaa...', '.....aabcbbaa...', '.....aabcbbaaa..', '.....aabcbbaaaa.', '.....aabcbbdcaaa', '....aabcbbccccaa', '....aabcbbcccaaa', '....aabcbbaaaaa.', '....aabcbbaaaa..'], P = { a:'#3f2631', b:'#3c8c46', c:'#78be60', d:'#aadc82' };
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); return VINET = c; }
function drawUnder(z, now, L, R){ if (z === 3) mineArt(); const Z = ZONES[z], [xr0, , x1] = Z.rect0, x0 = z ? xr0 : xr0 - 12,   /* 草原從村子尾巴就接上（不留一段怪怪的空地） */ top = cellOpen(z), cur = cellOf(z);
  // v19.59（照定案草圖 02-03，程式 design-wip design/ui/k2/down.py）：每層＝後面一排樹＋腳下一排 Kenney 土塊（細路）；層和層之間是土牆（越深越暗、有小點和樹根）；還沒開的層照樣畫，只是沒有藤蔓
  const gl = c => RY1 + c * DH, rnd = i => ((i * 9301 + z * 49297 + 233) % 233280) / 233280;
  if (z === 0) { const yF = gl(0) - 2;   // v19.61（照草圖 02-05／aff.py）：草原入口＝天空、淡綠遠山、一條草地、腳下兩排土塊（寬的橘色路），下面接土
    ctx.save(); ctx.beginPath(); ctx.rect(x0, -2000, x1 - x0 + 14, yF + 2004); ctx.clip(); ctx.fillStyle = VC.sky1; ctx.fillRect(x0, -2000, x1 - x0 + 14, yF + 2004);
    ctx.fillStyle = '#aac896'; ctx.beginPath(); ctx.moveTo(x0, yF); for (let x = x0 - (x0 % 26), i = Math.floor(x0 / 26); x <= x1 + 40; x += 26, i++) ctx.lineTo(x, gl(0) - 50 - Math.round(Math.sin(i * .9) * 5 + Math.sin(i * .37 + 1) * 7)); ctx.lineTo(x1 + 40, yF); ctx.fill();
    ctx.fillStyle = '#96c46e'; ctx.fillRect(x0, gl(0) - 20, x1 - x0 + 14, 20); ctx.restore();
    const ft = rideCanvas('frT', 'wild'), fm = rideCanvas('frM', 'wild'); for (let x = x0; x < x1 + 14; x += 16) { const w = Math.min(16, x1 + 14 - x); ctx.drawImage(ft, 0, 0, w, 16, x, gl(0) - 2, w, 16); ctx.drawImage(fm, 0, 0, w, 16, x, gl(0) + 14, w, 16); }
    ctx.fillStyle = WC.ol; ctx.fillRect(x0, gl(0) + 30, x1 - x0 + 14, 2);
    { const F = BFRONT.gate, im = BFIMG.gate; if (F && im && im.complete) ctx.drawImage(im, Math.round(ENTX() - F[0] / 2), gl(0) - 1 - F[1]); } }   // v19.63：草原這頭也立著村口大門（走進去回村子）
  if (z >= 1) { const GB = ['', '#76a076', '#d9bd86', '#6e6458', '#86b4c4', '#dfe8ef', '#4e3f5a'][z], yT = 92, yF = gl(0) - 2;   // v19.59（照草圖 02-03 森林入口）：路線的地面那層也是細路——後面遠景、一排樹，腳下一排土塊（草原地面照 02-05 留寬路）
    const T = ZT[z];
    ctx.save(); ctx.beginPath(); ctx.rect(x0, -2000, x1 - x0 + 14, yF + 2004); ctx.clip(); ctx.fillStyle = T ? T.sky : VC.sky1; ctx.fillRect(x0, -2000, x1 - x0 + 14, 2100); ctx.fillStyle = T ? T.far : '#76a076'; ctx.beginPath(); ctx.moveTo(x0, 100); for (let x = x0 - (x0 % 22), i = Math.floor(x0 / 22); x <= x1 + 36; x += 22, i++) ctx.lineTo(x, 70 - Math.round(Math.sin(i * .9) * 4 + Math.sin(i * .37 + 1) * 6)); ctx.lineTo(x1 + 36, 100); ctx.fill(); ctx.fillStyle = T ? T.gb : GB; ctx.fillRect(x0, yT, x1 - x0 + 14, yF + 4 - yT); if (T) { ctx.fillStyle = T.far2; ctx.beginPath(); ctx.moveTo(x0, yT + 6); for (let x = x0; x <= x1 + 20; x += 18) ctx.lineTo(x, yT - 6 - Math.round(Math.sin(x / 41) * 6 + Math.sin(x / 17) * 2)); ctx.lineTo(x1 + 20, yT + 6); ctx.fill(); }
    if (T && T.jag) { ctx.fillStyle = T.far2; ctx.beginPath(); ctx.moveTo(x0, yF); for (let x = x0 - (x0 % 14), i = Math.floor(x0 / 14); x <= x1 + 28; x += 14, i++) ctx.lineTo(x, 66 + (i % 2 ? 14 : 0) - Math.round(Math.sin(i * .5) * 10 + rnd(i) * 8)); ctx.lineTo(x1 + 28, yF); ctx.fill();   /* 礦坑：一整面尖尖的灰色岩山 */
      ctx.fillStyle = monMix(T.far2, '#000000', .12); for (let x = x0, i = 0; x < x1 + 14; x += 9, i++) ctx.fillRect(x, 84 + (i * 7) % 24, 5, 2);
      /* v19.75（開發者 17:05「也不要礦坑洞」）：山腳不放礦坑口 */ }   /* 荒地：近一點的沙丘 */   /* 蓋掉原本密密的樹，重畫天空和遠山 */
    if (z >= 3 && !T) { ctx.translate(0, yF - 118); try { drawZoneBack(z, x0, x1, 'day'); } catch (e) {} ctx.translate(0, 118 - yF); }
    const TS = WTREE[z] || WTREE[1], pk0 = Object.keys(KZ).find(k => KZ[k] === z), EXS = (EXITS[pk0] || []).map(k => exitX(pk0, k));   /* v19.74：岔路後面空出來，不放仙人掌石頭；v19.75 礦坑入口那層整排不放（開發者 17:04「礦坑第一層不要裝飾物」） */
    for (let x = x0 - 4, i = 0; x < x1 + 14 && !(T && T.mine); x += 12, i++) { const t = wDark(TS[Math.floor(rnd(i * 7 + 5) * TS.length)], .15); if (EXS.some(e => x + t.width > e - 22 && x < e + 66)) continue; ctx.drawImage(t, Math.round(x), gl(0) + (ZT[z] ? -1 : 2) - t.height); }
    ctx.restore(); }
  if (z && ZT[z]) themeFloor(ZT[z], x0, x1 + 14, gl(0) - 2, 0);
  else if (z) { const ft = wDark('frT', .05); for (let x = x0; x < x1 + 14; x += 16) ctx.drawImage(ft, x, gl(0) - 2, Math.min(16, x1 + 14 - x), 16); ctx.fillStyle = WC.ol; ctx.fillRect(x0, gl(0) + 14, x1 - x0 + 14, 2); }   // 地面那層腳下也是一排土塊（草圖 02-03）
  for (let c = 1; c <= 3; c++) { const T = ZT[z], yA = gl(c - 1) + (c === 1 && !z ? 32 : 14), yB = gl(c) + 2, col = monMix(T ? T.wall[0] : '#5c4232', '#000000', .13 * c);
    ctx.fillStyle = col; ctx.fillRect(x0, yA, x1 - x0 + 14, yB - yA);
    if (T && T.mine) mineWall(z, c, x0, x1, yA, yB, .13 * c, now); else if (T) for (let k = 1; k < 3; k++) { ctx.fillStyle = monMix(T.wall[k], '#000000', .13 * c); for (let x = x0; x < x1 + 14; x += 4) ctx.fillRect(x, Math.round(yA + 8 + k * 9 + Math.sin(x / 23 + k) * 2), 4, 4); }   // 荒地：橫的岩層
    for (let i = 0; i < (T && T.mine ? 0 : (x1 - x0) / 7); i++) { const x = x0 + rnd(i * 3 + c) * (x1 - x0 + 10), y = yA + 16 + rnd(i * 5 + c * 7) * Math.max(4, yB - yA - 20); ctx.fillStyle = monMix(col, '#000000', .15); ctx.fillRect(Math.round(x), Math.round(y), 3, 1); }   // 土裡的小點
    if (!T) { ctx.fillStyle = '#60422c'; } for (let i = 0; i < (T ? 0 : (x1 - x0) / 55); i++) { const x = Math.round(x0 + 4 + rnd(i * 11 + c) * (x1 - x0 - 8)); for (let k = 0; k < 12; k++) ctx.fillRect(x + Math.round((rnd(i + k) - .5) * 2 * (k / 12)), yA + 14 + k, 1, 1); }   // 樹根
    const LK = WLAY[z] && WLAY[z][c], TS = LK ? LK[0] : (WTREE[z] || WTREE[1]), stp = LK ? LK[1] : c < 2 ? 12 : 16; for (let x = x0 - 4, i = 0; x < x1 + 14; x += stp, i++) { const t = wDark(TS[Math.floor(rnd(i * 7 + c * 13) * TS.length)], .18 * c + .15); ctx.drawImage(t, Math.round(x), (T ? gl(c) - 1 : yB) - t.height); }   // 後面一排樹（越深越暗）
    if (T && T.mine && c < 3) { const mc = wDark('mcart', .12 * c); ctx.drawImage(mc, Math.round(x0 + 150 + c * 140), gl(c) - mc.height); }   // 坑道裡停一台礦車
    if (T) themeFloor(T, x0, x1 + 14, gl(c) - 2, .14 * c + .1); else { const tt = wDark('sT', .14 * c + .1); for (let x = x0; x < x1 + 14; x += 16) ctx.drawImage(tt, x, gl(c) - 2, Math.min(16, x1 + 14 - x), 16); }   // 腳下的土塊（有自己顏色的地區照地區畫）
    ctx.fillStyle = WC.ol; ctx.fillRect(x0, gl(c) + 14, x1 - x0 + 14, 2); }   // 土塊下緣（下一層的天花板邊）
  // 藤蔓：開了的才長；剛開的從土裡慢慢長出來（v19.59 照草圖 02-03：Kenney 風格 16 格一節、從這層的土塊垂到下一層，洞口兩邊各一叢草）
  for (let c = 0; c < 3; c++) { const vx = VINEX(z, c), ya = gl(c) - 2, yb = gl(c + 1) - 2;
    if (c + 1 > top) { ctx.fillStyle = '#2a1a12'; ctx.fillRect(vx - 6, gl(c) - 1, 12, 4); continue; }
    const g = S.vineGrow && S.vineGrow.z === z && S.vineGrow.c === c + 1 ? clamp((now - S.vineGrow.t) / 3500, 0, 1) : 1, yl = Math.round(ya + (yb - ya) * g), rope = ZT[z] && ZT[z].rope, lad = ZT[z] && ZT[z].ladder, VT = rope ? ropeTile() : lad ? ladderTile() : vineTile();
    for (let y = ya; y < yl; y += 16) ctx.drawImage(VT, 0, 0, 16, Math.min(16, yl - y), vx - 8, y, 16, Math.min(16, yl - y));
    if (g >= 1 && rope) { drawStake(vx - 9, gl(c) - 1); drawStake(vx + 9, gl(c) - 1); ctx.fillStyle = '#3f2631'; ctx.fillRect(vx - 9, gl(c) - 12, 18, 6); ctx.fillStyle = '#c9a26c'; ctx.fillRect(vx - 7, gl(c) - 10, 14, 2); }   // 兩根木樁、中間綁一條橫繩，繩索從這裡垂下去
    else if (g >= 1 && lad) { ctx.fillStyle = '#3f2631'; ctx.fillRect(vx - 8, gl(c) - 13, 6, 13); ctx.fillRect(vx + 2, gl(c) - 13, 6, 13); ctx.fillRect(vx - 2, gl(c) - 9, 4, 6); ctx.fillStyle = '#a8763e'; ctx.fillRect(vx - 6, gl(c) - 11, 2, 11); ctx.fillRect(vx + 4, gl(c) - 11, 2, 11); ctx.fillRect(vx - 2, gl(c) - 7, 4, 2); }   // 木梯頂端露出地面
    else if (g >= 1) { const bc = rideCanvas(ZT[z] ? ZT[z].bush : 'bush', 'wild'); ctx.drawImage(bc, vx - 8 - 14, gl(c) - 14); ctx.drawImage(bc, vx - 8 + 16, gl(c) - 14); }
    else if (Math.floor(now / 150) % 2) { ctx.fillStyle = '#fff6c8'; ctx.fillRect(vx - 1, yl - 2, 2, 2); } }
  // 入口那層最左邊：據點＋安全點（草藥田＋低柵欄）
  const gb = gl(0) + 1, put = (nm, x) => { const F = BFRONT[nm], im = BFIMG[nm]; if (F && im && im.complete) ctx.drawImage(im, Math.round(x), gb - F[1]); return F ? F[0] : 0; };
  // v19.60（開發者 14:30「農田也不一樣」→ 照草圖 02-03／down.py）：安全點＝平地上一塊翻過的土、一排小芽、前面一道 Kenney 低柵欄（不再用有木框的菜園圖）
  const gath = x => { const sf = S.safe && S.safe[z], n = sf ? sf.w || 0 : 0, pool = (S.npcs || []).filter(p => p.alive !== false && !p.shop); if (!n || !pool.length) return;   // v19.67：雇了採集工，他們就在草藥田裡（背景人物，不掛名字）
    for (let i = 0; i < n; i++) { const p = pool[(z * 3 + i) % pool.length]; try { ctx.save(); ctx.translate(Math.round(x + 18 + i * 22), gb - 4); drawSprite(ctx, p, 0, 0, false, now + i * 300, { moving:false, left:i % 2 === 1, noEmo:true }); ctx.restore(); } catch (e) { ctx.restore(); } } };
  const herb = x => { const sp = rideCanvas('sprout', 'wild'), fc = rideCanvas('fence', 'wild'); ctx.fillStyle = '#966e46'; ctx.fillRect(Math.round(x), gb - 4, 78, 6); for (let k = 0; k < 6; k++) ctx.drawImage(sp, Math.round(x + 2 + k * 12), gb - 2 - sp.height); gath(x); ctx.drawImage(fc, Math.round(x - 1), gb + 2 - fc.height); };   /* 採集工在柵欄後面 */
  if (x0 < R && x0 + 300 > L) { let x = x0 + 2; if (OUTPOST[z]) x += put(OUTPOST[z], x) + 8; herb(z ? x : ENTX() + 70); }   /* v19.64（開發者 15:49 選甲）：草原的安全點放在大門和岔路中間 */   /* 草原入口照草圖 02-05 不放草藥田 */
  { const pk = Object.keys(KZ).find(k => KZ[k] === z); if (z && EXITS[pk]) EXITS[pk].forEach(k => drawExit(exitX(pk, k), gl(0) - 1, KNM[k], ZT[z] && ZT[z].path, ZT[z] && ZT[z].bush)); }   // v19.72：這區入口那層最右端的出口
  if (z === 0) Object.keys(FORKK).forEach(k => { const x = Math.round(forkX(k)), G0 = gl(0) - 1, x1 = x + 40, y1 = G0 - 34, bc = rideCanvas('bush', 'wild'), sg = rideCanvas('sign', 'wild');   // v19.62（開發者 15:29「岔路要直接從大路往右邊分出去」，草圖 草圖_草原岔路往右分）：從大路上緣往右上斜著伸向遠處、越遠越窄；盡頭兩邊各一叢草；木牌立在岔口左邊
    ctx.fillStyle = '#c49c68'; ctx.beginPath(); ctx.moveTo(x - 6, G0); ctx.lineTo(x + 14, G0); ctx.lineTo(x1 + 3, y1); ctx.lineTo(x1 - 2, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = WC.ol; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 6, G0); ctx.lineTo(x1 - 2, y1); ctx.moveTo(x + 14, G0); ctx.lineTo(x1 + 3, y1); ctx.stroke();
    ctx.drawImage(sg, x - 20, G0 + 2 - sg.height);   // v19.74（開發者 16:54「岔路旁不要有裝飾物」）：盡頭兩叢草拿掉
    nameTag(ctx, '往' + FORK_N[k], x1, y1 - 6, 'npc'); }); }
// ---------- v19.16 據點（A3-4）：過夜、小攤（貴兩成）、委託板 ----------
const postZ = h => { if (h && h.act === 'post') return h.postZ || 0; const m = h && h.act === 'mission' && h.mission; return m && m.z >= 1 && OUTPOST[m.z] ? m.z : 0; };
const postSleep = h => { if (!postZ(h)) return false; const hr = hourOf(); return (h.act === 'post' ? hr >= 19.5 : mPhase(h) === 'camp' && hr >= 21) || hr < 6.5; };   // 晚上進據點睡
// v19.18：打怪收工時住據點——王都以後的路線一律住；森林、荒地只有太累（體力不到 30）或血不到四成才住；住一晚 8 金（他自己付）
function postStayOk(h){ const z = h.zone; if (!(z >= 1 && OUTPOST[z])) return false; return z >= 3 || h.sta < 30 || h.hp < .45; }
function postStay(h){ const z = h.zone, [x, y] = campPos(z); h.act = 'post'; h.postZ = z; h.postD = S.day; h.target = null; h.fighting = false; h.tx = x + 9; h.ty = y + 1;
  const fee = Math.min(8, h.wallet); h.wallet -= fee;
  if (!offline) say(pickS(z >= 3 ? [`今晚住${OUTPOST_N[z]}，明天直接從這裡出發`, `回村太遠了，在${OUTPOST_N[z]}睡一晚`] : [`走不動了……今晚住${OUTPOST_N[z]}`, `腳在抖，先在${OUTPOST_N[z]}睡一晚，明天再回去`])); }
function postStall(h){ const z = postZ(h); if (!z) return; let n = 0, g = 0;
  const buy = (f, want, pr) => { pr = Math.round(pr * 1.2); while ((h[f] || 0) < want && h.wallet >= pr * 1.5) { h.wallet -= pr; h[f] = (h[f] || 0) + 1; n++; g += pr; } };
  buy('pots', 3, potP()); buy('staPots', 2, staPotP()); if (typeof skMinCost !== 'function' || skMinCost(h)) buy('mpPots', 1, mpPotP());
  if (n) { ev('', '據點', `${h.name}在${OUTPOST_N[z]}的小攤補了 ${n} 瓶藥水（${fmt(g)} 金，比村子貴兩成）`); } }
// 委託板：每條開了的路線（有據點的）2 件小委託，跟公會委託一起換新；抽成照公會委託
const POST_N = [[], ['清掉小屋旁的毒蘑菇', '幫獵人趕走哥布林', '護送獵人到林子裡'], ['綠洲水邊的蠍子', '護送商人穿過沙丘', '清掉營地外的沙蟲'], ['礦工營地的骷髏', '護送礦車到下一層', '清掉坑道口的石魔像'],
  ['漁港碼頭的螃蟹', '護送漁夫到暗礁', '清掉岸邊的魚人'], ['山屋門口的冰狼', '護送登山客上山', '清掉步道上的雪怪'], ['堡壘外的黑騎士', '護送補給到前線', '清掉城牆下的暗黑法師']];
function postOffers(){ const rk = 1 + rkx() * .25;
  for (let z = 1; z <= Math.min(6, topZ()); z++) { if (!zoneOpen(z) || !OUTPOST[z]) continue; const Z = ZONES[z], L = POST_N[z].slice().sort(() => Math.random() - .5);
    for (let j = 0; j < 2; j++) { const k = rand(.75, 1.1); S.offers.push({ id:S.day * 10 + 5 + z / 10 + j / 100, z, n:L[j], D:Math.max(1, Math.round(Z.D * k)), days:ri(1, 2), reward:Math.round(qRew(z) * Z.gold * 12 * k * ri(2, 3) / 2 * rk), post:z }); } } }
// ---------- 小地圖＝換地方小卡（K2-3、K4-1a）：上面選路線，下面那條路線一層一層錯開、藤蔓連起來；點一層看詳細 ----------
let MAPZ = null;
function cellCard(mode){ const h = H(); if (MAPZ == null) MAPZ = h.act === 'hunt' && h.zone >= 0 ? h.zone : h.act === 'mission' && h.mission && h.mission.z >= 0 ? h.mission.z : 0;
  const z = MAPZ, top = cellOpen(z), here = (h.act === 'hunt' && h.zone === z) || (h.act === 'mission' && h.mission && h.mission.z === z) ? cellOf(z) : -1;
  const tabs = ZONES.map((Z, i) => `<button class="pb mzt${i === z ? ' g' : ''}${zoneOpen(i) ? '' : ' gy'}" data-mz="${i}">${Z.n}</button>`).join('');
  // v19.68（照定案草圖 02-06 甲、02-05 三）：一層一層往右下錯開（樓梯狀）、中間用藤蔓小芽連起來；字靠左：第一行名字（勇者那層右邊放他的小頭）、第二行一句狀態；
  //   勇者那層金色、開了的白色、下一層（還沒開）米色、更下面灰色只寫「？」；還沒開的那層上面不畫藤蔓
  const vimg = (() => { try { return vineTile().toDataURL(); } catch (e) { return ''; } })(), face = `<span class="mzf">${typeof pimg === 'function' ? pimg(h) : ''}</span>`;
  const rows = [0, 1, 2, 3].map(c => { const open = c <= top && zoneOpen(z), d = danger(ratio(h, cellD(z, c))), isH = c === here, nx = !open && c === top + 1;
    const st = mode === 'go'
      ? (isH ? '現在在這裡' : open ? (c === 0 ? '安全' + (z ? '・據點' : '') + '・採集' : `${d.n}・建議戰力 ${fmt(Math.round(cellD(z, c)))}`) + (c === 3 ? '・精英怪出沒' : '') : nx ? `再打倒 ${Math.max(0, CELL_NEED - cellKills(z, c - 1))} 隻開放` : '？')
      : [isH ? `${esc(h.name)}在這` : null, open ? (c === 0 ? '安全' + (z ? '・據點' : '') + '・採集' : `${d.n}・建議戰力 ${fmt(Math.round(cellD(z, c)))}`) : nx ? `再打倒 ${Math.max(0, CELL_NEED - cellKills(z, c - 1))} 隻開放` : '？'].filter(Boolean).join('・');
    const cls = isH ? ' g' : open ? '' : nx ? ' nx' : ' gy', link = c ? `<div class="mzv2" style="margin-left:${10 + (c - 1) * 14}px">${c <= top && vimg ? `<img src="${vimg}" alt="">` : ''}</div>` : '';
    return `${link}<button class="pb mzr2${cls}${mode === 'go' ? ' go' : ''}" data-mc="${c}" style="margin-left:${c * 14}px;width:calc(100% - ${c * 14}px)">
      <span class="mzn">${CELL_N[z][c]}</span><small>${st}</small>${isH ? face : ''}</button>`; }).join('');
  if (mode === 'go') { openPop(`<div class="mzgo">換地方：一層一層往下排（叫${esc(h.name)}去哪一層）</div>${rows}`, '換地方', '往上'); $('mBox').classList.add('gosheet'); }
  else { openPop(`<div class="mzts">${tabs}</div>${zoneOpen(z) ? rows : `<div class="f14 mu" style="text-align:center">${ZONES[z].n}還沒開放</div>`}<div class="mzhint">點一層看詳細：怪、素材、據點、安全點<br>沒開的路線是灰的；開了的路線點了換到那條</div>`, '小地圖', '往上'); $('mBox').classList.remove('gosheet'); }
  { const ok = $('popOk'); if (ok) ok.style.display = 'none'; }   // 草圖只有右上的 ✕
  $('mBox').querySelectorAll('[data-mz]').forEach(b => b.onclick = () => { MAPZ = +b.dataset.mz; cellCard(mode); });
  $('mBox').querySelectorAll('[data-mc]').forEach(b => b.onclick = () => { const c = +b.dataset.mc; if (c > top || !zoneOpen(z)) { toast('還沒開'); return; }
    if (mode !== 'go') { layerCard(z, c); return; }   // v19.25（K4-5a）：點一層跳小卡
    cellGo(z, c); });
  { const mb = $('mBox').querySelector('.mbd'), dx = document.createElement('button'); dx.className = 'pb mzdex'; dx.textContent = `看${ZONES[z].n}的怪物圖鑑`; dx.onclick = () => dexCard(z); if (mb && zoneOpen(z) && mode !== 'go') mb.insertBefore(dx, $('popOk')); }
  $('popX').onclick = () => { MAPZ = null; $('mBox').classList.remove('gosheet'); closeMission(); }; }
function cellGo(z, c){ const h = H(); {
    S.pinCell = { z, c, day:S.day }; closeMission(); MAPZ = null;
    if (h.act === 'hunt') { startHunt(z); say(h.zone === z && h.cell === c ? `好，我去${CELL_N[z][c]}` : `……我還是先在${CELL_N[z][h.cell || 0]}`); }
    else say(`好，下次去${CELL_N[z][c]}`); renderAll(); } }
// v19.25（K4-5a 小地圖與怪物圖鑑）：怪的小圖、一層的小卡、圖鑑、一種怪的小卡
const MONPIC = {};
function monPic(z, j, el, px = 40){ const key = 'z' + z + (el ? 'e' : 'acbd'[j]), k2 = key + px; if (!MONPIC[k2]) { try { const cv = monCanvas(ART.mon[key] ? key : 'z0a', 'idle', 0); MONPIC[k2] = cv.toDataURL(); } catch (e) { MONPIC[k2] = ''; } }
  return MONPIC[k2] ? `<img src="${MONPIC[k2]}" height="${px}" style="image-rendering:pixelated;max-width:${px * 1.4}px" alt="">` : IC('危險', 2); }
const monJ = (z, i) => Math.max(0, MON_NAMES[z].indexOf(MON2[z][i][0]));   // MON2 的順序 → 圖鑑（MON_NAMES）的順序
const dexN = (z, j) => (S.dex || {})[z + '_' + j] || 0;
function smallCard(html){ const o = document.createElement('div'); o.className = 'mzcard'; o.innerHTML = `<div class="pb ofc mzc">${html}<button class="pb mzx" aria-label="關閉">✕</button></div>`;
  o.onclick = e => { if (e.target === o || e.target.classList.contains('mzx')) o.remove(); }; $('mBox').appendChild(o); return o; }
function layerCard(z, c){ const h = H(), D = cellD(z, c), d = danger(ratio(h, D)), top = cellOpen(z);
  const ms = MON2[z].map((r, i) => [i, CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i]]).filter(x => x[1] > 0).map(x => x[0]);
  const what = [c === 0 && z ? '據點、安全點' : '', '採集點', c < 3 ? (c + 1 <= top ? `往下 ${CELL_N[z][c + 1]} 已開` : `往下：還要打倒 ${Math.max(0, CELL_NEED - cellKills(z, c))} 隻`) : '精英怪' + (z === 2 ? '、骸骨魔王' : z === 6 ? '、深淵魔王' : '')].filter(Boolean).join('・');
  const nq = (S.offers || []).filter(o => o.z === z).length;
  const o = smallCard(`<b class="f18 mzh">${esc(CELL_N[z][c])}</b><div class="pb ofc mtb"><div><span>難度</span><b>${d.n}（戰力 ${fmt(Math.round(power(h)))}／建議 ${fmt(Math.round(D))}）</b></div><div><span>有什麼</span><b>${what}</b></div><div><span>委託</span><b>${nq ? `${nq} 件在${ZONES[z].n}` : '沒有'}</b></div></div>
    <div class="f14 mu" style="text-align:center">這層的怪</div><div class="mzml">${ms.map(i => { const j = monJ(z, i), n = dexN(z, j); return `<button class="pb ns mzm" data-dm="${j}">${n ? monPic(z, j) : '<b class="f22 mu">？</b>'}<b class="f14">${n ? MON_NAMES[z][j] : '？？？'}</b><small>打倒 ${fmt(n)} 隻</small></button>`; }).join('')}</div>
    <div class="mzbt"><button class="pb au" data-go="1">叫${esc(h.name)}去這層</button><button class="pb" data-dx="1">看${ZONES[z].n}的圖鑑</button></div>`);
  o.querySelector('[data-go]').onclick = () => cellGo(z, c); o.querySelector('[data-dx]').onclick = () => { o.remove(); dexCard(z); };
  o.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => monCard(z, +b.dataset.dm)); }
function dexCard(z){ const L = [0, 1, 2, 3].map(j => [j, dexN(z, j)]), en = (S.dex || {})[z + '_e'] || 0, seen = L.filter(x => x[1]).length + (en ? 1 : 0);
  const where = j => { const i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]); return [0, 1, 2, 3].filter(c => i >= 0 && CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i] > 0).map(c => CELL_N[z][c]).join('、'); };
  const o = smallCard(`<b class="f18 mzh dexh">怪物圖鑑</b><div class="mzts">${ZONES.map((Z, i) => `<button class="pb mzt${i === z ? ' g' : ''}${zoneOpen(i) ? '' : ' gy'}" data-dz="${i}">${Z.n}</button>`).join('')}</div>
    <div class="pb ns mzsum">${ZONES[z].n}：見過 ${seen}／5 種・紅框＝強敵</div><div class="mzdg">${L.map(([j, n]) => { const i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]);
      return `<button class="pb ns mzd${n ? '' : ' no'}" data-dm="${j}"><span class="mzdi">${n ? monPic(z, j) : '<b class="f22">？</b>'}</span><span class="mzdt"><b class="f14">${n ? MON_NAMES[z][j] : '？？？'}</b><small>${n ? `打倒 ${fmt(n)} 隻` : '還沒見過'}</small>${n && i >= 0 && typeof matImgTag === 'function' ? matImgTag(z + '_' + i, 20) : ''}</span><small class="mzdw">出沒：${where(j)}</small></button>`; }).join('')}
      <button class="pb ns mzd el${en ? '' : ' no'}" data-de="1"><span class="mzdi">${en ? monPic(z, 0, true) : '<b class="f22">？</b>'}</span><span class="mzdt"><b class="f14">${en ? ELITE_N[z] : '？？？'}</b><small>${en ? `打倒 ${fmt(en)} 隻` : '還沒見過'}</small></span><small class="mzdw">出沒：${CELL_N[z][3]}</small></button></div>`);
  o.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => { if (!zoneOpen(+b.dataset.dz)) { toast('還沒開'); return; } o.remove(); dexCard(+b.dataset.dz); });
  o.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => { if (!dexN(z, +b.dataset.dm)) { toast('還沒見過'); return; } monCard(z, +b.dataset.dm); }); }
function monCard(z, j){ const h = H(), i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]), n = dexN(z, j), k = z + '_' + i;
  const where = [0, 1, 2, 3].filter(c => i >= 0 && CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i] > 0).map(c => CELL_N[z][c]).join('、');
  smallCard(`<b class="f18 mzh">${esc(MON_NAMES[z][j])}</b><div class="mzmb"><span class="pb ns mzbig">${monPic(z, j, false, 72)}</span><div><b class="f16">${esc(h.name)}打倒 ${fmt(n)} 隻</b>${n >= 100 ? '<small class="cg">熟練：這區經驗、金幣 +10%</small>' : `<small class="mu">打滿 100 隻會熟練</small>`}</div></div>
    <div class="pb ofc mtb"><div><span>出沒</span><b>${where}</b></div><div><span>常掉</span><b>${i >= 0 && typeof matName === 'function' ? matName(k) : '？'}</b></div><div><span>少見</span><b>${i >= 0 && typeof matName === 'function' ? (() => { try { return matName('r' + k); } catch (e) { return '？'; } })() : '？'}</b></div><div><span>強敵版</span><b>${ELITE_N[z]}（${CELL_N[z][3]}）</b></div></div>`); }
// ---------- v19.5（E1-1b）採集：每格路邊的礦石、草叢；平常打怪途中順便採，採集日一整天只採（約 15 個） ----------
function gatherOne(h){ const z = h.zone, c = h.cell || 0; if (z == null || z < 0) return; const herb = chance([.8, .6, .3, .2][c]);
  gainMat(h, 'g' + z + '_' + (herb ? 1 : 0), 1, { x:h.x, y:h.y - 6 }); h.gatherT = performance.now(); }
function gatherDayStep(h){ h.target = null; h.fighting = false; const hr = hourOf(); if (hr < 7.5 || hr > 17.5) return;
  if (!h.gNext) h.gNext = hr + .3; if (hr < h.gNext) return; h.gNext = hr + .65;
  const R = ZONES[h.zone].rect; h.tx = rand(R[0] + 20, R[2] - 20); h.ty = rand(R[1] + 6, R[3] - 6); gatherOne(h); }
