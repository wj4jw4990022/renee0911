// §D6-7　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · siege.js：怪物攻村，前一區的怪整區過來（方絢 1/2 定案；定案稿 專案資料夾 改動日誌/怪物攻村改成整區來_討論稿_0102.md，
//   事件順序表 改動日誌/委託改版_事件順序表_0102.md 第十、十一節，草圖 草圖/委託改版_0102/3_怪物攻村.png）
//   下一區開到第 3 層，前一區的怪才會來：一層一波共四波，同時最多 3 隻打他（有柵欄 2 隻），倒一隻補一隻；波跟波之間喘 6 秒，可以趕快買藥水；
//   第四波從第 4 層挑一隻最強的帶頭，只畫大、最後上。怪的血、攻擊、咬人的痛都跟野外一樣。守不住看剩幾隻賠錢。打的時候遊戲時間停住，整場在同一天打完
//   打鬥的畫面跟半夜闖村共用 raid.js（VRAID.sg＝1），這個檔：時間表、存檔、柵欄和傭兵、買藥水、預告、他不在的時候
'use strict';
// ---------- 容易改的設定（方絢 1/2「會太難我再調」） ----------
const SG_MERC = 12, SG_CAP = [3, 2], SG_REST = 6;   // 傭兵一共打倒幾隻、同時打他的最多幾隻 [沒柵欄, 有柵欄]、每波之間喘幾秒
const SG_POT = { mul:1, max:0 };   // 喘氣時買藥水：價錢是平常的幾倍、一次最多幾瓶（0＝買到身上帶滿）
const SG_COST = [0, 800, 1400];   // 不準備、只蓋柵欄、全力準備
// 預告寫的建議戰力：大約一半機會守住（帶 5 瓶藥水、不帶夥伴）[不準備, 只蓋柵欄, 全力準備]。改了上面 SG_MERC 要重算
const SG_D = [[69, 52, 40], [577, 563, 322], [1710, 1540, 1220], [2680, 2180, 1830], [5880, 4610, 4110], [11800, 8400, 7460]];   // 畫面上寫的是這個 ×100（sim.js pwN）
const SG_PAY = n => n <= 0 ? 0 : n <= 5 ? .5 : n <= 12 ? .8 : 1;   // 剩幾隻衝進村子，賠幾成
const SG_SELF = P => 10 + (P && P.fence ? 5 : 0) + (P && P.merc ? SG_MERC : 0);   // 他不在：村民、柵欄、傭兵擋得住幾隻
const sgNm = z => ZONES[z].n;
// 哪一區會來：下一區開到第 3 層的前一區裡最遠的；剛接班、還打不過那區的退到他應付得來的區；沒有＝-1
function sgZone(){ let z = -1; for (let i = 1; i <= 6; i++) if (zoneOpen(i) && cellOpen(i) >= 2) z = i - 1; return z < 0 ? -1 : Math.max(0, Math.min(z, caseTop())); }

// ---------- 這一場有哪些怪 ----------
// 草原：第 1 波全是史萊姆，第 2 波蜜蜂和史萊姆，第 3 波野豬和蜜蜂，第 4 波稻草人和野豬（五隻裡一隻是上一層的）；森林以後照那一層平常有的
function sgTeam(z, c){ if (z > 0) return pkPlan(z, c).map(p => p.i); const a = wqTier(0, c), b = wqTier(0, Math.max(0, c - 1)); return Array.from({ length:monN(0, c) }, (_, i) => i % 5 === 3 ? b : a); }
function sgWaves(z){ return [0, 1, 2, 3].map(c => { const L = sgTeam(z, c).map(i => ({ i })); if (c === 3) { const top = wqTier(z, 3); let k = L.findIndex(m => m.i === top); if (k < 0) k = L.length - 1; const q = L.splice(k, 1)[0]; q.hd = 1; L.push(q); } return L; }); }
const sgN = W => W.reduce((n, L) => n + L.length, 0);
// 傭兵打倒哪幾隻：四波平分，帶頭的不算；排在中間，不是一上來就被傭兵打光
function sgMercs(W){ W.forEach(L => { const n = L.length - (L[L.length - 1].hd ? 1 : 0), k = Math.round(SG_MERC / 4); for (let j = 0; j < k; j++) L[Math.min(n - 1, Math.floor((j + .5) * n / k))].mc = 1; }); return W; }
const sgM1 = (z, c, m) => { const M = monOf(z, { s:m.i }); return Object.assign(M, { z, c, i:m.i, hd:m.hd ? 1 : 0, mc:m.mc ? 1 : 0, max:M.hp, type:lvType(z, m.i) }); };

// ---------- 一波先算好時間表（跟 raid.js rdSim 同一套招式和算法；不一樣的：怪是野外的痛、同時 2～3 隻、掃得死旁邊的、藥水喝光才退） ----------
//   L＝這一波還沒倒的；B＝他現在 { hp, mp, bag, mbag }；cap＝同時幾隻打得到他；pal＝會打的夥伴多打幾成
//   傭兵負責的那幾隻不打他：繞去撞柵欄，照排好的時間被打倒
const SG_IN = .3, SG_BK = .9, SG_ST = .2, SG_M0 = 3.5, SG_MG = 4.5, SG_TMAX = 400;   // 補上來要幾秒、繞到背後要幾秒、開頭三隻差幾秒、傭兵第一隻和之後每隻隔幾秒
function sgSim(h, s0, L, B, cap, rtl, pal = 0){
  const br = s0.br, j = s0.job, R = RANGED(h), s = tempoS(s0), K = B.K || sbDry(h), ev = [], MX = Math.max(1, maxHp(h)), MPX = maxMp(h), mc = skMinCost(h);
  const F = L.map((m, k) => Object.assign({}, m, { hp:m.max, k, eT:null, nA:0, an:0, slot:-1 })), Q = F.filter(f => !f.mc), G = F.filter(f => f.mc);
  const st = { guard:h.grdMo !== S.day && !(FS_DRY && FS_DRY.g) ? 1 : 0, rev:h.revMo !== S.day && !(FS_DRY && FS_DRY.r) ? 1 : 0, imm:0 };
  const slots = Array(cap).fill(null), free = Array(cap).fill(0), bag = B.bag.slice(), mb = B.mbag.slice();
  let hp = B.hp, mp = B.mp, T = 0, tK = 0, asp = 1, tg = null, first = false, frozen = 0, poison = [], over = 0, end = 0, qi = 0, dr = 0, pd = 0;
  const tot = () => bag[0] + bag[1] + bag[2], tick = t => { const d = t - tK; if (d > 0) { tK = t; sbTick(K, d, h, !tg); sbFoeTick(Q, d); } };
  // 空了的位置補下一隻：0、1 在他前面，2 在他背後（沒有柵欄才有）
  const fill = t => { for (let i = 0; i < cap; i++) { if (slots[i] || qi >= Q.length) continue; const f = Q[qi++]; f.slot = i; f.eT = qi <= cap && !free[i] ? i * SG_ST : Math.max(t, free[i]) + (i === 2 ? SG_BK : SG_IN); f.nA = f.eT + (R ? MON_WALK : 0); slots[i] = f; ev.push({ t:qi <= cap && !free[i] ? -9 : free[i], k:'i', f:f.k, s:i, at:f.eT });   /* -9：這一波開頭的，走過來的時候就排好 */ } };
  const live = t => slots.filter(f => f && f.hp > 0 && f.eT <= t + 1e-9).sort((a, b) => a.eT - b.eT);
  const die = (f, t) => { f.hp = 0; slots[f.slot] = null; free[f.slot] = t; if (tg === f) tg = null; };
  // 喝藥、救命、退下（回 true＝這場到此為止）。每次交手喝一瓶；喝了還在撤退線下面，下一次不出手、接著喝（跟野外一樣，§D4-藥-連）；藥水喝光還是撐不住才退
  const sip = () => { const i = potPick(bag, (1 - hp) * MX); bag[i]--; hp = Math.min(1, hp + PV.h[i] / MX); ev.push({ t:end, k:'p', i, hp }); };
  const after = () => { if (!dr && hp < rtl + POT_UP && tot() && hp > 0) { dr = 1; sip(); } if (hp > 0 && hp < rtl && tot()) pd = 1;
    if (hp <= 0) { if (br === 'knight' && j >= 4 && st.guard) { st.guard = 0; st.imm = 3; hp = .01; sbPush(Q); ev.push({ t:end, k:'x', n:'神聖守護', hp }); } else if (br === 'priest' && j >= 4 && st.rev) { st.rev = 0; hp = .3; sbPush(Q); ev.push({ t:end, k:'x', n:'復活', hp }); } else { hp = 0; over = 2; return true; } }
    if (hp < rtl && !tot() && !(st.imm > 0)) { over = 1; return true; } return false; };
  const monHit = (f, t) => { tick(t); f.an++; end = t; f.nA = t + monSec(f.z, f.c); if (f.fx === 'regen') f.hp = Math.min(f.max, f.hp + f.max * .05 / TEMPO);
    if (sbHold(h, K, f) || (f.fx === 'slow' && f.an % 3 === 0)) return false;
    for (let i = 0; i < f.sp; i++) { const e = { t, k:'m', f:f.k }; let d0 = f.atk / TEMPO * rand(.8, 1.2) * (f.sp === 2 ? .6 : 1) * HUNT_HURT; if (monCrit(f)) { d0 *= MON_CRD; e.cr = 1; } if (f.fx === 'rage' && f.hp < f.max / 2) d0 *= 1.3;
      const q = sbIn(h, s, K, f, d0, () => st.imm > 0 && st.imm--); if (q.back) { const x = Math.max(0, Math.min(f.hp - 1, q.back * (1 - f.df))); f.hp -= x; e.ref = x; }
      if (q.eva) { e.eva = 1; ev.push(e); continue; } if (q.imm) { e.imm = 1; ev.push(e); continue; } if (q.blk) e.blk = 1;
      hp -= q.d / s0.hp; e.d = q.d; e.hp = Math.max(0, hp); ev.push(e);
      if (!(K.on['淨化光圈'] > 0) && ((f.fx === 'spore' && chance(.2)) || (f.fx === 'venom' && chance(.3)))) poison = PZ(f.fx === 'spore' ? 4 : 6, f.fx === 'spore' ? .015 : .02);
      if (f.fx === 'freeze' && chance(.2)) frozen = 2; }
    return after(); };
  const heroEx = t => { tick(t); end = t; const A = live(t); if (!tg || !A.includes(tg)) { tg = A[0] || null; first = true; } if (!tg) return false; dr = 0; if (pd) { pd = 0; if (tot() && hp < rtl + POT_UP) { dr = 1; T = t + STEP / asp; sip(); return after(); } } const cur = tg, near = A.filter(f => f !== cur);
    if (mc && mp < mc) { const i = mb.findIndex(n => n > 0); if (i >= 0) { mb[i]--; mp = Math.min(MPX, mp + PV.m[i]); ev.push({ t, k:'q', i }); } }
    mp = Math.min(MPX, mp + MPX * MP_AWAKE * (STEP / DAY_SEC * 24) / asp); asp = sbAsp(h, s, K); let used = 1;
    const R1 = sbTurn(h, s, K, { cur, near, mp, mx:MPX, low:hp, strong:!!cur.hd, hard:cur.hp / Math.max(1, s.atk * 1.2), rush:first && near.length > 0, frozen:frozen > 0, ink:cur.fx === 'ink' }), sw = R1.hits.length;
    frozen = Math.max(0, frozen - 1); mp -= R1.mp; if (K.on['淨化光圈'] > 0) poison = []; if (R1.self) { hp = Math.max(.01, hp - R1.self); sbHurt(h, s, K); }
    const e = { t, k:'h', f:cur.k, d:0, cr:0, sk:R1.fx[0] || R1.cast || null, hs:[], spls:[] }; SKW.turn(e, R1, K, cur); if (!e.sks) e.sks = []; if (R1.heal) { e.hl0 = R1.heal; hp = Math.min(1, hp + R1.heal); }
    const heal = () => { const v = Math.min(1 - hp, s0.reg / 100); if (v > 0) { hp += v; e.hl = (e.hl || 0) + v * s0.hp; } };
    let k = 0; while (cur.hp > 0 && k < sw) { const x = R1.hits[k++], v = sbVal(h, s, K, x, cur, cur);
      if (v.miss) { e.miss = (e.miss || 0) + 1; e.hs.push({ miss:1, k:x.k }); } else { cur.hp -= v.d; if (sbKill(x, cur.hp, cur.max)) cur.hp = 0; e.d += v.d; if (v.crit) e.cr = 1; e.hs.push({ d:v.d, cr:v.crit ? 1 : 0, k:x.k, ex:x.ex });
        if (cur.fx === 'thorn') { if (st.imm > 0) st.imm--; else hp -= v.d * .03 * (s.tk || 1) / s0.hp; } }
      if (x.ao) near.forEach(f => { if (f.hp <= 0) return; const y = sbSide(h, s, K, x, f); f.hp -= y; if (sbKill(x, f.hp, f.max)) f.hp = 0; let q = e.spls.find(a => a.f === f.k); if (!q) e.spls.push(q = { f:f.k, d:0, k:x.k }); q.d += y; if (f.hp <= 0) { q.kill = 1; die(f, t); heal(); } }); }
    if (pal > 0) { const f = cur.hp > 0 ? cur : near.find(a => a.hp > 0); if (f) { const cr = chance(.1), d = s.atk * pal * rand(.85, 1.15) * (cr ? 2 : 1) * (1 - (f.df || 0)); f.hp -= d; e.pal = { f:f.k, d, cr:cr ? 1 : 0 }; if (f.hp <= 0) { e.pal.kill = 1; if (f !== cur) { die(f, t); heal(); } } } }
    first = false;
    if (cur.hp <= 0) { if (!(e.pal && e.pal.kill && e.pal.f === cur.k)) e.kill = 1; die(cur, t); heal(); used = sw > 0 ? Math.max(.33, k / sw) : 1; }
    ev.push(e); if (poison.length) { const pz = poison.shift(); if (st.imm > 0) st.imm--; else hp -= pz; }
    hp = Math.min(1, hp + sbEnd(h, K, STEP / asp)); e.hp = Math.max(0, hp); e.mpv = MPX > 0 ? mp / MPX : 0; T = t + used / asp * STEP; fill(t); return after(); };
  fill(0); T = 0;
  for (let g = 0; g < 20000 && Q.some(f => f.hp > 0); g++) {
    const A = live(T); if (!A.length) { const nx = slots.filter(Boolean).map(f => f.eT); if (!nx.length) break; T = Math.max(T, Math.min(...nx)); }
    let t = T, who = null; slots.forEach(f => { if (f && f.nA < t - 1e-9) { t = f.nA; who = f; } });
    if (t > SG_TMAX) { over = 1; break; } if (who ? monHit(who, t) : heroEx(t)) break; }
  // 傭兵那邊
  let ge = 0; const fe = over ? 1e9 : end; G.forEach((f, n) => { const t = Math.max(ge ? ge + 1.1 : 2, Math.min(SG_M0 + n * SG_MG, fe + .6)) /* 他那邊打完了：剩下的傭兵很快收掉，不讓他乾等 */; if (over && t > end) return; f.hp = 0; ge = t; ev.push({ t:Math.max(0, t - 3.2), k:'g', f:f.k }, { t, k:'G', f:f.k }); });
  ev.sort((a, b) => a.t - b.t); if (!over) end = Math.max(end, ge);
  return { ok:!over, nd:over === 2 ? 1 : 0, hp:Math.max(0, hp), mp, bag, mbag:mb, K, ev, end, left:F.filter(f => f.hp > 0).length }; }
// 喘氣的時候把身上的藥水喝一喝：缺的血放得下一瓶才喝，不浪費
function sgSip(h, B){ const MX = Math.max(1, maxHp(h)), L = []; for (let g = 0; g < 40; g++) { const need = (1 - B.hp) * MX, i = [2, 1, 0].find(k => B.bag[k] > 0 && (need >= PV.h[k] || B.hp < .6)); if (i == null) break; B.bag[i]--; B.hp = Math.min(1, B.hp + PV.h[i] / MX); L.push(i); } return L; }
const sgB = h => ({ hp:h.hp ?? 1, mp:h.mpv != null ? h.mpv : maxMp(h), bag:potBag(h), mbag:[h.mpPots || 0, h.mpM || 0, h.mpL || 0], K:null });
const sgRt = h => rtLine(h, { mine:1 });
const sgPal = c => { const n = c && npc(c); return n && n.alive ? n : null; }, sgStat = (h, n) => { const s = compApply(Object.assign({}, hStats(h)), n); if (n && compFights(n)) s.hp *= 1; s.atk *= brdMul(h); return s; };
// 試算整場（只拿來校準，不動到存檔）
function sgTry(h, z, P, o = {}){ const W = sgWaves(z); if (P.merc) sgMercs(W); const n = sgPal(o.comp), s = sgStat(h, n), B = sgB(h); if (o.pots) { B.bag = o.pots.slice(); } let left = sgN(W);
  const d0 = FS_DRY; FS_DRY = FS_DRY || {}; try { for (let c = 0; c < 4; c++) { const r = sgSim(h, s, W[c].map(m => sgM1(z, c, m)), B, SG_CAP[P.fence ? 1 : 0], sgRt(h), n && compFights(n) ? n.pw : 0); Object.assign(B, { hp:r.hp, mp:r.mp, bag:r.bag, mbag:r.mbag, K:r.K }); left -= W[c].length - r.left; if (!r.ok) return { ok:0, left, w:c }; if (c < 3) { sgSip(h, B); B.K = null; } } } finally { FS_DRY = d0; }
  return { ok:1, left:0, w:4, hp:B.hp }; }

// ---------- 存檔 ----------
// S.siege＝正在打的這一場 { z 哪一區的怪, W 每一波的怪 [{ i, hd, mc, x 倒了 }], P { fence, merc }, comp 夥伴, w 第幾波, rest 這一波打完、藥水還沒問, self 他不在、村子自己守, why, hid, gold, mats, box 掉在地上的寶箱, ph }
//   從村民喊的那一刻就存，每倒一隻、每買一次藥水都存；整個關掉再回來，從還沒倒的接著打（從右邊再走進來）
const sgLeft = G => G.W.reduce((n, L) => n + L.filter(m => !m.x).length, 0), sgOn = () => !!(S && S.siege), sgLive = () => !!(VRAID && VRAID.sg);
let SG_SV = 0; const sgSave = f => { const n = performance.now(); if (!f && n - SG_SV < 900) return; SG_SV = n; save(); };
const sgHX = () => ENTX() + 120, SG_Y = 139;
// 那一區真的空：輪到哪一層，那一層的怪就離開；打完才照平常的速度重生，沒倒的馬上走回來
function sgEmpty(z, c){ if (z > 0) { const q = pkOpen(z, c); mons = mons.filter(m => !q.L.includes(m)); q.L = []; q.R = {}; for (let g = 0; g < monN(z, c); g++) q.R[g] = 1e9; } else grsEmpty(c); }
function sgRefill(G){ G.W.forEach((L, c) => { if (G.z > 0) { const q = pkSt()[G.z + '_' + c]; if (!q || !Object.values(q.R).some(t => t > 1e6)) return; const dead = L.filter(m => m.x).length, K = Object.keys(q.R); K.forEach((g, i) => q.R[g] = i < dead ? PK_AGAIN : 2); }
  else grsBack(c, L.filter(m => m.x).length); }); }
function sg0Tick(){ if (!S || S.siege) return; if (S.grx) for (const c in S.grx) if (S.grx[c]) grsBack(+c, 0); if (S.pk && S.pk.st) for (const k in S.pk.st) { const R = S.pk.st[k].R; for (const g in R) if (R[g] > 1e6) R[g] = PK_AGAIN; } }   // 這場沒了（換勇者那類）：清空過的那幾層照平常重生
{ const t0 = pkTick; pkTick = function(dt){ sg0Tick(); return t0.apply(this, arguments); }; }

// ---------- 開打、接著打 ----------
function sgMake(h, self, why){ const D = S.defPrep || {}, z = D.z != null ? D.z : Math.max(0, sgZone()), P = { fence:D.fence ? 1 : 0, merc:D.merc ? 1 : 0 }, W = sgWaves(z); if (P.merc) sgMercs(W);
  S.defPrep = null; S.defAsk = null; S.defWait = null; S.defNext = S.day + ri(24, 36); S.defPend = { until:S.day + 2, P, sg:1 }; let comp = null; const n = D.comp && npc(D.comp), c = n && canComp(n) ? compCost(n) : 0;
  if (!self && n && canComp(n) && !(n.id === h.partner && h.partner == null) && S.gold >= c) { comp = n.id; if (c) { S.gold -= c; finAdd('merc', -c, `請${n.name}一起守村`); } n.compCd = S.day + 1 + COMP_CD; } else if (!self && n) ev('', '防衛戰', `${n.name}${S.gold < c ? '的錢不夠付' : '現在來不了'}，這次沒有一起守（沒有收錢）`);
  S.siege = { z, W, P, comp, w:0, rest:0, self:self ? 1 : 0, why:why || '', hid:rdHid(h), gold:0, mats:0, box:[], at:dk() };
  ev('bad', '防衛戰', self ? `${sgNm(z)}的怪來攻村了！${h.name}${why}，村子自己守` : `${sgNm(z)}的怪全部來攻村了，一共 ${sgN(W)} 隻！${h.strikeDays > 0 || h.act === 'strike' ? `${h.name}還在罷工` : `${h.name}去大門外擋住牠們`}`); sgSave(1); }
// 畫面空了沒：問題、卡片、別的演出、回村的路上都先等
const sgFree = h => !offline && !OFFP && !S.paused && !document.hidden && !VRAID && !S.q && !S.bq && !mtStop() && !popHold() && !popBusy() && !uiHold() && !ROADV && !CBS && !LFE && !DR && !TS && !GWIN && !TRIP && !(typeof DGN !== 'undefined' && DGN.on) && !S.agOut && !h.fl && !h.pkf && !AB_ON && !document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on, #opCv') && !(typeof cpyHold === 'function' && cpyHold());
function sgGo(h){ const G = S.siege; if (!G || VRAID) return; G.at = dk(); V.look = null; V.pan = null; if (BUB.cur && !BUB.cur.pin) BUB.cur = null;
  if (!G.self && (rdHid(h) !== G.hid || !lifeOk(h))) { G.self = 1; G.why = '不在村子'; }
  const fr = G.on || G.end || G.self || heroMap(h) !== 'vil' || V.x == null ? null : rdFrom(); G.on = 1;
  VRAID = rdNew({ sg:1, z:G.z, zs:G.z, out:fr ? 0 : 1, ph:fr ? 'call' : G.self ? 'self' : 'set', a0:h.alpha, x:fr ? fr.x : 0, door:fr ? fr.door : 0, hp:h.hp ?? 1, mon:[], gx:sgHX(), gy:SG_Y, dir:1, ft:0, ei:0, off:0, hs:[] });
  if (G.end) { VRAID.ph = G.end === 1 ? 'win' : G.pd ? 'box' : 'dark'; VRAID.out = 1; VRAID.brk = 1; VRAID.cut = G.self ? SG_SELF(G.P) : 0; }   // 勝負已分、還沒收尾就關掉遊戲：接著收尾，不重打、不重賠
  VRAID.a0 = h.alpha ?? 1; if (!fr) scnFade(); h.alpha = 0; if (!G.self) { h.target = null; h.fighting = false; h.leg = null; h.sgRest = dk(); } sgHook(VRAID); sgSave(1); }

// ---------- 一隻倒下：他打倒的照平常給錢、經驗、素材、寶箱、鑰匙；傭兵打倒的不給 ----------
function sgHook(R){ R.kill = (m, f, me) => { if (m.die != null) return; const h = H(), G = S.siege; m.die = R.c; m.F.hp = 0; m.o.x = 1; const now = performance.now(), big = m.F.hd, y = m.y;
    ffDust(m.x + 4, y, big ? 16 : 7, now, big ? 1.5 : 1); if (big) ffShake(4, now); SFX('poof', { r:sfxR(.9, 1.1), gap:40 });
    if (me) { const F = m.F, g = killGold(h, G.z, F, 1), v = earnG(g); G.gold += v; earn(g, 'hunt'); gainExp(F.exp * WK_Y * EXP_X * lgX()); h.kills = (h.kills || 0) + 1; dexAdd(G.z, { s:F.i }); wishKill(h, G.z); ffMoney(m.x, y, v, now, 1);
      const pos = { x:m.x, y:y - 8 }; matKill(h, G.z, { i:F.i }, pos); if (chance(sgX() - 1)) matKill(h, G.z, { i:F.i }, pos);
      if (chance(DROP_CHEST * chestMul(h) * CELL_CHEST[F.c] * WK_Y * sgX() * (1 + gemDrop()))) { const b = { t:rollChestT(G.z), c:F.c, x:Math.round(m.x) }; while (G.box.some(q => Math.abs(q.x - b.x) < 14)) b.x += 15; G.box.push(b); R.boxT = R.boxT || {}; R.boxT[G.box.length - 1] = now + 250; }
      if (chance(DROP_KEY)) gainKey(1, '在大門外守村'); h.hp = clamp(R.hp, .01, 1); }
    sgSave(); };
  R.drink = i => { const h = H(), f = PT[0][2 + i]; h[f] = Math.max(0, (h[f] || 0) - 1); h.potD = dk(); statPot('puH'); }; }

// ---------- 一波 ----------
// 在後面排隊的位置：一前一後錯開，一直排到畫面外
const sgSlot = s => [[20, 134], [24, 144], [-24, 139]][s], sgQue = k => [42 + k * 13, k % 2 ? 142 : 136];
const SG_LEAD = 2.4;   // 每一波提早幾秒從右邊衝進來
function sgMons(G, w){ const L = G.W[w].filter(m => !m.x), hx = sgHX(); let k = 0; return L.map((o, n) => { const F = sgM1(G.z, w, o), [qx, qy] = sgQue(n); return { o, F, x:hx + qx + 62 + n * 5, y:qy, hs:[], at:[], a:1, seen:1, k:n }; }); }
function sgWave(h, R){ const G = S.siege; while (G.w < 4 && !G.W[G.w].some(m => !m.x)) G.w++; if (G.w > 3) { sgWon(R); return; }
  sgEmpty(G.z, G.w); G.rest = 0; const n = sgPal(G.comp), s = sgStat(h, n), B = sgB(h); B.hp = h.hp = clamp(h.hp ?? 1, .01, 1); if (!R.nxt || R.nxt.w !== G.w) R.nxt = { w:G.w, M:sgMons(G, G.w) };
  R.mon = R.nxt.M; R.nxt = null; R.Q = sgSim(h, s, R.mon.map(m => m.F), B, SG_CAP[G.P.fence], sgRt(h), n && compFights(n) ? n.pw : 0); R.ft = -SG_LEAD; R.ei = 0; R.hp = B.hp; R.hpI = -1; R.ph = 'wave'; R.t = R.c; R.off = 0; R.dash = null; R.dir = 1; R.todo = []; R.ram = null; R.last = 0; sgSave(1); }
// 走到定位
function sgMove(m, x, y, sp, dt){ const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); m.mv = d > 1; if (d < .3) return true; const k = Math.min(1, sp * dt / d); m.x += dx * k; m.y += dy * k; return d * (1 - k) < .5; }
function sgFoes(R, dt){ const E = ENTX(), hx = sgHX(); let n = 0; const ram = R.mon.find(m => m.ram && m.die == null);
  R.mon.forEach(m => { if (m.die != null) return; if (m.ram) { sgMove(m, E + 58, 146, 62, dt); return; }
    if (m.to) { const k = clamp((R.ft - m.to.t0) / Math.max(.05, m.to.t1 - m.to.t0), 0, 1), arc = m.to.s === 2 ? Math.sin(k * Math.PI) * 9 : 0; m.mv = k < 1; m.x = m.to.x0 + (m.to.x - m.to.x0) * k; m.y = m.to.y0 + (m.to.y - m.to.y0) * k + arc; return; }
    const [qx, qy] = sgQue(n++); if (R.ft > -SG_LEAD) sgMove(m, hx + qx, qy, 70, dt); });
  // 沒有傭兵對付的怪、又有柵欄：排最前面的那隻繞過去撞一撞，輪到牠才回來打他
  return ram; }
function sgPlay(h, R, e, i){ const Q = R.Q, hx = sgHX();
  if (e.k === 'i') { const m = R.mon[e.f], [x, y] = sgSlot(e.s); m.ram = 0; m.sl = e.s; m.to = { s:e.s, x0:m.x, y0:m.y, x:hx + x + (m.F.hd ? 4 * Math.sign(x) : 0), y, t0:R.ft, t1:Math.max(R.ft + .05, e.at) }; if (m.F.hd) { R.say = { x:ENTX() + 80, y:112, t:S.siege.P.merc ? '帶頭的來了！' : '', t0:R.c }; if (!S.siege.P.merc) R.say = { x:hx, y:108, t:'帶頭的來了！', t0:R.c }; } return; }
  if (e.k === 'g') { const m = R.mon[e.f]; m.ram = 1; m.gt = R.ft; return; }
  if (e.k === 'G') { const m = R.mon[e.f]; R.mk = { t:R.c, m }; R.todo.push({ t:R.c + 200, f:() => { m.hs.push({ t:R.c, crit:1 }); R.fx.push({ k:'hit', d:m.F.hp, x:m.x, y:m.y, dx:0, t0:R.c }); R.kill(m, e.f, 0); } }); return; }
  if (e.k === 'q') { const f = PT[2][2 + e.i]; h[f] = Math.max(0, (h[f] || 0) - 1); statPot('puM'); return; }
  if (e.k === 'x') { if (e.n === '復活') h.revMo = S.day; else h.grdMo = S.day; }
  if (e.k === 'h' && R.mon[e.f]) { R.dir = R.mon[e.f].x < hx ? -1 : 1; if (R.dir < 0) R.off = 0; }
  rdPlay(h, R, { done:0 }, { kills:0 }, Q.ev, i);
  if (e.k === 'h' && e.pal) { const p = e.pal, m = R.mon[p.f]; R.pal = { t:R.c + 90, m }; R.todo.push({ t:R.c + 290, f:() => { if (m.die != null) return; m.F.hp = p.kill ? 0 : Math.max(1, m.F.hp - p.d); m.hs.push({ t:R.c, crit:p.cr }); ffSpark(m.x, m.y - 8 - rdFly(m.F), 4, FF_GOLD, performance.now()); R.fx.push({ k:p.cr ? 'crit' : 'hit', d:p.d, x:m.x, y:m.y, dx:16, t0:R.c }); if (p.kill) R.kill(m, p.f, 1); } }); } }

// ---------- 每一格 ----------
function sgStep(R, dt, now){ const h = H(), G = S && S.siege; if (!h || !G || offline) { VRAID = null; if (h) h.alpha = 1; return; } if (!rdRun()) return; R.c += dt * 1000; const el = R.c - R.t, to = (ph, k) => { R.ph = ph; R.t = R.c; if (k) Object.assign(R, k); };
  R.fx = R.fx.filter(f => R.c - f.t0 < 1100); for (let i = 0; i < R.todo.length;) { if (R.todo[i].t <= R.c) R.todo.splice(i, 1)[0].f(); else i++; } if (R.ph !== 'call' && !G.self) rdStep(h, R, dt); if (G.P.fence || R.dir < 0 || R.ph !== 'wave') R.off = Math.max(R.off, -6);
  if (R.ph === 'call') { const g = VD.gate + 6; if (el < 2200) return; if (R.v == null) R.v = Math.max(70, Math.abs(g - R.x) / 4); R.x += Math.sign(g - R.x) * Math.min(Math.abs(g - R.x), R.v * dt); if (Math.abs(g - R.x) < .6) { scnFade(); R.out = 1; to('set'); } return; }
  if (R.ph === 'set') { if (el < 1700) return; if (G.rest) { to('rest'); sgRestGo(h, R); } else sgWave(h, R); return; }
  if (R.ph === 'wave') { R.ft += dt; const Q = R.Q; for (; R.ei < Q.ev.length && Q.ev[R.ei].t <= R.ft; R.ei++) sgPlay(h, R, Q.ev[R.ei], R.ei); sgFoes(R, dt); sgRam(R);
    if (R.ei >= Q.ev.length && !R.todo.length && R.ft > Q.end + .7) { h.hp = clamp(Q.hp, .01, 1); R.hp = h.hp; h.mpv = Q.mp; if (!Q.ok) { sgLost(R, Q.nd); return; } G.w++; if (G.w > 3) { sgWon(R); return; } G.rest = 1; SFX('gate_hit', {}); ffDust(ENTX() + 68, 139, G.P.fence ? 10 : 0, now); to('rest'); sgRestGo(h, R); sgSave(1); } return; }
  if (R.ph === 'rest') { sgRest(h, R, dt); return; }
  sgEndStep(h, R, G, dt, now, el, to); }
// 撞柵欄的那隻：劍士、弓手輪流打牠
function sgRam(R){ const G = S.siege, m = R.mon.find(q => q.ram && q.die == null); if (!m || m.mv) return; if (!R.ramT || R.c - R.ramT > 900) { R.ramT = R.c; R.ramN = (R.ramN || 0) + 1; m.bang = R.c; if (G.P.merc) { R.mk = { t:R.c + 250, m, who:R.ramN % 2 }; R.todo.push({ t:R.c + 450, f:() => { if (m.die == null) { m.F.hp = Math.max(1, m.F.hp - m.F.max * .18); m.hs.push({ t:R.c }); ffSpark(m.x, m.y - 9, 4, FF_GOLD, performance.now()); } } }); } } }

// ---------- 喘口氣：先喝身上的、診所的人跑來問要不要趕快買藥水（方絢 1/2） ----------
function sgPotOf(i, n){ let c = 0; const use = {}; for (let k = 0; k < n; k++) { let fee = i === 0 ? shopPotP('h') : Math.round(PFEE[i] * potDisc()); if (i > 0) { let b = null; for (let z = 0; z < 7; z++) { const need = POT_HB[i][z]; if (!need || !zoneOpen(z) && !herbHas(z)) continue; const have = Math.max(0, herbHas(z) - (use[z] || 0)), q = Math.min(have, need), p = (need - q) * matPrice(herbKey(z)); if (!b || p < b.p) b = { z, q, p }; } if (!b) return null; use[b.z] = (use[b.z] || 0) + b.q; fee += b.p; } c += Math.round(fee * SG_POT.mul); } return { i, n, c, use }; }
// 買得起的最大瓶；滿了回 null、買不起一瓶回 { poor:1 }
function sgOffer(h){ let n = potLeft(h, 'h'); if (SG_POT.max) n = Math.min(n, SG_POT.max); if (n <= 0) return null; for (const i of [2, 1, 0]) { if (!potMk('h', i)) continue; const a = sgPotOf(i, 1); if (!a || a.c > S.gold) continue; let k = n; while (k > 1 && sgPotOf(i, k).c > S.gold) k--; return sgPotOf(i, k); } return { poor:1 }; }
function sgRestGo(h, R){ R.t = R.c; R.rt = 0; R.rs = 'sip'; R.rc = R.c; R.mon = R.mon.filter(m => m.die != null && R.c - m.die < 700); R.nxt = { w:S.siege.w, M:sgMons(S.siege, S.siege.w) }; const B = sgB(h); R.L = sgSip(h, B); R.off = 0; R.dir = 1; }
function sgSip1(h, R, i){ const M = maxHp(h); R.drink(i); const b = h.hp; h.hp = Math.min(1, h.hp + PV.h[i] / M); R.hp = h.hp; R.fx.push({ k:'heal', d:Math.round((h.hp - b) * M), me:1, y:SG_Y, dx:0, t0:R.c }); R.sipT = R.c; SFX('potion', { gap:200 }); }
function sgRest(h, R, dt){ const G = S.siege, a = R.c - R.rc, E = ENTX(), hx = sgHX(), go = s => { R.rs = s; R.rc = R.c; }; R.rt += dt;
  R.nxt.M.forEach((m, k) => { const [qx, qy] = sgQue(k); sgMove(m, hx + qx + 20, qy, 9, dt); });   // 下一波遠遠走過來
  if (R.rs === 'sip') { if (a < 800) return; if (R.L.length) { if (!R.sipT || R.c - R.sipT > 420) sgSip1(h, R, R.L.shift()); return; } if (a < 1300 || R.c - (R.sipT || 0) < 500) return;
    const o = G.rest ? sgOffer(h) : null; if (!o) { G.rest = 0; go('wait'); } else if (o.poor) { G.rest = 0; R.say = { x:hx, y:108, t:'錢不夠買藥水了', t0:R.c }; go('wait'); } else { const p = sgDoc(); R.doc = { x:E - 4, who:p }; go('come'); } return; }
  if (R.rs === 'come') { const x = hx - 22; R.doc.mv = 1; R.doc.x = Math.min(x, R.doc.x + 95 * dt); if (R.doc.x >= x) { R.doc.mv = 0; go('ask'); R.askT = 0; } return; }
  if (R.rs === 'ask') { if (!R.askT && a > 250) { R.askT = 1; sgBuyPop(h, R); } else if (R.askT && !R.pick && !$('mission').classList.contains('on')) R.pick = { n:0 };   /* 小窗被別的東西關掉：當作不買 */
    if (!R.pick) return; const p = R.pick; R.pick = null; G.rest = 0; R.give = p.n; R.gi = p.i; go(p.n ? 'give' : 'nod'); sgSave(1); return; }
  if (R.rs === 'give') { const gap = Math.max(110, Math.min(260, 2400 / Math.max(1, R.give + (R.gn || 0)))); if (R.give > 0) { if (!R.gvT || R.c - R.gvT > gap) { R.gvT = R.c; R.give--; R.gn = (R.gn || 0) + 1; (R.fly = R.fly || []).push(R.c); SFX('ui_pick', { gap:60 }); } return; }
    if (R.c - R.gvT < 500) return; R.gn = 0; const B = sgB(h); R.L = sgSip(h, B); go('sip2'); return; }
  if (R.rs === 'sip2') { if (R.L.length) { if (R.c - (R.sipT || 0) > 420) sgSip1(h, R, R.L.shift()); return; } go('nod'); return; }
  if (R.rs === 'nod') { if (a < 500) return; go('wait'); R.doc.back = 1; return; }
  if (R.doc) { R.doc.mv = 1; R.doc.x -= 95 * dt; if (R.doc.x < E - 6) R.doc = null; }
  if (R.rt >= SG_REST && a > 300) { R.doc = null; sgWave(h, R); } }
// 送藥水來的人：村裡的祭司；受傷、不在了就換公會的人；都不在才是診所的助手
const sgDoc = () => { const ok = n => n && n.alive && !n.gone && !((n.sick || 0) > dk()); const a = npc('priest'), b = npc('guild'); return ok(a) ? a : ok(b) ? b : F4_DOC; };
function sgBuyPop(h, R){ const o = sgOffer(h); if (!o || o.poor) { R.pick = { n:0 }; return; } const G = S.siege, full = o.n >= potLeft(h, 'h') || SG_POT.max && o.n >= SG_POT.max, hf = Math.floor(o.n / 2), b = hf > 0 && hf < o.n ? sgPotOf(o.i, hf) : null, im = matImgTag(potKey('h', o.i), 44);
  openPop(npW(npCd(`<div class="spt">${im}<span><b>還有 ${4 - G.w} 波</b><small>身上剩 ${potAll(h, 'h')} 瓶，滿了是 ${potMax(h, 'h')} 瓶</small></span></div>`) + `<div class="bp"><button class="go" data-sg="1"><b>${full ? '買滿' : '最多買'}，${PSZ[o.i]}瓶 ${o.n} 瓶</b><em>${IC('金幣', 1)}${fmt(o.c)}</em></button>${b ? `<button data-sg="2"><b>買 ${hf} 瓶</b><em>${IC('金幣', 1)}${fmt(b.c)}</em></button>` : ''}<button data-sg="0"><b>不買</b><em></em></button></div>`), '買藥水？', '', 1, 1);
  let done = 0; const X = $('popX'); if (X) X.style.display = 'none'; $('mBox').querySelectorAll('[data-sg]').forEach(q => q.onclick = e => { e.stopPropagation(); if (R.pick || R.rs !== 'ask' || done) return; done = 1; const k = +q.dataset.sg, p = k === 1 ? o : k === 2 ? b : null; if (X) X.style.display = ''; R.pick = { n:0 };
    if (p && S.gold >= p.c) { S.gold -= p.c; finAdd('pot', -p.c, `守村時買${PSZ[p.i]}瓶藥水 ${p.n} 瓶`); for (const z in p.use) if (p.use[z]) S.mat[herbKey(z)] = Math.max(0, herbHas(z) - p.use[z]); const f = PT[0][2 + p.i]; h[f] = (h[f] || 0) + p.n; R.pick = { n:p.n, i:p.i }; ev('', '防衛戰', `趕快買了${PSZ[p.i]}瓶藥水 ${p.n} 瓶（${fmt(p.c)} 金）`); } G.rest = 0; closeMission(); renderTop(); sgSave(1); }); }

// ---------- 收尾 ----------
function sgWon(R){ R.ph = 'win'; R.t = R.c; R.off = 0; R.dir = 1; S.siege.end = 1; R.mon = R.mon.filter(m => m.die != null && R.c - m.die < 700); sgSave(1); }
function sgLost(R, nd){ R.ph = 'down'; R.t = R.c; R.off = 0; R.dir = 1; const G = S.siege; G.end = 2; G.nd = nd ? 1 : 0; R.say = null; sgSave(1); }
const sgLoss = n => Math.round(Math.max(defLoss(), Math.round(Math.max(0, S.gold) * .12)) * SG_PAY(n));
function sgEndStep(h, R, G, dt, now, el, to){ const E = ENTX(), hx = sgHX();
  if (R.ph === 'win') { if (!R.brk && el > 500) { R.brk = 1; if (G.P.fence) { ffDust(E + 68, 139, 18, now, 1.6); ffShake(3, now); SFX('gate_hit', {}); } } if (el > 3000) to('box'); return; }
  // 守不住：傭兵、夥伴先退進大門，他蹲下，剩下的才衝進去 → 畫面暗 → 剩幾隻、賠多少 → 亮起來，怪從大門跑出去往右離開
  if (R.ph === 'down') { const A = R.mon.filter(m => m.die == null); if (el > 1500) A.forEach((m, k) => { m.ram = 0; m.to = null; if (el > 1500 + k * 130) { m.fl = -1; m.mv = 1; m.x -= (78 + k % 3 * 8) * dt; m.y += clamp(141 + k % 3 * 2 - m.y, -14 * dt, 14 * dt); } });
    if (el > 1500 && !R.brk) { R.brk = 1; if (G.P.fence) { ffDust(E + 68, 139, 18, now, 1.6); ffShake(3, now); SFX('gate_hit', {}); } } if (el > 1500 && A.every(m => m.x < E - 14) || el > 5600) to('dark'); return; }
  if (R.ph === 'dark') { if (!R.paid && el > 500) { R.paid = 1; sgPayLoss(h, G); } if (el > 3600) { const n = Math.min(7, sgLeft(G)); R.mon = G.W.flatMap((L, c) => L.filter(m => !m.x).map(o => ({ o, F:sgM1(G.z, c, o) }))).slice(0, n).map((m, k) => Object.assign(m, { x:E - 10 - k * 16, y:140 + k % 3 * 2, hs:[], at:[], a:1, seen:1, fl:1, mv:1 })); to('leave'); } return; }
  if (R.ph === 'leave') { R.mon.forEach(m => { m.x += 72 * dt; }); if (R.mon.every(m => m.x > E + 205)) { R.mon = []; to('box'); } return; }
  if (R.ph === 'box') { const b = G.box[0]; if (G.self || !b) { if (el > 500) sgDone(h, R, G); return; } if (R.bx == null) R.bx = hx; const d = b.x - R.bx; R.bl = d < 0; if (Math.abs(d) > 7) { R.bx += Math.sign(d) * Math.min(Math.abs(d), 62 * dt); R.bw = 0; return; } R.bw = (R.bw || 0) + dt; if (R.bw > .45) { R.bw = 0; G.box.shift(); giveChest(h, b.t, G.z, '在大門外'); SFX('ui_pick', {}); sgSave(1); } return; }
  // 他不在：大門外一段短的，怪衝、傭兵和村民擋、剩下的衝進去
  if (R.ph === 'self') { if (!R.M0) { R.M0 = 1; const all = G.W.flatMap((L, c) => L.map(o => ({ o, F:sgM1(G.z, c, o) }))), cut = Math.min(all.length, SG_SELF(G.P)), n = 9, kl = cut >= all.length ? n : Math.round(n * cut / all.length); G.W.forEach((L, c) => sgEmpty(G.z, c)); all.forEach((q, i) => { if (i < cut) q.o.x = 1; }); R.cut = cut; R.mon = Array.from({ length:n }, (_, i) => Object.assign({}, all[Math.min(all.length - 1, Math.floor(i * all.length / n))], { x:E + 150 + i * 15, y:134 + i % 3 * 5, hs:[], at:[], a:1, seen:1, mv:1, dd:i < kl ? 2600 + i * 430 : 0 })); G.end = cut >= all.length ? 1 : 2; sgSave(1); }
    R.mon.forEach((m, i) => { if (m.die != null) return; const x = E + 104 + i % 3 * 12 + Math.floor(i / 3) * 16; m.mv = m.x > x + 1; if (m.mv) m.x = Math.max(x, m.x - 64 * dt); else if (!m.bg || R.c - m.bg > 900) { m.bg = R.c + i * 70; m.at.push(R.c + i * 70); } if (m.dd && el > m.dd) { m.hs.push({ t:R.c }); m.F.hp = 0; m.die = R.c; R.mk = { t:R.c - 120, m, who:i % 2 }; R.vk = { t:R.c - 100, i:i % 3 }; ffDust(m.x + 4, m.y, 7, now); SFX('poof', { gap:40 }); } });
    if (el > 7000) { if (G.end === 1) to('win'); else { R.mon = R.mon.filter(m => m.die == null); to('down'); } } } }
function sgPayLoss(h, G){ if (G.pd) return; const n = sgLeft(G); G.left = n; G.loss = sgLoss(n); S.gold -= G.loss; finEv(-G.loss, '沒守住村子的損失'); SFX('gate_hit', {}); G.pd = 1; sgSave(1); renderTop(); }
// 整場結束：他打的那場照一件委託結算（完成牌、酬勞、受傷、名聲都走原本的）
function sgDone(h, R, G){ const won = G.end === 1, n = sgLeft(G), P = G.P; VRAID = null; h.alpha = G.self ? R.a0 : 1; sgRefill(G); S.siege = null; S.defPend = null; S.queue = S.queue.filter(x => !x.defW); S.defEnd = P.fence ? { wk:dk(), fence:1, broke:1 } : dk();
  if (G.self) { if (won) { S.npcs.forEach(x => { if (x.alive && !['rival', 'rival2'].includes(x.role)) x.aff = clamp(x.aff + 3, 0, 100); }); addFame(40); repAdd(5, '守住了村子'); ev('good', '防衛戰', `${sgNm(G.z)}的怪攻村，${h.name}${G.why}，${P.merc ? '傭兵和村民' : '村民'}守住了村子`); }
    else { repAdd(-6, '沒守住村子'); addFame(-40); const vs = S.npcs.filter(x => x.alive && !x.dark && !['rival', 'rival2'].includes(x.role)), v = vs.length ? pick(vs) : null; if (v) { v.sick = dk() + ri(2, 4); news('warn', `${v.name}在守村時受了傷`, true); } ev('bad', '防衛戰', `${sgNm(G.z)}的怪攻村，${h.name}${G.why}。剩 ${n} 隻衝進村子，賠了 ${fmt(G.loss || 0)} 金`); }
    V.cx = null; scnFade(); renderAll(); save(); return; }
  h.x = h.tx = sgHX(); h.y = h.ty = SG_Y; h.act = 'mission'; h.target = null; h.fighting = false; h.leg = null; h.sgRest = dk(); const inj = won ? null : G.nd ? 'heavy' : injByHp(h.hp);
  h.mission = { id:S.day * 100 + 88, z:0, cell:0, mz:G.z, sg:1, n:`大門外：擋住${sgNm(G.z)}的怪`, D:SG_D[clamp(G.z, 0, 5)][P.merc ? 2 : P.fence ? 1 : 0], days:1, reward:Math.round(qRew(0) * ZONES[0].gold * 40), defW:1, prep:P, kind:'offer', share:.1, comp:won ? G.comp : null, lv:{ done:1, q:[], fi:0 }, win:won ? 1 : 0, hg:Math.round(G.gold), sgN:n, sgLoss:G.loss || 0, res:{ light:inj === 'light', heavy:inj === 'heavy', nd:0, why:'hp', kills:sgN(G.W) - n, total:sgN(G.W) } };
  try { resolveMission(); } catch (e) { console.error(e); h.mission = null; } if (lifeOk(h) && h.act !== 'bed' && !(h.bedDays > 0) && !h.hw) setAct('rest'); popMark(); if (won) say(pick(['……守住了。大家都沒事吧？', '呼……總算擋下來了', '我說過，村子是我的家'])); renderAll(); save(); }
// 守完那天不再出門
{ const q0 = runQueue0; runQueue0 = function(){ const h = H(); if (h && (S.siege && !S.siege.self || h.sgRest === dk()) && !offline) { if (!['rest', 'post', 'bed', 'strike'].includes(h.act) && !h.hw) setAct('rest'); return true; } return q0.apply(this, arguments); }; }
{ const s0 = startHunt; startHunt = function(){ const h = H(); if (h && !offline && (S.siege && !S.siege.self || h.sgRest === dk())) { if (!['rest', 'bed', 'strike'].includes(h.act) && !h.hw) setAct('rest'); return; } return s0.apply(this, arguments); }; }

// ---------- 鏡頭、狀態那一行 ----------
const sgCam = R => { const z = Math.max(CAMZ, Math.max(1, SH / 270)); return camAt(R.ph === 'box' && R.bx != null ? clamp(R.bx, ENTX() + 96, sgHX() + 30) : ENTX() + 96, RY1 - 9, z); };
const sgTxt = (R, h) => { const G = S.siege, z = G ? sgNm(G.z) : ''; return R.ph === 'call' ? '聽到村民喊，往大門跑' : G && G.self ? `${G.why}，村子自己守` : R.ph === 'rest' ? `喘口氣，第 ${Math.min(4, G.w + 1)}／4 波要來了` : R.ph === 'win' ? '守住了村子' : ['down', 'dark', 'leave'].includes(R.ph) ? '沒有守住' : R.ph === 'box' ? '撿地上的寶箱' : `在大門外守村（第 ${Math.min(4, (G ? G.w : 0) + 1)}／4 波，剩 ${G ? sgLeft(G) : 0} 隻）`; };
{ const m0 = heroMap; heroMap = function(h){ return VRAID && VRAID.sg && VRAID.out && S && h === H() ? 'wild' : m0.apply(this, arguments); }; }
{ const d0 = defLive; defLive = function(){ return sgLive() || d0.apply(this, arguments); }; }

// ---------- 畫：村裡那段（raid.js rdDraw 叫） ----------
function sgVil0(R, h, now){ if (R.ph !== 'call') return; const g = VD.gate, el = R.c - R.t, run = el > 2200, x = Math.round(R.x), vx = Math.max(g - 74, Math.min(g - 8, x + 34 + (el < 1200 ? (1200 - el) / 28 : 0)));
  rdVil(1, vx, now, { moving:el < 1200, left:true, expr:'serious' }); if (el > 500 && el < 3600) { emoAt('驚訝', vx, V_WALK - 24, now); pxSay(vx, V_WALK - 32, '怪來了！'); }
  ctx.save(); ctx.globalAlpha = R.door ? Math.min(1, el / 500) : 1; drawSprite(ctx, h, x, V_WALK, false, now, { moving:run, left:run ? R.x > g : false, noEmo:true }); ctx.restore(); if (el > 1100 && el < 2400) emoAt('驚訝', x, V_WALK - 24, now); }

// ---------- 畫：大門外（map.js 叫 dfDraw 的時候，defgate.js 轉過來） ----------
const sgMed = () => akArt('q_med', 14, 11, r => { r(5, 0, 4, 2, '#8e5a30'); r(0, 2, 14, 9, '#f4f4f8'); r(0, 9, 14, 2, '#c0cbdc'); r(6, 3, 2, 6, '#e0483a'); r(4, 5, 6, 2, '#e0483a'); });
const sgBot = i => akArt('q_sgb' + i, 7, 9, r => { r(2, 0, 3, 2, '#b47c48'); r(2, 2, 3, 1, '#f4f4f8'); r(0, 3, 7, 6, ['#e8483a', '#d83a5a', '#c02a3a'][i]); r(1, 4, 2, 2, '#ffb0a0'); });
function sgMan(o, x, y, now, p = {}){ dfShadow(x, y, 7); drawSprite(ctx, o, Math.round(x), Math.round(y), false, now, Object.assign({ moving:false, noEmo:true }, p)); }
function sgFoe(m, R, now, hx){ const F = m.F, dead = m.die != null, up = rdFly(F), d = m.x < hx ? -1 : 1, K = F.hd ? 5 / 3 : 1, p = dead ? ffDeath(R.c - m.die, d, up) : ffHitPose(m.hs, R.c, d, !!F.hd); if (dead && !p) return; m.at = m.at.filter(q => R.c - q < 400);
  const at = m.at.find(q => R.c - q > -140 && R.c - q < 170), bg = m.bang != null && R.c - m.bang < 300 ? -ffPounce(R.c - m.bang - 140, -1) * 1 : 0, dx = p ? p.dx : at != null ? ffPounce(R.c - at, d) : bg, left = m.fl ? m.fl < 0 : m.ram ? false : d > 0, f = Math.floor(now / (m.mv ? 110 : 240) + F.i + (m.k || 0)) % 4;
  ctx.save(); ctx.globalAlpha *= p && p.a != null ? p.a : 1; const y = Math.round(m.y); if (F.hd) { ctx.fillStyle = 'rgba(242,193,78,.3)'; ctx.beginPath(); ctx.ellipse(m.x, y, 17, 5, 0, 0, 7); ctx.fill(); ctx.translate(m.x + dx, y); ctx.scale(K, K); ctx.translate(-m.x - dx, -y); } drawMonster(ctx, F.type, m.x + dx, y, p ? p.kind : 'idle', p ? p.f : f, !!F.hd, left, F.i, p && p.sq, p && p.lift); ctx.restore();
  if (!dead && F.hp < F.max && F.hp > 0) rdBar(m.x + dx, y - (F.hd ? 36 : 22) - (up ? 4 : 0), F.hd ? 20 : 14, F.hp / F.max, '#e84537'); }
function sgDraw(now){ const R = VRAID, G = S.siege, h = H(); if (!G || !h) return; const E = ENTX(), hx = sgHX(), P = G.P, el = R.c - R.t, L = [], put = (y, f) => L.push([y, f]), n = sgPal(G.comp), self = !!G.self, over = ['down', 'dark', 'leave', 'box'].includes(R.ph) && G.end === 2, won = R.ph === 'win' || R.ph === 'box' && G.end === 1;
  const st = R.brk || R.ph === 'box' || R.ph === 'dark' || R.ph === 'leave' ? 4 : Math.min(3, self ? (R.ph === 'self' ? Math.floor(el / 2200) : 3) : G.w), gone = over ? R.ph === 'down' ? Math.max(0, el - 200) * .055 : 999 : 0;
  const atk = (q, t0) => { const a = q ? R.c - q.t : -1; return a >= 0 && a < 480 ? { pose:['attack', Math.min(5, Math.floor(a / 80))] } : R.ph === 'wave' || R.ph === 'self' ? { pose:['attack', 0] } : { expr:won ? 'happy' : 'normal' }; }, hop = k => won && el > 500 ? Math.abs(Math.round(Math.sin(now / 130 + k) * 3)) : 0;
  const fa = R.ph === 'set' ? clamp(el / 500, 0, 1) : 1;
  if (P.fence) { put(133, () => { const sk = R.brk && el < 900 || R.mon.some(m => m.bang != null && R.c - m.bang < 260) ? Math.round(Math.sin(now / 30) * 1.2) : 0; dfShadow(E + DF_WALL, 133, 30); akPut(ctx, dfWall(st), E + DF_WALL + sk, 133); if (st === 4) { akPut(ctx, dfPlank(), E + DF_WALL + 14, 141); ctx.save(); ctx.translate(E + DF_WALL - 14, 143); ctx.rotate(.5); ctx.drawImage(dfPlank(), -9, -4); ctx.restore(); } });
    if (st < 4) put(141, () => { dfShadow(E + 78, 148, 14); akPut(ctx, dfSpike(), E + 82, 150); }); }
  const ally = (y, x, o, k, q) => { const g = gone ? x - gone : x, bk = gone > 0; if (g < E - 8) return; put(y, () => sgMan(o, g, y - hop(k), now, bk ? { moving:true, left:true } : q)); };
  if (P.merc) { ally(142, E + 42, DFM[1], 1, atk(R.mk && R.mk.who !== 1 ? R.mk : null)); ally(136, E + 80, DFM[0], 2, atk(R.mk && R.mk.who !== 0 ? R.mk : null)); }
  if (self) [0, 1, 2].forEach(i => ally(138 + i * 4, E + 94 + i * 9, RD_V[i], i, atk(R.vk && R.vk.i === i ? R.vk : null)));
  if (n) ally(146, E + 99, n, 3, atk(R.pal));
  // 他
  if (!self) { if (['wave'].includes(R.ph)) put(139, () => rdHero(h, R, now)); else { const k = R.ph === 'set' ? clamp(el / 1300, 0, 1) : 1, x = R.ph === 'box' && R.bx != null ? R.bx : E + 20 + (hx - E - 20) * k, mv = k < 1 || R.ph === 'box' && G.box.length > 0 && !(R.bw > 0), dn = over && R.ph !== 'box';
      put(139, () => sgMan(h, x, SG_Y - (won && R.ph === 'win' ? hop(0) : 0), now, dn ? { crouch:true, expr:'sad' } : R.ph === 'rest' ? { expr:h.hp < .5 ? 'sad' : 'normal', armed:true } : { moving:mv, left:!!(R.ph === 'box' && R.bl && mv), armed:R.ph === 'set', crouch:R.bw > 0, expr:won ? 'happy' : 'normal' })); } }
  R.mon.forEach(m => put(m.die != null ? m.y - .5 : m.y, () => sgFoe(m, R, now, hx))); if (R.ph === 'rest' && R.nxt) R.nxt.M.slice(0, 8).forEach(m => put(m.y, () => sgFoe(m, R, now, hx)));
  G.box.forEach((b, i) => put(140, () => { const im = chestImg(b.t, G.z), t = R.boxT && R.boxT[i], a = t ? clamp((now - t) / 600, 0, 1) : 1; if (!im || t && now < t) return; dfShadow(b.x, 143, 7); ctx.drawImage(im, b.x - 9, 126 - Math.round(Math.sin(a * Math.PI) * 14), 18, 18); }));
  if (R.doc) put(146, () => { const q = R.doc, nod = R.rs === 'nod' || R.rs === 'wait' && !q.back ? Math.round(Math.abs(Math.sin(now / 120))) : 0, l = !!q.back; sgMan(q.who, q.x, 146 + nod, now, { moving:!!q.mv, left:l, armF:'out' }); akHalf(sgMed(), q.x + (l ? -12 : 12), 147); });
  if (!self) rdFloor(R); const ga = ctx.globalAlpha; L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); ctx.globalAlpha = ga;
  // 弓手的箭、遞過去的藥水、飛過去的錢
  if (P.merc && R.mk && R.mk.who !== 1) { const k = (R.c - R.mk.t - 120) / 200; if (k > 0 && k < 1) { const x0 = E + 52; ctx.drawImage(dfArrow(), Math.round(x0 + (R.mk.m.x - x0) * k - 5), Math.round(130 + (R.mk.m.y - 9 - 130) * k - Math.sin(k * Math.PI) * 6)); } }
  if (R.fly) { R.fly = R.fly.filter(t => R.c - t < 380); R.fly.forEach(t => { const k = (R.c - t) / 380; akHalf(sgBot(R.gi || 0), hx - 12 + 12 * k, 134 - Math.sin(k * Math.PI) * 14); }); }
  ffDrawCoins({ x:rdX(R), y:SG_Y }, now);
  if (!self && ['wave', 'rest', 'set'].includes(R.ph)) { rdBar(rdX(R) + (rdF(R) && R.mx || 0), SG_Y - 31 - (rdF(R) && R.up || 0), 18, R.hp, R.hp > .4 ? '#6fcf6f' : '#e84537'); if (R.ph === 'rest') fxText(`藥水 ${potAll(h, 'h') - Math.max(0, R.rs === 'give' ? R.give : 0)}／${potMax(h, 'h')}`, hx, SG_Y - 36, '#fff7e0', fz(7)); }
  if (R.ph === 'wave' && R.ft < 1.4) { const q = R.mon.length; pxSay(E + 106, 92, `第 ${G.w + 1} 波，${q} 隻（共 4 波）`); }
  if (R.ph === 'self' && el < 2600) pxSay(E + 96, 108, '怪來了！大家擋住！');
  if (R.say && R.say.t && R.c - R.say.t0 < 2000) pxSay(R.say.x, R.say.y, R.say.t);
  if (R.ph === 'win' && el > 700) { pxSay(E + 84, 110, '守住了！'); if (!self) emoAt('開心', hx, SG_Y - 34, now); }
  if (R.ph === 'down' && el > 300 && el < 2200) pxSay(self ? E + 84 : hx, 108, self ? '擋不住了，快退！' : '撐不住了……'); }
// 守不住：畫面暗下來，寫剩幾隻、賠多少（夜色蓋完才畫）
function sgDark(){ const R = VRAID, G = S && S.siege; if (!R || !R.sg || !G || R.ph !== 'dark') return; const el = R.c - R.t, a = clamp(el / 450, 0, 1) * clamp((3600 - el) / 300 + .02, 0, 1); ctx.save(); ctx.fillStyle = `rgba(18,22,31,${a * .94})`; ctx.fillRect(-10, -10, 400, SH + 20); if (G.pd && el > 700) { const k = clamp((el - 700) / 250, 0, 1); ctx.globalAlpha = k * clamp((3600 - el) / 300, 0, 1); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; const w = (t, y, c, s) => { ctx.font = `900 ${s}px GenSen, sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = '#3f2631'; ctx.strokeText(t, 180, y); ctx.fillStyle = c; ctx.fillText(t, 180, y); }; w(`剩 ${G.left} 隻衝進村子`, SH / 2 - 14, '#fff7e0', 22); w(`賠 ${fmt(G.loss)} 金`, SH / 2 + 20, '#ff8a70', 26); } ctx.restore(); }
{ const d0 = drawBuyLayer; drawBuyLayer = function(){ const r = d0.apply(this, arguments); try { sgDark(); } catch (e) { if (!scnErr++) console.error(e); } return r; }; }

// ---------- 預告（月初、月結卡關掉後）、時間到了 ----------
const sgPw = (z, k) => pwN(SG_D[clamp(z, 0, 5)][k]);
const sgPrepOn = () => !!(S && S.defPrep && S.defPrep.z != null);
// 到日子了還沒開始：時鐘停住等（在舉牌子的照走，8 點才去）；等太久就先讓時間走，不卡住
let SG_W0 = 0, SG_WT = 0; const sgDue = () => !offline && sgPrepOn() && S.day >= S.defNext && !S.defPend && !S.siege && !(H() && H().jl), sgHold = () => { const h = S && H(); if (!h || offline || !lifeOk(h) || S.paused || VRAID) return false; const on = (sgDue() && !defTour() && S.defAsk == null || S.siege && h.act !== 'strike' || sgPrepOn() && S.defPrep.m < 2 && S.defPrep.at === dk()); const now = performance.now(); if (!on || now - SG_WT > 2000) SG_W0 = now; SG_WT = now; return on && now - SG_W0 < 25000; };
function sgWarn(h, z, old){ const n = sgN(sgWaves(z)); S.defNext = Math.max(S.defNext || 0, S.day + 1); S.defPrep = Object.assign({ m:0, z, n, gen:S.gen || 1, at:dk() }, old && { fence:old.fence, merc:old.merc, m:old.fence || old.merc ? 1 : 0 }); ev('warn', '預兆', `有人看到${sgNm(z)}的怪在集合，下個月可能會攻村`); }
function sgAskPrep(h){ const D = S.defPrep, z = D.z; ask('defPrep', `（有人看到${sgNm(z)}的怪在集合，下個月可能會攻村，一共 ${D.n} 隻。${h.name}現在戰力 ${pwN(power(h))}。要怎麼準備？）`, [`全力準備（${fmt(SG_COST[2])} 金，建議戰力 ${sgPw(z, 2)}）`, `只蓋柵欄（${fmt(SG_COST[1])} 金，建議戰力 ${sgPw(z, 1)}）`, `不準備（建議戰力 ${sgPw(z, 0)}）`], { back:1 }, 1); }
QH.defPrep = function(i){ const P = S.defPrep; if (!P) return; if (i === 0 && S.gold >= SG_COST[2]) { S.gold -= SG_COST[2]; finAdd('other', -SG_COST[2], '準備守村'); P.fence = 1; P.merc = 1; } else if (i === 1 && S.gold >= SG_COST[1]) { S.gold -= SG_COST[1]; finAdd('other', -SG_COST[1], '準備守村'); P.fence = 1; } P.m = 1; P.pd = dk(); };
// 找誰一起守：跟出發前「找人一起」同一張單子
let SG_PP = 0;
function sgAskPal(h){ const P = S.defPrep, L = S.npcs.filter(n => canComp(n)); if (!L.length) { P.m = 2; sgTip(h); return; } SG_PP = 1; const end = id => { if (!SG_PP) return; SG_PP = 0; P.comp = id || null; P.m = 2; closeMission(); if (id) ev('good', '防衛戰', `${npc(id).name}答應下個月一起守村${compCost(npc(id)) ? `（來的那天才收 ${fmt(compCost(npc(id)))} 金）` : ''}`); sgTip(h); renderAll(); save(); };
  openPop(npW(pgRo('data-sgp=""', pimg(h), `${esc(h.name)}自己守`, P.merc ? '還有傭兵幫忙' : '', '') + L.map(n => pgRo(`data-sgp="${n.id}"`, pimg(n), esc(n.name), compFights(n) ? `幫打 +${Math.round(n.pw * 100)}%` : esc(compBuffTxt(n)), `<u>${compCost(n) ? `傭金 ${fmt(compCost(n))}` : '不用錢'}</u>`)).join('') + npNt('怪真的來的那天才收錢')), '找誰一起守？', IC('兩個人', 2), 1, 1);
  const X = $('popX'); if (X) X.onclick = () => end(null); $('mission').onclick = e => { if (e.target.id === 'mission') end(null); };   /* 點外面關掉＝自己守 */ $('mBox').querySelectorAll('[data-sgp]').forEach(b => b.onclick = e => { e.stopPropagation(); end(b.dataset.sgp); }); }
// 一次只提醒一句
function sgTip(h){ const t = (h.pots || 0) > 0 && !(h.potM > 0 || h.potL > 0) && potMk('h', 1) ? `守村時帶大一點的藥水比較好，${h.name}身上都是小瓶` : S.sgTip ? '' : `攻村那個月讓${h.name}留在村子，把傷養好`; if (!S.sgTip) S.sgTip = 1; if (t) { sysSee(t); toast(t); } }
// life.js defenseTick 每個月初叫
function sgMonth(h){ if (offline) return; if (S.defNext == null) S.defNext = Math.max(S.day + ri(24, 36), 30); if (S.siege || S.defPend || S.defPrep || S.day < S.defNext - 1) return; const z = sgZone(); if (z < 0) { S.defNext = S.day + 2; return; } S.defNext = S.day + 1; sgWarn(h, z); }
// 他不在：村子自己守（原本的 defenseRun）
function sgSelf(h, why){ if (S.siege) return; sgMake(h, 1, why); }
// 他現在在哪、叫不叫得回來（defcall.js）；能守就開打
function sgCome(h){ if (!lifeOk(h)) return; if (h.mission && h.mission.lv && h.mission.lv.done) return;   /* 剛做完，先收工 */ if (defMisNo(h.mission) || h.gateGo != null) { sgSelf(h, h.gateGo != null ? '正在打守門，叫不回來' : defWhy(h)); return; }
  const z = S.defPrep.z, same = h.campOut ? h.campZ === z : h.mission ? h.mission.z === z && !defHome(h) : h.act === 'hunt' && h.zone === z && heroMapRaw(h) !== 'vil' || postIn(h) && postZ(h) === z;
  if (same && !h.hw && !(h.bedDays > 0)) { const C = h.campOut; if (C) campEnd(h); defBring(h); parkSay(); sysSee(`${h.name}跟著${sgNm(z)}的怪跑回村子了`); scnFade(); sgMake(h); return; }
  if (h.campOut && h.act !== 'bed' && !(h.bedDays > 0)) { if (campCall(h, `${sgNm(z)}的怪來攻村了`)) { sgMake(h); return; } const fee = campFee(h); if (S.gold >= fee) { S.defAsk = dk(); ask('campFetch', `（${sgNm(z)}的怪來攻村了！${h.name}在${CELL_N[h.campZ][h.campC || 0]}紮營，走回來來不及。要花 ${fmt(fee)} 金派人騎快馬去接他嗎？）`, [`派人去接（${fmt(fee)} 金）`, '讓村子自己守'], { fee, back:1 }, 1); return; } sgSelf(h, '在野外紮營趕不回來'); return; }
  if (defCall(h)) return; if (defAway(h)) { sgSelf(h, defWhy(h)); return; } defOwe0(h); sgMake(h); }
const defOwe0 = h => { if (h.mission) { defBring(h); parkSay(); } };
function sgTick(){ if (!S || offline || OFFP || !H() || performance.now() < 4000) return; const h = H(), P = S.defPrep; if (!lifeOk(h) || h.jl) return; if (SG_PP && !$('mission').classList.contains('on')) SG_PP = 0;   // 小卡被別的畫面收掉：等一下再問
  // 舊存檔：預告過、還沒記是哪一區的
  if (P && P.z == null) { const z = sgZone(); S.defPrep = null; if (z >= 0) { sgWarn(h, z, { fence:P.fence, merc:P.merc }); } else S.defNext = S.day + 2; return; }
  // 換了勇者：照新的人重算、重新預告，付過的準備算數，夥伴重選
  if (P && P.gen !== (S.gen || 1)) { const z = sgZone(); S.defPrep = null; S.qq = S.qq.filter(q => q.key !== 'defPrep'); if (S.q && S.q.key === 'defPrep') { S.q = null; renderReplies(); } if (z < 0) { S.defPrep = null; S.defPaid = { fence:P.fence, merc:P.merc }; S.defNext = S.day + 2; } else { S.defNext = S.day + 1; sgWarn(h, z, P); } return; }
  if (P && S.defPaid) { P.fence = P.fence || S.defPaid.fence; P.merc = P.merc || S.defPaid.merc; if ((P.fence || P.merc) && !P.m) P.m = 1; S.defPaid = null; }
  if (S.siege) { if (h.act === 'strike' || !sgFree(h)) return; sgGo(h); return; }
  if (P && P.m < 2) { if (!sgFree(h) || [S.q, ...(S.qq || [])].some(q => q && q.key === 'defPrep')) return; if (!P.m) sgAskPrep(h); else if (!SG_PP) sgAskPal(h); return; }
  if (!sgDue() || S.defAsk != null || ROADV) { return; } if (defTour()) { S.defWait = dk(); return; } S.defWait = null; if (!sgFree(h)) return; sgCome(h); renderAll(); if (S.siege && h.act !== 'strike' && sgFree(h)) sgGo(h); /* 馬上開演，中間不插別的問題 */ }
setInterval(() => { try { sgTick(); } catch (e) { console.error(e); } }, 300);
