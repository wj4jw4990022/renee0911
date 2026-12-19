// §G4 §錢-1 §錢-2 §錢-3 §錢-4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v21.21 勇者自己的錢（規格樹 G4 錢-1～錢-4，開發者 12/10）
// 錢-1 甲：工作要用的事務所出、他自己的他出；錢-2：換裝備強化兩邊分、自己的藥水、房租住處、嗜好、存大錢
// 錢-3 全甲：錢不夠來問你、你叫他換看個性、付不出房租搬便宜的；錢-4 甲：錢包點進去「他的帳本」（帳目表）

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
function homeMove(h, k, why){ const a = homeOf(h), b = HOMES[homeI(k)]; if (!b || a.k === b.k) return; h.home = k; h.homeD = S.day;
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
function allowTick(h){ if (!S.allowAuto || !h || ['dead', 'retired', 'left'].includes(h.act)) return; if (S.gold < ALLOW_M + 100) { if (!offline) say(pickS(['這個月的零用錢……沒關係，我知道事務所最近比較緊', '零用錢先不用啦，你留著周轉'])); return; }
  const low = h.wallet < 150; S.gold -= ALLOW_M; finAdd('care', -ALLOW_M); h.wallet += ALLOW_M; if (typeof wlAdd === 'function') wlAdd(h, 'allow', ALLOW_M, '事務所給的'); adj('mood', 2); if (S.day % 3 === 0) adj('trust', 1);
  if (!offline) say(low ? pickS(['零用錢收到了。剛好，這個月有點緊', '謝謝老闆，這筆來得正好', '收到了……每次都在我快沒錢的時候']) : pickS(['這個月的零用錢收到了，謝啦', '零用錢收到～我存一半起來', '收到了。你每個月都記得耶', '謝啦老闆，晚上加菜'])); }
function rentPay(h){ if (typeof keepEcho === 'function') keepEcho('money');
  if (!h.home && !h.house) h.home = (h.wallet || 0) >= 360 ? 'single' : 'dorm';   // v21.23：還沒選過住處的照錢包挑（新簽的勇者錢包只有幾十金，原本一來就付不出單人房、搬去馬廄）
  if (h.born != null && S.day - h.born < 1) return;   // 剛簽約的第一個月不收房租
  let L = homeOf(h);
  if (h.homeGift != null && S.day < h.homeGift) { wlNote(h, 'rent', L.n + '（事務所付）'); const N0 = L; adj('sta', N0.sta); adj('mood', N0.mood); adj('stress', N0.str); return; }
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
  if (h.homeBack && !h.house) { const b = HOMES[homeI(h.homeBack)]; if (!b || homeI(N.k) >= homeI(h.homeBack)) h.homeBack = null; else if ((h.wallet || 0) >= b.p * 3) { h.homeBack = null; homeMove(h, b.k, '錢夠了，搬回去'); return; } }
  // 錢夠了、想住好一點就自己搬（一個月最多搬一次）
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
  else say(pickS(['我住這裡就好啦', '……我再想想', '搬家很麻煩欸']));
  closeMission(); renderAll(); save(); }

// ---------- 嗜好 ----------
const HOBBY = { sword:['收集刀劍', '把', 120], novel:['冒險小說', '本', 30], fish:['釣具', '組', 60], cloth:['漂亮衣服', '件', 80],
  wine:['好酒', '瓶', 50], plant:['盆栽', '盆', 25], lute:['樂器', '把', 150], charm:['護身符', '個', 40] };
const HOB_T = { brave:['sword', 'wine'], careful:['charm', 'plant'], proud:['cloth', 'sword'], rash:['wine', 'fish'], hot:['wine', 'sword'], calm:['fish', 'novel'], curious:['novel', 'lute'], loyal:['plant', 'charm'] };
function hobOf(h){ if (!h.hob) { const L = HOB_T[h.trait] || ['novel', 'fish']; h.hob = { [L[0]]:0 }; if (chance(.6)) h.hob[L[1]] = 0; } return h.hob; }
const hobKs = h => Object.keys(hobOf(h)).filter(k => k !== 'wine' || !youth(h));   // v21.74：少年不買酒
function hobPick(h, spare){ let ks = hobKs(h); if (!ks.length) ks = (HOB_T[h.trait] || ['novel']).filter(k => k !== 'wine'); if (!ks.length) return null;
  if (!chance(h.goal === 'seiko' ? .5 : h.goal === 'etf' ? .1 : .3)) return null;
  const k = pick(ks), p = Math.round(HOBBY[k][2] * (1 + h.lv / 20)); return spare() < p * 2 ? null : { k, p }; }
function hobPay(h, b){ const o = hobOf(h), [n, u] = HOBBY[b.k];
  h.wallet -= b.p; o[b.k] = (o[b.k] || 0) + 1; wlAdd(h, 'hobby', -b.p, `${b.k === 'sword' ? '刀劍' : n}×1`); adj('mood', 3); adj('stress', -3);
  const hb = h.buys = h.buys || []; hb.push({ d:S.day, t:`買了${b.k === 'sword' ? '刀劍' : n}，現在有 ${o[b.k]} ${u}（${fmt(b.p)} 金）`, k:'嗜好' }); if (hb.length > 30) hb.shift(); }
function hobBuy(h, spare){ const b = hobPick(h, spare); if (!b) return false; hobPay(h, b); return true; }   // 離線用

// ---------- v21.73 下班走去商店買東西（開發者 12/13） ----------
// 藥水：想帶幾瓶看人生目標，錢要留一點才買（規則跟原本一樣，從 sim.js heroShop 搬來）
function potWant(h){ const W = ({ cert:[10, 8, 8], health:[10, 8, 6], seiko:[4, 3, 3] }[h.goal] || [8, 6, 5]).slice(), e = h.goal === 'etf', L = []; let w = h.wallet || 0;
  if (S.otWk && S.otWk.some(k => k >= dk() && k <= dk() + 2)) W[1] += 3;   // v22.42：這兩三週有勾加班，體力藥水多帶 3 瓶
  const f = (k, nm, want, pr, mul) => { let n = 0; want = Math.min(POT_MAX, want); while ((h[k] || 0) + n < want && w >= pr * mul) { w -= pr; n++; } if (n) L.push({ k, nm, n, g:n * pr }); };
  f('pots', '血量藥水', W[0], potP(), e ? 3 : 1.5); f('staPots', '體力藥水', W[1], staPotP(), e ? 3 : 2);
  if (typeof skMinCost !== 'function' || skMinCost(h)) f('mpPots', '魔力藥水', W[2], mpPotP(), e ? 4 : 3);   // 沒有要魔力的技能就不買
  return { L, W, n:L.reduce((a, x) => a + x.n, 0), g:L.reduce((a, x) => a + x.g, 0) }; }
function potTake(h, P){ if (!P.n) return; P.L.forEach(x => { h[x.k] = (h[x.k] || 0) + x.n; }); h.wallet -= P.g; wlAdd(h, 'pot', -P.g, `${P.n} 瓶`);
  const hb = h.buys = h.buys || []; hb.push({ d:S.day, t:`買了 ${P.n} 瓶藥水（${fmt(P.g)} 金）`, k:'自己買藥' }); if (hb.length > 30) hb.shift(); }
const potTxt = P => P.L.map(x => ` ${x.n} 瓶${x.nm}`).join('、');
const errNeed = (h, P) => P.n >= 3 || (P.n > 0 && ((h.pots || 0) <= Math.min(3, P.W[0] / 2) || (h.staPots || 0) <= Math.min(2, P.W[1] / 2)));   // 少一兩瓶不特地跑一趟，快見底才去
const errDay = h => h && h.err && h.err.day === dk() ? h.err : null;
const errOn = h => { const E = errDay(h); return !offline && !!E && !E.done && lzFree(h); };   // 正在去商店、在商店買
const errGot = h => { const E = errDay(h); return !!(E && E.got); };
const errAt = h => errOn(h) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && !V.st && !V.pk && !V.exiting && (V.t || 0) === (VT.shop || 0) && Math.abs(V.x - VD.shop) < 4;
const errCall = h => !!(lzBoss(h) || (h.lzWant && h.lzWant.day === dk() && h.lzWant.k !== 'shop'));   // 你約他、叫他去做別的：這趟不去了，先聽你的
let ERR_H = null;   // 幾點走到店門口的（只在這次開著的頁面裡）
// 回傳 true＝他還在買東西，晚上要做的事先等一下
function errTick(h, hr){ if (offline) return false; let E = errDay(h);
  if (!E) { if (hr < 17.5 || hr >= 20 || (S.lz && S.lz.day === dk()) || !lzFree(h) || errCall(h) || (h.mission && nightJob(h.mission))) return false;
    const P = potWant(h), tg = saveTarget(h), hb = hobPick(h, () => (h.wallet || 0) - P.g - (tg ? Math.min(h.wallet || 0, tg.t) : 0)); ERR_H = null;
    if (!errNeed(h, P) && !hb) { h.err = { day:dk(), done:1, no:1 }; return false; }
    h.err = { day:dk(), hb }; return true; }
  if (E.done) return false;
  if (!lzFree(h) || errCall(h) || hr >= 21.5) { E.done = 1; E.end = hr; return false; }   // 臨時有別的事：這趟不去了
  if (E.got) { if (errAt(h) && hr - E.got < .25) return true; E.done = 1; E.end = hr; return false; }   // 買完提著紙袋站一下再走；中途被叫走就不再走回來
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
const GEAR_HIS = .7, GEAR_YOU = .3;
function gearWantOf(h, spare, m){ const g = gearOf(h), sm = typeof npc === 'function' ? npc('chen') : null; if (sm && !sm.alive) return null;
  // 先看能不能做一件新的（原本 heroCraft）
  for (let z = Math.min(6, topZ()); z >= 0; z--) { if (h.lv < ZLV[z]) continue;
    for (const sl of CRAFT_SLOTS.filter(s => s !== 'sub' || subOf(h))) { const cur = g[sl]; if (cur && (cur.z >= z || cur.set != null)) continue;   /* v22.04：套裝件他不會自己換 */ const R = rcpOf(sl, z);
      if (R.list.every(x => isBody(x.k) || haveOf(x.k) >= x.n)) return { t:'craft', sl, z, p:R.gold + bodyBuy(R).reduce((a, x) => a + x.g, 0), n:`做一件新的${SLOT_N[sl] || '裝備'}` }; } }   // v21.22：缺本體可以跟鐵匠鋪買
  // 再看強化（原本 heroForge）
  const L = ['w', 'body', 'head', 'hand', 'foot', 'acc', 'acc2', 'sub'].filter(sl => g[sl] && g[sl].set == null && (g[sl].f || 0) < 10)   /* v22.04：套裝件他不出錢強化 */
    .sort((a, b) => (g[a].f || 0) + (a === 'w' ? -.5 : 0) - ((g[b].f || 0) + (b === 'w' ? -.5 : 0)));
  for (const sl of L) { const it = g[sl]; if (fgJump(it.f || 0) || forgeLack(forgeNeed(it))) continue;   /* v22.53：跳階留給你 */ return { t:'forge', sl, p:forgeP(it), n:`把${itemName(h, it)}再強化一級` }; }
  return null; }
// v22.24（開發者 12/16「繼續，不用草圖」）：你在的時候，他自己做裝備、強化改成真的走去鐵匠鋪：錢和素材當下付掉，東西等他走到鐵匠鋪、鐵匠敲三下才拿到（map.js gjShow 畫）；離線照舊一下就好
function gearDo(h, w, his, you){ const g = gearOf(h), live = !offline && h === H() && !h.gjob;
  if (w.t === 'craft') { if (g[w.sl] && g[w.sl].set != null) return false; const R = rcpOf(w.sl, w.z);   /* v22.04：問完到真的做之間換上了套裝件，就不做 */ if (!R.list.every(x => isBody(x.k) || haveOf(x.k) >= x.n)) return false; bodyBuy(R).forEach(x => { shelf()[x.k] = (shelf()[x.k] || 0) + x.n; });
    R.list.forEach(x => { if (x.k[0] === 'p' || x.k[0] === 'l') shelf()[x.k] -= x.n; else matTake(x.k, x.n); });
    const c = wpick(smLvRow(RAR.none)), it = mkItem(h, w.sl, w.z, c), J = { day:S.day, wk:dk(), t:'craft', sl:w.sl, it, his, you };
    if (live) h.gjob = J; else gjApply(h, J); }
  else { const it = g[w.sl]; if (!it || (it.f || 0) >= FORGE_MAX || forgeLack(forgeNeed(it))) return false;
    forgeNeed(it).forEach(x => matTake(x.k, x.n)); const J = { day:S.day, wk:dk(), t:'forge', sl:w.sl, his, you };
    if (live) h.gjob = J; else gjApply(h, J); }
  if (his) { h.wallet -= his; wlAdd(h, 'gear', -his, w.t === 'craft' ? '做新裝備' : '強化'); }
  if (you) { S.gold -= you; finAdd('smith', -you); }
  return true; }
// 東西真的到手：換上新做的、或那件 +1，寫一行動態；回傳那件裝備
function gjApply(h, J){ const g = gearOf(h);
  if (J.t === 'craft') { const it = J.it, sl = J.sl === 'acc' ? slotFor(h, it) : J.sl; if (typeof fgMove === 'function') fgMove(h, it, sl); equipItem(h, it, sl);   // v22.53：舊的 +幾 搬過去
    ev('good', '打造', `${h.name}在鐵匠鋪做了一件（${ICOL[it.c].n}）的${itemName(h, it)}${J.you ? `（事務所出 ${fmt(J.you)}）` : ''}`); return it; }
  const it = g[J.sl]; if (!it || (it.f || 0) >= FORGE_MAX) return null;   // 等他走過去的時候那件被換掉、已經滿了：素材和錢已經付了，就不再加
  const nm0 = itemName(h, it); it.f = (it.f || 0) + 1; if (J.sl === 'w') h.wf = it.f; if (J.sl === 'body') h.af = it.f; affAdd('chen', 1);
  ev('good', '強化', `${h.name}把${nm0} 強化到 +${it.f}${J.you ? `（事務所出 ${fmt(J.you)}）` : '（自己出的錢）'}`); return it; }
// 走去鐵匠鋪：有空、在村子裡、白天到晚上九點半；先去商店買完再去
const gjOn = h => { const hr = hourOf(); return !!(h && h.gjob) && !offline && heroMapRaw(h) === 'vil' && !h.jailed && !((h.bedDays || 0) > 0) && !sleeping() && hr >= 8 && hr < (h.gjob.at != null && h.gjob.atD === dk() ? 23 : 21.5) && !errCall(h) && !errOn(h) && (lzFree(h) || (['idle', 'home', 'rest'].includes(h.act) && !h.dayOut)); };
const gjAt = h => gjOn(h) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && !V.st && !V.pk && !V.exiting && (V.t || 0) === (VT.smith || 0) && Math.abs(V.x - VD.smith) < 4;
const GJ_HIT = 1500, GJ_DONE = 6600, GJ_END = 9600;   // 走到門口後（畫面上的毫秒，時間停住時不算）：交給鐵匠 → 敲三下 → 拿到、舉起來高興一下 → 走。用毫秒不用遊戲時數，因為放慢後半小時也只有一兩秒，看不清楚
function gjTick(h, hr){ const J = h && h.gjob; if (!J) return;
  if (offline || ((J.wk != null ? dk() - J.wk >= 2 : S.day - J.day >= 1) && heroMapRaw(h) === 'vil' && !gjOn(h))) { h.gjob = null; gjApply(h, J); return; }   // 離線、拖了一週都沒空去：直接做好（不讓東西不見）   // v22.47（試跑 v22.46）：原本拿「月」比 7，等於拖 7 個月；改成記下週數、隔週就算（舊存檔沒有週數的，隔月就算）
  if (!gjAt(h)) { if (J.ok) h.gjob = null; else J.at = null; return; }   // 拿到了就走；還沒做好就被叫走，下次再從頭交給老陳
  const now = performance.now(); if (J.at == null || J.atD !== dk()) { J.at = 0; J.atD = dk(); J.lh = hr; J.ln = now; }
  if (hr !== J.lh) J.at += Math.min(120, now - (J.ln || now)); J.lh = hr; J.ln = now; const p = J.at;   // 時鐘有在走才算（問問題、看選單時停住）
  if (!J.ok && p >= GJ_DONE) { J.ok = 1; const it = gjApply(h, J); J.c = it ? it.c : 0; J.f = it ? it.f || 0 : 0;
    if (it) { const k = 'gj|' + icKey(h, J.sl) + '|' + topAb(it) + '|' + clamp(it.z, 0, 6); if (ART.ui && !ART.ui[k]) ART.ui[k] = [16, 16, gearURL(icKey(h, J.sl), topAb(it), clamp(it.z, 0, 6))];
      const FX = [{ ic:k, t:J.t === 'craft' ? ICOL[it.c].n : `+${it.f}` }]; if (J.his) FX.push({ ic:'金幣', t:`-${fmt(J.his)}`, bad:1 }); buyFx(FX); }
    renderAll(); }
  if (J.ok && p >= GJ_END) h.gjob = null; }
const gjTxt = h => { const J = h.gjob, n = SLOT_N[J.sl] || '裝備', s0 = typeof npc === 'function' && npc('chen'), sm = s0 && s0.alive ? s0.name : '鐵匠'; return !gjAt(h) ? (J.t === 'craft' ? `走去鐵匠鋪做新的${n}` : `走去鐵匠鋪強化${n}`) : J.ok ? (J.t === 'craft' ? `拿到新的${n}了` : `${n}強化好了`) : (J.t === 'craft' ? `在鐵匠鋪看${sm}打${n}` : `在鐵匠鋪看${sm}強化${n}`); };
function heroGear(h, spare){ if (h.gw && h.gw > S.day) return; if (typeof tNew === 'function' && tNew()) return;   /* v22.70：新手 2 個月都不來問；v22.58：新手第一個月不來問做裝備（第 3 週教你打造） */ if (h.gjob) return;   /* v22.24：上一件還沒去鐵匠鋪拿，先不想下一件 */   // 問過了，等這一題結束
  const m = { cert:1.5, slash:1.5, health:2, filial:2.5, seiko:3, etf:4, shop:3 }[h.goal] || 2;
  const w = gearWantOf(h, spare, m); if (!w) return; const his = Math.round(w.p * GEAR_HIS), you = w.p - his;
  if (offline) { if (spare() >= w.p * m) gearDo(h, w, w.p, 0); return; }   // 你不在：照舊自己全出
  if (spare() >= his * m) { h.gw = S.day + 2; ask('gearw', `老闆，我想${w.n}，要 ${fmt(w.p)}\u00a0金。我出七成，剩下 ${fmt(you)} 事務所可以幫忙嗎？`, ['好，三成事務所出', '你自己全出', '先不要換'], { w, his, you }); }
  else if ((h.wallet || 0) >= w.p * .2 && chance(.15)) { h.gw = S.day + 2;   // 12/15 開發者選「改說實話」：錢包付得起他那七成就不說錢不夠
    const tg = saveTarget(h), has = (h.wallet || 0) >= his, why = !has ? `……可是我自己錢包裡只有 ${fmt(Math.round(h.wallet || 0))}\u00a0金，不夠` : tg ? `。錢是有，可是我在存${/金$/.test(tg.n) ? tg.n : tg.n + '的錢'}，不太想動……` : '。錢是有，可是付了就沒剩多少了……';
    ask('gearw2', `我想${w.n}，要 ${fmt(w.p)}\u00a0金${why}`, [`事務所幫你出（${fmt(w.p)} 金）`, '先借你，從薪酬扣', '再存一陣子'], { w }); }
}
QH.gearw = function(i, d){ const h = H(); h.gw = 0;
  if (i === 0) { if (S.gold < d.you) { if ((h.wallet || 0) >= d.w.p && gearDo(h, d.w, d.w.p, 0)) { adj('trust', -1); adj('mood', -3); say('……事務所也沒錢了啊。算了，我自己全出'); } else say('……事務所也沒錢了啊，那我再等等'); return; }   /* v21.26（錢-5 甲）：事務所沒錢、他錢夠 → 唸一句自己全出 */ if (gearDo(h, d.w, Math.min(d.his, h.wallet || 0), d.you)) { adj('trust', 1); say(pickS(['謝謝老闆！', '有你出一點，我輕鬆多了'])); } }
  else if (i === 1) { if ((h.wallet || 0) >= d.w.p && gearDo(h, d.w, d.w.p, 0)) { adj('mood', -3); say('……好吧，我自己出'); keep('gear', 0); } else { adj('mood', -5); say('那我先不換了'); } }
  else if (i === 2) { adj('mood', -3); say('好吧，先不換'); }
  else if ((h.wallet || 0) >= d.w.p) gearDo(h, d.w, d.w.p, 0);   // 你沒回：錢夠就自己全出
};
QH.gearw2 = function(i, d){ const h = H(); h.gw = 0; const p = d.w.p;
  if (i === 0) { if (S.gold < p) { say('事務所也沒錢……那我再存存看'); return; } if (gearDo(h, d.w, 0, p)) { adj('trust', 3); adj('mood', 4); say(pickS(['老闆你最好了！', '我會好好用的！'])); keep('gear', 1); } }
  else if (i === 1) { if (S.gold < p) { say('事務所也沒錢……那我再存存看'); return; } if (gearDo(h, d.w, 0, p)) { const debt = p;   /* v22.86（開發者 12/20「玩家會混亂」）：借多少就還多少，不再只還七成 */ h.payback = (h.payback || 0) + debt; adj('trust', 1); say(`好，月底從我的薪酬扣 ${fmt(debt)} 金還你`); } }
  else if (i === 2) { adj('mood', -3); say('嗯……我再存一陣子'); }
};
QH.rentHelp = function(i, d){ const h = H();
  if (i === 0) { if (S.gold < d.p) { say('事務所也沒錢了啊……沒關係'); return; } S.gold -= d.p; finAdd('other', -d.p); h.home = d.from; adj('trust', 3); adj('mood', 5); say('謝謝老闆……下個月我會付得出來的'); }
  else if (i === 2) { adj('mood', -2); }
};
// 你叫他換（鐵匠頁你按的）：他出三成；小氣、愛存錢或沒錢的不出（錢-3-2 甲）
function heroPart(total){ const h = H(); if (!h || !total) return 0; const sh = Math.round(total * GEAR_YOU);
  const stingy = h.goal === 'etf' || h.goal === 'filial';
  if (stingy || (h.wallet || 0) < sh) { if (!offline && chance(.5)) say(stingy ? '是你叫我換的，錢你出吧' : '我現在沒錢……這次先算你的'); return 0; }
  h.wallet -= sh; wlAdd(h, 'gear', -sh, '你叫他換的・他出三成'); if (chance(.5)) adj('mood', -1); return sh; }

// ---------- 帳本（錢-4 甲） ----------
const WL_N = { hunt:'打怪撿的錢', case:'勇者薪酬', farm:'種田工錢', side:'外快', allow:'零用錢', rent:'房租', gear:'裝備、強化', pot:'藥水', hobby:'嗜好', big:'人生大事', kid:'孩子', other:'其他' };
const WL_ORD = ['hunt', 'case', 'farm', 'side', 'allow', 'other', 'rent', 'gear', 'pot', 'hobby', 'big'];
function wlS(h){ if (!h.wl || h.wl.d !== S.day) { h.wl = { d:S.day, s:Math.round(h.wallet || 0), r:{}, n:{} }; } return h.wl; }
function wlAdd(h, k, v, note){ if (!h || !v) return; if (offline && v < 0) { const o = S.offSp = S.offSp || {}; o[k] = (o[k] || 0) - Math.round(v); } if (offline && v > 0) { const o = S.offIn = S.offIn || {}; o[k] = (o[k] || 0) + Math.round(v); }   /* 開發者 12/15 甲：進來的也記，離線卡照實寫 */   /* v21.42：離線時他花在哪，離線卡要寫 */ const w = wlS(h); w.r[k] = (w.r[k] || 0) + Math.round(v); if (note) w.n[k] = note; }
function wlNote(h, k, note){ const w = wlS(h); w.n[k] = note; if (!(k in w.r)) w.r[k] = 0; }
function wlClose(h){ if (!h || !h.wl) return; h.wlP = { ...h.wl, e:Math.round(h.wallet || 0) }; h.wl = null; wlS(h); }
// 一個月的列：記到的照分類，對不上的差額算「其他」（吃喝、坐車、送禮、撿到的…）
function wlRows(w, e){ const r = { ...w.r }, sum = Object.values(r).reduce((a, v) => a + v, 0), o = Math.round(e - w.s - sum); if (o) r.other = (r.other || 0) + o;
  return WL_ORD.filter(k => k in r && (r[k] || k === 'rent')).map(k => [WL_N[k], k === 'other' ? (r[k] > 0 ? '撿到的、別人給的…' : '吃喝、坐車、送禮…') : (w.n[k] || ''), r[k]]); }
// 帳目表（勇者帳本、事務所月報共用）
function lgTable(t, s, rows, e, endN){ const I = rows.filter(r => r[2] > 0).reduce((a, r) => a + r[2], 0), O = rows.filter(r => r[2] < 0).reduce((a, r) => a + r[2], 0);
  return `<div class="lgt"><h4><span>${t}</span><span>月初有 ${gIC(fmt(Math.round(s)))}</span></h4><table><tr><th>項目</th><th>進來</th><th>出去</th></tr>
    ${rows.map(([n, d, v]) => `<tr><td>${n}${d ? ` <small>${esc(d)}</small>` : ''}</td><td class="in">${v > 0 ? '+' + fmt(Math.round(v)) : ''}</td><td class="out">${v < 0 ? fmt(Math.round(v)) : v === 0 ? '<small>0</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="mu">還沒有</td></tr>'}
    <tr class="sum"><td>合計</td><td class="in">+${fmt(Math.round(I))}</td><td class="out">${fmt(Math.round(O))}</td></tr>
    <tr class="end"><td>${endN || '月底剩'}</td><td colspan="2">${gIC(fmt(Math.round(e)))}</td></tr></table></div>`; }
const MONTH_T = m => `${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][m]} ${m + 1} 月`;
let WL_TAB = 0;
function wlView(h){ const cur = WL_TAB === 0 || !h.wlP, w = cur ? wlS(h) : h.wlP, e = cur ? (h.wallet || 0) : w.e;
  const L = homeOf(h), tg = typeof saveTarget === 'function' ? saveTarget(h) : null, o = hobOf(h), hk = hobKs(h);
  const Z = z => `<span class="zz">${[0, 1, 2, 3, 4].map(i => `<i class="${i < z ? 'on' : ''}"></i>`).join('')}</span>`;
  const tabs = `<div class="lgtab"><button class="pb ns${cur ? ' on' : ''}" data-wl="t0">這個月</button><button class="pb ns${!cur ? ' on' : ''}" data-wl="t1" ${h.wlP ? '' : 'disabled'}>上個月</button></div>`;
  return `${tabs}<div class="pb ns ofc mnc0 lgw">${lgTable(`${MONTH_T(w.d % 12)}的帳`, w.s, wlRows(w, e), e, cur ? '現在有' : '月底剩')}</div>
  <div class="pb ns ofc mnc0 lgw"><div class="lgt"><table class="t2"><tr><th colspan="3">他的生活</th></tr>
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
