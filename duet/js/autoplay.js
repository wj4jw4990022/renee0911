// §K3-1-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · autoplay.js：大事自己播（方絢 1/2「冒驚嘆號過了五秒，玩家沒有按就自動播出；下一句也是自動播放」→ 選「照定案，中速」「開始做」）
//   ①開演前：他說一句短的 → 頭上「！」，時鐘停住數 5 秒（外圈慢慢變少）→ 點了或時間到都開演。「！」一冒就算大事開始，別的問題、信、小卡都先等
//   ②他的話：字出完停 1.5 秒＋每個字 0.07 秒，自己換下一句；輪到你選就停住等。整段都沒有選項的，最後一句停著等你點
//   ③設定「大事自己播」關掉＝完全照以前：每句點一下，原本沒有「！」的不加，隱藏事件 20 秒沒點就走開
//   誰用：drama.js（bigTick 門口談的、bigAsk 要你決定的、bigPre 報名挖角告別）、bigroom.js brLoop、hidplay.js、crookplay.js、dark.js、dark3.js、darkbag.js、fallguy.js
'use strict';
(() => {
const AP = { base:1500, ch:70, wait:5000 /* 「！」數多久 */, look:60000 /* 一直沒看他：鏡頭移過去 */, soft:30000 /* 別的演出、剛關掉的小卡：最多等這麼久 */ };
const on = () => typeof pref === 'undefined' || pref.auto !== 0, $q = s => document.querySelector(s);
window.apOn = on; window.AP = AP;

// ================= ② 一句接一句 =================
let VIS = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) VIS++; });   // 手機鎖住、切到別的 App：回來那一句重新停一次
const cover = window.apCover = () => document.hidden || $('app').classList.contains('chatx') /* 你在看紀錄 */ || !!$q('#mission.on, #pop.on, #evp.on, #end.on, #dying.on, #opCv');
window.apMs = n => AP.base + AP.ch * n;
// 這句停夠了沒有：o＝那一頁的狀態（換下一句時把 o.au 歸零）；el＝寫字的那格
window.apStep = (o, d, el) => { if (!on() || cover()) return false; if (o.apV !== VIS) { o.apV = VIS; o.au = 0; } o.au = (o.au || 0) + d; return o.au >= apMs(el ? [...el.textContent.trim()].length : 0); };
// 右下角那行小字：stay＝這句停著等你點。第一次自己播時多說一句，只說一次
window.apTap = stay => { if (!on() || stay) return '點一下繼續 ▾'; if (pref.apTip) return '▾'; prefSet('apTip', 1); return '不用點也會繼續，點一下可以快一點 ▾'; };

// ================= ① 頭上的「！」 =================
let B = null;        // 正在演的開場：{ h 誰, q 哪一題, line 先說的那句, ln 那句要多久, st:'say'｜'ask', p, t 數了多久, un 沒在看多久, lk 鏡頭移過去的時間, pz 暫停中也演（告別）, go }
const PEND = [];     // 排著等能演的（武鬥大會報名、挖角、告別）；要你決定的那幾件在 S.qq 裡等，門口談的在 S.bigQ 裡等
const hid0 = window.hidOpening; window.hidOpening = () => !!B || hid0();   // 別的地方都看這個：有人冒「！」，先等
window.apHold = () => !!B;   // main.js uiHold：時鐘停住，他站住
window.apWait = no => no == null ? !!B || PEND.length > 0 : !!(B && B.no === no) || PEND.some(x => x.no === no);
const GONE = ['dead', 'retired', 'left', 'dying'];
// 一定要等的：你正在看別的東西、教學正在說話、他睡了、你不在村子
const hard = (h, o) => offline || OFFP || !h || document.hidden || S.needPick || S.agOut || typeof DR !== 'undefined' && DR || hidOpening() || hidPageOn() || !!$('thea') || look2() || uiOpen() || cover() || S.paused && !o.pz || !o.pz && (GONE.includes(h.act) || isAsleep()) || LFE || S.q && S.q !== o.q
  || !o.pz /* 他已經退休：教學框不會再畫出來，等它會永遠停住 */ && (tNew() && !tutX && tutAsk() /* 新手期：教學正帶你按某一步。過了新手期一直沒做的（談案子、帶你看新功能的黃框）、按 ✕ 收起來的最多等 30 秒，在下面 soft */ || !!(S.tut && S.tut.on && S.tut.line) /* 他講一句，8 秒自己收 */ || typeof tutHold === 'function' && tutHold());
// 等一下就過去的：月結卡和頒獎剛看完、別的演出、他正在說話、打怪打到一半、趕路。等太久（30 秒）就不等了，免得兩邊互相等
const tutAsk = () => !!tutCur && !(tutCur.n >= 4 && tutCur.n <= 5 && !(typeof t1On === 'function' && t1On()));   // 「出門談案子」「加班」會掛很久：不等
const soft = (h, o) => o.pz ? MTURN || popHold() || CBS || TS || BUB.cur : MTURN || popHold() || awBusy() || popBusy() || GWIN || CBS || ROADV || RAID || TA || TS || tutAsk() || hmOn() || lfeDue() || V.exiting || S.bq && !bqHide() || BUB.cur || h.leg || h.hw || h.dlv;
const fight = h => !!(h.fighting || FGT.h);
const WT = {}, OK = {}; let FW = null;   // WT＝從什麼時候開始等；OK＝剛剛看過可以演（3 秒內再問一次也算可以：排隊輪到、真的開演是前後兩步）；FW＝在等他打完手上這隻（pickTarget 看這個）
function ready(k, o = {}){ const h = H(), now = performance.now(), W = WT[k]; if (hard(h, o)) { delete WT[k]; return false; } if (now - OK[k] < 3000) return true; const sf = soft(h, o), ft = !o.pz && fight(h); if (!sf && !ft) { delete WT[k]; OK[k] = now; return true; }
  if (!W || now - W.at > 5000) { WT[k] = { t0:now, at:now }; return false; } W.at = now; if (ft && !sf) FW = { at:now, t0:FW && now - FW.at < 3000 ? FW.t0 : now }; if (now - W.t0 < (ft ? AP.soft * 3 : AP.soft)) return false; delete WT[k]; OK[k] = now; return true; }
window.apReady = ready;
// 野外：手上這隻打完，先不找下一隻，站定了才冒「！」（手上這隻打太久的最多等 80 秒）
{ const p0 = pickTarget; pickTarget = function(h){ const now = performance.now(); if (FW && h === H() && !offline && !B && now - FW.at < 3000 && now - FW.t0 < 80000) { h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; return; } return p0.apply(this, arguments); }; }

// 開場先說的那句（不先講是什麼事）
const SAY = ['老闆，你有空嗎？', '老闆，我有話想跟你說。', '老闆，可以跟你聊一下嗎？'], SAD = ['……老闆，你有空嗎？', '……老闆，我有話想說。'], SADN = [1, 2, 3, 5, 12, 15, 16, 22, 23, 25, 28];
const lineOf = no => +no === 27 ? '老闆，走之前，我想跟你說幾句話。' : pick(SADN.includes(+no) ? SAD : SAY);
function start(o){ const n = [...(o.line || '')].length; FW = null; B = Object.assign({ h:H(), st:n ? 'say' : 'ask', p:0, t:0, un:0, lk:0, ln:clamp(1000 + n * 150, 1900, 5200), last:performance.now() }, o); if (!n) SFX('ui_ask'); closeHMenu(); }
function fire(b){ if (B !== b) return; B = null; hide(); popMark(); try { b.go(); } catch (e) { console.error(e); } }
window.apBang = (no, o) => { if (B) return false; start(Object.assign({ no, line:lineOf(no) }, o)); return true; };
// 他的故事裡原本直接開演的那幾段（dark、dark3、darkbag、fallguy）：現在不能演回 false，過一下會再來問
window.apStory = (k, line, go) => { if (!on()) { go(); return true; } if (B || PEND.length || !ready('st' + k)) return false; start({ line, go }); return true; };

// 要你決定的那幾件（談抽成、退休、轉職、說謊、告白、求婚、家裡來信、醜聞）。輪到之前留在 S.qq，問題框不會先露出來
const askQ = q => !!q && typeof TALK_OF !== 'undefined' && !!TALK_OF[q.key] && !!BIGT[TALK_OF[q.key][0]];
window.apMine = q => on() && !offline && askQ(q) && !q.bub /* 你自己點開的泡泡：直接演 */ && !S.agOut && evShown !== q && !DR && !!H() && !GONE.includes(H().act);
window.apLater = q => on() && !offline && askQ(q) && !S.agOut && !(B && B.q === q) && !ready('q' + q.key, { q });   // sim.js ask、qNext：現在還不能冒，先排著
window.apAsk = q => { if (B && B.q === q) return 2; if (B || !ready('q' + q.key, { q })) { q.pk = 1; (S.qq = S.qq || []).unshift(q); S.q = null; return 2; } start({ q, no:TALK_OF[q.key][0], line:lineOf(TALK_OF[q.key][0]), go:() => { if (S.q !== q) return; const r = bigAsk(q, 1); evShown = q; if (!r) renderAll(); } }); return 2; };
// 報名、挖角、告別（drama.js bigPre）
window.apPre = (no, go, chk) => { if (+no === 27 && H().lfeEnd) return go();   /* 剛在門口道別、走遠了，人已經不在畫面上：直接開整頁 */ PEND.push({ no, pz:+no === 27, h:H(), go, chk /* 帶 1 問＝只看過期了沒，不記 */ }); };

// 冒到一半被別的事打斷（你出門了、開了別的整頁）：放回去排隊，之後重新冒。門口談的本來就還在名單，他的故事過一下自己會再來
function drop(b){ B = null; hide(); if (b.pre && b.pre.h === H()) PEND.unshift(b.pre); if (b.q && S.q === b.q) { b.q.pk = 1; (S.qq = S.qq || []).unshift(b.q); S.q = null; renderReplies(); } }

// ---------- 每一格 ----------
const hide = () => { const e = $('apBang'); if (e) e.hidden = true; };
const look2 = () => !!V.look && ['car', 'rf', 'hi', 'ld', 'cb', 'pit'].some(k => V.look[k]);   // 鏡頭在演別的（商隊、傳送、看地洞）
const busy = b => document.hidden || look2() || S.paused && !b.pz || S.q && S.q !== b.q || cover() || sheetT || !!$('tmenu') || !!$('hmenu') || $('alerts').classList.contains('open') || typeof cpyHold === 'function' && cpyHold() || typeof lswHold === 'function' && lswHold();
// 他現在畫在畫面哪裡（頭頂）；屋裡、野外、村子都算。人不在畫面上畫得到的地方：放中間
function where(h){ const W = cv.clientWidth, Hh = cv.clientHeight, p = heroScr(); if (!p && !heroHidden(h) && !(V.inside && PIP.shown)) { const [a, b] = tfHeroXY(h), k = W / 360, x = (180 + (a - cam.x) * cam.z) * k, y = (SH / 2 + (b - 26 - cam.y) * cam.z) * k; return { x, y, in:x > 0 && x < W && y > 0 && y < Hh }; }   // 在屋裡、屋內畫面沒開：指著那棟的門口
  if (!p) return { x:W / 2, y:Hh * .45, in:true, no:!!heroHidden(h) };   // 躺在床上、人不在畫面上
  const up = HERO_TOP && performance.now() - HERO_TOP.at < 3000 ? HERO_TOP.up * Hh / cv.height : 20 * Hh / SH; return { x:p.x, y:p.y - up, in:p.x > 0 && p.x < W && p.y > 0 && p.y < Hh }; }
// 鏡頭慢慢移到他身上；在看很遠的地方就淡過去。他在屋裡的話，左上小窗、屋內畫面自己會打開
window.apLook = () => { const far = V.look && Math.abs(cam.x - tfHeroXY(H())[0]) > 500; V.look = null; V.pan = null; V.drag = null; if (far) { cam.snap = 1; scnFade(); } };
function tick(){ const b = B; if (!b) return hide(); const now = performance.now(), d = Math.min(100, Math.max(0, now - b.last)); b.last = now; const h = H();
  if (offline || !h || h !== b.h || b.q && S.q !== b.q || typeof DR !== 'undefined' && DR || $('thea') || S.agOut) return drop(b);
  if (busy(b)) { b.t = 0; return hide(); }   // 開著選單、小卡、暫停：停住，關掉後從 5 秒重新數
  if (!on()) return fire(b);   // 剛在設定關掉：這一件直接開
  const w = where(h); if (b.st === 'say') { b.p += d; if (b.p < b.ln && !w.no) return hide(); b.st = 'ask'; SFX('ui_ask'); }
  if (w.in || b.lk && now - b.lk > 3000) b.t += d; else { b.t = 0; b.un += d; if (b.un >= AP.look && !b.lk) { b.lk = now; apLook(); } }   // 你在看別的地方：不數，滑回來才數
  if (b.t >= AP.wait) return fire(b);
  let e = $('apBang'); if (!e) { e = document.createElement('button'); e.id = 'apBang'; e.type = 'button'; e.className = 'bqb ap'; e.innerHTML = '<i class="apr"></i><span class="bqi"><b>！</b></span><i class="bqa"></i>'; e.setAttribute('aria-label', '他有話要說，點一下馬上開始'); $('mapw').appendChild(e); e.onclick = ev => { ev.stopPropagation(); if (!B || B.st !== 'ask') return; SFX('ui_pick'); fire(B); }; }
  bqPut(e, w.x, w.y); apRing(e, b.t); }
window.apRing = (e, t) => e.style.setProperty('--p', Math.round(360 * (1 - clamp(t / AP.wait, 0, 1))) + 'deg');
// 先說的那句：跟平常頭上的話同一種泡泡
function talk(){ const b = B; if (!b || b.st !== 'say' || b.p < 60 || busy(b)) return; const w = where(b.h); if (!w.in || w.no) return; const d = cv.width / 360, k = cv.clientWidth / 360; ctx.save(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalAlpha = 1; drawBubble(b.line, w.x / k, w.y / k - 2, b.h); ctx.restore(); }
let err = 0; const safe = f => { try { f(); } catch (e) { if (!err++) console.error(e); } };
{ const m0 = drawMap; drawMap = function(){ const r = m0.apply(this, arguments); safe(talk); safe(tick); return r; }; }
setInterval(() => safe(tick), 250);
setInterval(() => safe(() => { if (!S || offline || B) return; const p = PEND[0], h = H(); if (!h) return;
  if (p) { if (p.h !== h || !p.pz && GONE.includes(h.act) || p.chk && p.chk(1) === 'no') { PEND.shift(); return; } if (ready('pre' + p.no, p)) { PEND.shift(); start({ no:p.no, pz:p.pz, pre:p, line:lineOf(p.no), go:p.go }); } return; }
  if (S.q && apMine(S.q)) evPage(); }), 400);
addEventListener('load', () => safe(() => { if (S && S.q) renderReplies(); }));   // 上次關掉時正問到一半的：全部的檔載完才開始
})();
