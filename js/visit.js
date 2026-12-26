// §業-1-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · visit.js：「談什麼」先看他的樣子再挑（方絢 12/26 選「推薦」；12/27「重複性太高的話 玩家就記得怎麼選了」）
//   他旁邊的東西（堆著、擺了一桌、壞了）和他的精神（急、累、輕鬆）合起來，才知道他要談案子、應酬還是幫忙；只看一樣會猜錯。
//   順序表：專案資料夾 談什麼看樣子_1226/事件順序表.md
'use strict';
// ================= 要調數值，只改這一張表 =================
const VZ_NUM = { n:1, up:1.5, dn:.5, calm:.2 };   // 談案子挑對多帶、挑錯少帶幾件（最少 1 件）；應酬、幫忙挑對、挑錯交情乘多少；「跟平常一樣」的比例
// [旁邊的東西, 他的精神, 他要什麼, 多常出現, 看懂的一句]
const VZ_C = [
  ['pile', 'h', 'talk', 1, k => `${VZ_PILE[k]}堆著，他又急：等人接手。`], ['pile', 't', 'help', 1, k => `${VZ_PILE[k]}堆著，他累壞了：少一雙手。`], ['pile', 'g', 'wine', 1, k => `${VZ_PILE[k]}堆著，他卻很輕鬆：都做完了，想找人聊。`],
  ['meal', 'h', 'help', 2, () => '擺了一桌，他很急：客人要到了，忙不過來。'], ['meal', 't', 'wine', 2, () => '擺了一桌，他沒精神：等的人沒來，想有人陪。'], ['meal', 'g', 'talk', 2, () => '桌上吃空了，他心情好：可以談正事了。'],
  ['broke', 'h', 'talk', 1, () => '東西壞了，他很急：要出錢找人處理。'], ['broke', 't', 'help', 1, () => '東西壞了，他累壞了：自己修不動。'], ['broke', 'g', 'wine', 1, () => '東西壞了，他還很輕鬆：不急著修，想坐坐。'],
];
const VZ_PILE = { guild:'單子', vil:'麥子', mer:'貨', out:'柴火', noble:'信', under:'袋子' };
const VZ_BAD = { talk:'wine', wine:'help', help:'talk' };   // 他要什麼的時候，最不想要哪一樣
const VZ_A = { talk:'談案子', wine:'應酬', help:'免費幫忙' };
const vzKey = (k, oz) => k === 'out' ? 'out' + oz : k;
const vzOn = () => !bzNb() && !(S.tut && S.tut.on && !(S.tut.d || []).includes(4) && !(S.tut.k || []).includes(4));   // 教學還沒教完第一次出門：他都跟平常一樣

// ---------- 他這個月的樣子：第一次看到才抽，存起來；換月重抽 ----------
function vzGet(k, oz){ const A = S.vz = S.vz || {}, key = vzKey(k, oz); let v = A[key]; if (v && v.m === S.day) return v;
  const old = v; v = { m:S.day, c:-1, p:old && Math.random() < .5 ? old.p : ri(0, 9999), a:old && old.a };   // c：VZ_C 第幾種，-1＝跟平常一樣；a：上次挑對的是什麼
  if (Math.random() >= VZ_NUM.calm) { const H0 = S.vzH = S.vzH || [], L = VZ_C.map((x, i) => i).filter(i => !H0.includes(i) && !(old && old.a && VZ_C[i][2] === old.a) /* 上次剛這樣陪過他，這次要的不一樣 */); let x = Math.random() * L.reduce((a, i) => a + VZ_C[i][3], 0); for (const i of L) { v.c = i; x -= VZ_C[i][3]; if (x < 0) break; }
    H0.push(v.c); while (H0.length > 3) H0.shift(); }   // 最近三種不分哪一家都先不再出
  v.a = null; v.i = vzLine(k, v.c < 0 ? 'n' : VZ_C[v.c][1], old && old.i); A[key] = v; save(); return v; }
function vzLine(k, s, old){ const n = VZ_LINE.say[k][s].length, key = k + s, U = S.vzU = S.vzU || {}; let L = [...Array(n).keys()].filter(i => !(U[key] || []).includes(i)); if (!L.length) { U[key] = []; L = [...Array(n).keys()].filter(i => i !== old || n < 2); } const i = pick(L); (U[key] = U[key] || []).push(i); return i; }
const vzSay = (k, v) => VZ_LINE.say[k][v.c < 0 ? 'n' : VZ_C[v.c][1]][v.i] || VZ_LINE.say[k].n[0];
// 出發那一刻記下來（biz.js bizGo 建行程時叫；先排著的、請他們來住的都走這裡）：r＝1 挑對、-1 挑錯、0 普通
let VZ_PEND = null;
function vzTake(k, a, oz){ if (VZ_PEND) { const p = VZ_PEND; VZ_PEND = null; return p; } if (!vzOn()) return null; const v = vzGet(k, oz); if (v.c < 0) return { c:-1, p:v.p, i:v.i, m:v.m, r:0 }; const w = VZ_C[v.c][2]; return { c:v.c, p:v.p, i:v.i, m:v.m, r:w === a ? 1 : VZ_BAD[w] === a ? -1 : 0 }; }
const vzN = o => o.vz && o.a === 'talk' ? o.vz.r * VZ_NUM.n : 0, vzMul = o => o.vz && o.a !== 'talk' ? o.vz.r > 0 ? VZ_NUM.up : o.vz.r < 0 ? VZ_NUM.dn : 1 : 1;
// 回來：這個月的事處理好了，變回平常（中途換月的，新的一個月已經重看過，不動）；寫紀錄；要跳「他的反應」那張就回傳內容
function vzBack(o, d, h, h0){ const z = o.vz; if (!z || !z.r) return null; const A = S.vz || {}, key = vzKey(o.k, o.oz), v = A[key];
  if (z.r > 0 && v) { v.a = o.a; if (v.m === z.m) { v.c = -1; v.i = vzLine(o.k, 'n'); } }
  const n = BIZ[o.k].n.replace(/的人$/, ''), t = o.a === 'talk' ? (d ? `${d > 0 ? '多' : '少'}帶 ${Math.abs(d)} 件案子` : '案子一樣帶回 1 件') : h < h0 - .5 ? `${n}的交情滿了` : `${n}的交情 +${Math.round(h)}，比平常${z.r > 0 ? '多' : '少'}一半`;
  ev(z.r > 0 ? 'good' : 'warn', '跑業務', `${z.r > 0 ? '挑對了' : '他今天不想要這個'}：${t}。${VZ_C[z.c][4](o.k)}`); return { o, t, z }; }

// ---------- 「談什麼」最上面那一格 ----------
const vzFrom = k => { const c = cbMe() ? 1 : 0, far = k === 'mer' || k === 'noble' ? !c : k === 'out' ? true : !!c; return far ? c ? '助手寫信說的' : '車夫帶回來的話' : k === 'under' ? '昨晚後門看到的' : '早上路過看到的'; };
let VZV = null;
function vzTop(k, oz){ if (!vzOn()) { VZV = null; return ''; } const v = vzGet(k, oz); VZV = { k, v, t:performance.now(), id:'vzCv' };
  return `<canvas id="vzCv" class="gscv vzcv" width="880" height="${VZ_HT}"></canvas><div class="gssay vzs"><b>${vzFrom(k)}<span class="gsq"${TIPA('問號', '先看他的樣子', `他旁邊的東西和他的精神要一起看。挑對了，談案子多帶 ${VZ_NUM.n} 件，應酬、幫忙交情多一半；挑到他不想要的，會少。事情處理好了，他這個月就跟平常一樣。`)}>${IC('問號', 2)}</span></b>${esc(vzSay(k, v))}</div>`; }
const VZ_HT = 385;
function vzLoop(id){ const c = $(id), V0 = VZV; if (!c || !V0 || V0.id !== id || !$('mission').classList.contains('on')) return; try { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.scale(11, 11); g.translate(-3, -19); vzDraw(g, V0); } catch (e) { if (!V0.er) { V0.er = 1; console.error(e); } } requestAnimationFrame(() => { if (VZV === V0) vzLoop(id); }); }
{ const w0 = bzWho; bzWho = function(){ if (S.gsV !== 1 && vzOn() && S.tut && S.tut.on && !S.agOut && !S.agPend && !bzLock(BZSEL.k) && BZSEL.st !== 1) { const k = BZSEL.k; closeMission(); flipCard(IC('說話', 5), '先看他的樣子', ['去之前，先看他今天怎麼樣，再決定談什麼。', '他旁邊的東西和他的精神要一起看。只看一樣，會猜錯。'], () => { S.gsV = 1; save(); BZSEL.k = k; bzWho(); }); return; }
    VZV = null; w0(); vzLoop('vzCv'); }; }

// ---------- 回來了：他當時的反應 ----------
function vzPop(R, next){ if (!R) { next(); return; } const { o, t, z } = R, k = o.k; let done = 0; const end = () => { if (done) return; done = 1; VZV = null; closeMission(); next(); };
  openPop(`<canvas id="vzCv2" class="gscv" width="880" height="${VZ_HT}"></canvas><div class="gssay"><b>${NG_WHO[k]}</b>${esc(o.host ? VZ_LINE.host[k][z.r > 0 ? 0 : 1] : z.r > 0 ? VZ_LINE.ok[k][o.a] : VZ_LINE.bad[k][o.a === 'wine' && VZ_C[z.c][0] === 'meal' ? 'full' : o.a])}</div><div class="gsn ${z.r > 0 ? 'cg' : 'cr'}">${esc(t)}</div><div class="gssay k"><b>你看懂了</b>${esc(VZ_C[z.c][4](k))}</div><div class="bzbt one ngbt"><button class="pb au" id="vzOk">${o.a === 'talk' ? '看帶回來的案子' : '知道了'}</button></div>`, o.host ? '他答應來住' : `${VZ_A[o.a]}回來`, '任務', true, true);
  VZV = { k, v:z, r:z.r, a:o.a, t:performance.now(), id:'vzCv2' }; vzLoop('vzCv2'); $('vzOk').onclick = end; $('popX').onclick = end; $('mission').onclick = e => { if (e.target.id === 'mission') end(); }; }
// 等別的畫面忙完才跳；你正趕去陪受傷的他，等走到了再跳
function vzWait(f){ const go = () => { if (typeof bsOn === 'function' && bsOn() && (['walk', 'boot', 'with'].includes(BS.st) || BS.g === 'gate')) { setTimeout(go, 1500); return; } if (S.q || DR || LFE || gateFight() || document.querySelector('#mission.on, #evp.on, #thea')) popCalm(f); else f(); }; go(); }

// ---------- 畫面 ----------
function vzDraw(g, V0){ const now = performance.now(), t = now - V0.t; agScene(g, { k:V0.k }, now); const r = V0.r || 0; vzMan(g, V0.k, V0.v, { x:r ? 50 : 48, r, t, now }); if (r) { const c = kenCanvas(bossP(), 'idle', 0, 'normal'); g.drawImage(c, 25 - 24, 50 - KEN_FOOT, KEN_W, KEN_H); if (V0.a === 'help' && r > 0 && t < 2400) { const y = Math.floor(now / 160) % 2; g.fillStyle = '#fff'; g.fillRect(37, 38 - y, 2, 1); g.fillRect(40, 35 + y, 1, 2); } } }
// 他和他旁邊的東西：x＝他站哪；r＝你挑對沒（1／-1，還沒去是 0）；q＝談到幾成（左上小窗：挑對了東西慢慢變少、修好）
function vzMan(g, k, v, o){ const { x, r, now } = o, t = o.t == null ? 1e9 : o.t, C = v.c < 0 ? null : VZ_C[v.c], st = C ? C[1] : 'n', ob = C ? C[0] : null, K = '#3f2631', px = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w, h); };
  const q = r > 0 ? o.q != null ? o.q : clamp((t - 700) / 1600, 0, 1) : 0, ha = r > 0 && q > .3, ph = Math.floor(now / 150) % 4, w = ngWho({ k, gs:{ p:v.p } }), s0 = r || o.face ? 0 : 1; let dx = 0, dy = 0, kind = 'idle', left = !s0, ex = 'normal';
  if (st === 'h' && !ha) { const u = (now % 2400) / 2400; dx = Math.round((u < .5 ? u * 2 : 2 - u * 2) * 8 - 4) * s0; left = s0 ? u >= .5 : left; kind = 'walk'; }
  if (st === 't' && !ha) { dy = 2 + (now % 2600 < 700 ? 1 : 0); }
  if (st === 'g' || ha) dy = Math.floor(now / 260) % 4 === 0 ? -1 : 0;
  if (r < 0 && t < 1e8) { left = t < 500 ? true : t < 1500 ? Math.floor(t / 220) % 2 === 0 : true; ex = 'normal'; }
  const im = kenCanvas(w, kind, kind === 'walk' ? ph : 0, ex); g.save(); g.beginPath(); g.rect(-20, 0, 140, 51); g.clip(); g.translate(Math.round(x + dx), dy); if (left) g.scale(-1, 1); g.drawImage(im, -24, 50 - KEN_FOOT, KEN_W, KEN_H); g.restore();
  const cx = x + dx;
  if (st === 'h' && !ha) { const y = 32 + (now % 1200) / 300; px(cx + 7, y, 3, 4, K); px(cx + 8, y + 1, 1, 2, '#8fd0f0'); if (Math.floor(now / 300) % 2) px(cx - 11, 49, 3, 1, '#e8dcc4'); }   // 急：走來走去、冒汗
  if (st === 't' && !ha) { const u = (now % 2600) / 2600; if (u > .35) { const e = (u - .35) * 8; px(cx + 9 + e, 40 - e, 4, 3, K); px(cx + 10 + e, 41 - e, 2, 1, '#fff'); } }   // 累：往下沉，嘆一口氣
  if ((st === 'g' || ha) && now % 2200 < 1500) { const e = (now % 2200) / 250; px(cx + 9, 30 - e, 1, 5, K); px(cx + 10, 30 - e, 2, 1, K); px(cx + 7, 34 - e, 3, 2, K); }   // 輕鬆：哼歌
  if (r < 0 && t > 400 && t < 2600) drawEmo(g, '無言', cx, 33, t - 400, .72);
  if (ob) vzObj(g, px, k, ob, x + 11, ob === 'meal' && st === 'g' ? 1 : q, now); if (r < 0 && o.face && now % 3000 < 1500) drawEmo(g, '無言', cx, 30, now % 3000, .72); }
function vzObj(g, px, k, ob, x, q, now){ const K = '#3f2631', B = 50;
  if (ob === 'pile') { const n = Math.max(1, Math.round(6 * (1 - q * .85))), C = { guild:['#fffdf7', '#b8c4d8'], vil:['#e8b84a', '#f8dc84'], mer:['#a8703f', '#d8a060'], out:['#8a5a41', '#c98f68'], noble:['#f4eee0', '#c0503a'], under:['#6a6a4a', '#8c8c66'] }[k];
    if (['guild', 'noble'].includes(k)) { for (let i = 0; i < n; i++) { const o = i % 3 - 1; px(x + o, B - 4 - i * 3, 13, 4, K); px(x + 1 + o, B - 3 - i * 3, 11, 2, C[0]); px(x + (k === 'noble' ? 6 : 2) + o, B - 3 - i * 3, k === 'noble' ? 2 : 6, 1, C[1]); } }
    else for (let i = 0; i < n; i++) { const row = i < 3 ? 0 : i < 5 ? 1 : 2, xx = x - 2 + (i - [0, 3, 5][row]) * 7 + row * 3, yy = B - 7 - row * 6; px(xx, yy, 8, 7, K); px(xx + 1, yy + 1, 6, 5, C[0]); px(xx + 1, yy + 1, k === 'mer' ? 6 : 3, 1, C[1]); if (k === 'mer') px(xx + 3, yy + 2, 2, 4, C[1]); if (k === 'vil' || k === 'under') px(xx + 3, yy, 2, 2, C[1]); if (k === 'out') px(xx + 3, yy + 2, 2, 2, C[1]); } }
  if (ob === 'meal') { px(x - 3, B - 11, 22, 4, K); px(x - 2, B - 10, 20, 2, '#d8894e'); px(x - 1, B - 7, 3, 7, K); px(x + 14, B - 7, 3, 7, K);
    const pot = q < .6; px(x + 3, B - 18, 11, 7, K); px(x + 4, B - 16, 9, 4, '#6a6a7a'); px(x + 4, B - 17, 9, 1, pot ? '#f2c14e' : '#4a4a58'); if (pot) for (let i = 0; i < 3; i++) px(x + 5 + i * 3, B - 22 - (Math.floor(now / 260) + i) % 3, 1, 2, '#fff'); px(x - 2, B - 13, 4, 2, K); px(x - 1, B - 13, 2, 1, '#fff'); px(x + 15, B - 13, 4, 2, K); px(x + 16, B - 13, 2, 1, '#fff'); }
  if (ob === 'broke') { const f = q > .6;
    if (k === 'vil' || k === 'guild') { px(x + 1, B - 7, 12, 7, K); px(x + 2, B - 6, 10, 5, k === 'vil' ? '#a8703f' : '#7a8a9a'); px(x + 2, B - 6, 10, 1, '#a8d8f0'); if (!f) { px(x + 8, B - 5, 1, 4, K); px(x + 13, B - 2, 5, 2, '#8fd0f0'); const y = 20 + (now % 900) / 900 * 21; px(x + 5, y, 3, 4, K); px(x + 6, y + 1, 1, 2, '#8fd0f0'); } }   // 漏水的桶子
    else if (k === 'mer' || k === 'out') { const y = B - 14, c = (a, b, w, h, col) => px(x + a, y + b, w, h, col); c(4, 0, 6, 14, K); c(0, 4, 14, 6, K); c(2, 2, 10, 10, K); c(3, 3, 8, 8, '#c98f68'); c(4, 4, 6, 6, K); c(6, 2, 2, 10, '#c98f68'); c(2, 6, 10, 2, '#c98f68'); if (!f) { c(9, 1, 5, 5, 'rgba(0,0,0,0)'); g.save(); g.fillStyle = K; g.fillRect(Math.round(x + 8), Math.round(y), 1, 6); g.restore(); px(x + 13, B - 4, 7, 4, K); px(x + 14, B - 3, 5, 2, '#c98f68'); px(x + 9, y + 2, 3, 3, K); } }   // 斷了一截的車輪
    else if (k === 'noble') { if (f) { px(x + 3, B - 14, 8, 14, K); px(x + 4, B - 12, 6, 11, '#5a8ac0'); px(x + 5, B - 8, 4, 2, '#f2c14e'); } else { px(x + 3, B - 8, 8, 8, K); px(x + 4, B - 6, 6, 5, '#5a8ac0'); px(x + 5, B - 9, 2, 2, K); px(x + 13, B - 4, 5, 4, K); px(x + 14, B - 3, 3, 2, '#5a8ac0'); px(x - 2, B - 3, 4, 3, K); px(x - 1, B - 2, 2, 1, '#a8c8e8'); } }   // 打破的花瓶
    else { px(x + 2, B - 10, 11, 10, K); px(x + 3, B - 9, 9, 8, '#8a8690'); px(x + 6, B - 7, 3, 4, K); if (f) { px(x + 4, B - 15, 7, 6, K); px(x + 6, B - 13, 3, 4, '#c8c4bc'); } else { px(x + 7, B - 18, 7, 3, K); px(x + 11, B - 17, 3, 5, K); px(x + 8, B - 17, 5, 1, '#c8c4bc'); } } } }   // 撬壞的鎖
