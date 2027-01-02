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
  '收集藍色的小菇傘':['col', '蘑菇怪', '小菇傘', 'qumb', 'float'], '採集樹樁怪身上的木耳':['gather', '', '木耳', 'ear'], '找回布商的錢袋':['back', '哥布林', '錢袋', 'qpouch'], '收集白色的蛛卵':['col', '毒蜘蛛', '蛛卵', 'qegg', 'pull'],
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
function qUp(o, post){ if (!o || o.qt || o.lv || qOld0(o)) return o; const t = qType(o); if (!t) { if (post && o.gc == null && !o.biz) o.gc = chance(.6) ? 1 : 0; return o; }
  const r = qRow(o) || [], z = o.z, mi = r[1] ? MON2[z].findIndex(m => m[0] === r[1]) : t === 'sweep' ? MON2[z].findIndex(m => ((o.monN || '') + (o.n || '')).includes(m[0])) : -1;
  o.qt = t; o.qm = mi; o.qn = t === 'col' ? (o.hard ? QN_COLH : QN_COL)[qz3(z)] : t === 'sweep' ? (o.hard ? QN_SWH : QN_SW) : t === 'gather' ? QN_COL[qz3(z)] : t === 'rope' || t === 'lamp' || t === 'net' ? 6 : t === 'water' ? 2 : 1;
  if (!o.qp) o.qp = { n:0, m:0 }; if (post && o.gc == null) o.gc = chance(.6) ? 1 : 0; return o; }
function qUpAll(post){ if (!S) return; [S.offers, S.queue, S.agTasks].forEach(L => (L || []).forEach(o => qUp(o, post && L === S.offers))); (S.bizBack || []).forEach(e => e && qUp(e.c, post)); (S.wantQ || []).forEach(x => x && qUp(x.o)); const h = H(); if (h) { qUp(h.mission); if (h.offMis) qUp(h.offMis.o); }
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
function qTake(c, quiet){ const h = H(), mt = S.mt; mt.chests = mt.chests.filter(x => x !== c); const o = qAll().find(x => x.id === c.qi); if (!o) return; const ev = o.lv && o.lv.pm != null;
  if (ev) { o.lv.hk = 1; } else { o.qp = o.qp || { n:0, m:0 }; o.qp.n = Math.min(o.qn, o.qp.n + 1); }
  const dn = ev || qDone(o), me = o === h.mission; if (dn && me && o.lv) o.lv.qc = 1;
  if (quiet || offline) { if (dn && me) lvEnd(o, true); else if (dn) qWait(o); return; }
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
  if (!live) return; h.retT = S.day; resPush({ t:performance.now(), ok:true, it:o.itOnly && typeof rmItemTxt === 'function' ? rmItemTxt(o) : '', n:o.n || '', gold:S.gold - g0, hunt:0, fame:S.fame - f0, lv:h.lv > lv0, lvN:h.lv, hn:h.name, hurt:false, gc:o.gc ? 1 : 0, im:qImg(o) }); save(); }
// 附的寶箱：貼出來就抽好的 gc；改版前接的（沒有 gc）照舊做完才抽六成
function qPay(h, o){ if (o.z >= 0 && (o.gc != null ? o.gc : chance(.6))) giveChest(h, Math.min(2, rollChestT(o.z) + (danger(ratio(h, misD(o))).i >= 1 ? 1 : 0)), o.z, `完成「${o.n}」`, 1); }
// 完成牌排隊：一次一張，收掉才掛下一張（turn.js 看板那段也等它）
let RESQ = [];
function resPush(r){ const now = performance.now(); if (RES && !RES.mini && now - RES.t < 4200 || RESQ.length) RESQ.push(r); else { RES = r; turnNew('sign'); } }
function resNext(now){ if (!RESQ.length || (RES && now - RES.t < 4200)) return false; RES = RESQ.shift(); RES.t = now; return true; }

// ================= 每一格：撿、掛牌、進袋子 =================
function qTick(dt){ if (!S || offline) { QPK = null; QDO = null; return; } const h = H(); if (!h) return; const now = performance.now();
  if (S !== QT_S) { QT_S = S; QPK = null; QDO = null; RESQ = []; QCH = []; qUpAll(); }
  const d = S.paused ? 0 : dt;
  if (QPK) { if (QPK.hid !== h.gen || !['hunt', 'mission'].includes(h.act)) { const P = QPK; QPK = null; qPkEnd(h, P); } else if ((QPK.t += d) > (QPK.dn ? QPK_T[1] : QPK_T[2]) * 1) { const P = QPK; QPK = null; qPkEnd(h, P); } }
  if (S.mt && S.mt.chests && S.mt.chests.some(c => c.qi != null)) qSweepUp();
  qDoTick(h, d, now); if (RES && RESQ.length) resNext(now);
  if (QPK || (h.mission && h.mission.lv && h.mission.lv.endWait)) return;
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
  qSort(); const hr = hourOf(), B = S.queue.find(x => qCan(x, hr) && !x.riskQ); if (!B) return false; const A = Object.assign({}, o, { pin:o.pin0 }), a = qRank(h, A), b = qRank(h, B), oth = ['rest', 'dun', 'gate'].includes(B.kind) && !(B.kind === 'rest' && B.by === 'hero' && !qTired(h));
  if (!(oth || b[0] < a[0] || (b[0] === a[0] && (b[1] < a[1] || (b[1] === a[1] && b[0] === 0))))) return false;
  qLay(h); if (!o.layS) { o.layS = 1; say(`「${qShort(o.n)}」先放著，晚點再做`); } return true; }
// 把手上這件放回排程：進度留著，下次輪到直接接著做
function qLay(h){ const o = h.mission; if (!o) return; if (h.campOut && typeof campEnd === 'function') campEnd(h); delete o.stay; qSweepUp(1); if (h.mission !== o) return; o.run = 1; o.dLeft = h.actDays || 1; o.dAt = dk(); S.queue.unshift(o); h.mission = null; h.actDays = 0; h.act = 'idle'; h.target = null; h.fighting = false; }
// 接著做：不寫出發、不問危險、不收傭金、不加壓力
function qResume(h, o){ if (o.d0 != null && o.dAt != null) o.d0 += Math.max(0, dk() - o.dAt); const d = o.dLeft || 1; delete o.dLeft; delete o.dAt; delete o.run; h.mission = o; o.reGo = dk(); h.actDays = Math.max(1, d); setAct('mission'); h.zone = -1; h.target = null; h.fighting = false; if (o.lv) { o.lv.first = 1; wqBackCart(o); } const R = ZONES[o.z] && ZONES[o.z].rect; if (R) { h.tx = R[0] + 10; h.ty = R[1] + 10; } }
const wqBackCart = o => { if (o.lv) delete o.lv.rq; };
// 血少撤退、受傷、倒下被抬回來：一般委託不算失敗，進度和東西都留著，養好再接著做（方絢 1/2 22:03）。守村、王都、故事、魔王、夜裡的照原本
const qKeep = (o, r) => !!o && !!o.lv && !!o.lv.w && !!r && ['hp', 'road', 'nd'].includes(r.why || (r.nd ? 'nd' : '')) && !o.boss && !o.boss2 && !o.rv && !o.story && !o.defW && !o.defB && !o.ag && !o.ug && !o.nite && !o.myDuel && !o.rookie && !o.duel;
function qRetreat(h, o, r){ qSweepUp(1); misSweep(h, o); if (o.lv.done || h.mission !== o) return; const L = o.lv; L.first = 1; if (L.ph) { L.ph = 0; if (h.dlv && h.dlv.mid === dlvMid(o)) h.dlv = null; if (L.sp && L.sp[L.hit]) { L.got = 0; L.sp[L.hit].d = 0; } }
  const pos = [h.x, h.y]; if (h.campOut && typeof campEnd === 'function') campEnd(h); delete o.stay; if (h.offMis && h.offMis.o !== o) parkPin(h.offMis.o); h.offMis = { o, days:Math.max(1, h.actDays || 1), at:dk() }; h.mission = null; h.actDays = 0; h.target = null; h.fighting = false; if (!offline) [h.x, h.y] = pos; h.leg = null; h.tx = GX; h.ty = GY;
  const pg = o.qt ? `，${qTxt(o, 1)}` : L.w ? `，${wqTxt(o)}` : ''; ev('warn', '撤退', `「${o.n}」還沒做完${pg}，${h.name}先回來，養好再接著做`);
  if (r.nd) nearDeath(`執行「${o.n}」時失手`, o.z); else if (r.light || r.heavy) injure(r.heavy ? 'heavy' : 'light', `做「${o.n}」時受傷`); else { adj('mood', -3 * loseMood(h)); setAct('rest'); }
  if (!offline && h.act !== 'dying') say(pickS(['先回去養傷，東西我留著', '撐不住了……進度都還在，下次再來'])); }

// ================= 委託要幾趟、幾週 =================
// 平均要打幾隻才夠（收集照機率、搶回來、掃蕩照那種怪在那一層佔幾成）
function qAvg(o){ if (!QT_HIT[o.qt]) return 0; const left = Math.max(0, o.qn - qCnt(o)); let per = 1; if (o.qt === 'back') per = 16; else if (o.qt === 'col') { const [p, m] = QR_COL[qz3(o.z)]; per = (1 - Math.pow(1 - p, m)) / p; }
  const M = CELL_MIX[clamp(o.cell || 0, 0, 3)], sh = o.qm < 0 ? 1 : [0, 1, 2, 3].reduce((a, t) => a + (wqTier(o.z, t) === o.qm ? M[t] : 0), 0) || .3; return Math.max(1, Math.round(left * per / Math.max(.3, sh))); }
// 一趟打不完要跑幾趟（限時的每多一趟多給 1 週，方絢 1/2 22:04）：試打 10 次，看一趟平均打倒幾成
const QTRIP = new Map();
function qTrips(h, o){ if (!o || !(o.D > 0) || o.boss || o.boss2) return 1; const key = (o.id || o.n) + '|' + Math.round(power(h)) + '|' + potTot(h); if (QTRIP.has(key)) return QTRIP.get(key); let k = 0, n = 0; try { FS_DRY = {}; for (let i = 0; i < 10; i++) { const r = simMission(h, o); n += r.total || 1; k += r.ok ? r.total || 1 : r.kills || 0; } } catch (e) { n = k = 1; } finally { FS_DRY = 0; } const v = clamp(Math.ceil(n / Math.max(1, k) - .15), 1, 4); if (QTRIP.size > 200) QTRIP.clear(); QTRIP.set(key, v); return v; }

// ================= 圖：專屬的東西 =================　§K6
Object.assign(SK_PAL, { a:'#b87a44', A:'#dca468', e:'#8e5a30', u:'#4f93f0', U:'#a8ccff', q:'#b09cd0', Q:'#f6f2ff' });
Object.assign(SK_ROWS, {
  qwood:['..LL....BB..', '.LBBL..BLBb.', '.LBBBbBBLBb.', 'LLLLLLLLLLLb', 'BBBBBBBBBBBb', '.LBBb..BLBb.', '.LBBb..BLBb.', 'LLLLLLLLLLLb', 'BBBbBBBBBBBb', '.LBBb..BLBb.'],
  qpail:['.sSSSSSSs.', 's.CCCCCC.s', 'BcCcccccnB', 'LBBbBBbBBb', 'mmmmmmmmmm', 'LBBbBBbBBb', 'LBBbBBbBBb', 'mmmmmmmmmm', '.BBbBBbBB.'],
  qamu:['o.......o', '.o.....o.', '..o...o..', '..yyyyy..', '.yYyyyyo.', 'yYWWWWWyo', 'yWWcnkcWo', 'yWWcknCWo', '.yWWWWWo.', '..yyyoo..'],
  qwick:['...WW...', '..W..W..', '.....W..', '....Ww..', '...Ww...', '..Ww....', '..WWw...', '...Www..', '..ssss..', '..mmmm..'],
  qspike:['..sSSSs..', '.SSSssmm.', '.ssssmmm.', '...Ssm...', '...Ssm...', '...Ssm...', '...Ssm...', '....sm...', '....sm...', '....m....'],
  qnet:['yyyyyyyyyyyy', 'L..L..L..L.L', '.LL.LL.LL.L.', '.LL.LL.LL.L.', 'L..L..L..L.L', 'L..L..L..L.L', '.LL.LL.LL.L.', 'L..L..L..L.L', 'r...r...r..r'],
  qwhis:['....hhh....', '..hhPPPhh..', '.hPhPhPhPh.', 'hPhPhPhPhPh', 'hPhPhPhPhPh', '.hhhhhhhhh.', '...yyyy....', '..yykyyy...', '...yyyy....'],
  qnail:['BBBBBB.', 'eeeeee.', '..Bb...', '..Bb...', '..Bb...', '..Bb...', '..Bb...', '...b...', '...b...'],
  qseed:['....g.g..', '...gGgG..', '....gg...', '.....D...', '..BBBB...', '.BLLBBb..', '.BLBBBb..', '.BBBBbb..', '..bbbb...'],
  qrope:['LLLL......', 'L..LLL....', 'B....LLL..', '.......LL.', '..LLLL..LL', '.LL..BBB.L', 'LL.....BBL', 'L.......L.', 'BBBBBBBB..'],
  qfeat:['.......WC', '.....WWWC', '....WWCWC', '...WWCWCc', '..WWCWCc.', '..WCWCc..', '.WCWcc...', '.Ccc.....', 'sn.......', 's........'],
  qlamp:['.y..y..y.', '.Y..Y..Y.', '.W..W..W.', '.W..W..W.', 'sssssssss', '.mmSSmmm.', '...Ss....', '...Ss....', '...Ss....', '.SSsssm..'],
  qspear:['....S....', '...SSs...', '...SSs...', '..SSSsm..', '..SSSsm..', '.SSSSssm.', '.SSSssmm.', '..ssmmm..', '...dd....', '...dr....', '...d.....'],
  qfang:['PPPp......', 'WWWPp.....', '.WWWPp....', '..WWWp....', '...WWPp...', '...WWPp...', '...WWp....', '..WWp.....', '..Wp......', '.Wp.......'],
  qring:['...yyyy...', '..yYYyyo..', '.yY....oo.', 'yY......oo', 'yy......oo', 'yy......oo', '.yy....oo.', '..yyyooo..', '...oooo...'],
  qpearl:['...vvvv...', '..vpPPvvk.', '.vpPWPvvvk', '.vPWPpvvvk', '.vpPpvvvvk', '.vvvvvvvkk', '..vvvvvkk.', '...kkkkk..'],
  qhorn:['.........W', '........WW', '.......WWw', '......WWw.', '.....WWw..', '...WWWw...', '.WWWWw....', 'BBWWw.....', 'bBBw......', '.bb.......'],
  qcand:['....y....', '...yYy...', '...oyo...', '....k....', '..tttTT..', '..ttttT..', '..tvttT..', '..tttvT..', '..ttttT..', '.oyyyyyo.'],
  qnote:['LLLLLLLLL.', 'LWWWWWWWL.', 'LWkkkkWWL.', 'LWWWWWWWL.', 'LWkkkkkWL.', 'LWWWWrrWL.', 'LWkkkrrWL.', 'LLLLLLLLL.'] });
const QART = { qumb:() => akArt('q_umb', 13, 11, r => { r(4, 0, 5, 1, '#7db4ff'); r(2, 1, 9, 1, '#7db4ff'); r(1, 2, 11, 2, '#4f93f0'); r(0, 4, 13, 2, '#4f93f0'); r(0, 6, 13, 1, '#2f63b8'); r(3, 2, 2, 2, '#fff'); r(8, 3, 2, 2, '#fff'); r(1, 5, 1, 1, '#fff'); r(2, 1, 3, 1, '#a8ccff'); r(6, 7, 2, 4, '#f4e2c0'); r(7, 7, 1, 4, '#d8b98a'); }),
  qpouch:() => akArt('q_pou', 11, 11, r => { r(3, 0, 5, 2, '#d8b070'); r(4, 2, 3, 1, '#e8543a'); r(2, 3, 7, 2, '#b87a44'); r(0, 5, 11, 4, '#b87a44'); r(1, 9, 9, 2, '#8e5a30'); r(2, 4, 2, 3, '#dca468'); r(5, 6, 2, 3, '#f7c94a'); }),
  qegg:() => akArt('q_egg', 10, 10, r => { r(3, 0, 4, 1, '#fff'); r(1, 1, 8, 3, '#f6f2ff'); r(0, 4, 10, 4, '#e6def4'); r(1, 8, 8, 2, '#c4b6dc'); r(2, 2, 2, 2, '#fff'); r(6, 5, 2, 2, '#b09cd0'); }) };
const qSpr = k => k ? QART[k] ? QART[k]() : skSpr(k) : null;

// ================= 畫 =================　§演-9
const qBob = (c, now) => Math.floor(now / 420 + c.x) % 2;
// 地上那樣東西（map.js drawThings 叫）：從怪身上彈出來、飄下來、拔出來、滾出來，再落地
function qDrawDrop(c, now){ const im = qSpr(c.qk); if (!im) return; const p0 = CHEST_POP.get(c), D = c.qa === 'float' ? 1300 : 650, a = p0 == null ? 1 : (performance.now() - p0) / D; if (a >= 1 && p0 != null) CHEST_POP.delete(c); if (a < 0) return; const gy = monGY(c.z) + 5; let x = c.x, y = gy, rot = 0; const k = Math.min(1, a);
  if (k < 1) { if (c.qa === 'float') { x += Math.sin(k * 9) * 7 * (1 - k); y = gy - 30 * (1 - k); } else if (c.qa === 'roll') { x -= (1 - k) * 16; y -= Math.abs(Math.sin(k * 9)) * 7 * (1 - k); rot = -(1 - k) * 5; } else { y -= Math.sin(k * Math.PI) * (c.qa === 'pull' ? 24 : 16); x -= (1 - k) * 9; rot = c.qa === 'pull' ? (1 - k) * 4 : 0; } }
  else { ctx.fillStyle = 'rgba(63,38,49,.25)'; ctx.fillRect(Math.round(x - 6), gy - 1, 12, 2); if (Math.floor(now / 380) % 3 === 0) qSpark(x, gy - im.height / 2, im.width / 2 + 3); }
  if (rot) { ctx.save(); ctx.translate(Math.round(x), Math.round(y - im.height / 2)); ctx.rotate(rot); ctx.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); ctx.restore(); } else akPut(ctx, im, x, y - (k < 1 ? 0 : qBob(c, now))); }
function qSpark(x, y, r){ ctx.fillStyle = '#fff3a0'; [[0, -1], [1, 0], [0, 1], [-1, 0], [.7, -.7], [-.7, -.7]].forEach(([a, b]) => ctx.fillRect(Math.round(x + a * r), Math.round(y + b * r), 2, 2)); }
// 帶小圖的一行字（世界座標）
function qTag(im, t, x, y, col, a){ ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.font = fz(7) + 'px Cubic11, sans-serif'; const w = ctx.measureText(t).width, iw = im ? im.width * .8 : 0, X = x - (w + iw + (im ? 2 : 0)) / 2; if (im) ctx.drawImage(im, X, y - im.height * .4 - 2, iw, im.height * .8); ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = '#3f2631'; const tx = X + iw + (im ? 2 : 0); ctx.strokeText(t, tx, y); ctx.fillStyle = col || '#ffe98a'; ctx.fillText(t, tx, y); ctx.restore(); }
// 別件的東西：彈出來、飛進袋子、跳「1／5」
let QCH = [];
function qChip(o, pos, at, k){ if (offline || !pos || (typeof pref !== 'undefined' && !pref.fx)) return; if (QCH.length > 8) QCH.shift(); QCH.push({ im:qImg(o), x:pos.x, y:pos.y, t0:performance.now() + (at || 0) + (k || 0) * 500, sw:o.qt === 'sweep' ? 1 : 0, tx:o.qt === 'sweep' || o.qt === 'back' || o.qt === 'find' ? qTxt(o, 1) : `${qCnt(o)}／${o.qn}` }); }
function qDrawFx(now){ const h = H(); if (!h) return; if (heroHidden(h) || heroMap(h) === 'vil') { QCH.length = 0; return; }
  QCH = QCH.filter(c => now - c.t0 < 2100); QCH.forEach((c, j) => { const a = now - c.t0; if (a < 0) return; const ex = h.x, ey = h.y - 12;
    if (!c.sw && a < 900) { const k = a < 350 ? 0 : (a - 350) / 550, hop = a < 350 ? Math.sin(a / 350 * Math.PI) * 12 : 0, x = c.x + (ex - c.x) * k, y = c.y - hop - 4 + (ey - c.y + 4) * k - Math.sin(k * Math.PI) * 12; if (c.im) { const s = 1 - .4 * k; ctx.drawImage(c.im, Math.round(x - c.im.width * s / 2), Math.round(y - c.im.height * s / 2), c.im.width * s, c.im.height * s); } return; }
    const t = (c.sw ? a : a - 900) / 1200; if (t <= 1) qTag(c.im, c.tx, h.x + 16, h.y - 34 - t * 8 - j * 9, '#ffe98a', t < .7 ? 1 : (1 - t) / .3); });
  if (qPkOn(h) && QPK.t >= QPK_T[0] && QPK.t < QPK_T[1] + .5 && QPK.im) { const up = clamp((QPK.t - QPK_T[0]) / .18, 0, 1), y = h.y - 8 - 18 * up; akPut(ctx, QPK.im, h.x + (heroLeft(h) ? -5 : 5), y); qSpark(h.x, y - QPK.im.height / 2, 11); if (!QPK.back) qTag(null, QPK.tx, h.x, y - QPK.im.height - 6); }
  if (QDO && QDO.o.qt === 'lamp' && QDO.t < QDO_T.lamp) ctx.drawImage(qTaper(), Math.round(h.x + (QDO.left ? -11 : 6)), Math.round(h.y - 27)); if (QDO && QDO.o.qt === 'rope') ctx.drawImage(qHam(), Math.round(h.x + (QDO.left ? -14 : 5)), Math.round(h.y - 26 + (Math.floor(now / 200) % 2) * 5)); }
const heroLeft = h => QPK ? QPK.dir < 0 : false;
// 他的樣子（map.js drawSprite 叫）：回傳 null＝照平常
function qPose(h){ if (h !== H() || offline) return null; if (qPkOn(h)) { const t = QPK.t; if (t < QPK_T[0]) return { crouch:true, armF:'low', left:QPK.dir < 0 }; if (t < QPK_T[1]) return { armF:'up', expr:'happy', left:QPK.dir < 0 }; return null; }
  if (QDO) { const t = QDO.t, T = QDO_T[QDO.o.qt], q = QDO.o.qt; if (q === 'rope' || q === 'lamp') return { armF:t < T * .6 ? 'up' : 'out', expr:t < T * .6 ? null : 'happy', left:QDO.left }; if (t < T * .6) return { crouch:Math.floor(t / .23) % 3 !== 2, armF:'low', left:QDO.left }; return QDO.hit ? { armF:'up', expr:'happy', left:QDO.left } : { left:QDO.left }; }
  const w = qWkPose(h); return w; }
const qHam = () => akArt('q_ham', 8, 9, r => { r(0, 0, 8, 4, '#8b9bb4'); r(0, 0, 8, 1, '#e6ecf5'); r(3, 4, 2, 5, '#a8703f'); });
const qTaper = () => akArt('q_tp', 3, 8, r => { r(0, 3, 3, 5, '#fff6de'); r(0, 0, 3, 3, '#ff9a2a'); r(1, 0, 1, 2, '#fff3a0'); });

// ================= 送水、撈網、扶手繩、點燭台 =================　§演-9-1
// 輪到這件才專心做（送水、撈網）；扶手繩和燭台輪到時一處一處做，別件時走到附近也會順手做（上面 QDO）
//   送水：水缸拿空桶 → 水窪裝滿 4 格 → 提回來倒 → 再一趟。被打到三成機會灑 1 格，灑光回去重裝。撈網：6 張，偶爾拉到靴子、小魚（不算），最後掛回漁港的架子
const QT_WORK = { rope:1, lamp:1, water:1, net:1 }, Q_SPILL = .3, Q_JUNK = .25;
const qY = c => WY1 - 3 + (c || 0) * DH, QW_JAR = () => ZONES[2].rect0[0] + 124, QW_POOL = () => { const R = ZONES[2].rect0; return Math.round(Math.min(R[2] - 60, Math.max(safeEnd(2) + 90, R[0] + 380))); }, QW_RACK = () => ZONES[4].rect0[0] + 168;
const QFAKE = {}, qScnO = k => QFAKE[k] || (QFAKE[k] = k === 'rope' ? { n:'修好冰洞的扶手繩', z:5, cell:2, qt:'rope', qn:6 } : { n:'點亮城門前的燭台', z:6, cell:0, qt:'lamp', qn:6 });
// map.js stageLay 排好之後叫：用這件自己記著的那幾處（放下再接回來不會重排）
function qLaySp(s, h, o){ const L = o.lv; if (!o.qt || !L) return; if (QT_SPOT[o.qt]) { L.sp = qSpots(o); L.hit = o.qt === 'find' ? o.qh : o.qt === 'gather' ? L.sp.length - 1 : -1; return; }
  if (o.qt === 'water') { if (!o.sps) o.sps = [0, 1, 0, 1, 0].map(k => ({ x:k ? QW_POOL() : QW_JAR(), k, d:0 })); L.sp = o.sps; if (o.wt == null) o.wt = 0; }
  else if (o.qt === 'net') { if (!o.sps) { const a = Math.max(safeEnd(4) + 60, QW_RACK() + 60), b = ZONES[4].rect0[2] - 60; o.sps = Array.from({ length:6 }, (_, i) => ({ x:Math.round(a + (b - a) * (i + .5) / 6), k:0, d:0 })).concat([{ x:QW_RACK() + 15, k:1, d:0 }]); } L.sp = o.sps; } }
const qWkDur = (o, p, last) => o.qt === 'rope' ? 2 : o.qt === 'lamp' ? last ? 2.5 : 1.5 : o.qt === 'water' ? p.k ? 1.8 : p === o.sps[0] ? .8 : 2 : p.k ? 2 : 3.2;
const qWkX = (s, h, o, p) => o.qt === 'net' && !p.k ? p.x - 16 : o.qt === 'water' ? p.k ? p.x - 30 : p.x - 26 : o.qt === 'net' ? p.x + 32 : p.x + (h.x < p.x ? -15 : 15);
function qWkTick(s, h, o, now, sdt, run){ const L = o.lv; stageLay(s, h, o); const P = L.sp || [], dt = run && G_MUL > 0 ? Math.min(sdt, .17) : 0; s.rv = null; s.rum = 0; s.pts = P.map(p => [p.x, skY(s)]); s.found = P.filter(p => p.d).length; if (L.done) { s.wk = null; return; }
  if (typeof otMealPh === 'function' && otMealPh(h)) return; const i = P.findIndex(p => !p.d), p = P[i], tg = s.tg, near = !!(tg && !tg.kt && Math.abs(tg.x - h.x) < scnGap(s) + 18);
  if (o.qt === 'water') { const carry = o.wt > 0; if (near && carry && o.pd == null) { o.pd = Math.round(h.x); skSay('等等，先放下'); } if (near && o.pd != null && HFX && HFX.mis && HFX.hurt && HFX !== s.qfx) { s.qfx = HFX; if (chance(Q_SPILL)) { o.wt--; qSplash(o.pd, qY(s.c) - 8, now); skSay(o.wt ? '啊，灑了一點' : '灑光了……再去裝一桶'); if (!o.wt) { delete o.pd; const k = P.findIndex(q => !q.d); if (k > 0) P[k - 1].d = 0; s.wk = null; } } }
    if (!near && o.pd != null && Math.abs(h.x - o.pd) < 8) delete o.pd; }
  if (!p) { lvEnd(o, true); return; }
  if (near || (o.qt === 'water' && o.pd != null) || Math.abs(h.x - qWkX(s, h, o, p)) > 5 || Math.abs(h.y - (s.sy + 4)) > 12) { s.wk = null; return; }
  const last = P.filter(q => !q.d).length === 1; if (!s.wk || s.wk.i !== i) s.wk = { i, t:0, left:o.qt === 'net' && p.k || p.x < h.x, junk:o.qt === 'net' && !p.k && chance(Q_JUNK) ? Math.random() < .5 ? 'boot' : 'fish' : '' }; const w = s.wk, a = w.t; w.t += dt; qWkFx(s, h, o, p, w, a, now); if (w.t < qWkDur(o, p, last)) return;
  s.wk = null; if (w.junk) return; p.d = 1; const Q = o.qp = o.qp || { n:0, m:0 };
  if (o.qt === 'water') { if (p.k) o.wt = 4; else if (i) { o.wt = 0; Q.n++; } } else if (o.qt === 'net') { if (!p.k) Q.n = Math.min(6, Q.n + 1); } else Q.n = qCnt(o);
  if (P.every(q => q.d)) { S.qScn = S.qScn || {}; S.qScn[o.qt] = dk(); if (o.qt === 'rope') L.clim = 1; L.qc = 1; lvEnd(o, true); } save(); }
const qEv = (a, b, t) => (t ? a < t : a <= 0) && b >= t, qSfx = k => { if (typeof SFX === 'function') SFX(k); };
function qSplash(x, y, now){ skBits(x, y + 8, ['#2f86c8', '#d4f2ff'], 7, now); }
function qWkFx(s, h, o, p, w, a, now){ const b = w.t, y = qY(s.c), ev = t => qEv(a, b, t);
  if (o.qt === 'rope') { [.3, .8, 1.3].forEach(t => { if (ev(t)) { ffSpark(p.x, y - 18, 5, FF_GOLD, now); qSfx('anvil_soft'); } }); if (ev(0) && !s.qSaid) { s.qSaid = 1; skSay('斷了好幾處'); } if (ev(1.5)) s.pop2 = { txt:`扶手繩 ${qCnt(o) + 1}／6`, x:h.x, y:h.y - 24, t:now }; }
  if (o.qt === 'lamp') { if (ev(0) && !s.qSaid) { s.qSaid = 1; skSay('全都熄了'); } if (ev(.9)) { s.pop2 = { txt:`燭台 ${qCnt(o) + 1}／6`, x:h.x, y:h.y - 24, t:now }; qSfx('pick_mat'); if (qCnt(o) === 5) skSay('整條路都亮了'); } }
  if (o.qt === 'water') { if (p.k) { if (ev(.5)) { qSplash(p.x - 8, y - 4, now); qSfx('poof'); } } else if (p === o.sps[0]) { if (ev(.1)) skSay('桶子在這裡，走吧'); } else { if (ev(.5) || ev(1)) qSplash(p.x, y - 24, now); if (ev(1.4)) s.pop2 = { txt:`水桶 ${o.qp.n + 1}／2`, x:h.x, y:h.y - 24, t:now }; } }
  if (o.qt === 'net') { if (p.k) { if (ev(.4)) skSay('掛好了，都還你們'); } else { if (ev(.6)) qSplash(p.x + 38, y - 24, now); if (ev(1.5)) skSay('好重！'); if (ev(2.2)) { qSplash(h.x + 30, y - 24, now); qSfx('chest_open'); if (w.junk) skSay(w.junk === 'boot' ? '是靴子……' : '是小魚，回去吧'); else s.pop2 = { txt:`漁網 ${o.qp.n + 1}／6`, x:h.x, y:h.y - 34, t:now }; } } } }
function qWkPose(h){ const s = SCN, o = h.mission; if (!s || s.off || !o || !QT_WORK[o.qt] || !o.lv || o.lv.done || h.act !== 'mission') return null; const w = s.wk, t = w ? w.t : 0; if (!w) return o.qt === 'water' && o.wt > 0 && o.pd == null ? { armF:'out', mv:1 } : null; const p = o.sps[w.i];
  if (o.qt === 'rope') return { armF:t < 1.4 ? 'up' : 'out', expr:t > 1.4 ? 'happy' : null, left:w.left }; if (o.qt === 'lamp') return { armF:'up', expr:t > .9 ? 'happy' : null, left:w.left };
  if (o.qt === 'water') return p.k ? { crouch:t < 1.3, armF:'low' } : { armF:'out', armB:'out', expr:'happy' };
  return p.k ? { armF:'up', expr:'happy', left:true } : t < 1.4 ? { armF:'diag' } : t < 2.2 ? { armF:'diag', armB:'diag', sq:1 } : { armF:'up', armB:w.junk ? null : 'up', expr:w.junk ? 'sad' : 'happy' }; }

// ---------- 景物和手上的東西 ----------　§K6 §演-9-1
const QWC = { l:'#d8a06a', m:'#a8703f', d:'#74472a', k:'#c0cbdc', K:'#8b9bb4', b:'#59b8f0', B:'#2f86c8', c:'#d4f2ff' };
const qBucket = f => akArt('q_bk' + f, 12, 11, r => { const W = QWC; r(0, 1, 12, 2, W.l); r(1, 3, 10, 7, W.m); r(2, 10, 8, 1, W.d); r(1, 4, 10, 1, W.k); r(1, 8, 10, 1, W.K); [4, 7].forEach(x => r(x, 5, 1, 3, W.d)); if (f) { r(1, 0, 10, 2, W.b); r(2, 0, 4, 1, W.c); } else r(1, 1, 10, 1, '#4a2c20'); });
const qJar = f => akArt('q_jar' + f, 24, 24, r => { const W = QWC; r(5, 0, 14, 3, '#e8b07a'); r(4, 3, 16, 2, '#8e5230'); r(2, 5, 20, 4, '#d08a52'); r(0, 9, 24, 9, '#c07a44'); r(2, 18, 20, 4, '#a8643a'); r(5, 22, 14, 2, '#8e5230'); r(2, 8, 3, 9, '#e8b07a'); [3, 8, 13, 18].forEach(x => r(x, 12, 3, 2, '#f4dca8')); if (f) { r(6, 0, 12, 2, W.b); r(7, 0, 5, 1, W.c); } else r(6, 1, 12, 1, '#4a2c20'); });
const qPool = () => akArt('q_pool', 44, 8, r => { const W = QWC; r(6, 0, 32, 8, W.b); r(2, 2, 40, 5, W.b); r(0, 3, 44, 3, W.b); r(8, 1, 14, 1, W.c); r(24, 4, 10, 1, W.c); r(6, 6, 16, 1, W.B); });
const qNetIm = () => akArt('q_net', 18, 13, r => { for (let y = 0; y < 13; y++) for (let x = 0; x < 18; x++) { if (y < 2 && (x < 2 || x > 15)) continue; r(x, y, 1, 1, (x + y) % 4 === 0 || (x - y + 20) % 4 === 0 ? '#f0e2b8' : '#3f6a86'); } r(1, 0, 16, 2, '#e0c080'); [2, 8, 14].forEach(x => r(x, 11, 3, 2, '#e8543a')); });
const qFishIm = () => akArt('q_fish', 12, 7, r => { r(2, 1, 7, 5, '#7db4ff'); r(1, 2, 9, 3, '#7db4ff'); r(3, 4, 6, 1, '#d4f2ff'); r(9, 1, 3, 2, '#4f93f0'); r(9, 4, 3, 2, '#4f93f0'); r(2, 2, 1, 1, '#3f2631'); });
const qPost = () => akArt('q_pst', 3, 17, r => { r(0, 0, 3, 17, '#a8703f'); r(0, 0, 1, 17, '#d8a06a'); r(0, 0, 3, 3, '#f2f8ff'); });
const qCs = on => akArt('q_cs' + on, 13, 24, r => { r(5, 8, 3, 13, '#8b93a5'); r(5, 8, 1, 13, '#c0cbdc'); r(2, 21, 9, 3, '#6a7288'); r(0, 7, 13, 2, '#8b93a5'); r(0, 7, 13, 1, '#c0cbdc'); [1, 5, 9].forEach((x, i) => { const y = i === 1 ? 2 : 4; r(x, y, 3, 7 - y, '#fff6de'); if (on) { r(x, y - 2, 3, 2, '#ff9a2a'); r(x + 1, y - 2, 1, 2, '#fff3a0'); } else r(x + 1, y - 1, 1, 1, '#5a4a4a'); }); });
const qLn = (a, b, c, e, k, w) => { ctx.strokeStyle = k; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, e); ctx.stroke(); };
function qGlow(x, y, R){ const g = ctx.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); }
function qRopes(P, y){ const lo = P[0].x - 46, hi = P[P.length - 1].x + 46, n = Math.max(6, Math.round((hi - lo) / 30)), w = (hi - lo) / n, X = Array.from({ length:n + 1 }, (_, i) => Math.round(lo + w * i));
  const v = [0, 1, 2].map(i => VINEX(5, i)); for (let i = 0; i < n; i++) { const x0 = X[i] + 1, x1 = X[i + 1]; if (v.slice(1).some(q => q > x0 - 8 && q < x1 + 8)) continue; const p = P.find(q => q.x >= x0 - 1 && q.x < x1 - 1 + (i === n - 1 ? 9 : 0)), ok = !p || p.d, t = y - 21; for (const [c, lw] of [['#3f2631', 5], ['#e8c888', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); if (ok) { ctx.moveTo(x0, t); ctx.quadraticCurveTo((x0 + x1) / 2, t + 7, x1, t); } else { ctx.moveTo(x0, t); ctx.quadraticCurveTo(x0 + 5, t + 3, x0 + 7, t + 12); ctx.moveTo(x1, t); ctx.quadraticCurveTo(x1 - 4, t + 3, x1 - 6, t + 11); } ctx.stroke(); } }
  X.forEach(x => ctx.drawImage(qPost(), x - 3, y - 27)); }
// 這一件現在做到哪（畫景物用）：手上有就照它的，剛做完的那幾天還是好的（他離開那一層、隔天才變回壞的）
const qScnP = k => { const o = qAll().find(x => x.qt === k); if (o && o.sps) return o.sps; const F = qScnO(k), P = qSpots(F), ok = S.qScn && S.qScn[k]; return P.map(p => ({ x:p.x, d:ok ? 1 : 0 })); };
function qDrawScn(now, view){ if (view !== 'wild' || !S) return; const in1 = (x0, x1, c) => { const y = qY(c); return x1 > cam.x - 210 / cam.z * 1.1 && x0 < cam.x + 210 / cam.z * 1.1 && y > cam.y - SH / cam.z / 2 - 40 && y < cam.y + SH / cam.z / 2 + 60; }, h = H();
  if (S.qScn) for (const k in S.qScn) { const F = k === 'rope' ? [5, 2] : k === 'lamp' ? [6, 0] : k === 'net' ? [4, 0] : [2, 0]; if (S.qScn[k] !== dk() && !(routeOf(h.x) === F[0] && layY(h.y) === F[1])) delete S.qScn[k]; }
  if (zoneOpen(2) && in1(QW_JAR() - 30, QW_POOL() + 40, 0)) { const o = qAll().find(x => x.qt === 'water'); akPut(ctx, qPool(), QW_POOL(), qY(0) + 3); akPut(ctx, qJar(o && o.qp && o.qp.n || S.qScn && S.qScn.water ? 1 : 0), QW_JAR(), qY(0) - 1); if (o && o.sps && o === h.mission && !o.sps[0].d) akPut(ctx, qBucket(0), QW_JAR() - 18, qY(0) + 2); if (o && o.pd != null) { akPut(ctx, qBucket(1), o.pd, qY(0) + 2); qPips(o.pd, qY(0) - 17, o.wt); } }
  if (zoneOpen(4) && in1(QW_RACK() - 30, QW_RACK() + 50, 0)) { const n = S.qScn && S.qScn.net ? 2 : 0, x = QW_RACK(), y = qY(0) - 4; for (const a of [x - 8, x + 38]) ctx.drawImage(qPost(), a - 3, y - 21); qLn(x - 8, y - 17, x + 38, y - 17, '#3f2631', 5); qLn(x - 8, y - 17, x + 38, y - 17, '#d8a06a', 1.5); for (let i = 0; i < n; i++) akPut(ctx, qNetIm(), x + 4 + i * 22, y - 2); }
  if (zoneOpen(5) && cellOpen(5) >= 2) { const P = qScnP('rope'); if (in1(P[0].x - 60, P[5].x + 60, 2)) qRopes(P, qY(2) - 4); }
  if (zoneOpen(6)) { const P = qScnP('lamp'); if (in1(P[0].x - 60, P[5].x + 60, 0)) P.forEach(p => { akPut(ctx, qCs(p.d ? 1 : 0), p.x, qY(0) - 3); if (p.d) qGlow(p.x, qY(0) - 21, 34 + Math.sin(now / 260 + p.x) * 2); }); }
  // 接了、還沒輪到的找東西和採集：那幾處在路上看得到，走到附近會順手做
  qAll().forEach(o => { if (!(o.qt === 'find' || o.qt === 'gather') || o === h.mission || !zoneOpen(o.z) || o.fin) return; const P = qSpots(o), y = qY(o.cell); if (!in1(P[0].x - 30, P[P.length - 1].x + 30, o.cell)) return; const K = skOf(o); P.forEach((p, i) => { const D = QDO && QDO.o === o && QDO.i === i; if (o.qt === 'find') { skProp(K.p || SK_BASE[o.z], p.x, y, p.d ? 1 : 0, D, now, 0); skProp(K.p || SK_BASE[o.z], p.x, y, p.d ? 1 : 0, D, now, 1); return; } if (K.p) skPut(SK_ROWS[K.p] ? skSpr(K.p) : haWild(K.p), p.x, y); if (!p.d) skPut(skImg(K), p.x + (D ? Math.round(Math.sin(now / 45)) : 0), y - (K.p ? 5 : 0)); }); }); qClim(now); }
function qPips(x, y, a){ ctx.fillStyle = '#3f2631'; ctx.fillRect(Math.round(x - 13), Math.round(y - 1), 27, 7); for (let i = 0; i < 4; i++) { ctx.fillStyle = i < a ? '#59b8f0' : '#7a6a6a'; ctx.fillRect(Math.round(x - 12 + i * 6), Math.round(y + 1), 5, 3); } }
// 手上的東西、字（seekfx.js skFront 那一層，畫在他前面）
function qWkFront(now, view){ const h = H(), s = SCN, o = h && h.mission; if (!s || s.off || view !== 'wild' || !o || !QT_WORK[o.qt] || h.act !== 'mission') return; const w = s.wk, t = w ? w.t : 0, x = h.x, y = h.y, p = w && o.sps[w.i], lf = w ? w.left : (h.tx ?? x) < x, d = lf ? -1 : 1;
  if (!(o.lv && o.lv.done)) { if (o.qt === 'rope' && w && t < 1.4) ctx.drawImage(qHam(), Math.round(x + (lf ? -15 : 5)), Math.round(y - 29 + (Math.floor(now / 200) % 2) * 6)); if (o.qt === 'lamp' && w) ctx.drawImage(qTaper(), Math.round(x + (lf ? -12 : 6)), Math.round(y - 28));
    if (o.qt === 'water' && o.pd == null && o.sps && o.sps[0].d) { if (w && !p.k && o.wt > 0) { const k = clamp(t / .6, 0, 1); ctx.save(); ctx.translate(Math.round(x + 13), Math.round(y - 20)); ctx.rotate(1.1 * k); ctx.drawImage(qBucket(t > 1.4 ? 0 : 1), -7, -7); ctx.restore(); if (t > .5 && t < 1.6) for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#59b8f0' : '#d4f2ff'; ctx.fillRect(Math.round(x + 21 + i % 2), Math.round(y - 23 + i * 4 + Math.floor(now / 60) % 4), 3, 2); } }
      else { const f = o.wt > 0 ? 1 : 0; akPut(ctx, qBucket(w && p.k && t > .8 ? 1 : f), x + d * 13, y + (w && p.k ? 3 : 2)); if (f) qPips(x, y - 32, o.wt); } }
    if (o.qt === 'net' && w) { if (p.k) akPut(ctx, qNetIm(), x - 12, y - 14); else if (t < 2.2) { const pull = t >= 1.4, k = clamp(t / .5, 0, 1), fx = x + 18 + 34 * k, fy = y - 34 + 0 * k; qLn(x + 4, y - 10, x + (pull ? 28 : 24), y - (pull ? 27 : 33), '#3f2631', 3); qLn(x + 4, y - 10, x + (pull ? 28 : 24), y - (pull ? 27 : 33), '#b87a44', 1.2); qLn(x + (pull ? 28 : 24), y - (pull ? 27 : 33), fx, fy, '#f4f8ff', .7); pR2(Math.round(fx - 2), Math.round(fy - 1 + (pull ? 2 : Math.sin(now / 300))), 4, 3, '#e84537'); } else akPut(ctx, w.junk ? w.junk === 'boot' ? skSpr('boot') : qFishIm() : qNetIm(), x, y - 21); } }
  const b = s.pop2; if (b && now - b.t < 1500) { const k = (now - b.t) / 1500, al = ctx.globalAlpha; ctx.globalAlpha = al * (1 - ffK(k - .7, .3)); skLab(b.txt, b.x, b.y - Math.min(1, k * 4) * 6, '#ffe98a'); ctx.globalAlpha = al; } }
// 繩子都修好了：完成牌收掉以後，身邊沒有怪，兩個登山客從畫面外走進來、扶著走過去，他站著看完
let QCLM = null;
const qClimOn = h => !!QCLM && QCLM.hid === h.gen;
function qClimGo(o){ if (o && o.qt === 'rope' && !offline && !heroHidden(H()) && heroMap(H()) === 'wild') QCLM = { w:0, t:0, hid:H().gen, y:qY(2) }; }
function qClim(now){ const C = QCLM, h = H(); if (!C) return; if (C.hid !== h.gen || offline || layY(h.y) !== 2 || routeOf(h.x) !== 5) { QCLM = null; return; } const dt = C.at ? Math.min(.1, (now - C.at) / 1000) : 0; C.at = now; if (S.paused) return; if (!C.on) { C.w += dt; if (RES && !RES.mini && now - RES.t < 4200) return; if (!qNoMob(h, h.x) || C.w > 12) { if (C.w > 12) QCLM = null; return; } C.on = 1; C.x = cam.x - 200 / cam.z; C.e = cam.x + 200 / cam.z; }
  C.x += 46 * dt; [[0, 'climber', 'm', '#c8543a'], [-26, 'climb2', 'f', '#4a7ab8']].forEach(([a, sd, sx, c]) => { const k = 'qc' + sd, p = PXP[k] || (PXP[k] = { seed:sd, name:'', sex:sx, age:36, cls:'archer', _cloth:c }); drawSprite(ctx, p, Math.round(C.x + a), C.y - 1, false, now, { moving:true, left:false, armF:'out', expr:'happy', noEmo:true }); }); if (!C.s && C.x > h.x) { C.s = 1; akSay(C.x, C.y - 30, '走得穩了'); } if (C.s && C.x < h.x + 70) akSay(C.x, C.y - 30, '走得穩了'); if (C.x - 30 > C.e) QCLM = null; }
