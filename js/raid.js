// 勇者經紀人 · raid.js：半夜魔物闖村，真的打一場（開發者 12/15「闖村真的要打一場」；看草圖 docs/草圖/草圖_半夜魔物闖村_真的打.png 後說「可以」，打贏的獎勵選甲「現在的再加經驗和素材」）
//   原本：你選「去吧」就擲一次機率（他的戰力 ÷ 下一區的強度），訊息列一行字。改成：
//   ①警報：23 點多魔物在村口撞柵欄、村民提燈喊「魔物來了」，約 3 秒後才問你（問的那一頁會蓋住整個畫面）
//   ②去：他從他現在的地方（屋裡就從那棟的門口）衝出來跑到村口；魔物分 3 波從村口外走進來，他一隻一隻打：頭上血條、怪的血條、傷害數字
//     打的結果照野外、委託同一套算（fightSim，一波算一次：招式、魔力、閃、擋、旁邊的怪一起打、撤退線），畫面照算出來的結果演
//     怪：5 隻他能安全打那區的（弱、普通、偏強），最後帶頭的是下一區的「普通」怪（已經是最遠的區：那區最強的怪再強三成）
//       試算（12/15，每種 150 場）：跟原本「下一區」的成功率差不多——下一區戰力比 0.45 約一半、0.55 以上幾乎都贏但會掉不少血、0.3 以下打不贏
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
const rdZ = () => Math.min(topZ(), bestSafeZone() + 1), rdZs = () => bestSafeZone();
const rdRow = (z, t) => { const i = MON2[z].findIndex(r => r[1] === RD_TIER[t]); return i >= 0 ? i : t; };
const rdHid = h => h ? (h.id != null ? h.id : h.name) : null;
function rdFoe(z, t, el){ const i = rdRow(z, t), m = zMon(z, i), r = MON2[z][i];
  if (el === 2) { m.hp *= 1.3; m.atk *= 1.2; }
  if (isFr('mayor')) m.atk *= .9;   // 村民拿火把站在後面幫忙
  return Object.assign(m, { z, t, i, el:el ? 1 : 0, max:m.hp, exp:r[8] * MON_HPX * BAL_KX, type:el ? 'z' + z : 'z' + z + ambKey(z, t) }); }   // 帶頭的畫成那一區的精英怪樣子
function rdWaves(z){ const zs = rdZs(), p = () => { const x = Math.random(); return x < .45 ? 0 : x < .8 ? 1 : 2; }, lead = z > zs ? rdFoe(z, 1, 1) : rdFoe(z, 3, 2);
  return [[rdFoe(zs, p()), rdFoe(zs, p())], [rdFoe(zs, p()), rdFoe(zs, p())], [rdFoe(zs, p()), lead]]; }
// v22.06：闖村警報響時，突發事件演出正在演就先收掉（結果照補），闖村優先
const rdCanShow = h => !offline && !!h && heroMapRaw(h) === 'vil' && !heroHidden(h) && !(typeof TRIP !== 'undefined' && TRIP) && !(typeof LFE !== 'undefined' && LFE) && !['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act) && VD.gate != null && V.x != null;

// ---------- 整場一次算好（一波一次 fightSim，跟委託同一套；兩波之間喘口氣回一點血） ----------
function rdPlan(h){ const z = rdZ(), W = rdWaves(z), s = hStats(h), res = []; let hp = h.hp || 1, pots = potTot(h), mp = h.mpv != null ? h.mpv : maxMp(h), win = true, inj = null;
  for (const w of W) { const r = fightSim(h, s, w.map(F => Object.assign({}, F)), 40, hp, pots, rtLine(h, { mine:1 }), { mp });
    res.push({ hp0:hp, hp1:Math.max(0, r.hp), kills:r.kills, used:pots - r.pots, left:r.left || 0 }); pots = r.pots; if (r.mp != null) mp = r.mp;
    if (!r.cleared) { win = false; hp = Math.max(0, r.hp); inj = r.heavy || r.nd ? 'heavy' : r.light ? 'light' : null; break; }
    hp = Math.min(1, r.hp + .05); }
  return { z, W, res, win, inj, hp, used:potTot(h) - pots, mp, kills:res.reduce((a, r) => a + r.kills, 0) }; }
function rdOdds(h){ const key = Math.round(power(h)) + '|' + rdZ() + '|' + rdZs() + '|' + Math.round((h.hp || 1) * 10); if (RD_ODDS && RD_ODDS.key === key) return RD_ODDS.p;
  let w = 0; const N = 24; FS_DRY = {}; try { for (let n = 0; n < N; n++) if (rdPlan(h).win) w++; } finally { FS_DRY = 0; } RD_ODDS = { key, p:w / N }; return w / N; }
function rdPotUse(h, n){ if (typeof statPot === 'function') statPot('puH', Math.min(n, potTot(h))); for (let k = 0; k < n; k++) { if (h.pots > 0) h.pots--; else if (h.potM > 0) h.potM--; else if (h.potL > 0) h.potL--; } }
function rdKillOne(h, F, pos){ gainExp(F.exp * WK_Y * EXP_X); h.kills = (h.kills || 0) + 1; const a = JSON.stringify(h.mats || {});
  if (F.el) matKill(h, F.z, { i:F.i, head:1 }, pos); else if (chance(WK_Y)) matKill(h, F.z, { i:F.i }, pos);
  const b = h.mats || {}, o = JSON.parse(a); let n = 0; for (const k in b) n += Math.max(0, b[k] - (o[k] || 0)); return n; }
const rdFoes = P => P.W.flat();
// 還沒給的一次給完：剩下的怪的經驗素材、血、藥水、輸贏
function rdApply(h){ const L = S.raidLive; if (!L) return; S.raidLive = null; S.raidA = 0; if (!h || rdHid(h) !== L.hid || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const P = L.P, F = rdFoes(P); for (let k = L.done || 0; k < P.kills; k++) L.mats = (L.mats || 0) + rdKillOne(h, F[k], null);
  if (!VRAID) h.alpha = 1; else S.raidA = 1; h.hp = P.hp; rdPotUse(h, P.used); if (P.mp != null) h.mpv = P.mp;
  if (P.win) rdWin(h, P.kills, L.mats || 0); else rdLose(h, P.inj); }

// ---------- 結果（跟原本一樣，打贏另外加經驗和素材） ----------
function rdWin(h, kills, mats){ addFame(15); adj('mood', 12); remember('raid'); wishHook('hero'); if (dw(h, 'idealism')) adj('mood', 10); S.npcs.forEach(n => { if (n.role !== 'rival') affAdd(n.id, 8); });
  ev('good', '守住了', `${h.name}在村口擋下三波魔物，村民們都來道謝（打倒 ${kills} 隻${mats ? `、撿到素材 ${mats} 個` : ''}）`); logLife('擊退闖進村子的魔物'); }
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
  const P = rdPlan(h); S.raidLive = { P, done:0, mats:0, hid:rdHid(h) };
  if (!show) { rdApply(h); return; }
  const f = rdFrom(); h.alpha = 0; S.raidA = 1; VRAID = rdNew({ ph:'run', x:f.x, door:f.door, hp:h.hp || 1, w:0, kills:0, mats:0 }); };
function rdNew(o){ return Object.assign({ c:0, t:0, fx:[], zs:rdZs() }, o); }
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
  const hr = hourOf(); if (hr < 9 || hr >= 18 || S.q || S.agOut || (S.bq && S.bq.open) || (S.qq || []).some(q => q.key === 'donate')) return;
  if ((typeof TS !== 'undefined' && TS) || (typeof LFE !== 'undefined' && LFE) || (typeof DR !== 'undefined' && DR) || (typeof MEET !== 'undefined' && MEET.q && !MEET.done) || $('evp').classList.contains('on') || $('mission').classList.contains('on') || uiHold()) return;   // 別的演出、大事頁、你出門時先等
  const R = RD_FIX[F.k]; S.raidFix = null;
  ask('donate', `（村長${my.name}慢慢走進事務所：「魔物闖村把${R.n}弄壞了……村裡沒錢修。事務所……能不能出個 ${fmt(R.g)} 金啊……不然只能等大家慢慢湊了……」）`, [`出 ${fmt(R.g)} 金`, `出一半（${fmt(Math.round(R.g / 2))} 金）`, '婉拒'], { id:my.id, g:R.g, fix:F.k, at:F.at }, 2); }
{ const d0 = QH.donate; QH.donate = function(i, d){ const g0 = S.gold, r = d0.apply(this, arguments); try { if (d && d.fix) { const M = S.raidMark, R = RD_FIX[d.fix], paid = g0 - S.gold;
    const w = paid >= d.g ? R.w[0] : paid > 0 ? R.w[1] : R.w[2]; if (M && M.k === d.fix && M.at === d.at) M.until = Math.min(M.until, dk() + w);   // v22.08 檢查員：從問的那週起算
    const left = M && M.k === d.fix ? Math.max(1, M.until - dk()) : w;
    if (paid > 0) ev('good', '修繕', `${R.n}用事務所捐的錢修，${left === 1 ? '下週' : `${left} 週內`}就會修好`); else ev('warn', '修繕', `村民說只能慢慢湊錢修${R.n}，大概還要 ${left} 週`); } } catch (e) { console.error(e); } return r; }; }
setInterval(() => { try { rdPend(); rdFixAsk(); } catch (e) { console.error(e); } }, 1000);

// ---------- 演出：照算好的結果排每一次交手 ----------
function rdScript(k){ const P = S.raidLive && S.raidLive.P; if (!P || !P.res[k]) return null; const r = P.res[k], W = P.W[k], h = H(), s = hStats(h), q = [];
  const n = W.length, kills = r.kills, last = kills < n ? kills : -1;   // last：打不贏的那一隻
  W.forEach((F, j) => { if (j > kills || (j === kills && last < 0)) return; const per = Math.max(1, s.atk * (1 - F.df) * 1.6), m = Math.max(1, Math.min(5, Math.ceil(F.max / per))), tot = j < kills ? F.max : F.max * (1 - (r.left || 0)) * .999;
    const ws = Array.from({ length:j === last ? 3 : m }, () => rand(.7, 1.3)), sw = ws.reduce((a, b) => a + b, 0); ws.forEach((w, x) => q.push({ j, d:tot * w / sw, kill:j < kills && x === ws.length - 1 })); });
  const N = q.length, drop = Math.max(0, r.hp0 - r.hp1), hw = q.map(() => Math.random() < .3 ? 0 : rand(.5, 1.5)), hs = hw.reduce((a, b) => a + b, 0) || 1;
  q.forEach((e, x) => { e.hp = drop * hw[x] / hs; e.pot = r.used > 0 && x === Math.floor(N / 2); });
  return { q, x:0, down:last >= 0 && k === P.res.length - 1 && !P.win }; }
const RD_HX = () => VD.gate - 16;   // 他守的位置
const rdRun = () => !S.paused && !S.q && !uiHold() && !$('evp').classList.contains('on') && !$('mission').classList.contains('on');   // 問你問題、開選單、大事頁時演出也停
function rdTick(){ const R = VRAID, now = performance.now(), dt = Math.min(.1, (now - (VRAID_LT || now)) / 1000); VRAID_LT = now; if (!R || !S) return;
  const h = H(); if (!h || offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) { VRAID = null; if (h) h.alpha = 1; S.raidA = 0; S.raidLive = null; return; }
  if (R.ph === 'alarm') { R.c += dt * 1000; if (!R.asked && R.c > 3200) { R.asked = 1; const f = R.f0; R.f0 = null; f(R.h); if (!S.q) VRAID = null; } else if (R.asked && !S.q) VRAID = null; return; }   // 問完沒去（例如晚點再回答）：警報收起來
  if (!rdRun()) return; R.c += dt * 1000; const el = R.c - R.t, step = (ph, k) => { R.ph = ph; R.t = R.c; if (k) Object.assign(R, k); };
  R.fx = R.fx.filter(f => R.c - f.t0 < 1100);
  if (R.ph === 'hide') { if (el > 9000) { VRAID = null; S.raidA = 0; if (!heroHidden(h)) h.alpha = 1; } return; }
  if (R.ph === 'win' || R.ph === 'down') { if (R.ph === 'down') R.mon.forEach(m => { if (m.F.hp > 0 && el > 1500) { m.x += 26 * dt; m.a = Math.max(0, m.a - dt * .6); } }); if (el > 5200) rdEnd(h, R.ph === 'win'); return; }
  const L = S.raidLive; if (!L) { VRAID = null; h.alpha = 1; S.raidA = 0; return; }   // 已經結算掉了（例如切出去很久）
  const P = L.P, hx = RD_HX(), wave = k => P.W[k].map((F, j) => ({ F:Object.assign({}, F, { hp:F.max }), x:VD.gate + 54 + j * 14, a:0 }));
  if (R.ph === 'run') { if (R.v == null) R.v = Math.max(62, Math.abs(hx - R.x) / 5); R.x += Math.sign(hx - R.x) * Math.min(Math.abs(hx - R.x), R.v * dt);   // 跑過去最多約 5 秒
    if (Math.abs(R.x - hx) < .5 && el > 600) step('come', { mon:wave(0), sc:rdScript(0) }); return; }
  if (R.ph === 'come') { let ok = true; R.mon.forEach((m, k) => { const to = hx + 20 + k * 16; m.x = Math.max(to, m.x - 34 * dt); m.a = Math.min(1, m.a + dt * 2); if (m.x > to + .5) ok = false; });
    if (ok) step('fight', { nx:R.c + 300 }); return; }
  if (R.ph === 'fight') { if (R.c < R.nx) return; const sc = R.sc, e = sc && sc.q[sc.x];
    if (!e) { if (sc && sc.down) { rdApply(h); step('down'); return; } R.w++; if (R.w >= P.res.length) { rdApply(h); step('win'); return; }
      R.hp = Math.min(1, R.hp + .05); step('rest'); return; }
    sc.x++; const m = R.mon[e.j]; R.at = R.c; m.F.hp = Math.max(0, m.F.hp - e.d); R.fx.push({ t:'-' + Math.max(1, Math.round(e.d)), x:m.x, y:V_WALK - 26, col:'#fff', t0:R.c });
    if (e.hp > 0) { R.mat = R.c + 250; R.hp = Math.max(0, R.hp - e.hp); R.fx.push({ t:'-' + Math.max(1, Math.round(e.hp * maxHp(h))), x:hx, y:V_WALK - 34, col:'#ff7060', t0:R.c + 250 }); }
    if (e.pot) R.fx.push({ t:'喝藥水', x:hx, y:V_WALK - 44, col:'#a0e0ff', t0:R.c + 500 });
    if (e.kill) { m.F.hp = 0; m.die = R.c; if (L.done < P.kills) { const F = rdFoes(P)[L.done]; L.done++; const n = rdKillOne(h, F, { x:m.x, y:V_WALK - 8 }); L.mats += n; R.mats += n; R.kills++; } }
    R.nx = R.c + (e.kill ? 1000 : 850); return; }
  if (R.ph === 'rest') { if (el > 1800) step('come', { mon:wave(R.w), sc:rdScript(R.w) }); return; }
}
function rdEnd(h, won){ VRAID = null; h.alpha = 1; S.raidA = 0;
  if (!won && h.act === 'bed') return;   // 打輸受傷：受傷那套已經送他去診所
  if (typeof trReset === 'function') trReset(RD_HX()); h.act = 'idle';
  if (won) say(pick(['……守住了。大家都沒事吧？', '呼……總算擋下來了', '我說過，村子是我的家'])); }
// 時鐘：演的時候停住（半夜，村子裡沒別人在走）；切出去又回來時，只有真的要補算（隔了一輪以上）才把演出收掉
{ const hook = () => { if (typeof slowMul !== 'function' || slowMul.raid) return false;
    if (typeof tfSlowHook === 'function' && !slowMul.tf) return false; if (typeof tf2SlowHook === 'function' && !slowMul.tf2) return false; if (typeof trTick === 'function' && !slowMul.trip) return false;
    const s0 = slowMul; slowMul = function(){ const r = s0(); try { rdTick(); if (VRAID) return 0; } catch (e) { console.error(e); } return r; };
    slowMul.tf = s0.tf; slowMul.tf2 = s0.tf2; slowMul.trip = s0.trip; slowMul.raid = 1; return true; };
  const cu = () => { if (typeof catchUp !== 'function' || catchUp.raid) return false; const c0 = catchUp; catchUp = function(base){ try { const now = tNow(), mins = (now - (base ?? S.lastSave ?? now)) / 60000;
      if (mins >= OFF_MIN_PER_DAY / WK) { const R = VRAID; VRAID = null; if (R && R.f0) R.f0(R.h); rdPend(); } } catch (e) { console.error(e); } return c0.apply(this, arguments); };
    catchUp.raid = 1; catchUp.trip = c0.trip; return true; };
  let a = hook(), b = cu(); if (!a || !b) { const iv = setInterval(() => { a = a || hook(); b = b || cu(); if (a && b) clearInterval(iv); }, 200); } }
// 大事頁的提示：改成用同一套試打幾次估（原本是擲機率的公式）
if (typeof HINT !== 'undefined' && HINT.raid) { const h0 = HINT.raid; HINT.raid = function(d, h){ try { const p = Math.round(rdOdds(h) * 100); return [['可能受傷，守住了會很有名', '村子可能有人遇害'], [`難度：${p >= 85 ? '簡單' : p >= 60 ? '普通' : p >= 35 ? '困難' : '地獄'}，打輸會受傷`, '三成五機率有村民遇害']]; } catch (e) { return h0(d, h); } }; }

// ---------- 鏡頭、左上那格 ----------
{ const w0 = worldCam; worldCam = function(h, hm, now){ const R = VRAID; if (!R || h !== H() || V.pan != null) return w0(h, hm, now);
  CAMLOCK = true; V.cx = null; const z = Math.max(360 / 160, SH / (VH - VTOP)), y = V_WALK + VOFF[0];
  if (R.ph === 'run') return [Math.max(R.x, RD_HX() - 60), y, z];
  if (R.ph === 'hide') return [R.x, y, z];
  return [VD.gate + (R.ph === 'alarm' ? 14 : 0), y, z]; }; }
{ const c0 = pipCtx; pipCtx = function(h){ if (VRAID && h === H()) return null; return c0(h); }; }   // 演的時候不開屋裡那格（會蓋住整個畫面）
{ const l0 = legTxt; legTxt = function(h){ const R = VRAID; if (R && h === H() && R.ph !== 'alarm') {
  if (R.ph === 'hide') return '躲在屋裡，從窗戶偷看'; if (R.ph === 'run') return '聽到村口的聲音，衝了出去'; if (R.ph === 'win') return '守住了村子'; if (R.ph === 'down') return '被魔物打倒了';
  return `在村口守村（第 ${Math.min(3, R.w + 1)}／3 波）`; } return l0(h); }; }

// ---------- 畫 ----------
function rdGlow(x, y, r, a){ ctx.fillStyle = `rgba(255,190,90,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function rdTorch(x, y, now){ const f = .2 + .06 * Math.sin(now / 120 + x); rdGlow(x, y - 14, 18, f); pR2(x - 1, y - 15, 3, 10, '#3b2a20'); pR2(x, y - 14, 1, 8, '#7a5a32'); pR2(x - 1, y - 18, 3, 3, '#ffb040'); pR2(x, y - 19, 1, 1, '#fff0a0'); }
function rdBar(x, y, w, p, col){ pR2(x - w / 2 - 1, y - 1, w + 2, 4, '#1a1420'); pR2(x - w / 2, y, w, 2, '#3a2a30'); pR2(x - w / 2, y, Math.max(0, Math.round(w * p)), 2, col); }
function rdFence(x, broken, now, shake){ const s = shake ? Math.round(Math.sin(now / 40)) : 0;   // 村口柵欄（兩格粗的深色外框）
  for (let i = 0; i < 4; i++) { const px = x + i * 4 + s; if (broken && (i === 1 || i === 2)) { pR2(px - 1, V_WALK - 5, 4, 6, '#3b2a20'); pR2(px, V_WALK - 4, 2, 4, '#a07a48'); continue; } pR2(px - 1, V_WALK - 14, 4, 15, '#3b2a20'); pR2(px, V_WALK - 13, 2, 13, '#a07a48'); }
  if (!broken) { pR2(x - 1 + s, V_WALK - 11, 16, 3, '#3b2a20'); pR2(x + s, V_WALK - 10, 14, 1, '#c09a60'); } else { pR2(x + 6, V_WALK - 1, 8, 2, '#3b2a20'); pR2(x + 7, V_WALK - 1, 6, 1, '#8a6a40'); } }
function rdStall(x, broken){ if (!broken) { pR2(x - 1, V_WALK - 12, 18, 13, '#3b2a20'); pR2(x, V_WALK - 11, 16, 11, '#a87a48'); pR2(x, V_WALK - 14, 16, 3, '#e84537'); return; }
  pR2(x - 1, V_WALK - 5, 20, 6, '#3b2a20'); pR2(x, V_WALK - 4, 8, 4, '#a87a48'); pR2(x + 9, V_WALK - 3, 9, 3, '#8a6a40'); pR2(x + 4, V_WALK - 1, 3, 2, '#f2c14e'); pR2(x + 14, V_WALK - 2, 3, 2, '#6fcf6f'); pR2(x + 2, V_WALK - 6, 14, 2, '#e84537'); }
function rdMon(m, now, R){ const F = m.F, dead = m.die != null, k = dead ? Math.min(1, (R.c - m.die) / 600) : 0; if (k >= 1 || m.a <= 0) return;
  const front = R.mon.find(o => o.F.hp > 0) === m, atk = front && R.mat != null && R.c > R.mat && R.c - R.mat < 360, hit = R.at != null && R.c - R.at < 200 && (front || m.die === R.at);
  ctx.save(); ctx.globalAlpha = m.a * (1 - k); drawMonster(ctx, F.type, m.x + (hit ? 2 : 0), V_WALK, atk ? 'attack' : 'idle', Math.floor(now / (atk ? 120 : 260)) % (atk ? 3 : 4), !!F.el, true, F.i, dead ? 1 - k * .6 : 1); ctx.restore();
  if (!dead && m.a > .8 && (F.hp < F.max || front)) rdBar(m.x, V_WALK - (F.el ? 30 : 22), F.el ? 18 : 14, F.hp / F.max, '#e84537'); }
function rdVil(i, x, now, o = {}){ drawSprite(ctx, RD_V[i % RD_V.length], Math.round(x), V_WALK, false, now, Object.assign({ moving:false, left:false, noEmo:true }, o)); }
function rdDraw(now){ const R = VRAID, h = S && H(), M = S && S.raidMark;
  if (M && dk() < M.until && VD.gate != null) { if (M.k === 'fence' && !(R && R.ph !== 'alarm' && R.ph !== 'hide')) rdFence(VD.gate + 6, true, now, 0); if (M.k === 'stall' && !(R && R.ph === 'hide')) rdStall(M.x, true); }
  if (!R || !h || offline) return; const el = R.c - R.t, g = VD.gate, hx = RD_HX(), zs = R.zs;
  if (R.ph === 'alarm') { rdFence(g + 6, false, now, 1); rdTorch(g - 8, V_WALK, now); [0, 1, 2].forEach(k => drawMonster(ctx, 'z' + zs + ambKey(zs, k), g + 30 + k * 16, V_WALK, k ? 'idle' : 'attack', Math.floor(now / (k ? 260 : 180)) % (k ? 4 : 3), false, true, k));
    rdVil(0, g - 20, now); emoAt('驚訝', g - 20, V_WALK - 24, now); pxSay(g - 20, V_WALK - 32, '魔物來了！快關門！'); return; }
  if (R.ph === 'hide') { const x = R.x, k = Math.min(1, el / 3000), mx = x + 90 - k * 66, smash = el > 3000 && el < 6000, gone = el > 6000 ? Math.min(1, (el - 6000) / 2500) : 0;
    rdStall(x, el > 3400); ctx.save(); ctx.globalAlpha = Math.min(1, el / 800) * (1 - gone); drawMonster(ctx, 'z' + zs + ambKey(zs, 1), mx + gone * 60, V_WALK, smash ? 'attack' : 'idle', Math.floor(now / (smash ? 120 : 260)) % (smash ? 3 : 4), false, !gone, 2);
    drawMonster(ctx, 'z' + zs + ambKey(zs, 0), mx + 18 + gone * 60, V_WALK, 'idle', Math.floor(now / 260) % 4, false, !gone, 1); ctx.restore();
    if (el < 4000) { rdVil(2, x - 20 - el / 60, now, { moving:true, left:true }); emoAt('驚訝', x - 20 - el / 60, V_WALK - 24, now); }
    pxSay(x - 28, V_WALK - 30, `（${h.name}躲在屋裡，從窗戶偷看）`); return; }
  // 去守村
  const fr = isFr('mayor'), torch = R.ph !== 'run';
  rdFence(g + 6, R.ph !== 'run' && !(R.ph === 'come' && R.w === 0 && el < 600), now, R.ph === 'run');
  if (torch && fr) { rdVil(0, hx - 30, now); rdTorch(hx - 24, V_WALK, now); drawSprite(ctx, RD_MAYOR, hx - 44, V_WALK, false, now, { moving:false, left:false, noEmo:true }); rdTorch(hx - 38, V_WALK, now); if (R.w === 2 && R.ph === 'come') pxSay(hx - 44, V_WALK - 32, '大家拿火把照亮村口！'); }
  else if (torch) rdTorch(hx - 26, V_WALK, now);
  (R.mon || []).forEach(m => rdMon(m, now, R));
  if (R.ph === 'run') { ctx.save(); ctx.globalAlpha = R.door ? Math.min(1, el / 400) : 1; drawSprite(ctx, h, Math.round(R.x), V_WALK, false, now, { moving:true, left:R.x > hx, noEmo:true }); ctx.restore(); emoAt('驚訝', R.x, V_WALK - 24, now); if (el < 2400) pxSay(R.x, V_WALK - 32, '我去幫忙守村！'); return; }
  if (R.ph === 'down') { const k = Math.min(1, el / 1500); drawSprite(ctx, h, hx, V_WALK, true, now, { moving:false, noEmo:true, expr:'sick' });
    const vx = hx - 60 + k * 48; rdVil(3, vx, now, { moving:k < 1, crouch:k >= 1 }); rdVil(1, vx - 12, now, { moving:k < 1 }); rdTorch(vx - 6, V_WALK, now); if (k >= 1) pxSay(vx, V_WALK - 30, '快！抬去診所！'); return; }
  const atkT = R.at != null && R.c - R.at < 420 ? now - (R.c - R.at) : undefined;
  drawSprite(ctx, h, hx, V_WALK, false, now, { moving:false, left:false, atkT, noEmo:true, expr:R.ph === 'win' ? 'happy' : undefined }); rdBar(hx, V_WALK - 30, 18, R.hp, R.hp > .4 ? '#6fcf6f' : '#e84537');
  if (R.ph === 'rest' || (R.ph === 'come' && el < 1500)) pxSay(g + 12, V_WALK - 34, R.w ? (R.w === 2 ? '最後一波！帶頭的是大隻的' : `第 ${R.w + 1} 波來了！`) : '第 1 波（共 3 波）');
  if (R.ph === 'win') { const k = Math.min(1, el / 1600); [[-30, 0], [-46, 1], [16, 2], [30, 3]].forEach(([d, i]) => { const x = hx + d + (d < 0 ? -1 : 1) * (1 - k) * 50; ctx.save(); ctx.globalAlpha = k; rdVil(i, x, now, { moving:k < 1, left:d > 0 }); rdTorch(x + (d > 0 ? -5 : 5), V_WALK, now); ctx.restore(); });
    emoAt('開心', hx, V_WALK - 34, now); if (k >= 1) { pxSay(hx - 30, V_WALK - 32, '守住了！'); fxText(`名聲 +15${R.mats ? `　素材 ×${R.mats}` : ''}`, hx, V_WALK - 44 - Math.min(6, (el - 1600) / 200), '#ffd860', fz(8)); } }
  R.fx.forEach(f => { const a = R.c - f.t0; if (a < 0) return; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - a / 1100); fxText(f.t, f.x, f.y - a / 90, f.col, fz(8)); ctx.restore(); });
}
{ const v0 = drawVilGuests; drawVilGuests = function(now){ v0(now); try { rdDraw(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 難度四個字上色（開發者 12/15「簡單 普通 困難 地獄」）：跟委託的難度同一套顏色——簡單綠、普通金、困難紅，地獄深紫
const RD_DC = { 簡單:'#2f7a3a', 普通:'#b8860b', 困難:'#b03a30', 地獄:'#5a1a6a' };
{ const ep = $('evp'); if (ep && typeof MutationObserver !== 'undefined') new MutationObserver(() => { ep.querySelectorAll('small').forEach(el => { if (el.dataset.rdc) return; const m = /^難度：(簡單|普通|困難|地獄)/.exec(el.textContent); if (!m) return;
  el.dataset.rdc = 1; el.innerHTML = el.innerHTML.replace(m[1], `<b style="color:${RD_DC[m[1]]}">${m[1]}</b>`); }); }).observe(ep, { childList:true, subtree:true }); }
