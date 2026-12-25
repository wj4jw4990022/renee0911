// §E3-1 §D3 §K總-6　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.53（四職業試跑、開發者 12/17 第 3 件選甲「兩個都補，先畫草圖」）：做藥水、強化補動畫（原本只有一行浮字；打造有敲鐵砧）
// 新畫的圖（藥瓶、煙）用 smith.js 的 pxArt：外框兩格粗。點畫面一下＝直接看結果
let CFX = null;   // 正在演的：{ T:[計時], wt, end() }
function cfxStop(){ if (!CFX) return; CFX.T.forEach(clearTimeout); clearInterval(CFX.wt); CFX = null; }
// v22.53（試跑）：動畫開始時小卡不縮：記住原本小卡的高度，動畫那幾秒撐住（下一張小卡打開就放掉，見 sim.js openPop 外面那層）
let CF_H0 = 0; const cfH0 = () => { const B = $('mBox'), M = $('mission'); CF_H0 = B && M && M.classList.contains('on') ? B.offsetHeight : 0; return CF_H0; };
function cfxRun(steps, end){ cfxStop(); const B = $('mBox'); if (B && CF_H0) B.style.minHeight = CF_H0 + 'px'; CF_H0 = 0; const st0 = 0, st = B.querySelector('.cfx'), C = CFX = { T:[], wt:0, done:[] };
  let over = false; const fin = () => { if (over) return; over = true; C.T.forEach(clearTimeout); clearInterval(C.wt); B.removeEventListener('click', skip, true); if (CFX === C) CFX = null; if (st && st.isConnected) end(); };
  const skip = e => { if (e.target.closest('#popX') || e.target.closest('.cfend')) return; e.stopPropagation(); e.preventDefault(); steps.forEach(([, f], i) => { if (C.done[i]) return; try { f(1); } catch (er) {} }); fin(); };   /* v22.53：已經演過的步驟不再跑一次 */
  B.addEventListener('click', skip, true); C.wt = setInterval(() => { if (!st || !st.isConnected) { over = true; C.T.forEach(clearTimeout); clearInterval(C.wt); B.removeEventListener('click', skip, true); if (CFX === C) CFX = null; } }, 400);
  steps.forEach(([ms, f], i) => C.T.push(setTimeout(() => { if (!over && st && st.isConnected) { C.done[i] = 1; f(0); } }, ms)));
  const last = Math.max(...steps.map(s => s[0])); C.T.push(setTimeout(fin, last + 350)); }

// ---------- 藥瓶：玻璃、軟木塞，液體高度 0～5 ----------
const CF_PC = [['#ff5f62', '#ffa09a'], ['#7fdc6a', '#c8f8b0'], ['#58b4f8', '#a8dcff']];   // 血量紅、體力綠、魔力藍（照藥水圖示的顏色）
const CF_ART = {};
function cfFlask(i, lv){ const k = i + '_' + lv; if (CF_ART[k]) return CF_ART[k]; const [dk, lt] = CF_PC[i], top = 24 - lv * 3;
  return CF_ART[k] = pxArt(22, 26, (x, y) => {
    if (y >= 1 && y <= 3 && x >= 8 && x <= 13) return y === 1 ? '#c8945e' : '#9a6a40';   // 軟木塞
    const neck = y >= 4 && y <= 9 && x >= 8 && x <= 13, d = Math.hypot(x - 10.5, y - 17), bulb = d <= 7.6 && y <= 24;
    if (!neck && !bulb) return null;
    if (lv > 0 && y >= top) return y === top ? lt : (x <= 7 && y < 21 ? lt : dk);   // 液體：最上面一排亮色
    if ((x === 6 || x === 7) && y >= 13 && y <= 18 || x === 9 && y >= 5 && y <= 8) return '#ffffff';   // 玻璃反光
    return '#dcecf2'; }); }
const cfSmoke = () => CF_ART.smoke || (CF_ART.smoke = pxArt(16, 11, (x, y) => { const a = Math.hypot((x - 5) / 1.1, y - 6) <= 4.3, b = Math.hypot((x - 10) / 1.1, y - 5) <= 4.6, c = Math.hypot(x - 7.5, y - 3.2) <= 2.8; return a || b || c ? (y <= 4 ? '#e4ded6' : '#b4aca2') : null; }));
const cfSparks = (n, r0, r1) => Array.from({ length:n }, (_, i) => { const a = -Math.PI * (.02 + .96 * i / (n - 1)), r = i % 2 ? r1 : r0; return `<i style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px"></i>`; }).join('');

// ---------- 做藥水：草藥一個個掉進瓶子 → 咕嘟咕嘟滿起來 → 噗！變成藥水 → 飛進他的包包，身上 +1（一次做多瓶：圖示旁寫 ×N、身上 +N）----------
// from：'pop'＝從診所做藥水小窗來的（演完回那張小窗）
function potAnim(h, i, from, n = 1){ const r = POT_RCP[i], pn = ['照顧', '體力藥水', '魔力藥水'][i], n1 = h[r.f] || 0, n0 = n1 - n, cnt = n > 1 ? ` ${n} 瓶` : '一瓶', pr = typeof npc === 'function' ? npc('priest') : null;
  const herbs = r.m.flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4);
  const mh0 = cfH0(); openPop(`<div class="cfx cfp" style="--pc:${CF_PC[i][0]};--pl:${CF_PC[i][1]}"><div class="cfgl"></div><div class="cfsp">${cfSparks(9, 46, 60)}</div>
      ${herbs.map((k, j) => `<span class="cfh" style="--hx:${(j - (herbs.length - 1) / 2) * 18}px;animation-delay:${j * .22}s">${matImgTag(k, 26)}</span>`).join('')}
      <img class="cff" src="${cfFlask(i, 0)}" alt=""><span class="cfpo">${IC(pn, 3)}${n > 1 ? `<b class="cfxn">×${n}</b>` : ''}</span>
      <div class="cfbb">${[0, 1, 2, 3, 4, 5].map(j => `<i style="--bx:${[-9, 4, -2, 8, -6, 1][j]}px;animation-delay:${j * .17}s"></i>`).join('')}</div><b class="cfk">咕嘟</b></div>
    <div class="cft">${pr && pr.alive ? `<span class="prf cfw">${pimg(pr)}</span>` : ''}<b class="cfmsg">${esc(pr && pr.alive ? pr.name : '祭司')}：草藥放進去……</b></div>
    <div class="cfbag"><span class="prf">${pimg(h)}</span><span>${esc(h.name)}身上的${r.n}</span><b class="cfn">${n0}</b><b class="cfadd">+${n}</b></div>
    <div class="cfend"></div>`, `藥水・做${r.n}${n > 1 ? ` ×${n}` : ''}`, '醫務室', true, 1);
  const B = $('mBox'), st = B.querySelector('.cfx'), fl = B.querySelector('.cff'), msg = B.querySelector('.cfmsg'), cn = B.querySelector('.cfn'), bag = B.querySelector('.cfbag'), nm = pr && pr.alive ? esc(pr.name) : '祭司';
  const lv = v => () => { fl.src = cfFlask(i, v); };
  cfxRun([
    [380, () => st.classList.add('cfin')],
    [720, lv(1)], [900, () => { lv(2)(); st.classList.add('cfboil'); msg.innerHTML = `${nm}：咕嘟咕嘟……`; }], [1080, lv(3)], [1260, lv(4)], [1440, lv(5)],
    [1850, () => { st.classList.remove('cfboil'); st.classList.add('cfdone'); msg.innerHTML = `做好${cnt}${r.n}！`; }],
    [2450, () => st.classList.add('cffly')],
    [2900, () => { cn.textContent = n1; bag.classList.add('cfbump'); }],
  ], () => { const can = POT_RCP[i] && (h[r.f] || 0) < POT_MAX && S.gold >= rcpG(r) && r.m.every(([k, n]) => ((S.mat || {})[k] || 0) >= n);
    B.querySelector('.cfend').innerHTML = `<div class="fgbt">${can ? `<button class="pb au smb" id="cfMore">再做一瓶</button>` : ''}<button class="pb au smb fgg" id="cfOk">好</button></div>`;
    const back = () => { if (from === 'pop' && typeof potCraftPop === 'function') potCraftPop(); else closeMission(); renderAll(); };
    $('cfOk').onclick = back; if ($('cfMore')) $('cfMore').onclick = () => { potCraft(i); renderAll(); }; }); }

// ---------- 強化（v22.53 改成只花金幣）：金幣叮叮掉進裝備 → 光點轉圈 → 「+N」跳出來（一定成功）
//   跳階（每 5 級）：放的素材一個個飛進去，光環轉更久、更亮，爆開（鐵砧上的裝備不畫星星，開發者 12/17：星星只在裝備圖示上）
//   貼卷軸：卷軸飄在上面攤開 → 光點轉圈 → 成功：那一行詞條亮起來、數字變大；沒成功：光滅、冒灰煙
// o：{ mode:'up'|'jump'|'scr', m0, m1, need, t, r }；back：演完按「好」回強化小卡
function upAnim(h, sl, it, o, back){ const I = fgImg(), f = it.f || 0, md = o.mode, jump = md === 'jump', scr = md === 'scr', st1 = md === 'add' ? 'xadd' : md === 'wash' ? 'cube' : '' /* §E1-5b：用加格石、洗鍊石，石頭飄下來 */, ok = scr ? o.r.ok : true;
  const fly = scr || st1 ? `<span class="cfs">${matImgTag(st1 || 's' + o.t, 34)}</span>`
    : jump ? (o.need || []).map((x, j) => `<span class="cfm" style="--mx:${(j ? 1 : -1) * 46}px;animation-delay:${.15 + j * .25}s">${matImgTag(x.k, 28)}</span>`).join('')
    : [0, 1, 2].map(j => `<span class="cfc" style="--cx:${[-26, 0, 26][j]}px;animation-delay:${.1 + j * .18}s">${IC('金幣', 2)}</span>`).join('');
  const X = it.x || [], line = scr && o.r ? `${statTxt(o.r.k, o.r.v0)} → <b>${statTxt(o.r.k, o.r.v1)}</b>${o.p1 > o.p0 + .005 ? `　戰力 ${pwN(o.p0, 1)} → <b>${pwN(o.p1, 1)}</b>` : ''}` : o.m0 && o.m1 ? `${o.m0} → <b>${o.m1}</b>` : '';
  const mh0 = cfH0(); openPop(`<div class="cfx cfu${ok ? ' cfok' : ' cfno'}${jump ? ' cfjp' : ''}${jump && f >= 10 ? ' cf10' : ''}"><div class="cfgl"></div><div class="cfsp">${cfSparks(jump ? 15 : 11, 54, jump ? 82 : 70)}</div>
      <div class="cfr">${[0, 1, 2, 3, 4, 5].map(j => `<i style="--a:${j * 60}deg"></i>`).join('')}</div>
      <span class="cfi">${gearImg(h, sl, Object.assign({}, it, { set:null, f:0 }), 48)}</span><img class="fga cfa" src="${I.anv}" alt="">
      ${fly}${[0, 1, 2].map(j => `<img class="cfsm" style="--sx:${[-22, 6, 26][j]}px;animation-delay:${j * .18}s" src="${cfSmoke()}" alt="">`).join('')}
      ${scr || md === 'wash' ? '' : `<b class="cfplus">${st1 ? '多 1 次' : `+${f}`}</b>`}${jump ? `<b class="cfjt">跳階！</b>` : ''}</div>
    <div class="cft"><b class="cfmsg">${scr ? `${esc(SCR_N[o.t])}貼上去……` : md === 'add' ? '加格石放上去……' : md === 'wash' ? '洗鍊石放上去……' : jump ? '素材放上去……' : '老葛敲打中……'}</b></div>
    <div class="cfst">&nbsp;</div><div class="cfend"></div>`, `${scr ? '貼卷軸' : md === 'add' ? '加格' : md === 'wash' ? '洗鍊' : jump ? '跳階' : '強化'}・${typeof smSlN === 'function' ? smSlN(h, sl) : ''}`, IC('鐵匠', 2), true, 1);
  const B = $('mBox'), st = B.querySelector('.cfx'), msg = B.querySelector('.cfmsg'), T = jump ? 1.5 : 1;
  cfxRun([
    [Math.round(450 * T), () => st.classList.add('cfin')],
    [Math.round(1000 * T), () => { st.classList.add('cfspin'); msg.textContent = '……'; }],
    [Math.round(2100 * T), () => { st.classList.remove('cfspin'); st.classList.add('cfres');
      msg.innerHTML = !ok ? '<span class="mu">沒成功，裝備沒事，次數也沒少</span>' : md === 'wash' ? '<span class="cg">抽好了！</span>' : md === 'add' ? '<span class="cg">成功！</span>可以再多貼 1 次' : `<span class="cg">${jump ? '跳階成功！' : '成功！'}</span>${scr ? '詞條變強了' : esc(itemName(h, it))}`;
      if (ok && line) B.querySelector('.cfst').innerHTML = line;   // 結果出來才寫變多少
      if (ok && !st1) gladSay(pickS(jump ? ['整個不一樣了！', '這把……在發光！', '謝啦老闆！跳上去了！'] : ['亮起來了！', '這下更順手了', '謝啦老闆！'])); }],
  ], () => { if (md === 'wash') { back && back(); return; }   /* 洗鍊：直接接著選新的或舊的 */ B.querySelector('.cfend').innerHTML = `<div class="fgbt"><button class="pb au smb" id="cfOk">好</button></div>`; $('cfOk').onclick = () => { renderAll(); back && back(); }; }); }
