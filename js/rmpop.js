// §業-風-畫　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · rmpop.js：跑業務「回來了」拆成幾頁，一頁只講一件事（方絢 12/28「不要所有資訊都擠在一起，分割成不同頁顯示」）
//   第 1 頁剛剛那一幕 → 第 2 頁結果 → 第 3 頁你看懂了（挑對、挑錯才有）→ 第 4 頁多出來的那件 → 最後是帶回來的案子小卡（biz.js bizCasePop）
'use strict';
// 台詞：API 寫的在 rumor_lines.js（RM_LINE[哪一家][哪一組]）；沒有就用這裡的
const RM_L0 = { hear_talk:['……對了，最近有件事。'], hear_wine:['吃飽了才想起來，有件事想跟你說。'], hear_help:['你手腳真快。……其實還有件事。'], again:['上次說的那件事，我還在想。'], deal:['那件事，就交給你了。'], wait:['那件事……我再想想。'], none:['今天謝謝你來。慢走。'], bad_talk:['現在不是聊天的時候。'], extra:['糟了，少了{x}。能幫我找人弄來嗎？'], gift:['他說，這是一點心意。'] };
function rmSay(k, key, seed){ const L = (typeof RM_LINE !== 'undefined' && RM_LINE[k] && RM_LINE[k][key]) || RM_L0[key] || ['……']; return L[Math.abs(seed || 0) % L.length]; }
let RMP = null;
// o＝這一趟（S.agOut 那包）；X＝{ R:看懂了那頁的內容（visit.js vzBack）, got:帶回來的案子, da:交情漲多少 }；next＝全部看完之後
function rmPop(o, X, next){ const rm = o.rm || { none:1 }, k = o.k, z = o.vz || { c:-1, p:o.rm && o.rm.rid || 7, r:0 }, seed = (rm.rid || 0) + (S.day || 0), pages = [];
  const act = rm.bad ? 'bad' : rm.none ? 'none' : rm.again ? 'again' : 'hear_' + o.a, fav = X.got.find(c => c.fav || (c.favX && !rm.first && !rm.ok)) || (X.got.length > 1 ? X.got[X.got.length - 1] : null);
  const line1 = rm.bad ? (o.a === 'talk' ? rmSay(k, 'bad_talk', seed) : VZ_LINE.bad[k][o.a === 'wine' && z.c >= 0 && VZ_C[z.c][0] === 'meal' ? 'full' : o.a]) : rmSay(k, act, seed);
  pages.push({ sc:'act', say:line1 });
  const n = X.got.length, da = X.da > 0 ? `交情 +${X.da}` : '';
  pages.push({ sc:rm.ok ? 'deal' : rm.bad ? 'back' : rm.none ? 'bye' : 'wave', big:rm.ok ? '談成了！' : rm.bad ? '白跑一趟' : rm.none ? '今天沒聊到事情' : n ? '風聲那件還沒談成' : '這次沒談成',
    small:rm.ok ? `帶回 ${n} 件案子${da ? '・' + da : ''}` : rm.bad ? da : rm.none ? [rm.why, da].filter(Boolean).join('・') : n ? '風聲還在，下次去機會更高' : '風聲還在，下次去機會更高。3 個月沒去會被別家搶走', say:rm.ok ? rmSay(k, 'deal', seed) : rm.bad || rm.none ? '' : rmSay(k, 'wait', seed), cls:rm.ok ? 'cg' : rm.bad ? 'cr' : '' });
  if (X.R && z.c >= 0) pages.push({ sc:'look', big:z.r > 0 ? '你看懂了' : '他今天不想要這個', small:VZ_C[z.c][4](k), small2:rm.bad ? '下次機會不會變高' : rm.none ? X.R.t : z.r > 0 ? '這次機會變兩倍' : '', cls:z.r > 0 ? 'cg' : 'cr' });
  if (fav && (rm.extra || o.tf === 'tea')) pages.push({ sc:'extra', big:rm.extra ? '幫忙的時候，多出一件' : '喝茶的時候，多出一件', small:`「${fav.n.replace(/^[^：]*：/, '')}」`, say:rm.extra ? rmSay(k, 'extra', seed).replace('{x}', (RM_FAV[k] || RM_FAV.guild)[0]) : '' });
  let i = 0, done = 0; const end = () => { if (done) return; done = 1; RMP = null; VZV = null; closeMission(); const T = rmT(); if (rm.first) T.b1 = 1; if (!rm.ok && !rm.bad && !rm.none) T.p3 = 1; save(); next(); };
  const draw = () => { const P = pages[i], last = i >= pages.length - 1, b = $('mBox').querySelector('.rmpg'); if (!b) return; RMP = { k, z, a:o.a, sc:P.sc, rm, t:performance.now() };
    b.innerHTML = `${P.big ? `<div class="rmbig ${P.cls || ''}">${esc(P.big)}</div>` : ''}${P.say ? `<div class="gssay"><b>${NG_WHO[k]}</b>${esc(P.say)}</div>` : ''}${P.small ? `<div class="gsn ${P.cls || ''}">${esc(P.small)}</div>` : ''}${P.small2 ? `<div class="gsn">${esc(P.small2)}</div>` : ''}
      <div class="flipd">${pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="fgbt">${i > 0 ? '<button class="smb fgg" data-rp="-1">‹</button>' : ''}<button class="smb" data-rp="1">${last ? n ? '看帶回來的案子' : '知道了' : '下一頁 ›'}</button></div>`;
    if (i === 1 && typeof sfx === 'function') { try { sfx(rm.ok ? 'good' : 'bad'); } catch (e) {} }
    b.querySelectorAll('[data-rp]').forEach(x => x.onclick = () => { const d = +x.dataset.rp; if (d > 0 && last) { end(); return; } i = clamp(i + d, 0, pages.length - 1); draw(); }); };
  openPop(`<canvas id="rmCv" class="gscv" width="880" height="${VZ_HT}"></canvas><div class="rmpg"></div>`, o.host ? '他來住了' : `${BIZ_ACT[o.a]}回來了`, '任務', true, true);
  draw(); rmLoop(); $('popX').onclick = end; $('mission').onclick = e => { if (e.target.id === 'mission') end(); }; }
function rmLoop(){ const c = $('rmCv'), P = RMP; if (!c || !P || !$('mission').classList.contains('on')) return; try { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.scale(11, 11); g.translate(-3, -19); rmScene(g, P, performance.now()); } catch (e) { if (!P.er) { P.er = 1; console.error(e); } } requestAnimationFrame(() => { if (RMP === P) rmLoop(); }); }
// ---------- 畫面：三種相處各有自己的動作；聽到風聲他頭上冒「！」；談成握手遞單子、沒成擺手、白跑他背對你 ----------
// 左上小窗（biz.js agAnim）和「回來了」共用。P＝{ k, z:他的樣子, a:哪種相處, sc:哪一幕, rm:這趟的結果, t:這一幕從什麼時候開始 }
function rmScene(g, P, now){ const t = now - P.t, K = '#3f2631', px = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w, h); }, rm = P.rm || {}, r = P.z.r || 0;
  agScene(g, { k:P.k }, now); const me = (x, kind, ex, left) => { const c = kenCanvas(bossP(), kind, kind === 'walk' ? Math.floor(now / 150) % 4 : 0, ex || 'normal'); g.save(); g.translate(Math.round(x), 0); if (left) g.scale(-1, 1); g.drawImage(c, -24, 50 - KEN_FOOT, KEN_W, KEN_H); g.restore(); };
  const hx = 52, mx = 25, bang = (x, y) => { const b = Math.floor(now / 200) % 2; px(x - 1, y - 8 - b, 4, 7, K); px(x, y - 7 - b, 2, 3, '#ffd84a'); px(x, y - 3 - b, 2, 1, '#ffd84a'); };   // 「！」
  if (P.sc === 'act' || P.sc === 'look') { const hear = !rm.bad && !rm.none && P.sc === 'act', lean = hear && t > 900 ? -3 : 0;
    vzMan(g, P.k, P.z, { x:hx + lean, r:rm.bad ? -1 : r > 0 ? 1 : 0, t, now, q:clamp(t / 2500, 0, 1), face:1 });
    if (P.a === 'wine' && P.sc === 'act') { px(33, 43, 14, 2, K); px(34, 44, 12, 1, '#c98f68'); px(35, 45, 2, 5, K); px(43, 45, 2, 5, K); px(36, 40, 4, 3, K); px(37, 41, 2, 1, '#f8dc84'); px(41, 39, 3, 4, K); px(42, 40, 1, 2, '#8fd0f0'); me(mx, 'idle', t % 1400 < 500 ? 'happy' : 'normal'); }   // 請吃飯：中間一張桌子、有菜有杯子
    else if (P.a === 'help' && P.sc === 'act' && !rm.bad) { const u = (now % 1800) / 1800, x = mx + (u < .5 ? u * 2 : 2 - u * 2) * 14; me(x, 'walk', 'normal', u >= .5); px(x + 3, 36, 6, 5, K); px(x + 4, 37, 4, 3, '#c98f68'); }   // 幫忙：你真的在搬東西
    else { me(mx, 'idle'); if (P.sc === 'act' && !rm.bad) { const w = Math.floor(t / 1100) % 2; if (typeof agBub === 'function') agBub(g, w ? hx - 16 : mx + 4, 22, 'dots', now); } }   // 聊聊：兩個人輪流說話
    if (hear && t > 900) bang(hx + lean, 30);
    if (rm.extra && P.sc === 'act' && t > 2200) { px(mx - 2, 22, 5, 8, K); px(mx - 1, 23, 3, 3, '#fff'); px(mx, 26, 1, 1, '#fff'); px(mx, 28, 1, 1, '#fff'); } return; }
  if (P.sc === 'deal') { const u = clamp(t / 700, 0, 1); vzMan(g, P.k, { c:-1, p:P.z.p }, { x:hx - 6 * u, r:0, t:1e9, now, face:1 }); me(mx + 6 * u, 'idle', 'happy'); if (u >= 1) { const b = Math.floor(now / 300) % 2; px(37, 36 + b, 6, 7, K); px(38, 37 + b, 4, 5, '#fffdf7'); px(39, 38 + b, 2, 1, '#b8c4d8'); px(39, 40 + b, 2, 1, '#b8c4d8'); } return; }   // 握手，遞一張單子
  if (P.sc === 'back') { vzMan(g, P.k, P.z, { x:hx, r:-1, t, now }); me(mx, 'idle', 'sad'); if (typeof drawEmo === 'function') drawEmo(g, '無言', mx, 33, t, .72); return; }   // 他背對你，你摸摸頭
  if (P.sc === 'extra') { vzMan(g, P.k, { c:-1, p:P.z.p }, { x:hx, r:0, t:1e9, now, face:1 }); me(mx, 'idle'); bang(hx, 30); px(mx - 2, 22, 5, 8, K); px(mx - 1, 23, 3, 3, '#fff'); px(mx, 26, 1, 1, '#fff'); px(mx, 28, 1, 1, '#fff'); return; }
  const wv = P.sc === 'wave' && Math.floor(now / 260) % 2; vzMan(g, P.k, { c:-1, p:P.z.p }, { x:hx, r:0, t:1e9, now, face:1 }); if (wv) { px(hx - 9, 33, 3, 3, K); px(hx - 8, 34, 1, 1, '#f4d8b8'); } me(mx, 'idle'); }   // 擺擺手／照常道別
