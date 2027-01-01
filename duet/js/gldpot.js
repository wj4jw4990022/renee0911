// §D3-3a 公會送藥水（方絢 12/22「第二個月免費補到五瓶是憑空出現嗎？還是有什麼比較自然的方式」→ 事件順序表、草圖「可以」）
// 前兩個月（第一代）：他下班走回村子時，驛站小弟背著公會的紅藥箱從村口跑來，打開事務所門邊的藥水櫃，一瓶一瓶放上架；
// 櫃子加他身上的補到紅 5、藍 3（不越堆越多）。他照原本「先拿櫃子的」走去拿（wallet.js errTick，現有動畫）。
// 第一次拿時說一次「公會照顧新人……」，第 3 個月第一次下班說一次「之後要自己買了」；兩句都等卡片、教學框、問題、頭上泡泡收掉，跟前一句隔 2 小時。
// 草圖：專案資料夾 草圖/公會送藥水_草圖.png；事件順序表：試玩紀錄/試跑_v2308_1222/事件順序表_公會送藥水.md
const GP_W = { h:5, m:3 }, GP_SPD = 80, GP_PUT = .35;   // 補到幾瓶；小弟跑的速度（他走路約 50）；放一瓶幾秒
const GP_L1 = '公會照顧新人，前兩個月天天送藥水。';
const gpOn = () => !!(S && (S.gen || 1) === 1 && S.day < 2);
const gpHave = (h, t) => t === 'h' ? (h.pots || 0) + (h.potM || 0) + (h.potL || 0) : (h.mpPots || 0) + (h.mpM || 0) + (h.mpL || 0);
const gpBox = t => [0, 1, 2].reduce((a, i) => a + (potBox()[potKey(t, i)] || 0), 0);
let GPV = null;   // 小弟這一趟畫面上的位置（只在這次開著的頁面；存檔只記 S.gp 這一天送了沒、還要放幾瓶）
const gpPend = () => !!(S && S.gp && S.gp.day === dk() && !S.gp.put);   // 還沒放完：他到了櫃子前面先等
// 現在能不能講那一句（跟新手其他的話同一套規矩）
const gpFree = () => !offline && !S.paused && !S.q && !S.bq && !(typeof tutCur !== 'undefined' && tutCur) && !(S.tut && (S.tut.line || S.tut.fk))
  && (typeof t1Free !== 'function' || t1Free()) && !(typeof popBusy === 'function' && popBusy()) && !(typeof uiBusy === 'function' && uiBusy())
  && (typeof t1LineVis !== 'function' || t1LineVis()) && !isAsleep() && !document.querySelector('#pop.on') && !S.agOut && !(typeof DR !== 'undefined' && DR) && !(typeof LFE !== 'undefined' && LFE);   // 檢查員 B：大事對話、小劇場、你出門時先不講
function gpSay(t){ TALKN++; try { say(t); } finally { TALKN--; } if (typeof t1Gap === 'function') t1Gap(); }   // 檢查員 8：也寫進訊息列
// 他從櫃子拿完：第一次講公會那句（講了就不講原本拿完那句）；回傳 true＝講了
function gpSayBox(h){ if (!gpOn()) return false; if (!S.gpS1 && S.gp && gpFree()) { S.gpS1 = 1; gpSay(GP_L1); } return true; }   // 檢查員 2：前兩個月是公會補的，不講原本「櫃子空了／謝啦老闆」那組
// 每一格（村子的 vilTick 後面）：該不該叫小弟出發、小弟跑到哪、第 3 個月那句
function gpTick(dt, now, rt){ const h = H(); if (!h || offline) return;
  const hr = hourOf(), inV = heroMapRaw(h) === 'vil', alive = !['dead', 'retired', 'left', 'dying'].includes(h.act);
  gpAskTick(h, hr, inV, alive);
  if (!gpRun()) { if (GPV && GPV.ph !== 'back') { GPV.ph = 'back'; GPV.tb = 1; } if (!GPV) return; }
  else if ((!S.gp || S.gp.day !== dk() || S.gp.am && S.gp.put /* 早上臨時送過一趟，傍晚照樣再補 */) && inV && alive && hr >= 12 && hr < 21.5 && (V.lastRaw === 'vil')) {   // 今天第一次：他回到村子（或一直在村子，到了下午）
    if (hr >= 15 || V.x === VD.gate) { const n = gpOn() ? { h:Math.max(0, GP_W.h - gpHave(h, 'h') - gpBox('h')), m:Math.max(0, GP_W.m - gpHave(h, 'm') - gpBox('m')) } : gpPayN(h, 1);
      S.gp = { day:dk(), n, put:n.h + n.m ? 0 : 1 }; GPV = null; } }
  if (!gpPend()) { if (GPV && GPV.ph !== 'back') { GPV.ph = 'back'; GPV.tb = 1; } }
  else if (!GPV) GPV = { x:VD.gate, ph:'go', a:0, t:0, k:S.gp.k || 0, k0:S.gp.k || 0 };   // 剛叫、或重新整理過：從村口出發
  if (!GPV || !BOX_POS) return;
  const sx = BOX_POS[0] - 14, d = S.gp && S.gp.am && gpMornStay() ? rt * 110 /* 他在門口等的時候時鐘幾乎停住，小弟照真實秒數跑 */ : dt * GP_SPD;
  if (GPV.ph === 'go') { GPV.a = Math.min(1, GPV.a + rt / .4); GPV.x = Math.max(sx, GPV.x - d); if (GPV.x <= sx) { GPV.ph = 'put'; GPV.t = 0; } }
  else if (GPV.ph === 'put') { GPV.t += rt; const L = gpList(), k = Math.min(L.length, GPV.k0 + Math.floor(Math.max(0, GPV.t - .6) / GP_PUT));   // 檢查員 5：放上架照畫面的秒數，快轉也看得到一瓶一瓶
    while (GPV.k < k) { const t = L[GPV.k], pp = potP();   // 落到架上那一刻才真的進櫃子；第 3 個月起這一刻才扣錢（檢查員 6：重新整理、中途關掉不會多放、白扣）
      if (!gpOn() && S.gpPay === 1) { if ((S.gold || 0) < pp) { GPV.k = L.length; break; } S.gold -= pp; finAdd('pot', -pp, '藥水 1 瓶'); }
      GPV.k++; S.gp.k = GPV.k; const kk = potKey(t, 0); potBox()[kk] = (potBox()[kk] || 0) + 1; }
    if (GPV.k >= L.length && GPV.t > .6 + (L.length - GPV.k0) * GP_PUT + .5) { S.gp.put = 1; GPV.ph = 'back'; GPV.tb = 0; if (typeof renderAll === 'function') renderAll(); } }
  else if (GPV.ph === 'back') { GPV.tb = (GPV.tb || 0) + rt; if (GPV.tb < .35) return; GPV.x += d; if (GPV.x >= VD.gate) GPV.a = Math.max(0, GPV.a - rt / .4); if (GPV.a <= 0) GPV = null; } }
const gpList = () => { const n = S.gp ? S.gp.n : { h:0, m:0 }, L = []; for (let i = 0; i < n.h; i++) L.push('h'); for (let i = 0; i < n.m; i++) L.push('m'); return L; };
// 畫小弟（世界座標；村子前景畫完之後）
function gpDraw(now){ if (!GPV || !BOX_POS || offline) return; const y = V_WALK + VOFF[0], x = Math.round(GPV.x), [cx, gy] = BOX_POS;
  const hw = 180 / cam.z; if (x < cam.x - hw - 30 || x > cam.x + hw + 30) return;
  const mv = (GPV.ph === 'go' || (GPV.ph === 'back' && GPV.tb >= .35)) && G_MUL > 0, left = GPV.ph === 'go', hop = mv ? Math.abs(Math.sin(now / 90)) * 1.5 : 0;
  ctx.save(); ctx.globalAlpha = GPV.a; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 6, 2.2, 0, 0, 7); ctx.fill();
  if (GPV.ph !== 'put') prBox(x, y - hop, !left);   // 背在背上
  drawSprite(ctx, PR_P, x, Math.round(y - hop), false, now, { moving:mv, left:GPV.ph === 'put' ? false : left, noEmo:true });
  if (GPV.ph === 'put') { prBox(x + 7, y - 2, false);   // 抱在前面，面向櫃子
    const L = gpList(); for (let i = GPV.k; i < L.length; i++) { const q = (GPV.t - .6 - (i - GPV.k0) * GP_PUT) / GP_PUT; if (q < 0 || q >= 1) continue;   // 從藥箱跳到架上
      const t = L[i], sx0 = x + 8, sy0 = y - 14, tx = cx - 6 + (gpBox(t) % 4) * 3, ty = gy - 24 + ({ h:3, s:10, m:17 }[t] || 3) - 2, e = q * q * (3 - 2 * q);
      boxBottle(sx0 + (tx - sx0) * e - 3, sy0 + (ty - sy0) * e - Math.sin(q * Math.PI) * 10 - 5, t); }
    emoAt('認真', x, y - 24, now); }
  ctx.restore(); }
// 櫃子：小弟放藥水時門打開
{ const o0 = boxOpenAt; boxOpenAt = function(now){ const v = o0(now); if (GPV && GPV.ph === 'put') return Math.max(v, clamp(GPV.t / .45, 0, 1)); if (GPV && GPV.ph === 'back' && GPV.tb < .35) return Math.max(v, 1 - GPV.tb / .35); return v; }; }
{ const v0 = vilTick; vilTick = function(dt0, now){ const r = v0.apply(this, arguments); try { gpTick(dt0 * Math.max(0, Math.min(G_MUL, 30)), now, G_MUL > 0 ? dt0 : 0); } catch (e) { console.error(e); } return r; }; }
{ const f0 = drawVilFront; drawVilFront = function(now){ f0.apply(this, arguments); try { gpDraw(now); } catch (e) { console.error(e); } }; }
// 他下班要不要去拿（試跑：他回村那一刻就決定了去商店，小弟才剛出發；19 點後才回村時原本 20 點後就不去了，隔天身上 0 瓶出門）
// → 今天公會有送：先去櫃子（小弟還在放就站在櫃子前等），拿完才照原本去商店或回家；晚上 9 點半前、有空就去，不等原本下班買東西的時段
{ const e0 = errTick; errTick = function(h, hr){
  if (gpOn() && !offline && S.gp && S.gp.day === dk() && hr < 21.5 && lzFree(h) && !errCall(h)) { let E = errDay(h);
    if ((gpPend() || gpBox('h') + gpBox('m') > 0) && (!E || (!E.gpDone && (E.done || !E.box)))) {
      if (!E || E.done) { ERR_H = null; h.err = E = { day:dk(), box:1 }; } else if (!E.got) { E.box = 1; E.bx = 0; ERR_H = null; } }
    if (E && E.box && !E.bx && !E.bt && gpPend() && errAtK(h, 'office')) return true;   // 小弟還在放：站在櫃子前面等
    const r = e0(h, hr); if (E && E.bx) E.gpDone = 1; return r; }
  return e0(h, hr); }; }
// §D3-3b 第 3 個月起的藥水錢（方絢 12/22「可以」：他自己開口問；答應後事務所只補紅藥水到 5 瓶，事務所也沒錢就少補；喝完、血又少就提早回村 combat.js）
// 事件順序表：試玩紀錄/試跑_v2308_1222/事件順序表_第3個月藥水錢.md（藍藥水、他自己的錢那兩題照協調後的定案：只補紅的、開著就由事務所出）
const GP_PAY_H = 5 /* 事務所補到 5 瓶（方絢 12/31，原本 3） */, GP_NEED = 3 /* 帶不到 3 瓶才開口問 */, GP_Q1 = '公會的藥水送到上個月為止，之後要自己買了……可是我剛開始工作，身上的錢還不夠。可以先幫我出藥水錢嗎？',
  GP_Q2 = '明天的藥水帶不夠，錢也不夠……這次可以幫我出藥水錢嗎？', GP_Q3 = '今天一瓶藥水都沒有，錢也不夠……這次可以幫我出藥水錢嗎？', GP_OPT = ['好，事務所幫你出', '你先自己想辦法'];
const gpRun = () => gpOn() || !!(S && S.gpPay === 1);   // 今天小弟要不要送：前兩個月公會送；之後你答應了由事務所出
// 事務所出：補紅的到 5 瓶，照商店價扣事務所的錢；錢不夠就少補（pay＝真的扣錢）
function gpPayN(h, pay){ const need = Math.max(0, GP_PAY_H - gpHave(h, 'h') - gpBox('h')), pp = potP(), n = Math.min(need, Math.max(0, Math.floor((S.gold || 0) / pp)));
  if (pay && n < need && S.gpShort !== dk()) { S.gpShort = dk(); ev('warn', '藥水', `事務所的錢不夠，只補了 ${n} 瓶血量藥水`); if (!offline && gpFree()) say(n ? `事務所也緊，這次先帶 ${n} 瓶。` : '事務所也緊……這次沒有藥水，我小心一點。'); }
  return { h:n, m:0 }; }
// 明天早上帶得到幾瓶紅藥水出門：身上＋櫃子＋買得起的（shop：今晚已經買過、決定不去買的，就不算再買；沒空去商店的，睡前 sim.js heroShop 會補）
const gpShopOk = h => { const E = errDay(h) || {}; return !E.got && !E.no; };
const gpCan = (h, shop) => { const P = potWant(h); return gpHave(h, 'h') + P.B.filter(x => x.k === 'pots').reduce((a, x) => a + x.n, 0) + (shop && !gpShopOk(h) ? 0 : P.L.filter(x => x.k === 'pots').reduce((a, x) => a + x.n, 0)); };
// 他開口問：第 3 個月第一次下班；之後只要明天帶不到 3 瓶紅的就再問（一個月最多一次）
function gpAskTick(h, hr, inV, alive){ if ((S.gen || 1) !== 1 || S.day < 2 || !S.gp || S.gpPay === 1 || !inV || !alive || h.act === 'bed' || (h.bedDays || 0) > 0 || hr < 17 || hr >= 21.5 || S.q || famHold(h) || famQuiet(h) /* 家裡出事那段時間不提錢 */ || !gpFree()) return;
  if (!S.gpS3) { S.gpS3 = 1; if (gpCan(h) >= GP_NEED) { if (gpCan(h, 1) < GP_NEED) { S.gpS3 = 0; return; }   /* 錢夠，可是今晚不會再去買了：明天傍晚再說 */ S.gpPay = 0; gpSay('公會的藥水送到上個月為止，之後我自己買。'); return; }   /* 檢查員 3：錢包夠就不開口要；第一階段重跑：照買完實際帶得到幾瓶看，不只看錢包 */ S.gpAskM = S.day; ask('gpPay', GP_Q1, GP_OPT.slice(), {}, 1); return; }
  if (S.gpPay === 0 && S.gpAskM !== S.day && gpCan(h) < GP_NEED) { S.gpAskM = S.day; ask('gpPay', GP_Q2, GP_OPT.slice(), {}, 1); } }
QH.gpPay = function(i){ if (typeof t1Gap === 'function') t1Gap();
  if (i === 0) { S.gpPay = 1; const h = H(), need = GP_PAY_H - gpHave(h, 'h') - gpBox('h'), can = Math.floor((S.gold || 0) / potP());
    if (need > 0 && can < need) { S.gpShort = dk(); say(can < 1 ? '謝啦！可是事務所現在也沒錢……等有錢了，小弟再送來。這次我小心一點。' : `謝啦！事務所也緊，這次先補 ${can} 瓶。想讓我自己買，在「倉庫 › 藥水」關掉就好。`); return; }
    say('謝啦！小弟會照樣把藥水送到事務所，錢記在事務所帳上。想讓我自己買，在「倉庫 › 藥水」關掉就好。'); }
  else { S.gpPay = 0; if (i === 1) say('好吧，我自己省著點用。'); } };   // 沒回（時間到）就當不答應，不講話
// 倉庫 › 藥水 最下面的開關（問過才出現）
function gpPayRow(){ if (S.gpPay == null) return ''; const on = S.gpPay === 1;
  return `<div class="ptr"><span class="pti">${IC('金幣', 2)}</span><span class="ptm">藥水錢事務所出 <span class="hq"${TIPA('問號', '藥水錢事務所出', `開著時，他每天回村後，驛站小弟把血量藥水送到事務所的櫃子，補到他身上加櫃子共 ${GP_PAY_H} 瓶，照商店價從事務所扣錢（月結卡「藥水」那行）。事務所的錢不夠就少補幾瓶。關掉就換他自己用錢包買，他會先留房租。`)}>${IC('問號', 2)}</span><small>${on ? `開著：每天補血量藥水到 ${GP_PAY_H} 瓶` : '關著：他自己買'}</small></span><button class="ptg" data-b="po_gp">${on ? '關掉' : '打開'}</button></div>`; }
function gpPaySet(){ S.gpPay = S.gpPay === 1 ? 0 : 1; toast(S.gpPay ? '藥水錢改由事務所出' : '藥水改回他自己買'); renderAll(); if (typeof save === 'function') save(); }
// 離開遊戲時：開著就每天直接補（沒人看，不演小弟）
{ const s0 = heroShop; heroShop = function(){ try { if (offline && S.gpPay === 1 && H() && H().act !== 'bed' && !(H().bedDays > 0) /* 躺床的那幾週不補，跟他自己買的時候一樣 */) { const h = H(), n = gpPayN(h, 1); if (n.h) { const g = n.h * potP(); S.gold -= g; finAdd('pot', -g, `藥水 ${n.h} 瓶`); h.pots = (h.pots || 0) + n.h; } } } catch (e) { console.error(e); } return s0.apply(this, arguments); }; }
// 早上出門前：小弟送來的還在櫃子裡（受傷躺床那幾天送的、昨晚沒空拿），先走去櫃子拿再出門；用原本拿藥水的動畫（wallet.js errTick、map.js boxShow）。回傳 true＝先去櫃子（map.js vilTick）
const gpBig = h => !!h.mission && isFight(h.mission) && nightJob(h.mission) /* 晚上才做的，傍晚沒空去櫃子 */ || h.act === 'mission' && !!h.mission && isFight(h.mission) || h.act === 'hunt' && !!(h.target && h.target.gate || h.gateGo != null);
let GPM = null;   // 這次出門的進度（不存檔）：a 走到櫃子前、t 拿了、done 不用去或拿完了
const gpMornAt = () => !!GPM && !!GPM.a && !GPM.done && !GPM.s && !GPM.q;   // 正站在櫃子前拿（map.js boxOn）
// §D3-3b 早上一瓶紅的都沒有（養傷那幾天沒去商店）、錢又夠：先走去商店買了再出門（第一階段重跑，12/22）。GPM.s＝去商店、GPM.sa 站到店門口、GPM.sb 買好了
// §夜-3d（方絢 1/1「全部照建議改」）：村裡的工作做完才出村的，不管幾點都先補藥水（體力藥水也算）：櫃子有就去拿，還缺就去商店買；21:30 以後商店關了就不去
const gpVil = h => h.vilGo === dk() && heroMap(h) === 'vil' && hourOf() < 21.5 && !hwOn(h) /* 公會送、事務所出、自己買三種都一樣先補 */, gpVilBuy = h => gpVil(h) && !(errDay(h) && h.err.done && !h.err.no) && potWant(h).n > 0;
const gpMorn0 = h => !gpRun() && (h.act === 'hunt' || h.act === 'mission' && !!h.mission && isFight(h.mission)) && !hwOn(h) && (hourOf() < 12 || gpVil(h)) && gpHave(h, 'h') === 0;   // 要出門打怪，身上一瓶紅的都沒有
// §D3-3b 方絢 12/31：藥水不到 3 瓶，謹慎的先去買；膽小、冷靜的當天第二趟出門才先買；急躁的不買就走
const gpLow = h => !gpRun() && h.act === 'hunt' && h.gateGo == null && !hwOn(h) && hourOf() < 17 && gpHave(h, 'h') < GP_NEED && (hasT(h, 'careful') || h.trD === dk() && (hasT(h, 'timid') || hasT(h, 'calm')));
const gpMornNeed = h => gpVilBuy(h) || gpLow(h) && !!S.gpS3 && potWant(h).L.some(x => x.k === 'pots') || !hasT(h, 'rash') && gpMorn0(h) && ((S.gen || 1) !== 1 || !S.gp || !!S.gpS3 || !!S.agOut /* §H9-1a：你不在，問不了，買得起幾瓶先買幾瓶 */ || gpCan(h) >= GP_NEED || famHold(h) || famQuiet(h)) /* 第 3 個月那句還沒講、又買不夠 3 瓶：先開口問（gpMornAsk） */ && potWant(h).L.some(x => x.k === 'pots');
// §D3-3b 早上一瓶紅的都沒有、又買不起：不空手出門，先到事務所門口開口問藥水錢（第一階段重跑，12/22；跟傍晚同一題、一個月一次）。答應了小弟馬上送來，他等著拿了再出門
const gpMornAsk = h => gpMorn0(h) && (S.gen || 1) === 1 && S.day >= 2 && !!S.gp && S.gpAskM !== S.day && !S.agOut && !famHold(h) && !famQuiet(h) && (S.gpS3 ? !potWant(h).L.some(x => x.k === 'pots') : gpCan(h) < GP_NEED);
const gpMornStay = () => !!GPM && !GPM.done && !!(GPM.q || GPM.w) && Math.abs(V.x - VD.office) < 4;   // 在事務所門口問你、等小弟送來：時鐘放慢（main.js）
function gpMornQ(h, rt){   // 回傳 true＝還在門口等
  if (S.q) return true;
  const shop = () => { GPM = potWant(h).L.some(x => x.k === 'pots') ? { s:1, n:GPM.n } : { done:1 }; return !GPM.done; };   // 沒問成、你不答應：買得起一兩瓶就先去買
  if (!GPM.asked) { if (!gpMorn0(h)) { GPM.done = 1; return false; }   // 走過來的路上已經有藥水了、過中午了：不問
    if (!gpFree()) { if (!S.paused && !uiBusy() && !document.querySelector('#pop.on')) GPM.qw = (GPM.qw || 0) + rt; return GPM.qw >= 20000 ? shop() : true; }   // 畫面上還有別的：等收掉再問，等太久就算了（暫停、你在看卡片選單時不算）
    GPM.asked = 1; const f1 = !S.gpS3; S.gpS3 = 1; S.gpAskM = S.day; ask('gpPay', f1 ? GP_Q1 : GP_Q3, GP_OPT.slice(), {}, 1); return true; }
  if ((S.qq || []).some(q => q.key === 'gpPay')) return true;
  if (S.gpPay !== 1) return shop();
  const n = gpPayN(h, 1); S.gp = { day:dk(), n, put:n.h ? 0 : 1, am:1 }; GPV = null; GPM = n.h ? { w:1, n:GPM.n } : { done:1 }; return !!n.h; }
const gpMornGo = () => GPM && GPM.s ? 'shop' : 'office';   // 早上先去哪（map.js vilTick）
const gpMornShop = () => !!GPM && !!GPM.sa && !GPM.done;   // 正站在店門口挑、提著紙袋（map.js lzShow）
function gpMornBuy(h, now){
  if (!S.gpS3 && !S.agOut && gpCan(h) >= GP_NEED /* 你不在、買不到 3 瓶：傍晚再照常問 */ && (S.gen || 1) === 1 && S.day >= 2 && S.gp && gpFree() && !famHold(h) && !famQuiet(h)) { S.gpS3 = 1; S.gpPay = 0; gpSay('公會的藥水送到上個月為止，之後我自己買。'); }   // 第 3 個月那句還沒講過：去商店的路上講（講不成就傍晚再講）
  if (V.pk || V.st || (V.t || 0) !== (VT.shop || 0) || Math.abs(V.x - VD.shop) >= 4) return true;
  if (!GPM.sa) GPM.sa = now;
  if (!GPM.sb) { if (now - GPM.sa < 1500) return true; GPM.sb = now; const P = potWant(h); if (!P.n) { GPM.done = 1; return false; }
    potTake(h, P); if (typeof potTipMark === 'function') potTipMark(h, P); buyFx(P.L.map(x => ({ ic:ERR_IC[x.k] || '照顧', t:`+${x.n}` })).concat({ ic:'金幣', t:`-${fmt(P.g)}`, bad:1 })); sysSee(`${h.name}出門前買了${potTxt(P).replace(/、 /g, "、")}（${fmt(P.g)} 金）`); renderAll(); return true; }
  if (now - GPM.sb < 1600) return true;
  GPM.done = 1; return false; }
function gpMorn(h, now){ const rt = GPM && GPM.n ? now - GPM.n : 0; if (GPM) GPM.n = now;
  if (gpMornShop() && (S.paused || S.q)) { GPM.sa += rt; if (GPM.sb) GPM.sb += rt; return true; }
  if (gpMornAt() && (S.paused || S.q)) { GPM.a += rt; if (BOX_FX) ['a', 't0', 'cl', 'end'].forEach(k => { if (BOX_FX[k]) BOX_FX[k] += rt; }); return true; }   // 暫停、有小卡、他在問你：等一下再演，不在卡片後面演完
  if (!GPM) { const B = !gpPend() && !hwOn(h) && (hourOf() < 12 || gpVil(h)) ? potWant(h).B : [], rm = gpVil(h) ? B.length > 0 : B.some(x => x.k !== 'staPots') /* 只差體力藥水不特地繞去 */, go = rm && (gpVil(h) || gpBig(h) || ((S.gen || 1) > 1 ? gpHave(h, 'h') === 0 && B.some(x => x.k === 'pots') /* 第二代起：身上一瓶紅的都沒有才先去櫃子 */ : gpRun() || (gpHave(h, 'h') < GP_PAY_H && B.some(x => x.k === 'pots'))));   // 公會不送了、你關掉以後，櫃子剩的也拿；接的是打怪的案子、要打守門：櫃子有就先帶滿再去（方絢 12/27：你不能直接給他了）
    GPM = go ? {} : gpMornNeed(h) ? { s:1 } : !gpPend() && gpMornAsk(h) ? { q:1 } : { done:1 }; GPM.n = now; }
  if (GPM.q && !GPM.asked && S.agOut) GPM = potWant(h).L.some(x => x.k === 'pots') ? { s:1, n:now } : { done:1 };   // §H9-1a：要去問你藥水錢，你剛好出門：不去門口等，買得起就去商店，買不起就直接出發
  if (GPM.done) return false; if (GPM.s) return gpMornBuy(h, now);
  if (V.pk || V.st || (V.t || 0) !== (VT.office || 0) || Math.abs(V.x - VD.office) >= 4) return true;
  if (GPM.q) return gpMornQ(h, rt);
  if (GPM.w) { if (gpPend() && (S.paused || S.q || (GPM.ww = (GPM.ww || 0) + Math.min(rt, 200)) < 40000)) return true; GPM.w = 0; if (!gpBox('h')) { GPM.done = 1; return false; } }   // 小弟還在路上、還在放
  if (!GPM.a) { GPM.a = now; BOX_FX = { a:now, t0:0, L:[] }; }
  if (!GPM.t) { if (now - GPM.a < 900) return true; GPM.t = 1; const P = potWant(h); boxTake(h, P); const L = P.B.filter(x => x.n), fN = Math.min(6, L.reduce((a, x) => a + Math.min(x.n, 3), 0)), cl = now + fN * BOX_G + BOX_D + 450;
    BOX_FX = { a:GPM.a, t0:now, L, cl, end:cl + 850 }; if (L.length) buyFx(L.map(x => ({ ic:ERR_IC[x.k] || '照顧', t:`+${x.n}` }))); renderAll(); return true; }
  if (BOX_FX && now < BOX_FX.end) return true;
  BOX_FX = null; gpSayBox(h); if (gpMornNeed(h)) { GPM.s = 1; return true; } GPM.done = 1; return false; }
const gpMornTxt = () => V.exiting && GPM && !GPM.done ? (GPM.s ? (GPM.sa ? '在商店買藥水' : '先去商店買藥水') : GPM.q ? (gpMornStay() ? '在事務所門口，有事想問你' : '先去事務所找你') : GPM.w ? '在事務所等藥水' : GPM.a ? '在事務所拿藥水' : '先去事務所拿藥水') : '';   // 狀態列
