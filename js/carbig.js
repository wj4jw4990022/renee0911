// §K4-店-鎮 §K4-店-箱 §K4-店-換　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · carbig.js：商隊的鎮攤大貨、蒙布的神祕箱、以物易物（方絢 12/29「全部都做進去」；數字都是方絢定的）
//   六格怎麼排、什麼時候開在 dayshop.js（dsGoods、DS_STEP）；這裡是每一樣自己的規則、小圖和攤位上的畫法
//   完整的先後順序：專案資料夾 改動日誌/商隊三樣新東西_1229/事件順序表_商隊三樣新東西.md
'use strict';
// ---------- 容易改的數字（方絢 12/29 定） ----------
const DS_BIG = { days:7, tr:.7, gem:30 };   // 鎮攤大貨：一樣擺幾天、抽到寶物的機會（其餘是力量藥劑）、力量藥劑幾顆鑽石
const DS_BOX = { x:2, odds:[.7, .2, .08, .02], n:[5, 3, 1, 1, 2] };   // 神祕箱：價錢＝一份偏強素材的幾倍；普通／偏強或少見／鑰匙／遠方強敵素材的機會；各給幾個（普通、偏強、少見、鑰匙、遠方強敵）
const DS_BT = { h:[3, 3], m:[8, 1] };   // 以物易物：[幾個換 1 個, 一天最多換幾個]。h＝木頭礦石換草藥，m＝打怪素材換高一級

// ---------- 小圖（Claude 畫的，外框兩格粗＝akArt 自己補） ----------
const CV_ART = {
  cvbox:[14, 14, r0 => { const r = (x, y, w, h, c) => r0(x, y + 1, w, h, c); r(1, 2, 12, 10, '#7a4aa8'); r(1, 2, 12, 2, '#a070d0'); r(3, 5, 1, 7, '#5a3488'); r(9, 4, 1, 8, '#5a3488'); r(0, 10, 14, 2, '#7a4aa8'); r(0, 11, 14, 1, '#f7c94a'); r(6, 5, 2, 1, '#fff6e0'); r(7, 6, 1, 2, '#fff6e0'); r(6, 8, 1, 1, '#fff6e0'); }],   // 蓋著紫布
  cvbox0:[14, 14, r0 => { const r = (x, y, w, h, c) => r0(x, y + 1, w, h, c); r(1, 5, 12, 7, '#b9774a'); r(2, 5, 10, 3, '#4a2e22'); r(1, 9, 12, 1, '#8f5a3c'); r(1, 11, 12, 1, '#8f5a3c'); r(0, 1, 14, 3, '#d29a62'); r(0, 1, 14, 1, '#f0c48a'); r(6, 8, 2, 2, '#f7c94a'); }],   // 打開的空箱（蓋子掀到後面）
  cvbig:[14, 14, r0 => { const r = (x, y, w, h, c) => r0(x, y + 1, w, h, c); r(2, 9, 10, 3, '#9a6a44'); r(2, 9, 10, 1, '#c99a6a'); r(4, 7, 6, 2, '#b9824e'); r(6, 0, 2, 6, '#f7c94a'); r(4, 2, 6, 2, '#f7c94a'); r(5, 1, 4, 4, '#f7c94a'); r(6, 2, 2, 2, '#fff6c8'); }],   // 木座上一顆星
  cvbt:[14, 14, r0 => { const r = (x, y, w, h, c) => r0(x, y + 1, w, h, c); r(1, 2, 8, 2, '#4aa04a'); r(8, 0, 2, 6, '#4aa04a'); r(10, 1, 1, 4, '#4aa04a'); r(11, 2, 1, 2, '#4aa04a'); r(4, 8, 8, 2, '#e07b1a'); r(3, 6, 2, 6, '#e07b1a'); r(2, 7, 1, 4, '#e07b1a'); r(1, 8, 1, 2, '#e07b1a'); }],   // 一來一往兩支箭頭
};
let CV_ARTOK = 0;
function cvArt(){ if (CV_ARTOK) return; CV_ARTOK = 1; try { Object.keys(CV_ART).forEach(k => { const [w, h, f] = CV_ART[k]; MAT_IMG[k] = akArt(k, w, h, f).toDataURL(); }); } catch (e) { CV_ARTOK = 0; console.error(e); } }

// ================= 鎮攤大貨　§K4-店-鎮 =================
// S.dsh.bg0＝開放那天（現實日）；S.dsh.big＝{ n:第幾個 7 天, it:['charm', 價錢, 哪個寶物] 或 ['boost'] 或 null, sold, seen }
const bigGone = h => !h || ['dead', 'dying', 'retired', 'left'].includes(h.act) || !!S.needPick;
function bigRoll(){ const h = H(); if (!h || !h.charms) return null; const tz = Math.max(0, topZ()); const T = Object.keys(TREASURES).filter(x => TREASURES[x].z <= tz && !h.charms.includes(x) && !vault()[x]), pot = GEM.open() && (h.boostN || 0) < BOOST_MAX;   // 還沒介紹過鑽石、他喝滿了：只擺寶物；寶物都有了：只擺藥劑
  return T.length && (!pot || chance(DS_BIG.tr)) ? ['charm', Math.round(2500 + rkx() * 600), pick(T)] : pot ? ['boost'] : null; }   // 兩種都不行：這 7 天這格讓給補位的素材
// 那一天擺的是哪一樣：第一次輪到就決定、當下存檔（不能靠重開換）；只往後換，開著昨天的頁面不會把新的一樣抽掉
function bigNow(rec){ const D = dsh(); if (!D.st.big) return null; if (D.bg0 == null) D.bg0 = rec.d; const n = Math.floor((rec.d - D.bg0) / DS_BIG.days); if (n < 0) return null; let B = D.big;
  if (!B || n > B.n) { if (!H()) return null;   /* 還沒有勇者：先不抽 */ { const o = B; B = D.big = { n, it:bigRoll() }; if (B.it) B.sw = o && o.it && !o.sold ? bigIc(o.it) : 1;   /* 地圖上還沒演「老闆搬出來」（bigSwapOn）；上一樣沒賣掉的，先收回車上 */ } save(); } return B.n === n ? B : null; }
const bigIc = it => { if (it[0] === 'boost') return 'cvb'; const id = 'tr_' + it[2]; if (!MAT_IMG[id]) MAT_IMG[id] = TRE_IMG[it[2]] || ART.ui['寶物'][2]; return id; };
const bigLeft = rec => DS_BIG.days - (((rec.d - dsh().bg0) % DS_BIG.days) + DS_BIG.days) % DS_BIG.days;   // 含今天還剩幾天
const bigTag = rec => { const n = bigLeft(rec); return n <= 1 ? '明天就走' : `還剩 ${n} 天`; };
function bigO(B, rec){ const h = H(), it = B.it; if (!it || !h) return null; if (B.sold) rec.b.big = 1; else delete rec.b.big;   // 「賣完了」記在這一樣上，不記在每天那一筆（不然隔天又變成沒賣）
  const d = `<span style="color:#c8322c;font-weight:700">鎮攤・${bigTag(rec).replace('還剩', '剩')}</span>`, tip = `一樣好貨連擺 ${DS_BIG.days} 天，照手機的日子算`;
  if (it[0] === 'boost') return { one:'big', g:DS_BIG.gem, n0:1, k:'cvb', nm:'力量藥劑', d, sub:`鎮攤大貨・${bigTag(rec)}`, L:['攻擊永久 +5%', `${esc(h.name)}喝過 ${h.boostN || 0}／${BOOST_MAX} 瓶。${tip}`],
    no:() => bigGone(H()) ? '等新勇者來再買' : (H().boostN || 0) >= BOOST_MAX ? '不能再喝了' : '', give:() => { const h2 = H(); cvGet(h2, {}, 'boost'); B.sold = 1; const here = bigHere(h2); BIG_HERE = here ? h2.name : '';   /* 攻擊當下就加、記賣掉；怎麼演看他在不在（dayshop.js dayBuy → bigBought） */
      if (here) ev('good', '商隊', `買了力量藥劑給${h2.name}，攻擊永久 +5%（${h2.boostN}／${BOOST_MAX} 瓶）`); else { dsh().dr = { hn:h2.name }; ev('good', '商隊', `買了力量藥劑，老闆先收著，等${h2.name}回村子再拿給他；攻擊已經 +5%（${h2.boostN}／${BOOST_MAX} 瓶）`); } } };
  const a = it[2], T = TREASURES[a], id = 'tr_' + a; if (!T) return null; if (!MAT_IMG[id]) MAT_IMG[id] = TRE_IMG[a] || ART.ui['寶物'][2]; const full = h.charms.length >= CHARM_MAX;
  return { one:'big', p:it[1], n0:1, k:id, nm:T.n, d, sub:`鎮攤大貨・${bigTag(rec)}`, L:[`${esc(T.d)}。${full ? '他身上帶滿了，先放寶物庫' : '他直接帶在身上'}`, tip],
    no:() => { const h2 = H(); return h2 && (h2.charms.includes(a) || vault()[a]) && !B.sold ? '已經有了' : ''; },
    give:() => { const h2 = H(); vaultAdd(a, true); B.sold = 1; if (h2 && !bigGone(h2) && h2.charms.length < CHARM_MAX) { h2.charms.push(a); (h2.charmAt = h2.charmAt || {})[a] = S.day; ev('good', '商隊', `買了「${T.n}」，${h2.name}直接帶在身上`); } else ev('good', '商隊', `買了「${T.n}」，先放進寶物庫`); } }; }
const bigSay = (L, rec) => { const B = dsh().big; if (!B || !B.it || B.sold || B.seen || !L.some(o => o.one === 'big')) return false; B.seen = 1; return true; };
// 他現在人在村子裡、醒著、沒躺著：才會開口、頭上才飄字；不在的時候只寫一行紀錄（不說他不在場做的事）
const bigHere = h => { try { return !!h && !offline && inVil(h) && !heroHidden(h) && !h.jl && !sleeping() && !['bed', 'gone', 'private', 'visit', 'camp'].includes(h.act); } catch (e) { return false; } };
// 買完力量藥劑怎麼演（回傳 true＝這裡演了，dayBuy 不用再演「跳進木箱」）
//   他在村裡：攤位畫面上他走過來 → 老闆遞給他 → 仰頭喝掉 → 頭上跳「攻擊 +5%」、跳一下 → 走回去（bigScene，5.3 秒）
//   他不在：老闆說「等他回來我拿給他。」，藥劑照平常跳進木箱；他回村子、醒著的時候補演喝掉（bigVil），效果不再加一次
let BIG_HERE = null, BIG_VD = null;
const BIG_MS = 5300;
function bigBought(D0, i){ const hn = BIG_HERE; BIG_HERE = null; if (hn == null) return false; const h = H(), fxOn = !(typeof pref !== 'undefined' && !pref.fx);
  if (!hn) { if (DS === D0) { DS.say = '等他回來我拿給他。'; setTimeout(() => { try { if (DS === D0 && $('dsCv')) renderSheet(); } catch (e) {} }, 0); } return false; }
  if (!h || h.name !== hn) return false;
  if (DS === D0 && $('dsCv') && fxOn) { dsSee(); DS.fx = { i, t0:performance.now(), gem:1, k:'cvb', drink:1, ms:BIG_MS, hn }; DS.lock = DS.fx.t0 + BIG_MS;   /* 他走過來喝的這幾秒，卡片和按鈕先不能按（不然他走到一半會不見） */ if (typeof SFX === 'function') try { SFX('coin'); } catch (e) {}
    setTimeout(() => { try { const h2 = H(); if (h2 && h2.name === hn) bigDrink(h2, true); } catch (e) {} }, 3000); return true; }
  bigDrink(h); return true; }   // 關掉特效：不演，直接飄字說話；藥劑他喝掉了，不飛進倉庫
// 攤位畫面（dayshop.js dsDraw，畫在老闆後面、長桌前面那一層）：q＝買下去之後過了幾毫秒；px＝木座在哪
function bigScene(g, f, t){ const h = H(); if (!f || !f.drink || !h || h.name !== f.hn) return; const q = t - f.t0, W = DSW, hx = W / 2 - 19, px = f.x == null ? W / 2 + 34 : f.x;
  const inn = flIO(flK(q, 0, 1400)), out = flIO(flK(q, 4300, BIG_MS)), x = Math.round(-12 + (hx + 12) * inn - (hx + 14) * out), drink = q >= 2000 && q < 2900, hp = q >= 2950 && q < 4200 ? flHop((q - 2950) % 640, 5) : [0, 0];
  const o = { moving:q < 1400 || q >= 4300, left:q >= 4300, noEmo:true, armed:true, expr:q >= 2900 ? 'happy' : 'normal' }; if (q >= 1400 && q < 2000) o.armF = 'out'; else if (drink) o.armF = 'up'; if (hp[1]) o.sq = hp[1];
  drawSprite(g, h, x, 48 - hp[0], false, t, o);
  const im = dsImg('cvb'); if (!im.complete || !im.naturalWidth) return; const w = im.naturalWidth, hh = im.naturalHeight;
  if (q >= 1400 && q < 2000) { const k = flIO(flK(q, 1400, 2000)), bx = px + (hx + 8 - px) * k, by = 47 + (38 - 47) * k - Math.sin(k * Math.PI) * 10; g.drawImage(im, Math.round(bx - w / 2), Math.round(by - hh)); }   // 老闆從木座上拿起來遞過去（一道弧）
  else if (drink) { const b = Math.floor(q / 150) % 2; g.save(); g.translate(Math.round(hx + 4), 27 + b); g.scale(1, -1); g.drawImage(im, -Math.round(w / 2), -hh); g.restore(); }   // 瓶子倒過來舉在嘴邊，一口一口（上下動）
  else if (q >= 2900 && q < 4200) { [[-9, 22], [9, 26], [0, 14], [-6, 12], [7, 16]].forEach(([a, b2], j) => { if ((Math.floor(t / 110) + j) % 2) { g.fillStyle = '#ffd27a'; g.fillRect(hx + a, b2 - 2 - hp[0], 1, 5); g.fillRect(hx + a - 2, b2 - hp[0], 5, 1); } });
    const k = flK(q, 2900, 4200), tx = Math.round(hx), ty = Math.round(20 - k * 9); g.globalAlpha = Math.min(1, (1 - k) * 2.5); g.font = '8px Cubic11, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#3f2631'; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b2]) => g.fillText('攻擊 +5%', tx + a, ty + b2)); g.fillStyle = '#ffd27a'; g.fillText('攻擊 +5%', tx, ty); g.textAlign = 'left'; g.globalAlpha = 1; } }
// 他不在的時候買的：回到村子、醒著、畫面上沒有別的事，就補演一次（先舉起瓶子仰頭喝，1.3 秒後頭上飄字、說一句）。只演，不再加攻擊
function bigVilTick(){ try { if (!S || offline || (typeof OFFP !== 'undefined' && OFFP)) return; const D = dsh(), h = H(); if (!D.dr) return; if (!h || h.name !== D.dr.hn || bigGone(h)) { delete D.dr; save(); return; }   // 換了勇者：這瓶不補演
  if (BIG_VD || DS || !bigHere(h) || S.q || S.bq || S.paused || document.hidden || uiBusy() || !gsClear() || curView() !== 'vil' || h.hw || h.fighting || lzOn(h) || Math.abs((h.tx ?? h.x) - h.x) > .6 /* 選單、小卡、月結、泡泡開著，或他正在走路、休閒、受傷：等一下再演，不清掉 */ || (typeof V !== 'undefined' && V && (V.inside || V.mv)) /* 他在屋子裡、正在進出門：等他出來 */ || (typeof popBusy === 'function' && popBusy()) || (typeof plazaMode === 'function' && plazaMode(h)) || (typeof arenaMode === 'function' && arenaMode(h))) return;
  delete D.dr; save(); const hn = h.name; BIG_VD = { t0:performance.now(), hn }; ev('good', '商隊', `${hn}回村子了，把商隊老闆留給他的力量藥劑喝掉`);
  setTimeout(() => { try { const h2 = H(); if (h2 && h2.name === hn && bigHere(h2)) bigDrink(h2); } catch (e) {} }, 1300); setTimeout(() => { BIG_VD = null; }, 2200); } catch (e) { console.error(e); } }
setInterval(bigVilTick, 1000);
if (typeof plazaPose === 'function') { const p0 = plazaPose; plazaPose = function(h, now){ try { const V = BIG_VD; if (V && h === H() && h.name === V.hn) { const q = now - V.t0; if (q >= 0 && q < 1300) return { left:false, expr:'normal', hop:0, arm:q < 250 ? 'out' : 'up', hand:(x, y) => { const im = dsImg('cvb'); if (!im.complete || !im.naturalWidth) return; const b = Math.floor(q / 150) % 2; ctx.save(); if (q < 250) ctx.drawImage(im, x + 4, y - 14 - im.naturalHeight); else { ctx.translate(x + 4, y - 21 + b); ctx.scale(1, -1); ctx.drawImage(im, -Math.round(im.naturalWidth / 2), -im.naturalHeight); } ctx.restore(); } }; } } catch (e) { console.error(e); } return p0.apply(this, arguments); }; }
// 喝下去：效果已經加了；他頭上飄「攻擊 +5%」、說一句（quiet＝攤位畫面上已經演過飄字，這裡只說話）
function bigDrink(h, quiet){ try { if (offline || !h) return; if (!quiet) talkFx = { t:performance.now(), items:[{ t:'攻擊 +5%', c:'#ffd27a' }], em:{ t:'♥', c:'#ff8ab4' } }; TALKN++; try { say((a6(['力氣湧上來了。謝謝。', '……哼，還不錯嘛。', '喔喔喔！！力氣來了！', '嗯……好像，變強了一點。', '身、身體熱熱的……！', '哇！感覺可以打十隻！'], h))); } finally { TALKN--; } } catch (e) { console.error(e); } }
// 攤位上：木座、一點亮光（賣掉了木座空著）
function bigDraw(g, R, x, t, gone){ const OL = '#3f2631'; R(x - 9, 45, 18, 7, OL); R(x - 7, 47, 14, 3, '#9a6a44'); R(x - 7, 47, 14, 1, '#c99a6a'); if (!gone && Math.floor(t / 300) % 3 === 0) { R(x + 6, 28, 1, 5, '#fff6b0'); R(x + 4, 30, 5, 1, '#fff6b0'); } return true; }

// 地圖上換貨（feel3.js f3Caravan 來叫）：商隊攤子擺好、你正看著的時候演一次。老闆把上一樣沒賣掉的收回車上，再把這 7 天的搬出來放上攤子
//   bigSwapOn＝現在是不是在演（是的話 feel3 不畫站著的老闆）；bigSwapDraw＝畫走動的老闆和他手上的東西
let BIG_SW = null;
const BIG_SWS = [[[0, 600, 25, 8, 0], [600, 900, 8, 8, 'o'], [900, 2400, 8, -44, 'o'], [2400, 2900, -44, -44, 0], [2900, 3400, -44, -44, 'n'], [3400, 4900, -44, 8, 'n'], [4900, 5300, 8, 8, 'n'], [5300, 6000, 8, 25, 0]], [[0, 1700, 25, -44, 0], [1700, 2200, -44, -44, 'n'], [2200, 3700, -44, 8, 'n'], [3700, 4100, 8, 8, 'n'], [4100, 4800, 8, 25, 0]]];   // [從幾毫秒, 到幾毫秒, 從哪（離攤子中心幾格）, 到哪, 手上拿：o 舊的／n 新的]
function bigSwapOn(now, zz){ try { if (BIG_SW) { if (now - BIG_SW.t0 < BIG_SW.L[BIG_SW.L.length - 1][1]) return true; BIG_SW = null; } const B = dsh().big; if (!B || !B.sw || zz || offline || DS || uiBusy() || !gsClear() || document.hidden) return false;   // 商隊頁、選單、小卡、問題開著：等關掉、真的看著地圖才演（不會在頁面後面偷偷演完）
  if (B.sold || !B.it) { delete B.sw; return false; } if (typeof cwHold === 'function' && H() && cwHold(H())) return false;   // 他正站在攤子前看東西：等他走了再搬
  const old = B.sw !== 1 ? B.sw : null; if (old && /^tr_/.test(old)) bigIc(['charm', 0, old.slice(3)]);   /* 重開遊戲後舊貨的小圖要重新登記 */ BIG_SW = { t0:now, old, k:bigIc(B.it), L:BIG_SWS[old ? 0 : 1] }; delete B.sw; save(); return true; } catch (e) { console.error(e); return false; } }
function bigSwapDraw(now, sx, y, P){ const A = BIG_SW; if (!A) return; const q = now - A.t0, s = A.L.find(z => q >= z[0] && q < z[1]); if (!s) return; const k = flIO(flK(q, s[0], s[1])), x = sx + s[2] + (s[3] - s[2]) * k, mv = s[2] !== s[3], c = s[4], end = A.L[A.L.length - 2];
  flMan(P, x, y + 3, now, { moving:mv, left:mv ? s[3] < s[2] : true, armF:c ? 'up' : 0, armB:c ? 'up' : 0, expr:'happy' });
  if (c) { const im = dsImg(c === 'o' ? A.old : A.k), ok = im.complete && im.naturalWidth, w0 = ok ? im.naturalWidth : 8, sc = w0 > 24 ? .5 : 1, w = w0 * sc, hh = (ok ? im.naturalHeight : 6) * sc, up = mv ? 1 : s === end ? 1 - k : s[2] > 0 || c === 'n' ? k : 1, iy = y - 9 - Math.round(up * 5);   // 拿起來＝舉高，放下＝放低；搬的時候舉在頭上
    if (ok) ctx.drawImage(im, Math.round(x - w / 2), Math.round(iy - hh), w, hh); else lfeArt(x - 4, iy - 6, [[0, 0, 8, 6, '#b9824e'], [0, 0, 8, 1, '#e2b679'], [3, 0, 2, 6, '#8a5a36']]); }
  if (typeof flBurst === 'function') flBurst(sx + 8, y - 8, q, end[1] - 80, 10, ['#fff6c8', '#f7c94a', '#ffffff'], 5, 22, 520); }   // 放上攤子那一下亮一下

// ================= 蒙布的神祕箱　§K4-店-箱 =================
// rec.g.bx＝[裡面是什麼, 幾個, 價錢]：當天第一次輪到就決定、存起來（不能靠重開換）；價錢和素材照那一刻他在的那一區
function boxRoll(z){ const O = DS_BOX.odds, up = !!dsh().st.up, x = Math.random(), mz = Math.min(6, Math.max(0, topZ()) + 1), p = Math.round(matPrice(matKey(z, 2)) * DS_TIER[2][1] * DS_X) * DS_BOX.x;
  if (x < O[0]) return [matKey(z, ri(0, 1)), DS_BOX.n[0], p, 0];   // 普通素材（弱或普通）
  if (x < O[0] + O[2]) return ['key', DS_BOX.n[3], p, 2];   // 鑰匙 1 把
  if (up && x < O[0] + O[2] + O[3]) return [matKey(mz, 3), DS_BOX.n[4], p, 2];   // 遠方強敵素材（升星開了才有；沒開時這 2% 併進下面那種）
  return chance(.5) ? [matKey(z, 2), DS_BOX.n[1], p, 1] : ['r' + matKey(z, ri(0, 3)), DS_BOX.n[2], p, 1]; }   // 偏強或少見素材。第 4 個數字＝開箱那道光的顏色，跟開寶箱同一套（chestfx.js CX_LT：0 暖黃、1 藍、2 金）
const boxNm = ([k, n]) => `${k === 'key' ? '寶箱鑰匙' : matName(k)} ×${n}`;
let BOX_GOT = null;
// 演出在最上面的攤位畫面，卡片在頁面下面：手機上買的時候攤位常常已經捲出畫面外，看不到演出（方絢 12/29「我剛剛買了 沒顯示東西」）。開演前把頁面捲回攤位；這一格和重畫後的下一格各捲一次
function dsSee(){ const go = () => { try { const b = $('shB'); if (b && $('dsCv') && b.scrollTop > 0) b.scrollTop = 0; } catch (e) {} }; go(); setTimeout(go, 0); }   // 真正在捲的是 #shB
function boxO(bx, rec){ const pc = v => Math.round(v * 100) + '%', O = DS_BOX.odds, up = !!dsh().st.up;
  const got = !!rec.b.mb, seen = got && !dsh().mbLog,   /* 開過、而且箱子已經演完打開（mbLog 寫掉了）：卡片才寫開出什麼，不會比演出早說 */ what = `今天開出 ${boxNm(bx)}，${bx[0] === 'key' ? '已加到你的鑰匙' : '已放進倉庫'}`;
  return { one:'mb', p:bx[2], n0:1, k:seen ? 'cvbox0' : 'cvbox', nm:'神祕箱', d:seen ? what : got ? '正在掀開……' : '掀開才知道', soldT:'明天再來', sub:seen ? what : '一天一個', L:['付了錢才掀開，裡面是什麼不一定。', `<span${TIPA('問號', '神祕箱裡有什麼', `普通素材 ${pc(O[0])}、偏強或少見素材 ${pc(O[1] + (up ? 0 : O[3]))}、寶箱鑰匙 1 把 ${pc(O[2])}${up ? `、遠方的強敵素材 ${pc(O[3])}` : ''}。素材是他現在打得到的那一區的。`)}>${IC('問號', 2)} 看機率</span>`],
    no:() => matUsed() >= matCap() ? '倉庫滿了' : '',   // 不看裡面是什麼，倉庫沒有空格就一律不能買（不然猜得到內容）
    give:() => { const [k, n] = bx; if (k === 'key') gainKey(n); else { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + n; } BOX_GOT = [k, n, bx[3] || 0]; dsh().mbLog = `神祕箱開出${boxNm(bx)}`; } }; }   // 錢扣了、東西給了；紀錄那一行等箱子打開才寫（mbLog 先存著，演出沒演完就關掉遊戲，下次打開補寫，不補演）
// 買了以後：攤位上演開箱（布掀開 → 晃兩下 → 蓋子打開有光 → 東西跳出來），演完老闆才說開出什麼
const mbLog = () => { const D = dsh(); if (D.mbLog) { const t = D.mbLog; delete D.mbLog; ev('good', '商隊', t); save(); } };
function mbShow(D0, i){ const got = BOX_GOT; BOX_GOT = null; if (!got) return; const fxOn = !(typeof pref !== 'undefined' && !pref.fx), txt = `開出${boxNm(got)}！`;
  if (DS === D0 && $('dsCv') && fxOn) { let done = 0; const fin = () => { if (done) return; done = 1; try { mbLog(); if (DS === D0 && $('dsCv')) { DS.say = txt; renderSheet(); } toast(txt); } catch (e) {} };   // 演完或點一下跳過：只會寫一次
    dsSee(); DS.fx = { i, t0:performance.now(), k:'cvbox', box:1, ms:2300, gk:got[0] === 'key' ? 'cvk' : got[0], lv:got[2] || 0, fin }; if (typeof SFX === 'function') try { SFX('coin'); SFX('chest_drop', { v:.5, d:900 }); } catch (e) {}
    setTimeout(fin, 1900); }
  else { mbLog(); if (DS === D0) DS.say = txt; toast(txt); } }
// 開箱演到一半，點一下攤位畫面＝跳到「東西已經跳出來」；跳過後 0.4 秒內下面的卡片和按鈕不能按（dsLock），免得連點點到別的
const dsLock = () => !!DS && (DS.lock || 0) > performance.now();
document.addEventListener('click', e => { try { const f = DS && DS.fx, now = performance.now(); if (!f || !f.box || !e.target || e.target.id !== 'dsCv' || now - f.t0 >= 1900) return; f.t0 = now - 1900; DS.lock = now + 400; if (f.fin) f.fin(); } catch (er) { console.error(er); } });
function boxDraw(g, R, x, t, sold, q, f){ const OL = '#3f2631', on = q >= 0 && f && f.box, put = (k, dx, y) => { const im = dsImg(k); if (im.complete && im.naturalWidth) g.drawImage(im, Math.round(x - im.naturalWidth / 2 + dx), Math.round(y - im.naturalHeight)); };
  R(x - 7, 50, 14, 1, '#b9774a');
  if (!sold && !on) { put('cvbox', 0, 51); return; }   // 還沒買：蓋著紫布
  if (!on) { put('cvbox0', 0, 51); return; }   // 買過了：打開的空箱
  if (q < 500) { put('cvbox', 0, 51); const k = q / 500, y = 36 - k * 14; g.globalAlpha = 1 - k * .8; R(x - 9, y, 18, 3, '#a070d0'); R(x - 9, y + 3, 18, 2, '#7a4aa8'); g.globalAlpha = 1; return; }   // 老闆把布一掀（布往上飄走）
  if (q < 1000) { put('cvbox0', Math.round(Math.sin((q - 500) / 45) * 1.5), 51); return; }   // 箱子晃兩下
  put('cvbox0', 0, 51); const p = Math.min(1, (q - 1000) / 500), yy = 44 - Math.sin(p * Math.PI / 2) * 16;
  if (q < 1900) [[-8, 34], [7, 31], [0, 27], [-4, 30], [5, 36]].forEach(([a, b], j) => { if ((Math.floor(t / 120) + j) % 2) { const c = (typeof CX_LT !== 'undefined' && CX_LT[f.lv || 0] || [])[j % 2 ? 2 : 1] || '#fff6b0'; R(x + a, b - 2, 1, 5, c); R(x + a - 2, b, 5, 1, c); R(x + a, b, 1, 1, '#ffffff'); } });   // 蓋子打開、有光（顏色跟開寶箱同一套：普通暖黃、偏強或少見藍、鑰匙和遠方強敵素材金）
  if (f.gk) put(f.gk, 0, yy); }   // 東西跳出來，停在箱子上面

// ================= 以物易物　§K4-店-換 =================
// 兩種：①木頭、礦石 3 個換同一區的草藥 1 個，一天最多換到 3 個草藥；②打怪掉的素材 8 個換同一區高一級的 1 個（弱 → 普通 → 偏強），一天 1 次。都換不到金幣
// 今天換過幾個記在當天那一筆 rec.bt＝{ h, m }（現實早上 6 點重算）
const btRec = rec => rec.bt = rec.bt || {}, btLeft = (rec, w) => Math.max(0, DS_BT[w][1] - (btRec(rec)[w] || 0));
const btBtn = rec => dsh().st.bt ? `<button class="pb ns dsrf" data-b="sh_daybt"><b>以物易物</b><small>拿多的材料換</small></button>` : '';
function btRows(){ const M = S.mat || {}, A = [], B = []; for (let z = 0; z < 7; z++) { const k = 'g' + z + '_0'; if (M[k] > 0) A.push({ w:'h', a:k, b:'g' + z + '_1' }); for (let t = 0; t < 2; t++) { const a = matKey(z, t), b = matKey(z, t + 1); if (M[a] > 0 && a !== b) B.push({ w:'m', a, b }); } } return [A, B]; }
function dayBarter(){ if (!DS || !dsh().st.bt || dsLock()) return; const D0 = DS, rec = DS.rec; if (shRec() !== rec) { toast('換新的貨了'); DS = null; renderSheet(); return; }
  const [A, B] = btRows(), M = S.mat || {}, row = (o, i) => { const need = DS_BT[o.w][0], why = btLeft(rec, o.w) <= 0 ? '今天換完了' : (M[o.a] || 0) < need ? `還差 ${need - (M[o.a] || 0)} 個` : !matRoom(o.b) ? '倉庫滿了' : '';
    return `<button class="pb ns${why ? ' dim' : ''}" data-bt="${o.w}${i}" style="display:flex;align-items:center;gap:8px;width:100%;margin:4px 0;padding:6px 8px;text-align:left">${matImgTag(o.a, 32)}<span style="flex:1;min-width:0"><b class="f14" style="display:block">${esc(matName(o.a))} ×${need} → ${esc(matName(o.b))} ×1</b><small>有 ${M[o.a] || 0} 個${why ? `・<em class="cr">${why}</em>` : ''}</small></span>${matImgTag(o.b, 32)}</button>`; };
  const sec = (t, w, L) => `<div class="f14 mu" style="margin:8px 0 4px"><b>${t}</b>・今天還能換 ${btLeft(rec, w)} ${w === 'h' ? '個' : '次'}</div>${L.length ? L.map(row).join('') : '<div class="card k">倉庫裡沒有可以換的</div>'}`;
  openPop(`<div class="fgak"><span class="prf">${pimg(carMan())}</span><div class="fgbub"><b>商隊老闆</b>你有多的，我有缺的。換不到錢喔。</div></div>${sec('木頭、礦石換草藥', 'h', A)}${sec('打怪的素材換高一級', 'm', B)}`, '商隊・以物易物', IC('金幣', 2), true, true);
  document.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { const w = b.dataset.bt[0], o = (w === 'h' ? A : B)[+b.dataset.bt.slice(1)]; if (o) btDo(D0, rec, o); }); }
function btDo(D0, rec, o){ const need = DS_BT[o.w][0], M = S.mat = S.mat || {}; if (shRec() !== rec || DS !== D0) { closeMission(); toast('換新的貨了'); return; }
  if (btLeft(rec, o.w) <= 0) { toast('今天換完了，明天早上 6 點再來'); return; } if ((M[o.a] || 0) < need) { toast(`${matName(o.a)}不夠，還差 ${need - (M[o.a] || 0)} 個`); return; } if (!matRoom(o.b)) { toast('倉庫滿了，先清一格或擴充倉庫'); return; }
  matTake(o.a, need);   /* 扣倉庫一律走 matTake（「只能自己用」的數量才對得上，gemshop.js） */ M[o.b] = (M[o.b] || 0) + 1; btRec(rec)[o.w] = (btRec(rec)[o.w] || 0) + 1; save();   // 先扣、先給、先記，再演
  toast(`換到 ${matName(o.b)} ×1`); shFly(o.b, 1, 2); DS.say = '成交。'; renderAll(); dayBarter(); }   // 東西跳進木箱送進倉庫（scroll5.js shFly）；小窗重畫成換完之後的數字

// ================= 新版以前就有商隊的存檔：新東西直接擺出來一次（不一張一張跳卡），今天「換一批貨」的次數歸零（方絢 12/29） =================
function cvNew3(){ const D = dsh(); if (D.mbLog && !(DS && DS.fx && DS.fx.box)) mbLog();   /* 上次開箱演到一半就關掉：紀錄補寫 */ if (!D.st.mat || D.v3) return; D.v3 = 1; const L = [];
  if (!D.st.mb) { D.st.mb = S.day; L.push('神祕箱'); } if (!D.st.big && dk() >= DS_AT) { D.st.big = S.day; D.bg0 = shNow(); L.push('鎮攤大貨'); } if (!D.st.bt && S.day >= DS_BTM) { D.st.bt = S.day; L.push('以物易物'); }
  const r = shPeek(); if (r) { if (r.ad) delete r.ad.cv; delete r.sn; } if (L.length) ev('good', '商隊', `商隊多了新東西：${L.join('、')}`); save(); }
