// §I2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// ================= v17.102：參與感＋新玩法（claude/勇者經紀人_參與感與互動決議.md、claude/勇者經紀人_新玩法提案.md） =================
// 載入順序：data → sim → art → map → ui → life → main。這裡只放新系統，舊檔案只加掛勾（typeof 檢查）。
// 數字都是先抓的，開發者玩過再調。

const lifeOk = h => h && !['dead', 'retired', 'left', 'dying'].includes(h.act);
const moNow = () => S.day % 12;   // 0＝1 月

// ---------- 個人名聲（每個勇者各自累積） ----------　§H6
let PF_WHO = null;   // 名聲記在誰身上（沒指定＝勇者）
function pfAdd(who, v){ if (!who || !v) return; who.pf = Math.max(0, Math.round(((who.pf || 0) + v) * 10) / 10); }

// ---------- 看出個性（陪他、聊心事、回老家） ----------　§B4-3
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
  // ---- 早上 ----　§I2-3 §I7
  { id:'zone', am:1, c:h => h.act === 'hunt' && h.zone >= 0 && h.zone + 1 <= topZ() && zoneOpen(h.zone + 1) && ratio(h, zD(h.zone + 1)) >= .85 && (hx(h, 'O') > .5 || h.trait === 'brave' || dw(h, 'curiosity')),
    t:h => `今天想去${ZONES[h.zone + 1].n}試試，可以嗎？`, o:['去吧', '照原本的', '你自己決定'], def:2,
    r:[h => { startHunt(h.zone + 1); adj('trust', 1); adj('mood', 3); }, h => { adj('mood', dw(h, 'independence') ? -4 : -1); if (dw(h, 'independence')) adj('trust', -1); }, h => { if (chance(.5)) startHunt(h.zone + 1); adj('trust', 1); }] },
  { id:'tired', am:1, c:h => h.act === 'hunt' && h.sta < 45, t:() => '今天好累……可以休息一天嗎？', o:['休息吧', '撐一下', '只打半天'], def:h => hx(h, 'C') < .3 ? 0 : 2,
    r:[h => { goHome(); setAct('rest'); adj('trust', 2); adj('mood', 3); }, h => { adj('stress', 4); adj('trust', -2); if (hx(h, 'C') < .3) adj('mood', -4); }, h => { h.halfDay = dk(); adj('trust', 1); }] },
  { id:'sharpen', am:1, c:h => h.wpn >= 1 && (h.sharp || 0) <= S.day && chance(.5), t:() => '武器有點鈍了，可以拿去磨嗎？（80 金）', o:['去磨吧', '再撐一下'], def:1,
    r:[h => { if (S.gold < 80) { say('……事務所好像沒錢了'); return; } S.gold -= 80; finAdd('svc', -80, '磨刀'); h.sharp = S.day + 3; adj('trust', 1); say('磨好了，砍起來順多了'); }, h => { adj('trust', -1); }] },
  // v23.05（方絢 12/21「勇者吃完早餐了，才問能不能吃好一點的早餐」）：早上 7 點問時早餐（6:00～6:36）已經吃完了，改成前一晚收工後問「明天早餐」，隔天早上坐下吃那刻才算好處（`bfGoodTick`）
  { id:'meal', pm:1, c:h => hourOf() >= 15 && !(h.mission && (h.mission.stay || (typeof nightJob === 'function' && nightJob(h.mission)))), t:() => '明天早餐想吃好一點，可以嗎？（20 金）', o:['吃吧，我請', '你自己付', '吃簡單點'], def:1,
    r:[h => { if (S.gold >= 20) { S.gold -= 20; finAdd('treat', -20); adj('trust', 1); h.bfGood = { d:dk() + 1, m:5 }; } }, h => { if ((h.wallet || 0) < 20) { adj('mood', -1); say(pickS(['……我翻了翻錢包。還是吃饅頭好了', '錢包說不行。……饅頭也不錯啦'])); return; } h.wallet -= 20; h.bfGood = { d:dk() + 1, m:3 }; }, h => { adj('mood', dw(h, 'eating') ? -4 : -1); }] },
  { id:'trick', am:1, c:h => h.act === 'hunt' && h.lv >= 5, t:() => '我想試一招新的打法，可是怕會受傷……', o:['試試看', '小心為上'], def:0,   /* 方絢 12/23：「放手打」跟「試試看」一樣是去試，拿掉 */
    r:[h => { gainExp(expNeed(h.lv) * .05); if (chance(.2)) injure('light', '試新招式時扭到'); }, h => { h.carefulNext = 1; adj('mood', -1); }] },
  { id:'help', am:1, c:h => !!dqFriend(h) && ['hunt', 'rest', 'idle'].includes(h.act), t:h => `${dqFriend(h).name}說家裡缺人手，我可以去幫忙一個早上嗎？`, o:['去吧', '工作要緊'], def:h => hx(h, 'A') > .55 ? 0 : 1,
    r:[h => { const n = dqFriend(h); if (n) affAdd(n.id, 4); adj('mood', 3); h.halfDay = dk(); h.lateStart = dk(); }, h => { if (hx(h, 'A') > .6) { adj('mood', -3); adj('trust', -1); } }] },
  { id:'home', am:1, c:h => famFar(h) && h.age < 26 && chance(.4), t:() => '昨晚夢到老家了……', o:['寫封信回去吧（10 金）', '多賺點錢寄回去', '振作點'], def:1,
    r:[h => { if (S.gold >= 10) { S.gold -= 10; finAdd('treat', -10); } adj('mood', 6); adj('stress', -4); }, h => { adj('mood', 1); adj('stress', 2); }, h => { adj('mood', hx(h, 'A') > .6 ? -4 : -2); }] },
  { id:'early', am:1, c:h => hx(h, 'C') > .55 && h.act === 'hunt', t:() => '我想先早起練一下功再出門，可以嗎？', o:['好', '準時出門'], def:0,
    r:[h => { gainExp(expNeed(h.lv) * .05); adj('sta', -6); adj('mood', 2); }, h => { adj('mood', -2); }] },
  { id:'rival', am:1, c:h => h.lv >= 8 && S.rivals && S.rivals.length, t:() => `聽說${S.rivals[0].n}的勇者最近很紅……我是不是輸給他了？`, o:['你比他強', '別管別人', '那就更努力'], def:1,
    r:[h => { adj('mood', 4); adj('stress', -2); }, h => { adj('stress', -3); }, h => { adj('stress', 3); gainExp(expNeed(h.lv) * .03); adj('mood', hx(h, 'C') > .55 ? 2 : -3); }] },
  // ---- 早上（v17.104 補） ----　§I2-3 §I7
  { id:'rain', am:1, c:h => h.act === 'hunt' && S.weather === 'rain' && chance(.3), t:() => '外面在下雨……今天還要出門嗎？', o:['帶傘出門', '只打半天', '今天休息'], def:h => hx(h, 'C') < .4 ? 2 : 0,   /* 方絢 12/23：「怪比較少，去吧」跟「帶傘出門」一樣是打整天，換成半天 */
    r:[h => { adj('mood', -1); }, h => { h.halfDay = dk(); adj('mood', 1); }, h => { goHome(); setAct('rest'); adj('mood', 3); adj('trust', 1); }] },
  { id:'pot', am:1, c:h => !gpMornAsk(h) && !gpMornNeed(h) /* 他等一下會自己去買、或到門口問你，不重複問（D3-3b） */ && h.act === 'hunt' && h.lv >= 3 && (h.pots || 0) < 1, t:() => `藥水用完了，可以先買一瓶再出門嗎？（${shopPotP('h')} 金）`, o:['買吧', '省著點'], def:0,
    r:[h => { const p = shopPotP('h'); if (S.gold < p) { say('……事務所好像沒錢了'); return; } S.gold -= p; finAdd('shop', -p); h.pots = Math.min(POT_MAX, (h.pots || 0) + 1); adj('trust', 1); }, h => { adj('stress', 3); }] },
  { id:'kidsick', am:1, c:h => kidBaby(h) && chance(.3), t:() => '小孩今天發燒了……我可以晚點出門嗎？', o:['在家陪他', '我幫你請醫生（60 金）', '工作要緊'], def:0,
    r:[h => { h.halfDay = dk(); h.lateStart = dk(); h.kidSick = dk(); adj('mood', 2); adj('trust', 1); }, h => { if (S.gold >= 60) { S.gold -= 60; finAdd('care', -60); adj('trust', 3); adj('mood', 3); } }, h => { adj('stress', 6); adj('mood', -5); if (dw(h, 'family')) adj('trust', -3); }] },
  { id:'ride', am:1, c:h => h.act === 'hunt' && typeof horseOk === 'function' && horseOk(h), t:h => `今天想先騎${h.horse.name}出去兜一圈再上工`, o:['去吧', '直接上工'], def:0,
    r:[h => { h.horse.bond = Math.min(100, (h.horse.bond || 0) + 3); adj('mood', 3); h.lateStart = dk(); }, h => { adj('mood', -1); }] },
  { id:'hair', am:1, c:h => h.act !== 'mission' && chance(.25), t:() => '頭髮好長了，想去剪一下（15 金）', o:['去剪吧，我請', '你自己付', '留長也不錯'], def:1,   /* 89-30（方絢 12/23）：多一個「你自己付」，沒回也當這個（跟早餐一樣） */
    r:[h => { if (S.gold >= 15) { S.gold -= 15; finAdd('treat', -15); adj('mood', 3); } else if (!offline) setTimeout(() => { if (H() === h) say('……事務所好像沒錢了'); }, 900); }, h => { if ((h.wallet || 0) < 15) { adj('mood', -1); if (!offline) setTimeout(() => { if (H() === h) say(pickS(['錢包說不行……再留長一點好了', '……我翻了翻錢包。頭髮，你再長一下'])); }, 900); return; } h.wallet -= 15; adj('mood', 2); }, h => { adj('mood', hx(h, 'O') > .6 ? 2 : -1); }] },
  { id:'lucky', am:1, c:h => h.act === 'hunt' && chance(.3), t:() => '今天感覺手氣很好！', o:['那就多打一點', '別得意忘形'], def:0,
    r:[h => { adj('mood', 2); adj('sta', -5); gainExp(expNeed(h.lv) * .03); }, h => { h.carefulNext = 1; adj('mood', -1); }] },
  { id:'fanmail', am:1, c:h => h.lv >= 5 && S.fame >= 50 && chance(.35), t:() => '收到粉絲的信了！要回信嗎？', o:['回吧', '太忙了，先放著', '我幫你回'], def:h => hx(h, 'X') > .5 ? 0 : 1,
    r:[h => { addFame(1); adj('mood', 4); adj('sta', -3); }, h => { adj('mood', -1); }, h => { addFame(1); adj('mood', dw(h, 'independence') ? -2 : 1); }] },
  { id:'snooze', am:1, c:h => h.act === 'hunt' && h.sta < 60 && hx(h, 'C') < .45, t:() => '再讓我睡十分鐘……', o:['好啦', '快起來！', '今天晚點出門'], def:2,
    r:[h => { adj('sta', 4); adj('mood', 2); }, h => { adj('mood', -3); adj('stress', 2); adj('trust', -1); }, h => { h.lateStart = dk(); adj('sta', 6); adj('mood', 2); }] },
  { id:'flowers', am:1, c:h => h.act === 'hunt' && [2, 3, 4].includes(moNow()) && chance(.4), t:() => '今天天氣好好，想繞遠路經過花田再去打怪', o:['去吧', '走近路'], def:0,
    r:[h => { adj('mood', 4); adj('stress', -3); h.lateStart = dk(); }, h => { adj('mood', -1); }] },
  // ---- 收工後 ----　§I2-3
  { id:'date', pm:1, c:h => { const n = h.partner && npc(h.partner); return n && n.alive && (h.wallet || 0) >= 20; } /* §I2-3 v22.84（Duet 五局：答應了才說錢不夠）：約會要 20 金，錢包不夠就不問 */, t:h => `晚上可以約${npc(h.partner).name}嗎？`, o:['去吧', '今天早點睡', '我陪你們去吃飯'], def:0,
    r:[h => { const n = npc(h.partner); h.lzWant = { day:dk(), k:'date', id:n.id, nm:n.name }; adj('trust', 1); }, h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', dw(h, 'romance') ? -6 : -2); }, h => { const n = npc(h.partner); h.lzWant = { day:dk(), k:'date', id:n.id, nm:n.name, with:1 }; }] },
  { id:'pub', pm:1, c:h => !youth(h) && friendsN() >= 1 && (h.wallet || 0) >= 15, t:() => '朋友約我去酒館，可以晚點回家嗎？', o:['去吧', '去吧，我請（20 金）', '早點休息'], def:0,   /* 方絢 12/23：「別喝太多」他照樣去，換成你請客 */
    r:[h => { const n = dqFriend(h); h.lzWant = { day:dk(), k:'tchat', id:n ? n.id : null, nm:n ? n.name : '朋友' }; adj('mood', 2); }, h => { const n = dqFriend(h); adj('mood', 5); h.lzWant = { day:dk(), k:'tchat', id:n ? n.id : null, nm:n ? n.name : '朋友', paid:1, treat:'tchat' }; }, /* 請客的 20 金等那晚結束才付（map.js lzSettle），沒去成就不收 */ h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', hx(h, 'X') > .6 ? -4 : -1); }] },
  { id:'alone', pm:1, c:h => h.stress > 55 && !(S.lz && S.lz.day === dk()), t:() => '今天好累，想一個人靜一靜', o:['好好休息', '去散散步吧', '陪你聊聊'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'read' }; adj('trust', 1); }, h => { h.lzWant = { day:dk(), k:'walk' }; }, h => { adj('stress', -8); adj('trust', 2); adj('mood', hx(h, 'X') < .4 ? -1 : 2); }] },
  { id:'shop', pm:1, c:h => (h.wallet || 0) >= 80 && !(S.lz && S.lz.day === dk()) && !errGot(h),   /* v20.47：今晚已經決定去做別的（例：已經在逛街）就不再問 */ t:() => '我想去逛街買點東西，可以嗎？', o:['買吧', '存起來比較好', '我送你一樣（50 金）'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'shop' }; adj('mood', 2); }, h => { adj('mood', h.goal === 'etf' ? 1 : -2); }, h => { if (S.gold >= 50) { S.gold -= 50; finAdd('treat', -50); adj('mood', 6); adj('trust', 2); } }] },
  { id:'fish', pm:1, c:h => hx(h, 'X') < .55 && !(S.lz && S.lz.day === dk()), t:() => '今天想去釣魚放鬆一下', o:['去吧', '練一下功夫比較好'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'fish' }; adj('mood', 2); }, h => { h.lzWant = { day:dk(), k:'train' }; adj('mood', -2); }] },
  { id:'lonely', pm:1, c:h => !h.partner && !famNoLove(h) && h.age >= 22 && chance(.4), t:() => '大家好像都有對象了……我是不是很差勁？', o:['你很好，只是緣分還沒到', '多出去認識人吧', '工作比較重要'], def:1,
    r:[h => { adj('mood', 4); adj('trust', 2); }, h => { const n = dqFriend(h); h.lzWant = n ? { day:dk(), k:'chat', id:n.id, nm:n.name } : { day:dk(), k:'walk' }; }, h => { adj('mood', dw(h, 'family') || dw(h, 'romance') ? -6 : -3); }] },
  { id:'proud', pm:1, c:h => h.goodWk === dk(), t:() => '今天我表現得不錯吧？', o:['很棒！', '還可以更好', '嗯'], def:2,
    r:[h => { adj('mood', 6 * (1 + dw(h, 'acceptance'))); adj('trust', 2); }, h => { adj('stress', 3); gainExp(expNeed(h.lv) * .02); adj('mood', hx(h, 'C') > .6 ? 1 : -3); }, h => { adj('mood', -3); }] },
  { id:'broke', pm:1, c:h => (h.wallet || 0) < 20, t:() => '這個月錢有點不夠用……', o:['給你 50 金', '省一點吧', '你自己想辦法'], def:1,
    r:[h => { if (S.gold >= 50) { S.gold -= 50; finAdd('care', -50); h.wallet += 50; adj('trust', 3); adj('mood', 3); } }, h => { adj('mood', -2); }, h => { adj('trust', -3); adj('mood', -4); }] },
  { id:'ache', pm:1, c:h => h.hurtWk === dk(), t:() => '今天被打到的地方還在痛……', o:['去看醫生（80 金）', '睡一覺就好', '下次小心點'], def:1,
    r:[h => { if (S.gold >= 80) { S.gold -= 80; finAdd('treat', -80); h.health = clamp(h.health + 10, 0, 100); adj('trust', 2); } }, h => { h.lzWant = { day:dk(), k:'sleep' }; }, h => { adj('mood', -2); h.carefulNext = 1; }] },
  { id:'book', pm:1, c:h => hx(h, 'O') > .55, t:() => '聽說書店來了新書，晚上想去看', o:['去吧', '早點睡'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'read' }; gainExp(expNeed(h.lv) * .02); }, h => { h.lzWant = { day:dk(), k:'sleep' }; }] },
  { id:'doubt', pm:1, heart:1, c:h => (h.burn || 0) > 60 || h.stress > 70, t:() => '有時候會想，我是不是不適合當勇者……', o:['你做得很好', '下個月休息吧', '那就別做了啊'], def:1,
    r:[h => { adj('mood', 4); adj('trust', 3); adj('stress', -5); }, h => { h.restAsk = S.day + 1; adj('stress', -3); adj('trust', 2); }, h => { adj('trust', -6); adj('mood', -8); if (chance(.15)) h.wantRetire = 1; }] },
  { id:'thanks', pm:1, c:h => h.trust >= 75 && chance(.4), t:() => '謝謝你一直照顧我', o:['應該的', '你也辛苦了', '那就多賺點錢吧'], def:0,
    r:[h => { adj('trust', 1); }, h => { adj('mood', 3); adj('trust', 2); }, h => { adj('mood', -3); adj('trust', -1); }] },
  // ---- 收工後（v17.104 補） ----　§I2-3
  { id:'cook', pm:1, c:h => !youth(h) && !!(h.house || h.married), t:() => '今晚想自己煮飯，要來吃嗎？', o:['好啊', '改天吧', '我帶酒過去（30 金）'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'read' }; adj('trust', 2); adj('mood', 3); }, h => { adj('mood', dw(h, 'social') ? -3 : -1); }, h => { if (S.gold >= 30) { S.gold -= 30; finAdd('treat', -30); adj('trust', 3); adj('mood', 5); } h.lzWant = { day:dk(), k:'read' }; }] },
  { id:'kidplay', pm:1, c:h => kidBaby(h), t:h => `今天想早點回家陪${h.child.name || '小孩'}玩`, o:['去吧', '先去練功'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'read' }; h.kidPlay = dk(); adj('mood', 5); adj('stress', -5); }, h => { h.lzWant = { day:dk(), k:'train' }; adj('mood', dw(h, 'family') ? -7 : -4); }] },
  { id:'groom', pm:1, c:h => typeof horseOk === 'function' && horseOk(h), t:h => `${h.horse.name}今天好像有點累，我想幫牠刷刷毛`, o:['去吧', '早點睡'], def:0,
    r:[h => { h.horse.bond = Math.min(100, (h.horse.bond || 0) + 4); adj('mood', 2); h.lzWant = { day:dk(), k:'horse' }; }, h => { h.lzWant = { day:dk(), k:'sleep' }; }] },   // v18.33：答應就去馬廄照顧馬
  { id:'dice', pm:1, c:h => !youth(h) && (h.wallet || 0) >= 100 && (hx(h, 'C') < .45 || hx(h, 'C') < .3), t:() => '酒館有人在擲骰子，我想玩兩把……', o:['玩一點點就好', '不准賭', '你自己的錢你決定'], def:2,
    r:[h => { const w = chance(.45) ? 30 : -30; h.wallet = Math.max(0, h.wallet + w); adj('mood', w > 0 ? 4 : -2); h.lzWant = { day:dk(), k:'drink' }; },
       h => { adj('mood', -3); if (dw(h, 'independence')) adj('trust', -2); },
       h => { const w = chance(.45) ? 60 : -60; h.wallet = Math.max(0, h.wallet + w); adj('mood', w > 0 ? 6 : -5); h.lzWant = { day:dk(), k:'drink' }; say(w > 0 ? '贏了！今天手氣真好' : '……輸光了，下次不玩了'); }] },
  { id:'stars', pm:1, c:h => clearSky() && hx(h, 'O') > .45 && chance(.3), t:() => '今晚天氣好，等天黑想去看星星', o:['去吧', '明天還要早起'], def:0,
    r:[h => { h.lzWant = { day:dk(), k:'stars' }; adj('mood', 4); adj('stress', -4); }, h => { h.lzWant = { day:dk(), k:'sleep' }; adj('mood', -1); }] },
  { id:'autograph', pm:1, c:() => S.fame >= 200 && chance(.4), t:() => '回村的路上被粉絲認出來了，一直要我簽名……', o:['簽吧', '趕快走'], def:h => hx(h, 'X') > .5 ? 0 : 1,
    r:[h => { addFame(2); adj('mood', hx(h, 'X') > .5 ? 4 : -1); adj('sta', -3); }, h => { adj('mood', hx(h, 'X') > .5 ? -2 : 1); }] },
  { id:'badday', pm:1, heart:1, c:h => !youth(h) && h.mood < 40,   // v21.50 少年：這三題少年版是 pubY、diceY、baddayY（js/youth.js）
    t:() => '今天什麼都不順……', o:['說來聽聽', '喝一杯就好了（20 金）', '明天會更好'], def:0,
    r:[h => { adj('stress', -6); adj('trust', 2); adj('mood', 3); }, h => { const p = S.gold >= 20 ? 1 : 0; if (p) { S.gold -= 20; finAdd('treat', -20); adj('mood', 4); } h.lzWant = { day:dk(), k:'drink', paid:p }; }, h => { adj('mood', hx(h, 'C') > .5 ? 1 : -2); }] },   // v21.88：你出了酒錢，他就不用再付
  { id:'bday', pm:1, c:h => { const n = h.partner && npc(h.partner); return !!(n && n.alive) && chance(.25); }, t:h => `${npc(h.partner).name}生日快到了，送什麼好呢？`, o:['我幫你出（100 金）', '送你自己做的東西', '請對方吃頓飯'], def:1,
    r:[h => { if (S.gold >= 100) { S.gold -= 100; finAdd('treat', -100); affAdd(h.partner, 8); adj('trust', 2); } }, h => { affAdd(h.partner, 5); adj('mood', 2); }, h => { if ((h.wallet || 0) < 40) { adj('mood', -1); say('……翻了翻錢包，請不起。改天再請'); return; } h.wallet -= 40; affAdd(h.partner, 6);   /* v21.88：請不起就不請；請了，當晚約會不再另外付 */ const n = npc(h.partner); h.lzWant = { day:dk(), k:'date', id:n.id, nm:n.name, paid:1 }; }] },
  { id:'pickles', pm:1, c:h => famFar(h) && !famGone(famOf(h).dad) && !famHold(h) && !famQuiet(h) && chance(.3), t:h => famMomGone(h) ? FAM_SAY.pickles : '爸媽寄了一大包家鄉的醃菜來', o:['分給鄰居吧', '自己留著吃'], def:h => hx(h, 'A') > .5 ? 0 : 1,
    r:[h => { const vs = S.npcs.filter(n => n.alive && n.role === 'villager'); if (vs.length) affAdd(pick(vs).id, 3); adj('mood', 2); }, h => { adj('mood', 3 + dw(h, 'eating') * 2); }] },
];
function dqFriend(h){ const fs = S.npcs.filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && n.aff >= 50 && n.id !== h.partner && !((n.sick || 0) > dk())); return fs.length ? fs[S.day % fs.length] : null; }
const DQ_POST = ['zone', 'tired', 'trick', 'lucky', 'rival', 'rain'];   // §A3-4：在據點、營地醒來的早上，只問跟打怪有關的（剪頭髮、小孩發燒那些要在村子裡才問）
const DQ_GAP = 6 * WK;   // §I2-3：同一題隔半年（24 週）
function dqAsk(h, slot){
  if (S.q || offline || cnTourDay() || h.bedDays > 0 || h.act === 'bed' || S.bqBed || (S.bq && S.bq.bk) /* 89-21：住院前那題還等著問，先不出新的 */) return false; if (typeof t1On === 'function' && t1On()) return t1Dq(h, slot); if (typeof t1Safe === 'function' && t1Safe()) return false;   /* v22.70：新手第 2 個月也不出隨機的頭上泡泡；v23.06（第一階段檢查 C）：選「不用教」的前兩個月也不出 */   /* v22.58：新手第一個月只出第 2 週那一個固定的泡泡 */   // v21.26（試玩報告）：躺在診所時不問早餐這種小事
  if (stgAsk(h)) return true;   // v21.54：剛換了人生階段，先問這一題
  S.dqLast = S.dqLast || {};   // v20.99（12/8 試跑：剪頭髮連兩個月問）：同一件小事至少隔半年才再問（方絢 12/23：原本寫 6，改成一格一週以後只剩 6 週）
  const pool = DQ.filter(q => q[slot] && !(q.id === 'meal' && slot === 'am' && hourOf() >= 9) && (slot !== 'am' || !atPost(h) || DQ_POST.includes(q.id)) && dk() - (S.dqLast[q.id] ?? -99) >= DQ_GAP && (() => { try { return q.c(h); } catch (e) { return false; } })());
  if (!pool.length) return false;
  const q = pool[Math.floor(Math.random() * pool.length)], prev = S.dqLast[q.id]; S.dqLast[q.id] = dk();
  ask('daily', typeof dqText === 'function' ? dqText(q, h) : q.t(h), typeof dqOpts === 'function' ? dqOpts(q) : q.o, { id:q.id, prev, v:2, wk:dk() }, 1); return true;   // v20.52：選項也照經紀人的口氣   // v20.51：照個性換問法
}
// §I2-3 v23.06 第二輪第 3 條：早餐那題沒回＝當作沒這回事；沒問成（太晚、有別的泡泡、這週額度用完）不算問過，隔天傍晚可以再問
const mealQ = q => !!(q && q.key === 'daily' && (q.data || {}).id === 'meal');
// §I2-3e：題目沒冒出來就由他自己決定的（額度用完、太晚、頭上已經有泡泡、你出門時就過了、躺上床先收掉），你沒看到，不算問過半年，照舊隔 6 週
function dqUnseen(q){ if (!q || q.key !== 'daily' || !(q.data || {}).v || !S.dqLast) return; const w = q.data.wk ?? dk(); if (S.dqLast[q.data.id] === w) S.dqLast[q.data.id] = w - (DQ_GAP - 6); }
function mealUnask(q){ const p = (q.data || {}).prev; S.dqLast = S.dqLast || {}; if (p == null) delete S.dqLast.meal; else S.dqLast.meal = p; }
const dqCanGo = h => { const z = S.lz; return !(h.date && h.date.day === dk()) && !(z && z.day === dk() && (z.done || z.with || z.k === 'boss')); };   // 今晚還改得了嗎（跟 bubq.js bqLzSwap 同一套）
QH.daily = function(i, d){
  if (i < 0 && d && d.id === 'meal') return;   // 你按「（不說話）」：跟沒回一樣，不替你選、不扣錢、不講反應，算問過（方絢 12/21 選）；額度用完沒問成的在 qSkip 退回成沒問過
  if (d && d.id === 'stage') return stgAns(i, d);   // v21.54
  const h = H(), q = DQ.find(x => x.id === d.id); if (!q) return;
  if (i >= 0 && !d.v) i = ({ pub:[0, 0, 2], pubY:[0, 0, 2], rain:[0, 2, 0], trick:[0, 1, 0] }[d.id] || [])[i] ?? i;   // 舊存檔還掛著的舊題目：選項換過，照舊按鈕上的意思算
  const yes = i >= 0, def = typeof q.def === 'function' ? q.def(h) : q.def, k = yes ? i : def;
  if (i >= 0 && i < 2 && (d.id === 'pub' || d.id === 'pubY') && !dqCanGo(h)) { say(S.lz && S.lz.day === dk() && S.lz.k === 'sleep' ? '……我好像太累了，今晚先睡，下次再去' : '啊，我今晚已經有別的事了，下次再去'); return; }   // 檢查員 12/23：泡泡掛著時今晚已經定了，不能答應了卻沒去
  const pub = d.id === 'pub' || d.id === 'pubY', half = yes && d.id === 'rain' && k === 1, pay2 = d.id === 'meal' || d.id === 'hair', treat = yes && (pay2 && k === 0 || pub && k === 1), own = yes && d.id === 'hair' && k === 1, broke = treat && d.id === 'hair' && S.gold < 15, short = broke || yes && pay2 && k === 1 && (h.wallet || 0) < (d.id === 'hair' ? 15 : 20);   // 89-30：你請客不算拒絕他（也不會嘆氣）；剪頭髮叫他自己付，不加信任也不算拒絕；他付不出來時不再接一句開心的
  if (yes) { if (own || broke || half) ; else if (k === def || (treat && (pub || d.id === 'hair'))) adj('trust', 1); else if (!treat) h.dqNo = (h.dqNo || 0) + 1; }   // 答應他想要的（他自己會選的那個）信任 +1；常拒絕他就比較少開口
  try { q.r[k] && q.r[k](h); } catch (e) { console.error(e); }
  if (typeof dqReact === 'function') dqReact(q, h, treat || half ? def : k, def, yes && !short);   // v20.51：回答後照個性接一句
};
// 一天決定一次：問不問、早上還是收工後
function dqPlan(h){
  const p = .6 * (1 - Math.min(.5, (h.dqNo || 0) * .04));
  S.dq = { day:dk(), when:(typeof t1On === 'function' && t1On()) && wkOf() >= 1 && !S.tut.bq1 ? 'pm' /* v22.70：固定傍晚 */ : chance(p) ? (chance(.5) ? 'am' : 'pm') : null, done:0 };   // v22.58：新手第一個月第 2 週起固定傍晚問一次（檢查員 5）
}

// =====================================================================
// 3-2 點勇者給指示（次數看個性，太囉嗦他會不爽）
// =====================================================================
function cmdTol(h){ const e = h.entrust ? 1 : 0;   // v17.103：託付之後比較有主見，能忍的次數 -1
  if (dw(h, 'independence') || hx(h, 'A') < .35 || ['hot', 'proud'].includes(h.trait)) return 1; if (hx(h, 'A') > .65) return 5 - e; return 3 - e; }
// v19.0（K4-1a 草圖 design-wip design/ui/k4/草圖_K4-1_點勇者的選單_第二版.png）：點他，左右各 3 顆胖膠囊鈕，字寫在鈕裡；要再選的下面升起小卡；點旁邊空的地方收起來
function cmdOptions(h){
  if (h.act === 'mission') return [['cheer', '加油', '說話'], ['tac', '方針', '危險'], /* §夜-3 v23.07（方絢 12/21 選「拿掉，只剩開關」）：做委託時不再有今晚加班、今晚收工，看排程頁的加班開關 */ ...(typeof withPerson === 'function' && withPerson(h.mission) || wqLead(h.mission) /* §演-7：牽著牛羊回大門 */ ? [] : [['quit', '撤退', '村子']]), ['file', '檔案', '個性']];   // v22.05（開發者 12/15 選「硬撐到倒下」）：有人跟著的任務不能叫他撤
  if (h.act === 'hunt') return [['cheer', '加油', '說話'], ['breath', '休息', '休息'], ...(heroMap(h) === 'vil' ? [] : [['retreat', '回村', '往上']]) /* v22.66（12/18 決定 12）：人還在村子裡不列「回村」 */, ...(typeof nightHunting === 'function' && !nightHunting(h) && hourOf() < 22 && !(typeof t1On === 'function' && t1On() && dk() === 0) /* 第一天不列「今晚加班」 */ ? [['night', '今晚加班', '月亮']] : []), ['zone', '換地方', '快轉'], ['tac', '方針', '危險'], ['file', '檔案', '個性']];   // v22.15（開發者 12/15 選「打怪時點他多一顆今晚加班」）：白天在野外也能叫他晚上加班，不用等回村
  const lz = lzFree(h);
  if (lz || ['idle', 'rest', 'home', 'train'].includes(h.act)) return [['talk', '互動', '互動'], [lz ? 'l:sleep' : 'd:rest', '回家睡', '休息'], lz ? ['l:friend', '找朋友', '人際'] : ['gday', '採集日', '森林'], [lz ? 'l:train' : 'd:train', '去練功', '訓練室'], ['file', '檔案', '個性']];
  return [['file', '檔案', '個性']];
}
function heroScr(){ const h = H(); if (!h || heroHidden(h)) return null; let p;
  if (typeof HERO_SCR !== 'undefined' && HERO_SCR && performance.now() - HERO_SCR.at < (typeof PIP !== 'undefined' && PIP.shown ? 3000 : 400)) return { x:HERO_SCR.x * cv.clientWidth / cv.width, y:HERO_SCR.y * cv.clientHeight / cv.height };   // v19.29：照畫面上實際的位置
  if (heroMap(h) === 'vil') { if (V.x == null || (V.inside && !V.look)) return null; /* v21.60：鏡頭在看別的地方時，他在屋裡就算他站在那棟門口 */ const vp = villagePos(h); p = [vp[0], vp[1] - 9]; } else p = [h.x, h.y - 8];
  const k = cv.clientWidth / 360; return { x:(180 + (p[0] - cam.x) * cam.z) * k, y:(SH / 2 + (p[1] - cam.y) * cam.z) * k }; }
function closeHMenu(){ const m = $('hmenu'); if (m) m.remove(); }
// v21.41（第八輪試跑錯 AA）：他在屋裡（診所）時，點別的地方、按 Esc 都關不掉小選單，一直浮在畫面上 → 點選單以外的任何地方、按 Esc、換週都關
document.addEventListener('pointerdown', e => { const m = $('hmenu'); if (m && !(e.target.closest && e.target.closest('.hmb, .hcard'))) closeHMenu(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeHMenu(); if (typeof closeTalkMenu === 'function') closeTalkMenu(); } });   // v21.45：互動選單也能用 Esc 關
// §I2-2 §D7
function openCmd(){
  closeHMenu(); const h = H(), ops = cmdOptions(h), pt = heroScr(); if (!pt) { openSheet('hero', 'state'); return; }
  const st = $('mapw'), W = st.clientWidth, z = UIZ, m = document.createElement('div'); m.className = 'hmenu'; m.id = 'hmenu';
  const half = Math.ceil(ops.length / 2), PIT = 49, BH = 35, y0 = clamp(pt.y - (34 + BH + (half - 1) * PIT) * z, 70 * z, st.clientHeight - 220 * z);   // v19.69（照定案草圖 02-09）：鈕大一點、行距 49、圍在他頭上兩側
  const cx = clamp(pt.x, 128 * z, W - 128 * z);   // v19.29：他站在畫面邊邊時，選單不要被切掉
  m.innerHTML = ops.map(([k, n, ic], i) => { const L = i < half, odd = !L && ops.length - half < half, r = L ? i : i - half + (odd ? .5 : 0), zz = odd ? 10 : r === 1 ? 15 : 0, top = (y0 + r * PIT * z) / z,   /* v21.41（第八輪試跑）：右邊少一顆時往下半格，兩邊對稱 */ x = ops.length === 1 ? `left:${clamp(pt.x, 64 * z, W - 64 * z) / z}px;transform:translateX(-50%)` /* v22.70：只有一顆（新手教學期間）時放在他頭上正中間，站在畫面邊邊也不會被切掉 */ : L ? `right:${(W - cx + (30 + zz) * z) / z}px` : `left:${(cx + (36 + zz) * z) / z}px`;   /* 中間那顆往外一點，像圍成弧形 */
    return `<button class="pb hmb" data-cmd="${k}" style="top:${top}px;${x}">${IC(ic, 2)}<b>${n}</b>${k === 'talk' && typeof fnwAt === 'function' && fnwAt('tlk') ? '<i class="nwt">新</i>' /* §K0-1-3 */ : ''}</button>`; }).join('')
    + `<span class="pb ns htag" style="left:${pt.x / z}px;top:${(pt.y + 16 * z) / z}px">${esc(h.name)}・${esc(($('act').textContent || '').replace(/^[^：]*：/, ''))}</span>`;
  st.appendChild(m); m.dataset.act = h.act; m.dataset.px = pt.x; m.dataset.py = pt.y;   // v22.84：記下開的時候他在做什麼、在哪
  m.onclick = e => { if (e.target === m) closeHMenu(); };
  m.querySelectorAll('[data-cmd]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.cmd; if (k !== 'tac' && k !== 'quit') closeHMenu(); doCmd(k); });
}
function hCard(title, rows, on){ const m = $('hmenu') || (() => { const d = document.createElement('div'); d.className = 'hmenu'; d.id = 'hmenu'; d.onclick = e => { if (e.target === d) closeHMenu(); }; $('mapw').appendChild(d); return d; })();
  const old = m.querySelector('.hcard'); if (old) old.remove();
  const c = document.createElement('div'); c.className = 'pb hcard'; c.innerHTML = `<div class="hct">${title}</div>` + rows.map(([v, n, d, g]) => `<button class="pb${g ? ' g' : ''}" data-hv="${v}"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</button>`).join('');
  m.appendChild(c); c.querySelectorAll('[data-hv]').forEach(b => b.onclick = e => { e.stopPropagation(); closeHMenu(); on(b.dataset.hv); }); }
// v19.0：戰術方針（D7）：叮嚀一句，聽不聽看個性和信任；一直叫他拚壓力會漲，叫謹慎的人拚他不高興
function tacPick(){ const h = H(), cur = h.tac || 0;
  hCard('戰術方針（今天出門前／打怪中都能改）', [[1, '這次保守一點', h.act === 'mission' && typeof withPerson === 'function' && withPerson(h.mission) ? '喝藥水提早一成（有人跟著，不撤退）' : '撤退、喝藥水都提早一成', cur === 1], [0, '照你的習慣', cur === 0 ? '（現在）' : '', cur === 0], [-1, '這次拚一點', '都晚一成，壓力會漲', cur === -1]], v => { v = +v;
    const ok = hasT(h, 'loyal') || (!(hasT(h, 'calm') || hasT(h, 'rash') || hasT(h, 'curious')) || chance(.5)) && heeds();
    if (!ok) { h.tac = 0; say(pickS(['我照我的習慣就好', '放心，我知道分寸', '我自己看著辦'])); renderAll(); return; }
    h.tac = v;
    if (v === -1) { adj('stress', 3); if (hasT(h, 'careful')) { adj('mood', -4); say('……好啦，我盡量'); } else say(pickS(['好，拚了！', '包在我身上'])); }
    else if (v === 1) say(pickS(['好，我小心一點', '嗯，不勉強']));
    else say('好，照平常那樣');
    renderAll(); }); }
function doCmd(k){
  if (S.agOut && k !== 'file' && k !== 'tac' && k !== 'talk' && k !== 'night') { toast(typeof bigWant === 'function' && bigWant(H()) ? '他有事想當面問你，等你回來再說' : '你出門了，等你回來才能當面叫他'); return; }   // v19.9（業-1）；v22.18（開發者 12/16「下面的提示詞很奇怪」選「改文字」）：村裡的選單沒有方針、也沒人傳話，拿掉「方針可以請人傳話」；他頭上有問號時改說他在等你
  if (!['tac', 'file', 'talk', 'heart', 'quit', 'night', 'cheer'].includes(k) && typeof taCut === 'function' && taCut()) { toast('他已經要回去了'); return; }   // §D4-4：性格動作演到一半叫他換地方、回村
  if (['tac', 'file', 'talk', 'heart', 'quit', 'zone', 'night'].includes(k)) { const h = H();
  if (k === 'tac') { tacPick(); return; }
  if (k === 'zone') { cellCard('go'); return; }
  if (k === 'file') { openSheet('hero', 'state'); return; }
  if (k === 'talk') { openTalkMenu(); return; }
  if (k === 'night') { const i = TALK.findIndex(t => t.k === 'night'); if (i >= 0) { const st = talkState(h, TALK[i]); if (st.off) toast(st.t); else talk(i); } return; }   // v22.15：跟互動選單裡的「今晚加班」同一則訊息（打怪中照樣打完這一場才回）
  if (k === 'heart') { const i = TALK.findIndex(t => t.k === 'heart'); if (i >= 0) { const st = talkState(h, TALK[i]); if (st.off) toast(st.cd ? `聊心事還要等 ${talkLeft(h, 'heart')} 個月` : st.t); else talk(i); } return; }
  if (k === 'quit' && typeof withPerson === 'function' && withPerson(h.mission)) { say(pickS(['還有人在等我，不能丟下', '我不走，要做到完'])); return; }   // v22.05
  if (k === 'quit' && wqLead(h.mission)) { closeHMenu(); say(pickS(['快到大門了，牽到就好', '牠還跟著我，先送到大門'])); return; }   // §演-7
  if (k === 'quit') { hCard(`撤退＝這次任務失敗，沒有報酬`, [['y', '叫他撤退', '', 0], ['n', '再撐一下', '', 1]], v => { if (v === 'y' && wqLead(h.mission)) { toast('他正牽著回大門，走到就完成'); return; } /* 卡片開著的時候才牽到 */ if (v === 'y' && typeof taCut === 'function' && taCut()) { toast('他已經要回去了'); return; } /* §D4-4：演到一半先照算 */ if (v === 'y' && h.mission && h.mission.lv && !h.mission.lv.done && !h.mission.lv.endWait /* v22.39：最後一隻在倒下就不撤 */) { tmQuit(h, h.mission, 'boss'); say('……好，我先撤'); } else if (v === 'y' && !(h.mission && h.mission.lv && h.mission.lv.endWait)) toast('他已經要回去了'); }); return; }
  }
  const h = H(); if (h.cmdDay !== dk()) { h.cmdDay = dk(); h.cmdN = 0; }
  h.cmdN++; const over = h.cmdN - cmdTol(h);
  if (over > 0) { adj('mood', -3 * over); adj('trust', -2 * over); sorryMark(h, 2 * over); say(pickS(['你很囉嗦耶……', '讓我自己決定好嗎', '又來了？我知道啦', '……不要一直叫我'])); renderAll(); return; }
  if (k === 'cheer') { if (h.cheerDay === dk()) { say('知道啦，我會加油的'); return; } h.cheerDay = dk(); adj('mood', 2); say(pickS(['好！', '交給我吧', '嘿嘿，有你在真好'])); renderAll(); return; }
  const p = h.trust >= 70 ? 1 : h.trust >= 40 ? .7 : .35, pp = p - (dw(h, 'independence') ? .15 : 0);
  if (!chance(pp)) { adj('mood', -1); say(pickS(['我想自己決定', '……不要', '現在這樣比較好', '你不用管我啦'])); renderAll(); return; }
  const lw = (kk, x = {}) => { h.lzWant = { day:dk(), k:kk, ...x }; if (S.lz && S.lz.day === dk() && !S.lz.done) { Object.assign(S.lz, { k:kk, id:x.id || null, nm:x.nm || '', vs:null, bye:null, paid:0, treat:0, trAt:0, bye2:null, own:0, party:0 });   /* §I7-15：你重新叫他去（就算是同一位朋友），不算道別過 */ if (kk === 'sleep') S.lz.done = 1; } };
  switch (k) {
    case 'retreat': goHome(); setAct('rest'); say('好，我先回去'); break;
    case 'zone': { if (typeof sitOn === 'function' && sitOn(h)) { say('今天下午答應要顧小孩，改天再去'); break; } const z = bestSafeZone(), nz = z !== h.zone ? z : Math.max(0, h.zone - 1); startHunt(nz); say(`那我去${ZONES[nz].n}`); break; }
    case 'breath': adj('sta', 8); h.target = null; say('呼……喘口氣'); break;
    case 'gday': S.gatherDay = dk() + (hourOf() >= 7 ? 1 : 0); say(pickS(['好，明天不打怪，專心採東西', '採集日嗎？我會多帶幾個袋子'])); break;   // v19.5（E1-1b）
    case 'l:tavern': if (lzCost(h, { k:'drink' }) > (h.wallet || 0)) { say('我也想……可是錢包空空的'); break; } lw('drink'); say(youth(h) ? '好，去酒館喝果汁' : '好，去喝一杯'); break;   // v21.50 少年
    case 'l:friend': { const n = dqFriend(h); if (!n) { say('……我好像沒有可以找的朋友'); break; } lw('chat', { id:n.id, nm:n.name }); say(`那我去找${n.name}`); break; }
    case 'l:sleep': lw('sleep'); say('嗯，早點睡'); break;
    case 'l:train': lw('train'); say('去鬥技場練一下'); break;
    case 'd:rest': setAct('rest'); say('好，回家休息'); break;
    case 'd:train': if (typeof sitOn === 'function' && sitOn(h)) { say('今天下午答應要顧小孩，改天再去'); break; } if (h.sta < 30) { say('我現在練不動……'); break; } setAct('train'); say('去練功！'); break;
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
// §I2-3
function lzJoinAsk(h){   // v21.01（開發者 12/8「經紀人出去談案子，卻被問要不要陪勇者」）：你在外面就不問
  const z = S.lz; if (!z || offline || (typeof t1Safe === 'function' && t1Safe()) /* v22.58：新手第一個月不問要不要陪 */ || S.agOut || bigAny() /* v21.51：有大事等著談的那晚不問 */ || (typeof nightHunting === 'function' && nightHunting(h)) || S.q || (S.qEnd != null && S.t - S.qEnd < 8 && S.t >= S.qEnd) || z.k === 'boss' || z.k === 'sleep' || z.k === 'nap' || ['yshop', 'yspring', 'ystar'].includes(z.k) /* §錢-5：自己家裡的，不問要不要陪；涼亭喝茶才問 */ || z.with || z.asked) return;
  z.asked = 1; if (S.dq && S.dq.day === dk() && S.dq.done) { if (!chance(.35)) return; } else if (!chance(.7)) return;
  const t = z.k === 'stars' ? '池塘看星星' : LZ[z.k] ? LZ[z.k].txt(z) : '出去走走';
  ask('lzJoin', `（${h.name}${typeof lzDnWait === 'function' && lzDnWait(h, z) ? '吃完晚餐' : ''}要${/^在/.test(t) ? t : '去' + t}）`,   // v23.07：先回家吃晚餐的，問句先講   // v17.107：原本「要去家看書」不通順
    /^在家/.test(t) ? [`去找${pron(h)}`, `讓${pron(h)}自己待著`] : [`陪${pron(h)}去`, `讓${pron(h)}自己去`], {}, 1);   // v18.19：照男女；v20.99（12/8 試跑）：在家的事不說「陪他去」
}
QH.lzJoin = function(i){
  const h = H(), z = S.lz;
  if (!z || z.day !== dk()) return;
  if (i === 1) { lzSolo(h, z); return; }   // §I2-3g 方絢 12/23 選丙：不陪就只是不陪，不再問加班、沒有好處
  if (i !== 0) return;
  soloZero(h); z.with = 1; V.pan = null; V.look = null; h.withN = (h.withN || 0) + 1; (h.talked = h.talked || {}).with = S.day;   // v21.26：陪他去也算陪過，不再跳「很久沒陪」
  say(typeof lzDnWait === 'function' && lzDnWait(h, z) ? pickS(['好啊！我先回家吃飯，吃完去找你', '嘿嘿，那我吃完晚餐就出門']) : pickS(['你也要來？好啊！', '嘿嘿，有你陪真好', '那走吧']));   /* v23.07：先回家吃晚餐的，說吃完再去 */ if (typeof keepEcho === 'function') setTimeout(() => keepEcho('talk'), 6000);
};
// §I2-3g（方絢 12/23「只是沒陪勇者就能夠有好康，很奇怪」選丙）：你說不陪，他回一句就自己去；連續第三次說不陪，他會在意，心情 −3，次數重算。
// 陪過他、約過他（真的去了）都叫 soloZero 從頭算，狀態頁那行也收掉；沒點泡泡、按「不說話」不算
const soloZero = h => { h.soloN = 0; whyDrop('solo'); };
function lzSolo(h, z){
  if (z.done || lzByed(z) || hourOf() >= 21.9) { say('好，那你先忙'); return; }   // 那段休閒剛好結束、要回家洗澡了：只回一句，不算一次
  h.soloN = (h.soloN || 0) + 1;
  if (h.soloN >= 3) { h.soloN = 0; adj('mood', -3); whyAdd('solo', 3); say('老闆最近好忙喔'); return; }
  const G = LZ[z.k] && LZ[z.k].g, at = G && (G[1] ? V.inside === G[0] : lzAt(h, z.k));   // 已經到了：不說「去」
  say(typeof lzDnWait === 'function' && lzDnWait(h, z) ? '好，那我吃完晚餐自己去' : G && G[0] === 'home' ? '好，那我自己待一下' : at ? '好，那你先忙' : pickS(['好，那我去囉', '嗯，那我自己去']));
}
function lzWithEnd(h, z, b0){
  // 效果比他自己去多 50%、信任 +2；陪第 5、10 次說心裡話
  [['mood', 1], ['stress', -1]].forEach(([k, g]) => { const d = h[k] - b0[k]; if (d * g > 0) h[k] = clamp(h[k] + d * .5, 0, 100); });
  adj('trust', 2); if (h.st) h.st.cared = (h.st.cared || 0) + 1;
  const line = { chat:'聊得好開心', date:'……謝謝你陪我們', drink:'今天喝得很開心', tchat:'好久沒這麼熱鬧了', walk:'晚上的風好舒服', fish:'釣魚果然要兩個人', shop:'買到好東西了！', train:'有你看著，練得特別認真', read:'這本書真好看',
    pray:'有你一起，心裡踏實多了', horse:'牠今天好像特別開心', kids:'小孩們好可愛', guild:'今天聽到好多消息', stars:'今晚的星星真漂亮', ytea:'有人一起喝茶，真好' }[z.k];   // v18.33：比腕力的台詞在結算時說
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
  kids:{ t:'小孩說長大也要當勇者耶，我要跟他們說什麼？', o:['說你打怪的故事', '叫他們好好讀書', '讓他們摸摸你的武器'],
    r:[h => { pfAdd(h, 1); adj('mood', 3); say('好，那我講打野豬那次！'); }, h => { adj('mood', 1); say('哈哈，你好像老師'); }, h => { adj('mood', 4); say('小心喔，很重的'); }] },
  guild:{ t:'公會的人說最近有個不錯的委託，要不要去問問看？', o:['去問問看', '今天先休息'],
    r:[h => { if (chance(.6)) { const o = offerOne(); sys(`（公會的人介紹了委託「${o.n}」）`); } else say('……好像被別人接走了'); }, h => { adj('stress', -3); }] },
  chat:{ t:z => `${z.nm || '朋友'}說想認識你耶，要不要打個招呼？`, o:['好啊', '改天吧'], r:[(h, z) => { affAdd(z.id, 3); adj('mood', 2); }, h => {}] },
  date:{ t:'……你覺得我們兩個適合嗎？', o:['很適合', '你自己最清楚', '先專心工作吧'],
    r:[(h, z) => { affAdd(z.id, 4); adj('mood', 4); say('嘿嘿'); }, h => { adj('trust', 1); }, h => { adj('mood', -4); say('……你好掃興'); }] },
  tchat:{ t:'這裡的人都好有趣，你也常來嗎？', o:['常來啊', '很少，今天是陪你'], r:[h => { adj('mood', 2); }, h => { adj('trust', 2); say('嘿嘿'); }] },
  walk:{ t:'晚上的村子好安靜……你小時候住在什麼地方？', o:['跟這裡很像的小村子', '大城市', '不記得了'], r:[h => { adj('mood', 3); adj('trust', 1); }, h => { adj('mood', 2); }, h => { adj('mood', -1); }] },
  shop:{ t:'這兩件哪件比較好看？', o:['左邊那件', '右邊那件', '都好看，我買給你'],
    r:[h => { adj('mood', 2); }, h => { adj('mood', 2); }, h => { if (S.gold >= 30) { S.gold -= 30; finAdd('treat', -30); adj('mood', 5); adj('trust', 1); say('真的嗎！謝謝！'); } else say('……事務所好像沒錢了吧'); }] },
  train:{ t:'剛剛那一招，你覺得怎樣？', o:['很帥！', '還不夠快', '休息一下吧'], r:[h => { adj('mood', 4); }, h => { gainExp(2); adj('mood', -1); say('再來一次！'); }, h => { adj('sta', 5); adj('stress', -2); }] },
  read:{ t:'這本書寫得好好……你看過嗎？', o:['看過，很好看', '還沒，看完借我', '我不太看書'], r:[h => { adj('mood', 3); }, h => { adj('trust', 2); say('好啊！'); }, h => { adj('mood', -1); }] },
};
// 每一格（map.js lzTick）：陪他去、到了地方才問（屋子裡的活動＝進了屋子）
function lzTalk(h, z){
  const T = LZ_TALK[z.k], g = LZ[z.k] && LZ[z.k].g; if (!T || !g || z.talk || offline || S.q || (S.qEnd != null && S.t - S.qEnd < 8 && S.t >= S.qEnd)) return;
  if (g[1] ? V.inside !== g[0] : !lzAt(h, z.k)) return;
  if (g[1] ? !wmOn() : !lzMeHere(h)) return;   // §I2-3c：問話時時間會停，等你也走到、兩個人姿勢一樣了才問，不然會停在一站一走
  if (lzEndH(z) - hourOf() < .4) return;   // v21.51：快結束了就不問，免得泡泡剛冒出來他就走了
  z.talk = 1; if (T.pre) T.pre(h);
  ask('lzTalk', typeof T.t === 'function' ? T.t(z.k === 'chat' ? z : h) : T.t, T.o, { k:z.k }, 1);
}
QH.lzTalk = function(i, d){ const h = H(), z = S.lz, T = LZ_TALK[d.k]; if (i < 0 || !T || !z || z.day !== dk()) return; T.r[i](h, z); };

// =====================================================================
// v21.02（I2-互 ④，草圖 桌面 草圖_互動重分_聊心事.png）聊心事＝約出去、用來認識他
//   沒有錯的答案：每回合三種態度（聽他說／給建議／開個玩笑），他照個性反應不同但不會斷；兩回合
//   5 層：①最近的事（隨時、不記）②煩惱（信任 30，記「最近在煩」）③在乎的事（50）④人生目標真話（70）⑤小時候、怕死（85，記一段往事）
//   一次最多往下一層；心情差或壓力大只停在 1、2 層；一年內太多次只減心情、壓力的效果，不影響往深處聊
// =====================================================================
const HL_N = ['', '最近的事', '在煩什麼', '在乎的事', '真正想過的人生', '小時候的事'], HL_TR = [0, 0, 30, 50, 70, 85];
const HL_LOC = [
  { n:'河邊', ic:'草原', c:h => hx(h, 'X') < .45 || hx(h, 'E') > .55 },
  { n:'酒館角落', ic:'酒窖', c:h => hx(h, 'X') >= .55 || h.goal === 'seiko' },
  { n:'事務所屋頂', ic:'月亮', c:() => hourOf() >= 19 || hourOf() < 5 },
  { n:'市場小吃攤', ic:'幫忙', c:h => dw(h, 'eating') > 0 },
  { n:'鬥技場看台', ic:'訓練室', c:h => dw(h, 'physical') > 0 || h.trait === 'brave' },
  { n:'村口大樹下', ic:'森林', c:() => true } ];
const hlWhen = () => clock24(hourOf());   // v21.97：24 小時制（原本寫早上／下午／傍晚／晚上）
// 話題：a 第一回合他先說、b 第二回合往下說、f 記進檔案的一句（第 1 層不記）
const HL_T = {
  1:[ { a:'今天在路上看到一隻好大的狗，嚇死我了', b:'……後來發現牠只是想要我手上的麵包' },
      { c:h => S.day - (h.lastHurt ?? -99) <= 3, a:'上次那一下真的很痛……現在想起來還會縮一下', b:'不過下次我會閃開的，大概吧' },
      { a:'酒館新來的廚師好像很厲害，你吃過了嗎？', b:'我在想要不要每個禮拜去一次……錢包說不行' },
      { a:'最近村子裡好多新面孔喔', b:'有個小孩一直跟著我，說長大也要當勇者' },
      { a:'今天出門前，靴子裡跑進一隻青蛙', b:'我穿進去才發現。牠比我還嚇到' },
      { c:() => (S.weather || '').includes('雨') || chance(.3), a:'下雨天打怪真的很討厭', b:'盔甲裡面全是水，走路都會咕嘰咕嘰響' },
      { a:'鐵匠老葛今天跟我講了一個笑話', b:'……我忘記好笑在哪了，可是他自己笑得好開心' },
      { a:'我最近學會一種新的綁頭髮的方法', b:'打怪的時候頭髮都不會擋到眼睛了，超方便' },
      { c:h => h.horse, a:'我的馬今天偷吃了隔壁的紅蘿蔔', b:'我賠了錢。牠一點都不愧疚，還想再吃' },
      { a:'你有沒有吃過市場那攤烤地瓜？', b:'天冷的時候抱在手上，比什麼都暖' },
      { a:'昨天晚上的星星好多', b:'我躺在草地上數，數到一半就睡著了' },
      { a:'今天打到一隻怪，牠逃跑的時候還回頭看我', b:'……我突然有點不好意思追上去' } ],
  2:[ { c:h => (h.wallet || 0) < 60, a:'……老實說，我這個月快沒錢了', b:'每次看到錢包就想嘆氣。我是不是很不會存錢？', f:'錢不太夠用' },
      { c:h => h.stress > 45, a:'最近晚上都睡不好，一閉眼就看到怪物', b:'我是不是太弱了，才會一直想這些？', f:'睡不好，常夢到怪物' },
      { a:'金獅那幾個人最近好囂張……', b:'我不想輸給他們。可是我也知道，現在打不贏', f:'不想輸給金獅的人' },
      { a:'有時候會想，我做這行到底對不對', b:'村子裡的人好像都過得比我輕鬆', f:'不知道這條路對不對' },
      { c:h => S.day - (h.lastHurt ?? -99) <= 6, a:'上次受傷以後，我出手會慢半拍', b:'腦袋知道要衝，身體就是不聽話', f:'受傷以後出手會猶豫' },
      { c:h => careerK(h) >= .6, a:'我最近爬起床，膝蓋會響', b:'以前一天打二十隻都不累，現在……唉', f:'覺得自己體力變差了' },
      { c:h => !h.partner && !famNoLove(h) && h.age >= 24, a:'村裡跟我同年的，好像都成家了', b:'我也不是急啦……只是一個人吃晚飯，有時候很安靜', f:'看別人成家，有點寂寞' },
      { c:h => h.trust < 50, a:'……老實說，我有時候不知道你在想什麼', b:'你是真的為我好，還是只是在算我能賺多少？', f:'不太確定你是不是真的為他好' },
      { a:'我最近一直夢到同一個夢', b:'我站在一條很長的路上，怎麼走都走不到底', f:'一直夢到走不完的路' },
      { a:'家裡最近寄信來', b:'信裡沒說什麼，就是問我過得好不好。我不知道怎麼回', f:'不知道怎麼回家裡的信' } ],
  3:[ { a:h => ({ family:'你有沒有想過……以後要跟誰一起過日子？', honor:'我昨天又寫信回家了', status:'你說，村子裡有多少人知道我的名字？', eating:'我有一個願望，你不要笑喔', idealism:'上次看到有人被欺負，我差點衝上去', social:'一個人吃飯好安靜喔', physical:'我最近一直在想，怎樣才能再變強', vengeance:'有一個人，我一直忘不了他對我做的事' }[(h.des || [])[1]] || '我最近常在想一些事'),
      b:h => ({ family:'我想要一個家。下雨天有人等我回去的那種', honor:'我想讓爸媽在村子裡抬得起頭', status:'我想讓大家一聽到我的名字就說「喔！那個勇者」', eating:'我想把酒館每一道招牌菜都吃過一遍', idealism:'我想保護村子的人，誰都不准欺負他們', social:youth(h) ? '我想要一群可以一起冒險、一起吃宵夜的夥伴' : '我想要一群可以一起喝酒的夥伴', physical:'我想變成最強的。不是為了誰，就是想', vengeance:'總有一天，我要親手跟他算清楚' }[(h.des || [])[1]] || '……算了，下次再說'),
      f:h => (h.des || [])[1] ? `在乎的事：${DESIRES[h.des[1]].n}` : '' },
    { a:'如果明天什麼事都不用做，你猜我會去哪裡？',
      b:h => ({ family:'我會去看看村子東邊那間空房子。想像以後住在裡面的樣子', honor:'我會回老家，在門口站一下，讓鄰居看看我現在的樣子', status:'我會去廣場，看大家是不是在聊我', eating:'酒館。從菜單第一道點到最後一道', idealism:'我會去孤兒院幫忙。那些小孩笑起來很好看', social:'我會把認識的人全部叫出來，一起去河邊烤肉', physical:'鬥技場。不用比賽，我就是想練', vengeance:'我會去找那個人。不是要打架，只是想讓他知道我沒忘' }[(h.des || [])[1]] || '……我還沒想過耶'),
      f:h => (h.des || [])[1] ? `在乎的事：${DESIRES[h.des[1]].n}` : '' } ],
  4:[ { a:h => h.revealed ? '你還記得我跟你說過，我真正想過的日子嗎？' : '我一直……沒跟你說實話',
      b:h => ({ seiko:'我其實不想存錢。我想趁年輕，想吃就吃、想玩就玩', etf:'我想存錢買房子。有了自己的房子，才敢想以後', slash:'我不想被綁住。我想自己決定接什麼工作', cert:'我想拿到騎士團的認證。那是我從小的夢', health:'我只想平平安安存夠錢，回老家種田', filial:'我想讓家裡過好日子。賺的錢，我想先寄回去', shop:'我想開一間自己的店。招牌我都想好了' }[h.goal] || '我還在想'),
      f:h => GOALS[h.goal] ? `真正想過的人生：${GOALS[h.goal].n}` : '' },
    { a:'你有沒有想過，我不當勇者以後要幹嘛？',
      b:h => ({ seiko:'不當勇者？那我要去每個城市都住一個月，玩到錢花光為止', etf:'等我有了自己的房子，就把院子種滿花，每天在門口曬太陽', slash:'到處接我想接的工作。哪裡需要我，我就去哪裡', cert:'我要當騎士團的教官，教下一代怎麼拿劍', health:'回老家種田。早上看日出，晚上數星星，這樣就夠了', filial:'回家陪爸媽。他們老了，總要有人在旁邊', shop:'開店！店名我想了好幾年了，到時候第一個請你來' }[h.goal] || '……我還在想'),
      f:h => GOALS[h.goal] ? `真正想過的人生：${GOALS[h.goal].n}` : '' } ],
  5:[ { a:'你知道我小時候最怕什麼嗎？', b:'打雷。每次打雷，我媽就抱著我數到十。現在打雷，我還是會偷偷數', f:'小時候怕打雷，媽媽會抱著他數到十' },
      { a:'……你有沒有想過，哪天我回不來怎麼辦？', b:'我不怕痛。我怕的是，沒有人記得我來過', f:'怕死掉以後沒有人記得他' },
      { a:'我小時候有一個很好的朋友', b:'後來他搬走了，我連再見都沒說。到現在還在後悔', f:'小時候沒跟好朋友說再見，一直很後悔' },
      { a:'我第一次拿劍，是偷拿我爸的', b:'劍太重了，我跌倒，把廚房的鍋子全打翻。那天被罵到半夜', f:'第一次拿劍是偷拿爸爸的，打翻整個廚房' },
      { a:'小時候村子失火過一次', b:'有個勇者衝進去，把隔壁的奶奶背出來。我就是那天決定要當勇者的', f:'小時候看勇者救火，才決定當勇者' },
      { a:'……我很怕黑。你不要跟別人說', b:'小時候被關在倉庫一整晚。現在睡覺，我還是會留一盞小燈', f:'怕黑，小時候被關在倉庫一整晚' },
      { a:'我有時候會想，要是哪天打不動了', b:'我怕的不是輸。是有一天，大家看我的眼神變成可憐', f:'怕有一天打不動，被大家可憐' },
      { a:'我小時候養過一隻狗', b:'牠很老了，有一天就不見了。我找了好久好久。後來才知道，牠是自己走去山上的', f:'小時候的狗老了自己走去山上，他找了好久' },
      { a:'你知道嗎，我差點就不當勇者了', b:'第一次打輸的那天晚上，我把行李都收好了。是早上的太陽，讓我又把它拆開', f:'第一次打輸差點放棄，隔天早上又留下來' } ],
};
const HL_ATT = ['聽他說', '給建議', '開個玩笑'];
function hlLike(h, a, L){
  if (a === 0) return hx(h, 'E') > .55 || hx(h, 'X') < .4 ? 1 : 0;
  if (a === 1) return hx(h, 'A') < .35 || ['proud', 'hot'].includes(h.trait) ? -1 : hx(h, 'C') > .55 ? 1 : 0;
  return L >= 4 && hx(h, 'E') > .5 ? -1 : hx(h, 'X') > .55 && L <= 3 ? 1 : 0; }
const HL_RE = [
  { 1:['（他講了好久，你都沒打斷）……謝謝你聽', '……你願意聽，我就說了'], 0:['嗯……就是這樣', '（他停了一下）'], '-1':['……你都不說話喔？'] },
  { 1:['……有道理，我試試看', '你說得對，我怎麼沒想到'], 0:['嗯，我想想', '也是啦'], '-1':['我知道啦……我只是想講出來而已'] },
  { 1:['哈哈哈！你很煩耶', '噗……好啦，輕鬆一點了'], 0:['……哈，好啦', '你喔'], '-1':['……我是認真的'] } ];
let HLD = null;   // 這次聊心事（只在畫面上，不存檔）
function hlCap(h){ let c = HL_TR.reduce((m, t, i) => i && h.trust >= t ? i : m, 1); if (h.mood < 35 || h.stress > 65) c = Math.min(c, 2); return c; }
function hlPickL(h){ const cap = hlCap(h), d = h.heartD || 0; if (d < cap) return Math.min(cap, d + 1); return ri(1, cap); }
// §I2-8
function heartOpen(h, o){
  const L = o && o.L || hlPickL(h), P = HL_T[L].filter(t => hlOk(h, t)), T = pick(P.length ? P : HL_T[L]), locs = HL_LOC.filter(x => x.c(h)), loc = o && o.loc || pick(locs.length ? locs : HL_LOC);
  h.st.heard = (h.st.heard || 0) + 1;
  HLD = { L, T, loc:loc.n, ic:loc.ic, when:hlWhen(), r:1, line:hlTxt(h, T.a), re:o && o.re || '', bm:talkMul(h, 'heart'), low:hlCap(h) <= 2 && (h.mood < 35 || h.stress > 65), b0:{ mood:h.mood, trust:h.trust, stress:h.stress } };
  hlDraw(); return 'dlg'; }
const hlOk = (h, t) => (!t.c || t.c(h)) && [t.a, t.b].every(x => { const s = typeof x === 'function' ? x(h) : x; return famOk(s) && !(famNoLove(h) && /以後要跟誰|想要一個家|想像以後住/.test(s)); });   // §B7
const hlTxt = (h, x) => { const t = typeof x === 'function' ? x(h) : x; const r = typeof heroSay === 'function' ? heroSay(t) : t; return typeof famGrief === 'function' && famGrief(h) ? famCalm(r) || '……' : r; };   /* 家裡出事那段時間不帶笑聲（I2-5b） */
function hlDraw(){ const h = H(), D = HLD; if (!D) return; const m0 = $('hlbox'); if (m0) m0.remove();
  const fx = D.r === 3 && D.note ? `<div class="hlf pb ns">${IC('打勾', 1)}<span><b>記進檔案</b>${esc(D.note)}</span></div>` : '';
  const btn = D.r === 3 ? `<button class="pb hlend" data-hl="end">聊完了</button>` : `<div class="hla">${HL_ATT.map((n, i) => `<button class="pb" data-hl="${i}">${n}</button>`).join('')}</div>`;
  const d = document.createElement('div'); d.id = 'hlbox'; d.innerHTML = `<div class="tdim"></div><div class="tbox pb hlb" role="dialog" aria-label="跟${esc(h.name)}聊心事">
    <div class="hlh">${IC(D.ic, 1)}<b class="f16">${D.loc}・${D.when}</b><span class="rsp"></span><span class="f14 mu">第 ${D.r > 2 ? 2 : D.r}／2 回</span></div>
    ${D.re ? `<div class="hlre f14 mu">${esc(D.re)}</div>` : ''}<div class="hll pb ns"><b class="f14">${esc(h.name)}</b><span>${esc(D.line)}</span></div>${fx}${btn}</div>`;
  document.body.appendChild(d);
  d.querySelectorAll('[data-hl]').forEach(b => b.onclick = () => hlPick(b.dataset.hl)); }
function hlPick(v){ const h = H(), D = HLD; if (!D) return;
  if (v === 'end') { $('hlbox') && $('hlbox').remove(); hlEnd(h); return; }
  const a = +v, lk = hlLike(h, a, D.L), mul = D.bm;
  addMsg('me', ME_HL[a]); TALKN++; try { addMsg('hero', D.line); } finally { TALKN--; }
  adj('mood', (lk > 0 ? 4 : lk < 0 ? 0 : 2) * mul); adj('stress', -(a === 0 ? 5 : 3) * (lk < 0 ? .3 : 1) * mul); adj('trust', lk > 0 ? 2 : 1);   // 一年內太多次：只減心情、壓力
  D.re = hlTxt(h, pick(HL_RE[a][lk]));
  if (D.r === 1) { D.r = 2; D.line = hlTxt(h, D.T.b); }
  else { D.r = 3; D.line = D.re; D.re = ''; D.note = hlNote(h, D); }
  hlDraw(); }
const ME_HL = ['（靜靜聽他說）', '要不要試試看別的方法？', '哈，你也太誇張了吧'];
function hlNote(h, D){ const f = typeof D.T.f === 'function' ? D.T.f(h) : D.T.f;
  if (D.L === 1) { const a = typeof D.T.a === 'function' ? D.T.a(h) : D.T.a; if (a) (h.heartF = h.heartF || {}).recent = { t:a, d:S.day }; return ''; }   // v21.42（開發者 12/11）：第一層「最近的事」也記一條（只留最新的）
  if (!f || D.L < 2) return '';
  const F = h.heartF = h.heartF || {}, k = ['', '', 'worry', 'care', 'goal', 'past'][D.L], fresh = !F[k] || F[k].t !== f;
  F[k] = { t:f, d:S.day, w:dk() }; if (D.L === 5) { const P = F.pastL = F.pastL || []; if (!P.includes(f)) P.push(f); }
  if (D.L === 3) desShow(h, 1, '聊心事的時候'); if (D.L === 4) revealGoal(h, '聊心事的時候');
  if (D.L === 2 && fresh) ev('good', '心裡話', `${h.name}跟你說，最近在煩：${f}`);
  if (D.L === 5 && fresh) { ev('good', '往事', `${h.name}跟你說了小時候的事`); logLife('跟你說了小時候的事：' + f); }
  return f; }
function hlEnd(h){ const D = HLD; HLD = null; if (!D) return;
  h.heartD = Math.max(h.heartD || 0, D.L); h.heartN = (h.heartN || 0) + 1; if (h.heartN % 5 === 0) hexDrift(h, 'E', -2);   // v19.34（B4-4）：常陪聊心事，敏感慢慢降
  if (D.L <= 3 && chance(.4)) revealOne(h, '聊著聊著');
  TALKN++; try { say(pickS(['謝謝你聽我說', '說出來輕鬆多了', '……下次再一起出來吧'])); } finally { TALKN--; }
  talkResult(h, 'heart', D.b0, 1, 1, null); }
function heartHook(){   // 換掉「聊心事」：特殊情況（要坦白壞事）、離線照舊
  const t = TALK.find(x => x.k === 'heart'); if (!t || t.f0) return;
  t.f0 = t.f;
  t.f = function(){ const h = H();
    if (((h.vice || 0) >= 2 && h.trust >= 70 && !h.reform && !h.jailed) || offline) return t.f0();
    return heartOpen(h); };
}
heartHook();
// v21.40（開發者 12/11「聊心事不用單獨一格，太刻意了，要在平常的聊天當中自然觸發」）：交情頁拿掉聊心事那格。
//   淺的（第 1、2 層）：傳訊息（問他在幹嘛、叫他早點休息、鼓勵）時，他心裡正好有事就多說一句，用平常問問題的框回一句就結束；兩週內最多一次。
//   深的（第 3～5 層）：約出去那晚（吃飯、喝一杯、散步），信任 50 以上、心情不差、離上次滿 2 週（v21.49 起，原本 2 個月），他自己開口才開對話框；一次最多往深一層（淺的要先說過）。
//   原本按聊心事才會有的「坦白做了壞事」也搬到約出去那晚。記的是第幾週／第幾月，不存 performance.now。
const HL_MSG_K = ['ask', 'rest', 'cheer'];
const hlHot = h => S.day - (h.lastHurt ?? -99) <= 1 || h.stress > 50 || h.mood < 40 || (S.bigDay != null && S.day - S.bigDay <= 1);
function heartMsg(h, k){
  if (offline || S.q || !HL_MSG_K.includes(k) || h.fighting || dk() - (h.hlMsgW ?? -99) < 2) return;
  if (!chance(hlHot(h) ? .5 : .15)) return;
  const L = Math.min(hlCap(h), 2) >= 2 && (h.heartD || 0) >= 1 && chance(.6) ? 2 : 1, P = HL_T[L].map((t, i) => i).filter(i => hlOk(h, HL_T[L][i])); if (!P.length) return;
  const ti = pick(P); h.hlMsgW = dk();
  ask('hlmsg', hlTxt(h, HL_T[L][ti].a), HL_ATT.slice(), { L, ti }, 1); }
QH.hlmsg = function(i, d){ const h = H(), T = (HL_T[d.L] || [])[d.ti]; if (!h || !T || i < 0) return;
  const lk = hlLike(h, i, d.L);
  adj('mood', lk > 0 ? 3 : lk < 0 ? 0 : 1); adj('stress', -(i === 0 ? 3 : 2) * (lk < 0 ? .3 : 1)); adj('trust', 1);
  say(hlTxt(h, T.b)); if (lk) say(hlTxt(h, pick(HL_RE[i][lk])));
  hlNote(h, { T, L:d.L }); h.heartD = Math.max(h.heartD || 0, d.L); h.heartN = (h.heartN || 0) + 1; };
function heartDate(h, k){
  if (offline || k === 'party' || S.q || $('hlbox') || (typeof DR !== 'undefined' && DR)) return;
  if ((h.vice || 0) >= 2 && h.trust >= 70 && !h.reform && !h.jailed) { startReform(h); TALKN++; try { say(pickS([`老闆……其實我最近一直在做不好的事。${{ debt:'我真的很缺錢', family:'家裡一直要錢', addict:'我戒不掉那個藥', betray:'我以為你不在乎我', burn:'我已經什麼都感覺不到了', astray:'我跟錯人了' }[h.cause] || ''}`, '我想重新開始，你會幫我嗎？'])); } finally { TALKN--; } return; }
  const cap = hlCap(h), d = h.heartD || 0; if (cap < 3 || d < 2 || dk() - (h.heartWk ?? -99) < 2) return;   // v21.49（開發者 12/12 選丙）：深的心裡話隔 2 週（原本 2 個月）
  h.heartWk = dk(); h.talked.heart = S.day;
  heartOpen(h, { L:d < cap ? d + 1 : ri(3, cap), loc:k === 'walk' ? { n:'廣場', ic:'村子' } : { n:'酒館', ic:'酒窖' }, re:`${h.name}放慢了動作，好像有話想說` }); }
   // v21.02：一載入就換（原本只在月初換，重新整理後到下個月前都是舊的聊心事）

// =====================================================================
// 2 記者採訪
// =====================================================================
// §名-4
function interviewTick(h){
  if (offline || S.q || !lifeOk(h) || h.act === 'mission') return;
  const rp = npc('reporter'); if (!rp || !rp.alive) return;
  const big = S.ivBig != null && S.day - S.ivBig <= 1;
  if (!big && S.day < (S.ivNext ?? 6)) return;
  S.ivNext = S.day + ri(4, 6); S.ivBig = null;
  const sc = S.day - (h.misDay ?? -99) <= 3, o = ['謙虛', '霸氣'].concat(sc ? ['哭著道歉'] : []);   // v22.46：「爆料對手」拿掉（H6 名-4：對手改背景，你不對他們出招）
  const QS = [['近況', '大家都很好奇你的近況！說兩句吧！'], ['新人', '對剛出道的冒險者，有什麼話想說？'],
    ['等級', `你現在 ${h.lv} 級了，下一個目標是什麼？`]].concat(h.zone >= 0 && ZONES[h.zone] ? [['區', `聽說你最近在${ZONES[h.zone].n}打得很順，有什麼祕訣？`]] : []).concat((h.bossKill || 0) > 0 ? [['魔王', '打倒魔王的時候，你心裡在想什麼？']] : []).concat(S.fame >= 300 ? [['名氣', '走在路上常被認出來吧？有什麼感覺？']] : []);
  const qq = QS.filter(x => x[0] !== S.ivLastQ), q0 = sc ? null : pick(qq.length ? qq : QS); if (q0) S.ivLastQ = q0[0];   // v20.99（12/8 試跑：每次都問一樣的）：問題照他最近的事換，不跟上次一樣
  ask('interview', `（《勇者週報》的${rp.name}來採訪：「${h.name}——${sc ? '關於最近的新聞，你有什麼話想說？！' : q0[1]}」你替${pron(h)}回答——）`, o, { sc, q:q0 && q0[0], v2:1 }, 1);
}
const IV_SAY = { '新人':['我自己也還在學。打不過就跑，這個最重要', '想變強，就來看我怎麼打'], '等級':['下一個目標……先把現在這區打穩吧', '下一個目標？當然是最上面那一個'], '區':['沒什麼祕訣，就是每天去', '那邊的怪看到我，都會先退一步'], '魔王':['在想……還好大家都平安', '在想：下一隻在哪裡'], '名氣':['有點不好意思。大家都對我很好', '被認出來是應該的'] };   // v20.99（12/8 開發者「寫一批」）：記者問什麼，他謙虛、霸氣的回答就對著那題講
QH.interview = function(i, d){
  const h = H(), rp = npc('reporter'), fr = rp && rp.aff >= 50 ? 2 : 1;
  if (i < 0) i = h.trait === 'hot' || dw(h, 'status') ? 1 : 0;
  if (d.v2 && i === 2) i = 3;   // v22.46：新的選項是 謙虛／霸氣／哭著道歉；舊存檔還掛著的舊題目選「爆料對手」就當沒說
  if (i === 0) { repAdd(3 * fr, '受訪很謙虛'); addFame(5 * fr); adj('mood', dw(h, 'status') || hx(h, 'X') > .7 ? -4 : 2); say((IV_SAY[d.q] || [])[0] || '我只是運氣好，大家都很照顧我'); }
  if (i === 1) { addFame(15 * fr); repAdd(-2, '受訪太囂張'); adj('stress', 5); if (chance(.3)) { const r = pick(S.rivals); r.hostile = (r.hostile || 0) + 1; ev('warn', '記仇', `${r.n}看了報導很不爽`); } say((IV_SAY[d.q] || [])[1] || '這一帶沒有人打得贏我'); }
  if (i === 3) { adj('trust', -5); addFame(10); ev('good', '道歉', `${h.name}在週報上哭著道歉，大家的氣消了一半`); }
  if (rp) affAdd(rp.id, 2);
};

// =====================================================================
// 1 代言喊價（名聲 100 以上）
// =====================================================================
// §名-5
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
// §I5
function newHorse(by, bond = 0){ return { since:S.day, name:pick(HORSE_NAMES), col:pick(HORSE_COLS), bond, by, born:S.day }; }
function horseSpd(h){ const b = h && h.horse ? h.horse.bond || 0 : 0; return b >= 100 ? 1.3 : b >= 50 ? 1.15 : 1; }
const horseOk = h => h && h.horse && !((h.horse.hurt || 0) > S.day);
function buyHorse(){}   // §I5 12/22：改成先挑顏色、取名字（horse.js hsGift）
function horseMonthly(h){
  const hs = h.horse; if (!hs) return;
  if (['hunt', 'mission'].includes(h.act) || h.leg) hs.bond = Math.min(100, (hs.bond || 0) + 3);
  if (hs.by === 'you') { S.gold -= HORSE_FEED; finAdd('other', -HORSE_FEED); }
  if (S.day - (hs.born ?? hs.since) >= 180) { ev('', '馬退休', `「${hs.name}」老了，回馬廄養老`); logLife(`陪了自己很多年的馬「${hs.name}」退休了`); S.oldHorses = (S.oldHorses || 0) + 1; S.oldH = { name:hs.name, coat:hs.coat, mane:hs.mane }; h.horse = null; }
}
function raceTick(h){
  if (offline || moNow() !== 4 || S.raceY === curY() || !lifeOk(h)) return;
  const ents = [h].filter(x => horseOk(x) && x.act !== 'mission' && !x.away && !x.bed);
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
    if (w === h) { addFame(20); S.gold += 500; finAdd('other', 500); adj('mood', 15); logLife(`和「${h.horse.name}」拿下賽馬大會冠軍`); }
    ents.filter(e => e.who && e.who !== w).forEach(() => adj('mood', -3)); }
  if (mode === 'full' && chance(.1)) { h.horse.hurt = S.day + 1; lines.push(`「${h.horse.name}」跑太猛受了傷，一個月不能騎`); }
  ev(win.me ? 'good' : '', '賽馬大會', `冠軍是${win.n}`);
  openPop(`${pSec('代表作', '名次')}${pList(res.map((e, k) => `<div class="prw">${k < 3 ? IC(['金牌', '銀牌', '銅牌'][k], 2) : `<b class="f16 mu">${k + 1}</b>`}<span class="f16${e.me ? ' cg' : ''}">${esc(e.n)}</span><span class="rsp"></span><small class="mu">${e.odds.toFixed(1)} 倍</small></div>`))}${lines.length ? pList(lines.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)) : ''}`, '賽馬大會', '馬', 1);
}

// =====================================================================
// 7 怪物圖鑑＋成就＋稱號
// =====================================================================
// §C5
function dexAdd(z, m){
  if (z == null || z < 0) return; const key = m === 'e' ? z + '_e' : m === 'b' ? 'b' + z : z + '_' + monIdx(m);
  const d = S.dex || (S.dex = {}); d[key] = (d[key] || 0) + 1;
}
const dexMastery = z => [0, 1, 2, 3].filter(i => ((S.dex || {})[z + '_' + i] || 0) >= 100).length;
const ACH = [
  { k:'elite', n:'第一次打倒精英怪', t:'精英獵人', c:() => Object.keys(S.dex || {}).some(k => k.endsWith('_e')), g:300 },
  { k:'champ', n:'武鬥大會冠軍', t:'武鬥王', c:() => (S.tHist || []).some(t => t.me), f:30 },
  { k:'safe', n:'一年沒有受傷', t:'不倒翁', c:(h, D) => D - (h.lastHurt ?? h.born) >= 12 && D - h.born >= 12, g:200 },
  { k:'forge', n:'鍛造到 +10', t:'神兵持有者', c:h => (h.wf || 0) >= 10, f:40 },
  { k:'rich', n:'事務所存款 10 萬', t:'大富翁', c:() => S.gold >= 100000, f:20 },
  { k:'gen3', n:'傳承到第三代', t:'傳承者', c:() => S.gen >= 3, g:1000 },
  { k:'sc3', n:'被爆料三次還活著', t:'打不死的蟑螂', c:() => (S.scN || 0) >= 3, g:100 },
  { k:'boss', n:'打倒骸骨魔王', t:'屠魔勇者', c:() => !!S.bossDone, f:50 },
  { k:'lv30', n:'升到 Lv30', t:'老練的勇者', c:h => h.lv >= 30, g:500 },
  { k:'fame1k', n:'事務所名聲 1,000', t:'名人', c:() => S.fame >= 1000, g:500 },
  { k:'rank', n:'事務所升到最高級', t:'傳說的經紀', c:() => rankOf() >= RANKS.length - 1, f:50 },
  { k:'wed', n:'結婚', t:'有家室的人', c:h => famRing(h), g:200 },
  { k:'kid', n:'有了孩子', t:'爸媽', c:h => !!h.child, g:200 },
  { k:'fr5', n:'交到 5 個朋友', t:'萬人迷', c:() => friendsN() >= 5, f:10 },
  { k:'dex0', n:'草原的怪各打 100 隻', t:'草原通', c:() => dexMastery(0) >= 4, g:200 },
  { k:'k1000', n:'打倒 1,000 隻魔物', t:'千人斬', c:h => (h.kills || 0) >= 1000, f:20 },
  { k:'house', n:'買了自己的房子', t:'有房一族', c:h => !!h.house, g:200 },
  { k:'trust', n:'信任到 100', t:'最好的搭檔', c:h => h.trust >= 99.5, f:10 },
  { k:'horse', n:'和馬的感情到 100', t:'人馬一體', c:h => !!(h.horse && h.horse.bond >= 100), f:15 },
];
// §名-6
function achTick(h, D = S.day){   // 月底結帳前算（sim.js finClose）；D＝算到第幾個月
  const got = S.ach || (S.ach = {});
  ACH.forEach(a => { if (got[a.k]) return; let ok = false; try { ok = a.c(h, D); } catch (e) {} if (!ok) return;
    got[a.k] = { d:D, who:h.name }; if (a.g) { S.gold += a.g; finEv(a.g, '成就獎金'); } if (a.f) addFame(a.f);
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
// §E4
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
  if (L.k === 'horse') { h.horse = newHorse('you', 30); h.horse.nn = 1; logLife('在拍賣會得到一匹名馬'); }
  if (L.k === 'relic') h.wpn = Math.min(3, h.wpn + 1);
  if (L.k === 'gold') { const g = Math.round(p * rand(1.1, 1.5)); S.gold += g; finAdd('other', g); A.log.push(`轉賣拿回 ${fmt(g)}`); }
  adj('mood', 6);
}
function aucEnd(){ aucStop(); const A = S.auc; S.auc = null; openPop(pList(A.log.map(t => `<div class="prw"><span class="f14">${esc(t)}</span></div>`)), '拍賣會結束', '寶物', 1); renderAll(); }

// =====================================================================
// 8 村子防衛戰（先做文字版）
// =====================================================================
const DEF_OPTS = ['全力準備（柵欄＋2 個傭兵，1,400 金）', '只蓋柵欄（800 金）', '不準備'];
// §D6-4 §名-2 這一週要去武鬥大會（正在問怎麼打：你出門也算；排好的那天：你在家才算）
const defTour = () => !offline && (!!S.tour && S.tour.y === curY() && (!!S.tour.wait || !S.agOut && S.tour.due === dk()) || !!S.tourShow && S.tourShow.day === dk());
// 等大會的怪物潮：每週早上看一次（sim.js dayStart；新的月份由 defenseTick 自己看）
function defWaitTick(h){ if (S.defWait == null || S.defWait === dk() || !lifeOk(h)) return; S.defWait = null; defenseTick(h); }
// §D6 §I4-7
function defenseTick(h){
  if (!lifeOk(h)) return; if (S.defAsk != null) { S.defAsk = null; defQDrop(); }   // §D6-5：上次問要不要接他，沒回答就換月了
  if (S.defNext == null) S.defNext = Math.max(S.day + ri(24, 36), 30);
  if (S.day === S.defNext - 1 && !S.defPrep) { S.defPrep = { m:0 }; ev('warn', '預兆', '村民說森林裡的魔物越來越多，下個月可能會有怪物潮'); if (!offline) ask('defPrep', '（怪物潮下個月就要來了，到時候他最好在村子裡。要怎麼準備？）', DEF_OPTS, {}, 1); }
  if (S.day >= S.defNext && !S.defPend && defTour()) { S.defWait = dk(); return; }   // §D6-4 §名-2：這一週要去武鬥大會，怪物潮下一週才來
  if (S.day >= S.defNext && !S.defPend && defCall(h)) return;   // §D6-5：出任務、在王都，問你要不要派人去接（defcall.js）
  if (S.day >= S.defNext && !S.defPend && h.campOut && h.act !== 'bed' && !(h.bedDays > 0) /* 在外面受傷、已經躺著的不問要不要去接（方絢 12/24） */ && !(typeof campCall === 'function' && campCall(h, '怪物潮來了'))) {   // v21.05（野-4）：派人叫他沒趕上 → 問你要不要花錢派人騎馬去接
    if (S.q && S.q.key === 'campFetch') return; const fee = campFee(h);
    if (!offline && S.gold >= fee) { ask('campFetch', `（怪物潮來了！${h.name}在${CELL_N[h.campZ][h.campC || 0]}紮營，走回來來不及。要花 ${fmt(fee)} 金派人騎快馬去接他嗎？）`, [`派人去接（${fmt(fee)} 金）`, '讓村子自己守'], { fee }, 1); return; }
    defenseRun(h); return; }
  if (S.day >= S.defNext && !S.defPend) { if (!defAway(h) && typeof defStart === 'function' && defStart('wave')) return; defenseRun(h); }   // v19.11：防衛戰在村口當場打；v21.04：他不能出戰就村子自己守
}
// v21.04（開發者 12/9 bug #70「勇者明明躺在診所，卻會出現勇者打贏了怪物群的通知」→ 依推薦甲）：住院、被關、出任務、不在村子＝不能出戰，怪物潮照樣來，靠柵欄、傭兵、村民和退休的前代勇者守
const defAway = h => busyAway(h) || h.bedDays > 0 /* 傷還沒好，今天要去躺 */ || !!h.jailed || h.act === 'mission' || !!h.campOut || (typeof cbFar === 'function' && cbOpen() && cbFar(h));   // §A2-5-1：人在王都
const defWhy = h => h.campOut && h.act !== 'bed' && !(h.bedDays > 0) ? '在野外紮營趕不回來' : h.jailed ? '被關著' : h.act === 'bed' ? '躺在' + bedAtN(h) : h.bedDays > 0 ? '還在養傷' : h.act === 'mission' ? '出任務不在村子' + defPoorT() : h.mission ? '手上的委託還沒做完' : h.act === 'dying' ? '傷得很重' : typeof cbFar === 'function' && cbOpen() && cbFar(h) ? '人在王都' + defPoorT() : '不在村子';
const defPoorT = () => DEF_POOR ? '（事務所的錢不夠派人去接他）' : '';   // §D6-5
QH.defPrep = function(i){ const P = S.defPrep || (S.defPrep = {});
  if (i === 0 && S.gold >= 1400) { S.gold -= 1400; finAdd('other', -1400); P.fence = 1; P.merc = 2; }
  else if (i === 1 && S.gold >= 800) { S.gold -= 800; finAdd('other', -800); P.fence = 1; } };
function defenseRun(h){
  const P = S.defPrep || {}; S.defPrep = null; S.defNext = S.day + ri(24, 36);
  const away = defAway(h), why = defWhy(h), str = defD(typeof caseTop === 'function' ? clamp(caseTop(), 0, 6) : topZ()) /* §D6-1：跟當場打（events10.js defStart）同一區，剛接班的新人離線也退到他應付得來的區 */ * rand(.8, 1.2) * (1 + curY() * .02) * (away && typeof elderHelp === 'function' ? elderHelp() : 1);
  let def = str * .55   /* 他不在＝村民自己擋 */ + (P.merc || 0) * str * .12;
  if (P.fence) def *= 1.2;
  const p = away ? 0 : defWin(P) * (.5 + .5 * clamp(h.hp || 1, 0, 1)), r = away ? def / Math.max(1, str) : chance(p) ? (chance(.5) ? 1.3 : .85) : 0;   // §D6-2：他在村裡（例如你不在的時候補算）照同一組目標勝率，有傷就低一點；贏的一半是大勝、一半是勉強守住
  dfEnd({ prep:P }, r >= .85);   // §D6-4：柵欄留到這週結束，沒守住就是破的
  if (r >= 1.3) { S.npcs.forEach(n => { if (n.alive && !['rival', 'rival2'].includes(n.role)) n.aff = clamp(n.aff + 3, 0, 100); }); addFame(40); repAdd(5, '守住了村子'); if (away) ev('good', '防衛戰', `怪物潮來了！${h.name}${why}，沒辦法出戰——${P.merc ? '傭兵和村民' : '村民'}守住了村子`); else { pfAdd(h, 15); ev('good', '防衛戰', `怪物潮來了！${h.name}大勝，全村都在歡呼`); logLife('帶頭擊退了怪物潮'); } }
  else if (r >= .85) { addFame(15); if (!away) pfAdd(h, 5); ev('good', '防衛戰', `${away ? `${h.name}${why}沒辦法出戰，` : ''}勉強守住了村子，${pick(['酒館', '雜貨店', '鐵匠鋪'])}被打壞，這個月不開`); }
  else { const loss = Math.max(defLoss(), Math.round(Math.max(0, S.gold) * .12)); S.gold -= loss; finEv(-loss, '沒守住村子的損失'); repAdd(-6, '沒守住村子'); addFame(-40);
    const vs = S.npcs.filter(x => x.alive && !x.dark && !['rival', 'rival2'].includes(x.role)), v = vs.length ? pick(vs) : null; if (v) { v.sick = dk() + ri(2, 4); news('warn', `${v.name}在怪物潮中受了傷`, true); }
    if (!away && chance(.4)) injure('light', '守村子時受傷');
    ev('bad', '防衛戰', `${away ? `${h.name}${why}沒辦法出戰，` : ''}沒擋住怪物潮，村子被破壞，重建花了 ${fmt(loss)} 金`); }
}

// =====================================================================
// 3-4 每月一張照片（相簿）
// =====================================================================
const ALB_KEY = 'gy_album';
let ALB = null;
// §I2-9
function albLoad(){ if (ALB) return ALB; try { ALB = JSON.parse(localStorage.getItem(ALB_KEY) || '[]'); } catch (e) { ALB = []; } return ALB; }
function albSave(){ try { localStorage.setItem(ALB_KEY, JSON.stringify(ALB)); } catch (e) { if (ALB.length > 60) { let n = Math.floor(ALB.length / 4); ALB = ALB.filter(p => p.kp || n-- <= 0);   /* §J4-6：前代的合照不先丟 */ try { localStorage.setItem(ALB_KEY, JSON.stringify(ALB)); } catch (e2) {} } } }
function snapNow(){
  // v19.95（開發者 12/6「相簿裡的照片很模糊」）：原本 120×68、JPEG 0.62，放到卡片和放大小卡上被拉大變糊 → 改 360×204、0.82，縮小時平滑取樣（不會鋸齒）
  try { const W = 360, Hh = 204, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    const sh = cv.width * Hh / W, sy = Math.max(0, (cv.height - sh) / 2); x.drawImage(cv, 0, sy, cv.width, sh, 0, 0, W, Hh); return c.toDataURL('image/jpeg', .82); } catch (e) { return null; }
}
function shotTry(txt, score, again){
  if (offline || !S || !H()) return; const m = S.mShot;
  if (m && m.day === S.day && m.score >= score) return;
  if (V.look && !offline) { if ((score || 0) < 3 || again) return; vlkBack(); cam.snap = 1; scnFade(); const d1 = S.day, h1 = S.hero; setTimeout(() => { if (S && S.day === d1 && S.hero === h1) shotTry(txt, score, 1); }, 700); return; }   // v21.60：鏡頭在看別的地方——小事不拍；大事先回到他身上再拍，照片裡才有他
  if (typeof FL !== 'undefined' && performance.now() - (FL.shutAt || -1e4) < 60) { const d0 = S.day, h0 = S.hero; setTimeout(() => { if (S && S.day === d0 && S.hero === h0) shotTry(txt, score, again); }, 160); return; }   // 剛好閉著眼：等他張開再拍
  const img = snapNow(); if (!img) return; const h = H(), z = h.zone >= 0 && ZONES[h.zone] ? ZONES[h.zone].n : '村子'; S.mShot = { day:S.day, score, txt:String(txt).slice(0, 40), img, z };   // v19.94：多記在哪（相簿放大小卡用）
}
function albMonth(h){   // 月初：把上個月的照片收進相簿
  const m = S.mShot; S.mShot = null; if (!m || !m.img || m.day !== S.day - 1 || (m.score || 0) < 3) return;   // v19.96（開發者 12/6「相簿只放重要的事情」）：只收大事（晉升、魔王、精英怪、武鬥大會、結婚、求婚、噩耗、重傷、防衛戰、賽馬大會、成就），日常和小事不收
  albLoad().push({ g:h.gen || S.gen, d:m.day, age:Math.floor(h.age), t:m.txt, img:m.img, nm:h.name, z:m.z, sc:m.score }); albSave();
}
function albumView(h){
  const xs = albLoad().filter(p => p.g === (h.gen || S.gen)).slice().reverse();
  if (!xs.length) return '<div class="pb ofc f14 mu">還沒有照片。每個月會留下一張最有代表性的畫面（離線的月份沒有）。</div>';
  return `<div class="albg">${xs.map(p => `<div class="pb ns albc"><img src="${p.img}" alt=""><b class="f14">${ym(p.d)}</b><small class="f14">${esc(p.t)}</small></div>`).join('')}</div>`;
}
function albumStrip(h){
  const xs = albLoad().filter(p => p.g === (h.gen || S.gen)); if (!xs.length) return '';
  const n = Math.min(8, xs.length), pk = Array.from({ length:n }, (_, i) => xs[Math.floor(i * (xs.length - 1) / Math.max(1, n - 1))]);
  return `<div class="esec"><span>一生的相簿</span></div><div class="albs">${pk.map(p => `<img src="${p.img}" alt="${esc(p.t)}" title="${esc(p.t)}">`).join('')}</div>`;
}
// v17.104：「歷代」看前代的相簿（每張前代卡片下面一顆按鈕，點開／收起）
let WALL_ALB = null;
const wallPics = w => albLoad().filter(p => (p.g === w.gen && (!p.nm || p.nm === w.name)) || p.g2 === w.gen);   // g2：前代回來坐坐的合照，兩代都看得到（§J4-6）
function wallAlbum(w){
  const xs = wallPics(w), key = w.gen + '|' + w.name; if (!xs.length) return '';
  const on = WALL_ALB === key;
  return `<button class="pb ns walb${on ? ' on' : ''}" data-alg="${esc(key)}">${IC('生平', 1)}<b class="f14">${on ? '收起相簿' : `看相簿（${xs.length} 張）`}</b></button>` +
    (on ? `<div class="albg walg">${xs.slice().reverse().map(p => `<div class="pb ns albc"><img src="${p.img}" alt=""><b class="f14">${ym(p.d)}</b><small class="f14">${esc(p.t)}</small></div>`).join('')}</div>` : '');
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
  try { defenseTick(h); } catch (e) { console.error(e); }
  if (offline) return;
  // v19.0：選秀取消
  try { raceTick(h); } catch (e) { console.error(e); }
  try { auctionTick(h); } catch (e) { console.error(e); }
  try { interviewTick(h); } catch (e) { console.error(e); }
}
// 前一晚說好的「明天早餐吃好一點」：隔天坐下吃早餐那刻才吃到（心情、體力這時才加）；那天沒在家吃（出遠門、躺著），錢照付、好處照給，不講那句　§I2-3
function bfGoodTick(h, hr){ const g = h.bfGood; if (!g) return;
  if (dk() > g.d || (dk() === g.d && hr >= MEAL_T.bf[1])) { h.bfGood = null; adj('mood', g.m); adj('sta', 3); return; }
  if (dk() === g.d && typeof routineNow === 'function' && routineNow(h) === 'bf') { h.bfGood = null; h.bfGoodDay = dk(); adj('mood', g.m); adj('sta', 3); if (!S.q) say(pickS(['今天的早餐多一顆蛋！', '牛奶是熱的、麵包是剛烤的！', '好吃的早餐，一整天都有力氣'])); } }
function lifeHour(h, hr){   // main.js simulate 每一刻呼叫（只在線上）
  if (!lifeOk(h)) return;
  bfGoodTick(h, hr);
  const D = S.dq;
  if (D && D.day === dk() && !D.done && D.when === 'am' && hr >= 7 && hr < 9 && tripBack()) D.late = 1;   // §I2-5c：從老家走回來的路上先不問，說完話再問（最晚 11 點，那時不問早餐）
  if (D && D.day === dk() && !D.done && D.when === 'am' && hr >= 7 && hr < (D.late ? 11 : 9) && !S.q && !tripBack()) { D.done = 1; if (!(h.mission && h.mission.stay)) dqAsk(h, 'am'); }   // v21.91：住在獵人小屋的早上，不問早餐、小孩發燒這些在村子才有的事
  if (h.halfDay === dk() && h.act === 'hunt' && hr >= 12.5) { h.halfDay = null; goHome(); say(pickS(['半天到了，回去囉', '今天就到這裡'])); }
  if (h.lateStart === dk() && h.act === 'hunt' && hr < 12 && heroMap(h) !== 'vil' && !atPost(h)) { h.lateStart = null; h.tx = GX; h.ty = GY; }
  if (hr >= 18 && hr < 18.2 && (!S.mShot || S.mShot.day !== S.day)) shotTry(pick(DAILY_SHOT), 0);
}
function lifeLzHook(h){   // map.js lzTick：要開始休閒前。回 true＝先問一個問題
  const D = S.dq;
  if (D && D.day === dk() && !D.done && D.when === 'pm' && !S.q) { if (hourOf() < 19 && !lzBoss(h) /* 你約了他就不等 */ && ((typeof popBusy === 'function' && popBusy()) || document.querySelector('#mission.on'))) return true;   /* 一次一件：剛跳過卡片、剛答完別的，隔 6 秒再問 */ D.done = 1; if (dqAsk(h, 'pm')) return true; }
  return false;
}
function lzForce(h){ const w = h.lzWant; if (!w || w.day !== dk()) return null; h.lzWant = null; const o = { k:w.k, id:w.id || null, nm:w.nm || '' }; if (w.with) o.with = 1; if (w.hs != null) o.hs = w.hs; if (w.vs) o.vs = w.vs; if (w.asked) o.asked = 1; if (w.bye) o.bye = 1; if (w.talk) o.talk = 1; if (w.paid) o.paid = 1; if (w.treat) o.treat = w.treat; if (w.own) o.own = 1; if (w.party) o.party = 1; return o; }
function lifeEv(kind, tag, text){   // sim.js ev 呼叫：相簿、記者
  if (!S || !H()) return;
  if (['晉升', '魔王', '武鬥大會', '精英怪', '新秀挑戰', '防衛戰', '賽馬大會'].includes(tag) || /冠軍|打倒/.test(text)) S.ivBig = S.bigDay = S.day;   // bigDay：慶功宴（v17.103）
  if (kind === 'bad') H().badDay = S.day;   // v17.103：拍拍肩看時機
  if (tag === '成就' && (pipIn() || (typeof isAsleep === 'function' && isAsleep()) || heroHidden(H()))) return;   // v21.38（錯 W）：成就是月初才結算的，那時他多半在家睡覺；畫面上不是他在現場就不拍，免得月結卡的照片跟那句話對不上
  if (kind === 'good' || kind === 'bad') shotTry(text.replace(/[「」]/g, ''), ['晉升', '魔王', '精英怪', '武鬥大會', '結婚', '求婚', '噩耗', '重傷', '防衛戰', '賽馬大會', '成就'].includes(tag) ? 3 : 1);
}
function lifeBind(B){   // ui.js renderSheet 結尾：相簿、成就的按鈕
  B.querySelectorAll('[data-ttl]').forEach(b => b.onclick = () => { const h = H(); h.title = h.title === b.dataset.ttl ? null : b.dataset.ttl; toast(h.title ? `戴上稱號「${h.title}」` : '拿下稱號'); renderSheet(); });
}
function horseLine(h){
  const hs = h.horse; if (!hs) return '';
  return `<div class="pb ofc"><div class="ofr"${TIPA('馬', '馬', '感情 50 以上跑比較快，100 最快；每個月騎就會增加')}>${typeof hsImg === 'function' ? hsImg(hsFix(hs), 1.5) : IC('馬', 2)}<b class="f16">「${esc(hs.name)}」</b><span class="f14 mu">${hs.col}色${hs.by === 'you' ? '・你送的' : ''}</span><span class="rsp"></span>${IC('心情', 1)}<b class="f16">${Math.round(hs.bond || 0)}</b></div></div>`;
}

// =====================================================================
// v17.103 交情解鎖（互動選單「交情」頁 8 種）
// 看「現在的」信任：50／70／85，掉下來就鎖回去；鎖住只顯示鎖頭、不寫條件；效果都看時機、不提示。
// 道歉：責備、叫太多次、硬叫他去結果受重傷之後 1 個月內；求婚撮合：有戀人、未婚、信任 70。
// =====================================================================
Object.assign(TALK_CD, { pat:1, walk:2, party:6, home:12, future:12, entrust:0, sorry:1, match:3 });
const BOND = [   // v21.02（I2-互 ②）：拍拍肩併進鼓勵、聊未來併進聊心事、道歉搬到日常；交情頁前面另有 TALK 的請喝一杯、一起吃飯、送禮物、聊心事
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
      repAdd(1, '慶功宴');
      ev('good', '慶功宴', `你在酒館替${h.name}辦了慶功宴${ppl.length ? `，${ppl.slice(0, 3).map(n => n.name).join('、')}${ppl.length > 3 ? '等人' : ''}都來了` : ''}`);
      say(S.feteWk === dk() ? intro ? '我不太習慣這種場合……但是很開心' : '這是我這輩子最熱鬧的一晚' /* 剛剛在酒館門口演過了：乾杯、道謝已經講過 */ : intro ? pickS(['……人好多，不過謝謝你', '我不太習慣這種場合……但是很開心']) : pickS(['乾杯！今天不醉不歸！', '這是我這輩子最熱鬧的一晚', '謝謝大家！謝謝老闆！'])); } },
  { k:'home', get n(){ return `陪${pron(H())}回老家`; }, need:70, cost:200, pix:'休息', me:'這個月我陪你回老家一趟吧', f(h){
      sys(`你陪${h.name}回老家，這個月都不在村子裡`);
      h.visit = 2; setAct('visit'); h.alpha = 0;
      h.visitMe = S.day; } },   // 聊天、信任、心情等到了老家那天晚上才算（visTalkDo）
  { k:'entrust', n:'託付', need:85, pix:'信任', me:'事務所的未來，就交給你了', once:1, f(h){
      h.entrust = 1; adj('trust', 5); adj('mood', 6);
      ev('good', '託付', `你把事務所的未來託付給${h.name}`); logLife('被你託付了事務所的未來');
      say(pickS(['……我不會讓你失望的', '交給我吧。不過以後我也會有自己的想法喔', '這句話，我會一直記得'])); } },
  { k:'match', n:'求婚撮合', need:70, cost:500, pix:'戀人', me:'戒指我幫你準備好了，去跟對方求婚吧', f(h){
      const n = npc(h.partner); if (!n || !n.alive) return;
      if (chance(Math.min(1, (n.aff >= 75 ? 1 : .6) + .3))) { adj('trust', 5); say(`謝謝老闆……我去了！`); wedding(n); }
      else { adj('mood', -10); whyAdd('reject', 14, '求婚'); affAdd(n.id, -5); ev('warn', '求婚', `${n.name}說還沒準備好，拒絕了${h.name}的求婚`); say('……戒指先收著吧'); } } },
];
// §I8
function bondDesire(h, why){ return false; }   // v19.34（B4-3）：在乎的事改成只在許心願、聊心事露出
// §I2-7-1 一直道歉會失效（方絢 12/22「可以，但一直道歉也會失效」，事件順序表 專案資料夾 狀態頁心情原因/道歉會失效_事件順序表.md）
// h.sorN＝道歉幾次了、h.sorW＝上次惹他是第幾週：第 1 次照舊、第 2 次補一半、第 3 次起他不原諒；連續 8 週沒再惹他就重新算
const SORRY_NO = 3, SORRY_WK = 8;
const SORRY_SAY = {
  half:['好，這次我聽。可是下次，我可能就不想聽了', '……你上次也這樣說。好吧，再信你一次', '我不想一直聽對不起，我想看你真的改'],
  no:['不用說了。你每次都這樣', '對不起聽多了，就沒有感覺了', '這次我不原諒你。你先做給我看'],
  ok:['你最近真的有改。之前的事，我不氣了', '好久沒聽你說對不起了。這樣很好'],
};
const sorryNo = h => (h.sorN || 0) >= SORRY_NO, sorryMul = h => [1, .5, 0][Math.min(h.sorN || 0, 2)];
function sorryCount(h){ if (h.sorW == null) h.sorW = dk(); return h.sorN = (h.sorN || 0) + 1; }
// 大事 11 當面說對不起：也算一次，但最多算到第 2 次（第 3 次留給傳訊息，一定聽得到他說不原諒）；只收掉約定那一份（h.sorry.p），別件事還能道歉
function sorryFace(h){ if (sorryNo(h)) return; if ((h.sorN || 0) < SORRY_NO - 1) sorryCount(h); whyDrop('prom');
  if (h.sorry && h.sorry.p) { h.sorry.t -= h.sorry.p; h.sorry.p = 0; if (h.sorry.t < .05) h.sorry = null; } }
function sorryHit(h){ h.sorW = dk(); h.sorOk = null; }   // 又惹他了：8 週重新數
function sorryTick(h){ if (!h.sorN || dk() - (h.sorW ?? dk()) < SORRY_WK) return;   // 每週看一次（dayEnd）
  if (sorryNo(h) && !offline) h.sorOk = dk(); h.sorN = 0; }   // 離線時滿 8 週：直接恢復，不補說
// 氣消了那一句：等他在村子裡、你看得到他的時候才說；兩週都沒機會就不說了
setInterval(() => { try { const h = S && H(); if (!h || h.sorOk == null) return; if (dk() - h.sorOk > 2) { h.sorOk = null; return; }
  if (S.paused || S.q || S.bq || DR || (typeof uiBusy === 'function' && uiBusy()) || popBusy() || hourOf() < 8 || hourOf() >= 21 || isAsleep() || !meetCan() || bqCover() || Math.abs(V.x - cam.x) > 180 / cam.z) return;
  h.sorOk = null; TALKN++; try { say(pickS(SORRY_SAY.ok)); } finally { TALKN--; } } catch (e) {} }, 1500);
function sorryMark(h, t, prom){ if (h) sorryHit(h); if (!h || !(t > 0)) return; const o = h.sorry && S.day - h.sorry.d <= 1 ? h.sorry : { t:0 }; h.sorry = { d:S.day, t:Math.round((o.t + t) * 10) / 10, p:(o.p || 0) + (prom ? t : 0) }; }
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
  if (b.st) { const s = b.st(h, b); if (s) return s; }   // 看戲：到王都才能去（capnew.js）
  if (!bondOpen(h, b)) return { off:1, lock:1 };
  if (['gone', 'private', 'dying', 'visit'].includes(h.act) || noReach(h)) return { off:1, t:pron(h) + '不在' };
  if (h.act === 'mission' && !mHome(h)) return { off:1, t:'出門在外' };
  if (S.agOut) return { off:1, t:'你出門了' };
  if (b.k === 'home' && !famFar(h)) return { off:1, t:famGone(famOf(h).mom) && famGone(famOf(h).dad) ? '他家就在村裡' : famTxt('爸媽就在村裡', famOf(h)) };   // §B7
  if (b.k === 'home' && h.visit > 0) return { off:1, t:'他要出門了' };   // v21.57：說好要去看孩子
  if (b.k === 'home' && (famHold(h) || famQuiet(h))) return { off:1, t:h.famNo ? '在等家裡的信' : '先讓他靜一靜' };   // §I2-5b
  if (b.once && h[b.k]) return { off:1, t:'已經託付' };
  if (b.k === 'sorry' && !(h.sorry && S.day - h.sorry.d <= 1)) return { off:1, t:'現在不用' };
  if (b.k === 'party' && !(S.bigDay != null && S.day - S.bigDay <= 1)) return { off:1, t:'沒有大事' };
  if (b.k === 'home' && (h.act === 'mission' || h.bedDays > 0 || h.jailed || !['idle', 'rest', 'home', 'train', 'hunt'].includes(h.act))) return { off:1, t:'走不開' };
  if (b.k === 'match') { const n = h.partner && npc(h.partner); if (h.married) return { off:1, t:'已經結婚' }; if (h.wedGo || h.wedOn) return { off:1, t:'正在準備婚禮' }; if (n && !wedOld(h)) return { off:1, t:`在一起滿 ${WED_M} 個月再說` }; if (famNoLove(h)) return { off:1, t:`他還想著${famWid(h).n || '另一半'}` }; if (!n || !n.alive) return { off:1, t:'沒有戀人' }; }
  if (typeof dateState === 'function') { const ds = dateState(h, b.k); if (ds) return ds; }
  const l = talkLeft(h, b.k); if (l) return { off:1, t:`再 ${l} 個月`, cd:1 };
  if (b.cost && S.gold < b.cost) return { off:1, t:'錢不夠', red:1 };
  if (typeof meetNo === 'function' && meetNo(h)) return { t:h.sta < 20 ? '他太累了' : '他心情不好', later:1 };
  return { t:b.cost ? `${b.cost}` : '免費', weak:talkMul(h, b.k) < .75 };
}
function bondCells(h){
  const seen = h.bondSeen || [];
  return BOND.map((b, i) => { if (b.hide && b.hide()) return ''; const st = bondState(h, b);
    if (st.lock) return `<button class="pb tc2 gy tlk" data-bi="${i}" aria-label="還沒解鎖" aria-disabled="true">${IC('鎖', 2, 1)}</button>`;
    const nw = (b.need || b.k === 'play') && !seen.includes(b.k) ? '<span class="tg">新</span>' : st.weak ? '<span class="tg">減弱</span>' : '';
    return `<button class="pb tc2${st.off ? ' gy' : ''}${st.red || st.cd || st.later ? ' red' : ''}" data-bi="${i}" ${st.off ? 'aria-disabled="true"' : ''}>${nw}${IC(b.pix, 2, st.off)}<b>${b.n}</b><i>${st.cd ? IC('時間', 1) : b.cost && !st.off ? IC('金幣', 1) : ''}${st.t}</i></button>`; }).join('');
}
const bondNew = h => BOND.some(b => (b.need || b.k === 'play') && !(b.hide && b.hide()) && bondOpen(h, b) && !(h.bondSeen || []).includes(b.k));
function bondSeen(h){ h.bondSeen = h.bondSeen || []; BOND.forEach(b => { if (!(b.hide && b.hide()) && bondOpen(h, b) && !h.bondSeen.includes(b.k)) h.bondSeen.push(b.k); }); }
function bondDo(i){
  const h = H(), B0 = BOND[i], st = bondState(h, B0); if (st.off) { toast(st.lock ? '還沒解鎖' : st.t); return; }
  if (st.later) { meetLater(h, B0.n); return; }
  if (B0.go) { B0.go(h, B0); return; }
  if (typeof DATE_K !== 'undefined' && DATE_K.includes(B0.k)) { dateMake(h, B0.k, 'b', B0.me); return; }   // v21.39：約好當晚去
  if (B0.cd !== 0) h.talked[B0.k] = S.day;
  addMsg('me', B0.me); bondFire(h, B0);
}
// §I2-5c 你陪他回老家：到了老家、吃過晚飯聊完天（晚上 9 點半），才寫「聊了一整晚」、才加信任和心情。h.visTalk＝還沒聊（st 1＝他那晚已經到了）
function visTalkDo(h){ const T = h.visTalk; if (!T) return; delete h.visTalk; const b = { mood:h.mood, trust:h.trust, stress:h.stress, lv:h.lv, exp:h.exp };
  adj('trust', 10); adj('mood', 12); adj('stress', -20);
  revealOne(h, '在老家的飯桌上聊了一整晚');
  if ((h.parentsYield || 0) > 0 && chance(.5)) { h.parentsYield--; ev('good', '心結', famTxt(`${h.name}和爸媽把話說開了，以前的心結好像解開了一些`)); logLife(famTxt('和爸媽把心結說開了')); }
  if (!offline && h.act === 'visit' && !famMomGone(h)) say(pickS(['我媽一直叫你多吃一點', '好久沒睡在自己小時候的房間了', '謝謝你陪我回來']));
  talkResult(h, 'home', b, T.bm, T.tmul, T.tm); }
function visTalkTick(h, hr){ const T = h.visTalk; if (T && h.act !== 'visit' && !(typeof TRIP !== 'undefined' && TRIP)) { delete h.visTalk; return; }   /* 半路被別的事叫走，沒去成就不算 */ if (!T || offline || S.q || h.act !== 'visit' || (typeof TRIP !== 'undefined' && TRIP)) return;
  if (hr >= 18 && hr < 21.2) T.st = 1; if (T.st && hr >= 21.5 && hr < 23.9) visTalkDo(h); }
{ const s0 = staTick; staTick = function(h, hr){ try { visTalkTick(h, hr); } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
// 還沒聊到就要回來了（離線、出發太晚）：上車回來前補算
{ const v0 = visitReturn; visitReturn = function(){ const h = H(); try { if (h && h.visTalk && h.act === 'visit') visTalkDo(h); } catch (e) { console.error(e); } return v0.apply(this, arguments); }; }
function bondFire(h, B0, late){ if (h.st) h.st.cared++; if (['home', 'play'].includes(B0.k)) soloZero(h);   /* §I2-3g：陪他回老家、看戲也算陪過 */
  if (B0.cost) { S.gold -= B0.cost; finAdd(B0.k === 'party' || B0.k === 'play' ? 'treat' : 'other', -B0.cost); }   // v22.88（Duet 薪酬試玩：月結「其他」看不出是什麼）
  const tm = bondTiming(h, B0.k), tmul = tm === 'good' ? 2 : tm === 'bad' ? .5 : 1, bm = talkMul(h, B0.k), b = { mood:h.mood, trust:h.trust, stress:h.stress, lv:h.lv, exp:h.exp };
  if (B0.k === 'home') { h.visTalk = { st:0, bm, tmul, tm }; B0.f(h, tm); renderAll(); return; }   // §I2-5c（方絢 12/23「修」）：剛出門先不算，到老家那晚聊完才算
  B0.f(h, tm);
  talkResult(h, B0.k, b, bm, tmul, tm);
}

// v17.107：開場「我們先從草原開始，可以嗎？」答完就當天出發（原本沒接後續，第一天整天在村子裡晃）
QH.hello = function(i){
  const h = H(); if (!h) return;
  if (i === 0) adj('mood', 3); else if (i === 2) { adj('mood', -3); adj('trust', -1); }
  if (h.act === 'idle' && hourOf() < 12 && h.bedDays <= 0) { startHunt(0); say(i === 2 ? pickS(['……好啦，我這就去', '知道了，馬上出發']) : typeof t1On === 'function' && t1On() ? pickS(['好，那我先去草原看看', '知道了，草原對吧']) /* v22.66：第一天不講「去上班了，有事等我回來」，教學正叫你點他 */ : voLine('go', { z:'草原' })); }
};

// ================= v18：一開始選勇者（11/29 定案：四種職業各一位，都是最基本數值、沒有天賦，不給換一批；草圖 design/ui/草圖_選勇者.png） =================　§J2 §B1
// v22.53（試跑三職業、開發者 12/17）：選勇者頁多寫一行 Lv1 招式、要不要魔力（新手看到他買魔力藥水會以為亂花錢）
// v22.55（開發者 12/17「介紹太多太雜 要習慣用問號」，草圖 專案資料夾 選勇者問號/）：上面只留一句＋問號；招式、轉職、戰力的說明收進問號，點了才看
// v22.70（開發者 12/18「四個人要依據性格講一句話，讓經紀人簽下他」）：照主要個性挑一句自我推銷，開新遊戲時抽好，換頁籤不會變
const PICK_SAY = {
  brave:['打不過的怪我也敢上，簽我不會無聊。', '別人往後退的時候，我還站在前面。', '怕？那是什麼，能吃嗎？'],
  careful:['我很少受傷，醫藥費可以幫你省下來。', '我會先看清楚再出手，不讓你擔心。', '藥水我會省著喝，但該喝的時候一定喝。'],
  hot:['給我一個機會，我會越打越強！', '簽我！我現在就想出門打一場！', '只要你相信我，我什麼都拚給你看！'],
  calm:['我不慌，也不亂來。交給我就好。', '不管碰到什麼，我都會照計畫走。', '吵吵鬧鬧的不適合我，穩穩賺錢比較好。'],
  curious:['沒去過的地方，我都想第一個去看。', '想快點開新的地方？找我最快。', '每一層長什麼樣子，我都好想知道。'],
  loyal:['你說去哪裡，我就去哪裡。', '簽了我，我就跟定你了。', '我不會丟下你，也不會丟下工作。'],
  proud:['我要當最強的勇者，你幫我排好就行。', '精英怪？比賽？交給我，我不會輸。', '簽我，你的事務所很快就會出名。'],
  rash:['快點簽，我等不及要出門了！', '想太多會變慢，我都是直接上。', '別讓我等太久，怪都要被別人打光了。'],
  timid:['我、我會怕……可是你在的話，我敢去。', '你會看著我吧？那、那我試試看。', '我很會跑……我是說，我很少受傷。'],
  cheery:['輸了也沒關係，明天再來就好！', '跟我一起工作，每天都很好玩喔！', '別擔心，事情總會變好的！'],
};
const PICK_INFO = { warrior:['血量、防禦', '攻速'], archer:['攻速、連擊', '防禦'], mage:['攻擊、爆擊', '血量'], thief:['閃避、打怪多拿錢', '攻擊略低'] };
function startPick(){
  const used = new Set(), cs = ['warrior', 'archer', 'mage', 'thief'].map(k => { let c, n = 0; do { c = newHero({ cls:k }); } while (used.has(c.name) && n++ < 20); used.add(c.name); c.perks = []; c.pickSay = pick((PICK_SAY[c.trait] || PICK_SAY.calm).filter(t => !(['archer', 'mage'].includes(k) && /站在前面/.test(t))));   /* v22.84（Duet 五局第 3 局：弓箭手說「我還站在前面」）：弓手、法師不抽站前面那句 */ return c; });
  S.pick = cs; S.pickI = 0; pickView();
}
// v22.70（開發者 12/18「改的跟經紀人頁差不多」）：跟「你是誰」頁同一種排法：上面固定一格看這位，下面四個頁籤一次看一位，最下面「就是他」
function pickView(dir){ const cs = S.pick; if (!cs) return; const N = cs.length, i = S.pickI || 0, c = cs[i], f = PICK_INFO[c.cls], k = (SKILL[c.cls] || [])[0], br = BRANCHES_OF(c.cls).map(k => BRANCH[k].n[0]);
  // v22.70（開發者 12/18「像選秀一樣左右滑挑人」→「像是站在路上，勇者走秀走進來」）：上面一條村子的路（公會在後面），換人時這位走出去、下一位從另一邊走進來，走到中間轉向你才冒那句話；‹ ›、左右滑、圓點換人
  const an = dir ? (dir > 0 ? ' pkin-r' : ' pkin-l') : '';
  const sy = $('end').classList.contains('on') ? $('end').scrollTop : 0;
  $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>選一位勇者</b><small>公會介紹的新人</small></div>
    <div class="ebd agmk">
      <div class="pkst">
        <div class="pkroad"><canvas id="pkStage" width="128" height="84"></canvas><div class="pksay" id="pkSay">${esc(c.pickSay || '')}</div>
          <button class="pb pkar l" data-pa="-1">‹</button><button class="pb pkar r" data-pa="1">›</button></div>
      </div>
      <div class="pkwho${an}"><div class="enm"><b class="f22">${esc(c.name)}</b><span class="pb ns etag p">${CLS[c.cls].n}</span></div>
        <!-- v22.70（開發者 12/18「不要顯示戰力」）：四位都是 Lv1，只差在職業，選勇者頁不寫戰力 -->
        <div class="etr">${[c.trait, c.trait2].filter(Boolean).map(t => `<span class="num s"${TIPA('個性', TRAITS[t].n, TRAITS[t].d)}>${IC('個性', 2)}<b>${TRAITS[t].n}</b></span>`).join('')}</div></div>
      <div class="pkdots">${cs.map((h, j) => `<button class="${j === i ? 'on' : ''}" data-pv="${j}" aria-label="${CLS[h.cls].n}"></button>`).join('')}</div>
      <div class="pb agbx pkbx${an}">
        <div class="f16"><b class="cg">強項</b> ${f[0]}</div><div class="f16"><b class="cr">弱項</b> ${f[1]}</div>
        ${k ? `<div class="f16 pkq"${TIPA('問號', '招式：' + k[0], k[1])}><b class="co">招式</b> ${k[0]}${IC('問號', 2)}</div>` : ''}
        <div class="f16 pkq"${TIPA('問號', '轉職分支', '練到 15 級，可以從這幾條挑一條，換成更強的職業：' + br.join('／'))}><b class="mu">轉職分支</b>${IC('問號', 2)}</div></div>
      <div class="f14 mu epq">左右滑看四位新人。都是 Lv1，選了就不能換。<span class="eqm"${TIPA('問號', '怎麼選', '大家都是 Lv1、木製武器、布衣，差在職業擅長的不一樣。點有問號、有圖示的字可以看說明。不知道選誰的話，戰士血多、最不容易倒，適合第一次玩。')}>${IC('問號', 2)}</span></div>
      <button class="pb tgo" data-pk="${i}">就是他，簽下${esc(c.name)}</button>
    </div>`;
  $('end').classList.add('on', 'full'); $('end').scrollTop = sy;   // v20.76（檢查清單 A3「選勇者畫面要滿版」）
  pkWalk(dir, cs, i);
  { const eh = $('end').querySelector('.eh'), st = $('end').querySelector('.pkst'), z = parseFloat(getComputedStyle(st).zoom) || 1; if (eh && st) st.style.top = (eh.getBoundingClientRect().height / z) + 'px'; }
  const go = d => { S.pickI = (i + d + N) % N; pickView(d); };
  $('end').querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { const j = +b.dataset.pv; if (j !== i) { S.pickI = j; pickView(j > i ? 1 : -1); } });
  $('end').querySelectorAll('[data-pa]').forEach(b => b.onclick = () => go(+b.dataset.pa));
  // 左右滑換人：橫的滑超過 40px、而且比直的多才算，不擋住上下捲
  { const bd = $('end').querySelector('.ebd'); let x0 = null, y0 = 0;
    bd.addEventListener('touchstart', e => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; }, { passive:true });
    bd.addEventListener('touchend', e => { if (x0 == null) return; const p = e.changedTouches[0], dx = p.clientX - x0, dy = p.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); }, { passive:true }); }
  $('end').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => pkSign(+b.dataset.pk));
}
// v22.70（開發者 12/18「簽訂之後就往右走，然後畫面一暗，載入遊戲畫面，出現在村莊的最左邊，開始新手教學」）：
// 按「就是他」→ 泡泡收起來、他往右走出舞台（0.9 秒）→ 整個畫面淡成黑的（0.45 秒）→ 進遊戲，他站在村子大街最左邊 → 黑幕淡掉（0.6 秒），他自己往前走、開始新手教學
function pkSign(i){ if (!PKW || PKW.sign) return; PKW.sign = performance.now();
  $('end').querySelectorAll('button').forEach(b => b.disabled = true); const s = $('pkSay'); if (s) s.classList.remove('on');
  const fd = document.createElement('div'); fd.id = 'pkFade'; document.body.appendChild(fd);
  setTimeout(() => { fd.classList.add('on');
    setTimeout(() => { PKW = null; pickHero(i);
      try { V.x = 24; V.t = 0; V.st = null; V.y = V_WALK; V.left = false; V.inside = null; V.pk = null; V.p = 0; V.fa = 1; V.wander = null; V.exiting = 0; } catch (e) {}   // 出現在村子大街最左邊（裁縫店左邊），自己往前走
      setTimeout(() => { fd.classList.remove('on'); setTimeout(() => fd.remove(), 650); }, 150); }, 470); }, 900); }
// 選勇者頁的「走秀」：128×84 的小舞台，天空、草邊、一條土路；他走到中間站好，那句話冒在他頭上；他放大 2 倍走（走路 4 格動畫、臉朝走的方向），走到中間停下來正面站
let PKW = null;
function pkWalk(dir, cs, i){ const cv = $('pkStage'); if (!cv) return; const now = performance.now(), prev = PKW && PKW.cs === cs ? PKW.i : null;
  PKW = { cs, i, dir:dir || 1, t0:now, prev:dir ? prev : null };
  const say = $('pkSay'); if (say) { say.classList.remove('on'); }
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const W = 128, MID = 64, FOOT = 77, IN = 1100, OUT = 700;
  const hero = (h, x, kind, f, left) => { const k = kenCanvas(h, kind, f, 'happy'); g.save(); g.translate(Math.round(x), 0); if (left) g.scale(-1, 1); g.drawImage(k, -24 * 2, FOOT - KEN_FOOT * 2, KEN_W * 2, KEN_H * 2); g.restore(); };
  const bg = () => { g.fillStyle = '#cfe6f2'; g.fillRect(0, 0, W, 84); g.fillStyle = '#e3f1f8'; g.fillRect(0, 44, W, 20);   // 天空（v22.70 開發者 12/18「不用房屋背景」）
    g.fillStyle = '#7cb35a'; g.fillRect(0, 64, W, 4); g.fillStyle = '#5e9a48'; for (let x = 2; x < W; x += 7) g.fillRect(x, 63, 2, 1);   // 草邊
    g.fillStyle = '#3f2631'; g.fillRect(0, 67, W, 1); g.fillStyle = '#c9a56a'; g.fillRect(0, 68, W, 16);   // 土路
    g.fillStyle = '#b08850'; for (let x = 3; x < W; x += 11) g.fillRect(x, 73 + (x % 4), 3, 1); };
  const tick = () => { if (!$('pkStage') || !PKW || PKW.cs !== cs || PKW.i !== i) return; const t = performance.now() - PKW.t0, d = PKW.dir;
    bg();
    if (PKW.prev != null && t < OUT) { const q = t / OUT; hero(cs[PKW.prev], MID - d * q * (MID + 30), 'walk', Math.floor(t / 120), d > 0); }   // 前一位往反方向走出去
    const q = Math.min(1, t / IN), e = 1 - Math.pow(1 - q, 2), x = MID + d * (1 - e) * (MID + 30);
    if (PKW.sign) { const u = performance.now() - PKW.sign; hero(cs[i], MID + Math.min(1, u / 900) * (MID + 30), 'walk', Math.floor(u / 120), false); requestAnimationFrame(tick); return; }   // 簽了：往右走出去
    if (q < 1) hero(cs[i], x, 'walk', Math.floor(t / 120), d > 0); else { hero(cs[i], MID, 'idle', 0, false); const s = $('pkSay'); if (s && !s.classList.contains('on')) s.classList.add('on'); }
    requestAnimationFrame(tick); };
  tick(); }
function pickHero(i){ if (S) S.needPick = 0;
  const c = S.pick && S.pick[i]; if (!c) return; S.hero = c; S.pick = null; $('end').classList.remove('on'); S.paused = false;
  refreshOffers();
  const h = H();
  sys('第 1 代');
  sys(`你成為了新人勇者「${h.name}」的經紀人`);
  // v23.06（第一階段檢查 12/21 第 5 條，方絢選「拿掉自我介紹」）：原本跟第一題同一刻排，等你答完才播，先後倒過來
  // v22.70（開發者 12/18「第一個問題，應該是要不要新手教學」→ 12/19 選「拿掉，他自己去草原」）：新手第一個月的局只問要不要教，答完他自己出門去草原（tut1.js QH.t1Ask）；不是新手局的照舊問草原
  if (S.tut && S.tut.m1 && !S.tut.asked) { S.tut.asked = 1; ask('t1Ask', T1_ASK, T1_OPTS, {}, 2); }
  else ask('hello', '我們先從草原開始，可以嗎？', ['當然，慢慢來', '嗯', '別廢話，賺錢要緊'], {}, 2);
  S.plan = 1; save(); renderFeed(); renderAll();
  if (typeof wipeNow !== 'undefined' && wipeNow) openPop(`<div class="f16" style="line-height:1.7">v19.11 改版第 10 批（最後一批）：武鬥大會報名改成整頁對戰表、可以押注；拍賣會有主持人喊價；賽馬看得到一條一條跑道；年度大賞在舞台上一個獎一個獎揭曉（多了最佳搭檔）；勇者心裡不滿時可能被金獅、銀月挖角，他會來找你談；新秀挑戰、怪物潮、魔王攻村改成當場打；這一代結束時看「他的一生」，再選下一代；退休的前代勇者會每年回來坐坐，老了想見你最後一面。存檔重新開始。</div>`, '新版本', IC('驚嘆', 2), true);
}
// v18.44：體力、魔力藥水圖示（Q 版小瓶，由 tools/item_icons.py 換進來，§K6-5；血量藥水沿用「照顧」的紅藥水）
if (typeof ART !== 'undefined' && ART.ui) Object.assign(ART.ui, {
  '體力藥水':[10, 13, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAANCAYAAACQN/8FAAAApklEQVR4nGNkQAL2aob/kfkHb51nhLGZcClCF2NCl1zZ48mwsscTXRiiEN20i0cvYJjKgqxg9blTDAwMDAyGTgwMVRFPGdrCA+FyjMimOWyzhEscP/ua4WftHVSrYYoalKcyNChPZWBgYGCwNBZlYG9WwVQIAw13szE8gqEQWdHxs69xK8QHUDyD7CYGBgYUzzAyMGCPFWRw8NZ5RiYYA58iBgYGBgDwZzVHrwOGVQAAAABJRU5ErkJggg=='],
  '魔力藥水':[10, 13, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAANCAYAAACQN/8FAAAArUlEQVR4nGNkQAL2aob/kfkHb51nhLGZcClCF2NCl1zZ48mwsscTXRiiEN20i0cvYJjKgqxg9blTDAwMDAyGTgwMVRFPGdrCA+FyLMim5R34C5e4fvobgwCSqXA3SvYdZ1juzc6w3JudgYGBgUHTVInhQ+RSVDcig8itPzE8gqEQWdH10/dwK8QHGJE9g+wmBgYGBoHl0QiFDAzYYwUZHLx1npEJxsCniIGBgQEA6OI3MeQkqIMAAAAASUVORK5CYII='],
});
// v18.47：花錢頁「素材」分頁的圖示（史萊姆黏液，design-wip design/ui/material/icons）
if (typeof ART !== 'undefined' && ART.ui && typeof MAT_IMG !== 'undefined') ART.ui['素材'] = [16, 16, MAT_IMG['0_0']];

// §K4-1 v22.84（Duet 五局第 3 局：點他跳出「檔案」，按了卻是「還沒開放」）：功能還沒開，選單就不列那一顆
{ const c0 = cmdOptions; cmdOptions = function(h){ const a = c0(h); return typeof sheetOk === 'function' ? a.filter(o => o[0] !== 'file' || sheetOk('hero', 'state')) : a; }; }
// §K4-1 v22.84（Duet 五局第 5 局：點他跳出的小框一直黏在畫面上，字是舊的、位置跟他錯開）：他換事做、或走開了，小框自己收起來（下面的小卡開著時不收）
setInterval(() => { try { const m = $('hmenu'); if (!m || !m.dataset.act || m.querySelector('.hcard')) return; const h = H(), pt = typeof heroScr === 'function' ? heroScr() : null;
  { const t = m.querySelector('.htag'), x = h && $('act') ? `${h.name}・${($('act').textContent || '').replace(/^[^：]*：/, '')}` : ''; if (t && x && t.textContent !== x) t.textContent = x; }   // 第二階段試跑，方絢 12/22「可以」：開著的時候，那行字跟右下狀態一起換
  if (!h || h.act !== m.dataset.act || !pt || Math.hypot(pt.x - +m.dataset.px, pt.y - +m.dataset.py) > 90 * (typeof UIZ !== 'undefined' ? UIZ : 1)) closeHMenu(); } catch (e) {} }, 500);
