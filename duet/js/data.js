// §A2 §B1 §B4 §E2-1 §H2 §A4 §A1-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · data.js：基本設定、資料表（區域、職業、個性、天賦、寶物、事務所等級、NPC）
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 基本設定 =================
const SAVE_KEY = 'guyongzhe_v1';
const DAY_SEC = 130;           // v17.101：一天（6:00 到隔天 6:00）正常速度 130 秒（原本 76）；睡著約 3 倍速、演出時 1/3 速（main.js slowMul），x1 一個月約現實 3 分鐘、一年約 35 分鐘
// v18.40（12/1 18:14 開發者「以打起來熱鬧為主，進行修改」）：戰鬥節奏 ×TEMPO、每一下傷害 ÷TEMPO（遊戲時間流速不變，每天打倒幾隻、收入、經驗照舊；一隻怪約 8～10 下）
const TEMPO = 2;
// v21.28（開發者 12/11 下午「一個白天黑夜是一週，四週一個月」）：S.day 照舊是「第幾個月」；S.wk 是這個月的第幾週（0～3），第 4 週過完 S.day 才加 1。
// dk()＝從頭數來第幾個白天黑夜（「今天做過了沒」這類一輪一次的記號用它）；dkMo(k)＝那一輪是第幾個月。
// WK_Y＝打怪的錢、經驗、素材、寶箱照一輪幾分之一算（一個月四輪，總量跟原本一個月一輪差不多；暫定，等長時間試跑再調）
const WK = 4, WK_Y = 1 / 4;
const wkOf = () => (S && S.wk) || 0, dk = () => S.day * WK + wkOf(), dkMo = k => Math.floor(k / WK), monEnd = () => wkOf() === WK - 1;
const STEP = 1.5 * (DAY_SEC / 24) / (30 / 18) / 2 / TEMPO * .6;   // v21.22（節-2 甲，開發者 12/10）：每場架快四成（打一隻約 1 小時 40 分 → 1 小時），一天約 7～8 隻，回到設計   // v18.12：一次交手只揮 1 下，交手次數加倍；// 戰鬥結算間隔跟著一天的長度放大，每個月打怪的次數和收穫不變（只在白天 7:00～18:30）
// v6.3：一天的時間。每個「遊戲日」代表那個月裡典型的一天，從清晨 6:00 走到半夜 24:00
const hourOf = () => 6 + ((S && S.t) || 0) / DAY_SEC * 24;   // 6～30：24 以後是隔天凌晨 0～6 點
function clockTxt(hr){
  const w = hr < 8 ? '清晨' : hr < 11 ? '上午' : hr < 13 ? '中午' : hr < 17 ? '下午' : hr < 19 ? '傍晚' : hr < 22.5 ? '晚上' : hr < 24 ? '深夜' : '凌晨';
  return `${w} ${clock24(hr)}`;   // 前面的「早上／下午」只給對話分段用，畫面上只顯示後面的 24 小時制時間
}
// v21.97（開發者 12/15「統一顯示 24 小時制」）：畫面上的時間一律寫成 14:30 這種（10 分鐘一跳，24 以後是隔天凌晨）
const clock24 = hr => { const H24 = Math.floor(hr) % 24, m = Math.floor((hr % 1) * 6) * 10; return `${String(H24).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
const MSPOT = { endorse:[250, 266], variety:[250, 266], meet:[250, 266], arena:[205, 266], trial:[338, 266], smith:[250, 266], coach:[205, 266], charity:[250, 266], banquet:[250, 266], patrol:[250, 266], guardWh:[250, 266], bouncer:[250, 266], graveWatch:[250, 266] };
const heroHidden = h => ['gone', 'private', 'visit'].includes(h.act) || (typeof cnAway === 'function' && cnAway(h)) /* §A2-5-2：在大競技場、大劇院裡面 */ || (typeof capBedIn === 'function' && capBedIn(h)) /* §A2-5-1：在分部樓上養傷 */ || (typeof campSleep === 'function' && campSleep(h)) || (typeof postIn === 'function' && (postIn(h) || postSleep(h))) || (h.act === 'mission' && h.mission && (h.mission.ug && hourOf() >= 20 && hourOf() < 24));
const NIGHT_ACTS = ['idle', 'rest', 'home', 'strike', 'drink', 'train', 'side'];
// v6.4：特定時段才會發生的事件。每天早上排定（約四成機率），時間到了才觸發
const busyAway = h => !!h.mission || ['bed', 'gone', 'private', 'visit', 'dying', 'camp'].includes(h.act);
const TEV = [
  { k:'dawnRun', at:[6.2, 6.8], cond:h => (hx(h, 'C') > .6 || dw(h, 'physical')) && h.sta > 40 && !busyAway(h),
    fire:h => { gainExp(expNeed(h.lv) * .08); adj('sta', -5); ev('good', '早起練功', `${h.name}天還沒亮就起來練功`); } },
  { k:'hangover', at:[6.3, 7.5], cond:h => h.drankYesterday && !busyAway(h),
    fire:h => { adj('sta', -15); adj('mood', -4); ev('warn', '宿醉', `${h.name}宿醉頭痛，賴床賴到快中午`); say('頭好痛……昨天到底喝了多少'); } },
  { k:'sendoff', at:[6.2, 6.9], cond:h => h.act === 'mission' && h.mission && h.actDays === h.mission.days && (h.mission.ag === 'border' || (h.mission.D && !h.mission.myDuel /* §B4-3-戰：去村裡的鬥技場，不在村口送行 */ && danger(ratio(h, misD(h.mission))).i >= 1)),
    fire:h => { adj('mood', 6); adj('stress', -5); S.npcs.forEach(n => { if (n.alive && n.role !== 'rival') n.aff = clamp(n.aff + 1, 0, 100); }); ev('good', '送行', `天剛亮，村民們聚在村口替${h.name}送行`); } },
  { k:'lunch', at:[11.8, 12.5], cond:h => h.partner && npc(h.partner) && npc(h.partner).alive && h.act === 'hunt' && h.zone >= 0,
    fire:h => { const p = npc(h.partner); adj('mood', 5); adj('stress', -5); affAdd(p.id, 2); ev('good', '便當', `${p.name}把便當送到${ZONES[h.zone].n}給${h.name}`); } },
  { k:'storm', at:[13.5, 16], cond:h => h.act === 'hunt',
    fire:h => { adj('mood', -3); ev('warn', '雷陣雨', '午後突然下起大雷雨');
      if (h.goal === 'health' || hx(h, 'O') < .5) { goHome(); say('雨太大了，先回去'); } else { adj('sta', -8); if (chance(.15)) { h.act = 'idle'; injure('light', '在大雨中滑倒'); } else say(voLine('rain')); } } },
  { k:'robbed', at:[16, 16.2], cond:h => h.wallet > 150 && ['hunt', 'home'].includes(h.act),
    fire:h => { DLYD.robbed.apply({ k:'robbed', D:DLYD.robbed, pre:{} }, h); } },   // §I4-9-路：下午先排著，傍晚他真的用走的回村子、走到草叢前才發生（onway.js）；這一行只有排程出錯時才會走到：照他的個性自己決定、只寫訊息（規則在 daily.js RB）
  { k:'date', at:[18.8, 20], cond:h => h.partner && npc(h.partner) && npc(h.partner).alive && !busyAway(h) && !tvBook(h) /* §A3-10-約 */,
    fire:h => { const p = npc(h.partner); affAdd(p.id, 4); adj('mood', 8); adj('stress', -8); ev('good', '約會', `${h.name}和${p.name}${typeof dlyDry !== 'function' || dlyDry() ? '在河邊散步看夕陽' : '在雨中的河邊散步'}`); } },
  { k:'tavern', at:[20, 22], cond:h => !youth(h) && (h.act === 'drink' || hx(h, 'X') > .6 || hasP(h, 'drinker')) && !busyAway(h) && !tvBook(h) /* §A3-10-約 在過招、在朋友家吃飯，不會同時在酒館 */,   // v22.01：少年改成下面的顧小孩
    fire:h => { h.drankTonight = 1; const al = S.npcs.filter(n => n.alive && n.role !== 'rival'); if (al.length) affAdd(pick(al).id, 6); adj('mood', 4); adj('stress', -4);
      ev('good', '酒館之夜', youth(h) ? `${h.name}在酒館聽大人講冒險故事，聽到很晚` : `${h.name}在酒館跟大家喝到很晚`);   /* v21.50 少年：鬧事換成玩過頭（revealScandal 會換） */ if (hx(h, 'E') > .6 && chance(.25) && !h.pendingSc) revealScandal('drunk'); } },
  { k:'insomnia', at:[23, 23.6], cond:h => h.stress > 70 && !busyAway(h),
    fire:h => { adj('sta', -10); ev('warn', '失眠', `${h.name}翻來覆去睡不著`); say(pickS(['睡不著……一閉上眼就想到那些怪物', '老闆，你睡了嗎？'])); } },
  { k:'paparazzi', at:[23, 23.8], cond:h => S.fame > 120 && !famNoLove(h) && (h.partner || hx(h, 'X') > .6 || (hx(h, 'X') < .35 && S.fame > 800)) && !h.pendingSc && !busyAway(h),
    fire:h => { if (chance(.4) && !S.q) revealScandal('affair'); else ev('warn', '狗仔', youth(h) ? '有記者一直跟在他後面，想拍到什麼' : '有記者整晚守在旅館外面，想拍到什麼'); } },   // v21.50 少年：緋聞換成少年緋聞
  { k:'nightRaid', at:[23.2, 23.9], cond:h => h.lv >= 5 && !busyAway(h) && !(typeof cbFar === 'function' && cbOpen() && cbFar(h)) /* §A2-5-1：人在王都 */ && !S.q && S.day >= (S.raidCd || 0) && !S.rv && !(S.f4P || []).length && S.day - (S.rvEnd ?? -99) >= 6 && !(S.bossDone && S.rvNext != null && S.rvNext > S.day && S.rvNext - S.day < 6),   // v22.01：魔王攻村前後 6 個月內不出
    fire:h => { ev('bad', '魔物闖村', '半夜，一群魔物闖進了村子'); ask('raid', pick(['半夜魔物闖進村子了！我要去幫忙守村！', '外面有好多魔物！我去幫忙！', '魔物在撞村子的柵欄……我要出去嗎？', '村子被襲擊了，我不能坐著不管！']), ['去吧，小心點', '躲起來，別逞強'], {}, 1); S.raidCd = S.day + 40; } },
  // v22.01 突發事件重排（開發者 12/15）：少年勇者碰不到酒館之夜，改成村裡大人拜託他顧小孩一下午（名聲 +、那位村民交情 +）
  { k:'babysit', at:[13, 15.5], cond:h => youth(h) && !busyAway(h) && !heroHidden(h) && !(typeof rfDay === 'function' && rfDay(h)) && ['idle', 'rest', 'home'].includes(h.act) && heroMapRaw(h) === 'vil' && !(S.lz && S.lz.day === dk()) && !(h.date && h.date.day === dk()) && S.npcs.some(n => n.alive && !n.gone && n.role === 'villager'),
    fire:h => { const n = pick(S.npcs.filter(n => n.alive && !n.gone && n.role === 'villager')); h.sitKids = { wk:dk(), id:n.id }; } },   // v22.01 演出（開發者 12/15 選甲）：家長帶小孩來、陪玩一下午、傍晚來接，都在 js/tufa.js；訊息和好處等家長來接才給（tfSitDone）
];
// §A3-4：他今晚住據點（或王都分部）、或今天早上在那裡醒來：村子裡才有的小事不發生（酒館之夜、宿醉、早起練功、河邊約會、旅館外的狗仔、半夜闖村）
const atPost = h => !!h && (h.act === 'post' || !!h.campOut || (h.postWake === dk() && !inVil(h)));   // 紮營的早上也一樣；當天回到村子了就照常
['date', 'sendoff', 'lunch'].forEach(k => { const e = TEV.find(x => x.k === k); if (!e) return; const c0 = e.cond; e.cond = h => !(typeof CKB !== 'undefined' && CKB.fight(h)) && c0(h); });   // §惡-7-2
const lateOut = h => typeof otHunt === 'function' && (otHunt(h) || otOn(h));   // §夜-3：正在晚收工，人在野外
['dawnRun', 'hangover', 'date', 'tavern', 'paparazzi', 'nightRaid'].forEach(k => { const e = TEV.find(x => x.k === k), c0 = e.cond; e.cond = h => !atPost(h) && !lateOut(h) && c0(h); });
{ const e = TEV.find(x => x.k === 'insomnia'), c0 = e.cond; e.cond = h => !lateOut(h) && c0(h); }
function planTimed(){
  S.tev = null; if (offline || !chance(.4) || (typeof t1Safe === 'function' && t1Safe())) return;   // v22.58：新手第一個月不擲一天裡定時的小事（tut1.js）
  const h = H(), ok = TEV.filter(e => { try { return e.cond(h); } catch (err) { return false; } });
  // 白天會變的狀態（例如晚上才在酒館），也讓它有機會被排到
  ['tavern', 'insomnia', 'nightRaid', 'paparazzi'].concat(atPost(h) && h.partner && !(typeof CKB !== 'undefined' && CKB.fight(h)) ? ['date'] : []).forEach(k => { if (!ok.some(e => e.k === k) && chance(.3)) ok.push(TEV.find(e => e.k === k)); });
  if (!ok.length) return;
  const wt = e => e.k === 'dawnRun' ? .4 : e.k === 'nightRaid' ? .5 : 1;
  let r = Math.random() * ok.reduce((a2, e) => a2 + wt(e), 0), e = ok[0];
  for (const x of ok) { r -= wt(x); if (r <= 0) { e = x; break; } }
  S.tev = { k:e.k, at:rand(e.at[0], e.at[1]) };
}
const sleeping = () => hourOf() >= 22.5 && NIGHT_ACTS.includes(H().act) && !(typeof inVil === 'function' && !inVil(H()));   // v21.99 檢查員：人還在野外（深夜收工走回來）不畫成躺著
const START_AGE = 18;
// v21.49 人生時鐘（開發者 12/12）：年紀照人生階段看——少年、青年、壯年、老年；全村同一個時鐘。遊戲的一年＝人生的 LIFE_K 年（青年 20 歲出道，約 8 年走到 60 歲退休）。畫面不寫幾歲，只寫階段。數字暫定。
// §D4-4 欠神官的錢：每月還多少、最多欠多少、付完其他帳剩不到多少就先不還
const HEAL_PAY = 100, HEAL_RATE = .1, HEAL_CAP = [2000, 3000, 4000, 6000], HEAL_UP = [1, 1.5, 2, 3], HEAL_KEEP = 200;   // 每月還欠款的一成、最少 100，不收利息；一年內第 1、2、3、4 次以後：最多欠多少、貴幾倍（方絢 12/31 22:07「甲」）
const LIFE_K = 5, DEBUT_AGE = 12;   // v21.49（開發者 12/13）：少年（12 歲）起就能接班，徒弟和他的孩子都一樣（原本 16）
const lifeStage = a => a < 12 ? '小時候' : a < 20 ? '少年' : a < 35 ? '青年' : a < 50 ? '壯年' : '老年';
// v22.94（開發者 12/20 選「精簡版第一組」）：畫面和台詞上的階段名改成看不出幾歲的說法；程式裡判斷照舊用 lifeStage
const STAGE_SHOW = { 少年:'見習', 青年:'出道', 壯年:'老手', 老年:'資深' };
const stageTxt = a => { const s = lifeStage(a); return STAGE_SHOW[s] || s; };   // 小時候 → 見習 → 出道 → 老手 → 資深
const youth = h => !!h && (h.age ?? 20) < 20;   // v21.50 少年（開發者 12/13 選乙）：少年勇者碰到大人的事情（喝酒、賭博、緋聞……）都換成少年版，內容在 js/youth.js
const kidHere = h => !!(h && h.child) && h.child.out == null;   // v21.57：孩子還住在家裡（滿 20 歲出去闖蕩，js/kid.js）
const kidBaby = h => !!(h && h.child) && kidAge(h.child) < 12;   // 孩子還小（嬰兒床、發燒、陪玩、會叫人了只在這時候）
const kidAge = c => c ? LIFE_K * Math.max(0, S.day - (c.born != null ? c.born : S.day)) / 12 : 0;
const OFF_MIN_PER_DAY = 15;    // v17.101：離線時現實 15 分鐘＝1 天（1 個月）；原本 4
// §A1-4 離線-1 v23.08（開發者 12/21「前兩個月離線的話，並不會快轉」）：新手期（第一代、第 1～2 個月，有教學和選「不用教」的都算，跟 tut1.js t1Safe 同一段）離開不補算時間。寫在這裡（最早載入），catchUp 和「補算前先收掉」的段落都用它
// §A1-4 時間停住（方絢 12/31「甲」：關掉遊戲，時間就停住，回來接著同一天、同一刻）：OFF_STOP 開著時，每一次回來都走新手期那條「不補算、不收掉演到一半的事」的路。離線補算的舊程式先留著不叫它
const OFF_STOP = 1;
const offNewbie = () => OFF_STOP ? true : typeof OFFP !== 'undefined' && OFFP && OFFP.nb != null ? OFFP.nb : !!(S && S.tut && (S.gen || 1) === 1 && (S.day || 0) < 2 && (S.tut.on && S.tut.m1 || S.tut.safe));
const OFF_MAX_DAYS = 1;        // §A1-4（方絢 12/22「離線現在上限是3個月 改成一個月」）：15 分鐘補滿，離開 1 天、1 週都一樣補 1 個月
// v17.98：推播伺服器（push/worker.js，Cloudflare Workers）。部署好之後填上網址（sw.js 也要填同一個）
const PUSH_URL = '';
const OFF_MAX_NOCLK = OFF_MAX_DAYS;   // 連不到伺服器時間時，上限一樣
// v17.97：後期——裝備強化（最高級之後再鍛造 +1～+10）、勇者年紀變大戰力下降
const FORGE_MAX = 25;   // v22.53（開發者 12/17 語音）：強化最高 +25，每 5 級跳一階多一顆星，最多 5 顆
const forgeCost = n => Math.round(1200 * Math.pow(1.45, n));
const FORGE_P = [.95, .9, .85, .75, .65, .55, .45, .35, .28, .2];
const ageMul = h => { if (!h) return 1; const k = typeof careerK === 'function' ? careerK(h) : 0; return k > .7 ? Math.max(.8, 1 - (k - .7) * .5) : 1; };   // v21.28：身手變差改看年資走到七成以後（退休時約 85%），不看歲數（暫定）　   // v17.96：連不到伺服器時間時，離線也只補到同一個上限

const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const recentPick = [];
// §A3-9-1　12、1、2 月噴水池結冰（ftIce，fountain.js）：抽台詞時先拿掉「噴水池洗手、喝水、照倒影、水聲」這類有水才說得通的話；全部都是才照舊
const FT_WET = /水聲|對著水(面|講)|噴水池.*(很會噴|洗|喝水|的水|去看魚|倒影|照新頭盔|照一下|照得|撈硬幣|撈起來|好像沉|會沉|在跳舞)|噴水池裡有個好威風|我喝水撐一下|帽子又被風吹進噴水池|噴水池裡的硬幣好像又變多/;   // 最後三句原句沒事，換成他的口氣後才講到水（hsV、hsP），所以擋原句
const ftDry = a => { if (typeof ftIce !== 'function' || !ftIce()) return a; const f = a.filter(x => typeof x !== 'string' || !FT_WET.test(x)); return f.length ? f : a; };
const pick = a => {
  if (a.length > 1 && typeof a[0] === 'string' && a[0].length > 3) {   // 台詞：最近說過的先不說
    a = ftDry(a);
    const f = a.filter(x => !recentPick.includes(x)), src = f.length ? f : a, v = src[Math.floor(Math.random() * src.length)];
    recentPick.push(v); if (recentPick.length > 90) recentPick.shift(); return v;
  }
  return a[Math.floor(Math.random() * a.length)];
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = p => Math.random() < p;
const fmt = n => Math.round(n).toLocaleString('en-US');
const $ = id => document.getElementById(id);

// ================= 資料 =================
// v19.4（A2-2、A2-3、C1）：每區 4 格，越深越往下；cellOf＝勇者現在在那區的第幾格（0 入口～3 最深處）
const CELL_N = [['草原', '草原平地', '茂林草原', '草原深處'], ['森林入口', '林間小徑', '幽暗密林', '森林深處'], ['荒地入口', '乾涸河床', '沙丘地帶', '荒地深處'], ['礦坑入口', '廢棄坑道', '地底水脈', '礦坑深處'], ['海岸入口', '礁岩灘', '退潮洞窟', '海岸深處'], ['雪山入口', '冰封山道', '暴風雪原', '雪山深處'], ['城門前', '外城迴廊', '內城大廳', '魔王城深處']];
const CELL_D = [.8, 1, 1.25, 1.55], CELL_MIX = [[1, 0, 0, 0], [.2, .8, 0, 0], [0, .2, .8, 0], [0, 0, .2, .8]] /* v21.04（開發者 12/9 任-2 乙）：一層一種主要的怪八成＋上一層兩成，第 1 層全是那一種 */, CELL_CHEST = [1, 1.2, 1.4, 1.6], DH = 74,   /* v19.59：每層照草圖 02-03 變矮（樹一排＋細路＋土） */ CELL_NEED = 78 /* v20.47：原本 125 隻是照一個月 12 隻估的；照實測一個月 7.5 隻，維持一層約 10 個月 */;   // v20.39：45 → 125（數值平衡）   // 開下一格要在這格打倒幾隻（約 3 個月，數字玩過再調）
function cellOf(z){ const h = typeof S !== 'undefined' && S && S.hero; if (!h) return 0; if (h.act === 'mission' && h.mission && h.mission.z === z) return h.mission.cell || 0; if (h.act === 'hunt' && h.zone === z) return h.cell || 0; if (h.act === 'camp' && h.campZ === z) return h.campC || 0; return 0; }
const cellOpen = z => (S && S.cellOpen && S.cellOpen[z]) || 0;
// §I4-4-潮（方絢 12/23）：魔物大潮那 3 個月，野外和委託的怪血、攻擊 ×1.2；打怪的經驗、金幣和素材、寶箱的機率 ×1.5。守門、升格考核、魔王、副本、半夜闖進村子的怪不算；村口防衛戰照舊 1.5 倍，掉的一樣 ×1.5
const SURGE_M = 1.2, SURGE_X = 1.5, SURGE_D = 1.2;   // SURGE_D：建議戰力跟著怪真正變強的倍數寫（原本 1.5，怪其實沒變強，他只會白白躲去淺的地方）
const surgeIs = () => !!(S && S.surge > S.day && !(S.surgeW && dk() >= S.surgeW)), sgM = () => surgeIs() ? SURGE_M : 1, sgX = () => surgeIs() ? SURGE_X : 1, sgD = () => surgeIs() ? SURGE_D : 1;
const misShow = o => o && o.defW && o.pD ? o.pD : misD(o);   // §D6-2：卡片上給你看的建議戰力，怪物潮照勝率寫；他肯不肯去、壓力、名聲照舊看 misD
const misD = o => o && o.D ? o.D * (o.z >= 0 && !o.boss && !o.boss2 && !o.rv && !o.defW && !o.defB && !o.ug && o.ag !== 'exam' && o.kind !== 'gate' && (o.lv ? o.lv.sg : surgeIs()) ? SURGE_D : 1) * misPk(o) /* §C1-群：一群怪 */ : 0;   // 委託寫的建議戰力：大潮時跟地圖上一樣乘 1.2；存著的 o.D 不動（完成經驗照平常的算）
const defD = z => zD1(z) / sgD() * (surgeIs() ? 1.5 : 1);   // 村口防衛戰（怪物潮）遇到大潮：照舊強 1.5 倍
const cellD = (z, c) => pkD(z, c) /* §C1-群（方絢 12/31）：照一群怪重算，倍數在 dare.js */ * ZONES[z].D * CELL_D[c] * sgD() * (S && S.weather === 'storm' ? 1.25 : S && S.weather === 'snow' ? 1.1 : 1);
const cellD0 = (z, c) => ZONES[z].D * CELL_D[c];   // v22.46：出委託寫的建議戰力（不算當下天氣、魔物大潮；大潮時畫面和判斷用 misD 另外乘）
const zD = z => zD1(z) * pkD(z, cellOf(z));
const zD1 = z => /* 不算一群：村口防衛戰、半夜闖村、守墓園這些不是一群一群打的 */ CELL_D[cellOf(z)] * ZONES[z].D * sgD() * (S && S.weather === 'storm' ? 1.25 : S && S.weather === 'snow' ? 1.1 : 1);
const ZONES = [   // v17.33：mon＝各區代表怪（有菁英版的那隻強敵，和 design/monsters 的圖一致）
  { n:'草原', D:6,    exp:4,  gold:6,  mon:'野豬', rect:[150, 92, 360, 212],  c:'#5c8f47', mc:'#7bd17a', map:'out' },
  { n:'森林', D:39,  exp:14, gold:16, mon:'哥布林', rect:[0, 0, 150, 212],     c:'#2f5a2c', mc:'#9aa0ad', map:'out' },
  { n:'荒地', D:88, exp:40, gold:42, mon:'木乃伊', rect:[150, 0, 360, 92],    c:'#8a7a58', mc:'#e8e2d0', map:'out' },
  { n:'礦坑',   D:166,  exp:72,  gold:75,  mon:'骷髏礦工', rect:[0, 0, 140, 125],    c:'#5a524a', mc:'#a89a88', map:'far' },
  { n:'海岸',   D:310,  exp:125, gold:125, mon:'魚人',   rect:[0, 145, 140, 270],  c:'#c9b27a', mc:'#e0624a', map:'far' },
  { n:'雪山',   D:362,  exp:175, gold:170, mon:'雪怪',     rect:[220, 0, 360, 125],  c:'#dfe7ee', mc:'#f8fbff', map:'far' },
  { n:'魔王城', D:649,  exp:265, gold:255, mon:'黑騎士', rect:[220, 145, 360, 270], c:'#3a2a4a', mc:'#c06cff', map:'far' },
];
// v18.20（11/30 20:36 開發者選 A：半年到一年去森林）：森林以後的建議戰力打折（D0＝原本的數字）；怪物本身不變，只是勇者比較早敢去
const ELITE_N = ['精英稻草人王', '精英毒蜘蛛女王', '精英木乃伊王', '精英石魔像王', '精英螃蟹王', '精英冰晶王', '精英暗黑法師王'];   // v19.0（C2）：精英怪改用每區強敵那隻
const GATE_N = ['稻草人大王', '毒蛛女皇', '法老木乃伊', '巨石魔像', '巨鉗蟹王', '冰晶巨人', '暗黑大法師'];   // v22.41（試跑 12/16）：守門另取名字，五字內，和遊蕩精英分開
const ZONE_DX = .55; ZONES.forEach((z, i) => { z.D0 = z.D; if (i > 0) z.D = Math.round(z.D * ZONE_DX); });
// v20.39（12/7 數值平衡定案，docs/勇者經紀人_數值平衡_討論.md）：怪物照區變強（越後面越多）；打得久一點（一隻 5～8 下：血 ×1.85、每下攻擊 ÷1.85）；
//   經驗 ×0.25；開下一層 125 隻；每隻金幣 ×1.85（每月打倒的變少，收入維持）。目標：第一代好裝備約 25 年、加朋友約 20 年，只靠自己推不完
const BAL_ZM = [1.8, 1.944, 2.1, 2.27, 2.45, 2.64, 2.86], BAL_LONG = 1.85, BAL_EXP = .4,   /* v21.22（節-2 甲）：升級加快 .25 → .4 */ BAL_GOLD = 1.85;
// v20.47（試跑實測，開發者 12/7「遇到問題直接依推薦修正」）：原本血 ×1.85、攻擊 ÷1.85，實測 Lv1 在草原入口一隻要 20～40 下、一個月只打倒 1 隻（估算時以為一個月 12 隻）。
// 改成：血 ×BAL_HP（Lv1 打入口的怪約 5～8 下）、攻擊照舊 ÷1.85；BAL_KX＝估算用的一個月 12 隻 ÷ 實測一個月打倒的隻數，每隻怪的經驗、金幣乘上它，一個月的收穫回到原本估算（26.5／20 年）
const DNG_A = [1.1, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3];   // v22.19（開發者 12/16 平衡丙「調高危險」選乙）：怪物攻擊照區再乘——草原 +10%、森林以後 +30%（快跑：原本一年喝 20～28 瓶、藥水幾乎沒見底、沒重傷；乙之後第二年藥水見底約 13 週、躺床約 3 個月）
const BAL_HP = .47, BAL_KPM = 7.5, BAL_KX = 12 / BAL_KPM;   // 實測（v20.47 Chromium 試跑）：出門打怪的月份一個月打倒 7～8 隻
ZONES.forEach((z, i) => { z.D = Math.round(z.D * BAL_ZM[i]); });

const ZGATE = [null, null, null,
  { t:'勇者 Lv12，或事務所升格「新銳經紀人」', ok:h => h.lv >= 12 || rankOf() >= 2 },
  { t:'勇者 Lv22，或事務所升格「地方名經紀」', ok:h => h.lv >= 22 || rankOf() >= 3 },
  { t:'打倒骸骨魔王，而且勇者 Lv30 或事務所是「王都經紀公司」', ok:h => S.bossDone && (h.lv >= 30 || rankOf() >= 6) },
  { t:'打倒骸骨魔王，而且勇者 Lv36 或事務所是「傳說經紀人」', ok:h => S.bossDone && (h.lv >= 36 || rankOf() >= 10) }];
const zoneOpen = z => !z || !!(S && S.gateWon && S.gateWon[z - 1]);   // v21.04（開發者 12/9 任-1）：打倒上一區的守門才開（原本看等級、事務所升格，ZGATE 不再用）
const topZ = () => { let z = 0; while (z + 1 < ZONES.length && zoneOpen(z + 1)) z++; return z; };
// v21.99（開發者 12/15「草原委託最低 150 一件，錢一直偏緊」）：委託報酬全部照比例降（草原第 1 層一件 150～300，原本 220～440）；layerGold、qRew、魔王懸賞都乘這個
const QPAY = .68;
// §G7-1 委託調低（方絢 12/24「森林過後的都太高了」→ 選丙「兩種各調一點」）：草原不動，森林以後五樣一起壓，不會一路乘到幾千
//   ① 每一區打折（草原、森林、荒地、礦坑、海岸、雪山、魔王城）② 越深的層漲得少（最深那層是入口的 1.6 倍）③ 第二週起每週算七成
//   ④ 事務所每升一級多一成（原本一成二五）⑤ 跑業務談的內部、機密、王室這類加價，加成也壓到同樣程度
//   方絢 12/24 第二次「委託任務給的錢還是太多了」→ 選丙「小件六五折，大件剩四成」，少掉的由金錢副本補：① 森林以後再乘 .65 ② 最深那層 2.3 倍 → 1.6 倍 ③ 九成 → 七成 ⑤ 次方 .7 → .6
const QPAY_Z = [1, .65, .527, .364, .28, .276, .322];
const QPAY_C = [1, .785, .636, .468];
const qWk = (z, d) => z > 0 ? 1 + (d - 1) * .7 : d;   // 幾週算幾份
const qRk = z => z > 0 ? (1 + rkx() * .2) / (1 + rkx() * .25) : 1;   // 外面算好的事務所加成，森林以後換成比較小的
const qUp = (z, m) => z > 0 && m > 1 ? Math.pow(m, .6) : m;
const FAC_P = 1.3;   // §G7-1 H3-4：事務所設施、診所、鐵匠鋪捐款都變 1.3 倍
const BOSS2 = { n:'深淵魔王', D:7500 /* 方絢 12/26：750k */, xD:Math.round(974 * BAL_ZM[6]) /* 打倒給的經驗照舊的建議戰力算 */, reward:Math.round(20000 * QPAY) };   // v20.39：跟著魔王城變強   // v18：D 換成新戰力尺度（舊 1200）
const BOSS = { n:'骸骨魔王', D:Math.round(143 * BAL_ZM[2]), reward:Math.round(5000 * QPAY) };   // v21.22（節-2 甲，開發者 12/10）：照牠住的荒地調，500 → 300（荒地守門 235）   // v20.39：跟著荒地變強   // v18：D 換成新戰力尺度（舊 300）
const bossOpen = h => zoneOpen(2) && (h.lv >= 18 || bestSafeZone() >= 2);   // v21.04：荒地要先開   // v17.21：勇者到 Lv18，或荒地打得安全，村長才掛出魔王懸賞
const CLS = {
  warrior:{ n:'戰士', hp:1.35, pw:0.95, A:['狂戰士','戰神'], B:['騎士','聖騎士'], col:'#ef8354' },
  archer: { n:'弓手', hp:1.0,  pw:1.05, A:['遊俠','神射手'], B:['獵人','狙擊手'], col:'#3ec1a8' },
  mage:   { n:'法師', hp:0.8,  pw:1.25, A:['大法師','賢者'], B:['冰法師','寒冰君主'], col:'#a08bff' },
  thief:  { n:'盜賊', hp:0.9,  pw:1.0,  A:['刺客','暗影刺客'], B:['毒師','瘟疫使者'], col:'#8f97b8', gold:1.3 },
};
// v19.0（B4、D4 12/2～12/3 定）：個性 10 種（12/22 加膽小、樂天），只管打怪和壓力；retreat＝撤退線、喝藥水＝撤退線再多兩成（POT_UP，12/28 從一成改）；副個性往它的方向拉一半
const TRAITS = {
  brave:   { n:'勇敢', retreat:.15, stress:.8,  obey:.05,  d:'撤退很晚、壓力累積慢；壓力大時不逃，改成硬拚' },
  careful: { n:'謹慎', retreat:.35, stress:1.15, obey:0,   d:'撤退很早、藥水喝得早，很少受傷；壓力累積稍快' },
  hot:     { n:'熱血', retreat:.2,  stress:1,   obey:0,    d:'撤退晚；連勝越打越勇，輸了心情掉很多' },
  calm:    { n:'冷靜', retreat:.3,  stress:.6,  obey:-.1,  d:'壓力累積最慢、不慌；不太會被激怒，也不太會被你說動' },
  curious: { n:'探路', retreat:.3,  stress:1,   obey:-.05, d:'開下一格要打倒的數量少兩成；新地方開了一定先去看一次' },
  loyal:   { n:'忠誠', retreat:.3,  stress:1,   obey:.15,  d:'很聽你的話，你指定的地方都願意去，危急時會為你硬撐' },
  proud:   { n:'好勝', retreat:.2,  stress:1,   obey:0,    d:'撤退晚；碰上精英怪、比賽、被搶主角時特別拚，輸了壓力大' },
  rash:    { n:'急躁', retreat:.3,  stress:1.1, obey:-.05, d:'出手稍快，到撤退線還會再打一下才走，比較容易帶輕傷' },
  timid:   { n:'膽小', retreat:.4,  stress:1.2, obey:.05,  d:'最早撤退、壓力累積快；你傳訊息鼓勵他，一週內敢多打一會兒' },   // §B4-1 方絢 12/22「可以」
  cheery:  { n:'樂天', retreat:.25, stress:.7,  obey:0,    d:'壓力累積慢，輸了、受傷心情只掉一半；撤退偏晚，常帶輕傷' },   // §B4-1 方絢 12/22「可以」
};
const hasT = (h, k) => !!h && (h.trait === k || h.trait2 === k);
// 撤退線：主個性＋副個性拉一半；壓力高提早一成；魔王戰少 5%；忠誠在你指定的地方、好勝在大場面撐更久
// §B4-1 方絢 12/22：膽小的人收到「鼓勵」後，一週內撤退線從四成降到三成（再低就會變成帶傷才退，鼓勵反而害他受傷）
const cheerNow = () => dk() * DAY_SEC + S.t, cheerOn = h => h.cheerT != null && cheerNow() - h.cheerT >= 0 && cheerNow() - h.cheerT < DAY_SEC;
const rtOf = (h, k) => k === 'timid' && cheerOn(h) ? .3 : TRAITS[k].retreat;
function rtLine(h, c = {}){ const k1 = TRAITS[h.trait] ? h.trait : 'calm', r1 = rtOf(h, k1);
  let r = r1 + (TRAITS[h.trait2] ? (rtOf(h, h.trait2) - r1) * .5 : 0);
  if (h.stress > 70) r += .1; if (c.boss) r -= .05;
  if (c.mine && hasT(h, 'loyal')) r = Math.min(r, .2); if (c.big && hasT(h, 'proud')) r = Math.min(r, .1); if (hasT(h, 'hot') && (h.streak || 0) >= 3) r = Math.min(r, .15);
  return clamp(r, .05, .6); }
const POT_UP = .2;   // §D4-藥（方絢 12/28「可以」）：喝紅藥水＝撤退線再多兩成（原本一成）；撤退線不動。看著打（potLine）、補算（combat.js fightSim）、闖村（raid.js）同一個數字
const potLine = (h, c) => rtLine(h, c) + POT_UP;
// v19.0（B5-3、I1）：心情、壓力、信任不顯示數字，改寫一句話
const moodTxt = h => (typeof famMood === 'function' && famMood(h)) || (h.mood >= 75 ? '看起來很開心' : h.mood >= 50 ? '心情還不錯' : h.mood >= 30 ? '有點悶悶的' : '心情很差');
const stressTxt = h => h.stress >= 85 ? '快撐不住了' : h.stress >= 65 ? '最近好像有心事' : h.stress >= 40 ? '有點累' : '很放鬆';
const moodNow = h => h.jl ? h.stress >= 65 ? '在衛兵所裡，睡不好' : '在衛兵所裡，有點悶悶的' : h.stress >= 40 ? stressTxt(h) : moodTxt(h);   // §B5-3：狀態頁、互動選單寫同一句（原本互動選單只看心情，會跟狀態頁對不上）
const TRUST_T = [30, 50, 70, 88], trustI = h => { const idx = v => TRUST_T.filter(t => v >= t).length; h.trI = clamp(h.trI == null ? idx(h.trust) : h.trI, idx(h.trust - 3), idx(h.trust + 3)); return h.trI; };   // v21.26：過了門檻 3 點才換字，不在一段對話裡來回跳
const trustTxt = h => (i => [`${h.name}最近好像有話想說`, `${h.name}還在觀察你`, `${h.name}覺得你還算可靠`, `${h.name}很信任你`, `${h.name}覺得你是可以把命託付的人`][i])(trustI(h));
const agName = () => (typeof S !== 'undefined' && S && S.agName) || '小莉';   // v19.0：經紀人名字（H1 經紀人人物做進來前先用莉絲）
const TK = Object.keys(TRAITS);
const PERKS = {   // v19.0：天生特質改叫「特點」（B4 12/2 23:28）
  genius: { n:'天才', d:'經驗 +30%' },
  lucky:  { n:'幸運兒', d:'好事比較常發生' },
  iron:   { n:'皮粗肉厚', d:'受到的傷害 -15%' },
  lost:   { n:'路痴', d:'岔路口偶爾走錯路，浪費半天' },
  social: { n:'命硬', d:'瀕死時比較容易有人救' },
  drinker:{ n:'酒鬼', d:'心情差就想喝酒' },
  night:  { n:'夜貓子', d:'晚上的任務打得好，早上第一個小時打得慢' },
  compass:{ n:'方向感好', d:'不太會迷路，走越遠的地方越省時間' },
  scar:   { n:'舊傷', d:'同一個地方再受重傷就會殘疾；5 年沒再受重傷會自己好，也可以做復健療程', bad:1 },
  lame:   { n:'跛腳', d:'戰力 -15%、走得慢；治不好，但輔具可以減輕', bad:1 },
  side:   { n:'後遺症', d:'健康回復變慢；可以做復健療程', bad:1 },
};
const START_PERKS = ['genius','lucky','iron','lost','social','drinker','night','compass'];
const WPN = { n:['木製','鐵製','鋼製','秘銀'], mul:[1, 1.6, 2.6, 4.2], price:[0, 300, 1500, 3500] };
const ARM = { n:['布衣','皮甲','鎖子甲','板甲'], mul:[1, 1.4, 2.0, 3.0], price:[0, 250, 1200, 3000] };
const WNAME = { warrior:'劍', archer:'弓', mage:'杖', thief:'匕首' };
// v22.02（開發者 12/15 角色命名，docs/勇者經紀人_角色命名.md）：名字一律「阿／小＋洋名的一個字」、不分男女，大家從同一份抽；同時活著的人不同名
const NAMES = ['阿洛','阿倫','阿斯','阿德','阿卡','阿克','阿維','阿奧','阿里','阿薩','阿迪','阿爾','阿賽','阿傑','阿蒙','阿路','阿恩','阿格','阿托','阿馬','阿班','阿尼','阿貝','阿歐','阿吉','阿漢','阿費','阿加','阿達','阿泰','阿寇','阿摩','阿丹','阿昆','阿曼','阿威','阿唐','阿奇','阿波','阿杭','阿席','阿塔','阿魯','阿提','阿勞','阿瑞','阿柏','阿朗','小莉','小雅','小菲','小妮','小安','小蕾','小黛','小茱','小珊','小艾','小伊','小曦','小拉','小瑪','小蘿','小潔','小婕','小琳','小妲','小蘇','小朵','小綺','小梅','小喬','小葳','小蔓','小黎','小珂','小奈','小芮','小嘉','小瑟','小蓮','小茜','小茉','小薔','小苡','小姬','小優','小珀','小霓','小婭','小蘭','小珮','小蓉','小佩','小蕊','小寧'];   // 熟面孔、一開始的村民、對手寫死在台詞裡的名字不放進來，免得勇者跟他們同名
const MALE = NAMES, FEMALE = NAMES;   // 舊的兩份合成一份（不分男女）
const liveNames = (...ex) => { const s = typeof S !== 'undefined' && S, h = s && s.hero; return new Set([...((s && s.npcs) || []).filter(n => n.alive || n.gone === 'retired').map(n => n.name), ...Object.values((s && s.op) || {}).map(n => n.name), h && h.name, h && h.child && h.child.name, s && s.agName, s && s.pupil && s.pupil.name, ...((s && s.wards) || []).map(w => w.name), ...ex].filter(Boolean)); };
const freeName = (...ex) => { const u = liveNames(...ex), L = NAMES.filter(x => !u.has(x)); return pick(L.length ? L : NAMES); };   // 挑一個現在沒有活著的人在用的名字
const NM_MIG = { 老陳:'老葛', 阿桃:'小莎', 小雯:'小琪', 艾琳修女:'茵祭司', 老吳:'老霍', 阿哲:'阿柯', 小豆:'小皮', 馬可:'阿可', 小麥:'小蜜', 阿安:'阿諾', 阿鷹:'阿森', 小鈴:'小薇', 阿福:'阿頓', 小芷:'小芙', 阿牛:'阿巴', 小蝶:'小緹', 阿樂:'阿羅', 小羊:'小蓓', 阿珠:'小珊', 胖叔:'老胖', 阿蘭:'小蘭', 阿力:'阿克', 大熊:'阿柏', 小鐵:'小潔', 阿鋼:'阿格', 小琪:'小婕', 小真:'小妮', 小婷:'小婭', 阿文:'阿維', 約翰神父:'約祭司', 莉亞修女:'莉祭司', 安德烈神父:'安祭司', 瑪莎修女:'瑪祭司', 保羅神父:'保祭司', 老林:'老羅', 阿珍村長:'老珍', 王村長:'老漢', 陳伯:'老迪', 李嬸:'老茱', 小葉:'小葳', 阿光:'阿路', 美美:'小瑪', 阿明:'阿奇', 小晴:'小曦', 雷恩:'阿雷', 凱爾:'阿凱', 亞斯:'阿亞', 蒂娜:'小蒂', 小夜:'小希', 露娜:'小露', 希兒:'小娜', 阿翔:'阿修' };   // 舊名字→新名字（舊存檔讀進來時換）
function nmMigrate(o){ if (o.nm22 || !o.npcs) return; o.nm22 = 1; const L = o.npcs, live = new Set(L.filter(n => n.alive || n.gone === 'retired').map(n => n.name).concat(o.hero ? [o.hero.name] : []));   // v22.02 命名：還在的人（含退休還住村裡的）換成新名字，過世的留舊名字（回憶、信對得上）
  L.forEach(n => { if (n.title) n.title = n.title.replace('酒館老闆娘', '酒館老闆'); if (!(n.alive || n.gone === 'retired')) return; const m = NM_MIG[n.name], old = n.name; if (!m || live.has(m)) return; live.delete(old); live.add(m); n.name = m; L.forEach(x => { if (x.title) x.title = x.title.split(old + '家的').join(m + '家的'); }); }); }
const POT_PRICE = 30, POT_MAX = 10, POT_RAGE = 5;   // 劍士不帶魔力藥水，血量藥水多帶 POT_RAGE 瓶（方絢 1/2，§D3-5；上限一律用 ware.js potMax）   // v21.99（開發者 12/15 選甲）：小瓶 20 → 30   // v18.53（12/2 開發者）：三種藥水身上各最多 10 瓶
const potDisc = () => S && S.herbDisc > S.day ? .7 : 1, potP = () => Math.round(POT_PRICE * potDisc());   // v17.90：採集藥草之後半年打七折；v18.55：三種藥水、診所做藥水都打折
// v2：寶物（只有危險的地方比較容易撿到）。§E2-1（方絢 1/1）：放在寶物庫就全部有效，沒有帶幾個的上限
const TREASURES = {   // §E2-1（方絢 1/1）：寶物庫裡有的全部有效，每一位勇者都受用；數字是原本的三分之二；pw 只乘攻擊，畫面寫「攻擊」；guard 實際是 ×0.8（combat.js）
  clover:  { n:'四葉幸運草',   z:0, d:'好事更常發生，瀕死時更容易有人救', luck:.1 },
  wolfking:{ n:'哥布林王的短刀', z:1, d:'攻擊 +8%', pw:.08 },
  tear:    { n:'妖精之淚',     z:1, d:'壓力累積 -20%', calm:.2 },
  amulet:  { n:'古代護符',     z:2, d:'受到的傷害 -8%', guard:.1 },
  crown:   { n:'骷髏王冠碎片', z:2, d:'打怪的錢 +20%', gold:.2 },
  dragon:  { n:'骸骨龍心',     z:9, d:'攻擊 +17%、HP +13%', pw:.17, hp:.13 },
  rune:    { n:'矮人符文石',   z:3, d:'攻擊 +10%', pw:.1 },
  scale:   { n:'人魚的鱗片',   z:4, d:'受到的傷害 -6%、壓力累積 -13%', guard:.075, calm:.13 },
  icecore: { n:'冰龍之心',     z:5, d:'攻擊 +13%、HP +10%', pw:.13, hp:.1 },
  seal:    { n:'魔王的封印',   z:6, d:'打怪的錢 +27%、攻擊 +7%', gold:.27, pw:.07 },
  abyss:   { n:'深淵王冠',     z:10, d:'攻擊 +20%', pw:.2 },
};
// v22.30 補三件故事寶物（豎琴、指南針、月光項鍊）的圖示，開發者 12/16「寶物圖示」；v19.22 寶物圖示 17 種（草圖 K4-3c 補 第二版，開發者 12/6 00:09「可以」；16×16、外框兩格粗、Kenney 色盤；產生程式 design-wip design/ui/k4/treicons.py；人魚的鱗片、魔王的封印改由 tools/item_icons.py 畫（§K6-5））
const TRE_IMG = {"clover": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAwUlEQVR42mNkQAL2aob/GQiAg7fOMyLzmUjRjE0dI7qg6wILuOTuhBMYfHSXsCCb5rrAgqHachqDxwJvBgYGBoZn+ZYMh28+QJFHNgTFCzAA00wsYMIlYasuj0LjAhhh8CzfEqdiqYnHMcKACT0MlLgeMChxPWCIh5oZb/gfLoYcoAS9cPjmQxSa5DAgFqBEI3q8/0g4zmCLIx2gBCKulMhRKcnwo/053uTMhCuNE6MZxQX4XIKuCW8goivGp5kqAADTGlNqq8LGqQAAAABJRU5ErkJggg==", "wolfking": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqklEQVR42mNkIAHYqxn+h7EP3jrPyMDAwMBEjmZkPhOpmhuXrkaRY6JEM0EDsGk+feEGcQbg0ryluxZFHSO+gMKnGSMWyNGM1Qv7ZigRrRnFC8gugBnSdzcRr2acgXhg3XcGBgYGgprhBiDbXucmybDz/BuGZyeuwl2CD7Agc2CaT77+zXByAScDw4J7BA1A8QJMMzrA5XwMFyBrxqcJwwXoionVzMDAwAAANiFsRBVJVLkAAAAASUVORK5CYII=", "tear": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAhElEQVR42mNkwAHs1Qz/w9gHb51nxKWOiZBmbHyCBsCA2d5zDIQAEyHbCYkzEbL9YMlq4l2Az6+45JmwSaL7HdkV6IYwYXN6lwym7bi8wsRAIcBqQNkTCN29/S55BlDkglPORthjoCcUvwHI6f2UsxFO56PnC0ZiUxwuA5gIKSBWjmwAANsiNPGaefgtAAAAAElFTkSuQmCC", "amulet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAuklEQVR42mNgoBAw4pKwVzP8j8w/eOs8VrVMxGjGJYbVAGSFdW6SDHVukngNYcLlhTo3SYamXc8ZmnY9RzEEbxgg27BvhhKKQqeMe1jDgxGX5mcnrqIYIGWhjdUQFnQnwTSnSKK6YM6Jqwz7ZqAagjcMGBgYGGzV5Rls1eXxpgO8BlRbTiOYkFjwSXos8CbdAKeMewz7ZmgzzEELRPSYIBiNSxK+oyiMWcCJPxoJJVlceYKJkAJi5cgGALycRytTlWsuAAAAAElFTkSuQmCC", "crown": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAnklEQVR42mNgGGjACGPYqxn+h7EP3jrPiEsMqwHICokFMAOZkAWXHj+BoRCbGLKlTPg0wNjYxGAAw4A79x6jKLpz7zFe1zDh8iO64qXHT6AYhtMAFSVZnHwVJVmGaEsL/AaU1fQz4BJD1owSrfZqhv/t1Qz/P3n7E46jMjtQ+DA16FHOgh6AMJCWFILVz+gJiuSEhG4AE75kSkjz4AAAuLxmOPq5JvEAAAAASUVORK5CYII=", "dragon": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAuElEQVR42mNgoBAwwhj2aob/kSUO3jrPiE8cxQB0RYQAsiFMyJpbVFkYWlRZMDSgiyPrYUJWpPqLiUH1FxOKYlziMEPgBqj+YmIQ1zaDs2G2qv6CK8EwhIGBgYEFlz+RNeIDKKpeXj3FwMDAwPBnxSGsNF4Dwh/+ImjbbbZ/DDW3/zDgjcaV8mxEaYZFJRN6vGJzCS7NKF7AZQg+zShJGVsiaVFlwasZqwG4kjY2zRjRiEsxLs1UAQB7BWJRZrMCawAAAABJRU5ErkJggg==", "rune": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAoklEQVR42mNkwALs1Qz/YxM/eOs8I7oYE7Gacckx4lLgU9qMonBLdy1WlzDi0mxqoIFiwOkLN7AaguEFbJoZGBgYTA00MFyF1QAYcDiPnU20AciaDxiSaQAhzQQNOGCI3/lEeYGQIVgNOH3hBorTDxhCxLABFnSBLd21DNLO4RgKz5+7wvB070oGolMiuiHImrGmRGLyArYMxURMjiNGjmwAAGp+Q9G/+yc/AAAAAElFTkSuQmCC", "scale": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA+klEQVR4nI2TMW7CMBSGPyO2dqYHaMWORCWmNgNbZ4ZegwMgqwdg7pAb5AodIBNSkWANguwwpzMMKeb52RD+xfKL/+/9ebINSu/d3lHXpOablZF7t2kyXgOZmDnJs6hp9jYKIEaakzzDPj0DYPe7APD7U69/XxdQ614zwOuwXh8ml4Rtfcjud9hF1I8d1JBzkgBwywxgF/BR+bW2PgBAvxMnLA9MtxXjl0dXcjPQE74lb4jyYthBs1l2n29WpiU/NqUo1pXXHf5/IUixPPjGtKRIy6C7A+gUElKkpYuuu4N4C+Bf6STP+PyuokaZ2ANoSExXX2MTRBvPOgGjmWfLZnUbdAAAAABJRU5ErkJggg==", "icecore": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAnElEQVR42mNgoBAwwhj2aob/kSUO3jrPiE8cxQB0RYQAsiFMyJrN9p5jMNt7DlNDyWqGgyWrGbC5lglZc5cMgo0sXuqpDDcI3RAmZJvKnjAwEOMaZMBEaSzADTjlbIRTUff2u7gNQA5RbIaga7bvCcV0AS5D8GmG6WHCFrfYXIJNM0Yg4jIEl2aUpIxiG46Uia4ZZzRiU4hNbHAAAJwDUlpICf4cAAAAAElFTkSuQmCC", "seal": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA8ElEQVR4nGNkQAL2aob/YeyDt84zEiPHhE0BOh+fHBMDGjhwaj6KQmTFyHI4DcClEJsYAwMDA9wvyDZlWi3HUHjo1hGGq2+mwvmwcGBCF4CB8PnqWG1EV4vVCwwMDAwMF70RhhUU4VTGgk1w+rFIBgYGhDeys4JQnI8McEYjxBBMv6OrZcSmGT0QD906wsDAwIBh0MFb5xlRvHBglSSUherncDhLkuHlkQcM4ZPY4SIoBqyc0McQPl+dYWXiTQZsAOYSBgaES1C8cMDSEKtGZHDy8l2G8i+fsHvh5OW7BA1ABygGwEwmBTDBnEKqRpgeANzMZ0vYwJEQAAAAAElFTkSuQmCC", "abyss": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAjklEQVR42mNgGGjACGPYqxn+h7EP3jrPSIiPYgCyJLEAZggTsmCMWhEDKXwMAxgYGBgmBcyHKzbT0oVrgvHRAQs25yHbBNFUhNMrWA1AtwmbzTi9wMDAwCB+Ph3O1lfhwRAjaMBLw5lw9sU7XzDEkGMOJRr//f5DVBQysbLAo5IFmwQpgAk9ZZGakIYBAABPxzHwcMd/LwAAAABJRU5ErkJggg==", "elf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA0UlEQVR42mNkwAHs1Qz/w9gHb51nxKWOiZBmbHy8BiArdl1gQdAQJnyaD998SNAQrF6Aad6RsBXDEKIMgAGPBd4MhABWA3YnnGCwVZdnYGBgYLBVl2fYnXCCdBdU/niFQhM0ADmA9s1QYnh24irDj/bnDM9OXGXYN0MJZ0BiuACmOWYBJwMDAwNDzAJODEPwGoCsGQZghhBlgJSFNsOShO8oYksSvjNIWWhjNYAFXcAp4x7DvhnaDEsYrqIY6pRxD6sBjMSmeVwZiwmfJCHNVAEAQ6VaChcsW8YAAAAASUVORK5CYII=", "mscale": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAsUlEQVR42mNgoBAw4pKwVzP8D2MfvHUepzomQpqx8TFcgEvBvhlKDE4Z97BqhLmKCZ/mZyeuMuyboYTXiyzIGnABdDlkV7HgkmBgYGBYkoAphm4YPBCfnbhKVLShq2NCtfE7Xs3Y5OFeuPUM4rQ6NwaGpl3PMRTWuUky3HoG4z3HNACbJmSASx5rOoBFIQxIWWhjBCYsHTCix2udmyRBVyAnbRZinUowL+DLMNicTjUAALiZTnYUuBO1AAAAAElFTkSuQmCC", "medal": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAzElEQVR42mNkQAP2aob/GfCAg7fOMyLzmUjRjE0NEzZFK+XZGFbKsyFsLVnNcLBkNVYDWfDZtlKejUEidCleF2F1QfjDX5hO7wklbAByACEbgqwZbyCiA9FKGYa/KuXEewE5hPfNUGJ4duIqw7MTVxn2zVAiLRZgmqUstBmkLLQxDCHaC0yOaxienbjKwMDAAKdJMuBJuyahdIXdAKeMewxSFtooYjELOLEawIgvqda5STIwMDAwNO16jjMaGYlJ77g04/QCNoXYxKgCAM4rSrmO9rZuAAAAAElFTkSuQmCC", "crystal": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAtUlEQVR42mNgoBAwogvYqxn+x6bw4K3zjNjEmYjRjE+OEZuCSQHzURTlbUjE6RImbJr1OvVRDIhRK8LpEhQvwDRfKr+I4VRchjChK8SmGZshOA1AB6euXcYrz4QrsLBpXnKrj7hYwOZUZM3IMcGIrnl1vTXD5eP3MAzQtVRiCG08imEIihdwaWZgYGC4fPwew+p6awxxFmROz7RTeANs5/k3+A04+fo3yZmJCV9GwQVIVY8XAAA4uUv0IWf/IwAAAABJRU5ErkJggg==", "belt": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAoElEQVR42mNgGAWMDAwMDPZqhv/J0Xzw1nlGRnI1wwALjGEuysrgbigCl3AI4kRReGDddzh75/k3DCdf/0Y1wN1QhEHXUomBgYGB4fLxewwMDAwMz05cZWDdz8/w2/Ejg0OQNsPb55JwQ07ueo5qALJGXACbPAuys5CBQ5Asg5SFNgODBQMDA4MMQ2XtY+yxQGkgMh28dZ6RXM2U6B1OAADQGC32SuwoJgAAAABJRU5ErkJggg==", "rack": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAtElEQVR42mNkQAP2aob/YeyDt84z4hKDAUZcmvEBZEOYsCloXLqaKDGcBpACqGcAsf5HV8uELuBT2oxC4xKD6WHEZnPj0tUM9dGhBMVQDDAXZWUoyTIjygs9004xnHz9m4GBgYGBBVni8vF7JAciigE7z79hYGBgYMj1/sQweSsfikJsYhhhYC7KCncaLoCuhgk9bZMCDt46z8iEzQZkBcgWIMthDQNCzscmz4Qti6KL4ZMHAPUsVivyJNe1AAAAAElFTkSuQmCC", "harp": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA90lEQVR42q2SoY7CQBRFzzQgVgOiFoFbUUVIBSjwJBj+gV9os/2FNXwBpgmeCkIFaVAVdRW1FeARCDB0wg4zW0K46mXm3Xvfe7kCYNhzrjwgzlOBAlOPUD90TaaeOE+FFAh9lywpCKLSpEe/0wTgcLzIN6sqOvNfALyxTei7T+TQd5k4bSZOWwoBNKriuFoAEEQl3l3oe9AFIEsKsqQAYJOe9BNU2C67BFHJaPrF7GdPyy7lWio5zlNh8SaqA78k4I3tJ3fjCip267N29JcEdM5qyCwTsc7ZKLBbn40X15nJJD6GQ02bifwnSLoL15EBrP8a6sgfwQ3DxoHu8RRPfQAAAABJRU5ErkJggg==", "compass": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA2UlEQVR42mNkwALs1Qz/YxM/eOs8I7oYIzEa8RnEiEvzvhlKKJqcMu5hNYQRXTNMI5PjGoZ/+0PgGp6duMrAwMDAELOAE8UQFAP2zVBiYHJcA1fw0s2CgYGBgUF81wkGBgYGhiftmiiGHLx1npGJWH8zMDAwyFRexwhsJlx+htmOzmZgYGBYkvAdzmZClkB2PrGuYMGlUCJ0KQoflz9RXIAc6rgALCAxDECP5/+pyljZ6FHJhJyqnp24imEDPtsx0gF6CGMDWBMStqSMbhCyRoykTJXMRG52BgDvpGAe4LmcQwAAAABJRU5ErkJggg==", "moon": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAyklEQVR42mNkYGBgsFcz/M8ABQdvnWdkwAPQ1TIiCxAyBJtaJhhj3wwlBmIBslq4Ac9OXMVrE7IYslq4ATELOIlyxb4ZSgwxCzjhfJaDt87DwwFiMidOV6CrOXjrPCMTsiQhV6DbzsDAwMCIzY9LEr4zSFloMzhl3INrfHbiKopmWEwx4gqoAzfPodjkoG6ENZoZcWkuewJhn3I2wptGmND9SYpmrAaQCjAMcFA3YuiSgbDN9p4jmJRJDkR0bzASk2FICkR82RmbHABBVmizgJMPqgAAAABJRU5ErkJggg=="};
const treIc = (k, sc = 2, gray) => TRE_IMG[k] ? `<img class="ic${gray ? ' gy' : ''}" src="${TRE_IMG[k]}" width="${16 * sc}" height="${16 * sc}" alt="" style="image-rendering:pixelated" draggable="false">` : IC('寶物', sc, gray);
// v19.0（B4 12/2 23:24）：想要的人生 7 種（奇幻風格；行為照舊、只換說法，加開店夢）
const GOALS = {
  seiko: { n:'浪子',     d:'錢花在酒館、新衣服、到處玩，討厭被抽太多' },
  etf:   { n:'置產家',   d:'先存錢在村裡買房、再買商會股份，房子到手才談成家' },
  slash: { n:'自由傭兵', d:'不想被綁死，常自己接私活' },
  cert:  { n:'求道者',   d:'錢拿去拜師、修練、買裝備，想拿王國騎士團認證；待遇不對想跳槽' },
  health:{ n:'歸田者',   d:'只想平安存夠錢回鄉種田，拒絕過勞和太危險的事' },
  filial:{ n:'家族之光', d:'賺的錢先寄三成回老家，常被爸媽的意見拉著走' },
  shop:  { n:'開店夢',   d:'存錢想開自己的武器店或酒館' },
};
// v5：HEXACO 六個個性值（0–100），經紀人要相處一段時間才看得出來
const HEX = {   // v19.0：內在 6 值改名（B4 12/2 23:16～23:20）
  H:{ n:'誠實', hi:'老實', lo:'圓滑' }, E:{ n:'敏感', hi:'敏感', lo:'不太有感' },
  X:{ n:'外向', hi:'外向', lo:'內向' }, A:{ n:'隨和', hi:'隨和', lo:'記仇' },
  C:{ n:'自律', hi:'自律', lo:'隨性' }, O:{ n:'保守／敢嘗試', hi:'敢嘗試', lo:'保守' },
};
const HEX_TXT = {
  H:{ lo:'圓滑', hi:'老實', loE:'可能對你說謊、瞞著你接私活，也比較容易幫人介紹到假貨', hiE:'不太會說謊，不會私吞，但叫他接檯面下的案子會很痛苦' },
  E:{ lo:'不太有感', hi:'敏感', loE:'被罵被誇都不太有感，很獨立', hiE:'被罵特別受傷、被誇特別開心，朋友戀人出事影響很大' },
  X:{ lo:'內向', hi:'外向', loE:'交朋友慢，綜藝通告、見面會會讓他很痛苦', hiE:'交朋友快，喜歡上節目、見面會' },
  A:{ lo:'記仇', hi:'隨和', loE:'被罵會記仇，容易跟村民起衝突，談抽成很硬', hiE:'不記仇、好商量' },
  C:{ lo:'隨性', hi:'自律', loE:'容易拖延、擺爛，偶爾睡過頭', hiE:'練功效率好，很少擺爛' },
  O:{ lo:'保守', hi:'敢嘗試', loE:'不太想碰沒做過的事（新的任務種類、新客戶、去據點過夜）', hiE:'很願意嘗試沒做過的事' },
};
const DES_FX = { family:'容易談戀愛，有家之後撤退早、少出遠門', honor:'升級轉職上報很開心，常寫信回家，爸媽一句話影響很大', status:'喜歡有名的任務和代言', eating:'吃飯效果加倍，請他吃飯最有用', idealism:'特別願意接救援，表現也比較好', social:'喜歡交朋友、帶夥伴出任務', physical:'練功很勤，打倒精英怪、贏比賽很開心', vengeance:'朋友出事或被欺負時會主動去報仇' };
function hexWord(k, v){ const T0 = HEX_TXT[k]; const s = v >= 75 || v <= 25 ? '非常' : '比較'; return v >= 60 ? `${s}${T0.hi}` : v <= 40 ? `${s}${T0.lo}` : `介於${T0.lo}和${T0.hi}之間`; }
const HEX_REVEAL = { X:3, A:6, C:10, E:15, O:20, H:30 };   // 相處幾個月後看得出來
const TRAIT_HEX = { brave:{ E:-15, O:15 }, careful:{ C:15, E:10, O:-10 }, proud:{ E:10, A:-10 }, rash:{ C:-15, A:-5 }, hot:{ E:15, A:-10, X:10 }, calm:{ E:-20, A:5 }, curious:{ O:25 }, loyal:{ H:15, A:15 }, timid:{ E:15, O:-10 }, cheery:{ E:-10, X:15 } };
function rollHex(t1, t2){ const o = {}; for (const k of 'HEXACO') { let v = 50 + rand(-18, 18) + ((TRAIT_HEX[t1] || {})[k] || 0) + ((TRAIT_HEX[t2] || {})[k] || 0) * .5; o[k] = Math.round(clamp(v, 5, 95)); } return o; }
const hx = (x, k) => (((x && x.hex) || {})[k] ?? 50) / 100;
// v19.0（B4 12/2 23:26）：在乎的事 8 種，每人 2 種；找到真愛併入成家、有影響力併入出名
const DESIRES = {
  family:{ n:'成家', d:'想談戀愛、想有自己的家' }, honor:{ n:'光宗耀祖', d:'想讓爸媽以我為榮' }, status:{ n:'出名', d:'想讓全村聽過我、想打倒魔王' },
  eating:{ n:'美食', d:'想吃遍酒館招牌菜' }, idealism:{ n:'保護弱小', d:'想保護村子的人' }, social:{ n:'夥伴', d:'想多交朋友' },
  physical:{ n:'變最強', d:'想再變強' }, vengeance:{ n:'恩怨分明', d:'想打敗某個對手、替誰報仇' },
};
const DES_REVEAL = [8, 25];
const GOAL_DES = { seiko:['eating', 'family', 'status'], etf:['family', 'honor'], slash:['social', 'physical'], cert:['physical', 'status', 'honor'], health:['family', 'eating'], filial:['honor', 'family'], shop:['eating', 'status'] };
function rollDes(goal){ const out = [], pref = GOAL_DES[goal] || []; if (pref.length && chance(.7)) out.push(pick(pref)); while (out.length < 2) { const k = pick(Object.keys(DESIRES)); if (!out.includes(k)) out.push(k); } return out; }
const DES_ALIAS = { romance:'family', power:'status' };   // 舊的名字：找到真愛→成家、有影響力→出名；其他拿掉的（想被認可、好奇、獨立、想存錢、想平安、規律）不再算
const dw = (h, k) => { k = DES_ALIAS[k] || k; const i = (h.des || []).indexOf(k); return i < 0 ? 0 : [1, .7][i] || 0; };
// 兩個人合不合：開放、盡責、情緒性越接近越合，對方越和善越好相處
const compat = (h, n) => (1.3 - (Math.abs(hx(h, 'O') - hx(n, 'O')) + Math.abs(hx(h, 'C') - hx(n, 'C')) + Math.abs(hx(h, 'E') - hx(n, 'E'))) / 3 * 1.4) * (.7 + .6 * hx(n, 'A'));
const KIDW = { want:'想要小孩', maybe:'看情況', no:'不想生（頂客）' };
const GOAL_BY_TRAIT = { brave:['cert', 'seiko', 'slash'], careful:['etf', 'health', 'etf'], proud:['cert', 'shop', 'slash'], rash:['seiko', 'slash', 'shop'],
  hot:['seiko', 'cert', 'slash'], calm:['etf', 'health', 'cert'], curious:['slash', 'seiko', 'cert'], loyal:['filial', 'filial', 'etf'], timid:['etf', 'health', 'filial'], cheery:['seiko', 'slash', 'shop'] };
const pickGoal = t => chance(.75) ? pick(GOAL_BY_TRAIT[t] || ['etf']) : pick(Object.keys(GOALS));
const pickKid = () => { const x = Math.random(); return x < .35 ? 'want' : x < .75 ? 'maybe' : 'no'; };
const V3MAP = { family:'etf', dink:'seiko', strong:'cert', rich:'etf', free:'seiko', filial:'filial' };
// 嘴上說的原型：誠實度低的人，會說一個「聽起來比較體面」的
function sayGoal(goal, honest){ if (chance(honest / 100 + .15)) return goal; return pick(['health', 'etf', 'filial', 'cert'].filter(g => g !== goal)); }
const lossAverse = h => h.goal === 'etf' || h.goal === 'health' || h.trait === 'careful';
const restAfter = h => h.sta < 45;   // §夜-3c（方絢 1/1）：倦怠到 60、壓力到 70 做完自己先休一週的規則都拿掉（選「一起拿掉」），只留體力不到 45   // v17.20：做完工作要不要先休息
const feelDanger = (h, D) => danger(ratio(h, D) * (h.overconf || 1) / (lossAverse(h) ? 1.25 : 1));   // 他自己覺得的危險度
const winP = r => clamp(1.1 * r - .28, .01, .97);   // v17.21：勝率照戰力比走，拿掉 20% 保底（0.3→5%、0.5→27%、0.85→66%、1.3→97%）
const RISK_MUL = [1, 1.6, 2.0];   // v18：九死一生 ×2.5 → ×2.0（模擬第二輪）   // 安全／有風險／九死一生 的收穫倍率
// v2：經紀人的名聲與事務所
// v16：15 級、5 個階段（起步／地方／王都／王國／大陸），每階段 3 級
const RANKS = [[0, '無名小事務所'], [60, '街角經紀人'], [150, '新銳經紀人'],
  [300, '地方名經紀'], [500, '地方龍頭'], [800, '公會特約事務所'],
  [1200, '王都經紀公司'], [1800, '王都名門'], [2600, '王室御用經紀'],
  [3600, '王國首席經紀'], [5000, '傳說經紀人'], [7000, '英雄之家'],
  [10000, '大陸聯合經紀'], [14000, '萬國名門'], [20000, '不朽名門']];
const STAGES = ['起步', '地方', '王都', '王國', '大陸'];
const stageOf = (r = rankOf()) => Math.floor(r / 3);
const ofStage = () => { const p = S && S.f5P && S.f5P.find(x => x.k === 'rank'); return p && !(typeof LFE !== 'undefined' && LFE && LFE.k === 'rank' && LFE.c >= 3700) ? stageOf(p.r0) : stageOf(); };   // §H2-演 事務所外面那棟房子：升格的招牌還沒送來，先維持原來的樣子
const rkx = () => rankOf() / 2;   // 報酬、罰款、價格的倍率用：大致對上舊版 5 級的刻度，往上延伸到 7
const rankName = (r = rankOf()) => RANKS[r][1];   // v19.0：惡名高不再換黑名字、外觀不變（H5 惡-4）
// 各級解鎖（索引從 0 開始）
const UNLOCK = { contract:1, moreAg:2, intel:4, nominate:5, royal:8, draftPass:9, coach:11, abroad:12, foreign:13, legend:14 };
const hasU = k => rankOf() >= UNLOCK[k];
// §H3-6 設施 6 級：第 4 位勇者起、走到魔王城、那一間已經 5 級（情報站、交誼廳、招待所、後院）。固定價，之後好調；其他地方用設施等級算加成的，最多照 5 級算（facEf）
const FAC6_P = { gym:42700, lounge:48700, intel:54800, guest:60900 };
const facSix = k => !!FAC6_P[k] && !!S && (((S.office || {})[k] || 0) >= 6 || (S.build && S.build.k === k && S.build.was >= 5) || (S.gen || 1) >= 4 && topZ() >= 6 && ((S.office || {})[k] || 0) >= 5);
const facEf = k => Math.min(5, ((S && S.office) || {})[k] || 0);
const officeMax = k => k === 'dorm' ? (rankOf() >= 10 ? 3 : rankOf() >= 6 ? 2 : rankOf() >= 3 ? 1 : 0) : k === 'guest' && rankOf() < 4 ? 0 : hasU('coach') || topZ() >= 4 ? (facSix(k) ? 6 : 5) : hasU('royal') || topZ() >= 3 ? 4 : 3;   // v19.9（設-4）：員工宿舍第 4／7／11 級；招待所第 5 級開放
// 資金調緊（方絢 12/23）：走到礦坑開 4 級、走到海岸開 5 級（名聲先到也照舊開）。到上限時小卡寫要走到哪裡才會再開
const facWait = () => officeMax('gym') < 4 ? '走到礦坑才能再升' : '走到海岸才能再升';
// v22.16（開發者 12/15「關於事務所建築的討論」，草圖 docs/草圖/事務所建築/）：留五間——情報站、徒弟的房間、交誼廳（廚房併進來當吧台）、招待所、後院訓練場；醫務室拿掉，改成捐錢給村裡的診所（CLINIC）
// 每升一級房間裡多一樣看得到的東西；每升一級 ×2.5；每間每級每月維護 5 金
const OFFICE = {
  intel: { n:'情報站', base:900, d:['鴿子信箱和布告牆：每個月鴿子帶一封情報信回來', '村裡的眼線：交情好的村民來報消息，跑業務的交情算高一級', '地圖桌：對手來挖角、報上要出醜聞，你會提早知道', '線索櫃：故事線下一章等得短一半', '勇者檔案櫃：他偷偷接私活、喊冤說謊，你馬上看得出來', '感謝信牆：鴿子帶回他幫過的人的消息'] },
  dorm:  { n:'徒弟的房間', base:500, max:3, d:['床和書桌：徒弟住進來，學得快（一年約 2 級）', '武器架：徒弟接班時多帶師父一個特點', '窗台練習角：徒弟學得更快（一年約 3 級）'] },
  lounge:{ n:'交誼廳', base:800, d:['小吧台：請喝一杯在這裡喝，比酒館便宜、更紓壓', '牌桌：他會約村民朋友、戰鬥夥伴來喝酒打牌', '爐灶：你煮宵夜給他；壓力很高的晚上他會自己來睡沙發', '暖爐沙發區：一次可以約兩個朋友', '每年一次派對：全村的人都來，交情一起漲', '歷代合照：牆上掛你帶過的每一位'] },
  guest: { n:'招待所', base:1000, d:['一間客房：請吃飯改成請客戶來住，你陪吃晚餐，交情多五成', '兩間：交情好的客戶會自己帶 S 級案子上門', '貴賓房：貴族、王室的客戶會親自來住', '外國客人房：跨國客戶來住，帶來國外的案子', '頂樓套房：故事線最後一章，神秘客人上門', '家人的房間：老家的人每年來住幾天'] },
  gym:   { n:'後院訓練場', base:700, d:['木樁：他有空就自己來後院練，升級快一點', '箭靶：練得更有效', '對練場：傭兵或熟人來跟他對打，徒弟也跟著練', '場地整平：練完不那麼累', '每年一次院內比武：村民來看，打贏了名聲漲', '歷代木劍架：前代回來陪他練一個下午'] },
};
// §H3-2 村裡的診所：事務所捐錢升級（方絢 12/26「15 級，約 25 萬金」）：第 1 級 1,040 金、每級約 ×1.343，捐到滿共約 25 萬金。第 3、6、9、12、15 級＝以前的第 1～5 級，中間的級數一點一點加上去
//   fee 急救費打幾折；躺床少幾週 clinicBed；大喊求救救回來的機會 clinicHelp；免費治舊傷隔幾年一次 clinicFreeY
const CLINIC = { n:'村裡的診所', base:800, mul:1.343, max:15, rehab:9, fee:[1, .95, .9, .85, .8, .75, .7, .65, .6, .55, .53, .52, .5, .48, .47, .45], d:[
  '先搭好病床架：重傷三次有一次少躺 1 週、急救費 95 折', '病床鋪上床墊：重傷三次有兩次少躺 1 週、急救費 9 折', '加一張病床：重傷少躺 1 週、急救費 85 折',
  '搬來空的藥櫃：少躺 1 週，三次有一次少躺 2 週、急救費 8 折', '藥櫃補一半：少躺 1 週，三次有兩次少躺 2 週、急救費 75 折', '藥櫃補滿：少躺 2 週、急救費 7 折',
  '打好復健室的地基：少躺 2 週，三次有一次少躺 3 週、急救費 65 折', '砌好復健室的牆：少躺 2 週，三次有兩次少躺 3 週、急救費 6 折', '復健室：少躺 3 週、急救費 55 折，可以陪他來做復健',
  '門口擺好看診的椅子：三次有一次少躺 4 週、倒下大喊求救時救回來的機會多 5%、急救費 53 折', '醫生的包包先送到：三次有兩次少躺 4 週、救回來的機會多 10%、急救費 52 折', '多請一位醫生：重傷只要躺 1 週、救回來的機會多 15%、急救費 5 折',
  '門口釘上木頭招牌：每三年免費治好一個舊傷、急救費 48 折', '招牌漆成金色：每兩年免費治好一個舊傷、急救費 47 折', '門口掛上事務所的名字：每年一次免費治好一個舊傷、急救費 45 折'] };
const clinicLv = () => (S && S.clinicLv) || 0;
const clinicBed = (l = clinicLv()) => Math.floor(l / 3) + (l % 3 && chance(l % 3 / 3) ? 1 : 0);   // 重傷少躺幾週（最少還是躺 1 週）；中間的級數照機會多 1 週
const clinicHelp = (l = clinicLv()) => Math.max(0, Math.min(3, l - 9)) * .05;
const clinicFreeY = (l = clinicLv()) => l >= 15 ? 1 : l >= 14 ? 2 : l >= 13 ? 3 : 0;
const drinkC = () => (S && S.office && S.office.lounge || 0) >= 1 ? 50 : 80;   // 請喝一杯：交誼廳有吧台就在事務所喝，比較便宜
const donR = c => { const u = c < 10000 ? 10 : 100; return Math.round(c / u) * u; };   // 捐款價錢取整：一萬以上取到百位
const clinicCost = l => donR(CLINIC.base * Math.pow(CLINIC.mul, l) * FAC_P);
// §E3-3 鐵匠鋪捐款（方絢 12/26「30級 40萬」）：30 級，第 1 級 650 金、每級約 ×1.1675，捐到滿共約 40 萬金。第 N 級的機率＝以前 15 級時的第 N÷2 級，第 30 級＝以前的第 15 級
//   每 6 級換一個顏色：招牌上的鐵砧、鐵鎚圖示 1～6 綠、7～12 藍、13～18 紫、19～24 金、25～30 紅
const SMITHY = { n:'村裡的鐵匠鋪', base:500, mul:1.1675, up:.04, max:30, knee:24, col:['銀色', '綠色', '藍色', '紫色', '金色', '紅色'] };
const smithLv = () => (S && S.smithLv) || 0;
const smithCost = l => donR(SMITHY.base * Math.pow(SMITHY.mul, l) * FAC_P);
const smTier = (l = smithLv()) => Math.ceil(l / 6);
const smLvRow = (row, lv = smithLv()) => { if (!lv) return row; const s = Math.min(SMITHY.knee, lv) * SMITHY.up, r = row.slice(), top = row[5] > 0 ? 5 : 4; for (let i = 0; i < top; i++) { const m = row[i] * s; r[i] -= m; r[i + 1] += m; }
  if (lv > SMITHY.knee) { r[1] += r[0]; r[0] = 0; const e = (lv - SMITHY.knee) * SMITHY.up, q = r.slice(); for (let i = 1; i <= 3; i++) { const m = q[i] * e; r[i] -= m; r[i + 1] += m; } }   // 每級每種顏色 4% 往上跳一色；25 級起普通 0%（全變優良），25～30 級每級優良、菁英、英雄再各 4% 往上跳
  return r; };
const OFFICE_MAX = 3;
// v6：事務所任務（替事務所賺名聲，勇者拿得很少）
const AGT = {
  endorse:{ n:'商會代言',          days:1, fame:12, gold:400,  z:-1, d:'拍廣告、站台。很安全，但重視獨立的人會覺得丟臉' },
  variety:{ n:'綜藝節目通告',      days:1, fame:15, gold:300,  z:-1, d:'上節目耍寶。外向的人很樂，內向的人很痛苦' },
  meet:   { n:'粉絲見面會',        days:1, fame:10, gold:250,  z:-1, d:'簽名握手好幾個小時，內向的人會累壞' },
  arena:  { n:'鬥技場表演賽',      days:1, fame:20, gold:900,  z:-1, dk:[.75, 1.05], d:'觀眾想看流血，可能受傷' },
  trial:  { n:'煉金公會新藥試驗',  days:1, fame:15, gold:1200, z:-1, d:'報酬很好，但健康會受損，可能留下後遺症' },
  border: { n:'王國徵召：駐守邊境', days:4, fame:60, gold:1500, z:2, dk:[.8, 1.15], d:'名聲很大，但連續好幾天不能回家，非常累' },
  hunt:   { n:'限期討伐：荒地魔獸群', days:2, fame:45, gold:2000, z:2, dk:[1.1, 1.6], d:'很可能九死一生，但事務所會一戰成名' },
  exam:   { n:'升格考核', days:2, fame:30, gold:800, z:2, d:'公會認可的考核：升級要的條件都到了以後，開通新的一層或新的一區就算過（v22.46）' },
  // v17.90 新任務（開發者 11/27 選 2、3、4、6、7、8、9、10；req＝畫面上當委託顯示）
  smith:  { n:'鐵匠鋪代言試刀', days:1, fame:8,  gold:250, z:-1, d:'在鐵匠鋪門口試新刀。跟鐵匠的交情變好' },
  coach:  { n:'公會新人教練',   days:1, fame:8,  gold:300, z:-1, d:'在鬥技場教新人。勇者經驗增加，之後比較容易招到新人' },
  charity:{ n:'慈善義賣',       days:1, fame:10, gold:60,  z:-1, d:'在廣場義賣做公益。錢很少，但口碑變好、惡名淡化' },
  banquet:{ n:'王都晚宴',       days:1, fame:40, gold:400, z:-1, d:'王國貴族的晚宴，20:00～24:00。名聲很大，想出名的人很開心' },
  herb:   { n:'採集藥草',       days:1, fame:3,  gold:150, z:0, req:1, d:'在草原或森林採草藥，不太需要打。之後半年診所的藥水（三種，含自己做）都打七折' },
  harvest:{ n:'秋收幫忙',       days:1, fame:3,  gold:120, z:0, req:1, d:'9～10 月才有。幫村子割稻，全村的人交情 +1' },
  patrol: { n:'夜間巡邏',       days:1, fame:5,  gold:200, z:-1, req:1, d:'20:00～02:00 提燈巡村子，有機會抓到小偷' },
  // v21.17（夜-2，開發者 12/9「可以為了賺錢熬夜，多增加一點夜間任務」）：三種夜班，跑業務談得到（村民、地下勢力）
  guardWh:  { n:'守貨棧',     days:1, fame:4,  gold:300, z:-1, req:1, d:'21:00～04:00 守驛馬車站的貨，三成會有小偷' },
  bouncer:  { n:'酒館顧場子', days:1, fame:3,  gold:200, z:-1, req:1, d:'20:00～01:00 顧酒館，四成會有醉漢鬧事' },
  graveWatch:{ n:'墓園守夜',  days:1, fame:6,  gold:500, z:-1, req:1, d:'22:00～04:00 守墓園，會有亡靈爬出來，比較危險' },
};
const Q_MAX = 10;   // v22.35（開發者 12/16「排程現在只能四個任務，太少了，增加到10個」）
// 先放著的那件（回老家、受傷）他回來後先做：排程的其他件往後排，這件自己也畫在格子上
const parkLen = h => h.offMis && !h.mission ? Math.max(1, h.offMis.o.estW || (h.offMis.o.z === 0 && ['escort', 'guard'].includes(scnType(h.offMis.o)) ? 1 : h.offMis.days) || 1) : 0;
const parkAt = h => 1 + (h.bedDays || 0) + (h.visit || 0) + (h.goneDays || 0);
function etaList(){ if (typeof qSort === 'function') qSort(); const h = H(); let off = h.act === 'mission' ? Math.max(1, typeof actWk === 'function' ? actWk(h) : h.actDays) : parkAt(h) + parkLen(h);   /* §K5 v22.90（五局試玩 v22.89：點 3 月第 2 週排休息，排到第 3 週）：委託剩 N 週＝這週起 N 格（sim.js 週初扣 actDays、做完當週接著做下一件），原本多算一週、排程中間空一格 */
  const fx = S.queue.filter(it => it.kind === 'rest' && it.wk != null).sort((a, b) => a.wk - b.wk), ot = S.queue.filter(it => !fx.includes(it)), at = new Map(); let cur = dk() + off;   // v22.88：指定週的休假照那週排，其他的照順序填前面的空週（跟他實際怎麼做一樣）
  while (fx.length || ot.length) { if (fx.length && (fx[0].wk <= cur || !ot.length)) { const it = fx.shift(), st = Math.max(cur, it.wk); at.set(it, st); cur = st + 1; } else { const it = ot.shift(); at.set(it, cur); cur += estDays(h, it); } }
  return S.queue.map(it => at.get(it)); }
// v22.88（檢查員）：指定週、還沒到的休假＝排程上有，但現在還不能做；「排程有沒有東西」「有沒有排休」都不算它
const qRestLater = it => !!it && it.kind === 'rest' && it.wk != null && it.wk > dk();
const qNowAny = () => (S.queue || []).some(it => !qRestLater(it));
// 新排一件委託大約第幾週做完（指定週的休假不算在前面，除非它卡在中間）
function qEndWk(h){ const e = etaList(); let end = dk() + (h.act === 'mission' ? Math.max(1, typeof actWk === 'function' ? actWk(h) : h.actDays) : 1); S.queue.forEach((it, i) => { if (!(it.kind === 'rest' && it.wk != null)) end = Math.max(end, e[i] + estDays(h, it)); /* v23.10：跟格子上畫的同一個週數（原本用委託本來的週數，會說成 13 週後才輪到） */ }); S.queue.forEach((it, i) => { if (it.kind === 'rest' && it.wk != null && e[i] < end) end++; }); return end; }   // v21.28：排程照週排，回傳的是第幾週（dk）
const dueTxt = u => { const n = u - S.day; return n <= 0 ? '這個月截止' : n === 1 ? '下個月截止' : `期限剩 ${n} 個月`; };
const AG_GATE = [0, 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 17, 20, 24];   // 升格需要的代表作（完成的事務所任務）數
// v21.24（12/10 的舊錢-5，後期，開發者 12/10 依推薦「後期也要有賺錢壓力」）：他走得越遠，事務所的開銷越大（公會會費、補給、情報、人手）；照最深打開的地區
const DEF_LOSS = [300, 600, 1000, 1500, 2000, 2500, 3000];   // v21.26（12/10 的舊錢-5，甲）：怪物潮沒守住的重建費照走到哪一區（原本一律 1500，前期等於一百個月開銷）
const defLoss = () => DEF_LOSS[typeof topZ === 'function' ? topZ() : 0] || 1500;
const UPK_Z = [0, 0, 0, 500, 1250, 1900, 2500];   // 草原到荒地不加；礦坑起每月多付（方絢 12/22：原本荒地的 300 改成王都分部房租，租了才付，之後的付差額）
// §G3
// 多付的開銷看哪一區：走到的最高區；接手的新人打不動那麼遠，就照他接得到案子的最高區算（方絢 12/23 資金調緊，免得新人一接手就養不起）
const upkZ = () => { const z = topZ(); return z > 2 && S.hero && typeof caseTop === 'function' ? Math.min(z, caseTop()) : z; };
const upkeep = () => Math.round(10 + rkx() * 18 + Object.values(S.office).reduce((a, b) => a + b, 0) * 5 + (typeof zgUpk === 'function' ? zgUpk(upkZ()) : 0));
// v6：勇者的私人醜聞（看個性決定比較會出哪一種）
const SCANDALS = [
  { k:'ug', n:'檯面下的事曝光', w:() => 0, t:h => h.ugExpT || `${h.name}接了檯面下的案子，消息傳了出去`, fame:50 },   // v19.21（惡-6）：地下的案子出包、會加惡名
  { k:'affair', n:'緋聞',     w:h => youth(h) || famNoLove(h) /* §B7 */ ? 0 : (hx(h, 'X') * .5 + dw(h, 'romance')) * (h.partner ? 1.2 : .6), t:h => `${h.name}被拍到跟人分吃一串糖葫蘆，走了三條街`, fame:25 },
  { k:'drunk',  n:'酒後鬧事', w:h => youth(h) ? 0 : hx(h, 'E') * (h.act === 'drink' ? 2 : .6) + (hasP(h, 'drinker') ? .5 : 0), t:h => `${h.name}在酒館喝醉，砸壞了桌椅`, fame:20 },
  { k:'fight',  n:'吵架鬧大', w:h => (1 - hx(h, 'A')) * .9, t:h => `${h.name}在市集跟人吵架，弄翻了攤子`, fame:30 },
  { k:'bribe',  n:'收禮沒說', w:h => (1 - hx(h, 'H')) * .9, t:h => `${h.name}被發現收了商會的禮物，沒有跟公會說`, fame:40 },
  { k:'noshow', n:'放鴿子',   w:h => (1 - hx(h, 'C')) * .7, t:h => `${h.name}沒出席答應好的商會活動`, fame:15 },
  // v21.50 少年：另有 prank 玩過頭、crush 少年緋聞（js/youth.js 加進來）
  { k:'fraud',  n:'介紹到假貨', w:h => { const m = npc('marco'); return m && m.alive && m.aff >= 40 ? 1.2 : 0; }, t:h => `${h.name}介紹朋友去跟旅行商人阿可買東西，結果是假貨`, fame:45 },
];
const officeCost = (k, l) => l === 5 && FAC6_P[k] ? FAC6_P[k] : Math.round(OFFICE[k].base * Math.pow(2.5, l) * FAC_P / 10) * 10;   // v19.9（設-3）：每升一級 ×2.5
const NPC_POOL = [['麵包店的', '小蜜', 'f', .1], ['神殿見習生', '阿諾', 'm', .15], ['獵人', '阿森', 'm', .3], ['花店的', '小薇', 'f', .1], ['旅館的', '阿頓', 'm', .1], ['藥師', '小芙', 'f', .1],
  ['農家的', '阿巴', 'm', .2], ['裁縫店的', '小緹', 'f', .1], ['吟遊詩人', '阿羅', 'm', .1], ['牧場的', '小蓓', 'f', .15]];
// v8：村子裡有功能的人
const CAST = () => [
  { id:'guild', title:'公會櫃台', name:'小琪', sex:'f', role:'guild', age:24, pw:0 },
  { id:'priest', title:'神殿祭司', name:'茵祭司', sex:'f', role:'priest', age:46, pw:.2 },
  { id:'mayor', title:'村長', name:'老霍', sex:'m', role:'mayor', age:63, pw:0 },
  { id:'reporter', title:'《勇者週報》記者', name:'阿柯', sex:'m', role:'reporter', age:29, pw:.05 },
  { id:'fan', title:'崇拜勇者的小孩', name:'小皮', sex:chance(.5) ? 'm' : 'f', role:'fan', age:10, pw:0 },
  { id:'merc', title:'傭兵', name:'鐵牙', sex:'m', role:'merc', age:34, pw:.4 },
  { id:'rival2', title:'銀月經紀社的勇者', name:pick(['小希', '小露', '小娜']), sex:'f', role:'rival2', age:21, pw:.35 },
];
const AGE0 = { tao:38, chen:55, rival:20, marco:41 }, PW0 = { tao:.1, chen:.25, rival:0, marco:0 };
const ROLE_FX = { pupil:'跟著勇者學的徒弟，不跟出門、不幫打',
  tavern:'去酒館喝酒會變熟', smith:'強化裝備（要素材）', villager:'可能和勇者談戀愛',
  guild:'朋友時：委託報酬 +10%', gmaster:'朋友時：每個月可以換一批委託', post:'朋友時：那一區採集工薪水便宜 10%', merboss:'朋友時：跑業務的馬車車費半價', nbearl:'朋友時：找貴族的花費便宜 20%', ugrat:'朋友時：地下案子的惡名少漲 20%', priest:'朋友時：倒下比較容易被救回、救治費 -15%，探病時傷好得快',
  mayor:'朋友時：守村比較容易成功；偶爾請事務所捐款', reporter:'交情好：醜聞傷害 -30%，偶爾寫專題；交情差：醜聞更傷',
  fan:'勇者心情低落時會來打氣；長大後可能想當勇者', merc:'付錢就能一起出任務', rival:'同期的競爭對手', rival2:'交情好可以一起出任務',
  merchant:'來路不明的商人', elder:'前代勇者：可以帶他一起出任務',
};
const mkNpc = (o, aff) => ({ ...o, aff, alive:true, hex:rollHex() });
const dateable = n => n.alive && !n.gone && !n.nodate && ['villager', 'guild', 'reporter', 'merc'].includes(n.role) && !n.mate && (n.age || 25) < 45;
const isFr = id => { const n = npc(id); return !!(n && n.alive && n.aff >= 50); };
// v18.55（12/2 開發者「夥伴若有戰鬥職業，可以協助攻擊，若不是戰鬥職業的村民，則增加勇者的能力數值」「要有冷卻」）：
// 戰鬥職業（傭兵、銀月的勇者、前代勇者、獵人）：任務中每次交手自己打一下（勇者攻擊 × 他的強度 pw）；
// 其他人：不打，照職業加勇者一項能力（數值 ＝ pw × COMP_UNIT）；帶出去一次，回來後休息 COMP_CD 個月才能再帶
const COMP_CD = 2;
const compFights = n => !!n && (['merc', 'rival2', 'elder'].includes(n.role) || n.title === '獵人');
const COMP_UNIT = { hpp:100, reg:40, eva:50, df:60, aspd:80, hit:60, cri:60, cmb:60, atkp:60 };
const compBuffK = n => ({ priest:'reg', reporter:'cri', fan:'cmb', tavern:'hpp', smith:'atkp' })[n.role] || ({ '麵包店的':'hpp', '神殿見習生':'reg', '花店的':'eva', '旅館的':'hpp', '藥師':'reg', '農家的':'df', '裁縫店的':'df', '吟遊詩人':'aspd', '牧場的':'hit' })[n.title] || 'hpp';
const compBuff = n => { const k = compBuffK(n); return [k, Math.max(1, Math.round((n.pw || .1) * COMP_UNIT[k]))]; };
const compBuffTxt = n => { const [k, v] = compBuff(n); return k === 'atkp' ? `攻擊 +${v}%` : k === 'hpp' ? `血量 +${v}%` : `${STAT_N[k]} +${v}`; };
function compApply(s, n){   // 非戰鬥的夥伴：把加成放進能力（上限照舊）
  if (!n || compFights(n)) return s; const [k, v] = compBuff(n), o = Object.assign({}, s);
  if (k === 'atkp') o.atk *= 1 + v / 100; else if (k === 'hpp') o.hp *= 1 + v / 100; else o[k] = Math.min(CAP2[k] || 99, (o[k] || 0) + v);
  return o; }
const compCdLeft = n => Math.max(0, (n && n.compCd || 0) - S.day);
function canComp(n){
  if (!n || !n.alive || n.gone || (n.sick || 0) > dk() || !(n.pw >= .1) || n.dark || n.role === 'rival') return false;
  if (compCdLeft(n) > 0) return false;   // v18.55：剛陪過，要休息
  if (n.role === 'merc') return true;
  if (n.role === 'fan') return (n.age || 0) >= 16 && n.aff >= 50;
  return n.aff >= (n.role === 'elder' ? 30 : 50);
}
const compCost = n => n.role === 'merc' ? Math.round((80 + H().lv * 25) * (n.aff >= 50 ? .7 : 1)) : 0;
const compMul = id => { const n = id && npc(id); if (!n || !n.alive) return 1; if (compFights(n)) return 1 + (n.pw || 0);   // 戰鬥夥伴：多一份攻擊
  const h = H(), s = hStats(h); return power2(h, compApply(s, n)) / Math.max(.01, power2(h, s)); };   // v18.55：村民＝加能力換算成戰力
const canFightComp = o => o.D && !o.ug && (!o.ag || ['border', 'hunt', 'exam'].includes(o.ag));   // v18.55：檯面下的案子不能帶夥伴
const RIVAL_AG = ['金獅事務所', '銀月經紀社'];
function makeNpcs(){
  const pool = [...NPC_POOL].sort(() => Math.random() - .5).slice(0, 3);
  const n = [{ id:'tao', title:'酒館老闆', name:'小莎', sex:'f', role:'tavern' }, { id:'chen', title:'鐵匠', name:'老葛', sex:'m', role:'smith' }];
  pool.forEach((q, i) => n.push({ id:'v' + i, title:q[0], name:q[1], sex:q[2], role:'villager' }));
  n.push({ id:'rival', title:'金獅事務所的勇者', name:pick(['阿雷', '阿凱', '阿亞', '小蒂']), sex:'m', role:'rival' });
  n.push({ id:'marco', title:'旅行商人', name:'阿可', sex:'m', role:'merchant', dark:1 });
  pool.forEach((q, i) => { n[2 + i].pw = q[3]; n[2 + i].age = ri(19, 28); });
  n.forEach(x => { if (x.age == null) x.age = AGE0[x.id]; if (x.pw == null) x.pw = PW0[x.id]; });
  n.push(...CAST());
  n.forEach(x => { x.aff = x.role === 'rival' ? 0 : x.role === 'rival2' ? 10 : ri(5, 25); x.alive = true; x.hex = rollHex(); });
  const m = n.find(x => x.id === 'marco'); m.hex.H = 5; m.hex.A = 30; m.aff = 10;
  return n;
}


// ================= v17.29：回饋特效（跳字、Lv UP），畫在地圖上，見 map.js 的 drawFx =================
const FXQ = [];
function fxPop(text, kind = 'gold'){
  if (typeof offline !== 'undefined' && offline) return;            // 背景補算的日子不演
  if (typeof pref !== 'undefined' && !pref.fx) return;              // 跟設定裡的「互動飄字」一起開關
  if (kind === 'lv' && typeof turnLv === 'function' && turnLv(text)) return;   // §F4-序：交委託時升級，布條等看板收掉（js/turn.js）
  const now = performance.now(), live = FXQ.filter(f => f.kind !== 'lv' && now - f.t < f.dur).length;
  FXQ.push({ t:now, text, kind, dur:kind === 'lv' ? 2300 : 1500, n:live % 3 });
  if (FXQ.length > 12) FXQ.shift();
}
// v22.21（開發者 12/16「他自己買東西的時候，現在是說出文字，改成出現藥水圖示+幾 金錢圖示-幾」）：頭上一顆一顆彈出小牌子，畫在 map.js drawFx 的 'buy'
// items：[{ ic:'照顧', t:'+3' }, …, { ic:'金幣', t:'-120', bad:1 }]；沒有圖示的（嗜好）用 nm 寫字。不跟「飄字」設定一起關，因為這是他買了什麼的唯一畫面
function buyFx(items){
  if (typeof offline !== 'undefined' && offline) return; if (!items || !items.length) return;
  FXQ.push({ t:performance.now(), kind:'buy', items, dur:2600 + 220 * (items.length - 1), n:0 });
  if (FXQ.length > 12) FXQ.shift();
}
