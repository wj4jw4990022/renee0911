// §D2-敢 §D3-3b　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dare.js：敢不敢去（方絢 12/31 19:29「甲」）、一群怪的建議戰力、出門前問你一次、探路的先去看一眼
//   戰力要到那一層建議戰力的幾成才去，照個性。你指定的層照樣去，只有膽小、謹慎的出門前先問你一次（同一層只問一次；戰力變了、換一層才再問）
'use strict';
// 一群怪的建議戰力（要請方絢定的數字，先照建議放）：兩隻一組 ×1.3、三隻一群 ×1.9、四隻一群 ×2.6；草原一隻一隻不變
const PKD = [1, 1, 1.3, 1.9, 2.6], pkD = (z, c) => z >= 1 && ZONES[z] ? PKD[pkTeam(z, clamp(c || 0, 0, 3)).length] : 1;
const misPk = o => o && o.z >= 1 && wqOk(o) && !o.ug && !o.myDuel && o.ag !== 'border' /* 不在野外一群一群打的 */ ? pkD(o.z, o.cell || 0) : 1;   // 委託裡的怪也是一群
const DARE = { timid:1.2, careful:1.1, calm:1, curious:1, loyal:1, cheery:.9, hot:.8, proud:.8, rash:.8, brave:.7 };
const dareN = h => h.trait === 'timid' && cheerOn(h) ? 1 : (h.trait === 'hot' || h.trait === 'proud') && (h.streak || 0) >= 3 ? .7 : DARE[h.trait] ?? 1;   // 鼓勵過的膽小十成；熱血、好勝連贏時七成
const dareR = (h, z, c) => ratio(h, cellD(z, c)) * (h.overconf || 1), dareOK = (h, z, c) => dareR(h, z, c) >= dareN(h);
const dareNo = (h, z, c) => !!h.pkNo && h.pkNo.d === dk() && h.pkNo.z === z && c >= h.pkNo.c;   // 今天從那一層逃出來：不再去那層和更深的
function dareCell(h, z){ let c = 0; for (let i = 1; i <= cellOpen(z); i++) if (dareOK(h, z, i) && !dareNo(h, z, i)) c = i; return c; }   // 敢去的最深那層
function dareZone(h){ let z = 0; for (let i = 1; i <= topZ(); i++) if (zoneOpen(i) && dareOK(h, i, 0) && !dareNo(h, i, 0)) z = i; return z; }
// 你叫他去這一層：去不去。膽小、謹慎的戰力不夠時要先問你（h.dareQ），還沒問以前照他自己的意思
const dareSame = (h, z, c) => { const A = (S.dare || {})[z + '_' + c]; return !!A && A.g === (S.gen || 1) && Math.abs(powerN(h) / Math.max(1, A.p) - 1) < .05; };
function dareCmd(h, z, c, pin){ if (dareOK(h, z, c) || !['timid', 'careful'].includes(h.trait) || (S.gen || 1) === 1 && S.day < 2 /* 新手前兩個月不問，都聽你的 */) return true;
  if (dareSame(h, z, c)) return !!S.dare[z + '_' + c].ok; if (offline || S.agOut) return false;   // 你不在：照他自己的個性
  h.dareQ = { z, c, d:dk(), pin:pin ? 1 : 0 }; return false; }
const dareLack = (h, z, c) => pwN(Math.max(1, cellD(z, c) * dareN(h) - powerN(h)));
// 改去別層：頭上一句（字還沒寫，寫好才會說）
function dareTell(h, z, c){ if (offline || h.dareQ) return; if (h.trait !== 'careful' || !say3('goLack', { 層:CELL_N[z][c], 差:dareLack(h, z, c) })) say3('goElse', { 層:CELL_N[z][c] }); }
function dareAsk(h){ const Q = h.dareQ; if (!Q || Q.asked) return; Q.asked = 1; const nm = CELL_N[Q.z][Q.c];
  ask('dare', l3('askZone', { 層:nm }) || `${nm}建議戰力 ${pwN(cellD(Q.z, Q.c))}，我現在 ${pwN(powerN(h))}……還是要去嗎？`, ['去吧', '那先去別層'], { z:Q.z, c:Q.c, pin:Q.pin }, 1); }
QH.dare = function(i, d){ const h = H(); if (!h || !d) return; delete h.dareQ; const { z, c } = d, r = ratio(h, cellD(z, c)), yes = i === 0, ok = yes && (h.trait !== 'timid' || r >= 1) ? 1 : 0; (S.dare = S.dare || {})[z + '_' + c] = { g:S.gen || 1, p:powerN(h), ok };   // 膽小的戰力到十成才說得動
  if (yes && ok) { if (!say3('askYes', { 層:CELL_N[z][c] })) say('……好，那我去。'); if (h.act === 'hunt' && h.gateGo == null && !h.fl && zoneOpen(z)) { if (d.pin || c) S.pinCell = { ...(S.pinCell && S.pinCell.z === z && S.pinCell.c === c ? S.pinCell : {}), z, c, day:dk() }; startHunt(z); } }
  else if (yes) { if (!say3('askNo', { 層:CELL_N[z][c] })) say('……不行，我還是先去別層。'); } };
let DARE_W = 0, DARE_T = 0;   // 等空檔等了多久（只在這次開著的頁面，不存檔）
const dareStay = () => { const h = H(), Q = h && h.dareQ; return !!Q && !!V.exiting && V.x != null && Math.abs(V.x - VD.office) < 4; };   // 在門口等著問：時鐘放慢（main.js）、不算走不到（map.js）
// 不是從村子出門的（營地、據點醒來）：不回頭問，照他自己的意思，說一句
function dareOut(h){ const Q = h.dareQ; if (!Q || Q.asked || V.exiting || heroMap(h) === 'vil' || h.act !== 'hunt') return; delete h.dareQ; if (h.gateGo != null || h.gateDk === dk()) return; if (!say3('goLack', { 層:CELL_N[Q.z][Q.c], 差:dareLack(h, Q.z, Q.c) })) say(`${CELL_N[Q.z][Q.c]}太危險了，我先在別層打`); }
// 早上出門前：走到事務所門口問，等你回答才出門（map.js vilTick，排在拿藥水、買藥水後面）。回傳 true＝還在等
function dareMorn(h, now){ const Q = h.dareQ; if (!Q) { DARE_W = 0; return false; } if (h.act !== 'hunt' || Q.d !== dk() || S.agOut || h.gateGo != null || h.gateDk === dk()) { delete h.dareQ; DARE_W = 0; return false; }
  if (Q.asked) { if (S.q && S.q.key === 'dare' || S.bq && S.bq.q && S.bq.q.key === 'dare' || (S.qq || []).some(q => q.key === 'dare')) return true; delete h.dareQ; return false; }
  if (V.pk || V.st || (V.t || 0) !== (VT.office || 0) || Math.abs(V.x - VD.office) >= 4) return true;
  if (!gpFree()) { if (!S.paused && !S.q && !uiBusy() && !document.querySelector('#pop.on')) DARE_W += clamp(now - DARE_T, 0, 200); DARE_T = now; if (DARE_W > 20000) { delete h.dareQ; DARE_W = 0; return false; } return true; }
  DARE_W = 0; dareAsk(h); return true; }
// 探路：戰力不夠的層先去看一眼。同一層看過一次，戰力多一成才再去看
function darePeek(h, z, c){ if (offline || h.trait !== 'curious' || h.pkRun === dk() || dareNo(h, z, c) || (S.gen || 1) === 1 && S.day < 2 /* 新手前兩個月先不演 */ || hourOf() >= 12 || !zoneOpen(z) || c > cellOpen(z)) return false; const P = powerN(h), L = h.pkSeen || {}; if (L[z + '_' + c] && P < L[z + '_' + c] * 1.1) return false; h.pkPeek = { z, c, d:dk(), t:0 }; return true; }
const darePeekAt = P => [P.c ? VINEX(P.z, P.c - 1) : safeEnd(P.z) + 24, pkY(P.c) + 4];   // 藤蔓腳下、安全區外一點：都離怪 60 格以上
// 每一刻（pack.js pkTick）：走到看得到的地方，站著看 2 秒，說一句，再回他打得過的層
function darePeekTick(h, dt){ const P = h.pkPeek; if (!P) return; if (h.act !== 'hunt' || P.d !== dk() || h.pkRun === dk() || h.gateGo != null || h.gateDk === dk() || h.hw) { delete h.pkPeek; return; } if (h.fl || h.pkf || S.paused || S.q) return;
  const [x, y] = darePeekAt(P); if (Math.abs(h.x - x) > 3 || Math.abs(h.y - y) > 3) return;
  if (!P.t) say3('peek', { 層:CELL_N[P.z][P.c] }); P.t += dt; if (P.t < 2) return; (h.pkSeen = h.pkSeen || {})[P.z + '_' + P.c] = powerN(h); delete h.pkPeek; h.leg = null; const z = h.zone, R = ZONES[z].rect; h.tx = rand(Math.max(R[0] + 20, monLo(z)), R[2] - 20); h.ty = pkY(h.cell || 0) + 4; }
// 去做委託的路上會經過哪幾群（每群寫區）：用走的，前面每一區入口層的群都要經過；騎馬、坐車不會被打。目的地在下面幾層，還要經過那一區藤蔓前面的群
function pkRoad(h, o){ const L = [], z = o.z, walk = z >= 2 && pickMode(h, GX, ZONES[z].rect0[0] + 40) === 'walk', add = (w, x1) => { for (const g of new Set(pkPlan(w, 0).filter(p => p.gk === 0 && p.hx < x1).map(p => p.gp))) L.push(w); };
  if (walk) for (let w = 2; w < z; w++) add(w, 1e9); if (z >= 2 && (o.cell || 0) > 0) add(z, VINEX(z, 0) + PK_SEE); return L; }
