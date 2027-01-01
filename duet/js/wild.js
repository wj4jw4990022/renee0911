// §A2 §A2-寬 §A2-2 §A2-3 §A2-4 §任-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · wild.js：v19.4 野外每區 4 格、越深越往下爬藤蔓（K2-3 12/4 14:17 定，草圖 design-wip design/ui/k2/草圖_K2-3_野外越深越往下.png）
// 每格一層：入口那層在路上（據點、安全點、弱的怪），往下爬藤蔓到下一格；還沒開放的格子藤蔓不長，打倒夠多隻後藤蔓從土裡長出來
'use strict';
const VINE_GAP = 120, VINE_GAP0 = 44, RUN_K = 80 / 120;   // §A2-寬：上下兩條藤蔓錯開幾格、原本幾格；跑向 120 格外的怪那段時鐘放慢幾倍（原本怪離他 80）
// §A2-寬（方絢 1/1 選甲）：野外走路時時鐘要放慢幾倍（1＝不放慢）。他照樣用 50 走，只有時鐘慢，多出來的路剛好不多花遊戲時間
//   兩條藤蔓中間橫走：44/120；草原打怪、討伐委託跑向下一隻：80/120；其他照那一區加寬的比例（安全區右邊那段 舊長÷新長，map.js wideK；安全區裡不放慢）
//   站著、爬藤蔓、坐車、傳送、路上停下來講話、站定打一群怪、受傷喘氣時不算
//   他的腳步是跟著遊戲時鐘算的，時鐘放慢幾倍、腳步就除回幾倍（main.js simulate），畫面上才一樣是 50
function wideSlow(h, now){
  if (!h || offline || heroMap(h) !== 'wild' || heroHidden(h) || (S.road && !S.road.done)) return 1;
  const L = h.leg; if (L && (L.stop > now || L.mode === 'tele' || (L.mode === 'coach' && h.x >= COACH_A() - 2 && h.x <= COACH_B() + 2))) return 1;
  if (Math.hypot(h.tx - h.x, h.ty - h.y) <= 1 || (typeof pkHold === 'function' && pkHold(h)) || (h.hw && hwPause(now))) return 1;
  const w = h._wayX, gx = w != null ? w : h.tx; if (Math.abs(gx - h.x) <= 1.5) return 1;
  const z = routeOf(h.x); if (z < 0) return 1; const c = layY(h.y);
  if (w != null && c >= 1 && c <= 2) { const a = VINEX(z, c - 1), b = VINEX(z, c); if ((Math.abs(w - a) < 2 || Math.abs(w - b) < 2) && h.x >= Math.min(a, b) - 2 && h.x <= Math.max(a, b) + 2) return VINE_GAP0 / VINE_GAP; }
  const k = h.x < wideLead(z) ? 1 : wideK(z);
  if (!z && h.act === 'hunt' && h.target && h.target.fresh) return Math.min(RUN_K, k);
  if (h.act === 'mission' && typeof SCN !== 'undefined' && SCN && !SCN.off && SCN.t === 'slay' && SCN.tg && !SCN.tg.kt) return Math.min(RUN_K, k);
  return k; }
const wideNow = () => { const h = typeof H === 'function' && S && H(); return h ? wideSlow(h, performance.now()) : 1; };   // §A2-寬：現在時鐘被放慢幾倍；跟著時鐘動的怪、篷車，腳步也要除回去，畫面上才不會變慢動作
const VINEX = (z, c) => { const R = ZONES[z].rect0; { const b = !z ? R[2] - 198 : R[2] - 130; return c % 2 ? b - VINE_GAP : b; }   /* §A2-寬（方絢 1/1 選「錯開 120 格」）：上下兩條左右錯開 120（原本 44）；草原那條跟著加寬往右挪，離右邊一樣遠 */ };   // 12/9「繩索不要一直線的下來，稍微的交錯」：繩子都在同一側，單數層往左錯開；草原往下的藤蔓在草藥田和岔路中間
const WROAD = () => RY1 - 20;   // v20.78（開發者 12/7「野外第一層改成一個走道；大門、房屋、農田要在道路後方」）：第一層的道路上緣（道路 128～146，他和怪走在 134～144），後面的東西底部都貼這條線
const layY = y => clamp(Math.floor((y - RY0 + 30) / DH), 0, 3);
const routeOf = x => ZONES.findIndex(Z => Z.rect0 && x >= Z.rect0[0] - 8 && x <= Z.rect0[2] + 14);
// 勇者往下一層、往上一層：先走到藤蔓那裡，再沿藤蔓爬
function wildWay(h){ if (S.road && !S.road.done && h === S.hero && h.leg) return [h.x, h.y];   /* §I5-2：正在去王都的路上（horse.js） */ return upWay(h) || gateWay(h) || layWay(h) || forkWay(h) || farWay(h); }
// v21.90（開發者 12/14「再試跑一次走路時間的問題」）：接任務去下一區的下面幾層時，他在上面的路上朝著地底的目標斜斜走，越靠近目標那個左右位置就越走越慢（白白多花兩、三個小時）→ 還沒到那一區就先沿著路往前走，到了再找繩子下去
function farWay(h){ if ((h.leg && h.leg.mode === 'tele') || layY(h.y) !== 0 || layY(h.ty) === 0) return null; const zt = routeOf(h.tx);
  if (zt < 0 || zt === routeOf(h.x) || Math.abs(h.x - h.tx) <= 1.5) return null; return [h.tx, laneY(h)]; }
// v20.83（開發者 12/7「從繩索要走到路口的時候，應該先爬上平地，再移動」）：腳不在這層的路面上（剛爬完繩子、還在土裡）時，不管要去哪，先直直上下到路面
function upWay(h){ if ((h.leg && h.leg.mode === 'tele') || routeOf(h.x) < 0) return null; const Lh = layY(h.y), y0 = WY0 + Lh * DH, y1 = WY1 + Lh * DH;
  if (h.y > y1 + 1.5 || h.y < y0 - 1.5) { const Lt = routeOf(h.tx) === routeOf(h.x) ? layY(h.ty) : 0; if (Lt === Lh) return [h.x, clamp(h.y, y0, y1)]; }   /* 還要往別層爬的，交給 layWay 繼續爬 */
  return null; }
// v19.63 楓之谷式換場景：村口大門是傳送門——要出村：一過村口就從草原那頭的大門出來；要回村：先走到草原大門，再從村口出來
const ENTX = () => ZONES[0].rect0[0] + 46;
function safeEnd(z){ const R = ZONES[z].rect0; if (!z) return ENTX() + 70 + 84; const F = OUTPOST[z] && BFRONT[OUTPOST[z]]; return R[0] + 2 + (F ? F[0] + 8 : 0) + 84; }   // v19.64～65：門口到安全點末端不出怪（每條路線都是）   // 草原那頭大門的門口
function gateWay(h){ if (h.leg && h.leg.mode === 'tele') return null; const z0 = ZONES[0].rect0[0], y = laneY(h);
  if (h.x > GX + 1.5 && h.x < z0) { if (h.tx >= CAP.x0 && h.leg && ['coach', 'horse'].includes(h.leg.mode)) { if (!roadGo(h, 'cap')) return [h.x, h.y]; forkJump(h, h.leg.mode === 'horse' ? hsEnt() : CAPCOACH(), true); roadLand(h); return [h.x, h.y]; }   // v19.72：村子的驛馬車＝付錢、瞬間到王都
    forkJump(h, h.tx >= z0 ? ENTX() : GX, true); if (h.tx >= z0) h.y = WY0 + 4; return [h.x, h.tx >= z0 ? h.y : GY]; }   // v19.86（開發者 12/6「切到野外後，就直接到平地上，再走向目的地」）：原本只換了左右、高度還是村子的，會斜斜走下來
  if (h.tx <= GX + 1.5 && h.leg && ['coach', 'horse'].includes(h.leg.mode) && wGroup(h.x) === 'c') { const cx = h.leg.mode === 'horse' ? hsEnt() : CAPCOACH(); if (Math.abs(h.x - cx) > 1.5) return [cx, y]; if (!roadGo(h, 'vil')) return [h.x, h.y]; forkJump(h, GX, true); h.y = GY; roadLand(h); return [h.x, h.y]; }   // 從王都坐馬車回村子
  if (h.tx <= GX + 1.5 && h.x >= z0 && h.x < ZONES[0].rect0[2] + 14 && layY(h.y) === 0) { if (Math.abs(h.x - ENTX()) > 1.5) return [ENTX(), y]; forkJump(h, GX, true); h.y = GY; return [h.x, h.y]; }
  return null; }
// v19.16 岔路口（A2-4、K2-3 12/4 14:17 草圖「跟著改的三個地方」）：草原地面三個木牌＋往上的小土路（往森林、往荒地、往王都）；
//   要去別條路線先走到那個木牌、轉進小路淡出，從那條路線入口最左邊出現；回來從入口最左邊走出去、從小路走回那個路口
const FORKK = { f:.92 }, FORK_N = { f:'森林' };   // v19.72（開發者 16:32 改地圖連法）：草原只能去森林，岔路只剩「往森林」一條、在最右端
function wGroup(x){ if (x <= ZONES[0].rect0[2] + 14) return 'g'; if (x <= ZONES[1].rect0[2] + 14) return 'f'; if (x < ZONES[2].rect0[0] - 8) return 'c';   /* §A2-5-界：王都和荒地交界那一小段算荒地（跟 routeOf 同一條線），不再兩邊都算 */ if (x <= ZONES[2].rect0[2] + 14) return 'w';
  for (let z = 3; z < ZONES.length; z++) if (x <= ZONES[z].rect0[2] + 14) return 'm' + z; return 'm' + (ZONES.length - 1); }   // v19.70：礦坑、海岸、雪山、魔王城（m3～m6）要從王都坐馬車去
const entM = k => ZONES[+k.slice(1)].rect0[0] + 4;
const forkX = k => { const R = ZONES[0].rect0; return R[0] + (R[2] - R[0]) * FORKK[k]; };
// v19.72（開發者 16:32～16:38）地圖連法：村子→草原→森林→王都；王都→荒地→礦坑；王都→海岸→雪山→魔王城。出口＝每個地區入口那層最右端（木牌＋往遠處的小路）；王都大街右端兩條（往荒地、往海岸）
const PARENT = { f:'g', c:'f', w:'c', m3:'w', m4:'c', m5:'m4', m6:'m5' }, KZ = { g:0, f:1, w:2, m3:3, m4:4, m5:5, m6:6 }, KNM = { g:'草原', f:'森林', c:'王都', w:'荒地', m3:'礦坑', m4:'海岸', m5:'雪山', m6:'魔王城' };
const entryX = k => k === 'c' ? CAP.x0 + 72 : ZONES[KZ[k]].rect0[0] + 4;
const EXITS = { g:['f'], f:['c'], c:['w', 'm4'], w:['m3'], m4:['m5'], m5:['m6'] };
const exitX = (p, k) => (p === 'c' ? CAP.x1 : ZONES[KZ[p]].rect0[2]) - 14;   // v19.86（開發者 12/6「維持走到最右邊換地區，將每一個野外的分岔道路刪除，並在最右邊加上一個往右指的路標，上面寫著會去哪裡」）：出口＝這區入口那層的最右端（王都兩條都在大街最右端）
const signX = p => (p === 'c' ? CAP.x1 : ZONES[KZ[p]].rect0[2]) - 2;
const entX = k => entryX(k);
const ancOf = k => { const a = []; let c = k; while (c && PARENT[c]) { a.push(PARENT[c]); c = PARENT[c]; } return a; };
const CAPFARE = k => Math.max(40, Math.round(120 * wideOld(ZONES[KZ[k]].rect0[0]) / wideOld(ZONES[1].rect0[0]) / 10) * 10 - COACH_FARE);   // v21.99（開發者 12/15「勇者搭車跟你一樣」）：村口到王都 200＋這段＝你搭車去那區據點的價錢（荒地 80、礦坑 160、海岸 240、雪山 330、魔王城 430；原本 20 起）
let FORKFX = null;   // 畫面：小路上淡出的那個他（不存檔）
// §A2-5 12/26（方絢截圖「勇者位置有誤」）：王都的石板路比野外的路低一點，站野外的高度會浮在房子牆上。在王都裡一律站石板路中間（capital.js capY），出了王都再站回野外的路
// §A2-5-界（方絢 1/1 截圖「勇者卡在這邊一直沒走過去」）：王都兩頭各有一小段，原本王都和野外（森林最右、荒地最左）都算自己的：
//   王都把他擺到石板路、野外又要他先站回野外的路，兩邊每一格互相搶，他就原地不動。那一小段改成只算野外（routeOf 有算到的就不是王都）
const inCap = x => x >= CAP.x0 - 8 && x <= CAP.x1 + 14 && routeOf(x) < 0, laneY = h => inCap(h.x) ? capY(0) : clamp(h.y, WY0, WY1);
function capStand(h){ if (inCap(h.x)) h.y = capY(0); if (inCap(h.tx)) h.ty = capY(0); }
// §A2-5-界：地底（第 2～4 層）要站的位置不能超出那一區左右的牆。原本打牆邊的怪，要站的位置會落到牆外（王都底下、隔壁區），他就爬出去、走到王都站著
function wallKeep(h){ if (!h || h.tx == null || layY(h.ty) < 1) return; let best = null, bd = 1e9;
  for (const Z of ZONES) { const R = Z.rect0; if (!R) continue; const a = R[0] + 4, b = R[2] - 4; if (h.tx >= a && h.tx <= b) return; const x = h.tx < a ? a : b, d = Math.abs(h.tx - x); if (d < bd) { bd = d; best = x; } }
  if (best != null) h.tx = best; }
// §A2-5-界-1（方絢 1/1 選「修，退到森林邊就停」）：打怪要站的位置（弓手、法師往後退也是）不超出怪那一區的左右兩邊，退到邊就站定繼續打。原本在森林最右邊會一路退到王都大街上
const edgeX = (z, x) => { const R = ZONES[z] && ZONES[z].rect0; return R ? clamp(x, R[0] + 6, R[2] - 6) : x; };
function forkJump(h, nx, plain){ const d0 = Math.hypot(h.tx - h.x, h.ty - h.y), c0 = inCap(h.x); FORKFX = { t:performance.now(), x:h.x, y:h.y, up:!plain, plain:!!plain }; h.x = nx; if (inCap(nx)) h.y = capY(0); else if (c0) h.y = clamp(h.y, WY0, WY1);
  const d1 = Math.hypot(h.tx - h.x, h.ty - h.y); if (h.leg && d0 > 1) { h.leg.dist *= d1 / d0; h.leg.spd *= d1 / d0; } }   // 抄近路：剩下的路程照比例縮，到的時間不變
function forkWay(h){ if (layY(h.y) !== 0 || (h.leg && h.leg.mode === 'tele')) return null;
  const job = h.act === 'mission' && h.mission && !['go', 'back', 'home', 'free', 'nout', 'prep', 'camp'].includes(mPhase(h));   // v21.92（開發者 12/14「修」）：工作時段還在去的路上，也走到出口再換區（到了那一區，下面 gh === gt 就放手，護送、救援照劇情走）
  const gh = wGroup(h.x), gt = wGroup(h.tx); if (gh === gt) return null; const y = laneY(h);
  // 王都的馬車：付錢、瞬間到任何已開放的地區（隔一區以上、錢夠、不是很省的人才坐）
  if (h.act !== 'mission' && !(gt === 'w' && typeof cbOpen === 'function' && cbOpen()) /* §A2-5-1：有王都分部，荒地就在隔壁，走過去（有馬就騎馬） */ && gh === 'c' && gt !== 'g' && gt !== 'f' && ancOf(gt).length >= 3 && zoneOpen(KZ[gt]) && h.wallet >= CAPFARE(gt) && !(h.goal === 'etf' || hx(h, 'H') < .3) || (h.act !== 'mission' && gh === 'c' && CAPB && CAPB.k === gt)) {   /* 出任務照舊走路，不另外付馬車錢 */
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
  const al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - a); try { drawSprite(ctx, h, Math.round(F.x + (F.plain ? 0 : 14 * a)), Math.round(F.y), false, now, { moving:true, left:false });   /* v19.86：走到最右端，繼續往右走、淡出 */ } catch (e) {} ctx.globalAlpha = al; return a; }
function layWay(h){ const Lh = layY(h.y), zt = routeOf(h.tx), zh = routeOf(h.x); let Lt = layY(h.ty);
  if (zh < 0) return null;
  if (zt !== zh) Lt = 0;
  // v20.74（開發者 12/7「從繩索走到平面的時候是斜的，應該到達平面之後再左右走」）：剛爬下／爬上繩子、腳還在繩子底下：先直直站到路面，再左右走
  if (Lh === Lt) { const onV = [Lh - 1, Lh].some(c => c >= 0 && c < 3 && typeof VINEX === 'function' && Math.abs(h.x - VINEX(zh, c)) < 2);
    if (onV && Math.abs(h.y - h.ty) > 1.5 && Math.abs(h.x - h.tx) > 3) { const sy = clamp(h.ty, WY0 + Lh * DH, WY1 + Lh * DH); if (Math.abs(sy - h.y) > 1.5) return [h.x, sy]; }   // v21.02（開發者 12/9「還是一樣卡住，檢查是不是繩索的關係」）：要回村子時目標高度在路面外，站到路面邊就等於站好了；原本一直把目標設在腳下 → 卡在繩子頂端不動
    return null; }
  const down = Lt > Lh, c = down ? Lh : Lh - 1, vx = VINEX(zh, c);
  if (Math.abs(h.x - vx) > 1.5) { const sy = clamp(h.y, WY0 + Lh * DH, WY1 + Lh * DH); if (Math.abs(sy - h.y) > 1.5) return [h.x, sy];   /* v21.04（開發者 12/9「勇者爬繩索，出現斜著移動」）：連爬好幾層時，還沒踩到這層路面就被算成到了、斜著走向下一條繩子 → 先直直爬到路面 */
    return [vx, sy]; }
  return [vx, down ? WY0 + (c + 1) * DH + 2 : WY1 + c * DH - 2]; }
// 這格的怪照比例出（入口弱六成普通四成……最深處偏強三成強敵七成）
function cellSpecies(z, ph){ const c = cellOf(z), mix = CELL_MIX[c], x = Math.random(); let want = 0, acc = 0; for (let i = 0; i < 4; i++) { acc += mix[i]; if (x < acc) { want = i; break; } }
  for (let k = 0; k < 80; k++) { const p = Math.random() * 6, idx = 'acbd'.indexOf(monKey('z' + z, p).slice(-1)); if (typeof matTier === 'function' ? matTier(z, idx) === want : idx === want) return p; }
  return ph; }
// 勇者今天去哪一格：打得安全的格子裡最深的那格；你指定的看個性信任；探路的人新格開的那天一定去看一次；路痴偶爾走錯
function pickCell(h, z){ const top = cellOpen(z); let c = dareCell(h, z), pk = 0; delete h.pkPeek;   // §D2-敢（方絢 12/31）：照個性的成數，挑他敢去的最深那層（dare.js）
  if (S.cellNew && S.cellNew[z] != null && hasT(h, 'curious')) { const n = S.cellNew[z]; S.cellNew[z] = null; if (n > c && !dareNo(h, z, n)) pk = darePeek(h, z, n); }
  if (!pk && hasT(h, 'curious')) { if (c < top) darePeek(h, z, c + 1); else if (z < topZ() && z === dareZone(h)) darePeek(h, z + 1, 0); }   // 不夠的層：先去看一眼就回來
  const mt = S.pinCell, nx = pinNx(), pin = pinNowOn(z) || (mt && mt.z === z && (mt.day >= dk() - 1 || mt.mat /* §E3-10：叫他去打零件，忙完那次還算數 */) ? mt : null) || (nx && nx.z === z && S.gateCh !== z && !(mt && mt.mat) ? nx : null) /* §K4-5a-次：現在就去的 → 打零件 → 下次去的 */; if (pin && pin.c <= top) {   // 你指定的：聽你的，只有膽小、謹慎的先問你
    if (dareCmd(h, z, pin.c, 1)) { c = pin.c; delete h.pkPeek; } else if (!offline && !h.dareQ && !(pin.no === dk())) pin.no = dk(), pin.mat = 0, dareTell(h, z, pin.c), say(pickS([`${CELL_N[z][pin.c]}太危險了，我先在${CELL_N[z][c]}打`, '那一格我還打不贏啦'])); }
  return c; }
// v21.22（節-2 甲，開發者 12/10）：委託裡打倒的怪也算進那一層的進度（只算已經打開的層、不算魔王）
// v23.09 §任-4：打倒 1 隻只算 1 隻。回傳 1＝這隻算過了，combat.js 記在 L.ck，委託結束補算時就不再算一次
function msnCell(o){ if (!o || o.boss || o.boss2 || !(o.z >= 0) || !zoneOpen(o.z)) return 0; const c = o.cell || 0; if (c > cellOpen(o.z)) return 0; cellKill(o.z, c); return 1; }
function cellKill(z, c){ if (z == null || z < 0) return; S.cellK = S.cellK || {}; const k = z + '_' + c; S.cellK[k] = (S.cellK[k] || 0) + 1;
  cellCheck(z); }
// v22.14（開發者 12/15「改成全部的」選甲）：開下一層看「這一區四層加起來打倒幾隻」，不再只看上一層；門檻每層累加（草原 32→第 2 層、64→第 3 層、128→第 4 層、192→守門）。
// 在淺層打的也算數；一次只開一層，藤蔓正在長的時候先等它長完，下一隻再開
const zoneKills = z => [0, 1, 2, 3].reduce((a, c) => a + cellKills(z, c), 0);
const cellCum = (z, c) => { let n = 0; for (let i = 0; i <= c; i++) n += cellNeed(z, i); return n; };   // 開第 c+1 層（c=3 是出守門）要的總數
const cellLeft = (z, c) => Math.max(0, cellCum(z, c) - zoneKills(z));
const vineOn = z => !!(S.vineGrow && S.vineGrow.z === z && !offline && Math.abs(performance.now() - S.vineGrow.t) < 4000);   // 藤蔓還在長
function cellCheck(z){ const top = cellOpen(z); if (vineOn(z)) return;   // 出守門也等第 4 層的藤蔓長完
  if (top < 3) { if (cellLeft(z, top) <= 0) cellOpenUp(z, top + 1); return; }
  if (z < 6 && !(S.gateUp || {})[z] && !gateWon(z) && cellLeft(z, 3) <= 0) gateRise(z); }
// §任-4 隻數調少後，舊存檔已經打夠的：不等下一隻，畫面空下來就開，一次一層、隔 8 秒（不然會寫「再打倒 0 隻」）
let CELL_CK = 0; setInterval(() => { try { if (!S || offline || !H() || S.q || S.bq || S.paused || uiBusy() || popBusy() || document.querySelector('#mission.on') || performance.now() - CELL_CK < 8000 || performance.now() < 8000) return;
  if (['dead', 'retired', 'left', 'dying'].includes(H().act) || (typeof DR !== 'undefined' && DR) || (typeof LFE !== 'undefined' && LFE) || (typeof GWIN !== 'undefined' && GWIN)) return;
  const z = ZONES.findIndex((_, i) => zoneOpen(i) && cellLeft(i, cellOpen(i)) <= 0 && (cellOpen(i) < 3 || i < 6 && !(S.gateUp || {})[i] && !gateWon(i))); if (z < 0) return;
  CELL_CK = performance.now(); cellCheck(z); renderAll(); } catch (e) { console.error(e); } }, 2000);
// v21.04（開發者 12/9 任-4 甲）：開一層要打幾隻照區——草原 2～3 個月、森林 3～4 個月、之後各區照細跑另外調（見下面幾行）；前代走過的層七成、好奇的人八成
const CELL_NEED_Z = [[8, 8, 16, 16], 7.5, 17.5, 25, 45, 55, 62.5];   // §任-4（方絢 12/24、12/25「好 可以」）：每層 草原 32／32／64／64（寫成四個數＝四層各自的隻數；方絢 12/26 覺得第 2 個月就開第 4 層太快，選「只慢後段」）、森林 30、荒地 70、礦坑 100、海岸 180、雪山 220、魔王城 250 隻   // v23.09：委託打倒的怪原本算兩次，改成只算一次，所有地區需要的隻數一起減半（做委託的速度不變；平常打怪、離線打的以前只算一次，會變快；舊存檔的進度也減半，main.js migrate 的 ck2）。草原自己打怪比較多，照試跑存檔的比例不減到一半，每層 32 隻，守住「大約 8 個月」（12/26 起後兩層 64）。下面寫的是減半前的數字。v22.49（開發者 12/17「草原通關調整成 8 月左右，重要的還是要依玩家自己的操作」）：草原 19 → 13（開守門 304 → 208 隻）；快跑認真排第 7～9 個月出守門、放著不管第 9 個月以後，打不打得過看他當時的戰力
// §任-4（方絢 12/24 先說 180 隻，看過估的月數後選「森林改 120 隻」）：森林每層 30 隻，四層加起來 120 隻出守門（12/22 是 15／60，更早 544）。守門已經出來的舊存檔不收回。舊存檔打過的照算：已經夠的，畫面空下來就開，一次開一層
const cellNeed = (z, c) => Math.round((Array.isArray(CELL_NEED_Z[z]) ? CELL_NEED_Z[z][c] : CELL_NEED_Z[z]) * WK *   /* v21.28：一個月打四輪，每層要打的隻數跟著乘 4（幾個月開下一層不變；暫定） */ (((S.cellPrev || {})[z] || 0) > c ? .7 : 1) * (hasT(H(), 'curious') ? .8 : 1));
// ---------- v21.04 守門（開發者 12/9 任-1a 乙、任-1a-1 甲）：第 4 層打夠數量，那區的精英怪站到入口那層最右邊的出口前；你按「挑戰守門」他才去打，打贏開下一區 ----------　§C2 §任-1a-2 §F3-守
const gateWon = z => !!(S.gateWon && S.gateWon[z]);
const gateOn = z => z >= 0 && z < 6 && !!(S.gateUp && S.gateUp[z]) && !gateWon(z);
// 守門在第 4 層走來走去：位置只放在記憶裡（不存檔），每隔幾秒挑一個新地方慢慢走過去
const GPOS = {};
function gatePos(z){ const R = ZONES[z].rect0, lo = R[0] + 60, hi = R[2] - 40; let g = GPOS[z]; if (!g) g = GPOS[z] = { x:lo + (hi - lo) * Math.random(), tx:null, t:0, left:true };
  return [g, lo, hi]; }
const gateX = z => gatePos(z)[0].x;
const gateY = z => ZONES[z].rect0[3] + 3 * DH - 5;   // 第 4 層路面（怪的腳底）
function gateMove(z, dt, now){ const [g, lo, hi] = gatePos(z); if (S.paused) return g;
  const h = H(); if (h && h.gateGo === z && h.zone === z && (h.cell || 0) === 3 && Math.abs(h.x - g.x) < 60) { g.left = h.x < g.x; return g; }   // 他走過來要打：站住，轉過來看著他
  if (g.tx == null || Math.abs(g.tx - g.x) < 1) { if (!g.t) g.t = now + 1500 + Math.random() * 3500; if (now < g.t) return g; g.t = 0; g.tx = clamp(g.x + (Math.random() < .5 ? -1 : 1) * (40 + Math.random() * 120), lo, hi); }
  const d = g.tx - g.x, st = Math.min(Math.abs(d), 6 * Math.min(.1, dt)); g.x += Math.sign(d) * st; g.left = d < 0 ? true : d > 0 ? false : g.left; return g; }
// §C2 守門是那區最強怪的幾倍：[血, 攻擊, 建議戰力]。草原 1.6；森林 1.35（方絢 12/22「三個都改」）
// §C2-難（方絢 12/25「好，以你的建議改」）：荒地到雪山，第一次去多半會輸，再練一天左右或藥水帶滿多半會贏。
//   Duet 12/25 打第一組數字（4.5／8／10／10 倍血）五場贏了 17/23，比算的容易，相當於戰力多一成二；照這個差距再調一次，還沒再試。守門走野外那套打法，打人還會再乘 HUNT_HURT（五倍），攻擊的倍數已經把它算進去
const GATE_X = [[1.6, 1.6, 1.6], [1.35, 1.35, 1.35], [5.4, 1.6, 2.3], [7.68, 2.86, 4.05], [13, 5.06, 6.9], [14, 4.83, 7.4]];
const gateD = z => z === 6 ? BOSS2.D : ZONES[z].D * CELL_D[3] * GATE_X[z][2];   // 建議戰力：有機會打贏、但不穩的那個數字；魔王城沒有守門，照深淵魔王
const gateGold = z => Math.round(ZONES[z].gold * 200);
const gateMine = z => Math.round(earnG(gateGold(z)) * cutOf('hunt') / 100);   // 事務所真的拿到的那份（跟 sim.js earn(…, 'hunt') 同一個算法）
// v22.44（開發者 12/16「打守衛也要排進行程裡面」）：挑戰守門排進排程，跟委託一樣佔一週、照排程順序輪；輪到那週他一早出門直接去那區第 4 層打守門（sim.js runQueue0）
const gateQ = z => (S.queue || []).find(x => x.kind === 'gate' && (z == null || x.z === z));
function gateQAdd(z, by, now = true){ if (!gateOn(z) || gateQ(z)) return false; if (S.queue.length >= Q_MAX) { toast('排程滿了'); return false; }
  S.queue.unshift({ id:Date.now(), kind:'gate', z, n:`守門：挑戰${ZONES[z].n}的${GATE_N[z]}`, days:1, by, agreed:1, pin:S.qPin = (S.qPin || 0) + 1 /* 檢查員 12/18：給排最前面的記號，重排時才不會掉到最後 */, qs:null }); queueComment();   // v22.66（12/18 討論決定 2）：守門排在排程最前面，下一週就去（原本排在委託後面，等了好幾週）
  if (now) try { if (S.queue.length === 1 && goNow()) runQueue(); } catch (e) { console.error(e); }   // 跟委託一樣：排程原本是空的、中午前他又閒著，當週就出發
  return true; }
function gateRise(z){ S.gateUp = S.gateUp || {}; S.gateUp[z] = 1; (S.gateUpD = S.gateUpD || {})[z] = S.day; (S.gateUpK = S.gateUpK || {})[z] = dk();
  if (typeof gateTipRise === 'function' && gateTipRise(z)) return;   // v22.51：草原第一隻守門——多說一句「你點牠就能叫我去打」、頭上掛手指（tip51.js）
  ev('warn', '守門', `${CELL_N[z][3]}打夠了，那裡出現了一隻好大的${GATE_N[z]}——打倒它，${gwGo(z) ? `${ZONES[z].n}的出口才會打開，往${ZONES[z + 1].n}` : `${ZONES[z + 1].n}才會開放`}`);
  if (!offline) say(pickS([`老闆，${CELL_N[z][3]}出現一隻好大的${MON2[z][topI(z)][0]}`, `${GATE_N[z]}在${CELL_N[z][3]}晃來晃去……要打倒它，${gwGo(z) ? '出口' : ZONES[z + 1].n}才會開`])); }
function gatePop(z){ const h = H(), D = gateD(z), P = powerN(h), r = P / D, cl = gateHint(z, r, Math.round(P) >= Math.round(D) || pwN(P) === pwN(D)) /* v22.52（法師試跑：建議 27、他 27 還寫紅字「很危險」）：畫面上數字一樣就寫勢均力敵 */, q = gateQ(z), going = h.act === 'hunt' && h.gateGo === z, wait = !!q || going /* v22.44 修（開發者截圖）：舊的「下次出門先去」記號不再把按鈕鎖住，只有已經排了、正在走過去才灰 */, qi = q ? (qSort(), S.queue.indexOf(q)) : -1, full = !wait && S.queue.length >= Q_MAX;
  const away = h.act === 'mission' || h.act === 'bed' || h.act === 'dying';   // v22.44：出任務、養傷中也能先排進排程，等他空下來輪到再去
  const tipN = typeof gateTipNote === 'function' && !wait && !full ? gateTipNote(z, h) : '';   // v22.51：第一次打開草原守門小卡，多一段說明（tip51.js）
  openPop(`<div class="gtop"><span class="pb ns gtpic"><canvas id="gtCv" width="26" height="26"></canvas></span><b class="f16">${ZONES[z].n}的守門：${GATE_N[z]}</b><small class="mu">${gwGo(z) ? `打倒它，才能沿著小路往${ZONES[z + 1].n}` : `打倒它，${ZONES[z + 1].n}就開放`}</small></div>
    <div class="pb ofc mtb"><div><span>建議戰力</span><b>${pwN(D)}</b></div><div><span>${esc(h.name)}現在</span><b class="${cl[0]}">${pwN(P)}（${cl[1]}）</b></div><div><span>打贏</span><b>開${ZONES[z + 1].n}・事務所拿 ${fmt(gateMine(z))} 金<span${TIPA('問號', '打贏、打輸', `打贏：${gwGo(z) ? `往${ZONES[z + 1].n}的路打開` : `${ZONES[z + 1].n}開放`}，大獎一共 ${fmt(earnG(gateGold(z)))} 金，照打怪的分法，事務所拿 ${fmt(gateMine(z))} 金、其他歸${pron(h)}，紀錄「打倒${ZONES[z].n}守門」。打輸：可能受傷，養好可以再來。`)}>${IC('問號', 2)}</span></b></div><div><span>打輸</span><b>可能受傷</b></div></div>${pkHost(z, 3) && !going ? `<div class="f14 mu gtw">路上會遇到一群一群的怪，那一層建議 ${pwN(cellD(z, 3))}</div>` : ''}${(t => t ? `<div class="f14 co gtw">${t}</div>` : '')(loseTip(h, (S.gateLose || {})[z], D))}
    ${q ? `<div class="f14 mu gtw">已經排進排程（第 ${qi + 1} 個），${qi ? '輪到那週' : '下週'}${esc(h.name)}就去</div>` : going ? `<div class="f14 mu gtw">${esc(h.name)}正在過去</div>` : S.gateCh === z ? `<div class="f14 mu gtw">${esc(h.name)}下次出門打怪會先去${full ? '' : '，也可以排進排程'}</div>` : ''}
    ${tipN}<div class="gtbt"><button class="pb au${tipN ? ' gtfl' : ''}" id="gtGo" ${wait || full ? 'disabled' : ''}>${q ? '已經排了' : full ? '排程滿了' : '排進排程'}</button><button class="pb" id="gtNo">先不要</button></div>${away && !wait ? `<div class="f14 mu gtw">${esc(h.name)}現在${h.act === 'mission' ? '出任務中' : h.act === 'bed' ? '在' + bedN(h) : '在養傷'}，排進去等${pron(h)}空下來再去</div>` : ''}`, '守門', '警告');
  { const ok = $('popOk'); if (ok) ok.style.display = 'none'; }
  try { const g = $('gtCv').getContext('2d'); g.imageSmoothingEnabled = false; drawMonster(g, lvType(z, topI(z)), 13, 24, 'idle', 0, true, true);   /* v22.66（12/18 討論決定 12）：畫布切小，怪填滿框 */ } catch (e) {}   // 跟地圖上站的同一隻
  $('gtNo').onclick = closeMission; $('gtGo').onclick = () => { closeMission(); const ch = S.gateCh, gy = S.gateYes; if (S.gateCh === z) { S.gateCh = null; S.gateYes = 0; }   /* 舊的「下次出門先去」改成照排程去 */
    const ok = gateQAdd(z, 'you'); if (!ok && ch === z && S.gateCh == null) { S.gateCh = ch; S.gateYes = gy; }
    if (ok && tipN && typeof gateTipDone === 'function' && gateTipDone(z, gateQ(z))) { renderAll(); return; }   // v22.51：提示過的那次，他回「我帶上藥水」、排程那格閃
    if (ok && !offline && h.act !== 'hunt') say(pickS([`好，排進去了，輪到就去打${GATE_N[z]}`, `${GATE_N[z]}是吧……排好了，到時候我去`, '守門排進行程了，我會先準備好'])); renderAll(); }; }
// v21.28（清單 67）：待辦「遊蕩的精英怪」點下去直接打開這張小卡（原本只跳一行提示）
function elitePop(z){ const h = H(), e = S.mt && S.mt.elite; if (!e || e.z !== z) return toast('那隻精英怪已經走了');
  const D = ZONES[z].D * CELL_D[3] * sgD(), P = powerN(h), r = P / D, cl = r >= 1.3 ? ['cg', '打得贏機會大'] : r >= 1 ? ['gty', '有機會，可能受傷'] : (Math.round(P) >= Math.round(D) || pwN(P) === pwN(D)) ? ['gty', '勢均力敵，可能受傷'] : ['cr', '很危險，可能重傷'], away = h.act === 'mission' || h.act === 'bed' || h.act === 'dying', pin = [S.pinNow && S.pinNow.day === dk() ? S.pinNow : null, pinNx()].some(p => p && p.z === z && p.c === 3);
  openPop(`<div class="gtop"><span class="pb ns gtpic"><canvas id="gtCv" width="26" height="26"></canvas></span><b class="f16">${ZONES[z].n}・遊蕩的${ELITE_N[z]}</b><small class="mu">在${CELL_N[z][3]}晃，還會待 ${Math.max(0, eUntil(e) - dk()) + 1} 週</small></div>
    <div class="pb ofc mtb"><div><span>這隻的建議戰力</span><b>${pwN(D)}</b></div><div><span>${esc(h.name)}現在</span><b class="${cl[0]}">${pwN(P)}（${cl[1]}）</b></div><div><span>打贏</span><b>約 ${fmt(earnG(Math.round(ZONES[z].gold * 30)))} 金・寶箱・精英素材</b></div><div><span>打輸</span><b>可能受傷</b></div></div>
    <div class="gtbt"><button class="pb au" id="gtGo" ${away || pin ? 'disabled' : ''}>${pin ? '已經叫他去了' : '叫他去那裡打怪'}</button><button class="pb" id="gtNo">先不要</button></div>${away ? `<div class="f14 mu gtw">${esc(h.name)}現在不能去（${h.act === 'mission' ? '出任務中' : h.act === 'bed' ? '在' + bedN(h) : '在養傷'}）</div>` : `<div class="f14 mu gtw">他到了${CELL_N[z][3]}碰上了，會自己決定打不打</div>`}`, '精英怪', '警告');
  { const ok = $('popOk'); if (ok) ok.style.display = 'none'; }
  try { const g = $('gtCv').getContext('2d'); g.imageSmoothingEnabled = false; drawMonster(g, zoneMon(z), 13, MFLY.has(zoneMon(z) + 'e') ? 28 : 24 /* 飄著的加王冠會頂到框 */, 'idle', 0, true, true);   /* v22.66（12/18 討論決定 12）：畫布切小，怪填滿框 */ } catch (e) {}
  $('gtNo').onclick = closeMission; $('gtGo').onclick = () => { closeMission(); if (typeof taCut === 'function') taCut(); /* §D4-4 */ if (h.act === 'hunt') { S.pinNow = { z, c:3, day:dk(), g:S.gen || 1 }; S.pinNext = null; if (h.zone !== z) startHunt(z); if (h.dareQ) { if (!V.exiting) dareAsk(h); } else say(pickS(['好，我去看看那隻', `${ELITE_N[z]}是吧……我去會會牠`])); } else pinNextSet(z, 3, `好，下次出門打怪先去${CELL_N[z][3]}看看`); renderAll(); }; }
function gateGo(z){ const h = H(); if (!gateOn(z)) return; if (typeof taCut === 'function') taCut(); /* §D4-4：性格動作演到一半先照算，他改說「下次」 */ S.gateCh = z;
  if (h.act === 'hunt') { /* §K4-5a-次：現在就去打，不記成「下次去第 4 層」（gateAim 會帶他過去） */ if (h.zone !== z || (h.cell || 0) !== 0) startHunt(z); delete h.dareQ; /* 去打守門不問敢不敢去那一層 */ gateAim(h, z); say(pickS(['好，我去會會它', `${GATE_N[z]}是吧……我去`])); }
  else say(`好，下次出門打怪先去打${ZONES[z].n}的守門`); renderAll(); }
function gateAim(h, z){ if (h.zone !== z) return; if (typeof ambOff === 'function') mons.filter(m => m.amb).forEach(ambOff);   /* §D4-3：去打守門時，剛才偷襲的那隻離開，不跟著圍上來 */ h.ambHold = 0; h.cell = 3; h.gateGo = z; h.target = null; h.fighting = false; h.tx = gateX(z) - (monHalf(zoneMon(z)) * GATE_K + 13); h.ty = gateY(z) + 4; }
// 打怪時：要挑戰守門 → 打完手上這隻，走到守門前面開打（step2 呼叫）
// v22.46（開發者 12/16「跟守門的戰鬥也要跟一般怪物一樣的照常打」）：走到守門前面以後，守門就是他手上這隻怪，照一般打怪那套一下一下打（combat.js step2：傷害數字、血條、爆擊、技能、魔力、喝藥水、被打、閃、擋、到撤退線就撤）；
// 原本是先擲好輸贏、再演固定 4 回合。守門的血和攻擊＝那區最強那種怪 × GATE_X（gateM），森林以後一對一（combat.js gateSolo）；打倒才開路（gateWin），撤退、受傷、倒下＝這次沒打下來（gateLost），守門血回滿、養好再來
const gateM = z => { const M = monOf(z, { s:3 }); return { ...M, nm:GATE_N[z], hp:M.hp / sgM() * GATE_X[z][0], atk:M.atk / sgM() * GATE_X[z][1], gold:0, exp:0 }; };   // 守門不跟著魔物大潮變強（§I4-4-潮）
function gateStep(h){ const z = h.zone, T = h.target && h.target.gate ? h.target : null;
  if (T) { if (offline || T.z !== z || T.d !== dk() || !gateOn(z)) { h.target = null; h.fighting = false; if (gateOn(T.z)) h.gateGo = null; return false; } return false; }   // 正在打守門：交給 step2 照常打；隔天、換區、離線就算了（沒打下來，下次血回滿）
  if (h.gateGo !== z || !gateOn(z) || offline) { if (h.gateGo != null && (!gateOn(h.gateGo) || h.zone !== h.gateGo)) h.gateGo = null; return false; }
  if (h.target) return false; const sd = h.x < gateX(z) ? -1 : 1, gx = gateX(z) + sd * (monHalf(zoneMon(z)) * GATE_K + 13);
  if ((h.cell || 0) !== 3 || Math.abs(h.x - gx) > 8 || Math.abs(h.y - (gateY(z) + 4)) > 6) { h.cell = 3; h.tx = gx; h.ty = gateY(z) + 4; h.fighting = false; return true; }
  const M = gateM(z); h.target = { z, x:gateX(z), y:gateY(z), gate:1, s:3, mhp:M.hp, mmax:M.hp, fresh:RANGED(h) ? 0 : 1, mMet:0, d:dk(), pw:powerN(h), pt:potTot(h), pv:defOpt(h).pv }; h.gateDk = dk(); /* §D4-3（方絢 12/22「打守門那天不會被偷襲」） */ h.fighting = true; h.tx = h.x; h.ty = h.y;   // 開打：守門變成他手上這隻
  if (!offline) { BUB.q = []; BUB.cur = null; }   // v23.09：前面還沒講完的先收掉，不然這句排到守門倒了才冒出來
  if (!offline) say(pickS([`${GATE_N[z]}，來吧！`, '上了！', `看我把${GATE_N[z]}打倒`])); return false; }
// v22.52（法師試跑）：正在跟守門打、或勝利畫面還在演 → main.js 照 ×1 跑，第一階段最重要的一戰看得到
function gateLive(){ if (offline || !S) return false; const h = H(); return !!(h && h.act === 'hunt' && h.target && h.target.gate) || elFight() /* §C2-5 */ || (typeof GWIN !== 'undefined' && !!GWIN); }
// §D6-3（方絢 12/24 選「守村戰一律用正常速度演」）：怪物潮、魔王攻村，他人在村口打的那段照 ×1 跑。
//   開加速時一天打不了那麼多下，容易拖到隔天，他回家補滿血就幾乎一定贏（試跑 v23.38：不準備 ×1 贏 48%、×3 67%、×10 97%）；吃早餐、走進村子以後照你開的速度
function defLive(){ if (offline || !S) return false; const h = H(), o = h && h.act === 'mission' && h.mission; return !!(o && (o.defW || o.defB) && o.lv && (!o.lv.done || dfEnding(h) /* §D6-4 */) && heroMap(h) !== 'vil'); }
// 打倒守門（step2 打到守門沒血時叫）
let GDIE = null;   // 倒下的演出（只在記憶裡）
// v22.53（試跑三職業、開發者 12/17）：打倒守門當下就跳「開放了」（原本等月初，晚 2～3 週）；畫面上看完新的地方、他說話時跳（gwin.js gwSay），離線、沒有勝利畫面時打倒就跳
function zoneNews(z){ const tz = Math.min(ZONES.length - 1, z + 1); if (!S || tz <= (S.zOpen ?? 0) || !zoneOpen(tz)) return; S.zOpen = tz; ev('good', '新區域', `「${ZONES[tz].n}」開放了！遠方地圖可以去冒險了${tz === 3 && !hasU('royal') && !hasU('coach') ? '，設施能升到 4 級了' : tz === 4 && !hasU('coach') ? '，設施能升到 5 級了' : ''}${UPK_Z[tz] > UPK_Z[z] ? `，每月開銷多 ${fmt(UPK_Z[tz] - UPK_Z[z])} 金` : ''}`); }
// §F3-守 第 4、5 階段細跑第 3 條（方絢 12/23 看過順序表選「可以，照順序表改」）：剛做完委託，「委託完成！」看板、升級布條還在 → 他先站著，收掉才走過去打守門（看畫面上演完沒，3 倍、10 倍順序一樣）；時鐘幾乎停住（main.js slowMul）
const gateSign = h => !offline && !!h && h.act === 'hunt' && gateOn(h.zone) && !(h.target && h.target.gate) && (turnSignOn(performance.now()) || !!TURN && ['sign', 'lv'].includes(TURN.ph));
// §D4-3 打贏守門那天：勝利畫面演完就收工，走回村子慶功，當天不再打（第三階段重跑 12/22：贏了一小時後被一般的怪打成重傷）
const gateHm = h => !offline && !!h && h.gateHome === dk();
function gateHomeTick(h, hr){ if (!gateHm(h) || h.act !== 'hunt' || GWIN || TA || (typeof hmOn === 'function' && hmOn()) || S.paused) return; if (nightHunting(h)) { nightEnd(h, true, 1); return; }   // 夜裡加班打贏的：直接收工回去睡
  if (typeof dunWinWait === 'function' && dunWinWait(h)) return;   // §F3-洞：打贏草原守門那天，他先去看草原塌下去的地方、坑洞的介紹走完才收工
  if (hr >= 17.5 && !(typeof dunWinDay === 'function' && dunWinDay())) return;   // 傍晚才打贏：照平常收工（住小屋、紮營或回村）
  huntBanner(h); goHome(); if (h.mission) return;   // 晚上還要上工的：先回村，不約喝一杯
  if (!famGrief(h) && !(h.lzWant && h.lzWant.day === dk()) && !(h.date && h.date.day === dk()) && lzCost(h, { k:'drink' }) <= (h.wallet || 0)) h.lzWant = { day:dk(), k:'drink', own:1, party:1 };   // 晚上去酒館慶功
  gladSay(pickS(h.lzWant && h.lzWant.party ? ['今天就到這！回村子慶功！', '先回村子，晚上去酒館慶功！', '收工收工，晚上要好好吃一頓！'] : ['今天就到這！回村子休息！', '收工收工，回去躺一下！'])); }
const PARTY_SAY = ['守門倒了，今晚去酒館慶功！', '今晚要好好吃一頓！'], lzSayL = z => z.party && z.k === 'drink' ? PARTY_SAY : LZ_SAY[z.k];
function gateWin(h, T, fx){ const z = T.z, Z = ZONES[z]; if (!offline) GW_ASK = performance.now() + 400;   /* 這一下升級要問的（轉職），等慶祝演完（gwin.js gwHold） */ h.gateHome = dk(); h.gateGo = null; S.gateCh = null; h.target = null; h.fighting = false; if (fx) { fx.kill = (fx.kill || 0) + 1; fx.seg && fx.seg[0] && (fx.seg[0].dead = 1); }
  GDIE = { z, x:T.x, y:T.y, t:fx ? fx.t : performance.now(), dly:fx ? fxDly(fx) + fxLd(fx) / 1000 : 0, hit:fx && fx.hits ? Math.max(.12, (fxEnd(fx) - fxLd(fx)) / 1000 - fxDly(fx)) : .12, left:h.x < T.x };
  S.gateWon = S.gateWon || {}; S.gateWon[z] = 1; S.queue = (S.queue || []).filter(x => !(x.kind === 'gate' && x.z === z));   /* v22.44：排程上那件打守門拿掉 */ const g = gateGold(z), mine = earn(g, 'hunt'); T.g = earnG(g); h.kills = (h.kills || 0) + 1; if (typeof huntMark === 'function') huntMark(h); gainExp(Z.exp * 20 * EXP_X); addFame(15); adj('mood', 10);
  remember('elite', { n:GATE_N[z] }); if (typeof dexAdd === 'function') dexAdd(z, 'e'); logLife(`打倒${Z.n}的守門${GATE_N[z]}`); giveChest(h, Math.min(2, rollChestT(z) + 1), z, `從${GATE_N[z]}身上`); gainKey(1); matElite(h, z, GATE_N[z]); if (typeof bossDrop === 'function') bossDrop(h, 1, null, GATE_N[z]);   /* §E1-5c：守門照大魔王的機率 */
  ev('good', '守門', `${h.name}打倒了${Z.n}的守門${GATE_N[z]}！大獎 ${fmt(earnG(g))} 金（事務所分到 ${fmt(mine)}）`); const gtk = typeof gateTre === 'function' ? gateTre(h, z) : null;   /* §E2-守（方絢 1/1 選甲）：第一次打倒這一區的守門，一定送這一區的寶物 1 個（office9.js）；訊息排在「打倒了」後面 */ if (typeof scoutDrop === 'function') scoutDrop(); if (offline || typeof gwStart !== 'function') zoneNews(z); if (!offline) { if (typeof gwStart === 'function') { gwStart(h, T, fx); if (gtk && typeof GWIN !== 'undefined' && GWIN) GWIN.tre = gtk;   /* 勝利畫面：寶物跟寶箱、鑰匙一起從牠身上跳出來（gwin.js gwDraw） */ } else setTimeout(() => say(pickS([`過去了！老闆，${ZONES[z + 1].n}我來了`, '守門被我打倒了！路開了！'])), 1200); }   /* v22.48：勝利畫面（gwin.js），他那句話在柵門打開時說 */ if (typeof examByOpen === 'function') examByOpen(`開通了${ZONES[z + 1].n}`); }   // v22.46：升格考核＝開通新的一區
// §C2-輸（檢查員 12/23）：打輸了，輸之前就排好、問好的也收掉——他自己排的那件（含你回「去吧」那次）、還沒回的「讓我去？」；你自己排的留著
function gateLoseTidy(z){ const mine = q => !!q && (q.key === 'gateAsk' || q.key === 'gateBub') && (q.data || {}).z === z, cur = mine(S.q), bub = !!S.bq && mine(S.bq.q);
  S.queue = (S.queue || []).filter(x => !(x.kind === 'gate' && x.z === z && x.by === 'hero'));
  if ([S.q, S.bq && S.bq.q, ...(S.qq || [])].some(q => mine(q) && q.key === 'gateBub') && S.gateBubDone) delete S.gateBubDone[z];   // 還沒回就收掉的泡泡，之後可以再問
  if (S.qq) S.qq = S.qq.filter(q => !mine(q)); if (cur) { S.q = null; renderReplies(); } if (bub) { S.bq = null; bqDraw(); } }
// 這次沒打下來（撤退、受傷、倒下；step2 在他離開前叫）
function gateLost(h, T, how){ const z = T.z; if (!gateOn(z)) return;   /* 這一下已經打倒了 */ h.gateGo = null; S.gateCh = null; (S.gateLose = S.gateLose || {})[z] = { d:dk(), p:T.pw || powerN(h), n:T.pt, pv:T.pv }; gateLoseTidy(z); if (h.target === T) h.target = null;
  if (how === 'run') ev('warn', '守門', `${h.name}打不過${ZONES[z].n}的守門${GATE_N[z]}，先撤了，養好可以再挑戰`);
  if (how === 'dusk') ev('warn', '守門', `打到天黑還沒打倒${ZONES[z].n}的守門${GATE_N[z]}，${h.name}先收工，可以再挑戰`);
  return how === 'run' ? pickS([`${GATE_N[z]}好硬……先撤！`, '打不動，先退回去', '這次不行……下次再來']) : ''; }   // §D4-4：這句跟性格動作一起說（combat.js step2）
// §C2-輸（方絢 12/23 看過順序表選「照順序表改，一起推上線」）：打輸以後，戰力比輸的那次多一成、或過了 4 週，他才會再自己去、來問你（原本傷一好就又去，一直輸）；打成重傷的，4 週從下床那天算（原本躺 3 到 5 週，下床時早就滿了）；你自己排的不擋。每一區分開記，換代清掉（sim.js nextGen）
const gateBed = h => { const L = S.gateLose; if (L) for (const z in L) if (dk() - L[z].d <= 1 /* 打輸完就接著躺的才算；過幾週因為別的事躺床不重算 */) L[z].d = dk(); };   // 還躺著、今天下床：4 週重新算（dayStart 每週叫）
// §C2-輸（方絢 12/25「加1就好」）：打輸以後，守門卡、魔王的出發前卡只提醒一件最該做的事：藥水太小瓶（一瓶補不到血量的 4%，Duet 12/25：後面幾區小瓶、中瓶幾乎不影響輸贏）→ 藥水沒帶滿 → 打魔王那幾天沒送藥水 → 再練
//   L＝輸的那次 { p 戰力, n 出發時幾瓶血量藥水, pv 平均一瓶補多少, run 那幾天送過藥水 }；舊存檔沒記 n 的不寫
const loseTip = (h, L, D, boss) => { if (!L || L.n == null) return ''; const i = potOpen(2) ? 2 : potOpen(1) ? 1 : 0;   /* 只叫他換現在做得出來的那一種 */
  if (i && L.n > 0 && L.pv && L.pv < maxHp(h) * .04 && L.pv < PV.h[i]) return `上次帶的藥水補太少，請診所做${PSZ[i]}瓶放進櫃子`;
  if (L.n < POT_MAX) return L.n > 0 ? `上次只帶 ${L.n} 瓶藥水，帶滿 ${POT_MAX} 瓶再去` : `上次沒帶藥水，帶滿 ${POT_MAX} 瓶再去`;
  if (boss && !L.run) return '這次打魔王，晚上記得送藥到據點';
  const to = Math.max(D * 1.15, L.p * 1.15); return powerN(h) < to ? `${powerN(h) >= to * .8 ? '還差一點，再練幾級' : '還要再練'}，戰力到 ${pwN(to)} 比較穩` : ''; };
const bossLoseK = o => o.boss2 ? 'b2' : o.rv ? 'rv' : 'b1';
// §C2-輸：打魔王輸了，當場多寫一行差在哪；委託板上沒有牠的時候，待辦寫大約多久後可以再打（看公會板還有幾個月換新，refreshOffers 每 5 個月）
function bossAfter(h, o){ const r = o.res || {}; if (o.win !== 0 || o.defB || r.why === 'quit' || !h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; const L = (S.bossLose || {})[bossLoseK(o)], t = L ? loseTip(h, L, misShow(o), 1) : ''; if (t) ev('warn', `沒打倒${o.boss2 ? BOSS2.n : BOSS.n}`, t); }
function bossWait(h){ const K = S.bossLose; if (!K || !h || h.jl || h.mission || h.offMis || typeof CKB !== 'undefined' && CKB.ban(h) || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return null; const k = K.b2 && !S.boss2Done ? 'b2' : K.b1 && !h.bossKill && bossOpen(h) ? 'b1' : ''; if (!k) return null;
  const is = o => !!o && (k === 'b2' ? o.boss2 : o.boss && !o.rv); if ((S.offers || []).some(is) || (S.queue || []).some(is)) return null; return { k, L:K[k], B:k === 'b2' ? BOSS2 : BOSS, nm:(k === 'b2' ? BOSS2 : BOSS).n, n:Math.max(1, 5 - (S.day - (S.offerDay || 0))) }; }
function bossWaitPop(){ const h = H(), W = bossWait(h); if (!W) return; openPop(`<div class="f16">${esc(loseTip(h, W.L, W.B.D, 1) || '這段時間先練強一點，藥水帶滿再去')}</div><div class="f14 mu" style="margin-top:8px">大約 ${W.n} 個月後，村長會再貼出這張委託</div>`, `再打一次${W.nm}`, '危險'); }
const gateRest = (h, z) => { const L = (S.gateLose || {})[z]; return !!L && dk() - L.d < 4 && power(h) < L.p * 1.1; };
// 方絢 12/24 選「話改老實」：海岸、雪山戰力不到建議的 1.3 倍，卡片寫有點難，他也照著說有點難
const gateHard = (h, z) => z >= 2 && power(h) / gateD(z) < 1.3;
// 守門卡、探路用同一套字：海岸以後的守門比較難，1.6 倍才寫機會大
const gateHint = (z, r, eq) => { const hard = z >= 2;   /* §C2-難：荒地、礦坑也變難了，跟海岸、雪山用同一套字 */ return r >= (hard ? 1.6 : 1.3) ? ['cg', '打得贏機會大', 3] : r >= 1 ? ['gty', hard && r < 1.3 ? '有點難，可能受傷' : '有機會，可能受傷', hard && r < 1.3 ? 1 : 2] : eq ? ['gty', hard ? '有點難，可能受傷' : '勢均力敵，可能受傷', 1] : ['cr', '很危險，可能重傷', 0]; };
// v22.66（12/18 討論決定 2）：守門出來滿 2 週、他打得過，就自己把守門排到排程最前面（原本只有沒事自己去打怪時才會想去，一直有委託就一直不去）
function gateAuto(h){ try { if (offline || S.gateCh != null || gateQ() || h.bedDays > 0 || (typeof tNew === 'function' && tNew())) return;   /* v22.70：新手 2 個月他不自己去挑守門 */ const z = [0, 1, 2, 3, 4, 5].find(gateOn); if (z == null) return;
  const K = (S.gateUpK = S.gateUpK || {}); if (K[z] == null) { K[z] = dk(); return; } if (dk() - K[z] < 2 || gateRest(h, z) || power(h) / gateD(z) < gateNeed(h) || S.queue.length >= Q_MAX) return;
  if (gateQAdd(z, 'hero', false)) { ev('good', '守門', `${h.name}${gateHard(h, z) ? '想去試試' : '覺得打得過'}${ZONES[z].n}的守門，自己排到排程最前面了`); if (!S.q) say(pickS(gateHard(h, z) ? [`老闆，${GATE_N[z]}有點難，但我想試試看。下週先去打它！`, `${GATE_N[z]}不好打……可是我想去試試，排到最前面了`] : [`老闆，${GATE_N[z]}我打得過了。下週先去打它！`, `我把${GATE_N[z]}排到最前面了，下週就去`])); } } catch (e) { console.error(e); } }
// v21.08（開發者 12/9 甲）：他在第 4 層自己判斷——打得贏就自己上；打不贏碰到就繞開、說一聲（一天一次）
const gateNeed = h => hasT(h, 'careful') ? 1.3 : hasT(h, 'proud') || hasT(h, 'hot') ? .9 : 1;   // v22.51：他自己覺得打得過的門檻（守門提示也要寫）
// v22.53（戰士試跑、開發者 12/17 第 4 件）：草原守門剛出來、手指還掛著的頭 2 天，他先不開口問、也不自己衝去打，留給你點守門（點過、或過了 2 天就照舊）
const gateHold = z => z === 0 && S.gateTip === 1 && S.gateUpK && S.gateUpK[0] != null && dk() - S.gateUpK[0] < 2;
function gateThink(h){ const z = h.zone; if (offline || h.earlyD === dk() /* §夜-3a：做完委託順便多打的那天，不臨時去打守門，也不說打不過 */ || h.act !== 'hunt' || !(z >= 0) || !gateOn(z) || h.gateGo === z || h.target || gateHold(z) || h.ambDk === dk() /* §D4-3（方絢 12/22「打守門那天不會被偷襲」）：今天才被偷襲過，守門改天再打 */) return;
  const r = power(h) / gateD(z), need = gateNeed(h), gx = gateX(z);
  if (r >= need && !gateRest(h, z) && h.hp >= .7 && (h.sta == null || h.sta >= 40)) { h.gateGo = z; S.gateCh = z; h.gateSay = dk();   /* v21.26（開發者 12/11）：不必剛好站在第 4 層，在這一區打怪、體力血量夠就會去 */ say(pickS(gateHard(h, z) ? [`${GATE_N[z]}……有點難，但我想試試看`, '不好打……可是我想試一次'] : [`${GATE_N[z]}……我現在打得過，上！`, '守門，來吧！', `老闆，我去把${GATE_N[z]}打倒`])); return; }
  if ((h.cell || 0) === 3 && Math.abs(h.x - gx) < 50 && h.gateSay !== dk()) { h.gateSay = dk(); say(pickS(r >= need && gateRest(h, z) ? [`上次輸給${GATE_N[z]}……我再準備一下`, `等我再強一點，再來找${GATE_N[z]}`] : ['那隻守門太強了……先繞開，打旁邊的', `${GATE_N[z]}……現在還打不過，先不要惹它`, '好大一隻……等我再變強一點'])); } }
function gateAsk(h){ try { if (offline || S.q || S.gateCh != null || gateQ() || h.bedDays > 0 || !['idle', 'rest', 'home', 'hunt'].includes(h.act)) return; const z = [0, 1, 2, 3, 4, 5].find(gateOn); if (z == null || gateHold(z) || gateRest(h, z)) return;
  if (h.gateAskD != null && S.day - h.gateAskD < 3) return; const need = hasT(h, 'careful') ? 1.3 : hasT(h, 'proud') || hasT(h, 'hot') ? .9 : 1; if (power(h) / gateD(z) < need) return;
  h.gateAskD = S.day; ask('gateAsk', pickS(gateHard(h, z) ? [`老闆，${gwGo(z) ? ZONES[z].n + '出口' : CELL_N[z][3]}那隻${GATE_N[z]}有點難，但我想試試看。讓我去？`, `我想去挑戰${ZONES[z].n}的守門。不好打，可是我想試一次`] : [`老闆，${gwGo(z) ? ZONES[z].n + '出口' : CELL_N[z][3]}那隻${GATE_N[z]}……我覺得我現在打得過。讓我去？`, `我想去挑戰${ZONES[z].n}的守門。打倒它，就能往${ZONES[z + 1].n}走了`, `${GATE_N[z]}擋在那裡很久了。老闆，我準備好了`]), ['去吧，小心點', '再等等，先準備'], { z }, 1); } catch (e) {} }
// 12/16 試跑第一階段（開發者選乙「出現滿一個月他冒泡泡」）：守門出現滿一個月還沒人去打，他頭上冒泡泡跟你談守門——打得過（建議的 1 倍以上）問你要不要去，打不過說還差多少；每一區只冒一次
function gateBub(h){ try { if (offline || S.q || S.bq || S.gateCh != null || gateQ() || h.bedDays > 0 || !['idle', 'rest', 'home', 'hunt', 'mission', 'camp'].includes(h.act) || heroHidden(h)) return;   /* v22.69：出任務、紮營中也問；看不到他（在帳篷、據點睡覺）時先不問，不然泡泡直接被當成沒回答（檢查員 12/19） */ const z = [0, 1, 2, 3, 4, 5].find(gateOn); if (z == null) return;
  const D = (S.gateUpD = S.gateUpD || {}); if (D[z] == null) { D[z] = S.day; return; } if (S.day - D[z] < 1 || (S.gateBubDone || {})[z] || gateRest(h, z)) return;
  const P = Math.round(powerN(h)), G = Math.round(gateD(z)), ok = P >= G, nm = GATE_N[z];
  ask('gateBub', ok ? `老闆，${gwGo(z) ? ZONES[z].n + '出口' : CELL_N[z][3]}那隻${nm}擋了一個月了。它建議戰力 ${pwN(gateD(z))}，我現在 ${pwN(powerN(h))}……有機會，但我沒把握。要我去試試嗎？` : `老闆，${gwGo(z) ? ZONES[z].n + '出口' : CELL_N[z][3]}那隻${nm}擋了一個月了。它建議戰力 ${pwN(gateD(z))}，我現在才 ${pwN(powerN(h))}，還差 ${pwN(Math.max(0, gateD(z) - powerN(h)))}。……我再練一陣子。`,
    ok ? ['去吧，我相信你', '再等等，先準備'] : ['好，慢慢來', '換好裝備再去'], { z, ok }, 1);
  if (S.bq && S.bq.q.key === 'gateBub') (S.gateBubDone = S.gateBubDone || {})[z] = 1; } catch (e) { console.error(e); } }
// v22.69：出任務中，換週那刻常常在帳篷、據點睡覺（看不到他），中午上工時再試一次（一天一次）
function gateBubNoon(h){ if (offline || !h || h.act !== 'mission' || S.gateBubTry === dk() || hourOf() < 12 || hourOf() >= 13) return; S.gateBubTry = dk(); gateBub(h); }
QH.gateBub = function(i, d){ const h = H(), z = d.z; if (!gateOn(z)) return;
  if (d.ok && i === 0) { QH.gateAsk(0, { z }); return; }
  if (!d.ok && i === 1) { say(pickS(['好，我先去看看能換什麼裝備', '嗯，裝備好一點應該就打得過'])); return; }
  say(i < 0 ? (d.ok ? '……還是再準備一下好了。等我更有把握再去' : '……我再練練，總有一天打得過') : pickS(['嗯，我會加油的', '好，等我再強一點'])); };
QH.gateAsk = function(i, d){ const h = H(), z = d.z; if (!gateOn(z)) return;
  if (i !== 0) { if (i === 1) say(pickS(['好……那我再練一陣子', '嗯，聽你的，再準備一下'])); return; }
  adj('mood', 4);
  if (h.act === 'hunt') gateGo(z);
  else if (['idle', 'rest', 'home'].includes(h.act) && hourOf() < 14 && !(h.bedDays > 0) && !(typeof sitOn === 'function' && sitOn(h))) { S.gateCh = z; say(pickS(['好，我這就去！', '等我的好消息'])); startHunt(z); }
  else if (gateQAdd(z, 'hero', false)) say(typeof sitOn === 'function' && sitOn(h) ? '今天下午答應要顧小孩，我把守門排進行程，改天再去' : pickS(['好！我排進行程了，輪到就去', '那我排進行程，輪到那週就去打']));   // v22.44：不是馬上去的，排進排程（原本只記著「下次出門先去」）
  else { S.gateCh = z; S.gateYes = 1; say('好！下次出門我就去'); } };   // 排程滿了：照舊下次出門先去
// 舊存檔、新遊戲：照守門制重算（開發者 12/9 任-1b 乙）——只有草原開著；草原第 4 層已經打夠的，出口直接出現守門；正在別區的勇者回事務所；別區的委託拿掉
function gateMig(){ if (!S || S.gateV) return; S.gateV = 1; S.gateWon = {}; S.gateUp = {}; S.gateCh = null;
  if (cellOpen(0) >= 3 && cellLeft(0, 3) <= 0) S.gateUp[0] = 1;
  const h = S.hero; if (h) { h.gateGo = null; if (S.pinCell && S.pinCell.z > 0) S.pinCell = null; S.pinNext = S.pinNow = null;
    if ((h.act === 'hunt' && h.zone > 0) || (h.act === 'mission' && h.mission && h.mission.z > 0)) { h.mission = null; goHome(); h.x = GX; h.y = GY; } }
  const ok = o => !o || o.z == null || o.z <= 0; S.offers = (S.offers || []).filter(ok); S.queue = (S.queue || []).filter(ok); S.agTasks = (S.agTasks || []).filter(ok);
  if (S.mt) { S.mt.mim = null; S.mt.chests = (S.mt.chests || []).filter(c => c.z <= 0); if (S.mt.elite && S.mt.elite.z > 0) S.mt.elite = null; if (S.mt.lost && S.mt.lost.z > 0) S.mt.lost = null; }
  S.zOpen = 0; }
function cellOpenUp(z, c){ S.cellOpen = S.cellOpen || {}; if ((S.cellOpen[z] || 0) >= c) return; S.cellOpen[z] = c; S.cellNew = S.cellNew || {}; S.cellNew[z] = c;
  S.vineGrow = { z, c, t:performance.now() }; ev('good', '新地方', `${CELL_N[z][c - 1]}的地上冒出藤蔓，可以往下到「${CELL_N[z][c]}」了`);
  if (!offline) say(pickS([`${CELL_N[z][c]}開了！下面好像更深`, '藤蔓長出來了，下面還有路', '我聽到下面有聲音……']));
  if (typeof examByOpen === 'function') examByOpen(`開通了${CELL_N[z][c]}`); }   // v22.46：升格考核＝開通新的一層
const cellKills = (z, c) => ((S.cellK || {})[z + '_' + c]) || 0;
// 委託寫到格子（F1：「茂林草原：討伐野豬 20 隻」）；還沒開的格子不出委託
function cellTag(o){ if (!o || o.cell != null || o.z == null || o.z < 0 || !ZONES[o.z]) return; const top = cellOpen(o.z);
  o.cell = o.boss || o.boss2 || o.rv ? 3 : o.ag === 'exam' ? Math.min(3, top) : ri(0, top);
  if (!(o.boss || o.boss2 || o.rv || o.ag === 'exam') && o.n) { const i = MON2[o.z].findIndex(r => o.n.includes(r[0]));   // v21.04（開發者 12/9 任-3）：名字寫哪隻怪就排在那隻怪主要的那層；那層還沒開就換成這層的委託名字
    if (i >= 0) { const L = typeof matTier === 'function' ? matTier(o.z, i) : i; if (L <= top) o.cell = L; else { const pre = o.n.includes('：') ? o.n.slice(0, o.n.indexOf('：') + 1) : ''; o.n = pre + qSeasonN(pick(Q_LAYER[o.z][o.cell])); } } }
  if (!(o.boss || o.boss2 || o.rv)) { if (o.D) o.D = Math.round(o.D * CELL_D[o.cell]); if (o.reward) o.reward = Math.round(o.reward * [.9, 1, 1.15, 1.3][o.cell]); if (o.n && !o.n.includes('：')) o.n = `${CELL_N[o.z][o.cell]}：${o.n}`; } }
function cellTagAll(){ try { (S.offers || []).forEach(cellTag); (S.agTasks || []).forEach(cellTag); } catch (e) { console.error(e); } }
// ---------- 畫：地底的層、土塊地板、藤蔓、據點、安全點、岔路口木牌 ----------
const WC = { wall:['#5a3a2a', '#4a2f22', '#3d261c', '#311f18'], blk:'#8a5a36', blk2:'#6a4228', top:'#74c058', ol:'#3f2631', vine:'#3c8c46', vine2:'#5bb05a', leaf:'#74c058' };
// 採集工分地區（12/15）：各區當地採集工（背景人物）：草原村子的人、森林獵人小屋、荒地綠洲營地、礦坑礦工營地、海岸小漁港、雪山山屋、魔王城前線堡壘
const GATH_LOOK = [['#6f9a4a', '#b0884a', '#5a7a9a'], ['#4e6b3a', '#7a5a34', '#5d7b4a'], ['#d8c08a', '#c07a3a', '#e0d4b0'], ['#6a5a4a', '#8a6a3a', '#4a4a52'], ['#3a6a9a', '#e8e0c8', '#2f5a7a'], ['#b03a3a', '#e8e8f0', '#5a6a8a'], ['#4a3a52', '#6a2a2a', '#3a3a3a']].map((L, z) => L.map((c, i) => ({ seed:'gath' + z + '_' + i, name:'', sex:i === 1 ? 'f' : 'm', age:[30, 24, 46][i], _cloth:c })));
const GATH_HAT = [[{"y": "#e6c46a", "r": "#b8443a"}, ["......OOOOOOOO......", ".....OyyyyyyyyO.....", ".....OyyyyyyyyO.....", "...OOOrrrrrrrrOOO...", "..OyyyyyyyyyyyyyyO..", "..OOOOOOOOOOOOOOOO.."]], [{"g": "#4f7a3a", "d": "#33502a", "R": "#d24a3a"}, ["..............RR....", "......OOOOOOORR.....", ".....OgggggggggO....", "....OgggggggggggO...", "....OddddddddddddO..", "....OOOOOOOOOOOOOO.."]], [{"w": "#efe2c2", "v": "#c9a46a"}, ["......OOOOOOOO......", "....OOwwwwwwwwOO....", "...OwwvvwwwwvvwwO...", "...OwwwwvvvvwwwwO...", "...OOwwwwwwwwwwOO...", "....OOOOOOOOOOOO...."]], [{"y": "#f0c030", "L": "#fff7b0"}, ["......OOOOOOOO......", ".....OyyyLLyyyO.....", "....OyyyyLLyyyyO....", "....OyyyyyyyyyyO....", "..OOOyyyyyyyyyyOOO..", "..OyyyyyyyyyyyyyyO..", "..OOOOOOOOOOOOOOOO.."]], [{"b": "#3a5f86", "w": "#e8e4d8"}, ["......OOOOOOOO......", ".....ObbbbbbbbO.....", ".....ObbbbbbbbO.....", ".....OwwwwwwwwO.....", "...OObbbbbbbbbbOO...", "..ObbbbbbbbbbbbbbO..", "..OOOOOOOOOOOOOOOO.."]], [{"r": "#c63c3c", "R": "#9a2a2a", "w": "#f4f4f8"}, ["........OOOO........", ".......OwwwwO.......", "......OOwwwwOO......", ".....OrrrrrrrrO.....", "....OrrRrrRrrRrO....", "....OrrrrrrrrrrO....", "....OwwwwwwwwwwO....", "....OOOOOOOOOOOO...."]], [{"i": "#9aa4b8", "I": "#6a7488", "h": "#d8dee8"}, ["......OOOOOOOO......", ".....OihiiiiiiO.....", "....OihiiiiiiiiO....", "....OiiiiiiiiiiO....", "....OiiiiiiiiiiO....", "....OIIIIIIIIIIO....", "....OOOOOOOOOOOO...."]]];
// 採集工分地區（開發者 12/15，草圖_各區採集工帽子「帽子可以」、「稍微蓋住頭髮」）：小人上面加當地帽子，外框兩格粗；做好一張存起來
const GATH_CV = {};
function gathCv(z, i){ const k = z + '_' + i; if (GATH_CV[k]) return GATH_CV[k]; const P = GATH_LOOK[z][i], src = kenCanvas(P, 'idle', 0, 'normal', false), o = document.createElement('canvas'); o.width = src.width; o.height = src.height; const g = o.getContext('2d'); g.drawImage(src, 0, 0);
  const [C, T] = GATH_HAT[z], OUT = KEN_COL['#'], y0 = 22 + (T.length < 7 ? 1 : 0), D = g.getImageData(0, 0, o.width, o.height).data, add = [];
  T.forEach((row, j) => [...row].forEach((ch, x) => { if (ch !== 'O') return; [[1, 0], [-1, 0], [0, -1]].forEach(([dx, dy]) => { const X = 14 + x + dx, Y = y0 + j + dy; if (!D[(Y * o.width + X) * 4 + 3]) add.push([X, Y]); }); }));
  T.forEach((row, j) => [...row].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === 'O' ? OUT : C[ch]; g.fillRect(14 + x, y0 + j, 1, 1); }));
  g.fillStyle = OUT; add.forEach(([X, Y]) => g.fillRect(X, Y, 1, 1));
  return GATH_CV[k] = o; }
function gathDraw(z, i, x, y, left){ const cv = gathCv(z, i), t = ctx.getTransform(), p = Math.max(1, Math.round(KEN_SCALE * t.a)), sx = Math.round(t.a * x + t.e), sy = Math.round(t.d * y + t.f);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (left) { ctx.translate(sx, 0); ctx.scale(-1, 1); ctx.drawImage(cv, -24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p); } else ctx.drawImage(cv, sx - 24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p);
  ctx.restore(); }
// §A3-4 據點晚上亮窗：照圖上的格子（左、上、寬、高），改圖要一起改。光會碰到他的那幾扇先不亮；他騎馬、搭車經過時放寬
const POST_WIN = { outpost_forest:[[53, 40, 11, 10], [91, 40, 11, 10]], outpost_oasis:[[72, 11, 10, 8], [50, 38, 11, 10], [93, 38, 11, 10]], outpost_mine:[[50, 40, 9, 10], [95, 40, 9, 10], [65, 37, 5, 6], [85, 37, 5, 6]],
  outpost_coast:[[46, 47, 11, 10], [86, 47, 11, 10], [11, 22, 8, 6]], outpost_snow:[[71, 30, 13, 10], [53, 52, 10, 9], [92, 52, 10, 9]], outpost_front:[[73, 24, 10, 9], [46, 40, 8, 10], [102, 40, 8, 10], [60, 47, 5, 6], [91, 47, 5, 6]] };
function postLit(z, x, gb){ const nm = OUTPOST[z], F = BFRONT[nm], im = BFIMG[nm]; if (!F || !im || !im.complete || !im.naturalWidth || (hourOf() >= 7.5 && hourOf() < 18)) return; const h = H(), t = ctx.getTransform(), y0 = gb - F[1], ew = h.leg ? 36 : 12, eh = h.leg ? 60 : 34;
  (POST_WIN[nm] || []).forEach(([a, b, w, hh], i) => { if (!heroHidden(h) && h.x > x + a - ew && h.x < x + a + w + ew && Math.abs(h.y - y0 - b) < eh) return; const k = 'post' + nm + i; let c = CAP_LIT.get(k);
    if (!c) { c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'); g.drawImage(im, -a, -b); const D = g.getImageData(0, 0, w, hh), d = D.data; for (let j = 0; j < d.length; j += 4) if (!(d[j + 3] && d[j] > 225 && d[j + 1] > 125 && d[j + 2] < 205 && d[j] - d[j + 2] > 50)) d[j + 3] = 0; g.putImageData(D, 0, 0); CAP_LIT.set(k, c); }
    BLD_LIT.push([c, t.a * (Math.round(x) + a) + t.e, t.d * (y0 + b) + t.f, w * t.a, hh * t.d]); }); }
const OUTPOST = ['', 'outpost_forest', 'outpost_oasis', 'outpost_mine', 'outpost_coast', 'outpost_snow', 'outpost_front'], SAFEP = ['safe_wild', 'safe_forest', 'safe_base', 'safe_mine', 'safe_coast', 'safe_snow', 'safe_front'];
// v19.59 野外每層的樹（照草圖 02-03：森林是 Kenney 樹一排；其他路線用自己的東西）、變暗的小圖、藤蔓一節（design-wip design/ui/k2/vine.py）
const WTREE = [['tree', 'bush', 'treeM'], ['tree', 'treeD', 'treeM'], ['cactus', 'rock', 'satree'], ['rock', 'crys', 'rock', 'pillar2'], ['tree', 'rock', 'bush'], ['stree', 'streeD', 'streeM'], ['pillar2', 'skull', 'rock']];
const WLAY = { 6:[null, [['pillar2', 'dbone', 'dcan', 'pillar2', 'skull', 'dcan'], 14], [['dcan', 'pillar2', 'dbone', 'skull', 'dcan', 'pillar2'], 13], [['skull', 'dbone', 'dcan', 'skull', 'dbone', 'dcanR'], 12]], 5:[null, [['stree', 'srock', 'snowb', 'stree', 'srock', 'snowb'], 13], [['srock', 'icec', 'snowb', 'srock', 'icec', 'srock'], 11], [['icec', 'srock', 'icecB', 'icec', 'srock', 'icecB'], 10]], 4:[null, [['cpeb', 'cpeb', 'cpeb', 'cstar', 'cpeb', 'cshell', 'cpeb'], 9], [['cpeb', 'ccor', 'cpeb', 'ccorP', 'cstar', 'cpeb', 'cshell', 'cpeb'], 9], [['ccorP', 'cpeb', 'ccor', 'ccorP', 'cpeb', 'cstar', 'cshell', 'ccorP'], 9]], 3:[null, [['mrock', 'mrock', 'crys', 'mrock', 'pillar2', 'mrock'], 16], [['mrock', 'crys', 'mrock', 'mrock', 'crysP', 'mrock'], 15], [['mrock', 'crysP', 'mrock', 'skull', 'mrock', 'mrock'], 14]], 2:[null, [['cactus', 'rock', 'satree'], 14], [['rock', 'pillar2', 'cactus'], 12], [['pillar2', 'skull', 'rock'], 11]], 0:[null, [['bush', 'bush', 'sprout'], 22], [['tree', 'bush', 'treeM', 'tree'], 13], [['treeD', 'treeM', 'treeD'], 9]] };   // v19.67：草原平地＝矮草叢、茂林草原＝樹叢、草原深處＝又密又暗的樹
const WDK = {};
// v19.74（開發者 16:47「道路要依照地區進行重繪」）：每個地區自己的顏色——天空、遠山、地面那層的背景、路（上緣、路面、小點）、層和層之間的土牆（橫的岩層）、洞口旁的草叢
const ZT = { 2:{ sky:'#f6e8c8', far:'#e9cc92', far2:'#dcb676', gb:'#efd7a2', rim:'#f4dca4', body:'#dcb474', spk:'#c49a5a', wall:['#c9945a', '#b9844e', '#a87442'], bush:'cactus', path:'#e6c58a', rope:1 },
  3:{ sky:'#e3e6ea', far:'#b6b5ba', far2:'#8c8178', gb:'#a39686', rim:'#c9bba6', body:'#a8957f', spk:'#7a6a5a', wall:['#5a5048', '#4e453e', '#433a33'], bush:'rock', path:'#f6efdd', ladder:1, mine:1, jag:1 },
  4:{ sky:'#e8fbfa', far:'#a8dcb0', far2:'#a8dcb0', gb:'#fdf0c4', rim:'#fff6d2', body:'#fbe6a8', spk:'#e6c98a', wall:['#4e5c6a', '#3e4855', '#6a8494'], bush:'bush', path:'#f6e2a8', chain:1, sea:1 },
  5:{ sky:'#dce8f2', far:'#9fb4c8', far2:'#eef4fa', gb:'#f2f7fb', rim:'#ffffff', body:'#e4edf5', spk:'#bfd0e2', wall:['#7f98b0', '#64798f', '#a9c6de'], bush:'srock', path:'#eef4fa', climb:1, snow:1 },
  6:{ sky:'#2e2440', far:'#231a30', far2:'#4a2e4a', gb:'#3e3248', rim:'#8a809a', body:'#625a72', spk:'#463e54', wall:['#4a4258', '#3a3346', '#5c546c'], bush:'skull', path:'#6a607a', bone:1, demon:1 } };   // v19.83 魔王城（開發者 12/6「換下一個魔王城」，直接做在桌面版當草圖）：暗紫夜空＋紅月、遠處魔王城的剪影（窗戶亮著）、石板路；地下是城裡的石磚牆＋火把＋紅旗，層和層之間骨頭梯   // v19.81 雪山（開發者 12/6 選「直接做在桌面版當草圖」「登山繩＋岩釘」）：淡藍灰天空、白頂大山、會飄的雪、雪地路；地下是冰岩壁＋冰柱，層和層之間紅色登山繩   // v19.76 海岸（照開發者草圖 海岸_第一版）：淡青天空、淡綠遠山、大海＋白浪、沙灘、沙地路；地下是灰藍岩壁＋海草，層和層之間用鐵鍊   // v19.75 礦坑：灰色岩山＋礦坑口、碎石路、地下是坑道（石塊牆、木頭支架、吊燈、礦石），層和層之間用木梯   // rope：層和層之間用繩索（開發者 16:52「荒地不應該是藤蔓，換繩索」）
function themeFloor(T, x0, x1, y, f){ const m = c => f ? monMix(c, '#140e28', f) : c, w = x1 - x0;
  VG.fillStyle = m(T.body); VG.fillRect(x0, y, w, 16); VG.fillStyle = m(T.rim); VG.fillRect(x0, y, w, 3); VG.fillStyle = m(T.spk); for (let x = x0 + 3, i = 0; x < x1; x += 7, i++) VG.fillRect(x, y + 5 + (i * 5) % 8, 2, 1);
  VG.fillStyle = WC.ol; VG.fillRect(x0, y + 16, w, 2); }
// 出口：從路面往右上斜著伸向遠處的小路、盡頭兩邊各一叢草、木牌立在路口左邊（跟草原的岔路同一套）
function drawExit(x, G0, names){ x = Math.round(x); const o = '#3f2631', L = [].concat(names), top = G0 - 18 - 13 * L.length;   // v19.86：最右端的路標——一根木柱、往右指的箭頭牌子（外框 2 格），寫著往哪裡；王都兩塊疊起來
  ctx.fillStyle = o; ctx.fillRect(x - 3, top, 6, G0 - top + 1); ctx.fillStyle = '#a8763e'; ctx.fillRect(x - 1, top + 2, 2, G0 - top - 2);
  ctx.font = fz(8) + 'px Cubic11, sans-serif';
  L.forEach((n, i) => { const t = '往' + n, w = Math.ceil(ctx.measureText(t).width), y = top + 3 + i * 13, bx = x - w - 10, ex = x + 4;
    ctx.fillStyle = o; ctx.beginPath(); ctx.moveTo(bx - 2, y - 2); ctx.lineTo(ex, y - 2); ctx.lineTo(ex + 8, y + 5); ctx.lineTo(ex, y + 12); ctx.lineTo(bx - 2, y + 12); ctx.fill();
    ctx.fillStyle = '#d9a066'; ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(ex, y); ctx.lineTo(ex + 5, y + 5); ctx.lineTo(ex, y + 10); ctx.lineTo(bx, y + 10); ctx.fill(); ctx.fillStyle = '#f0c48a'; ctx.fillRect(bx, y, ex - bx, 1);
    ctx.fillStyle = o; ctx.fillText(t, bx + 3, y + 8); }); }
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
// 坑道：石塊牆＋木頭支架＋吊燈＋牆上的礦石。§K-順（方絢 12/27「下雪野外稍微卡頓」）：岩壁、裂縫不會動，先畫好存起來（UBP）；鐘乳石、礦石、木架、吊燈每次畫（mineLive），只畫看得到的
const UB_BAD = {};   // 存不起來的那區記著，這次就不再試
let UBP = '';   // 存背景時：still＝不會動的、over＝蓋在燈和火把前面的；平常是空的
const ubSee = (x, w) => { const hw = 180 / cam.z + 4; return x + w > cam.x - hw && x < cam.x + hw; };
function mineWall(z, c, x0, x1, yA, yB, f, now){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z];
  { const W0 = monMix(T.wall[0], '#000000', f), sh = [monMix(T.wall[1], '#000000', f), monMix(T.wall[2], '#000000', f + .1), monMix(T.wall[0], '#ffffff', .06)];   // v19.75（開發者 17:12「下層的背景不像在礦坑裡」）：凹凸不平的岩壁（深淺一塊一塊）＋從天花板垂下的鐘乳石＋裂縫，不再是整齊的石磚
    for (let y = yA; y < yB; y += 4) for (let x = x0 - (x0 % 4); x < x1 + 14; x += 4) { const v = Math.sin(x / 19 + y / 11 + c) + Math.sin(x / 7.3 - y / 9 + z) * .7 + rnd(x * 3 + y * 7) * .6; if (v > 1.1) { VG.fillStyle = sh[2]; VG.fillRect(x, y, 5, 5); } else if (v < -1.1) { VG.fillStyle = sh[1]; VG.fillRect(x, y, 5, 5); } else if (v < -.4) { VG.fillStyle = sh[0]; VG.fillRect(x, y, 5, 5); } }
    VG.fillStyle = monMix(W0, '#000000', .35); for (let i = 0; i < (x1 - x0) / 60; i++) { let x = Math.round(x0 + rnd(i * 17 + 9) * (x1 - x0)), y = Math.round(yA + 14 + rnd(i * 23 + 4) * (yB - yA - 34)); for (let k = 0; k < 9; k++) { VG.fillRect(x, y, 2, 2); x += rnd(i + k * 5) > .5 ? 2 : -2; y += 2; } }   // 裂縫
  }
  if (!UBP) mineLive(z, c, x0, x1, yA, yB, f, now); }
function mineLive(z, c, x0, x1, yA, yB, f, now){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z], gy = RY1 + c * DH, sh1 = monMix(T.wall[2], '#000000', f + .1);
    for (let x = x0, i = 0; x < x1 + 14; i++) { const w = 6 + Math.round(rnd(i * 31 + 2) * 8), h = 4 + Math.round(rnd(i * 13 + 7) * 12); if (ubSee(x, w)) { ctx.fillStyle = '#2e2420'; ctx.beginPath(); ctx.moveTo(x, yA); ctx.lineTo(x + w, yA); ctx.lineTo(x + w / 2, yA + h + 2); ctx.fill(); ctx.fillStyle = sh1; ctx.beginPath(); ctx.moveTo(x + 2, yA); ctx.lineTo(x + w - 2, yA); ctx.lineTo(x + w / 2, yA + h); ctx.fill(); } x += w + 4 + Math.round(rnd(i * 7 + 1) * 26); }   // 鐘乳石
    ctx.fillStyle = 'rgba(10,6,18,.22)'; ctx.fillRect(x0, yA, x1 - x0 + 14, 6);
  for (let i = 0; i < (x1 - x0) / 40; i++) { const x = Math.round(x0 + 6 + rnd(i * 13 + 5) * (x1 - x0 - 12)), y = Math.round(yA + 10 + rnd(i * 7 + 3) * (yB - yA - 30)); if (!ubSee(x, 3)) continue; ctx.fillStyle = c === 3 ? '#c49af0' : i % 3 ? '#8fd3f4' : '#e8b84a'; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); }
  const lad = [VINEX(z, c - 1), c < 3 ? VINEX(z, c) : -999], step = 112;
  for (let x = x0 + 70 + c * 30; x < x1 - 30; x += step) { if (lad.some(v => Math.abs(v - x - 24) < 44) || !ubSee(x - 8, 70)) continue; const top = gy - 46;
    ctx.drawImage(akBeam(f), x - 5, top - 2);   // §美-1 v23.09（第 5 條）：木架、吊燈重畫（亮邊暗邊、木紋、鐵箍，外框 2 格）
    const lx = x + 25, ly = top + 10; ctx.fillStyle = 'rgba(255,214,120,.16)'; ctx.beginPath(); ctx.arc(lx, ly, 13 + Math.sin(now / 300 + x) * 1, 0, 7); ctx.fill(); ctx.drawImage(akLantern(), lx - 5, top + 3); } }
let ROPET = null;
function ropeTile(){ if (ROPET) return ROPET; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');   // v19.74：繩索一節（16 格，外框 2 格、兩股麻繩扭在一起、每節一個結）
  g.fillStyle = '#3f2631'; g.fillRect(4, 0, 8, 16); g.fillStyle = '#c9a26c'; g.fillRect(6, 0, 4, 16); g.fillStyle = '#9c7646';   // v19.74（開發者 16:58「繩索要邊匡兩格粗」）：外框左右各 2 格
  for (let y = 0; y < 16; y += 4) { g.fillRect(6, y, 2, 2); g.fillRect(8, y + 2, 2, 2); } g.fillStyle = '#e2c494'; for (let y = 1; y < 16; y += 4) g.fillRect(8, y, 1, 1);
  g.fillStyle = '#3f2631'; g.fillRect(2, 9, 12, 7); g.fillStyle = '#b48a56'; g.fillRect(4, 11, 8, 3); g.fillStyle = '#e2c494'; g.fillRect(5, 11, 2, 1); return ROPET = c; }
function drawStake(x, y){ ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 4, y - 14, 8, 15); ctx.fillRect(x - 5, y - 16, 10, 4); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x - 2, y - 12, 4, 11); ctx.fillStyle = '#c08a56'; ctx.fillRect(x - 2, y - 12, 1, 11); }   // 綁繩子的木樁
let VINET = null;
function vineTile(){ if (VINET) return VINET; const R = ['....aabcbbaa....', '..aaaabcbbaa....', '.aaaaabcbbaa....', 'aaadccbcbbaa....', 'aacccccbcbbaa...', 'aaacccabcbbaa...', '.aaaaaabcbbaa...', '..aaaaabcbbaa...', '.....aabcbbaa...', '.....aabcbbaaa..', '.....aabcbbaaaa.', '.....aabcbbdcaaa', '....aabcbbccccaa', '....aabcbbcccaaa', '....aabcbbaaaaa.', '....aabcbbaaaa..'], P = { a:'#3f2631', b:'#3c8c46', c:'#78be60', d:'#aadc82' };
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); return VINET = c; }
// v19.76 海岸自己畫的東西（開發者 12/6「由你製作的新圖都是使用兩格粗的邊匡」→ px2 自動在圖案外面描 2 格外框）
function px2(R, P){ const h = R.length, w = R[0].length, c = document.createElement('canvas'); c.width = w + 4; c.height = h + 4; const g = c.getContext('2d'), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && R[y][x] !== '.';
  for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) { if (on(x, y)) { g.fillStyle = P[R[y][x]]; g.fillRect(x + 2, y + 2, 1, 1); continue; } let n = 0; for (let dy = -2; dy <= 2 && !n; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && on(x + dx, y + dy)) { n = 1; break; } if (n) { g.fillStyle = '#3f2631'; g.fillRect(x + 2, y + 2, 1, 1); } }
  return c; }
function coastArt(){ if (RIDE_CACHE.has('wild:cstarB')) return; const S1 = (k, R, P) => RIDE_CACHE.set('wild:' + k, px2(R, P));
  S1('cstarB', ['....l....', '...lyy...', 'lyyyyyyyd', '.yyycyyd.', '..yyyyd..', '.yyd.yyd.', '.yd...dd.'], { l:'#ffe68a', y:'#f4c84a', d:'#d89a2a', c:'#e8903a' });   // 沙灘上的黃色海星
  S1('cstar', ['..y..', 'yyyyy', '.yyy.', '.y.y.'], { y:'#f08a4a' });   // 下面幾層的小海星
  S1('cshell', ['.pll.', 'ppppp', 'pdpdp'], { p:'#f4a8b8', l:'#ffd6de', d:'#d0788a' });   // 粉紅小貝殼
  S1('cpeb', ['.llbbb..', 'lbbbbbbb', 'bbbbbbbd', '.bbbddd.'], { b:'#5a5478', l:'#7a7498', d:'#433e5c' });   // 紫灰色圓石頭
  const cor = (y, d) => ({ y, d }), CR = ['y.y...y', 'y.y.y.y', '.yy.yy.', '..yyy..', '...y...', '...d...', '..ddd..'];
  S1('ccor', CR, cor('#f0a050', '#c87838')); S1('ccorP', CR, cor('#e0607a', '#b04862')); }   // 珊瑚（橘、粉紅）
let CHAINT = null;
function chainTile(){ if (CHAINT) return CHAINT; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), o = '#3f2631', m = '#c8c4cc', hl = '#ecebf0', sd = '#8c8898';   // v19.76：鐵鍊一節（正面一個環＋側面一個環，外框 2 格）
  g.fillStyle = o; g.fillRect(3, 0, 10, 10); g.fillRect(5, 10, 6, 6); g.clearRect(7, 4, 2, 2); g.fillStyle = m; g.fillRect(5, 2, 6, 2); g.fillRect(5, 6, 6, 2); g.fillRect(5, 4, 2, 2); g.fillRect(9, 4, 2, 2); g.fillRect(7, 10, 2, 6);
  g.fillStyle = hl; g.fillRect(5, 2, 4, 1); g.fillRect(5, 3, 1, 3); g.fillRect(7, 10, 1, 6); g.fillStyle = sd; g.fillRect(6, 7, 5, 1); g.fillRect(10, 4, 1, 3); return CHAINT = c; }
function drawBollard(x, y){ const o = '#3f2631'; ctx.fillStyle = o; ctx.fillRect(x - 7, y - 16, 14, 14); ctx.fillRect(x - 9, y - 4, 18, 5); ctx.fillStyle = '#c8c4cc'; ctx.fillRect(x - 5, y - 14, 10, 10); ctx.fillRect(x - 7, y - 2, 14, 1);   // 鐵鍊頂端的鐵環座（外框 2 格）
  ctx.fillStyle = '#ecebf0'; ctx.fillRect(x - 5, y - 14, 10, 1); ctx.fillRect(x - 5, y - 14, 1, 10); ctx.fillStyle = o; ctx.fillRect(x - 3, y - 12, 6, 6); ctx.fillStyle = '#e8f6fa'; ctx.fillRect(x - 1, y - 10, 2, 2); }
function coastBack(T, x0, x1, yF, now){ const W = x1 - x0 + 14, rnd = i => ((i * 9301 + 4 * 49297 + 77) % 233280) / 233280;   // 遠山、大海（越遠越淺）、白色浪花、沙灘
  ctx.fillStyle = T.far; ctx.beginPath(); ctx.moveTo(x0, 74); for (let x = x0 - (x0 % 22), i = Math.floor(x0 / 22); x <= x1 + 36; x += 22, i++) ctx.lineTo(x, 66 - Math.round(Math.sin(i * .5) * 3 + Math.sin(i * .23 + 1) * 5)); ctx.lineTo(x1 + 36, 74); ctx.fill();
  [[70, 2, '#8fd0f4'], [72, 20, '#5cb8f2'], [92, 16, '#52aeea'], [108, 16, '#4aa2e2']].forEach(([y, h, col]) => { ctx.fillStyle = col; ctx.fillRect(x0, y, W, h); });
  ctx.fillStyle = '#e8f8ff'; for (let i = 0; i < W / 26; i++) { const x = Math.round(x0 + rnd(i * 7 + 1) * W), y = 76 + Math.round(rnd(i * 13 + 5) * 38); ctx.fillRect(x, y, 4, 1); if (i % 3 === 0) ctx.fillRect(x + 1, y + 3, 3, 1); }
  const sh = Math.sin(now / 900) * 1.5; ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.moveTo(x0, yF + 4); for (let x = x0 - (x0 % 6); x <= x1 + 20; x += 6) ctx.lineTo(x, 118 + Math.round(Math.sin(x / 17) * 1.5 + Math.sin(x / 7) + sh)); ctx.lineTo(x1 + 20, yF + 4); ctx.fill();
  ctx.fillStyle = T.gb; ctx.beginPath(); ctx.moveTo(x0, yF + 4); for (let x = x0 - (x0 % 6); x <= x1 + 20; x += 6) ctx.lineTo(x, 121 + Math.round(Math.sin(x / 17) * 1.5 + Math.sin(x / 7) + sh)); ctx.lineTo(x1 + 20, yF + 4); ctx.fill(); }
function coastWall(z, c, x0, x1, yA, yB, f){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z], lt = monMix(T.wall[2], '#000000', f), dk = monMix(T.wall[1], '#000000', f);   // 灰藍岩壁（一塊一塊深淺）＋從天花板垂下的海草＋小水泡
  for (let y = yA; y < yB; y += 4) for (let x = x0 - (x0 % 4); x < x1 + 14; x += 4) { const v = Math.sin(x / 17 + y / 10 + c) + Math.sin(x / 6.7 - y / 8 + z) * .7 + rnd(x * 3 + y * 7) * .6; if (v > 1) { VG.fillStyle = lt; VG.fillRect(x, y, 4, 4); } else if (v < -1.05) { VG.fillStyle = dk; VG.fillRect(x, y, 4, 4); } }
  VG.fillStyle = '#e8f6fa'; for (let i = 0; i < (x1 - x0) / 50; i++) VG.fillRect(Math.round(x0 + rnd(i * 19 + 3) * (x1 - x0)), Math.round(yA + 14 + rnd(i * 29 + 8) * (yB - yA - 34)), 1, 1);
  const o = monMix('#22301e', '#000000', f), g1 = monMix('#3c8c46', '#000000', f), g2 = monMix('#5bb05a', '#000000', f);
  for (let x = x0 + 4, i = 0; x < x1 + 10; i++) { const len = 8 + Math.round(rnd(i * 11 + 4) * 10); for (let y = yA + 2, k = 0; y < yA + 2 + len; y += 2, k++) { const ox = Math.round(Math.sin(k / 2 + i) * 1); VG.fillStyle = o; VG.fillRect(x + ox - 2, y, 6, 2); VG.fillStyle = k % 3 ? g1 : g2; VG.fillRect(x + ox, y, 2, 2); } VG.fillStyle = o; VG.fillRect(x - 1, yA + 2 + len, 4, 2); x += 16 + Math.round(rnd(i * 7 + 2) * 22); } }
function snowArt(){ if (RIDE_CACHE.has('wild:srock')) return; const S1 = (k, R, P) => RIDE_CACHE.set('wild:' + k, px2(R, P));   // v19.81 雪山自己畫的小東西（外框 2 格）
  S1('srock', ['...wwww...', '.wwwwwwww.', 'wwgggggwww', 'gglggggggd', 'gggggggddd', '.ggggdddd.'], { w:'#ffffff', g:'#8f9cab', l:'#b4c0cc', d:'#6c7888' });   // 頂上積雪的灰石頭
  S1('snowb', ['...wwww....', '.wwwwwwwww.', 'wwwwwwwwwbb', 'wwwwwwwbbbb'], { w:'#ffffff', b:'#cfdeec' });   // 雪堆
  const ic = (a, l, d) => ({ a, l, d }), IR = ['..l..', '..l..', '.lad.', '.lad.', 'laaad', 'laaad'];
  S1('icec', IR, ic('#a8d8f4', '#eaf8ff', '#6fb0dc')); S1('icecB', ['...l...', '..lad..', '..lad..', '.laaad.', 'laaaaad', 'laaaaad'], ic('#a8d8f4', '#eaf8ff', '#6fb0dc')); }   // 冰晶（小、大）
let CLIMBT = null;
function climbTile(){ if (CLIMBT) return CLIMBT; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');   // v19.81：紅色登山繩一節（外框 2 格、兩股扭在一起）
  g.fillStyle = '#3f2631'; g.fillRect(4, 0, 8, 16); g.fillStyle = '#d84a4a'; g.fillRect(6, 0, 4, 16); g.fillStyle = '#a83232'; for (let y = 0; y < 16; y += 4) { g.fillRect(6, y, 2, 2); g.fillRect(8, y + 2, 2, 2); }
  g.fillStyle = '#f49a8a'; for (let y = 1; y < 16; y += 4) g.fillRect(8, y, 1, 1); return CLIMBT = c; }
function drawPiton(x, y){ const o = '#3f2631'; ctx.fillStyle = o; ctx.fillRect(x - 3, y - 12, 6, 13); ctx.fillRect(x - 7, y - 20, 14, 10); ctx.fillStyle = '#b8c0cc'; ctx.fillRect(x - 1, y - 10, 2, 10); ctx.fillRect(x - 5, y - 18, 10, 6);   // 岩釘：釘進雪地，頂上一個鐵環，登山繩從這裡垂下去
  ctx.fillStyle = '#e8ecf2'; ctx.fillRect(x - 5, y - 18, 10, 1); ctx.fillStyle = o; ctx.fillRect(x - 3, y - 16, 6, 2); ctx.fillStyle = '#d84a4a'; ctx.fillRect(x - 2, y - 13, 4, 3); }
function snowBack(T, x0, x1, yF, now){ const W = x1 - x0 + 14, rnd = i => ((i * 9301 + 5 * 49297 + 91) % 233280) / 233280;   // 遠處白頂大山、近一點的雪丘、雪地、飄雪
  for (let x = x0 - (x0 % 64) - 64, i = Math.floor(x0 / 64); x < x1 + 80; x += 64, i++) { const cx = x + Math.round(rnd(i) * 30), top = 30 + Math.round(rnd(i * 3 + 1) * 24), hw = 44 + Math.round(rnd(i * 5 + 2) * 20), base = 104;
    ctx.fillStyle = T.far; ctx.beginPath(); ctx.moveTo(cx - hw, base); ctx.lineTo(cx, top); ctx.lineTo(cx + hw, base); ctx.fill();
    const k = .38, sx = hw * k, sy = top + (base - top) * k; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(cx - sx, sy); ctx.lineTo(cx, top); ctx.lineTo(cx + sx, sy); for (let j = 3; j >= -3; j--) ctx.lineTo(cx + sx * j / 3, sy + (j % 2 ? 5 : 1)); ctx.fill(); }
  ctx.fillStyle = T.far2; ctx.beginPath(); ctx.moveTo(x0, yF + 4); for (let x = x0 - (x0 % 18); x <= x1 + 30; x += 18) ctx.lineTo(x, 100 - Math.round(Math.sin(x / 37) * 5 + Math.sin(x / 13) * 2)); ctx.lineTo(x1 + 30, yF + 4); ctx.fill();
  ctx.fillStyle = T.gb; ctx.fillRect(x0, 112, W, yF + 4 - 112); ctx.fillStyle = '#d6e3ef'; for (let x = x0, i = 0; x < x1 + 14; x += 11, i++) ctx.fillRect(x, 116 + (i * 7) % 22, 5, 1);
  ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < W / 9; i++) { const sp = .5 + rnd(i * 11 + 4), x = Math.round(x0 + rnd(i * 7 + 1) * W + Math.sin(now / 900 + i) * 3), y = Math.round((rnd(i * 13 + 5) * 150 + now / 60 * sp) % 150) - 10; if (y < yF - 2) ctx.fillRect(x, y, sp > 1.1 ? 2 : 1, sp > 1.1 ? 2 : 1); } }
function snowWall(z, c, x0, x1, yA, yB, f){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z], lt = monMix(T.wall[2], '#000000', f), dk = monMix(T.wall[1], '#000000', f);   // 冰岩壁（一塊一塊深淺）＋從天花板垂下的冰柱
  for (let y = yA; y < yB; y += 4) for (let x = x0 - (x0 % 4); x < x1 + 14; x += 4) { const v = Math.sin(x / 15 + y / 12 + c) + Math.sin(x / 7.1 - y / 7 + z) * .7 + rnd(x * 3 + y * 7) * .6; if (v > 1) { VG.fillStyle = lt; VG.fillRect(x, y, 4, 4); } else if (v < -1.05) { VG.fillStyle = dk; VG.fillRect(x, y, 4, 4); } }
  for (let x = x0 + 6, i = 0; x < x1 + 10; i++) { const w = 4 + 2 * Math.round(rnd(i * 31 + 2) * 2), len = 6 + Math.round(rnd(i * 13 + 7) * 10), y = yA + 2;
    VG.drawImage(akIce(w, len, f), x - 2, y - 2);   // §美-1 v23.09（第 6 條）：冰柱外框加到 2 格，形狀不變
    x += w + 10 + Math.round(rnd(i * 7 + 1) * 30); } }
function demonArt(){ if (RIDE_CACHE.has('wild:dbone')) return; const S1 = (k, R, P) => RIDE_CACHE.set('wild:' + k, px2(R, P));   // v19.83 魔王城自己畫的小東西（外框 2 格）
  S1('dbone', ['..ww....ww.', '.wbwwwwwwbw', '..wwwwwwww.', '....w.w....', '.wwwwwwwww.', 'wbbwwwwwbbw'], { w:'#e8e0cc', b:'#b8ac90' });   // 一堆骨頭
  const can = fl => ['.f.', '.F.', '.w.', '.w.', '.w.', 'ggg'].map(r => r), CP = f => ({ f, F:'#ffe68a', w:'#e8e0cc', g:'#8a809a' });
  S1('dcan', can(), CP('#f2a03a')); S1('dcanR', can(), CP('#e0503a')); }   // 蠟燭（橘火、紅火）
let BONET = null;
function boneTile(){ if (BONET) return BONET; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), o = '#3f2631', w = '#e8e0cc', b = '#b8ac90';   // v19.83：骨頭梯一節（兩根骨頭、中間一根骨頭橫木，外框 2 格）
  g.fillStyle = o; g.fillRect(0, 0, 6, 16); g.fillRect(10, 0, 6, 16); g.fillRect(6, 5, 4, 6); g.fillStyle = w; g.fillRect(2, 0, 2, 16); g.fillRect(12, 0, 2, 16); g.fillRect(6, 7, 4, 2);
  g.fillStyle = b; g.fillRect(3, 0, 1, 16); g.fillRect(13, 0, 1, 16); g.fillStyle = w; g.fillRect(1, 6, 4, 4); g.fillRect(11, 6, 4, 4); return BONET = c; }
function drawSkullTop(x, y){ const o = '#3f2631'; [-5, 5].forEach(d => { const sx = x + d; ctx.fillStyle = o; ctx.fillRect(sx - 5, y - 12, 10, 12); ctx.fillStyle = '#e8e0cc'; ctx.fillRect(sx - 3, y - 10, 6, 6); ctx.fillRect(sx - 2, y - 4, 4, 2); ctx.fillStyle = o; ctx.fillRect(sx - 2, y - 8, 1, 2); ctx.fillRect(sx + 1, y - 8, 1, 2); }); }   // 骨頭梯頂端兩顆骷髏頭
function demonBack(T, x0, x1, yF, now){ const W = x1 - x0 + 14, rnd = i => ((i * 9301 + 6 * 49297 + 57) % 233280) / 233280;   // 暗紫夜空（越近地平線越紅）、紅月、魔王城剪影、亮著的窗戶
  [[-2000, 2060, '#2e2440'], [60, 18, '#3c2a48'], [78, 14, '#4a2e4a'], [92, 14, '#5e3446']].forEach(([y, h, col]) => { ctx.fillStyle = col; ctx.fillRect(x0, y, W, h); });
  ctx.fillStyle = '#e8e0f0'; for (let i = 0; i < W / 30; i++) { if (Math.sin(now / 500 + i * 3) > .7) continue; ctx.fillRect(Math.round(x0 + rnd(i * 5 + 1) * W), Math.round(6 + rnd(i * 9 + 2) * 50), 1, 1); }   // 星星一閃一閃
  { const mx = Math.round(x0 + W * .72), my = 34; ctx.fillStyle = 'rgba(232,106,90,.18)'; ctx.beginPath(); ctx.arc(mx, my, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#3f2631'; ctx.beginPath(); ctx.arc(mx, my, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#e86a5a'; ctx.beginPath(); ctx.arc(mx, my, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#f49a8a'; ctx.fillRect(mx - 5, my - 5, 3, 3); }
  const base = 106; ctx.fillStyle = T.far;
  for (let x = x0 - 20, i = 0; x < x1 + 30; i++) { const w = 18 + Math.round(rnd(i * 7 + 3) * 26), h = 16 + Math.round(rnd(i * 11 + 5) * 22); ctx.fillRect(x, base - h, w, h);
    for (let k = x; k < x + w - 2; k += 6) ctx.fillRect(k, base - h - 3, 3, 3);   // 城垛
    if (i % 3 === 1) { const tx = x + Math.round(w / 2) - 5, th = h + 18 + Math.round(rnd(i * 13) * 16); ctx.fillRect(tx, base - th, 10, th); ctx.beginPath(); ctx.moveTo(tx - 3, base - th); ctx.lineTo(tx + 5, base - th - 14); ctx.lineTo(tx + 13, base - th); ctx.fill();
      ctx.fillStyle = Math.sin(now / 700 + i) > -.6 ? '#f2c14e' : '#a8803a'; ctx.fillRect(tx + 4, base - th + 6, 2, 3); ctx.fillStyle = T.far; }
    ctx.fillStyle = '#f2c14e'; for (let k = 0; k < 2; k++) if (rnd(i * 17 + k) > .55) ctx.fillRect(x + 4 + Math.round(rnd(i * 19 + k) * (w - 8)), base - h + 6 + k * 6, 2, 3); ctx.fillStyle = T.far;
    x += w + 2 + Math.round(rnd(i * 5 + 9) * 10); }
  ctx.fillStyle = T.gb; ctx.fillRect(x0, base, W, yF + 4 - base); ctx.fillStyle = '#342a3e'; for (let x = x0, i = 0; x < x1 + 14; x += 13, i++) ctx.fillRect(x, base + 4 + (i * 7) % 26, 6, 1); }
function demonWall(z, c, x0, x1, yA, yB, f, now){ const rnd = i => ((i * 9301 + z * 49297 + c * 777 + 233) % 233280) / 233280, T = ZT[z], m = monMix('#2a2232', '#000000', f), lt = monMix(T.wall[2], '#000000', f);   // 城裡的石磚牆（灰縫 2 格）＋火把＋紅旗
  for (let y = yA + 2, r = 0; y < yB; y += 10, r++) { VG.fillStyle = m; VG.fillRect(x0, y, x1 - x0 + 14, 2); for (let x = x0 - (x0 % 20) + (r % 2 ? 10 : 0); x < x1 + 14; x += 20) { VG.fillRect(x, y, 2, 10); if (rnd(x * 3 + r) > .8) { VG.fillStyle = lt; VG.fillRect(x + 2, y + 2, 18, 8); VG.fillStyle = m; } } }
  demonDeco(z, c, x0, x1, yA, f, now, UBP ? 1 : 0); }
// 旗子不會動、火把會：part 0＝都畫、1＝只畫旗子（存起來的那張）、2＝只畫火把
function demonDeco(z, c, x0, x1, yA, f, now, part){
  const R = [VINEX(z, c - 1), c < 3 ? VINEX(z, c) : -999];
  for (let x = x0 + 50 + c * 24, i = 0; x < x1 - 20; x += 96, i++) { if (R.some(v => Math.abs(v - x) < 30)) continue; const y = yA + 18;
    if (i % 2) { if (part !== 2) VG.drawImage(akFlag(f), x - 10, y - 8); continue; }   // §美-1 v23.09（第 5 條）：紅旗、火把重畫（外框 2 格、有明暗）
    if (part === 1 || !ubSee(x - 18, 36)) continue; const fl = Math.sin(now / 120 + x) > 0 ? 1 : 0; ctx.fillStyle = 'rgba(255,170,90,.16)'; ctx.beginPath(); ctx.arc(x, y + 2, 14 + fl, 0, 7); ctx.fill();   // 火把：亮光＋火焰會閃
    ctx.drawImage(akTorch(fl), x - 7, y - 14); } }
// v22.35（開發者 12/16「手機很燙」→ 依建議：背景先畫好存起來）：每區的地面拆成兩段——天空和遠山（mode 1，每次畫）、其他（mode 2：草地、路、樹、每層的土牆和土塊）。
//   草原、森林、荒地沒有會動的東西，mode 2 先畫好存起來（map.js bgCache）；礦坑的吊燈、海岸的浪、雪山的雪、魔王城的火把會動，那幾區會動的另外每次畫，其他一樣存起來（12/27 §K-順）。
function underBase(z, now, x0, x1, mode){ const A = mode !== 2, B = mode !== 1;
  const gl = c => RY1 + c * DH, rnd = i => ((i * 9301 + z * 49297 + 233) % 233280) / 233280;
  if (z === 0) { const yF = gl(0) - 2;   // v19.61（照草圖 02-05／aff.py）：草原入口＝天空、淡綠遠山、一條草地、腳下兩排土塊（寬的橘色路），下面接土
    VG.save(); VG.beginPath(); VG.rect(x0, -2000, x1 - x0 + 14, yF + 2004); VG.clip(); if (A) { VG.fillStyle = VC.sky1; VG.fillRect(x0, -2000, x1 - x0 + 14, yF + 2004);
    VG.fillStyle = '#aac896'; VG.beginPath(); VG.moveTo(x0, yF); for (let x = x0 - (x0 % 26), i = Math.floor(x0 / 26); x <= x1 + 40; x += 26, i++) VG.lineTo(x, gl(0) - 50 - Math.round(Math.sin(i * .9) * 5 + Math.sin(i * .37 + 1) * 7)); VG.lineTo(x1 + 40, yF); VG.fill();
    } if (B) { VG.fillStyle = '#96c46e'; VG.fillRect(x0, gl(0) - 20, x1 - x0 + 14, 20); } VG.restore();
    if (B) { const ft = rideCanvas('frT', 'wild'); for (let x = x0; x < x1 + 14; x += 16) { const w = Math.min(16, x1 + 14 - x); VG.drawImage(ft, 0, 0, w, 16, x, gl(0) - 2, w, 16); }   // v20.78（開發者 12/7 選乙）：土塊從兩排變一排，跟下面幾層一樣
    VG.fillStyle = WC.ol; VG.fillRect(x0, gl(0) + 14, x1 - x0 + 14, 2); }
    if (mode === 0) underGate(); }  // v19.63：草原這頭也立著村口大門（走進去回村子）；v20.63（開發者「路標 農田 門口應該是在道路的後面」）：底部移到淺綠道路的後緣
  if (z >= 1) { const GB = ['', '#76a076', '#d9bd86', '#6e6458', '#86b4c4', '#dfe8ef', '#4e3f5a'][z], yT = 92, yF = gl(0) - 2;   // v19.59（照草圖 02-03 森林入口）：路線的地面那層也是細路——後面遠景、一排樹，腳下一排土塊（草原地面照 02-05 留寬路）
    const T = ZT[z];
    VG.save(); VG.beginPath(); VG.rect(x0, -2000, x1 - x0 + 14, yF + 2004); VG.clip(); if (A) { VG.fillStyle = T ? T.sky : VC.sky1; VG.fillRect(x0, -2000, x1 - x0 + 14, 2100); if (T && T.sea) coastBack(T, x0, x1, yF, now); else if (T && T.snow) snowBack(T, x0, x1, yF, now); else if (T && T.demon) demonBack(T, x0, x1, yF, now); else { VG.fillStyle = T ? T.far : '#76a076'; VG.beginPath(); VG.moveTo(x0, 100); for (let x = x0 - (x0 % 22), i = Math.floor(x0 / 22); x <= x1 + 36; x += 22, i++) VG.lineTo(x, 70 - Math.round(Math.sin(i * .9) * 4 + Math.sin(i * .37 + 1) * 6)); VG.lineTo(x1 + 36, 100); VG.fill(); VG.fillStyle = T ? T.gb : GB; VG.fillRect(x0, yT, x1 - x0 + 14, yF + 4 - yT); if (T) { VG.fillStyle = T.far2; VG.beginPath(); VG.moveTo(x0, yT + 6); for (let x = x0; x <= x1 + 20; x += 18) VG.lineTo(x, yT - 6 - Math.round(Math.sin(x / 41) * 6 + Math.sin(x / 17) * 2)); VG.lineTo(x1 + 20, yT + 6); VG.fill(); } }
    if (T && T.jag) { VG.fillStyle = T.far2; VG.beginPath(); VG.moveTo(x0, yF); for (let x = x0 - (x0 % 14), i = Math.floor(x0 / 14); x <= x1 + 28; x += 14, i++) VG.lineTo(x, 66 + (i % 2 ? 14 : 0) - Math.round(Math.sin(i * .5) * 10 + rnd(i) * 8)); VG.lineTo(x1 + 28, yF); VG.fill();   /* 礦坑：一整面尖尖的灰色岩山 */
      VG.fillStyle = monMix(T.far2, '#000000', .12); for (let x = x0, i = 0; x < x1 + 14; x += 9, i++) VG.fillRect(x, 84 + (i * 7) % 24, 5, 2);
      /* v19.75（開發者 17:05「也不要礦坑洞」）：山腳不放礦坑口 */ }   /* 荒地：近一點的沙丘 */   /* 蓋掉原本密密的樹，重畫天空和遠山 */
    if (z >= 3 && !T) { VG.translate(0, yF - 118); try { drawZoneBack(z, x0, x1, 'day'); } catch (e) {} VG.translate(0, 118 - yF); } }
    if (B) {
    const TS = WTREE[z] || WTREE[1], pk0 = Object.keys(KZ).find(k => KZ[k] === z), EXS = (EXITS[pk0] || []).map(k => exitX(pk0, k));   /* v19.74：岔路後面空出來，不放仙人掌石頭；v19.75 礦坑入口那層整排不放（開發者 17:04「礦坑第一層不要裝飾物」） */
    if (T && T.sea) { const sf = rideCanvas('cstarB', 'wild'), v0 = VINEX(z, 0); for (let x = safeEnd(z) + 14, i = 0; x < x1; x += 26, i++) { if (rnd(i * 5 + 3) < .3 || Math.abs(x + 6 - v0) < 34 || EXS.some(e => x + 13 > e - 30 && x < e + 66)) continue; VG.drawImage(sf, Math.round(x), WROAD() + 1 - sf.height); } }   /* v19.76 海岸：沙灘上只有幾隻海星 */
    for (let x = x0 - 4, i = 0; x < x1 + 14 && !(T && (T.mine || T.sea)); x += 12, i++) { const t = wDark(TS[Math.floor(rnd(i * 7 + 5) * TS.length)], .15); if (EXS.some(e => x + t.width > e - 22 && x < e + 66)) continue; VG.drawImage(t, Math.round(x), WROAD() + 1 - t.height); }
    }
    VG.restore();
    if (B) { VG.fillStyle = T ? T.path : '#96c46e'; VG.fillRect(x0, WROAD(), x1 - x0 + 14, gl(0) - 2 - WROAD()); VG.fillStyle = monMix(T ? T.path : '#96c46e', '#3f2631', .18); VG.fillRect(x0, WROAD(), x1 - x0 + 14, 1); } }   // v20.78：其他野外的第一層也一樣：一條道路（這區自己的路色）＋下面一排土塊，樹和裝飾在道路後面
  if (!B) return;   // 下面都是存起來的那張
  if (z && ZT[z]) themeFloor(ZT[z], x0, x1 + 14, gl(0) - 2, 0);
  else if (z) { const ft = wDark('frT', .05); for (let x = x0; x < x1 + 14; x += 16) VG.drawImage(ft, x, gl(0) - 2, Math.min(16, x1 + 14 - x), 16); VG.fillStyle = WC.ol; VG.fillRect(x0, gl(0) + 14, x1 - x0 + 14, 2); }   // 地面那層腳下也是一排土塊（草圖 02-03）
  for (let c = 1; c <= 3; c++) { const T = ZT[z], yA = gl(c - 1) + 14, yB = gl(c) + 2, col = monMix(T ? T.wall[0] : '#5c4232', '#000000', .13 * c);
    if (UBP === 'over') VG.clearRect(x0 - 8, yA, x1 - x0 + 30, yB - yA); else { VG.fillStyle = col; VG.fillRect(x0, yA, x1 - x0 + 14, yB - yA); }
    if (UBP === 'over') { /* 只要蓋在燈前面的樹、路、土塊 */ } else if (T && T.mine) mineWall(z, c, x0, x1, yA, yB, .13 * c, now); else if (T && T.sea) coastWall(z, c, x0, x1, yA, yB, .13 * c); else if (T && T.snow) snowWall(z, c, x0, x1, yA, yB, .13 * c); else if (T && T.demon) demonWall(z, c, x0, x1, yA, yB, .13 * c, now); else if (T) for (let k = 1; k < 3; k++) { VG.fillStyle = monMix(T.wall[k], '#000000', .13 * c); for (let x = x0; x < x1 + 14; x += 4) VG.fillRect(x, Math.round(yA + 8 + k * 9 + Math.sin(x / 23 + k) * 2), 4, 4); }   // 荒地：橫的岩層
    for (let i = 0; i < (T && (T.mine || T.sea || T.snow || T.demon) ? 0 : (x1 - x0) / 7); i++) { const x = x0 + rnd(i * 3 + c) * (x1 - x0 + 10), y = yA + 16 + rnd(i * 5 + c * 7) * Math.max(4, yB - yA - 20); VG.fillStyle = monMix(col, '#000000', .15); VG.fillRect(Math.round(x), Math.round(y), 3, 1); }   // 土裡的小點
    if (!T) { VG.fillStyle = '#60422c'; } for (let i = 0; i < (T ? 0 : (x1 - x0) / 55); i++) { const x = Math.round(x0 + 4 + rnd(i * 11 + c) * (x1 - x0 - 8)); for (let k = 0; k < 12; k++) VG.fillRect(x + Math.round((rnd(i + k) - .5) * 2 * (k / 12)), yA + 14 + k, 1, 1); }   // 樹根
    const LK = WLAY[z] && WLAY[z][c], TS = LK ? LK[0] : (WTREE[z] || WTREE[1]), stp = LK ? LK[1] : c < 2 ? 12 : 16; for (let x = x0 - 4, i = 0; x < x1 + 14; x += stp, i++) { const t = wDark(TS[Math.floor(rnd(i * 7 + c * 13) * TS.length)], .18 * c + .15); VG.drawImage(t, Math.round(x), WROAD() + c * DH + 1 - t.height); }   // 後面（v21.04：底部貼這層道路的後緣，跟第一層一樣）
    { const pc = monMix(T ? T.path : '#96c46e', '#000000', .14 * c), yr = WROAD() + c * DH; VG.fillStyle = pc; VG.fillRect(x0, yr, x1 - x0 + 14, gl(c) - 2 - yr); VG.fillStyle = monMix(pc, '#3f2631', .18); VG.fillRect(x0, yr, x1 - x0 + 14, 1); }   // v21.04（開發者 12/9「第一層以外的怪物都不站在平面上，都高於平面」）：下面幾層也鋪一條路（跟第一層一樣，越深越暗），他和怪走在路上一排樹（越深越暗）
    if (T && T.mine && c < 3) { const mc = wDark('mcart', .12 * c); VG.drawImage(mc, Math.round(x0 + 150 + c * 140), gl(c) - mc.height); }   // 坑道裡停一台礦車
    if (T) themeFloor(T, x0, x1 + 14, gl(c) - 2, .14 * c + .1); else { const tt = wDark('sT', .14 * c + .1); for (let x = x0; x < x1 + 14; x += 16) VG.drawImage(tt, x, gl(c) - 2, Math.min(16, x1 + 14 - x), 16); }   // 腳下的土塊（有自己顏色的地區照地區畫）
    VG.fillStyle = WC.ol; VG.fillRect(x0, gl(c) + 14, x1 - x0 + 14, 2); }   // 土塊下緣（下一層的天花板邊）
}
function underGate(){ const F = BFRONT.gate, im = BFIMG.gate; if (F && im && im.complete) ctx.drawImage(im, Math.round(ENTX() - F[0] / 2), WROAD() + 1 - F[1]); }   // 草原這頭的村口大門（v19.63、v20.63）
// §A2-2 最下面一層的底下：接著往下的土層（原本把最後兩排畫素拉長，整塊變成一片黑，幾乎佔半個畫面）。越深越暗，有岩層的線、小石頭；每區照自己的土色
function underDeep(z, x0, x1){ const T = ZT[z], y0 = RY1 + 3 * DH + 16, hh = 280, w = x1 - x0 + 14, W = T ? T.wall : ['#5c4232'], rnd = i => ((i * 9301 + z * 49297 + 233) % 233280) / 233280, dk = k => monMix(W[0], '#000000', k);
  const paint = () => { for (let i = 0; i < 7; i++) { VG.fillStyle = dk(.45 + i * .05); VG.fillRect(x0, y0 + i * 40, w, 40); if (!i) continue;
      for (let x = x0; x < x1 + 14; x += 4) { const d = Math.round(Math.sin(x / 31 + i * 1.7) * 3 + Math.sin(x / 13 + i) * 1.5); VG.fillStyle = dk(.45 + i * .05); VG.fillRect(x, y0 + i * 40 - 5 + d, Math.min(4, x1 + 14 - x), 8 - d); } }   // 一層一層，接縫高高低低
    for (let i = 0, n = Math.round(w / 15); i < n; i++) { const x = Math.round(x0 + 6 + rnd(i * 3 + 1) * (w - 24)), y = Math.round(y0 + 10 + rnd(i * 7 + 2) * (hh - 26)), k = .45 + Math.floor((y - y0) / 40) * .05;
      if (i % 3) { VG.fillStyle = dk(k - .12); VG.fillRect(x, y, 3, 2); VG.fillRect(x + 6, y + 4, 2, 2); continue; }
      const a = 8 + Math.floor(rnd(i * 5 + 3) * 3) * 2, b = 6 + Math.floor(rnd(i * 11 + 4) * 2) * 2; VG.fillStyle = dk(Math.min(.9, k + .22)); VG.fillRect(x, y + 2, a + 4, b); VG.fillRect(x + 2, y, a, b + 4); VG.fillStyle = dk(k - .14); VG.fillRect(x + 2, y + 2, a, b); VG.fillStyle = dk(k - .24); VG.fillRect(x + 2, y + 2, a - 2, 2); } };   // 小石頭：外框兩格粗
  const o = bgCache('dp' + z, x0 + ',' + x1, Math.floor(x0), y0, Math.ceil(w), hh, 1, paint); if (!bgBlit(o)) paint(); }
function drawUnder(z, now, L, R){ if (z === 3) mineArt(); if (z === 6) demonArt(); if (z === 4) coastArt(); if (z === 5) { coastArt(); snowArt(); } const Z = ZONES[z], [xr0, , x1] = Z.rect0, x0 = z ? xr0 : xr0 - 12,   /* 草原從村子尾巴就接上（不留一段怪怪的空地） */ top = typeof DEV !== 'undefined' && DEV ? 3 : cellOpen(z),   /* v19.77 開發者試用：四層都打開來畫（不改存檔） */ cur = cellOf(z);
  // v19.59（照定案草圖 02-03，程式 design-wip design/ui/k2/down.py）：每層＝後面一排樹＋腳下一排 Kenney 土塊（細路）；層和層之間是土牆（越深越暗、有小點和樹根）；還沒開的層照樣畫，只是沒有藤蔓
  const gl = c => RY1 + c * DH, rnd = i => ((i * 9301 + z * 49297 + 233) % 233280) / 233280;
  if (z <= 2) { underBase(z, now, x0, x1, 1); const o = bgCache('wz' + z, x0 + ',' + x1, Math.floor(x0 - 30), 0, Math.ceil(x1 - x0 + 110), 404, 1, () => underBase(z, now, x0, x1, 2)); if (!bgBlit(o)) underBase(z, now, x0, x1, 2); if (z === 0) underGate(); }   // v22.35：草原、森林、荒地的地面先畫好存起來
  else { underBase(z, now, x0, x1, 1); const pic = p => { if (UB_BAD[z]) return null; let o = null; try { o = bgCache('wz' + z + p, x0 + ',' + x1, Math.floor(x0 - 30), 0, Math.ceil(x1 - x0 + 110), 404, 1, () => { UBP = p; try { underBase(z, now, x0, x1, 2); } finally { UBP = ''; } }); } catch (e) { console.error(e); } if (!o) UB_BAD[z] = 1; return o; }, mv = z === 3 || z === 6, a = pic('still'), b = mv ? pic('over') : 1;   // §K-順：礦坑到魔王城也先畫好存起來；吊燈、火把照樣每次畫，畫在牆前面、樹和路後面
    if (!a || !b) underBase(z, now, x0, x1, 2); else { bgBlit(a); if (mv) { for (let c = 1; c <= 3; c++) { const yA = gl(c - 1) + 14, yB = gl(c) + 2; if (z === 3) mineLive(z, c, x0, x1, yA, yB, .13 * c, now); else demonDeco(z, c, x0, x1, yA, .13 * c, now, 2); } bgBlit(b); } } }
  // 藤蔓：開了的才長；剛開的從土裡慢慢長出來（v19.59 照草圖 02-03：Kenney 風格 16 格一節、從這層的土塊垂到下一層，洞口兩邊各一叢草）
  underDeep(z, x0, x1);
  if (S.vineGrow && (S.vineGrow.t > now + 500 || now - S.vineGrow.t > 4000)) S.vineGrow = null;   // v20.75（開發者 12/7「更新後繩索整個不見」）：長繩子的起始時間存在存檔裡，重新整理後時鐘歸零，繩子一直算「還沒開始長」→ 重新整理過或長完了就直接畫整條
  for (let c = 0; c < 3; c++) { const vx = VINEX(z, c), ya = gl(c) - 2, yb = gl(c + 1) - 2;
    if (c + 1 > top) { const y = gl(c) - 2; ctx.fillStyle = '#3f2631'; ctx.fillRect(vx - 9, y - 1, 18, 6); ctx.fillStyle = '#9a6a42'; ctx.fillRect(vx - 7, y + 1, 14, 2); ctx.fillStyle = '#6b4428'; ctx.fillRect(vx - 1, y + 1, 1, 2); ctx.fillStyle = '#c9c4b8'; ctx.fillRect(vx - 6, y + 1, 1, 1); ctx.fillRect(vx + 5, y + 1, 1, 1); continue; }   // v20.48（試跑）：還沒開的洞口原本是一條黑線，像空的血條 → 改成釘住的木板蓋（外框兩格粗）
    const g = S.vineGrow && S.vineGrow.z === z && S.vineGrow.c === c + 1 ? clamp((now - S.vineGrow.t) / 3500, 0, 1) : 1, yl = Math.round(ya + (yb - ya) * g), rope = ZT[z] && ZT[z].rope, lad = ZT[z] && ZT[z].ladder, chn = ZT[z] && ZT[z].chain, clb = ZT[z] && ZT[z].climb, bon = ZT[z] && ZT[z].bone, VT = rope ? ropeTile() : lad ? ladderTile() : chn ? chainTile() : clb ? climbTile() : bon ? boneTile() : vineTile();
    for (let y = ya; y < yl; y += 16) ctx.drawImage(VT, 0, 0, 16, Math.min(16, yl - y), vx - 8, y, 16, Math.min(16, yl - y));
    if (g >= 1 && rope) { drawStake(vx - 9, gl(c) - 1); drawStake(vx + 9, gl(c) - 1); ctx.fillStyle = '#3f2631'; ctx.fillRect(vx - 9, gl(c) - 12, 18, 6); ctx.fillStyle = '#c9a26c'; ctx.fillRect(vx - 7, gl(c) - 10, 14, 2); }   // 兩根木樁、中間綁一條橫繩，繩索從這裡垂下去
    else if (g >= 1 && chn) drawBollard(vx, gl(c) - 1);
    else if (g >= 1 && clb) drawPiton(vx, gl(c) - 1);
    else if (g >= 1 && bon) drawSkullTop(vx, gl(c) - 1);   // v19.83 魔王城：骨頭梯頂端兩顆骷髏頭   // v19.81 雪山：登山繩從岩釘垂下去   // v19.76 海岸：鐵鍊從鐵環座垂下去
    else if (g >= 1 && lad) { ctx.fillStyle = '#3f2631'; ctx.fillRect(vx - 8, gl(c) - 13, 6, 13); ctx.fillRect(vx + 2, gl(c) - 13, 6, 13); ctx.fillRect(vx - 2, gl(c) - 9, 4, 6); ctx.fillStyle = '#a8763e'; ctx.fillRect(vx - 6, gl(c) - 11, 2, 11); ctx.fillRect(vx + 4, gl(c) - 11, 2, 11); ctx.fillRect(vx - 2, gl(c) - 7, 4, 2); }   // 木梯頂端露出地面
    else if (g >= 1) { const bc = rideCanvas(ZT[z] ? ZT[z].bush : 'bush', 'wild'); ctx.drawImage(bc, vx - 8 - 14, gl(c) - 14); ctx.drawImage(bc, vx - 8 + 16, gl(c) - 14); }
    else if (Math.floor(now / 150) % 2) { ctx.fillStyle = '#fff6c8'; ctx.fillRect(vx - 1, yl - 2, 2, 2); } }
  // 入口那層最左邊：據點＋安全點（草藥田＋低柵欄）
  const gb = WROAD() + 1, put = (nm, x) => { const F = BFRONT[nm], im = BFIMG[nm]; if (F && im && im.complete) ctx.drawImage(im, Math.round(x), gb - F[1]); return F ? F[0] : 0; };
  // v19.60（開發者 14:30「農田也不一樣」→ 照草圖 02-03／down.py）：安全點＝平地上一塊翻過的土、一排小芽、前面一道 Kenney 低柵欄（不再用有木框的菜園圖）
  const gath = x => { const sf = S.safe && S.safe[z], n = sf ? sf.w || 0 : 0, ga = dfGath(z); /* §D6-4 */ if (!n || !ga) return;   // 採集工分地區（開發者 12/15 選乙）：各區請當地人，換當地衣服顏色，不再借村民的臉   // v19.67：雇了採集工，他們就在草藥田裡（背景人物，不掛名字）
    for (let i = 0; i < n; i++) { try { ctx.save(); ctx.globalAlpha *= ga; ctx.translate(Math.round(x + 18 + i * 22), gb - 4); gathDraw(GATH_LOOK[z] ? z : 0, i % 3, 0, 0, i % 2 === 1); ctx.restore(); } catch (e) { ctx.restore(); } } };
  const herb = x => { if (akSafe(z, x, gb)) { gath(x); return; }   /* §美-1 v23.09（第 24 條）：草原還是草藥田；其他區換成香菇木、仙人掌、礦石箱、曬魚架、雪堆、骨頭堆 */ const sp = rideCanvas('sprout', 'wild'), fc = rideCanvas('fence', 'wild'); ctx.fillStyle = '#966e46'; ctx.fillRect(Math.round(x), gb - 4, 78, 6); for (let k = 0; k < 6; k++) ctx.drawImage(sp, Math.round(x + 2 + k * 12), gb - 2 - sp.height); gath(x); ctx.drawImage(fc, Math.round(x - 1), gb + 2 - fc.height); };   /* 採集工在柵欄後面 */
  if (x0 < R && x0 + 300 > L) { let x = x0 + 2; if (OUTPOST[z]) { postLit(z, x, gb); x += put(OUTPOST[z], x) + 8; } herb(z ? x : ENTX() + 70); }   /* v19.64（開發者 15:49 選甲）：草原的安全點放在大門和岔路中間 */   /* 草原入口照草圖 02-05 不放草藥田 */
  { const pk = Object.keys(KZ).find(k => KZ[k] === z); if (EXITS[pk]) { drawExit(signX(pk), WROAD() + 1, EXITS[pk].map(k => KNM[k])); } }   // v20.63：路標也站在道路後面   // v19.72：這區入口那層最右端的出口
  /* v19.86：草原的斜岔路拿掉（開發者 12/6「將每一個野外的分岔道路刪除」），出口改成最右端的路標（上面那行 drawExit） */ }
// ---------- v19.16 據點（A3-4）：過夜、小攤（貴兩成）、委託板 ----------
const postZ = h => { if (h && h.act === 'post') return h.postZ || 0; const m = h && h.act === 'mission' && h.mission; return m && m.z >= 1 && OUTPOST[m.z] ? m.z : 0; };
const postSleep = h => { if (!postIn(h)) return false; const hr = hourOf(); return hr >= (h.act === 'post' ? 19.5 : 21) || hr < 6.5; };   // v21.91：要真的走到才算睡（原本時間一到，人在半路就不見）   // 晚上進據點睡
// v20.37（開發者「跟進到野外房屋，卻沒有進房子，也沒有像在家裡一樣的動畫」）：住據點時走到門口就進屋（畫面上藏起來，小窗格演屋裡）
const postIn = h => { const z = postZ(h); if (!z || !(h.act === 'post' || (h.act === 'mission' && mPhase(h) === 'camp'))) return false; if (offline) return true; const [x, y] = campPos(z); return Math.hypot(h.x - x - 9, h.y - y - 1) < 4; };
// v19.18：打怪收工時住據點——王都以後的路線一律住；森林、荒地只有太累（體力不到 30）或血不到四成才住；住一晚 8 金（他自己付）
function postStayOk(h){ const z = h.zone; if (!(z >= 1 && OUTPOST[z])) return false; if (S.tour && S.tour.delayed && !S.agOut) return false;   /* §名-2：大會在等，你回來了：收工回村，不住據點 */ if (vbEveIn()) return false;   /* §村-3 */ return z >= 3 || h.sta < 30 || h.hp < .45; }
function postStay(h){ const z = h.zone, [x, y] = campPos(z); h.act = 'post'; h.postZ = z; h.postD = S.day; h.target = null; h.fighting = false; h.tx = x + 9; h.ty = y + 1;
  const fee = Math.min(8, h.wallet); h.wallet -= fee; if (typeof outAdd === 'function') outAdd(z, 1);   // 採集工分地區（12/15）：他住那區據點，那區交情加一點
  if (!offline) say(pickS(z >= 3 ? [`今晚住${OUTPOST_N[z]}，明天直接從這裡出發`, `回村太遠了，在${OUTPOST_N[z]}睡一晚`] : [`走不動了……今晚住${OUTPOST_N[z]}`, `腳在抖，先在${OUTPOST_N[z]}睡一晚，明天再回去`])); }
// v21.91（開發者 12/14 選丙「打不完就住森林，不走回家」）：當天來回的委託，收工時人在有據點的野外、還沒打完 → 住進獵人小屋，隔天 7 點直接從那裡接著打，打完才回村
//   o.stay＝從這件委託的第幾週開始住下來；不算的：護送（本來就加班到打完）、最後一天的限時（當下就結束）、今晚跟你約好了
// 出任務藏起來、連訊息都傳不到（臥底、地下工作）；住在據點的晚上照樣傳得到（「他出門在外也能傳訊息」）
const noReach = h => h.act === 'mission' && ((heroHidden(h) && !postIn(h)) || !mKind(h.mission));
function stayTick(h, hr){ const o = h.mission, L = o && o.lv;
  if (o && o.nite) { if (o.stay || o.tent) { delete o.stay; delete o.tent; } const ph = !offline && h.act === 'mission' && L && !L.done && hr >= 17 && hr < 24 && h.niteSay !== dk() && mPhase(h); if (ph === 'go' || ph === 'work') { h.niteSay = dk(); say(pickS(['天黑了，牠們要出來了', '天黑了……打起精神', '晚上才是牠們的時間'])); } return; }   // §F4-1 第 4、5 階段細跑第 8 條（方絢 12/23 看過順序表）：夜裡的委託整晚都在打，不住小屋、不紮營
  if ((typeof otOn === 'function' && otOn(h)) /* v22.42：加班中先不住小屋，收工時再住（ot.js otStop） */ || offline || h.act !== 'mission' || !L || L.done || wqLead(o) /* §演-7：牽著牛羊，不住小屋 */ || o.stay || hr < 17.5 || hr >= 22 || mKind(o) !== 'commute') return; const post = o.z >= 1 && OUTPOST[o.z]; if (!post && !(typeof mcFar === 'function' && mcFar(h, o))) return;   /* v22.48：沒有據點、走回去要很久 → 就地紮營（mcamp.js） */
  if ((typeof withPerson === 'function' ? withPerson(o) : scnType(o) === 'escort') || (h.actDays <= 1 && tmKind(o) !== 'open') || routeOf(h.x) !== o.z || (h.date && h.date.day === dk())) return;
  if (!post) { o.stay = dk() + 1; L.otD = dk(); mcPitch(h, o, !h.otPitch); return; }   /* 加班收工才紮營的，前面已經說過「收工」，不再多說一句 */
  o.stay = dk() + 1; L.otD = dk(); /* v22.05：有人跟著的任務不住小屋（上面擋掉） */ if (typeof outAdd === 'function') outAdd(o.z, 1); say(pickS([`還沒打完……今晚住${OUTPOST_N[o.z]}，明天接著打`, `不回去了，在${OUTPOST_N[o.z]}睡一晚，明天早點開工`])); }
function postStall(h){ const z = postZ(h); if (!z) return; let n = 0, g = 0;
  const buy = (f, want, pr) => { pr = Math.round(pr * 1.2); while (potCnt(h, f) < want && /* 大小瓶一起算 */ h.wallet >= pr * 1.5) { h.wallet -= pr; h[f] = (h[f] || 0) + 1; n++; g += pr; } };
  buy('pots', 3, potP()); buy('staPots', 2, staPotP()); if (typeof skMinCost !== 'function' || skMinCost(h)) buy('mpPots', 1, mpPotP());
  if (n && typeof wlPot === 'function') wlPot(h, g, n);
  if (n) { ev('', '據點', `${h.name}在${OUTPOST_N[z]}的小攤補了 ${n} 瓶藥水（${fmt(g)} 金，比村子貴兩成）`); } }
// ---------- v21.05 野外過夜（開發者 12/9「如果勇者可以不用每天都回家呢？」→ 野-1～野-5 都選定） ----------　§野-根 §A3-4
// 野-1 甲：打怪收工可以在那層繩子旁紮營，隔天醒來直接打；野-2 甲：他看個性、體力、心情、傷自己決定，你傳「叫他早點休息」叫他回來（照不照做看信任）
// 野-3 甲：帳篷＋營火，夜裡偶爾有怪摸過來；野-4 甲：大事派人叫他、趕不上可以花錢派人去接；野-5 丙：乾糧、帳篷他自己出錢
const CAMP_FOOD = 20, TENT_P = 300;
const CR_WIN = ['想偷襲？門都沒有', '呼……可以繼續睡了'];   // 打贏說的（演的時候在帳篷外說；沒演就結清時說）
let RAID = null;   // 夜襲的畫面（不存檔；arenafx.js crTick）
function campXY(z, c){ const vx = c ? VINEX(z, c - 1) : VINEX(z, 0) - 70; return [vx + 12 - (z && c % 2 ? VINE_GAP : 0) /* 森林以後的第 2、4 層繩子太靠右：營地往左挪到往下那條繩子旁，夜襲的怪才不會切在畫面邊 */, WY1 + c * DH - 3]; }
function campEnd(h){ h.campOut = 0; h.campN = 0; h.campZ = null; RAID = null; }
const campSleep = h => h.act === 'camp' && (hourOf() >= 21 || hourOf() < 6.5) && !RAID;
const campHere = (h, z) => h && h.campOut && h.campZ === z && (h.act === 'camp' || hourOf() < 7.5);
// 收工時決定今晚在不在外面睡
function campWant(h){ const z = h.zone, c = h.cell || 0;
  if (S.tour && S.tour.delayed && !S.agOut) return false;   // §名-2：大會在等，收工就回村
  if (vbEveIn()) return false;   // §村-3：今晚要去故事館坐
  if (h.ot && h.ot.d === dk() && h.ot.home) return false;   // §夜-3-5：明天有事才在凌晨 4 點收工的，不紮營
  if (offline || !h.tent || !(z >= 0) || !ZONES[z] || (!z && c < 2)) return false;   // 草原前兩層離村子近，不用紮營
  if (h.wallet < CAMP_FOOD || h.hp < .45 || h.sta < 30 || h.mood < 35 || h.health < 40) return false;
  if (h.callHome === dk() || qNowAny() || (S.defPrep && S.day >= S.defNext - 1)) return false;   // 你叫他回來、有排好的工作、怪物潮快來了
  if (potTot(h) <= 1 && (P0 => P0.n || P0.bn)(potWant(h))) return false;   /* 87-17：櫃子有也回村拿 */   // v21.74：藥水快沒了又買得起，就回村買
  const n = h.campN || 0; if (n >= 5) return false;
  let p = .35 + (['brave', 'hot'].includes(h.trait) ? .25 : 0) - (h.trait === 'careful' ? .15 : 0) + (hx(h, 'O') - .5) * .3 - (hx(h, 'E') - .5) * .2 + c * .06 + z * .04 - n * .15;
  if (h.child) p -= .2; if (h.partner) p -= .1; if (h.sta < 50) p -= .15;
  return chance(clamp(p, .05, .85)); }
function campStart(h){ const z = h.zone, c = h.cell || 0, [x, y] = campXY(z, c);
  h.campOut = 1; h.campZ = z; h.campC = c; h.campX = x; h.campY = y; h.campN = (h.campN || 0) + 1; h.wallet -= CAMP_FOOD;
  h.act = 'camp'; h.target = null; h.fighting = false; h.tx = x; h.ty = y; h.zone = z;
  ev('', '紮營', `${h.name}今晚在${CELL_N[z][c]}紮營（乾糧 ${CAMP_FOOD} 金，他自己出）`);
  if (!offline) say(pickS(h.campN > 1 ? ['再睡一晚，明天接著打', '這裡的怪還沒打完，今晚也睡這裡', '營火比我想的還溫暖'] : ['回村子太遠了，今晚就睡這裡', '明天醒來直接開打！', '搭帳篷囉，今晚看星星'])); }
// 早上：在營地醒來（回傳 true＝今天的事已經安排好）
function campMorning(h){
  if (offline) { campEnd(h); h.act = 'idle'; h.zone = -1; h.x = GX; h.y = GY; h.tx = GX; h.ty = GY; return false; }   // 你不在的時候他收營回家過日子
  const z = h.campZ; if (!(z >= 0) || !zoneOpen(z)) { campEnd(h); goHome(); return true; }
  if (h.hp < .5 || h.sta < 35 || (S.tour && S.tour.delayed && !S.agOut) /* §名-2 */ || vbEveIn() /* §村-3 */ || qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */ || qNowAny() || (S.plan && pinNx() && !(S.pinCell && S.pinCell.mat) && pinNx().z !== z) /* §K4-5a-次：叫他下次去別區 → 收營 */ || (S.plan && S.plan !== z + 1 && !(pinNx() && pinNx().z === z) && !(S.pinCell && S.pinCell.mat && S.pinCell.z === z) /* 叫他在這一區打零件，還沒夠就不收營 */) || (S.pinCell && S.pinCell.mat && S.pinCell.z !== z) /* §E3-10：叫他去別區打零件 → 收營 */) {   // v22.88：遠週排的休假不算   // 傷、累、有排好的工作、你改了方針 → 收營
    campEnd(h); if (S.queue.length && runQueue()) return true;
    goHome(); say(pickS(h.hp < .5 ? ['傷還沒好，先回村子', '撐不住了，收營回去'] : h.sta < 35 ? ['睡不太好……今天回去', '帳篷睡久了腰好痠，回去了'] : ['收營，回村子囉', '好，我回去'])); return true; }
  if ([S.q, ...(S.qq || [])].some(q => q && q.key === 'campFetch')) return true;   // 還在問要不要派人去接，先待在營地
  startHunt(z); return true; }
// 夜襲：半夜偶爾有怪摸過來
function campRaid(h){ const z = h.campZ, c = h.campC || 0; if (!(z >= 0) || !chance(.12 + c * .06 + z * .02)) return;
  if (h.campX != null) { const x = campXY(z, c)[0]; if (Math.abs(h.x - h.campX) < 6) h.x = h.tx = x; h.campX = x; }   // 舊存檔的營地可能還在舊位置
  const t = MON2[z] && MON2[z].find(r => r[1] === ['弱', '普通', '偏強', '強敵'][c]), mn = t ? t[0] : '怪物';
  const r = ratio(h, cellD(z, c) / pkD(z, c) /* 夜襲只來一隻 */) * (h.sta < 30 ? .85 : 1), win = chance(clamp(winP(r) + .1, .05, .97));
  h.raidN = { win:win ? 1 : 0, mn, d:dk() };   // 先記著（有存檔），演完才寫結果
  if (!offline && h.campX != null && tfSeen(h.campX, h.campY) && !document.hidden) { RAID = { a:0, lt:performance.now(), win, k:'z' + z + (typeof ambKey === 'function' ? ambKey(z, c) : 'a') }; } else campRaidEnd(h); }
// 演完（或不用演）：寫結果、受傷。main.js 每一步看一次，重新整理、離線回來也會結清
function campRaidEnd(h){ const N = h.raidN; if (!N) return; delete h.raidN; RAID = null; const mn = N.mn;
  if (N.win) { adj('sta', -8); ev('good', '夜襲', `半夜有${mn}摸到營地，${h.name}醒來把牠打跑了`); if (!offline && !N.s) say(pickS(CR_WIN)); }
  else { injure('light', `半夜${mn}摸到營地，${h.name}被打傷，連夜一跛一跛走回村子`); } }   // v23.06（第 18 條方絢選「改訊息，他自己走回來」；第二輪第 7 條：受傷當下就出發，不寫「天亮後」）：「受了輕傷、要休息到…」由 injure 接在後面
// 畫面：帳篷＋營火（睡著時他在帳篷裡）
let CAMP_TENT = null;
function campTent(){ if (CAMP_TENT) return CAMP_TENT; const c = document.createElement('canvas'); c.width = 44; c.height = 28; const g = c.getContext('2d');
  for (let r = 0; r < 26; r++) { const w = Math.round(2 + r * .78); g.fillStyle = '#3f2631'; g.fillRect(22 - w - 2, r + 2, w * 2 + 4, 1); }
  for (let r = 0; r < 26; r++) { const w = Math.round(2 + r * .78) - 2; if (w <= 0) continue; g.fillStyle = '#86a854'; g.fillRect(22 - w, r + 2, w, 1); g.fillStyle = '#6a8a40'; g.fillRect(22, r + 2, w, 1);
    if (r > 10) { const d = Math.round((r - 10) * .45); g.fillStyle = '#2a2440'; g.fillRect(22 - d, r + 2, d * 2, 1); } }
  g.fillStyle = '#3f2631'; g.fillRect(0, 26, 44, 2); g.fillRect(21, 0, 2, 4); return CAMP_TENT = c; }   // 外框兩格粗
function drawCamp(now){ const h = H(); if (!h || !h.campOut || !(h.campZ >= 0) || !(h.act === 'camp' || h.hw /* 夜襲打輸、正走回村子：帳篷和營火還留著 */ || hourOf() < 7.5)) return; const x = h.campX, y = h.campY; if (x == null) return;
  const f = rideCanvas('fire' + Math.floor(now / 250) % 3, 'room'), t = campTent(), nt = hourOf() >= 18.5 || hourOf() < 6.5;
  if (nt) { const g = ctx.createRadialGradient(x + 23, y - 8, 2, x + 23, y - 8, 60); g.addColorStop(0, 'rgba(255,200,100,.32)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 70, 130, 100); }
  ctx.drawImage(t, Math.round(x + 42), Math.round(y - 26)); if (h.act === 'camp' || h.hw) ctx.drawImage(f, Math.round(x + 12), Math.round(y - 19));
  if (campSleep(h)) { ctx.font = '8px Cubic11'; ctx.fillStyle = '#ffffff'; const k = Math.floor(now / 600) % 3; for (let i = 0; i <= k; i++) ctx.fillText('z', x + 66 + i * 5, y - 30 - i * 6); }
  if (RAID) crFoe(now); }   // 夜襲的怪（arenafx.js）
// 他自己買帳篷（野-5 丙：從他的錢包扣）
function campBuy(h){ if (h.tent || offline || !zgOn('camp') /* §K0-3：「紮營」那張卡看過才買 */ || h.wallet < TENT_P + 150 || !(topZ() >= 1 || cellOpen(0) >= 2)) return;
  h.wallet -= TENT_P; h.tent = 1; ev('good', '帳篷', `${h.name}自己花 ${TENT_P} 金買了帳篷和睡袋，之後打得遠可以在野外過夜`); }
// 野-4：村子出大事、他在外面紮營 → 派人叫他；走回來來不及就問你要不要花錢派人騎馬去接
const campFee = h => 60 + (h.campZ || 0) * 60 + (h.campC || 0) * 30;
function campCall(h, what){ const z = h.campZ, c = h.campC || 0, p = z ? .1 : .6 - c * .15;
  if (chance(p)) { campEnd(h); h.act = 'idle'; h.zone = -1; h.x = GX; h.y = GY; h.tx = GX; h.ty = GY; ev('warn', '紮營', `${what}！村子派人去叫，${h.name}連夜趕回來了`); return true; }
  return false; }
QH.campFetch = function(i, d){ const h = H(), fee = d.fee || campFee(h);
  if (i === 0 && S.gold >= fee && h.campOut) { S.gold -= fee; finAdd('other', -fee); campEnd(h); h.act = 'idle'; h.zone = -1; h.x = GX; h.y = GY; h.tx = GX; h.ty = GY;
    ev('good', '紮營', `派人騎快馬去接，${h.name}趕回村子了（${fmt(fee)} 金）`); if (typeof defStart === 'function' && defStart('wave')) { try { runQueue(); } catch (e) { console.error(e); } return; } }
  defenseRun(h); };
// 委託板：每條開了的路線（有據點的）1 件小委託（方絢 1/1，原本 2 件），跟公會委託一起換新；抽成照公會委託
// §F3-據-層：九張打怪的案名和委託人的話（opost.js OP_SAY）照新的層改過（方絢 12/29「可以」）
const POST_N = [[], ['清掉小屋旁的毒蘑菇', '幫獵人趕走哥布林', '護送獵人到林子裡'], ['綠洲水邊的蠍子', '護送商人穿過沙丘', '清掉河床上的沙蟲'], ['水脈邊的骷髏礦工', '護送礦車回營地', '清掉礦坑深處的石魔像'],
  ['海岸深處的螃蟹', '護送漁夫到暗礁', '清掉洞窟裡的魚人'], ['山道上的冰狼', '護送登山客上山', '清掉雪原上的雪怪'], ['內城大廳的黑騎士', '護送補給到前線', '清掉城裡深處的暗黑法師']];
const postCell = (z, n) => { const r = MON2[z].find(x => n.includes(x[0])); return r ? Math.max(0, ['弱', '普通', '偏強', '強敵'].indexOf(r[1])) : 0; };   // 這張據點委託該在第幾層（0＝第 1 層）
function postOffers(){ if (!zgOn('case')) return;   /* §K0-3：「獵人小屋的案子」那張卡看過才有 */ const rk = 1 + rkx() * .25;
  for (let z = 1; z <= Math.min(6, topZ()); z++) { if (!zoneOpen(z) || !OUTPOST[z]) continue; const Z = ZONES[z], L = POST_N[z].slice().sort(() => Math.random() - .5);
    const ok = L.filter(n => postCell(z, n) <= cellOpen(z));   // §F3-據-層（方絢 12/28「森林第一層 出現哥布林正常嗎」→「照建議」）：名字寫明哪種怪的，貼在牠原本那一層（原本一律第 1 層，會在第 1 層冒出第 3 層的哥布林）；那層還沒開就不貼。護送、名字對不到怪的照舊第 1 層
    for (let j = 0; j < Math.min(1, ok.length); j++) { const c = postCell(z, ok[j]), days = ri(1, 2); S.offers.push({ id:S.day * 10 + 5 + z / 10 + j / 100, z, cell:c, n:ok[j], D:Math.max(1, Math.round(cellD0(z, c))), days, reward:Math.round(layerPay(z, c) * qWk(z, days) * 2 * rk * qRk(z)), post:z }); } } }
// ---------- 小地圖＝換地方小卡（K2-3、K4-1a）：上面選路線，下面那條路線一層一層錯開、藤蔓連起來；點一層看詳細 ----------　§K2 §C5
let MAPZ = null;
// 方絢 12/25「一個是村莊、一個是野外」：最上面兩顆大頁籤「村莊」「野外」（§K2-5，畫法和判斷在 vlook.js）；MAPZ：'v' 村子、'c' 王都、數字＝野外第幾區
function cellCard(mode, keep){ const h = H(); if (!keep) MAPZ = null;   /* 不管上次怎麼關的，重新打開都先看他在的那一頁；換頁籤才留著 */ if (MAPZ == null && mode !== 'go') { MAPL = {}; MAPZ = vlkStart(h); }
  if (MAPZ === 'c' && !vlkCap()) MAPZ = 'v'; if (mode !== 'go') MAPL[typeof MAPZ === 'string' ? 'v' : 'w'] = MAPZ;
  if (typeof MAPZ === 'string') { const cap = MAPZ === 'c', top = vlkTop(h); openPop(`${top}${vlkSub(h)}${cap ? vlkCapPage(h) : vlkPage(h)}`, '小地圖', '往上', 1, 1); vlkFit(); $('mBox').classList.remove('gosheet');
    if (cap) S.capSeen = 1; vlkTabs(mode);
    $('mBox').querySelectorAll('[data-vl]').forEach(b => b.onclick = () => vlkGo(vlkAll()[+b.dataset.vl]));
    $('mBox').querySelectorAll('[data-vc]').forEach(b => b.onclick = () => { if (!capOn()) { toast('分部關著，補清房租就能用'); return; } vlkGoCap(CAPB_L[+b.dataset.vc]); });
    $('popX').onclick = () => { MAPZ = null; closeMission(); }; return; }
  if (MAPZ == null) MAPZ = vlkWildZ(h);
  const z = MAPZ, top = cellOpen(z), here = vlkWhere(h) === 'w' && z === vlkWildZ(h) ? vlkWildC(h, z) : -1;   // 紮營、住據點也標；睡在王都分部就不標
  const tabs = ZONES.map((Z, i) => `<button class="pb mzt${i === z ? ' g' : ''}${zoneOpen(i) ? '' : ' gy'}" data-mz="${i}">${Z.n}</button>`).join('');
  // v19.68（照定案草圖 02-06 甲、02-05 三）：一層一層往右下錯開（樓梯狀）、中間用藤蔓小芽連起來；字靠左：第一行名字（勇者那層右邊放他的小頭）、第二行一句狀態；
  //   勇者那層金色、開了的白色、下一層（還沒開）米色、更下面灰色只寫「？」；還沒開的那層上面不畫藤蔓
  const vimg = (() => { try { return vineTile().toDataURL(); } catch (e) { return ''; } })(), face = `<span class="mzf">${typeof pimg === 'function' ? pimg(h) : ''}</span>`;
  const rows = [0, 1, 2, 3].map(c => { const open = c <= top && zoneOpen(z), d = danger(ratio(h, cellD(z, c))), isH = c === here, nx = !open && c === top + 1;
    const st = mode === 'go'
      ? (isH ? '現在在這裡' : open ? (c === 0 && !pkHost(z, 0) ? '安全' + (z ? '・據點' : '') + '・採集' : `${d.n}・建議戰力 ${pwN(cellD(z, c))}${pkHost(z, c) ? '・會追人' : ''}`) + (c === 3 ? '・精英怪出沒' : '') : nx ? (cellLeft(z, c - 1) > 0 ? `再打倒 ${cellLeft(z, c - 1)} 隻開放` : '快開了') : '？')
      : [isH ? `${esc(h.name)}在這` : null, open ? (c === 0 && !pkHost(z, 0) ? '安全' + (z ? '・據點' : '') + '・採集' : `${d.n}・建議戰力 ${pwN(cellD(z, c))}${pkHost(z, c) ? '・會追人' : ''}`) : nx ? (cellLeft(z, c - 1) > 0 ? `再打倒 ${cellLeft(z, c - 1)} 隻開放` : '快開了') : '？'].filter(Boolean).join('・');
    const cls = isH ? ' g' : open ? '' : nx ? ' nx' : ' gy', link = c ? `<div class="mzv2" style="margin-left:${10 + (c - 1) * 14}px">${c <= top && vimg ? `<img src="${vimg}" alt="">` : ''}</div>` : '';
    return `${link}<button class="pb mzr2${cls}${mode === 'go' ? ' go' : ''}" data-mc="${c}" style="margin-left:${c * 14}px;width:calc(100% - ${c * 14}px)">
      <span class="mzn">${CELL_N[z][c]}</span><small>${st}</small>${isH ? face : ''}</button>`; }).join('');
  if (mode === 'go') { openPop(`<div class="mzgo">換地方：一層一層往下排（叫${esc(h.name)}去哪一層）</div>${rows}`, '換地方', '往上'); $('mBox').classList.add('gosheet'); }
  else { openPop(`${vlkTop(h)}<div class="mzts">${tabs}${zoneOpen(z) ? '<button class="pb mzt dx" data-dx="1">圖鑑</button>' : ''}</div>${zoneOpen(z) ? rows : `<div class="f14 mu" style="text-align:center">${ZONES[z].n}還沒開放</div>`}${zoneOpen(z) ? '<div class="vlt">點一層看詳細</div>' : ''}`, '小地圖', '往上'); vlkFit(); $('mBox').classList.remove('gosheet'); }
  { const ok = $('popOk'); if (ok) ok.style.display = 'none'; }   // 草圖只有右上的 ✕
  vlkTabs(mode);
  $('mBox').querySelectorAll('[data-mc]').forEach(b => b.onclick = () => { const c = +b.dataset.mc; if (c > top || !zoneOpen(z)) { toast('還沒開'); return; }
    if (mode !== 'go') { layerCard(z, c); return; }   // v19.25（K4-5a）：點一層跳小卡
    cellGo(z, c); });
  { const dx = $('mBox').querySelector('[data-dx]'); if (dx) dx.onclick = () => dexCard(z); }
  $('popX').onclick = () => { MAPZ = null; $('mBox').classList.remove('gosheet'); closeMission(); }; }
function cellGo(z, c){ const h = H(); if (h.act === 'hunt' && pkCmd(h)) {   /* 出任務時照舊只記「下次去」，不能叫他丟下委託 */ closeMission(); MAPZ = null; if (pinNextSet(z, c)) say('後面有怪在追！先甩掉再說'); renderAll(); return; }   // §D4-逃
  { if (typeof taCut === 'function') taCut();   // §D4-4：性格動作演到一半先照算，他改說「下次」
    closeMission(); MAPZ = null;
    if (h.act === 'hunt') { S.pinNow = { z, c, day:dk(), g:S.gen || 1 }; S.pinNext = null; startHunt(z); if (h.dareQ) { if (!V.exiting) dareAsk(h); } else say(h.zone === z && h.cell === c ? `好，我去${CELL_N[z][c]}` : `……我還是先在${CELL_N[z][h.cell || 0]}`); }
    else pinNextSet(z, c, `好，下次去${CELL_N[z][c]}`); renderAll(); } }   // §K4-5a-次：不在打怪就記成「下次打怪去」，排程頁看得到、可以取消
// v19.25（K4-5a 小地圖與怪物圖鑑）：怪的小圖、一層的小卡、圖鑑、一種怪的小卡
const MONPIC = {};
function monPic(z, j, el, px = 40){ const key = 'z' + z + (el ? 'e' : 'acbd'[j]), k2 = key + px; if (!MONPIC[k2]) { try { const cv = monCanvas(ART.mon[key] ? key : 'z0a', 'pic', 0); MONPIC[k2] = cv.toDataURL(); } catch (e) { MONPIC[k2] = ''; } }
  return MONPIC[k2] ? `<img src="${MONPIC[k2]}" height="${px}" style="image-rendering:pixelated;max-width:${px * 1.4}px" alt="">` : IC('危險', 2); }
const monJ = (z, i) => Math.max(0, MON_NAMES[z].indexOf(MON2[z][i][0]));   // MON2 的順序 → 圖鑑（MON_NAMES）的順序
const dexN = (z, j) => (S.dex || {})[z + '_' + j] || 0;
function smallCard(html){ const o = document.createElement('div'); o.className = 'mzcard'; o.innerHTML = `<div class="pb ofc mzc">${html}<button class="pb mzx" aria-label="關閉">✕</button></div>`;
  o.onclick = e => { if (e.target === o || e.target.classList.contains('mzx')) o.remove(); }; $('mBox').appendChild(o); return o; }
function layerCard(z, c){ const h = H(), D = cellD(z, c), d = danger(ratio(h, D)), top = cellOpen(z);
  const ms = MON2[z].map((r, i) => [i, CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i]]).filter(x => x[1] > 0).map(x => x[0]);
  const what = [c === 0 && z ? '據點、安全點' : '', '採集點', c < 3 ? (c + 1 <= top ? `往下 ${CELL_N[z][c + 1]} 已開` : (cellLeft(z, c) > 0 ? `往下：這一區再打倒 ${cellLeft(z, c)} 隻` : '往下：快開了')) : (z < 6 ? (gateWon(z) ? '守門已打倒・' : gateOn(z) ? '守門在這層走動・' : (cellLeft(z, 3) > 0 ? `這一區再打倒 ${cellLeft(z, 3)} 隻出現守門・` : '守門快出現了・')) : '') + '精英怪' + (z === 2 ? '、骸骨魔王' : z === 6 ? '、深淵魔王' : '')].filter(Boolean).join('・');
  const nq = (S.offers || []).filter(o => o.z === z).length;
  const o = smallCard(`<b class="f18 mzh">${esc(CELL_N[z][c])}</b><div class="pb ofc mtb"><div><span>難度</span><b>${d.n}（戰力 ${pwN(powerN(h))}／建議 ${pwN(D)}）</b></div><div><span>有什麼</span><b>${what}</b></div><div><span>委託</span><b>${nq ? `${nq} 件在${ZONES[z].n}` : '沒有'}</b></div></div>
    <div class="f14 mu" style="text-align:center">這層的怪</div><div class="mzml">${ms.map(i => { const j = monJ(z, i), n = dexN(z, j); return `<button class="pb ns mzm" data-dm="${j}">${n ? monPic(z, j) : '<b class="f22 mu">？</b>'}<b class="f14">${n ? MON_NAMES[z][j] : '？？？'}</b><small>打倒 ${fmt(n)} 隻</small></button>`; }).join('')}</div>
    <div class="mzbt"><button class="pb au" data-go="1">叫${esc(h.name)}去這層</button><button class="pb" data-dx="1">看${ZONES[z].n}的圖鑑</button></div>`);
  o.querySelector('[data-go]').onclick = () => cellGo(z, c); o.querySelector('[data-dx]').onclick = () => { o.remove(); dexCard(z); };
  o.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => monCard(z, +b.dataset.dm)); }
function dexCard(z){ const L = [0, 1, 2, 3].map(j => [j, dexN(z, j)]), en = (S.dex || {})[z + '_e'] || 0, seen = L.filter(x => x[1]).length + (en ? 1 : 0);
  const where = j => { const i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]); return [0, 1, 2, 3].filter(c => i >= 0 && CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i] > 0).map(c => `<i>${CELL_N[z][c]}</i>`).join('、'); };
  const o = smallCard(`<b class="f18 mzh dexh">怪物圖鑑</b><div class="mzts">${ZONES.map((Z, i) => `<button class="pb mzt${i === z ? ' g' : ''}${zoneOpen(i) ? '' : ' gy'}" data-dz="${i}">${Z.n}</button>`).join('')}</div>
    <div class="pb ns mzsum">${ZONES[z].n}：見過 ${seen}／5 種・紅框＝強敵</div><div class="mzdg">${L.map(([j, n]) => { const i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]);
      return `<button class="pb ns mzd${n ? '' : ' no'}" data-dm="${j}"><span class="mzdi">${n ? monPic(z, j) : '<b class="f22">？</b>'}</span><span class="mzdt"><b class="f14">${n ? MON_NAMES[z][j] : '？？？'}</b><small>${n ? `打倒 ${fmt(n)} 隻` : '還沒見過'}</small>${n && i >= 0 && typeof matImgTag === 'function' ? matImgTag(z + '_' + i, 20) : ''}</span><small class="mzdw">出沒：${where(j)}</small></button>`; }).join('')}
      <button class="pb ns mzd el${en ? '' : ' no'}" data-de="1"><span class="mzdi">${en ? monPic(z, 0, true) : '<b class="f22">？</b>'}</span><span class="mzdt"><b class="f14">${en ? ELITE_N[z].replace('精英', '精英<wbr>') : '？？？'}</b><small>${en ? `打倒 ${fmt(en)} 隻` : '還沒見過'}</small></span><small class="mzdw">出沒：${CELL_N[z][3]}</small></button></div>`);
  o.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => { if (!zoneOpen(+b.dataset.dz)) { toast('還沒開'); return; } o.remove(); dexCard(+b.dataset.dz); });
  o.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => { if (!dexN(z, +b.dataset.dm)) { toast('還沒見過'); return; } monCard(z, +b.dataset.dm); }); }
function monCard(z, j){ const h = H(), i = MON2[z].findIndex(r => r[0] === MON_NAMES[z][j]), n = dexN(z, j), k = z + '_' + i;
  const where = [0, 1, 2, 3].filter(c => i >= 0 && CELL_MIX[c][typeof matTier === 'function' ? matTier(z, i) : i] > 0).map(c => CELL_N[z][c]).join('、');
  smallCard(`<b class="f18 mzh">${esc(MON_NAMES[z][j])}</b><div class="mzmb"><span class="pb ns mzbig">${monPic(z, j, false, 72)}</span><div><b class="f16">${esc(h.name)}打倒 ${fmt(n)} 隻</b>${n >= 100 ? '<small class="cg">熟練：這區經驗、金幣 +10%</small>' : `<small class="mu">打滿 100 隻會熟練</small>`}</div></div>
    <div class="pb ofc mtb"><div><span>出沒</span><b>${where}</b></div><div><span>常掉</span><b>${i >= 0 && typeof matName === 'function' ? matName(k) : '？'}</b></div><div><span>少見</span><b>${i >= 0 && typeof matName === 'function' ? (() => { try { return matName('r' + k); } catch (e) { return '？'; } })() : '？'}</b></div><div><span>強敵版</span><b>${ELITE_N[z]}（${CELL_N[z][3]}）</b></div></div>`); }
// ---------- v19.5（E1-1b）採集：每格路邊的礦石、草叢；平常打怪途中順便採，採集日一整天只採（約 15 個） ----------　§E1-1 §H9-2
function gatherOne(h, hb){ const z = h.zone, c = h.cell || 0; if (z == null || z < 0) return; const herb = hb != null ? hb : chance([.8, .6, .3, .2][c]);
  gainMat(h, 'g' + z + '_' + (herb ? 1 : 0), 1, { x:h.x, y:h.y - 6 }); h.gatherT = performance.now(); }
// v20.67（E1-1b「兩隻怪之間走過去蹲下採，有動作、不跳過」）：路邊冒出一叢草藥或一塊礦石 → 他走過去 → 蹲約 1.2 秒 → 才拿到
function gatherWalk(h){ const z = h.zone; if (z == null || z < 0) { h.gWant = 0; h.gSpot = null; return false; }
  const R = ZONES[z].rect, lo = Math.max(R[0] + 20, monLo(z)), hi = R[2] - 20;
  if (!h.gSpot || h.gSpot.z !== z || h.gSpot.cell !== (h.cell || 0)) { const dx = rand(12, 18) * (h.x + 20 > hi ? -1 : h.x - 20 < lo ? 1 : pick([-1, 1]));   // v21.22（節-2 甲）：草叢就在旁邊，不用走遠
    h.gSpot = { z, cell:h.cell || 0, x:clamp(h.x + dx, lo, hi), herb:h.gOre ? false : chance([.8, .6, .3, .2][h.cell || 0]), t:0 }; }
  const g = h.gSpot; h.fighting = false; h.target = null;
  if (Math.abs(h.x - (g.x - 13)) > 3) { h.tx = g.x - 13; h.ty = monGY(z) + 4; return true; }   // 走到草叢左邊
  const now = performance.now(); if (g.t > now) g.t = 0; if (g.born && g.born <= now && now - g.born < 900) return true;   // 重新整理後時間歸零；還在長出來就先等一下
  if (!g.t) { g.t = now; g.st = S.t; h.tx = h.x; h.ty = h.y; return true; }
  if (S.t >= g.st && S.t - g.st < .8) return true;   // 蹲著採（v21.22：照遊戲時間算，快轉也一樣短）
  gatherOne(h, g.herb); h.gWant = 0; h.gOre = 0; h.gSpot = null; return true; }
function gatherDayStep(h){ h.target = null; h.fighting = false; const hr = hourOf(); if (hr < 7.5 || hr > 17.5) return;
  if (!h.gNext) h.gNext = hr + .3; if (hr < h.gNext) return; h.gNext = hr + .65;
  const R = ZONES[h.zone].rect; h.tx = rand(Math.max(R[0] + 20, monLo(h.zone)), R[2] - 20); h.ty = rand(R[1] + 6, R[3] - 6); gatherOne(h); }   // v19.84：採集也不站在農田上

// ---------- v21.17 夜-1 夜裡打怪（開發者 12/9「不逼他每晚睡，可以為了賺錢熬夜」選甲、夜行怪選甲）----------　§夜-1
// 晚上 8 點到凌晨 2 點、草原森林荒地；夜行怪＝白天的怪換成晚上的樣子，強一成五、掉的錢和材料 1.5 倍；他看錢、體力、個性自己決定，你可以傳「叫他早點休息」叫他別去；隔天睡到 9 點
const NIGHT_ZMAX = 2, NIGHT_GLOW = ['#b8f070', '#8fd8ff', '#ffb060'];
const NIGHT_NM = [['夜光史萊姆', '螢火蜂', '影野豬', '夜遊稻草人'], ['鬼火菇', '影樹樁', '夜哥布林', '夜蛛'], ['月影仙人掌', '沙穴夜怪', '夜行木乃伊', '夜禿鷹']];   // 照 MON_NAMES 的順序
const nightHunting = h => !!h && h.act === 'hunt' && h.nightHunt === dk();
const nightMonOn = z => z >= 0 && z <= NIGHT_ZMAX && (() => { const hr = hourOf(); return hr >= 19.5 && hr < 29.5; })();
function nightTry(h){ if (typeof quitHr === 'function' && (quitHr() > 17.5 || rvStage(h) >= 2)) return;   /* §夜-3：你設了收工時間就照那個時間，他不再自己晚上跑出去打；累到偷偷提早回家的也不去 */ if (h.nightTry === S.day || offline || errOn(h) || gateHm(h) /* 剛打贏守門那天不再打 */) return;   /* v21.74：在買東西，買完再決定 */ h.nightTry = S.day;
  const camp = h.act === 'camp' && h.campOut && h.campZ != null && h.campZ <= NIGHT_ZMAX;   // v21.17（開發者 12/9「可以」）：在野外紮營的晚上也能去打
  if (!(['idle', 'home'].includes(h.act) && !h.campOut) && !camp || h.mission || h.bedDays > 0 || h.pkRun === dk() /* §D4-逃：今天才逃回來，晚上不去加班 */ || h.sta < 60 || (h.health ?? 100) < 50 || (h.hp ?? 1) < .7 || qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */) return;
  if (S.lz && S.lz.day === dk() && !['sleep', 'nap'].includes(S.lz.k)) return;   // 今晚已經想好要做別的（聊天、喝一杯……）
  const z = camp ? h.campZ : Math.min(NIGHT_ZMAX, typeof bestSafeZone === 'function' ? bestSafeZone() : 0); if (z < 0 || !zoneOpen(z)) return;
  let p = .08 + ((h.wallet || 0) < 150 ? .3 : 0) + ({ seiko:.15, etf:.2, shop:.12, slash:.08, health:-.25 }[h.goal] || 0) + (hx(h, 'C') - .5) * .3 + (h.sta > 85 ? .08 : 0);
  const od = h.nightOrd && h.nightOrd.day === dk() ? h.nightOrd.v : 0; if (od < 0) p = 0;
  if (!chance(clamp(p, 0, .9))) return;
  if (S.lz && S.lz.day === dk()) S.lz = null; h.nightTo = 26; h.nightMore = 0; h.nightCamp = camp ? 1 : 0;
  if (camp) { h.act = 'hunt'; h.zone = z; h.cell = h.campC || 0; h.target = null; h.fighting = false; } else startHunt(z); if (h.act !== 'hunt') return;
  if (!camp && h.cell > 0) { h.cell--; cellMark(h, z, h.cell); }   /* 夜行怪比較強：比白天淺一層（營地就打營地那層） */ h.nightHunt = dk(); h.nightG0 = h.wallet || 0; h.nightK0 = h.huntKills || 0;
  ev('warn', '加班', `${h.name}晚上去${ZONES[z].n}加班打怪`); say(pickS((h.wallet || 0) < 150 ? ['錢包快空了……晚上去打一下', '今晚去賺點外快'] : ['晚上的怪比較值錢，去打一下', '睡不著，去打幾隻']));
}
// 凌晨 2 點：照錢、體力、個性決定要不要乾脆打到天亮（開發者 12/9「也可以不睡覺」）；打到天亮體力會掉很多，可能累倒
function nightMore(h){ if (!h.nightMore) { h.nightMore = 1; 
    const p = .12 + ((h.wallet || 0) < 100 ? .25 : 0) + ({ seiko:.12, etf:.18 }[h.goal] || 0) + (h.trait === 'hot' || h.trait === 'brave' ? .1 : 0) - (h.goal === 'health' ? .3 : 0);
    if (h.sta >= 45 && chance(clamp(p, 0, .7))) { h.nightTo = 29.5; if (!offline) say(pickS(['……不睡了，打到天亮', '怪還很多，再撐一下', '反正也睡不著，繼續打'])); ev('warn', '熬夜', `${h.name}決定不睡了，打到天亮`); return; } }
  nightEnd(h); }
function nightEnd(h, early, gate){ if (!offline && h.target && h.target.roam && h.fighting) eliteDusk(h, h.target);   // §C2-5
  const g = Math.max(0, (h.wallet || 0) - (h.nightG0 || 0)), k = Math.max(0, (h.huntKills || 0) - (h.nightK0 || 0));
  h.nightHunt = null; h.lateWake = dk() + 1;
  if (h.nightCamp && h.campOut) { h.nightCamp = 0; h.act = 'camp'; h.target = null; h.fighting = false; h.tx = h.campX; h.ty = h.campY; h.zone = h.campZ; } else goHome();   // 營地出來打的回帳篷睡
  if (gate) { gladSay(pickS(['打倒守門了……好睏，回去睡！', '收工！今天可以睡得很香']) ); return; }
  ev('good', '加班', k ? `${h.name}${early ? '提早' : ''}收工，夜裡打了 ${k} 隻夜行怪${g > 0 ? `，賺了 ${fmt(Math.round(g))} 金` : ''}` : `${h.name}${early ? '提早' : ''}收工，今晚走了一圈沒碰上夜行怪`); if (!offline) say(pickS(['……好睏，明天晚點起來', '收工！回家睡覺', '天快亮了……'])); }
// ---------- 森林、荒地打開以後，哪一樣輪到了（帶路和卡片在 zoneguide.js） ----------　§K0-3
// S.zg 裡記什麼：見 zoneguide.js 最上面
function zg(){ if (!S || !S.gateV) return { all:1 }; const G = S.gen || 1; let Z = S.zg;
  if (!Z) { Z = S.zg = {}; if (zoneOpen(1)) Z.all = 1; }   // 舊存檔：森林已經開的，全部照舊開著，不補跳卡
  if (Z.f && Z.f.gen !== G) { delete Z.f; delete Z.lead; delete Z.g; Z.all = 1; S.offers = (S.offers || []).filter(o => !o.zg); }   // 換代：前代開過的不再跳
  if (Z.w && Z.w.gen !== G) { if (Z.w.m == null) Z.w.gen = G; else delete Z.w; }   // 荒地那張卡還沒看過就換代：接手的那一代看過才開始付
  if (Z.big && Z.big.gen !== G) delete Z.big;
  return Z; }
const zgOn = k => { const Z = zg(); return !!(Z.all || Z.o && Z.o[k]); };
const zgAll = () => !!zg().all;
const zgNow = () => (dk() * DAY_SEC + (S.t || 0)) / DAY_SEC * 24;   // 遊戲裡的第幾個小時
const zgLead = () => !!(S.tut && S.tut.on) && (S.gen || 1) === 1;   // 關掉教學、第二代起：卡照跳，不帶路
// 森林開了，但他還不夠強（還沒跳「可以去森林了」）：公會板先只給草原的案子（sim.js caseTop）
const zgGrass = () => { const Z = zg(); return !Z.all && !!Z.f && !Z.go && topZ() === 1; };
// 發狂的怪偷襲：第一件森林委託做完的下個月才開始（ambush.js）
const zgAmb = () => { const Z = zg(); return !!Z.all || Z.m1 != null && S.day > Z.m1; };
function zgMis(o){ if (!o || o.z !== 1) return; const Z = zg(); if (!Z.all && Z.m1 == null) { Z.m1 = S.day; Z.mw = dk(); } }
// 礦坑起每月多付的錢（data.js upkeep、upkZ）
const zgUpk = z => UPK_Z[z] || 0;
// 許願：去過所有開了的區以後，許開到最遠的那一區（sim.js newWish）
function zgWish(){ const z = topZ(); return { k:'zone', z, t:30, p:0, n:`想在${ZONES[z].n}打 30 隻怪`, until:S.day + 18 }; }
