// §I2 §B5 §K4-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · care.js：照顧他，改成你親自陪他做（開發者 12/15「照顧頁面的討論」→ 草圖兩張「可以」→「做」）
//   規格樹 K4「照顧頁改成你親自陪他做」、玩法樹索引；草圖 docs/草圖/照顧頁/
//   ・他會自己開口（身體、錢包快空、想變強）：受傷／健康低 → 陪去診所；舊傷 → 陪去做復健；錢包快空 → 拿錢袋給他；卡住了 → 陪去鬥技場特訓
//   ・照顧頁那幾行你也能先按，按了一樣演；送馬、幫他住好一點做成驚喜（牽馬在門口等他、週末扛箱子幫他搬家）
//   ・演出接 lifev.js 的排隊（他在村子、沒在睡、沒別的演出才演，演的時候時鐘停住）；錢在決定的時候就扣，效果演完才算
//   ・演不了（離線補算、他一直不在村子、過了兩週）就不演，照實算效果、訊息寫一行
'use strict';
const CARE_K = ['cdoc', 'crehab', 'cpick', 'ctrain', 'callow', 'caid', 'chorse', 'cmove', 'cback'];
Object.assign(LFE_TTL, { cdoc:2, crehab:2, cpick:3, ctrain:2, callow:2, caid:2, chorse:4, cmove:2, cback:2 });
const careHid = h => h ? `${h.name}|${h.born}` : '';   // 換代以後，上一代排著的事不算到新勇者身上
const careFree = h => !!h && !busyAway(h) && !h.mission && !['dead', 'retired', 'left', 'dying'].includes(h.act);   // 人在、能去
const careDocC = h => 80 + h.lv * 20, careCoachC = h => 150 + h.lv * 40, careRehabC = h => 1500 + h.lv * 80;
const careHurt = h => (h.hurtWk != null && dk() - h.hurtWk <= 1) || h.health < 50 || (h.bedDays || 0) > 0;   // 看醫生那行：真的有傷或健康偏低才出現（12/15 選丙：不限次數）
const careHas = k => !!(S && H() && ((S.careP || []).some(x => x.k === k && (!x.hid || x.hid === careHid(H())))));

// ---------- 排進去：錢先扣，效果等演完（或演不了的時候）才算 ----------
function careQ(k, o = {}){ const h = H(); if (!h) return; S.careN = (S.careN || 0) + 1; const it = Object.assign({ k, cid:S.careN, hid:careHid(h), me:typeof lfeMe === 'function' && lfeMe() ? 1 : 0 }, o);
  if (offline) { it.me = 0; try { CARE_FX[k] && CARE_FX[k](h, it); } catch (e) { console.error(e); } return; }   // 你不在（離線補算）：不演，照實算
  S.careP = S.careP || []; S.careP.push(it); S.lfeQ = S.lfeQ || []; S.lfeQ.push(Object.assign({ at:dk() }, it)); }
// 沒去成：錢退回事務所，寫一行
function careRefund(h, it, why){ if (it.free && it.pf !== undefined) S.clinicFree = it.pf; /* §H3-2 診所免費復健沒做成：不算用掉，下個月初再看 */ if (it.paid > 0) { S.gold += it.paid; finAdd(it.fin || 'shop', it.paid); } if (it.wallet > 0 && h) { h.wallet += it.wallet; if (typeof wlAdd === 'function') wlAdd(h, 'other', it.wallet, it.own ? '進修班沒去成，退回' : '看醫生沒去成，退回'); } sys(`${why}${it.paid > 0 ? `，${fmt(it.paid)} 金退回事務所` : it.wallet > 0 ? `，${fmt(it.wallet)} 金退回他的錢包` : ''}`); }
const CARE_FX = {
  cdoc(h, it){ if (['dead', 'retired', 'left', 'gone', 'private', 'visit'].includes(h.act)) return careRefund(h, it, `${h.name}${['gone', 'private', 'visit'].includes(h.act) ? '不在，' : ''}沒有去看醫生`); if (it.bed || h.act === 'bed') h.docBedWk = dk(); h.health = clamp(h.health + 35, 0, 100); if (h.bedDays > 0) h.bedDays--; adj('trust', it.wallet ? 1 : it.me && it.played ? 5 : 3); adj('mood', 3);
    sys(h.act === 'bed' && h.hw /* 還在走回來的路上你就離線了 */ ? `${h.name}${bedW(h) === 'hurt' ? '受了傷' : '身體不舒服'}，回到村子先看了醫生` : h.act === 'bed' && h.capBed /* 王都醫生走進分部那段已經演過，不再講一次「看了傷」 */ ? `你先付的診金，王都的醫生幫${h.name}多開了藥` : h.act === 'bed' ? `醫生${bedPlace(h) === 'home' ? '到家裡' : '到病床邊'}幫${h.name}看了${bedW(h) === 'hurt' ? '傷' : '病'}` : it.out ? `${h.name}身體太虛弱，收工後先去看了醫生` : it.me && it.played ? `你陪${h.name}去診所看了醫生` : `${h.name}去診所看了醫生`); },
  crehab(h, it){ const what = hasP(h, 'scar') ? 'scar' : hasP(h, 'side') ? 'side' : null; if (!what) return careRefund(h, it, '傷已經好了，不用做復健');
    if (!careFree(h)) return careRefund(h, it, `${h.name}不在，復健沒做成`);
    h.perks = h.perks.filter(x => x !== what); h.bedDays = Math.max(h.bedDays || 0, 3); h.bedWhy = 'rest'; setAct('bed'); adj('trust', 6); adj('mood', 8);
    ev('good', '復健', `${h.name}做完復健療程，${what === 'scar' ? '舊傷' : '後遺症'}治好了`); logLife(`做了復健療程，治好${what === 'scar' ? '舊傷' : '後遺症'}`); },
  cpick(h){ adj('trust', 2); adj('mood', 4); },
  ctrain(h, it){ if (it.own && ['dead', 'retired', 'left'].includes(h.act)) return;   /* §K4-1a-1 他自己報的進修班：人都走了，不另外寫 */ if (!careFree(h) || h.act === 'bed') return careRefund(h, it, `${h.name}走不開，${twNm(it)}沒去成`);
    careRefund(h, it, `${twNm(it)}沒去成`); },   // §K4-1a：約好以後早上才出發，出發、給經驗都在 trainwk.js；走到這裡只會是他不在了
  callow(h, it){ h.wallet += 100; if (typeof wlAdd === 'function') wlAdd(h, 'allow', 100, '事務所給的'); const low = h.wallet < 250;
    if (!it.played) sys(`你給了${h.name} 100 金零用錢`);
    if (h.allowM !== S.day) { h.allowM = S.day; adj('trust', 4); adj('mood', 5); if (low && typeof keep === 'function') keep('allow', 1); } },
  // 12/24（方絢「我按便宜的拐杖，拿給他變成魔導義足」→「照表修」）：給的一定是你付錢的那一種（it.a），不看他現在有什麼再往上加；他已經有了就退錢
  caid(h, it){ const a = it.a ?? (h.aid || 0), n = ['拐杖', '魔導義足'][a]; if (['dead', 'retired', 'left', 'gone', 'private', 'visit'].includes(h.act)) return careRefund(h, it, `${n}沒有送到${h.name}手上`);
    if ((h.aid || 0) > a) return careRefund(h, it, `${h.name}已經自己買了${n}`); h.aid = a + 1; adj('trust', 5); adj('mood', 6); ev('good', '輔具', `你幫${h.name}買了${['', '拐杖', '魔導義足'][h.aid]}`); },
  chorse(h, it){ if (h.horse) return careRefund(h, it, `${h.name}已經有馬了，準備的馬退回馬販`);
    h.horse = hsFix(Object.assign(newHorse('you'), it.hs || {})); h.horse.since = S.day; h.horse.born = S.day; adj('trust', 8 + (dw(h, 'independence') || dw(h, 'curiosity') ? 5 : 0)); adj('mood', 10);
    ev('good', '送馬', `你送了${h.name}一匹${h.horse.col}色的馬，取名叫「${h.horse.name}」`); if (it.played) h.horse.out = 1; logLife(`收到經紀人送的馬「${h.horse.name}」`); },
  cmove(){}, cback(){},
};
// v23.13（方絢 12/23，細跑：你在外面談案子，錢袋自己飄過去）：親手拿給他的，等你在場才演；一直碰不到面（兩週，馬四週）就不演，照樣給他
{ const k0 = lfeOk; lfeOk = function(it, h){ if (!k0(it, h)) return false; if (it.k === 'caid' && (h.aid || 0) > it.a) return false;   /* 他已經有了：不演，careTick 退錢 */ if (['callow', 'caid', 'chorse'].includes(it.k)) it.hr = lfeMe() && !(typeof meAway === 'function' && meAway()) /* 你還在床邊、還在走回事務所的路上：先不演 */ ? 0 : 99; return true; }; }
// 排著的看醫生不等演出、馬上算（why：bed 躺床了、out 人在外面回不來）。演到一半的不動
function careDocNow(why){ const L = LFE && LFE.it && LFE.it.cid, P = (S.careP || []).filter(x => x.k === 'cdoc' && x.cid !== L); if (!P.length) return; P.forEach(x => { x[why] = 1; }); const ids = P.map(x => x.cid); S.lfeQ = (S.lfeQ || []).filter(x => !ids.includes(x.cid)); }
// 每半秒看一次：排著的那件已經不在隊伍裡、也沒在演 → 算效果（演完、被打斷、過期、離線補算清掉，都走這裡）
function careTick(){ if (!S || !S.careP || !S.careP.length) return; const h = H(); if (!h) return; S.careP.forEach(x => { if (x.k === 'caid' && x.paid == null) x.paid = [300, 2000][x.a || 0]; });   // 舊存檔：以前沒記付了多少，補上才退得了
  if (h.bedDays > 0 && !h.hw && !offline) { (S.lfeQ || []).forEach(x => { if (x.k === 'caid' || x.k === 'cdoc') x.at = dk(); });   // 躺床的週數不算進等待：下床了才開始等，才演得到「你在門口拿給他」
    if (h.act === 'bed' && (h.capBed ? capBedIn(h) && h.capDoc && !CBS /* 等王都醫生走進分部那段演完 */ : V.inside === bedPlace(h) && !carryOn())) careDocNow('bed'); }   // 排好要去看醫生、還沒去又躺床了：等他真的躺進去，醫生到床邊看，不要乾等
  if (S.lfeQ) S.lfeQ = S.lfeQ.filter(x => !(x.cid != null && x.hid && x.hid !== careHid(h)));   // 換代：上一代排著的不演
  if (LFE && LFE.it && LFE.it.cid != null) { const P = S.careP.find(x => x.cid === LFE.it.cid); if (P) P.played = 1; }
  const live = new Set((S.lfeQ || []).map(x => x.cid).filter(x => x != null)); if (!['dead', 'retired', 'left'].includes(h.act)) S.careP.forEach(x => { if (x.wait && (!x.hid || x.hid === careHid(h))) live.add(x.cid); });   /* §K4-1a 約好早上才去的特訓：一直等著 */ if (LFE && LFE.it && LFE.it.cid != null) live.add(LFE.it.cid);
  const done = S.careP.filter(x => !live.has(x.cid)); if (!done.length) return; S.careP = S.careP.filter(x => live.has(x.cid));
  done.forEach(it => { try { if (it.hid && it.hid !== careHid(h)) { if (it.paid > 0) { S.gold += it.paid; finAdd(it.fin || 'shop', it.paid); sys(`換了新勇者，原本排著的事沒做成，${fmt(it.paid)} 金退回事務所`); } } else if (CARE_FX[it.k]) CARE_FX[it.k](h, it); } catch (e) { console.error(e); } }); if (typeof renderAll === 'function') renderAll(); }
function careWatch(){ const h = S && H(); if (!h || offline) return;
  if (h.lv !== h.cLv) { h.cLv = h.lv; h.cLvWk = dk(); }   // 記下上次升級是哪一週（想特訓：卡住很久才開口）
}
setInterval(() => { try { careTick(); careWatch(); } catch (e) { console.error(e); } }, 500);
// 要離線補算時：排著的先照實算掉（不演），效果算在你離開那一刻，不是補算完才算
{ let on = false; const cu = () => { if (on || typeof catchUp !== 'function') return on; const c0 = catchUp;
    catchUp = function(base){ try { if (S && S.careP && S.careP.length && (typeof tfWillCatch === 'function' ? tfWillCatch(base) : (tNow() - (base ?? S.lastSave ?? tNow())) / 60000 >= OFF_MIN_PER_DAY / WK)) { if (LFE && LFE.it && LFE.it.cid != null) lfeEnd(1); S.lfeQ = (S.lfeQ || []).filter(x => x.cid == null); S.careP.forEach(x => { x.played = 0; }); careTick(); } } catch (e) { console.error(e); } return c0.apply(this, arguments); };
    catchUp.raid = c0.raid; catchUp.trip = c0.trip; return (on = true); };
  if (!cu()) { const iv = setInterval(() => { if (cu()) clearInterval(iv); }, 200); } }

// ---------- 他自己開口（12/15 選丙：身體＋錢包快空＋想變強）；排在每天那件小事前面，每件有自己的間隔 ----------
// §G2-薪 v22.84（開發者 12/20「全都做」）：預支勇者薪酬：這個月已經累積的薪酬一半、最多 100，算到 10 金；有得預支才問
const careAdv = h => { if (typeof payS !== 'function') return 0; const P = payS(); if (P.advM === S.day) return 0; const n = Math.floor(Math.min(100, P.due * .5) / 10) * 10; return n > 0 && S.gold >= n ? n : 0; };   // 檢查員：事務所錢不夠就不問預支
const CARE_ASK = [
  { id:'doc', gap:2, c:h => clinicOn() /* §D4-2b 第一個月診所還沒開 */ && careHurt(h) && !(h.bedDays > 0) && h.act !== 'bed' && !careHas('cdoc'), t:() => '老闆……可以陪我去診所嗎？', o:h => [`陪你去（${fmt(careDocC(h))} 金）`, `給你錢自己去（${fmt(careDocC(h))} 金）`, '先睡一覺看看'] },
  { id:'rehab', gap:12, c:h => (hasP(h, 'scar') || hasP(h, 'side')) && clinicLv() >= CLINIC.rehab && !busyAway(h) && !careHas('crehab'), t:h => `${hasP(h, 'scar') ? '舊傷' : '後遺症'}又在痛了……診所真的治得好嗎？`, o:h => [`陪你去做復健（${fmt(careRehabC(h))} 金）`, '再等等'] },
  { id:'broke', gap:4, c:h => (h.wallet || 0) < (careAdv(h) ? 100 : 30) && !careHas('callow'),   /* v22.88（Duet 薪酬試玩，開發者選推薦「放寬預支」）：這個月有累積薪酬時，錢包少於 100 就問預支（原本 30，幾乎碰不到） */ t:h => careAdv(h) ? '老闆……我錢包快見底了。可以先預支一點薪酬嗎？月底發的時候再扣' : '那個……這個月可以先給我一點嗎', o:h => careAdv(h) ? [`先預支 ${fmt(careAdv(h))} 金給你`, '給你零用錢（100 金）', '這個月先撐一下'] : ['給你零用錢（100 金）', '這個月先撐一下'] },
  { id:'train', gap:12, c:h => h.cLvWk != null && dk() - h.cLvWk >= 16 && h.sta > 50 && ['hunt', 'idle', 'rest', 'home'].includes(h.act) && !h.trainDays && !careHas('ctrain') && !twD(h) /* 這週才剛練完 */ && !twArena() && !twFull(h, twWkV(h)) /* 一個月一次 */, t:() => '最近打不太動……想去特訓', o:h => [`陪你去（${fmt(careCoachC(h))} 金）`, `給你錢自己去（${fmt(careCoachC(h))} 金）`, '再等等'] },
];
function careAsk(h){ const safe = typeof t1Safe === 'function' && t1Safe(); if (safe && ((typeof t1On === 'function' && t1On()) || !careAdv(h))) return false;   /* v22.90（Duet v22.89 第 3 局，開發者選推薦）：新手保護那兩個月只問預支（預支本來就是他的薪酬）；有開教學的第一個月照舊不問 */   /* 試跑 12/17：新手第一個月他不開口要錢、要看醫生（會佔掉固定的泡泡那一晚） */ if (S.q || offline || !h || busyAway(h) || h.act === 'bed' || h.bedDays > 0 || (typeof lfeMe === 'function' && !lfeMe())) return false; S.careLast = S.careLast || {};   // 你出門、他躺著時先不問   // v22.18（試跑抓到）：原本這句被寫進註解裡，新存檔第一次要問就出錯、整個時鐘停住
  const q = CARE_ASK.find(x => (!safe || x.id === 'broke') && dk() - (S.careLast[x.id] ?? -99) >= x.gap && (() => { try { return x.c(h); } catch (e) { return false; } })()); if (!q) return false;
  S.careLast[q.id] = dk(); ask('care', q.t(h), q.o(h), { id:q.id, adv:q.id === 'broke' ? careAdv(h) : 0 }, 1); return true; }   // 預支多少記在題目上（檢查員 E：回答時用問的那一刻的）
{ const d0 = dqAsk; dqAsk = function(h, slot){ if (!(S.q || offline || h.bedDays > 0 || h.act === 'bed') && careAsk(h)) return true; return d0.apply(this, arguments); }; }
// 原本小事裡的「被打到的地方還在痛」「錢有點不夠用」改由這裡問
for (let i = DQ.length - 1; i >= 0; i--) if (['ache', 'broke'].includes(DQ[i].id)) DQ.splice(i, 1);
const carePay = (c, fin = 'shop') => { if (S.gold < c) { toast('錢不夠'); return false; } S.gold -= c; finAdd(fin, -c); return true; };
QH.care = function(i, d){ const h = H(), id = d && d.id; if (!h) return;
  const K = { doc:'cdoc', rehab:'crehab', broke:'callow', train:'ctrain' }[id]; if (K === 'ctrain' && i < 2 && i >= 0 && !careHas(K) && (twD(h) || twArena() || twFull(h, twWkV(h)))) { toast(twArena() ? '已經約好特訓了' : TW_FULL); return; }   // §K4-1a-2 問了以後才練完、另外約了：不收錢，說一聲
  if (K && careHas(K)) return;   // 頁面上已經排好了：不再付一次
  if (id === 'doc') { const c = careDocC(h);
    if (i === 0 || i === 1) { if (!carePay(c)) return; if (h.act === 'bed') return CARE_FX.cdoc(h, { me:1 }); careQ('cdoc', { ask:1, me:i === 0 ? 1 : 0, paid:c }); }
    else { h.lzWant = { day:dk(), k:'sleep' }; if (i < 0 && h.wallet >= c) { h.wallet -= c; if (typeof wlAdd === 'function') wlAdd(h, 'other', -c, '看醫生'); careQ('cdoc', { me:0, wallet:c }); } } return; }   // 不說話：錢夠就自己去
  if (id === 'rehab') { const c = careRehabC(h); if (i === 0 && carePay(c)) careQ('crehab', { ask:1, paid:c }); return; }
  if (id === 'broke') { const adv = d.adv || 0, j = adv ? i - 1 : i;   // 有預支時第一個選項是預支，其他往後一格
    if (adv && i === 0) { if (S.gold < adv) { toast('錢不夠'); say('沒關係，我再撐一下'); return; } const P = payS(); S.gold -= adv; finAdd('pay', -adv); P.due -= adv; P.advM = S.day; h.wallet += adv; if (typeof wlAdd === 'function') wlAdd(h, 'case', adv, '預支勇者薪酬'); adj('trust', 2); ev('', '勇者薪酬', `預支了 ${fmt(adv)} 金薪酬給${h.name}，月底發的時候扣掉`); if (!offline) say(pickS(['謝啦老闆，救了我一命', '太好了，這樣藥水買得起了', '月底記得扣喔，謝啦'])); return; }
    if (j === 0) { if (carePay(100, 'care')) { CARE_FX.callow(h, {}); if (!offline) { buyFx([{ ic:'金幣', t:'+100' }]); say(pickS(['謝謝老闆，我會省著用', '太好了，今天可以吃飽了', '……謝謝。你都沒問我花去哪了'])); } } else say('沒關係，我再撐一下'); } else adj('mood', -2); return; }   // 方絢 12/22（第二階段試跑第 13 條）：他當面開口、你答應，當場就給（頭上彈出金幣牌子）。照顧頁按「多給 100」照舊由你走去拿給他
  if (id === 'train') { const c = careCoachC(h); if (i === 0 || i === 1) { if (carePay(c)) careQ('ctrain', { ask:1, me:i === 0 ? 1 : 0, paid:c }); } else adj('mood', -2); return; }
};

// ---------- 照顧頁（v22.33，開發者 12/16「照顧頁東西太亂了」→ 草圖「可以」「做進遊戲」）：跟業務頁一樣一件事一行小卡；點了跳第二張小卡寫你會看到什麼、會變怎樣，金黃按鈕在最下面 ----------
//   做不了的（診所等級不夠、錢不夠、他不在）排到最下面「🔒 暫時做不了」；演出照舊（按下去還是你陪他走去、牽馬、扛箱子）
const CR = { sel:{} };
function careItems(h){ const P = pron(h), L = [], away = busyAway(h) ? `${P}不在` : '', poor = c => S.gold < c ? `還差 ${fmt(Math.ceil(c - S.gold))} 金` : '';
  const add = o => { o.done = o.done || ''; o.why = o.done ? '' : (o.why || poor(o.c)); L.push(o); };   // 已經排好的（錢付了）不算做不了
  const me = typeof lfeMe === 'function' && lfeMe(), w = t => me ? t : '你在外面，他自己去';   // 你出門的時候，按了是他自己去
  if (careHurt(h)) { const bed = h.act === 'bed', c = careDocC(h);
    add({ k:'doc', sec:0, ic:'照顧', n:bed ? '請醫生來看' : '看醫生', s:bed ? `${P}躺在${bedAtN(h)}・健康 ${Math.round(h.health)}` : `受傷了・健康 ${Math.round(h.health)}`, c,
      d:bed ? `醫生${bedPlace(h) === 'home' ? '到家裡' : '到病床邊'}幫${P}看傷，健康回復一些（一週一次）。` : `你陪${P}走去診所，醫生幫${P}看傷。健康大幅回復，傷少躺一週。`, fx:['健康 ＋＋', '心情 ＋', '信任 ＋'],
      opts:bed ? [['d', '請醫生來看', bedPlace(h) === 'home' ? '醫生到家裡' : '醫生走到病床邊']] : [['d', me ? '陪他去' : '讓他去', w('你一起走去診所（有畫面）')], ['dself', '給他錢自己去', '信任漲少一點']],
      done:careHas('cdoc') ? '已經排好了' : '', why:bed ? (h.docBedWk === dk() ? '這週看過了' : '') : !clinicOn() ? '診所第 2 個月才開' : away }); }   // §D4-2b
  if (hasP(h, 'scar') || hasP(h, 'side')) { const what = hasP(h, 'scar') ? '舊傷' : '後遺症';
    add({ k:'rehab', sec:0, ic:'醫務室', n:'復健療程', s:`治好${what}・要躺 3 週`, c:careRehabC(h),
      d:`你陪${P}去診所做復健，治好${what}，要在診所躺 3 週。${hasP(h, 'scar') && !hasP(h, 'lame') ? `（不治的話，再 ${Math.max(0, 60 - (S.day - (h.lastHeavy ?? h.born)))} 個月沒受重傷也會好）` : ''}`, fx:['治好' + what, '心情 ＋', '信任 ＋'],
      opts:[['rehab', '陪他去', w('你一起走去診所（有畫面）')]], done:careHas('crehab') ? '已經排好了' : '', why:clinicLv() < CLINIC.rehab ? `診所要捐到 ${CLINIC.rehab} 級` : away }); }
  if (hasP(h, 'lame') && (h.aid || 0) < 2) { const a = h.aid || 0;
    add({ k:'aid', sec:0, ic:'上升', n:['拐杖', '魔導義足'][a], s:'跛腳走路輕鬆一點', c:[300, 2000][a], d:`跛腳治不好，但能減輕：戰力 ${['-15% → -10%', '-10% → -5%'][a]}，走路也比較快。你在事務所門口拿給${P}。`, fx:['戰力 ＋', '心情 ＋', '信任 ＋'],
      opts:[['aid', '拿給他', '你在門口拿給他（有畫面）']], done:careHas('caid') ? '已經排好了' : '' }); }
  { const busy = !['idle', 'rest', 'home', 'hunt'].includes(h.act) || h.mission;
    add({ k:'train', sec:0, ic:'戰力', n:'特訓 1 週', s:'經驗很多・一個月一次', c:careCoachC(h), d:`你陪${P}去鬥技場，教練陪${P}從早上練到傍晚。`, fx:['經驗 ＋', '體力 －'],
      opts:[['c', me ? '陪他去' : '讓他去', w('你陪在旁邊一整天（有畫面）')], ['cself', '給他錢自己去', '信任不會漲']], done:careHas('ctrain') ? '已經排好了' : '', why:busy ? `${P}走不開` : '' }); }
  add({ k:'horse', sec:1, ic:'馬', n:'送他一匹馬', s:'驚喜・跑得比較快', c:HORSE_PRICE, tag:'驚喜', d:`你牽著綁蝴蝶結的馬在事務所門口等${P}收工回來，先挑顏色、取名字，再付錢。每月飼料 ${HORSE_FEED} 金由事務所付。`, fx:['信任 ＋＋', '心情 ＋＋'],
    opts:[['horse', '去挑馬', '挑好、取好名字才付錢']], done:h.horse ? '已經有馬了' : careHas('chorse') ? '在門口等他' : careHas('chbuy') ? '他自己去買了' : '' });
  { const up = typeof homeUp === 'function' ? homeUp(h) : null;
    if (up) add({ k:'homeup', sec:1, ic:'休息', n:'住好一點', s:`幫${P}搬進${up.n.replace(/^租一間/, '')}（3 個月）`, c:up.p * 3, tag:'驚喜', d:`你幫${P}扛箱子搬家，事務所一次付三個月房租。到期${P}錢夠就自己續住，不夠就搬回去。`, fx:['信任 ＋', '心情 ＋'],
      opts:[['homeup', '幫他搬家', '那個週末一起扛箱子（有畫面）']], done:h.homeGift > S.day ? `還有 ${h.homeGift - S.day} 個月` : '' }); }
  return L; }
function careView(h){ const P = pron(h), L = careItems(h), ok = L.filter(x => !x.why), no = L.filter(x => x.why);
  const row = x => `<button class="pb ns bzp${x.why ? ' off' : ''}" data-crc="${x.k}">${IC(x.ic, 3, !!x.why)}<span class="bzpn"><b>${esc(x.n)}</b><small>${esc(x.why || x.s)}</small></span>${x.why ? '' : `<span class="pb ns etag bzt ${x.done ? 'bzf2' : x.c ? 'bzpr' : 'bzf0'}">${x.done ? esc(x.done) : x.c ? gIC(x.c) : ''}</span>`}<i><i class="arr"></i></i></button>`;
  const w = h.wallet || 0, allow = `<button class="pb ns bzp" data-crc="allow">${IC('金幣', 3)}<span class="bzpn"><b>零用錢</b><small>錢包 ${fmt(w)}\u00a0金・${w < 20 ? '快空了' : w < 150 ? '還夠用' : '很充裕'}</small></span><span class="pb ns etag bzt bzf${S.allowAuto ? 2 : 0}">每月 ${ALLOW_M}・${S.allowAuto ? '開著' : '關著'}</span><i><i class="arr"></i></i></button>`;
  const sec = i => ok.filter(x => x.sec === i).map(row).join('');
  return `${sec(0) ? `<div class="csec">${esc(h.name)}的身體</div>${sec(0)}` : '' /* 沒有要處理的就不列標題 */}<div class="csec">送${esc(h.name)}的</div>${sec(1)}${allow}${no.length ? `<div class="cklk">${IC('鎖', 1)} 暫時做不了</div>${no.map(row).join('')}` : ''}`; }
// 第二張小卡
function careCard(k){ const h = H(); if (!h) return;
  if (k === 'allow') { const w = h.wallet || 0, done = careHas('callow'), poor = S.gold < 100;
    openPop(`<div class="crw">${IC('金幣', 3)}<span>${esc(pron(h))}的錢包：${fmt(w)} 金・${w < 20 ? '快空了' : w < 150 ? '還夠用' : '很充裕'}</span></div>
      <button class="sml bzgi${S.allowAuto ? ' on' : ''}" data-cra="mauto"><i>${S.allowAuto ? '✓' : ''}</i><b>每個月月初自動給 ${ALLOW_M}<small>事務所錢不夠那個月就跳過</small></b><span>${S.allowAuto ? '開著' : '關著'}</span></button>
      <button class="smb" data-cra="m" ${done || poor ? 'disabled' : ''}>${done ? lfeMe() ? '已經排好了' : '等你回村子再拿給他' : poor ? '錢不夠' : `這個月多給 ${gIC('100')}・${lfeMe() ? '你走去拿給他' : '等你回村子再拿給他'}`}</button>`, `零用錢・給${H().name}的`, '金幣', true, 1);
    careCardBind('allow'); return; }
  const x = careItems(h).find(i => i.k === k); if (!x) { closeMission(); renderAll(); return; }
  let sel = CR.sel[k]; if (!x.opts.some(o => o[0] === sel)) sel = CR.sel[k] = x.opts[0][0];
  const o = x.opts.find(q => q[0] === sel), no = x.done || x.why;
  openPop(`<div class="crw">${IC(x.ic, 3)}<span>${esc(x.d)}</span></div><div class="crfx">${x.fx.map(f => `<span>${esc(f)}</span>`).join('')}</div>
    ${x.opts.length > 1 ? x.opts.map(q => `<button class="sml bzac${q[0] === sel ? ' on' : ''}" data-cro="${q[0]}"><b>${esc(q[1])}<small>${esc(q[2])}</small></b><span>${fmt(x.c)} 金</span></button>`).join('') : ''}
    <button class="smb" data-cra="${sel}" ${no ? 'disabled' : ''}>${no ? esc(no) : `${esc(o[1])} ${gIC(fmt(x.c))}`}</button>${x.opts.length === 1 && !no ? `<div class="crno" style="color:#6b452d">${esc(o[2])}</div>` : ''}`,
    `${x.n}・${x.tag || (x.sec ? `送${H().name}的` : `現在健康 ${Math.round(h.health)}`)}`, x.ic, true, 1);
  careCardBind(k); }
function careCardBind(k){ const B = $('mBox');
  B.querySelectorAll('[data-cro]').forEach(b => b.onclick = e => { e.stopPropagation(); CR.sel[k] = b.dataset.cro; careCard(k); });
  B.querySelectorAll('[data-cra]').forEach(b => b.onclick = e => { e.stopPropagation(); const a = b.dataset.cra;
    if (a === 'mauto') { buy('mauto'); careCard('allow'); return; }
    buy(a); closeMission(); renderAll(); }); }
function careBuy(k){ const h = H(); if (!h) return false; const pay = c => { if (S.gold < c) { toast('錢不夠'); return false; } S.gold -= c; return true; };   // 照顧頁按的：帳由 ui.js buy() 一起記
  if (k === 'd') { const c = careDocC(h); if (!careHurt(h) || careHas('cdoc') || (h.act !== 'bed' && !clinicOn())) return true;
    if (h.act === 'bed') { if (h.docBedWk === dk()) return true; if (pay(c)) { h.docBedWk = dk(); CARE_FX.cdoc(h, { me:1 }); } return true; }   // 躺在診所：醫生到病床邊看（一週一次），不演
    if (!careFree(h)) return true; if (pay(c)) careQ('cdoc', { paid:c }); return true; }
  if (k === 'dself') { const c = careDocC(h); if (!careHurt(h) || careHas('cdoc') || h.act === 'bed' || !clinicOn() || !careFree(h)) return true; if (pay(c)) careQ('cdoc', { paid:c, me:0 }); return true; }   // v22.33：小卡選「給他錢自己去」
  if (k === 'cself') { const c = careCoachC(h); if (careHas('ctrain') || twOn(h) || twArena() || twFull(h, twWkV(h)) || !careFree(h) || !['idle', 'rest', 'home', 'hunt'].includes(h.act)) return true; if (pay(c)) careQ('ctrain', { paid:c, me:0 }); return true; }
  if (k === 'c') { const c = careCoachC(h); if (careHas('ctrain') || twOn(h) || twArena() || twFull(h, twWkV(h)) /* §K4-1a-2 一個月一次 */ || !careFree(h) || !['idle', 'rest', 'home', 'hunt'].includes(h.act)) return true; if (pay(c)) careQ('ctrain', { paid:c }); return true; }
  if (k === 'rehab') { const c = careRehabC(h); if (!(hasP(h, 'scar') || hasP(h, 'side')) || clinicLv() < CLINIC.rehab || careHas('crehab') || !careFree(h)) return true; if (pay(c)) careQ('crehab', { paid:c }); return true; }
  if (k === 'aid') { const a = h.aid || 0; if (a >= 2 || careHas('caid')) return true; const c = [300, 2000][a]; if (pay(c)) careQ('caid', { a, paid:c }); return true; }
  if (k === 'horse') { hsGift(); return true; }   /* §I5 12/22：你先挑毛色、鬃毛、取名字，最後才付錢（horse.js）；下午他收工回來才演 */
  if (k === 'm') { if (careHas('callow')) return true; if (!pay(100)) return true; careQ('callow', { paid:100, fin:'care' }); return true; }
  if (k === 'homeup') { const from = homeOf(h); if (typeof homeTreat === 'function') homeTreat(); if (homeOf(h).k !== from.k) careQ('cmove', { from:from.k }); return true; }
  return false; }
// 到期自己搬回去：他揹著行李走回去
{ const m0 = homeMove; homeMove = function(h, k, why){ const a = homeOf(h).k; const r = m0.apply(this, arguments); if (!offline && why === '事務所付的三個月到了' && homeOf(h).k !== a) careQ('cback'); return r; }; }

// ---------- 演出 ----------
const carePurse = (x, y) => lfeArt(x, y, [[0, 0, 5, 5, '#a8743a'], [1, -1, 3, 1, '#6a4420'], [1, 2, 3, 1, '#f2c14e']]);
const careCane = (x, y) => lfeArt(x, y, [[0, -11, 1, 11, '#8a5a2a'], [-2, -12, 3, 1, '#8a5a2a']]);
const careBow = (x, y) => lfeArt(x, y, [[0, 0, 2, 2, '#e84537'], [3, 0, 2, 2, '#e84537'], [2, 0, 1, 2, '#b02020']]);
const carePriest = () => (typeof lfePriestN === 'function' && lfePriestN()) || LFE_PRIEST;
// 換場：先暗下來，再亮起來（a～b 暗、b～c 亮）
function careDim(L, el, a, b, c){ let k = 0; if (el >= a && el < b) k = (el - a) / (b - a); else if (el >= b && el < c) k = 1 - (el - b) / (c - b); if (k > 0) CARE_VEIL = Math.min(1, k); }
let CARE_VEIL = 0;   // §K4 v23.14（細跑第 20 條，方絢 12/23）：這一格要暗多少。整個地圖都畫完才蓋（feel.js lzTopFx），前面的草、花、蝴蝶、泡泡才會一起變暗；原本蓋在中間，草和蝴蝶還亮著
// 第二幕換地方：鏡頭跟著移過去
function careAt(L, k, t){ L.X = VD[k]; L.t = t; L.Y = V_WALK + VOFF[t]; try { cam.x = L.X; cam.y = L.Y - 6; } catch (e) {} }   // 暗下來的時候鏡頭直接跳過去，不要亮起來還在半路
// 第一幕：事務所門口。你從門口走出來（他自己開口的話，他先走到門口）
function careOffice(L, el, now, h, hx, say1, say2, o = {}){ const X = L.X0, Y = L.Y0, me = L.me, w = lfeW(el, 0, 1800, X + 70, hx);
  lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:o.expr || 'normal' }); if (o.emo && el >= 1800) emoAt(o.emo, hx, Y - 24, now);
  if (me) { const m = lfeW(el, 1600, 3000, X, X - 12); ctx.save(); ctx.globalAlpha = lfeFade(el, 1400, 2000); lfeSp(me, m.x, Y, now, { moving:m.mv, left:true }); ctx.restore(); }
  if (say1 && lfeIn(el, 1800, 3600)) lfeSay(hx, Y - 44, say1); if (say2 && me && lfeIn(el, 3600, 5200)) lfeSay(X - 12, Y - 44, say2); }
const careLeg = t => () => t;
Object.assign(LFED, {
  // ① 陪他看醫生：事務所門口 → 診所門口醫生看 → 道謝
  cdoc:{ x:() => VD.office, dur:() => 15000, leg:L => L.it.me ? '你陪他去診所' : '去診所看醫生', start:L => { L.X0 = L.X; L.Y0 = L.Y; L.me = L.it.me ? lfeMe() : null; L.endX = VD.clinic - 6; L.endT = VT.clinic || 0; },
    draw(L, el, now, h){ if (el < 5600) { if (L.me) careOffice(L, el, now, h, L.X0 + 10, L.it.ask ? SIX('老闆，陪我去診所好嗎？', '我不怕醫生喔。……陪我去啦。', '老闆！！陪我去看醫生！！', '……老闆。扶我去診所。', '陪、陪我去診所……', '老闆，陪我去找醫生玩！') : SIX('……沒事。站得住。', '不、不痛啦……嘶！', '痛痛痛！！……沒事！！', '……好痛。好麻煩。', '好、好痛……', '嘿嘿……好痛喔。'), L.it.ask ? '走，我陪你去' : '走，我帶你去看醫生', { expr:'sad', emo:'好痛' }); else { const w = lfeW(el, 0, 5600, L.X0 + 10, L.X0 + 70); lfeSp(h, w.x, L.Y0, now, { moving:true, expr:'sad' }); emoAt('好痛', w.x, L.Y0 - 24, now); }
        careDim(L, el, 4800, 5600, 6400); return; }
      careDim(L, el, 4800, 5600, 6400); if (L.X !== VD.clinic) careAt(L, 'clinic', VT.clinic || 0); const X = L.X, Y = L.Y, me = L.me, w = lfeW(el, 5600, 8600, X - 70, X - 4);
      rPerson('doctor', X + 14, Y, true); lfeSp(h, w.x, Y, now, { moving:w.mv, expr:el >= 11800 ? 'happy' : 'sad' }); if (me) lfeSp(me, w.x - 16, Y, now, { moving:w.mv });
      if (lfeIn(el, 5600, 8600) && me) lfeSay(w.x - 8, Y - 44, '慢慢走，我扶你');
      if (lfeIn(el, 8800, 11800)) lfeSay(X + 14, Y - 44, (h.bedDays || 0) > 1 ? '多躺幾天。逞強的人，好得最慢。' : '傷口不深。……你運氣很好。');
      if (el >= 11800) { emoAt('開心', X - 4, Y - 24, now); lfeSay(X - 4, Y - 44, me ? SIX('……謝謝你，一路扶著我。', '……下次不用陪。……有空再陪。', '你在旁邊，藥都不苦了！！', '……有人扶，真好。', '……有你在，我只抖了一下。', '好多了！醫生說我很乖喔！') : SIX('好多了。', '哼，小傷。', '好多了！！', '……好多了。可以繼續躺了吧。', '沒、沒有很痛……', '好多了！'), h); if (me) lfeHearts(X - 12, Y - 28, el, now, 2); careDim(L, el, 14400, 15000, 99999); } } },
  // 復健：一樣陪去診所，醫生說要躺三週
  crehab:{ x:() => VD.office, dur:() => 14500, leg:'你陪他去做復健', start:L => { L.X0 = L.X; L.Y0 = L.Y; L.me = lfeMe(); L.endX = VD.clinic; L.endT = VT.clinic || 0; },
    draw(L, el, now, h){ if (el < 5600) { careOffice(L, el, now, h, L.X0 + 10, L.it.ask ? SIX('真的……治得好嗎？', '治、治不好也沒差啦……', '老闆……我還能跑嗎？', '……我以為，就這樣了。', '會、會不會更痛……？', '好了以後，可以跳嗎？') : SIX('……我以為，好不了了。', '復健？……你還記得啊。', '復健！？……還有救！？', '……原來還能修啊。', '復、復健……會痛嗎？', '真的嗎！？能好嗎！？'), '會好的。……我們走。', { expr:'nervous', emo:'緊張' }); careDim(L, el, 4800, 5600, 6400); return; }
      careDim(L, el, 4800, 5600, 6400); if (L.X !== VD.clinic) careAt(L, 'clinic', VT.clinic || 0); const X = L.X, Y = L.Y, me = L.me, w = lfeW(el, 5600, 8600, X - 70, X - 4);
      rPerson('doctor', X + 14, Y, true); lfeSp(h, w.x, Y, now, { moving:w.mv, expr:el >= 11600 ? 'happy' : 'nervous' }); if (me) lfeSp(me, w.x - 16, Y, now, { moving:w.mv });
      if (lfeIn(el, 8600, 11600)) lfeSay(X + 14, Y - 44, '躺三週。會很痛，也會好。');
      if (el >= 11600) { lfeSay(X - 4, Y - 44, SIX('……三週後，我會用走的出來。', '……三週後，你要來接我喔。', '三週！！……我會努力的！！', '三週都躺著……這個我會。', '我、我會努力……你要來喔……', '三週後，我跳給你看！'), h); emoAt('開心', X - 4, Y - 24, now); careDim(L, el, 13800, 14500, 99999); } } },
  // 診所門口等你接（原本接在戒魔藥後面，12/24 戒魔藥拿掉，目前沒有地方會用到）
  cpick:{ x:() => VD.clinic, t:VT.clinic || 0, dur:() => 10500, leg:'你去診所接他', start:L => { L.me = lfeMe(); L.endX = L.X - 6; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me; lfeSp(h, X - 2, Y, now, { left:true, expr:el >= 5000 ? 'happy' : 'normal' });
      if (me) { const m = lfeW(el, 0, 3000, X - 80, X - 18); lfeSp(me, m.x, Y, now, { moving:m.mv }); }
      if (lfeIn(el, 3000, 6000)) lfeSay(X - 2, Y - 44, SIX('老闆。……我用走的出來了。', '看、看什麼。……我會走了啦。', '老闆！！你看！！不痛了！！', '……老闆。路，變短了。', '我、我做到了……真的做到了……', '老闆你看！我會跳了！'), h);
      if (me && lfeIn(el, 6000, 9000)) lfeSay(X - 18, Y - 44, '……嗯，我看到了。我們回家。');
      if (el >= 5000) emoAt('開心', X - 2, Y - 24, now); } },
  // ④ 特訓：陪他去鬥技場，教練、木頭人，你喊加油
  ctrain:{ x:() => VD.office, dur:() => 15000, leg:L => L.it.me ? '你陪他去特訓' : '去鬥技場特訓', start:L => { L.X0 = L.X; L.Y0 = L.Y; L.me = L.it.me ? lfeMe() : null; L.endX = VD.arena; L.endT = VT.arena || 0; },
    draw(L, el, now, h){ if (el < 5600) { if (L.me) careOffice(L, el, now, h, L.X0 + 10, L.it.ask ? SIX('最近打不動。我想變強。', '我、我才沒有變弱！陪我練。', '我要特訓！！現在！！', '……再不練，會出事。', '我、我想變得不怕……', '我想變強！一起去！') : SIX('特訓？……好。', '哼，早該去了。', '特訓！？走！！', '……可以睡醒再去嗎。', '特、特訓……好，我去。', '特訓！聽起來好好玩！'), L.it.ask ? '走，我陪你去' : '去鬥技場練一週吧', { expr:'serious', emo:'認真' }); else { const w = lfeW(el, 0, 5600, L.X0 + 10, L.X0 + 70); lfeSp(h, w.x, L.Y0, now, { moving:true, expr:'serious' }); }
        careDim(L, el, 4800, 5600, 6400); return; }
      careDim(L, el, 4800, 5600, 6400); if (L.X !== VD.arena) careAt(L, 'arena', VT.arena || 0); const X = L.X, Y = L.Y, me = L.me, w = lfeW(el, 5600, 8400, X - 70, X - 10), hit = el >= 8800;
      rPerson('coach', X + 24, Y, true); rPerson('dummy', X + 6, Y);
      lfeSp(h, w.x, Y, now, { moving:w.mv, atkT:hit ? now - (now % 700) : null, expr:'serious' }); if (me) lfeSp(me, Math.min(w.x - 20, X - 30), Y, now, { moving:w.mv, expr:hit ? 'happy' : 'normal' });
      if (hit && Math.floor(now / 700) % 2 === 0) fxText('啪！', X + 6, Y - 22, '#fff', fz(8));
      if (lfeIn(el, 8800, 10400)) lfeSay(X + 24, Y - 46, '好！再一次！'); if (lfeIn(el, 10400, 12900)) lfeSay(X - 10, Y - 44, SIX('再一次。……剛才那下不對。', '剛、剛剛不算！再來！', '再來！！再來！！', '……還有啊。……來吧。', '我、我還可以……再一次！', '哈哈，又摔了！再一次！'), h);
      if (me && lfeIn(el, 12900, 15000)) lfeSay(X - 30, Y - 36, '加油！'); } },
  // ⑤ 零用錢：他害羞地來（或你叫他），你走過去把錢袋交給他
  callow:{ x:() => VD.office, dur:() => 10500, leg:'你拿零用錢給他', start:L => { L.me = lfeMe(); L.endX = L.X + 12; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, w = lfeW(el, 0, 2000, X + 70, X + 12), give = el >= 4400;
      lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:give ? 'happy' : 'blush' });
      if (me) { const m = lfeW(el, 2000, 3400, X, X - 2); ctx.save(); ctx.globalAlpha = lfeFade(el, 1800, 2400); lfeSp(me, m.x, Y, now, { moving:m.mv }); ctx.restore(); }
      if (!give) { if (el >= 2600) carePurse(X + 4, Y - 12); } else if (el < 6000) carePurse(X + 7, Y - 12);
      if (L.it.ask && lfeIn(el, 2000, 4400)) { lfeSay(X + 12, Y - 44, SIX('老闆……這個月，不夠用了。', '我不是缺錢！……只是剛好沒有。', '老闆！！我的錢包在哭！！', '……錢包，空了。', '錢、錢包空了……', '老闆你看，我的錢包會吹風！'), h); emoAt('害羞', X + 12, Y - 24, now); }
      else if (!L.it.ask && lfeIn(el, 2600, 4400)) lfeSay(X - 2, Y - 44, '拿著。這個月辛苦了。');
      if (el >= 4400) { emoAt('開心', X + 12, Y - 24, now); if (el < 9000) lfeSay(X + 12, Y - 44, SIX('……謝謝。每一枚我都會記得。', '……我、我會好好花的。謝啦。', '謝謝老闆！！今天吃肉！！', '……謝謝。我少出門，就省了。', '謝、謝謝……你都沒有問為什麼……', '謝謝老闆！錢包說它飽了！'), h); if (el >= 5000 && el < 6400) fxText('+100 金', X + 12, Y - 30 - (el - 5000) / 200, '#ffd860', fz(8)); } } },
  // ⑦ 拐杖／義足：你在事務所門口拿給他
  caid:{ x:() => VD.office, dur:() => 12500, leg:'你拿輔具給他', start:L => { L.me = lfeMe(); L.endX = L.X + 40; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, a = L.it.a || 0, got = el >= 5600, w = lfeW(el, 0, 2000, X + 70, X + 14), go = lfeW(el, 9000, 12500, X + 14, X + 50);
      if (me) { ctx.save(); ctx.globalAlpha = lfeFade(el, 1600, 2200); lfeSp(me, X - 4, Y, now, { expr:got ? 'happy' : 'normal' }); ctx.restore(); }
      const hx = el >= 9000 ? go.x : w.x; lfeSp(h, hx, Y, now, { moving:w.mv || go.mv, left:el < 9000, expr:got ? 'happy' : 'normal' });
      if (a === 0) { if (!got && el >= 2200) careCane(X + 4, Y - 2); else if (got) careCane(hx + (el >= 9000 ? 6 : -6), Y); }
      if (lfeIn(el, 2600, 5600)) { emoAt('驚訝', X + 14, Y - 24, now); lfeSay(X + 14, Y - 44, a === 0 ? SIX('拐杖……你幫我挑的？', '誰、誰說我需要這個……', '這是……給我的！？', '……連這個，都幫我想好了。', '我、我可以用嗎……？', '哇，我的第三隻腳！') : SIX('這是……魔導義足？', '這、這很貴吧……', '魔導義足！！……真的！？', '……老闆。這個，太多了。', '我、我真的可以嗎……', '這個……是我的新腳嗎！？'), h); }
      if (lfeIn(el, 5600, 9000)) lfeSay(X + 14, Y - 44, a === 0 ? SIX('走得動了。……謝謝你。', '……還算好走。……謝了。', '走得動！！老闆，追我！！', '……省了好多力氣。', '它、它扶著我耶……', '叩、叩、叩！走路有聲音！') : SIX('……跟以前一樣。跟以前一樣耶。', '……不要看我。現在不要。', '我能跑了！！我能跑了！！', '……原來，我一直很想走路。', '站、站起來了……沒有跌倒……', '我可以跳了！你看你看！'), h);
      if (el >= 9000) emoAt('開心', hx, Y - 24, now); } },
  // ②③ 送馬：你牽著綁蝴蝶結的馬在事務所門口等 → 他回來嚇一跳 → 摸馬、取名字
  chorse:{ x:() => VD.office, dur:() => 16500, leg:'你牽著馬在門口等他', start:L => { L.me = lfeMe(); L.endX = L.X + 20; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, hs = hsFix(L.it.hs || newHorse('you')), w = lfeW(el, 3000, 6000, X + 80, X + 22);   // §I5 12/22：名字是你取的，你告訴他，他喊一聲
      hsWith(hs, () => drawRideSpr(ctx, 'horse_stand', X + 4, Y + 1, el < 11600)); if (el < 11600) careBow(X + 3, Y - 13); else careBow(X + 1, Y - 13);   // 蝴蝶結綁在背上（原本蓋住馬的臉）
     
      if (me) lfeSp(me, X - 20, Y, now, { expr:el >= 6000 ? 'happy' : 'normal' });
      if (el < 3000 && me) lfeSay(X - 20, Y - 40, '（等他回來……）');
      if (el >= 3000) lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:el >= 8800 ? 'happy' : 'normal' });
      if (lfeIn(el, 6000, 8800)) { emoAt('驚訝', X + 22, Y - 24, now); lfeSay(X + 22, Y - 44, SIX('這匹馬……是給我的？', '給、給我？……騙人的吧。', '馬！！！是馬！！！', '……以後，不用走路了？', '牠、牠好大……牠喜歡我嗎……', '牠剛剛對我眨眼睛！'), h); }
      if (lfeIn(el, 8800, 11600)) lfeSay(me ? X - 20 : X + 4, Y - 44, `牠叫「${hs.name}」。……來，摸摸看。`);
      if (el >= 11600) { emoAt('戀愛', X + 4, Y - 22, now); if (el < 15500) lfeSay(X + 22, Y - 44, SIX(`「${hs.name}」。……以後，請多指教。`, `「${hs.name}」……跟我很配嘛。`, `「${hs.name}」！！我們去跑一圈！！`, `「${hs.name}」……你走慢一點喔。`, `「${hs.name}」……我也會怕，我們一樣。`, `「${hs.name}」！我們是好朋友了！`), h); lfeHearts(X + 10, Y - 26, el, now, 2); } } },
  // ⑧ 搬家：那個週末你扛箱子、他揹行李一起走到新住處
  cmove:{ x:() => { homeSync(H()); return VD.home; }, t:0, dur:() => 11000, leg:'你幫他搬家', start:L => { homeSync(H()); L.t = VT.home || 0; L.Y = V_WALK + VOFF[L.t]; L.me = lfeMe(); L.endX = L.X; L.endT = L.t; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, w = lfeW(el, 0, 4500, X - 80, X - 6), inA = lfeFade(el, 9000, 10500);
      ctx.save(); ctx.globalAlpha = 1 - inA; lfeBag(w.x - 9, Y); lfeSp(h, w.x, Y, now, { moving:w.mv, expr:'happy' }); ctx.restore();
      if (me) { lfeSp(me, w.x - 18, Y, now, { moving:w.mv, expr:'happy' }); if (el < 8000) akPut(ctx, akBox(), w.x - 17, Y + 1 - (w.mv && Math.floor(now / 160) % 2 ? 1 : 0)); else akPut(ctx, akBox(), X - 12, Y + 3); }   // §美-1 v23.09（第 23 條）：箱子抱在胸前（原本浮在頭上）
      if (lfeIn(el, 4500, 8000)) { lfeSay(X - 6, Y - 44, homeOf(h).k === 'cottage' ? SIX('一整間……真的可以住嗎？', '還、還不錯嘛。……很不錯。', '一整間！！都給我住！？', '……床。先讓我看床。', '門、門可以鎖耶……太好了……', '我要跟每個角落打招呼！') : SIX('自己的房間。……好安靜。', '還、還不錯嘛。……很不錯。', '我的房間！！我的！！', '……床。先讓我看床。', '門、門可以鎖耶……太好了……', '我要跟每個角落打招呼！'), h); emoAt('開心', X - 6, Y - 24, now); }
      if (me && lfeIn(el, 8000, 10500)) lfeSay(X - 24, Y - 44, '箱子放這裡喔'); } },
  // 三個月到了錢不夠：他自己揹著行李走回去
  cback:{ x:() => { homeSync(H()); return VD.home; }, t:0, dur:() => 8500, leg:'搬回原本的地方', start:L => { homeSync(H()); L.t = VT.home || 0; L.Y = V_WALK + VOFF[L.t]; L.endX = L.X; L.endT = L.t; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, w = lfeW(el, 0, 5000, X - 80, X - 4); lfeBag(w.x - 9, Y); lfeSp(h, w.x, Y, now, { moving:w.mv, expr:'sad' });
      if (el >= 5000) { lfeSay(X - 4, Y - 44, SIX('……搬回來了。謝謝你，讓我住過。', '……反正，我本來就住慣這裡。', '搬回來啦！！……有點擠！！', '……搬家好累。不搬了。', '……還是小房間，比較安心……', '我回來了！老房間，想我嗎！'), h); emoAt('難過', X - 4, Y - 24, now); } } },
});
// 你在現場時，左上那格寫你在哪
Object.assign(LFE_ME, { cdoc:n => `陪${n}去診所`, crehab:n => `陪${n}去做復健`, cpick:n => `去診所接${n}`, ctrain:n => `陪${n}去鬥技場特訓`, callow:n => `拿零用錢給${n}`, caid:n => `在事務所門口`, chorse:n => `牽著馬等${n}回來`, cmove:n => `幫${n}搬家` });
// 演的時候 lfeStart 收集的 ids 只看 D.ids；神殿那段的祭司在 start 裡補上（lifev 的 lfeDraw 會把用到的村民從街上收起來）
// 拄拐杖：他有拐杖（還沒換義足）時，在村子和野外走路都拄著
{ const s0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ const r = s0.apply(this, arguments);
  try { if (c === ctx && S && h === S.hero && h.aid === 1 && !lying && !(h.leg && horseOk(h)) && !(opt && (opt.scale || opt.atk || opt.atkT != null)) && !V.inside && heroMapRaw(h) === 'vil') { const left = opt ? opt.left : false; careCane(Math.round(x) + (left ? -6 : 6), Math.round(y)); } } catch (e) {}
  return r; }; }
