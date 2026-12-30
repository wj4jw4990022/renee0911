// §I2-3i §I2-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · lzgrow.js：休閒也能讓勇者成長（方絢 12/26「練習的話加經驗值……不要只加單一數字，經驗值或是比較大項的數字」）
//   練習＝當晚一筆經驗（照等級）；看書＝下一週野外打怪的經驗變多；喝酒、聊天、公會、陪小孩＝事務所名聲。其他休閒照舊。
//   做到最後一段、人還在那裡就給，頭上跳字＋訊息欄一行；那一刻被別的畫面擋住，就在休閒結束時補。順序表：專案資料夾 休閒也能成長_1226/事件順序表.md
'use strict';
const LG_NUM = { tr:.03, rd:.20, rdWk:1, fm:1, trMax:1, fmMax:2 };   // 方絢 12/26「再更少」「看書，接下來一週」「一週 +20%」：練習給升級的幾成、看書多幾成、幾週、名聲；練習和名聲一個月最多幾次
const LG_K = { train:'tr', ytrain:'tr', read:'rd', drink:'pl', tchat:'pl', guild:'pl', chat:'pl', lchat:'pl', kids:'pl' };
const LG_WHO = { drink:'酒館的人', tchat:'酒館的人', guild:'公會的人', chat:'朋友', lchat:'朋友', kids:'廣場的小孩' };
// 記在勇者身上：wk 哪一週給過、k 給了哪一種、n 這個月給過幾次、r0～r1 讀書心得（r0 那週的下一週起，到 r1 那週）
const lgOf = h => { const g = h.lg = h.lg || { wk:-1, k:'', m:S.day, n:{} }; if (g.m !== S.day) { g.m = S.day; g.n = {}; } return g; };
const lgLeft = h => { const g = h && h.lg; return g && g.r1 != null && dk() <= g.r1 ? g.r1 - Math.max(dk(), g.r0 + 1) + 1 : 0; };   // 還有幾週（含這週）
const lgX = () => { const h = H(), g = h && h.lg; return lgLeft(h) && dk() > g.r0 ? 1 + LG_NUM.rd : 1; };   // 野外打怪的經驗乘這個（委託、副本、練習不乘）
const lgTr = h => !!h.lg && h.lg.wk === dk() && h.lg.k === 'tr';   // 這週已經拿過練習那筆：原本那 2～3 點就不加
function lgCan(h, z){ const k = LG_K[z.k]; if (!k || offline || z.vs || z.party) return ''; const g = lgOf(h); if (g.wk === dk()) return '';
  if (k === 'pl' && lsLow(h)) return '';   // 心情很差（低於 35）的那晚他不說話，跟誰都一樣，不給名聲
  return k === 'tr' && (g.n.tr || 0) >= LG_NUM.trMax || k === 'pl' && (g.n.pl || 0) >= LG_NUM.fmMax ? '' : k; }
function lgGive(h, z, pop){ const k = lgCan(h, z); if (!k) return; const g = lgOf(h); g.wk = dk(); g.k = k; g.n[k] = (g.n[k] || 0) + 1; let t;
  if (k === 'tr') { const v = Math.max(1, Math.round(expNeed(h.lv) * LG_NUM.tr)); t = `${h.name}練得很認真，經驗 +${fmt(v)}`; if (pop) lgPop(`經驗 +${fmt(v)}`); lgMsg(t); gainExp(v / expMul(h)); return; }   // 先跳經驗，升級的演出接在後面；剛好是寫的數字，不再乘加成
  if (k === 'rd') { if (!lgLeft(h)) g.r0 = dk(); g.r1 = dk() + LG_NUM.rdWk; if (pop) lgPop('讀書心得！'); lgMsg(`${h.name}讀完一本書，${lgWk()}打怪經驗 +${Math.round(LG_NUM.rd * 100)}%`); return; }
  const f0 = Math.round(S.fame); addFame(LG_NUM.fm); const v = Math.max(1, Math.round(S.fame) - f0); if (pop && V.inside) lgPop(`名聲 +${v}`, '#9fd0ff'); lgMsg(`${LG_WHO[z.k]}聽${h.name}講打怪的故事，事務所名聲 +${v}`); }   // 在外面時頭上的「+○ ★」遊戲本來就會跳（ui.js fxMoney）；在屋裡那個會被房子蓋住，這裡另外畫
const lgWk = () => LG_NUM.rdWk === 1 ? '下週' : `下週起 ${LG_NUM.rdWk} 週`;
function lgMsg(t){ const one = !S.lgT && !!(S.tut && S.tut.on); S.lgT = 1; sys(`（${t}${one ? '。休閒也會讓他成長' : ''}）`); }
const LG_MIN = .8;   // 至少做這麼久（遊戲裡的小時）才算有做：很晚才到、坐一下就走的不給
const lgEnd = z => { const e = lzEndH(z); return z.dm ? (e > 13 ? LG_K[z.k] === 'pl' ? 17.9 : 18.4 : e) : Math.min(e, 21.9); };   // 上夜班的下午那段：朋友 18:00 就說再見；看書、練習做到快 18:30
// 他是不是真的在那裡做（在屋裡的要進了屋，外面的要走到）
const lgAt = (h, z) => { const g = LZ[z.k] && LZ[z.k].g; return !!g && !lzByed(z) && (g[1] ? V.inside === g[0] : lzAt(h, z.k)); };
{ const t0 = lzTick; lzTick = function(h, hr){ const r = t0(h, hr), z = lzOn(h); if (offline || !z || z.done || !LG_K[z.k] || !lgAt(h, z)) return r;
    const a0 = z.lgA && z.lgA.k === z.k ? z.lgA : null, end = lgEnd(z), a = z.lgA = { k:z.k, hr, end, s:(a0 ? a0.s : 0) + (a0 ? clamp(hr - a0.hr, 0, .3) : 0) };   // 最後看到他在做是幾點、這段幾點結束、一共做了多久
    const s = LS, last = s && s.i === s.n - 1 && s.t > 900 && s.k > (s.n > 2 ? .3 : s.n > 1 && z.ls && z.ls.two ? .7 : s.n > 1 ? .3 /* §I2-3j 你陪他的那晚屋裡只分兩段：給的時間照舊，不提早 */ : .8) /* 只有一段：快做完才算 */ && !s.mute && [z.k, 'yvs', 'tav'].includes(s.g);
    if (!LL && a.s >= LG_MIN && (last || hr >= end - .3)) lgGive(h, z, 1); return r; }; }
{ const s0 = lzSettle; lzSettle = function(h, z){ const a = z.lgA; if (!offline && a && a.k === z.k && a.s >= LG_MIN && a.hr >= a.end - .5) lgGive(h, z, 0); return s0(h, z); }; }   // 做到最後、只是剛才沒輪到的，補在這裡；提早走的不補
// 勇者檔案：升級進度下面一行（pages7.js heroFileView），時間到就不見；較長的說明收在問號
function lgRow(h){ const n = Math.min(lgLeft(h), LG_NUM.rdWk); if (!n) return ''; const p = Math.round(LG_NUM.rd * 100), on = dk() > h.lg.r0;
  return `<button class="hfxl lgrow"${TIPA('問號', '讀書心得', `看完一本書，${lgWk()}在野外打怪拿到的經驗多 ${p}%。練習會直接拿到經驗，跟大家聊天會增加事務所名聲。`)}><span>讀書：${on ? '這週' : '下週'}打怪經驗 +${p}%${on && n > 1 ? `，剩 ${n} 週` : ''}</span>${IC('問號', 2)}</button>`; }

// 拿到的那一下：字先彈一下再往上飄、旁邊兩三顆亮點。畫在最上面，屋裡屋外都看得到（原本的飄字在屋裡會被房子蓋住）；不存檔
let LGP = null; const LGP_MS = 2600;
function lgPop(t, c, bk){ if (offline || typeof pref !== 'undefined' && !pref.fx) return; LGP = { t, bk /* 深色底：疊在淺色的牆上也看得清楚 */, c:c || '#ffe14d', at:performance.now(), hn:H().name, lv:H().lv }; }
function lgDraw(){ const P = LGP; if (!P) return; const h = H(), u = (performance.now() - P.at) / LGP_MS; if (!h || h.name !== P.hn || u >= 1) { LGP = null; return; } if (V.look || heroMap(h) !== 'vil' || $('evp') && $('evp').classList.contains('on')) return;
  let x = 180, y; if (V.inside) { if (!PIP.shown) return; const { top, bot } = houseBox(); y = top + (bot - top) * .4; } else { const [a, b] = arPos(h); x = clamp(180 + (a - cam.x) * cam.z, 60, 300); y = clamp(SH / 2 + (b - cam.y) * cam.z - (h.lv > P.lv ? 160 : 82), 70, SH - 20); }   // 升級的布條在下面，不疊
  const sz = u < .05 ? 19 : u < .1 ? 13 : 15; y -= Math.min(u, .6) * 24; ctx.save(); const d = cv.width / 360; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalAlpha = u > .8 ? (1 - u) / .2 : 1; if (P.bk) { const W = [...P.t].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : .6), 0) * sz / 2 + 9, X = Math.round(x - W), Y = Math.round(y - sz * .5 - 6), hh = Math.round(sz + 12); ctx.fillStyle = '#3f2631'; ctx.fillRect(X + 2, Y, Math.round(W * 2) - 4, hh); ctx.fillRect(X, Y + 2, Math.round(W * 2), hh - 4); } fxText(P.t, x, y, P.c, sz);
  ctx.fillStyle = '#fff6a8'; const w = P.t.length * 5 + 14; [[-w, -6], [w, 3], [w - 8, -12]].forEach(([a, b], i) => { if ((Math.floor(u * 14) + i) % 3 === 0) return; const X = Math.round(x + a), Y = Math.round(y + b); ctx.fillRect(X - 1, Y - 3, 2, 6); ctx.fillRect(X - 3, Y - 1, 6, 2); }); ctx.restore(); }
{ const p0 = drawPip; drawPip = function(now){ const r = p0(now); try { lgDraw(); } catch (e) { LGP = null; if (!scnErr++) console.error(e); } return r; }; }
