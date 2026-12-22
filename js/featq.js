// §K0-1-3　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · featq.js：新功能不再卡住（方絢 12/22「照表改，欠的馬上全部補開」；事件順序表在專案資料夾 介紹卡隊伍_1222/）
//   開著遊戲照舊一週跳一張介紹卡（ui.js featTick）。那週結束還沒開到新東西（離線、被別的事擠掉），輪到的那一樣直接能用、標「新」，第一次打開那一頁才跳它的翻頁介紹，一次講一樣
'use strict';
// S.featNw：[直接開了、還沒介紹的]（數字＝FEAT 的號碼、'z:case' 這種＝森林那條）；S.featOff：這次離線直接開了幾樣（回來的小卡寫一行）；S.featHd：剛補開、剛離線回來的那週，不再跳一般的介紹卡；S.featQ：舊存檔補開過了
// 在哪一頁介紹（MB 的按鈕）；tlk 在他的互動選單
const FNW_AT = { cls:'me', rv:'fame', comp:'q', smx:'craft', bzx:'biz', otx:'sch', why:'hero', up:'craft' }, FNW_Z = { case:'q', camp:'hero', safe:'office', rv:'fame', mer:'biz' };
// 原本要帶你去按、沒有翻頁介紹的三樣
const FNW_PG = { craft:['素材夠了，可以請鐵匠打一件裝備。', '缺的木材、皮革，打造時會順便買。'], biz:['你也可以自己出門，去公會談案子。', '談回來的案子，要不要接由你決定。'], office:['事務所可以蓋房間，讓事務所變強。', '錢夠了就能蓋。'] };
const fnwL = () => (S && S.featNw) || [];
const fnwK = x => typeof x === 'string' ? FNW_Z[x.slice(2)] : (k => FNW_AT[k] || k)((FEAT.find(f => fid(f) === x) || { k:[''] }).k[0]);
const fnwAt = k => fnwL().some(x => fnwK(x) === k), fnwAny = () => fnwL().some(x => fnwK(x) !== 'tlk');   // 互動不在選單裡，不亮選單的「新」
const fnwTx = () => fnwAny() ? '選單有新東西' : '「互動」有新東西';

// 直接打開一樣
const fnwAdd = x => { (S.featNw = S.featNw || []).push(x); if (offline) S.featOff = (S.featOff || 0) + 1; };
function featQuiet(f){ const o = S.featOpen = S.featOpen || [], id = fid(f); if (o.includes(id)) return; o.push(id); if (f.k[0] === 'me' && !o.includes(10)) o.push(10);   /* 上課跟經紀人一起開 */ fnwAdd(id); }
function zgQuiet(k, D){ const Z = zg(), L = ZG_L[k]; Z.o[k] = 1; Z.last = D; if (L.go) L.go(); fnwAdd('z:' + k); }

// 舊存檔補開：照順序早該開的，一次全開（整局一次）。數字＝一直開著遊戲時大約哪一週會開（第 3 個月第 1 週＝8）；案件簿聽到傳聞就算
const FEAT_BY = { ware:8, craft:8, biz:8, fin:8, sch:8, ppl:8, office:8, shop:8, hero:9, equip:10, fame:11, care:12, otx:13, tlk:14, why:15, comp:16, smx:17, bzx:19, me:20, cls:21, up:36, rv:40, book:0, mem:48 };
function featFix(){ if (S.featQ) return 0; S.featQ = 1; featMig(); if (S.day < 2) return 0; const n0 = fnwL().length;
  [...T2_ORD.map(featRow), ...FEAT.filter(f => !T2_ORD.includes(f.k[0]) && !T2_SMALL.includes(f.k[0])), ...T2_SMALL.map(featRow)].forEach(f => { if (f && FEAT_BY[f.k[0]] < dk() && featCan(f, S.day)) featQuiet(f); });
  if (!S.dun || S.dun.o == null /* 坑洞還沒塌出來：森林那條先補 */ || dunMonOk()) for (let i = 0; i < 8; i++) { const k = zgNext(S.day - 1); if (!k) break; const Z = zg(); zgQuiet(k, (Z.last ?? Z.hut ?? Z.m1 + 1) + 1); }
  return fnwL().length - n0; }

// 換週那一刻（main.js）：p＝剛過完的那一週
function featWeek(p){ if (!S || !H()) return; const D = Math.floor(p / WK), w = p % WK; if (S.featNew ? featFix() : false) return; if (D < 2) return;   // 前兩個月照教學走
  const got = S.featWk === p && S.clinWk !== p && !(S.featDay === p && S.featAsk && !(S.featOpen || []).includes(S.featAsk));   // 這週開過新東西了（卡還沒看完就重新整理的不算；診所那張不算）
  const k = w === 3 && dunMonOk(D) /* 照剛過完的那個月算 */ ? zgNext(D) : null; if (k) { zgQuiet(k, D); return; } if (!S.featNew) return;   // 第二代起一般的功能本來就全開，只有森林那條要排   // 森林那條：月底還沒開到，一定往前一樣
  if (got || g5().arm === p) return;   // 這週比過腕力，不再加新東西
  const f = featNext(D); if (f) featQuiet(f); }

// ================= 第一次打開那一頁：跳它的介紹 =================
let FNW_IN = null;   // 這次打開的頁已經介紹過了（一次只講一樣；換頁或關掉再開才講下一樣）
function fnwTick(){ if (!S || !S.featNew && !fnwL().length || offline || OFFP || !H() || S.needPick) return;
  if (S.featNew && !S.featQ && performance.now() > 6000) { if (featFix()) { S.featHd = dk(); ev('good', '新功能', `${fnwTx()}，標「新」的就是`); menuBadge(); save(); } }
  const at = $('tmenu') ? 'tlk' : sheetT && sheetT !== 'menu' ? mbK : null; if (!at) { FNW_IN = null; return; } if (at === FNW_IN) return;
  if (S.otxCard && fnwL().includes(23)) S.featNw = fnwL().filter(x => x !== 23);   // 加班已經用別的卡介紹過
  const x = fnwL().find(y => fnwK(y) === at); if (x == null) { FNW_IN = at; return; }
  if (S.tut && S.tut.on && (S.tut.fk || S.tut.line)) return;   // 教學正在講話、黃框還在：講完再介紹
  if (S.q || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea')) return;   // 有小卡、問題先等
  FNW_IN = at; const z = typeof x === 'string' ? ZG_L[x.slice(2)] : null, f = z || FEAT.find(y => fid(y) === x), k = z ? '' : f.k[0], pg = z ? z.pg() : f.pg || FNW_PG[k]; if (at === 'tlk') closeTalkMenu();
  popMark(); flipCard(z ? (z.ic === '帳篷' ? zgTent() : IC(z.ic, 5)) : IC(f.ic || (MB[k] || MB[FEAT_GO[k]]).ic, 5), f.t, pg, () => { S.featNw = fnwL().filter(y => y !== x); if (k === 'otx') S.otxCard = 1; if (at === 'tlk') openTalkMenu(); menuBadge(); save(); }); }
setInterval(() => { try { fnwTick(); } catch (e) { console.error(e); } }, 150);
{ const o0 = openSheet; openSheet = function(){ const r = o0.apply(this, arguments); setTimeout(() => { try { fnwTick(); } catch (e) { console.error(e); } }, 0); return r; }; }   // 同一下還會開別的小卡的（例：裝備空格直接打造），等那張關掉再講
