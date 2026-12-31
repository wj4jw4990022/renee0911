// §F3-洞　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dunplay.js：草原坑洞的整頁演出（照方絢看過的會動草圖搬進來）：地震塌洞、洞口選難度、兩關小怪、頭目、撤退、回村鑑定、碎片拼成
//   只管「演」和「按」；規則、存檔、什麼時候開在 dungeon.js。打中、倒下、火花、塵土、金幣用 js/fightfx.js 那一套（方絢 12/22「打怪之後掉出金幣的感覺，我都非常喜歡」），不另寫一份
//   座標：地面他的腳底是 y＝0，洞在 x＝200，三層的地面在 128、238、366（DGA.CAVE）
'use strict';
const DGN = (() => {
const A = DGA, OL = A.OL, CAVE = A.CAVE, mix = A.mix, hsh = A.hsh, R = Math.random;
const rnd = (a, b) => a + R() * (b - a), any = a => a[Math.floor(R() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const EZ = { lin:t => t, out:t => 1 - (1 - t) ** 2, in:t => t * t, io:t => t * t * (3 - 2 * t) };
const FL = CAVE.rooms.map(r => r.fl), SX = CAVE.shafts.map(s => s.x), TONE = ['n', 'h', 'm'];
let box = null, cv, c2, D = {}, W, H0, P = 2, fcy = .5, UZ1 = 1, SP = {}, MK = null, CAVE1 = null, DIRT0 = null, kind = '', calm = false, raf = 0, last = 0;

// ---------- 時鐘：全部照這個時間走，放慢、關掉都靠它 ----------
let T = 0, slow = 1, ff = 1 /* 掃蕩時快轉 */, gen = 0, tasks = [];
// 三個副本不一樣的地方：名字、每一關的話、頭目怎麼累、多高（top 是頭上表情離地多高，dy 是圖下面留白幾格）
const KD = [
  { n:'套裝副本', b:'草帽地鼠王', sub:'這個洞的主人', top:40, dy:3, r2:'第 2 關：這些是在底下挖地道的傢伙。', s2:'原來是牠們把草原挖空的！', dn:'下面傳來很大的呼嚕聲……', r3:'第 3 關：這個洞是牠挖的。', t1:'爪子卡在地裡，牠累了！', t2:'爪子卡住了，牠在喘氣！', art:(p, t, f) => A.moleKing(p, t, f) },
  { n:'金錢副本', b:'貪吃金蟾', sub:'金幣都被牠吞下去了', top:46, dy:3, r2:'第 2 關：下面傳來叮叮噹噹的聲音。', s2:'金幣一定就在下面！', dn:'下面傳來金幣滾動的聲音……', r3:'第 3 關：牠坐在一大堆金幣上。', t1:'牠吃太飽，跳一下就累了！', t2:'牠吃太飽，坐著喘氣！', art:(p, t, f) => A.toad(p, f, 1), more:{ puff:2 } },
  { n:'經驗副本', b:'背晶大蝸牛', sub:'記憶晶石都被牠背走了', top:50, dy:7, r2:'第 2 關：牆上的晶石都被敲走了。', s2:'地上有東西爬過去的痕跡！', dn:'下面傳來喀啦喀啦的聲音……', r3:'第 3 關：牠的殼上長滿了晶石。', t1:'殼太重，牠背不動了！', t2:'殼太重，牠趴著喘氣！', art:(p, t, f) => p === 'roll' ? A.shell(f) : A.snail(p, f), more:{ roll:8 } },
  { n:'套裝副本', b:'織巢大蛛', sub:'這棵樹裡的絲都是牠織的', top:52, dy:3, r2:'第 2 關：這裡吊著好多絲繭。', s2:'那些絲繭……不要碰比較好。', dn:'下面傳來沙沙的聲音……', r3:'第 3 關：上面有一條絲垂下來。', t1:'牠撲得太用力，腳都軟了！', t2:'牠腳軟了，在喘氣！', art:(p, t, f) => WDA.spider(p, t, f), more:{ spit:2, dive:2, dead:1 } },   // §F3-洞-林 森林的樹洞
  { n:'套裝副本', b:'石棺王', sub:'這座古墓的主人', top:52, dy:1, r2:'第 2 關：牆上插著火把，還有看不懂的刻紋。', s2:'這些火把……是誰點的？', dn:'下面傳來石頭磨動的聲音……', r3:'第 3 關：墓室最裡面，有一口石棺。', t1:'棺蓋卡在地上，牠累了！', t2:'棺蓋卡住了，牠在喘氣！', art:(p, t, f) => TBA.king(p, t, f), more:{ whip:2, press:2, dead:1 } }];   // §F3-洞-墓 荒地的古墓
const kOf = () => run ? run.k : 0, bgK = () => kind === 'tree' ? 3 : kind === 'tomb' ? 4 : kind === 'run' && holeOpen && scene === 'field' ? run ? run.k : tkK : 0;   // bgK：裡面的背景（0 草原坑洞、1 地下水道、2 浮空礦坑、3 森林的樹洞、4 荒地的古墓）
const holeN = K => isRf(K) ? '裂縫' : K === 4 ? '墓門' : K === 3 ? '樹洞' : '洞';
const homeW = () => ['c', 't'].includes(dun().at) ? '分部' : '村子', homeN = () => '回' + homeW();   // 打完回哪裡：從王都進裂縫的、住王都分部去古墓的回分部
const shK = K => K === 4 ? 'shardT' : K === 3 ? 'shardW' : 'shard';   // 哪一種碎片的圖
const wait = ms => new Promise(r => tasks.push({ t:T + ms, r }));
const tween = (ms, f, e = 'lin') => new Promise(r => tasks.push({ t0:T, t:T + ms, f:k => f(EZ[e](k)), r }));
function tick(dt){ T += dt; const L = tasks; tasks = []; const done = []; for (const k of L) { if (k.f) k.f(cl((T - k.t0) / Math.max(1, k.t - k.t0), 0, 1)); if (T >= k.t) done.push(k); else tasks.push(k); } done.forEach(k => k.r()); }

// ---------- 場上的東西 ----------
let rstM = 0 /* 坐下休息回了多少魔力 */;
let hero, agent, mobs, boss, parts, nums, chunks, drops, bubs, cam, fog, flash, shake, holeOpen, crack, scene, loot, run, bundleE, ident, shots, bag, beam, xpb, tkK = 0, tongue = null, fxs = [], skNm = null, webT = null /* 老樹上的網從哪一刻開始抖 */, tb = null /* §F3-洞-墓 石棺和棺蓋現在的樣子 */, vcap = false /* 鑑定的地方是王都分部門口 */, bandE = null /* 甩出來的那條繃帶 */, ruinK = null /* 沙陷下去幾成 */;
function reset(){
  tasks = []; gen++; slow = ff = 1; if (bubs) bubs.forEach(b => b.el.remove()); FGT.P.length = FGT.C.length = 0;
  const h = H(), M = Math.max(1, maxHp(h));
  hero = { x:120, y:0, dir:1, hp:Math.round(h.hp * M), max:M, jy:0, fl:0, ghosts:[], emo:null }; agent = { x:96, y:0, dir:1, jy:0 };
  mobs = []; boss = null; parts = []; nums = []; chunks = []; drops = []; bubs = []; shots = []; fog = [1, 1, 1]; flash = shake = crack = 0; tongue = webT = tb = bandE = ruinK = null; barStop(); D.bar.style.display = 'none'; bundleE = ident = beam = xpb = skNm = null; fxs = []; scene = 'field';
  cam = { x:130, y:0, z:1, fx:130, fy:0, fz:1 }; holeOpen = false; loot = { gold:0, sh:0, xp:0 }; run = null;
  D.boss.style.display = 'none'; D.ban.className = 'dban'; D.card.className = 'dbox dcard'; D.fade.style.opacity = 0; D.tm.style.display = 'none'; D.ms.style.display = 'none'; btn([]); loots(); }

// ---------- 介面 ----------
const icon = c => { const o = A.mkCv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; };
function loots(){ const r = D.row; r.textContent = ''; const add = (c, n, t) => { const s = document.createElement('span'), b = document.createElement('b'); b.textContent = t; s.setAttribute('aria-label', n + t); s.append(icon(c), b); r.append(s); };
  tkt(); if (kind !== 'run') { r.hidden = true; return; } const K = run ? run.k : tkK; r.hidden = false; if (K === 2) add(SP.orb, '經驗 ', fmt(loot.xp)); else add(SP.coin, '金幣 ', fmt(loot.gold)); if (!isRf(K)) add(SP[shK(K)], '碎片 ', loot.sh); add(SP.potion, '血量藥水 ', potTot(H())); add(SP.potionM, '魔力藥水 ', dmPots(H())); const s = document.createElement('span'); s.className = 'sp'; r.append(s); const d = document.createElement('span'); d.textContent = KD[K].n + (run ? '・' + (run.sw ? '掃蕩' : isRf(K) ? dgT(run.w) : DUN_N[run.d]) : ''); r.append(d); }
// 右上「金錢副本券 2」（照副本換名字和圖）：用掉、多一張時跳一下；頭目的血條出來時收起來
function tkt(j){ const b = D.tk; b.hidden = kind !== 'run' || D.boss.style.display === 'block'; if (b.hidden) return; b.textContent = ''; b.append(icon(SP.tk[tk0(tkK)])); const s = document.createElement('span'); s.textContent = DUN_TNM[tkK] + ' '; const n = document.createElement('b'); n.textContent = dtkN(tkK); b.append(s, n); if (j) { n.className = 'dtj'; SFX('chest_drop', { v:.4 }); } }
const say = t => { D.say.textContent = t; };   // 這裡蓋掉外面的 say：洞裡的話都寫在下面那格，他說的用 bub
function btn(L, cols){ const o = D.btns; o.textContent = ''; o.className = 'dbtns' + (cols ? ' c' + cols : ''); return L.map(b => { const e = document.createElement('button'); e.type = 'button'; e.className = 'dbtn ' + (b.c || ''); e.textContent = b.t; e.disabled = !!b.off;
  if (b.s) { const s = document.createElement('small'); s.textContent = b.s; e.append(s); } if (b.sw) { const w = document.createElement('span'); w.className = 'swl'; b.sw.forEach(i => { const k = document.createElement('i'); k.style.background = ICOL[i].c; w.append(k); }); e.append(w); } o.append(e); return e; }); }
const choose = (t, L, cols) => new Promise(r => { say(t); const g = gen, t0 = T; btn(L, cols).forEach((e, i) => e.onclick = () => { if (g !== gen || T - t0 < 250) return; btn([]); r(i); }); });   // 剛換一排按鈕的 0.25 秒內不收，免得連點按到下一題
// 限時的喊話鈕：時間內按到回 true
const shout = (label, sub, cls, ms) => new Promise(r => { let done = 0; const g = gen, e = btn([{ t:label, s:sub, c:cls }])[0], b = D.tm.firstChild; b.style.transform = 'scaleX(1)'; D.tm.style.display = 'block'; const end = v => { if (done || g !== gen) return; done = 1; D.tm.style.display = 'none'; btn([{ t:'看牠的臉色……', c:'wait', off:1 }]); r(v); };
  e.onpointerdown = () => end(true); e.onclick = () => end(true); tween(ms, k => { if (!done) b.style.transform = `scaleX(${(1 - k).toFixed(4)})`; /* §F3-洞-招-滑：倒數條也用縮的，不改寬度 */ }).then(() => end(false)); });
function bub(who, t, ms = 2200, big, dy = 26){ bubs.filter(b => b.who === who).forEach(b => b.el.remove()); bubs = bubs.filter(b => b.who !== who); const el = document.createElement('div'); el.className = 'dbub' + (big ? ' big' : ''); const P = big ? null : tonePlan(t, who === hero ? H() : null, { cap:ms * .6 }), tn = P && toneDom(el, P); if (!P) el.textContent = t; D.bubs.append(el); el.style.visibility = 'hidden';
  const q = el.getBoundingClientRect(); el.style.width = q.width + 1 + 'px'; el.style.height = q.height + 'px'; bubs.push({ el, who, P, tn, t, t0:T, end:T + ms, big, dy, w:q.width, h:q.height, n:0 }); return wait(ms); }
function clearBub(){ bubs.forEach(b => b.el.remove()); bubs = []; }
const num = (x, y, t, c = '#ffffff', s = 11) => { if (ffShow()) nums.push({ x, y, t, c, s, t0:T }); };
const dust = (x, y, n, v = 1) => ffDust(x, y, n, T, v), spark = (x, y, n, cs = FF_GOLD) => ffSpark(x, y, n, cs, T);
const banner = async (t, s, ms = 1700) => { const b = D.ban; b.textContent = t; const m = document.createElement('small'); m.textContent = s; b.append(m); b.className = 'dban in'; await wait(ms); b.className = 'dban'; };
const look = (x, y, z = 1) => { cam.fx = x; cam.fy = y; cam.fz = z; }, follow = (o, dy = 0) => { cam.fo = o; cam.fdy = dy; };

// ---------- 動作 ----------
async function walk(o, x, sp = 48){ const x0 = o.x, d = Math.abs(x - x0); if (d < 1) return; o.dir = x > x0 ? 1 : -1; o.walk = 1; await tween(d / sp * 1000, k => o.x = lerp(x0, x, k)); o.walk = 0; }
async function climb(o, x, y1){ await walk(o, x); if ((bgK() === 3 || bgK() === 4) && o.y === 0 && y1 > 60) { o.walk = 1; await tween(420, k => { o.y = -13 * k; o.a = 1 - Math.max(0, k - .5) * 2; }); o.walk = 0; o.hid = 1; o.a = null; o.y = 34; await wait(180); o.hid = 0; }   /* §F3-洞-林、§F3-洞-墓：先走進樹根中間的洞（石門），再從底下爬出來 */ o.climb = 1; o.walk = 1; const y0 = o.y; await tween(Math.abs(y1 - y0) * 15, k => o.y = lerp(y0, y1, k)); o.climb = 0; o.walk = 0; dust(o.x, o.y, 5); }
async function hop(o, x, h = 14, ms = 320, y){ const x0 = o.x, y0 = o.y; await tween(ms, k => { o.x = lerp(x0, x, k); if (y != null) o.y = lerp(y0, y, k); o.jy = Math.sin(k * Math.PI) * h; }); o.jy = 0; }
const far = () => RANGED(H()), gapOf = () => far() ? 62 : 32;
// 他出手一次：打中那一刻數字、閃白、後退、火花一起（跟野外同一套）。§F3-洞-魔：魔力夠就放招式（dunskill.js 算，這裡演）；掃蕩不放
async function swing(m, mul = 1, force, plain /* 1＝只普通打一下，不放招式 */){ const h = H(); let P0 = null;
  if (!run.sw && !plain) { if (dmHeal(h, low())) await healUp(); await quaff(); P0 = dmTurn(h, run.hs, run.st, { first:!m.met, low:low() }); if (P0.gold) { S.gold -= P0.gold; finEv(-P0.gold, '丟出去的金錢鏢'); const R0 = dun().run; if (R0) R0.mg = (R0.mg || 0) + P0.gold; } } m.met = 1;
  const L = P0 ? [...P0.pre, ...P0.hits] : [{ m:1 }], fin = force; hero.dir = m.x >= hero.x ? 1 : -1; if (P0 && P0.fx.length) await skShow(P0, m);
  for (let i = 0; i < L.length; i++) { if (m.hp <= 0) break; await strike(m, L[i], mul, fin, i, L.length, P0 ? P0.fx : []); } if (m.hp > 0 || L.length < 2) await wait(L.length > 1 ? 120 : 70); }
// 打一下：i 第幾下，n 這次總共幾下（多的那幾下緊接著打）
async function strike(m, q, mul, force, i, n, FX = []){ const key = q.k || (i === 0 && FX.includes('三連射') ? '三連射' : ''), wide = i === 0 ? ['旋風斬', '暴風箭雨', '箭雨', '犧牲'].filter(k => FX.includes(k)) : [], fly = SKF.ms(key, 'fly'), h = H(), hs = run.hs, crit = !!force || q.c === 1 || q.c !== 0 && R() < cl(.1 + hs.cri / 100, 0, .6), d = Math.max(1, Math.round(hs.atk * mul * q.m * rnd(.88, 1.12) * (crit ? DM_CRT : 1))), mg = SK_MG[q.k], cl2 = q.k === '影分身', rng = far() || mg;
  if (!mg && !cl2) { const FN = 6, a0 = hero.atk0 = T; tween(i ? 200 : 330, k => { if (hero.atk0 === a0) hero.atk = Math.min(FN - 1, Math.floor(k * FN)); }).then(() => { if (hero.atk0 === a0) hero.atk = null; }); hero.hit = T + 130; } SFX(sfxHitN(h), { r:sfxR(), gap:30 });
  const y1 = m.y - m.h * .45, x0 = hero.x + hero.dir * 10, w = key === '隕石' ? 380 : fly ? (mg ? 230 : 130) : i ? 90 : 130; if (fly) skSeg(key, 'fly', w, { fly:1, x:x0, m }); else if (key === '隕石') skSeg(key, 'fall', w, { m }); else if (rng && !mg && !cl2 && q.k !== '箭雨' && !wide.length) shots.push({ x0, x1:m.x, y:hero.y - 9 - (n > 1 ? (i % 3) * 5 - 5 : 0), y1, t:T + 20, d:hero.dir }); wide.forEach(k => skSeg(k, 'hit', 0, Object.assign({ t0:T + w }, SKF.D[k].self ? {} : { m })));
  if (i && SKF.D[key] && SKF.D[key].vanish) { hero.van = T + 40; skSeg(key, 'cast', w); }   // 前面先丟了金錢鏢：輪到這一下才不見
  await wait(w); hero.van = null; if (key === '背刺') hero.bk = { m, t:T + 380 }; if (m.dead) return;
  m.hp -= d; m.hs = [{ t:T, crit }]; skHit(key, m, y1); spark(m.x - hero.dir * 4, m.y - m.h * .5, crit ? 9 : 4); num(m.x + rnd(-5, 5) + (n > 1 ? (i % 3 - 1) * 9 : 0), m.y - m.h - 5 - (n > 1 ? (i % 2) * 7 : 0), crit ? d + '！' : d, crit ? '#ffd23a' : '#ffffff', crit ? 14 : 11); if (crit) { shake = Math.max(shake, 2); SFX('hit_crit', { v:.8 }); } bossBar(); await wait(n > 1 ? 60 : 130); }
// ---------- §F3-洞-魔 招式的畫面 ----------
const SK_MG = { 火球:1, 爆炎:1, 隕石:1, 金錢鏢:1 };   // 飛過去打的，不揮武器
// 排一段招式的圖（skillfx.js，跟野外同一套）：n 哪一招、s 哪一段、l 演多久（0＝照原本的長度）；o.m＝畫在這隻身上，沒有＝跟著他，o.fly＝從他飛到 m
const skSeg = (n, s, l, o) => { const v = SKF.ms(n, s); if (v) fxs.push(Object.assign({ n, s, t0:T, l:l || v, x:hero.x, d:hero.dir }, o)); };
const SK_UP = { 三連射:1, 瞄準:1, 致命一箭:1, 突刺:1, 偷襲:1, 背刺:1, 金錢鏢:1, 火球:1, 影分身:1 };   // 打在身體上的：大隻的、會飛的畫高一點
// 招式名跳出來 → 藍條變短 → 這一招的起手
async function skShow(P0, m){ skNm = { L:P0.fx.slice(0, 2), t0:T }; const has = k => P0.fx.includes(k), W1 = Math.max(170, Math.min(440, ...[Math.max(...P0.fx.map(k => SKF.ms(k, 'cast')))])); SFX('forge_star', { v:.35, r:1.3, gap:200 });
  P0.fx.forEach(k => { const D = SKF.D[k]; if (!D) return; const l = D.hit ? Math.min(W1, SKF.ms(k, 'cast')) : 0, t0 = T + (l ? W1 - l : 0); skSeg(k, 'cast', l, D.aim ? { m, t0 } : { t0 }); skSeg(k, 'self2', l, { t0 }); if (D.vanish && !P0.pre.length) hero.van = T + W1 - l + l * .2; });
  if (has('鐵壁') || has('逆守之刃')) SFX('gate_hit', { r:1.6, v:.5 }); if (has('煙霧彈')) SFX('poof', { r:.8 }); if (hero.van || has('影分身')) SFX('poof', { r:1.3, v:.6 }); if (has('龍之咆哮')) { shake = Math.max(shake, 4); SFX('thunder', { r:1.2, v:.7 }); }
  if (P0.self) { const v = Math.max(1, Math.round(hero.max * P0.self)); hero.hp = Math.max(1, hero.hp - v); num(hero.x, hero.y - 26, '-' + v, '#ff6a5a', 11); }
  await wait(W1); const ice = ['冰凍', '暴風雪'].find(has); if (ice) { skSeg(ice, 'hit', 0, { m }); SFX('snip', { r:1.6 }); await wait(ice === '冰凍' ? 160 : 260); } }
function skHit(k, m, y){ if (!k) return; if (k !== '箭雨' && k !== '旋風斬') skSeg(k, 'hit', 0, { m }); if (k === '火球' || k === '爆炎' || k === '隕石') { shake = Math.max(shake, k === '隕石' ? 6 : 2); SFX('gate_hit', { r:k === '隕石' ? .8 : 1.5, v:.6 }); }
  else if (k === '重擊') { shake = Math.max(shake, 4); dust(m.x, m.y, 8); } else if (k === '致命一箭') shake = Math.max(shake, 5); }
// 喝魔力藥水：魔力連最便宜的招式都不夠時（跟野外同一條，loot.js mpDrink）
async function quaff(){ const h = H(), m0 = h.mpv || 0; if (!mpDrink(h, run.MX)) return; const m1 = h.mpv; run.mv = m0; /* 藍條等喝完才變長 */ loots(); hero.drink = T; hero.dkM = 1; hero.dkL = 520; SFX('potion', { r:1.15 }); await wait(520); hero.drink = null; hero.dkM = 0; run.mv = null; num(hero.x, hero.y - 27, '+' + Math.round(m1 - m0), '#59a8ff', 13); spark(hero.x, hero.y - 10, 8, FF_BLUE); await wait(160); }
async function healUp(){ const v = Math.min(hero.max - hero.hp, Math.round(hero.max * .25)); skNm = { L:['治癒'], t0:T }; skSeg('治癒', 'cast'); SFX('trust_up', { v:.6 }); await wait(420); hero.hp += v; sync(); num(hero.x, hero.y - 27, '+' + v, '#8ee08a', 13); await wait(260); }
// 血少：僧侶先放治癒，還是不夠才喝血量藥水
async function tend(t){ if (!run.sw && dmHeal(H(), low())) await healUp(); if (low() < DUN_POT && potTot(H())) { if (t) say('血少了，他自己先喝一瓶。'); await drink(); } }
// 怪還手一次（一般攻擊）：不能動、閃、擋，都沒有才挨打
async function foe(f, dx){ const st = run.st; if (R() < cl(.08 + run.hs.eva / 100 + (st.eva > 0 ? .4 : 0), 0, st.eva > 0 ? .9 : .5)) { num(hero.x, hero.y - 26, '閃', '#a8f4ff'); SFX('miss'); hop(hero, hero.x - dx, 4, 160); return; }
  if (st.blk > 0 && R() < .4) { num(hero.x - 8, hero.y - 32, '擋', '#a8d8ff'); skSeg('鐵壁', 'cast', 260); spark(hero.x + hero.dir * 8, hero.y - 10, 7, FF_BLUE); f *= .2; } hurt(f); }
// 頭目要放大招了：冰先裂開、或暈的醒過來，不會帶著冰塊跳過來
async function thaw(B){ if (!(run.st.nc > 0)) return; run.st.nc = 0; const ice = H().br === 'ice'; shake = Math.max(shake, 3); SFX(ice ? 'snip' : 'poof', { r:ice ? .8 : 1.2 }); spark(B.x, B.y - 12, 18, ice ? ['#a8e4ff', '#ffffff', '#6fc3df'] : ['#ffd23a', '#ffffff']); num(B.x, B.y - B.h - 8, ice ? '冰碎了！' : '醒過來了！', '#a8d8ff', 13); await wait(420); }
const stuck = m => { if (!(run.st.nc > 0)) return false; num(m.x, m.y - m.h - 8, '不能動', '#a8d8ff'); return true; };
// 身邊一直在的：鐵壁的盾、逆守之刃的金光、煙；怪身上的冰、暈的星星。剛放的那一招先演完起手才接上
function skAura(){ if (!run || !run.st || kind !== 'run' || run.sw) return; const st = run.st, on = (n, m) => { const l = SKF.ms(n, 'hold'); if (!l || fxs.some(o => o.n === n && T < o.t0 + o.l)) return; if (n === '鐵壁' && fxs.some(o => o.n === '逆守之刃' && T >= o.t0 && T < o.t0 + o.l * .5)) return; /* 盾正在變成劍 */ if (m) SKW.onFoe(c2, n, (T % l) / l, m.x, m.y + 1, hero.dir, Math.max(0, (m.h || 14) - 14) + (m.air || 0)); else SKF.draw(c2, n, 'hold', (T % l) / l, Math.round(hero.x), Math.round(hero.y - (hero.jy || 0) + 1), hero.dir); };
  if (st.blk > 0) on('鐵壁'); if (st.rv > 0) on('逆守之刃'); if (st.eva > 0) on('煙霧彈');
  if (st.nc > 0) { const f = boss && !boss.gone ? boss : mobs.find(m => !m.dead && m.met); if (f && f.hp > 0) on(H().br === 'ice' ? H().job >= 3 ? '暴風雪' : '冰凍' : '龍之咆哮', f); } }
// 一段一段的招式畫面
function skFx(){ fxs = fxs.filter(o => T - o.t0 < o.l); for (const o of fxs) { const k = (T - o.t0) / o.l; if (k < 0 || SKW.twoSh(fxs, o, k)) continue; const m = o.m, h = m && SK_UP[o.n] ? Math.max(0, m.h * .5 - 7) + (m.air || 0) : 0, R0 = Math.round;
    if (o.fly) SKF.draw(c2, o.n, o.s, k, R0(lerp(o.x, m.x - o.d * 4, k)), R0(lerp(hero.y - 10, m.y - 8 - h, k)), o.d); else if (m) SKF.draw(c2, o.n, o.s, k, R0(m.x), R0(m.y + 1 - h), o.d); else SKF.draw(c2, o.n, o.s, k, R0(hero.x), R0(hero.y - (hero.jy || 0) + 1), o.d); } }
// 畫他：分身站在兩邊；偷襲、背刺時先不見，背刺從怪的後面冒出來
function skPerson(){ const cast = fxs.find(o => o.n === '影分身' && o.s === 'cast'), ca = cast ? cl((T - cast.t0 - 120) / 200, 0, 1) : 1; if (run && run.st && run.st.spd > 0 && kind === 'run' && !run.sw && ca > 0) { const f = Math.floor(T / 130) % 4, c = spr(hero.atk != null ? 'h_atk' + hero.atk : hero.walk ? 'h_walk' + f : 'h_idle'); c2.globalAlpha = .6 * ca; [[-16, -3], [15, 2]].forEach(([a, b]) => put(c, hero.x + a * hero.dir, hero.y + 9 + b, hero.dir < 0)); c2.globalAlpha = 1; }
  if (hero.van != null && T >= hero.van) { if (T < hero.van + 900) return; hero.van = null; }   // 最多不見 0.9 秒，免得被別的事打斷後回不來
  const B = hero.bk; if (!B || T >= B.t) { hero.bk = null; person(hero); return; } const x = hero.x, d = hero.dir; hero.x = B.m.x + d * (12 + Math.min(18, (B.m.h || 14) * .6)); hero.dir = -d; person(hero); hero.x = x; hero.dir = d; }
// 招式名：頭上左邊小圖示、右邊名字，跟野外同一塊牌子（skillfx.js）
let skBox = null;
function skName(ox, oy, Z){ skBox = null; if (!skNm) return; const a = T - skNm.t0; if (a > 1100) { skNm = null; return; } const b = bubs.find(b => b.who === hero && b.top != null) /* 他正在說話：招式名放到泡泡上面，不要被蓋住 */, y0 = Math.round(oy + (hero.y - (hero.jy || 0) - (skNm.L.includes('龍之咆哮') ? 88 : 40) /* 龍頭在他頭上，牌子放到龍頭上面 */) * Z), Y = b ? Math.min(y0, Math.round((b.top - b.h) * cv.width / W - 3 * P)) : y0;
  skBox = SKF.tag(c2, skNm.L, a / 1100, ox + hero.x * Z, Y, P, cv.width); c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.globalAlpha = 1; }
// 他被打：f＝他全部血量的幾成（已經照戰力差算過）
function hurt(f, big){ const d = Math.max(1, Math.round(hero.max * Math.min(.5, f) * rnd(.85, 1.15))); hero.hp = Math.max(1, hero.hp - d); hero.took = T; num(hero.x, hero.y - 26, '-' + d, '#ff6a5a', big ? 15 : 11); shake = Math.max(shake, big ? 6 : 1.2); spark(hero.x, hero.y - 9, big ? 8 : 4, FF_RED); SFX('hurt', { r:big ? .85 : sfxR() }); }
const DUN_POT = .4;   /* §D4-藥（方絢 12/28）：副本裡血不到四成自己喝一瓶（原本三成） */ const low = () => hero.hp / hero.max, sync = () => { H().hp = cl(hero.hp / hero.max, .02, 1); };
async function drink(){ const h = H(); if (!potTot(h)) return false; sync(); drinkHp(h); const v = Math.max(1, Math.round(h.hp * hero.max) - hero.hp); loots(); hero.drink = T; SFX('potion'); await wait(900); hero.drink = null; hero.hp = Math.min(hero.max, hero.hp + v); num(hero.x, hero.y - 27, '+' + v, '#8ee08a', 13); spark(hero.x, hero.y - 10, 8, ['#8ee08a', '#dfffd8', '#ff9a8a']); await wait(350); return true; }
// 掉錢：金幣噴出來、彈一下、飛進他身上（fightfx.js 同一套）；碎片自己畫
function gain(x, y, g, sh){ if (g > 0) { ffMoney(x, y, g, T, hero.x > x ? -1 : 1); SFX('coin', { d:420 }); }
  for (let i = 0; i < sh; i++) { const d = { x, y:y - 8, k:shK(kOf()), a:1 }; drops.push(d); const x1 = x + (hero.x > x ? 1 : -1) * (12 + i * 9); (async () => { const y0 = d.y; await tween(420, k => { d.x = lerp(x, x1, k); d.y = lerp(y0, y - 2, k) - Math.sin(k * Math.PI) * 18; }); await wait(700 + i * 120); const X = d.x, Y = d.y; SFX('pick_mat'); await tween(300, k => { d.x = lerp(X, hero.x, k); d.y = lerp(Y, hero.y - 9, k); }, 'in'); d.a = 0; })(); } }
// [圖, 幾下打倒（戰力剛好時）, 打他一下掉幾成血, 高, 離地]
const MOB = { /* 名字後面多一條底線：同一張圖，耐打和傷害照原本站那個位置的怪 */ 'z3c_':[3.2, .05, 13, 9], 'z3a_':[3, .05, 14], z1c:[4.8, .085, 15], z3a:[3.2, .05, 14], z3b:[4, .06, 16], z3d:[4.8, .085, 18], /* 異空裂縫裡的：跟原本站同一個位置的怪一樣耐打、一樣痛，換怪不會變難 */  z0a:[3, .05, 14], z0c:[3.2, .05, 14, 8], z3c:[3.5, .055, 13, 9], mini:[3.5, .06, 13], z1a:[4, .06, 15], z0b:[4.8, .085, 15],
  'z1a_':[3, .05, 15], 'z1c_':[3.2, .05, 15], z1b:[3.5, .06, 15], z1d:[4, .06, 13], 'z1d_1':[3.5, .055, 13], 'z1d_2':[4.8, .085, 13] /* §F3-洞-林 森林的樹洞：耐打和傷害照坑洞同一個位置的怪 */,
  z2b:[3, .05, 14], z2d:[3.2, .05, 14, 8], 'z2b_':[3.5, .06, 14], z2c:[4, .06, 15], 'z2c_1':[3.5, .055, 15], 'z2c_2':[4.8, .085, 15] /* §F3-洞-墓 荒地的古墓：沙蟲、禿鷹（會飛）、木乃伊；耐打和傷害也照坑洞同一個位置的怪 */ };
function mob(k, x, y){ const [n, at, h, air] = MOB[k], m = { k:k.replace(/_.*/, ''), at:at / run.r, h, air:air || 0, x, y, ph:R() * 9 }; m.hp = m.max = Math.round(run.hs.atk * n / run.r * run.hx); mobs.push(m); return m; }
async function fight(L){
  for (const m of L) { run.st.nc = 0; /* 上一隻的冰、暈不帶到下一隻 */ const side = m.x >= hero.x ? 1 : -1, g = gapOf(); hero.dir = side; if (Math.abs(m.x - hero.x) > g) await walk(hero, m.x - side * g, 66);
    if (far()) { await swing(m); if (m.hp > 0 && run.st.nc > 0) await walk(hero, m.x - side * 21, 66); /* 結冰了：換他走過去 */ else if (m.hp > 0) { const x0 = m.x; await tween(320, k => m.x = lerp(x0, hero.x + side * 21, k)); } } else { const x0 = m.x; await tween(240, k => m.x = lerp(x0, hero.x + side * 21, k)); }
    let n = 0; while (m.hp > 0) { await swing(m); if (m.hp <= 0) break; await wait(100);
      if (++n % 2 === 1) { if (stuck(m)) await wait(260); else { m.att = T; await wait(140); await foe(m.at, side * 3); await wait(200); } await tend(); if (low() <= .13) return false; } }
    m.dead = T; SFX('poof', { d:80 }); dust(m.x + side * 6, m.y, 7); const lastM = m === L[L.length - 1], lv0 = H().lv, v = dunKill(run.room, L.indexOf(m)); if (run.k === 2) { if (v) { orbs(m.x, m.y - 6, 4); num(m.x, m.y - m.h - 8, `+${fmt(v)} 經驗`, '#8fd0ff', 12); loot.xp += v; loots(); if (H().lv > lv0) wait(700).then(() => lvShow(H().lv)); } } else { gain(m.x + side * 4, m.y, v, lastM ? run.sh[run.room] : 0); if (v) { loot.gold += v; loots(); } } await wait(420); }
  await wait(900); mobs = mobs.filter(m => !m.dead); return true; }
function bossBar(){ if (boss) D.bhp.style.width = Math.max(0, boss.hp / boss.max * 100) + '%'; }
const mood = (t, c) => { D.bst.textContent = t; D.bst.className = 'dbst ' + (c || ''); };
const guide = () => zgLead();   // 教學關掉：第一次也不放慢、不多寫一行

// ================= 地震、塌洞 =================
async function sQuake(end){ reset(); scene = 'field'; cam.x = 150; cam.y = -8; look(150, -8); agent.x = 30; hero.x = 128; agent.dir = 1; hero.dir = -1;   // 他在草原上喊你，你從左邊跑過來
  say('他在草原上叫你，你跑過去。'); shake = .9; const b0 = bub(hero, '老闆，你看！這裡的地在動！', 2300); await walk(agent, 104, 62); await b0; hero.dir = 1; shake = 1.2; SFX('thunder', { r:.55, v:1.2 });
  tween(1500, k => { crack = k; shake = 1.2 + k * 4; if (R() < .4) dust(200 + rnd(-24, 24), rnd(-2, 10), 1); }); await wait(250); hero.emo = ['驚訝', T + 1800]; await wait(150); say('地面突然一陣劇烈震動！'); hero.crouch = agent.crouch = 1; await wait(1250);
  shake = 9; SFX('door_slam', { r:.6, v:1.3 }); SFX('thunder', { r:.8, d:80 }); breakGround(); dunBroke(); look(182, 20); await wait(1700); hero.crouch = agent.crouch = 0; await wait(300);
  await bub(hero, '……草原，凹下去了？', 1900); await walk(hero, 176, 40); hero.lean = 1; hero.emo = ['疑惑', T + 1600]; look(190, 34); await wait(1000);
  bub(hero, '下面有個洞，還有風吹上來。我想下去看看！', 1e9);
  await choose('草原塌了一塊，露出一個坑洞。', [{ t:'走，去看看', c:'au' }]); clearBub(); hero.lean = 0; close(); end(); }
function breakGround(){ holeOpen = true; crack = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) chunks.push({ sx:384 + i * 6, sy:140 + j * 10, w:6, h:10, x:184 + i * 6, y:j * 10, vx:(i - 2.5) * 5, vy:rnd(-46, -8), t0:T + Math.abs(i - 2.5) * 55 + j * 40, r:rnd(-5, 5) }); dust(200, 6, 46, 1.7); }

// ================= §F3-洞-林 老樹上的網掉下來、露出樹洞（只演一次） =================
async function sTree(end){ reset(); scene = 'field'; webT = T; cam.x = 178; cam.y = -26; look(178, -26); agent.x = 60; hero.x = 158; agent.dir = 1; hero.dir = 1; webT = 1e12;   // 他站在老樹前面喊你，你從左邊跑過來
  say('他在森林裡叫你，你跑過去。'); const b0 = bub(hero, '老闆，你看！這棵老樹的蛛網在動！', 2300); await walk(agent, 134, 62); await b0; look(196, -34, 1.06);
  webT = T; say('整片蛛網抖個不停……'); SFX('rattle', { v:.7 }); tween(1200, k => { shake = .6 + k * 1.6; }); hero.emo = ['驚訝', T + 1800]; await wait(1300); say('絲一條一條斷掉了！');
  for (let i = 0; i < 11; i++) { SFX('snip', { r:.8 + i * .05, v:.5, gap:40 }); if (i % 3 === 0) shake = 2; await wait(210); }
  dunTreeOpen(); shake = 5; SFX('poof', { r:.6 }); dust(200, -8, 26, 1.4); await wait(700); webT = null; holeOpen = true; say('樹根中間，露出一個黑黑的洞。'); await wait(500);
  hero.emo = ['驚訝', T + 1500]; [0, 1, 2, 3].forEach(i => { (async () => { await wait(i * 190); const s = i % 2 ? -1 : 1, d = { x:200, y:-10, k:'mini0', a:1 }; drops.push(d); if (!i) SFX('sweep', { r:1.5, v:.5 }); await tween(1500 + i * 120, k => { d.x = lerp(200, 200 + s * 150, k); d.y = lerp(-10, 6 + i * 3, Math.min(1, k * 4)); d.k = 'mini' + Math.floor(T / 90) % 2; }); d.a = 0; drops = drops.filter(q => q !== d); })(); }); await wait(2200);
  await walk(hero, 184, 40); hero.lean = 1; hero.emo = ['疑惑', T + 1400]; look(198, -24, 1.12); await wait(900); bub(hero, '裡面好深……都是絲。我想進去看看。', 1e9);
  await choose('森林的老樹露出一個樹洞。', [{ t:'好，準備一下', c:'au' }]); clearBub(); hero.lean = 0; close(); end(); }

// ================= 洞口：選難度、走進洞；從打到一半的那一關接著打 =================
async function sRun(again){ const d0 = dun(), h = H(); tkK = d0.run ? d0.run.k || 0 : d0.gk || 0; const K = tkK, rf = isRf(K); reset(); holeOpen = true; if (rf) RFB.make(K);
  if (!d0.run) { hero.x = 176; agent.x = 156; cam.x = 190; cam.y = 30; look(190, 34); if (again) await sRest(again, rstM);
    if (!dtkN(K) && !(d0.gsp && dtkSp(K))) { if (!dtkSp(K)) { await choose(`今天的${DUN_TNM[K]}用完了。`, [{ t:homeN(), c:'au' }]); return sBye(); }   // 平常不會走到這裡（沒票排不進來）
      if (await choose(`${DUN_TNM[K]}用完了。要用 1 張特殊票券嗎？`, [{ t:'用 1 張', s:`還有 ${d0.sp} 張`, c:'au' }, { t:'先不要' }], 2)) return sBye(); d0.gsp = 1; }
    let i = 0, sw = 0; const g0 = d0.seen = d0.seen || {}, tip = (t, u) => { if (!guide() || g0.sw) return u; g0.sw = 1; return t; };
    if (rf) { const q = swOf(K), v = dkV(K); bub(hero, '我準備好了。', 1e9); if (q) { const w = dkW(K), nx = w > q.w && w >= ((d0.tp || {})[K] || 0) /* 打輸退回來的那級不叫下一級 */;
      sw = await choose(tip(`打贏過的可以掃蕩，不用你按指針。${v > q.v ? `想拿更多，就打${nx ? '下一級' : dgT(w)}。` : ''}${dkCv(K, 1)}`, `${nx ? '要打下一級，還是掃蕩？' : '要自己打，還是掃蕩？'}${dkCv(K, 1)}`), [{ t:nx ? '下一級' : `打${dgT(w)}`, s:`${nx ? dgT(w) + '，' : ''}打贏拿 ${dkT(K, v)}`, c:v >= q.v ? 'au' : '' }, { t:'掃蕩', s:`${dgT(q.w)}，直接拿 ${dkT(K, q.v)}`, c:v >= q.v ? '' : 'au' }], 2); } else await choose(`${dunGet(K)}。${dkCv(K)}`, [{ t:'下去', s:`用 1 張${DUN_TNM[K]}`, c:'au' }]); }
    else for (;;) { bub(hero, '我準備好了。這次走哪一種？', 1e9); const best = dF(K).best, sub = ['第一次先來這', '打得比較辛苦', '很容易被打退'];
      i = await choose('要他挑戰哪一種？方塊是頭目會掉的套裝顏色。', DUN_N.map((n, k) => ({ t:n, s:k > best + 1 ? `先打贏${DUN_N[k - 1]}` : sub[k], sw:DUN_COL[k].map((p, c) => [p, c]).filter(q => q[0] > 0).map(q => Math.min(q[1], DUN_CMAX)).filter((c, j, L) => L.indexOf(c) === j), off:k > best + 1, c:k ? '' : 'au' })), 3);
      if (!swOf(K, i)) break; const j = await choose(tip('打贏過的可以掃蕩，不用你再喊。', `${DUN_N[i]}打贏過了。要自己打，還是掃蕩？`), [{ t:'自己打', c:'au' }, { t:'掃蕩' }, { t:'重選' }], 3); if (j < 2) { sw = j; break; } }
    if (sw) { clearBub(); const g = dunSweep(i, K); return g ? sSweep(K, g) : sBye(); }
    clearBub(); if (!dunBegin(i, K)) return sBye(); begin(); loots(); tkt(1); say(`他自己下去打，你在${holeN(K)}口當軍師。`); btn([{ t:'他往下爬…', off:1 }]); bub(agent, K === 1 ? '把金幣拿回來！' : K === 2 ? '把那些晶石敲下來！' : ['小心點喔！', '這次的怪比較痛，小心！', '不行就上來，別硬撐！'][i], 1700); await wait(500); hero.armed = 1; tween(900, k => fog[0] = 1 - k); follow(hero, -4); agent.dir = 1; await climb(hero, SX[0], FL[0]); await wait(200); }
  else { begin(); loots(); agent.x = 156; hero.armed = 1; const r = run.room; for (let k = 0; k <= r; k++) fog[k] = 0; hero.x = SX[r]; hero.y = FL[r]; cam.x = hero.x; cam.y = hero.y - 4; follow(hero, -4); if (r === 2) mkBoss(); bub(hero, '繼續！', 1200); await wait(900); }
  while (run.room < 2) { const r = run.room; if (!mobs.length) spawn(r); say(r ? KD[K].r2 : '第 1 關：他自己打，你看著就好。'); btn([{ t:'他正在打…', off:1 }]); bub(hero, r ? KD[K].s2 : any(['有怪！我來！', '這裡交給我！']), 1500); await wait(800);
    if (!await fight(mobs.slice())) return sFlee(1); hero.emo = ['開心', T + 1500]; sync(); const lv0 = H().lv, g = dunRoom(r); if (H().lv > lv0) lvShow(H().lv); loot.gold += g.g; loot.sh += g.sh; loots();
    if (g.first) bub(hero, K === 4 ? '這段繃帶織著金線。先收著。' : K === 3 ? '這片蛛絲會發亮。先收著。' : '撿到亮亮的碎片。這個先收著。', 2600);
    const n = potTot(h), full = hero.hp >= hero.max, c = await choose(`第 ${r + 1} 關過了！他的血剩 ${hero.hp}／${hero.max}。`, [{ t:'喝藥水再走', s:n ? full ? '血是滿的' : `還有 ${n} 瓶` : '喝完了', off:!n || full, c:!full && n && low() < .7 ? 'au' : '' }, { t:'直接衝', s:'藥水省下來', c:full || !n || low() >= .7 ? 'au' : '' }, { t:'先撤退', s:K === 2 ? '拿到的經驗都算數' : '撿到的都帶走' }], 3);
    if (c === 2) return sFlee(0); if (c === 0) { btn([{ t:'他在喝藥水…', off:1 }]); await drink(); sync(); dunSnap(); }
    if (r === 0) { say(K === 2 ? '他抓著繩子，爬到下面那座島。' : K === 4 ? '他順著石階再往下走。' : '他從牆邊的洞再往下爬。'); btn([{ t:'往第 2 關…', off:1 }]); spawn(1); tween(900, k => fog[1] = 1 - k); await climb(hero, SX[1], FL[1]); }
    else { btn([{ t:'往最底下…', off:1 }]); say(KD[K].dn); mkBoss(); tween(900, k => fog[2] = 1 - k); await climb(hero, SX[2], FL[2]); } run.room = r + 1; }
  return sBoss(); }
function begin(r = dun().run){ run = { k:r.k || 0, d:r.d, w:r.w || 0, room:r.r, sh:r.sh, m:r.m, r:cl(power(H()) / (r.P || dunD(r.d, r.k)), isRf(r.k) ? .1 : .35 /* 金錢、經驗會一直變強，不能太早停住 */, 4), hs:hStats(H()), hx:dmHp(H()), MX:dmMp(H()), st:dmNew() }; loot = { gold:r.g || 0, sh:r.s || 0, xp:Math.round(r.xg || 0) }; }
function spawn(r){ const y = FL[r]; run.m[r].forEach((k, i) => mob(k, r ? 290 - i * 32 : 236 + i * 28, y)); }
function mkBoss(){ run.st.nc = 0; /* 上一隻的冰、暈不帶到頭目身上 */ mobs = []; const K = run.k; boss = { x:286, y:FL[2], h:K ? 40 : 36, pose:'idle', jy:K === 3 ? 92 : 0 /* 還在洞頂上面 */, k:K, tone:isRf(K) ? 'n' : TONE[run.d] }; if (K === 4) { boss.x = TCX; boss.jy = -44; boss.ns = 1; tb = { shut:1, wall:0, fl:null, shk:0 }; }   /* §F3-洞-墓：牠還躺在蓋著的石棺裡 */ mkArt(K); D.bnm.textContent = KD[K].b; boss.hp = boss.max = Math.round(run.hs.atk * 22 / run.r * run.hx); }

// 連著打：在洞口坐下休息，回一些血（dungeon.js dunAgain 已經加好了，這裡只演）
async function sRest(v, mv = 0){ hero.crouch = 1; agent.x = 154; say(`他在${holeN(tkK)}口坐下，休息一下。`); hero.emo = ['累', T + 1300]; await wait(1300); if (v > 0) { num(hero.x, hero.y - 24, '+' + v, '#8ee08a', 13); spark(hero.x, hero.y - 8, 8, ['#8ee08a', '#dfffd8', '#ff9a8a']); SFX('potion'); } if (mv > 0) { await wait(250); num(hero.x + 12, hero.y - 34, '+' + mv, '#59a8ff', 13); spark(hero.x, hero.y - 8, 6, FF_BLUE); } await wait(900); hero.crouch = 0; hero.emo = ['開心', T + 900]; await wait(400); }
async function sBye(){ clearBub(); dun().go = null; dun().gsp = 0; D.fade.style.opacity = 1; await wait(450); close(); dunHome(0); }
// 打贏之後：還有票就問再打一次；票用完了，太累、受傷就停，不然給看廣告的按鈕（廣告接好之前不會出現）；都沒有就回村。回傳 1＝已經去打下一趟
async function after(K, txt, home, sw){ const h = H(); let note = '';
  for (;;) { const fit = dunFit(h, Math.min(1, h.hp + DUN_NUM.rest)), n = dtkN(K), sp = dtkSp(K), ad = dtkAdOk(K), fr = ad && DUN_AD.free() /* 買了去廣告：免費的先領 */, H1 = { t:home, c:'' },
      lack = [h.hp + DUN_NUM.rest < DUN_NUM.needHp && `血不到${DUN_NUM.needHp - DUN_NUM.rest > .49 && DUN_NUM.needHp - DUN_NUM.rest < .51 ? '一半' : ` ${Math.round((DUN_NUM.needHp - DUN_NUM.rest) * 100)}%`}`, h.sta < DUN_NUM.needSta && `體力不到 ${DUN_NUM.needSta}`].filter(Boolean).join('、'), why = !n && !sp && !ad ? `今天的${DUN_TNM[K]}用完了，${dtkWhen()}。` : lack ? lack + '，這次不能接著打。' : '';   // 不能再打的原因要寫出來
    let j = 1, use = 0; if (!fit) { clearBub(); bub(hero, !n && !sp && !ad ? '今天先到這裡！' : h.sta < DUN_NUM.needSta ? '今天先到這裡，我有點累了。' : '今天先到這裡，傷要先養好。', 1e9, 0, isRf(K) ? 26 : 54); await choose(txt + why, [{ ...H1, c:'au' }]); }
    else if (n || sp && !fr) { use = !n; j = await choose(txt, [{ t:n ? '再打一次' : '用特殊票券再打一次', s:n ? `${DUN_TNM[K]}還有 ${n} 張` : `還有 ${dun().sp} 張，每個副本一天最多用 ${DUN_NUM.spMax} 張`, c:'au' }, H1], 2); }
    else if (ad) { j = await choose(txt + note, [{ t:dtkAdT(K).split('\n')[0], s:dtkAdT(K).split('\n')[1], c:'au' }, H1]); if (!j) { const ok = await dtkAd(K); note = '這次沒有拿到。'; if (!ok) continue; tkt(1); await wait(600); /* 看完直接接著打，不用再按 */ } }
    else await choose(`${txt}今天的${DUN_TNM[K]}用完了，${dtkWhen()}。`, [{ ...H1, c:'au' }]);
    if (j) return 0; const b = hero.hp, m0 = H().mpv || 0; clearBub(); D.fade.style.opacity = 1; dunAgain(K, use, sw); rstM = sw ? 0 : Math.round((H().mpv || 0) - m0); await wait(500); follow(null); await sRun(sw ? 0 : Math.max(1, Math.round(h.hp * hero.max) - b)); return 1; } }
async function sFlee(auto){ const tb8 = !!(auto && boss && run && run.k === 4 && run.room === 2); if (run) run.st = dmNew(); /* 盾、煙收掉 */ slow = 1; D.bar.style.display = 'none'; clearBub(); hero.wrap = 0; hero.hid = 0; hero.star = 0; bandE = null; if (tb) tb.shk = 0; D.ms.style.display = 'none'; btn([{ t:kOf() === 3 ? '他順著絲往上爬…' : kOf() === 4 ? '他順著石階往上跑…' : '他往上爬…', off:1 }]); D.boss.style.display = 'none'; tkt(); say(auto ? '血太少，他自己決定先出來。' : '你叫他先回來。'); bub(hero, auto ? '不行了……我先上去！' : '好，先回去！', 1500); sync(); const got = { ...loot, xp:Math.round(dun().run && dun().run.xg || 0) }, K = kOf(), dn = dunFled(auto); if (auto && boss && run && run.room === 2) { look(260, FL[2] - 14); follow(null); if (K !== 4) boss.jy = 0; /* 石棺王可能還站在石棺後面，不動牠 */ boss.mark = null; const q = boss.hp / boss.max, lie = q <= .35; /* 照牠剩多少血演 */ boss.pose = lie ? 'tired' : 'idle'; boss.glow = null; boss.emo = lie ? ['累', T + 1e9] : null; say(lie ? '牠也累得趴下來了。' : q <= .7 ? '牠也受了不少傷。' : '牠還很有力氣，不過也受了點傷。'); await wait(700); } await wait(900); hero.atk = null; D.fade.style.opacity = 1; await wait(450); follow(null); hero.x = 176; hero.y = 0; hero.jy = 0; mobs = []; boss = null; cam.x = 180; cam.y = 14; look(180, 14); hero.armed = 0; agent.x = 146; agent.dir = 1; hero.dir = -1; clearBub(); D.fade.style.opacity = 0; await wait(300); hero.emo = ['累', T + 1e9]; btn([]); if (dn) { say(`頭目退回${dgT(dkW(K))}。`); SFX('ui_ask', { r:.8 }); await banner('下次會好打一點', `頭目弱了一點，${dunGet(K)}`, 2300); }
  hero.emo = ['累', T + 1e9]; if (tb8) { const t = tbLine(8); if (t) bub(hero, t, 1e9, 0, 30); }   /* §F3-洞-墓：被石棺王打退，照他的個性說一句 */ await choose(`${auto ? '他撐不住，先出來了。' : '他先出來了。'}沒受重傷，但下週要休息。${dn ? `頭目退回${dgT(dkW(K))}，下次${dunGet(K)}。` : ''}${got.gold || got.sh ? `撿到的金幣${got.sh ? '和碎片' : ''}都帶出來了。` : ''}${got.xp ? `拿到的 ${fmt(got.xp)} 經驗都算數。` : ''}${dunBags().length ? `前面贏的套裝，回${homeW()}再打開。` : ''}`, [{ t:'回去休息', s:dtkOk(K) ? '休息完就能再來' : `${DUN_TNM[K]}用完了，${dtkWhen()}`, c:'au' }]); close(); dunHome(0); }

// ================= §F3-洞-招 金蟾、蝸牛的大招：時機條（方絢 12/26；草原的地鼠王普通不用，困難、惡夢用） =================
const GRD = [['Perfect', '#ffd23a'], ['Great', '#8ee08a'], ['Nice', '#8fd0ff'], ['Miss', '#ff6a5a']], NB = DUN_NUM.bar;
// §F3-洞-招-滑（方絢 12/29「指針不夠移動的平滑」）：指針用「滑」的移（transform），不改位置，下方面板不用每一下重排。
//   跑的時候（barRun）交給瀏覽器自己滑過去，洞裡的畫面再重，指針也照螢幕每一下走；每一下跟遊戲時間 T 對一次，差超過 8 毫秒就拉回來（卡了一大下、教學放慢都跟得上）。
//   按下去準不準還是只看 T（beat 的 kAt），跟以前一樣；瀏覽器不會這種滑法時，退回每一下自己擺
let brW = 0, brA = null;
const barPx = k => `translateX(${((BR.v ? 1 - k : k) * brW).toFixed(2)}px)`, barSet = k => { D.ptr.style.transform = barPx(k); };
const barStop = () => { if (brA) { try { brA.cancel(); } catch (e) {} brA = null; } };
const barShow = v => { D.bar.style.visibility = v ? 'visible' : 'hidden'; }, barAt = k => { barStop(); barSet(k); };
// ms＝遊戲時間跑一條多久；fake＝跑到三成停 0.6 秒再用 0.3 秒縮回去（跟 beat 的算法同一份）。slow＝教學放慢，真的時間要除回去
function barRun(ms, fake, STOP){ barStop(); const e = D.ptr, s = slow || 1; if (!e.animate) return; const tot = fake ? STOP * ms + 900 : ms;
  try { brA = e.animate(fake ? [{ transform:barPx(0), offset:0 }, { transform:barPx(STOP), offset:STOP * ms / tot }, { transform:barPx(STOP), offset:(STOP * ms + 600) / tot }, { transform:barPx(0), offset:1 }] : [{ transform:barPx(0) }, { transform:barPx(1) }], { duration:tot / s, easing:'linear', fill:'forwards' }); brA.t0 = T; brA.s = s; brA.al = 0; } catch (e) { brA = null; } }
// 每一下對時：剛起跑對一次，之後差太多才拉。回 false＝沒有在滑，要自己擺
function barSync(){ const a = brA; if (!a) return false; try { const want = (T - a.t0) / a.s, c = a.currentTime; if (a.pending) return true; if (!a.al || c == null || Math.abs(c - want) > 8) { a.currentTime = want; a.al = 1; } } catch (e) { barStop(); return false; } return true; }
// BR＝這一條：c 指針跑到幾成時最準、v 從右邊跑過來。k 一律是「跑了幾成」，畫出來才看方向
let BR = { c:.5, v:0 }, brX = .5;
const gradeOf = k => { const i = NB.w.findIndex(w => Math.abs(k - BR.c) <= w / 2 + 1e-6); return i < 0 ? 3 : i; };
// 指針開跑以前先把條擺出來，看得到亮格在哪（方絢 12/26「沒有隨機的地方出現？」）。f＝這一招第一次教：固定在正中間、左到右；rev＝這個難度會不會反過來跑。一次只教一件：先教換位置，再教反過來跑。回傳要多寫的那一句
function aim(seen, f, rev, solo){ const g = guide(), p = g && !seen.pos; let v = 0, c = .5; if (!f) { v = rev && !p && !solo && R() < NB.rev ? 1 : 0; do c = rnd(...NB.pos); while (Math.abs((v ? 1 - c : c) - brX) < .1); } brX = v ? 1 - c : c; BR = { c, v };
  [...D.bar.querySelectorAll('i')].forEach((e, i) => { const w = NB.w[2 - i]; e.style.left = (brX - w / 2) * 100 + '%'; e.style.width = w * 100 + '%'; }); D.bar.classList.toggle('rv', !!v); /* 起跑那頭的小箭頭 */ barShow(1); brW = D.bar.clientWidth || brW; /* 條有多寬：一招量一次 */ barAt(0); const tp = !f && !solo && p, tv = v && g && !seen.rev; BR.learn = () => { if (tp) seen.pos = 1; if (tv) seen.rev = 1; }; return tp ? '亮的那格會換位置，看準再按！' : tv ? '這次從右邊跑過來！' : ''; }
// 跑一條（先叫 aim 擺好），回傳 0 Perfect、1 Great、2 Nice、3 Miss。L＝按鈕、need＝要按第幾顆；fake＝指針跑到三成停住再縮回去，沒按回 -1；step(k)＝跑的時候頭目跟著動
const beat = (L, need, ms, fake, step) => new Promise(res => { const g0 = gen, t0 = T, STOP = .3; let done = 0; barShow(1); barAt(0); barRun(ms, fake, STOP);
  const kAt = () => (T - t0) / ms, end = (g, k) => { if (done || g0 !== gen) return; done = 1; barAt(cl(k, 0, 1)); btn([{ t:'看牠的臉色……', c:'wait', off:1 }]); if (g >= 0) { num(hero.x + 12, hero.y - 42, GRD[g][0], GRD[g][1], 16); } BR.learn && BR.learn(); res(g); };
  btn(L, L.length > 1 ? 2 : 0).forEach((e, i) => { const f = () => { const t = T - t0; if (t < NB.grace || fake && t >= STOP * ms && t < STOP * ms + 250 /* 剛停住：手已經按下去的不算 */) return; end(fake || i !== need ? 3 : gradeOf(kAt()), fake ? STOP : kAt()); }; e.onpointerdown = f; e.onclick = v => { if (!v.detail) f(); } /* 用手按的只看按下去那一刻；放開不再算一次。鍵盤照收 */; });
  if (fake) tween(STOP * ms + 900, () => { if (done) return; if (barSync()) return; const t = T - t0 - STOP * ms; barSet(t < 0 ? kAt() : t < 600 ? STOP : STOP * (1 - (t - 600) / 300)); }).then(() => end(-1, 0));
  else tween(ms, k => { if (done) return; if (!barSync()) barSet(k); if (step) step(k); }).then(() => end(3, 1)); });
// 判定完他怎麼反應：Perfect 沒事；Great、Nice 擦到，站得住；Miss 被撞倒
async function took(g){ if (!g) { num(hero.x, hero.y - 20, '閃開！', '#a8f4ff', 13); return; } hurt(NB.dmg / run.r * NB.hit[g], g === 3); if (g === 3) { hero.down = 1; await hop(hero, Math.max(150, hero.x - 14), 12, 340); await wait(450); hero.down = 0; bub(hero, '好痛！', 800); } else { await hop(hero, hero.x - 6, 5, 200); bub(hero, any(['擦到了！', '慢了一點！']), 900); } }
// 每一招之間：血少先喝藥水，血太少又沒藥水就撤退（回 false）
async function hold(){ slow = 1; hero.crouch = 0; await wait(350); await tend(1); return low() > .13; }
function angry(B, F, cx, t){ B.glow = T; B.emo = ['生氣', T + 1e9]; mood('生氣了！', 'r'); shake = 2; SFX('ui_ask', { r:.7, v:1.2 }); look(238 + cx, F - 14, 1.02); say(t); }
async function back(B, F){ if (B.x !== 292) { await hop(B, 292, 26, 340); dust(B.x, F + 2, 6); } if (Math.abs(hero.x - 196) > 4) await walk(hero, 196, 150); hero.dir = 1; }
async function moves(B, F, cx, seen){ return run.k === 3 ? diveMv(B, F, cx, seen) : !run.k ? moleMv(B, F, cx, seen) : run.k === 1 ? toadMv(B, F, cx, seen) : snailMv(B, F, cx, seen); }
// 金蟾：連跳幾下照級數（duntix.js dkLeap）；看過真的以後，三成機會先鼓肚子騙一次（一輪最多一次，後面一定接真的）
async function toadMv(B, F, cx, seen){ const ms = dkMs(run.w), n = dkLeap(run.w), L = [{ t:'快躲！', c:'dodge' }], rev = dkRev(run.w);
  if ((seen.bar && seen.pos || !guide()) && R() < NB.fake) { const f = guide() && !seen.fake; await back(B, F); B.pose = 'puff'; mood('鼓起肚子……', 'r'); SFX('ui_ask', { r:.9 }); const tip = aim(seen, 0, rev, f || guide() && !seen.rev /* 反過來跑只在真的那招教 */); say(f ? '牠臉頰鼓鼓的，身體沒有變紅。指針停住就是騙人的，別按！' : tip || '牠鼓起肚子……'); await wait(450); if (f || tip) slow = .55; const g = await beat(L, 0, ms, 1); slow = 1; seen.fake = 1;
    if (g < 0) { barShow(0); B.pose = 'idle'; bub(B, '嗝～', 900, 0, 44); SFX('poof', { r:.6 }); parts.push(...[0, 1, 2].map(i => ({ x:B.x - 18 - i * 5, y:F - 26 - i * 3, g:-14, s:3, c:'#dff0b0', t0:T, l:700, fl:1e4 }))); await wait(500); bub(hero, any(['牠騙人！', '嚇我一跳……']), 1100); await wait(700); }
    else { hop(hero, hero.x, 14, 380); await wait(300); B.pose = 'slam'; tongue = { t0:T, x:hero.x, y:F - 10 }; SFX('hit_crit', { r:1.3 }); await wait(130); say('那是騙人的！被舌頭打到了。'); await took(3); tongue = null; barShow(0); }
    if (!await hold()) return false; }
  for (let i = 0; i < n; i++) if (!await leap(B, F, cx, seen, { ms, rev, L, f:guide() && !seen.bar, key:'bar', say:i ? '還有一下！' : n > 1 ? '牠生氣了！會連跳！' : '牠生氣了！', w:i ? 300 : 450 })) return false;
  return true; }
// 跳到他頭上（金蟾、困難和惡夢的地鼠王）：指針跑到最準那格時剛好在他頭上，判定出來才落地
async function leap(B, F, cx, seen, o){ await back(B, F); B.pose = 'wind'; const tip = aim(seen, o.f, o.rev); angry(B, F, cx, o.f ? '牠要跳過來了！指針跑到亮的地方時按「快躲！」，越準越好。' : tip || o.say); await wait(o.w); B.mark = hero.x; if (o.f || tip) slow = .55;
  const x0 = B.x, tx = hero.x + 14, c = BR.c, g = await beat(o.L, 0, o.ms, 0, k => { B.x = lerp(x0, tx, EZ.io(cl(k / c, 0, 1))); B.jy = EZ.out(cl(k / c * 1.1, 0, 1)) * 58; }); slow = 1; seen[o.key] = 1; B.emo = null;
  if (!g) { hero.trail = 1; SFX('miss'); hop(hero, Math.max(150, hero.x - 30), 17, 340).then(() => { hero.trail = 0; hero.dir = 1; }); } const x1 = B.x, y1 = B.jy; await tween(170, k => { B.x = lerp(x1, tx, k); B.jy = y1 * (1 - k); }, 'in'); B.jy = 0; B.glow = B.mark = null; B.pose = 'slam'; shake = 9; flash = .3; SFX('gate_hit', { v:1.2 }); dust(B.x - 12, F + 2, 26, 1.8); rocks(); await took(g); await wait(250); barShow(0); return hold(); }
// 地鼠王困難、惡夢：一輪跳一下，沒有連跳和假動作（方絢 12/26「可以」）；普通還是 1.5 秒的「快躲！」（sBoss）
const moleMv = (B, F, cx, seen) => leap(B, F, cx, seen, { ms:NB.set[run.d], rev:run.d >= NB.revFrom[0], L:[{ t:'快躲！', c:'dodge' }], f:guide() && !seen.mbar, key:'mbar', say:'牠生氣了！', w:450 });
// 蝸牛：滾過來要跳、甩石頭要蹲。第一次先只教滾、下一輪只教甩，兩種都看過才混著出；秒數、一輪幾招、會不會反過來跑，都跟金蟾一樣照級數（方絢 12/29）
async function snailMv(B, F, cx, seen){ const ms = dkMs(run.w), L = [{ t:'跳起來！', c:'dodge' }, { t:'蹲下！', c:'go' }], tch = guide() && !seen.roll ? 0 : guide() && !seen.toss ? 1 : -1, n = tch < 0 ? dkLeap(run.w) : 1;
  for (let i = 0; i < n; i++) { const m = tch < 0 ? (R() < .5 ? 0 : 1) : tch, f = tch >= 0; await back(B, F); B.pose = m ? 'wind' : 'roll'; B.fast = 0; const tip = aim(seen, f, dkRev(run.w)); angry(B, F, cx, (m ? f ? '殼上的晶石在抖，牠要甩過來了！指針跑到亮的地方時按「蹲下！」。' : '牠要甩晶石！' : f ? '牠縮進殼裡，要滾過來了！指針跑到亮的地方時按「跳起來！」。' : '牠要滾過來了！') + tip); if (!m) B.emo = null;
    const shk = setMv(B, F, m); await wait(i ? 350 : 550); if (f || tip) slow = .55; const g = await beat(L, m, ms, 0, shk); slow = 1; if (m) seen.toss = 1; else seen.roll = 1; B.emo = null; B.glow = null;
    if (m) await toss(B, F, g); else await roll(B, F, g); await wait(250); barShow(0); if (!await hold()) return false; }
  return true; }
const setMv = (B, F, m) => { let q = 0; return () => { if (T - q < 110) return; q = T; if (m) parts.push({ x:B.x + rnd(-4, 18), y:F - 44, g:60, s:2, c:any(['#f2c14e', '#6fc3df', '#b58be0']), t0:T, l:420, fl:F }); else dust(B.x + 12, F + 2, 2); B.fast = 1; }; };
async function roll(B, F, g){ const x0 = B.x, hx = hero.x; SFX('gate_hit', { r:1.2, v:.8 }); if (!g) { hero.trail = 1; hop(hero, hx + 6, 40, 520).then(() => { hero.trail = 0; dust(hero.x, F + 2, 6); }); await tween(520, k => { B.x = lerp(x0, 146, k); if (R() < .4) dust(B.x + 14, F + 2, 1); }); shake = 7; SFX('gate_hit', { r:.8 }); dust(146, F + 2, 14); num(hero.x, hero.y - 20, '閃開！', '#a8f4ff', 13); await wait(250); B.pose = 'idle'; return; }
  if (g < 3) hop(hero, hx, 16, 380); await tween(300, k => { B.x = lerp(x0, hx + 20, k); }, 'in'); shake = 6; SFX('gate_hit', { v:1.1 }); const H2 = took(g); await tween(260, k => { B.x = lerp(hx + 20, 262, k); B.jy = Math.sin(k * Math.PI) * 10; }); B.jy = 0; B.pose = 'idle'; await H2; }
async function toss(B, F, g){ B.pose = 'slam'; shake = 3; SFX('door_slam', { r:1.3 }); if (g < 3) hero.crouch = 1; const hx = hero.x, up = !g ? 1 : 0;   // 蹲好了：晶石從頭上飛過去
  await Promise.all([0, 1, 2].map(async i => { await wait(i * 110); const d = { x:B.x, y:F - 34, k:'mem' + i, a:1, r:0 }, x1 = up ? 134 - i * 4 : hx + 4 - i * 3, y1 = up ? F - 22 : F - 8; drops.push(d); await tween(up ? 520 : 330, k => { d.x = lerp(B.x, x1, k); d.y = lerp(F - 34, y1, k) - Math.sin(k * Math.PI) * 14; d.r = -k * 9; }); if (up) { SFX('hurt', { r:.5, v:.4 }); dust(d.x, F - 10, 4); } else if (!i) { shake = 5; SFX('gate_hit', { r:1.3 }); } d.a = 0; }));
  drops = drops.filter(d => !/^mem/.test(d.k)); hero.crouch = 0; await took(g); B.pose = 'idle'; }
// ================= §F3-洞-林 織巢大蛛：吐絲纏住 → 「掙脫！」連點 → 撲下來（方絢 12/29） =================
// 會退的進度條：need 下點滿；停手超過 0.4 秒開始退，每 0.4 秒退一下。時間照洞裡的 T 算，切到別的 App 再回來接著倒數
const mash = (sub, need, ms, step, lose) => new Promise(res => {   /* step(k, back)＝倒數時每一格叫一次（k 過了幾成、back 這一格進度條在退），古墓用來演他被拖向石棺；lose＝沒點滿時按鈕上寫什麼 */ const g0 = gen, e = btn([{ t:'掙脫！', s:sub, c:'dodge' }])[0], fill = D.ms.firstChild, b = D.tm.firstChild; let p = 0, tp = T, tl = T, done = 0; const show = () => fill.style.transform = `scaleX(${Math.min(1, p / need).toFixed(4)})`, end = v => { if (done || g0 !== gen) return; done = 1; D.tm.style.display = D.ms.style.display = 'none'; btn([{ t:v ? '掙脫了！' : lose || '被絲纏住了……', c:'wait', off:1 }]); res(v); };
  D.ms.style.display = D.tm.style.display = 'block'; b.style.transform = 'scaleX(1)'; show();
  const hit = () => { if (done) return; p += 1; tp = tl = T; hero.took2 = T; show(); SFX('snip', { r:1.1 + p / need * .5, v:.5, gap:40 }); spark(hero.x + rnd(-8, 8), hero.y - rnd(4, 16), 3, ['#ffffff', '#e6e0f0', '#b9aecb']); if (p >= need - 1e-6) end(true); };
  e.onpointerdown = v => { v.preventDefault(); hit(); }; e.onclick = v => { if (!v.detail) hit(); };   /* 用手按的只看按下去那一刻；鍵盤照收 */
  tween(ms, k => { if (done) return; b.style.transform = `scaleX(${(1 - k).toFixed(4)})`; const bk = T - tp > 400 && p > 0; if (bk) { p = Math.max(0, p - (T - Math.max(tl, tp + 400)) / 400); show(); } tl = T; if (step) step(k, bk); }).then(() => end(false)); });
// 這一輪要不要吐絲：普通第 2 輪、困難第 2 和 4 輪、惡夢第 2 輪起三成（數字在 duntix.js DUN_NUM.silk）
const spitNow = n => { const q = DUN_NUM.silk.at[run.d]; return typeof q === 'number' ? n >= 2 && R() < q : q.includes(n); };
// 回傳 1＝沒掙脫，還包著
async function spit(B, F, cx, seen){ const N = DUN_NUM.silk, f = guide() && !seen.silk, bar = run.d > 0; if (bar) D.bar.style.display = 'none'; look(236 + cx, F - 16, 1.04); await backUp(B, F); if (Math.abs(hero.x - 200) > 4) await walk(hero, 200, 150); hero.dir = 1;
  B.pose = 'spit'; mood('鼓起臉頰……', 'r'); say(f ? '牠鼓起臉頰，要吐絲了！' : '牠要吐絲！'); SFX('ui_ask', { r:.9 }); await wait(f ? 900 : 650); if (f) slow = .55;
  SFX('sweep', { r:1.3, v:.8 }); await Promise.all([0, 1, 2, 3, 4].map(async i => { await wait(i * 70); const d = { x:B.x - 14, y:F - 24, k:i % 2 ? 'ballS' : 'ball', a:1 }, tx = hero.x + rnd(-5, 5), ty = F - rnd(2, 16); drops.push(d); await tween(260, k => { d.x = lerp(B.x - 14, tx, k); d.y = lerp(F - 24, ty, k) - Math.sin(k * Math.PI) * 12; }); d.a = 0; }));
  drops = drops.filter(d => !/^ball/.test(d.k)); hero.atk = null; hero.wrap = 1; hero.emo = ['驚訝', T + 1200]; shake = 3; SFX('poof', { r:.7 }); spark(hero.x, F - 10, 12, ['#ffffff', '#e6e0f0', '#b9aecb']); B.pose = 'idle'; mood('纏住他了！', 'r'); say(f ? '他被絲纏住了！連點「掙脫！」，把下面那條點滿。' : '他被絲纏住了！連點把那條點滿！'); await wait(f ? 700 : 250);
  const ok = await mash(f ? '一直點，不要停' : '', N.need[run.d], N.ms[run.d]); slow = 1; seen.silk = 1;
  if (ok) { hero.wrap = 0; shake = 4; SFX('snip', { r:.8 }); SFX('trust_up', { v:.6 }); spark(hero.x, F - 10, 26, ['#ffffff', '#e6e0f0', '#b9aecb']); num(hero.x, hero.y - 24, '掙脫！', '#a8f4ff', 13); hop(hero, hero.x, 16, 340).then(() => dust(hero.x, F + 2, 5)); say('掙脫了！'); } else { bub(hero, '動不了……！', 900); say('來不及了，他還包著！'); }
  await wait(N.gap); if (bar) { D.bar.style.display = 'block'; barShow(0); } return ok ? 0 : 1; }
// ================= §F3-洞-墓 荒地的沙堆陷下去、露出古墓的石門（只演一次） =================
async function sTomb(end){ reset(); scene = 'field'; ruinK = 0; cam.x = 178; cam.y = -26; look(178, -26); agent.x = 60; hero.x = 158; agent.dir = 1; hero.dir = 1;   // 他站在沙堆前面喊你，你從左邊跑過來
  const SA = ['#f6cc8e', '#e8a868', '#c98a52'], sand = n => { for (let i = 0; i < n; i++) parts.push({ x:200 + rnd(-30, 30), y:rnd(-36, -16), g:120, s:Math.ceil(rnd(1, 3)), c:any(SA), t0:T, l:700, fl:-12 }); };
  say('他在荒地叫你，你跑過去。'); const b0 = bub(hero, '老闆，你看！這堆沙自己在動！', 2300); await walk(agent, 134, 62); await b0; look(196, -30, 1.06);
  say('沙一直往下陷……'); SFX('rattle', { v:.7 }); hero.emo = ['驚訝', T + 1800]; await tween(2600, k => { ruinK = k * .55; shake = .6 + k * 1.8; if (R() < .35) sand(1); });
  say('整堆沙塌下去了！'); shake = 7; SFX('door_slam', { r:.6, v:1.2 }); SFX('thunder', { r:.8, d:80 }); hero.crouch = agent.crouch = 1; sand(18); dust(200, -12, 30, 1.6); dunTombOpen(); /* 塌下去這一刻就記古墓開了：還沒按按鈕就離開，也不會再演一次 */ await tween(900, k => { ruinK = .55 + .45 * k; }, 'out'); ruinK = null; holeOpen = true; await wait(500); hero.crouch = agent.crouch = 0;
  say('沙底下，露出一道石門。'); await wait(700); hero.emo = ['驚訝', T + 1500];
  [0, 1, 2, 3].forEach(i => { (async () => { await wait(i * 190); const s = i % 2 ? -1 : 1, d = { x:200, y:-10, k:'bug0', a:1 }; drops.push(d); if (!i) SFX('sweep', { r:1.5, v:.5 }); await tween(1500 + i * 120, k => { d.x = lerp(200, 200 + s * 150, k); d.y = lerp(-10, 6 + i * 3, Math.min(1, k * 4)); d.k = 'bug' + Math.floor(T / 90) % 2; }); d.a = 0; drops = drops.filter(q => q !== d); })(); }); say('幾隻甲蟲從門裡跑出來。'); await wait(2200);
  await walk(hero, 184, 40); hero.lean = 1; hero.emo = ['疑惑', T + 1400]; look(198, -24, 1.12); await wait(900); bub(hero, tbLine(3) || '下面有階梯……好涼。我想下去看看。', 1e9);
  await choose('荒地的沙堆底下，露出一座古墓。', [{ t:'好，準備一下', c:'au' }]); clearBub(); hero.lean = 0; close(); end(); }

// ================= §F3-洞-墓 石棺王的招：（甩繃帶 → 拖向石棺）→ 舉起棺蓋砸下來 =================
const TCX = 314 /* 石棺正中間 */, TLX = 344 /* 棺蓋靠牆立著的地方 */, TBX = 258 /* 牠站出來打的地方 */;
const wrapNow = n => { const q = DUN_NUM.wrap.at[run.d]; return typeof q === 'number' ? n >= 2 && R() < q : q.includes(n); };   // 第幾輪會甩繃帶（方絢 12/30）
// 棺蓋移到某個地方（靠牆立著：TLX、轉 90 度；蓋回石棺：TCX、放平）
async function lidTo(F, wall, ms = 420){ const L = tb.lid || (tb.wall ? { x:TLX, y:F - 23, r:1.57 } : { x:TCX, y:F - 21, r:0 }), x0 = L.x, y0 = L.y, r0 = L.r || 0, x1 = wall ? TLX : TCX, y1 = wall ? F - 23 : F - 21, r1 = wall ? 1.57 : 0; tb.wall = tb.shut = 0; tb.lid = L;
  await tween(ms, k => { L.x = lerp(x0, x1, k); L.y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * (Math.abs(x1 - x0) > 60 ? 26 : 7); L.r = lerp(r0, r1, k); }, 'io'); tb.lid = null; if (wall) tb.wall = 1; else tb.shut = 1; shake = Math.max(shake, 3); SFX('gate_hit', { r:1.2, v:.5 }); dust(x1, wall ? F + 2 : F - 22, 6); }
// 從石棺裡（或石棺上）跳到前面；跳回石棺裡站著
async function tombOut(B, F){ const x0 = B.x, j0 = B.jy; if (Math.abs(x0 - TBX) < 2 && !j0) { B.ns = 0; return; } await tween(380, k => { B.x = lerp(x0, TBX, k); B.jy = j0 * (1 - k) + Math.sin(k * Math.PI) * 16; if (k > .5) B.ns = 0; }); B.x = TBX; B.jy = 0; B.ns = 0; shake = Math.max(shake, 4); SFX('gate_hit', { r:.7, v:.7 }); dust(TBX, F + 2, 12); }
async function tombIn(B, F, top = 10){ const x0 = B.x, j0 = B.jy; await tween(360, k => { B.x = lerp(x0, TCX, k); B.jy = j0 * (1 - k) + top * k + Math.sin(k * Math.PI) * 18; if (k > .5) B.ns = 1; }); B.x = TCX; B.jy = top; B.ns = 1; }
// 出場：棺蓋抖 → 滑開靠到牆邊 → 牠從石棺裡坐起來 → 跳到前面
async function tombRise(B, F, quick){ const q = quick ? .45 : 1; look(262, F - 16, 1.06); await wait(300 * q); tb.shk = 1; SFX('rattle', { v:.7 }); if (!quick) say('石棺的蓋子在動……'); await wait(900 * q); tb.shk = 0;
  SFX('door_slam', { r:.8, v:.8 }); await lidTo(F, 1, 520 * q); B.pose = 'idle'; await tween(700 * q, k => { B.jy = -44 + 54 * k; }, 'out'); B.jy = 10; if (!quick) hero.emo = ['驚訝', T + 1200]; await wait(350 * q); await tombOut(B, F); }
// 一輪打完：把砸在地上的棺蓋甩回牆邊，跳回原位
async function tombBack(B, F){ if (tb.lid) { B.pose = 'whip'; SFX('sweep', { r:.7, v:.5 }); await lidTo(F, 1); B.pose = 'idle'; } if (Math.abs(B.x - TBX) > 2 || B.jy) { const x0 = B.x; await hop(B, TBX, 14, 380); shake = 3; dust(B.x, F + 2, 8); } B.ns = 0; }
// 被打倒：飛起來摔進石棺、沉下去（陶罐滾出來以後，棺蓋自己蓋回去：sDown）
async function tombFall(B, F){ B.emo = null; B.glow = B.mark = null; if (!B.sm && !B.ns) { const xa = B.x, xb = Math.min(TCX - 24, Math.max(xa, TBX)); B.pose = 'tired'; await tween(760, k => { B.x = lerp(xa, xb, k) + Math.sin(k * 15) * 3 * (1 - k * .4); }); B.x = xb; }   /* 互打時打倒的：搖搖晃晃退到石棺邊才倒進去；「趁現在」那一下打倒的直接被打飛 */ B.pose = 'dead'; const x0 = B.x, j0 = B.jy; SFX('sweep', { r:.8 }); await tween(520, k => { B.x = lerp(x0, TCX, k); B.jy = j0 * (1 - k) + 8 * k + Math.sin(k * Math.PI) * 46; if (k > .6) B.ns = 1; }); B.x = TCX; B.ns = 1; shake = 6; SFX('gate_hit', { r:.8 }); dust(TCX, F - 20, 14); await tween(420, k => { B.jy = 8 - 40 * k; }, 'in'); await wait(200); }
async function tombMv(B, F, cx, seen, round){ if (wrapNow(round) && await wrapMv(B, F, cx, seen) < 0) return false; return lidMv(B, F, cx, seen); }
// 甩繃帶：纏住他 → 牠跳回石棺裡往裡面拖（他一路被拖過去，拖到石棺邊就是時間到）→ 連點掙脫。回 0 掙脫了、1 被關進去過、-1 血太少要撤退
async function wrapMv(B, F, cx, seen){ const N = DUN_NUM.wrap, f = guide() && !seen.wrap, bar = run.d > 0, CS = [TBA.C1, TBA.C2, TBA.C3]; if (bar) D.bar.style.display = 'none'; look(250 + cx, F - 16, 1.04); await tombOut(B, F); if (Math.abs(hero.x - 200) > 4) await walk(hero, 200, 150); hero.dir = 1;
  B.pose = 'whip'; mood('甩出繃帶……', 'r'); say(f ? '牠甩出一條長長的繃帶！' : '牠甩出繃帶！'); SFX('ui_ask', { r:.9 }); await wait(f ? 900 : 650); if (f) slow = .55;
  SFX('sweep', { r:1.3, v:.8 }); bandE = { k:0, sag:0 }; await tween(300, k => { bandE.k = k; bandE.sag = -8 * Math.sin(k * Math.PI); }); bandE.k = 1; bandE.sag = 3;
  hero.atk = null; hero.wrap = 1; hero.emo = ['驚訝', T + 1200]; shake = 3; SFX('poof', { r:.7 }); spark(hero.x, F - 10, 12, CS); await tombIn(B, F); B.pose = 'whip'; bandE.tug = 1; mood('往石棺裡拖！', 'r');
  say(f ? '他被繃帶纏住了！連點「掙脫！」，別讓他被拖進石棺。' : '他被纏住了！連點掙脫，別被拖進石棺！'); { const t = tbLine(4); if (t) bub(hero, t, 1600, 0, 30); } await wait(f ? 700 : 250);
  const ex = TCX - 42, ok = await mash(f ? '一直點，不要停' : '', N.need[run.d], N.ms[run.d], k => { hero.x = lerp(200, ex, k); hero.took2 = T; if (R() < .2) dust(hero.x - 6, F + 2, 1); }, '被拖進去了……'); slow = 1; seen.wrap = 1;
  if (ok) { hero.wrap = 0; bandE.tug = 0; shake = 4; SFX('snip', { r:.8 }); SFX('trust_up', { v:.6 }); spark(hero.x, F - 10, 26, CS); num(hero.x, hero.y - 24, '掙脫！', '#a8f4ff', 13); B.pose = 'idle'; hero.trail = 1; hop(hero, 200, 16, 380).then(() => { hero.trail = 0; hero.dir = 1; dust(hero.x, F + 2, 5); }); say('掙脫了！');
    await tween(280, k => { bandE.cut = [.5 - .5 * k, .5 + .5 * k]; }); bandE = null; { const t = tbLine(5); if (t) bub(hero, t, 1500, 0, 30); } await wait(200); await tombOut(B, F); }
  else { say('來不及了，他被拖進石棺！'); const x0 = hero.x; await tween(280, k => { hero.x = lerp(x0, TCX - 4, k); hero.jy = Math.sin(k * Math.PI) * 24; }); hero.jy = 0; hero.hid = 1; hero.wrap = 0; bandE = null; dust(TCX, F - 20, 8);
    // 牠跳到上面，把棺蓋蓋起來、整個壓住
    B.pose = 'idle'; { const j0 = B.jy; await tween(240, k => { B.jy = j0 + (40 - j0) * Math.sin(k * Math.PI / 2); }); } SFX('door_slam', { r:.8, v:.9 }); await lidTo(F, 0, 300); await tween(160, k => { B.jy = 40 - 15 * k; }, 'in'); B.jy = 25; B.pose = 'press'; shake = 6; mood('壓住棺蓋！', 'r'); say('牠把棺蓋蓋上，整個壓在上面！');
    for (let i = 0; i < 2; i++) { await wait(420); tb.shk = 1; shake = 5; SFX('gate_hit', { r:1.3, v:.8 }); num(TCX + (i ? 12 : -12), F - 30, '碰！', '#ffd23a', 12); await wait(170); tb.shk = 0; } hurt(N.dmg / run.r, 1); await wait(550);
    // 棺蓋被頂開，他滾出來
    B.pose = 'idle'; { const j0 = B.jy; tween(200, k => { B.jy = j0 + 12 * Math.sin(k * Math.PI); }); } await lidTo(F, 1, 360); hero.x = TCX - 8; hero.hid = 0; hero.down = 1; hero.dir = 1; SFX('poof', { r:.8 }); dust(TCX, F - 20, 10); await hop(hero, 204, 22, 480, F); dust(hero.x, F + 2, 8); say('他從石棺裡滾出來了。'); await wait(450); hero.down = 0; hero.star = T + 1700; bub(hero, tbLine(6) || '裡面好黑……好悶！', 1500, 0, 30); await tombOut(B, F); }
  await wait(N.gap); if (bar) { D.bar.style.display = 'block'; barShow(0); } await tend(1); return low() <= .13 ? -1 : ok ? 0 : 1; }
// 砸棺蓋：往後跳到牆邊抓起棺蓋、舉到頭上（生氣）→ 跳過來砸在他站的地方。普通按「快躲！」，困難、惡夢用時機條
async function lidMv(B, F, cx, seen){ const bar = run.d > 0, f = guide() && !(bar ? seen.mbar : seen.dodge); await tombOut(B, F); if (Math.abs(hero.x - 200) > 4) await walk(hero, 200, 150); hero.dir = 1; if (tb.lid || tb.shut) await lidTo(F, 1, 300);
  B.pose = 'idle'; await hop(B, 282, 8, 300); dust(B.x, F + 2, 6); tb.wall = 0; B.pose = 'wind'; SFX('door_slam', { r:1.2, v:.6 });
  const tip = bar ? aim(seen, f, run.d >= NB.revFrom[0]) : ''; angry(B, F, cx, f ? bar ? '牠舉起棺蓋要砸下來！指針跑到亮的地方時按「快躲！」，越準越好。' : '牠舉起棺蓋要砸下來！按下面喊他閃開。' : tip || '牠舉起棺蓋了！'); B.mark = hero.x; await wait(450);
  let g = 0, ok = 0; if (bar) { if (f || tip) slow = .55; g = await beat([{ t:'快躲！', c:'dodge' }], 0, NB.set[run.d], 0); slow = 1; seen.mbar = 1; }
  else { if (f) slow = .55; ok = await shout('快躲！', f ? '按這裡，喊給他聽' : '', 'dodge', f ? 2600 : 1500); slow = 1; if (ok) { seen.dodge = 1; bub('up', '快躲！', 900, 1); await wait(140); } }
  const safe = bar ? !g : ok, bx = B.x, tx = hero.x + 30; B.emo = null; if (safe) { hero.trail = 1; SFX('miss'); hop(hero, Math.max(150, hero.x - 50), 17, 380).then(() => { hero.trail = 0; hero.dir = 1; dust(hero.x, F + 2, 6); }); }
  await tween(400, k => { B.x = lerp(bx, tx, k); B.jy = Math.sin(k * Math.PI) * 40; }, 'io'); B.jy = 0; B.glow = B.mark = null; B.pose = 'slam'; tb.lid = { x:tx - 32, y:F - 4, r:0 }; shake = 9; flash = .35; SFX('gate_hit', { v:1.2 }); dust(tx - 32, F + 2, 26, 1.8); rocks();
  if (bar) await took(g); else if (safe) num(hero.x, hero.y - 28, '閃開！', '#a8f4ff', 13); else await took(3);
  await wait(bar ? 250 : 650); if (bar) barShow(0); return hold(); }
// 回到絲上、吊在原來的地方
async function backUp(B, F){ if (B.jy < 1 && Math.abs(B.x - 286) < 3) return; const x0 = B.x, j0 = B.jy; await tween(360, k => { B.x = lerp(x0, 286, k); B.jy = j0 * (1 - k) + Math.sin(k * Math.PI) * 20; }, 'io'); B.x = 286; B.jy = 0; }
// 撲下來：縮回洞頂 → 影子在他腳下變大 → 落下。普通按「快躲！」，困難、惡夢用時機條；bound＝他還包著：不出按鈕，一定全中
async function diveMv(B, F, cx, seen, bound){ const bar = run.d > 0, f = !bound && guide() && !(bar ? seen.mbar : seen.dodge); await backUp(B, F); if (!bound && Math.abs(hero.x - 200) > 4) await walk(hero, 200, 150); hero.dir = 1; B.pose = 'wind';
  const tip = bar && !bound ? aim(seen, f, run.d >= NB.revFrom[0]) : ''; angry(B, F, cx, bound ? '牠要撲下來了，他躲不掉！' : f ? bar ? '牠要從上面撲下來！指針跑到亮的地方時按「快躲！」，越準越好。' : '牠要從上面撲下來！按下面喊他閃開。' : tip || '牠要撲下來了！'); await wait(450);
  SFX('sweep', { r:.8 }); B.emo = null; await tween(260, k => { B.jy = 92 * k; }, 'in'); B.up = 1; B.x = hero.x + 6; B.pose = 'dive'; B.mark = hero.x; B.mk = 0;   // 縮上去了：只看得到影子
  const come = k => { B.mk = cl(k, 0, 1); B.jy = 92 - 50 * EZ.in(cl(k, 0, 1)); }; let g = 0, ok = 0;
  if (bound) await tween(700, come); else if (bar) { if (f || tip) slow = .55; const c = BR.c; g = await beat([{ t:'快躲！', c:'dodge' }], 0, NB.set[run.d], 0, k => come(k / c)); slow = 1; seen.mbar = 1; }
  else { if (f) slow = .55; const ms = f ? 2600 : 1500; let on = 1; tween(ms, k => { if (on) come(k); }); ok = await shout('快躲！', f ? '按這裡，喊給他聽' : '', 'dodge', ms); on = 0; slow = 1; if (ok) { seen.dodge = 1; bub('up', '快躲！', 900, 1); } }
  const safe = !bound && (bar ? !g : ok); if (safe) { hero.trail = 1; SFX('miss'); hop(hero, Math.max(150, hero.x - 34), 17, 340).then(() => { hero.trail = 0; hero.dir = 1; dust(hero.x, F + 2, 6); }); }
  const j0 = B.jy; await tween(170, k => { B.jy = j0 * (1 - k); }, 'in'); B.jy = 0; B.up = 0; B.glow = B.mark = null; B.pose = 'slam'; shake = 9; flash = .33; SFX('gate_hit', { v:1.2 }); dust(B.x - 6, F + 2, 26, 1.8); rocks();
  if (bound) { hero.wrap = 0; spark(hero.x, F - 10, 26, ['#ffffff', '#e6e0f0', '#b9aecb']); SFX('snip', { r:.8 }); } if (bar && !bound) await took(g); else if (safe) num(hero.x, hero.y - 28, '閃開！', '#a8f4ff', 13); else await took(3);
  await wait(bar && !bound ? 250 : 650); if (bar) barShow(0); return hold(); }
// 金蟾的舌頭：外框兩格
function tongueDraw(){ if (!tongue || !boss) return; const k = cl((T - tongue.t0) / 120, 0, 1), x1 = boss.x - 12, x0 = lerp(x1, tongue.x, k), y = tongue.y, w = Math.round(x1 - x0); if (w < 2) return; c2.fillStyle = OL; c2.fillRect(Math.round(x0) - 5, y - 5, 10, 11); c2.fillRect(Math.round(x0), y - 3, w, 7); c2.fillStyle = '#f0718a'; c2.fillRect(Math.round(x0) - 3, y - 3, 6, 7); c2.fillRect(Math.round(x0), y - 1, w, 3); c2.fillStyle = '#ffb0c0'; c2.fillRect(Math.round(x0) - 2, y - 2, 2, 2); }

// 「趁現在！」：蓄力 → 跳起來一下重擊（弓、法師原地跳起來射一發大的），一定爆擊，只打一次；多重跟野外打怪的爆擊一樣：攻擊 × 他的爆擊傷害 hStats().crd（方絢 12/27「爆擊等於勇者正常的打怪時的爆擊」）
async function smash(B, F){ const hs = run.hs, r = far(), x0 = hero.x, d = Math.max(1, Math.round(hs.atk * hs.crd * rnd(.8, 1.2))), bx = B.x; B.emo = null; /* 汗滴泡泡會擋到數字 */ const dr = hero.dir = B.x >= hero.x ? 1 : -1; /* 蝸牛滾到左邊時他站右邊 */ hero.crouch = 1; SFX('ui_ask', { r:.8 });
  for (let i = 0; i < 3; i++) { spark(hero.x + rnd(-10, 10), F - rnd(4, 18), 4, ['#fff3a0', '#ffd23a', '#ffffff']); await wait(90); } hero.crouch = 0; look(lerp(hero.x, B.x, .6), F - 18, 1.22);
  hero.trail = 1; hop(hero, x0 + dr * (r ? -4 : 6), r ? 16 : 30, 420); await wait(200); slow = .4; tween(330, k => hero.atk = Math.min(5, Math.floor(k * 6))).then(() => hero.atk = null); if (r) shots.push({ x0:hero.x + dr * 10, x1:B.x, y:hero.y - 22, y1:B.y - B.h * .45, t:T + 20, d:dr, big:1 }); await wait(130);
  B.hp -= d; B.hs = [{ t:T, crit:1 }]; flash = .55; shake = 9; SFX('hit_crit', { v:1.2 }); SFX('gate_hit', { r:.9 }); spark(B.x - dr * 10, B.y - B.h * .5, 26); dust(B.x - dr * 8, F + 2, 18, 1.6); num(B.x, B.y - B.h - 8, d + '！', '#ffd23a', 24); bossBar();
  tween(120, k => B.x = bx + dr * 12 * k, 'out').then(() => tween(260, k => B.x = bx + dr * 12 * (1 - k))); await wait(160); slow = 1; hero.trail = 0; if (B.hp <= 0) return; /* 打倒了：直接接倒下 */ await wait(260); dust(hero.x, F + 2, 6); await wait(300); }

// ================= 頭目：生氣要躲、累了能打 =================
async function sBoss(){ const B = boss, K = kOf(), bar = isRf(K) || run.d /* 用時機條的 */, Q = KD[K], cx = K ? 8 : 0 /* 身體比較寬：鏡頭往右一點、站遠一點 */, gx = () => { const d = far() ? 66 : [34, 38, 46, 46, 44][K]; const x = Math.max(150, B.x - d); return B.x - x < 34 ? B.x + d : x; } /* 不走進左邊的牆；蝸牛滾到最左邊、左邊站不下，才站右邊打 */, F = FL[2]; follow(null); look(236 + cx, F - 14);
  say(Q.r3); btn([]); await walk(hero, 200, 46); hero.dir = 1; hero.emo = ['緊張', T + 1500]; if (K === 3) await comeDown(B, F, 1500); else if (K === 4) await tombRise(B, F); else { await hop(B, 286, 12, 420); shake = 5; SFX('gate_hit', { r:.7 }); dust(286, F + 2, 16); } await wait(200); D.boss.style.display = 'block'; if (bar) { D.bar.style.display = 'block'; barShow(0); } tkt(); bossBar(); mood('正常'); SFX('boss_start'); await banner(Q.b, Q.sub, 1900);
  let round = 0; btn([{ t:'看牠的臉色……', c:'wait', off:1 }]); const DS = dF(K), seen = DS.seen = DS.seen || {};   // 草原、森林各記各的
  while (B.hp > 0) { round++; say('盯著牠的臉：生氣，還是累了？'); mood('正常'); B.pose = 'idle'; await walk(hero, gx(), 80); hero.dir = 1;
    for (let i = 0; i < 2 && B.hp > 0; i++) { await swing(B); await wait(160); if (B.hp <= 0) break; if (i) { if (stuck(B)) { await wait(300); continue; } const x0 = B.x; tween(130, k => B.x = x0 - 9 * k, 'in').then(() => tween(200, k => B.x = x0 - 9 * (1 - k))); await wait(130); await foe(.07 / run.r, 3); await wait(300); } }
    if (B.hp <= 0) break; await tend(1); if (low() <= .13) return sFlee(1); await thaw(B); const bound = K === 3 && spitNow(round) ? await spit(B, F, cx, seen) : 0;   // §F3-洞-林：吐絲一定在撲擊前面
    if (K === 4) { if (!await tombMv(B, F, cx, seen, round)) return sFlee(1); }   /* §F3-洞-墓：（甩繃帶、拖向石棺）→ 砸棺蓋 */ else if (K === 3) { if (!await diveMv(B, F, cx, seen, bound)) return sFlee(1); } else if (bar) { if (!await moves(B, F, cx, seen)) return sFlee(1); } else {
    // 生氣：往後跳開 → 舉爪、變紅、發光
    await hop(B, 292, 8, 300); dust(B.x, F + 2, 6); B.pose = 'wind'; B.glow = T; B.emo = ['生氣', T + 1e9]; mood('生氣了！', 'r'); shake = 2; SFX('ui_ask', { r:.7, v:1.2 }); look(238 + cx, F - 14, 1.02); const f1 = guide() && !seen.dodge; say(f1 ? '牠生氣了，要放大招！按下面喊他閃開。' : '牠生氣了！'); B.mark = hero.x;
    if (f1) slow = .55; const ok = await shout('快躲！', f1 ? '按這裡，喊給他聽' : '', 'dodge', f1 ? 2600 : 1500); slow = 1; if (ok) seen.dodge = 1;
    if (ok) { bub('up', '快躲！', 900, 1); await wait(140); }   // 沒按到就一定被打中：他自己的閃避只躲一般攻擊，躲不掉要玩家按的大招（方絢 12/26）
    B.emo = null; const tx = hero.x + 16; if (ok) { hero.trail = 1; SFX('miss'); hop(hero, 178, 17, 380).then(() => { hero.trail = 0; hero.dir = 1; dust(hero.x, F + 2, 6); }); }
    await tween(400, k => { B.x = lerp(292, tx, k); B.jy = Math.sin(k * Math.PI) * 44; }, 'io'); B.jy = 0; B.glow = B.mark = null; B.pose = 'slam'; shake = 9; flash = .35; SFX('gate_hit', { v:1.2 }); dust(B.x - 12, F + 2, 26, 1.8); rocks();
    if (ok) num(hero.x, hero.y - 28, '閃開！', '#a8f4ff', 13); else { hurt(.22 / run.r, 1); hero.down = 1; await hop(hero, 178, 12, 340); await wait(500); hero.down = 0; bub(hero, '好痛！', 900); }
    await wait(650); if (low() <= .13 && !await drink()) return sFlee(1); }
    // 累了：爪子卡住 → 坐下喘氣
    B.pose = 'tired'; B.emo = ['累', T + 1e9]; mood('累了', 't'); look(233 + cx, F - 14, 1.1); const f2 = guide() && !seen.go; say(f2 ? Q.t1 + '按下面叫他打一下重的。' : Q.t2); if (f2) slow = .6; const ok2 = await shout('趁現在！', f2 ? '按這裡，叫他衝上去' : '', 'go', f2 ? 2600 : DUN_NUM.go); slow = 1; if (ok2) seen.go = 1;
    if (ok2) { bub('up', '趁現在！', 900, 1); await walk(hero, gx(), 170); await smash(B, F); if (B.hp <= 0) B.sm = 1; /* 這一下打倒的：石棺王被打飛、摔進石棺 */ }
    else { await walk(hero, gx(), 60); if (B.hp > 0) await swing(B, 1, 0, 1); }   // 沒按到：只打 1 下（方絢 12/27），而且只普通打，不放招式，不然會比按到還痛
    B.emo = null; if (B.hp <= 0) break; await wait(200); look(238 + cx, F - 14, 1); B.pose = 'idle'; const hx = hero.x; tween(300, k => hero.x = lerp(hx, Math.min(hx, 216), k)); if (K === 3) { await backUp(B, F); } else if (K === 4) { await tombBack(B, F); } else { await hop(B, 286, 14, 380); shake = 3; dust(B.x, F + 2, 8); } }
  // 倒下：勝負和掉什麼先記好，再演
  sync(); const lv0 = H().lv, g = dunWin(); g.lu = K !== 2 && H().lv > lv0 ? H().lv : 0; return sDown(B, K, F, g); }
// 從洞頂順著一條絲慢慢降下來
async function comeDown(B, F, ms){ SFX('sweep', { r:.6, v:.6 }); const j0 = B.jy; await tween(ms, k => { B.jy = j0 * (1 - k); }, 'io'); B.jy = 0; dust(B.x, F + 2, 6); }
// ================= §F3-洞-速 掃蕩：東西已經給好了（dungeon.js dunSweep），這裡演他一路打下去（方絢 12/26） =================
async function sSweep(K, g){ begin(g.R); run.sh = [0, 0]; run.r = 4; run.sw = 1; run.room = 0; loot = { gold:0, sh:0, xp:0 }; loots(); tkt(1); hero.armed = 1; agent.dir = 1; bub(agent, any(['老樣子，交給你！', '去吧，我在上面等你！']), 1500); say('他熟門熟路，一路打下去。'); await wait(1100); const t0 = performance.now(); btn([{ t:'直接看結果' }])[0].onclick = () => { if (performance.now() - t0 < 250) return; ff = 14; btn([{ t:'…', off:1 }]); };
  ff = 2.8; tween(900, k => fog[0] = 1 - k); follow(hero, -4); await climb(hero, SX[0], FL[0]);
  for (let r = 0; r < 2; r++) { if (!mobs.length) spawn(r); mobs.forEach(m => m.hp = 1); await fight(mobs.slice()); if (r) mkBoss(); else spawn(1); tween(700, k => fog[r + 1] = 1 - k); await climb(hero, SX[r + 1], FL[r + 1]); run.room = r + 1; }
  const B = boss, F = FL[2], cx = K ? 8 : 0; follow(null); look(236 + cx, F - 14); await walk(hero, 196, 90); hero.dir = 1; if (K === 3) await comeDown(B, F, 900); else if (K === 4) await tombRise(B, F, 1); else { await hop(B, 286, 12, 420); shake = 5; SFX('gate_hit', { r:.7 }); dust(286, F + 2, 16); } D.boss.style.display = 'block'; tkt(); mood('正常'); B.max = B.hp = 1e9; bossBar(); await walk(hero, B.x - (far() ? 66 : [34, 38, 46, 46, 44][K]), 120); hero.dir = 1;
  for (let i = 1; i <= 5; i++) { await swing(B, 1.15, i === 5); B.hp = B.max * (1 - i / 5); bossBar(); const x0 = B.x; if (i < 5) await tween(110, k => B.x = x0 + Math.sin(k * Math.PI) * 5); }
  ff = 1; B.sm = 1; return sDown(B, K, F, g); }
// 頭目倒下：自己打、掃蕩共用
async function sDown(B, K, F, g){ run.st = dmNew(); /* 盾、煙收掉 */ const Q = KD[K]; D.bar.style.display = 'none'; loot.gold += g.g; loot.sh += g.sh;
  D.tm.style.display = 'none'; btn([]); say(''); B.pose = 'tired'; B.emo = null; slow = .12; flash = .8; shake = 8; SFX('hit_crit'); look(238, F - 14, 1.3); await wait(60); slow = .5; B.dying = T; if (K === 3) { B.jy = 26; B.pose = 'dead'; await tween(260, k => B.jy = 26 * (1 - k), 'in'); B.jy = 0; shake = 6; dust(B.x, F + 2, 16); await wait(420); } else if (K === 4) { slow = 1; await tombFall(B, F); } else await wait(500); B.gone = T; SFX('gate_win', { d:200 }); dust(B.x, F + 2, 34, 1.6); if (!K) { const hat = { x:B.x, y:B.y - 30, k:'hat', a:1, r:0 }; drops.push(hat); { const x0 = B.x; tween(900, k => { hat.x = lerp(x0, x0 + 30, k); hat.y = lerp(F - 30, F, k * k) - Math.sin(k * Math.PI) * 22; hat.r = k * 6.28; }); } } slow = 1; D.boss.style.display = 'none'; tkt(); if (K === 1) return sGold(B, F, g); if (K === 2) return sXp(B, F, g);
  await banner('打倒了！', Q.n + '・' + DUN_N[run.d], 1600); gain(B.x, F, g.g, g.sh); loots(); bundleE = { x:B.x, y:F - 4, a:1, jy:0, ray:1, w:K === 4 ? 2 : K === 3 }; if (K === 4) { bundleE.y = F - 22; look(250, F - 18, 1.2); await hop(bundleE, Math.max(hero.x + 26, 222), 30, 560, F - 4); }   /* §F3-洞-墓：陶罐從石棺裡滾出來 */ else if (K === 3) { const b = bundleE; b.x = Math.max(hero.x + 24, B.x - 18); b.jy = 84; look(b.x - 6, F - 18, 1.2); await tween(620, k => b.jy = 84 * (1 - k), 'in'); await hop(b, b.x, 9, 240); } else await hop(bundleE, B.x - 18, 26, 520); SFX('chest_drop'); dust(bundleE.x, F + 2, 6); spark(bundleE.x, F - 10, 14); look(230, F - 14, 1.25); say(K === 4 ? '牠懷裡滾出一個陶罐，纏著繃帶。' : K === 3 ? '洞頂掉下一個絲繭，裡面包著東西。' : '牠身上掉下一件東西，用布包得緊緊的。'); await wait(900);
  await bossGet(g, bundleE.x + 20, F);
  await walk(hero, bundleE.x - 14, 50); await wait(200); { const b = bundleE, x0 = b.x, y0 = b.y; await tween(380, k => { b.x = lerp(x0, hero.x, k); b.y = lerp(y0, F - 26, k); }, 'out'); } hero.emo = ['開心', T + 1800]; bub(hero, K === 4 ? tbLine(7) || '罐口纏得好緊，看不出是什麼。帶回去給你看！' : K === 3 ? '絲包得好緊，看不出是什麼。帶回去給你看！' : '包著布，看不出是什麼。帶回去給你看！', 1e9, 0, 54);
  if (await after(K, `是一件套裝！要回${homeW()}鑑定，才知道是哪件、什麼顏色。${bdT(g)}`, '帶' + homeN(), g.sw)) return; clearBub(); D.fade.style.opacity = 1; await wait(500); dunHome(1); return sIdent(); }
// §E1-5c：頭目還掉了卷軸或石頭（三種副本共用）
const bdT = g => g.bd ? `還撿到${matName(g.bd)}。` : '';   // 結果那句也要寫
async function bossGet(g, x, F){ if (g.lu) { lvShow(g.lu); await wait(1000); } if (!g.bd) return; spark(x, F - 14, 18); if (typeof shFly === 'function') shFly(g.bd, 1, 2); hero.emo = ['驚訝', T + 1600]; say(`還掉了一${isStone(g.bd) ? '顆' : '張'}${matName(g.bd)}！很少才會掉。`); await wait(1900); }
// 打贏後的橫幅：平常、追趕上一代、剛好追到（方絢 12/26 選「追趕」）
const chT = (g, u) => g.ch === 2 ? ['追上前輩了！', `之後贏一次升 1 級，${dgT(g.n)} ${fmt(g.nx)} ${u}`, 2300] : g.ch ? ['追趕前輩！', `一次升 ${DUN_NUM.chase} 級，${dgT(g.n)} ${fmt(g.nx)} ${u}，牠也更強`, 2300] : ['越來越強！', `${dgT(g.n)} ${fmt(g.nx)} ${u}，牠也會強一點`, 1700];
// §F3-洞-2 金蟾倒下：肚子裡的金幣噴出來 → 全部進事務所 → 下次拿多少，牠也強一點
async function sGold(B, F, g){ hero.dir = 1; look(244, F - 16, 1.15); banner('打倒了！', `${KD[1].n}${g.sw ? '' : `・${dgT(run.w)}`}`, 1500);
  for (let i = 0; i < 6; i++) { ffMoney(B.x + rnd(-14, 14), F, 90, T, i % 2 ? 1 : -1); spark(B.x + rnd(-10, 10), F - 14, 10); SFX('coin', { r:.9 + i * .05 }); shake = 2; await wait(170); }
  gain(B.x, F, g.g, 0); loots(); num(B.x, F - 34, `+${fmt(g.all)} 金`, '#ffd23a', 17); await wait(1300); hero.emo = ['開心', T + 2600]; hop(hero, hero.x, 12, 340); bub(hero, any(['好多金幣！都拿回事務所！', '老闆，這些夠發薪水了吧！', '牠到底吞了多少啊！']), 2400);
  if (g.sw) await wait(1100); else { await wait(700); SFX('forge_star'); beam = { x:hero.x, y:F, t0:T }; flash = .5; spark(hero.x, F - 14, 26, ['#fff3a0', '#ffd23a', '#ffffff']); look(hero.x + 20, F - 18, 1.3); hop(hero, hero.x, 18, 420); await banner(...chT(g, '金')); beam = null; look(244, F - 16, 1.15); }
  await bossGet(g, hero.x + 20, F);
  if (await after(1, `金幣 ${fmt(g.all)} 金，全部放進事務所。${bdT(g)}${g.sw ? '' : `接著是${dgT(g.n)}，打贏拿 ${fmt(g.nx)} 金。`}`, homeN(), g.sw)) return; return sEnd(); }
// 升級：頭上跳字、亮一下、跳一下（副本裡面都用這個；遊戲外面那套在 sim.js gainExp 先不演）
function lvShow(lv){ SFX('lvup'); num(hero.x, hero.y - 54, `升級！Lv${lv}`, '#ffd23a', 16); spark(hero.x, hero.y - 12, 20, ['#fff3a0', '#ffd23a', '#ffffff']); hero.emo = ['開心', T + 1500]; hop(hero, hero.x, 12, 340); }
// 經驗的光點：從 (x, y) 冒出來，飛進他身上
function orbs(x, y, n, k = 'orb'){ for (let i = 0; i < n; i++) { const d = { x, y, k, a:0 }, x1 = x + rnd(-14, 14), y1 = y - rnd(6, 22); drops.push(d); (async () => { await wait(i * 45); d.a = 1; await tween(240, q => { d.x = lerp(x, x1, q); d.y = lerp(y, y1, q); }, 'out'); await wait(120); await tween(300, q => { d.x = lerp(x1, hero.x, q); d.y = lerp(y1, hero.y - 8, q); }, 'in'); d.a = 0; drops = drops.filter(o => o !== d); SFX('pick_mat', { gap:60, v:.5 }); })(); } }
// 他頭上的經驗條：p＝等級加上這一級跑了幾成
function xpDraw(){ if (!xpb || xpb.a <= 0) return; const w = 44, x = Math.round(hero.x - w / 2), y = Math.round(hero.y - hero.jy - 38), k = xpb.p - Math.floor(xpb.p); c2.globalAlpha = xpb.a; c2.fillStyle = OL; c2.fillRect(x - 2, y - 2, w + 4, 9); c2.fillStyle = '#fff6e0'; c2.fillRect(x, y, w, 5); c2.fillStyle = '#58b8e8'; c2.fillRect(x, y, Math.round(w * k), 5); c2.fillStyle = '#d3f6ff'; c2.fillRect(x, y, Math.round(w * k), 1); c2.globalAlpha = 1; }
// §F3-洞-3 蝸牛倒下：殼上的記憶晶石一顆一顆彈出來 → 碎成光點飛進他身上 → 頭上的經驗條往前跑，跑滿就升級
async function sXp(B, F, g){ hero.dir = 1; look(236, F - 18, 1.2); banner('打倒了！', `${KD[2].n}${g.sw ? '' : `・${dgT(run.w)}`}`, 1500); await wait(500); const N = 6, C = [];
  for (let i = 0; i < N; i++) { const d = { x:B.x, y:F - 20, k:'mem' + i % 3, a:1 }, x1 = B.x - 52 + (i * 37 % 82), h1 = 24 + (i * 13 % 14); drops.push(d); C.push(d); SFX('chest_drop', { v:.6, r:1.2 + i * .05 }); spark(B.x, F - 22, 5, ['#d3f6ff', '#ead6ff', '#fff3a0']);
    tween(520, k => { d.x = lerp(B.x, x1, k); d.y = lerp(F - 20, F, k) - Math.sin(k * Math.PI) * h1; }).then(() => dust(d.x, F + 2, 3)); await wait(150); }
  await wait(700); say('晶石裡存著以前勇者的經驗。'); const [p0, p1] = g.p; xpb = { p:p0, a:1 };
  for (let i = 0; i < N; i++) { const d = C[i], a = lerp(p0, p1, i / N), b = i === N - 1 ? p1 : lerp(p0, p1, (i + 1) / N); let L = Math.floor(a + 1e-9); d.a = 0; spark(d.x, F - 6, 12, ['#d3f6ff', '#ead6ff', '#ffffff']); SFX('snip', { r:1.3 + i * .06 }); orbs(d.x, F - 6, 5);
    await wait(420); await tween(330, k => { xpb.p = lerp(a, b, k); if (Math.floor(xpb.p) > L) { L = Math.floor(xpb.p); lvShow(L); } }); }
  drops = drops.filter(d => !/^mem/.test(d.k)); num(hero.x, hero.y - 50, `+${fmt(g.all)} 經驗`, '#8fd0ff', 17); loot.xp = g.all; loots(); await wait(1100); hero.emo = ['開心', T + 2400]; hop(hero, hero.x, 10, 320); bub(hero, any(['我看到他們怎麼打的了！', '身體好像變輕了！', '原來以前的勇者是這樣出劍的！'].slice(0, H().cls === 'warrior' ? 3 : 2)), 2400, 0, 42); await wait(900);
  if (g.sw) await wait(1100); else { xpb = null; SFX('forge_star'); beam = { x:hero.x, y:F, t0:T }; flash = .5; look(hero.x + 20, F - 18, 1.3); await banner(...chT(g, '經驗')); beam = null; look(244, F - 16, 1.15); }
  xpb = null; await bossGet(g, hero.x + 20, F);
  if (await after(2, `多了 ${fmt(g.all)} 經驗${g.l1 ? `，升到 Lv${g.l1}` : ''}。${bdT(g)}${g.sw ? '' : `接著是${dgT(g.n)}，打贏拿 ${fmt(g.nx)} 經驗。`}`, homeN(), g.sw)) return; return sEnd(); }
async function sEnd(){ clearBub(); D.fade.style.opacity = 1; await wait(500); close(); dunHome(1); }
function rocks(){ for (let i = 0; i < 9; i++) parts.push({ x:rnd(150, 330), y:284 + rnd(0, 10), g:210, s:Math.ceil(rnd(2, 5)), c:any(['#c99a82', '#b0806e', '#dcb296']), t0:T, l:1100, fl:FL[2] + 2 }); }

// ================= 傍晚的事務所門口：鑑定 / 碎片拼成 =================
async function sIdent(mk, nth){ kind = mk ? 'make' : 'ident'; run = null; reset(); scene = 'vil'; vcap = cbOpen() && cbFar(H()); /* 他人在王都：在分部門口鑑定 */ const it = mk || dunBags()[0], wd = !!it && it.set === 1, tm = !!it && it.set === 2, shk = tm ? 'shardT' : wd ? 'shardW' : 'shard', door = vcap ? '回到王都，分部門口。' : '回到村子，事務所門口。'; if (!it) { close(); return; } hero.x = 50; agent.x = 121; agent.dir = -1; cam.x = 88; cam.y = -22; look(88, -22); btn([]);
  const pop = () => { ident = { it, t0:T, col:ICOL[it.c].c }; flash = .7; spark(94, -24, 26, [ICOL[it.c].c, '#ffffff', '#fff8b0']); SFX('forge_star'); hero.emo = [it.c >= 3 ? '驚訝' : '開心', T + 2200]; look(94, -34, 1.1); };
  if (mk) { hero.x = 67; say('三片碎片放在一起……'); const L = [0, 1, 2].map(i => ({ x:94, y:-30, k:shk, a:1, i })); drops.push(...L); SFX('forge_up'); await tween(1900, k => L.forEach(o => { const a = o.i * 2.094 + k * k * 14, q = 30 * (1 - k * k); o.x = 94 + Math.cos(a) * q; o.y = -30 + Math.sin(a) * q * .7; })); drops = []; pop(); }
  else { bundleE = { x:50, y:-22, a:1, jy:0, w:tm ? 2 : wd }; const b = bundleE; say(nth ? '還有一包！' : dunBags().length > 1 ? `${door}有 ${dunBags().length} 包，一包一包打開。` : door); const wk = walk(hero, 67, 14); tween(1300, () => b.x = hero.x); await wk; { const x0 = b.x; await tween(420, k => { b.x = lerp(x0, 94, k); b.y = lerp(-22, -13, k) - Math.sin(k * Math.PI) * 10; }); } dust(94, -10, 4); SFX('chest_drop', { v:.6 });
    bub(hero, any(['快打開看看！', '會是什麼顏色呢……', '老闆，我手都在抖。']), 1e9); await choose(tm ? '陶罐纏著繃帶，打開前誰都不知道。' : wd ? '絲繭裡包著套裝，打開前誰都不知道。' : '包著布的套裝，打開前誰都不知道。', [{ t:'鑑定', s:tm ? '把繃帶解開' : wd ? '把絲撥開' : '把布掀開', c:'au' }]); clearBub(); say(''); look(94, -26, 1.35);
    for (let i = 0; i < 3; i++) { b.glow = (i + 1) / 3; SFX('anvil_soft', { r:1 + i * .15 }); await tween(380, k => b.rot = Math.sin(k * 18.8) * (.08 + i * .07)); b.rot = 0; spark(94, -20, 3 + i * 4); await wait(300 - i * 60); }
    b.a = 0; pop(); const c = { x:94, y:-22, k:tm ? 'strip' : wd ? 'wisp' : 'cloth', a:1, r:0 }; drops.push(c); tween(1400, k => { c.x = 94 + 46 * k + Math.sin(k * 9) * 6; c.y = -22 - 62 * EZ.out(k) + 26 * k * k; c.r = Math.sin(k * 7) * .5; c.a = k > .8 ? (1 - k) * 5 : 1; }).then(() => drops = drops.filter(d => d !== c)); }
  await wait(1350); const h = H(), I = dunInfo(h, it); card(h, it, I); await wait(700 + (it.x || []).length * 260); const L = 3 - I.n;
  const t = I.own ? (I.tut ? `${SLOT_N[it.slot]}已經有一件了。用不到的拆成${dunShN(it.set)}，存滿 ${DUN_SH} 個可以換缺的。` : `${SLOT_N[it.slot]}已經有一件了。`) : L > 0 ? `是${SLOT_N[it.slot]}！還缺 ${L} 件就湊齊了。` : `${SET_D[it.set].n}四件都湊齊了！`;
  const lo = h.lv < ZLV[it.z] && !(I.own && I.box) /* 森林的套裝要 10 級：還沒到就先放套裝櫃 */, o = I.own ? [{ t:'拆成碎片', s:'得到 1 個', c:I.dp > 0 && !lo ? '' : 'au' }, { t:'換成這件', s:lo ? `要 ${ZLV[it.z]} 級` : `舊的（${ICOL[I.own.c].n}）拆掉`, c:I.dp > 0 ? 'au' : '', off:lo }] : [{ t:'給他穿上', s:lo ? `要 ${ZLV[it.z]} 級` : I.back ? `身上那件回收 +${fmt(I.back)} 金` : '', c:I.dp >= 0 && !lo ? 'au' : '', off:lo }, { t:'放套裝櫃', s:'以後再穿', c:I.dp >= 0 && !lo ? '' : 'au' }];
  let i = await choose(t, o, 2); const w = gearOf(h)[it.slot]; if (!I.own && i === 0 && w && w.set == null && w.c >= 6) i = await choose(`身上那件是${ICOL[w.c].n}，很難再做出來。真的要回收？`, [{ t:'回收，穿這件' }, { t:'放套裝櫃', s:'以後再穿', c:'au' }], 2);   // §E3-9：最上面兩級再問一次
  { const c0 = I.own ? i === 1 ? I.own : null : i === 0 ? w : null;   // §E1-5b：要換掉的那件貼過卷軸，先問要不要搬過去
    while (c0 && scrN(c0)) { const P = (it.x || []).length && (h.mvN || 0) < MV_MAX ? mvPlan(h, it.slot, c0, it) : null, ok = P && P.any, has = stN('xmove') > 0, q = { k:'xmove', rec:shRec(), n:1, g:SH5.xmove.g, now:1 }, why = has ? '' : shWhy(q), no = P && P.no ? `，${P.no} 次放不下` : '';
      const L2 = [...(ok && (has || sdHas('xmove')) ? [{ k:'mv', t:'搬過去再換', s:has ? `用 1 顆轉移石${no}` : why ? `還沒有轉移石，${why}` : `還沒有轉移石，買 1 顆 ${q.g} 鑽${no}`, c:'au', off:!!why }] : []), { k:'go', t:'直接換', s:!I.own && c0.set != null ? '舊的收回套裝櫃' : '卷軸加的會不見' }, { k:'no', t:I.own ? '不換，拆成碎片' : '先不換', s:I.own ? '得到 1 個' : '放套裝櫃' }];
      const r = L2[await choose('換掉的那件貼過卷軸，直接換的話，加的不會跟過去。', L2)].k; if (r === 'no') { i = I.own ? 0 : 1; break; } if (r === 'go') break;
      if (!has) { say('連線中……'); btn([]); const e = await shPay(q); if (e) { toast(e); continue; } } mvDo(h, it.slot, c0, it); break; } }
  D.card.className = 'dbox dcard'; dunTake(h, it, Object.assign(I, { mk:!!mk }), i);
  if (I.own) { if (i === 0) ident.brk = 1; const d = { x:94, y:-36, k:shk, a:1 }; drops.push(d); spark(94, -36, 16); SFX('snip'); await tween(420, q => { d.x = lerp(94, 104, q); d.y = lerp(-36, -4, q) - Math.sin(q * Math.PI) * 14; }); await wait(250); d.a = 0; if (i === 0) ident = null; say(`拿到 1 個${dunShN(it.set)}，現在有 ${dF(setK(it.set)).sh} 個。`); }
  else { SFX('trust_up'); hero.emo = ['開心', T + 2400]; if (!I.own && i === 0) bub(hero, '穿起來剛剛好！', 1800); }
  await wait(900); ident = null; look(88, -22); if (mk) { close(); renderAll(); return; }
  if (dunBags().length) { D.fade.style.opacity = 1; await wait(400); return sIdent(null, 1); }   // 今天打了幾次，就一包一包打開
  close(); renderAll(); }
function card(h, it, I){ const c = D.card, col = ICOL[it.c]; c.style.setProperty('--rc', col.c);
  const own = SET_SLOTS.map(s => I.have.includes(s) || s === it.slot);
  c.innerHTML = `<div class="hd"><span class="ic">${gearImg(h, it.slot, it, 48)}</span><div>${esc(SET_D[it.set].n)}・${SLOT_N[it.slot]}<br><span class="rr">${col.n}</span></div></div>
    <ul>${itemTxt(h, it).split('・').map((s, i) => { const k = s.lastIndexOf(' '); return `<li style="animation-delay:${(.35 + i * .26).toFixed(2)}s"><span>${k > 0 ? s.slice(0, k) : s}</span><b>${k > 0 ? s.slice(k + 1) : ''}</b></li>`; }).join('')}</ul>
    <div class="set">${SET_SLOTS.map((s, i) => `<span class="${own[i] ? 'on' : ''}${s === it.slot ? ' nw' : ''}">${SLOT_N[s]}</span>`).join('')}</div>
    <p>${I.own ? '換成這件' : '穿上'}的話，戰力 ${I.dp > 0 ? '▲' : I.dp < 0 ? '▼' : '不變'}${I.dp ? pwN(Math.abs(I.dp), 1) : ''}</p>`; c.className = 'dbox dcard in'; }

// ================= 畫圖 =================
const own = c => { const o = A.mkCv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; };
function spr(n){ if (SP[n]) return SP[n]; let c = null, f = +n.slice(-1); const h = H(), me = bossP(), k = n.slice(0, 2);
  if (k === 'h_' || k === 'v_') { const a = k === 'h_', t = n.slice(2); c = t === 'idle' ? kenCanvas(h, 'idle', 0, 'normal', a) : t.startsWith('walk') ? kenCanvas(h, 'walk', f, 'normal', a) : t.startsWith('atk') ? kenCanvas(h, 'attack', f, 'normal') : kenCanvas(h, t, 0, 'normal'); }
  else if (k === 'a_') { const t = n.slice(2); c = t.startsWith('walk') ? kenCanvas(me, 'walk', f, 'normal') : kenCanvas(me, t, 0, 'normal'); }
  else if (k === 'w_') c = rideCanvas(n.slice(2), 'wild'); else if (k === 'e_') c = emoStrip(n.slice(2)).cv;
  else if (k === 'g_') { const G = gearGrid(icKey(h, n.slice(2)), null, 0); c = A.mkCv(16, 16); const g = c.getContext('2d'); G.forEach((r, y) => r.forEach((q, x) => { if (q) { g.fillStyle = q; g.fillRect(x, y, 1, 1); } })); }
  else if (k === 'b_') { const F = BFRONT[n.slice(2)], im = BFIMG[n.slice(2)]; if (!F || !im || !im.complete || !im.naturalWidth) return A.mkCv(1, 1); c = A.mkCv(F[0], F[1]); c.getContext('2d').drawImage(im, 0, 0, F[0], F[1]); }
  return SP[n] = own(c); }
const mobC = (k, kd, f) => { if (k !== 'mini') return monCanvas(k, kd, f); return kd !== 'hurt' ? MK.mini : tint('mini' + (f % 2), f % 2 ? '#ffffff' : '#ff4a4a', MK.mini, f % 2 ? 1 : .45, 1); };
// 換色；ol＝外框照舊（跟遊戲被打的怪一樣）
const tint = (n, c, k, al = 1, ol) => { const key = n + '|' + c + al; if (SP[key]) return SP[key]; const s = k || spr(n), o = A.mkCv(s.width, s.height), g = o.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al; g.fillStyle = c; g.fillRect(0, 0, o.width, o.height); if (ol) { const a = s.getContext('2d').getImageData(0, 0, s.width, s.height), b = g.getImageData(0, 0, s.width, s.height); for (let i = 0; i < a.data.length; i += 4) if (a.data[i] === 63 && a.data[i + 1] === 38 && a.data[i + 2] === 49) for (let j = 0; j < 4; j++) b.data[i + j] = a.data[i + j]; g.putImageData(b, 0, 0); } return SP[key] = o; };
const shad = (x, y, w) => { c2.fillStyle = 'rgba(30,14,20,.28)'; c2.beginPath(); c2.ellipse(x, y, Math.max(.1, w), 2.2, 0, 0, 7); c2.fill(); };
const put = (c, x, y, flip, sq = 1, rot = 0) => { c2.save(); c2.translate(Math.round(x * P) / P, Math.round(y * P) / P); if (rot) c2.rotate(rot); if (flip) c2.scale(-1, 1); c2.drawImage(c, -Math.round(c.width / 2), -c.height * sq, c.width, c.height * sq); c2.restore(); };
// 出手、被打的位移：照 fightfx.js ffHero 的算式
function lunge(o){ const a = T - (o.took ?? -1e9), b = T - (o.hit ?? -1e9), d = o.dir, k = ffK; if (a >= 0 && a <= 190) return -d * 4 * (1 - k(a, 190)); if (b < -130 || b > 180) return 0; return far() ? (b > -40 && b < 120 ? -d * 2 * (1 - k(Math.abs(b), 120)) : 0) : d * (b < -50 ? -2 * k(b + 130, 80) : b < 0 ? -2 + 7 * k(b + 50, 50) : 5 * (1 - k(b, 180))); }
function person(o){ if (o.hid) return; if (o === hero && o.wrap) { const c = run && run.k === 4 ? SP.wrapT || (SP.wrapT = TBA.wrapped(spr('v_idle'))) /* §F3-洞-墓：纏的是繃帶 */ : SP.wrap || (SP.wrap = WDA.wrapped(spr('v_idle'))), j = T - (o.took2 ?? -1e9) < 110 ? Math.round(Math.sin(T / 14)) : 0; shad(o.x, o.y, 9); put(c, o.x + j * 2, o.y - (o.jy || 0) + 11 - c.pb, o.dir < 0); bar(o.x, o.y + 5, 26, o.hp / o.max, '#ff5a4a'); if (run) bar(o.x, o.y + 9, 26, (run.mv ?? (H().mpv || 0)) / run.MX, '#59a8ff'); emo(o, o.y - 20); return; }   // §F3-洞-林：被絲包住，只露出頭
  const f = Math.floor(T / 130) % 4; let n; if (o === agent) n = o.crouch ? 'a_crouch' : o.walk ? 'a_walk' + f : 'a_idle'; else { const a = o.armed ? 'h' : 'v'; n = o.down ? 'h_down' : o.atk != null ? 'h_atk' + o.atk : o.crouch ? 'h_crouch' : o.climb ? 'v_walk' + f : o.walk ? a + '_walk' + f : a + '_idle'; }
  let c = spr(n); const q = T - (o.took ?? -1e9); if (o === hero && q >= 0 && q < 150) c = tint(n, q < 60 ? '#ffffff' : '#ff4a4a', 0, .7); const y = o.y - (o.jy || 0), x = o.x + (o === hero ? lunge(o) : 0);
  if (!o.climb && o.a == null) shad(o.x, o.y, 8 - (o.jy || 0) * .12);
  if (o.trail && T - (o.gt || 0) >= 50) { o.gt = T - (o.gt || 0) < 100 ? o.gt + 50 : T; /* 平均每 50 毫秒留一個，不管一秒畫幾次 */ o.ghosts.push({ x:o.x, y, n, t:T, d:o.dir }); } (o.ghosts || []).forEach(g => { const a = 1 - (T - g.t) / 260; if (a > 0) { c2.globalAlpha = a * .55; put(tint(g.n, '#bfe8ff', 0, .75), g.x, g.y + 9, g.d < 0); } }); c2.globalAlpha = 1; if (o.ghosts) o.ghosts = o.ghosts.filter(g => T - g.t < 260);
  if (o.a != null) c2.globalAlpha = Math.max(0, o.a); put(c, x, y + 9, o.dir < 0, 1, o.lean ? .12 : 0); c2.globalAlpha = 1;
  if (o.drink != null) { const k = cl((T - o.drink) / (o.dkM ? o.dkL : 900), 0, 1), up = Math.min(1, k * 4); put(o.dkM ? SP.potionM : SP.potion, o.x + 7 * o.dir * (1 - up * .45), y - 4 - up * 4, 0, 1, -o.dir * up * 1.9); }
  if (o === hero && scene === 'field' && o.y > 40 && !o.climb) bar(o.x, o.y + 5, 26, o.hp / o.max, low() < DUN_POT && Math.floor(T / 300) % 2 ? '#ffffff' : '#ff5a4a');
  if (o === hero && scene === 'field' && o.y > 40 && !o.climb && run) bar(o.x, o.y + 9, 26, (run.mv ?? (H().mpv || 0)) / run.MX, '#59a8ff');   // 魔力條：跟野外一樣在血條下面
  emo(o, y - 20); }
function bar(x, y, w, k, c){ x = Math.round(x - w / 2); y = Math.round(y); c2.fillStyle = OL; c2.fillRect(x - 1, y - 1, w + 2, 5); c2.fillStyle = '#6b4a4a'; c2.fillRect(x, y, w, 3); c2.fillStyle = c; c2.fillRect(x, y, Math.max(0, Math.round(w * cl(k, 0, 1))), 3); }
function emo(o, y){ if (!o.emo || T > o.emo[1] || bubs.some(b => b.who === o)) return; const r = emoFrame(o.emo[0], T); if (!r) return; const e = r.s.e; c2.drawImage(r.s.cv, r.i * e.w, 0, e.w, e.h, Math.round(o.x - e.w / 2), Math.round(y - e.h), e.w, e.h); }
function mobDraw(m){ const side = hero.x < m.x ? 1 : -1, r = m.dead ? ffDeath(T - m.dead, side, m.air) : ffHitPose(m.hs || [], T, side); if (m.dead && !r) return; const f = Math.floor((T + m.ph * 100) / 220) % 4, bob = !r && (f === 1 || f === 2) ? 1 : 0, air = m.air ? m.air + Math.round(Math.sin(T / 300 + m.ph) * 1.5) : 0;
  let dx = r ? r.dx : 0; const a = T - (m.att ?? -1e9) - 140; if (!r && a >= -140 && a <= 170) dx = -side * (a < -60 ? -2 * ffK(a + 140, 80) : a < 0 ? -2 + 10 * ffK(a + 60, 60) : 8 * (1 - ffK(a, 170)));
  c2.globalAlpha = r && r.a != null ? r.a : 1; shad(m.x + dx, m.y, 6); put(mobC(m.k, r ? r.kind : 'idle', r ? r.f : f), m.x + dx, m.y - Math.max(0, air + (r && r.lift || 0)) + 1 - bob, side > 0 /* §C1-5：圖朝右，他在左邊才翻面 */, r && r.sq || 1); c2.globalAlpha = 1; if (!m.dead && m.hp < m.max) bar(m.x, m.y - m.h - air - 6, 16, m.hp / m.max, '#e84537'); }
function bossDraw(){ if (boss.k === 4) { c2.save(); c2.beginPath(); c2.rect(-200, FL[2] - 300, 900, 302); c2.clip(); try { bossDraw0(); } finally { c2.restore(); } }   /* §F3-洞-墓：石棺王躺在石棺裡的時候，不畫到地板下面 */ else if (boss.k === 3) { c2.save(); c2.beginPath(); c2.rect(-200, FL[2] - 86, 900, 200); c2.clip(); try { bossDraw0(); } finally { c2.restore(); } } else bossDraw0(); }   // 織巢大蛛縮上去時不畫到洞頂外面
function bossDraw0(){ const B = boss, wd = B.k === 3, f = B.pose === 'roll' ? Math.floor(T / (B.fast ? 40 : 80)) % 8 : Math.floor(T / (B.pose === 'wind' ? 110 : B.pose === 'tired' ? 420 : 300)) % 2, Q = KD[B.k], M0 = MK[B.k][B.tone][B.pose], M = M0[f % M0.length], off = B.k === 1 ? Math.min(1, Math.max(0, Math.abs(B.x - 289) - 6) / 24) * 7 : 0 /* 離開金幣堆就踩到地上 */, hg = wd ? B.hg = B.hg == null ? 8 : B.hg + ((['slam', 'dive', 'tired', 'dead'].includes(B.pose) ? 0 : 8) - B.hg) * .25 : 0 /* 平常吊在絲上，離地 8 格 */, y = B.y - B.jy - hg + off + Q.dy - 3; let x = B.x; if (B.gone) { const k = (T - B.gone) / 700; if (k > 1) return; c2.globalAlpha = 1 - k; if (!B.ns) shad(x, B.y, 18); put(M, x, y + 3, 0, 1 - k * .7); c2.globalAlpha = 1; return; }
  if (B.dying) x += Math.sin(T / 12) * 2; if (!B.ns) /* 在石棺裡：沒有影子 */ shad(B.x, B.y, wd ? B.up ? 5 + 18 * (B.mk || 0) : Math.max(4, 22 - B.jy * .2) : 19 - B.jy * .15);
  if (wd && B.pose !== 'dead' && !B.gone) { const y0 = FL[2] - 92, y1 = Math.round(y + 3 - WDA.SPH + (B.pose === 'dive' || B.pose === 'slam' ? 12 : 0)), X = Math.round(x); if (y1 > y0) { c2.fillStyle = OL; c2.fillRect(X - 3, y0, 6, y1 - y0); c2.fillStyle = '#ffffff'; c2.fillRect(X - 1, y0, 2, y1 - y0); } }
  if (B.mark) { const on = Math.floor(T / 130) % 2; for (let i = -3; i <= 3; i++) { c2.fillStyle = on ? '#ff5a3a' : '#ffd23a'; c2.fillRect(Math.round(B.mark + i * 6 - 2), B.y + 1 - Math.abs(i) % 2, 4, 2); } }
  if (B.pose === 'wind') { x += Math.sin(T / 22); const r = 1 + Math.floor((T - B.glow) / 120) % 3, g = MK[B.k].glow[B.tone][f], s = 1 + r * .05; c2.globalAlpha = .9 - r * .22; c2.save(); c2.translate(x, y + 3); c2.scale(s, s); [[-1.6, 0], [1.6, 0], [0, -1.6]].forEach(([a, b]) => c2.drawImage(g, a - g.width / 2, b - g.height)); c2.restore(); c2.globalAlpha = 1; }
  const r = ffHitPose(B.hs || [], T, 1), hit = r && r.kind === 'hurt'; put(hit ? tint('boss' + B.k + B.tone + B.pose + f % M0.length, r.f ? '#ffffff' : '#ff4a4a', M, r.f ? .85 : .4) : M, x + (r ? r.dx * .5 : 0), y + 3, 0, B.pose === 'slam' ? .94 : B.pose === 'tired' && f ? .97 : 1); emo(B, y - Q.top); }
// 金蟾的金幣堆：牠跳走了也留在原地
function pileDraw(){ if (!boss || boss.k !== 1) return; const k = boss.gone ? 1 - cl((T - boss.gone - 500) / 1500, 0, 1) : 1; if (k > .02) put(MK.pile, 289, boss.y + 3, 0, k); }   // 打倒後，金幣堆跟著噴光
// 贏一次，下次更多：一道金光從地上衝起來
function beamDraw(){ if (!beam) return; const k = cl((T - beam.t0) / 260, 0, 1), h = 110 * EZ.out(k); [[13, .22, '#ffd23a'], [9, .35, '#ffe88a'], [4, .6, '#fffbe0']].forEach(([w, a, c]) => { c2.globalAlpha = a * (.85 + .15 * Math.sin(T / 60)); c2.fillStyle = c; c2.fillRect(Math.round(beam.x - w * k), Math.round(beam.y - h), Math.round(w * 2 * k), Math.round(h)); }); c2.globalAlpha = 1; for (let i = 0; i < 7; i++) { const q = (T / 700 + i / 7) % 1; c2.fillStyle = i % 2 ? '#fff3a0' : '#ffffff'; c2.fillRect(Math.round(beam.x + Math.sin(i * 2.4) * 15), Math.round(beam.y - q * 96), 2, 3); } }
// §K-順-5：不會動的（繩子、塌掉的洞口、洞口照下來的光）先畫好存起來，之後每格只貼一次。鑰匙固定幾種，不會越存越多；關掉副本就放掉（open 重建 SP）
function still(key, x, y, w, h, f){ let c = SP[key]; if (!c) { c = SP[key] = A.mkCv(w, h); const g = c2; c2 = c.getContext('2d'); c2.imageSmoothingEnabled = false; c2.translate(-x, -y); try { f(c2); } finally { c2 = g; } } c2.drawImage(c, x, y); }
const rope = (x, a, b) => still('rope' + x + '_' + a, x - 5, a - 13, 10, b - a + 14, () => rope0(x, a, b));
const hole = G => { const im = spr('w_rock'); still('hole' + G.width + '_' + im.width, 160, -20, 80, 52, () => hole0(G)); };
function field(x0, x1){ const K = bgK(); if (K === 3) { wood(x0, x1); return; } if (K === 4) { tomb(x0, x1); return; } if (K) { RFB.draw(c2, K, x0, x1, T, cam.y); rope(200, K === 2 ? -4 : -2, 126); rope(322, 126, 236); rope(160, 236, 364); RFB.front(c2, K, T, fog); SBG.drips(c2, CAVE, T, K === 1 ? fog : [1, 1, 1]); fogDraw(); return; }
  if (cam.y < 190) SBG.back(c2, x0, x1, -62, T, { mill:60 }); c2.fillStyle = '#8a5a41'; c2.fillRect(-60, 28, 560, 4); c2.fillStyle = '#4d3340'; c2.fillRect(-60, 30, 600, 700); c2.drawImage(holeOpen ? CAVE1 : DIRT0, CAVE.x0, CAVE.y0);
  const G = zoneStrip(0), X = -200, top = -140; if (!holeOpen) c2.drawImage(G, X, top); else { const w = G.width - 416; c2.drawImage(G, 0, 0, 384, 170, X, top, 384, 170); c2.drawImage(G, 416, 0, w, 170, X + 416, top, w, 170); c2.drawImage(G, 384, 0, 32, 134, 184, top, 32, 134); hole(G); }
  if (cam.y < 190) { SBG.lawn(c2, 'stgH', x0, x1, -24, -14, T, '#8bc96a'); SBG.puddles(c2, x0, x1, 4, T, x => holeOpen && Math.abs(x - 200) < 36); }
  if (crack) { c2.fillStyle = OL; for (let i = 0; i < 46 * crack; i++) { const s = i % 2 ? 1 : -1, d = i >> 1; c2.fillRect(Math.round(200 + s * d), Math.round(4 + Math.sin(d * 1.7) * 3), 1, 2 + (d % 5 === 0 ? 3 : 0)); if (d % 6 === 3) c2.fillRect(Math.round(200 + s * d), 6, 1, Math.round(crack * 14)); } }
  if (holeOpen) { rope(200, -2, 126); rope(322, 126, 236); rope(160, 236, 364); deco(); SBG.shrooms(c2, T, fog); SBG.drips(c2, CAVE, T, fog); fogDraw(); } }
// §F3-洞-墓 荒地：後面是荒地的地面（跟大地圖同一條），沙堆（石門）在路後面，底下是三層的古墓；上下走石階，牆上有火把，地上有甲蟲在爬
const TGX = -164;   // 大地圖那條往左移多少：沙堆在地圖上的位置剛好對到畫面的 200
function tomb(x0, x1){ const G = zoneStrip(2), top = -140; if (cam.y < 190) SBG.back(c2, x0, x1, -62, T, {}); c2.fillStyle = '#8a5a41'; c2.fillRect(-60, 28, 560, 4); c2.fillStyle = '#4d3340'; c2.fillRect(-60, 30, 600, 700); c2.drawImage(holeOpen ? TBA.cave() : TBA.dirt(), CAVE.x0, CAVE.y0);
  if (cam.y < 190) { c2.drawImage(G, TGX + G.width - 40, top); c2.drawImage(G, TGX, top); TBA.ruinPut(c2, ruinK == null ? (holeOpen ? 1 : 0) : ruinK, 200, -11); }
  if (holeOpen) { stair(200, 30, 126); stair(322, 126, 236); stair(160, 236, 364); TBA.deco(c2, T, fog); [[0, 146, 300], [1, 170, 330]].forEach(([r, a, b], i) => { if (fog[r] > .6) return; const q = (T / 11000 + i * .41) % 2, k = q < 1 ? q : 2 - q; put(SP.bug[Math.floor(T / 140) % 2], lerp(a, b, k), FL[r] + 1, q >= 1); }); fogDraw(); } }
const stair = (x, a, b) => still('stair' + x, x - 7, a, 14, b - a, () => TBA.steps(c2, x, a, b));
// 石棺和棺蓋：back＝0 畫在牠後面的（靠牆立著的棺蓋）、1 畫在牠前面的（石棺、拿在外面的棺蓋）
function tombDraw(front){ if (!tb || !boss || boss.k !== 4) return; const F = FL[2], j = tb.shk ? Math.round(Math.sin(T / 16)) : 0;
  if (!front) { if (tb.wall) put(SP.tlidUp, TLX, F + 2); return; }
  put(tb.shut ? SP.cof1 : SP.cof0, TCX + j, F + 2); const L = tb.lid; if (L) { c2.save(); c2.translate(Math.round(L.x), Math.round(L.y)); c2.rotate(L.r || 0); c2.drawImage(SP.tlid, -30, -6); c2.restore(); } }
// 甩出來的那條繃帶：從牠的手連到他身上（k＝伸出去幾成）
function bandDraw(){ if (hero.star > T) { for (let i = 0; i < 3; i++) { const a = T / 160 + i * 2.094, x = Math.round(hero.x + Math.cos(a) * 8), y = Math.round(hero.y - 27 + Math.sin(a) * 2.5); c2.fillStyle = OL; c2.fillRect(x - 2, y - 2, 5, 5); c2.fillStyle = '#ffd23a'; c2.fillRect(x - 1, y - 1, 3, 3); c2.fillStyle = '#fff8b0'; c2.fillRect(x, y, 1, 1); } }   /* 從石棺滾出來：頭上轉星星 */ const e = bandE, B = boss; if (!e || !B) return; const x0 = B.x - 21, y0 = B.y - B.jy - 22, x1 = lerp(x0, hero.x + 5, e.k), y1 = lerp(y0, hero.y - (hero.jy || 0) - 11, e.k); TBA.band(c2, x0, y0, x1, y1, e.sag + (e.tug ? Math.sin(T / 45) * 1.5 : 0), e.cut); }
// §F3-洞-林 森林：後面是遠樹和地面（跟大地圖同一條），老樹站在路後面，樹根底下是三層的樹洞
const WX = -140;
function wood(x0, x1){ const G = zoneStrip(1), top = -140; if (cam.y < 190) SBG.back(c2, x0, x1, -62, T, {}); c2.fillStyle = '#8a5a41'; c2.fillRect(-60, 28, 560, 4); c2.fillStyle = '#4d3340'; c2.fillRect(-60, 30, 600, 700); c2.drawImage(holeOpen ? WDA.cave() : DIRT0, CAVE.x0, CAVE.y0);
  if (cam.y < 190) { c2.drawImage(G, WX + 388, top); c2.drawImage(G, WX, top); /* 地圖最右邊會淡掉，後面先墊一張 */ SBG.lawn(c2, 'stgW', x0, x1, -24, -14, T, '#8bc96a'); WDA.treePut(c2, webT == null ? 2 : 1, 200, -13); if (webT != null) WDA.web(c2, 200, -13, Math.max(0, T - webT)); SBG.puddles(c2, x0, x1, 4, T, x => Math.abs(x - 200) < 30); }
  if (holeOpen) { silk(200, 30, 126); silk(322, 126, 236); silk(160, 236, 364); woodDeco(); WDA.hang(c2, T, fog); SBG.shrooms(c2, T, fog); SBG.drips(c2, CAVE, T, fog); fogDraw(); } }
const silk = (x, a, b) => still('silk' + x, x - 3, a, 6, b - a, () => { c2.fillStyle = OL; c2.fillRect(x - 3, a, 6, b - a); c2.fillStyle = WDA.W2; c2.fillRect(x - 1, a, 2, b - a); c2.fillStyle = WDA.W3; for (let y = a; y < b; y += 5) c2.fillRect(x - 1, y, 1, 2); });
function woodDeco(){ [['w_log', 292, 125], ['w_mush', 150, 125], ['w_mush', 330, 235], ['w_stump', 212, 235], ['w_rock', 270, 234], ['w_log', 316, 363], ['w_mush', 138, 364], ['w_rock', 344, 364]].forEach(([n, x, y]) => put(spr(n), x, y)); }
function fogDraw(){ const K = bgK(), DIRT = isRf(K) ? RFB.shut(K) : K === 4 ? TBA.dirt() : DIRT0; CAVE.rooms.forEach((r, i) => { if (fog[i] <= 0) return; c2.globalAlpha = fog[i]; const t = i ? CAVE.rooms[i - 1].fl + (K === 2 ? 30 : 12) : 30, b = i === 2 ? CAVE.y0 + CAVE.h : r.fl + 12, sx = SX[i], C = CAVE, seg = (a, z, y0, y1) => c2.drawImage(DIRT, a - C.x0, y0 - C.y0, z - a, y1 - y0, a, y0, z - a, y1 - y0);
  if (i) seg(C.x0, C.x0 + C.w, t, b); else { seg(C.x0, sx - 18, t, b); seg(sx + 18, C.x0 + C.w, t, b); if (K === 2) seg(sx - 18, sx + 18, t, b); c2.fillStyle = K === 1 ? '#121a26' : '#1d1119'; if (K !== 2) for (let y = 34; y < b; y += 2) { c2.globalAlpha = fog[0] * Math.min(.96, (y - 34) / 60); c2.fillRect(sx - 18, y, 36, 2); } } c2.globalAlpha = 1; }); }
function hole0(G){ // 塌掉的地方：洞口的弧形邊、剖開的路面、兩邊的碎石
  const wd = y => 17 + Math.round(Math.sin(y * .8) * 1.4) + (y > 20 ? -1 : 0); c2.drawImage(G, 384, 124, 32, 46, 184, -16, 32, 46);
  for (let y = -11; y < 30; y++) { const w = y < 2 ? Math.round(20 * Math.sqrt(Math.max(0, 1 - ((y - 2) / 13) ** 2))) + (y % 3 ? 0 : 1) : wd(y) + (y < 6 ? 3 : 0); if (w < 3) continue; c2.fillStyle = OL; c2.fillRect(200 - w - 2, y, w * 2 + 4, 1); if (y < -9) continue; c2.fillStyle = y < 2 ? '#8a5a41' : mix('#5a3a34', '#33232f', Math.min(1, y / 26)); c2.fillRect(200 - w, y, w * 2, 1); if (y > -7) { const q = Math.max(0, w - 4); c2.fillStyle = y < 4 ? '#4a2f30' : mix('#4a2f30', '#2a1a22', Math.min(1, y / 26)); c2.fillRect(200 - q, y, q * 2, 1); } }
  [[172, 9, 1], [229, 6, 0], [225, 20, 1]].forEach(([x, y, f]) => put(spr('w_rock'), x, y, f)); c2.fillStyle = OL; [[-22, 0, -1], [-23, 13, -1], [23, -3, 1], [21, 14, 1]].forEach(([x, y, d]) => { for (let i = 0; i < 9; i++) c2.fillRect(200 + x + d * i, y + (i >> 2) - (i % 3 === 2 ? 1 : 0), 1, 2); }); }
function rope0(x, a, b){ c2.fillStyle = OL; c2.fillRect(x - 3, a, 6, b - a); c2.fillStyle = '#d9b06a'; c2.fillRect(x - 1, a, 2, b - a); c2.fillStyle = '#a87838'; for (let y = a; y < b; y += 4) c2.fillRect(x - 1, y, 1, 2); for (let y = a + 9; y < b - 4; y += 12) { c2.fillStyle = OL; c2.fillRect(x - 4, y - 1, 8, 5); c2.fillStyle = '#e8c88a'; c2.fillRect(x - 2, y + 1, 4, 1); } if (a < 0) { c2.fillStyle = OL; c2.fillRect(x - 5, a - 12, 10, 12); c2.fillStyle = '#a0683a'; c2.fillRect(x - 3, a - 10, 6, 8); c2.fillStyle = '#d9b06a'; c2.fillRect(x - 3, a - 6, 6, 2); } }
function deco(){ [['w_rock', 158, 125], ['w_sprout', 296, 124], ['w_rock', 282, 125], ['w_rock', 268, 234], ['w_hay', 206, 234], ['carrot', 178, 235], ['carrot', 186, 236], ['w_hay', 318, 362], ['w_hay', 330, 364], ['w_hay', 306, 364], ['carrot', 296, 364], ['carrot', 341, 366], ['w_rock', 140, 362], ['w_log', 268, 361]].forEach(([n, x, y]) => put(spr(n), x, y)); }
function light(){ // 洞裡的光：他身上、洞口照下來的光、發光的頭目、會發光的菇；一格一格混過去（stagebg.js）
  if (scene !== 'field' || !holeOpen) return; const dk0 = cl(hero.y / 100, 0, 1); if (!dk0) return; const L = MK.light, g = L.getContext('2d'); if (L.width !== CAVE.w) { L.width = CAVE.w; L.height = CAVE.h; } g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, L.width, L.height); g.fillStyle = 'rgba(22,10,26,.62)'; g.fillRect(0, 0, L.width, L.height); g.globalCompositeOperation = 'destination-out';
  const c = (x, y, r, a) => SBG.cut(g, x - CAVE.x0, y - CAVE.y0, r * 2, 1 - (1 - a) ** 3.5), fl = Math.floor(T / 180) % 3; if (hero.y > 20) c(hero.x, hero.y - 10, 74 + fl, .5); if (boss && !boss.gone) c(boss.x, boss.y - 16, boss.pose === 'wind' ? 74 + fl * 3 : 48, .42); if (bundleE && bundleE.a) c(bundleE.x, bundleE.y - 8, 46 + fl * 2, .5);
  const K = bgK(); if (K === 4) { TBA.TORCH.forEach(([x, r]) => { if (fog[r] <= .6) c(x, CAVE.rooms[r].top + 30, 42 + fl * 2, .5); }); if (tb) c(TCX, FL[2] - 12, 40, .4); c2.globalAlpha = dk0; c2.drawImage(L, CAVE.x0, CAVE.y0); c2.globalAlpha = 1; return; }   /* §F3-洞-墓：上面是石門，沒有照下來的光；亮的是牆上的火把 */ if (K === 3) { SBG.shroomLight(c, T, fog); c2.globalAlpha = dk0; c2.drawImage(L, CAVE.x0, CAVE.y0); c2.globalAlpha = 1; SBG.shroomTint(c2, T, fog); return; }   /* 樹洞：上面被樹蓋住，沒有照下來的光 */ if (K) { RFB.light(c, K, T, fog); g.fillStyle = '#000'; for (let y = 0; y < 70; y++) { g.globalAlpha = 1 - y / 70; g.fillRect(0, y, L.width, 1); } g.globalAlpha = 1; } /* 沒有地面擋著，暗的地方慢慢接上去 */ if (!K) SBG.shroomLight(c, T, fog); if (!K) { const c0 = c2; c2 = g; try { still('beamL', 200 - CAVE.x0 - 34, 0, 68, 104, q => SBG.beam(q, 200 - CAVE.x0, 0, 104, 28, 60, 0, .6, '#000')); } finally { c2 = c0; } } c2.globalAlpha = dk0; c2.drawImage(L, CAVE.x0, CAVE.y0); c2.globalAlpha = 1;
  if (K) { RFB.tint(c2, K, T, fog); return; } SBG.shroomTint(c2, T, fog); const sun = SBG.sunny(); still('beam' + sun, 170, 6, 60, 122, g => SBG.beam(g, 200, 6, 128, 24, 52, 0, sun ? .16 : .1, sun ? '#fff0b4' : '#c8d8e8')); SBG.motes(c2, 200, 10, 122, 40, T, 14); }
function village(x0, x1){ SBG.street(c2, x0, x1, T, { hr:hourOf() < 16 && hourOf() >= 8 ? hourOf() : 17.6 /* 撤退那天是下午回來 */ });
  if (vcap) { [[-34, -34], [214, -33]].forEach(([x, y]) => put(spr('w_tree'), x, y)); put(CA.branch(0), 72, -13); put(spr('w_bush'), 118, -11); put(spr('w_bush'), 24, -11); SBG.lampP(c2, 34, -9, 1); SBG.lampP(c2, 110, -9, 1); put(SP.crate, 94, 3); c2.fillStyle = 'rgba(224,110,48,.13)'; c2.fillRect(x0, -340, x1 - x0, 760); return; }   // §F3-洞-墓：住王都分部的，在分部門口打開   // 跟大畫面的大街同一片，傍晚（stagebg.js）
  const h = H(); [[-34, -34], [16, -36], [172, -34], [214, -33]].forEach(([x, y]) => put(spr('w_tree'), x, y)); put(spr('b_' + fName('office', 0, ofStage())), 72, -13); put(spr('b_' + fName('home', 0, 0, h.child ? 3 : h.married ? 2 : h.house ? 1 : 0)), -16, -13); put(spr('b_smith'), 152, -13); put(spr('w_bush'), 112, -11); put(spr('w_bush'), 28, -11); SBG.smoke(c2, 135, -76, T); SBG.lampP(c2, 27, -9, 1); SBG.lampP(c2, 107, -9, 1); put(SP.crate, 94, 3); c2.fillStyle = 'rgba(224,110,48,.13)'; c2.fillRect(x0, -340, x1 - x0, 760); }
function identDraw(){ if (!ident || ident.brk) return; const k = cl((T - ident.t0) / 500, 0, 1), x = 94, y = -34 - EZ.out(k) * 6 + Math.sin(T / 300) * 1.5, n = 'g_' + ident.it.slot; c2.save(); c2.translate(x, y); for (let i = 0; i < 10; i++) { c2.save(); c2.rotate(i * .628 + T / 1800); c2.globalAlpha = (i % 2 ? .75 : .4) * k; c2.fillStyle = ident.col; c2.beginPath(); c2.moveTo(-2, 0); c2.lineTo(2, 0); c2.lineTo(9, 58 * k); c2.lineTo(-9, 58 * k); c2.fill(); c2.restore(); } c2.globalAlpha = 1; const s = 1 + EZ.out(k); c2.scale(s, s); const t = tint(n, ident.col); [[-9, -8], [-7, -8], [-8, -9], [-8, -7]].forEach(([a, b]) => c2.drawImage(t, a, b)); c2.drawImage(spr(n), -8, -8); c2.restore(); }
function bundleDraw(){ const b = bundleE; if (!b || !b.a) return; const x = b.x, y = b.y - b.jy; if (b.ray || b.glow) { c2.save(); c2.translate(x, y - 9); for (let i = 0; i < 8; i++) { c2.save(); c2.rotate(i * .785 + T / 1500); c2.globalAlpha = .28 * (b.glow || 1); c2.fillStyle = '#ffe88a'; c2.beginPath(); c2.moveTo(-1, 0); c2.lineTo(1, 0); c2.lineTo(6, 34); c2.lineTo(-6, 34); c2.fill(); c2.restore(); } c2.restore(); c2.globalAlpha = 1; } put((b.w === 2 ? SP.jar : b.w ? SP.bunW : MK.bundle)[Math.floor(T / 260) % 2], x, y + 3, 0, 1, b.rot || 0); }
function shotDraw(){ shots = shots.filter(s => { const k = (T - s.t) / 110; if (k >= 1) return false; if (k < 0) return true; const x = Math.round(lerp(s.x0, s.x1, k)), y = Math.round(lerp(s.y, s.y1, k)), h = H(); if (h.cls === 'archer') { if (s.big) { c2.fillStyle = OL; c2.fillRect(x - 14, y - 3, 28, 7); c2.fillRect(s.d < 0 ? x - 12 : x + 6, y - 6, 6, 13); c2.fillStyle = '#ffd23a'; c2.fillRect(x - 12, y - 1, 24, 3); c2.fillStyle = '#ffffff'; c2.fillRect(s.d < 0 ? x - 10 : x + 8, y - 4, 2, 9); c2.fillRect(s.d < 0 ? x - 12 : x + 10, y - 1, 2, 3); return true; } c2.fillStyle = OL; c2.fillRect(x - 7, y - 1, 14, 3); c2.fillStyle = '#e8c88a'; c2.fillRect(x - 6, y, 12, 1); } else { if (s.big) { c2.fillStyle = OL; c2.fillRect(x - 9, y - 7, 18, 14); c2.fillRect(x - 7, y - 9, 14, 18); c2.fillStyle = '#b98cff'; c2.fillRect(x - 7, y - 5, 14, 10); c2.fillRect(x - 5, y - 7, 10, 14); c2.fillStyle = '#ffffff'; c2.fillRect(x - 3, y - 4, 6, 7); return true; } c2.fillStyle = OL; c2.fillRect(x - 4, y - 4, 8, 8); c2.fillStyle = '#d8b0ff'; c2.fillRect(x - 3, y - 3, 6, 6); c2.fillStyle = '#ffffff'; c2.fillRect(x - 1, y - 1, 2, 2); } return true; }); }
function frame(dt){
  pxClr(cv);
  const z = cam.z, Z = P * z; c2.setTransform(1, 0, 0, 1, 0, 0); c2.imageSmoothingEnabled = false; if (scene === 'vil' || !isRf(bgK())) { c2.fillStyle = '#33232f'; c2.fillRect(0, 0, cv.width, cv.height); }   /* 裂縫裡 riftbg.js 會整片塗滿，不用先塗一次 */
  let fx = cam.fx; if (cam.fo) { fx = cam.fx = cam.fo.x + (cam.fo.x < 240 ? 14 : -6); cam.fy = cam.fo.y + cam.fdy; }
  else if (kind === 'run' && run && run.room === 2 && hero.y === FL[2]) fx = Math.min(cam.fx, hero.x + cv.width / 2 / (P * cam.fz) - 28);   // 頭目那關：鏡頭怎麼移，勇者都要留在畫面裡（牠常常跳到左邊來才累倒）
  const q = 1 - Math.exp(-dt / 230); cam.x += (fx - cam.x) * q; cam.y += (cam.fy - cam.y) * q; cam.z += (cam.fz - cam.z) * q;
  shake = Math.max(0, shake - dt / 95); const sx = calm ? 0 : Math.sin(T / 17) * shake * .7, sy = calm ? 0 : Math.cos(T / 13) * shake * .7, ox = Math.round(cv.width / 2 - (cam.x + sx) * Z), oy = Math.round(cv.height * fcy - (cam.y + sy) * Z); c2.setTransform(Z, 0, 0, Z, ox, oy); const x0 = -ox / Z - 2, x1 = x0 + cv.width / Z + 4;
  if (scene === 'vil') village(x0, x1); else field(x0, x1);
  chunks = chunks.filter(c => { const G = zoneStrip(0), t = (T - c.t0) / 1000; if (t < 0) { c2.drawImage(G, c.sx, c.sy, c.w, c.h, c.x, c.y, c.w, c.h); return true; } const y = c.y + c.vy * t + 210 * t * t; if (y > 118) { if (R() < .5) dust(c.x, 126, 2); return false; } c2.save(); c2.translate(c.x + c.vx * t + 3, y + 5); c2.rotate(c.r * t); c2.fillStyle = OL; c2.fillRect(-c.w / 2 - 1, -c.h / 2 - 1, c.w + 2, c.h + 2); c2.drawImage(G, c.sx, c.sy, c.w, c.h, -c.w / 2, -c.h / 2, c.w, c.h); c2.restore(); return true; });
  if (scene === 'field') { mobs.forEach(mobDraw); if (boss) { pileDraw(); tombDraw(0); bossDraw(); tombDraw(1); } }
  ffDrawCoins(hero, T, c2);
  drops.forEach(d => { if (d.a <= 0) return; c2.globalAlpha = Math.min(1, d.a); const c = d.im || SP[d.k]; if (d.im) { if (c.complete && c.naturalWidth) c2.drawImage(c, Math.round(d.x - d.sz / 2), Math.round(d.y - d.sz + 2), d.sz, d.sz); c2.globalAlpha = 1; return; } c2.save(); c2.translate(d.x, d.y - c.height / 2 + 2); c2.rotate(d.r || 0); c2.drawImage(c, -c.width / 2, -c.height / 2); c2.restore(); c2.globalAlpha = 1; });
  person(agent); if (scene === 'vil') { person(hero); identDraw(); bundleDraw(); } else { light(); if (boss && boss.pose === 'wind') bossDraw(); else if (boss && !boss.gone) emo(boss, boss.y - boss.jy - KD[boss.k].top); shotDraw(); beamDraw(); tongueDraw(); skPerson(); bandDraw(); skAura(); skFx(); bundleDraw(); xpDraw(); }
  { const y0 = -oy / Z, y1 = y0 + cv.height / Z; if (scene === 'vil') SBG.rain(c2, x0, x1, y0, y1, T); else if (!isRf(bgK())) { SBG.rain(c2, x0, x1, y0, Math.min(y1, 28), T); if (holeOpen && !bgK()) SBG.rainIn(c2, 200, 24, 26, 118, T); } }   // 下雨：地面以上才有，洞口掉一點進去
  FGT.P = FGT.P.filter(p => T - p.t0 < p.l); ffDrawBits(T, c2);
  parts = parts.filter(p => { const t = (T - p.t0) / 1000; if (T - p.t0 > p.l) return false; const y = Math.min(p.fl, p.y + p.g * t * t), x = Math.round(p.x); c2.fillStyle = OL; c2.fillRect(x - 2, Math.round(y) - 2, p.s + 4, p.s + 4); c2.fillStyle = p.c; c2.fillRect(x, Math.round(y), p.s, p.s); return true; });
  c2.setTransform(1, 0, 0, 1, 0, 0); const s0 = skNm ? skNm.t0 : -1, dn = L => { c2.textAlign = 'center'; c2.textBaseline = 'middle'; return L.filter(n => { const a = T - n.t0, t = a / 850; if (t > 1) return false; let X = ox + n.x * Z; const s = Math.round(n.s * P * ffPop(a)); let Y = oy + (n.y - EZ.out(t) * 13) * Z; c2.globalAlpha = t > .75 ? (1 - t) * 4 : 1; c2.font = `${s}px Cubic11, GenSen, sans-serif`; c2.lineJoin = 'round'; c2.lineWidth = Math.max(3, P * 3); if (X > 0 && X < cv.width) { const m = c2.measureText(n.t).width / 2 + 5 * P; if (m * 2 < cv.width) X = clamp(X, m, cv.width - m); if (n.up == null) n.up = skBox && X + m > skBox[0] && X - m < skBox[2] && oy + n.y * Z + s / 2 > skBox[1] && oy + (n.y - 13) * Z - s / 2 < skBox[3] ? Math.max(0, oy + n.y * Z - (skBox[1] - n.s * P * .8)) : 0; Y -= n.up; /* 會撞到招式牌的數字，從牌子上面冒；一開始就決定，飄到一半不跳 */ } /* 字不超出畫面 */ c2.strokeStyle = '#3b2616'; c2.strokeText(n.t, X, Y); c2.fillStyle = n.c; c2.fillText(n.t, X, Y); c2.globalAlpha = 1; return true; }); };
  skBox = null; const A = dn(nums.filter(n => n.t0 < s0)); skName(ox, oy, Z); nums = A.concat(dn(nums.filter(n => n.t0 >= s0)));   // 放這招之前就飄著的數字畫在牌子後面
  if (flash > 0) { c2.fillStyle = `rgba(255,255,255,${calm ? flash * .3 : flash})`; c2.fillRect(0, 0, cv.width, cv.height); flash = Math.max(0, flash - dt / 400); }
  const Q = cv.width / W; bubs = bubs.filter(b => { if (T > b.end) { b.el.remove(); return false; } let X, Y; if (b.who === 'up') { X = W / 2; Y = 190 * UZ1; } else { X = (ox + b.who.x * Z) / Q; Y = (oy + (b.who.y - (b.who.jy || 0) - b.dy) * Z) / Q + 6; } const hw = b.w / 2 + 6, bx = cl(X, hw, W - hw); b.el.style.left = bx + 'px'; b.top = Math.max(Y, b.h + 26 * UZ1 + 44); b.el.style.top = b.top + 'px'; b.el.style.setProperty('--t', cl(X - bx + b.w / 2, 16, b.w - 16) + 'px'); b.el.style.visibility = ''; if (b.tn && b.n !== -1) { const n = b.tn.upd(T - b.t0); if (n > b.n) { b.n = n; if (b.who === hero) toneTalk(b.P, n - 1, H()); } if (T - b.t0 >= b.P.ms) { b.n = -1; b.tn.all(); } } return true; });
}
// 頭目的圖：用到哪一隻才畫哪一隻
function mkArt(K){ if (MK[K]) return; const M = { glow:{} }; for (const t of isRf(K) ? ['n'] : TONE) { M[t] = {}; for (const p of ['idle', 'wind', 'slam', 'tired']) M[t][p] = [0, 1].map(f => KD[K].art(p, t, f)); for (const p in KD[K].more || {}) M[t][p] = Array.from({ length:KD[K].more[p] }, (_, f) => KD[K].art(p, t, f)); M.glow[t] = M[t].wind.map((c, i) => tint('glow' + K + t + i, '#ffc23a', c)); } MK[K] = M; }
// §K-順-5（方絢 12/28「副本裡面很卡」）：畫布跟大地圖一樣最多兩倍細（原本照手機的三倍，要塗的點多一倍）；一格圖在手機上還是一樣大，看到的範圍不變
function size(){ if (!box) return; const r = box.getBoundingClientRect(), w0 = W, d = Math.min(3, devicePixelRatio || 1), P3 = Math.max(1, Math.round(r.width * d / 158)); W = r.width; H0 = r.height; P = d > 2 ? Math.max(1, Math.round(P3 * 2 / d)) : P3; const P0 = P; if (PXD) P = Math.min(P, PXD); /* §K-順-7：洞裡畫小張再放大（map.js pxText） */ const q = d * P / P3, w = Math.round(r.width * q), h = Math.round(r.height * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; pxRs(cv); } if (PXD) pxSize(cv, Math.round(r.width * d * P0 / P3), Math.round(r.height * d * P0 / P3)); UZ1 = typeof UIZ === 'number' ? UIZ : 1; if (w0 !== r.width && D.bar.style.display === 'block') brW = D.bar.clientWidth || brW; /* 畫面大小變了：指針的條重量一次 */ const pn = D.panel.getBoundingClientRect().height + 12; fcy = (44 + (H0 - pn - 44) * .64) / H0; }
//   畫面跟大地圖一樣一秒畫 30 次（原本跟著螢幕 60 或 120 次）；時間、指針、限時的條照螢幕每一下都走，按下去準不準跟以前一樣
let drawn = -1e9, fdt = 0;
//   §K-順-6（方絢 12/30「可以」）：指針在滑的那幾秒，慢的那一格也照真的時間算（最多 0.25 秒；平常一格最多算 0.05 秒）。原本慢一格遊戲時間就少算，barSync 會把指針往回拉一小段，看起來一頓一頓
function loop(t){ if (!box) return; const dt = cl(t - last, 0, brA && brA.al ? 250 : 50 /* 對過一次時以後才放寬：起跑那一格不把開跑前花掉的時間算進這一招 */); last = t; try { tick(dt * slow * ff); fdt += dt; if (box && t - drawn >= (ff > 1 ? 12 : FPS_MS - 4) /* 掃蕩快轉時照螢幕畫，不然短的動作會整個跳過 */) { drawn = t; const q = Math.min(100, fdt); fdt = 0; size(); frame(q); } } catch (e) { console.error(e); } raf = requestAnimationFrame(loop); }

// ================= 開、關 =================
function open(k, arg){ if (box || $('thea')) return false; calm = ffCalm; SP = { coin:A.coin(), shard:A.shard(), potion:A.potion(), potionM:A.potionM(), carrot:A.carrot(), hat:A.hat(), cloth:A.cloth(), crate:A.crate(), tk:[0, 1, 2].map(A.ticket), orb:A.orb(), shardW:WDA.shard(), ball:WDA.ball(), ballS:WDA.ball(.6), wisp:WDA.wisp(), bunW:[WDA.bundle(0), WDA.bundle(1)], mini0:WDA.mini(0), mini1:WDA.mini(1), mem0:A.mem(0), mem1:A.mem(1), mem2:A.mem(2), shardT:TBA.shard(), jar:[TBA.jar(0), TBA.jar(1)], tlid:TBA.lid(), tlidUp:TBA.lidUp(), cof0:TBA.coffin(false), cof1:TBA.coffin(true), bug:[TBA.bug(0), TBA.bug(1)], bug0:TBA.bug(0), bug1:TBA.bug(1), strip:TBA.strip() /* §F3-洞-墓 */ };
  if (!MK) { MK = { mini:A.miniMole(), bundle:[A.bundle(0), A.bundle(1)], pile:A.coinPile(), light:A.mkCv(1, 1) }; DIRT0 = A.caveCv(false); CAVE1 = A.caveCv(true); }
  try { agApply(); } catch (e) {}
  box = document.createElement('div'); box.id = 'thea'; box.className = 'dgn';   // 用劇場同一個代號：會跳出來的東西（新功能卡、問題、演出）全部認得，會先等
  box.innerHTML = `<canvas class="dcv"></canvas><div class="dfade"></div><div class="dbox dtk" hidden></div><div class="dbox dboss"><div><span class="dbnm"></span><span class="dbst"></span></div><i><b></b></i></div><div class="dban"></div><div class="dbox dcard"></div><div class="dbubs"></div><div class="dbox dpanel"><div class="drow"></div><p class="dsay" aria-live="polite"></p><div class="dtm"><b></b></div><div class="dms"><b></b></div><div class="dbar"><i></i><i></i><i></i><b></b></div><div class="dbtns"></div></div>`;
  const q = s => box.querySelector(s); cv = q('.dcv'); c2 = cv.getContext('2d', { alpha:false }); if (PXD) pxText(cv, c2); D = { fade:q('.dfade'), boss:q('.dboss'), tk:q('.dtk'), bnm:q('.dbnm'), bst:q('.dbst'), bhp:q('.dboss i b'), ban:q('.dban'), card:q('.dcard'), bubs:q('.dbubs'), panel:q('.dpanel'), row:q('.drow'), say:q('.dsay'), tm:q('.dtm'), ms:q('.dms'), bar:q('.dbar'), ptr:q('.dbar b'), btns:q('.dbtns') };
  if (typeof sheetT !== 'undefined' && sheetT) closeSheet(); $('app').appendChild(box); mapHide(1); BR = { c:.5, v:0 }; brX = .5; kind = k; T = 0; last = performance.now(); drawn = -1e9; fdt = 0; size();
  (k === 'quake' ? sQuake(arg) : k === 'tree' ? sTree(arg) : k === 'tomb' ? sTomb(arg) : k === 'run' ? sRun() : sIdent(k === 'make' ? arg : null)).catch(e => { console.error(e); close(); }); size(); raf = requestAnimationFrame(loop); return true; }
// §K-順-6（方絢 12/30「可以」）：副本整頁蓋著的時候，底下大地圖那張圖先收起來（它本來就不重畫，但還疊在底下，手機要多疊一張滿版的圖）；關掉副本就放回來，看起來一樣
function mapHide(v){ const m = $('cv'); if (m) { m.style.visibility = v ? 'hidden' : ''; if (m._px) m._px.style.visibility = m.style.visibility; } }
function close(){ if (!box) return; barStop(); tasks = []; gen++; cancelAnimationFrame(raf); mapHide(0); box.remove(); box = null; bubs = []; kind = ''; FGT.P.length = FGT.C.length = 0; if (typeof popMark === 'function') popMark(); save(); }
return { open, close, get on(){ return box ? kind : ''; }, get sk(){ return skNm ? skNm.L.join('・') : ''; }, get dbg(){ return { T, hero, boss, mobs, run, tick:ms => { for (let i = 0; i < ms / 16; i++) tick(16 * slow); } }; } };
})();
