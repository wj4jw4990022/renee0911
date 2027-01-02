// §D6-5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · defcall.js：怪來攻村了，他在罷工、在出任務、在王都（方絢 12/24「照表改」；事件順序表 專案資料夾 改動日誌/事件順序表_怪物潮罷工和派人接他.md）
//   罷工：早上先舉牌子 → 8 點後放下牌子（靠在事務所門口）去守村 → 打完的下一週把剩下的罷工做完；薪水補清了就不罷工
//   出任務、在王都：問要不要花錢派人騎快馬去接 → 接：手上的委託先放著，騎馬回村、去大門外打，打完下一週接著做／不接、不說話、錢不夠：村民自己守（問你的時候時鐘停住等你；關掉遊戲離開很久，也是村民自己守）
//   委託本來就每天回村、早上人就在村子裡的：不用接，直接放著去守
//   存檔：S.defAsk＝哪一週在問；h.strikeDef＝{ n:還剩幾週罷工, owe:是為了欠薪 }；h.strikeSay＝回來舉牌子時要說一句
'use strict';
const defGo = h => !!S.siege || (S.queue || []).some(x => x.defW);
// 叫得回來嗎：受傷、被關、回老家、出走、病重、王國徵召、打守門或魔王都不行
const defMisNo = o => !!o && !!(o.boss || o.boss2 || o.defW || o.defB || o.duel || o.rookie || o.kind === 'gate' || o.ag === 'border' || o.lv && o.lv.done);
const defCallOk = h => !offline && lifeOk(h) && !(h.bedDays > 0) && !h.hw && !h.campOut && !(h.goneDays > 0 || h.privDays > 0 || h.visit > 0) && h.gateGo == null && !['bed', 'gone', 'private', 'visit', 'dying', 'camp', 'dead', 'retired', 'left'].includes(h.act) && !defMisNo(h.mission);
const defTrip = h => { const o = h.mission; return !!o && h.act === 'mission' && (mKind(o) === 'trip' || !!o.stay) && o.d0 != null && o.d0 < dk(); };   // 出遠門、住在外面，已經過了一夜（換週那一刻天數還沒扣，看起來像還在家準備）
const defHome = h => heroMapRaw(h) === 'vil' && !defTrip(h) && !(cbOpen() && cbFar(h));
const defSpot = h => { const o = h.mission, pz = !o && postIn(h) ? postZ(h) : 0; if (pz && pz !== 2) return { fee:90 + pz * 60, t:`在${OUTPOST_N[pz]}` };   /* 住在別的據點 */ const z = o ? o.z : h.zone, c = (o ? o.cell : h.cell) || 0; return z >= 0 && ZONES[z] && !(!o && h.act !== 'hunt') ? { fee:60 + z * 60 + c * 30, t:`在${ZONES[z].n}${o ? '出任務' : '打怪'}` } : { fee:200, t:o ? '出任務，人在王都' : '在王都' }; };
let DEF_POOR = 0;   // 正在寫「錢不夠派人去接」那一句（life.js defWhy）
const DEF_QS = ['defFetch', 'campFetch'];   // 問要不要派人去接：在外地、在野外紮營（wild.js）兩種題目，檢查時都要認
const defQDrop = () => { S.qq = (S.qq || []).filter(q => !DEF_QS.includes(q.key)); if (S.q && DEF_QS.includes(S.q.key)) { S.q = null; renderReplies(); } };
// 在王都、還在等你回答：先不出發做下一件委託；選「讓村子自己守」才照排程出發
const defAsking = h => !offline && S.defAsk === dk() && !h.mission && [S.q, ...(S.qq || [])].some(q => q && q.key === 'defFetch');
{ const q0 = runQueue0; runQueue0 = function(){ if (defAsking(H())) { if (!['rest', 'post'].includes(H().act)) setAct('rest'); return true; } return q0.apply(this, arguments); }; }
const defNo = h => { defenseRun(h); if (!h.mission && cbOpen() && cbFar(h) && ['rest', 'post'].includes(h.act)) try { runQueue(); } catch (e) { console.error(e); } };
const defWeek = () => !offline && !!(S.defPend || S.defAsk === dk());
const defSure = () => (S.queue || []).forEach(x => { if (x.defW) x.defSure = 1; });
// 欠著罷工、人在外地：回來直接去守，罷工記到下一週
const defOwe = h => { const n = (h.strikeDays || 0) + (h.act === 'strike' ? 1 : 0); if (!n) return; h.strikeDef = { n, owe:payS().owe > 0 ? 1 : 0 }; h.strikeDays = 0; };
const defOweSay = h => { if (h.strikeDef && lifeOk(h)) say(h.strikeDef.owe ? '薪水的帳先記著，村子我不能不管。' : '這筆帳先記著，村子我不能不管。'); };
// 手上的事放下，人回到村子
function defBring(h){ const m = h.mission; defOwe(h); if (m) { const gu = q => q && q.key === 'giveup' && q.data && q.data.id === m.id; S.qq = (S.qq || []).filter(q => !gu(q)); if (gu(S.q)) S.q = null; if (h.act === 'mission') misSweep(h, m);   /* 那邊掉在地上的寶箱先撿，不然守完村才寫「在礦坑撿到」 */
  misPark(h); }   /* 委託放著了，還在排隊的「我想放棄」收掉 */ if (S.cb) S.cb.me = 0;   /* 你也住分部的話，跟他一起回來，不另外收車費 */ h.act = 'idle'; h.zone = -1; h.target = null; h.fighting = false; h.leg = null; S.road = null; h.x = h.tx = GX; h.y = h.ty = GY; }
// life.js defenseTick 叫：回 true＝這裡處理掉了
function defCall(h){
  if (h.strikeDays > 0 && !h.mission && !h.campOut && !offline && defCallOk(h) && heroMapRaw(h) !== 'vil') { h.act = 'idle'; h.zone = -1; h.leg = null; S.road = null; h.x = h.tx = GX; h.y = h.ty = GY; }   // 罷工本來就會搭車回村子門口舉牌子（branch.js），分部剛關門時也一樣：不用問要不要接
  if (!(h.mission || cbOpen() && cbFar(h) || heroMapRaw(h) !== 'vil' /* 住在據點、還在外面打怪：一樣先問 */) || !defCallOk(h)) return false;
  if (defHome(h)) { defBring(h); parkSay(); const r = defStart('wave'); if (r) { defSure(); defOweSay(h); } return r; }   // 早上人就在村子裡：dayStart 接著照排程去守
  const P = defSpot(h);
  if (S.gold < P.fee) { DEF_POOR = 1; try { defenseRun(h); } finally { DEF_POOR = 0; } return true; }
  S.defAsk = dk(); ask('defFetch', `（${S.defPrep && S.defPrep.z != null ? sgNm(S.defPrep.z) + '的' : ''}怪來攻村了！${h.name}${P.t}，來不及走回來。要花 ${fmt(P.fee)} 金派人騎快馬去接他嗎？）`, [`派人去接（${fmt(P.fee)} 金）`, '讓村子自己守'], { fee:P.fee, back:1 }, 1);   // back：不倒數，時鐘停住等你
  return true; }
QH.defFetch = function(i, d){ const h = H(); S.defAsk = null; if (!lifeOk(h) || S.defPend) return;
  const ok = defCallOk(h), home = ok && defHome(h), fee = d.fee || 200;
  if (home) { if (i === 0) sys(`${h.name}已經回到村子了，不用花錢去接`); else sys(`${h.name}已經回到村子了，會自己去守`); if (h.mission) { defBring(h); parkSay(); } }   // 答之前他自己已經回到村子：不收錢，直接去守
  else if (i !== 0 || !ok || S.gold < fee) { defNo(h); return; }
  else { const me = !!(S.cb && S.cb.me); S.gold -= fee; finAdd('other', -fee); ev('good', '防衛戰', `派人騎快馬去接${h.name}（${fmt(fee)} 金）`); defBring(h); parkSay();
    if (!document.hidden && !S.agOut) { V.look = null; V.x = null; const end = () => { scnFade(); renderTop(); defOweSay(h); }; ROADV = { who:me ? 'both' : 'h', d:'vil', m:'horse', M:['horse', 'horse'], hs:hsFix({}) /* 他沒有馬也是騎這匹 */, c:0, dur:roadDur(), lt:performance.now(), end, skip:end }; } else defOweSay(h); }
  if (defStart('wave') && h.act !== 'strike' /* 在門口舉牌子的，照罷工那套 8 點放下牌子才去 */) try { defSure(); runQueue(); } catch (e) { console.error(e); } };
// sim.js dayStart：守完的下一週，把剩下的罷工做完
// §G2-薪（方絢 12/25 看過順序表選「兩件都可以」）：罷工那幾週只演罷工。掛招牌、設施揭幕、房子加蓋先記著，也沒有人來借錢；罷工全部做完的下一週起一週演一件
//   放下牌子去守村的那週也算；欠的薪水已經補了、罷工不用再做的就不算
const stkNow = h => !!h && !['dead', 'retired', 'left', 'dying'].includes(h.act) && (h.act === 'strike' || h.strikeDays > 0 || !!(h.strikeDef && (S.defPend || !(h.strikeDef.owe && !(payS().owe > 0)))));
const stkOn = h => { if (stkNow(h)) h.stkWk = dk(); return !!h && h.stkWk === dk(); };   // 罷工的那一週整週都算（這週談成了也等下週）
function defStrikeBack(h){ const D = h.strikeDef; if (!D || S.defPend) return; delete h.strikeDef; if (D.owe && !(payS().owe > 0)) return;
  h.strikeDays = Math.max(h.strikeDays || 0, D.n || 1); if (!offline) h.strikeSay = dk(); }
function defCallTick(){ if (!S || !H() || offline || OFFP || S.paused || performance.now() < 8000 || (typeof cpyHold === 'function' && cpyHold()) /* §I2-11「存好了」開著：什麼都先不動 */) return; const h = H(), hr = hourOf(); if (!lifeOk(h)) return; stkOn(h);   /* 罷工的那一週固定記下來 */
  if (S.defAsk != null) { const q = [S.q, ...(S.qq || [])].some(x => x && DEF_QS.includes(x.key));
    const old = S.defAsk !== dk(); if (old || (hr >= 18 && !(S.q && DEF_QS.includes(S.q.key))) || !q) { defQDrop(); S.defAsk = null; if (!S.defPend && S.defNext <= S.day) (old ? defenseRun : defNo)(h); renderAll(); save(); return; } }
  if (h.strikeSay && h.strikeSay !== dk()) delete h.strikeSay;
  if (h.act !== 'strike' || hr < 8 || typeof CPA !== 'undefined' && CPA /* §I2-11：伸懶腰、打哈欠先演完 */ || popHold() || popBusy() || S.q || ROADV || heroMap(h) !== 'vil') return;
  if (h.strikeSay) { delete h.strikeSay; if (!S.defPend) say('好了，牌子我繼續舉。'); return; }
  if (S.defPend && defGo(h) && (hr < 14 || S.siege)) { defOwe(h); h.strikeDef.sign = 1; defSure(); setAct('idle');
    defOweSay(h); ev('bad', '防衛戰', `${h.name}放下牌子，去大門外擋住牠們`);
    try { runQueue(); } catch (e) { console.error(e); } renderAll(); save(); } }
setInterval(() => { try { defCallTick(); } catch (e) { console.error(e); } }, 500);
// 牌子靠在事務所門口，等他回來舉
{ const d0 = drawVilShow; drawVilShow = function(now){ const r = d0.apply(this, arguments); try { const h = H(); if (h && h.strikeDef && h.strikeDef.sign && h.act !== 'strike') { const c = rideCanvas('placard', 'room'); ctx.drawImage(c, Math.round(VD.office + 14), V_WALK + VOFF[VT.office || 0] - c.height - 3); } } catch (e) { console.error(e); } return r; }; }
// 騎馬回來那幾秒，下面那行寫他在路上，不寫剛才在哪睡覺
{ const c0 = pipCap; pipCap = function(h){ return ROADV && ROADV.hs ? `${h.name}騎馬趕回村子` : c0.apply(this, arguments); }; }
