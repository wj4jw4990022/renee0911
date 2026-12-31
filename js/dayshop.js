// §K4-店　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dayshop.js：商隊——每天都停在草原入口，現實時間早上 6 點換一批貨，一樣一樣開放（方絢 12/24、12/25「每天更換商品=商隊」；馬車和攤子在 feel3.js，買到以後怎麼給在 ui.js cvGet）
//   價錢、一天買幾個、鑽石、購買小卡都在 scroll5.js；石頭怎麼用在 stones.js
'use strict';
// ---------- 容易改的數字（都是暫定） ----------
const dsShuf = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const DS_N = 6;   // 每天擺幾樣（方絢 12/27「六樣商品」）
const DS_X = 3;   // 素材賣多少：素材本身價錢的幾倍（方絢定）
const DS_TIER = [[0, 5], [1, 5], [2, 3], ['r', 1]];   // 打怪的素材：[強弱, 一份幾個]，弱、普通、偏強、少見（怪物偶爾才掉的那種）
// 素材格擺哪一種的機會（方絢 12/31 選丙「各 20%」）：礦木（草原是硬木）、草藥、弱、普通、偏強、少見；加起來 100。第 1 格和補位的格子同一套
const DS_ODDS = [['go', 20], ['gh', 20], [0, 12], [1, 12], [2, 11], ['r', 25]], DS_GN = { go:3, gh:5 };   // DS_GN：礦木、草藥一份幾個（方絢 12/31）
const DS_UP = [2, 1];   // 升星素材：強敵素材幾個、精英素材幾個（各一半機會）
const DS_RARE = 1 / 7;   // 暫定：平均幾天多帶一樣少見的（現實一天抽一次）
const DS_ST = ['cube', 'xadd', 'xmove', 'xlock'];   // 石頭輪流的順序

// S.dsh＝{ st:{ 開放過的步驟 }, rd:最近開新東西的現實日, li:上一顆擺出來的石頭, wg:地圖上最後停好的是哪一天的車, tip:介紹完還沒看過貨, rs:舊存檔的商隊留下的一樣, old:以前碰過商隊 }
const dsh = () => { const D = S.dsh = S.dsh || {}; D.st = D.st || {}; return D; }, dshOn = () => !!(S && S.dsh && S.dsh.st && S.dsh.st.mat);
const dsZ = () => { const h = H(), t = Math.min(6, topZ()); let z = 0; while (z < t && h && h.lv >= ZLV[z + 1]) z++; return z; };   // 他穿得上、而且已經走到的最遠那一區
const dsNextSt = () => { const D = dsh(), L = DS_ST.filter(k => D.st[k]); if (!L.length) return null; const i = DS_ST.indexOf(D.li); return DS_ST.slice(i + 1).concat(DS_ST.slice(0, i + 1)).find(k => L.includes(k)); };
// ---------- 商隊：今天是哪一天的車、有沒有看過貨 ----------
const CARP = '#6a4a8a|car', carMan = () => PXP[CARP] || (PXP[CARP] = { seed:'px' + CARP, name:'', sex:'m', age:45, _cloth:'#6a4a8a' });   // 商隊老闆（地圖上和攤位後面同一個人）
const dsNew = () => { if (!dshOn()) return false; const r = shPeek(); return !(r && r.sn); };
const carDay = () => !dshOn() ? null : DS && f3Cam.d != null ? f3Cam.d /* 開著那一頁：車先不換 */ : shNow();
// 舊存檔：以前隔很久才來的那種商隊正好在的話收掉，它帶的寶物（沒有就挑一樣還沒賣的）留到第一次看貨那天
function cvOld(){ const c = S.mt && S.mt.caravan; if (c === undefined || !S.mt) return; delete S.mt.caravan; if (!c) return; const D = dsh(), L = (c.stock || ['boost', 'key']).filter(k => ['boost', 'mat', 'mat3', 'key'].includes(k) && !(c.sold || {})[k]); D.old = 1; if (c.t) D.rs = ['charm', c.t]; else if (L.length) D.rs = [pick(L)]; }

// ---------- 偶爾多帶的一樣（原本商隊賣的，價錢照舊）：力量藥劑、寶箱鑰匙、遠方的材料、寶物 ----------
// 記成 [哪一種, 價錢, 哪一區或哪一個寶物]
const rareNo = (k, a) => { const h = H(); return k === 'charm' ? h.charms.includes(a) || vault()[a] ? '已經有了' : h.charms.length >= CHARM_MAX ? '帶不下了' : '' : k === 'boost' && (h.boostN || 0) >= BOOST_MAX ? '不能再喝了' : ''; };
function rareMk(k, a){ const tz = Math.max(0, topZ()), mz = Math.min(6, tz + 1); if (k === 'charm') { a = a || pick(Object.keys(TREASURES).filter(x => TREASURES[x].z <= tz && !rareNo('charm', x))); return a && TREASURES[a] && !rareNo(k, a) ? [k, Math.round(2500 + rkx() * 600), a] : null; }
  if (rareNo(k)) return null; if (k === 'mat3' && !dsh().st.up) return null;   // 升星還沒開，用不到
  return k === 'boost' ? [k, Math.round(900 + rkx() * 300)] : k === 'key' ? [k, 400] : [k, k === 'mat3' ? cvP3(mz) : Math.round(matPrice(matKey(mz, 1)) * 3 * 2.5), mz]; }
// 第一次看貨那一刻決定，那天就不變；今天才介紹過新東西就不多擺（舊存檔留下的那樣例外）
function rareRoll(rec){ const D = dsh(); if (D.rs) { const [k, a] = D.rs; delete D.rs; return (k === 'boost' ? null : rareMk(k, a)) || rareMk('key');   /* 帶不下的寶物、力量藥劑（§K4-店-鎮：從此只在鎮攤大貨用鑽石買）：換成鑰匙，不會不見 */ } return null; }   // §K4-店-鎮（方絢 12/29）：每天七分之一的少見品拿掉，改成鎮攤大貨（carbig.js）；這裡只剩舊存檔留下的那一樣
function rareO([k, p, a]){ const h = H(), o = { one:'r', p, n0:1, no:() => rareNo(k, a) }, m = k === 'mat' || k === 'mat3' ? matKey(a, k === 'mat' ? 1 : 3) : '';
  if (m) return Object.assign(o, { k:m, n0:k === 'mat' ? 3 : 2, no:undefined, d:k === 'mat' ? '打造用' : '升星用', L:[] });
  if (k === 'boost') return Object.assign(o, { k:'cvb', nm:'力量藥劑', d:'戰力 +5%', sub:`${h.name}喝過 ${h.boostN || 0}／${BOOST_MAX} 瓶`, L:['他當場喝掉，戰力永久 +5%'], give:() => cvGet(h, {}, 'boost') });
  if (k === 'key') return Object.assign(o, { k:'cvk', nm:'寶箱鑰匙', n0:2, d:'開寶箱', sub:`有 ${S.keys || 0} 把`, L:['開銀箱、金箱用'], give:() => cvGet(h, {}, 'key') });
  const T = TREASURES[a], id = 'tr_' + a; if (!MAT_IMG[id]) MAT_IMG[id] = TRE_IMG[a] || ART.ui['寶物'][2]; return Object.assign(o, { k:id, nm:T.n, d:'寶物', sub:`寶物`, L:[`${esc(T.d)}。他直接帶在身上`], give:() => { vaultAdd(a, true); h.charms.push(a); (h.charmAt = h.charmAt || {})[a] = S.day; } }); }

// 那一天的貨：第一次打開就決定、存起來；今天才開放的那一格當場補上
// 不滿六樣的用素材補滿：跟第一格同一區、同一套機會和價錢，第一格擺過的那一種不再擺；一區六種，最多補五格，一定補得滿
const dsKind = k => k[0] === 'g' ? (+k.slice(-1) ? 'gh' : 'go') : k[0] === 'r' ? 'r' : matTier(...matZI(k)), dsD = k => k[0] === 'g' && +k.slice(-1) ? '做藥水用' : '打造用';   // 這一樣是六種裡的哪一種；卡片上那幾個字
// 照 DS_ODDS 一種一種抽、抽過的不再抽（所以同一天礦木、草藥各最多一格，少見最多一種）；都只出 z 這一區的（方絢 12/31「只要出現最高區域的商品」）。no＝不要的種類
function dsRoll(z, n, no){ const P = DS_ODDS.filter(([t]) => !no.includes(t)), out = [];
  while (out.length < n && P.length) { let x = Math.random() * P.reduce((s, p) => s + p[1], 0), i = 0; while (i < P.length - 1 && (x -= P[i][1]) >= 0) i++; const t = P.splice(i, 1)[0][0];
    out.push(t === 'go' ? ['g' + z + '_0', DS_GN.go] : t === 'gh' ? ['g' + z + '_1', DS_GN.gh] : t === 'r' ? ['r' + matKey(z, ri(0, 3)), DS_TIER[3][1]] : [matKey(z, t), DS_TIER[t][1]]); } return out; }
function dsFill(g, z, one){ const no = [g.m[0]]; if (g.r && /^mat/.test(g.r[0])) no.push(matKey(g.r[2], g.r[0] === 'mat' ? 1 : 3));
  return dsRoll(z, DS_N - 1, [dsKind(g.m[0])]).filter(([k]) => !no.includes(k)).map(([k, n]) => one(k, n)); }
function dsGoods(rec){ cvOld(); cvArt(); const D = dsh(), g = rec.g = rec.g || {}, z = dsZ(), one = (k, n) => [k, n, Math.max(1, Math.round(matPrice(k) * n * DS_X))];
  if (!g.m) g.m = one(...dsRoll(z, 1, [])[0]);
  if (D.st.up && !g.u) g.u = chance(.5) ? one(matKey(z, 3), DS_UP[0]) : one('e' + z, DS_UP[1]);
  if (!g.s) { const k = dsNextSt(); if (k) { g.s = k; D.li = k; } } if (g.r === undefined) g.r = rareRoll(rec); if (g.r && g.r[0] === 'boost') g.r = rareMk('key');   /* 今天正好擺著金幣買的力量藥劑：換成鑰匙 */ if (D.st.mb && !g.bx) g.bx = boxRoll(z); if (!g.x) g.x = dsFill(g, z, one);
  const L = [{ k:g.m[0], n0:g.m[1], one:'m', p:g.m[2], d:dsD(g.m[0]) }]; if (g.u) L.push({ k:g.u[0], n0:g.u[1], one:'u', p:g.u[2], d:'升星用' });
  if (GEM.open() && shFull() && !D.st.tk && !g.s) L.push({ k:'s2', g:SH5.s2.g, d:`成功率 ${scrOdds(2)}` });   // 票券、石頭還沒開賣之前，先有一樣用鑽石買的（跟商店同價、一起算每天的上限）
  if (GEM.on()) { if (D.st.tk && typeof dtkDay === 'function') L.push({ k:'tk', g:SH5.tk.g, d:'多下一次' }); if (g.s) L.push({ k:g.s, g:SH5[g.s].g, d:DS_D[g.s] }); } { const B = bigNow(rec), o = B && bigO(B, rec); if (o) L.push(o); }   /* §K4-店-鎮 */ if (g.bx) L.push(boxO(g.bx, rec));   /* §K4-店-箱 */ if (g.r && L.length < DS_N) L.push(rareO(g.r));   /* 六樣滿了就不再多一格 */
  // 補的素材接在第一格後面；當天又多開一樣，就少擺最後一種，一直是六樣
  L.splice(1, 0, ...g.x.slice(0, Math.max(0, DS_N - L.length)).map(([k, n, p], i) => ({ k, n0:n, one:'x' + i, p, d:dsD(k) }))); return L; }
const DS_D = { cube:'重抽能力', xadd:'多貼 1 次', xmove:'搬卷軸', xlock:'鎖住一行' };   // 卡片上只放得下幾個字，點開看作用（matUse）
const DS_L = k => k === 'tk' ? '副本的券用完了，用這張下副本' : matUse(k);
const dsNm = (k, o) => o && o.nm || (k === 'tk' ? '特殊票券' : matName(k));
const dsWhy = (o, rec) => shWhy({ no:o.no, give:o.give, k:o.k, rec, one:o.one, n:o.one ? o.n0 : 1, [o.g != null ? 'g' : 'p']:o.g ?? o.p }), dsSold = (o, rec) => o.one ? !!rec.b[o.one] : shLeft(o.k, rec) <= 0;

// ---------- 換一批貨　§K4-店-刷（方絢 12/28：每天前三次看廣告；第四次起用鑽石 1、3、5…每次多 2 顆；早上 6 點重算） ----------
const DS_RF = { ad:3, g0:1, step:2, key:.05 };   // 看廣告幾次、第四次幾顆、之後每次多幾顆、刷新時多一格鑰匙的機會（其他少見品刷新時不出現）
const dsRfN = rec => adN('cv', rec), dsRfG = rec => DS_RF.g0 + DS_RF.step * (dsRfN(rec) - DS_RF.ad);   // 今天換過幾次、這次要幾顆
// 這顆現在的樣子：null＝不顯示；{ ad:看廣告那幾次, g:要幾顆, off:不能按, t:第二行 }
function dsRfState(rec){ if (!dshOn()) return null; const n = dsRfN(rec);
  /* 方絢 12/29「商隊開之後馬上就能刷新商品」：商隊第一次來那天就能換（原本那天淡色寫「明天早上 6 點開始」）；介紹別的新東西那天也照常 */
  if (n < DS_RF.ad) return adCan() ? { ad:1, t:`${adWord('看廣告', '直接換')}・今天還有 ${DS_RF.ad - n} 次` } : null;
  if (!GEM.open()) return { off:1, t:'今天換完了' }; const g = dsRfG(rec); return { g, off:GEM.have() < g, t:GEM.have() < g ? `還差 ${g - GEM.have()} 顆` : '' }; }
const dsRfBtn = rec => { const s = dsRfState(rec); return !s ? '' : `<button class="pb ns dsrf${s.off ? ' dim' : ''}" data-b="sh_dayrf"><b>換一批貨</b><small>${s.g != null ? gemIC(s.g) : ''}${esc(s.t)}</small></button>`; };
// 換：金幣買的那幾樣重抽、記號清掉；鑽石買的（票券、石頭、卷軸）不動，今天買過幾個照算；還沒買的少見品留著，沒有的話 5% 多一格鑰匙
function dsRfDo(rec){ const g = rec.g = rec.g || {}, keep = g.r && !rec.b.r; if (!keep) { g.r = chance(DS_RF.key) && !dsSix(rec) ? rareMk('key') : null; delete rec.b.r; }   /* 方絢 12/29：六樣都滿了（補位 0 格）就不再多出那格鑰匙 */
  delete g.m; delete g.u; delete g.x; Object.keys(rec.b).forEach(k => { if (k === 'm' || k === 'u' || /^x\d+$/.test(k)) delete rec.b[k]; });   /* 只清一份一格的記號；xadd、xmove、xlock 是石頭買過幾個，不能清 */
  adRec(rec).cv = dsRfN(rec) + 1; dsGoods(rec); save(); }
const dsSix = rec => { const g = rec.g || {}, D = dsh(); let n = 1 + (g.u ? 1 : 0) + (g.bx ? 1 : 0) + (bigNow(rec) && bigNow(rec).it ? 1 : 0); if (GEM.on()) n += (D.st.tk && typeof dtkDay === 'function' ? 1 : 0) + (g.s ? 1 : 0); return n >= DS_N; };
let DS_RFB = 0;
async function dayRefresh(){ if (!DS || DS_RFB || dsLock()) return; const D0 = DS, rec = DS.rec, s = dsRfState(rec); if (!s) return; const stale = () => DS !== D0 || !$('dsCv') || shRec() !== rec;
  if (shRec() !== rec) { toast('換新的貨了'); DS = null; renderSheet(); return; }   // 開著頁面過了早上 6 點：不扣、不記，換成今天的貨
  if (s.off) { toast(s.t === '今天換完了' ? '今天換完了，明天早上 6 點再來' : `鑽石不夠，${s.t}`); return; }
  const done = () => { DS.t0 = performance.now(); DS.op = true; DS.say = '換了一批，看看。'; if (typeof SFX === 'function') try { SFX('ui_card', { v:.7 }); } catch (e) {} renderSheet(); };
  if (s.ad) { const n0 = dsRfN(rec); DS_RFB = 1; let ok = false; try { ok = await adRun(); } finally { DS_RFB = 0; } if (!ok) return; if (dsRfN(rec) !== n0) return; if (shRec() !== rec) { toast('換新的貨了'); if (DS === D0) { DS = null; renderSheet(); } return; } dsRfDo(rec); if (!stale()) done(); else if (sheetT) renderSheet(); return; }
  openPop(`<div class="f16 dsrfq">用 ${gemIC(s.g)} 換一批貨？</div><div class="f14 mu dsrfq">用金幣買的那幾樣會換新的；用鑽石買的今天買過幾個照算。</div><div class="gmbt"><button class="pb" id="dsRfNo"><b>先不要</b></button><button class="pb au" id="dsRfGo"><b>換</b></button></div>`, '換一批貨', IC('金幣', 2), true, true);
  $('dsRfNo').onclick = closeMission; $('dsRfGo').onclick = async () => { if (DS_RFB) return; const b = $('dsRfGo'), n0 = dsRfN(rec); DS_RFB = 1; b.disabled = true; b.textContent = '連線中…'; let ok = false; try { ok = await gemChk(); } finally { DS_RFB = 0; }
    if (!ok) { closeMission(); toast('連上網路才能用鑽石'); return; } if (shRec() !== rec || DS !== D0) { closeMission(); toast('換新的貨了'); if (DS === D0) DS = null; if (sheetT) renderSheet(); return; }
    const s2 = dsRfState(rec); if (dsRfN(rec) !== n0 || !s2 || s2.g == null || s2.off || !GEM.pay(s2.g)) { closeMission(); toast(s2 && s2.off ? '鑽石不夠' : '剛剛變了，再按一次'); if (sheetT) renderSheet(); return; }
    dsRfDo(rec); closeMission(); if (DS === D0) done(); }; }

// ---------- 頁面 ----------
let DS = null;   // 開著的這一頁：{ rec, say, t0, fx, op }。開著時過了早上 6 點，貨不會突然變
const dsZz = () => { const h = hourOf(); return h >= 22.5 || h < 6; };   // 半夜老闆在打瞌睡（跟地圖上一樣），還是可以買
function dayView(){ if (!DS) { const rec = shRec(), L = dsGoods(rec), D = dsh(); let say = ''; delete D.tip; if (!scn().d && !noTut()) { scn().d = 1; say = '每天都有新貨，慢慢看。'; } else if (dsZz()) say = '……啊，要買什麼？'; else if (bigSay(L, rec)) say = '這週帶了一樣好貨。';   /* §K4-店-鎮：第一次看到這一樣時說 */ else { const k = GEM.on() && DS_ST.filter(x => D.st[x]).length > 1 && dsNextSt(); say = k ? `明天有${matName(k)}。` : '今天有這些貨。'; } DS = { rec, say, t0:performance.now(), op:!rec.sn }; rec.sn = 1; if (!DS.op) DS.t0 = -1e6; dsLoop(DS); }
  const rec = DS.rec, L = dsGoods(rec), gem = L.some(o => o.g != null);
  return `<div class="pb ns ofc ckt shtop shtop2"><span class="prf">${pimg(carMan())}</span><b class="f14">商隊老闆：「${esc(DS.say)}」</b>${gem ? `<small class="s5h">${gemIC(GEM.have())}<br>測試用</small>` : ''}</div>
    <canvas id="dsCv" class="dsc" width="${DSW}" height="${DSH}" aria-label="商隊的攤位"></canvas>
    <div class="dsl dsl6">${L.map((o, i) => { const s = dsSold(o, rec), w = dsWhy(o, rec); return `<button class="pb ns shc2 dsc6${w ? ' dim' : ''}" data-b="sh_day_${i}"><span>${matImgTag(o.k, 32)}<small>${esc(dsNm(o.k, o))}${o.one && (o.n0 > 1 || !o.nm) ? ` ×${o.n0}` : ''}</small></span><span><i>${w && !s ? `<em>${esc(w.replace('還差 ', '差 ').replace(' 顆鑽石', ' 顆').replace(/，.*/, ''))}</em>` : o.d}</i><b>${s ? o.soldT || '賣完了' : o.g != null ? gemIC(o.g) : gIC(fmt(o.p))}</b></span></button>`; }).join('')}</div>${dsRfBtn(rec)}${typeof btBtn === 'function' ? btBtn(rec) : ''}`; }
function dayBuy(i){ if (!DS || dsLock()) return; const D0 = DS, rec = DS.rec, o = dsGoods(rec)[i]; if (!o) return; const gem = o.g != null;
  const L = o.one ? o.L && o.L.length ? o.L : [matUse(o.k)] : [DS_L(o.k)];
  s5Card({ ti:'商隊', sub:o.sub, no:o.no, give:o.give, k:o.k, nm:dsNm(o.k, o), one:o.one, n0:o.n0, [gem ? 'g1' : 'p1']:gem ? o.g : o.p, rec, L, odds:o.k === 'cube', law:o.k === 'cube' || o.k === 's2', late(){ DS = null; },
    ok(){ if (o.one === 'mb') { mbShow(D0, i); return; }   /* §K4-店-箱 */ if (o.one === 'big' && gem && bigBought(D0, i)) return;   /* §K4-店-鎮：力量藥劑，他走過來喝 */ if (DS === D0 && $('dsCv') && !(typeof pref !== 'undefined' && !pref.fx)) { DS.fx = { i, t0:performance.now(), gem, k:o.k }; if (typeof SFX === 'function') { SFX('coin'); SFX('chest_drop', { v:.5, d:620 }); } } else shFly(o.k, 1, gem); } }); }

// ---------- 攤位的畫面：商隊老闆站在長桌後面，後面是草原和他的馬車，貨擺在墊子上。那天第一次打開，布一塊一塊掀開 ----------
const DSW = 172, DSH = 74, DSI = {}, dsImg = k => { const u = matSrcURL(k); if (DSI[k] && DSI[k].u === u) return DSI[k]; const i = new Image(); i.u = u; i.src = u; return DSI[k] = i; };
// 第一次畫要等這一頁放上去，所以都排到下一格；離開這一頁、關掉選單就停（ui.js closeSheet 也會清掉）
function dsLoop(d){ requestAnimationFrame(() => { if (DS !== d) return; if (!S || !$('dsCv')) { DS = null; return; } dsLoop(d); dsStep($('dsCv')); }); }
function dsStep(c){ const now = performance.now(); if (now - (DS.lt || 0) < 40) return; DS.lt = now; try { dsDraw(c.getContext('2d'), now); } catch (e) { DS.lt = now + 5000; console.error(e); } }
function dsDraw(g, t){ const OL = '#3f2631', W = DSW, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, L = dsGoods(DS.rec), f = DS.fx && t - DS.fx.t0 < (DS.fx.ms || 1300) ? DS.fx : null; g.imageSmoothingEnabled = false;
  const hr = hourOf() % 24, nt = hr >= 18.5 || hr < 5.5, dk1 = !nt && (hr >= 17 || hr < 7), zz = dsZz(), K = nt ? ['#2f3a66', '#46548a', '#33506a', '#3f6a4a', '#2f5540'] : dk1 ? ['#f0a878', '#f8cf9a', '#a88a9a', '#8aa860', '#6f8f4e'] : ['#8fd0f2', '#c4e8f6', '#8fc0b8', '#8ccf6a', '#6cb050'];
  // 天空、遠山、草地（白天、傍晚、晚上三種顏色）
  R(0, 0, W, 48, K[0]); R(0, 24, W, 12, K[1]); for (let x = 0; x < W; x += 4) { const m = Math.round(6 * Math.abs(Math.sin(x / 23 + .6)) + 3 * Math.abs(Math.sin(x / 9))); R(x, 38 - m, 4, m, K[2]); } R(0, 38, W, 12, K[3]); for (let x = 3; x < W; x += 9) R(x, 40 + (x * 7) % 5, 2, 2, K[4]); if (nt) [[62, 15], [108, 18], [12, 20], [150, 15], [76, 22]].forEach(([x, y], i) => R(x, y, 1 + (Math.floor(t / 500) + i) % 2, 1, '#fff6d0'));
  // 他的馬車停在後面；屋簷下兩盞燈籠
  { const wg = rideCanvas('wagon_0', ART.ride && ART.ride.wagon_0 ? 'ride' : 'wild'); g.save(); g.globalAlpha = .7; g.translate(171, 0); g.scale(-1, 1); g.drawImage(wg, 0, 44 - wg.height); g.restore(); } [60, 112].forEach((x, i) => { const s = Math.round(Math.sin(t / 560 + i * 2)); if (nt) { g.save(); g.globalCompositeOperation = 'lighter'; [13, 8].forEach(r => { g.fillStyle = 'rgba(120,66,10,.5)'; g.beginPath(); g.arc(x + s, 18, r, 0, 7); g.fill(); }); g.restore(); } R(x, 11, 1, 3, OL); g.drawImage(flLan(i), x - 3 + s, 14); });
  // 屋簷布
  for (let x = 0, i = 0; x < W; x += 12, i++) { const c = i % 2 ? '#fff3d8' : '#d5463a', d = i % 2 ? '#e3cfa6' : '#a8322c'; R(x, 0, 12, 9, c); R(x + 1, 9, 10, 1, d); R(x + 2, 10, 8, 1, OL); [[0, 9], [11, 9], [1, 10], [10, 10]].forEach(([a, b]) => R(x + a, b, 1, 1, OL)); } R(0, 0, W, 1, OL);
  // 老闆：平常輕輕晃，剛賣掉東西會跳一下；半夜閉著眼睛
  const hop = f && t - f.t0 > 300 && t - f.t0 < 620 ? 3 : 0; flBm(g, carMan(), W / 2, 48 + (hop ? 0 : Math.floor(t / (zz ? 900 : 520)) % 2), t, { up:hop, shut:zz && !f, expr:zz && !f ? 'normal' : 'happy', arm:f && f.drink && t - f.t0 >= 1350 && t - f.t0 < 2000 ? 'out' : 0 }); if (f && f.drink) bigScene(g, f, t);   /* §K4-店-鎮：他走過來、老闆遞藥劑、他仰頭喝 */ if (zz && !f) [0, 1].forEach(i => { const p = (t / 2400 + i / 2) % 1, x = W / 2 + 9 + p * 6, y = 33 - p * 14, n = p < .5 ? 3 : 4; R(x - 1, y - 1, n + 2, n + 2, OL); R(x, y, n, 1, '#fff6e0'); R(x, y + n - 1, n, 1, '#fff6e0'); R(x + (n >> 1), y + 1, 1, n - 2, '#fff6e0'); });
  // 長桌
  R(0, 48, W, DSH - 48, OL); R(0, 50, W, 5, '#e8b27a'); R(0, 50, W, 1, '#ffd9a0'); R(0, 55, W, 1, '#8f5a3c'); for (let x = 0, i = 0; x < W; x += 12, i++) { R(x, 56, 12, DSH - 58, i % 2 ? '#fff3d8' : '#d5463a'); R(x, DSH - 5, 12, 3, i % 2 ? '#e3cfa6' : '#a8322c'); }   // 鋪著紅白桌布的長桌
  const X = [[W / 2 + 34], [38, 134], [22, 54, 138], [20, 52, 120, 152], [13, 38, 63, 121, 152], [13, 37, 61, 111, 135, 159]][L.length - 1] || [], a = t - DS.t0;
  L.forEach((o, i) => { const x = X[i], mine = f && f.i === i, q = mine ? t - f.t0 : 9e9, dr = mine && f.drink, T1 = dr ? 1400 : 850, sold = dsSold(o, DS.rec), im = dsImg(o.k), w0 = im.naturalWidth || 16, sc = w0 > 24 ? .5 : 1, w = w0 * sc, h = (im.naturalHeight || 16) * sc;
    // 賣掉的那個：先跳起來，再掉進前面的木箱
    if (o.one === 'mb') boxDraw(g, R, x, t, sold, mine ? q : -1, f);   /* §K4-店-箱：蓋著布的箱子、開箱、空箱 */
    else if (o.one === 'big' && bigDraw(g, R, x, t, sold && !(mine && q < T1))) {}   /* §K4-店-鎮：木座（賣掉了空著） */
    if (dr) f.x = x; if (o.one === 'mb') {} else if (!sold || mine && q < T1) { let y = 51 - h - (o.one === 'big' ? 4 : 0); if (mine && q > 300 && !dr) { const p = Math.min(1, (q - 300) / 550); y += -Math.sin(p * Math.PI) * 22 + p * 6; } else if (o.one !== 'big') R(x - 7, 50, 14, 1, '#b9774a'); if (im.complete && im.naturalWidth) g.drawImage(im, Math.round(x - w / 2), Math.round(y), w, h); }
    else if (o.one !== 'big') { R(x - 7, 48, 14, 4, OL); R(x - 5, 49, 10, 2, '#8f7a86'); R(x - 5, 49, 10, 1, '#b3a0aa'); }
    // 價牌：只畫錢幣或鑽石
    R(x - 7, 58, 14, 12, OL); R(x - 5, 60, 10, 8, sold ? '#cbbca8' : '#fff6e0'); if (sold) R(x - 3, 63, 6, 2, '#8f7a86'); else if (o.g != null) { R(x - 3, 62, 6, 2, '#9be8ff'); R(x - 2, 64, 4, 1, '#4fb8ee'); R(x - 1, 65, 2, 1, '#2a7fc4'); } else { R(x - 2, 61, 4, 6, '#f8c844'); R(x - 3, 62, 6, 4, '#f8c844'); R(x - 1, 62, 2, 4, '#d29628'); }
    // 布
    const k = DS.op ? Math.max(0, Math.min(1, (a - 500 - i * 320) / 300)) : 1; if (k < 1) { const y = -Math.round(k * 16); g.globalAlpha = 1 - k * .7; R(x - 11, 33 + y, 22, 18, OL); R(x - 9, 35 + y, 18, 14, '#5fae8a'); R(x - 9, 35 + y, 18, 2, '#8fd6b0'); for (let j = 0; j < 4; j++) R(x - 8 + j * 5, 46 + y, 2, 3, '#3f8566'); g.globalAlpha = 1; }
    else if (DS.op && a < 1100 + i * 320) [[-9, 34], [8, 30], [2, 26]].forEach(([p, r]) => { R(x + p, r - 2, 1, 5, '#fff6b0'); R(x + p - 2, r, 5, 1, '#fff6b0'); });
    if (mine && !f.box) { if (q > 200 && !dr) { const y = 66 - (q > 850 && q < 1000 ? 2 : 0); R(x - 11, y - 9, 22, 14, OL); R(x - 9, y - 7, 18, 10, '#d29a62'); R(x - 9, y - 7, 18, 2, '#f0c48a'); R(x - 9, y - 2, 18, 1, '#a8694a'); }
      for (let j = 0; j < 3; j++) { const p = (q - j * 90) / 380; if (p <= 0 || p >= 1) continue; const cx = x + (W / 2 - x) * p, cy = 66 - 24 * p - Math.sin(p * Math.PI) * 14; R(cx - 3, cy - 3, 7, 7, OL); R(cx - 1, cy - 2, 3, 5, f.gem ? '#9be8ff' : '#f8c844'); R(cx - 2, cy - 1, 5, 3, f.gem ? '#4fb8ee' : '#f8c844'); }
      if (q > 850 && !dr) [[-12, 48], [11, 46], [0, 42]].forEach(([p, r]) => { R(x + p, r - 2, 1, 5, '#fff6b0'); R(x + p - 2, r, 5, 1, '#fff6b0'); }); } }); }

// ================= 一樣一樣開：一週最多一樣（跟別的新功能一起算），現實一天最多一樣 =================
// [步驟, 圖, 標題, 頁, 條件]。洗鍊石以後的幾樣不看坑洞，只有特殊票券要下過坑洞
const DS_STEP = [['mat', 'car', '商隊來了', ['商隊停在草原入口，\n以後每天都在。', '早上 6 點會換一批新貨。\n看的是你手機的時間。'], () => featOn('craft') && (dk() >= DS_AT || dsGem())], ['mb', 'cvbox', '神祕箱', ['神祕箱：付了錢才掀開，\n一天一個。'], () => true],   /* §K4-店-箱：商隊來的隔天起 */ ['big', 'cvbig', '鎮攤大貨', ['鎮攤大貨：\n一樣好貨連擺 7 天。'], () => dk() >= DS_AT],   /* §K4-店-鎮：第 4 個月第 2 週起 */ ['bt', 'cvbt', '以物易物', ['多的材料，\n可以跟商隊老闆換別的。'], () => S.day >= DS_BTM],   /* §K4-店-換 */
  ['up', 'e0', '商隊多帶一樣', ['商隊多帶一樣，\n升星用得到。'], () => S.day >= 6 && featOn('up')],
  ['tk', 'tk', '特殊票券', ['商隊開始賣特殊票券，\n用鑽石買。'], () => S.day >= DS_OLD && typeof dtkDay === 'function' && zoneOpen(2) && GEM.open() && !!S.dun && S.dun.m1 != null],
  ['cube', 'cube', '洗鍊石', ['洗鍊石，把裝備的附帶能力重抽一次。'], () => S.day >= DS_OLD && (GEM.on() ? GEM.open() && zoneOpen(3) : stN('cube') > 0)], ['xadd', 'xadd', '加格石', ['貼滿了，還能多貼 1 次。'], () => S.day >= DS_OLD && (GEM.on() ? zoneOpen(2) && GEM.open() && !!scn().f : stN('xadd') > 0)],
  ['xmove', 'xmove', '轉移石', ['換裝備時，把卷軸效果搬過去。'], () => S.day >= DS_OLD && (GEM.on() ? zoneOpen(2) && GEM.open() && !!scn().u && !!scn().w : stN('xmove') > 0)], ['xlock', 'xlock', '鎖定石', ['洗鍊前，先鎖住一行。'], () => S.day >= DS_OLD && (GEM.on() ? GEM.open() && !!dsh().st.xmove : stN('xlock') > 0)]];
// 介紹過鑽石的下一週起就來，讓玩家馬上有地方花（舊存檔沒記哪一週的，當作早就介紹過）
function dsGem(){ const G = S.gem; return GEM.open() && shFull() /* 卷軸擺出來了才有東西花 */ && dk() >= DS_G && (G.w == null || dk() > G.w); }
// 商隊第一次該來的那一週：打開頁面才教的先讓它（featq.js tapOk）；只讓這一週，D.y 記是哪一週
function dsFirst(){ const D = dsh(); if (D.st.mat || noTut() || !featOn('shop') || !DS_STEP[0][4]() || S.tut && S.tut.on && S.tut.m1 && !S.tut.wh && S.day >= 2 && S.day <= 3 /* 第 3 個月初先跳「接下來會碰到的事」，會用掉那週：下一週才輪到商隊優先 */ || S.featWk === dk() || S.featHd === dk() || hourOf() >= 20) return false; if (D.y == null) D.y = dk(); return D.y === dk(); }
let dsDue = () => { const D = dsh(); return DS_STEP.find(x => !D.st[x[0]] && (x[0] === 'mat' || D.st.mat) && x[4]()); };
function dsOpen(k){ const D = dsh(); D.st[k] = S.day; D.rd = shNow(); if (k === 'mat') D.v3 = 1;   /* 新版才來的商隊：不用補開（carbig.js cvNew3） */ if (k === 'big') D.bg0 = D.rd;   /* 7 天從開放那天起算 */ if (k === 'mat') D.rf1 = D.rd;   /* rf1＝商隊第一次來的那個現實日（「他看上的東西」那天不出，carwant.js；換一批貨當天就能用） */ if (k === 'mat' && !noTut()) D.tip = 1; if (DS_ST.includes(k) && GEM.on()) { const r = shRec(); (r.g = r.g || {}).s = k; D.li = k; } { const r = shPeek(); if (r) delete r.sn; } save(); }   // 多了一樣，商店再掛一次「新」；介紹哪一顆，當天那格就擺哪一顆
let DS_ON = 0;
function dsTick(){ if (!S || offline || OFFP) return; cvOld(); cvNew3(); if (V.look && V.look.car && !DS && performance.now() - V.look.car > CAR_MS) carBack(); if (DS_ON || performance.now() < 6000 || S.needPick || S.scrNew) return; const h = H(); if (!h || ['dead', 'dying', 'retired', 'left'].includes(h.act) || !featOn('shop')) return; const D = dsh(); if (D.rd === shNow()) return; const x = dsDue(); if (!x) return; const [k, ic, t, pg] = x, more = k === 'up' ? '升星用的素材' : t, evT = k === 'bt' ? '商隊可以以物易物了' : k === 'big' ? '商隊開始擺鎮攤大貨' : null; cvArt();
  if (noTut()) { if (DS) return; dsOpen(k); ev('good', k === 'bst' ? '商店' : '商隊', k === 'mat' ? '商隊停在草原入口，每天換一批新貨' : evT || `${k === 'bst' ? '商店' : '商隊'}開始賣${more}`); return; }   // 關掉教學：不跳卡，一樣一天多一格
  if (S.bq || !t1Free() || tutCur && !(tutCur.n >= 4 && tutCur.n <= 5 && !t1On()) || S.tut && S.tut.on && S.tut.m1 && !S.tut.wh && S.day >= 2 && S.day <= 3) return;   // 商隊會在新手期來：黃框、頭上泡泡、隔 2 小時、「接下來會碰到的事」都先等（跟 featTick 一樣）
  if (S.featWk === dk() || S.featHd === dk() || S.clinWk === dk() || (S.tut && S.tut.fk) || hourOf() < 8 || !zgFree() || zgHold() || g5ArmWk() || dunWant() || S.featNew && (!S.featQ || featNext(S.day))) return;
  if (V.look || S.agOut || ROADV || CBS || document.hidden || k === 'mat' && (hourOf() >= 20 /* 太晚去看，老闆在打瞌睡 */ || S.day < 5 && S.featNew && fnwL().some(y => fnwK(y) === 'shop') /* 商店自己還沒介紹過：先等，第 6 個月起不等了 */)) return;   // 你在看別的地方、在跑業務、正在演別的：等一下
  DS_ON = 1; popMark(); const go = k === 'mat' ? carLook : GEM.on() || k === 'up' || k === 'mb' || k === 'big' || k === 'bt' ? () => { FNW_IN = 'shop'; openSheet('gear', k === 'bst' ? 'shop' : 'day'); } : null;
  flipCard(k === 'mat' ? carImg() : matImgTag(ic, 80), t, k === 'mat' && D.old ? ['商隊以後每天都在\n草原入口。', pg[1]] : k === 'mat' && GEM.open() && shFull() ? [...pg, '左上角的鑽石，\n在他那裡買得到東西。'] : pg, () => { DS_ON = 0; S.featWk = S.featDay = dk(); t1Gap(); dsOpen(k); ev('good', '新功能', k === 'mat' ? '新功能：商隊' : evT || `${k === 'bst' ? '商店' : '商隊'}開始賣${more}`); renderAll(); }, go); }
setInterval(() => { try { dsTick(); } catch (e) { DS_ON = 0; console.error(e); } }, 2000);

// ================= 去看商隊：鏡頭移到草原入口，馬車開進來、搭好攤子，手指指著攤子等你點 =================
// 這段時鐘停住（main.js uiHold）；點攤子、按「回他身上」、放著不點 CAR_MS，都會結束。換代、演大場面時 vlook.js 會自己收掉
const CAR_MS = 26000;   // 馬車進場約 7～10 秒，搭好後再等 15 秒左右
const carImg = () => { const s = rideCanvas('wagon_0', ART.ride && ART.ride.wagon_0 ? 'ride' : 'wild'), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return `<img src="${c.toDataURL()}" width="${s.width * 3}" height="${s.height * 3}" alt="商隊的馬車" draggable="false" style="image-rendering:pixelated">`; };
function carLook(){ if (sheetT) closeSheet(); cam.snap = 1; scnFade(); V.pan = null; V.drag = null; V.look = { b:{ x:CARX - 10, w:2, t:0 }, hn:H().name, gen:S.gen, me:1, pit:1, car:performance.now() }; }   // pit：你剛好出門跑業務時鏡頭不跟著你走（agwalk.js）
function carBack(){ if (V.look && V.look.car) { V.look = null; cam.snap = 1; scnFade(); } }
const carHold = () => !offline && !!(V.look && V.look.car);   // 離線補算不停，不然整段都沒算
function openCaravan(){ FNW_IN = 'shop'; openSheet('gear', 'day'); }   // 點地圖上的馬車、攤子：跟 商店 › 商隊 同一頁
