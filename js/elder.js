// §J4-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · elder.js：退休的前代一年回來坐坐一次（方絢 12/22「可以」；規劃和草圖在專案資料夾 前代回來坐坐/）
//   他帶一樣小東西走到事務所 → 三個人喝茶 → 講一件真的發生過的事 → 門口合照，收進相簿。接在 lifev.js 的演出架構上（演的時候時鐘停住）
//   三種情況：vis＝平常；duo＝勇者這個月都不在，只有你和他；mail＝他搬去後山，改寄東西來；cup＝他過世了，桌上多倒一杯茶
//   S.elv＝這個月要演的那一次 { id, y, k, d, off }；S.elvG＝書櫃上那樣小東西 { k, d }；都用月份記，不存 performance.now
'use strict';
// ---------- 台詞 ----------
const ELV_GIFT = {   // 人生目標 → 小東西、第 1／2／3 年各一句
  health:['basket', '今年的蘿蔔。長得比我還壯。', '高麗菜被蟲咬了幾口。牠們很會挑。', '今年種得少。蹲下去容易，站起來難。'],
  shop:['bottle', '店裡賣最好的酒。因為只有這一種。', '這瓶放了一年。是我忘了，不是故意的。', '店交給年輕人顧了。這瓶是我偷拿的。'],
  seiko:['cup0', '我帶了嘴巴來。有茶嗎？', '本來有買東西，路上吃掉了。', '錢花完了，時間還有。都給你。'],
  etf:['plant', '我家陽台種的。房租是澆水。', '它生小的了，分你一盆。', '家裡放不下了。我買房子不是為了放人嗎？'],
  slash:['box', '商隊給的。這次我真的只是顧貨。', '很遠的地方買的。名字我唸不出來。', '我不跑商隊了。這是最後一盒。'],
  cert:['scroll', '我寫了一個「慢」。寫了三天。', '今年寫「停」。寫一下就好了。', '今年是空白的。你自己寫。'],
  soup:['soup', '趁熱喝。我沒有在看你的表情。', '今年換我試新的味道。……好喝就點頭。', '奶奶說過，湯要大家一起喝。快坐。'],
  filial:['pie', '照我媽的做法烤的。形狀不要看。', '今年沒有焦。……底下不要翻。', '做法我寫下來了，放在盒子裡。'],
};
const ELV_GN = { soup:'一鍋湯', basket:'一籃自己種的菜', bottle:'一瓶自家的酒', cup0:'', plant:'一盆小盆栽', box:'一盒點心', scroll:'一張他寫的字', pie:'一個派' };
const ELV_TT = { shop:'小店老闆', health:'種田人', filial:'老家的幫手', seiko:'旅人', etf:'房東', slash:'商隊保鑣', cert:'訓練場教練' };   // 接在稱號後面、名字前面，要寫成一種人（「回老家幫忙阿柏」會不通順）
const ELV_JOB = { shop:'在村裡開了一間小店', health:'在村子邊種田', filial:'在老家的田裡幫忙', seiko:'到處玩，錢花完才回來', etf:'在家裡收房租', slash:'偶爾幫商隊顧貨', cert:'在訓練場當教練' };
// 他會記得的事（sim.js KEEP 的好事）：[對新勇者說, 只有你在時說（沒寫就把「你老闆」換成「你」）]
const ELV_KEEP = {
  dying:['那次我倒下，是你老闆花大錢救我的。'], plague:['我生病那次，藥很貴。你老闆一句都沒提。'], allow:['我錢包空的時候，你老闆偷偷塞錢給我。'],
  room:['我以前住得很差，是你老闆幫我換房間的。'], debt:['我欠過錢。你老闆幫我還的。你不要學。', '我欠過錢，是你幫我還的。我沒有忘。'], gear:['我第一套好裝備，是你老闆買的。'],
  cut:['我去談抽成，準備了三天。你老闆馬上說好。'], priv:['我偷接過案子。你老闆知道，沒有跟我拿錢。'], mom:['我家裡出事那天，你老闆叫我馬上回去。'],
  draft:['王國要抓我去打仗，你老闆擋下來了。'], dream:['我真正想過的日子，第一個是跟你老闆說的。'], promise:['你老闆答應的事會做到。你可以放心問。', '你答應我的事，都有做到。我數過。'],
  wish:['我隨口說的願望，你老闆記得比我清楚。'], scandal:['大家都在罵我的時候，你老闆站在我旁邊。'], hop:['別家來找過我。你老闆留我，我就留下來了。'],
  self:['我想自己決定的時候，你老闆會放手。'], nego:['不想接的案子可以講。你老闆會跟你談。', '不想接的案子，你都會好好跟我談。'], love:['我不敢告白，是你老闆叫我去的。'], retire:['我說想休息，你老闆說：你辛苦了。'],
};
// 人生大事（他那一代的年表）：[認哪一句, 台詞]，$1＝年表那句抓到的字
const ELV_BIG = [
  [/^打倒(.+)的守門/, '$1那隻守門，我打完手抖了一整天。'], [/武鬥大會冠軍$/, '我拿過冠軍。獎盃後來拿去裝餅乾了。'], [/年度最佳搭檔/, '我跟你老闆拿過最佳搭檔。上台還踩到對方的腳。'],
  [/賽馬大會冠軍$/, '我跟我的馬拿過冠軍。牠比較想要紅蘿蔔。'], [/^孩子(.+)出生$/, '$1出生那天，我抱得手都僵了。'], [/^買下自己的房子$/, '我買房子那天，開門開了十幾次。'],
];
const ELV_WED = '我結婚那天，你老闆比我還緊張。';
const ELV_BAD = '我們以前也吵過架。……吵完還是一起吃飯。';
const ELV_RE = { just:'請再說一次他最後做的那件事。我想照著學。', big:'然後呢？快講，後來怎樣！', lazy:'老闆，你怎麼都沒說過。', timid:'原來你以前也帶過別人……那時候，你有人陪嗎？', cheery:'你藏這個故事藏好久……我還以為你只會算錢。', vain:'……你講到他的時候，聲音都不一樣耶。以後也會這樣講我嗎？' };
const ELV_BYE = ['明年再來。茶不要換喔。', '你都沒變耶。……我膝蓋變很多。', '照片要收好。我以後會忘記，你不會。'];
// §B8：走完人生故事的前代，帶來的東西和第一句話不一樣
const elvLw = (e, r) => !!(e && e.lw && e.lw.r === r && e.lw.s >= 6), elvGk = e => elvLw(e, '湯') ? 'soup' : e.goal;
const elvHi = e => elvLw(e, '單') ? '我先去看了一下椅子。……有人坐。' : elvLw(e, '龍') ? '等一下，我先跟貓打招呼。' : '';
const elvDuo = t => t[1] || t[0].replace(/你老闆/g, '你');

// ---------- 圖（外框兩格，furn 會自己描；草圖二） ----------
const ELV_F = {
  soup:() => furn('elv_soup', 14, 10, (s, r) => { r(1, 2, 12, 8, '#6a6474'); r(0, 1, 14, 2, '#8b8698'); r(2, 0, 10, 1, '#e8a04c'); s(4, 0, '#6aa84a'); s(8, 0, '#fff0c0'); r(2, 4, 1, 4, '#a8a4b4'); r(-1, 4, 1, 3, '#52465c'); r(14, 4, 1, 3, '#52465c'); }),
  basket:() => furn('elv_basket', 13, 7, (s, r) => { r(0, 2, 13, 5, '#bd6c4a'); r(0, 2, 13, 1, '#eaa56c'); for (let x = 2; x < 13; x += 3) r(x, 4, 1, 3, '#763b36'); r(1, -1, 3, 3, '#e8762c'); s(2, -2, '#6aa84a'); r(5, -2, 4, 4, '#6aa84a'); r(6, -2, 2, 1, '#9ccf6a'); r(10, -1, 3, 3, '#f4eee0'); s(11, -2, '#6aa84a'); }),
  bottle:() => furn('elv_bottle', 6, 12, (s, r) => { r(2, 0, 2, 1, '#c8a878'); r(2, 1, 2, 3, '#4a7a5a'); r(0, 4, 6, 8, '#4a7a5a'); r(1, 5, 1, 5, '#8fc48a'); r(1, 7, 5, 3, '#f4eee0'); r(3, 8, 1, 1, '#e84537'); }),
  cup0:() => furn('elv_cup0', 6, 5, (s, r) => { r(0, 0, 6, 5, '#6eaadc'); r(1, 0, 4, 1, '#52607c'); r(1, 2, 1, 2, '#cce2f4'); }),
  plant:() => furn('elv_plant', 8, 12, (s, r) => { r(1, 7, 6, 5, '#bd6c4a'); r(0, 7, 8, 2, '#eaa56c'); r(3, 3, 2, 4, '#3f7a3a'); r(0, 2, 3, 3, '#6aa84a'); r(5, 1, 3, 3, '#6aa84a'); r(2, -1, 3, 3, '#9ccf6a'); s(3, 0, '#e84537'); s(6, 2, '#e84537'); }),
  box:() => furn('elv_box', 12, 8, (s, r) => { r(0, 2, 12, 6, '#eaa56c'); r(0, 2, 12, 1, '#f7c282'); r(5, 0, 2, 8, '#a0282c'); r(0, 4, 12, 1, '#a0282c'); r(4, 0, 4, 1, '#e84537'); }),
  scroll:() => furn('elv_scroll', 12, 7, (s, r) => { r(1, 1, 10, 5, '#fff6e8'); r(0, 0, 2, 7, '#bd6c4a'); r(10, 0, 2, 7, '#bd6c4a'); r(3, 2, 6, 1, '#8b9bb4'); r(3, 4, 4, 1, '#8b9bb4'); s(8, 4, '#e84537'); }),
  pie:() => furn('elv_pie', 14, 7, (s, r) => { r(1, 1, 12, 4, '#eaa56c'); r(2, 0, 10, 1, '#f7c282'); r(0, 4, 14, 2, '#c0cbdc'); r(2, 6, 10, 1, '#8b9bb4'); [3, 6, 9].forEach(x => r(x, 2, 2, 1, '#a0282c')); }),
  tea:() => furn('elv_tea', 5, 4, (s, r) => { r(0, 0, 5, 4, '#f4eee0'); r(0, 0, 5, 1, '#b06a2c'); s(5, 1, '#f4eee0'); s(5, 2, '#f4eee0'); }),
  pot:() => furn('elv_pot', 9, 7, (s, r) => { r(1, 1, 7, 6, '#6eaadc'); r(2, 0, 5, 1, '#8cc8ec'); r(4, -1, 1, 1, '#f7c94a'); r(8, 2, 1, 2, '#6eaadc'); r(9, 1, 1, 2, '#6eaadc'); r(0, 2, 1, 3, '#52607c'); r(2, 3, 1, 2, '#cce2f4'); }),
  tab:() => furn('elv_tab', 76, 8, (s, r) => { r(0, 0, 76, 2, '#bd6c4a'); r(0, 0, 76, 1, '#eaa56c'); r(1, 2, 74, 1, '#763b36'); r(3, 3, 2, 5, '#763b36'); r(71, 3, 2, 5, '#763b36'); r(5, 5, 66, 1, '#763b36'); }),
  cane:() => furn('elv_cane', 2, 11, (s, r) => { r(0, 0, 2, 1, '#eaa56c'); r(0, 1, 1, 10, '#bd6c4a'); s(1, 1, '#bd6c4a'); }),
};
// 前代本人：不換頭像、不換身形（12/13 選丙），第 1 年圍巾、第 2 年拐杖、第 3 年起披肩
function elvE(e, y, x, yb, now, opt = {}){ const n = Math.min(3, y); lfeSp(e, x, yb, now, opt); x = Math.round(x); yb = Math.round(yb);
  if (n >= 3) { pR(x - 5, yb - 5, 10, 3, '#7a5aa8'); pR(x - 5, yb - 5, 10, 1, '#a58ad0'); pR(x - 1, yb - 4, 2, 1, '#f7c94a'); }
  else if (n >= 1) { pR(x - 5, yb - 5, 10, 2, '#c0563f'); pR(x - 3, yb - 3, 2, 2, '#c0563f'); pR(x - 3, yb - 1, 2, 1, '#f7c282'); }
  if (n >= 2 && !opt.sit) FD(ELV_F.cane(), opt.left ? x - 11 : x + 8, yb + 1); }

// ---------- 退休那天：抄一份往事、拍第一張照片（換代時你和他之間的事原本會不見） ----------
const elvWall = e => (S.wall || []).find(x => 'elder' + x.gen === e.id);
const elvGen = e => +String(e.id).replace('elder', '');
function elvPack(old, e){ e.ev0 = S.day; if (old.lw && old.lw.r) e.lw = { r:old.lw.r, s:old.lw.s, ch:old.lw.ch };   // §B8
   e.call = typeof callYou === 'function' ? callYou(old) : '老闆'; e.mk = old.kills || 0; e.elvL = 0; if (old.farZ != null && old.farT - (old.born || 0) <= 1) e.farZ = old.farZ;
  e.kp = (old.keep || []).filter(k => k.s > 0 && ELV_KEEP[k.k]).map(k => ({ k:k.k, d:k.d })); e.kbad = (old.keep || []).some(k => k.s < 0) ? 1 : 0;
  e.big = (old.log || []).filter(x => x.t && (ELV_BIG.some(b => b[0].test(x.t)) || (old.wedMe && /^和(.+)結婚$/.test(x.t)))).map(x => ({ d:x.d, t:x.t })).slice(-20); }
{ const n0 = nextGen; nextGen = function(i){ const old = H(), c = S.cands && S.cands[i], kid = !!(c && c.kid), r = n0.apply(this, arguments);
  try { const e = old && old.act === 'retired' && npc('elder' + old.gen); if (e) { elvPack(old, e); if (kid) e.kidG = S.gen; elvShot(old, 0, null, `${old.name}退休那天`, elvGen(e), old.name); if (typeof save === 'function') save(); } } catch (er) { console.error(er); } return r; }; }
{ const w0 = LFED.wed.start; LFED.wed.start = function(L, h){ if (h && lfeMe()) h.wedMe = 1; return w0 && w0.apply(this, arguments); }; }   // 婚禮你在場才會說「你比我還緊張」
{ const R = LFED.retire, d0 = R.dur, w0 = R.draw; R.dur = L => d0(L) + (lfeMe() ? 4300 : 0);   // 退休道別最後：在門口拍第一張
  R.draw = function(L, el, now, h){ w0.call(this, L, el, now, h); const a = d0(L); if (el < a || !lfeMe()) return; if (el < a + 2700) lfeSay(L.X - 6, L.Y - 44, SIX('走之前，拍一張吧。……我會站好。', '拍一張。……不准把我拍得很老。', '老闆！！拍一張！！我要笑最大的！！', '……拍一張吧。這次，我睜著眼睛。', '可、可以拍一張嗎……我怕我會忘記……', '拍一張！我數三，一起笑！'), h); elvFlash(el - a - 2800); }; }
const elvFlash = t => { if (t < 0 || t > 700) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - t / 700; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); };

// ---------- 合照：另外畫一張事務所門口（不是截當時的畫面，位置每年一樣；他人在外面也拍得出來） ----------
let ELV_POSE = null;
const elvNoTag = () => !!ELV_POSE || !!(LFE && LFE.k === 'elder');   // 門口站著人時，事務所門牌先收起來（map.js）
function elvPose(P, X, Y, now){ const y = Y + 3, me = bossP(), o = { expr:'happy' };
  if (!P.h) { if (P.y >= 3) { FD(MEAL_FS.mstool(), X - 16, y + 1); elvE(P.e, P.y, X - 10, y - 2, now, o); } else if (P.y) elvE(P.e, P.y, X - 9, y, now, o); else lfeSp(P.e, X - 9, y, now, o); lfeSp(me, X + 9, y, now, { left:true, expr:'happy' }); return; }
  lfeSp(P.h, X, y, now, o);
  if (P.y >= 3) { FD(MEAL_FS.mstool(), X - 25, y + 1); elvE(P.e, P.y, X - 19, y - 2, now, o); } else elvE(P.e, P.y, X - 19, y, now, o);
  lfeSp(me, X + 19, y, now, { left:true, expr:'happy' }); }
function elvPic(e, y, h){ const keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; keep.getContext('2d').drawImage(cv, 0, 0);
  const c0 = { x:cam.x, y:cam.y, z:cam.z }, a0 = H().alpha, vt = V.vt, pos = new Map(), hits = vilHits.slice(), L0 = LFE, scr = HERO_SCR; let url = null;
  try { const tr = L0 && L0.k === 'elder' && (L0.B || []).some(b => b.tr), X = tr ? VBG.tree.X : VD.office, W0 = tr ? vbY('tree') : V_WALK, z = Math.min(cv.width / 94, cv.height / 53), now = performance.now(); vilPos.forEach((p, id) => { pos.set(id, { ...p }); p.x = 1e6; });
    H().alpha = 0; LFE = null; ELV_POSE = { e, y, h }; cam.x = X; cam.y = W0 - 15; cam.z = 2.18; ctx.save(); ctx.setTransform(z, 0, 0, z, -(X - 47) * z, -(W0 - 42) * z); ctx.imageSmoothingEnabled = false;
    try { drawVillage(now); elvPose(ELV_POSE, X, W0, now); } finally { ctx.restore(); }
    const o = document.createElement('canvas'); o.width = 360; o.height = 203; const g = o.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, 94 * z, 53 * z, 0, 0, 360, 203); url = o.toDataURL('image/jpeg', .82); }
  catch (er) { console.error(er); }
  finally { ELV_POSE = null; LFE = L0; H().alpha = a0; V.vt = vt; Object.assign(cam, c0); HERO_SCR = scr; vilPos.forEach((p, id) => { const q = pos.get(id); if (q) Object.assign(p, q); else vilPos.delete(id); }); vilHits.length = 0; vilHits.push(...hits);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(keep, 0, 0); ctx.restore(); }
  return url; }
// 直接放進相簿：不走「每月一張」（會被那個月別張擠掉）。g＝前代那一代、g2＝現在的勇者那一代，兩邊都看得到同一張；kp＝太滿時不先丟
function elvShot(e, y, h, t, g, nm){ const img = elvPic(e, y, h); if (!img) return null; const p = { g, d:S.day, t, img, nm, z:'村子', sc:9, kp:1 }; if (y) { p.y = y; p.g2 = S.gen; } albLoad().push(p); albSave(); return p; }

// ---------- 講哪一件往事：你和他的事 → 人生大事 → 一定有的數字；講過的明年不再講 ----------
function elvTale(e, duo){ const w = elvWall(e) || {}, T = e.told = e.told || [], L = [];
  (e.kp || []).forEach(k => L.push({ id:'k' + k.k, d:k.d, t:ELV_KEEP[k.k], kk:k.k }));
  const big = (e.big || (w.log || []).map(x => ({ d:x.d, t:x.t }))); big.forEach(x => { const b = ELV_BIG.find(q => q[0].test(x.t)); if (b) { const m = x.t.match(b[0]); L.push({ id:'b' + b[0].source, d:x.d, t:[b[1].replace('$1', m[1] || '')], src:x.t }); } else if (e.big && /結婚$/.test(x.t)) L.push({ id:'wed', d:x.d, t:[ELV_WED], src:x.t }); });
  if (!L.length && e.kbad) L.push({ id:'bad', t:[ELV_BAD, ELV_BAD] });
  const yrs = Math.max(1, Math.round(((w.to || 0) - (w.from || 0)) / 12)), kl = e.mk || w.kills || 0;
  if (kl) L.push({ id:'n1', t:[`我跟了你老闆 ${yrs} 年，打了 ${fmt(kl)} 隻怪。沒有一隻有說謝謝。`] });
  if (e.farZ != null && ZONES[e.farZ + 1]) L.push({ id:'n2', t:[`我最遠只走到${ZONES[e.farZ].n}。再過去的，你幫我看。`] });
  L.push({ id:'n3', t:[`我跟了你老闆 ${yrs} 年。一下子就過了。`] });
  L.push({ id:'n4', t:['想不起來了。……反正都是好事。'] });
  const x = L.find(q => !T.includes(q.id)) || L[L.length - 1]; return { id:x.id, t:duo ? elvDuo(x.t) : x.t[0], pic:elvOldPic(e, x) }; }
// 相簿裡有那件事的照片才拿出來（同一個月、寫的是同一件事）
function elvOldPic(e, x){ if (x.d == null) return null; const rx = x.kk === 'dying' ? /倒下|重傷|救/ : x.id === 'wed' ? /結婚|婚禮/ : /守門/.test(x.src || '') ? /守門/ : /武鬥/.test(x.src || '') ? /武鬥/ : /賽馬/.test(x.src || '') ? /賽馬/ : /搭檔/.test(x.src || '') ? /搭檔/ : /出生/.test(x.src || '') ? /孩子|出生/ : null;
  const p = rx && albLoad().find(q => q.g === elvGen(e) && q.d === x.d && q.img && !q.kp && rx.test(q.t || '')); return p ? p.img : null; }

// ---------- 每個月看一次：這個月輪到誰 ----------
const elvBad = h => !h || ['dead', 'retired', 'left', 'dying'].includes(h.act);
const elvT0 = e => { if (e.ev0 != null) return e.ev0; const w = elvWall(e); return w && w.to != null ? w.to : S.day; };   // 舊存檔：用歷代牆上他退休的那個月
const elvFar = h => { if (h.farT == null) h.farT = S.day; h.farZ = Math.max(h.farZ || 0, h.zone || 0); };   // 他自己最遠走到哪一區（事務所開到哪是代代累積的，不能拿來當他的）
function elvMonth(h){ if (S.elvG && S.elvG.d !== S.day) S.elvG = null;
  const E = S.npcs.filter(n => n.role === 'elder');
  if (h && h.zone != null) elvFar(h);
  E.forEach(e => { const n = S.day - elvT0(e), y = Math.floor(n / 12); if (e.elvL == null) { e.elvL = Math.max(0, Math.floor((n - 1) / 12)); if (!e.alive && S.day - (e.diedAt ?? -99) > 13) e.cup = 1; }   // 舊存檔：從下一次滿一年開始；過世很久的不補
    if (y > e.elvL) { e.elvL = y; if (!e.alive) { if (!e.cup) e.cupDue = 1; } else if (S.elv && S.elv.id === e.id) S.elv.y = y; else e.elvY = y; }   // 滿一年那個月剛好漏看，下個月照補
    if (!e.alive || e.ill || (offline && S.elv)) e.elvY = 0; });   // 離線再久也只補一次
  const Q = S.elv; if (Q) { const e = npc(Q.id);
    if (!e || (Q.k === 'cup' ? e.cup : !e.alive || e.ill)) S.elv = null;
    else if (offline) Q.off = 1;
    else if (Q.off) { Q.off = 0; Q.d = S.day; }   // 你不在的時候輪到的：回來再等一個月，只補一次
    else if (Q.d < S.day) { S.elv = null; if (Q.k === 'mail') { const g = ELV_GIFT[elvGk(e)]; e.lastVis = S.day; ev('good', '前代來信', `${e.name}從後山寄來${(g && ELV_GN[g[0]]) || '一封信'}：「路太遠，今年用寄的。」`); } else if (Q.k !== 'cup') ev('', '前代', `${e.name}來過事務所，你剛好在忙，他說明年再來`); else e.cup = 1; } }
  if (S.elv) return;
  const a = E.filter(e => e.alive && !e.ill && e.elvY).sort((x, y) => elvGen(x) - elvGen(y))[0], c = !a && E.find(e => !e.alive && e.cupDue && !e.cup && S.day - (e.diedAt ?? -9) >= 1);
  if (a) { S.elv = { id:a.id, y:a.elvY, k:a.far ? 'mail' : 'vis', d:S.day, off:offline ? 1 : 0 }; a.elvY = 0; }   // 一個月只來一位，另一位排下個月
  else if (c) { c.cupDue = 0; S.elv = { id:c.id, y:0, k:'cup', d:S.day, off:offline ? 1 : 0 }; } }
{ const t0 = elderTick; elderTick = function(h){ const r = t0.apply(this, arguments); try { elvMonth(h); } catch (e) { console.error(e); } return r; }; }

// ---------- 開演 ----------
const elvBusy = () => LFE || bagFxOn() || (typeof TA !== 'undefined' && TA) || (typeof hmOn === 'function' && hmOn()) || (typeof GWIN !== 'undefined' && GWIN) || famGrief(H()) /* 家裡來信出事、媽媽剛過世那段時間先不來 */ || H().hw /* 合成一版 12/22：性格動作、受重傷後的回憶、守門倒下的畫面、受傷走回村子的路上，都等演完 */ || lfeBusy() || !lfeRun() || isAsleep() || !lfeMe() || S.lfeA || lfeDue() || (typeof WR !== 'undefined' && WR) || (typeof V !== 'undefined' && V.look);
const elvOff = (e, h) => (h.mission && (h.mission.comp === e.id || (h.mission.comp && h.mission.comp.id === e.id))) || (e.sick || 0) > dk();   // 他正陪勇者出任務、或在養傷：先等
function elvPend(){ const Q = S && S.elv, h = S && H(); if (!Q || offline || elvBad(h)) return; if (famGrief(h)) Q.off = 1;   /* 被家裡的事擋到換月：下個月補來一次，不算你漏掉 */ if (elvBusy()) return; const e = npc(Q.id); if (!e) { S.elv = null; return; }
  if (Q.k !== 'cup' && (!e.alive || e.ill)) { S.elv = null; return; } if (Q.k === 'vis' && elvOff(e, h)) return;
  const hr = hourOf(); if (hr < 7 || hr >= 19) return;
  const here = lfeCanShow(h); if (here) return elvGo(Q, e, h, 1);
  if (!monEnd()) return; const T = h.target, big = h.fighting && T && (T.gate || T.elite), vil = heroMapRaw(h) === 'vil';   // 打守門、精英怪時不打斷
  const away = h.act === 'bed' || (!vil && (h.act !== 'hunt' || h.fighting || T));   // 正要走回村子的不算（等他到了三個人一起）
  if (hr >= 14 && away && !big && !bsBack()) return;   /* §D4-2d：你在床邊陪他，先走回事務所 */ if (hr >= 14 && away && !big) return elvGo(Q, e, h, 0);
  if (hr >= 17 && vil && V.inside && !h.fighting) elvGo(Q, e, h, 0, 1); }   // 人在村子，可是這個月都沒空出來
function elvGo(Q, e, h, here, near){ const k = Q.k === 'vis' && !here ? 'duo' : Q.k, G = ELV_GIFT[elvGk(e)] || ELV_GIFT.seiko, n = clamp(Q.y, 1, 3), call = e.call || '老闆';
  const leg0 = legTxt(h), it = { k:'elder', id:e.id, m:k, y:Q.y, here, g:G[0], call }; lfeStart(it, 0); if (!LFE || LFE.k !== 'elder') return; const L = LFE; L.leg0 = leg0; L.h = here ? h : null; L.b = 0; L.bt = 0; L.lines0 = [];
  const B = L.B = [], add = (s, ms, o = {}) => B.push({ s, ms, ...o });
  if (k === 'vis' || k === 'duo') { const T = L.T = elvTale(e, k === 'duo'), pu = here && h.master === e.name, kd = here && e.kidG === S.gen;
    if (k === 'vis') { add('walk', 3400); add('hi', 2600, { w:'e', t:elvHi(e) || `${call}，我來坐坐。` }); add('join', 2400); }
    add('gift', 4200, { w:'e', t:(k === 'duo' ? elvHi(e) || `${call}，我來坐坐。` : '') || G[n], veil:1 }); if (k === 'duo') { add('gift', 4200, { w:'e', t:G[n] }); add('sit', 4200, { w:'e', t:near ? `${h.name}在忙啊。沒關係，我們先喝。` : `${h.name}又不在啊。跟我以前一樣。` }); } else add('sit', 2600);
    add('tale', 4800, { w:'e', t:T.t }); if (T.pic) add('pic', 3600);
    if (k === 'vis') { add('re', 3800, { w:'h', t:pu ? '師父，這個你講過三次了。' : kd ? `${e.sex === 'f' ? '媽' : '爸'}，你在家都沒講過這個。` : v6(ELV_RE, h) || ELV_RE.just }); add('pose', 2000, { veil:1 }); }
    add('photo', 4200, { shot:1 }); if (k === 'vis') { add('bye', 3600, { w:'e', t:ELV_BYE[n - 1] }); add('leave', 3200); } else add('last', 3800, { w:'e', t:ELV_BYE[n - 1] }); }
  else if (k === 'mail') { add('mail', 3000, { veil:1 }); add('mail', 5200, { w:'g', t:`${e.name}的信：路太遠，今年用寄的。` }); }
  else { add('cup', 3200, { veil:1 }); add('cup', 4600, { w:here ? 'h' : 'm', t:here ? '這杯是他的。' : '這杯是你的。' }); add('cup', 2600); }
  if (typeof vbElv === 'function') vbElv(L);   // §村-1 有大樹、沒下雨：喝完茶走到樹下講、在樹前合照
  const lp = k === 'cup' && albLoad().filter(p => p.kp && p.g === elvGen(e)).pop(); if (lp) L.im = elvImg(lp.img); if (L.T && L.T.pic) L.im = elvImg(L.T.pic); }
const elvImg = src => { const i = new Image(); i.src = src; return i; };
// 結果只寫一次：照片、心情、書櫃上的小東西、紀錄。演完或跳過都走這裡
function elvDone(L){ if (L.done) return; L.done = 1; const e = L.P, h = H(), k = L.it.m, g = ELV_GN[L.it.g]; if (!e) { S.elv = null; return; }
  if (k === 'cup') { e.cup = 1; S.elv = null; ev('', '前代', `${L.h ? `你和${h.name}` : '你'}喝茶的時候，替${e.name}多倒了一杯`); return; }
  if (k === 'vis' || k === 'duo') { elvSnap(L); phVis(e, L.it.y); /* §I2-9：演完才記 */ } if (g) S.elvG = { k:L.it.g, d:S.day }; if (L.T) e.told.push(L.T.id); e.lastVis = S.day; S.elv = null; adj('mood', 3);
  if (k === 'mail') ev('good', '前代來信', `${e.name}從後山寄來${g || '一封信'}：「路太遠，今年用寄的。」`);
  else ev('good', '前代', `${e.name}回來坐坐${g ? `，帶了${g}` : '，討了一杯茶喝'}。他說：「${L.T.t}」你們拍了一張合照`);
  if (typeof save === 'function') save(); }
function elvSnap(L){ if (L.shot) return; L.shot = 1; { const A = albLoad(), i = A.findIndex(p => p.kp && p.y === L.it.y && p.g === elvGen(L.P)); if (i >= 0) A.splice(i, 1); }   // 上次拍完還沒演完就關掉：重演時換掉那張，不會有兩張
  const p = elvShot(L.P, L.it.y, L.h, `${L.P.name}回來坐坐，第 ${L.it.y} 年`, elvGen(L.P), L.P.name); if (p) L.ph = elvImg(p.img); }
// 一段一段往前（lifev.js lfeTick 每次都會問 dur，時間停住時不會走到這裡）
function elvStep(L){ while (L.b < L.B.length && L.c - L.bt >= L.B[L.b].ms) { L.bt += L.B[L.b].ms; L.b++; } const b = L.B[L.b]; if (b && b.shot) elvSnap(L); if (!b) elvDone(L); return !!b; }
LFED.elder = { x:() => VD.office, leg:L => !L.it.here ? L.leg0 : L.it.m === 'cup' ? '在事務所喝茶' : L.it.m === 'mail' ? '在事務所拆包裹' : L.B && L.B[L.b] && L.B[L.b].tr ? `和${L.P.name}坐在大樹下` : `和${L.P ? L.P.name : '前代'}喝茶`, ids:() => S.npcs.filter(n => n.role === 'fan' && n.alive).map(n => n.id),
  dur:L => elvStep(L) ? 1e12 : 0, start:L => { L.endX = L.X + 4; }, draw:(L, el, now, h) => elvOut(L, now, h) };
LFE_ME.elder = () => LFE && LFE.B && LFE.B[LFE.b] && LFE.B[LFE.b].tr ? '在大樹下陪前代坐坐' : '在事務所喝茶';
// 收尾：他本來就不在村子（兩個人喝茶那種）時，不能把他搬到事務所門口
{ const e0 = lfeEnd; lfeEnd = function(){ const L = LFE; if (!L || L.k !== 'elder') return e0.apply(this, arguments);
  if (L.b >= L.B.length) elvDone(L); if (L.it.here) return e0.apply(this, arguments);
  const h = H(); LFE = null; S.lfeA = 0; L.hide.forEach((x, id) => { const p = vilPos.get(id); if (p) p.x = x; }); if (h) h.alpha = heroHidden(h) ? L.a0 : 1; cam.snap = 1; (L.lines || []).forEach(t => bubble(t)); }; }
setInterval(() => { try { if (S) elvPend(); } catch (e) { console.error(e); } }, 600);

// ---------- 畫：門口（村子座標） ----------
const elvB = L => L.B[L.b] || L.B[L.B.length - 1], elvEl = L => Math.max(0, L.c - L.bt);
const elvOutS = s => ['walk', 'hi', 'join', 'pose', 'bye', 'leave'].includes(s);
function elvOut(L, now, h){ const b = elvB(L), s = b.s, el = elvEl(L), X = L.X, Y = L.Y + 3, e = L.P, y = L.it.y, me = bossP(); if (b.tr && vbElvOut(L, b, el, now)) return; if (!elvOutS(s) && s !== 'photo') return;
  const gf = (x, yb) => { if (ELV_GN[L.it.g]) FD(ELV_F[L.it.g](), x, yb); };
  if (s === 'walk') { const w = lfeW(el, 0, 3200, X - 84, X - 14); elvE(e, y, w.x, Y, now, { moving:w.mv }); gf(Math.round(w.x) + 4, Y + 1); }
  if (s === 'hi' || s === 'join') { const j = s === 'join', w = lfeW(el, 0, 2000, X + 84, X + 30); elvE(e, y, X - 14, Y, now, { expr:'happy' }); gf(X - 10, Y + 1);
    ctx.save(); ctx.globalAlpha = j ? 1 : lfeFade(el, 0, 500); lfeSp(me, X + 12, Y, now, { left:true, expr:'happy' }); ctx.restore(); if (j) lfeSp(L.h, w.x, Y, now, { left:true, moving:w.mv, expr:'happy' }); }
  if (s === 'pose' || s === 'photo') elvPose({ e, y, h:L.h }, X, L.Y, now);
  if (s === 'bye' || s === 'leave') { const w = s === 'leave' ? lfeW(el, 0, 3200, X - 19, X - 89) : { x:X - 19, mv:false }; elvE(e, y, w.x, Y, now, { moving:w.mv, left:s === 'leave', expr:'happy' }); lfeSp(L.h, X + 4, Y, now, { left:true, expr:'happy' }); lfeSp(me, X + 22, Y, now, { left:true, expr:'happy' }); }
  L.sx = { e:s === 'bye' ? X - 19 : X - 14 }; L.tr = ctx.getTransform(); L.ty = Y - 20; }

// ---------- 畫：事務所裡面（整個畫面，跟他在屋裡一樣的大小；接在 drawPip 後面，他人在野外時也畫得出來） ----------
function elvShelf(g){ const G = S.elvG; if (!G || G.d !== S.day || !ELV_F[G.k]) return; const c = ELV_F[G.k](); g.drawImage(c, 87 - Math.round(c.width / 2), 18 - c.height); }   // 書櫃上那樣小東西，放到月底
{ const o0 = PIP_DRAW.office; PIP_DRAW.office = function(h, now, c){ o0(h, now, c); elvShelf(ctx); }; }
const elvSteam = (x, y, now) => { ctx.save(); ctx.globalAlpha *= .8; const k = Math.floor(now / 300) % 4; pR(x, y - 6 - k, 1, 2, '#fff'); pR(x + 2, y - 9 - (k + 2) % 4, 1, 2, '#fff'); ctx.restore(); };
function elvRoom(L, now){ const b = elvB(L), s = b.s, el = elvEl(L), m = L.it.m, e = L.P, y = L.it.y, me = bossP(), T = 45, sit = !['gift', 'mail'].includes(s), G = ELV_GN[L.it.g] || m === 'mail' ? L.it.g : '';
  RM('my_office', 0, 54); if (sit && G && m !== 'cup') { const c = ELV_F[G](); ctx.drawImage(c, 87 - Math.round(c.width / 2), 18 - c.height); }
  const bob = Math.floor(now / 500) % 2 && s === 're' ? 1 : 0, talk = b.w === 'e' ? 'happy' : 'normal', hx = m === 'cup' ? 50 : 50;
  if (sit) [27, 50, 74].forEach((x, i) => { if ((i === 0 && m === 'cup') || (i === 1 && !L.h)) return; FD(MEAL_FS.mstool(), x - 6, 50); });
  const f = (w, o) => ({ expr:s === 're' ? 'happy' : b.w === w ? talk : m === 'cup' ? 'sad' : 'normal', ...o });
  if (m === 'vis' || m === 'duo') elvE(e, y, 27, 43 + bob, now, f('e', { sit:1, expr:'happy' }));
  if (L.h) lfeSp(L.h, hx, 43 + bob, now, f('h', { left:m !== 'cup' && !['re'].includes(s) }));
  lfeSp(me, 74, 43 + bob, now, f('m', { left:true }));
  FD(ELV_F.tab(), 12, 53);
  if (!sit) { const n = G || 'cup0'; if (s === 'gift' || s === 'mail') { const c = ELV_F[m === 'mail' ? 'box' : n](), k = s === 'gift' && L.b === L.B.findIndex(q => q.s === 'gift') ? lfeFade(el, 0, 500) : 1; ctx.drawImage(c, 38 - Math.round(c.width / 2), T + 2 - c.height - Math.round((1 - k) * 6)); } }
  else { if (m !== 'cup' || !L.im) FD(ELV_F.pot(), 34, T); [[15, 1], [L.h ? 58 : 0, !!L.h], [81, 1]].forEach(([x, ok]) => { if (ok) { FD(ELV_F.tea(), x, T); elvSteam(x + 1, T - 3, now + x * 40); } }); }
  if (m === 'cup' && L.im && L.im.complete && L.im.naturalWidth) { pR(21, 30, 21, 15, LFE_OUT); pR(23, 32, 17, 11, '#fff6e8'); ctx.drawImage(L.im, 24, 33, 15, 9); }   // 最後一張合照立在他那杯茶後面
  L.rx = { e:27, h:50, m:74, g:38 }; }
function elvBig(im, y0, w, cap){ const x = Math.round((360 - w) / 2), hh = Math.round(w * 203 / 360); ctx.fillStyle = LFE_OUT; ctx.fillRect(x - 10, y0 - 10, w + 20, hh + (cap ? 46 : 20)); ctx.fillStyle = '#fff6e8'; ctx.fillRect(x - 6, y0 - 6, w + 12, hh + (cap ? 38 : 12));
  if (im && im.complete && im.naturalWidth) ctx.drawImage(im, x, y0, w, hh); if (cap) { ctx.fillStyle = LFE_OUT; ctx.font = '14px GenSen, Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(cap, 180, y0 + hh + 21); ctx.textAlign = 'left'; } }
let ELV_SK = null;   // 右上「跳過」的位置（360 寬的畫面座標）
function elvTop(now){ ELV_SK = null; const L = LFE; if (!L || L.k !== 'elder' || !L.B || offline) return; const b = elvB(L), el = elvEl(L), d = cv.width / 360, { top:t0, bot } = houseBox();
  ctx.save(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; const say = (x, y) => { if (b.t) drawBubble(b.t, x, y, b.w === 'e' ? L.P : b.w === 'h' ? L.h : b.w === 'm' ? bossP() : null); };
  const inn = !b.tr && !elvOutS(b.s) && !(b.s === 'photo' && L.it.here && L.it.m === 'vis');
  if (inn) { const k = Math.max(2, Math.min(3.6, (bot - t0) / 54)), top = Math.round(Math.max(t0, (t0 + bot - 54 * k) / 2)), x0 = Math.round(180 - 50 * k);
    ctx.fillStyle = '#ecdebe'; ctx.fillRect(0, 0, 360, top + 1); ctx.fillStyle = '#bd6c4a'; ctx.fillRect(0, top + 1, 360, SH);
    if (x0 > 0) { ctx.fillStyle = '#ecdebe'; ctx.fillRect(0, 0, 360, top + 44 * k); }
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, 100 * k, 54 * k); ctx.clip(); ctx.translate(x0, top); ctx.scale(k, k); elvRoom(L, now); ctx.restore();
    if (b.s === 'pic') elvBig(L.im, Math.max(t0 + 14, top - 40), 190); else if (b.s !== 'photo') say(x0 + L.rx[b.w || 'e'] * k, top + 25 * k); }
  else if (b.tr && b.s === 'pic') elvBig(L.im, t0 + 34, 190);
  else if (b.t && L.tr) say((L.tr.a * (L.sx[b.w] || L.sx.e) + L.tr.e) / d, (L.tr.d * L.ty + L.tr.f) / d);
  if (b.s === 'photo') { if (el > 500) elvBig(L.ph, Math.round((t0 + bot) / 2 - 90), 250, `${L.P.name}回來坐坐，第 ${L.it.y} 年`); if (el < 900) { ctx.globalAlpha = 1 - el / 900; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 360, SH); ctx.globalAlpha = 1; } }
  if (b.veil && el < 450) { ctx.globalAlpha = 1 - el / 450; ctx.fillStyle = '#0c0a14'; ctx.fillRect(0, 0, 360, SH); ctx.globalAlpha = 1; }
  { const nx = L.B[L.b + 1]; if (nx && nx.veil && b.ms - el < 350) { ctx.globalAlpha = 1 - (b.ms - el) / 350; ctx.fillStyle = '#0c0a14'; ctx.fillRect(0, 0, 360, SH); ctx.globalAlpha = 1; } }
  { const x = 300, y = t0 + 6, w = 52, hh = 24; ELV_SK = { x, y, w, h:hh }; ctx.fillStyle = LFE_OUT; ctx.fillRect(x, y, w, hh); ctx.fillStyle = '#fff'; ctx.fillRect(x + 2.6, y + 2.6, w - 5.2, hh - 5.2); ctx.fillStyle = LFE_OUT; ctx.font = '13px GenSen, Cubic11, sans-serif'; ctx.fillText('跳過', x + 13, y + 17); }
  ctx.restore(); }
{ const p0 = drawPip; drawPip = function(now){ p0(now); try { elvTop(now); } catch (e) { if (!scnErr++) console.error(e); } }; }
// 點畫面＝下一段；點「跳過」＝整段跳過（照片、紀錄照樣有）。那一下不能再點到地圖上的東西
let ELV_EAT = 0;
function elvTap(px, py){ const L = LFE; if (!L || L.k !== 'elder' || !L.B || !lfeRun()) return false; const K = ELV_SK;
  if (K && px >= K.x - 6 && px <= K.x + K.w + 6 && py >= K.y - 6 && py <= K.y + K.h + 6) { L.b = L.B.length; elvDone(L); if (typeof FL_SKT !== 'undefined') FL_SKT = performance.now(); lfeEnd(1); return true; }
  if (elvEl(L) < 350) return true; const b = L.B[L.b]; if (b) L.c = L.bt + b.ms; return true; }
cv.addEventListener('pointerdown', e => { ELV_EAT = 0; const r = cv.getBoundingClientRect(); if (!elvTap((e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.height * SH)) return; ELV_EAT = performance.now(); e.stopImmediatePropagation(); e.preventDefault(); }, true);
cv.addEventListener('click', e => { if (ELV_EAT) { ELV_EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
