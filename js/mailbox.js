// §K2-12　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · mailbox.js：信箱——「公告」和「禮物」兩頁、更新後自動跳一次公告、領鑽石（方絢 12/25；事件順序表 專案資料夾 改動日誌/事件順序表_公告和信箱.md）
//   信的內容不在這裡：都寫在 mail/letters.json（用 mail/write.html 填表就好，不用改遊戲）
//   領過、看過的記號跟鑽石在同一份存檔（S.mail、S.gem）：存檔回到以前，兩個一起回去，不會多拿
'use strict';
// ================= 容易改的數字 =================
const MLB_NUM = { news:30, gone:7, poll:10 };   // 公告沒寫截止日就放幾天；禮物過期後還看得到幾天；每幾分鐘看一次有沒有新信
const MLB_URL = 'mail/letters.json';   // 做成 App 時要換成完整網址（https 開頭），不然抓不到新信

// S.mail＝{ o:信箱開了, r:{ 編號:看過 }, g:{ 編號:領過 }, p:{ 編號:自動跳過了 }, it:領完了、還沒介紹鑽石, mk:哪一刻開的，等抓到信把那之前的公告記成跳過 }
const mlS = () => { const M = S.mail = S.mail || {}; ['r', 'g', 'p'].forEach(k => { M[k] = M[k] || {}; }); return M; };
let MLB_L = [], MLB_OK = 0 /* 這次打開抓到過了 */, MLB_AT = -1e9;   // 抓到的信（不存檔）、上次抓的時間

// ================= 抓信 =================
const mlVer = (() => { try { const m = /[?&]v=(\d+)\.(\d+)/.exec((document.querySelector('script[src*="js/mailbox.js"]') || {}).src || ''); return m ? [+m[1], +m[2]] : null; } catch (e) { return null; } })();   // 現在開著的是哪一版（GAME_VER 是存檔用的舊數字，不能拿來比）
const mlVerOk = v => { const m = /^(\d+)\.(\d+)/.exec(String(v || '')); return !m || !mlVer || mlVer[0] > +m[1] || mlVer[0] === +m[1] && mlVer[1] >= +m[2]; };
// 一封一封檢查，寫壞的那封跳過，其他照看
function mlRead(o){ const seen = new Set(), L = []; ((o && o.letters) || []).forEach(x => { if (!x || typeof x.id !== 'string' || !x.id || seen.has(x.id)) return; const a = Date.parse(x.from), gift = x.kind === 'gift', n = gift ? Math.floor(+x.gem) : 0; if (!isFinite(a) || !x.title || gift && !(n > 0 && n <= 9999)) return;
    let z = x.to ? Date.parse(x.to) : a + MLB_NUM.news * 864e5; if (!isFinite(z) || z <= a) return; seen.add(x.id);
    L.push({ id:x.id, gift, n, title:String(x.title), text:String(x.text || ''), by:String(x.by || '勇者經紀人'), a, z, ver:x.ver || '', pop:!gift && !!x.pop }); }); return L.sort((p, q) => q.a - p.a); }
const MLB_KEY = 'guyongzhe_mail';   // 上次抓到的好的那一份：沒網路、檔案寫壞時用
async function mlFetch(force){ const now = Date.now(); if (!force && now - MLB_AT < MLB_NUM.poll * 6e4) return; MLB_AT = now;
  try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000), r = await fetch(MLB_URL, { cache:'no-store', signal:ac.signal }); if (!r.ok) { clearTimeout(tm); return; } const j = await r.json(); clearTimeout(tm); if (!j || !Array.isArray(j.letters)) return; MLB_L = mlRead(j); MLB_OK = 1; try { localStorage.setItem(MLB_KEY, JSON.stringify(j)); } catch (e) {} mlBadge(); if (sheetT === 'mail') renderSheet(); } catch (e) {} }
try { const j = JSON.parse(localStorage.getItem(MLB_KEY) || 'null'); if (j) MLB_L = mlRead(j); } catch (e) {}

// ================= 哪些信看得到 =================
const mlGemOn = () => typeof GEM !== 'undefined' && GEM.on() && !!GEM.add;   // 沒有鑽石的版本（Steam）：沒有禮物頁
const mlList = gift => { const t = tNow(); return MLB_L.filter(l => l.gift === gift && (!gift || mlGemOn()) && l.a <= t && t < l.z + (gift ? MLB_NUM.gone * 864e5 : 0) && mlVerOk(l.ver)); };
const mlDead = l => tNow() >= l.z, mlGot = l => !!mlS().g[l.id];
const mlTodo = l => l.gift ? !mlGot(l) && !mlDead(l) : !mlS().r[l.id];   // 要不要亮紅點：禮物沒領（看過也算）、公告沒看
const mlOn = () => !!S && (!!(S.mail && S.mail.o) || (S.featOpen || []).includes(27));   // 27＝FEAT 裡信箱的號碼（ui.js）
const mlN = () => mlOn() ? [...mlList(true), ...mlList(false)].filter(mlTodo).length : 0;
function mlBadge(){ if (!S || !S.hero) return; const n = mlN(), o = BDG.mail; if (o && o[0] === n) return; BDG.mail = [n, '']; menuBadge(); if (sheetT === 'menu') renderSheet(); }
const mlLeft = l => { const h = (l.z - tNow()) / 36e5; return h < 1 ? '不到 1 小時' : h < 24 ? `還有 ${Math.floor(h)} 小時` : `還有 ${Math.floor(h / 24)} 天`; };
const mlDay = t => { const d = new Date(t); return `${d.getMonth() + 1}月${d.getDate()}日`; };

// ================= 圖：外框粗邊 2 格 =================
const MLB_ART = (() => { const OL = '#3f2631', mk = (rows, pal) => { const h = rows.length, w = rows[0].length, c = document.createElement('canvas'); c.width = w + 4; c.height = h + 4; const g = c.getContext('2d'), P = []; rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) P.push([x + 2, y + 2, pal[k]]); })); g.fillStyle = OL;
    P.forEach(([x, y]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 3) g.fillRect(x + a, y + b, 1, 1); }); P.forEach(([x, y, k]) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); }); return [c.width, c.height, c.toDataURL()]; };
  const E = { w:'#fff8e6', s:'#ecd8ac', k:'#b98c58', r:'#e2483e', R:'#a82c30', y:'#ffd84a', b:'#5fb0f2', B:'#3a78c8', c:'#9be8ff', d:'#2a7fc4', W:'#ffffff', p:'#8f5a3c', P:'#6b3f2a' };
  return { box:mk(['...bbbbbbb..rr', '..bWbbbbbbb.rr', '.bWbbbbbbbbbk.', '.bbbbbbbbbbbk.', '.bBBBBBBbbbbk.', '.bBwwwwBbbbb..', '.bBBBBBBbbbb..', '.bbbbbbbbbbB..', '.BBBBBBBBBBB..', '.....pP.......', '.....pP.......'], E),   // 信箱，紅旗子豎著
    shut:mk(['kwwwwwwwwwwwwk', 'wkwwwwwwwwwwkw', 'wwkwwwwwwwwkww', 'wwwkkwwwwkkwww', 'wwwwwkrrkwwwww', 'wwwwwrrRRwwwww', 'wwwwwrRRRwwwww', 'wwwwwwRRwwwwww', 'ssssssssssssss'], E),   // 還沒拆
    open:mk(['.....kwwk.....', '...kkwwwwkk...', '..kWWWWWWWWk..', 'kkWsssssssWkkk'.slice(0, 14), 'wkWWWWWWWWWkww'.slice(0, 14), 'wwkWsssssWkwww'.slice(0, 14), 'wwwkkWWWkkwwww'.slice(0, 14), 'wwwwwkkkwwwwww', 'ssssssssssssss'], E) }; })();   // 拆過了，信紙露出來
ART.ui['信箱'] = MLB_ART.box;
const mlImg = (k, z = 2) => { const a = MLB_ART[k]; return `<img src="${a[2]}" width="${a[0] * z}" height="${a[1] * z}" alt="" style="image-rendering:pixelated;flex:none">`; };

// ================= 選單 › 信箱：公告、禮物兩頁 =================
function mlView(){ const gift = SS('gift'), L = mlList(gift); if (!L.length) return `<div class="pb ns ofc mlbno">${mlImg('open', 4)}<b class="f16">${gift ? '現在沒有禮物' : '現在沒有公告'}</b></div>`;
  return `<div class="dsl">${L.map(l => { const got = l.gift && mlGot(l), dead = l.gift && mlDead(l), nw = mlTodo(l), soon = l.gift && nw && l.z - tNow() < 3 * 864e5;
    const s = got ? '領過了' : dead ? '沒有領到' : l.gift ? `${soon ? '<em>' : ''}${mlLeft(l)}${soon ? '</em>' : ''}` : mlDay(l.a);
    return `<button class="pb ns shc2 s5r mlbr${got || dead ? ' dim' : ''}" data-mlb="${esc(l.id)}">${mlImg(nw ? 'shut' : 'open')}<span class="s5n"><small>${esc(l.title)}</small><i>${s}</i></span>${l.gift ? `<b>${got ? '領過了' : dead ? '過期了' : gemIC(l.n)}</b>` : nw ? '<b class="mlbn">新</b>' : ''}</button>`; }).join('')}</div>`; }
$('shB').addEventListener('click', e => { const b = e.target.closest('[data-mlb]'), l = b && MLB_L.find(x => x.id === b.dataset.mlb); if (l) mlShow(l); });
function mlGo(){ mlFetch(true); openSheet('mail', mlList(true).some(mlTodo) ? 'gift' : 'news'); }   // 有還沒領的禮物先開禮物頁
MB.mail.fn = mlGo;

// ================= 打開一封信 =================
let MLO = null;   // 開著的信：{ l, au:自動跳的, t0, busy, done }
function mlShow(l, au){ const got = l.gift && mlGot(l), dead = l.gift && mlDead(l), old = !!mlS().r[l.id]; MLO = { l, au, t0:performance.now(), quick:old || typeof pref !== 'undefined' && !pref.fx };
  openPop(`<canvas id="mlbCv" class="mlbc" width="${MLW}" height="${MLH}" aria-hidden="true"></canvas>
    <div class="mlbp${MLO.quick ? ' q' : ''}"><b class="f18">${esc(l.title)}</b><div class="mlbt">${esc(l.text).replace(/\n/g, '<br>')}</div><div class="mlbs">${esc(l.by)}<br>${mlDay(l.a)}</div>${got ? '<i class="mlbst">領過了</i>' : ''}</div>
    ${l.gift && !got ? `<button class="smb" id="mlbB" ${dead ? 'disabled' : ''}>${dead ? '過期了' : `領取 ${gemIC(l.n, 20)}`}</button>` : ''}`, l.gift ? '禮物' : '公告', IC('信箱', 2), true, 1);
  if (!l.gift && !au) mlSeen(l);   // 自動跳的要按 ✕ 關掉才算看過；自己點開的馬上算
  const M = MLO, shut = () => { if (MLO !== M) return; if (M.pay) M.pay(); else mlShut(); }; $('popX').onclick = shut; $('mission').onclick = e => { if (e.target.id === 'mission') shut(); };
  if ($('mlbB') && !dead) $('mlbB').onclick = () => mlClaim(M);
  if (typeof SFX === 'function') try { SFX('letter'); } catch (e) {} mlLoop(M); }
function mlSeen(l){ const M = mlS(); if (!l.gift) { M.r[l.id] = 1; M.p[l.id] = 1; save(); mlBadge(); } }
const mlOff = () => { if ($('mlbCv')) closeMission(); };   // 小卡已經換成別張：不要關到別人的
function mlShut(){ const M = MLO; MLO = null; mlOff(); if (M && M.au) { mlS(); MLB_L.forEach(x => { if (x.pop && x.a <= M.l.a && mlVerOk(x.ver)) S.mail.p[x.id] = 1; }); mlSeen(M.l); } if (sheetT) renderSheet(); }

// 領取：先跟網路對時間 → 蓋章 → 記領過、加鑽石、存檔（同一步）→ 信收掉、鑽石飛進左上角
async function mlClaim(M){ const l = M.l, b = $('mlbB'); if (M.busy) return; M.busy = 1; b.disabled = true; b.textContent = '連線中……'; const S0 = S; let ok = false; try { ok = await gemChk(); } catch (e) {}
  const here = MLO === M && b.isConnected; if (S !== S0 || !here) return;   // 等的時候按 ✕、切走：當作沒領，禮物還在
  if (!ok) { M.busy = 0; b.disabled = false; b.innerHTML = `領取 ${gemIC(l.n, 20)}`; toast('連不上網路，等一下再試'); return; }
  if (mlDead(l)) { b.textContent = '過期了'; mlBadge(); return; } if (mlGot(l)) { mlShut(); return; }
  M.pay = () => { if (M.paid) return; M.paid = 1; clearTimeout(M.tm); if (MLO === M) mlShut(); mlPay(l); };
  b.style.visibility = 'hidden'; $('mBox').querySelector('.mlbp').insertAdjacentHTML('beforeend', '<i class="mlbst in">領過了</i>'); M.got = performance.now(); if (typeof SFX === 'function') try { SFX('stamp'); } catch (e) {}
  M.tm = setTimeout(M.pay, 1000); }
function mlPay(l){ const M = mlS(); if (M.g[l.id]) return; M.g[l.id] = 1; M.r[l.id] = 1; if (!GEM.open()) M.it = 1; if (!GEM.add(l.n)) { delete M.g[l.id]; delete M.r[l.id]; delete M.it; return; }   /* GEM.add 裡面會存檔：記號和鑽石一起存進去 */
  ev('good', '禮物', `「${l.title}」領了 ${l.n} 顆鑽石`); mlBadge(); if (sheetT) renderSheet();
  if (M.it) setTimeout(() => { if (S && S.mail === M && M.it && !offline && !OFFP && gsClear() && !gateFight() && !turnBusy() && !hsHold()) mlIntro(); }, 1500); }   // 鑽石飛進左上角以後，接著介紹鑽石
// 第一次拿到鑽石的介紹：他自己點信領的，不佔那週的空位（跟點強化卷軸跳出來的一樣）
function mlIntro(){ const M = S.mail; if (GEM.open()) { delete M.it; return; } GEM.intro(() => { delete M.it; save(); }); }

// ---------- 信上面那格畫面：事務所的桌上，信封的封蠟彈開、信紙升起來；禮物的鑽石在信封口跳 ----------
const MLW = 170, MLH = 62, MLGEM = new Image(); if (typeof MAT_IMG !== 'undefined' && MAT_IMG.gem5) MLGEM.src = MAT_IMG.gem5;
function mlLoop(M){ let lt = 0; const f = t => { const c = $('mlbCv'); if (MLO !== M || !c) return; requestAnimationFrame(f); if (t - lt < 32) return; lt = t; try { mlDraw(c.getContext('2d'), M, M.quick ? 9e3 + t - M.t0 : t - M.t0, t); } catch (e) { MLO === M && console.error(e); lt = t + 5000; } }; requestAnimationFrame(f); }
function mlDraw(g, M, a, now){ const OL = '#3f2631', R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, cl = (x, p = 0, q = 1) => Math.max(p, Math.min(q, x)), es = x => 1 - (1 - x) * (1 - x); g.imageSmoothingEnabled = false;
  // 牆、窗、桌子
  R(0, 0, MLW, MLH, '#d9a877'); for (let x = 0; x < MLW; x += 17) R(x, 0, 1, 44, '#c08c5e'); R(0, 0, MLW, 3, '#a8734a');
  R(8, 6, 34, 27, OL); R(10, 8, 30, 23, '#8fd0f5'); R(10, 23, 30, 8, '#8fd67a'); R(14, 12, 10, 3, '#ffffff'); R(16, 11, 5, 1, '#ffffff'); R(24, 8, 2, 23, OL); R(10, 19, 30, 2, OL); R(6, 33, 38, 3, OL); R(8, 33, 34, 1, '#e8b27a');
  // 架子上的書
  R(124, 25, 40, 3, OL); R(125, 25, 38, 1, '#8f5a3c'); [[128, 13, '#d5463a'], [134, 11, '#5fb0f2'], [140, 14, '#f2c14e'], [146, 12, '#46a955']].forEach(([x, h, c]) => { R(x, 25 - h, 7, h, OL); R(x + 2, 27 - h, 3, h - 2, c); }); R(155, 18, 8, 7, OL); R(157, 20, 4, 5, '#fff3d8');
  R(0, 44, MLW, MLH, OL); R(0, 46, MLW, 9, '#e8b27a'); R(0, 46, MLW, 1, '#ffd9a0'); R(0, 55, MLW, 2, '#8f5a3c'); R(0, 57, MLW, 5, '#a8694a');
  // 墨水瓶和羽毛筆
  R(30, 40, 12, 10, OL); R(32, 42, 8, 6, '#3a4a7a'); R(32, 42, 8, 1, '#7c90c8'); for (let i = 0; i < 8; i++) R(35 + i * .8, 35 - i * 2, 6, 6, OL); for (let i = 0; i < 8; i++) R(37 + i * .8, 37 - i * 2, 2, 3, i % 3 ? '#fff8e6' : '#dcc79c');
  // 信封：0～350 掉到桌上、450～700 封蠟彈開、650～900 蓋子掀開、900～ 信紙升起來
  const cx = 85, W = 54, H = 30, dr = cl(a / 300), bo = a > 300 && a < 420 ? 2 : 0, y = 50 - H + (1 - dr * dr) * -46 + bo, x = cx - W / 2, op = es(cl((a - 650) / 250)), up = es(cl((a - 900) / 420));
  R(x + 3, 50, W - 6, 2, '#a8734a');
  if (op > .5) { const h = Math.round((op - .5) * 2 * 15); for (let i = 0; i < h; i++) { const w = W * (1 - i / 17); R(cx - w / 2, y - i, w, 1, OL); if (i < h - 2) R(cx - w / 2 + 3, y - i, w - 6, 1, '#d9bd88'); } }   // 掀到後面的蓋子
  if (up > 0) { const u = up * 19; R(x + 6, y - u + 4, W - 12, H - 6, OL); R(x + 8, y - u + 6, W - 16, H - 8, '#fffdf4'); [0, 1, 2].forEach(i => R(x + 12, y - u + 10 + i * 4, i === 2 ? 16 : 28, 1, '#c9a878')); }
  if (M.l.gift && up > .5 && MLGEM.complete && MLGEM.naturalWidth) { const q = M.got ? cl((now - M.got) / 700) : 0; [[-15, 0], [0, 260], [15, 520]].forEach(([dx, d], i) => { const p = cl((a - 1100 - i * 110) / 260), h = Math.abs(Math.sin((now + d) / 330)) * 4; if (p > 0 && !(M.l.gift && !M.got && mlGot(M.l)) && !mlDead(M.l)) { g.globalAlpha = 1 - (q > .8 ? (q - .8) * 5 : 0); g.drawImage(MLGEM, Math.round(cx + dx - 8), Math.round(y - 4 - p * 9 - h - q * 26), 16, 16); g.globalAlpha = 1; } }); }
  R(x, y, W, H, OL); R(x + 2, y + 2, W - 4, H - 4, '#fff3d6'); R(x + 2, y + H - 5, W - 4, 3, '#ecd8ac');   // 信封前面
  for (let i = 0; i < 17; i++) { R(x + 2 + i * 1.35, y + H - 3 - i, 2, 1, '#d2b07a'); R(x + W - 4 - i * 1.35, y + H - 3 - i, 2, 1, '#d2b07a'); }
  if (op < .5) { const h = Math.round((1 - op * 2) * 17); for (let i = 0; i < h; i++) { const w = W * (1 - i / 19); R(cx - w / 2, y + i, w, 1, OL); if (i < h - 2 && i > 1) R(cx - w / 2 + 3, y + i, w - 6, 1, '#fff8e6'); } }   // 還蓋著的蓋子
  const s = cl((a - 450) / 250); if (s < 1) { const sx = cx - 6 + s * 26, sy = y + 11 - Math.sin(s * Math.PI) * 18 + s * s * 26; [[3, 0, 6, 12], [0, 3, 12, 6], [1, 1, 10, 10]].forEach(([p, q, w, h]) => R(sx + p, sy + q, w, h, OL)); R(sx + 3, sy + 3, 6, 6, '#e2483e'); R(sx + 2, sy + 4, 8, 4, '#e2483e'); R(sx + 4, sy + 4, 2, 2, '#ff9a86'); R(sx + 6, sy + 7, 3, 2, '#a82c30'); }   // 封蠟
  if (a > 950 && a < 1500) [[-36, 8], [34, 4], [-26, -8], [28, -12]].forEach(([p, r], i) => { if (a < 950 + i * 90) return; R(cx + p, y + r - 2, 1, 5, '#fff6b0'); R(cx + p - 2, y + r, 5, 1, '#fff6b0'); }); }

// ================= 什麼時候自己跳出來 =================
// 信箱什麼時候開（方絢 12/26：看資料的頁面不排隊）：跟經紀人那頁同一批帶過（featq.js PACE_B，第 2 個月第 1 週）；經紀人那頁已經開了的（舊存檔、選不用教的、第二代起）馬上補開、標「新」
const mlPopOk = () => { const T = S.tut; return ((S.gen || 1) > 1 || S.day > 2 || S.day === 2 && wkOf() >= 1) && !(T && T.on && T.m1 && !T.wh && S.day <= 3); };   // 公告自己跳：第一位勇者的第 3 個月第 2 週起，「接下來會碰到的事」看過後；之前只亮紅點
function mlOpenTick(){ if (offline || OFFP || S.needPick || S.q && dk() < 1 /* 開場在問要不要教 */) return; const M0 = S.mail; if (M0 && M0.mk && MLB_OK) { MLB_L.forEach(l => { if (l.pop && l.a <= M0.mk && mlVerOk(l.ver)) M0.p[l.id] = 1; }); delete M0.mk; save(); } const o = S.featOpen = S.featOpen || [], f = featRow('mail'), id = fid(f), M = mlS(); if (M.o) { if (!o.includes(id)) o.push(id); return; }
  if (!o.includes(id)) { if (!featOn('me')) return; if (dk() < 1) o.push(id); else { featQuiet(f); ev('good', '新功能', '選單的事務所那排多了信箱'); } }
  M.o = 1; delete M.bw; delete M.sk; M.mk = tNow(); /* 現在有的公告自己去看，不接著跳：等這次抓到信再記（上面） */ mlBadge(); menuBadge(); if (sheetT === 'menu') renderSheet(); save(); }
const mlFree = () => !offline && !OFFP && !S.tourShow /* 武鬥大會兩場之間不插進來 */ && (typeof mtHold !== 'function' || !mtHold()) && performance.now() > 6000 && !S.needPick && !['dead', 'dying', 'retired', 'left'].includes(H().act) && cnFree() && !popHold() && !document.getElementById('opCv') && !document.querySelector('#pop.on') && zgFree(23);
// §K2-13：現在有沒有公告等著自己跳（打卡卡看這個決定要不要先讓，最多讓 8 秒）
const mlPopDue = () => { try { return mlOn() && mlPopOk() && !S.mail.mk && !!mlList(false).find(x => x.pop && !mlS().p[x.id] && !mlS().r[x.id]) && !(H().act === 'visit' || H().visit > 0 || famGrief(H())); } catch (e) { return false; } };
function mlTick(){ if (!S || !S.hero || !H()) return; mlFetch(); mlOpenTick(); mlBadge(); if (MLO && !document.querySelector('#mlbCv')) MLO = null; if (MLO) return; { let f = false; if (typeof CIN_PASS !== 'undefined') CIN_PASS = 1; try { f = mlFree(); } finally { if (typeof CIN_PASS !== 'undefined') CIN_PASS = 0; } if (!f) return; }   /* §K2-13：公告排在打卡卡前面，打卡卡等著跳時不擋它 */
  if (!mlOn()) return;
  if (S.mail.it && GEM.open()) delete S.mail.it;   // 自己點左上角那格，已經看過介紹了
  if (S.mail.it && !zgHold() && !g5ArmWk()) { mlIntro(); return; }   // 領完當下沒介紹到的（馬上又點了別的、切走）：畫面空下來再講
  if (!mlPopOk() || S.mail.mk) return; const l = mlList(false).find(x => x.pop && !mlS().p[x.id] && !mlS().r[x.id]); if (l) { popMark(); mlShow(l, 1); } }
setInterval(() => { try { mlTick(); } catch (e) { console.error(e); } }, 1500);
// 切走：開著的信先收起來（不然回來那段離線不會補算）；自動跳的還沒看完，下次再跳
document.addEventListener('visibilitychange', () => { if (document.hidden) { const M = MLO; if (!M) return; if (M.pay) M.pay(); else { MLO = null; mlOff(); } } else { MLB_AT = Math.min(MLB_AT, Date.now() - 6e4 * MLB_NUM.poll); mlFetch(); } });

// ================= 右上「？」 =================
PG_HELP['mail/news'] = [['信箱', '公告', '遊戲更新了什麼，會寫在這裡。'], ['時間', '放多久', `一封放 ${MLB_NUM.news} 天左右，之後會收掉。`]];
PG_HELP['mail/gift'] = [['信箱', '禮物', '點開信，按「領取」才會拿到。要連上網路。'], ['時間', '過期', '上面寫還有幾天。過了就領不到。']];
