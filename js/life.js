// ================= v17.102：參與感＋新玩法（claude/勇者經紀人_參與感與互動決議.md、claude/勇者經紀人_新玩法提案.md） =================
// 載入順序：data → sim → art → map → ui → life → main。這裡只放新系統，舊檔案只加掛勾（typeof 檢查）。
// 數字都是先抓的，開發者玩過再調。

const lifeOk = h => h && !['dead', 'retired', 'left', 'dying'].includes(h.act);
const moNow = () => S.day % 12;   // 0＝1 月

// ---------- 個人名聲（每個勇者各自累積） ----------
let PF_WHO = null;   // 藝人完成事務所任務時，名聲記在他身上
function pfAdd(who, v){ if (!who || !v) return; who.pf = Math.max(0, Math.round(((who.pf || 0) + v) * 10) / 10); }

// ---------- 看出個性（陪他、聊心事、回老家） ----------
function revealOne(h, why){
  const km = S.day - h.born, early = h.hexEarly || (h.hexEarly = []);
  const k = Object.keys(HEX).filter(x => km < HEX_REVEAL[x] && !early.includes(x) && !(x === 'H' && h.revealed)).sort((a, b) => HEX_REVEAL[a] - HEX_REVEAL[b])[0];
  if (k) { early.push(k); ev('good', '心裡話', `${why}，你發現${h.name}其實是個「${hexWord(k, h.hex[k]).replace(/^比較/, '')}」的人`); return true; }
  return false;
}
function revealGoal(h, why){
  if (h.revealed) return revealOne(h, why);
  h.revealed = true; remember('reveal'); if (typeof bigQueue === 'function') bigQueue(17, { force:1 }); ev('good', '真心話', `${why}，${h.name}說出了真正的人生目標：「${GOALS[h.goal].n}」`); logLife(`跟你說了真正想過的人生：${GOALS[h.goal].n}`); return true;
}

// =====================================================================
// 3-1 每天一件小事（約 6 成的日子問一次：早上 7 點或收工回村）
// =====================================================================
const DQ = [
  // ---- 早上 ----
  { id:'zone', am:1, c:h => h.act === 'hunt' && h.zone >= 0 && h.zone + 1 <= topZ() && zoneOpen(h.zone + 1) && ratio(h, zD(h.zone + 1)) >= .85 && (hx(h, 'O') > .5 || h.trait === 'brave' || dw(h, 'curiosity')),
    t:h => `今天想去${ZONES[h.zone + 1].n}試試，可以嗎？`, o:['去吧', '照原本的', '你自己決定'], def:2,
    r:[h => { startHunt(h.zone + 1); adj('trust', 1); adj('mood', 3); }, h => { adj('mood', dw(h, 'independence') ? -4 : -1); if (dw(h, 'independence')) adj('trust', -1); }, h => { if (chance(.5)) startHunt(h.zone + 1); adj('trust', 1); }] },
  { id:'tired', am:1, c:h => h.act === 'hunt' && h.sta < 45, t:() => '今天好累……可以休息一天嗎？', o:['休息吧', '撐一下', '只打半天'], def:h => hx(h, 'C') < .3 ? 0 : 2,
    r:[h => { goHome(); setAct('rest'); adj('trust', 2); adj('mood', 3); }, h => { adj('stress', 4); adj('trust', -2); if (hx(h, 'C') < .3) adj('mood', -4); }, h => { h.halfDay = S.day; adj('trust', 1); }] },
  { id:'sharpen', am:1, c:h => h.wpn >= 1 && (h.sharp || 0) <= S.day && chance(.5), t:() => '劍有點鈍了，可以拿去磨嗎？（80 金）', o:['去磨吧', '再撐一下'], def:1,
    r:[h => { if (S.gold < 80) { say('……事務所好像沒錢了'); return; } S.gold -= 80; finAdd('shop', -80); h.sharp = S.day + 3; adj('trust', 1); say('磨好了，砍起來順多了'); }, h => { adj('trust', -1); }] },
  { id:'meal', am:1, c:() => true, t:() => '今天早餐想吃好一點，可以嗎？（20 金）', o:['吃吧，我請', '你自己付', '吃簡單點'], def:1,
    r:[h => { if (S.gold >= 20) { S.gold -= 20; adj('mood', 5); adj('trust', 1); adj('sta', 3); } }, h => { const c = Math.min(h.wallet || 0, 20); h.wallet -= c; adj('mood', 3); adj('sta', 3); }, h => { adj('mood', dw(h, 'eating') ? -4 : -1); }] },
  { id:'trick', am:1, c:h => h.act === 'hunt' && h.lv >= 5, t:() => '我想試一招新的打法，可是怕會受傷……', o:['試試看', '小心為上', '你很強，放手打'], def:0,
    r:[h => { gainExp(expNeed(h.lv) * .05); if (chance(.2)) injure('light', '試新招式時扭到'); }, h => { h.carefulNext = 1; adj('mood', -1); }, h => { adj('mood', 3); adj('stress', -2); if (chance(.1)) injure('light', '打得太猛受了傷'); }] },
  { id:'help', am:1, c:h => !!dqFriend(h) && ['hunt', 'rest', 'idle'].includes(h.act), t:h => `${dqFriend(h).name}說家裡缺人手，我可以去幫忙一個早上嗎？`, o:['去吧', '工作要緊'], def:h => hx(h, 'A') > .55 ? 0 : 1,
    r:[h => { const n = dqFriend(h); if (n) affAdd(n.id, 4); adj('mood', 3); h.halfDay = S.day; h.lateStart = S.day; }, h => { if (hx(h, 'A') > .6) { adj('mood', -3); adj('trust', -1); } }] },
  { id:'home', am:1, c:h => h.age < 26 && chance(.4), t:() => '昨晚夢到老家了……', o:['寫封信回去吧（10 金）', '多賺點錢寄回去', '振作點'], def:1,
    r:[h => { if (S.gold >= 10) S.gold -= 10; adj('mood', 6); adj('stress', -4); }, h => { adj('mood', 1); adj('stress', 2); }, h => { adj('mood', hx(h, 'A') > .6 ? -4 : -2); }] },
  { id:'early', am:1, c:h => hx(h, 'C') > .55 && h.act === 'hunt', t:() => '我想先早起練一下功再出門，可以嗎？', o:['好', '準時出門'], def:0,
    r:[h => { gainExp(expNeed(h.lv) * .05); adj('sta', -6); adj('mood', 2); }, h => { adj('mood', -2); }] },
  { id:'rival', am:1, c:h => h.lv >= 8 && S.rivals && S.rivals.length, t:() => `聽說${S.rivals[0].n}的勇者最近很紅……我是不是輸給他了？`, o:['你比他強', '別管別人', '那就更努力'], def:1,
    r:[h => { adj('mood', 4); adj('stress', -2); }, h => { adj('stress', -3); }, h => { adj('stress', 3); gainExp(expNeed(h.lv) * .03); adj('mood', hx(h, 'C') > .55 ? 2 : -3); }] },
  // ---- 早上（v17.104 補） ----
  { id:'rain', am:1, c:h => h.act === 'hunt' && chance(.3), t:() => '外面在下雨……今天還要出門嗎？', o:['帶傘出門', '今天休息', '下雨天怪比較少，去吧'], def:h => hx(h, 'C') < .3 || hx(h, 'C') < .4 ? 1 : 0,
    r:[h => { adj('mood', -1); }, h => { goHome(); setAct('rest'); adj('mood', 3); adj('trust', 1); }, h => { gainExp(expNeed(h.lv) * .02); if (chance(.1)) injure('light', '雨天路滑跌了一跤'); }] },
  { id:'pot', am:1, c:h => h.act === 'hunt' && h.lv >= 3 && (h.pots || 0) < 1, t:() => '藥水用完了，可以先買一瓶再出門嗎？（30 金）', o:['買吧', '省著點'], def:0,
    r:[h => { if (S.gold < 30) { say('……事務所好像沒錢了'); return; } S.gold -= 30; finAdd('shop', -30); h.pots = Math.min(POT_MAX, (h.pots || 0) + 1); adj('trust', 1); }, h => { adj('stress', 3); }] },
  { id:'kidsick', am:1, c:h => !!h.child && chance(.3), t:() => '小孩今天發燒了……我可以晚點出門嗎？', o:['在家陪他', '我幫你請醫生（60 金）', '工作要緊'], def:0,
    r:[h => { h.halfDay = S.day; h.lateStart = S.day; h.kidSick = S.day; adj('mood', 2); adj('trust', 1); }, h => { if (S.gold >= 60) { S.gold -= 60; adj('trust', 3); adj('mood', 3); } }, h => { adj('stress', 6); adj('mood', -5); if (dw(h, 'family')) adj('trust', -3); }] },
  { id:'ride', am:1, c:h => h.act === 'hunt' && typeof horseOk === 'function' && horseOk(h), t:h => `今天想先騎${h.horse.name}出去兜一圈再上工`, o:['去吧', '直接上工'], def:0,
    r:[h => { h.horse.bond = Math.min(100, (h.horse.bond || 0) + 3); adj('mood', 3); h.lateStart = S.day; }, h => { adj('mood', -1); }] },
  { id:'hair', am:1, c:h => h.act !== 'mission' && chance(.25), t:() => '頭髮好長了，想去剪一下（15 金）', o:['去剪吧，我請', '留長也不錯'], def:0,
    r:[h => { if (S.gold >= 15) { S.gold -= 15; adj('mood', 3); } }, h => { adj('mood', hx(h, 'O') > .6 ? 2 : -1); }] },
  { id:'lucky', am:1, c:h => h.act === 'hunt' && chance(.3), t:() => '今天感覺手氣很好！', o:['那就多打一點', '別得意忘形'], def:0,
    r:[h => { adj('mood', 2); adj('sta', -5); gainExp(expNeed(h.lv) * .03); }, h => { h.carefulNext = 1; adj('mood', -1); }] },
  { id:'fanmail', am:1, c:h => h.lv >= 5 && S.fame >= 50 && chance(.35), t:() => '收到粉絲的信了！要回信嗎？', o:['回吧', '太忙了，先放著', '我幫你回'], def:h => hx(h, 'X') > .5 ? 0 : 1,
    r:[h => { addFame(1); adj('mood', 4); adj('sta', -3); }, h => { adj('mood', -1); }, h => { addFame(1); adj('mood', dw(h, 'independence') ? -2 : 1); }] },
  { id:'snooze', am:1, c:h => h.act === 'hunt' && h.sta < 60 && hx(h, 'C') < .45, t:() => '再讓我睡十分鐘……', o:['好啦', '快起來！', '今天晚點出門'], def:2,
    r:[h => { adj('sta', 4); adj('mood', 2); }, h => { adj('mood', -3); adj('stress', 2); adj('trust', -1); }, h => { h.lateStart = S.day; adj('sta', 6); adj('mood', 2); }] },
  { id:'flowers', am:1, c:h => h.act === 'hunt' && [2, 3, 4].includes(moNow()) && chance(.4), t:() => '今天天氣好好，想繞遠路經過花田再去打怪', o:['去吧', '走近路'], def:0,
    r:[h => { adj('mood', 4); adj('stress', -3); h.lateStart = S.day; }, h => { adj('mood', -1); }] },
  // ---- 收工後 ----
  { id:'date', pm:1, c:h => { const n = h.partner && npc(h.partner); return n && n.alive; }, t:h => `晚上可以約${npc(h.partner).name}嗎？`, o:['去吧', '今天早點睡', '我陪你們去吃飯'], def:0,
    r:[h => { const n = npc(h.partner); h.lzWant = { day:S.day, k:'date', id:n.id, nm:n.name }; adj('trust', 1); }, h => { h.lzWant = { day:S.day, k:'sleep' }; adj('mood', dw(h, 'romance') ? -6 : -2); }, h => { const n = npc(h.partner); h.lzWant = { day:S.day, k:'date', id:n.id, nm:n.name, with:1 }; }] },
  { id:'pub', pm:1, c:h => friendsN() >= 1 && (h.wallet || 0) >= 15, t:() => '朋友約我去酒館，可以晚點回家嗎？', o:['去吧', '別喝太多', '早點休息'], def:0,
    r:[h => { const n = dqFriend(h); h.lzWant = { day:S.day, k:'tchat', id:n ? n.id : null, nm:n ? n.name : '' }; adj('mood', 2); }, h => { const n = dqFriend(h); h.lzWant = { day:S.day, k:'tchat', id:n ? n.id : null, nm:n ? n.name : '' }; h.carefulNext = 1; }, h => { h.lzWant = { day:S.day, k:'sleep' }; adj('mood', hx(h, 'X') > .6 ? -4 : -1); }] },
  { id:'alone', pm:1, c:h => h.stress > 55 && !(S.lz && S.lz.day === S.day), t:() => '今天好累，想一個人靜一靜', o:['好好休息', '去散散步吧', '陪你聊聊'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'read' }; adj('trust', 1); }, h => { h.lzWant = { day:S.day, k:'walk' }; }, h => { adj('stress', -8); adj('trust', 2); adj('mood', hx(h, 'X') < .4 ? -1 : 2); }] },
  { id:'shop', pm:1, c:h => (h.wallet || 0) >= 80 && !(S.lz && S.lz.day === S.day),   /* v20.47：今晚已經決定去做別的（例：已經在逛街）就不再問 */ t:() => '我想去逛街買點東西，可以嗎？', o:['買吧', '存起來比較好', '我送你一樣（50 金）'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'shop' }; adj('mood', 2); }, h => { adj('mood', h.goal === 'etf' ? 1 : -2); }, h => { if (S.gold >= 50) { S.gold -= 50; adj('mood', 6); adj('trust', 2); } }] },
  { id:'fish', pm:1, c:h => hx(h, 'X') < .55 && !(S.lz && S.lz.day === S.day), t:() => '今天想去釣魚放鬆一下', o:['去吧', '練一下劍比較好'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'fish' }; adj('mood', 2); }, h => { h.lzWant = { day:S.day, k:'train' }; adj('mood', -2); }] },
  { id:'lonely', pm:1, c:h => !h.partner && h.age >= 22 && chance(.4), t:() => '大家好像都有對象了……我是不是很差勁？', o:['你很好，只是緣分還沒到', '多出去認識人吧', '工作比較重要'], def:1,
    r:[h => { adj('mood', 4); adj('trust', 2); }, h => { const n = dqFriend(h); h.lzWant = n ? { day:S.day, k:'chat', id:n.id, nm:n.name } : { day:S.day, k:'walk' }; }, h => { adj('mood', dw(h, 'family') || dw(h, 'romance') ? -6 : -3); }] },
  { id:'proud', pm:1, c:h => S.day - (h.goodDay ?? -99) <= 0, t:() => '今天我表現得不錯吧？', o:['很棒！', '還可以更好', '嗯'], def:2,
    r:[h => { adj('mood', 6 * (1 + dw(h, 'acceptance'))); adj('trust', 2); }, h => { adj('stress', 3); gainExp(expNeed(h.lv) * .02); adj('mood', hx(h, 'C') > .6 ? 1 : -3); }, h => { adj('mood', -3); }] },
  { id:'broke', pm:1, c:h => (h.wallet || 0) < 20, t:() => '這個月錢有點不夠用……', o:['給你 50 金', '省一點吧', '你自己想辦法'], def:1,
    r:[h => { if (S.gold >= 50) { S.gold -= 50; h.wallet += 50; adj('trust', 3); adj('mood', 3); } }, h => { adj('mood', -2); }, h => { adj('trust', -3); adj('mood', -4); }] },
  { id:'ache', pm:1, c:h => S.day - (h.lastHurt ?? -99) <= 1, t:() => '今天被打到的地方還在痛……', o:['去看醫生（80 金）', '睡一覺就好', '下次小心點'], def:1,
    r:[h => { if (S.gold >= 80) { S.gold -= 80; h.health = clamp(h.health + 10, 0, 100); adj('trust', 2); } }, h => { h.lzWant = { day:S.day, k:'sleep' }; }, h => { adj('mood', -2); h.carefulNext = 1; }] },
  { id:'book', pm:1, c:h => hx(h, 'O') > .55, t:() => '聽說書店來了新書，晚上想去看', o:['去吧', '早點睡'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'read' }; gainExp(expNeed(h.lv) * .02); }, h => { h.lzWant = { day:S.day, k:'sleep' }; }] },
  { id:'doubt', pm:1, heart:1, c:h => (h.burn || 0) > 60 || h.stress > 70, t:() => '有時候會想，我是不是不適合當勇者……', o:['你做得很好', '下個月休息吧', '那就別做了啊'], def:1,
    r:[h => { adj('mood', 4); adj('trust', 3); adj('stress', -5); }, h => { h.restAsk = S.day + 1; adj('stress', -3); adj('trust', 2); }, h => { adj('trust', -6); adj('mood', -8); if (chance(.15)) h.wantRetire = 1; }] },
  { id:'thanks', pm:1, c:h => h.trust >= 75 && chance(.4), t:() => '謝謝你一直照顧我', o:['應該的', '你也辛苦了', '那就多賺點錢吧'], def:0,
    r:[h => { adj('trust', 1); }, h => { adj('mood', 3); adj('trust', 2); }, h => { adj('mood', -3); adj('trust', -1); }] },
  // ---- 收工後（v17.104 補） ----
  { id:'cook', pm:1, c:h => !!(h.house || h.married), t:() => '今晚想自己煮飯，要來吃嗎？', o:['好啊', '改天吧', '我帶酒過去（30 金）'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'read' }; adj('trust', 2); adj('mood', 3); }, h => { adj('mood', dw(h, 'social') ? -3 : -1); }, h => { if (S.gold >= 30) { S.gold -= 30; adj('trust', 3); adj('mood', 5); } h.lzWant = { day:S.day, k:'read' }; }] },
  { id:'kidplay', pm:1, c:h => !!h.child, t:h => `今天想早點回家陪${h.child.name || '小孩'}玩`, o:['去吧', '先去練劍'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'read' }; h.kidPlay = S.day; adj('mood', 5); adj('stress', -5); }, h => { h.lzWant = { day:S.day, k:'train' }; adj('mood', dw(h, 'family') ? -7 : -4); }] },
  { id:'groom', pm:1, c:h => typeof horseOk === 'function' && horseOk(h), t:h => `${h.horse.name}今天好像有點累，我想幫牠刷刷毛`, o:['去吧', '早點睡'], def:0,
    r:[h => { h.horse.bond = Math.min(100, (h.horse.bond || 0) + 4); adj('mood', 2); h.lzWant = { day:S.day, k:'horse' }; }, h => { h.lzWant = { day:S.day, k:'sleep' }; }] },   // v18.33：答應就去馬廄照顧馬
  { id:'dice', pm:1, c:h => (h.wallet || 0) >= 100 && (hx(h, 'C') < .45 || hx(h, 'C') < .3), t:() => '酒館有人在擲骰子，我想玩兩把……', o:['玩一點點就好', '不准賭', '你自己的錢你決定'], def:2,
    r:[h => { const w = chance(.45) ? 30 : -30; h.wallet = Math.max(0, h.wallet + w); adj('mood', w > 0 ? 4 : -2); h.lzWant = { day:S.day, k:'drink' }; },
       h => { adj('mood', -3); if (dw(h, 'independence')) adj('trust', -2); },
       h => { const w = chance(.45) ? 60 : -60; h.wallet = Math.max(0, h.wallet + w); adj('mood', w > 0 ? 6 : -5); h.lzWant = { day:S.day, k:'drink' }; say(w > 0 ? '贏了！今天手氣真好' : '……輸光了，下次不玩了'); }] },
  { id:'stars', pm:1, c:h => hx(h, 'O') > .45 && chance(.3), t:() => '今晚星星好多，想去廣場看星星', o:['去吧', '明天還要早起'], def:0,
    r:[h => { h.lzWant = { day:S.day, k:'walk' }; adj('mood', 4); adj('stress', -4); }, h => { h.lzWant = { day:S.day, k:'sleep' }; adj('mood', -1); }] },
  { id:'teach', pm:1, c:h => AR().some(a => lifeOk(a)), t:h => `${AR().find(a => lifeOk(a)).name}問我能不能教他幾招`, o:['教他吧', '你也累了，休息'], def:h => hx(h, 'A') > .5 ? 0 : 1,
    r:[h => { const a = AR().find(x => lifeOk(x)); if (a) relAdd(uidOf(h), uidOf(a), 4); h.lzWant = { day:S.day, k:'train' }; adj('mood', 2); }, h => { h.lzWant = { day:S.day, k:'sleep' }; }] },
  { id:'autograph', pm:1, c:() => S.fame >= 200 && chance(.4), t:() => '回村的路上被粉絲認出來了，一直要我簽名……', o:['簽吧', '趕快走'], def:h => hx(h, 'X') > .5 ? 0 : 1,
    r:[h => { addFame(2); adj('mood', hx(h, 'X') > .5 ? 4 : -1); adj('sta', -3); }, h => { adj('mood', hx(h, 'X') > .5 ? -2 : 1); }] },
  { id:'badday', pm:1, heart:1, c:h => h.mood < 40, t:() => '今天什麼都不順……', o:['說來聽聽', '喝一杯就好了（20 金）', '明天會更好'], def:0,
    r:[h => { adj('stress', -6); adj('trust', 2); adj('mood', 3); }, h => { if (S.gold >= 20) { S.gold -= 20; adj('mood', 4); } h.lzWant = { day:S.day, k:'drink' }; }, h => { adj('mood', hx(h, 'C') > .5 ? 1 : -2); }] },
  { id:'bday', pm:1, c:h => { const n = h.partner && npc(h.partner); return !!(n && n.alive) && chance(.25); }, t:h => `${npc(h.partner).name}生日快到了，送什麼好呢？`, o:['我幫你出（100 金）', '送你自己做的東西', '請對方吃頓飯'], def:1,
    r:[h => { if (S.gold >= 100) { S.gold -= 100; affAdd(h.partner, 8); adj('trust', 2); } }, h => { affAdd(h.partner, 5); adj('mood', 2); }, h => { h.wallet = Math.max(0, (h.wallet || 0) - 40); affAdd(h.partner, 6); const n = npc(h.partner); h.lzWant = { day:S.day, k:'date', id:n.id, nm:n.name }; }] },
  { id:'pickles', pm:1, c:() => chance(.3), t:() => '爸媽寄了一大包家鄉的醃菜來', o:['分給鄰居吧', '自己留著吃'], def:h => hx(h, 'A') > .5 ? 0 : 1,
    r:[h => { const vs = S.npcs.filter(n => n.alive && n.role === 'villager'); if (vs.length) affAdd(pick(vs).id, 3); adj('mood', 2); }, h => { adj('mood', 3 + dw(h, 'eating') * 2); }] },
];
function dqFriend(h){ const fs = S.npcs.filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && n.aff >= 50 && n.id !== h.partner && !((n.sick || 0) > S.day)); return fs.length ? fs[S.day % fs.length] : null; }
function dqAsk(h, slot){
  if (S.q || offline) return false;
  S.dqLast = S.dqLast || {};   // v20.99（12/8 試跑：剪頭髮連兩個月問）：同一件小事至少隔半年才再問
  const pool = DQ.filter(q => q[slot] && S.day - (S.dqLast[q.id] ?? -99) >= 6 && (() => { try { return q.c(h); } catch (e) { return false; } })());
  if (!pool.length) return false;
  const q = pool[Math.floor(Math.random() * pool.length)]; S.dqLast[q.id] = S.day;
  ask('daily', typeof dqText === 'function' ? dqText(q, h) : q.t(h), typeof dqOpts === 'function' ? dqOpts(q) : q.o, { id:q.id }, 1); return true;   // v20.52：選項也照經紀人的口氣   // v20.51：照個性換問法
}
QH.daily = function(i, d){
  const h = H(), q = DQ.find(x => x.id === d.id); if (!q) return;
  const yes = i >= 0, def = typeof q.def === 'function' ? q.def(h) : q.def, k = yes ? i : def;
  if (yes) { if (k === def) adj('trust', 1); else h.dqNo = (h.dqNo || 0) + 1; }   // 答應他想要的（他自己會選的那個）信任 +1；常拒絕他就比較少開口
  try { q.r[k] && q.r[k](h); } catch (e) { console.error(e); }
  if (typeof dqReact === 'function') dqReact(q, h, k, def, yes);   // v20.51：回答後照個性接一句
};
// 一天決定一次：問不問、早上還是收工後
function dqPlan(h){
  const p = .6 * (1 - Math.min(.5, (h.dqNo || 0) * .04));
  S.dq = { day:S.day, when:chance(p) ? (chance(.5) ? 'am' : 'pm') : null, done:0 };
}

// =====================================================================
// 3-2 點勇者給指示（次數看個性，太囉嗦他會不爽）
// =====================================================================
function cmdTol(h){ const e = h.entrust ? 1 : 0;   // v17.103：託付之後比較有主見，能忍的次數 -1
  if (dw(h, 'independence') || hx(h, 'A') < .35 || ['hot', 'proud'].includes(h.trait)) return 1; if (hx(h, 'A') > .65) return 5 - e; return 3 - e; }
// v19.0（K4-1a 草圖 design-wip design/ui/k4/草圖_K4-1_點勇者的選單_第二版.png）：點他，左右各 3 顆胖膠囊鈕，字寫在鈕裡；要再選的下面升起小卡；點旁邊空的地方收起來
function cmdOptions(h){
  if (h.act === 'mission') return [['cheer', '加油', '說話'], ['tac', '方針', '危險'], ['quit', '撤退', '村子'], ['file', '檔案', '個性']];
  if (h.act === 'hunt') return [['cheer', '加油', '說話'], ['breath', '休息', '休息'], ['retreat', '回村', '往上'], ['zone', '換地方', '快轉'], ['tac', '方針', '危險'], ['file', '檔案', '個性']];
  const lz = lzFree(h);
  if (lz || ['idle', 'rest', 'home', 'train'].includes(h.act)) return [['talk', '互動', '互動'], ['heart', '聊心事', '心情'], [lz ? 'l:sleep' : 'd:rest', '回家睡', '休息'], lz ? ['l:friend', '找朋友', '人際'] : ['gday', '採集日', '森林'], [lz ? 'l:train' : 'd:train', '去練劍', '訓練室'], ['file', '檔案', '個性']];
  return [['file', '檔案', '個性']];
}
function heroScr(){ const h = H(); if (!h || heroHidden(h)) return null; let p;
  if (typeof HERO_SCR !== 'undefined' && HERO_SCR && performance.now() - HERO_SCR.at < 400) return { x:HERO_SCR.x * cv.clientWidth / cv.width, y:HERO_SCR.y * cv.clientHeight / cv.height };   // v19.29：照畫面上實際的位置
  if (heroMap(h) === 'vil') { if (V.x == null || V.inside) return null; const vp = villagePos(h); p = [vp[0], vp[1] - 9]; } else p = [h.x, h.y - 8];
  const k = cv.clientWidth / 360; return { x:(180 + (p[0] - cam.x) * cam.z) * k, y:(SH / 2 + (p[1] - cam.y) * cam.z) * k }; }
function closeHMenu(){ const m = $('hmenu'); if (m) m.remove(); }
function openCmd(){
  closeHMenu(); const h = H(), ops = cmdOptions(h), pt = heroScr(); if (!pt) { openSheet('hero', 'state'); return; }
  const st = $('mapw'), W = st.clientWidth, z = UIZ, m = document.createElement('div'); m.className = 'hmenu'; m.id = 'hmenu';
  const half = Math.ceil(ops.length / 2), PIT = 49, BH = 35, y0 = clamp(pt.y - (34 + BH + (half - 1) * PIT) * z, 70 * z, st.clientHeight - 220 * z);   // v19.69（照定案草圖 02-09）：鈕大一點、行距 49、圍在他頭上兩側
  const cx = clamp(pt.x, 128 * z, W - 128 * z);   // v19.29：他站在畫面邊邊時，選單不要被切掉
  m.innerHTML = ops.map(([k, n, ic], i) => { const L = i < half, r = L ? i : i - half, zz = r === 1 ? 15 : 0, top = (y0 + r * PIT * z) / z, x = L ? `right:${(W - cx + (30 + zz) * z) / z}px` : `left:${(cx + (36 + zz) * z) / z}px`;   /* 中間那顆往外一點，像圍成弧形 */
    return `<button class="pb hmb" data-cmd="${k}" style="top:${top}px;${x}">${IC(ic, 2)}<b>${n}</b></button>`; }).join('')
    + `<span class="pb ns htag" style="left:${pt.x / z}px;top:${(pt.y + 16 * z) / z}px">${esc(h.name)}・${esc(($('act').textContent || '').replace(/^[^：]*：/, ''))}</span>`;
  st.appendChild(m);
  m.onclick = e => { if (e.target === m) closeHMenu(); };
  m.querySelectorAll('[data-cmd]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.cmd; if (k !== 'tac' && k !== 'quit') closeHMenu(); doCmd(k); });
}
function hCard(title, rows, on){ const m = $('hmenu') || (() => { const d = document.createElement('div'); d.className = 'hmenu'; d.id = 'hmenu'; d.onclick = e => { if (e.target === d) closeHMenu(); }; $('mapw').appendChild(d); return d; })();
  const old = m.querySelector('.hcard'); if (old) old.remove();
  const c = document.createElement('div'); c.className = 'pb hcard'; c.innerHTML = `<div class="hct">${title}</div>` + rows.map(([v, n, d, g]) => `<button class="pb${g ? ' g' : ''}" data-hv="${v}"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</button>`).join('');
  m.appendChild(c); c.querySelectorAll('[data-hv]').forEach(b => b.onclick = e => { e.stopPropagation(); closeHMenu(); on(b.dataset.hv); }); }
// v19.0：戰術方針（D7）：叮嚀一句，聽不聽看個性和信任；一直叫他拚壓力會漲，叫謹慎的人拚他不高興
function tacPick(){ const h = H(), cur = h.tac || 0;
  hCard('戰術方針（今天出門前／打怪中都能改）', [[1, '這次保守一點', '撤退、喝藥水都提早一成', cur === 1], [0, '照你的習慣', cur === 0 ? '（現在）' : '', cur === 0], [-1, '這次拚一點', '都晚一成，壓力會漲', cur === -1]], v => { v = +v;
    const ok = hasT(h, 'loyal') || (!(hasT(h, 'calm') || hasT(h, 'rash') || hasT(h, 'curious')) || chance(.5)) && heeds();
    if (!ok) { h.tac = 0; say(pickS(['我照我的習慣就好', '放心，我知道分寸', '我自己看著辦'])); renderAll(); return; }
    h.tac = v;
    if (v === -1) { adj('stress', 3); if (hasT(h, 'careful')) { adj('mood', -4); say('……好啦，我盡量'); } else say(pickS(['好，拚了！', '包在我身上'])); }
    else if (v === 1) say(pickS(['好，我小心一點', '嗯，不勉強']));
    else say('好，照平常那樣');
    renderAll(); }); }
function doCmd(k){
  if (S.agOut && k !== 'file' && k !== 'tac') { toast('你出門了，回來才能當面說（方針可以請人傳話）'); return; }   // v19.9（業-1）
  if (['tac', 'file', 'talk', 'heart', 'quit', 'zone'].includes(k)) { const h = H();
  if (k === 'tac') { tacPick(); return; }
  if (k === 'zone') { cellCard('go'); return; }
  if (k === 'file') { openSheet('hero', 'state'); return; }
  if (k === 'talk') { openTalkMenu(); return; }
  if (k === 'heart') { const i = TALK.findIndex(t => t.k === 'heart'); if (i >= 0) { const st = talkState(h, TALK[i]); if (st.off) toast(st.cd ? `聊心事還要等 ${talkLeft(h, 'heart')} 個月` : st.t); else talk(i); } return; }
  if (k === 'quit') { hCard(`撤退＝這次任務失敗，沒有報酬`, [['y', '叫他撤退', '', 0], ['n', '再撐一下', '', 1]], v => { if (v === 'y' && h.mission && h.mission.lv && !h.mission.lv.done) { tmQuit(h, h.mission, 'boss'); say('……好，我先撤'); } }); return; }
  }
  const h = H(); if (h.cmdDay !== S.day) { h.cmdDay = S.day; h.cmdN = 0; }
  h.cmdN++; const over = h.cmdN - cmdTol(h);
  if (over > 0) { adj('mood', -3 * over); adj('trust', -2 * over); sorryMark(h, 2 * over); say(pickS(['你很囉嗦耶……', '讓我自己決定好嗎', '又來了？我知道啦', '……不要一直叫我'])); renderAll(); return; }
  if (k === 'cheer') { if (h.cheerDay === S.day) { say('知道啦，我會加油的'); return; } h.cheerDay = S.day; adj('mood', 2); say(pickS(['好！', '交給我吧', '嘿嘿，有你在真好'])); renderAll(); return; }
  const p = h.trust >= 70 ? 1 : h.trust >= 40 ? .7 : .35, pp = p - (dw(h, 'independence') ? .15 : 0);
  if (!chance(pp)) { adj('mood', -1); say(pickS(['我想自己決定', '……不要', '現在這樣比較好', '你不用管我啦'])); renderAll(); return; }
  const lw = (kk, x = {}) => { h.lzWant = { day:S.day, k:kk, ...x }; if (S.lz && S.lz.day === S.day && !S.lz.done) { Object.assign(S.lz, { k:kk, id:x.id || null, nm:x.nm || '' }); if (kk === 'sleep') S.lz.done = 1; } };
  switch (k) {
    case 'retreat': goHome(); setAct('rest'); say('好，我先回去'); break;
    case 'zone': { const z = bestSafeZone(), nz = z !== h.zone ? z : Math.max(0, h.zone - 1); startHunt(nz); say(`那我去${ZONES[nz].n}`); break; }
    case 'breath': adj('sta', 8); h.target = null; say('呼……喘口氣'); break;
    case 'gday': S.gatherDay = S.day + (hourOf() >= 7 ? 1 : 0); say(pickS(['好，明天不打怪，專心採東西', '採集日嗎？我會多帶幾個袋子'])); break;   // v19.5（E1-1b）
    case 'l:tavern': lw('drink'); say('好，去喝一杯'); break;
    case 'l:friend': { const n = dqFriend(h); if (!n) { say('……我好像沒有可以找的朋友'); break; } lw('chat', { id:n.id, nm:n.name }); say(`那我去找${n.name}`); break; }
    case 'l:sleep': lw('sleep'); say('嗯，早點睡'); break;
    case 'l:train': lw('train'); say('去鬥技場練一下'); break;
    case 'd:rest': setAct('rest'); say('好，回家休息'); break;
    case 'd:train': if (h.sta < 30) { say('我現在練不動……'); break; } setAct('train'); say('去練劍！'); break;
  }
  renderAll();
}
function heroTapHit(x, y){
  const h = H(); if (!h || heroHidden(h)) return false;
  let p = null;
  if (heroMap(h) === 'vil') { if (V.x == null || V.inside) return false; const vp = villagePos(h); p = [vp[0], vp[1] - 9]; }
  else p = [h.x, h.y - 8];
  return Math.hypot(x - p[0], y - p[1]) < 14;
}

// =====================================================================
// 3-3 陪他（收工後他要去休閒時問你）
// =====================================================================
function lzJoinAsk(h){   // v21.01（開發者 12/8「經紀人出去談案子，卻被問要不要陪勇者」）：你在外面就不問
  const z = S.lz; if (!z || offline || S.agOut || S.q || (S.qEnd != null && S.t - S.qEnd < 8 && S.t >= S.qEnd) || z.k === 'boss' || z.k === 'sleep' || z.k === 'nap' || z.with || z.asked) return;
  z.asked = 1; if (S.dq && S.dq.day === S.day && S.dq.done) { if (!chance(.35)) return; } else if (!chance(.7)) return;
  const t = LZ[z.k] ? LZ[z.k].txt(z) : '出去走走';
  ask('lzJoin', `（${h.name}要${/^在/.test(t) ? t : '去' + t}）`,   // v17.107：原本「要去家看書」不通順
    /^在家/.test(t) ? [`去找${pron(h)}`, `讓${pron(h)}自己待著`] : [`陪${pron(h)}去`, `讓${pron(h)}自己去`], {}, 1);   // v18.19：照男女；v20.99（12/8 試跑）：在家的事不說「陪他去」
}
QH.lzJoin = function(i){
  const h = H(), z = S.lz;
  if (!z || z.day !== S.day) return;
  if (i === 1) { ask('lzOT', '（你回事務所加班，今晚要做什麼？）', ['多找一個委託', '整理帳目', `幫${pron(h)}保養裝備`], {}, 1); return; }   // v18.33（12/1 開發者「陪他去」D）：不陪就加班，三選一
  if (i !== 0) return;
  z.with = 1; V.pan = null; h.withN = (h.withN || 0) + 1;
  say(pickS(['你也要來？好啊！', '嘿嘿，有你陪真好', '那走吧']));
};
// v18.33（12/1 開發者「陪他去」D）：你在事務所加班：多一個委託／多 20～50 金／保養裝備（隔天攻擊 +5%）
QH.lzOT = function(i){
  const h = H(); if (i < 0) return;
  if (i === 0) { const o = offerOne(); sys(`（你翻了一晚的信件，找到一件委託「${o.n}」）`); }
  else if (i === 1) { const g = ri(20, 50); S.gold += g; finAdd('other', g); sys(`（你把帳目整理好，追回一筆漏收的錢：+${g} 金）`); }
  else { h.tune = S.day + 2; sys(`（你把${h.name}的裝備擦乾淨、上好油，明天${pron(h)}的攻擊高一點）`); }
};
function lzWithEnd(h, z, b0){
  // 效果比他自己去多 50%、信任 +2；陪第 5、10 次說心裡話
  [['mood', 1], ['stress', -1]].forEach(([k, g]) => { const d = h[k] - b0[k]; if (d * g > 0) h[k] = clamp(h[k] + d * .5, 0, 100); });
  adj('trust', 2); if (h.st) h.st.cared = (h.st.cared || 0) + 1;
  const line = { chat:'聊得好開心', date:'……謝謝你陪我們', drink:'今天喝得很開心', tchat:'好久沒這麼熱鬧了', walk:'晚上的風好舒服', fish:'釣魚果然要兩個人', shop:'買到好東西了！', train:'有你看著，練得特別認真', read:'這本書真好看',
    pray:'有你一起，心裡踏實多了', horse:'牠今天好像特別開心', kids:'小孩們好可愛', guild:'今天聽到好多消息', stars:'今晚的星星真漂亮' }[z.k];   // v18.33：比腕力的台詞在結算時說
  if (line) say(line);
  if (h.withN === 5 || h.withN === 10) revealOne(h, `陪${pron(h)}陪久了，${pron(h)}跟你說了心裡話`);
}

// v18.33（12/1 開發者「陪他去」B）：陪他去的時候，到了地方問你一題，每種活動一題
const LZ_TALK = {
  fish:{ t:'最近……我表現得怎樣？', o:['很好，繼續保持', '還可以更好', '老實說不太行'],
    r:[h => { adj('mood', 5); adj('trust', 1); say('嘿嘿，那我放心了'); }, h => { gainExp(3); adj('stress', 2); say('好，我會再加油'); }, h => { adj('mood', -5); adj('stress', 3); say('……我知道了'); }] },
  drink:{ pre:h => revealGoal(h, '喝到一半說溜嘴'), t:'啊……我剛剛是不是說太多了？你會笑我嗎？', o:['不會，我幫你', '先喝吧', '想太多了'],
    r:[h => { adj('trust', 3); adj('mood', 3); say('……謝謝你'); }, h => { adj('mood', 1); }, h => { adj('mood', -4); adj('trust', -1); say('……喔'); }] },
  stars:{ t:'欸，你當初為什麼想開事務所？', o:['想讓勇者過好日子', '為了賺錢啊', '因為遇到你'],
    r:[h => { adj('trust', 4); adj('mood', 2); say('……原來是這樣'); }, h => { if (hx(h, 'H') < .3) { adj('mood', 2); say('哈哈，我也是'); } else { adj('mood', -3); say('……喔，這樣啊'); } }, h => { adj('mood', 5); adj('trust', 2); say('突、突然講這個幹嘛啦'); }] },
  arm:{ t:'你在旁邊幫我加油的話，我一定贏！', o:['加油！你最強！', '輸了也沒關係', '我賭你贏 20 金'],
    r:[(h, z) => { z.cheer = 1; say('好！看我的！'); }, (h, z) => { adj('stress', -2); say('嗯，放輕鬆打'); }, (h, z) => { z.cheer = 1; if (S.gold >= 20) z.bet = 20; say('你都賭了，我不能輸！'); }] },
  horse:{ t:h => `${(h.horse || {}).name || '牠'}的毛好亂，一起幫牠刷吧？`, o:['好，我刷這邊', '你刷就好，我看著'],
    r:[h => { if (h.horse) h.horse.bond = Math.min(100, (h.horse.bond || 0) + 5); adj('mood', 3); say('兩個人刷快多了！'); }, h => { if (h.horse) h.horse.bond = Math.min(100, (h.horse.bond || 0) + 1); }] },
  pray:{ t:'你都祈禱什麼？', o:['祈禱你平安回來', '生意興隆', '不告訴你'],
    r:[h => { adj('trust', 3); adj('mood', 4); say('……我會的'); }, h => { adj('mood', hx(h, 'H') < .3 ? 2 : -1); }, h => { adj('mood', 1); say('小氣'); }] },
  kids:{ t:'小孩說長大也要當勇者耶，我要跟他們說什麼？', o:['說你打怪的故事', '叫他們好好讀書', '讓他們摸摸你的劍'],
    r:[h => { pfAdd(h, 1); adj('mood', 3); say('好，那我講打野豬那次！'); }, h => { adj('mood', 1); say('哈哈，你好像老師'); }, h => { adj('mood', 4); say('小心喔，很重的'); }] },
  guild:{ t:'公會的人說最近有個不錯的委託，要不要去問問看？', o:['去問問看', '今天先休息'],
    r:[h => { if (chance(.6)) { const o = offerOne(); sys(`（公會的人介紹了委託「${o.n}」）`); } else say('……好像被別人接走了'); }, h => { adj('stress', -3); }] },
  chat:{ t:z => `${z.nm || '朋友'}說想認識你耶，要不要打個招呼？`, o:['好啊', '改天吧'], r:[(h, z) => { affAdd(z.id, 3); adj('mood', 2); }, h => {}] },
  date:{ t:'……你覺得我們兩個適合嗎？', o:['很適合', '你自己最清楚', '先專心工作吧'],
    r:[(h, z) => { affAdd(z.id, 4); adj('mood', 4); say('嘿嘿'); }, h => { adj('trust', 1); }, h => { adj('mood', -4); say('……你好掃興'); }] },
  tchat:{ t:'這裡的人都好有趣，你也常來嗎？', o:['常來啊', '很少，今天是陪你'], r:[h => { adj('mood', 2); }, h => { adj('trust', 2); say('嘿嘿'); }] },
  walk:{ t:'晚上的村子好安靜……你小時候住在什麼地方？', o:['跟這裡很像的小村子', '大城市', '不記得了'], r:[h => { adj('mood', 3); adj('trust', 1); }, h => { adj('mood', 2); }, h => { adj('mood', -1); }] },
  shop:{ t:'這兩件哪件比較好看？', o:['左邊那件', '右邊那件', '都好看，我買給你'],
    r:[h => { adj('mood', 2); }, h => { adj('mood', 2); }, h => { if (S.gold >= 30) { S.gold -= 30; finAdd('other', -30); adj('mood', 5); adj('trust', 1); say('真的嗎！謝謝！'); } else say('……事務所好像沒錢了吧'); }] },
  train:{ t:'剛剛那一招，你覺得怎樣？', o:['很帥！', '還不夠快', '休息一下吧'], r:[h => { adj('mood', 4); }, h => { gainExp(2); adj('mood', -1); say('再來一次！'); }, h => { adj('sta', 5); adj('stress', -2); }] },
  read:{ t:'這本書寫得好好……你看過嗎？', o:['看過，很好看', '還沒，看完借我', '我不太看書'], r:[h => { adj('mood', 3); }, h => { adj('trust', 2); say('好啊！'); }, h => { adj('mood', -1); }] },
};
// 每一格（map.js lzTick）：陪他去、到了地方才問（屋子裡的活動＝進了屋子）
function lzTalk(h, z){
  const T = LZ_TALK[z.k], g = LZ[z.k] && LZ[z.k].g; if (!T || !g || z.talk || offline || S.q || (S.qEnd != null && S.t - S.qEnd < 8 && S.t >= S.qEnd)) return;
  if (g[1] ? V.inside !== g[0] : !lzAt(h, z.k)) return;
  z.talk = 1; if (T.pre) T.pre(h);
  ask('lzTalk', typeof T.t === 'function' ? T.t(z.k === 'chat' ? z : h) : T.t, T.o, { k:z.k }, 1);
}
QH.lzTalk = function(i, d){ const h = H(), z = S.lz, T = LZ_TALK[d.k]; if (i < 0 || !T || !z || z.day !== S.day) return; T.r[i](h, z); };

// =====================================================================
// D 聊心事改成 2～3 回合的對話
// =====================================================================
const HEART_T = {
  stress:{ c:h => h.stress > 55, a:'最近壓力好大，晚上都睡不好……', o:['我聽你說', '那就休息幾天', '大家都很累啊'], ok:h => hx(h, 'X') >= .45 ? 0 : 1,
    b:'其實……我很怕哪天在外面回不來', o2:['我不會讓你去送死', '怕就對了，才會小心', '別想太多'], ok2:h => hx(h, 'A') > .5 ? 0 : 1 },
  low:{ c:h => h.mood < 40, a:'最近什麼都提不起勁……', o:['發生什麼事了？', '出去走走吧', '振作一點'], ok:h => hx(h, 'X') >= .5 ? 1 : 0,
    b:'我好像……一直在做別人要我做的事', o2:['你想做什麼，我們一起想', '工作就是這樣', '那你自己決定吧'], ok2:() => 0 },
  goal:{ c:h => !h.revealed, a:'你有沒有想過……我以後會變成什麼樣的人？', o:['你想變成什麼樣？', '變成最強的勇者', '先顧好現在吧'], ok:() => 0,
    b:'我其實……一直沒跟你說實話', o2:['沒關係，說吧', '我早就知道了', '那你騙了我什麼？'], ok2:h => hx(h, 'H') > .5 ? 0 : 1 },
  day:{ c:() => true, a:'今天在路上看到一隻好大的狗，嚇死我了', o:['哈哈，然後呢？', '你是勇者耶', '嗯'], ok:h => hx(h, 'X') > .35 ? 0 : 0,
    b:'……跟你講這些，好像很無聊吧', o2:['不會，我喜歡聽', '有點', '那就講工作的事'], ok2:() => 0 },
};
function heartStart(){
  const h = H(), k = ['stress', 'low', 'goal', 'day'].find(x => HEART_T[x].c(h)), T = HEART_T[k];
  ask('heart', T.a, T.o, { k, r:1 }, 1);
}
QH.heart = function(i, d){
  const h = H(), T = HEART_T[d.k]; if (!T) return;
  const okI = d.r === 1 ? T.ok(h) : T.ok2(h);
  if (i < 0) { say('……算了，沒事'); return; }
  if (i !== okI) { adj('mood', -2); say(pickS(['……算了，沒事', '嗯，你說得對', '……我先去忙了'])); if (d.r === 2) adj('trust', 1); return; }
  adj('trust', 2); adj('mood', 2); adj('stress', -4);
  if (d.r === 1) { ask('heart', T.b, T.o2, { k:d.k, r:2 }, 1); return; }
  adj('trust', 3); adj('stress', -6); say(pickS(['謝謝你聽我說', '說出來輕鬆多了', '……有你真好']));
  const dd = desShow(h, 1, '聊著聊著');   // v19.34（B4-3）：聊心事露出第二種在乎的事
  h.heartN = (h.heartN || 0) + 1; if (h.heartN % 5 === 0) hexDrift(h, 'E', -2);   // v19.34（B4-4）：常陪聊心事，敏感慢慢降
  if (d.k === 'goal') revealGoal(h, '聊了很久之後'); else if (!dd && chance(.6)) revealOne(h, '聊著聊著');
};
function heartHook(){   // 換掉九格裡「聊心事」的一般情況（特殊情況：信任太低、要坦白壞事，照舊）
  const t = TALK.find(x => x.k === 'heart'); if (!t || t.f0) return;
  t.f0 = t.f;
  t.f = function(){ const h = H();
    if (h.trust < 30 || ((h.vice || 0) >= 2 && h.trust >= 70 && !h.reform && !h.jailed) || offline) return t.f0();
    adj('trust', 2); h.st.heard = (h.st.heard || 0) + 1; heartStart(); };
}

// =====================================================================
// 5 爭主角
// =====================================================================
function leadTick(a, h){
  if (offline || S.q || !lifeOk(h) || S.day < (a.leadCd || 0)) return;
  if (!(a.lv > h.lv + 5 || (a.pf || 0) > (h.pf || 0) + 5) || !chance(.15)) return;
  a.leadCd = S.day + 6;
  if (hx(a, 'X') > .6 || dw(a, 'status')) { ask('lead', `（${a.name}來找你：「${heroSay(`我現在比${h.name}強了吧？讓我當主力！`, a)}」）`, [`讓${pron(a)}當主力`, `安撫${pron(a)}（300 金）`, '拒絕'], { id:a.uid }, 2); return; }
  if (hx(a, 'A') < .35) { aAdj(a, 'stress', 3); adj('mood', -5); ev('warn', '搶任務', `${a.name}開始搶${h.name}的工作，兩個人處得很僵`); relAdd(uidOf(h), a.uid, -6); return; }
  a.sulk = S.day + 6; ev('warn', '悶悶不樂', `${a.name}最近悶悶不樂，好像覺得自己被埋沒了`);
}
QH.lead = function(i, d){
  const a = arById(d.id), h = H(); if (!a) return;
  if (i === 0) { const r = swapMain(a.uid); if (r && r.ok === false) { sys(`（現在還不能換：${r.why}）`); aAdj(a, 'trust', -4); } return; }
  if (i === 1 && S.gold >= 300) { S.gold -= 300; finAdd('other', -300); aAdj(a, 'trust', 5); aAdj(a, 'mood', 6); a.leadCd = S.day + 9; ev('', '安撫', `你好好安撫了${a.name}，送了一份大禮`); if (chance(.2)) { adj('trust', -5); ev('warn', '走漏', `${h.name}知道你差點把${pron(h)}換掉了`); } return; }
  aAdj(a, 'trust', -12); aAdj(a, 'mood', -8); ev('warn', '拒絕', `你拒絕了${a.name}當主力的要求`);
  if (a.trust < 30 && chance(.5)) { const r = pick(S.rivals); r.fame += 30; S.artists = AR().filter(x => x !== a); relDrop(a.uid); ev('bad', '跳槽', `${a.name}一氣之下跳槽到${r.n}`); }
};

// =====================================================================
// 6 組隊任務
// =====================================================================
let mTeam = [];
const teamOk = a => a && !a.away && !a.bed && !a.task && !((a.onTeam || -1) >= S.day);
function teamMul(o){
  const t = o && o.team; if (!t || !t.length) return 1; const h = H(), hp = Math.max(1, power(h));
  return 1 + t.map(arById).filter(Boolean).reduce((s, a) => s + power(a) * .6, 0) / hp;
}
function teamPicker(o){   // 只看主力自己（不算隊友）的危險度：2 顆骷髏以上才能組隊
  const as = AR().filter(teamOk); if (!as.length || !o.D || o.ug || danger(ratio(H(), o.D)).i < 1) return '';   // v18.55：地下委託不能帶人
  mTeam = mTeam.filter(id => as.some(a => a.uid === id));
  return `<div class="msec f14 mu">帶旗下藝人一起去（最多 2 位，每人分走${pron(H())}那份的 20%）</div><div class="mpicks">${as.map(a => { const on = mTeam.includes(a.uid);
    return `<button class="pb mpick${on ? ' g' : ''}" data-tm="${a.uid}"><span class="mfc s">${pimg(a)}</span><span><b class="f16">${esc(a.name)}</b><b class="f16 cg">+${Math.round(power(a) * .6 / Math.max(1, power(H())) * 100)}%</b></span></button>`; }).join('')}</div>`;
}
function teamBind(o){ mRoot().querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { const id = b.dataset.tm; mTeam = mTeam.includes(id) ? mTeam.filter(x => x !== id) : mTeam.concat(id).slice(-2); openMission(o, true); }); }
function teamStart(it){ (it.team || []).forEach(id => { const a = arById(id); if (a) { a.onTeam = S.day + Math.max(1, it.days || 1) - 1; a.mlog = `跟${H().name}一起出任務「${it.n}」`; } }); }
function teamAfter(o, h, gotWallet, ok){
  const ts = (o.team || []).map(arById).filter(Boolean); if (!ts.length) return;
  ts.forEach(a => { const g = Math.min(Math.max(0, h.wallet || 0), Math.round(Math.max(0, gotWallet) * .2)); if (g) { a.wallet = (a.wallet || 0) + g; h.wallet -= g; }
    if (ok) { aExp(a, aMonExp(o.z >= 0 ? o.z : 0, ratio(a, o.D || 1)) * 1.5); aAdj(a, 'mood', 6); pfAdd(a, 5); } else aAdj(a, 'mood', -6);
    a.onTeam = -1; });
  for (let i = 0; i < ts.length; i++) { relAdd(uidOf(h), ts[i].uid, 4); for (let j = i + 1; j < ts.length; j++) relAdd(ts[i].uid, ts[j].uid, 4); }
  if (!ok && chance(.6)) { const a = pick(ts); a.bed = ri(1, 2); a.lastHurt = S.day; ev('warn', '隊友受傷', `${a.name}在「${o.n}」受了傷，要休養 ${a.bed} 個月`); }
  if (ok) ev('good', '組隊', `${ts.map(a => a.name).join('、')}和${h.name}一起完成了「${o.n}」`);
}

// =====================================================================
// 4 選秀大會（每年 3 月）
// =====================================================================
function draftOpen(){
  const h = H(); if (offline || !artistSlots() || S.draftY === curY()) return; S.draftY = curY();
  const pool = Array.from({ length:6 }, () => { const a = newHero({ gen:S.gen, tag:'選秀新人' }); a.tag = '選秀新人'; a.lv = clamp(ri(1, 8) + Math.floor(rankOf() / 2), 1, 30); a.age = rand(17, 22); a.trust = clamp(50 + (S.rep - 60) / 2, 10, 90); a.fee = 300 + a.lv * 80; return a; });
  const order = [{ me:1, f:S.fame }, ...S.rivals.slice(0, 2).map(r => ({ r, f:r.fame }))].sort((a, b) => a.f - b.f);
  S.draft = { pool, order, turn:0, picks:{}, log:[] };
  draftStep();
}
function draftStep(){
  const D = S.draft; if (!D) return;
  for (let guard = 0; guard < 12 && D.turn < D.order.length * 2 && D.pool.length; guard++) {
    const who = D.order[D.turn % D.order.length];
    if (who.me) { if (AR().length >= artistSlots() || (D.picks.me || 0) >= 2) { D.turn++; continue; } return draftShow(); }
    const c = D.pool.slice().sort((a, b) => b.lv - a.lv)[0]; D.pool = D.pool.filter(x => x !== c); D.log.push(`${who.r.n}挑走了${c.name}（${CLS[c.cls].n} Lv${c.lv}）`);
    S.rvRookies = (S.rvRookies || []).concat(c.name).slice(-8); who.r.fame += 5; D.turn++;
  }
  draftShow(true);
}
function draftShow(end){
  const D = S.draft; if (!D) return;
  const lv = (S.office.intel || 0), shown = c => { const t = [TRAITS[c.trait].n]; if (lv >= 1) t.push(c.perks.length ? c.perks.map(x => PERKS[x].n).join('、') : '沒有天賦'); if (lv >= 3) t.push(TRAITS[c.trait2].n, '自稱' + GOALS[c.said].n); return t.join('・'); };
  const rows = D.pool.map((c, i) => `<div class="pb care"><span class="mfc">${pimg(c)}</span><div class="cbm"><b class="f16">${esc(c.name)}</b><div class="f14 mu">${CLS[c.cls].n} Lv${c.lv}・${Math.floor(c.age)} 歲</div><div class="f14">${esc(shown(c))}</div></div>${end ? '' : priceBtn(`data-dp="${i}"`, c.fee, S.gold < c.fee, '')}</div>`).join('');
  const head = end ? '選秀結束了' : `輪到你挑（已經挑 ${D.picks.me || 0} / 2）`;
  openPop(`${pSec('人際', head)}${D.log.length ? pList(D.log.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)) : ''}${rows}${end ? '' : `<button class="pb ns mgo pl" id="dSkip"><b>這輪不挑</b></button>`}`, '選秀大會', '人際', 1);
  if (end) { $('popOk').onclick = $('popX').onclick = () => { S.draft = null; closeMission(); }; return; }
  const next = () => { D.turn++; closeMission(); setTimeout(draftStep, 50); };
  $('mBox').querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const c = D.pool[+b.dataset.dp]; if (!c || S.gold < c.fee) return;
    S.gold -= c.fee; finAdd('other', -c.fee); D.pool = D.pool.filter(x => x !== c); D.picks.me = (D.picks.me || 0) + 1;
    uidOf(c); c.joined = S.day; c.policy = 'safe'; c.cut = 30; c.mlog = ''; c.act = 'idle'; c.log = c.log || []; delete c.fee; AR().push(c); aLog(c, '在選秀大會被選中，加入事務所'); ev('good', '選秀', `你在選秀大會簽下了${c.name}`); D.log.push(`你簽下了${c.name}`); next(); });
  $('dSkip').onclick = () => { D.log.push('你這輪沒有挑'); next(); };
  $('popOk').onclick = $('popX').onclick = () => { D.log.push('你離開了選秀會場'); D.picks.me = 2; next(); };
}

// =====================================================================
// 2 記者採訪
// =====================================================================
function interviewTick(h){
  if (offline || S.q || !lifeOk(h) || h.act === 'mission') return;
  const rp = npc('reporter'); if (!rp || !rp.alive) return;
  const big = S.ivBig != null && S.day - S.ivBig <= 1;
  if (!big && S.day < (S.ivNext ?? 6)) return;
  S.ivNext = S.day + ri(4, 6); S.ivBig = null;
  const sc = S.day - (h.misDay ?? -99) <= 3, o = ['謙虛', '霸氣', '爆料對手'].concat(sc ? ['哭著道歉'] : []);
  const QS = [['近況', '大家都很好奇你的近況！說兩句吧！'], ['新人', '對剛出道的冒險者，有什麼話想說？'],
    ['等級', `你現在 ${h.lv} 級了，下一個目標是什麼？`]].concat(h.zone >= 0 && ZONES[h.zone] ? [['區', `聽說你最近在${ZONES[h.zone].n}打得很順，有什麼祕訣？`]] : []).concat((h.bossKill || 0) > 0 ? [['魔王', '打倒魔王的時候，你心裡在想什麼？']] : []).concat(S.fame >= 300 ? [['名氣', '走在路上常被認出來吧？有什麼感覺？']] : []);
  const qq = QS.filter(x => x[0] !== S.ivLastQ), q0 = sc ? null : pick(qq.length ? qq : QS); if (q0) S.ivLastQ = q0[0];   // v20.99（12/8 試跑：每次都問一樣的）：問題照他最近的事換，不跟上次一樣
  ask('interview', `（《勇者週報》的${rp.name}來採訪：「${h.name}——${sc ? '關於最近的新聞，你有什麼話想說？！' : q0[1]}」你替${pron(h)}回答——）`, o, { sc, q:q0 && q0[0] }, 1);
}
const IV_SAY = { '新人':['我自己也還在學。打不過就跑，這個最重要', '想變強，就來看我怎麼打'], '等級':['下一個目標……先把現在這區打穩吧', '下一個目標？當然是最上面那一個'], '區':['沒什麼祕訣，就是每天去', '那邊的怪看到我，都會先退一步'], '魔王':['在想……還好大家都平安', '在想：下一隻在哪裡'], '名氣':['有點不好意思。大家都對我很好', '被認出來是應該的'] };   // v20.99（12/8 開發者「寫一批」）：記者問什麼，他謙虛、霸氣的回答就對著那題講
QH.interview = function(i, d){
  const h = H(), rp = npc('reporter'), fr = rp && rp.aff >= 50 ? 2 : 1;
  if (i < 0) i = h.trait === 'hot' || dw(h, 'status') ? 1 : 0;
  if (i === 0) { repAdd(3 * fr, '受訪很謙虛'); addFame(5 * fr); adj('mood', dw(h, 'status') || hx(h, 'X') > .7 ? -4 : 2); say((IV_SAY[d.q] || [])[0] || '我只是運氣好，大家都很照顧我'); }
  if (i === 1) { addFame(15 * fr); repAdd(-2, '受訪太囂張'); adj('stress', 5); if (chance(.3)) { const r = pick(S.rivals); r.hostile = (r.hostile || 0) + 1; ev('warn', '記仇', `${r.n}看了報導很不爽`); } say((IV_SAY[d.q] || [])[1] || '這一帶沒有人打得贏我'); }
  if (i === 2) { const r = pick(S.rivals); r.fame = Math.max(0, r.fame - 20); addFame(8 * fr); infamyAdd(5, '在週報上爆料對手'); say(`聽說${r.n}的勇者……算了，你們自己去查吧`);
    if (chance(.2)) { addFame(-15); repAdd(-3, '被對手反咬'); ev('bad', '反咬', `${r.n}也在報上爆了你們的料`); } }
  if (i === 3) { adj('trust', -5); addFame(10); ev('good', '道歉', `${h.name}在週報上哭著道歉，大家的氣消了一半`); }
  if (rp) affAdd(rp.id, 2);
};

// =====================================================================
// 1 代言喊價（名聲 100 以上）
// =====================================================================
function endorseAsk(h, it){
  if (offline || it.ag !== 'endorse' || S.fame < 100 || it.nego) return;
  it.nego = 1; if (h.mission) h.mission.nego = 1;
  ask('endorse', `（商會的人搓著手來談代言：「行情是 ${fmt(it.gold)} 金喔～您看，要怎麼「開價」呢？」）`, [`照行情（${fmt(it.gold)}）`, `開高一點（${fmt(Math.round(it.gold * 1.5))}）`, `獅子大開口（${fmt(Math.round(it.gold * 2.5))}）`], {}, 1);
}
QH.endorse = function(i){
  const h = H(), o = h.mission; if (!o || o.ag !== 'endorse') return;
  if (i <= 0) return;
  if (i === 1) { if (chance(Math.min(.9, .5 + S.fame / 2000))) { o.gold = Math.round(o.gold * 1.5); sys('（商會答應了）'); if (hx(h, 'H') < .3) adj('mood', 5); } else { o.gold = Math.round(o.gold * 1.2); sys('（商會殺價，最後談成 1.2 倍）'); } }
  if (i === 2) { if (chance(Math.min(.6, .15 + S.fame / 4000))) { o.gold = Math.round(o.gold * 2.5); sys('（商會咬牙答應了！）'); if (hx(h, 'H') < .3) adj('mood', 5); if (dw(h, 'independence')) adj('mood', -8); }
    else { affAdd('guild', -3); h.mission = null; setAct('rest'); ev('bad', '談判破裂', '商會覺得你開價太離譜，代言取消了'); } }
};

// =====================================================================
// 9 送他一匹馬＋馬的成長；10 賽馬大會（每年 5 月）
// =====================================================================
const HORSE_NAMES = ['栗子', '旋風', '阿黃', '小黑', '雪球', '閃電', '麻糬', '豆花', '疾風', '黑糖'];
const HORSE_COLS = ['棕', '黑', '白', '花'];
function newHorse(by, bond = 0){ return { since:S.day, name:pick(HORSE_NAMES), col:pick(HORSE_COLS), bond, by, born:S.day }; }
function horseSpd(h){ const b = h && h.horse ? h.horse.bond || 0 : 0; return b >= 100 ? 1.3 : b >= 50 ? 1.15 : 1; }
const horseOk = h => h && h.horse && !((h.horse.hurt || 0) > S.day);
function buyHorse(){
  const h = H(); if (h.horse) return toast('已經有馬了'); if (S.gold < HORSE_PRICE) return toast('錢不夠');
  S.gold -= HORSE_PRICE; finAdd('shop', -HORSE_PRICE); h.horse = newHorse('you');
  adj('trust', 8 + (dw(h, 'independence') || dw(h, 'curiosity') ? 5 : 0)); adj('mood', 10);
  ev('good', '送馬', `你送了${h.name}一匹${h.horse.col}色的馬，${pron(h)}幫牠取名叫「${h.horse.name}」`); logLife(`收到經紀人送的馬「${h.horse.name}」`);
  say(pickS(['真的嗎！？謝謝老闆！', `「${h.horse.name}」，以後請多指教！`])); renderAll();
}
function horseMonthly(h){
  const hs = h.horse; if (!hs) return;
  if (['hunt', 'mission'].includes(h.act) || h.leg) hs.bond = Math.min(100, (hs.bond || 0) + 3);
  if (hs.by === 'you') { S.gold -= HORSE_FEED; finAdd('other', -HORSE_FEED); }
  if (S.day - (hs.born ?? hs.since) >= 180) { ev('', '馬退休', `「${hs.name}」老了，回馬廄養老`); logLife(`陪了自己很多年的馬「${hs.name}」退休了`); S.oldHorses = (S.oldHorses || 0) + 1; h.horse = null; }
}
function raceTick(h){
  if (offline || moNow() !== 4 || S.raceY === curY() || !lifeOk(h)) return;
  const ents = [h, ...AR()].filter(x => horseOk(x) && !(x === h && h.act === 'mission') && !x.away && !x.bed);
  if (!ents.length) return; S.raceY = curY();
  if (!horseOk(h)) return raceRun(null);
  if (!h.horse.name) Object.assign(h.horse, newHorse(h.horse.by || 'self'), { since:h.horse.since });   // v18.19：舊存檔沒名字的馬補一個
  ask('race', `（今年的賽馬大會開始報名了。${h.name}和「${h.horse.name}」要參加嗎？）`, ['報名，全力衝', '報名，穩穩跑', '不報名'], {}, 1);
}
QH.race = function(i){ const h = H(); if (i === 2) return raceRun(null); const mode = i === 0 ? 'full' : 'safe';
  ask('raceBet', `（要下注嗎？）`, ['押自己的馬', '押冷門', '不下注'], { mode }, 1); };
// v17.105：下注金額自己選（錢不夠的金額不列；來不及回＝不下注）
const RACE_BETS = [100, 300, 1000, 3000];
QH.raceBet = function(i, d){
  if (i < 0 || i === 2) return raceRun(d.mode, 2);
  const am = RACE_BETS.filter(v => v <= S.gold); if (!am.length) { sys('（事務所的錢不夠下注）'); return raceRun(d.mode, 2); }
  ask('raceAmt', `（${i === 0 ? '押自己的馬' : '押冷門'}，要押多少？）`, am.map(v => `${fmt(v)} 金`), { mode:d.mode, bet:i, am }, 1);
};
QH.raceAmt = function(i, d){ raceRun(d.mode, i < 0 ? 2 : d.bet, i < 0 ? 0 : d.am[i]); };
function raceRun(mode, bet = 2, amt = 300){
  if (!(bet >= 0 && bet < 2) || !(amt > 0)) bet = 2;
  const h = H(), sp = x => 40 + (x.horse.bond || 0) * .45 + (x.sta || 60) * .15;
  const ents = [];
  if (mode) ents.push({ me:1, n:`${h.name}和「${h.horse.name}」`, ex:sp(h) * (mode === 'full' ? 1.1 : 1), who:h });
  AR().filter(a => horseOk(a) && !a.away && !a.bed).forEach(a => ents.push({ n:`${a.name}和「${a.horse.name}」`, ex:sp(a), who:a }));
  const nms = HORSE_NAMES.filter(x => !ents.some(e => e.n.includes(x))).sort(() => Math.random() - .5);
  while (ents.length < 6) ents.push({ n:`路人的「${nms.pop() || '無名馬'}」`, ex:rand(50, 85) });
  const exRank = ents.slice().sort((a, b) => b.ex - a.ex);
  ents.forEach(e => { e.v = e.ex + rand(0, 28); e.odds = clamp(1.5 + exRank.indexOf(e) * 1.3, 1.5, 8); });
  const res = ents.slice().sort((a, b) => b.v - a.v), win = res[0];
  let gold = 0, lines = [];
  if (bet === 0 && mode) { const me = ents.find(e => e.me); gold = win === me ? Math.round(amt * me.odds) - amt : -amt; }
  if (bet === 1) { const cold = exRank[exRank.length - 1]; gold = win === cold ? Math.round(amt * cold.odds) - amt : -amt; }
  if (bet < 2 && (bet === 1 || mode)) { S.gold += gold; finAdd('other', gold); lines.push(`下注${gold >= 0 ? '贏了 ' + fmt(gold) : '輸了 ' + fmt(-gold)} 金`); }
  if (win.who) { const w = win.who; w.horse.bond = Math.min(100, w.horse.bond + 10); pfAdd(w, 20);
    if (w === h) { addFame(20); S.gold += 500; finAdd('other', 500); adj('mood', 15); logLife(`和「${h.horse.name}」拿下賽馬大會冠軍`); } else { aAdj(w, 'mood', 10); }
    ents.filter(e => e.who && e.who !== w).forEach(e => { if (e.who === h) adj('mood', w !== h && AR().includes(w) ? -8 : -3); else aAdj(e.who, 'mood', -6); }); }
  if (mode === 'full' && chance(.1)) { h.horse.hurt = S.day + 1; lines.push(`「${h.horse.name}」跑太猛受了傷，一個月不能騎`); }
  ev(win.me ? 'good' : '', '賽馬大會', `冠軍是${win.n}`);
  openPop(`${pSec('代表作', '名次')}${pList(res.map((e, k) => `<div class="prw">${k < 3 ? IC(['金牌', '銀牌', '銅牌'][k], 2) : `<b class="f16 mu">${k + 1}</b>`}<span class="f16${e.me ? ' cg' : ''}">${esc(e.n)}</span><span class="rsp"></span><small class="mu">${e.odds.toFixed(1)} 倍</small></div>`))}${lines.length ? pList(lines.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)) : ''}`, '賽馬大會', '商隊', 1);
}

// =====================================================================
// 7 怪物圖鑑＋成就＋稱號
// =====================================================================
function dexAdd(z, m){
  if (z == null || z < 0) return; const key = m === 'e' ? z + '_e' : m === 'b' ? 'b' + z : z + '_' + monIdx(m);
  const d = S.dex || (S.dex = {}); d[key] = (d[key] || 0) + 1;
}
const dexMastery = z => [0, 1, 2, 3].filter(i => ((S.dex || {})[z + '_' + i] || 0) >= 100).length;
const ACH = [
  { k:'elite', n:'第一次打倒精英怪', t:'精英獵人', c:() => Object.keys(S.dex || {}).some(k => k.endsWith('_e')), g:300 },
  { k:'champ', n:'武鬥大會冠軍', t:'武鬥王', c:() => (S.tHist || []).some(t => t.me), f:30 },
  { k:'safe', n:'一年沒有受傷', t:'不倒翁', c:h => S.day - (h.lastHurt ?? h.born) >= 12 && S.day - h.born >= 12, g:200 },
  { k:'forge', n:'鍛造到 +10', t:'神兵持有者', c:h => (h.wf || 0) >= 10, f:40 },
  { k:'rich', n:'事務所存款 10 萬', t:'大富翁', c:() => S.gold >= 100000, f:20 },
  { k:'gen3', n:'傳承到第三代', t:'傳承者', c:() => S.gen >= 3, g:1000 },
  { k:'sc3', n:'被爆料三次還活著', t:'打不死的蟑螂', c:() => (S.scN || 0) >= 3, g:100 },
  { k:'boss', n:'打倒骸骨魔王', t:'屠魔勇者', c:() => !!S.bossDone, f:50 },
  { k:'lv30', n:'升到 Lv30', t:'老練的勇者', c:h => h.lv >= 30, g:500 },
  { k:'fame1k', n:'事務所名聲 1,000', t:'名人', c:() => S.fame >= 1000, g:500 },
  { k:'rank', n:'事務所升到最高級', t:'傳說的經紀', c:() => rankOf() >= RANKS.length - 1, f:50 },
  { k:'wed', n:'結婚', t:'有家室的人', c:h => !!h.married, g:200 },
  { k:'kid', n:'有了孩子', t:'爸媽', c:h => !!h.child, g:200 },
  { k:'fr5', n:'交到 5 個朋友', t:'萬人迷', c:() => friendsN() >= 5, f:10 },
  { k:'dex0', n:'草原的怪各打 100 隻', t:'草原通', c:() => dexMastery(0) >= 4, g:200 },
  { k:'k1000', n:'打倒 1,000 隻魔物', t:'千人斬', c:h => (h.kills || 0) >= 1000, f:20 },
  { k:'house', n:'買了自己的房子', t:'有房一族', c:h => !!h.house, g:200 },
  { k:'trust', n:'信任到 100', t:'最好的搭檔', c:h => h.trust >= 99.5, f:10 },
  { k:'horse', n:'和馬的感情到 100', t:'人馬一體', c:h => !!(h.horse && h.horse.bond >= 100), f:15 },
];
function achTick(h){
  const got = S.ach || (S.ach = {});
  ACH.forEach(a => { if (got[a.k]) return; let ok = false; try { ok = a.c(h); } catch (e) {} if (!ok) return;
    got[a.k] = { d:S.day, who:h.name }; if (a.g) { S.gold += a.g; finAdd('other', a.g); } if (a.f) addFame(a.f);
    if (!offline) ev('good', '成就', `達成「${a.n}」，得到稱號「${a.t}」${a.g ? `、獎金 ${fmt(a.g)} 金` : ''}${a.f ? `、名聲 +${a.f}` : ''}`); });
}
function achView(h){
  const got = S.ach || {}, n = Object.keys(got).length;
  let o = `<div class="pb ofc"><div class="ofr">${IC('代表作', 2)}<b class="f16">成就</b><span class="rsp"></span><b class="f16">${n} / ${ACH.length}</b></div>
    <div class="f14 mu">稱號：${h.title ? `<b>「${esc(h.title)}」</b>` : '還沒戴'}（點達成的成就就能戴上）</div></div>`;
  o += pList(ACH.map(a => { const g = got[a.k]; return `<button class="prw achr${g ? '' : ' lk'}"${g ? ` data-ttl="${a.t}"` : ''}>${g ? IC('打勾', 2) : IC('鎖', 2)}<span><b class="f16">${esc(a.n)}</b><small class="mu">${g ? `稱號「${a.t}」・${ym(g.d)}` : '還沒達成'}</small></span></button>`; }));
  o += `<div class="pb ofc"><div class="ofr">${IC('危險', 2)}<b class="f16">怪物圖鑑</b></div>${ZONES.slice(0, topZ() + 1).map((Z, z) => `<div class="ofr zr"><b class="f16">${Z.n}</b><span class="dexr">${MON_NAMES[z].map((m, i) => { const c = (S.dex || {})[z + '_' + i] || 0; return `<span class="pb ns dexc${c ? '' : ' lk'}${c >= 100 ? ' g' : ''}"${TIPA('危險', c ? m : '？？？', c ? `打倒 ${fmt(c)} 隻${c >= 100 ? '・熟練：這區經驗、金幣 +10%' : `（100 隻熟練）`}` : '還沒打倒過')}><b class="f14">${c ? m : '？'}</b></span>`; }).join('')}${(S.dex || {})[z + '_e'] ? `<span class="pb ns dexc g"><b class="f14">精英</b></span>` : ''}</span></div>`).join('')}</div>`;
  return o;
}

// =====================================================================
// 3 拍賣會（王都，每年 11 月，王國級以上）
// =====================================================================
function auctionTick(h){
  if (offline || moNow() !== 10 || S.aucY === curY() || stageOf() < 3 || !lifeOk(h)) return; S.aucY = curY();
  const lots = [], own = new Set(h.charms || []);
  const tk = Object.keys(TREASURES).filter(k => !own.has(k)); if (tk.length && (h.charms || []).length < CHARM_MAX) { const k = pick(tk); lots.push({ k:'tr', v:k, n:TREASURES[k].n, d:TREASURES[k].d, base:ri(30, 80) * 100 }); }
  if (h.wpn >= 3 && (h.wf || 0) < FORGE_MAX) lots.push({ k:'forge', n:'鍛造石', d:'武器直接 +1，不會失敗', base:4000 });
  if (!h.horse) lots.push({ k:'horse', n:'名馬', d:'起始感情 30 的好馬', base:2500 });
  if (h.wpn < 3) lots.push({ k:'relic', n:'前代勇者的遺物', d:'武器升一級', base:5000 });
  while (lots.length < 3) lots.push({ k:'gold', n:'古金幣袋', d:'轉賣大約值 1.3 倍', base:ri(10, 30) * 100 });
  const bidders = S.rivals.slice(0, 2).map(r => ({ n:r.n, r, mul:rand(1.05, 1.5) + r.fame / Math.max(200, S.fame + r.fame) * .6 })).concat({ n:'神秘買家', mul:rand(1.1, 2) });
  S.auc = { lots:lots.slice(0, 3), i:0, cur:0, by:null, bidders, log:[] }; S.auc.cur = S.auc.lots[0].base;
  aucShow();
}
// v17.105：每次輪到你出價有 8 秒（現實時間），時間到＝放棄（你最高時＝不加價，等著成交）
const AUC_SEC = 8; let aucT = null;
function aucStop(){ if (aucT) { clearInterval(aucT); aucT = null; } }
function aucShow(){
  aucStop();
  const A = S.auc, L = A && A.lots[A.i]; if (!L) { if (A) aucEnd(); return; }
  const me = A.by === 'me', p10 = Math.round(A.cur * 1.1), p30 = Math.round(A.cur * 1.3);
  openPop(`${pSec('寶物', `第 ${A.i + 1} / ${A.lots.length} 件：${L.n}`)}<div class="f14 mu">${esc(L.d)}</div>
    <div class="ofr"><span class="num">${IC('金幣', 2)}<b class="f22">${fmt(A.cur)}</b></span><span class="rsp"></span><b class="f16 ${me ? 'cg' : 'mu'}">${A.by ? (me ? '你出價最高' : A.by + '出價最高') : '起標價'}</b></div>
    ${A.log.length ? pList(A.log.slice(-4).map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)) : ''}
    <div class="auc3">${priceBtn('data-ab="1.1"', p10, me || S.gold < p10, '加一成')}${priceBtn('data-ab="1.3"', p30, me || S.gold < p30, '加三成')}<span class="pbw"><button class="pb ns cmdb" data-ab="0"><b class="f16">${me ? '等著' : '放棄'}</b></button><small>${me ? '你出價最高' : '不要了'}</small></span></div>
    <div class="auct">${IC('時間', 1)}<span class="pbar"><i id="aucBar" style="width:100%"></i></span><b class="f14" id="aucSec">${AUC_SEC} 秒</b></div>`, '王都拍賣會', '寶物', 1);
  $('popOk').style.display = 'none';   // 拍賣中不放「知道了」（容易誤會），叉叉＝放棄
  const go = m => { aucStop(); closeMission(); setTimeout(() => aucBid(m), 30); };
  $('mBox').querySelectorAll('[data-ab]').forEach(b => b.onclick = () => go(+b.dataset.ab));
  $('popOk').onclick = $('popX').onclick = () => go(0);
  const t0 = performance.now();
  aucT = setInterval(() => { const bar = $('aucBar'); if (!bar || !$('mission').classList.contains('on')) { aucStop(); return; }
    const left = Math.max(0, AUC_SEC - (performance.now() - t0) / 1000); bar.style.width = (left / AUC_SEC * 100) + '%'; bar.style.background = left < 3 ? '#e84537' : '';
    $('aucSec').textContent = Math.ceil(left) + ' 秒'; if (left <= 0) go(0); }, 100);
}
function aucBid(m){
  const A = S.auc, L = A.lots[A.i];
  if (m > 0) { A.cur = Math.round(A.cur * m); A.by = 'me'; A.log.push(`你出 ${fmt(A.cur)}`); }
  const want = A.bidders.filter(b => b.n !== A.by && L.base * b.mul > A.cur * 1.08);
  if (want.length && (m > 0 || A.by !== 'me')) { const b = pick(want); A.cur = Math.round(Math.min(L.base * b.mul, A.cur * rand(1.08, 1.25))); A.by = b.n; A.log.push(`${b.n}出 ${fmt(A.cur)}`); if (m > 0) return aucShow(); }
  if (A.by === 'me' && (m === 0 || !want.length)) aucWin(L, A.cur); else if (A.by && A.by !== 'me') { A.log.push(`${A.by}以 ${fmt(A.cur)} 拿走了${L.n}`); const r = A.bidders.find(b => b.n === A.by); if (r && r.r) r.r.fame += 5; }
  else A.log.push(`${L.n}流標了`);
  A.i++; A.by = null; if (A.lots[A.i]) A.cur = A.lots[A.i].base; aucShow();
}
function aucWin(L, p){
  const h = H(), A = S.auc; if (S.gold < p) { A.log.push('錢不夠，得標無效'); return; }
  S.gold -= p; finAdd('shop', -p); A.log.push(`你以 ${fmt(p)} 標下了${L.n}`);
  if (L.k === 'tr') { h.charms.push(L.v); logLife(`在拍賣會標到${L.n}`); }
  if (L.k === 'forge') h.wf = Math.min(FORGE_MAX, (h.wf || 0) + 1);
  if (L.k === 'horse') { h.horse = newHorse('you', 30); logLife(`在拍賣會得到名馬「${h.horse.name}」`); }
  if (L.k === 'relic') h.wpn = Math.min(3, h.wpn + 1);
  if (L.k === 'gold') { const g = Math.round(p * rand(1.1, 1.5)); S.gold += g; finAdd('other', g); A.log.push(`轉賣拿回 ${fmt(g)}`); }
  adj('mood', 6);
}
function aucEnd(){ aucStop(); const A = S.auc; S.auc = null; openPop(pList(A.log.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)), '拍賣會結束', '寶物', 1); renderAll(); }

// =====================================================================
// 8 村子防衛戰（先做文字版）
// =====================================================================
function defenseTick(h){
  if (!lifeOk(h)) return;
  if (S.defNext == null) S.defNext = Math.max(S.day + ri(24, 36), 30);
  if (S.day === S.defNext - 1 && !S.defPrep) { S.defPrep = { m:0 }; ev('warn', '預兆', '村民說森林裡的魔物越來越多，下個月可能會有怪物潮'); if (!offline) ask('defPrep', '（怪物潮下個月就要來了，要怎麼準備？）', ['全力準備（柵欄＋2 個傭兵，1,400 金）', '只蓋柵欄（800 金）', '叫旗下藝人回來守', '不準備'], {}, 1); }
  if (S.day >= S.defNext && !S.defPend) { if (typeof defStart === 'function' && defStart('wave')) return; defenseRun(h); }   // v19.11：防衛戰在村口當場打
}
QH.defPrep = function(i){ const P = S.defPrep || (S.defPrep = {});
  if (i === 0 && S.gold >= 1400) { S.gold -= 1400; finAdd('other', -1400); P.fence = 1; P.merc = 2; P.art = 1; }
  else if (i === 1 && S.gold >= 800) { S.gold -= 800; finAdd('other', -800); P.fence = 1; }
  else if (i === 2) P.art = 1; };
function defenseRun(h){
  const P = S.defPrep || {}; S.defPrep = null; S.defNext = S.day + ri(24, 36);
  const str = zD(topZ()) * rand(.8, 1.2) * (1 + curY() * .02);
  const arts = P.art || offline ? AR().filter(a => !a.away && !a.bed) : [];
  arts.forEach(a => { a.onTeam = S.day; a.mlog = '回村子守城'; });
  let def = power(h)   /* v18：防衛戰主力一定在場 */ + arts.reduce((s, a) => s + power(a) * .8, 0) + (P.merc || 0) * str * .12;
  if (P.fence) def *= 1.2;
  const r = def / Math.max(1, str);
  if (r >= 1.3) { S.npcs.forEach(n => { if (n.alive && !['rival', 'rival2'].includes(n.role)) n.aff = clamp(n.aff + 3, 0, 100); }); addFame(40); repAdd(5, '守住了村子'); pfAdd(h, 15); ev('good', '防衛戰', `怪物潮來了！${h.name}${arts.length ? '和旗下藝人' : ''}大勝，全村都在歡呼`); logLife('帶頭擊退了怪物潮'); }
  else if (r >= .85) { addFame(15); pfAdd(h, 5); ev('good', '防衛戰', `勉強守住了村子，${pick(['酒館', '雜貨店', '鐵匠鋪'])}被打壞，這個月不開`); }
  else { const loss = Math.max(1500, Math.round(Math.max(0, S.gold) * .12)); S.gold -= loss; finAdd('other', -loss); repAdd(-6, '沒守住村子'); addFame(-40);
    const vs = S.npcs.filter(x => x.alive && !x.dark && !['rival', 'rival2'].includes(x.role)), v = vs.length ? pick(vs) : null; if (v) { v.sick = S.day + ri(2, 4); news('warn', `${v.name}在怪物潮中受了傷`, true); }
    if (h.act !== 'mission' && chance(.4)) injure('light', '守村子時受傷');
    ev('bad', '防衛戰', `沒擋住怪物潮，村子被破壞，重建花了 ${fmt(loss)} 金`); }
}

// =====================================================================
// 3-4 每月一張照片（相簿）
// =====================================================================
const ALB_KEY = 'gy_album';
let ALB = null;
function albLoad(){ if (ALB) return ALB; try { ALB = JSON.parse(localStorage.getItem(ALB_KEY) || '[]'); } catch (e) { ALB = []; } return ALB; }
function albSave(){ try { localStorage.setItem(ALB_KEY, JSON.stringify(ALB)); } catch (e) { if (ALB.length > 60) { ALB.splice(0, Math.floor(ALB.length / 4)); try { localStorage.setItem(ALB_KEY, JSON.stringify(ALB)); } catch (e2) {} } } }
function snapNow(){
  // v19.95（開發者 12/6「相簿裡的照片很模糊」）：原本 120×68、JPEG 0.62，放到卡片和放大小卡上被拉大變糊 → 改 360×204、0.82，縮小時平滑取樣（不會鋸齒）
  try { const W = 360, Hh = 204, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    const sh = cv.width * Hh / W, sy = Math.max(0, (cv.height - sh) / 2); x.drawImage(cv, 0, sy, cv.width, sh, 0, 0, W, Hh); return c.toDataURL('image/jpeg', .82); } catch (e) { return null; }
}
function shotTry(txt, score){
  if (offline || !S || !H()) return; const m = S.mShot;
  if (m && m.day === S.day && m.score >= score) return;
  const img = snapNow(); if (!img) return; const h = H(), z = h.zone >= 0 && ZONES[h.zone] ? ZONES[h.zone].n : '村子'; S.mShot = { day:S.day, score, txt:String(txt).slice(0, 40), img, z };   // v19.94：多記在哪（相簿放大小卡用）
}
function albMonth(h){   // 月初：把上個月的照片收進相簿
  const m = S.mShot; S.mShot = null; if (!m || !m.img || m.day !== S.day - 1 || (m.score || 0) < 3) return;   // v19.96（開發者 12/6「相簿只放重要的事情」）：只收大事（晉升、魔王、精英怪、武鬥大會、結婚、求婚、噩耗、重傷、防衛戰、賽馬大會、成就），日常和小事不收
  albLoad().push({ g:h.gen || S.gen, d:m.day, age:Math.floor(h.age), t:m.txt, img:m.img, nm:h.name, z:m.z, sc:m.score }); albSave();
}
function albumView(h){
  const xs = albLoad().filter(p => p.g === (h.gen || S.gen)).slice().reverse();
  if (!xs.length) return '<div class="pb ofc f14 mu">還沒有照片。每個月會留下一張最有代表性的畫面（離線的月份沒有）。</div>';
  return `<div class="albg">${xs.map(p => `<div class="pb ns albc"><img src="${p.img}" alt=""><b class="f14">${Math.floor(p.age)} 歲・${ym(p.d)}</b><small class="f14">${esc(p.t)}</small></div>`).join('')}</div>`;
}
function albumStrip(h){
  const xs = albLoad().filter(p => p.g === (h.gen || S.gen)); if (!xs.length) return '';
  const n = Math.min(8, xs.length), pk = Array.from({ length:n }, (_, i) => xs[Math.floor(i * (xs.length - 1) / Math.max(1, n - 1))]);
  return `<div class="esec"><span>一生的相簿</span></div><div class="albs">${pk.map(p => `<img src="${p.img}" alt="${esc(p.t)}" title="${esc(p.t)}">`).join('')}</div>`;
}
// v17.104：「歷代」看前代的相簿（每張前代卡片下面一顆按鈕，點開／收起）
let WALL_ALB = null;
const wallPics = w => albLoad().filter(p => p.g === w.gen && (!p.nm || p.nm === w.name));
function wallAlbum(w){
  const xs = wallPics(w), key = w.gen + '|' + w.name; if (!xs.length) return '';
  const on = WALL_ALB === key;
  return `<button class="pb ns walb${on ? ' on' : ''}" data-alg="${esc(key)}">${IC('生平', 1)}<b class="f14">${on ? '收起相簿' : `看相簿（${xs.length} 張）`}</b></button>` +
    (on ? `<div class="albg walg">${xs.slice().reverse().map(p => `<div class="pb ns albc"><img src="${p.img}" alt=""><b class="f14">${Math.floor(p.age)} 歲・${ym(p.d)}</b><small class="f14">${esc(p.t)}</small></div>`).join('')}</div>` : '');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-alg]'); if (!b) return; WALL_ALB = WALL_ALB === b.dataset.alg ? null : b.dataset.alg; renderSheet(); });
const DAILY_SHOT = ['平凡的一天', '今天也努力工作了', '天氣真好', '回家的路上', '又是一個月'];

// =====================================================================
// 每個月、每一刻的掛勾
// =====================================================================
function lifeTick(h){   // sim.js dayStart（月初）呼叫
  if (!lifeOk(h)) return;
  heartHook();
  albMonth(h); dqPlan(h);
  if (h.restAsk === S.day) { h.restAsk = null; if (!['mission', 'bed'].includes(h.act)) { setAct('rest'); sys(`（照你說的，${h.name}這個月休息）`); } }
  horseMonthly(h);
  AR().forEach(a => { if (a.sulk && a.sulk > S.day) { aAdj(a, 'mood', -3); aAdj(a, 'stress', 3); } });
  try { achTick(h); } catch (e) { console.error(e); }
  try { defenseTick(h); } catch (e) { console.error(e); }
  if (offline) return;
  // v19.0：選秀取消
  try { raceTick(h); } catch (e) { console.error(e); }
  try { auctionTick(h); } catch (e) { console.error(e); }
  try { interviewTick(h); } catch (e) { console.error(e); }
}
function lifeHour(h, hr){   // main.js simulate 每一刻呼叫（只在線上）
  if (!lifeOk(h)) return;
  const D = S.dq;
  if (D && D.day === S.day && !D.done && D.when === 'am' && hr >= 7 && hr < 9 && !S.q) { D.done = 1; dqAsk(h, 'am'); }
  if (h.halfDay === S.day && h.act === 'hunt' && hr >= 12.5) { h.halfDay = null; goHome(); say(pickS(['半天到了，回去囉', '今天就到這裡'])); }
  if (h.lateStart === S.day && h.act === 'hunt' && hr < 12 && heroMap(h) !== 'vil') { h.lateStart = null; h.tx = GX; h.ty = GY; }
  if (hr >= 18 && hr < 18.2 && (!S.mShot || S.mShot.day !== S.day)) shotTry(pick(DAILY_SHOT), 0);
}
function lifeLzHook(h){   // map.js lzTick：要開始休閒前。回 true＝先問一個問題
  const D = S.dq;
  if (D && D.day === S.day && !D.done && D.when === 'pm' && !S.q) { D.done = 1; if (dqAsk(h, 'pm')) return true; }
  return false;
}
function lzForce(h){ const w = h.lzWant; if (!w || w.day !== S.day) return null; h.lzWant = null; const o = { k:w.k, id:w.id || null, nm:w.nm || '' }; if (w.with) o.with = 1; return o; }
function lifeEv(kind, tag, text){   // sim.js ev 呼叫：相簿、記者
  if (!S || !H()) return;
  if (['晉升', '魔王', '武鬥大會', '精英怪', '新秀挑戰', '防衛戰', '賽馬大會'].includes(tag) || /冠軍|打倒/.test(text)) S.ivBig = S.bigDay = S.day;   // bigDay：慶功宴（v17.103）
  if (kind === 'bad') H().badDay = S.day;   // v17.103：拍拍肩看時機
  if (kind === 'good' || kind === 'bad') shotTry(text.replace(/[「」]/g, ''), ['晉升', '魔王', '精英怪', '武鬥大會', '結婚', '求婚', '噩耗', '重傷', '防衛戰', '賽馬大會', '成就'].includes(tag) ? 3 : 1);
}
function lifeBind(B){   // ui.js renderSheet 結尾：相簿、成就的按鈕
  B.querySelectorAll('[data-ttl]').forEach(b => b.onclick = () => { const h = H(); h.title = h.title === b.dataset.ttl ? null : b.dataset.ttl; toast(h.title ? `戴上稱號「${h.title}」` : '拿下稱號'); renderSheet(); });
}
function horseLine(h){
  const hs = h.horse; if (!hs) return '';
  return `<div class="pb ofc"><div class="ofr"${TIPA('商隊', '馬', '感情 50 以上跑比較快，100 最快；每個月騎就會增加')}>${IC('商隊', 2)}<b class="f16">「${esc(hs.name)}」</b><span class="f14 mu">${hs.col}色${hs.by === 'you' ? '・你送的' : ''}</span><span class="rsp"></span>${IC('心情', 1)}<b class="f16">${Math.round(hs.bond || 0)}</b></div></div>`;
}

// =====================================================================
// v17.103 交情解鎖（互動選單「交情」頁 8 種）
// 看「現在的」信任：50／70／85，掉下來就鎖回去；鎖住只顯示鎖頭、不寫條件；效果都看時機、不提示。
// 道歉：責備、叫太多次、硬叫他去結果受重傷之後 1 個月內；求婚撮合：有戀人、未婚、信任 70。
// =====================================================================
Object.assign(TALK_CD, { pat:1, walk:2, party:6, home:12, future:12, entrust:0, sorry:1, match:3 });
const BOND = [
  { k:'pat', n:'拍拍肩', need:50, pix:'照顧', me:'（拍拍他的肩膀）辛苦了', f(h, tm){
      if (hx(h, 'X') < .35 && tm !== 'good') { adj('mood', -2); say(pickS(['……嗯？怎麼了', '（往旁邊縮了一下）', '……幹嘛突然這樣'])); return; }
      adj('mood', 3); adj('stress', -3); say(tm === 'good' ? pickS(['……謝謝，我沒事了', '有你在真好', '嗯，下次會更好']) : pickS(['嘿嘿', '嗯！', '幹嘛啦，怪不好意思的'])); } },
  { k:'walk', n:'一起散步', need:50, pix:'村子', me:'收工後一起走走吧', f(h){
      adj('stress', -8); adj('trust', 3);
      const vs = S.npcs.filter(n => n.alive && n.role === 'villager'); let met = '';
      if (vs.length) { const n = pick(vs); affAdd(n.id, 2); met = `路上遇到${n.name}，聊了幾句。`; }
      if (hx(h, 'O') > .6 && chance(.5)) { adj('mood', 3); say(met + pickS(['你看！我撿到一顆會發光的石頭', '這片葉子的形狀好特別，我要夾起來', '咦，這裡什麼時候開了一朵花'])); return; }
      say(met + pickS(['晚上的村子好安靜', '好久沒這樣慢慢走了', '走一走，腦袋清楚多了'])); } },
  { k:'party', n:'慶功宴', need:70, cost:300, pix:'金牌', me:'今晚辦慶功宴，大家都來！', f(h){
      const intro = hx(h, 'X') < .35;
      adj('mood', intro ? 8 : 20); adj('trust', 5); if (intro) adj('stress', 3);
      const ppl = S.npcs.filter(n => n.alive && n.role !== 'rival' && n.role !== 'victim' && n.aff >= 40).sort((a, b) => b.aff - a.aff).slice(0, 6);
      ppl.forEach(n => affAdd(n.id, 3));
      const ar = AR().filter(a => lifeOk(a)), all = [h, ...ar];
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) relAdd(uidOf(all[i]), uidOf(all[j]), 2);
      repAdd(1, '慶功宴');
      ev('good', '慶功宴', `你在酒館替${h.name}辦了慶功宴${ppl.length ? `，${ppl.slice(0, 3).map(n => n.name).join('、')}${ppl.length > 3 ? '等人' : ''}都來了` : ''}`);
      say(intro ? pickS(['……人好多，不過謝謝你', '我不太習慣這種場合……但是很開心']) : pickS(['乾杯！今天不醉不歸！', '這是我這輩子最熱鬧的一晚', '謝謝大家！謝謝老闆！'])); } },
  { k:'home', get n(){ return `陪${pron(H())}回老家`; }, need:70, cost:200, pix:'休息', me:'這個月我陪你回老家一趟吧', f(h){
      adj('trust', 10); adj('mood', 12); adj('stress', -20);
      sys(`你陪${h.name}回老家，這個月都不在村子裡`);
      revealOne(h, '在老家的飯桌上聊了一整晚');
      if ((h.parentsYield || 0) > 0 && chance(.5)) { h.parentsYield--; ev('good', '心結', `${h.name}和爸媽把話說開了，以前的心結好像解開了一些`); logLife('和爸媽把心結說開了'); }
      h.visit = 2; setAct('visit'); h.alpha = 0;
      say(pickS(['我媽一直叫你多吃一點', '好久沒睡在自己小時候的房間了', '謝謝你陪我回來'])); } },
  { k:'future', n:'聊未來', need:85, pix:'心願', me:'你以後想過什麼樣的日子？', f(h){
      adj('trust', 3); adj('mood', 3);
      const why = '聊到很晚，說到以後想過的日子';
      const got = !h.revealed ? revealGoal(h, why) : revealOne(h, why);   // v19.34：在乎的事只在許心願、聊心事露出
      say(got ? pickS(['這些話，我只跟你說過', '說出來之後，好像更確定了', '……你不要笑我喔']) : pickS(['該說的我都跟你說過啦', '以後的事，就交給以後的我吧'])); } },
  { k:'entrust', n:'託付', need:85, pix:'信任', me:'事務所的未來，就交給你了', once:1, f(h){
      h.entrust = 1; adj('trust', 5); adj('mood', 6);
      ev('good', '託付', `你把事務所的未來託付給${h.name}`); logLife('被你託付了事務所的未來');
      say(pickS(['……我不會讓你失望的', '交給我吧。不過以後我也會有自己的想法喔', '這句話，我會一直記得'])); } },
  { k:'sorry', n:'道歉', need:0, pix:'人情帳', me:'上次是我不對，對不起', f(h){
      const t = (h.sorry && h.sorry.t) || 0; h.sorry = null; h.scolded = 0; h.scoldGood = 0;
      adj('trust', Math.max(1, Math.round(t / 2))); adj('mood', 5);
      say(pickS(['……沒關係啦，我也有不對', '你願意說出來，我就不氣了', '嗯，我知道你是為我好'])); } },
  { k:'match', n:'求婚撮合', need:70, cost:500, pix:'戀人', me:'戒指我幫你準備好了，去跟對方求婚吧', f(h){
      const n = npc(h.partner); if (!n || !n.alive) return;
      if (chance(Math.min(1, (n.aff >= 75 ? 1 : .6) + .3))) { adj('trust', 5); say(`謝謝老闆……我去了！`); wedding(n); }
      else { adj('mood', -10); affAdd(n.id, -5); ev('warn', '求婚', `${n.name}說還沒準備好，拒絕了${h.name}的求婚`); say('……戒指先收著吧'); } } },
];
function bondDesire(h, why){ return false; }   // v19.34（B4-3）：在乎的事改成只在許心願、聊心事露出
function sorryMark(h, t){ if (!h || !(t > 0)) return; const o = h.sorry && S.day - h.sorry.d <= 1 ? h.sorry.t : 0; h.sorry = { d:S.day, t:Math.round((o + t) * 10) / 10 }; }
const entrustP = h => h && h.entrust ? .05 : 0;
const bondOpen = (h, b) => h.trust >= b.need;
function bondTiming(h, k){
  const d = S.day, hurt = d - (h.lastHurt ?? -99) <= 2, bad = d - (h.badDay ?? -99) <= 1, q0 = S.queue && S.queue[0],
    big = !!(q0 && ((q0.z ?? -1) >= 2 || q0.exam || q0.boss)), pa = h.partner && npc(h.partner);
  const T = {
    pat:[hurt || bad, false],
    walk:[h.stress > 50, h.sta < 20],
    party:[S.bigDay === d, false],
    home:[h.stress > 60 || (h.parentsYield || 0) > 0, big],
    future:[h.mood > 60 && h.stress < 40, h.stress > 70],
    entrust:[big, hurt],
    sorry:[!!(h.sorry && h.sorry.d === d), false],
    match:[!!(pa && pa.aff >= 85), h.mood < 35] }[k];
  if (!T) return null; return T[0] ? 'good' : T[1] ? 'bad' : null;
}
function bondState(h, b){
  if (!bondOpen(h, b)) return { off:1, lock:1 };
  if (['gone', 'private', 'dying', 'visit'].includes(h.act) || (h.act === 'mission' && (heroHidden(h) || !mKind(h.mission)))) return { off:1, t:pron(h) + '不在' };
  if (h.act === 'mission' && !mHome(h)) return { off:1, t:'出門在外' };
  if (b.once && h[b.k]) return { off:1, t:'已經託付' };
  if (b.k === 'sorry' && !(h.sorry && S.day - h.sorry.d <= 1)) return { off:1, t:'現在不用' };
  if (b.k === 'party' && !(S.bigDay != null && S.day - S.bigDay <= 1)) return { off:1, t:'沒有大事' };
  if (b.k === 'home' && (h.act === 'mission' || h.bedDays > 0 || h.jailed || !['idle', 'rest', 'home', 'train', 'hunt'].includes(h.act))) return { off:1, t:'走不開' };
  if (b.k === 'match') { const n = h.partner && npc(h.partner); if (h.married) return { off:1, t:'已經結婚' }; if (!n || !n.alive) return { off:1, t:'沒有戀人' }; }
  const l = talkLeft(h, b.k); if (l) return { off:1, t:`再 ${l} 個月`, cd:1 };
  if (b.cost && S.gold < b.cost) return { off:1, t:'錢不夠', red:1 };
  return { t:b.cost ? `${b.cost}` : '免費', weak:talkMul(h, b.k) < .75 };
}
function bondCells(h){
  const seen = h.bondSeen || [];
  return BOND.map((b, i) => { const st = bondState(h, b);
    if (st.lock) return `<button class="pb tc2 gy tlk" data-bi="${i}" aria-label="還沒解鎖" aria-disabled="true">${IC('鎖', 2, 1)}</button>`;
    const nw = b.need && !seen.includes(b.k) ? '<span class="tg">新</span>' : st.weak ? '<span class="tg">減弱</span>' : '';
    return `<button class="pb tc2${st.off ? ' gy' : ''}${st.red || st.cd ? ' red' : ''}" data-bi="${i}" ${st.off ? 'aria-disabled="true"' : ''}>${nw}${IC(b.pix, 2, st.off)}<b>${b.n}</b><i>${st.cd ? IC('時間', 1) : b.cost && !st.off ? IC('金幣', 1) : ''}${st.t}</i></button>`; }).join('');
}
const bondNew = h => BOND.some(b => b.need && bondOpen(h, b) && !(h.bondSeen || []).includes(b.k));
function bondSeen(h){ h.bondSeen = h.bondSeen || []; BOND.forEach(b => { if (bondOpen(h, b) && !h.bondSeen.includes(b.k)) h.bondSeen.push(b.k); }); }
function bondDo(i){
  const h = H(), B0 = BOND[i], st = bondState(h, B0); if (st.off) { toast(st.lock ? '還沒解鎖' : st.t); return; }
  if (B0.cd !== 0) h.talked[B0.k] = S.day; if (h.st) h.st.cared++;
  if (B0.cost) S.gold -= B0.cost;
  addMsg('me', B0.me);
  const tm = bondTiming(h, B0.k), tmul = tm === 'good' ? 2 : tm === 'bad' ? .5 : 1, bm = talkMul(h, B0.k), b = { mood:h.mood, trust:h.trust, stress:h.stress, lv:h.lv, exp:h.exp };
  B0.f(h, tm);
  talkResult(h, B0.k, b, bm, tmul, tm);
}

// v17.107：開場「我們先從草原開始，可以嗎？」答完就當天出發（原本沒接後續，第一天整天在村子裡晃）
QH.hello = function(i){
  const h = H(); if (!h) return;
  if (i === 0) adj('mood', 3); else if (i === 2) { adj('mood', -3); adj('trust', -1); }
  if (h.act === 'idle' && hourOf() < 12 && h.bedDays <= 0) { startHunt(0); say(i === 2 ? pickS(['……好啦，我這就去', '知道了，馬上出發']) : voLine('go', { z:'草原' })); }
};

// ================= v18：旗下藝人轉職（Lv15 來問你走哪條路；Lv30、45 自己往上轉） =================
function artistJob(a){
  if (!a.job) { const bs = BRANCHES_OF(a.cls);
    if (offline) { a.br = autoBranch(a); a.job = 1; aLog(a, `轉職成為${jobName(a)}`); return; }
    ask('aJob', `（旗下藝人${a.name}到 Lv15 了，想去神殿轉職。該走哪條路？）`, [...bs.map(k => `${BRANCH[k].n[0]}（${BRANCH[k].d.split('；')[0]}）`), `讓${pron(a)}自己決定`], { id:a.uid }, 3); return; }
  if (a.job < 3 && a.br && a.lv >= JOB_LV[a.job + 1]) { a.job++; aLog(a, `轉職成為${jobName(a)}`); if (!offline) ev('good', '轉職', `旗下藝人${a.name}成為「${jobName(a)}」`); }
}
QH.aJob = function(i, d){ const a = arById(d.id); if (!a || a.job) return; const bs = BRANCHES_OF(a.cls), own = i >= 0 && i < bs.length;
  a.br = own ? bs[i] : autoBranch(a); a.job = 1; if (own) aAdj(a, 'trust', 3); aLog(a, `轉職成為${jobName(a)}`); ev('good', '轉職', `旗下藝人${a.name}成為「${jobName(a)}」`); };

// ================= v18：一開始選勇者（11/29 定案：四種職業各一位，都是最基本數值、沒有天賦，不給換一批；草圖 design/ui/草圖_選勇者.png） =================
const PICK_INFO = { warrior:['血量、防禦', '攻速'], archer:['攻速、連擊', '防禦'], mage:['攻擊、爆擊', '血量'], thief:['閃避、打怪多拿錢', '攻擊略低'] };
function startPick(){
  const used = new Set(), cs = ['warrior', 'archer', 'mage', 'thief'].map(k => { let c, n = 0; do { c = newHero({ cls:k }); } while (used.has(c.name) && n++ < 20); used.add(c.name); c.perks = []; return c; });
  S.pick = cs;
  $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>選一位勇者</b></div>
    <div class="ebd">
      <div class="f14 mu">公會介紹了四位新人，大家都是 Lv1、木製武器、布衣。選了就不能換。</div>
      ${cs.map((c, i) => { const f = PICK_INFO[c.cls];
        return `<div class="pb ecand"><span class="eav">${pimg(c)}</span><div class="ecm">
          <div class="enm"><b class="f22">${esc(c.name)}</b><span class="pb ns etag p">${CLS[c.cls].n}</span></div>
          <div class="etr"><span class="num s">${IC('戰力', 2)}<b>戰力 ${Math.round(power2(c))}</b></span>${[c.trait, c.trait2].filter(Boolean).map(t => `<span class="num s"${TIPA('個性', TRAITS[t].n, TRAITS[t].d)}>${IC('個性', 2)}<b>${TRAITS[t].n}</b></span>`).join('')}</div>
          <div class="f14" style="margin-top:4px"><b class="cg">強項</b> ${f[0]}　<b class="cr">弱項</b> ${f[1]}</div>
          <div class="f14 mu" style="margin-top:4px">Lv15 可以轉：${BRANCHES_OF(c.cls).map(k => BRANCH[k].n[0]).join('／')}</div>
        </div><button class="pb au epick" data-pk="${i}">就是他</button></div>`; }).join('')}
    </div>`;
  $('end').classList.add('on', 'full'); $('end').scrollTop = 0;   // v20.76（檢查清單 A3「選勇者畫面要滿版」）
  $('end').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => pickHero(+b.dataset.pk));
}
function pickHero(i){ if (S) S.needPick = 0;
  const c = S.pick && S.pick[i]; if (!c) return; S.hero = c; S.pick = null; $('end').classList.remove('on'); S.paused = false;
  refreshOffers();
  const h = H();
  sys('第 1 代');
  sys(`你成為了新人勇者「${h.name}」的經紀人`);
  say(`你好！我是${h.name}，${CLS[h.cls].n}。聽說你會幫我安排一切？請多指教！`);
  ask('hello', '我們先從草原開始，可以嗎？', ['當然，慢慢來', '嗯', '別廢話，賺錢要緊'], {}, 2);
  S.plan = 1; save(); renderFeed(); renderAll();
  if (typeof wipeNow !== 'undefined' && wipeNow) openPop(`<div class="f16" style="line-height:1.7">v19.11 改版第 10 批（最後一批）：武鬥大會報名改成整頁對戰表、可以押注；拍賣會有主持人喊價；賽馬看得到一條一條跑道；年度大賞在舞台上一個獎一個獎揭曉（多了最佳搭檔）；勇者心裡不滿時可能被金獅、銀月挖角，他會來找你談；新秀挑戰、怪物潮、魔王攻村改成當場打；這一代結束時看「他的一生」，再選下一代；退休的前代勇者會每年回來坐坐，老了想見你最後一面。存檔重新開始。</div>`, '新版本', IC('驚嘆', 2), true);
}
// v18.44：體力、魔力藥水圖示（kenney-tiny-dungeon 09_06 綠、09_08 藍；血量藥水沿用「照顧」的紅藥水）
if (typeof ART !== 'undefined' && ART.ui) Object.assign(ART.ui, {
  '體力藥水':[10, 13, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAANCAYAAACQN/8FAAAAkUlEQVR42mNkgAJ7NcP/DFjAwVvnGRkYGBiY8ClClmNBFqxzk2TQtVRiYGBgYLh8/B5D067ncDkmBiIBiolNu54z+OhnMTAwMDBs2VWLWyEDAwODqYEGRCGaOCOyR1h2N6FI/nGtw3Tjs3xLDHchi6FY/WjLdpyeIdrXcIVSE49jSCKLMRKKGVg0MiHHJ764BgDmcSk2JmP6FAAAAABJRU5ErkJggg=='],
  '魔力藥水':[10, 13, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAANCAYAAACQN/8FAAAAkUlEQVR42mNkgAJ7NcP/DFjAwVvnGRkYGBiY8ClClmNBFqxzk2TQtVRiYGBgYLh8/B5D067ncDkmBiIBiolNu54z+OhnMTAwMDBs2VWLWyEDAwODqYEGRCGaOCOyR8z2nkORPOVshOnGg8WrMIMGSQzF6u5td3B6hmhfwxXa94ZhBjaSGCOhmIFFIxNyfOKLawAXFCkGQneDrgAAAABJRU5ErkJggg=='],
});
// v18.47：花錢頁「素材」分頁的圖示（史萊姆黏液，design-wip design/ui/material/icons）
if (typeof ART !== 'undefined' && ART.ui && typeof MAT_IMG !== 'undefined') ART.ui['素材'] = [16, 16, MAT_IMG['0_0']];
