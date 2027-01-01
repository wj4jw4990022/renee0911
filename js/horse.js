// §I5 §業-路　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · horse.js：挑馬、取名字、馬拴在住處門口、去王都的趕路動畫（方絢 12/22「可以」，計畫：王都分部和買馬 第一段）
//   ①六種毛色、六種鬃毛；你自己的馬、你送他的馬都由你挑顏色、取名字，最後一步才付錢；他存錢自己買的由他照個性挑，再問你叫什麼名字好
//   ②不騎的時候馬拴在他住的地方門口（房子、旅館），你的馬拴在事務所旁邊；他走出門就上馬，回家才拴好。騎的、拴的、賽馬的都是同一匹
//   ③村子 ↔ 王都：騎馬 10 分鐘（感情 100 約 8 分鐘；1/1 方絢選乙，原本 1 小時）、馬車 15 分鐘，路上換成 3～4 秒的趕路畫面；點一下跳過，時間和車費一樣只算一次
'use strict';
const HS_BODY = { '栗色':['#bd6c4a', '#eaa56c', '#763b36'], '黑色':['#565a72', '#8088a4', '#363a52'], '白色':['#eef0f4', '#ffffff', '#b4bccc'], '奶油色':['#eccb8c', '#fff0c4', '#b88c50'], '灰色':['#98a4b8', '#c8d2de', '#64708a'], '花斑色':['#f0e8dc', '#ffffff', '#b8a894'] };
const HS_MANE = { '黑':['#262b44', '#4a5270'], '咖啡':['#5a3420', '#8a5a36'], '金':['#f2b83a', '#ffe68a'], '白':['#fffdf4', '#ffffff'], '紅':['#c83a32', '#f07a5a'], '紫':['#7a4ab0', '#b088dc'] };
const HS_COAT = Object.keys(HS_BODY), HS_MN = Object.keys(HS_MANE);
const HS_OLD = { '棕':['栗色', '咖啡'], '黑':['黑色', '黑'], '白':['白色', '白'], '花':['花斑色', '咖啡'] };   // 舊存檔只有「棕、黑、白、花」四種字
function hsFix(hs){ if (!hs || typeof hs !== 'object') return null;
  if (!HS_BODY[hs.coat]) { const o = HS_OLD[hs.col] || ['栗色', '咖啡']; hs.coat = o[0]; hs.mane = o[1]; } if (!HS_MANE[hs.mane]) hs.mane = '黑';
  hs.col = hs.coat.replace(/色$/, ''); if (!hs.name) hs.name = pick(HORSE_NAMES); return hs; }
{ const n0 = newHorse; newHorse = function(by, bond){ const hs = n0(by, bond); hs.coat = pick(HS_COAT); hs.mane = pick(HS_MN); return hsFix(hs); }; }
const agHs = () => S && S.agHorse ? hsFix(S.agHorse) : null;

// ---------- 上色：原本那匹棕馬的圖不動，照毛色、鬃毛換色 ----------
const HS_CV = {};
function hsCanvas(name, coat, mane){ const key = name + '|' + coat + '|' + mane; if (HS_CV[key]) return HS_CV[key];
  const full = name.replace('runF', 'run'), src = rideCv0(full, 'ride'), W = src.width, Hh = src.height, d = src.getContext('2d').getImageData(0, 0, W, Hh).data;
  const mask = full === name ? null : rideCv0(name, 'ride').getContext('2d').getImageData(0, 0, W, Hh).data;   // 蓋在他前面的那半張（馬頭、馬背以下）：照整匹上好色再裁
  const L = { '#3f2631':'a', '#262b44':'b', '#bd6c4a':'c', '#eaa56c':'d', '#763b36':'e' }, M = [], hex = p => '#' + [0, 1, 2].map(q => d[p + q].toString(16).padStart(2, '0')).join('');
  for (let y = 0; y < Hh; y++) { M[y] = []; for (let x = 0; x < W; x++) { const p = (y * W + x) * 4; M[y][x] = d[p + 3] ? L[hex(p)] || 'a' : ''; } }
  let tx = 0, ty = 0; for (let y = 0; y < Hh && !tx; y++) for (let x = 0; x < W; x++) if (M[y][x] === 'b') { ty = y; tx = x; break; }   // 頭頂
  const B = HS_BODY[coat], N = HS_MANE[mane], c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  const NX = [0, 1, 2, 2, 3, 3, 4, 4, 3], NW = [1, 3, 3, 2, 3, 2, 2, 2, 1];   // 脖子後面那排鬃毛：每一列從哪裡開始、幾格寬
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const v = M[y][x]; if (!v || (mask && !mask[(y * W + x) * 4 + 3])) continue;
    let col = { a:'#3f2631', b:'#262b44', c:B[0], d:B[1], e:B[2] }[v]; const n = y - ty, eye = v === 'b' && n === 3 && x > tx, nx = tx - (NX[n] || 0);
    if (n >= 0 && n <= 8 && v !== 'a' && !eye && x >= nx && x <= nx + NW[n] && x < tx + 3) col = N[(x + y) % 4 === 0 || x === nx + 2 ? 1 : 0];
    else if (v === 'b' && !eye && n > 4 && n < 13 && x < tx - 8) col = N[x % 2 ? 0 : 1];   // 尾巴
    if (coat === '花斑色' && v === 'c' && col === B[0]) { const u = x - tx + 13; if ((n >= 8 && n <= 11 && ((u >= 3 && u <= 6) || (u >= 10 && u <= 12))) || (n === 3 && x > tx + 1 && x < tx + 4)) col = '#b0704a'; }
    g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  return HS_CV[key] = c; }
// 牽著走的四格：照站著的那張，身體不動，四條腿一前一後踏（遠的兩條腿在後面、用暗色）　§I5-1-1
{ const R = ART.ride.horse_stand, W = R.w, H = R.h, row = y => R.px.slice(y * W, y * W + W), dk = row(14)[7];
  const ST = [[2, 0], [0, 0], [-2, 0], [0, 1]], LEG = [[5, 5], [14, 5]];   // [往前幾格, 抬起幾格]；[從哪一欄, 幾欄寬]
  for (let f = 0; f < 4; f++) { const g = []; for (let y = 0; y < H; y++) g.push(y < 16 ? [...row(y)] : Array(W).fill(' '));
    [1, 0].forEach(far => LEG.forEach(([x0, w], i) => { const [s, up] = ST[(f + i * 2 + far * 2) % 4]; for (let y = 16; y < H; y++) { const sx = y < 17 ? 0 : y < 18 ? s / 2 : s, r = row(y), ty = y - up; if (ty < 16) continue;
      for (let x = x0; x < x0 + w; x++) { const c = r[x], tx = x + sx + (far ? (i ? -2 : 2) : 0); if (c !== ' ') g[ty][tx] = far && c !== row(19)[7] ? dk : c; } } }));
    ART.ride['horse_walk_' + f] = { ...R, px:g.map(a => a.join('')).join('') }; } }
let HS_LK = null;   // 現在畫的是誰的馬；沒指定就是他的
const rideCv0 = rideCanvas;
rideCanvas = function(name, src = 'ride'){ if (src !== 'ride' || !/^horse_/.test(name)) return rideCv0(name, src); const hs = HS_LK || (S && H() && hsFix(H().horse)); return hs ? hsCanvas(name, hs.coat, hs.mane) : rideCv0(name, src); };
function hsWith(hs, f){ const o = HS_LK; HS_LK = hs; try { return f(); } finally { HS_LK = o; } }
const hsImg = (hs, k = 2) => { const c = hsCanvas('horse_stand', hs.coat, hs.mane); return `<img class="hsim" src="${c.toDataURL()}" style="width:${c.width * k}px;height:${c.height * k}px" alt="">`; };

// ---------- 挑馬畫面：毛色 → 鬃毛 → 名字（最後才付錢，前面都能反悔） ----------
let HP = null;
const HS_SUG = ['麻糬', '栗子', '旋風', '豆花', '閃電', '雪球', '黑糖', '阿黃', '疾風', '小黑'];
const hsClean = t => String(t || '').replace(/[<>"'&「」\\]/g, '').trim().slice(0, 6);
// o：{ title, btn, cost, note, hs（只取名字時的那匹）, ok(look) }
function hsPick(o){ const sg = HS_SUG.slice().sort(() => Math.random() - .5).slice(0, 4);
  HP = { o, st:o.hs ? 3 : 1, i:0, m:o.hs ? o.hs.mane : '咖啡', nm:o.hs ? o.hs.name : sg[0], sg:o.hs && !sg.includes(o.hs.name) ? [o.hs.name, ...sg.slice(0, 3)] : sg, an:{ k:'in', d:1, t:performance.now() } };
  if (o.hs) HP.i = Math.max(0, HS_COAT.indexOf(o.hs.coat)); hpView(); hpLoop(); }
function hpClose(){ HP = null; $('end').classList.remove('on', 'full'); $('end').innerHTML = ''; renderAll(); }
const hpCoat = () => HS_COAT[HP.i];
function hpGo(d){ const N = HS_COAT.length; HP.an = { k:'in', d, t:performance.now(), pv:hpCoat() }; HP.i = (HP.i + d + N) % N; hpView(); }
function hpView(){ const P = HP, o = P.o, E = $('end'), sy = E.classList.contains('on') ? E.scrollTop : 0;
  const stage = `<div class="pkst"><div class="pkroad"><canvas id="hpCv" width="128" height="84"></canvas>${P.st === 1 ? '<button class="pb pkar l" data-hp="p" aria-label="上一匹"><i class="arl"></i></button><button class="pb pkar r" data-hp="n" aria-label="下一匹"><i class="arr"></i></button>' : ''}</div></div>`;
  let b = '';
  if (P.st === 1) b = `<div class="pkwho"><div class="enm"><b class="f22">${hpCoat()}</b></div></div><div class="pkdots">${HS_COAT.map((c, j) => `<button class="${j === P.i ? 'on' : ''}" data-hpi="${j}" aria-label="${c}"></button>`).join('')}</div>
      <div class="f14 mu epq">左右滑，看六匹馬。跑得一樣快，挑喜歡的就好。</div><button class="pb tgo" data-hp="s2">就要這匹</button><button class="pb hpb" data-hp="x">先不買</button>`;
  if (P.st === 2) b = `<div class="pkwho"><div class="enm"><b class="f22">${P.m}色鬃毛</b></div></div><div class="pb agbx pkbx"><div class="hpsw">${HS_MN.map(k => `<button class="${k === P.m ? 'on' : ''}" style="background:${HS_MANE[k][0]}" data-hpm="${k}" aria-label="${k}色"></button>`).join('')}</div></div>
      <div class="f14 mu epq">點一個顏色，牠會甩甩頭換給你看。</div><button class="pb tgo" data-hp="s3">這樣好看</button><button class="pb hpb" data-hp="s1">回去換毛色</button>`;
  if (P.st === 3) { const poor = o.cost && S.gold < o.cost;
    b = `<div class="pkwho"><div class="enm"><b class="f22">幫牠取名字</b></div></div><div class="pb agbx pkbx"><input id="hpNm" class="hpin" maxlength="6" value="${esc(P.nm)}" autocomplete="off" enterkeyhint="done" aria-label="馬的名字"><div class="hpsg">${P.sg.map(n => `<button class="pb${n === P.nm ? ' on' : ''}" data-hpn="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>
      <div class="f14 mu epq">自己打字，或點一個。${o.cost ? '' : '賽馬大會也用這個名字。'}</div><button class="pb tgo" data-hp="ok"${poor ? ' disabled' : ''}>${poor ? `錢不夠，要 ${fmt(o.cost)} 金` : esc(o.btn) + (o.cost ? `　${fmt(o.cost)} 金` : '')}</button>${o.hs ? '' : '<button class="pb hpb" data-hp="s2">回去換顏色</button>'}`; }
  E.innerHTML = `<div class="eh">${IC('馬', 2)}<b>${esc(o.title)}</b><small>${o.hs ? '' : ['挑毛色', '挑鬃毛', '取名字'][P.st - 1] + `　${P.st}／3`}</small></div><div class="ebd agmk">${stage}${b}</div>`;
  E.classList.add('on', 'full'); E.scrollTop = sy;
  { const eh = E.querySelector('.eh'), st = E.querySelector('.pkst'), z = parseFloat(getComputedStyle(st).zoom) || 1; st.style.top = (eh.getBoundingClientRect().height / z) + 'px'; }
  E.querySelectorAll('[data-hp]').forEach(x => x.onclick = () => { const k = x.dataset.hp;
    if (k === 'p') return hpGo(-1); if (k === 'n') return hpGo(1); if (k === 'x') return hpClose();
    if (/^s\d$/.test(k)) { const st = +k[1]; if (st === 2 && P.st === 1 && P.m === '咖啡' && hpCoat() === '白色') P.m = '白'; P.st = st; P.an = { k:st === 3 ? 'nod' : 'hop', t:performance.now() }; hpView(); return; }
    if (k === 'ok') { const nm = hsClean($('hpNm').value); if (!nm) { toast('還沒取名字'); $('hpNm').focus(); return; } if (o.cost && S.gold < o.cost) { toast('錢不夠'); return; }
      const lk = { name:nm, coat:hpCoat(), mane:P.m }; HP = null; E.classList.remove('on', 'full'); E.innerHTML = ''; o.ok(lk); renderAll(); } });
  E.querySelectorAll('[data-hpi]').forEach(x => x.onclick = () => { const j = +x.dataset.hpi; if (j !== P.i) { P.an = { k:'in', d:j > P.i ? 1 : -1, t:performance.now(), pv:hpCoat() }; P.i = j; hpView(); } });
  E.querySelectorAll('[data-hpm]').forEach(x => x.onclick = () => { P.m = x.dataset.hpm; P.an = { k:'hop', t:performance.now() }; hpView(); });
  { const inp = $('hpNm'); if (inp) { inp.oninput = () => { P.nm = inp.value; E.querySelectorAll('[data-hpn]').forEach(q => q.classList.toggle('on', q.dataset.hpn === inp.value)); };
    E.querySelectorAll('[data-hpn]').forEach(x => x.onclick = () => { P.nm = inp.value = x.dataset.hpn; P.an = { k:'nod', t:performance.now() }; inp.oninput(); }); } }
  if (P.st === 1) { const bd = E.querySelector('.ebd'); let x0 = null, y0 = 0;   // 左右滑換馬（跟挑勇者一樣）
    bd.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive:true });
    bd.addEventListener('touchend', e => { if (x0 == null) return; const p = e.changedTouches[0], dx = p.clientX - x0, dy = p.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) hpGo(dx < 0 ? 1 : -1); }, { passive:true }); } }
// 柵欄前的小舞台：天空、遠山、木柵欄、土路
function hpBg(g){ const W = 128, O = '#3f2631', R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(0, 0, W, 84, '#cfe6f2'); R(0, 44, W, 20, '#e3f1f8'); for (let x = 0; x < W; x += 2) R(x, 50 - Math.round(Math.sin(x * .05) * 4 + Math.sin(x * .021 + 1) * 4), 2, 20, '#a8cf90'); R(0, 64, W, 4, '#7cb35a');
  for (let x = -6; x < W; x += 30) R(x - 2, 40, 10, 28, O); R(0, 44, W, 10, O); R(0, 56, W, 8, O); R(0, 46, W, 6, '#c98a4a'); R(0, 58, W, 4, '#c98a4a'); R(0, 46, W, 2, '#e2b07a'); R(0, 58, W, 1, '#e2b07a');
  for (let x = -6; x < W; x += 30) { R(x, 42, 6, 26, '#a8703f'); R(x, 42, 2, 26, '#d09a5e'); }
  for (let x = 2; x < W; x += 7) R(x, 63, 2, 1, '#5e9a48'); R(0, 67, W, 1, O); R(0, 68, W, 16, '#c9a56a'); for (let x = 3; x < W; x += 11) R(x, 73 + x % 4, 3, 1, '#b08850'); }
function hpHorse(g, x, coat, mane, fr, left, dy = 0){ const c = hsCanvas(fr, coat, mane);
  if (fr !== 'horse_stand') { g.fillStyle = 'rgba(226,200,150,.95)'; [[22, 76, 6, 4], [30, 73, 4, 4], [36, 77, 4, 2]].forEach(([d, y, w, h]) => g.fillRect(Math.round(x + (left ? d - w : -d)), y, w, h)); }
  g.fillStyle = 'rgba(63,38,49,.25)'; g.fillRect(Math.round(x) - 18, 77, 38, 2); g.save(); g.translate(Math.round(x), 0); if (left) g.scale(-1, 1); g.drawImage(c, -c.width, 78 - c.height * 2 - dy, c.width * 2, c.height * 2); g.restore(); }
function hpLoop(){ const cv = $('hpCv'); if (!HP || !cv) return; const g = cv.getContext('2d'), A = HP.an, t = performance.now() - A.t, run = 'horse_run_' + Math.floor(t / 90) % 4; g.imageSmoothingEnabled = false; hpBg(g);
  if (A.k === 'in' && t < 1100) { if (A.pv && t < 750) hpHorse(g, 64 - A.d * (t / 750) * 100, A.pv, HP.m, run, A.d > 0);   // 舊的跑出去，新的從另一邊跑進來
    const q = Math.min(1, t / 1000), e = 1 - (1 - q) * (1 - q); if (q < 1) hpHorse(g, 64 + A.d * (1 - e) * 100, hpCoat(), HP.m, run, A.d > 0); else hpHorse(g, 64, hpCoat(), HP.m, 'horse_stand', false); }
  else { let dy = 0, x = 64; if (A.k === 'hop' && t < 700) { dy = t < 320 ? Math.round(Math.sin(t / 320 * Math.PI) * 8) : 0; if (t > 320) x += Math.floor(t / 70) % 2 ? 2 : -2; }   // 跳一下、甩甩頭
    if (A.k === 'nod' && t < 480) dy = Math.floor(t / 120) % 2 ? 2 : 0;
    hpHorse(g, x, hpCoat(), HP.m, 'horse_stand', false, dy);
    if (A.k === 'in' && t < 2000) { const p = (t - 1100) / 900; g.fillStyle = `rgba(255,255,255,${.95 - p * .9})`; g.fillRect(Math.round(88 + p * 10), 56, 5, 3); g.fillRect(Math.round(94 + p * 14), 53, 4, 3); } }   // 停下來噴一口氣
  requestAnimationFrame(hpLoop); }

// ---------- 你自己的馬 ----------
agHorseBuy = function(){ if (agHorse()) return; if (S.gold < AG_HORSE_P) { toast('錢不夠'); return; } closeMission();
  hsPick({ title:'挑一匹馬', btn:'牽牠回家', cost:AG_HORSE_P, ok:lk => { S.gold -= AG_HORSE_P; finAdd('other', -AG_HORSE_P); S.agHorse = hsFix(Object.assign({ d:S.day }, lk));
    ev('good', '你的馬', `你在馬廄買了一匹${lk.coat}的馬，取名叫「${lk.name}」（${fmt(AG_HORSE_P)} 金），之後跑業務可以騎馬去`); hsLead(); save(); } }); };
agHorseCard = function(){ const m = agHs();
  return `<div class="pb ns ofc agc ag2 aghs"><div class="f14 mu">你的馬</div><div class="agr">${m ? hsImg(m) : ''}<span class="f14">${m ? `「${esc(m.name)}」・${m.coat}<br>去王都、據點 10 分鐘，不用車費・每月飼料 ${AG_HORSE_F} 金` : `還沒有。騎馬是走路的 2.5 倍快，去王都不用車費，每月飼料 ${AG_HORSE_F} 金`}</span>${m ? '' : `<button class="pb ns au" data-bz="horse_buy" ${S.gold < AG_HORSE_P ? 'disabled' : ''}>買一匹 ${gIC(AG_HORSE_P)}</button>`}</div></div>`; };
// 你牽著牠從馬廄走回事務所（跟「陪完他走回事務所」同一套走法，馬跟在你後面）；你人在外面就請馬販牽回來
const hsAgX = () => { const x = oydX0(); return x == null ? VD.office + 40 : x + (facLv('gym') ? OYD_W + 6 : 4); };
function hsLead(){ const h = H(); if (offline || S.agOut || ME_F || heroMap(h) !== 'vil' || VD.stable == null) { toast(`馬販把「${agHs().name}」牽到事務所旁邊拴好了`); return; }
  if (typeof MAPZ !== 'undefined') MAPZ = null; closeSheetHs(); meHomeGo(VD.stable, V_WALK + VOFF[VT.stable || 0], performance.now(), true); ME_HM.hs = 1; V.pan = null; V.drag = null; cam.snap = 1; scnFade();
  V.look = { b:{ x:VD.stable - 1, w:2, t:VT.stable || 0 }, hn:h.name, gen:S.gen, me:1, ld:1 }; }
const closeSheetHs = () => { try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { console.error(e); } };
{ const f0 = meFollow; meFollow = function(now){ const M = ME_HM; if (M && M.hs && !M.out && heroMap(H()) === 'vil' && !offline) { const hs = agHs(), x = Math.round(M.x + (M.left ? 20 : -20)), y = Math.round(M.y);
      if (hs) hsWith(hs, () => drawRideSpr(ctx, M.mv ? 'horse_run_' + Math.floor(now / 200) % 4 : 'horse_stand', x, y + 1, M.left)); }
    f0(now);
    const L = V.look; if (L && L.ld) { if (ME_HM && ME_HM.hs && !ME_HM.out) { L.b.x = ME_HM.x - 1; let t = 0; VOFF.forEach((o, i) => { if (ME_HM.y < V_WALK + o + 8) t = i; }); L.b.t = t; } else if (!L.ed) L.ed = now; else if (now - L.ed > 1200) { V.look = null; cam.snap = 1; scnFade(); } } }; }   // 拴好後鏡頭回他身上
{ const t0 = meText; meText = function(now){ if (S && !S.agOut && !S.q && ME_HM && ME_HM.hs && meHmOn()) return `牽「${agHs().name}」回事務所`; return t0.apply(this, arguments); }; }

// ---------- 你送他的馬 ----------
function hsGift(){ const h = H(); if (h.horse || careHas('chorse') || careHas('chbuy')) return; if (S.gold < HORSE_PRICE) { toast('錢不夠'); return; }
  hsPick({ title:`挑一匹馬送${h.name}`, btn:'準備驚喜', cost:HORSE_PRICE, ok:lk => { S.gold -= HORSE_PRICE; finAdd('shop', -HORSE_PRICE); careQ('chorse', { hs:Object.assign(newHorse('you'), lk), hr:15, paid:HORSE_PRICE }); toast(`「${lk.name}」準備好了，等他回來`); save(); } }); }
buyHorse = hsGift;

// ---------- 他存錢自己買的馬：照個性挑，再問你叫什麼名字好 ----------
const HS_TASTE = { brave:['黑色', '紅', '牠看到我，一步都沒退'], careful:['灰色', '黑', '牠每一步都踩得很穩'], hot:['栗色', '紅', '牠跑起來跟我一樣有勁'], calm:['白色', '白', '牠最安靜，不會亂叫'], curious:['花斑色', '咖啡', '牠一直東張西望，跟我好像'],
  loyal:['栗色', '咖啡', '牠一直跟著我走'], proud:['白色', '金', '牠最好看，配得上我'], rash:['黑色', '黑', '牠衝得最快'], timid:['奶油色', '白', '牠好溫柔，不會嚇我'], cheery:['奶油色', '金', '牠好像在笑'] };
const hsTaste = h => HS_TASTE[h.trait] || HS_TASTE.loyal;
CARE_K.push('chbuy'); LFE_TTL.chbuy = 4;
const hsSelf = h => { const t = hsTaste(h), hs = newHorse('self'); hs.coat = t[0]; hs.mane = t[1]; hs.nn = 1; return hsFix(hs); };   // nn：還沒問你名字（先帶一個，沒問到就用它）
CARE_FX.chbuy = function(h, it){ if (h.horse) return careRefund(h, it, `${h.name}已經有馬了，錢退回他的錢包`); h.horse = hsFix(Object.assign(hsSelf(h), it.hs || {}, { since:S.day, born:S.day, nn:1 })); if (it.played) h.horse.out = 1;
  trPay(h, it.wallet || 0); ev('good', '買馬', `${h.name}用自己的錢買了一匹${h.horse.coat}的馬（${fmt(HORSE_PRICE)} 金），以後出門快多了`); };
Object.assign(LFED, { chbuy:{ x:() => VD.stable, t:0, dur:() => 15500, leg:'在馬廄挑馬', start:L => { L.t = VT.stable || 0; L.Y = V_WALK + VOFF[L.t]; L.endX = L.X + 60; L.endT = L.t; },
  draw(L, el, now, h){ const X = L.X, Y = L.Y, t = hsTaste(h), hs = L.it.hs || hsSelf(h), w = lfeW(el, 0, 2200, X - 80, X - 26), oth = [['灰色', '黑'], ['栗色', '咖啡'], ['奶油色', '白']].filter(o => o[0] !== hs.coat);
    const run = (o, x, left) => hsWith({ coat:o[0], mane:o[1] }, () => drawRideSpr(ctx, 'horse_run_' + Math.floor(now / 90) % 4, x, Y + 7, left));
    if (el < 12000) lfeSp(h, w.x, Y, now, { moving:w.mv, expr:el >= 8800 ? 'happy' : 'normal' });
    if (lfeIn(el, 2200, 3600)) lfeSay(X - 20, Y - 44, '存了好久，今天要挑一匹');
    [[3400, oth[0]], [5000, oth[1]], [6600, [hs.coat, hs.mane]]].forEach(([a, o], i) => { if (!lfeIn(el, a, a + 1700)) return; const k = (el - a) / 1700; if (i < 2) run(o, X + 96 - k * 192, true); else run(o, X + 96 - Math.min(1, k * 1.15) * 88, true); });   // 三匹馬一匹一匹跑過去，第三匹在他面前停下來
    if (el >= 8300 && el < 12000) hsWith(hs, () => drawRideSpr(ctx, 'horse_stand', X + 8, Y + 1, true));
    if (lfeIn(el, 8600, 12000)) { emoAt('戀愛', X - 26, Y - 24, now); lfeSay(X - 14, Y - 44, el < 9800 ? '就是牠了！' : t[2]); }
    if (el >= 12000) { const g = lfeW(el, 12000, 15500, X - 26, X + 60), f = Math.floor(now / 90) % 4, x = Math.round(g.x); hsWith(hs, () => { drawRideSpr(ctx, 'horse_run_' + f, x, Y + 1, false, RIDE_AX); lfeSp(h, x, Y - (10 - RIDE_LIFT[f]), now, { expr:'happy' }); drawRideSpr(ctx, 'horse_runF_' + f, x, Y + 1, false, RIDE_AX); }); } } } });
const hsNamed = hs => logLife(hs.auc ? `拍賣會得到的名馬，取名叫「${hs.name}」` : `買了自己的馬「${hs.name}」`);
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, r = e0.apply(this, arguments); if (L && L.it && L.it.cid != null && (L.k === 'chorse' || L.k === 'chbuy')) try { careTick(); } catch (e) { console.error(e); } return r; }; }   // 演完馬上算，馬不會先不見半秒
QH.hsName = function(i){ const h = H(), hs = h && h.horse; if (!hs) return;
  if (i === 0) { hs.nn = 3; setTimeout(() => { if (H() !== h || h.horse !== hs || HP) return; hsPick({ title:`${h.name}的馬`, btn:'就叫這個名字', hs, ok:lk => { hs.name = lk.name; hs.nn = 0; sys(`你幫${h.name}的馬取名叫「${hs.name}」`); hsNamed(hs); say(`「${hs.name}」……好聽！以後請多指教！`); save(); } }); }, 60); return; }
  hs.nn = 0; hsNamed(hs); say(`那就叫「${hs.name}」好了！`); };
setInterval(() => { try { const h = S && H(), hs = h && h.horse; if (!hs || !hs.nn || offline) return; if (hs.nn === 3 && !HP) hs.nn = 1; const hr = hourOf();
  if (hs.nn !== 1 || hr < 8 || hr > 21.5 || S.q || S.paused || document.hidden || uiHold() || LFE || heroMap(h) !== 'vil' || V.inside || V.exiting || V.x == null || heroHidden(h) || sleeping() || h.act === 'bed' || (typeof popBusy === 'function' && popBusy()) || ['mission', 'end', 'evp', 'dying'].some(k => $(k).classList.contains('on'))) return;
  hs.nn = 2; ask('hsName', `這匹${hs.coat}的馬，叫什麼名字好？`, ['我來取', '你取就好'], {}, 1); } catch (e) { console.error(e); } }, 700);

// ---------- 馬在哪裡：騎著、在旁邊等、拴在住處門口 ----------
// hs.out：1＝跟著他出門了；0＝拴在住處門口
const hsCan = h => !!(h && h.horse && horseOk(h) && !h.hw && !h.dlv && !h.dlv2 && !vCarry());   // 現在騎得了：沒受傷、沒帶著人
const hsWant = h => { if (!hsCan(h)) return false; const z = h.act === 'mission' && h.mission ? h.mission.z : h.zone; return !(h.goal === 'health' && z === 0); };   // 想養生的人去草原用走的（map.js pickMode）
function hsVilTick(h, raw){ const hs = h && h.horse; if (!hs || offline) return; hsFix(hs);
  // 受傷走回來、帶著人回來、走路去草原養生：馬不在身邊。馬認得路，自己先回住處門口
  if (raw !== 'vil' && !V.exiting) { const w = hsWant(h) || (hs.out && hsCan(h) && h.leg && h.leg.mode === 'horse') ? 1 : 0; if (hs.out && !w && h.hw) sys(`「${hs.name}」認得路，自己先跑回${h.name}住的地方了`); hs.out = w; return; }
  if (hs.out && !hsCan(h)) hs.out = 0;
  if (V.x == null) return;   // 剛進村、剛打開遊戲，還沒站好位置：下一格再看（原本這裡會讓馬先不見）
  const at = (V.t || 0) === (VT.home || 0) && !V.st && Math.abs(V.x - VD.home) < 4;
  if (V.exiting) { if (!hs.out && at && !V.pk && hsWant(h) && !(typeof trkOn === 'function' && trkOn(h)) /* §I2-3k：先走去鬥技場試新招，試完回來才上馬 */) hs.out = 1; return; }   // 走出門就上馬
  if (hs.out && (V.inside === 'home' || V.pk === 'home' || h.act === 'bed' || sleeping() || heroHidden(h) || (at && (vilGoal(h) || [])[0] === 'home') || (!V.st && (V.t || 0) === (VT.home || 0) && ['ygaz', 'yshop', 'yspring', 'ytower'].includes((vilGoal(h) || [])[0]) /* §錢-5：去自己家院子，馬先拴在門口 */))) hs.out = 0; }   // 到家拴好
const hsExitGoal = h => hsWant(h) && !h.horse.out ? ['home', 0] : ['gate', 0];   // 出村子前先回住的地方牽馬
const hsMount = h => !!(h && h.horse && h.horse.out && !CH && !V.pk && !V.inside && (V.mv || V.st) && h.act !== 'dying' && !LFE && hsCan(h));
const hsVilSp = h => hsMount(h) ? 2 : 1;   // 大街上騎馬快一倍；階梯照走路的速度，一階一階下
let HS_AT = null;   // 馬最後站的地方（只在記憶裡）
function hsVilRide(now, h, x, y){ const hs = h.horse; if (!hs || !hs.out || LFE) return 0;
  if (hsMount(h)) { const f = Math.floor(now / (V.st ? 220 : 90)) % 4; drawRideSpr(ctx, 'horse_run_' + f, x, y + 1, V.left, RIDE_AX); RIDE_FRONT = ['horse_runF_' + f, x, y + 1, V.left]; return 10 - (V.st ? 0 : RIDE_LIFT[f]); }
  // 停下來時馬站在旁邊；抓小偷是用跑的，馬留在他下馬的地方
  if (CH) { if (HS_AT && HS_AT.t === V.t) { ctx.translate(-SUBP[0], -SUBP[1]); drawRideSpr(ctx, 'horse_stand', HS_AT.x, V_WALK + VOFF[V.t || 0] - 1, true); ctx.translate(SUBP[0], SUBP[1]); } return 0; }
  if (!V.pk) { const F = hsLed(now, x, h), hx = Math.round(F.x), s = F.left ? -1 : 1; HS_AT = { x:hx, t:V.t }; if (!F.mv) ctx.translate(-SUBP[0], -SUBP[1]); drawRideSpr(ctx, F.mv ? 'horse_walk_' + Math.floor(now / 170) % 4 : 'horse_stand', hx, y - 1, F.left); if (!F.mv) ctx.translate(SUBP[0], SUBP[1]);
    if (LZ_W && (LZ_W.mv || LZ_W.rest) && (x - hx) * s > 13) { ctx.fillStyle = '#3f2631'; const L = Math.abs(x - hx) - 13; for (let i = 0; i <= L; i++) ctx.fillRect(hx + s * (9 + i) - 1, y - 9 + Math.round(3 * Math.sin(Math.PI * Math.min(1, i / L * .75))), 2, 2); } }   // 韁繩：從馬嘴垂到他手上
  return 0; }
// 他下馬以後馬站在旁邊不動；只有在廣場散步（人走、V.mv 不動）時牽著走，差一個馬身就跟上、腳會踏，他回頭走就等他走過去再轉身。你陪他散步時你走在他旁邊，馬離遠一點
//   方絢 12/26「在廣場散步時，馬的腳沒有動」：原本站著的圖整張跟著他滑過去。坐下、玩水時不畫韁繩（手的高度不一樣）
let HS_F = null;
function hsLed(now, x, h){ const ld = !!LZ_W, gap = typeof meWith === 'function' && meWith() ? 38 : 20; let F = HS_F; if (!F || F.h !== h || F.t !== V.t || now - F.lt > 1000 || Math.abs(x - F.x) > 90) { const lf = !lzWalkK(lzOn(h)); F = HS_F = { x:x + (lf ? 19 : -19), t:V.t, h, left:lf, at:-1e9 }; }   // 散步先往右走，馬就站左邊
  F.lt = now; const d = x - F.x; if (ld && Math.abs(d) > gap) { F.x = x - Math.sign(d) * gap; F.left = d < 0; F.at = now; } F.mv = ld && now - F.at < 260; return F; }
{ const d0 = drawVilShow; drawVilShow = function(now){ try { const h = H(), hs = h && h.horse;
    if (hs && hs.out && heroMap(h) === 'vil' && !LFE && V.pk && V.pk !== 'home' && VD[V.pk] != null) drawRideSpr(ctx, 'horse_stand', VD[V.pk] + 20, V_WALK + VOFF[VT[V.pk] || 0] - 4, true);   // 他進屋，馬在門口等
  } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }
const hsRail = () => akArt('hrail', 30, 13, r => { r(1, 0, 3, 13, '#a8703f'); r(26, 0, 3, 13, '#a8703f'); r(0, 3, 30, 3, '#c98a4a'); r(0, 3, 30, 1, '#e2b07a'); r(1, 0, 1, 13, '#d09a5e'); });
const hsTrough = () => akArt('htrough', 16, 6, r => { r(0, 1, 16, 5, '#a8703f'); r(1, 0, 14, 2, '#e2c45a'); r(0, 5, 16, 1, '#74472a'); });
function hsTie(x, gy, hs, left){ akPut(ctx, hsRail(), x, gy); akPut(ctx, hsTrough(), x + 24, gy + 1); if (hs) hsWith(hs, () => drawRideSpr(ctx, 'horse_stand', x, gy + 2, left)); }
// 房子畫好後叫（map.js drawVillage）：住處門口拴他的馬；馬廄養退休的馬；你的馬在事務所旁邊
function hsBld(b, ix, F, gy, now){ const h = H(), hs = h.horse;
  if (b.k === 'stable' && S.oldH) hsWith(hsFix(S.oldH), () => drawRideSpr(ctx, 'horse_stand', ix + F[0] - 10, gy - 1, false));
  if (hs && b.t === (VT.home || 0) && b.door === VD.home && (b.k !== 'stable' || HOME_B === 'stable')) { const home = !hs.out && !lzAt(h, 'horse') && !(LFE && LFE.k === 'chorse');
    if (b.k === 'stable') { if (home && !S.oldH) drawRideSpr(ctx, 'horse_stand', ix + F[0] - 10, gy - 1, false); else if (home) drawRideSpr(ctx, 'horse_stand', ix + 12, gy - 1, true); }
    else hsTie(Math.round(VD.home + 26), gy, home ? hs : null, false); }
  if (b.k === 'office' && agHs()) { const o = S.agOut, away = (o && o.m === 'horse') || (ME_HM && ME_HM.hs) || BS.hs && bsOn() /* §D4-2d 騎著去診所 */; hsTie(hsAgX() + 14, gy, away ? null : agHs(), true); } }

// ---------- 去王都的路上：3～4 秒的趕路畫面 ----------
// S.road＝他正在路上（left：還要幾秒遊戲時間；done：到了，下一步換過去）；ROADV＝正在演的畫面（不存檔）
let ROADV = null;
const RIDE_BASE = 10 / 60;   // §I5-2 方絢 1/1「買馬之後 騎馬的耗時比馬車快一點」、選乙：村口到王都騎馬 10 分鐘（原本 1 小時），馬車等車 15 分鐘不動
const RIDE_H = h => RIDE_BASE / (h ? horseSpd(h) : 1), hsEnt = () => entryX('c');   // 騎馬 10 分鐘，感情越好越快（默契約 9 分、人馬一體約 8 分）
const hsHold = () => !!ROADV || (typeof CBS !== 'undefined' && !!CBS);   // 趕路、分部開張（branch.js）演的時候時間停住
const hsCross = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return lo <= COACH_A() + 4 && hi >= hsEnt() - 10 ? hsEnt() - Math.max(lo, COACH_A()) : 0; };   // 這段路有沒有經過村口到王都城門；有就回那段多長
const roadDur = () => S.speed >= 10 ? 1700 : S.speed > 1 ? 2800 : 3700;
const roadSee = () => !offline && !document.hidden && !S.paused && !S.q && !LFE && !(typeof DR !== 'undefined' && DR) && !(typeof TRIP !== 'undefined' && TRIP) && !(typeof HP !== 'undefined' && HP) && !['mission', 'end', 'evp', 'dying'].some(k => $(k).classList.contains('on')) && !(typeof sheetT !== 'undefined' && sheetT) && !document.getElementById('tmenu') && !(typeof tutHold === 'function' && tutHold());
// 他走到要換過去的地方：第一次叫＝開始趕路；趕完再叫＝回 true，換過去（wild.js gateWay）
function roadGo(h, d){ if (offline) { S.road = null; return true; } const L = h.leg, R = S.road; if (R && R.d === d) { if (!R.done) return false; S.road = null; return true; }
  if (d === 'cap' && (V.lastRaw === 'vil' || (V.exiting && performance.now() < V.exiting))) return false;   // 畫面上還沒走到村口：先等他
  const hr = L.mode === 'horse' ? RIDE_H(h) : .25; S.road = { d, m:L.mode, left:hr * DAY_SEC / 24, all:hr * DAY_SEC / 24 }; return false; }
// 換過去之後：剩下的路照真的速度重算（路上那段騎馬或等車的時間已經走掉了）
function roadLand(h){ const L = h.leg; if (!L) return; const c = L.mode === 'coach' ? .25 : 0; L.enc = null; L.dist = Math.max(1, Math.hypot(h.tx - h.x, h.ty - h.y)); L.fromX = h.x;
  L.hours = Math.max(.05, legHours(h, L.mode, h.x, h.tx) - c + Math.abs(layY(h.ty) - layY(h.y)) * .5 * (hasP(h, 'compass') ? .6 : 1)); L.spd = L.dist / (L.hours * DAY_SEC / 24); L.eta = hourOf() + L.hours; L.etaH = null; if (!V.look) { cam.snap = 1; scnFade(); } }
function roadTick(dt){ const R = S.road; if (!R) return; const h = H(); if (offline || !h || !h.leg || h.leg.mode !== R.m || ['bed', 'dead', 'retired', 'left', 'dying'].includes(h.act)) { S.road = null; return; }
  if ((R.left -= dt) <= 0) R.done = 1; }
// 每一格畫面：該演就開演（他：鏡頭跟著他；你：鏡頭跟著你）
function roadTry(now){ if (ROADV || !S || !H() || !roadSee()) return; const R = S.road;
  if (R && !R.done && R.v) { roadRun(() => !!S.road); return; }   // 演過（被打斷、關掉重開）：不重演，剩下的路直接算掉
  if (R && !R.done && !V.look) { R.v = 1; ROADV = { who:'h', d:R.d, m:R.m, c:0, dur:Math.max(1200, roadDur() * R.left / R.all), lt:now }; return; }
  const o = S.agOut; if (V.look && V.look.me && o && o.m && o.tf !== 'coach') { const P = agPos(); if (P && P.w === 'coach' && (P.back ? 1 - P.p : P.p) < .5 /* 回程的進度是倒著數的（檢查員 1/1） */ && o.rv !== (P.back ? 2 : 1) && (AGW_FAR[o.k] === 'cap' || (AGW_FAR[o.k] === 'out' && o.m === 'horse'))) { o.rv = P.back ? 2 : 1; ROADV = { who:'me', d:P.back ? 'vil' : 'cap', m:o.m, c:0, dur:roadDur(), lt:now, ...(AGW_FAR[o.k] === 'out' ? rdOut(o, P.back) : {}) }; } } }
// §業-路 1/1：你騎馬去據點的趕路畫面演哪一段（oz＝景色照哪一區；pa→pb＝從畫面的哪裡騎到哪裡，0 村口、.5 森林／王都旁、1 到了）
//   從村子出發：0→1；從王都分部出發（both.js）：去森林據點＝王都那張倒著演到森林（1→.5），更遠的＝從王都旁邊騎到那一區（.5→1）；回程倒過來
function rdOut(o, back){ const z = o.oz || 1, cap = typeof agCap === 'function' && agCap(), [oz, a, b] = !cap ? [z, 0, 1] : z === 1 ? [0, 1, .5] : [z, .5, 1]; return { oz, out:1, pa:back ? b : a, pb:back ? a : b }; }
const roadRun = on => { for (let i = 0; i < 400 && on() && !S.q && !S.paused; i++) simulate(1 / 30); };
// 演完（或點一下跳過）：把路上的時間一次算掉
function roadEnd(){ const A = ROADV; ROADV = null; if (!A) return; if (A.end) { cam.snap = 1; A.end(); return; } const on = () => A.who === 'h' || A.who === 'both' ? !!S.road : (agPos() || {}).w === 'coach' && !!S.agOut;
  roadRun(on); cam.snap = 1; scnFade(); renderTop(); }
cv.addEventListener('click', e => { if (ROADV && !ROADV.end /* 分部開張：整段一起跳（branch.js） */) { e.stopImmediatePropagation(); if (ROADV.c > 250) ROADV.c = 1e9; } }, true);
{ const d0 = drawMap; drawMap = function(now){ try { roadTry(now); } catch (e) { console.error(e); } const A = ROADV; if (!A) return d0(now);
    const dt = Math.min(100, now - A.lt); A.lt = now; if (!S.paused) A.c += dt; if (A.c >= A.dur && !S.paused) { roadEnd(); return d0(now); }
    try { roadDraw(A, now); if (typeof meCard === 'function') meCard(now); /* 左上那格照樣動 */ } catch (e) { console.error(e); ROADV.c = 1e9; } }; }
{ const l0 = legTxt; legTxt = function(h){ const R = S.road; if (R && h === H() && !offline) return `${R.m === 'horse' ? '騎馬' : '坐驛馬車'}${R.d === 'cap' ? '去王都' : '回村子'}，路上`; return l0(h); }; }
const rdRand = i => ((i * 9301 + 49297) % 233280) / 233280;
// 畫面：兩倍大的像素。景物照世界的位置排好（草原 → 森林 → 遠遠看到王都），鏡頭往前捲；回村倒著捲、人朝左
let RD_CASTLE = null;
function rdCastle(){ if (RD_CASTLE) return RD_CASTLE; const im = CA.castle(0); if (!im.complete) return null; const w = im.width, q = im.height, t = document.createElement('canvas'); t.width = w; t.height = q; const u = t.getContext('2d');
  u.imageSmoothingEnabled = false; u.drawImage(im, 0, 0, w, q); u.globalCompositeOperation = 'source-atop'; u.fillStyle = 'rgba(180,203,224,.42)'; u.fillRect(0, 0, w, q); return RD_CASTLE = t; }
function roadDraw(A, now){ fitCanvas(); pxClr(cv); const g = ctx, sc = cv.width / 180, W = 180, HT = Math.ceil(SH / 2) + 1, GY = Math.round(HT * .66), hz = GY - 26, q = clamp(A.c / A.dur, 0, 1), oz = A.oz || 0 /* §業-路 1/1：你騎馬去據點（oz＝哪一區的據點）；0＝去王都 */, seg = A.pa != null, fwd = seg ? A.pb > A.pa : A.d === 'cap', p = seg ? A.pa + (A.pb - A.pa) * q : fwd ? q : 1 - q, left = !fwd, D = 620, sx = p * D;
  g.setTransform(sc, 0, 0, sc, 0, 0); g.imageSmoothingEnabled = false; const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  // §I5-2 v23.14（細跑第 31 條，方絢 12/23）：天氣跟村子同一個——下雨、颱風天空變灰、下雨、馬蹄濺水花；下雪天路和草蓋一層白、飄雪、踢起雪花
  const wx = clearSky() ? '' : S.weather, wet = wx === 'rain' || wx === 'storm', snow = wx === 'snow', gk = wx === 'storm' ? .75 : wx ? .55 : 0, GR = c => gk ? monMix(c, wx === 'storm' ? '#6f7d8e' : '#93a3b4', gk) : c, SN = (c, k) => snow ? monMix(c, '#ffffff', k) : c;
  sc4Back(g, W, hz, sx, now); if (snow) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, hz - 40, W, 42); }   // 天空、雲、遠山跟大畫面同一片（scene4.js）
  if (oz !== 1) { const c = rdCastle(), cx = oz ? 236 - sx * .66 : 284 - sx * .4; if (c && cx < W + 40 && cx > -260) {   /* 去森林據點看不到王都；更遠的據點從王都旁邊騎過去 */ R(cx - 30, hz - 8, 206, 12, '#8f9cb4'); R(cx - 30, hz - 8, 206, 2, '#a9b6cc'); for (let x = 0; x < 206; x += 6) R(cx - 30 + x, hz - 11, 3, 3, '#a9b6cc'); g.drawImage(c, Math.round(cx), hz + 3 - c.height); } }   // 遠遠的王都
  const fz = oz === 1 ? clamp((p - .3) / .2, 0, 1) : clamp(1 - Math.abs(p - .5) / .2, 0, 1), zk = oz >= 2 ? clamp((p - .72) / .2, 0, 1) : 0, G = SN(monMix(monMix('#82b45c', '#5f9048', fz), oz >= 2 ? monMix(ZONES[oz].c, '#ffffff', .18) : '#82b45c', zk), .5);   /* 森林據點：一路騎進森林；更遠的：最後地面換成那一區的顏色 */ R(0, hz, W, HT - hz, G); R(0, hz, W, 1, monMix(G, '#ffffff', .18));
  const tree = (n, x, b, t) => { const c = vTree(n, t); g.drawImage(c, Math.round(x - c.width / 2), Math.round(b - c.height)); };
  const row = (k, gap, y, t, F, sparse) => { const N = Math.ceil((W + 80) / gap), o = Math.floor(sx * k / gap); for (let i = -2; i < N; i++) { const j = o + i, x = j * gap - sx * k, w = (j * gap - 40) / (D * k), f = w > .3 && (oz === 1 || w < .72); if (!f && ((j % sparse + sparse) % sparse || (oz >= 2 && w > .9))) continue; tree(F[(f ? 0 : 3) + (j % 3 + 3) % 3], x + rdRand(j + 50) * 5, y + (j % 3 + 3) % 3, t); } };   // 森林那段一棵接一棵，草原和王都前面稀稀疏疏
  row(.4, 13, hz + 3, 2, ['treeD', 'atreeD', 'streeD', 'treeM', 'streeM', 'treeM'], 4); row(.65, 21, hz + 13, 1, ['treeM', 'atreeM', 'streeM', 'streeM', 'treeM', 'streeM'], 5);
  const dk1 = monMix(G, '#1e3a14', .3); for (let i = 0; i < 30; i++) { const x = ((rdRand(i * 7) * 220 - sx * .9) % 220 + 220) % 220 - 20, y = hz + 13 + rdRand(i * 13) * 6; R(x, y, 1, 2, dk1); R(x + 2, y - 1, 1, 3, dk1); }
  // 路：王都前面換成石板
  R(0, GY - 5, W, 1, '#3f2631'); const sb = 40 + D * .86 - sx + 60; const DT = SN(wet ? monMix(VC.dirt, '#5a4636', .28) : VC.dirt, .4), DT2 = SN(wet ? monMix(VC.dirt2, '#4a3a30', .3) : VC.dirt2, .3); R(0, GY - 4, W, 20, DT); if (wet) for (let i = 0; i < 5; i++) { const x = ((i * 61 - sx * 1.6) % 300 + 300) % 300 - 40; R(x + 2, GY + 2 + (i * 5) % 10, 18, 1, '#8fa6bc'); R(x, GY + 3 + (i * 5) % 10, 22, 2, '#7d95ad'); R(x + 4, GY + 3 + (i * 5) % 10, 6, 1, '#b9cbdc'); }   /* 路上的水窪 */
  for (let i = 0; i < 26; i++) { const x = ((rdRand(i * 5) * 220 - sx * 1.6) % 220 + 220) % 220 - 20; R(x, GY - 1 + rdRand(i * 11) * 14, 4, 1, DT2); }
  if (!oz && sb < W) { const a = Math.max(0, Math.round(sb)); R(a, GY - 4, W - a, 20, SN(VC.st, .5)); g.save(); g.beginPath(); g.rect(a, GY - 4, W - a, 20); g.clip(); for (let r = 0; r < 4; r++) for (let x = -20; x < W + 10; x += 10) R(x + (r % 2) * 5 - (sx * 1.6) % 10, GY + r * 5, 8, 1, SN(VC.st2, .4)); g.restore(); }
  R(0, GY + 15, W, 2, DT2); R(0, GY + 17, W, 1, '#3f2631'); R(0, GY + 18, W, HT - GY, monMix(G, '#1e3a14', .15));
  for (let i = 0; i < 40; i++) { const x = ((rdRand(i * 3 + 2) * 230 - sx * 1.9) % 230 + 230) % 230 - 20, y = GY + 24 + rdRand(i * 17) * (HT - GY - 24); R(x, y, 1, 3, dk1); R(x + 2, y - 1, 1, 4, dk1); }
  for (let i = 0; i < 4; i++) { const x = ((i * 53 - now / 4 * (left ? -1 : 1)) % 230 + 230) % 230 - 25; R(x, [GY - 10, GY + 11, GY + 4, GY - 16][i], 12 + i * 2, 1, 'rgba(255,255,255,.5)'); }   // 速度線
  // 人：跑進來、停在中間、最後往前跑出去
  const dir = left ? -1 : 1, e = A.c < 500 ? -(1 - A.c / 500) * 130 : A.dur - A.c < 400 ? (1 - (A.dur - A.c) / 400) * 130 : Math.sin(now / 420) * 3, x = W / 2 + dir * e, y = GY + 9, L = A.who === 'both' ? (A.M[0] === 'coach' && A.M[1] === 'coach' ? [[H(), null, 'coach']] : [[bossP(), agHs() || A.hs, A.M[1]], [H(), hsFix(H().horse) || A.hs, A.M[0]]]) : [A.who === 'me' ? [bossP(), agHs(), A.m] : [H(), hsFix(H().horse) || A.hs /* §D6-5：派去接他的那匹快馬 */, A.m]];
  const dust = (x, y) => { if (!wet) return dust0(x, y); for (let i = 0; i < 7; i++) { const t = (now / 260 + i * .37) % 1, s = left ? 1 : -1; const px = x + s * (t * (5 + i * 2.6) - 3 + (i % 3) * 7), py = y - Math.sin(t * Math.PI) * (4 + (i % 3) * 3); R(px, py, i % 3 ? 1 : 2, i % 3 ? 2 : 1, i % 2 ? '#e6f2fb' : '#a9cbe6'); } [[2, 7], [-9, 5]].forEach(([a, w], i) => { if ((Math.floor(now / 110) + i) % 3) R(x - dir * a - w / 2, y + 1, w, 1, '#d3e6f4'); }); };   // 踩水：往後上方濺出去的水滴
  const dust0 = (x, y) => [[0, -3, 5, 3], [-8, -6, 4, 3], [-15, -2, 3, 2], [-21, -5, 2, 2]].forEach(([a, b, w, k], i) => { if ((Math.floor(now / 90) + i) % 4) R(x + (left ? -a - w : a), y + b, w, k, snow ? 'rgba(255,255,255,.95)' : 'rgba(226,200,150,.95)'); });
  L.forEach(([P, hs, m], i) => { const x0 = x, k = L.length > 1 ? dir * (i ? 30 : -30) : 0; { const x = x0 + k;
  if (m === 'horse' && hs) hsWith(hs, () => { const f = Math.floor(now / 90) % 4; R(x - 11, y, 24, 2, 'rgba(63,38,49,.25)'); dust(x - dir * 24, y); drawRideSpr(g, 'horse_run_' + f, x, y + 1, left, RIDE_AX); drawSprite(g, P, Math.round(x), y - (10 - RIDE_LIFT[f]), false, now, { moving:false, left, noEmo:true, expr:'happy' }); drawRideSpr(g, 'horse_runF_' + f, x, y + 1, left, RIDE_AX); });
  else { R(x - 24, y, 50, 2, 'rgba(63,38,49,.25)'); dust(x - dir * 36, y); drawRideSpr(g, 'coach_' + Math.floor(now / 130) % 4, x, y + 1 - Math.floor(now / 260) % 2, left); } } });   // 兩個人一起去：他在前面、你跟在後面；都搭車就坐同一台
  for (let i = 0; i < 3; i++) { const u = ((i * 97 - sx * 2.6) % 290 + 290) % 290 - 50, c = vTree('bush', 0); g.drawImage(c, Math.round(u), HT + 2 - c.height); }   // 最前面的草叢跑得最快
  if (wet) { const n = wx === 'storm' ? 90 : 60, v = wx === 'storm' ? 2.6 : 3.4; R(0, 0, W, HT, wx === 'storm' ? 'rgba(20,30,50,.26)' : 'rgba(40,60,90,.13)'); for (let i = 0; i < n; i++) { const y = (i * 83 + now / v) % (HT + 10) - 8, x = ((i * 47 - y * .5 * dir - sx * .5) % 200 + 200) % 200 - 10; R(x, y, 1, 3, 'rgba(210,228,255,.6)'); R(x - dir, y + 3, 1, 3, 'rgba(210,228,255,.6)'); } }   // 雨斜斜往後飄（他往前衝）
  if (snow) for (let i = 0; i < 46; i++) { const y = (i * 37 + now / 22) % HT, x = ((i * 61 + Math.sin(now / 700 + i) * 6 - dir * now / 14) % 190 + 190) % 190 - 5; R(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, 'rgba(255,255,255,.92)'); }
  const hr = hourOf() % 24; if (hr >= 18.5 || hr < 6) R(0, 0, W, HT, `rgba(20,24,60,${hr >= 23 || hr < 6 ? .42 : hr >= 20 ? .32 : .16})`);
  if ((hr >= 18.5 || hr < 6) && oz !== 1) { const c = capLitOf('castle', CA.castle(1), CA.castle(1).width, CA.castle(1).height), cx = oz ? 236 - sx * .66 : 284 - sx * .4; if (c && cx < W + 40 && cx > -260) g.drawImage(c, Math.round(cx), hz + 3 - c.height); }   /* 窗戶燈跟白天那張城堡同一個位置（檢查員 1/1：去森林據點不畫，不然半空中一排燈） */   // 王都的窗戶晚上亮著
  const fa = Math.max(0, 1 - A.c / 260, 1 - (A.dur - A.c) / 260); if (fa > 0) R(0, 0, W, HT, `rgba(18,22,31,${Math.min(1, fa)})`);
  g.setTransform(cv.width / 360, 0, 0, cv.width / 360, 0, 0); g.font = 'bold 13px Cubic11, sans-serif'; g.textAlign = 'center'; const tx = '點一下跳過', tw = g.measureText(tx).width + 16, ty = GY * 2 + 66; g.fillStyle = 'rgba(16,20,30,.7)'; g.fillRect(180 - tw / 2, ty - 15, tw, 21); g.fillStyle = '#fff6e8'; g.fillText(tx, 180, ty); g.textAlign = 'left'; }

// ---------- 你去商會、貴族：有馬就騎馬（10 分鐘、不用車費） ----------
{ const m0 = agModeOf; agModeOf = function(k){ const L = agModes(k); if (BZSEL && BZSEL.k === k && L.includes(BZSEL.m)) return BZSEL.m; return L.includes('horse') && AGW_FAR[k] ? 'horse' : m0(k); }; }
{ const r0 = agRoute; agRoute = function(k, m, fx){ if (m === 'horse' && AGW_FAR[k] === 'out') { const V = r0(k, m, fx); return [V[0], { w:'coach', ride:1, x0:GX, x1:agDestX(k), hr:RIDE_H(null), xh:V[1].hr /* 照距離騎要多久：只拿來算速度經驗（agwalk.js bizReturn） */ }]; }   /* §業-路 1/1（方絢「改，換成趕路畫面」）：你騎馬去據點也固定 10 分鐘，野外那段換成趕路畫面（原本照距離一步一步騎，森林約 1 個半小時） */
    if (m !== 'horse' || AGW_FAR[k] !== 'cap') return r0(k, m, fx); const V0 = r0(k, 'coach', fx), rd = UPH.horse / UPH.walk;   // 照搭馬車那條路：村子裡和王都裡騎著走，中間那段換成騎馬 10 分鐘（RIDE_BASE）、從城門進去
    const e = hsEnt(); return [{ ...V0[0], hr:V0[0].hr / rd }, { w:'coach', ride:1, x0:GX, x1:e, hr:RIDE_H(null) }, ...capPath(k, e, UPH.walk * agSpdMul() * rd)]; }; }
{ const t0 = agPhaseTxt; agPhaseTxt = function(o){ if (o && o.m === 'horse') { const P = agPos(o); if (P && P.w === 'coach') return P.back ? '騎馬回村子' : AGW_FAR[o.k] === 'out' ? '騎馬去據點' : '騎馬去王都'; if (P && P.back && P.w === 'wild' && AGW_FAR[o.k] === 'cap') return '騎馬出王都'; } return t0(o); }; }
{ const d0 = agWalkDraw; agWalkDraw = function(now){ return hsWith(agHs(), () => d0(now)); }; const c0 = agcMe; agcMe = function(g, P, now){ return hsWith(agHs(), () => c0(g, P, now)); }; }
