// §I2-3k　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · trick.js：早上的小事「試新招」看得懂為什麼受傷（方絢 1/1「很突然就受傷了 看不懂」→ 看過草圖「可以」；數字她選：受傷 25%、成功經驗 +10%）
//   你說「試試看」：只記下來（h.trk），他出門前先走到鬥技場的稻草人前，暖身兩下、蓄力、揮出新招。
//   成功：稻草人被打歪、頭上跳「經驗 +多少」、跳一下，再照常出門。失敗：揮到一半腳一扭跌坐，這時才寫受傷那行，一跛一跛自己走去診所。
//   你沒回答＝不試。他已經出門了才答＝明天早上出門前試；隔天還是沒去成就取消、寫一行。順序表：專案資料夾 改動日誌/事件順序表_試新招_0101.md
//   存檔只放 h.trk = { wk 哪一週要試, st:'go' 還沒試／'ok'、'bad' 抽到了還沒寫進去, hn 哪一位勇者 }；演到哪一格（TRQ）不存
'use strict';
const TRK = { p:.25, xp:.10, lim:12, walk:90, s1:900, s2:1700, ch0:2300, roll:3250, big:3400, cueOk:3700, endOk:5300, cueBad:5000 };   // p 扭到的機率、xp 成功拿升級所需的幾成、lim 幾點以後不試、walk 最多走幾秒
let TRQ = null, TRS = { a:0, keep:0, t:0 }, TRK_Q = 0;   // TRQ 這次演到哪；TRS 稻草人淡進淡出；TRK_Q 這次受傷不接「戰力不夠」那類原因（sim.js injure）
const trkWho = h => `${h.name}|${h.gen ?? ''}`;
const trkLive = h => !!(h && h.trk && h.trk.wk === dk() && ['go', 'ok', 'bad'].includes(h.trk.st));
const trkCan = h => trkLive(h) && !offline && h.act === 'hunt' && !h.mission && hourOf() < TRK.lim && !(h.bedDays > 0) && !(h.horse && h.horse.out) && h.gateGo == null /* 你排了打守門那天不試 */;
// 正在走去鬥技場、或正在稻草人前面試（別的演出、村民、泡泡、上馬都先等）
function trkOn(h){ h = h || (S && S.hero ? H() : null); return !!h && !!V.exiting && V.x != null && (trkCan(h) || !!(TRQ && TRQ.fin && !TRQ.over)); }
const trkAt = () => V.x != null && !V.st && !V.pk && !V.inside && (V.t || 0) === (VT.arena || 0) && Math.abs(V.x - VD.arena) < 2.5 && Math.abs(V.y - V_WALK) < 1.5;
const trkStay = () => !!TRQ && !!TRQ.at && !TRQ.over && trkOn();   // 站在稻草人前：時鐘放慢（main.js）
const trkTxt = () => trkOn() && TRQ && performance.now() - TRQ.n < 400 /* 這一格真的輪到去鬥技場（先去事務所問你、拿藥水那段寫它們自己的字） */ ? (TRQ.at ? '在鬥技場試新招' : '走去鬥技場試新招') : '';   // 上面那行字（ui.js）
// 先停住、等一下再演：暫停、問題框、選單頁／待辦／紀錄／小卡開著、切到別的分頁、別段演出、有人走過來找他說話、你把鏡頭移去看別棟
const trkHoldNow = () => { try { return !!(S.paused || S.q || document.hidden || uiOpen() || (typeof uiHold === 'function' && uiHold()) || (typeof popHold === 'function' && popHold()) || (document.getElementById('mission') || { classList:{ contains:() => false } }).classList.contains('on') || (typeof LFE !== 'undefined' && LFE) || (typeof meetHold === 'function' && meetHold()) || V.look || (typeof mapCovered === 'function' && mapCovered())); } catch (e) { return true; } };
// 你答「試試看」（life.js DQ trick）
function trkSet(h){
  const here = !offline && h.act === 'hunt' && !h.mission && heroMap(h) === 'vil' && V.x != null && !V.inside && hourOf() < TRK.lim - 1 && !(h.horse && h.horse.out) && !(h.bedDays > 0);
  h.trk = { wk:here ? dk() : dk() + 1, st:'go', hn:trkWho(h) }; TRQ = null;
  if (here) V.exT = 0;   // 他快到村口才回頭：卡住的計時重算
  if (!offline) setTimeout(() => { try { if (H() === h && h.trk) say(here ? SIX('好。我去稻草人那邊試。', '哼，看好了。我去稻草人那邊試。', '好！！我去打稻草人！！', '……好。去稻草人那邊，試一下就好。', '好、好……我先在稻草人身上試……', '好耶！我去稻草人那邊試！') : SIX('好。明天出門前，我去稻草人那邊試。', '哼。明天出門前試給你看。', '好！！明天一早就去打稻草人！！', '……好。明天出門前再試。', '好……明天出門前，先在稻草人身上試……', '好耶！明天出門前去試！')); } catch (e) {} }, 900);
}
function trkCancel(h){ if (!h || !h.trk) return; delete h.trk; TRQ = null; ev('warn', '新招', `${h.name}今天沒機會試新招，先不試了`); try { save(); renderAll(); } catch (e) {} }
// 把抽到的結果寫進去。live＝正在畫面上演（頭上跳字）；沒演完就被打斷的也從這裡補算，不重抽
function trkApply(h, live){ const t = h && h.trk; if (!t) return; const bad = t.st === 'bad'; delete h.trk;
  if (!bad) { const v = Math.max(1, Math.round(expNeed(h.lv) * TRK.xp)); ev('good', '新招', `${h.name}在稻草人身上試出了新招，經驗 +${fmt(v)}`); if (live && typeof lgPop === 'function') lgPop(`經驗 +${fmt(v)}`); gainExp(v / expMul(h)); }   // 寫多少就給多少，不再乘加成（跟晚上自己練一樣，lzgrow.js）
  else { if (h.mission) misPark(h); TRK_Q = 1; if (typeof TA_HS !== 'undefined') TA_HS = dk();   // 不喊共用那句「被咬了一口」，他跌坐時已經說過
    try { injure('light', '試新招式時扭到'); } finally { TRK_Q = 0; if (typeof TA_HS !== 'undefined') TA_HS = null; }
    if (!offline && h.act === 'bed' && heroMap(h) === 'vil' && V.x != null && V.inside !== bedPlace(h)) { h.hw = { k:'light', d:dk() }; h.leg = null; } }   // 在村子裡一跛一跛自己走去診所（§D4-2 的走法）
  try { save(); renderAll(); } catch (e) {} }
// 出門那串目的地（map.js vilTick）：拿完藥水、問完要不要去，先到鬥技場；回 true＝還要待在鬥技場
function trkMorn(h, now){
  if (!trkOn(h)) { TRQ = null; return false; }
  const T = TRQ || (TRQ = { c:0, n:now, w:0 }), rt = Math.min(100, Math.max(0, now - T.n)), hold = trkHoldNow(); T.n = now;
  if (T.over) return false;
  if (!T.at) { if (!trkAt()) { if (!hold && !V.st) T.w += rt; if (T.w > TRK.walk * 1000) { trkCancel(h); return false; } return true; } T.at = 1; T.c = 0; }
  if (!T.roll && !trkAt()) { T.at = 0; T.c = 0; return true; }   // 暖身到一半被帶走（先去事務所問你、抓小偷）：走回稻草人前重來
  if (hold) return true; T.c += rt;
  if (!T.roll && T.c >= TRK.roll && h.trk && h.trk.st === 'go') { T.roll = 1; h.trk.st = chance(TRK.p) ? 'bad' : 'ok'; T.bad = h.trk.st === 'bad'; try { save(); } catch (e) {}   // 抽到就存：重新整理、被叫走都照這個結果算
    if (T.bad) setTimeout(() => { try { if (H() === h && TRQ === T) say(SIX('嗚……腳扭到了。', '才、才沒有很痛……腳扭到了。', '啊！！腳！！扭到了！！', '……扭到了。我就說。', '嗚嗚……腳、腳扭到了……', '哎唷！腳扭到了啦！')); } catch (e) {} }, 500); }
  if (h.trk && h.trk.st !== 'go' && !T.roll) { T.roll = 1; T.bad = h.trk.st === 'bad'; T.c = Math.max(T.c, TRK.roll); }   // 抽過了才又走回來（理論上碰不到）：照抽到的演完
  if (T.roll && !T.fin && T.c >= (T.bad ? TRK.cueBad : TRK.cueOk)) { T.fin = 1; const bad = T.bad; trkApply(h, 1); TRS.keep = 1;
    if (bad) { T.over = 1; return false; }
    setTimeout(() => { try { if (H() === h && TRQ === T) say(SIX('成了。這招可以用。', '哼，當然成功。……你有看到吧？', '成了！！你看到沒！！', '……成了。比想的省力。', '成、成功了……我沒受傷……', '成了！嘿嘿，帥不帥？')); } catch (e) {} }, 300); }
  if (T.fin && T.c >= TRK.endOk) { T.over = 1; return false; }
  return true; }
// 他揮的那幾下（arenafx.js 的時間軸格式）
const trkL = T => ({ hit:[{ t:TRK.s1, i:0 }, { t:TRK.s2, i:1 }].concat(T.roll && !T.bad ? [{ t:TRK.big, crit:1, i:2 }] : []), took:[] });
// 畫他（feel6.js f6Hero 最前面叫）：站定吸氣 → 暖身兩下 → 蓄力 → 新招；失敗跌坐
function trkHero(h, x, y, now){ const T = TRQ; if (!T || !T.at || T.over || h !== H() || !trkOn(h)) return false;
  const c = T.c, tx = x + 26, B = { moving:false, left:false, noEmo:true, armed:true };
  if (T.roll && T.bad) { const q = c - TRK.roll, dx = Math.round(3 * flO(flK(q, 0, 260)));
    if (q < 260) drawSprite(ctx, h, x + dx, y, false, now, Object.assign({}, B, { pose:['attack', 1], lean:2, expr:'serious' }));
    else { const k = flK(q, 260, 520); drawSprite(ctx, h, x + dx, y + 1, false, now, Object.assign({}, B, { armed:false, crouch:true, expr:'sad', shut:q < 900 })); for (let i = 0; i < 3; i++) flA((1 - k) * .8, () => flPx(x + dx - 6 + i * 6 + (i - 1) * k * 5, y - k * 5, 2, 2, '#e9dcc0')); emoAt('好痛', x + dx, y - 20, now); }
    return true; }
  const ch = c >= TRK.ch0 && c < TRK.roll, win = !!T.fin, hp = win ? flHop(flLoop(c, TRK.cueOk + 150, 700), 6) : [0, 0], sq = Math.max(hp[1], ch ? 2 : c < 700 ? Math.floor(c / 350) % 2 : 0) || undefined;
  if (ch) { const k = flK(c, TRK.ch0, TRK.roll); for (let j = 0; j < 6; j++) { const q = (k * 2 + j / 6) % 1, a = j * 1.05; flA(q, () => flPx(x + Math.cos(a) * 20 * (1 - q), y - 10 + Math.sin(a) * 15 * (1 - q), 2, 2, '#fff3a0')); } }
  const L = trkL(T); arHero(ctx, h, x, y - hp[0], L, c, tx, now, { expr:win ? 'happy' : 'serious', sq });
  arFx('trk', L, c, x, tx, y, now, { straw:1 });
  if (c < 800) emoAt('緊張', x, y - 26, now); if (win) emoAt('得意', x, y - 26, c - TRK.cueOk);
  return true; }
// 畫稻草人（map.js 畫鬥技場那一層時叫）：說好要試的那天早上就立著，他走遠了才淡掉
function trkShow(now){ const h = S && S.hero ? H() : null; if (!h || offline) return;
  const dt = Math.min(.1, Math.max(0, (now - (TRS.t || now)) / 1000)); TRS.t = now;
  const near = V.x != null && (V.t || 0) === (VT.arena || 0) && Math.abs(V.x - VD.arena) < 150 && heroMap(h) === 'vil';
  if (TRS.keep && !near) TRS.keep = 0;
  const want = heroMap(h) === 'vil' && (trkCan(h) || trkOn(h) || !!TRS.keep) && !(h.act === 'train');
  TRS.a = clamp(TRS.a + (want ? dt : -dt) / .4, 0, 1); if (TRS.a <= 0) return;
  const T = TRQ && TRQ.at ? TRQ : null; ctx.save(); ctx.globalAlpha *= TRS.a;
  try { arDummy(VD.arena + 26, V_WALK, T ? trkL(T) : { hit:[], took:[] }, T ? T.c : 0); } finally { ctx.restore(); } }
// 每半秒看一次：過期、去不成就取消並寫一行；抽到了卻沒演完的（重新整理、被叫走）補算
function trkPoll(){ if (!S || !S.hero || offline || document.hidden || (typeof OFFP !== 'undefined' && OFFP) /* 等離線那段補算完 */) return; const h = H(), t = h && h.trk; if (!t) return;
  if (['dead', 'retired', 'left', 'dying'].includes(h.act) || t.hn !== trkWho(h)) { delete h.trk; TRQ = null; return; }
  if (t.st === 'ok' || t.st === 'bad') { if (TRQ && TRQ.at && !TRQ.over && (trkOn(h) || V.exiting)) return; if (t.st === 'bad' && dk() > t.wk) { delete h.trk; TRQ = null; return; }   /* 抽到扭傷那一刻關掉遊戲、隔了一週以上才回來：不補一行沒頭沒尾的受傷 */ trkApply(h, 0); TRQ = null; return; }
  if (t.st !== 'go') { delete h.trk; return; }
  if (dk() < t.wk) return;
  if (dk() > t.wk || hourOf() >= TRK.lim || h.bedDays > 0 || (hourOf() >= 7.5 && (!trkCan(h) || (heroMapRaw(h) !== 'vil' && !V.exiting)))) trkCancel(h); }   // 7:30 以後：不去打怪了、已經出村了、騎上馬了
setInterval(() => { try { trkPoll(); } catch (e) { console.error(e); } }, 500);
// 試的時候村民不走過來站在他和稻草人中間（跟特訓一樣，trainwk.js）。等所有檔案都載入才包，包在最外面
window.addEventListener('load', () => { try { const e0 = drawEpisode; drawEpisode = function(now){ if (S && S.hero && !offline && trkOn()) { EPC = null; return; } return e0.apply(this, arguments); }; } catch (e) { console.error(e); } });
