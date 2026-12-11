// v20.66 新手教學（開發者 12/7：根甲＝他邊玩邊帶；第二層甲＝7 步都由他教；長相照桌面「勇者經紀人_草圖_新手教學.png」）
// S.tut = { on:1, d:[做完的步], k:[這次先不用的步] }；只有第一代新開的遊戲有（舊存檔沒有 S.tut，設定裡可以打開）
// 一步＝碰到該學的時候才出現：他說一句＋黃光框住要按的按鈕＋箭頭跳；畫面不變暗，遊戲照常走
const TUT_N = 3;
let tutCur = null, tutX = false, tutKey = '', tutQ = null;
const tutEl = (id, cls) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = cls; document.body.appendChild(e); } return e; };
const tutVis = e => { if (!e) return null; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight)) return null;
  const sb = e.closest && e.closest('#shB'); if (sb) { const c = sb.getBoundingClientRect(); if (r.top < c.top - 2 || r.bottom > c.bottom + 2) return null; }   // 在面板裡但被捲到看不到的地方
  return r; };
let tutScr = null;   // 要按的在面板裡看不到：捲過去一次（之後你自己捲走就不再拉回來）
const tutHas = (k, n) => S.tut && (S.tut[k] || []).includes(n);
function tutDone(n){ if (!S || !S.tut) return; S.tut.d = S.tut.d || []; if (!S.tut.d.includes(n)) S.tut.d.push(n); if (tutCur && tutCur.n === n) { tutCur = null; tutX = false; } tutDraw(); if (typeof save === 'function') save(); }
// 每一步：when＝時機到了沒；at＝現在要按哪顆（回傳 [元素, 他說的話]）
const TUT = [
  { n:1, when:() => !!S.q && !$('app').classList.contains('drama'),
    at:() => { tutQ = S.q; return [document.querySelector('#qbox [data-a="0"]'), '老闆，我問你話的時候，點框裡的黃色按鈕回我。……不回也行，我會自己腦補。']; } },
  // v21.44（開發者 12/11 晚「第一天先帶我點勇者、打開互動，只教最核心的一兩個動作；之後的新功能等第一次碰到再冒一句短提示；勇者前幾週可以一直講話，不一定要黃框」）：
  //   有黃框的只剩 3 步：①回話 ②點他（在外面：加油；在村子：互動傳一則）③接委託。其他都改成他自己開口說（下面的 TUT_SAY），不框按鈕。
  { n:2, when:() => !S.q && !sheetT && !isAsleep() && ['hunt', 'mission', 'idle', 'home', 'rest'].includes(H().act) && (!!tutHero() || !!$('hmenu') || !!$('tmenu')),
    at:() => { const out = heroMap(H()) !== 'vil';
      if ($('tmenu')) return [document.querySelector('#tmenu [data-ti]:not([aria-disabled])'), '「日常」是傳訊息，我在外面也收得到。「交情」是約我出去。……挑一個試試。'];
      if ($('hmenu')) { const c = document.querySelector('#hmenu [data-cmd="talk"]'); return c ? [c, '按「互動」。'] : [document.querySelector('#hmenu [data-cmd="cheer"]'), '按「加油」試試。……被加油我會比較有勁，真的。']; }
      return [tutHero(), out ? '老闆，點我一下。……我在外面的時候，加油、休息、叫我回來，都從這裡。' : '老闆，點我一下。……想跟我說話、約我出去，都從這裡。']; } },
  { n:3, when:() => (tutHas('d', 2) || tutHas('k', 2)) && !S.q && S.offers.some(o => !o.post) && !S.queue.some(it => it.kind !== 'rest' && it.by !== 'hero') && H().act !== 'mission',
    at:() => {
      if (sheetT === 'quest' && SS('q')) {
        if (typeof mIn !== 'undefined' && mIn && $('mGo')) return [$('mGo'), !S.queue.length && goNow() ? '排進排程，我就出發。……要反悔趁現在。' : '排進排程，下一輪一早我就出發。……要反悔趁現在。'];
        return [document.querySelector('#shB .qk[data-o]'), '挑一件。……挑我打得贏的，拜託。'];
      }
      if (sheetT === 'menu') return [document.querySelector('[data-mb="q"]'), '按這個。……危險的部分我來，簽名的部分你來。'];
      if (sheetT) return [null, ''];   // v20.84（12/8 試跑：教學框蓋住設施、人物這些不相干的頁）：開著別的頁，這步先不出來
      return [$('bMenu'), '老闆，接個案子吧。……不是我想工作，是房租在看我。']; } },
];
// 畫面上的他（畫在畫布上，沒有按鈕可以框）：照他剛剛畫在哪，做一個假的框
function tutHero(){ try { if (typeof HERO_SCR === 'undefined' || !HERO_SCR || performance.now() - HERO_SCR.at > 800 || heroHidden(H())) return null;
    const r = cv.getBoundingClientRect(), fx = r.width / cv.width, fy = r.height / cv.height, R = Math.max(22, HERO_SCR.r * fx * .7), x = r.left + HERO_SCR.x * fx, y = r.top + HERO_SCR.y * fy;
    return { getBoundingClientRect:() => ({ left:x - R, top:y - R, right:x + R, bottom:y + R, width:2 * R, height:2 * R }) }; } catch (e) { return null; } }
// 舊的編號（v21.43 以前：2＝接委託、4＝點他、5＝互動）換成新的
function tutMig(){ const T = S && S.tut; if (!T || T.v === 2) return; const d = T.d || [], n = []; if (d.includes(1)) n.push(1); if (d.includes(4) || d.includes(5)) n.push(2); if (d.includes(2)) n.push(3); T.d = n; T.k = []; T.s = T.s || []; T.v = 2; }
// ---------- 他自己開口說（不框按鈕）----------
// 前幾週他一路講現在是什麼狀況、怎樣能幫他；新功能（約出去、心裡話、離線種田…）第一次碰到才冒一句。每句一輩子只說一次，兩句之間隔一小段。
const tutSaid = k => !!(S.tut && (S.tut.s || []).includes(k));
const TUT_SAY = [
  { k:'out',   c:h => ['hunt', 'mission'].includes(h.act) && heroMap(h) !== 'vil', t:'我出門了。沒排案子的日子，我就自己去打怪——打怪會升級，撿到的錢照合約跟你分。' },
  { k:'bar',   c:h => (h.kills || 0) >= 1 && h.act === 'hunt', t:'打倒一隻！……我腳下那兩條，綠的是血，藍的是體力。體力見底我會倒，記得讓我休息。' },
  { k:'mat',   c:h => Object.values(h.mats || {}).some(v => v > 0) || Object.values(S.mat || {}).some(v => v > 0), t:'撿到素材了。先收進倉庫，下個月倉庫開了你就看得到，可以做藥水、打裝備。' },
  { k:'home',  c:h => tutHas('d', 2) && ['idle', 'home'].includes(h.act) && heroMap(h) === 'vil' && hourOf() >= 17.5 && hourOf() < 21, t:'收工。晚上我會自己找事做。……你傳訊息、約我吃飯，信任會慢慢變高。信任高了，我才敢跟你說真話。' },
  { k:'hi',    c:h => tutSaid('home') && ['idle', 'home'].includes(h.act) && heroMap(h) === 'vil' && hourOf() >= 17.5 && hourOf() < 21.5 && !$('tmenu') && !$('hmenu') && !sheetT, ask:1 },   // 他自己開口的示範：照個性問你一句
  { k:'lv',    c:h => h.lv >= 2, t:'升級了！想讓我長快一點：接我打得贏的案子、別讓我太累、有錢幫我換裝備。' },
  { k:'tired', c:h => h.sta < 45 && !isAsleep(), t:'老闆……我有點累。點我可以叫我休息，排程裡也能排休假。' },
  { k:'hurt',  c:h => h.health < 70 && !isAsleep(), t:'受了點傷……傷重的話我得躺好幾天。危險的案子，接之前先看打不打得贏。' },
  { k:'sch',   c:() => tutHas('d', 3), t:'排好了。選單的「排程」看得到我哪一週做什麼，沒案子的日子去哪也在那裡選。……公會每個月初換一批委託，記得回來挑。' },
  { k:'wk',    c:() => S.day === 0 && dk() >= 1 && hourOf() >= 7 && hourOf() < 12, t:'新的一週。……這裡一天一夜就是一週，四週一個月，月底結一次帳。' },
  { k:'month', c:() => S.day >= 1, t:'第一個月過了。帳在月結卡上：我賺的、你抽的、事務所花的。……錢不夠的話，多接幾件案子。' },
  { k:'feat',  c:() => (S.featOpen || []).length > 0, t:'選單多了新東西，標「新」的就是。……事務所越做越大，東西會慢慢多起來。' },
  // 第一次碰到才說
  { k:'meet',  any:1, c:() => !!$('tmenu') && typeof talkPg !== 'undefined' && talkPg === 1, t:'約我出去的話，是當天晚上收工才去喔。去了才算錢。' },
  { k:'heart', any:1, c:h => (h.heartN || 0) >= 1, t:'……剛剛那種話，我不常說。你回的，我會記得。檔案的「心裡話」看得到我說過什麼。' },
  { k:'farm',  any:1, c:() => (S.farmN || 0) > 0, t:'你不在的時候，我去田裡打工。工錢我自己收著，草藥放倉庫，可以拿去做藥水。' },
];
const TUT_HI = { q:{ cheer:'老闆老闆！我可以問一個問題嗎！那麼多勇者，你為什麼選我？！', blunt:'欸。問你一件事。那麼多勇者，你幹嘛挑我？', shy:'……那個，老闆。我可以問……你為什麼會選我嗎？', warm:'老闆，有件事我一直想問。你為什麼選了我呢？' },
  o:['覺得你會變強', '看你順眼', '因為便宜'],
  r:[{ cheer:'會！我一定會！你等著看！', blunt:'……哼。算你有眼光。', shy:'……我、我會努力的。', warm:'謝謝你這樣想。我不會讓你白等的。' },
     { cheer:'嘿嘿！我也看你很順眼！', blunt:'什麼爛理由。……不過不討厭。', shy:'……順眼……（耳朵紅了）', warm:'哈哈，那我們算是合得來吧。' },
     { cheer:'便宜？！……好，那我要變得很貴！', blunt:'……你會後悔說這句話。我會貴到你請不起。', shy:'……喔。……我會、會變得值錢一點的。', warm:'真老實。那以後我漲價，你可別嫌貴。' }],
  no:{ cheer:'……沒聽到嗎？那我下次再問！', blunt:'……算了，當我沒問。', shy:'……對不起，當我沒問。', warm:'不方便說也沒關係。' } };
QH.tutHi = function(i){ const h = H(); if (!h) return; const tn = toneOf(h); if (i < 0) { say(TUT_HI.no[tn]); return; } adj('trust', i === 2 ? 1 : 2); adj('mood', i === 2 ? 0 : 3); say(TUT_HI.r[i][tn]); };
let tutSayT = 0;
function tutSayTick(){
  if (!S || !S.tut || !S.tut.on || offline || S.paused || S.q || (typeof DR !== 'undefined' && DR) || (typeof DEV !== 'undefined' && DEV)) return; tutMig();
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act) || (S.gen || 1) > 1) return;
  if (document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) return;
  const now = dk() * DAY_SEC + (S.t || 0); if (now < tutSayT) tutSayT = 0; if (tutSayT && now - tutSayT < 9) return;   // 兩句之間隔 9 秒遊戲時間（約一個半小時）；只記在這次開著的頁面裡
  const it = TUT_SAY.find(x => !tutSaid(x.k) && (x.any || S.day < 3) && (() => { try { return x.c(h); } catch (e) { return false; } })()); if (!it) return;
  (S.tut.s = S.tut.s || []).push(it.k); tutSayT = now;
  if (it.ask) ask('tutHi', TUT_HI.q[toneOf(h)], TUT_HI.o.slice(), {}, 1); else { TALKN++; try { say(it.t); } finally { TALKN--; } }   // 這些是說給你聽的：寫進訊息列，也冒泡泡
  if (typeof save === 'function') save(); }
setInterval(() => { try { tutSayTick(); } catch (e) {} }, 400);
function tutPick(){ if (typeof tutMig === 'function') tutMig();
  if (!S || !S.tut || !S.tut.on || offline || typeof DEV !== 'undefined' && DEV) return null;
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return null;
  if (document.querySelector('#mission.on, #thea, #end.on, #dying.on, #evp.on')) return null;   // 有小卡、劇場、整頁畫面（你是誰、選勇者、換代）在開，先等；v20.76（開發者 12/7「經紀人還沒選完，教學擋住選經紀人的資訊」）
  if (tutCur && !tutHas('d', tutCur.n) && !tutHas('k', tutCur.n) && tutCur.when()) return tutCur;
  return TUT.find(t => !tutHas('d', t.n) && !tutHas('k', t.n) && t.when()) || null;
}
function tutDraw(){
  const G = tutEl('tutG', 'tutg'), A = tutEl('tutA', 'tuta'), B = tutEl('tutB', 'tutb');
  const t = tutPick(); if (t !== tutCur) { tutCur = t; tutX = false; }
  if (!t) { G.hidden = A.hidden = B.hidden = true; tutKey = ''; return; }
  const [el, line] = t.at(), ap = $('app').getBoundingClientRect();
  if (el && el !== tutScr && el.closest && el.closest('#shB') && !tutVis(el)) { tutScr = el; try { el.scrollIntoView({ block:'center', behavior:'smooth' }); } catch (e) {} }
  const r = tutVis(el);
  // v20.84（12/8 試跑）：開著面板或互動選單、要按的又不在畫面上，整個教學先收起來，不擋你在看的東西
  if (!r && (sheetT || $('tmenu') || $('hmenu'))) { G.hidden = A.hidden = B.hidden = true; return; }
  // 黃光＋箭頭
  if (r && !tutX) {
    Object.assign(G.style, { left:r.left - 4 + 'px', top:r.top - 4 + 'px', width:r.width + 8 + 'px', height:r.height + 8 + 'px' }); G.hidden = false;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; let d, x, y;
    if (r.width > ap.width * .6) { d = 'd'; x = cx - 18; y = r.top - 48; }   // 寬的（回話）：箭頭在上面往下指
    else if (cy < innerHeight * .4) { d = 'u'; x = cx - 18; y = r.bottom + 8; }
    else if (cx < ap.left + ap.width / 2) { d = 'l'; x = r.right + 8; y = cy - 18; }
    else { d = 'r'; x = r.left - 48; y = cy - 18; }
    A.className = 'tuta ' + d; Object.assign(A.style, { left:x + 'px', top:y + 'px' }); A.hidden = false;
  } else G.hidden = A.hidden = true;
  // 說話框：要按的在下半部就貼上面，不然貼下面（訊息列上面）
  const at0 = $('tcol') && tutVis($('tcol')), shS = sheetT && tutVis($('shS')), bh = B.offsetHeight || 100;
  // v20.84（12/8 試跑「教學框蓋住委託頁的『選單』和 ×」）：面板開著時，上面那格放在分頁列下面，不蓋標題和關閉鈕
  const topY = (shS ? shS.bottom : at0 ? at0.bottom : ap.top + 70) + 8;
  // 要按的在下半部才放上面，不然貼下面（面板開著也一樣）
  const top = r ? r.top + r.height / 2 > innerHeight * .5 && !(r.top < topY + bh + 6) : false;
  const ft = tutVis(document.querySelector('#app .chat'));   // 下面的訊息列（#feed 收起來時是 0 高，不能用）
  B.style.left = ap.left + 10 + 'px'; B.style.width = ap.width - 20 + 'px';
  if (top) { B.style.top = topY + 'px'; B.style.bottom = ''; }
  else { B.style.top = ''; B.style.bottom = innerHeight - (ft ? ft.top : innerHeight) + 8 + 'px'; }
  B.hidden = false;
  const key = t.n + '|' + line + '|' + tutX + '|' + H().name; if (key === tutKey) return; tutKey = key;
  const dots = Array.from({ length:TUT_N }, (_, i) => `<i class="${i < t.n ? 'on' : ''}"></i>`).join('');
  B.innerHTML = `<span class="tutp">${pimg(H())}</span>${tutX ? '' : '<button class="tutx" data-tut-x="1" aria-label="關掉教學">✕</button>'}<b class="tutn">${esc(H().name)}</b>
    <div class="tutt">${tutX ? '……好吧，你很懂。那我閉嘴。' : esc(line)}</div>
    ${tutX ? `<div class="tutc"><button class="pb" data-tut-k="step">這步先不用</button><button class="pb tutoff" data-tut-k="all">整個教學都關掉</button><button class="pb" data-tut-k="back">還是教我</button></div><div class="tutf">關掉之後，設定裡可以再打開</div>`
      : `<div class="tutf"><span class="tutd">${dots}</span><span>${t.n}／${TUT_N}</span></div>`}`;
  B.querySelectorAll('[data-tut-x]').forEach(b => b.onclick = () => { tutX = true; tutDraw(); });
  B.querySelectorAll('[data-tut-k]').forEach(b => b.onclick = () => { const k = b.dataset.tutK;
    if (k === 'step') { S.tut.k = S.tut.k || []; S.tut.k.push(t.n); }
    else if (k === 'all') { S.tut.on = 0; toast('教學關掉了，設定裡可以再打開'); }
    tutX = false; tutCur = null; tutDraw(); if (k !== 'back' && typeof save === 'function') save(); });
}
// 第 1 步：按了回話（或時間到題目沒了）就算學會；第 2 步：排進排程就算學會
{ const a0 = answer; answer = function(i, silent){ const was = tutCur && tutCur.n === 1 && S.q === tutQ; a0(i, silent); if (was) tutDone(1); }; }
{ const e0 = enqueue; enqueue = function(o){ e0(o); if (S.queue.some(it => it.kind !== 'rest' && it.by !== 'hero')) tutDone(3); }; }   // 他自己接的不算你學會了
// 第 2 步：點他之後，在外面按了加油、或在村子傳了一則／約了一次，就算學會
{ const t0 = talk; talk = function(i){ const was = tutCur && tutCur.n === 2; t0(i); if (was) tutDone(2); }; }
{ const b0 = bondDo; bondDo = function(i){ const was = tutCur && tutCur.n === 2; b0(i); if (was) tutDone(2); }; }
{ const d0 = doCmd; doCmd = function(k){ const was = tutCur && tutCur.n === 2 && k === 'cheer'; d0(k); if (was) tutDone(2); }; }
function tutToggle(){ if (!S.tut) S.tut = { on:0, d:[], k:[] }; S.tut.on = S.tut.on ? 0 : 1; if (S.tut.on) { S.tut.k = []; S.tut.v = 2; } tutCur = null; tutDraw(); }
setInterval(() => { try { tutDraw(); } catch (e) {} }, 150);
