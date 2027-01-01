// §K4-店-看　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · carwant.js：他看上的東西（方絢 12/29「可以，依建議」「依建議」「草圖可以,開始做」）
//   傍晚他走路回村、經過草原入口的商隊，停在攤子靠村子那一側（安全區裡），頭上冒一個泡泡，裡面是他看上的那樣東西（照他的嗜好挑，外地來的）
//   點泡泡 → 他開口問你 →「買給他」「下次吧」「不說話」
//   買：先扣事務所的錢，夥計把東西拿過來、他舉起來跳兩下、收好，才說一句、心情 +5、寫紀錄；算進嗜好收藏（房間會多擺）
//   下次吧、不說話：心情 −1，他唸一句就走。完全沒點泡泡（到晚上 9 點）：不扣心情，紀錄寫一行
//   一個月最多一次；最早第 3 個月、「接下來會碰到的事」那張卡看完以後；不佔每週小事的額度；不跳介紹卡
//   完整的先後順序：專案資料夾 改動日誌/商隊三樣新東西_1229/事件順序表_商隊三樣新東西.md
'use strict';
// ---------- 容易改的數字（方絢 12/29 定） ----------
const CW_X = 5;      // 價錢＝平常嗜好價錢的幾倍（冒險小說 30 → 150、樂器 150 → 750）
const CW_UP = 5;     // 買給他：心情加多少
const CW_DN = -1;    // 「下次吧」「不說話」：心情扣多少（完全沒點泡泡不扣）
const CW_M0 = 2;     // 最早第幾個月（從 0 數，2＝第 3 個月）
const CW_H = [16, 20.4];   // 幾點到幾點經過才會停（泡泡晚上 9 點收，太晚就不停）
const CW_NM = { sword:'彎刀', novel:'冒險小說', fish:'釣竿', cloth:'披風', wine:'好酒', plant:'盆栽', lute:'琴', charm:'護身符' };   // 前面都接「外地來的」
const cwNm = k => '外地來的' + (CW_NM[k] || '東西');
const cwP = k => Math.round(HOBBY[k][2] * CW_X);
// S.cw＝{ m:這個月泡泡冒出來過（存月份）、mh:那時候是哪一位勇者、d:今天停下來過（存 dk）、pk:{ d, k } 今天他看上哪一樣、pend:{ k, p, hn } 錢付了、東西還沒交到他手上 }；演出只放在記憶裡（CW_A），不存檔
const cwSt = () => (S.cw = S.cw || {});
const cwX = () => Math.min(CARX - 64, safeEnd(0) - 4);   // 他站的地方：攤子靠村子那一側，還在不出怪的那一段裡
let CW_A = null, CW_AUTO = null;   // CW_A＝{ kind:'buy'|'no', k, t:按下去的時間, t0:夥計開始走過來的時間, x0:夥計那時候站哪, hn }
const CW_MS = { buy:3400, no:1500 }, CW_END = 21.4;   // CW_END：泡泡一直沒被點開，最晚站到幾點（你開著選單時泡泡不會自己收，這裡硬收，不讓他站一整晚）

// ---------- 台詞：正經、傲嬌、豪邁、懶散、膽小、開朗 ----------
const CW_ASK = [['{叫}，這個{物}村子裡沒有賣。……可以買給我嗎？', '{叫}，我看這個{物}看了很久。可以的話，想請你買給我。'],
  ['……也沒有很想要啦。只是這個{物}，村子裡買不到而已。', '我只是剛好看到這個{物}。……{叫}，你有帶錢吧？'],
  ['{叫}！你看這個{物}！買給我好不好！', '哇！這個{物}太棒了！！{叫}，買這個！'],
  ['……這個{物}，不錯耶。{叫}，買給我嘛。', '走不動了……除非有那個{物}。{叫}～'],
  ['那、那個……{叫}，這個{物}……可以嗎？不行也沒關係……', '{叫}……我可以……要這個{物}嗎？'],
  ['{叫}～你看你看，{物}！買給我嘛！', '這個{物}好漂亮！{叫}，拜託拜託！']];
const CW_YES = [['謝謝{叫}。我會好好用的。', '謝謝。……我會記得的。'],
  ['……哼，謝啦。我可沒有很高興喔。', '是、是你自己要買的喔。……謝謝。'],
  ['哈哈哈！太好了！！{叫}最棒了！', '喔喔喔！！謝啦{叫}！'],
  ['嘿嘿……賺到了。謝啦{叫}。', '太好了……今天可以笑著睡了。'],
  ['真、真的可以嗎？……謝謝{叫}！', '我、我會很小心用的……謝謝！'],
  ['耶！謝謝{叫}！我會好好珍惜的！', '太棒了！我要拿回去放在最顯眼的地方！']];
const CW_NO = [['……知道了。下次吧。', '好。是我太任性了。'],
  ['哼……我又沒有很想要。', '……隨便啦。走了。'],
  ['唉～好吧！下次一定喔！', '嗚……好啦，回家！'],
  ['……喔。那回家吧。', '唉……算了。'],
  ['沒、沒關係……我只是問問……', '對不起……我不該問的。'],
  ['好吧～下次再來看！', '嗚，好可惜。……沒關係啦！']];
const cwLine = (L, h, k) => pick(a6(L, h)).replace(/\{叫\}/g, callYou(h)).replace(/\{物\}/g, cwNm(k));
if (typeof ME_SAY !== 'undefined') { ME_SAY['買給他'] = '好，買給你'; ME_SAY['下次吧'] = '下次吧，先回家'; }   // 你說出口的樣子（mesay.js）
if (typeof meV === 'function') meV({ '買給他':['好！買！拿去，好好用！', '好啊～買給你，要好好愛惜喔。', '買。拿好。', '……好啊……買給你……我也想要一個……'], '下次吧':['下次！這次先忍住，衝回家！', '下次好不好？今天先回家休息喔。', '下次。走了。', '……下次吧……先回家……'] });   // 四種口氣：熱血、溫柔、冷酷、呆滯

// ---------- 八樣小圖（Claude 畫的，外框兩格粗＝akArt 自己補） ----------
const CW_ART = {
  sword:r => { r(8, 0, 2, 3, '#e8edf4'); r(7, 2, 2, 3, '#e8edf4'); r(6, 4, 2, 3, '#d8dde6'); r(5, 6, 2, 2, '#d8dde6'); r(9, 0, 1, 2, '#ffffff'); r(3, 8, 5, 1, '#f7c94a'); r(4, 8, 1, 1, '#e84537'); r(3, 9, 2, 3, '#7a4a32'); },
  novel:r => { r(1, 2, 10, 9, '#3a6ea8'); r(1, 2, 2, 9, '#2a4e80'); r(10, 3, 1, 7, '#fff6e0'); r(5, 5, 3, 3, '#f7c94a'); r(6, 6, 1, 1, '#e84537'); r(3, 2, 8, 1, '#5a8ec8'); },
  fish:r => { r(0, 10, 2, 2, '#7a4a32'); r(2, 8, 2, 2, '#9a6a44'); r(4, 6, 2, 2, '#9a6a44'); r(6, 4, 2, 2, '#b98a54'); r(8, 2, 2, 2, '#b98a54'); r(10, 2, 1, 4, '#e8edf4'); r(10, 6, 2, 2, '#e84537'); r(10, 6, 2, 1, '#ffffff'); r(10, 9, 1, 2, '#c8c8c8'); r(9, 11, 2, 1, '#c8c8c8'); },
  cloth:r => { r(3, 1, 6, 2, '#f7c94a'); r(2, 3, 8, 4, '#b0447a'); r(1, 6, 10, 4, '#b0447a'); r(1, 10, 10, 1, '#f7c94a'); r(5, 3, 2, 2, '#e870a8'); r(3, 5, 1, 5, '#8a2f5c'); r(8, 5, 1, 5, '#8a2f5c'); },
  wine:r => { r(5, 0, 2, 1, '#c9a06a'); r(5, 1, 2, 2, '#2f6a3a'); r(4, 3, 4, 9, '#2f6a3a'); r(4, 3, 1, 9, '#4a8a52'); r(4, 6, 4, 3, '#fff6e0'); r(5, 7, 2, 1, '#e84537'); },
  plant:r => { r(3, 8, 6, 4, '#bd6c4a'); r(2, 7, 8, 1, '#d98a64'); r(5, 3, 2, 4, '#4aa04a'); r(2, 4, 3, 2, '#6cc06c'); r(7, 3, 3, 2, '#6cc06c'); r(5, 0, 2, 2, '#e84570'); r(4, 1, 1, 1, '#f7c94a'); r(7, 1, 1, 1, '#f7c94a'); },
  lute:r => { r(1, 6, 6, 6, '#c08040'); r(2, 5, 4, 1, '#c08040'); r(1, 6, 1, 6, '#dba060'); r(3, 8, 2, 2, '#3f2631'); r(6, 4, 2, 2, '#7a4a32'); r(8, 2, 2, 2, '#7a4a32'); r(10, 0, 2, 2, '#f7c94a'); },
  charm:r => { r(5, 0, 2, 3, '#c8b090'); r(3, 3, 6, 7, '#e84537'); r(4, 4, 4, 5, '#f7c94a'); r(5, 5, 2, 3, '#e84537'); r(5, 10, 2, 2, '#f7c94a'); },
};
const cwArt = k => akArt('cw_' + k, 12, 12, CW_ART[k] || CW_ART.novel);
const CW_URL = {}; const cwImg = k => { try { const u = CW_URL[k] || (CW_URL[k] = cwArt(k).toDataURL()); return `<img src="${u}" width="32" height="32" alt="" draggable="false" style="image-rendering:pixelated;display:block">`; } catch (e) { return '<b>?</b>'; } };   // 泡泡裡的那張（bubq.js bqDraw）

// ---------- 規則：現在能不能停下來 ----------
const cwLive = () => !!(S && S.bq && S.bq.q && S.bq.q.key === 'carwant');
const cwToday = () => !!(S && S.cw && S.cw.d === dk());
// 今天他看上哪一樣（一天只決定一次，不會每走一步重抽）
function cwPick(h){ const C = cwSt(); if (C.pk && C.pk.d === dk() && C.pk.hn === h.name) return C.pk.k; let ks = hobKs(h).filter(k => HOBBY[k] && CW_NM[k]); if (!ks.length) ks = (HOB_T[h.trait] || ['novel']).filter(k => k !== 'wine' && HOBBY[k] && CW_NM[k]);   /* 少年又只喜歡酒：照個性挑別的（跟 wallet.js hobPick 一樣） */ if (!ks.length) return null; C.pk = { d:dk(), k:pick(ks), hn:h.name }; return C.pk.k; }
function cwOk(h){ try {
  if (!S || offline || (typeof OFFP !== 'undefined' && OFFP) || !h || h !== H()) return false; const hr = hourOf(), C = cwSt();
  if (hr < CW_H[0] || hr > CW_H[1] || S.day < CW_M0 || (C.m === S.day && C.mh === h.name) || C.d === dk() || C.pend) return false;   // 一個月一次；今天停過了也不再停
  if (S.tut && S.tut.on && S.tut.m1 && !S.tut.wh && S.day >= 2 && S.day <= 3) return false;   // 第 3 個月初「接下來會碰到的事」那張卡還沒看
  if (tNew() || !t1Free() || (typeof tutCur !== 'undefined' && tutCur) || (S.tut && S.tut.line)) return false;   // 教學還掛著
  if (!dshOn() || dsh().rf1 === shNow() || f3Cam.bye || (f3Cam.d != null && !f3CarUp())) return false;   // 商隊在、不是它第一天來、不是正在進來或收攤
  if (S.featWk === dk() || S.featHd === dk()) return false;   // 今天跳過新功能介紹卡：一次只講一件事
  if (S.agOut || S.q || S.bq || (S.qq && S.qq.length) || S.needPick || bqHide() || popBusy() || (typeof lfeBusy === 'function' && lfeBusy()) || defWeek() || cnTourDay() || tourRound() >= 0) return false;   // 你不在村子、有別的泡泡和問題、有卡片或演出、怪物潮、比賽日
  if (h.hw || h.dlv || h.dlv2 || h.fighting || h.target || heroHidden(h) || !['home', 'hunt', 'mission', 'idle'].includes(h.act)) return false;   // 受傷、帶著人、還在打
  if (h.mission && (mPhase(h) !== 'back' || h.mission.comp || nightJob(h.mission))) return false; if (h.qGo === dk()) return false;   // 晚上要上工
  if (h.leg && (h.leg.mode !== 'walk' || (h.leg.enc && !h.leg.done2) || h.leg.stop > performance.now())) return false;   // 坐車、騎馬、傳送不停；路上正碰到人也不停
  if (h.tx > GX + 1.5 || heroMap(h) !== 'wild' || layY(h.y) !== 0) return false;   // 要是正走回村子、走在地面那條路上
  if (lzBoss(h) || lzTwo() || (h.lzWant && h.lzWant.day === dk() && (h.lzWant.with || h.lzWant.id || h.lzWant.vs)) || (S.lz && S.lz.day === dk() && !S.lz.done)) return false;   // 今晚你約了他、他跟朋友有約
  if (bigNext(h) >= 0 || CKB.night()) return false;   // 今晚他有事要說（他人還在野外，不能用 bigWant、CKB.eve：那兩個要人在村子才算）
  const k = cwPick(h); return !!k && (S.gold || 0) >= cwP(k);   // 事務所的錢不夠就不停（不會問一個你答應不了的）
} catch (e) { console.error(e); return false; } }
// 走到攤子靠村子那一側：停下來，泡泡冒出來
function cwArrive(h){ const X = cwX(); if (!(h.x <= X + 2 && h.x >= X - 14) || !cwOk(h)) return false;
  const C = cwSt(), k = cwPick(h), p = cwP(k), tip = !S.cwTip && !noTut() ? 1 : 0;
  const q = { key:'carwant', text:cwLine(CW_ASK, h, k), opts:[`買給他（${fmt(p)} 金）`, '下次吧'], data:{ k, p, tip, wk:dk() }, bid:Date.now() + '' + Math.floor(Math.random() * 1e4) };
  S.bq = { q, hn:h.name, wk:dk(), h0:hourOf(), slot:'pm', seen:0, fade:0 }; C.d = dk();
  if (typeof bqTipSay === 'function') bqTipSay(); bqDraw(); save(); return true; }
// 他現在是不是站在攤子前（泡泡掛著、問題框開著、或正在演）
const cwNear = h => heroMap(h) === 'wild' && Math.abs(h.x - cwX()) <= 20 && layY(h.y) === 0;
const cwAnim = () => { const A = CW_A; if (!A) return null; const now = performance.now(); if (A.t0 ? now - A.t0 > CW_MS[A.kind] : now - A.t > 8000) { CW_A = null; if (A.kind === 'buy') cwGot(true);   /* 你沒在看那一段（鏡頭在別處）：演不到，心情、紀錄、謝謝那句照樣給 */ cwGo(); return null; } return A; };
// 東西交到他手上、收好了：這時候才加心情、寫紀錄、說謝謝（錢在你按下去時就扣了）。演到一半關掉遊戲：下次打開補上心情和紀錄，不重演、不重說
function cwGot(talk){ const C = cwSt(), P = C.pend, h = S && H(); if (!P) return; C.pend = null; if (!h || h.name !== P.hn) { save(); return; }
  const m0 = Math.round(h.mood); adj('mood', CW_UP); const dm = Math.round(h.mood) - m0; sysSee(`（買了${cwNm(P.k)}給${h.name}，花了 ${fmt(P.p)} 金）`);
  if (talk && !offline) { if (dm && typeof pref !== 'undefined' && pref.fx) toast(`心情 +${dm}`); TALKN++; try { say(cwLine(CW_YES, h, P.k)); } finally { TALKN--; } } save(); renderAll(); }
// 時鐘：站著等跟他傍晚在村裡走路一樣放慢；遞東西那幾秒幾乎停住（main.js slowMul）
const cwSlow = () => { try { const h = S && H(); if (!h || offline) return null; if (cwAnim()) return .05; return cwLive() && cwNear(h) ? SLOW_MUL : null; } catch (e) { return null; } };
const cwHold = h => !!S && !offline && h === H() && ((cwLive() && cwNear(h)) || !!cwAnim());
function cwGo(){ try { const h = S && H(), L = h && h.leg; if (L) L.etaH = null; } catch (e) {} }   // 站了一陣子：預計幾點到重算，上面那行字才不會寫已經過了的時間
{ const w0 = wildWay; wildWay = function(h){ try { if (cwHold(h) || (h === S.hero && cwArrive(h))) return [h.x, h.y]; } catch (e) { console.error(e); } return w0(h); }; }
// 上面那行字
const cwTxt = h => { try { return cwHold(h) ? '在商隊前面看東西' : ''; } catch (e) { return ''; } };
// 這晚不再冒「要不要一起去」（一晚只問一件）
{ const a0 = ask; ask = function(key, text, opts, data, days){ if (key === 'lzJoin' && !offline && cwToday()) { try { bqAuto({ key, text, opts, data:data || {} }, false); } catch (e) { console.error(e); } return; } return a0(key, text, opts, data, days); }; }

// ---------- 回答 ----------
// 沒點到晚上 9 點、隔天才回來：bqAuto 會來叫（i＝-1），跟按「不說話」分開
{ const b0 = bqAuto; bqAuto = function(q, log){ if (!q || q.key !== 'carwant') return b0(q, log); CW_AUTO = { seen:!!q.vis && !!log }; try { return b0(q, log); } finally { CW_AUTO = null; } }; }
QH.carwant = function(i, d){ const h = H(), C = cwSt(); if (!h || !d || !HOBBY[d.k]) return;
  const gone = !CW_AUTO && (d.wk != null && d.wk !== dk() || !cwNear(h));   // 問題框開著就關掉遊戲、隔天才回來，或他已經不在攤子前：當成沒點，不買、不扣
  if (CW_AUTO || gone) { if (gone || CW_AUTO.seen) { C.m = S.day; C.mh = h.name; sysSee(`（${h.name}在商隊前面站了很久，最後自己走回村子了）`); } cwGo(); save(); return; }   // 泡泡真的冒出來過才算這個月發生過、才寫紀錄；不扣心情
  C.m = S.day; C.mh = h.name; const nm = cwNm(d.k), now = performance.now();
  if (i === 0 && (S.gold || 0) >= d.p) {   // 買給他：錢先扣，才演；心情和紀錄等東西交到他手上（cwGot）
    S.gold -= d.p; finAdd('treat', -d.p, `買${nm}給${h.name}`); const o = hobOf(h); o[d.k] = (o[d.k] || 0) + 1; C.pend = { k:d.k, p:d.p, hn:h.name };
    if (!offline) CW_A = { kind:'buy', k:d.k, t:now, t0:0, x0:0, hn:h.name }; else cwGot(false); }
  else { adj('mood', CW_DN); say(cwLine(CW_NO, h, d.k)); sysSee(`（沒買${nm}，${h.name}多看了一眼才走）`); if (!offline) CW_A = { kind:'no', k:d.k, t:now, t0:now, hn:h.name }; }
  save(); };
// 第一次問：問題框裡多一句「這是他自己想要的。」（關掉教學的人沒有）
{ const r0 = renderReplies; renderReplies = function(){ r0.apply(this, arguments); try { const q = S && S.q, bx = $('qbox'); if (!q || q.key !== 'carwant' || !(q.data || {}).tip || !bx || bx.hidden || bx.querySelector('.cwtip')) return; const t = bx.querySelector('.qbt'); if (!t) return; const e = document.createElement('small'); e.className = 'cwtip'; e.textContent = '這是他自己想要的。'; e.style.cssText = 'display:block;opacity:.75;margin-top:2px'; t.appendChild(e); if (!S.cwTip) { S.cwTip = 1; save(); }   /* 真的畫出來就算看過，下次不再出現 */ } catch (e) {} }; }

// ---------- 每半秒看一次：記「這個月發生過」、收掉對不上的泡泡 ----------
function cwTick(){ try { if (!S || offline || (typeof OFFP !== 'undefined' && OFFP)) return; const h = H(), b = S.bq; cwAnim(); if (CW_A && (!h || h.name !== CW_A.hn)) CW_A = null;
  const C = cwSt(); if (C.pend && !CW_A) cwGot(false);   // 上次演到一半就關掉遊戲：心情和紀錄補上
  if (!h || !b || b.q.key !== 'carwant') return;
  if (b.q.vis && dk() === b.wk && !(C.m === S.day && C.mh === h.name)) { C.m = S.day; C.mh = h.name; save(); }   // 泡泡真的在畫面上冒出來過，才算這個月發生過
  if (S.q && S.q.bid === b.q.bid && (dk() !== b.wk || !cwNear(h))) { S.q = null; S.bq = null; bqAuto(b.q, true); renderReplies(); bqDraw(); save(); renderAll(); return; }   // 問題框開著就關掉遊戲、隔天才回來：框收掉，當成沒點
  if (b.open || S.q || dk() !== b.wk || h.name !== b.hn) return;   // 問題框開著、隔天才回來、換了勇者：交給泡泡原本的收法（bubq.js bqTick）
  if (!cwNear(h) || h.hw || h.fighting || ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act)) { S.bq = null; if (!b.q.vis) C.d = null; bqDraw(); save(); renderAll(); return; }   // 他已經不在攤子前了（受傷被擡走）：泡泡安靜收掉，不扣心情；沒冒出來過的，今天還可以再停一次
  if (hourOf() >= CW_END) { S.bq = null; bqAuto(b.q, true); bqDraw(); save(); renderAll(); }   // 你一直開著選單，泡泡不會自己收：到這個時間由這裡照「沒點」收掉，放他回家
} catch (e) { console.error(e); } }
setInterval(cwTick, 500);

// ---------- 畫面：他站在攤子前、夥計把東西拿過來、他舉起來 ----------
// 夥計平常來回搬貨的位置（跟 feel3.js f3Caravan 同一條算式），和他手上有沒有箱子
const cwLoopX = (now, sx) => { const w = f3Lp(now, 12000), bx = w < .3 ? 24 * flIO(w / .3) : w < .5 ? 24 : w < .8 ? 24 * (1 - flIO((w - .5) / .3)) : 0; return sx - 23 - bx * 1.2; };
const cwLoopBox = now => { const w = f3Lp(now, 12000); return w >= .45 && w < .85; };
const cwItem = (k, x, y, a = 1) => { const c = cwArt(k), al = ctx.globalAlpha; ctx.globalAlpha = al * a; ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); ctx.globalAlpha = al; };
// 夥計：買的那段由這裡畫（回傳 true＝feel3.js 不用再畫他）。先等他手上沒箱子，再從他當下站的地方走過來，遞完走回他原本該在的位置（頭尾都接得上，不會跳）
function cwHelper(now, sx, y, Q){ const A = cwAnim(), h = S && H(); if (!A || A.kind !== 'buy' || !h) return false;
  if (!A.t0) { const w = f3Lp(now, 12000); if (!(w >= .85 || w < .31)) return false;   /* 等他放下箱子、空著手：這樣 2.3 秒後交回原本的來回時，他最多剛走到車子旁邊正要搬下一箱，箱子不會在半路冒出來 */ A.t0 = now; A.x0 = cwLoopX(now, sx); }
  const q = now - A.t0, hx = h.x + 13, back = flIO(flK(q, 1500, 2300)), go = flIO(flK(q, 150, 800)); if (q >= 2300) return false;
  const x = q < 1500 ? A.x0 + (hx - A.x0) * go : hx + (cwLoopX(now, sx) - hx) * back, mv = q > 150 && q < 800 && Math.abs(hx - A.x0) > 1 || q > 1500, carry = q < 800, give = q >= 800 && q < 1200;
  flMan(Q, x, y + 3, now, { moving:mv, left:q < 1500 ? true : cwLoopX(now, sx) < x, armF:carry ? 'up' : give ? 'out' : 0, armB:carry ? 'up' : 0, expr:'happy' });
  if (carry) cwItem(A.k, x - 1, y - 9 - Math.round(flK(q, 0, 220) * 5));   // 從圍裙裡拿出來、舉高（舉高後底邊在 y − 14，跟他平常搬的箱子一樣高）
  return true; }
// 他：站著看攤子；買了＝接過來、舉高、跳兩下；沒買＝低頭一下
function cwHero(h, x, y, now){ if (!cwHold(h)) return false; const A = cwAnim(), q = A && A.t0 ? now - A.t0 : -1; let o = { moving:false, left:false, noEmo:true, expr:'normal', armed:true }, up = 0, it = null;
  if (A && A.kind === 'buy') { o.expr = 'happy';
    if (q < 0) { const hp = flHop(now % 900, 3); up = hp[0]; if (hp[1]) o.sq = hp[1]; }   // 等夥計拿過來：開心得小跳
    else if (q >= 800 && q < 1200) { const k = flK(q, 800, 1200); o.armF = 'out'; it = [x + 12 - k * 12, CARY - 14 + (y - 21 - (CARY - 14)) * k - Math.round(Math.sin(k * Math.PI) * 5), 1]; }   // 從夥計手上（他站在路後面，比較高）過來，同一格畫面換手
    else if (q >= 1200) { o.armF = 'up'; const u = q - 1300, hp = u >= 0 && u < 1500 ? flHop(u % 750, 6) : [0, 0]; up = hp[0]; if (hp[1]) o.sq = hp[1]; const e = flK(q, CW_MS.buy - 500, CW_MS.buy - 150); it = [x, y - 21 - up + e * 12, 1 - e]; if (e > 0) o.armF = 'chest'; }   // 舉高、跳兩下，最後收進懷裡
    if (q >= CW_MS.buy - 150) cwGot(true); }   // 收好了才說謝謝、加心情、寫紀錄（說話的泡泡不會蓋住舉著的東西）
  else if (A && A.kind === 'no') { o.expr = 'sad'; if (q > 250 && q < 1300) o.sq = 1; o.left = q > 1300; }
  else if (now % 5200 < 900) o.armF = 'chest';   // 等你的時候：偶爾把手放在胸前，探頭看
  drawSprite(ctx, h, Math.round(x), Math.round(y - up), false, now, o);
  if (it && it[2] > 0) cwItem(A.k, it[0], it[1], it[2]);
  if (A && A.kind === 'buy' && q >= 1200 && typeof flBurst === 'function') flBurst(x, y - 24, q, 1200, 10, ['#fff6c8', '#f7c94a', '#ffffff'], 7, 22, 520);
  return true; }
if (typeof SKW !== 'undefined' && SKW && typeof SKW.hero === 'function') { const s0 = SKW.hero; SKW.hero = function(h, x, y, d, now){ try { if (cwHero(h, x, y, now)) return true; } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
