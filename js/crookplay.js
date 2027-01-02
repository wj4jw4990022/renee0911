// §惡-7 §I4-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · crookplay.js：故事整頁怎麼播（方絢 12/24）。跟隱藏事件的整頁同一套版面，多了「一幕接一幕」和「跳過」
//   ckPlay({ id, n:名字, at:地方, seq:[幕], ask:{ sc, c, who, t, o:[[圖示, 字]…] }, pick:i => [幕]（選了馬上算效果）, end:() => 看完, quit:() => 沒看完就關掉 })
//   幕＝{ s:場景, c:{ 給場景的 }, who:誰說（沒寫＝旁白）, t:字, min:最少演多久 }；場景在 crookroom.js；字裡的「|」＝拆成幾句，點一下說下一句
//   ask.two＝[第幾個選項, 再按一次時的字]：這個要按兩次才算；幕的 r0＝從第幾毫秒的樣子開始（停在動完的地方用）
//   ask.sure＝字：每個選項都要按兩次才算，按了別的就重新問；選項可以多寫 [圖示, 字, 下面的小字, 不能選的原因]
//   pick 回傳的陣列上掛 ask、pick＝演完這幾幕再問一題
//   must＝沒有「晚點再談」（月底一定會發生的事）
//   語氣（§K總-10-11，tone.js）：有 who 的自己判斷；要指定就加 tn:'sad'（整句慢）、tn:{ k:'sad', at:'回不來' }（從這幾個字開始慢）、tn:'norm'（照平常）。旁白要慢也用 tn
//   沉默：ckHush('名字')＝單獨一幕只有「……」，沿用上一幕的圖、時間接著走，點完停一下自己接下一句；放在最後一幕就等玩家點
//   自己播（§K3-1-4 autoplay.js）：字出完停一下自己換下一句，輪到選項停住；整段沒有選項的，最後一句停著等點。D.tap:1＝不自己播，你自己翻（歷代故事館）
//   每句播出時記進紀錄，收成一張「大事」卡，按「紀錄」看得到
//   「晚點再談」：還沒選就關掉＝這一段下次重來；「跳過」：直接到選項，沒有選項的直接看完
'use strict';
(() => {
let P = null;
window.ckHush = (who, c) => ({ who, t:'……', hush:1, c });   // c＝只換表情之類的小東西時才寫
const TITLE = 2000, el = id => document.getElementById(id);
const px = nm => { const [u, w, h2] = tabPx(nm, '#3f2631'); return `<span class="tpx" style="width:${w * 3}px;height:${h2 * 3}px;background-image:url(${u})"></span>`; };
window.ckPageOn = () => !!P;
window.ckPlay = D => { if (P || !D || el('thea') || el('opCv') || offline) return false;
  if (sheetT) closeSheet(); el('app').classList.remove('chatx'); const d = document.createElement('div'); d.id = 'thea'; d.className = 'thv hidv ckv intro';
  d.innerHTML = `<canvas id="thCv"></canvas><div class="thTop"><div class="thT"><small>${esc(D.at)}</small><b>${esc(D.n)}</b></div>${D.must ? '' : `<button class="thb" id="thLater">${px('hour')}<small>晚點再談</small></button>`}<button class="thb" id="thLog">${px('menu')}<small>紀錄</small></button><button class="thb" id="ckSkip"><b class="ckSk">»</b><small>跳過</small></button></div><div class="thPan" id="thPan"><div class="thSub" id="thSub"></div><div class="thOpts" id="thOpts"></div></div><div class="thIntro" id="thIntro"><div class="thIc"><small>${esc(D.at)}</small><b>${esc(D.n)}</b></div></div>`;
  el('app').appendChild(d); el('app').classList.add('drama'); P = { D, d, L:cut(D.seq), i:-1, st:'intro', t:0, bt:0, last:performance.now(), ld:0, ty:null, ok:0, nt:0, ch:null, rs:{}, rk:null, rc:0, up:null, paused:S.paused }; S.paused = true; SFX('drama'); if (!D.tap) { P.lg = S.bigN = (S.bigN || 0) + 1; S.msgs.push({ k:'big', t:D.n, id:P.lg, d:S.day, w:dk(), hr:Math.round(hourOf() * 6) / 6, loc:D.at }); } else el('thLog').remove();
  if (!D.tap) el('thLog').onclick = e => { e.stopPropagation(); if (!P || P.st === 'bye') return; bigOpenSet.add(P.lg); el('app').classList.add('chatx'); S.clineSeen = S.msgs.length; renderFeed(); };
  if (!D.must) el('thLater').onclick = e => { e.stopPropagation(); if (P && P.st !== 'bye') shut(P.ch != null); };
  el('ckSkip').onclick = e => { e.stopPropagation(); if (!P || P.st === 'bye' || P.st === 'ask') return; SFX('ui_pick'); dropTitle(); if (P.ch == null && D.ask) ask(); else shut(1); };
  d.onclick = e => { if (!P || e.target.closest('.thTop, [data-o]')) return; if (P.st === 'intro') { if (P.t > 400) P.t = Math.max(P.t, TITLE); return; } if (P.st === 'beat' && P.b.hush && hushGo()) { if (!P.ty || P.ty.t >= 300) { typed(); next(); } return; } if (P.ty) { if (performance.now() < P.nt) return; typed(); return; } if (P.st === 'beat' && performance.now() >= P.nt && performance.now() > P.ok && P.bt >= (P.b.min || 0)) next(); };
  requestAnimationFrame(loop); return true; };
function dropTitle(){ const it = el('thIntro'); if (it) it.remove(); P.d.classList.remove('intro'); }
// 一段話拆成幾句（字裡的「|」，方絢 12/25「像在寫小說，要有情緒轉折」）：點一下說下一句，畫面接著演，不從頭來。min 寫成 [ ]＝每一句各自最少演到第幾毫秒；sfxI＝聲音掛在第幾句。選項上面那句（ask.t）不拆；中間單獨一句「……」＝沉默，說完自己接下一句
const sadCut = b => b && typeof b.t === 'string' && b.t[0] === '~' ? Object.assign({}, b, { t:b.t.slice(1), tn:'sad' }) : b;   // 句首的「~」＝這一句放慢（難過），寫在台詞字串裡用
const cut = L => cut0(L).map(sadCut);
const cut0 = L => L.flatMap(b => b && typeof b.t === 'string' && b.t.includes('|') ? b.t.split('|').map((t, i) => Object.assign({}, b, { t, min:Array.isArray(b.min) ? b.min[i] || 0 : b.min, sfx:i === (b.sfxI || 0) ? b.sfx : null }, i ? { more:1, hush:/^~?…+$/.test(t) && !(Array.isArray(b.min) ? b.min[i] : b.min) ? 1 : 0 } : null)) : [b]);
// 說過的話記下來：他說的掛他的名字，別人說的前面寫名字，旁白置中
function note(k, t, who){ if (!P || P.lg == null || !t) return; t = NM(String(t)); const mine = k === 'me' || who === H().name; if (mine) addMsg(k === 'me' ? 'me' : 'hero', t); else { addMsg('sys', who ? `${NM(who)}：${t}` : t); S.msgs[S.msgs.length - 1].see = 1; } S.msgs[S.msgs.length - 1].bg = P.lg; }
const lastB = () => P.i + 1 >= P.L.length && !(P.ch == null && P.D.ask), stay = () => !!P.D.tap || lastB() && !P.had;   // 整段沒有選項的最後一句：等你點
function next(){ if (!P) return; P.i++; if (P.i < P.L.length) { beat(P.L[P.i]); return; } if (P.ch == null && P.D.ask) ask(); else shut(1); }
const NM = t => typeof byeNm === 'function' ? byeNm(String(t)) : t;   // 記者、櫃台換人了：寫現在那位的名字
const nameOf = b => b.who ? `<div class="thN"><b>${esc(NM(b.who))}</b></div>` : '';
// 同一個場景、同一種走位，換下一句時接著演，不從頭再來（表情、有沒有說完不算換走位）。中間插了別的畫面再回來，也停在剛剛那裡
const rtKey = b => { const c = Object.assign({}, b.c || {}); ['e', 'on', 'stay', 'rt0'].forEach(k => delete c[k]); if (c.ch != null && b.s !== 'd3b' /* 這一幕的 st＝站著說完才走，要分開算 */) delete c.st; return b.s + JSON.stringify(c, Object.keys(c).sort()); };
function rtOn(b){ if (P.rk != null) P.rs[P.rk] = P.rc + P.bt; P.rk = rtKey(b); P.rc = Math.max(P.rs[P.rk] || 0, b.r0 || 0); }
const hushGo = () => P.i + 1 < P.L.length || P.ch == null && !!P.D.ask;   // 後面還有：沉默完自己接下去
function beat(b){ const o = P.b, hs = b.hush && !b.more, was = hs && o ? P.rc + P.bt : null; if (hs) b = Object.assign({}, b, { s:b.s || (o || {}).s, c:Object.assign({}, (o || {}).c, b.c) }); if (!b.more) rtOn(b); if (was != null) P.rc = was;   /* 沉默：畫面接著剛剛那一句 */ P.b = b; P.st = 'beat'; if (!b.more) P.bt = 0; if (b.sfx) SFX(b.sfx, { v:.7 }); el('thOpts').innerHTML = ''; atNow(); P.au = 0; if (!b.hush) note('', b.t, b.who); write(b); }
// 左上角的地點：換場景時跟著換（D.ats＝{ 場景:地點 }，沒寫的照 D.at）
function atNow(){ const e = P.d.querySelector('.thT small'), t = P.D.ats && P.D.ats[(P.b || {}).s] || P.D.at; if (e && e.textContent !== t) e.textContent = t; }
function ask(){ const A = P.D.ask; P.had = 1; note('', A.t, A.who); if (P.rk != null) P.rs[P.rk] = P.rc + P.bt; P.rk = null; P.rc = 0; P.b = { s:A.sc || (P.b || {}).s, c:A.c || {}, who:A.who, t:A.t }; P.sure = 0; P.st = 'ask'; P.bt = A.c && A.c.m === 'in' ? 0 : 9000;   /* 跳過時直接擺好位置 */
  if (P.b.c.m === 'in') P.b.c = Object.assign({}, P.b.c, { m:'on' }); atNow(); write(P.b, 1); el('thOpts').className = 'thOpts thHold';
  el('thOpts').innerHTML = A.o.map(([ic, t, sm, no], i) => `<button class="thO${no ? ' qpoor' : ''}" data-o="${i}"><i style="background-image:url(${hidIcon(ic)})"></i><div><span>${esc(NM(t))}</span>${no ? `<small class="cr">${esc(no)}</small>` : sm ? `<small>${esc(sm)}</small>` : ''}</div></button>`).join('');
  el('thOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = e => { e.stopPropagation(); if (P && P.ty) { typed(); return; } if (!P || P.st !== 'ask' || performance.now() < P.ok) return; const i = +b.dataset.o; if (A.o[i][3]) { SFX('ui_no'); return; } const tw = A.sure || (A.two && A.two[0] === i ? A.two[1] : ''); if (tw && P.sure !== i + 1) { P.sure = i + 1; P.ok = performance.now() + 700; SFX('ui_ask'); el('thOpts').querySelectorAll('[data-o] span').forEach((s, j) => s.textContent = j === i ? tw : NM(A.o[j][1])); return; } choose(i); }); }
function choose(i){ note('me', P.D.ask.o[i][1]); P.ch = i; SFX('ui_pick'); let L = []; try { L = P.D.pick(i) || []; } catch (e) { console.error(e); } save(); if (L.ask) { P.D = Object.assign({}, P.D, { ask:L.ask, pick:L.pick }); P.ch = null; } /* 選完還有下一題：陣列上掛 ask、pick（人生故事，lifeway.js） */ P.L = cut(L); P.i = -1; next(); }
// 逐字出現；字照寬度自己換行
function write(b, a){ const s = el('thSub'); if (!b.t) { s.innerHTML = a ? '' : `<div class="thTap">${apTap(stay())}</div>`; P.ty = null; P.ok = 0; el('thPan').classList.remove('ty'); return; } s.innerHTML = nameOf(b) + `<div class="thL">${esc(NM(b.t))}</div>` + (a || b.hush && hushGo() ? '' : `<div class="thTap">${apTap(stay())}</div>`); const L = s.querySelector('.thL'), pl = tonePlan(L.textContent, b.who ? b.who === H().name ? H() : { n:b.who } : null, { nar:!b.who || !!a, tn:a ? '' : b.tn, hush:b.hush, cap:b.who || b.tn ? 8000 : 3000 });
  P.ty = { P:pl, T:toneDom(L, pl), t:0 }; el('thPan').classList.add('ty'); if (typeof brFit === 'function') brFit(); }
function typed(){ const y = P && P.ty; if (!y) return; P.ty = null; y.T.all(); el('thPan').classList.remove('ty'); el('thOpts').classList.remove('thHold'); P.ok = performance.now() + 350; }
// 下面的字框高（有選項、手機矮）的時候，整個畫面往上移，人的腳不會被蓋住。回傳要往上移幾格，慢慢移、不跳
function upNow(dt){ const c = el('thCv'), a = el('thPan'); if (!c || !a || !c.clientWidth) return P.up || 0; const z = c.clientWidth / 98, top = c.clientHeight - a.offsetHeight * (+getComputedStyle(a).zoom || 1);   /* 字框貼著底，用「高 × 它自己的縮放」算；不量位置，Safari 量有縮放的東西會跟別的瀏覽器不一樣 */ const b = P.b || P.L[0] || P.D.ask, sc = b && (b.s || b.sc), to = CKUP(sc, (top + 22) / z), cut = P.upS !== sc; P.upS = sc;   /* 換場景直接到位，同一個場景才慢慢移 */
  P.up = P.up == null || cut || P.st === 'intro' ? to : P.up + (to - P.up) * Math.min(1, dt / 160); return P.up; }
function loop(){ if (!P) return; if (!P.d.isConnected) { const Q = P; P = null; S.paused = Q.paused; el('app').classList.remove('drama'); if (Q.ch == null && Q.D.quit) Q.D.quit(); return; }
  const now = performance.now(), dt = Math.min(100, Math.max(0, now - P.last)) * (apOn() && apCover() ? 0 : 1); P.last = now; requestAnimationFrame(loop); P.t += dt; P.bt += dt;
  if (P.st === 'intro' && P.t >= TITLE) { const it = el('thIntro'); if (it && !it.classList.contains('out')) it.classList.add('out'); if (P.t >= TITLE + 450) { dropTitle(); next(); } }
  if (P.ty) { const y = P.ty; y.t += dt; y.T.upd(y.t); if (y.t >= y.P.ms) { typed(); if (P.st === 'beat' && P.b.hush && hushGo()) { next(); P.nt = now + 300; } } }
  if (P.st === 'beat' && !P.ty && now >= P.nt && P.bt >= (P.b.min || 0) && !stay() && apStep(P, dt, el('thSub').querySelector('.thL'))) next();   // §K3-1-4 自己接下一句
  { const w = P.d.querySelector('.thTap'); if (w && P.st === 'beat') w.style.opacity = P.bt >= (P.b.min || 0) ? 1 : 0; }   // 還不能點的時候，先不寫「點一下繼續」
  if (now - P.ld < 45) return; const dt0 = now - P.ld; P.ld = now; const b = P.b || P.L[0] || P.D.ask, sc = b && (b.s || b.sc); try { CKROOM(el('thCv'), sc, Object.assign({ t:now }, b.c || {}, { rt:P.st === 'intro' ? 0 : P.rc + P.bt, up:upNow(dt0) })); } catch (e) { if (!P.bad) { P.bad = 1; console.error(e); } } }
// 淡暗 → 收掉 → 淡亮，人還站在原本的地方
const fadeEl = () => { let e = el('hidFade'); if (!e) { e = document.createElement('div'); e.id = 'hidFade'; el('app').appendChild(e); } return e; };
function shut(done){ const Q = P; if (!Q || Q.st === 'bye') return; Q.st = 'bye'; Q.ty = null; const f = fadeEl(); f.classList.add('st'); void f.offsetWidth; f.classList.add('on'); popMark();
  setTimeout(() => { if (P === Q) kill(done); renderAll(); f.classList.remove('on'); setTimeout(() => { if (!f.classList.contains('on')) f.classList.remove('st'); }, 700); }, 620); }
function kill(done){ const Q = P; if (!Q) return; P = null; if (done && Q.lg) { const m = S.msgs.find(x => x.k === 'big' && x.id === Q.lg); if (m) m.dn = 1; } Q.d.remove(); el('app').classList.remove('drama'); S.paused = Q.paused; popMark(); try { if (done) { if (Q.D.end) Q.D.end(); } else if (Q.D.quit) Q.D.quit(); } catch (e) { console.error(e); } save(); }
// 演到一半離線：先收掉。還沒選的下次重來；已經選了的，效果早就算好了
window.ckPageCut = () => { if (P) kill(P.ch != null); };
})();
