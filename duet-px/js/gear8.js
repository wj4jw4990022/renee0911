// §E3-9 §E3-10　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gear8.js：最上面兩級裝備（方絢 12/22）——遠古（彩虹外框繞著跑）、深淵（黑底紫光）；規則數字、外框、敲打的最後一段、打造到一半關掉遊戲的補救、第一次拿到深淵結晶的小卡
'use strict';
// ---------- 容易改的數字 ----------　§E3-9
// 強度、詞條、卷軸次數在 loot.js 最上面（COL_BASE、COL_EXTRA、COL_RANGE、SCR_SLOTS），第 7、8 個就是遠古、深淵
const ANC = { z:4, e:.01, b:.05, up:.005 };   // 遠古：從海岸（4）開始；放精英素材 1%、魔王素材 5%；每次沒做出來，下次多 0.5%，做出來從頭算
const ABY = { z:6, lv:60 };   // 深淵：只有魔王城裝備，放深淵結晶一定做得出來；勇者 60 級以後才能放
const COL_HP = [0, 0, 0, 0, 0, 0, 10, 20];   // 衣服另外加的全部血量（%）：防禦最多算到 60%，神話衣服已經到頂，再加防禦沒有用
const abyOk = (sl, z, h) => z === ABY.z && h && h.lv >= ABY.lv && haveOf('b1') > 0;
// 這次打造每一級的機會（8 格）：原本 6 級照舊，遠古多出來的從「那次最低的等級」扣，神話和其他好等級不會變少
function craftRow(sl, z, add){ if (add === 'b1') return z === ABY.z ? [0, 0, 0, 0, 0, 0, 0, 1] : [...rarOf(sl, z, null), 0, 0];
  const r = [...rarOf(sl, z, add), 0, 0], p = ancP(z, add); let left = p; if (typeof firstGear === 'function' && firstGear()) { r[1] += r[0]; r[0] = 0; }   // 教學帶著做的第一件保證優良以上（featq.js，方絢 12/25）
  for (let i = 0; i < 5 && left > 1e-9; i++) { const t = Math.min(r[i], left); r[i] -= t; left -= t; }
  r[6] = p - left; return r; }
function ancP(z, add){ if (!add || z < ANC.z || !'eb'.includes(add[0])) return 0; const p = Math.min(1, ANC[add[0]] + ANC.up * (S.ancN || 0)); return add[0] === 'e' && +add.slice(1) < z ? p / 2 : p; }   // 前面的區的精英素材效果一半，跟原本的規則一樣
function ancCount(z, add, c){ if (c === 6) S.ancN = 0; else if (c !== 7 && ancP(z, add) > 0) S.ancN = (S.ancN || 0) + 1; }

// ---------- 外框 ----------　§E3-9
// 外框、底先畫成一長條，手機只要換格子，不用每一刻重算；外框兩格粗
const G8_RB = ['#f05050', '#f09a30', '#f0d840', '#58c858', '#48a0f0', '#a868e8'];
function g8Strip(c){ const n = c === 6 ? 42 : 24, o = document.createElement('canvas'); o.width = 22 * n; o.height = 22; const g = o.getContext('2d');
  for (let f = 0; f < n; f++) { const p = (x, y, col) => { g.fillStyle = col; g.fillRect(f * 22 + x, y, 1, 1); };
    if (c === 7) { g.fillStyle = '#0c0812'; g.fillRect(f * 22, 0, 22, 22); }
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const e = Math.min(x, y, 21 - x, 21 - y); if (e > 1) continue;
      if (c === 6) { const m = v => Math.round(10.5 + (v - 10.5) * 10.5 / (10.5 - e)), a = m(x), b = m(y), q = b === 0 ? a : a === 21 ? 21 + b : b === 21 ? 63 - a : 84 - b; p(x, y, G8_RB[Math.floor(((q - f * 2) % 84 + 84) % 84 / 7) % 6]); }
      else { const l = [0, 0, 1, 1, 2, 2, 3, 3, 3, 2, 2, 1][Math.floor(f / 2)]; p(x, y, (e ? ['#4a2288', '#6a34b0', '#8a48dc', '#b478ff'] : ['#34165f', '#4a2288', '#6a34b0', '#8a48dc'])[l]); } }
    if (c === 7) for (let i = 0; i < 8; i++) { const x = [3, 18, 6, 15, 4, 17, 10, 12][i], y = 19 - (Math.floor(f * 18 / 24) * (i % 2 ? 2 : 1) + i * 7) % 18; p(x, y, i % 2 ? '#c890ff' : '#7a3cc8'); if (i % 3 === 0 && y < 19) p(x, y + 1, '#5a2a98'); } }
  return o.toDataURL(); }
function g8Css(){ try { const R = document.documentElement.style; R.setProperty('--g8a', `url(${g8Strip(6)})`); R.setProperty('--g8b', `url(${g8Strip(7)})`); } catch (e) { console.error(e); } }
if (typeof document !== 'undefined' && document.documentElement) g8Css();
// 裝備格的框：前 6 級照舊一圈顏色，遠古、深淵用會動的外框（css [data-g8]）；st＝原本就要寫的其他樣式
const gBox = (it, st = '') => it && it.c >= 6 ? `data-g8="${it.c}"${st ? ` style="${st}"` : ''}` : `style="${st}box-shadow:inset 0 0 0 3px ${ICOL[it ? it.c : 0].c}"`;
// 遠古：一道光斜斜掃過裝備（圖上有顏色、不是外框線的格子才亮）
const G8_SH = {};
function g8Shine(key, z){ const k = key + z; if (G8_SH[k] != null) return G8_SH[k]; const G = gearGrid(key, null, z); if (!G) return G8_SH[k] = ''; const n = 42, o = document.createElement('canvas'); o.width = 16 * n; o.height = 16; const g = o.getContext('2d'); g.fillStyle = '#fff';
  for (let f = 0; f < 13; f++) G.forEach((r, y) => r.forEach((q, x) => { const s = x + y - f * 2.6; if (q && q !== '#3f2631' && s > 0 && s < 2.6) g.fillRect(f * 16 + x, y, 1, 1); }));
  return G8_SH[k] = `<i class="g8s" style="background-image:url(${o.toDataURL()})"></i>`; }
// 深淵：整件換成三階暗紫（照原本顏色的亮暗）
const g8Dark = c => { if (!c) return c; if (c === '#3f2631') return '#3d1c6b'; const v = parseInt(c.slice(1), 16), l = (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11; return l > 165 ? '#f0dcff' : l > 90 ? '#a870ee' : '#6a34b0'; };

// ---------- 打造小卡的「加好料」：自動挑最好的 ----------　§E3-10
const rowHi = r => r.slice(3).reduce((a, v) => a + v, 0);   // 英雄以上的機會
function smBest(sl, z){ let best = null, bv = -1; smAdds(sl).forEach(k => { const r = craftRow(sl, z, k), v = rowHi(r) * 100 + r[6] * 10 + r[5] - matPrice(k) / 1e6; if (v > bv) { bv = v; best = k; } });   // 一樣好就用便宜的
  return best && rowHi(craftRow(sl, z, best)) > rowHi(craftRow(sl, z, null)) + 1e-9 ? best : null; }
// 手上有那一區的精英素材、又還做得出套裝件（tset.js setMakeZ）：回那個素材；自動挑到更好的料時，小卡多一格讓你改放它　§套-2
const smSetK = (sl, z) => { const k = 'e' + z; return haveOf(k) > 0 && setMakeZ(sl, z, k) != null ? k : null; };
const smPick = (h = H()) => smNb() || !SM.on ? null : SM.ab === 1 && abyOk(SM.sl, SM.z, h) ? 'b1' : SM.ab === 2 && smSetK(SM.sl, SM.z) || smBest(SM.sl, SM.z);
const smReset = () => { SM.on = SM.ab = SM.abq = 0; };
// 缺零件：叫他去打那種怪（一層一種主要的怪，任-2：第幾強就在第幾層）；那層還沒開就先去最深的那層把路打開
function smFoe(k){ if (k[0] === 'g') { const z = mZI(k)[0], top = Math.min(2, cellOpen(z)), h = H(); let c = 0; for (let i = 0; i <= top; i++) if (ratio(h, cellD(z, i)) >= 1.3) c = i;   /* 12/28：硬木、礦石是打怪途中採的，去他打得安全的最深那層（跟 wild.js pickCell 同一個算法；越深礦石越多），他才不會嫌危險不去 */ return { z, c, n:matName(k), lock:false, deep:0, g:1 }; } const [z, i] = matZI(k), t = matTier(z, i), top = cellOpen(z); return { z, c:Math.min(t, top), n:MON2[z][i][0], lock:t > top, deep:t }; }
const smAway = h => !!(h.bedDays > 0 || h.visit > 0 || h.goneDays > 0 || h.privDays > 0 || h.trainDays > 0 || h.strikeDays > 0 || h.slackDays > 0 || !['hunt', 'idle', 'rest', 'home'].includes(h.act));
const smPinned = F => { const p = S.pinCell, h = H(); return !(p && p.mat && p.z === F.z && p.c === F.c && (!F.g === !(p.k && p.k[0] === 'g')) /* 去採和去打不算同一件 */) ? '' : h.act === 'hunt' && h.zone === F.z && (h.cell || 0) === F.c && !isAsleep() ? 'now' : 'next'; };
// 叫他去打零件：打到夠為止（身上帶著的也算），真的去了那區的才算一週，最多 4 週；夠了說一聲，之後照原本的安排
const PIN_WK = 4, PIN_GATHER = .15;   // PIN_GATHER：叫他去採的那幾週，每打倒一隻去採的機會（方絢 12/28）
function pinTick(h){ const p = S.pinCell; if (!p || !p.mat) return; if (p.k) p.c = smFoe(p.k).c;   /* 開路開好了，就換去真的有那種怪的那層 */ const n = p.k ? haveOf(p.k) + ((h.mats || {})[p.k] || 0) : 0, ok = p.k && n >= p.n;
  if (!ok && !((p.wk || 0) >= PIN_WK && p.d0 !== dk())) return; p.mat = 0; p.day = -99;
  if (ok) { ev('good', '素材', `${h.name}湊到 ${p.n} 個${matName(p.k)}了，帶回倉庫就能用`); if (!isAsleep()) say(`${matName(p.k)}夠了，我帶回去`); }
  else ev('', '素材', `${h.name}找了 ${PIN_WK} 週，${p.k ? `${matName(p.k)}還是不夠` : '零件還是不夠'}，先照原本的安排`); }
// 你剛叫他去，他的回答先講：前面排著的閒話收掉，不然要等二十秒才輪到
const smSay = t => { BUB.q = []; BUB.cur = null; say(t); };
function smHunt(k){ const h = H(), F = smFoe(k), R0 = rcpOf(SM.sl, SM.z), X0 = R0.list.find(x => x.k === k), bp = bodyPlan(R0).filter(x => x.raw === k), X = X0 || bp.length ? { n:(X0 ? X0.n : 0) + bp.reduce((a, x) => a + x.n * 3, 0) } : null;   /* 要湊到幾個：零件要的＋做本體要的原料 */ if (!zoneOpen(F.z)) return; if (typeof taCut === 'function') taCut();
  S.pinCell = { z:F.z, c:F.c, day:dk(), mat:1, k, n:X ? X.n : 1 }; closeMission(); if (typeof closeSheet === 'function') closeSheet();
  const what = F.lock ? CELL_N[F.z][F.c] : F.g ? `${CELL_N[F.z][F.c]}採${F.n}` : `打${F.n}`;
  if (h.act === 'hunt' && h.gateGo == null && !(S.gateCh != null && gateOn(S.gateCh)) && !(h.target && h.target.gate)) { startHunt(F.z); if (h.zone === F.z && (h.cell || 0) === F.c) smSay(F.lock ? `好，我去${what}多打幾隻，把路打開` : `缺${matName(k)}？好，我去${what}`); else if (h.capGo) smSay(`好，我先回村子，再去${what}`);   /* §A2-5-1：人在王都 */ }   // 他不想去那一層時 pickCell 自己會說
  else if (smAway(h)) toast(`${h.name}忙完，下次出門就去${what}`);
  else smSay(`好，我下次出門就去${what}`);
  renderAll(); save(); }

// ---------- 敲到最後：遠古彩色火花、深淵第四下 ----------　§E3-9
const G8_SAY = { a:'這是什麼光……我打了一輩子鐵，沒看過。', w:'等等，還沒完……火的顏色不對。', b:'……這把，你收好。別讓太多人看到。', q:'這種結晶我只看過一次。真的要用掉嗎？' };
function g8Smith(){ const n = typeof npc === 'function' ? npc('chen') : null; return n && n.alive ? n : null; }
function g8Say(st, tx){ const o = st.querySelector('.g8say'); if (o) o.remove(); if (!tx) return; const n = g8Smith(); st.insertAdjacentHTML('beforeend', `<div class="g8say"><span class="prf">${n ? pimg(n) : IC('鐵匠', 2)}</span><div>${esc(tx)}</div></div>`); }
// 火花：一格 3 點，每顆外面一圈深色邊；放完自己停
function g8Burst(st, cols, n, pw){ let cv = st.querySelector('canvas.g8fx'); if (!cv) { cv = document.createElement('canvas'); cv.className = 'g8fx'; st.appendChild(cv); }
  const W = cv.width = Math.max(1, Math.round(st.clientWidth / 3)), HH = cv.height = Math.max(1, Math.round(st.clientHeight / 3)), g = cv.getContext('2d'); let lt = 0;
  let P = Array.from({ length:n }, (_, i) => { const a = -Math.PI * (.02 + .96 * Math.random()), v = pw * (.4 + Math.random() * .8); return { x:W / 2, y:HH - 22, vx:Math.cos(a) * v, vy:Math.sin(a) * v, c:cols[i % cols.length], l:1, s:i % 3 ? 1 : 2 }; });
  const run = cv.g8 = (cv.g8 || 0) + 1, tick = t => { if (!cv.isConnected || cv.g8 !== run) return; const d = Math.min(.05, (t - (lt || t)) / 1000); lt = t; g.clearRect(0, 0, W, HH); P = P.filter(p => (p.l -= d * 1.1) > 0);
    for (const p of P) { p.x += p.vx * d; p.y += p.vy * d; p.vy += 60 * d; g.fillStyle = '#3f2631'; g.fillRect((p.x | 0) - 1, (p.y | 0) - 1, p.s + 2, p.s + 2); } for (const p of P) { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); }
    if (P.length) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
// 第四下的星星：紫色（跟原本的星星同一個形狀，外框兩格粗）
const g8Star = () => fgImg().g8st || (fgImg().g8st = pxArt(22, 22, (x, y) => inStar(x + .5, y + .5) ? (y < 9 ? '#f0dcff' : '#a870ee') : null));
// 裝備慢慢浮起來、換成有外框的樣子，老葛說一句
function g8Rise(st, h, sl, it){ st.classList.remove('fgon', 'fgbig', 'fgup'); st.classList.add('g8done'); const i = st.querySelector('.fgi'); if (i) i.innerHTML = `<span class="g8res pb ns" ${gBox(it)}>${gearImg(h, sl, it, 48)}</span>`; g8Say(st, it.c === 7 ? G8_SAY.b : G8_SAY.a); }

// ---------- 打造好、還沒選換上或不換：先記在存檔 ----------　§E3-9
// 敲到一半關掉遊戲、被別的小窗蓋掉，回來都會再跳「打造好了」，東西不會不見
let FG_LIVE = 0;   // 正在演敲打（不存檔）
const fgKeep = it => { (S.fgPend = S.fgPend || []).push({ it, g:S.gen }); }, fgDone = it => { S.fgPend = (S.fgPend || []).filter(p => p.it !== it); if (!S.fgPend.length) delete S.fgPend; };
const fgNext = h => (S.fgPend || []).find(p => p.g === S.gen || h.lv >= ZLV[p.it.z]);   // 換代時還沒選的那件：新來的等級夠了才拿出來
const fgTitle = (h, it) => `${ICOL[it.c].n}・${it.set != null ? SET_D[it.set].n + '・' : ''}${itemName(h, it)}${h.lv < ZLV[it.z] ? `（要 ${ZLV[it.z]} 級才能穿）` : ''}`;
function fgShow(h, it){ FG_LIVE = 0; showLoot(h, it, { title:fgTitle(h, it), head:'打造好了', made:1 }); }
// 遠古、深淵要回收之前再問一次：同一顆按鈕換字，半秒後才能按第二下（免得連點就沒了）
function g8Sure(id, it, t){ const b = $(id); if (!b || b.dataset.sure === '2') return true; if (b.dataset.sure) return false; b.dataset.sure = '1'; b.classList.add('g8sure'); b.innerHTML = `${t}<div class="f14">${ICOL[it.c].n}很難再做出來</div>`; setTimeout(() => { b.dataset.sure = '2'; }, 600); return false; }
const h8Ok = h => h && !['dead', 'dying', 'retired', 'left'].includes(h.act);
if (typeof setInterval === 'function') { let wait = 0; setInterval(() => { try { if (typeof S === 'undefined' || !S || offline || wait || performance.now() < 8000 /* 剛打開先等離線補算 */) return; const h = H(); if (!h8Ok(h)) return; pinTick(h);
  if (!FG_LIVE && fgNext(h) && !$('mission').classList.contains('on')) { wait = 1; popWhenFree(() => { wait = 0; const h2 = H(), p = !FG_LIVE && h8Ok(h2) && fgNext(h2); if (p) fgShow(h2, p.it); }); return; }
  if (!S.b1Tip && haveOf('b1') > 0 && zoneOpen(ABY.z)) { wait = 1; popWhenFree(() => { wait = 0; if (!S.b1Tip && haveOf('b1') > 0) b1Card(H()); }); } } catch (e) { wait = 0; } }, 2000); }
// 第一次把深淵結晶帶回來：只講一件事；真的關掉才記看過，被別的小窗蓋掉的下次再出
function b1Card(h){ const ok = h.lv >= ABY.lv, seen = () => { S.b1Tip = 1; closeMission(); save(); };
  openPop(`<div class="g8tip"><span class="pb ns g8tic" data-g8="7">${matImgTag('b1', 48)}</span><b>深淵結晶</b><div>${ok ? '拿去鐵匠鋪做魔王城的裝備，一定會做出最高級的「深淵」。' : `等${esc(h.name)} ${ABY.lv} 級，拿去鐵匠鋪做魔王城的裝備，一定會做出最高級的「深淵」。`}</div></div>
    ${ok ? '<button class="smb g8pu" id="b1Go">去鐵匠鋪</button>' : ''}`, '稀有素材', IC('鐵匠', 2), true, 1);
  $('popX').onclick = seen; $('mission').onclick = e => { if (e.target.id === 'mission') seen(); };
  const b = $('b1Go'); if (b) b.onclick = () => { seen(); SM.tab = 'make'; openSheet('gear', 'smith'); if (zoneOpen(ABY.z)) { SM.z = ABY.z; renderAll(); } }; }
