// §D4-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · trait_act.js：性格動作（方絢 12/22：每種性格一個一眼看得懂的動作＋一句短話，「以簡單、易懂來規劃」；
//   草圖 專案資料夾 性格看得出來/草圖_撤退_10種性格.gif、草圖_受輕傷_10種性格.gif「可以」；事件順序表 A～D「可以」）
// 只看主性格。撤退（沒受傷）演撤退動作，受輕傷演受傷動作，兩個不會一起演；重傷、瀕死、臨陣逃跑、你叫他回村、有人跟著的委託、闖村、紮營被摸、委託中碰到的精英怪、寶箱怪、陷阱、滑倒、離線都不演。
// 順序：最後一下的傷害數字飄完 → 時鐘停住、怪停手，他演動作、頭上冒一句話（約 1.5 秒）→ 才做原本的事（走回村子／一跛一跛走回去／委託失敗）。
// 第 1 個月差點受傷：開演那一刻血回到六成，演撤退動作，話照原本「呼……差點受傷」（sim.js m1NoHurt）；教學框開著：只演動作、不說性格那句。
// 演出只放在這個頁面裡（不存檔）：切到別的畫面時立刻收尾，結果照算，不會停在半路。
'use strict';
let TA = null, TA_HS = null;   // TA_HS：這次受傷已經說過性格那句（記在哪一週），injure 就不再喊痛
// 每種第一句是方絢看過草圖的那句（第一次一定說這句），後面兩句輪著說，免得每次都一樣
const TA_L = {
  ret:{
    brave:['我還能打……', '別以為我怕你……', '下次站到最後的是我……'],
    careful:['先撤再說！', '安全第一，快走！', '不能再打了，走！'],
    hot:['下次一定贏！', '你給我等著！', '我還會回來的！'],
    calm:['今天到這裡。', '差不多了，回去。', '再打下去不划算。'],
    curious:['牠會怕什麼呢？', '牠剛剛那招怎麼用的？', '下次換個打法試試。'],
    loyal:['老闆，我先撤了。', '老闆，我這就回去。', '先跟老闆說一聲。'],
    proud:['這次不算！', '是我讓你的！', '哼，下次認真打！'],
    rash:['哎唷！快走快走！', '痛！不打了不打了！', '早知道就先走了！'],
    timid:['你、你有在看我吧？', '我、我先走了！', '好可怕……我要回去！'],
    cheery:['沒事沒事，明天再來！', '今天玩夠了，回家囉！', '下次就會贏了啦！'] },
  hurt:{
    brave:['這點傷，不算什麼！', '我還站得住！', '小傷而已！'],
    careful:['先看看傷口……', '還好傷得不深……', '得快點回去包起來……'],
    hot:['好痛！可是我沒輸！', '痛死了！下次換我！', '好痛！氣死我了！'],
    calm:['受傷了。回去吧。', '嗯，被打中了。', '不深。走回去就好。'],
    curious:['原來是這樣受傷的！', '原來會痛在這裡……', '下次要躲這一邊！'],
    loyal:['老闆，別擔心我。', '老闆，我走得回去。', '老闆，是小傷。'],
    proud:['才、才不痛！', '剛剛是我沒站好！', '不准看！'],
    rash:['痛痛痛！快回去！', '好痛！快快快！', '哇！怎麼這麼痛！'],
    timid:['我、我就知道會痛……', '好痛……我想回家……', '嗚……早點走就好了……'],
    cheery:['哈哈，被打中了！', '哎呀，小傷小傷！', '好痛！哈哈哈！'] },
};
// 演多久（毫秒）
const TA_MS = { ret:{ brave:900, careful:200, hot:760, calm:760, curious:260, loyal:480, proud:860, rash:640, timid:620, cheery:640 }, hurt:{} }, taMs = (m, k) => TA_MS[m][k] || 1500;
const taM1 = () => !clinicOn() && (S.gen || 1) === 1;   // 第 1 個月不受傷（§D4-2c）
const taInj = inj => inj === 'heavy' && typeof t1Safe === 'function' && t1Safe() ? 'light' : inj;   // 新手前兩個月重傷會改成輕傷（tut1.js），先換算好再決定演什麼
const taKind = inj => !inj || taM1() ? 'ret' : taInj(inj) === 'light' ? 'hurt' : null;   // 重傷照原本的，不演
const taTut = () => { const b = $('tutB'); return !!(S.tut && S.tut.on && typeof tNew === 'function' && tNew() && b && !b.hidden); };
const M1_SAY = ['呼……差點受傷，還好藥水帶得夠', '呼……藥水沒了，差點受傷'], m1Line = h => potTot(h) > 0 && PD.wD === dk() ? '呼……差點受傷，還好退得快' /* §D4-藥-連 藥水還有剩卻撤了 */ : M1_SAY[potTot(h) > 0 ? 0 : 1];   // 第 1 個月差點受傷說的那句（sim.js m1NoHurt 也用這一份）：身上沒藥水就不說帶得夠
function taSay(h, m, line){ if (M1_SAY.includes(line)) h.m1Say = dk();   // 第 1 個月那句跟動作一起說，m1NoHurt 就不再說一次
  const T = TA_L[m][h.trait]; if (!T) return; if (m === 'hurt') TA_HS = dk();   // 真的說出口才記，injure 才不再喊痛
  if (line) { BUB.q = []; if (BUB.cur && !BUB.cur.pin) BUB.cur = null; TALKN++; try { say(line); } finally { TALKN--; } return; }   // 打守門：說守門那句；跟第 1 個月那句一樣要留在紀錄裡
  const N = h.taN = h.taN || {}; const t = N[m] ? pickS(T) : T[0]; N[m] = 1;
  BUB.q = []; if (BUB.cur && !BUB.cur.pin) BUB.cur = null;   // 前面還沒說完的閒話先收掉，這句要跟動作一起出來
  say(t);
  if (m === 'ret' && h.trait === 'timid' && !S.timidTip && !(typeof tNew === 'function' && tNew()) && (typeof featOn !== 'function' || featOn('tlk'))) { S.timidTip = 1; say('老闆，按「互動」傳「鼓勵」給我，我就敢多打一會兒。'); } }   // 整局一次：他自己講，引導玩家去按（新手前兩個月過了、互動開了才說）
// 最後一個數字（打出去的、被打的）飄完要多久
const taFxMs = fx => Math.max(fxEnd(fx) + HIT_LIFE, fx.took && fx.took.length ? fxTook(fx) + (fx.took.length - 1) * HIT_GAP + HIT_LIFE : 0);
// 第 1 個月：開演那一刻喝藥水撐住，血回到六成、血條旁邊浮出 +數字
function taDrink(A){ if (!A.m1) return; A.m1 = 0; const h = A.h, v = .6 - h.hp; if (v <= 0) return; h.hp = .6; if (typeof potNum === 'function' && !document.hidden && potTot(h) > 0 /* 沒藥水就不飄加血 */) potNum('hp', Math.round(v * maxHp(h))); }
// 演到一半你叫他撤退、回村：先照算這次的結果，不能躲掉已經演出來的傷（life.js doCmd）
const taCut = () => { if (!TA) return false; taEnd(); return true; };
// 開演。回傳 true＝這裡接手了，done 會在演完（看不到就馬上）做；false＝不演，呼叫的地方照原本做
function taGo(m, h, foe, fx, o, done){
  if (offline || TA || !m || h !== H() || !TA_L[m][h.trait]) return false;
  const m1 = !!o.inj && taM1(), tut = taTut(), m1s = m1 && !o.nd && !tut && h.m1Say !== dk(), line = o.line || (m1s ? m1Line(h) : ''), mute = !line && (m1 || tut); if (m1) h.hp = Math.max(h.hp || 0, .01);
  let seen = false; try { seen = curView() === heroMap(h) && tfSeen(h.x, h.y) && !wpBusy() && !mapCovered(); } catch (e) { console.error(e); }
  if (!seen) { if (m1) h.hp = Math.max(h.hp, .6); if (!mute) taSay(h, m, line); done(); return true; }
  const d = foe && foe.x < h.x ? -1 : 1, R = ZONES[foe && foe.z >= 0 ? foe.z : h.mission && h.mission.z >= 0 ? h.mission.z : Math.max(0, h.zone)].rect;
  TA = { m, k:h.trait, h, act:h.act, d, x0:h.x, lo:Math.min(h.x, R[0] + 8), hi:Math.max(h.x, R[2] - 8), t:-(fx ? Math.max(0, fx.t + taFxMs(fx) - performance.now()) : 0), at:performance.now(), mute, m1, line, swing:!o.rash, said:0, done };
  h.tx = h.x; h.ty = h.y; return true; }
function taEnd(){ const A = TA; if (!A) return; TA = null; if (!S || A.h !== H()) { TA_HS = null; return; } taDrink(A); if (['dead', 'retired', 'left', 'dying'].includes(A.h.act)) { TA_HS = null; return; }
  if (A.m === 'ret' && A.h.act !== A.act) return;   // 演的時候你叫他去做別的：撤退已經不用做了；受傷照樣要算
  if (!A.said && !A.mute) taSay(A.h, A.m, A.line);
  try { A.done(); } catch (e) { console.error(e); } }
// 每一格問一次（main.js slowMul）：演出時時鐘停住；選單、問題、暫停時演出也停住
function taSlow(){ const A = TA; if (!A) return null; const now = performance.now(), dt = Math.min(100, Math.max(0, now - A.at)); A.at = now;
  if (A.h !== H()) { TA = TA_HS = null; return null; }
  if (wpBusy()) return 0;
  A.t += dt; if (A.t < 0) return 0;
  if (!A.said) { A.said = 1; taDrink(A); if (!A.mute) taSay(A.h, A.m, A.line); }
  const P = taPose(A, A.t), x = A.x0 + P.dx * A.d; A.h.x = clamp(x, A.lo, A.hi); A.h.tx = A.h.x; A.h.ty = A.h.y;
  if (A.t >= taMs(A.m, A.k) || (P.run && x !== A.h.x && A.t > 700)) { taEnd(); return TA ? 0 : null; }   // 跑到這一區的邊上就提早收
  return 0; }
// 切走之前收尾（在 main.js 存檔之前）
document.addEventListener('visibilitychange', () => { if (!document.hidden || !TA || !S) return; taEnd();
  try { const h = H(); if (h && h.act === 'mission' && h.mission && h.mission.lv && h.mission.lv.done && !escortHold(h) && !stHold(h)) resolveMission(); } catch (e) { console.error(e); } });   // 委託也當場結算，不然離線那幾週照常過，回來才受傷
// 姿勢：dx 往怪的方向是正、dy 往下是正（一格＝一個像素）；face 1＝臉朝怪、-1＝背對怪；puff 腳下的塵土 [dx, 過了多久]；mail 信封飛了多久
function taPose(A, a){ const s = { kind:'idle', f:0, dx:0, dy:0, face:1, armed:true, puff:[] }, k = A.k;
  const walk = (x0, t0, v, ms, face) => { s.kind = 'walk'; s.f = Math.floor((a - t0) / ms) % 4; s.dx = x0 - (a - t0) / 1000 * v; s.face = face == null ? -1 : face; };
  const swing = t0 => { const q = a - t0; if (q >= 0 && q < 420) { s.kind = 'attack'; s.f = Math.min(5, Math.floor(q / 70)); } };
  if (A.m === 'ret') {
    // 方絢 12/31 看動圖「可以」：各演各的一小下，演完馬上轉身跑（跑的樣子在下面 pkRunPose）
    if (k === 'brave') { if (a < 420) { walk(0, 0, 19, 125, 1); } else { s.dx = -8; s.kind = 'attack'; s.f = a < 600 ? 0 : 1; } }   // 往後退幾步，還舉著武器
    else if (k === 'hot') { s.expr = 'angry'; if (a >= 200) { s.kind = 'attack'; s.f = Math.min(5, Math.floor((a - 200) / 80)); } }   // 不甘心，再揮一下
    else if (k === 'calm') { s.armed = a < 380; s.face = a < 420 ? 1 : -1; }   // 收起武器、轉身
    else if (k === 'loyal') { if (a < 240) s.dy = 2; }   // 先鞠個躬（信等甩掉怪才寄）
    else if (k === 'proud') { s.expr = 'angry'; s.dy = a % 430 < 210 ? -3 : 0; if (a % 430 >= 210) s.puff.push([-9, a % 430 - 210], [9, a % 430 - 210]); }   // 跺腳
    else if (k === 'rash') { if (A.swing && a < 420) swing(0); else { s.dx = -4; s.dy = -3; } }
    else if (k === 'timid') { s.expr = 'sick'; if (a < 200) s.dy = -4; else s.kind = 'crouch'; s.dx = Math.floor(a / 60) % 2 ? 1 : -1; }
    else if (k === 'cheery') { s.armed = false; s.dy = -Math.round(Math.abs(Math.sin(a / 320 * Math.PI)) * 5); }
  } else {
    if (k === 'brave') { if (a > 150) { s.kind = 'attack'; s.f = 0; } }
    else if (k === 'careful') { if (a > 150) { s.kind = 'crouch'; s.face = -1; } }
    else if (k === 'hot') { const h = a % 420; if (a < 840) s.dy = h < 70 ? 1 : h < 300 ? -4 : 0; }
    else if (k === 'calm') { if (a > 500 && a < 800) s.dy = 1; }
    else if (k === 'curious') { if (a < 400) walk(0, 0, -20, 140, 1); else s.dx = 8; }
    else if (k === 'loyal') { s.face = -1; s.armed = false; if (a > 250) s.mail = a - 250; }
    else if (k === 'proud') { s.expr = 'angry'; s.face = a > 200 ? -1 : 1; }
    else if (k === 'timid') { if (a > 150) { s.kind = 'crouch'; s.dx = Math.floor(a / 70) % 2 ? 1 : -1; } }
    else if (k === 'cheery') { if (a < 650) s.kind = 'crouch'; else if (a < 1000) s.dy = -Math.round(Math.sin(Math.PI * (a - 650) / 350) * 5); }
    else if (k === 'rash') { if (a < 1200) s.face = Math.floor(a / 150) % 2 ? 1 : -1; }
  }
  return s; }
// 新畫的兩張小圖：腳下的塵土、忠誠寄的信封（外框兩格，haSpr 自動加）
const taPuff = () => haSpr('ta_puff', ['.PP.', 'PPPP', 'pPPp'], { P:'#fff4d8', p:'#d9c49a' });
const taMail = () => haSpr('ta_mail', ['lwwwwwwwwl', 'wlwwwwwwlw', 'wwlwwwwlww', 'wwwlrrlwww', 'wwwwrrwwww', 'wwwwwwwwww'], { w:'#f4ecd0', l:'#8a6f4e', r:'#d04a5a' });
function taBlit(c, cv, x, y, al){ const t = c.getTransform(), p = Math.max(1, Math.round(t.a)); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha *= al;
  c.drawImage(cv, Math.round(t.a * x + t.e) - Math.round(cv.width / 2) * p, Math.round(t.d * y + t.f) - cv.height * p, cv.width * p, cv.height * p); c.restore(); }
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){
  const A = TA; if (!A || A.t < 0 || c !== ctx || !S || h !== A.h || lying) return d0(c, h, x, y, lying, now, opt);
  const s = taPose(A, A.t), left = s.face * A.d < 0;
  s.puff.forEach(([dx, q]) => { if (q < 300) taBlit(c, taPuff(), A.x0 + FGT.off + dx * A.d, y - Math.round(q / 130), 1 - q / 330); });
  d0(c, h, x, y + s.dy, false, now, { moving:s.kind === 'walk', left, armed:s.armed, tw:1, pose:[s.kind, s.f], expr:s.expr, noEmo:true });
  if (s.mail != null && s.mail < 1000) { const u = s.mail / 1000; taBlit(c, taMail(), x - A.d * (12 + u * u * 36), y - 8 - Math.round(Math.sin(u * 2.2) * 6), u > .8 ? (1 - u) / .2 : 1); }
}; }
// §D4-逃 逃跑的樣子（pack.js h.fl）：冷靜的收起武器跑、樂天的邊跑邊跳、探路的一直回頭看、急躁和膽小的一臉慌張
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (opt || lying || c !== ctx || !S || h !== H() || !h.fl || TA || !PKP || h.fl.dr > 0) return d0(c, h, x, y, lying, now, opt);
  const k = h.trait, gx = h._wayX != null && Math.abs(h._wayX - h.x) > .6 ? h._wayX : h.tx, up = h._wayX == null || Math.abs(gx - h.x) > .6, back = k === 'curious' && Math.floor(now / 420) % 2;
  return d0(c, h, x, y - (k === 'cheery' ? Math.round(Math.abs(Math.sin(now / 150)) * 3) : 0), false, now, { moving:true, left:up ? gx < h.x !== !!back : false, armed:k !== 'calm' && k !== 'cheery', tw:1, expr:k === 'timid' || k === 'rash' ? 'sick' : undefined, noEmo:true }); }; }
