// v20.66 新手教學（開發者 12/7：根甲＝他邊玩邊帶；第二層甲＝7 步都由他教；長相照桌面「勇者經紀人_草圖_新手教學.png」）
// S.tut = { on:1, d:[做完的步], k:[這次先不用的步] }；只有第一代新開的遊戲有（舊存檔沒有 S.tut，設定裡可以打開）
// 一步＝碰到該學的時候才出現：他說一句＋黃光框住要按的按鈕＋箭頭跳；畫面不變暗，遊戲照常走
const TUT_N = 7;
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
  { n:2, when:() => !S.q && S.offers.some(o => !o.post) && !S.queue.some(it => it.kind !== 'rest') && H().act !== 'mission',
    at:() => {
      if (sheetT === 'quest' && SS('q')) {
        if (typeof mIn !== 'undefined' && mIn && $('mGo')) return [$('mGo'), hourOf() < 12 && H().act === 'idle' ? '排進排程，我就出發。……要反悔趁現在。' : '排進排程，下個月一早我就出發。……要反悔趁現在。'];
        return [document.querySelector('#shB .qk[data-o]'), '挑一件。……挑我打得贏的，拜託。'];
      }
      if (sheetT === 'menu') return [document.querySelector('[data-mb="q"]'), '按這個。……危險的部分我來，簽名的部分你來。'];
      if (sheetT) return [null, ''];   // v20.84（12/8 試跑：教學框蓋住設施、人物這些不相干的頁）：開著別的頁，這步先不出來
      return [$('bMenu'), '老闆，接個案子吧。……不是我想工作，是房租在看我。']; } },
];
function tutPick(){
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
{ const e0 = enqueue; enqueue = function(o){ e0(o); if (S.queue.some(it => it.kind !== 'rest')) tutDone(2); }; }
function tutToggle(){ if (!S.tut) S.tut = { on:0, d:[], k:[] }; S.tut.on = S.tut.on ? 0 : 1; if (S.tut.on) S.tut.k = []; tutCur = null; tutDraw(); }
setInterval(() => { try { tutDraw(); } catch (e) {} }, 150);
