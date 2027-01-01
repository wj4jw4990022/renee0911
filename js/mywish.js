// §B4-3-做 §B4-3-戰　心願「怎麼做到」和「向對手下戰帖」（方絢 12/30「想打敗ＸＸ，可是不知道怎麼打敗怎麼打贏」→ 選甲「鬥技場多一張下戰帖」）
// 順序表、方絢定的 11 題：專案資料夾 改動日誌/1230_心願看得懂_討論中.md
'use strict';
// 方絢定的數字：對手是他「不含暫時加成」戰力的 95%～105%（1/1 改；存的是倍數 dm，真的打的算法在 duel.js）、輸了隔 8 週才能再下、5 級以上才會許、到期那個月已經排了的最多再等 1 個月（4 週）
const MWD = { lo:.95, hi:1.05, cool:8, lv:5, late:1 };
const mwName = rv => `向${rv.name}下戰帖`;
const mwRv = () => { const n = typeof npc === 'function' ? npc('rival') : null; return n && n.alive && !n.gone ? n : null; };

// ---------- 這個心願是哪一種（照已經存著的欄位認，舊存檔也認得出來）----------
function wishKind(h, w){ if (!w) return '';
  if (w.k === 'gear') return 'gear'; if (w.k === 'rest') return 'rest'; if (w.k === 'drink') return youth(h) ? 'snack' : 'drink'; if (w.k === 'money') return 'money';
  if (w.k === 'boss') return 'boss'; if (w.k === 'treasure') return 'treasure'; if (w.k === 'steady') return 'steady'; if (w.k === 'friends') return 'friends';
  if (w.k === 'zone') return /報仇/.test(w.n) ? 'revenge' : /看看/.test(w.n) ? 'see' : /冒險/.test(w.n) ? 'adventure' : 'zone';
  if (w.k === 'cnt') return { mission:'fame', drink:'food', married:'family', partner:'love', duelWin:'duel', hero:'protect', praise:'praise', self:'self' }[w.hook] || (w.hook === 'lvup' ? (w.t >= 5 ? 'honor' : 'lvup') : '');
  return ''; }
// 台詞裡要填的字（大事 18 用，drama.js wishCtx）
function wishVars(h, w){ const v = {}, k = wishKind(h, w), rv = typeof npc === 'function' ? npc('rival') : null; if (!w) return v;
  if (w.k === 'gear') v.武器 = WPN.n[w.t] + WNAME[h.cls];
  if (w.k === 'money') v.錢 = fmt(w.t);
  if (w.k === 'zone' && ZONES[w.z]) { v.地方 = ZONES[w.z].n; v.數 = String(w.t); v.怪 = ZONES[w.z].mon; }
  if (k === 'revenge') v.人 = (String(w.n).match(/替(.+?)報仇/) || [])[1] || '他';
  if (w.k === 'boss') v.魔王 = BOSS.n;
  if (w.k === 'treasure' && TREASURES[w.t]) { v.寶物 = TREASURES[w.t].n; v.地方 = ZONES[TREASURES[w.t].z].n; }
  if (w.k === 'friends') v.數 = String(w.t);
  if (k === 'duel') v.對手 = rv ? rv.name : (String(w.n).match(/打贏(.+)$/) || [])[1] || '他';
  return v; }
// 勇者檔案「心願」旁邊的問號：一句話寫怎麼做到、做到哪了、還剩多久
function wishHow(h, w){ if (!w) return ''; const k = wishKind(h, w), v = wishVars(h, w), p = Math.min(w.p || 0, w.t || 1), left = k === 'duel' ? (S.day >= w.until ? (mwLate(h, w) ? '期限到了，等排好的這一場打完才算。' : '這個月底到期。') : `還剩 ${w.until - S.day} 個月。`) : `每個月底看一次有沒有做到。還剩 ${Math.max(0, w.until - S.day)} 個月。`;
  const T = {
    gear:() => `幫他把武器換成${v.武器}（鐵匠鋪）就實現。`,
    rest:() => `連續讓他放 3 週假、一直放到月底，就實現，中間不能排工作。`,
    drink:() => `請他喝一杯，1 次就實現。`, snack:() => `請他吃一次點心就實現。`,
    money:() => `他自己的錢包存到 ${v.錢} 金就實現（現在 ${fmt(h.wallet)} 金）。`,
    zone:() => `在${v.地方}打倒 ${v.數} 隻怪就實現，自己去打、接委託去打都算（已經 ${p} 隻）。`,
    see:() => `在${v.地方}打倒 ${v.數} 隻怪就實現（已經 ${p} 隻）。`, adventure:() => `在${v.地方}打倒 ${v.數} 隻怪就實現（已經 ${p} 隻）。`,
    revenge:() => `在${v.地方}打倒 ${v.數} 隻怪就實現（已經 ${p} 隻）。`,
    boss:() => `打倒${v.魔王}一次就實現。`,
    treasure:() => `在${v.地方}找到「${v.寶物}」就實現。`,
    fame:() => `做完 ${w.t} 件委託就實現（已經 ${p} 件）。`,
    food:() => `${youth(h) ? '請他吃點心' : '請他喝一杯'} ${w.t} 次就實現（已經 ${p} 次）。`,
    family:() => `他和另一半結婚就實現。`, love:() => `他和喜歡的人在一起就實現。多讓他待在村子裡，也可以幫他撮合。`,
    friends:() => `村子裡跟他要好的人到 ${v.數} 個就實現（現在 ${typeof friendsN === 'function' ? friendsN() : 0} 個）。`,
    duel:() => mwHowDuel(h, w, v),
    lvup:() => `再升 ${w.t} 級就實現（已經升 ${p} 級）。`, honor:() => `再升 ${w.t} 級就實現（已經升 ${p} 級）。`,
    protect:() => `村口防衛戰打贏、魔物闖進村子時他打贏，或他親手救回一個村民，做到一樣就實現。`,
    steady:() => `「沒排程時」連續 10 個月不換就實現（已經 ${clamp(S.day - Math.max(w.from || 0, S.planSet || -99), 0, 10)} 個月）。`,
    praise:() => `稱讚他 ${w.t} 次就實現（已經 ${p} 次）。`,
  }[k];
  return (T ? T() : '') + left; }
function mwHowDuel(h, w, v){ const st = mwState(h);
  if (st === 'won') return `已經打贏${v.對手}了。`;
  if (st === 'go') { const o = mwItem(h); return `戰帖排好了，輪到那一週他就去鬥技場打${v.對手}，贏一次就實現。${o && o.D ? `對手戰力 ${pwN(o.D)}，他現在 ${pwN(typeof dlPow === 'function' ? dlPow(h) : powerN(h))}（都不算暫時的加成）。` : ''}`; }
  if (st === 'cool') { const n = mwCoolLeft(h); return (w.until - S.day + 1) * WK <= n /* 到期那個月的月底才收 */ ? `上次輸了，要再 ${n} 週才能再下戰帖，這次來不及再打了。` : `上次輸了，再 ${n} 週可以再下戰帖。`; }
  if (st === 'soon') return `下一週起，委託頁會多一張「向${v.對手}下戰帖」，排進排程他就去鬥技場打，贏一次就實現。`;
  return `到委託頁排「向${v.對手}下戰帖」，他去鬥技場打，贏一次就實現。對手大約跟他一樣強，兩邊真的打到一邊倒下，不能喝藥水。輸了要隔 ${MWD.cool} 週才能再下。`; }

// ---------- 下戰帖 ----------
const mwItem = h => (S.queue || []).find(x => x.myDuel) || (h.mission && h.mission.myDuel ? h.mission : null);
const mwDuelIn = h => !!((S.queue || []).some(x => x.duel) || (h.mission && h.mission.duel) || (h.offMis && h.offMis.o && h.offMis.o.duel));   // 排程、正在打、先放著的，有沒有一場決鬥
const mwBusy = () => { const h = S && H(); return !!h && (mwDuelIn(h) || !!h.duelLater || (typeof MEET !== 'undefined' && !!MEET.q && !MEET.done && ['duel', 'myDuel'].includes(MEET.q.key))); };   // 同一時間只有一場：對手來下、你去下，兩邊都先看這個
const mwCoolLeft = h => h.mwLose == null ? 0 : Math.max(0, MWD.cool - (dk() - h.mwLose));
const mwIs = h => !!(h && h.wish && wishKind(h, h.wish) === 'duel');
// 現在這個心願走到哪：''（不是這種心願）、won 打贏了還沒演、go 排了或正在打、cool 輸了還在等、soon 下一週才有、card 可以排
function mwState(h){ if (!mwIs(h)) return ''; const w = h.wish;
  if ((w.p || 0) >= (w.t || 1)) return 'won'; if (mwDuelIn(h)) return 'go'; if (mwCoolLeft(h) > 0) return 'cool'; if (dk() <= (w.w0 ?? dk())) return 'soon'; return 'card'; }
const mwCardOn = h => mwState(h) === 'card' && !!mwRv() && !mwBusy() && !offline && !['dead', 'retired', 'left', 'dying', 'gone'].includes(h.act);
// 委託頁多的那一張（pages7.js questOffers）；沒有報酬，不寫 +0 金
function mwCard(h){ if (!mwCardOn(h)) return ''; const rv = mwRv();
  return `<div class="sec2 f16 qbzh">${esc(h.name)}的心願・1 件</div><div class="qkg qkg3"><button class="pb ns qk qs2 qs3 qbz" data-mw="1"><div class="qsh2"><span class="qsi">${IC('心願', 2)}</span><div><b>${esc(mwName(rv))}</b><small>鬥技場・1 週・沒有報酬</small></div></div>
      <div class="qsf qsf2"><b class="qkw2">排進排程</b><span class="qmy">・輸了隔 ${MWD.cool} 週才能再下</span></div></button></div>`; }
// 你按了那一張：排進排程。對手多強在這一刻才定，排程上看到的就是真的打的
function mwQueue(){ const h = H(), rv = mwRv(); if (!mwCardOn(h) || !rv) return;
  if (S.queue.length >= Q_MAX) { toast('排程滿了'); return; }
  S.queue.push({ id:S.day * 100 + 78, urg:1, ag:'arena', kind:'ag', n:mwName(rv), days:1, D:0, dm:Math.round(rand(MWD.lo, MWD.hi) * 1000) / 1000 /* §D1-5-4：存倍數，寫出來的對手戰力跟著他現在的能力走（duel.js dlFixQ） */, z:-1, fame:0, gold:0, share:0, duel:rv.id, myDuel:1, until:h.wish.until + MWD.late + 1 /* 過期由 wishTick 收，不走「委託方很不滿」那條 */, by:null, dgrC:0, pin:0, qs:null });
  if (typeof dlFixQ === 'function') dlFixQ(); S.qKey = S.queue.map(x => x.id).join(','); toast('排好了，輪到那一週他就去'); if (mwCanSay(h)) say(mwL(h, { cheer:[`終於可以跟${rv.name}打一場了！`, '排好了？太好了，我會準備好！'], warm:['排好了？好，我會準備好', `${rv.name}……這次我想贏`], shy:[`……${rv.name}嗎。我、我會準備好`, '……排好了？嗯'], blunt:[`${rv.name}……這次我不會輸`, '排好了？哼，等這天很久了'] }));
  try { if (S.queue.length === 1 && typeof goNow === 'function' && goNow()) runQueue(); } catch (e) { console.error(e); }
  save(); renderAll(); }
// 排進去那一刻他應一句：人在村子、醒著、沒躺床才說；照他的口氣分四種
const mwCanSay = h => !offline && typeof heroMap === 'function' && heroMap(h) === 'vil' && !(h.bedDays > 0) && !(typeof sleeping === 'function' && sleeping()) && !(typeof heroHidden === 'function' && heroHidden(h));
const mwL = (h, T) => pickS(T[typeof toneOf === 'function' ? toneOf(h) : 'warm'] || T.warm);
// 輪不輪得到這一週去（sim.js qCan0）：早上 8 點以後才輪到就等下一週一早（不然來不及演下戰帖、鬥技場那段也看不到）；家裡剛出事的那兩週不去
function mwCanGo(it){ if (!it || !it.myDuel || offline) return true; const h = H(); if (!h) return true;
  if (hourOf() >= 8) return false; if ((typeof famWidQ === 'function' && famWidQ(h)) || (typeof famQuiet === 'function' && famQuiet(h))) return false; return true; }
// 戰帖排著、今天已經過了早上 8 點：這一週不再開始別的委託，下一週一早先打這一場（sim.js runQueue0；不然長委託一件接一件，戰帖永遠輪不到）
const mwWaitAm = () => !offline && hourOf() >= 8 && !(S.queue || []).some(x => !x.myDuel && qUrg(x)) /* 守村、徵召這類急事照樣馬上去 */ && (S.queue || []).some(x => x.myDuel && !(x.until && S.day > x.until)) && (() => { const h = H(); return !!h && !((typeof famWidQ === 'function' && famWidQ(h)) || (typeof famQuiet === 'function' && famQuiet(h))); })();
// 你離開時他已經出發、還沒打：這一場收回排程最前面，等你回來後的下一個週初再打（方絢 12/30「離線時戰帖不打、留到回來」）；鬥技場那段已經演完的照算
function mwOffHold(h){ const o = h && h.mission; if (!o || !o.myDuel || h.act !== 'mission') return false; if (o.d0 === dk() && (hourOf() >= 9 || (o.dl && o.dl.c > 0))) return false;   /* 鬥技場已經開打的照算，不重打 */
  offMisHold(h); if (h.offMis && h.offMis.o === o) h.offMis = null; S.queue = (S.queue || []).filter(x => x !== o && !x.myDuel);
  S.queue.unshift({ id:o.id, urg:1, ag:'arena', kind:'ag', n:o.n, days:1, D:o.D, dm:o.dm, z:-1, fame:0, gold:0, share:0, duel:o.duel, myDuel:1, until:o.until, by:null, dgrC:0, pin:0, qs:null }); S.qKey = S.queue.map(x => x.id).join(','); return true; }
// 打完（events10.js ev10After 呼叫）：輸了記下是哪一週；對手自己來的那場輸了也算（方絢 12/30）
function mwAfter(h, o, win){ if (win) { try { wishTick(1); } catch (e) { console.error(e); } } else h.mwLose = dk(); }
// 心願落空、收掉時：還排著的戰帖一起收，不寫「委託方很不滿」、不扣名聲
function mwDrop(){ if (!S || !S.queue) return; { const h = H(); if (h && h.offMis && h.offMis.o && h.offMis.o.myDuel) h.offMis = null; } const n = S.queue.length; S.queue = S.queue.filter(x => !x.myDuel); if (S.queue.length !== n) S.qKey = S.queue.map(x => x.id).join(','); }
// 到期那個月：戰帖已經排了（或正在打）還沒打完，最多再等 MWD.late 個月
const mwLate = (h, w) => mwIs(h) && S.day < w.until + MWD.late && ((S.queue || []).some(x => x.myDuel) || !!(h.mission && h.mission.myDuel) || !!(h.offMis && h.offMis.o && h.offMis.o.myDuel));

// ---------- 輪到戰帖那一週：對手走過來先開口，他下戰帖，對手回一句，對手先走、他去鬥技場（照 meet.js「走過來開口」那套；演不成就直接去打，不會卡住）----------
Q_AUTO.push('myDuel');
{ const p0 = meetPick; meetPick = function(q){ if (q && q.key === 'myDuel') return 0; return p0(q); }; }
{ const w0 = meetWho; meetWho = function(q){ if (q && q.key === 'myDuel') { const n = npc('rival'); if (n) return { p:n, n:n.name, id:'rival' }; } return w0(q); }; }
QH.myDuel = function(){ const h = H(); if (offline || !h) return; say(MW_CALL(h)); if (MEET.q && MEET.q.key === 'myDuel' && meetCan()) { MEET.mwBack = pick(MW_BACK); MEET.mwB2 = 0; MEET.mwW = MEET.w; } };
const MW_HI = ['……找我？', '幹嘛，一大早就盯著我看', '怎麼，有話要說？'];
const MW_CALL = h => { const rv = mwRv(), n = rv ? rv.name : ''; return mwL(h, { cheer:[`${n}！跟我去鬥技場打一場！`, `${n}！今天換我下戰帖！`], warm:[`${n}，我想跟你在鬥技場打一場`, `${n}，戰帖我帶來了`], shy:[`……${n}。我、我要向你下戰帖`, `${n}……跟我去鬥技場`], blunt:[`${n}！我向你下戰帖！`, `${n}，去鬥技場，我們打一場`] }); };
const MW_BACK = ['哼，終於敢來了？走啊', '你下戰帖？好啊，別哭著回去', '等你這句話很久了。走'];
// 對手回的那一句：他說完才冒（meet.js meetT、meetHold 替這一場多留 5 秒，兩個人都站著）
{ const b0 = meetTopBub; meetTopBub = function(){ b0(); const M = MEET; if (!M.q || M.q.key !== 'myDuel' || !M.mwBack || M.bx == null) return; const dt = performance.now() - M.t0, T0 = meetT(M);
    if (dt < T0.ask + 5000 || dt > T0.stay) return; if (!M.mwB2) { M.mwB2 = 1; npcMsg(M.w, M.mwBack); } if (BUB.cur && !BUB.cur.pin) BUB.cur = null;   /* 他那句收掉，兩個泡泡不疊 */
    drawBubble(M.mwBack, 180 + (M.bx - cam.x) * cam.z, SH / 2 + (M.by - cam.y) * cam.z - 18 * cam.z - 2); }; }
function mwScene(){ const h = S && H(), o = h && h.mission; if (!o || !o.myDuel || o.mwSaid) return;
  if (offline || h.act !== 'mission' || o.d0 !== dk()) { o.mwSaid = 1; return; }
  const hr = hourOf(); if (hr >= 8.5) { o.mwSaid = 1; return; }   // 9 點要到鬥技場：來不及就直接去打
  const rv = mwRv(); if (!rv) { o.mwSaid = 1; return; }
  if (hr < 6.5 || !meetCan() || V.pk || V.st || h.fighting || h.leg || h.dlv || (typeof tfBusy === 'function' && tfBusy()) || (typeof tfOther === 'function' && tfOther()) || (typeof TS !== 'undefined' && TS) /* 村民走過來的那種演出正在演 */ || (typeof LFE !== 'undefined' && LFE) || (typeof isAsleep === 'function' && isAsleep()) || (typeof sleeping === 'function' && sleeping())) return;   // 他在問你話、大事、別的演出、你開著選單、暫停、他還在睡：先等
  o.mwSaid = 1; ask('myDuel', `（${rv.name}走過來：「${pick(MW_HI)}」）`, ['下戰帖'], { meet:1 }); }

// ---------- 每秒看一次：舊存檔轉過來、對手不在了就收、清掉跑錯地方的戰帖 ----------
function mwFix(h){ const w = h.wish; if (!w) return; const k = wishKind(h, w), old = w.n; if (w.w0 == null) w.w0 = dk() - 1;   /* 舊存檔已經許的：這一週就看得到戰帖 */
  if (k === 'self') { h.wish = null; h.nextWish = ri(6, 12); (S.prom || []).forEach(p => { if (p.k === 'wish' && !p.st && p.wn === old) p.st = 3; }); return; }   // 「想自己作主幾天」拿掉：收掉、不扣心情
  const rv = mwRv(), v = wishVars(h, w);
  const N = { fame:'想做成 3 件委託，讓全村聽過我', food:'想跟老闆去酒館吃兩次招牌菜', friends:`想交到 ${w.t} 個朋友`, lvup:`想再升 ${w.t} 級`, honor:famTxt(`想升 ${w.t} 級，讓爸媽以我為榮`), steady:'想過十個月規律的生活', praise:'想聽你誇我兩次',
    rest:String(w.n).replace('三個月', '三週'), duel:rv ? `想在鬥技場打贏${rv.name}` : w.n,
    see:/打 \d+ 隻/.test(w.n) ? w.n : `想去${v.地方}看看，打 ${w.t} 隻怪`, adventure:/打 \d+ 隻/.test(w.n) ? w.n : `想去${v.地方}冒險，打 ${w.t} 隻怪`, revenge:/打 \d+ 隻/.test(w.n) ? w.n : `想替${v.人}報仇，在${v.地方}打 ${w.t} 隻怪` }[k];
  if (N && N !== old && !(k === 'duel' && w.mwN)) { w.n = N; if (k === 'duel') w.mwN = rv.id + '|' + rv.name; (S.prom || []).forEach(p => { if (p.k === 'wish' && !p.st && p.wn === old) p.wn = N; }); }
  if (k === 'duel' && !w.mwN && rv) w.mwN = rv.id + '|' + rv.name; }
function mwTick(){ if (typeof S === 'undefined' || !S || !S.hero) return; const h = H(); if (!h) return;
  if ((S.agTasks || []).some(x => x.myDuel)) S.agTasks = S.agTasks.filter(x => !x.myDuel);   // 從排程拿掉的戰帖不放回事務所任務：委託頁那一張會自己再出現
  mwFix(h);
  if (mwIs(h)) { const w = h.wish, rv = mwRv();   // 對手引退、過世、位子換了人：心願和戰帖一起收，不扣心情
    if (!rv || (w.mwN && w.mwN !== rv.id + '|' + rv.name)) { if (h.mission && h.mission.duel) return;   /* 正在打的那一場先打完 */
      const old = w.n; h.wish = null; h.nextWish = ri(6, 12); h.duelLater = null; if (h.offMis && h.offMis.o && h.offMis.o.duel) h.offMis = null; S.queue = (S.queue || []).filter(x => !x.duel); S.qKey = S.queue.map(x => x.id).join(',');
      (S.prom || []).forEach(p => { if (p.k === 'wish' && !p.st && p.wn === old) p.st = 3; });
      if (!offline) ev('', '心願', `對手已經不在鬥技場了，${h.name}把「${old}」這個心願收了起來`); save(); return; } }
  else if ((S.queue || []).some(x => x.myDuel)) mwDrop();   // 心願已經不在了：戰帖不留
  if (MEET.mwBack && !MEET.mwB2 && (!MEET.q || MEET.q.key !== 'myDuel' || performance.now() - MEET.t0 > meetT(MEET).stay)) { MEET.mwB2 = 1; if (!offline && MEET.mwW) npcMsg(MEET.mwW, MEET.mwBack); MEET.mwBack = null; }   // 對手回的那句沒畫到（切走、被蓋住）：訊息列補上
  try { mwScene(); } catch (e) { console.error(e); } }
setInterval(() => { try { mwTick(); } catch (e) { console.error(e); } }, 1000);
