// §E3-7 §套-0　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tset.js：v22.04 裝備套裝（開發者 12/15，docs/勇者經紀人_裝備套裝_討論.md、草圖/草圖_套裝畫面三張.png）
// 套-0 每區一套（7 套）；套-1 衣服、護額、手套、鞋子 4 件，湊 2 件、4 件兩段；套-2 打造防具時加好料放「同一區的精英素材」做成套裝件（副本做好的區除外，SET_DUN）、那區精英怪掉的防具三成是套裝件、拍賣會偶爾有；
// 套-3 稀有度、強化、方塊照舊，套裝加成固定；套-4 兩段都加數字；套-5 只有你能做，事務所付錢，他不開口；套-6 只在 4 件湊齊演一次；套-7 套裝件是事務所的，借他穿，他離開時留下來給下一代；
// 套-8 平常走路圖不變，只有湊齊那次演出時看得到整套。裝備上 it.set＝哪一區（0～6）；不穿的放事務所的套裝櫃 S.setBox
'use strict';
const SET_SLOTS = ['body', 'head', 'hand', 'foot'];
// k：hpp 血量%、atkp 攻擊%、mpp 魔力%（照他本來的魔力算）、其他照九種能力（都是 %）
const SET_D = [
  { n:'守田人套', e:'精英稻草人王', c:['#f2d27a', '#d9a93e', '#8a6420'], b2:[['hpp', 5]], b4:[['atkp', 5], ['hpp', 5]], fx:'straw' },
  { n:'蛛絲套', e:'精英毒蜘蛛女王', c:['#c9b4ee', '#8a6ac8', '#4e3a7e'], b2:[['eva', 3]], b4:[['cri', 4], ['eva', 3]], fx:'silk' },
  { n:'古繃帶套', e:'精英木乃伊王', c:['#f4ecd4', '#d8c89c', '#8e7a50'], b2:[['reg', 2]], b4:[['hpp', 10], ['reg', 2]], fx:'sand' },
  { n:'石甲套', e:'精英石魔像王', c:['#b8bcc8', '#7e8496', '#464b5c'], b2:[['df', 5]], b4:[['df', 10]], fx:'rock' },
  { n:'蟹殼套', e:'精英螃蟹王', c:['#ff9a80', '#e0624a', '#9a3424'], b2:[['hit', 3]], b4:[['cmb', 5], ['hit', 3]], fx:'bubble' },
  { n:'冰晶套', e:'精英冰晶王', c:['#d6f6ff', '#8fe0f8', '#3a9ac8'], b2:[['hpp', 8]], b4:[['aspd', 6], ['hpp', 8]], fx:'snow' },
  { n:'暗法套', e:'精英暗黑法師王', c:['#e09ae8', '#9b4ca3', '#4e2258'], b2:[['mpp', 10]], b4:[['atkp', 10], ['cri', 5]], fx:'dark' } ];
const SET_SAY = ['穿起來剛剛好。……是你幫我湊的吧。', '全身都是同一套，走起路來好像比較有架勢', '{set}！我第一次穿得這麼整齊', '這套很合身。謝謝你一直幫我留素材'];
const isSetSl = sl => SET_SLOTS.includes(sl);
const SET_DUN = [0];   // 哪幾區的套裝改由副本掉（§F3-洞；0＝草原）。那一區的副本做好就把區號加進來，打造、精英怪、拍賣會三個舊來源一起關
const setDun = z => SET_DUN.includes(z);
const setOf = it => it && it.set != null && SET_D[it.set] ? it.set : null;
function setCount(h, z, g){ g = g || gearOf(h); return SET_SLOTS.filter(s => g[s] && g[s].set === z).length; }
// 身上湊到的套裝加成：[[能力, 數值]]
function setBonus(h){ const g = h && (h.gear || null); if (!g) return []; const out = [];
  SET_D.forEach((d, z) => { const n = setCount(h, z, g); if (n >= 2) out.push(...d.b2); if (n >= 4) out.push(...d.b4); }); return out; }
const setStatTxt = ([k, v]) => k === 'atkp' ? `攻擊 +${v}%` : k === 'hpp' ? `血量 +${v}%` : k === 'mpp' ? `魔力 +${v}%` : `${STAT_N[k] || k} +${v}%`;
const setTxt = L => L.map(setStatTxt).join('、');
// 打造：防具＋加好料放同一區的精英素材 → 套裝件；那區的副本做好了就不再做得出來（方絢 12/22）
const setMakeZ = (sl, z, add) => isSetSl(sl) && !setDun(z) && add === 'e' + z ? z : null;
// 小記號：左上角盾牌（那套的顏色）、右下角「所」（事務所的）
function setMark(z, w){ const c = (SET_D[z] || SET_D[0]).c, s = Math.max(10, Math.round(w * .34));
  return `<svg width="${s}" height="${s}" viewBox="0 0 10 10" style="position:absolute;left:-3px;top:-3px;image-rendering:pixelated" shape-rendering="crispEdges"><path d="M0 0h10v6h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1z" fill="#3f2631"/><path d="M2 2h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z" fill="${c[1]}"/><path d="M2 2h6v1h-6z" fill="${c[0]}"/><path d="M4 3h2v4h-2z" fill="${c[2]}"/></svg>`
    + `<b class="tsown" style="font-size:${Math.max(9, Math.round(w * .24))}px">所</b>`; }
// 套裝條（裝備頁、鐵匠、演出共用）：n＝幾件、lit＝亮到第幾格（演出時一格一格亮）
function setBarHtml(z, n, opt = {}){ const d = SET_D[z], g = opt.g;
  const cells = SET_SLOTS.map((s, i) => { const on = g ? !!(g[s] && g[s].set === z) : i < n; return `<span class="${on ? 'on' : ''}" style="--d:${i * .18}s">${SLOT_N[s]}</span>`; }).join('');
  const miss = g ? SET_SLOTS.filter(s => !(g[s] && g[s].set === z)).map(s => SLOT_N[s]) : [];
  return `<div class="tsbar${opt.anim ? ' tsan' : ''}" style="--s0:${d.c[0]};--s1:${d.c[1]};--s2:${d.c[2]}"><div class="tsh">${setMark(z, 28).replace(/<b class="tsown".*<\/b>/, '')}<b>${d.n}</b><small>${ZONES[z].n}${n < 4 && !opt.noTip ? ` <span${TIPA('問號', '怎麼湊', !setDun(z) ? `${ZONES[z].n}的精英素材放進防具打造，就會做成套裝件。` : gateWon(0) ? '草原坑洞的頭目會掉。' : '之後會知道在哪裡拿。')}>${IC('問號', 2)}</span>` : ''}</small><span class="rsp"></span><b class="tsn">${n} / 4</b></div>
    <div class="tsc">${cells}</div>
    <div class="tsl${n >= 2 ? ' on' : ''}"><span>2 件：${setTxt(d.b2)}</span><small>${n >= 2 ? '亮著' : ''}</small></div>
    <div class="tsl${n >= 4 ? ' on' : ''}"><span>4 件：再加 ${setTxt(d.b4)}</span><small>${n >= 4 ? '亮著' : miss.length ? '還差' + miss.join('、') : ''}</small></div></div>`; }
// 事務所的套裝櫃
const setBox = () => (S.setBox = S.setBox || []);
function setBoxAdd(it){ if (setOf(it) == null) return; setBox().push(it); }
// 裝備頁：身上有的套裝條＋事務所的套裝櫃
function setPanel(h){ const g = gearOf(h), zs = SET_D.map((d, z) => z).filter(z => setCount(h, z, g) > 0), B = setBox();
  let o = zs.length ? `<div class="tsbars">${zs.map(z => `<div class="pb ofc">${setBarHtml(z, setCount(h, z, g), { g })}</div>`).join('')}</div>` : '';
  if (typeof dunPanel === 'function') o += dunPanel();   // §F3-洞
  if (B.length) o += `<div class="pb ofc tsboxp"><div class="ofr"><b class="f16">事務所的套裝</b><span${TIPA('問號', '事務所的套裝', '事務所做的、打到的套裝件都放這裡，前一代留下來的也是。點一件給他穿。')}>${IC('問號', 2)}</span><span class="rsp"></span><span class="f14 mu">${B.length} 件・借他穿</span></div>
    <div class="tsbx">${B.map((it, i) => { const sl = it.slot, lv = h.lv < ZLV[it.z]; return `<button class="pb ns" data-b="gsb_${i}" style="box-shadow:inset 0 0 0 3px ${ICOL[it.c].c}">${gearImg(h, sl, it, 40)}<span><b class="f14">${esc(SET_D[it.set].n)}・${SLOT_N[sl]}</b><small class="${lv ? 'cr' : 'mu'}">${ICOL[it.c].n}${lv ? `・要 ${ZLV[it.z]} 級` : ''}</small></span></button>`; }).join('')}</div></div>`;
  return o; }
function setBoxWear(i){ const h = H(), it = setBox()[i]; if (!it) return; if (h.lv < ZLV[it.z]) { toast(`要 ${ZLV[it.z]} 級才能穿`); return; }
  showLoot(h, it, { title:`${SET_D[it.set].n}・${itemName(h, it)}`, head:'事務所的套裝', box:1, mvF:1 /* v23.09：晚點才穿也跟剛做好時一樣，身上那件的強化搬過去 */ }); }
// 換上之後：4 件第一次湊齊就演一次
// 檢查員：要等他人在村子、沒在忙、沒有別的小窗和大事，演出來了才記「演過了」（中途重新整理也不會漏）
function setAfterEquip(h, it){ const z = setOf(it); if (z == null || setCount(h, z) < 4) return; if ((h.setShow || {})[z]) return; h.setQ = z; }
let SET_WAIT = 0;
const setFree = h => h && h === H() && !busyAway(h) && !h.jailed && !['dead', 'dying', 'retired', 'left', 'hunt'].includes(h.act) && (typeof inVil !== 'function' || inVil(h));
if (typeof setInterval === 'function') setInterval(() => { try { if (typeof S === 'undefined' || !S || offline || SET_WAIT) return; const h = H(); if (!h || h.setQ == null) return;
  if ((h.setShow || {})[h.setQ] || setCount(h, h.setQ) < 4) { delete h.setQ; return; } if (!setFree(h)) return;
  SET_WAIT = 1; popWhenFree(() => { SET_WAIT = 0; const z = h.setQ; if (z == null || !setFree(h) || setCount(h, z) < 4) return; h.setShow = h.setShow || {}; h.setShow[z] = S.day; delete h.setQ; setFullShow(h, z); }); } catch (e) { SET_WAIT = 0; } }, 2500);
// 他離開、換下一代：身上的套裝件收回事務所（套-7）
// 套-7 補（開發者 12/15「要」）：鬧翻離開（挖角、切割、撕約、舉報、不告而別）而且誠實低的，六成會偷偷帶走身上一件（挑最好的那件），其他照樣收回
const SET_BAD = /挖角|切割|鬧翻|撕毀合約|舉報|再也沒有回來/;
function setReturn(old){ if (!old || !old.gear) return 0; let n = 0, took = null;
  const worn = SET_SLOTS.map(s => [s, old.gear[s]]).filter(([, it]) => setOf(it) != null);
  if (worn.length && old.act === 'left' && SET_BAD.test(old.endWhy || '') && hx(old, 'H') < .35 && chance(.6)) { const [s, it] = worn.slice().sort((a, b) => b[1].c - a[1].c || (b[1].f || 0) - (a[1].f || 0))[0]; took = it; old.gear[s] = null;
    (S.setGone = S.setGone || []).push({ it, who:old.name, gen:old.gen || S.gen, day:S.day, why:old.endWhy || '' }); }
  worn.forEach(([s, it]) => { if (it === took) return; setBoxAdd(it); old.gear[s] = null; n++; });
  if (n && !offline) try { ev('', '套裝', old.act === 'dead' ? `${old.name}身上的 ${n} 件套裝收回事務所，下一位可以接著穿` : `${old.name}把 ${n} 件套裝還給事務所，下一位可以接著穿`); } catch (e) {}
  if (took && !offline) { try { ev('bad', '套裝', `清點套裝櫃時發現少了${SET_D[took.set].n}的${SLOT_N[took.slot]}……${old.name}走的時候帶走了`); logLife(`${old.name}離開時帶走了事務所的${SET_D[took.set].n}${SLOT_N[took.slot]}`); } catch (e) {}
    const who = old.name; popWhenFree(() => setGoneShow(who, took)); }
  return n; }
// 少了一件的演出：套裝櫃打開，那一格的東西一閃一閃淡掉，只剩虛線框和問號
function setGoneShow(who, it){ const h = H(), d = SET_D[it.set], B = setBox();
  const cells = [...B.slice(0, 5).map(x => `<span class="tsgc">${gearImg(h, x.slot, x, 40)}</span>`), `<span class="tsgc tsgx">${gearImg(h, it.slot, it, 40)}<b>？</b></span>`].join('');
  openPop(`<div class="tsgone"><div class="tsgbox">${cells}</div><div class="f16" style="margin-top:10px;text-align:center">清點套裝櫃的時候……<br><b>${esc(d.n)}的${SLOT_N[it.slot]}</b>不見了。</div>
    <div class="f14 mu" style="text-align:center;margin-top:6px">最後穿著它的是${esc(who)}。他走的時候，沒有把它還回來。</div></div>`, '套裝・少了一件', IC('寶物', 2), true, 1); }
(() => { if (typeof document === 'undefined' || document.getElementById('tsGoneCss')) return; const st = document.createElement('style'); st.id = 'tsGoneCss';
  st.textContent = `#app .tsgone .tsgbox{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;background:#7a5236;border:2px solid #3f2631;border-radius:6px;box-shadow:inset 0 0 0 2px #a8754e}
#app .tsgone .tsgc{position:relative;width:52px;height:52px;display:flex;align-items:center;justify-content:center;background:#fff8e8;border:2px solid #3f2631;border-radius:4px}
#app .tsgone .tsgx{animation:tsGoneBox .01s 2.4s forwards} #app .tsgone .tsgx > span{animation:tsGone 2.4s steps(12) forwards}
#app .tsgone .tsgx b{position:absolute;font-size:24px;color:#8a7a68;opacity:0;animation:tsQ .4s 2.4s forwards}
@keyframes tsGone{0%,20%{opacity:1}30%{opacity:.2}40%{opacity:1}55%{opacity:.15}65%{opacity:.8}100%{opacity:0}}
@keyframes tsGoneBox{to{background:transparent;border-style:dashed;border-color:#e8d8b8}} @keyframes tsQ{to{opacity:1}}`; document.head.appendChild(st); })();
if (typeof nextGen === 'function') { const _ng = nextGen; nextGen = function(i){ try { setReturn(H()); const P = S.fgPend || [], k = P.filter(p => setOf(p.it) == null); if (k.length < P.length) { P.forEach(p => setBoxAdd(p.it)); if (k.length) S.fgPend = k; else delete S.fgPend; }   /* 打造好還沒選就換代的套裝件：收進套裝櫃，給下一代 */ } catch (e) { console.error(e); } return _ng.apply(this, arguments); }; }

// ---------- 鐵匠敲完：套裝件蓋章（草圖②）：火星變那套的顏色 → 東西浮起來、盾牌從上面蓋下去「叮」→ 套裝條滑出來一格一格亮 ----------
function setStamp(h, it, st, cb){ const z = setOf(it); let done = false; const end = () => { if (done) return; done = true; clearTimeout(t1); B && B.removeEventListener('click', sk, true); if (st.isConnected) { cb(); return; } const w = () => { if ($('mission').classList.contains('on')) setTimeout(w, 800); else cb(); }; w(); };   // 被別的小窗蓋掉：等那個關了再出結果
  const B = $('mBox'); if (z == null || !st || !st.isConnected) { cb(); return; }
  const d = SET_D[z], g = gearOf(h), n = SET_SLOTS.filter(s => s === it.slot || (g[s] && g[s].set === z)).length;
  st.style.setProperty('--fg', d.c[1]); st.style.setProperty('--ts0', d.c[0]); st.style.setProperty('--ts2', d.c[2]); st.classList.remove('fgon', 'fgbig'); void st.offsetWidth; st.classList.add('tsfg');
  const fi = st.querySelector('.fgi'); if (fi) fi.insertAdjacentHTML('beforeend', `<span class="tsstamp">${setMark(z, 48).replace(/<b class="tsown".*<\/b>/, '')}</span><b class="tsding">叮</b>`);
  const m = B.querySelector('.fgm'); if (m) m.insertAdjacentHTML('afterend', `<div class="tsfgb">${setBarHtml(z, n, { anim:1, noTip:1, g:Object.assign({}, g, { [it.slot]:it }) })}<div class="f14 mu" style="text-align:center">套裝件是事務所的，借他穿（穿上就 ${n} / 4）</div></div>`);
  const sk = e => { e.stopPropagation(); e.preventDefault(); end(); }; B.addEventListener('click', sk, true);
  const t1 = setTimeout(end, 2300); }

// ---------- 4 件湊齊的演出（草圖③）：他走到事務所門口 → 護額、衣服、手套、鞋子一件一件亮起換色 → 原地轉一圈、腳下光圈 → 名字卡落下＋泡泡；之後走路圖回到平常 ----------
function setGrid(h, z, upto){ const G0 = kenGrid(h), G = G0.map(r => r.slice()); G.ex = (G0.ex || []).map(p => p.slice()); const [c0, c1, c2] = SET_D[z].c, OL = KEN_COL['#'];
  const cnt = {}; for (let y = 5; y <= 8; y++) for (let x = 5; x <= 10; x++) { const c = G0[y][x]; if (c && c !== OL) cnt[c] = (cnt[c] || 0) + 1; }
  const skin = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  const shade = c => { const v = parseInt((c || '#808080').slice(1), 16), L = ((v >> 16) & 255) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11; return L > 150 ? c0 : L > 80 ? c1 : c2; };
  const P = [];
  P.push(() => { let y0 = -1; for (let y = 2; y <= 8 && y0 < 0; y++) if (G0[y].some(c => c === skin)) y0 = y; if (y0 < 0) return; for (let x = 0; x < 16; x++) if (G[y0][x] && G[y0][x] !== OL) G[y0][x] = x % 3 ? c1 : c0;
    if (G[y0 + 1]) for (let x = 0; x < 16; x++) if (G0[y0 + 1][x] && G0[y0 + 1][x] !== OL && G0[y0 + 1][x] !== skin && (x <= 4 || x >= 11)) G[y0 + 1][x] = c2; });
  P.push(() => { for (let y = 10; y <= 13; y++) for (let x = 0; x < 16; x++) { const c = G0[y][x]; if (c && c !== OL && c !== skin && !(y >= 11 && (x <= 3 || x >= 12))) G[y][x] = shade(c); } });
  P.push(() => { for (let y = 11; y <= 14; y++) for (let x = 0; x < 16; x++) { const c = G0[y][x]; if (c && c !== OL && (x <= 4 || x >= 11) && (c === skin || y >= 12)) G[y][x] = y === 14 ? c2 : c1; } });
  P.push(() => { for (let y = 14; y <= 15; y++) for (let x = 0; x < 16; x++) { const c = G0[y][x]; if (c && c !== OL && (y === 15 || x <= 6 || x >= 9)) G[y][x] = y === 15 ? c2 : c1; } });
  P.slice(0, upto).forEach(f => f()); G.back = clwBackCells(G0, h);   // §B6-1 背後的箭筒、水晶球、短刀不換色
  if (upto > 1 && h.cls === 'warrior' && clwStage(h) > 1) CLW_PAD.forEach(([x0, y, s]) => [...s].forEach((_, i) => { const c = G0[y][x0 + i]; if (c && c !== OL) G[y][x0 + i] = shade(c); }));   // 大肩甲跟衣服一起換色
  return G; }
function setDrawHero(g, G, x, yb, f, flip){ const W = kenWalk(G, f), dy = f % 2 === 0 ? 1 : 0;
  g.save(); if (flip) { g.translate(Math.round(x) * 2 + 16, 0); g.scale(-1, 1); }
  W.forEach((r, y) => r.forEach((c, xx) => { if (c) { g.fillStyle = c; g.fillRect(Math.round(x) + xx, yb - 17 + y, 1, 1); } }));
  [...(G.ex || []), ...(G.back || [])].forEach(([xx, y, c]) => { if (c) { g.fillStyle = c; g.fillRect(Math.round(x) + xx, yb - 17 + y + dy, 1, 1); } }); g.restore(); }
function setFullShow(h, z){ if (!h || h !== H()) return;
  const d = SET_D[z], line = pick(SET_SAY).replace('{set}', d.n);
  openPop(`<div class="tsfs" style="--s0:${d.c[0]};--s1:${d.c[1]};--s2:${d.c[2]}"><canvas width="150" height="84"></canvas><div class="tscard">${esc(d.n)}・湊齊了！</div><div class="tsbub">${esc(line)}</div></div>
    <div class="tsfsb">${setBarHtml(z, 4, { anim:1, noTip:1 })}</div><div class="f14 mu" style="text-align:center;margin-top:6px">點畫面可以直接看完</div>`, '套裝・湊齊了', IC('寶物', 2), true, 1);
  adj('mood', 6); adj('trust', 3); try { logLife(`穿上了一整套${d.n}`); } catch (e) {} try { ev('good', '套裝', `${h.name}湊齊了${d.n}：${setTxt([...d.b2, ...d.b4])}`); } catch (e) {} save();
  const box = $('mBox').querySelector('.tsfs'), cv = box.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const st = Math.max(1, Math.min(4, typeof ofStage === 'function' ? ofStage() : 1)), fk = 'office_' + st, F = typeof BFRONT !== 'undefined' && BFRONT[fk], im = typeof BFIMG !== 'undefined' && BFIMG[fk];
  const PT = Array.from({ length:14 }, (_, i) => ({ x:58 + (i * 37) % 36, y:72 - (i * 13) % 10, v:.012 + (i % 4) * .004, p:i * 70 })), t0 = performance.now(), Tw = 1500, Tl = 2000, Tp = 520, Ts = Tl + Tp * 4, Te = Ts + 1300;
  let skip = 0, raf = 0, said = 0;
  const frame = now => { if (!cv.isConnected) { cancelAnimationFrame(raf); return; } const t = skip ? Te + 2000 : now - t0;
    g.clearRect(0, 0, 150, 84); g.fillStyle = '#bfe3f2'; g.fillRect(0, 0, 150, 60); g.fillStyle = '#7bc061'; g.fillRect(0, 60, 150, 24); g.fillStyle = '#5c9a4a'; g.fillRect(0, 60, 150, 2); g.fillStyle = '#c9a26c'; g.fillRect(0, 66, 150, 8);
    if (F && im && im.complete && im.naturalWidth) { const hh = 56, w = F[0] * hh / F[1]; g.drawImage(im, Math.round(100 - w / 2), 66 - hh, Math.round(w), hh); }
    const hx = t < Tw ? -16 + (66 + 16) * (t / Tw) : 66, walking = t < Tw, f = walking ? Math.floor(t / 130) % 4 : 0;
    const upto = t < Tl ? 0 : Math.min(4, Math.floor((t - Tl) / Tp) + 1), spin = t >= Ts && t < Te, flip = spin ? Math.floor((t - Ts) / 160) % 2 === 1 : false;
    if (t >= Ts) { const k = Math.min(1, (t - Ts) / 400); g.strokeStyle = d.c[1]; g.lineWidth = 1; g.beginPath(); g.ellipse(hx + 8, 74, 4 + 10 * k, 1.5 + 2.5 * k, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = d.c[0]; g.beginPath(); g.ellipse(hx + 8, 74, 2 + 7 * k, 1 + 1.5 * k, 0, 0, Math.PI * 2); g.stroke();
      PT.forEach(p => { const a = ((t - Ts - p.p) * p.v) % 40; if (t - Ts < p.p) return; g.fillStyle = p.x % 2 ? d.c[0] : d.c[1]; g.fillRect(Math.round(p.x - 2), Math.round(p.y - a), d.fx === 'snow' || d.fx === 'bubble' ? 2 : 1, d.fx === 'straw' || d.fx === 'silk' ? 3 : 2); }); }
    setDrawHero(g, setGrid(h, z, upto), hx, 75, f, walking ? false : flip);
    if (upto > 0 && upto <= 4 && t < Ts) { const k = (t - Tl) % Tp; if (k < 180) { const ys = [[60, 66], [64, 72], [66, 74], [71, 76]][upto - 1]; g.fillStyle = 'rgba(255,255,255,' + (.7 - k / 260) + ')'; g.fillRect(hx - 1, ys[0] - 4, 18, ys[1] - ys[0]); } }
    if (t >= Te) { box.classList.add('tsend'); if (!said) { said = 1; try { say(line); } catch (e) {} } }
    if (t < Te + 2000) raf = requestAnimationFrame(frame); };
  box.onclick = () => { skip = 1; box.classList.add('tsskip'); };
  raf = requestAnimationFrame(frame); }

// ---------- 拍賣會偶爾一件套裝件（套-2） ----------
const setLotZ = () => [...Array(7).keys()].filter(z => z <= topZ() && !setDun(z)).pop();   // 拍賣會賣哪一區的：開到最遠、還沒有副本的那區；沒有就不賣
function setLot(h){ const z = setLotZ(), sl = pick(SET_SLOTS), it = mkItem(h, sl, z, chance(.3) ? 4 : 3); it.set = z;
  return { k:'set', it, n:`${SET_D[z].n}・${SLOT_N[sl]}`, d:`${ICOL[it.c].n}的套裝件（${ZONES[z].n}），標到放進事務所的套裝櫃`, base:ri(25, 45) * 100 }; }
