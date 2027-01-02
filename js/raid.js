// §I4-7 §D6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · raid.js：半夜魔物闖村，真的打一場（開發者 12/15「闖村真的要打一場」；看草圖 docs/草圖/草圖_半夜魔物闖村_真的打.png 後說「可以」，打贏的獎勵選甲「現在的再加經驗和素材」）
//   原本：你選「去吧」就擲一次機率（他的戰力 ÷ 下一區的強度），訊息列一行字。改成：
//   ①警報：23 點多魔物在村口撞柵欄、村民提燈喊「魔物來了」，約 3 秒後才問你（問的那一頁會蓋住整個畫面）
//   ②去：他從他現在的地方（屋裡就從那棟的門口）衝出來跑到村口
//     v22.46（開發者 12/16，草圖 專案資料夾 怪物攻村野外打法/）：改成野外打法——三波 2／3／2 隻＋帶頭大隻，每 10 秒來一波不等上一波打完；
//     柵欄中間撞出缺口，一次只擠得進 2 隻，這 2 隻各照自己的攻速打他（選甲），後面的擋在外面撞柵欄，前面倒一隻才補上來；
//     整場照時間一次算好（rdSim，勇者、怪物的算法跟委託 fightSim 同一套），畫面照時間表一下一下演
//     怪：他能安全打那區的（弱、普通、偏強），帶頭的是下一區的「普通」怪（已經是最遠的區：那區最強的怪再強三成）
//     村長交情好：村民拿火把站在後面幫忙，怪打他少一成（取代原本成功率 +1 成）
//   ③打贏：村民提燈出來圍著他；原本的獎勵（名聲 +15、心情 +12、全村交情 +8……）＋每隻怪照野外給經驗和素材（素材跟野外一樣四次掉一次，帶頭的一定掉 2 個）
//   ④打輸（到撤退線或血見底，不會死）：他倒下，村民跑來抬去診所（輕傷、重傷照剩多少血；只是退下來沒受傷就不送診所）；剩下的怪走掉；村口柵欄壞掉，壞多久看有沒有錢修（見下面 RD_FIX，開發者 12/15）
//   ⑤不去（躲起來）：結果照原本（可能有村民遇害、村子被破壞）；畫面上怪從右邊進來撞翻他在的那棟房子旁邊的攤子，他在窗戶後面看；攤子壞到有錢修（同上）
//   規則：你不在（離線補算）、他不在村裡時照同一套算完，不演；演的時候遊戲時間停住，問你問題、開選單時演出也停；畫面上的秒數不存檔。
//   一開打就先把整場算好存在 S.raidLive（每打倒一隻就先給那隻的經驗、素材）；重新整理、切出去很久回來，就把還沒給的一次給完。
'use strict';
let VRAID = null, VRAID_LT = 0, RD_ODDS = null;
const RD_TIER = ['弱', '普通', '偏強', '強敵'];
const RD_V = [0, 1, 2, 3, 4, 5].map(i => ({ seed:'raid-v' + i, name:'', sex:i % 2 ? 'f' : 'm', age:[52, 34, 24, 61, 40, 29][i], _cloth:['#7a5a3a', '#b05a5a', '#4a7a5a', '#6a5a8a', '#8a6a3a', '#3a6a8a'][i] }));
const RD_MAYOR = { seed:'raid-mayor', name:'', sex:'m', age:66, _cloth:'#5a4a7a' };
const rdZ = () => Math.min(topZ(), safeZoneS() + 1), rdZs = () => safeZoneS();
const rdRow = (z, t) => { const i = MON2[z].findIndex(r => r[1] === RD_TIER[t]); return i >= 0 ? i : t; };
const rdHid = h => h ? (h.id != null ? h.id : h.name) : null;
function rdFoe(z, t, el){ const i = rdRow(z, t), m = zMon(z, i), r = MON2[z][i];
  if (el === 2) { m.hp *= 1.3; m.atk *= 1.2; }
  if (isFr('mayor')) m.atk *= .9;   // 村民拿火把站在後面幫忙
  return Object.assign(m, { z, t, i, el:el ? 1 : 0, max:m.hp, exp:r[8] * MON_HPX * BAL_KX, gold:r[7] * MON_HPX * BAL_GOLD * BAL_KX, type:el ? 'z' + z : 'z' + z + ambKey(z, t) }); }   // 帶頭的畫成那一區的精英怪樣子
// v22.46（開發者 12/16「怪物攻村的戰鬥方式要改，要跟野外打怪一樣的概念，只不過是一群一起來，圍牆可以稍微擋住不讓勇者被包圍著攻擊；第一次來兩隻 第二次來三隻 第三次來兩隻普怪跟一隻強怪，每一波的間隔就是10秒」）
//   草圖 專案資料夾 怪物攻村野外打法/；擠進缺口的 2 隻各照自己的攻速打他（開發者 12/16 選甲）
// §D6-2（方絢 12/23「可以」）：前兩波不動，只把帶頭那隻的血、攻擊調到整場大約 65% 會贏，練得強最多 80%（§D6-2a，照他當下的實力，見 combat.js tuneHero、defStr）。同樣的狀態只算一次
let RD_LEAD = null;
function rdLead(h, z){ const key = [rdHid(h), h.lv, Math.round(power(h)), z, rdZs(), isFr('mayor') ? 1 : 0, Math.round((h.hp || 1) * 10), potBag(tuneHero(h))].join('|'); if (RD_LEAD && RD_LEAD.key === key) return RD_LEAD.k;
  const r = tuneHero(h), s = hStats(r), rt = rtLine(r, { mine:1 }); const k = winTune(k => rdSim(r, s, rdWaves(z, k), r.hp, potTot(r), rt, { mp:maxMp(r) }).cleared, RD_WIN + RD_UP * defStr(h, z), .6, 40);
  RD_LEAD = { key, k }; return k; }
function rdWaves(z, k = 1){ const zs = rdZs(), p = () => { const x = Math.random(); return x < .45 ? 0 : x < .8 ? 1 : 2; }, lead = z > zs ? rdFoe(z, 1, 1) : rdFoe(z, 3, 2); lead.hp *= k; lead.max *= k; lead.atk *= k;
  return [[rdFoe(zs, p()), rdFoe(zs, p())], [rdFoe(zs, p()), rdFoe(zs, p()), rdFoe(zs, p())], [rdFoe(zs, p()), rdFoe(zs, p()), lead]]; }
// v22.06：闖村警報響時，突發事件演出正在演就先收掉（結果照補），闖村優先
const rdCanShow = h => !offline && !!h && heroMapRaw(h) === 'vil' && !heroHidden(h) && !(typeof TRIP !== 'undefined' && TRIP) && !(typeof LFE !== 'undefined' && LFE) && !['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act) && VD.gate != null && V.x != null;

// ---------- 整場一次算好（v22.46：照野外那套一下一下算，照時間排：每 10 秒來一波、缺口只擠得進 2 隻） ----------
//   時間用秒（0＝第 1 波走到村口）；他每 STEP 秒交手一次（攻速快就短），招式、魔力、爆擊、連擊、閃、擋、藥水、撤退線跟委託（fightSim）同一套；
//   怪物：搆得到他的（最前面 2 隻）各照自己那層的秒數出手（v22.39 monSec），碰面馬上打一下；遠程的話怪被射了才衝過來（MON_WALK 秒）；
//   後面的被柵欄擋在外面，前面倒一隻才補上來（擠進來要 RD_STEPIN 秒）；範圍招式打到缺口裡第二隻（不會先把牠打死，倒的順序照排隊）
const RD_GAP = 10, RD_CAP = 2, RD_STEPIN = .6, RD_TMAX = 150; let RD_ATKX = 1;   // RD_ATKX：怪打他的力道（難度要調再改這裡）
function rdSim(h, s, W, hp0, pots, rtl, o = {}){
  const br = s.br, j = s.job, st = { guard:h.grdMo !== S.day && !(FS_DRY && FS_DRY.g) ? 1 : 0, rev:h.revMo !== S.day && !(FS_DRY && FS_DRY.r) ? 1 : 0, imm:0 }, K = sbDry(h);   // §D2-本：招式照同一本招式書（skillbook.js）
  s = tempoS(s); const ev = [], R = RANGED(h);
  const foes = []; W.forEach((w, k) => w.forEach(F => foes.push(Object.assign({}, F, { hp:F.max, wv:k, arr:k * RD_GAP, eT:null, nA:0, an:0 }))));
  let freed = -1e9, hp = hp0, T = 0, n = 0, frozen = 0, poison = [], inj = null, nd = 0, rt = 0, kills = 0, aspNow = 1, tg = null, first = false, end = 0;
  let mp = o.mp != null ? o.mp : (h.mpv != null ? h.mpv : maxMp(h)); const MPX = maxMp(h); let tK = 0;   // tK：上次算冷卻、持續的時間
  const tick = t => { const d = t - tK; if (d > 0) { tK = t; sbTick(K, d, h, !tg); sbFoeTick(foes, d); } };
  // 誰搆得到他：活著、已經走到的前 2 隻；剛補上來的要擠一下
  const front = t => { const L = foes.filter(f => f.hp > 0 && f.arr <= t + 1e-9).slice(0, RD_CAP);
    L.forEach(f => { if (f.eT == null) { const wait = freed > f.arr + 1e-9; f.eT = wait ? freed + RD_STEPIN : f.arr; f.nA = f.eT + (R ? MON_WALK : 0); } }); return L; };
  const potV = defOpt(h).pv, bag = pots === potTot(h) ? potBag(h) : null, ub = [0, 0, 0];   // 跟 fightSim 一樣：照身上真的那幾瓶喝（原本一律當小瓶 50）
  const after = () => { if (hp < rtl + POT_UP && pots) { pots--; const M = Math.max(1, maxHp(h)); let v = potV; if (bag) { const i = potPick(bag, (1 - hp) * M); bag[i]--; ub[i]++; v = PV.h[i]; } hp = Math.min(1, hp + v / M); ev.push({ t:end, k:'p', hp }); }
    if (hp <= 0) { if (br === 'knight' && j >= 4 && st.guard) { st.guard = 0; st.imm = 3; st.sv = 1; hp = .01; sbPush(foes); ev.push({ t:end, k:'x', n:'神聖守護', hp }); if (FS_DRY) FS_DRY.g = 1; else h.grdMo = S.day; } else if (br === 'priest' && j >= 4 && st.rev) { st.rev = 0; hp = .3; sbPush(foes); ev.push({ t:end, k:'x', n:'復活', hp }); if (FS_DRY) FS_DRY.r = 1; else h.revMo = S.day; } else { nd = 1; return true; } }
    if (hp < rtl && !(st.imm > 0)) { rt = 1; inj = injByHp(hp); if (st.sv && inj === 'heavy') inj = 'light'; return true; } return false; };
  // 怪物出手（照 fightSim 的怪物那段；一隻自己一個時鐘）
  const monHit = (f, t) => { tick(t); f.an++; end = t; const z = f.z, nx = monSec(z, typeof cellOf === 'function' ? cellOf(z) : 0); f.nA = t + nx;
    if (sbHold(h, K, f) || (f.fx === 'slow' && f.an % 3 === 0)) { ev.push({ t, k:'m', f:foes.indexOf(f), miss:1 }); return false; }
    for (let i = 0; i < f.sp; i++) { const e = { t, k:'m', f:foes.indexOf(f) };
      let d0 = f.atk / TEMPO * RD_ATKX * rand(.8, 1.2) * (f.sp === 2 ? .6 : 1); if (monCrit(f)) { d0 *= MON_CRD; e.cr = 1; } if (f.fx === 'rage' && f.hp < f.max / 2) d0 *= 1.3;
      const q = sbIn(h, s, K, f, d0, () => st.imm > 0 && st.imm--); if (q.back) { const x = Math.max(0, Math.min(f.hp - 1, q.back * (1 - f.df))); f.hp -= x; e.ref = x; }
      if (q.eva) { e.eva = 1; ev.push(e); continue; } if (q.imm) { e.imm = 1; ev.push(e); continue; } if (q.blk) e.blk = 1;
      hp -= q.d / s.hp; e.d = q.d; e.hp = hp; ev.push(e);
      if (!(K.on['淨化光圈'] > 0) && ((f.fx === 'spore' && chance(.2)) || (f.fx === 'venom' && chance(.3)))) poison = PZ(f.fx === 'spore' ? 4 : 6, f.fx === 'spore' ? .015 : .02);
      if (f.fx === 'freeze' && chance(.2)) frozen = 2; }
    return after(); };
  // 他交手一次（照 fightSim 的勇者那段）
  const heroEx = t => { tick(t); end = t; const L0 = front(t), L = L0[0] && L0[0].eT <= t + 1e-9 ? L0 : []; if (tg !== L[0]) { tg = L[0] || null; first = true; } if (!tg) return false; const cur = tg, side = L[1] && L[1].eT <= t + 1e-9 ? L[1] : null;
    let used = 1; mp = Math.min(MPX, mp + MPX * MP_AWAKE * (STEP / DAY_SEC * 24) / aspNow); aspNow = sbAsp(h, s, K);
    const R1 = sbTurn(h, s, K, { cur, near:side ? [side] : [], mp, mx:MPX, low:hp, strong:!!cur.el, hard:cur.hp / Math.max(1, s.atk * 1.2), rush:first && !!side, frozen:frozen > 0, ink:cur.fx === 'ink' }), sw = R1.hits.length;
    frozen = Math.max(0, frozen - 1); mp -= R1.mp; if (K.on['淨化光圈'] > 0) poison = []; if (R1.self) { hp = Math.max(.01, hp - R1.self); sbHurt(h, s, K); }
    const e = { t, k:'h', f:foes.indexOf(cur), d:0, cr:0, sk:R1.fx[0] || R1.cast || null, hs:[] }; SKW.turn(e, R1, K, cur); if (!e.sks) e.sks = []; if (R1.heal) { e.hl0 = R1.heal; hp = Math.min(1, hp + R1.heal); }   // hs：每一下的傷害（§D1-5：畫面一下一下跳數字；只多記，不影響輸贏）
    let k = 0; while (cur.hp > 0 && k < sw) { const x = R1.hits[k++], v = sbVal(h, s, K, x, cur, cur);
      if (v.miss) { e.miss = (e.miss || 0) + 1; e.hs.push({ miss:1, k:x.k }); } else { cur.hp -= v.d; if (sbKill(x, cur.hp, cur.max)) cur.hp = 0; e.d += v.d; if (v.crit) e.cr = 1; e.hs.push({ d:v.d, cr:v.crit ? 1 : 0, k:x.k, ex:x.ex }); }
      if (x.ao && side) { const y = Math.max(0, Math.min(side.hp - 1, sbSide(h, s, K, x, side))); side.hp -= y; e.spl = (e.spl || 0) + y; e.sf = foes.indexOf(side); e.spk = x.k; } }   // 掃到旁邊：打到缺口裡第二隻（不會先倒，順序照排隊）
    first = false; n++;
    if (cur.hp <= 0) { cur.hp = 0; kills++; e.kill = 1; freed = t; e.hl = (Math.min(1, hp + s.reg / 100) - hp) * s.hp; hp = Math.min(1, hp + s.reg / 100); used = sw > 0 ? Math.max(.33, k / sw) : 1; tg = null; }
    else if (cur.fx === 'regen') cur.hp = Math.min(cur.max, cur.hp + cur.max * .025 / TEMPO);
    ev.push(e);
    if (poison.length) { const pz = poison.shift(); if (st.imm > 0) st.imm--; else hp -= pz; }
    hp = Math.min(1, hp + sbEnd(h, K, STEP / aspNow));
    e.hp = hp; e.mpv = MPX > 0 ? mp / MPX : 0; /* §名-2-打：藍條用，只多記 */ T = t + used / aspNow * STEP; return after(); };
  for (let g = 0; g < 6000; g++) {
    const left = foes.filter(f => f.hp > 0); if (!left.length) break;
    let L = front(T); if (!L.length) { T = Math.min(...left.map(f => f.arr)); continue; }
    if (L[0].eT > T + 1e-9) { T = L[0].eT; L = front(T); }   // 排最前面那隻還在擠進來：他等牠（不跳去打後面那隻，倒的順序才會照排隊）
    let t = Infinity, who = null;
    t = T; L.forEach(f => { if (f.nA < t - 1e-9 && f.eT <= f.nA + 1e-9) { t = f.nA; who = f; } });
    if (t > RD_TMAX) { rt = 1; break; }
    if (who ? monHit(who, t) : heroEx(t)) break; }
  const cleared = !foes.some(f => f.hp > 0) && !nd && !rt;
  return { cleared, hp:Math.max(0, hp), light:inj === 'light', heavy:inj === 'heavy', nd, rt, pots, ub:bag ? ub : null, kills, mp, ev, end, foes:foes.map(f => ({ arr:f.arr, eT:f.eT })) }; }
function rdPlan(h){ const z = rdZ(), W = rdWaves(z, rdLead(h, z)), s = hStats(h), p0 = potTot(h);
  const r = rdSim(h, s, W, h.hp || 1, p0, rtLine(h, { mine:1 }), { mp:h.mpv != null ? h.mpv : maxMp(h) });
  return { z, W, r, win:r.cleared, inj:r.cleared ? null : r.heavy || r.nd ? 'heavy' : r.light ? 'light' : null, hp:r.hp, used:p0 - r.pots, ub:r.ub, mp:r.mp, kills:r.kills }; }
function rdOdds(h){ const key = rdHid(h) + '|' + (isFr('mayor') ? 1 : 0) + '|' + Math.round(power(h)) + '|' + rdZ() + '|' + rdZs() + '|' + Math.round((h.hp || 1) * 10) + '|' + potTot(h) + '|' + Math.round(defOpt(h).pv); if (RD_ODDS && RD_ODDS.key === key) return RD_ODDS.p;
  let w = 0; const N = 80; try { for (let n = 0; n < N; n++) { FS_DRY = {}; if (rdPlan(h).win) w++; } } finally { FS_DRY = 0; } RD_ODDS = { key, p:w / N }; return w / N; }
function rdPotUse(h, n){ if (typeof statPot === 'function') statPot('puH', Math.min(n, potTot(h))); for (let k = 0; k < n; k++) { if (h.pots > 0) h.pots--; else if (h.potM > 0) h.potM--; else if (h.potL > 0) h.potL--; } }
// 打倒一隻的錢：照野外同一種怪一隻的錢（方絢 12/22 選「給，跟野外一樣」）；L.gold 記事務所分到多少，寫在打贏的訊息和結尾
//   F.pay＝排好三波時就抽好的（killGold：高低一成五、圖鑑熟練、盜賊偷竊跟野外一樣），掉的錢和入帳用同一個數字
const rdPay = F => F.pay != null ? F.pay : (F.gold || 0) * WK_Y, rdGold = F => earnG(rdPay(F));
function rdKillOne(h, F, pos, L){ if (F.gold) L.gold = (L.gold || 0) + earn(rdPay(F), 'hunt'); gainExp(F.exp * WK_Y * EXP_X * lgX()); h.kills = (h.kills || 0) + 1; const a = JSON.stringify(h.mats || {});
  if (F.el) matKill(h, F.z, { i:F.i, head:1 }, pos); else matKill(h, F.z, { i:F.i }, pos);
  const b = h.mats || {}, o = JSON.parse(a); let n = 0; for (const k in b) n += Math.max(0, b[k] - (o[k] || 0)); return n; }
const rdFoes = P => P.W.flat();
// 還沒給的一次給完：剩下的怪的經驗素材、血、藥水、輸贏
function rdApply(h){ const L = S.raidLive; if (!L) return; S.raidLive = null; S.raidA = 0; if (!h || rdHid(h) !== L.hid || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const P = L.P, F = rdFoes(P); for (let k = L.done || 0; k < P.kills; k++) L.mats = (L.mats || 0) + rdKillOne(h, F[k], null, L);
  if (!VRAID) h.alpha = 1; else S.raidA = 1; h.hp = P.hp; if (P.ub) potSpend(h, P.ub); else rdPotUse(h, P.used) /* 存檔裡打到一半的舊那場 */; if (P.mp != null) h.mpv = P.mp;
  if (P.win) rdWin(h, P.kills, L.mats || 0, L.gold || 0); else rdLose(h, P.inj); }

// ---------- 結果（跟原本一樣，打贏另外加經驗和素材） ----------
function rdWin(h, kills, mats, gold){ addFame(15); adj('mood', 12); remember('raid'); wishHook('hero'); if (dw(h, 'idealism')) adj('mood', 10); S.npcs.forEach(n => { if (n.role !== 'rival') affAdd(n.id, 8); });
  ev('good', '守住了', `${h.name}在村口擋下三波魔物，村民們都來道謝（打倒 ${kills} 隻${gold > 0 ? `、事務所分到 ${fmt(gold)} 金` : ''}${mats ? `、撿到素材 ${mats} 個` : ''}）`); logLife('擊退闖進村子的魔物'); }
function rdLose(h, inj){ S.raidMark = { k:'fence', at:dk(), until:dk() + RD_FIX.fence.w[2] }; S.raidFix = offline ? null : { k:'fence', at:dk() }; h.act = 'idle';
  if (inj) injure(inj, '守村時被魔物打傷'); else { ev('warn', '守村', `${h.name}在村口撐不住退了下來，魔物在村子裡亂撞一陣才走`); adj('mood', -6); } }
function rdNoGo(h, x){ const al = S.npcs.filter(n => n.alive && n.role !== 'rival' && n.role !== 'elder');
  if (al.length && funeralOk() && chance(.35)) npcDies(pick(al), '在魔物闖村時遇害'); else ev('warn', '損失', '村子被魔物破壞了不少地方');
  if (h.trait === 'loyal') adj('trust', -10); adj('stress', 8); S.raidMark = { k:'stall', at:dk(), until:dk() + RD_FIX.stall.w[2], x }; S.raidFix = offline ? null : { k:'stall', at:dk() }; }

// ---------- 你回答之後 ----------
const rdFrom = () => V.inside && VD[V.inside] != null ? { x:VD[V.inside], door:1, b:V.inside } : { x:V.x, door:0, b:null };   // 他現在在哪：屋裡就從那棟的門口出來
QH.raid = function(i){ const h = H(); let go = i === 0;
  if (!go && dw(h, 'idealism') && !heeds()) { go = true; say('我不能看著大家被欺負！'); }
  if (!go && (h.trait === 'loyal' || h.trait === 'brave') && !heeds()) { go = true; say('村子是我的家，我不能躲！'); }
  const show = rdCanShow(h) && hourOf() >= 21; VRAID = null;
  if (!go) { const f = show ? rdFrom() : null, x = (f ? f.x : (VD.home != null ? VD.home : VD.gate)) + 30; rdNoGo(h, x);
    if (show) { VRAID = rdNew({ ph:'hide', x }); h.alpha = 0; S.raidA = 1; } return; }   // 躲在屋裡：街上看不到他
  const P = rdPlan(h); P.W.flat().forEach(F => { F.pay = killGold(h, F.z, F, 1); }); S.raidLive = { P, done:0, mats:0, hid:rdHid(h) };
  if (!show) { rdApply(h); return; }
  const f = rdFrom(); h.alpha = 0; S.raidA = 1; VRAID = rdNew({ ph:'run', x:f.x, door:f.door, hp:h.hp || 1, w:0, kills:0, mats:0 }); };
function rdNew(o){ return Object.assign({ c:0, t:0, fx:[], sw:[], tk:[], todo:[], off:0, zs:rdZs() }, o); }
// 先演警報約 3 秒，再問你
{ const e = typeof TEV !== 'undefined' && TEV.find(x => x.k === 'nightRaid'); if (e) { const f0 = e.fire; e.fire = function(h){
  try { if (!offline && !VRAID && rdCanShow(H())) { if (typeof TS !== 'undefined' && TS && typeof tfSceneEnd === 'function') tfSceneEnd(true); VRAID = rdNew({ ph:'alarm', f0, h }); return; } } catch (er) { console.error(er); }
  return f0.apply(this, arguments); }; } }
// 重新整理、切出去很久：還沒給的一次給完；躲起來那段被打斷：他照樣看得到
function rdPend(){ if (!S || VRAID) return; if (S.raidA && !S.raidLive) { S.raidA = 0; const h = H(); if (h && !heroHidden(h)) h.alpha = 1; } if (S.raidLive) rdApply(H()); }
// 壞了誰出錢修（開發者 12/15「壞多久是依照村子有沒有錢維修來算」→ 選甲「村長來事務所請你出錢」）：村子沒有自己的錢，
//   隔天白天村長走進事務所請你出修理費（跟村長來請捐款同一套）；全出：柵欄 3 週、攤子下週修好；出一半：6 週、3 週；不出：村民慢慢湊，12 週才修好
const RD_FIX = { fence:{ g:400, n:'村口的柵欄', w:[3, 6, 12] }, stall:{ g:150, n:'被撞翻的攤子', w:[1, 3, 12] } };
function rdFixAsk(){ if (!S) return; const F = S.raidFix; if (!F || offline || VRAID) return; const M = S.raidMark, my = npc('mayor');
  if (!M || M.k !== F.k || M.at !== F.at || dk() >= M.until) { S.raidFix = null; return; }
  if (S.agOut) F.away = 1;   // v22.08 檢查員：出過門就記著，回來那刻不會又變回 2 週
  if (dk() > F.at + (F.away ? 6 : 2)) { S.raidFix = null; ev('warn', '修繕', `村長來找過你，你不在，${RD_FIX[F.k].n}只能等村民慢慢湊錢修，大概要 ${RD_FIX[F.k].w[2]} 週`); return; }   // 你出門：等你回來再問（最多 6 週）；過太久就照村民慢慢湊，寫一行
  if (!my || !my.alive || my.gone) { S.raidFix = null; ev('warn', '修繕', `村長不在了，沒人出面籌錢修${RD_FIX[F.k].n}，村民說只能慢慢湊，大概要 ${RD_FIX[F.k].w[2]} 週`); return; }
  const hr = hourOf(); if (hr < 9 || hr >= 18 || DKR.lock() /* §G2-缺 */ || S.q || S.agOut || (S.bq && S.bq.open) || (S.qq || []).some(q => q.key === 'donate')) return;
  if ((typeof TS !== 'undefined' && TS) || (typeof LFE !== 'undefined' && LFE) || (typeof DR !== 'undefined' && DR) || (typeof MEET !== 'undefined' && MEET.q && !MEET.done) || $('evp').classList.contains('on') || $('mission').classList.contains('on') || uiHold()) return;   // 別的演出、大事頁、你出門時先等
  const R = RD_FIX[F.k]; S.raidFix = null;
  ask('donate', `（村長${my.name}慢慢走進事務所：「魔物闖村把${R.n}弄壞了……村裡沒錢修。事務所……能不能出個 ${fmt(R.g)} 金啊……不然只能等大家慢慢湊了……」）`, [`出 ${fmt(R.g)} 金`, `出一半（${fmt(Math.round(R.g / 2))} 金）`, '婉拒'], { id:my.id, g:R.g, fix:F.k, at:F.at }, 2); }
{ const d0 = QH.donate; QH.donate = function(i, d){ const g0 = S.gold, r = d0.apply(this, arguments); try { if (d && d.fix) { const M = S.raidMark, R = RD_FIX[d.fix], paid = g0 - S.gold;
    const w = paid >= d.g ? R.w[0] : paid > 0 ? R.w[1] : R.w[2]; if (M && M.k === d.fix && M.at === d.at) M.until = Math.min(M.until, dk() + w);   // v22.08 檢查員：從問的那週起算
    const left = M && M.k === d.fix ? Math.max(1, M.until - dk()) : w;
    if (paid > 0) ev('good', '修繕', `${R.n}用事務所捐的錢修，${left === 1 ? '下週' : `${left} 週內`}就會修好`); else ev('warn', '修繕', `村民說只能慢慢湊錢修${R.n}，大概還要 ${left} 週`); } } catch (e) { console.error(e); } return r; }; }
setInterval(() => { try { rdPend(); rdFixAsk(); } catch (e) { console.error(e); } }, 1000);

// ---------- 演出：照算好的時間表一下一下演（v22.46） ----------
//   時間表（rdSim 的 ev）照秒播：他出手（傷害數字、爆擊、招式名、打到第二隻）、怪出手（扣血、閃、擋）、喝藥水；
//   怪照排隊站：缺口前 2 格搆得到他，其他站在柵欄外面撞柵欄（柵欄晃）；每一波從村口外走進來，上面寫第幾波和下一波還有幾秒
const RD_HX = () => VD.gate - 16;   // 他守的位置
const RD_WALK = 2.2, RD_MV = 45;   // 每一波提早 2.2 秒從村口外走進來
const rdSlot = (i, F) => RD_HX() + (i === 0 ? 22 : i === 1 ? 35 : 52 + (i - 2) * 14) + (F.el ? 3 : 0);
const rdRun = () => !S.paused && !$('thea') /* 整頁劇情開著 */ && !S.q && !uiHold() && !$('evp').classList.contains('on') && !$('mission').classList.contains('on');   // 問你問題、開選單、大事頁時演出也停
const rdWv = ft => Math.max(0, Math.min(2, Math.floor((ft + RD_WALK) / RD_GAP)));   // 正在演第幾波（0 起）
function rdTick(){ const R = VRAID, now = performance.now(), dt = Math.min(.1, (now - (VRAID_LT || now)) / 1000); VRAID_LT = now; if (!R || !S) return;
  if (R.sg) { sgStep(R, dt, now); return; }   // §D6 怪物攻村（siege.js）
  const h = H(); if (!h || offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { VRAID = null; if (h) h.alpha = 1; S.raidA = 0; S.raidLive = null; return; }
  if (R.ph === 'alarm') { if ($('thea')) return; /* 整頁劇情開著先不數 */ R.c += dt * 1000; if (!R.asked && R.c > 3200) { R.asked = 1; const f = R.f0; R.f0 = null; f(R.h); if (!S.q) VRAID = null; } else if (R.asked && !S.q) VRAID = null; return; }   // 問完沒去（例如晚點再回答）：警報收起來
  if (!rdRun()) return; R.c += dt * 1000; const el = R.c - R.t, step = (ph, k) => { R.ph = ph; R.t = R.c; if (k) Object.assign(R, k); };
  R.fx = R.fx.filter(f => R.c - f.t0 < 1100);
  if (R.ph === 'hide') { if (el > 9000) { VRAID = null; S.raidA = 0; if (!heroHidden(h)) h.alpha = 1; } return; }
  if (R.ph === 'win' || R.ph === 'down') { if (R.ph === 'down') R.mon.forEach(m => { if (m.F.hp > 0 && m.seen && el > 1500) { m.x += 26 * dt; m.a = Math.max(0, m.a - dt * .6); } }); if (el > 5200) rdEnd(h, R.ph === 'win'); return; }
  const L = S.raidLive; if (!L) { VRAID = null; h.alpha = 1; S.raidA = 0; return; }   // 已經結算掉了（例如切出去很久）
  const P = L.P, hx = RD_HX(), Q = P.r;
  if (R.ph === 'run') { if (R.v == null) R.v = Math.max(62, Math.abs(hx - R.x) / 5); R.x += Math.sign(hx - R.x) * Math.min(Math.abs(hx - R.x), R.v * dt);   // 跑過去最多約 5 秒
    if (Math.abs(R.x - hx) < .5 && el > 600) step('fight', { ft:-RD_WALK, ei:0, mon:rdFoes(P).map((F, j) => ({ F:Object.assign({}, F, { hp:F.max }), x:VD.gate + 92 + (j - Q.foes.findIndex(o => o.arr === Q.foes[j].arr)) * 12, a:0, hs:[], arr:Q.foes[j].arr })) }); return; }
  if (R.ph !== 'fight') return;
  R.ft += dt; R.w = rdWv(R.ft);
  // 誰站哪：活著、走進來了的照排隊的順序站
  let rk = 0; R.mon.forEach(m => { if (m.die != null) { m.a = 1; return; } if (R.ft < m.arr - RD_WALK) return; m.seen = 1; m.a = Math.min(1, m.a + dt * 2); m.rk = rk++;
    const to = rdSlot(m.rk, m.F); if (Math.abs(m.x - to) > .3) m.x += Math.sign(to - m.x) * Math.min(Math.abs(to - m.x), RD_MV * dt); });
  R.push = R.mon.some(m => m.die == null && m.seen && m.rk >= 2 && Math.abs(m.x - rdSlot(m.rk, m.F)) < 2);   // 有怪被擋在外面：柵欄晃
  for (; R.ei < Q.ev.length && Q.ev[R.ei].t <= R.ft; R.ei++) rdPlay(h, R, L, P, Q.ev, R.ei);
  for (let i = 0; i < R.todo.length;) { if (R.todo[i].t <= R.c) R.todo.splice(i, 1)[0].f(); else i++; }
  rdStep(h, R, dt);
  if (R.ei >= Q.ev.length && !R.todo.length && R.ft > Q.end + (P.win ? .9 : .6)) { if (P.win) R.off = 0; R.dash = null; rdApply(h); step(P.win ? 'win' : 'down', { inj:P.inj }); }
}
// §D1-5 攻村也用野外那套戰鬥感覺（方絢 12/22「早上是改了整體的戰鬥畫面與流暢度」）：揮下去、數字、閃白後退、火花同一刻；怪先縮再撲；倒下壓扁、揚塵土、掉錢飛進他身上；新的一隻衝上去砍。
//   只改畫面：誰先出手、傷害、輸贏照 rdSim 算好的。每一下晚 RD_WIND 毫秒打中，留給揮刀、怪往後縮的動作
const RD_WIND = 140, RD_BACK = -13;   // RD_BACK：前面沒有怪時他退回來守的位置（弓手、法師站原地不衝）
const rdFly = F => MFLY.has(monKey(F.type, F.i, !!F.el)) ? 7 : 0;
const rdGX = R => R.gx != null ? R.gx : RD_HX(), rdGY = R => R.gy != null ? R.gy : V_WALK, rdMY = (R, m) => m.y != null ? m.y : rdGY(R), rdDir = R => R.dir || 1;   // 站在哪打：闖村在村口；怪物攻村（siege.js）在大門外、怪站的高低前後錯開、背後也可能有一隻
const rdF = R => R.ph === 'fight' || !!R.sg && R.ph === 'wave';   // 正在打：闖村是 fight、怪物攻村是 wave。招式、招式牌兩邊都要畫 §D2-畫
const rdX = R => rdGX(R) + (R.off || 0) * rdDir(R);
function rdPlay(h, R, L, P, ev, i){ const e = ev[i], hx = rdGX(R), at = (ms, f) => R.todo.push({ t:R.c + ms, f }), real = () => performance.now(), hpTo = () => { if (e.hp != null && i > (R.hpI ?? -1)) { R.hpI = i; R.hp = e.hp; } };   // hpTo：血條照先後，晚一點演的那下不會把血條拉回去
  if (e.k === 'h') { const m = R.mon[e.f], hs = e.hs && e.hs.length ? e.hs : e.d > 0 ? [{ d:e.d, cr:e.cr }] : e.miss ? [{ miss:1 }] : [];   // 他被冰住、被墨汁噴到：這次沒揮
    let nx = i + 1; while (nx < ev.length && ev[nx].k !== 'h') nx++; const lim = ev[nx] ? ev[nx].t : i < ev.length - 1 ? ev[ev.length - 1].t + .15 : 0;   // 後面沒有他的出手了：在怪最後一下之前打完，不會倒下了還在砍
    const gap = Math.max(45, Math.min(HIT_GAP, hs.length > 1 && lim ? ((lim - e.t) * 1000 - 60) / hs.length : HIT_GAP)), ld = e.sks && e.sks.length && hs.length ? Math.max(0, Math.min(240, SKW.lead({ sks:e.sks }, hs.map((x, k) => RD_WIND + k * gap)), lim ? (lim - e.t) * 1000 - 60 - RD_WIND - (hs.length - 1) * gap : 240)) : 0 /* 放招式：下一次出手前還有空，就讓起手多演一下 */, WD = RD_WIND + ld, own = hs.map((x, k) => SKW.own({ sks:e.sks, hits:hs }, k)), end = WD + Math.max(0, hs.length - 1) * gap;   // 攻速快：連著打的幾下靠近一點，下一次出手前打完
    if (hs.length && !RANGED(h) && R.off < -1 && !R.dash) R.dash = { t:R.c + WD - 120, o:R.off };   // 退在後面：這一刀先衝上去
    if (hs.length) R.sw.push({ hs:hs.map((x, k) => ({ t:R.c + WD + k * gap, m, own:own[k] })) });
    { const nm = SKW.names({ sks:e.sks, skill:e.sk }); if (nm.length) R.sk = { L:nm, t0:R.c }; }
    if (ffBits()) R.skq = (R.skq || []).filter(q => R.c - q.t0 < 3000).concat({ t0:R.c, m, d:rdDir(R), tm:hs.map((x, k) => WD + k * gap).concat(e.spl ? [end] : []), fx:{ x0:hx, tg:{ x:m.x, y:rdMY(R, m) }, sks:e.sks, on:e.on, hits:hs.map(x => ({ k:x.k, ex:x.ex, miss:x.miss, p:[m.x, rdMY(R, m)] })).concat(e.spl && R.mon[e.sf] ? [{ aoe:1, k:e.spk, p:[R.mon[e.sf].x, rdGY(R)] }] : [], (e.spls || []).map(q => ({ aoe:1, k:q.k, p:[R.mon[q.f].x, rdMY(R, R.mon[q.f])] }))) } });   // §D2-畫（沒放招也記：上一次的盾、冰才會收掉）
    hs.forEach((x, k) => { at(WD + k * gap, () => { const y = rdMY(R, m);
      R.fx.push({ k:x.miss ? 'miss' : x.cr ? 'crit' : 'hit', d:x.d, x:m.x, y, dx:k % 2 ? 8 : -6, t0:R.c }); if (x.miss) { SFX('miss', { r:sfxR(), gap:30 }); return; }
      m.F.hp = e.kill && k === hs.length - 1 ? 0 : Math.max(1, m.F.hp - x.d); m.hs.push({ t:R.c, crit:!!x.cr }); ffSpark(m.x - 4, y - 8 - rdFly(m.F), x.cr ? 9 : 4, FF_GOLD, real()); if (x.cr) ffShake(2, real()); SFX(x.cr ? 'hit_crit' : sfxHitN(h), { r:sfxR(), gap:30 }); }); });
    if (e.spl && R.mon[e.sf]) at(end, () => { const o = R.mon[e.sf]; if (o.die != null) return; o.F.hp = Math.max(1, o.F.hp - e.spl); o.hs.push({ t:R.c }); R.fx.push({ k:'hit', d:e.spl, x:o.x, y:rdGY(R), dx:8, t0:R.c }); ffSpark(o.x - 4, rdGY(R) - 8 - rdFly(o.F), 4, FF_GOLD, real()); });
    (e.spls || []).forEach(q => at(end, () => { const o = R.mon[q.f]; if (o.die != null) return; o.F.hp = q.kill ? 0 : Math.max(1, o.F.hp - q.d); o.hs.push({ t:R.c }); R.fx.push({ k:'hit', d:q.d, x:o.x, y:rdMY(R, o), dx:8, t0:R.c }); ffSpark(o.x - 4, rdMY(R, o) - 8 - rdFly(o.F), 4, FF_GOLD, real()); if (q.kill) R.kill(o, q.f, 1); }));
    if (e.kill && R.kill) { at(end, () => R.kill(m, e.f, 1)); if (e.hl > .5) at(end + 80, () => R.fx.push({ k:'heal', d:e.hl, me:1, y:rdGY(R), dx:0, t0:R.c })); }   // 怪物攻村：一隻一隻當場給（siege.js）
    else if (e.kill) { at(end, () => { m.F.hp = 0; m.die = R.c; if (L.done < P.kills) { const F = rdFoes(P)[L.done]; L.done++; const n = rdKillOne(h, F, { x:m.x, y:rdGY(R) - 8 }, L); L.mats += n; R.gold = L.gold; R.mats += n; R.kills++; } });
      at(end + 80, () => { const big = m.F.el; ffDust(m.x + 6, rdGY(R), big ? 16 : 7, real(), big ? 1.5 : 1); if (big) ffShake(4, real()); SFX('poof', { r:sfxR(.9, 1.1), gap:40 }); ffMoney(m.x + 4, rdGY(R), rdGold(m.F), real(), 1); if (e.hl > .5) R.fx.push({ k:'heal', d:e.hl, me:1, y:rdGY(R), dx:0, t0:R.c }); }); }
    if (e.hl0) at(WD + 60, () => R.fx.push({ k:'heal', d:Math.round(e.hl0 * maxHp(h)), me:1, y:rdGY(R), dx:0, up:1, t0:R.c }));   // 聖光、治癒補的血
    at(WD, () => hpTo()); }
  else if (e.k === 'm') { const m = R.mon[e.f]; if (e.miss) return;   // 被冰住、嚇住：那一下沒撲過來
    const t = Math.max(R.c + RD_WIND, Math.min((R.tkT || 0) + HIT_GAP, R.c + RD_WIND + HIT_GAP * 3)), j = R.tkT && t - R.tkT < 600 ? (R.tkJ + 1) % 3 : 0; R.tkT = t; R.tkJ = j;   // 同時打到他的一下一下錯開（野外也是隔 0.17 秒），數字左右高低分開
    m.at = (m.at || []).filter(q => R.c - q < 400).concat(t); R.tk.push({ t, x:{ eva:e.eva, blk:e.blk, imm:e.imm, crit:e.cr } });
    at(t - R.c, () => { const x = rdX(R), y = rdGY(R); R.fx.push({ k:e.eva ? 'eva' : e.imm ? 'imm' : e.blk ? 'blk' : e.cr ? 'tcrit' : 'took', d:e.d, me:1, y:y - j * 6, dx:[0, -34, -17][j], up:R.sk && R.c - R.sk.t0 < 1000, t0:R.c });   // up：招式名還在頭上，數字從它上面冒
      const back = () => { if (e.ref && m.die == null) { m.F.hp = Math.max(1, m.F.hp - e.ref); m.hs.push({ t:R.c }); R.fx.push({ k:'hit', d:e.ref, x:m.x, y:rdMY(R, m), dx:8, t0:R.c }); } };   // 鐵壁撞回去、閃身反擊回砍
      if (e.eva) { SFX('miss', { r:1.1, gap:30 }); if (e.ref && ffBits()) R.skq = (R.skq || []).filter(q => R.c - q.t0 < 3000).concat({ t0:R.c - 300, m, tm:[300], fx:{ tg:{ x:m.x, y }, sks:[{ n:'閃身反擊', i:0, r:1 }], hits:[{ bk:1, p:[m.x, y] }] } }); back(); return; } const bl = e.blk || e.imm; ffSpark(x + 6, y - 9, e.cr ? 8 : 4, bl ? FF_BLUE : FF_RED, real()); if (!bl) ffShake(e.cr ? 3 : 1.2, real());
      if (e.blk) SFX('ui_pick', { r:.8, gap:30 }); else if (!e.imm) SFX('hurt', { r:sfxR(), v:e.cr ? 1.3 : 1, gap:30 });
      hpTo(); back(); }); }
  else if (e.k === 'x') at(RD_WIND, () => { hpTo(); R.sk = { L:[e.n], t0:R.c }; const m = R.mon.find(q => q.die == null && q.seen) || R.mon[0]; if (ffBits()) R.skq = (R.skq || []).concat({ t0:R.c, m, d:rdDir(R), tm:[-480], fx:{ tg:{ x:m.x, y:rdGY(R) }, sks:[{ n:e.n, i:0 }], on:e.n === '神聖守護' ? ['守護'] : null, hits:[] } });
    R.mon.forEach(q => { if (q.die == null && q.seen) ffDust(q.x, rdGY(R), 5, real()); }); });   // §D2-本：快倒下時的神聖守護、復活
  else if (e.k === 'p') at(RD_WIND, () => { if (R.drink) R.drink(e.i); const up = Math.round((e.hp - R.hp) * maxHp(h)); hpTo(); if (up > 0) R.fx.push({ k:'heal', d:up, me:1, y:rdGY(R), dx:0, up:R.sk && R.c - R.sk.t0 < 1000, t0:R.c }); SFX('potion', { gap:300 }); }); }
// 他站哪：新的一隻衝上去（最後一步 0.12 秒），前面空了就退回來守著
function rdStep(h, R, dt){ R.sw = R.sw.filter(q => R.c - q.hs[q.hs.length - 1].t < 400); R.tk = R.tk.filter(q => R.c - q.t < 400); const D = R.dash;
  if (D && R.c < D.t) return; if (D) { const k = ffOut2(ffK(R.c - D.t, 120)); R.off = D.o * (1 - k); if (!D.on) { D.on = 1; if (D.o < -6) ffDust(rdGX(R) + D.o, rdGY(R) + 1, 6, performance.now()); } if (k >= 1) R.dash = null; return; }
  if (RANGED(h)) { R.off = 0; return; } const near = R.mon.some(m => m.seen && (m.die == null ? R.ft > m.arr - .1 : R.c - m.die < 450)); if (!near && R.mon.some(m => m.die == null)) R.off = Math.max(RD_BACK, (R.off || 0) - 32 * dt); }
// 他現在的動作：揮刀的格子跟野外一樣（map.js drawSprite 那段）
function rdPose(h, R){ const wp = EQ_WP[h.cls] || 'sword', FR = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] }; let p = null;
  R.sw.forEach(q => q.hs.forEach((x, i) => { const a = R.c - x.t + 130, A = wp === 'dagger' && i % 2 ? [2, 3] : FR[wp]; if (a >= 0 && a < 300) p = ['attack', A[Math.min(A.length - 1, Math.floor(a / HIT_GAP * A.length))]]; })); return p; }
function rdHero(h, R, now, o = {}){ const D = rdDir(R), q = ffHeroPose(R.sw.flatMap(q => q.hs), R.tk, R.c, D, RANGED(h)) || { ox:0, oy:0, tint:0 }, x = Math.round(rdX(R) + q.ox), y = rdGY(R) + Math.round(q.oy), back = R.ph === 'fight' && !R.dash && R.off < -.5 && R.off > RD_BACK + .5;
  if (R.dash && R.dash.on && R.dash.o < -6) ffLines({ x, y:rdGY(R) }, D);
  const Q = rdF(R) ? (R.skq || []).filter(q => R.c - q.t0 < 3000) : [], z1 = Q[Q.length - 1], vn = z1 && SKW.van(z1.fx, z1.tm, R.c - z1.t0), mq = Q.reduce((r, q) => { const v = SKW.mv(q.fx, q.tm, R.c - q.t0, x, q.d); return v ? Object.assign(v, { d:q.d }) : r; }, null) /* §D2-畫-衝：朝放招那時的方向，不跟著轉身 */, mx = mq ? mq.dx : 0; R.up = mq ? -mq.dy : 0; R.mx = mx;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + mx, rdGY(R) + 1, 8, 2.6, 0, 0, 7); ctx.fill();   // §D2-畫：招式跟野外同一套（skillshow.js）
  if (z1 && (z1.fx.on || []).includes('影分身')) { ctx.save(); ctx.globalAlpha *= .6; [[-16, -3], [15, 2]].forEach(([a, b]) => drawSprite(ctx, h, x + a, y + b, false, now, { moving:false, left:false, noEmo:true, armed:true, pose:rdPose(h, R) })); ctx.restore(); }
  if (z1 && z1.fx.on) SKW.under(ctx, z1.fx.on, now, x + mx, rdGY(R)); Q.forEach(q => SKW.run(ctx, q.fx, q.tm, R.c - q.t0, x + mx, rdGY(R), q.d, 1, rdFly(q.m.F), 1, mx));   // 無雙的火、怒氣的圈畫在他後面 §D2-畫-怒
  FGT.tint = q.tint; const dn = z1 && SKW.dance(z1.fx, z1.tm, R.c - z1.t0), tw = rdF(R);   // 舞者：雙刀（map.js kenCanvas）、在怪堆裡閃來閃去
  if (mq) { const P = (X, Y, al) => { ctx.save(); ctx.globalAlpha *= al; drawSprite(ctx, h, Math.round(X), Math.round(Y), false, now, { moving:false, left:mq.d < 0 !== mq.left, noEmo:true, armed:true, tw, pose:mq.pose || rdPose(h, R) }); ctx.restore(); }; FGT.tint = 0; mq.gh.forEach((g, i) => P(x + g, y, .2 + i * .13)); P(x + mq.dx, y + mq.dy, 1); } else if (dn) { const P = (X, l, al) => { ctx.save(); ctx.globalAlpha *= al; drawSprite(ctx, h, Math.round(X), y, false, now, { moving:false, left:l, noEmo:true, armed:true, tw, pose:rdPose(h, R) }); ctx.restore(); }; FGT.tint = 0; if (dn.from != null) P(dn.from, dn.i % 2 === 1, .35); P(dn.x, dn.i % 2 === 1, 1); } else if (vn) { FGT.tint = 0; if (vn.x != null) drawSprite(ctx, h, Math.round(vn.x + 20), y, false, now, { moving:false, left:true, noEmo:true, armed:true, tw, pose:rdPose(h, R) }); } else try { drawSprite(ctx, h, x, y, false, now, Object.assign({ moving:back, left:D < 0, noEmo:true, armed:true, tw, pose:rdPose(h, R) }, o)); } finally { FGT.tint = 0; }
  // 刀光、飛過去的箭和法術：跟野外同一個畫法（map.js drawMap），飛到的那一刻才跳數字
  R.sw.forEach(q => q.hs.forEach(b => { if (b.own) return; if (RANGED(h)) { const k = (R.c - b.t + 110) / 110; if (k < 0 || k >= 1) return; const x0 = x + 10 * D, y0 = y - 9, X = Math.round(x0 + (b.m.x - x0) * k), Y = Math.round(y0 + (rdMY(R, b.m) - 6 - rdFly(b.m.F) - y0) * k);
      if (h.cls === 'archer') { ctx.fillStyle = '#bd6c4a'; ctx.fillRect(X - 5, Y, 5, 1); ctx.fillStyle = '#e6ecf5'; ctx.fillRect(X, Y - 1, 1, 3); }
      else { ctx.fillStyle = h.br === 'priest' ? '#fff3a0' : h.br === 'fire' ? '#ffb060' : '#d8b0ff'; ctx.globalAlpha = .45; ctx.fillRect(X - 2, Y - 2, 5, 5); ctx.globalAlpha = 1; ctx.fillRect(X - 1, Y - 1, 3, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1); } return; }
    const k = (R.c - b.t + 60) / 200; if (k < 0 || k >= 1) return; ctx.strokeStyle = `rgba(255,255,255,${1 - k * .7})`; ctx.lineWidth = 1.6; ctx.beginPath(); if (D > 0) ctx.arc(x + 10, y - 8, 9, -1.3, -1.3 + 2.4 * Math.min(1, k * 1.6)); else ctx.arc(x - 10, y - 8, 9, Math.PI + 1.3 - 2.4 * Math.min(1, k * 1.6), Math.PI + 1.3); ctx.stroke(); }));
  Q.forEach(q => SKW.run(ctx, q.fx, q.tm, R.c - q.t0, x, rdGY(R), q.d, 1, rdFly(q.m.F))); if (z1) SKW.hold(ctx, z1.fx, z1.tm, R.c - z1.t0, now, x + mx, rdGY(R), D, z1.m.die == null ? [z1.m.x, rdMY(R, z1.m) + 1] : null, z1.m.F.el ? 16 : rdFly(z1.m.F)); }
// §D2-畫-無 無雙留在地上的火：畫在怪後面（rdDraw、siege.js 畫怪之前叫）
function rdFloor(R){ if (rdF(R)) (R.skq || []).forEach(q => SKW.run(ctx, q.fx, q.tm, R.c - q.t0, rdX(R), rdGY(R), q.d, 1, 0, 3)); }
// 數字、招式名：畫在夜色上面才看得清楚，大小、顏色、飄法跟野外一樣（combat.js drawHuntFx）
function rdNums(now){ const R = VRAID; if (!R || !S || offline || !R.sw || !ffShow() || !(R.sg || ['fight', 'win', 'down'].includes(R.ph))) return; const z = cam.z, h = H();
  let box = null; const nums = L => L.forEach(f => { const a0 = R.c - f.t0; if (a0 < 0 || a0 > HIT_LIFE) return; const k = a0 / HIT_LIFE, a = fade(k), pz = ffPop(a0), n = Math.max(1, Math.round(f.d || 0)), X = 180 + ((f.me ? rdX(R) : f.x) - cam.x) * z + f.dx, Y = SH / 2 + (f.y - cam.y) * z - (f.me ? 33 : 26) * z - (f.up ? 44 : 0) - ffOut2(k) * RISE - tagUp(f, 0, box, X, SH / 2 + (f.y - cam.y) * z - (f.me ? 33 : 26) * z - (f.up ? 44 : 0), String(n).length * 9) /* 撞到招式牌就從牌子上面冒 */;
    if (f.k === 'miss') dmgText('沒中', X, Y, '#d8d0c0', 14, a); else if (f.k === 'crit') critText(String(n), X, Y - 2, Math.round(32 * pz), a); else if (f.k === 'hit') dmgText(String(n), X, Y, '#ffffff', Math.round(24 * pz), a);
    else if (f.k === 'eva') dmgText('閃！', X, Y, '#f4f0e6', 20, a); else if (f.k === 'imm') dmgText('免傷！', X, Y, '#ffe08a', 20, a); else if (f.k === 'blk') { dmgText('擋！', X - 6, Y, '#a8d8ff', 20, a); dmgText('-' + n, X + 22, Y + 2, '#a8d8ff', 14, a); }
    else if (f.k === 'heal') dmgText('+' + n, X, Y, '#ff5a4a', 24, a); else if (f.k === 'tcrit') critText('-' + n, X, Y - 2, Math.round(30 * pz), a); else hurtText('-' + n, X, Y, Math.round(24 * pz), a); });
  const s = R.sk, age = s ? R.c - s.t0 : 1e9; const old = f => s && f.t0 < s.t0;   // 放這招之前就飄著的數字畫在牌子後面
  nums(R.fx.filter(old)); if (rdF(R) && age <= 1100) { box = SKF.tag(ctx, s.L, age / 1100, 180 + (rdX(R) + (R.mx || 0) - cam.x) * z, SH / 2 + (rdGY(R) - cam.y) * z - (34 + (R.up || 0)) * z, 1.3, 360); SKBOX = box; SKBOX_T = performance.now(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; }
  nums(R.fx.filter(f => !old(f))); }
{ const d0 = drawBuyLayer; drawBuyLayer = function(now){ rdNums(now); return d0.apply(this, arguments); }; }   // 夜色蓋完才畫
function rdEnd(h, won){ VRAID = null; h.alpha = 1; S.raidA = 0;
  if (!won && h.act === 'bed') return;   // 打輸受傷：受傷那套已經送他去診所
  if (typeof trReset === 'function') trReset(RD_HX()); h.act = 'idle';
  if (won) say(pick(['……守住了。大家都沒事吧？', '呼……總算擋下來了', '我說過，村子是我的家'])); }
// 時鐘：演的時候停住（半夜，村子裡沒別人在走）；切出去又回來時，只有真的要補算（隔了一輪以上）才把演出收掉
{ const hook = () => { if (typeof slowMul !== 'function' || slowMul.raid) return false;
    if (typeof tfSlowHook === 'function' && !slowMul.tf) return false; if (typeof tf2SlowHook === 'function' && !slowMul.tf2) return false; if (typeof trTick === 'function' && !slowMul.trip) return false;
    const s0 = slowMul; slowMul = function(){ const r = s0(); try { rdTick(); if (VRAID || sgHold()) return 0; } catch (e) { console.error(e); } return r; };
    slowMul.tf = s0.tf; slowMul.tf2 = s0.tf2; slowMul.trip = s0.trip; slowMul.raid = 1; return true; };
  const cu = () => { if (typeof catchUp !== 'function' || catchUp.raid) return false; const c0 = catchUp; catchUp = function(base){ try { const now = tNow(), mins = (now - (base ?? S.lastSave ?? now)) / 60000;
      if (mins >= OFF_MIN_PER_DAY / WK && !offNewbie() && !(VRAID && VRAID.sg)) { /* §A1-4 離線-1：新手期不補算，也不收 */ const R = VRAID; VRAID = null; if (R && R.f0) R.f0(R.h); rdPend(); } } catch (e) { console.error(e); } return c0.apply(this, arguments); };
    catchUp.raid = 1; catchUp.trip = c0.trip; return true; };
  let a = hook(), b = cu(); if (!a || !b) { const iv = setInterval(() => { a = a || hook(); b = b || cu(); if (a && b) clearInterval(iv); }, 200); } }
// 大事頁的提示：改成用同一套試打幾次估（原本是擲機率的公式）
if (typeof HINT !== 'undefined' && HINT.raid) { const h0 = HINT.raid; HINT.raid = function(d, h){ try { const p = Math.round(rdOdds(h) * 100); return [['可能受傷，守住了會很有名', '村子可能有人遇害'], [`難度：${p >= 85 ? '簡單' : p >= 55 ? '普通' : p >= 35 ? '困難' : '地獄'}，打輸會受傷`, '三成五機率有村民遇害']]; } catch (e) { return h0(d, h); } }; }

// ---------- 鏡頭、左上那格 ----------
{ const w0 = worldCam; worldCam = function(h, hm, now){ const R = VRAID; if (R && R.sg && h === H() && R.out) { CAMLOCK = true; V.cx = null; V.pan = null; return sgCam(R); } if (!R || h !== H() || V.pan != null) return w0(h, hm, now);
  CAMLOCK = true; V.cx = null; const z = Math.max(CAMZ, SH / (VH - VTOP)), y = V_WALK + VOFF[0];
  if (R.ph === 'run') return camAt(Math.max(R.x, RD_HX() - 60), y, z);
  if (R.ph === 'hide') return camAt(R.x, y, z);
  return camAt(VD.gate + (R.ph === 'alarm' ? 14 : 0), y, z); }; }
{ const c0 = pipCtx; pipCtx = function(h){ if (VRAID && h === H()) return null; return c0(h); }; }   // 演的時候不開屋裡那格（會蓋住整個畫面）
{ const l0 = legTxt; legTxt = function(h){ const R = VRAID; if (R && R.sg && h === H()) return sgTxt(R, h); if (R && h === H() && R.ph !== 'alarm') {
  if (R.ph === 'hide') return '躲在屋裡，從窗戶偷看'; if (R.ph === 'run') return '聽到村口的聲音，衝了出去'; if (R.ph === 'win') return '守住了村子'; if (R.ph === 'down') return '被魔物打倒了';
  return `在村口守村（第 ${Math.min(3, R.w + 1)}／3 波）`; } return l0(h); }; }

// ---------- 畫 ----------
function rdGlow(x, y, r, a){ ctx.fillStyle = `rgba(255,190,90,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function rdTorch(x, y, now){ const f = .2 + .06 * Math.sin(now / 120 + x); rdGlow(x, y - 14, 18, f); pR2(x - 1, y - 15, 3, 10, '#3f2631'); pR2(x, y - 14, 1, 8, '#7a5a32'); pR2(x - 1, y - 18, 3, 3, '#ffb040'); pR2(x, y - 19, 1, 1, '#fff0a0'); }
function rdBar(x, y, w, p, col){ pR2(x - w / 2 - 1, y - 1, w + 2, 4, '#1a1420'); pR2(x - w / 2, y, w, 2, '#3a2a30'); pR2(x - w / 2, y, Math.max(0, Math.round(w * p)), 2, col); }
// §美-1 v23.09（第 10 條）：柵欄、攤子重畫（外框 2 格；攤子有紅白棚子和蔬果），畫法在 js/artkit.js
function rdFence(x, broken, now, shake){ akFence(x, 4, broken ? [1, 2] : [], now, shake); }
function rdStall(x, broken){ akPut(ctx, akStall(broken), x + 8, V_WALK + 2); }
const rdBang = (now, k) => ffPounce((now + k * 430) % 1300 - 500, 1);   // 撞柵欄：跟還手同一個撲法，每隻錯開
function rdMon(m, now, R){ const F = m.F, dead = m.die != null; if (m.a <= 0 || !m.seen) return;
  const out = !dead && m.rk >= 2 && R.ph === 'fight', walk = !dead && Math.abs(m.x - rdSlot(m.rk || 0, F)) > 1, up = rdFly(F);
  const p = dead ? ffDeath(R.c - m.die, 1, up) : ffHitPose(m.hs, R.c, 1), f = Math.floor(now / (walk ? 140 : 240) + F.i) % 4; if (dead && !p) return;
  const at = (m.at || []).filter(q => R.c - q > -140 && R.c - q < 170).pop(), dx = p ? p.dx : at != null ? ffPounce(R.c - at, 1) : out && !walk ? rdBang(now, m.rk) : 0;   // 被擋在外面的：一陣一陣撞柵欄
  ctx.save(); ctx.globalAlpha = m.a * (p && p.a != null ? p.a : 1); drawMonster(ctx, F.type, m.x + dx, V_WALK, p ? p.kind : 'idle', p ? p.f : f, !!F.el, !(R.ph === 'down' && F.hp > 0) /* §C1-5：他倒下，怪轉身往右離開 */, F.i, p && p.sq, p && p.lift); ctx.restore();
  if (!dead && m.a > .8 && (F.hp < F.max || m.rk < 2)) rdBar(m.x + dx, V_WALK - (F.el ? 30 : 22) - (up ? 4 : 0), F.el ? 18 : 14, F.hp / F.max, '#e84537'); }
// v22.46：村口柵欄（6 根，兩格粗的深色外框）；gap＝中間兩根被撞斷，缺口一次擠得進 2 隻
function rdFenceGap(x, gap, now, shake){ akFence(x, 6, gap ? [2, 3] : [], now, shake); }
function rdVil(i, x, now, o = {}){ drawSprite(ctx, RD_V[i % RD_V.length], Math.round(x), V_WALK, false, now, Object.assign({ moving:false, left:false, noEmo:true }, o)); }
function rdDraw(now){ const R = VRAID, h = S && H(), M = S && S.raidMark;
  if (M && dk() < M.until && VD.gate != null) { if (M.k === 'fence' && !(R && R.ph !== 'alarm' && R.ph !== 'hide')) rdFence(VD.gate + 6, true, now, 0); if (M.k === 'stall' && !(R && R.ph === 'hide')) rdStall(M.x, true); }
  if (R && R.sg) { sgVil0(R, h, now); return; }
  if (!R || !h || offline) return; const el = R.c - R.t, g = VD.gate, hx = RD_HX(), zs = R.zs;
  if (R.ph === 'alarm') { rdFence(g + 6, false, now, 1); rdTorch(g - 8, V_WALK, now); [0, 1, 2].forEach(k => drawMonster(ctx, 'z' + zs + ambKey(zs, k), g + 30 + k * 16 + rdBang(now, k), V_WALK, 'idle', Math.floor(now / 260 + k) % 4, false, true, k));
    rdVil(0, g - 20, now); emoAt('驚訝', g - 20, V_WALK - 24, now); pxSay(g - 20, V_WALK - 32, '魔物來了！快關門！'); return; }
  if (R.ph === 'hide') { const x = R.x, k = Math.min(1, el / 3000), mx = x + 90 - k * 66, smash = el > 3000 && el < 6000, gone = el > 6000 ? Math.min(1, (el - 6000) / 2500) : 0;
    if (el > 3400 && !R.brk) { R.brk = 1; ffDust(x + 8, V_WALK, 16, now, 1.5); ffShake(3, now); SFX('gate_hit', {}); }   // 撞翻那一下：揚塵土、畫面晃一下
    rdStall(x, el > 3400); ctx.save(); ctx.globalAlpha = Math.min(1, el / 800) * (1 - gone); drawMonster(ctx, 'z' + zs + ambKey(zs, 1), mx + gone * 60 + (smash ? ffPounce((el - 3400) % 800 > 400 ? (el - 3400) % 800 - 800 : (el - 3400) % 800, 1) : 0), V_WALK, 'idle', Math.floor(now / 260) % 4, false, !gone, 2);
    drawMonster(ctx, 'z' + zs + ambKey(zs, 0), mx + 18 + gone * 60, V_WALK, 'idle', Math.floor(now / 260) % 4, false, !gone, 1); ctx.restore();
    if (el < 4000) { rdVil(2, x - 20 - el / 60, now, { moving:true, left:true }); emoAt('驚訝', x - 20 - el / 60, V_WALK - 24, now); }
    pxSay(x - 28, V_WALK - 30, `（${h.name}躲在屋裡，從窗戶偷看）`); return; }
  // 去守村
  const fr = isFr('mayor'), torch = R.ph !== 'run';
  rdFenceGap(hx + 16, R.ph !== 'run', now, R.ph === 'run' || !!R.push);
  if (torch && fr) { rdVil(0, hx - 30, now); rdTorch(hx - 24, V_WALK, now); drawSprite(ctx, RD_MAYOR, hx - 44, V_WALK, false, now, { moving:false, left:false, noEmo:true }); rdTorch(hx - 38, V_WALK, now); if (R.w === 2 && R.ph === 'fight' && R.ft < RD_GAP * 2 + 1.5) pxSay(hx - 44, V_WALK - 32, '大家拿火把照亮村口！'); }
  else if (torch) rdTorch(hx - 26, V_WALK, now);
  if (R.ph !== 'run') ffDrawCoins({ x:rdX(R), y:V_WALK }, now);   // 在他後面畫，飛到身上像收進口袋
  rdFloor(R);
  (R.mon || []).forEach(m => rdMon(m, now, R));
  if (R.ph === 'run') { ctx.save(); ctx.globalAlpha = R.door ? Math.min(1, el / 400) : 1; drawSprite(ctx, h, Math.round(R.x), V_WALK, false, now, { moving:true, left:R.x > hx, noEmo:true }); ctx.restore(); emoAt('驚訝', R.x, V_WALK - 24, now); if (el < 2400) pxSay(R.x, V_WALK - 32, '我去幫忙守村！'); return; }
  if (R.ph === 'down' && !R.inj) { const k = Math.min(1, el / 1500), x = rdX(R) - k * 30; drawSprite(ctx, h, x, V_WALK, false, now, { moving:k < 1, left:true, noEmo:true, expr:'sick' }); rdBar(x, V_WALK - 30, 18, R.hp, '#e84537'); pxSay(x, V_WALK - 32, '撐不住了……先退下來');   // 沒受傷只是退下來：不抬去診所（跟 rdLose 寫的一樣）
    return; }
  if (R.ph === 'down') { const k = Math.min(1, el / 1500); drawSprite(ctx, h, rdX(R), V_WALK, true, now, { moving:false, noEmo:true, expr:'sick' });
    const vx = rdX(R) - 60 + k * 48; rdVil(3, vx, now, { moving:k < 1, crouch:k >= 1 }); rdVil(1, vx - 12, now, { moving:k < 1 }); rdTorch(vx - 6, V_WALK, now); if (k >= 1) pxSay(vx, V_WALK - 30, '快！抬去診所！'); return; }
  rdHero(h, R, now, R.ph === 'win' ? { expr:'happy' } : {}); rdBar(rdX(R) + (rdF(R) && R.mx || 0), V_WALK - 30 - (rdF(R) && R.up || 0), 18, R.hp, R.hp > .4 ? '#6fcf6f' : '#e84537');
  if (R.ph === 'fight') { const k = rdWv(R.ft), n = (S.raidLive && S.raidLive.P.W[k] || []).length, d = RD_GAP * k - R.ft;   // 每一波走進來時寫第幾波；前兩波打的時候寫下一波還有幾秒
    if (d > -1.5) pxSay(g + 12, V_WALK - 66, k === 2 ? '最後一波！2 隻＋帶頭的大隻' : `第 ${k + 1} 波 ${n} 隻（共 3 波）`);
    if (k < 2 && R.ft > -1) pxSay(g + 12, V_WALK - 51, `下一波：${Math.max(1, Math.ceil(RD_GAP * (k + 1) - R.ft))} 秒後`); }
  if (R.ph === 'win') { const k = Math.min(1, el / 1600); [[-30, 0], [-46, 1], [16, 2], [30, 3]].forEach(([d, i]) => { const x = hx + d + (d < 0 ? -1 : 1) * (1 - k) * 50; ctx.save(); ctx.globalAlpha = k; rdVil(i, x, now, { moving:k < 1, left:d > 0 }); rdTorch(x + (d > 0 ? -5 : 5), V_WALK, now); ctx.restore(); });
    emoAt('開心', hx, V_WALK - 34, now); if (k >= 1) { pxSay(hx - 30, V_WALK - 32, '守住了！'); fxText(`名聲 +15　事務所 +${fmt(R.gold || 0)} 金${R.mats ? `　素材 ×${R.mats}` : ''}`, hx, V_WALK - 62 /* v23.14（細跑第 21 條，方絢 12/23 選「獎勵往上移」）：在「守住了！」那個說話框上面 */ - Math.min(6, (el - 1600) / 200), '#ffd860', fz(8)); } }
}
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { rdDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 難度四個字上色（開發者 12/15「簡單 普通 困難 地獄」）：跟委託的難度同一套顏色——簡單綠、普通金、困難紅，地獄深紫
const RD_DC = { 簡單:'#2f7a3a', 普通:'#b8860b', 困難:'#b03a30', 地獄:'#5a1a6a' };
{ const ep = $('evp'); if (ep && typeof MutationObserver !== 'undefined') new MutationObserver(() => { ep.querySelectorAll('small').forEach(el => { if (el.dataset.rdc) return; const m = /^難度：(簡單|普通|困難|地獄)/.exec(el.textContent); if (!m) return;
  el.dataset.rdc = 1; el.innerHTML = el.innerHTML.replace(m[1], `<b style="color:${RD_DC[m[1]]}">${m[1]}</b>`); }); }).observe(ep, { childList:true, subtree:true }); }
