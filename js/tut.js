// §新-根 §新-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v20.66 新手教學（開發者 12/7：根甲＝他邊玩邊帶；第二層甲＝7 步都由他教；長相照桌面「勇者經紀人_草圖_新手教學.png」）
// S.tut = { on:1, d:[做完的步], k:[這次先不用的步] }；只有第一代新開的遊戲有（舊存檔沒有 S.tut，設定裡可以打開）
// 一步＝碰到該學的時候才出現：他說一句＋黃光框住要按的按鈕＋箭頭跳；畫面不變暗，遊戲照常走
let tutCur = null, tutX = false, tutKey = '', tutQ = null;
const tutEl = (id, cls) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = cls; document.body.appendChild(e); } return e; };
const tutVis = e => { if (!e) return null; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight)) return null;
  const sb = e.closest && e.closest('#shB'); if (sb) { const c = sb.getBoundingClientRect(); if (r.top < c.top - 2 || r.bottom > c.bottom + 2) return null; }   // 在面板裡但被捲到看不到的地方
  return r; };
let tutScr = null;   // 要按的在面板裡看不到：捲過去一次（之後你自己捲走就不再拉回來）
const tutHas = (k, n) => S.tut && (S.tut[k] || []).includes(n);
function tutDone(n){ if (!S || !S.tut) return; S.tut.d = S.tut.d || []; if (!S.tut.d.includes(n)) S.tut.d.push(n); if (tutCur && tutCur.n === n) { tutCur = null; tutX = false; } tutKey = '';   /* v22.70：下一步可能已經先畫出來了，重畫才會換成新的第幾步 */ tutDraw(); if (typeof save === 'function') save(); }
// 每一步：when＝時機到了沒；at＝現在要按哪顆（回傳 [元素, 他說的話]）
const TUT = [
  { n:1, when:() => !!S.q && !$('app').classList.contains('drama'),
    at:() => { tutQ = S.q; return [document.querySelector('#qbox [data-a="0"]'), '我問你話時，點框起來的按鈕回我。']; } },   // v22.83（AI 試跑 v22.80 第 7 步：兩顆都是黃的，「點黃色按鈕」分不出是哪顆）
  // v21.44（開發者 12/11 晚「第一天先帶我點勇者、打開互動，只教最核心的一兩個動作；之後的新功能等第一次碰到再冒一句短提示；勇者前幾週可以一直講話，不一定要黃框」）：
  //   有黃框的只剩 3 步：①回話 ②點他（在外面：加油；在村子：互動傳一則）③接委託。其他都改成他自己開口說（下面的 TUT_SAY），不框按鈕。
  { n:2, when:() => !S.q && !sheetT && !isAsleep() && cmdOptions(H()).some(o => o[0] === 'talk' || o[0] === 'cheer') && (!!tutHero() || !!$('hmenu') || !!$('tmenu')),   // v21.45（錯 AC）：原本只認 5 種狀態，他在走路、在店裡時整天不出現
    at:() => { const out = heroMap(H()) !== 'vil';
      if ($('tmenu')) return [document.querySelector('#tmenu [data-ti]:not([aria-disabled])'), '挑一個試試。'];
      if ($('hmenu')) { const c = document.querySelector('#hmenu [data-cmd="talk"]'); return c ? [c, '按「互動」。'] : [document.querySelector('#hmenu [data-cmd="cheer"]'), '按「加油」試試。']; }
      return [tutHero(), out ? '點我一下。' : '點我一下。']; } },
  { n:3, when:() => (tutHas('d', 2) || tutHas('k', 2)) && !S.q && S.offers.some(o => !o.post) && !S.queue.some(it => it.kind !== 'rest' && it.by !== 'hero') && H().act !== 'mission',
    at:() => {
      if (document.querySelector('#mission.on #mGo, #mission.on #mBox [data-ckm="back"]')) {   /* 出發前那張開著：從委託頁或跑業務打開都指 */
        if (document.querySelector('#mission.on #mBox [data-ckm="back"]')) return [null, ''];   /* 正在挑帶誰一起去：不指 */
        if (document.querySelector('#mission.on #mGo'))   /* v22.26：委託改成跳小卡，排進排程在小卡裡 */ return [$('mGo'), !S.queue.length && goNow() ? '排進排程，我就出發。' : '排進排程，下週出發。'];
      }
      if (sheetT === 'quest' && SS('q')) {
        return [document.querySelector('#shB .qk[data-o]'), menuSay() ? menuSay() + '。你慢慢挑一件我打得贏的。' : '挑一件我打得贏的。'];
      }
      if (sheetT === 'menu') return [document.querySelector('[data-mb="q"]'), '按「委託」。'];
      if (sheetT) return [null, ''];   // v20.84（12/8 試跑：教學框蓋住設施、人物這些不相干的頁）：開著別的頁，這步先不出來
      return [$('bMenu'), '接個案子吧，房租在看我。']; } },
  // v21.45（開發者 12/12「教學加一段經紀人出門談案子」）：「交際」開了之後才出現。挑他在外面的時候教（你出門不會錯過跟他說話）
  { n:4, when:() => (tutHas('d', 3) || tutHas('k', 3) || !S.offers.some(o => !o.post)) && typeof featOn === 'function' && featOn('biz') && typeof BIZ !== 'undefined' && !S.q && !S.agOut && !S.agPend && !(typeof agWithH === 'function' && agWithH()) /* 試跑 12/18：你陪他吃飯時不教、排好「陪完再去」就不再指公會（原本一直指公會、跳「已經排好了」，繞圈） */ && !(S.bizBack || []).length && S.gold >= 20 && !bzLock('guild')
      && (sheetT === 'quest' && SS('biz') || (['hunt', 'mission'].includes(H().act) && heroMap(H()) !== 'vil') || (typeof t1On === 'function' && t1On() && !S.q && !isAsleep())),   // v22.58：新手第一個月他在村裡也教   // v22.83（AI 試跑 v22.80 第 69～70 步：翻頁卡說「照黃框按」，他正要出門做委託，黃框沒出來）：他出門做委託時也教
    at:() => {
      if (sheetT === 'quest' && SS('biz')) {
        const pg = document.querySelector('#mission.on #mBox [data-bz="go"]');
        if (!pg) { const nx = document.querySelector('#mission.on #mBox [data-bz="next"]'); if (nx && document.querySelector('#mBox [data-bz="a_talk"]')) return BZSEL.a !== 'talk' ? [document.querySelector('#mBox [data-bz="a_talk"]'), '選「談案子」。'] : [nx, '選好按「下一步」。'];   // 試跑 12/17：業務小卡第一頁
          return [document.querySelector('#shB [data-bz="k_guild"]'), typeof bzS === 'function' && famLv(bzS('guild').v) === 0 ? '點「公會」。「生疏」是還不熟，多來幾次就熟了。' /* v22.75（AI 試跑 v22.73「生疏」問了十幾次，開發者 12/19「修」）：第一次看到就講 */ : '先點「公會」。就在村子裡，最近。']; }
        if (BZSEL.k !== 'guild') return [null, ''];
        if (BZSEL.a !== 'talk') return [document.querySelector('#mBox [data-bz="a_talk"]'), '選「談案子」。'];
        return [pg, BZSEL.g ? '帶禮會多花一點。按「出發」，下午就回來。' : '按「出發」，下午就回來。'];   /* v22.77（新手試玩：寫 12 小時、左上寫還要 13 小時、實際 12 個半小時，對不起來） */
      }
      if (sheetT === 'menu') return [document.querySelector('[data-mb="biz"]'), '按「業務」。'];
      if (sheetT) return [null, ''];
      return [$('bMenu'), heroMap(H()) === 'vil' ? '你也可以自己去公會談案子。' /* v23.04（Duet v23.03 第 1 局：剛排了一件，說「布告欄空了」對不上） */ : '去公會談個案子吧。']; } },
  { n:5, when:() => !!document.querySelector('#mission.on #mBox :is([data-bz^="more_"], [data-bz^="nego_"])'),
    at:() => { const mo = document.querySelector('#mBox [data-bz^="more_"]');
      if (mo && mo.disabled) return document.querySelector('#mBox .bzrv') ? [document.querySelector('#mBox .bzrv'), '別家也在搶，先選怎麼對付。'] : [document.querySelector('#mBox [data-bz^="take_"]'), '先接下這件。'];
      if (!mo) return [document.querySelector('#mBox .bzmo'), '他很趕。跟他多要一點報酬，沒談成也照樣接。'];
      return [mo, '想讓客戶多付一點報酬，就按這裡。']; } },   /* v22.77（新手試玩：布告欄分 50%、談回來的分 70%，沒說為什麼） */   // v21.71：照新的兩張卡改
];
// 畫面上的他（畫在畫布上，沒有按鈕可以框）：照他剛剛畫在哪，做一個假的框
function tutHero(){ try { const h = H(); if (!h || (V.look && V.inside) || heroHidden(h) || (typeof view !== 'undefined' && heroMap(h) !== view)) return null;
    const r = cv.getBoundingClientRect(), fx = r.width / cv.width, fy = r.height / cv.height; let x, y, R = 24;
    if (typeof HERO_SCR !== 'undefined' && HERO_SCR && performance.now() - HERO_SCR.at < 800) { x = r.left + HERO_SCR.x * fx; y = r.top + HERO_SCR.y * fy; R = Math.max(22, HERO_SCR.r * fx * .7); }
    else { const p = heroScr(); if (!p) return null; x = r.left + p.x; y = r.top + p.y; }   // v21.45（錯 AC）：畫面更新慢的時候，照他站的位置算（原本 0.8 秒內沒畫過就當作看不到，慢的裝置整天不出現）
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
    return { getBoundingClientRect:() => ({ left:x - R, top:y - R, right:x + R, bottom:y + R, width:2 * R, height:2 * R }) }; } catch (e) { return null; } }
// 舊的編號（v21.43 以前：2＝接委託、4＝點他、5＝互動）換成新的
function tutMig(){ const T = S && S.tut; if (!T || T.v === 2) return; const d = T.d || [], n = []; if (d.includes(1)) n.push(1); if (d.includes(4) || d.includes(5)) n.push(2); if (d.includes(2)) n.push(3); T.d = n; T.k = []; T.s = T.s || []; T.v = 2; }
// ---------- 他自己開口說（不框按鈕）----------
// 前幾週他一路講現在是什麼狀況、怎樣能幫他；新功能（約出去、心裡話、離線種田…）第一次碰到才冒一句。每句一輩子只說一次，兩句之間隔一小段。
const tutSaid = k => !!(S.tut && (S.tut.s || []).includes(k));
// §新-1 v23.06（第一階段檢查 12/21 第 15 條，方絢選「剛好同一晚才在吃飯時問」）：「為什麼選我」平常照傍晚問；剛好是你約他吃飯那晚，不在路上、進門前問，等你們在酒館坐下、吃了一陣子（遊戲時間 24 分鐘）才問，像吃飯時閒聊
const t1HiOk = h => { const z = S.lz; if (!(z && z.day === dk() && z.k === 'boss' && !z.done)) return ['idle', 'home'].includes(h.act);
  if (typeof V === 'undefined' || V.inside !== 'tavern' || ['mission', 'bed'].includes(h.act)) return false; const T = S.tut; if (!T.hiIn || T.hiIn.d !== dk()) T.hiIn = { d:dk(), h:hourOf() }; return hourOf() - T.hiIn.h >= .4 && (typeof duOpen !== 'function' || duOpen()); };
const TUT_SAY = [
  { k:'voice', c:() => { const m = (S.msgs || [])[(S.msgs || []).length - 1]; return tutHas('d', 1) && (!S.tut.m1 || S.day >= 1) && !!m && m.k === 'me'; }, t:() => '對了，老闆你按的按鈕是意思，說出口的那句會照你的說話風格，所以跟按鈕上寫的不太一樣。' + (typeof featOn !== 'function' || featOn('me') ? '……想換口氣，到選單的「經紀人」改。' : '……之後選單會多一顆「經紀人」，在那裡可以換口氣。') }   /* v23.06（第一階段檢查 A）：不等「經紀人」開（它是第 2 個月最後一張小卡，原本這句永遠講不到） */,   // v22.23（新手試玩「全修」⑧）：按了「當然，慢慢來」說出口卻不一樣，新手以為按錯   // v22.70（開發者 12/19 選「改到第 2 個月才講」）：新手局第一個月不講，第 2 個月起你第一次回他話時才講
  { k:'out',   c:h => ['hunt', 'mission'].includes(h.act) && heroMap(h) !== 'vil', t:'我出門了。沒排案子的日子，我就自己去打怪——打怪會升級，撿到的錢照合約跟你分。' },
  { k:'bar',   c:h => (h.kills || 0) >= 1 && h.act === 'hunt', t:'打倒一隻！……我腳下那兩條，上面是血（少了會變黃、變紅），下面藍的是魔力，放技能會用掉。' },   // v22.83（開發者 12/19 截圖「藍色是魔力不是體力」）
  { k:'mat',   c:h => Object.values(h.mats || {}).some(v => v > 0) || Object.values(S.mat || {}).some(v => v > 0), t:() => (matAny(H()) ? '撿到素材了。我先收著，回到村子就放進倉庫' : '撿到的素材，我放好了') /* §E1-2-1：說的時候已經走進村口放好了 */ + (featOn('ware') ? '。之後可以做藥水、打裝備。' : '——選單會多一顆「倉庫」，到時候可以做藥水、打裝備。') },
  { k:'hi',    any:1, c:h => S.day < 3 && tutHas('d', 2) && (!(typeof t1On === 'function' && t1On()) || ((tutHas('d', 6) || tutHas('k', 6)) && S.tut.bq1w !== dk())) /* v22.70（開發者 12/19 選「固定第 2 週他回村那晚」）：新手第一個月排在「點頭上泡泡」之後、不同一晚 */ && !(S.tut.hiD === dk()) && t1HiOk(h) && heroMap(h) === 'vil' && hourOf() >= 17.5 && hourOf() < 21.5 && !$('tmenu') && !$('hmenu') && !sheetT, ask:1 },   // 他自己開口的示範：照個性問你一句
  { k:'home',  c:h => (tutSaid('hi') || S.tut.hiN) && ['idle', 'home'].includes(h.act) && heroMap(h) === 'vil' && hourOf() >= 17.5 && hourOf() < 21, t:'收工。晚上我會自己找事做。……你傳訊息、約我吃飯，信任會慢慢變高。信任高了，我才敢跟你說真話。' },
  { k:'lv',    c:h => h.lv >= 2 && (h.lvUpAt == null || h.lvUpAt === dk()) && ['hunt', 'mission'].includes(h.act) && heroMap(h) !== 'vil' && !isAsleep(),   /* v22.83（開發者 12/19 截圖：站在診所門口才說「升級了！」）：在外面打怪時才講，回村子了就不講 */ t:'升級了！想讓我長快一點：接我打得贏的案子、別讓我太累、有錢幫我換裝備。' },
  { k:'tired', c:h => !isAsleep() && h.act !== 'bed' && (!(typeof tNew === 'function' && tNew()) ? h.sta < 45 : (typeof t2On === 'function' && t2On() && !!S.tut.tired && !S.agOut && !tutHas('k', 7) && !S.bq && hourOf() < 20.5 && !(typeof V !== 'undefined' && V.inside)))   /* 第三輪檢查員 1、4：頭上有泡泡（排程卡、黃框也會等）、20:30 以後（排程卡 21 點後不跳）、他在屋裡（泡泡看不到）先不講，不先降體力 */ /* v23.06 第二輪第 1、7 條：第 2 個月體力等這句講出來才降（tut1.js），排休假那步跳過就不講 */ /* v23.06（檢查員）：新手期只在第 2 個月傍晚「有點累」那時講，不在第一個月被挑到又不顯示 */, t:() => typeof featOn !== 'function' || featOn('sch') ? '老闆……我有點累。點我可以叫我休息，排程裡也能排休假。' : '老闆……我有點累。點我可以叫我休息。' },   // v22.90（五局試玩：排程還沒開就叫你去排程）
  { k:'faint', any:1, c:h => !isAsleep() && h.act !== 'mission' && (S.stat && S.stat['累倒'] > 0), t:'老闆……剛剛我累倒了。排程裡可以幫我排「休假」，太累的時候先讓我休一週，案子才做得完。' },   // 12/16 試跑第一階段（開發者選乙「第一次累倒時他教你」）：新手一直排委託，他累到委託做不完
  { k:'hurt',  c:h => h.health < 70 && !isAsleep(), t:'受了點傷……傷重的話我得躺好幾週。危險的案子，接之前先看打不打得贏。' },
  { k:'sch',   c:() => tutHas('d', 3), t:'排好了。選單的「排程」看得到我哪一週做什麼，沒案子的日子去哪也在那裡選。……布告欄的案子要好幾個月才換一批；全部接完，選單會開「業務」，你就能出門去談新案子。' },
  { k:'bell',  c:() => tutSaid('sch'), t:'還有，右上角的鈴鐺。有事要你決定的時候它會亮，點它就看得到。' },   // v23.07（Duet v23.06：「基本的就這些」跟第 3 個月那張卡重複）
  { k:'wk',    c:h => S.day === 0 && !isAsleep() && (dk() >= 1 ? hourOf() >= 7 && hourOf() < 12 : hourOf() >= 20 && hourOf() < 24 && heroMap(h) === 'vil'), t:() => dk() >= 1 ? '新的一週。……這裡一天一夜就是一週，四週一個月，月初結一次帳。' : '天黑了。……這裡一天一夜就是一週，四週一個月，月初結一次帳。' },
  { k:'month', c:() => S.day >= 1 && !(S.tut && S.tut.m1) /* 新手局在月結卡跳出來之前先講（tut1.js 的 mc1，方絢 12/26） */, t:'第一個月過了。月結卡看得到事務所收多少、花多少，我的勇者薪酬也是這時候發。' },   // §G2-薪 v22.86：改講勇者薪酬
  { k:'feat',  c:() => (S.featOpen || []).length > 0, t:'選單多了新東西，標「新」的就是。……事務所越做越大，東西會慢慢多起來。' },
  // v22.23（新手試玩 12/16「全修」⑦）：新手看不懂的按鈕、數字，第一次碰到他講一句
  { k:'cmds',  c:() => tutHas('d', 2) && tutSaid('bell'), t:'點我跳出來的按鈕，會照我在做什麼而不一樣：打怪時能叫我回村；做委託時能改方針、叫我撤退；閒著時能互動、叫我回家睡。' /* v23.07（Duet v23.06：「今晚加班」按鈕已經搬去排程頁） */ },   // v22.88（Duet 薪酬試玩第 1、4 局：講的按鈕跟實際跳出來的不一樣）
  { k:'card',  c:() => tutSaid('cmds'), t:'左上角那張卡是你：金幣是事務所的錢，底下那行寫你現在在做什麼。……我自己另外有一個錢包。' },
  // 第一次碰到才說
  { k:'paid',  any:1, c:() => typeof yr === 'function' && yr().mis >= 1, t:() => `委託的報酬整筆先進事務所，事務所留 ${cutOf('board')}%，其他月底發我勇者薪酬。打怪撿的錢你抽 ${cutOf('hunt')}%，剩下直接進我的錢包。` },   // §G2-薪 v22.86（開發者 12/20「新手教學更新了嗎」）：改講勇者薪酬，一句一件事
  { k:'pot',   any:1, c:h => h.act !== 'bed' && !((h.bedDays || 0) > 0) && !isAsleep() && heroMap(h) === 'vil' && (h.buys || []).some(b => b.k === '自己買藥' && b.d === S.day),   /* 12/17（開發者截圖）：躺在診所、睡著時不說；買過很久的不再拖到之後才說 */ t:'我去買了藥水。……狀態列紅框裡的數字，就是我身上還有幾瓶血量藥水，用我自己的錢買的。' },
  { k:'last1', any:1, c:() => !featOn('biz') && !(typeof t1On === 'function' && t1On()) && !S.needPick && (S.offers || []).filter(o => !o.post).length === 1, t:'公會布告欄只剩一件了。……這件接完，選單會開「業務」，你就能自己出門談案子回來。' },
  { k:'bizout', any:1, c:() => !!S.agOut && S.agOut.k !== 'class' && !S.agOut.host, t:'你出門的這段時間，有事我會自己決定。……有話想跟我說，可以傳訊息給我。' },
  { k:'bizwait', any:1, c:() => !S.agOut && (S.bizBack || []).some(e => e.until - S.day > 0 && e.until - S.day <= 2), t:() => `老闆，那件談回來的案子還沒決定喔，剩 ${Math.max(1, Math.min(...S.bizBack.map(e => e.until - S.day).filter(n => n > 0)))} 個月。不接的話客戶會找別人。` },
  { k:'meet',  any:1, c:() => !!$('tmenu') && typeof talkPg !== 'undefined' && talkPg === 1, t:'約我出去的話，是當天晚上收工才去喔。去了才算錢。' },
  { k:'heart', any:1, c:h => (h.heartN || 0) >= 1, t:'……剛剛那種話，我不常說。你回的，我會記得。檔案的「心裡話」看得到我說過什麼。' },
  { k:'farm',  any:1, c:() => (S.farmN || 0) > 0, t:() => `你不在的時候，我去田裡打工。工錢我自己收著，收到的${matName(S.cropK || farmKey())}放倉庫，可以拿去做藥水。` },   // 開發者 12/15 選甲：講他真的收到的東西（後面幾區不一定是草藥）
];
const TUT_HI = { q:{ cheer:'老闆老闆！我可以問一個問題嗎！那麼多勇者，你為什麼選我？！', blunt:'欸。問你一件事。那麼多勇者，你幹嘛挑我？', shy:'……那個，老闆。我可以問……你為什麼會選我嗎？', warm:'老闆，有件事我一直想問。你為什麼選了我呢？' },
  o:['覺得你會變強', '看你順眼', '因為便宜'],
  r:[{ cheer:'會！我一定會！你等著看！', blunt:'……哼。算你有眼光。', shy:'……我、我會努力的。', warm:'謝謝你這樣想。我不會讓你白等的。' },
     { cheer:'嘿嘿！我也看你很順眼！', blunt:'什麼爛理由。……不過不討厭。', shy:'……順眼……（耳朵紅了）', warm:'哈哈，那我們算是合得來吧。' },
     { cheer:'便宜？！……好，那我要變得很貴！', blunt:'……你會後悔說這句話。我會貴到你請不起。', shy:'……喔。……我會、會變得值錢一點的。', warm:'真老實。那以後我漲價，你可別嫌貴。' }],
  no:{ cheer:'……好吧，當我沒問！', blunt:'……算了，當我沒問。', shy:'……對不起，當我沒問。', warm:'不方便說也沒關係。' },
  later:{ cheer:'……沒聽到嗎？那我明天再問！', blunt:'……在忙？那我晚點再問。', shy:'……你在忙嗎。那、那我晚點再問。', warm:'你在忙吧。我晚點再問。' } };
QH.tutHi = function(i){ const h = H(); if (!h) return; const tn = toneOf(h); if (i < 0) { const T = S.tut; if (T && (T.hiN || 0) < 2) { T.hiN = (T.hiN || 0) + 1; T.hiD = dk(); T.s = (T.s || []).filter(k => k !== 'hi'); say(TUT_HI.later[tn]); } else say(TUT_HI.no[tn]); return; }   /* v21.45 AD: he really asks again later, up to 2 more times */ adj('trust', i === 2 ? 1 : 2); adj('mood', i === 2 ? 0 : 3); say(TUT_HI.r[i][tn]); };
let tutSayT = 0;
function tutSayTick(){
  if (!S || !S.tut || !S.tut.on || offline || S.paused || S.q || (typeof DR !== 'undefined' && DR) || (typeof DEV !== 'undefined' && DEV)) return; tutMig();
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act) || (S.gen || 1) > 1) return;
  if (document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on') || S.bq || (typeof popBusy === 'function' && popBusy())) return;   // 一次一件：剛答完、剛關掉卡片，隔 6 秒再講
  const now = dk() * DAY_SEC + (S.t || 0); if (now < tutSayT) tutSayT = 0; const wait = tutSayT && now - tutSayT < 9;   // 兩句之間隔 9 秒遊戲時間（約一個半小時）；只記在這次開著的頁面裡
  const it = TUT_SAY.find(x => !tutSaid(x.k) && (x.any ? !x.ask || !wait : S.day < 3 && !wait) && (() => { try { return x.c(h); } catch (e) { return false; } })()); if (!it) return;   // v21.45（錯 AE）：第一次碰到才說的不用等間隔
  (S.tut.s = S.tut.s || []).push(it.k); tutSayT = now;
  if (it.ask) ask('tutHi', TUT_HI.q[toneOf(h)], TUT_HI.o.slice(), {}, 1); else { TALKN++; try { say(typeof it.t === 'function' ? it.t() : it.t); } finally { TALKN--; } }   // 這些是說給你聽的：寫進訊息列，也冒泡泡
  if (typeof save === 'function') save(); }
setInterval(() => { try { tutSayTick(); } catch (e) {} }, 400);
function tutPick(){ if (typeof tutMig === 'function') tutMig();
  if (!S || !S.tut || !S.tut.on || offline || typeof DEV !== 'undefined' && DEV) return null;
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return null;
  if ((typeof tNew === 'function' && tNew()) && S.bq && S.bq.q && (S.bq.q.data || {}).id !== 't1eat' && !S.q) return null;   // v22.70：新手第一個月他頭上有泡泡在等你時，先不出別的黃框（一次一樣）
  if (S.tut.line && typeof T1LS !== 'undefined') { if (!t1On() && !(typeof t2On === 'function' && t2On() && ['bell2', 'mc1'].includes(S.tut.line))) { S.tut.line = null; S.tut.lq = []; } else if (S.tut.line === 'negoEnd' && document.querySelector('#mission.on #mBox') && !S.q) return T1LS; /* v23.07 檢查員 3：談完緊接著開出發前卡，收尾句在卡上講 */ else if (!document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on') && !S.q && !sheetT && !$('tmenu') && !$('hmenu')) return T1LS; }   // 檢查員：有開選單、小卡時照原本的黃框走，那一句等關掉再講；不是第一個月就清掉   // v22.62 新手第一個月：他說給你聽的那一句，按「知道了」才走
  if (document.querySelector('#mission.on #mBox :is([data-bz^="more_"], [data-bz^="nego_"])') && !tutHas('d', 5) && !tutHas('k', 5)) return TUT[4];   // v21.45：談回來的案子那張小卡（第 5 步就是教這張）
  if (document.querySelector('#mission.on #mBox [data-bz="next"]') && document.querySelector('#mission.on #mBox [data-bz^="a_"]')) return !tutHas('d', 4) && !tutHas('k', 4) && TUT[3].when() ? TUT[3] : null;   // 試跑 12/17：業務小卡第一頁（談什麼）也要框，不然一點公會教學就不見
  if (document.querySelector('#mission.on #mBox [data-bz="go"]')) return !tutHas('d', 4) && !tutHas('k', 4) && TUT[3].when() ? TUT[3] : null;   // v21.85：出發按鈕搬進小卡了
  if (document.querySelector('#mission.on #mBox :is([data-ckm="back"], #mGo)')) return !tutHas('d', 3) && !tutHas('k', 3) && TUT[2].when() ? TUT[2] : null;   // 12/16 試跑：v22.26 委託改成跳小卡後，小卡一開下面那行就把教學收掉，「排進排程」沒框到
  { const tn = n => TUT.find(t => t.n === n), ok = n => { const t = tn(n); return t && !tutHas('d', n) && !tutHas('k', n) && t.when() ? t : null; };   // v22.58 新手第一個月：排休息、打造的按鈕在小卡裡
    if (document.querySelector('#mission.on #mBox [data-sq="rest"]') && ok(7)) return ok(7);
    if (document.querySelector('#mission.on #mBox [data-sm="go"], #mission.on #mBox [data-sm="gift"]:not([disabled])') && ok(8)) return ok(8); }
  if (S.tut.fk && typeof t1FS === 'function' && !document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) { const f = t1FS(); if (f) return f; }   // v22.65：開了新功能，帶你自己按進去（tut1.js）
  if (S.tut.fk && S.tut.fk.k === 'gath' && document.querySelector('#mission.on #mBox [data-of="safeok_0"]')) { const f = t1FS(); if (f) return f; }   // §H9-2-1：請採集工的小窗
  if (document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) return null;   // 有小卡、劇場、整頁畫面（你是誰、選勇者、換代）在開，先等；v20.76（開發者 12/7「經紀人還沒選完，教學擋住選經紀人的資訊」）
  if (tutCur && typeof tutCur.n === 'number' && tutCur.n > 0 && !tutHas('d', tutCur.n) && !tutHas('k', tutCur.n) && tutCur.when()) return tutCur;
  if (typeof t1Free === 'function' && !t1Free()) { const s9 = wkOf() >= 3 && TUT.find(t => t.n === 9); return s9 && !tutHas('d', 9) && !tutHas('k', 9) && hourOf() >= 19.5 && !(S.bizBack || []).length && s9.when() ? s9 : null; }   /* v22.83（AI 試跑 v22.80）：只有快來不及（19:30 以後）才不等，而且談回來的案子先處理完 */   // v22.67（試跑 12/18）：第 4 週約吃飯是最後機會，不等隔 2 小時（談案子回來接著談好處，常常過了 22 點就錯過）   // v22.65 新手第一個月：上一樣剛結束，隔一段才開下一步
  return TUT.find(t => !tutHas('d', t.n) && !tutHas('k', t.n) && t.when()) || null;
}
// 手機最上面那排（時間、電量）有多高：放一個只有那麼高的看不見的東西來量（#app 的內距被蓋成 0，量不到）
function tutSafe(){ let e = document.getElementById('tutSafe'); if (!e) { e = document.createElement('div'); e.id = 'tutSafe'; e.style.cssText = 'position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none'; document.body.appendChild(e); } return e.getBoundingClientRect().height || 0; }
function tutDraw(){
  { const mb = $('mBox'), p = tutPick(); if (mb) mb.classList.toggle('tutpop', !!p && p.n === 5); }   // 教這張小卡時，卡片排緊一點，上面才放得下教學框
  const G = tutEl('tutG', 'tutg'), A = tutEl('tutA', 'tuta'), B = tutEl('tutB', 'tutb');
  const t = tutPick(); if (t !== tutCur) { tutCur = t; tutX = false; }
  if (!t) { G.hidden = A.hidden = B.hidden = true; tutKey = ''; return; }
  const [el, line] = t.at(), ap = $('app').getBoundingClientRect();
  if (el && el !== tutScr && el.closest && el.closest('#shB') && !tutVis(el)) { tutScr = el; try { el.scrollIntoView({ block:'center', behavior:'smooth' }); } catch (e) {} }
  const r = tutVis(el);
  // v20.84（12/8 試跑）：開著面板或互動選單、要按的又不在畫面上，整個教學先收起來，不擋你在看的東西
  if (!r && !(t.line && !el) && (sheetT || $('tmenu') || $('hmenu'))) { G.hidden = A.hidden = B.hidden = true; return; }
  // 黃光＋箭頭
  if (r && !tutX) {
    Object.assign(G.style, { left:r.left - 4 + 'px', top:r.top - 4 + 'px', width:r.width + 8 + 'px', height:r.height + 8 + 'px' }); G.hidden = false;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; let d, x, y, z = 48;   // §K0-1-4：箭頭 16 格，平常放大 3 倍；放在按鈕裡、或 48 會蓋到旁邊按鈕時縮成 2 倍（32）
    if (el && (el.id === 'mGo' || (el.dataset && (el.dataset.bz === 'go' || /^more_/.test(el.dataset.bz || ''))))) { d = 'r'; z = 32; x = r.left + 14; y = cy - 16; }   // v21.45（錯 AJ）：「排進排程」的箭頭放在按鈕裡左邊，不蓋同伴那一排
    else if (r.width > ap.width * .6) { d = 'd'; x = cx - 24; y = r.top - 60; }   // 寬的（回話）：箭頭在上面往下指
    else if (cy < innerHeight * .4) { d = 'u'; x = cx - 24; y = r.bottom + 8; }
    else if (cx < ap.left + ap.width / 2) { d = 'l'; x = r.right + 8; y = cy - 24; }
    else { d = 'r'; x = r.left - 60; y = cy - 24; }
    // v22.23（新手試玩 12/16「全修」⑧）：箭頭不蓋住旁邊的按鈕（原本蓋住「休息」「排程」的字）：照原本的方向先試，蓋到別的按鈕就換一邊；四邊都會蓋到就只留黃框
    let hideA = false; if (el instanceof Element && !(d === 'r' && x > r.left)) { const at4 = s => ({ u:[cx - s / 2, r.bottom + 8], d:[cx - s / 2, r.top - s - 12], l:[r.right + 8, cy - s / 2], r:[r.left - s - 12, cy - s / 2] }), hit = (ax, ay, s) => ax < ap.left || ax + s > ap.right || ay < ap.top || ay + s > ap.bottom || [...document.querySelectorAll('button, [data-cmd], [data-mb], .mng')].some(b => { if (b === el || b.contains(el) || el.contains(b) || !b.offsetParent) return false; const q = b.getBoundingClientRect(); return q.width && ax < q.right && ax + s > q.left && ay < q.bottom && ay + s > q.top; });
      const d0 = d; hideA = true; z = 32; [x, y] = at4(32)[d0]; for (const [q, s] of [d0, ...['u', 'd', 'l', 'r'].filter(q => q !== d0)].flatMap(q => [[q, 48], [q, 32]])) { const C = at4(s)[q]; if (!hit(...C, s)) { d = q; z = s; [x, y] = C; hideA = false; break; } } }
    if (el && el.dataset && el.dataset.sc != null) hideA = true;   // v23.04（Duet v23.03 第 2 局：排程格子上面的箭頭像在指標題）：排程的格子只留黃框
    if (t.line) { G.hidden = true; hideA = false; }   // v22.64（開發者 12/17「只是玩家知道在哪的話，不要用黃框，用箭頭指那個位置就好」）：他說給你聽的那一句只用箭頭指
    A.className = 'tuta ' + d; Object.assign(A.style, { left:x + 'px', top:y + 'px', width:z + 'px', height:z + 'px' }); A.hidden = hideA || !!(el && el.classList && el.classList.contains('bzmo'));   // 一整排四顆（爭取項目）：光框就夠，箭頭會蓋住上面那行字
  } else G.hidden = A.hidden = true;
  // 說話框：要按的在下半部就貼上面，不然貼下面（訊息列上面）
  const at0 = $('tcol') && tutVis($('tcol')), shS = sheetT && tutVis($('shS')), bh = B.offsetHeight || 100;
  // v20.84（12/8 試跑「教學框蓋住委託頁的『選單』和 ×」）：面板開著時，上面那格放在分頁列下面，不蓋標題和關閉鈕
  const topY = (shS ? shS.bottom : at0 ? at0.bottom : ap.top + 70) + 8;
  // 要按的在下半部才放上面，不然貼下面（面板開著也一樣）
  const top = r ? r.top + r.height / 2 > innerHeight * .5 && !(r.top < topY + bh + 6) : false;
  const ft = tutVis(document.querySelector('#app .chat'));   // 下面的訊息列（#feed 收起來時是 0 高，不能用）
  B.style.left = ap.left + 10 + 'px'; B.style.width = ap.width - 20 + 'px';
  const inPop = el && el.closest && el.closest('#mBox'), shR = inPop ? tutVis($('mBox')) : el && (el.id === 'mGo' || (el.dataset && el.dataset.bz === 'go')) && $('sheet') ? tutVis($('sheet')) : null;   // v21.45（錯 AJ）：委託詳細頁，說話框放到面板上面（地圖那一塊），不蓋報酬、安全、建議戰力
  // v21.60（開發者 12/13 手機截圖：教學框頂到最上面，被時間、電量那排遮住）：上面要先讓開手機那排（含它下面糊糊的一截）；放不下就放在要按的東西正上方，不蓋標題、×、按鈕
  const safe = tutSafe(), roof = ap.top + (safe ? safe + 24 : 4);
  if (shR && shR.top - bh - 6 < roof && inPop && r) { B.style.top = ''; B.style.bottom = innerHeight - r.top + 12 + 'px'; }
  else if (shR && shR.top - bh - 8 > ap.top) { B.style.top = ''; B.style.bottom = innerHeight - shR.top + 6 + 'px'; }
  else if ((() => { const sa = !shR && sheetT && el instanceof Element && el.closest('#sheet') ? tutVis($('sheet')) : null; if (!sa || sa.top - bh - 8 < roof + 4) return false; B.style.top = ''; B.style.bottom = innerHeight - sa.top + 6 + 'px'; return true; })()) {}   // v22.23（新手試玩 12/16「全修」⑧）：要按的在選單頁裡，就放面板上面，不蓋選單下半、委託列表（每頁一樣高以後會蓋到左上小窗下半，日期和錢看得到）
  else if (t.line && !el && sheetT && (() => { const sa = tutVis($('sheet')); if (!sa || sa.top - bh - 8 < roof + 4) return false; B.style.top = ''; B.style.bottom = innerHeight - sa.top + 6 + 'px'; return true; })()) {}   // v22.66（12/18 決定 12）：他講這頁怎麼用的那一句，放在頁面上面（地圖那塊），不蓋名聲頁的成就卡
  else if (top) { B.style.top = topY + 'px'; B.style.bottom = ''; }
  else { B.style.top = ''; B.style.bottom = innerHeight - (ft ? ft.top : innerHeight) + 8 + 'px'; }
  B.hidden = false;
  const key = t.n + '|' + line + '|' + tutX + '|' + H().name; if (key === tutKey) return; tutKey = key;
  const ORD = [1, 2, 3, 6, 8, 9, 7, 4, 5], m1 = !!(S.tut && S.tut.m1), TUT_N = m1 ? 9 : t.n <= 3 ? 3 : 5, tn = m1 ? ORD.filter(n => tutHas('d', n) || tutHas('k', n)).length + 1 : t.n;   // 前三步是第一天的；第 4、5 步（出門談案子）等「交際」開了才有；v22.58 新手第一個月共 9 步，照教的順序編號
  const pz = typeof t.n !== 'number', dots = pz ? '' : Array.from({ length:TUT_N }, (_, i) => `<i class="${i < tn ? 'on' : ''}"></i>`).join('');
  if (t.line) { B.innerHTML = `<span class="tutp">${pimg(H())}</span><b class="tutn">${esc(H().name)}</b><div class="tutt">${esc(line)}</div><div class="tutf"><span></span><button class="smb tutok" data-t1ok="1">知道了 ›</button></div>`; B.querySelector('[data-t1ok]').onclick = () => t1LineOk(); return; }   // v22.62：一次一句，按了才繼續
  B.innerHTML = `<span class="tutp">${pimg(H())}</span>${tutX ? '' : '<button class="tutx" data-tut-x="1" aria-label="關掉教學">✕</button>'}<b class="tutn">${esc(H().name)}</b>
    <div class="tutt">${tutX ? '……好吧，你很懂。那我閉嘴。' : esc(line)}</div>
    ${tutX ? `<div class="tutc"><button class="pb" data-tut-k="step">這步先不用</button>${S.q && S.q.key === 't1Ask' ? '' : '<button class="pb tutoff" data-tut-k="all">整個教學都關掉</button>'}<button class="pb" data-tut-k="back">還是教我</button></div><div class="tutf">關掉之後，設定裡可以再打開</div>`
      : pz ? '' : `<div class="tutf"><span class="tutd">${dots}</span><span>${tn}／${TUT_N}</span></div>`}`;   /* v22.65：帶你按新功能那幾步不算在 9 步裡，不顯示進度（檢查員 3） */
  B.querySelectorAll('[data-tut-x]').forEach(b => b.onclick = () => { tutX = true; tutDraw(); });
  B.querySelectorAll('[data-tut-k]').forEach(b => b.onclick = () => { const k = b.dataset.tutK;
    if (k === 'step') { S.tut.k = S.tut.k || []; S.tut.k.push(t.n); }
    else if (k === 'all') { if (typeof t1Off === 'function') t1Off(); else S.tut.on = 0; toast('教學關掉了，設定裡可以再打開'); }   /* v23.06（第一階段檢查第 4 條）：跟開場選「不用，我很熟了」一樣，保護照留 */
    tutX = false; tutCur = null; tutDraw(); if (k !== 'back' && typeof save === 'function') save(); });
}
// 第 1 步：按了回話（或時間到題目沒了）就算學會；第 2 步：排進排程就算學會
{ const a0 = answer; answer = function(i, silent){ const was = tutCur && tutCur.n === 1 && S.q === tutQ; a0(i, silent); if (was) tutDone(1); }; }
{ const e0 = enqueue; enqueue = function(o){ e0(o); const m = H() && H().act === 'mission' && H().mission; if (S.queue.some(it => it.kind !== 'rest' && it.by !== 'hero') || m && m.n === o.n && m.by !== 'hero' /* §新-1a v23.32：排好當場就出發，排程是空的也算學會 */) tutDone(3); }; }   // 他自己接的不算你學會了
// 第 2 步：點他之後，在外面按了加油、或在村子傳了一則／約了一次，就算學會
{ const t0 = talk; talk = function(i){ const was = tutCur && tutCur.n === 2; t0(i); if (was) tutDone(2); }; }
{ const b0 = bondDo; bondDo = function(i){ const was = tutCur && tutCur.n === 2; b0(i); if (was) tutDone(2); }; }
{ const d0 = doCmd; doCmd = function(k){ const was = tutCur && tutCur.n === 2 && k === 'cheer'; d0(k); if (was) tutDone(2); }; }
// 第 4 步：你出發了就算學會；第 5 步：按了「試著談」或「就這樣接」就算學會
{ const g0 = bizGo; bizGo = function(k, a, g){ g0(k, a, g); if (S.agOut && S.agOut.k !== 'class') tutDone(4); }; }
{ const b0 = bizBtn; bizBtn = function(v){ const p = String(v).split('_')[0]; const was = (p === 'nego' || p === 'take') && (tutCur && tutCur.n === 5 || p === 'nego' && t1On() && S.tut.d.includes(4) && !S.tut.d.includes(5) /* 按鈕一亮就按，黃框還沒跟上 */); b0(v); if (was) { tutDone(5); if (p === 'nego' && typeof t1On === 'function' && t1On() && S.tut && typeof T1L !== 'undefined') NG_TUT = 1; } }; }   /* v23.07：談完好處，他說一句收尾：看完客戶的反應、按「知道了」才說（guess.js ngEnd） */
function tutToggle(){ if (!S.tut) S.tut = { on:0, d:[], k:[] }; if (S.q && S.q.key === 't1Ask') { toast('先回答他的問題'); return; }   /* v23.06：第一題就是在問要不要教 */ if (S.tut.on && typeof t1Off === 'function' && (S.gen || 1) === 1 && S.day < 2) { t1Off(); tutDraw(); return; }   /* v23.06：設定頁關教學也走同一個（保護照留） */ S.tut.on = S.tut.on ? 0 : 1; if (!S.tut.on) S.tut.fk = null;   /* 帶到一半的黃框也收掉，不然後面的新功能一直等它 */ if (S.tut.on) { S.tut.k = []; S.tut.v = 2; if ((S.gen || 1) === 1 && S.day < 2) S.tut.m1 = 1; }   /* §新-1 v23.09（第二輪第 25 條）：前兩個月關掉再打開，回來的是新手教學（接著教還沒教的），不是舊版 */ tutCur = null; tutDraw(); }
setInterval(() => { try { tutDraw(); } catch (e) {} }, 150);
// v21.87（試跑 12/14）：框的是地圖上的他時，每一格畫面都跟著他（原本一秒只跟 6 次，他走快一點就框到空地）
let TUT_N = -1; (function tutFollow(){ try { if (tutCur && tutCur.n === 2 && !tutX && !$('hmenu') && !$('tmenu') && !document.hidden && FRAME_N !== TUT_N) { TUT_N = FRAME_N; tutDraw(); } } catch (e) {} requestAnimationFrame(tutFollow); })();   // v22.35：跟著地圖同一拍更新
