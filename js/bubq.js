// §Z5 §節-1 §I2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// =====================================================================
// v21.50（開發者 12/13 選丙「這三種改成他頭上冒泡泡，想理就點、不理就消失」，草圖 桌面 勇者經紀人_截圖/草圖_小問題改泡泡.png，開發者「可以」）
//   每週小事（早餐、剪頭髮、爸媽寄醃菜……）、要不要陪他去休閒、陪了到地方再問的那一句：不再跳框、時鐘不停，改成他頭上冒一個小泡泡
//   「？」＝有件小事想問你；「杯子」＝收工要去休閒，問你要不要一起
//   點泡泡（或點他再點「回答」）才打開問題框；框開著時間停住、不倒數；點框外面關掉＝先不回答，泡泡還在
//   沒點：照他自己的習慣選（跟以前 15 秒沒回答一樣），訊息列記一行，不罰、不扣信任
//   開發者同意的四條補充：①泡泡至少留 20 秒（現實時間，只算看得到它的時候）②他不在畫面裡時，泡泡貼在畫面邊邊、箭頭指向他
//   ③泡泡在螢幕上固定大小（地圖縮放不影響），至少一根手指寬 ④有大事、別的問題、劇場插進來時泡泡先收起來、倒數暫停
//   同時最多一個泡泡（他一個人一個）；已經有泡泡時又來一件，他自己決定、不另外冒
//   檢查員 12/13 對過一遍後補：每題有編號（重開頁面後也認得出是同一題）、換代就丟掉上一代的泡泡、跟休閒有關的泡泡綁住那一段休閒（那段結束或換掉就收）、
//   隔週才回來直接收、住院睡覺你出門時不能答、紀錄或小卡蓋住時暫停、點開只算一次「跳出選項」
// =====================================================================
const BQ_KEYS = ['daily', 'lzJoin', 'lzTalk', 'kid', 'purse', 'pguard', 'gateBub', 'tutHi', 'g5arm' /* §中-1：比腕力要你去加油（grass5.js） */, 'tavgo' /* §I2-10：酒館小遊戲（tavgame.js） */], BQ_MIN = 20000, BQ_FADE = 1600;   // v22.70（開發者 12/19）：教學裡他問「你為什麼選了我」也改冒泡泡
// v22.01 突發事件重排（開發者 12/15）：撿到錢包（purse）、據點隊長拜託守夜（pguard）也改冒泡泡；這兩件跟休閒無關，跟孩子來信一樣照時間收
const BQ_END = { carwant:21 /* §K4-店-看：他在商隊前面看上東西，晚上 9 點收（carwant.js） */, kid:21, purse:21, pguard:21, gateBub:21, tutHi:22, g5arm:21, tavgo:21, letter:21 /* v22.79：寫給家裡的信，沒點那週晚上 9 點他自己寄（js/letter_home.js） */ }, bqSolo = k => k === 'daily' || BQ_END[k] != null;
let bqLast = Date.now();
// 這個泡泡照遊戲時間該收了沒（早上的小事到中午；傍晚的小事和要不要一起到那段休閒結束；到地方問的那句到那段休閒結束）
function bqGameDone(b){
  if (dk() !== b.wk) return true;
  const z = S.lz && S.lz.day === dk() ? S.lz : null, hr = hourOf();
  if (b.q.key === 'daily' && b.slot === 'am') return hr >= 12;
  if (BQ_END[b.q.key] != null) return hr >= BQ_END[b.q.key];   // v21.57：孩子來信要你決定的，等到晚上（v22.01：撿錢包、守夜也一樣）
  if (b.q.key === 'daily') return hr >= 21 || !!(z && z.done);
  return bqLzGone(b);
}
// 要不要一起、到地方問的那句：問的那一段休閒結束了、或換成別件了（白天模式 13:00 換下午那件）
// v21.51（開發者 12/13 試玩抓到「泡泡 13 秒就不見」、說「修」）：這一段快結束時時鐘自己走慢一點（不停），剛好讓泡泡留滿 20 秒；快轉時也一樣
function bqSlow(){ const b = S && S.bq; if (!b || offline || b.open || S.q || b.seen >= BQ_MIN + BQ_FADE || dk() !== b.wk || bqHide()) return Infinity;   // 不用放慢就回無限大：main.js 取小的那個，回 1 會把住院、特訓的快轉壓掉（檢查員 12/13）
  const z = S.lz, end = b.q.key === 'daily' ? (b.slot === 'am' ? 12 : 21.9) : BQ_END[b.q.key] != null ? BQ_END[b.q.key] + .9 : bqLzGone(b) ? 0 : lzEndH(z) - .1, left = (end - hourOf()) * DAY_SEC / 24; if (left <= 0) return Infinity;
  return Math.max(.01, left / ((BQ_MIN + BQ_FADE + 500 - b.seen) / 1000 * (defLive() ? 1 : S.speed || 1) /* §D6-3：看真的跑幾倍 */)); }
// 現在才問，離該收的時候還有幾小時（太晚就不冒泡泡，他自己決定）
const bqLeft = key => { const hr = hourOf(); return key === 'daily' ? (hr < 12 ? 12 : 21.9) - hr : BQ_END[key] != null ? BQ_END[key] + .9 - hr : key === 'lzJoin' && S.lz ? lzEndH(S.lz) - hr : 9; };
const bqLzGone = b => { const z = S.lz; return !z || z.day !== dk() || z.bid !== b.q.bid || !!z.done || (typeof lzByed === 'function' && lzByed(z)); };   // §I7-15：他已經跟朋友道別走了，「陪他去」的泡泡跟著收
// 他自己決定（沒點、或已經有泡泡又來一件）
function bqAuto(q, log){
  const h = H(); if (!h) return;
  if (mealQ(q)) { if (!log) mealUnask(q); else if (!q.vis) dqUnseen(q); return; }   // §I2-3 v23.06 第二輪第 3 條（方絢選「沒回就當作沒這回事」）：早餐那題不管從哪個出口收，都不替你選、不扣錢、不寫紀錄、不講反應；沒冒出來就收的（太晚、頭上有別的泡泡）不算問過，有掛上去但你沒看到的隔 6 週
  if (!log || !q.vis) dqUnseen(q);   // q.vis：「？」真的在畫面上冒出來過
  let pk = ''; if (q.key === 'daily') try { const d = DQ.find(x => x.id === (q.data || {}).id), k0 = d && (typeof d.def === 'function' ? d.def(h) : d.def), k = d && d.id === 'rain' && !q.data.v && k0 === 2 ? 1 : k0; /* 舊存檔的下雨題：休息在第二個 */ pk = String(q.opts[k] || '').replace(/（.*?）$/, ''); } catch (e) {}   // 他自己會選的那個（先看好，選完狀態會變）
  if (log && q.key === 'daily') qLog(q);   // 問的那句也補進訊息列，才知道他決定的是哪件事
  const w0 = h.lzWant, bk = tvBook(h); TALKN++; try { (QH[q.key] || (() => {}))(-1, q.data || {}); } catch (e) { console.error(e); } finally { TALKN--; }
  if (bk) { if (h.lzWant !== w0) { h.lzWant = w0; pk = ''; } }   // §A3-10-約：你沒回的小事，不換掉約好的過招、吃飯
  else if (h.lzWant && h.lzWant !== w0) h.lzWant.own = 1;   // 你沒回、他自己決定的：算他自己挑的（map.js lzTick 家裡出事會改散步）
  if (q.key === 'daily' && !bk) bqLzSwap(q);
  if (!log || (q.data && q.data.id === 'stage')) return;   // v21.54：換階段那題沒點，他自己嘀咕一句就好，不寫「沒等到你」
  if (q.key === 'daily' && (q.data || {}).id === 'trick') sysSee(`（${h.name}沒等到你，今天先不試新招）`);   // §I2-3k：沒回答＝不試
  else if (q.key === 'daily') sysSee(pk ? `（${h.name}沒等到你，就當你說了「${pk}」）` : `（${h.name}沒等到你，自己決定了）`);   // v21.51：寫出他決定了什麼（選項是你的口氣，所以寫成「就當你說了」）
  else if (q.key === 'lzJoin') { const m = String(q.text).match(/^（.+?要(.+)）$/); const dw = typeof lzDnWait === 'function' && lzDnWait(h); sysSee(m ? `（${h.name}${dw ? '吃完晚餐會' : ''}自己${m[1].replace(/^吃完晚餐要/, '')}${dw ? '' : '了'}）` : `（${h.name}自己去了）`); }   /* v23.07：還在家吃晚餐的寫「吃完晚餐會自己去…」 */
}
// 傍晚的小事晚一點才回（或他自己決定）：休閒已經開始了，就把今晚要做的換成剛說好的那件
function bqLzSwap(q){ try { const h = H(), z = S.lz, w = h && h.lzWant;
  if (!w || w.day !== dk() || !z || z.day !== dk() || z.done || z.with || z.k === 'boss' || hourOf() < 12) return;
  const f = typeof lzForce === 'function' ? lzForce(h) : null; if (!f) return; z.own = f.own || 0; z.party = f.party || 0; z.k = f.k; z.id = f.id; z.nm = f.nm; z.bye2 = null; z.hs = f.hs; z.vs = f.vs; z.talk = 0; z.paid = f.paid || 0; z.treat = f.treat || 0; z.trAt = 0; if (f.with) { z.with = 1; z.asked = 1; }   // v21.88：你說要陪、你出了錢，也要跟著換過去
 
  if (z.dm) { if (z.k === 'sleep') z.k = 'nap'; if (z.k === 'drink') z.k = 'walk'; }   // 晚上要上工：不喝酒、累了補眠（跟 map.js lzTick 同一套）
  if (z.k === 'sleep' || z.k === 'nap') z.done = 1; } catch (e) { console.error(e); } }

// 問題進來：這三種改冒泡泡（離線補跑照舊）
{ const a0 = ask; ask = function(key, text, opts, data, days){
  if (offline || !BQ_KEYS.includes(key)) return a0(key, text, opts, data, days);
  const q = { key, text, opts, data:data || {}, bid:Date.now() + '' + Math.floor(Math.random() * 1e4) };
  if (typeof qSkip === 'function' && qSkip(q)) return;   // 一週一題的額度用完：他自己決定（v20.82、v21.49 照舊）
  if (bqLeft(key) < .8) { bqAuto(q, false); return; }   // v21.51：太晚了，泡泡剛冒出來就要收，不問
  if (typeof CKB !== 'undefined' && CKB.eve() && key !== 'tutHi') { if (/^lz/.test(key)) bqAuto(q, false); else if (key === 'purse' || key === 'pguard') bqAuto(q, true);   /* 已經演出來了：他自己決定，留一行紀錄 */ else bqKeep(q, H()); return; }   // §惡-7 今晚他有事要說：小事不問（該問的改天早上再問），不然「？」等一整晚，那段演不到
  if (cnTourDay() && !/^lz/.test(key)) { bqKeep(q, H()); return; }   // §名-2：比賽那天不冒新的，該問的改天早上再問
  if (S.bq || cnTourOn() || (typeof qAway === 'function' && qAway(q))) { bqAuto(q, false); return; }
  S.bq = { q, hn:H().name, wk:dk(), h0:hourOf(), slot:hourOf() < 12 ? 'am' : 'pm', seen:0, fade:0 };
  if ((key === 'lzJoin' || key === 'lzTalk') && S.lz) S.lz.bid = q.bid;   // 綁住這一段休閒
  if (!Q_FOLLOW.includes(key)) S.qN = { d:dk(), n:qUsed() + 1 };   // 照舊算進一週一題
  bqTipSay();   // 第一次冒泡泡：他自己說一句怎麼用（跟 v21.44 教學同一套）
  bqDraw();
}; }
// 回答完：泡泡收掉；傍晚的小事回得晚，休閒換成剛說好的那件
// §節-1-1（方絢 1/2「小蜜說想認識你」同一晚問了四次，選「只修重複」）：先在「？」記「答過了」（b.dn）再算結果；中間跳錯就記下來，「？」照樣收掉，同一題不會再問、好處不會再給
{ const a0 = answer; answer = function(i, silent){ const q = S.q, b = q && q.bub && S.bq && S.bq.q.bid === q.bid ? S.bq : null; let er = null; if (b) b.dn = 1;
  try { a0(i, silent); } catch (e) { er = e; }
  if (q && S.q === q) { if (b) delete b.dn; if (er) throw er; return; }   // 錢不夠、先看說明：還沒回答，「？」留著
  if (b && S.bq === b) S.bq = null;
  if (q && q.bub) { if (q.key === 'daily') bqLzSwap(q); bqDraw(); }
  if (er) { if (offline || !(q && q.bub)) throw er; errSee(er); qRedraw(); } }; }
// 讀檔時（main.js boot，離線補算之前）：答過的「？」收掉。更新前的存檔沒有記「答過了」，第一次讀進來看紀錄：同一週問過這句、下一行就是你的回答，就是卡住的那題
function bqOld(){ const b = S.bq, first = !S.bqf; S.bqf = 1; if (!b || !b.q) return;
  let dn = !!b.dn; if (!dn && first && b.q.key !== 'stay' && b.q.text) { const c = t => String(t).replace(/^（|）$/g, ''), t = c(byeNm(b.q.text)), M = S.msgs || [];
    dn = M.some((m, i) => i && m.k === 'me' && m.w === b.wk && /^(hero|npc|sys)$/.test(M[i - 1].k) && c(M[i - 1].t) === t); }
  if (!dn) return; if (S.q && S.q.bid === b.q.bid) S.q = null; S.bq = null; }
// 點泡泡：打開問題框（不倒數、時間停住）
function bqOpen(){ const b = S.bq; if (b && b.dn) return; if (!b || S.q) { if (b && S.q) toast('先回完這一題'); return; }
  if (b.q.key === 'letter') { if (S.agOut) { toast('你出門了，回來才能幫他寄'); return; } if (typeof ltrOpen === 'function') ltrOpen(b); return; }   // v22.79：信封泡泡＝信攤開，不是問題框
  if (S.agOut) { toast('你出門了，回來才能當面說'); return; }   // 跟點他給指示同一個擋法（life.js doCmd）
  if (bqSleep(H())) { toast(`${H().name}${H().act === 'bed' ? '躺在床上' : '睡著了'}，等一下再說`); return; }
  if ($('app').classList.contains('chatx')) $('chX').click();   // 紀錄展開時問題框會被藏起來，先收紀錄
  if (V.look) vlkBack();   // v21.60：回答他之前鏡頭先回去，才看得到他的反應
  const q = b.q; q.bub = 1; S.q = q; b.open = 1; b.fade = 0;
  if (!b.cnt && typeof statPop === 'function' && statPop('q')) { b.cnt = 1; q.stc = 1; }   // 同一個泡泡打開幾次都只算一次   // 後台數據：你點開回答的才算「跳出選項」
  if (typeof QI !== 'undefined') { QI.q = q; QI.t = -1e9; }   // 是你自己點開的，不用再演「老闆，問你一下——」
  if (typeof closeHMenu === 'function') closeHMenu();
  renderReplies(); bqDraw(); }
// 點框外面：先不回答，泡泡還在
function bqShut(){ const q = S.q; if (!q || !q.bub) return; S.q = null; if (S.bq && S.bq.q.bid === q.bid) { S.bq.open = 0; S.bq.q = q; } renderReplies(); bqDraw(); }
document.addEventListener('pointerdown', e => { try { if (!S || !S.q || !S.q.bub) return; const t = e.target; if (t.closest && (t.closest('#qbox') || t.closest('#bqb') || t.closest('#lswBox') /* 卡頓測試的小牌子 */ || t.closest('#meTg') /* 左上小窗那一行：點了只是打開 */ || t.closest('.tutx, .tutc, [data-tut-x], [data-tut-k]'))) return; /* 教學框的 ✕ 不算框外面 */ bqShut(); } catch (err) {} }, true);
// 點他：選單最前面多一顆「回答」
{ const c0 = cmdOptions; cmdOptions = function(h){ const o = c0(h); return S && S.bq && !S.bq.open && !S.q ? [['bubAns', '回答', '說話'], ...o] : o; }; }
{ const d0 = doCmd; doCmd = function(k){ if (k === 'bubAns') { bqOpen(); return; } return d0(k); }; }

// 現在要不要畫泡泡、倒數要不要走（大事、別的問題、劇場、記者來找他、他人不在、面板蓋住地圖時都收起來）
const bqSleep = h => !!h && (h.act === 'bed' || (typeof isAsleep === 'function' && isAsleep()));
const bqCover = () => $('app').classList.contains('chatx') || $('alerts').classList.contains('open')   /* v21.60（開發者 12/13 手機截圖）：待辦打開時泡泡蓋在上面 */ || !!document.getElementById('thea') || ['evp', 'mission', 'end', 'dying'].some(id => { const e = $(id); return e && e.classList.contains('on'); })
  || ['pop', 'mBox'].some(id => { const e = document.getElementById(id); return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; });
// §I2-7 v23.14（細跑第 28 條，方絢 12/23）：早上要出門時有事想問你：先說完話 →「？」才冒 → 他站在原地等你約 8 秒（只算看得到「？」的時候）→ 你點了，答完才走；沒點他先出門，「？」照舊跟著他到中午
const BQ_ST = { bid:null, t:0, all:0, at:-1e9, sh:0 };
const bqAm = b => !!b && b.slot === 'am' && b.wk === dk() && !b.open && !offline;
const bqStOf = b => { if (BQ_ST.bid !== b.q.bid) Object.assign(BQ_ST, { bid:b.q.bid, t:0, all:0, at:-1e9, sh:0 }); return BQ_ST; };
const bqStayOn = () => performance.now() - BQ_ST.at < 250;
const bqStayVis = () => bqStayOn() && !!BQ_ST.sh;
function bqStay(dt){ const b = S.bq, h = H(); if (S.q && S.q.bub) { BQ_ST.at = performance.now(); return true; } if (!bqAm(b) || S.agOut || hourOf() >= 12 || h.hw || tripBack()) return false; const T = bqStOf(b); if (T.t >= 8 || T.all >= 30) return false;
  T.at = performance.now(); if (S.paused || document.hidden || uiOpen()) return true; T.all += dt; const el = $('bqb'); if (el && !el.hidden) T.t += dt; return true; }
function bqHide(sc){ const h = H(); if (S.agOut && !sc /* 演出照演（tufa2.js tfBusy）：不然道別停住時間等你、你又等時間走才回得來，整個卡死（第 4、5 階段礦坑重跑抓到） */) return true;   // §H9-1a v23.14（細跑第 15 條，方絢 12/23 選「不冒，等老闆回來才冒」）：你不在村子
  { const b = S.bq; if (bqAm(b)) { const T = bqStOf(b); if (!T.sh && T.all < 15 && heroMap(h) === 'vil' && (BUB.cur || BUB.q.length)) return true; } }   // 早上：他說完話，「？」才冒
  if (!sc && typeof apHold === 'function' && apHold()) return true;   // §K3-1-4：他頭上正冒「！」，「？」先收起來
  if (tripBack()) return true;   // §I2-5c：從老家走回來、話還沒說完，先不冒
  if (typeof trkOn === 'function' && trkOn(h)) return true;   // §I2-3k：走去鬥技場、正在試新招，別的「？」先不冒
  if (typeof hmShown === 'function' && hmShown()) return true;   // §D4-5：受重傷後的回憶演的時候先收起來
  if (performance.now() - ENC_AT < 250) return true;   // 路上的旅人、商人正在跟他說話，不蓋住那句
  return !h || offline || !!S.q || bqSleep(h) || bqCover() || (typeof DR !== 'undefined' && !!DR) || $('app').classList.contains('drama') || (typeof meetHold === 'function' && meetHold())
    || (typeof heroHidden === 'function' && heroHidden(h)) || (typeof sheetT !== 'undefined' && !!sheetT) || (typeof gjAt === 'function' && gjAt(h)) /* v22.24：在鐵匠鋪看敲打那十秒先收起來 */ || ['dead', 'retired', 'left', 'dying'].includes(h.act); }
// §I2-7 89-21（方絢 12/23「五件都照表改」）：他受重傷躺上床，頭上的「？」先收進 S.bqBed，不替你選；出院後第一個早上再冒，重新留滿 20 秒
//   當天才有意義的（早餐、今晚去哪、累不累、比腕力、守夜、撿到錢包……）安靜收掉，不選、不扣錢、不寫紀錄；寫給家裡的信收回去，好了再拿來（letter_home.js）
const BQ_BEDK = ['kid', 'gateBub'], BQ_BEDD = ['stage', 'sharpen', 'hair', 'home', 'rival', 'fanmail', 'lonely', 'broke', 'doubt', 'thanks', 'bday', 'pickles', 'book'];
// 先收起來、不替你選（住院、武鬥大會那天共用）
function bqKeep(q, h){ const k = q.key;
  if (k === 'letter') h.ltrDue = { t:q.data.t, d:S.day };
  else if (k === 'gateBub' && (S.bqBed || []).some(x => x.q.key === 'gateBub')) return;   // 已經收了一份
  else if (BQ_BEDK.includes(k) || (k === 'daily' && BQ_BEDD.includes((q.data || {}).id))) (S.bqBed = S.bqBed || []).push({ q, hn:h.name });
  else if (k === 'g5arm') g5().armD = 1;   // 今晚不比了，不會自己跑去比完
  else if (k === 'tavgo') {}   // §I2-10：改天他再約
  else if (k === 'purse') h.purseWho = null;
  else if (!q.vis) dqUnseen(q); }   // 還沒冒出來就收了：不算問過半年
function bqBedIn(b){ const h = H(), k = b.q.key, id = (b.q.data || {}).id;
  if (!h || h.act !== 'bed' || (b.hn && h.name !== b.hn) || dk() !== b.wk /* 隔週才回來（離線）：照舊他自己決定 */ || k === 'tutHi' || id === 't1eat' /* 這兩題有自己的收法（下面） */) return false;
  bqKeep(b.q, h); S.bq = null; bqDraw(); save(); renderAll(); return true; }
// 隔了一陣子，還說得通嗎（有對象了就不問「我是不是很差勁」、守門打掉了就不問要不要打）；條件裡有抽籤的多試幾次
function bqBedOk(q){ try { const h = H(), d = q.data || {}; if (q.key !== 'daily' || d.id === 'stage' || d.id === 'hair' /* 原本只在不接委託的早上問，出院後不挑 */) return true;
  const e = DQ.find(x => x.id === d.id); if (!e) return false; for (let i = 0; i < 40; i++) if (e.c(h)) return true; return false; } catch (e) { return false; } }
// 舊存檔問到一半的剪頭髮只有兩個選項：補上「你自己付」，不然按「留長」會變成他付錢
const bqHair3 = q => { if (q && q.key === 'daily' && (q.data || {}).id === 'hair' && q.opts.length === 2) q.opts.splice(1, 0, '你自己付'); };
function bqBedTick(){ const w = S && S.bqBed && S.bqBed[0], h = S && H(); if (!w || offline || OFFP || !h) return;
  if (h.name !== w.hn || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { S.bqBed = null; return; }   // 換代、過世：丟掉
  if ((typeof tutCur !== 'undefined' && tutCur) || (S.tut && S.tut.line)) return;   // 教學框、教學那句還在：先等
  const hr = hourOf(); if (h.act === 'bed' || h.bedDays > 0 || hr < 7 || hr >= 11 || S.bq || S.q || S.agOut || cnTourDay() || popBusy() || uiBusy() || bqHide()) return;
  const q = w.q; S.bqBed.shift(); if (!S.bqBed.length) S.bqBed = null;
  if (q.key === 'gateBub') { if (S.gateBubDone) delete S.gateBubDone[q.data.z]; gateBub(h); save(); return; }   // 守門那題重新算過現在的戰力再問；已經排進排程、已經打掉的就不問
  if (!bqBedOk(q)) { if (!q.vis) dqUnseen(q); save(); return; }
  if (!Q_FOLLOW.includes(q.key)) S.qN = { d:dk(), n:qUsed() + 1 };   // 算進這週一題
  delete q.bub; q.bid = Date.now() + '' + Math.floor(Math.random() * 1e4); S.bq = { q, hn:h.name, wk:dk(), h0:hr, slot:'am', seen:0, fade:0, bk:1 }; bqDraw(); save(); }
function bqTick(){
  const now = Date.now(), dt = Math.min(1000, now - bqLast); bqLast = now;
  try { if (S) { if (S.bq && !S.bq.open) bqHair3(S.bq.q); } bqBedTick(); const b = S && S.bq; if (!b || offline) return;
    if (b.dn) { if (!(S.q && S.q.bid === b.q.bid)) { S.bq = null; bqDraw(); save(); } return; }   // §節-1-1：答過的，收掉就好，不當成「沒等到你」
    if (!b.open && bqBedIn(b)) return;
    if (!H() || (b.hn && H().name !== b.hn)) { S.bq = null; bqDraw(); return; }   // 換代了：上一代的泡泡丟掉，不掛到新勇者頭上
    if (b.open) { if (S.q && S.q.bid === b.q.bid) return; b.open = 0; }
    // 框開著：時間停住、不倒數；重新整理後框不見了，泡泡回到頭上
    // §H9-1a v23.14：你出門時「？」收著、不倒數；回來才冒、照樣留滿 20 秒。回來時那件事已經過了，就不問了，他自己決定
    if (S.agOut && dk() === b.wk && bqGameDone(b)) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); return; }   // 你還沒回來那件事就過了：當下他自己決定，不拖到下一週
    if (S.agOut && dk() === b.wk && !bqSleep(H())) { b.agw = 1; return; }
    if (b.agw && !S.agOut) { b.agw = 0; b.seen = 0; b.fade = 0; if (dk() === b.wk && bqGameDone(b)) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); return; } }
    // §I2-7 v23.04（方絢 12/21 選「等你關掉再問」，Duet v23.03 第 1、2、4、5 局：開著選單時他的問題自己收掉、替你選）：你開著選單、頁面時先不收；關掉後再留 20 秒給你點
    // §新-1 v23.06（第一階段檢查 12/21 第 19 條，方絢選「住進診所時泡泡先收起來」）：新手期他躺上病床，頭上的「為什麼選我」、喝一杯那題先收起來、不替你選，出院後再問
    if (H().act === 'bed' && typeof tNew === 'function' && tNew() && (b.q.key === 'tutHi' || (b.q.data || {}).id === 't1eat')) { S.bq = null; if (b.q.key === 'tutHi') S.tut.s = (S.tut.s || []).filter(k => k !== 'hi'); else S.tut.bq1 = 0; bqDraw(); save(); return; }
    // §新-1 v23.06（第 8、13 條，方絢選「改成隔天傍晚真的再問」「沒點滿 2 小時就先收起來」）：「為什麼選我」掛了遊戲時間 2 小時沒點、或他要睡了，就當你沒回：他說「明天再問」、收起來，隔天傍晚真的再問（原本留到隔天早上 6 點才收，還記成隔天問過，變成隔兩天）
    // §I2-3 v23.06（第一階段檢查 12/21 第 10 條，方絢選「沒回就當作沒這回事」）：「明天早餐」那題他上床前你還沒回，就收掉：不替你選、不扣錢、不寫紀錄，隔天吃普通早餐（原本留到隔天 6 點才替你付，好處還晚一週）
    if (b.q.key === 'daily' && (b.q.data || {}).id === 'meal' && (bqSleep(H()) || dk() !== b.wk)) { if (!b.q.vis) dqUnseen(b.q); S.bq = null; bqDraw(); save(); return; }
    // §新-1 v23.09（第二輪第 23 條，方絢 12/22「可以」）：「今晚想去酒館喝一杯」上床前還沒點，就當你沒答應：安靜收掉，他不去；之後的傍晚再問（原本留到隔天早上當你答應）
    if ((b.q.data || {}).id === 't1eat' && (bqSleep(H()) || dk() !== b.wk)) { S.bq = null; if (S.tut) S.tut.bq1 = 0; bqDraw(); save(); return; }
    if (b.q.key === 'tutHi') { const hn = dk() * 24 + hourOf(), z = S.lz, meal = !!(z && z.day === dk() && z.k === 'boss' && !z.done);
      if (b.hl == null) { b.hl = hn; b.hv = 0; b.inT = meal && typeof V !== 'undefined' && V.inside === 'tavern' ? 1 : 0; } if (!bqHide()) b.hv += Math.max(0, hn - b.hl); b.hl = hn;   /* 2 小時只算泡泡看得到的時候（開著選單不算） */
      // v23.06 第二輪第 2 條：只有在酒館吃飯時問的（b.inT，問的那一刻記），這頓飯吃完了還沒回才收；看飯吃完了沒、不看人在不在屋裡（重新整理時他要從門口重走進去）
      const left = b.inT && !meal;
      if (dk() !== b.wk) { const T = S.tut; S.bq = null; if (T) { T.hiD = b.wk; T.s = (T.s || []).filter(k => k !== 'hi'); } bqDraw(); save(); return; }   // 第二輪第 2 條：離線好幾天、跨週才回來：安靜收掉，不說「明天再問」，下次傍晚再問
      const nb2 = S.day < 2 && (S.gen || 1) === 1;   /* §新-1 v23.07（Duet v23.06 第 1 局）：前兩個月留到你點、或他去睡覺 */
      if ((!nb2 && (b.hv >= 2 || left)) || bqSleep(H())) { const wk = b.wk; S.bq = null; if (typeof t1Gap === 'function') t1Gap();   /* §新-1 v23.09（第二輪第 21 條）：收掉後隔 2 小時才來下一樣；已經睡著就安靜收，不說「明天再問」 */ if (isAsleep()) { const T = S.tut; if (T) { T.hiD = wk; T.s = (T.s || []).filter(k => k !== 'hi'); } bqDraw(); save(); return; } addMsg('hero', b.q.text);   /* v23.07（Duet v23.06 第 1 局）：泡泡收掉時先寫他想問的那句 */ bqAuto(b.q, true); if (S.tut && S.tut.hiD != null) S.tut.hiD = wk; bqDraw(); save(); renderAll(); return; } if (nb2) return; }
    if (dk() !== b.wk) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); return; }   // 隔週才回來：照舊直接收（檢查員 v23.04：放在等你關掉的前面）
    if (bqSolo(b.q.key) && !offline && ((typeof sheetT !== 'undefined' && !!sheetT) || !!S.q || bqCover() || (typeof DR !== 'undefined' && !!DR))) { b.hold = 1; return; }
    if (b.hold) { b.hold = 0; if (!(typeof t1Safe === 'function' && t1Safe())) { b.grace = 1; b.seen = 0; b.fade = 0; } }   // 新手保護期本來就不會自己收，不另外倒數（檢查員 v23.04）
    if (b.grace && typeof t1Safe === 'function' && t1Safe()) b.grace = 0;
    if (b.grace) { const live = !document.hidden && !S.paused && !bqHide(); if (live) b.seen += dt; if (b.seen >= BQ_MIN) { if (live) b.fade += dt; if (b.fade >= BQ_FADE) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); } } return; }
    const z = S.lz, lzSame = z && z.day === dk() && z.bid === b.q.bid;
    if (b.q.key === 'lzJoin' && z && z.day === dk() && (z.with || z.k === 'boss')) { S.bq = null; bqDraw(); return; }   // 這段時間你約他出去了：「要不要一起」安靜收掉，不寫「他自己去了」
    if (dk() !== b.wk || (!bqSolo(b.q.key) && (!lzSame || (z.done && (b.q.key === 'lzJoin' || z.k === 'arm') && b.seen < BQ_MIN)))) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); return; }   // 隔週才回來、或那段休閒換成別件了：直接收。到地方問的那句，休閒剛結束也照樣留滿 20 秒（v21.51）
    const live = !document.hidden && !S.paused && !bqHide();
    if (live) b.seen += dt;
    if (typeof t1Safe === 'function' && t1Safe()) return;   // v22.66（12/18 討論決定 11）：新手第一個月只停倒數（不會時間到自己消失）；隔週、那段休閒結束照樣收（檢查員 12/18）
    if (b.seen >= BQ_MIN && bqGameDone(b)) { if (live) b.fade += dt; if (b.fade >= BQ_FADE) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); } }
  } catch (e) { console.error(e); } }
setInterval(bqTick, 250);

// 畫泡泡：放在地圖上面的一個小按鈕（螢幕上固定大小，地圖拉近拉遠都一樣大）
const BQ_MUG = `<svg viewBox="0 0 12 12" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#3f2631" d="M2 2h7v1h1v1h1v4h-1v1h-1v1h-7v-1h-1v-7h1z"/><path fill="#fff6e0" d="M2 2h6v1h-6z"/><path fill="#e07b1a" d="M2 3h6v6h-6z"/><path fill="#fff6e0" d="M2 3h6v1h-6z"/><path fill="#f6a94a" d="M3 5h1v3h-1z"/><path fill="#fdf3dc" d="M9 4h1v4h-1z"/></svg>`;
function bqDraw(){
  try { let el = $('bqb'); const b = S && S.bq, st = $('mapw');
    if (!b || b.open || bqHide()) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement('button'); el.id = 'bqb'; el.type = 'button'; el.className = 'bqb'; el.setAttribute('aria-label', '他有事想問你，點一下回答'); el.onclick = e => { e.stopPropagation(); bqOpen(); }; st.appendChild(el); }
    const cup = b.q.key === 'lzJoin' && !!S.lz && ['drink', 'arm', 'tchat'].includes(S.lz.k) /* 去酒館的才畫杯子，散步、看星星畫「？」 */, yc = cup && youth(H()), inner = b.q.key === 'letter' && typeof LTR_ENV !== 'undefined' ? LTR_ENV /* v22.79：信封 */ : b.q.key === 'carwant' && typeof cwImg === 'function' ? cwImg((b.q.data || {}).k) /* §K4-店-看：他看上的那樣東西（carwant.js） */ : yc ? Y_JUICE_SVG : cup ? BQ_MUG : '<b>?</b>', bk = b.q.key + (yc ? 'Y' : cup ? 'C' : '') + (b.q.key === 'carwant' ? (b.q.data || {}).k : '');   // v21.53：少年是果汁杯
    if (el._k !== bk) { el._k = bk; el.innerHTML = `<span class="bqi">${inner}</span><i class="bqa"></i>`; el.classList.toggle('cup', cup); }
    el.hidden = false; if (!document.hidden) b.q.vis = 1; if (bqAm(b)) bqStOf(b).sh = 1;
    const W = st.clientWidth, Hh = st.clientHeight, z = Math.max(44 / 50, typeof UIZ !== 'undefined' ? UIZ : 1), S2 = 62 * z, pad = 6 * z;   // 螢幕上最小 44 點（一根手指寬）
    const pt = typeof heroScr === 'function' ? heroScr() : null;
    let r = 18; if (typeof HERO_SCR !== 'undefined' && HERO_SCR && cv.width) r = HERO_SCR.r * cv.clientWidth / cv.width;
    // 擋到的地方：上面的經紀人列、下面的訊息列（量畫面上的位置）
    const A = st.getBoundingClientRect(), top0 = (() => { const t = document.querySelector('#app .tcard') || $('tcard'); if (!t) return 70 * z; const q = t.getBoundingClientRect(); return Math.max(pad, q.bottom - A.top + pad); })(),
      bot0 = (() => { const c = $('chat'); if (!c || !c.getClientRects().length) return Hh - pad; const q = c.getBoundingClientRect(), vb = $('vlkB'), t = vb && !vb.hidden ? Math.min(q.top, vb.getBoundingClientRect().top) : q.top; return Math.min(Hh - pad, t - A.top - pad); })();   // v21.60：也讓開左下「回他身上」
    let x, y, edge = '';
    if (pt) { x = pt.x; y = HERO_TOP && performance.now() - HERO_TOP.at < 3000 ? pt.y - HERO_TOP.up * cv.clientHeight / cv.height - 35 * z : pt.y - r * .62 - S2 / 2 - 5 * z; }
    const home = y;   // HERO_TOP.up＝頭頂比 heroScr() 高多少，畫面更新慢的裝置也不會跳位置。v21.53（開發者 12/13「不能直接顯示在勇者頭上嗎？」）：尖角貼著他的頭頂
    if (pt && HERO_BT && performance.now() - HERO_BT.at < 250) { const k = cv.clientHeight / cv.height, t = HERO_BT.y0 * k, up = t - S2 / 2 - 4 * z;   // v21.51：他正在說話，「？」移到那句話上面；上面沒位置就放他旁邊，不蓋住字
      if (up - S2 / 2 >= top0) y = Math.min(y, up); else { y = Math.max(HERO_BT.y1 * k + S2 / 2 + 8 * z, pt.y); x = pt.x + (pt.x > W / 2 ? -1 : 1) * (r + S2 / 2 + 6 * z); } }
    if (!pt) { const h = H(), lft = typeof heroMap === 'function' && h && heroMap(h) === 'vil' && typeof V !== 'undefined' && V.x != null && typeof cam !== 'undefined' && V.x < cam.x; x = lft ? pad + S2 / 2 : W - pad - S2 / 2; y = (top0 + bot0) / 2; edge = lft ? 'l' : 'r'; }
    const x1 = clamp(x, pad + S2 / 2, W - pad - S2 / 2), y1 = clamp(y, top0 + S2 / 2, bot0 - S2 / 2);
    const seen = pt && pt.x > 0 && pt.x < W && pt.y > 0 && pt.y < Hh;   // v21.52：他人還在畫面裡，尖角照樣朝下對著他，不換成貼邊箭頭
    el.style.setProperty('--ax', (seen ? Math.round(clamp((pt.x - x1) / z, -14, 14)) : 0) + 'px');
    if (!edge && !seen && (Math.abs(x1 - x) > 2 || Math.abs(y1 - y) > 2)) edge = Math.abs(x1 - x) >= Math.abs(y1 - y) ? (x > x1 ? 'r' : 'l') : (y > y1 ? 'd' : 'u');
    el.style.transform = `scale(${z})`; el.style.left = Math.round(x1 - S2 / 2) + 'px'; el.style.top = Math.round(y1 - S2 / 2) + 'px';   // 不用「距離 ÷ 縮放」（檢查表 #56，Safari 會偏）：泡泡本身不吃整體縮放，自己放大
    BQ_R = { x0:(x1 - S2 / 2) * cv.width / cv.clientWidth, x1:(x1 + S2 / 2) * cv.width / cv.clientWidth, y0:(Math.min(y1, home ?? y1) - S2 / 2) * cv.height / cv.clientHeight, y1:(Math.max(y1, home ?? y1) + S2 / 2) * cv.height / cv.clientHeight, at:performance.now() };   // 給 map.js：村民的話會被「？」蓋到時先不說
    el.dataset.edge = edge; el.classList.toggle('fade', b.fade > 0);
  } catch (e) { console.error(e); } }
let BQ_N = -1; (function bqLoop(){ try { const n = typeof FRAME_N === 'number' ? FRAME_N : -2; if (n !== BQ_N || n < 0) { BQ_N = n; bqDraw(); } } catch (e) {} requestAnimationFrame(bqLoop); })();   // v22.35：跟著地圖同一拍（一秒 30 次）更新位置，不用每格都量一次畫面
function bqTipSay(){ if (!S.bqTip && !bqHide()) { S.bqTip = 1; TALKN++; try { say('頭上冒泡泡就是想問你，點一下回我，不理也行'); } finally { TALKN--; } } }
