// §業-風 §業-級　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · rumor.js：案子是聊出來的（方絢 12/28 定案）。去找人聊聊、請吃飯、幫忙 → 聽到風聲 → 多去幾次才談成。
//   等級 F～A 平常聊得到；S、SS、SSS 是特殊案件。順序表：專案資料夾 改動日誌/跑業務_案子聊出來_1228/事件順序表.md
'use strict';
// ================= 要調數值，只改這一張表 =================
const GR = ['F', 'E', 'D', 'C', 'B', 'A'];
const GR_NUM = {
  p0:[30, 25, 20, 15, 10, 5],          // 第一次去談成的機會（%）
  inc:[15, 12, 10, 8, 6, 5],           // 沒成，下次多多少（%）；人脈 3 級起每級再 +1
  pay:[1, 1.2, 1.5, 1.9, 2.6, 2.6],    // 報酬倍數（A 級另外加一份東西）
  up:[3, 4, 5, 6, 8, 10],              // 做成，那一家交情加
  dn:[3, 3, 4, 5, 8, 12],              // 失敗，那一家交情掉
  fame:[1, 1, 1.2, 1.5, 1.8, 2],       // 不用打的案子，名聲倍數
  med:[80, 80, 160, 160, 240, 240],    // 他受傷時客戶出的醫藥費
  item:[.1, .1, .1, .2, .2, 1],        // 報酬改給東西的機會（A 級是錢加東西）
  right:2, extra:.2, weeks:12, under:1.5, intel:10,   // 挑對機會乘幾倍；幫忙挑對多一件；幾週沒去被搶；地下多幾成；情報站 2 級交情當作多多少
  S:{ guest:3, far:2.6, royal:3, cross:3.4, scout:1.2 },   // 特殊案件的固定倍數
  val:{ pot:30, scr1:200, scr2:1000, scr3:1500, key:200, gold:600, mat:0, rare:0 },   // 卷軸的估價照現在商店的價錢（s0 200、s1 1000；s2 是鑽石商品，估 1500，只有地下 A 級多送、不用補）   // 東西的估價（只給東西的案子，事務所補他四成）
};
// 交情到多少，各級多常出現（F E D C B A）
const GR_MIX = [[30, [100]], [40, [75, 25]], [50, [55, 30, 15]], [60, [40, 30, 20, 10]], [70, [30, 30, 20, 15, 5]], [999, [20, 25, 25, 15, 10, 5]]];
const GR_GATE = { out:40, under:40, mer:50, noble:70 };   // 交情到多少才聽得到風聲
// 每一家有哪些事：[代號, 第幾級, 風聲上怎麼叫]
const RM_K = {
  guild:[['gather', 0, '採集的事'], ['find', 0, '找東西的事'], ['hunt', 1, '討伐的事'], ['nite', 2, '夜裡有怪的事'], ['escort', 3, '護送的事'], ['rescue', 3, '救人的事'], ['probe', 3, '調查的事'], ['boss', 4, '強敵的事']],
  vil:[['lost', 0, '找東西的事'], ['errand', 0, '跑腿的事'], ['charity', 0, '義賣的事'], ['patrol', 1, '夜間巡邏的事'], ['coach', 1, '帶新人的事'], ['smith', 1, '試刀的事'], ['meet', 1, '介紹人的事'], ['guard', 2, '守衛的事'], ['guardWh', 2, '守貨棧的事'], ['bouncer', 2, '顧場子的事'], ['endorse', 2, '代言的事']],
  mer:[['po', 3, '要貨的事'], ['endorse', 3, '代言的事'], ['variety', 3, '上節目的事'], ['escort', 4, '護送的事'], ['trial', 4, '試藥的事'], ['gig', 5, '大劇院的事']],
  out:[['guard', 2, '守衛的事'], ['hold', 3, '守據點的事'], ['boss', 4, '強敵的事'], ['night', 4, '守夜的事'], ['deep', 5, '探勘的事']],
  noble:[['banquet', 5, '晚宴的事'], ['named', 5, '指名的事'], ['castle', 5, '魔王城的事']],
  under:[['u0', 2, '不能明講的小事'], ['grave', 3, '守夜的事'], ['u1', 4, '不能明講的事'], ['u2', 5, '不能明講的大事']],
};
const RM_FAV = { guild:['繩子', '幫公會找一捆繩子'], vil:['木頭', '幫村裡找一批木頭'], mer:['箱子', '幫商會找幾個空箱子'], out:['柴火', '幫據點找一批柴火'], noble:['蠟燭', '幫府上找一盒蠟燭'], under:['袋子', '幫忙找幾個袋子'] };
const grOf = o => !o ? 1 : o.gr != null ? o.gr : o.tier === 2 ? 5 : o.tier === 1 ? 3 : 1;   // 舊存檔的三級：一般→E、內部→C、機密→A
const grChip = (o, q) => { const s = o && (o.boss || o.boss2) ? 'SSS' /* §業-級-3：討伐魔王 */ : o && o.sp ? o.sp : GR[grOf(o)]; return `<i class="grc gr${s}"${q ? ' role="button"' + TIPA('問號', '案子等級', '案子分等級，F 最低，A 最高。等級越高報酬越好，也要多跑幾趟才談得成。S 以上是特殊案件，不是聊出來的。等級跟他打不打得過沒有關係。') : ''}>${s}</i>`; };
const rmEar = () => `<svg class="rmei" width="18" height="20" viewBox="-1 -1 9 10" shape-rendering="crispEdges"><path fill="#3f2631" stroke="#3f2631" stroke-width="2" stroke-linejoin="miter" d="M2 0h4v1h1v4h-1v1h-1v2h-3v-1h-1v-2h1v-1h-1v-3h1z"/><path fill="#f4d8b8" d="M3 1h2v1h1v2h-1v1h-1v2h-1v-2h-1v-1h1v-2h1z"/><path fill="#c98f68" d="M3 2h1v2h-1z"/></svg>`;
const rmN = k => k === 'out' ? '據點' : BIZ[k].n;
// ---------- 風聲放在哪：每一家一個；據點每一區分開 ----------
const rmGet = (k, oz) => { const b = bzS(k); return k === 'out' ? (b.rz || {})[oz || 1] || null : b.r || null; };
function rmSet(k, oz, R){ const b = bzS(k); if (k === 'out') { b.rz = b.rz || {}; if (R) b.rz[oz || 1] = R; else delete b.rz[oz || 1]; } else if (R) b.r = R; else delete b.r; }
const rmAll = () => { const L = []; BIZ_K.forEach(k => { const b = bzS(k); if (k === 'out') Object.keys(b.rz || {}).forEach(z => L.push([k, +z, b.rz[z]])); else if (b.r) L.push([k, undefined, b.r]); }); return L; };
// ---------- 交情（情報站 2 級當作多 10，只用在門檻和比例） ----------
const rmAff = k => bzS(k).a + ((S.office && S.office.intel || 0) >= 2 ? GR_NUM.intel : 0);
const rmCap = () => { const t = topZ(); return t <= 0 ? 3 : t === 1 ? 4 : 5; };   // 草原最高 C、森林 B、荒地以後 A
// 這一家現在真的給得出哪些事（[代號, 級, 名字]）
function rmKinds(k){ const top = topZ(), yg = typeof youth === 'function' && youth(H()), inf = S.infamy || 0;
  return (RM_K[k] || []).filter(([id, g]) => { if (g > rmCap()) return false;
    if (k === 'vil') return id === 'errand' ? yg : id === 'bouncer' ? !yg : true;
    if (k === 'mer') return id === 'gig' ? typeof cnOn === 'function' && cnOn('show') && cbOpen() : true;
    if (k === 'out') return id === 'guard' ? top >= 2 : !(g === 5 && inf >= 50);
    if (k === 'under') return id === 'grave' ? top >= 2 : true;
    return true; }); }
const rmLow = k => { const L = rmKinds(k); return L.length ? Math.min(...L.map(x => x[1])) : -1; };   // 交情條上寫的「聽得到哪一級」
const rmGate = k => GR_GATE[k] || 0;
// 現在去這一家聽不聽得到風聲；聽不到回傳原因
function rmNo(k){ if (rmAff(k) < rmGate(k)) return '還聽不到風聲，先把交情養起來'; if (k === 'noble' && topZ() < 2) return '荒地開了才有事找你'; if (k === 'noble' && (S.infamy || 0) >= 50) return '你的惡名太高，他們不提事情'; if (!rmKinds(k).length) return '現在沒有事可以交給你'; return ''; }
// 現在最高聽得到哪一級（-1＝還聽不到）；下一級還差多少交情（沒有下一級回傳 null）
function rmTop(k, a = rmAff(k)){ if (a < rmGate(k) || rmNo(k)) return -1; const L = rmKinds(k); if (!L.length) return -1; const n = (GR_MIX.find(r => a < r[0] && (r[0] < 999 || rankOf() >= 4)) || GR_MIX[GR_MIX.length - 2])[1].length - 1, g = Math.min(n, rmCap()), has = L.map(q => q[1]).filter(x => x <= g); return has.length ? Math.max(...has) : Math.min(...L.map(q => q[1])); }
function rmNext(k){ const a = rmAff(k), t = rmTop(k); for (const th of [rmGate(k), 30, 40, 50, 60, 70]) { if (th <= a) continue; const save = bzS(k).a; bzS(k).a = save + (th - a); const t2 = rmTop(k); bzS(k).a = save; if (t2 > t) return [th - a, t2]; } return null; }
// 小卡上的交情條：畫真的交情，情報站多的那 10 用另一個顏色接在後面
const rmPb = k => { const a = clamp(Math.round(bzS(k).a), 0, 100), x = clamp(rmAff(k) - bzS(k).a, 0, 100 - a); return `<span class="npbr f"><u style="width:${a}%"></u>${x ? `<u class="x" style="width:${x}%"></u>` : ''}</span>`; };
function rmBar(k, ic){ const a = Math.round(bzS(k).a), x = rmAff(k) - bzS(k).a, t = rmTop(k), nx = rmNext(k), no = rmNo(k), tx = t < 0 ? (no || '還聽不到風聲') : `最高聽得到 ${GR[t]} 級`;
  return npHd(ic, `交情 ${a}${x ? `<em class="cg">＋${x}</em>` : ''}<span class="hq"${TIPA('問號', '交情', '交情越高，越容易聽到高等級的案子。聊聊、請吃飯、幫忙都會漲；案子做成也會漲，搞砸會掉。')}>${IC('問號', 2)}</span>`, rmPb(k), `${tx}${nx ? `・再 ${Math.ceil(nx[0])} 點有 ${GR[nx[1]]} 級` : ''}`); }
// 業務頁每一家那一行下面的小字；小卡上「上次聽到的」
function rmLine(k){ if (k === 'out') { const L = rmAll().filter(x => x[0] === 'out'); if (!L.length) return ''; return L.length > 1 ? `${ZONES[L[0][1]].n}等 ${L.length} 區有風聲` : `有風聲：${rmTxt(k, L[0][2], 1).replace(/^有風聲$/, `${ZONES[L[0][1]].n}好像有事`)}`; } const R = rmGet(k); return R ? (rmEye() ? `有風聲：${rmTxt(k, R, 1)}` : '有風聲') : ''; }
// ---------- 聽到風聲：抽一級、抽一類、定下給錢還是給東西 ----------
function rmDraw(k){ if (rmNo(k)) return null; const a = rmAff(k), row = (GR_MIX.find(r => a < r[0] && (r[0] < 999 || rankOf() >= 4)) || GR_MIX[GR_MIX.length - 2])[1];
  let x = Math.random() * 100, g = 0; for (let i = 0; i < row.length; i++) { g = i; x -= row[i]; if (x < 0) break; }
  g = Math.min(g, rmCap()); const L = rmKinds(k), has = n => L.some(q => q[1] === n);
  if (!has(g)) { let d = g - 1; while (d >= 0 && !has(d)) d--; if (d < 0) { d = g + 1; while (d <= 5 && !has(d)) d++; } if (d > 5) return null; g = d; }   // 這一家沒有這一級：先往下，再往上
  const q = pick(L.filter(q => q[1] === g)); return { g, kd:q[0], n:0, wk:dk(), it:rmItemOn(k, g, q[0]) ? 1 : 0, id:ri(1, 1e6) }; }
const rmKd = (k, kd) => (RM_K[k] || []).find(q => q[0] === kd);
// 眼光：1～2 只知道有事；3～5 什麼事、第幾級；6 以上再加幾成、給東西
const rmEye = () => { const y = agLv('yan'); return y >= 6 ? 2 : y >= 3 ? 1 : 0; };
const rmPct = (k, R) => Math.min(100, GR_NUM.p0[R.g] + R.n * (GR_NUM.inc[R.g] + Math.max(0, agLv('ren') - 2)));
function rmTxt(k, R, short){ const e = rmEye(), q = rmKd(k, R.kd); if (!e || !q) return short ? '有風聲' : '好像有事'; const p = rmPct(k, R);
  return `${q[2]}・${GR[R.g]} 級` + (e >= 2 ? `・${p < 10 ? '不到 1 成' : `約 ${Math.round(p / 10)} 成`}${R.it && R.g < 5 ? '・給東西' : ''}` : ''); }
// ---------- 出發那一刻：這一趟的結果先決定好、存在行程上（o.rm） ----------
function rmRoll(o){ const k = o.k, r = o.vz ? o.vz.r : 0, res = {}; let R = rmGet(k, o.oz);
  if (!S.rm1) { S.rm1 = 1; const L = rmKinds(k).filter(q => q[1] === rmLow(k)), q = L.length ? pick(L) : null; if (q) { res.hear = 1; res.ok = 1; res.first = 1; res.g = q[1]; res.kd = q[0]; res.it = 0; if (R) rmSet(k, o.oz, null); return res; } }   // 整局第一次出門：風聲直接談成，只給錢，沒有對手
  if (r < 0) { res.bad = 1; return res; }   // 挑到他最不想要的：空手，下次也不漲
  if (!R) { R = rmDraw(k); if (!R) { res.none = 1; res.why = rmNo(k); } else { res.hear = 1; rmSet(k, o.oz, R); } } else res.again = 1;
  if (R) { const p = rmPct(k, R) / 100 * (r > 0 ? GR_NUM.right : 1); res.rid = R.id; res.g = R.g; res.kd = R.kd; res.it = R.it; res.ok = Math.random() < Math.min(1, p) ? 1 : 0; }
  if (o.a === 'help' && r > 0 && k !== 'under' && Math.random() < GR_NUM.extra) res.extra = 1;   // 幫忙挑對：多一件 F 級小忙
  return res; }
// ---------- 回來：照存好的結果算（biz.js bizReturn 叫）；回傳帶回來的案子 ----------
function rmHome(o){ const k = o.k, res = o.rm || { none:1 }, got = [], R = rmGet(k, o.oz), mine = R && (!res.rid || R.id === res.rid);
  const push = (c, rv, kk) => { if (!c) return; try { if (typeof cellTag === 'function') cellTag(c); if (typeof tmMark === 'function') tmMark(c); qReg(c, 1); } catch (er) { console.error(er); } S.bizBack = S.bizBack || []; S.bizBack.push({ c, k:kk || k, until:S.day + 3, wk:dk(), rv }); got.push(c); };   /* 第三個參數：這件是誰給的（喝茶那件是商會，不一定是這趟去的那一家） */
  if (res.ok) { let c = rmMake(k, res.g, res.kd, o.oz); if (!c) { const L = rmKinds(k).filter(q => q[1] === res.g && q[0] !== res.kd); for (const q of L) { c = rmMake(k, res.g, q[0], o.oz); if (c) break; } }   // 那一類剛好做不出來：給同一級別的類
    if (!c) c = rmFavor(k); else if (res.it && !c.po) rmItemPut(c, k, res.g);   // 退成小忙的只給錢
    const B = BIZ[k]; push(c, !res.first && k !== 'under' && B.rv && Math.random() < .2 ? B.rv : null); if (mine && !res.first) rmSet(k, o.oz, null); }
  else if (mine && !res.bad) { R.n++; R.wk = dk(); }
  else if (mine) R.wk = dk();
  if (res.extra) push(Object.assign(rmFavor(k), { fav:1 }), null);
  if (o.tf === 'tea') { push(Object.assign(rmFavor('mer'), { fav:1, tea:1 }), null, 'mer'); ev('good', '跑業務', '在王都，商會的人請你喝茶，聊著聊著多出一件小忙'); }   // 王都喝茶（tufa.js）
  if (res.ok && k === 'under' && typeof stT === 'function' && stT('under', 2)) push(rmMake(k, 2, 'u0', o.oz), null);   // 地下勢力故事結局的獎勵：多帶回 1 件 D 級
  agXp('yan', 8);   // 每出門一趟眼光經驗 +8（方絢 12/28 16:11）
  return got; }
// ---------- 做出那一件（談成那一刻才做，區域、難度、報酬都是當時的） ----------
function rmZone(k, g){ const top = topZ(), byTop = k === 'guild' || k === 'vil', zs = byTop ? caseZone() : clamp(safeZoneS() + (g >= 3 ? ri(0, 1) : 0), 0, top), hard = byTop && caseHard(zs); return { zs, hard, deep:hard ? 0 : cellOpen(zs), cs:hard ? 0 : Math.min(cellOpen(zs), ri(0, 1) + [0, 0, 0, 1, 1, 2][g]) }; }
function rmFavor(k){ const Z = rmZone(k, 0), F = RM_FAV[k] || RM_FAV.guild; return bzOffer(k, 0, k === 'mer' || k === 'noble' ? Math.max(1, Z.zs) : Z.zs, 0, 1, 1, F[1], { favX:F[0] }); }
function rmMake(k, g, kd, oz){ const Z = rmZone(k, g), zs = Z.zs, top = topZ(), A = (a, n) => bzAg(k, g, a, n || AGT[a].n);
  if (k === 'guild') {
    if (kd === 'gather') return bzOffer(k, g, zs, Z.cs, 1, 1, `採集${GATH_N[zs][1]}`);
    if (kd === 'find') return bzOffer(k, g, zs, 0, 1, 1, pick(['找回冒險者弄丟的地圖', '找回掉在路邊的補給包', '找回公會借出去的提燈']));
    if (kd === 'hunt') return bzOffer(k, g, zs, Z.cs, 1, 1, qSeasonN(pick((L => L.length ? L : ['清掉' + CELL_N[zs][Z.cs] + '的怪'])(Q_LAYER[zs][Z.cs].filter(n => QK[n] && QT_HIT[QK[n][0]])))));
    if (kd === 'nite') { const m = layerMon(zs, Z.cs), i = MON_NAMES[zs] ? MON_NAMES[zs].indexOf(m) : -1, nn = zs <= NIGHT_ZMAX && NIGHT_NM[zs] && i >= 0 ? NIGHT_NM[zs][i] : m, o = bzOffer(k, g, zs, Z.cs, 1, 1, `清掉夜裡出沒的${nn}`, { nite:1, monN:m }); o.nk = o.days * 4; o.days = Math.ceil(o.nk / NITE_PER); return o; }
    if (kd === 'boss') return bzOffer(k, g, zs, Z.deep, 1, 1, `清掉${CELL_N[zs][Z.deep]}的強敵`);
    return bzMovedOffer(k, g, { escort:/護送/, rescue:/救/, probe:/調查/ }[kd], 1, zs); }
  if (k === 'vil') {
    if (kd === 'lost') return bzOffer(k, g, zs, 0, 1, 1, pick([['找回走失的羊', '找回菜園邊掉的鋤頭', '幫忙找回送貨途中掉的包裹'], ['找回掉在森林的項鍊', '幫忙找回送貨途中掉的包裹']][zs] || ['幫忙找回送貨途中掉的包裹', '找回旅人掉的行李']));
    if (kd === 'errand') { const e = pick([['幫麵包店到草原找回掉的籃子', 120], ['幫村裡的小孩去草原採花', 80]]); return Object.assign(bzOffer(k, g, 0, 0, 1, 1, e[0]), { reward:e[1], fame:3, errand:1 }); }   // 少年跑腿：固定價
    if (kd === 'guard') return bzMovedOffer(k, g, /守/, 1, zs);
    if (kd === 'endorse') return A('endorse', `店家代言：${pick(['麵包店', '雜貨店', '裁縫店', '旅館'])}`);
    if (kd === 'meet') return Object.assign(A('meet', `人脈介紹：${pick(['村長的晚餐會', '商人朋友的聚會', '神殿的祭典'])}`), { intro:1 });
    return AGT[kd] ? A(kd) : null; }
  if (k === 'mer') {
    if (kd === 'po') return bzPO(k, 1);
    if (kd === 'endorse') return A('endorse', `商會代言：${pick(['新口味麵包', '旅行背包', '耐用的皮靴', '王都的新藥水'])}`);
    if (kd === 'variety' || kd === 'trial') return A(kd);
    if (kd === 'gig') { if (!(typeof cnOn === 'function' && cnOn('show') && cbOpen())) return null; const v = chance(.5) ? 'variety' : 'endorse', o = A(v, v === 'variety' ? `王都綜藝：${pick(['勇者大挑戰', '王都今晚聊', '誰是大力士'])}` : `大型代言：${pick(['王都銀行', '皇家馬車行', '大武具店', '王都香皂'])}`); o.gold *= 2; o.fame = Math.round(o.fame * 2); o.cap = 1; return o; }
    return (chance(.5) && bzMovedOffer(k, g, /護送/, 1)) || bzOffer(k, g, Math.max(1, zs), 0, 1, 1, '護送商會篷車'); }
  if (k === 'noble') {
    if (kd === 'banquet') return A('banquet');
    if (kd === 'castle') { const o = bzMovedOffer(k, g, null, 1); if (o) return o; }
    return bzOffer(k, g, Math.max(1, top), Math.min(cellOpen(Math.max(1, top)), 2), 1, 1, `公會指名・${pick(['護送公主出巡', '守衛王室寶庫', '調查宮廷怪事', '護送使節團', '討伐邊境的魔獸群'])}`); }
  if (k === 'out') { const z = oz && zoneOpen(oz) ? oz : Math.max(1, ri(1, Math.max(1, top))), c = cellOpen(z);
    if (kd === 'guard') return bzMovedOffer(k, g, /守/, 1);
    if (kd === 'night') return bzOffer(k, g, z, c, 1, 1, `守住${CELL_N[z][c]}一夜`, { nite:2 });
    return bzOffer(k, g, z, c, 1, 1, { hold:'守住據點一陣子', boss:'清掉附近的強敵', deep:'探勘最深處' }[kd] || '守住據點一陣子'); }
  if (kd === 'grave') return top >= 2 ? A('graveWatch') : null;
  const ty = { u2:['送一箱不能打開的貨', '搶在別人前面打倒他要的怪'], u1:['扮成商隊的人去打聽', '把輸掉的東西贏回來', '表演賽放水'], u0:['半夜送一箱貨', '幫兩家說和', '站門口撐場面'] }[kd] || ['半夜送一箱貨'];
  return bzOffer(k, g, zs, Z.cs, 1, 1, pick(ty), { inf:[0, 0, 4, 5, 7, 16][g] + ri(0, 2) }); }
// ---------- 報酬給東西 ----------
// 誰、哪一級給什麼：[種類, 幾個]；種類 pot 小瓶藥水、scr1/2/3 初中高階卷軸、key 鑰匙、mat 當地素材、rare 少見素材、gold 金寶箱
function rmItemOf(k, g){ if (k === 'vil') return g <= 2 ? ['pot', 2] : null; if (k === 'guild') return g <= 2 ? ['scr1', 1] : g <= 4 ? ['scr1', 2] /* 方絢 12/28 16:28：C、B 級給最低階 2 張 */ : null; if (k === 'mer') return g >= 3 ? ['key', 1] : null;
  if (k === 'out') return g <= 2 ? ['mat', 3] : g <= 4 ? ['mat', 6] : ['rare', 3]; if (k === 'noble') return g === 5 ? ['gold', 1] : null; if (k === 'under') return g === 5 ? ['scr3', 1] : null; return null; }
const rmItemOn = (k, g, kd) => kd !== 'po' && kd !== 'errand' && !!rmItemOf(k, g) && (g === 5 || Math.random() < GR_NUM.item[g]);
const RM_IT_N = { pot:'小瓶藥水', scr1:'初階卷軸', scr2:'中階卷軸', scr3:'高階卷軸', key:'寶箱鑰匙', mat:'當地素材', rare:'少見的素材', gold:'金寶箱' };
// 把「給東西」寫到案子上：itm＝[種類, 幾個]；只給東西的（A 級以下）錢歸零、記下估價（itv）給挑案子、補薪用
function rmItemPut(c, k, g){ const it = rmItemOf(k, g); if (!it) return; c.itm = it; if (g < 5) { const f = c.ag ? 'gold' : 'reward'; c.itOld = c[f]; c[f] = Math.max(5, (GR_NUM.val[it[0]] || 0) * it[1]); c.itOnly = 1; } }   // 只給東西：卡上的錢換成估價（素材不估價，記 5 金），做完那一刻事務所把這筆錢退掉（rmGive），月結照樣發他四成＝事務所照估價補他
// 報酬怎麼寫：只給東西的寫東西；A 級寫「錢＋東西」
const rmRw = (o, money) => o && o.itOnly ? rmItemTxt(o) : o && o.itm ? `${money}＋${rmItemTxt(o)}` : money;
// 做成了：東西進倉庫（biz.js bizAfter 叫）。金寶箱放不下先寄放在客戶那邊，有空位那一週送來（rmTick）
function rmGive(h, o){ const it = o.itm; if (!it) return; const [t, n] = it, z = clamp(o.z >= 0 ? o.z : topZ(), 0, 6); let note = '放進倉庫了';
  if (t === 'pot') { potGot(h, 'pots', n); note = `交給${h.name}了`; } else if (t === 'key') gainKey(n);
  else if (t === 'gold') { S.ware = S.ware || []; if (S.ware.length >= WARE_MAX) { S.rmHold = (S.rmHold || 0) + n; note = `倉庫滿了，先放在${rmN(o.bizK || 'noble')}那邊`; } else for (let i = 0; i < n; i++) S.ware.push({ id:Date.now() % 1e9 + ri(0, 9999), t:2, z }); }
  else { const key = t === 'scr1' ? 's0' : t === 'scr2' ? 's1' : t === 'scr3' ? 's2' : matKey(Math.max(1, z), t === 'rare' ? 3 : ri(0, 2)); S.mat = S.mat || {}; S.mat[key] = (S.mat[key] || 0) + n; o.itKey = key; }
  const nm = (o.n || '').replace(/^[^：]*：/, ''), tx = `${o.itKey && typeof matName === 'function' && /^\d/.test(o.itKey) ? matName(o.itKey) : RM_IT_N[t]} ×${n}`;
  if (o.itOnly) { const P = misPay(o); S.gold -= P; finAdd('cut', -P); const pp = payS(); pp.itN = (pp.itN || 0) + (P - Math.round(P * cutOf('board') / 100)); }   /* 月結那一行：sim.js payDay */
  ev('good', '謝禮', `「${nm}」的${o.itOnly ? '報酬' : '謝禮'}：${tx}，${note}`); if (!offline) { S.rmGift = S.rmGift || []; S.rmGift.push({ k:o.bizK || 'guild', tx, note }); } }

const rmItemTxt = c => c && c.itm ? `${RM_IT_N[c.itm[0]]} ×${c.itm[1]}` : '';
// ---------- 每週看一次：太久沒去，風聲被接走（biz.js bizTick 叫） ----------
function rmTick(){ const o = S.agOut; if (S.rmHold > 0 && (S.ware || []).length < WARE_MAX) { S.rmHold--; S.ware.push({ id:Date.now() % 1e9 + ri(0, 9999), t:2, z:clamp(topZ(), 0, 6) }); ev('good', '謝禮', '寄放的金寶箱送來了，放進倉庫了'); }
  if (S.rmRoy && S.rmRoy.m !== S.day) S.rmRoy = null;   // 貴族派的人：過了那個月就算沒來
  rmAll().forEach(([k, oz, R]) => { if (o && o.k === k && (k !== 'out' || o.oz === oz)) return;   // 你正在那一家：算有去
    if (bzLock(k)) { R.wk++; return; }   // 那一家暫時不理你：期限先停著
    if (k === 'out' && R.g === 5 && (S.infamy || 0) >= 50) R.g = 4;   // 惡名 50 以上：據點的 A 級風聲降成 B
    const left = GR_NUM.weeks - (dk() - R.wk), B = BIZ[k], q = rmEye() ? rmKd(k, R.kd) : null, what = q ? `那件${q[2]}` : '那件事', sta0 = typeof astOk === 'function' && !astOk();
    if (left <= 0) { rmSet(k, oz, null); ev('warn', '跑業務', `太久沒去，${rmN(k)}${what}，${B.rv ? `${B.rv}接走了` : '他們找別人了'}${sta0 ? '（體力不夠，沒去成）' : ''}`); }
    else if (left === 2 && !R.warn && !sta0) { R.warn = 1; ev('warn', '跑業務', `${rmN(k)}的風聲快被別家接走了，再 2 週`); } }); }
// ---------- 教學拆四次（一次只講一件；各自記看過了沒：S.rmT） ----------
// t2＝先看他的樣子、三種相處；t3＝第一次沒談成；t4＝眼光和人脈。第一次（只教聊聊）是原本黃框第 4、5 步。
const rmT = () => S.rmT = S.rmT || {};
const rmTutOff = () => !(S.tut && S.tut.on);
const rmFull = () => !!rmT().b1 || rmTutOff() || (typeof bzNb === 'function' && !bzNb()) || (!!S.rm1 && !S.agOut && !rmT().b1 && !(S.bizBack || []).length && S.day > 2);   // 三格和他的樣子開了沒：第一趟回來、看完那幾頁以後（最後一項：第一趟是離線時回來的，沒看到那幾頁也算）   // 三格和他的樣子開了沒
function rmTeach(then){ const T = rmT(); if (rmTutOff()) { T.t3 = T.t4 = 1; return false; }
  if (S.q || (S.tut.fk || S.tut.line) || (typeof DR !== 'undefined' && DR) || S.agOut || S.agPend) return false;
  const go = (k, ic, t, pg) => { popMark(); if (typeof AST_IN !== 'undefined') AST_IN = 1;   /* 一次只講一張：體力介紹等下次 */ flipCard(IC(ic, 5), t, pg, () => { T[k] = 1; save(); if (typeof sheetT !== 'undefined' && sheetT === 'quest') renderSheet(); if (then) then(); }); return true; };
  if (!T.t3 && T.p3) return go('t3', '任務', '這次沒談成', ['這次沒談成，風聲還在。多去幾次，機會會變高。太久沒去，會被別家搶走。']);
  if (!T.t4 && S.gsV === 1 && agLv('yan') >= 3 && rmAll().length) return go('t4', '任務', '你的眼光和人脈', ['你的眼光越高，越看得出案子是哪一級、有幾成機會。', '人脈越高，每多去一次，機會漲得越多。']);
  return false; }
{ const b0 = bizBtn; bizBtn = function(v){ return v.startsWith('k_') && !bzLock(v.slice(2)) && rmTeach(() => b0(v)) ? undefined : b0(v); }; }
// ---------- 貴族主動派人來（王室、跨國，SS）：交情 70 以上每月 5%；office5.js 每月叫 ----------
function rmRoyalRoll(){ if (bzLock('noble') || bzS('noble').a < 70 || (S.infamy || 0) >= 50 || topZ() < 2) return; const has = o => o && o.sp === 'SS' && o.bizK === 'noble' && !o.story; if ([...(S.offers || []), ...(S.queue || [])].some(has) || has(H() && H().mission) || S.rmRoy) return;
  if (Math.random() < .05) S.rmRoy = { m:S.day }; }   // 抽到先記著，不寫紀錄；等你在事務所才演（rmpop.js rmRoyTick），過了這個月就算沒來
function rmRoyalMake(){ const top = Math.max(1, topZ()), ty = pick([['王室委託', GR_NUM.S.royal], ['跨國委託', GR_NUM.S.cross]]);
  return bzOffer('noble', 5, top, Math.min(cellOpen(top), 3), 1, 1, `${ty[0]}・${pick(['護送公主出巡', '守衛王室寶庫', '調查宮廷怪事', '護送使節團', '討伐邊境的魔獸群'])}`, { payX:ty[1], sp:'SS', until:S.day + 3 }); }
// ---------- 偵察守門：不用聊，那一區走到最深一層時公會主動交給你（E 級章） ----------
function rmScoutRoll(){ if (typeof scoutZ !== 'function') return; const G = S.rmSc = S.rmSc || {}; scoutZ().forEach(z => { const has = o => o && o.scout === z; if ([...(S.offers || []), ...(S.queue || []), ...(S.bizBack || []).map(e => e.c)].some(has) || has(H() && H().mission)) return; if (G[z] === S.day) return;
    const o = bzOffer('guild', 1, z, 3, 1, 1, `偵察${CELL_N[z][3]}的守門`, { scout:z, payX:GR_NUM.S.scout, until:S.day + 3 }); S.offers.push(o); const first = G[z] == null; G[z] = S.day;
    if (first) (S.rmScNew = Array.isArray(S.rmScNew) ? S.rmScNew : []).push(z); else ev('', '公會', `公會又把「偵察${CELL_N[z][3]}的守門」放到委託板上了`); }); }
// §業-風-頁：一趟帶回兩件（幫忙多一件、喝茶多一件）：第一張決定完，第二張接著開；畫面被別的事佔著就只提醒一句
let RM_NEXT = [];
let RM_CALM = 0;   // 連續兩次都沒有小卡才開：接下第一張後隔一下才開出發前的卡，那個空檔不能插隊（不存檔）
setInterval(() => { try { if (!RM_NEXT.length || typeof S === 'undefined' || !S || offline) { RM_CALM = 0; return; }
    if (document.hidden || S.q || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea.on')) { RM_CALM = 0; return; }   /* 前一張、出發前那張、他在問你、整頁畫面：等 */
    if (++RM_CALM < 2) return; RM_CALM = 0; const c = RM_NEXT.shift();
    vzWait(() => { const i = (S.bizBack || []).findIndex(x => x.c === c); if (i < 0) return;   /* 要開的那一刻才找它在第幾格 */ if ($('mission').classList.contains('on')) ev('', '跑業務', '還有一件帶回來的案子，在「委託」最上面等你決定'); else bizCasePop(i); }); } catch (e) { console.error(e); } }, 600);
