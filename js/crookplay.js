// §惡-7 §I4-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · crookplay.js：故事整頁怎麼播（方絢 12/24）。跟隱藏事件的整頁同一套版面，多了「一幕接一幕」和「跳過」
//   ckPlay({ id, n:名字, at:地方, seq:[幕], ask:{ sc, c, who, t, o:[[圖示, 字]…] }, pick:i => [幕]（選了馬上算效果）, end:() => 看完, quit:() => 沒看完就關掉 })
//   幕＝{ s:場景, c:{ 給場景的 }, who:誰說（沒寫＝旁白）, t:字, min:最少演多久 }；場景在 crookroom.js
//   「晚點再談」：還沒選就關掉＝這一段下次重來；「跳過」：直接到選項，沒有選項的直接看完
'use strict';
(() => {
let P = null;
const TITLE = 2000, el = id => document.getElementById(id);
const px = nm => { const [u, w, h2] = tabPx(nm, '#3f2631'); return `<span class="tpx" style="width:${w * 3}px;height:${h2 * 3}px;background-image:url(${u})"></span>`; };
window.ckPageOn = () => !!P;
window.ckPlay = D => { if (P || !D || el('thea') || el('opCv') || offline) return false;
  if (sheetT) closeSheet(); el('app').classList.remove('chatx'); const d = document.createElement('div'); d.id = 'thea'; d.className = 'thv hidv ckv intro';
  d.innerHTML = `<canvas id="thCv"></canvas><div class="thTop"><div class="thT"><small>${esc(D.at)}</small><b>${esc(D.n)}</b></div><button class="thb" id="thLater">${px('hour')}<small>晚點再談</small></button><button class="thb" id="ckSkip"><b class="ckSk">»</b><small>跳過</small></button></div><div class="thPan" id="thPan"><div class="thSub" id="thSub"></div><div class="thOpts" id="thOpts"></div></div><div class="thIntro" id="thIntro"><div class="thIc"><small>${esc(D.at)}</small><b>${esc(D.n)}</b></div></div>`;
  el('app').appendChild(d); el('app').classList.add('drama'); P = { D, d, L:D.seq.slice(), i:-1, st:'intro', t:0, bt:0, last:performance.now(), ld:0, ty:null, ok:0, ch:null, rs:{}, rk:null, rc:0, up:null, paused:S.paused }; S.paused = true; SFX('drama');
  el('thLater').onclick = e => { e.stopPropagation(); if (P && P.st !== 'bye') shut(P.ch != null); };
  el('ckSkip').onclick = e => { e.stopPropagation(); if (!P || P.st === 'bye' || P.st === 'ask') return; SFX('ui_pick'); dropTitle(); if (P.ch == null && D.ask) ask(); else shut(1); };
  d.onclick = e => { if (!P || e.target.closest('.thTop, [data-o]')) return; if (P.st === 'intro') { if (P.t > 400) P.t = Math.max(P.t, TITLE); return; } if (P.ty) { typed(); return; } if (P.st === 'beat' && performance.now() > P.ok && P.bt >= (P.b.min || 0)) next(); };
  requestAnimationFrame(loop); return true; };
function dropTitle(){ const it = el('thIntro'); if (it) it.remove(); P.d.classList.remove('intro'); }
function next(){ if (!P) return; P.i++; if (P.i < P.L.length) { beat(P.L[P.i]); return; } if (P.ch == null && P.D.ask) ask(); else shut(1); }
const NM = t => typeof byeNm === 'function' ? byeNm(String(t)) : t;   // 記者、櫃台換人了：寫現在那位的名字
const nameOf = b => b.who ? `<div class="thN"><b>${esc(NM(b.who))}</b></div>` : '';
// 同一個場景、同一種走位，換下一句時接著演，不從頭再來（表情、有沒有說完不算換走位）。中間插了別的畫面再回來，也停在剛剛那裡
const rtKey = b => { const c = Object.assign({}, b.c || {}); ['e', 'on', 'stay', 'rt0'].forEach(k => delete c[k]); if (c.ch != null) delete c.st; return b.s + JSON.stringify(c, Object.keys(c).sort()); };
function rtOn(b){ if (P.rk != null) P.rs[P.rk] = P.rc + P.bt; P.rk = rtKey(b); P.rc = P.rs[P.rk] || 0; }
function beat(b){ rtOn(b); P.b = b; P.st = 'beat'; P.bt = 0; if (b.sfx) SFX(b.sfx, { v:.7 }); el('thOpts').innerHTML = ''; write(b); }
function ask(){ const A = P.D.ask; if (P.rk != null) P.rs[P.rk] = P.rc + P.bt; P.rk = null; P.rc = 0; P.b = { s:A.sc || (P.b || {}).s, c:A.c || {}, who:A.who, t:A.t }; P.st = 'ask'; P.bt = A.c && A.c.m === 'in' ? 0 : 9000;   /* 跳過時直接擺好位置 */
  if (P.b.c.m === 'in') P.b.c = Object.assign({}, P.b.c, { m:'on' }); write(P.b, 1); el('thOpts').className = 'thOpts thHold';
  el('thOpts').innerHTML = A.o.map(([ic, t], i) => `<button class="thO" data-o="${i}"><i style="background-image:url(${hidIcon(ic)})"></i><div><span>${esc(NM(t))}</span></div></button>`).join('');
  el('thOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = e => { e.stopPropagation(); if (P && P.ty) { typed(); return; } if (!P || P.st !== 'ask' || performance.now() < P.ok) return; choose(+b.dataset.o); }); }
function choose(i){ P.ch = i; SFX('ui_pick'); let L = []; try { L = P.D.pick(i) || []; } catch (e) { console.error(e); } save(); P.L = L; P.i = -1; next(); }
// 逐字出現；字照寬度自己換行
function write(b, a){ const s = el('thSub'); if (!b.t) { s.innerHTML = a ? '' : '<div class="thTap">點一下繼續 ▾</div>'; P.ty = null; P.ok = 0; el('thPan').classList.remove('ty'); return; } s.innerHTML = nameOf(b) + `<div class="thL">${esc(NM(b.t))}</div>` + (a ? '' : '<div class="thTap">點一下繼續 ▾</div>'); const L = s.querySelector('.thL'), t = [...L.textContent]; L.innerHTML = t.map(c => `<span style="opacity:0">${esc(c)}</span>`).join('');
  P.ty = { el:[...L.children], i:0, t:0, sp:Math.min(60, 3000 / Math.max(1, t.length)) }; el('thPan').classList.add('ty'); if (typeof brFit === 'function') brFit(); }
function typed(){ const y = P && P.ty; if (!y) return; P.ty = null; y.el.forEach(e => e.style.opacity = 1); el('thPan').classList.remove('ty'); el('thOpts').classList.remove('thHold'); P.ok = performance.now() + 350; }
// 下面的字框高（有選項、手機矮）的時候，整個畫面往上移，人的腳不會被蓋住。回傳要往上移幾格，慢慢移、不跳
function upNow(dt){ const c = el('thCv'), a = el('thPan'); if (!c || !a || !c.clientWidth) return P.up || 0; const z = c.clientWidth / 98, top = c.clientHeight - a.offsetHeight * (+getComputedStyle(a).zoom || 1);   /* 字框貼著底，用「高 × 它自己的縮放」算；不量位置，Safari 量有縮放的東西會跟別的瀏覽器不一樣 */ const b = P.b || P.L[0] || P.D.ask, sc = b && (b.s || b.sc), to = CKUP(sc, (top + 22) / z), cut = P.upS !== sc; P.upS = sc;   /* 換場景直接到位，同一個場景才慢慢移 */
  P.up = P.up == null || cut || P.st === 'intro' ? to : P.up + (to - P.up) * Math.min(1, dt / 160); return P.up; }
function loop(){ if (!P) return; if (!P.d.isConnected) { const Q = P; P = null; S.paused = Q.paused; el('app').classList.remove('drama'); if (Q.ch == null && Q.D.quit) Q.D.quit(); return; }
  const now = performance.now(), dt = Math.min(100, Math.max(0, now - P.last)); P.last = now; requestAnimationFrame(loop); P.t += dt; P.bt += dt;
  if (P.st === 'intro' && P.t >= TITLE) { const it = el('thIntro'); if (it && !it.classList.contains('out')) it.classList.add('out'); if (P.t >= TITLE + 450) { dropTitle(); next(); } }
  if (P.ty) { const y = P.ty; y.t += dt; const n = Math.min(y.el.length, Math.floor(y.t / y.sp)); while (y.i < n) y.el[y.i++].style.opacity = 1; if (y.i >= y.el.length) typed(); }
  { const w = P.d.querySelector('.thTap'); if (w && P.st === 'beat') w.style.opacity = P.bt >= (P.b.min || 0) ? 1 : 0; }   // 還不能點的時候，先不寫「點一下繼續」
  if (now - P.ld < 45) return; const dt0 = now - P.ld; P.ld = now; const b = P.b || P.L[0] || P.D.ask, sc = b && (b.s || b.sc); try { CKROOM(el('thCv'), sc, Object.assign({ t:now }, b.c || {}, { rt:P.st === 'intro' ? 0 : P.rc + P.bt, up:upNow(dt0) })); } catch (e) { if (!P.bad) { P.bad = 1; console.error(e); } } }
// 淡暗 → 收掉 → 淡亮，人還站在原本的地方
const fadeEl = () => { let e = el('hidFade'); if (!e) { e = document.createElement('div'); e.id = 'hidFade'; el('app').appendChild(e); } return e; };
function shut(done){ const Q = P; if (!Q || Q.st === 'bye') return; Q.st = 'bye'; Q.ty = null; const f = fadeEl(); f.classList.add('st'); void f.offsetWidth; f.classList.add('on'); popMark();
  setTimeout(() => { if (P === Q) kill(done); renderAll(); f.classList.remove('on'); setTimeout(() => { if (!f.classList.contains('on')) f.classList.remove('st'); }, 700); }, 620); }
function kill(done){ const Q = P; if (!Q) return; P = null; Q.d.remove(); el('app').classList.remove('drama'); S.paused = Q.paused; popMark(); try { if (done) { if (Q.D.end) Q.D.end(); } else if (Q.D.quit) Q.D.quit(); } catch (e) { console.error(e); } save(); }
// 演到一半離線：先收掉。還沒選的下次重來；已經選了的，效果早就算好了
window.ckPageCut = () => { if (P) kill(P.ch != null); };
})();
