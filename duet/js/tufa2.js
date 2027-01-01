// §I4-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tufa2.js：v22.01 突發事件「另外 14 件」的畫面演出（開發者 12/15 08:36 選「甲 十四件都依建議」）
//   草圖 docs/草圖/草圖_突發事件其他十四件演出.png；規則：遊戲中的畫面為重，不可為了簡單省去動畫（CLAUDE.md，開發者 12/15 08:17）
//   做法：開著遊戲時，sim.js randomEvent 先叫 tfShow(e)：他在畫面上看得到時演一段（人從畫面外走過來、說話、動作），演到該寫結果的那一刻（TF_RUN）才回去跑原本的結果；
//   看不到（在屋裡、在打架、在路上趕路、鏡頭不在他那裡）就先記著等一下再演（跟 EV_OUT 一樣，過一陣子沒機會就算了）。你不在（補跑）時照舊直接算。
//   演出時間只放在這個頁面裡（不存檔），只在沒暫停、沒開選單、沒在問問題時往前走；演出那幾秒時鐘停住（跟村民走過來說話一樣），畫面看不到就不停。
'use strict';
let TS = null, TF_RUN = 0, TF_NPC = null, TF_MSGBUF = null, TF_COACH = null, TF_STK = false, TF_T = 0;
const tfLerp = (a, b, k) => a + (b - a) * clamp(k, 0, 1);
const tfK = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const tfHeroXY = h => heroMap(h) === 'vil' ? villagePos(h) : [h.x + (FGT.h ? 0 : FGT.off) /* 剛打完：照畫出來的位置（fightfx.js） */, h.y];
const tfFar = x => { const hw = 180 / cam.z + 24; return Math.round(Math.max(cam.x + hw - x, x - (cam.x - hw), 60)); };   // 畫面外：從鏡頭的左右邊再往外一點算（鏡頭停在場景兩端時，他不在畫面中間）；從這裡走進來、走到這裡才算離開
const TF_V = .05;   // 走路速度（座標／毫秒）
const TFP = {   // 這幾件用到的路人（照遊戲裡人物的畫法）
  trav:{ seed:'tf2-trav', name:'', sex:'m', age:33, _cloth:'#59a8ff' }, oldh:{ seed:'tf2-old', name:'', sex:'m', age:68, _cloth:'#7a6a5a' },
  her:{ seed:'tf2-herald', name:'', sex:'m', age:30, _cloth:'#3f6ea0' }, tax:{ seed:'tf2-tax', name:'', sex:'m', age:50, _cloth:'#5a5a6a' },
  thief:{ seed:'tf2-thief', name:'', sex:'m', age:28, _cloth:'#2a2d38' }, drv:{ seed:'tf2-driver', name:'', sex:'m', age:44, _cloth:'#6a5a3a' },
  mer:{ seed:'tf2-mer', name:'', sex:'m', age:47, _cloth:'#8a5a3a' }, owner:{ seed:'tf2-owner', name:'', sex:'f', age:36, _cloth:'#c98a6a' } };
const TF_KIDS = [0, 1, 2].map(i => ({ seed:'tf2-kid' + i, name:'', sex:i % 2 ? 'm' : 'f', age:7 + i, _cloth:['#f28fb0', '#6fcf97', '#f2c14e'][i] }));
const tfDraw = (P, x, y, now, o) => drawSprite(ctx, P, Math.round(x), Math.round(y), !!(o && o.lie), now, Object.assign({ moving:false, left:false, noEmo:true }, o || {}));
function tfFade(a, f){ ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); try { f(); } finally { ctx.restore(); } }
// 小道具（外框一律兩格粗）——v22.43 重畫成跟勇者同一套（開發者 12/16「檢查畫風」→ 草圖 docs/草圖/畫風檢查/草圖_1_動畫小道具重畫.png「新圖可以」）：
//   角修圓、有亮面暗面、只用遊戲調色盤；圖用 hidart.js 的 haSpr（自動描兩格外框）畫一次存起來；位置照原本的大小對齊（底邊不變）
const TFO = '#3f2631';
const TF_ART = {
  cup:[['FFFFF..', 'YYYYYYY', 'YLYYY.Y', 'YLYYYYY', 'YYYYY..', 'DDDDD..'], { F:'#fff6e8', Y:'#fac846', L:'#ffec96', D:'#d29628' }],
  scroll:[['rRRRRRRRr', '.PPPPPPP.', '.PlllllP.', '.PPPPPPP.', '.PllllPP.', '.PPPPPPP.', 'rRRRRRRRr'], { r:'#966036', R:'#c4b288', P:'#fff6e8', l:'#b0b8c2' }],
  sword:[['..G..', '..B..', '..B..', 'GGGGG', '.LSD.', '.LSD.', '.LSD.', '.LSD.', '.LSD.', '.LSD.', '..S..'], { G:'#f2c14e', B:'#784e2c', L:'#f5f8fc', S:'#c0cbdc', D:'#8b9bb4' }],
  board:[['BBBBBBBBBBBBBBBB', 'BWWWWWWWWWWWWWbB', 'BWPPPPPWPPPPPWbB', 'BWPlllPWPllPPWbB', 'BWPPPPPWPPPPPWbB', 'BWPllPPWPlllPWbB', 'BWPPPPPWPPPPPWbB', 'BWWWWWWWWWWWWWbB', 'BbbbbbbbbbbbbbbB'].concat(Array(19).fill('......Bb........')), { B:'#966036', b:'#6b4423', W:'#c89628', P:'#fff6e8', l:'#b0b8c2' }],
  basket:[['.h..h.', '.RGYR.', 'WwWwWw', 'wWwWwW', '.wwww.'], { h:'#966036', R:'#de4646', G:'#78be60', Y:'#fac846', W:'#c98b52', w:'#a0683a' }],
  lamp:[['.hh..', '.h.h.', 'MMMMM', 'MLYYM', 'MYYYM', 'MYYYM', 'MMMMM'], { h:'#767e8a', M:'#767e8a', Y:'#ffd860', L:'#fff6c8' }],
  camera:[['.FFF....VVV.', 'KKKKKKKKKKKK', 'KLLKKRRRRKKK', 'KLKKRBBBBRKK', 'KKKKRBWBBRKK', 'KKKKRBBBBRKK', 'KKKKKRRRRKKK', 'DDDDDDDDDDDD'], { F:'#fff6c8', V:'#b0b8c2', K:'#767e8a', L:'#b0b8c2', R:'#4a4e5c', B:'#3468c4', W:'#d8ecff', D:'#4a4e5c' }],
  ringbox:[['ddddddddd', 'dvvvvvvvd', 'dvvvWvvvd', 'dvvGHGvvd', 'dvGvvvGvd', 'kkkGkGkkk', 'RLRRRRRRR', 'RRRRRRRRD', 'DDDDDDDDD'], { d:'#a02830', v:'#6e1c22', W:'#ffffff', G:'#f2c14e', H:'#ffec96', k:'#3f2631', R:'#de4646', L:'#f49696', D:'#a02830' }],
};
TF_ART.pack = [['kk......kk', '.kkk..kkk.', '...kkkk...', '..CCkkCC..', '.CLCCCCCD.', 'CLCWCCWCDD', 'CCCCCCCCDD', 'CWCCCWCCDD', '.CCCCCCDD.', '..DDDDDD..'], { k:'#3468c4', C:'#5ca0e8', L:'#96b6d4', D:'#3468c4', W:'#ffffff' }];   // 包袱：藍底白點（開發者 12/16「甲包袱可以」）
const TF_BAG = ['..BBB..', '..tTt..', '.BBBBB.', 'BLBBBBD', 'BBBBBDD', 'BBBBBDD', '.DDDDD.'];
function tfArt(n, c){ if (n === 'bag') { c = c || '#8a5a3a'; const t = c === '#f2c14e' ? ['#de4646', '#a02830'] : ['#f2c14e', '#d29628'];
    return haSpr('tfbag' + c, TF_BAG, { B:c, L:sprMix(c, '#ffffff', .3), D:sprMix(c, '#000000', .3), t:t[0], T:t[1] }); }
  const A = TF_ART[n]; return A ? haSpr('tf_' + n, A[0], A[1]) : null; }
// 畫在 (cx, yb)：cx＝水平中心、yb＝圖的底邊（含外框）
function tfPut(c, cx, yb){ if (c) ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(yb - c.height)); }
function tfBag(x, y, c){ tfPut(tfArt('bag', c), x, y + 5); }
const TF_UI = {};   // 遊戲裡現成的圖示（ART.ui）：錢幣用「金幣」、藥瓶用「魔力藥水」（開發者 12/16「錢幣已有現成的圖示」「藥瓶已有現成的圖」）
function tfUi(n){ let im = TF_UI[n]; if (!im && ART.ui && ART.ui[n]) { im = TF_UI[n] = new Image(); im.src = ART.ui[n][2]; } return im && im.complete && im.naturalWidth ? im : null; }
tfUi('金幣'); tfUi('魔力藥水');   // 先載好，第一次用到時不會少畫一格
function tfBottle(x, y, now){ tfPut(tfUi('魔力藥水'), x, y + 3); if (Math.floor(now / 300) % 2) pR2(x - 4, y - 10, 1, 1, '#fff6c8'); }
function tfCup(x, y){ tfPut(tfArt('cup'), x + 1, y + 4); }
function tfScroll(x, y){ tfPut(tfArt('scroll'), x, y + 3); }
function tfCoin(x, y){ const im = tfUi('金幣'); if (im) ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2)); }
function tfSword(x, y){ tfPut(tfArt('sword'), x, y + 2); }
function tfBoard(x, y){ tfPut(tfArt('board'), x + 8, y + 2); }   // 公告板（插在地上）
// 從畫面外走過來、停在 near、E 毫秒時再走回畫面外（side：1＝從右邊來、-1＝從左邊來）
function tfWalk(p, W, E, near, side){ const far = TS.far; if (p < W) return { x:TS.x + side * tfLerp(far, near, p / W), mv:true, left:side > 0 };
  if (p < E) return { x:TS.x + side * near, mv:false, left:side > 0 }; return { x:TS.x + side * tfLerp(near, far, (p - E) / W), mv:true, left:side < 0 }; }
// 村子裡挑一個可以出場的村民：活著、在村子、沒生病、不是對手、不是正在約會或顧小孩那家；交情好的優先
function tfVil(h){ const ok = (S.npcs || []).filter(n => n.alive && !n.dark && !n.gone && !n.far && !n.ill && !(n.sick > dk()) && !['rival', 'rival2', 'elder'].includes(n.role)
    && !(h.date && h.date.day === dk() && h.date.id === n.id) && !(h.sitKids && h.sitKids.id === n.id) && !(typeof EPC !== 'undefined' && EPC && EPC.npc === n.id) && !(MEET.q && MEET.w === n.id));
  const off = ok.filter(n => !tfOnScr(n)); off.sort((a, b) => (b.aff || 0) - (a.aff || 0)); return off.length ? pick(off.slice(0, 3)) : null; }   // 只挑不在畫面上的（在畫面上的走過來會先從原地消失）
const tfOnScr = n => { const q = typeof vilPos !== 'undefined' && vilPos.get(n.id); return !!q && !q.in && tfSeen(q.x, V_WALK + VOFF[q.t || 0]); };

// 村民照身分說話（voice_npc.js 的口氣：村長慢、記者急、祭司溫和、鐵匠粗聲、酒館爽朗、小皮崇拜、公會厭世、傭兵冷、商人「喔～」）
const TF_HI = { mayor:'{h}啊……最近還順利嗎？', reporter:'{h}！最近有沒有大新聞——快說快說！', priest:'{h}，願女神保佑你，最近還好嗎？', smith:'喂，{h}！傢伙還順手吧！', tavern:'{h}～改天來店裡喝一杯哈！',
  fan:'{h}！！今天也好帥喔！！', guild:'……{h}，你今天不用排隊交委託啊。真好。', merc:'……{h}。最近手感如何。', merchant:'{h}～最近有沒有缺什麼喔？', '':'{h}，最近好嗎？' };
const TF_RE = { mayor:'還不錯！謝謝村長關心', reporter:'沒有啦，最近都在打怪', priest:'謝謝，最近都很好', smith:'很順手！多虧你', tavern:'好啊，一定去', fan:'有嗎？哈哈',
  guild:'……辛苦你了', merc:'還不錯，越打越順', merchant:'目前還好，需要再找你', '':'還不錯喔！' };
const TF_THX = { mayor:'啊……我的錢包……謝謝你啊。', reporter:'我的錢包！謝啦——這可以寫進週報！', priest:'感謝你，願女神保佑你。', smith:'我的錢包！謝啦！', tavern:'哇～找到了！謝謝你哈！',
  fan:'是{h}撿到的！！謝謝！！', guild:'……我的錢包。……謝謝，你救了我的午餐。', merc:'……謝了。', merchant:'我的錢包～謝謝你喔！', '':'太好了！謝謝你！' };
const tfRole = (T, n, h) => (T[n && n.role] || T['']).replace('{h}', h.name);
// ---------------- 演出的骨架 ----------------
// def：{ k, dur, ids（演出時村子裡不另外畫的村民）, draw(p, now), pose(p, now)（他本人的動作）, cues:[[毫秒, 做什麼]] }
function tfScene(def){ const h = H(), [x, y] = tfHeroXY(h); TS = Object.assign({ x, y, vil:heroMap(h) === 'vil', ids:[], cues:[], ci:0, far:tfFar(x) }, def, { p:0 }); TS.W = Math.round((TS.far - 18) / TF_V); if (typeof def.mk === 'function') def.mk(TS); TS.cues.sort((a, b) => a[0] - b[0]); TF_T = performance.now(); }
function tfSceneEnd(all){ const S0 = TS; if (!S0) return; TS = null; if (all) for (let i = S0.ci; i < S0.cues.length; i++) { try { S0.cues[i][1](); } catch (e) { console.error(e); } } }
const tfRunEv = e => { const h0 = H(); if (h0 && h0.tfD) delete h0.tfD[e]; TF_RUN = 1; try { randomEvent(e); } finally { TF_RUN = 0; TF_NPC = null; } if (!offline) renderAll(); };
const tfBusy = () => !!(S.q || (MEET.q && !MEET.done) || (typeof DR !== 'undefined' && DR) || S.paused || uiHold() || document.hidden || (typeof sheetT !== 'undefined' && sheetT) || (typeof bqHide === 'function' && bqHide(1) && !(TS && TS.free) /* 小偷（free）本來就在他睡著時演 */));   // 這時候演出不往前走（問題框、大事、暫停、選單、大選單、小卡、任務卡蓋住時）
const tfOther = me => gmStay() /* §F3-發-長 公會長正在跟他說話 */ || !!((!me && typeof llOn === 'function' && llOn()) /* §I2-3f 晚上休閒的聊天、小事正在演 */ || (typeof EPC !== 'undefined' && EPC) || (typeof TF_CAMP !== 'undefined' && TF_CAMP) || (typeof TF_CART !== 'undefined' && TF_CART) || (typeof TF_CAP !== 'undefined' && TF_CAP)
  || (typeof TF_SIT !== 'undefined' && TF_SIT) || (typeof TRIP !== 'undefined' && TRIP) || (typeof VRAID !== 'undefined' && VRAID) || (typeof LFE !== 'undefined' && LFE) || MEET.q);   // v22.06：闖村在演也不演   // 別的演出正在演
const tfCanShow = (h, loose) => !offline && !!h && !(typeof twLock === 'function' && twLock()) /* §K4-1a 特訓、進修班那天：路上不被攔下來聊天，改天再演 */ && (loose /* 你剛回答錢包那題：照演 */ || !arTwo(h, 1)) /* §A3-10-約 正在跟人對打：打完再來 */ && !TS && !heroHidden(h) && !h.fighting && !h.leg && !h.dlv && !(typeof sleeping === 'function' && sleeping()) && !tfBusy() && !(typeof ydUp === 'function' && ydUp()) /* §錢-5 在觀星塔上、泡溫泉時不演，下來再說 */ && (loose || !tfOther())
  && (heroMap(h) !== 'vil' ? tfRoad(h) : (V.x != null && !V.inside && !V.st && !V.pk)) && tfSeen(...tfHeroXY(h)) && !(typeof sitOn === 'function' && sitOn(h)) && !(typeof guardOn === 'function' && guardOn(h));
function tfRoad(h){ try { const L = layY(h.y), y0 = WY0 + L * DH, y1 = WY1 + L * DH, r = routeOf(h.x); if (r < 0 || h.y > y1 + 1.5 || h.y < y0 - 1.5) return false;
    const f = tfFar(h.x); return [h.x + f, h.x - f].every(x => { const q = routeOf(x); return L ? q === r : q >= 0; }); } catch (e) { return false; } }
const tfLater = (h, e) => { const D = h.tfD || (h.tfD = {}); if (D[e] == null) D[e] = S.day; if (S.day - D[e] > 1) { delete D[e]; if (h.evLater && h.evLater.e === e) h.evLater = null; return true; }   // 等太久（過了一個月）就算了
 if (h.evLater && h.evLater.e !== e) { h.tfQ = (h.tfQ || []).filter(x => S.day - x.d <= 1); if (!h.tfQ.some(x => x.e === e) && h.tfQ.length < 4) h.tfQ.push({ e, d:S.day }); return true; }
  h.evLater = { e, d:D[e] }; return true; };   // 現在演不了：等他看得到的時候；已經排著別件就排在後面（h.tfQ），不丟掉
function tfQTick(){ const h = H(); if (!h || offline) return;
  if (h.tfD) for (const e of Object.keys(h.tfD)) if (!(h.evLater && h.evLater.e === e) && !(h.tfQ || []).some(x => x.e === e)) delete h.tfD[e];   // 已經不排著的（演了、過期、被 sim.js 收掉）不再記第一次排的日子
  if (!h.tfQ || !h.tfQ.length) return; h.tfQ = h.tfQ.filter(x => S.day - x.d <= 1); if (!h.tfQ.length) return;
  const L = h.evLater; if (!L) { h.evLater = h.tfQ.shift(); return; }
  const vil = heroMap(h) === 'vil', here = e => !(e === 'merchant' && vil) && !(['friend', 'fame'].includes(e) && !vil);
  if (!here(L.e)) { const i = h.tfQ.findIndex(x => here(x.e)); if (i >= 0) { const nx = h.tfQ.splice(i, 1)[0]; h.tfQ.push(L); h.evLater = nx; } } }   // 這件在這裡演不了（救旅人只在野外、聊天和小孩只在村子）：讓下一件先
{ const d0 = evDefer; evDefer = function(h, e){ const old = h && h.evLater, r = d0(h, e); if (r && old && old.e !== e) { h.tfQ = h.tfQ || []; if (!h.tfQ.some(x => x.e === old.e) && h.tfQ.length < 4) h.tfQ.push(old); } return r; }; }   // sim.js 記下新的一件時，原本排著的不丟
function tf2Frame(){ const h = H(), now = performance.now(), dt = Math.min(100, now - TF_T); TF_T = now; if (!TS) return;
  if (offline || !h || (!TS.free && (heroHidden(h) || (heroMap(h) === 'vil') !== TS.vil))) { tfSceneEnd(true); return; }   // 演到一半他不見了：剩下的結果照算，不留尾巴
  if (!TS.free && bqSleep(h)) { tfSceneEnd(true); return; }   // v23.09（雷陣雨滑倒後整個停住）：演到一半他躺床或睡著，tfBusy 會一直等，時鐘也跟著停 → 直接收掉，剩下的結果照算
  if (!tfBusy() && !(TS.hold && TS.hold(TS.p))) TS.p += dt; const p = TS.p;   // §I7-15 v23.07：TS.hold＝等他頭上那句講完（跟村民聊天）
  while (TS && TS.ci < TS.cues.length && TS.cues[TS.ci][0] <= p) { const c = TS.cues[TS.ci++]; try { c[1](); } catch (e) { console.error(e); } }
  if (TS && p > TS.dur) tfSceneEnd(true); }   // 自然結束：沒跑到的結果也補跑（演出長度會跟著鏡頭放大倍數變）
const tfSceneHold = () => !!TS && (!!TS.stop /* 隱藏事件的開場：鏡頭移開也停著等你 */ || tfSeen(TS.x, TS.y));
function tfSceneDraw(now, vil){ if (!TS || TS.vil !== vil || !TS.draw) return; try { TS.draw(TS.p, now); } catch (e) { if (!scnErr++) console.error(e); } }
// 演出裡他本人現在往旁邊移了多少（map.js 畫腳下光圈、血條、名字時用）
const tfDx = now => { try { if (!TS || TS.free) return 0; const E = typeof F8 !== 'undefined' && !F7 && F8[TS.k];
  return (TS.pose && (TS.pose(TS.p, now) || {}).dx || 0) + (E && E.hero && (f8Try(E.hero, TS.p, TS, now) || {}).dx || 0); /* feel8.js 另外加的那一段也算 */ } catch (e) { return 0; } };
// 他本人的動作（蹲下、揮劍、拿東西、抖一下）：包在 drawSprite 上，只改畫面上的他
{ const d0 = drawSprite; drawSprite = function(c, p, x, y, lying, now, opt){
    if (c !== ctx || !S || p !== H()) return d0(c, p, x, y, lying, now, opt);
    let P = TS && TS.pose && !TS.free ? TS.pose(TS.p, now) : null; if (!P && !lying) P = tfHeld(p); if (!P) return d0(c, p, x, y, lying, now, opt);
    const o = P.opt ? Object.assign({ moving:false, noEmo:false }, opt || { left:false }, P.opt) : opt, X = x + (P.dx || 0), Y = y + (P.dy || 0), r = d0(c, p, X, Y, P.lie != null ? P.lie : lying, now, o);
    if (P.prop) try { P.prop(X, Y, !!(o && o.left), now); } catch (e) {} return r; }; }
// 撿到的錢包，泡泡還沒回答前拿在手上（打怪、趕路、躺著、看不到時不畫）
function tfHeld(h){ const b = S.bq; if (!b || b.q.key !== 'purse' || offline || h.fighting || h.leg || heroHidden(h)) return null; return { prop:(x, y) => { const d = !!FL.hlf !== !!FL.ha ? -1 : 1; /* 拿武器時用另一隻手 */ tfBag(x + d * 8, y - 9); flHold(h, x, y, d); } }; }
// 演出裡跑的結果：訊息裡寫到村民名字時，不要再叫那個村民另外走過來（他已經在演出裡了）
{ const e0 = epFromEv; epFromEv = function(tag, text){ if (TF_RUN || TF_MSGBUF) return; return e0(tag, text); }; }

// ---------------- 開著遊戲時先演：sim.js randomEvent 叫這個 ----------------
function tfShow(e){ if (TF_RUN) return false; const h = H(); if (!h) return false; const F = TF_SHOW[e]; if (!F) return false;
  return F(h, heroMap(h) === 'vil', tfCanShow(h)); }
const TF_SHOW = {
  // 撿到錢包：一個路人從右邊走過他身邊、掉了錢包沒發現、走出畫面 → 他看到（驚訝）、蹲下撿起來 → 拿在手上冒泡泡問你
  purse(h, vil, can){ if (!can || S.agOut /* 撿到要問你怎麼辦：等你回來再演 */) return tfLater(h, 'purse'); const n = vil ? tfVil(h) : null, P = n || TFP.owner;
    tfScene({ k:'purse', ids:n ? [n.id] : [], mk:T => { const A = T.far / .07; T.A = A; T.drop = (T.far - 10) / .07; T.dur = A * 2 + 2600; T.cues = [[A * 2 + 2300, () => { h.purseWho = n ? n.id : null; tfRunEv('purse'); }]]; },
      draw:(p, now) => { const x = TS.x + TS.far - p * .07; if (p < TS.A * 2) tfDraw(P, x, TS.y, now, { moving:true, left:true });
        if (p >= TS.drop && p < TS.A * 2 + 1300) { const k = tfK(p, TS.drop, TS.drop + 250); tfBag(TS.x + 10, TS.y - 1 - (1 - k) * 8, '#a0683a'); if (k >= 1 && Math.floor(p / 250) % 2) pR2(TS.x + 13, TS.y - 6, 1, 1, '#fff6c8'); } },
      pose:(p, now) => { const t = TS.A * 2; return p < t - 600 ? null : p < t ? { opt:{ left:false }, prop:(x, y) => emoAt('驚訝', x, y - 24, now) } : p < t + 1300 ? { opt:{ left:false, crouch:true } } : { opt:{ left:false }, prop:(x, y) => { tfBag(x + 8, y - 9); flHold(h, x, y, 1); } }; } });
    return true; },
  // 跟村民聊天：村民從畫面外走過來，兩人面對面說幾句（他頭上開心），再各走各的
  friend(h, vil, can){ if (!vil || !can) return tfLater(h, 'friend'); const n = tfVil(h); if (!n) return tfLater(h, 'friend');   // 村民都在畫面上：等一下再演
    const L1 = tfRole(TF_HI, n, h), L2 = n.role === 'tavern' && youth(h) ? '好啊，我去喝果汁' : (TF_RE[n.role] || TF_RE['']);   // 少年不喝酒
    // §I7-15 v23.07（方絢 12/21 草圖第 2 版「可以」）：聊完先道別再走——他說「那我先走囉」、對方回一句，兩人冒開心，他開心時跳兩下（wrap.js hopGo）
    //   順序：村民打招呼 → 他回一句（講完才往下）→ 兩人開心、他跳兩下 → 他說要走（講完才往下）→ 村民回一句 → 各走各的（TS.hold：等他頭上那句講完）
    const L3 = typeof wpLine === 'function' ? wpLine('bye', h) : '那我先走囉！', L4 = typeof wpRe === 'function' ? wpRe(n, 'chat', h) : '好，改天見。';
    tfScene({ k:'friend', ids:[n.id], mk:T => { const W = T.W; T.E = W + 6300; T.dur = T.E + W; T.cues = [[W + 2200, () => say(L2)], [W + 2600, () => { TF_NPC = n; tfRunEv('friend'); }], [W + 2800, () => { if (typeof hopGo === 'function') hopGo(); }], [W + 4500, () => say(L3)]];
        T.hold = p => { if (!(typeof heroTalking === 'function' && heroTalking() && ((p >= W + 2700 && p < W + 2800) || (p >= W + 4600 && p < W + 4700)))) return false; const t = performance.now(); if (!T.h0 || t - T.hl > 300) T.h0 = t; T.hl = t; return t - T.h0 < 10000; }; },   // 每個等待點最多等 10 秒
      draw:(p, now) => { const w = tfWalk(p, TS.W, TS.E, 18, 1); tfDraw(n, w.x, TS.y, now, { moving:w.mv, left:w.left });
        if (p > TS.W && p < TS.W + 2100) tfSay(w.x, TS.y - 34, L1); if (p > TS.W + 2800 && p < TS.W + 4400) emoAt('開心', w.x, TS.y - 24, now); if (p > TS.W + 4700 && p < TS.E) tfSay(w.x, TS.y - 34, L4); },
      pose:(p, now) => ({ opt:{ left:false }, prop:p > TS.W + 2800 && p < TS.W + 4400 ? (x, y) => emoAt('開心', x, y - 24 + (typeof hopNow === 'function' ? hopNow() : 0), now) : null }) }); return true; },
  // 前代（或路過的老勇者）來指點：拿木劍從畫面外走過來，對練四回合（輪流揮），最後說一句，他頭上「想到了」
  master(h, vil, can){ if (!can) return tfLater(h, 'master'); const el = vil ? (S.npcs || []).find(n => n.role === 'elder' && n.alive && !n.ill && !n.far && !(n.sick > dk())) : null, P = el || TFP.oldh; if (el && tfOnScr(el)) return tfLater(h, 'master');
    tfScene({ k:'master', ids:el ? [el.id] : [], mk:T => { const W = T.W; T.sw = [W + 400, W + 1400, W + 2400, W + 3400]; T.E = W + 6400; T.dur = T.E + W; T.cues = [[W + 4600, () => { TF_NPC = el; tfRunEv('master'); }]]; },
      draw:(p, now) => { const w = tfWalk(p, TS.W, TS.E, 20, 1), i = TS.sw.findIndex(t => p >= t && p < t + 1000);
        tfDraw(P, w.x, TS.y, now, { moving:w.mv, left:w.left, atkT:i % 2 === 1 ? now - (p - TS.sw[i]) : undefined }); if (!w.mv && i % 2 !== 1 /* 揮劍那一下手上已經有劍 */) { const [a, b] = flAt(P, w.x, TS.y); tfSword(a - 8, b); flHold(P, a, b, -1, 'up'); }
        if (p > TS.W + 4400 && p < TS.E) tfSay(w.x, TS.y - 34, el ? '腳步再穩一點！' : '年輕人，重心要放低一點'); },
      pose:(p, now) => { const i = TS.sw.findIndex(t => p >= t && p < t + 1000); return { opt:{ left:false, atkT:i % 2 === 0 ? now - (p - TS.sw[i]) : undefined }, prop:p > TS.W + 4800 && p < TS.E ? (x, y) => emoAt('想到了', x, y - 24, now) : null }; } });
    return true; },
  // 救被怪圍住的旅人（野外）：旅人從畫面外逃過來、蹲在他前面喊救命，三隻這區的怪追過來圍住 → 怪一隻一隻衝向他、被他打倒 → 旅人站起來道謝、給謝禮、走掉
  merchant(h, vil, can){ if (vil || !can) return tfLater(h, 'merchant');
    const z = evZone(h), seed = Math.random();
    tfScene({ k:'merchant', mk:T => { const Wt = (T.far - 44) / .09; T.Wt = Wt; T.mon = [[30, Wt + 300], [58, Wt + 500], [70, Wt + 700]].map(([s, a]) => ({ s, a }));
        const F0 = Wt + 2600; T.F = [F0, F0 + 1000, F0 + 2000]; T.up = F0 + 2800; T.E = T.up + 4200; T.dur = T.E + T.W; T.cues = [[T.up + 2200, () => tfRunEv('merchant')]]; },
      draw:(p, now) => { const y = TS.y, x0 = TS.x, far = TS.far;
        TS.mon.forEach((m, i) => { const t = TS.F[i]; let mx = tfLerp(far + 30, m.s, p / m.a), kind = 'idle', a = 1;
          if (p >= t - 300) mx = tfLerp(m.s, 14, (p - t + 300) / 300); if (p >= t) { mx = 14 + (p - t < 400 ? 2 : 3); kind = p - t < 400 ? 'hurt' : 'down'; a = 1 - tfK(p, t + 400, t + 900); }
          if (a > 0) tfFade(a, () => { try { drawMonster(ctx, zoneMon(z), x0 + mx, y, kind, Math.floor(now / 200) % 4, false, true, seed + i); } catch (e) {} }); });
        const tx = p < TS.Wt ? x0 + tfLerp(far, 44, p / TS.Wt) : p < TS.up ? x0 + 44 : p < TS.E ? x0 + tfLerp(44, 22, (p - TS.up) / 450) : x0 + tfLerp(22, far, (p - TS.E) / TS.W);
        tfDraw(TFP.trav, tx, y, now, { crouch:p >= TS.Wt && p < TS.up, moving:p < TS.Wt || (p > TS.up && p < TS.up + 450) || p > TS.E, left:p < TS.E });
        if (p > TS.Wt && p < TS.F[0]) tfSay(x0 + 44, y - 26, '救命！'); else if (p > TS.up + 500 && p < TS.up + 2600) tfSay(tx, y - 34, '謝謝你！這是一點謝禮');
        if (p > TS.up + 1600 && p < TS.up + 2200) tfBag(tfLerp(tx - 6, x0 + 6, tfK(p, TS.up + 1600, TS.up + 2200)), y - 10, '#f2c14e'); },
      pose:(p, now) => { const i = TS.F.findIndex(t => p >= t - 250 && p < t + 350); return { opt:{ left:false, atkT:i >= 0 ? now - (p - TS.F[i] + 250) : undefined }, prop:p > TS.up + 2200 && p < TS.E ? (x, y) => emoAt('開心', x, y - 24, now) : null }; } });
    return true; },
  // 小孩說長大要像他：三個小孩從畫面外（左邊）跑過來跟著他、學他揮手，他頭上「害羞」，再跑回去
  fame(h, vil, can){ if (h.lv < 10) return false; if (!vil || !can) return tfLater(h, 'fame');
    tfScene({ k:'fame', mk:T => { T.Wk = (T.far - 14) / .07; T.E = T.Wk + 4600; T.dur = T.E + T.Wk; T.cues = [[T.Wk + 1400, () => tfRunEv('fame')]]; },
      draw:(p, now) => { TF_KIDS.forEach((k, i) => { const near = 14 + i * 11, x = TS.x - (p < TS.Wk ? tfLerp(TS.far, near, p / TS.Wk) : p < TS.E ? near : tfLerp(near, TS.far, (p - TS.E) / TS.Wk)), j = Math.floor(now / 220 + i) % 2, st = p >= TS.Wk && p < TS.E;
          sprSmall(k, Math.round(x), TS.y - (st ? j * 2 : 0), now, { moving:!st, left:p >= TS.E, noEmo:true }, .58); });
        if (p > TS.Wk && p < TS.Wk + 3000) tfSay(TS.x - 30, TS.y - 22, '我長大也要當勇者！'); },
      pose:(p, now) => ({ opt:{ left:p > TS.Wk - 600 && p < TS.E }, prop:p > TS.Wk + 600 && p < TS.E ? (x, y) => emoAt('害羞', x, y - 24, now) : null }) });
    return true; },
  // 被旅行商人騙：阿可拎著發光的瓶子從畫面外走過來推銷 → 他掏錢（金幣飛過去）→ 阿可開心走掉；過幾天他喝了沒效
  scam(h, vil, can){ if (!(h.wallet > 30)) return false; if (!can) return tfLater(h, 'scam'); const mk = npc('marco'), P = mk && mk.alive ? mk : TFP.mer; if (mk && vil && tfOnScr(mk)) return tfLater(h, 'scam');
    tfScene({ k:'scam', ids:mk ? [mk.id] : [], mk:T => { const W = T.W; T.E = W + 4200; T.dur = T.E + W; T.cues = [[W + 2100, () => { tfRunEv('scam'); h.scamDrink = { wk:dk() + ri(1, 3) }; }]]; },
      draw:(p, now) => { const W = TS.W, w = tfWalk(p, W, TS.E, 18, 1); tfDraw(P, w.x, TS.y, now, { moving:w.mv, left:w.left }); if (p < W + 2300) { tfBottle(w.x - 8, TS.y - 9, now); flHold(P, w.x, TS.y, -1); }
        if (p > W && p < W + 1500) tfSay(w.x, TS.y - 34, '傳說中的勇者祕藥，只賣你！'); if (p > W + 2400 && p < TS.E) emoAt('開心', w.x, TS.y - 24, now);
        for (let i = 0; i < 3; i++) { const q = tfK(p, W + 1500 + i * 180, W + 2100 + i * 180); if (q > 0 && q < 1) tfCoin(tfLerp(TS.x + 6, w.x - 6, q), TS.y - 10 - Math.sin(q * Math.PI) * 8); } },
      pose:(p, now) => { const W = TS.W; return { opt:{ left:false }, prop:p > W + 300 && p < W + 1500 ? (x, y) => emoAt('疑惑', x, y - 24, now) : p >= W + 2300 && p < TS.E ? (x, y) => { tfBottle(x + 8, y - 9, now); flHold(h, x, y, 1); } : null }; } });
    return true; },
  // 淋雨著涼：打一個大噴嚏（身體抖一下、噴出水花），頭上冒「生病」，接著自己回家躺著
  sick(h, vil, can){ if (!can) return tfLater(h, 'sick');
    tfScene({ k:'sick', dur:3200, cues:[[0, () => say('哈……哈啾！')], [3300, () => tfRunEv('sick')] /* v23.09：演完才算生病（比 3200 晚）；原本 2400 就躺床，演出停住、時鐘也停 */],
      pose:(p, now) => ({ dx:p > 500 && p < 900 ? (Math.floor(p / 60) % 2 ? 1 : -1) : 0, dy:p > 500 && p < 700 ? 1 : 0, prop:p > 900 ? (x, y) => emoAt('生病', x, y - 24, now) : null }),
      draw:(p) => { if (p > 520 && p < 1000) { const k = tfK(p, 520, 1000); for (let i = 0; i < 4; i++) pR2(Math.round(TS.x + 8 + k * 10 + i * 2), Math.round(TS.y - 14 + (i - 1.5) * 3 * k), 1, 1, '#d8ecff'); } } });
    return true; },
  // 金獅的勁敵嗆他：勁敵從畫面外走過來嗆一句 → 他頭上「生氣」、回一句 → 勁敵笑著走掉
  rival(h, vil, can){ const rv = npc('rival'); if (!rv || !rv.alive || rv.gone) return false; if (!can || (vil && tfOnScr(rv))) return tfLater(h, 'rival'); const mn = ZONES[evZone(h)].mon;
    tfScene({ k:'rival', ids:[rv.id], mk:T => { const W = T.W; T.E = W + 4400; T.dur = T.E + W; T.cues = [[W + 2400, () => tfRunEv('rival')]]; },
      draw:(p, now) => { const W = TS.W, w = tfWalk(p, W, TS.E, 18, 1); tfDraw(rv, w.x, TS.y, now, { moving:w.mv, left:w.left });
        if (p > W && p < W + 2300) tfSay(w.x, TS.y - 34, `還在打${mn}啊？`); if (p > W + 3400 && p < TS.E + 800) tfSay(w.x, TS.y - 34, '哈哈，走著瞧'); },
      pose:(p, now) => ({ opt:{ left:false }, prop:p > TS.W + 400 && p < TS.E + 600 ? (x, y) => emoAt('生氣', x, y - 24, now) : null }) });
    return true; },
  // 路痴走錯層：真的往上一層走，走到才發現（「疑惑」），過一陣子再走回來；在第一層就是在岔路左右張望
  lost(h, vil, can){ if (!(hasP(h, 'lost') && h.act === 'hunt' && h.zone >= 0 && ZONES[h.zone])) return false; if (!can) return tfLater(h, 'lost'); const c = h.cell || 0;
    if (c > 0 && h.gateGo !== h.zone) { h.lostGo = { wk:dk(), z:h.zone, c, at:hourOf() }; h.cell = c - 1; h.target = null; h.fighting = false; return true; }   // 走到才寫（tf2Tick）
    tfScene({ k:'lost', dur:3600, cues:[[2600, () => tfRunEv('lost')]], pose:(p, now) => ({ opt:{ left:Math.floor(p / 700) % 2 === 1 }, prop:(x, y) => emoAt('疑惑', x, y - 24, now) }) }); return true; },
  // 家裡遭小偷：記下來，當天半夜（1 點半起）演小偷從他家窗戶爬出來逃走（tf2Tick）
  stolen(h){ if (!['pots', 'potM', 'potL'].some(f => Math.floor((h[f] || 0) / 2) > 0)) return false; h.thief = { wk:dk() }; return true; },
};

// ---------------- 錢包回答之後：還人家（掉錢包的人從他走掉的那邊走回來道謝）、自己留（想要錢）、分一半（開心） ----------------
{ const a0 = addMsg; addMsg = function(kind, text, tag){ if (TF_MSGBUF && String(kind).startsWith('ev')) { TF_MSGBUF.push([kind, text, tag]); return; } return a0(kind, text, tag); }; }   // 演出中先收著，演到那一刻才寫進訊息列
{ const p0 = QH.purse; QH.purse = function(i, d){ const h = H(), w0 = h.wallet, g0 = S.gold, vil = heroMap(h) === 'vil';
    const who = h.purseWho != null ? npc(h.purseWho) : null; h.purseWho = null; const ow = who && who.alive && !who.far && !who.gone && vil ? who : null;
    const show = tfCanShow(h, true); if (show) TF_MSGBUF = []; TF_NPC = ow;
    try { p0(i, d); } finally { TF_NPC = null; const B = TF_MSGBUF; TF_MSGBUF = null; if (show) tfPurseAfter(h, w0, g0, ow, B || []); } }; }
function tfPurseAfter(h, w0, g0, n, B){ const thx = tfRole(TF_THX, n, h); const flush = () => { const q = B.splice(0); TF_RUN = 1; try { q.forEach(a => addMsg(...a)); } finally { TF_RUN = 0; } if (!offline) renderAll(); }, keep = h.wallet > w0, split = S.gold > g0;
  if (keep) { tfScene({ k:'purse2', dur:2200, cues:[[1200, flush]], pose:(p, now) => ({ prop:(x, y) => { if (p < 1200) { tfBag(x + 8, y - 9); flHold(h, x, y, 1); } emoAt(split ? '開心' : '想要錢', x, y - 24, now); } }) }); return; }
  const P = n || TFP.owner;   // 失主：村子裡是掉錢包的那位村民，野外是旅人；從他剛剛走掉的那邊（左邊）走回來
  tfScene({ k:'purse3', ids:n ? [n.id] : [], mk:T => { const W = T.W; T.E = W + 4600; T.dur = T.E + W; T.cues = [[W + 1900, flush]]; },
    draw:(p, now) => { const W = TS.W, w = tfWalk(p, W, TS.E, 18, -1); tfDraw(P, w.x, TS.y, now, { moving:w.mv, left:w.left }); if (p > W + 1100) { const [a, b] = flAt(P, w.x, TS.y); tfBag(a + 8, b - 9); flHold(P, a, b, 1); }
      if (p > W + 1100 && p < W + 3400) tfSay(w.x, TS.y - 34, thx); if (p > W + 200 && p < W + 1100) tfBag(tfLerp(TS.x - 8, w.x + 8, tfK(p, W + 300, W + 1000)), TS.y - 9); },
    pose:(p, now) => { const W = TS.W; return { opt:{ left:true }, prop:(x, y) => { if (p < W + 300) { tfBag(x - 8, y - 9); flHold(h, x, y, -1); } if (p > W + 1900 && p < TS.E) emoAt('開心', x, y - 24, now); } }; } }); }

// ---------------- 每一格：路痴走錯層、半夜小偷、過幾天喝假祕藥、稅務、據點喝一杯收尾 ----------------
function tf2Tick(){ const h = H(); if (!h || offline) return; const hr = hourOf();
  // 路痴：走到上一層（那層的高度）才發現走錯；過三小時再回原本那層
  const L = h.lostGo; if (L) { if (L.wk !== dk() || h.act !== 'hunt' || h.zone !== L.z || h.gateGo === L.z) { h.lostGo = null; if (!L.said) tfRunEvLost(L); }
    else if (!L.said) { const yy = campXY(L.z, L.c - 1)[1] + 3; if ((Math.abs(h.y - yy) < 10 && !h.fighting) || hr > L.at + 1.5) { L.said = 1; tfRunEvLost(L); if (tfCanShow(h, true)) tfScene({ k:'lost2', dur:2600, pose:(p, now) => ({ opt:{ left:Math.floor(p / 650) % 2 === 1 }, prop:(x, y) => emoAt('疑惑', x, y - 24, now) }) }); } }
    else if (hr > L.at + 3 && !(h.target && h.target.roam) /* 正在打菁英怪、寶箱怪：打完再走 */) { h.cell = L.c; h.target = null; h.lostGo = null; } }
  // 半夜小偷（那一週 1:30 起）：看得到他家就演，看不到 3:00 照算
  const T = h.thief; if (T) { if (T.wk !== dk()) { h.thief = null; tfRunEv('stolen'); h.thiefMad = dk(); }
    else if (hr >= 25.5 && !TS && !T.go) { const y = V_WALK + VOFF[VT.home || 0]; if (!['pots', 'potM', 'potL'].some(f => Math.floor((h[f] || 0) / 2) > 0)) { h.thief = null; } else if (tfSeen(VD.home, y) || hr >= 27) { T.go = 1;   /* 半夜開演前再看一次：白天喝光了就沒東西可偷，整件取消 */ if (tfSeen(VD.home, y)) tfThief(); else { h.thief = null; tfRunEv('stolen'); h.thiefMad = dk() + 1; } } } }
  // 隔天早上發現藥水少了：在村子裡頭上冒「生氣」、說一句
  if (h.thiefMad != null && dk() >= h.thiefMad) { if (dk() > h.thiefMad + 1) h.thiefMad = null; else if (hr >= 6.5 && hr < 12 && heroMap(h) === 'vil' && !heroHidden(h) && !h.thiefSaid) { h.thiefSaid = 1; say(pickS(['家裡的藥水少了一半……可惡的小偷！', '窗戶被撬開了……我的藥水！'])); } }
  if (h.thiefMad == null) h.thiefSaid = 0;
  // 過幾天：他拿出那瓶「祕藥」喝下去 → 什麼事都沒發生（「無言」）
  const D = h.scamDrink; if (D && dk() >= D.wk && hr >= 9 && hr < 18 && tfCanShow(h)) { h.scamDrink = null;
    tfScene({ k:'drink', dur:4200, cues:[[2600, () => say(pickS(['……什麼都沒發生', '這個……是不是被騙了', '……好像只是糖水']))]], pose:(p, now) => ({ prop:(x, y) => { if (p < 2200) tfBottle(x + (p > 900 ? 6 : 9), y - (p > 900 ? 10 : 11), now); if (p > 2200) emoAt('無言', x, y - 24, now); } }) }); }
  if (D && dk() > D.wk + 4) h.scamDrink = null;
  // 稅務公告：傳令兵 8:50 把公告板插好才寫訊息；加稅：收稅官 9:48 拿到錢才收
  const Hr = S.taxHer; if (Hr && !Hr.said && (dk() > Hr.wk || (dk() === Hr.wk && hr >= 8.85))) { Hr.said = 1; ev('warn', '稅務公告', '王國的傳令兵在廣場插了公告板：下個月要向事務所多收一次稅，收錢的一成（最多 1,000 金）'); }
  if (Hr && dk() > Hr.wk) S.taxHer = null;
  const C = S.taxCol; if (C && (dk() > C.wk || (dk() === C.wk && hr >= 9.8))) { if (dk() === C.wk && hr < 10.2) TF_TAXW = { wk:C.wk }; taxPay(); }
  // 據點喝一杯：坐完、進屋那一刻才寫（tufa.js 原本的 tfMoon）
  const M = h.moonSit; if (M && M.pend && (M.wk !== dk() || hr >= (M.b || 21) || !postIn(h) || postZ(h) !== M.z)) { M.pend = 0; MOON0(h, M.z); }
}
const tfRunEvLost = L => { const h = H(), c0 = h.cell; h.cell = L.c; try { tfRunEv('lost'); } finally { h.cell = c0; } };   // 訊息要寫「想去原本那層，結果繞到上一層」
// 小偷：從他家窗戶爬出來、跳下來、背著一包東西往左跑出畫面
function tfThief(){ const x0 = VD.home, y = V_WALK + VOFF[VT.home || 0], far = tfFar(x0 + 12);
  TS = { k:'thief', vil:true, free:1, x:x0, y, ids:[], ci:0, p:0, far, dur:1400 + (far + 20) / .09, cues:[[2400, () => { H().thief = null; tfRunEv('stolen'); H().thiefMad = dk() + 1; }]],
    draw:(p, now) => { const wx = x0 + 12, wy = y - 26, x = p < 1400 ? wx : wx - (p - 1400) * .09, yy = p < 800 ? wy : p < 1400 ? tfLerp(wy, y, tfK(p, 800, 1400)) : y;
      if (p < 1400) pR2(wx - 7, wy - 18, 14, 4, TFO);   // 撬開的窗框
      tfFade(tfK(p, 0, 500) + .01, () => { tfDraw(TFP.thief, x, yy, now, { moving:p > 1400, left:true, crouch:p < 800 }); tfBag(x + 5, yy - 12, '#8a7a5a'); }); } }; TF_T = performance.now(); }
let TF_TAXW = null;   // 錢收了，收稅官還要鞠躬、走出畫面（只在這個頁面）
const tfMeIn = () => !S.agOut && !(typeof meWith === 'function' && meWith()) && !(typeof meAway === 'function' && meAway()) && !(typeof cbMe === 'function' && cbMe());   // 你在事務所
function taxPay(){ S.taxCol = null; const t = Math.min(1000, Math.round(Math.max(0, S.gold) * .1)); if (!t) return; S.gold -= t; finEv(-t, '王國加稅'); ev('bad', '加稅', `王國的收稅官來事務所收了加稅，事務所被收走 ${fmt(t)} 金`); renderAll(); }
function tfFlushOff(){ const h = H(); if (!S || !h) return; if (typeof gwFlush === 'function') gwFlush(); if (TS) tfSceneEnd(true);
  const Hr = S.taxHer; if (Hr && !Hr.said) { Hr.said = 1; ev('warn', '稅務公告', '王國的傳令兵在廣場插了公告板：下個月要向事務所多收一次稅，收錢的一成（最多 1,000 金）'); } S.taxHer = null;
  if (S.taxCol) taxPay(); if (h.thief) { h.thief = null; if (['pots', 'potM', 'potL'].some(f => Math.floor((h[f] || 0) / 2) > 0)) tfRunEv('stolen'); }
  const M = h.moonSit; if (M && M.pend) { M.pend = 0; MOON0(h, M.z); } if (h.lostGo) { const L = h.lostGo; h.lostGo = null; if (!L.said) tfRunEvLost(L); h.cell = L.c; } }
const tfWillCatch = base => { try { if (offNewbie()) return false;   /* §A1-4 離線-1：新手期不補算，也不收 */ const now = tNow(), ok = SRV_OFF != null; let from = base ?? S.lastSave ?? now; if (!ok) from = Math.max(from, S.maxSeen || 0);   // 跟 main.js catchUp 一樣算：不到一輪就不補算，也不收
    return Math.floor((now - from) / 60000 / (OFF_MIN_PER_DAY / WK)) >= 1; } catch (e) { return false; } };
let TF_CU = false; const tfCuHook = () => { if (TF_CU || typeof catchUp !== 'function') return; const c0 = catchUp, tr = c0.trip; catchUp = function(base){ try { if (tfWillCatch(base)) tfFlushOff(); } catch (e) { console.error(e); } return c0.apply(this, arguments); }; if (tr) catchUp.trip = tr; TF_CU = true; };
const tfTaxHer = 1, tfTaxCol = 1;   // sim.js 看到有這兩個，就改成演出來再寫

// 稅務：傳令兵扛著公告板從畫面外走到廣場插好、站著（頭上「！」），傍晚拔起來扛走；收稅官從畫面外走到事務所門口，你出來交錢（照遊戲裡的鐘點畫，不停時鐘）
function tfTaxDraw(now){ const hr = hourOf(), Hr = S.taxHer;
  if (Hr && Hr.wk === dk() && hr >= 8 && hr < 17) { const y = V_WALK + VOFF[VT.stage || 0], bx = VD.stage + 34, far = tfFar(bx), x = hr < 8.6 ? bx + tfLerp(far, 0, (hr - 8) / .6) : hr < 16.4 ? bx : bx + tfLerp(0, far, (hr - 16.4) / .6);
    const up = hr >= 8.85 && hr < 16.2; if (up || (hr >= 8.6 && hr < 8.85)) tfBoard(bx + 2, y - (hr < 8.85 ? (8.85 - hr) / .25 * 10 : 0));
    tfDraw(TFP.her, x - 8, y, now, { moving:hr < 8.6 || hr >= 16.4, left:hr < 8.6, crouch:(hr >= 8.6 && hr < 8.85) || (hr >= 16.2 && hr < 16.4) });
    if (hr < 8.6 || hr >= 16.4) { pR2(x - 15, y - 25, 14, 10, TFO); pR2(x - 13, y - 23, 10, 6, '#c8a070'); flArm(TFP.her, 1, 'up'); flArm(TFP.her, -1, 'up'); }   // 扛著的公告板
    if (up && Math.floor(now / 1500) % 2) tfSay(x - 8, y - 34, '！'); }
  if (S.taxCol && S.taxCol.wk === dk() && hr >= 8 && hr < 10.05) bsBack();   // §D4-2d：你在床邊陪他，提早走回來交錢（走最慢也要快 1 小時）
  const C = S.taxCol || TF_TAXW; if (C && C.wk === dk() && hr >= 9 && hr < 10.8) { const y = V_WALK + VOFF[VT.office || 0], dx = VD.office, far = tfFar(dx + 14), x = hr < 9.5 ? dx + tfLerp(far, 14, (hr - 9) / .5) : hr < 10.2 ? dx + 14 : dx + tfLerp(14, far, (hr - 10.2) / .6);
    tfDraw(TFP.tax, x, y, now, { moving:hr < 9.5 || hr >= 10.2, left:hr < 10.2 });
    const meIn = tfMeIn();
    if (meIn && hr >= 9.45 && hr < 10.05) tfFade(Math.min(tfK(hr, 9.45, 9.55), 1 - tfK(hr, 9.95, 10.05)), () => tfDraw(bossP(), dx - 2, y, now, { left:false }));   // 你從門口出來交錢
    if (hr >= 9.6 && hr < 9.8 && meIn) tfBag(tfLerp(dx + 4, x - 6, (hr - 9.6) / .2), y - 10, '#f2c14e'); else if (hr >= 9.8 && meIn) { tfBag(x - 8, y - 9, '#f2c14e'); flHold(TFP.tax, x, y, -1); } if (hr >= 9.5 && hr < 9.8) tfSay(x, y - 34, '王國收稅'); } }

// ---------------- 你跑業務：驛馬車壞在半路（路上停著馬車、車夫修輪子、你在旁邊等）、商會的人請喝茶（門口露天茶桌） ----------------
const tfCoachX = o => { const L = agRoute(o.ck || o.k, o.m, null), s = L.find(x => x.w === 'coach'); if (!s) return null; let m = Math.round(s.x0 + (s.x1 - s.x0) * .5); const lo = Math.min(s.x0, s.x1), hi = Math.max(s.x0, s.x1), a = CAP.x0 - 100, b = CAP.x1 + 110; if (m > a && m < b) m = lo <= a && (hi < b || m - a < b - m) ? a : hi >= b ? b : m;   /* 不壞在王都裡面，改到旁邊的路上 */ const Z = sceneOf(m, false); return Math.round(clamp(m, Z[0] + 90, Z[1] - 90)); };   // 離這一區的邊邊遠一點，馬車、輪子、車夫才不會在畫面外（v23.15）
function tfAgentDraw(now){ const o = S.agOut, y = 141; if (!o || offline) { TF_STK = false; TF_COACH = null; return; }
  const stk = o.tf === 'coach' && tfStuck(o) != null, cx = stk ? tfCoachX(o) : null;
  if (stk && cx != null) { TF_STK = cx; if (V.look && V.look.me) V.look.b.x = cx - 1;   // 鏡頭跟著你：停在壞掉的馬車那裡
    drawRideSpr(ctx, 'coach_0', cx, y + 1, true); const wx = cx + 20, wy = y - 3; ctx.fillStyle = TFO; ctx.beginPath(); ctx.arc(wx + 10, wy, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#a07040'; ctx.beginPath(); ctx.arc(wx + 10, wy, 4, 0, 7); ctx.fill(); pR2(wx + 9, wy - 1, 2, 2, TFO);   // 掉下來的輪子
    tfDraw(TFP.drv, wx, y, now, { crouch:true, left:false, atkT:Math.floor(now / 1400) % 2 ? now - (now % 1400) : undefined }); tfDraw(bossP(), cx - 24, y, now, { left:false }); emoAt('無言', cx - 24, y - 24, now); return; }
  if (TF_STK !== false && TF_STK != null && !stk && o.tf === 'coach') TF_COACH = { t:now, x:TF_STK }; TF_STK = false;
  if (TF_COACH) { const p = now - TF_COACH.t, X = TF_COACH.x; if (p > 4000) TF_COACH = null;
    else { const run = tfK(p, 1100, 4000), cxx = Math.round(X - run * run * 160); if (V.look && V.look.me) V.look.b.x = cxx - 1;   // 修好了：你和車夫走回車上（上車淡出），馬車開走（你在車上）
      tfFade(1 - tfK(p, 3200, 4000), () => drawRideSpr(ctx, 'coach_' + (p > 1100 ? Math.floor(now / 170) % 4 : 0), cxx, y + 1, true));
      if (p < 1000) tfFade(1 - tfK(p, 700, 1000), () => { tfDraw(bossP(), tfLerp(X - 24, X - 8, p / 700), y, now, { moving:p < 700, left:false }); tfDraw(TFP.drv, tfLerp(X + 20, X + 8, p / 700), y, now, { moving:p < 700, left:true }); }); } }
  if (o.tf === 'tea') { const P = agPos(o), dx = agDestX(o.ck || o.k) + 22, y = capY(1); if (!P) return;
    pR2(dx - 9, y - 11, 20, 6, TFO); pR2(dx - 7, y - 9, 16, 2, '#8a5a3a'); pR2(dx - 1, y - 6, 3, 7, TFO);   // 商會門口的露天茶桌（這一趟都擺著）
    if (P.w === 'in' && P.q > .45 && P.q < .97) { const q = P.q, door = dx - 22, out = tfK(q, .45, .5), back = tfK(q, .92, .97), sit = out >= 1 && back <= 0;
      const a = Math.min(tfK(q, .45, .46), 1 - tfK(q, .96, .97)), bx = sit ? dx - 16 : back > 0 ? tfLerp(dx - 16, door, back) : tfLerp(door, dx - 16, out), mx = sit ? dx + 18 : back > 0 ? tfLerp(dx + 18, door + 4, back) : tfLerp(door + 4, dx + 18, out);
      tfFade(a, () => { tfDraw(bossP(), bx, y + (sit ? 2 : 0), now, { crouch:sit, moving:!sit, left:back > 0 }); tfDraw(TFP.mer, mx, y + (sit ? 2 : 0), now, { crouch:sit, moving:!sit, left:true }); });
      if (sit) { tfCup(dx - 4, y - 11); tfCup(dx + 6, y - 11); if (q < .7) tfSay(dx + 18, y - 28, '有件小案子想拜託你'); else { tfScroll(dx - 8, y - 7); flHold(bossP(), bx, y + 2, 1); emoAt('開心', dx + 18, y - 22, now); } }
      if (back > 0) { tfScroll(bx - 8, y - 9); flHold(bossP(), bx, y, -1); } } } }
{ const t0 = agPhaseTxt; agPhaseTxt = function(o){ if (o && o.tf === 'coach' && tfStuck(o) != null) return '馬車壞了，在路邊等修'; if (o && o.tf === 'tea') { const P = agPos(o); if (P && P.w === 'in' && P.q > .45 && P.q < .97) return '跟商會的人喝茶'; } return t0(o); }; }

// ---------------- 據點：跟銀月的勇者坐在門口長椅喝一杯（少年是一碗宵夜），聊到 21:00 才進屋，進屋那一刻才寫訊息 ----------------
const MOON0 = tfMoon;
tfMoon = function(h, z){ if (offline) return MOON0(h, z); const rv = npc('rival2'); if (!rv || !rv.alive || rv.gone) return; const a = Math.max(19.5, hourOf()); h.moonSit = { wk:dk(), z, y:youth(h) ? 1 : 0, a, b:Math.max(21, Math.min(a + 1.5, 23)), pend:1 }; };
const moonOut = h => { const m = h && h.moonSit; if (!m || m.wk !== dk() || offline) return false; const hr = hourOf(); return hr >= (m.a || 19.5) && hr < (m.b || 21) + .3 && postZ(h) === m.z && postIn(h); };
const tfOutside = h => guardOn(h) || moonOut(h);   // map.js：這時候不開據點屋內小窗
function tfMoonDraw(now){ const h = H(); if (!moonOut(h)) return; const m = h.moonSit, rv = npc('rival2'), d = postDoor(m.z); if (!d || !rv) return; const hr = hourOf(), y = d[1];
  const A = m.a || 19.5, B = m.b || 21, out = tfK(hr, A, A + .12), back = tfK(hr, B, B + .3), a = Math.min(out, 1 - back), s1 = d[0] + 14, s2 = d[0] + 40, sit = out >= 1 && back <= 0;
  pR2(d[0] + 10, y - 10, 34, 5, TFO); pR2(d[0] + 12, y - 8, 30, 1, '#8a5a3a'); pR2(d[0] + 12, y - 5, 2, 5, TFO); pR2(d[0] + 40, y - 5, 2, 5, TFO);   // 長椅
  tfFade(a, () => { const x1 = sit ? s1 : back > 0 ? tfLerp(s1, d[0], back) : tfLerp(d[0], s1, out), x2 = sit ? s2 : back > 0 ? tfLerp(s2, d[0], back) : tfLerp(d[0], s2, out);
    tfDraw(h, x1, y, now, { crouch:sit, moving:!sit, left:back > 0 }); tfDraw(rv, x2, y, now, { crouch:sit, moving:!sit, left:true });
    if (sit) { tfCup(x1 + 8, y - 8); flHold(h, x1, y, 1, 'out'); tfCup(x2 - 8, y - 8); flHold(rv, x2, y, -1, 'out'); } });
  if (!sit) return; const u = (hr - A - .12) / .22, c = Math.floor(u); if (u % 1 > .8) return;   // 照遊戲鐘點換句（長椅那段時間放慢，看得到兩人輪流說）
  const RV = [m.y ? '這碗麵好好吃！' : '原來你也覺得這裡的怪很難打！', '下次換我請客！……才不是想跟你比', '你們事務所的老闆人怎麼樣？'], ME = (m.me || (m.me = [m.y ? '對呀，再來一碗！' : '真的超難打的', '好啊，說好了', '人很好喔'].map(t => heroSay(t, h))));   // 銀月的勇者：好勝（！、……才不是）
  const i = Math.floor(c / 2) % 3; if (c % 2 === 0) tfSay(s2, y - 30, RV[i]); else tfSay(s1, y - 30, ME[i]); }
{ const l0 = legTxt; legTxt = function(h){ if (h === H() && moonOut(h)) return '在據點門口跟銀月的勇者聊天'; return l0(h); }; }
{ const e0 = emoKey; emoKey = function(h, expr, lying, now){ if (!lying && S && h === H() && h.thiefMad != null && dk() === h.thiefMad && hourOf() < 12) return 'angry'; return e0(h, expr, lying, now); }; }   // 隔天早上發現藥水被偷

// 他新說的話：四種口氣（照 voice_hero2.js 的格式：正經、傲嬌、豪爽、懶散）
hsV({
  '哈……哈啾！':['哈……哈啾。失禮了。第二個快來了，請稍等。', '哈……哈啾！才、才沒有感冒！', '哈……哈啾！！！好大一聲！！', '哈……哈啾……好想躺著。', '哈……哈啾！嚇、嚇我一跳，被自己嚇到了。', '哈……哈啾！剛才那聲把屋頂的灰都震下來了。'],
  '家裡的藥水少了一半……可惡的小偷！':['家裡的藥水少了一半。我數了左邊，又數右邊。是小偷。', '藥水少了一半……可惡的小偷！那是要留著一起用的耶！', '藥水少了一半！！哪個小偷！！給我出來！！', '……藥水少了一半。……算了，又要去買了。', '藥水少了一半……可惡的小偷，今晚我不關燈睡了。', '藥水少了一半。小偷還幫我挑了一半，真體貼……可惡。'],
  '窗戶被撬開了……我的藥水！':['窗戶被撬開了……藥水不見了。我現在先把窗戶關好。', '窗戶被撬開了！我的藥水……幸好只少了藥水啦。', '窗戶被撬開了！！我的藥水啊！！', '窗戶被撬開了……藥水呢。腳印我先描下來了。', '窗戶被撬開了……我的藥水！小偷該不會還在床底下吧。', '窗戶被撬開了……我的藥水！……窗戶，你也辛苦了。'],
  '……什麼都沒發生':['……什麼都沒發生。我再等一下，數到二十。', '……什麼都沒發生啊。害、害我還閉眼睛。', '……咦？什麼都沒發生！？我的錢啊！！', '……什麼都沒發生。……果然。', '……什麼都沒發生。太安靜了，這樣反而更不敢動。', '……什麼都沒發生。我剛剛眨眼，可能錯過了。'],
  '這個……是不是被騙了':['這個……是不是被騙了。我把他說的話，從頭想一遍。', '這個……是不是被騙了啊？……不准告訴老闆。', '這個……是不是被騙了啊！！可惡！！', '……是被騙了吧。……懶得追究了。', '這個……是不是被騙了？現在回去問，會不會很失禮……', '這個……是不是被騙了？算了，至少換到一個好故事。'],
  '……好像只是糖水':['……好像只是糖水。我又喝一口確認，是甜的。', '……這只是糖水吧？……算了，至少很甜。', '……只是糖水！！不過還滿好喝的！！', '……只是糖水。……至少是甜的。', '……好像只是糖水。還好不是毒，我剛剛還寫好遺言了。', '……好像只是糖水。嗯，那我是被甜甜地騙了。'],
  '還不錯喔！':['還不錯。我試了三次，三次都沒問題。', '普通啦，普通。……你覺得呢？', '還不錯喔！！昨天打了一大堆！！', '……還不錯吧。沒受傷就好。', '還不錯喔……我先講好，等一下變差不能怪我。', '還不錯喔！差一點點就是很好，那一點點我先留著。'],
  '對呀，適合出門！':['是的，適合出門。我剛數過，天上只有兩朵雲。', '是、是適合啦。……你要去哪？我順路。', '對呀！！適合出門！！也適合吃東西！！', '……對呀。適合睡午覺。', '對呀，適合出門！……先說好，天黑前要回來喔。', '對呀，適合出門！雲都排好隊了，等著被看。'],
  '好啊，一定去':['好的，一定去。我現在就寫下來，免得忘記。', '去就去，又不是多想去。……幾點？我早點到。', '好啊！！一定去！！要多準備點吃的喔！！', '……好啊。……記得提醒我。', '好啊，一定去……那個，我可以坐靠門的位子嗎？', '好啊，一定去。我先跟我的腳說一聲，它們最愛出門。'],
  '還不錯！謝謝村長關心':['還不錯，謝謝村長。您問身體還是工作？兩邊都好。', '還、還好啦，用不著問。……村長自己也要多穿點。', '還不錯！！村長也要多吃一點喔！！', '……還不錯啦。村長也慢慢來。', '還、還不錯！謝謝村長關心……您是特地來問我的嗎？', '還不錯！謝謝村長關心，您的帽子今天也很有精神。'],
  '沒有啦，最近都在打怪':['沒有。最近都在打怪，上週數到第十一隻。', '哪有空，一直在打怪。……你那邊有沒有怪跑去？', '沒有啦！！最近都在打怪！！超多的！！', '……沒有啦。打怪而已，沒什麼好寫的。', '沒、沒有啦……最近都在打怪，打完就躲回房間。', '沒有啦，最近都在打怪，怪物都快認得我的臉了。'],
  '謝謝，最近都很好':['謝謝您。最近都很好，我每天睡前會確認一次。', '好得很，用不著你操心。……你呢？', '謝謝！！最近超好的！！', '……謝謝。睡得很飽，很好。', '謝謝……最近都很好，好到我有點怕，是不是快出事了。', '謝謝！最近都很好，好到我想給今天定個紀念日。'],
  '很順手！多虧你':['很順手，多虧您。是哪裡調過？我想記下來。', '還、還算順手啦。……你挑的，當然順。', '超順手！！一下一隻！！', '……很順手。不用常常保養真好。', '很順手……多虧你。現在終於不會拿反了。', '很順手！多虧你。我跟它握手，它沒有拒絕。'],
  '好啊，我去喝果汁':['好的，我去喝果汁。一杯就好，還是可以兩杯？', '喝就喝嘛。……幫你也點一杯，反正會剩。', '好啊！！我要喝三杯果汁！！', '……好啊。有果汁的話。', '好、好啊，我去喝果汁……我會坐門邊的位子。', '好啊，我去喝果汁！我要點一杯跟夕陽同色的。'],
  '……辛苦你了':['辛苦您了。您還沒坐下過，請先坐，剩下的我來。', '少、少逞強了。……椅子給你，坐好。', '辛苦你了！！下次帶點心給你！！', '……辛苦了。我懂，我也想休息。', '……辛苦你了。我小聲一點，你先歇一下。', '……辛苦你了。我把笑話先收起來，等你有力氣再聽。'],
  '還不錯，越打越順':['還不錯，越打越順。出手前多數一拍，就不會打空。', '順是順啦，又不是為了誰練的。……下次你來看。', '還不錯！！越打越順！！', '……還行吧。沒受傷就好。', '還不錯……越打越順，現在怪物叫一聲，我只跳一下。', '還不錯，越打越順！怪物看到我，好像都開始先嘆氣。'],
  '目前還好，需要再找你':['目前還好。如果需要，我會先寫清楚哪裡不好，再找您。', '現在用不著你。……要用的時候，第一個找你啦。', '目前還好！！有好吃的再叫我！！', '……還好。需要再說吧。', '目前還好……需要的話，我、我可以去找你嗎？', '目前還好！需要的話，我會敲你的窗三下當暗號。'],
  '對呀，再來一碗！':['對，再來一碗。這是第三碗，我有在數。', '不、不是因為好吃喔！……再來一碗。', '對呀！！再來三碗！！', '……嗯，好吃。再一碗。', '對呀……可以再來一碗嗎？我吃慢一點，怕燙。', '對呀，再來一碗！這碗是給剛剛那碗的朋友。'],
  '真的超難打的':['真的很難打。我試了四種打法，第五種才有用。', '難打又怎樣，又沒輸。……不過你別一個人去。', '真的超難打的！！但我會贏！！', '……超難打。好想偷懶。', '真的超難打……我躲在石頭後面，石頭也在抖。', '真的超難打的。不過被打飛那下，算免費看風景。'],
  '好啊，說好了':['好的，說好了。我把日子刻在床頭，這樣不會忘。', '誰、誰跟你說好了！……說好了啦，不准反悔。', '好啊！！說好了喔！！我會吃很多！！', '……好啊。記得提醒我。', '好、好啊，說好了……你不會忘記吧？我會記兩遍。', '好啊，說好了！來，勾小指，我的小指很守信用。'],
  '人很好喔':['人很好。我觀察了三次，三次都很好。', '是不壞啦。……不過比你差一點。', '人超好的！！常常請我吃東西！！', '……人很好。不太會逼我。', '人很好喔……跟他講話，我不用先想好退路。', '人很好喔！笑起來的聲音，跟水車轉起來一樣。'],
  '有嗎？哈哈':['有嗎？……哈。我剛才想了一下，好像真的有。', '有、有嗎？哪有！……你看得真仔細。', '有嗎！？哈哈哈！！吃多了吧！！', '……有嗎？哈哈。沒感覺。', '有嗎？哈哈……你這樣盯著看，我會不知道手放哪。', '有嗎？哈哈。……那我轉一圈，你再看一次。'],
});

// ---------------- 掛上畫面、時鐘 ----------------
let tfGuest = () => { const a = TS && TS.ids ? TS.ids.slice() : [], h = S && H(); if (h && h.purseWho != null && S.bq && S.bq.q.key === 'purse') a.push(h.purseWho); return a; };   // map.js guestIds：演出中的村民不在村民那一圈另外畫
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { tfTaxDraw(now); tfSceneDraw(now, true); } catch (e) { if (!scnErr++) console.error(e); } }; }
{ const t0 = drawThings; drawThings = function(now, view){ t0(now, view); if (view !== 'wild') return; try { tfSceneDraw(now, false); tfAgentDraw(now); tfMoonDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
function tf2SlowHook(){ if (typeof slowMul !== 'function' || !slowMul.tf || slowMul.tf2) return; const s1 = slowMul;
  slowMul = function(){ try { tf2Frame(); tf2Tick(); } catch (e) { console.error(e); } const r = s1(); if (r === 0) return 0; if (tfSceneHold()) return 0;
    const h = H(); if (h && moonOut(h)) { const d = postDoor(h.moonSit.z); if (d && tfSeen(d[0], d[1])) return Math.min(r, 1 / 3); } return r; };   // 長椅那段慢一點，看得到兩人聊天
  slowMul.tf = 1; slowMul.tf2 = 1; }
{ const iv = setInterval(() => { try { tfCuHook(); } catch (e) {} if (TF_CU) clearInterval(iv); }, 100); }   // 一開頁就補算的那次也要先收掉
setInterval(() => { try { tf2SlowHook(); tfCuHook(); if (!S || !H()) return; tfQTick(); tf2Frame(); tf2Tick(); } catch (e) { console.error(e); } }, 1000);
