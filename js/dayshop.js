// §K4-店　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · dayshop.js：商店「今天的貨」——現實時間早上 6 點換一批，瑪莎的攤位、一樣一樣開放（方絢 12/24、12/25；事件順序表在 Claude 文件「每天換商品的商店頁」）
//   價錢、一天買幾個、鑽石、購買小卡都在 scroll5.js；石頭怎麼用在 stones.js
'use strict';
// ---------- 容易改的數字（都是暫定） ----------
const DS_X = 3;   // 素材賣多少：自己賣掉的價錢的幾倍（方絢定）
const DS_TIER = [[0, 5], [1, 5], [2, 3], ['r', 1]];   // 素材：[強弱, 一份幾個]，弱、普通、偏強、少見（怪物偶爾才掉的那種）各四分之一
const DS_UP = [2, 1];   // 升星素材：強敵素材幾個、精英素材幾個（各一半機會）
const DS_ST = ['cube', 'xadd', 'xmove', 'xlock'];   // 石頭輪流的順序

// S.dsh＝{ st:{ 開放過的步驟 }, rd:最近開新東西的現實日, li:上一顆擺出來的石頭 }
const dsh = () => { const D = S.dsh = S.dsh || {}; D.st = D.st || {}; return D; }, dshOn = () => !!(S && S.dsh && S.dsh.st && S.dsh.st.mat);
const dsZ = () => { const h = H(), t = Math.min(6, topZ()); let z = 0; while (z < t && h && h.lv >= ZLV[z + 1]) z++; return z; };   // 他穿得上、而且已經走到的最遠那一區
const dsNextSt = () => { const D = dsh(), L = DS_ST.filter(k => D.st[k]); if (!L.length) return null; const i = DS_ST.indexOf(D.li); return DS_ST.slice(i + 1).concat(DS_ST.slice(0, i + 1)).find(k => L.includes(k)); };
// 那一天的貨：第一次打開就決定、存起來；今天才開放的那一格當場補上
function dsGoods(rec){ const D = dsh(), g = rec.g = rec.g || {}, z = dsZ(), one = (k, n) => [k, n, Math.max(1, Math.round(matPrice(k) * n * scaleK() * DS_X))];
  if (!g.m) { const [t, n] = pick(DS_TIER); g.m = one(t === 'r' ? 'r' + matKey(z, ri(0, 3)) : matKey(z, t), n); }
  if (D.st.up && !g.u) g.u = chance(.5) ? one(matKey(z, 3), DS_UP[0]) : one('e' + z, DS_UP[1]);
  if (!g.s) { const k = dsNextSt(); if (k) { g.s = k; D.li = k; } }
  const L = [{ k:g.m[0], n0:g.m[1], one:'m', p:g.m[2], d:'打造、加工用' }]; if (g.u) L.push({ k:g.u[0], n0:g.u[1], one:'u', p:g.u[2], d:'跳階升星用' });
  if (GEM.on()) { if (D.st.tk && typeof dtkDay === 'function') L.push({ k:'tk', g:SH5.tk.g, d:'多下一次副本' }); if (g.s) L.push({ k:g.s, g:SH5[g.s].g, d:DS_D[g.s] }); } return L; }
const DS_D = { cube:'附帶能力重抽一次', xadd:'貼滿了，多貼 1 次', xmove:'搬卷軸加的能力', xlock:'洗鍊前先鎖一行' };
const DS_L = { tk:['沒有副本票的時候，可以用這張下副本', '每個副本一天最多用 3 張，用不完會留著'], cube:['裝備的附帶能力全部重抽一次，新的舊的選一個留', '抽到什麼看運氣，每種能力機率一樣'],
  xadd:['貼滿的裝備可以再多貼 1 次，還要有卷軸才能貼', `一件最多用 ${SX_MAX} 顆`], xmove:['換裝備時，把卷軸加的搬到新的那件', `一位勇者最多用 ${MV_MAX} 顆`], xlock:['洗鍊的時候一起用，鎖住 1 行不會變', '附帶能力要有 2 行以上才能用'] };
const dsNm = k => k === 'tk' ? '副本入場券' : matName(k);
const dsWhy = (o, rec) => shWhy({ k:o.k, rec, one:o.one, n:o.one ? o.n0 : 1, [o.g != null ? 'g' : 'p']:o.g ?? o.p }), dsSold = (o, rec) => o.one ? !!rec.b[o.one] : shLeft(o.k, rec) <= 0;

// ---------- 頁面 ----------
let DS = null;   // 開著的這一頁：{ rec, say, t0, fx, op }。開著時過了早上 6 點，貨不會突然變
function dayView(){ if (!DS) { const rec = shRec(); dsGoods(rec); let say = ''; if (!scn().d && !noTut()) { scn().d = 1; say = '每天早上 6 點，我會換一樣新的。'; } else { const D = dsh(), k = GEM.on() && DS_ST.filter(x => D.st[x]).length > 1 && dsNextSt(); say = k ? `明天有${matName(k)}。` : '今天有這些貨。'; } DS = { rec, say, t0:performance.now(), op:!rec.sn }; rec.sn = 1; if (!DS.op) DS.t0 = -1e6; dsLoop(DS); }
  const rec = DS.rec, L = dsGoods(rec), gem = L.some(o => o.g != null);
  return `<div class="pb ns ofc ckt shtop shtop2"><span class="prf">${shFace()}</span><b class="f14">${esc(shName())}：「${esc(DS.say)}」</b>${gem ? `<small class="s5h">${gemIC(GEM.have())}<br>測試用</small>` : ''}</div>
    <canvas id="dsCv" class="dsc" width="${DSW}" height="${DSH}" aria-label="商店的攤位"></canvas>
    <div class="dsl">${L.map((o, i) => { const s = dsSold(o, rec), w = dsWhy(o, rec); return `<button class="pb ns shc2 s5r${w ? ' dim' : ''}" data-b="sh_day_${i}">${matImgTag(o.k, 32)}<span class="s5n"><small>${esc(dsNm(o.k))}${o.one ? ` ×${o.n0}` : ''}</small><i>${s ? o.one ? '早上 6 點換新的' : s5T : w ? `<em>${esc(w)}</em>` : o.d}</i></span><b>${s && o.one ? '賣完了' : o.g != null ? gemIC(o.g) : gIC(fmt(o.p))}</b></button>`; }).join('')}</div>`; }
function dayBuy(i){ if (!DS) return; const D0 = DS, rec = DS.rec, o = dsGoods(rec)[i]; if (!o) return; const gem = o.g != null, lf = o.one ? 0 : shLeft(o.k, rec), lim = !o.one && SH5[o.k].lim;
  const L = o.one ? [o.one === 'u' ? '裝備跳階升星要用的素材' : '打造、加工用的素材', '今天只有這一份，早上 6 點換新的'] : [...DS_L[o.k], ...(lim ? [lf > 0 ? `今天還能買 <b>${lf}</b> 顆，早上 6 點重新算` : `今天買滿 ${lim} 顆了，${s5T}`] : [])];
  s5Card({ k:o.k, nm:dsNm(o.k), one:o.one, n0:o.n0, [gem ? 'g1' : 'p1']:gem ? o.g : o.p, rec, L, odds:o.k === 'cube', law:o.k === 'cube', late(){ DS = null; },
    ok(){ if (DS === D0 && $('dsCv') && !(typeof pref !== 'undefined' && !pref.fx)) { DS.fx = { i, t0:performance.now(), gem, k:o.k }; if (typeof SFX === 'function') { SFX('coin'); SFX('chest_drop', { v:.5, d:620 }); } } else shFly(o.k, 1, gem); } }); }

// ---------- 攤位的畫面：瑪莎站在櫃台後面，貨擺在墊子上。那天第一次打開，布一塊一塊掀開 ----------
const DSW = 172, DSH = 74, DSI = {}, dsImg = k => { const u = matSrcURL(k); if (DSI[k] && DSI[k].u === u) return DSI[k]; const i = new Image(); i.u = u; i.src = u; return DSI[k] = i; };
// 第一次畫要等這一頁放上去，所以都排到下一格；離開這一頁、關掉選單就停（ui.js closeSheet 也會清掉）
function dsLoop(d){ requestAnimationFrame(() => { if (DS !== d) return; if (!S || !$('dsCv')) { DS = null; return; } dsLoop(d); dsStep($('dsCv')); }); }
function dsStep(c){ const now = performance.now(); if (now - (DS.lt || 0) < 40) return; DS.lt = now; try { dsDraw(c.getContext('2d'), now); } catch (e) { DS.lt = now + 5000; console.error(e); } }
function dsDraw(g, t){ const OL = '#3f2631', W = DSW, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, L = dsGoods(DS.rec), f = DS.fx && t - DS.fx.t0 < 1300 ? DS.fx : null; g.imageSmoothingEnabled = false;
  R(0, 0, W, DSH, '#c98f5f'); for (let y = 12; y < 48; y += 9) { R(0, y, W, 1, '#a8734a'); for (let x = (y * 7) % 31; x < W; x += 43) R(x, y - 8, 1, 8, '#a8734a'); }
  // 後面的架子：罐子、布捲
  [6, 128].forEach(x => { R(x, 31, 38, 3, OL); R(x, 31, 38, 1, '#8f5a3c'); });
  [[9, '#ff8f7a', '#d5463a'], [20, '#8fd67a', '#46a955'], [31, '#7cc4f5', '#2f7fd6']].forEach(([x, c, d]) => { R(x, 21, 9, 10, OL); R(x + 2, 23, 5, 6, c); R(x + 2, 27, 5, 2, d); R(x + 1, 19, 7, 3, OL); R(x + 3, 20, 3, 1, '#e8b27a'); });
  [[131, '#f2c14e', '#c98f2c'], [143, '#e58aa0', '#b85a78'], [155, '#9ab8e8', '#5f7fc0']].forEach(([x, c, d]) => { R(x, 22, 10, 9, OL); R(x + 2, 24, 6, 5, c); R(x + 2, 27, 6, 2, d); R(x + 4, 24, 2, 5, '#fff3d8'); });
  // 屋簷布
  for (let x = 0, i = 0; x < W; x += 12, i++) { const c = i % 2 ? '#fff3d8' : '#d5463a', d = i % 2 ? '#e3cfa6' : '#a8322c'; R(x, 0, 12, 9, c); R(x + 1, 9, 10, 1, d); R(x + 2, 10, 8, 1, OL); [[0, 9], [11, 9], [1, 10], [10, 10]].forEach(([a, b]) => R(x + a, b, 1, 1, OL)); } R(0, 0, W, 1, OL);
  // 店主：平常輕輕晃，剛賣掉東西會跳一下
  const hop = f && t - f.t0 > 300 && t - f.t0 < 620 ? -3 : 0, who = shTao() || (DS.fk = DS.fk || fakeLook('瑪莎')); g.drawImage(kenCanvas(who, 'idle', 0, 'happy', false), W / 2 - 24, 49 - KEN_FOOT + (hop || Math.floor(t / 520) % 2));
  // 櫃台
  R(0, 48, W, DSH - 48, OL); R(0, 50, W, 5, '#e8b27a'); R(0, 50, W, 1, '#ffd9a0'); R(0, 55, W, 1, '#8f5a3c'); R(0, 56, W, DSH - 58, '#a8694a'); for (let x = 20; x < W; x += 28) R(x, 57, 1, DSH - 60, '#85503a');
  const X = [[W / 2 + 34], [38, 134], [22, 54, 138], [20, 52, 120, 152]][L.length - 1] || [], a = t - DS.t0;
  L.forEach((o, i) => { const x = X[i], mine = f && f.i === i, q = mine ? t - f.t0 : 9e9, sold = dsSold(o, DS.rec), im = dsImg(o.k), w0 = im.naturalWidth || 16, sc = w0 > 24 ? .5 : 1, w = w0 * sc, h = (im.naturalHeight || 16) * sc;
    // 賣掉的那個：先跳起來，再掉進前面的木箱
    if (!sold || mine && q < 850) { let y = 51 - h; if (mine && q > 300) { const p = Math.min(1, (q - 300) / 550); y += -Math.sin(p * Math.PI) * 22 + p * 6; } else R(x - 7, 50, 14, 1, '#b9774a'); if (im.complete && im.naturalWidth) g.drawImage(im, Math.round(x - w / 2), Math.round(y), w, h); }
    else { R(x - 7, 48, 14, 4, OL); R(x - 5, 49, 10, 2, '#8f7a86'); R(x - 5, 49, 10, 1, '#b3a0aa'); }
    // 價牌：只畫錢幣或鑽石
    R(x - 7, 58, 14, 12, OL); R(x - 5, 60, 10, 8, sold ? '#cbbca8' : '#fff6e0'); if (sold) R(x - 3, 63, 6, 2, '#8f7a86'); else if (o.g != null) { R(x - 3, 62, 6, 2, '#9be8ff'); R(x - 2, 64, 4, 1, '#4fb8ee'); R(x - 1, 65, 2, 1, '#2a7fc4'); } else { R(x - 2, 61, 4, 6, '#f8c844'); R(x - 3, 62, 6, 4, '#f8c844'); R(x - 1, 62, 2, 4, '#d29628'); }
    // 布
    const k = DS.op ? Math.max(0, Math.min(1, (a - 500 - i * 320) / 300)) : 1; if (k < 1) { const y = -Math.round(k * 16); g.globalAlpha = 1 - k * .7; R(x - 11, 33 + y, 22, 18, OL); R(x - 9, 35 + y, 18, 14, '#5fae8a'); R(x - 9, 35 + y, 18, 2, '#8fd6b0'); for (let j = 0; j < 4; j++) R(x - 8 + j * 5, 46 + y, 2, 3, '#3f8566'); g.globalAlpha = 1; }
    else if (DS.op && a < 1100 + i * 320) [[-9, 34], [8, 30], [2, 26]].forEach(([p, r]) => { R(x + p, r - 2, 1, 5, '#fff6b0'); R(x + p - 2, r, 5, 1, '#fff6b0'); });
    if (mine) { if (q > 200) { const y = 66 - (q > 850 && q < 1000 ? 2 : 0); R(x - 11, y - 9, 22, 14, OL); R(x - 9, y - 7, 18, 10, '#d29a62'); R(x - 9, y - 7, 18, 2, '#f0c48a'); R(x - 9, y - 2, 18, 1, '#a8694a'); }
      for (let j = 0; j < 3; j++) { const p = (q - j * 90) / 380; if (p <= 0 || p >= 1) continue; const cx = x + (W / 2 - x) * p, cy = 66 - 24 * p - Math.sin(p * Math.PI) * 14; R(cx - 3, cy - 3, 7, 7, OL); R(cx - 1, cy - 2, 3, 5, f.gem ? '#9be8ff' : '#f8c844'); R(cx - 2, cy - 1, 5, 3, f.gem ? '#4fb8ee' : '#f8c844'); }
      if (q > 850) [[-12, 48], [11, 46], [0, 42]].forEach(([p, r]) => { R(x + p, r - 2, 1, 5, '#fff6b0'); R(x + p - 2, r, 5, 1, '#fff6b0'); }); } }); }

// ================= 一樣一樣開：一週最多一樣（跟別的新功能一起算），現實一天最多一樣 =================
// [步驟, 圖, 標題, 頁, 條件]。洗鍊石以後的幾樣不看坑洞，只有入場券要下過坑洞
const DS_STEP = [['mat', '0_0', '今天的貨', ['商店每天進一樣新貨。', '早上 6 點換。'], () => S.day >= 5 && featOn('smx')], ['up', 'e0', '商店多了一樣', ['多了一樣，升星用得到。'], () => S.day >= 6 && featOn('up')],
  ['tk', 'tk', '副本入場券', ['商店多了一格，用鑽石買。'], () => typeof dtkDay === 'function' && GEM.open() && !!S.dun && S.dun.m1 != null],
  ['cube', 'cube', '洗鍊石', ['洗鍊石，把裝備的附帶能力重抽一次。'], () => GEM.on() ? GEM.open() && zoneOpen(3) : stN('cube') > 0], ['xadd', 'xadd', '加格石', ['貼滿了，還能多貼 1 次。'], () => GEM.on() ? GEM.open() && !!scn().f : stN('xadd') > 0],
  ['xmove', 'xmove', '轉移石', ['換裝備時，把卷軸效果搬過去。'], () => GEM.on() ? GEM.open() && !!scn().u && !!scn().w : stN('xmove') > 0], ['xlock', 'xlock', '鎖定石', ['洗鍊前，先鎖住一行。'], () => GEM.on() ? GEM.open() && !!dsh().st.xmove : stN('xlock') > 0]];
const dsDue = () => { const D = dsh(); return DS_STEP.find(x => !D.st[x[0]] && (x[0] === 'mat' || D.st.mat) && x[4]()); };
function dsOpen(k){ const D = dsh(); D.st[k] = S.day; D.rd = shDay(); if (DS_ST.includes(k) && GEM.on()) { const r = shRec(); (r.g = r.g || {}).s = k; D.li = k; } save(); }   // 介紹哪一顆，當天那格就擺哪一顆
let DS_ON = 0;
function dsTick(){ if (!S || offline || OFFP || DS_ON || performance.now() < 6000 || S.needPick || S.scrNew) return; const h = H(); if (!h || ['dead', 'dying', 'retired', 'left'].includes(h.act) || !featOn('shop')) return; const D = dsh(); if (D.rd === shDay()) return; const x = dsDue(); if (!x) return; const [k, ic, t, pg] = x;
  if (noTut()) { if (DS) return; dsOpen(k); ev('good', '商店', k === 'mat' ? '商店多了「今天的貨」，每天早上 6 點換' : `商店多了一格：${t === '商店多了一樣' ? '升星用的素材' : t}`); return; }   // 關掉教學：不跳卡，一樣一天多一格
  if (S.featWk === dk() || S.featHd === dk() || S.clinWk === dk() || (S.tut && S.tut.fk) || hourOf() < 8 || !zgFree() || zgHold() || g5ArmWk() || dunWant() || S.featNew && (!S.featQ || featNext(S.day))) return;
  DS_ON = 1; popMark(); const go = GEM.on() || k === 'mat' || k === 'up' ? () => { FNW_IN = 'shop'; openSheet('gear', k === 'bst' ? 'shop' : 'day'); } : null;
  flipCard(matImgTag(ic, 80), t, pg, () => { DS_ON = 0; S.featWk = S.featDay = dk(); dsOpen(k); ev('good', '新功能', `新功能：${t === '商店多了一樣' ? '商店「今天的貨」多了一格' : t}`); renderAll(); }, go); }
setInterval(() => { try { dsTick(); } catch (e) { DS_ON = 0; console.error(e); } }, 2000);
