// §D2-本 §D2 §B1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · skillbook.js：招式書（方絢 12/31 第三批）。八條路 × 四招、轉職前的四招，花多少、隔幾秒、多痛、什麼時候放，全部只寫在這裡
//   五種戰鬥（野外和守門、看著打的委託、一次算完的委託和勝率、副本、半夜闖村）都問同一個地方「他這一下放什麼」，自己只負責扣血和演出：
//     sbTurn 他出手一次；sbVal 這一下多痛；sbHold 這隻怪這次能不能打他；sbIn 他挨這一下剩多痛；sbEnd 出手完回的血；sbTick 時間過去（冷卻、持續、怒氣）
//   時間一律記「還剩幾秒」（遊戲裡的秒，平常速度就是現實的秒），不記現在幾點：加速跟著快、暫停跟著停、關掉再開接著算
'use strict';
// of 誰會（大類或分支）、at 第幾次轉職學到（0＝轉職前）、mp 魔力、rg 怒氣、cd 冷卻幾秒、g 掃一群的、big 大招、t 停住或持續幾秒、m 幾倍、n 多幾下、d 說明
const SB = {
  重擊:{ of:'warrior', at:0, mp:5, cd:5, m:2, d:'傷害 ×2' }, 三連射:{ of:'archer', at:0, mp:5, cd:5, n:2, d:'多射 2 箭' },
  火球:{ of:'mage', at:0, mp:5, cd:5, m:1.5, d:'先放一發，傷害 ×1.5' }, 偷襲:{ of:'thief', at:0, mp:5, cd:5, d:'一定爆擊' },
  怒氣:{ of:'sword', at:1, no:1, d:'被打、打中怪都會累積，越高打得越痛，滿的時候攻擊 +30%。不用魔力，喝藥水也不會消失' },
  旋風斬:{ of:'sword', at:2, rg:30, g:1, n:2, d:'花怒氣 30。邊轉邊掃，正在打的多挨 2 下，旁邊的受一半' },
  捨命一擊:{ of:'sword', at:3, self:.15, cd:20, m:2.5, d:'扣自己 15% 血，傷害 ×2.5。會倒下時不放' },
  無雙:{ of:'sword', at:4, rg:50, g:1, big:1, m:.8, d:'怒氣全部用光（至少 50），砍 3 到 6 下，每下八成，旁邊的受一半' },
  鐵壁:{ of:'knight', at:1, mp:8, cd:8, t:3, d:'舉盾 3 秒不揮劍，擋住的機會 +40%，誰打他撞誰' },
  怒吼:{ of:'knight', at:2, mp:12, cd:12, t:5, g:1, d:'整群圍過來，5 秒內打人輕三成' },
  逆守之刃:{ of:'knight', at:3, mp:10, cd:12, g:1, m:3, d:'擋下多少傷害就加多少，最多平常一劍的 3 倍，橫掃整群' },
  神聖守護:{ of:'knight', at:4, no:1, d:'一個月一次，快倒下時剩 1 滴血、震開整群，接著 3 下不受傷' },
  鷹眼:{ of:'hunter', at:1, no:1, d:'每 1 秒沒被打，攻速 +5%，最多 +30%；被打一下少 10%' },
  箭雨:{ of:'hunter', at:2, mp:8, cd:6, g:1, n:2, d:'正在打的多挨 2 箭，旁邊的受一半' },
  獵鷹:{ of:'hunter', at:3, mp:10, cd:12, t:3, d:'老鷹纏住跑最快的那隻 3 秒' },
  暴風箭雨:{ of:'hunter', at:4, mp:20, cd:45, g:1, big:1, n:4, t:3, d:'箭落 3 秒，正在打的挨 4 箭，旁邊的受一半；這段時間不能動' },
  瞄準:{ of:'xbow', at:1, mp:8, cd:5, t:1, d:'瞄 1 秒，一定爆擊；被打一下多瞄 0.3 秒' },
  貫穿箭:{ of:'xbow', at:2, mp:10, cd:6, g:1, m:1, d:'射穿整排，第一隻全傷，後面的受一半' },
  破甲箭:{ of:'xbow', at:3, no:1, d:'不管怪的防禦，爆擊機會 +10%' },
  致命一箭:{ of:'xbow', at:4, mp:20, cd:45, big:1, m:4, t:2.5, d:'瞄 2.5 秒，傷害 ×4' },
  冰凍:{ of:'fire', at:1, mp:8, cd:8, t:3, d:'凍住一隻 3 秒' },
  爆炎:{ of:'fire', at:2, mp:10, cd:6, g:1, m:2, d:'傷害 ×2，凍住的怪再多五成，旁邊的受一半' },
  冰霜地面:{ of:'fire', at:3, mp:12, cd:15, t:5, g:1, d:'整群跑慢一半，5 秒' },
  隕石:{ of:'fire', at:4, mp:25, cd:45, g:1, big:1, m:4, t:2.5, d:'念 2.5 秒，傷害 ×4，旁邊的受一半' },
  聖光:{ of:'priest', at:1, mp:10, cd:6, g:1, m:1.5, heal:.05, d:'傷害 ×1.5，旁邊的受一半；照到一隻補 5% 血' },
  治癒:{ of:'priest', at:2, mp:8, cd:20, t:1, heal:.25, d:'停 1 秒，補 25% 血' },
  淨化光圈:{ of:'priest', at:3, mp:12, cd:20, t:6, g:1, heal:.03, m:.25, d:'6 秒，每秒補 3% 血，圈裡的怪一直受傷' },
  復活:{ of:'priest', at:4, no:1, d:'一個月一次，倒下時剩三成血站起來，震開整群' },
  影分身:{ of:'assassin', at:1, mp:8, cd:12, t:4, d:'一半的怪跑去打影子，4 秒；單隻強敵只騙 1.5 秒' },
  飛鏢亂舞:{ of:'assassin', at:2, mp:10, cd:6, g:1, m:2, d:'射向整群，傷害 ×2，旁邊的受一半' },
  背刺:{ of:'assassin', at:3, mp:12, cd:8, d:'一定爆擊' },
  影殺:{ of:'assassin', at:4, mp:20, cd:45, g:1, big:1, m:1.5, d:'穿過整群，傷害 ×1.5，旁邊的受一半；剩兩成血以下的直接倒下。對守門、魔王無效' },
  煙霧彈:{ of:'rogue', at:1, mp:8, cd:12, t:4, d:'閃避 +40%，4 秒' },
  旋舞:{ of:'rogue', at:2, mp:10, cd:6, g:1, m:2, d:'在整群中間穿梭，傷害 ×2，旁邊的受一半' },
  閃身反擊:{ of:'rogue', at:3, no:1, m:.6, d:'閃開就回砍，傷害是平常的六成' },
  千刃亂舞:{ of:'rogue', at:4, mp:20, cd:45, g:1, big:1, m:.6, n:6, t:4, d:'4 秒閃掉九成，連砍 6 刀，每刀六成，旁邊的受一半' } };
const SB_SPLIT = .5, SB_EYE = 30, SB_RAGE = { hurt:10, hit:5, top:.3, out:20 };   // 旁邊的受幾成；鷹眼最多加幾 %；怒氣：挨打、打中各加多少，滿的時候攻擊多幾成，幾秒退光
const SKCOST = Object.fromEntries(Object.entries(SB).filter(([, q]) => q.mp).map(([n, q]) => [n, q.mp]));
const SKILL = (() => { const R = {}; Object.entries(SB).forEach(([n, q]) => { (R[q.of] = R[q.of] || []).push([n, q.d]); }); R.thief.push(['偷竊', '打倒怪三成機率多拿半份金幣'], ['眼尖', '撿到寶箱的機率 ×1.5']); return R; })();
const skillsOf = h => [...(SKILL[h.cls] || []), ...(h.job && h.br && SKILL[h.br] ? SKILL[h.br].slice(0, h.job) : [])];
const sbHas = (h, n) => { const q = SB[n]; return !!q && (q.at ? h.br === q.of && (h.job || 0) >= q.at : h.cls === q.of); };
const isRage = h => !!(h && h.job && h.br === 'sword');   // 劍士這條路不用魔力，用怒氣
const skMinCost = h => { if (isRage(h)) return 0; const L = Object.keys(SB).filter(n => sbHas(h, n) && SB[n].mp).map(n => SB[n].mp); return L.length ? Math.min(...L) : 0; };

// ---------- 這場架的狀態 ----------
// cd 每招還要等幾秒、on 還在持續的剩幾秒、rage 怒氣、eye 鷹眼加的攻速、ch 正在瞄準／念咒／舉盾 { k 哪招, t 剩幾秒, n 剩幾下 }、pn 擋下來存著的傷害、pf 這一群聽不聽你的交代
const sbNew = o => Object.assign({ cd:{}, on:{}, rage:0, eye:0, ch:null, pn:0, pf:null }, o);
const sbOf = h => { const K = h.sb; if (!K || !K.cd || !K.on) h.sb = sbNew(); return h.sb; };   // 真的在打的：存在他身上，關掉再開接著算
const sbDry = h => { const K = h.sb && h.sb.on ? h.sb : null; return sbNew(K ? { rage:K.rage || 0 } : null); };   // 試算用的：另外一份，不動到他身上的
const sbDown = (O, dt) => { for (const k in O) { O[k] -= dt; if (O[k] <= 1e-6) delete O[k]; } };
function sbTick(K, dt, h, calm){ sbDown(K.cd, dt); sbDown(K.on, dt); if (K.ch) K.ch.t -= dt;
  if (h && h.br === 'hunter' && h.job) K.eye = Math.min(SB_EYE, (K.eye || 0) + 5 * dt); else K.eye = 0;
  if (calm) { K.rage = Math.max(0, (K.rage || 0) - 100 / SB_RAGE.out * dt); K.pf = null; } }
// 怪身上的：fz 結冰、hk 被老鷹纏住、st 被震開，都是還剩幾秒
const sbFoe = (f, k, t) => { if (f) { f.ss = f.ss || {}; f.ss[k] = Math.max(f.ss[k] || 0, t); } };
const sbFoeTick = (L, dt) => L.forEach(f => { if (f && f.ss) sbDown(f.ss, dt); });
const sbIs = (f, k) => !!(f && f.ss && f.ss[k] > 0), sbStuck = f => sbIs(f, 'fz') || sbIs(f, 'hk') || sbIs(f, 'st');
const sbAsp = (h, s, K) => 1 + Math.min(90, s.aspd + (K.eye || 0)) / 100;
const rageGain = (h, K, v, s) => { if (isRage(h)) K.rage = clamp((K.rage || 0) + v * (1 + ragePct(s) / 100), 0, 100); };
const ragePct = s => Math.min(30, Math.max(0, s.mpx || 0) / 10 * 5);   // 裝備上的魔力，劍士換成怒氣累積快幾 %

// ---------- 你交代的用招方針 ----------　§D2-本-方
//   0 你自己看著辦、1 看到一群先掃、2 大招留給最強的、3 省著用。信任高照做，其他八成；勇敢、好勝、急躁再打八折
const SK_WAY = ['你自己看著辦', '看到一群，先用掃一群的那招', '大招留給最強的那隻', '省著用，留力氣逃跑'];
const sbWay = (h, K) => { const w = h.skWay || 0; if (!w || (h.job || 0) < 2) return 0;
  if (K.pf == null) { const p = (h.trust >= 70 ? 1 : .8) * (['brave', 'proud', 'rash'].some(t => hasT(h, t)) ? .8 : 1); K.pf = Math.random() < p ? 1 : 0; if (!K.pf) K.mis = 1; }   // mis：這一群沒照你交代的，打完說一句（combat.js）
  return K.pf ? w : 0; };

// ---------- 他出手一次 ----------
// o：cur 正在打的、near 旁邊打得到的（陣列）、mp 剩多少魔力、low 他血剩幾成、strong 守門／魔王／精英、hard 這隻大概還要打幾下、rush 怪還在衝過來、frozen 他自己被凍住、ink 被噴墨
// 回傳：fx 放了哪些招（畫面用）、cast 剛開始瞄準或念咒的那一招、hits 每一下 { m 幾倍, c 1 必爆／0 不爆／null 照機率, k 哪一招, ao 旁邊的受幾成, ex 剩兩成血直接倒下 }、mp 花掉的魔力、self 扣自己幾成、heal 補幾成、wait 這次沒揮武器
//   吃掉的冷卻、怒氣、持續時間直接記在 K 裡
const SB_ORD = { warrior:['重擊'], archer:['三連射'], mage:['火球'], thief:['偷襲'], sword:['無雙', '捨命一擊', '旋風斬', '重擊'], knight:['逆守之刃', '怒吼', '鐵壁', '重擊'], hunter:['暴風箭雨', '獵鷹', '箭雨', '三連射'], xbow:['致命一箭', '貫穿箭', '瞄準', '三連射'],
  fire:['冰霜地面', '隕石', '冰凍', '爆炎', '火球'], priest:['治癒', '淨化光圈', '聖光', '火球'], assassin:['影殺', '影分身', '飛鏢亂舞', '背刺', '偷襲'], rogue:['千刃亂舞', '煙霧彈', '旋舞', '偷襲'] };
// 時機對不對（魔力夠、冷卻好了以後才問）
const SB_WHEN = {
  無雙:o => (o.nr || o.strong) && o.K.rage >= 80 || o.K.rage >= 95, 捨命一擊:o => o.low > .5 && (o.strong || o.hard >= 3), 旋風斬:o => !(o.top && (o.nr >= 2 || o.strong)) && (o.nr || o.strong || o.K.rage >= 70) /* 40 級以後，打一大群和強敵時把怒氣留給無雙 */,
  逆守之刃:o => o.K.pn >= o.s.atk * (o.nr ? 1 : 1.5), 怒吼:o => o.nr || o.strong, 鐵壁:o => o.nr || o.strong || o.low < .6,
  暴風箭雨:o => o.nr >= 2 || o.strong, 獵鷹:o => o.nr || o.strong, 箭雨:o => o.nr || o.strong || o.hard >= 2, 致命一箭:o => o.strong || o.hard >= 4, 貫穿箭:o => o.nr,
  冰霜地面:o => o.rush, 隕石:o => o.nr >= 2 || o.strong, 冰凍:o => !sbStuck(o.cur) && (o.nr || o.strong || o.hard >= 2), 爆炎:o => o.nr || o.strong || o.hard >= 2,
  治癒:o => o.low < .6, 淨化光圈:o => (o.nr || o.strong) && o.low < .85, 聖光:o => o.nr || o.low < .9 || o.hard >= 2,
  影殺:o => !o.strong && o.nr, 影分身:o => o.nr || o.strong || o.low < .6, 飛鏢亂舞:o => o.nr || o.strong || o.hard >= 2,
  千刃亂舞:o => o.nr >= 2 || o.strong || (o.nr && o.low < .4), 煙霧彈:o => !(o.K.on['千刃亂舞'] > 0) && (o.nr || o.strong || o.low < .6), 旋舞:o => o.nr || o.strong || o.hard >= 2 };
function sbTurn(h, s, K, o){
  const R = { fx:[], cast:null, hits:[], mp:0, self:0, heal:0, wait:0 }, br = h.job && SB_ORD[h.br] ? h.br : null, near = o.near || [], nr = near.length;
  const put = (k, m, c, ao, x) => R.hits.push(Object.assign({ m, c:c == null ? null : c, k:k || '', ao:ao || 0 }, x)), swing = () => put('', 1);
  const ring = () => { if (K.on['淨化光圈'] > 0) put('淨化光圈', SB['淨化光圈'].m, 0, 1, { tick:1 }); };
  if (o.frozen) { R.wait = 1; ring(); return R; }
  // 瞄準、念咒、舉盾到一半
  if (K.ch) { const k = K.ch.k, q = SB[k];
    if (k === '暴風箭雨') { put(k, 1, null, SB_SPLIT); if (--K.ch.n <= 0) K.ch = null; ring(); return R; }
    if (k === '千刃亂舞') { const n = K.ch.t <= 0 ? K.ch.n : Math.min(K.ch.n, K.ch.n > 5 ? 2 : 1); for (let i = 0; i < n; i++) put(k, q.m, null, SB_SPLIT); K.ch.n -= n; if (K.ch.n <= 0) K.ch = null; return R; }
    if (K.ch.t > 1e-6) { R.wait = 1; ring(); return R; }
    K.ch = null;
    if (k === '治癒') { R.heal = q.heal; R.fx.push(k); ring(); return R; }
    if (k !== '鐵壁') { R.fx.push(k); if (k === '瞄準') put(k, 1, 1); else put(k, q.m, k === '致命一箭' ? 0 : null, q.g ? SB_SPLIT : 0); ring(); return R; } }
  // 這次放哪一招
  const w = sbWay(h, K), O = Object.assign({}, o, { nr, K, s, top:(h.job || 0) >= 4 }), M = o.mp || 0, need = n => { const q = SB[n]; if (q.rg) return (K.rage || 0) >= q.rg; if (n === '重擊' && br === 'sword') return K.rage >= 10; return !q.mp || M >= q.mp; };
  let L = SB_ORD[br || h.cls] || []; if (w === 1 && nr) L = [...L.filter(n => SB[n].g && !SB[n].big), ...L.filter(n => !(SB[n].g && !SB[n].big))];
  const ok = n => { const q = SB[n]; if (!sbHas(h, n) || K.cd[n] > 0 || !need(n)) return false; if (SB_WHEN[n] && !SB_WHEN[n](O)) return false;
    if (w === 2 && q.big && !o.strong) return false; if (w === 3 && q.mp && o.low > .4 && (!(nr || o.strong) || M - q.mp < o.mx * .4)) return false; if (w === 3 && q.self) return false; return true; };
  const n = L.find(ok), q = n && SB[n];
  if (!n) swing();
  else { R.fx.push(n); if (q.cd) K.cd[n] = q.cd; if (q.mp && !(br === 'sword')) R.mp = q.mp;
    const big = o.strong ? 1 : 0;
    if (n === '重擊') { if (br === 'sword') K.rage -= 10; put(n, q.m); }
    else if (n === '三連射') { put(n, 1); for (let i = 0; i < q.n; i++) put(n, 1); }
    else if (n === '火球') { put(n, q.m, 0); swing(); }
    else if (n === '偷襲' || n === '背刺') put(n, 1, 1);
    else if (n === '旋風斬') { K.rage -= q.rg; swing(); for (let i = 0; i < q.n; i++) put(n, 1, null, SB_SPLIT); }
    else if (n === '捨命一擊') { R.self = q.self; put(n, q.m); }
    else if (n === '無雙') { const c = 3 + Math.min(3, Math.floor((K.rage - 50) / 50 * 3 + .001)), a = 1 + SB_RAGE.top * K.rage / 100; for (let i = 0; i < c; i++) put(n, q.m, null, SB_SPLIT, { ra:a }); K.rage = 0; }   // ra：怒氣一次用光，這幾刀照用光前的怒氣算
    else if (n === '鐵壁') { K.on[n] = q.t; K.ch = { k:n, t:q.t }; R.wait = 1; }
    else if (n === '怒吼') { K.on[n] = q.t; swing(); }
    else if (n === '逆守之刃') { put(n, Math.min(q.m, 1 + K.pn / Math.max(1, s.atk)), null, SB_SPLIT); K.pn = 0; }
    else if (n === '箭雨') { swing(); for (let i = 0; i < q.n; i++) put(n, 1, null, SB_SPLIT); }
    else if (n === '獵鷹') { const f = [o.cur, ...near].sort((a, b) => sbSpd(b) - sbSpd(a))[0]; sbFoe(f, 'hk', q.t); R.at = f; swing(); }
    else if (n === '暴風箭雨') { K.ch = { k:n, t:q.t, n:q.n - 1 }; put(n, 1, null, SB_SPLIT); }
    else if (n === '千刃亂舞') { K.on[n] = q.t; delete K.on['煙霧彈']; K.ch = { k:n, t:q.t, n:q.n - 1 }; put(n, q.m, null, SB_SPLIT); }
    else if (n === '瞄準' || n === '致命一箭' || n === '隕石' || n === '治癒') { K.ch = { k:n, t:q.t }; R.wait = 1; R.cast = n; }
    else if (n === '貫穿箭' || n === '飛鏢亂舞' || n === '旋舞') put(n, q.m, null, SB_SPLIT);
    else if (n === '影殺') put(n, q.m, null, SB_SPLIT, { ex:big ? 0 : .2 });
    else if (n === '冰凍') { sbFoe(o.cur, 'fz', q.t); swing(); }
    else if (n === '爆炎') { put(n, q.m, null, SB_SPLIT); swing(); }
    else if (n === '冰霜地面' || n === '煙霧彈') { K.on[n] = q.t; swing(); }
    else if (n === '影分身') { K.on[n] = big ? 1.5 : q.t; K.sh1 = big; swing(); }
    else if (n === '淨化光圈') { K.on[n] = q.t; swing(); }
    else if (n === '聖光') { put(n, q.m, null, SB_SPLIT); R.heal = q.heal * (1 + nr); swing(); }
    else swing(); }
  // 連擊：揮出去的那幾下打中後再補一下（獵人可以一直接）
  if (!R.wait) { const top = br === 'hunter' ? 4 : 1; let c = 0; while (c < top && Math.random() < s.cmb / 100) c++; for (let i = 0; i < c; i++) put('', 1, null, 0, { cmb:1 }); }
  if (o.ink && R.hits.length && Math.random() < .1) R.hits.pop();
  ring(); return R; }
const sbSpd = f => f && f.spd || 48;

// ---------- 這一下多痛 ----------　M＝怪的能力（df、ev、ud、fx）、f＝身上帶結冰記號的那隻、low＝他血剩幾成。沒打中回 { miss:1 }
function sbVal(h, s, K, x, M, f){ if (!x.tick && Math.random() < Math.max(0, (M.ev || 0) - s.hit / 100)) return { miss:1, d:0 };
  const xb = h.br === 'xbow' && h.job >= 3; let d = s.atk * rand(.8, 1.2) * x.m; if (isRage(h)) d *= x.ra || 1 + SB_RAGE.top * (K.rage || 0) / 100;
  const crit = x.c != null ? !!x.c : Math.random() < (s.cri + (xb ? 10 : 0)) / 100; if (crit) d *= s.crd;
  if (x.k === '爆炎' && sbIs(f, 'fz')) d *= 1.5; if (h.br === 'priest' && h.job && M.ud) d *= 2;
  d *= 1 - (xb ? 0 : M.df || 0); if (M.fx === 'shell' && Math.random() < .2) d *= .3;
  if (!x.tick) rageGain(h, K, SB_RAGE.hit, s);
  return { d, crit }; }
// 掃到旁邊那隻：受 x.ao 成，不另外爆擊；影殺剩兩成血以下的直接倒下（left＝打完剩多少、max＝滿血）
const sbSide = (h, s, K, x, M) => s.atk * rand(.85, 1.15) * x.m * x.ao * (isRage(h) ? x.ra || 1 + SB_RAGE.top * (K.rage || 0) / 100 : 1) * (1 - (h.br === 'xbow' && h.job >= 3 ? 0 : M.df || 0)) * (h.br === 'priest' && h.job && M.ud ? 2 : 1);
const sbKill = (x, left, max) => !!x.ex && left > 0 && left < max * x.ex;

// ---------- 怪打他 ----------
const sbHold = (h, K, f) => sbStuck(f) || (h.br === 'fire' && h.job && Math.random() < .2);   // 這隻這次動不了
// 一下：d0＝怪打出來的力道（還沒扣防禦）、imm＝有沒有免傷可以擋（擋掉會自己扣一次）。回傳 { eva, sha 打到影子, imm, blk, d 他真的受多少, back 反打回去多少（還沒扣怪的防禦） }
function sbIn(h, s, K, M, d0, imm){ const kn = h.br === 'knight' && h.job, on = K.on;
  if (on['影分身'] > 0 && (K.sh1 || Math.random() < .5)) return { eva:1, sha:1, d:0, back:0 };
  const ev = on['千刃亂舞'] > 0 ? 90 : s.eva + (on['煙霧彈'] > 0 ? 40 : 0);
  if (Math.random() < ev / 100) return { eva:1, d:0, back:h.br === 'rogue' && h.job >= 3 ? s.atk * SB['閃身反擊'].m : 0 };
  if (imm && imm()) return { imm:1, d:0, back:0 };
  let d = d0 * (on['怒吼'] > 0 ? .7 : 1) * (1 - s.df / 100 * (M.fx === 'dark' ? .5 : 1)) * (s.tk || 1), back = 0; const blk = Math.random() < (s.blk + (on['鐵壁'] > 0 ? 40 : 0)) / 100;
  if (blk) { const e = d * (kn ? .8 : .7); d -= e; if (kn) { back = s.atk * .5; if (h.job >= 3) K.pn = Math.min(s.atk * 2, (K.pn || 0) + e); } }
  sbHurt(h, s, K); return { blk, d, back }; }
function sbHurt(h, s, K){ rageGain(h, K, SB_RAGE.hurt, s); K.eye = Math.max(0, (K.eye || 0) - 10); if (K.ch && K.ch.k === '瞄準' && (K.ch.ad = (K.ch.ad || 0) + .3) <= 1) K.ch.t += .3;   /* 一次最多多瞄 1 秒：被好幾隻圍著一直挨打，原本會整場都在瞄、射不出去（1/2 攻村試算發現） */ }   // 挨了一下（捨命一擊扣自己的血也算）
// 出手完自己回幾成血：dt＝這次出手花了幾秒
const sbEnd = (h, K, dt) => !h.job ? 0 : (h.br === 'priest' ? .01 * dt / STEP / TEMPO : 0) + (h.br === 'knight' && h.job >= 3 ? .0075 * dt / STEP : 0) + (K.on['淨化光圈'] > 0 ? SB['淨化光圈'].heal * dt : 0);
// 震開整群（神聖守護、復活）：1.5 秒打不到他
const sbPush = L => L.forEach(f => sbFoe(f, 'st', 1.5));

// ---------- 戰力 ----------　把招式換成「平均多打幾成、少挨幾成」，照同一張表算（combat.js power2）
const SB_PW = { 旋風斬:[2.6, 6], 無雙:[3.4, 14], 捨命一擊:[1.5], 逆守之刃:[1.2], 箭雨:[2.3], 暴風箭雨:[2], 瞄準:[.4], 貫穿箭:[.4], 致命一箭:[1.2], 爆炎:[2.6], 隕石:[2.4], 聖光:[2], 飛鏢亂舞:[1.5], 背刺:[1], 影殺:[1.4], 旋舞:[1.5], 千刃亂舞:[1.2] };   // [多打幾下, 平均隔幾秒（沒寫照冷卻）]
const SB_PT = { 鐵壁:.12, 怒吼:.12, 獵鷹:.08, 冰凍:.12, 影分身:.14, 煙霧彈:.12, 閃身反擊:.02, 千刃亂舞:.06 };   // 平均少挨幾成
function sbPower(h, s, mx){ if (!h.job || !h.br) return { out:1, take:1, reg:0 }; let ex = 0, mps = 0, take = 1, reg = 0; const per = STEP / (1 + s.aspd / 100);
  Object.keys(SB).forEach(n => { const q = SB[n]; if (q.of !== h.br || !sbHas(h, n)) return; const p = SB_PW[n], c = p && p[1] || q.cd || 0; if (p && c) ex += p[0] * per / c; if (q.mp && q.cd) mps += q.mp / q.cd; if (SB_PT[n]) take *= 1 - SB_PT[n]; if (q.heal && q.cd) reg += q.heal * (n === '淨化光圈' ? q.t : 1) / q.cd * 10; });
  const f = mps ? Math.min(1, mx / (mps * 45)) : 1;   // 魔力大概撐 45 秒的架，不夠就打折
  return { out:(1 + ex * f) * (h.br === 'sword' ? 1 + SB_RAGE.top * .4 * (1 + ragePct(s) / 100) : 1) * (h.br === 'hunter' ? 1.12 : 1) * (h.br === 'xbow' && h.job >= 3 ? 1.12 : 1) * (h.br === 'rogue' && h.job >= 3 ? 1 + .6 * s.eva / 100 : 1), take:1 - (1 - take) * f, reg:reg * f }; }

// ---------- 舊存檔 ----------　§B1-舊（方絢 12/31）：轉職變成 10、20、30、40 級四次、每職業兩條路。槍兵重選一次（免費）、冰雷併進元素法師、其他照舊那條路
//   照等級直接補到該有的次數，招式馬上有；神殿那段只補演最高的那一次（h.jobUp，sim.js jobLate 等他有空再演）
const SB_LV_JOB = lv => JOB_LV.filter((v, i) => i && lv >= v).length;
function jobMig(h){ if (!h || h.jb4) return; h.jb4 = 1; if (!h.br) return;
  if (h.br === 'ice') h.br = 'fire';
  if (h.br === 'lancer') { h.br = null; h.job = 0; h.jobRe = 1; }   // 重選那一問：sim.js jobLate 等他有空再問，選完直接補到該有的次數
  else { const n = SB_LV_JOB(h.lv || 1); if (n > (h.job || 0)) { h.skNew = { j:n, p:h.job || 0 }; h.job = n; h.skN = n; h.jobUp = 1; /* §B1-卡-新：神殿補演完跳最高那一招 */ } }
  delete h.jobN; delete h.sk; delete h.skDay; }
// 別人（前幾代、同期）：只把拿掉的那兩條換成還在的，轉職次數照舊
const jobMigN = x => { if (!x || !x.br) return; if (x.br === 'ice') x.br = 'fire'; if (x.br === 'lancer') x.br = 'sword'; };
// 轉成劍士那一刻：他不用魔力了，身上的魔力藥水放回藥水櫃（方絢 12/31）。回傳放回幾瓶
const mpAll = h => ['mpPots', 'mpM', 'mpL'].reduce((a, k) => a + (h[k] || 0), 0);
function rageMark(h){ if (isRage(h) && mpAll(h) > 0) h.rgPut = 1; }   // 用不到的魔力藥水：等他回村走到櫃子前再放回去
function rageStash(h, box){ if (!isRage(h)) return 0; let n = 0; ['mpPots', 'mpM', 'mpL'].forEach((k, i) => { const c = h[k] || 0; if (c > 0) { box['pot_m' + i] = (box['pot_m' + i] || 0) + c; n += c; } h[k] = 0; }); return n; }
if (typeof window !== 'undefined') Object.assign(window, { SB });
