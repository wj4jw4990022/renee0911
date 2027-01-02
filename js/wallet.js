// §G4 §錢-1 §錢-2 §錢-3 §錢-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v21.21 勇者自己的錢（規格樹 G4 錢-1～錢-4，開發者 12/10）
// 錢-1 甲：工作要用的事務所出、他自己的他出；錢-2：換裝備強化誰要的誰出（12/20）、自己的藥水、房租住處、嗜好、存大錢
// 錢-3 全甲：錢不夠來問你、付不出房租搬便宜的（你叫他換＝事務所全出，12/20）；錢-4 甲：錢包點進去「他的帳本」（帳目表）

// ---------- 住處 ----------
const HOMES = [
  { k:'stable', n:'馬廄', p:0, z:1, d:'睡不好，心情會掉', sta:-10, mood:-6, str:3 },
  { k:'dorm', n:'旅館・大通鋪', p:50, z:2, d:'吵，偶爾睡不好', sta:-3, mood:-1, str:1 },
  { k:'single', n:'旅館・單人房', p:120, z:3, d:'一般', sta:0, mood:0, str:0 },
  { k:'cottage', n:'租一間小屋', p:260, z:4, d:'安靜，體力回得多', sta:5, mood:2, str:-2 },
  { k:'own', n:'自己的房子', p:0, z:5, d:'最好睡，不用房租', sta:8, mood:3, str:-3 },
];
const homeK = h => h.house ? 'own' : (h.home || 'single');
const homeOf = h => HOMES.find(x => x.k === homeK(h)) || HOMES[2];
const homeI = k => HOMES.findIndex(x => x.k === k);
// 他自己想住哪：存錢的住便宜、愛享受的住好
function homeWant(h){ if (h.house) return 'own';
  if (h.goal === 'etf' || h.goal === 'filial') return 'dorm';
  if ((h.goal === 'seiko' || h.trait === 'proud') && (h.wallet || 0) >= 260 * 4) return 'cottage';
  return 'single'; }
function homeMove(h, k, why){ const a = homeOf(h), b = HOMES[homeI(k)]; if (!b || a.k === b.k) return; h.home = k; h.homeD = S.day; whyDrop('home'); if (homeI(k) > homeI(a.k)) whyAdd('home', 8);
  ev(homeI(k) < homeI(a.k) ? 'warn' : 'good', '搬家', `${h.name}從${a.n}搬到${b.n}${why ? '（' + why + '）' : ''}`); }
// v21.26（試玩報告 76）：事務所出錢讓他住好一級，一次付三個月（h.homeGift＝付到哪個月；這段時間房租不扣他的錢包）
function homeUp(h){ if (!h || h.house) return null; const i = homeI(homeK(h)); const t = HOMES[i + 1]; return t && t.k !== 'own' ? t : null; }
function homeTreat(){ const h = H(), t = homeUp(h); if (!t || h.homeGift > S.day) return; const c = t.p * 3; if (S.gold < c) { toast('錢不夠'); return; }
  const from = homeOf(h); S.gold -= c; /* v22.10：帳由 ui.js buy() 記進「幫他付房租、零用錢」，這裡不再記一次 */ h.homeGift = S.day + 3; h.homeBack = null; homeMove(h, t.k, '事務所出三個月房租'); adj('trust', 5); adj('mood', 8);
  say(from.k === 'stable' ? pickS(['……有床？真的有床？老闆，我今晚要睡到中午', '不用再跟馬搶稻草了……謝謝你，真的']) : pickS([`${t.n}？給我住？……老闆，你對我也太好了`, '哇，安靜多了。我會好好睡、好好打的', '……我可以把東西攤開放了。謝謝老闆']));
  if (typeof keep === 'function') keep('room', 1); }
// 每月底付房租（取代原本每天扣的生活費）
// v21.28（清單 76）：每月零用錢（照顧頁開關）。每筆他都說一句，看他錢包的狀況說不一樣的話
const ALLOW_M = 50;
function allowTick(h){ if (!S.allowAuto || !h || ['dead', 'retired', 'left'].includes(h.act)) return; if (S.gold < ALLOW_M + Math.max(100, upkeep()) || (S.pay && S.pay.g === S.gen && S.pay.owe > 0) /* 89-6：維護費先留著；還欠他薪酬的月份不另外給零用錢 */) { if (!offline) say(pickS(['這個月的零用錢……沒關係，我知道事務所最近比較緊', '零用錢先不用啦，你留著周轉'])); return; }
  const low = h.wallet < 150; S.gold -= ALLOW_M; finAdd('care', -ALLOW_M); h.wallet += ALLOW_M; if (typeof wlAdd === 'function') wlAdd(h, 'allow', ALLOW_M, '事務所給的'); adj('mood', 2); if (S.day % 3 === 0) adj('trust', 1);
  if (!offline) say(low ? pickS(['零用錢收到了。剛好，這個月有點緊', '謝謝老闆，這筆來得正好', '收到了……每次都在我快沒錢的時候']) : pickS(['這個月的零用錢收到了，謝啦', '零用錢收到～我存一半起來', '收到了。你每個月都記得耶', '謝啦老闆，晚上加菜'])); }
function rentPay(h){ if (h.jl) return;   // §惡-8 關著的那個月不收
  if (typeof keepEcho === 'function') keepEcho('money');
  if (!h.home && !h.house) { const a = homeOf(h); h.home = (h.wallet || 0) >= 360 ? 'single' : 'dorm'; const b = homeOf(h); if (a.k !== b.k) ev('', '搬家', `${h.name}從${a.n}搬到${b.n}（以後房租自己付，先住便宜的）`); }   /* 87-14：自己換了住處，紀錄要寫 */   // v21.23：還沒選過住處的照錢包挑（新簽的勇者錢包只有幾十金，原本一來就付不出單人房、搬去馬廄）
  if (h.born != null && S.day - h.born < 1) { wlNote(h, 'rent', '第一個月不收'); return; }   /* 87-14：帳本寫清楚為什麼沒有房租 */   // 剛簽約的第一個月不收房租
  let L = homeOf(h);
  if (h.homeGift != null && S.day < h.homeGift) { wlNote(h, 'rent', L.n + '（事務所付）'); const N0 = L; adj('sta', N0.sta); adj('mood', N0.mood); adj('stress', N0.str); return; }
  if (bedM(h) && !h.house && L.p > 0) { wlNote(h, 'rent', L.n + '（躺床，這個月不收）'); adj('sta', L.sta); adj('mood', L.mood); adj('stress', L.str); return; }   // §D4-4：躺床的月份不收房租，才不會因為沒領薪酬搬去馬廄
  if (h.act === 'visit' && (h.homeGift != null || L.p > 0 && (h.wallet || 0) < L.p)) { wlNote(h, 'rent', L.n + '（回老家，這個月不收）'); return; }   // §I2-5c：人在老家不搬家；送的房子到期、付不出房租，都等他回來那個月再算
  if (h.homeGift != null) { h.homeGift = null; if (!offline) say((h.wallet || 0) >= L.p * 3 ? pickS([`三個月到了。${L.n}我住慣了，之後我自己付`, '老闆，房租之後我自己來，謝謝你這三個月']) : pickS([`三個月到了……${L.n}我自己還付不太起，先搬回去`, '住得很舒服，可是我的錢還不夠續。謝謝你讓我住過'])); if ((h.wallet || 0) < L.p * 3) { const to = HOMES.slice(0, homeI(L.k)).reverse().find(x => x.p * 3 <= (h.wallet || 0)) || HOMES[0]; homeMove(h, to.k, '事務所付的三個月到了'); L = homeOf(h); } }
  if (L.p > 0) {
    if ((h.wallet || 0) >= L.p) { h.wallet -= L.p; wlAdd(h, 'rent', -L.p, L.n); }
    else {   // 錢-3-3 甲：付不出來就搬到付得起的地方，最差馬廄；傳訊息給你，可以補貼
      const to = HOMES.slice(0, homeI(L.k)).reverse().find(x => x.p <= (h.wallet || 0)) || HOMES[0];
      if (to.p) { h.wallet -= to.p; wlAdd(h, 'rent', -to.p, to.n); }
      if (!h.homeBack) h.homeBack = L.k; homeMove(h, to.k, '付不出房租');   // v21.26（試玩報告「有兩千多金還睡馬廄」）：記下原本住哪，錢夠三個月房租就搬回去
      if (!offline) say(`這個月房租付不出來……我先搬去${to.n}了`);   // v21.26（開發者 12/11）：不做幫付房租，原本的提問拿掉
    }
  } else if (!h.house) wlNote(h, 'rent', L.n);
  const N = homeOf(h); adj('sta', N.sta); adj('mood', N.mood); adj('stress', N.str);
  if (N.k === 'stable' && !offline && chance(.3) && !busyAway(h) && h.act !== 'hunt') say('今晚又睡馬廄……全身都是稻草');   // v21.26：人在野外時不說
  if (h.homeBack && !h.house && h.act !== 'visit') { const b = HOMES[homeI(h.homeBack)]; if (!b || homeI(N.k) >= homeI(h.homeBack)) h.homeBack = null; else if ((h.wallet || 0) >= b.p * 3) { h.homeBack = null; homeMove(h, b.k, '錢夠了，搬回去'); return; } }
  // 錢夠了、想住好一點就自己搬（一個月最多搬一次）
  if (h.act === 'visit') return;   // §I2-5c：人在老家，不搬家
  const w = homeWant(h), wi = homeI(w), ci = homeI(N.k);
  // v21.24（開發者 12/10 依推薦）：自己搬家要住滿 3 個月；搬去更好的要存到 6 個月房租（原本 3 個月，錢一多就搬、下個月付不出又搬回去）
  if (!h.house && wi !== ci && S.day - (h.homeD ?? -99) >= 3 && chance(.3)) { const t = HOMES[wi]; if (wi < ci || (h.wallet || 0) >= t.p * 6) homeMove(h, w, wi < ci ? '想省錢' : '住好一點'); }
}
// 你在「換住處」建議他搬：照不照做看信任
function homeAdvise(k){ const h = H(), t = HOMES[homeI(k)]; if (!t || t.k === 'own' || t.k === homeK(h)) return;
  if (h.house) { toast(`${h.name}已經有自己的房子了`); return; }
  if (t.p * 2 > (h.wallet || 0)) { say(`${t.n}一個月 ${t.p}……我現在住不起啦`); closeMission(); return; }
  const ok = chance(clamp((h.trust || 0) / 100 + (homeI(k) > homeI(homeK(h)) ? .2 : -.1), .1, .95));
  if (ok) { homeMove(h, k, '聽你的建議'); adj('trust', 1); say(pickS(['好，聽老闆的', '那就搬吧'])); }
  else { const up = homeI(k) > homeI(homeK(h)), H0 = typeof ML === 'object' ? ML.homeNo : null;   /* 87-44 v22.96：你叫他搬好一點的他不肯，也說清楚 */
    say(pickS(['我住這裡就好啦', '……我再想想', '搬家很麻煩欸', ...(up && H0 ? [...H0.any, ...(homeK(h) === 'single' ? H0.inn : []), ...(t.k === 'cottage' ? H0.cottage : [])] : [])])); }
  closeMission(); renderAll(); save(); }

// ---------- 嗜好 ----------
const HOBBY = { sword:['收集刀劍', '把', 120], novel:['冒險小說', '本', 30], fish:['釣具', '組', 60], cloth:['漂亮衣服', '件', 80],
  wine:['好酒', '瓶', 50], plant:['盆栽', '盆', 25], lute:['樂器', '把', 150], charm:['護身符', '個', 40] };
const HOB_T = { brave:['sword', 'wine'], careful:['charm', 'plant'], proud:['cloth', 'sword'], rash:['wine', 'fish'], hot:['wine', 'sword'], calm:['fish', 'novel'], curious:['novel', 'lute'], loyal:['plant', 'charm'], timid:['charm', 'novel'], cheery:['lute', 'fish'] };
function hobOf(h){ if (!h.hob) { const L = HOB_T[h.trait] || ['novel', 'fish']; h.hob = { [L[0]]:0 }; if (chance(.6)) h.hob[L[1]] = 0; } return h.hob; }
const hobKs = h => Object.keys(hobOf(h)).filter(k => k !== 'wine' || !youth(h));   // v21.74：少年不買酒
function hobPick(h, spare){ let ks = hobKs(h); if (!ks.length) ks = (HOB_T[h.trait] || ['novel']).filter(k => k !== 'wine'); if (!ks.length) return null;
  if (!chance(h.goal === 'seiko' ? .5 : h.goal === 'etf' ? .1 : .3)) return null;
  const k = pick(ks), p = Math.round(HOBBY[k][2] * (1 + h.lv / 20)); return spare() < p * 2 ? null : { k, p }; }
function hobPay(h, b){ const o = hobOf(h), [n, u] = HOBBY[b.k];
  h.wallet -= b.p; o[b.k] = (o[b.k] || 0) + 1; wlAdd(h, 'hobby', -b.p, `${b.k === 'sword' ? '刀劍' : n}×1`); adj('mood', 3); adj('stress', -3);
  const hb = h.buys = h.buys || []; hb.push({ d:S.day, t:`買了${b.k === 'sword' ? '刀劍' : n}，現在有 ${o[b.k]} ${u}（${fmt(b.p)} 金）`, k:'嗜好' }); if (hb.length > 30) hb.shift(); }
function hobBuy(h, spare){ const b = hobPick(h, spare); if (!b) return false; hobPay(h, b); return true; }   // 離線用

// §錢-2 ② v22.96（開發者 12/20）：本來想買，為了留這個月的房租不買，說一句（一個月最多一次；藥水優先，嗜好照種類）
function mlRent(h, P, tg){ if (typeof mlSay !== 'function' || !rentDue(h) || h.mlRentM === S.day) return;
  if (errNeed(h, potWant(h, 1))) { if (typeof gpRun === 'function' && gpRun()) return;   /* 第 3 個月起事務所出藥水錢的也一樣 */   /* §D3-3a v23.09：前兩個月藥水公會送，不說為了房租不買藥水 */ h.mlRentM = S.day; mlSay('rentPot', h); return; }
  const hb = hobPick(h, () => (h.wallet || 0) - P.g - (tg ? Math.min(h.wallet || 0, tg.t) : 0)), L = hb && ML.rentHob[hb.k];
  if (L && L.length) { h.mlRentM = S.day; mlSay(L, h); } }
// ---------- v21.73 下班走去商店買東西（開發者 12/13） ----------
// 藥水：想帶幾瓶看人生目標，錢要留一點才買（規則跟原本一樣，從 sim.js heroShop 搬來）
// §錢-2 ② 89-10（開發者 12/20）：買藥水前先留這個月的房租，剩下的才拿來買；剛簽約的第一個月、事務所幫付房租的那幾個月不用留
const rentDue = h => !h || h.house || (h.born != null && S.day - h.born < 1) || (h.homeGift != null && S.day < h.homeGift) ? 0 : (homeOf(h).p || 0);
// §錢-2 ② 87-17（開發者 12/20）：他要藥水時先拿事務所櫃子裡的（大瓶先拿：玩家不能直接給他了，不然做好的大瓶到不了他身上，方絢 12/27），不夠才自己買；B＝從櫃子拿（拿到帶滿 potMax，跟以前玩家給的上限一樣）、L＝要買的（照原本想帶的瓶數）
function potWant(h, noRent){ const W = ({ cert:[10, 8, 8], health:[10, 8, 6], seiko:[4, 3, 3] }[h.goal] || [8, 6, 5]).slice(), e = h.goal === 'etf', L = [], B = []; if (isRage(h)) W[0] += POT_RAGE;   /* §D3-5：劍士多帶 5 瓶，自己買的時候也多買 5 瓶 */
  let w = Math.max(0, (h.wallet || 0) - (noRent ? 0 : rentDue(h)));   /* noRent：v22.96 看「不留房租的話會不會買」 */
  if (typeof otAllOn === 'function' && otAllOn() && !offline) W[1] += 3;   // §夜-3 v23.07：加班開著，體力藥水多帶 3 瓶
  if (typeof gpOn === 'function' && gpOn()) { W[0] = Math.min(W[0], GP_W.h); W[2] = Math.min(W[2], GP_W.m); } else if (S && S.gpPay === 1) W[0] = Math.min(W[0], GP_PAY_H);   /* §D3-3b 檢查員 A：事務所出的時候，紅的他不另外自己買 */   // §D3-3a v23.09：前兩個月公會送的夠用（紅 5、藍 3），不再另外去買紅的、藍的
  const bx = typeof potBox === 'function' ? potBox() : {}, PF = { pots:['h', 'pots', 'potM', 'potL'], staPots:['s', 'staPots', 'staM', 'staL'], mpPots:['m', 'mpPots', 'mpM', 'mpL'] };
  const f = (k, nm, want, pr, mul) => { let n = 0; const [t, ...F] = PF[k], M = potMax(h, t); want = Math.min(M, want); let have = F.reduce((a, x) => a + (h[x] || 0), 0);
    for (let i = 2; i >= 0 && have < M; i--) { const u = Math.min(M - have, bx[potKey(t, i)] || 0); if (u > 0) { B.push({ t, i, f:F[i], k, nm:`${nm}${i ? `（${PSZ[i]}）` : ''}`, n:u }); have += u; } }
    Q.push({ k, nm, want, have, pr, mul, n:0 }); }, Q = [];
  f('pots', '血量藥水', W[0], potP(), e ? 3 : 1.5); f('staPots', '體力藥水', W[1], staPotP(), e ? 3 : 2);
  if (typeof skMinCost !== 'function' || skMinCost(h)) f('mpPots', '魔力藥水', W[2], mpPotP(), e ? 3 : 1.5);
  // v23.07（Duet v23.06 第 1 局：藍的大多是 0）：原本先把紅的、體力的買滿才輪到藍的，錢常常在前面就用完 → 改成三種輪流一瓶一瓶買
  for (let go = 1; go;) { go = 0; for (const q of Q) if (q.have + q.n < q.want && w >= q.pr * q.mul) { w -= q.pr; q.n++; go = 1; } }
  Q.forEach(q => { if (q.n) L.push({ k:q.k, nm:q.nm, n:q.n, g:q.n * q.pr }); });   // 沒有要魔力的技能就不買   // §錢-2 ② v23.04（方絢 12/21「跟紅藥水一樣條件就好」，Duet v23.03：第 2 個月起出門常常藍 0）：買魔力藥水的條件跟血量藥水一樣（原本要剩 3 倍的錢才買）
  return { L, B, W, n:L.reduce((a, x) => a + x.n, 0), bn:B.reduce((a, x) => a + x.n, 0), g:L.reduce((a, x) => a + x.g, 0) }; }
function potTake(h, P){ if (!P.n) return; P.L.forEach(x => { h[x.k] = (h[x.k] || 0) + x.n; }); h.wallet -= P.g; wlPot(h, P.g, P.n);
  const hb = h.buys = h.buys || []; hb.push({ d:S.day, t:`買了 ${P.n} 瓶藥水（${fmt(P.g)} 金）`, k:'自己買藥' }); if (hb.length > 30) hb.shift(); }
// 從事務所櫃子拿（87-17）：櫃子少了、他身上多了；記在「自己買」那頁和紀錄
function boxTake(h, P){ if (!P.bn) return 0; const bx = potBox(); let n = 0; P.B.forEach(x => { const kk = potKey(x.t, x.i), u = Math.min(x.n, bx[kk] || 0); if (u > 0) { bx[kk] -= u; h[x.f] = (h[x.f] || 0) + u; n += u; } x.n = u; });
  if (n) { const hb = h.buys = h.buys || []; hb.push({ d:S.day, t:`從事務所櫃子拿了 ${n} 瓶藥水`, k:'櫃子拿藥' }); if (hb.length > 30) hb.shift(); sysSee(`${h.name}從事務所櫃子拿了${P.B.filter(x => x.n).map(x => ` ${x.n} 瓶${x.nm}`).join('、')}`); }
  return n; }
const potTxt = P => P.L.map(x => ` ${x.n} 瓶${x.nm}`).join('、');
const errNeed = (h, P) => P.n + (P.bn || 0) >= 3 || (P.n + (P.bn || 0) > 0 && (potCnt(h, 'pots') <= Math.min(3, P.W[0] / 2) || potCnt(h, 'staPots') <= Math.min(2, P.W[1] / 2) || ((typeof skMinCost !== 'function' || skMinCost(h)) && (typeof potAll === 'function' ? potAll(h, 'm') : h.mpPots || 0) <= Math.min(2, P.W[2] / 2))));   /* v23.04：魔力藥水快見底也去買 */   // 少一兩瓶不特地跑一趟，快見底才去
const errDay = h => h && h.err && h.err.day === dk() ? h.err : null;
const errOn = h => { const E = errDay(h); return !offline && !!E && !E.done && lzFree(h); };   // 正在去商店、在商店買
const errGot = h => { const E = errDay(h); return !!(E && E.got); };
const errAtK = (h, k) => errOn(h) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && !V.st && !V.pk && !V.exiting && (V.t || 0) === (VT[k] || 0) && Math.abs(V.x - VD[k]) < 4;
// 87-17：櫃子有藥水就先走去事務所門口拿（E.box），拿完（E.bx）才去商店
const errGoal = h => { const E = errDay(h); return E && E.box && !E.bx ? 'office' : 'shop'; };
const errAt = h => errAtK(h, errGoal(h));
let BOX_FX = null; const BOX_G = 200, BOX_D = 420;   // 櫃子拿藥水的動畫（map.js boxShow）：t0＝拿的那一刻、L＝拿了哪些
const errCall = h => !!(lzBoss(h) || (h.lzWant && h.lzWant.day === dk() && h.lzWant.k !== 'shop' && !h.lzWant.party /* 打贏守門他自己要去慶功：照樣先補藥水 */));   // 你約他、叫他去做別的：這趟不去了，先聽你的
let ERR_H = null;   // 幾點走到店門口的（只在這次開著的頁面裡）
// 回傳 true＝他還在買東西，晚上要做的事先等一下
function errTick(h, hr){ if (offline) return false; let E = errDay(h);
  if (!E) { if (hr < 17.5 || hr >= 20 || (S.lz && S.lz.day === dk()) || !lzFree(h) || errCall(h) || (h.mission && nightJob(h.mission))) return false;
    const P = potWant(h), tg = saveTarget(h), hb = hobPick(h, () => (h.wallet || 0) - rentDue(h) - P.g - (tg && tg.k !== 'yard' ? Math.min(h.wallet || 0, tg.t) : 0));   /* 89-10：嗜好也先留房租 */ ERR_H = null;
    if (!errNeed(h, P) && !hb && !(h.rgPut && mpAll(h) > 0)) { h.err = { day:dk(), done:1, no:1 }; mlRent(h, P, tg); return false; }
    h.err = { day:dk(), hb, box:P.bn > 0 || h.rgPut && mpAll(h) > 0 ? 1 : 0 }; return true; }
  if (E.done) return false;
  if (!lzFree(h) || errCall(h) || hr >= 21.5) { E.done = 1; E.end = hr; return false; }   // 臨時有別的事：這趟不去了
  if (E.got) { if (errAt(h) && hr - E.got < .25) return true; E.done = 1; E.end = hr; return false; }   // 買完提著紙袋站一下再走；中途被叫走就不再走回來
  if (E.box && !E.bx) {   // §錢-2 ② 87-17：先到事務所門口，打開藥水櫃拿（boxShow 畫）
    if (!errAtK(h, 'office')) { ERR_H = null; if (!E.bt) BOX_FX = null; return true; }
    const now = performance.now(); if (ERR_H == null) ERR_H = hr;
    if (h.rgPut) {   // §D3：剛轉成劍士，用不到的魔力藥水一瓶一瓶放回架上（boxShow 反過來演），放完才拿別的
      if (!mpAll(h) && !(BOX_FX && BOX_FX.put)) { delete h.rgPut; return true; }
      if (!BOX_FX) { BOX_FX = { a:now, t0:0, put:1, L:[{ t:'m', n:Math.min(3, mpAll(h)) }] }; return true; } if (!BOX_FX.t0) { if (now - BOX_FX.a < 900 || S.q) return true; const n = rageStash(h, potBox()), fN = Math.min(3, n), cl = now + fN * BOX_G + BOX_D + 450; BOX_FX = { a:BOX_FX.a, t0:now, put:1, L:[{ t:'m', n:fN }], cl, end:cl + 850 };
        buyFx([{ ic:'魔力藥水', t:`-${n}` }]); ev('', '藥水', `${h.name}改用怒氣，不用魔力了，身上的 ${n} 瓶魔力藥水放回櫃子`); renderAll(); return true; }
      if (now < BOX_FX.end) return true; delete h.rgPut; BOX_FX = null; say3('toRage'); if (!(potWant(h).bn > 0)) { E.bx = hr; ERR_H = null; if (!errNeed(h, potWant(h)) && !E.hb) { E.done = 1; E.no = 1; E.end = hr; return false; } } return true; }
    if (!BOX_FX) BOX_FX = { a:now, t0:0, L:[] };   // 檢查員 12/20：開門、飛藥水照畫面的毫秒算，快轉也演得完
    if (!E.bt) { if (now - BOX_FX.a < 900 || S.q) return true; const P = potWant(h); E.bt = hr; boxTake(h, P); const L = P.B.filter(x => x.n), fN = Math.min(6, L.reduce((a, x) => a + Math.min(x.n, 3), 0)), cl = now + fN * BOX_G + BOX_D + 450;
      BOX_FX = { a:BOX_FX.a, t0:now, L, cl, end:cl + 350 + 500 }; if (L.length) buyFx(L.map(x => ({ ic:ERR_IC[x.k] || '照顧', t:`+${x.n}` }))); renderAll(); return true; }
    if (BOX_FX.end ? now < BOX_FX.end : hr - E.bt < .3) return true;   // 抱著藥水站一下、關櫃子（重新整理過、沒有動畫時照鐘點）
    E.bx = hr; ERR_H = null; BOX_FX = null;
    const P = potWant(h), goShop = (P.n && errNeed(h, P)) || (E.hb && (h.wallet || 0) >= E.hb.p);
    if (typeof mlSay === 'function' && !(typeof gpSayBox === 'function' && gpSayBox(h))) { const bx = potBox();   /* §D3-3a v23.09：第一次拿公會送的，講公會那句（就不講原本拿完那句） */ const k = !Object.values(bx).some(v => v > 0) ? 'boxEmpty' : goShop ? 'boxShort' : 'boxOk'; if (S.gpPay !== 0) mlSay(k, h, .6); else if (k !== 'boxEmpty') mlSay(ML[k].filter(t => !/補|謝啦老闆/.test(t)), h, .6); }   /* §D3-3b：講好他自己買以後，不再叫你補貨、也不謝你補貨 */   /* v22.96（開發者 12/20）：拿完說一句：櫃子空了／還要去買／夠了 */
    if (!goShop) { E.done = 1; E.no = 1; E.end = hr; return false; }   // 櫃子拿完就夠了：不去商店
    return true; }
  if (!errAt(h)) { ERR_H = null; return true; }
  if (ERR_H == null) ERR_H = hr;
  if (hr - ERR_H < .45 || S.q) return true;   // 在店門口挑一下
  const P = potWant(h), T = [], FX = []; let g = 0; if (P.n) { T.push(potTxt(P).trim()); P.L.forEach(x => FX.push({ ic:ERR_IC[x.k] || '照顧', t:`+${x.n}` })); potTake(h, P); g += P.g; if (typeof potTipMark === 'function') potTipMark(h, P); }   /* v22.51：第一次自己買藥水、倉庫素材夠 → 說一句，回家茵祭司提醒（tip51.js） */
  if (E.hb && (h.wallet || 0) >= E.hb.p) { const [n, u] = HOBBY[E.hb.k]; T.push(`1 ${u}${E.hb.k === 'sword' ? '刀劍' : n}`); FX.push({ nm:E.hb.k === 'sword' ? '刀劍' : n, t:'+1' }); hobPay(h, E.hb); g += E.hb.p; }
  if (!T.length) { E.done = 1; E.no = 1; E.end = hr; return false; } E.got = hr;
  // v22.21（開發者 12/16）：買完不再說一句話，改成頭上彈出「藥水圖示 +幾」「金幣圖示 -幾」（data.js buyFx、map.js drawFx 'buy'）；買了什麼照舊記在「自己買」那頁
  FX.push({ ic:'金幣', t:`-${fmt(g)}`, bad:1 }); buyFx(FX); renderAll(); return true; }
const ERR_IC = { pots:'照顧', staPots:'體力藥水', mpPots:'魔力藥水' };

// ---------- 換裝備、強化：他想換時開口（錢-2 ①、錢-3-1） ----------
// §錢-2 12/20（開發者 12/20「玩家會覺得混亂」）：不再七三分。他自己想換、想強化＝他全出；你叫他做、或你答應幫他出＝事務所全出
// §錢-2（12/22）：會被換下來的那件是遠古、深淵，他自己不換（戒指看比較弱的那只）；你要換照樣可以
const gearKeep = (h, sl, z) => { const c = gearOf(h)[slotFor(h, { slot:sl, z, c:0, x:[], f:0 })]; return !!c && !!c.wp || gqSlotBusy(h, sl); };   /* §E3-倉（方絢 12/31 第 13 題）：換下來的會完整放進倉庫，所以身上那件貼過卷軸、是遠古深淵他也照換；只剩洗鍊抽完還沒選的那格不換（§E1-5b）。倉庫裡這一格有在等他換、或有他穿得上又比較好的：先不做新的，改成開口（gearware.js） */
// 他自己做新裝備前先想過：那一區最常做出來的顏色（那一格的＋幾兩件都算），戰力有比現在高才想換；做好了還是比較差就不穿，先收著（戰士細跑第 8 條：英雄手套換成優良的，戰力 9.05 萬掉到 6.84 萬）
const gearUp = (h, it) => { const sl = it.slot === 'acc' ? rgFree(h, it) : it.slot; return !!sl && smPw(h, sl, it) > power(h); };   /* §E3-倉-2-1：戒指只跟你沒排到的那格比 */
const gearHope = (h, sl, z) => { const b = (h.gjBad || {})[sl + z]; if (b != null && S.day - b < 6) return false;   /* 剛做過一件沒比較好的：半年內不再花錢試 */ const R = smLvRow(RAR.none), c = R.indexOf(Math.max(...R)); let n = 0; for (let i = 0; i < 5; i++) if (gearUp(h, mkItem(h, sl, z, c))) n++; return n >= 3; };   // 詞條每次抽的不一樣：五件裡有三件比較好才算
const gearPg = () => { const k = typeof mbFind === 'function' && mbFind('hero', 'gear'); return !(k && typeof featOn === 'function' && !featOn(k)); };   // 裝備頁開了沒
function gearWantOf(h, spare, m){ const g = gearOf(h), sm = typeof npc === 'function' ? npc('chen') : null; if (sm && !sm.alive) return null;
  // 先看能不能做一件新的（原本 heroCraft）
  for (let z = Math.min(6, topZ()); z >= 0; z--) { if (h.lv < ZLV[z]) continue;
    for (const sl of CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h))) { const cur = g[sl]; if (cur && (cur.z >= z || cur.set != null) || gearKeep(h, sl, z, 1)) continue;   /* v22.04：套裝件他不會自己換 */ const R = rcpOf(sl, z);
      if (R.list.every(x => isBody(x.k) || haveOf(x.k) >= x.n) && !bodyShort(R) && gearHope(h, sl, z)) return { t:'craft', sl, z, p:R.gold + bodyFee(R), n:`做一件新的${SLOT_N[sl] || '裝備'}` }; } }   // v21.22：缺本體可以跟鐵匠鋪買
  // 再看強化（原本 heroForge）
  if (typeof featOn === 'function' && !featOn('up')) return null;   // §E3-2（方絢 12/22）：強化還沒開，他自己也不去強化
  const L = ['w', 'body', 'head', 'hand', 'foot', 'acc', 'acc2', 'sub'].filter(sl => g[sl] && fgLv(h, sl) < 10)   /* §E3-1：穿著套裝件的那格也算（方絢 12/31 甲） */
    .sort((a, b) => fgLv(h, a) + (a === 'w' ? -.5 : 0) - (fgLv(h, b) + (b === 'w' ? -.5 : 0)));
  for (const sl of L) { if (fgJump(fgLv(h, sl)) || forgeLack(forgeNeed(h, sl))) continue;   /* v22.53：跳階留給你 */ return { t:'forge', sl, p:forgeP(h, sl), n:`把${fgSlN(h, sl)}再強化一級` }; }
  return null; }
// v22.24（開發者 12/16「繼續，不用草圖」）：你在的時候，他自己做裝備、強化改成真的走去鐵匠鋪：錢和素材當下付掉，東西等他走到鐵匠鋪、鐵匠敲三下才拿到（map.js gjShow 畫）；離線照舊一下就好
// 12/20（v22.83 試玩「付了 100 金強化，隔一週才真的強化」）：錢和素材改成鐵匠真的做好那一刻才付（他人在外面就等回村子），不再先付掉
function gearDo(h, w, his, you){ const g = gearOf(h), live = !offline && h === H() && !h.gjob;
  if (w.t === 'craft') { if (g[w.sl] && g[w.sl].set != null || gearKeep(h, w.sl, w.z, 1)) return false; const R = rcpOf(w.sl, w.z);   /* v22.04：問完到真的做之間換上了套裝件，就不做 */ if (!R.list.every(x => isBody(x.k) || haveOf(x.k) >= x.n) || bodyShort(R)) return false; }
  else { if (!g[w.sl] || fgLv(h, w.sl) >= FORGE_MAX || forgeLack(forgeNeed(h, w.sl))) return false; }
  const J = { day:S.day, wk:dk(), t:w.t, sl:w.sl, z:w.z, his, you, pp:1 };
  if (w.t === 'craft') { J.it = mkItem(h, w.sl, w.z, wpick(smLvRow(RAR.none))); (h.made = h.made || {})[w.sl + '_' + w.z] = 1; } else J.f0 = fgLv(h, w.sl);
  if (live) { h.gjob = J; return 'job'; }   // 'job'＝排好了，等他走到鐵匠鋪才付
  const r = gjPay(h, J); if (r !== true) { gjNo(h, J, r); return false; } gjApply(h, J); return true; }
// 真的付錢、拿素材（J.pp＝還沒付；舊存檔的 gjob 已經付過）。付不出來回傳 false，這件就不做了
// 回傳 true＝付好了；不然回傳原因：'his' 他的錢不夠、'you' 事務所的錢不夠、'mat' 素材不夠、'done' 那一格已經強化過或做過新的了、'none' 那格空著
// 檢查員 12/20：等待期間你可能先動了同一件 → 照當下重算價錢和條件
function gjPay(h, J){ if (!J.pp) return true; const g = gearOf(h);
  if (J.t === 'craft') { if (gqBox().some(x => x.eq && x.slot === J.sl)) return 'eq'; const cur = g[J.sl]; if (cur && (cur.set != null || cur.z >= J.z) || gearKeep(h, J.sl, J.z, 1)) return 'done'; const R = rcpOf(J.sl, J.z); if (!R.list.every(x => isBody(x.k) || haveOf(x.k) >= x.n) || bodyShort(R)) return 'mat';
    const p = R.gold + bodyFee(R);   /* 12/28：缺的本體不能買，原料夠才順手加工，價錢含加工費 */ if (J.his) J.his = p; else J.you = p; }
  else { const it = g[J.sl]; if (!it) return 'none'; if (fgLv(h, J.sl) >= FORGE_MAX || (J.f0 != null && fgLv(h, J.sl) !== J.f0) || fgJump(fgLv(h, J.sl))) return 'done'; if (forgeLack(forgeNeed(h, J.sl))) return 'mat'; const p = forgeP(h, J.sl); if (J.his) J.his = p; else J.you = p; }
  if ((J.his || 0) > (h.wallet || 0)) return 'his'; if ((J.you || 0) > S.gold) return 'you';
  if (J.t === 'craft') { const R = rcpOf(J.sl, J.z);
    bodyMake(R, 'his' /* 加工費已經算在上面那筆裡，這裡只動原料 */); R.list.forEach(x => { if (x.k[0] === 'p' || x.k[0] === 'l') shelf()[x.k] -= x.n; else matTake(x.k, x.n); }); }
  else forgeNeed(h, J.sl).forEach(x => matTake(x.k, x.n));
  if (J.his) { h.wallet -= J.his; wlAdd(h, 'gear', -J.his, J.t === 'craft' ? '做新裝備' : '強化'); }
  if (J.you) { S.gold -= J.you; finAdd('smith', -J.you, `${J.t === 'craft' ? '打造' : '強化'}${SLOT_N[J.sl] || '裝備'}`); }
  if (J.loan) { J.loan = J.you || J.loan; h.payback = (h.payback || 0) + J.loan; }   // 你借他的：真的付了才記欠款
  J.pp = 0; return true; }
// 做不成：寫一行紀錄（離線也寫），他說一句；照原因說（檢查員 12/20）
const GJ_NO = { his:'他自己的錢不夠了', you:'事務所的錢不夠了', mat:'倉庫的素材不夠了', done:'那一格已經弄過了', none:'那一格現在空著', eq:'你已經排好要換倉庫的那件了' };
function gjNo(h, J, r){ const n = SLOT_N[J.sl] || '裝備', what = J.t === 'craft' ? `做新的${n}` : `強化${n}`; ev('warn', '鐵匠鋪', `${h.name}本來要去${what}，${GJ_NO[r] || '沒辦法做'}，這次沒做`);
  if (!offline) say(r === 'you' ? `老闆，事務所的錢好像不夠了……${what}先不弄了` : r === 'his' ? `我的錢不太夠了，${what}下次再說` : r === 'mat' ? `素材不夠了，${what}先不弄了` : r === 'eq' ? `你已經排好要換${n}了，那我就不做了` : r === 'done' ? `${n}已經弄好了啊，那就不用了` : r === 'none' ? `${n}先不強化好了，現在沒有東西穿` : `${what}先不弄了`); }
// 東西真的到手：換上新做的、或那件 +1，寫一行動態；回傳那件裝備
function gjApply(h, J){ const g = gearOf(h);
  if (J.t === 'craft' && !gearUp(h, J.it)) { const it = J.it, full = it.slot === 'acc' && !rgFree(h, it);   /* 兩格你都排好要換了、或剩下那格洗鍊還沒選：直接進倉庫 */ if (full) J.full = 1; else J.no = 1; if (!full) (h.gjBad = h.gjBad || {})[J.sl + J.z] = S.day; gqAdd(it, offline ? { nw:1 } : { nw:1, cy:dk() });   /* §E3-倉：做得比身上差就不穿，新的放倉庫（他正拿回來那段不能按） */
    ev('', '打造', `${h.name}在鐵匠鋪做了一件（${ICOL[it.c].n}）的${itemName(h, it)}，${full ? '現在沒有空的格子戴' : '沒有身上的好'}，放進倉庫了${J.loan ? `（先借${h.name} ${fmt(J.loan)}，月底從薪酬扣）` : J.you ? `（事務所出 ${fmt(J.you)}）` : ''}`); if (!offline) say(full ? '戒指你都排好了，這只我先放倉庫' : pickS(GQ_SAY.back())); return it; }
  if (J.t === 'craft') { const it = J.it, sl = J.sl === 'acc' ? rgFree(h, it) : J.sl, old = equipItem(h, it, sl); if (gqBinds(it)) it.bd = [h.gen || S.gen || 1, h.name];   /* §E3-倉：他自己做的當場穿上；金色以上當下綁定；換下來的完整放進倉庫（以前是憑空不見） */ if (old) gqAdd(old, offline ? { old:1 } : { old:1, cy:dk() });
    ev('good', '打造', `${h.name}在鐵匠鋪做了一件（${ICOL[it.c].n}）的${itemName(h, it)}，當場穿上了${it.bd ? '（這件綁定他）' : ''}${old ? '，換下來的放進倉庫' : ''}${J.loan ? `（先借${h.name} ${fmt(J.loan)}，月底從薪酬扣）` : J.you ? `（事務所出 ${fmt(J.you)}）` : ''}`); return it; }   // v22.90（Duet v22.89 第 3 局：借的寫成「事務所出」）
  const it = g[J.sl] || { slot:J.sl === 'acc2' ? 'acc' : J.sl, z:0, c:0, x:[] }; if (fgLv(h, J.sl) >= FORGE_MAX) return null;   // §E3-1：強化的是那一格，付了錢以後裝備被換掉、脫下來都照加；已經滿了才不加
  const nm0 = fgSlN(h, J.sl), f1 = fgSet(h, J.sl, fgLv(h, J.sl) + 1); if (J.sl === 'w') { if (S.g5) S.g5.upg = 0; /* 他自己強化過武器了：不再帶你按（grass5.js） */ } affAdd('chen', 1);
  ev('good', '強化', `${h.name}把${nm0} 強化到 +${f1}${J.loan ? `（先借${h.name} ${fmt(J.loan)}，月底從薪酬扣）` : J.you ? `（事務所出 ${fmt(J.you)}）` : '（自己出的錢）'}`); return it; }
// 走去鐵匠鋪：有空、在村子裡、白天到晚上九點半；先去商店買完再去
const gjOn = h => { if (typeof famRest === 'function' && famRest(h)) return false;   /* §I2-5b 剛從老家回來那週先休息 */ const hr = hourOf(); return !!(h && h.gjob) && !offline && heroMapRaw(h) === 'vil' && !((h.bedDays || 0) > 0) && !sleeping() && hr >= 8 && hr < (h.gjob.at != null && h.gjob.atD === dk() ? 23 : 21.5) && !errCall(h) && !errOn(h) && (lzFree(h) || (['idle', 'home', 'rest'].includes(h.act) && !h.dayOut)); };
const gjAt = h => gjOn(h) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && !V.st && !V.pk && !V.exiting && (V.t || 0) === (VT.smith || 0) && Math.abs(V.x - VD.smith) < 4;
const GJ_HIT = 1500, GJ_DONE = 6600, GJ_END = 9600;   // 走到門口後（畫面上的毫秒，時間停住時不算）：交給鐵匠 → 敲三下 → 拿到、舉起來高興一下 → 走。用毫秒不用遊戲時數，因為放慢後半小時也只有一兩秒，看不清楚
function gjTick(h, hr){ const J = h && h.gjob; if (!J) return;
  if ((h.act === 'visit' || !offline && (h.act === 'bed' || h.bedDays > 0)) && !J.ok) { J.wk = dk(); J.at = null; return; }   // §I2-5c（方絢 12/23「修」）：人在老家、躺在診所，說好的那件先放著，回來再自己走去鐵匠鋪
  if (J.ok && (offline || !gjAt(h))) { h.gjob = null; return; }   // 已經做好了（舉起來高興那段被打斷、或存檔後離線）：只收掉，不再做一次（檢查員 12/20）
  if (offline || ((J.wk != null ? dk() - J.wk >= 2 : S.day - J.day >= 1) && heroMapRaw(h) === 'vil' && !gjOn(h))) { h.gjob = null; const r = gjPay(h, J); if (r === true) gjApply(h, J); else gjNo(h, J, r); return; }   // 離線、拖了一週都沒空去：直接做好（不讓東西不見）   // v22.47（試跑 v22.46）：原本拿「月」比 7，等於拖 7 個月；改成記下週數、隔週就算（舊存檔沒有週數的，隔月就算）
  if (!gjAt(h)) { if (J.ok) h.gjob = null; else J.at = null; return; }   // 拿到了就走；還沒做好就被叫走，下次再從頭交給老陳
  const now = performance.now(); if (J.at == null || J.atD !== dk()) { if (!J.ok) { const r = gjPay(h, J); if (r !== true) { h.gjob = null; gjNo(h, J, r); renderAll(); return; } }   // 檢查員 12/20：交給鐵匠之前先付，付不出來就不開始敲
    J.at = 0; J.atD = dk(); J.lh = hr; J.ln = now; }
  if (hr !== J.lh) J.at += Math.min(120, now - (J.ln || now)); J.lh = hr; J.ln = now; const p = J.at;   // 時鐘有在走才算（問問題、看選單時停住）
  if (!J.ok && p >= GJ_DONE) { J.ok = 1; const it = gjApply(h, J); J.c = it ? it.c : 0; J.f = fgLv(h, J.sl);
    if (it) { const k = 'gj|' + icKey(h, J.sl) + '|' + topAb(it) + '|' + clamp(it.z, 0, 6) + (it.set != null ? '|s' + it.set : ''); if (ART.ui && !ART.ui[k]) ART.ui[k] = [16, 16, itURL(h, J.sl, it)];
      const FX = [{ ic:k, t:J.t === 'craft' ? ICOL[it.c].n : `+${J.f}` }]; if (J.his) FX.push({ ic:'金幣', t:`-${fmt(J.his)}`, bad:1 }); buyFx(FX); }
    renderAll(); }
  if (J.ok && p >= GJ_END) h.gjob = null; }
const gjTxt = h => { const J = h.gjob, n = SLOT_N[J.sl] || '裝備', s0 = typeof npc === 'function' && npc('chen'), sm = s0 && s0.alive ? s0.name : '鐵匠'; return !gjAt(h) ? (J.t === 'craft' ? `走去鐵匠鋪做新的${n}` : `走去鐵匠鋪強化${n}`) : J.ok ? (J.full ? `新的${n}先放倉庫` : J.no ? `新的${n}沒有比較好` : J.t === 'craft' ? `拿到新的${n}了` : `${n}強化好了`) : (J.t === 'craft' ? `在鐵匠鋪看${sm}打${n}` : `在鐵匠鋪看${sm}強化${n}`); };
function heroGear(h, spare){ if (h.gw && h.gw > S.day) return; if (h.act === 'bed' || h.bedDays > 0) return;   /* 躺在診所：好了再說 */ if (typeof t1Safe === 'function' && t1Safe()) return;   /* v23.06（第一階段檢查第 9 條）：選「不用教」的也照保護期，前兩個月不來問；v22.70：新手 2 個月都不來問；v22.58：新手第一個月不來問做裝備（第 3 週教你打造） */ if (h.gjob) return;   /* v22.24：上一件還沒去鐵匠鋪拿，先不想下一件 */   // 問過了，等這一題結束
  const m = { cert:1.5, slash:1.5, health:2, filial:2.5, seiko:3, etf:4, shop:3 }[h.goal] || 2;
  const w = gearWantOf(h, spare, m); if (!w) return;
  if (spare() >= w.p * m) { gearDo(h, w, w.p, 0); return; }   // 12/20：他自己想換、錢夠＝自己全出，不來問你（你不在時也一樣）
  if (offline) return;
  if (h.gwW != null && dk() - h.gwW < WK) return;   // 一個月最多問一次（12/22 第二階段重跑：兩個半月問了 7 次）
  if ((h.wallet || 0) >= w.p * .2 && chance(.15)) { h.gw = S.day + 2; h.gwW = dk();   // 錢不夠（或要動到存的錢）才來問你
    const tg = saveTarget(h), has = (h.wallet || 0) >= w.p, why = !has ? `……可是我自己錢包裡只有 ${fmt(Math.round(h.wallet || 0))}\u00a0金，不夠` : tg && tg.k !== 'yard' ? `。錢是有，可是我在存${/金$/.test(tg.n) ? tg.n : tg.n + '的錢'}，不太想動……` : '。錢是有，可是付了就沒剩多少了……';
    ask('gearw2', `我想${w.n}，要 ${fmt(w.p)}\u00a0金${why}`, [`事務所幫你出（${fmt(w.p)} 金）`, '先借你，從薪酬扣', '再存一陣子'], { w }); }
}
// 他要去鐵匠鋪、但人不在村子裡（或在忙）：講一聲回來再去，免得你以為錢付了東西沒來
const gjLater = h => !h.gjob ? '' : heroMapRaw(h) !== 'vil' ? '等我回村子就去鐵匠鋪' : !gjOn(h) ? '等我有空就去鐵匠鋪' : '';
QH.gearw = function(i, d){ const h = H(); h.gw = 0;   // 舊存檔還開著的那題（12/20 起不再問）：選第一個＝事務所全出，其他沒說不要就他自己全出
  if (i === 2) { say('好吧，先不換'); return; }
  if (i === 0 && S.gold >= d.w.p) { if (gearDo(h, d.w, 0, d.w.p)) say('謝謝老闆！' + gjLater(h)); return; }
  if ((h.wallet || 0) >= d.w.p) { if (gearDo(h, d.w, d.w.p, 0)) say('那我自己出吧'); } else say('那我先不換了'); };
QH.gearw2 = function(i, d){ const h = H(); h.gw = 0; const p = d.w.p;
  if (i === 0) { if (S.gold < p) { say('事務所也沒錢……那我再存存看'); return; } if (gearDo(h, d.w, 0, p)) { adj('trust', 3); adj('mood', 4); say(pickS(['老闆你最好了！', '我會好好用的！']) + gjLater(h)); keep('gear', 1); } }
  else if (i === 1) { if (S.gold < p) { say('事務所也沒錢……那我再存存看'); return; } { const r = gearDo(h, d.w, 0, p); if (!r) return; const debt = p;   /* v22.86（開發者 12/20「玩家會混亂」）：借多少就還多少，不再只還七成 */ if (r === 'job') h.gjob.loan = debt; else h.payback = (h.payback || 0) + debt; adj('trust', 1); say(`好，月底從我的薪酬扣 ${fmt(debt)} 金還你${gjLater(h) ? '。' + gjLater(h) : ''}`); } }
  else if (i === 2) { adj('mood', -3); say('嗯……我再存一陣子'); }
};
QH.rentHelp = function(i, d){ const h = H();
  if (i === 0) { if (S.gold < d.p) { say('事務所也沒錢了啊……沒關係'); return; } S.gold -= d.p; finAdd('other', -d.p); h.home = d.from; adj('trust', 3); adj('mood', 5); say('謝謝老闆……下個月我會付得出來的'); }
  else if (i === 2) { adj('mood', -2); }
};
// ---------- 帳本（錢-4 甲） ----------
const WL_N = { hunt:'打怪撿的錢', case:'勇者薪酬', farm:'種田工錢', side:'外快', allow:'零用錢', rent:'房租', home:'家裡開銷', lost:'被騙、被搶', gear:'裝備、強化', pot:'藥水', hobby:'嗜好', big:'人生大事', kid:'孩子', other:'其他' };
const WL_ORD = ['hunt', 'case', 'farm', 'side', 'allow', 'other', 'rent', 'home', 'gear', 'pot', 'hobby', 'big', 'lost'];
function wlS(h){ if (!h.wl || h.wl.d !== S.day) { h.wl = { d:S.day, s:Math.round(h.wallet || 0), r:{}, n:{} }; } return h.wl; }
function wlAdd(h, k, v, note, hush){   /* hush：別處已經寫了一行，紀錄不再寫「花了…」 */  if (!h || !v) return; if (offline && v < 0) { const o = S.offSp = S.offSp || {}; o[k] = (o[k] || 0) - Math.round(v); } if (offline && v > 0) { const o = S.offIn = S.offIn || {}; o[k] = (o[k] || 0) + Math.round(v); }   /* 開發者 12/15 甲：進來的也記，離線卡照實寫 */   /* v21.42：離線時他花在哪，離線卡要寫 */ const w = wlS(h); w.r[k] = (w.r[k] || 0) + Math.round(v); if (note) w.n[k] = note;
  if (!offline && !hush && v <= -50 && WL_SAY[k] && typeof sysSee === 'function') sysSee(`${h.name}${WL_SAY[k]} ${fmt(-Math.round(v))} 金`); }   // §錢-2 v23.04（方絢 12/21「改，但用字要簡約」，Duet v23.03 第 3 局：他錢包兩三天少一大筆，不知道花去哪）：錢包一次少 50 以上，紀錄寫一行
const WL_SAY = { rent:'付房租', gear:'買裝備', hobby:'花在嗜好', other:'花了', big:'辦大事花了', kid:'給孩子' };
// 89-9：藥水瓶數跟錢一樣，這個月買的都加起來（原本只寫最後一次買幾瓶）
function wlPot(h, g, n){ const w = wlS(h); w.pn = (w.pn || 0) + n; wlAdd(h, 'pot', -g, `${w.pn} 瓶`); }
function wlNote(h, k, note){ const w = wlS(h); w.n[k] = note; if (!(k in w.r)) w.r[k] = 0; }
function wlClose(h){ if (!h || !h.wl) return; h.wlP = { ...h.wl, e:Math.round(h.wallet || 0) }; h.wl = null; wlS(h); }
// 一個月的列：記到的照分類，對不上的差額算「其他」（吃喝、坐車、送禮、撿到的…）
function wlRows(w, e){ const r = { ...w.r }, sum = Object.values(r).reduce((a, v) => a + v, 0), o = Math.round(e - w.s - sum); if (o) r.other = (r.other || 0) + o;
  return WL_ORD.filter(k => k in r && (r[k] || k === 'rent')).map(k => [WL_N[k], k === 'other' ? (w.n.scam && r[k] < 0 ? `含被騙走的 ${fmt(w.n.scam)} 金` : r[k] > 0 ? '撿到的、別人給的…' : '吃喝、坐車、送禮…') : (w.n[k] || ''), r[k]]); }
// 帳目表（勇者帳本、事務所月報共用）
function lgTable(t, s, rows, e, endN){ const I = rows.filter(r => !r[3] && r[2] > 0).reduce((a, r) => a + r[2], 0), O = rows.filter(r => !r[3] && r[2] < 0).reduce((a, r) => a + r[2], 0);   // r[3]＝明細（掛在上一行底下，不算進合計）
  return `<div class="lgt"><h4><span>${t}</span><span>月初有 ${gIC(fmt(Math.round(s)))}</span></h4><table><tr><th>項目</th><th>收入</th><th>支出</th></tr>
    ${rows.map(([n, d, v, sub]) => sub ? `<tr class="lgsub"><td>${n}</td><td class="in">${v > 0 ? '+' + fmt(Math.round(v)) : ''}</td><td class="out">${v < 0 ? fmt(Math.round(v)) : ''}</td></tr>` : `<tr><td>${n}${d ? ` <small>${esc(d)}</small>` : ''}</td><td class="in">${v > 0 ? '+' + fmt(Math.round(v)) : ''}</td><td class="out">${v < 0 ? fmt(Math.round(v)) : v === 0 ? '<small>0</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="mu">還沒有</td></tr>'}
    <tr class="sum"><td>合計</td><td class="in">+${fmt(Math.round(I))}</td><td class="out">${fmt(Math.round(O))}</td></tr>
    <tr class="end"><td>${endN || '月底剩'}</td><td colspan="2">${gIC(fmt(Math.round(e)))}</td></tr></table></div>`; }
const MONTH_T = m => `${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][m]} ${m + 1} 月`;
let WL_TAB = 0;
function wlView(h){ const cur = WL_TAB === 0 || !h.wlP, w = cur ? wlS(h) : h.wlP, e = cur ? (h.wallet || 0) : w.e;
  const L = homeOf(h), tg = typeof saveTarget === 'function' ? saveTarget(h) : null, o = hobOf(h), hk = hobKs(h);
  const Z = z => `<span class="zz">${[0, 1, 2, 3, 4].map(i => `<i class="${i < z ? 'on' : ''}"></i>`).join('')}</span>`;
  const tabs = `<div class="tb1"><button class="${cur ? 'on' : ''}" data-wl="t0">這個月</button><button class="${!cur ? 'on' : ''}" data-wl="t1" ${h.wlP ? '' : 'disabled'}>上個月</button></div>`;
  return `${tabs}<div class="pb ns ofc mnc0 lgw">${lgTable(`${MONTH_T(w.d % 12)}的帳`, w.s, wlRows(w, e), e, cur ? '現在有' : '月底剩')}</div>
  <div class="pb ns ofc mnc0 lgw"><div class="lgt"><table class="t2"><tr><th colspan="3">${esc(H().name)}的生活</th></tr>
    <tr><td>住的地方</td><td>${L.n} ${Z(L.z)}</td><td>${h.house ? '' : '<button class="lgb" data-wl="home">換 ›</button>'}</td></tr>
    <tr><td>在存的錢</td><td>${tg ? `<span class="lbar"><i style="width:${Math.min(100, (h.wallet || 0) / tg.t * 100)}%"></i></span>${esc(tg.n)}` : '<small>沒有在存</small>'}</td><td>${tg ? `${gIC(fmt(Math.min(h.wallet || 0, tg.t)))}<small> / ${fmt(tg.t)}</small>` : ''}</td></tr>
    ${hk.map((k, i) => `<tr><td>${i ? '' : '嗜好'}</td><td>${HOBBY[k][0]}</td><td>${o[k]} ${HOBBY[k][1]}</td></tr>`).join('')}
  </table></div></div>`; }
function wlPop(){ const h = H(); if (!h) return; openPop(wlView(h), `${h.name}的帳本`, '金幣'); const ok = $('popOk'); if (ok) ok.remove();
  $('mBox').querySelectorAll('[data-wl]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.wl;
    if (k === 't0' || k === 't1') { WL_TAB = k === 't1' ? 1 : 0; wlPop(); } else if (k === 'home') homePop(); }); }
function homePop(){ const h = H(), cur = homeK(h), Z = z => `<span class="zz">${[0, 1, 2, 3, 4].map(i => `<i class="${i < z ? 'on' : ''}"></i>`).join('')}</span>`;
  openPop(`<div class="pb ns ofc mnc0 lgw"><div class="lgt"><table class="t3"><tr><th>住處</th><th>睡得</th><th>每月</th></tr>
    ${HOMES.map(x => `<tr class="${x.k === cur ? 'cur' : ''}${x.k !== 'own' && x.k !== cur && !h.house ? ' pk' : ''}" data-hm="${x.k}"><td><b>${x.n}</b>${x.k === cur ? '<span class="tag">現在</span>' : ''}<br><small>${x.d}</small></td><td>${Z(x.z)}</td><td>${x.k === 'own' ? (h.house ? '' : '<small>先存錢買</small>') : x.p ? gIC(x.p) : '不用錢'}</td></tr>`).join('')}
  </table></div></div><p class="mu lgp">住越好，體力回得越多、心情好一點。他自己挑；點一個可以建議他搬（聽不聽看信任）</p>`, '換住處', '休息');
  const ok = $('popOk'); if (ok) ok.remove();
  $('mBox').querySelectorAll('tr.pk').forEach(r => r.onclick = e => { e.stopPropagation(); homeAdvise(r.dataset.hm); }); }
