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
  if (!B || n > B.n) { if (!H()) return null;   /* 還沒有勇者：先不抽 */ B = D.big = { n, it:bigRoll() }; save(); } return B.n === n ? B : null; }
const bigLeft = rec => DS_BIG.days - (((rec.d - dsh().bg0) % DS_BIG.days) + DS_BIG.days) % DS_BIG.days;   // 含今天還剩幾天
const bigTag = rec => { const n = bigLeft(rec); return n <= 1 ? '明天就走' : `還剩 ${n} 天`; };
function bigO(B, rec){ const h = H(), it = B.it; if (!it || !h) return null; if (B.sold) rec.b.big = 1; else delete rec.b.big;   // 「賣完了」記在這一樣上，不記在每天那一筆（不然隔天又變成沒賣）
  const d = `<span style="color:#c8322c;font-weight:700">鎮攤・${bigTag(rec).replace('還剩', '剩')}</span>`, tip = `一樣好貨連擺 ${DS_BIG.days} 天，照手機的日子算`;
  if (it[0] === 'boost') return { one:'big', g:DS_BIG.gem, n0:1, k:'cvb', nm:'力量藥劑', d, sub:`鎮攤大貨・${bigTag(rec)}`, L:['攻擊永久 +5%', `${esc(h.name)}喝過 ${h.boostN || 0}／${BOOST_MAX} 瓶。${tip}`],
    no:() => bigGone(H()) ? '等新勇者來再買' : (H().boostN || 0) >= BOOST_MAX ? '不能再喝了' : '', give:() => { const h2 = H(); cvGet(h2, {}, 'boost'); B.sold = 1; const here = bigHere(h2); ev('good', '商隊', here ? `${h2.name}喝下力量藥劑，攻擊永久 +5%（${h2.boostN}／${BOOST_MAX} 瓶）` : `買了力量藥劑，託人送去給${h2.name}了，攻擊永久 +5%（${h2.boostN}／${BOOST_MAX} 瓶）`); if (here) bigDrink(h2); } };
  const a = it[2], T = TREASURES[a], id = 'tr_' + a; if (!T) return null; if (!MAT_IMG[id]) MAT_IMG[id] = TRE_IMG[a] || ART.ui['寶物'][2]; const full = h.charms.length >= CHARM_MAX;
  return { one:'big', p:it[1], n0:1, k:id, nm:T.n, d, sub:`鎮攤大貨・${bigTag(rec)}`, L:[`${esc(T.d)}。${full ? '他身上帶滿了，先放寶物庫' : '他直接帶在身上'}`, tip],
    no:() => { const h2 = H(); return h2 && (h2.charms.includes(a) || vault()[a]) && !B.sold ? '已經有了' : ''; },
    give:() => { const h2 = H(); vaultAdd(a, true); B.sold = 1; if (h2 && !bigGone(h2) && h2.charms.length < CHARM_MAX) { h2.charms.push(a); (h2.charmAt = h2.charmAt || {})[a] = S.day; ev('good', '商隊', `買了「${T.n}」，${h2.name}直接帶在身上`); } else ev('good', '商隊', `買了「${T.n}」，先放進寶物庫`); } }; }
const bigSay = (L, rec) => { const B = dsh().big; if (!B || !B.it || B.sold || B.seen || !L.some(o => o.one === 'big')) return false; B.seen = 1; return true; };
// 他現在人在村子裡、醒著、沒躺著：才會開口、頭上才飄字；不在的時候只寫一行紀錄（不說他不在場做的事）
const bigHere = h => { try { return !!h && !offline && inVil(h) && !heroHidden(h) && !h.jl && !sleeping() && !['bed', 'gone', 'private', 'visit', 'camp'].includes(h.act); } catch (e) { return false; } };
// 喝下去：效果已經加了；他頭上飄「攻擊 +5%」、說一句
function bigDrink(h){ try { if (offline || !h) return; talkFx = { t:performance.now(), items:[{ t:'攻擊 +5%', c:'#ffd27a' }], em:{ t:'♥', c:'#ff8ab4' } }; TALKN++; try { say((a6(['力氣湧上來了。謝謝。', '……哼，還不錯嘛。', '喔喔喔！！力氣來了！', '嗯……好像，變強了一點。', '身、身體熱熱的……！', '哇！感覺可以打十隻！'], h))); } finally { TALKN--; } } catch (e) { console.error(e); } }
// 攤位上：木座、一點亮光（賣掉了木座空著）
function bigDraw(g, R, x, t, gone){ const OL = '#3f2631'; R(x - 9, 45, 18, 7, OL); R(x - 7, 47, 14, 3, '#9a6a44'); R(x - 7, 47, 14, 1, '#c99a6a'); if (!gone && Math.floor(t / 300) % 3 === 0) { R(x + 6, 28, 1, 5, '#fff6b0'); R(x + 4, 30, 5, 1, '#fff6b0'); } return true; }

// ================= 蒙布的神祕箱　§K4-店-箱 =================
// rec.g.bx＝[裡面是什麼, 幾個, 價錢]：當天第一次輪到就決定、存起來（不能靠重開換）；價錢和素材照那一刻他在的那一區
function boxRoll(z){ const O = DS_BOX.odds, up = !!dsh().st.up, x = Math.random(), mz = Math.min(6, Math.max(0, topZ()) + 1), p = Math.round(matPrice(matKey(z, 2)) * DS_TIER[2][1] * DS_X) * DS_BOX.x;
  if (x < O[0]) return [matKey(z, ri(0, 1)), DS_BOX.n[0], p];   // 普通素材（弱或普通）
  if (x < O[0] + O[2]) return ['key', DS_BOX.n[3], p];   // 鑰匙 1 把
  if (up && x < O[0] + O[2] + O[3]) return [matKey(mz, 3), DS_BOX.n[4], p];   // 遠方強敵素材（升星開了才有；沒開時這 2% 併進下面那種）
  return chance(.5) ? [matKey(z, 2), DS_BOX.n[1], p] : ['r' + matKey(z, ri(0, 3)), DS_BOX.n[2], p]; }   // 偏強或少見素材
const boxNm = ([k, n]) => `${k === 'key' ? '寶箱鑰匙' : matName(k)} ×${n}`;
let BOX_GOT = null;
function boxO(bx, rec){ const pc = v => Math.round(v * 100) + '%', O = DS_BOX.odds, up = !!dsh().st.up;
  return { one:'mb', p:bx[2], n0:1, k:'cvbox', nm:'神祕箱', d:'掀開才知道', sub:'一天一個', L:['付了錢才掀開，裡面是什麼不一定。', `<span${TIPA('問號', '神祕箱裡有什麼', `普通素材 ${pc(O[0])}、偏強或少見素材 ${pc(O[1] + (up ? 0 : O[3]))}、寶箱鑰匙 1 把 ${pc(O[2])}${up ? `、遠方的強敵素材 ${pc(O[3])}` : ''}。素材是他現在打得到的那一區的。`)}>${IC('問號', 2)} 看機率</span>`],
    no:() => matUsed() >= matCap() ? '倉庫滿了' : '',   // 不看裡面是什麼，倉庫沒有空格就一律不能買（不然猜得到內容）
    give:() => { const [k, n] = bx; if (k === 'key') gainKey(n); else { S.mat = S.mat || {}; S.mat[k] = (S.mat[k] || 0) + n; } BOX_GOT = [k, n]; dsh().mbLog = `神祕箱開出${boxNm(bx)}`; } }; }   // 錢扣了、東西給了；紀錄那一行等箱子打開才寫（mbLog 先存著，演出沒演完就關掉遊戲，下次打開補寫，不補演）
// 買了以後：攤位上演開箱（布掀開 → 晃兩下 → 蓋子打開有光 → 東西跳出來），演完老闆才說開出什麼
const mbLog = () => { const D = dsh(); if (D.mbLog) { const t = D.mbLog; delete D.mbLog; ev('good', '商隊', t); save(); } };
function mbShow(D0, i){ const got = BOX_GOT; BOX_GOT = null; if (!got) return; const fxOn = !(typeof pref !== 'undefined' && !pref.fx), txt = `開出${boxNm(got)}！`;
  if (DS === D0 && $('dsCv') && fxOn) { DS.fx = { i, t0:performance.now(), k:'cvbox', box:1, ms:2300, gk:got[0] === 'key' ? 'cvk' : got[0] }; if (typeof SFX === 'function') try { SFX('coin'); SFX('chest_drop', { v:.5, d:900 }); } catch (e) {}
    setTimeout(() => { try { mbLog(); if (DS === D0 && $('dsCv')) { DS.say = txt; renderSheet(); } else toast(txt); } catch (e) {} }, 1900); }
  else { mbLog(); if (DS === D0) DS.say = txt; toast(txt); } }
function boxDraw(g, R, x, t, sold, q, f){ const OL = '#3f2631', on = q >= 0 && f && f.box, put = (k, dx, y) => { const im = dsImg(k); if (im.complete && im.naturalWidth) g.drawImage(im, Math.round(x - im.naturalWidth / 2 + dx), Math.round(y - im.naturalHeight)); };
  R(x - 7, 50, 14, 1, '#b9774a');
  if (!sold && !on) { put('cvbox', 0, 51); return; }   // 還沒買：蓋著紫布
  if (!on) { put('cvbox0', 0, 51); return; }   // 買過了：打開的空箱
  if (q < 500) { put('cvbox', 0, 51); const k = q / 500, y = 36 - k * 14; g.globalAlpha = 1 - k * .8; R(x - 9, y, 18, 3, '#a070d0'); R(x - 9, y + 3, 18, 2, '#7a4aa8'); g.globalAlpha = 1; return; }   // 老闆把布一掀（布往上飄走）
  if (q < 1000) { put('cvbox0', Math.round(Math.sin((q - 500) / 45) * 1.5), 51); return; }   // 箱子晃兩下
  put('cvbox0', 0, 51); const p = Math.min(1, (q - 1000) / 500), yy = 44 - Math.sin(p * Math.PI / 2) * 16;
  if (q < 1900) [[-8, 34], [7, 31], [0, 27], [-4, 30], [5, 36]].forEach(([a, b], j) => { if ((Math.floor(t / 120) + j) % 2) { R(x + a, b - 2, 1, 5, '#fff6b0'); R(x + a - 2, b, 5, 1, '#fff6b0'); } });   // 蓋子打開、有光
  if (f.gk) put(f.gk, 0, yy); }   // 東西跳出來，停在箱子上面

// ================= 以物易物　§K4-店-換 =================
// 兩種：①木頭、礦石 3 個換同一區的草藥 1 個，一天最多換到 3 個草藥；②打怪掉的素材 8 個換同一區高一級的 1 個（弱 → 普通 → 偏強），一天 1 次。都換不到金幣
// 今天換過幾個記在當天那一筆 rec.bt＝{ h, m }（現實早上 6 點重算）
const btRec = rec => rec.bt = rec.bt || {}, btLeft = (rec, w) => Math.max(0, DS_BT[w][1] - (btRec(rec)[w] || 0));
const btBtn = rec => dsh().st.bt ? `<button class="pb ns dsrf" data-b="sh_daybt"><b>以物易物</b><small>拿多的材料換</small></button>` : '';
function btRows(){ const M = S.mat || {}, A = [], B = []; for (let z = 0; z < 7; z++) { const k = 'g' + z + '_0'; if (M[k] > 0) A.push({ w:'h', a:k, b:'g' + z + '_1' }); for (let t = 0; t < 2; t++) { const a = matKey(z, t), b = matKey(z, t + 1); if (M[a] > 0 && a !== b) B.push({ w:'m', a, b }); } } return [A, B]; }
function dayBarter(){ if (!DS || !dsh().st.bt) return; const D0 = DS, rec = DS.rec; if (shRec() !== rec) { toast('換新的貨了'); DS = null; renderSheet(); return; }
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
