// §F1-3 §演-9　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · quest.js：委託新玩法（方絢 1/2 定案；專案資料夾 改動日誌/委託新玩法_規劃定案稿_0102.md、委託改版_事件順序表_0102.md）
//   接了任務怪才掉那件專屬的東西；最多接 5 件，接了的全部一起算；野外的怪（幾隻、哪種、多久回來、在哪）跟沒接委託時一樣
// 委託身上多記的：qt 類別（col 收集、back 搶回來、sweep 掃蕩、find 找東西、gather 採、rope 扶手繩、lamp 燭台、water 送水、net 漁網、pet 找牛、oasis 綠洲）、qn 要幾個、qm 打哪種怪（MON2 第幾種，-1 都算）、
//   qp { n 拿到幾個, m 連幾隻沒掉 }、gc 附不附寶箱（貼出來就抽好）、run 做過了（接著做，不再演出發那套）、sps 順手做的每一處 [{x,d}]、qh 找東西在第幾處、qhold 搶回來的先收在袋子裡等這件做完再說
'use strict';
const Q_CAP = 5;                                        // 最多接幾件（方絢 1/2）
const QR_COL = [[.3, 6], [.25, 8], [.2, 10]], QR_BACK = [.05, 30], QR_EV = [.2, 8];   // 收集：草原、森林、荒地以後 [每隻掉的機率, 連幾隻沒掉必掉]；搶回來；調查的證物
const QN_COL = [3, 5, 6], QN_COLH = [5, 8, 9], QN_SW = 20, QN_SWH = 30;
const qz3 = z => clamp(z, 0, 2);
// [類別, 怪, 東西叫什麼, 圖, 怎麼掉（pop 彈、float 飄、pull 拔、roll 滾）, 頭上、排程寫的短名]
const QK = {
  '清掉田邊的史萊姆':['sweep', '史萊姆'], '幫農夫找走失的牛':['pet'], '找回農夫掉的懷錶':['find', '', '懷錶', 'watch'], '採集蜂巢裡的蜂蜜':['gather', '', '蜂蜜', 'honey'],
  '抓住撞壞柵欄的野豬':['col', '野豬', '柵欄木', 'qwood'], '找回被稻草人搶走的草帽':['back', '稻草人', '草帽', 'hat'],
  '收集藍色的小菇傘':['col', '蘑菇怪', '小菇傘', 'qumb', 'float'], '採集樹樁怪身上的木耳':['gather', '', '木耳', 'ear'], '找回布商的錢袋':['back', '哥布林', '錢袋', 'qpouch'], '收集白色的蜘蛛蛋':['col', '毒蜘蛛', '蜘蛛蛋', 'qegg', 'pull'],
  '幫營地送水':['water', '', '水', 'qpail'], '找回沙蟲吞下的銅鈴':['col', '沙蟲', '銅鈴', 'bell', 'roll'], '尋找失落的綠洲':['oasis'], '找回藍眼睛的護符':['back', '木乃伊', '護符', 'qamu'],
  '打碎擋路的石頭精':['sweep', '石頭精'], '收集蝙蝠叼走的燈芯':['col', '蝙蝠', '燈芯', 'qwick', 'float'], '採集礦坑裡的寶石':['gather', '', '寶石', 'gem'], '拔出石魔像身上的石釘':['col', '石魔像', '石釘', 'qspike', 'pull'],
  '撈起沉掉的漁網':['net', '', '漁網', 'qnet'], '清除礁岩上的海星':['sweep', '海星'], '收集魚人的貝殼哨':['col', '魚人', '貝殼哨', 'qwhis'], '拔出大螃蟹鉗子裡的船釘':['col', '螃蟹', '船釘', 'qnail', 'pull'],
  '收集雪球怪裡的種子':['col', '雪球怪', '種子', 'qseed'], '趕走冰狼群':['sweep', '冰狼'], '修好冰洞的扶手繩':['rope', '', '扶手繩', 'qrope'], '收集冰晶裡的羽毛':['col', '冰晶', '羽毛', 'qfeat', 'float'],
  '點亮城門前的燭台':['lamp', '', '燭台', 'qlamp'], '找回失竊的王冠':['back', '惡魔之眼', '王冠', 'crown', 'roll'], '收集黑騎士斷掉的槍頭':['col', '黑騎士', '槍頭', 'qspear', 'pull'], '奪回暗黑法師的魔導書':['back', '暗黑法師', '魔導書', 'book'],
  // 困難委託（名字前面的「困難委託：」不算）
  '草原的野豬王群':['sweep', '野豬'], '暴走的稻草人大軍':['sweep', '稻草人'], '森林的哥布林部落':['sweep', '哥布林'], '巨大毒蜘蛛的巢穴':['col', '毒蜘蛛', '紫色毒牙', 'qfang', 'pull'], '荒地遺跡的禿鷹巢':['col', '禿鷹', '巢裡的金環', 'qring', 'roll'], '沙暴裡的木乃伊大軍':['sweep', '木乃伊'],
  '骷髏礦工的大行軍':['sweep', '骷髏礦工'], '礦坑最底層的石魔像':['col', '石魔像', '發光的石心', 'core', 'pull'], '魚人大軍登陸':['sweep', '魚人'], '海怪出沒的暗礁':['col', '螃蟹', '黑珍珠', 'qpearl', 'roll'],
  '暴風雪中的雪怪王':['col', '雪怪', '雪怪的角', 'qhorn', 'pull'], '冰晶的領地':['col', '冰晶', '不化的冰片', 'ice', 'float'], '黑騎士團的夜襲':['sweep', '黑騎士'], '暗黑法師的儀式':['col', '暗黑法師', '黑蠟燭', 'qcand'],
  // 舊名字掛著、排著的：照新規則換算（名字和道謝照舊）
  '收集蘑菇怪的孢子':['col', '蘑菇怪', '孢子袋', 'qpouch', 'float'], '找回被哥布林偷走的項鍊':['back', '哥布林', '項鍊', 'neck'], '找回木乃伊身上的古代護符':['back', '木乃伊', '護符', 'amulet'], '奪回魚人搶走的漁網':['back', '魚人', '漁網', 'net'] };
const QT_HIT = { col:1, back:1, sweep:1 }, QT_SPOT = { find:1, gather:1, rope:1, lamp:1 };     // 打怪的；順手做的（走到附近、身邊沒怪就做）
const QT_NM = { col:'收集', back:'搶回來', sweep:'掃蕩', find:'找東西', gather:'採集', rope:'修東西', lamp:'點燈', water:'送水', net:'撈網', pet:'找動物', oasis:'找地方' };
const qRow = o => o ? QK[nmBare(o)] : null;
// 這些照原本的規則：故事、夜裡、魔王、考核、守村、事務所和別人談來的特殊案
const qOld0 = o => !o || o.boss || o.boss2 || o.rv || o.ag || o.ug || o.story || o.nk || o.nite || o.defW || o.defB || o.myDuel || o.dl || o.rescue || o.favor || o.rookie || o.duel || !(o.z >= 0) || o.kind === 'rest' || o.kind === 'gate' || o.kind === 'dun';
// 這件是哪一類（已經照舊規則出發的 lv 沒有 qt，照舊）
function qType(o){ if (!o) return ''; if (o.qt) return o.qt; if (o.lv || qOld0(o)) return ''; const r = qRow(o); if (r) return r[0]; return /^採集/.test(nmBare(o)) ? 'gather' : scnType0(o) === 'slay' ? 'sweep' : ''; }
// 補登：貼出來、接案、讀檔時叫。做到一半的舊委託不動
function qReg(o, post){ if (!o || o.qt || o.lv || qOld0(o)) return o; if (o.id == null) o.id = Date.now() + Math.random(); const t = qType(o); if (!t) { if (post && o.gc == null) o.gc = chance(.6) ? 1 : 0; return o; }
  const r = qRow(o) || [], z = o.z, mi = r[1] ? MON2[z].findIndex(m => m[0] === r[1]) : t === 'sweep' ? MON2[z].findIndex(m => ((o.monN || '') + (o.n || '')).includes(m[0])) : -1;
  o.qt = t; o.qm = mi; o.qn = t === 'col' ? (o.hard ? QN_COLH : QN_COL)[qz3(z)] : t === 'sweep' ? (o.hard ? QN_SWH : QN_SW) : t === 'gather' ? QN_COL[qz3(z)] : t === 'rope' || t === 'lamp' || t === 'net' ? 6 : t === 'water' ? 2 : 1;
  if (!o.qp) o.qp = { n:0, m:0 }; if (post && o.gc == null) o.gc = chance(.6) ? 1 : 0; return o; }
function qUpAll(post){ if (!S) return; [S.offers, S.queue, S.agTasks].forEach(L => (L || []).forEach(o => qReg(o, post && L === S.offers))); (S.bizBack || []).forEach(e => e && qReg(e.c, post)); (S.wantQ || []).forEach(x => x && qReg(x.o)); const h = H(); if (h) { qReg(h.mission); if (h.offMis) qReg(h.offMis.o); }
  qAll().forEach(o => { if (o.lv && o.lv.sp && o.sps && o.lv.sp !== o.sps) o.sps = o.lv.sp; }); }
const qItem = o => (qRow(o) || [])[2] || (o && o.qt === 'gather' ? skOf(o).nm : ''), qPic = o => (qRow(o) || [])[3], qAnim = o => (qRow(o) || [])[4] || 'pop';
const qMonN = o => o && o.qm >= 0 ? MON2[o.z][o.qm][0] : '怪';
const qImg = o => { const t = qType(o); if (t === 'sweep') return monCanvas(lvType(o.z, Math.max(0, o.qm ?? 0)), 'pic', 0); const k = qPic(o); return k ? qSpr(k) : t === 'pet' ? null : t === 'gather' ? skImg(skOf(o)) : null; };
// 進度的字：排程、頭上、小圖都用這個
const qCnt = o => o.qt === 'rope' || o.qt === 'lamp' || o.qt === 'gather' ? (o.sps || []).filter(p => p.d).length : (o.qp || {}).n || 0;
const qTxt = (o, big) => { const n = Math.min(qCnt(o), o.qn), sl = big ? '／' : '/'; switch (o.qt) { case 'back': case 'find': return n ? `${qItem(o)}拿到了` : '還沒找到'; case 'sweep': return `趕走 ${n}${sl}${o.qn}`; case 'pet': case 'oasis': return '還沒找到'; case 'water': return `水桶 ${n}${sl}${o.qn}`; default: return `${qItem(o)} ${n}${sl}${o.qn}`; } };
const qDone = o => !!o && !!o.qt && qCnt(o) >= o.qn;

// ---------- 手上有哪些 ----------
const qIsMis = o => !!o && !o.ug && o.kind !== 'rest' && o.kind !== 'gate' && o.kind !== 'dun' && !o.defW && !o.defB && !o.myDuel;   // 算在 5 件裡的
function qAll(){ const h = H(), L = []; if (!h) return L; if (h.mission) L.push(h.mission); if (h.offMis && h.offMis.o) L.push(h.offMis.o); (S.queue || []).forEach(o => L.push(o)); return L.filter((o, i) => qIsMis(o) && L.indexOf(o) === i); }
const qMisN = () => qAll().length, qFull = o => !(o && !qIsMis(o)) && qMisN() >= Q_CAP;
const qFirst = () => { const h = H(); return h.mission && h.act === 'mission' ? h.mission : h.offMis ? h.offMis.o : null; };
const qOnGrd = o => ((S.mt && S.mt.chests) || []).filter(c => c.qi != null && c.qi === o.id).length;
// 正在專心做別的（東西直接進袋子，不停下來撿）：沒有類別的一般委託（護送、救人、守衛、調查、魔王…）也算
const qFocus = o => !!o && !(QT_HIT[o.qt] || QT_SPOT[o.qt]);

// ================= 打倒一隻：每一件都判一次 =================　§F1-3-掉
// combat.js monKilled、mStep、lvDrops 叫。pos＝倒下的地方（世界座標），沒有就是看不到的時候（直接收進袋子）；at＝幾毫秒後才倒下
function qKill(z, i, pos, at, cell){ const h = H(); if (!h || z == null || z < 0) return; let side = 0; const main = qFirst();
  qAll().forEach(o => { const ev = o.lv && o.lv.w3 && o.lv.pm != null && !o.lv.hk;   // 調查：線索查完，打那一種會掉證物
    if (o.z !== z || (ev ? o.lv.pm !== i : !QT_HIT[o.qt] || (o.qm >= 0 && o.qm !== i) || (o.lv && o.lv.done) || qDone(o))) return; const Q = o.qp = o.qp || { n:0, m:0 }, me = o === main;
    if (o.qt === 'sweep') { Q.n++; if (!me && pos) qChip(o, pos, at, side++); if (!me && qDone(o)) qWait(o); return; }
    if (ev ? qOnGrd(o) > 0 : Q.n + qOnGrd(o) >= o.qn) return;
    const [p, mx] = ev ? QR_EV : o.qt === 'back' ? QR_BACK : QR_COL[qz3(z)]; if (++Q.m < mx && !chance(p)) return; Q.m = 0;
    const live = !offline && pos && S.mt && !heroHidden(h), stop = me ? !qFocus(o) || ev : o.qt === 'back' && !qFocus(h.act === 'mission' ? h.mission : null);   // 這一件要停下來撿
    if (live && stop) { const c = { z, cell:cell || 0, t:0, x:pos.x + (S.mt.chests || []).some(q => Math.abs(q.x - pos.x) < 12 && (q.cell || 0) === (cell || 0)) * 16, y:monGY(z), drop:1, qi:o.id, qk:ev ? 'qnote' : qPic(o), qa:ev ? 'pop' : qAnim(o) }; if (me) c.mis = o.id || 1; (S.mt.chests = S.mt.chests || []).unshift(c); CHEST_POP.set(c, performance.now() + (at || 0)); return; }
    if (ev) { o.lv.hk = 1; return; }
    Q.n++; if (o.qt === 'back' && !me && qFocus(h.act === 'mission' ? h.mission : null)) { o.qhold = 1; if (live) qChip(o, pos, at, side++); return; }
    if (live && !me) qChip(o, pos, at, side++); if (!me && qDone(o)) qWait(o); });
  const m = h.mission; if (m && m.lv && m.qt && QT_HIT[m.qt] && qDone(m)) m.lv.qc = 1; }
// 撿起來：走到了（chestOpen 轉過來）。quiet＝收工、離開那一層：不演，直接收進袋子
function qTake(c, quiet, noEnd){ const h = H(), mt = S.mt; mt.chests = mt.chests.filter(x => x !== c); const o = qAll().find(x => x.id === c.qi); if (!o) return; const ev = o.lv && o.lv.pm != null;
  if (ev) { o.lv.hk = 1; } else { o.qp = o.qp || { n:0, m:0 }; o.qp.n = Math.min(o.qn, o.qp.n + 1); }
  const dn = ev || qDone(o), me = o === h.mission; if (dn && me && o.lv) o.lv.qc = 1;
  if (quiet || offline) { if (dn && me) { if (!noEnd && !o.lv.done) lvEnd(o, true); } else if (dn) qWait(o); return; }
  QPK = { c, o:o.id, back:o.qt === 'back' || ev, im:qSpr(c.qk), t:0, tx:ev ? '證物' : o.qt === 'back' ? qItem(o) : qTxt(o, 1), dn, dir:c.x < h.x ? -1 : 1, x:c.x, hid:h.gen };
  if (QPK.back) skSay('就是這個！'); if (typeof SFX === 'function') SFX('pick_mat'); }
let QPK = null;      // 正在蹲下撿、舉起來（不存檔；東西在彎腰那一刻就算拿到了）
const QPK_T = [.45, 1.5, 3.5];   // 蹲到、舉到、空 2 秒找下一隻
const qPkOn = h => !!QPK && !offline && h === H() && QPK.hid === h.gen && ['hunt', 'mission'].includes(h.act);
const qStand = h => qPkOn(h) || !!QDO;      // 站著不找下一隻
// 做完（別件）：等身邊沒在打，掛牌、給錢。記在 o.fin，關掉遊戲也不會少
function qWait(o){ if (!o.fin) o.fin = dk() + 1; }
// 沒撿到的：走開、收工、換週，直接收進袋子
function qSweepUp(all){ const h = H(), mt = S.mt; if (!mt || !mt.chests) return; mt.chests.filter(c => c.qi != null).forEach(c => { const o = qAll().find(x => x.id === c.qi);
    if (!o) { mt.chests = mt.chests.filter(x => x !== c); return; } const here = !heroHidden(h) && routeOf(h.x) === c.z && layY(h.y) === (c.cell || 0) && ['hunt', 'mission'].includes(h.act) && Math.abs(h.x - c.x) < 260; if (all || !here) qTake(c, 1); }); }

// ================= 別件完成：只結那一件，他手上的不動 =================　§F1-3-完
function qFinish(o){ const h = H(), g0 = S.gold, f0 = S.fame, lv0 = h.lv; if (o.won) return; o.win = 1; o.won = 1; delete o.fin; S.queue = S.queue.filter(x => x !== o); if (h.offMis && h.offMis.o === o) h.offMis = null;
  const live = !offline, ta = TURN_IN; TURN_IN = live ? 1 : 0; const sq = SAYQ; if (live) SAYQ = [];
  try { yr().mis++; zgMis(o); gvPaid(o); qPay(h, o); if (o.reward) earn(o.reward, srcOf(o), misPay(o)); gainExp(ZONES[o.z].exp * 8 * ((o.xD || o.D) / cellD0(o.z, cellOf(o.z))) * EXP_X);
    const d = danger(ratio(h, misD(o))); addFame([3, 8, 20][d.i]); adj('mood', 15 + dw(h, 'status') * 10); adj('trust', d.i === 2 ? 10 : 4); wishHook('mission'); if (o.z >= 0 && o.cell != null) cellMark(h, o.z, o.cell);
    misThanks(o); ev('good', '委託完成', `「${o.n}」完成，報酬 ${typeof rmRw === 'function' ? rmRw(o, `${fmt(misPay(o))} 金`) : `${fmt(misPay(o))} 金`}`); if (d.i === 2) logLife(`完成九死一生的委託「${o.n}」`); say(L(d.i === 2 ? 'agWinHard' : 'missionWin')); }
  finally { const q = SAYQ; SAYQ = sq; TURN_IN = ta; if (live && q && q.length && !(S.evening && S.evening.day === dk())) S.evening = { day:dk(), hid:h.gen, lines:q.slice(0, 1), at:hourOf() }; }   // 兩件同一天做完：晚上只講一件
  if (o.biz && typeof bizAfter === 'function') bizAfter(h, o, S.gold > g0); if (typeof qDoneAdd === 'function') try { qDoneAdd(h, o, true, S.gold - g0, S.fame - f0); } catch (e) { console.error(e); }
  if (!live) return; h.retT = S.day; resPush({ t:performance.now(), ok:true, it:o.itOnly && typeof rmItemTxt === 'function' ? rmItemTxt(o) : '', n:o.n || '', gold:S.gold - g0, hunt:0, fame:S.fame - f0, lv:h.lv > lv0, lvN:h.lv, hn:h.name, hurt:false, gc:o.gc ? 1 : 0, im:qImg(o) }); if (o.qt === 'rope') qClimGo(o); save(); }
// 附的寶箱：貼出來就抽好的 gc；改版前接的（沒有 gc）照舊做完才抽六成
function qPay(h, o){ if (o.z >= 0 && (o.gc != null ? o.gc : chance(.6))) giveChest(h, Math.min(2, rollChestT(o.z) + (danger(ratio(h, misD(o))).i >= 1 ? 1 : 0)), o.z, `完成「${o.n}」`, 1); }
// 完成牌排隊：一次一張，收掉才掛下一張（turn.js 看板那段也等它）
let RESQ = [];
function resPush(r){ const now = performance.now(); if (RES && !RES.mini && now - RES.t < 4200 || RESQ.length) RESQ.push(r); else { RES = r; turnNew('sign'); } }
function resNext(now){ if (!RESQ.length || (RES && now - RES.t < 4200)) return false; RES = RESQ.shift(); RES.t = now; return true; }

// ================= 每一格：撿、掛牌、進袋子 =================
function qjTick(dt){ if (!S || offline) { QPK = null; QDO = null; return; } const h = H(); if (!h) return; const now = performance.now();
  if (S !== QT_S) { QT_S = S; QPK = null; QDO = null; RESQ = []; QCH = []; qUpAll(); }
  if (S.wareQ && S.wareQ.length && (S.ware || []).length < WARE_MAX) { const c = S.wareQ.shift(); (S.ware = S.ware || []).push(c); ev('good', '寶箱', `公會幫忙收著的${chestName(c.t, c.z)}送來了，放進倉庫了`); }
  const d = S.paused ? 0 : dt;
  if (QPK) { if (QPK.hid !== h.gen || !['hunt', 'mission'].includes(h.act)) { const P = QPK; QPK = null; qPkEnd(h, P); } else if ((QPK.t += d) > (QPK.dn ? QPK_T[1] : QPK_T[2]) * 1) { const P = QPK; QPK = null; qPkEnd(h, P); } }
  if (S.mt && S.mt.chests && S.mt.chests.some(c => c.qi != null)) qSweepUp();
  qDoTick(h, d, now); if (RESQ.length) resNext(now);
  if (QPK || (h.mission && h.mission.lv && h.mission.lv.endWait)) return;
  if (h.act === 'mission' && h.mission && h.mission.lv && h.mission.lv.w3 && h.mission.lv.qc && !h.mission.lv.done && mPhase(h) === 'work' && !qOnGrd(h.mission)) { lvEnd(h.mission, true); return; }   // 湊滿了還沒交代（撿到一半血少回家、重新開遊戲）：回到現場就完成
  const fo = h.act === 'mission' ? h.mission : null, H1 = qAll().find(o => o.qhold && o !== fo); if (H1 && !qFocus(fo) && !(RES && !RES.mini) && !heroHidden(h) && !h.fighting) { delete H1.qhold; if (['hunt', 'mission'].includes(h.act)) QPK = { o:H1.id, back:1, im:qSpr(qPic(H1)), t:QPK_T[0], tx:qItem(H1), dn:1, dir:1, x:h.x, hid:h.gen }; skSay('就是這個！'); qWait(H1); return; }
  const F = qAll().find(o => o.fin && !o.qhold && o !== h.mission); if (F && (!qFight(h) || F.fin < dk()) && !(RES && !RES.mini && now - RES.t < 4200) && !(h.act === 'mission' && h.mission.lv && h.mission.lv.done)) qFinish(F); }
let QT_S = null;
function qPkEnd(h, P){ const o = qAll().find(x => x.id === P.o); if (!o || !P.dn) return; if (o === h.mission) { if (o.lv && !o.lv.done) lvEnd(o, true); } else qWait(o); }
const qFight = h => { if (typeof pkBusy === 'function' && pkBusy()) return true; if (h.act === 'mission') return !!(SCN && !SCN.off && SCN.mobs.some(m => !m.kt && !m.fl && Math.abs(m.x - h.x) < 46 && Math.abs(h.y - (m.y + 4)) < 14 && m.met)); return !!(h.fighting && h.target && Math.abs(h.target.x - h.x) < 60); };

// ================= 順手做的：走到附近、身邊沒有怪就做一處 =================　§F1-3-順
// 每一處的位置：在那一層的路上平均散開，這件委託第一次用到時排好
function qSpots(o){ if (!QT_SPOT[o.qt]) return null; if (o.sps) return o.sps; const z = o.z, c = o.cell || 0, n = o.qt === 'find' ? 4 : o.qn, R = ZONES[z].rect0, lo = (c ? R[0] + 24 : safeEnd(z) + 60), hi = (wBoss(z, c) ? wldEnd(z) : R[2] - 30), w = (hi - lo) / n;
  const ok = x => { for (const i of [c - 1, c]) if (i >= 0 && i < 3) { const v = VINEX(z, i); if (Math.abs(x - v) < 20) return v + (x < v ? -20 : 20); } return x; };
  o.sps = Array.from({ length:n }, (_, i) => ({ x:Math.round(clamp(ok(lo + w * (i + .5) + (hash01(nmBare(o) + i) - .5) * w * .3), lo - 10, hi + 10)), d:0 })); if (o.qt === 'find') o.qh = Math.floor(Math.random() * n); return o.sps; }
let QDO = null;      // 正在做：{ o, i, t, dur, rv }
const QDO_T = { gather:2.2, find:2.4, rope:2, lamp:1.5 };
const qNoMob = (h, x) => { if (h.act === 'mission') return !(SCN && !SCN.off && SCN.mobs.some(m => !m.kt && !m.fl && Math.abs(m.y - (h.y - 4)) < 14 && (Math.abs(m.x - h.x) < 60 || Math.abs(m.x - x) < 46))); return !(typeof pkBusy === 'function' && pkBusy()) && !mons.some(m => m.z === routeOf(h.x) && Math.abs(m.y - (h.y - 4)) < 16 && (Math.abs(m.x - h.x) < 50 || Math.abs(m.x - x) < 40)); };
// 附近有沒有別件可以順手做的（combat.js step2、follow.js msnChest 前面叫）：回傳 [委託, 第幾處]
function qNear(h){ if (offline || QPK || QDO || skBusy() || heroHidden(h) || h.dlv || h.dlv2 || h.fl || h.hw || elHold() || h.gateGo != null && h.act === 'hunt' || S.defPend) return null; const fo = h.act === 'mission' ? h.mission : null; if (fo && (qFocus(fo) || !fo.lv || fo.lv.done || fo.lv.endWait || mPhase(h) !== 'work')) return null;
  const z = routeOf(h.x), c = layY(h.y); let b = null, bd = 90; if (h.act === 'hunt' && (h.zone !== z || (h.cell || 0) !== c)) return null;
  for (const o of qAll()) { if (o === fo || o.fin || !QT_SPOT[o.qt] || o.z !== z || (o.cell || 0) !== c || qDone(o)) continue; qSpots(o).forEach((p, i) => { const d = Math.abs(p.x - h.x); if (!p.d && d < bd) { bd = d; b = [o, i, p.x]; } }); }
  return b && qNoMob(h, b[2]) ? b : null; }
const qSide = (h, x) => x + (h.x < x ? -12 : 12);
// 走過去；到了就開始。回傳要站的位置，沒有事就 null
function qDoGoal(h){ if (QDO || qPkOn(h)) return [h.x, h.y]; const b = qNear(h); if (!b) return null; const x = qSide(h, b[2]), y = monGY(routeOf(h.x)) + 4; if (Math.abs(h.x - x) > 5) return [x, y];
  QDO = { o:b[0], i:b[1], x:b[2], t:0, hid:h.gen, left:b[2] < h.x }; return [h.x, h.y]; }
function qDoTick(h, dt, now){ const D = QDO; if (!D) return; if (D.hid !== h.gen || !qAll().includes(D.o) || !['hunt', 'mission'].includes(h.act) || Math.abs(h.x - D.x) > 30 || heroHidden(h)) { QDO = null; return; }
  const P = qSpots(D.o), p = P[D.i], T = QDO_T[D.o.qt]; if (D.t < T * .6 && !qNoMob(h, D.x)) { QDO = null; return; }   // 怪來了：停手先打，打完回來重做這一處
  const b = D.t; D.t += dt; qDoFx(D, b, D.t, now); if (b < T * .6 && D.t >= T * .6) { p.d = 1; const o = D.o;
    if (o.qt === 'find') { if (D.i === o.qh) { o.qp.n = 1; D.hit = 1; skSay(`找到了！${qItem(o)}！`); } else skSay(SK_CRIT[o.z] && D.i % 2 ? `……是${SK_CRIT[o.z][1]}` : '……不在這裡'); } else D.hit = 1;
    if (D.hit) qChip(o, { x:D.x, y:h.y - 4 }, 0, 0); save(); }
  if (D.t >= T) { QDO = null; if (qDone(D.o)) qWait(D.o); } }
function qDoFx(D, a, b, now){ const st = .24; if (Math.floor(a / st) === Math.floor(b / st) || b > QDO_T[D.o.qt] * .6) return; const y = monGY(D.o.z) + 4; if (D.o.qt === 'rope' || (D.o.qt === 'gather' && skOf(D.o).hard)) { ffSpark(D.x, y - 14, 4, FF_GOLD, now); if (typeof SFX === 'function') SFX('anvil_soft'); } else if (D.o.qt !== 'lamp') skBits(D.x, y, SK_BITS[skOf(D.o).p] || SK_BITS.bush, 3, now); }

// ================= 正在做的那件讓開、接著做 =================　§F1-3-讓
// 早上重看一次：有更該先做的（急事、別的事、你排到最前面的），手上那件放回排程，進度全留。出遠門睡在外面、正帶著人的不中斷
function qMorn(h){ const o = h.mission; if (offline || h.act !== 'mission' || !o || !o.lv || o.lv.done || o.lv.endWait || o.defW || o.defB || o.boss || o.boss2 || o.story || !inVil(h) || h.campOut || h.dlv || h.dlv2 || (o.lv.w && o.lv.ph) || qUrg(o) || !S.queue.length) return false;
  qSort(); const hr = hourOf(), B = S.queue.find(x => qCan(x, hr) && !x.riskQ); if (!B) return false; const A = Object.assign({}, o, { pin:o.pin0 }), a = qRank(h, A), b = qRank(h, B); if (!(b[0] < a[0] || b[0] === a[0] && b[1] < a[1])) return false;
  qLay(h); if (!o.layS) { o.layS = 1; say(`「${qShort(o.n)}」先放著，晚點再做`); } return true; }
// 把手上這件放回排程：進度留著，下次輪到直接接著做
function qLay(h){ const o = h.mission; if (!o) return; if (h.campOut && typeof campEnd === 'function') campEnd(h); delete o.stay; qSweepUp(1); if (h.mission !== o) return; o.run = 1; o.dLeft = h.actDays || 1; o.dAt = dk(); S.queue.unshift(o); h.mission = null; h.actDays = 0; h.act = 'idle'; h.target = null; h.fighting = false; }
// 接著做：不寫出發、不問危險、不收傭金、不加壓力
function qResume(h, o){ if (o.d0 != null && o.dAt != null) o.d0 += Math.max(0, dk() - o.dAt); const d = o.dLeft || 1; delete o.dLeft; delete o.dAt; delete o.run; h.mission = o; o.reGo = dk(); h.actDays = Math.max(1, d); setAct('mission'); h.zone = -1; h.target = null; h.fighting = false; if (o.lv) { o.lv.first = 1; wqBackCart(o); } const R = ZONES[o.z] && ZONES[o.z].rect; if (R) { h.tx = R[0] + 10; h.ty = R[1] + 10; } }
// 先放著的（受傷、出遠門回來）放回排程，照早上的順序挑。限時的：養傷那幾週照算（給的週數已經多算了要跑幾趟）
function qBack(h, m){ const o = m.o, past = Math.max(0, dk() - m.at); h.offMis = null; if (S.queue.includes(o)) return;
  if (m.ret && !offline && o.lv && !o.lv.done && tmKind(o) === 'timed' && !withPerson(o) && (m.days || 1) - past <= 0) { h.mission = o; h.act = 'mission'; h.actDays = 0; lvEnd(o, false, { why:'time' }); resolveMission(); return; }   // 養傷養到期限過了：照「時間到」算失敗
  o.run = 1; o.dLeft = tmKind(o) === 'timed' && m.ret ? Math.max(1, (m.days || 1) - past) : Math.max(1, m.days || 1); o.dAt = m.at; if (o.lv && !o.lv.w3 && o.lv.vhp != null && !o.lv.done) o.lv.vhp = 100; S.queue.unshift(o); }
// 限時的給幾週（方絢 1/2 22:04）：照新隻數估的週數再多 1 週，每多跑一趟再多 1 週。有人跟著的做到完、魔王、王都這些照舊（回 0）
function qLim(h, o){ if (!o || qOld0(o) || !(o.D > 0) || tmKind(o) !== 'timed' || withPerson(o)) return 0; const d = durInfo(h, o), w = d ? ['slay', 'search', 'probe'].includes(scnType(o)) ? Math.max(1, Math.ceil((wqN(o) * misPace(o) * clamp(1.6 / Math.max(.1, ratio(h, misD(o) / misPk(o))), .8, 1.5)) / dayLen(o))) : d.days : o.days || 1; return w + qTrips(h, o); }
// 一批盡量兩件能一起做：第二件打得過的，挑跟第一件同一區、還有名字可以貼的那層（同一層最好）
function qPair(k, P){ if (!k) return null; const [z, c] = k.split('_').map(Number), ok = x => layerNames(z, x).some(n => !S.offers.some(o => o.n === qSeasonN(n)) && !(S.qPrev || []).some(L => L.includes(qSeasonN(n)))), L = openCells().filter(([a, b]) => a === z && (b === 0 || P / cellD(a, b) >= 1.35) && ok(b)).sort((a, b) => Math.abs(a[1] - c) - Math.abs(b[1] - c)); return L[0] || null; }
const wqBackCart = o => { if (o.lv) delete o.lv.rq; };
// 血少撤退、受傷、倒下被抬回來：一般委託不算失敗，進度和東西都留著，養好再接著做（方絢 1/2 22:03）。守村、王都、故事、魔王、夜裡的照原本
const qKeep = (o, r) => !!o && !!o.lv && !!o.lv.w && !!r && ['hp', 'road', 'nd'].includes(r.why || (r.nd ? 'nd' : '')) && !o.boss && !o.boss2 && !o.rv && !o.story && !o.defW && !o.defB && !o.ag && !o.ug && !o.nite && !o.myDuel && !o.rookie && !o.duel;
function qRetreat(h, o, r){ qSweepUp(1); misSweep(h, o); if (o.lv.done || h.mission !== o) return; const L = o.lv; L.first = 1; if (wqPostOk(h, o)) { wqPost(h, o); sys(`人先送到${OUTPOST_N[o.z]}休息，等${h.name}養好再接著帶`); } else if (L.ph) { L.ph = 0; if (h.dlv && h.dlv.mid === dlvMid(o)) h.dlv = null; if (L.sp && L.sp[L.hit]) { L.got = 0; L.sp[L.hit].d = 0; } }
  const pos = [h.x, h.y]; if (h.campOut && typeof campEnd === 'function') campEnd(h); delete o.stay; if (h.offMis && h.offMis.o !== o) parkPin(h.offMis.o); h.offMis = { o, days:Math.max(1, h.actDays || 1), at:dk(), ret:1 }; h.mission = null; h.actDays = 0; h.target = null; h.fighting = false; if (!offline) [h.x, h.y] = pos; h.leg = null; h.tx = GX; h.ty = GY;
  const pg = o.qt ? `，${qTxt(o, 1)}` : L.w ? `，${wqTxt(o)}` : ''; ev('warn', '撤退', `「${o.n}」還沒做完${pg}，${r.pt ? r.pt + '，' : ''}${h.name}先回來，養好再接著做`);
  if (r.nd) nearDeath(`執行「${o.n}」時失手`, o.z); else if (r.light || r.heavy) injure(r.heavy ? 'heavy' : 'light', `做「${o.n}」時受傷`); else { adj('mood', -3 * loseMood(h)); setAct('rest'); }
  if (!offline && h.act !== 'dying') say(pickS(['先回去養傷，東西我留著', '撐不住了……進度都還在，下次再來'])); }

// ================= 委託要幾趟、幾週 =================
// 平均要打幾隻才夠（收集照機率、搶回來、掃蕩照那種怪在那一層佔幾成）
function qAvg(o){ if (!QT_HIT[o.qt]) return 0; const left = Math.max(0, o.qn - qCnt(o)); let per = 1; if (o.qt === 'back') per = 16; else if (o.qt === 'col') { const [p, m] = QR_COL[qz3(o.z)]; per = (1 - Math.pow(1 - p, m)) / p; }
  const M = CELL_MIX[clamp(o.cell || 0, 0, 3)], sh = o.qm < 0 ? 1 : [0, 1, 2, 3].reduce((a, t) => a + (wqTier(o.z, t) === o.qm ? M[t] : 0), 0) || .3; return Math.max(1, Math.round(left * per / Math.max(.3, sh))); }
// 一趟打不完要跑幾趟（限時的每多一趟多給 1 週，方絢 1/2 22:04）：試打 10 次，看一趟平均打倒幾成
const QTRIP = new Map();
function qTrips(h, o){ if (!o || !(o.D > 0) || o.boss || o.boss2) return 1; const key = (o.id || o.n) + '|' + Math.round(power(h)) + '|' + potTot(h); if (QTRIP.has(key)) return QTRIP.get(key); let k = 0, n = 0; try { FS_DRY = {}; for (let i = 0; i < 10; i++) { const r = simMission(h, o); n += r.total || 1; k += r.ok ? r.total || 1 : r.kills || 0; } } catch (e) { n = k = 1; } finally { FS_DRY = 0; } const v = clamp(Math.ceil(n / Math.max(1, k) - .15), 1, 4); if (QTRIP.size > 200) QTRIP.clear(); QTRIP.set(key, v); return v; }

// ---------- 教學兩頁（方絢 1/2）：第一次接到收集、第一次身上有兩件，各一頁，不同一天 ----------　§F1-3-教
// S.tut.qh＝{ get:收集那頁看過, two:兩件那頁看過, d:上一頁是哪天跳的 }。舊存檔（這版以前就開的）、換過勇者：當作看過；關掉教學：不跳，規則照樣有效
const qTutNew = () => S.day === 0 && wkOf() === 0 && !(S.qDone || []).length;
function qTutTick(){ if (!S || !S.tut || offline || OFFP || !H()) return; const T = S.tut, h = H(); if (!T.qh) T.qh = qTutNew() && (S.gen || 1) === 1 ? {} : { get:1, two:1 }; const Q = T.qh; if (Q.get && Q.two || !T.on || (S.gen || 1) !== 1) return;
  const L = qAll(), k = !Q.get && L.some(o => o.qt === 'col') ? 'get' : !Q.two && L.length >= 2 ? 'two' : ''; if (!k || Q.d === dk() || !lifeOk(h)) return;
  if (S.q || S.bq || S.paused || document.hidden || S.agOut || tutCur || T.line || T.fk || sheetT || popBusy() || uiHold() || popHold() || isAsleep() || VRAID || DR || LFE || ROADV || (t1On() && !t1Free()) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on, #opCv, #tmenu, #hmenu')) return;
  Q.d = dk(); popMark(); const o = L.find(x => x.qt === 'col'), done = () => { Q[k] = 1; popMark(); if (typeof t1Gap === 'function') t1Gap(); save(); };
  if (k === 'get') flipCard((c => c && c.toDataURL ? `<img src="${c.toDataURL()}" style="height:72px;image-rendering:pixelated" alt="">` : IC('排程', 5))(qImg(o)), '收集的委託', ['接了才會掉，湊滿就完成。'], done); else flipCard(IC('排程', 5), '一次接好幾件', ['接了的都會一起算。'], done); }
setInterval(() => { try { qTutTick(); } catch (e) { console.error(e); } }, 1000);
