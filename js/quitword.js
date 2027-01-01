// §I2-3l　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · quitword.js：他問「我是不是不適合當勇者」，你回第三個（那就別做了啊／不想做就別做／……那你想做什麼？），15% 他當真、開始想退休（方絢 1/1「選完才讓你看懂」「提早 12 個月」「可以,開始改遊戲」）
//   當真：他停下來低頭說一句，動態等他開口時才出現，年表寫清楚是因為你這樣回；預計做幾年往前提早 12 個月，扣完至少還剩 12 個月。之後提退休時第一個原因就是這件事（sim.js retireWhy）
//   沒當真：回一句自己的，不用共用的「請求被拒絕」。順序表：專案資料夾 改動日誌/事件順序表_那就別做了他當真_0101.md
//   存檔 h.quitW = { wk, mo 哪一週哪個月, g 0 你說別做了／1 你問他想做什麼, t 你說出口的那句, cut 提早幾個月, said 0 還沒說 1 開口了 2 說完了 }。舊存檔的 h.wantRetire 從來沒有作用，不認
'use strict';
const QTW = { p:.15, cut:12, keep:12, t0:1000, sp:700, max:20000 };   // p 當真的機率、cut 提早幾個月、keep 扣完至少還剩幾個月、t0 你說完隔多久才演、sp 低頭多久才開口、max 最多停多久（毫秒）
let QWP = null, QW_FREE = 0;   // QWP 這次演到哪（不存檔）；QW_FREE 從什麼時候起沒有東西擋著
const qwOld = h => !!(h.quitW || h.retHint || h.retAsked || h.retStay || h.retireAsk || (typeof retWait === 'function' && retWait()));   // 當真過、已經提過退休、被你留下來的：不再擲
const qwLast = () => { const L = S.msgs || []; for (let i = L.length - 1; i >= 0 && i > L.length - 6; i--) if (L[i].k === 'me') return L[i]; return null; };
// 你按了第三個（life.js DQ doubt）：信任、心情已經扣完才叫
function qwRoll(h){ if (offline || qwOld(h) || youth(h) || !chance(QTW.p)) return;
  const m = qwLast() || {}, left = tenureMo(h) - (servedMo(h) + 1), g = /想做什麼/.test(m.o || m.t || '') ? 1 : 0;
  h.quitW = { wk:dk(), mo:S.day, g, t:m.t || m.o || '那就別做了啊', cut:Math.round(clamp(left - QTW.keep, 0, QTW.cut)), said:0 }; QWP = null; QW_FREE = 0; }
// 動態和年表等他真的開口才寫（先寫等於劇透）
function qwWrite(h, W){ W.said = 1; W.mo = S.day; logLife(W.g ? '被經紀人問到想做什麼，開始想退休' : '聽到經紀人說「別做了」，開始想退休');
  ev('warn', '退休', `${h.name}問你，他是不是不適合當勇者。` + (W.g ? '你問他想做什麼，他想了想，開始想退休' : `你說「${W.t.replace(/。$/, '')}」，他當真了，開始想退休`)); try { save(); renderAll(); } catch (e) {} }
// 先別再提退休：當場那句還沒說、或才說過一個月內（sim.js retireHint、monthcard.js yearEnd）。一直沒機會說（回老家、坐牢……）滿 4 個月就不等了，只寫紀錄
function qwSoon(h){ const W = h.quitW; if (!W) return false; if (!W.said && S.day - W.mo >= 4) { qwWrite(h, W); W.said = 2; return false; } return S.day - W.mo < (W.said ? 2 : 4); }
// 你按完他回的那句（life.js QH.daily）。這次當真的由 qwTick 演；以前就想退休的不說「我還沒打夠」
function qwReact(h, was){ if (offline || (h.quitW && h.quitW.said !== 2)) return;
  setTimeout(() => { try { if (H() !== h || S.q) return; TALKN++; try { say(was ? '……' : SIX('……我還是想繼續做。我只是想找人說一說。', '才不要！我又沒有說要放棄。', '不行！！我還沒打夠！！', '……算了，換工作更麻煩。我繼續做。', '不、不要……我還想再試試看。', '不行不行，我還想做！剛剛當我沒問！')); } finally { TALKN--; } } catch (e) {} }, 900); }
const qwLine = g => g ? SIX('我想做什麼……我第一個想到的，是退休。', '想做什麼？……退休啦。……你不要那樣看我，我是說真的。', '我想……咦，我想到的居然是退休。', '退休。……啊，我回答得太快了。', '我、我不知道……可是剛剛第一個想到的，是退休。', '想做什麼啊……退休以後去看海！……咦，我剛剛說了退休？')
  : SIX('「別做了」……這三個字，我想記下來。也許我該早一點退休。', '……哼。你講得那麼輕鬆，那我早點退休好了。……我是說真的。', '哈哈……奇怪，笑不出來。說不定我真的該退休了。', '……那我開始想退休的事了。這次不是偷懶。', '就、就算你是開玩笑的……我還是想了一下退休的事。', '哈哈，這樣啊。……那我也來想想，退休以後要做什麼好了。');
const qwPose = () => { const t = QWP ? performance.now() - QWP.t : 0; return { moving:false, expr:'down', sq:t < 180 ? 1 : 2, shut:t < 1100 || Math.floor(t / 1400) % 3 === 2 }; };   // 頭往下壓兩格，先閉眼一下，之後偶爾再閉
const qwOn = () => !!QWP;   // 正停著說那句（時鐘 main.js、走路 map.js）
// 先等：你開著選單、小卡、整頁、問題框，切到別的分頁，你出門了、鏡頭在看別棟，別段演出，他不在村子、在養傷、睡著、跟朋友聊天
const qwStop = () => !!(S.paused || S.q || document.hidden || uiOpen() || popHold() || $('mission').classList.contains('on') || bqCover());
const qwHold = h => { try { return !!(qwStop() || uiHold() || S.agOut || V.look || (typeof DR !== 'undefined' && DR) || (typeof LFE !== 'undefined' && LFE) || (typeof GWIN !== 'undefined' && GWIN && !GWIN.said) || meetHold() || turnHush() || bqStayVis() || llOn() || trkOn(h) || heroMap(h) !== 'vil' || h.fighting || h.act === 'bed' || h.bedDays > 0 || h.hw || heroHidden(h) || isAsleep() || (typeof OFFP !== 'undefined' && OFFP)
  || BUB.cur || BUB.q.length || rxHold() || turnGv() || (typeof CKB !== 'undefined' && CKB.hold > performance.now()) /* 他上一句還沒講完、別人正在回他 */); } catch (e) { return true; } };
function qwTick(){ const h = S && S.hero ? H() : null, W = h && h.quitW, now = performance.now();
  if (!W || W.said === 2 || offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { QWP = null; return; }
  const P = QWP; if (P && P.h !== h) { QWP = null; return; }
  if (!P) { if (qwHold(h)) { QW_FREE = 0; return; } if (!QW_FREE) QW_FREE = now; if (now - QW_FREE >= QTW.t0) QWP = { h, t:now, L:null }; return; }
  if (!P.L) { if (qwHold(h)) { QWP = null; QW_FREE = 0; return; } if (now - P.t < QTW.sp) return;   // 低頭還沒開口你就開了選單：關掉後重來
    const re = W.said === 1;   // 上次說到一半關掉遊戲：只補說那句，紀錄寫過了不再寫
    if (!re) TALKN++; FAM_IN++; try { say(qwLine(W.g)); } finally { if (!re) TALKN--; FAM_IN--; }   // FAM_IN：這句不要被「家裡剛出事」換成「……好」
    P.L = BUB.q.slice(); P.s = now; return; }
  if (qwStop()) { P.s = now; return; }   // 說到一半跳出小卡、你開了選單：他的話收起來等，這邊也跟著等，關掉從那句重講、重新計時
  const cur = BUB.cur && P.L.includes(BUB.cur.t), on = cur || P.L.some(t => BUB.q.includes(t));
  if (!W.said && (cur || now - P.s > 3000)) { qwWrite(h, W); return; }   // 頭上真的冒出那句，動態、年表才寫
  if ((!on && now - P.s > 600) || now - P.s > QTW.max) { QWP = null; W.said = 2; try { save(); } catch (e) {} } }
setInterval(() => { try { qwTick(); } catch (e) { console.error(e); QWP = null; } }, 150);
// 村子路上、酒館、家裡、鬥技場、騎馬……他在哪裡畫都走 drawSprite：這時候一律低頭，不舉杯、不揮劍。等所有檔案都載入才包
window.addEventListener('load', () => { try { const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (QWP && h === QWP.h && c === ctx && !lying) { const o = Object.assign({}, opt); ['atkT', 'pose', 'armF', 'lean', 'armed'].forEach(k => delete o[k]); return d0.call(this, c, h, x, y, lying, now, Object.assign(o, qwPose())); } return d0.apply(this, arguments); }; } catch (e) { console.error(e); } });
