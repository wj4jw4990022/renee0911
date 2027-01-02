// §I2-8-頁　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · hearttalk.js：約出去那晚他主動說心事＝整頁的夜晚（方絢 2027/1/2 選「乙 整頁的夜晚」「照定案做」）
//   要排在 dark3.js、office5.js、grass5.js 後面：等它們把約會的錢、心情、宵夜都算完，才輪到他開口
//   HT 只在畫面上、不存檔：聊到一半關掉＝不算，按「聊完了」才一次記下（life.js hlEnd）
//   整頁用劇場同一個代號 #thea：會自己跳出來的東西全部認得，會先等；時鐘、腳步從約會結算那一刻停住（htOn）
'use strict';
let HT = null;   // { ph:'wait' 數字還在跳／'page' 整頁開著／'out' 說道謝的話, k, t0, v:他來開口時要用的資料 }

// ================= 你回的話（方絢 1/2：照他說的每一組、每一回各寫一句）=================　§I2-8-頁-1
//   HT_R[第幾層][第幾組][第幾回]＝[給建議, 開個玩笑]；會變的那幾句用在乎的事（desires）或人生目標（goal）查，'' ＝查不到時用的
const HT_R = {
  3:[
    [ { family:['先想想，你想要什麼樣的日子', '你先學會煮飯再說吧'], honor:['把最近打贏的事也寫進去吧', '信裡有沒有說我壞話？'], status:['每件委託都做好，名字自己會傳開', '賣烤地瓜的一定知道'], eating:['說吧，說出來才有人幫你', '我先把嘴巴摀起來'], idealism:['衝之前，先看清楚對面有幾個人', '差點？你的腳都跨出去了吧'], social:['下次找個人一起坐', '你可以跟碗聊天，它很會聽'], physical:['練完要記得休息，那也是練習', '再強下去，門都要被你拆了'], vengeance:['先說給我聽，心裡會輕一點', '他欠你錢嗎？我幫你算利息'], '':['慢慢說，從最小的那件開始', '想太多，頭髮會掉喔'] },
      { family:['那就從存一點錢開始，慢慢來', '等你的人，要先準備一條大毛巾'], honor:['找一天回去，讓他們親眼看看你', '抬太高，小心脖子痠'], status:['先想好，你要大家記得你什麼', '「喔！那個勇者！」像這樣嗎？'], eating:['列一張單子，吃過一道就打勾', '那我的錢包要先躲起來'], idealism:['先把自己顧好，才護得住別人', '那我被欺負的時候，就靠你了'], social:['先從記住每個人的名字開始', '你說要請客，人就來了'], physical:['那就每天贏昨天的自己一點', '最強的人要請客喔'], vengeance:['別一個人去，先來跟我說', '算帳我很在行，叫我一起去'], '':['好，想說的時候再來找我', '話說一半，我今晚會睡不著'] } ],
    [ ['去哪都好，先睡飽再說', '你會躺在床上，哪裡都不去'],
      { family:['去敲敲門，問問是誰的房子', '先看屋頂會不會漏水'], honor:['別只站門口，進去吃頓飯吧', '站久一點，鄰居才看得夠'], status:['先去跟他們打招呼，他們就會聊你', '有啊，聊你怎麼躲在旁邊偷聽'], eating:['一次點三道就好，肚子才裝得下', '那你隔天要用滾的去上工'], idealism:['帶幾本故事書去，他們會很高興', '你會被他們當馬騎一整天'], social:['先看好天氣，也記得帶水桶', '說好了，肉你烤，我負責吃'], physical:['那天也要留一點時間休息', '不用做事的日子，你還是在流汗'], vengeance:['想好要說的第一句，就不會慌', '你光站在那裡，他就嚇到了'], '':['那就空一天，走到哪算哪', '那我先幫你想：睡覺'] } ] ],
  4:[
    [ { rev:['記得。再說一次，會想得更清楚', '我記性很差，可是這件忘不了'], '':['想清楚再說，我不趕時間', '你該不會偷吃了我的便當？'] },
      { seiko:['玩可以，留一點錢應急', '玩的時候，記得叫我'], etf:['每個月固定存一點，不要動它', '客廳要留一張椅子給我'], slash:['先想好，哪些工作你不接', '那我先把繩子收起來'], cert:['要準備的東西，一樣一樣來', '到時候要叫你騎士大人嗎？'], health:['危險的案子少接，慢一點沒關係', '種出來的第一顆菜要寄給我'], filial:['寄之前，先留一點給自己', '寄太多，家裡會以為你挖到金礦'], shop:['先想清楚，你要賣什麼、賣給誰', '招牌借我看，字有沒有寫錯'], '':['慢慢想，這種事不用急', '想到了先跟我說，我不收錢'] } ],
    [ ['現在開始想，到時候就不會慌', '來幫我寫帳本？我缺人'],
      { seiko:['記得留一份回來的車錢', '錢花光那天，記得寄信給我'], etf:['先種好養的花，別選太難的', '那我每天去你家門口喝茶'], slash:['每到一個地方，就寄封信回來', '我這裡最需要你，不准走'], cert:['現在就可以練習怎麼教人', '第一堂課，先教他們怎麼跌倒'], health:['先問問看，一塊田要多少錢', '早上看日出？你起得來嗎'], filial:['不用等到那時候，有空就回去', '那你會被叫去洗一輩子的碗'], shop:['店名先寫下來，免得忘了', '說好了，第一個來的不用付錢'], '':['想到一點，就記一點', '那就先當勇者當到一百歲'] } ] ],
  5:[
    [['說說看，說出來就沒那麼可怕', '我猜是青菜'], ['那就繼續數，數到十就過去了', '下次我幫你數，我數得比較快']],
    [['危險的案子，我們就不要接', '不准。你還欠我一頓飯'], ['把你的事寫下來，我幫你留著', '你吃飯那麼大聲，誰忘得了']],
    [['多說一點，他是什麼樣的人？', '會跟你搶點心的那種嗎？'], ['寫封信吧，現在說也不晚', '說不定哪天，他會來找你簽名']],
    [['後來有跟他說對不起嗎？', '這種事，你現在才招？'], ['鍋子沒關係，人沒受傷就好', '原來你第一個對手是鍋子']],
    [['想到會怕的話，慢慢說', '難怪你進門都先看出口在哪'], ['找得到他的話，去說聲謝謝', '那你要多練背人，我先報名']],
    [['下次晚上出門，多帶一盞燈吧', '那你晚上上廁所怎麼辦？'], ['燈就一直留著，不用不好意思', '那盞燈比我還可靠']],
    [['現在開始，學一件別的本事', '你吃飯的時候，明明很有力氣'], ['別看他們，看你救過的那些人', '誰敢那樣看你，我先瞪回去']],
    [['牠叫什麼名字？可以多說一點', '牠跟你一樣愛撿東西吃嗎？'], ['找一天去山上，跟牠說說話', '牠一定是去山上當老大了']],
    [['那時候怎麼了？說說看', '幸好，不然我要去哪找人'], ['下次想收行李，先來找我', '那我要去跟太陽說聲謝謝']] ] };
function htMe(h, D, r){ const x = ((HT_R[D.L] || [])[HL_T[D.L].indexOf(D.T)] || [])[r]; const k = D.L === 3 ? (h.des || [])[1] : r ? h.goal : h.revealed ? 'rev' : '', p = !x ? ME_HL.slice(1) : Array.isArray(x) ? x : x[k] || x[''] || ME_HL.slice(1); return [ME_HL[0], p[0], p[1]]; }

// ================= 什麼時候開口 =================　§I2-8-頁-2
const htOn = () => !!HT, htCover = () => !!HT && HT.ph === 'page' && performance.now() - HT.op > 900;   // 時鐘停住；整頁已經蓋滿（底下的村子先不畫）
const HT_WAIT = 2500, HT_OUT = 2600;   // 約會的數字跳完才淡入；聊完的數字跳完時鐘才走
// 別的東西正開著：這晚不說，也不算用掉（heartWk 沒寫）
function htNo(h){ return offline || !h || h.act === 'dying' || S.q || S.bq || S.needPick || DR || $('thea') || $('opCv') || S.agOut || S.agPend /* 你排了陪完就去談案子：約會一結束你就出門，這晚不說 */ || famGrief(h) || bigAny() || bigLate() || lfeDue() || abScene(h) || popHold() || awBusy() || sheetT || $('tmenu') || $('hmenu') || !!tutCur || tutHold()
  || MC_W || TS || RAID || VRAID || TRIP || S.tut && S.tut.on && (S.tut.line || S.tut.fk) || $('alerts').classList.contains('open') || $('app').classList.contains('chatx') || !!document.querySelector('#mission.on, #pop.on, #evp.on, #end.on, #dying.on'); }
// 兩個人真的都到了：屋裡看今晚在那間房間一起待過；散步看你站在他旁邊
function htPlace(h, k){ if (!h || heroMap(h) !== 'vil' || V.x == null || V.exiting || V.st) return null; if (k === 'walk') return !V.inside && !V.pk && ME_F && !ME_F.out && ME_F.at ? 'walk' : null;
  const was = DU.w && DU.w.wk === dk() && DU.w.room === V.inside || k === 'meal' && G5D && G5D.wk === dk(); if (!was) return null;
  return k === 'meal' ? V.inside === 'tavern' ? 'meal' : null : V.inside === 'office' ? 'lounge' : V.inside === 'tavern' ? 'drink' : null; }
{ const d0 = dateSettle; dateSettle = function(h){ const k = h && h.date && h.date.k, du = k && h.date.du, at = k && k !== 'party' && !offline ? htPlace(h, k) : null; d0.apply(this, arguments); if (at) try { heartDate(h, k, at); if (HT && S.lz && S.lz.k === 'boss') { HT.z = S.lz; HT.z.du = HT.z.du || du; } } catch (e) { HT = null; frameErr(e); } }; }   // 最外面這層：錢、心情、宵夜、那道菜都算完了
function htWait(h, k, at, L){ HT = { ph:'wait', k, at, L, h, t0:performance.now() }; requestAnimationFrame(htLoop); }
function htOff(){ const d = HT && HT.box; if (d) d.remove(); HT = null; }   // 直接收掉，什麼都不記
function htLoop(now){ if (!HT) return; try {
    if (HT.h !== H() || ['dead', 'retired', 'left', 'dying'].includes(HT.h.act)) return htOff();
    if (HT.ph === 'wait') { if (document.hidden) HT.t0 = Math.max(HT.t0, now - 800); else if (now - HT.t0 > HT_WAIT) { if (htNo(HT.h)) return htOff(); apLook(); /* 鏡頭停在別的地方：先回他身上，聊完才看得到他道謝 */ heartOpen(HT.h, { L:HT.L, at:HT.at }); } }
    else if (HT.ph === 'page') htTick(now); else if (now - HT.t0 > HT_OUT) { HT = null; popMark(); return; }
  } catch (e) { console.error(e); return htOff(); }
  requestAnimationFrame(htLoop); }

// 停住的時候，畫面留在結算前那一刻：兩個人還坐在原位（不然 22:00 一到他就起身、你先不見）。只在畫的時候換，畫完馬上換回來，不會存進去
function htStill(f, self, a){ const z = HT && HT.z; if (!z || z !== S.lz || !z.done) return f.apply(self, a); const t = S.t; z.done = 0; S.t = t - Math.max(0, hourOf() - (z.dm ? 18.5 : 22) + .004) / 24 * DAY_SEC; try { return f.apply(self, a); } finally { S.t = t; z.done = 1; } }
{ const m0 = drawMap; drawMap = function(){ return htStill(m0, this, arguments); }; const t0 = renderTop; renderTop = function(){ return htStill(t0, this, arguments); }; const e0 = meetTop; meetTop = function(){ return htStill(e0, this, arguments); }; }
const htHr = hr => HT && HT.z ? Math.max(hr, HT.z.dm ? 18.5 : 22) : hr;   // 最上面的鐘照樣寫 22:00
{ const b0 = duBubs; duBubs = function(){ b0.apply(this, arguments); if (HT && HT.ph === 'out' && HT.thx) g5PSay(DU.hx, DU.hy - 23, HT.thx); }; }   // 聊完那句道謝：在屋裡也冒在他頭上

// ================= 整頁：字和選項 =================　§I2-8-頁-3
//   st：low 他停下來 → ask 先問 → 1 第一回 → 1r 他的反應 → 2 第二回 → 2r 最後一句 → end
const HT_PL = { meal:'酒館', drink:'酒館', lounge:'事務所交誼廳', walk:'廣場' }, HT_IC = ['一起感受', '務實', '開玩笑'];
function htPage(D, at){ const h = H(), t = performance.now(); if (!HT) requestAnimationFrame(htLoop); HT = Object.assign(HT || { at:at || 'walk' }, { ph:'page', h, D, op:t, last:t, dr:0, near:0, lk:null, a:null }); try { agApply(); } catch (e) {}
  const d = HT.box = document.createElement('div'); d.id = 'thea'; d.className = 'htv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', `${h.name}跟你說心事`);
  d.innerHTML = `<canvas></canvas><div class="htsh"></div><div class="httag">${HT_PL[HT.at]}・${hlWhen()}</div><div class="htpan"></div>`; $('app').appendChild(d);
  HT.pan = d.querySelector('.htpan'); d.onclick = () => htTry(htTap); SFX('ui_card', { v:.6 }); htGo('low'); }
function htGo(st){ const h = HT.h, D = HT.D; HT.st = st; HT.at0 = performance.now(); HT.au = 0; HT.ty = null; const r = parseInt(st) || 0; let t = '', nm = esc(h.name), me = '', nar = 0;
  if (st === 'low') { t = `${h.name}放慢了動作，好像有話想說`; nar = 1; nm = ''; }
  else if (st === 'ask') t = HT.ask || (HT.ask = hlTxt(h, '老闆……我可以跟你說件事嗎'));
  else if (st === '1' || st === '2') { t = D.say[r - 1]; HT.a = HT.lk = null; if (st === '2') HT.nr = performance.now(); }
  else { const P = D.pk[r - 1]; t = P.re; me = P.me; }
  HT.pan.innerHTML = `${me ? `<div class="htme"><small>你</small>${wb(me)}</div>` : ''}${nm ? `<div class="htnm">${nm}</div>` : ''}<div class="htln${nar ? ' nar' : ''}" aria-live="polite"></div><div class="htbt"></div>`;
  const P = tonePlan(t, h, nar ? { nar:1 } : { hint:D.L === 5 && r && !me ? 'sad' : '' }); HT.ty = { P, T:toneDom(HT.pan.querySelector('.htln'), P), n:0, t:0, nar }; htFit(); }
function htDone(){ const Y = HT.ty; if (!Y) return; HT.ty = null; Y.T.all(); HT.ok = performance.now() + 450; const D = HT.D, b = HT.pan.querySelector('.htbt'), st = HT.st;
  if (st === '1' || st === '2') { const M = D.me[+st - 1]; b.innerHTML = HL_ATT.map((n, i) => `<button type="button" class="htop" data-ht="${i}">${brIcon(HT_IC[i])}<span><small>${n}</small><b>${wb(M[i])}</b></span></button>`).join(''); b.querySelectorAll('[data-ht]').forEach(x => x.onclick = e => { e.stopPropagation(); htTry(() => htPick(+x.dataset.ht)); }); }
  else if (st === '2r') { b.innerHTML = `${D.fx ? `<div class="htnote">${IC('打勾', 2)}<span><b>他跟你說過的事</b>${esc(D.fx)}</span></div>` : ''}<button type="button" class="htend">聊完了</button>`; b.querySelector('.htend').onclick = e => { e.stopPropagation(); htTry(htEnd); }; }
  else b.innerHTML = `<div class="httap">${apTap()}</div>`; htFit(); }
const htTry = f => { try { f(); } catch (e) { console.error(e); htOff(); } };   // 按的時候出錯：收掉這一頁，不要卡住
function htTap(){ if (!HT || HT.ph !== 'page' || performance.now() - HT.op < 500) return; if (HT.ty) return htDone(); if (performance.now() < HT.ok) return; const n = { low:'ask', ask:'1', '1r':'2' }[HT.st]; if (n) { SFX('ui_tap', { v:.5 }); htGo(n); } }
function htPick(a){ if (!HT || HT.ph !== 'page' || HT.ty || performance.now() < HT.ok || !['1', '2'].includes(HT.st)) return; SFX('ui_pick'); const r = +HT.st; HT.lk = hlPick(a, r - 1); HT.a = a; htGo(r + 'r'); }
function htEnd(){ if (!HT || HT.ph !== 'page' || performance.now() < HT.ok || HT.st !== '2r') return; const h = HT.h, d = HT.box; SFX('ui_pick'); HT.ph = 'out'; HT.t0 = performance.now(); d.classList.add('bye'); setTimeout(() => d.remove(), 480); BUB.q.length = 0; BUB.cur = null; /* 約會時還沒說完的那句不要冒在道謝前面 */ hlEnd(h); HT.thx = BUB.q.length ? BUB.q[BUB.q.length - 1] : BUB.cur ? BUB.cur.t : ''; save(); }   // 先記下再淡出：這半秒關掉也算聊完

// ================= 整頁：場景 =================　§I2-8-頁-4
// 一格＝一個像素點；房間 100×54 那張放在中間，上面接屋梁、下面接地板。不會動的先畫好存著（HT.bg），人、火光、水、雨雪每 80 毫秒重畫
const htCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, htDisc = (g, x, y, r) => { for (let j = -r; j <= r; j++) { const a = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - a, y + j, a * 2 + 1, 1); } };
// 小人、家具都畫在 ctx 上：借大畫布左上角畫完搬過來，再把原本的放回去
function htOnCtx(g, ox, oy, w, hh, f){ const b = HT.sv || (HT.sv = htCv(160, 220)), q = b.getContext('2d'); q.clearRect(0, 0, 160, 220); q.drawImage(cv, 0, 0, 160, 220, 0, 0, 160, 220); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, 160, 220);
  try { ctx.save(); try { f(); } finally { ctx.restore(); } g.drawImage(cv, 0, 0, w, hh, ox, oy, w, hh); } finally { ctx.clearRect(0, 0, 160, 220); ctx.drawImage(b, 0, 0); ctx.restore(); } }
const htWx = () => f9Sn() ? 'snow' : f9Wet() ? 'rain' : '', htEve = () => hourOf() < 20;
function htSize(){ const w = HT.box.clientWidth, hh = HT.box.clientHeight, P = Math.max(w / 100, 5 * Math.min(w / 393, Math.max(.8, hh / 852))), W = Math.min(100, Math.ceil(w / P)), R = Math.min(218, Math.ceil(hh / P)), z = UIZ || 1, k = HT.at, wx = htWx(), key = [w, hh, W, R, k, wx, htEve() ? 1 : 0].join(); if (HT.key === key) return; HT.key = key;
  const sp = Math.floor((hh - 318 * z) / P); Object.assign(HT, { W, R, wx, y0:k === 'walk' ? clamp(sp - 70, 2, 34) : clamp(sp - 57, 4, 43) }); const c = HT.box.querySelector('canvas'); c.width = W; c.height = R; c.style.width = Math.ceil(W * P) + 'px'; c.style.height = Math.ceil(R * P) + 'px'; HT.glow = []; HT.bg = htCv(W, R); (k === 'walk' ? htBgOut : htBgIn)(HT.bg.getContext('2d')); HT.dk = [0, 1].map(htDark); }
function htGlass(g, x0, y0, eve, wx){ const C = wx ? ['#39415c', '#444c68'] : eve ? ['#8a4a7a', '#c8607a', '#e8875a', '#f2b060'] : null; if (!C) return; for (let y = 10; y < 22; y++) { if (y === 15) continue; g.fillStyle = C[Math.min(C.length - 1, Math.floor((y - 10) / 12 * C.length))]; g.fillRect(x0 + 84, y0 + y, 3, 1); g.fillRect(x0 + 89, y0 + y, 3, 1); } }
function htBgIn(g){ const { W, R, y0, at, wx } = HT, LG = at === 'lounge', X0 = HT.X0 = LG ? 0 : 100 - W, OL = FINK, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; let T = tavCv(true);
  if (LG) { T = htCv(100, 54); htOnCtx(T.getContext('2d'), 0, 0, 100, 54, () => RM('bg_tavern', 0, 54)); }
  for (let y = y0 - 1; y > -5; y -= 5) g.drawImage(T, X0, 28, W, 5, 0, y - 4, W, 5);   // 牆往上接
  r(0, y0 - 22, W, 9, OL); r(0, y0 - 20, W, 5, '#8a5636'); r(0, y0 - 20, W, 1, '#b87848'); [10, W - 13].forEach(x => { r(x - 2, 0, 9, y0 - 20, OL); r(x, 0, 5, y0 - 20, '#8a5636'); r(x, 0, 1, y0 - 20, '#b87848'); });   // 屋梁
  for (let y = y0 + 54; y < R; y += 7) g.drawImage(T, X0 + (X0 ? y % 2 ? 0 : -3 : y % 2 ? 0 : 3), 47, W, 7, 0, y, W, 7);   // 地板往下接
  g.drawImage(T, -X0, y0); if (!LG) htGlass(g, -X0, y0, htEve(), wx);
  const lx = HT.lx = LG ? 40 : (at === 'meal' ? 69 : 68) - X0, ly = y0 - 2; r(lx, y0 - 14, 2, 14, OL); r(lx - 5, ly, 12, 9, OL); r(lx - 4, ly - 1, 10, 11, OL); r(lx - 3, ly + 1, 8, 6, '#f2c14e'); r(lx - 3, ly + 1, 8, 1, '#fff3a0'); r(lx - 2, ly + 6, 6, 2, '#fffbe0');   // 吊燈
  HT.glow.push([lx + 1, ly + 18, 44]); if (LG) { HT.glow.push([25, y0 + 28, 28]); if ((S.office.lounge || 0) >= 3) HT.glow.push([78, y0 + 44, 14]); } else HT.glow.push(at === 'meal' ? [70 - X0, y0 + 36, 30] : [68 - X0, y0 + 30, 30]); }
function htBgOut(g){ const { W, R, y0, wx } = HT, gy = HT.gy = y0 + 47, Q = HT.Q = (W - 79) >> 1, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, eve = htEve();
  (wx ? eve ? ['#3a405c', '#454b68', '#515774', '#5d6380', '#6a708a'] : ['#1e2438', '#262d44', '#2f3750', '#39415c', '#444c68'] : eve ? ['#4a3a78', '#7a4a86', '#b25c82', '#e07a68', '#f4a860'] : ['#161c44', '#1b2350', '#222c5e', '#2b376c', '#354478']).forEach((q, i) => r(0, Math.round(i * gy / 5), W, Math.ceil(gy / 5) + 1, q));
  if (!wx && !eve) { const mx = 60 + Q, my = Math.max(13, y0 - 20); [[10, 'rgba(255,250,220,.10)'], [8, 'rgba(255,250,220,.16)'], [5, '#fff6d8']].forEach(([a, q]) => { g.fillStyle = q; htDisc(g, mx, my, a); }); r(mx - 2, my - 1, 2, 2, '#e6dcb4'); r(mx + 2, my + 2, 1, 1, '#e6dcb4'); }
  if (!wx && eve) [[8, 14, 16], [44, 24, 20], [60 + Q, 9, 13]].forEach(([x, y, w]) => { r(x, y, w, 2, '#f0a078'); r(x + 3, y - 1, w - 7, 1, '#ffc890'); });   // 傍晚的雲
  g.drawImage(BFIMG.shop, -30, gy - 50); g.drawImage(BFIMG.home_2, 50 + Q * 2, gy - 49); r(0, gy - 3, W, 4, wx === 'snow' ? '#dfe6f2' : '#4c7a46'); r(0, gy, W, 1, FINK);
  const sn = wx === 'snow', d = sn ? '#cdd6e6' : '#8f866f'; for (let y = gy + 1; y < R; y++) { const n = (y - gy) % (sn ? 9 : 6) === 5; r(0, y, W, 1, n ? d : sn ? '#e8edf6' : '#b0a68a'); if (!sn && !n) for (let x = Math.floor((y - gy) / 6) % 2 * 6; x < W; x += 12) r(x, y, 1, 1, d); }
  if (wx === 'rain') [[6, 26, 14], [58, 32, 16], [30, 44, 12]].forEach(([x, y, w]) => { r(x + Q, gy + y, w, 2, '#8fa0b4'); r(x + Q + 2, gy + y, w - 6, 1, '#b8c8d8'); });   // 水窪
  HT.glow.push([70 + Q, gy - 5, 30], [38 + Q, gy + 9, 27], [38 + Q, gy + 9, 20]); }
// 暗處和燈光：一圈一圈（跟遊戲晚上同一種），兩張輪流＝火光晃
function htDark(f){ const { W, R, glow, at } = HT, d = htCv(W, R), l = d.getContext('2d'), eve = htEve(); l.fillStyle = at === 'walk' ? `rgba(16,18,58,${eve ? .24 : .5})` : `rgba(20,14,44,${eve ? .46 : .62})`; l.fillRect(0, 0, W, R); l.globalCompositeOperation = 'destination-out'; l.fillStyle = 'rgba(0,0,0,.36)'; glow.forEach(([x, y, r]) => [1.25, 1, .74, .48].forEach(q => htDisc(l, x, y, Math.round(r * q) + f)));
  l.globalCompositeOperation = 'source-over'; l.fillStyle = 'rgba(255,180,80,.10)'; glow.forEach(([x, y, r]) => [1, .62].forEach(q => htDisc(l, x, y, Math.round(r * q) + f))); return d; }
// 兩個人現在的樣子：照走到哪一步、你選了什麼、他喜不喜歡
function htPose(now){ const st = HT.st, a = HT.a, lk = HT.lk, t = now - HT.at0, b = Math.floor(now / 1100) % 4 === 0 ? 1 : undefined, re = st === '1r' || st === '2r';
  let he = { expr:'sad', armF:'chest', sq:b }, me = { sq:Math.floor((now + 600) / 1100) % 4 === 0 ? 1 : undefined };
  if (st === 'low') he = { expr:'sad', armF:'chest', sq:1, shut:t % 3000 > 2000 }; else if (st === 'ask') he = { expr:'nervous', armF:'chest', sq:b };
  else if (st === '1') me.armF = 'cheek'; else if (st === '2') { he = { expr:'nervous', armF:'cheek', sq:b }; me.armF = 'cheek'; }
  if (re) { me = a === 0 ? { armF:'chest', sq:t < 1500 && Math.floor(t / 260) % 2 ? 1 : undefined } /* 點點頭 */ : a === 1 ? { armF:Math.floor(t / 380) % 2 && t < 2300 ? 'diag' : 'out', expr:'serious' } : { armF:t < 1800 && Math.floor(t / 200) % 2 ? 'up' : 'diag', expr:'happy' };
    he = lk > 0 ? a === 2 ? { expr:'happy', armF:'cheek', sq:t < 1500 && Math.floor(t / 160) % 2 ? 1 : undefined } /* 笑出來 */ : { expr:'happy', armF:'diag', sq:b } : lk < 0 ? { expr:'serious', armF:'chest', armB:'chest', away:1 } /* 轉過去 */ : { armF:'chest', sq:b }; if (lk < 0 && t > 700) me.expr = 'nervous'; }
  return [he, me]; }
function htDraw(now){ htSize(); const { W, R, y0, at, wx, Q, gy, X0 } = HT, g = HT.box.querySelector('canvas').getContext('2d'), h = HT.h, [he, me] = htPose(now), nr = HT.nr ? clamp((now - HT.nr) / 600, 0, 1) : 0, mv = nr > 0 && nr < 1; g.imageSmoothingEnabled = false; g.drawImage(HT.bg, 0, 0);
  const sp = (p, x, y, o) => { const q = Object.assign({ moving:false, noEmo:true }, o); delete q.away; drawSprite(ctx, p, Math.round(x), y, false, now, q); }, hL = { left:!he.away }, tw = Math.floor(now / 180) % 2;
  if (at === 'walk') { if (!wx && !htEve()) [[6, 20], [18, 8], [30, 30], [41, 14], [52, 36], [9, 44], [71, 40], [24, 50], [74, 12], [46, 48]].forEach(([x, y], i) => { if (y > gy - 30) return; g.globalAlpha = Math.floor(now / 700 + i * 1.7) % 5 ? i % 3 ? .9 : .55 : .25; g.fillStyle = '#fff'; g.fillRect(x + Q, y, 1, 1); }); g.globalAlpha = 1;
    const o0 = [RN.on, RN.h, RN.me, RN.pts]; if (wx === 'rain') { RN.on = 1; RN.h = { u:1, c:0, m:'umb' }; RN.me = { u:1, c:0, m:'umb', at:now }; RN.pts = []; } else RN.on = 0;
    try { htOnCtx(g, 0, 0, W, Math.min(R, 219), () => { ctx.translate(Q, 0); ctx.drawImage(BFIMG.fountain, 2, gy - 38); const L = isoCanvas('p_lamp', 'night'); ctx.drawImage(L, 63, gy + 19 - L.height); pR(68, gy - 7, 5, 4, '#ffd25a'); pR(69, gy - 6, 3, 2, '#fff3c0');
      if (wx) { const A = Object.assign({}, he, hL), B = Object.assign({}, me), x = (wx === 'rain' ? 20 : 27) + 4 * nr; if (wx === 'rain') { delete A.armF; delete A.armB; delete B.armF; RN.pts = [{ o:bossP(), x, y:gy + 19, t:performance.now() }]; } sp(h, 54, gy + 19, A); sp(bossP(), x, gy + 19, Object.assign(B, { moving:mv, left:false })); }   // 站著說：下雨撐傘（傘拿在外側），下雪不撐傘，跟地圖上一樣
      else { sp(h, 47, gy + 15, Object.assign({ crouch:true }, he, hL)); sp(bossP(), 28 + 3 * nr, gy + 15, Object.assign({ crouch:true }, me)); } }); } finally { [RN.on, RN.h, RN.me, RN.pts] = o0; } }
  else { if (!HT.LG && wx && at !== 'lounge') for (let i = 0; i < 7; i++) { const c = [84, 85, 86, 89, 90, 91, 85][i], k = (now / (wx === 'rain' ? 260 : 1500) + i * .37) % 1, y = 10 + Math.floor(k * 11); g.fillStyle = wx === 'rain' ? '#bed7f5' : '#fff'; if (y !== 15) g.fillRect(c - X0, y0 + y, 1, wx === 'rain' && y < 14 ? 2 : 1); }   // 窗外也在下
    htOnCtx(g, 0, y0, W, 54, () => { ctx.translate(-X0, 0);
      if (at === 'lounge') { const mx = 14 + 3 * nr, hx = 34; sp(h, hx, 31, Object.assign({}, he, hL)); sp(bossP(), mx, 31, Object.assign({ moving:mv }, me)); RM('counter', 2, 52); lsPut('cup', Math.round(mx) + 8, 33); lsPut('cup', hx - 7, 33); if ((S.office.lounge || 0) >= 3) { FD(FS.stove(), 72, 50); FD(FS.pot(), 76, 26); pR(75, 46, 8, 1, tw ? '#f28c28' : '#f7c94a'); for (let i = 0; i < 3; i++) { const q = (now / 1400 + i / 3) % 1; ctx.globalAlpha = .7 * (1 - q); pR(Math.round(79 + Math.sin(q * 6) * 2), Math.round(18 - q * 14), 2, 2, '#fff'); } ctx.globalAlpha = 1; } return; }
      llBar(now); RM('counter', 2, 48);
      if (at === 'meal') { const mx = 51 + 4 * nr, hx = 84; FD(MEAL_FS.mstool(), 47, 50); FD(MEAL_FS.mstool(), hx - 6, 50); sp(h, hx, 42, Object.assign({}, he, hL)); sp(bossP(), mx, 42, me); FD(MEAL_FS.mtabM(), 54, 50); FD(MEAL_FS.roast0(), 73, 41); FD(MEAL_FS.juice(), 62, 41); pR(69, 36, 3, 5, FINK); pR(70, 37, 1, 4, '#fff6de'); pR(70, 35 - tw, 1, 2 + tw, '#ffd25a'); }   // 桌上一根蠟燭
      else { const mx = 57 + 3 * nr, hx = 78; RM('stool', 88, 48); sp(h, hx, 44, Object.assign({}, he, hL)); sp(bossP(), mx, 44, Object.assign({ moving:mv }, me)); lsPut('cup', hx - 7, 42); lsPut('cup', Math.round(mx) + 8, 42); } }); }
  g.drawImage(HT.dk[Math.floor(now / 300) % 3 ? 0 : 1], 0, 0);
  if (wx && at === 'walk') for (let i = 0; i < (wx === 'rain' ? 60 : 50); i++) { const u = (i * .618) % 1, s = .7 + (i % 5) * .12, k = (now / (wx === 'rain' ? 520 : 6500) * s + (i * .377) % 1) % 1, x = Math.floor(u * W + (wx === 'rain' ? 0 : Math.sin(now / 900 + i) * 2)); g.fillStyle = wx === 'rain' ? 'rgba(190,215,245,.55)' : '#fff'; g.fillRect(x, Math.floor(k * R * .8), 1, wx === 'rain' ? 4 : i % 3 ? 1 : 2); } }
function htTick(now){ const d = Math.min(100, now - HT.last); HT.last = now; const Y = HT.ty;
  if (Y && now - HT.op > 650) { Y.t += d; const n = Y.T.upd(Y.t); if (n > Y.n) { if (!Y.nar) toneTalk(Y.P, n - 1, HT.h); Y.n = n; } if (n >= Y.P.n && Y.t >= Y.P.ms) htDone(); }
  else if (!Y && ['low', 'ask', '1r'].includes(HT.st) && apStep(HT, d, HT.pan.querySelector('.htln'))) htTap();   // §K3-1-4 開著「自己接下一句」時
  if (now - HT.dr >= 80) { HT.dr = now; htDraw(now); } }
// 字多、畫面矮：下面那塊一起縮小，不蓋到兩個人
function htFit(){ const p = HT.pan, c = HT.box; p.style.zoom = ''; const z = parseFloat(getComputedStyle(p).zoom) || 1, hh = c.clientHeight, lim = hh * .6; const n = p.offsetHeight * z; if (n > lim) p.style.zoom = z * lim / n; }
