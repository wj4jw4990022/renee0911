// §A1 §B5 §F3 §F4 §I4　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · sim.js：狀態、每天的流程、戰鬥、傷病、事件、人際、委託、結局與下一代
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 狀態 =================　§B2 §B3 §B4
let S = null;
const H = () => S.hero;

function newHero(o = {}){
  const sex = o.sex || (chance(.5) ? 'm' : 'f');
  const cls = o.cls || pick(Object.keys(CLS));
  const t1 = o.trait || pick(TK); let t2 = o.trait2 || pick(TK); const OPP = { hot:['calm'], calm:['hot', 'rash'], brave:['careful', 'timid'], careful:['brave', 'rash', 'timid', 'cheery'], rash:['calm', 'careful'], timid:['brave', 'cheery', 'careful'] /* 跟謹慎不是相反，是太像 */, cheery:['careful', 'timid'] }; while (t2 === t1 || !o.trait2 && (OPP[t1] || []).includes(t2)) t2 = pick(TK);   // §B4 v22.84（Duet 五局第 4 局：熱血和冷靜同時出現）：主、副個性不抽相反的
  const perks = o.perks || (chance(.6) ? [pick(START_PERKS)] : []);
  const hh = {
    name: o.name || freeName(), sex, cls, trait:t1, trait2:t2, perks,
    lv:1, exp:0, job:0, br:null, born:S ? S.day : 0, age:START_AGE, ageNew:1,   // v21.28：ageNew＝出道年齡待抽（20～28）
    hp:1, sta:80, mood:65, stress:15, trust:o.trust || 55, health:100, wallet:30,
    wpn:o.wpn || 0, arm:0, pots:5, staPots:0, mpPots:3,   /* §D3 12/20（方絢「開局勇者身上有 5 罐紅藥水、3 罐藍水」）：原本血量 2、魔力 0 */
    act:'idle', actDays:0, zone:-1, mission:null,
    bedDays:0, goneDays:0, strikeDays:0, slackDays:0, restStreak:0, friends:0, kills:0, bossKill:0,
    goal:o.goal || pickGoal(t1), sentHome:0, readyKid:0, kidWish:o.kidWish || pickKid(), house:0,
    honest:clamp(ri(20, 95) + (t1 === 'loyal' ? 15 : 0), 5, 100), clues:0, revealed:false,
    overconf:+(1 + rand(0, .15) + (t1 === 'brave' || t1 === 'hot' ? .15 : 0) - (t1 === 'careful' ? .1 : 0)).toFixed(2),
    burn:0, workStreak:0, stab:0, visit:0, st:{ self:0, forced:0, dgr:0, work:0, days:0, moodSum:0, heard:0, ignored:0, cared:0 },
    mem:[], charms:o.charms || [], partner:null, married:0, child:null, together:0, socialCd:4, boost:0,
    zonesSeen:[0,0,0,0,0,0,0], wish:null, nextWish:6, humanCd:3, carefulNext:0, scolded:0, talked:{}, lastHurt:-99,
    x:GX, y:GY, tx:GX, ty:GY, target:null, flash:0, bubble:null, alpha:1, log:[], gen:o.gen || 1, master:o.master || null,
  };
  hh.hex = rollHex(t1, t2); hh.honest = hh.hex.H; hh.des = rollDes(hh.goal); hh.desK = [0, 0];   // v19.34（B4-3）：在乎的事露出了沒
  if (!o.kidWish && dw(hh, 'family') && chance(.7)) hh.kidWish = 'want';
  hh.said = sayGoal(hh.goal, hh.honest);
  return hh;
}
function newGame(keepMeta){
  const meta = keepMeta || { gold:500, wall:[], gen:1 };
  S = { v:3, m10v:1 /* §K1：不是更新前的舊存檔 */, bqf:1 /* §節-1-1：新的一局不用找卡住的「？」 */, scr5:1, scr5g:1 /* §E1-5a：新的一局沒有舊卷軸要換算 */, wk:0, wk2:1, ck2:1, sm30:1 /* §E3-3 */, exam:0, rep:60, agDone:0, queue:[], agTasks:[], agDay:-99, debtDays:0, fame:0, office:{ gym:0, lounge:0, intel:0, guest:0, dorm:0 }, clinicLv:0, cl15:1 /* §H3-2 */, of5:1, rivals:RIVAL_AG.map(n => ({ n, fame:0 })), npcs:makeNpcs(), gold:meta.gold, day:0, t:0, speed:1, paused:false, cut:30, plan:0, msgs:[], q:null, qq:[], offers:[], offerDay:-99,
        wall:meta.wall, gen:meta.gen, featNew:(meta.gen || 1) > 1 ? 0 : 1, featOpen:[], tut:(meta.gen || 1) > 1 ? null : { on:1, d:[], k:[], m1:1 },   /* v20.45：只有第一代慢慢開；換代後全開 */ hero:null, lastSave:Date.now(), unread:0 };
  S.finG0 = S.gold;   // v21.65：第一個月的帳要從開局的錢算起，不然月結卡會寫「這個月多了 0 金」
  return S;
}

// ================= 衍生數值 =================　§B2 §H2 §C2-3
const T = h => TRAITS[h.trait];
const hasP = (h, k) => h.perks.includes(k);
function power(h){   // v18：新戰鬥系統的戰力（js/combat.js power2：九種能力合起來）
  let p = power2(h);
  if (typeof stT === 'function' && stT('guild', 0)) p *= 1.15; else if (typeof stT === 'function' && stT('guild', 2)) p *= 1.08;   // v21.20：第一位勇者的劍
  return p;
}
// v22.66（12/18 討論決定 4，方絢確認）：畫面上的戰力（含建議戰力）×100；擠的地方超過一千寫 1.0k，勇者詳細頁、裝備頁、強化卡寫完整數字（full）。程式裡比大小照舊用原本的數
const pwN = (v, full) => { const n = Math.round((v || 0) * 100); return !full && n >= 1000 ? (n / 1000).toFixed(1) + 'k' : fmt(n); };
const maxHp = h => Math.round(hStats(h).hp);
const ch = (h, k) => { const V = (S && S.vault) || {}; let a = 0; for (const c in V) { const T = TREASURES[c]; if (T && T[k] && V[c]) a += T[k] * (1 + .2 * ((V[c].lv || 1) - 1)); } return a; };   // §E2-1（方絢 1/1）：寶物庫裡有的全部算，每一位勇者都受用（原本只算他身上帶的 3 個；h 不再用到）；每升一級效果 +兩成；鎮店之寶不在 TREASURES 裡，不會算進來
const npc = id => S.npcs.find(x => x.id === id) || S.op && Object.values(S.op).find(x => x.id === id) || undefined;   // S.op：六區據點的人（§F3-發-據 opost.js）
const friendsN = () => S.npcs.filter(x => x.alive && x.role !== 'rival' && x.aff >= 50).length;
const rankOk = i => S.fame >= RANKS[i][0] && (S.agDone || 0) >= AG_GATE[i] && (i < 6 || S.bossDone);
const examLv = i => i >= 3 && i % 3 === 0;   // 這一級要考核
const examNeed = i => i < 3 ? 0 : i - i % 3;   // 這一級所在階段的考核等級
// v22.46（開發者 12/16「升格考核改為開通的地區或層」選甲「開通下一區或下一層就算考過」）：不再派考核任務、不再出考核的精英怪；
// 升級要的其他條件都到了之後，他下一次開通新的一層（藤蔓長出來）或打倒守門開了下一區，就算考過。全部都開完了就在月底直接算過
const examDue = () => { const nx = rankOf() + 1; return nx < RANKS.length && examLv(nx) && rankOk(nx) && (S.exam || 0) < nx ? nx : 0; };
function examByOpen(where){ const nx = examDue(); if (!nx) return; const r0 = rankOf(); S.exam = nx; S.examCd = 0; const r1 = rankOf();
  if (r1 > r0) { rkEv(`${where ? where + '，' : ''}公會認可了實力：通過升格考核！你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`, r0); if (r1 >= UNLOCK.legend) S.legend = 1; }
  else ev('good', '考核通過', `${where ? where + '，' : ''}公會認可了實力：通過升格考核`);
  addFame(30 + nx * 15);   // 考核那行先寫，這筆名聲又升一級的話接在後面
  logLife('通過升格考核'); if (!offline && r1 > r0) { const tell = () => { if (typeof GWIN !== 'undefined' && GWIN) { setTimeout(tell, 500); return; } gladSay('考核過了！事務所要升格了！'); }; setTimeout(tell, 2500); } }   /* 勝利畫面演完才說，不然頭上那句會被收掉 */   // 檢查員 12/16：晚一點講，不跟開路那句疊在一起
const rankOf = () => { let r = 0; for (let i = 1; i < RANKS.length; i++) { if (rankOk(i) && (S.exam || 0) >= examNeed(i)) r = i; else break; } return r; };   // 王都經紀公司以上：旗下勇者要打倒過魔王
const unlockMsg = r => r >= RANKS.length - 1 ? '。這是一個經紀人能走到的最高處' : `，委託報酬變高了${rkOpen(r) ? `，還開了：${rkOpen(r)}` : ''}`;   // v21.86：跟等級小卡用同一份（office9.js 的 RK_OPEN）
// §H2-演 名聲以外的條件（代表作件數、打倒魔王）最後才補齊的升格，也要通知（原本只有加名聲那一刻會看，等級悄悄變了、什麼都沒說）
function rkUp(fn){ const r0 = rankOf(); fn(); const r1 = rankOf(); if (r1 > r0) rkEv(`你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`, r0); }
function addFame(v){ if (v > 0 && S.vault && S.vault.medal) v *= 1 + .05 * S.vault.medal.lv; if (v > 0 && typeof stT === 'function' && stT('noble', 0)) v *= 1.1;   /* v19.9：王國勳章 */ if (typeof pfAdd === 'function') pfAdd(PF_WHO || H(), v); const r0 = rankOf(); S.fame = Math.max(0, S.fame + v); const r1 = rankOf(); if (r1 < r0) rkDown(r0, r1); /* §H2-演 */ if (r1 > r0) { rkEv(`你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`, r0); if (r1 >= UNLOCK.legend) S.legend = 1; } }
function affAdd(id, v){ const n = npc(id); if (!n || !n.alive) return; const b = n.aff;
  if (v > 0 && n.role !== 'rival') v *= (.7 + .6 * hx(H(), 'X')) * compat(H(), n);   // 外向的人交朋友快，合得來的人好得快
  n.aff = clamp(n.aff + v, 0, 100);
  if (b < 50 && n.aff >= 50 && n.role !== 'rival') wishHook('friend');
  if (b < 50 && n.aff >= 50 && n.role !== 'rival' && n.id !== H().partner && n.frG !== (H().gen || S.gen)) { n.frG = H().gen || S.gen;   /* §F3-發：一位勇者跟一個人只說一次 */ ev('good', '朋友', `${H().name}和${n.title}${n.name}變成朋友了`); logLife(`和${n.name}成為朋友`); } }
function remember(k, o = {}){ const h = H(); h.mem.push({ k, d:S.day, ...o }); if (h.mem.length > 30) h.mem.shift(); if (KEEP_M[k]) keep(KEEP_M[k][0], KEEP_M[k][1]); }
// ================= v21.26：勇者記得你（開發者 12/11；清單 docs/勇者經紀人_勇者記得你_清單草稿.md） =================　§I1-3
// 只記「你和他之間的事」，一件一輩子記一次、不會自己變淡；c＝6 類（結局主題用），g＝他感激的寫法，b＝他過不去的寫法
const KEEP_C = { life:'救命', money:'錢', fam:'家人', heart:'心裡話', back:'挺他', free:'放手' };
const KEEP = {
  dying:  { c:'life',  g:'他倒下快死了，你花大錢請神官救他', b:'他倒下快死了，你沒有出錢救他' },
  plague: { c:'life',  g:'他染上流行病，你買藥給他', b:'他染上流行病，你沒有買藥' },
  forced: { c:'life',  b:'他說太危險，你還是叫他去，結果受了重傷' },
  allow:  { c:'money', g:'他錢包快見底的時候，你塞了零用錢給他' },
  room:   { c:'money', g:'你出錢讓他住好一點的房間' },
  debt:   { c:'money', g:'他請客欠了錢，你幫他還清', b:'他請客欠了錢，你叫他自己想辦法' },
  gear:   { c:'money', g:'他想換裝備，你整套出錢', b:'他想換裝備，你叫他自己出' },
  cut:    { c:'money', g:'他來談抽成，你答應了', b:'他來談抽成，你拿合約壓他' },
  priv:   { c:'money', g:'他私下賺了點錢，你讓他全部留著', b:'他私下賺了點錢，你抽走一半' },
  mom:    { c:'fam',   g:'他家人病危，你讓他馬上回家', b:'他家人病危，你沒讓他馬上回家' },
  draft:  { c:'fam',   g:'王國要徵召他，你替他擋下來', b:'王國要徵召他，你讓他去了' },
  dream:  { c:'heart', g:'他說出真正想要的人生，你聽他說完了' },
  promise:{ c:'heart', g:'你答應他的事，做到了', b:'你答應他的事，沒有做到' },
  wish:   { c:'heart', g:'他的心願，你幫他實現了', b:'他說過的心願，你沒放在心上' },
  scandal:{ c:'back',  g:'醜聞的時候，你站在他那邊', b:'醜聞的時候，你公開跟他切割' },
  hop:    { c:'back',  g:'別家來挖角，你好好開條件留他' },
  self:   { c:'free',  g:'他自己接了案子，你讓他做主', b:'他自己接了案子，你叫他取消' },
  nego:   { c:'free',  g:'他不想接的案子，你答應做完放他假', b:'他不想接的案子，你硬要他去' },
  love:   { c:'free',  g:'他想告白，你叫他去', b:'他想告白，你叫他專心工作' },
  retire: { c:'free',  g:'他說想退休，你好好送他', b:'他說想退休，你說他合約還沒到' },
};
const KEEP_M = { saved:['dying', 1], forced:['forced', 0], familyOk:['mom', 1], familyNo:['mom', 0], familyLate:['mom', 0], reveal:['dream', 1], promiseKept:['promise', 1], promiseBroken:['promise', 0], wishOk:['wish', 1], wishFail:['wish', 0], backed:['scandal', 1], betrayed:['scandal', 0], stayed:['hop', 1] };
let KEEP_P = null, SAY_L = null, KEEP_CLR = 0;
const keepSync = () => { if (KEEP_CLR) return; KEEP_CLR = 1; Promise.resolve().then(() => { KEEP_P = null; SAY_L = null; KEEP_CLR = 0; }); };   // 同一次選擇裡他說的那句話＝卡片上的話
function keepSay(t){ if (KEEP_P && !KEEP_P.q) KEEP_P.q = String(t).slice(0, 40); SAY_L = t; keepSync(); }
function keep(k, good, d){ try { const h = H(), B = KEEP[k]; if (!h || !B || !(good ? B.g : B.b)) return; h.keep = h.keep || []; if (h.keep.some(x => x.k === k)) return;
  const e = { k, s:good ? 1 : -1, d:d != null ? d : S.day, q:d == null && SAY_L ? String(SAY_L).slice(0, 40) : '' }; h.keep.push(e); if (d != null) return;
  KEEP_P = e; keepSync(); if (!offline && typeof toast === 'function') setTimeout(() => toast('◆ 他會記得這件事'), 50); } catch (e) {} }
function keepFill(h){ if (!h || h.keepF) return; h.keepF = 1; (h.mem || []).forEach(m => { const x = KEEP_M[m.k]; if (x) keep(x[0], x[1], m.d); }); }   // 舊存檔：把以前記得的事補進來（沒有當時的話）
// ---------- v21.28：勇者記得你 第二步——他在相關的時刻提起（開發者 12/11：只說一句、你不用回；一件最多三次） ----------　§I1-3
// 三句＝[當下碰到同樣的事, 整數的日子回頭看, 大事的時候總結]；at＝第一次會在什麼情況提（hunt 出門打怪、hurt 受傷、money 月底算錢、talk 你陪他、free 他自己安排）
const KEEP_E = {
  dying:  { at:['hunt', 'hurt'], g:['出門前我都會想到那次……是你把我救回來的', '這一年我能站在這裡，是因為那天你沒有猶豫', '我這條命有一半是你給的。今天這個，也有你的一半'],
            b:['……上次我倒在那裡的時候，你沒有來', '有時候我會想，那天要是沒有路過的人，我現在在哪', '我走到今天了。那天的事，我還是沒忘'] },
  plague: { at:['hurt'], g:['又躺下了……上次生病，藥是你買的，我記得', '那次的藥很貴吧。你一句都沒提過', '那年生病你顧著我。這種事我不會忘'],
            b:['又躺下了。上次生病，我是自己熬過來的', '那次發燒，我一個人躺了好幾天', '我身體好不好，你大概沒放在心上過'] },
  forced: { at:['hunt', 'hurt'], b:['……這次讓我自己看情況，好嗎。上次的傷我還記得', '那次我說太危險，你還是叫我去。疤還在', '我學會了一件事：危不危險，我得自己判斷'] },
  allow:  { at:['money'], g:['月底了……上次錢包見底，是你塞錢給我的', '那次的零用錢我沒亂花，買了吃的，吃得很飽', '我最窮的時候，是你先伸手的'] },
  room:   { at:['money'], g:['有床睡真好。這是你幫我換的，我知道', '那三個月我睡得很好。打怪都比較有力氣', '你讓我住過好房間。那時候我才覺得，自己是被當一回事的'] },
  debt:   { at:['money'], g:['月底我都會算一下錢……我沒再亂花了，真的', '那筆債是你還的。我一直想著要賺回來給你', '我欠過你一大筆。不只是錢'],
            b:['月底了。上次那筆債，我是自己扛的', '那陣子在還債，我每天晚上都在洗碗', '最難的時候我是一個人過的。所以現在我也不太敢靠誰'] },
  gear:   { at:['hunt'], g:['這身裝備是你出的錢，我每天都有擦', '穿著你買的裝備，我比較敢往前站', '我的第一套好裝備是你給的。它救過我不只一次'],
            b:['這身是我自己存錢買的。穿起來特別重', '那次你叫我自己出。我存了很久', '我的東西都是自己掙的。這樣也好，不欠誰'] },
  cut:    { at:['money'], g:['月底分錢的時候我都會想到，你那次很乾脆就答應了', '你讓的那幾成，我有好好存起來', '你沒有在錢上虧待過我。這個我記得'],
            b:['月底分錢……算了，合約就是合約', '那次你拿合約壓我。我後來就不太敢開口了', '我們之間一直是合約在說話。你有發現嗎'] },
  priv:   { at:['money'], g:['那次我偷接的外快，你讓我全留著。謝啦', '你沒跟我計較那筆錢。我反而不好意思再偷接了', '你信得過我，我才信得過你'],
            b:['我現在賺的每一塊都先報給你了。免得又被抽一半', '那次你抽走一半。我記到現在', '你算得很清楚。我也學會算清楚了'] },
  mom:    { at:['talk'], g:['家裡來信了，都好。那次你讓我馬上回去，我一直很感激', '要不是你那天點頭，我會後悔一輩子', '我家的人到現在還會問起你。他們說你是好人'],
            b:['……家裡來信了。那天如果我有回去就好了', '每年到這個時候，我都會想到那天你沒讓我走', '有些事錯過就沒有了。那天的事，我放不下'] },
  draft:  { at:['hunt'], g:['邊境現在應該很冷吧……還好那次你替我擋下來', '你為了我得罪王國。這不是小事', '那年你護著我。我一直想找機會還你'],
            b:['邊境的風我到現在還記得。那次你讓我去了', '在邊境那三個月，我常想你怎麼沒留我', '國家叫我去，你也叫我去。那時候我就知道自己是幾兩重'] },
  dream:  { at:['talk'], g:['那件事我只跟你說過。你沒有笑我', '我還在往那個方向走。你記得吧，我說過的', '那天我說出口以後，它才變成真的。謝謝你聽完'] },
  promise:{ at:['talk'], g:['你說到做到。所以你說的話我都信', '你答應我的事沒有漏過。這種人不多', '你沒騙過我。一次都沒有'],
            b:['……你上次也說好。後來呢', '你答應過的事，我有在記', '我學會了不要太期待。這樣比較不會難過'] },
  wish:   { at:['talk'], g:['上次那個心願……真的實現了。我到現在想到還會笑', '你把我隨口說的話當真。我嚇了一跳', '我的願望你一直放在心上。我知道'],
            b:['我以前說過想做的那件事……算了，沒事', '那個心願我後來就不提了', '我說過的話，大概風一吹就散了吧'] },
  scandal:{ at:['talk'], g:['外面又在亂傳了。不過我不怕，上次你站在我這邊', '全世界都在罵我的時候，只有你沒走', '那次你賭上事務所的名聲挺我。我一輩子記得'],
            b:['外面又在傳了。這次你打算怎麼辦？跟上次一樣嗎', '被你切割那天，我才知道自己只是商品', '我的名聲是我自己一點一點掙回來的。不是靠誰'] },
  hop:    { at:['money'], g:['別家開的條件其實不差。可是你留我的時候很認真', '我留下來了。到現在也不後悔', '有人來挖我的時候，你沒有拿合約壓我。所以我還在這裡'] },
  self:   { at:['free'], g:['這個我想自己決定……你上次也是讓我自己來', '你讓我自己做主的那次，我做得不錯吧', '你肯放手，我才長得大'],
            b:['……我自己安排的，你大概又會叫我取消吧', '那次你叫我取消。我其實準備很久了', '我的事我想自己決定。這句話我忍很久了'] },
  nego:   { at:['free'], g:['這個做完，記得你說的假喔。上次你有守信用', '你肯跟我談條件。這樣我做得比較甘願', '你把我當人在談，不是當工具在排'],
            b:['……又是我不想接的。反正說了也沒用', '那次我說不想去，你說一定要去', '我說「不」的時候，你有聽過嗎'] },
  love:   { at:['talk'], g:['那天要不是你推我一把，我大概到現在都不敢開口', '你叫我去告白的。現在想起來，還好有去', '我現在不是一個人了。這也有你的份'],
            b:['……那個人後來跟別人走得很近。算了', '你叫我專心工作。我有專心，只是有點空', '有些事不是工作可以補的'] },
  retire: { at:['hurt'], b:['膝蓋又在痛了。我上次跟你說過的', '你說合約還沒到。我有在數日子', '我的身體是我的。這件事你一直沒聽懂'] },
};
function keepSayE(b, i){ const h = H(), E = KEEP_E[b.k], L = E && (b.s > 0 ? E.g : E.b); if (!L || !L[i] || offline) return false;
  say(L[i]); b.n = i + 1; b.eD = S.day; (b.e = b.e || []).push({ d:S.day, q:L[i] }); h.keepE = S.day; return true; }
const keepGap = h => h.keepE == null || S.day - h.keepE >= 2;   // 兩次提起至少隔兩個月
// 第一次：碰到同樣的情況
function keepEcho(tag){ try { const h = H(); if (!h || offline || !h.keep || !keepGap(h) || S.q) return;
  const c = h.keep.filter(b => !(b.n > 0) && S.day - b.d >= 2 && KEEP_E[b.k] && KEEP_E[b.k].at.includes(tag)); if (!c.length || !chance(.5)) return; keepSayE(c[0], 0); } catch (e) {} }
// 每個月看一次：整數的日子說第二次；放了半年都沒碰到同樣的情況，就自己提第一次（每件一定提到一次）
function keepTick(){ try { const h = H(); if (!h || offline || !h.keep || !keepGap(h) || S.q || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const m = (S.day - (h.joined ?? h.born ?? 0)) % 12;
  if (m === 0 || m === 6) { const c = h.keep.filter(b => b.n === 1 && S.day - b.eD >= 2); if (c.length) { keepSayE(c[0], 1); return; } }
  const old = h.keep.filter(b => !(b.n > 0) && S.day - b.d >= 6 && KEEP_E[b.k]); if (old.length && chance(.3)) keepSayE(old[0], 0); } catch (e) {} }
// 大事（轉職、打倒魔王、退休前）：說最重的一件的第三句——過不去的先說
function keepBig(){ try { const h = H(); if (!h || offline || !h.keep) return; const c = h.keep.filter(b => b.n === 2).sort((a, b) => a.s - b.s); if (c.length) keepSayE(c[0], 2); } catch (e) {} }
const ratio = (h, D) => power(h) / D;
function danger(r){ return r >= 1.3 ? { k:'g', n:'安全', i:0 } : r >= .85 ? { k:'o', n:'有風險', i:1 } : { k:'r', n:'九死一生', i:2 }; }
const expNeed = lv => Math.round(15 * Math.pow(lv, 1.7) * (lv <= 8 ? 1 : Math.max(.45, 1 - (lv - 8) * .05)));   // v21.22（節-2 甲）：Lv9 以後要的經驗慢慢變少，Lv19 起少一半多
const jobName = h => jobName2(h);
const ym = d => `${Math.floor(d / 12) + 1} 年 ${d % 12 + 1} 月`;
const pron = h => '他';   // v18.19（11/30 20:30 開發者）：不分男女，統一用「他」

// ================= 訊息 =================　§K2-10 §K3
// v19.36（定案草圖 07-03）：紀錄分隔線寫「時段・地點」：野外寫「森林 ①」、村子裡寫在哪棟（家寫「阿雷的家」）、大事寫事務所
function locName(h){ try { if (!h) return ''; try { if (DR) return '事務所'; } catch (e) {}
  const mp = typeof inVil === 'function' && inVil(h) ? 'vil' : typeof heroMap === 'function' ? heroMap(h) : 'vil';
  if (mp !== 'vil') { const m = h.act === 'mission' && h.mission ? h.mission : null, z = m ? m.z : h.zone, c = m ? (m.cell || 0) : (h.cell || 0); return z >= 0 && ZONES[z] ? `${ZONES[z].n} ${'①②③④'[c] || ''}`.trim() : '野外'; }
  const k = typeof V !== 'undefined' && V ? V.inside : null; if (k === 'home') return `${h.name}的家`; if (k === 'office') return '事務所';
  if (k && typeof VLAY !== 'undefined') for (const L of VLAY) { const f = (L[1] || []).find(x => x[0] === k); if (f) return String(f[1]).replace(/^你的/, ''); }
  return '村子'; } catch (e) { return ''; } }
// §節-1-1（方絢 1/2「只修重複」）：紀錄更新跳錯時記下來、照樣往下走，不讓回答問題的結果算到一半就停
function errSee(e){ try { if (typeof frameErr === 'function' && document.readyState !== 'loading') frameErr(e); else console.warn(e); } catch (x) {} }   // 剛開遊戲、檔案還沒載完時的不算（main.js boot 會補畫）
const feedUp = () => { if (offline) return; try { renderFeed(true); } catch (e) { errSee(e); } };
function addMsg(kind, text, tag){
  if (tag) { S.stat = S.stat || {}; S.stat[tag] = (S.stat[tag] || 0) + 1; if (/^自己|^自費/.test(tag) && tag !== '自己安排' && S.hero) { const hb = S.hero.buys = S.hero.buys || []; hb.push({ d:S.day, t:text, k:tag }); if (hb.length > 30) hb.shift(); } }
  text = byeNm(text);   /* v21.56：換人接手後，台詞裡寫死的名字換成現在的人（js/bye.js） */ const M = { k:kind, t:text, g:tag || '', d:S.day, hr:Math.round(hourOf() * 6) / 6 }; try { M.w = dk(); } catch (e) {} if (kind.startsWith('ev') && typeof evShort === 'function') try { const sh = evShort(tag, M.t, kind); if (sh && sh !== M.t) M.s = sh; } catch (e) {}   /* 動態頁短句（12/15，js/evshort.js）：一行先顯示短句，點開看原句 */   /* 動態頁（12/15 草圖甲）：記第幾週，才分得出「今天」和「這個月」 */ if (kind === 'hero' || kind === 'me') M.loc = locName(H()); if (kind === 'hero' && S.hero) { M.who = S.hero.name; M.gen = S.gen || 1; }   /* v21.26：換代以後，前一代說過的話還是掛他的名字 */ try { if (DR && DR.id) M.bg = DR.id; } catch (e) {}   // v19.36（定案草圖 07-03）：對話記地點；大事裡的話收成一張卡
  S.msgs.push(M);
  if (S.msgs.length > 80) S.msgs.splice(0, S.msgs.length - 80);
  feedUp();
}
let SAYQ = null;   // v17.9：結算時先收起來，晚上才說
let TALKN = 0;   // v20.85（開發者 12/8「自言自語依建議拿掉」）：在對話裡（回答問題、你找他、大事）說的話才寫進訊息列；其他自言自語只冒泡泡
const talkNow = () => { if (TALKN > 0) return true; try { return !!(DR && DR.id); } catch (e) { return false; } };
const say = text => { if (!text || H() && H().jl /* §惡-8 他在牢裡，只在去看他那頁說話 */) return; text = byeNm(typeof heroSay === 'function' ? heroSay(text) : text); if (typeof momSay === 'function' && (text = momSay(text)) == null) return;   /* §I2-5b 剛知道的那一週、媽媽過世後 */ if (S && H() && !famTell() && !famOk(text)) { if (!talkNow()) return; text = '……沒事，我只是想到家裡的事。'; }   /* §B7 跟家人紀錄對不上的話不說；回答你的話一定有聲音 */ keepSay(text);   // v20.91：照他的說話風格換說法（js/voice_hero2.js）
  if (SAYQ) { SAYQ.push(text); return; } if (S) { S.recentL = S.recentL || []; S.recentL.push(text); if (S.recentL.length > 90) S.recentL.shift(); } if (talkNow()) addMsg('hero', text); bubble(text); };   // v17.110：長句在泡泡裡換兩行（map.js drawBubble）
const sys = text => addMsg('sys', text);
// v21.51（開發者 12/13 說「修」）：旁白裡玩家要看得到的那幾句（問的那件事、他自己決定了什麼），下面訊息列和「對話」都寫；其他旁白照舊不顯示
const sysSee = text => { addMsg('sys', text); const m = S.msgs[S.msgs.length - 1]; m.see = 1; m.loc = locName(H()); feedUp(); };
const ev = (kind, tag, text) => { addMsg('ev ' + kind, text, tag); if (typeof statEv === 'function') statEv(kind, tag); epFromEv(tag, text); if (kind === 'good' && S && H()) { H().goodDay = S.day; H().goodWk = dk(); } if (typeof lifeEv === 'function') try { lifeEv(kind, tag, text); } catch (e) {} };   // v17.101：goodDay＝最近一次好事（互動看時機用）
function logLife(text){ H().log.push({ d:S.day, age:H().age, t:text }); }
// v17.27：泡泡不放進存檔。舊版把「顯示到什麼時候」存進存檔，那個時間是用這次開頁面後的計時，重新打開頁面計時歸零，舊的那句就會一直卡在頭上
const BUB = { q:[], cur:null, h:null };
function bubble(t){ if (typeof offline !== 'undefined' && offline) return; if (typeof GWIN !== 'undefined' && GWIN && !GWIN.said) return;   /* 打贏守門的畫面演到一半：頭上只留給路開了那句（gwin.js gwSay） */ const h = H(); if (BUB.h !== h) { BUB.h = h; BUB.q = []; BUB.cur = null; } bubPart(bubSplit(t)).forEach(x => BUB.q.push(x)); while (BUB.q.length > 6) BUB.q.shift(); }
// v23.04（方絢 12/21，Duet v23.03 第 1、4、5 局：第一句太長被截成「我什…」、4 秒就換下一句）：一個泡泡最多兩行（約 20 個字），太長的在標點切成兩三句接著講
function bubSplit(t){ const c = [...String(t)], MX = 20; if (c.length <= MX + 2) return [t]; const out = []; let a = [];
  for (let i = 0; i < c.length; i++) { a.push(c[i]); const rest = c.length - i - 1;
    if (a.length >= 8 && '，。！？…：；'.includes(c[i]) && !'，。！？…）」、：；'.includes(c[i + 1] || '') && (a.length >= MX - 6 || rest <= 4 ? rest > 2 : false)) { out.push(a.join('')); a = []; continue; }
    if (a.length >= MX && rest > 2) { let k = a.length - 1; while (k > 6 && (!'，。！？…：；、'.includes(a[k]) || (a[k + 1] || c[i + 1]) === '…' /* 「……」不切成兩半 */)) k--; if (k > 6) { out.push(a.slice(0, k + 1).join('')); a = a.slice(k + 1); } else { out.push(a.join('')); a = []; } } }
  if (a.length) out.push(a.join('')); return out.filter(x => x.trim()); }   // v17.15：排隊顯示

const Q_OUT = ['duel', 'purse', 'shady', 'raid', 'kidnap'];
// v20.75（開發者 12/7「明明躺在診所裡，跳出對手要挑戰」）：排隊的問題輪到時，躺在診所就先跳過要他人在外面的事（決鬥、撿錢包、守村…），出院再問
// v20.82（開發者 12/7「跳出來的頻率太高」選甲）：一天最多問 1 題；重要的（大事、受傷、委託、感情……）照問，下面這些小事額度用完就不問，交給他自己決定（跟你不說話一樣）
const Q_MINOR = ['daily', 'lzJoin', 'interview', 'favor', 'selfTask', 'visitNpc'];
const qUsed = () => S.qN && S.qN.d === dk() ? S.qN.n : 0;   // v21.49（開發者 12/12 選甲）：小事額度照週，一週 1 題
const Q_FOLLOW = ['lzTalk'];   // 接著上一題問的（陪他去了、到了地方再問一句），算同一題
function qCount(){ if (typeof statPop === 'function' && statPop('q') && S.q) S.q.stc = 1;   /* v21.49：記下這題算過，轉成大事時退掉（statUnq） */ if (S.q && Q_FOLLOW.includes(S.q.key)) return; S.qN = { d:dk(), n:qUsed() + 1 }; }
function qSkip(q){ if (q.mt /* 換月排著的：一定問得到 */ || q.pk /* 問過一次、收回來等卡片看完的：額度算過了 */ || !Q_MINOR.includes(q.key) || qUsed() < 1 || ((typeof t1On === 'function' && t1On()) && (q.data || {}).id === 't1eat')) return false;   /* v22.58：新手第一個月那個固定泡泡不算額度 */ if (q.key === 'selfTask' && (S.autonomy || 'ask') === 'ask') return false;   /* v22.53（第 6 件甲）：方針「先問我」時，他想接委託一定問，不算小事額度 */ if (typeof mealQ === 'function' && mealQ(q)) { mealUnask(q); return true; } if (typeof dqUnseen === 'function') dqUnseen(q);   /* v23.06：早餐那題額度用完＝沒問成，不算問過、不替你選 */ try { (QH[q.key] || (() => {}))(-1, q.data); } catch (e) { console.error(e); } return true; }
// v21.00（開發者 12/8「勇者明明回老家，卻跳出問題要選擇」）：他人不在（回老家、失聯、私事……）時，他當面問你的題先排著，回來再問；別人來找你的照問
function qAway(q){ try { const h = H(); if (['tStrat', 'tAdv'].includes(q.key) && (S.tourShow || (S.tour && S.tour.wait))) return false;   /* §A2-5-2：武鬥大會要怎麼打，人在王都（分部、大競技場）也當場問 */ if (q.key === 'trip' && h && h.act === 'post' && h.postZ === 2) return false;   /* §F3-洞-先問：他在分部等你回答，當場問 */ return !!(h && typeof heroHidden === 'function' && (heroHidden(h) || RAID) /* 夜襲演的那幾秒不出題，等他忙完 */ && typeof qWho === 'function' && (qWho(q) || {}).hero); } catch (e) { return false; } }
const fstPend = () => !offline && !!S && (S.lfeQ || []).some(x => x.k === 'first');   // v23.13：新來的第一天還沒演：問題、串門子、小偷都先等
// §K0-1-1（方絢 12/24 看過順序表選「照順序表改，一起推上線」）：頒獎、月結卡、年終卡還沒看完，或剛關掉 6 秒內，他的問題先排著（原本會在卡片底下問，看不到）
let HOLD_AT = -1e9, AW_END = -1e9;
const awBusy = () => !offline && !!S && typeof AW_ON !== 'undefined' && (AW_ON || S.awM ? (AW_END = performance.now(), true) : performance.now() - AW_END < 6000);
const popHold0 = () => !offline && !!S && !!(MC_W || mcAgain() || S.f9Yr || AW_ON || S.awM || mcOpen()), popHold = () => popHold0() ? (HOLD_AT = performance.now(), true) : !offline && performance.now() - HOLD_AT < 6000;
setInterval(() => { try { popHold(); awBusy(); } catch (e) {} }, 300);
let MTURN = 0;   // 正在換月那一刻：會演成整頁劇情的問題（退休、家裡來信、醜聞……）先排著，等這個月的卡片和頒獎排好再問，不會搶先開起來
// §J5-序（方絢 12/24 看過順序表選「照順序表改」）：換月一律先跳月結卡。MTURN 是 2＝這次換月會跳月結卡或年終卡：這一刻冒出來的問題照樣佔著「正在問」的位子（別的事才不會多擲），
//   只是先不畫出來；換完月收回隊伍（mtEnd），卡片看完隔 6 秒再一個一個問。順序：急報、武鬥大會、拍賣會、其他
const mtCard = () => { if ((S.day + 1) % 12 === 0) return true; const a = S.mSnap; return !S.mcQuiet && !!a && a.d === S.day && (a.gen == null || a.gen === S.gen); };   // 條件跟 monthcard.js monthTurn 一樣；過年那次是年終卡
const MT_ORD = { kidnap:0, tStrat:1 }, mtRank = q => q.mt && MT_ORD[q.key] != null ? MT_ORD[q.key] : 2;
function mtEnd(){ const m = MTURN; MTURN = 0; if (m !== 2) return; const h = H(), gone = !h || ['dead', 'retired', 'left', 'dying'].includes(h.act); S.qq = S.qq || [];
  if (S.q && S.q.mt) { const q = S.q; S.q = null; q.pk = 1; S.qq.unshift(q); } if (gone) S.qq = S.qq.filter(q => !q.mt);   // 他過世、離開了：這一刻冒出來的都不問了
  S.qq = S.qq.map((q, i) => [q, i]).sort((a, b) => mtRank(a[0]) - mtRank(b[0]) || a[1] - b[1]).map(x => x[0]); renderReplies(); }
// 報名單、拍賣會排在他的其他問題前面：還沒輪到它們之前，其他問題先等（只等這一週；他不在村裡、你出門時報名單先讓開）
// mtHold0：時鐘也要停的那幾種；大會那天（mtHold）只擋別的問題，時鐘照走，不然他會站著等 15 秒才出發
const mtHold0 = () => { try { if (offline || !S) return false; if (AB_ON || S.auc && $('mission').classList.contains('on')) return true; if (S.aucW === dk()) return true; const A = S.ab; return !!(A && A.tour && A.wk === dk() && abHere(H()) && !S.agOut && abTourOk()); } catch (e) { return false; } };
const mtHold = () => mtHold0() || cnTourDay();   // §名-2：大會那天比完之前，別的問題先等
const qBed = q => H().act === 'bed' && Q_OUT.includes(q.key);   // 他躺著，要出門的那幾題先讓開
let MT_AT = -1e9;   // 上一題剛答完的時間：到下一題之前時鐘也停著
const MT_GO = ['kidnap', 'tStrat', 'tAdv', 'retLast'];
// 卡片剛關掉、下一題還沒問的那幾秒：時鐘停住，他不會自己先出門（最多停 15 秒，等不到就照走）
const mtStop = () => mcAgain() && performance.now() < 20000 /* 重新整理後等著補跳月結卡 */ || !offline && !!S && (mtHold0() || (S.qq || []).some(q => q.mt && !qAway(q) && !qBed(q))) && !popHold0() && performance.now() - Math.max(HOLD_AT, MT_AT) < 15000;
// 排隊時離開好幾個月：過去的事他自己決定，不等你回來才問
function mtOld(){ (S.qq || []).filter(q => q.mt && S.day + 1 > q.until && !(typeof NO_AUTO !== 'undefined' && NO_AUTO.has(q.key))).forEach(q => { if (S.q) return; S.qq = S.qq.filter(x => x !== q); S.q = q; answer(-1); }); }
const HOLD_NO = ['tAdv', 't1Ask', 'retLast'];   // 遊戲停著等你回的、答應退休後馬上接著問的：不等
function qPark(ks){ const q = S.q; if (!q || q.bub || offline || typeof DR !== 'undefined' && DR || HOLD_NO.includes(q.key) || ks && !ks.includes(q.key)) return; q.pk = 1; (S.qq = S.qq || []).unshift(q); S.q = null; renderReplies(); }   // 同一刻已經問出口的：收回去排第一個，卡片看完再問
// §J5-1：他說想退休、還沒做完最後一件事的時候，留在村子等你回答，不接委託、不出門
const retWait = () => !offline && [S.q, ...(S.qq || [])].some(q => q && (q.key === 'retire' || q.key === 'retLast'));
const scFirst = () => (S.qq || []).some(q => q.key === 'scandal') || (S.f9P || []).some(x => x.k === 'f9news');   // 醜聞還沒問完（報紙還沒跳出來也算）：退休那題排它後面
function qNext(){ if (typeof apWait === 'function' && apWait(27)) return false; /* §K3-1-4 他退休了，正要跟你告別 */ const hd = popHold(); if (hd && !(S.qq || []).some(q => q.key === 'tAdv')) return false; if (S.q || (typeof htOn === 'function' && htOn()) /* §I2-8-頁 他正在說心事 */ || (typeof hidPageOn === 'function' && hidPageOn()) /* §I7-13：整頁還在演結尾 */ || (typeof tripBack === 'function' && tripBack()) /* §I2-5c：從老家走回來、老家的話還沒說完，先不問 */ || (fstPend() && !(S.qq || []).some(q => q.key === 'tAdv')) || !S.qq || !S.qq.length || (typeof dunOn === 'function' && dunOn()) /* §F3-洞：坑洞那整頁開著，什麼問題都等 */ || typeof gwHold === 'function' && gwHold() /* §F3-守：打贏守門的慶祝演完才問 */) return false; const bed = H() && H().act === 'bed';
  const bigOnly = !offline && uiBusy();   // 檢查員 5：你在看東西時只放大事出來，小問題照樣等
  const mh = mtHold();   // 報名單、拍賣會先
  const cd = !offline && $('mission').classList.contains('on');   // 小卡還開著：排在前面的小問題也等，只放大事
  for (;;) { const ix = S.qq.findIndex(q => !(typeof apLater === 'function' && apLater(q)) /* §K3-1-4 */ && !(mh && !MT_GO.includes(q.key)) && !(cd && !HOLD_NO.includes(q.key) && !(typeof BIG_Q !== 'undefined' && BIG_Q.has(q.key))) && (!(fstPend() || hd) || q.key === 'tAdv') && !(q.key === 'retire' && scFirst()) && !(bed && Q_OUT.includes(q.key)) && !qAway(q) && !(bigOnly && !(typeof BIG_Q !== 'undefined' && BIG_Q.has(q.key)))); if (ix < 0) return false;
    const n = S.qq.splice(ix, 1)[0]; if (qSkip(n)) { if (S.q) return true; continue; }
    n.until = S.day + 2; S.q = n; delete n.mt; if (n.pk) delete n.pk; else qCount(); return true; } }   // v20.85（開發者 12/8 選「答完再補」）：問的那句回答完才寫進訊息列
setInterval(() => { try { if (S && !offline && !S.q && !(typeof lswHold === 'function' && lswHold()) /* §K-順-8-2 */ && !(typeof cpyHold === 'function' && cpyHold()) /* §I2-11「存好了」開著 */ && S.qq && S.qq.length && (!$('mission').classList.contains('on') || S.qq.some(q => HOLD_NO.includes(q.key) || typeof BIG_Q !== 'undefined' && BIG_Q.has(q.key))) && !(typeof LFE !== 'undefined' && LFE && LFE.k !== 'g5' /* 守門前夜那段自己會問 */) && !(typeof DR !== 'undefined' && DR) && !(uiBusy() && !S.qq.some(q => typeof BIG_Q !== 'undefined' && BIG_Q.has(q.key))) && !(typeof popBusy === 'function' && popBusy()) /* v23.04（Duet v23.03 第 3 局：早上連問兩題）：上一題答完、剛跳過別的東西，隔 6 秒再問下一題 */ && qNext()) { if (typeof popMark === 'function') popMark(); renderReplies(); renderAll(); } } catch (e) {} }, 2000);
// 問答：一次只有一題，其它排隊；過期不回也算一種回答（傳 -1）
// §K0-1-1 v23.07（Duet v23.06 第 1、2 局：新功能卡、他的問題蓋在開著的選單、待辦、紀錄上）：你開著選單／任何一頁、待辦、紀錄、點他跳出的按鈕時算「在看東西」，新功能卡和他的問題先排著，關掉隔 6 秒才出來
const uiOpen = () => { try { return !!((typeof lswHold === 'function' && lswHold()) /* §K-順-8-2 */ || (typeof htOn === 'function' && htOn()) /* §I2-8-頁 */ || (typeof cpyHold === 'function' && cpyHold()) /* §I2-11 */ || (typeof sheetT !== 'undefined' && sheetT) || document.getElementById('tmenu') || (typeof dunOn === 'function' && dunOn()) || document.getElementById('hmenu') || (typeof hidOpening === 'function' && (hidOpening() || hidPageOn())) /* §I7-13：隱藏事件開場、整頁演的時候也算 */ || ($('alerts') && $('alerts').classList.contains('open')) || ($('app') && $('app').classList.contains('chatx'))); } catch (e) { return false; } };
let UI_SHUT = 0; setInterval(() => { try { if (uiOpen()) UI_SHUT = performance.now(); } catch (e) {} }, 300);
const uiBusy = () => uiOpen() || performance.now() - UI_SHUT < 6000;
let USER_AT = -1e9; ['click', 'keydown'].forEach(t => document.addEventListener(t, () => { USER_AT = performance.now(); }, true));   // 檢查員 4：只算真的按下按鈕那一刻（捲動、翻頁不算）   // 你剛按了東西才跳出來的問題（你自己點出來的）照舊馬上問，只有他自己找上門的才等
function ask(key, text, opts, data, days = 2){
  const q = { key, text:key === 'story' || key === 'hid' ? text : byeNm(text), opts, data:data || {}, until:S.day + days };
  if (Q_AUTO.includes(key)) { meetAsk(q); return; }   // v20.85（開發者 12/8「直接問勇者的，由勇者自己決定回答」）：記者採訪、新人下戰帖，他照個性自己答
  if (MTURN === 2 && !HOLD_NO.includes(key)) q.mt = 1;
  if (typeof gwHold === 'function' && gwHold()) { S.qq.push(q); return; }   // §F3-守：打贏守門的慶祝還在演，先排著（gwin.js）
  if (!offline && !HOLD_NO.includes(key) && (MTURN && typeof TALK_OF !== 'undefined' && TALK_OF[key] || popHold0() || popHold() && performance.now() - USER_AT > 400)) { S.qq.push(q); return; }
  if (!offline && !HOLD_NO.includes(key) && typeof DGN !== 'undefined' && DGN.on) { S.qq.push(q); return; }   // §F3-洞：副本開著，剛好在他升級時按了按鈕也先排著，出來再問
  if (typeof apLater === 'function' && apLater(q)) { S.qq.push(q); return; }   // §K3-1-4 要冒「！」的大事：現在還不能演（打怪、月結卡、別的演出），先排著
  const cardQ = !offline && !HOLD_NO.includes(key) && !(typeof BIG_Q !== 'undefined' && BIG_Q.has(key)) && $('mission').classList.contains('on') && performance.now() - USER_AT > 400;   // 小卡開著：平常的問題先排著，關掉再問，不壓在卡片底下
  if (S.q || cardQ || (fstPend() && key !== 'tAdv' /* 武鬥大會問打法時遊戲是停住的，不能等 */) || qAway(q) || (!offline && key !== 't1Ask' && !(typeof BIG_Q !== 'undefined' && BIG_Q.has(key)) && uiBusy() && performance.now() - USER_AT > 400)) { S.qq.push(q); return; }   /* v23.07：你在看東西時先排著（大事照舊馬上問） */
  if (qSkip(q)) return;
  S.q = q; qCount(); renderReplies();   // v20.85：問的那句回答完才寫進訊息列（qLog）
}
function answer(i, silent){ if (!offline) MT_AT = performance.now();
  const q = S.q; if (!q) return; if (i >= 0 && typeof optPoor === 'function' && optPoor(q.opts[i], q, i)) { toast('錢不夠'); return; }
  if (typeof jcTap === 'function' && jcTap(q, i, k => answer(k))) return;   // §B1-卡-問：「看看兩條路」不算回答，開轉職卡；在卡上選好了才帶著那條路回來
  S.q = null; S.qEnd = S.t; if (typeof popMark === 'function') popMark();   // v18.19：記下剛回答完的時間（休閒的「陪不陪」不會緊接著問）
  const st = H().st; if (st) { if (i >= 0) st.heard++; else st.ignored++; }
  if (!q.told) try { qLog(q); } catch (e) { errSee(e); }   // v20.85（開發者 12/8 選「答完再補」）：問的那句和你的回答一起補進訊息列
  if (i >= 0) { addMsg('me', typeof meSay === 'function' ? meSay(q.opts[i]) : q.opts[i]); const mm = S.msgs[S.msgs.length - 1]; if (mm && mm.k === 'me') mm.o = q.opts[i]; }   // v20.89（開發者 12/8）：寫進訊息列的是說出口的樣子（加語助詞），原本的選項存在 o
  else if (silent) addMsg('me', '（不說話）');   // v19.39：選了（不說話），跟時間到一樣由他自己決定
  else if (q.data && q.data.me) sysSee(q.data.nt || '（你趕著走，沒停下來）');   // v22.01：問你本人的題（跑業務路上），沒回不是他自己決定
  else sysSee(`（來不及回，${H().name}自己決定了）`);
  if (i < 0 && !silent && !(q.data && q.data.me) && !offline && S.tut && !S.qtoTip) { S.qtoTip = 1; setTimeout(() => { try { if (!H()) return; TALKN++; try { say('剛剛問你的，你沒回，我就照我的意思決定了。……問題框底下那條細線是倒數，跑完我就自己來。想管的話，記得點黃色按鈕。'); } finally { TALKN--; } renderAll(); } catch (e) {} }, 1800); }   // v22.23（新手試玩 12/16「全修」②）：第一次沒回到，他講一次是怎麼回事
  const h0 = H(), b0 = h0 ? { mood:h0.mood, trust:h0.trust, stress:h0.stress } : null;
  TALKN++; try { (QH[q.key] || (() => {}))(i, q.data); } catch (e) { console.error(e); } finally { TALKN--; }
  if (b0 && H() === h0 && !offline) { const it = [], dt = Math.round(h0.trust) - Math.round(b0.trust) /* v22.84（Duet 五局第 1 局：飄「信任 +1」左上沒變）：信任 50 以上只漲一半，照左上顯示的數字差算 */, dm = Math.round(h0.mood - b0.mood), ds = Math.round(h0.stress - b0.stress);   // v21.07（評語 7）：回答完跳出結果（跟聊天一樣的飄字），設定裡「飄字」可以關
    if (dt) it.push({ t:`信任 ${dt > 0 ? '+' : ''}${dt}`, c:dt > 0 ? '#8fd0ff' : '#ff9a9a' }); if (dm) it.push({ t:`心情 ${dm > 0 ? '+' : ''}${dm}`, c:dm > 0 ? '#8fe0b0' : '#ff9a9a' }); if (ds) it.push({ t:`壓力 ${ds > 0 ? '+' : ''}${ds}`, c:ds < 0 ? '#8fe0b0' : '#ff9a9a' });
    if (it.length) { talkFx = { t:performance.now(), items:it, em:dt + dm - ds > 0 ? { t:'♥', c:'#ff8ab4' } : { t:'!', c:'#ff7b7b' } }; if (pref.fx) toast(it.map(x => x.t).join('　')); } }
  if (!(typeof popBusy === 'function' && popBusy())) qNext();   // v23.04（檢查員）：剛答完先隔一下，下一題交給每 2 秒那個去叫
  qRedraw();
}
// §節-1-1：答完更新畫面，一段跳錯不影響另一段；問題框更新不了就直接收起來，不留著按不動的框
function qRedraw(){
  try { renderReplies(); } catch (e) { errSee(e); if (!S.q) try { $('qbox').hidden = true; $('app').classList.remove('asking'); } catch (x) {} }
  try { renderAll(); } catch (e) { errSee(e); } }

// ================= 數值變化 =================　§B3 §G2 §H6
function adj(k, v){
  const h = H();
  if (k === 'stress' && v > 0) v *= T(h).stress * (1 - ch(h, 'calm')) * (1 - (h.stab || 0)) * (.7 + .6 * hx(h, 'E'));
  if (k === 'mood' && v < 0 && hx(h, 'E') > .7) v *= 1.3;   // v19.0：玻璃心拿掉，改看內在敏感
  if (k === 'mood' && h.trait === 'hot') v *= 1.4;
  if (k === 'trust' && v < 0 && h.trait === 'loyal') v *= .5;
  if (k === 'trust' && v > 0) v *= h.trust >= 80 ? 1 / 3 : h.trust >= 50 ? .5 : 1;   // v21.15（開發者 12/9 選丙「信任值累積的很簡單」）：越高越難漲，50～80 減半、80 以上剩三分之一
  h[k] = clamp(h[k] + v, 0, k === 'sta' && typeof staMax === 'function' ? staMax(h) : 100);   // 有孩子的體力上限多 5%（kin.js）
}
const loseMood = h => h.trait === 'cheery' ? .5 : 1;   // §B4-1 方絢 12/22：樂天的人輸了、受傷，心情只掉一半
// 經驗的加成全部在這裡；經驗副本的小卡也用它算「他真的會拿到多少」（duntix.js dxN）
function expMul(h){ let n = BAL_EXP;   // v20.39：升級放慢（數值平衡）
  n *= (hasP(h, 'genius') ? 1.3 : 1) * (.85 + .3 * hx(h, 'C')); if (S.coach) n *= 1.2; if (S.dojo) n *= 1.1;   /* v17.97：前代勇者開的武館 */ n *= 1 + facEf('gym') * .12; if (h.fastLv) n *= 1 + h.fastLv; if (typeof gemXp === 'function') n *= gemXp();   /* §K4-券：月卡、經驗券 */   /* v21.49：慕名而來的新人升級快（不能叫 quick，打怪已經有同名的記號） */
  return n; }
function gainExp(n){
  const h = H(), dg = typeof DGN !== 'undefined' && DGN.on === 'run'; /* 在副本裡升級：跳字、聲音、他說的話讓副本自己演（dunplay.js lvShow） */ n *= expMul(h);
  h.exp += n; const lv0 = h.lv;
  while (h.exp >= expNeed(h.lv)) {
    h.exp -= expNeed(h.lv); h.lv++; h.hp = 1;
    adj('mood', 6);
    wishHook('lvup'); h.goodDay = S.day; h.goodWk = dk();
    if (h.lv % 5 === 0) { logLife(`升到 Lv${h.lv}`); addFame(5); }
    if ((h.job || 0) < JOB_MAX && h.lv >= JOB_LV[(h.job || 0) + 1]) askJob();   // §B3（方絢 12/29）：等級到了、還沒轉就問（10、20、30、40 級）；一次升好幾級跳過那一級也不會漏，同一題 askJob 自己會擋
  }
  if (h.lv > lv0) { h.lvUpAt = dk(); whyAdd('lvup', 6 * (h.lv - lv0)); if (!dg) fxPop('Lv UP!', 'lv'); if (!dg && !offline && chance(.6)) say(voLine('lvUp')); }   // v17.29；v20.49 升級說一句
}
function finAdd(k, v, t){ if (!S || !v) return; S.finM = S.finM || {}; S.finM[k] = (S.finM[k] || 0) + v; if (t) finDet(k, v, t); if (offline) { const o = S.offFin = S.offFin || {}; o[k] = (o[k] || 0) + v; } }   // 開發者 12/15 甲：離線卡「事務所」點開看明細
// §A5-月 87-15（開發者 12/20「月結卡只讓玩家看收入和支出，細節放明細」）：月結卡鐵匠維持一行；每筆強化、打造各多少記在帳本明細（錢頁、月報的帳目表，鐵匠那行底下）
function finDet(k, v, t){ const D = S.finD = S.finD || []; const o = D.find(x => x.k === k && x.t === t); if (o) { o.v += v; o.n = (o.n || 1) + 1; } else D.push({ k, t, v, n:1 }); if (D.length > 60) D.shift(); }
// §A5-月 v23.13（方絢 12/23，細跑 12/22）：突發的錢（地下商會、賠償、獎金、捐款……）記成「突發收入」「突發支出」，明細寫是什麼事；原本月底才併進「其他」，看不出是什麼
function finEv(v, t){ if (v) finAdd(v > 0 ? 'evi' : 'evo', v, t); }
function finClose(){
  try { if (lifeOk(H())) achTick(H(), S.day + 1); } catch (e) { console.error(e); }   // §名-6 成就獎金算進剛結束的這個月，月結卡的餘額才跟左上角一樣
  const m = S.finM || {}, g0 = S.finG0 ?? S.gold, tracked = Object.values(m).reduce((a, b) => a + b, 0), other = Math.round(S.gold - g0 - tracked);
  if (other) m.other = (m.other || 0) + other;
  S.finH = S.finH || []; S.finH.push({ d:S.day, g:Math.round(S.gold), c:m, dt:S.finD || [] }); S.finD = []; if (S.finH.length > 24) S.finH.shift();
  S.finM = {}; S.finG0 = S.gold;
}
function repAdd(v, why, quiet){
  S.rep = clamp(S.rep + v, 0, 100); if (!v) return;
  if (quiet) { S.repAcc = S.repAcc || {}; S.repAcc[why] = (S.repAcc[why] || 0) + v; return; }
  S.repLog = S.repLog || []; S.repLog.push({ d:S.day, v:Math.round(v * 10) / 10, why }); if (S.repLog.length > 20) S.repLog.shift();
}
// v21.28（清單 84）：冷淡經營會慢慢傳出去。數字都是參數，開發者還沒定（暫定很小）
const REP_COLD = { stable:.15, rich:1500, cutHi:.1, cutAt:40, wishNo:1 };
function repCold(h){ if (!h || ['dead', 'retired', 'left'].includes(h.act)) return;
  if (S.gold >= REP_COLD.rich && typeof homeK === 'function' && homeK(h) === 'stable') repAdd(-REP_COLD.stable, '事務所有錢，勇者卻睡馬廄', true);
  if ((S.cut || 30) >= REP_COLD.cutAt) repAdd(-REP_COLD.cutHi, '抽成一直很高', true); }
// v21.28（清單 85）：口碑換了一級，村裡有人講一句、他也說一句（不講條件、不講數字）
const repBand = () => { const r = clamp(S.rep, 0, 100); return r >= 75 ? 0 : r >= 55 ? 1 : r >= 35 ? 2 : r >= 15 ? 3 : 4; };
const REP_RUMOR = { up:[['酒館裡有人說：那家事務所對勇者不錯', '老闆，最近路上有人跟我點頭耶'], ['公會櫃台說：最近想找你們的人變多了', '聽說外面在說我們的好話'], ['市場的人說：那家事務所好像有在改', '最近看我的眼神沒那麼怪了'], ['有人說：他們至少還在撐', '……外面的話好像沒那麼難聽了']],
  down:[['酒館裡有人說：那家事務所最近不太一樣了', '老闆，今天有人在背後講我們'], ['公會櫃台壓低聲音：最近有些關於你們的話', '路上有人看到我就不講話了'], ['市場的人說：那家的勇者過得不太好吧', '……他們看我的眼神，像在可憐我'], ['村口有人說：誰還敢去那家', '老闆，沒人想跟我們講話了']] };
function repBandTick(h){ const b = repBand(); if (S.repBd == null) { S.repBd = b; return; } if (b === S.repBd) return; const up = b < S.repBd, L = REP_RUMOR[up ? 'up' : 'down'][up ? b : b - 1] || REP_RUMOR[up ? 'up' : 'down'][0]; S.repBd = b;
  ev(up ? 'good' : 'warn', '傳聞', L[0]); if (!offline && h && !['dead', 'retired', 'left'].includes(h.act)) say(L[1]); }
function repFlush(){ const a = S.repAcc || {}; Object.keys(a).forEach(k => { if (Math.abs(a[k]) >= 1) { S.repLog = S.repLog || []; S.repLog.push({ d:S.day, v:Math.round(a[k] * 10) / 10, why:k + '（這一年）' }); if (S.repLog.length > 20) S.repLog.shift(); } }); S.repAcc = {}; }
// v21.24（12/10 的舊錢-5，甲、甲，開發者 12/10）：打怪的錢（含守門獎金）事務所抽合約抽成的一半（改掉 12/3「打怪全歸勇者」：素材只值金幣的 5%，事務所前期撐不住）
const HUNT_CUT = () => Math.round(((S && S.cut) || 30) / 2);
// §G2 12/20（開發者「改成股份，固定比例，事務所多拿一點」）：委託不分來源，一律事務所 60%、勇者薪酬 40%。合約抽成（S.cut，基準 30）往上往下，這個數字跟著動；打怪是合約的一半
const MIS_CUT = 60, CUT_BASE = { self:MIS_CUT, board:MIS_CUT, biz:MIS_CUT };
function cutOf(src, c){ c = c != null ? c : (S && S.cut) || 30; return src === 'hunt' ? Math.round(c / 2) : CUT_BASE[src] != null ? clamp(CUT_BASE[src] + c - 30, 5, 90) : c; }
// §G2 12/20（開發者「一樣改」）：事務所任務（代言、夜班、檯面下的案子…）也跟委託同一個比例，他拿的＝100%－委託抽成；徵召、新秀挑戰、決鬥本來就沒報酬（share 0）照舊
const agShare = o => o && o.share === 0 ? 0 : (100 - cutOf('board')) / 100;
const earnG = g => { const h = H(); return Math.round(g * (CLS[h.cls].gold || 1) * (1 + ch(h, 'gold'))); };
// §G7-1a（方絢 12/25「我覺得可以」）：一件委託，事務所最多分到海岸 2,700、雪山 3,500、魔王城 4,300 金；草原到礦坑沒有上限；魔王、守村不算
//   misPay＝這件真的付的整筆（職業、護符加成後，超過上限就壓下來）；卡片上寫的、入帳的都用這一個
const MIS_CAP = [0, 0, 0, 0, 2700, 3500, 4300];
const misCap = o => o && o.sc ? Math.min(MIS_CAP[o.z] || 1e9, MIS_CAP[5]) : o && !o.boss && !o.boss2 && !o.rv && !o.defW && !o.defB && !o.ug && o.share !== 0 && MIS_CAP[o.z] || 0;
function misPay(o, g){ const raw = g != null ? g : o.ag ? o.gold || 0 : o.reward || o.gold || 0, all = o.ag ? raw : earnG(raw), cap = misCap(o); return cap ? Math.min(all, Math.round(cap / (o.ag ? 1 - agShare(o) : cutOf(srcOf(o)) / 100))) : all; }
const earnNote = () => { const h = H(), b = earnG(100) - 100; if (!(b > 0)) return ''; const c = (CLS[h.cls].gold || 1) > 1, t = ch(h, 'gold') > 0; return `（${c && t ? CLS[h.cls].n + '和寶物' : c ? CLS[h.cls].n : '寶物'}加成，多拿 ${b}%）`; };   // §G2 v22.83（AI 試跑 v22.80 第 52 步「299 分到 194？」）：寫出來的報酬＝加成後真的拿到的，有加成就說一句   // v21.28（清單 78）：紀錄上寫的金額＝真的入帳的（職業、護符加成後），跟「事務所分到」同一個算法
const srcOf = o => o.biz ? 'biz' : o.by === 'hero' ? 'self' : 'board';
const cutTxt = c => `往左少抽、往右多抽・打怪撿的錢事務所抽 ${cutOf('hunt', c)}%`;   // §G2-薪 v22.84   // v23.04（Duet v23.03 第 3 局：上面寫六成四成，滑桿是 30 看不懂）：不寫拉桿自己的數字，只寫左右是什麼、打怪抽多少（委託的分法寫在上面那行）
// §G2-寫 委託路上打怪賺的（方絢 1/1「我觉得可以列出来」）：hg＝整趟加起來、委託完成的牌子用；td＝{ 哪一天, 今天幾金, 今天幾隻, 收工牌子跳過沒 }
function misHg(o, g){ g = Math.round(g); o.hg = (o.hg || 0) + g; if (!o.td || o.td.d !== dk()) o.td = { d:dk(), g:0, n:0 }; o.td.g += g; o.td.n++; }
function earn(g, src, all0){   // all0：整筆已經算好（委託有上限，misPay）
  const h = H(); if (all0 != null) g = all0; else g *= (CLS[h.cls].gold || 1) * (1 + ch(h, 'gold'));
  const cut = cutOf(src);   // §G2 12/20：委託不分來源，一律事務所六成、勇者四成
  const mine = Math.round(g * cut / 100), his = Math.round(g) - mine;
  if (src !== 'hunt') { const all = Math.round(g); S.gold += all; finAdd('cut', all); payAdd(his); h.earnToday = (h.earnToday || 0) + g; h.cutToday = (h.cutToday || 0) + all; return his; }   // §G2-薪 v22.84（開發者 12/19 選己）：委託報酬整筆先進事務所，勇者那份記成「勇者薪酬」，月結時發；回傳勇者薪酬
  if (h.mission && (h.act === 'mission' || typeof PKRD !== 'undefined' && PKRD && !h.dayOut) /* 路上被怪群追、站定還手時 act 會暫時換成 hunt（pack.js pkRound） */) misHg(h.mission, g);
  S.gold += mine; if (typeof fxHunt === 'function') fxHunt(Math.round(g), mine);   /* §D1-5-3：他頭上跳這隻怪掉的總數 */ finAdd('hunt', mine); h.wallet += his;   /* §G2-薪 v22.88（Duet 薪酬試玩：月結「委託報酬」混進打怪抽成，沒做委託的月也有）：打怪抽成另記一行 */ if (typeof wlAdd === 'function') wlAdd(h, 'hunt', his); h.earnToday = (h.earnToday || 0) + g; h.cutToday = (h.cutToday || 0) + mine;   // 打怪的錢照舊：事務所抽一點，其他直接進他的錢包（生活費）   // v22.84：今天事務所分到多少（打怪結算寫）
  return mine;
}
// ---------- §G2-薪 勇者薪酬（v22.84，開發者 12/19 選己「事務所先收錢，再發薪水給勇者」、「他的薪水改勇者薪酬」）----------
// 委託、事務所任務的報酬整筆先進事務所，勇者那份記在 S.pay.due，月結時（每月最後一週結束）一次發；發不出＝欠薪（S.pay.owe），下個月先補
const payS = () => { S.pay = S.pay || { g:S.gen, due:0, owe:0, oweN:0, warn:-1 }; if (S.pay.g !== S.gen) payQuit(); return S.pay; };
const payAll = () => { const P = payS(); return Math.round(P.due + P.owe + (P.held || 0)); };
// §D4-4（方絢 12/22）：這個月整週躺床兩週以上＝躺床的月份：薪酬先記著（P.held），好了那個月一起發；不算欠薪、不收房租
const bedM = h => !!h && (h.bedFw || 0) >= 2, payNeed = () => { const P = payS(), h = H(), n = Math.round(P.due + P.owe), pb = h && h.payback > 0 ? Math.min(h.payback, Math.round((n + Math.round(P.held || 0)) * .7)) : 0; return bedM(h) || h && h.jl ? 0 : Math.max(0, n - pb); };   // payNeed＝這次月結不發就算欠薪的那些
// §G2-薪 89-6（v22.89 試玩：發完薪再扣維護費，事務所的錢變負的）：發薪前先留這個月的維護費，剩下的才拿來發
const payCan = () => Math.max(0, Math.floor(S.gold - upkeep()));
function payAdd(n){ const P = payS(); P.due += Math.max(0, Math.round(n)); }
// 換人（他離開、退休、倒下）：還沒發的勇者薪酬當下結清（事務所付掉，記一筆）
// v23.14（細跑第 16 條，方絢 12/23 選「道別時把錢袋交給他」）：退休、離開的那段演出裡就給（lifev.js lfePay）；沒得道別的（過世、你不在）照舊選好下一位時付。左上的錢慢慢往下數，金額算法不變
const payQuitN = () => { const P = S.pay; return P ? Math.min(Math.round(P.due + P.owe + (P.held || 0)), Math.max(0, Math.floor(S.gold))) : 0; };
function payQuit(g, t){ const P = S.pay; if (!P) return; const n = payQuitN(), g0 = S.gold; S.pay = { g:g ?? S.gen, due:0, owe:0, oweN:0, warn:-1 }; if (n > 0) { S.gold -= n; finAdd('pay', -n); if (!offline) goldRoll(g0, S.gold, 2200); ev('', '勇者薪酬', `還沒發的勇者薪酬 ${fmt(n)} 金，${t || '跟前一位勇者結清了'}`); } }
// 月結：發勇者薪酬；錢不夠先發多少算多少，欠的記著
function payDay(h){ const P = payS(), held = Math.round(P.held || 0); if (P.itN) { ev('', '勇者薪酬', `這個月有案子的報酬是東西，事務所照估價補給${h.name} ${fmt(P.itN)} 金（算進勇者薪酬）`); P.itN = 0; }   /* §業-級-2 */
  if (h.jl) { P.last = { d:S.day, n:0, due:0, owe:0, pb:0, none:1, jl:1 }; return; }   // §惡-8 關著的那個月不發薪，欠的先停住
  if (bedM(h)) { const add = Math.round(P.due); P.held = held + add; P.due = 0; P.last = { d:S.day, n:0, due:0, owe:0, pb:0, none:1, bed:1 }; if (add > 0) ev('', '勇者薪酬', `${h.name}這個月躺在床上，薪酬 ${fmt(add)} 金先記著，好了再一起發`); return; }
  let due = Math.round(P.due + P.owe) + held; if (due <= 0) { P.last = { d:S.day, n:0, due:0, owe:0, pb:0, none:1 }; return; }   /* 87-8 v22.96：這個月沒薪酬也記一筆，月結卡他說「沒做委託」那句 */
  const pb = h.payback > 0 ? Math.min(h.payback, Math.round(due * .7)) : 0; if (pb > 0) { h.payback -= pb; due -= pb; ev('', '勇者薪酬', `${h.name}之前跟你借的錢，這個月從薪酬扣 ${fmt(pb)} 金${h.payback > 0 ? `（還欠 ${fmt(h.payback)}）` : '，還清了'}`); }   // §G4 錢-3 v22.84（開發者 12/20「全做」）：借他的錢從勇者薪酬扣，最多扣七成
  const n = Math.min(due, payCan()); S.gold -= n; finAdd('pay', -n); h.wallet += n;   /* 89-6：先留維護費 */ if (typeof wlAdd === 'function') wlAdd(h, 'case', n, '月結時事務所發的');   /* v22.88（Duet：小字跟大字一樣） */
  const lack = due - n, keep1 = Math.min(held, lack); P.held = keep1;   // 錢不夠時，記著的那筆最後才發，不算欠薪
  P.last = { d:S.day, n, due, held:keep1, owe:lack - keep1, pb, pbL:Math.round(h.payback || 0), o0:Math.round(P.owe || 0), new0:Math.round(P.due || 0), avg:Math.round(P.avg || 0) }; P.avg = P.avg ? P.avg * .7 + n * .3 : n; /* v22.96：avg＝之前幾個月平均拿多少，月結卡挑「特別多／很少」那句 */ /* v22.88：o0＝上個月欠的、new0＝這個月新的（月結卡分開講） */ P.due = 0; P.owe = lack - keep1;
  if (P.owe > 0 && offline) { ev('warn', '欠薪', `事務所的錢不夠，勇者薪酬 ${fmt(due)} 金只發了 ${fmt(n)}，還欠 ${fmt(P.owe)}，錢補上就馬上發給他`); return; }   // §G2-薪 v22.84（檢查員 B）：你不在時欠薪只記著，不扣信任心情、不算連欠
  if (P.owe > 0) { const mo = P.last.mo = Math.min(3, (S.debtDays || 0) + 1); adj('trust', mo > 1 ? -5 : -4); adj('mood', mo > 1 ? -5 : -4);   // §G2-缺（方絢 12/24）：第幾個月發不出來（dark.js 接著演）。不罷工、別家也不來挖角
    ev('warn', '欠薪', `事務所的錢不夠，勇者薪酬 ${fmt(due)} 金只發了 ${fmt(n)}，還欠 ${fmt(P.owe)}，錢補上就馬上發給他`); }
  else { P.oweN = 0; ev('good', '勇者薪酬', keep1 > 0 ? `發了勇者薪酬 ${fmt(n)} 金給${h.name}，養傷時記著的還有 ${fmt(keep1)} 金，之後再發` : n > 0 ? `發了勇者薪酬 ${fmt(n)} 金給${h.name}` : `${h.name}這個月的勇者薪酬都拿去還你了`); } }

// §G2-缺 月結卡、年終卡、演出都看完，畫面空下來了沒（dark.js 沒錢的三個月用；原本問四選一的那套拿掉）
const crisTut = () => S.wk < 1 && S.day <= (S.dkQ ? S.dkQ.d : 0) && !!(tutCur || S.tut && S.tut.on && (S.tut.line || S.tut.fk));   // 教學在帶路就先讓它講；過了第一週還放著不理就不再等。教學關掉時帶路的記號會留著，所以要連有沒有開一起看
function crisFree(){ const h = H(); return !!h && !offline && !OFFP && !S.needPick && !S.q && !MC_W && !mcAgain() && !mtHold() && !S.f9Yr && !['dead', 'retired', 'left', 'dying'].includes(h.act) && !LFE && !DR && !S.awM && !AW_ON && !CBS && !ROADV && !TS && !(typeof gwHold === 'function' && gwHold()) && !RAID && !TA && !hmOn() && !S.tourShow && !crisTut() && !fstPend() && !uiBusy() && !popBusy() && !document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on, #opCv'); }

// ================= 每天開始：勇者決定今天做什麼 =================　§A1 §A2-4 §F3
function dayStart(){
  if (!offline && typeof closeHMenu === 'function') closeHMenu();   // v21.41（錯 AA）：換週時點他的小選單不留在畫面上
  const h = H(), MS = wkOf() === 0;
     // v21.28：MS＝這一輪是新的一個月的第 1 週；月結的事（帳本、抽成、信任 −2、故事線、每月事件）只在這時候做，其他每週都做
  if (!MS) try { defWaitTick(h); } catch (e) { console.error(e); }   // §D6-4
  if (MS) h.bedFw = 0;   // §D4-4：這個月整週躺床幾週
  if (MS) qSeason();   // v21.87：要放在新的月份開始時（月底結算時月份還沒加，會慢一個月）
  if (MS && typeof wlClose === 'function') wlClose(h);   // v21.21：勇者帳本換月
  if (MS && S.cutNext != null) { const old = S.cut, v = S.cutNext; S.cutNext = null; if (v !== old) { S.cut = v; adj('trust', v > old ? -(v - old) * .4 : (old - v) * .3); if (!offline) sys(`抽成改了：${cutTxt()}`); } }   // v17.96：抽成下個月才生效
  h.target = null; h.flash = 0; if (MS) travelMonthly(h);   // v17.12
  if (MS && h.trust > 40 && !['dead', 'retired', 'left'].includes(h.act)) { adj('trust', -2); if (!offline) { const nm = h.name, pr = pron(h), say0 = () => { if (H() === h && !offline) ev('', '信任', `新的一個月，信任會自己淡掉一點（−2）。常跟${nm}說說話、稱讚${pr}，就補得回來`); }; if (typeof popWhenFree === 'function') setTimeout(() => popWhenFree(say0), 4000); else say0(); } }   /* v22.88（Duet 薪酬試玩：月初月結卡、信任、教學、問題同一刻擠在一起）：這句等月結卡關了才寫 */   // §I1 v22.84（Duet 五局：每到月初信任 −2、−3，沒說為什麼）
  if (MS && typeof stTick === 'function') { try { stTick(); } catch (e) { console.error(e); } if (stT('under', 1)) adj('stress', -3); if (stT('out', 2)) adj('mood', 3); }   // v21.20：故事線   // v21.15（丙）：每個月自己淡掉一點（降到 40 為止；忠誠的掉一半）
  if (MS) try { lateTick(h); } catch (e) { console.error(e); }   // v17.97：後期（魔王復活、新秀挑戰、年紀）
  if (MS) try { if (typeof lifeTick === 'function') lifeTick(h); } catch (e) { console.error(e); }
  else try { if (typeof lifeOk === 'function' && lifeOk(h) && typeof dqPlan === 'function') dqPlan(h); } catch (e) { console.error(e); }   // v21.28：每天問一句的小問題照舊一輪排一次（現實裡的頻率不變，等整體節奏討論再調）   // v17.102：新玩法（life.js）
  if (h.act === 'dead' || h.act === 'retired' || h.act === 'left') return;
  if (offline && h.mission && h.mission.lv && h.mission.lv.done && skPet(h.mission)) h.mission.lv.dlvDone = 1;   // §F4-找：剛找到牛、還沒開始走就離線，也直接算送到
  if (offline && h.act === 'mission') wqOff(h);   // §演-7：正帶著人（牛、羊），剩下的路直接算完
  if (offline && (h.dlv || h.dlv2) && typeof dlvOff === 'function') dlvOff(h);   // v22.05：離線補算前，帶路那段直接算完
  if (offline && h.act === 'mission' && h.mission && h.mission.story && h.mission.lv && h.mission.lv.done) { resolveMission(); if (H() !== h || ['dead', 'retired', 'left'].includes(h.act)) return; }   // §故-2-3-演：打完停在現場等著問你時就離線：這件算做完，回來再補問
  if (h.act === 'mission' && offline && h.mission && h.mission.myDuel && typeof mwOffHold === 'function') mwOffHold(h);   // §B4-3-戰：你排的戰帖離線不打
  if (h.act === 'mission' && offline && isFight(h.mission)) offMisHold(h);   // v21.32（開發者 12/11「離線＝勇者自己種田」，清單 118）：要打的委託先放下（進度留著），他回家照平常過日子，你回來再接著打
  if (typeof DKR !== 'undefined' && DKR.week(h)) return;   // §G2-缺 這週跟你去幫村子修柵欄
  if (!offline && offMisBack(h)) return;   // v21.92：接回來的這一週從頭算，不先扣一週（原本剩 1 週的救援、採集會當場結案，人還沒出門）
  if (!offline && h.act === 'mission' && typeof gateBub === 'function') gateBub(h);   // v22.69（試跑 v22.68，開發者 12/19「錢以外的都修」）：守門出來滿一個月的泡泡，他出任務中也問（原本排程一直有委託，他一直沒空、泡泡一直沒冒）
  try { qMorn(h); } catch (e) { console.error(e); }   // §F1-3-讓：早上有更該先做的，手上這件放回排程（quest.js）
  if (h.act === 'mission') {
    if (--h.actDays > 0) { setAct('mission'); return; }
    { const o = h.mission; if (o && o.lv && !o.lv.done && tmKind(o) === 'open') { if (offline) { lvFinish(h, o, o.lvSim ? 1 : tmEst(o)); o.lvSim = 1; } if (o.lv.qr) { const r = o.lv.qr; delete o.lv.qr; qRetreat(h, o, r); return; } if (!o.lv.done) { h.actDays = 1; setAct('mission'); return; } } }   // v18.52：不限時，沒做完明天接著做（離線一天一天算）
    resolveMission(); if (h.act !== 'idle' || H() !== h) return; }   // v17.20：做完不累的話，這個月接著做別的
  if (h.campOut && (h.bedDays > 0 || h.goneDays > 0 || h.act !== 'camp')) { campEnd(h); if ((h.bedDays > 0 && !h.hw && offline) || h.goneDays > 0) { h.x = GX; h.y = GY; } }   /* §D4-2e：生病的早上不搬回村口，自己走回來（bedGo） */ /* 12/20：受傷正在一跛一跛走回來的不搬（h.hw） */   // v21.05：營地被打傷、出事 → 收營
  if (h.goneDays > 0) { if (--h.goneDays <= 0) goneReturn(); else setAct('gone'); return; }
  if (!(h.bedDays > 0) && h.capBed && !offline) h.postWake = dk();   // §A2-5-1 庚：在分部養好的早上人在分部，兩個人一起搭車或騎馬回村，不直接閃回去
  if ((h.bedDays > 0 || h.act === 'bed') && S.gateLose) gateBed(h);   // §C2-輸：打輸守門受傷，4 週從下床這天算
  if (!(h.bedDays > 0) && h.act === 'bed') { if (h.lameSay === 1 && !offline) { delete h.lameSay; say('我的腳…以後都好不了了'); }   /* 醫生來的時候沒說到（你不在、時間太快），下床這天補說 */ aidBuy(h); }   // 養好了、今天下床：腳跛的這時候才買輔具
  if (!(h.bedDays > 0) && h.bedHome) delete h.bedHome;   // §D4-2b 傷好了：下次受傷再看月份
  if (h.bedDays > 0) { h.bedDays--; h.bedFw = (h.bedFw || 0) + 1; setAct('bed'); return; }
  if (h.privDays > 0) { if (--h.privDays <= 0) privReturn(); else setAct('private'); return; }
  if (h.visit > 0) { if (--h.visit <= 0) visitReturn(); else { if (h.act !== 'visit' && h.famT) h.famT.at = dk(); if (h.act !== 'visit') sys(h.kidGo ? `${h.name}出門去看${h.kidGo}了` : `${h.name}回老家了`); setAct('visit'); parkSay(); h.alpha = 0; } return; }   // v18.26：「做完工作再回去」時人也要離開村子
  if (h.strikeDef) defStrikeBack(h);   // §D6-5：守完村，剩下的罷工接著做
  if (h.strikeDays > 0) { h.strikeDays--; setAct('strike'); return; }
  if (h.slackDays > 0) { h.slackDays--; setAct('slack'); return; }
  if (twMorn(h, MS)) return;   // §K4-1a 照顧頁約好的特訓：早上出發（trainwk.js）
  if (h.trainDays > 0) { h.trainDays--; setAct('train'); return; }
  if (retWait()) { if (h.campOut) goHome(); else setAct('rest'); return; }   // 在外面紮營的：先收營走回村子
  if (typeof allMorning === 'function' && allMorning(h)) return;   // §夜-3-5：24 小時不休息，整晚沒睡的早上在原地吃早餐接著打
  if (typeof rvMorning === 'function') try { if (rvMorning(h)) return; } catch (e) { console.error(e); }   // §夜-3c 第三段：太累了罷工、擺爛或出走（每週早上看一次；排在修柵欄、約好的特訓、談退休後面，排程出發前面）
  if (h.campOut && typeof campMorning === 'function' && campMorning(h)) return;   // v21.05（野-1）：在營地醒來，直接接著打（村子裡的小事等他回來）
  // v18.44：早上血不到一半：有血量藥水先喝一瓶；沒有就在家休息（排程的任務延後）。體力不夠出門：有體力藥水先喝
  if (h.hp < .5) { if (potTot(h) > 0) { drinkHp(h); if (!offline && chance(.4) && !qDunWait(1) /* §F3-序-洞：喝了還是不夠下副本、這週要留下來養，就不說「再出門」 */) say(pickS(['先喝瓶藥水再出門', '傷還沒好，喝瓶藥水撐一下'])); }
    else { setAct('rest'); if (!offline && chance(.6)) say(pickS(['傷還沒好，今天在家休息', '血還沒回來……今天先躺著'])); return; } }
  if (h.sta < 35 && (h.staPots || 0) > 0) { h.staPots--; adj('sta', STA_POT_V); if (typeof potHurt === 'function') potHurt(h);   /* v22.42：藥水傷身 */ if (!offline && chance(.4)) say('喝瓶體力藥水，精神來了！'); }
  if (MS && !offline && humanEvent()) return;   // v21.28：出走、挖角、談抽成這類事一個月看一次
  if (typeof gateAuto === 'function') gateAuto(h);   // v22.66（檢查員 12/18）：放在排程前面，排程有委託時也會自己把守門排第一
  if (typeof dunTalk === 'function' && dunTalk(h)) { setAct('rest'); return; }   // §F3-洞：打贏草原守門的下一週，他留在村裡找你談
  if (typeof dunAm === 'function' && dunAm(h)) { setAct('rest'); return; }   // §F3-洞-裂：天天排委託的人，早上先去看裂縫、打開帶回來的東西再出門
  const trM = typeof tripMorn === 'function' ? tripMorn(h) : 0; if (trM > 0) { if (wdFar(h)) cbStay(h, 1); /* 人在王都：待在分部等你回 */ else setAct('rest'); return; }   // §F3-洞-先問：這週排了事，先問你去哪邊；trM < 0＝這週照排程，不去看
  if (trM >= 0 && typeof dunTrip === 'function' && dunTrip(h)) return;   // §F3-洞：打贏草原守門那天沒演到地震的，早上他自己去草原看怪聲，到了那裡才地震
  if (trM >= 0 && typeof wdTrip === 'function' && wdTrip(h)) return;   // §F3-洞-林：荒地入口教完了，他自己去森林看那棵老樹
  if (S.queue.length && runQueue()) return;   /* v18.46↓ */
  if (qNoHunt()) { if (h.act !== 'rest') setAct('rest'); return; }   // §F3-序-洞：排進副本的那一週、為副本或守門養著的那週，不出門打怪
  // v18.46（12/1 20:02 開發者「要改」）：離線也照排程做任務（原本只有線上）
  // 斜槓：自己接外快
  if (h.goal === 'slash' && h.sta > 40 && chance(.15)) { setAct('side'); clue('又自己跑去接外快'); if (!offline && chance(.5)) say(pickS(['今天有個外快，我先去一下', '朋友介紹的案子，很快就回來'])); h.st.self++; return; }
  // 健康優先：累了就休息，誰說都沒用
  if (h.goal === 'health' && h.sta < 50) { setAct('rest'); clue('又說身體要緊，推掉了工作'); if (!offline && S.plan > 0 && chance(.4)) say('今天狀況不好，我要休息。身體壞了賺再多也沒用'); h.st.self++; return; }

  // 照經紀人的方針，或自己決定
  if (S.plan > topZ() + 1) S.plan = topZ() + 1;
  if (!offline) pinTick(h);
  const pinM = !offline && S.pinCell && S.pinCell.mat && zoneOpen(S.pinCell.z) && h.sta >= 35 && h.health >= 40 /* 累了、身體不好那週先不去，好了再去 */ ? S.pinCell : null;   // §E3-10：打造缺零件，你叫他去打的那一區（打到夠為止，最多 4 週，之後照原本的安排；gear8.js pinTick）
  if (!offline && pinNx() && dareSaid(h, S.pinNext.z, S.pinNext.c)) pinNextNo(h);
  const pinN = !offline && !pinM && S.plan > 0 /* 排休息就先休息，這條留著 */ && h.sta >= 35 && h.health >= 40 ? pinNx() : null;   // §K4-5a-次：你叫他下次打怪去的那一層，連哪一區一起算
  const plan = pinM ? pinM.z + 1 : pinN ? pinN.z + 1 : S.plan;   // 0 休息、1 草原、2 森林、3 荒地……
  let obey = .55 + h.trust * .004 - h.stress * .002 + T(h).obey + (h.scolded > 0 ? (h.scoldGood ? .24 : .12) : 0) + (hx(h, 'A') - .5) * .3 - dw(h, 'independence') * .15;
  if (plan === 0 && hx(h, 'C') < .3) obey = 1;
  if (plan === 0 && h.sta > 85 && (h.trait === 'hot' || h.trait === 'brave')) obey -= .2;
  h.scolded = Math.max(0, h.scolded - 1); if (!h.scolded) h.scoldGood = 0;
  const scare = plan >= 1 && h.mem.some(m => (m.k === 'nearDeath' || m.k === 'forced') && m.z === plan - 1 && S.day - m.d < 60);
  if (scare) obey -= .22;
  let choice = plan, own = false;
  if (typeof gateAsk === 'function') gateAsk(h);   if (typeof gateBub === 'function') gateBub(h);   // v21.26：守門開了、他覺得打得過 → 主動來問你
  const gateYes = S.gateYes && S.gateCh != null && typeof gateOn === 'function' && gateOn(S.gateCh) && h.hp >= .7; if (!gateYes) S.gateYes = 0;
  obey -= (h.burn || 0) / 250;
  const pref = ownChoice();
  if (!pinN /* 你親口交代的這次照做，敢不敢去另外問 */ && !chance(clamp(obey, .1, .97))) { choice = pref; own = choice !== plan; }
  if (choice === plan && plan !== pref) h.st.forced++; else h.st.self++;
  if (offline) { choice = 0; own = false; h.farmWk = 1; }   // v21.37（開發者 12/11 晚「離線不是打怪，是種田」）：離線那幾週他在村子的田裡種田，不打怪、不升級；週末拿工錢和農作物（dayEnd）
  if (choice >= 1 && choice === plan && !gateYes && !dareCmd(h, plan - 1, pinN ? pinN.c : 0, pinN ? 1 : 0)) { choice = Math.min(plan, dareZone(h) + 1); own = choice !== plan; if (own) dareTell(h, plan - 1, pinN ? pinN.c : 0); }   // §D2-敢：膽小、謹慎的先不去，出門前問你
  h.ownToday = own; h.obeyed = !own && choice >= 1;
  if (own) wishHook('self');
  if (!own && plan !== pref && dw(h, 'independence')) adj('mood', -3);
  if (S.weather === 'storm' && choice >= 1 && !offline && h.trait !== 'brave' && chance(.7)) { choice = 0; say(pickS(['颱風天還要出門？我不要', '外面風好大，今天在家待著', '這種天氣出去會被吹走啦'])); }
  if (gateYes && !offline) { choice = S.gateCh + 1; S.gateYes = 0; }   // 你答應過他去打守門：這個月就去（沒排程＝休息也去）
  if (choice >= 1 && !own && choice === plan && !gateYes && (h.sta < 35 || h.health < 40)) pushMark(h, h.sta < 35 ? '體力很低，還是照你的安排出門打怪' : '身體不舒服，還是照你的安排出門打怪');   // 硬撐 1
  if (choice === 0) setAct('rest'); else startHunt(choice - 1);
  if (pinN && !h.dareQ && h.gateGo == null && S.gateCh !== pinN.z && h.act === 'hunt' && h.zone === pinN.z && (h.cell || 0) === pinN.c) say(`老闆說的，今天去${CELL_N[pinN.z][pinN.c]}`);   // §K4-5a-次
  if (pinM && own && choice >= 1) { if (pinM.d0 !== dk()) { pinM.d0 = dk(); pinM.wk = (pinM.wk || 0) + 1; } }   // §E3-10：他這週自己要去別的地方：也算一週，下週再去（最多 4 週，不會一直提）
  if (own && h.dareQ) return;   // 等一下在門口問你，不先說
  if (own && scare && !offline && choice < plan) { say(`${ZONES[plan - 1].n}……上次差點回不來，我不想去`); return; }
  if (own && !offline) {
    if (choice === 0) say(pickS(['今天好累，我想休息一下', '今天讓我放空一天好不好', '我今天不想出門…']));
    else if (plan === 0) say(pickS([`躺不住了，我去${ZONES[choice - 1].n}晃晃！`, `休息？才不要，我去${ZONES[choice - 1].n}賺錢`]));
    else if (choice - 1 > plan - 1) say(pickS([`${ZONES[plan - 1].n}太無聊了，我去${ZONES[choice - 1].n}看看`, `我想挑戰${ZONES[choice - 1].n}！`]));
    else say(pickS([`${ZONES[plan - 1].n}有點可怕…我今天先去${ZONES[choice - 1].n}`, `今天去${ZONES[choice - 1].n}就好，別逼我`]));
  }
}
function bestSafeZone(){ const h = H(); let z = 0; for (let i = 0; i <= topZ(); i++) if (ratio(h, zD(i)) >= 1.3) z = i; return z; }
function ownChoice(){
  const h = H();
  if (h.sta < 35 || h.health < 40) return 0;
  if (h.goal === 'health' && h.sta < 55) return 0;
  if (hx(h, 'C') < .3 && chance(.4)) return 0;
  return dareZone(h) + 1;   // §D2-敢（方絢 12/31）：敢不敢去只照個性的成數（dare.js），原本的「損失規避」「開放性」加減拿掉
}
// §D4-2e（方絢 12/27：流行病選了不買藥，他躺在草原上、寫著「臥床養傷」）：躺床的原因 h.bedWhy（sick 生病、rest 過勞和復健；受傷看 hurtEnd、h.hw），狀態、泡泡照這個寫。舊存檔沒記的：流行病那三週算生病，其他寫休養
const bedW = h => !h ? 'rest' : h.hurtEnd != null && dk() <= h.hurtEnd || h.hw && h.hw.k !== 'sick' ? 'hurt' : h.bedWhy || (S.plgWk > dk() ? 'sick' : 'rest'), bedN = h => ({ hurt:'養傷', sick:'養病', rest:'休養' })[bedW(h)], bedIll = h => !!h && h === H() && (h.act === 'bed' || h.bedDays > 0) && bedW(h) === 'sick';
// 他要躺床了、人還不在床上：早上排好的目的地、正在打的怪都取消，自己慢慢走去躺（h.hw.k＝'sick'：不擡擔架、不撐樹枝、不冒血）。人在王都那邊照舊躺分部（branch.js cbTick）；離線直接回村。setAct 和 main.js 每一步都會叫，已經躺在野外的舊存檔打開也會走回來
function bedGo(h, vil){ if (!h || h.act !== 'bed' || h.capBed) return; if (!h.hw && typeof cbFar === 'function' && cbOpen() && cbFar(h)) { h.leg = null; h.target = null; h.fighting = false; h.tx = h.x; h.ty = h.y; return; }
  if (offline) { if (!inVil(h)) { h.x = GX; h.y = GY; } h.tx = GX; h.ty = GY; return; } if (h.hw) return;
  if (h.tx !== GX || h.ty !== GY) h.leg = null; h.target = null; h.fighting = false; h.tx = GX; h.ty = GY; const v = vil || heroMap(h) === 'vil'; if (v && !inVil(h)) { h.x = GX; h.y = GY; }   /* 畫面上還在村子裡、正要走去村口：不算出去過 */
  const w = bedW(h); if (v ? w !== 'hurt' && V.x != null && V.inside !== bedPlace(h) : 1) { h.hw = { k:w !== 'hurt' ? 'sick' : h.lastHurtK === 'heavy' ? 'heavy' : 'light', d:dk() }; h.leg = null; } }
function setAct(a){ const h = H(), vil0 = a === 'bed' && !offline && typeof heroMap === 'function' && heroMap(h) === 'vil'; if (a === 'visit' && h.mission) misPark(h); if (a === 'visit' && h.gateGo != null) gateKeep(h); h.act = a; if (a !== 'bed' && !(h.bedDays > 0) && h.hurtEnd != null) delete h.hurtEnd;   /* 傷好了：之後生病躺床不冒流血 */ if (a === 'bed' && !clinicOn()) h.bedHome = 1;   /* §D4-2b 檢查員：第一個月不管為什麼躺床，都記住在家躺（跨月也不搬） */ if (a === 'slack' || a === 'strike') h.misDay = S.day;   /* v17.101：擺爛、罷工的日子（責備看時機） */ if (a !== 'hunt') h.zone = -1; if (a === 'rest') h.restStreak++; else if (a !== 'bed') h.restStreak = 0; if (a === 'bed') bedGo(h, vil0); else if (!(h.bedDays > 0)) delete h.bedWhy; }
// v19.0（A1 離線-2）：你不在時放假過生活、不打架
const isFight = o => !!o && o.D > 0 && !MSPOT[o.ag];
function offMisHold(h){ if (!h.mission) return; if (h.campOut && typeof campEnd === 'function') campEnd(h); delete h.mission.stay;   /* v21.91：人回村子了，住在獵人小屋的記號拿掉 */ const o = h.mission; if (h.offMis) parkPin(o); /* 合成一版 12/22：已經有一件放著，不能蓋掉它 */ else h.offMis = { o, days:h.actDays || 1, at:dk() }; h.mission = null; h.actDays = 0; h.act = 'idle'; h.zone = -1; h.target = null; h.fighting = false; h.x = h.tx = GX; h.y = h.ty = GY; }
// 回到畫面：把放下的委託接回來（他正在養傷、不在村子、手上有別的事，就等他空下來那一週再接）
// §I2-5a（第二階段試跑第 2 條，方絢 12/22 選「先放著，回來接著做」）：回老家、去看孩子時手上那件委託先放著（進度留著、不過期），他回來休息後的下一週 dayStart 的 offMisBack 接回來。原本沒人收，回來後被下一件蓋掉
//   人不搬位置（跟 offMisHold 不同）：在野外的要自己走回村口搭車（trip.js trOut）
let PARKN = null;
// 出門打守門那天家裡來信要他回去：守門排回排程，回來再去（合成一版 12/22）
function gateKeep(h){ const z = h.gateGo; h.gateGo = null; S.gateCh = null; if (h.target && h.target.gate) { h.target = null; h.fighting = false; } if (!offline && gateOn(z) && S.queue.length < Q_MAX) gateQAdd(z, 'hero', false); }
function parkPin(o){ o.agreed = 1; if (o.lv && !qOld0(o)) { o.run = 1; o.dAt = dk(); } o.pin = S.qPin = (S.qPin || 0) + 1; if (o.until) o.until = Math.max(o.until, S.day + 3); S.queue.unshift(o); }   // 已經有一件放著（很少見）：這件釘在排程最前面、期限往後延
function misPark(h){ const o = h.mission; if (!o) return; if (wqPark(h)) return;   /* §演-7 */ if (o.story && o.lv && o.lv.done) { resolveMission(); return; }   /* §故-2-3-演：打完在現場等著問你，急事要走：算做完，回村子再補問 */ if (h.campOut && typeof campEnd === 'function') campEnd(h); delete o.stay;
  if (h.offMis) parkPin(o);
  else h.offMis = { o, days:h.actDays || 1, at:dk() };
  h.mission = null; h.actDays = 0; h.target = null; h.fighting = false; PARKN = o.n; queueMicrotask(parkSay); }
function parkSay(){ if (!PARKN) return; const n = PARKN; PARKN = null; sysSee(`「${qShort(n)}」先放著，${H().name}${H().act === 'bed' || H().bedDays > 0 ? '養好' : '回來'}再接著做`); }   // 緊接在「連夜趕回老家」那句後面
function offMisBack(h, now){ const m = h && h.offMis; if (!m || offline || twOn(h) /* §K4-1a 正在特訓：下週再接 */) return false; if (['dead', 'retired', 'left', 'dying'].includes(h.act)) { delete h.offMis; return false; }
  if (h.mission || h.bedDays > 0 || h.goneDays > 0 || h.privDays > 0 || h.visit > 0 || h.strikeDays > 0 || h.slackDays > 0 || h.trainDays > 0 || (h.strikeDef && !S.defPend && !(h.strikeDef.owe && !(payS().owe > 0))) || (S.defPend && S.queue.some(x => x.defW)) /* §D6-5：先守村、先把罷工做完 */) return false;
  if (m.o.story && m.o.lv && m.o.lv.done) { delete h.offMis; h.mission = m.o; h.act = 'mission'; resolveMission(); return false; }   // §故-2-3-演：早就打完的故事委託（舊存檔）不再出門，直接結算、回村子補問
  if (!now && !qOld0(m.o) && !(m.o.lv && m.o.lv.ph)) { qBack(h, m); return false; }   // §F1-3-讓：放回排程，照早上的順序挑（急事、休息在前面）；他血還沒養好就先養
  delete h.offMis; if (h.campOut && typeof campEnd === 'function') campEnd(h); if (m.o.d0 != null && m.at != null) m.o.d0 += Math.max(0, dk() - m.at);   /* v21.36（第六輪試跑錯 J）：放著的那幾週不算進「已經第幾週」，不然一回來他就說想放棄 */ if (m.o.lv && m.o.lv.w3) m.o.lv.first = 1; else if (m.o.lv && m.o.lv.vhp != null && !m.o.lv.done) m.o.lv.vhp = 100;   /* v21.41（第七輪試跑錯 X、建議 142）：放著的救援、護送，接回來時要救的人血補滿 */ h.mission = m.o; h.mission.reGo = dk();   /* v21.92：這週是從村子重新出發，早上在家準備，不是在營地醒來 */ h.actDays = Math.max(1, m.days || 1); setAct('mission'); return true; }
function startHunt(z){ if (!offline) setTimeout(() => keepEcho('hunt'), 5000);
  const h = H(); h.pkRun = h.pkPose = null;   /* §D4-逃：重新出門就又打得還手（那一層今天還是不去，h.pkNo） */ h.restStreak = 0; h.gateHome = null;   // v21.32（開發者 12/11「離線時勇者照常過日子，自己打怪」）：離線不再整段放假；離線只去安全的區（dayStart「只做安全的事」），守門、精英、魔王留給你
  if (z > 0 && hasP(h, 'lost') && !(S.vault && S.vault.compass) && chance(.08) && h.lostDay !== dk()) { const alt = [...Array(topZ() + 1).keys()].filter(i => i !== z && zoneOpen(i)); if (alt.length) { h.lostDay = dk(); const z2 = pick(alt); ev('warn', '迷路', `${h.name}在岔路口走錯，跑到${ZONES[z2].n}去了，浪費了半天`); z = z2; adj('sta', -10); } }   // v19.4：路痴（B4 特點）
  if (typeof gateOn === 'function' && S.gateCh != null && gateOn(S.gateCh)) z = S.gateCh; else S.gateCh = null;   // v21.04：按過「挑戰守門」→ 這次出門先去打
  h.act = 'hunt'; h.zone = z; h.zonesSeen[z] = 1; h.cell = typeof pickCell === 'function' ? pickCell(h, z) : 0; cellMark(h, z, h.cell);   // v19.4：每天挑一格
  if (S.pinCell && S.pinCell.mat && S.pinCell.z === z && S.gateCh !== z) { S.pinCell.day = dk(); if (S.pinCell.d0 !== dk()) { S.pinCell.d0 = dk(); S.pinCell.wk = (S.pinCell.wk || 0) + 1; } }   // §E3-10：真的去了那一區才算一週，去滿 4 週就不再提（加班、紮營、夜班前順便打怪去別區的不算）
  h.gathering = S.gatherDay === dk();   /* v21.46：採集日是「明天那一天」，原本照月份算，要等下個月、而且整個月都在採 */ h.gNext = 0;   // v19.5：採集日
  h.tx = rand(Math.max(ZONES[z].rect[0] + 20, typeof monLo === 'function' ? monLo(z) : 0), wldR(z, h.cell));   /* v19.84：隨便走走不停在農田上 */ h.ty = rand(ZONES[z].rect[1], ZONES[z].rect[3]);   /* v19.78：路面只有 10 格高，原本上下各留 20 會走到路外面 */
  h.huntGain = 0; h.huntKills = 0;
  if (S.gateCh === z && typeof gateAim === 'function') gateAim(h, z);
}

// ================= 戰鬥（每 2 遊戲秒） =================　§D1
// v17.35：HFX 記下這一回合的結果給畫面演（打倒了沒、勇者有沒有被打到），只影響畫面
let HFX = null;
function step(){ const hold = () => ((typeof TA !== 'undefined' && TA) || (typeof hmOn === 'function' && hmOn())) && !offline; if (hold()) return; /* §D4-4、§D4-5：性格動作、受重傷後的回憶演的時候怪停手 */ pinNextTick(H()); if (pkStep(H())) return; /* §C1-群：有一群怪在追（pack.js） */ step2(); if (hold()) return; if (typeof mStep === 'function') mStep(); }   // v18.11：任務也當場真的打   // v18：新戰鬥規則在 js/combat.js（step2）
function findTreasure(z, wide){ return typeof vaultFind === 'function' ? vaultFind(z, wide) : undefined; }   // v19.9（寶-2）：撿到一律進寶物庫（office9.js）
function goHome(){ const h = H(); if (h.campOut && typeof campEnd === 'function') campEnd(h); h.act = 'home'; h.zone = -1; h.target = null; h.fighting = false; h.tx = GX; h.ty = GY; }

// ================= 傷病 =================　§D4 §B5
// v21.07（評語 6）：出事時接一句原因，讓你知道哪裡可以改
function hurtWhy(h){ if (PD.pt) return `（${PD.pt}）`;   /* §D4-藥-連 */ try { const P = power(h), o = h.mission;
  if (o && o.D && P < misShow(o)) return `（這件任務建議戰力 ${pwN(misShow(o))}，${pron(h)}只有 ${pwN(P)}）`;
  if (h.act === 'hunt' && h.zone >= 0 && typeof cellD === 'function') { const c = h.cell || 0, D = cellD(h.zone, c); if (P < D) return `（${CELL_N[h.zone][c]}建議戰力 ${pwN(D)}，${pron(h)}只有 ${pwN(P)}）`; }
  if (h.sta < 30) return `（${pron(h)}太累了還在硬撐）`; if (h.health < 50) return '（身體狀況不好，比較容易受傷）'; } catch (e) {} return ''; }
// v21.34（開發者 12/11 晚選甲「過勞只在你逼他的時候出現」、情況和數字照推薦）：他累了還被你排去工作＝硬撐，那一週倦怠多 +6（一週最多算一次），紀錄寫一行原因
const BURN_PUSH = 6;
function pushMark(h, why){ try { if (!h || h.wkPushK === dk()) return; h.wkPushK = dk(); h.wkPush = 1; ev('warn', '硬撐', `${h.name}${why}`); } catch (e) {} }
// v21.37 離線種田（數字暫定）：每週工錢 30 金進他的錢包、收 1 份農作物。農作物＝目前開到最遠那一區的藥水素材（草原止血草、森林月光菇……，開發者 12/11 晚），放進倉庫，可以拿去做藥水
const FARM_WAGE = 30, FARM_CROP = 1, farmKey = () => 'g' + topZ() + '_1';   // §K2-13：farmKey（現在開到最遠那區做藥水的素材）打卡禮物也用（checkin.js）；離線種田的工錢和收成時間停住後不會再發
const moodWhy = h => (h.staLow ?? 100) < 25 ? `（${pron(h)}這陣子體力一直很低，沒有好好休息）` : h.burn > 80 ? `（${pron(h)}累過頭了，需要好好休息）` : h.mood < 25 ? `（心情只剩 ${Math.round(h.mood)}，最近不開心的事太多）` : '';
// v22.71（AI 試跑 v22.70 第 5 條，開發者 12/19「修」）：「休息到下週結束」隔一週再看會以為是看的那週的下一週 → 寫幾月第幾週
const bedEnd = n => { const k = dk() + n; return ` ${dkMo(k) % 12 + 1} 月第 ${k % WK + 1} 週`; };
// §D4-2b 12/20（方絢「第一個月不要進診所，第二個才進診所，並且教學」）：第一個月（S.day 0）診所還沒開，受傷回家躺；第 2 個月起送診所，第一次進去翻頁卡教（map.js clinTutTry）
const clinicOn = () => !S || S.day >= 1, bedPlace = h => h && h.act === 'bed' && (h.bedHome || !clinicOn()) ? 'home' : 'clinic', bedAtN = h => h && h.capBed && h.act === 'bed' ? '分部樓上' : bedPlace(h) === 'home' ? '家裡' : '診所';
// §D4-2c 12/20（方絢「第一個月能不受傷嗎？就是能讓勇者藥水充足」）：第一個月不受傷——要受傷的那一下改成他喝藥水撐住（血回到六成）；在外面打獵就收手走回村子，委託照做；一天最多講一次
function m1NoHurt(h, why){ h.hp = Math.max(h.hp || 0, .6); h.dyingAg = 0;
  if (h.act === 'mission' && !h.mission) { if (typeof inVil === 'function' && !inVil(h)) goHome(); else setAct('rest'); }   // 檢查員：委託失敗時原本靠受傷改狀態，這裡自己收尾（不然一直卡在「出任務」）
  else if (h.act !== 'mission' && h.act !== 'bed' && !(typeof inVil === 'function' && inVil(h))) goHome();
  if (why) evtEv('warn', '撤退', `${String(why).replace(/打成重傷|打傷|咬傷|抓傷|被機關彈到/g, '逼退').replace(/一跛一跛/g, '').replace(/圍攻$/, '圍攻，先退了下來')}${potTot(h) > 0 ? PD.pt ? `，沒受傷（${PD.pt}）` : '，還好藥水帶得夠，沒受傷' : '，藥水用完了，趕緊退開，沒受傷'}`);   /* v23.09 檢查員 D：出門不再補滿，身上 0 瓶時不說藥水帶得夠 */   // 檢查員：失敗、撤退要寫一行原因
  if (!offline && h.m1Say !== dk()) { h.m1Say = dk(); const q0 = SAYQ; SAYQ = null; /* 委託結算時也當場說，不留到晚上 */ TALKN++; try { say(m1Line(h)); } finally { TALKN--; SAYQ = q0; } } }
// ---------- 同一次受傷的紀錄合成一條（方絢 1/1「合成一條」） ----------　§D4-2f
// HNOTE：還沒寫出去、要接在受傷那一條裡的字（不存檔）。a＝接在原因後面（怎麼被救回來的）、t＝接在最後面（人質、交情）、bad＝要用壞事的顏色
let HNOTE = null;
const evtAdd = (x, bad) => { HNOTE = HNOTE || { t:[] }; HNOTE.t.push(x); if (bad) HNOTE.bad = 1; }, evtA = w => HNOTE && HNOTE.a ? /(倒下|打倒)$/.test(w || '') ? HNOTE.a.replace(/^倒下/, '') : HNOTE.a : '';   // 原因已經寫「倒下」「打倒」就不再寫一次
const evtQuiet = f => typeof gvQuiet === 'function' ? gvQuiet(f) : f();   // 字裡有村民的名字：不要叫他跑過來
function evtEv(k, g, t){ const E = HNOTE; HNOTE = null; if (E && E.t.length) evtQuiet(() => ev(E.bad ? 'bad' : k, E.bad && /^(委託失敗|撤退)$/.test(g) ? '救援失敗' : g, `${t}。${E.t.join('，')}`)); else ev(k, g, t); }
function evtEnd(pre){ const E = HNOTE; HNOTE = null; if (E && E.t.length) evtQuiet(() => ev(E.bad ? 'bad' : 'warn', E.bad ? '救援失敗' : '委託失敗', `${pre ? pre + '。' : ''}${E.t.join('，')}`)); }   // 沒有受傷那一條可以接（第一個月不受傷、他沒撐過去）：自己寫一條
function injure(kind, why){ if (!clinicOn() && H() && (S.gen || 1) === 1) { m1NoHurt(H(), why); return; } if (kind === 'heavy') setTimeout(() => keepEcho('hurt'), 4000); let bq1 = null; if (kind === 'heavy') { lifeShift(H(), 'health'); if (typeof bigQueue === 'function' && !(S.bigQ || []).some(x => x.no === 2 && x.d === S.day)) { bq1 = { flags:[(H().mission && H().mission.kind === 'ag') ? '你排的是危險的' : '是他自己衝的'], v:{} }; bigQueue(1, bq1); } }   // v22.60：剛排了「差點死掉」就不再排「受重傷回來」；在哪、被什麼打傷、躺幾週在下面記
  const h = H(); const z0 = h.zone; h.dyingAg = 0;
  // v17.96：離線補跑也照算重傷（原本全變輕傷）
  if (typeof CKB !== 'undefined') CKB.hurt(kind);   // §惡-7-3 硬撐：說開以後，再受傷他自己來說
  h.lastHurt = S.day; h.hurtWk = dk(); h.lastHurtK = kind; /* v23.06：記最近一次是輕傷還是重傷（擡不擡擔架看這個） */ adj('mood', (kind === 'light' ? -6 : -15) * loseMood(h)); adj('stress', kind === 'light' ? 4 : 12);
  if (S.plan > 0 && !h.ownToday) adj('trust', kind === 'light' ? -1 : -5);
  if (kind === 'light') {
    h.health = clamp(h.health - 5, 0, 100); h.bedDays = Math.max(h.bedDays, 1);
    evtEv('warn', '意外', `${why}${evtA(why)}，受了輕傷，要休息到${bedEnd(h.bedDays)}結束${typeof TRK_Q !== 'undefined' && TRK_Q ? '' /* §I2-3k：試新招扭到，不接「戰力不夠」那類原因 */ : hurtWhy(h)}`);
    { const said = typeof TA_HS !== 'undefined' && TA_HS != null && dk() - TA_HS <= 1; if (said) TA_HS = null; if (!offline && !said) say(L('hurtLight')); }   // §D4-4：性格那句取代喊痛
  } else {
    h.lastHeavy = S.day; yr().hurt++;
    h.health = clamp(h.health - 20, 0, 100); const w0 = ri(3, 5), w1 = Math.max(1, w0 - clinicBed()), clW = h.bedDays > w1 || typeof cbFar === 'function' && cbOpen() && cbFar(h) /* 躺在王都 */ ? 0 : w0 - w1; h.bedDays = Math.max(h.bedDays, w1);   // §H3-2 clW：診所讓他少躺幾週
    if (h.heavyN == null) h.heavyN = hasP(h, 'scar') ? 1 : 0;   // 舊存檔：身上有疤＝以前重傷過
    h.heavyN++; h.heavyLog = (h.heavyLog || []).filter(d => S.day - d < 12).concat(S.day); if (typeof hurtFill === 'function') { hurtFill(h, bq1, why); const q2 = (S.bigQ || []).find(x => x.no === 2 && x.d === S.day); if (q2) hurtFill(h, q2.ctx, why); }   // v22.60：大事台詞照真的填（這一年第幾次、躺幾週）
    if (h.obeyed && z0 >= 0) { remember('forced', { z:z0 }); if (typeof sorryMark === 'function') sorryMark(h, 5); }
    if (hasP(h, 'scar') && !hasP(h, 'lame')) {
      h.perks.push('lame');
      evtEv('bad', '殘疾', `${why}${evtA(why)}${/舊傷/.test(why) ? '' : '，舊傷再次重創'}，${h.name}的腳從此跛了（戰力 -15%，可以靠輔具減輕）`);
      logLife(`${why}${/舊傷/.test(why) ? '' : '，舊傷復發'}，從此跛腳`);   /* v23.14：原因就是舊傷復發時不講兩次 */ adj('mood', -20); adj('stress', 15);
      if (offline) say('醫生說我的腳…以後都好不了了'); else { h.lameSay = 1; say(hurtOw()); }   // §A2-5-1 庚（方絢 12/23「修」）：醫生還沒看過，先只喊痛；醫生看完才說這句（both.js lameTick）
    } else {
      if (!hasP(h, 'scar')) h.perks.push('scar');
      h.visitDue = S.day + 1;
      evtEv('bad', '重傷', `${why}${evtA(why)}，重傷臥床，要躺到${bedEnd(h.bedDays)}結束${clW > 0 ? `（你捐過診所，少躺 ${clW} 週）` : ''}${hurtWhy(h)}`);
      logLife(`${why}，重傷臥床`);
      if (offline) say(L('hurtHeavy')); else { h.lameSay = h.lameSay || 2; say(hurtOw()); }   // 躺在床上才會說的那些話，等躺好再說
    }
  }
  // §D4-2 12/20（開發者「新手教學的時候受傷了，會直接瞬移到村莊門口，很不自然」）：人在野外受傷，不再一下子放到村口——他從受傷的地方一跛一跛走回村子（重傷撐著樹枝），到村口重傷的有人擡擔架接去診所、輕傷的自己走進診所（h.hw，畫法在 map.js drawSprite、hwCrutch）；離線補跑照舊直接回村
  const hw0 = !offline && h === H() && typeof inVil === 'function' && !inVil(h);
  h.bedHome = clinicOn() ? 0 : 1;   // §D4-2b 12/20（方絢「第一個月不要進診所，第二個才進診所」）：第一個月受的傷回家躺著養，躺到好都在家（跨到第 2 個月也不搬去診所）
  delete h.bedWhy; h.hurtEnd = dk() + h.bedDays;   // 躺到哪一週是因為受傷（頭上冒兩滴血；生病、累倒、復健躺床不冒，map.js bleedOn）
  setAct('bed'); h.zone = -1; h.target = null; h.fighting = false; h.tx = GX; h.ty = GY; h.hp = Math.max(h.hp, .2);
  if (hw0) { h.hw = { k:kind === 'heavy' || (h.hw && h.hw.k === 'heavy') ? 'heavy' : 'light', d:dk() }; h.leg = null; }
  else { delete h.hw; h.x = GX; h.y = GY; }
}

// ================= 瀕死 / 死亡 =================　§D4 §J1
let dyingTimer = null, dyingLeft = 0;
// v19.0（B4-4）：本性不變，人生大事改變一部分；一輩子副個性最多換兩次，每次動態寫一句
function lifeShift(h, k, who){ if (!h) return;
  if (k === 'careful' && !['timid', 'cheery'].includes(h.trait) /* §B4-1：膽小、樂天不跟謹慎同時出現 */ && h.trait !== 'careful' && h.trait2 !== 'careful' && (h.t2n || 0) < 2 && chance(.3)) { h.trait2 = 'careful'; h.t2n = (h.t2n || 0) + 1; ev('warn', '改變', `經過那次差點回不來，${h.name}變得謹慎多了`); logLife('差點回不來之後，變得謹慎多了'); if (typeof bigQueue === 'function') bigQueue(19, { flags:['變謹慎的（受過重傷）'], cd:24 }); }
  if (k === 'proud' && h.trait !== 'proud' && h.trait2 !== 'proud' && (h.t2n || 0) < 2 && chance(.3)) { h.trait2 = 'proud'; h.t2n = (h.t2n || 0) + 1; ev('warn', '改變', `朋友出事之後，${h.name}變得很好勝`); logLife('朋友出事之後，變得好勝'); }
  if (k === 'health' && h.goal !== 'health' && !(typeof LW !== 'undefined' && LW.is('湯', h)) /* §B8-1：走「奶奶的湯」的目標固定是開店 */ && chance(.2)) { h.goal = 'health'; ev('warn', '改變', `受了那次重傷，${h.name}開始想著平安回鄉種田`); logLife('受了重傷之後，開始想平安回鄉'); }
  if (k === 'wed' && h.goal === 'seiko' && chance(.5)) { h.goal = 'etf'; ev('good', '改變', `結婚之後，${h.name}開始存錢想買房子了`); logLife('結婚之後開始存錢買房'); }
  // v19.34（B4-4）：在乎的事，有小孩、失去親友後可能換掉一種（三成，一輩子最多一次；換掉第二種，換完就知道）
  if ((k === 'kid' || k === 'loss') && h.des && !h.desSw && chance(.3)) {
    const to = k === 'kid' ? (h.des.includes('family') ? null : 'family') : pick(['idealism', 'vengeance'].filter(x => !h.des.includes(x)));
    if (to) { h.des[1] = to; h.desK = h.desK || [0, 0]; h.desK[1] = 1; h.desSw = 1;
      const why = k === 'kid' ? '有了孩子之後' : `失去${who || '朋友'}之後`;
      ev('good', '改變', `${why}，${h.name}最在乎的事變成「${DESIRES[to].n}」`); logLife(`${why}，最在乎的事變成${DESIRES[to].n}`); }
  }
}
// v19.34（B4-3）：在乎的事 2 種——許心願時露出第一種、聊心事時露出第二種（不再照相處月數自動露出）
const desKn = (h, i) => !!(h && (h.desK || [])[i]);
function desShow(h, i, why){ if (!h || !h.des || !h.des[i]) return false; h.desK = h.desK || [0, 0]; if (h.desK[i]) return false;
  h.desK[i] = 1; ev('good', '心裡話', `${why}，你知道了${h.name}最在乎的事：「${DESIRES[h.des[i]].n}」`); return true; }
// v19.34（B4-4）：長期做某件事得到好的特點（好的特點最多兩個）
function perkGain(h, k, why){ if (!h || hasP(h, k)) return; if (h.perks.filter(p => PERKS[p] && !PERKS[p].bad).length >= 2) return;
  if (k === 'compass' && hasP(h, 'lost')) return;   // 路痴不會變成方向感好
  h.perks.push(k); ev('good', '改變', `${why}，${h.name}${k === 'night' ? '變成夜貓子了' : '的方向感變得很好'}`); logLife(k === 'night' ? '常接晚上的任務，變成夜貓子' : '走遍了 28 格，方向感變得很好'); }
function cellMark(h, z, c){ if (!h || !(z >= 0) || c == null || z >= CELL_N.length) return; h.cellsSeen = h.cellsSeen || {}; h.cellsSeen[z * 4 + c] = 1;
  if (Object.keys(h.cellsSeen).length >= CELL_N.length * 4) perkGain(h, 'compass', '走遍了全部 28 格'); }
function nightMark(h){ if (!h) return; h.nightLog = (h.nightLog || []).filter(d => S.day - d < 12); h.nightLog.push(S.day);   // 遊戲裡一天＝一個月，一年＝12 天
  if (h.nightLog.length >= 10) perkGain(h, 'night', '一年裡接了十幾次晚上的任務'); }
// v19.34（B4-4）：你怎麼對他，內在慢慢變（每罵 5 次隨和 -2、每聊心事 5 次敏感 -2；一種一輩子最多變 20；不顯示數字）
const HEX_DRIFT_TXT = { A:h => `常被你罵，${h.name}好像開始有點記仇了`, E:h => `${h.name}最近好像不太把話放心上了` };
function hexDrift(h, k, d){ if (!h || !h.hex) return; h.hexDr = h.hexDr || {}; const used = Math.abs(h.hexDr[k] || 0); if (used >= 20) return;
  const v = Math.max(-(20 - used), Math.min(20 - used, d)); h.hexDr[k] = (h.hexDr[k] || 0) + v; h.hex[k] = Math.round(clamp(h.hex[k] + v, 5, 95)); if (k === 'H') h.honest = h.hex.H;
  if (HEX_DRIFT_TXT[k]) ev('warn', '改變', HEX_DRIFT_TXT[k](h)); }
function nearDeath(why, z){ if (!clinicOn() && H() && (S.gen || 1) === 1) { m1NoHurt(H(), why); return; }   /* §D4-2c 第一個月不受傷、不瀕死 */ lifeShift(H(), 'careful');
  const h = H(); if (z != null && z >= 0) remember('nearDeath', { z });
  if (offline) { injure('heavy', why); const h2 = H(); h2.health = clamp(h2.health - 30, 1, 100); return; }   // v17.96：離線不會死，但是重傷＋健康 -30
  if (chance((typeof stT === 'function' && stT('out', 0) ? .15 : 0) + .35 + friendsN() * .05 + (hasP(h, 'social') ? .15 : 0) + ch(h, 'luck') + (isFr('priest') ? .1 : 0))) {
    (HNOTE = HNOTE || { t:[] }).a = '倒下，被路過的冒險者拖回村子';   /* §D4-2f：接在下面「重傷」那一條，不另外寫 */ if (typeof bigQueue === 'function') { S.bigQ = (S.bigQ || []).filter(x => x.no !== 1); bigQueue(2, { force:1 }); }
    injure('heavy', why); if (HNOTE) { if (HNOTE.t.length) delete HNOTE.a; else HNOTE = null; } return;
  }
  h.dyT = HNOTE; HNOTE = null;   // §D4-2f：倒數選完才知道傷勢，交情那些先留著
  h.dyingWhy = why; h.dyingZ = z; h.act = 'dying'; S.paused = true; dyingLeft = 15; h.dyingLeft = 15;
  logLife(`${why}，倒下了`);
  openDying();
}
function openDying(){   // v17.80 新版（design-wip design/ui/草圖_瀕死.png）：倒下的地方（調暗＋紅色暗角）、躺著的 Q 版勇者、紙卡標題；心跳＋倒數；金框選項
  const h = H(), cost0 = healCost(), HP = healPlan(), cost = HP.pay, fN = friendsN();
  const line = h.trust > 60 ? '老闆……對不起，我好像回不去了' : h.trust > 30 ? '……好冷……這就是結局了嗎' : '……早知道……就不聽你的了';
  $('dying').innerHTML = `
    <div class="dsc"><canvas id="dcv" width="120" height="102"></canvas><div class="dvig"></div>
      <div class="pb dttl"><b>${esc(h.name)}倒下了</b><span>${esc(h.dyingWhy || '')}</span></div></div>
    <div class="dbd">
      <div class="dbeat"><svg viewBox="0 0 260 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 H100 l8 -5 l8 5 h14 l10 -20 l11 38 l11 -26 l8 8 H260" fill="none" stroke="#e84537" stroke-width="3" stroke-linejoin="round"/></svg><span class="num"${TIPA('時間', '還能撐多久', '倒數完他會撐著等你回來選')}>${IC('時間', 2)}<b class="cr beat" id="dLeft">0:15</b></span></div>
      <div class="pb ns dsay"><span class="dnm">${esc(h.name)}</span><div>${esc(line)}</div></div>
      <button class="pb au dopt" id="dO1">${IC('生病', 3)}<span class="dtx"><b>請神官緊急救治</b><small>${HP.safe ? '事務所的錢不夠也先救：事務所的錢全部拿走，重傷臥床' : HP.short ? `事務所的錢不夠也先救：${HP.pay ? `先付 ${fmt(HP.pay)} 金，` : ''}${HP.owe > 0 ? `欠的 ${fmt(HP.owe)} 金慢慢還` : '其他的神官不收了'}` : '一定活下來，但會重傷臥床'}${healN(h) ? `<br>一年內第 ${healN(h) + 1} 次，比較貴` : ''}</small></span><span class="pb ns dpr">${IC('金幣', 2)}<b>${fmt(cost)}</b></span></button>
      <button class="pb au dopt" id="dO2">${IC('說話', 3)}<span class="dtx"><b>大喊求救</b><small>看運氣：朋友越多，越可能有人來</small></span><span class="num"${TIPA('人際', '朋友', `交情到「朋友」以上的人有 ${fN} 個`)}>${IC('人際', 2)}<b>×${fN}</b></span></button>
      <button class="dopt dlast" id="dO3">${IC('空心', 2)}<b>陪${pron(h)}走完最後一段</b></button>
    </div>`;
  $('dying').classList.add('on');
  dyingScene($('dcv'), h);
  $('dO1').onclick = () => dyingChoose(1); $('dO2').onclick = () => dyingChoose(2); $('dO3').onclick = () => dyingChoose(3);
  clearInterval(dyingTimer);
  dyingTimer = setInterval(() => { if (document.getElementById('opCv')) return; /* §K總-11 開場還沒點掉，先不倒數 */ if (dyingLeft > 0) dyingLeft--; H().dyingLeft = dyingLeft; const el = $('dLeft'); if (el) el.textContent = dyingLeft > 0 ? `0:${String(dyingLeft).padStart(2, '0')}` : '撐著'; if (dyingLeft <= 0) { clearInterval(dyingTimer); const sy = document.querySelector('#dying .dsay div'); if (sy) sy.textContent = '……老闆……我還在……等你'; } }, 1000);   // v21.07（評語 2）：倒數完不自動判死，停在畫面上等你回來選
}
// 倒下的地方：野外前三區用那一區的背景（調暗），其他地方用暗色地面；勇者躺在路上、閉著眼
function dyingScene(c, h){ if (!c) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#22262a'; g.fillRect(0, 0, 120, 102);
  const z = h.dyingZ != null && h.dyingZ >= 0 ? h.dyingZ : (h.zone ?? -1), Y0 = 68;   // 只取野外畫面下半（樹＋路），勇者才夠大
  try { if (z >= 0 && z <= 2) { const st = zoneStrip(z); g.drawImage(st, Math.max(0, Math.round(st.width / 2 - 60)), Y0, 120, 102, 0, 0, 120, 102); } else { g.fillStyle = '#3a3530'; g.fillRect(0, 124 - Y0, 120, 102); } } catch (e) {}
  g.fillStyle = 'rgba(16,12,18,.6)'; g.fillRect(0, 0, 120, 102);
  try { drawSprite(g, h, 60, 142 - Y0, true, 0, { moving:false, noEmo:true, expr:'sick' }); } catch (e) {} }
const dyingSafe = () => !!S.featNew && S.day < 12;   // v21.07（評語 2）：第一代第一年，錢不夠也能請神官（事務所的錢全拿去，不留欠款）
// §D4-4 方絢 12/31：一年內（12 個月滾動）請神官越多次越貴；第一代第一年不算次數，第二年才開始算；被路人救、大喊求救不算
const healFree = () => (S.gen || 1) === 1 && S.day < 12, healN = (h = H()) => healFree() ? 0 : (h.healD || []).filter(d => d > S.day - 12).length, healNth = () => Math.min(3, healN());   // 0＝這次是一年內第 1 次；第 4 次以後一樣貴
const healCost = () => Math.round((200 + H().lv * 120) * HEAL_UP[healNth()] * CLINIC.fee[clinicLv()] * (isFr('priest') ? .85 : 1));   // §H3-2 捐診所打折
// §D4-4 重傷先救、慢慢還（方絢 12/22，順序表 專案資料夾 重傷先救_慢慢還/）：救治費一律事務所出。錢不夠：先付事務所手上的一半，其餘記在 S.healOwe，月結最後還；第 1 年照舊全拿、不留欠款
function healPlan(){ const c = healCost(); const g = Math.max(0, Math.floor(S.gold)); if (S.gold >= c) return { c, pay:c, owe:0 }; if (dyingSafe()) return { c, pay:g, owe:0, safe:1 };
  const pay = Math.floor(g / 2); return { c, pay, owe:Math.max(0, Math.min(c - pay, HEAL_CAP[healNth()] - Math.round(S.healOwe || 0))), short:1 }; }
const healPart = o => Math.min(o, Math.max(HEAL_PAY, Math.round(o * HEAL_RATE)));   // 這個月該還多少
function healTick(){ let o = Math.round(S.healOwe || 0); if (o <= 0) return;
  const n = S.gold >= HEAL_KEEP ? Math.min(healPart(o), Math.floor(S.gold)) : 0; o -= n; S.healOwe = o; if (n) { S.gold -= n; finAdd('heal', -n); } S.healL = { d:S.day, n, left:o }; if (!o && !offline && S.healG === S.gen) S.healThx = S.gen;
  ev(o ? '' : 'good', '還神官', !n ? `事務所的錢不多，這個月先不還神官，還欠 ${fmt(o)} 金` : o ? `事務所還了神官 ${fmt(n)} 金，還欠 ${fmt(o)} 金` : '欠神官的錢還清了'); }
function healAll(){ const o = Math.round(S.healOwe || 0); if (o <= 0 || S.gold < o) return; S.gold -= o; finAdd('heal', -o); S.healOwe = 0; ev('good', '還神官', `事務所一次還了 ${fmt(o)} 金，欠神官的錢還清了`); if (S.healG === S.gen) S.healThx = S.gen; renderAll(); }
// 還清後他說一聲謝謝：只有被救的那位才說；月結卡上說過就不再冒泡泡，沒說到（十二月沒有月結卡、在「錢」頁按還清）就等畫面空出來、白天他醒著再說
setInterval(() => { try { if (!S || !S.healThx || offline || S.paused || S.q) return; const h = H(), hr = hourOf(); if (S.healThx !== S.gen) { S.healThx = 0; return; }
  if (hr < 8 || hr >= 20 || sheetT || $('mission').classList.contains('on') || ['dead', 'retired', 'left', 'dying', 'gone'].includes(h.act)) return; S.healThx = 0; say(mlPick('healDone', h)); } catch (e) {} }, 800);
// 救回來那一刻的卡：只講欠多少、每月還多少；關掉以後他才開口
function healCard(add, then){ const o = Math.round(S.healOwe), p = npc('priest'); openPop(pSay(p && p.alive ? p : null, `人救回來了，要躺一陣子。${o > add ? `加上之前的，一共欠 ${fmt(o)} 金` : `剩下的 ${fmt(o)} 金`}不急，事務所每個月還我一成就好，最少 ${HEAL_PAY} 金。`), '神官', '生病');
  if ($('popOk')) $('popOk').style.display = ''; const t = setInterval(() => { if (!$('mission').classList.contains('on')) { clearInterval(t); then(); } }, 150); }
function dyingChoose(k){
  clearInterval(dyingTimer); $('dying').classList.remove('on');
  const h = H(); S.paused = false; HNOTE = h.dyT || null; delete h.dyT;
  if (k === 1) { const HP = healPlan(); if (!healFree()) h.healD = [...(h.healD || []).filter(d => d > S.day - 12), S.day];
    const sy = () => { if (H() === h && h.act !== 'dead') say('……你把我救回來了？謝謝你，老闆'); }; S.gold -= HP.pay; if (HP.pay) finAdd('cure', -HP.pay); if (HP.owe) { S.healOwe = Math.round(S.healOwe || 0) + HP.owe; S.healG = S.gen; } adj('trust', 15); logLife('經紀人花大錢請神官救回一命'); remember('saved'); h.act = 'idle'; injure('heavy', h.dyingWhy); if (HP.short && S.healOwe > 0) healCard(HP.owe, sy); else sy(); }
  else if (k === 2 && chance(.3 + friendsN() * .08 + (hasP(h, 'social') ? .15 : 0) + ch(h, 'luck') + clinicHelp())) { keep('dying', 0); logLife('被路過的冒險者救回一命'); h.act = 'idle'; (HNOTE = HNOTE || { t:[] }).a = '倒下，大喊求救，被路過的冒險者救了回來'; injure('heavy', h.dyingWhy); if (HNOTE) delete HNOTE.a; }
  else { if (HNOTE) HNOTE.t = HNOTE.t.map(x => x.replace(/，[^，]*很自責$/, '')); evtEnd(h.dyingWhy);   /* 先寫委託失敗，再寫他過世（過世那裡會存檔） */ const p = h.partner && npc(h.partner); die(k === 3 ? `${h.dyingWhy}，在經紀人的陪伴下離世` : `${h.dyingWhy}，沒有等到救援`, 'dead'); }
  evtEnd(h.dyingWhy); renderAll();
}
function die(why, kind){
  const h = H(); h.act = kind; h.endWhy = why; logLife(why);
  if (kind === 'dead' && S.healOwe > 0) { ev('', '還神官', `神官說，欠的 ${fmt(S.healOwe)} 金不用還了`); S.healOwe = 0; }   // §D4-4：他過世，剩下的免了；退休、離開照樣繼續還
  if (kind === 'dead') { const hit = h.dyingAg ? 30 : 8; repAdd(-hit, '勇者倒下'); if (h.dyingAg) ev('bad', '輿論', `大家都說是你的事務所把${h.name}逼上死路（口碑 -${hit}）`); }
  if (kind === 'left' && !/第一位勇者帶走/.test(why) /* §故-2-3-演公：跟著阿遠走的，不會到處說壞話 */ && (h.burn > 60 || h.trust < 25)) { repAdd(-12, '勇者離開後到處說壞話'); ev('bad', '輿論', `${h.name}離開後，到處說事務所的壞話（口碑 -12）`); }
  S.paused = true; save(); openEnd();
}

// ================= 人性事件（每天早上檢查） =================　§I4 §B4
function humanEvent(){
  const h = H();
  if (--h.humanCd > 0) return false;
  const go = () => { h.humanCd = ri(3, 6); return true; };
  // 被壓榨到逃走
  if (h.burn > 85 && h.trust < 45 && S.queue.filter(it => it.kind !== 'rest').length >= 2 && chance(.3)) {
    h.goneDays = ri(2, 5); setAct('gone'); h.alpha = 0; repAdd(-6, '勇者受不了而出走');
    ev('bad', '出走', `${h.name}看著排得滿滿的工作表，半夜逃走了（${pron(h)}累積太累、又不太信任你；排程別塞太滿）`); say('我不是你的賺錢機器。'); logLife('受不了被壓榨，逃離了村子');
    ask('gone', '（要怎麼辦？）', ['寫信給' + pron(h), '花 300 金派人去找', '放手，讓' + pron(h) + '靜一靜'], {}, h.goneDays);
    return go();
  }
  // 不告而別
  if (h.stress > 88 && h.trust < 35 && !(h.trait === 'loyal' && chance(.8)) && chance(.5)) {
    h.goneDays = ri(2, 5); setAct('gone'); h.alpha = 0;
    ev('bad', '不告而別', `${h.name}半夜收拾行李離開了村子，只留下一張紙條（壓力太大、又不太信任你）`);
    say('老闆，我需要一個人想想。不要找我。');
    logLife('不告而別，離開了村子');
    ask('gone', '（要怎麼辦？）', ['寫信給' + pron(h) + '', '花 300 金派人去找', '放手，讓' + pron(h) + '靜一靜'], {}, h.goneDays);
    return go();
  }
  // 罷工 / 談判抽成
  // 證照進修族：被挖角
  if (!defWeek() /* §D6-5：怪物潮那週不挖角、不談抽成，先守村 */ && h.goal === 'cert' && S.cut >= 30 && h.trust < 55 && chance(.3)) {
    setAct('strike'); ev('warn', '挖角', `銀月經紀社來找${h.name}談條件`);
    ask('hop', `銀月經紀社來挖角，說委託只抽 ${cutOf('board', 20)}%，還幫我出進修費。你能比照嗎？`, [`好，降到 ${cutOf('board', 20)}%`, '給你 500 金進修費', '不行'], {});
    return go();
  }
  if (!defWeek() && (h.trust < 40 && S.cut >= 30 || h.goal === 'seiko' && S.cut >= 25 && h.trust < 55) && chance(.35)) {
    setAct('strike');
    const want = Math.max(10, S.cut - 10), mid = Math.max(10, S.cut - 5), b = cutOf('board');
    ev('warn', '罷工', `${h.name}今天不出門，說要跟你談抽成（委託抽 ${b}%，${pron(h)}對你的信任只有 ${Math.round(h.trust)}）`);
    ask('cut', `老闆，委託抽 ${b}% 太多了。降到 ${cutOf('board', want)}%，不然我不幹了。`, [`好，降到 ${cutOf('board', want)}%`, `各退一步，${cutOf('board', mid)}%`, '不行，照合約來'], { want, mid });   // v21.28：台詞講實際抽的 %（原本講合約的 30%，畫面上看到的卻是 50／35）
    return go();
  }
  // 擺爛
  if ((h.mood < 25 || h.burn > 80) && chance(clamp((hx(h, 'C') < .3 ? .7 : .4) + (.5 - hx(h, 'C')) * .4, .1, .9))) {
    h.slackDays = ri(1, 3); setAct('slack');
    ev('warn', '擺爛', `${h.name}心情很差，接下來 ${h.slackDays + 1} 週打算整天躺著${moodWhy(h)}`);
    say(pickS(['……不想動。什麼都不想做。', '反正打了也沒用，躺著就好']));
    logLife('陷入低潮，擺爛了好幾天');
    return go();
  }
  // 心情差：請大家吃飯（少年請朋友吃點心），或自己喝悶酒（少年吃悶點心）
  if (!defWeek() /* §D6-5：怪物潮那週不去請客、喝悶酒，先守村 */ && h.mood < 40 && h.wallet > 60 && chance(hasP(h, 'drinker') || hx(h, 'H') < .3 ? .5 : .25)) {
    const lose = Math.round(h.wallet * rand(.5, 1));
    if (treatOk(h) && chance(.4)) { treatStart(h); return go(); }   // §I2-10 方絢 12/24：賭場欠債改成「今天我請！」（tavgame.js）；錢晚上結帳才扣
    h.wallet -= lose; setAct('drink'); adj('stress', -15); adj('mood', 5); const yt = youth(h);   // v21.50 少年：吃悶點心
    ev('warn', yt ? '吃悶點心' : '喝悶酒', yt ? `${h.name}跑去酒館點了一桌點心，花掉了 ${fmt(lose)} 金` : `${h.name}跑去酒館，花掉了 ${fmt(lose)} 金`);
    say(yt ? '再一塊……再吃一塊蛋糕就好' : '再一杯……再一杯就好');
    return go();
  }
  // 接私活
  if ((hx(h, 'H') < .3 || hx(h, 'H') < .35) && h.wallet < 40 && h.trust < 55 && chance(.25 + (1 - hx(h, 'H')) * .25)) {
    h.privDays = 2; setAct('private'); h.alpha = 0;
    ev('warn', '失聯', `${h.name}一早就不見人影，村人說${pron(h)}好像自己接了一個委託`);
    logLife('瞞著經紀人接了私活'); if ((S.office.intel || 0) >= 5) ev('warn', '情報站', `檔案櫃的眼線回報：${h.name}去接了一件私活`);   // v22.16：情報站 5 級
    return go();
  }
  // 過勞
  if (h.sta < 15 && (h.trait === 'brave' || h.trait === 'hot') && chance(.4)) {
    ev('bad', '過勞', `${h.name}硬撐著出門，結果在路邊暈倒`); h.wkFaint = 1;
    h.health = clamp(h.health - 15, 0, 100); h.bedDays = 2; h.bedWhy = 'rest'; setAct('bed'); logLife('過勞暈倒');
    say('我只是……有點頭暈……');
    return go();
  }
  // 壓力大時躲在家
  if (h.stress > 75 && h.trait === 'careful' && chance(.5)) {
    setAct('rest'); say('外面好危險……我今天不想出去'); return go();
  }
  return false;
}
function goneReturn(){
  const h = H(); const p = clamp(.45 + h.trust / 200 + (h.letter ? .2 : 0) + (h.search ? .25 : 0), 0, .95);
  h.letter = 0; h.search = 0;
  if (chance(p)) {
    h.alpha = 1; h.x = GX; h.y = GY; h.tx = GX; h.stress = 40; adj('mood', 10); setAct('rest');
    ev('good', '回來了', `${h.name}背著行李回到村子`); say('我回來了。……謝謝你沒有放棄我。'); logLife('離開幾天後回到村子');
  } else die(`離開村子後再也沒有回來`, 'left');
}
function privReturn(){
  const h = H(); h.alpha = 1; h.x = GX; h.y = GY; h.tx = GX; h.ty = GY;
  const r = power(h) / (zD1(Math.min(topZ(), bestSafeZone() + 1)) * 1.1);
  if (chance(clamp(.3 + r * .4, .2, .85))) {
    const g = ri(150, 400) * (1 + H().lv / 10); h.wallet += Math.round(g);
    ev('warn', '私活', `${h.name}回來了，口袋多了 ${fmt(g)} 金，一毛都沒分給你`); adj('mood', 10); setAct('rest');
    ask('priv', '……幹嘛這樣看我，我自己賺的錢不行嗎', ['算了，平安就好', '下次先跟我說', '這違反合約，罰你一半'], { g });
  } else { setAct('idle'); injure(chance(.5) ? 'heavy' : 'light', '接私活時出了差錯'); }
}

// ================= v2：人際與兩難 =================　§I3 §I4
function relWord(n){
  const h = H();
  if (n.gone === 'moved') return '搬走了';
  if (n.gone === 'hero') return '成了你旗下的勇者';
  if (n.gone === 'retired') return '退休了';
  if (n.gone === 'home') return '還太小，先回家了';
  if (n.gone === 'ward') return '還小，回去長大了，長大會再來';
  if (n.gone === 'away') return '離開村子去闖蕩了';
  if (n.gone === 'left') return '跟著師父離開了';
  if (!n.alive) return '已故';
  if (n.dark) return n.aff >= 50 ? '很談得來（？）' : '來路不明';
  if (n.role === 'rival') return '對手';
  if (n.id === h.partner) return h.married ? '伴侶' : '戀人';
  return n.aff >= 80 ? '摯友' : n.aff >= 65 ? '好朋友' : n.aff >= 50 ? '朋友' : n.aff >= 25 ? '認識' : '點頭之交';
}
// 勇者聽不聽你的：回傳 true 表示照你的建議
const heeds = () => { const h = H(); return chance(clamp(.55 + h.trust * .004 + T(h).obey, .15, .97)); };
// 下一週有大事：怪物潮要來（或還沒守完）、武鬥大會要比。socialTick 在月底擲，急報會跟隔天早上的守村、大會撞在一起
const bigWkNext = () => { const d = S.day + 1, T = S.tour; return !!S.defPend || S.defWait != null || d >= (S.defNext ?? 1e9) || !!T && T.y === curY() && (S.day % 12 === 9 /* 大會也在這個月底開始問打法（seasonTick） */ || !!T.wait || T.due != null); };
function socialTick(){
  const h = H(); if (h.socialCd > 0) { h.socialCd--; return; }
  if (!['idle', 'rest', 'home', 'hunt', 'drink'].includes(h.act) || h.bedDays > 0) return;
  const alive = S.npcs.filter(n => n.alive && n.role !== 'rival');
  const opts = [];
  if (alive.some(n => n.aff >= 40) && h.lv >= 4 && !bigWkNext()) opts.push('kidnap');   // §I4-1：下一週就是守村或武鬥大會，不冒急報（方絢 12/24「可以」）
  // v22.01 突發事件重排（開發者 12/15）：撿錢包搬到偶發好事（併掉路邊撿錢、改成頭上泡泡）、可疑神藥拿掉（留阿可假祕藥）
  { const rv = npc('rival'); if (h.lv >= 5 && rv && rv.alive && !rv.gone && !(typeof mwBusy === 'function' && mwBusy()) /* §B4-3-戰：你下的戰帖已經排了，對手就不再來下 */) opts.push('duel'); }
  const lover = !h.partner && !famNoLove(h) && h.age >= 20 && alive.find(n => dateable(n) && n.aff >= (dw(h, 'romance') ? 50 : 60));
  if (lover && !S.cf) opts.push('love', 'love', 'love');
  const pa = h.partner && npc(h.partner);
  if (pa && pa.alive && !h.married && !h.wedGo && !h.wedOn && pa.aff >= 85 && S.day - h.together > 10) opts.push('propose', 'propose');
  if (pa && pa.alive && !(typeof LW !== 'undefined' && LW.is('人', h)) /* §B8-2：他已經有小米了 */ && h.married && h.kidWish === 'no' && !h.child && h.kidTalk !== h.partner /* 跟這一位談過一次就不再問 */ && S.day - h.married > 15) opts.push('kid');
  if (!famFar(h) || famGone(famOf(h).dad) || famHold(h) || famQuiet(h)) ;   /* §B7 爸媽住村子裡，不會寫信來；§I2-5b 家裡來信出事那段時間也不會又叫他回去 */ else if (h.goal === 'filial') opts.push('parents', 'parents'); else if (h.age < 30) opts.push('parents');
  if (!h.partner && !famNoLove(h) && h.age >= 22 && (dw(h, 'romance') || dw(h, 'family') || h.kidWish === 'want' || h.age >= 27)) opts.push('meetcute', 'meetcute');
  if (!chance(.25)) return;
  h.socialCd = ri(4, 8);
  const k = pick(opts);
  if (k === 'kidnap') {
    const n = pick(alive.filter(n => n.aff >= 40)), z = Math.min(topZ(), bestSafeZone() + 1), cost = 300 + h.lv * 60;
    ev('bad', '急報', `${n.title}${n.name}在${ZONES[z].n}被${ZONES[z].mon}抓走了`);
    ask('kidnap', `老闆！${n.name}被抓走了！我要去救他！`, ['去救！', `花 ${fmt(cost)} 金請傭兵`, '太危險了，別去'], { id:n.id, z, cost }, 1);
  }
  if (k === 'duel') h.duelLater = { d:S.day };   // v22.01：改成新人下戰帖那套（人走到他旁邊開口、他照個性自己回答）；先記著，等他白天在村子路上才讓對手走過來（js/tufa.js tfDuel）
  if (k === 'love') ask('love', `老闆……我好像喜歡上${lover.title}${lover.name}了。你覺得我該告白嗎？`, ['去吧！', '專心當勇者', '你自己決定'], { id:lover.id });
  if (k === 'parents') {
    const mg = famMomGone(h); if (!h.partner && !famNoLove(h) && h.age >= 24 && chance(.5)) ask('parents', mg ? FAM_SAY.marry : '爸媽又在催婚了，說隔壁的誰誰誰都生第二胎了……', ['你的人生你決定', '那就認真找找看吧', '別理他們'], { t:'marry' });
    else ask('parents', mg ? FAM_SAY.job : '爸媽寫信來，叫我別當勇者了，回老家幫忙種田……', ['做你自己想做的事', mg ? '聽你爸的，回去看看' : '聽爸媽的，回去看看', '你自己決定'], { t:'job' });
  }
  if (k === 'meetcute') { const v = S.npcs.filter(n => dateable(n) && n.id !== h.partner).sort((a, b) => compat(h, b) - compat(h, a))[0];
    if (v && !(S.lfeQ || []).some(x => x.k === 'meet')) (S.lfeQ = S.lfeQ || []).push({ k:'meet', at:dk(), id:v.id, hid:h.gen, hr:18 }); }   // §F5-演 ② v23.14（細跑第 11 條，方絢 12/23 選「等當天晚上、他在村子裡才演」）：演完才寫訊息、說感想、加交情（lifev.js meetDone）；他不在、你不在就往後延
  if (k === 'kid') ask('mateKid' /* 原本叫 kid，跟孩子寄信那題（kid.js）撞名：變成頭上泡泡、一換週就收掉、選了沒有作用（方絢 12/22 修） */, `${pa.name}說想要小孩……可是我還想過兩個人的生活`, ['支持你的決定', '有孩子也很好啊', '你們兩個好好談'], { id:pa.id });
  if (k === 'propose') ask('propose', `我想跟${pa.name}求婚。可以借我錢買戒指嗎？（500 金）`, ['當然！（500）', '現在還太早', '用你自己的錢'], { id:pa.id });
}
function rescued(n, self){
  if (!n) return; const h = H();
  n.aff = clamp(n.aff + 30, 0, 100); adj('mood', 15); remember('rescued', { n:n.name }); if (self) wishHook('hero');
  ev('good', '平安歸來', `${n.title}${n.name}被${self ? h.name : '傭兵'}救了回來`); logLife(`${self ? '親手救回' : '花錢請人救回'}${n.name}`);
  if (!self) addFame(3);
  if (!offline) say(self ? `${n.name}沒事了！還好我有去` : `${n.name}平安回來了……謝謝你`);
}
// v21.54（開發者 12/13 選乙）：村子喪事錯開——整個村子半年最多一場（老死、病逝、流行病、闖村都算）；你派人去救沒救到、掩護他而死的照舊發生，但也算一場
const FUNERAL_GAP = 6, funeralOk = () => !elderIll() && S.day - (S.fnAt ?? Math.max(-99, ...(S.npcs || []).map(n => n.alive ? -99 : n.diedAt ?? -99))) >= FUNERAL_GAP;   // 前代病重、等著見最後一面的時候也先不辦別的；舊存檔沒有 fnAt，看村民身上記的
function npcDies(n, why){
  if (!n || !n.alive) return; const h = H(), bad = /遇害|喪命|救|流行病/.test(why);   // bad＝不是老了病了走的
  S.fnAt = S.day; if (S.byeV && S.byeV.id === n.id) S.byeV = null;
  n.alive = false; n.diedAt = S.day; const pt = n.id === h.partner, near = n.aff >= 50 || famParent(h, n.id);   /* §B7 住在村子裡的爸媽：照要好的人演 */ const close = Math.max(n.aff, famParent(h, n.id) ? 50 : 0) / 100 + (pt ? .8 : 0); if (near) { lifeShift(h, 'proud'); lifeShift(h, 'loss', n.name); if (typeof bigQueue === 'function') bigQueue(23, { force:1, flags:['過世'].concat(n.id === h.partner ? ['另一半'] : []), v:{ 人:n.name } }); }
  if (near && n.id !== h.partner && !offline && typeof byeLetter === 'function') byeLetter(n.id);   // v21.56：可以帶他去墓園
  // v21.54：看交情難過——要好的（50 以上、另一半）照舊很難過；認識的（25～49）難過一陣子；不熟的只難過一下，也不寫進他的一生
  const tier = near || n.id === h.partner ? 2 : n.aff >= 25 || /救|掩護/.test(why) ? 1 : 0;   // 為了他、或你們沒救到的，不熟也一樣難過
  if (tier) { ev('bad', '噩耗', `${n.title}${n.name}${why}`); logLife(`${n.name}${why}`); } else news('warn', `${n.title}${n.name}${why}`, true);
  if (n.aff >= 25 || tier === 2) remember('npcDied', { n:n.name });
  if (tier) whyAdd('gone', tier === 2 ? 18 + 45 * close : 13, n.name); if (tier === 2) { adj('mood', -10 - 25 * close); adj('stress', 8 + 20 * close); } else if (tier) { adj('mood', -8); adj('stress', 5); } else adj('mood', -2);
  if (dw(h, 'vengeance') && !h.wish && /遇害|喪命|救/.test(why)) {   /* v21.54：老了、病了走的不說要報仇 */ const z = Math.min(topZ(), bestSafeZone() + 1); h.wish = { k:'zone', z, t:20, p:0, n:`想替${n.name}報仇，在${ZONES[z].n}打 20 隻怪`, until:S.day + 24 }; }
  famDies(h, n);   // §B7 記進家人紀錄（另一半過世：之後不生孩子、不再喜歡別人）
  if (pt) { if (!offline) say(`${n.name}……不要丟下我……`); }
  else if (!offline) say(/掩護/.test(why) ? `${n.name}……是為了救我……` : /沒能被/.test(why) ? `${n.name}……要是早一點就好了……` : tier === 2 ? (bad ? `${n.name}……為什麼是他……` : `${n.name}……我還想多陪他說說話的……`) : tier ? `${n.name}……以後路上碰不到他了` : bad ? `${n.name}……怎麼會這樣……` /* 不是老了走的：不說「一路好走」 */ : `${n.name}走了啊……希望他一路好走`);
}

const QH = {
  contract(i, d){ const h = H();
    if (i !== 0) { if (hx(h, 'X') < .4 || dw(h, 'independence')) say('還好沒簽……我真的不想一直上台'); return; }
    S.gold += d.pay; finAdd('other', 0); S.contract = { who:d.who, need:d.need, done:0, pen:d.pay * 2, until:S.day + 12 }; ev('good', '簽約', `和${d.who}簽下一年代言合約，先拿到 ${fmt(d.pay)} 金`);
    if (hx(h, 'X') < .4 || dw(h, 'independence')) { adj('mood', -8); adj('trust', -3); say(pickS(['又要上台……老闆你真的很會接', '我可以不要上鏡頭嗎……'])); } else say(pickS(['代言？聽起來很好玩！', '我會上鏡頭的！'])); },
  draft2(i){ const h = H();
    if (i === 1 && hasU('draftPass') && S.draftPassY !== Math.floor(S.day / 12)) { S.draftPassY = Math.floor(S.day / 12); adj('trust', 8); S.draftNext = S.day + ri(36, 48); ev('good', '首席特權', '以王國首席經紀的身分婉拒了徵召，王國沒有追究'); say('……謝謝你保護我'); keep('draft', 1); return; }
    if (i === 1) { addFame(-80); repAdd(3, '抗命拒絕王國徵召'); adj('trust', 8); S.draftNext = S.day + ri(18, 24); ev('bad', '抗命', '你的事務所拒絕了王國的定期徵召，王國記下了這筆帳（名聲 -80，下次徵召會更快來）'); say('……謝謝你保護我'); return; }
    S.queue.unshift({ id:Date.now(), urg:1, kind:'ag', ag:'border', n:'王國定期徵召：駐守邊境', days:3, ...(([z, c]) => ({ z, cell:c, D:Math.round(cellD0(z, c)) }))(deepSafe(h)), fame:30, gold:0, share:0, until:S.day + 3, agreed:1 });
    S.qKey = S.queue.map(x => x.id).join(','); say(pickS(['……知道了，我會活著回來', '國家的命令，沒辦法']));
    if (dw(h, 'independence')) adj('mood', -8); },
  tReg(i, d){ const h = H();
    if (i === 0 || i === 1) { const c = d.fee; if (S.gold < c) { sys('事務所的錢不夠'); return; }
      if (tHates(h) && !heeds()) { say(pickS(['我真的不想去……就當我任性一次', '報名費我還你，我不要上台'])); adj('trust', -2); return; }
      S.gold -= c; S.tour = { y:curY() }; adj('mood', tWants(h) ? 8 : tHates(h) ? -6 : 2); say(tWants(h) ? pickS(['好耶！我會拿冠軍回來', '我要開始特訓了！']) : pickS(['好吧，我盡量', '……既然報了就好好打'])); return; }
    if (tWants(h)) { if (i < 0 && S.autonomy === 'free' && h.wallet >= d.fee) { h.wallet -= d.fee; S.tour = { y:curY() }; say('你沒回，我就自己報名了！'); return; } adj('mood', -8); say(L('tSad')); } },
  tStrat(i){ const h = H(); if (!S.tour) return; if (h.act === 'bed' || h.bedDays > 0) { S.tour = null; ev('warn', '武鬥大會', `${h.name}還在${bedN(h)}，只好棄權`); if (!offline) say(L('tSad')); return; }   /* 「晚點再回答」之後才病倒、受傷的：棄權，跟月底、年底同一套 */ tourStart(1); },   // §名-2-打（方絢 1/1「拿掉，直接開打」）：三種打法拿掉，看完對手就開打；沒回也照樣開打
  tAdv(i, d){ const T = S.tourShow; if (T) { T.pz = 0; S.paused = false; } },   // 每場前的對手介紹：按了就演這一場（這一場出發時已經算好，不重算）
  favor(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive) return;
    let yes = i === 0 || (i === 2 || i < 0) && chance(.35 + hx(h, 'A') * .4 + dw(h, 'idealism') * .3 + (n.aff >= 50 ? .2 : 0));
    if (i === 1 && (hx(h, 'A') > .7 || dw(h, 'idealism')) && !heeds()) { yes = true; say(`${n.name}都開口了，我不能不幫`); }
    if (!yes) { affAdd(n.id, -6); if (i !== 1) say('……這次就先不幫了'); ev('warn', '婉拒', `${h.name}沒有答應${n.name}的請託`); return; }
    if (qMisN() >= Q_CAP || S.queue.length >= Q_MAX) { sys(`手上已經接 ${Q_CAP} 件，只好跟對方說之後再說`); return; }
    S.queue.push({ id:Date.now(), kind:'offer', n:`幫${n.name}${d.w}`, z:d.z, cell:0, D:Math.round(cellD0(d.z, 0)), days:1, reward:0, favor:n.id, until:S.day + 6, agreed:1, ...(i === 0 ? {} : { by:'hero' }) }); S.qKey = S.queue.map(x => x.id).join(',');   // §I2-7 v23.04（Duet v23.03 第 4 局：沒排委託，紀錄卻寫「很累了，還是被排去『幫老霍護送』」）：你沒點、他自己答應的，算他自己接的
    say(i === 0 ? L('favorYes') : `我答應${n.name}了`); if (i !== 0) sysSee(`（${h.name}自己答應了${n.name}，排進排程）`); },
  npcLoan(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive) return;
    let yes = i === 0 ? true : i === 1 ? (hx(h, 'A') > .75 && !heeds()) : chance(.3 + hx(h, 'A') * .4 + (n.aff >= 60 ? .2 : 0) - dw(h, 'saving') * .4);
    if (i === 1 && yes) say(`可是${n.name}真的很需要……我還是借了`);
    if (!yes || h.wallet < d.g) { affAdd(n.id, -3); if (i !== 1) say('……我還是沒借'); return; }
    h.wallet -= d.g; n.owe = { g:d.g, due:S.day + ri(6, 15) }; affAdd(n.id, 8); if (i !== 1) say(i === 0 ? `${n.name}說一定會還` : `我借了，希望${thp(n)}會還`); },
  donate(i, d){ const n = npc(d.id); let g = i === 0 ? d.g : i === 1 ? Math.round(d.g / 2) : 0;
    if (g && S.gold < g) { sys('事務所的錢不夠'); g = 0; }
    if (!g) { if (n) affAdd(n.id, -5); repAdd(-1, '拒絕村長的捐款請求'); return; }
    S.gold -= g; addFame(i === 0 ? 15 : 6); repAdd((i === 0 ? 4 : 2), '捐款給村子'); if (n) affAdd(n.id, i === 0 ? 15 : 7); ev('good', '捐款', `事務所捐了 ${fmt(g)} 金給村子，村民都看在眼裡`); },
  wedding(i, d){ const h = H(), a = npc(d.a), b = npc(d.b); if (!a || !b) return;
    if (i === 0 && S.gold >= 300) { S.gold -= 300; [a, b].forEach(x => affAdd(x.id, 10)); addFame(3); adj('mood', 8); say('喜酒好好吃！大家都說事務所很大方'); }
    else if (i === 0 || i === 1) { S.gold -= 100; [a, b].forEach(x => affAdd(x.id, 5)); adj('mood', 6); say(pickS(['婚禮好感人……', '被拉去跳舞了，好丟臉']));
      if (!h.partner && (dw(h, 'romance') || dw(h, 'family'))) adj('mood', -3); }
    else [a, b].forEach(x => affAdd(x.id, -4)); },
  visitNpc(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive) return;
    if (i === 0 && S.gold >= 50) { S.gold -= 50; affAdd(n.id, 8); adj('mood', 3); ev('good', '探病', `${h.name}帶水果去看${n.name}`); }
    else if (i === 1 && S.gold >= 200) { S.gold -= 200; affAdd(n.id, 10); n.sick = Math.min(n.sick || dk() + 1, dk() + 1); n.cured = 1; ev('good', '探病', `${n.name}接受治療，很快就會好`); }
    else if (i === 2 || i < 0) { if (hx(h, 'A') > .6 && !heeds()) { affAdd(n.id, 6); say('……我還是偷偷去看了一下'); } else affAdd(n.id, -3); }
    else sys('錢不夠'); },
  draft(i, d){ const h = H();   // v22.01：突發的徵召令已經拿掉（只剩定期徵召 draft2），留著給舊存檔裡排著的那題答完
    if (i === 1 && S.gold >= d.fine) { S.gold -= d.fine; adj('trust', 5); say('謝謝老闆……我欠你一次'); keep('draft', 1); return; }
    if (i === 2 && hasU('draftPass') && S.draftPassY !== Math.floor(S.day / 12)) { S.draftPassY = Math.floor(S.day / 12); adj('trust', 8); ev('good', '首席特權', '以王國首席經紀的身分婉拒了徵召，王國沒有追究'); say('……謝謝你保護我'); keep('draft', 1); return; }
    if (i === 2) { addFame(-60); repAdd(4, '拒絕徵召，保護勇者'); adj('trust', 8); ev('bad', '抗命', '你的事務所拒絕王國徵召，王國對你們很不滿（名聲 -60）'); say('……謝謝你保護我'); keep('draft', 1); return; }
    if (i === 0) keep('draft', 0);
    if (i === 1) sys('罰金不夠，只能讓他去了');
    S.queue.unshift({ id:Date.now(), urg:1, kind:'ag', ag:'border', n:'王國徵召：駐守邊境', days:3, ...(([z, c]) => ({ z, cell:c, D:Math.round(cellD0(z, c)) }))(deepSafe(h)), fame:30, gold:0, share:0, until:S.day + 3, agreed:1 });
    S.qKey = S.queue.map(x => x.id).join(','); say(pickS(['……知道了，我會活著回來', '國家的命令，沒辦法']));
    if (dw(h, 'independence')) adj('mood', -8); },
  plague(i, d){ const h = H();
    if (i === 0 && S.gold >= d.cost) { S.gold -= d.cost; h.health = clamp(h.health + 40, 0, 100); h.bedDays = 0; adj('trust', 6); say('喝了藥，好多了。謝謝老闆'); keep('plague', 1); return; }
    if (i === 1) keep('plague', 0);
    if (chance(.35)) { h.health = clamp(h.health - 20, 0, 100); h.bedDays = Math.max(h.bedDays, 3); ev('bad', '病情惡化', `${h.name}的病情惡化了`); say('好難受……'); if (h.health <= 0) die('在流行病中病逝', 'dead'); } },
  lawsuit(i, d){   // v22.01：官司已經不會再發生，留著給舊存檔裡排著的那題答完
    if (i === 0) { S.gold -= d.c; ev('warn', '和解', `你賠了 ${fmt(d.c)} 金和解`); return; }
    if (chance(.5)) { addFame(20); ev('good', '勝訴', '官司打贏了，反而讓事務所名聲更響亮'); }
    else { S.gold -= d.c * 2; addFame(-30); ev('bad', '敗訴', `官司打輸了，賠了 ${fmt(d.c * 2)} 金，還丟了面子`); } },
  family(i){ const h = H();   // §I2-5b 方絢 12/22：結果先決定、先不說，等他回來（或第二封信到）才知道（js/home_letter.js）
    if (i === 0 || i < 0) { kidGoOff(h); famGo(h, 0); setAct('visit'); h.alpha = 0; adj('trust', 8); remember('familyOk'); sys(`${h.name}連夜趕回老家`); parkSay(); return; }
    if (i === 1) { kidGoOff(h); famGo(h, 1); ev('warn', '家書', `${h.name}說做完手上的工作就回老家探望`); return; }
    adj('trust', -20); adj('mood', -20); whyAdd('forced', 20); sorryMark(h, 5); h.st.forced += 15; remember('familyNo'); famWait(h); say('……好。我留下來'); },   // v20.99（12/8 試跑）：原本「……知道了」被換成被罵時的話
  selfTask(i, d){ const h = H(), it = S.queue.find(x => x.id === d.id); if (!it) return;
    if (i < 0 && (S.autonomy || 'ask') === 'ask') { S.queue = S.queue.filter(x => x !== it); if (it.kind === 'ag' && S.day < it.until) S.agTasks.push(it); else if (it.kind === 'offer') S.offers.push(it); say(`你在忙的話，「${it.n}」我先不接了`); return; }   // v22.53（第 6 件甲）：「先問我」沒回＝不接
    if (i !== 1) { it.agreed = 1; h.st.self += 2; if (i >= 0) adj('trust', i === 2 ? 3 : 2); if (i >= 0) say(i === 2 ? L('trusted') : L('thanks')); else say(`我自己先接了「${it.n}」。`);   /* §G2-薪 v22.84 */   /* v22.47（試跑 v22.46）：這題常常沒跳出來就自己決定了（你出門、他睡著、已經有別的題），不說「你沒回」 */ if (i === 2) keep('self', 1); return; }   // v22.23（新手試玩「全修」②⑤）：沒回到也講清楚他接了什麼、分成會少
    // §G1 v23.07（Duet v23.06 第 2 局；方絢 12/21 決定 4 選甲）：前兩個月（第一代）他一定聽你的；第 3 個月起只有信任低於 35（「不太信你」）才可能不聽，紀錄寫原因
    const insist = !(S.day < 2 && (S.gen || 1) === 1) && h.trust < 35 && (!heeds() || (dw(h, 'independence') > .6 && chance(.5)));
    if (insist) { const tv = Math.round(h.trust); it.agreed = 1; h.st.self += 3; adj('trust', -6); say('對不起，這次我想自己決定'); ev('warn', '不聽', `${h.name}不聽你的，自己接了「${String(it.n || '').replace(/^[^：]*：/, '')}」（信任 ${tv}）`); return; }
    S.queue = S.queue.filter(x => x !== it); if (it.kind === 'ag' && S.day < it.until) S.agTasks.push(it); else if (it.kind === 'offer') S.offers.push(it);
    h.st.forced += 2; adj('mood', -5 - (S.autonomy === 'mine' ? 3 : 0)); if (dw(h, 'independence')) adj('trust', -4); say('……好吧'); keep('self', 0); },
  nego(i, d){ const h = H(), it = d && d.id != null ? S.queue.find(x => x.id === d.id) : S.queue[0]; if (!it || it.kind === 'rest' || it.kind === 'gate' || it.kind === 'dun') return;   /* 問的那件已經拿掉就不算數 */   // v22.35：照問的那件（排程會換順序）
    if (i === 0) { S.cut = Math.max(10, S.cut - 5); S.cutNext = null;   /* §G2 12/20：事務所任務也同一個比例，多分他一點＝抽成降 5% */ it.agreed = 1; adj('trust', 3); say(pickS(['好，那就這樣', '成交！', '這還差不多', '好吧，看在錢的份上', '你都這樣說了，我就去吧', '多一點？好，我認真做', '有誠意，我收下了', '早說嘛', '好啦好啦，我去', ...(typeof ML === 'object' ? ML.cutYes.filter(t => !(mlYoung(h) && ML.drink.includes(t))) : [])]));   /* v22.96：多 12 句 */ }
    else if (i === 1) { it.agreed = 1; it.pin = it.pin || (S.qPin = (S.qPin || 0) + 1); S.queue.splice(S.queue.indexOf(it) + 1, 0, { id:Date.now() + 1, kind:'rest', n:'休息', days:1, after:it.id });   /* 方絢 12/22（第二階段試跑第 18 條）：三週 → 一週 */ adj('trust', 4); repAdd(1, '談判時答應讓勇者休假'); S.qKey = S.queue.map(x => x.id).join(','); say('說好了喔，做完要放假'); keep('nego', 1); }
    else if (i === 2) { sorryHit(h);   /* §I2-7-1：他做不做都算惹他 */ const tr0 = h.trust; adj('trust', -10); adj('stress', 8); h.st.forced += 3;
      if (h.trust < 25 || chance(h.burn > 80 ? .3 : .05)) { S.queue = S.queue.filter(x => x !== it); if (it.kind === 'ag') S.agTasks.push(it); say('那我不做了。你自己去');
        if (h.burn > 80 && h.trust < 35) { h.goneDays = ri(2, 5); setAct('gone'); h.alpha = 0; repAdd(-6, '勇者受不了而出走'); ev('bad', '出走', `${h.name}受不了被一直壓榨，離開了村子`); } }
      else { it.agreed = 1; whyAdd('forced', 12); sorryMark(h, (tr0 - h.trust) / 2);   /* 只記一半：道歉補不滿，照排還是有代價 *//* §B5-3-1：狀態頁寫「你叫他做不想做的事」，點了可以道歉 */ remember('used', { n:it.n }); pushMark(h, `不想做「${it.n}」，還是被你要求去`);   /* 硬撐 3 */ say(pickS(['……知道了', '你眼裡只有事務所吧', ...(typeof ML === 'object' ? ML.cutNo : [])]));   /* v22.96：照排沒得商量，多 8 句 */ keep('nego', 0); } }
    else adj('mood', -3); },
  scandal(i, d){ const h = H(), att = d.att || 'sorry';   // v17.77：他的態度（慚愧／喊冤／不在乎）影響後果；被誣陷的話之後會真相大白
    if (i === 0 && (hasT(h, 'proud') || hx(h, 'X') >= .75) && att !== 'sorry' && !heeds()) { addFame(Math.round(d.hit * .15)); adj('trust', -4); adj('stress', 6); say(pickS(['要我低頭？……我不要', '我去了，可是我一句對不起都說不出口', '道歉可以，但我不會說是我的錯'])); }   // v19.21：好勝、自尊心強的不太肯
    else if (i === 0) { addFame(Math.round(d.hit * .5)); repAdd(2, '醜聞後讓勇者公開道歉');
      if (att === 'sorry') { adj('mood', -6); adj('trust', 3); say('……是我不對，我去道歉'); }
      else if (att === 'unfair') { adj('mood', -15); adj('trust', -10); say(d.fake ? '我明明沒做……你寧願相信報紙？' : '我又沒錯，為什麼要我低頭……'); }
      else { adj('mood', -5); adj('trust', -2); say('好啦好啦，道歉就道歉'); } }
    else if (i === 1) { if (S.gold >= d.cost) { S.gold -= d.cost; addFame(Math.round(d.hit)); adj('trust', 4);   /* v21.26（試玩報告）：付錢壓下來＝名聲全部補回，不再偷扣一成 */ if (!d.fake && chance(.3)) h.pendingSc = { k:d.k, d:S.day + ri(8, 20), leak:1 }; say(att === 'unfair' ? '……壓下來也好，反正他們亂寫' : '謝謝老闆幫我擋下來'); } else { sys('錢不夠，壓不下來'); addFame(-Math.round(d.hit * .2)); } }
    else if (i === 2) { addFame(Math.round(d.hit * .8)); adj('trust', att === 'unfair' ? -40 : -30); adj('mood', -20); repAdd(-12, '醜聞時公開切割勇者'); remember('betrayed'); logLife('被經紀人公開切割'); say(att === 'unfair' ? '……連你都不信我' : '……原來對你來說，我只是商品');
      if (chance(att === 'unfair' ? .5 : .4)) die('醜聞後被事務所公開切割，傷心地離開', 'left'); }
    else if (i === 3) { addFame(-Math.round(d.hit * .3)); adj('trust', att === 'unfair' ? 20 : att === 'shrug' ? 8 : 15); adj('mood', att === 'unfair' ? 15 : 10); repAdd(6, '醜聞時力挺勇者'); remember('backed'); logLife('醜聞時經紀人力挺到底'); say(att === 'shrug' ? '我就說沒事吧！不過……謝啦' : L('backed')); }
    else { addFame(-Math.round(d.hit * .2)); adj('trust', -3); }
    if (i === 4) { const R = S.rivals[d.ai || 0], won = chance(.6 + (S.fame > R.fame ? .1 : 0));   // v19.21（惡-6）：告誹謗——贏了對方賠錢名聲掉，輸了你賠錢名聲掉更多
      if (won) { const g = 300 + rkx() * 200; S.gold += g; finEv(g, '官司贏的賠償'); R.fame = Math.max(0, R.fame - 80); addFame(Math.round(d.hit * 1.1)); adj('trust', 10); adj('mood', 10); ev('good', '告誹謗', `法院判${R.n}賠 ${fmt(g)} 金，報紙登了更正，${R.n}名聲大跌`); say('哈！我就說不是我！'); }
      else { const g = 300 + rkx() * 200; S.gold -= g; finEv(-g, '官司賠償'); addFame(-Math.round(d.hit * .5)); adj('trust', 3); ev('bad', '告誹謗', `官司輸了，事務所賠了 ${fmt(g)} 金，報紙又寫了一次`); say('……謝謝你替我出頭，雖然輸了'); }
      return; }
    if (d.fake && h.act !== 'left') h.scTruth = { d:S.day + ri(3, 6), hit:d.hit, i, ag:S.rivals[d.ai || 0].n, ai:d.ai || 0 };
    if (!d.fake && att === 'unfair' && i === 3 && !(typeof LW !== 'undefined' && LW.is('龍', h)) /* §B8-8：走「他沒打過龍」的不演說謊被拆穿 */ && chance(.3)) { h.scLie = { d:S.day + ri(3, 8), hit:d.hit, k:d.k }; if ((S.office.intel || 0) >= 5) { h.scLie.d = S.day + 1; h.scLie.hit = Math.round(d.hit * .5); ev('warn', '情報站', `檔案櫃裡的紀錄跟${h.name}說的對不上：這次${pron(h)}可能沒說實話`); } } },   // v22.16：情報站 5 級，說謊馬上看得出來、早點爆傷得少   // v17.78：真的有做卻喊冤，你又力挺 → 三成機率之後證據曝光
  hop(i){ const h = H();
    if (i === 0) { const c0 = S.cut; S.cut = Math.min(S.cut, 20); adj('trust', 10); S.cutNext = null; sys(`${S.cut < c0 ? '抽成降了' : '抽成本來就沒那麼高，維持不變'}：${cutTxt()}`); say('好，那我留下來'); keep('hop', 1); }
    else if (i === 1 && S.gold >= 500) { S.gold -= 500; adj('trust', 8); gainExp(expNeed(h.lv) * .3); say('謝謝老闆，我會好好進修'); keep('hop', 1); }
    else if (chance(.45)) { S.rivals[1].fame += 50; die('被銀月經紀社挖角，跳槽了', 'left'); }
    else { adj('trust', -10); say('……好吧，我再想想'); } },
  parents(i, d){ const h = H(); let c = i;
    if (c === 2 || c < 0) c = h.goal === 'filial' ? (chance(.6) ? 1 : 0) : (chance(.7) ? 0 : 1);
    if (d.t === 'job') {
      if (c === 0) { h.st.self += 10; adj('trust', 6); adj('mood', -4); if (h.goal === 'filial') adj('stress', 6); say(L('stayHero')); }
      else { h.st.forced += 10; h.parentsYield = (h.parentsYield || 0) + 1; kidGoOff(h); h.visit = 3; setAct('visit'); h.alpha = 0; sys(`${h.name}回老家了`); parkSay(); }
    } else {
      if (c === 0 || c === 2) { h.st.self += 5; adj('stress', -5); say('對嘛，結婚又不是比賽'); }
      else { h.st.forced += 5; const al = S.npcs.filter(n => n.alive && n.role === 'villager'); if (al.length) affAdd(pick(al).id, 15); adj('stress', 4); say('……好啦，我會多出去走走'); }
    } },
  reveal(i){ const h = H();
    if (i === 0) { adj('trust', 10); adj('mood', 10); h.supported = 1; h.st.self += 15; say('謝謝你……終於可以不用裝了'); }
    else if (i === 1) { adj('trust', -8); say('……對不起'); }
    else if (i === 2) { h.st.forced += 20; adj('mood', -10); adj('stress', 8); say('……好，我盡量'); } },
  mateKid(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive || n.id !== h.partner) return; h.kidTalk = n.id;
    if (i === 0 || i < 0) { adj('trust', i === 0 ? 4 : 0); affAdd(n.id, -10); say(i === 0 ? '謝謝你懂我' : '……'); if (n.aff < 40 && !(h.qr && h.qr.s != null) /* §惡-7-2 吵架睡沙發那幾天不會分開 */ && chance(.3)) { ev('bad', '分開', `${h.name}和${n.name}因為想法不同分開了`); logLife(`和${n.name}分開`); h.partner = null; h.married = 0; adj('mood', -25); } }
    else if (i === 1) { if (heeds()) { h.kidWish = 'want'; adj('mood', 5); say('……好吧，也許是時候了'); logLife('決定要孩子'); } else { adj('trust', -6); say('這是我的人生，讓我自己決定'); } }
    else { if (chance(.5)) { h.kidWish = 'want'; ev('good', '共識', `${h.name}和${n.name}談了一整晚，決定要孩子`); } else { ev('warn', '共識', `${h.name}和${n.name}決定維持兩個人的生活`); affAdd(n.id, -3); } } },
  kidnap(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive) return;
    let c = i < 0 ? -1 : heeds() ? i : -1;
    if (c === -1) c = (h.trait === 'careful' && h.stress > 50 || dw(h, 'tranquility') && !dw(h, 'idealism')) ? 2 : 0;   // 自己的意思：通常會去救
    if (i >= 0 && c !== i) say(c === 0 ? `不行，我不能丟下${n.name}！` : '……對不起，我真的不敢去');
    if (c === 1 && S.gold < d.cost) { sys('錢不夠請傭兵'); c = h.trait === 'careful' ? 2 : 0; }
    if (c === 0) { if (h.mission) { misPark(h); parkSay(); }   /* 手上的委託（守村也算）先放著，救完下一週接著做，不蓋掉（方絢 12/24「可以」） */ h.act = 'mission'; h.mission = { n:'救出' + n.name, z:d.z, cell:0, D:Math.round(cellD0(d.z, 0)), days:1, reward:0, rescue:n.id, tmk:'timed', d0:dk() }; h.actDays = 1; preRoll(h); h.zone = -1; h.target = null;
      h.tx = ZONES[d.z].rect[0] + 10; h.ty = ZONES[d.z].rect[1] + 10; sys(`${h.name}衝去${ZONES[d.z].n}救${n.name}了`); adj('stress', 10); }
    else if (c === 1) { S.gold -= d.cost; if (chance(.7)) rescued(n, false); else npcDies(n, '沒能被傭兵救回來'); }
    else { if (chance(.6)) npcDies(n, `在${ZONES[d.z].n}遇害`); else { ev('warn', '脫困', `${n.name}自己逃了回來，但不太想理${h.name}`); n.aff = clamp(n.aff - 25, 0, 100); } adj('trust', -6); } },
  purse(i, d){ const h = H(); let c = i < 0 ? (hx(h, 'H') < .3 ? 1 : 0) : i;
    if (i === 0 && hx(h, 'H') < .3 && !heeds()) { c = 1; say('……還？我才不要'); }
    if (c === 0) { adj('mood', 6); addFame(3); const al = S.npcs.filter(n => n.alive && n.role !== 'rival'); if (al.length) affAdd((typeof TF_NPC !== 'undefined' && TF_NPC && al.includes(TF_NPC) ? TF_NPC : pick(al)).id, 6); ev('good', '拾金不昧', `${h.name}把錢包還給了失主`); }
    else if (c === 1) { h.wallet += d.g; if (chance(.3)) { adj('mood', -8); addFame(-5); ev('warn', '被發現', `失主找上門，村裡開始傳${h.name}私吞錢包`); } }
    else { h.wallet += Math.round(d.g / 2); S.gold += Math.round(d.g / 2); adj('trust', -3); say('……老闆你也太會算了吧'); } },
  shady(i){ const h = H();   // v22.01：可疑神藥已經拿掉，留著給舊存檔裡排著的那題答完
    if (i === 0 && S.gold >= 200) { S.gold -= 200; drinkPotion(); }
    else if ((h.trait === 'curious' || h.trait === 'hot') && h.wallet >= 200 && chance(.5)) { h.wallet -= 200; say('……我還是偷偷買了一瓶'); drinkPotion(); }
    else say(L('noBuy')); },
  duel(i){ const h = H(), rv = npc('rival'); let go = i === 0; if (typeof mwDuelIn === 'function' && mwDuelIn(h)) return;   /* §B4-3-戰：已經有一場決鬥排著（你下的戰帖），不再多一張 */
    if (!go && (dw(h, 'vengeance') || hx(h, 'A') < .3) && !heeds()) { go = true; say('這口氣我嚥不下去！'); }
    if (!go && (h.trait === 'brave' || h.trait === 'hot') && !heeds()) { go = true; say('被嗆成這樣我忍不下去！'); }
    if (!go) { adj('stress', 8); if (h.trait === 'brave' || h.trait === 'hot') adj('mood', -8); ev('warn', '嘲笑', `${rv.name}到處說${h.name}是膽小鬼`); return; }
    // v20.74（開發者 12/7「躺在診所裡，按了接受就直接顯示打贏打輸，很不自然」）：接下戰帖＝排進排程，等他能出門那天在鬥技場打（跟新秀挑戰一樣），打完才知道輸贏（ev10After）
    const wait = Math.max(0, h.bedDays || 0); S.queue.unshift({ id:S.day * 100 + 79, urg:1, ag:'arena', kind:'ag', n:`決鬥：${rv.name}`, days:1, D:Math.round(powerS(h) * rand(.85, 1.15)), z:-1, fame:10, gold:0, share:0, duel:rv.id, until:S.day + wait + 3 }); S.qKey = S.queue.map(x => x.id).join(',');
    ev('good', '決鬥', `${h.name}接下了${rv.name}的戰帖，${wait ? '等身體好了' : '最近'}在鬥技場打（排進排程了）`); say(wait ? pickS(['等我好了，一定讓他好看', '先記著，好了再算帳']) : pickS(['好，來吧', '讓他見識一下'])); },
  raid(i){ const h = H(); let go = i === 0;
    if (!go && dw(h, 'idealism') && !heeds()) { go = true; say('我不能看著大家被欺負！'); }
    if (!go && (h.trait === 'loyal' || h.trait === 'brave') && !heeds()) { go = true; say('村子是我的家，我不能躲！'); }
    if (!go && !offline) say(pickS(['……大家會不會有事？', '……我躲在這裡，外面還在響。']));
    if (go) { const r = power(h) * sgD() / zD1(Math.min(topZ(), bestSafeZone() + 1));
      if (chance(clamp(.35 + r * .4 + (isFr('mayor') ? .1 : 0), .2, .9))) { addFame(15); adj('mood', 12); remember('raid'); wishHook('hero'); if (dw(h, 'idealism')) adj('mood', 10); S.npcs.forEach(n => { if (n.role !== 'rival') affAdd(n.id, 8); }); ev('good', '守住了', `${h.name}帶頭擊退了魔物，村民們都來道謝`); logLife('擊退闖進村子的魔物'); }
      else { h.act = 'idle'; injure(chance(.5) ? 'heavy' : 'light', '守村時被魔物打傷'); } }
    else { const al = S.npcs.filter(n => n.alive && n.role !== 'rival' && n.role !== 'elder');
      if (al.length && funeralOk() && chance(.35)) npcDies(pick(al), '在魔物闖村時遇害'); else ev('warn', '損失', '村子被魔物破壞了不少地方');
      if (h.trait === 'loyal') adj('trust', -10); adj('stress', 8); } },
  love(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive || famNoLove(h) || S.cf) return;
    if (n.mate) { const m = npc(n.mate); adj('mood', -10); say(`……原來${n.name}已經在跟${m ? m.name : '別人'}交往了`); return; }
    if (i === 1 && heeds()) { adj('mood', -12); adj('trust', -4); affAdd(n.id, -10); say('……知道了'); keep('love', 0); return; }
    if (i === 1) say('對不起，這件事我想自己決定');
    if (S.cf) return; S.cf = { id:n.id, yes:chance(n.aff / 100 + .1) ? 1 : 0, i, hid:h.gen };   // 成不成現在就抽好；數值、訊息、那句話都等池塘邊那段演完（lifev.js cfDone）
    if (offline) cfDone(); else lfeAdd('confess', { id:n.id, yes:S.cf.yes }); },
  propose(i, d){ const h = H(), n = npc(d.id); if (!n || !n.alive || h.married || h.wedOn || h.wedGo) return;   // 他已經自己去求婚了：這題收掉，不扣錢
    const wed = () => wedding(n);
    if (i === 0 && S.gold >= 500) { S.gold -= 500; adj('trust', 10); wed(); say('老闆，謝謝你，婚禮你一定要坐主桌'); }
    else if (i === 2 && h.wallet >= 300) { h.wallet -= 300; wed(); adj('trust', -2); }
    else { adj('mood', -10); adj('trust', -5); h.together = S.day; say(i === 2 ? '我的錢不夠啦……那再等等吧' : '……好吧，再等等'); } },

  cut(i, d){ const h = H();
    const done = v => { const o = cutOf('board'); S.cut = v; S.cutNext = null; h.strikeDays = 0; delete h.strikeDef; if (h.act === 'strike') setAct('idle'); sys(`抽成改了：${cutTxt()}（你接的案子原本 ${o}%）`); };   // v21.28：談成馬上照新的算、寫進紀錄，他也不再是「罷工中」
    if (i === 0) { done(d.want); adj('trust', 15); adj('mood', 8); say('謝啦老闆，下一趟我就出門！'); keep('cut', 1); }
    else if (i === 1) { if (chance(.55)) { done(d.mid != null ? d.mid : Math.max(10, S.cut - 5)); adj('trust', 5); say('……好吧，成交'); } else { adj('trust', -8); h.strikeDays = 1; delete h.strikeWhy; say('那我再休一週，你自己想清楚'); } }
    else { adj('trust', -15); adj('stress', 10); h.strikeDays = ri(1, 2); delete h.strikeWhy; say(pickS(['好，那我就不出門', '合約、合約，你眼裡只有錢'])); keep('cut', 0);
           if (h.trust < 15 && chance(.4)) { ev('bad', '解約', `${h.name}把合約撕了`); die('和經紀人鬧翻，撕毀合約離開', 'left'); } } },
  gone(i){ const h = H(); if (i === 0) { h.letter = 1; adj('trust', 8); sys('你寫了一封長長的信'); } else if (i === 1) { if (S.gold >= 300) { S.gold -= 300; h.search = 1; sys('你派人四處打聽'); } else sys('錢不夠，派不了人'); } },
  debt(i){ const h = H(); if (i === 0) { if (S.gold >= h.debt) { S.gold -= h.debt; adj('trust', 12); say('下次想找人陪，我先找你。'); keep('debt', 1); } else { sys('你的錢也不夠'); adj('stress', 15); } }
    else if (i === 1 || i < 0) { if (i === 1) keep('debt', 0); adj('stress', 20); adj('mood', -10); adj('trust', -6); h.wash = { wk:dk() }; }   /* 去酒館洗兩晚的碗（tavgame.js washTick） */
    else { S.gold -= h.debt; h.payback = h.debt; adj('trust', 3); say('好……我會努力賺回來'); } h.debt = 0; },
  priv(i, d){ if (i === 0) { adj('trust', 6); keep('priv', 1); } else if (i === 1) adj('trust', 1); else { const f = Math.round(d.g / 2); H().wallet -= f; S.gold += f; adj('trust', -12); adj('mood', -10); say('……知道了'); if (i === 2) keep('priv', 0); } },
  job(i, d){ setTimeout(keepBig, 8000); const h = H(); const bs = BRANCHES_OF(h.cls), first = !h.job, j0 = h.job || 0; d = d || {}; let own = false;   // v18：第一次轉職選哪條路（每個職業兩條，Lv10），Lv20、30、40 再往上轉（JOB_LV）
    if (!h.job) { own = d.v2 ? bs.includes(d.pick) : i >= 0 && i < bs.length;   /* §B1-卡-問：新題把選的路帶在 d.pick（不靠第幾顆按鈕）；更新前留在存檔裡的舊題（按鈕是兩條路的名字）照舊照第幾顆算 */ h.br = own ? (d.v2 ? d.pick : bs[i]) : autoBranch(h); if (own) adj('trust', 4); delete h.brWant; }
    h.job++; if (h.jobRe) { delete h.jobRe; h.job = Math.max(1, SB_LV_JOB(h.lv)); } /* §B1-舊：槍兵重選，直接補到該有的次數 */ if (first && own && d.v2 && h.job === 1) delete h.skNew; else h.skNew = { j:h.job, w:dk(), p:j0 }; h.skN = h.job; /* §K4-1-招：招式頁那一格掛「新」，點過才消 */   /* p＝轉職前是第幾次：用招那一列只在第一次開（p < 2）時等這張卡 */   /* §B1-卡-新：神殿演完跳「學會新招」（jobcard.js jcNewTick）；自己在卡上選的第一次轉職剛看過，不跳 */ rageMark(h);   /* §D3：身上的魔力藥水，下班回到村子走到櫃子前才放回去（wallet.js errTick） */ adj('mood', 20); if (h.job < JOB_MAX && h.lv >= JOB_LV[h.job + 1]) h.jobN = 1;   /* 在經驗副本一次跨過兩次轉職：這題演完再問下一次（dungeon.js dunTick） */
    const jT = `${h.name}成為「${jobName(h)}」`, jW = !offline && typeof jobShow === 'function' && jobShow(h); if (!jW) ev('good', '轉職', jT); logLife(`轉職成為${jobName(h)}`); const l = (typeof rxLine === 'function' && chance(.5) && rxLine('好事_轉職')) || '從今天開始，我是' + jobName(h) + '了！', q = (S.lfeQ || []).find(x => x.k === 'jobup'); if (q) { flSayLater('jobup', l, jW ? jT : null); if (!offline) say(first ? (own ? `好，那我走${BRANCH[h.br].n[0]}這條路。我找時間去神殿！` : `那我自己選……我想走${BRANCH[h.br].n[0]}這條路。`) : '好，我找時間去神殿，等我好消息！'); /* §B1-卡-問：神殿那段晚點才演，當下先回一句（你才知道他選了哪條；對話頁收尾也不會把問題再唸一遍） */ } else say(l); },   // §C2-4-演：排了神殿那段，「成為○○」和這句都等演完、換好衣服才講
  retire(i){ const h = H();   // v21.28（清單 96、97）：答應 → 先一起做最後一件事；挽留只能一次，成不成看信任
    if (i === 1 && !h.retAsked) { h.retAsked = 1;
      if (chance(clamp(h.trust / 100 + .1, .15, .9))) { const ext = ri(6, 12); h.retStay = ext; h.stayD = S.day; h.stayMood = h.mood; h.retireAsk = S.day + ext; adj('trust', 2); ev('good', '退休', `你開口留${h.name}，${pron(h)}答應再做一陣子`); logLife('本來要退休，被經紀人留了下來'); say(pickS(['……好。再陪你一陣子。但說好了，就這一次', '你都開口了……好吧，再一陣子。真的是最後了喔'])); return; }
      say(pickS(['對不起，老闆。這次我想聽自己的', '……謝謝你留我。可是我想過很多次了'])); }
    ask('retLast', `老闆，走之前……我想跟你一起做最後一件事。`, ['一起吃頓飯', '陪你跑最後一趟'], {}, 3);   // 馬上接著問，中間不插醜聞、月結（原本隔 1.5 秒，會被別的問題搶先）
    if (S.qq && !(S.q && S.q.key === 'retLast')) S.qq.sort((a, b) => (b.key === 'retLast') - (a.key === 'retLast')); },
  retLast(i){ const h = H(), yrs = Math.max(1, Math.round((S.day - (h.joined != null ? h.joined : h.born)) / 12));
    if (i === 1) { h.lastThing = 'trip'; adj('mood', 8); sys(`你陪${h.name}走了最後一趟，去的是${pron(h)}第一次打怪的草原`); say(pickS(['我第一次出門，就是走這條路。那時候連史萊姆都怕', '最後一趟不打怪了。就走一走，看一看'])); }
    else { h.lastThing = 'meal'; adj('mood', 8); (h.talked = h.talked || {}).meal = S.day; sys(`你跟${h.name}吃了一頓很久的飯`); say(pickS(['這頓我請。……好啦，你請。最後一次讓你請', '第一次跟你吃飯，我緊張到筷子掉了。你記得嗎'])); }
    if (h.retStay) { const good = h.mood >= (h.stayMood || 50) - 5 && h.trust >= 50; say(good ? '當年你叫我留下。多出來的這段日子，我很慶幸有留' : '當年你叫我留下……老實說，那段日子我撐得很辛苦。但我不怪你'); h.stayGood = good ? 1 : 0; }
    keepBig(); say('謝謝你，老闆。這些年……真的很開心。'); keep('retire', 1); die(`當了 ${yrs} 年勇者，安穩退休，留在村裡`, 'retired'); },
  wishFail(){},
  hello(i){ if (i === 0) { adj('trust', 5); adj('mood', 5); } else if (i === 2) adj('trust', -5); },
};
function drinkPotion(){
  const h = H(), x = Math.random();
  if (x < .45) { h.boost = (h.boost || 0) + .06; ev('good', '神藥', `${h.name}喝下神藥，感覺力量湧了上來（戰力 +6%）`); }
  else if (x < .8) { ev('warn', '神藥', '只是加了糖的水，什麼也沒發生'); }
  else { h.health = clamp(h.health - 20, 0, 100); h.bedDays = Math.max(h.bedDays, 2); h.bedWhy = 'sick'; setAct('bed'); ev('bad', '神藥', `${h.name}喝完上吐下瀉，要躺到${bedEnd(h.bedDays)}結束`); }
}
function visitReturn(){
  const h = H(); h.alpha = 1; h.x = GX; h.y = GY; h.tx = GX; h.ty = GY;
  if (h.kidGo) { kidBack(h); return; }   // v21.57
  if (h.famT) { delete h.visitMe; setAct('rest'); sys(`${h.name}從老家回來了`); famHome(h); return; }   // §I2-5b 他說的話和結果在 js/home_letter.js
  if (h.goal === 'filial' && h.trust < 50 && (h.parentsYield || 0) >= 2 && chance(.35)) { die(famTxt('聽從爸媽的期望，回老家幫忙種田，不再當勇者'), 'left'); return; }
  setAct('rest'); sys(`${h.name}從老家回來了`); const me = h.visitMe != null && S.day - h.visitMe <= 1; delete h.visitMe;   /* 你陪他回去的（life.js） */ say(famMomGone(h) ? (me ? famV(FAM_SAY.with).replace('{叫你}', callYou(h)) : famV(FAM_SAY.back)) : pickS(['回來了。爸媽還是老樣子', '在家被唸了三天……還是這裡自在']));   // §B7 媽媽過世後說爸爸
}
// 口是心非：他說的原型和行為對不上時，你會慢慢發現
function clue(action){
  const h = H(); if (h.revealed || h.said === h.goal || offline || typeof LW !== 'undefined' && LW.is('湯', h) /* §B8-1：他想開店這件事在故事裡說 */ || !chance(.5)) return;
  h.clues = (h.clues || 0) + 1;
  if (h.clues <= 3) ev('warn', '觀察', `${h.name}說自己是「${GOALS[h.said].n}」，卻${action}`);
  if (h.clues >= 4 && !S.q) {
    h.revealed = true; remember('reveal');
    ev('warn', '真心話', `${h.name}其實是「${GOALS[h.goal].n}」`); logLife(`坦白自己其實是${GOALS[h.goal].n}`);
    ask('reveal', `……被你發現了。我其實是「${GOALS[h.goal].n}」，之前怕你看不起我才那樣說`, ['做真正的自己就好', '所以之前都是騙我的？', '以後照你說的那樣做'], {}, 3);
  }
}
// 社會比較：同期勇者的近況會影響他
function compareRival(){
  const h = H(), rv = npc('rival');
  const news = [[`升上了 Lv${h.lv + ri(2, 6)}`, 'lv'], ['在王都買了房子', 'house'], ['結婚了', 'marry'], ['被王國授勳', 'fame']];
  if (!h.bossKill) news.push([`打倒了${BOSS.n}`, 'boss']);
  const [t, k] = pick(news);
  ev('warn', '同期', `聽說${rv.name}${t}`);
  const envy = dw(h, 'status') > .6 || dw(h, 'vengeance') && k === 'boss' || h.mood < 50 || (k === 'house' && h.goal === 'etf') || (k === 'marry' && h.goal === 'filial') || h.goal === 'seiko';
  if (envy) { adj('mood', -8); adj('stress', 8); say(pickS([`為什麼${rv.name}什麼都比我順……`, '大家都過得比我好', `${rv.name}都${t.replace(/^在王都/, '')}了，我呢`])); }
  else { h.scolded = 2; adj('mood', 2); say(L('rivalPush', { n:rv.name }));  }
}
function askJob(){ const h = H(); if (S.q && S.q.key === 'job' || (S.qq || []).some(q => q.key === 'job')) return;   /* 一次升很多級：同一題不排兩次，答完再看要不要問下一次（ANS.job） */ const bs = BRANCHES_OF(h.cls);
  const J1 = ['看看兩條路', '你自己決定'], D1 = { v2:1, first:1 }; if (!h.job) jcWant(h);   // §B1-卡-問（方絢 1/1）：先看再選。「看看兩條路」開轉職卡、不算回答（jobcard.js jcTap）；他自己想走哪條先算好存著，卡上標的和「你自己決定」用同一個
  if (!h.job && h.jobRe) ask('job', '神殿說，長槍那條路沒有人教了，可以免費重選一次。你覺得我該走哪條路？', J1, D1, 3);   // §B1-舊
  else if (!h.job) ask('job', h.lv === JOB_LV[1] ? `我到 Lv${h.lv} 了，可以去神殿轉職！你覺得我該走哪條路？` : `我 Lv${h.lv} 了，可以去神殿轉職！你覺得我該走哪條路？`   /* 補問的（舊存檔 11～14 級）不說「我到」 */, J1, D1, 3);
  else if (h.job < JOB_MAX && h.br) ask('job', `Lv${JOB_LV[h.job + 1]} 了！神殿說我可以再轉職成「${BRANCH[h.br].n[h.job]}」`, ['去吧！', '好，你決定就好'], { v2:1, nw:(typeof jcMoves === 'function' ? jcMoves(h.br)[h.job] : null) }, 3);   // nw＝這次會學到的招（選項上面多一行，jobcard.js jcRow）
}
// §B3 補問轉職（方絢 12/29：第一次轉職 15 → 10 級）：舊存檔裡等級已經到了還沒轉的（10～14 級），打開遊戲後等他有空補問一次；升級那一下題目被清掉的也靠這裡補回來
// 有沒有空：照離線補問那一套（askback.js abBusy：暫停、切走、別的問題、排著的題、你出門、小卡、演出都算忙），再加上離線補算還沒跑、副本、武鬥大會那幾天、王都演出和月結卡排隊、他住院、他回老家、上一次神殿那段還沒演、新手期
function jobLate(){ try { if (typeof S === 'undefined' || !S || offline || pkBusy() || (typeof OFFP !== 'undefined' && OFFP) || S.needPick || performance.now() < 8000) return; const h = H(); if (!h || ['dead', 'dying', 'retired', 'left', 'bed'].includes(h.act) || h.bedDays > 0) return;
  const j = h.job || 0, up = h.jobUp && j > 0; if (!up && (j >= JOB_MAX || h.lv < JOB_LV[j + 1] || (j && !h.br))) return;
  if ((S.lfeQ || []).some(x => x.k === 'jobup') || (S.bigQ || []).some(x => x.lw !== dk() /* 你說晚點再談的不算（跟 stay.js 一樣） */) || (S.ab && (S.ab.def != null || S.ab.tour != null)) || (S.qq || []).length) return;   // 排著的事先讓它們
  if (typeof tNew === 'function' && tNew() || typeof DGN !== 'undefined' && DGN.on || typeof mtHold === 'function' && mtHold() || typeof dunShow === 'function' && !dunShow()) return;
  if (typeof abBusy !== 'function' || abBusy(h) || typeof zgFree !== 'function' || !zgFree()) return;
  if (up) { delete h.jobUp; const t = `${h.name}成為「${jobName(h)}」`; logLife(`轉職成為${jobName(h)}`); if (typeof jobShow === 'function' && jobShow(h)) flSayLater('jobup', '從今天開始，我是' + jobName(h) + '了！', t); else ev('good', '轉職', t); return; }   // §B1-舊：舊存檔補到新的次數，神殿那段只補演最高的這一次
  askJob(); } catch (e) {} }
if (typeof setInterval === 'function') setInterval(jobLate, 5000);
// 他自己選：看個性（謹慎、冷靜、忠誠、膽小走穩的：騎士、弩手、僧侶、舞者；勇敢、熱血、好勝、急躁走攻擊的：劍士、獵人、元素法師、忍者）
function autoBranch(h){ return jcWant(h).k; }
// §B1-卡-問（方絢 1/1）：他自己想走哪條，算一次就存在他身上（h.brWant＝{ k 哪條, t 因為哪個個性, r 隨機抽的 }），轉職完清掉。
//   兩個個性不同邊時以穩的為準；卡上標的原因就是真正讓他這樣選的那個個性；隨機的卡上寫「兩條都可以」
function jcWant(h){ const bs = BRANCHES_OF(h.cls), w0 = h.brWant; if (w0 && bs.includes(w0.k)) return w0; const tr = [h.trait, h.trait2];
  const safe = { warrior:'knight', archer:'xbow', mage:'priest', thief:'rogue' }[h.cls], bold = { warrior:'sword', archer:'hunter', mage:'fire', thief:'assassin' }[h.cls];
  const ts = tr.find(t => ['careful', 'calm', 'loyal', 'timid'].includes(t)), tb = tr.find(t => ['brave', 'hot', 'proud', 'rash'].includes(t));
  return h.brWant = ts ? { k:safe, t:ts } : tb ? { k:bold, t:tb } : { k:pick(bs), r:1 }; }

// ================= 委託 =================　§F1 §F3 §F4
// v18.20（11/30 20:36 開發者「增加各區域的委託」）：每區 10 種（討伐、護送、救援、調查、搜尋、守衛都有）
const Q_NAMES = [   // v18.33：搬到外面，加班找委託（offerOne）也用
  ['清掉田邊的史萊姆', '護送商人過草原', '幫農夫找走失的牛', '趕走偷吃蜂蜜的蜜蜂', '抓住撞壞柵欄的野豬', '打倒會動的稻草人', '救出被野豬追的小孩', '調查草原上的怪腳印', '找回農夫掉的懷錶', '守衛秋收的麥田'],
  ['掃蕩森林的哥布林', '採集森林深處的草藥', '救出迷路的小孩', '清除擋路的樹樁怪', '收集蘑菇怪的孢子', '消滅毒蜘蛛的巢', '護送藥師進森林', '調查森林裡的怪聲', '找回被哥布林偷走的項鍊', '守衛伐木工人'],
  ['清除荒地的木乃伊', '調查荒地遺跡', '奪回被搶的貨物', '打倒襲擊商隊的禿鷹', '驅趕沙蟲', '砍倒擋路的仙人掌怪', '護送考古學者', '救出困在流沙的旅人', '尋找失落的綠洲', '守衛荒地的驛站'],
  ['清理礦坑裡的骷髏礦工', '救出受困的礦工', '護送礦石車', '趕走礦坑裡的蝙蝠群', '打碎擋路的石頭精', '討伐石魔像', '調查礦坑深處的光', '找回礦工遺失的工具', '採集礦坑裡的寶石', '守衛礦坑入口'],
  ['驅逐海岸的大螃蟹', '找回沉船的貨物', '護送漁村的祭典', '打倒偷漁網的章魚', '清除礁岩上的海星', '擊退登陸的魚人', '救出被困在礁石上的漁夫', '調查海邊的怪船', '尋找燈塔守的孩子', '守衛漁港'],
  ['討伐雪山的雪怪', '護送翻山的商隊', '尋找冰原上的遇難者', '趕走冰狼群', '打碎冰晶', '清除雪球怪', '救出雪崩困住的登山客', '調查冰洞裡的腳印', '採集雪蓮', '守衛山腰的小屋'],
  ['潛入魔王城偵察', '擊退魔王城的黑騎士', '奪回被搶走的聖物', '消滅小惡魔群', '打倒惡魔之眼', '討伐暗黑法師', '救出被抓走的騎士', '調查魔王城的地下室', '找回失竊的王冠', '守衛前線營地']];
// v20.40（12/7 任務討論定案，docs/舊討論/勇者經紀人_任務清單.md）：公會委託綁層——每條路線 10 個名字分到四層（照每層出的怪），只出在已開的層；難度照那一層的怪
// v21.99（任務重排 編-2 甲，開發者 12/15）：公會板每層只留討伐、採集／找東西；護送、救援、守衛、調查搬到跑業務（Q_MOVED）；缺的層補一個新名字
// §F1-3（方絢 1/2）：減到 30 種＝收集 11、搶回來 5、掃蕩 4、不打怪 10（名單和規則在 js/quest.js QK）
const Q_LAYER = [
  [['清掉田邊的史萊姆', '幫農夫找走失的牛', '找回農夫掉的懷錶'], ['採集蜂巢裡的蜂蜜'], ['抓住撞壞柵欄的野豬'], ['找回被稻草人搶走的草帽']],
  [['收集藍色的小菇傘'], ['採集樹樁怪身上的木耳'], ['找回布商的錢袋'], ['收集白色的蜘蛛蛋']],
  [['幫營地送水'], ['找回沙蟲吞下的銅鈴'], ['尋找失落的綠洲'], ['找回藍眼睛的護符']],
  [['打碎擋路的石頭精'], ['收集蝙蝠叼走的燈芯'], ['採集礦坑裡的寶石'], ['拔出石魔像身上的石釘']],
  [['撈起沉掉的漁網'], ['清除礁岩上的海星'], ['收集魚人的貝殼哨'], ['拔出大螃蟹鉗子裡的船釘']],
  [['收集雪球怪裡的種子'], ['趕走冰狼群'], ['修好冰洞的扶手繩'], ['收集冰晶裡的羽毛']],
  [['點亮城門前的燭台'], ['找回失竊的王冠'], ['收集黑騎士斷掉的槍頭'], ['奪回暗黑法師的魔導書']]];
// v21.99（編-2、編-3、編-4 乙）：從公會板搬出來的 28 個名字，[路線, 層, 名字, 誰給]；護送一律走第一層大路（層寫 0）
// 誰給：guild 公會（護送人、救援、調查）／mer 王都商會（篷車、商隊）／vil 村民（村子附近的守衛）／out 據點的人（據點附近的守衛）／noble 貴族（魔王城的調查、偵察）
const Q_MOVED = [
  [0, 0, '護送商人過草原', 'guild'], [1, 0, '護送藥師進森林', 'guild'], [2, 0, '護送考古學者', 'guild'], [3, 0, '護送礦石車', 'mer'], [4, 0, '護送漁村的祭典', 'mer'], [5, 0, '護送翻山的商隊', 'mer'],
  [0, 2, '救出被野豬追的小孩', 'guild'], [1, 0, '救出迷路的小孩', 'guild'], [2, 1, '救出困在流沙的旅人', 'guild'], [3, 1, '救出受困的礦工', 'guild'], [4, 2, '救出被困在礁石上的漁夫', 'guild'], [5, 2, '救出雪崩困住的登山客', 'guild'], [6, 1, '救出被抓走的騎士', 'guild'],
  [0, 3, '調查草原上的怪腳印', 'guild'], [1, 1, '調查森林裡的怪聲', 'guild'], [2, 3, '調查荒地遺跡', 'guild'], [3, 3, '調查礦坑深處的光', 'guild'], [4, 3, '調查海邊的怪船', 'guild'], [5, 3, '調查冰洞裡的腳印', 'guild'], [6, 0, '潛入魔王城偵察', 'noble'], [6, 3, '調查魔王城的地下室', 'noble'],
  [0, 1, '守衛秋收的麥田', 'vil'], [1, 0, '守衛伐木工人', 'vil'], [2, 0, '守衛荒地的驛站', 'out'], [3, 0, '守衛礦坑入口', 'out'], [4, 0, '守衛漁港', 'out'], [5, 0, '守衛山腰的小屋', 'out'], [6, 0, '守衛前線營地', 'out']];
// 某個對象現在拿得到的搬家名字（只出在已開的層）
const qMoved = (k, kind) => Q_MOVED.filter(([z, c, n, w]) => w === k && zoneOpen(z) && c <= cellOpen(z) && (!kind || kind.test(n)));
// 已開的層（路線開了＋那條路線開到第幾層）
const openCells = () => { const L = []; for (let z = 0; z <= topZ(); z++) { if (!zoneOpen(z)) continue; for (let c = 0; c <= cellOpen(z); c++) L.push([z, c]); } return L; };
// 勇者能安全去的最深那層（王國徵召、限期討伐用）
function deepSafe(h){ let b = [0, 0]; openCells().forEach(([z, c]) => { if (ratio(h, cellD(z, c)) >= 1.3) b = [z, c]; }); return b; }
// 那一層打怪一個月大約賺多少（報酬用：同樣天數的約 2 倍）
const Q_KPM = BAL_KPM;   // v20.47：委託報酬照實測一個月打倒的隻數算
// 升格考核地點：要升到第幾級 → [路線, 層]
const EXAM_AT = [[0, 0], [0, 3], [2, 3], [3, 3], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3], [5, 3], [6, 1], [6, 2], [6, 3]];
function layerGold(z, c){ const M = MON2[z]; return CELL_MIX[c].reduce((a, p, t) => { const i = M.findIndex(r => r[1] === ['弱', '普通', '偏強', '強敵'][t]); return a + p * (i >= 0 ? M[i][7] : 0); }, 0) * MON_HPX * BAL_GOLD * Q_KPM * QPAY * QPAY_Z[z] * (z > 0 ? QPAY_C[c] : 1); }   // v21.99（開發者 12/15「草原委託最低 150 一件，錢一直偏緊」）：委託報酬乘 QPAY（草原第 1 層一天 150）
// 挑一層：照戰力比（lo～hi）挑最深的；沒有就挑最接近的
// §F-區（方絢 12/22「可以」）：公會板、談公會、談村民的案子出在哪一區，照目前最高區分——只開草原全草原；開到森林 6 成森林、4 成草原；荒地以後最高區 6 成、次高區 3 成、其他區 1 成
// 目前最高區＝開到的最高區；接手的新人還太弱（戰力不到那區第 1 層的一半）就往下找他撐得住的
// 森林以後的第 1 層只有兩個名字，公會板 3 件會不夠掛：加上跑業務本來就有的「採集○○」兩種
const layerNames = (z, c) => z >= 1 && c === 0 ? [...new Set([...Q_LAYER[z][0], ...GATH_N[z].map(n => `採集${n}`)])] : Q_LAYER[z][c];
function caseTop(){ if (zgGrass()) return 0;   /* §K0-3：他還不夠強去森林，先只給草原的 */ const P = powerS(H()); let z = topZ(); while (z > 0 && P / (cellD0(z, 0) * pkD(z, 0)) < .5) z--; return z; }
function caseZone(){ const t = caseTop(), x = Math.random(); if (!t) return 0; if (x < .6) return t; if (t === 1 || x < .9) return t - 1; return ri(0, t - 2); }
const caseHard = z => powerS(H()) / (cellD0(z, 0) * pkD(z, 0)) < 1.3;   // 他在那區還不安全：只給第 1 層的（不看天氣、怪物潮、他當下站在哪一層）
// 公會板挑一件：先挑區、再挑層；那一層的名字都掛出來了就往下一區找，不掛兩件同名的
// §F1-1（方絢 1/2）：一層現在只有一種委託，所以整區開了的層都看過一遍；先避開最近兩批貼過的，真的不夠才只避開板上已經有的
function boardCell(P, lo, hi, used){ const z0 = caseZone(); for (const old of [1, 0]) for (let z = z0; z >= 0; z--) { const fr = (c) => layerNames(z, c).some(n => !S.offers.some(o => o.n === qSeasonN(n)) && !(old && (S.qPrev || []).some(L => L.includes(nmBare({ n:qSeasonN(n) })))));
    let L = openCells().filter(x => x[0] === z && (!caseHard(z) || x[1] === 0) && fr(x[1])).map(([a, c]) => [a, c, P / cellD(a, c)]); if (!caseHard(z)) { const R = L.filter(x => x[2] >= lo && (lo >= 1.3 || x[2] <= hi)); L = R.length ? R : lo >= 1.3 ? [] : L.filter(x => x[2] >= lo).slice(-2); } if (!L.length) continue;
    const N = L.filter(x => !used.includes(x[0] + '_' + x[1])), x = pick(N.length ? N : L); return [x[0], x[1]]; }
  return caseHard(z0) ? [z0, 0] : qPickCell(P, lo, hi, used, z0); }
function qPickCell(P, lo, hi, used, z0){ const L = openCells().filter(x => z0 == null || x[0] === z0).map(([z, c]) => [z, c, P / cellD(z, c)]); let ok = L.filter(x => x[2] >= lo && x[2] <= hi);
  if (!ok.length) ok = L.filter(x => x[2] >= lo).slice(-1); if (!ok.length) ok = [L.sort((a, b) => b[2] - a[2])[0]];
  if (lo >= 1.3) { const al = L.filter(x => x[2] >= lo), fr = (al.length ? al : ok).filter(x => !used.includes(x[0] + '_' + x[1])), x = pick(fr.length ? fr : al.length ? al : ok); return [x[0], x[1]]; }   // §F1-1（方絢 1/2）：打得過的兩件，開了的每一層都有機會
  const fr = ok.filter(x => !used.includes(x[0] + '_' + x[1])); const x = (fr.length ? fr : ok)[Math.floor(Math.random() * Math.min(2, (fr.length ? fr : ok).length)) + Math.max(0, (fr.length ? fr : ok).length - 2)] || ok[ok.length - 1]; return [x[0], x[1]]; }
// v21.87（試跑 12/14「春天就出現秋收」）：秋天（9～11 月）才叫「秋收的麥田」，其他季節叫「草原的麥田」；每個月、讀檔時，還沒做的案子跟著換名字（正在做的不動）
const isFall = () => [8, 9, 10].includes(S.day % 12);
const qSeasonN = n => isFall() ? String(n).replace('守衛草原的麥田', '守衛秋收的麥田') : String(n).replace('守衛秋收的麥田', '守衛草原的麥田');
function qSeason(){ const f = o => { if (o && o.n && o.n.includes('的麥田')) o.n = qSeasonN(o.n); }; (S.offers || []).forEach(f); (S.queue || []).forEach(f); (S.bizBack || []).forEach(e => f(e.c)); (S.wantQ || []).forEach(x => f(x.o)); }
// §F1 87-43（試玩：布告欄和帶回來的案子同名，排程和紀錄分不出是哪件）：排好的、正在做的、帶回來還沒決定的同名也先避開；都用過了才只避開板上的
const nmBare = x => String((x && x.n) || '').replace(/^[^：]*：/, '');
// §G7-1b（方絢 12/25 選「不超過雪山同難度的委託」、12/26 選「比照雪山,一起壓」）：開到雪山以後，舊地區的委託不比新地區好賺——同樣幾週，最多跟新地區同一層一樣；新地區那一層還沒開，就跟它開到最深的那層比
//   開到雪山：礦坑、海岸跟雪山比；開到魔王城：礦坑、海岸跟雪山、魔王城都比，雪山跟魔王城比（取最少的）
//   只算新掛出來的；已經接的、掛著的照原本寫的價錢。o.sc＝礦坑、海岸這件的上限也照雪山的（礦坑本來沒有上限；雪山自己的上限本來就比魔王城低）
const snNew = z => z >= 3 ? [5, 6].filter(t => t > z && t <= topZ()) : [], snMark = o => { if (o && o.z < 5 && snNew(o.z).length && !o.boss && !o.boss2 && !o.rv) o.sc = 1; return o; };
const layerPay = (z, c) => Math.min(layerGold(z, c), ...snNew(z).map(t => layerGold(t, Math.min(c, cellOpen(t)))));
function layerOffer(z, c, id, tier, rk){ const nmUsed = S.offers.map(x => x.n), busy = new Set([...S.offers, ...(S.queue || []), ...(S.bizBack || []).map(e => e.c), H() && H().mission].map(nmBare)), L = layerNames(z, c).map(qSeasonN), fr0 = L.filter(x => !nmUsed.includes(x)), old = new Set((S.qPrev || []).flat()), fr1 = fr0.filter(x => !busy.has(x)), fr2 = fr1.filter(x => !old.has(x)) /* §F1-1：最近兩批貼過的先不貼 */, fr = fr2.length ? fr2 : fr1.length ? fr1 : fr0, nm = pick(fr.length ? fr : L), days = z === 0 ? ri(1, 2) : z === 1 ? ri(1, 3) : ri(2, 4), D = cellD0(z, c);   /* v22.46：建議戰力照那一層算 */
  return qReg(snMark({ id, z, cell:c, n:nm, D:Math.max(1, Math.round(D)), days, reward:Math.round(layerPay(z, c) * qWk(z, days) * 2 * rk * qRk(z)), tier }), 1); }
// 很困難的委託（每區都可能出現）：[第三層的名字, 深處的名字]；公會長換一批也用這份（gmaster.js）
const HARD = [['草原的野豬王群', '暴走的稻草人大軍'], ['森林的哥布林部落', '巨大毒蜘蛛的巢穴'], ['荒地遺跡的禿鷹巢', '沙暴裡的木乃伊大軍'], ['骷髏礦工的大行軍', '礦坑最底層的石魔像'],
  ['魚人大軍登陸', '海怪出沒的暗礁'], ['暴風雪中的雪怪王', '冰晶的領地'], ['黑騎士團的夜襲', '暗黑法師的儀式']];   // §F1-4：怪種對上那一層
const hardN = (z, c) => '困難委託：' + HARD[z][c === 2 ? 0 : 1], guildRk = () => (1 + rkx() * .25) * (isFr('guild') ? 1.1 : 1);   // 公會委託報酬的加成（等級、跟櫃台是朋友）
function hardOffer(z, c, id, rk){ const days = ri(4, 6); return qReg(snMark({ id, z, cell:c, n:hardN(z, c), D:Math.round(cellD0(z, c)), days, reward:Math.round(layerPay(z, c) * qWk(z, days) * 1.3 * rk * qRk(z)), hard:1 }), 1); }   // v22.46：怪跟那層一樣強，困難改成要打的多；v22.53（弓手試跑 C，開發者 12/17 選乙）：報酬調低一半（原本 ×2，一件比前 5 個月加起來還多）
function refreshOffers(){
  const h = H(); S.qPrev = [(S.offers || []).filter(o => !o.biz && !o.vg && !o.post && !o.boss && !o.boss2 && !o.rv).map(nmBare), ...(S.qPrev || [])].slice(0, 2);   /* §F1-1：最近兩批貼過的名字 */ S.offers = (S.offers || []).filter(o => (o.biz || o.vg) && o.until > S.day); S.offerDay = S.day;   // v19.9：跑業務帶回、還沒排的留著
  const zs = [bestSafeZone(), Math.min(topZ(), bestSafeZone() + 1), Math.min(topZ(), bestSafeZone() + ri(0, 2))];
  const NAMES = Q_NAMES;
  // v18.55（12/2 開發者「公會給予的任務比例（不分是否限時），40% 一定打得過的任務，40% 事務所任務，20% 比勇者戰力高一階的任務，特殊任務不算在此內」）：
  // §F1-1（方絢 1/1「太多」，選「公會最多 3 件，小屋各 1 件」）：一批 3 件＝2 件打得過、1 件有點危險；出困難委託時換掉 1 件打得過的；跟櫃台是朋友不再多 1 件（報酬多一成照舊）。魔王、公會聽來的另外出；留著的第一件森林委託換批時算在 3 件裡（zoneguide.js）
  const nAll = 3, nSafe = nAll - 1, nHi = 1, P = powerS(h);   // v21.17（源-1，開發者 12/9「多依賴經紀人談案子」）：公會板只剩 3 件打怪（2 件打得過、1 件有點危險）；代言、巡邏、護送、指名這些要跑業務談
  const rk = guildRk();
  const mk = (z, D, i, tier) => { const Z = ZONES[z], k = D / Z.D;
    const used = S.offers.map(x => x.n), fr = NAMES[z].filter(x => !used.includes(x)), nm = pick(fr.length ? fr : NAMES[z]);
    S.offers.push({ id:S.day * 10 + i, z, n:nm, D:Math.max(1, Math.round(D)), days:z === 0 ? ri(1, 2) : z === 1 ? ri(1, 3) : ri(2, 4), reward:Math.round(qRew(z) * Z.gold * 12 * clamp(k, .5, 4) * ri(2, 4) / 2 * rk), tier }); };   // v18.20：草原 1～2 個月、森林 1～3（原本 2～3）
  const usedC = [];   // v20.40：綁層、難度照那層的怪（4 成一定打得過＝戰力是那層 1.35 倍以上；2 成有風險＝0.9～1.25 倍）
  for (let i = 0; i < nSafe; i++) { const [z, c] = i && qPair(usedC[0], P) || boardCell(P, 1.35, 9, usedC); usedC.push(z + '_' + c); S.offers.push(layerOffer(z, c, S.day * 10 + i, 'safe', rk)); }
  for (let i = 0; i < nHi; i++) { const [z, c] = boardCell(P, .9, 1.25, usedC); usedC.push(z + '_' + c); S.offers.push(layerOffer(z, c, S.day * 10 + nSafe + i, 'hi', rk)); }
  zs.length = 0; S.offers.forEach(o => zs.push(o.z));
  { const hc = openCells().filter(([z, c]) => c >= 2 && zs.includes(z) && (!caseHard(z) || P / cellD(z, c) >= .9)); if (hc.length && chance(.35)) { const [z, c] = pick(hc), k = S.offers.map(o => o.tier === 'safe' && !o.biz && !o.vg).lastIndexOf(true); if (k >= 0) S.offers.splice(k, 1);   /* §F1-1：算在 3 件裡，換掉 1 件打得過的 */ S.offers.push(hardOffer(z, c, S.day * 10 + 3.5, rk)); } }   // v18.20：很困難的委託；v20.40：只出在第三層（第一個名字）和深處（第二個）
  if (!h.bossKill && bossOpen(h) && cellOpen(2) >= 3) S.offers.push({ id:S.day * 10 + 9, z:2, cell:3, n:'討伐' + BOSS.n, D:BOSS.D, days:3, reward:BOSS.reward, boss:true });   // v21.24（節-3 甲，開發者 12/10）：期限 5→3 個月（打得過的都在 3 個月內打完）   // v20.40：荒地深處開了才掛、地點在荒地深處；v20.58（試跑：戰力 1.3 倍兩個月也打不完）：期限 2 → 5 個月（模擬：戰力 0.76 倍贏一成、0.94 倍贏六成、1.14 倍以上穩贏）
  if (S.rv) S.offers.push(rvOffer());   // v17.97：魔王復活
  if (zoneOpen(6) && cellOpen(6) >= 3 && !S.boss2Done) S.offers.push({ id:S.day * 10 + 8, z:6, cell:3, n:'討伐' + BOSS2.n, D:BOSS2.D, xD:BOSS2.xD, days:4, reward:BOSS2.reward, boss2:true });   // v20.58：期限 3 → 4 個月（模擬：3 個月連 1.06 倍都打不完；4 個月 0.81 倍輸、0.91 倍以上贏）
  if (typeof postOffers === 'function') postOffers();   // v19.16：據點委託板
  if (typeof matReqRefresh === 'function' && (S.mreqDay == null || S.day - S.mreqDay >= MREQ_GAP)) matReqRefresh();   // v18.48：素材委託（§F3-素 方絢 12/29：改成自己每 3 個月換一次，不跟公會板的 5 個月）
  S.offers.forEach(o => { if (o.sc == null && !o.biz && !o.vg) snMark(o); });
  agSweep();   // v21.99（編-4b）：舊的事務所任務整套拿掉，只留清掉過期的
  S.offers.forEach(o => qReg(o, 1)); tmSweep();   // v18.52：限時的報酬 ×1.3
  $('dQuest').classList.add('on');
}
// 別人介紹的委託（公會聽來的，life.js LZ_TALK、map.js lzSettle）：照一般委託的算法多加一件
function offerOne(){ const rk = guildRk();
  const [z1, c1] = boardCell(powerS(H()), 1.35, 9, []), o = layerOffer(z1, c1, S.day * 10 + 7 + (S.offers.length % 10) / 10, 'safe', rk);   // v20.40：綁層
  S.offers.push(o); $('dQuest').classList.add('on'); return o; }
let mHold = 0, mTimer = null, mOffer = null, mComp = null;
function openMission(o, keep){ if (!keep && compFirst(o)) return;   /* §K0-1-1：第一次教建議戰力（featq.js） */ if (!keep) mComp = null;   /* 重新點開：上次選了又關掉的人不算，也可能已經排去別件了 */ if (o) ckMis(o, keep ? CK.mis.st : 0); }   // 出發前：畫面在 cards.js ckMis（跑業務帶回來的、委託頁點的同一張）
// v21.28：現在排進去是不是馬上出發（中午前、他在村裡閒著或休息、沒躺著沒出遠門）
function goNow(){ const h = H(); return !offline && !(typeof dunHold === 'function' && dunHold()) && !h.offMis /* 有一件先放著的，下週先接著做 */ && (h.act === 'idle' || h.act === 'rest') && hourOf() < 12 && !(h.bedDays > 0) && !(h.visit > 0) && !(h.goneDays > 0) && !(S.q && BIG_Q.has(S.q.key)) && !retWait(); }
function enqueue(o){
  closeMission();
  if (qFull(o)) { toast(`已經接 ${Q_CAP} 件`); return; } if (S.queue.length >= Q_MAX) { toast('排程滿了'); return; }   // §F3-1：最多接 5 件，接了的一起算
  qReg(o); S.queue.push({ ...o, by:null /* 他想接、被你退回的，你再親自排就算你排的 */, dgrC:0, kind:o.ag ? 'ag' : 'offer', share:o.share || .1, comp:canFightComp(o) ? mComp : null, compFee:canFightComp(o) && mComp && npc(mComp) ? compCost(npc(mComp)) : 0 /* v22.90：傭金照選的時候卡上寫的收 */, pin:0, qs:null, dx:typeof scnX === 'function' ? scnX(Object.assign({}, o, { dx:null })) : 0 });   // v22.66（12/18 討論決定 9）：接案時重算要多久   // v22.35：退回清單再接回來，插隊記號和接案先後重算
  if (o.ag) S.agTasks = S.agTasks.filter(x => x.id !== o.id); else S.offers = S.offers.filter(x => x.id !== o.id);
  queueComment();
  // v21.26（試玩報告，開發者 12/11 依推薦）：中午前排的、排程原本是空的、他又閒著，當月就出發（原本要等下個月初）
  try { if (S.queue.filter(x => !(x.kind === 'dun' && typeof dunCan === 'function' && !dunCan(x)) /* §F3-洞：前一週排的坑洞這週還去不了，不算佔著（不然第一件森林委託會多等一週） */).length === 1 && goNow()) runQueue(); } catch (e) { console.error(e); }   // v21.28（試跑回報 111）：條件放寬（在村裡休息、有小問題在問也算），教學台詞用同一個判斷
  renderAll();
}
function queueComment(){
  const h = H(); let run = 0, maxRun = 0;
  S.queue.forEach(it => { if (it.kind === 'rest') run = 0; else { run += estDays(h, it); maxRun = Math.max(maxRun, run); } });
  const key = S.queue.map(it => it.id).join(','); if (key === S.qKey) return; S.qKey = key;
  if (S.queue.some(it => it.ag === 'trial')) say(pickS(['試藥……真的安全嗎', '拿我的身體去試藥喔？']));
  else if (S.queue.some(it => it.kind === 'rest') && maxRun >= 2) { if (chance(.5)) say('謝謝你幫我排休'); adj('trust', 1); }
}
// §F3-1（方絢 1/2）：連續 6 週沒有休息才抱怨（看週數，不看排了幾件），信任 −2，4 週內只抱怨一次。每週結束時看（dayEnd）
function restNag(h){ if (offline || (h.workStreak || 0) < 6 || !qMisN() || S.queue.some(it => it.kind === 'rest') || S.qNagW != null && dk() - S.qNagW < WK) return; S.qNagW = dk();
  say(pickS([`連續 ${h.workStreak} 週沒休息了，你是要累死我嗎`, '老闆，排程表上完全沒有休假……'])); adj('trust', -2); }
const AG_POOL0 = ['endorse', 'variety', 'meet', 'arena', 'trial', 'smith', 'coach', 'charity', 'herb', 'patrol', 'spy', 'border', 'hunt', 'harvest', 'banquet'];
// v21.99（任務重排 編-4b 甲，開發者 12/15）：舊的「事務所任務」整套拿掉（原本的 refreshAg 移到 舊檔案/任務重排_v2199_拿掉的程式.js）；只留清過期：跑業務、地下、升格考核這些照舊留著
function agSweep(){ S.agDay = S.day; S.agTasks = (S.agTasks || []).filter(it => S.day <= it.until && (it.ug || it.biz || !AG_POOL0.includes(it.ag))); S.queue = (S.queue || []).filter(it => it.ag !== 'spy');   /* v22.46：「臥底對手事務所」拿掉，舊存檔排著的一起清掉（AG_POOL0 留著 spy 是為了清掉舊的） */ $('dQuest').classList.add('on'); }
// 他對排程第一項的反應：照做、談判、拒絕、睡過頭
function reactTo(it){
  const h = H();
  if (it.myDuel) return 'go';   // §B4-3-戰：他自己的心願，輪到一定去（不談、不說「這是去送死」）
  if (h.sta < 25 || h.bedDays > 0) return 'nego';
  if (it.zg) return 'go';   // §F3-序 第一件森林委託：輪到時一定去（12/22 第三階段重跑）
  if (typeof t1Safe === 'function' && t1Safe() && !it.ug) return 'go';   // §F3-序 v23.04（Duet v23.03 第 1 局：照教學排的第一件委託，他不想做退回「可接的」）：新手保護那兩個月，你排的委託他一定去（累、躺床照舊先談）
  const fd = it.D ? feelDanger(h, misD(it) / compMul(it.comp)) : { i:0 };
  let no = 0;
  if (fd.i === 2) no += h.trait === 'brave' ? .2 : .6;   // v17.21：更怕死
  if (h.goal === 'health' && (fd.i >= 1 || it.ag === 'trial' || it.ag === 'border')) no += .5;
  if (dw(h, 'tranquility') && fd.i >= 1) no += .25;
  if (it.ug) { no += hx(h, 'H') * .6 - (h.wallet < 60 ? .2 : 0);
    if (it.violent && (hx(h, 'H') > .6 || hx(h, 'A') > .65)) { if (hx(h, 'H') > .7 && !S.q && !offline) ask('vWhistle', '老闆，這種事我不想做。再叫我去，我就跟公會說。', ['好，我們收手', '你敢就試試看'], {}, 2); return 'refuse'; } }
  if (it.ag === 'endorse') no += dw(h, 'independence') * .3;
  if (it.ag === 'meet' || it.ag === 'variety') no += (1 - hx(h, 'X')) * .3 + dw(h, 'independence') * .2;
  if (it.ag === 'trial') no += .2 + hx(h, 'E') * .2;
  no -= (h.trust - 50) / 150 + (hx(h, 'A') - .5) * .3;
  if (chance(clamp(no, 0, .9))) return h.trust < 40 || hx(h, 'A') < .35 ? 'refuse' : 'nego';
  if (((h.staLow ?? 100) < 25 || h.burn > 60) && chance(.5)) return 'nego';
  if (hx(h, 'C') < .3 && chance(.15)) return 'skip';
  return 'go';
}
// 他會不會想自己找朋友：覺得難的（危險度有風險以上）；深淵魔王不管練多強都會想找（不然練到覺得安全就不找，反而比較難贏）
const compSeek = (h, o, D) => !!o.D && (!!o.boss2 || feelDanger(h, D).i >= 1);
function prepComp(h, it){
  if (!canFightComp(it)) return it;
  let n = it.comp && npc(it.comp);
  if (n && !canComp(n)) { ev('warn', '同行', `${n.name}${compCdLeft(n) > 0 ? '剛陪完上一趟還在休息' : '這次沒辦法'}，沒跟去${n.role === 'merc' ? '，不用付傭金' : ''}，${h.name}一個人去`); n = null; }   // v22.90：寫出原因
  if (!n && !it.comp && compSeek(h, it, misD(it)) && chance(.2 + hx(h, 'X') * .3 + dw(h, 'social') * .3)) {   // 他自己找朋友一起去
    const f = S.npcs.filter(x => canComp(x) && x.role !== 'merc').sort((a, b) => b.aff - a.aff)[0];
    if (f) { n = f; if (!offline) say(pickS([`我找了${f.name}一起去，比較安心`, `${f.name}說要陪我去！`])); }
  }
  if (n && n.role === 'merc') { const c = it.compFee || compCost(n); if (S.gold < c) { sys(`事務所的錢不夠付${n.name}的傭金，${h.name}一個人出發`); n = null; } else { S.gold -= c; finAdd('merc', -c); affAdd(n.id, 3); } }
  if (n && n.role !== 'merc' && danger(ratio(h, misD(it))).i === 2 && n.aff < 70 && chance(.5)) { ev('warn', '婉拒', `${n.name}說這趟太危險，沒辦法陪${h.name}去`); n = null; }
  if (n) n.compCd = S.day + Math.max(1, it.days || 1) + COMP_CD;   // v18.55：回來後休息 COMP_CD 個月才能再帶
  return { ...it, comp:n ? n.id : null };
}
// 同伴的下場
function compAfter(o, ok, di){ { const h0 = H(); h0.streak = ok ? (h0.streak || 0) + 1 : 0; whyMis(ok, 15);   /* §B5-3-1 */ if (!ok && hasT(h0, 'hot')) adj('mood', -8); if (!ok && hasT(h0, 'proud') && (o.boss || o.boss2 || o.ag === 'exam')) adj('stress', 8); }   // v19.0：熱血連勝、輸了心情掉很多；好勝大場面輸了壓力大
  const h = H(), n = o.comp && npc(o.comp); if (!n || !n.alive) return;
  if (ok) {
    affAdd(n.id, 5 + di * 3); remember('fought', { n:n.name }); if (typeof CKB !== 'undefined') CKB.won(n);   // §惡-7-1 歪掉的徽章第 3 段要「跟同伴打贏過」
    if (n.role === 'reporter') addFame(5 + di * 5);
    if (di >= 1 && chance(.1 * di)) { n.sick = dk() + ri(2, 4); news('warn', `${n.name}在「${o.n}」受了點傷，要休養幾週`, true); }
    else if (chance(.5)) ev('good', '並肩作戰', `${h.name}和${n.name}一起完成了「${o.n}」`);
    return;
  }
  const dieP = [.03, .1, .22][di] * (n.role === 'elder' ? 1.5 : 1);
  if (chance(dieP)) {   // v17.96：離線補跑時同伴也照算
    npcDies(n, `在「${o.n}」中為了掩護${h.name}而喪命`); adj('stress', 12); remember('compDied', { n:n.name }); logLife(`${n.name}為了掩護自己而死`);
    if (n.role === 'merc') repAdd(-3, '雇來的傭兵死在任務裡');
    return;
  }
  if (chance(.6)) { n.sick = dk() + ri(3, 6); if (n.role !== 'merc') affAdd(n.id, -3); ev('warn', '同伴受傷', `${n.name}在「${o.n}」受了重傷`); }
}
function startTask(it){
  const h = H(), z = it.z >= 0 ? it.z : -1;
  if (it.by !== 'hero' && !it.myDuel /* §B4-3-戰：他自己的心願 */ && (h.sta < 45 || h.stress > 70)) pushMark(h, `${h.sta < 45 ? '很累了' : '壓力很大'}，還是被排去「${it.n}」`);   // 硬撐 2（他自己想接的不算）
  it = prepComp(h, it);
  h.act = 'mission'; h.mission = { ...it }; tmMark(h.mission); h.mission.d0 = dk(); h.actDays = it.days; if (typeof misLvEst === 'function' && misLvEst(it)) h.mission.estW = estDays(h, it); { const w = qLim(h, it); if (w) { h.mission.limW = w; h.actDays = w; } }   /* §F1-5：限時的照新隻數給幾週 */ preRoll(h);   /* §F1-10 v23.07：照隻數估的週數記在委託上（estW），排程、預計、想放棄都看它；actDays 照舊（第一天、送行靠它判斷） */ h.zone = -1; h.target = null; h.fighting = false;
  if (z >= 0) { h.tx = ZONES[z].rect[0] + 10; h.ty = ZONES[z].rect[1] + 10; } else { h.tx = GX; h.ty = GY; }
  sys(`${h.name}${it.comp && npc(it.comp) ? '和' + npc(it.comp).name : ''}出發去「${it.n}」了（${misLen(h, h.mission)}）`);
  const d = it.D && !it.myDuel /* §B4-3-戰：他自己要打的，不算被你排去危險的地方 */ ? danger(ratio(h, misD(it)) * compMul(it.comp)) : { i:0 };
  if (d.i === 2) adj('stress', 15); else if (d.i === 1) adj('stress', 6);
  if (d.i === 2 && it.by !== 'hero' && !it.zg && !qUrg(it) && !it.dgrC) { h.st.dgr = (h.st.dgr || 0) + 1; h.mission.dgrC = 1; }   // §故-2-3-演公：你排他去危險的委託幾次（方絢 12/23「只算真的危險的」；他自己接的、緊急的、第一件森林委託不算；中途放下再出發只算一次）
  // v22.60（開發者 12/17 選「出發前問」）：大事 13 改到出發前問（riskAsk），這裡不再跳
  if (it.kind === 'ag' && !it.myDuel) h.st.forced += it.days; else h.st.self += it.days;
}
// ---------- v22.35 排程順序：他自己挑，你可以插隊（開發者 12/16「不一定要照接案的先後順序去做任務」→ 卡片選「他挑，你可以插隊」） ----------　§F3-序 §F3-守
// 順序：⓪緊急的（魔王攻村、怪物潮、新秀挑戰、決鬥、徵召）①你按「排到最前面」的（最後按的最先）②他累了，排的休息先休；接著是帶你接的第一件森林委託 ③期限剩 1 個月內的（這個月或下個月截止），越快到期越先；沒期限、排超過 2 個月的也算這級 ④其他照接案先後 ⑤不累時，排的休息放最後
// 第一件做不了（過期、在等你點頭、今天時間趕不上）就先做下一件；沒照接案順序時他說一句為什麼
const Q_URG = 1;   // 方絢 12/22（第二階段試跑第 6 條）：3 → 1。談回來的案子期限全在 3 個月內，原本幾乎每件都插隊
const qTired = h => h.sta < 45 || (h.bedDays || 0) > 0;   // §夜-3c（方絢 1/1）：倦怠到 60 自己先排休的規則拿掉，要由經紀人看著讓他放假
const qUrg = it => !!(it.urg || it.defW || it.defB || it.rookie || it.duel || it.ag === 'border');   // 緊急的（魔王攻村、怪物潮、新秀挑戰、決鬥、徵召、大事件答應的放假、他累到自己排的休假）一定最先
const Q_OLD = 2;   // §F3-序 v23.09（第三階段重跑：「找回農夫掉的懷錶」排了 8 個月沒做；暫定，方絢還沒確認）：沒有期限的委託排超過幾個月，就跟「1 個月內到期」同一級；改成 99＝不管排多久
const qOld = it => !it.until && !it.zg && it.kind !== 'rest' && it.kind !== 'gate' && it.kind !== 'dun' && it.qw != null && dk() - it.qw > Q_OLD * WK;
// §F3-序（方絢 1/2）：早上照這個順序挑：急事 → 你指定這週的休假 → 累了休息 → 「別的事」那排（副本、守門、你排的休息，照排的先後；你按排最前面的先）→ 委託：你排最前面的、第一件森林委託、快到期或放太久的、其他照接的先後 → 他自己排的休息
const qOth = it => ['rest', 'dun', 'gate'].includes(it.kind);
const qRank = (h, it) => qUrg(it) ? [-1, it.until || 0] : it.kind === 'rest' && it.after ? ((t => t && t !== it ? qRank(h, t) : [.2, 0])(S.queue.find(x => x.id === it.after))) /* 談好「做完放一週假」的，緊接在那件後面 */ : it.kind === 'rest' && it.wk != null ? (it.wk <= dk() ? [-.5, 0] : [9, it.wk])
  : it.kind === 'rest' && qTired(h) ? [.2, 0] : qOth(it) ? it.pin ? [.5, -it.pin] : it.kind === 'rest' && it.by === 'hero' ? [4, 0] : [1, 0] : it.pin ? [2, -it.pin] : it.zg ? [2.1, 0] : it.until && it.until - S.day <= Q_URG ? [2.2, it.until] : qOld(it) ? [2.2, S.day + Q_URG] : [3, 0];
function qSort(){ if (!S.queue || !S.queue.length) return; const h = H(); S.queue.forEach(it => { if (it.qs == null) { it.qs = S.qSeq = (S.qSeq || 0) + 1; it.qw = dk(); } if (it.qw == null) it.qw = dk(); });   /* qw＝第幾週排進來的；舊存檔沒有的從現在算 */   // qs＝接案先後
  if (!h || S.queue.length < 2) return; S.queue.sort((a, b) => { const A = qRank(h, a), B = qRank(h, b); return A[0] - B[0] || A[1] - B[1] || a.qs - b.qs; }); }
const qCan = (it, hr) => qCan0(it, hr) && !vbEveHold(it, hr) /* §村-3：打魔王前一晚先去故事館坐一下，隔天早上才走（vbuild.js） */;
const qCan0 = (it, hr) => !(typeof CKB !== 'undefined' && CKB.noJob(it)) /* §惡-7-1 公會停權：公會的案子不做 */ && !(it.cap && typeof cnGigOk === 'function' && !cnGigOk(hr)) && !(it.kind === 'rest' && it.wk != null && it.wk > dk()) /* v22.88：指定週的休假，還沒到那週先做別的 */ && !(it.kind === 'gate' && (H().hp < .7 || H().sta < 40 || H().bedDays > 0)) /* v22.44：打守門要血量七成、體力 40 以上（跟他自己上一樣），不夠先做下一件 */ && !(it.kind === 'dun' && !dunCan(it)) && !(typeof g5Wait === 'function' && g5Wait(it)) /* §F3-守（方絢 12/22）：草原守門第一次挑戰，排進去的那週不去、下週才去（grass5.js） */ && !(it.until && S.day > it.until && !it.run /* §F1-3-讓：做到一半的不過期 */) && !(it.myDuel && typeof mwCanGo === 'function' && !mwCanGo(it)) /* §B4-3-戰 */ && !(it.by === 'hero' && !it.agreed && S.q && S.q.key === 'selfTask' && S.q.data.id === it.id) && (hr == null || qFits(it, hr));
const qShort = n => String(n || '').replace(/^[^：]*：/, '');
function qWhy(h, it){ const sk = it.qSkip; delete it.qSkip; if (offline || it.pin || it.zg || it.kind === 'dun' || it.kind === 'rest' || qUrg(it) /* §D6-5：守村這類急事本來就最先 */ || H() !== h) return;
  const older = S.queue.filter(x => x.kind !== 'rest' && !x.pin && x.qs < it.qs).sort((a, b) => a.qs - b.qs)[0]; if (!older) return;
  const a = qShort(it.n), b = qShort(older.n);
  say(sk === older.n ? pickS([`「${b}」現在還去不了，我先做「${a}」`, `「${b}」今天趕不上，先去「${a}」`]) : it.until && it.until - S.day <= Q_URG ? pickS([`「${a}」比較快到期，我先做這件，「${b}」晚點再去`, `先把快到期的「${a}」做掉，「${b}」不會跑掉`]) : qOld(it) ? `「${a}」排好久了，我先做這件，「${b}」晚點再去` : `我先做「${a}」，「${b}」晚點再去`);
  ev('', '排程', `${h.name}沒照接案的順序，先去做「${it.n}」`); }
// 你按「排到最前面」：那件他就先做；再按一次「不用先做」就交回給他挑
function qPin(i, on){ const it = S.queue[i]; if (!it) return; ['noRest', 'rs0', 'rsL', 'rsS', 'whyK', 'lateW'].forEach(k => delete it[k]);   /* §F3-序-洞：重按就重新算 */ if (on) it.pin = S.qPin = (S.qPin || 0) + 1; else delete it.pin; qSort();
  if (!offline && on && H().act !== 'dead') say(pickS([`好，「${qShort(it.n)}」先做`, `知道了，「${qShort(it.n)}」排第一個`, '那件先，了解'])); }
// v21.32（清單 119）：離線時排程上要打的委託先跳過（留在排程裡等你回來），往下做下一件；都沒有就照平常去打怪
const qHold = x => isFight(x) || x.kind === 'gate' || x.kind === 'dun' /* §F3-洞 */ || !!x.myDuel /* §B4-3-戰（方絢 12/30）：你排的戰帖離線不打，留到你回來 */;   // v22.44：守門也等你回來
// §F3-序-洞（方絢 12/29「我排了他下副本 也按了優先執行 但他一直讓其他任務插隊」→「依建議」）：你排到最前面的副本，只差血、體力時他回村裡休息養好再去，不接別的委託；
// 只差「今天已經過中午」時也不接下一件，下週早上去。排在它前面做得了的（緊急的、你指定這週的休假、更晚按的那件）、這個月就到期的委託照樣先做。離線不算（副本等你回來）。
const Q_DUN_REST = 3;   // 為了同一件副本、守門最多連著休幾週（方絢 12/29「照建議」定案）；超過就不再為它休息，照舊先做下一件
// 守門照樣（方絢 12/29「照建議」）：你排的守門才算；他自己排的（by hero）、草原守門第一次挑戰（grass5.js 自己有一套前夜和「先緩一緩」）照舊
const qHoldK = x => x.kind === 'dun' || x.kind === 'gate' && x.by !== 'hero' && !(x.z === 0 && typeof g5First === 'function' && g5First());
const qHoldIt = x => !!x.pin && !x.noRest && qHoldK(x);
const gateWhy = it => { const h = H(); return offline ? 'off' : typeof g5Wait === 'function' && g5Wait(it) ? 'wk0' : h.hp < .7 || h.sta < 40 || h.bedDays > 0 ? 'fit' : ''; };
const qHoldWhy = it => it.kind === 'dun' ? dunWhy(it) : gateWhy(it);
const qHoldW = it => it.kind === 'dun' ? dunW(it.dn || 0) : '打' + GATE_N[it.z], qHoldN = it => it.kind === 'dun' ? dunNm(it.dn || 0) : `打${ZONES[it.z].n}的${GATE_N[it.z]}`;   // 台詞用的短名、紀錄用的全名
const qWhyTxt = it => { if (it.kind === 'dun') return dunWhyTxt(it); const h = H(), w = gateWhy(it); return w === 'fit' ? (h.bedDays > 0 ? `${pron(h)}還在躺床休養，好了才去` : `${pron(h)}要血量和體力夠了才會去，${qHoldIt(it) ? '會先休息養好' : '不夠先做下一件'}`) : w === 'wk0' ? '排進去的這週不去，下週才去' : !w && it.lateW === dk() ? '今天太晚了，下週早上去' : ''; };   // 排程小窗那行橘字
const qDunPin = () => S.queue.find(qHoldIt);
// 排進副本的那一週不出門打怪（方絢 12/29「照建議」：副本下週才能去，這週打怪掉了血，下週又得先休息）；為副本、守門留下來養的那週也一樣（晚上不去加班打怪）。你自己按的（小地圖、守門小卡、點他換地方）不擋
const qNoHunt = () => !offline && typeof dunWhy === 'function' && S.queue.some(x => x.kind === 'dun' && dunWhy(x) === 'wk0' || qHoldIt(x) && (x.rsL === dk() || x.lateW === dk()));
// 排進去之後每一步看一次（main.js）：他手上那隻打完、演出演完才收工回村；在村裡閒著就只說一句。一週一次（S.dun.evW）。去副本、去打守門那天不叫；第一次帶你排、地震、看老樹那週照原本的演法
function qEveTick(h){ const D = S.dun; if (!D || offline || D.evW === dk() || D.go === dk() || !S.queue.some(x => x.kind === 'dun')) return; const it = S.queue.find(x => x.kind === 'dun' && dunWhy(x) === 'wk0'); if (!it) return;
  if (D.wn === dk() || D.sk === dk() || D.led === dk() || (D.wd || {}).sk === dk() || (D.wd || {}).o === dk()) { D.evW = dk(); return; }   // 地震、看老樹、帶路剛結束那週：照原本的演法（第一次帶你排的在 dunAdd 就記了）
  if (typeof gateHm === 'function' && gateHm(h) || h.gateDk === dk()) return;   // 打守門那天：讓原本的慶功、回村先演
  const hunt = h.act === 'hunt'; if (!hunt && !['idle', 'rest', 'home'].includes(h.act)) return;   // 出委託、躺床、在營地帳篷裡：等他閒下來再記
  if (hunt && (h.fighting || h.gateGo != null || h.target && h.target.gate || typeof GWIN !== 'undefined' && GWIN || typeof EL_DOWN !== 'undefined' && EL_DOWN)) return;   // 正在打的那隻、守門、慶祝還沒演完：等一下
  D.evW = dk(); const out = hunt && !inVil(h);   // 人還在村裡沒出門：不跳收工牌子、不說話（排進去時他已經回答過了）
  if (hunt) { if (typeof taCut === 'function') taCut(); if (typeof nightHunting === 'function' && nightHunting(h)) nightEnd(h, true); else { if (out && typeof huntBanner === 'function') huntBanner(h); goHome(); } }
  if (out) say(`這週先不打了，養好精神，準備去${dunW(it.dn || 0)}`);
  ev('', '排程', `${h.name}這週不打怪，養好精神準備去${dunNm(it.dn || 0)}`); save(); }
const qDunWait = fit => { if (offline || typeof dunWhy !== 'function') return false; const it = qDunPin(), w = it ? qHoldWhy(it) : 'x'; return w === 'fit' || !fit && w === ''; };   // fit＝只問「是不是差血或體力」
function qDunHold(hr){ const h = H(), it = !offline && typeof dunWhy === 'function' ? qDunPin() : null; if (!it) return 0; const w = qHoldWhy(it), i = S.queue.indexOf(it);
  if (w && w !== 'fit' || !w && (hr == null || qFits(it, hr))) return 0;   // 別的原因去不了：照舊做下一件（他會說為什麼）；去得了：照原本的走
  if (S.queue.some((x, j) => x !== it && !x.riskQ && qCan(x, hr) && (j < i || x.kind !== 'rest' && x.until != null && x.until <= S.day))) return 0;
  if (!w) { if (it.lateW !== dk()) { it.lateW = dk(); say(`今天先收工，下週一早去${qHoldW(it)}`); ev('', '排程', `${h.name}今天先收工，下週一早去${qHoldN(it)}`); } return -1; }   // 血和體力都夠，只是今天太晚：不接下一件，下週早上去（說一句、記一條，一週一次）
  if (it.rsL == null || dk() - it.rsL > 1) it.rs0 = dk(); if (dk() - it.rs0 >= Q_DUN_REST) { it.noRest = 1; return 0; }
  const first = it.rsL !== dk(), W = qHoldW(it); it.rsL = dk();
  if (first) { const r = S.queue.findIndex(x => x.kind === 'rest' && x.wk == null && !x.after); if (r >= 0) S.queue.splice(r, 1);   /* 排程上本來就有一格休息：這週算用掉那格，不多休一次 */
    ev('', '排程', `${h.name}先休息，養好了再去${qHoldN(it)}`); }
  const once = t => { if (it.rsS !== dk()) { it.rsS = dk(); say(t); } };   // 一週只說一次（走回村子說過了，到了不再說）
  if (!inVil(h)) { goHome(); h.qGo = dk(); once(`先回村子休息，養好了再去${W}`); return 1; }   // 人還在外面：先走回村子（到了 main.js qGoTick 再看一次）
  if (h.act !== 'rest') setAct('rest');   /* 同一週再被叫到：不重複算連休 */ once(h.hp < DUN_NUM.needHp ? `血還沒養好，這週先休息，好了就去${W}` : `這週先休息，體力回來就去${W}`); return 1; }
// 你排到最前面的副本去不了、他改做別的委託：出發時說一句為什麼（同一個原因只說一次），紀錄也記一條；說了就不再說原本那句「我先做…」
const Q_DUN_SAY = { wk0:(W, a) => `${W}下週才能去，我先做「${a}」`, rw2:(W, a) => `${W}要休息完才能去，我先做「${a}」`, rw:(W, a) => `${W}要休息完才能去，我先做「${a}」`, last:(W, a) => `${W}這週去過了，我先做「${a}」`, tix:(W, a) => `沒有券了，${W}先不去，我先做「${a}」`,
  out:(W, a) => `你不在，${W}先不去，我先做「${a}」`, bag:(W, a) => `上次帶回來的還沒打開，我先做「${a}」`, fit:(W, a) => `${W}等我養好再去，我先做「${a}」` };
function qDunSay(h, it){ if (offline || H() !== h || qUrg(it) || it.kind === 'rest' || typeof dunWhy !== 'function') return false;
  const d = S.queue.find(x => x.pin && qHoldK(x)); if (!d || it.pin > d.pin) return false; const w = qHoldWhy(d), due = w === 'fit' && it.until != null && it.until <= S.day;   /* 該留下來養，但這件這個月到期：先做掉 */ if (!w || ['off', 'fam', 'visit'].includes(w) || d.whyK === (due ? 'due' : w)) return false;
  d.whyK = due ? 'due' : w; delete it.qSkip; const W = qHoldW(d), a = qShort(it.n);
  say(due ? `「${a}」這個月到期，我先做掉，${W}養好再去` : (Q_DUN_SAY[w] || ((W, a) => `${W}現在還去不了，我先做「${a}」`))(W, a));
  ev('', '排程', due ? `${h.name}先去做這個月到期的「${it.n}」，${qHoldN(d)}養好了再去` : `${h.name}先去做「${it.n}」：${qHoldN(d)}還去不了（${qWhyTxt(d)}）`); return true; }
// §F3-序
function runQueue(hr){ if (typeof dunHold === 'function' && dunHold()) return false;   /* §F3-洞：他留在村裡等著跟你談森林，這天先不出門 */ if (!offline || !S.queue.some(qHold)) return runQueue0(hr);
  const orig = S.queue.slice(), held = orig.filter(qHold); S.queue = orig.filter(x => !qHold(x)); let r = false;
  try { r = S.queue.length ? runQueue0(hr) : false; } finally { const left = S.queue; S.queue = orig.filter(x => held.includes(x) || left.includes(x)).concat(left.filter(x => !orig.includes(x))); }
  return r; }
// v22.60（開發者 12/17 選「出發前問，選了就真的取消」）：大事 13 你硬排危險的案子——輪到這件時先不出發，排一件大事 13（照一般大事：白天、他在村子、自己走到事務所門口才談）；
// 等談的這段時間這件先擱著，他照做排程上的下一件或照方針打怪。談完：選「換掉」這件退回清單；其他選法、晚點再談＝照排的去（riskOk，不再問）。緊急的（魔王攻村、怪物潮、新秀、決鬥、徵召）不問。
// §I2-6
function riskAsk(h, it){ if (offline || it.zg /* 第一件森林委託一定去 */ || it.riskOk || it.riskQ || !it.D || typeof bigQueue !== 'function' || qUrg(it) || !(it.kind === 'ag' || it.by !== 'hero')) return false;
  if (danger(ratio(h, misD(it))).i !== 2 || S.day - ((S.bigSeen || {})[13] ?? -99) < 6 || (S.bigQ || []).some(x => x.no === 13)) return false;   // 同伴可能臨時不去，危險照他一個人算
  if (it.id == null) it.id = Date.now() + Math.random();
  it.riskQ = 1; bigQueue(13, { force:1, once:1, riskId:it.id, z:it.z, flags:['你排的是危險的', hx(h, 'O') >= .5 ? '想去' : '怕去'], v:{ 格:it.z >= 0 ? ZONES[it.z].n : '那裡' } }); return true; }
function riskDone(ctx){ const it = S.queue.find(x => x.id === ctx.riskId), h = H(); if (!it) return; delete it.riskQ;   // bigClose 談完叫這裡（存在 ctx 裡，重新整理也不會掉）
  if ((ctx.flags || []).includes('換掉')) { const ok = it.kind === 'ag' && S.day < it.until; S.queue = S.queue.filter(x => x !== it); delete it.qSkip; delete it.pin; if (ok) S.agTasks.push(it); else if (it.kind === 'offer') S.offers.push(it);
    ev('', '排程', `「${it.n}」先不去了${ok ? '，放回委託清單' : it.kind === 'offer' ? '，放回邀約清單' : it.kind === 'ag' ? '（這件已經到期，退掉了）' : ''}`); toast(`「${qShort(it.n)}」先不去了`); renderAll(); return; }
  if ((ctx.flags || []).includes('怕去')) whyAdd('forced', 8);
  it.riskOk = 1; try { if (S.queue[0] === it && goNow()) runQueue(); } catch (e) { console.error(e); } renderAll(); }
function runQueue0(hr){
  const h = H(); S.queue = S.queue.filter(x => x.kind !== 'gate' || (typeof gateOn === 'function' && gateOn(x.z)));   /* v22.44：守門已經被打倒（他打怪時自己上了），排程上那件拿掉 */ if (typeof scoutDrop === 'function') scoutDrop(); qSort();
  if (typeof mwWaitAm === 'function' && mwWaitAm()) return false;   // §B4-3-戰：戰帖排著，下一週一早先打
  while (S.queue.length) {
    S.queue.forEach(x => { if (x.riskQ && !DR && !(S.bigQ || []).some(b => b.no === 13 && b.ctx && b.ctx.riskId === x.id)) { delete x.riskQ; x.riskOk = 1; } });   // v22.60：等談的大事不見了（過了半年、談到一半重新整理），就照排的去
    { const hd = qDunHold(hr); if (hd) return hd > 0; }   // §F3-序-洞：你排到最前面的副本只差血、體力或今天太晚：不讓別的委託插隊
    const k = S.queue.findIndex(x => qCan(x, hr) && !x.riskQ); if (k < 0) return false;   // v22.35：第一件做不了（過期、在等你點頭、今天趕不上）就看下一件，不再整排卡住
    if (k > 0) { const sk = S.queue[0]; S.queue.unshift(S.queue.splice(k, 1)[0]); if (sk.kind !== 'gate' || sk.wk0 !== dk()) S.queue[0].qSkip = sk.n; }
    const it = S.queue[0];
    if (it.kind === 'rest') { S.queue.shift(); setAct('rest'); h.st.self++; if (!offline && chance(.3)) say(L('restDay')); return true; }
    if (it.kind === 'dun' && (isRf(it.dn) ? !rfWay(h) : cbOpen() && cbFar(h))) { goHome(); h.qGo = dk(); return true; }   // §A2-5-1：人在王都，坑洞也先回村再去；異空裂縫村莊、王都都有入口，兩邊都不在才先回村（rift.js）
    if (it.kind === 'dun') { S.queue.shift(); h.st.self++; dunGo(h, it); return true; }   // §F3-洞：走到草原的坑洞（dungeon.js）
    if (it.kind === 'gate') { S.queue.shift(); S.gateCh = it.z; const g5s = typeof g5GoSay === 'function' && !offline && g5GoSay(it.z); startHunt(it.z); h.st.self++; if (!offline && !g5s) say(pickS([`今天去打${GATE_N[it.z]}！`, `${ZONES[it.z].n}的守門……輪到它了`, '排好的守門，今天去'])); qWhy(h, it); return true; }   // v22.44：排程輪到打守門——一早出門去那區，startHunt 看 gateCh 直接走到第 4 層守門前（wild.js gateStep 開打）
    if (!offline && (qInVil(it) || (it.z >= 0 && it.z < 2 && cbOpen() && cbFar(h)) /* §A2-5-1：人在王都，草原、森林的委託也先回村 */) && !inVil(h)) { goHome(); h.qGo = dk(); return true; }   // v21.92：村子裡的工作，人還在外面就先走回去，到了才開始（main.js qGoTick）
    if (it.run) { S.queue.shift(); const say1 = it.reSay !== dk(); it.reSay = dk(); qResume(h, it); if (!offline && say1 && chance(.5)) say(pickS([`接著做「${qShort(it.n)}」`, `「${qShort(it.n)}」還沒做完，今天繼續`])); return true; }   // §F1-3-讓：做過的接著做，不再演出發那套、不再問肯不肯
    const r = it.agreed || it.defSure /* §D6-5：放下牌子、花錢接回來的，不再問肯不肯去 */ ? 'go' : reactTo(it);
    if (r === 'go' && !it.defW /* §D6-5：守村就在村口，大會前照樣去 */ && S.tour && S.tour.y === curY() && (S.day % 12 <= 9 && it.days > 9 - S.day % 12 || S.tour.delayed && it.days >= (S.day % 12 === 11 ? Math.min(3, WK - wkOf()) : 3)) /* 大會在等你回來：不接要走很多週的 */) { setAct('rest'); if (!offline && chance(.5)) say(pickS(['武鬥大會快到了，我先不出遠門', '大會前我想留在村裡調整狀態'])); return true; }
    if (r === 'go' && offline && isFight(it)) { setAct('rest'); return true; }   // v19.0：離線不打架，要打的等你回來
    if (r === 'go' && riskAsk(h, it)) continue;   // v22.60：危險的案子先擱著等他來找你談，先看下一件
    if (r === 'go') { S.queue.shift(); if (it.pin) it.pin0 = it.pin; startTask(it); if (!qDunSay(h, it)) qWhy(h, it); return true; }
    if (r === 'skip') { setAct('rest'); ev('warn', '放鴿子', `${h.name}${hr >= 12 ? '說累了' : '睡過頭'}，沒去「${it.n}」`); return true; }
    if (r === 'nego' && offline) {   // v18.46：離線沒人跟他談：今天先休息，明天再想；連 3 天不想做就退掉
      setAct('rest'); it.offNego = (it.offNego || 0) + 1;
      if (it.offNego >= 3) { S.queue.shift(); if (it.kind === 'ag' && S.day <= it.until) S.agTasks.push(it); else if (it.kind === 'offer') S.offers.push(it); ev('warn', '排程', `你不在的時候，${h.name}一直不想做「${it.n}」，把它退回去了`); }
      return true;
    }
    if (r === 'nego') {
      setAct('rest');
      ask('nego', `「${it.n}」……${h.sta < 25 || h.bedDays > 0 ? pickS(['我現在真的沒力氣', '我站著都快睡著了', '身體還沒恢復']) : (h.staLow ?? 100) < 25 || h.burn > 60 ? pickS(['我最近體力一直很低', '我這陣子都沒有好好休息', '再這樣下去我會爆掉']) : typeof ML === 'object' && chance(.5) ? heroSay(mlPick('cutAsk', h), h) /* v22.96（開發者 12/20）：嫌分太少的新說法（API 產生，不講委託內容） */ : pickS(['這個我不太想做', '這個我有點抗拒', '說真的，我不喜歡這種工作', '我可以不要嗎']) + '，' + pickS(['能不能談一下？', '有沒有商量的餘地？', '條件能不能好一點？'])}`, [`多分你一點（以後委託你拿 ${100 - cutOf('board', Math.max(10, S.cut - 5))}%）`, '做完放你一週假', '照排，沒得商量'], { id:it.id }, 2);   /* v22.35：記住問的是哪件（排程會換順序） */
      return true;
    }
    // 拒絕
    S.queue.shift(); if (it.kind === 'ag' && S.day <= it.until) S.agTasks.push(it); else if (it.kind === 'offer') S.offers.push(it);
    const fd = it.D ? feelDanger(h, misD(it)) : { i:0 };
    say(it.ag === 'trial' ? '拿我的身體去試藥？不要' : fd.i === 2 ? '這根本是去送死，我不去' : it.ag ? pick(['這種工作我不幹', '這個我真的不想接', '換別人去吧', '饒了我吧，這個不行']) : pick(['這個我不想做', '這個委託我沒興趣', '跳過這個吧']));
  }
  return false;
}
// v17.90 新任務的結算
const NEW_AG = ['smith', 'coach', 'charity', 'banquet', 'herb', 'harvest', 'patrol', 'guardWh', 'bouncer', 'graveWatch'];
function newAgEnd(h, o){ const g = t => ev('good', o.req ? '委託完成' : '事務所任務', t);
  if (o.ag === 'smith') { S.smithDisc = 0; affAdd('chen', 4); g(`「${o.n}」完成，跟老葛的交情變好了`); if (!offline) say(pickS(['這把刀真好砍！', '老葛說我砍得很漂亮'])); }
  if (o.ag === 'coach') { gainExp(expNeed(h.lv) * .2); S.coachUp = S.day + 12; S.aPoolDay = -99; affAdd('guild', 2); adj('mood', hx(h, 'A') > .5 ? 6 : 0); g(`「${o.n}」完成，有新人說想來你的事務所`); }
  if (o.ag === 'charity') { repAdd(3, '慈善義賣', true); if ((S.infamy || 0) > 0) S.infamy = Math.max(0, S.infamy - 5); adj('mood', hx(h, 'A') > .5 ? 8 : 2); g(`「${o.n}」完成，村民都說你的事務所很有心`); }
  if (o.ag === 'banquet') { const st = dw(h, 'status'); adj('mood', st ? 12 : hx(h, 'X') < .4 ? -4 : 4); adj('stress', hx(h, 'X') < .4 ? 6 : 0); g(`「${o.n}」結束，貴族們記住了${h.name}的名字`); if (!offline) say(st ? '跟貴族一起吃飯耶！' : pickS(['好多規矩……累死了', '菜很好吃'])); }
  if (o.ag === 'herb') { S.herbDisc = S.day + 6; g(`「${o.n}」完成，之後半年診所的藥水（三種，含自己做）都打七折`); }
  if (o.ag === 'harvest') { S.npcs.forEach(n => { if (n.alive && !n.dark) n.aff = Math.min(100, n.aff + 1); }); adj('mood', 4); g(`「${o.n}」完成，全村的人都很感謝${h.name}`); }
  if (o.ag === 'patrol') { if (offline && chance(.35)) thiefCaught(h, true); g(`「${o.n}」結束，村子平安無事`); }
  // v21.17（夜-2）：三種夜班
  if (o.ag === 'guardWh') { if (chance(.3)) { thiefCaught(h, true); g(`「${o.n}」：半夜有人摸進貨棧，${h.name}把小偷抓住了`); if (!offline) gladSay(pickS(['抓到了！貨一箱都沒少', '大半夜的還來偷……'])); } else g(`「${o.n}」結束，貨一箱都沒少`); }
  if (o.ag === 'bouncer') { if (chance(.4)) { if (hx(h, 'A') > .5) { repAdd(1, '勸走醉漢', true); adj('mood', 2); g(`「${o.n}」：有醉漢鬧事，${h.name}好好勸他回家了`); } else { adj('stress', 4); addFame(2); g(`「${o.n}」：有醉漢鬧事，${h.name}直接把他丟出門外`); } } else g(`「${o.n}」結束，今晚酒館很平靜`); }
  if (o.ag === 'graveWatch') { const r = power(h) / Math.max(1, zD1(Math.min(2, topZ())));
    if (chance(clamp(.35 + r * .4, .3, .95))) { addFame(4); g(`「${o.n}」：半夜亡靈爬出來，${h.name}全部打回去了`); if (!offline) say(pickS(['骨頭會動……我會做惡夢', '天亮了……終於'])); }
    else { injure('light', `「${o.n}」撐到天亮，但亡靈太多，${h.name}被抓傷`); adj('stress', 6); }   /* §D4-2f：做完和受傷寫成一條 */ }
}
// 抓到小偷（夜間巡邏或白天突發）
function thiefCaught(h, quiet){ addFame(6); repAdd(1, '抓到小偷', true); adj('mood', 6); ev('good', '抓小偷', `${h.name}抓到了偷錢的小偷，村民都在稱讚`); if (!quiet && !offline) gladSay(pickS(['抓到了！錢還給你', '別想從我眼前溜走！'])); }
const agNote = o => { if (!o.cap && !o.gvF && typeof vsBiz === 'function' && vsBiz(o)) { o.gvF = 1; gvFail(o, 'lose', undefined, 0, 1); } };   // §D4-2f：跑業務帶回來的打輸，交情先扣、字接在受傷那一條（biz.js bizAfter 不再扣一次）
function resolveAg(){
  const h = H(), o = h.mission; h.mission = null; h.alpha = 1;
  if (o.ag === 'spy') { h.x = GX; h.y = GY; h.leg = null; h.tx = GX; h.ty = GY; setAct('idle'); return; }   // v22.46：「臥底對手事務所」拿掉；舊存檔正在臥底的，直接回來、沒事發生
  if (o.ug || !(o.z >= 0)) { h.x = GX; h.y = GY; } else if (offline) { h.x = ZONES[o.z].rect[0] + 10; h.y = ZONES[o.z].rect[1] + 10; } h.leg = null; h.tx = GX; h.ty = GY;   // v18.10：檯面下的案子、村子裡的工作收工就在村子（原本檯面下的案子被移到野外、半夜坐驛馬車回來）
  if (o.ug) { if (!h.ugTalk && typeof bigQueue === 'function' && (hx(h, 'H') >= .45 || chance(.5))) { h.ugTalk = 1; bigQueue(16, { force:1, v:{ 案子:o.n } }); }   // v19.15：他發現你接了檯面下的案子
    resolveUg(h, o); if (o.last) { S.underworld = 0; S.ugSkip = 0; S.quitAfter = 0; S.agTasks = S.agTasks.filter(t => !t.ug); ev('good', '抽身', '最後一件事辦完了，地下商會放你走了'); } if (h.act !== 'dying' && h.bedDays <= 0) setAct('rest'); return; }
  const pay = () => { const all = misPay(o), his = Math.round(all * agShare(o)); S.gold += all; finAdd(o.biz ? 'cut' : 'ag', all); payAdd(his);   /* §G2-薪 v22.84：整筆進事務所，他那份月結發 */   /* §G2 89-11（開發者 12/20 選「照委託六四分，併進委託報酬」）：你跑業務談來的（代言等）月結卡算「委託報酬」 */ addFame(o.fame); rkUp(() => { S.agDone = (S.agDone || 0) + 1; }); yr().ag++; };
  if (o.ag === 'endorse' || o.ag === 'variety' || o.ag === 'meet') {
    pay(); yr().show++; if (S.contract) S.contract.done++; const like = o.ag === 'endorse' ? .6 - dw(h, 'independence') * .5 + dw(h, 'status') * .3 : hx(h, 'X') - .3 + dw(h, 'status') * .3 + dw(h, 'acceptance') * .2;
    adj('mood', like > .3 ? 8 : -10); adj('stress', like > .3 ? -2 : 8);
    ev('good', '事務所任務', `「${o.n}」完成，事務所名聲 +${o.fame}`); say(like > .3 ? L('showLike') : L('showHate'));
  } else if (o.ag === 'trial') {
    pay(); h.health = clamp(h.health - rand(10, 30), 0, 100); adj('mood', -6);
    if (chance(.3)) { if (!hasP(h, 'side')) h.perks.push('side'); ev('bad', '後遺症', `${h.name}試完藥後，身體留下後遺症（健康回復變慢）`); logLife('新藥試驗留下後遺症'); remember('used', { n:o.n }); say('……老闆，我的手一直在抖'); repAdd(-6, '試藥讓勇者留下後遺症'); }
    else { ev('warn', '事務所任務', `「${o.n}」結束，${h.name}虛弱了好幾天`); say(L('trialYuck')); }
  } else if (NEW_AG.includes(o.ag)) { pay(); newAgEnd(h, o);
  } else if (o.myDuel) {   // §B4-3-戰（方絢 12/30）：你排的戰帖只照決鬥那一套算（events10.js ev10After：贏了心情、輸了輕傷＋心情 −15＋壓力 +10），不扣信任、名聲，不會重傷
    if (o.win == null) o.win = chance(winP(ratio(h, misD(o)))) ? 1 : 0;
    if (!o.win) { h.act = 'idle'; return; }
  } else if (o.ag === 'arena' && (o.duel || o.rookie)) { if (o.win == null) o.win = chance(winP(ratio(h, misD(o)))) ? 1 : 0;   /* 更新前就出發、沒有過程紀錄的那一場也走這條 */   // §D1-5-4（方絢 1/1）：對手走過來的決鬥、新秀挑戰真的打完了（duel.js 出發時算好）；贏了照原本，輸了不判重傷、不扣信任名聲，各自的代價在 events10.js ev10After
    if (!o.win) { h.act = 'idle'; return; }
    compAfter(o, true, 0); pay(); gainExp(ZONES[2].exp * 4 * (o.baseDays || o.days)); adj('mood', 10 + dw(h, 'status') * 10); ev('good', '事務所任務', `「${o.n}」完成！事務所名聲 +${o.fame}`); say(L('agWin'));
  } else {   // 表演賽、駐守邊境、限期討伐：要打
    const r = ratio(h, misD(o)) * compMul(o.comp), d = danger(r), p = Math.min(.99, winP(r) + (typeof entrustP === 'function' ? entrustP(h) : 0));
    if (o.ag === 'border') { h.burn = clamp((h.burn || 0) + 25, 0, 100); adj('stress', 15); }
    if (o.ag === 'exam' && (S.exam || 0) >= (o.exam || 0)) { if (winOf(o, p)) { compAfter(o, true, d.i); pay(); } setAct('rest'); return; }   // 檢查員 12/16：舊存檔的考核任務，開路時已經算過了 → 只拿報酬、不再通知
    if (o.ag === 'exam' && winOf(o, p)) { compAfter(o, true, d.i); pay(); { const r0 = rankOf(); S.exam = o.exam; const r1 = rankOf(); if (r1 > r0) { rkEv(`通過考核！你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`, r0); } else ev('good', '考核通過', `通過升格考核，名聲和代表作夠了就會升格`); } gainExp(ZONES[o.z].exp * 6); adj('mood', 15); logLife(`通過升格考核「${o.n.replace('升格考核：', '')}」`); gladSay(pickS(['考核過了！事務所要升格了！', '通過了……手還在抖'])); setAct('rest'); return; }
    if (o.ag === 'exam') { S.examCd = S.day + 6; ev('bad', '考核失敗', `「${o.n}」沒有通過；之後開通新的一層或新的一區就算過`); }   // v22.46
    if (o.ag !== 'exam' && winOf(o, p)) { compAfter(o, true, d.i); pay(); gainExp(ZONES[2].exp * 4 * (o.baseDays || o.days)); adj('mood', 10 + dw(h, 'status') * 10); ev('good', '事務所任務', `「${o.n}」完成！事務所名聲 +${o.fame}`); if (d.i === 2) logLife(`完成九死一生的事務所任務「${o.n}」`); say(d.i === 2 ? L('agWinHard') : L('agWin')); }
    else { remember('used', { n:o.n }); compAfter(o, false, d.i); agNote(o);
      const R0 = o.res;   // v18：照真的打的結果
      if (R0 ? R0.nd && o.ag !== 'arena' : chance((o.ag === 'arena' ? [0, .05, .25] : [.04, .15, .38])[d.i] * (o.comp ? .6 : 1))) { h.dyingAg = 1; nearDeath(`執行事務所任務「${o.n}」時倒下`, 2); return; }
      if (R0 && !R0.light && !R0.heavy && !R0.nd) { evtEv('warn', '事務所任務', `「${o.n}」沒完成：${typeof failWhy === 'function' ? failWhy(h, o) : ''}，${h.name}先撤回來了`); adj('trust', -3); addFame(-Math.round(o.fame * .3)); setAct('rest'); return; }
      h.act = 'idle'; pdHurt(R0 && R0.pt, () => injure((R0 ? R0.heavy : chance(.4 + d.i * .2)) ? 'heavy' : 'light', `「${o.n}」失敗`)); adj('trust', -6); addFame(-Math.round(o.fame * .3)); evtEnd(`「${o.n}」失敗`); return; }
  }
  setAct(restAfter(h) ? 'rest' : 'idle');   // v17.20：不累就不用休一整個月
}
// v6.5：勇者自己安排——挑想接的任務、累了自己排休
function scoreTask(h, o, ag){
  const fd = o.D ? feelDanger(h, misD(o)) : { i:0 }, money = ag ? misPay(o) * agShare(o) : Math.min(o.reward, misPay(o)) * (1 - cutOf(srcOf(o)) / 100);
  let sc = Math.min(1, money / (60 + h.lv * 30)) * (['seiko', 'etf', 'slash', 'filial'].includes(h.goal) ? .6 : .4);
  sc += [.2, 0, -.35][fd.i];
  if (fd.i >= 1) sc += (hx(h, 'O') - .5) * .6 + dw(h, 'physical') * .25 + dw(h, 'status') * .15 + (h.trait === 'brave' ? .25 : 0) - dw(h, 'tranquility') * .4 - (lossAverse(h) ? .25 : 0) - (h.goal === 'health' ? .4 : 0);
  if (o.boss) sc += dw(h, 'power') * .5 + dw(h, 'status') * .3;
  if (ag) {
    sc += -.25 + dw(h, 'status') * .3 + dw(h, 'acceptance') * .2 + (h.trust - 60) / 200 + (h.trait === 'loyal' ? .15 : 0);
    if (o.ag === 'trial') sc -= .3;
    if (o.ug) sc -= hx(h, 'H') * .8 - (h.wallet < 60 ? .3 : 0) + (o.violent ? .4 : 0);
    if (o.ag === 'meet' || o.ag === 'variety') sc += (hx(h, 'X') - .5) * .6; if (o.ag === 'endorse') sc -= dw(h, 'independence') * .3;
  }
  if (h.wish && h.wish.k === 'zone' && o.z === h.wish.z) sc += .3;
  if (h.goal === 'cert') sc += fd.i * .1;
  if (h.sta < 50) sc -= .2;
  return sc + rand(-.1, .1);
}
function taskWhy(h, it){
  const fd = it.D ? feelDanger(h, misD(it)) : { i:0 };
  if (it.kind === 'ag') return dw(h, 'status') ? pickS(['想讓更多人認識我', '這是出名的好機會', '想讓王都的人也聽過我的名字']) : pickS(['事務所也需要代表作吧', '我也想幫事務所做點事', '做完這個，事務所會更好接案吧']);
  if (it.boss) return pickS(['我想證明自己', '我準備好了', '總有一天要面對的']);
  if (h.wish && h.wish.k === 'zone' && it.z === h.wish.z) return '剛好跟我的心願有關';
  if (fd.i >= 1 && (hx(h, 'O') > .6 || h.trait === 'brave')) return pickS(['聽起來很刺激', '平淡的委託我膩了', '越難越有意思']);
  if (['seiko', 'etf', 'slash'].includes(h.goal)) return pickS(['報酬不錯，我需要錢', '這筆錢剛好可以補我的缺口', '價錢很漂亮']);
  return pickS(['感覺我做得來', '這個我有把握', '剛好順路']);
}
// §F3 §F3-1
function heroPlan(){
  const h = H(), pol = S.autonomy || 'ask';
  if (h.allDay && h.allDay.d === dk() + 1) return;   // §夜-3-5：整晚留在野外接著打，不自己排休假、不自己接案
  if (busyAway(h) || S.q || h.bedDays > 0 || ['dead', 'retired', 'left'].includes(h.act) || (typeof tNew === 'function' && tNew())) return;   /* v22.58：新手第一個月不自己接案、不自己排休假（第 3 週教你排） */   // v18.19：臥床時不來問要不要接委託
  // 累了：自己排休
  if (h.sta < 35 && pol !== 'mine' && !S.queue.some(it => it.kind === 'rest' && !qRestLater(it)) && S.queue.length < Q_MAX) {   // v22.88：遠週排的休假不算
    S.queue.unshift({ id:Date.now(), kind:'rest', n:'休息', days:1, by:'hero', urg:1 }); S.qKey = S.queue.map(x => x.id).join(',');
    if (!offline) say('我下週幫自己排了休假'); h.st.self++; return;
  }
  if (typeof t1Safe === 'function' && t1Safe()) return;   // §新-1a v23.32：前兩個月（選「不用教」的也算）改成早上來問「要不要幫我挑一件」，第 3 個月起才自己想接（tut1.js t1JobTick）
  if (S.queue.filter(it => it.kind !== 'rest').length >= 2 || qMisN() >= Q_CAP || S.queue.length >= Q_MAX) return;
  if (offline && pol === 'mine') return;   // v18.36（12/1 15:14 開發者「改」）：離線也自己接任務；「由我安排」離線不接
  const p = ({ etf:.35, cert:.35, shop:.35, seiko:.1, health:.1 }[h.goal] ?? .2) + (h.wallet < 60 ? .25 : 0) + (hx(h, 'C') - .5) * .2 + (pol === 'free' ? .2 : pol === 'mine' ? -.15 : 0);   // v19.8（F3）：積極度看想要的人生；錢包快見底誰都變積極
  if (!chance(clamp(p, .03, .8))) return;
  let best = null, bs = .35;
  [...S.offers.map(o => [o, false]), ...S.agTasks.map(o => [o, true])].forEach(([o, ag]) => { if (o.biz || o.vg || o.zg /* §K0-3：第一件森林委託留給你接 */) return; if (o.post && !(h.postZ === o.post && S.day - (h.postD ?? -9) <= 1)) return;   // v19.18：據點板的委託，住在那個據點才看得到
    if (o.D && ratio(h, misD(o)) * (h.overconf || 1) < .6) return;   // 明顯打不贏的不會挑
    if (offline && (o.exam || (o.D && danger(ratio(h, misD(o))).i > 0))) return;   // 離線只挑安全的（跟每天去哪一樣），升格考核留給你
    const v = scoreTask(h, o, ag) + (o.post ? .12 : 0); if (v > bs) { bs = v; best = [o, ag]; } });
  if (!best) return;
  const [o, ag] = best, it = { ...qReg(o), kind:ag ? 'ag' : 'offer', share:o.share || .1, by:'hero' };
  if (ag) S.agTasks = S.agTasks.filter(x => x.id !== o.id); else S.offers = S.offers.filter(x => x.id !== o.id);
  if (offline && isFight(o)) { (S.wantQ = S.wantQ || []).push({ o, ag }); return; }   // v19.0（A1 離線-4）：想接的先記下，等你回來決定
  it.pin = 0; it.qs = null; S.queue.push(it); S.qKey = S.queue.map(x => x.id).join(',');
  const why = taskWhy(h, it);
  if (offline) { it.agreed = 1; h.st.self += 2; ev('good', '自己安排', `你不在的時候，${h.name}自己接了「${it.n}」`); }   // 「先問我」離線沒人回答，當成同意
  else if (pol === 'free') { it.agreed = 1; h.st.self += 2; ev('good', '自己安排', `${h.name}自己接了「${it.n}」`); say(`我接了「${it.n}」，${why}`); }
  else ask('selfTask', pol === 'mine' ? `我知道你喜歡自己安排……但我真的很想接「${it.n}」，${why}` : `老闆，我想接「${it.n}」，${why}。可以嗎？`, [pol === 'mine' ? '好吧，去吧' : '好，去吧', '不行', '你決定就好'], { id:it.id }, 1);
}
// v7：突發危機——照顧得再好也可能遇到，逼你做取捨
// §I4-4-演：流行病、魔物大潮真正算的地方（feel4.js 演完、跳過、演不成都會叫到）
function plagueHit(h, wk = 2){ S.plgWk = dk() + 3; h.health = clamp(h.health - 25, 0, 100); h.bedDays = Math.max(h.bedDays, wk); h.bedWhy = 'sick'; if (h.mission) misPark(h); /* 先算要躺，他說的話才對 */ setAct('bed');   // wk：演完是那週的中間才躺，這週剩下的也算一週，所以傳 1，跟原本一樣共躺兩週
      const al = S.npcs.filter(n => n.alive && n.role !== 'rival' && n.role !== 'elder'); if (al.length && funeralOk() && chance(.35)) npcDies(pick(al), '死於流行病');
      S.plgAsk = { at:dk(), hid:h.gen, cost:400 + h.lv * 40 }; }   // 等他真的躺到床上才問（feel4.js f4AskTick）
function plagueAsk(cost){ ask('plague', '咳咳……我也染上了。藥師說有特效藥，但很貴', [`買特效藥（${fmt(cost)}）`, '先躺著熬過去'], { cost }, 2); }
function surgeOn(quiet, d0 = S.day){ S.surgeW = S.day === d0 ? (d0 + 4) * 4 : dk() + 12; S.surge = Math.ceil(S.surgeW / 4);   /* d0：事情發生的那個月（月底才抽）。當場算的從下個月起整整 3 個月；等他回村才演的，從演的那週起滿 12 週（方絢 12/23「真的改成 3 個月」）。S.surgeW＝第幾週結束 */ ev('bad', '魔物大潮', `各地的魔物突然變得狂暴，接下來 3 個月怪物比較強，但是經驗、金幣、掉的東西也比較多`); if (!quiet) say('外面的怪變得好兇……'); }
const CRISES = [
  // v22.01 突發事件重排（開發者 12/15）：徵召令拿掉（留 dutyTick 的定期徵召 draft2）、官司拿掉；拿掉的程式在 舊檔案/突發事件重排_v2201_拿掉的程式.js
  { k:'plague', cond:h => !h.mission,
    fire:h => { ev('bad', '流行病', '村子爆發流行病，很多人病倒了'); if (!f4Hold('plague')) plagueHit(h); } },   /* §I4-4-演：先演診所門口那段，演完（或演不成）才接 plagueHit */
  { k:'relapse', cond:h => hasP(h, 'scar') && !busyAway(h), fire:h => { h.act = 'idle'; injure('heavy', '舊傷突然復發'); } },
  { k:'family', cond:h => !busyAway(h) && famFar(h) && !famMomGone(h) && !h.famT && !h.famNo && !h.famDue && (h.goal !== 'seiko' || chance(.3)),
    fire:h => { ev('bad', '家書', `${h.name}收到家書：家人病危`); ask('family', '老闆，我媽病得很重……我想回家幾天。可是排程上還有工作', ['馬上回去，工作我來處理', '做完手上的工作再回去', '現在不行'], {}, 1); } },
  { k:'surge', cond:() => !surgeIs(), fire:h => { if (!f4Hold('surge')) surgeOn(); } },   // §I4-4-演：先演村口那段，演完才開始算三個月
  { k:'tax', cond:() => S.gold > 1500 && S.taxDue == null, fire:() => { S.taxDue = S.day + 1; if (!offline && typeof tfTaxHer !== 'undefined') S.taxHer = { wk:dk() + (hourOf() >= 8 ? 1 : 0) }; else ev('warn', '稅務公告', '王國公告：下個月要向事務所多收一次稅，收錢的一成（最多 1,000 金）'); } },   /* v22.01 演出：傳令兵走到廣場公告欄才寫（js/tufa2.js） */   // v22.01：先預告，下個月才收（taxCollect）
];
// v22.01 突發事件重排（開發者 12/15）：家裡和村子的大事第 3 個月起、隔 6～10 個月一件（原本第 30 個月起、每 35～60 個月）
function taxCollect(){ S.taxDue = null; if (!offline && typeof tfTaxCol !== 'undefined') { S.taxCol = { wk:dk() + (hourOf() >= 9 ? 1 : 0) }; return; }   /* v22.01 演出：收稅官走到事務所門口才收（js/tufa2.js taxPay） */ const t = Math.min(1000, Math.round(Math.max(0, S.gold) * .1)); if (!t) return; S.gold -= t; finAdd('other', -t); ev('bad', '加稅', `王國照上個月的公告收了加稅，事務所被收走 ${fmt(t)} 金`); }
// §I4-5
function crisisTick(){
  if (S.taxDue != null && S.day >= S.taxDue) taxCollect();   // 預告過的加稅：你不在也照收
  if (!S.cr2201) { S.cr2201 = 1; if (S.nextCrisis != null && S.nextCrisis > S.day + 10) S.nextCrisis = S.day + ri(6, 10); }   // 舊存檔：照舊規則排得很遠的，改成新的間隔
  if (offline || S.q || S.day < (S.nextCrisis ?? 3)) return;
  const h = H(); if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const ok = CRISES.filter(c => { try { return c.cond(h); } catch (e) { return false; } });
  if (!ok.length) return;
  S.nextCrisis = S.day + ri(6, 10);
  pick(ok).fire(h);
}
// 醜聞
// §惡-6
function scandalTick(){
  const h = H(); if (offline || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (h.scLie && S.day >= h.scLie.d) { const t = h.scLie; h.scLie = null; const loss = Math.round(t.hit * .6); addFame(-loss); repAdd(-5, '力挺的勇者被拆穿說謊');
    ev('bad', '證據曝光', `${h.name}當初喊冤的那件事，被人拿出了證據，事務所名聲 -${loss}`); logLife('喊冤被拆穿'); adj('mood', -8); say(pickS(['……對不起，我那時候不敢承認', '老闆……你還願意相信我嗎', '我以為不會被發現的……'])); return; }
  if (h.scTruth && S.day >= h.scTruth.d) { const t = h.scTruth; h.scTruth = null; const back = Math.round(t.hit * (t.i === 3 ? 1.2 : t.i === 1 ? .3 : .6)); addFame(back);
    ev('good', '真相大白', `原來${h.name}的醜聞是${t.ag}放的假消息，事務所名聲 +${back}`); if (t.ai != null && S.rivals[t.ai]) S.rivals[t.ai].fame = Math.max(0, S.rivals[t.ai].fame - Math.round(back * .8));   // v19.21：換對手名聲掉
    logLife('醜聞真相大白：是被誣陷的');
    if (t.i === 3) { adj('trust', 5); repAdd(4, '力挺被誣陷的勇者'); say('看吧！我就說不是我！老闆，謝謝你當時相信我'); }
    else if (t.i === 0) { adj('trust', -5); say('……我早就說了不是我'); }
    else if (t.i === 2) { repAdd(-6, '公開切割了被誣陷的勇者'); }
    return; }
  if (h.pendingSc) { if (S.day >= h.pendingSc.d && !S.q) { const q = h.pendingSc; h.pendingSc = null; revealScandal(q.k, q.leak, q.fake, q.ai || 0); } return; }
  if (!chance(.012 + h.stress / 4000 + (h.burn || 0) / 4000 + (S.fame > 200 ? .006 : 0))) return;
  const pool = SCANDALS.map(x => [x, Math.max(0, x.w(h))]).filter(x => x[1] > 0); if (!pool.length) return;
  let r = Math.random() * pool.reduce((a, x) => a + x[1], 0), sc = pool[0][0];
  for (const [x, w] of pool) { r -= w; if (r <= 0) { sc = x; break; } }
  const ai = S.rivals.findIndex(r => S.fame > r.fame && S.fame - r.fame < 150), fake = chance(ai >= 0 ? .35 : .04);   // v19.21（惡-6）：抹黑要對手有理由（你剛超過他們），不然很少
  const rp = npc('reporter'); if (fake && rp && rp.alive && rp.aff >= 60 && chance(.7)) { ev('good', '記者', `${rp.name}先打聽到有人要抹黑${h.name}，幫忙擋了下來`); return; }
  if (chance(.5) || S.q) { h.pendingSc = { k:sc.k, d:S.day + ri(3, 10), fake, ai:Math.max(0, ai) }; ev('warn', '風聲', fake ? `有人在打聽${h.name}最近的行蹤` : pick([youth(h) ? `有記者躲在市集攤子後面` : `有記者守在旅館外面`, `酒館裡有人在打聽${h.name}的事`, `${h.name}說最近出門老覺得有人跟著`])); }   // 爆之前的徵兆
  else revealScandal(sc.k, 0, fake, Math.max(0, ai));
}
// v17.77 醜聞時他的態度：慚愧（sorry）／喊冤（unfair）／不在乎（shrug）。看醜聞種類和個性；被誣陷一定喊冤
const SC_LEAN = { affair:[.8, 1.2, 1], drunk:[.8, 1.3, .9], fight:[.6, 1.6, .5], bribe:[1.3, .5, .6], noshow:[.9, .6, 1.4], fraud:[1.2, .8, .5] };
function scAtt(h, k, fake){ if (fake) return 'unfair';
  const l = SC_LEAN[k] || [1, 1, 1], tn = toneOf(h), w = [l[0] * (.4 + hx(h, 'H')) * (tn === 'warm' ? 1.4 : 1), l[1] * (1.4 - hx(h, 'A')) * (tn === 'blunt' ? 1.6 : 1), l[2] * (.4 + hx(h, 'X')) * (tn === 'cheer' ? 1.5 : 1) * .7];
  let r = Math.random() * (w[0] + w[1] + w[2]); for (let i = 0; i < 3; i++) { r -= w[i]; if (r <= 0) return ['sorry', 'unfair', 'shrug'][i]; } return 'sorry'; }
const SC_UNFAIR = { fight:['是對方先拉我的！', '他也有弄翻東西，報紙怎麼不寫？'], drunk:['我只是喝了兩杯，他們寫得像我拆了酒館', '桌子本來就快壞了好嗎'], affair:['就吃個糖葫蘆而已，哪裡甜蜜了？', '跟朋友見個面也要上報紙？'],
  noshow:['那天我明明跟他們說過要改期', '是他們自己沒把時間講清楚'], bribe:['那是謝禮！我只是忘了說', '商會的東西是他們自己放在門口的'], fraud:['我只是幫阿可介紹朋友，我哪知道是假貨', '我自己也買到假貨了啊'] };
function scLine(h, k, att, fake){
  if (att === 'sorry') return L('scandalAsk');
  if (att === 'shrug') return heroSay(pickS(['上新聞而已，過幾天大家就忘了', '反正有人罵就有人愛', '老闆，你看起來比我還緊張', '欸，我上報紙了耶'].concat(k === 'noshow' ? ['那個活動本來就很無聊嘛'] : [])));   // 這句是當題目問的，不會經過 say，先換成他的口氣（§I7-8）
  return pickS(['又不是我的錯！', '報紙只寫了一半……', '那些記者根本沒問過我'].concat(SC_UNFAIR[k] || [], fake ? ['我根本沒做這種事！', '這是誰編的？那天我人根本不在那裡'] : [])); }
function revealScandal(k, leak, fake, ai = 0){
  const h = H(); if (youth(h)) k = ({ drunk:'prank', affair:'crush' })[k] || k;   // v21.50 少年：酒後鬧事→玩過頭、緋聞→少年緋聞
  const sc = SCANDALS.find(x => x.k === k); if (!sc) return; if (!fake) h.misDay = S.day; S.scN = (S.scN || 0) + 1;
  const ugT = k === 'ug' ? h.ugExpT : null, si = typeof scPick === 'function' ? scPick(k) : null, st = si != null ? scStory({ k, si, ai, ugT, fake }, h) : null;   // v20.54：醜聞挑一則有經過的報導
  const rp = npc('reporter'), rpm = rp && rp.alive ? (rp.aff >= 50 ? .7 : rp.aff < 15 ? 1.25 : 1) : 1;
  const hit = Math.round(sc.fame * (1 + rkx() * .3) * (leak ? 1.8 : 1) * rpm);
  addFame(-hit); h.scandals = (h.scandals || 0) + 1; yr().sc++;
  if (k === 'affair' && h.partner) affAdd(h.partner, -25);
  if (k === 'ug') { infamyAdd(8, '檯面下的事曝光', true); h.ugExpT = null; }   // v19.21：地下相關加惡名
  if (typeof bzS === 'function') ['guild', 'noble', 'mer'].forEach(c => { try { const b = bzS(c); b.a = Math.max(0, b.a - 3); } catch (e) {} });   // 正派客戶交情小掉
  adj('mood', -Math.round(hx(h, 'H') * 10)); adj('stress', Math.round(hx(h, 'H') * 8));   // 敏感的特別受傷
  const E = ['bad', leak ? '醜聞（壓不住了）' : '醜聞', `${st ? `《勇者週報》：${st.head}` : sc.t(h)}${leak ? '。而且有人爆料你花錢壓新聞' : ''}，事務所名聲 -${hit}`];
  const lf = `爆出醜聞：${sc.n}`;
  const cost = 300 + rkx() * 300;
  const att = leak ? 'sorry' : scAtt(h, k, fake);
  const d0 = { k, si, ai, ugT, fake:fake ? 1 : 0, att, leak:leak ? 1 : 0 };
  const A = ['scandal', st ? scOpen(d0, h) : leak ? '……老闆，對不起，又上新聞了' : scLine(h, k, att, fake), [`讓${pron(h)}公開道歉`, `花 ${fmt(cost)} 金壓新聞`, '公開和他切割', '力挺到底'].concat(fake ? [`告${S.rivals[ai].n}誹謗`] : []), { hit, cost, k, head:st ? st.head : sc.t(h), leak:leak ? 1 : 0, att, fake:fake ? 1 : 0, ai, si, ugT }, 2];
  if (typeof f9Hold === 'function' && f9Hold('f9news', { e:E, a:A, l:lf })) return;   // §I4-10：報童先跑進來喊號外，演完才寫訊息、寫進生平、跳出報紙那一頁
  logLife(lf); ev(...E); ask(...A);   // v19.21：被抹黑時多一個「告誹謗」
}
function closeMission(){ clearInterval(mTimer); if (typeof itOff === 'function') itOff(); if (typeof popMark === 'function' && $('mission').classList.contains('on')) popMark();   /* v23.09（第一階段重跑：同一刻跳三樣）：小卡收掉也隔 6 秒才來下一樣 */ if (S && S.potHL) S.potHL = 0;   /* v22.51：做藥水小窗關掉，「做一瓶」的黃框跟著收 */ $('mission').classList.remove('on', 'btbg'); $('mBox').classList.remove('awbox', 'btbox', 'ckbkL'); $('mBox').style.maxHeight = ''; document.querySelectorAll('#mission .awsay').forEach(e => e.remove()); S.paused = false; mHold = 0; }
// §F4
function startMission(o){
  const h = H(); const d = danger(ratio(h, misD(o)));
  closeMission();
  const fd = feelDanger(h, misD(o));
  if (h.goal === 'health' && (fd.i === 2 && h.trust < 85 || fd.i === 1 && h.sta < 50)) { say('這種工作太傷身了，我不接'); clue('以健康為由拒絕了委託'); renderAll(); return; }
  if (fd.i === 2 && (h.trust < 30 || (h.trait === 'careful' && h.stress > 50)) && h.trait !== 'brave') {
    say('不要。我還不想死。'); adj('trust', -3); renderAll(); return;
  }
  h.act = 'mission'; h.mission = { ...o }; tmMark(h.mission); h.mission.d0 = dk(); h.actDays = o.days; if (typeof misLvEst === 'function' && misLvEst(o)) h.mission.estW = estDays(h, o); preRoll(h);   /* §F1-10 v23.07 */ h.zone = -1; h.target = null; h.fighting = false;
  h.tx = ZONES[o.z].rect[0] + 10; h.ty = ZONES[o.z].rect[1] + 10;
  S.offers = S.offers.filter(x => x.id !== o.id);
  sys(`${h.name}出發去「${o.n}」了（${misLen(h, h.mission)}）`);
  if (d.i === 2) adj('stress', 15); else if (d.i === 1) adj('stress', 6);
  renderAll();
}
function resolveMission0(){ HNOTE = null;
  { const h0 = H(), o0 = h0.mission; if (o0 && o0.res && o0.res.why === 'quit') { tmQuitDone(h0, o0); return; }
    if (o0) { if (o0.z >= 0 && o0.cell != null) cellMark(h0, o0.z, o0.cell); if (typeof mKind === 'function' && mKind(o0) === 'night') nightMark(h0); } }   // v19.34（B4-4）   // v18.52：叫回來／勇者放棄
  if (H().mission && H().mission.ag) { resolveAg(); return; }
  const h = H(), o = h.mission; h.mission = null; h.alpha = 1; if (offline) { h.x = ZONES[o.z].rect[0] + 10; h.y = ZONES[o.z].rect[1] + 10; } h.leg = null; h.tx = GX; h.ty = GY;   // v18.10：畫面上勇者原地收工往回走（原本瞬間移到區域左上角）
  const r = ratio(h, misD(o)) * compMul(o.comp), d = danger(r);
  const p = Math.min(.99, winP(r) + (typeof entrustP === 'function' ? entrustP(h) : 0));   // v17.103：託付 +5%
  if (winOf(o, p)) { o.won = 1; compAfter(o, true, d.i); yr().mis++; zgMis(o); gvPaid(o);   /* §F3-發 跟發委託的人加交情（原本每件都給公會櫃台 +1） */
    if (o.boss || o.boss2 || o.rv) { if (typeof vaultAdd === 'function') vaultAdd('medal', true); giveChest(h, 2, 6, `打倒魔王後`); giveChest(h, 2, 6, `打倒魔王後`); gainKey(3, '打倒魔王'); }   // v18.6：寶箱、鑰匙
    else qPay(h, o);   // §E1-7：附的寶箱貼出來就寫明了（方絢 1/2）；完成委託不再另外給素材和一成初階卷軸
    const mine = o.reward ? earn(o.reward, srcOf(o), misPay(o)) : 0; gainExp(ZONES[o.z].exp * 8 * ((o.xD || o.D) / cellD0(o.z, cellOf(o.z))) * EXP_X);   /* 方絢 12/23：跟平常的建議戰力比（原本除到魔物大潮、壞天氣變高的數字，經驗反而變少） */
    addFame(o.boss ? 80 : o.rescue ? 15 : [3, 8, 20][d.i]);
    adj('mood', 15 + dw(h, 'status') * 10); adj('trust', d.i === 2 ? 10 : 4); adj('stress', d.i === 2 ? 8 : 0); wishHook('mission');
    if ((o.boss || o.boss2 || o.rv) && typeof dropGear === 'function') dropGear(h, o.boss2 ? 6 : 2, 1);   // v19.6：魔王一定掉一件
    if (o.boss2) { S.boss2Done = 1; addFame(300); findTreasure(10); remember('boss2'); ev('good', '傳說', `${h.name}打倒了${BOSS2.n}！全國都在傳頌${pron(h)}的名字`); logLife(`打倒${BOSS2.n}，成為傳說`); say('……結束了。老闆，我們做到了'); }
    else if (o.rescue) { rescued(npc(o.rescue), true); }
    else if (o.favor) { favorDone(o, true); S.thank = { id:o.favor, day:dk() }; }
    else if (o.rv) { h.bossKill++; const n = S.rv ? S.rv.n : (S.rvN || 0) + 1; S.rv = null; S.rvEnd = S.day;   /* v22.01：魔王的事結束 6 個月內不出半夜闖村 */ S.rvN = n; S.rvNext = S.day + ri(96, 120); addFame(100 + n * 30); findTreasure(Math.min(6, 2 + n)); remember('boss');
      ev('good', '魔王再臨', `${h.name}打倒了第 ${n} 次復活的${BOSS.n}！村子又平安了`); logLife(`打倒第 ${n} 次復活的${BOSS.n}`); say('牠還會再回來吧……下次我也會在這裡等牠'); }
    else if (o.boss) { setTimeout(keepBig, 12000); if (!S.big6b && typeof bigQueue === 'function') { S.big6b = 1; bigQueue(6, { force:1, flags:['魔王'], v:{ 精英怪:BOSS.n } }); } h.bossKill++; if (!S.bossDone) { ev('good', '里程碑', '你的事務所培養出了屠王勇者！可以挑戰「王都經紀公司」了'); rkUp(() => { S.bossDone = 1; }); } remember('boss'); findTreasure(9); ev('good', '傳說', `${h.name}打倒了${BOSS.n}！整個村子都在歡呼`); logLife(`打倒${BOSS.n}`); gladSay('老闆！！我做到了！！'); if (h.wish && h.wish.k === 'boss') h.wish.p = 1; }
    else { if (typeof misThanks === 'function') setTimeout(() => misThanks(o), 0);   /* v22.83：委託人道謝（排在完成那行後面） */ ev('good', '委託完成', `「${o.n}」完成，報酬 ${typeof rmRw === 'function' ? rmRw(o, `${fmt(misPay(o))} 金`) : `${fmt(misPay(o))} 金`}`);   /* §G2-薪 v22.84（開發者 12/20「說明太繁瑣」）：只寫完成和報酬；加成、薪酬在出發前卡點報酬看、月結卡看 */ say(d.i === 2 ? L('agWinHard') : L('missionWin')); }
    if (d.i === 2 && !o.boss) logLife(`完成九死一生的委託「${o.n}」`);
    setAct(restAfter(h) ? 'rest' : 'idle');   // v17.20
  } else {
    const pr = o.comp && npc(o.comp) && npc(o.comp).role === 'priest';
    const gvP = gvPre(o); compAfter(o, false, d.i);
    const R0 = o.res, nd = R0 ? R0.nd : chance([.03, .12, .35][d.i] * (o.comp ? .6 : 1));   // v18：照真的打的結果
    const isResc = !!o.rescue || (typeof scnType === 'function' && scnType(o) === 'rescue');
    if (isResc && o.saved == null) o.saved = chance(.5);
    if (isResc && o.saved) {   // v18.32 開發者：有路過的人幫忙救走：人活著，勇者有點洩氣
      evtAdd('幸好有路過的冒險者把人救走了'); adj('mood', -6 * loseMood(h)); adj('stress', 5); if (!offline) say(pickS(['……還好有人路過', '被別人搶先救走了，我在幹嘛……']));
    } else if (isResc) {
      if (o.rescue) npcDies(npc(o.rescue), `沒能被救出來`);
    }
    if (isResc && !o.saved) {   // v18.32 開發者：沒救成功人會死，勇者沮喪、壓力大
      if (!o.rescue) evtAdd(`人質沒能活下來，${h.name}很自責`, 1);
      adj('mood', -15); adj('stress', 15); whyMis(0, 30); logLife(`沒能救出「${o.n}」的人質`); if (!offline) say(pickS(['……是我太弱了', '如果我再強一點，那個人就不會死了', '我救不了他……']));
    }
    if (o.favor) favorDone(o, false, 1);
    gvFail(o, 'lose', gvP, isResc, 1);   // §F3-發 打輸扣發的人的交情（有人沒救回來的只寫紀錄）
    if (nd) nearDeath(`執行「${o.n}」時失手`, o.z);
    else if (R0 && !R0.light && !R0.heavy) { evtEv('warn', '委託失敗', `「${o.n}」沒打完：${typeof failWhy === 'function' ? failWhy(h, o) : ''}，${h.name}先撤回來了`); adj('trust', -2); adj('mood', -8 * loseMood(h)); setAct('rest'); }
    else { pdHurt(R0 && R0.pt, () => injure(!pr && (R0 ? R0.heavy : chance(.4 + d.i * .2)) ? 'heavy' : 'light', `「${o.n}」失敗`)); adj('trust', -4); }
    evtEnd(`「${o.n}」失敗`);
  }
}

// ================= 每天結束 =================　§A1
// §A1
function dayEnd(){
  const h = H(); sorryTick(h); whyLog(h);   /* §B5-3-1：從這週開始記是什麼事影響他的心情 */
  if (h.act === 'dying') return;
  if (typeof otDayEnd === 'function') otDayEnd(h);   // §夜-3：換週時還沒收工的（關掉遊戲、重新整理），照設的時間把代價算完
  const was = twWas(h) /* §K4-1a */, ME = monEnd();   // v21.28：ME＝這一輪是這個月的最後一週。體力、壓力、心情、倦怠每週算；房租、開銷、薪水、每月事件、年紀只在月底算
  // 體力、壓力、心情
  // v17.94：體力改成照時數每小時加減（map.js `staRate`），這裡只算壓力、心情
  const eH = h.earlyD === dk() && h.vilHm !== dk(), outW = typeof outWk === 'function' && outWk(h);   /* outW：§夜-3d 出村打滿 4 小時，算有工作的一週 */   /* §夜-3a：做完委託順便多打的，照做委託的那天算，不當成打了一整天怪 */
  if (!eH && (was === 'hunt' || was === 'home')) { const r = h.zone >= 0 ? ratio(h, zD(h.zone)) : 1.2; adj('stress', 3 + Math.max(0, 1 - r) * 25); adj('mood', h.huntKills > 6 ? 4 : h.huntKills < 2 ? -6 : 0); }
  const fw = !!h.wkFaint && (was === 'rest' || was === 'bed');   // v21.63：這週是累倒才躺下的，不是休假——照有工作的一週算（倦怠 +8、疲勞 +1、壓力不減）
  if (!fw && (was === 'rest' || was === 'bed' || was === 'slack' || was === 'strike')) { adj('stress', -12); if (was === 'rest' && h.whyMw !== dk()) whyAdd('rest', 12);   /* 這週出過委託、回來才躺的不算休假 */ }
  if (was === 'train') { if (!twPay(h, 0)) { const v = twV0(h); if (!offline) sys(`${h.name}練了一整週，經驗 +${fmt(Math.round(v * expMul(h)))}`); gainExp(v); } adj('stress', 4); }   // §K4-1a：照顧頁的特訓傍晚就給了，不給第二次   // v21.28：訓練一週的經驗（暫定原本一個月的一半）
  if (was === 'side') { const g = Math.round(ri(40, 120) * (1 + h.lv / 8) * WK_Y * 2); h.wallet += g; if (typeof wlAdd === 'function') wlAdd(h, 'side', g, '自己接的'); adj('mood', 3); ev('warn', '外快', `${h.name}自己接案賺了 ${g} 金，沒有經過你，錢放進他自己的錢包`); }   // §G2 v22.84（Duet 五局第 3 局：接外快一整週紀錄上看不到）：每次接完都記一筆（原本三成才記），寫明錢去哪
  // 倦怠：v21.30（開發者 12/11「過勞依照體力值決定」、依推薦）看這一週體力最低掉到多少，不再看連續工作幾週。數字暫定：
  // 有工作的週：最低還有 75 以上 −3（排得剛好）、55～75 不動、55 以下 +4、這週累倒過 +8；壓力很高再 +3；這週硬撐過（pushMark）再 +6。休假那週 −9，其他沒工作的週 −5（照舊）
  // v21.34：線從 50／25 收緊到 75／55（兩批快跑數據：硬排時約 8% 的週最低點在 55 以下，放著不管約 1%）
  const working = fw || outW || !(eH && ['hunt', 'home'].includes(was)) && ['hunt', 'home', 'mission', 'train', 'side'].includes(was);
  h.workStreak = working ? (h.workStreak || 0) + 1 : 0;
  restNag(h); const b0 = h.burn || 0;
  const low = h.staMin != null ? Math.min(h.staMin, h.sta) : h.sta, fainted = !!h.wkFaint; h.staLow = fainted ? 0 : low; h.staMin = null; h.wkFaint = 0;   // staLow＝剛過完這一週的最低體力（談條件、出事原因那句也看它）
  if (h.farmWk) { h.farmWk = 0; if (offline && was === 'rest') { h.wallet = (h.wallet || 0) + FARM_WAGE; if (typeof wlAdd === 'function') wlAdd(h, 'farm', FARM_WAGE, '種田'); S.farmN = (S.farmN || 0) + 1; S.cropN = (S.cropN || 0) + FARM_CROP; S.cropK = farmKey(); h.mats = h.mats || {}; h.mats[S.cropK] = (h.mats[S.cropK] || 0) + FARM_CROP;   /* 放進他的包包，隔天早上照平常收進倉庫（lootDay） */ h.wkFarm = 1; } }
  { const f0 = h.fat || 0, off = !fw && !outW && ['rest', 'bed', 'slack', 'strike', 'gone', 'private', 'visit'].includes(was);   // v21.35 累積疲勞：休假、養傷的一週 −4；有工作（或這週體力有明顯花掉）的一週 +1
    h.fat = clamp(f0 + (off ? -FAT_REST : offline ? 0 : working || low < 92 ? 1 : 0), 0, FAT_MAX);   // v21.36（開發者 12/11「改完」，照推薦甲）：離線是他自己安排、不是你逼的，離線那幾週疲勞不累積
    if (f0 < 8 && h.fat >= 8) { ev('warn', '疲勞', `${h.name}已經很久沒有好好休假，睡一覺也補不回來了`); if (!offline) say(pickS(['最近怎麼睡都睡不飽……', '老闆，我好像很久沒放假了'])); } }
  const pushed = h.wkPush ? 1 : 0; h.wkPush = 0; h.wkPushed = pushed;   // wkPushed＝剛過完這一週有沒有硬撐（後台記錄用）
  h.burn = clamp(b0 + (working ? (fainted ? 8 : low < 55 ? 4 : low < 75 ? 0 : -3) + (h.stress > 70 ? 3 : 0) + pushed * BURN_PUSH : -(was === 'rest' ? 9 : 5)), 0, 100);
  if (offline && h.burn > b0) h.burn = b0;   // v21.36：離線那幾週倦怠不漲（會降）。第六輪試跑：離線打怪每週體力最低約 20，倦怠 68 → 81
  if (b0 < 70 && h.burn >= 70) { ev('warn', '倦怠', `${h.name}開始對工作感到麻木`); if (!offline) say(pickS(['打怪、領錢、睡覺……這樣到底有什麼意義', '我好像什麼都提不起勁了'])); }
  // 一生的統計（結局的遺憾檢定用）
  h.st.days++; if (working) h.st.work++; h.st.moodSum += h.mood;
  { const y = yr(); y.mood += h.mood; y.burn += h.burn || 0; y.n++; }
  // 等房＋ETF：閒錢放 ETF；精緻窮：被抽太多會不爽
  if (ME && h.goal === 'etf' && h.wallet > 100) h.wallet *= 1.003;
  if (ME && h.goal === 'seiko' && S.cut > 25) adj('trust', -.3);
  // v18.44：晚上不再補滿血（照時間慢慢回，loot.js hpMpTick）
  if (was === 'rest' && h.restStreak >= 3) adj('mood', 4);
  if (h.sta < 20) adj('mood', -4);
  if (h.stress > 70) adj('mood', -4);
  // 生活費
  if (ME) payDay(h);   // §G2-薪 v22.84：月結先發勇者薪酬，再收房租、扣開銷（檢查員：原本先收房租，錢包空的會被當成付不出房租）
  if (ME && typeof rentPay === 'function') rentPay(h); if (ME && typeof allowTick === 'function') allowTick(h); if (ME && typeof hcTick === 'function') hcTick(h); if (ME && typeof bpMonth === 'function') bpMonth(h); /* §B4-大 酒館分紅 */ /* §錢-6 每月家裡開銷：領完薪酬、付完房租才扣 */ if (typeof ydWeek === 'function') ydWeek(h);   // v21.21（錢-2 ④）：每天的生活費改成每月付房租，住處能挑
  // §G4 錢-3 v22.84：借他的錢改成月結時從勇者薪酬扣（payDay），不再每天從錢包拿
  // 健康
  { const hr = hasP(h, 'side') ? .5 : 1; if (h.bedDays > 0 || was === 'rest') h.health = clamp(h.health + 4 * hr, 0, 100); else h.health = clamp(h.health + hr, 0, 100); }
  if (ME && careerK(h) > .85) h.health = clamp(h.health - .3, 0, 100);
  if (h.health <= 0 && !offline) { die('積勞成疾，病倒後再也沒有起來', 'dead'); return; }
  // 回村
  if ((was === 'hunt' || was === 'home') && !(h.allDay && h.allDay.d === dk() + 1 && h.act === 'hunt') /* §夜-3-5：24 小時不休息撐過整晚，人留在原地（ot.js otDayEnd、allMorning） */) { goHome(); h.x = GX; h.y = GY; h.act = 'idle'; }
  if (was === 'post') { h.act = 'idle'; h.zone = -1; h.tx = h.x; h.ty = h.y; h.postWake = dk() + 1; }   // v19.18：住據點的早上從據點出發
  // 勇者自己花錢
  if (was !== 'visit' && !h.jl) { heroShop(); if (typeof campBuy === 'function') campBuy(h); }   // §I2-5c（方絢 12/23「修」）：人在老家那幾週不逛街、不強化、不送禮、不完成心願，回來再做   // v21.05（野-5）：存夠了自己買帳篷
  if (ME && typeof bigQueue === 'function') {   // v19.2：大事對話的時機
    if (h.stress >= 85) bigQueue(3, { cd:12 });
    if (h.act === 'visit' || h.jl) h.awayLast = S.day;   // v20.99（12/8 試跑：回老家兩個月一回來就說很久沒陪）：他不在村子的日子不算
    { const last = Math.max(h.born, h.awayLast ?? -99, ...Object.values(h.talked || {}).map(Number).filter(x => !isNaN(x)));
      if (!h.l12 || h.l12.d !== last) h.l12 = { d:last, k:h.kills || 0, lv:h.lv, b:Object.values(S.bz || {}).reduce((a, b) => a + (b.v || 0), 0), ok:S.day - last <= 1 ? 1 : 0 };   // v22.59：記下上次一起之後的起點（你出門幾次、他打了幾隻、升了幾級），很久沒陪他那段照這個講；舊存檔中途才記的不算（ok:0）
      if (S.day - last >= 8) bigQueue(12, { cd:12 }); }
    stgDue(h);   // v21.54：記住他現在是哪個人生階段（新來的、舊存檔第一次記）
    if (careerK(h) >= .8 && h.big28 !== 1 && !offline && S.day - (h.stgAt ?? -99) >= 3 && !(stgDue(h) && careerK(h) < .88)) { h.big28 = 1; bigQueue(28, stgEcho(h)); }   // v21.28：「覺得自己老了」改看年資走到八成
    { const tz = topZ(); if (h.big8z == null) h.big8z = tz; else if (tz > h.big8z) { h.big8z = tz; zoneBig(h, tz); } }   // v19.15：下一區開了
    { const rv = typeof npc === 'function' && npc('rival'); if (rv && rv.alive && h.lv >= 8 && chance(.03)) bigQueue(24, { cd:36, v:{ 勁敵:rv.name } }); } }   // v19.15：勁敵
  if (ME && typeof promiseTick === 'function') try { promiseTick(); } catch (e) { console.error(e); }
  if (ME) keepTick();
  if (typeof procTick === 'function') procTick();
  // 年紀（月底才長；畫面上不寫幾歲，程式裡照樣記）
  if (h.child && h.child.born == null) h.child.born = S.day;   /* v21.49：舊存檔的孩子沒有記生日，從現在算 */
  if (ME) { h.age = (h.age0 ?? START_AGE) + LIFE_K * (S.day + 1 - h.born) / 12;   /* v21.49：人生時鐘 */
    if ((S.day + 1 - h.born) % 12 === 0) { if (!(typeof f9Hold === 'function' && f9Hold('f9bday', { t:`${h.name}過生日了` }))) sysSee(`${h.name}過生日了`);   /* §I4-10：先演端蛋糕，演完才寫 */ adj('mood', 5); h.stab = Math.min(.3, (h.stab || 0) + .015); if (h.age < 41 && h.hex) { h.hex.C = Math.min(95, h.hex.C + 1); h.hex.O = Math.max(5, h.hex.O - 1);   /* v19.34（B4-4）：年紀大更自律、更保守 */ } }
    if (typeof retireTick === 'function' && retireTick(h)) return; }   // v21.28（清單 94～97）：退休改看「預計年資」，不再看 40、45、55 歲
  // 心願
  if (ME && was !== 'visit') wishTick();   // §I2-5c：人在老家，心願先不算實現、也不算落空，回來那個月再看
  // 休息室、伴侶、酒館
  if ((was === 'rest' || was === 'bed') && S.office.lounge) adj('stress', -4 * facEf('lounge'));
  if (h.partner) { adj('stress', -2); affAdd(h.partner, .5); }
  if (was === 'drink') { affAdd('tao', 3); const tao = npc('tao'); if (tao && tao.alive && tao.grumpy && !offline && chance(.5)) { adj('mood', -3 - hx(h, 'E') * 4); ev('warn', '臭臉', `小莎今天心情很差，${h.name}被唸了幾句`); } }
  // 村民每天的心情：情緒性高的人比較常擺臭臉
  S.npcs.forEach(n => { n.grumpy = n.alive && chance(.06 + hx(n, 'E') * .12); });
  // 喜事：孩子出生
  if (ME && h.married && !h.child && h.kidWish !== 'no' && !h.capBaby && S.day - h.married > 10 && chance(h.readyKid ? .2 : h.kidWish === 'want' ? 0 : h.wallet > 500 ? .04 : .02)) {
    if (!offline && typeof cbFar === 'function' && cbOpen() && cbFar(h)) h.capBaby = 1; else kidBorn(h);   // §A2-5-1 丙：人在王都就先由信差跑來報，到家才演
  }
  // 事務所開銷與周轉
  if (ME) { const u = offline ? Math.min(upkeep(), Math.max(0, S.gold)) : upkeep(); S.gold -= u; finAdd('upkeep', -u); S.upkL = { d:S.day, z:upkZ(), n:zgUpk(upkZ()) };   /* §G3：月結卡那行寫（礦坑 +500） */ if (typeof cbRent === 'function') cbRent();   /* §A2-5-1：王都分部房租 */ }
  if (ME && typeof wagePay === 'function') wagePay();   // 採集工薪水
  if (ME) healTick();   // §D4-4：最後才還神官
  if (ME && typeof DKR !== 'undefined') DKR.month(h);   // §G2-缺 沒錢的第幾個月：先記著，月結卡看完才演
  // 口碑：勇者累不累，大家都看在眼裡
  if (ME) { repAdd(h.burn > 70 ? -.25 : h.burn < 35 ? .08 : 0, h.burn > 70 ? '勇者長期過勞' : '勇者被照顧得很好', true);
    repCold(h); repBandTick(h); }
  // 事務所任務：逾期與刷新
  if (offline && ME) { S.queue.forEach(it => { if (it.until && isFight(it)) it.until++; }); const m = h.offMis; if (m && m.o && m.o.until) m.o.until++; }   // v21.32（清單 120）：放著等你的打怪委託，離線時期限跟著往後延，不會在你不在的時候過期
  const exp = ME ? S.queue.filter(it => it.until && S.day >= it.until && !it.myDuel /* §B4-3-戰：戰帖跟著心願收（wishTick），不寫「委託方很不滿」 */ && !(typeof CKB !== 'undefined' && CKB.noJob(it)) /* 公會在找他，先留在村子：不算你逾期 */) : [];
  exp.filter(it => it.ug).forEach(ugSkipped);   // v17.99：排了卻沒做的檯面下的案子也算放鴿子
  if (exp.length) { exp.forEach(it => addFame(-Math.round((it.fame || 0) * .3))); if (!offline) ev('warn', '逾期', `${exp.map(it => `「${it.n}」`).join('、')}過了期限沒做，委託方很不滿`); S.queue = S.queue.filter(it => !exp.includes(it)); }
  if (ME) { S.agTasks.filter(it => it.ug && S.day >= it.until).forEach(ugSkipped);   // v17.99：檯面下的案子放著不接 → 地下商會越來越不耐煩
    S.agTasks = S.agTasks.filter(it => S.day < it.until);
    if (!(typeof t1Safe === 'function' && t1Safe())) scandalTick();   // v22.58：新手第一個月不擲醜聞
    crisisTick(); }
  // 社會比較：同期勇者的近況
  if (ME && !offline && S.day >= (h.cmpDay || 20) && npc('rival')) { h.cmpDay = S.day + ri(20, 35); compareRival(); }
  // 對手事務所
  if (ME) S.rivals.forEach((r, i) => { r.fame += rand(.5, 1.3) * (i ? 1.15 : 1) * (3.5 + Math.min(curY(), 12) * .55) * (1 + (S.gen - 1) * .1); });   // v17.20：對手和認真玩的主角差不多快（第 1 年約 45／年，第 10 年約 100／年）
  // 日常相處：沒有伴侶時，和最合得來的人慢慢變熟
  if (ME && !h.partner && !famNoLove(h) && !busyAway(h)) { const v = S.npcs.filter(n => dateable(n)).sort((a, b) => compat(h, b) - compat(h, a))[0]; if (v) affAdd(v.id, .5); }
  if (h.visitDue && S.day >= h.visitDue) { h.visitDue = 0; if (!offline && h.bedDays > 0) friendVisit(); }
  // 舊傷：5 年（60 個月）沒再受重傷就會好
  if (hasP(h, 'scar') && !hasP(h, 'lame') && S.day - (h.lastHeavy ?? h.born) >= 60) {
    h.perks = h.perks.filter(x => x !== 'scar'); adj('mood', 10);
    ev('good', '痊癒', `${h.name}的舊傷終於完全好了`); logLife('舊傷痊癒'); if (!offline) say('老闆，我的舊傷好像完全好了！');
  }
  // v8：村民也在過自己的日子
  try { sickWk(); } catch (e) { console.error(e); }
  if (ME) { npcLifeTick();
    viceTick(); }
  if (h.newMainUntil > S.day) adj('stress', 3);
  // 人際與兩難
  if (ME && !offline && !S.q && !retWait() /* 退休那題還在排：不再擲別的大事 */ && !(S.f4P || []).length /* 流行病等一下就要問了 */ && !S.plgAsk && !(typeof t1Safe === 'function' && t1Safe())) socialTick();   // v22.58：新手第一個月不擲人際兩難
  // 偶發好壞事
  if (ME && !h.jl && !(offline && was === 'visit') /* §I2-5c：人在老家，不會在村子裡撿錢包、跟村民聊天 */ && chance(.22) && !(typeof t1Safe === 'function' && t1Safe())) randomEvent();   // v22.58：新手第一個月不擲偶發好壞事
  // 委託
  if (S.day - S.offerDay >= 5) refreshOffers(); else if (typeof matReqRefresh === 'function' && S.day - (S.mreqDay ?? S.offerDay) >= MREQ_GAP) { matReqRefresh(); try { if ((S.mreq || []).length) { $('dQuest').classList.add('on'); if (!offline) ev('good', '委託', '有人來收素材了，去委託看看'); } } catch (e) {} }   /* §F3-素（方絢 12/29「好 改」「一起改」）：素材委託每 3 個月出一次，上一批到期新的就接上 */   // v19.9：情報站不再多委託
  // 太安逸也會出事：一直很舒服，會開始無聊、想冒險
  if (ME) { if (h.mood > 85 && h.stress < 12) h.comfort = (h.comfort || 0) + 1; else h.comfort = Math.max(0, (h.comfort || 0) - 2); }
  if (ME && h.comfort >= 25 && !offline) { h.comfort = 0; adj('mood', -12);
    ev('warn', '太安逸', `${h.name}覺得每天都一樣，開始坐立不安`); say(pickS(['每天都一樣……好無聊', '我是不是該去更危險的地方試試', '當勇者不就是要冒險嗎']));
    if (!h.wish) { const z = Math.min(topZ(), bestSafeZone() + 1); h.wish = { k:'zone', z, t:10, p:0, n:`想去${ZONES[z].n}冒險，打 10 隻怪`, until:S.day + 18 }; } }
  // v9：武鬥大會、年度大賞、對手事務所
  if (ME) { const yEnd = S.day % 12 === 11 && typeof yearSnap === 'function' ? yearSnap(h) : null;   // v21.28：年終（第 12 個月第 4 週結束）
    dutyTick(); seasonTick(); rivalTick(); mapTick();
    finClose(); if (S.day % 12 === 11) repFlush();
    if (yEnd && H() === h) try { yearEnd(h, yEnd); } catch (e) { console.error(e); } }
  // 勇者替自己安排明天
  heroPlan();   // v18.36：離線也會自己排（原本只有開著遊戲時）
  // 隨機閒聊
  if (!offline && chance(.25) && !S.q) chatter();
  h.drankYesterday = !youth(h) && (was === 'drink' || !!h.drankTonight);   /* v21.51 少年不宿醉 */ h.drankTonight = 0;
  h.carefulNext = 0; h.ownToday = 0; h.earnToday = 0; h.cutToday = 0;
  S.coach = S.coachUntil > S.day + 1;
  // 問題過期
  if (ME && S.q && S.day + 1 > S.q.until && offline && !(typeof NO_AUTO !== 'undefined' && NO_AUTO.has(S.q.key))) answer(-1); if (ME && offline) mtOld();   // v17.58：開著遊戲時改成限時 15 秒（map.js qTick），只有離線補跑時才照天數過期
}
// ================= v8：配角的人生 =================　§A4 §A1-3
// 有職位的人過世或退休後，會有人接手（同一個 id，功能不中斷）
const SUCC = {
  tao:{ t:'酒館老闆', n:[['阿德', 'm'], ['小梅', 'f'], ['小珊', 'f'], ['老胖', 'm'], ['小蘭', 'f']], ret:99, age:[30, 42], pw:.1 },
  chen:{ t:'鐵匠', n:[['阿克', 'm'], ['阿柏', 'm'], ['小潔', 'f'], ['阿格', 'm'], ['火花', 'f']], ret:99, age:[26, 36], pw:.25 },
  guild:{ t:'公會櫃台', n:[['小婕', 'f'], ['阿凱', 'm'], ['小妮', 'f'], ['小婭', 'f'], ['阿維', 'm']], ret:55, age:[21, 27], pw:0 },
  priest:{ t:'神殿祭司', n:[['約祭司', 'm'], ['莉祭司', 'f'], ['安祭司', 'm'], ['瑪祭司', 'f'], ['保祭司', 'm']], ret:75, age:[35, 48], pw:.2 },
  mayor:{ t:'村長', n:[['老羅', 'm'], ['老珍', 'f'], ['老漢', 'm'], ['老迪', 'm'], ['老茱', 'f']], ret:76, age:[48, 60], pw:0 },
  reporter:{ t:'《勇者週報》記者', n:[['小葳', 'f'], ['阿路', 'm'], ['小瑪', 'f'], ['阿奇', 'm'], ['小曦', 'f']], ret:60, age:[23, 30], pw:.05 },
  gmaster:{ t:'公會長', n:[['老恩', 'm'], ['老梅', 'f'], ['老路', 'm'], ['老班', 'm'], ['老艾', 'f']], ret:80, age:[48, 58], pw:0 },   // §F3-發-長
  merboss:{ t:'商會會長', n:[['小金', 'm'], ['阿金', 'm'], ['金寶', 'm'], ['金鈴', 'f'], ['金松', 'm']], ret:76, age:[30, 42], pw:0 },   // §F3-發-金：都是金家的人，故事裡一樣叫金老闆
  merc:{ t:'傭兵', n:[['黑狼', 'm'], ['紅刃', 'f'], ['老疤', 'm'], ['獨眼', 'm'], ['銀狐', 'f']], ret:55, age:[26, 34], pw:.4 },
  rival:{ t:'金獅事務所的勇者', n:[['阿雷', 'm'], ['阿凱', 'm'], ['阿亞', 'm'], ['小蒂', 'f']], ret:60, age:[18, 21], pw:0 },   // v21.49：人生時鐘，對手的勇者也做八年左右（原本 42）
  rival2:{ t:'銀月經紀社的勇者', n:[['小希', 'f'], ['小露', 'f'], ['小娜', 'f'], ['阿修', 'm']], ret:60, age:[18, 21], pw:.35 },
};
function succeed(n, why, aff0){   // v21.56：aff0＝跟舊的人的交情，40 以上帶三成過去
  const c = SUCC[n.id], used = [...liveNames()];   // v22.02：只避開還活著的人（過世、搬走的名字可以再用）
  const oid = n.id + '_' + S.day; S.npcs.push({ ...n, id:oid, seed:n.seed ?? n.id, mate:null, dieAt:n.alive && BYE_RET[n.id] ? S.day + ri(10, 20) : undefined, gone:n.alive ? 'retired' : n.gone, alive:false });   // 原本的人留在名單上
  S.npcs.forEach(x => { if (x.mate === n.id) x.mate = null; }); famMove(n.id, oid);   // §B7 家人紀錄跟著本人，不跟著位子
  const q = c.n.filter(x => !used.includes(x[0])), [nm, sx] = q.length ? pick(q) : pick(c.n);
  Object.keys(n).forEach(k => { if (k !== 'id') delete n[k]; });
  Object.assign(n, mkNpc({ title:c.t, name:nm, sex:sx, role:n.id === 'tao' ? 'tavern' : n.id === 'chen' ? 'smith' : n.id, age:ri(c.age[0], c.age[1]), pw:c.pw }, n.id === 'rival' ? 0 : aff0 >= 40 ? Math.round(aff0 * .3) + ri(3, 8) : ri(5, 15))); if (aff0 != null) n.byeOld = oid;
  news('', `${why}，現在由${nm}接手`, true);
}
const SHOPS = ['甜點店', '雜貨鋪', '藥草茶館', '麵攤', '二手武器行', '小旅社'];
function news(kind, t, loud){ S.news = S.news || []; S.news.push({ d:S.day, t }); if (S.news.length > 30) S.news.shift(); if (loud && !offline) ev(kind, '村子', t); }
const thp = n => '他';   // v18.19：統一用「他」
const yr = () => S.yr || (S.yr = { f0:S.fame, r0:S.rivals.map(r => r.fame), mis:0, ag:0, show:0, hurt:0, mood:0, burn:0, n:0, sc:0, tour:-1 });
// v21.47（開發者 12/12「之前的天，是現在的週」）：村民生病、受傷的長度照週算，每週看一次好了沒
function sickWk(){ (S.npcs || []).forEach(n => { if (!n.alive || !n.sick || dk() < n.sick) return; n.sick = 0;
  if (n.age >= 60 && n.role !== 'elder' && !BYE_RET[n.id] && !n.cured && funeralOk() && chance(.12) && !offline) npcDies(n, '病逝了'); else if (n.aff >= 35) news('good', `${n.name}的病好了`);
  n.cured = 0; }); }
const elderIll = () => (S.npcs || []).some(n => n.role === 'elder' && n.alive && n.ill);   // 前代正病重（最後一面）：別人先不走
function npcLifeTick(){
  const h = H(), al = S.npcs.filter(n => n.alive);
  al.forEach(n => { n.age = (n.age || 30) + LIFE_K / 12; });   // v21.49：人生時鐘，村民跟勇者同一個速度變老
  // 人生里程碑
  al.forEach(n => {
    if (n.id === 'fan' && n.age >= 16 && !n.grown) { n.grown = 1; n.title = '見習冒險者'; n.pw = .15; news('good', `${n.name}長大了，說要跟${h.name}一樣當冒險者`, true); }
    if (n.id === 'fan' && n.age >= 20 && n.pw < .3) n.pw = .3;
    if (n.role === 'elder') n.pw = clamp(.5 - (n.age - 40) * .012, .12, .5);
  });
  // 世代交替
  Object.keys(SUCC).forEach(id => { const n = npc(id); if (!n) return;
    if (!n.alive && !n.gone && S.day - (n.diedAt ?? S.day) >= 6) succeed(n, `${SUCC[id].t}的位子空了好一陣子`);
    else if (n.alive && !BYE_RET[id] && n.age >= SUCC[id].ret && n.id !== h.partner) succeed(n, `${n.title}${n.name}${['rival', 'rival2'].includes(id) ? '引退了' : '退休了'}`); });
  byeMonth(h);   // v21.56：熟面孔先來道別才退休；退下來一陣子才過世（js/bye.js）
  { const f = npc('fan'); if (f && f.alive && f.age >= 24) { f.id = 'fan_' + S.day; f.role = 'villager'; f.title = '冒險者'; f.pw = .3;
      S.npcs.push(mkNpc({ id:'fan', title:'崇拜勇者的小孩', name:freeName(), sex:chance(.5) ? 'm' : 'f', role:'fan', age:ri(8, 11), pw:0 }, ri(10, 25)));
      news('good', `${f.name}長大自立了；村裡又出現一個天天跟在勇者後面的小孩`, true); } }
  al.forEach(a => { if (a.kids && a.kidsAt != null && !a.kidGrown && S.day - a.kidsAt >= Math.round(200 / LIFE_K) && a.id < (a.mate || 'zz')) { a.kidGrown = 1; const kb = a.kidBack || (S.npcs.find(x => x.id === a.mate) || {}).kidBack, sx = kb ? kb.sex : chance(.5) ? 'm' : 'f'; delete a.kidBack;
    S.npcs.push(mkNpc({ id:'k' + S.day, title:`${a.name}家的孩子`, name:kb ? kb.name : freeName(), sex:sx, role:'villager', age:18, pw:.1 }, ri(10, 25))); news('good', `${a.name}家的孩子長大了`, true); } });
  // 借錢的人來還錢（或不還）
  al.forEach(n => { if (!n.owe || S.day < n.owe.due) return;
    if (chance(.45 + hx(n, 'H') * .5)) { h.wallet += Math.round(n.owe.g * 1.1); affAdd(n.id, 6); news('good', `${n.name}把借的 ${n.owe.g} 金還給${h.name}，還多包了一點`, true); }
    else { n.aff = clamp(n.aff - 12, 0, 100); adj('mood', -6); news('warn', `${n.name}一直沒還錢，見到${h.name}就躲`, true); if (!offline) say(pickS([`${n.name}的錢……大概要不回來了`, '算了，就當作送他吧'])); }
    n.owe = null; });
  // 生病
  al.forEach(n => {
    if (!n.alive) return;
    if (n.sick) return;   /* v21.47：病好了改成每週看（sickWk），這裡只看要不要生病 */
    if (!n.sick && chance(.0025 + Math.max(0, n.age - 50) * .0005)) {
      const pr = npc('priest'), prOk = pr && pr.alive && n.id !== 'priest';
      n.sick = dk() + ri(3, 8) - (prOk ? 1 : 0);
      if (n.aff >= 25) news('warn', `${n.title}${n.name}生病了`, n.aff >= 35);
      if (n.aff >= 50 && !offline && !S.q && !busyAway(h) && n.id !== h.partner) ask('visitNpc', `${n.name}生病了……我想去看看${thp(n)}`, ['去吧，帶點水果（50）', prOk ? '請茵祭司去看看（200）' : '請醫生去看看（200）', '現在沒空'], { id:n.id }, 2);
    }
  });
  // 壽命
  if (!offline && funeralOk()) { const go = al.filter(n => n.alive && n.role !== 'elder' && !BYE_RET[n.id] /* v21.56：先退休、之後才過世 */ && n.age >= 68 && chance(.0025 * (n.age - 66))).sort((a, b) => b.age - a.age)[0]; if (go) npcDies(go, '壽終正寢'); }   // v21.54：同一個月好幾位都到了，只走年紀最大的那位   // v21.49：前代有自己的「最後一面」，不走這條
  // 戀愛與婚姻
  const free = al.filter(n => n.alive && dateable(n) && n.id !== h.partner && !(n.aff >= 45 && !h.partner && !famNoLove(h) && h.age < 40));
  if (free.length >= 2 && chance(.01)) { let best = null, bv = .95;
    for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) { const a = free[i], b = free[j]; if (a.sex === b.sex) continue; const v = compat(a, b) + rand(-.15, .15); if (v > bv) { bv = v; best = [a, b]; } }
    if (best) { const [a, b] = best; a.mate = b.id; b.mate = a.id; a.dating = b.dating = S.day; news('good', `${a.title}${a.name}和${b.title}${b.name}在交往了`, true);
      const crush = [a, b].find(x => x.aff >= 55); if (crush && !h.partner && !famNoLove(h) && !offline && (dw(h, 'romance') || chance(.4))) { adj('mood', -6); whyAdd('crush', 8); /* 只算進「他沒有說」 */ say(`原來${crush.name}喜歡的是${(crush === a ? b : a).name}啊……`); } } }
  al.forEach(a => { const b = a.mate && npc(a.mate); if (!b || a.id > b.id || !a.alive) return;
    if (!b.alive) { a.mate = null; a.wed = 0; return; }
    if (!a.wed && S.day - (a.dating || 0) > 8 && chance(.035)) { a.wed = b.wed = S.day + 1;
      news('good', `${a.name}和${b.name}結婚了`, true);
      if (Math.max(a.aff, b.aff) >= 40 && !offline && !S.q) ask('wedding', `${a.name}和${b.name}要結婚了，邀我去喝喜酒！要包紅包嗎？`, ['包大包的（事務所出 300）', '包一般的（100）', '不去了'], { a:a.id, b:b.id }, 2);
      else if (!offline && !busyAway(h)) say(pickS([`${a.name}和${b.name}結婚了耶`, `聽說${a.name}要結婚了，真好`])); }
    else if (!a.wed && chance(.006)) { a.mate = b.mate = null; news('warn', `${a.name}和${b.name}分手了`, a.aff >= 50 || b.aff >= 50); }
    else if (a.wed && !a.kids && S.day - a.wed > 10 && chance(.01)) { a.kids = b.kids = 1; a.kidsAt = b.kidsAt = S.day; news('good', `${a.name}和${b.name}的孩子出生了`, a.aff >= 40 || b.aff >= 40); }
  });
  // 開店
  al.forEach(n => { if (n.alive && n.role === 'villager' && !n.shop && n.age >= 22 && n.age < 50 && chance(.003)) { const fr = SHOPS.filter(x => !al.some(o => o.alive && o.shop === x)); if (!fr.length) return; n.shop = pick(fr); /* v21.95（開發者 12/15）：村子裡已經有的店不再開第二間 */ n.title = `開${n.shop}的`; news('good', `${n.name}開了一間${n.shop}`, n.aff >= 30);
    if (n.aff >= 50 && !offline && !busyAway(h)) { say(`${n.name}的${n.shop}開幕了，我去捧場！`); adj('mood', 4); } } });
  // 搬走
  al.forEach(n => { if (n.role !== 'villager' || n.id === h.partner || !n.alive || n.age >= 45 || famStay(n)) return;   /* §B7 勇者的爸媽、退休前代的另一半不搬走 */
    if (!chance(n.aff < 20 ? .003 : n.aff < 50 ? .0012 : .0005)) return;
    const b = n.mate && npc(n.mate);
    n.alive = false; n.gone = 'moved'; news(n.aff >= 50 ? 'warn' : '', `${n.name}${b && b.wed && b.alive ? '和' + b.name + '一起' : ''}搬去王都了`, n.aff >= 30);
    if (b && b.wed && b.alive && b.id !== h.partner) { b.alive = false; b.gone = 'moved'; } else if (b) b.mate = null;
    if (n.aff >= 50 && !offline) { adj('mood', -8); whyAdd('gone', 8, n.name); say(pickS([`${n.name}要搬走了……以後很難見面了`, `送${n.name}上馬車的時候，我差點哭出來`])); } });
  // 新村民
  if (S.npcs.filter(n => n.alive && n.role === 'villager' && n.age < 45).length < 3 && chance(.06)) {
    const used = [...liveNames()], tt = S.npcs.filter(n => n.alive).map(n => n.title), q = NPC_POOL.filter(x => !used.includes(x[1]) && !tt.includes(x[0]));   // v22.02：同職業還有人在就不再搬來一個
    const x = q.length ? pick(q) : [pick(['新搬來的', '外地來的']), freeName(), null, .1]; if (!x[2]) x[2] = chance(.5) ? 'm' : 'f';
    if (x[1]) { S.npcs.push(mkNpc({ id:'v' + S.day, title:x[0], name:x[1], sex:x[2], role:'villager', pw:x[3] || .1, age:ri(19, 30) }, ri(5, 15))); news('good', `${x[0]}${x[1]}搬到村子裡了`, true); }
  }
  // 平常的往來
  if (!busyAway(h)) { const pool = S.npcs.filter(n => n.alive && !n.dark && n.role !== 'rival' && n.id !== h.partner); if (pool.length) affAdd(pool.sort((a, b) => compat(h, b) - compat(h, a) + rand(-.5, .5))[0].id, .4); }
  const fan = npc('fan'); if (fan && fan.alive && S.fame > 40) fan.aff = clamp(fan.aff + .15, 0, 100);
  if (h.bedDays > 0) affAdd('priest', .4);
  if (!offline && fan && fan.alive && fan.aff >= 40 && h.mood < 40 && !busyAway(h) && chance(.15)) { adj('mood', 6); ev('good', '打氣', `${fan.name}跑來說：「${h.name}是我的偶像！」`); say('……被小孩子這樣說，好像不能再頹廢了'); }
  const rp = npc('reporter'); if (!offline && rp && rp.alive && rp.aff >= 50 && chance(.012)) { addFame(8); ev('good', '專訪', `${rp.name}在《勇者週報》寫了一篇${h.name}的專題`); }
  // 有人來拜託
  if (!offline && !S.q && !busyAway(h) && chance(.05)) npcFavor();
}
// ================= v9：武鬥大會 =================　§名-2
const TOUR_NAMES = ['北境的狂戰士', '流浪劍客', '王都騎士見習生', '沙漠來的拳師', '神殿的武僧', '蒙面的怪人', '獵龍人', '前任冠軍'];
const curY = () => Math.floor(S.day / 12) + 1;
// v17.50：武鬥大會改成四年一次（第 4、8、12…… 年的 8 月底報名、10 月底比賽）
const TOUR_EVERY = 4, tourYear = y => y % TOUR_EVERY === 0;
// 離下一屆的某個月份（7＝報名、9＝比賽）還有幾個月
function monthsToTour(m){ const y = curY(), mo = S.day % 12; for (let k = 0; k <= TOUR_EVERY; k++) { const yy = y + k; if (tourYear(yy) && (k > 0 || mo <= m)) return k * 12 + m - mo; } return 0; }
const tWants = h => dw(h, 'status') || dw(h, 'physical') || dw(h, 'vengeance') || h.trait === 'brave' || h.trait === 'hot';
const tHates = h => (dw(h, 'tranquility') || h.goal === 'health') && !tWants(h);
function seasonTick(){
  const h = H(), mo = S.day % 12; if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  if (mo === 7 && tourYear(curY()) && h.lv >= 3 && !offline) {
    if (tWants(h)) say(L('tWant')); else if (tHates(h)) say(L('tNo'));
    if (MTURN === 2 && typeof abLive === 'function') abLive(); /* 月結卡看完再演報名單（askback.js） */ else tourAsk();
  }
  if (mo === 8 && S.tour && S.tour.y === curY() && !offline) ev('warn', '武鬥大會', `10 月底就是武鬥大會，${h.name}會留在村裡準備，排程上的長任務會延後`);
  if (mo === 9 && S.tour && S.tour.y === curY()) {
    if (h.mission && h.mission.stay) { delete h.mission.stay; h.x = h.tx = GX; h.y = h.ty = GY; h.leg = null; }   // v21.91：住在獵人小屋的，大會前趕回村子，不算缺席
    if (h.act === 'camp' || (h.mission && typeof mHome === 'function' && mHome(h))) { if (h.act === 'camp') { h.zone = -1; setAct('idle'); } }   // v21.26（試玩報告）：人在村裡（任務的空檔、在野外過夜趕得回來）不算缺席
    const tAway = ['bed', 'gone', 'private', 'visit', 'dying'].includes(h.act) || (!!h.mission && !(typeof mHome === 'function' && mHome(h)));
    if (tAway || h.bedDays > 0) { ev('warn', '武鬥大會', `${h.name}${h.bedDays > 0 ? '還在' + bedN(h) : '在外地趕不上'}，只好棄權`); S.tour = null; if (!offline) say(L('tSad')); }
    else if (S.tour.waitMe && S.agOut) { S.tour.delayed = 1; ev('warn', '武鬥大會', `武鬥大會等你回來才開打`); }   // v19.11：等我回來才開打
    else if (offline) runTour(1);
    else { S.tour.wait = 1; ask('tStrat', tdQ0(), ['開打'], {}, 1); }   /* §名-2-打：第一場的對手介紹，按「開打」（或沒回）就出發 */
  }
  if (mo === 11 && S.tour && S.tour.y === curY() && (S.tour.delayed || S.tour.wait)) {   // wait：最後一週才問怎麼打、還沒回答就換年
    const tq = q => q && q.key === 'tStrat'; if (tq(S.q)) S.q = null; S.qq = (S.qq || []).filter(q => !tq(q));
    const away = ['gone', 'private', 'visit', 'dying'].includes(h.act) || (!!h.mission && !(typeof mHome === 'function' && mHome(h)));   // 跟 10 月底同一套：人不在，沒辦法去比
    if (away || h.act === 'bed' || h.bedDays > 0) { S.tour = null; ev('warn', '武鬥大會', `${h.name}${h.act === 'bed' || h.bedDays > 0 ? '還在' + bedN(h) : '在外地趕不上'}，只好棄權`); } else runTour(1); }   // §名-2：等到年底你都沒空，他自己去比完
  if (mo === 11) yearAwards();
}
// v17.84 武鬥大會結果（新版小框）；map.js 的 tourApply 也用
let TOUR_G = 0;
function tourPop(y, log, place, champ, fame){
  const h = H(), cn = (champ.ag ? champ.ag + '的' : '') + champ.n;
  const rows = log.map(l => { const w = /勝<\/b>/.test(l); return `<div class="prw">${IC(w ? '打勾' : '打叉', 2)}<div>${l.replace(/——.*$/, '')}</div><b class="${w ? 'cg' : 'cr'}">${w ? '勝' : '敗'}</b></div>`; });
  openPop(`<div class="pb pres">${IC(['打叉', '銅牌', '銀牌', '金牌'][place], 3)}<b class="f22">${esc(h.name)}${['首輪淘汰', '止步四強', '拿下亞軍', '奪冠了！'][place]}</b></div>
    ${pList(rows)}
    <div class="ptls">${pTile(IC('名聲', 2), `<b class="cg">+${fame}</b>`, TIPA('名聲'))}${place === 3 ? pTile(IC('金幣', 2), `<b class="cg">+${fmt(TOUR_G)}</b>`, TIPA('金幣', '獎金', '冠軍獎金進了事務所')) : pTile(IC('歷代', 2), `<b class="f16">${esc(cn)}</b>`, TIPA('歷代', '冠軍', cn), ' w2')}</div>`,
    `第 ${y} 年武鬥大會`, '戰力');
}
function runTour(st){
  const h = H(), P = power(h), P0 = powerS(h), y = curY(), T0 = S.tour, late = !offline && (!!MTURN || !!S.agOut /* 你出門：結果收著，回來看重播 */), on = !offline && !late, ms0 = late ? new Set(S.msgs) : null; S.tour = null;   // late：年底換月時自己比完的，結果先收著，等你看完重播才寫進訊息列
  // §名-2-打：跟一場一場演的那條用同一套（map.js tourCalc／tourFin、tourduel.js tourPlan／tourRoll）：真的打、輸了沒有代價；原本這裡自己擲骰子、擲受傷的那一份拿掉
  const pl = tourPlan(1, T0); tourFin(pl); const place = pl.place, log = pl.log, champ = pl.champ, my = pl.my.map(x => ({ r:x.r, n:x.n, ag:x.ag || '', win:!!x.win }));
  if (on) pl.my.forEach(x => { if (x.win && x.r < 2) say(x.ag ? pickS([`贏了${x.n}！${x.ag}的人臉都綠了`, `終於贏了${x.n}一次`]) : L('tWin')); else if (!x.win) say(L('tLose')); });
  const rk = 1 + rkx() * .3, fame = Math.round([5, 15, 35, 80][place] * rk);
  addFame(fame); yr().tour = place;
  if (place === 3) { const g = 600 + rkx() * 400; TOUR_G = g; S.gold += g; finEv(g, '武鬥大會獎金'); h.wallet += Math.round(g * .2); adj('mood', 30); adj('trust', 8); remember('champ'); logLife(`第 ${y} 年武鬥大會冠軍`);   /* §B4-3-做（方絢 12/30）：武鬥大會冠軍不算「保護村子裡的人」 */
    ev('good', '武鬥大會', `${h.name}拿下第 ${y} 年武鬥大會冠軍！獎金 ${fmt(g)} 金，名聲 +${fame}`); if (on) say(L('tChamp')); }
  let g2 = 0;
  if (place < 3) { if (place === 2) { g2 = Math.round(200 + rkx() * 120); S.gold += g2; finEv(g2, '武鬥大會獎金'); logLife(`第 ${y} 年武鬥大會亞軍`); } adj('mood', place >= 2 ? 5 : -8);
    if (champ && champ.ai != null) S.rivals[champ.ai].fame += 60;
    ev(place >= 2 ? 'good' : 'warn', '武鬥大會', `${h.name}${['首輪就被淘汰', '止步四強', '拿下亞軍'][place]}，名聲 +${fame}。冠軍是${champ.ag ? champ.ag + '的' : ''}${champ.n}`); }
  S.tHist = S.tHist || []; S.tHist.push({ y, place, champ:(champ.ag ? champ.ag + '的' : '') + champ.n, me:place === 3, hero:h.name }); if (place === 3 && typeof vaultAdd === 'function') vaultAdd('belt');
  news('good', `第 ${y} 年武鬥大會由${champ.me ? h.name : (champ.ag ? champ.ag + '的' : '') + champ.n}奪冠`);
  if (late) { S.tourMs = S.msgs.filter(m => !ms0.has(m)); S.msgs = S.msgs.filter(m => ms0.has(m)); }
  if (on) tourPop(y, log, place, champ, fame); else S.tourRep = { own:late && !S.agOut ? 1 : 0, y, log, place, champ, fame, my, gold:place === 3 ? TOUR_G : g2 };   // v19.20：記下每一場，回來一場一場重播   // v19.11：你不在時照樣比，回來看重播
}
// v19.20 重播（草圖 K4-6a 補 12/5 23:47 開發者「可以」）：你不在時比完的，回來三場先蓋著；一場一場翻（阿雷說一句）或直接看結果，翻完揭曉名次
function tourReplay(R){ const h = H(), my = R.my, cn = (R.champ.ag ? R.champ.ag + '的' : '') + R.champ.n; let sh = 0; const said = [];
  const fc = mm => { const n = (S.npcs || []).find(x => x.name === mm.n); return n ? `<img class="trf" src="${faceURL(n)}" alt="">` : `<span class="trf trq">${IC('戰力', 2)}</span>`; };
  const line = mm => mm.win ? (mm.r === 2 ? L('tChamp') : mm.ag ? pickS([`贏了${mm.n}！${mm.ag}的人臉都綠了`, `終於贏了${mm.n}一次`]) : L('tWin')) : L('tLose');
  const draw = () => { const done = sh >= my.length, B = $('trp'); if (!B) return;
    const head = done ? `<div class="pb pres">${IC(['打叉', '銅牌', '銀牌', '金牌'][R.place], 3)}<div><b class="f22">${esc(h.name)}${['首輪淘汰', '止步四強', '拿下亞軍', '奪冠了！'][R.place]}</b><div style="color:#5a4650">${R.place === 3 ? '冠軍就是' + esc(h.name) : '冠軍是' + esc(cn)}</div></div></div>`
      : `<div class="pb trh"><b>${R.own ? `${esc(h.name)}自己去大會比完了` : `你不在的時候，${esc(h.name)}照樣比完了`}</b><div style="color:#5a4650">${sh ? `${TRN[sh - 1]}：${my[sh - 1].win ? '贏了！' : '輸了……'}要看下一場嗎？` : '結果還沒看——要一場一場看嗎？'}</div></div>`;
    const rows = my.map((mm, i) => { const on = i < sh, cur = i === sh && sh > 0 && !done;
      return `<div class="prw trr${on || cur ? '' : ' trc'}${cur ? ' trn' : ''}"><b class="trk">${TRN[mm.r]}</b><img class="trf" src="${faceURL(h)}" alt=""><b class="cr">VS</b>${on || cur ? fc(mm) : `<span class="trf trq"><b>？</b></span>`}<div class="trnm">${on || cur ? `<small>${esc(mm.ag || '外地')}</small><b>${esc(mm.n)}</b>` : '<b style="color:#5a4650">？？？</b>'}</div>${on ? `<b class="trw ${mm.win ? 'g' : 'r'}">${mm.win ? '勝' : '敗'}</b>` : ''}</div>`; }).join('');
    const bub = said.length ? `<div class="pb trb">${esc(h.name)}：「${esc(said[said.length - 1])}」</div>` : '';
    const btn = done ? `<div class="pb trh"><b>名聲 <span class="cg">+${R.fame}</span>${R.gold ? `　獎金 <span class="cg">+${fmt(R.gold)}</span>` : ''}</b></div>`
      : `<div class="trbt"><button class="pb au" data-tr="1">${sh ? '翻開這場' : '一場一場看'}</button><button class="pb" data-tr="all">直接看結果</button></div>`;
    B.innerHTML = head + rows + bub + btn;
    B.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { if (b.dataset.tr === 'all') { sh = my.length; said.length = 0; } else { said.push(line(my[sh])); sh++; } draw(); }); };
  openPop(`<div id="trp"></div>`, `第 ${R.y} 年武鬥大會．重播`, '戰力'); draw(); }
// ================= v9：年度勇者大賞 =================　§名-3
function yearAwards(){
  const h = H(), y = yr(), Y = curY(), n = Math.max(1, y.n), am = y.mood / n, ab = y.burn / n;
  const gain = [S.fame - y.f0, ...S.rivals.map((r, i) => r.fame - (y.r0[i] || 0))];
  const agN = i => i === 0 ? '你的事務所' : S.rivals[i - 1].n, rvHero = i => { const x = npc(i ? 'rival2' : 'rival'); return x && x.alive ? x.name : '對手的勇者'; };
  const nom = stageOf() >= 1, NO = '（未入圍）', aw = [];   // v17.20：事務所到「地方」階段才會入圍
  const harsh = ab >= 55 || y.hurt >= 4, hush = !offline && (nom || harsh); if (hush) awHold(1);   // §名-3：頒獎畫面會出來的時候，這一段寫的訊息先收著，看完最後一個獎才寫（feel5.js）
  const rvTop = Math.max(0, ...gain.slice(1)), rvBest = gain.slice(1).indexOf(rvTop) + 1;
  // 最佳事務所：比今年名聲漲幅
  const bi = gain.indexOf(Math.max(...gain)), agWin = nom && bi === 0;
  aw.push(['年度最佳事務所', agWin, agWin ? agN(0) : agN(bi === 0 ? rvBest : bi) + (nom ? '' : NO), 0, bi === 0 ? rvBest : bi]);   // 最後一個數字：得獎的是哪一家對手（1 金獅、2 銀月），台上才不會亮錯人
  if (agWin) { addFame(30); S.gold += 300; finEv(300, '年度最佳事務所獎金'); }
  // 最佳勇者：對手勇者的分數照對手事務所今年的實力算，不再跟著你浮動
  const hs = h.lv * 2 + y.mis * 3 + y.ag * 2 + (y.tour === 3 ? 25 : y.tour === 2 ? 10 : 0);
  const rs = S.rivals.map((r, i) => (14 + Math.min(Y, 15) * 2.5 + Math.max(0, gain[i + 1]) * .15) * rand(.85, 1.15)), rsMax = Math.max(...rs), rsI = rs.indexOf(rsMax);
  const heroWin = nom && hs > rsMax; aw.push(['年度最佳勇者', heroWin, heroWin ? h.name : rvHero(rsI) + (nom ? '' : NO), 0, rsI + 1]);
  if (heroWin) { addFame(20); adj('mood', 15); logLife(`獲選第 ${Y} 年「年度最佳勇者」`); remember('award'); }
  // 人氣王：通告 4 次以上、零醜聞，而且人氣要贏過對手
  const pScore = y.show * 8 + Math.max(0, gain[0]) * .1, rPop = (30 + rvTop * .1) * rand(.8, 1.2);
  const pop = nom && y.show >= 4 && y.sc === 0 && pScore > rPop, pi = chance(.5) ? 1 : 0; aw.push(['年度人氣王', pop, pop ? h.name : rvHero(pi) + (nom ? '' : NO), 0, pi + 1]);
  if (pop) { addFame(15); if (dw(h, 'status') || hx(h, 'X') > .6) adj('mood', 10); logLife(`獲選第 ${Y} 年「年度人氣王」`); /* §B4-大：年表補上 */ }
  // 最幸福勇者
  const happy = nom && ab < 30 && y.hurt === 0 && am > rand(78, 100);   // v17.20：全國只選一位，要比別家的勇者更幸福
  aw.push(['年度最幸福勇者', happy, happy ? h.name : nom ? '從缺' : '從缺' + NO]);
  if (happy) { repAdd(5, '獲選「年度最幸福勇者」'); adj('trust', 5); adj('mood', 8); logLife(`獲選第 ${Y} 年「年度最幸福勇者」`); /* §B4-大：年表補上 */ }
  { const pal = nom && S.day - (h.joined ?? h.born) >= 36 && h.trust >= 85 && !(S.prom || []).some(p => p.st === 2);   // v19.11（名-3）：最佳搭檔
    aw.push(['年度最佳搭檔', pal, pal ? `${agName()}＆${h.name}` : '從缺']); if (pal) { adj('trust', 5); logLife(`和${agName()}獲選「年度最佳搭檔」`); } }
  // 最操事務所（不名譽）：沒入圍也會被點名
  { const ti = 1 + (chance(.5) ? 1 : 0); aw.push(['年度最操事務所', harsh, harsh ? '你的事務所' : agN(ti), 1, ti]); }
  if (harsh) { repAdd(-6, '被選為「年度最操事務所」'); adj('trust', -5); adj('mood', -5); }
  const won = aw.filter(a => a[1] && !a[3]).length;
  S.awHist = S.awHist || []; S.awHist.push({ y:Y, won, harsh, hero:h.name, nom });
  ev(won ? 'good' : harsh ? 'bad' : 'warn', '年度大賞', nom ? `第 ${Y} 年勇者大賞：你的事務所拿下 ${won} 座${harsh ? '，還被選為「年度最操事務所」' : ''}` : `第 ${Y} 年勇者大賞：事務所還沒打進地方圈，沒有入圍${harsh ? '，卻被選為「年度最操事務所」' : ''}`);
  news('', `第 ${Y} 年勇者大賞揭曉`);
  if (nom && typeof bigQueue === 'function') bigQueue(10, { force:1, flags:[won ? '得獎' : '落選'], vi:won ? 0 : 1 });   // v19.15：頒完回事務所聊
  awHold(0);
  if (hush) { awTell(harsh ? pickS(['「最操事務所」……老闆，大家都知道了喔', '被頒這種獎，我出門都不好意思']) : won >= 2 ? pickS(['今年真的是我們的一年！', '拿了好多獎，好不真實']) : won ? '有拿到獎，真好' : pickS(['今年什麼都沒拿到……', '明年再來吧']));
    if (typeof awardShow === 'function') awardShow(aw); else openPop(`${nom ? '' : '<div class="f14 mu">事務所升到「地方」階段才會入圍</div>'}
      ${pList(aw.map(a => `<div class="prw">${a[1] && a[3] ? IC('驚嘆', 2) : IC('代表作', 2, !a[1])}<div>${esc(a[0])}</div><b class="${a[1] ? (a[3] ? 'cr' : 'cg') : 'mu'}">${esc(a[2])}</b></div>`))}
      ${pSec('排程', '這一年')}<div class="ptls">${[['任務', y.mis, '委託'], ['事務所', y.ag, '事務所任務'], ['跟拍', y.show, '通告'], ['生病', y.hurt, '重傷'], ['心情', Math.round(am), '平均心情'], ['壓力', Math.round(ab), '平均倦怠']].map(([ic, v, n]) => pTile(IC(ic, 2), `<b>${v}</b>`, TIPA(ic, n, `這一年${n}：${v}`))).join('')}</div>`,
      `第 ${Y} 年勇者大賞`, '代表作'); }
  S.misL = { d:S.day, n:(y.mis || 0) + (y.ag || 0) };   // v21.69：歸零前記下件數，12 月的月結卡要用
  S.yr = null;
}
// ================= v9：對手事務所 =================　§H4
function rivalTick(){   // v19.0：對手變背景（H4），不再出招；名聲大致跟著你。v22.46：舊的出招（搶委託、挖角、抹黑、價格戰）和你回擊（盯動向、挖客戶、爆料）整段拿掉（早就不會觸發）
  if (!(S.day % 1) && S.rivals) S.rivals.forEach(r => { if (r.abroad) return; r.fame = Math.max(0, r.fame + (S.fame * rand(.8, 1.05) - r.fame) * .06 + rand(0, 2)); });
}
// ================= v9：回來時的摘要 =================　§A1-4
// v17.84 新版（design-wip design/ui/草圖_離線摘要.png）：標題列（圖示＋標題＋叉叉）＋內容＋「知道了」；plain＝知道了不是金色（框裡另有要按的）
function openPop(html, t = '', ic = '時間', plain, noOk){   // v21.10（開發者 12/9「不用顯示『知道了』右上角已經有 x」）：noOk＝不放「知道了」
  if (typeof itOff === 'function') itOff();   /* §K總-15：小框的樣子不留給下一張 */ $('mBox').classList.remove('awbox', 'yebox', 'btbox'); $('mission').classList.remove('btbg'); $('mBox').style.maxHeight = ''; document.querySelectorAll('#mission .awsay').forEach(e => e.remove());   // v20.71：從「你不在的這段時間」點進去的小卡，不帶那張卡的樣子
  const tp = String(t).replace(/<[^>]*>/g, ''), ti = tp.search(/[・：]/), tg = ti > 0 ? tp.slice(0, ti) : tp, tr = ti > 0 ? tp.slice(ti + 1) : '';   // v19.26（K4 小卡）：標題前段放小標籤、後段灰字
  $('mBox').dataset.pt = /武鬥|拍賣|賽馬|大賞|冠軍|開箱|寶物|打造/.test(tg) ? 'gold' : /圖鑑|前代|一生|歷代|劇場/.test(tg) ? 'purple' : /醜聞|罰|出包|受傷|危險|周轉/.test(tg) ? 'red' : /採集|素材|藥水|商店|倉庫/.test(tg) ? 'green' : 'blue';
  $('mBox').innerHTML = `<div class="mh"><b class="mtag">${esc(tg)}</b>${tr ? `<span class="mtr">${esc(tr)}</span>` : ''}<span class="rsp"></span><button class="pb mx" id="popX" aria-label="關閉">✕</button></div>
    <div class="mbd ppop">${html}${noOk ? '' : `<button class="pb ${plain ? 'pl ' : 'au '}mgo" id="popOk" style="display:none">${IC('打勾', 2)}<b>知道了</b></button>`}</div>`;   /* v21.10（開發者 12/9 甲）：看資訊的小窗一律只留右上 x；「知道了」按鈕還在但藏起來，要用的地方（例：都看完了）自己打開 */
  { const nv = document.querySelector('#app nav'); $('mission').style.setProperty('--nvh', (nv && nv.getBoundingClientRect().top > innerHeight / 2 ? nv.offsetHeight : 0) + 'px'); }   // v21.65（開發者試玩）：選單鈕已經搬到右上角，按鈕在下面時才墊高，不然小卡下面會露出半截訊息列
  $('mission').classList.add('on'); S.paused = true;
  $('popX').onclick = closeMission; if ($('popOk')) $('popOk').onclick = closeMission; $('mission').onclick = e => { if (e.target.id === 'mission') closeMission(); };
}
const pDl = (v, u = '') => { v = Math.round(v); return `<b class="${v > 0 ? 'cg' : v < 0 ? 'cr' : 'mu'}">${v > 0 ? '+' : ''}${fmt(v)}${u}</b>`; };
const pTile = (ich, val, tip = '', cls = '') => `<span class="pb ptl${cls}"${tip}>${ich}${val}</span>`;
const pSec = (ic, t) => `<div class="psec f16 mu">${IC(ic, 2)}<b>${t}</b></div>`;
const pList = rows => `<div class="pb plst">${rows.join('')}</div>`;
const pSay = (n, t) => `<div class="msay">${n ? `<span class="mfc s">${pimg(n)}</span>` : ''}<div class="pb ns mbub f16">${esc(t)}</div></div>`;
function snapOf(){ const h = H(); return { farmN:S.farmN || 0, cropN:S.cropN || 0, kills:h.kills || 0, chest:(S.stat || {})['寶箱'] || 0, day:S.day, k:dk(), gold:S.gold, fame:S.fame, lv:h.lv, wallet:h.wallet, mood:h.mood, trust:h.trust, health:h.health, n:S.msgs.length, nw:(S.news || []).length, name:h.name, gen:S.gen }; }
// v19.0（K4-5d 甲，草圖 design-wip design/ui/k4/草圖_K4-5d_你不在的這段時間.png）：他先說一句，下面一件一行；要你決定的粉紅
// 他說的話放在卡片上面（「你不在的這段時間」、backtale.js 的招呼和趣事共用）；同一張卡再叫一次＝換一句
function awSay(h, tx){ document.querySelectorAll('#mission .awsay').forEach(e => e.remove()); const sy = document.createElement('div'); sy.className = 'awsay'; sy.innerHTML = `<span class="awf">${pimg(h)}</span><div class="pb ns awbub f16">${esc(tx)}</div>`; $('mission').appendChild(sy);
      // 開發者 12/15「打開細節後，被勇者的話遮擋」：卡片貼著底往上長，點開細節變高後泡泡還停在原本的位置。改成卡片一變高就跟著往上移；卡片最多長到泡泡下面，再多就在卡片裡捲
      const bx = $('mBox'), M = $('mission'), put = () => { if (!sy.isConnected) { ro && ro.disconnect(); return; }
        const z = parseFloat(getComputedStyle(bx).zoom) || 1, room = M.clientHeight - sy.offsetHeight - 18 - 8; bx.style.maxHeight = room > 120 ? Math.floor(room / z) + 'px' : '';
        const t = bx.getBoundingClientRect().top - M.getBoundingClientRect().top; sy.style.top = Math.max(8, t - sy.offsetHeight - 10) + 'px'; };
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(put) : null; if (ro) ro.observe(bx); put(); requestAnimationFrame(put); }
// §A1-4
function showSummary(a){
  const h = H(), b = snapOf(); if (b.gen !== a.gen || ['dead', 'retired', 'left'].includes(h.act)) return;
  const weeks = b.k - (a.k != null ? a.k : a.day * WK), months = weeks >= WK ? Math.round(weeks / WK) + ' 個月' : weeks + ' 週'; if (weeks < 1) return;   // v21.28：不到一個月寫幾週
  const evs = S.msgs.filter(m => (m.w != null && a.k != null ? m.w >= a.k : m.d >= a.day) && m.k.startsWith('ev') && m.g !== '村子' && m.g !== '日記').slice(-8);
  const nws = (S.news || []).slice(a.nw).slice(-3);
  // 種田台詞對上收成（開發者 12/15 三項都選甲）：有種田才提田，講他真的收到的東西（不寫數字，數字在下面卡片上）；每週收的量固定，不說「收成不錯」
  const fw0 = (S.farmN || 0) - (a.farmN || 0), cr0 = (S.cropN || 0) - (a.cropN || 0), crN0 = matName(S.cropK || farmKey());
  const hurtOff = S.msgs.filter(m => (m.w != null && a.k != null ? m.w >= a.k : m.d >= a.day) && /^(累倒|過勞|重傷|意外|生病|病情惡化)$/.test(m.g)).length;   // 檢查員：照週算，不把你離開前同一個月的傷算進來
  const farmSay = fw0 > 0 ? `${fw0 >= weeks * .6 ? '這陣子我都在田裡，' : `我去田裡種了${fw0 >= 2 ? '幾' : '一'}週，`}${cr0 > 0 ? `${crN0}都放倉庫了` : '工錢我自己收著'}` : '';
  const FG = typeof famGreet === 'function' ? famGreet(h) : null;   // §I2-5b
  LM_SINCE = a.day; const greet = FG ? FG.t : (typeof cpyHi === 'function' && cpyHi(h, hurtOff)) /* §I2-11 隔天的招呼 */ || lmHi(h, hurtOff, farmSay, S.msgs.some(m => (m.w != null && a.k != null ? m.w >= a.k : m.d >= a.day) && /^(累倒|過勞|重傷)$/.test(m.g))), hiQ = !FG && ['grief', 'hurt', 'low'].includes(lmHiK(h, hurtOff));   // §I7-8 照個性說（lines_more.js）；受過傷、心情不好時不接趣事
  const al = (typeof albLoad === 'function' ? albLoad() : []).filter(p => (p.d || 0) >= a.day && p.g === S.gen);
  const want = () => (S.wantQ || []).length;
  const row = (k, ic, t, sub, tag, pk, det) => `<button class="pb awr${pk ? ' pk' : ''}" data-aw="${k}"${det ? ' aria-expanded="false"' : ''}><span class="awi">${IC(ic, 2)}</span><div><b class="f16">${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>${tag ? `<span class="awb">${tag}</span>` : ''}<span class="awar">${det || /^(alb|etc|want|gu)$/.test(k) ? '<i class="arr"></i>' : ''}</span></button>${det ? `<div class="awdet" hidden>${det.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` : ''}`;   // 草圖甲（開發者 12/15「依建議」）：一張卡一行重點，細節點了在下面打開
  // v20.71（開發者 12/7「這個介面沒有改得像草圖一樣」）：他的話放在卡片外面（地圖上）、藍色籤「你不在的這段時間・N 個月」只出現一次、小圖加框、綠色「都看完了」；離線時想放棄的委託變成卡片裡粉紅的一行
  let gu = null; { const all = [S.q, ...(S.qq || [])].filter(q => q && q.key === 'giveup'); if (all.length) { gu = all[all.length - 1]; if (S.q && S.q.key === 'giveup') { S.q = null; renderReplies(); } S.qq = (S.qq || []).filter(q => q.key !== 'giveup'); } }
  const guOk = () => gu && h.mission && h.mission.id === (gu.data || {}).id && h.act === 'mission';
  const guTx = () => { const m = (gu.text.match(/第 (\d+) 週/) || [])[1], pg = (gu.text.match(/現在([^。」]+)。/) || [])[1]; return `「${h.mission.n}」${m ? `第 ${m} 週` : ''}${pg ? `・${pg}` : ''}，${pron(h)}想回來`; };   /* v22.52（檢查員）：問句早就改成「第 N 週」，這裡還找「個月」；也帶上做到哪 */
  // 草圖甲：他的生活這張只寫一行重點（種田 6 週・收 6 份止血草），工錢、花掉、收成、心情收進細節
  const LF = (() => { const n = hurtOff, kl = (h.kills || 0) - (a.kills != null ? a.kills : h.kills || 0), ch = ((S.stat || {})['寶箱'] || 0) - (a.chest != null ? a.chest : (S.stat || {})['寶箱'] || 0), fw = (S.farmN || 0) - (a.farmN || 0), cr = (S.cropN || 0) - (a.cropN || 0), crN = matName(S.cropK || farmKey());
    /* 開發者 12/15 甲（照實記帳）：收入、花掉都用離線時真的記下來的；對不上的差額（吃喝、被搶、撿到的…）另寫一筆，加起來一定等於錢包的變化 */
    const oi = S.offIn || {}, os = S.offSp || {}, IN_N = { farm:'工錢', allow:'零用錢', hunt:'打怪撿的', case:'勇者薪酬', side:'外快', kid:'孩子寄的', other:'別人給的' }, IN_S = { farm:`種田 ${fw} 週・自己收著`, allow:'事務所給的', side:'自己接的案子', kid:'孩子寄回來的' };
    const inT = Object.values(oi).reduce((x, v) => x + v, 0), spT = Object.values(os).reduce((x, v) => x + v, 0), dW = Math.round((b.wallet || 0) - (a.wallet || 0)), gap = dW - (inT - spT);
    const spAll = spT + (gap < 0 ? -gap : 0), spL = Object.keys(os).filter(k => os[k] > 0).sort((x, y) => os[y] - os[x]).map(k => [WL_N[k] || '其他', os[k]]).concat(gap < 0 ? [['吃喝、雜支', -gap]] : []);
    const inRows = Object.keys(oi).filter(k => oi[k] > 0).sort((x, y) => (x === 'farm' ? -1 : y === 'farm' ? 1 : oi[y] - oi[x])).map(k => [IN_N[k] || WL_N[k] || '收入', `${fmt(oi[k])} 金・${IN_S[k] || '這段時間的收入'}`]).concat(gap > 0 ? [['其他收入', `${fmt(gap)} 金・撿到的、別人給的`]] : []);
    const mood = (h.burn || 0) >= 70 ? '看起來提不起勁' : (n || (h.burn || 0) > 45) && h.mood >= 50 ? '這陣子有點累' : moodTxt(h);   /* v21.32（清單 124）：倒下或受傷過不寫「心情還不錯」 */
    const top = [n ? `累倒或受傷 ${n} 次` : '', fw > 0 ? `種田 ${fw} 週` : '', cr > 0 ? `收 ${cr} 份${crN}` : '', b.lv > a.lv ? `升到 Lv${b.lv}` : ''].filter(Boolean).slice(0, 2).join('・')   /* 檢查員：受傷一定排第一個，不能被好消息擠掉 */ || (kl > 0 ? `打倒 ${fmt(kl)} 隻` : h.act === 'visit' ? visTxt(h) : bedTxt(h) || '照常過自己的日子');
    const det = [...inRows, spAll > 0 ? ['他花掉', `${fmt(spAll)} 金・${spL.slice(0, 3).map(([n, v]) => `${n} ${fmt(v)}`).join('、')}`] : null, ['錢包', `現在 ${fmt(Math.round(b.wallet || 0))} 金・${dW > 0 ? `比你出門前多 ${fmt(dW)} 金` : dW < 0 ? `比你出門前少 ${fmt(-dW)} 金` : '跟你出門前一樣'}`], cr > 0 ? [esc(crN), `${cr} 份，放進倉庫`] : null, n ? ['受傷', `累倒或受傷 ${n} 次`] : null, b.lv > a.lv ? ['升級', `Lv${a.lv} → Lv${b.lv}`] : null, kl > 0 ? ['打倒', `${fmt(kl)} 隻`] : null, ch > 0 ? ['寶箱', `${ch} 個`] : null, ['心情', esc(mood)]].filter(Boolean);
    return { top, det }; })();
  let told = false;
  const show = () => {
    openPop(`<div class="awtab">你不在的這段時間・${months}</div><div class="awl">
      ${guOk() ? row('gu', '驚嘆', `${h.name}想放棄委託`, esc(guTx()), '你決定', 1) : ''}
      ${FG && FG.e ? row('fam', '人際', esc(FG.e.split('，')[0]), esc(FG.e.split('，')[1] || ''), '') : ''}
      ${S.featOff ? row('new', '說明書', fnwTx(), '標「新」的就是', '') : '' /* §K0-1-3 */}
      ${row('life', '心情', esc(LF.top), '', '', 0, LF.det)}
      ${(() => { const W = []; if (h.mission && isFight(h.mission) && S.offHeld === h.mission.id) W.push(`「${esc(h.mission.n)}」先放著，${hurtOff ? `${pron(h)}這陣子在養身體，` : fw0 > 0 ? `${pron(h)}這陣子在田裡種田，` : ''}現在接著打`); else if (h.offMis) W.push(`「${esc(h.offMis.o.n)}」先放著，等${pron(h)}空下來接著打`); const qf = (S.queue || []).filter(isFight); if (qf.length) W.push(`排程上 ${qf.length} 件要打的委託等你回來才出發`); if (typeof gateOn === 'function') { const gz = [0, 1, 2, 3, 4, 5].find(gateOn); if (gz != null) W.push(`${ZONES[gz].n}的守門在等${pron(h)}`); } if (S.mt && S.mt.elite) W.push(`${ZONES[S.mt.elite.z].n}最深處有精英怪在等`); return W.length ? row('wait', '時間', `等你回來 ${W.length} 件`, '', '', 0, W.map((w, i) => [String(i + 1), w])) : ''; })()}
      ${want() ? row('want', '任務', `${esc(h.name)}想接 ${want()} 件委託`, '', '你決定', 1) : ''}
      ${(() => { const dg = Math.round(b.gold - a.gold), F = S.offFin || {}, ks = Object.keys(F).filter(k => Math.round(F[k])).sort((x, y) => F[x] - F[y]), L = ks.map(k => [Math.round(F[k]), FIN_N[k] || '其他']), r = dg - L.reduce((x, [v]) => x + v, 0); if (r) L.push([r, r > 0 ? '其他進帳' : '其他開銷']);   /* 開發者 12/15 甲：點開看這段時間錢進出在哪 */
        const sg = v => `${v >= 0 ? '+' : '−'}${fmt(Math.abs(v))} 金`; return row('gold', '金幣', '事務所', '', sg(dg), 0, L.length ? L.map(([v, n]) => [sg(v), n]) : null); })()}
      ${al.length ? row('alb', '生平', `相簿多了 ${al.length} 張`, '', '') : ''}
      ${evs.length || nws.length ? row('etc', '近況', `其他 ${evs.length + nws.length} 件`, '', '') : ''}</div>`,
      '你不在的這段時間', '時間');
    $('mBox').classList.add('awbox'); $('popOk').className = 'pb mgo awok'; $('popOk').innerHTML = '<b>都看完了</b>'; $('popOk').style.display = '';   /* 這顆會把「你不在的這段時間」收掉，留著 */
    if (!told) awSay(h, greet);   // 講過趣事那次，招呼已經說過了，不再說一次
    const done = () => { (S.wantQ || []).forEach(x => { if (!(x.o && x.o.exam)) (x.ag ? S.agTasks : S.offers).push(x.o); });   /* v22.46：舊的考核任務不放回去 */ S.wantQ = []; h.offRest = 0; S.featOff = 0; closeMission();
      if (guOk()) { S.qq = S.qq || []; S.qq.push(gu); gu = null; if (!S.q) { const n = S.qq.shift(); n.until = S.day + 2; S.q = n; qCount(); renderReplies(); } } };   // 沒決定：回到平常的問題（只問一次）
    $('popOk').onclick = $('popX').onclick = done; $('mission').onclick = e => { if (e.target.id === 'mission') done(); };   // 點旁邊關掉也要收尾：他想接的委託退回公會、想放棄的那題留著
    $('mBox').querySelectorAll('[data-aw]').forEach(x => x.onclick = () => {
      const k = x.dataset.aw;
      { const d = x.nextElementSibling; if (d && d.classList.contains('awdet')) { d.hidden = !d.hidden; x.setAttribute('aria-expanded', String(!d.hidden)); return; } }   // 草圖甲：有細節的卡，點了在下面打開／收起
      if (k === 'want') wantCard();
      else if (k === 'gu') { if (!guOk()) return show(); openPop(`${pSay(h, gu.text.replace(/^「|」$/g, ''))}<div class="awl"><button class="pb awr" data-gu="0"><div><b class="f16">好，回來吧</b><small>放棄這件，沒有報酬${esc(gvQuitTx(h.mission, 'lose'))}</small></div></button><button class="pb awr" data-gu="1"><div><b class="f16">再撐一下</b><small>${esc(h.name)}心情 −5</small></div></button></div>`, `${h.name}想放棄委託`, '驚嘆');
        $('mBox').querySelectorAll('[data-gu]').forEach(y => y.onclick = () => { const i = +y.dataset.gu, d = gu.data; gu = null; QH.giveup(i, d); save(); show(); }); }
      else if (k === 'etc') openPop(pList([...evs.map(m => `<div class="prw tp">${IC(/good/.test(m.k) ? '打勾' : '驚嘆', 2)}<div><b>${esc(m.g)}</b><div>${esc(m.t)}</div></div></div>`), ...nws.map(n => `<div class="prw tp">${IC('近況', 2)}<div><b>村子</b><div>${esc(n.t)}</div></div></div>`)]), '其他', '近況');
      else if (k === 'alb') { if (!sheetOk('hero', 'us')) return; closeMission(); openSheet('hero', 'us'); return; }
      else return;
      if ($('popOk')) $('popOk').onclick = $('popX').onclick = show; });
  };
  const wantCard = () => { const L = S.wantQ || [];
    openPop(`<div class="f14 mu" style="text-align:center">沒點頭的，放回公會的委託板</div><div class="awl">${L.map((x, i) => `<div class="pb awq"><div><b class="f16">${esc(x.o.n)}</b><div class="f14 mu">${x.o.days || 1} 週${x.o.reward ? `・報酬 ${fmt(misPay(x.o))}` : ''}</div></div><button class="pb g" data-wy="${i}">接</button><button class="pb" data-wn="${i}">不接</button></div>`).join('')}</div>`, `${h.name}想接的委託`, '任務');
    $('popOk').onclick = $('popX').onclick = show;
    $('mBox').querySelectorAll('[data-wy]').forEach(x => x.onclick = () => { const it = L.splice(+x.dataset.wy, 1)[0]; S.queue.push({ ...it.o, pin:0, qs:null, kind:it.ag ? 'ag' : 'offer', share:it.o.share || .1, by:'hero', agreed:1 }); S.qKey = S.queue.map(q => q.id).join(','); h.st.self += 2; adj('mood', 3); wantCard(); });
    $('mBox').querySelectorAll('[data-wn]').forEach(x => x.onclick = () => { const it = L.splice(+x.dataset.wn, 1)[0]; (it.ag ? S.agTasks : S.offers).push(it.o); adj('mood', -1); wantCard(); });
  };
  try { told = !hiQ && h.act !== 'visit' /* 人在老家：不演他走進事務所打招呼 */ && typeof btStart === 'function' && btStart(h, greet, weeks, fw0, a.k != null ? a.k : a.day * WK, show); } catch (e) { console.error(e); told = false; }   // §A1-4 離線-5：先走進來打招呼、講一件趣事，再看卡片
  if (!told) show();
}
// ================= v14：必做的事（年度配額、代言合約、升格考核、王國徵召） =================　§H2 §C2-3 §名-5 §F1-9
const quotaNeed = () => 3 + stageOf();   // v16：2＋階段（階段從 1 算起）
// 年度配額：第 2 年起，年底結算（v18.36：抽成函式，離線也照算）
function quotaYear(mo){ return;   // v19.0：年度配額取消（12/2 23:57）
  if (mo === 11 && S.day >= 23) {
    const done = yr().mis, need = quotaNeed();
    if (done < need) { const f = 20 + rkx() * 15, g = 200 + rkx() * 150; addFame(-f); S.gold -= g; finAdd('other', 0); S.quotaFail = (S.quotaFail || 0) + 1;
      ev('bad', '配額不足', `今年只完成 ${done}/${need} 件委託，公會扣了事務所名聲 ${f}、罰款 ${fmt(g)} 金${S.quotaFail >= 2 ? '。連續沒達標，公會說再這樣就不再介紹委託' : ''}`);
      if (S.quotaFail >= 3) { S.offers = S.offers.slice(0, 1); ev('bad', '公會冷凍', '公會暫停介紹委託給你的事務所，這一批只剩一件'); }
    } else { S.quotaFail = 0; ev('good', '配額達標', `今年完成 ${done}/${need} 件委託，公會很滿意`); }
  }
}
function dutyTick(){ if (typeof cellTagAll === 'function') cellTagAll();
  const h = H(); if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  const mo = S.day % 12;
  if (offline) {   // 你不在的時候，期限都會等你
    if (S.contract) S.contract.until++;
    S.agTasks.forEach(t => { if (t.until) t.until++; }); S.queue.forEach(t => { if (t.until) t.until++; }); S.offers.forEach(t => { if (t.until) t.until++; });
    if (S.examCd > S.day) S.examCd++;
    if (S.draftNext != null) S.draftNext++;
    quotaYear(mo);   // v18.36（12/1 15:14 開發者「改」）：離線碰上年底也照算（原本跳過不結算）
    return;
  }
  // 升格考核（v22.46 改成開通新的一層／新的一區就算過，見 examByOpen）：舊存檔留下的考核任務收掉；整張地圖都開完了，月底直接算過
  S.agTasks = S.agTasks.filter(t => !t.exam || t === (h.mission || {})); S.queue = S.queue.filter(t => !t.exam);
  if (zoneOpen(6) && cellOpen(6) >= 3) examByOpen('');
  quotaYear(mo);
  // 代言合約：結算與邀約
  const c = S.contract;
  if (c && S.day >= c.until) {
    if (c.done >= c.need) { addFame(10); ev('good', '合約完成', `和${c.who}的代言合約圓滿結束（${c.done}/${c.need} 次）`); }
    else { S.gold -= c.pen; finEv(-c.pen, '代言違約金'); addFame(-20); repAdd(-2, '代言合約違約'); ev('bad', '違約', `代言合約只完成 ${c.done}/${c.need} 次，賠了 ${fmt(c.pen)} 金違約金`); }
    S.contract = null;
  } else if (!c && !offline && !S.q && rankOf() >= 1 && S.day >= (S.contractNext ?? 30) && chance(.08)) {
    S.contractNext = S.day + ri(24, 40);
    const who = pick(['金幣商會', '王都服飾行', '龍鱗藥水', '勇者牌鎧甲']), pay = 600 + rkx() * 400, need = 3 + Math.floor(rkx());
    ask('contract', `（${who}的人笑咪咪地來談一年的代言合約：「先付 ${fmt(pay)} 金喔～12 個月內完成 ${need} 次代言、綜藝或見面會就好～做不到的話……要賠 ${fmt(pay * 2)} 金喔。」）`, ['簽約', '不簽'], { who, pay, need }, 3);
  }
  // 王國定期徵召：沒有罰金可以免
  if (S.draftNext == null) S.draftNext = S.day + ri(30, 42);
  if (!offline && !S.q && h.lv >= 6 && S.day >= S.draftNext) {
    if (busyAway(h)) { S.draftNext = S.day + 2; return; }
    S.draftNext = S.day + ri(36, 48);
    ev('bad', '王國徵召', `王國的定期徵召令到了：${h.name}必須去邊境駐守`);
    ask('draft2', '老闆……這次是王國的定期徵召，不能花錢免役。', [`讓${pron(H())}去`, '抗命，不去'], {}, 2);
  }
}
function npcFavor(){
  const h = H(), c = S.npcs.filter(n => n.alive && !n.dark && !['rival', 'merc', 'fan'].includes(n.role) && n.aff >= 25 && !((n.sick || 0) > dk()) && !n.owe);
  if (!c.length) return;
  const n = pick(c), z = Math.max(0, Math.min(topZ(), bestSafeZone()));
  const k = pick(n.role === 'mayor' ? typeof DKR !== 'undefined' && DKR.lock() ? ['escort'] /* §G2-缺 欠薪時不來要捐款 */ : ['donate', 'donate', 'escort'] : h.wallet >= 150 && !stkNow(h) /* 罷工要薪水的時候沒有人來跟他借錢 */ ? ['escort', 'herb', 'loan'] : ['escort', 'herb']);
  if (k === 'donate') { const g = 300 + rkx() * 200; ask('donate', `（村長${n.name}慢慢走進事務所：「村裡的${pick(vbGot('school') ? ['橋', '水車', '學堂屋頂'] : ['橋', '水車'] /* §村-2：學堂還沒蓋好，不會壞 */)}啊……壞了呢。事務所……能不能捐個 ${fmt(g)} 金啊……」）`, [`捐 ${fmt(g)} 金`, '捐一半', '婉拒'], { id:n.id, g }, 2); return; }
  if (k === 'loan') { const g = Math.min(ri(100, 300), Math.round(h.wallet * .6)); ask('npcLoan', `${n.name}跟我借 ${g} 金，說${pick(['店裡周轉不過來', '家裡有人生病', '想進一批貨'])}……要借嗎？`, ['借吧，朋友有難', '別借，錢會要不回來', '你自己決定'], { id:n.id, g }, 2); return; }
  if (qMisN() >= Q_CAP || S.queue.length >= Q_MAX) return;   // 手上滿 5 件：不來拜託
  const w = k === 'escort' ? [`護送${thp(n)}去鄰村`, '護送'] : [`去${ZONES[z].n}採一種藥草`, '採藥草'];
  ask('favor', `${n.title}${n.name}拜託我${w[0]}，沒有報酬，但${thp(n)}會很感激。可以排進去嗎？`, ['排進去吧', '婉拒', '你自己決定'], { id:n.id, z, w:w[1] }, 2);
}
function favorDone(o, ok, one){
  const h = H(), n = npc(o.favor); if (!n || !n.alive) return;
  if (ok) { affAdd(n.id, 15); adj('mood', 6);
    const g = n.role === 'priest' ? '一瓶祝福過的藥水' : n.shop ? `${n.shop}的招待券` : n.role === 'smith' ? '一塊好磨刀石' : '親手做的便當';
    if (n.role === 'priest' || chance(.4)) potGot(h, 'pots', 1);
    ev('good', '人情', `${h.name}幫了${n.name}的忙，${thp(n)}送了${g}當謝禮`); remember('helped', { n:n.name });
    if (!offline) say(pickS([`${n.name}一直跟我道謝，有點不好意思`, `幫${n.name}一個忙，心情真好`])); }
  else { affAdd(n.id, -4); if (/護送/.test(o.n) && chance(.3)) n.sick = dk() + ri(2, 5); if (one) evtAdd(`沒能幫上${n.name}的忙`); /* §D4-2f */ else ev('warn', '人情', `${h.name}沒能幫上${n.name}的忙`); }
}
function kidBorn(h){ const sex = chance(.5) ? 'm' : 'f', p = npc(h.partner);
  h.child = { name:freeName(), sex, born:S.day };   // v21.49：孩子有年紀（kidAge）
  ev('good', '喜事', `${h.name}和${p ? p.name : '伴侶'}的孩子「${h.child.name}」出生了`); logLife(`孩子${h.child.name}出生`);
  adj('mood', 25); adj('stress', -10); whyAdd('love', 35, 'kid'); if (!offline) say('老闆！我當爸媽了！我以後……是不是該小心一點'); lifeShift(h, 'kid');
}
function friendVisit(){
  const h = H(), pa = h.partner && npc(h.partner);
  const fr = S.npcs.filter(n => n.alive && !n.dark && n.role !== 'rival' && n.id !== h.partner && n.aff >= 45 && !((n.sick || 0) > dk())).sort((a, b) => b.aff - a.aff).slice(0, 4).filter(() => chance(.65)).slice(0, 3);
  if (h.capBed) return;   // §A2-5-1 庚：在王都養傷，只有家人來看一次（both.js）
  if (pa && pa.alive) { adj('mood', 6); adj('stress', -4); }
  if (!fr.length) { if (!pa || !pa.alive) { adj('mood', -4); say(pickS(['躺了好幾天……都沒有人來看我', '原來我在這個村子裡，沒什麼朋友啊'])); } else say(`${pa.name}一直守在床邊……`); return; }
  adj('mood', 4 * fr.length); adj('stress', -3 * fr.length); fr.forEach(n => { n.aff = clamp(n.aff + 2, 0, 100); });
  setTimeout(() => gvVisit(fr.map(n => n.id)), 0);   // §F3-發
  const pr = fr.find(n => n.role === 'priest'); if (pr) h.bedDays = Math.max(1, h.bedDays - 1);
  const gift = n => ({ tavern:'一鍋燉肉', smith:'修好的護具', priest:'祝福', guild:'公會的慰問金', gmaster:'一壺熱茶', merboss:'一整籃水果', mayor:'村裡的慰問品', reporter:'一疊報紙', fan:'自己畫的畫', merc:'一瓶烈酒', elder:'當年的故事', rival2:'一籃水果' })[n.role] || pick(['自己做的點心', '一束花', '一籃水果']);
  ev('good', '探病', fr.map(n => `${n.name}帶了${gift(n)}`).join('、') + `來看${h.name}${pr ? '（祭司的祝福讓傷好得快一點）' : ''}`);
  say(fr.length >= 3 ? '大家都來了……原來我不是一個人' : `${fr[0].name}來看我了，好開心`);
}
function memLine(){
  const h = H(); const old = h.mem.filter(m => S.day - m.d >= 3); if (!old.length) return null;
  return memText(pick(old));
}
function memText(m){
  const h = H(), Zn = m.z != null && ZONES[m.z] ? ZONES[m.z].n : '';
  return ({
    nearDeath:pick([`還記得在${Zn}倒下那次嗎……我到現在還會夢到`, `經過${Zn}的時候，腳還是會發軟`, '差點死掉之後，我吃飯都比較認真了']), saved:pick(['那次你花大錢把我救回來，我一直記得', '我這條命，有一半是你的', '那筆救命錢，我總有一天會還你']),
    gift:`這把${WPN.n[h.wpn]}${WNAME[h.cls]}是你送的，我每天都有擦`, npcDied:`${m.n}如果還在就好了……`,
    wishOk:`上次你幫我實現「${m.n}」，真的很開心`, wishFail:`你還記得我說過「${m.n}」嗎……算了`,
    rescued:`${m.n}到現在還一直跟我道謝`, duelWin:`${m.n}最近都不敢正眼看我，哈哈`, duelLose:`總有一天我要贏回來，${m.n}你等著`,
    forced:`上次你叫我去${Zn}，害我受了重傷……這次讓我自己決定好嗎`, treasure:`我一直帶著${m.n}，感覺它會保佑我`,
    used:pick([`那次「${m.n}」……我知道你是為了事務所`, `「${m.n}」那次，我真的很難過`, `我不怪你排了「${m.n}」，只是有點累`]), familyOk:'那次你讓我馬上回家，我一直很感激', familyLate:'那天如果我直接回去就好了……', familyNo:'那天你不讓我回家……我到現在都記得', betrayed:pick(['那次醜聞，你公開跟我切割……我到現在都記得', '被你切割的那天，我才知道自己只是商品']), backed:pick(['那次醜聞你站在我這邊，我一輩子記得', '醜聞那時候，只有你沒丟下我', '我常常想，要是那時你沒力挺我，我現在會在哪']),
    champ:'拿下武鬥大會冠軍那天，我到現在還記得歡呼聲', award:'被選為年度最佳勇者那次，我偷偷哭了',
    helped:`上次幫${m.n}的忙，${m.n}到現在還會送東西來`, fought:`跟${m.n}一起出任務的那次，真的很痛快`, compDied:`${m.n}是為了救我才……我永遠不會忘記`,
    raid:'那天守住村子之後，大家看我的眼神都不一樣了', boss:'打倒骸骨魔王那天，是我人生最棒的一天', boss2:'打倒深淵魔王之後，我常常在想，接下來要做什麼', elite:`那隻${m.n}，現在想起來還會冒冷汗`, love:`認識${m.n}是我最幸運的事`,
  })[m.k] || null;
}
// ================= v8.1：對白庫（依個性換語氣，最近講過的話會避開） =================　§I7 §B4
// 語氣：開朗(cheer)、溫和(warm)、內向(shy)、嗆(blunt)
const toneOf = h => hx(h, 'X') > .62 ? 'cheer' : (hx(h, 'A') < .38 || h.trait === 'hot') ? 'blunt' : hx(h, 'X') < .38 ? 'shy' : 'warm';
const LINES = {
  thanks:{ all:['謝啦！', '好，那我去囉', '收到！', 'OK，交給我', '謝謝老闆～', '那我就照我的意思做了'],
    cheer:['讚啦！就知道你最好', '耶！那我出發了', '老闆萬歲！'], warm:['謝謝你願意讓我試試', '嗯，我會做好的'], shy:['……謝謝', '嗯……那我去了'], blunt:['早該這樣了', '行，那我自己來'] },
  trusted:{ all:['謝謝你相信我！', '你願意讓我決定，我很開心', '好，我不會讓你失望', '被信任的感覺真好'],
    cheer:['哇，老闆你人太好了吧！'], warm:['我會對自己的選擇負責'], shy:['……我、我會努力的'], blunt:['算你有眼光'] },
  backed:{ all:['……謝謝你相信我', '全世界都在罵我，只有你站在我這邊', '這份情，我記住了', '我以為你會丟下我……', '謝謝你沒有放棄我', '以後我會更小心，不會再讓你難做'],
    cheer:['老闆……我差點哭出來'], warm:['我欠你一次，真的'], shy:['……（低著頭，很久沒說話）'], blunt:['……哼，算你夠義氣'] },
  provoked:{ all:['可惡……我一定要證明給他看', '說我只會打史萊姆？走著瞧', '這口氣我先記下來', '被看不起了……', '下次見面，我會讓他閉嘴', '我不想輸給那種人'],
    cheer:['哈，等我變強嚇死他'], warm:['……算了，用成績說話吧'], shy:['……他說的好像也沒錯'], blunt:['有種當面再說一次！'] },
  rivalPush:{ all:['{n}可以，我也可以！', '我也不能輸', '好，那我也要加油了', '{n}做得到的，我一定也做得到', '被同期刺激到了', '我會追上去的'],
    cheer:['燃起來了！'], warm:['替{n}高興，也提醒我自己要加油'], shy:['……我會慢慢追上的'], blunt:['等著，{n}'] },
  scandalAsk:{ all:['……老闆，我上新聞了', '那個……報紙上寫的，有一部分是真的', '老闆，你看到今天的報紙了嗎……', '我闖禍了，對不起', '外面的人都在講我……', '我不知道事情會鬧這麼大'],
    cheer:['老闆……這次我笑不出來了'], warm:['是我的錯，我不會推給別人'], shy:['……我不敢出門了'], blunt:['那些記者根本亂寫……好啦，一半是真的'] },
  wishOk:{ all:['太好了！謝謝你老闆！', '這是我這陣子最開心的一天', '「{w}」……真的實現了耶', '我會記得今天的', '原來願望成真是這種感覺', '謝謝你把我的話放在心上'],
    cheer:['我要大叫三聲！', '今晚我請客！'], warm:['你有聽進去，我真的很感動'], shy:['……（偷偷擦了一下眼睛）'], blunt:['……算你有心'] },
  wishFail:{ all:['算了，反正你也不在乎', '……沒關係，我習慣了', '本來就不該期待的', '我說過的話，你大概早就忘了', '……沒事，下次吧', '是我想太多了'],
    cheer:['……哈哈，沒差啦'], warm:['我知道你很忙'], shy:['……'], blunt:['我就知道'] },
  retireDeny:{ all:['……好吧，再拚一年', '一年，說好的喔', '我的膝蓋說它不同意，但好吧', '……再一年就好', '你最好記得你說過的話'],
    cheer:['好啦好啦，最後衝刺！'], warm:['我懂，事務所需要我'], shy:['……嗯'], blunt:['一年後你再不放人，我自己走'] },
  selfStudy:{ all:['我報名了進修班，這週不用排我', '我自費去上進修班，這週先別找我', '鬥技場開了進修班，我去練一週', '技多不壓身，我去進修一下'] },
  stayHero:{ all:['嗯……我想再當幾年勇者', '我還不想放棄', '回老家種田？再說吧', '爸媽那邊，我會自己去說', '現在回去，我會後悔一輩子'],
    cheer:['我要當最紅的勇者再回去！'], warm:['謝謝你支持我的選擇'], shy:['……我會寫信跟他們好好講'], blunt:['我的人生我自己決定'] },
  noBuy:{ all:['好吧，不買', '嗯，聽起來確實很可疑', '……可是包裝很漂亮耶', '好啦，我不亂喝東西', '你說得對，那攤看起來就怪怪的'] },
  showLike:{ all:['還蠻好玩的！', '原來被大家注意是這種感覺', '有小朋友找我簽名耶', '下次還想再來', '大家都好熱情', '我好像有點喜歡站在台上', '主持人說我很有梗'],
    cheer:['我是不是天生明星？', '台下尖叫聲好大！'], warm:['能讓大家開心，我也很開心'], shy:['……緊張死了，但好像還不錯'], blunt:['哼，也沒那麼難嘛'] },
  showHate:{ all:['……笑到臉都僵了', '這種工作我真的不行', '我寧願去打史萊姆', '好想回家', '拜託下次別排這個', '我感覺自己像隻猴子', '主持人一直叫我耍帥……'],
    cheer:['連我都笑不出來了……'], warm:['我盡力了，但真的不擅長'], shy:['台下好多人……我腦袋一片空白'], blunt:['這種工作根本是在浪費我的時間'] },
  trialYuck:{ all:['那個藥好噁心……', '我的舌頭到現在還是麻的', '他們說副作用「很輕微」，騙人', '我再也不要當白老鼠了', '喝完一直打嗝，好丟臉'] },
  agWin:{ all:['事務所的名聲，我幫你打響了', '輕鬆完成！', '回來了，比想像中順利', '這種程度，交給我就對了', '任務完成，報告老闆', '搞定，下一個', '今天狀態不錯', '委託方還說下次指名我'],
    cheer:['完美！給我掌聲！'], warm:['大家都平安，最重要'], shy:['……順利完成了'], blunt:['太簡單了，給我難一點的'] },
  agWinHard:{ all:['完成了……這次真的差點回不來', '活著回來了，今晚要吃頓好的', '我還以為這次完蛋了', '手到現在還在抖', '……我需要睡三天', '我們辦到了，但我不想再來一次'] },
  missionWin:{ all:['任務完成！今晚要吃好一點', '搞定～比想像中簡單', '報酬入袋！', '回來了，委託人很滿意', '今天也是平安的一天', '這筆錢存起來', '委託人請我吃了一頓，超飽'],
    cheer:['輕輕鬆鬆！'], warm:['能幫上忙真好'], shy:['……完成了，有點累'], blunt:['這種委託也敢叫委託'] },
  hurtLight:{ all:['嘶…好痛，沒事，小傷', '受傷了啦…明天讓我休息', '擦破皮而已，別擔心', '被咬了一口，還好沒事', '小傷小傷，敷個藥就好'],
    cheer:['哈哈，勇者的勳章啦'], warm:['我太大意了，下次會注意'], shy:['……好痛'], blunt:['可惡，那隻怪給我記住'] },
  hurtHeavy:{ all:['老闆…我可能要躺好幾天了', '好痛…我是不是不適合當勇者', '醫生說要靜養……', '我連翻身都會痛', '……對不起，我搞砸了', '這次傷得很重'],
    cheer:['……這次真的笑不出來'], warm:['讓你擔心了，對不起'], shy:['……我好怕'], blunt:['……下次我會贏回來'] },
  restDay:{ all:['今天休假！', '終於可以睡到自然醒', '今天什麼都不做', '放假就是要賴床', '去河邊釣魚好了', '休假日最棒了', '今天要去市集晃晃', '把衣服洗一洗好了', '想去山坡上看雲', '今天要好好吃一頓'],
    cheer:['放假要去哪玩好呢！'], warm:['趁放假寫封信回家'], shy:['今天要窩在房間看書'], blunt:['今天誰都別找我'] },
  praised:{ all:['嘿嘿，被誇了', '真的嗎？我會繼續加油！', '被你這樣說，有點不好意思', '今天果然沒白拚', '再多誇兩句我也不介意喔', '好，明天也要表現給你看'],
    cheer:['我就知道我很厲害！'], warm:['謝謝你注意到'], shy:['……（耳朵紅了）'], blunt:['哼，本來就是'] },
  praisedOdd:{ all:['……你今天是不是哪裡怪怪的', '我今天什麼都沒做耶', '你是不是有事要拜託我？', '突然誇我，好可疑'] },
  cheered:{ all:['謝謝你……我好多了', '有你在真好', '嗯，我再撐一下', '聽你這樣說，心情輕鬆一點了', '原來有人在看著我啊'],
    cheer:['好！我又活過來了！'], warm:['謝謝你一直陪著我'], shy:['……嗯，謝謝'], blunt:['……我又沒怎樣'] },
  scoldSorry:{ all:['……對不起，我會改', '是我不好', '我知道了……', '下次不會了'] },
  scoldAngry:{ all:['你憑什麼罵我！', '……我已經很努力了', '你根本不知道外面有多危險', '每次都只會罵我', '那你自己去打啊'] },
  drinkCheers:{ all:['乾杯！老闆最好了', '其實……我一直很想跟你說聲謝謝', '這杯敬還活著的我們', '小莎的酒今天特別順', '再一杯！最後一杯！', '喝了酒，好像什麼煩惱都忘了'],
    cheer:['今天不醉不歸！'], warm:['能跟你這樣聊天，真好'], shy:['……其實我酒量很差'], blunt:['你請客喔，我不客氣了'] },
  favorYes:{ all:['好！我會幫到底', '交給我吧', '朋友有難，當然要幫', '小事一樁'] },
  tWant:{ all:['武鬥大會要報名了！我想參加', '今年的武鬥大會，我想試試看', '老闆，大會那個……可以報名嗎？', '我想站上那個擂台'],
    cheer:['冠軍獎盃一定很閃！'], warm:['想知道自己現在到哪個程度'], shy:['……其實我有點想去'], blunt:['我要讓全場知道誰最強'] },
  tNo:{ all:['武鬥大會？上台被打給大家看，我才不要', '我對那種表演沒興趣', '受傷了誰負責？我不想去'] },
  tSad:{ all:['……我本來很想參加的', '今年又只能在台下看了', '好吧，明年再說'] },
  tWin:{ all:['贏了！下一場！', '對手很強，但我更強', '手感來了！', '再兩場……不，再一場', '觀眾的聲音好大！'],
    cheer:['看到沒看到沒！'], warm:['對手也打得很好'], shy:['……贏、贏了？'], blunt:['太弱了'] },
  tLose:{ all:['……輸了', '差一點點', '對手真的很強', '明年我一定會回來', '……讓你失望了'],
    cheer:['哈……輸得好難看'], warm:['我盡力了，學到很多'], shy:['……（一直盯著地上）'], blunt:['裁判有問題！……算了，是我太弱'] },
  tChamp:{ all:['老闆！！我是冠軍！！', '冠軍……是我？', '這座獎盃，是我們兩個的', '我要把獎盃放在床頭'],
    cheer:['今晚全酒館我請！'], warm:['謝謝你一路陪我'], shy:['……我、我可以哭一下嗎'], blunt:['早就說了，我最強'] },
  goneBack:{ all:['我回來了……讓你擔心了', '……我只是需要一個人靜一靜'] },
};
// v20.49（開發者 12/7「參考對話台詞庫的用詞、語氣」：Claude Doc 奇幻經營遊戲 對話台詞庫）：短句、自我吐槽、「……」後面反轉補一刀。
// 照主個性分四種說話風格：just＝正經（勇敢、忠誠、探路）、vain＝傲嬌（好勝）、big＝大嗓門愛吃（熱血、急躁）、lazy＝懶散厭世（冷靜、謹慎）
const VOICE_OF = { brave:'just', loyal:'just', curious:'just', proud:'vain', hot:'big', rash:'big', calm:'lazy', careful:'lazy', timid:'just', cheery:'big' };
const voiceOf = h => VOICE_OF[(h && h.trait) || ''] || 'just';
// §I7-8 膽小、開朗有自己的說法就用，沒有才借正經、豪邁的。物件用 timid／cheery 兩格；陣列用第 5、6 格（[正經, 傲嬌, 豪邁, 懶散, 膽小, 開朗]）
const own6 = h => h && (h.trait === 'timid' || h.trait === 'cheery') ? h.trait : '';
const v6 = (o, h) => (own6(h) && o[own6(h)]) || o[voiceOf(h)];
const a6 = (L, h) => (own6(h) && L[own6(h) === 'timid' ? 4 : 5]) || L[Math.max(0, ['just', 'vain', 'big', 'lazy'].indexOf(voiceOf(h)))];
Object.assign(LINES, {
  go:{ all:['好！那我出發囉', '那我去{z}看看！', '出門囉，晚餐等我'],
    just:['我出發去{z}了。路程分三段，第一段是走出村口。', '我出門了。晚餐前回來，我跟神殿的鐘對過時間了。', '出發前確認一下。村口出去，是往左還是往右？'],
    vain:['走了啦，不用送。……你也別整天坐著，起來走走。', '晚餐要等我啦。不是想跟你吃，是怕你又隨便吃。', '去{z}？好啦。……回來再跟你說那邊什麼樣子。'],
    big:['出門打架囉！晚餐要有肉！', '我去{z}了！！背包塞太滿，扣子又崩掉一顆……走了！！', '便當我帶了兩個，一個是點心。'],
    lazy:['……出門了。下班時間我會準時回來。', '{z}啊……來回走路算工時嗎？', '我去{z}了。路我昨晚就畫好了，可以少走一段。'], timid:['我出門了……回來的路，我昨晚就先想好了。', '那、那我去{z}看看……只是看看，看完就回來。', '我去了……你在家記得把窗戶關好，換我擔心你。'], cheery:['出發囉！我跟早上的太陽說好了，它負責照路。', '去{z}囉！那邊的路應該想我想很久了。', '晚餐等我喔。我會用「老闆，我好餓」這句開門。'] },
  off:{ all:['收工！', '今天到這裡，回去吃飯'],
    just:['收工。收工。今天打倒的，我都數過了。', '……哈。回程時影子比我先到村子，所以我笑了。'],
    vain:['村子今天很和平，收工。你也能早點睡了吧？', '衣服弄髒了，別、別盯著看！洗衣服我自己來。'],
    big:['收工！肚子餓到可以吃下一頭野豬！', '回家吃飯！今天打得好爽！'],
    lazy:['下班。一分鐘都不會多留。', '收工……這是我今天最熟練的技能。'], timid:['收、收工了……回去的路比較黑，我先點火把。', '今天到這裡就好。不是我怕喔，是樹影開始變長了。'], cheery:['收工！今天的我已經賣完了，明天請早。', '回去吃飯囉。腳說它下班了，我只好陪它。'] },
  lunch:{ all:['午餐時間！', '先吃個便當', '肚子餓了，休息一下', '今天的便當是{b}'],
    just:['午休。附近有一隻貓，我問過牠，牠不吃飯糰。', '我找了一截樹樁。坐之前有先拍兩下，算是打招呼。'],
    vain:['午休啦，又不是偷懶。……吃快點，早點回去找你。', '我又沒有挑位子。……只是坐這裡，看得到公會的屋頂。'],
    big:['午餐！！帶了十人份……沒人跟我搶，有點寂寞。', '便當吃完了。第二個便當也吃完了。'],
    lazy:['午休。這是合約保障的權利。', '吃飯的時候，怪物也該下班吧。'], timid:['先吃飯……我背對大石頭坐，後面就不會有東西。', '今天是{b}……我先看一下裡面……好，沒有東西在動。'], cheery:['午餐時間！我宣布這根倒下的樹是今天的餐桌。', '今天是{b}！我跟它打招呼，它沒回，大概害羞。'] },
  rain:{ all:['這點雨算什麼！'],
    just:['雨很大，但不影響任務。漏水的只有左腳，右腳正常。', '這點雨不算什麼。我問過路邊的青蛙，牠也同意。'],
    vain:['這點雨算什麼！……你出門有帶傘吧？', '淋一點雨又不會怎樣。倒是你那邊屋頂，有沒有在漏？'],
    big:['下雨就是天然的洗澡！吼！', '雨聲好大，聽不到我肚子叫，剛好。'],
    lazy:['下雨天打怪，這要加錢。', '雨天適合躺著，不適合工作。我只是說說。'], timid:['這點雨……沒關係，我比較怕打雷，現在還沒有。', '我沒事，只是濕了。不知道你那邊有沒有下……'], cheery:['下雨了！天空在幫我洗武器，免費的。', '雨好大，我決定今天是「頭髮自己捲」紀念日。'] },
  chest:{ all:['有寶箱！', '是{c}！', '寶箱！我最喜歡開寶箱了', '今天運氣不錯'],
    just:['有寶箱。我先敲了三下，沒有人回應，裡面是{c}。', '是{c}。……哈。蓋子嘎了一聲，好像在說請拿。'],
    vain:['是{c}。哼，我又用不到，你拿去啦。', '才不是特地繞路找的！是{c}啦，帶回去給你看。'],
    big:['寶箱！裡面有肉乾嗎！', '是{c}！吼吼吼！'],
    lazy:['寶箱。今天終於有一件好事。', '{c}……希望裡面是錢，不是任務。'], timid:['有寶箱……先敲敲看，裡面不會有東西回敲吧？', '是{c}……真的是給我的嗎？我再看一次。'], cheery:['哇，{c}！我猜了半天，沒有一個猜對，太好了。', '寶箱！我先跟它握個手，它嘴巴閉得好緊。'] },
  mimic:{ all:['寶箱……咬人！？', '這不是寶箱，是寶箱怪！'],
    just:['……這個寶箱有牙齒。一共二十六顆，我剛才被咬時數的。', '請鬆口。這樣不對，你是寶箱，應該被打開才對。'],
    vain:['才、才沒有嚇到！……下次你開寶箱前，先叫我。', '不准咬，聽到沒！還好開它的是我，不是你。'],
    big:['寶箱咬我！我也要咬回去！', '這寶箱有牙齒！……能吃嗎？'],
    lazy:['……我就知道，天下沒有白撿的寶箱。', '寶箱怪。今天果然還是上班日。'], timid:['寶箱有、有牙齒……我剛剛還差點跟它說謝謝。', '我早就覺得它太新了……手還是自己伸出去。'], cheery:['這寶箱好熱情，我還沒開，它就先開了。', '我本來要說「你好呀」……它先張嘴了。'] },
  mimicWin:{ all:['寶箱怪裡面真的有寶物！', '嚇死我了……不過有賺到'],
    just:['寶箱怪不動了。我向牠道謝之後，才把寶物拿出來。', '打贏了，裡面真的有寶物。我把牠的牙印也記進紀錄了。'],
    vain:['嚇、嚇一跳而已！……寶物先放你那邊，我拿著會弄丟。', '有賺到就好啦。……也不是不能分你一半。'],
    big:['打贏了！裡面沒有肉！……但有裝備，也行。', '啊？！寶箱咬我！……打贏了，裡面真的有寶物！！'],
    lazy:['寶箱怪的寶物，算這個月的獎金嗎？', '解決了。下次請寶箱先自我介紹。'], timid:['裡面真的有東西……是給我的嗎？可以拿嗎？', '寶物我先抱著，手等一下再抖。'], cheery:['咬我一口，賠我一箱寶物，這筆生意划算。', '嘿嘿，原來它是在幫我保管寶物。'] },
  lvUp:{ all:['我變強了！', '升級了！', '感覺力氣變大了'],
    just:['升級了。水桶現在提得動兩桶，以前是一桶半。', '我變強了。請問是哪一部分變強，公會會發說明嗎？'],
    vain:['變強了又怎樣。……這樣你就不用一直替我擔心了吧。', '力氣大一點而已。事務所的重東西，以後都留給我搬。'],
    big:['升級了！晚餐要加一塊肉！', '變強了！！剛剛拍樹想打氣，樹倒了。抱歉啊樹。'],
    lazy:['升級了。可以更快打完，更早下班。', '變強了。這樣是不是可以少打幾隻？'], timid:['變、變強了……我再握一次拳看看。', '力氣變大了……這樣下次就能把別人拉出來了。'], cheery:['拳頭偷偷長大了一號，回去給你量量看。', '升級了！我的影子好像也長高一點。'] },
});
// 每組台詞額外照主個性加一種說法（就算這組沒有特別寫，也照舊）
for (const k of ['thanks', 'missionWin', 'agWin', 'hurtLight', 'hurtHeavy', 'restDay', 'praised', 'cheered', 'provoked']) Object.assign(LINES[k], ({
  thanks:{ just:['收到。我複述一次：先去，再做，最後回來。沒有問題。', '好的，交給我。出發前我會把你說的話寫在手背上。'], vain:['好啦好啦，我去就是了。你交代的，我又不會不做。', '才不是因為是你介紹的才接！……好啦，我去了。'], big:['好！做完可以吃肉嗎！', '交給我！吼！'], lazy:['好。這個有算在工時裡吧？', '……知道了。這要加錢，但我先做。'], timid:['好……我去。萬一不行，可以先回來問你嗎？', '收到。我先把退路畫在地圖上，再出發。'], cheery:['收到！我的腳已經先轉向門口了。', '謝謝老闆～我學你說：「交給你了。」好，收到。'] },
  missionWin:{ just:['任務完成。委託人說了三次謝謝，我都有回禮。', '完成了，比預計的簡單。……哈。因為我預計得太難了。'], vain:['報酬一枚都沒少。……今晚你也吃好一點啦。', '沒什麼了不起啦。今天也平安回來了，這樣你滿意了吧。'], big:['任務完成！委託人請我吃了三碗飯！', '打完了！肚子好餓！'], lazy:['完成了。請款單我放你桌上。', '任務結束。我的下班時間也開始了。'], timid:['回來了。委託人有笑……我偷看好幾眼，是真的。', '完成了……路上都沒事，連影子都很乖。'], cheery:['任務完成，報酬入袋，錢包今天胖了一圈。', '搞定！簡單到我有點想再去一次。'] },
  agWin:{ just:['任務完成。事務所的名字，我在路上向四個人介紹過了。'], vain:['這種程度又沒什麼。事務所的招牌，總不能讓你丟臉嘛。'], big:['打完了！好爽！還有嗎！'], lazy:['完成。下一件可以排在下個月嗎？'], timid:['事務所的名字，我有大聲說喔……以我來說算大聲。'], cheery:['報告老闆！任務完成，事務所的名字我念得好響亮。'] },
  hurtLight:{ just:['擦破了一點皮。我已經清洗、上藥、包好，照這個順序。', '被咬了一口。牠應該不是故意的，我還是跟牠說了不行。'], vain:['小傷啦，你幹嘛那個表情。……好啦，藥你幫我塗。', '才、才不痛！明天休息一天，你也順便休息啦。'], big:['才這點傷！吼！……可以幫我吹一下嗎。', '被抓了一下，那隻我晚點要吃掉。'], lazy:['受傷了。這算職災吧。', '被劃一下而已。藥我出門前就塞在口袋了。'], timid:['嘶……沒事，小傷。是血自己先嚇到我的。', '我沒事……就是藥敷上去，換我想哭一下。'], cheery:['受了點小傷，還好傷到的是我比較不常用的那邊。', '擦破皮而已，哈哈……先不說這個，那邊的雲好圓。'] },
  hurtHeavy:{ just:['醫生說要靜養。我會照做。……我不知道怎麼做才對。', '我要躺幾天。這期間的委託，請先幫我一件一件記著。'], vain:['……不用說話。陪我一下就好。', '連翻身都會痛。……別走太遠就好。'], big:['……痛死了。可以多給我一份肉嗎。', '我不怕痛！……我只是現在不想講話。'], lazy:['傷成這樣，這個月的業績就算了吧。', '我要躺著。這次是真的，不是偷懶。'], timid:['我沒事……只是要先躺一下，躺很久的那種一下。', '對不起，要躺一陣子了……晚上蠟燭可以先別吹嗎？'], cheery:['我現在是一塊很認真的木板，翻面要先預約。', '躺著我最拿手了，嘿嘿……欸，窗外那隻鳥又來了。'] },
  restDay:{ just:['今天休假。「什麼都不做」已排進行程，正在執行。'], vain:['放假就是要賴床啦。你也別整天坐在桌子前面。'], big:['放假！吃到飽！吼！'], lazy:['今天是我最喜歡的日子。什麼都不做的日子。'], timid:['今天不用出門……門閂確認過了，被子也拉到鼻子了。'], cheery:['今天我要跟床好好聊一整天。'] },
  praised:{ just:['謝謝。是哪一部分做得好？我想記下來，下次照做。'], vain:['少、少來了！……剛剛那句，你再說一次。'], big:['嘿嘿！被誇了！可以加肉嗎！'], lazy:['……呵。你看到的那部分，還不是最好的。'], timid:['你、你突然誇我……我會一路想到睡著。'], cheery:['被誇了耶。我要把這句夾在口袋裡，下雨天拿出來看。'] },
  cheered:{ just:['我好多了。剛才那段話，請讓我抄下來，以後照著用。'], vain:['誰要你多嘴。……不過，再坐一下也可以。'], big:['你人真好！我留一塊肉給你！只咬了一口！'], lazy:['……好啦，再撐一下。就一下。'], timid:['嗯……我再撐一下。你在的話，好像比較不怕黑了。'], cheery:['聽完肩膀輕了一半，另一半我留著當紀念。'] },
  provoked:{ just:['他說我只會打史萊姆。這樣不對。我回去列一張清單給他。'], vain:['隨便他怎麼說啦。……下次讓他看看，你挑的人沒有錯。'], big:['叫他出來！！……桌子拍裂了。先賠桌子，再找他。'], lazy:['讓他說。說完他也不會幫我付房租。'], timid:['他說我只會躲……我是會躲，可是我也會回來。'], cheery:['他說得真好笑，我記下來了，連標點都記。'] },
})[k]);
// v20.91（開發者 12/8「每個人的口氣更有獨特性」）：主個性的說法 ×3、性格小語氣 ×1、大家都會說的 ×1（主個性寫得少時，大家都會說的比例自然變高）
let vPool = (e, vk, tn) => { const V = e[vk] || []; return [...V, ...V, ...V, ...V, ...V, ...(e[tn] || []), ...e.all]; };   // v20.94：主風格 ×5（開發者「四種人太相似」）
function voLine(key, v){ const h = H(), e = LINES[key]; if (!e || famHush(key)) return ''; const vk = voiceOf(h), tn = toneOf(h), pool = vPool(e, vk, tn); let t = pickS(pool); if (v) Object.keys(v).forEach(k => { t = t.split('{' + k + '}').join(v[k]); }); return t; }
function pickS(arr){
  if (S && H()) arr = famPick(arr);   /* §B7 先看家人紀錄 */
  arr = ftDry(arr);   /* §A3-9-1 噴水池結冰的月份 */
  const rec = (S && S.recentL) || [], fresh = arr.filter(t => !rec.includes(t));
  return pick(fresh.length ? fresh : arr);
}
function L(key, v){
  const e = LINES[key]; if (!e || famHush(key)) return '';
  const tn = toneOf(H()), vk = voiceOf(H()), pool = vPool(e, vk, tn);   // v20.49：加上主個性的說法；v20.91 改成主個性的說法佔大多數（vPool）
  let t = pickS(pool);
  if (v) Object.keys(v).forEach(k => { t = t.split('{' + k + '}').join(v[k]); });
  return t;
}
// 閒聊素材
const SEASON = [
  ['新年快到了，要不要包紅包給我？開玩笑的', '過年想回家吃團圓飯', '鞭炮聲好吵，史萊姆都嚇跑了'],
  ['天氣好冷，被窩好難離開', '下了好大的雪，草原都白了', '冬天的燉肉特別好吃'],
  ['春天了，河邊的花開了', '祭典快到了，村子好熱鬧', '春雨下個不停，鞋子都濕了'],
  ['最近好多人在種田', '櫻花……不對，是桃花，開得好漂亮', '春天的風好舒服，想睡午覺'],
  ['梅雨季，衣服都晾不乾', '最近一直下雨，森林好滑', '雨天的酒館人特別多'],
  ['天氣開始變熱了', '晚上的螢火蟲好多', '好想吃冰'],
  ['熱死了，盔甲裡面都在蒸', '今天在河裡泡了好久', '夏天的魔物也很沒精神的樣子'],
  ['颱風要來了，大家在綁屋頂', '好熱……想去王都吹冷風魔法', '西瓜好甜'],
  ['秋天了，晚上開始有點涼', '麥子收成了，麵包店的麵包特別香', '中秋快到了，想吃月餅'],
  ['楓葉紅了，森林好漂亮', '秋天的天空好高', '最近胃口好好'],
  ['風好大，帽子差點被吹走', '天黑得好早', '收成祭結束了，有點寂寞'],
  ['年底了，大家都在結帳', '今年就要結束了，好快', '想想今年做了什麼……'],
];
const ROLE_TALK = {
  tavern:['{n}的燉肉又漲價了', '{n}偷偷多給我一塊肉', '{n}說我喝酒的樣子很像他弟弟', '{n}今天心情好像不錯'],
  smith:['{n}說我的武器保養得太差', '{n}又在念現在的年輕人', '{n}的打鐵聲，聽了很安心'],
  villager:['跟{n}聊了很久', '{n}說我最近氣色{c}', '{n}約我下次一起去祭典', '{n}送了我一點吃的', '在路上遇到{n}，聊了一下近況'],
  guild:['{n}偷偷告訴我，最近有好委託', '{n}櫃台前排了好長的隊', '{n}說公會的咖啡難喝到想辭職'],
  priest:['{n}說要我多愛惜自己', '去神殿的時候，{n}幫我祈福了', '{n}說每個勇者他都記得名字'],
  mayor:['{n}又在廣場演講了，好長', '{n}說村子能平安都要謝謝勇者', '{n}在煩惱水車的事'],
  reporter:['{n}一直想採訪我', '{n}問我理想型是什麼，我才不說', '{n}說下期週報要做勇者特輯'],
  fan:['{n}今天又跟在我後面', '{n}拿木劍說要跟我比劃', '{n}問我怎樣才能變強'],
  merc:['{n}說他以前在北方打過龍，八成是吹牛', '{n}教了我一招保命的技巧', '{n}說錢比命重要，我不太同意'],
  rival2:['在公會遇到{n}，聊了一下彼此的經紀人', '{n}說他的經紀人很嚴格', '{n}約我哪天一起出任務'],
  elder:['{n}又在講當年打魔物的故事', '{n}說我出手的角度不對', '{n}說，勇者最重要的是活著回來', '{n}的膝蓋好像越來越不好了'],
  merchant:['阿可又在推銷奇怪的東西', '阿可說有一筆穩賺不賠的生意，聽起來好可疑'],
};
const GOSSIP = ['欸你知道嗎？{t}', '村子裡都在說：{t}', '聽說{t}……', '{t}，大家都在聊這件事'];
const MORE_TALK = {
  high:['今天天氣真好！', '老闆，我覺得我越來越強了', '鎮上的麵包店出新口味了', '今天的風好舒服', '我今天一口氣打了好多隻！', '最近覺得當勇者真不錯', '今天走路都想哼歌', '早餐的蛋是雙黃的，好兆頭', '我覺得今天做什麼都會成功', '有個小孩說我很帥，哈哈', '好想把今天的心情存起來'],
  low:['……', '當勇者到底是為了什麼', '好累喔', '我好像什麼都做不好', '今天不想說話', '如果當初沒當勇者就好了', '最近看什麼都灰灰的', '吃飯也覺得沒味道', '我是不是讓大家失望了', '別問我，我也不知道怎麼了'],
  mid:['今天也平安回來了', '晚餐吃什麼好呢', '欸，你覺得我該換把武器嗎', '酒館的燉肉漲價了', '最近村子好熱鬧', '昨天夢到自己變成史萊姆', '靴子破了一個洞', '老闆，你小時候想當什麼？', '我最近在練左手拿武器', '王都的人都在穿什麼啊', '鄰居家的狗一直跟著我', '我在想要不要養隻貓', '聽說王都開了一間很貴的餐廳'],
  morning:['早安，老闆', '今天也要努力了', '昨晚睡得不太好……'],
  night:['今天辛苦了', '晚上的村子好安靜', '星星好多'],
  old:['最近爬個坡就會喘', '腰好痠……年紀到了嗎', '看到新來的冒險者，覺得自己老了', '年輕時候的傷，下雨天會痛'],
  rich:['口袋有錢，心裡踏實', '我在考慮要不要買間小房子'],
  broke:['我口袋快空了……', '這個月只能啃樹皮了', '月底了，只能吃麵包配水'],
  trustHi:['老闆，跟你一起工作我很放心', '其實我很慶幸簽的是你', '有什麼事，我第一個想到的就是跟你說'],
  trustLo:['你是不是只把我當賺錢工具？', '……你有在聽我說話嗎', '我有時候不知道你在想什麼'],
  tired:['最近晚上都睡不好', '我常常夢到被怪物追', '肩膀好僵', '再這樣下去我會撐不住'],
};
function chatterV8(){
  const h = H(), r = Math.random();
  // 村子的消息
  const nw = (S.news || []).filter(x => S.day - x.d <= 3);
  if (nw.length && r < .25) { const x = pick(nw); say(pickS(GOSSIP).replace('{t}', x.t)); return true; }
  // 身邊的人
  const ppl = S.npcs.filter(n => n.alive && n.aff >= 25 && n.id !== h.partner && ROLE_TALK[n.role]);
  if (ppl.length && r < .5) { const n = pick(ppl); say(pickS(ROLE_TALK[n.role].filter(t => !(youth(h) && /喝酒/.test(t)))).replace('{n}', n.name).replace('{c}', h.sta < 40 ? '很差' : '不錯')); return true; }
  // 季節
  if (r < .62) { say(pickS(SEASON[S.day % 12])); return true; }
  return false;
}
function moodLine(h){
  const hr = hourOf(); const pools = [h.mood > 70 ? MORE_TALK.high : h.mood < 30 ? MORE_TALK.low : MORE_TALK.mid];
  if (hr < 9) pools.push(MORE_TALK.morning); else if (hr > 19) pools.push(MORE_TALK.night);
  if (careerK(h) >= .6) pools.push(MORE_TALK.old);
  if (youth(h) && MORE_TALK.young) pools.push(MORE_TALK.young);   // v22.77：少年自己的閒聊（talk_daily.js）
  if (h.wallet > 1500) pools.push(MORE_TALK.rich); else if (h.wallet < 15) pools.push(MORE_TALK.broke);
  if (h.trust > 80) pools.push(MORE_TALK.trustHi); else if (h.trust < 35) pools.push(MORE_TALK.trustLo);
  if (h.stress > 70 || h.burn > 60) pools.push(MORE_TALK.tired, MORE_TALK.tired);
  return pickS(pick(pools));
}

const VOICE = {   // v19.0：想要的人生改奇幻版，不用現代用語
  seiko:['今天的晚霞好漂亮', '好想買那件新披風喔……', '人生就是要對自己好一點', '下次放假想去泡溫泉', '酒館新來的甜點我一定要再吃一次', '賺錢就是要花在讓自己開心的地方', '王都新開的酒館，聽說要排三個月', '我買了一個很可愛的錢袋，裡面沒錢', '存錢？那是什麼，能吃嗎', '今天犒賞自己一下好了'],
  etf:['這個月又存了一點，離買房子更近了', '最近看了一間房子，好貴……', '能省則省', '我想買一點商會的股份', '酒館好貴，我自己帶便當', '王都的房子又漲了，我是不是永遠買不起', '每個月固定存一筆，不能少', '記帳記了三年，沒有一天斷過', '別人在吃大餐，我在算利息', '等我老了，就要去海邊住'],
  slash:['朋友又介紹了一件私活給我', '我在想要不要多學一門手藝', '被綁在一個地方好悶', '自己接活比較自在', '下週有件私活，可以排開嗎', '我最近在幫吟遊詩人寫歌詞', '雞蛋不要放在同一個籃子裡', '當勇者只是我的其中一個身分', '我在想要不要擺個小攤子賣護身符', '自由比穩定重要'],
  cert:['我在讀新的戰鬥教本', '拿到騎士團的認證，身價會不一樣吧', '最近練的招式終於成功了', '公會有新的講習，好想去', '多學一點總沒錯', '我在整理戰鬥筆記，已經第三本了', '下次轉職考試我一定要過', '師父說我的理論很好，實戰還差一點', '想去王都的騎士學院旁聽', '聽說東邊山上有個隱居的劍聖'],
  health:['今天有好好睡飽', '我開始每天喝藥草茶', '身體是一切的本錢', '別排太晚的工作喔', '最近在學靜坐', '今天早起跑了一圈', '賺再多錢，躺在床上也花不到', '我戒酒第三十天了', '藥師說我的脈象很穩', '等存夠了，我要回鄉下種田'],
  filial:['媽寫信問我有沒有吃飽', '寄回家的錢，爸說拿去修屋頂了', '過年一定要回家', '我爸以前也是勇者喔', '好想吃媽煮的菜', '弟弟考上學院了，學費我來出', '阿嬤說她每天都在拜拜保佑我', '爸的腰又痛了，想寄藥回去', '家裡的田今年收成不好', '我是長子，總要扛起來'],
  shop:['我在想店名要叫什麼', '等我開店，第一個客人一定是你', '鐵匠老葛說開店沒那麼簡單', '今天又存了一點開店的錢', '我想賣自己打的劍', '酒館老闆教我怎麼算進貨', '店面租金好貴……', '開店的話，招牌要掛大一點', '你說賣武器好還是開酒館好？', '有一天我會當老闆的'],
};
function chatter(){
  const h = H();
  if (typeof HABITS !== 'undefined' && HABITS.length && chance(.15)) { if (h.habit == null || !HABITS[h.habit]) h.habit = Math.floor(Math.random() * HABITS.length); say(pickS(HABITS[h.habit].L)); return; }   // v22.78 小習慣（habit.js）
  if (VOICE[h.goal] && !(typeof LW !== 'undefined' && LW.is('湯', h) && h.lw.s < 2) /* §B8-1：還沒跟你說想開店 */ && chance(.22)) { say(pickS(VOICE[h.goal])); return; }
  if (h.mem.length && chance(.3)) { for (let k = 0; k < 4; k++) { const l = memLine(); if (l && !(S.recentL || []).includes(l)) { say(l); return; } } }
  const pa = h.partner && npc(h.partner);
  if (pa && !(typeof CKB !== 'undefined' && CKB.fight(h)) && chance(.3)) { say(pickS([`${pa.name}今天做了便當給我`, `${pa.name}叫我別太拚`, `等存夠錢，想帶${pa.name}去王都玩`, `${pa.name}說我打呼很大聲`, `昨天跟${pa.name}吵架了，為了誰洗碗`, `${pa.name}幫我把披風補好了`, `出門前${pa.name}一直叮嚀我要小心`, `${pa.name}說想養一隻狗`,
    ...(kidBaby(h) ? [`${h.child.name}今天會叫我了！`, `${h.child.name}說長大要當勇者，我不太想`, `${h.child.name}發燒了，昨晚都沒睡`, `${h.child.name}畫了一張我打怪的圖`] : kidHere(h) ? [`${h.child.name}最近長好快`, `${h.child.name}說想跟我學怎麼打怪`, `${h.child.name}昨天幫家裡做了晚飯`] : [])])); return; }
  if (chance(.55) && chatterV8()) return;
  say(moodLine(h)); return;
  const lines = h.mood > 70 ? ['今天天氣真好！', '老闆，我覺得我越來越強了', '鎮上的麵包店出新口味了', '今天的風好舒服', '河邊的花開了', '我今天一口氣打了好多隻！', '最近覺得當勇者真不錯'] : h.mood < 30 ? ['……', '當勇者到底是為了什麼', '好累喔', '我好像什麼都做不好', '今天不想說話', '如果當初沒當勇者就好了'] : ['今天也平安回來了', '晚餐吃什麼好呢', '欸，你覺得我該換把武器嗎', '酒館的燉肉漲價了', '最近村子好熱鬧', '老葛說他想收徒弟', '昨天夢到自己變成史萊姆'];
  if (h.stress > 70) lines.push('最近晚上都睡不好', '我常常夢到被怪物追');
  if (h.trust < 35) lines.push('你是不是只把我當賺錢工具？');
  if (h.wallet < 15) lines.push('我口袋快空了……');
  say(pickS(lines));
}

// ================= v4：勇者自己的錢 =================　§G4 §錢-2
// §錢-5：結婚、小孩、買房子的先後（礦坑起）
function lifeTarget(h){
  if (h.partner && !h.married && !h.wedOn && h.goal !== 'seiko') return { k:'wedding', n:'婚禮基金', t:1000 + h.lv * 40 };
  if (h.married && !h.child && !h.readyKid && h.kidWish === 'want') return { k:'child', n:'育兒基金', t:1800 + h.lv * 50 };
  if (!h.house && (h.lv >= 10 || h.goal === 'etf')) return { k:'house', n:'買房子', t:8000 + h.lv * 100 };
  return null; }
function saveTarget(h){
  // v21.21（錢-2 ⑧）：存大錢金額調高、不只存錢型的人會想買房子
  if (typeof ydOn === 'function' && ydOn(h)) { const t = lifeTarget(h); if (t) return t; } else {   // §錢-5：礦坑起先結婚、小孩，再買房子（每一種人生目標都會買）
  if (h.goal === 'etf' && !h.house) return { k:'house', n:'買房子', t:8000 + h.lv * 100 };   // v21.99（開發者 12/15）：買房 5,000 → 8,000 起，比馬（5,000）貴
  if (h.partner && !h.married && !h.wedOn && h.goal !== 'seiko') return { k:'wedding', n:'婚禮基金', t:1000 + h.lv * 40 };
  if (h.married && !h.child && !h.readyKid && h.kidWish === 'want') return { k:'child', n:'育兒基金', t:1800 + h.lv * 50 };
  if (!h.house && h.lv >= 10 && h.goal !== 'seiko' && (h.married || dw(h, 'family') || dw(h, 'saving'))) return { k:'house', n:'買房子', t:8000 + h.lv * 100 };
  }
  // §錢-5（方絢 12/24）：走到礦坑起，大事做完 → 房子加蓋 → 退休金排最後（js/yard.js）
  const yd = typeof ydTarget === 'function' ? ydTarget(h) : undefined; if (yd !== undefined) return yd;
  if (h.goal === 'etf') return retTarget(h, 1);
  return dreamOf(h);
}
// hold＝先存著、錢夠了也不說想退休（走到海岸、加蓋都做完以前）
const retTarget = (h, hold) => ({ k:'retire', n:'退休金', t:Math.round((5000 + h.lv * 250) * (h.richMul || 1)), hold });
// v17.97：人生大事——錢包存夠了，勇者自己去完成的夢想（一個做完換下一個）
// §B4-大（方絢 12/31）：每件做完那句話拆到 line；你在的時候改由 bigperk.js 等他在村子、你也在才開口，演完才說（演出裡講過就不重講）
const DREAMS = [
  { k:'parents', n:'幫爸媽蓋新房子', t:h => 4000, ok:h => !famGone(famOf(h).dad) && !(famOf(h).home === 'village' && famMomGone(h)) && (h.goal === 'filial' || hx(h, 'A') > .6 || dw(h, 'family')),
    done(h){ adj('mood', 20); adj('stress', -20); }, line:h => famMomGone(h) ? FAM_SAY.house : '爸媽住進新房子那天，媽媽哭了。我也是。' },
  { k:'travel', n:'環遊大陸一趟', t:h => 3500, ok:h => h.trait === 'curious' || hx(h, 'O') > .6,
    done(h){ adj('mood', 25); adj('stress', -25); gainExp(expNeed(h.lv) * .3); h.goneDays = 2; setAct('gone'); say('老闆，我出去走走兩個禮拜！回來說故事給你聽'); } },
  { k:'tavern', n:'和朋友合開一間酒館', t:h => 7000, ok:h => !youth(h) && (hx(h, 'X') > .6 || hasP(h, 'drinker') || h.goal === 'seiko'),   // v21.51：少年不開酒館
    done(h){ h.ownTavern = 1; adj('mood', 20); affAdd('tao', 10); }, line:h => '酒館開張了！以後喝酒不用錢……開玩笑的，還是要付' },
  { k:'school', n:'捐錢讓村子的孩子念書', t:h => 5000, ok:h => hx(h, 'A') > .5 || dw(h, 'idealism'),
    done(h){ repAdd(8, `${h.name}捐錢讓孩子念書`); S.npcs.forEach(n => { if (n.alive && !n.dark) n.aff = Math.min(100, n.aff + 3); }); adj('mood', 15); }, line:h => '看到小孩子抱著新書念書，覺得打了這麼多年怪都值得了' },
  { k:'dojo', n:'開一間武館', t:h => 6000 + h.lv * 100, ok:h => h.lv >= 20,
    done(h){ S.dojo = 1; addFame(20); adj('mood', 18); }, line:h => '武館開了！以後村子裡的新人，我來教' },
  { k:'statue', n:'在廣場立自己的銅像', t:h => 9000, ok:h => dw(h, 'status') || hx(h, 'X') > .65,
    done(h){ addFame(50); adj('mood', 25); }, line:h => '銅像揭幕了！……做得比我本人帥一點' },
  { k:'orphan', n:'資助孤兒院', t:h => 4000, ok:h => true,
    done(h){ repAdd(5, `${h.name}資助孤兒院`); infamyAdd(-10, '資助孤兒院'); adj('mood', 15); adj('stress', -10); }, line:h => '院長說孩子們都在畫我的樣子。' },
];
function dreamOf(h){
  if (h.lv < 15 || h.wallet < 2500) return null;
  const d = DREAMS.find(x => !(h.dreams || []).includes(x.k) && x.ok(h)); if (!d) return null;
  return { k:'dream', dk:d.k, n:famTxt(d.n), t:Math.round(d.t(h) * 1.5), dream:1 }; }
const WHY = h => ({ seiko:'人生苦短，對自己好一點', etf:'雖然很心痛', slash:'接私活也需要好裝備', cert:'這樣就能接更危險、更賺的委託', health:'安全第一', filial:'寄完家裡的錢，這是剩下的', shop:'這算是開店前的練習' })[h.goal] || '';
// 鐵匠報價：老葛越貪心、你們看起來越好坑、他今天心情越差，價錢越高；交情好會打折
function quote(base, who){
  const n = npc('chen'), h = H();
  if (!n || !n.alive) return { p:Math.round(base * 1.15), why:byeNm('老葛不在了，只能跟外地商人買，貴 15%') };
  const greed = 1 - hx(n, 'H');
  const naive = who === 'hero' ? clamp((h.lv < 6 ? .6 : .2) + (S.day - h.born < 12 ? .2 : 0) + (h.wallet > base * 3 ? .3 : 0), 0, 1) : .25;
  const disc = 0;   // v18.56（12/2 開發者「不折扣了」）：交情不再打折
  const m = (1 + greed * naive * .6) * (1 - disc) * (n.grumpy ? 1.1 : 1);
  const why = [n.grumpy ? '老葛今天心情很差' : '', greed * naive > .25 ? `看${who === 'hero' ? H().name : '你'}好坑，抬了價` : '', disc > .03 ? '交情好打了折' : ''].filter(Boolean).join('、');
  return { p:Math.round(base * m), why:why || (m > 1.01 ? '老葛習慣多算一點' : '照定價'), m };
}
// 跛腳的自己買輔具（買了回傳 true）
function aidBuy(h){ if (!hasP(h, 'lame') || (h.aid || 0) >= 2 || careHas('caid') /* 12/24：你已經付錢、等著拿給他，他就不自己買 */) return false; const c = [300, 2000][h.aid || 0];
  if (!(h.wallet >= c * ((h.aid || 0) ? (h.goal === 'cert' || h.goal === 'health' ? 1.2 : 2) : 1.3))) return false; h.wallet -= c; h.aid = (h.aid || 0) + 1; ev('good', '輔具', `${h.name}用自己的錢買了${['', '拐杖', '魔導義足'][h.aid]}`); if (!offline) say(h.aid === 1 ? '有了拐杖，走路輕鬆多了' : '這個義足好厲害，幾乎跟以前一樣了'); return true; }
// 剛受重傷、還沒躺下那一刻說的話：只喊痛，不提醫生、祭司、病床（那些等躺好、醫生看過才說，both.js lameTick）
const HURT_OW = { just:['……我回來了。今天的報告，請讓我明天再交。', '擡我回來的人，一共兩位。請幫我……謝謝他們。'], vain:['別看了，也別走。陪我一下。', '……先別跟別人說。只要你知道就好。'], big:['……痛死了。可以多給我一份肉嗎。', '好痛！我的腳不聽話了！'], lazy:['……好痛。可以不要走路嗎。', '傷成這樣，這個月的業績就算了吧。'], timid:['好、好痛……我、我還在嗎……？', '不要怕……不要怕……我在跟自己說……'], sunny:['嘿嘿……好像，玩得太大了……', '沒事沒事！……只是，有點站不起來。'] };
const hurtOw = () => pickS(HURT_OW[tnVoice(H())] || HURT_OW.just);
function heroShop(){
  const h = H(); if (!GOALS[h.goal]) h.goal = V3MAP[h.goal] || pickGoal(h.trait);
  const tgt = saveTarget(h);
  if (tgt && h.wallet >= tgt.t) {   // §F5-婚 v23.13（方絢 12/23）：在一起滿 3 個月才求婚；錢先不扣，等他在村子、沒受傷、你也在，才真的去（下面 wedTick）
    if (tgt.hold || tgt.k === 'yard' || (tgt.k === 'dream' && !offline && typeof bpDreamTick === 'function') /* §B4-大：七件大事等他在村子、你也在，走到你面前說了才扣錢（bigperk.js） */) {}   /* §錢-5：加蓋等他人在村子、跟你說完才開工（yard.js ydTick）；退休金還不到時候先存著 */ else if (tgt.k !== 'wedding') { reachTarget(tgt); return; } else if (wedOld(h) && !h.wedGo && !h.wedOn) h.wedGo = { id:h.partner, fund:1 }; }
  if (tgt && tgt.k === 'house' && h.wallet > tgt.t * .5) clue('什麼都捨不得買，偷偷把錢存起來');
  // 跛腳：自己買輔具
  if (!(h.act === 'bed' || h.bedDays > 0) && aidBuy(h)) return;   // §A2-5-1 庚（方絢 12/23「修」）：還躺著下不了床就先不買；養好下床那天才買、才說（下面 dayStart）
  // 孝順拉扯：今天賺的錢先寄三成回家
  if (h.goal === 'filial' && (h.earnToday || 0) > 0 && !(famGone(famOf(h).mom) && famGone(famOf(h).dad))) { const g = Math.round(h.earnToday * (1 - S.cut / 100) * .3); if (g > 0 && h.wallet >= g) { h.wallet -= g; h.sentHome = (h.sentHome || 0) + g; adj('mood', 1); if (chance(.1)) clue(famTxt('每次都偷偷把錢寄回老家')); } }
  const reserve = tgt && tgt.k !== 'yard' /* §錢-5：加蓋要存很久，平常的裝備、嗜好照買，剩下的才存 */ ? Math.min(h.wallet, tgt.t) : 0;
  const spare = () => h.wallet - reserve;
  const fac = ({ seiko:1.6, etf:3, slash:1.4, cert:1.05, health:1.4, filial:1.4, shop:2.6 }[h.goal] || 1.4) * (1 + dw(h, 'saving') * .5) * (1.2 - hx(h, 'C') * .4);
  const talk = t => { if (!offline) say(t); };
  // 必需品（可以動用存款）：藥水、看醫生
  // v18.53（12/2 開發者「勇者可以自己買每一種藥水（上限10罐）」）：三種藥水都自己買，各最多 potMax 瓶（10，劍士的血量藥水 15）；想帶幾瓶看人生目標
  // v21.73（開發者 12/13「他下班時真的走去商店，買完說一句買了什麼」）：你在的時候改成下班走去買（wallet.js errTick）；離線照舊自動補。那週沒買成、人又在村子裡才在這裡補，也寫一行；人在外面就不補（東西不會憑空出現）
  { const P = potWant(h), E = h.err && h.err.day === dk() ? h.err : null;
    const bedNow = h.act === 'bed' || (h.bedDays || 0) > 0;   // 12/17（開發者截圖「躺在診所的病床上，卻說去買了藥水」）：躺在診所走不到商店，這週不補
    if (bedNow) {} else if (offline) { boxTake(h, P); potTake(h, P); }   /* 87-17：先拿事務所櫃子的 */ else if (!(E && (E.got || E.no)) && errNeed(h, P) && heroMapRaw(h) === 'vil') { const t = potTxt(P); boxTake(h, P); if (typeof buyFx === 'function') buyFx(P.B.filter(x => x.n).concat(P.L).map(x => ({ ic:ERR_IC[x.k] || '照顧', t:`+${x.n}` })).concat(P.g ? [{ ic:'金幣', t:`-${fmt(P.g)}`, bad:1 }] : []));   /* v22.21（開發者 12/16「沒看到圖示，身上藥水增多了」）：沒走去商店、隔天才補的這條也彈圖示 */ potTake(h, P); if (P.n) sysSee(`${h.name}昨晚回家前補了${t}（${fmt(P.g)} 金）`); } }
  const docC = 80 + h.lv * 20;
  if (careHas('cdoc') && h.health < 45 && !offline && !h.hw && !['bed', 'gone', 'private', 'visit'].includes(h.act) && heroMapRaw(h) !== 'vil') careDocNow('out');   // 12/24：你付了、他人在外面又很虛弱：不等回村子，先看（careTick 算）
  if (!careHas('cdoc') /* 12/24：已經排好要去看醫生（錢付了），他不再自己付一次 */ && h.health < (h.goal === 'health' ? 75 : 45) && h.wallet >= docC * (h.goal === 'etf' ? 2 : 1)) { h.wallet -= docC; h.health = clamp(h.health + 35, 0, 100); if (h.bedDays > 0) h.bedDays--; ev('warn', '自己看病', `${h.name}自己掏錢去看了醫生（${fmt(docC)} 金）`); if (h.goal === 'health') clue('身體一點小狀況就去看醫生'); }
  // v18.6：裝備只從寶箱開，勇者不會自己買裝備
  // v18.54（12/2 開發者「勇者也會自己強化裝備，但不使用強化卷」）：每個月最多強化一級，用自己的錢＋倉庫的素材，只到鐵匠強化（不用卷軸）
  // §錢-2 12/20：他想換裝備、強化，錢夠就自己全出；錢不夠才問你要不要幫忙（事務所出就全出）
  if (typeof heroGear === 'function') try { heroGear(h, spare); } catch (e) { console.error(e); }
  if (offline && typeof hobBuy === 'function' && hobBuy(h, spare)) return;   // v21.73：你在的時候，嗜好也是下班去商店買   // v21.21（錢-2 ⑥）：嗜好   // v19.6：勇者月底自己做裝備
  // 證照進修：自費進修
  const coachC = 150 + h.lv * 40;
  if (!careHas('ctrain') && !twD(h) /* §K4-1a 這週才剛特訓完 */ && !twFull(h, dk() + 1) /* §K4-1a-2 一個月一次；報了名是下一週去 */ && !(cnJob() && cnJob().k === 'arena') /* 王都競技場的約定也算 */ /* 12/24：你已經付了特訓的錢，他不再自己報名 */ && h.goal === 'cert' && (offline || heroMapRaw(h) === 'vil') /* 人在村子裡才報名 */ && !(typeof t1Safe === 'function' && t1Safe()) /* 前兩個月先照教學帶的走 */ && spare() >= coachC * 1.3 && h.sta > 60 && ['idle', 'rest', 'home'].includes(h.act) && !h.trainDays && chance(.12)) {
    h.wallet -= coachC; if (typeof wlAdd === 'function') wlAdd(h, 'other', -coachC, '進修班', 1); ev('good', '自費進修', `${h.name}自己花錢報名了進修班（${fmt(coachC)} 金）`); clue('自己花錢去考證照'); twOwn(h, coachC); return;   // §K4-1a-1：緊接著的早上去上一整天（trainwk.js；原本報了名，隔天早上就被當天的安排蓋掉）
  }
  // 送禮
  if (chance(h.goal === 'seiko' ? .15 : .06)) {
    const to = (h.partner && npc(h.partner)) || S.npcs.filter(n => n.alive && n.role !== 'rival' && n.aff >= 30).sort((a, b) => b.aff - a.aff)[0];
    const c = 40 + h.lv * 3;
    if (to && to.alive && spare() >= c * 1.5) { h.wallet -= c; affAdd(to.id, 8); adj('mood', 3); ev('good', '送禮', `${h.name}買了禮物送給${to.name}`); return; }
  }
  // 享受
  if (h.goal === 'seiko' && spare() >= 120 && chance(.15)) {
    const c = ri(60, 150), what = pick(['吃了一頓大餐', '去溫泉小旅行', '買了新衣服', youth(h) ? '請朋友吃甜點' : '請朋友喝酒', '訂了一間景觀房']);
    h.wallet -= c; adj('mood', 10); adj('stress', -12); ev('good', '享受', `${h.name}${what}，花了 ${c} 金`); clue(`又${what}`);
    if (h.partner && npc(h.partner)) affAdd(h.partner, 4);
    return;
  }
  if (h.goal === 'health' && spare() >= 100 && chance(.1)) {
    const c = ri(50, 100); h.wallet -= c; h.health = clamp(h.health + 6, 0, 100); adj('stress', -10); adj('mood', 5);
    ev('good', '保養', `${h.name}${pick(['去按摩', '買了健康餐', '去泡藥浴'])}，花了 ${c} 金`); return;
  }
}
function reachTarget(t){
  const h = H();
  if (typeof wlAdd === 'function') wlAdd(h, 'big', -(t.k === 'wedding' ? Math.round(t.t * .8) : t.k === 'child' ? Math.round(t.t * .6) : t.k === 'retire' ? 0 : t.t), t.n);
  if (t.k === 'dream') { const d = DREAMS.find(x => x.k === t.dk); if (!d) return; h.wallet -= t.t; (h.dreams = h.dreams || []).push(d.k);
    ev('good', '人生大事', `${h.name}用自己存的 ${fmt(t.t)} 金，完成了心願：${d.n}`); logLife(`用自己的積蓄${d.n}`); d.done(h); if (d.line) say(d.line(h)); return; }
  if (t.k === 'house') {
    h.wallet -= t.t; h.house = 1; adj('mood', 20); adj('stress', -15); whyDrop('home'); whyAdd('home', 35); addFame(3);
    ev('good', '買房', `${h.name}終於買下了自己的房子`); logLife('買下自己的房子'); clue('一口氣付了房子頭期款');
{ const l = famNoLove(h) || h.married || h.wedOn ? '老闆！我有自己的房子了！' : '老闆！我有自己的房子了！接下來……可以考慮結婚了', q = (S.lfeQ || []).find(x => x.k === 'house');   // §F6-演：排了買房那段，這句在演出裡講
      if (!offline) { if (q) { q.say = flVoice(l); flSayLater('house', l); } else say(l); } }
  } else if (t.k === 'wedding') {
    const n = npc(h.partner); if (!n || !n.alive) return;
    h.wallet -= Math.round(t.t * .8);
    if (n.aff >= 75 || chance(.6)) { say(`婚禮基金存好了！我要跟${n.name}求婚！`); h.wedGo = { id:n.id, said:1, w:Math.round(t.t * .8) }; WED_T = performance.now(); save(); /* 錢只扣一次：重新整理後只再說一次，不再扣 */ }
    else { delete h.wedGo; h.together = S.day; /* 被拒絕：再等 3 個月 */ adj('mood', -20); whyAdd('reject', 20, '求婚'); affAdd(n.id, -10); ev('warn', '求婚', `${n.name}說還沒準備好，拒絕了${h.name}的求婚`); if (!offline) say('……戒指先收著吧'); }
  } else if (t.k === 'child') {
    h.wallet -= Math.round(t.t * .6); h.readyKid = 1;
    ev('good', '準備', `${h.name}存好了育兒基金`); if (!offline) say('育兒基金存好了，我們準備好迎接小寶寶了');
  } else if (t.k === 'retire') {
    if (S.day - (h.joined != null ? h.joined : h.born) >= 48 && !offline && !S.q && !retWait()) { h.retireAsk = S.day + 12; ask('retire', `老闆，我的退休金存夠了。我想趁身體還好的時候退休，可以嗎？`, h.retAsked ? ['好，你辛苦了'] : ['好，你辛苦了', '再留一陣子，好嗎'], {}, 3); }   // v21.28：不看歲數，看做滿四年
    h.richMul = (h.richMul || 1) * 1.5; h.richN = (h.richN || 0) + 1;
  }
}
// §F5-婚 v23.13（方絢 12/23 選「在一起滿 3 個月才結婚」；細跑 12/22：剛告白就結婚、他受傷時整段不見）
//   順序：他說要去求婚 → 求婚，演完寫「○○答應了，兩人開始準備婚禮」→ 隔兩週（方絢 12/24）→ 教堂 → 訊息列寫「結婚了」→ 當晚喝喜酒。求婚和教堂都要等他在村子、沒受傷、你也在場；等不到就往後延，不會演一半、也不會不見。離線時不結
//   h.wedGo＝要去求婚；h.wedOn＝對方答應了、正在準備婚禮 { id, w 對方不在了要還他的錢, wk 第幾週可以結（0＝求婚還沒演完） }
const WED_M = 3, WED_W = 2, wedOld = h => S.day - (h.together ?? -99) >= WED_M;
const wedQOff = () => { S.qq = (S.qq || []).filter(q => q.key !== 'propose'); };   // 已經要結婚了：還排著的「借我 500 金買戒指」不再問
function wedding(n){ const h = H(); if (h.wedOn || h.married) return; wedQOff(); h.wedGo = { id:n.id }; }   // 已經說好了（你出 500、他自己付、你撮合），等大家都在才辦
let WED_T = 0;
function wedTick(){ if (!S || offline) return; const h = H(), g = h && h.wedGo; if (!h) return;
  if (h.wedMsg != null && !(LFE && ['propose', 'wed'].includes(LFE.k)) && !(S.lfeQ || []).some(x => ['propose', 'wed'].includes(x.k))) { const n = npc(h.wedMsg); delete h.wedMsg; if (n) wedMsg(n); }
  if (h.wedOn) return wedOnTick(h);
  if (!g) return; const n = npc(g.id); if (wedOff(h, g, n)) { delete h.wedGo; WED_T = 0; return; }
  if (WED_T && performance.now() - WED_T < 4200 / Math.min(S.speed || 1, 3)) return;   // 那句話先讓你看完
  const T = WED_T, hr = hourOf(); WED_T = 0; if (!wedCan(h, hr)) return;   // 話說完他剛好出門了：等下次大家都在，從那句話重來
  if (T) { delete h.wedGo; wedAsk(n, g.w); return; }
  if (g.fund) { const t = saveTarget(h); if (!t || t.k !== 'wedding' || h.wallet < t.t) { delete h.wedGo; return; } reachTarget(t); } else { WED_T = performance.now(); say(g.said ? `婚禮基金存好了！我要跟${n.name}求婚！` : `我準備好了！我要跟${n.name}求婚！`); } }
setInterval(() => { try { wedTick(); } catch (e) { console.error(e); } }, 500);
const wedCan = (h, hr) => hr >= 7 && hr < 21 && lfeCanShow(h) && lfeRun() && lfeMe() && !isAsleep() && !bagFxOn() && !(h.bedDays > 0) && !h.hw && !famGrief(h) && !lfeDue();   // 大家都在、畫面空著
// 對方過世、分手了：辦不成，存的錢還他
function wedOff(h, g, n){ if (n && n.alive && h.partner === g.id && !h.married) return false;
  if (g.w && !h.married) { h.wallet += g.w; if (typeof wlAdd === 'function') wlAdd(h, 'big', g.w, '婚禮基金'); ev('warn', '婚禮', `婚禮沒辦成，${fmt(g.w)} 金的婚禮基金還給${h.name}`); } else if (g.wk != null && !h.married) ev('warn', '婚禮', `${h.name}的婚禮沒辦成`); return true; }
function wedAsk(n, w){ const h = H(); wedQOff(); h.wedOn = { id:n.id, w:w || 0, wk:0 }; whyDrop('reject'); lfeAdd('propose', { id:n.id, yes:1 }); save(); }   // 對方會答應：去池塘邊求婚
function wedOnTick(h){ const g = h.wedOn, n = npc(g.id); if (wedOff(h, g, n)) { delete h.wedOn; save(); return; }
  if (!g.wk) { if (LFE && LFE.k === 'propose' || (S.lfeQ || []).some(x => x.k === 'propose')) return;   // 求婚演完（跳過也算）才寫、才開始算兩週
    g.wk = dk() + WED_W; ev('good', '求婚', `${n.name}答應了，兩人開始準備婚禮`); logLife(`向${n.name}求婚，對方答應了`); save(); return; }
  if (dk() < g.wk || !wedCan(h, hourOf())) return; delete h.wedOn; wedDo(n); }
function wedDo(n){ const h = H(); h.married = S.day + 1; adj('mood', 30); whyAdd('love', 30, 'wed'); addFame(5); wishHook('married');
  lfeAdd('wed', { id:n.id }); h.wedMsg = n.id; save(); }
function wedMsg(n){ const h = H();   // 教堂那段演完（跳過也算）才寫
  ev('good', '婚禮', `${h.name}和${n.name}結婚了，全村都來喝喜酒`); logLife(`和${n.name}結婚`);
  if (h.kidWish === 'maybe' && chance(.4)) { h.kidWish = 'want'; ev('good', '改變', `結婚後，${h.name}開始想要一個孩子`); logLife('婚後想要孩子'); }
}

// ================= 心願 =================　§B4-3
function wishHook(k, n = 1){ const w = H().wish; if (w && w.k === 'cnt' && w.hook === k) w.p += n; }
function wishTick(now){   // now＝只看「實現了沒」（打贏對手當場就演，不等月底；§B4-3-戰），不倒數下一個心願、不算落空
  const h = H();
  if (!h.wish) { if (now) return; if (--h.nextWish <= 0) newWish(); return; }
  const w = h.wish; let wishSay = '';
  let done = false;
  if (w.k === 'gear') done = h.wpn >= w.t;
  else if (w.k === 'rest') done = h.restStreak >= 3;
  else if (w.k === 'money') done = h.wallet >= w.t;
  else if (w.k === 'zone') done = w.p >= w.t;
  else if (w.k === 'boss' || w.k === 'drink' || w.k === 'treasure') done = w.p >= 1;
  else if (w.k === 'cnt') done = w.p >= w.t;
  else if (w.k === 'steady') done = S.day - Math.max(w.from, S.planSet || -99) >= 10;
  else if (w.k === 'friends') done = friendsN() >= w.t;
  if (done) {
    adj('mood', 25); adj('trust', 12); adj('stress', -15); whyAdd('wishOk', 40);
    { const t = `${h.name}的心願「${w.n}」實現了`, s = offline ? '' : L('wishOk', { w:w.n }), l = `心願達成：${w.n}`; if (!(typeof f9Hold === 'function' && f9Hold('f9wish', { w:w.k, t, s, l }))) { logLife(l); ev('good', '心願達成', t); if (s) wishSay = s; } }   // §I4-10：先演頭上浮出心願的圖，演完才寫、才說
    remember('wishOk', { n:w.n }); addFame(5);
    if (wishSay) say(wishSay);
    (S.prom || []).forEach(p => { if (p.k === 'wish' && !p.st && p.wn === w.n) p.done = 1; }); h.wish = null; h.nextWish = ri(6, 12);
  } else if (!now && S.day >= w.until && !(typeof mwLate === 'function' && mwLate(h, w)) /* §B4-3-戰：戰帖排了還沒打，最多再等 1 個月 */) {
    if (typeof mwDrop === 'function') mwDrop();   // 還排著的戰帖一起收
    adj('mood', -12); adj('trust', -6); whyAdd('wishNo', 12);
    ev('warn', '心願落空', `${h.name}一直想「${w.n}」，最後還是沒能實現`); remember('wishFail', { n:w.n }); repAdd(-REP_COLD.wishNo, '勇者的心願落空', true);
    if (w.k === 'boss' && (h.trait === 'brave' || h.trait === 'hot') && !h.bossKill && bossOpen(h) && cellOpen(2) >= 3 && !offline && chance(.5)) {
      say('你不讓我去，我就自己去！'); logLife(`瞞著經紀人獨自挑戰${BOSS.n}`);
      h.act = 'mission'; h.mission = { n:'獨自挑戰' + BOSS.n, gvNo:1 /* §F3-發：他自己跑去的，不是誰拜託的 */, z:2, cell:3, D:BOSS.D, days:1, reward:BOSS.reward, boss:true, d0:dk() }; h.actDays = 1; preRoll(h);
    } else if (!offline) say(L('wishFail'));
    (S.prom || []).forEach(p => { if (p.k === 'wish' && !p.st && p.wn === w.n) p.fail = 1; }); h.wish = null; h.nextWish = ri(8, 14);
  }
}
// 下一區開了，他來找你講（大事 8）：打贏守門的隔天就排（zoneguide.js），月底那次是舊存檔補的
function zoneBig(h, tz){ if (typeof elderNewZone === 'function') try { elderNewZone(tz); } catch (e) { console.error(e); }
  if (Object.keys(S.cellK || {}).some(k => k.startsWith(tz + '_') && S.cellK[k] > 0)) return;   // 已經在那裡打過了：不再說「還不太敢去」（v23.44 試跑）
  const fear = hasT(h, 'careful') || hx(h, 'E') >= .65 || h.goal === 'health'; bigQueue(8, { force:1, flags:[fear ? '怕去' : '想去'], v:{ 下一區:ZONES[tz].n, 怪:(typeof ELITE_N !== 'undefined' && ELITE_N[tz]) || '那邊的怪' } }); }
function newWish(){
  const h = H(); const pool = [];
  if (h.wpn < 3) pool.push({ k:'gear', t:h.wpn + 1, n:`想要一把${WPN.n[h.wpn + 1]}${WNAME[h.cls]}` });
  pool.push({ k:'rest', n:'想連放三週假' });   // §B4-3-做（方絢 12/30）：名字照真的條件寫（連續休 3 次＝3 週）
  pool.push({ k:'drink', p:0, n:youth(h) ? '想跟老闆去吃點心' : '想跟老闆喝一杯' });   // v21.50 少年
  pool.push({ k:'money', t:Math.round((50 + h.lv * 25) / 10) * 10, n:`想存到 ${Math.round((50 + h.lv * 25) / 10) * 10} 金` });
  const nz = h.zonesSeen.findIndex((v, i) => !v && i <= topZ()); if (nz >= 0) pool.push({ k:'zone', z:nz, t:5, p:0, n:`想去${ZONES[nz].n}打 5 隻怪` });
  else pool.push(zgWish());   // §K0-3：開到最遠的那一區（原本固定荒地）
  if (h.lv >= 12 && !h.bossKill) pool.push({ k:'boss', p:0, n:`想打倒${BOSS.n}` });
  const tk = Object.keys(TREASURES).filter(k => TREASURES[k].z >= 0 && TREASURES[k].z <= topZ() && TREASURES[k].z <= bestSafeZone() + 1 && !(S.vault && S.vault[k]));   /* §E2-1（方絢 1/1）：只會想要事務所還沒有的 */
  if (h.lv >= 4 && tk.length) { const k = pick(tk); pool.push({ k:'treasure', t:k, p:0, n:`想找到${ZONES[TREASURES[k].z].n}的${TREASURES[k].n}` }, { k:'treasure', t:k, p:0, n:`想找到${ZONES[TREASURES[k].z].n}的${TREASURES[k].n}` }); }
  const nz2 = bestSafeZone() + 1; if (nz2 <= topZ()) pool.push({ k:'zone', z:nz2, t:15, p:0, n:`想在${ZONES[nz2].n}打 15 隻怪` });
  pool.forEach(w => { w.wt = 1; });
  const rv = npc('rival'), add = (des, w) => { const x = dw(h, des); if (x) { w.wt = 3 * x; pool.push(w); } };
  add('status', { k:'cnt', hook:'mission', t:3, n:'想做成 3 件委託，讓全村聽過我' });
  add('eating', { k:'cnt', hook:'drink', t:2, n:'想跟老闆去酒館吃兩次招牌菜' });
  if (h.partner && !h.married) add('family', { k:'cnt', hook:'married', t:1, n:'想要有自己的家庭' });
  if (!h.partner && !famNoLove(h)) add('romance', { k:'cnt', hook:'partner', t:1, n:'想談一場戀愛' });
  { const t = Math.min(4, friendsN() + 2); add('social', { k:'friends', t, n:`想交到 ${t} 個朋友` }); }
  if (rv && rv.alive && !rv.gone && h.lv >= MWD.lv) add('vengeance', { k:'cnt', hook:'duelWin', t:1, n:`想在鬥技場打贏${rv.name}` });   // §B4-3-戰（方絢 12/30）：5 級以上、對手本人還在才會許；怎麼打見 mywish.js
  add('physical', { k:'cnt', hook:'lvup', t:4, n:'想再升 4 級' });
  add('idealism', { k:'cnt', hook:'hero', t:1, n:'想保護村子裡的人' });
  if (!famGone(famOf(h).mom) || !famGone(famOf(h).dad)) add('honor', { k:'cnt', hook:'lvup', t:5, n:famTxt('想升 5 級，讓爸媽以我為榮') });
  add('order', { k:'steady', from:S.day, n:'想過十個月規律的生活' });
  add('acceptance', { k:'cnt', hook:'praise', t:2, n:'想聽你誇我兩次' });
  if (h.lv >= 10 && !h.bossKill) add('power', { k:'boss', p:0, n:`想打倒${BOSS.n}，讓大家聽我的` });
  add('saving', { k:'money', t:Math.round((100 + h.lv * 40) / 10) * 10, n:`想存到 ${Math.round((100 + h.lv * 40) / 10) * 10} 金` });
  add('tranquility', { k:'rest', n:'想安安靜靜休息三週' });
  if (nz >= 0) add('curiosity', { k:'zone', z:nz, t:5, p:0, n:`想去${ZONES[nz].n}看看，打 5 隻怪` });
  const tot = pool.reduce((a, w) => a + w.wt, 0); let r = Math.random() * tot, w = pool[0];
  for (const x of pool) { r -= x.wt; if (r <= 0) { w = x; break; } }
  delete w.wt; w.p = w.p || 0; w.until = S.day + 18; w.w0 = dk();   /* §B4-3-戰：哪一週許的，戰帖下一週才出現 */ h.wish = w; desShow(h, 0, '許心願的時候'); if (typeof bigQueue === 'function' && h.des && h.des[0]) bigQueue(18, { by:DESIRES[h.des[0]].n, cd:6 });
  if (!offline) { say(`老闆，我有個心願……${w.n.replace('想', '我想')}`); }
}

// ================= 偶發事件 =================　§I4-2
// v20.74（開發者 12/7「被旅行商人騙買了假密藥，但是當時勇者在家裡吃飯」）：發生在外面的（撿錢、老勇者指點、救商人、被騙、迷路）先記著，等他人在外面、畫面看得到他時才發生；一個月內沒機會就算了
// v22.01 突發事件重排（開發者 12/15）：路邊撿錢併進撿錢包（改成頭上泡泡）；老勇者有前代就寫前代；救商人改成救被那區怪圍住的旅人；迷路改成走錯層；
//   被偷改成大中小瓶各偷一半；著涼你不在時不發生；嘲笑改成金獅的勁敵在公會嗆他。舊的在 舊檔案/突發事件重排_v2201_拿掉的程式.js
const EV_OUT = ['purse', 'master', 'merchant', 'scam', 'lost', 'rival'];
const evOutNow = h => !(typeof rwGap === 'function' && rwGap()) /* §I4-9-路：剛走出門、前一段剛演完，先走一小段（onway.js） */ && !(typeof TA !== 'undefined' && TA) && !(typeof hmOn === 'function' && hmOn()) /* §D4-4、§D4-5：性格動作、受重傷後的回憶演完再說 */ && !offline && h && !h.hw /* §D4-2：受傷走回來的路上不碰突發事件 */ && !heroHidden(h) && !pipIn() && !(typeof sleeping === 'function' && sleeping()) && hourOf() >= 8 && hourOf() < 19 && (h.act === 'hunt' || (h.leg && h.leg.big) || (typeof heroMap === 'function' && heroMap(h) === 'vil' && !['home', 'bed'].includes(h.act)));
function evDefer(h, e){ if (offline || !EV_OUT.includes(e) || evOutNow(h)) return false; h.evLater = { e, d:S.day }; return true; }
setInterval(() => { try { const h = S && H(); if (!h || !h.evLater) return; if (S.day - h.evLater.d > 1) { h.evLater = null; return; } if (evOutNow(h)) { const e = h.evLater.e; h.evLater = null; randomEvent(e); } } catch (e) {} }, 1500);
const evZone = h => h.act === 'hunt' && h.zone >= 0 && ZONES[h.zone] ? h.zone : Math.max(0, Math.min(6, bestSafeZone()));   // 他現在打的那一區（不在野外就看平常打的那區）
// v22.01（開發者 12/15 選甲、畫面為重）：開著遊戲時先演出來（js/tufa2.js tfShow），演到該寫結果的那一刻再回來這裡跑（TF_RUN）
function randomEvent(fe){
  const h = H(); const lucky = (hasP(h, 'lucky') ? .15 : 0) + ch(h, 'luck'); if (fe === 'coin') fe = 'purse';   // 舊存檔記著的路邊撿錢，換成撿錢包
  if (fe ? ['purse', 'friend', 'master', 'merchant', 'fame'].includes(fe) : chance(.55 + lucky)) {
    const e0 = fe || pick(['purse', 'friend', 'master', 'merchant', 'fame']), e = e0 === 'master' && typeof LW !== 'undefined' && LW.own && LW.own(h) ? 'friend' : e0; /* §B8-3：師父還在的時候，不會有別的老勇者來指點 */ if (!fe && evDefer(h, e)) return; if (!offline && typeof tfShow === 'function' && tfShow(e)) return;
    if (e === 'purse' && offline) QH.purse(-1, { g:ri(80, 200) });   // 你不在：不開問題框，照他自己的個性決定
    else if (e === 'purse') { const g = ri(80, 200); ask('purse', `我在路邊撿到一個錢包，裡面有 ${g} 金……`, ['拿去還人家', '你自己留著吧', '分我一半'], { g }); }   // 頭上泡泡（js/bubq.js），不理他自己決定
    if (e === 'friend') { const al = S.npcs.filter(n => n.alive && n.role !== 'rival'); if (al.length) { const n = typeof TF_NPC !== 'undefined' && TF_NPC && al.includes(TF_NPC) ? TF_NPC : pick(al);   /* v22.01：演出時走過來的那個人 */ affAdd(n.id, ri(10, 20)); adj('mood', 6); ev('good', '相處', reTxt('friend', `${h.name}和${n.title}${n.name}聊得很開心`)); } }
    if (e === 'master') { const el = typeof TF_RUN !== 'undefined' && TF_RUN ? TF_NPC : typeof heroMap === 'function' && heroMap(h) === 'vil' ? (S.npcs || []).find(n => n.role === 'elder' && n.alive && !n.ill && !n.far) : null;   /* v22.01：演出時走過來的那位（沒有就是路過的老勇者） */ gainExp(expNeed(h.lv) * .3);   // 前代住村裡：他在村子才碰得到
      if (el) { affAdd(el.id, 3); ev('good', '指點', reTxt('master', `前代勇者${el.name}來看${h.name}練功，順手指點了幾招`)); } else ev('good', '指點', reTxt('master', `一位路過的老勇者指點了${h.name}幾招`)); }
    if (e === 'merchant') { const vil = typeof heroMap === 'function' && heroMap(h) === 'vil', z = vil ? 0 : evZone(h), g = Math.round(ri(60, 150) * Math.sqrt(Math.max(1, ZONES[z].gold / ZONES[0].gold))); h.wallet += g; adj('mood', 8); ev('good', '善行', reTxt('merchant', `${h.name}${vil ? '在村口' : ''}救了被${ZONES[z].mon}圍住的旅人，拿到 ${fmt(g)} 金謝禮`)); }   // 人在村子：就是村口外的草原   // 謝禮照區調（草原 60～150，越深越多）
    if (e === 'fame' && h.lv >= 10) { adj('mood', 12); ev('good', '名聲', reTxt('fame', `村裡的小孩說長大要像${h.name}一樣`)); }
  } else {
    const e = fe || pick(['scam', 'sick', 'stolen', 'lost', 'rival']); if (!fe && evDefer(h, e)) return; if (!offline && typeof tfShow === 'function' && tfShow(e)) return;
    if (e === 'scam' && h.wallet > 30) { const mk = npc('marco'), l = Math.round(h.wallet * (.3 + (1 - hx(h, 'H')) * .1 + (mk && mk.aff >= 40 ? .3 : 0))); wlS(h); /* 先開帳再扣 */ h.wallet -= l; wlAdd(h, 'lost', -l, '被騙'); adj('mood', -10); ev('bad', '被騙', reTxt('scam', `${h.name}被旅行商人阿可說服，買了假的「勇者祕藥」，被騙走 ${fmt(l)} 金`)); if (mk) mk.aff = clamp(mk.aff + 8, 0, 100); }
    if (e === 'sick' && !offline) { h.health = clamp(h.health - 12, 0, 100); h.bedDays = Math.max(h.bedDays, 1); h.bedWhy = 'sick'; adj('mood', -6); ev('warn', '生病', h.act === 'mission' ? reTxt('sick', `${h.name}淋了雨著涼，還是撐著把任務做完，回來要躺一陣子`) : reTxt('sick', `${h.name}淋了雨著涼，要躺床休息`)); }   // v22.01：你不在的時候不發生   // v18.45（12/1 20:00 開發者截圖）：出任務中著涼，原本寫「這個月要躺床」但人還在出任務（躺床排在任務做完之後）   // v18.19：原本寫「躺幾天」實際躺 2 個月（線上 2、離線 1）
    if (e === 'stolen') { const L = [['pots', '小'], ['potM', '中'], ['potL', '大']].map(([f, n]) => [f, n, Math.floor((h[f] || 0) / 2)]).filter(x => x[2] > 0);   // v22.01：大中小瓶各偷一半，不偷光
      if (L.length) { L.forEach(([f, , n]) => { h[f] -= n; }); ev('warn', '被偷', reTxt('stolen', `家裡遭小偷，${h.name}的藥水被偷走一半（${L.map(([, n, k]) => `${n}瓶 ${k}`).join('、')}）`)); } }
    if (e === 'lost' && hasP(h, 'lost') && h.act === 'hunt' && h.zone >= 0 && ZONES[h.zone]) { const z = h.zone, c = h.cell || 0;   // v22.01：路痴在野外走錯層，浪費半天，哪一區都會
      adj('sta', -15); adj('mood', -4); ev('warn', '迷路', reTxt('lost', c ? `${h.name}想去${CELL_N[z][c]}，結果繞到${CELL_N[z][c - 1]}，白白走了半天` : `${h.name}在${ZONES[z].n}的岔路走錯邊，繞了半天才回到${CELL_N[z][0]}`)); if (!offline) say(pickS(['咦……這裡是哪裡', '我明明是照路標走的啊', '又走錯了……'])); }
    if (e === 'rival' && !offline) { const rv = npc('rival');   // v22.01：金獅事務所的勁敵在公會嗆他，用他現在打的那區的怪名
      if (rv && rv.alive && !rv.gone) { const mn = ZONES[evZone(h)].mon, vil = typeof heroMap === 'function' && heroMap(h) === 'vil'; adj('stress', 10); adj('mood', -5); ev('warn', '挑釁', reTxt('rival', `金獅事務所的${rv.name}${vil ? (typeof TF_RUN !== 'undefined' && TF_RUN ? '在村子裡' : '在公會') : `在${ZONES[evZone(h)].n}碰到${h.name}，`}當眾嗆${vil ? h.name : '他'}：「還在打${mn}啊？」`)); say(pickS([`打${mn}又怎樣，走著瞧`, '可惡……我一定要證明給他看', '這口氣我先記下來', '被看不起了……', '下次見面，我會讓他閉嘴'])); } }   // 原本的 provoked 台詞寫死「史萊姆」，這裡換成那區的怪；也等他人在外面才演（EV_OUT）
  }
}

// ================= 經紀人的行動 =================　§I2 §I2-7
const TALK = [
  { k:'praise', n:'稱讚', f(){ const h = H(); const did = S.day - (h.goodDay ?? -99) <= 1 || (h.earnToday || 0) > 0;   /* v23.10（方絢 12/22 選「三個都照建議改」）：跟 talkTiming 的「最近有好事」同一個判斷；原本看的 lastGood 沒有地方會記 */ adj('mood', 8 * (1 + dw(h, 'acceptance')) * (dk() - (h.lastPraiseW ?? -99) < 3 ? .4 : 1));   /* v21.49：傳訊息冷卻照週（一週一次）；連著三週內再稱讚效果打折，跟原本「每月一次、三個月內打折」同比例 */ h.lastPraiseW = dk();   /* v21.49（開發者 12/12 選丙）：稱讚照週，同一週再稱讚效果打折（原本 3 個月內） */ adj('trust', did ? 3 : -1); wishHook('praise'); say(did ? L('praised') : L('praisedOdd')); } },
  { k:'warn', n:'提醒小心', f(){ const h = H(); h.carefulNext = 1; adj('trust', S.day - h.lastHurt < 5 ? 3 : 0); say(h.trait === 'brave' ? '知道啦知道啦，囉嗦' : '嗯，我會小心'); } },
  { k:'cheer', n:'鼓勵', f(){ const h = H(); adj('stress', -8); adj('mood', 4); if (hasT(h, 'timid')) h.cheerT = cheerNow(); say(h.trait === 'timid' ? pickS(['有、有你這句話，我敢多打一會兒！', '你在看著我……那我再試試看！', '好、好！我不會那麼快跑掉了！']) : L('cheered')); } },   /* §B4-1：膽小的一週內比較晚撤退 */
  { k:'scold', n:'責備', f(){ const h = H(), tm = TALK_TM; h.scolded = 2; h.scoldGood = tm === 'good' ? 1 : 0; if (tm !== 'good') h.angryDay = dk(); h.scoldN = (h.scoldN || 0) + 1; if (h.scoldN % 5 === 0) hexDrift(h, 'A', -2);   // v17.101：看時機
      const mm = tm === 'bad' ? 1.5 : 1; adj('mood', -12 * mm); adj('stress', 8);
      if (dw(h, 'acceptance')) adj('mood', -8 * mm);
      const touchy = h.trait === 'hot' || h.trait === 'brave' || hx(h, 'A') < .4;
      if (tm === 'good' && !touchy && chance(.4)) { adj('trust', 2); say(pickS(['……你說得對', '是我不好，我會改', '被你罵醒了'])); return; }
      const tc = tm === 'good' ? .5 : 1;
      if (touchy) { adj('trust', -8 * tc); say(L('scoldAngry')); } else { adj('trust', -2 * tc); say(L('scoldSorry')); }
      if (tm === 'bad' && hx(h, 'A') > .6) adj('trust', -5); } },
  { k:'drink', n:'請喝一杯', get cost(){ return drinkC(); }, f(){ const h = H(), m = (1 + facEf('lounge') * .4 * ((S.office.lounge || 0) >= 4 ? 2 : 1)) * (dk() - (h.lastDrink ?? -99) < 6 ? .4 : 1); h.lastDrink = dk(); finAdd('treat', -drinkC()); S.gold -= drinkC(); adj('mood', 15 * m * (1 + dw(h, 'eating') * .5)); adj('stress', -15 * m); adj('trust', 6 * m); affAdd('tao', 5); wishHook('drink');
      const tao = npc('tao'); if (tao && tao.alive && tao.grumpy) { adj('mood', -4); ev('warn', '臭臉', '小莎今天擺臭臉，好像剛被前一桌客人罵過'); } if (h.wish && h.wish.k === 'drink') h.wish.p = 1; say(L(youth(h) ? 'drinkCheersY' : 'drinkCheers')); } },   // v21.50 少年：請吃點心（名字在 youth.js 換）
  { k:'meal', n:'一起吃飯', cost:50, more:1, f(){ const h = H(); h.lastMeal = dk(); S.gold -= 50; finAdd('treat', -50); adj('mood', 6 + dw(h, 'social') * 3 + dw(h, 'eating') * 3); adj('stress', -6); adj('trust', 2);
      say(pickS(['這家的滷肉飯好好吃', '跟老闆一起吃飯，好像家人一樣', '你請客喔？那我要加點', '吃飽了，心情也好了'])); } },
  { k:'heart', n:'聊心事', more:1, f(){ const h = H();
      if (h.trust < 30) { adj('trust', 1); say(pickS(['……沒什麼好說的', '我們沒那麼熟吧', '……改天吧'])); return; }
      adj('trust', 4); adj('mood', 3); h.st.heard = (h.st.heard || 0) + 1;
      if (!h.revealed && h.said !== h.goal && !(typeof LW !== 'undefined' && LW.is('湯', h)) && chance(.5)) { h.clues = (h.clues || 0) + 1; say(pickS(VOICE[h.goal] || ['其實……我也不知道自己想要什麼'])); ev('warn', '觀察', `聊著聊著，${h.name}說的話跟${pron(h)}平常說的不太一樣`); return; }
      if (h.stress > 60) { say(pickS(['其實我最近壓力很大……謝謝你願意聽', '有時候半夜會突然醒來，想到任務就睡不著', '說出來好像輕鬆一點了'])); adj('stress', -8); return; }
      const ml = memLine(); say(ml || pickS(['你為什麼會想當經紀人啊？', '小時候我以為勇者都很帥，現在才知道很累', '能遇到你，算是我運氣好吧'])); } },
  // v21.02（I2-互 ②）：陪他練功拿掉（要練去照顧頁的特訓）；道歉從交情搬來；新增問他在幹嘛、叫他早點休息（日常＝傳訊息）
  { k:'sorry', n:'道歉', f(){ const h = H(), t = (h.sorry && h.sorry.t) || 0, n = sorryCount(h); h.sorry = null; if (n >= SORRY_NO) { say(pickS(SORRY_SAY.no)); return; }   /* §I2-7-1：一直道歉會失效 */ h.scolded = 0; h.scoldGood = 0;
      adj('trust', Math.max(1, Math.round(t / 2))); adj('mood', 5); say(pickS(n === 2 ? SORRY_SAY.half : ['……沒關係啦，我也有不對', '你願意說出來，我就不氣了', '嗯，我知道你是為我好'])); } },
  { k:'ask', n:'問他在幹嘛', f(){ const h = H(), hurt = S.day - (h.lastHurt ?? -99) <= 2; adj('trust', 1); adj('mood', 1);
      if (h.stress > 60 && chance(.5)) { say(pickS(['……老實說，最近壓力有點大', '沒事啦……只是最近睡不太好'])); return; }
      if ((h.wallet || 0) < 20 && chance(.5)) { say('在算錢……這個月好像又不夠用了'); return; }
      if (hurt && chance(.5)) { say('在擦藥，上次的傷還有點痛'); return; }
      say(h.fighting ? '剛打完一隻！' : { mission:'在路上，晚點跟你說', hunt:'在找怪打', home:'在家躺著', rest:'在休息', idle:'沒幹嘛，在發呆', train:'在練功' }[h.act] || '沒幹嘛'); } },
  { k:'rest', n:'叫他早點休息', f(){ const h = H();
      if (nightHunting(h)) { if (heeds() || h.sta < 30) { nightEnd(h, true); adj('trust', 1); } else say(pickS(['再打幾隻就回去', '晚上的怪很值錢耶……'])); return; }   // v21.17：在加班＝叫他今晚別打了
      if (hourOf() >= 17 && hourOf() < 20 && ['idle', 'home', 'hunt'].includes(h.act)) h.nightOrd = { day:dk(), v:-1 };   // 傍晚說＝今晚別去加班
      if (h.campOut || (h.tent && h.act === 'hunt')) { const nx = hourOf() >= 17.5;   // v21.05（野-2）：在外面紮營時＝叫他回家睡，照不照做看信任
        if (h.sta < 40 || h.hp < .6 || heeds()) { h.callHome = dk() + (nx ? 1 : 0); adj('trust', 1); say(pickS(nx ? ['好，明天收營回去', '知道了，明天就回去'] : ['好啦，今天收工就回去', '嗯，今晚回家睡'])); }
        else { adj('mood', -2); say(pickS(['再待一晚就好，這裡的怪正多', '回去又要走半天……讓我再睡一晚', '我還撐得住啦'])); } return; }
      if (h.sta < 40 || h.stress > 60) { adj('stress', -6); adj('mood', 2); say(pickS(['……好，今天早點睡', '嗯，你也是', '被你發現我很累了'])); return; }
      adj('mood', -3); say(pickS(['我又不累……你好囉嗦', '知道啦知道啦', '現在才幾點啦'])); } },
  { k:'supply', n:'送補給', cost:20, f(){} },   // v21.49（開發者 12/12，助理拿掉後送補給改成你自己做）：supSend
  { k:'gift', n:'送禮物', cost:150, more:1, f(){ const h = H(); S.gold -= 150; finAdd('treat', -150);   // v21.18：禮物拿掉，一律付錢   // v19.7：倉庫有商店買的禮物就送那個
      if (h.goal === 'etf' || dw(h, 'saving')) { h.wallet += 150; adj('mood', 6); adj('trust', 2); say(pickS(['禮物？……不如直接給錢，我存起來', '謝謝！這個我可以拿去換錢嗎？'])); return; }
      adj('mood', 10 + (h.goal === 'seiko' ? 5 : 0)); adj('trust', 3); say(pickS(['哇！你怎麼知道我想要這個', '謝謝老闆！我會好好珍惜', '……突然送禮物，有點不好意思'])); } },
];
// v17.101：互動看時機（不給提示）。對：好處 ×2；錯：好處 ×0.5；只能從他的反應看出來
let TALK_TM = null;
function talkTiming(h, k){
  const d = S.day, win = d - (h.goodDay ?? -99) <= 1, hurt = d - (h.lastHurt ?? -99) <= 2, mis = d - (h.misDay ?? -99) <= 2,
    low = h.mood < 35 || h.stress > 65, q0 = S.queue && S.queue[0], big = !!(q0 && ((q0.z ?? -1) >= 2 || q0.exam || q0.boss)) || (h.act === 'mission' && actWk(h) > 1);
  const T = {
    praise:[win, mis],
    warn:[big || hurt, win && !big],
    cheer:[big || low || hurt, !low && h.mood > 80],
    scold:[mis, win || hurt || h.mood < 30],
    drink:[low || win, hurt || h.sta < 20],
    meal:[low || hurt, false],
    heart:[h.stress > 60 || h.mood < 35, h.mood > 75 && h.stress < 30],
    train:[big, hurt || h.sta < 40],
    gift:[win, mis],
    sorry:[!!(h.sorry && h.sorry.d === d), false], ask:[h.stress > 60, false], rest:[h.sta < 30 || h.stress > 70, false] }[k];
  if (!T) return null; return T[0] ? 'good' : T[1] ? 'bad' : null;
}
const TM_SAY = { good:['他眼睛都亮了', '他看起來特別開心', '這句話他好像真的聽進去了', '他笑得很真心'], bad:['他好像沒聽進去', '他愣了一下', '他回得有點敷衍', '他看起來不太是滋味'],
  scoldGood:['他低下頭，好像真的知道錯了'], scoldBad:['他一臉委屈'] };
const TALK_CD = { supply:1, praise:1, cheer:1, warn:2, scold:2, drink:3, meal:2, heart:2, train:3, gift:6, sorry:1, ask:1, rest:1 };
const talkLeft = (h, k) => { if (MSG_TALK.includes(k)) { const w = (h.talkW || {})[k]; return w == null ? 0 : Math.max(0, TALK_CD[k] - (dk() - w)); } const l = h.talked[k]; return l == null ? 0 : Math.max(0, TALK_CD[k] - (S.day - l)); };   // v21.49（開發者 12/12 選丙）：傳訊息的間隔照週，約出去照月
const talkU = k => MSG_TALK.includes(k) ? '週' : '個月';
const talkMul = (h, k) => { if (k === 'sorry') return sorryMul(h);   /* §I2-7-1：道歉有自己的打折 */ const W = MSG_TALK.includes(k), now = W ? dk() : S.day; return 1 / (1 + (((W ? h.talkLogW : h.talkLog) || {})[k] || []).filter(d => now - d < 12).length * .35); };   // v21.49：傳訊息照週（12 週內用幾次），約出去照月
// v17.22：開羅式互動選單（3×3 方格，寫清楚花費、冷卻、效果減弱）
const TALK_PIX = { supply:'照顧', sorry:'人情帳', ask:'問號', rest:'休息', praise:'口碑', warn:'驚嘆', cheer:'心情', scold:'打叉', drink:'酒窖', meal:'幫忙', heart:'說話', train:'訓練室', gift:'寶物' };   // v17.67：互動選單的像素圖示
const TALK_IC = {
  praise:'<path d="M7 11v9H4v-9z"/><path d="M7 11l4-7c1.5 0 2.5 1 2 3l-1 3h6c1 0 2 1 1.7 2.2l-1.6 6.3c-.3 1-1 1.5-2 1.5H7"/>',
  warn:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  cheer:'<path d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z"/>',
  scold:'<path d="M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  drink:'<path d="M6 4h10v12a3 3 0 01-3 3H9a3 3 0 01-3-3z"/><path d="M16 8h2a2 2 0 010 4h-2"/>',
  meal:'<path d="M4 12h16a8 8 0 01-16 0z"/><path d="M9 4v4M12 3v5M15 4v4"/>',
  heart:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  train:'<path d="M4 20L20 4M14 4h6v6"/><path d="M4 14l6 6"/>',
  gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M4 13h16"/><path d="M12 9c-2-4-6-4-6-1s6 1 6 1c2-4 6-4 6-1s-6 1-6 1"/>' };
const supNear = h => h.mission && h.mission.stay && h.mission.tent ? `他在${ZONES[h.mission.z].n}紮營，委託做完就回來了；礦坑以後的遠地才需要送` : h.mission && h.mission.stay ? `他住在${OUTPOST_N[h.mission.z]}，那裡有小攤；礦坑以後的遠地才需要送` : '他在近的地方，晚上就回來了；礦坑以後的遠地才需要送';
function talkState(h, t){
  if (['gone', 'private', 'dying', 'visit'].includes(h.act) || noReach(h)) return { off:1, t:pron(h) + '不在' };
  const msg = MSG_TALK.includes(t.k);
  if (h.act === 'mission' && !mHome(h) && !msg) return { off:1, t:'出門在外' };
  if (t.k === 'rest' && (h.act === 'mission' || h.act === 'hunt') && h.ot && h.ot.d === dk() && !h.ot.stop) return { off:1, t:'看排程的收工時間' };   // 檢查員 1：加班中叫他早點休息，嘴上答應人卻還在打 → 改成指去排程頁關加班
  if (!msg && S.agOut) return { off:1, t:'你出門了' };   // v21.02（I2-互 ③）：你出門跑業務也能傳訊息，約出去不行
  if (t.k === 'sorry' && sorryNo(h)) return { off:1, t:'他不想聽' };
  if (t.k === 'sorry' && !(h.sorry && S.day - h.sorry.d <= 1)) return { off:1, t:'現在不用' };
  { const ds = dateState(h, t.k); if (ds) return ds; }
  if (t.k === 'supply' && h.supply) return { off:1, t:'在路上' };
  if (t.k === 'supply' && !supFar(h)) return { off:1, t:'他在附近' };
  const l = talkLeft(h, t.k); if (l) return { off:1, t:`再 ${l} ${talkU(t.k)}`, cd:1 };
  if (t.cost && S.gold < t.cost) return { off:1, t:'錢不夠', red:1 };
  if (!msg && meetNo(h)) return { t:h.sta < 20 ? '他太累了' : '他心情不好', later:1 };   // v21.02：約出去，他太累或心情很差會說改天（不算用掉）
  if (msg && h.msgQ) return { off:1, t:'等他回' };
  if (msg && h.fighting) return { t:'打完才回' };
  return { t:t.cost ? `${t.cost} 金` : '免費', weak:talkMul(h, t.k) < .75 };
}
let talkPg = 0;   // v17.103：0＝日常（九格）、1＝交情（life.js 的 BOND）
// v22.70（開發者 12/19 選「教學期間只留要按的」）：新手教學期間（互動選單的翻頁卡 FEAT id 21 還沒開）日常只有「稱讚」、交情只有「一起吃飯」，沒有鎖住的格子、心裡話、「新」；交情頁籤教到約吃飯（第 9 步）才出來
const talkNb = () => typeof featOn === 'function' && !featOn('tlk');
function openTalkMenu(pg){
  const h = H(); closeTalkMenu(); if (pg != null) talkPg = pg; if (typeof BOND === 'undefined') talkPg = 0;
  const nb = talkNb(), nbPg1 = !nb || (typeof tutCur !== 'undefined' && tutCur && tutCur.n === 9) || (typeof tutHas === 'function' && tutHas('d', 9)); if (!nbPg1) talkPg = 0;
  const away = h.act === 'mission' && !mHome(h);
  const seen = h.msgSeen || [], tcell = k => { const i = TALK.findIndex(t => t.k === k), t = TALK[i]; if (!t) return ''; const st = talkState(h, t), msg = MSG_TALK.includes(k), nw = !nb && msg && ['ask', 'rest'].includes(k) && !seen.includes(k);
    return `<button class="pb tc2${msg ? ' tmsg' : ''}${st.off ? ' gy' : ''}${st.red || st.cd || st.later ? ' red' : ''}" data-ti="${i}" ${st.off ? 'aria-disabled="true"' : ''}>${nw ? '<span class="tg">新</span>' : st.weak ? '<span class="tg">減弱</span>' : ''}${msg ? '<span class="tbub"></span>' : ''}${IC(TALK_PIX[t.k], 2, st.off)}${k === 'meal' && typeof g5DishTag === 'function' ? g5DishTag() : ''}<b>${t.n}</b><i>${st.cd ? IC('時間', 1) : t.cost && !st.off && !st.later ? IC('金幣', 1) : ''}${st.t.replace(' 金', '')}</i></button>`; };   // v17.67：像素圖示
  const hk = typeof hlKnown === 'function' ? hlKnown(h) : 0;
  const cells = nb ? (talkPg === 1 ? tcell('meal') : tcell('praise')) : talkPg === 1 ? MEET_TALK.map(tcell).join('') + bondCells(h) + `<button class="pb tc2 thl" data-hlf="1">${IC('說話', 2)}<b>心裡話</b><i>${hk ? hk + ' 件 ›' : '還沒有 ›'}</i></button>` : MSG_TALK.map(tcell).join('');   // v21.02（I2-互 ②）：日常 7 格、交情 9 格
  if (talkPg === 0) h.msgSeen = [...new Set(seen.concat(['ask', 'rest']))];
  if (talkPg === 1 && !nb) bondSeen(h);   // 先畫好「新」，再記成看過（分頁上的紅點就不會亮）
  const tabs = typeof BOND === 'undefined' || !nbPg1 ? '' : `<div class="tb1">${['日常・傳訊息', '交情・約出去'].map((n, i) => `<button class="${talkPg === i ? 'on' : ''}" data-pg="${i}">${n}${i === 1 && !nb && bondNew(h) ? '<i class="d"></i>' : ''}</button>`).join('')}</div>`;
  const d = document.createElement('div'); d.id = 'tmenu'; d.innerHTML = `<div class="tdim"></div><div class="tbox pb" role="dialog" aria-label="跟${esc(h.name)}互動"><div class="th">${IC('互動', 2)}<b>跟${esc(h.name)}互動</b><span class="rsp"></span><span class="num s">${IC('心情', 1)}<b>${moodNow(h)}</b></span></div>${tabs}${away && talkPg === 1 ? `<div class="tn">${pron(h)}出門在外，回來才能約</div>` : S.agOut && talkPg === 1 ? '<div class="tn">你出門了，回來才能約</div>' : ''}<div class="tg3${!nb && talkPg === 0 ? ' d8' : ''}">${cells}</div></div>`;
  document.body.appendChild(d);
  d.querySelector('.tdim').onclick = closeTalkMenu;
  d.querySelectorAll('[data-hlf]').forEach(b => b.onclick = () => { closeTalkMenu(); openSheet('hero', 'mind'); m10Go('heart'); });
  d.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => openTalkMenu(+b.dataset.pg));
  d.querySelectorAll('[data-bi]').forEach(b => b.onclick = () => { const i = +b.dataset.bi, st = bondState(H(), BOND[i]); if (st.off) { toast(st.lock ? '還沒解鎖' : st.cd ? `${BOND[i].n}還要等 ${talkLeft(H(), BOND[i].k)} 個月` : st.t); return; } closeTalkMenu(); bondDo(i); });
  d.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { const i = +b.dataset.ti, st = talkState(H(), TALK[i]); if (st.off) { toast(st.cd ? `${TALK[i].n}還要等 ${talkLeft(H(), TALK[i].k)} ${talkU(TALK[i].k)}` : TALK[i].k === 'supply' && st.t === '他在附近' ? supNear(H()) : TALK[i].k === 'supply' && st.t === '在路上' ? '補給已經在路上了' : st.t); return; } closeTalkMenu(); talk(i); });
}
function closeTalkMenu(){ const m = $('tmenu'); if (m) m.remove(); }
let talkFx = null, talkMore = false;
const TALK_ME = { get rest(){ const h = typeof H === 'function' && S && H(); return h && h.campOut ? '在外面待夠了，回家睡吧' : '今天早點休息吧'; }, praise:'做得很好！', warn:'出門小心點，別逞強', cheer:'別擔心，你可以的', scold:'你最近太散漫了！', drink:'走，今晚我請你喝一杯', meal:'一起去吃頓飯吧', heart:'最近還好嗎？想聊聊嗎？', train:'走，我陪你練一下', gift:'這個送你', sorry:'上次是我不對，對不起', ask:'在幹嘛？' };
// v21.02（I2-互）：日常＝傳訊息（不用見面）、交情＝約出去（要見面）
const MEET_TALK = ['drink', 'meal', 'gift'];   // 交情頁前三格（定義在 TALK，其餘五格在 life.js 的 BOND）；v21.40：聊心事不再單獨一格，第九格改放「心裡話」
const meetNo = h => (h.sta < 20 || h.mood < 25) && !(typeof tNew === 'function' && tNew());   // v22.67（試跑 12/18）：新手第一個月約他一定答應（教學教約吃飯，他說「好累改天」會一直重來卡住）
function meetLater(h, n){ addMsg('me', `要不要一起${n.replace(/^(請|一起|陪他|陪她)/, '')}？`); TALKN++; try { say(h.sta < 20 ? pickS(['好累，改天好嗎', '……下次吧，今天真的沒力氣', '腿都抬不起來了，改天吧']) : pickS(['今天心情不太好……改天吧', '……我想一個人待著，下次好嗎', '今天提不起勁，改天再約'])); } finally { TALKN--; } toast(h.sta < 20 ? `${pron(h)}太累了，改天再約` : `${pron(h)}心情不好，改天再約`);   /* v23.04（方絢 12/21，Duet v23.03 第 4 局）：說出為什麼不去 */ renderAll(); }
// v21.39（改動要求 R，開發者 12/11）：一起吃飯、請喝一杯、一起散步、慶功宴＝約好當晚去。按下去他只先答應；晚上真的出去之後（22:00）才算錢、算心情；
// 去不成（受傷躺著、在外面露營、談判中、你出門沒回來……）就取消，不收錢、不算用掉。記的是第幾週（dk），不存 performance.now。
const DATE_K = ['drink', 'meal', 'walk', 'party'], DATE_LAST = 21;
function dateState(h, k){ if (!DATE_K.includes(k)) return null;
  if (h.date && h.date.day === dk()) return h.date.k === k ? { off:1, t:'今晚去', tip:'已經約好了，今晚收工後去' } : { off:1, t:'今晚有約', tip:'今晚已經約了別的' };
  if (hourOf() >= DATE_LAST && !talkLeft(h, k)) return { off:1, t:'太晚了', tip:'今天太晚了，明天再約' };
  return null; }
function dateMake(h, k, src, me){ const pay = ((src === 't' ? TALK : BOND).find(x => x.k === k) || {}).cost;
  h.date = { day:dk(), k, src, had:k in h.talked, prev:h.talked[k] }; h.talked[k] = S.day;
  addMsg('me', me); const now = typeof lzFree === 'function' && lzFree(h);
  TALKN++; try { say(now ? pickS(['好啊，走吧', '現在嗎？好，走']) : pickS(['好啊，晚上見', '好，收工後去找你', '嗯，今晚見'])); } finally { TALKN--; }
  toast((now ? '約好了，這就去' : '約好了，今晚收工後去') + (pay ? now ? '（回來才算錢）' : '（去了才算錢）' : '')); renderAll(); }
function dateSettle(h){ const d = h.date; if (!d) return; h.date = null; soloZero(h);   /* §I2-3g */
  if (d.src === 't') { const T0 = TALK.find(t => t.k === d.k); if (T0) talkFire(h, T0, 2); }
  else if (typeof bondFire === 'function') { const B0 = BOND.find(b => b.k === d.k); if (B0) bondFire(h, B0, 1); }
  }   // v21.40：那晚他可能自己開口（§I2-8-頁：hearttalk.js 包在最外面，宵夜、那道菜都算完才叫）
function dateCancel(h, quiet){ const d = h.date; if (!d) return; h.date = null;
  if (d.had) h.talked[d.k] = d.prev; else delete h.talked[d.k];
  if (quiet) return;
  if (S.agOut) sys('（你還沒回來，今晚的約取消了，沒有收錢）');
  else { TALKN++; try { say(pickS(['今天不行，改天吧', '抱歉，今晚去不了', '……今晚沒辦法，下次吧'])); } finally { TALKN--; } toast('今晚沒去成，不收錢、這次不算'); }
  renderAll(); }
function dateCheck(h, hr){ const d = h.date; if (!d) return;
  if (!offline && d.day === dk() && h.act === 'visit') { dateCancel(h, 1); sys(`（${h.name}回老家了，今晚的約取消，沒有收錢）`); return; }   // §I2-5c：約好以後他才回老家
  if (d.day !== dk()) { const z = S.lz; if (!offline && z && z.day === d.day && z.k === 'boss' && !z.done) { z.done = 1; h.date = null; soloZero(h); const T0 = (d.src === 't' ? TALK : BOND).find(x => x.k === d.k), c = T0 && T0.cost || 0; if (c > 0) { S.gold -= c; finAdd('treat', -c); } adj('mood', 4); adj('trust', 1); if (['meal', 'drink'].includes(d.k)) whyAdd(d.k, 6, '', d.day); sys(`（昨晚和${h.name}出去了${c > 0 ? `，花了 ${fmt(c)} 金` : ''}）`); } else dateCancel(h, 1); return; }   // 隔天才發現（離線、跳過）：安靜取消   // v22.88（Duet 薪酬試玩第 4 局：一起吃飯沒扣錢）：那晚其實去了（還沒結算就換週）照樣結算
  if (offline) return;
  if (hr >= 22.3) { const z = S.lz; if (z && z.day === dk() && z.k === 'boss' && !z.done) { z.done = 1; dateSettle(h); } else dateCancel(h); } }
function talkDeliver(h){ const q = h.msgQ; h.msgQ = null; const T0 = q && TALK.find(t => t.k === q.k); if (T0) talkFire(h, T0, 1); }
// v21.49（開發者 12/12 選甲，草圖確認）：送補給——他在礦坑以後的遠地時，傳訊息頁第八格；20 金、一週一次；驛站馬車送藥水和便當，他晚上回據點拿到（心情 +5、體力 +10）
const supFar = h => { const z = h.act === 'mission' && h.mission ? h.mission.z : h.zone; return z >= 3 && !['gone', 'private', 'dying', 'visit'].includes(h.act); };
function supSend(h){ if (S.gold < 20) { toast('錢不夠'); return; } S.gold -= 20; finAdd('svc', -20, '送補給'); (h.talkW = h.talkW || {}).supply = dk(); const late = hourOf() >= 15;
  const pp = shopPotP('h'), np = Math.max(0, Math.min(3 - potTot(h), potLeft(h, 'h'), Math.floor(S.gold / pp))); if (np) { S.gold -= np * pp; finAdd('shop', -np * pp); }   // 藥水剩量（開發者 12/15）：送補給原本只送便當；血量藥水不到 3 瓶就補到 3 瓶（照商店價）
  h.supply = { w:dk() + (late ? 1 : 0), p:np };
  addMsg('me', '我請驛站送了便當和補給品過去，記得拿'); ev('good', '送補給', `驛站馬車出發了，${h.name}${late ? '明天' : ''}晚上回據點就拿得到（20 金${np ? `，加 ${np} 瓶血量藥水 ${np * pp} 金` : ''}）`); toast(late ? '驛站馬車出發了，明天晚上送到' : '驛站馬車出發了，晚上送到'); renderAll(); }
function supTick(h){ const s = h.supply; if (!s) return; if (!offline && (dk() < s.w || (dk() === s.w && hourOf() < 18))) return; h.supply = null;
  if (!supFar(h) || ['bed', 'gone', 'private', 'visit', 'dying', 'dead', 'left', 'retired'].includes(h.act)) { S.gold += 20; finAdd('svc', 20); if (s.p) potBox().pot_h0 = (potBox().pot_h0 || 0) + s.p; if (h.talkW) delete h.talkW.supply; ev('', '送補給', `補給送到時${h.name}不在據點，驛站把 20 金退回來了${s.p ? '，藥水放回事務所的櫃子' : ''}`); return; }   // 去不成就說一聲、錢和冷卻還回去
  adj('mood', 5); adj('sta', 10); if (s.p) { if (h.mission) h.mission.potIn = 1; const g = Math.min(s.p, potLeft(h, 'h')); h.pots = (h.pots || 0) + g; if (s.p > g) potBox().pot_h0 = (potBox().pot_h0 || 0) + s.p - g; } const zz = typeof isAsleep === 'function' && isAsleep();
  if (!offline && !zz) { TALKN++; try { say(pickS(['補給收到了！便當還是熱的', '是你送的吧？謝啦，剛好肚子餓了', '……有人記得我在這裡，真好'])); } finally { TALKN--; } } ev('good', '送補給', `${h.name}${zz ? '醒來時看到' : '拿到'}補給了（心情、體力回了一點${s.p ? `，血量藥水多 ${s.p} 瓶` : ''}）`); }
function talk(i){
  const h = H(), T0 = TALK[i];
  { const ds = dateState(h, T0.k); if (ds) { toast(ds.tip); return; } }
  if (talkLeft(h, T0.k) > 0) { toast(`${T0.n}還要等 ${talkLeft(h, T0.k)} ${talkU(T0.k)}`); return; }
  if (T0.k === 'supply') { if (!supFar(h)) { toast(supNear(h)); return; } supSend(h); return; }
  if (T0.cost && S.gold < T0.cost) { toast('錢不夠'); return; }
  if (['gone', 'private', 'dying', 'visit'].includes(h.act) || noReach(h)) { toast(`${pron(h)}現在不在`); return; }
  if (h.act === 'mission' && !mHome(h) && !MSG_TALK.includes(T0.k)) { toast(`${pron(h)}出門在外，只能傳訊息`); return; }   // v17.7
  if (!MSG_TALK.includes(T0.k) && S.agOut) { toast('你出門了，回來才能約'); return; }
  if (T0.k === 'sorry' && sorryNo(h)) { toast('他不想聽'); return; }
  if (T0.k === 'sorry' && !(h.sorry && S.day - h.sorry.d <= 1)) { toast('現在不用道歉'); return; }
  if (MSG_TALK.includes(T0.k) && h.msgQ) { toast(`${pron(h)}還沒回上一則訊息`); return; }
  if (!MSG_TALK.includes(T0.k) && meetNo(h)) { meetLater(h, T0.n); return; }
  if (DATE_K.includes(T0.k)) { dateMake(h, T0.k, 't', TALK_ME[T0.k]); return; }
  h.talked[T0.k] = S.day; if (MSG_TALK.includes(T0.k)) (h.talkW = h.talkW || {})[T0.k] = dk();
  if (MSG_TALK.includes(T0.k) && h.fighting) { addMsg('me', TALK_ME[T0.k]); h.msgQ = { k:T0.k }; toast(`訊息傳出去了，${pron(h)}打完這一場才回`); renderAll(); return; }   // v21.02（I2-互 ③）：打怪中收到訊息，打完這一場才回
  talkFire(h, T0); }
function talkFire(h, T0, late){ if (h.st && ['praise', 'cheer', 'drink'].includes(T0.k)) h.st.cared++;
  if (!late) addMsg('me', TALK_ME[T0.k]);
  const tm = TALK_TM = talkTiming(h, T0.k), tmul = T0.k === 'scold' ? 1 : tm === 'good' ? 2 : tm === 'bad' ? .5 : 1;   // v17.101：看時機（責備在自己的 f 裡算）
  const bm = talkMul(h, T0.k), mul = bm * tmul, b = { mood:h.mood, trust:h.trust, stress:h.stress, lv:h.lv, exp:h.exp };
  let fr; TALKN++; try { fr = T0.f(); } finally { TALKN--; } TALK_TM = null;
  if (fr === 'dlg') return;   // v21.02：聊心事開對話框，聊完才算結果（hlEnd）
  if (late === 1 && T0.k !== 'sorry' && (h.act === 'mission' || h.act === 'hunt') && chance(.3)) { TALKN++; try { say('嗯'); } finally { TALKN--; } }   // 太忙，只回一個「嗯」（效果照算）
  if (T0.k === 'scold' && h.trust < b.trust && typeof sorryMark === 'function') sorryMark(h, b.trust - h.trust);   // v17.103：之後可以道歉
  TALKN++; try { talkResult(h, T0.k, b, bm, tmul, tm); } finally { TALKN--; }
  whyTalk(h, T0.k, b);   // §B5-3-1
  if (typeof heartMsg === 'function' && !(T0.k === 'sorry' && sorryNo(h))) heartMsg(h, T0.k);   // v21.40：傳訊息時，他心裡正好有事就多說一句
}
// v17.103：互動結果（九格和交情共用）：同一種用太多次、時機對錯只放大／打折好處，再跳飄字
function talkResult(h, k, b, bm, tmul, tm){
  const mul = bm * tmul, T0 = { k };
  // 同一種互動用太多次，效果會變差（只打折好處）；時機對、錯也只放大／打折好處
  [['mood', 1], ['trust', 1], ['stress', -1]].forEach(([k, good]) => { const d = h[k] - b[k]; if (d * good > 0 && mul !== 1) h[k] = clamp(b[k] + d * mul, 0, 100); });
  if (MSG_TALK.includes(T0.k)) { h.talkLogW = h.talkLogW || {}; (h.talkLogW[T0.k] = (h.talkLogW[T0.k] || []).filter(d => dk() - d < 12)).push(dk()); }
  else { h.talkLog = h.talkLog || {}; (h.talkLog[T0.k] = (h.talkLog[T0.k] || []).filter(d => S.day - d < 12)).push(S.day); }
  const no = k === 'sorry' && sorryNo(h); if (k === 'sorry' && h.sorN >= 2) tm = null;   // 他在提醒你、或不原諒：不寫「他笑得很真心」
  const it = [], dm = Math.round(h.mood - b.mood), dt = Math.round(h.trust - b.trust), ds = Math.round(h.stress - b.stress);
  if (dm) it.push({ t:`心情 ${dm > 0 ? '+' : ''}${dm}`, c:dm > 0 ? '#8fe0b0' : '#ff9a9a' });
  if (dt) it.push({ t:`信任 ${dt > 0 ? '+' : ''}${dt}`, c:dt > 0 ? '#8fd0ff' : '#ff9a9a' });
  if (ds) it.push({ t:`壓力 ${ds > 0 ? '+' : ''}${ds}`, c:ds < 0 ? '#8fe0b0' : '#ff9a9a' });
  if (h.lv > b.lv || h.exp > b.exp + 1) it.push({ t:h.lv > b.lv ? '升級！' : '經驗 +', c:'#c9b6ff' });
  const pos = dm + dt - ds > 0;
  talkFx = { t:performance.now(), items:it, em:pos ? { t:'♥', c:'#ff8ab4' } : it.length ? { t:'!', c:'#ff7b7b' } : { t:'…', c:'#c9cfdb' } };
  const tmL = tm ? TM_SAY[T0.k === 'scold' ? (tm === 'good' ? 'scoldGood' : 'scoldBad') : tm] : null, tmS = tmL && typeof MSG_TALK !== 'undefined' && !MSG_TALK.includes(T0.k) ? tmL.filter(x => !/話|聽|回得/.test(x)) : tmL;   // v21.41：送禮物、約出去不是說話，不用「這句話他聽進去了」
  const tmTxt = tmS && tmS.length ? pickS(tmS) + '　' : '';
  toast(tmTxt + (it.length ? it.map(x => x.t).join('　') + (bm < .75 ? k === 'sorry' ? '（一直道歉，效果變差）' : '（最近太常用，效果變差）' : '') : no ? `${h.name}不原諒你` : `${h.name}沒什麼反應`));
  renderAll();
}

// ================= 臨終五大遺憾 =================　§J1-3
function regrets(h){
  const s = h.st || {}, d = Math.max(1, s.days || 1);
  const own = (s.self || 0) / Math.max(1, (s.self || 0) + (s.forced || 0));
  const work = (s.work || 0) / d;
  const heard = (s.heard || 0) / Math.max(1, (s.heard || 0) + (s.ignored || 0));
  const cared = (s.cared || 0) / Math.max(1, d / 12);
  const fr = friendsN() + (h.partner ? 1 : 0);
  const mood = (s.moodSum || 0) / d;
  const g = (v, a, b) => v >= a ? 0 : v >= b ? 1 : 2;
  const ownS = own + (h.supported ? .1 : 0) - (h.parentsYield || 0) * .05;
  return [
    { n:'沒有勇氣過忠於自己的人生', lv:g(ownS, .7, .5), why:`照自己的意思過的日子，大約占 ${Math.round(own * 100)}%${h.parentsYield ? `；${h.parentsYield} 次順從了爸媽` : ''}` },
    { n:'工作太拼命', lv:work > .8 ? 2 : work > .65 ? 1 : 0, why:`一生中有 ${Math.round(work * 100)}% 的日子在工作` },
    { n:'沒有勇氣表達自己的感受', lv:g(heard * .7 + Math.min(1, cared / 6) * .3, .7, .45), why:`${pron(h)}說出口的話，你回應了 ${Math.round(heard * 100)}%` },
    { n:'沒有和朋友保持聯絡', lv:fr >= 3 ? 0 : fr >= 1 ? 1 : 2, why:fr ? `走到最後，身邊還有 ${fr} 個重要的人` : '走到最後，身邊沒有知心的人' },
    { n:'沒有讓自己更快樂', lv:g(mood, 62, 45), why:mood >= 62 ? '大部分的日子都過得開心' : mood >= 45 ? '開心和難過的日子差不多' : '大部分的日子都悶悶不樂' },
  ];
}
const happyOf = rg => 100 - rg.reduce((a, r) => a + r.lv, 0) * 10;

// ================= 結局與下一代 =================　§J1 §J2 §J3
const SV_END = '收下遣散費，離開了村子', svIs = h => !!h && h.act === 'left' && h.endWhy === SV_END;   // §J2-6 付遣散費換一位（sever.js）
function openEnd(){
  const h = H();
  if (typeof DR !== 'undefined' && DR) { if (+DR.no !== 27 /* 告別那段演完自己會叫 */) DR.after = openEnd; return; } if (typeof apWait === 'function' && apWait(27)) return;   /* §K3-1-4 正冒「！」要跟你告別 */   // v19.15：劇場還在演（例如剛答應退休），演完再出結束畫面
  S.paused = true;
  if (h.act === 'retired' && !h.bye && typeof bigPre === 'function') { if (typeof apOn !== 'function') { addEventListener('load', () => openEnd()); return; } /* 剛打開遊戲，後面的檔還沒載完 */ bigPre(27, { v:{ 幾隻:String(h.kills || 0) } }, () => { h.bye = 1; openEnd(); }, 2); return; } /* §K3-1-4 演完才記：中途關掉，下次從頭演 */   // v19.15：退休先來說再見
  const title = { dead:'戰死', retired:'安穩退休', left:'離開' }[h.act] || '結束';
  const tag = h.bossKill ? '傳奇勇者' : title;
  const rg = regrets(h), happy = happyOf(rg);
  if (!h.walled) { addFame(h.lv * 2 + (h.act === 'retired' ? 30 : 0)); h.walled = 1; S.wall.push({ tag:h.tag ? { ok:h.tag.ok, self:h.tag.self } : undefined, happy, goal:h.goal /* §村-3 故事館放什麼 */, rel:h.rel || '', name:h.name, cls:jobName(h), age:Math.floor(h.age), lv:h.lv, end:tag, act:h.act, c:h.cls /* §B8-7 他的職業（lw_dad.js 回憶裡說自己的武器） */, why:h.endWhy, gen:h.gen, kills:h.kills, face:faceURL(h), from:h.joined ?? h.born, to:S.day, log:(h.log || []).filter(x => x.t).slice(-7).map(x => ({ a:Math.floor(x.age), d:x.d, t:x.t })), topZ:typeof topZ === 'function' ? topZ() : 0, career:h.act === 'retired' && typeof careerSum === 'function' ? careerSum(h) : null }); if (typeof vaultLeave === 'function') vaultLeave(h); }
  if (typeof phEnd === 'function') phEnd(h, rg, happy);   // §I2-9：挑 20 件大事、存家人和遺憾（pasthero.js）；已經存過就不再做
  const c0 = S.cands, cands = c0 ? c0.map(newTr) : makeCands(); if (h.child) cands.forEach(c => { if (c.name === h.child.name && (c.tag || '').startsWith(`${h.name}的`)) c.kid = 1; });   // v21.58：舊存檔停在選人畫面的，補上孩子標記
  S.cands = cands; if (!c0) save();   // 抽好的人馬上存：關掉重開還是同一批，不能重抽
  endStep = 0; endView(h, tag, rg, happy, cands); $('end').classList.remove('full'); $('end').classList.add('on'); $('end').scrollTop = 0;
}
// v17.81 結局新版（design-wip design/ui/草圖_結局.png）：①他的一生 ②選下一位勇者
let endStep = 0;
function endView(h, tag, rg, happy, cands){
  const col = h.act === 'dead' ? 'r' : h.act === 'retired' ? 'g' : 'o', hc = happy >= 70 ? 'cg' : happy >= 40 ? 'co' : 'cr';
  const hexW = Object.keys(HEX).map(k => hexWord(k, h.hex[k])).filter(w => !w.startsWith('介於')).map(w => w.replace(/^比較/, '')).join('・') || '很平均';
  const goal = (GOALS[h.goal] ? GOALS[h.goal].n : '') + (h.said !== h.goal && GOALS[h.said] ? `（對你說的是${GOALS[h.said].n}）` : '') + (h.sentHome ? `，${famFar(h) ? '寄' : '拿'}了 ${fmt(h.sentHome)} 金回${famFar(h) ? '老家' : '家'}` : '');
  if (endStep === 0) {
    $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>第 ${h.gen} 代・生平</b></div>
      <canvas id="endSc" class="esc" width="96" height="48"></canvas>
      <div class="ebd">
        <div class="pb eme">${pimg(h)}<div><div class="enm"><b class="f22">${esc(h.name)}</b><span class="pb ns etag ${col}">${tag}</span></div><span class="num s mu">${IC('戰力', 2)}<b>${jobName(h)}・Lv${h.lv}</b></span></div></div>
        <div class="pb ns ewhy f16">${esc(h.endWhy || '')}</div>
        ${typeof careerHTML === 'function' ? careerHTML(h) : ''}
        ${typeof albumStrip === 'function' ? albumStrip(h) : ''}
        <div class="e3">${[['危險', fmt(h.kills), '打倒的魔物'], ['人際', friendsN(), '交到的朋友'], ['心情', happy, '幸福分數']].map(([ic, v, n], i) => `<span class="pb num"${TIPA(ic, n, '')}>${IC(ic, 2)}<b class="${i === 2 ? hc : ''}">${v}</b></span>`).join('')}</div>
        <div class="pb erows">${[['個性', hexW], ['心願', '最在乎：' + h.des.map(k => DESIRES[k].n).join('・')], ['生平', '人生目標：' + goal]].map(([ic, t]) => `<div>${IC(ic, 2)}<span class="f14">${esc(t)}</span></div>`).join('')}</div>
        <div class="esec"><span>臨終的遺憾</span><span class="num s"${TIPA('心情', '幸福分數', '看他臨終時有幾個遺憾')}>${IC('心情', 2)}<b class="${hc}">幸福 ${happy}</b></span></div>
        <div class="pb erg">${rg.map(r => `<div><span class="erk">${r.lv === 0 ? IC('打勾', 2) : r.lv === 2 ? IC('打叉', 2) : '<b class="co">△</b>'}</span><span><b class="f16">${esc(r.n)}</b><small class="mu">${esc(r.why)}</small></span></div>`).join('')}</div>
        <div class="f14 mu">你從${pron(h)}身上賺到的錢，和${pron(h)}過得幸不幸福，是兩回事。</div>
        <div class="esec"><span>人生年表</span></div>
        <div class="pb etl">${h.log.slice(-14).map(e => `<div><span class="mu">${ym(e.d || 0)}</span><span>${esc(e.t)}</span></div>`).join('') || '<div class="mu">（沒有特別的事）</div>'}</div>
        <button class="pb au ego" id="endNext">${IC('歷代', 2)}<b>選下一位勇者</b></button>
      </div>`;
    endScene($('endSc'), h);
    $('endNext').onclick = () => { endStep = 1; endView(h, tag, rg, happy, cands); $('end').scrollTop = 0; };
  } else {
    $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>第 ${h.gen + 1} 代</b></div>
      <div class="ebd">
        ${S.rep < 30 ? `<div class="f14 cr">口碑太差，只有 ${S.rep < 15 ? 1 : 2} 個人願意來</div>` : ''}
        ${cands.map((c, i) => { const t0 = (c.tag || '').replace(/（.*）/g, ''), sub = ((c.tag || '').match(/（(.*?)）/g) || []).map(x => x.slice(1, -1)).join('・');
          return `<div class="pb ecand"><span class="eav">${pimg(c)}</span><div class="ecm">
            <div class="enm"><b class="f22">${esc(c.name)}</b><span class="pb ns etag p">${esc(t0)}</span></div>
            ${sub ? `<div class="f14 cr">${esc(sub)}</div>` : ''}
            <div class="etr"><span class="num s">${IC('戰力', 2)}<b>${CLS[c.cls].n}</b></span>${[c.trait, c.trait2].filter(Boolean).map(t => `<span class="num s"${TIPA('個性', TRAITS[t].n, TRAITS[t].d)}>${IC('個性', 2)}<b>${TRAITS[t].n}</b></span>`).join('')}</div>
            ${c.heir && c.wpn ? `<div class="etr"><span class="f14 mu">繼承</span>${c.wpn ? `<span class="pb ns num s"${TIPA('戰力', '遺物', '上一代留下來的武器')}>${IC('戰力', 2)}<b class="f14">${WPN.n[c.wpn] + (WNAME[c.cls] || '武器')}</b></span>` : ''}</div>` : ''}
            <div class="etr"><span class="num s mu">${IC('心願', 2)}<b class="f14">自稱${GOALS[c.said].n}</b></span>${c.perks.map(p => `<span class="pb ns etag ${PERKS[p].bad ? 'r' : 'y'}"${TIPA('經驗', PERKS[p].n, PERKS[p].d || '')}>${PERKS[p].n}</span>`).join('')}</div>
          </div><button class="pb au epick" data-c="${i}">就是他</button></div>`; }).join('')}
      </div>`;
    $('end').querySelectorAll('[data-c]').forEach(b => b.onclick = () => nextGen(+b.dataset.c));
  }
}
// 結局場景：草原背景＋戰死＝墓碑和花／退休＝開心地站著／離開＝一個人站在路邊
function endScene(c, h){ if (!c) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#96bed7'; g.fillRect(0, 0, 96, 48);
  try { const st = zoneStrip(0); g.drawImage(st, Math.min(st.width - 96, 150), 78, 96, 48, 0, 0, 96, 48); } catch (e) { g.fillStyle = '#62a05c'; g.fillRect(0, 30, 96, 18); }
  if (h.act === 'dead') { const G = ['..KKKKK..', '.KKKKKKK.', 'KKKKOKKKk', 'KKOOOOOKk', 'KKKKOKKKk', 'KKKKOKKKk', 'KKKKKKKKk', 'KKKKKKKKk', 'kkkkkkkkk'], C = { K:'#c0cbdc', k:'#8b9bb4', O:'#3f2631' }, x0 = 39, y0 = 20, P = (x, y, w, hh, cl) => { g.fillStyle = cl; g.fillRect(x0 + x * 2, y0 + y * 2, w * 2, hh * 2); };
    P(-1, 1, 11, 9, '#3f2631'); P(1, -1, 7, 2, '#3f2631'); P(0, 0, 9, 1, '#3f2631');
    G.forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) P(x, y, 1, 1, C[ch]); }));
    [[30, 36], [60, 36]].forEach(([x, y]) => { g.fillStyle = '#43c878'; g.fillRect(x + 1, y + 2, 1, 4); g.fillStyle = '#e84537'; g.fillRect(x, y, 3, 3); g.fillStyle = '#f7c94a'; g.fillRect(x + 1, y + 1, 1, 1); }); }
  else { try { drawSprite(g, h, h.act === 'left' ? 72 : 48, 40, false, 0, { moving:false, expr:h.act === 'retired' ? 'happy' : 'sad' }); } catch (e) {} } }
function makeCands(){
  const h = H(), out = [];
  const pupil = typeof pupilCand === 'function' ? pupilCand(h) : null;   // v21.49（開發者 12/12）：有收徒弟才有（原本一定有一位）
  if (pupil) { if (h.act === 'dead' && chance(.5)) { pupil.shadow = 1; pupil.tag += '（親眼看著師父倒下）'; } out.push(pupil); }
  // v21.49（開發者 12/12）：接班名單改成七種來歷——自己人（徒弟、他的孩子、前代的孩子）有就一定出現；外來的看口碑來 1～3 位；粉絲、公會新人不再當候選人。
  // 外來的一人一個長處一個代價：長處多強看訓練室、代價多輕看招待所、選人時看不看得到代價看情報站。數字都是暫定。
  if (h.child && h.child.born == null) h.child.born = S.day;   // 舊存檔的孩子沒有記生日，當成剛出生
  if (svIs(h)) {}   /* §J2-6 付遣散費請走的：他的孩子這次不來，留在村子裡 */
  else if (kidAt(h)) { const o = kidCand(h); if (o) out.push(o); }   // v21.57：出去闖蕩的，信來往得好才回來
  else if (h.child && kidAge(h.child) >= DEBUT_AGE) out.push({ kidAge:Math.floor(kidAge(h.child)), name:h.child.name, sex:h.child.sex, trait:pick([h.trait, h.trait2]), perks:h.perks.filter(p => !PERKS[p].bad).slice(0, 1), tag:`${h.name}的孩子`, trust:75, kid:1,
    pro:'一開始就很信任你，接下爸媽的武器和馬' });
  S.wards = (S.wards || []).filter((w, i, A) => { const ok = kidAge(w) < 35 && A.findIndex(x => x.name === w.name && x.parent === w.parent) === i; if (!ok && w.pupil) S.npcs.filter(x => x.gone === 'ward' && x.name === w.name).forEach(x => { x.gone = 'away'; }); return ok; });   // 過了青年就過自己的日子去了，不再來
  S.wards.filter(w => kidAge(w) >= DEBUT_AGE).forEach(w => out.push(w.pupil ? { kidAge:Math.floor(kidAge(w)), name:w.name, sex:w.sex, tag:`前代${w.parent}的徒弟`, trust:70, ward:w.name, master:w.parent, cls:w.cls, trait:w.trait, perks:w.perks || [], lv0:Math.min(NEW_LV_MAX, w.lv0 || 1),
    pro:`前代${w.parent}教過他：同職業，${Math.min(NEW_LV_MAX, w.lv0 || 1)} 級起跳${(w.perks || []).length ? '，帶著師父的特點' : ''}`, con:'只能是同職業' } : { kidAge:Math.floor(kidAge(w)), name:w.name, sex:w.sex, tag:`前代${w.parent}的孩子`, trust:70, ward:w.name, lv0:Math.min(NEW_LV_MAX, w.lv0 || 1), seed:w.seed, kwn:w.kwn, kbb:w.kbb,
    pro:w.out ? `在外面闖過才回來，${Math.min(NEW_LV_MAX, w.lv0 || 1)} 級起跳，一開始就比較信任你` : '在村子裡長大，一開始就比較信任你' }));   // v21.49：前代還小的徒弟、孩子，少年（12 歲）起也會來   // 前代退休時還太小的孩子，長大了也會來
  const T = facEf('gym'), G = facEf('guest'), good = START_PERKS.filter(p => !PERKS[p].bad), lvUp = b => Math.min(NEW_LV_MAX, b + 2 * T);
  const wander = () => ({ tag:'從別村來的流浪者', trust:35 + 5 * G, lv0:lvUp(3), perks:[pick(good)], pro:`身手：在外面闖過，${lvUp(3)} 級起跳，多帶一個特點`, con:'不太信任你' });
  const pool = [wander()];
  if (S.fame >= 800) pool.push({ tag:'慕名而來的新人', trust:60, fastLv:.15 + .05 * T, pro:`天分：升級比別人快 ${Math.round((.15 + .05 * T) * 100)}%` });
  { const ri2 = chance(.5) ? 0 : 1, rv = (S.rivals || [])[ri2]; if (rv) pool.push({ tag:`${rv.n}不得志的勇者`, trust:40 + 5 * G, lv0:lvUp(5), exRival:ri2, pro:`經驗：在${rv.n}待過，${lvUp(5)} 級起跳`, con:`簽了他，${rv.n}會更針對你` }); }
  if (S.rep < 35) pool.push({ tag:'被公會停權過的人', trust:40 + 5 * G, lv0:lvUp(4), excon:1, pro:`身手：${lvUp(4)} 級起跳`, con:'村裡會有人說話，口碑掉一點' });
  if (stageOf() >= 3) pool.push({ tag:'遠方國度來的勇者', trust:35 + 5 * G, perks:good.slice().sort(() => Math.random() - .5).slice(0, 2), pro:'一來就帶著兩個特點', con:'人生地不熟，一開始對誰都有戒心' });
  { const want = S.rep < 30 ? 1 : S.rep < 60 ? 2 : 3, own = out.length, rest = pool.slice(1).map(o => [o, Math.random() + (typeof LW !== 'undefined' && LW.fresh(o) ? 1 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]) /* §B8：能走到還沒看過的人生故事的來歷排前面 */, pickO = [];
    while (pickO.length < want && rest.length) pickO.push(rest.shift()); if (pickO.length < want || !pickO.length) pickO.push(pool[0]);
    while (own + pickO.length < 2) pickO.push(wander());   // 保底 2 人
    pickO.slice(0, Math.max(0, 5 - own)).forEach(o => out.push(o)); }
  const keep = Math.min(5, out.length);
  return [...fameRecruit(out.slice(0, keep).map(o => { const heir = !!((o.master && !o.ward) || o.kid), n = newHero({ ...o, wpn:0 /* §E3-倉：徒弟、孩子不再繼承武器（方絢 12/31） */, gen:h.gen + 1, charms:[] });   /* §J3-1（方絢 1/1）：寶物留寶物庫，新勇者一進來就全部有效 */   /* v17.83：只有徒弟和孩子繼承遺物 */ /* §E3-倉：武器不繼承、寶物在寶物庫全部有效，沒有「繼承」這一列了 */ if (o.fanId) n.fanId = o.fanId; if (o.kidAge) n.kidAge = o.kidAge; if (o.ward) n.ward = o.ward; if (o.lv0 > 1) n.lv = Math.min(NEW_LV_MAX, o.lv0);   /* 舊存檔裡已經算好 10～14 級的候選人也壓到上限 */ ['kid', /* v21.58：原本漏抄，選了他的孩子卻被當外人（馬沒傳、爸媽交情沒算、孩子又「出去闖蕩」） */ 'fastLv', 'exRival', 'excon', 'pro', 'con', 'seed', 'kidOut', 'kwn', 'kbb'].forEach(k => { if (o[k] != null) n[k] = o[k]; }); n.tag = o.tag + (S.rep < 35 ? '（聽過你的傳聞）' : ''); if (o.shadow) { n.stress = 35; n.trust = 70; } n.trust = clamp(n.trust + (S.rep - 60) / 2, 5, 95); return n; })).map(newTr)];
}
// §J2
// 新勇者剛來時信任最高多少（方絢 12/25 選「最高 60」；名單上和簽約那一刻都照這個，村裡已經在帶的勇者不動）
const NEW_TR = 60, newTr = n => { if (n.trust > NEW_TR) n.trust = NEW_TR; if (n.lv0 > NEW_LV_MAX) { if (n.pro) n.pro = n.pro.replace(n.lv0 + ' 級起跳', NEW_LV_MAX + ' 級起跳'); n.lv0 = NEW_LV_MAX; }   /* §B3-1-2 舊存檔停在選人畫面、已經抽好 10～14 級的那批：級數和卡上的字一起壓到上限 */ return n; };
function nextGen(i){
  if (H() && ((H().bag || []).length || matAny(H()))) try { bagHome(true); } catch (e) { console.error(e); }   // 前一位身上背著的寶箱、素材先收進倉庫，不會跟著不見
  const n = S.cands[i], old = H(), local = !n.kidOut && !!(n.master || n.kid || n.ward || n.fanId || n.exRival != null || n.vbKid /* 聽過前代講故事的村裡孩子 */); /* 本來就住村子裡的（出外闖蕩過才回來的孩子 kidOut 照樣從村口走進來） */ n.rel = (n.tag || '').replace(/（.*）/g, ''); delete n.tag;
  if (old.child && (kidAge(old.child) < DEBUT_AGE || svIs(old) && old.child.out == null /* §J2-6：大一點還在家的也留著，之後會來 */)) (S.wards = S.wards || []).push({ name:old.child.name, sex:old.child.sex, born:old.child.born != null ? old.child.born : S.day, parent:old.name, pa:famKid(old) });   // v21.49：還太小的孩子留在村子裡長大
  famSign(n, old);   // §B7 簽約就開一份家人紀錄（跟教學沒有關係）
  if (n.ward) S.wards = (S.wards || []).filter(w => w.name !== n.ward);
  if (n.ward) S.npcs.filter(x => x.gone === 'ward' && x.name === n.ward).forEach(x => { x.gone = 'hero'; });   // 前代的徒弟長大接班
  if (typeof pupilAfter === 'function') pupilAfter(n, old);
  if (old.supply) { if (old.supply.p) potBox().pot_h0 = (potBox().pot_h0 || 0) + old.supply.p; old.supply = null; S.gold += 20; finAdd('svc', 20); }   // 送補給還在路上就換代：錢退回來   // v21.49：沒選上的徒弟離開村莊
  if (((n.master && !n.ward) || n.kid) && old.horse && !n.horse) { n.horse = old.horse; n.horse.out = 0; }   // v17.102：馬傳給徒弟、孩子
  if (S.pay && S.pay.g !== n.gen) payQuit(n.gen, old.act === 'dead' ? `交給${old.name}的家人` : '');   // §G2-薪 v22.84（檢查員 A）：換人那一刻就結清前一位的勇者薪酬
  S.hero = n; if (S.vault && S.vault.belt) n.trust = clamp((n.trust || 50) + 5 * S.vault.belt.lv, 0, 100);   /* v19.9：老舊的冠軍腰帶 */ newTr(n); S.gen = n.gen; const quitL = typeof quitNew === 'function' ? quitNew(n) : null; /* §夜-3-1：收工時間回到 17:30 */ S.gateLose = S.bossLose = S.ckMiss = null; S.debtDays = 0; S.dkQ = null; S.dkAsk = null; S.underworld = 0; S.ugSkip = 0; S.quitAfter = 0; S.ugPr = null; S.agTasks = (S.agTasks || []).filter(t => !t.ug);   /* §惡-8：那些人不會找上新來的 */   /* §G2-缺：沒錢幾個月從新勇者重新數 */ { const P = S.cellPrev || {}; Object.entries(S.cellOpen || {}).forEach(([z, c]) => { P[z] = Math.max(P[z] || 0, c); }); S.cellPrev = P; S.cellK = {}; S.cellNew = {}; }   /* v21.49（開發者 12/12「路歸事務所」）：前代走過的地區誰接班都不用重新開路（原本 v20.39 每一層要新勇者重新打） */
  if (n.exRival != null && S.rivals && S.rivals[n.exRival]) S.rivals[n.exRival].hostile = (S.rivals[n.exRival].hostile || 0) + 1; if (n.excon && typeof repAdd === 'function') repAdd(-3, '簽了被公會停權過的人'); delete n.pro; delete n.con; S.cands = null; S.q = null; S.qq = []; S.mcW = null; S.aucW = 0; S.auc = null; if (S.tourMs) { S.msgs.push(...S.tourMs); S.tourMs = null; } S.tour = S.tourShow = S.tourRep = null; S.defWait = S.defAsk = null; if (S.defPend) { S.defPrep = S.defPend.P || {}; S.defPend = null; S.defNext = S.day + 1; } /* §D6-4：前一位還沒去守的，照新的人重新預告，花錢準備的留著（siege.js sgTick） */ S.siege = null; S.queue = []; S.pinNext = S.pinNow = null; S.poach = null; S.prom = []; S.bigQ = []; /* §J2-6（檢查員）：別家正在找前一位談、你答應前一位的事、他還沒來談的大事，都不留給新來的 */ S.pinCell = null; S.offers = (S.offers || []).filter(o => !o.story);   /* §故-2-3-演：故事線換人從頭來，上一代留在板上的那張收掉 */ /* §E3-10：叫前一位去打的地方不留給新來的 */   /* v17.82：換新勇者時，排程上的任務全部取消 */ S.plan = 0; S.cut = 30; S.paused = false;
  S.mSnap = null; S.yKills0 = n.kills || 0; S.yLv0 = n.lv || 1;   // v21.69（檢查員）：換代要重記月結、年終的底，不然會拿新勇者的 0 去減前代的
  n.born = S.day; n.age0 = n.kidAge ? clamp(n.kidAge, DEBUT_AGE, AGE_MAX) : ri(AGE_MIN, AGE_MAX); n.age = n.age0; delete n.ageNew; delete n.ten;   // v21.49：青年出道 20～22；他的孩子、徒弟照實際年紀（少年 12 歲起）
  if (n.age0 < 20) n.tenX = Math.round((20 - n.age0) / LIFE_K * 12);   // 少年出道的多走一段少年（另外記，放在上下限之後才加）
  try { sys(`第 ${n.gen || S.gen} 代 ${n.name} 接手`); sys(`${old.name}走過的路線都還開著，${n.name}可以直接走進去，打不打得動看他自己`); } catch (e) {}   // v21.26：換代說明＋分隔
  S.npcs.forEach(x => { delete x.rxN; delete x.rxH;   /* §K總-10-12 被上一位的笑聲嚇過，不算在新來的身上 */ if (x.role === 'rival' || x.role === 'elder' || (x.role === 'pupil' && x.alive)) return;   /* v21.49：留下來給新勇者帶的徒弟交情不重抽 */ x.aff = x.id === old.partner && n.kid ? 70 : ['guild', 'gmaster', 'merboss', 'mayor', 'reporter', 'priest', 'merc'].includes(x.role) ? Math.round(x.aff * .5 + ri(0, 10)) : x.role === 'fan' ? Math.round(x.aff * .6) : ri(5, 25); });
  opGen();   // §F3-發-據
  kidWed(n); kidLeft(n, old);   // v21.57
  if (n.fanId) { const f = npc(n.fanId); if (f) { f.alive = false; f.gone = 'hero'; } delete n.fanId; }
  const opa = old.partner && npc(old.partner); if (opa && opa.alive) opa.nodate = 1;
  if (old.act === 'retired') { S.coachUntil = hasU('coach') ? 1e9 : S.day + 60;
    const e = mkNpc({ id:'elder' + old.gen, title:'退休的前代勇者', name:old.name, sex:old.sex, role:'elder', age:old.age, pw:clamp(.5 - (old.age - 40) * .012, .12, .5) }, n.kid ? 85 : n.master && !n.ward ? 70 : 45);
    e.seed = sprSeed(old); if (old.look) e.look = old.look;   // v21.58：退休後還是同一張臉
    if (old.hex) e.hex = { ...old.hex }; e.goal = old.goal; e.trust0 = old.trust; e.fam = famOf(old);   // v19.16：來信、遺產用
    if (opa && opa.alive) { e.mate = opa.id; opa.mate = e.id; e.wed = opa.wed = old.married || 1; e.dating = opa.dating = S.day; if (old.child) e.kids = opa.kids = 1; }
    S.npcs.push(e); news('good', `${old.name}退休了，留在村子裡生活`); }
  $('end').classList.remove('on');
  // §A2-演 v23.13（方絢 12/23）：前一位走到一半的位置、釣魚、抓小偷都不留給新來的；畫面暗一下，第一眼就是他提著行李進村
  if (!offline) { closeSheet(); S.lz = null; CH = null; EPC = null; EPQ = []; S.evening = null; V.homeAt = 0; V.look = V.pan = null; if (VD.office != null) { const late = hourOf() >= 22.5; trReset(late ? VD.home : local ? VD.office : VD.gate - 4); if (late) { V.t = VT.home || 0; V.inside = V.pk = 'home'; V.p = 1; V.fa = 0; } } V.lastRaw = 'vil'; cam.snap = 1; scnFade(); }
  sys(`── 第 ${n.gen} 代 ──`);
  sys(`你和${n.name}簽下了經紀約`); if (quitL) quitL();
  // §A2-演 第一天演一段（feel2.js flFirst）：這幾句寫進對話就好，那句招呼在演出裡講，不會先冒一次泡泡又講一次
  const say1 = t => { if (!offline && typeof flFirst === 'function') { t = flVoice(t); addMsg('hero', t); } else say(t); return t; };
  if (S.rep < 35) say1(pickS(['聽說你很會壓榨人……希望只是謠言', '我先說好，我不接送死的工作']));
  else if (svIs(old) && !old.svBad) say1('聽說上一位，你好好送他走了');   // §J2-6
  let hi; if (n.kidOut) hi = '老闆，我小時候常在你桌子底下睡覺。現在換我站在前面了。'; else if (n.master) hi = '師父常常提起你。從今天起，請多指教。'; else hi = pickS(['你就是我的經紀人？請多指教！', '聽說你很會帶人，別讓我失望喔']);
  delete n.kid; delete n.kidOut; hi = say1(hi); if (typeof flFirst === 'function') flFirst(local, hi);
  if (old.act === 'retired') ev('good', '教練', `${old.name}留在村裡當教練，前 5 年經驗 +20%，也可以找${pron(old)}一起出任務`);
  refreshOffers(); save(); renderAll();
}


// ================= v17.97：後期——魔王復活、新秀挑戰、年紀衰退 =================　§J5
const rvOffer = () => ({ id:900000 + S.rv.n, z:2, n:`討伐復活的${BOSS.n}（第 ${S.rv.n} 次）`, D:S.rv.D, days:3, reward:S.rv.reward, boss:true, rv:1 });   // v20.58：跟骸骨魔王一樣（v21.24：3 個月）
const ROOKIES = ['疾風的', '新星', '紅髮的', '少年劍士', '鐵拳', '銀弓的', '狂犬', '天才法師', '白狼', '流星的'];   // v22.02 命名：外號＋大名單裡現在沒人用的名字
// §J5-2-演：魔王復活、攻進村子真正算的地方
function rvBorn(h){ const n = (S.rvN || 0) + 1, D = Math.round(Math.max(BOSS.D * Math.pow(1.5, n), (h.peakP || powerS(h)) * rand(1.05, 1.3)));
      S.rv = { n, D, until:S.day + 8, reward:Math.round(BOSS.reward * (1 + n * .5)) };
      if (!S.offers.some(o => o.rv)) S.offers.push(rvOffer());
      ev('bad', '魔王復活', `${BOSS.n}又復活了（第 ${n} 次），比上次更強。8 個月內沒人打倒牠，就會攻進村子`); }
function rvRaze(){
      const loss = Math.max(2000, Math.round(Math.max(0, S.gold) * .15)), n = S.rv.n;
      S.gold -= loss; finEv(-loss, '魔王破壞村子的損失'); repAdd(-8, `沒擋住復活的${BOSS.n}`); addFame(-60);
      const vs = S.npcs.filter(x => x.alive && !x.dark && !['rival', 'rival2', 'elder'].includes(x.role)), v = vs.length ? pick(vs) : null;
      if (v) { if (funeralOk() && chance(.15)) npcDies(v, `在${BOSS.n}攻村時喪命`); else { v.sick = dk() + ri(2, 4); news('warn', `${v.name}在魔王攻村時受了傷`, true); } }
      ev('bad', '魔王攻村', `${BOSS.n}攻進了村子！重建花了 ${fmt(loss)} 金。牠吃飽了就走，過幾年還會再來`);
      S.offers = S.offers.filter(o => !o.rv); { const h = H(), a = S.queue.length; S.queue = S.queue.filter(o => !o.defB && !o.rv); const pk = h && h.offMis && h.offMis.o && h.offMis.o.rv; if (pk) h.offMis = null; if (pk || S.queue.length < a) ev('sys', '', `${n ? `第 ${n} 次復活的` : ''}${BOSS.n}已經走了，討伐牠的委託取消`); } S.qKey = S.queue.map(x => x.id).join(',');   /* 已經攻進來了，還排著的村口防衛戰拿掉 */ S.rv = null; S.rvEnd = S.day; S.rvN = n; S.rvNext = S.day + ri(36, 60); }
function lateTick(h){
  if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  h.peakP = Math.max(h.peakP || 0, powerS(h) / ageMul(h));
  // 年紀：35 歲開始戰力每年 -2%（最多 -40%），第一次提醒
  if (careerK(h) >= .7 && !h.ageWarn) { h.ageWarn = 1; ev('warn', '歲月', `${h.name}當勇者好些年了，身手開始不如從前`); if (!offline) say(pickS(['最近早上起床，膝蓋會響……', '以前一下就打倒的怪，現在要兩下了'])); }
  // 魔王復活：打倒骸骨魔王後，每 8～10 年回來一次，一次比一次強
  if (S.bossDone) {
    if (S.rvNext == null) S.rvNext = S.day + ri(24, 48);
    if (!S.rv && S.day >= S.rvNext) { if (!f4Hold('rvup')) rvBorn(h); }   // §J5-2-演：先演村口那段，演完牠才真的出現在委託清單
    else if (S.rv && offline) S.rv.until = Math.max(S.rv.until, S.day + 2);   // v21.54：你不在的時候魔王不攻村，回來還有時間擋（跟別的期限一樣等你）
    else if (S.rv && S.day > S.rv.until && !(!S.rv.def && typeof defStart === 'function' && (S.rv.def = 1) && defStart('boss'))) {   // v19.11：第一次到期先在村口當場打
      if (!f4Hold('rvin')) rvRaze(); }   // §J5-2-演：先演攻進村子那段，演完才扣錢
  }
  // 新秀挑戰：名聲夠高，大約一年一次有年輕勇者來下戰帖
  if (!offline && !S.q && h.lv >= 15 && S.fame >= 300 && S.day >= (S.rookNext || 0) && ['idle', 'rest', 'home', 'hunt'].includes(h.act) && chance(.12)) {
    S.rookNext = S.day + ri(8, 14); const nm = (S.rvRookies || []).length && chance(.6) ? pick(S.rvRookies) : pick(ROOKIES) + freeName(), rp = Math.round((h.peakP || powerS(h)) * rand(.85, 1.12));
    ask('rookie', `（新人「${nm}」在廣場公開向${h.name}下戰帖：「聽說你是這裡最強的？——跟我打一場啊！」）`, ['接受挑戰', '不理他'], { nm, rp }); }
}
Object.assign(QH, {
  rookie(i, d){ const h = H(); let go = i === 0;
    if (i < 0) go = h.trait === 'brave' || h.trait === 'hot' || dw(h, 'status');
    if (go && typeof rookieGo === 'function' && !offline && !S.agOut) { rookieGo(d); return; }   // v19.11：新秀挑戰改在鬥技場當場打
    if (!go) { addFame(-10); if (dw(h, 'status') || h.trait === 'hot') adj('mood', -8); ev('warn', '新秀', `${d.nm}到處說${h.name}不敢應戰`); return; }
    if (chance(winP(power(h) / d.rp))) { addFame(25); adj('mood', 10); remember('duelWin', { n:d.nm }); ev('good', '新秀挑戰', `${h.name}擊敗了來挑戰的新人${d.nm}`); logLife(`擊敗來挑戰的新人${d.nm}`); say(pickS(['還早十年呢', '不錯的新人，再練練吧'])); }
    else { addFame(-40); adj('mood', -15 * loseMood(h)); adj('stress', 10); const r = pick(S.rivals); if (r) r.fame += 30; ev('bad', '新秀挑戰', `${h.name}輸給了新人${d.nm}，${d.nm}被${r ? r.n : '別家事務所'}簽走了`); logLife(`輸給新人${d.nm}`); if (chance(.3)) injure('light', `和${d.nm}比試時受傷`); say(pickS(['……我老了嗎', '可惡，下次不會輸'])); } },
});

// ================= v18.52 限時／不限時任務（12/2 05:41～05:47 開發者，docs/舊討論/勇者經紀人_限時任務_討論.md、草圖 design-wip design/ui/timed） =================　§F1 §F4
// 限時：救人、護送、魔王（含升格考核）、王室委託、王國徵召 → N 個月內做完，時間到沒做完直接失敗（不再多給 1 個月），報酬 ×1.3
// 不限時：其他要打的任務 → 做到完為止；超過預計月數，每個月月初勇者問要不要放棄（不回答也扣心情）；老闆可以在任務頁叫回來
const TIMED_X = 1.3;
function tmCalc(o){ if (!o || o.kind === 'rest' || !(typeof lvOk === 'function' && lvOk(o))) return null;   // 不用打的不分
  const t = typeof scnType === 'function' ? scnType(o) : '';
  return o.boss || o.boss2 || o.ag === 'exam' || o.ag === 'border' || o.rescue || /^王室委託|徵召/.test(o.n || '') || t === 'rescue' || t === 'escort' || t === 'boss' ? 'timed' : 'open'; }
function tmKind(o){ if (!o) return null; if (o.tmk) return o.tmk === 'none' ? null : o.tmk; return tmCalc(o); }
// §G7-1b：舊地區的限時委託多的三成，也不能多到超過新地區同一層的一般委託（談回來的案子另外算價，照舊）
const tmX = o => { const N = !o.biz && !o.boss && !o.boss2 && !o.rv && !o.ag && o.cell != null ? snNew(o.z) : []; return N.length ? clamp(Math.min(...N.map(t => layerGold(t, Math.min(o.cell, cellOpen(t))))) / layerPay(o.z, o.cell), 1, TIMED_X) : TIMED_X; };
function tmMark(o){ if (!o || o.tmk || o.kind === 'rest') return; const k = tmCalc(o); o.tmk = k || 'none';
  if (k === 'timed') { if (o.reward) o.reward = Math.round(o.reward * tmX(o)); if (o.gold) o.gold = Math.round(o.gold * TIMED_X); } }
function tmSweep(){ (S.offers || []).forEach(o => qReg(o, 1)); (S.offers || []).forEach(tmMark); (S.agTasks || []).forEach(tmMark); (S.queue || []).forEach(tmMark); }
const tmEst = o => o.estW ? Math.max(1, o.estW) : Math.max(1, (o.days || o.baseDays || 1) + (o.baseDays ? 0 : o.dx || 0));   /* §F1-10 v23.07：照隻數估的用 estW */   // 出發時已經算進 days 的不再加   // v22.66：找東西、調查多算的那週（map.js scnX）
const tmShow = o => o.z === 0 && !o.estW && ['escort', 'guard'].includes(scnType(o)) ? 1 : tmEst(o);   // 畫面上寫的「預計」：草原的護送、守衛寫 1 週（跟排程 estDays 同一個），想不想放棄照舊看 tmEst
const tmEl = o => o.d0 != null ? Math.max(1, dk() - o.d0 + 1) : 1;   // v21.28：任務做了幾週（d0 存的是第幾週）
// v18.53（12/2 開發者「出任務的文字顯示改為『限時或不限時』『任務名稱』『達標程度』」）：例「不限時｜討伐野豬群｜打倒 6/9」
function misPg(h){ const o = h.mission; if (!o) return '';
  let pg = ''; if (o.qt && o.lv && !(h.dlv && h.dlv.k === 'rescue')) return qTxt(o);   // §F1-3：收集、掃蕩這些都寫同一種
  if (typeof SCN !== 'undefined' && SCN && !SCN.off && typeof mPhase === 'function' && mPhase(h) === 'work' && typeof scnCnt === 'function') pg = scnCnt();
  else if (o.lv && o.lv.w && typeof wqTxt === 'function') pg = wqTxt(o);   // 救人、護送、調查這類照走到哪寫（js/wildmis.js）
  else if (o.lv && o.lv.sp && o.lv.sp.length) pg = `${typeof skGath === 'function' && skGath(o) ? '採到' : '找了'} ${o.lv.sp.filter(p => p.d).length}/${o.lv.sp.length} 處`;   // 晚上、早上也跟白天寫同一種，不改寫打倒幾隻
  else if (o.lv && o.lv.total && scnType(o) === 'probe') pg = `線索 ${Math.min(3, o.lv.clue || 0)}/3`;
  else if (o.lv && o.lv.total) pg = `打倒 ${o.lv.kills || 0}/${o.lv.total}`;
  if (o.lv && o.lv.done && !o.lv.w && h.dlv && h.dlv.k === 'rescue') pg = h.dlv.pet ? `牽${h.dlv.pet === 'cow' ? '牛' : '羊'}走回村子大門` : h.dlv.dest === 'vil' ? '帶人走回村子大門' : '帶人走回王都';   // v22.05
  return pg; }
function mLine(h){ const o = h.mission; if (!o) return '出任務'; const k = tmKind(o), pg = stHold(h) ? '有事要問你' : misPg(h);
  return [typeof withPerson === 'function' && withPerson(o) ? '做到完' : k === 'timed' ? '限時' : k === 'open' ? '不限時' : '', o.n, pg].filter(Boolean).join('｜'); }   // v22.05：有人跟著的任務沒有時間限制、也不中途回家
function tmTxt(h){ const o = h.mission, k = tmKind(o);
  if (k === 'open') return `（不限時・第 ${tmEl(o)} 週，預計 ${tmShow(o)}）`;
  if (typeof withPerson === 'function' && withPerson(o)) return '（做到完）';   // v22.05
  return `（${k === 'timed' ? '限時・' : ''}剩 ${h.actDays} 週）`; }
// 放棄（老闆叫回來 by:'boss'、勇者自己要求 by:'hero'）：沒報酬、不算配額，心情不扣（不是他的錯）
function tmQuit(h, o, by){ if (!o || !o.lv || o.lv.done) return; lvEnd(o, false, { why:'quit', by }); }
function tmQuitDone(h, o){ h.whyMw = dk(); whyDrop('win', 'fail'); h.mission = null; h.alpha = 1; h.leg = null; h.tx = GX; h.ty = GY; if (offline && o.z >= 0 && ZONES[o.z]) { h.x = ZONES[o.z].rect[0] + 10; h.y = ZONES[o.z].rect[1] + 10; }
  const r = o.res || {}; ev('warn', '任務', `「${o.n}」${r.by === 'hero' ? `太難了，${h.name}放棄回來` : `老闆把${h.name}叫回來了`}${o.qt ? `（${qTxt(o, 1)}）` : o.lv && o.lv.w && !o.lv.goal ? `（${wqTxt(o)}）` : `（打倒 ${r.kills || 0}／${r.total || 0}${(() => { const sp = o.lv && o.lv.sp; return sp && sp.length ? `，${skGath(o) ? '採了' : '找了'} ${sp.filter(p => p.d).length}／${sp.length} 處` : ''; })()}）`}，沒有報酬`);   // 12/16 試跑：找東西的委託怪打完了卻寫「打倒 4／4」放棄，看不出是沒找到
  if (o.favor && typeof favorDone === 'function') favorDone(o, false);
  gvFail(o, r.by === 'hero' ? 'lose' : 'quit');   // §F3-發
  setAct('rest'); }
// 每個月月初：不限時、超過預計月數還沒做完 → 勇者問要不要放棄
function tmGiveUpAsk(){ const h = H(), o = h.mission; if (h.act !== 'mission' || !o || !o.lv || o.lv.done || o.defW /* §D6-2：守村隔天接著打是正常的，不問要不要放棄（放棄村子就失守） */ || tmKind(o) !== 'open' || o.d0 == null || wqLead(o) /* §演-7：正牽著牛羊回家 */ || (wqOn(o) && scnType(o) === 'probe' && (o.lv.clue || 0) >= 3) /* 線索查完，只剩躲著的那隻 */ || (typeof withPerson === 'function' && withPerson(o))) return;   // v22.05：有人跟著的任務不問要不要放棄
  if (tmEl(o) <= tmEst(o) + (o.estW ? 1 : 0) || o.guAsk === S.day) return;   /* §F1-10 v23.07（檢查員 5）：照隻數估的比較準也比較緊，超過一週才問要不要放棄 */
  { const L0 = o.lv; if (L0.total && L0.total - (L0.kills || 0) <= 1 && !(L0.sp && L0.sp.some(p => !p.d)) && tmEl(o) <= tmEst(o) + 1 + (o.estW ? 1 : 0)) return; }   // v22.69（試跑 v22.68）：只差最後 1 隻、晚 1 週內，先不問要不要放棄（3／4 就叫回來很可惜）
  o.guAsk = S.day;
  const L = o.lv, sp = L.sp, prog = o.qt ? qTxt(o, 1) : L.w && !L.goal ? wqTxt(o) : [L.total ? `打倒 ${L.kills || 0}／${L.total}` : '', sp && sp.length ? `${skGath(o) ? '採了' : '找了'} ${sp.filter(p => p.d).length}／${sp.length} 處` /* v23.07（Duet v23.06 第 2 局：採蜂蜜寫「找了」） */ : ''].filter(Boolean).join('、');
  const txt = `「老闆，『${o.n}』比想的難……已經第 ${tmEl(o)} 週了，原本預計 ${tmEst(o)} 週。${prog ? `現在${prog}。` : ''}我想放棄。」`;   // v22.52（法師試跑：新手照第一個「好，回來吧」按，三件簡單委託全部白做）：寫出做到哪、原本預計幾週（放棄沒報酬寫在選項上）
  // v20.70（開發者 12/7「離線回來被連問三次想放棄」）：同一件委託只問一次；還在排隊沒回的，只把月數改成最新的
  const wait = (S.qq || []).find(q => q.key === 'giveup' && q.data && q.data.id === o.id); if (wait) { wait.text = txt; wait.until = S.day + 2; return; }
  if (o.guAsked || (S.q && S.q.key === 'giveup' && S.q.data && S.q.data.id === o.id)) return; o.guAsked = 1;
  ask('giveup', txt, ['好，回來吧（放棄，沒報酬）', '再撐一下（心情會掉）'], { id:o.id }); }
QH.giveup = (i, d) => { const h = H(), o = h.mission; if (!o || !o.lv || o.lv.done || (d && d.id !== o.id)) return;   /* v22.39：最後一隻在倒下（等動畫）時不算撤退、不講話 */
  if (wqLead(o)) { say('牠已經跟著我了，先送到大門'); return; }   /* §演-7：排隊等你回的時候剛好牽到 */
  if (i === 0) { if (typeof taCut === 'function' && taCut()) return; /* §D4-4：性格動作演到一半先照算 */ if (o.lv.endWait) return; tmQuit(h, o, 'hero'); say(pickS(['謝謝老闆……下次我會更強', '對不起，我先回來了'])); }
  else { adj('mood', -5); if (i < 0) say(pickS(['……好吧，那我再撐撐看', '沒人回我，那就繼續吧'])); else say(pickS(['好……我再拚拚看', '知道了，再撐一下'])); } };   // 12/2 05:47 開發者：不回答也扣心情
// 任務頁「正在做」（排程下面，草圖_叫回來.png）
let RC_ARM = 0;   // 按了「叫回來」、還沒確認的那件（記委託的 id，換一件就不算）
// §F3-序-卡（方絢 12/23「這段要優化」）：進度的字和「他頭上那行」同一個（misPg）；字裡有 3/8、60% 就畫進度條，沒有（正在找人）就只寫字
function tmBar(pg){ const m = /(\d+)\s*[\/／]\s*(\d+)/.exec(pg), q = /(\d+)%/.exec(pg), r = /剩/.test(pg) ? null : m && +m[2] > 1 ? m[1] / m[2] : q && !m ? q[1] / 100 : null;   // 「魔王剩 60%」是還剩多少，不畫；「收成 80%・打倒 3/8」畫打倒的；只有 1 隻的不畫
  return pg ? `<div class="tmcp">${r == null ? '' : `<span class="tmcb"><i style="width:${clamp(r * 100, 0, 100)}%"></i></span>`}<b>${esc(pg.replace(/(\d)\/(\d)/g, '$1／$2'))}</b></div>` : ''; }
function tmCard(h){ const o = h.mission, k = h.act === 'mission' && tmKind(o);
  if (RC_ARM && (!o || k !== 'open')) RC_ARM = 0;
  if (!o || !(k || (!o.rescue && !o.favor && (h.act === 'mission' || h.dayOut)))) return '';
  const w = !k && typeof mWin === 'function' ? mWin(o) : null, nt = !k && typeof nightJob === 'function' && nightJob(o), wp = k && typeof withPerson === 'function' && withPerson(o), L = o.lv || {};
  const tag = wp ? ['', '做到完'] : k === 'timed' ? ['r', `剩 ${h.actDays} 週`] : k ? ['', '不限時'] : ['', nt && w ? `晚上 ${fmtH(w[0])} 上工` : '做到完'];   // §F3-序 v23.04：不用打的、晚上才上工的也列
  const lead = wqLead(o);   // §演-7：正牽著牛羊回大門，走到才算完成；這段不能叫回來，也不寫預計幾週
  const note = wp ? '天黑也不回家，陪到最後' : lead ? '走到大門就完成' : k === 'timed' ? '時間到沒做完就失敗' : k ? '' : h.dayOut ? '白天先去打怪，傍晚回來' : '';
  const can = k === 'open' && !wp && !lead && !L.done, arm = can && RC_ARM && RC_ARM === (o.id || 1);
  return `<div class="pb ns qk qs4 tmc${k === 'timed' && !wp ? ' risk' : ''}"><div class="q4h"><span class="qsi">${qIcon(o, !!o.ag)}</span><div><b>${esc(o.ag === 'arena' ? o.n || '' : (o.n || '').replace(/^[^：]*：/, ''))}</b></div><span class="tmct ${tag[0]}">${tag[1]}</span></div>
    ${k ? tmBar(misPg(h)) : ''}${arm ? `<div class="tmcq"><span>${o.defW || o.defB ? '叫他回來，村子就守不住，要賠重建的錢' : `叫他回來，這件就放棄了，沒有報酬${esc(gvQuitTx(o))}`}</span><div><button class="pb r" data-b="recall">叫回來</button><button class="pb" data-b="recallno">繼續做</button></div></div>`
      : note || can ? `<div class="tmcf"><span>${note}</span>${can ? '<button class="pb" data-b="recall">叫回來</button>' : ''}</div>` : ''}</div>`; }
function tmRecall(){ const h = H(), o = h.mission; if (h.act !== 'mission' || tmKind(o) !== 'open' || (typeof withPerson === 'function' && withPerson(o)) || wqLead(o) /* §演-7：正牽著牛羊回大門 */ || o.lv && o.lv.done) { RC_ARM = 0; return; }
  if (RC_ARM !== (o.id || 1)) { RC_ARM = o.id || 1; return; }
  RC_ARM = 0; if (typeof taCut === 'function' && taCut()) { toast('他已經要回去了'); return; }   // §D4-4：性格動作演到一半，先照算
  if (o.lv && o.lv.endWait) { toast('快打完了，關掉選單等一下'); return; } tmQuit(h, o, 'boss'); say(pickS(['好，我回去了', '收到，馬上回去'])); }

// ---------- v21.28 退休照「預計年資」（開發者 12/11 下午，清單 93～97）----------　§J5-1 §A1-3
// 簽約時抽一個基本年資（約 8 年，看性格），之後照受傷和舊傷、心情和壓力、信任和陪伴、戀愛結婚加減，落在 6～10 年。數字都是暫定。
// v21.49（開發者 12/12「改成 8 年變老年」、上下限整個往後移一年）：原本基本 7 年、5～9 年；已經簽約的勇者也多一年（h.ten8 記改過了）
const AGE_MIN = 20, AGE_MAX = 22;   // v21.49：青年出道（原本 20～28）
function tenureBase(h){ let y = 8;
  if (hasT(h, 'brave') || hasT(h, 'hot')) y += .5; if (hasT(h, 'careful')) y -= .5; if (hasT(h, 'loyal')) y += .5; if (hasT(h, 'proud')) y += .3;
  if (h.goal === 'health') y -= .7; if (h.goal === 'etf' || h.goal === 'shop') y -= .3; if (h.goal === 'cert') y += .4;
  return Math.round(clamp(y + rand(-.4, .4), 6.5, 9.5) * 12); }
function servedMo(h){ return S.day - (h.joined != null ? h.joined : h.born); }
function tenureMo(h){ if (h.ageNew) { delete h.ageNew; if (h.age0 == null && servedMo(h) < 2) { h.age0 = ri(AGE_MIN, AGE_MAX); h.age = h.age0 + LIFE_K * servedMo(h) / 12; } }
  if (h.ten != null && !h.ten8) { h.ten += 12; if (h.tenMin != null) h.tenMin += 12; h.ten8 = 1; }   /* v21.49：舊規則簽的也多一年 */
  if (h.ten == null) { h.ten = tenureBase(h); h.ten8 = 1; if (servedMo(h) > h.ten - 18) h.ten = h.tenMin = servedMo(h) + 18; }   // 舊存檔做很久的：至少再一年半
  if (h.tenMin == null && h.ten > 114) h.tenMin = h.ten;   // v21.29（第四輪試跑問題 B）：v21.28 已經讀過的舊存檔補上這個底（新簽的最多 114 個月〔v21.49 起，原本 102〕，超過的一定是舊存檔拉長的）
  let m = h.ten;
  m -= (hasP(h, 'lame') ? 10 : 0) + (hasP(h, 'scar') ? 5 : 0) + (hasP(h, 'side') ? 3 : 0);   // 受傷和舊傷
  { const avg = h.st && h.st.days ? h.st.moodSum / h.st.days : 60; m += avg >= 65 ? 4 : avg < 45 ? -6 : 0; if ((h.burn || 0) > 70) m -= 4; }   // 心情和壓力
  m += h.trust >= 75 ? 6 : h.trust >= 55 ? 2 : h.trust < 35 ? -6 : 0;   // 信任和陪伴
  if (famRing(h)) m -= 4; if (h.child) m -= 4;   // 戀愛結婚
  return Math.max(clamp(Math.round(m), 72, 120), h.tenMin || 0) + (h.retStay || 0) + (h.tenX || 0) - (h.quitW ? h.quitW.cut || 0 : 0) /* §I2-3l：把你的重話當真，提早退休 */; }   // v21.29：那一年半要放在 5～9 年的上下限之後才套，不然做超過 7 年半的舊存檔會被夾回 9 年、馬上退休
function careerK(h){ try { return clamp(servedMo(h) / Math.max(1, tenureMo(h)), 0, 1.3); } catch (e) { return 0; } }
// 他為什麼想退：用他自己發生過的事，只講最重要的一兩個
function retireWhy(h){ const L = [];
  if (h.quitW) L.push([10, h.quitW.g ? '你那次問我想做什麼，我一直在想' : '你那次叫我別做了，我一直記得', '你那次說的話，我想了很久', '你那次說的話，我又想起來了']);   // §I2-3l：排最前面，才看得懂為什麼
  if (hasP(h, 'lame')) L.push([9, '這條腿，下雨天就痛', '這條腿撐不了幾年了', '腿越來越不聽話了']);
  else if (hasP(h, 'scar') || hasP(h, 'side')) L.push([7, '舊傷最近常常痛', '身上的舊傷越來越常痛', '昨天舊傷又痛到半夜']);
  if (kidHere(h)) L.push([8, kidBaby(h) ? `${h.child.name}都會叫人了，我卻常常不在` : `${h.child.name}都長這麼大了，我卻常常不在`, `我想多陪陪${h.child.name}`, `${h.child.name}問我什麼時候可以每天回家`]);
  else if (h.married) L.push([6, '家裡的人每次送我出門都不說話', '我想多陪陪家裡的人', '家裡的人說，想跟我過幾天安穩日子']);
  if ((h.burn || 0) > 60 || h.stress > 65) L.push([6, '最近出門前，我會在門口站很久', '我是真的累了', '有時候拿起武器，手會停一下']);
  if (h.trust < 40) L.push([5, '我在想，換個活法會不會比較好', '我想換個活法', '我最近常想，不當勇者的話我會是什麼樣子']);
  if ((h.goal === 'filial' || h.goal === 'health') && famFar(h)) L.push([4, '老家的田，再不回去就荒了', '我想回老家看看', '老家來信了，問我什麼時候回去']);
  if (h.goal === 'shop') L.push([4, '店面我看好了，就差我這個老闆', '我想去開我的店了', '我又去看了一次那間店面']);
  L.push([1, '我想趁還走得動，去做點別的事', '我想趁還走得動的時候停下來', '以前一下就倒的怪，現在要兩下了']);
  return L.sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => ({ hint:x[1], why:x[2], again:x[3] })); }
function retireHint(h){ if (h.retHint) return false; if (qwSoon(h)) return false;   /* §I2-3l：當場那句還沒說、或才說過，至少隔一個月再提 */ h.retHint = S.day + 1; h.retNext = S.day + ri(3, 4); const W = retireWhy(h)[0];
  ev('warn', '退休', `${h.name}${h.quitW ? '又' : '第一次'}提起退休的事`); logLife(h.quitW ? '正式跟經紀人說想退休' : '第一次跟經紀人提起退休'); if (!offline) say(`老闆……${W.hint}。我在想，再做一年左右，就差不多了`); return true; }
// 每個月月底看一次（dayEnd）。回傳 true＝他已經退休了
// §J5-1
function retireTick(h){ if (!h || h.jl || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return false;
  const left = tenureMo(h) - (servedMo(h) + 1);
  if (left <= 9 && !h.retHint) { retireHint(h); return false; }   // 平常是年終那天第一次提（yearEnd）；年終沒趕上的在這裡補
  if (h.retHint && left > 0 && S.day >= (h.retNext || 0) && !offline && !S.q) { h.retNext = S.day + ri(3, 4); say(pick(retireWhy(h)).again); return false; }
  if (left <= 0 && S.day >= (h.retireAsk || 0) && !S.q && !offline && h.act !== 'mission' && !(h.bedDays > 0) && !retWait() && !(S.f9P || []).some(x => x.k === 'f9news') /* 報紙還沒跳出來：醜聞先問完，下個月再提 */) { h.retireAsk = S.day + 3; const W = retireWhy(h);
    ask('retire', `老闆……${W.map(w => w.why).join('，')}。我想退休了，可以嗎？`, h.retAsked ? ['好，你辛苦了'] : ['好，你辛苦了', '再留一陣子，好嗎'], {}, 3); return false; }
  if (left <= -18) { die(`當了 ${Math.max(1, Math.round(servedMo(h) / 12))} 年勇者，${pron(h)}自己決定放下武器退休`, 'retired'); return true; }   // 一直沒回他（長時間離線）：他自己決定
  return false; }
