// §F4-序　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v23.14（細跑第 9、10 條，方絢 12/23 看過順序表選「可以，照這樣改」）：交完委託、走進村口，東西一樣一樣出來，不疊在一起
//   看板（約 4 秒）→ 升級布條（有升級才有）→ 他說話 → 門衛、村民說話 → 進倉庫的圖示 → 教學卡、新功能卡
//   看畫面上真的演完了沒，不看遊戲時間，所以開 3 倍、10 倍順序也一樣；數值照舊當下就算好，這裡只排畫面
//   他中途進屋：圖示停著（ph＝wait），出來再接著
'use strict';
let TURN = null;      // 只在記憶裡：{ ph, c:這一步過了多久（毫秒）, q:安靜了多久, hid, wk }
let TURN_IN = 0, TURN_LV = [];   // 正在結算委託；結算時升的級先收在這裡
const turnBusy = () => !!TURN && !offline && TURN.ph !== 'wait' && !(TURN.ph === 'bag' && (V.inside || V.look));            // 新功能卡、人生大事、小事的演出先等
const turnHush = () => !!TURN && ['sign', 'lv', 'bag'].includes(TURN.ph);    // 他頭上的話先等
const turnNpc = () => (!TURN || TURN.ph === 'wait' || TURN.ph === 'npc' && !TURN.gv /* 剛道謝完：先放他走，別人等他走進來再說 */) && !gvHold();            // 門衛、村民可以說話了
const turnBag = () => !!TURN && TURN.ph !== 'bag';                           // 進倉庫的圖示還沒輪到
const turnGate = () => !!TURN && TURN.gate && ['sign', 'lv', 'say', 'npc'].includes(TURN.ph);   // 有人在村口迎接：他站在村口，聽完才往裡面走
const turnStay = () => turnGate() && !offline && !V.exiting && !V.inside && V.x != null && Math.abs(V.x - VD.gate) < 6 && heroMapRaw(H()) === 'vil';   // 站著聽的時候時鐘幾乎停住（main.js slowMul）
// 有人在村口等著道謝、勇者已經說了 5 秒以上：這句說完先輪到他們，勇者後面排的話等道謝完再接（一句分兩個泡泡的不切開）
const turnGv = () => !!TURN && !offline && !bubMore() && (gvBusy() || (TURN.ph === 'npc' || TURN.c > 5000) && ['say', 'npc'].includes(TURN.ph) && !TURN.gd && gvWait().length > 0 && gvNear());
const turnWel = () => welNow() || gvReady().length ? 1 : 0;   // §F4-序 12/30：來迎接的只剩結婚後的伴侶（map.js welNow）
const turnSignOn = now => (typeof RESQ !== 'undefined' && RESQ.length > 0 && (resNext(now), true)) || typeof RES !== 'undefined' && !!RES && !RES.mini && now - RES.t < 4200;
const turnWk = () => FXQ.some(f => f.wk != null);
function turnGo(ph){ TURN.ph = ph; if (ph === 'say') TURN.sd = TURN.gv = TURN.gd = 0;   /* sd：做完委託的感想說過第一句了（main.js eveSay） */ TURN.c = TURN.q = 0; }
function turnNew(ph){ if (offline || !S || !H()) return; if (TURN) { if (ph === 'sign') turnGo('sign'); return; } TURN = { ph, c:0, q:0, at:performance.now(), hid:H().gen, wk:dk(), gate:0 }; }
// data.js fxPop：委託結算那一下升的級、看板還在時升的級，布條留到看板收掉
function turnLv(t){ if (offline || !(TURN_IN || (TURN && TURN.ph === 'sign'))) return false; TURN_LV.push(t); return true; }
const turnLvHold = () => TURN_LV.length > 0;   // sfx.js：升級那聲跟著布條響
function turnLvOut(){ const t = TURN_LV.pop(); TURN_LV = []; if (t == null) return; fxPop(t, 'lv'); if (typeof SFX === 'function') SFX('lvup'); }
// map.js resolveMission 外面包的那層：算完看有沒有出看板
function turnRes(f){ if (offline) return f(); const t0 = performance.now(); TURN_IN = 1; TURN_LV = [];
  try { return f(); } finally { TURN_IN = 0; if (typeof RES !== 'undefined' && RES && !RES.mini && (RES.t >= t0 || RESQ.length)) { turnNew('sign'); if (TURN && heroMapRaw(H()) === 'vil') TURN.gate = turnWel(); /* 送人、帶牛羊回來的：走到大門才結算 */ } else turnLvOut(); } }
// 走進村口（map.js vilTick）
function turnHome(h){ if (offline || h.hw || h.act === 'bed') return; const w = turnWel(), E = S.evening && S.evening.lines && S.evening.lines.length;
  if (!w && !E && !turnBusy()) return; turnNew('say'); if (['npc', 'say'].includes(TURN.ph)) turnGo('say');   /* 在村口旁邊完成的：他還沒說，先輪他 */ TURN.gate = w; }
// 每一格（map.js bubbleTick）
function turnTick(now){ const T = TURN; if (!T) return; const h = H(), dt = Math.min(100, now - T.at); T.at = now;
  if (offline || !h || h.gen !== T.hid || dk() !== T.wk || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { TURN = null; TURN_LV = []; return; }
  if (document.hidden || S.q || document.querySelector('#mission.on')) return;   // 你在回答他、在看卡片：停著等
  T.c += dt; const vil = heroMapRaw(h) === 'vil' && !V.inside && !V.pk;
  if (T.ph === 'sign') { if (turnSignOn(now)) return; if (TURN_LV.length) { turnGo('lv'); turnLvOut(); } else turnGo('say'); return; }
  if (T.ph === 'lv') { if (T.c > 200 && (T.c > 4000 || !FXQ.some(f => f.kind === 'lv'))) turnGo('say'); return; }
  if (T.ph === 'say') { T.q = BUB.cur || BUB.q.length && !turnGv() ? 0 : T.q + dt; const E = S.evening, gw = gvWait().length > 0, more = E && E.lines && E.lines.length && !V.inside && (gw ? dk() - E.day === 1 || E.day === dk() && hourOf() > E.at - (T.sd && turnStay() ? 0 : .4) /* 說過第一句後時鐘停著，還沒到時間的那句等不到 */ : E.day === dk() && hourOf() > E.at - .4);   // 他還有感想沒講完：下一句隔一下才來，多等一會
    if (T.q > (more && !(T.sd && turnStay()) /* §F4-序-1：有人在村口迎接、他說過第一句了——時鐘幾乎停住，下一句等不到，先輪迎接的人，剩的進村再說 */ ? 3400 : gw && T.sd ? 250 /* 他說過了，有人等著道謝：馬上輪到 */ : 700) || T.c > 24000) turnGo('npc'); return; }
  if (T.ph === 'npc') { T.q += dt;   // 有人在說話時 map.js 會把 q 歸零
    if (T.gv && !gvBusy() && !gvWait().length) T.gd = (T.gd || 0) + dt; else T.gd = 0; if (T.gd > 250 /* 道謝說完就放他走 */ || T.q > 900 || T.c > (gvBusy() ? 30000 : 7000)) { if (!turnWk()) TURN = null; else turnGo(vil ? 'bag' : 'wait'); } return; }
  if (!turnWk()) { TURN = null; return; }
  if (T.ph === 'bag') { if (!vil) turnGo('wait'); return; }
  if (T.ph === 'wait' && vil && !(typeof LFE !== 'undefined' && LFE)) turnGo('say'); }
