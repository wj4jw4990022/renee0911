// §E3-倉　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gearware.js：裝備先進倉庫（方絢 12/31 一題一題定，討論 專案資料夾 `討論/打造裝備先進倉庫_討論_1231.md`，草圖 `草圖/草圖_打造裝備先進倉庫_第四版_1231.png`）
//   倉庫「裝備」頁：你打造的、打怪掉的、買的、送的、他換下來的都放這裡（S.gearBox；套裝件也放一起，原本的套裝櫃 S.setBox 併進來）
//   只有「給他穿」才會上身：他在村裡有空時演一段換上（LFED.gwear），在外面就等他回來；只能換、不能直接脫
//   金色以上和套裝件穿上那一刻綁定（it.bd＝[第幾代, 名字]）：只有他能穿，他離開時不管在身上還是倉庫都帶走；白綠藍紫不綁定，留給下一位
//   裝備上的記號：nw 新的還沒看過、hd 卡還沒給你看（不算數字、他不開口）、old 他換下來的、eq 等他換上、cy 他正拿回來（那一天）、rm 他提醒過了
'use strict';
// ---------- 兩格戒指：玩家選要換下哪一只（方絢 1/2「可以選我要換哪一個戒指嗎？」）----------　§E3-倉-2-1
//   在等他換的戒指記 it.eqS＝要換的那格（acc／acc2），跟 it.eq 一起放、一起拿掉；kp＝你親手換下來的那只，不催你換回去
const RG_S = ['acc', 'acc2'], rgWait = (h, sl, me) => h === H() && gqBox().find(x => x !== me && x.eq && x.eqS === sl) || null;   // 已經在等換這格的那只
const gqUnq = it => { delete it.eq; delete it.eqS; };
// 你沒排到、洗鍊也選好了的格子裡挑一格（空的先，再來比較弱的）；都不行回傳空的。他自己做的戒指、更新前就在等的戒指用
function rgFree(h, it){ const g = gearOf(h), L = RG_S.filter(s => !rgWait(h, s, it) && !(g[s] && g[s].wp)); return L.find(s => !g[s]) || L.sort((a, b) => smPw(h, b, it) - smPw(h, a, it))[0] || ''; }
const rgAsk = (h, it) => it.slot === 'acc' && !RG_S.some(s => !gearOf(h)[s] && !rgWait(h, s, it));   // 沒有空格可以直接戴：要問
function rgFix(h){ gqBox().forEach(it => { if (it.slot !== 'acc' || !it.eq || it.eqS) return; const s = rgFree(h, it); if (s) it.eqS = s; else gqUnq(it); }); }   // 更新前就在等的：先幫它定一格
// 標等待、或當場換好的那一刻，才取消同一格原本在等的那件
function gqUnqO(it, sl){ gqBox().forEach(x => { if (x !== it && x.eq && x.slot === it.slot && (it.slot !== 'acc' || x.eqS === sl)) gqUnq(x); }); }
const gqOnT = (h, sl) => RG_S.includes(sl) && gearOf(h).acc && gearOf(h).acc2 ? `身上（${fgSlN(h, sl)}）` : '身上';
const gqRdy = h => gqBox().filter(it => it.eq && !(gearOf(h)[slotFor(h, it)] || {}).wp);   // 現在換得了的（要換下的那件洗鍊還沒選新舊，就先等）
function rgPick(h, it, back){ const g = gearOf(h), p0 = Math.round(powerN(h) * 100);
  const row = sl => { const cur = g[sl], w = rgWait(h, sl, it), d = Math.round(smPw(h, sl, it) * 100) - p0, c = cur && ICOL[cur.c];
    const nt = [w && `原本在等換上${ICOL[w.c].n}${esc(itemName(h, w))}，點了就改換這件`, cur && typeof scrN === 'function' && scrN(cur) > 0 && (gqNow(h) ? '貼過卷軸' : '貼過卷軸，會跟著它回倉庫'), cur && cur.wp && '洗鍊還沒選新舊，點了先選'].filter(Boolean);
    return `<button class="rgc" data-rg="${sl}"><i${cur ? ` style="border-color:${c.c}"` : ''}>${cur ? gearImg(h, sl, cur, 36) : ''}</i><span><small>${sl === 'acc' ? '戒指一' : '戒指二'}</small><b>${cur ? `${esc(itemName(h, cur))} <em style="color:${c.tx}">${c.n}</em>` : '空的'}</b>${cur ? `<small>${itemTxt(h, cur)}</small>` : ''}${nt.map(t => `<small class="n">${t}</small>`).join('')}</span><u class="${d > 0 ? 'cg' : d < 0 ? 'cr' : ''}"><small>${cur ? '換掉它，戰力' : '戴上，戰力'}</small>${d ? (d > 0 ? '▲' : '▼') + fmt(Math.abs(d)) : '一樣'}</u></button>`; };
  openPop(npW(npCd(pgIh(gearImg(h, 'acc', it, 44), esc(itemName(h, it)), `${ICOL[it.c].n}・${itemTxt(h, it)}`, gqBinds(it) && !it.bd ? pgTg('穿上就綁定他', 'y') : '')) + npNt('要換下哪一只？點一只就換，換下來的放回倉庫') + RG_S.map(row).join('') + pgBt('<button id="rgB">回上一步</button>')), '換戒指', IC('寶物', 2), true, 1);
  if (!gqPg()) { const q = () => { closeMission(); toast('先幫你收著'); renderAll(); }; $('popX').onclick = q; $('mission').onclick = e => { if (e.target.id === 'mission') q(); }; }   // 倉庫還沒開：說一聲東西還在
  $('rgB').onclick = () => { if (back) back(); else { const i = gqBox().indexOf(it); if (i < 0) closeMission(); else gqOpen(i); } };
  $('mBox').querySelectorAll('.rgc').forEach(b => { b.onclick = () => gqAsk(h, it, b.dataset.rg, back); }); }
const GQ_CAP0 = 10, GQ_ADD = 5, GQ_UP = [1000, 3000, 6000, 10000];   // 一開始 10 件；擴充每次 +5 件，四次到 30 件（方絢 12/31 第 7、8 題）
let GQ_BOOT = 0;
const GQ_BIND_C = 4;   // 傳說（金）以上綁定
const GQ_SAY = { ask:() => [SIX('倉庫那件……我穿得上。', '倉、倉庫那件，不是我想要啦……只是剛好穿得上。', '老闆！倉庫那件給我穿！一定變強！', '倉庫那件……比較好。有空再給我就好。', '那個……倉庫那件，我、我可以穿嗎？', '老闆老闆，倉庫那件亮亮的可以給我嗎？')], up:n => [SIX('……合身。謝謝。', '還、還不錯啦。', '變強了！！老闆你看！！', '……好。不重。', '真、真的給我穿嗎……謝謝。', '哇！新的！會發光嗎？')], same:() => [SIX('……差不多。', '跟、跟原本的差不多嘛。', '換新的！心情好！', '……都可以。', '謝、謝謝……', '新的耶！')], down:() => [SIX('……這件比較弱。聽你的。', '這、這個比較弱耶！……算了。', '咦！？變弱了啦！！', '……比較輕。也好。', '是、是不是我做錯什麼了……', '咦？它比較小隻耶。')], back:() => [SIX('做得沒有比較好。先放倉庫。', '哼，這次只是失手。先放倉庫啦。', '可惡！沒有比較強！先放倉庫，下次再來！', '……沒比較好。放倉庫吧。', '對、對不起，做得沒有比較好……我放倉庫。', '咦，沒有變強耶。先放倉庫好了！')] };
// ---------- 倉庫裡的裝備 ----------
function gqMig(){ if (!S || S.gwV) return; S.gwV = 1; const B = (S.gearBox || []).slice(), h = S.hero;
  (S.setBox || []).forEach(it => { if (it && !B.includes(it)) B.push(it); }); delete S.setBox;   // 套裝櫃併進來
  (S.fgPend || []).forEach(p => { if (p && p.it && !B.includes(p.it)) B.push(p.it); }); delete S.fgPend;   // 打造好還沒選就關掉的那件
  B.forEach(it => { delete it.okG; delete it.hd; }); S.gearBox = B; delete S.gearBoxT;
  if (h && h.gear) Object.values(h.gear).forEach(it => { if (it && gqBinds(it) && !it.bd) it.bd = [h.gen || S.gen || 1, h.name]; }); }   // 身上已經穿著的金色以上、套裝件：算綁定他
const gqBox = () => { if (!S.gwV) gqMig(); return (S.gearBox = S.gearBox || []); };
const gqCap = () => GQ_CAP0 + GQ_ADD * (S.gwUp || 0), gqN = () => gqBox().length, gqFull = () => gqN() >= gqCap();
const gqBinds = it => !!it && (it.c >= GQ_BIND_C || it.set != null);
const gqMine = (h, it) => !it.bd || it.bd[0] === (h.gen || S.gen);   // 綁定別人的不能穿（照理他離開時就帶走了，留著保險）
const gqNo = (h, it) => it.slot === 'sub' && !subOf(h) ? '他用不到' : !gqMine(h, it) ? `已綁定「${it.bd[1]}」` : h.lv < ZLV[it.z] ? `要 ${ZLV[it.z]} 級` : '';   // 現在不能穿的原因
function gqAdd(it, o){ if (!it) return it; const B = gqBox(); if (B.includes(it)) return it; GQ_BN = null; gqUnq(it); delete it.kp; delete it.cy; delete it.cyQ; delete it.rm; if (it.wp) delete it.wp;   /* §E1-5b：洗鍊還沒選就離開身上，當作留舊的 */ Object.assign(it, o || {}); B.push(it); return it; }
function gqDel(it){ const B = gqBox(), i = B.indexOf(it); if (i >= 0) B.splice(i, 1); }
const gqUpP = () => GQ_UP[S.gwUp || 0];
function gqExpand(){ const p = gqUpP(); if (p == null) return; if (S.gold < p) { toast('事務所的錢不夠'); return; }
  openPop(`<div class="f14" style="text-align:center;margin:6px 0 10px">要花 <b>${fmt(p)} 金</b>，讓倉庫的裝備多放 ${GQ_ADD} 件（到 ${gqCap() + GQ_ADD} 件）嗎？</div><button class="pb au mgo" id="gwUy"><b>擴充（${fmt(p)} 金）</b></button><button class="pb ns" id="gwUn" style="margin-top:6px;width:100%">先不要</button>`, '倉庫擴充', '寶物', false, true);
  $('gwUn').onclick = () => closeMission(); $('gwUy').onclick = () => { closeMission(); gqExpandDo(p); }; }
function gqExpandDo(p){ if (p !== gqUpP() || S.gold < p) { toast('事務所的錢不夠'); return; } S.gold -= p; finAdd('office', -p); ev('', '倉庫', `花了 ${fmt(p)} 金，倉庫的裝備可以放 ${GQ_CAP0 + GQ_ADD * ((S.gwUp || 0) + 1)} 件`); S.gwUp = (S.gwUp || 0) + 1; toast(`裝備可以放 ${gqCap()} 件了`); renderAll(); save(); }
// 換成這件戰力差多少（×100，四捨五入）；戒指還沒排的挑比較弱的那只比，排好的跟選的那格比
const gqDp = (h, it) => { const sl = slotFor(h, it); return Math.round(smPw(h, sl, it) * 100) - Math.round(powerN(h) * 100); };
const gqBetter = (h, it) => !it.hd && !it.kp && !it.eq && !it.cy && !gqNo(h, it) && gqDp(h, it) > 0;
let GQ_BN = null;   // 倉庫那顆的數字：一秒內重畫不重算（每件都要試穿算一次戰力）
const gqBetterN = h => { try { if (!h) return 0; const t = Date.now(), k = (h.gen || 0) + '|' + h.lv + '|' + gqBox().map(it => (it.hd ? 'h' : '') + (it.eq ? 'e' : '') + (it.cy ? 'c' : '')).join(','); if (GQ_BN && GQ_BN[0] === k && t - GQ_BN[1] < 1000) return GQ_BN[2]; const n = gqBox().filter(it => gqBetter(h, it)).length; GQ_BN = [k, t, n]; return n; } catch (e) { return 0; } };
const gqSlotBusy = (h, sl) => gqBox().some(it => it.slot === (sl === 'acc2' ? 'acc' : sl) && (it.eq || gqBetter(h, it)));   // 這一格倉庫裡有在等他換、或有更好的：他自己先不做新的
// 別人送的裝備：送他現在等級穿得上的最高一區（等級限制不再通融，免得收下卻不能穿）
const gqGiftZ = h => { let z = Math.min(6, bestSafeZone() + 1); while (z > 0 && h.lv < ZLV[z]) z--; return z; };
// 真的換上：綁定、舊的進倉庫（只在這裡和他自己做的 gjApply 動身上的格子）
function gqWear(h, it, sl){ sl = sl || slotFor(h, it); GQ_BN = null; gqDel(it); ['nw', 'hd', 'old', 'eq', 'eqS', 'kp', 'cy', 'cyQ', 'rm'].forEach(k => delete it[k]);
  const old = equipItem(h, it, sl); if (gqBinds(it)) it.bd = [h.gen || S.gen || 1, h.name]; if (old) gqAdd(old, it.slot === 'acc' ? { old:1, kp:1 } : { old:1 }); if (typeof setAfterEquip === 'function') setAfterEquip(h, it); return old; }
const gqTag = (h, it) => { const no = gqNo(h, it); return no ? pgTg(no, 'r') : it.eq ? pgTg(((gearOf(h)[slotFor(h, it)] || {}).wp ? '等你選洗鍊' : gqHere(h) ? '等他有空換' : '等他回來換') + (it.eqS && gearOf(h)[it.eqS] ? `・換下${it.eqS === 'acc' ? '戒指一' : '戒指二'}` : ''), 'b') : it.bd ? pgTg(`綁定「${esc(it.bd[1])}」`, 'n') : it.cy ? pgTg('他正拿回來', 'n') : it.old ? pgTg('換下來的', 'n') : it.nw ? pgTg('新', 'y') : ''; };
const gqHere = h => !!h && typeof heroMapRaw === 'function' && heroMapRaw(h) === 'vil';
// ---------- 倉庫「裝備」頁 ----------　§K4-4
// §K總-18：新的、比較強的排前面，穿不上的排最後，一頁 6 件；教學要點的那件固定第一。同一次打開順序不變（看過一件「新」會消失，不能跳走），下次打開才重排
let GQ_OD = null;
function gqOrder(h){ const B = gqBox(), dv = new Map(B.map(it => [it, gqNo(h, it) ? -1e9 : gqDp(h, it)])), t = S.gwT1 && typeof gqTutIt === 'function' ? gqTutIt() : null, f = (a, b) => (b === t) - (a === t) || (b.nw || 0) - (a.nw || 0) || (dv.get(b) > 0) - (dv.get(a) > 0) || (dv.get(b) > -1e9) - (dv.get(a) > -1e9) || SLOTS7.indexOf(a.slot) - SLOTS7.indexOf(b.slot) || b.z - a.z || b.c - a.c;
  if (!GQ_OD) PG.gw = 0; const old = (GQ_OD || []).filter(it => B.includes(it)), add = B.filter(it => !old.includes(it)).sort(f); return GQ_OD = [...add, ...old]; }
{ const o0 = openSheet; openSheet = function(){ GQ_OD = null; SH_SAY = ''; /* 每次重新打開商店，店主說一般的話（scroll5.js） */ return o0.apply(this, arguments); }; const r0 = renderSheet; renderSheet = function(){ if (!(sheetT === 'gear' && SS('gw'))) GQ_OD = null; if (!(sheetT === 'gear' && SS('shop'))) SH_SAY = ''; return r0.apply(this, arguments); }; }   // 重新打開、換到別頁再回來：重排
function gqView(h){ const B = gqBox(), n = B.length, cap = gqCap(), p = gqUpP(), full = n >= cap, [L, bar] = pager('gw', gqOrder(h), 6);
  return pgW(`<div class="pgcp"><span><span><b class="${full ? 'r' : ''}">${n > cap ? '放不下了' : full ? '滿了' : '裝備'}</b><b>${n}／${cap} 件</b></span>${npBar(n / cap * 100, full ? 'cr' : '')}</span>${p != null ? `<button class="go" data-b="gw_up" ${S.gold < p ? 'disabled' : ''}>擴充 +${GQ_ADD} ${gIC(fmt(p))}</button>` : '<small>擴充到最大了</small>'}</div>${full ? npNt('先回收或擴充，才能再打造') : ''}`
    + (n ? L.map(it => { const d = gqNo(h, it) || it.hd ? 0 : gqDp(h, it); return pgLn(`data-b="gbx_${B.indexOf(it)}"`, { col:ICOL[it.c].c, pic:gearImg(h, it.slot, it, 34), n:esc(itemName(h, it)), s:`<b style="color:${ICOL[it.c].tx}">${ICOL[it.c].n}</b>・${it.set != null && SET_D[it.set] ? SET_D[it.set].n : smSlN(h, it.slot)}`, d, tg:gqTag(h, it) }); }).join('') + bar : '<div class="npcd pgem">還沒有裝備。打造的、打怪掉的都會先放這裡</div>')); }
// 兩下才算的按鈕（回收套裝件、綁定的、最上面兩級）：同一顆換字，半秒後才能按第二下
function gqSure(id, t){ const b = $(id); if (!b || b.dataset.sure === '2') return true; if (b.dataset.sure) return false; b.dataset.sure = '1'; b.classList.add('g8sure'); b.innerHTML = t; setTimeout(() => { b.dataset.sure = '2'; }, 600); return false; }
// 點倉庫裡的一件：新舊比較，給他穿或回收
function gqOpen(i){ const h = H(), it = gqBox()[i]; if (!it) return; if (it.nw || it.hd) { delete it.nw; delete it.hd; save(); }
  const sl = slotFor(h, it), cur = gearOf(h)[sl], no = gqNo(h, it), isSet = it.set != null, lv0 = fgLv(h, sl), lv1 = Math.max(lv0, it.f || 0);
  const pw2 = [powerN(h), no ? 0 : fgTry(h, sl, it, () => powerN(h))], weak = !no && !!cur && Math.round(pw2[1] * 100) < Math.round(pw2[0] * 100), bind = gqBinds(it) && !it.bd, rp = recycleP(it);
  const wearT = it.eq ? `${gqHere(h) ? '等他有空換' : '等他回來換'}<small>再按一次取消</small>` : it.cy ? '他正拿回來' : no ? `給他穿<small>${no}</small>` : `給他穿<small>${rgAsk(h, it) ? '選要換下哪一只' : bind ? '穿上就綁定他' : cur ? '身上那件放回倉庫' : ''}</small>`;
  openPop(npW(npCd(pgIh(gearImg(h, it.slot, it, 44), esc(itemName(h, it)), `${ICOL[it.c].n}・${smSlN(h, it.slot)}`, it.bd ? pgTg(`已綁定「${esc(it.bd[1])}」`, 'n') : bind ? pgTg('穿上就綁定他', 'y') : '') + (no ? '' : pgPw(pw2[0], pw2[1])))
    + npCd(pgCmp(h, cur, it, cur ? `${gqOnT(h, sl)}：${esc(itemName(h, cur))}` : '身上沒有穿', '倉庫這件') + (lv1 && !no ? `<div class="pgnt${lv1 > lv0 ? ' cg' : ''}">${lv1 > lv0 ? `${fgSlN(h, sl)}這格 +${lv0} → +${lv1}` : `${fgSlN(h, sl)}這格的 +${lv0} 不變`}</div>` : ''))
    + (isSet && typeof setBarHtml === 'function' && !no ? (() => { const g2 = Object.assign({}, gearOf(h), { [sl]:it }); return npCd(`<div class="tslt">${setBarHtml(it.set, setCount(h, it.set, g2), { g:g2, noTip:1 })}</div>`); })() : '')
    + pgBt(`<button class="${weak || no || it.eq || it.cy ? '' : 'go'}" id="gwEq" ${no || it.cy ? 'disabled' : ''}>${wearT}</button>`, `<button id="gwRc" ${it.eq || it.cy ? 'disabled' : ''}>回收<small>+${gIC(fmt(rp))}</small></button>`)), '倉庫的裝備', IC('寶物', 2), true, 1);
  $('gwEq').onclick = () => gqAsk(h, it);
  $('gwRc').onclick = () => { if ((isSet || it.bd || it.c >= 6 || (typeof scrN === 'function' && scrN(it) > 0)) && !gqSure('gwRc', `真的要回收？<small>${isSet ? '套裝件' : it.bd ? '綁定的裝備' : it.c >= 6 ? ICOL[it.c].n + '很難再做出來' : '貼過卷軸'}・+${fmt(rp)} 金</small>`)) return;
    if (!gqBox().includes(it)) { closeMission(); return; } gqDel(it); S.gold += rp; finAdd('recycle', rp); closeMission(); renderAll(); save(); }; }
// 按「給他穿」：取消等待／第一次綁定先問／現在就能換而且身上那件貼過卷軸先問轉移石／其他＝標「等他換上」
// sl0＝選好要換下的那格戒指（rgPick 帶進來）、back＝選擇小窗「回上一步」要回哪張卡
function gqAsk(h, it, sl0, back){ if (!gqBox().includes(it) || H() !== h) { closeMission(); return; }
  if (it.eq) { gqUnq(it); closeMission(); toast('先不換了'); renderAll(); save(); return; }
  if (gqNo(h, it) || it.cy) return; if (!sl0 && rgAsk(h, it)) { rgPick(h, it, back); return; }
  const sl = sl0 || slotFor(h, it), cur = gearOf(h)[sl];
  if (cur && cur.wp && typeof washPick === 'function') { closeMission(); washPick(sl); return; }   // §E1-5b：身上那件洗鍊抽完還沒選，先選完
  const go = () => { const scr = cur && typeof scrN === 'function' && scrN(cur) > 0;
    if (scr && gqNow(h) && typeof keepAsk === 'function') { keepAsk(h, sl, cur, it, q => gqNowDo(h, it, sl, q), () => { closeMission(); renderAll(); }); return; }   // 現在就能換才問搬不搬卷軸；他在外面就是直接換，卷軸留在舊的那件上一起進倉庫
    gqUnqO(it, sl);   // 同一格只有一件在等（戒指兩格各一只）
    it.eq = 1; if (it.slot === 'acc') it.eqS = sl; delete it.rm; closeMission(); toast(gqHere(h) ? `${h.name}等一下就去換` : `等${h.name}回村再換`); if (typeof gqTut === 'function') gqTut(); renderAll(); save(); };
  if (gqBinds(it) && !it.bd && !S.gwBindSeen) { openPop(npW(npCd(pgIh(gearImg(h, it.slot, it, 44), '穿上就是他的', '不能留給下一位，要給他穿嗎？')) + npNt('金色以上和套裝件，穿上就綁定那位勇者') + pgBt('<button class="go" id="gwB1">好</button>', '<button id="gwB0">先不要</button>')), '穿上就綁定', IC('寶物', 2), true, 1);
    $('gwB0').onclick = () => { closeMission(); renderAll(); }; $('gwB1').onclick = () => { S.gwBindSeen = 1; go(); }; return; }
  go(); }
// 他現在就能換（在村裡、有空）
const gqNow = h => !offline && h === H() && gqHere(h) && (typeof setFree !== 'function' || setFree(h)) && !(h.bedDays > 0) && !(typeof sleeping === 'function' && sleeping()) && !h.gjob;
// 用轉移石搬過去之後當場換（keepAsk 的「搬過去再換」「直接換」）：不演那一段，照舊說一句
function gqNowDo(h, it, sl, q){ if (!gqBox().includes(it)) { closeMission(); return; } const pr = q ?? powerN(h), old = gqWear(h, it, sl); gqUnqO(it, sl); gqSaid(h, it, pr, old); gqTut(); closeMission(); renderAll(); save(); }
function gqSaid(h, it, pr, old){ const pa = powerN(h), dd = !old || pa > pr + .05 ? 1 : pa < pr - .05 ? -1 : 0, nm = itemName(h, it);
  if (dd > 0) { adj('mood', 4); say(pickS(GQ_SAY.up(nm))); } else if (dd === 0) say(pickS(GQ_SAY.same())); else { adj('mood', -2); say(pickS(GQ_SAY.down())); } }
// 等他換上的那幾件，一次換好（演完、跳過都算）；回傳換了幾件
function gqApplyPend(h, quiet){ if (!h || h !== H() || ['dead', 'dying', 'retired', 'left'].includes(h.act)) return 0; rgFix(h); const L = gqRdy(h); if (!L.length) return 0; const pr = powerN(h), on = [], off = []; let n = 0, last = null, lastOld = null;
  L.forEach(it => { if (gqNo(h, it)) { gqUnq(it); return; } lastOld = gqWear(h, it, slotFor(h, it)); last = it; n++; on.push(itemName(h, it)); if (lastOld) off.push(itemName(h, lastOld)); });
  if (n) { ev('good', '換裝備', n > 2 ? `${h.name}換上了 ${n} 件倉庫的裝備，舊的放回倉庫` : `${h.name}換上了${on.join('和')}${off.length ? `，換下的${off.join('和')}放回倉庫` : ''}`); if (!quiet && !offline) gqSaid(h, last, pr, lastOld || n > 1); }
  return n; }
const gqIk = (h, it) => { const k = 'gw|' + icKey(h, it.slot) + '|' + topAb(it) + '|' + clamp(it.z, 0, 6) + '|' + it.c + (it.set != null ? '|s' + it.set : ''); if (ART.ui && !ART.ui[k]) ART.ui[k] = [16, 16, itURL(h, it.slot, it)]; return k; };
// ---------- 換上的那一段：他走到事務所門口，你把裝備拿給他，他換上 ----------　§E3-倉 動-倉換
if (typeof LFED !== 'undefined') { if (typeof LFE_TTL !== 'undefined') LFE_TTL.gwear = 999;
  LFED.gback = { x:() => VD.office, dur:() => 4400, leg:'他把裝備放回倉庫', start:L => { const h = H(), it = gqBox().find(x => x.cy); if (it) { try { L.ik = gqIk(h, it); } catch (e) {} } },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, w = lfeW(el, 0, 2200, X + 70, X + 10), im = L.ik && typeof buyImg === 'function' ? buyImg(L.ik) : null, put = el >= 2600;
      lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:'normal' });
      if (im && !put) { const ix = Math.round(w.x) - 8, iy = Y - 36; pR2(ix - 2, iy - 2, 20, 20, LFE_OUT); pR2(ix, iy, 16, 16, '#fff8e8'); ctx.drawImage(im[0], ix, iy); }
      if (put && !L.done) { L.done = 1; gqBox().forEach(it => { delete it.cy; delete it.cyQ; }); try { if (L.ik) buyFx([{ ic:L.ik, t:'放進倉庫' }]); } catch (e) {} if (typeof renderAll === 'function') renderAll(); save(); } } };
  LFED.gwear = { x:() => VD.office, dur:() => 9000, leg:'你拿裝備給他', start:L => { L.me = lfeMe(); L.endX = L.X + 14; const h = H(), R = gqRdy(h), it = R[0]; if (it) { try { L.ik = gqIk(h, it); } catch (e) {} } L.n = R.length; },
    draw(L, el, now, h){ const X = L.X, Y = L.Y, me = L.me, got = el >= 4600, w = lfeW(el, 0, 2000, X + 70, X + 14), im = L.ik && typeof buyImg === 'function' ? buyImg(L.ik) : null;
      if (me) { ctx.save(); ctx.globalAlpha = lfeFade(el, 1600, 2200); lfeSp(me, X - 4, Y, now, { expr:got ? 'happy' : 'normal' }); ctx.restore(); }
      lfeSp(h, w.x, Y, now, { moving:w.mv, left:true, expr:got ? 'happy' : 'normal' });
      if (im && el >= 2200) { const k = lfeFade(el, 3600, 4600), ix = X + 2 + 8 * k, iy = (got ? Y - 34 - Math.sin(Math.min(1, (el - 4600) / 500) * Math.PI) * 4 : Y - 20 - 14 * k); pR2(Math.round(ix) - 2, Math.round(iy) - 2, 20, 20, LFE_OUT); pR2(Math.round(ix), Math.round(iy), 16, 16, '#fff8e8'); ctx.drawImage(im[0], Math.round(ix), Math.round(iy)); }
      if (me && lfeIn(el, 2400, 4400)) lfeSay(X - 4, Y - 44, L.n > 1 ? '這幾件給你，換上吧。' : '這件給你，換上吧。');
      if (el >= 4600 && !L.done) { L.done = 1; L.pr = powerN(h); L.got = gqApplyPend(h, 1); L.pa = powerN(h); if (typeof renderAll === 'function') renderAll(); save(); }
      if (got && el < 8600) { emoAt(L.pa < L.pr - .05 ? '驚訝' : '開心', X + 14, Y - 24, now); lfeSay(X + 14, Y - 44, L.pa > L.pr + .05 ? SIX('……合身。謝謝。', '還、還不錯啦。', '變強了！！老闆你看！！', '……好。不重。', '真、真的給我穿嗎……謝謝。', '哇！新的！會發光嗎？') : L.pa < L.pr - .05 ? SIX('……這件比較弱。聽你的。', '這、這個比較弱耶！……算了。', '咦！？變弱了啦！！', '……比較輕。也好。', '是、是不是我做錯什麼了……', '咦？它比較小隻耶。') : SIX('……差不多。', '跟、跟原本的差不多嘛。', '換新的！心情好！', '……都可以。', '謝、謝謝……', '新的耶！'), h);
        if (el >= 5000 && el < 6600 && Math.abs(L.pa - L.pr) > .005) fxText(`戰力 ${L.pa > L.pr ? '▲' : '▼'}${fmt(Math.abs(Math.round(L.pa * 100) - Math.round(L.pr * 100)))}`, X + 14, Y - 30 - (el - 5000) / 200, L.pa > L.pr ? '#7dffa0' : '#ff8a8a', fz(8)); } } };
  { const k0 = lfeOk; lfeOk = function(it, h){ if (!k0(it, h)) return false; if (it.k === 'gback') return gqBox().some(x => x.cy); if (it.k === 'gwear') { if (!gqRdy(h).length) return false;   /* 你又按了取消、已經換好：不演 */ it.hr = gqNow(h) && lfeMe() && !(typeof meAway === 'function' && meAway()) ? 0 : 99;   /* 他不能換、你不在場：先不演，也不擋別的演出（照 care.js） */ } return true; }; }
  { const e0 = lfeEnd; lfeEnd = function(){ const L = LFE, r = e0.apply(this, arguments); try { if (L && L.k === 'gback' && S) gqBox().forEach(it => { delete it.cy; }); if (L && L.k === 'gwear' && S && !L.done) { gqApplyPend(H(), 1); if (!offline) { save(); renderAll(); } } } catch (e) { console.error(e); } return r; }; } }
// ---------- 每秒看一次：該演換上了沒、他拿回來的那件到門口了沒、他要不要開口 ----------
if (typeof setInterval === 'function') setInterval(() => { try { if (typeof S === 'undefined' || !S || !S.hero || typeof offline === 'undefined' || offline) return; const h = H(), B = gqBox(); if (!h) return; if (!GQ_BOOT) { GQ_BOOT = 1; B.forEach(it => { delete it.hd; }); rgFix(h); if (gqN() > gqCap() && gqPg() && S.gwOverD !== dk() && (S.gwOverD = dk())) ev('', '倉庫', `倉庫的裝備有 ${gqN()} 件，超過 ${gqCap()} 件了；先回收或擴充才能再打造`); }   /* 剛打開：敲到一半、卡還沒跳就關掉的那件，直接算數 */
  // 他正拿回來的那件：走到事務所門口，頭上跳出那件；出門、睡覺、過了一天就安靜拿掉記號
  const cy = B.filter(it => it.cy); if (cy.length) { const on = typeof LFED !== 'undefined' && LFED.gback && ((typeof LFE !== 'undefined' && LFE && LFE.k === 'gback') || (S.lfeQ || []).some(x => x.k === 'gback'));
    if (!on && typeof LFED !== 'undefined' && LFED.gback && gqHere(h) && !cy.some(it => it.cyQ)) { cy.forEach(it => { it.cyQ = 1; }); lfeAdd('gback'); }   /* 排一段：他抱著走回事務所門口 */
    else if (!on || !gqHere(h) || cy.some(it => it.cy !== dk()) || h.bedDays > 0 || (typeof sleeping === 'function' && sleeping())) { cy.forEach(it => { delete it.cy; delete it.cyQ; }); renderAll(); } }   /* 演不到（他出門了、過了一天、排的那段被收掉）：安靜算放好了 */
  if (['dead', 'dying', 'retired', 'left'].includes(h.act)) return;
  // 等他換上的：他在村裡、有空、你把選單關了 → 排一段演出（已經排了、正在演就不重排）
  if (B.some(it => it.eq)) { if (typeof LFED === 'undefined' || !LFED.gwear) { if (gqNow(h)) { gqApplyPend(h); renderAll(); save(); } return; }
    if (!(typeof LFE !== 'undefined' && LFE && LFE.k === 'gwear') && !(S.lfeQ || []).some(x => x.k === 'gwear') && gqNow(h) && gqRdy(h).length) lfeAdd('gwear'); return; }
  // 他開口提醒：一天最多一次，好幾件合成一句；教學保護期、你出門、他沒空時不說
  if (S.gwAskD === dk() || !gqNow(h) || S.agOut || S.q || S.bq || (typeof V !== 'undefined' && V.inside) || (typeof meAway === 'function' && meAway()) || (typeof t1Safe === 'function' && t1Safe()) || (typeof tutCur !== 'undefined' && tutCur) || !gqPg() || (typeof uiOpen === 'function' && uiOpen()) || (typeof LFE !== 'undefined' && LFE) || document.querySelector('#mission.on, #evp.on, #thea')) return;
  const L = B.filter(it => !it.rm && gqBetter(h, it)); if (!L.length) return; L.forEach(it => { it.rm = 1; }); S.gwAskD = dk(); TALKN++; try { say(pickS(GQ_SAY.ask())); } finally { TALKN--; } save(); } catch (e) { console.error(e); } }, 1300);
const gqPg = () => typeof featOn !== 'function' || featOn('ware');   // 倉庫頁開了沒
// ---------- 他離開：身上穿的、倉庫裡綁定他的都帶走；算好存起來，生平那一頁列清單 ----------
function gqLeave(h){ if (!h || h.gwBye) return; const B = gqBox(), g = h.gear || {}, took = [], nm = it => `${ICOL[it.c].n}・${itemName(h, it)}`;
  B.forEach(it => { gqUnq(it); delete it.kp; delete it.cy; delete it.cyQ; delete it.rm; });
  SLOTS7.concat(['acc2']).forEach(s => { const it = g[s]; if (it) took.push(nm(it)); });
  const mine = B.filter(it => it.bd && it.bd[0] === (h.gen || S.gen)); mine.forEach(it => { took.push(nm(it) + '（倉庫）'); gqDel(it); });
  h.gwBye = { took, keep:gqBox().map(nm) }; }
if (typeof die === 'function') { const d0 = die; die = function(){ try { gqLeave(H()); } catch (e) { console.error(e); } return d0.apply(this, arguments); }; }   // 檢查員：先算好清單才進原本的（原本的當場就會畫生平頁）
if (typeof endView === 'function') { const v0 = endView; endView = function(h){ const r = v0.apply(this, arguments); try { gqByeShow(h); } catch (e) { console.error(e); } return r; }; }
function gqByeShow(h){ { const n = $('endNext'), b = n && (n.closest('.endfx') || n), G = h && h.gwBye; if (b && G && !$('gwBye')) { const row = (t, L, no) => `<div class="esec"><span>${t}</span><span class="f14 mu">${L.length} 件</span></div><div class="pb etl">${L.length ? L.map(x => `<div><span>${esc(x)}</span></div>`).join('') : `<div class="mu">${no}</div>`}</div>`;
    b.insertAdjacentHTML('beforebegin', `<div id="gwBye">${row(`${esc(h.name)}帶走的裝備`, G.took, '（沒有）')}${row('倉庫留給下一位的', G.keep, '（倉庫是空的）')}</div>`); } } }
if (typeof setTimeout === 'function') setTimeout(() => { try { if (typeof S !== 'undefined' && S && S.hero && $('end') && $('end').classList.contains('on')) gqByeShow(H()); } catch (e) {} }, 0);   // 關掉再打開停在生平頁：那一頁比這個檔早畫，補上清單
// 換下一位：保險，還綁著上一位的清掉（徒弟、孩子不再繼承武器，方絢 12/31「改不留裝備給徒弟或孩子」）
if (typeof nextGen === 'function') { const n0 = nextGen; nextGen = function(i){ const old = H(); try { gqLeave(old); const c = S.cands && S.cands[i]; if (c && c.wpn) c.wpn = 0;   /* 舊存檔停在選人畫面、已經帶著上一代武器的那批：簽約前就拿掉 */ } catch (e) { console.error(e); } const r = n0.apply(this, arguments);
  try { const n = H(); if (n && n !== old) { S.gearBox = gqBox().filter(it => !it.bd || it.bd[0] === n.gen); save(); } } catch (e) { console.error(e); } return r; }; }
// ---------- 新手教學多一步（tut.js 第 10 步）：第一件做好，帶你到倉庫按「給他穿」----------　§新-1
function gqTut(){ if (!S.gwT1) return; delete S.gwT1; if (typeof tutDone === 'function' && typeof tutHas === 'function' && S.tut && S.tut.on && !tutHas('d', 10) && !tutHas('k', 10)) tutDone(10); }   // 檢查員：只要是教學那一件之後按下「給他穿」就算做完（不管黃框那一刻指著誰），記號用完就清
const gqTutIt = () => { const h = H(); return gqBox().find(it => !it.eq && !it.cy && !gqNo(h, it)); };
if (typeof TUT !== 'undefined' && Array.isArray(TUT)) TUT.splice(Math.max(0, TUT.findIndex(t => t.n === 9)), 0, { n:10, when:() => typeof t1On === 'function' && (t1On() || (typeof t2On === 'function' && t2On())) && (tutHas('d', 8) || tutHas('k', 8)) && !tutHas('d', 10) && !tutHas('k', 10) && !S.q && !S.agOut && gqPg() && !(typeof FG_LIVE !== 'undefined' && FG_LIVE) && !!S.gwT1 && !!gqTutIt() && !gqBox().some(it => it.eq),
  at:() => { const eq = document.querySelector('#mission.on #gwEq'); if (eq) return [eq, '按「給他穿」。']; const b1 = document.querySelector('#mission.on #gwB1'); if (b1) return [b1, '按「好」。']; const rg = document.querySelector('#mission.on .rgc'); if (rg) return [rg, '選一只換下來。'];
    if (document.querySelector('#mission.on #lootKeep')) return [document.querySelector('#mission.on #lootKeep'), '先收進倉庫。']; if (document.querySelector('#mission.on')) return [null, ''];
    if (sheetT === 'gear' && SS('gw')) { const it = gqTutIt(), i = gqBox().indexOf(it); const e = document.querySelector(`#shB [data-b="gbx_${i}"]`); return e ? [e, '點這件。'] : [document.querySelector('#shB [data-b="pg_gw_-1"]'), '在第一頁，翻回去。']; }
    if (sheetT === 'gear' && typeof mbK !== 'undefined' && mbK !== 'ware') return [null, ''];
    if (sheetT === 'gear') return [document.querySelector(`#shS [data-mt="${MB.ware.tabs.findIndex(x => x[1] === 'gw')}"]`), '點「裝備」。'];
    if (sheetT === 'menu') return [document.querySelector('[data-mb="ware"]'), '按「倉庫」。'];
    if (sheetT) return [null, ''];
    return [$('bMenu'), '做好的裝備在倉庫，拿給我穿吧。']; } });
