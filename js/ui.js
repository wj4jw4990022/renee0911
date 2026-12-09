// 勇者經紀人 · ui.js：介面：上方資訊、對話、底部選單各分頁、設定
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 介面 =================
// v17.57 新介面零件：圖示（ART.ui，設計稿 design/ui）、點圖示跳說明框
// IC('金幣', 2) → 放大 2 倍的像素圖示；gray=1 變灰（不能按／空格）
function IC(n, sc = 2, gray){ const u = ART.ui[n]; if (!u) return ''; return `<img class="ic${gray ? ' gy' : ''}" src="${u[2]}" width="${u[0] * sc}" height="${u[1] * sc}" alt="${n}" draggable="false">`; }
// v20.22：「小地圖」圖示（摺起來的地圖，16×16 像素，畫風同其他圖示）
(() => { try { const R = ['................','..aaaa.aaaa.aaa.','.abbbbacccca2ba.','.abbbbacccca2ba.','.ab33bac2ccabba.','.abb3bacc2caab..','.abbb3acc22ab3a.','.abbbbac2cc3bba.','.ab2bbacc3cabba.','.ab22bacccca33a.','.abbb3a3cccabba.','.abbbbacccca2ba.','.abbbbacccca2ba.','..aaaa.aaaa.aaa.','................','................'],
  P = { a:'#3f2631', b:'#f3dca0', c:'#e2c27a', '2':'#5aa046', '3':'#d8402e' }, c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  R.forEach((r, y) => [...r].forEach((k, x) => { if (P[k]) { g.fillStyle = P[k]; g.fillRect(x, y, 1, 1); } })); ART.ui['地圖'] = [16, 16, c.toDataURL()]; } catch (e) {} })();
// 說明框文字：圖示名 → [名稱, 一行說明]。畫面上只放圖示＋數字，點一下才看說明
const TIP = {
  '金幣':['金庫', '事務所現在有的錢'], '名聲':['名聲', '勇者的名氣，越高委託越好'], '心情':['心情', '太低會不想出門、亂發脾氣'], '體力':['體力', '出任務會消耗，休息補回來'],
  '壓力':['壓力', '太高容易生病、出事'], '信任':['信任', '他有多相信你這個經紀人'], '戰力':['戰力', '武器加防具加等級的強度'], '防具':['防具', '越好越不容易受傷'],
  '時間':['時間', '還剩多久'], '危險':['危險', '骷髏越多越可能回不來'], '口碑':['口碑', '外界對事務所的評價'], '代表作':['代表作', '旗下勇者拿過的大成就'],
  '經驗':['經驗', '滿了就升級'], '下降':['每月開銷', '每個月固定花掉的錢'], '鎖':['還沒看出來', '相處久一點才知道'],
};
const TIPA = (n, nm, d) => { const t = TIP[n] || [nm || n, d || '']; return ` data-tip="${esc(n + '|' + (nm || t[0]) + '|' + (d || t[1]))}"`; };
const setH = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } };   // 一樣就不重畫（圖示是 data URL，重畫會閃）
document.querySelectorAll('[data-ic]').forEach(e => { e.outerHTML = IC(e.dataset.ic, +(e.dataset.sc || 1)); });
// v19.35（K4-0 定案草圖 01-01）：書籤四個圖示照草圖的畫素圖（外框 #3f2631），平常圖示塗書籤色、翻開的那條圖示塗淡卡其
const TAB_PX = {
  he:['...####....', '..#yyyy#...', '..#ysys#...', '..#yyyy#...', '...####....', '..#rrrr#...', '.#rrrrrr#..', '.#rrrrrr#..', '.########..'],
  case:['.########.', '.#wwwwww#.', '.#w####w#.', '.#wwwwww#.', '.#w###ww#.', '.#wwwwww#.', '.#w####w#.', '.#wwwwww#.', '.########.'],
  office:['....##....', '...#rr#...', '..#rrrr#..', '.#rrrrrr#.', '##########', '.#wwwwww#.', '.#ww##ww#.', '.#ww#bw#.', '.########.'],
  store:['##########', '#bbbbbbbb#', '##########', '#bbb##bbb#', '#bbb##bbb#', '#bbbbbbbb#', '#bbbbbbbb#', '##########'],
  gear:['...#..#...', '..######..', '.##gggg##.', '##gg##gg##', '.#g#..#g#.', '.#g#..#g#.', '##gg##gg##', '.##gggg##.', '..######..', '...#..#...'],
  hour:['#########', '.#######.', '..#####..', '...###...', '....#....', '...###...', '..#####..', '.#######.', '#########'],
  menu:['#########', '#########', '.........', '#########', '#########', '.........', '#########', '#########'],
  bell:['....##....', '...#yy#...', '..#yyyy#..', '..#yyyy#..', '.#yyyyyy#.', '.#yyyyyy#.', '##########', '....##....', '....##....'],
};
function tabPx(name, col){ const R = TAB_PX[name], w = Math.max(...R.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = R.length; const g = c.getContext('2d');
  R.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = ch === '#' || ch === 's' ? '#3f2631' : col; g.fillRect(i, j, 1, 1); })); return [c.toDataURL(), w, R.length]; }
try { const css = []; [['hero', 'he', '#b0704a'], ['quest', 'case', '#4a6a8a'], ['office', 'office', '#c98a1c'], ['gear', 'store', '#3c8c46'], ['menu', 'menu', '#f8c844']].forEach(([t, nm, col]) => {
    const [off, w, h] = tabPx(nm, col), [on] = tabPx(nm, '#e2d2aa');
    css.push(`#app nav button[data-t="${t}"] .tbi{width:${w * 3}px;height:${h * 3}px;background-image:url(${off})}#app nav button[data-t="${t}"].on .tbi{background-image:url(${on})}`); });
  [['bSet', 'gear', '#bebec8'], ['bell', 'bell', '#fac846']].forEach(([id, nm, col]) => { const [u, w, h] = tabPx(nm, col), el = $(id) && $(id).firstElementChild; if (el) el.outerHTML = `<span class="tpx" style="width:${w * 3}px;height:${h * 3}px;background-image:url(${u})"></span>`; });   // 右上齒輪、鈴鐺也照草圖的畫素圖
  const st = document.createElement('style'); st.textContent = css.join(''); document.head.appendChild(st); } catch (e) {}
[['pGold', '金幣|金庫|事務所現在有的錢'], ['pFame', '名聲|名聲|勇者的名氣，越高委託越好']].forEach(([id, t]) => { const e = $(id); if (e) e.setAttribute('data-tip', t); });   // v19.12：pGold 第 2 批已拿掉，找不到不要整支停掉
// 「正在做什麼」前面的圖示
function actIc(h, t){
  if (/睡|休息|臥床|躺|擺爛|診所/.test(t)) return '休息';
  if (h.act === 'hunt' || /打|魔王|對決/.test(t)) return '戰力';
  if (h.act === 'mission') return '任務';
  if (/路上|出發|馬車|傳送/.test(t)) return '商隊';
  if (/大會|鬥技|比賽/.test(t)) return '代表作';
  if (['gone', 'private', 'dying', 'strike'].includes(h.act)) return '驚嘆';
  return '村子';
}
function placeAt(bx, el){   // 小框放在被點的東西下面（放不下就上面），箭頭指著它
  const app = $('app').getBoundingClientRect(), r = el.getBoundingClientRect();
  bx.classList.add('on'); const w = bx.offsetWidth * UIZ, h = bx.offsetHeight * UIZ, cx = r.left + r.width / 2 - app.left;
  const x = clamp(cx - w / 2, 8, app.width - w - 8), below = r.bottom - app.top + h + 14 < app.height;
  bx.style.left = x / UIZ + 'px'; bx.style.top = (below ? r.bottom - app.top + 10 : r.top - app.top - h - 10) / UIZ + 'px';
  bx.classList.toggle('up', !below); bx.querySelector('.tar').style.left = clamp(cx - x, 12, w - 12) / UIZ + 'px';
}
function popAt(el, html){ const bx = $('popbox'); bx.innerHTML = html + '<i class="tar"></i>'; placeAt(bx, el); }
document.addEventListener('click', e => { const p = $('popbox'); if (p && p.classList.contains('on') && !p.contains(e.target) && !(e.target.closest && e.target.closest('[data-np]'))) p.classList.remove('on'); }, true);
function showTip(el){
  const [n, nm, d] = el.dataset.tip.split('|'), bx = $('tipbox'), app = $('app').getBoundingClientRect(), r = el.getBoundingClientRect();
  bx.innerHTML = `<div class="tbr">${IC(n, 2)}<b>${esc(nm)}</b></div>${d ? `<div class="tbd">${esc(d)}</div>` : ''}<i class="tar"></i>`;
  bx.classList.add('on'); const w = bx.offsetWidth * UIZ, h = bx.offsetHeight * UIZ, cx = r.left + r.width / 2 - app.left;
  const x = clamp(cx - w / 2, 8, app.width - w - 8), below = r.bottom - app.top + h + 14 < app.height;
  bx.style.left = x / UIZ + 'px'; bx.style.top = (below ? r.bottom - app.top + 10 : r.top - app.top - h - 10) / UIZ + 'px';   // 說明框自己也縮放，位置要除回去
  bx.classList.toggle('up', !below); bx.querySelector('.tar').style.left = clamp(cx - x, 12, w - 12) / UIZ + 'px';
}
document.addEventListener('click', e => {   // 點有 data-tip 的東西＝看說明；點別的地方＝關掉
  const t = e.target.closest && e.target.closest('[data-tip]');
  if (t) { e.stopPropagation(); showTip(t); } else $('tipbox').classList.remove('on');
}, true);
const ACT_TXT = h => ({
  idle:'在村子裡閒晃', rest:'在家休息', post:`在${(typeof OUTPOST_N !== 'undefined' && OUTPOST_N[h.postZ]) || '據點'}過夜`, home:heroMap(h) === 'vil' ? '回家中' : '正在回村子的路上',   // v17.107：已經在村子裡就不要寫「回村子的路上」
  bed:`臥床養傷（還要 ${h.bedDays + 1} 個月）`, slack:'整天躺著擺爛', strike:'罷工中，不肯出門',
  drink:'在酒館', mission:typeof mLine === 'function' ? mLine(h) : `出任務：${h.mission ? h.mission.n : ''}`, gone:'不知道去了哪裡', private:'失聯中', side:'在接外快（沒經過你）', visit:'回老家探望爸媽', train:'跟教練特訓', dying:'倒下了',
  hunt:huntTxt(h), dead:'已離世', retired:'已退休', left:'已離開',
}[h.act] || '');
// v17.93：狀態跟著人在哪裡：還在村子裡＝準備出門／走去；人已到場才寫「在草原打野豬」；收工了就寫收工回家
function huntTxt(h){ if (h.zone < 0) return '打怪'; const Z = ZONES[h.zone], hr = hourOf();
  if (hr >= 17.5) return '收工回家';
  if (heroMap(h) === 'vil') return hr < 7 ? '準備出門' : `走去${Z.n}`;
  const [x0, y0, x1, y1] = Z.rect; if (h.x < x0 - 2 || h.x > x1 + 14 || h.y < y0 - 2 || h.y > y1 + 2) return `走去${Z.n}`;
  const tg = h.target, at = `${Z.n} ${'①②③④'[h.cell || 0] || ''}・`; if (tg && tg.elite) return `${at}和${tg.mimic ? '寶箱怪' : '強敵'}對戰`;   // v19.36（定案草圖 01-01）：寫成「森林 ①・打蘑菇怪」
  // v20.43（開發者「顯示走去草原打野豬，但第一層根本沒野豬」）：還沒鎖定時寫身邊最近那隻（畫面上就是這層的怪），不再用路線的代表怪
  let m = tg && tg.ph != null ? tg : null; if (!m && typeof mons !== 'undefined') { let bd = 1e9; mons.forEach(o => { if (o.z === h.zone && o.ph != null) { const d = Math.abs(o.x - h.x); if (d < bd) { bd = d; m = o; } } }); }
  return `${at}打${m && MON_NAMES[h.zone] ? MON_NAMES[h.zone][monIdx(m)] : '怪'}`; }   // v17.107：寫正在打的那隻
function chipsOf(h){
  const c = [];
  if (h.burn > 70) c.push(['r', '倦怠']); else if (h.burn > 45) c.push(['o', '有點倦']);
  if (h.sta < 20) c.push(['r', '很累']); else if (h.sta < 40) c.push(['o', '有點累']); else if (h.sta > 80) c.push(['g', '精神好']);
  if (h.mood < 15) c.push(['r', '低潮']); else if (h.mood < 35) c.push(['o', '有點煩']); else if (h.mood > 75) c.push(['g', '開心']);
  if (h.stress > 85) c.push(['r', '快崩潰']); else if (h.stress > 60) c.push(['o', '緊繃']);
  if (h.trust < 15) c.push(['r', '想解約']); else if (h.trust < 35) c.push(['o', '不太信你']); else if (h.trust > 70) c.push(['g', '信任你']);
  if (h.health < 40) c.push(['r', '身體很差']); else if (h.health < 65) c.push(['o', '身體欠佳']);
  if (h.bedDays > 0) c.push(['o', '受傷']);
  h.perks.filter(p => PERKS[p].bad).forEach(p => c.push(['o', PERKS[p].n + (p === 'lame' && h.aid ? `（${['', '拐杖', '義足'][h.aid]}）` : '')]));
  if (h.wallet < 10) c.push(['o', '沒錢了']);
  if (h.jailed) c.push(['r', '服刑中']); if (h.wanted) c.push(['r', '通緝中']); if (h.record) c.push(['o', '有前科']); if (h.addict) c.push(['r', '魔藥成癮']);
  if (h.reform) c.push(['g', h.reform.st === 2 ? '改過・穩定期' : '想改過']); else if ((h.vice || 0) >= 2 && h.trust >= 40) c.push(['o', VICE_N[h.vice]]);
  c.push(['', `${TRAITS[h.trait].n}・${TRAITS[h.trait2].n}`]);
  return c;
}
function renderAlerts(){
  const h = H(), a = [];
  if (cloud.remote && (cloud.remote.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cloud.remote.gen !== S.gen || cloud.remote.day !== S.day)) a.push(['r', '雲端有比較新的存檔', 'set', 'set']);
  if (S.gold < 0) a.push(['r', `金庫赤字 ${fmt(S.gold)}`, 'office', 'main']);
  const due = S.agTasks.filter(o => o.until - S.day <= 2).length + S.queue.filter(it => it.until && it.until - S.day <= 1).length;
  if (due) a.push(['r', `${due} 個任務快到期`, 'quest', 'due']);
  if (!S.queue.length && !['dead', 'retired', 'left'].includes(h.act)) a.push(['', '排程是空的', 'quest', 'queue']);
  else if (S.queue.length) a.push(['g', `排程 ${S.queue.length}/${Q_MAX}：下一個「${S.queue[0].n}」`, 'quest', 'queue']);
  if (false && 11 - S.day % 12 + 1 <= 3) a.push(['r', `年度配額 ${yr().mis}/${quotaNeed()}，剩 ${11 - S.day % 12 + 1} 個月`, 'quest', 'queue']);
  if (S.contract && S.contract.done < S.contract.need && S.contract.until - S.day <= 3) a.push(['r', `代言合約 ${S.contract.done}/${S.contract.need}，剩 ${S.contract.until - S.day} 個月`, 'quest', 'queue']);
  if (S.agTasks.some(t => t.exam)) a.push(['', '升格考核可以接了', 'quest', 'ag']);
  (S.bizBack || []).forEach(e => a.push(['r', `跑業務帶回的案子：${e.c.n.replace(/^[^：]*：/, '')}（剩 ${Math.max(0, e.until - S.day)} 天決定）`, 'quest', 'biz']));   // v19.9
  if ((S.po || []).some(c => c.until - S.day <= 1)) a.push(['r', '商會採購單快到期', 'quest', 'biz']);
  if (S.mt && S.mt.caravan) a.push(['g', '商隊來了', 'caravan']);
  if (S.mt && S.mt.elite) a.push(['', `${ZONES[S.mt.elite.z].n}有精英怪`, 'map', S.mt.elite.z]);
  if (h.wish) a.push(['', `心願：${h.wish.n.replace(/^想/, '')}（剩 ${Math.max(0, h.wish.until - S.day)} 個月）`, 'hero', 'state']);
  if ($('dQuest').classList.contains('on') && S.agTasks.length) a.push(['', `新的事務所任務 ${S.agTasks.length}`, 'quest', 'ag']);
  const up = S.build ? [] : Object.keys(OFFICE).filter(k => (S.office[k] || 0) < officeMax(k) && S.gold >= officeCost(k, S.office[k] || 0) * 1.5);
  if (up.length) a.push(['g', `有設施可以升級`, 'office', 'fac9']);
  if (S.hireC) a.push(['', `有 ${S.hireC.length} 個人來應徵助理`, 'office', 'asst']);   // v19.10
  const key = a.map(x => x[1]).join('|');
  if (key === renderAlerts.k) return; renderAlerts.k = key;
  // v19.30（定案草圖 07-02 待辦）：鈴鐺下面掉下一張清單，分三段（要你決定粉紅、快到期黃、好消息綠），每條小圖示＋右邊剩幾天小牌
  const sec = x => /跑業務帶回|應徵|考核|雲端|赤字|排程是空|新的事務所任務/.test(x[1]) ? 'd' : /快到期|剩 \d+ ?(個月|天)|心願|代言/.test(x[1]) ? 'w' : x[0] === 'g' || /精英怪|商隊/.test(x[1]) ? 'g' : 'd';
  const SEC = [['d', '要你決定', '驚嘆'], ['w', '快到期', '時間'], ['g', '好消息', '打勾']];
  $('alerts').innerHTML = `<div class="alh"><b>待辦（${a.length} 件）</b><small>點一條直接去那裡</small></div>` + SEC.map(([k, n, ic]) => { const L = a.map((x, i) => [x, i]).filter(([x]) => sec(x) === k); if (!L.length) return '';
    return `<div class="als">${n}</div>` + L.map(([x, i]) => { const m = x[1].match(/[（(]?剩 ?(\d+) ?(個月|天)[^）)]*[）)]?/), t = m ? x[1].replace(m[0], '').trim() : x[1];
      return `<button class="al al${k}" data-al="${i}"><span class="ali">${IC(ic, 2)}</span><span class="alt">${esc(t)}</span>${m ? `<span class="alb">剩 ${m[1]} ${m[2]}</span>` : ''}</button>`; }).join(''); }).join('');
  const bn = $('bellN'), urg = a.some(x => x[0] === 'r'); bn.textContent = a.length; bn.className = a.length ? 'on' + (urg ? ' r' : '') : '';
  $('alerts').querySelectorAll('[data-al]').forEach(b => b.onclick = () => { const x = a[+b.dataset.al]; $('alerts').classList.remove('open'); $('bell').classList.remove('open'); if (x[2] === 'caravan') openCaravan(); else if (x[2] === 'map') { userView = ZONES[x[3]].map; viewMan = performance.now(); } else openSheet(x[2], x[3]); });
}
const FXM = { s:null, g:0, f:0, ga:0, fa:0, t:0 };   // v17.29：金庫、名聲變多時在勇者頭上跳字（攢一下再跳，避免太吵）
function fxMoney(){
  if (FXM.s !== S) { FXM.s = S; FXM.g = S.gold; FXM.f = S.fame; FXM.ga = FXM.fa = 0; return; }
  const dg = S.gold - FXM.g, df = Math.round(S.fame) - Math.round(FXM.f); FXM.g = S.gold; FXM.f = S.fame;
  if (dg > 0) FXM.ga += dg; if (df > 0) FXM.fa += df;
  const now = performance.now(); if (now - FXM.t < 1200 || (typeof HFX !== 'undefined' && HFX && HFX.kill && now - HFX.t < 480)) return; FXM.t = now;   // v17.35：打怪的錢等怪物倒下才跳
  if (FXM.ga >= 1) fxPop(`+${fmt(FXM.ga)} 金`, 'gold'); if (FXM.fa >= 1) fxPop(`+${fmt(FXM.fa)} ★`, 'fame'); FXM.ga = FXM.fa = 0;
}
function renderTop(){
  const h = H(); renderAlerts(); fxMoney();
  updBadges(h);
  $('gold').textContent = fmt(S.gold); $('fame').textContent = fmt(Math.round(S.fame));
  setH($('bars'), [['體力', h.sta, '#43c878']].map(([n, v, c]) => `<span class="bi"${TIPA(n)}>${IC(n, 1)}<i><b style="width:${Math.round(clamp(v, 0, 100))}%;background:${c}"></b></i></span>`).join(''));
  { const hr = hourOf(), H24 = Math.floor(hr) % 24, mo = S.day % 12;   // v19.0：資訊牌（K2-4）：季節＋月、錢、天氣・時段
    $('date').textContent = `第 ${Math.floor(S.day / 12) + 1} 年 ${mo + 1} 月`;   // v20.76（開發者 12/7 檢查清單 A6「要顯示ＸＸ年ＸＸ月」）：季節移到天氣前面
    $('wx').textContent = `${['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][mo]}・${{ rain:'雨', snow:'雪', storm:'颱風' }[S.weather] || '晴'}・${H24 < 5 ? '深夜' : H24 < 11 ? '早上' : H24 < 13 ? '中午' : H24 < 18 ? '下午' : H24 < 22 ? '晚上' : '深夜'}`;   // v20.99（12/8 試跑：半夜寫「中午」）：0～5 點原本掉到「中午」
    if (typeof drawMe === 'function') drawMe($('meFace')); }
  const mk0 = menuMul(), sp = !S.paused && mk0 < 1 ? (mk0 ? '慢' : '停') : S.speed > 1 ? '×' + S.speed : '';
  setH($('bSpeed'), IC('快轉', 2) + (sp ? `<small>${sp}</small>` : '')); setH($('bPause'), IC(S.paused ? '播放' : '暫停', 2)); $('bPause').classList.toggle('on', !!S.paused);
  $('hname').textContent = h.name;
  $('hsub').textContent = `Lv${h.lv}`;
  let at0 = (tourRound() >= 0 ? tourTxt() : vCarry() ? '受傷了，被擡回村子' : legTxt(h) ? legTxt(h) : vWalkTxt(h) ? vWalkTxt(h) : routineTxt(h) ? routineTxt(h) : lzTxt(h) ? lzTxt(h) : mPhase(h) && mPhase(h) !== 'work' && mPhase(h) !== 'slot' ? mTxt(h) : sleeping() ? (h.act === 'drink' ? '喝醉了，在酒館趴著睡' : '在家睡覺') : hourOf() >= 18.5 && ['idle', 'home'].includes(h.act) ? '晚上在村子裡放鬆' : ACT_TXT(h));
  if (['idle', 'rest', 'home', 'slack', 'drink', 'train', 'strike', 'side'].includes(h.act) && heroMap(h) !== 'vil' && !legTxt(h) && tourRound() < 0) at0 = '回村子的路上';   // v18.10：收工後人還在野外，不寫「在村子裡閒晃」「在家休息」
  if (mPhase(h) === 'work' && SCN && !SCN.off) { const c = scnCnt(); if (c && !at0.includes(c)) at0 += ' · ' + c; }   // v18.53：任務那行已經有進度就不再加   // v17.9：進度數字
  { const z = h.act === 'hunt' && h.zone >= 0 ? h.zone : -1, m = h.act === 'mission' && h.mission ? h.mission : null, at = at0; let extra = '';
    if (m && m.days > 1) { const pg = clamp(1 - (h.actDays - 1 + S.t / DAY_SEC) / m.days, 0, 1); extra = `<i class="apg"><b style="width:${Math.round(pg * 100)}%"></b></i>`; }
    { let me = $('meRow'); const o = S.agOut; if (!me) { me = document.createElement('div'); me.className = 'act'; me.id = 'meRow'; me.innerHTML = '<span class="pb" id="mew"><i class="hdot me"></i><span id="meT"></span></span>'; $('tcol').insertBefore(me, $('actRow')); }   // v19.36（定案草圖 02-08 二）：你出門時，資訊牌下面多一條「你：在哪做什麼」
      me.hidden = true; if (typeof meSetup === 'function') meSetup(); if (o && typeof BIZ !== 'undefined') $('meT').textContent = agName() + '：' + (o.k === 'class' ? `上課：${AG_CLASS[o.sk]}` : `${BIZ[o.k].n}・${BIZ_ACT[o.a]}`); }
    { const pt = typeof pipTxt === 'function' ? pipTxt(h) : ''; setH($('act'), esc(h.name) + '：' + esc(pt || at) + (pt ? '' : extra)); } setH($('actI'), IC(actIc(h, at), 2)); $('ztag').style.display = 'none'; }   // v20.85：屋內大畫面時寫在做什麼（原本小窗下面那行）   // v19.39（開發者 12/6 02:00）：寫勇者名字
  drawFace($('face'), undefined, true);   // 表情泡泡放頭像右上角，不蓋臉
  if (typeof renderCaps === 'function') renderCaps();
  if (typeof bigTick === 'function') try { bigTick(); } catch (e) { console.error(e); }
  if (typeof procTick === 'function') procTick();
}
let feedN = 0;
const FF = [['hero', '對話', '說話'], ['ev', '動態', '驚嘆'], ['mail', '信', '近況']];   // v19.2：紀錄三個小標籤（K4-5c 甲）   // v17.58：篩選只放圖示
const ffOk = m => { const f = ['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero'; return f === 'hero' ? m.k === 'hero' || m.k === 'me' || m.k === 'big' || m.k === 'npc' : f === 'mail' ? /信/.test(m.g || '') : m.k.startsWith('ev') && !/信/.test(m.g || ''); };
const bigOpenSet = new Set();
// v19.36（定案草圖 07-03 甲、07-04 甲）：動態一件一格，左邊圖示照是什麼事
function evIcon(m){ const g = (m.g || '') + (m.t || ''), h = H();
  if (/強敵|魔王|精英|打倒/.test(m.g || '') && typeof monPic === 'function') { const z = h && h.zone >= 0 ? h.zone : 0; return monPic(z, 0, true, 28); }
  const k = /改變|心裡話|個性|謹慎|好勝/.test(g) ? '心情' : /金|錢|收入|報酬|醫藥費|收支|薪水/.test(m.g || '') ? '金幣' : /朋友|交情|人際|戀|婚/.test(m.g || '') ? '人際' : /助理|加工|鐵匠|素材|打造|強化/.test(m.g || '') ? '鐵匠'
    : /前代|歷代|祝賀|坐坐/.test(m.g || '') ? '歷代' : /名聲|口碑|醜聞/.test(m.g || '') ? '名聲' : /寶|禮物/.test(m.g || '') ? '寶物' : /受傷|生病|病|傷/.test(m.g || '') ? '生病' : /good/.test(m.k) ? '打勾' : '驚嘆';
  return IC(k, 2); }
const mailWho = m => { const t = m.t || '', w = t.match(/^(.+?)(?:寄來|從|留了)/); return w ? w[1] : (m.g || '信'); };
const mailQ = m => { const q = (m.t || '').match(/「([\s\S]*)」/); return q ? q[1] : (m.t || ''); };
function mailOpen(i){ const m = S.msgs[i]; if (!m) return; m.rd = 1; const who = mailWho(m).replace(/（.*?）/, ''), lines = mailQ(m).split(/(?<=[，。！？])/).filter(Boolean).reduce((a, x) => { if (a.length && (a[a.length - 1] + x).length <= 15) a[a.length - 1] += x; else a.push(x); return a; }, []);   // 點一封信：攤開一張信紙（定案草圖 07-03 甲：信），點一下收起
  let d = $('ltrov'); if (!d) { d = document.createElement('div'); d.id = 'ltrov'; $('chat').appendChild(d); d.onclick = () => d.remove(); }
  d.innerHTML = `<div class="ltr"><b class="ltt">${esc(who)}的信</b><div class="ltl">${esc(agName())}老闆：</div>${lines.map(l => `<div class="ltl">${esc(l)}</div>`).join('')}<div class="ltl lts">${esc(who)}</div></div>`; renderFeed(); }
function renderFeed(){
  const f = $('feed');
  setH($('ff'), FF.map(([k, n, ic]) => `<button class="pb fbtn${(['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero') === k ? ' g' : ''}${k === 'mail' && S.msgs.some(m => /信/.test(m.g || '') && !m.rd) ? ' nw' : ''}" data-ff="${k}" aria-label="${n}"><b>${n}</b></button>`).join(''));
  $('ff').querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { S.feedF = b.dataset.ff; renderFeed(); f.scrollTop = S.feedF === 'hero' ? f.scrollHeight : 0; });   // v19.79：對話從最下面（最新）看起
  const h = H(), FFk = ['hero', 'ev', 'mail'].includes(S.feedF) ? S.feedF : 'hero', all = S.msgs.map((m, i) => Object.assign({ i }, m)).filter(ffOk).slice(-60);
  const per = m => m.hr == null ? '' : clockTxt(m.hr).split(' ')[0], when = m => m.d !== S.day ? (S.day - m.d === 1 ? '昨天' : typeof ym === 'function' ? ym(m.d) : '') : per(m);
  let html = '';
  if (FFk === 'hero') {   // 對話：同一段（同一天、同時段、同地點）照先後；v19.79（開發者 12/6「對話應該是最下面是最新的，像 LINE 一樣」）段和段也照先後，最新的在最下面
    const segs = []; let cur = null;
    all.forEach(m => { if (m.bg && m.k !== 'big') { const c = segs.length ? segs[segs.length - 1] : null; if (c && c.big === m.bg) c.L.push(m); return; }
      const key = m.d + '|' + per(m) + '|' + (m.loc || ''); if (m.k === 'big') { cur = { key:'big' + m.id, head:m, L:[m], big:m.id }; segs.push(cur); cur = null; return; }
      if (!cur || cur.key !== key) { cur = { key, head:m, L:[] }; segs.push(cur); } cur.L.push(m); });
    const youSaid = id => { const L = S.msgs.filter(x => x.bg === id && x.k === 'me'); return L.length ? L[L.length - 1].o || L[L.length - 1].t : ''; };   // v20.89：寫原本的選項（訊息列裡是加了語助詞的說法）
    const row = m => m.k === 'hero' ? `<div class="mrow"><span class="mav">${pimg(h)}</span><div class="msg hero"><b class="cn">${esc(h.name)}</b>${esc(m.t)}</div></div>` : m.k === 'npc' ? `<div class="mrow"><span class="mav">${pimg(whoP(m.w))}</span><div class="msg hero"><b class="cn">${esc((m.w && m.w.n) || '')}</b>${esc(m.t)}</div></div>` : `<div class="msg me"><b class="cn">${esc(agName())}</b>${esc(m.t)}</div>`;   // v20.89（開發者 12/8 選甲）：名字不用「：」，小字放在框裡第一行（你說的話也有名字，像別人在跟你講話）　v20.85：別人說的話（村長、記者……）也有頭像名字
    let prevKey = null;
    html = (all.length ? '<div class="ffoot">往上滑看更早的日子</div>' : '') + segs.map(sg => { const m = sg.head, dk = m.d + '|' + per(m) + '|' + (m.loc || ''), dv = dk !== prevKey ? `<div class="mdiv">— ${m.d !== S.day ? when(m) + '・' : ''}${per(m)}${m.loc ? '・' + esc(m.loc) : ''} —</div>` : ''; prevKey = dk;
      if (sg.big) { const op = bigOpenSet.has(sg.big), ys = youSaid(sg.big);
        return dv + `<div class="msg bigc" data-big="${sg.big}" role="button" aria-expanded="${op}"><b>大事：${esc(m.t)}　${op ? '收起' : '展開 ›'}</b><small>${ys ? `你選了「${esc(ys)}」` : '還沒談完'}</small></div>` + (op ? `<div class="bigl">${sg.L.slice(1).map(row).join('')}</div>` : ''); }
      return dv + sg.L.map(row).join(''); }).join('');
  } else if (FFk === 'ev') {
    html = all.slice().reverse().map(m => `<div class="msg ${m.k} evbox"><span class="evi">${evIcon(m)}</span><div class="evc">${m.hr != null ? `<span class="evtm">${when(m)}</span>` : ''}<div class="evb">${esc(m.t)}</div></div></div>`).join('') + `<div class="ffoot">${esc(h.name)}做了什麼、變了什麼，都寫在這裡</div>`;
  } else {
    html = all.slice().reverse().map(m => `<div class="msg mailr${m.rd ? '' : ' nw'}" data-mail="${m.i}" role="button"><span class="evi">${IC('歷代', 2)}</span><div class="evc"><b>${esc(mailWho(m))}${m.rd ? '' : '<span class="mnew">新的</span>'}</b><small>「${esc(mailQ(m).length > 18 ? mailQ(m).slice(0, 18) + '…' : mailQ(m))}」</small></div></div>`).join('') || '<div class="ffoot">還沒有信</div>';
  }
  const nearEnd = f.scrollHeight - f.scrollTop - f.clientHeight < 60; f.innerHTML = html;
  f.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { const d = +b.dataset.big, st = f.scrollTop; bigOpenSet.has(d) ? bigOpenSet.delete(d) : bigOpenSet.add(d); renderFeed(); f.scrollTop = st; });
  f.querySelectorAll('[data-mail]').forEach(b => b.onclick = () => mailOpen(+b.dataset.mail));
  { const ok = m => m.k === 'hero' || m.k === 'me' || m.k === 'npc' || (m.k.startsWith('ev') && m.g !== '日記'), L3 = [], nw = S.msgs.length > (S.clineSeen || 0) && !$('app').classList.contains('chatx');   // v19.0：書籤上方留最近一句（K4-0）
    for (let i = S.msgs.length - 1; i >= 0 && L3.length < 3; i--) if (ok(S.msgs[i])) L3.unshift(S.msgs[i]);   // v19.55（開發者 12/6 10:59、14:06）：最近三句，像 LINE——舊的在上、新的在最下面，每句看完整；經紀人的話靠右
    const row = (lm, i) => { const last = i === L3.length - 1, op = last ? 1 : i === L3.length - 2 ? .75 : .55, tail = last ? `<i class="cdot${nw ? ' on' : ''}"></i><span class="tri"></span>` : '<span class="cpad"></span>';
      if (lm.k === 'me') return `<div class="clr me" style="opacity:${op}"><span class="cpad"></span><span class="ct"><b class="cn">${esc(agName())}</b>${esc(lm.t)}</span>${last ? tail : '<span class="cpad"></span>'}</div>`;   // v21.00：不是最後一句也在右邊留同樣寬的空，跟最後一句對齊
      if (lm.k === 'npc') return `<div class="clr" style="opacity:${op}"><span class="mav">${pimg(whoP(lm.w))}</span><span class="ct"><b class="cn">${esc((lm.w && lm.w.n) || '')}</b>${esc(lm.t)}</span>${tail}</div>`;   // v20.85：別人說的話
      if (lm.k !== 'hero') return `<div class="clr ev" style="opacity:${op}"><span class="ct">— ${esc(lm.t)} —</span>${last ? tail : ''}</div>`;   // v20.80：不是對話的事＝置中小字，不加框
      return `<div class="clr" style="opacity:${op}"><span class="mav">${pimg(h)}</span><span class="ct"><b class="cn">${esc(h.name)}</b>${esc(lm.t)}</span>${tail}</div>`; };
    setH($('cline'), L3.length ? L3.map(row).join('') : `<div class="clr"><span class="ct mu">還沒有新的事</span><span class="tri"></span></div>`); }
  if (S.msgs.length !== feedN) { if (FFk !== 'hero') f.scrollTop = 0; else if (nearEnd || !feedN) f.scrollTop = f.scrollHeight; }   // 動態、信：新的在上面；對話：新的在最下面（正在往上翻舊的就不拉下來）
  feedN = S.msgs.length;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
// v17.58：限時回答（拿掉「已讀不回」）。三個選項排一排，下面時鐘＋倒數條；時間到勇者自己決定（map.js qTick）
const qTot = q => BIG_Q.has(q.key) ? URGENT_MS : ASK_MS;
// v20.69（開發者 12/7「選項裡的括號也拿掉」）：選項最後的（…）：有數字的改成「・60 金」接在後面；其他說明（記成承諾、放棄沒報酬）不放在按鈕上，按下去才跳小字
function optTx(t){ const m = String(t).match(/^([^（]+?)（([^（）]+)）$/); if (!m) return [t, '']; return /\d/.test(m[2]) ? [m[1] + '・' + m[2], ''] : [m[1], m[2]]; }
// v20.83（開發者 12/7 選「他停下、頭上冒！、說一句開場，選項才浮上來」）：他自己問的題，先「！」→ 開場一句 → 1.3 秒後才出選項（大事、劇場、旁白題照舊）
const QI = { q:null, t:0, line:'' }, QI_MS = 1300, QI_LINES = ['老闆，問你一下——', '欸，老闆——', '老闆，有件事……', '那個……老闆？', '老闆，你聽我說——'];
const qIntro = q => !!q && QI.q === q && performance.now() - QI.t < QI_MS;
function renderReplies(){
  const r = $('replies'), bx = $('qbox'), h = H();
  r.className = ''; r.innerHTML = '';   // v20.85（開發者 12/8「現在的對話選項太佔畫面」選甲）：選項不再從訊息列上面浮起，改放進說話框
  if (S.q) {
    const q = S.q, w = typeof qWho === 'function' ? qWho(q) : null;
    { if (QI.q !== q) { QI.q = q; QI.t = -1e9;   // v20.85：別人來找你的，也先讓他走進經紀人列的圖裡，選項才出來
        if (!offline && (!q.text.startsWith('（') || (w && !w.hero && w.p)) && !BIG_Q.has(q.key) && !(typeof DR !== 'undefined' && DR)) { QI.t = performance.now(); QI.line = pick(QI_LINES); setTimeout(() => { try { if (S.q === q) renderReplies(); } catch (e) {} }, QI_MS + 30); } }
      if (qIntro(q)) { if (bx) { bx.hidden = true; bx.innerHTML = ''; } $('app').classList.remove('asking'); return; } }
    const sys0 = q.text.startsWith('（'), tot = qTot(q), rem = q.rem ?? tot, n = q.opts.length + 1, cols = n <= 4 ? n : 3;
    if (bx) { bx.className = 'qbox' + (w && w.p ? '' : ' np');
      bx.innerHTML = `${w && w.p ? `<span class="qbp">${pimg(w.p)}</span>` : ''}${w ? `<b class="qbn">${esc((w.t || '') + w.n)}</b>` : ''}<div class="qbt">${esc(sys0 ? q.text.replace(/^（|）$/g, '') : q.text)}</div>
        <div class="qbo" style="grid-template-columns:repeat(${cols}, minmax(0, 1fr))">${q.opts.map((o, i) => `<button class="pb" data-a="${i}">${esc(optTx(o)[0])}</button>`).join('')}<button class="pb q0" data-a="-1">不說話</button></div>
        <div class="qbtm"><i id="qBar" style="width:${rem / tot * 100}%"></i></div><b id="qCd" hidden></b>`;   // 開發者 12/8 選金黃按鈕、「不說話」淡灰；倒數變成框底一條細線
      bx.hidden = false;
      bx.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = +b.dataset.a, nt = a >= 0 && q.opts[a] != null ? optTx(q.opts[a])[1] : ''; answer(a, a < 0); if (nt) toast(nt); }); }
    $('feed').scrollTop = $('feed').scrollHeight;
    evPage();
  } else if (bx) { bx.hidden = true; bx.innerHTML = ''; }
  $('app').classList.toggle('asking', !!S.q && !(bx && bx.hidden));
  if (typeof sheetT !== 'undefined' && sheetT) setTimeout(() => { try { sheetMax(); } catch (e) {} }, 0);   // v20.66：訊息列變高變矮時，面板底邊跟著動
}
$('tOpen').onclick = () => openTalkMenu();
if ($('bSet')) $('bSet').onclick = () => { if (sheetT === 'set') closeSheet(); else openSheet('set'); };
$('tcard').onclick = () => { if (sheetT === 'agent') closeSheet(); else openSheet('agent'); };   // v19.9（經-4）：點你的小頭像看經紀人資料
$('cline').onclick = () => { $('chX').onclick(); const f = $('feed'); f.scrollTop = (['ev', 'mail'].includes(S.feedF)) ? 0 : f.scrollHeight; };   // v19.79：對話拉起來先看最下面（最新）   // v19.36：新的在上面，拉起來先看最上面
if ($('bVil')) $('bVil').onclick = e => { e.stopPropagation(); if (V.pan != null && V.panT > performance.now()) { V.pan = null; V.drag = null; } else { const b = VSLOTS.find(x => x.k === 'office'); V.pan = b ? b.x : 300; V.panT = performance.now() + 1e9; } renderCaps(); };
if ($('bMini')) $('bMini').onclick = e => { e.stopPropagation(); cellCard('view'); };   // v19.4：小地圖＝換地方小卡同一套
function renderCaps(){ if (!$('bVil')) return; const away = V.pan != null && V.panT > performance.now(), o = S && S.agOut, left = !away && o && typeof bzNow === 'function' ? dayTxt(Math.max(.5, o.back - bzNow())) : '';
  const full = away ? `去找${H().name}` : left ? `回村子（還要${left.startsWith('半') ? '' : ' '}${left}）` : '回村子', b = $('bVil'), t = $('bVilT');
  if (b.title !== full) { b.title = full; b.setAttribute('aria-label', full); }
  const tag = away ? '找勇者' : left; if (t.textContent !== tag) t.textContent = tag; t.hidden = !tag; }   // v20.22（開發者「回村子跟小地圖改到右上角，變成小圖示」）：完整文字放在提示，圖示下只留小標（還要幾天／找勇者）   // v19.36（定案草圖 02-08 二）：你出門時寫還要幾天
function renderAll(){ renderTop(); renderArow(); renderReplies(); if (sheetT) renderSheet(); }
$('bell').onclick = e => { e.stopPropagation(); const on = $('alerts').classList.toggle('open'); $('bell').classList.toggle('open', on); };
$('chH').onclick = () => $('chX').onclick(); if (typeof S !== 'undefined' && S) S.clineSeen = S.clineSeen || 0;
$('chX').onclick = () => { const on = $('app').classList.toggle('chatx'); $('chX').textContent = '✕'; if (on) S.clineSeen = S.msgs.length; $('chT').textContent = on ? H().name : '最新動態'; if (!on) { S.feedF = 'all'; } renderFeed(); $('feed').scrollTop = $('feed').scrollHeight; };
// v17.62 響應式：介面照螢幕寬度等比例縮放（以 390 寬為 1 倍，0.8～1.25）；地圖畫布本來就會自己撐滿，不縮放
let UIZ = 1, UIK = 1;   // v19.35：照 K3 螢幕大小定案，寬 393 就是草圖原尺寸（原本整體再縮成 0.82）
function fitZoom(){ const ah = $('app').clientHeight || innerHeight; UIZ = clamp(Math.min(($('app').clientWidth || 393) / 393, ah / 852), .6, 2.2) * UIK; document.documentElement.style.setProperty('--z', UIZ); document.documentElement.style.setProperty('--zb', UIZ); }   // v19.80（開發者 12/6「記得我說的，當畫面變矮的時候，依比例進行調整」）：整個介面照寬（393＝1 倍）和高（852＝1 倍）比較小的那個縮放，畫面變矮就跟著縮小（最小 0.6）   // v19.78（開發者 12/6「將功能列跟對話框依比例縮小」）：功能列、對話框、回村子／小地圖、他在做什麼那條照螢幕「高度」放大（手機 852 高＝1 倍），電腦視窗寬但不高時不會大到蓋住勇者
// v17.71 iPhone 主畫面 App：畫面高度有時少了狀態列那一截（底下露出深色條），改用螢幕高度撐滿
function fitH(){ try { if (!navigator.standalone) return; const port = innerHeight >= innerWidth, full = port ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const h = Math.max(innerHeight, full) + 'px', a = $('app'); a.style.bottom = 'auto'; a.style.height = h; document.documentElement.style.height = h; document.body.style.height = h; } catch (e) {} }
fitH();
function setNavH(){ fitZoom(); document.documentElement.style.setProperty('--navh', '0px'); dockVars(); }
// v19.35（定案草圖 01-01）：地圖鋪滿整個畫面，最近一句、書籤浮在地圖上；記下它們佔了下面多高（畫面點）
function dockVars(){ try { const A = $('app').getBoundingClientRect(), n = $('nav').getBoundingClientRect(), R = document.documentElement.style, ap = $('app'), ch = $('chat');
  R.setProperty('--navb', '0px');   // v20.27（開發者「選單移到右上角，對話框置底」）：底下不再有功能列
  // v19.78（開發者 12/6「對話框直接卡在中間，但在手機上不會有這個問題，應該連在最底端的功能列上面，但不超過勇者的位置」）：
  //   原本用「功能列高度 ÷ 放大倍數」算，手機剛好 1 倍沒事，電腦視窗放大 1.4 倍就算錯、浮到中間 → 改成直接量畫面上的位置來貼（幾倍都對）
  const stick = (el, want) => { if (!el || !el.getClientRects().length) return; el.style.bottom = '0px'; const d0 = A.bottom - el.getBoundingClientRect().bottom; el.style.bottom = '100px'; const k = (A.bottom - el.getBoundingClientRect().bottom - d0) / 100 || 1; el.style.bottom = Math.max(0, (want - d0) / k) + 'px'; return k; };
  if (ap.classList.contains('chatx')) { ch.style.bottom = ''; ch.style.maxHeight = ''; ['caps', 'hcard'].forEach(id => { const e = $(id) || document.querySelector('#app .' + id); if (e) e.style.bottom = ''; }); return; }
  const k = stick(ch, 0) || 1; ch.style.bottom = '0px'; dockCap(k);   // v20.28：對話框直接貼底（0 不受放大倍數影響），不靠量的結果
  const c = ch.getBoundingClientRect(); if (c.height) { R.setProperty('--chb', Math.max(0, A.bottom - c.top) + 'px'); DOCKPX = Math.max(0, A.bottom - c.top);
    stick($('caps'), A.bottom - c.top + 6); stick(document.querySelector('#app .hcard'), A.bottom - c.top + 8); } } catch (e) {} }
// 對話框最高到勇者腳下：量勇者現在畫在畫面哪裡，對話框太高就從上面裁掉（舊的話往上捲走），不蓋住勇者
function dockCap(k){ const ch = $('chat'); if (!ch || $('app').classList.contains('chatx')) return; const n = $('nav').getBoundingClientRect(); let lim = '';
  if (typeof HERO_SCR !== 'undefined' && HERO_SCR && performance.now() - HERO_SCR.at < 2000 && cv.width) { const r = cv.getBoundingClientRect(), f = r.height / cv.height, y = r.top + (HERO_SCR.y + HERO_SCR.r * .9) * f, room = $('app').getBoundingClientRect().bottom - y - 6;
    if (room > 60) lim = room / (k || 1) + 'px'; }
  if (ch.style.maxHeight !== lim) { ch.style.maxHeight = lim; ch.style.overflow = lim ? 'hidden' : ''; const fd = $('feed'); if (fd && lim) fd.scrollTop = fd.scrollHeight; } }
setInterval(() => { try { const ch = $('chat'), A = $('app').getBoundingClientRect(), k = parseFloat(getComputedStyle(ch).zoom) || UIZ || 1; dockCap(k > 0 ? k : 1); } catch (e) {} }, 1000);   // 勇者走動、換場景時跟著調
var DOCKPX = 0;   // 下面浮著的最近一句＋書籤有多高（畫面點），地圖鏡頭用
try { const ro = new ResizeObserver(() => dockVars()); ro.observe($('nav')); ro.observe($('chat')); } catch (e) {}
fitZoom(); window.addEventListener('resize', () => { fitH(); setNavH(); if (sheetT) sheetMax(); }); setTimeout(setNavH, 50);
// ================= v12：分頁的小元件 =================
function drawPortrait(c){ drawFace(c); }
function heroCard(h){   // v17.69：勇者檔案上方共用（design/ui/草圖_勇者檔案.png）
  const showG = h.revealed ? h.goal : h.said, need = expNeed(h.lv);
  return `<div class="hcd"><canvas id="pcv" width="32" height="32" aria-label="${esc(h.name)}的模樣"></canvas><div class="hci">
    <div class="ofr">${h.title ? `<b class="f14 cp">「${esc(h.title)}」</b>` : ''}<b class="f22">${esc(h.name)}</b><span class="num s"${TIPA('名聲', '個人名聲', `${h.name}自己累積的名聲`)}>${IC('名聲', 1)}<b class="f14">${fmt(Math.round(h.pf || 0))}</b></span><span class="rsp"></span><span class="num s"${TIPA('金幣', '錢包', `${h.name}自己的錢`)}>${IC('金幣', 2)}<b>${fmt(h.wallet)}</b></span></div>
    <div class="ofr f14"><span class="num s">${IC('戰力', 1)}<b class="f14">${esc(jobName(h))}</b></span><b>Lv${h.lv}</b><b>${Math.floor(h.age)} 歲</b>${h.master ? `<span class="mu">${esc(h.master)}的徒弟</span>` : ''}</div>
    <div class="ofr"><span class="htg"${TIPA('個性', TRAITS[h.trait].n, TRAITS[h.trait].d)}>${TRAITS[h.trait].n}</span><span class="htg"${TIPA('個性', TRAITS[h.trait2].n, TRAITS[h.trait2].d)}>${TRAITS[h.trait2].n}</span><span class="htg g"${TIPA('心願', '人生目標', (h.revealed ? '' : `${pron(h)}自己說的：`) + GOALS[showG].d)}>${h.revealed ? '' : '自稱'}${GOALS[showG].n}</span></div>
    <div class="ofl"${TIPA('經驗')}>${IC('經驗', 1)}<span class="pbar"><i style="width:${clamp(h.exp / need * 100, 0, 100)}%;background:var(--ok)"></i></span><span class="f14">${fmt(Math.floor(h.exp))}/${fmt(need)}</span></div></div></div>
    <div class="h4n">${[['體力', Math.round(h.sta), '#2f7a3a'], ['心情', moodTxt(h), '#c8901a'], ['壓力', stressTxt(h), '#b03a30']].map(([n, v, c]) => `<span class="pb num"${TIPA(n)}>${IC(n, 2)}<b style="color:${c}">${v}</b></span>`).join('')}</div><div class="f14 mu" style="text-align:center">${IC('信任', 1)} ${esc(trustTxt(h))}</div>`;
}
function gearSlots(h){   // v17.69 寶物頁：身上（武器、防具、寶物三格）、戰力、各區危險
  const AIC = ['布衣', '皮甲'], wn = WPN.n[h.wpn] + WNAME[h.cls], an = ARM.n[h.arm];
  const slot = (img, nm, tip) => `<div class="cslot"${tip}><span class="pb ns cbx">${img}</span><small>${esc(nm)}</small></div>`;
  const ch = Array.from({ length:CHARM_MAX }, (_, i) => { const k = h.charms[i]; return k ? slot(treIc(k, 2), TREASURES[k].n, TIPA('寶物', TREASURES[k].n, TREASURES[k].d)) : `<div class="cslot"><span class="cbx em">${IC('寶物', 2, 1)}</span></div>`; }).join('');
  const zs = ZONES.slice(0, topZ() + 1).map((Z, i) => [Z.n, danger(ratio(h, zD(i))), i]);
  return `<div class="pb ofc"><b class="f16">身上</b><div class="cslots">${slot(eqImg((EQ_WP[h.cls] || 'sword') + h.wpn, 32), wn, TIPA('戰力', wn, '現在用的武器'))}${slot(AIC[h.arm] ? IC(AIC[h.arm], 2) : eqImg('armor' + h.arm, 32), an, TIPA('防具', an, '現在穿的防具'))}<span class="csep"></span>${ch}</div><div class="f14 mu" style="text-align:right">寶物 ${h.charms.length} / ${CHARM_MAX}</div></div>
    ${typeof horseLine === 'function' ? horseLine(h) : ''}
    <div class="pb ofc"><div class="ofr"${TIPA('戰力')}>${IC('戰力', 2)}<b class="f16">戰力</b><b class="f22">${Math.round(power(h))}</b></div></div>
    ${typeof statPanel === 'function' ? statPanel(h) : ''}
    <div class="pb ofc"><b class="f16">各區危險（照現在的戰力）</b>${zs.map(([n, d, i]) => { const on = [0, 2, 3][d.i];
      return `<div class="ofr zr">${IC(['草原', '森林', '荒地'][i] || '危險', 1)}<b class="f16">${n}</b><span class="sk3">${[0, 1, 2].map(j => IC('危險', 1, j >= on)).join('')}</span><b class="f16 dg ${d.k}">${d.n}</b></div>`; }).join('')}</div>
    <div class="f14 mu">越危險的地方，越容易撿到寶物</div>`;
}
function hexRadar(h, ok, km){
  const ks = Object.keys(HEX), cx = 70, cy = 62, R0 = 46, pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI * 2 / ks.length; return [cx + Math.cos(a) * R0 * v, cy + Math.sin(a) * R0 * v]; };
  const poly = v => ks.map((k, i) => pt(i, v(k)).map(n => n.toFixed(1)).join(',')).join(' ');
  const lab = ks.map((k, i) => { const [x, y] = pt(i, 1.24); return `<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}" text-anchor="middle" font-size="11" font-weight="700" fill="${ok(k) ? '#3b2616' : '#9a8a72'}">${ok(k) ? HEX_TXT[k].hi.slice(0, 2) : '？'}</text>`; }).join('');
  return `<div class="pb ofc hxw"><svg width="150" height="128" viewBox="0 0 140 124" role="img" aria-label="${esc(h.name)}的個性圖"><polygon points="${poly(() => 1)}" fill="#fffaf0" stroke="#3f2631" stroke-width="2"/><polygon points="${poly(() => .5)}" fill="none" stroke="#c9b28a"/><polygon points="${poly(k => ok(k) ? Math.max(.08, h.hex[k] / 100) : .5)}" fill="rgba(247,201,74,.75)" stroke="#d6962a" stroke-width="2"/>${lab}</svg>
    <div class="hxi"><span class="num s">${IC('時間', 2)}<b class="f16">相處 ${km} 月</b></span><span class="f14 mu">越相處，看得越清楚</span></div></div>`;
}
function qCard(h, o, ag){
  const Z = o.z >= 0 ? ZONES[o.z] : null, d = o.D ? danger(ratio(h, o.D)) : null;   // v18.11：不再顯示成功率
  return `<div class="qcard" role="button" tabindex="0" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`} style="${o.ug ? 'border:2px solid #9a3a3a;background:#26181c' : o.boss || o.boss2 ? 'border:2px solid #7a5ac8' : ag ? 'border-color:#6b5aa8' : ''}"><div class="qa" style="background:${o.ug ? '#3a2228' : Z ? Z.c : '#8a6a46'}"><span>${o.ug ? '地下 · ' : ''}${typeTag(o)}${Z ? Z.n : '村子'} · ${durTxt(H(), o)}</span></div>
    <div class="qb"><div class="qn px">${o.n}</div><div style="font-size:12.5px;color:#6b4e33">${o.ug ? `${fmt(o.gold)} 金 · 惡名 +${o.inf}${o.violent ? ' · 要動手' : ''}` : ag ? `名聲 +${o.fame} · ${fmt(o.gold)} 金` : `報酬 <b style="color:var(--gold)">${fmt(o.reward)}</b> 金`}</div>
    ${d ? `<div class="seg"><i class="${d.i === 0 ? 'on' : ''}" style="background:#6fcf97"></i><i class="${d.i === 1 ? 'on' : ''}" style="background:#ffb347"></i><i class="${d.i === 2 ? 'on' : ''}" style="background:#ff7b7b"></i></div><div class="dg ${d.k}" style="font-size:12.5px">${d.n} · 建議戰力 ${fmt(Math.round(o.D))}</div>` : '<div class="dg g" style="font-size:12.5px">不用打</div>'}
    ${o.until ? `<div style="font-size:12px" class="${o.until - S.day <= 1 ? 'dg r' : 'k'}">${dueTxt(o.until)}</div>` : ''}</div></div>`;
}
// v17.68 事務所：升格條件（圖示、達到沒、進度、名稱）、預設 100 家事務所（線上排名開放前的暫時名單）
function rankReqL(i){
  const it = [['名聲', S.fame >= RANKS[i][0], `${fmt(Math.round(S.fame))}/${fmt(RANKS[i][0])}`, '名聲'], ['代表作', (S.agDone || 0) >= AG_GATE[i], `${S.agDone || 0}/${AG_GATE[i]}`, '代表作（完成的事務所任務）']];
  if (i >= 6) it.push(['危險', !!S.bossDone, '魔王', '打倒骸骨魔王']);
  if (examLv(i)) it.push(['任務', (S.exam || 0) >= i, (S.exam || 0) >= i ? '通過' : rankOk(i) ? '可考' : '未考', '升格考核']);
  return it;
}
let AGF = null;
function agencyField(){   // 97 家，名聲照名次遞減（固定種子，每次一樣）
  if (AGF) return AGF; const A = ['金', '銀', '北', '南', '東', '西', '鐵', '星', '風', '火', '雪', '藍', '紅', '白', '黑', '翠', '月', '日', '雷', '霜', '青', '紫', '橡', '鷹', '狼', '獅', '龍', '鹿', '熊', '燕'];
  const B = ['旗', '盾', '劍', '冠', '峰', '谷', '港', '橋', '塔', '城', '泉', '林', '火', '羽', '角', '牙', '光', '影', '石', '葉'], C = ['事務所', '經紀社', '傭兵團', '工作室', '公會', '商會', '經紀', '冒險社'];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, used = new Set();
  AGF = []; for (let i = 0; i < 97; i++) { let n; do n = A[Math.floor(rnd() * A.length)] + B[Math.floor(rnd() * B.length)] + C[Math.floor(rnd() * C.length)]; while (used.has(n)); used.add(n); AGF.push({ n, fame:Math.round(900 * Math.exp(-i / 18) + 4 * (97 - i) / 97) }); }
  return AGF;
}
// v17.67 人際：關係種類、愛心圖示、頭像底色、點頭像的小框
const relKind = n => { const h = H(); return n.dark ? 'dark' : n.role === 'rival' ? 'rival' : n.id === h.partner ? 'love' : n.aff >= 80 ? 'f3' : n.aff >= 50 ? 'f2' : n.aff >= 25 ? 'f1' : 'f0'; };
function relIcons(n){ const k = relKind(n);
  if (k === 'love') return IC('戀人', 2); if (k === 'rival') return IC('對手', 2); if (k === 'dark') return IC('空心', 2);
  const f = +k[1]; return [0, 1, 2].map(i => IC(i < f ? '心情' : '空心', 1)).join(''); }
const roleBg = n => ({ tavern:'#d0607a', smith:'#5a5a5a', guild:'#3f6ea0', priest:'#8a8a8a', mayor:'#7a4a2a', reporter:'#4a8a8a', fan:'#c08a30', merc:'#6a3a3a', elder:'#6a5ab0', rival:'#8a3a3a', rival2:'#5a5aa0', merchant:'#4a4a3a' }[n.role] || (n.sex === 'f' ? '#9a5a80' : '#4a7a5a'));
function npcBody(n){   // 點頭像的小框、村子裡點村民（v17.92）共用
  const h = H(), tr = (n.treat ?? -9) + 3 <= S.day, can = !n.dark && n.role !== 'rival', tags = [`${Math.floor(n.age || 30)} 歲`];
  const m = n.mate && npc(n.mate); if (m && m.alive) tags.push(n.wed ? `和${m.name}結婚了` : `和${m.name}交往中`);
  if (n.kids) tags.push('有小孩'); if (n.owe) tags.push(`欠${h.name} ${n.owe.g} 金`); if ((n.sick || 0) > S.day) tags.push('生病中');
  return `<div class="npw"><span class="pa2 big" style="background:${roleBg(n)}">${pimg(n)}</span><div class="npm"><div class="npn"><b class="f22">${esc(n.name)}</b>${relIcons(n)}</div><div class="f14 mu">${esc(n.title || '')}</div></div></div>
    ${can ? `<div class="npb"><button class="pb npa" data-treat="${n.id}" ${tr && S.gold >= 30 ? '' : 'disabled'}>${IC('金幣', 2, !(tr && S.gold >= 30))}<span>${tr ? '請客 30' : '剛請過'}</span></button><button class="pb npa" data-nhi="${n.id}" ${n.hiD === S.day ? 'disabled' : ''}>${IC('說話', 2, n.hiD === S.day)}<span>${n.hiD === S.day ? '打過招呼' : '打招呼'}</span></button><button class="pb npa" data-ngift="${n.id}" ${S.gold >= 150 && (n.giftD ?? -9) + 6 <= S.day ? '' : 'disabled'}>${IC('寶物', 2, !(S.gold >= 150 && (n.giftD ?? -9) + 6 <= S.day))}<span>${(n.giftD ?? -9) + 6 <= S.day ? '送禮 150' : '剛送過'}</span></button>${canComp(n) ? `<span class="num s">${IC('一起出任務', 2)}<b class="cg">+${Math.round(n.pw * 100)}%</b></span>` : ''}</div>` : ''}
    <div class="f14 mu">${n.role === 'rival' ? '' : `交情 ${Math.round(n.aff)}・`}${relWord(n)}・${tags.join('・')}</div>${ROLE_FX[n.role] ? `<div class="f14 mu">${esc(ROLE_FX[n.role])}</div>` : ''}`;
}
// v17.102：對村民打招呼（免費，一個月一次）、送禮（150，半年一次）
function npcActBind(root, n, close){
  root.querySelectorAll('[data-nhi]').forEach(b => b.onclick = e => { e.stopPropagation(); if (n.hiD === S.day) return; n.hiD = S.day; affAdd(n.id, 2); toast(`你跟${n.name}打了招呼`); close(); renderAll(); });
  root.querySelectorAll('[data-ngift]').forEach(b => b.onclick = e => { e.stopPropagation(); if (S.gold < 150 || (n.giftD ?? -9) + 6 > S.day) return; S.gold -= 150; finAdd('other', -150); n.giftD = S.day; affAdd(n.id, 8); toast(`你送了${n.name}一份禮物`); close(); renderAll(); });
}
function npcPop(el, id){
  const n = npc(id); if (!n || !n.alive) return; const h = H();
  popAt(el, npcBody(n));
  $('popbox').querySelectorAll('[data-treat]').forEach(b => b.onclick = e => { e.stopPropagation(); if (S.gold < 30) return; S.gold -= 30; n.treat = S.day; affAdd(n.id, 4); toast(`${h.name}和${n.name}吃了頓飯`); $('popbox').classList.remove('on'); renderAll(); });
  npcActBind($('popbox'), n, () => $('popbox').classList.remove('on'));
}
// v17.66 任務卡（新版）：標頭（事務所紫、委託棕）＋名稱＋名聲／報酬＋危險＋期限；右下加號＝排進去，排了變打勾
let qSel = null;
function qCard2(h, o, ag, inQ){
  const Z = o.z >= 0 ? ZONES[o.z] : null, d = o.D ? danger(ratio(h, o.D) * compMul(o.comp) * teamMul(o)) : null;   // v18.11：不再顯示成功率
  const left = o.until ? o.until - S.day : null, dur = durTxt(h, o).replace(/ ?個月/, '月').replace('約 ', '約');
  const tk = typeof tmKind === 'function' ? tmKind(o) : null, tmN = Math.max(1, o.days || 1);   // v18.52：限時／不限時（草圖 design-wip design/ui/timed/草圖_限時任務卡.png）
  const tip = `${typeTag(o)}${Z ? Z.n : '村子'}${o.comp && npc(o.comp) ? ` · 和${npc(o.comp).name}同行` : ''}${o.ug ? ` · 惡名 +${o.inf}` : ''}`;
  return `<div class="pb qc2${o.ug ? ' ug' : ag && !o.req ? ' ag' : ''}${o.boss || o.boss2 ? ' boss' : ''}"${inQ ? '' : ` role="button" tabindex="0" ${ag ? `data-ag="${o.id}"` : `data-o="${o.id}"`}`}>
    <div class="qch">${IC(ag && !o.req ? '事務所' : '任務', 2)}<b>${Z ? (o.cell != null && CELL_N[o.z] ? CELL_N[o.z][o.cell] : Z.n) : '村子'}</b><span class="rsp"></span>${IC('時間', 1)}${tk === 'timed' ? `<b class="cr">限時 ${tmN} 月</b>` : tk === 'open' ? '<b class="cg">不限時</b>' : `<b>${dur}</b>`}</div>
    <div class="qcb"><div class="qcn">${esc(o.n)}</div>
    <div class="qcr">${ag ? `<span class="num s">${IC('名聲', 2)}<b>+${o.fame}</b></span>` : ''}<span class="num s">${IC('金幣', 2)}<b>${fmt(ag ? o.gold : o.ug ? o.gold : o.reward)}${tk === 'timed' ? ' <small class="cr">×1.3</small>' : ''}</b></span></div>
    <div class="qcr f14">${d ? `${Array.from({ length:d.i + 1 }, () => IC('危險', 2)).join('')}<b class="dg ${d.k}">建議戰力 ${fmt(Math.round(o.D))}</b>` : `${IC('心情', 1)}<b class="cg">不用打</b>`}</div>
    <div class="qcr f14${tk === 'timed' || (left != null && left <= 1) ? ' cr' : ' mu'}">${tk ? `${left != null ? `剩 ${Math.max(0, left)} 月接・` : ''}${tk === 'timed' ? `${tmN} 個月內做完，報酬多三成` : `預計 ${tmN} 個月・做到完為止`}` : left != null ? `${IC('時間', 1)}剩 ${Math.max(0, left)} 月` : `<span class="mu" data-tip="任務|${esc(o.n)}|${esc(tip)}">${esc(tip)}</span>`}</div>
    <span class="qadd2 pb${inQ ? ' g' : ''}" aria-hidden="true">${IC(inQ ? '打勾' : '加號', 2)}</span></div></div>`;
}
// v17.59 花錢頁新版（design/ui/草圖_花錢.png）：一列一張粗框卡，圖示＋數字，說明收進說明框
const priceBtn = (attr, p, dis, note) => `<span class="pbw"><button class="pb pbtn" ${attr} ${dis ? 'disabled' : ''}>${IC('金幣', 2, dis)}<b>${fmt(p)}</b></button>${note ? `<small>${esc(note)}</small>` : ''}</span>`;
const lvSq = (n, cur) => `<span class="lvsq">${Array.from({ length:n }, (_, i) => `<i class="${i <= cur ? 'on' : ''}"></i>`).join('')}</span>`;
function shopView(h){
  const sm = npc('chen'), smOk = sm && sm.alive, nw = h.wpn + 1, na = h.arm + 1, qw = nw < 4 ? quote(WPN.price[nw], 'agent') : null, qa = na < 4 ? quote(ARM.price[na], 'agent') : null;
  const q0 = qw || qa, base = qw ? WPN.price[nw] : qa ? ARM.price[na] : 0;
  const line = smOk ? '強化照定價，素材記得帶來。' : '老陳不在了……', why = '強化照定價（要素材），沒有折扣';   // v18.56（12/2 開發者「不折扣了」）：原本照舊武器價錢算交情折扣，已經沒用
  let out = `<div class="pb smith"${TIPA('鐵匠', smOk ? '鐵匠' + sm.name : '鐵匠鋪', why || '沒有東西可以升級了')}>${smOk ? `<span class="sav">${pimg(sm)}</span>` : ''}${IC('鐵匠', 2)}<span>「${esc(line)}」</span></div>`;
  const AIC = ['布衣', '皮甲'];
  const up = (kind, cur) => { const T0 = kind === 'w' ? WPN : ARM, nm = i => T0.n[i] + (kind === 'w' ? WNAME[h.cls] : '');
    const ef = i => (kind === 'w' ? (EQ_WP[h.cls] || 'sword') : 'armor') + i;
    const img = i => kind === 'a' && AIC[i] ? IC(AIC[i], 3) : eqImg(ef(i), 48);
    const nx = cur + 1, q = nx < 4 ? (kind === 'w' ? qw : qa) : null, can = q && S.gold >= q.p, cat = kind === 'w' ? '戰力' : '防具';
    let eff = '', safe = '';
    if (q && kind === 'w') { const P0 = power(h), P1 = P0 / WPN.mul[cur] * WPN.mul[nx], z0 = bestSafeZone(); let z1 = z0; for (let i = 0; i <= topZ(); i++) if (P1 / zD(i) >= 1.3) z1 = i;
      eff = `${Math.round(P0)} → <b class="cg">${Math.round(P1)}</b>`; }
    if (q && kind === 'a') eff = `防禦 ${GEAR2.body.v[cur]}% → <b class="cg">${GEAR2.body.v[nx]}%</b>`;   // v18：衣服＝防禦
    return `<div class="pb eqc"><div class="eqh"><span${TIPA(cat, kind === 'w' ? '武器' : '防具', kind === 'w' ? '打怪的強度，越高打得越快、越不容易受傷' : '越好越不容易受傷')}>${IC(cat, 2)}</span>${lvSq(4, cur)}</div>
      <div class="eqr"><div class="eqi2">${img(cur)}<b class="f22">${esc(nm(cur))}${!q && fN(kind) ? ` +${fN(kind)}` : ''}</b></div>${q ? `<span class="eqar">→</span><div class="eqi2">${img(nx)}<b class="f22">${esc(nm(nx))}</b></div>` : fN(kind) >= FORGE_MAX ? `<div class="eqi2 mx cg f16">強化到頂了</div>` : `<span class="eqar">→</span><div class="eqi2"><b class="f22 cg">+${fN(kind) + 1}</b></div>`}</div>
      ${q ? `<div class="eqb"><span class="num">${IC(cat, 2)}<span class="f22">${eff}</span></span>${priceBtn(`data-b="${kind}"`, q.p, !can)}</div>${safe}` : fN(kind) < FORGE_MAX ? forgeRow(kind) : ''}</div>`; };
  // v17.97：最高級之後再鍛造強化 +1～+10（每級武器戰力、防具血量 +6%；+3 以後失敗會退一級）
  const fN = k => (k === 'w' ? h.wf : h.af) || 0;
  const forgeRow = k => { const n = fN(k), c = forgeCost(n), pr = Math.round(FORGE_P[n] * 100);
    return `<div class="eqb"><span class="num"${TIPA('上升', '鍛造強化', `每強化一級${k === 'w' ? '攻擊 +6%' : '防禦 +1.5%'}。成功率 ${pr}%${n >= 3 ? '，失敗會退一級' : '，失敗不會退'}`)}>${IC('上升', 2)}<span class="f22">成功 ${pr}%</span>${n >= 3 ? '<small class="dg">失敗退一級</small>' : ''}</span>${priceBtn(`data-b="f${k}"`, c, S.gold < c)}</div>`; };
  return out + lootView(h);   // v18.6：鐵匠不賣裝備，改成倉庫（開箱）＋強化
}
function caravanItems(h){ const c = S.mt && S.mt.caravan; if (!c) return [];
  const it = [['pots', '遠方的藥水 ×3', `身上的藥水 +3 瓶（最多 ${POT_MAX} 瓶）`, 120], ['boost', '力量藥劑', `戰力永久 +5%（每次商隊限 1 瓶，一輩子最多 ${BOOST_MAX} 瓶；已喝 ${h.boostN || 0} 瓶）`, 900 + rkx() * 300]];
  if (c.t && TREASURES[c.t] && !h.charms.includes(c.t)) it.push(['charm', TREASURES[c.t].n, TREASURES[c.t].d, 2500 + rkx() * 600]);
  return it; }
// v17.96：藥水照上限、力量藥劑每次商隊 1 瓶、一輩子最多 BOOST_MAX 瓶
const BOOST_MAX = 5;
function cvNo(h, c, k){ if (k === 'charm') return h.charms.length >= CHARM_MAX ? '帶不下了' : ''; if (k === 'pots') return h.pots >= POT_MAX ? '帶滿了' : ''; if (k === 'boost') return (h.boostN || 0) >= BOOST_MAX ? '不能再喝了' : c.boost ? '這次賣完了' : ''; return ''; }
function cvGet(h, c, k){ if (k === 'pots') h.pots = Math.min(POT_MAX, h.pots + 3); if (k === 'boost') { h.boost = (h.boost || 0) + .05; h.boostN = (h.boostN || 0) + 1; c.boost = 1; } }
function cvBuy(k, p){ const h = H(), c = S.mt && S.mt.caravan; if (!c || S.gold < p || cvNo(h, c, k)) return;
  S.gold -= p; cvGet(h, c, k); if (k === 'charm') { ev('good', '商隊', `你在商隊買了${TREASURES[c.t].n}給${h.name}`); h.charms.push(c.t); c.t = null; } else ev('good', '商隊', `你在商隊買了${k === 'pots' ? '藥水' : '力量藥劑'}給${h.name}`); renderAll(); }
function caravanView(h){ const c = S.mt && S.mt.caravan;
  if (!c) return `<div class="pb care"><span class="cbi">${IC('商隊', 3, 1)}</span><div class="cbm"><b class="f16">商隊現在不在村子</b><div class="f14 mu">來的時候，鈴鐺會提醒你</div></div></div>`;
  const CI = { pots:'照顧', boost:'上升', charm:'寶物' };
  return `<div class="pb care"><span class="cbi">${IC('商隊', 3)}</span><div class="cbm"><b class="f22">遠方來的商隊</b></div><span class="num s"${TIPA('時間', '還會待多久', '商隊離開前都能買')}>${IC('時間', 2)}<b>${Math.max(0, c.until - S.day)} 月</b></span></div>`
    + caravanItems(h).map(([k, n, d, p]) => { const no = cvNo(h, c, k);
      return `<div class="pb care"><span class="cbi"${TIPA(CI[k], n, d)}>${IC(CI[k], 3)}</span><div class="cbm"><b class="f22">${esc(n)}</b></div>${priceBtn(`data-cv="${k}" data-cp="${p}"`, p, S.gold < p || !!no, no)}</div>`; }).join('');
}
// ================= v13：事務所頁的元件 =================
const FINN = { cut:['委託與打怪抽成', '#6fcf97'], ag:['事務所任務', '#59a8ff'], upkeep:['每月開銷', '#ff7b7b'], loan:['還高利貸', '#ff5a5a'], shop:['買裝備與照顧', '#ffb347'], office:['蓋設施', '#c9b6ff'], other:['其他（賽事、商隊、人情…）', '#a3abbd'], trav:['交通（傳送陣）', '#9a7ac8'], smith:['鐵匠（強化、修鑰匙）', '#e0a050'], recycle:['回收裝備', '#8fd0a8'], mat:['素材（賣、交委託）', '#b8d870'] };   // v18.19：原本都算進「其他」
function finView(){
  const hs = (S.finH || []).slice(-12);
  if (hs.length < 2) return `<div class="sec">收支</div><div class="card k" style="font-size:12.5px">再過幾個月，這裡會畫出金庫的變化和錢的去向</div>`;
  const W = 300, Hh = 90, gs = hs.map(x => x.g), lo = Math.min(0, ...gs), hi = Math.max(...gs, 1), xs = i => 10 + i * (W - 20) / (hs.length - 1), ys = v => Hh - 10 - (v - lo) / (hi - lo || 1) * (Hh - 24);
  const pts = gs.map((v, i) => `${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');
  const sum = {}; hs.forEach(x => Object.keys(x.c).forEach(k => sum[k] = (sum[k] || 0) + x.c[k]));
  const ins = Object.keys(sum).filter(k => sum[k] > 0).sort((a, b) => sum[b] - sum[a]), outs = Object.keys(sum).filter(k => sum[k] < 0).sort((a, b) => sum[a] - sum[b]);
  const tin = ins.reduce((a, k) => a + sum[k], 0), tout = -outs.reduce((a, k) => a + sum[k], 0), mx = Math.max(tin, tout, 1);
  const bar = k => `<div class="fr"><span class="fl">${FINN[k] ? FINN[k][0] : k}</span><span class="fb"><i style="width:${Math.abs(sum[k]) / mx * 100}%;background:${FINN[k] ? FINN[k][1] : '#7a5a3a'}"></i></span><span class="fv ${sum[k] < 0 ? 'dg r' : 'dg g'}">${sum[k] > 0 ? '+' : ''}${fmt(Math.round(sum[k]))}</span></div>`;
  const net = tin - tout;
  return `<div class="sec">收支（最近 ${hs.length} 個月）</div><div class="card">${trLine()}
    <div class="row" style="font-size:12.5px"><span>收入 <b class="dg g">+${fmt(Math.round(tin))}</b></span><span>支出 <b class="dg r">-${fmt(Math.round(tout))}</b></span><span>淨賺 <b style="color:${net >= 0 ? '#2f7a3a' : '#b03a30'}">${net >= 0 ? '+' : ''}${fmt(Math.round(net))}</b></span></div>
    <svg width="100%" viewBox="0 0 ${W} ${Hh}" style="display:block;margin:6px 0" role="img" aria-label="最近 ${hs.length} 個月的金庫變化，從 ${fmt(gs[0])} 到 ${fmt(gs[gs.length - 1])}">${lo < 0 ? `<line x1="0" x2="${W}" y1="${ys(0)}" y2="${ys(0)}" stroke="#ff7b7b" stroke-dasharray="3 3" stroke-width="1"/>` : ''}<polyline points="${pts}" fill="none" stroke="#f2c14e" stroke-width="2.5" stroke-linejoin="round"/>${gs.map((v, i) => i === gs.length - 1 ? `<circle cx="${xs(i)}" cy="${ys(v)}" r="3.5" fill="#f2c14e"/>` : '').join('')}<text x="${W - 4}" y="12" text-anchor="end" font-size="10" fill="#a3abbd">${fmt(hi)}</text><text x="${W - 4}" y="${Hh - 2}" text-anchor="end" font-size="10" fill="#a3abbd">${fmt(lo)}</text></svg>
    ${ins.map(bar).join('')}${outs.map(bar).join('')}</div>`;
}
function repView(){
  const rp = S.rep, L = [[0, '惡名昭彰', '#ff5a5a'], [15, '血汗事務所', '#ff7b7b'], [35, '有些負評', '#ffb347'], [55, '風評還不錯', '#8fe0b0'], [75, '良心事務所', '#6fcf97']], cur = [...L].reverse().find(x => rp >= x[0]);
  const log = (S.repLog || []).slice(-6).reverse();
  return `<div class="sec">口碑（你怎麼對待勇者）</div><div class="card"><div class="row"><b style="color:${cur[2]}">${cur[1]}</b><span>${Math.round(rp)} / 100</span></div>
    <div class="repg">${L.map(([v, n, c], i) => `<i style="flex:${(L[i + 1] ? L[i + 1][0] : 100) - v};background:${c}"></i>`).join('')}<b style="left:${clamp(rp, 1, 99)}%"></b></div>
    <div class="row k" style="font-size:10.5px;margin-top:2px"><span>惡名昭彰</span><span>良心事務所</span></div>
    ${log.length ? `<div style="margin-top:8px">${log.map(x => `<div class="kv"><span>${esc(x.why)}</span><span class="${x.v > 0 ? 'dg g' : 'dg r'}" style="flex:none;margin-left:8px">${x.v > 0 ? '+' : ''}${x.v}</span></div>`).join('')}</div>` : '<div class="k" style="font-size:12px;margin-top:6px">最近沒有大事影響口碑</div>'}
    <div class="k" style="font-size:12px;margin-top:6px">口碑越低，下一代願意簽約的人越少，一開始也越不信任你。</div></div>`;
}
function rivalView(){
  const me = { n:'你的事務所', fame:S.fame, me:1 }, all = [me, ...S.rivals], mx = Math.max(...all.map(x => x.fame), 1), order = [...all].sort((a, b) => b.fame - a.fame);
  let out = `<div class="sec" style="margin-top:2px">排行榜${S.rvShield > S.day ? ' · <span class="dg g">你正盯著他們</span>' : ''}${S.priceWar > S.day ? ' · <span class="dg r">價格戰中</span>' : ''}</div><div class="card">${order.map((b, i) => `<div class="rrow"><span class="rk">${i + 1}</span><span style="flex:1;min-width:0"><span style="${b.me ? 'color:var(--gold)' : ''}">${b.n}</span><span class="fb" style="display:block;margin-top:3px"><i style="width:${b.fame / mx * 100}%;background:${b.me ? 'var(--gold)' : '#6b5aa8'}"></i></span></span><b style="margin-left:8px">${fmt(Math.round(b.fame))}</b></div>`).join('')}</div>`;
  const ACT = [['spy', '盯動向', 150, '擋下對方下一次出招', '沒有風險', '<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>'],
               ['steal', '挖客戶', 400, '拿到一筆高報酬委託', '對方敵意 +1', '<path d="M4 12h12M12 6l6 6-6 6"/>'],
               ['leak', '爆料', 250, '六成機會讓對方名聲大跌', '失手會被說手段骯髒；敵意 +2', '<path d="M4 4h16v12H8l-4 4z"/>']];
  S.rivals.forEach((r, i) => { const hn = npc(i ? 'rival2' : 'rival'), cd = (r.cd || 0) > S.day, ho = r.hostile || 0;
    out += `<div class="vsc"><div class="vsh"><div class="vss"><span class="k" style="font-size:11px">你</span><b style="color:var(--gold)">${fmt(Math.round(S.fame))}</b></div><span class="vs px">VS</span><div class="vss" style="text-align:right"><span class="k" style="font-size:11px">${r.n}</span><b>${fmt(Math.round(r.fame))}</b></div></div>
      <div class="row" style="font-size:12px;margin:6px 0"><span>旗下勇者：${hn && hn.alive ? esc(hn.name) : '—'}</span><span>敵意 <span class="pips" style="display:inline-flex;vertical-align:middle">${[0, 1, 2, 3, 4].map(j => `<i class="${j < ho ? 'on' : ''}" style="${j < ho ? 'background:#ff7b7b' : ''}"></i>`).join('')}</span></span></div>
      ${r.last ? `<div class="k" style="font-size:12px;margin-bottom:6px">最近：${esc(r.last)}</div>` : ''}
      <div class="acts">${ACT.map(([k, n, c, ef, rk, ic]) => `<button class="actc" data-rv="${i}" data-rk="${k}" ${cd || S.gold < c ? 'disabled' : ''}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ic}</svg><b>${n}</b><span class="ef">${ef}</span><span class="rk2">${rk}</span><span class="pr">${fmt(c)}</span></button>`).join('')}</div>
      ${cd ? `<div class="k" style="font-size:11.5px;margin-top:6px">${r.cd - S.day} 個月後才能再對${r.n}出手</div>` : ''}</div>`; });
  out += `<div class="k" style="font-size:12px;margin:2px 2px 8px">出手越多，對方越常找你麻煩。</div>`;
  return out;
}
function eventView(h){
  const mo = S.day % 12, until = m => (m - mo + 12) % 12, reg = S.tour && S.tour.y === curY();
  const ev3 = [['武鬥大會報名', 7, reg ? '<span class="dg g">已報名</span>' : h.lv < 3 ? `四年一次・勇者 Lv3 才能報名` : '四年一次，會問你要不要報名', 1], ['武鬥大會', 9, reg ? `<span class="dg g">${esc(h.name)}會出賽</span>` : '四年一次・沒報名就不會出賽', 1], ['年度勇者大賞', 11, stageOf() >= 1 ? '五個獎項，也有「最操事務所」' : '事務所到「地方」階段才會入圍']];
  const th = (S.tHist || []).slice(-6).reverse(), ah = (S.awHist || []).slice(-6).reverse(), champs = (S.tHist || []).filter(t => t.me).length, wins = (S.awHist || []).reduce((a, t) => a + t.won, 0);
  const EIC = ['對手', '對手', '代表作'];   // v17.83 新版（design/ui/草圖_旗下與生平.png）
  return `<div class="sec2 f16 mu">接下來</div><div class="ev3">${ev3.map(([n, m, t, tour], i) => { const u = tour ? monthsToTour(m) : until(m); return `<div class="pb${u === 0 ? ' au' : ''}"${TIPA(EIC[i], n, t.replace(/<[^>]+>/g, ''))}>${IC(EIC[i], 3)}<b class="f14">${n}</b><span class="num">${IC('時間', 2)}<b>${u === 0 ? '本月' : u >= 12 ? Math.floor(u / 12) + ' 年' + (u % 12 ? ' ' + u % 12 + ' 月' : '') : u + ' 月'}</b></span><small class="mu">${t}</small></div>`; }).join('')}</div>
    <div class="g2n"><span class="pb num"${TIPA('對手', '武鬥大會冠軍', '')}>${IC('對手', 2)}<b>${champs}</b><small class="f14 mu">冠軍</small></span><span class="pb num"${TIPA('代表作', '大賞得獎數', '')}>${IC('代表作', 2)}<b>${wins}</b><small class="f14 mu">大賞得獎</small></span></div>
    <div class="sec2 f16 mu">比賽紀錄</div>${th.length || ah.length ? `<div class="pb nwl">${th.map(t => `<div>${IC('對手', 2)}<span class="f16">第 ${t.y} 年武鬥大會・${esc(t.hero)}</span><span class="pb ns etag ${t.me ? 'g' : 'p'}">${['首輪淘汰', '四強', '亞軍', '冠軍'][t.place]}</span></div>`).join('')}${ah.map(t => `<div>${IC('代表作', 2)}<span class="f16">第 ${t.y} 年勇者大賞・${esc(t.hero)}</span><span class="pb ns etag ${t.won ? 'g' : 'p'}">${t.won} 座${t.harsh ? '・最操' : ''}</span></div>`).join('')}</div>` : '<div class="pb ofc f14 mu">還沒有比賽紀錄</div>'}`;
}
function lifeColor(t){ return /冠軍|打倒|最佳|心願達成|傳說|守住|擊退/.test(t) ? '#f2c14e' : /重傷|倒下|跛|死|逃跑|醜聞|後遺症|分開|失戀/.test(t) ? '#ff7b7b' : /在一起|結婚|出生|求婚|戀/.test(t) ? '#e88aa8' : /找到|轉職|痊癒|朋友|買/.test(t) ? '#6fcf97' : '#59a8ff'; }
// v20.23：「選單」按鈕的紅數字＝四顆舊書籤的加起來；沒有數字但有「新」就掛「新」
function menuBadge(){ const e = $('bd_menu'); if (!e) return; let n = 0, nw = false; ['hero', 'quest', 'office', 'gear', 'set'].forEach(t => { const b = BDG[t]; if (!b || !b[0]) return; if (typeof b[0] === 'number') n += b[0]; else nw = true; });
  const v = n || (nw ? '新' : ''), key = String(v); if (e._k === key) return; e._k = key; e.textContent = v; e.className = 'bdg' + (v ? ' on' : '') + (!n && nw ? ' y' : ''); if (sheetT === 'menu') renderSheet(); }
// v12.5：底部徽章與排程進度
function updBadges(h){ setTimeout(menuBadge, 0);
  const set = (t, v, c) => { if (t !== 'menu') BDG[t] = [v, c]; const e = $('bd_' + t); if (!e) return; const on = v != null && v !== 0 && v !== ''; const key = on ? v + c : ''; if (e._k === key) return; e._k = key; e.textContent = on ? v : ''; e.className = 'bdg' + (on ? ' on' : '') + (c ? ' ' + c : ''); };
  const due = S.agTasks.filter(o => o.until - S.day <= 2).length + S.queue.filter(it => it.until && it.until - S.day <= 1).length;
  set('quest', due || ($('dQuest').classList.contains('on') ? '新' : 0), due ? '' : 'y');
  // v17.23：「買得起」要扣掉 3 個月開銷的預備金才算；第一代頭兩個月先不提醒買東西，讓新手先專心接任務
  const fresh = S.gen === 1 && S.day < 2, ok$ = p => !fresh && S.gold - p >= upkeep() * 3;
  const aff = ((S.keys || 0) > 0 ? Math.min((S.ware || []).length, S.keys) : 0) + (S.mt && S.mt.caravan ? 1 : 0);   // v18.6：有鑰匙能開的寶箱
  set('gear', aff, 'g');
  const up = (S.build ? [] : Object.keys(OFFICE).filter(k => (S.office[k] || 0) < officeMax(k) && ok$(officeCost(k, S.office[k] || 0)))).length + ($('dOffice').classList.contains('on') ? 1 : 0) + (S.q && /^rv/.test(S.q.key) ? 1 : 0);
  set('office', up, up && $('dOffice').classList.contains('on') ? 'y' : 'g');
  const cr = typeof cloud !== 'undefined' && cloud.remote, newer = cr && (cr.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cr.gen !== S.gen || cr.day !== S.day);
  set('set', newer ? '!' : 0, '');
  const pq = S.q && ['wedding', 'visitNpc', 'favor', 'npcLoan', 'kidnap', 'love', 'propose'].includes(S.q.key) ? 1 : 0, sk = S.npcs.filter(n => n.alive && (n.sick || 0) > S.day && n.aff >= 50).length;
  set('hero', pq + sk, pq ? '' : 'y');
  const ring = $('qRing'); if (ring) { const n = S.queue.length; ring.setAttribute('stroke-dashoffset', 182.2 * (1 - n / Q_MAX)); ring.parentNode.parentNode.classList.toggle('empty', !n && !['dead', 'retired', 'left'].includes(h.act)); ring.parentNode.parentNode.dataset.q = Math.min(n, Q_MAX); }   // v17.29：任務方塊下方 4 格進度
}
// 大事件：整頁劇情
const BIG_Q = new Set(['hid', 'draft2', 'kidnap', 'love', 'propose', 'retire', 'scandal', 'family', 'draft', 'rvPoach', 'plague', 'crisis', 'reveal', 'raid', 'tStrat', 'tAdv', 'aLeave', 'aPoach', 'aScandal', 'aBreak', 'aBully', 'aReport']);
// ================= v15：惡劣系統（惡名、惡行階梯、入獄、地下委託、稽查、抽身、改過）＋名聲的好處 =================
// 口碑＝雇主風評（你怎麼對待勇者）；惡名＝地下風評（事務所對外做了多少壞事），20 以下不顯示
const VICE_N = ['', '小毛病', '惡行', '犯罪', '失控'];
const CAUSE_N = { debt:'背債缺錢', family:'家裡缺錢', addict:'魔藥成癮', betray:'覺得被背叛', burn:'長期過勞', astray:'被人帶壞' };
function infamyAdd(v, why, accomp){
  S.infamy = clamp((S.infamy || 0) + v, 0, 100);
  if (S.infamy >= 20) S.infamySeen = 1;
  if (accomp) { S.accomp = S.accomp || []; S.accomp.push({ d:S.day, t:why }); if (S.accomp.length > 40) S.accomp.shift(); }
  if (v >= 5 && !offline && S.infamySeen) ev('warn', '惡名', `${why}（惡名 +${Math.round(v)}）`);
}
// 墮落的原因：玩家回頭看要找得到線索
function viceCause(h){
  if (h.addict) return 'addict';
  if ((h.ledAstray || 0) >= 2) return 'astray';
  if (h.wallet < 40 && h.goal === 'filial') return 'family';
  if (h.wallet < 40) return 'debt';
  if (h.trust < 30) return 'betray';
  if ((h.burn || 0) > 75) return 'burn';
  return null;
}
// 每月：主力的惡行階梯、改過、出獄後、事務所的地下世界
function viceTick(){
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  h.vice = h.vice || 0;
  S.infamy = Math.max(0, (S.infamy || 0) - .3);   // 惡名只會隨時間慢慢下降
  if (h.jailed) return;
  const cause = viceCause(h);
  // 改過的三步
  if (h.reform) reformTick(h, cause);
  else if (cause && h.vice < 4) {
    const p = .015 * (1.4 - hx(h, 'H')) * (1 + (h.stress > 70 ? .5 : 0)) * (S.underworld ? 1.4 : 1) * (hx(h, 'H') < .3 ? 1.3 : 1);
    if (chance(p)) viceUp(h, cause);
  }
  // 通緝中被包庇：每月可能被抓
  if (h.wanted && chance(.08)) { h.wanted = 0; jailHero(h, ri(18, 36), '公會的人還是找上門，把他帶走了'); infamyAdd(10, '包庇的通緝犯被抓到', true); }
  // 低誠實又缺錢的勇者：主動提議走門路
  if (!S.underworld && !offline && !S.q && hx(h, 'H') < .35 && h.wallet < 60 && h.trust >= 30 && chance(.04)) ask('vPropose', '老闆……我認識一些人，有門路賺快錢。要不要做？', ['好，介紹給我', '不要碰那些'], {}, 2);
  if (S.loan > 0 && S.gold < 0 && !S.underworld && !S.q && !offline && chance(.15)) ask('uwDebt', '（討債的人一腳踹開門：「還不出來？！——那就用你家勇者的身手來抵！」）', ['答應', '想辦法還錢'], {}, 2);
  // 地下世界：有把柄在別人手上之後，地下委託會一直來
  if (S.underworld) {
    const ug = S.agTasks.filter(t => t.ug);
    if (ug.length < 1 && chance(.15)) pushUg();   // v17.95：原本少於 2 件、每天 35%
  }
  // 王國稽查
  if ((S.infamy || 0) >= 70 && !S.q && !offline && S.day >= (S.auditCd || 0) && chance(.05)) { S.auditCd = S.day + 24; ask('vAudit', '（王國的稽查官來到事務所：「依法調閱貴事務所近年帳本。請配合。」）', ['配合調查', '銷毀帳本', '讓勇者頂罪'], {}, 2); }
  // 和事務所合不合：誠實的人待在黑心事務所會痛苦；不老實的人在乾淨事務所覺得被管
  if ((S.infamy || 0) > 30) { adj('trust', -hx(h, 'H') * S.infamy / 100 * 1.5); adj('stress', hx(h, 'H') * S.infamy / 100 * 2); }
  else if ((S.infamy || 0) < 10 && hx(h, 'H') < .3) adj('mood', -.5);
  // 名聲的感受：重視地位、外向的人越紅越開心；內向、想安穩的人越紅壓力越大
  const st = stageOf();
  if (st >= 1) {
    if (dw(h, 'status') || hx(h, 'X') > .65) adj('mood', .6 * st);
    if (hx(h, 'X') < .35 || dw(h, 'tranquility')) adj('stress', .7 * st);
  }
}
function viceUp(h, cause){
  h.vice++; h.cause = cause; h.viceLog = h.viceLog || [];
  const lv = h.vice;
  if (!offline) sys(`（線索：${h.name}最近好像${{ debt:'很缺錢', family:'常常寄錢回家，自己卻吃不飽', addict:'常常往神殿後面的小巷子跑', betray:'對你很冷淡', burn:'整個人很空洞', astray:'常常跟一些奇怪的人混在一起' }[cause]}）`);
  if (lv === 1) { ev('warn', '小毛病', pick([`${h.name}放了商會的鴿子`, `${h.name}喝醉在酒館鬧事`, `${h.name}跟人吵架摔東西`])); logLife('開始出現一些小毛病'); }
  if (lv === 2) {
    const k = pick(['bully', 'steal', 'claim']);
    if (k === 'bully') { const n = pick(S.npcs.filter(x => x.alive && x.role !== 'rival')); if (n) { n.aff = Math.max(0, n.aff - 15); ev('bad', '惡行', `${h.name}欺負了${n.name}`); } }
    if (k === 'steal') { const g = Math.min(Math.max(0, S.gold), ri(80, 200) + h.lv * 10); S.gold -= g; ev('bad', '帳目短少', `事務所的帳少了 ${fmt(g)} 金，${h.name}說不知道`); h.wallet += g; }
    if (k === 'claim') { ev('bad', '惡行', `${h.name}把同伴的功勞說成自己的`); S.npcs.forEach(n => { if (n.alive && n.aff >= 40) n.aff -= 5; }); }
    logLife('做了一些見不得人的事');
  }
  if (lv === 3) {
    const k = cause === 'addict' ? 'drug' : h.partner && hx(h, 'A') < .35 ? 'dv' : pick(['fraud', 'extort', 'guard']);
    const t = { fraud:'幫人詐騙商會', extort:'勒索小商家', guard:'替地方幫派圍事', drug:'在地下賭場用魔藥', dv:'對伴侶動手' }[k];
    h.crime = k; logLife(`犯下：${t}`);
    if (k === 'drug') h.addict = 1;
    if (k === 'dv') { const pa = npc(h.partner); if (pa) pa.aff = Math.max(0, pa.aff - 40); }
    if (!offline) ask('vCrime', `（記者阿哲衝進事務所：「你家${h.name}${t}——我手上有證據！你要怎麼處理？！」）`, ['包庇，把新聞壓下來', '交給公會處理', '勸他自首'], { k }, 2);
    else { addFame(-30); }
  }
  if (lv === 4) {
    const kill = hx(h, 'A') < .4 && chance(.4);
    h.wanted = 1; h.crime = kill ? 'kill' : h.crime;
    if (kill) { S.npcs.push(mkNpc({ id:'vf' + S.day, title:'被害者家屬', name:pick(['林太太', '陳先生', '王阿嬤', '小張']), sex:chance(.5) ? 'm' : 'f', role:'victim', age:ri(25, 70), pw:0, grudge:h.name }, 0)); logLife('在衝突中失手殺了人'); }
    if (!offline) ask('vWanted', `（公會發出通緝令：${h.name}${kill ? '在衝突中失手殺了人' : '犯下重罪'}，限期交人）`, ['交人', '包庇他'], { kill }, 2);
  }
}
function jailHero(h, m, why){
  h.jailed = 1; h.record = 1; h.wanted = 0; h.goneDays = m; setAct('gone'); h.alpha = 0; h.jailIn = S.day;
  ev('bad', '入獄', `${h.name}${why ? why + '，' : ''}被判服刑 ${m} 個月`); logLife(`入獄服刑 ${m} 個月`); remember('used', { n:'入獄' });
  S.queue = []; addFame(-Math.round(20 + m));
}
function jailRelease(){
  const h = H(); h.jailed = 0; h.alpha = 1; h.x = GX; h.y = GY; h.tx = GX; setAct('rest');
  S.npcs.forEach(n => { if (n.alive && n.role !== 'victim') n.aff = Math.round(n.aff * .3); });   // 很多人已經不認他了
  h.vice = Math.max(1, h.vice - 1); h.stress = 50; adj('mood', -10);
  ev('warn', '出獄', `${h.name}服刑期滿，回到村子。很多人已經不認他了`); logLife('出獄，回到村子');
  if (!offline) say(pickS(['……我回來了。你還願意帶我嗎？', '外面的空氣，好久沒聞到了']));
}
// 改過：承認 → 切斷原因 → 穩定期，可能復發
function startReform(h){ h.reform = { st:1, since:S.day }; adj('trust', 6); ev('good', '承認', `${h.name}終於說出了真話，想重新開始`); logLife('對經紀人說出真話，想改過'); }
function causeCleared(h, c){
  return { debt:h.wallet >= 150, family:h.wallet >= 150, addict:!h.addict, betray:h.trust >= 70, burn:(h.burn || 0) < 40, astray:(h.ledAstray || 0) === 0 }[c || h.cause] ?? true;
}
function reformTick(h, cause){
  const r = h.reform;
  if (r.st === 1 && causeCleared(h)) { r.st = 2; r.since = S.day; r.need = ri(12, 24); ev('good', '改過', `${h.name}斷掉了讓${pron(h)}墮落的原因（${CAUSE_N[h.cause] || '說不清楚的理由'}），進入穩定期`); }
  if (r.st >= 1 && h.stress > 75 && h.wallet < 40 && chance(.12)) { relapse(h, '壓力太大又缺錢'); return; }
  if (r.st === 2 && S.day - r.since >= r.need) {
    h.vice = Math.max(0, h.vice - 1); h.reform = null; h.ledAstray = 0;
    addFame(10); const fan = npc('fan'); if (fan && fan.alive) fan.aff = Math.min(100, fan.aff + 15);
    ev('good', '浪子回頭', `${h.name}撐過了穩定期，真的回到正軌了`); logLife('浪子回頭'); remember('reform');
  }
}
function relapse(h, why, byYou){
  h.reform = null; h.vice = Math.min(4, (h.vice || 0) + (byYou ? 1 : 0));
  if (byYou) { adj('trust', -20); if (!offline) say('……是你把我拉回去的。'); }
  ev('bad', '復發', `${h.name}又回到老路上了（${why}）`); logLife('改過失敗，又回到老路');
}
// 地下委託
const UG = [
  { k:'ugSmuggle', n:'地下委託：走私護送', gold:600, inf:6, fail:.32, d:'幫地下商會運一批不能見光的貨，被抓到就是醜聞' },
  { k:'ugDebt', n:'地下委託：替貴族討債', gold:450, inf:5, fail:.28, d:'去欠債的人家裡「好好談」，誠實、和善的人會很痛苦' },
  { k:'ugFix', n:'地下委託：打假賽', gold:700, inf:7, fail:.3, d:'在鬥技場故意輸，賭盤的人會付錢' },
  { k:'ugSabo', n:'地下委託：破壞對手的任務', gold:500, inf:6, fail:.3, d:'讓對手事務所的委託出包，對手名聲會跌' },
  { k:'ugGuard', n:'地下委託：替幫派圍事', gold:900, inf:9, d:'站在幫派那邊撐場面，可能要動手', violent:1, dk:[.8, 1.1], z:2 },
  { k:'ugHit', n:'地下委託：除掉某個人', gold:1800, inf:18, d:'沒有人會說出口的委託。要勇者本人同意', violent:1, dk:[1, 1.4], z:3, minInf:50 },
];
UG.forEach(u => { AGT[u.k] = { n:u.n, days:1, fame:0, gold:u.gold, z:u.z ?? -1, d:u.d }; });
function pushUg(){
  const h = H(), pool = UG.filter(u => (S.infamy || 0) >= (u.minInf || 0)), u = pick(pool); if (!u) return;
  S.agTasks.push({ id:S.day * 100 + ri(80, 99), ag:u.k, ug:1, inf:u.inf, fail:u.fail || 0, violent:u.violent || 0, n:u.n, days:1, D:u.dk ? Math.round(power(h) * rand(u.dk[0], u.dk[1])) : 0, z:u.z ?? -1, fame:0, gold:Math.round(u.gold * (1 + rkx() * .3)), share:.2, until:S.day + ri(3, 6) });
  if (!offline) ev('warn', '地下', `有人悄悄塞了一張紙條：「${u.n.replace('地下委託：', '')}」`);
}
function resolveUg(h, o){
  S.ugSkip = 0;   // v17.99：有接就重新算
  const pay = () => { const his = Math.round(o.gold * o.share); S.gold += o.gold - his; finAdd('ag', o.gold - his); h.wallet += his; };
  let ok = true;
  if (o.D) { const r = ratio(h, o.D) * compMul(o.comp) * teamMul(o); ok = winOf(o, winP(r)); }
  // v17.95：沒打鬥的也會出包（25～35%，細心、等級高的比較不會）
  else { const f = o.fail ?? ((UG.find(u => u.k === o.ag) || {}).fail || .3); if (chance(clamp(f - hx(h, 'C') * .1 - (h.lv >= 10 ? .05 : 0), .15, .4))) ok = false; }
  if (ok) {
    pay(); infamyAdd(o.inf, `完成「${o.n.replace('地下委託：', '')}」`, true);
    adj('stress', hx(h, 'H') * 15 + (o.violent ? hx(h, 'A') * 15 : 0)); adj('trust', -hx(h, 'H') * 6);
    if (o.ag === 'ugSabo') { const rv = pick(S.rivals); rv.fame = Math.max(0, rv.fame - 80); }
    if (o.ag === 'ugHit') { h.vice = Math.max(h.vice || 0, 3); h.crime = 'kill'; logLife('接了一件沒有人會說出口的委託'); }
    ev('warn', '地下', `「${o.n}」辦完了，錢已經進帳`);
    if (h.reform) relapse(h, '又被派去做地下委託', true);
  } else {
    infamyAdd(o.inf, `「${o.n.replace('地下委託：', '')}」出包被發現`, true); adj('trust', -6);
    h.ugExpT = `${h.name}辦的「${o.n.replace('地下委託：', '')}」出包，消息傳了出去`; revealScandal('ug', 0, 0);   // v19.21：出包變醜聞（醜聞再加惡名）
    if (o.violent && chance(.3)) injure('heavy', `「${o.n}」出事`);
    S.gold -= o.gold; finAdd('ag', -o.gold); ev('bad', '罰款', `「${o.n.replace('地下委託：', '')}」出包，事務所被罰 ${fmt(o.gold)} 金`);   // v17.95
    if (o.ag === 'ugSmuggle' && chance(.3)) jailHero(h, ri(1, 2), '走私被查獲');
  }
}
// 黑心路線的入口：被找上門
// v17.99：地下委託一直不接，地下商會越來越不耐煩（連續次數 S.ugSkip；接一件就歸零）
function ugSkipped(it){
  if (!S.underworld) return; const h = H(), n = S.ugSkip = (S.ugSkip || 0) + 1, nm = it.n.replace('地下委託：', '');
  if (n === 1) { ev('warn', '地下', `「${nm}」你沒接。送紙條的人只說了一句：「我們記下來了。」`); return; }
  if (n === 2) { const loss = ri(300, 800); S.gold -= loss; finAdd('other', -loss); adj('stress', 10);
    ev('bad', '地下', `地下商會的人半夜上門，砸了事務所的門窗（損失 ${fmt(loss)} 金）。「下次就不是門窗了。」`); if (!offline) say('老闆……他們是認真的'); return; }
  const k = n - 2, mul = 1 + (k - 1) * .5;   // 第 3 次起每多一次加重 50%
  const hurts = [
    () => { const heavy = n >= 6 && chance(.3 + (n - 6) * .1); injure(heavy ? 'heavy' : 'light', '在巷子裡被地下商會的人堵'); adj('trust', -3); },
    () => { addFame(-Math.round(50 * mul)); infamyAdd(Math.round(5 * mul), '地下商會把你的把柄爆給報社', true); },
    () => { const loss = Math.round(rand(500, 900) * mul); S.gold -= loss; finAdd('other', -loss); ev('bad', '地下', `事務所又被砸了一次（損失 ${fmt(loss)} 金）`); },
    () => { adj('stress', Math.round(12 * mul)); adj('mood', -Math.round(10 * mul)); ev('bad', '地下', `${h.name}家門口被潑了紅漆`); },
  ];
  const cnt = n >= 4 ? 2 : 1; [...hurts].sort(() => Math.random() - .5).slice(0, cnt).forEach(f => f());
  ev('bad', '地下', `你已經連續 ${n} 次沒接地下委託，地下商會越來越不耐煩了`);
  if (n >= 5 && !offline && !S.q) quitUnderworld();   // 對方直接「請你出面談談」
}
function enterUnderworld(why){ if (S.underworld) return; S.underworld = 1; S.uwSince = S.day; infamyAdd(5, why, true); pushUg(); }
function quitUnderworld(){
  if (!S.underworld || S.q) return false;
  ask('vQuit', '（你跟地下商會說想抽身。對方笑了：「要走可以，總得留下點什麼。」）', [`付 ${fmt(quitCost())} 金`, '做最後一件委託', '直接翻臉'], {}, 2); return true;
}
const quitCost = () => Math.round(3000 + (S.infamy || 0) * 60);
// 和地下世界有關的問答
Object.assign(QH, {
  uwDebt(i){ if (i === 0) { S.loan = Math.max(0, S.loan - 1500); enterUnderworld('用勇者的身手抵高利貸'); } else { adj('stress', 10); addFame(-20); ev('warn', '討債', '討債的人在村子裡大聲嚷嚷，大家都知道你欠錢了'); } },
  vPropose(i){ if (i === 0) { enterUnderworld('勇者介紹了地下的門路'); adj('trust', 4); say('交給我，你不會後悔的'); } else { adj('trust', -2); say('……好吧'); } },
  vCrime(i, d){ const h = H();
    if (i === 0 || i < 0) { infamyAdd(8, `包庇勇者${h.name}的罪行`, true); enterUnderworld('包庇勇者，被人抓住了把柄'); adj('trust', 6); return; }
    if (i === 1) { jailHero(h, ri(6, 18), '被交給公會'); adj('trust', -25); repAdd(1, '把犯錯的勇者交給公會'); return; }
    if (h.trust >= 55 || hx(h, 'H') > .5) { jailHero(h, ri(3, 8), '自首，審判前就悔改，獲得減刑'); h.reform = { st:1, since:S.day }; adj('trust', 8); }
    else { say('自首？你在開玩笑吧'); adj('trust', -8); infamyAdd(4, '勇者的罪行傳了出去', false); addFame(-40); } },
  vWanted(i, d){ const h = H();
    if (i === 0 || i < 0) { jailHero(h, d.kill ? ri(36, 60) : ri(18, 36), '你把他交了出去'); adj('trust', -30); return; }
    infamyAdd(15, `包庇通緝犯${h.name}`, true); enterUnderworld('包庇通緝犯'); adj('trust', 10); h.wanted = 1; },
  vAudit(i){ const h = H();
    if (i === 0 || i < 0) { const f = 300 + (S.accomp || []).length * 80; S.gold -= f; addFame(-50); S.infamy = Math.max(0, S.infamy - 20); repAdd(3, '配合王國稽查'); ev('warn', '稽查', `你配合調查，繳了 ${fmt(f)} 金罰款`); return; }
    if (i === 1) { if (chance(.4)) { addFame(-150); infamyAdd(15, '銷毀帳本被發現', true); ev('bad', '稽查', '銷毀帳本的事被發現了，全王國都在罵你的事務所'); } else infamyAdd(5, '銷毀帳本', true); return; }
    jailHero(h, 24, '替事務所頂罪'); adj('trust', -40); S.infamy = Math.max(0, S.infamy - 25); S.accomp = S.accomp || []; S.accomp.push({ d:S.day, t:`讓${h.name}替事務所頂罪` }); },
  vQuit(i){
    if (i === 0) { const c = quitCost(); if (S.gold < c) { sys('錢不夠，對方不收'); return; } S.gold -= c; S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); ev('good', '抽身', '你付了錢，和地下商會斷了關係'); return; }
    if (i === 1) { const h = H(), u = UG.find(x => x.k === 'ugGuard'); S.agTasks.push({ id:S.day * 100 + 98, ag:u.k, ug:1, inf:u.inf, violent:1, last:1, n:'地下委託：最後一件事', days:1, D:Math.round(power(h) * 1.2), z:2, fame:0, gold:0, share:0, until:S.day + 6 }); S.quitAfter = 1; ev('warn', '抽身', '對方給了最後一件委託，做完就放你走'); return; }
    addFame(-100); infamyAdd(10, '翻臉後，地下商會把你的把柄公開了', true); S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); ev('bad', '抽身', '你直接翻臉。地下商會把你的把柄公開了'); },
  vWhistle(i, d){ const h = H();
    if (i === 0) { adj('trust', 8); S.agTasks = S.agTasks.filter(t => !t.violent); ev('good', '收手', `你答應${h.name}不再碰這種事`); return; }
    addFame(-120); infamyAdd(12, `${h.name}向公會舉報了事務所`, true); S.underworld = 0; S.ugSkip = 0; S.agTasks = S.agTasks.filter(t => !t.ug); die(`受不了事務所的黑幕，向公會舉報後離開`, 'left'); },
});
['vCrime', 'vWanted', 'vAudit', 'vQuit', 'vWhistle'].forEach(k => BIG_Q.add(k));

// 名聲的好處：更好的新人（換代、招募）
function fameRecruit(list){
  return list.map(n => {
    if (n.joined != null) return n;   // 旗下藝人不受影響
    if (S.fame >= 450) n.trust = clamp(n.trust + 10, 5, 95);
    if (S.fame >= 1200 && chance(.5)) { const good = ['genius', 'lucky', 'iron', 'social'].filter(p => PERKS[p] && !n.perks.includes(p)); if (good.length) n.perks.push(pick(good)); }
    return n;
  });
}

// ================= v16：旗下藝人、交換主力、勇者之間的關係 =================
// 主力＝S.hero（鏡頭、聊天、完整大事件）；旗下藝人＝S.artists（背景簡化模擬，但保留完整人格）
const AR = () => S.artists || (S.artists = []);
const uidOf = h => h.uid || (h.uid = 'u' + (S.uidN = (S.uidN || 0) + 1));
const arById = id => AR().find(a => a.uid === id);
const allHeroes = () => [H(), ...AR()].filter(Boolean);
const heroBy = id => allHeroes().find(x => uidOf(x) === id);
const A_POLICY = { safe:'穩定賺錢', fame:'衝名聲', rest:'休養', follow:'跟著主力' };
const A_TALK = { cheer:'cheer', meal:'meal', talk:'heart', praise:'praise', scold:'scold', drink:'drink', gift:'gift' };   // v17.102：藝人也能稱讚、責備、喝酒、送禮   // 藝人的三種互動，和主力共用冷卻（經紀人的時間有限）
const aKnown = (a, k) => (S.day - (a.joined ?? S.day)) >= HEX_REVEAL[k] * 2;   // 藝人相處少，個性看出來要兩倍時間
function aAdj(a, k, v){
  if (a === H()) return adj(k, v);
  if (k === 'stress' && v > 0) v *= T(a).stress * (.7 + .6 * hx(a, 'E'));
  if (k === 'mood' && v < 0 && hasP(a, 'glass')) v *= 1.4;
  if (k === 'trust' && v < 0 && a.trait === 'loyal') v *= .5;
  a[k] = clamp((a[k] || 0) + v, 0, 100);
}
function aExp(a, n){
  if (a === H()) return gainExp(n);
  n *= (hasP(a, 'genius') ? 1.3 : 1) * (.85 + .3 * hx(a, 'C')) * (S.coach ? 1.2 : 1) * (S.dojo ? 1.1 : 1) * (1 + (S.office.gym || 0) * .12);   // v17.100：武館也算藝人
  const m = relOf(a).find(r => r.t === 'mentor' && r.jr === uidOf(a)); if (m) n *= 1.15;   // 師徒：後輩經驗加成
  if (relOf(a).some(r => r.t === 'rival')) n *= 1.1;
  a.exp += n;
  while (a.exp >= expNeed(a.lv)) { a.exp -= expNeed(a.lv); a.lv++; if (a.lv % 5 === 0) a.log.push({ d:S.day, age:a.age, t:`升到 Lv${a.lv}` }); if (typeof artistJob === 'function' && [15, 30, 45].includes(a.lv)) artistJob(a); }   // v18：藝人也轉職
}
// v17.100：藝人經驗改成照區域怪物給固定量（跟主力一樣，等級越高升越慢）。
// 主力白天打怪一個月約 10 隻；藝人拿同一區的 7 成。
const aMonExp = (z, r) => ZONES[z].exp * 10 * RISK_MUL[danger(r).i] * (r > 2 ? .5 : 1) * .7;
const aLog = (a, t) => { a.log = a.log || []; a.log.push({ d:S.day, age:a.age, t }); };
const aSafeZone = a => { let z = 0; for (let i = 0; i <= topZ(); i++) if (ratio(a, zD(i)) >= 1.3) z = i; return z; };
// 跟著主力的藝人，讓主力出任務時戰力加成（好搭檔再多一點）
function followBonus(){
  const fs = AR().filter(a => a.policy === 'follow' && !a.away && !a.bed);
  let b = 0; fs.forEach(a => { b += .08 + (relGet(uidOf(H()), uidOf(a)).t === 'partner' ? .05 : 0); });
  return 1 + Math.min(.25, b);
}

// ---------- 招募 ----------
function artistPool(force){
  if (!force && S.aPool && S.day - (S.aPoolDay || -99) < 6) return S.aPool;
  const h = H(), out = [];
  out.push({ tag:'公會介紹的新人' });
  const fan = npc('fan'); if (fan && fan.alive && fan.age >= 16 && fan.aff >= 40) out.push({ name:fan.name, sex:fan.sex, tag:`崇拜${h.name}的${fan.name}`, trust:80, fanId:fan.id });
  out.push({ tag:'從別村來的流浪者', trust:35 });
  const rv = S.rivals.find(r => (r.hostile || 0) >= 1 || r.fame > S.fame * .8); if (rv) out.push({ tag:`${rv.n}不得志的勇者`, trust:45, lv:ri(4, 10) + rankOf() });
  if ((S.infamy || 0) >= 40) out.push({ tag:chance(.5) ? '剛出獄、走投無路的人' : '有前科、聽說你不問過去', trust:40, shady:1 });
  if (h.child && h.age - (h.child.born ?? 99) >= 16) out.push({ name:h.child.name, sex:h.child.sex, tag:`${h.name}的${h.child.sex === 'm' ? '兒子' : '女兒'}`, trust:75, kid:1 });
  if (hasU('foreign')) out.push({ tag:'從遙遠國度來的勇者', trust:50, lv:ri(10, 20) });
  if (S.fame >= 800) out.push({ tag:'慕名而來的新人', trust:60 });
  if ((S.coachUp || 0) > S.day) out.unshift({ tag:'上過你家勇者課的新人', trust:65 });   // v17.92：公會新人教練
  let keep = S.rep < 15 ? 1 : S.rep < 30 ? 2 : out.length;
  if (S.day >= 2) { out.sort((x, y) => (y.name || y.kid || y.fanId ? 1 : 0) - (x.name || x.kid || x.fanId ? 1 : 0)); keep = chance(.5) || out[0].name ? 1 : 0; }   // v17.102：選秀大會是主要來源，平常偶爾 1 個
  S.aPool = fameRecruit(out.slice(0, keep).map(o => { const a = newHero({ ...o, gen:S.gen }); a.tag = o.tag; if (o.lv) { a.lv = o.lv; } if (o.shady) { a.hex.H = Math.min(a.hex.H, ri(10, 35)); a.honest = a.hex.H; a.record = 1; } if (o.fanId) a.fanId = o.fanId;
    a.age = o.kid ? 16 + rand(0, 2) : rand(18, 27); a.trust = clamp(a.trust + (S.rep - 60) / 2, 5, 95); return a; }));
  S.aPoolDay = S.day; return S.aPool;
}
function hireArtist(i){
  const p = artistPool(), a = p[i]; if (!a) return { ok:false, why:'沒有這個人' };
  if (AR().length >= artistSlots()) return { ok:false, why:`名額已滿（${artistSlots()} 位）` };
  p.splice(i, 1); uidOf(a); a.joined = S.day; a.policy = 'safe'; a.cut = 30; a.mlog = ''; a.act = 'idle'; a.log = a.log || [];
  if (a.fanId) { const f = npc(a.fanId); if (f) { f.alive = false; f.gone = 'hero'; } delete a.fanId; }
  AR().push(a); ev('good', '簽約', `${a.name}（${a.tag}）成為事務所的旗下藝人`); aLog(a, '加入事務所'); renderAll && renderAll();
  return { ok:true };
}
// 解約／轉讓給對手／退休
function releaseArtist(id, how = 'release'){
  const a = arById(id); if (!a) return;
  S.artists = AR().filter(x => x !== a);
  if (how === 'transfer' && S.day - (a.joined ?? -99) < 12) { S.artists.push(a); return; }   // v17.96：簽約滿 12 個月才能轉讓
  if (how === 'transfer') { const r = pick(S.rivals); r.fame += 20 + a.lv; S.gold += 150 + a.lv * 40; ev('', '轉讓', `${a.name}轉到${r.n}，對方付了轉讓費`); }
  else if (how === 'retire') { ev('good', '退休', `${a.name}退休了`); }
  else { if (a.trust < 40) repAdd(-3, '解約藝人說事務所壞話'); ev('', '解約', `你和${a.name}解約了`); }
  relDrop(id);
}

// ---------- 每月背景生活 ----------
function artistTick(){
  const h = H();
  // 名額變少：超過的人被迫離開
  while (AR().length > artistSlots()) { const a = AR()[AR().length - 1]; releaseArtist(a.uid, 'release'); if (!offline) ev('bad', '名額', `事務所規模縮小，${a.name}只能離開`); }
  // 階級解鎖的一次性效果
  if (false) { S.rivals.push({ n:'東方龍門經紀', fame:Math.round(S.fame * .7), abroad:1 }); if (!offline) ev('warn', '新對手', '跨國的「東方龍門經紀」進入王國，開始搶生意'); }
  if (hasU('coach') && S.coachUntil > S.day && S.coachUntil < 1e8) S.coachUntil = 1e9;
  const lines = [];
  AR().slice().forEach(a => {
    uidOf(a); a.age = (a.age || 20) + 1 / 12;
    a.mz = -1;
    if (a.away > 0) { a.away--; a.mz = -9; a.mlog = a.jailed ? '服刑中' : '不在事務所'; if (!a.away && a.jailed) { a.jailed = 0; a.record = 1; } return; }
    if (a.bed > 0) { a.bed--; aAdj(a, 'stress', -6); a.mlog = '養傷中'; lines.push(`${a.name}：養傷中`); return; }
    if ((a.onTeam ?? -1) >= S.day) { lines.push(`${a.name}：${a.mlog || '跟主力一起出任務'}`); return; }   // v17.102：組隊、守城
    if (typeof leadTick === 'function') try { leadTick(a, h); } catch (e) { console.error(e); }   // v17.102：爭主角
    // 這個月做什麼：方針＋個性
    let act = a.policy;
    if (a.task) act = 'task';
    else if (act !== 'rest' && (a.burn > 80 || a.sta < 20)) act = 'rest';
    else if (act !== 'rest' && (hx(a, 'C') < .3 || hx(a, 'C') < .3) && chance(.25)) act = 'slack';
    let txt = '';
    if (act === 'rest' || act === 'slack') {
      aAdj(a, 'stress', -10); a.burn = clamp((a.burn || 0) - 8, 0, 100); a.sta = 100; aAdj(a, 'mood', act === 'slack' ? 3 : 5);
      txt = act === 'slack' ? '這個月擺爛，沒接工作' : '休養了一個月';
    } else if (act === 'follow') {
      { const fz = aSafeZone(a); aExp(a, aMonExp(fz, ratio(a, zD(fz))) * .7); } const g = Math.round(40 + a.lv * 12); a.wallet += g; aAdj(a, 'stress', 3); a.burn = clamp((a.burn || 0) + 2, 0, 100);
      relAdd(uidOf(h), uidOf(a), 2.5, 'follow'); a.mz = 'f'; txt = `跟著${h.name}出任務`;
    } else {
      const r = runArtistJob(a, act); txt = r.txt; if (r.dead) return;
    }
    // 抽成與待遇
    if (a.cut > 35) aAdj(a, 'trust', -(a.cut - 35) * .08); else if (a.cut < 20) aAdj(a, 'trust', .4);
    if (a.goal === 'seiko' && a.cut > 25) aAdj(a, 'trust', -.3);
    if (a.goal === 'etf' && a.wallet > 100) a.wallet *= 1.003;
    if (a.stress > 70) aAdj(a, 'mood', -4); if (a.mood < 30) aAdj(a, 'trust', -1);
    a.mlog = txt; lines.push(`${a.name}：${txt}`);
    if (!offline) artistBig(a);
  });
  if (!offline && lines.length) { addMsg('arep', `旗下月報（${lines.length} 位）`); S.msgs[S.msgs.length - 1].L = lines; }
  relTick();
}
// 藝人出一次工作（委託／事務所任務／指派的任務）
function runArtistJob(a, act){
  let z = aSafeZone(a), it = a.task, ag = false;
  if (act === 'fame' && !it) { const pool = S.agTasks.filter(t => !t.exam && !t.ug); if (chance(.6) && pool.length) { it = pool[ri(0, pool.length - 1)]; S.agTasks = S.agTasks.filter(t => t !== it); } else z = Math.min(topZ(), z + 1); }
  if (it && it.kind !== 'offer' && it.ag) ag = true;
  a.task = null; a.mz = ag && MSPOT[it.ag] ? -1 : (it ? it.z : z);
  const D = it ? (it.D || 0) : zD(z) * rand(.9, 1.3);
  const rt = D ? ratio(a, D) : 1.4 + hx(a, 'X') * .2;   // 非戰鬥任務：看個性適不適合
  const p = rt >= 1.3 ? .95 : rt >= .85 ? .7 : .4;
  // v18：要打的照職業真的打一遍（任務：simMission；平常的委託＝打一個月的怪：artistHuntSim）
  const fight = ag ? (it.D ? simMission(a, it) : null) : artistHuntSim(a, it ? it.z : z);
  const okF = fight ? (ag ? !!fight.ok : !(fight.light || fight.heavy || fight.nd)) : null;
  a.burn = clamp((a.burn || 0) + (act === 'fame' ? 4 : 2) + (a.stress > 70 ? 2 : 0), 0, 100); aAdj(a, 'stress', act === 'fame' ? 6 : 3); a.sta = clamp(a.sta - 25, 0, 100);
  if (fight ? okF : (offline || chance(p))) {
    aExp(a, ag ? ZONES[2].exp * 4 * (it.baseDays || it.days || 1) * .7 : Math.max(fight.exp * .7, 1));
    if (ag) {
      if (it.ug) infamyAdd(it.inf || 5, `${a.name}完成「${it.n.replace('地下委託：', '')}」`, true);
      const g = it.gold || 0; S.gold += g; finAdd('ag', g); a.wallet += Math.round(g * (it.share || .1)); PF_WHO = a; try { addFame(it.fame || 0); } finally { PF_WHO = null; } S.agDone = (S.agDone || 0) + 1; yr().ag++;
      if (it.exam && it.exam > (S.exam || 0)) { const r0 = rankOf(); S.exam = it.exam; const r1 = rankOf(); if (r1 > r0 && !offline) ev('good', '晉升', `${a.name}通過了升格考核！你的事務所升格為「${RANKS[r1][1]}」${unlockMsg(r1)}`); }
      aAdj(a, 'mood', (it.ag === 'variety' || it.ag === 'meet') ? (hx(a, 'X') > .6 ? 6 : -6) : 2);
      return { txt:`完成「${it.n}」，事務所名聲 +${it.fame || 0}` };
    }
    const Z = ZONES[it ? it.z : z], g = it ? it.reward : Math.round(fight.gold * (CLS[a.cls].gold || 1) * (1 + rkx() * .25));
    const cut = Math.round(g * a.cut / 100); S.gold += cut; finAdd('cut', cut); a.wallet += g - cut; yr().mis++;   // 藝人完成的委託也算年度配額
    aAdj(a, 'mood', 3); pfAdd(a, 1 + (it ? it.z : z));
    return { txt:`完成${Z.n}的委託，賺 ${fmt(g)} 金（事務所抽 ${fmt(cut)}）` };
  }
  // 失敗
  if (it && ag) { aAdj(a, 'mood', -6); if (fight && (fight.light || fight.heavy || fight.nd)) { a.bed = fight.heavy || fight.nd ? 4 : 1; a.hp = .6; a.lastHurt = S.day; } if (it.exam) S.examCd = S.day + 6; return { txt:`「${it.n}」失敗了${it.exam ? '，考核要半年後才能再考' : ''}` }; }
  if (fight && fight.nd ? chance(.3) : rt < .85 && chance(.15)) { artistDie(a, `在${ZONES[z].n}的委託中倒下`); return { txt:'', dead:true }; }
  a.bed = fight ? (fight.heavy || fight.nd ? 4 : 1) : ri(1, 3); a.hp = .6; aAdj(a, 'mood', -8); a.lastHurt = S.day;
  return { txt:`在${ZONES[it ? it.z : z].n}受傷，要休養 ${a.bed} 個月` };
}
function artistDie(a, why){
  S.artists = AR().filter(x => x !== a); aLog(a, why);
  repAdd(-8, '旗下藝人倒下'); addFame(5);
  ev('bad', '噩耗', `旗下藝人${a.name}${why}`);
  // 連帶：交情好的人心情大跌
  allHeroes().forEach(x => { const r = relGet(uidOf(x), a.uid); if (r.v >= 40) { aAdj(x, 'mood', -20); if (r.v >= 60 && x !== H()) x.wantRetire = 1; } else aAdj(x, 'mood', -5); });
  S.wall.push({ happy:0, rel:'旗下藝人', name:a.name, cls:jobName(a), age:Math.floor(a.age), lv:a.lv, end:'戰死', why, gen:a.gen || S.gen, kills:a.kills || 0 });
  relDrop(a.uid);
}
// 藝人的重大事件（整頁）：想離開、被挖角、醜聞
function artistBig(a){
  if (S.q) return;
  if ((a.trust < 20 || a.burn > 90 || a.wantRetire) && chance(.35)) { ask('aLeave', `（旗下藝人${a.name}來找你：「${heroSay(`老闆，我想${a.wantRetire ? '退休了' : '離開事務所'}。`, a)}」）`, ['好好談，給他放長假', '降低抽成到 20%', '好，讓他走'], { id:a.uid }, 2); return; }
  if (a.cut > 35 && a.trust < 50 && chance(.06)) { const r = pick(S.rivals); ask('aPoach', `（${r.n}私下接觸旗下藝人${a.name}，開出比較好的條件）`, ['降低抽成留住他', '相信他會留下', '想走就走'], { id:a.uid, r:S.rivals.indexOf(r) }, 2); return; }
  const w = (1 - hx(a, 'H')) * .5 + (1 - hx(a, 'A')) * .3 + (hasP(a, 'drinker') ? .3 : 0);
  if (chance(.012 * w)) { const t = pick([['酒後鬧事', 20], ['在市集跟人打架', 25], ['被拍到放商會鴿子', 15]]); ask('aScandal', `（旗下藝人${a.name}${t[0]}，記者阿哲已經在問了）`, ['公開道歉', '切割', '力挺'], { id:a.uid, f:t[1] }, 2); }
}

// ---------- 交換主力 ----------
const EMERGENCY = ['jail', 'wanted', 'private', 'gone'];
function swapWill(a){   // 藝人願不願意當主力（0–1）；信任 70 以上，UI 才顯示
  let w = .55 + dw(a, 'status') * .35 + (hx(a, 'X') - .5) * .5 - dw(a, 'tranquility') * .4 + (a.trust - 60) / 200;
  if (EMERGENCY.includes(H().act)) w += hx(a, 'O') > .6 ? .1 : -.1;   // 緊急接手：有人當機會，有人當爛攤子
  return clamp(w, .05, .95);
}
function canSwap(id){
  const a = arById(id), h = H(); if (!a) return { ok:false, why:'找不到這位藝人' };
  const emer = EMERGENCY.includes(h.act) || !!h.wanted || !!h.jailed;
  if (S.day - a.joined < 24) return { ok:false, why:`進事務所要滿兩年（還差 ${24 - (S.day - a.joined)} 個月）` };
  if (a.trust < 50) return { ok:false, why:'他對你的信任不到 50' };
  if (a.away || a.bed) return { ok:false, why:'他現在不在或在養傷' };
  if (['dead', 'retired', 'left', 'dying'].includes(h.act)) return { ok:false, why:'主力的人生已經結束，請從換代選人' };
  if (!emer) {
    if (S.day - (S.swapCd ?? -99) < 12) return { ok:false, why:`換角後 12 個月內不能再換（還差 ${12 - (S.day - S.swapCd)} 個月）` };
    if (h.mission || S.queue.length) return { ok:false, why:'主力還在任務中，或排程還沒清空' };
    if (S.q || a.task) return { ok:false, why:'還有沒回覆的事' };
    if (S.agTasks.some(t => t.exam && t.taken) || S.queue.some(t => t.exam) || (h.mission && h.mission.exam)) return { ok:false, why:'升格考核期間不能換人' };
  }
  return { ok:true, emer };
}
function swapMain(id){
  const c = canSwap(id); if (!c.ok) return c;
  const a = arById(id), old = H();
  if (!chance(swapWill(a))) { aAdj(a, 'trust', -2); ev('', '換角', `${a.name}婉拒了：「${heroSay('我現在這樣就好。', a)}」`); return { ok:false, why:'他拒絕了' }; }
  uidOf(old);
  // 舊主力的反應
  if (dw(old, 'status') || hx(old, 'X') > .65) { old.mood = clamp(old.mood - 15, 0, 100); old.trust = clamp(old.trust - 12, 0, 100); aLog(old, '被換下主力的位置'); }
  else if (dw(old, 'tranquility')) old.mood = clamp(old.mood + 5, 0, 100);
  // 粉絲反彈：舊主力越紅，名聲小跌越多
  const pop = Math.min(50, Math.round(old.lv * 1.2 + (old.bossKill ? 15 : 0)));
  addFame(-pop); const fan = npc('fan'); if (fan && fan.alive) fan.aff = Math.max(0, fan.aff - 10);
  // 交換位置
  S.artists = AR().filter(x => x !== a);
  old.joined = old.joined ?? old.born; old.policy = 'safe'; [old.cut, a.cut] = [S.cut, a.cut]; S.cut = a.cut; old.cut = old.cut ?? 30;
  old.away = EMERGENCY.includes(old.act) ? Math.max(old.privDays || 0, old.goneDays || 0, old.jailM || 0) : 0; old.act = 'idle'; old.alpha = 1; old.mission = null;
  AR().push(old);
  const born = S.day - Math.floor((S.day - a.joined) / 2);   // 當過藝人的時間算一半的相處
  a.age0 = a.age - (S.day - born) / 12; a.born = born; a.act = 'idle'; a.alpha = 1; a.x = old.x; a.y = old.y; a.tx = old.tx; a.ty = old.ty; a.talked = {}; a.mission = null; a.task = null;
  a.newMainUntil = S.day + 4; a.stress = clamp(a.stress + 15 * (.5 + hx(a, 'E')), 0, 100);
  S.hero = a; S.plan = 0; S.queue = []; S.swapCd = S.day;
  relAdd(uidOf(old), uidOf(a), relGet(uidOf(old), uidOf(a)).t === 'rival' ? -15 : -3);
  ev('warn', '換角', `${a.name}接下主力的位置，${old.name}轉為旗下藝人（粉絲反彈，名聲 -${pop}）`); logLife(`成為事務所的主力`);
  if (!offline) say(pickS(['……我會撐起來的', '換我上場了，對吧']));
  return { ok:true };
}

// ---------- 和藝人互動（和主力共用冷卻） ----------
function talkArtist(id, k, otherId){
  const a = arById(id), h = H(), key = A_TALK[k]; if (!a || !key) return { ok:false };
  if (talkLeft(h, key)) return { ok:false, why:`這個月的時間已經用掉了（還要 ${talkLeft(h, key)} 個月）` };
  if (k === 'meal' && S.gold < 30) return { ok:false, why:'錢不夠' };
  if ((k === 'drink' && S.gold < 80) || (k === 'gift' && S.gold < 150)) return { ok:false, why:'錢不夠' };
  h.talked[key] = S.day;
  if (k === 'cheer') { aAdj(a, 'mood', 8); aAdj(a, 'trust', 2); }
  if (k === 'meal') { S.gold -= 30; aAdj(a, 'mood', 10); aAdj(a, 'stress', -8); aAdj(a, 'trust', 4); }
  if (k === 'praise') { aAdj(a, 'mood', 8); aAdj(a, 'trust', 2); if (a.sulk > S.day) { a.sulk = 0; aAdj(a, 'trust', 3); } }
  if (k === 'scold') { aAdj(a, 'mood', -10); aAdj(a, 'stress', 6); aAdj(a, 'trust', hx(a, 'A') < .4 || a.trait === 'hot' ? -8 : -2); a.burn = clamp((a.burn || 0) - 5, 0, 100); if (a.policy === 'rest' && hx(a, 'C') < .3) a.policy = 'safe'; }
  if (k === 'drink') { S.gold -= 80; aAdj(a, 'mood', 14); aAdj(a, 'stress', -14); aAdj(a, 'trust', 5); }
  if (k === 'gift') { S.gold -= 150; aAdj(a, 'mood', 10); aAdj(a, 'trust', 3); if (a.sulk > S.day) a.sulk = 0; }
  if (k === 'talk') {
    if (otherId) {   // 調解兩個人：效果看你和兩人各自的信任
      const b = heroBy(otherId); if (b) { const g = 10 * ((a.trust + b.trust) / 200); relAdd(a.uid, otherId, g); ev('', '調解', `你找${a.name}和${b.name}好好談了一次`); }
    } else { aAdj(a, 'trust', a.trust >= 30 ? 6 : 2); if (a.trust >= 30) a.wantRetire = 0; }
  }
  return { ok:true };
}
function setPolicy(id, p){ const a = arById(id); if (a && A_POLICY[p]) a.policy = p; }
function setArtistCut(id, c){ const a = arById(id); if (!a) return; const o = a.cut; a.cut = clamp(Math.round(c), 0, 60); aAdj(a, 'trust', a.cut > o ? -(a.cut - o) * .4 : (o - a.cut) * .3); }
function assignAg(id, taskId){ const a = arById(id), i = S.agTasks.findIndex(t => t.id === taskId); if (!a || i < 0) return false; a.task = S.agTasks.splice(i, 1)[0]; return true; }

// ---------- 勇者之間的關係 ----------
const relKey = (x, y) => x < y ? x + '|' + y : y + '|' + x;
const relGet = (x, y) => (S.rel || (S.rel = {}))[relKey(x, y)] || { v:0, t:'' };
function relAdd(x, y, v, why){ if (!x || !y || x === y) return; const k = relKey(x, y), r = (S.rel || (S.rel = {}))[k] || (S.rel[k] = { v:0, t:'', f:0 }); r.v = clamp(r.v + v, -100, 100); if (why === 'follow') r.f = (r.f || 0) + 1; }
function relDrop(id){ Object.keys(S.rel || {}).forEach(k => { if (k.split('|').includes(id)) delete S.rel[k]; }); }
function relOf(h){ const id = uidOf(h); return Object.entries(S.rel || {}).filter(([k]) => k.split('|').includes(id)).map(([k, r]) => ({ ...r, other:k.split('|').find(x => x !== id) })); }
const REL_N = { mentor:'師徒', partner:'好搭檔', rival:'競爭對手', love:'戀人', clash:'不合', '':'' };
function relTick(){
  const hs = allHeroes(); if (hs.length < 2) return;
  hs.forEach(uidOf);
  let evOk = !offline && !S.q && S.day >= (S.relEvNext || 0);   // 勇者之間的事件：每 3 個月最多 1 件（重大事件除外）
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    const x = hs[i], y = hs[j], k = relKey(x.uid, y.uid), r = S.rel[k] || (S.rel[k] = { v:0, t:'', f:0 });
    // 合拍度＋搶同樣的東西
    r.v = clamp(r.v + ((compat(x, y) + compat(y, x)) / 2 - .75) * 3, -100, 100);
    if (dw(x, 'status') && dw(y, 'status')) r.v = clamp(r.v - .8, -100, 100);
    if (x !== H() && y !== H() && Math.abs((x.cut ?? 30) - (y.cut ?? 30)) >= 10) r.v = clamp(r.v - .5, -100, 100);
    const old = r.t, ageGap = Math.abs((x.age || 20) - (y.age || 20)), single = h => !h.partner && !h.loveId;
    let t = '';
    if (r.v <= -40) t = 'clash';
    else if (r.t === 'love' && r.v >= 20) t = 'love';
    else if (r.v >= 60 && single(x) && single(y) && x.age >= 20 && y.age >= 20 && (dw(x, 'romance') || dw(y, 'romance'))) t = 'love';
    else if (r.v >= 30 && ageGap >= 8) t = 'mentor';
    else if (r.v >= 50 && (r.f || 0) >= 6) t = 'partner';
    else if (dw(x, 'status') && dw(y, 'status') && Math.abs(x.lv - y.lv) <= 5) t = 'rival';
    if (t === 'mentor') r.jr = (x.age || 0) < (y.age || 0) ? x.uid : y.uid;
    r.t = t;
    // 關係變化的事件
    if (t !== old) {
      if (old === 'love' && t !== 'love') { x.loveId = y.loveId = null; if (!offline) { const lv = chance(.5) ? x : y; ask('aBreak', `（${x.name}和${y.name}分手了。在同一間事務所很尷尬，${lv.name}說想離開）`, [`好好談，留下${pron(lv)}`, `讓${pron(lv)}走`], { id:lv.uid }, 2); } continue; }
      if (!evOk) continue;
      if (t === 'love') {
        if (S.loveBan) { x.loveId = y.uid; y.loveId = x.uid; r.secret = 1; }
        else { x.loveId = y.uid; y.loveId = x.uid; ev('good', '戀愛', `${x.name}和${y.name}在一起了`); }
      }
      if (t === 'mentor') ev('good', '師徒', `${heroBy(r.jr === x.uid ? y.uid : x.uid).name}開始帶${heroBy(r.jr).name}，像師父帶徒弟一樣`);
      if (t === 'partner') ev('good', '好搭檔', `${x.name}和${y.name}默契越來越好`);
      if (t === 'rival') ev('', '較勁', `${x.name}和${y.name}開始互相較勁`);
      if (t === 'clash') ev('warn', '不合', `${x.name}和${y.name}處不來`);
      if (t) { S.relEvNext = S.day + 3; evOk = false; }
    }
    // 持續的效果
    if (t === 'rival') { aAdj(x, 'stress', 1.5); aAdj(y, 'stress', 1.5); }
    if (t === 'love' && S.loveBan) {   // 戀愛禁令：偷偷交往被拍到，醜聞比較嚴重
      [x, y].forEach(z => { if (dw(z, 'romance')) { aAdj(z, 'mood', -3); aAdj(z, 'trust', -1); } });
      if (!offline && chance(.06)) { addFame(-35); repAdd(-3, '藝人偷偷交往被拍到'); ev('bad', '醜聞', `${x.name}和${y.name}偷偷交往被拍到，記者大寫「事務所禁止戀愛」`); r.secret = 0; }
    }
    if (t === 'clash') {   // 職場霸凌：和善度低的人欺負新人
      const [bully, vic] = hx(x, 'A') < hx(y, 'A') ? [x, y] : [y, x];
      if (hx(bully, 'A') < .35 && (vic.joined ?? vic.born) > (bully.joined ?? bully.born)) {
        aAdj(vic, 'stress', 6);
        if (evOk && !S.q && chance(.25)) { ask('aBully', `（${vic.name}被${bully.name}欺負很久了，今天終於來找你）`, [`處理，訓斥${bully.name}`, `叫${pron(vic)}忍一下`, '不管'], { b:bully.uid, v:vic.uid }, 2); S.relEvNext = S.day + 3; evOk = false; }
      }
    }
    // 舉報與帶壞（接惡劣系統）
    const [bad, good] = hx(x, 'H') < hx(y, 'H') ? [x, y] : [y, x];
    if (hx(bad, 'H') < .3 && hx(good, 'H') > .7 && r.v < 0 && !S.q && !offline && chance(.03)) { ask('aReport', `（${good.name}私下來找你：「${heroSay(`${bad.name}一直在做見不得人的事，你要管嗎？`, good)}」）`, ['壓下來', '處理'], { b:bad.uid, g:good.uid }, 2); }
    else if (hx(bad, 'H') < .35 && r.v >= 20 && chance(.04)) { good.wallet = Math.max(0, (good.wallet || 0) - ri(20, 80)); aAdj(good, 'stress', 3); good.ledAstray = (good.ledAstray || 0) + 1; if (!offline && chance(.3)) ev('warn', '帶壞', `${bad.name}帶${good.name}去了地下賭場`); }
  }
}
function setLoveBan(on){ if (!!S.loveBan === !!on) return; S.loveBan = on ? 1 : 0; if (on) { repAdd(-3, '事務所禁止戀愛'); allHeroes().forEach(z => { if (dw(z, 'romance')) { aAdj(z, 'mood', -8); aAdj(z, 'trust', -4); } }); ev('', '規定', '事務所開始禁止藝人戀愛'); } else ev('', '規定', '事務所取消戀愛禁令'); }

// ---------- 問答 ----------
Object.assign(QH, {
  aLeave(i, d){ const a = arById(d.id); if (!a) return;
    if (i === 0 && a.trust >= 25) { a.away = 2; a.burn = 30; a.wantRetire = 0; aAdj(a, 'trust', 8); ev('good', '挽留', `${a.name}放了兩個月長假後會回來`); return; }
    if (i === 1) { a.cut = 20; aAdj(a, 'trust', 10); if (a.trust >= 25 && !a.wantRetire) { ev('good', '挽留', `${a.name}決定留下來`); return; } }
    releaseArtist(a.uid, a.wantRetire ? 'retire' : 'release'); },
  aPoach(i, d){ const a = arById(d.id); if (!a) return; const r = S.rivals[d.r] || S.rivals[0];
    const stay = clamp(a.trust / 100 + .25 - (a.burn || 0) / 200 + (i === 0 ? .2 : 0) - (i === 2 ? .2 : 0), 0, 1);
    if (i === 0) a.cut = Math.min(a.cut, 20);
    if (chance(stay)) { aAdj(a, 'trust', 4); ev('good', '挖角', `${a.name}拒絕了${r.n}`); return; }
    r.fame += 30; S.artists = AR().filter(x => x !== a); relDrop(a.uid); ev('bad', '跳槽', `${a.name}被${r.n}挖走了`); },
  aScandal(i, d){ const a = arById(d.id); if (!a) return;
    if (i === 0) { addFame(-Math.round(d.f / 2)); repAdd(1, '藝人醜聞後公開道歉'); aAdj(a, 'mood', -6); }
    else if (i === 1) { addFame(-Math.round(d.f / 3)); repAdd(-8, '醜聞時切割藝人'); aAdj(a, 'trust', -30); if (chance(.4)) { releaseArtist(a.uid, 'release'); return; } }
    else { addFame(-Math.round(d.f * 1.3)); repAdd(4, '醜聞時力挺藝人'); aAdj(a, 'trust', 15); }
    allHeroes().forEach(z => { if (z !== a) aAdj(z, 'stress', 3); });   // 連帶：其他人也被追問
    aLog(a, '爆出醜聞'); },
  aBreak(i, d){ const a = heroBy(d.id); if (!a || a === H()) return; if (i === 0 && a.trust >= 40) { aAdj(a, 'mood', -5); return; } releaseArtist(a.uid, 'release'); },
  aBully(i, d){ const b = heroBy(d.b), v = heroBy(d.v); if (!b || !v) return;
    if (i === 0) { aAdj(b, 'trust', -8); aAdj(v, 'trust', 6); relAdd(d.b, d.v, 15); }
    else if (i === 1) { aAdj(v, 'trust', -6); aAdj(v, 'stress', 5); }
    else { repAdd(-4, '放任職場霸凌'); aAdj(v, 'trust', -10); if (v !== H() && chance(.4)) { releaseArtist(v.uid, 'release'); ev('bad', '離職', `${v.name}受不了，離開了事務所`); } } },
  aReport(i, d){ const b = heroBy(d.b), g = heroBy(d.g); if (!b || !g) return;
    if (i === 0) { S.infamy = clamp((S.infamy || 0) + 5, 0, 100); aAdj(g, 'trust', -12); relAdd(d.b, d.g, -10); }
    else { aAdj(b, 'trust', -10); aAdj(g, 'trust', 6); repAdd(2, '處理藝人的問題'); } },
});

const EVT = { hid:['隱藏事件', '#2a2440'], vCrime:['罪行', '#3a1e24'], vWanted:['通緝令', '#3a1e24'], vAudit:['王國稽查', '#2e2a1e'], vQuit:['抽身', '#2a2030'], vWhistle:['吹哨', '#3a1e24'], aLeave:['旗下藝人想離開', '#16303a'], aPoach:['挖角', '#16303a'], aScandal:['醜聞', '#16303a'], aBreak:['分手', '#16303a'], aBully:['職場霸凌', '#16303a'], aReport:['舉報', '#16303a'], draft2:['王國徵召', '#2e2a1e'], kidnap:['急報', '#3a1e24'], raid:['魔物闖村', '#3a1e24'], draft:['徵召令', '#2e2a1e'], love:['心事', '#3a2440'], propose:['求婚', '#3a2440'], scandal:['醜聞', '#2a2a30'], retire:['退休', '#3a2e1e'],
  family:['家書', '#1e2a3a'], plague:['流行病', '#1e2e2a'], crisis:['周轉不靈', '#2e1e1e'], rvPoach:['挖角', '#24203a'], reveal:['真心話', '#2a2440'], tStrat:['武鬥大會', '#2e2a1e'], tAdv:['武鬥大會', '#2e2a1e'] };
// v14.4：大事件選項的後果提示——他越信任你，說得越清楚
const HINT = {
  draft2:(d, h) => [['他要去邊境，可能受傷', '名聲大跌，他會很感激'], ['駐守 3 個月，危險度看他的實力', '名聲 -80、信任 +8，下次徵召會提早來']],
  draft:(d, h) => [['他要去邊境，可能受傷', '花錢，他會感激', '名聲大跌，他會很感激'], ['駐守 3 個月，危險度看他的實力', `事務所付 ${fmt(d.fine || 0)}、信任 +5`, '名聲 -60、口碑 +4、信任 +8']],
  kidnap:(d, h) => { const dg = d.z != null ? danger(ratio(h, zD(d.z) * 1.25)).n : '有風險'; return [['他可能受傷，也可能救不回來', '花錢，大概救得回來', '朋友可能遇害，他會失望'], [`他親自去，對他來說「${dg}」`, '七成救得回來', '六成會遇害、信任 -6']]; },
  love:(d, h) => { const n = npc(d.id), p = n ? Math.round(clamp(n.aff / 100 + .1, 0, 1) * 100) : 50; return [['成不成看對方的心意', '他會失落、有點不滿', '交給他自己'], [`對方答應的機率約 ${p}%`, '心情 -12、信任 -4（他也可能不聽）', `他會自己去告白，機率約 ${p}%`]]; },
  propose:(d, h) => [['事務所出錢，他會很感激', '他會失落', '用他自己的錢，他會覺得你不夠意思'], ['婚禮辦成、信任 +10', '心情 -10、信任 -5', `他要出 300（他現在有 ${fmt(h.wallet)}）、信任 -2`]],
  retire:(d, h) => [['他會退休，這一代結束', '他會不滿、壓力變大', '他會非常不滿'], ['結局：安穩退休', '信任 -8、壓力 +10，一年後再問你', '信任 -20、心情 -15、壓力 +20']],
  scandal:(d, h) => { const a = d.att || 'sorry';   // v17.77：照他的態度
    return [[a === 'unfair' ? '他覺得自己沒錯，會很不服氣' : a === 'shrug' ? '名聲少扣一些，他無所謂' : '他會接受，名聲少扣一些', '花錢壓新聞，之後可能又爆出來', a === 'unfair' ? '他會覺得連你都不信他，很可能離開' : '他會非常受傷，可能離開', a === 'unfair' ? '名聲扣多一點，他會非常感激' : a === 'shrug' ? '名聲扣多一點，他覺得本來就沒事' : '名聲扣多一點，他會很感激', '贏了討回公道，輸了賠錢'],
      [a === 'unfair' ? '名聲傷害減半、口碑 +2、信任 -10、心情 -15' : a === 'shrug' ? '名聲傷害減半、口碑 +2、信任 -2' : '名聲傷害減半、口碑 +2、信任 +3', '名聲傷害只剩一成，三成機率之後又爆', a === 'unfair' ? '信任 -40、口碑 -12，一半機率他會離開' : '信任 -30、口碑 -12，四成機率他會離開', `名聲多扣三成、口碑 +6、信任 +${a === 'unfair' ? 20 : a === 'shrug' ? 8 : 15}${a === 'unfair' && !d.fake && h.trust >= 90 ? '；三成機率之後被拆穿' : ''}`, '大約六成會贏：對方賠錢、名聲掉；輸了你賠錢']]; },
  family:(d, h) => [['他會趕回去，大概來得及', '可能來不及見最後一面', '他會恨你'], ['回家 4 個月、信任 +8', '一半機率沒趕上：心情 -30、信任 -10', '信任 -20 以上，一半機率家人就這樣走了']],
  rvPoach:(d, h) => { const st = k => Math.round(clamp(h.trust / 100 + .25 - (h.burn || 0) / 200 + (S.cut <= 25 ? .1 : 0) - k, .08, .95) * 100); return [['他一定留下，但你少賺', '看他信不信任你', '他可能真的會走'], ['一定留下、信任 +6，抽成降到 20%', `他留下的機率約 ${st(0)}%`, `他留下的機率約 ${st(.2)}%`]]; },
  plague:(d, h) => [['他會很快好起來', '可能惡化'], ['健康 +40、信任 +6', '三成五機率惡化，嚴重時可能病逝']],
  crisis:(d, h) => [['設施會少一級', '之後每月要還錢', '事務所從頭開始'], ['賣掉等級最高的設施，拿回一半的錢', '拿到 1,500，之後每月還 60，共 2,200', '名聲、設施、代表作全部歸零']],
  reveal:(d, h) => [['他會很開心', '他會受傷', '他會很壓抑'], ['信任 +10、心情 +10', '信任 -8', '心情 -10、壓力 +8，「忠於自己」的遺憾變重']],
  raid:(d, h) => { const r = power(h) / zD(Math.min(topZ(), bestSafeZone() + 1)), p = Math.round(clamp(.35 + r * .4 + (isFr('mayor') ? .1 : 0), .2, .9) * 100); return [['可能受傷，守住了會很有名', '村子可能有人遇害'], [`守住的機率約 ${p}%，失敗會受傷`, '三成五機率有村民遇害']]; },
  tStrat:(d, h) => [['比較不容易受傷', '一般打法', '比較容易贏，也容易重傷'], ['戰力 ×0.9，輸了兩成會受傷', '戰力 ×1，輸了四成會受傷', '戰力 ×1.15，輸了七成會受傷、更容易重傷']],
  tAdv:(d, h) => HINT.tStrat(d, h),
};
let evShown = null;
// v17.76 大事件的大圖：全身 Q 版（16×16 放大 3 倍）放左下，表情泡泡（放大 2 倍）放右上（不蓋臉），整張用 CSS 放大
function evFig(c, h, e){ if (!c || !h) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  g.drawImage(kenCanvas(h, 'idle', 0, e), KEN_OX, KEN_OY + 1, 16, 16, 2, 30, 48, 48);
  const nm = e !== 'normal' && EMO_OF[e]; if (nm) { const s = emoStrip(nm); if (s) { const i = s.e.n > 1 ? ART_STILL(s) : 0; g.drawImage(s.cv, i * s.e.w, 0, s.e.w, s.e.h, 90 - s.e.w * 2, 0, s.e.w * 2, s.e.h * 2); } } }
function evPage(){
  { const q0 = S.q; if (q0 && evShown !== q0 && typeof bigAsk === 'function' && !$('end').classList.contains('on') && !$('dying').classList.contains('on') && !$('mission').classList.contains('on') && bigAsk(q0)) { evShown = q0; return; } }   // v19.15：對得到大事台詞的問答，改成劇場演
  const q = S.q; if (!q || !BIG_Q.has(q.key) || evShown === q || offline || $('end').classList.contains('on') || $('dying').classList.contains('on')) return;
  evShown = q; const sb = evSubject(q), h = sb || H(), sys0 = q.text.startsWith('（'), [tt, bg0] = EVT[q.key] || ['大事', '#22283a'], bg = sb ? '#16303a' : bg0;
  // v17.76 大事件新版（design-wip design/ui/草圖_大事件.png）：事件色場景＋大大的勇者＋表情泡泡；粗框紙卡、金框選項、和主畫面一樣的倒數條
  const tot = qTot(q), rem = q.rem != null ? q.rem : tot, lv = h.trust >= 70 ? 2 : h.trust >= 40 ? 1 : 0, hs = HINT[q.key] ? HINT[q.key](q.data || {}, h) : null;
  $('evp').innerHTML = `<div class="evs" style="background:${bg}">
      <div class="pb evtag"${TIPA('驚嘆', tt, sb ? '旗下藝人的大事' : '要你做決定的大事')}>${IC('驚嘆', 2)}<b>${tt}・${esc(h.name)}</b></div>
      <div class="pb evdue"${TIPA('時間', '還能想多久', '過了這幾個月沒回答，' + pron(h) + '會自己決定')}>${IC('時間', 2)}<b>剩 ${Math.max(0, q.until - S.day) + 1} 月</b></div>
      <canvas id="evFig" width="90" height="78" aria-label="${esc(h.name)}"></canvas></div>
    <div class="evb">
      ${q.key === 'scandal' && q.data && q.data.si != null && typeof scNewsHTML === 'function' ? scNewsHTML(q.data, h) : q.key === 'scandal' && q.data && q.data.head ? `<div class="pb ns evnews"${TIPA('近況', '報紙', '外面現在在傳的事')}>${IC('近況', 2)}<b>${esc(q.data.head)}${q.data.leak ? '。而且有人爆料你花錢壓新聞' : ''}</b></div>` : ''}
      <div class="pb ns evbox">${sys0 ? '' : `<span class="evn">${esc(h.name)}</span>`}<div>${esc(sys0 ? q.text.replace(/^（|）$/g, '') : q.text)}</div></div>
      ${hs ? `<div class="evh"><span class="num s"${TIPA('信任', trustTxt(h), '信任 40 以上才會說後果，70 以上會說清楚' + (q.key === 'scandal' ? '；90 以上看得出他是不是在說謊' : ''))}>${IC('信任', 2)}</span><span class="mu f14">${q.key === 'scandal' && q.data && q.data.att === 'unfair' && h.trust >= 90 ? (q.data.fake ? '他看起來是真的冤枉' : '他眼神有點閃躲') : ['看不出後果', '只透露大概', '把話說清楚了'][lv]}</span></div>` : ''}
      ${q.key === 'scandal' && q.data && q.data.si != null && typeof scCluesHTML === 'function' ? scCluesHTML(q.data, h) : ''}
      <div class="evo">${q.opts.map((o, i) => `<button class="pb au opt2" data-ea="${i}"><b>${esc(optTx(o)[0])}</b>${hs && lv && hs[lv - 1][i] ? `<small class="${lv === 2 ? 'cg' : 'co'}">${esc(hs[lv - 1][i].replace(/他/g, pron(h)))}</small>` : ''}</button>`).join('')}</div>
      <div class="qtime evq"${TIPA('時間', '限時回答', `時間到了，${pron(h)}會自己決定`)}>${IC('時間', 2)}<span class="pbar"><i id="evBar" style="width:${rem / tot * 100}%"></i></span><b id="evCd">${Math.ceil(rem / 1000)} 秒</b></div>
      <button class="pb ns evl" id="evLater">晚點再回答</button></div>`;
  $('evp').classList.add('on'); $('evp').scrollTop = 0; $('evp').onclick = null; evFig($('evFig'), h, EV_EXPR[q.key] || exprOf(h));
  const hidA = q.key === 'hid' && q.data && typeof hidArtStart === 'function' && hidArtStart(q.data.id);   // v20.97：隱藏事件照地點畫場景（js/hidart.js）
  $('evp').querySelectorAll('[data-ea]').forEach(b => b.onclick = () => { if (!hidA || S.q !== q) $('evp').classList.remove('on'); if (S.q === q) { const nt = optTx(q.opts[+b.dataset.ea] || '')[1]; hidLastLine = ''; answer(+b.dataset.ea); if (nt) toast(nt);
    if (hidA) { if (!hidArtReact(+b.dataset.ea, hidLastLine)) $('evp').classList.remove('on'); } } });   // 選完：主角換小動作，點一下才關
  $('evLater').onclick = () => $('evp').classList.remove('on');
}

// ---------- 底部頁籤 ----------
let sheetT = null, hexSel = null;
const SUBS = {
  hero:[['state', '檔案'], ['gear', '裝備與寶物'], ['ppl', '人際'], ['album', '相簿'], ['promise', '約定本']],   // v19.8（K4-1）：5 頁；舊頁 mind／life／charm／care／caravan／ledger／pplall 留著從按鈕進去
    // v19.0：書籤「勇者」＝原本的他＋人際（K4-0）   // v17.23：標籤縮短，手機上五個都放得下
  quest:[['q', '委託'], ['sch', '排程'], ['biz', '跑業務'], ['book', '案件簿']],   // v19.8（K4-2）   // v17.66：排程和接任務合成一頁
  gear:[['mat', '素材'], ['pot', '藥水'], ['chest', '寶箱'], ['smith', '鐵匠'], ['proc', '加工'], ['shop', '商店']],   // v19.7（K4-4）：倉庫 6 個小標籤；原本的裝備、照顧、商隊先放在「勇者」（第 7 批照 K4-1 重做）   // v18.47：素材   // v17.59：「他自己買的」搬到勇者檔案生平
  office:[['fac9', '設施'], ['asst', '助理'], ['vault', '寶物庫'], ['fame', '名聲'], ['money', '收支'], ['gens', '歷代']],   // v19.10（K4-3）：事務所 6 頁   // v19.0：旗下藝人取消、對手只比名聲
  set:[['set', '遊戲'], ['save', '存檔和其他']],   // v21.02（設定甲）：拆兩個小分頁
  agent:[['me', '經紀人'], ['cls', '上課']],   // v20.23：上課從經紀人資料拆出來（選單 › 經紀人 › 上課）
  menu:[['menu', '選單']],   // v19.9（經-4）：點左上你的小頭像
};
// v20.23（開發者「改成開羅那種選單」，草圖 ~/Desktop/勇者草圖_選單）：最下面四顆拿掉，右下一顆「選單」；打開一面大按鈕分五區，點一顆直接打開，上面一排是它的分支
// 每顆按鈕的分支：[哪一個面板, 哪一頁, 名字]；同一顆按鈕可以跨面板（倉庫裡的寶物庫在事務所面板）
const MB_G = ['照顧勇者', '接案子', '經營事務所', '買賣', '經紀人', '其他'];
const MB = {
  hero:{ g:0, n:'勇者', ic:'個性', tabs:[['hero', 'state', '狀態'], ['hero', 'mind', '個性'], ['hero', 'life', '生平']] },
  equip:{ g:0, n:'裝備', ic:'戰力', tabs:[['hero', 'gear', '身上裝備'], ['hero', 'care', '照顧用品']] },
  ppl:{ g:0, n:'人際', ic:'人際', tabs:[['hero', 'ppl', '身邊的人'], ['hero', 'ledger', '人情帳'], ['hero', 'pplall', '全部名冊']] },
  mem:{ g:0, n:'回憶', ic:'生平', tabs:[['hero', 'album', '相簿'], ['hero', 'promise', '約定本'], ['hero', 'mem', '回憶']] },
  q:{ g:1, n:'委託', ic:'任務', tabs:[['quest', 'q', '可接的'], ['quest', 'run', '進行中'], ['quest', 'done', '已完成']] },
  sch:{ g:1, n:'排程', ic:'排程', tabs:[['quest', 'sch', '本月排程'], ['quest', 'pol', '方針']] },
  biz:{ g:1, n:'交際', ic:'互動', tabs:[['quest', 'biz', '跑業務'], ['quest', 'rv', '對手動向', () => !featOn('rv')], ['quest', 'ug', '地下門路', () => !(S.ugKnow || S.underworld)]] },
  book:{ g:1, n:'案件簿', ic:'說明書', tabs:[['quest', 'book', '線索板'], ['quest', 'hid', '傳聞'], ['quest', 'closed', '結案紀錄']] },   // v21.02（一頁放完，開發者選甲）：傳聞搬到自己的分頁
  office:{ g:2, n:'事務所', ic:'事務所', tabs:[['office', 'fac9', '設施'], ['office', 'asst', '助理'], ['office', 'gens', '歷代', () => !featOn('gens')], ['office', 'news', '動態']] },
  fin:{ g:2, n:'財務', ic:'名聲', tabs:[['office', 'money', '收支'], ['office', 'fame', '名聲'], ['office', 'comp', '同業排名']] },
  ware:{ g:2, n:'倉庫', ic:'寶物', tabs:[['gear', 'mat', '素材'], ['gear', 'pot', '藥水'], ['gear', 'chest', '寶箱'], ['office', 'vault', '寶物庫']] },
  craft:{ g:2, n:'打造', ic:'鐵匠', tabs:[['gear', 'smith', '鐵匠'], ['gear', 'proc', '加工']] },
  shop:{ g:3, n:'商店', ic:'金幣', tabs:[['gear', 'shop', '買東西'], ['gear', 'sell', '賣東西']] },
  cara:{ g:3, n:'商隊', ic:'商隊', tabs:[['hero', 'caravan', '商隊']], lock:() => !(S.mt && S.mt.caravan) ? '還沒開放' : '' },
  me:{ g:4, n:'我的資料', ic:'互動', tabs:[['agent', 'me', '經紀人']] },
  cls:{ g:4, n:'上課', ic:'經驗', tabs:[['agent', 'cls', '上課']] },
  mini:{ g:5, n:'小地圖', ic:'地圖', tabs:[], fn:() => { closeSheet(); cellCard('view'); } },   // v20.27（開發者「右上角只留提醒，其他都放進選單」）
  set:{ g:5, n:'設定', ic:'設定', tabs:[['set', 'set', '遊戲'], ['set', 'save', '存檔和其他']] },
};
let mbK = null;   // 現在是從選單哪一顆按鈕打開的（null＝舊的面板，例如設定）
const mbFind = (t, s) => Object.keys(MB).find(k => MB[k].tabs.some(x => x[0] === t && x[1] === s)) || null;
const MB_BD = { hero:'hero', q:'quest', office:'office', ware:'gear', set:'set' };   // 原本四顆書籤的紅數字，掛到選單裡對應的按鈕
const BDG = {};
function menuView(){ const grp = gi => `<span class="mng">${MB_G[gi]}</span><div class="mngr${gi >= 3 ? ' two' : ''}">${Object.keys(MB).filter(k => MB[k].g === gi && featOn(k)).map(k => { const b = MB[k], lk = b.lock && b.lock(), bd = MB_BD[k] && BDG[MB_BD[k]];
    return `<button class="pb ns mnb${lk ? ' lk' : ''}" data-mb="${k}" ${lk ? 'disabled' : ''}>${IC(b.ic, 3, !!lk)}<b>${b.n}</b>${lk ? `<small>${lk}</small>` : ''}${bd && bd[0] ? `<i class="bdg on ${bd[1] || ''}">${bd[0]}</i>` : ''}</button>`; }).join('')}</div>`;
  const left = Object.keys(MB).filter(k => !featOn(k)).length;
  return `<div class="mnu">${grp(0)}${grp(1)}${Object.keys(MB).some(k => MB[k].g === 2 && featOn(k)) ? grp(2) : ''}<div class="mnh"><div>${grp(3)}</div><div>${grp(4)}</div></div>${grp(5)}${left ? `<div class="f14 mu" style="text-align:center;margin-top:10px">還有 ${left} 樣，事務所升級或玩久一點會慢慢開</div>` : ''}</div>`; }   // 買賣、經紀人各兩顆，並排一列
// v20.45（開發者 12/7「像開羅遊戲一樣一個一個慢慢打開」，K0 依推薦）：事務所升級或玩到第幾個月，先到先開；開的時候跳「新功能」卡片。
// 舊存檔（沒有 S.featNew）全部直接開。商隊、地下門路照舊碰到才開；歷代第一次換代才開。
const FEAT = [
  { r:1, m:6,  k:['ware', 'fin'],   t:'倉庫・財務', d:'勇者撿回來的素材、寶箱、藥水放在「倉庫」；「財務」看每個月賺多少、花多少，還有名聲。' },
  { r:2, m:12, k:['sch', 'ppl'],    t:'排程・人際', d:'「排程」可以先排好他一整個月要做什麼；「人際」看他認識的朋友、欠誰人情。' },
  { r:3, m:24, k:['craft', 'biz'],  t:'打造・交際', d:'素材可以拿去鐵匠「打造」裝備；「交際」讓你自己出門跑業務，帶案子回來。' },
  { r:4, m:36, k:['office', 'cls'], t:'事務所・上課', d:'可以蓋「事務所」的設施、請助理；「上課」培養你自己的本事。' },
  { r:5, m:48, k:['book', 'rv'],    t:'案件簿・對手動向', d:'「案件簿」整理一路上碰到的線索；「對手動向」看別家事務所在做什麼。' },
  { r:6, m:60, k:['mem'],           t:'回憶', d:'他的相簿、約定本和回憶，都收在這裡。' } ];
const featRow = k => FEAT.find(f => f.k.includes(k));
function featOn(k){ if (!S || !S.featNew) return true; if (k === 'gens') return false; if (k === 'book' && S.hidOpen) return true; if (k === 'cara') { if (S.mt && S.mt.caravan) S.caraSeen = 1; return !!S.caraSeen; } const f = featRow(k); if (!f) return true; return (S.featOpen || []).includes(f.r); }   // v20.61：book 聽到第一則傳聞就開（原本要第 48 個月）
function featTick(){ if (!S || !S.featNew || offline) return; S.featOpen = S.featOpen || []; const r = rankOf();
  for (const f of FEAT) { if (S.featOpen.includes(f.r) || !(r >= f.r || S.day >= f.m)) continue; S.featOpen.push(f.r);
    ev('good', '新功能', `選單開了新功能：${f.t}`); if (typeof openPop === 'function' && !document.querySelector('#mBox.on, #thea')) openPop(`<div style="text-align:center"><b class="f22">✨ ${esc(f.t)}</b><div class="f16" style="margin:10px 4px 4px;line-height:1.6">${esc(f.d)}</div><div class="f14 mu">在右上角的選單裡</div></div>`, '新功能', '說明書');
    if (typeof save === 'function') save(); break; } }
setInterval(() => { try { featTick(); } catch (e) {} }, 2000);
function mbOpen(k){ if (MB[k].fn) return MB[k].fn(); const [t, s] = MB[k].tabs[0]; openSheet(t, s); }
// v17.59：新版分頁（大圖示＋一行小字）；第二格回傳 true＝整顆變灰不能按
const PTAB = { gear:{ mat:['素材'], pot:['照顧'], chest:['寶物'], smith:['鐵匠'], proc:['布衣'], shop:['金幣'], gear:['戰力'], care:['照顧'], caravan:['商隊', () => !(S.mt && S.mt.caravan)] } };
const sub = {};
const SS = k => (sub[sheetT] || SUBS[sheetT][0][0]) === k;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { const t = b.dataset.t; if (sheetT) closeSheet(); else openSheet(t); });   // v20.23：只剩「選單」一顆；有東西開著就關掉
$('shB').addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (b && !b.disabled) mbOpen(b.dataset.mb); });
$('shX').onclick = closeSheet;
$('shHelp').onclick = e => { e.stopPropagation(); const h = H(); popAt($('shHelp'), `<b class="f16">怎麼玩</b><div class="f14" style="line-height:1.6">你是勇者的經紀人，不能直接操控${pron(h)}。設定方針、接委託、花錢、說話來影響${pron(h)}。${pron(h)}會累、會煩、會受傷、會逃跑，也可能死掉。死亡或退休後，選下一代繼續。</div><b class="f16">信任與提示</b><div class="f14" style="line-height:1.6">${pron(h)}越信任你，大事件的後果提示就說得越清楚：信任 40 以上看得到大方向，70 以上看得到實際機率。聊心事要信任 30 以上才有用。</div>`); };
$('cap').onclick = () => { if (sheetT === 'hero') closeSheet(); else openSheet('hero', 'state'); };
function openSheet(t, sb){ { const mk = sb && mbFind(t, sb); if (mk && !featOn(mk)) { toast('這個還沒開放：事務所升級或玩久一點就會開'); return; } }   // v20.45：點建築也擋住還沒開的功能
  if (typeof closeHMenu === 'function') closeHMenu(); sheetT = t; if (t === 'office' && sb && !['comp', 'news'].includes(sb) && !SUBS.office.some(x => x[0] === sb)) sb = { main:'money', comp:'fame', wall:'gens', news:'fame', art:'fac9' }[sb] || 'fac9'; /* v19.10：舊的事務所頁名對到新頁 */ if (t === 'quest' && ['ag', 'offer', 'due'].includes(sb)) { S.takeF = sb; sb = 'take'; } if (sb) sub[t] = sb; if (t === 'quest') $('dQuest').classList.remove('on'); if (t === 'office') $('dOffice').classList.remove('on'); document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); mbK = t === 'menu' ? null : mbFind(t, sub[t] || (SUBS[t] ? SUBS[t][0][0] : '')); if ($('bMenuT')) $('bMenuT').textContent = '關閉'; $('app').classList.add('shOn'); /* v21.01（開發者 12/8 一頁放完 ① 甲）：選單開著時訊息列縮成一行 */ document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', true)); renderSheet(); dockVars(); $('sheet').style.bottom = 'var(--navb)'; sheetMax(); $('sheet').classList.add('on'); }
// v19.89（開發者 12/6「打開會不見底端功能列」）：功能列浮在地圖上（z 9），面板（z 20）原本固定離底 60 點，會把功能列蓋掉 → 面板底邊直接貼在功能列上緣（量畫面上的位置，放大幾倍都對）
// v20.66（開發者 12/7「選單不要遮到下面的訊息列」）：面板底邊停在訊息列上面，訊息列一直看得到
const sheetFloor = () => { const A = $('app').getBoundingClientRect(), c = document.querySelector('#app .chat'), r = c && c.getBoundingClientRect(); return r && r.height && r.top > A.top + 200 ? r.top - 6 : A.bottom; };
function sheetDock(){ try { const sh = $('sheet'), n = $('nav').getBoundingClientRect(); if (!n.height) return; sh.style.bottom = '0px'; const b0 = sh.getBoundingClientRect().bottom; sh.style.bottom = '100px'; const k = (b0 - sh.getBoundingClientRect().bottom) / 100 || 1; let ty = 0; try { ty = new DOMMatrix(getComputedStyle(sh).transform).m42 || 0; } catch (e) {} sh.style.bottom = Math.max(0, (b0 - ty * k - sheetFloor()) / k) + 'px'; return k; } catch (e) { console.error(e); } return 0; }   // v21.00：原本的算法用到沒定義的 A，每次都出錯、面板底部一直停在 100；改成量兩次直接算：bottom 0 時的底 b0、每 1px 實際移動 k，扣掉還在滑的那段 ty   // v19.90：量的時候面板可能還在往上滑（transform 往下推），要把那段扣掉，不然滑完會被推出畫面上方
// v17.65：面板高度看內容，最高長到勇者卡下面（勇者卡一直看得到）
function sheetMax(){ const k = sheetDock() || UIZ; try { if (typeof actPlace === 'function') actPlace(); const c = $('actRow').getBoundingClientRect(), n = $('nav').getBoundingClientRect(); if (c.height && n.height) $('sheet').style.maxHeight = Math.max(160, (sheetFloor() - c.bottom - 8) / k) + 'px'; } catch (e) {}  fixH(); }   // v19.92（開發者 12/6「頁面打開不要遮擋到目前的進程，最高就到這個的下方」）：原本 ÷ UIZ，電腦視窗放大時算錯、面板長太高蓋到「勇者在做什麼」那條 → 改用 sheetDock 量出來的實際倍數；最低 160
// v17.73 有分頁的面板（人際、花錢、事務所）：換分頁時高度不變，固定撐到最高（勇者卡下面）
// v21.00（12/8 試跑：委託頁捲到底時，下面訊息列的字透到面板底部）：面板打開後，訊息列多了幾句、或冒出回答按鈕而長高，
// 面板底部還停在原本的位置，訊息列的舊句子就疊進面板底部 → 訊息列高度一變，面板底部跟著重新貼到訊息列上面
try { if (typeof ResizeObserver !== 'undefined') { let rzT = 0; new ResizeObserver(() => { if (!sheetT || !$('sheet').classList.contains('on')) return; cancelAnimationFrame(rzT); rzT = requestAnimationFrame(() => { if (sheetT) sheetMax(); }); }).observe(document.querySelector('#app .chat')); } } catch (e) {}
function fixH(){ const sh = $('sheet'), on = ['hero', 'gear', 'office'].includes(sheetT); sh.style.height = on && sh.style.maxHeight ? sh.style.maxHeight : ''; if (on) sh.style.minHeight = ''; }
let archArm = false;
function closeSheet(){ mbK = null; if (typeof hfIn !== 'undefined') hfIn = null; if (typeof mIn !== 'undefined') mIn = null; if ($('bMenuT')) $('bMenuT').textContent = '選單'; qSel = null; $('sheet')._t = null; resetArm = false; archArm = false; artScroll = null; sheetT = null; $('sheet').classList.remove('on'); $('app').classList.remove('shOn'); document.querySelectorAll('nav button').forEach(b => b.classList.remove('on')); }

// ================= v16 介面：旗下藝人、事務所內 =================
let arArm = null, artScroll = null; const arepOpen = new Set();   // 解約要按兩次
const CLS_C = { warrior:'#b5523b', archer:'#4f8a4a', mage:'#6a5ab0', thief:'#4a5a7a' };
let artExp = null, artSub = 'st';
const STAGE_C = ['#8b93a7', '#6fcf97', '#59a8ff', '#c99aff', '#f2c14e'];
function infamyView(){
  const v = Math.round(S.infamy || 0), ac = (S.accomp || []).slice().reverse();
  return `<div class="sec">惡名（地下風評：事務所對外做了多少壞事）</div><div class="card" style="border-color:#6a2a2e;background:#24181c">
    <div class="row"><b style="color:${v >= 60 ? '#ff7b7b' : v >= 30 ? '#ffb347' : '#6b4e33'};font-size:15px">${v >= 60 ? '惡名昭彰' : v >= 30 ? '小有惡名' : '有些傳聞'}</b><span>${v} / 100</span></div>
    <div class="xbar" style="margin-top:6px;background:#3a2a2e"><i style="width:${clamp(v, 2, 100)}%;background:#d0505a"></i></div>
    <div class="k" style="font-size:12px;margin-top:6px">${S.underworld ? `你和地下商會有往來，地下委託會一直送來。${S.ugSkip ? `已經連續 ${S.ugSkip} 次沒接，一直不接對方會越來越不客氣。` : '一直不接，對方會越來越不客氣。'}` : '目前和地下世界沒有往來。'}惡名會隨時間慢慢下降；60 以上，事務所的稱號會變成地下版本，70 以上可能被王國稽查。</div>
    ${ac.length ? `<details style="margin-top:6px"><summary class="k" style="font-size:12.5px;cursor:pointer">共犯紀錄（${ac.length}）</summary><div style="font-size:12.5px;margin-top:4px;line-height:1.6">${ac.map(x => `${ym(x.d)}：${esc(x.t)}`).join('<br>')}</div></details>` : ''}
    ${S.underworld ? `<button class="btn warn" data-uwq="1" style="width:100%;margin-top:8px" ${S.q ? 'disabled' : ''}>想辦法抽身</button>` : ''}</div>`;
}
function artStatus(a){
  if (a.away) return ['y', '✈', '不在'];
  if (a.bed) return ['r', '✚', '養傷'];
  if (a.wantRetire || a.trust < 25 || a.burn > 85) return ['r', '!', '有事'];
  if (a.task) return ['g', '⚑', '任務'];
  return { rest:['y', 'z', '休養'], follow:['g', '»', '同行'], fame:['g', '★', '衝名聲'], safe:['g', '⚔', '工作'] }[a.policy] || ['g', '⚔', '工作'];
}
function renderArow(){
  const el = $('arow'); if (!el || !S) return;
  el.innerHTML = AR().map(a => { const st = artStatus(a); uidOf(a);
    return `<button class="ahd" data-arow="${a.uid}" aria-label="${esc(a.name)}：${st[2]}"><span class="aav">${pimg(a)}<i class="dot ${st[0]}"></i></span><span class="tx2"><b style="font-weight:500">${esc(a.name)}</b><small><span class="sic">${st[1]}</span>${st[2]}</small></span></button>`; }).join('');
  el.querySelectorAll('[data-arow]').forEach(b => b.onclick = () => { artExp = b.dataset.arow; artSub = 'st'; openSheet('office', 'art'); });
}
function rankReq(i){
  const it = [['名聲', S.fame >= RANKS[i][0], `${fmt(S.fame)}/${fmt(RANKS[i][0])}`], ['代表作', (S.agDone || 0) >= AG_GATE[i], `${S.agDone || 0}/${AG_GATE[i]}`]];
  if (i >= 6) it.push(['魔王', !!S.bossDone, '骸骨魔王']);
  if (examLv(i)) it.push(['考核', (S.exam || 0) >= i, (S.exam || 0) >= i ? '通過' : rankOk(i) ? '可以考了' : '未考']);
  return it.map(([n, ok, d]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✓' : '✗'} ${n} ${d}</span>`).join('');
}
function timeDots(){
  const h = H(); if (!h || !h.talked) return '';
  const free = TALK.filter(t => !talkLeft(h, t.k)).length;
  return `<div class="tdots" aria-label="這個月還能做 ${free} 種互動"><span>經紀人的時間</span>${TALK.map(t => `<i class="${talkLeft(h, t.k) ? '' : 'on'}" title="${t.n}"></i>`).join('')}<b>還能做 ${free}/${TALK.length} 種</b></div>`;
}
function evSubject(q){ const d = q.data || {}, id = d.id || d.v || d.g; const x = id && typeof id === 'string' ? heroBy(id) : null; return x && x !== H() ? x : null; }
function drawArtists(now, view, hm){
  const h = H(), list = AR(); if (!list.length) return;
  const [px, py] = view === 'vil' ? villagePos(h) : [h.x, h.y];
  let fk = 0, vk = 0;
  list.forEach((a, i) => {
    let x, y, lying = !!a.bed;
    if (a.mz === -9) return;
    const ahr = hourOf(), aday = ahr >= 7 && ahr < 18.5, asleep = ahr >= 22.5 || ahr < 6.5; let atk = false, mon = null;   // v17.10
    if (a.mz === 'f') { if (hm !== view || heroHidden(h)) return; fk++; x = px - 15 * fk; y = py + 2 + (fk % 2) * 3; }
    else if (a.mz === -1 || a.mz == null || a.bed || !aday) { if (view !== 'vil' || (asleep && !a.bed)) return; vk++;   // 晚上回村；深夜睡在事務所（看不到）
      if (aday || a.bed) { x = VD.office - 34 + vk * 22 + Math.sin(now / 1700 + i) * 5; y = 150; } else { x = VD.tavern - 24 + vk * 20 + Math.sin(now / 2300 + i) * 14; y = 138 + (vk % 2) * 8; } }
    else { const Z = ZONES[a.mz]; if (!Z || Z.map !== view) return; const [x0, y0, x1, y1] = Z.rect; x = x0 + (x1 - x0) * (.3 + .15 * i) + Math.sin(now / 1300 + i) * 10; y = (y0 + y1) / 2 + Math.cos(now / 1600 + i) * 8;
      const ph = (now / 5200 + i * .37) % 1; mon = { x:x + 15, k:ph > .82 ? 'down' : ph % .2 < .05 ? 'hurt' : 'idle', a:ph > .82 ? 1 - (ph - .82) / .18 : 1 }; atk = ph < .82 && Math.floor(now / 380 + i) % 3 === 0; }   // 打怪動作
    x = Math.round(x); y = Math.round(y);
    if (mon) { ctx.globalAlpha = Math.max(0, mon.a); drawMonster(ctx, zoneMon(a.mz), Math.round(mon.x), y + 4, mon.k, Math.floor(now / 200) % 2, false, true, mon.seed ??= Math.random()); ctx.globalAlpha = 1; }
    ctx.globalAlpha = .95; if (atk) drawSprite(ctx, a, x, y, lying, now, { atk:true, moving:false, left:false }); else drawHero(ctx, x, y, lying, now, a); ctx.globalAlpha = 1;
    if (cam.z > 1.4) nameTag(ctx, a.name, x, y - (lying ? 12 : KEN_TAG), 'artist');
  });
}
const mbar = (n, v, c) => `<div><span>${n}<b style="color:var(--text);font-weight:500">${Math.round(v)}</b></span><div class="xbar"><i style="width:${clamp(v, 2, 100)}%;background:${c}"></i></div></div>`;
function artistCard(a){
  const h = H(), op = artExp === a.uid, st = artStatus(a);
  const SC = { g:['g', '#43c878'], y:['y', '#f7c94a'], r:['r', '#e84537'] }[st[0]] || ['g', '#43c878'];   // v17.83 新版（design/ui/草圖_旗下與生平.png）
  let o = `<div class="pb ac2${op ? ' open' : ''}" id="ac_${a.uid}"><button class="arw2" data-aexp="${a.uid}" aria-expanded="${op}">
      <span class="acav">${pimg(a)}<i class="acdot" style="background:${SC[1]}"></i></span>
      <span class="acm"><span class="acn"><b class="f22">${esc(a.name)}</b><span class="pb ns etag ${SC[0]}">${st[2]}</span></span>
        <span class="acr"><span class="num s mu">${IC('戰力', 1)}<b class="f14">${jobName(a)} Lv${a.lv}</b></span><span class="num s mu">${IC('名聲', 1)}<b class="f14">${fmt(Math.round(a.pf || 0))}</b></span><span class="pb ns etag p">${A_POLICY[a.policy]}</span></span>
        <span class="acb">${[['心情', a.mood, '#43c878'], ['壓力', a.stress, '#e84537'], ['信任', a.trust, '#59a8ff']].map(([ic, v, c]) => `<span>${IC(ic, 1)}<i class="pbar"><i style="width:${clamp(v, 2, 100)}%;background:${c}"></i></i></span>`).join('')}</span></span></button>
    <div class="ml1 f14 mu">${a.mlog ? esc(a.mlog) : '還沒有這個月的消息'}</div>`;
  if (!op) return o + '</div>';
  o += `<div class="acsub">${[['st', '狀況', '心情'], ['plan', '安排', '排程'], ['hr', '人事', '事務所']].map(([k, n, ic]) => `<button data-asub="${k}" class="pb ns${artSub === k ? ' g' : ''}">${IC(ic, 2)}<b class="f14">${n}</b></button>`).join('')}</div>`;
  if (artSub === 'st') {
    const kk = Object.keys(HEX).filter(k => aKnown(a, k)), known = kk.filter(k => Math.abs(a.hex[k] - 50) >= 10).map(k => hexWord(k, a.hex[k]).replace(/^比較/, ''));
    const nextK = Object.keys(HEX).filter(k => !aKnown(a, k)).sort((x, y) => HEX_REVEAL[x] - HEX_REVEAL[y])[0];
    const rs = relOf(a).map(r => { const x = heroBy(r.other); return x ? `${esc(x.name)}：${r.t === 'love' && r.secret ? '偷偷交往' : REL_N[r.t] || '普通'}（${Math.round(r.v)}）` : ''; }).filter(Boolean);
    o += `<div class="mb">${mbar('心情', a.mood, 'var(--green)')}${mbar('壓力', a.stress, 'var(--red)')}${mbar('信任', a.trust, 'var(--blue)')}</div>
      <div class="lbl">基本</div><div style="font-size:12.5px">${Math.floor(a.age)} 歲 · 進事務所 ${S.day - a.joined} 個月 · ${esc(a.tag || '')}<br>${TRAITS[a.trait].n}・${TRAITS[a.trait2].n} · 自稱${GOALS[a.said].n} · 錢包 ${fmt(a.wallet || 0)} 金</div>
      <div class="lbl">個性</div><div style="font-size:12.5px">${known.length ? known.join('、') : kk.length ? '看得出來的部分都還算平均' : '還看不出他是什麼樣的人'}${nextK ? `<span class="k">（再 ${HEX_REVEAL[nextK] * 2 - (S.day - a.joined)} 個月會多看出一點）</span>` : ''}</div>
      <div class="lbl">事務所裡的關係</div><div style="font-size:12.5px">${rs.join('<br>') || '還沒有特別的交情'}</div>`;
  }
  if (artSub === 'plan') {
    const tl = k => talkLeft(h, A_TALK[k]);
    const PIC = { safe:'金幣', fame:'名聲', rest:'休息', follow:'一起出任務' };
    o += `<div class="lbl">方針</div><div class="apol">${Object.entries(A_POLICY).map(([k, n]) => `<button data-apol="${a.uid}:${k}" class="pb ns${a.policy === k ? ' g' : ''}">${IC(PIC[k], 2)}<b class="f14">${n}</b></button>`).join('')}</div>
      <div class="lbl">抽成</div><div class="cutr"><button class="pb ns acut" data-acut="${a.uid}:-5" ${a.cut <= 0 ? 'disabled' : ''} aria-label="降低抽成">−</button><b class="f22">${a.cut}%</b><button class="pb ns acut" data-acut="${a.uid}:5" ${a.cut >= 60 ? 'disabled' : ''} aria-label="提高抽成">＋</button><span class="f14 mu" style="flex:1">${a.cut > 35 ? '太高，他會不滿、容易被挖角' : a.cut < 20 ? '他很感激' : '還算合理'}</span></div>
      <div class="lbl">互動（和${esc(h.name)}共用時間）</div><div class="acts2">${[['praise', '稱讚', '口碑', ''], ['cheer', '打氣', '上升', ''], ['scold', '責備', '打叉', ''], ['meal', '請吃飯', '金幣', '30 金'], ['drink', '喝一杯', '酒窖', '80 金'], ['gift', '送禮', '寶物', '150 金'], ['talk', '談談', '說話', '']].map(([k, n, ic, sub]) => `<button class="pb ns" data-atalk="${a.uid}:${k}" ${tl(k) || a.away ? 'disabled' : ''}>${IC(ic, 2, tl(k) || a.away)}<span><b class="f16">${n}</b>${tl(k) ? `<small>還要 ${tl(k)} 月</small>` : sub ? `<small>${sub}</small>` : ''}</span></button>`).join('')}</div>
      <div class="lbl">指派事務所任務</div>${S.agTasks.length && !a.task && !a.away ? `<div class="aas">${S.agTasks.map(t => `<button class="pb ns" data-aas="${a.uid}:${t.id}">${IC('事務所', 2)}<span><b class="f16">${esc(t.n)}</b><small>${IC('名聲', 1)}+${t.fame}${t.D ? ` · 危險度 ${t.D}（他的戰力 ${Math.round(power(a))}）` : ''}${t.exam ? ' · 升格考核' : ''}</small></span>${IC('加號', 2)}</button>`).join('')}</div>` : `<div class="k" style="font-size:12.5px">${a.task ? `已指派「${esc(a.task.n)}」，下個月出發` : '現在沒有可以指派的任務'}</div>`}`;
  }
  if (artSub === 'hr') {
    const sw = canSwap(a.uid);
    o += `<div class="lbl">換成主力</div><button class="btn ${sw.ok ? 'pri' : ''}" data-aswap="${a.uid}" style="width:100%" ${sw.ok ? '' : 'disabled'}>${sw.ok ? (sw.emer ? `緊急換角：讓${esc(a.name)}接手` : `讓${esc(a.name)}成為主力`) : esc(sw.why)}</button>
      <div class="k" style="font-size:11.5px;margin-top:4px">${sw.ok ? (a.trust >= 70 ? `他願意的機率大約 ${Math.round(swapWill(a) * 100)}%。` : '他還沒跟你說過心裡話，不知道他願不願意。') : ''}條件：進事務所滿兩年、信任 50 以上、本人同意；換完 12 個月內不能再換。${esc(h.name)}會轉為旗下藝人，粉絲可能反彈。</div>
      <div class="lbl">合約</div><div class="acts">
        <button class="btn warn" data-arel="${a.uid}:release">${arArm === a.uid + 'release' ? '再按一次解約' : '解約'}</button>
        <button class="btn" data-arel="${a.uid}:transfer" ${S.day - (a.joined ?? -99) < 12 ? 'disabled' : ''}>${arArm === a.uid + 'transfer' ? '再按一次轉讓' : '轉讓給對手'}${S.day - (a.joined ?? -99) < 12 ? `<small>簽約滿 12 個月（還要 ${12 - (S.day - a.joined)} 月）</small>` : ''}</button>
        <button class="btn" data-arel="${a.uid}:retire" ${a.age < 35 ? 'disabled' : ''}>${arArm === a.uid + 'retire' ? '再按一次' : `讓${pron(a)}退休`}${a.age < 35 ? '<small>35 歲以上</small>' : ''}</button></div>`;
  }
  return o + '</div>';
}
function artistView(){
  const n = artistSlots(), rk = rankOf(), L = AR().length;
  let o = `<div class="arh"><b class="f16 mu">旗下藝人</b>${[0, 1, 2].map(i => `<span class="pb ns aslot${i < L ? ' on' : i >= n ? ' lk' : ''}"${TIPA(i < n ? '人際' : '鎖', i < L ? '名額（有人）' : i < n ? '名額（空的）' : '名額（還沒開放）', '名額：地方名經紀 1 位、王都經紀公司 2 位、傳說經紀人 3 位')}>${IC(i < L ? '人際' : i < n ? '加號' : '鎖', 2)}</span>`).join('')}<span class="num s cr"${TIPA('下降', '月費', '每位旗下藝人每月 25 金')}>${IC('下降', 1)}<b class="f14">25/月・每位</b></span></div>`;
  if (!n) return o + `<div class="pb ofc f14 mu" style="line-height:1.7">升上「${RANKS[UNLOCK.artist1][1]}」才能收旗下藝人。<br>名聲 ${fmt(S.fame)} / ${fmt(RANKS[UNLOCK.artist1][0])}${rk < 3 ? '，還要通過進入地方階段的考核' : ''}。<br>名額：地方名經紀 1 位、王都經紀公司 2 位、傳說經紀人 3 位。</div>`;
  o += AR().map(artistCard).join('') || `<div class="card k" style="font-size:13px">還沒有旗下藝人。從下面挑一位簽約吧。</div>`;
  if (L < n) {
    const p = artistPool(), nx = 6 - (S.day - (S.aPoolDay || 0));
    o += `<div class="sec">想加入的人（約每半年換一批，${Math.max(1, nx)} 個月後換）${S.rep < 30 ? ' · 口碑太差，來的人變少' : ''}</div>`;
    o += p.map((c, i) => `<div class="card ac"><div class="hd"><span class="av cav">${pimg(c)}</span><div style="flex:1;min-width:0"><div class="nm">${esc(c.name)}</div><div class="sub">${esc(c.tag)}</div></div></div>
      <div style="font-size:12.5px;margin-top:8px">${CLS[c.cls].n} Lv${c.lv} · ${Math.floor(c.age)} 歲 · ${TRAITS[c.trait].n}・${TRAITS[c.trait2].n} · 自稱${GOALS[c.said].n}${c.perks.length ? ' · ' + c.perks.map(x => PERKS[x].n).join('、') : ''}</div>
      <div class="k" style="font-size:11.5px;margin-top:2px">${TRAITS[c.trait].d}</div>
      <button class="btn pri" data-ahire="${i}" style="width:100%;margin-top:8px">簽約</button></div>`).join('') || '<div class="card k" style="font-size:13px">這陣子沒有人想來。</div>';
  } else if (n < 3) o += `<div class="k" style="font-size:12px;margin:4px 2px">名額滿了。升上「${RANKS[n === 1 ? UNLOCK.artist2 : UNLOCK.artist3][1]}」可以再多一位。</div>`;
  o += `<div class="sec">事務所規定</div><div class="grp"><div class="li"><div class="tx"><b>戀愛禁令</b><small>公開的戀情變少，但偷偷交往被拍到，醜聞比較嚴重。重視戀愛的人會不開心，口碑小降</small></div><button class="tgl ${S.loveBan ? 'on' : ''}" data-lban="1" aria-label="戀愛禁令"></button></div></div>`;
  return o;
}
function teamView(){
  const hs = allHeroes(); hs.forEach(uidOf);
  if (hs.length < 2) return `<div class="pb ofc f14 mu" style="line-height:1.7">事務所現在只有${esc(H().name)}一位勇者。<br>有了旗下藝人之後，這裡會顯示大家之間的關係：師徒、好搭檔、競爭對手、戀人、不合。</div>`;
  let o = `<div class="sec2 f16 mu">勇者之間的交情</div>`;   // v17.83 新版（design/ui/草圖_人際分頁.png）
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    const x = hs[i], y = hs[j], r = relGet(x.uid, y.uid), v = Math.round(r.v || 0), cl = v >= 30 ? 'cg' : v <= -30 ? 'cr' : '';
    const a = x === H() ? y : x, other = a === x ? y : x;
    const tn = r.t === 'love' && r.secret ? '偷偷交往' : REL_N[r.t] || (v >= 30 ? '處得不錯' : v <= -30 ? '有點摩擦' : '普通');
    const ic = { mentor:'幫忙', partner:'一起出任務', rival:'對手', love:'戀人', clash:'對手' }[r.t] || (v >= 30 ? '心情' : '空心');
    o += `<div class="pb tmr"><span class="tmf">${pimg(x)}<b class="f14">${esc(x.name)}</b></span><span class="tmi">${IC(ic, 2)}</span><span class="tmf">${pimg(y)}<b class="f14">${esc(y.name)}</b></span>
      <div class="tmm"><b class="f16 ${cl}">${tn}</b><div class="tmb"><span class="rbx2"><i style="${v >= 0 ? `left:50%;width:${v / 2}%;background:#43c878` : `right:50%;width:${-v / 2}%;background:#e84537`}"></i></span><b class="f14 mu">${v}</b></div></div>
      ${v < 0 ? `<button class="pb au tmed" data-med="${a.uid}:${other.uid}" ${talkLeft(H(), 'heart') ? 'disabled' : ''} aria-label="調解">${IC('說話', 2)}</button>` : ''}</div>`;
  }
  o += `<div class="f14 mu" style="margin:4px 2px 8px">一起出任務會拉近距離；調解用「談談」（和主力共用時間）</div>`;
  return o;
}
function renderSheet(){ if (typeof cellTagAll === 'function') cellTagAll(); setTimeout(() => { if (typeof shopDrawCanvas === 'function') shopDrawCanvas(); }, 0);
  const h = H(), B = $('shB'), st = B.scrollTop;
  { const sh = $('sheet'); if (sh.classList.contains('on') && sh._t === sheetT) sh.style.minHeight = Math.max(parseFloat(sh.style.minHeight) || 0, sh.offsetHeight) + 'px'; else sh.style.minHeight = ''; sh._t = sheetT; B.classList.toggle('sm', sheetT === 'gear'); fixH(); }   // v17.72：花錢頁內容縮小、人際固定高度；v17.69：同一個面板換分頁時不縮回去（高度只長不縮，免得跳動）
  // v19.24（K4-0 頁面外框）：左上有顏色的小標籤＋名字（灰字），分頁一排小字方塊
  const tag = { hero:'勇者', quest:'案子', gear:'倉庫', life:'勇者', office:'事務所', set:'設定', agent:'你' }[sheetT] || '', nm = { hero:H().name, life:H().name, office:agName() + '事務所', agent:S.agName || '' }[sheetT] || '';
  setH($('shT'), `<span class="shTag">${esc(tag)}</span><span class="shNm">${esc(nm)}</span>`); $('sheet').dataset.t = sheetT === 'life' ? 'hero' : sheetT;
  if (sheetT === 'menu' || mbK) { setH($('shT'), `${mbK ? '<button class="pb ns mbk" id="mbBack">◀ 選單</button>' : ''}<span class="shTag">${esc(mbK ? MB[mbK].n : '選單')}</span>${mbK && nm ? `<span class="shNm">${esc(nm)}</span>` : ''}`); const bk = $('mbBack'); if (bk) bk.onclick = e => { e.stopPropagation(); openSheet('menu'); }; }
  $('shHelp').hidden = sheetT !== 'set'; if (sheetT === 'set') setH($('shHelp'), IC('生平', 2));
  const subDot = { take:S.agTasks.some(o => o.until - S.day <= 2) || $('dQuest').classList.contains('on'), queue:!S.queue.length };
  const inTabs = false;   // v19.24：勇者頁的分頁也放上面一排（拿掉藍色狀態欄和大圖示分頁）
  $('shS').style.display = inTabs ? 'none' : '';
  const PT = null; $('shS').classList.toggle('ptabs', !!PT);   // v19.24：倉庫也改小字分頁 $('shS').classList.toggle('subs', !PT);
  if (PT) $('shS').innerHTML = SUBS[sheetT].map(([k, n]) => { const off = PT[k][1] && PT[k][1](); return `<button role="tab" data-s="${k}" class="pb ptab${SS(k) ? ' on' : ''}" ${off && !SS(k) ? 'disabled' : ''}>${IC(PT[k][0], 3)}<span>${n}</span></button>`; }).join('');
  else $('shS').innerHTML = inTabs ? '' : (SUBS[sheetT] || []).length > 1 ? SUBS[sheetT].map(([k, n]) => `<button role="tab" data-s="${k}" class="${SS(k) ? 'on' : ''}">${n}${sheetT === 'quest' && subDot[k] && !SS(k) ? '<i></i>' : ''}</button>`).join('') : '';
  $('shS').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sub[sheetT] = b.dataset.s; B.scrollTop = 0; renderSheet(); });
  if (sheetT === 'menu') $('shS').innerHTML = '';
  if (mbK) { const T = MB[mbK].tabs; $('shS').innerHTML = T.filter(x => !(x[3] && x[3]())).length > 1 ? T.map(([t, s, n, hide], i) => hide && hide() ? '' : `<button role="tab" data-mt="${i}" class="${sheetT === t && SS(s) ? 'on' : ''}">${n}${s === 'hid' && !(sheetT === 'quest' && SS('hid')) && typeof hidNew === 'function' && hidNew() ? '<i class="tnw">新</i>' : ''}</button>`).join('') : '';   // v20.23：選單按鈕自己的分支
    $('shS').querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const [t, s] = T[+b.dataset.mt]; sheetT = t; sub[t] = s; B.scrollTop = 0; renderSheet(); }); }
  let html = '';
  if (sheetT === 'hero' && false) html += heroCard(h) + `<div class="ptabs intabs">${SUBS.hero.map(([k, n]) => `<button role="tab" data-s="${k}" class="pb ptab${SS(k) ? ' on' : ''}">${IC({ state:'心情', mind:'個性', life:'生平', charm:'寶物', ppl:'人際', ledger:'人情帳', promise:'排程', gear:'戰力', album:'生平', care:'照顧', caravan:'商隊' }[k], 2)}<span>${n}</span></button>`).join('')}</div>`;
  if (SS('promise')) html += promiseView();   // v19.2：約定本（I8、K4-1f）
  if (sheetT === 'hero' && SS('state')) html += heroFileView(h);   // v19.8（K4-1b）
  if (sheetT === 'hero' && SS('state0')) {   // v17.69 狀態：心願、人生目標、看他現在的樣子
    const w = h.wish, wp = !w ? 0 : w.k === 'money' ? h.wallet / w.t : (w.k === 'zone' || w.k === 'cnt') ? w.p / w.t : w.k === 'steady' ? (S.day - Math.max(w.from || 0, S.planSet || -99)) / 10 : w.p ? 1 : 0;
    html += `<div class="pb ofc"><div class="ofr">${IC('心願', 2)}<b class="f16">${w ? esc(w.n) : '沒有特別的心願'}</b>${w ? `<span class="rsp"></span><span class="num s">${IC('時間', 1)}<b class="f14">${Math.max(0, w.until - S.day)} 月</b></span>` : ''}</div>${w ? `<span class="pbar"><i style="width:${clamp(wp * 100, 3, 100)}%;background:var(--gold)"></i></span>` : ''}</div>`;
    const tg = saveTarget(h), known = h.revealed || h.said === h.goal, showG = h.revealed ? h.goal : h.said;
    html += `<div class="pb ofc"><div class="ofr">${IC('生平', 2)}<b class="f14">人生目標</b><span class="rsp"></span><span class="f14 mu">${h.revealed ? '你已經看清楚了' : `${pron(h)}自己說的`}</span></div><b class="f22">${GOALS[showG].n}</b><div class="f14 mu">${GOALS[showG].d}</div>
      ${!h.revealed && h.clues ? `<div class="f14 dg o">你的觀察：有 ${h.clues} 件事跟${pron(h)}說的不太一樣</div>` : ''}
      ${tg && (known || tg.dream) ? `<div class="ofr f14"><span>${tg.dream ? '夢想：' : ''}${tg.n}</span><span class="rsp"></span><span>${fmt(Math.min(h.wallet, tg.t))} / ${fmt(tg.t)}</span></div><span class="pbar"><i style="width:${Math.min(100, h.wallet / tg.t * 100)}%;background:var(--ok)"></i></span>` : ''}
      ${h.goal === 'filial' && known ? `<div class="f14 mu">已經寄回老家 ${fmt(h.sentHome || 0)} 金</div>` : ''}
      ${h.partner || h.married || h.house ? `<div class="f14 mu">${h.partner || h.married ? '對小孩的想法：' + KIDW[h.kidWish] : ''}${h.house ? ' · 有自己的房子' : ''}</div>` : ''}</div>`;
    const cs = chipsOf(h);
    html += `<details class="pb ofc hnow"><summary class="ofr">${IC('人際', 2)}<b class="f16">看${pron(h)}現在的樣子</b><span class="rsp"></span><b class="f16 mu">›</b></summary><div class="tags">${cs.map(([k, t]) => `<span class="tag ${k === 'g' ? 'g' : ''}" style="${k === 'r' ? 'border-color:var(--red);color:#b03a30' : k === '' ? 'border-color:#8a6a46;color:var(--muted)' : ''}">${t}</span>`).join('') || '<span class="f14 mu">一切如常</span>'}</div><div class="f14" style="line-height:1.6">${describe(h)}</div></details>`;
  }
  if (sheetT === 'hero' && SS('charm')) html += gearSlots(h);
  if (sheetT === 'hero' && SS('mind')) {   // v17.69 個性：六角形＋天賦六格＋最在乎的事；看不出來的＝鎖＋還要幾個月，點看得出來的跳說明
    const km = S.day - h.born, ok = k => km >= HEX_REVEAL[k] || (k === 'H' && h.revealed) || (h.hexEarly || []).includes(k);   // v17.102：陪他、聊心事會提早看出來
    html += hexRadar(h, ok, km);
    html += `<div class="pb ofc"><div class="hx6">${Object.keys(HEX).map(k => { const v = h.hex[k], T0 = HEX_TXT[k];
      return ok(k) ? `<span class="pb ns hxc"${TIPA('個性', hexWord(k, v), v >= 60 ? T0.hiE : v <= 40 ? T0.loE : '兩種情況都可能')}><b class="f14">${hexWord(k, v).replace(/^比較/, '').replace(/^介於(.)(.)和.*/, '$1$2之間')}</b></span>`
        : `<span class="pb ns hxc lk"${TIPA('鎖', `${T0.lo}／${T0.hi}`, `再相處 ${HEX_REVEAL[k] - km} 個月才看得出來`)}>${IC('鎖', 1)}${IC('時間', 1)}<b class="f14">${HEX_REVEAL[k] - km}月</b></span>`; }).join('')}</div></div>`;
    html += `<div class="pb ofc"><div class="ofr">${IC('心情', 2)}<b class="f16">最在乎的事</b></div>${h.des.map((k, i) => `<div class="ofr dsr"><b class="f22 mu">${i + 1}</b>${desKn(h, i) ? `<b class="f16"${TIPA('心情', DESIRES[k].n, DESIRES[k].d + '。會怎樣：' + DES_FX[k])}>${DESIRES[k].n}</b><span class="f14 mu">${DESIRES[k].d}</span>` : `${IC('鎖', 1)}<b class="f14">？</b><span class="f14 mu">${i === 0 ? '許心願時會知道' : '聊心事時會知道'}</span>`}</div>`).join('')}</div>`;
  }
  if (SS('team')) html += teamView();
  if (SS('news')) { const nw = (S.news || []).slice().reverse();
    const nic = t => /病好|康復|出院/.test(t) ? '打勾' : /病|受傷|過世|離世|倒下/.test(t) ? '生病' : /交往|結婚|告白|喜歡/.test(t) ? '戀人' : /金獅|銀月|對手|雷恩|凱爾|亞斯|蒂娜/.test(t) ? '對手' : /大賞|武鬥|冠軍|獎/.test(t) ? '代表作' : /退休|出生|長大/.test(t) ? '心情' : '近況';   // v17.83
    html += `<div class="sec2 f16 mu">村子近況</div>` + (nw.length ? `<div class="pb nwl">${nw.map(x => `<div>${IC(nic(x.t), 2)}<span class="f16">${esc(x.t)}</span><small class="mu">${S.day - x.d <= 0 ? '這個月' : (S.day - x.d) + ' 月前'}</small></div>`).join('')}</div>` : '<div class="pb ofc f14 mu">最近很平靜</div>'); }
  if (SS('ledger')) {   // v17.67：人情帳新版，一組一張卡
    const owe = S.npcs.filter(n => n.alive && n.owe), fav = S.queue.filter(it => it.favor), comps = S.npcs.filter(canComp), helped = (h.mem || []).filter(m => m.k === 'helped').slice(-5).reverse();
    const pa = h.partner && npc(h.partner), sick = S.npcs.filter(n => n.alive && (n.sick || 0) > S.day && n.aff >= 35);
    const grp = (ic, t, rows) => rows.length ? `<div class="pb lgc"><div class="lgh">${IC(ic, 2)}<b class="f16">${t}</b></div>${rows.join('')}</div>` : '';
    const row = (nm, right, npcId) => `<div class="lgr"${npcId ? ` data-np="${npcId}" role="button"` : ''}><b class="f22">${esc(nm)}</b><span class="rsp"></span>${right}</div>`;
    const tm = (n, red) => `<span class="num s${red ? ' cr' : ''}">${IC('時間', 2)}<b>${Math.max(0, n)} 月</b></span>`;
    const out = grp('金幣', '欠錢', owe.map(n => row(n.name, `<span class="num s">${IC('金幣', 2)}<b>${fmt(n.owe.g)}</b></span>${tm(n.owe.due - S.day, n.owe.due - S.day <= 1)}`, n.id)))
      + grp('幫忙', '答應幫忙', fav.map(it => row(it.n.replace(/^幫/, '').replace(new RegExp('^' + ((npc(it.favor) || {}).name || '@@')), ''), tm(it.until - S.day, it.until - S.day <= 1))))
      + grp('生病', '生病中', sick.map(n => row(n.name, tm(n.sick - S.day), n.id)))
      + grp('一起出任務', '可以一起出任務', comps.map(n => row(n.name, `<span class="num s">${IC('戰力', 2)}<b class="cg">+${Math.round(n.pw * 100)}%</b></span>${compCost(n) ? `<span class="num s">${IC('金幣', 2)}<b>${fmt(compCost(n))}</b></span>` : ''}`, n.id)));
    html += out || `<div class="pb care f16 mu">目前沒有人情往來</div>`;
    if (helped.length) html += grp('幫忙', `${h.name}幫過的人`, helped.map(m => `<div class="lgr f14"><span>${esc(m.n)}</span><span class="rsp"></span><span class="mu">${ym(m.d)}</span></div>`));
  }
  if (sheetT === 'hero' && SS('ppl')) html += heroPplView(h);   // v19.8（K4-1d）
  if (sheetT === 'hero' && SS('album')) html += albumView(h);   // v19.8（K4-1e）
  if (SS('pplall')) {   // v17.67：身邊新版：頭像一排四個、關係用愛心；點頭像跳小框
    const live = S.npcs.filter(n => n.alive).sort((a, b) => (b.id === h.partner) - (a.id === h.partner) || b.aff - a.aff), gone = S.npcs.filter(n => !n.alive).slice(-8);
    const [liveP, liveBar] = pager('ppl', live, 12);   // v21.01：一頁 12 個
    html += `<div class="pgrid2">` + liveP.map(n => { const r = relKind(n), sk = (n.sick || 0) > S.day;
      return `<button class="pb pt2 r-${r}" data-np="${n.id}"><span class="pa2" style="background:${roleBg(n)}">${pimg(n, sk ? 'sick' : 'normal')}${sk ? `<i class="psk">${IC('生病', 1)}</i>` : ''}</span><b>${esc(n.name)}</b><span class="hts">${relIcons(n)}</span></button>`; }).join('') + '</div>' + liveBar;
    if (gone.length) html += `<div class="f14 mu" style="margin:4px 2px 8px">已經不在：${gone.map(n => `${esc(n.name)}（${relWord(n)}）`).join('、')}</div>`;
  }
  if (typeof mIn !== 'undefined' && mIn && !(sheetT === 'quest' && SS('q') && (S.offers.includes(mIn) || S.agTasks.includes(mIn)))) mIn = null;   // v20.30：離開可接的、或委託被搶走了，就回列表
  if (sheetT === 'quest' && SS('q')) html += typeof mIn !== 'undefined' && mIn ? `<div id="mIn" class="mIn"></div>` : questListView(h);   // v20.30：出發前直接在這頁打開   // v19.8（K4-2a）
  if (sheetT === 'quest' && SS('biz')) html += bizView(h);   // v19.9（K4-2c 甲）
  if (sheetT === 'quest' && SS('book')) html += clueView();
  if (sheetT === 'quest' && SS('hid')) html += hidView();   // v21.02：傳聞自己一頁
  if (typeof tabs8 === 'function') html += tabs8(h);   // v20.25：選單補的新分支（tabs8.js）   // v19.9（K4-2d 甲：線索板）
  if (sheetT === 'menu') html += menuView();
  if (sheetT === 'agent') html += SS('cls') ? classView() : agentView();   // v19.9（經-4）
  if (sheetT === 'quest' && SS('sch')) {   // v17.66：排程和挑任務合成一頁（design/ui/草圖_任務.png）
    const eta = etaList(), busyD = h.act === 'mission' ? Math.max(0, h.actDays) : (h.bedDays || 0) + (h.visit || 0) + (h.goneDays || 0), mo0 = S.day % 12;
    const qIc = it => it.kind === 'rest' ? '休息' : it.kind === 'ag' ? '事務所' : '任務';
    const zIc = i => i === 0 ? '休息' : ['草原', '森林', '荒地'][i - 1] || '危險';
    const pol = S.autonomy || 'ask', PIC = { mine:'鎖', ask:'問號', free:'放手' }, PN = { mine:'由我安排', ask:'先問我', free:'放手' };
    const lateOf = i => { const it = S.queue[i]; return !!(it.until && eta[i] > it.until); };
    let top = `<div class="qsch"><div class="qsh"><b class="f16">排程</b><span class="rsp"></span><button class="pb qib${qSel === 'plan' ? ' g' : ''}" data-qs="plan" aria-label="沒排程時去哪">${IC(zIc(S.plan || 0), 2)}</button><button class="pb qib${qSel === 'auto' ? ' g' : ''}" data-qs="auto" aria-label="自己接任務">${IC(PIC[pol], 2)}</button></div><div class="qslots">`;
    for (let i = 0; i < Q_MAX; i++) { const it = S.queue[i];
      if (!it) { top += `<button class="qslot em${qSel === 'add' && i === S.queue.length ? ' sel' : ''}" data-qs="add" aria-label="排進排程">${IC('加號', 3)}</button>`; continue; }
      const st = eta[i] - S.day, en = st + estDays(h, it) - 1, late = lateOf(i);
      top += `<button class="pb qslot ${it.kind === 'rest' ? 'b' : 'gn'}${qSel === i ? ' sel' : ''}${late ? ' late' : ''}" data-qs="${i}">${IC(qIc(it), 2)}<b>${esc(it.n.replace(/^升格考核：/, '考核：'))}</b><small>${(mo0 + st) % 12 + 1}${en > st ? '～' + ((mo0 + en) % 12 + 1) : ''}月</small></button>`; }
    top += `</div>`; const t0 = top.length;
    // 點了才出現的一行：排程格（往前移、刪除）、空格（休息、挑任務）、沒排程時去哪、自己接任務
    if (typeof qSel === 'number' && S.queue[qSel]) { const it = S.queue[qSel];
      top += `<div class="qact"><span class="f14">${esc(it.n)}${lateOf(qSel) ? ' <b class="cr">會趕不上期限</b>' : it.until ? ` · ${dueTxt(it.until)}` : ''}${it.by === 'hero' ? ` · ${pron(h)}自己排的` : ''}</span><span class="rsp"></span>${qSel ? `<button class="pb qib" data-q="up" data-i="${qSel}" aria-label="往前移">${IC('往上', 2)}</button>` : ''}<button class="pb qib" data-q="del" data-i="${qSel}" aria-label="刪除">${IC('刪除', 2)}</button></div>`; }
    if (qSel === 'add') top += `<div class="qact"><button class="pb qbtn" data-rest="1">${IC('休息', 2)}排一個月休息</button><button class="pb qbtn" data-qs="pick">${IC('任務', 2)}挑任務</button></div>`;
    if (qSel === 'plan') { const tz = topZ();
      top += `<div class="qact wrap"><span class="f14 mu">沒排程時，每天去哪（${pron(h)}不一定會照做）</span><div class="qzs">${[-1, ...ZONES.slice(0, tz + 1).map((_, i) => i)].map(z => { const i = z + 1, d = z >= 0 ? danger(ratio(h, zD(z))) : null;
        return `<button class="pb qz${(S.plan || 0) === i ? ' g' : ''}" data-p="${i}">${IC(zIc(i), 2)}<b>${z >= 0 ? ZONES[z].n : '休息'}</b><span>${d ? Array.from({ length:d.i + 1 }, () => IC('危險', 1)).join('') : IC('體力', 1)}</span></button>`; }).join('')}</div></div>`; }
    if (qSel === 'auto') top += `<div class="qact wrap"><span class="f14 mu">${pron(h)}可以自己接任務嗎？</span><div class="qzs">${Object.keys(PN).map(k => `<button class="pb qz${pol === k ? ' g' : ''}" data-auto="${k}">${IC(PIC[k], 2)}<b>${PN[k]}</b></button>`).join('')}</div></div>`;
    const acts = top.slice(t0);   // v19.8（K4-2b）：點格子出現的那一行，接在新排程表下面
    // 12 個月小條：綠＝任務、藍＝休息、灰＝臥床或不在；紅字＝這個月
    const cells = Array(12).fill('');
    for (let c = 0; c < Math.min(12, busyD); c++) cells[c] = h.act === 'mission' ? 'gn' : 'gy';
    S.queue.forEach((it, i) => { const st = eta[i] - S.day, en = st + estDays(h, it) - 1; for (let c = Math.max(0, st); c <= Math.min(11, en); c++) cells[c] = lateOf(i) ? 'rd' : it.kind === 'rest' ? 'b' : 'gn'; });
    top += `<div class="qcal">${cells.map((k, c) => `<span><i class="${k}"></i><small class="${c ? '' : 'cr'}">${(mo0 + c) % 12 + 1}</small></span>`).join('')}</div></div>`;
    html += schedView(h, acts) + dutyCard(h);
    if (false) {
    // 挑任務
    if (typeof tmSweep === 'function') tmSweep();   // v18.52：限時／不限時標記（限時報酬 ×1.3）
    const F = S.takeF || 'all', all = [...S.agTasks.map(o => [o, true, 0]), ...S.offers.map(o => [o, false, 0]), ...S.queue.filter(it => it.kind !== 'rest').map(o => [o, o.kind === 'ag', 1])];
    const due = o => o.until && o.until - S.day <= 2;
    const cnt = { all:all.length, offer:all.filter(x => !x[1]).length, ag:all.filter(x => x[1]).length, due:all.filter(([o]) => due(o)).length };
    html += `<div class="qflt" id="qflt">${[['all', ''], ['offer', '任務'], ['ag', '事務所'], ['due', '時間']].map(([k, ic]) => `<button class="pb${F === k ? ' g' : ''}" data-tf="${k}">${ic ? IC(ic, 2) : '<b class="f16">全</b>'}<b>${cnt[k]}</b></button>`).join('')}</div>`;
    const list = all.filter(([o, ag]) => F === 'all' || (F === 'ag' ? ag : F === 'offer' ? !ag : due(o))).sort((x, y) => x[2] - y[2] || (x[0].until || 1e9) - (y[0].until || 1e9));
    html += list.length ? `<div class="qgrid2">${list.map(([o, ag, inQ]) => qCard2(h, o, ag, inQ)).join('')}</div>` : `<div class="pb care f16 mu">這一類目前沒有任務</div>`;
    if (typeof matReqView === 'function') html += matReqView(h);   // v18.48：素材委託
  } }
  if (false) {
    html += `<div class="sec">事務所任務（替事務所賺名聲和代表作，${pron(h)}只拿一成）</div>`;
    if (!S.agTasks.length) html += '<div class="card k">目前沒有事務所任務，每 6 天會有新的</div>';
    if (S.agTasks.length) html += `<div class="hscroll">${S.agTasks.map(o => qCard(h, o, true)).join('')}</div>`;
  }
  if (false) {
    html += `<div class="sec">一般委託（每 5 天換一批，${pron(h)}照你的抽成分錢）</div>`;
    if (!S.offers.length) html += '<div class="card k">目前沒有委託</div>';
    if (S.offers.length) html += `<div class="hscroll">${S.offers.map(o => qCard(h, o, false)).join('')}</div><div class="k" style="font-size:12px">左右滑動看更多，點卡片安排出發成員</div>`;
  }
  if (sheetT === 'gear' || sheetT === 'hero') { if (sheetT === 'gear') {
    { const up = upkeep() + (S.loan ? Math.min(60, S.loan) : 0), mo = up > 0 ? Math.floor(Math.max(0, S.gold) / up) : 99;
      if (false) html += `<div class="g3"><span class="pb num"${TIPA('金幣')}>${IC('金幣', 2)}<b>${fmt(S.gold)}</b></span><span class="pb num cr"${TIPA('下降', '每月開銷', '每個月固定花掉的錢（含還債）')}>${IC('下降', 2)}<b>${fmt(up)}/月</b></span><span class="pb num${mo < 6 ? ' cr' : ''}"${TIPA('時間', '還能撐多久', '不賺錢的話，金庫還能付幾個月開銷')}>${IC('時間', 2)}<b>${mo >= 99 ? '很久' : mo + ' 月'}</b></span></div>`; }
    }
    if (SS('gear')) html += sheetT === 'hero' ? heroGearView(h) : shopView(h);   // v19.8（K4-1c）
    if (SS('pot')) html += potView(h);   // v19.7（K4-4b）
    if (SS('chest')) html += chestView(h);   // v19.7（K4-4c）
    if (SS('shop')) html += storeView(h);   // v19.7（K4-4f）
    if (SS('mat')) html += matView(h);   // v18.47
    if (SS('smith')) html += smithView(h);   // v19.6（K4-4d）
    if (SS('proc')) html += procView(h);   // v19.6（K4-4e）
    if (SS('caravan')) html += caravanView(h);
    if (SS('care')) {
      const docC = 80 + h.lv * 20, coachC = 150 + h.lv * 40, rows = [];
      const eic = l => l.map(([n, t]) => n ? `<span class="num s">${IC(n, 2)}${t ? `<b class="cg">${t}</b>` : ''}</span>` : `<b class="cg f16">${t}</b>`).join('');
      const row = (ic, t, d, effs, code, price, why) => rows.push(`<div class="pb care care2"><span class="cbi"${TIPA(ic, t, d)}>${IC(ic, 3)}</span><div class="cbm"><b class="f22">${esc(t)}</b><div class="cbe">${eic(effs)}</div></div>${priceBtn(`data-b="${code}"`, price, !!why || S.gold < price, why)}</div>`);
      row('照顧', '看醫生', `健康大幅回復，傷勢少躺一個月（現在健康 ${Math.round(h.health)}）`, [['心情', '+'], ['體力', '+']], 'd', docC, h.docM === S.day ? '這個月看過了' : h.health > 95 && !h.bedDays ? '現在不用' : '');
      row('戰力', '教練特訓 1 月', '經驗增加，但很累', [['上升', ''], ['', '經驗']], 'c', coachC, !['idle', 'rest', 'home'].includes(h.act) ? `${pron(h)}走不開` : '');
      // v21.02（照顧用品甲）：三種藥水收一行、診所做藥水收一行（點了跳小框）
      const pc = (ic, n, f, code, p) => { const c = h[f] || 0, full = c >= POT_MAX; return `<button class="pb ns cpb" data-b="${code}" ${full || S.gold < p ? 'disabled' : ''}${TIPA(ic, n, `身上最多 ${POT_MAX} 瓶，打怪時自動喝`)}><span>${IC(ic, 1)}${c}/${POT_MAX}</span><b>${full ? '帶滿了' : fmt(p) + ' 金'}</b></button>`; };
      rows.push(`<div class="pb care care2 cpr"><b class="cpt">帶在身上的藥水</b>${pc('照顧', '血量藥水', 'pots', 'p', potP())}${pc('體力藥水', '體力藥水', 'staPots', 'sp', staPotP())}${pc('魔力藥水', '魔力藥水', 'mpPots', 'mp', mpPotP())}</div>`);
      if (typeof potCraftView === 'function') rows.push(`<div class="pb care care2"><span class="cbi">${IC('醫務室', 2)}</span><div class="cbm"><b class="f22">診所做藥水</b><small class="mu">用素材做，比買便宜</small></div><button class="pb ns cpgo" data-b="jp_potcraft">看 ›</button></div>`);
      if (hasP(h, 'scar') || hasP(h, 'side')) { const rc = 1500 + h.lv * 80, ok = (S.office.clinic || 0) >= 3, what = hasP(h, 'scar') ? '舊傷' : '後遺症';
        row('醫務室', '復健療程', `治好${what}，要在醫務室躺 3 個月${hasP(h, 'scar') && !hasP(h, 'lame') ? `（不治的話，再 ${Math.max(0, 60 - (S.day - (h.lastHeavy ?? h.born)))} 個月沒受重傷也會好）` : ''}`, [['', '治好' + what]], 'rehab', rc, !ok ? '醫務室 Lv3' : busyAway(h) ? `${pron(h)}不在` : ''); }
      if (hasP(h, 'lame')) { const aid = h.aid || 0;
        if (aid < 2) row('上升', ['拐杖', '魔導義足'][aid], `跛腳治不好，但能減輕：戰力 ${['-15% → -10%', '-10% → -5%'][aid]}，走路也比較快`, [['戰力', '+']], 'aid', [300, 2000][aid], ''); }
      if (h.addict) row('醫務室', '送神殿戒癮', `艾琳修女會陪${pron(h)}戒掉魔藥，要休養 2 個月`, [['', '戒掉魔藥']], 'rehab', 600, '');
      row('商隊', '送他一匹馬', `每月飼料 ${HORSE_FEED} 金由事務所付；感情越好跑越快，換代會傳給徒弟或孩子`, [['信任', '+'], ['心情', '+']], 'horse', HORSE_PRICE, h.horse ? '已經有馬了' : '');   // v17.102
      row('金幣', '給零用錢', `${pron(h)}的錢包：${fmt(h.wallet)} 金（${h.wallet < 20 ? '快空了' : h.wallet < 150 ? '還夠用' : '很充裕'}）`, [['心情', h.allowM === S.day ? '' : '+']], 'm', 100, '');
      html += rows.join('');
    }
  }
  if (sheetT === 'hero' && SS('life') && ['mem', 'album'].includes(S.lifeT)) S.lifeT = 'log';   // v20.23：回憶、相簿搬到「回憶」按鈕
  const lifeIs = k => sheetT === 'hero' && ((SS('life') && (S.lifeT || 'log') === k) || (SS('mem') && k === 'mem'));
  if (sheetT === 'hero' && SS('life')) html += `<div class="lsub">${[['log', '年表', '排程'], ['mem', '回憶', '心情'], ['regret', '遺憾', '危險'], ['own', '自己買', '金幣'], ['album', '相簿', '生平'], ['ach', '成就', '代表作']].filter(([k]) => k !== 'mem' && k !== 'album').map(([k, n, ic]) => `<button class="pb${(S.lifeT || 'log') === k ? ' g' : ''}" data-lt="${k}">${IC(ic, 1)}<span>${n}</span></button>`).join('')}</div>`;
  if (lifeIs('log')) {
    const rg = regrets(h), hp = happyOf(rg), rgn = rg.filter(r => r.lv).length, wn = (h.mem || []).filter(m => m.k === 'wishOk').length;
    html += `<div class="pb ofc"><b class="f16">18 歲 → 50 歲</b><span class="pbar"><i style="width:${clamp((h.age - 18) / 32 * 100, 2, 100)}%;background:var(--gold)"></i></span>
      <div class="ofr lf3"><span class="num s"${TIPA('心情', '幸福感', '如果人生現在結束的幸福感')}>${IC('心情', 2)}<b>${hp}</b></span><span class="num s"${TIPA('名聲', '心願達成', '達成過幾次心願')}>${IC('名聲', 2)}<b>${wn}</b></span><span class="num s"${TIPA('危險', '遺憾', '現在有幾個遺憾（看「遺憾」分頁）')}>${IC('危險', 2)}<b>${rgn}</b></span></div></div>`;
    const LF = [['all', '', null], ['glory', '名聲', '#f2c14e'], ['hurt', '生病', '#ff7b7b'], ['love', '戀人', '#e88aa8'], ['gain', '金幣', '#6fcf97']], lf = S.lifeF || 'all', lc = (LF.find(x => x[0] === lf) || [])[2];
    html += `<div class="lflt">${LF.map(([k, ic]) => `<button class="pb${lf === k ? ' g' : ''}" data-lf="${k}">${ic ? IC(ic, 2) : '<b class="f16">全</b>'}</button>`).join('')}</div>`;
    const logs = [...h.log].reverse().filter(e => !lc || lifeColor(e.t) === lc);
    const [lpg, lbar] = pager('life', logs, 5);   // v21.02（一頁放完②）：年表一頁 5 筆，多了左右翻
    html += logs.length ? `<div class="pb ofc tline tline2">${lpg.map(e => `<div class="te"><span class="dot2" style="background:${lifeColor(e.t)}"></span><div class="ag">${Math.floor(e.age)} 歲</div><div class="tx">${esc(e.t)}</div></div>`).join('')}</div>${lbar}` : `<div class="k">${lc ? '這一類還沒有發生過' : '還沒有發生值得記下的事'}</div>`;
  }
  if (lifeIs('own')) { const bs = (h.buys || []).slice(-20).reverse();   // v17.59：從花錢頁搬來
    html += `<div class="k" style="font-size:12px;margin:4px 0 8px">${pron(h)}會用自己的錢買裝備、藥水、看病、進修，買多少看${pron(h)}的人生目標（${GOALS[h.goal].n}）。${pron(h)}的錢包：${fmt(h.wallet)} 金</div>`;
    html += bs.length ? `<div class="card">${bs.map(b => `<div class="kv"><span>${esc(b.t)}</span><span class="k" style="flex:none;margin-left:8px">${ym(b.d)}</span></div>`).join('')}</div>` : '<div class="card k">還沒有自己買過東西</div>'; }
  if (lifeIs('mem')) {
    const GOOD = ['saved', 'gift', 'wishOk', 'familyOk', 'backed'], BAD = ['forced', 'used', 'wishFail', 'familyNo', 'familyLate', 'betrayed'];
    const ms = [...(h.mem || [])].reverse().map(m => [m, memText(m)]).filter(x => x[1]);
    const grp = (keys, t, ic, cl, empty) => { const xs = ms.filter(([m]) => keys ? keys.includes(m.k) : !GOOD.includes(m.k) && !BAD.includes(m.k));   // v17.83 新版
      return `<div class="mmh">${IC(ic, 2)}<b class="f16 ${cl}">${t}</b><b class="f16 mu">×${xs.length}</b></div>` + (xs.length ? `<div class="pb nwl">${xs.map(([m, t2]) => `<div><span class="f16">${esc(t2)}</span><small class="mu">${ym(m.d)}</small></div>`).join('')}</div>` : `<div class="f14 mu" style="margin:0 2px 6px">${empty}</div>`); };
    const g = ms.filter(([m]) => GOOD.includes(m.k)).length, bd = ms.filter(([m]) => BAD.includes(m.k)).length;
    html += `<div class="f14 mu" style="margin:2px 2px 4px">${h.name}記得的事會影響${pron(h)}怎麼看你${bd > g ? `<b class="co">，${pron(h)}對你有點心結</b>` : g > bd ? `<b class="cg">，${pron(h)}記得你對${pron(h)}的好</b>` : ''}</div>`;
    html += grp(GOOD, '感激你的事', '信任', 'cg', '還沒有') + grp(BAD, '心裡的結', '壓力', 'cr', '還沒有，很好') + grp(null, '人生的記憶', '生平', 'cp', '還沒有特別的回憶');
  }
  if (lifeIs('album') && typeof albumView === 'function') html += albumView(h);   // v17.102
  if (lifeIs('ach') && typeof achView === 'function') html += achView(h);
  if (lifeIs('regret')) {
    const rg = regrets(h), hp = happyOf(rg), TIP = ['讓' + pron(h) + '多自己做決定：放寬「自己接任務」、少硬排' + pron(h) + '不想做的事', '多排休息，別讓' + pron(h) + '連續工作太久', '多回應' + pron(h) + '說的話，少「已讀不回」，偶爾關心一下', '讓' + pron(h) + '交朋友：請客、帶朋友一起出任務', '照顧' + pron(h) + '的心情：心願、稱讚、請喝一杯'];
    const hc = hp >= 70 ? 'cg' : hp >= 40 ? 'co' : 'cr', hb = hp >= 70 ? '#43c878' : hp >= 40 ? '#f08a3c' : '#e84537';   // v17.83 新版
    html += `<div class="pb ofc rgh"${TIPA('心情', '幸福感', '每個遺憾扣 10～20 分，結局時會寫進勇者牆')}><div class="ofr">${IC('心情', 3)}<b class="f22 ${hc}" style="font-size:30px">${hp}</b><span class="f14 mu">如果現在結束，${pron(h)}的幸福感</span></div><span class="pbar"><i style="width:${clamp(hp, 2, 100)}%;background:${hb}"></i></span></div>`;
    html += rg.map((r, i) => `<div class="pb rgc2"><div class="rgt">${r.lv ? IC('打叉', 2) : IC('打勾', 2)}<b class="f16">${r.n}</b><span class="lv3"${TIPA('危險', ['沒有遺憾', '有點遺憾', '很遺憾'][r.lv], '')}>${[0, 1, 2].map(k => `<i class="${k < r.lv + (r.lv ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</span></div><div class="f14 mu">${r.why}</div>${r.lv ? `<div class="f14 cg rgf">${IC('上升', 1)}<b>${TIP[i]}</b></div>` : ''}</div>`).join('');
  }
  if (SS('wall')) {
    if (!S.wall.length) html += '<div class="pb ofc f14 mu">還沒有前人。你現在帶的是第一代。</div>';   // v17.83 新版：一代一張卡，中間的線寫怎麼接班
    else html += `<div class="wl2">` + [...S.wall].map((w, i) => { const ec = /戰死|離世/.test(w.end) ? 'r' : /離開/.test(w.end) ? 'o' : /傳奇/.test(w.end) ? 'p' : 'g', hc = w.happy >= 70 ? 'cg' : w.happy >= 40 ? 'co' : 'cr';
      return `${i ? `<div class="wlk f14">${esc(w.rel || '公會介紹的新人')}</div>` : ''}<div class="pb wc2"><span class="wav">${IC('歷代', 2)}</span><div><div class="enm"><b class="f22">${esc(w.name)}</b><span class="pb ns etag ${ec}">${esc(w.end)}</span></div>
        <div class="f14 mu">第 ${w.gen} 代・${esc(w.cls)}・Lv${w.lv}・${w.age} 歲</div>${w.happy != null ? `<span class="num s">${IC('心情', 1)}<b class="f16 ${hc}">幸福 ${w.happy}</b></span>` : ''}
        <div class="f14">${esc(w.why)}</div>${typeof wallAlbum === 'function' ? wallAlbum(w) : ''}</div></div>`; }).join('') + `<div class="wlk f14">${esc(h.rel || '')}</div><div class="pb wc2 now"><span class="wav">${pimg(h)}</span><div><div class="enm"><b class="f22">${esc(h.name)}</b><span class="pb ns etag y">現在</span></div><div class="f14 mu">第 ${h.gen} 代・${jobName(h)}・Lv${h.lv}・${Math.floor(h.age)} 歲</div></div></div></div>`;
  }
  if (sheetT === 'office') html += officeView(h);
  if (sheetT === 'office' && SS('comp')) {   // v20.24：財務 › 同業排名（舊的排名卡搬出來）
    const all = [...S.rivals.filter(r => !r.abroad).map(r => ({ n:r.n, fame:r.fame })), { n:agName() + '事務所', fame:S.fame, me:1 }].sort((a, b) => b.fame - a.fame), mx = Math.max(1, ...all.map(x => x.fame)), my = all.findIndex(x => x.me);
    html += `<div class="pb ofc"><div class="ofr">${IC('名聲', 2)}<b class="f16">你排第 ${my + 1}／${all.length}</b>${my > 0 ? `<span class="rsp"></span><span class="f14 mu">離上一名還差 ${fmt(Math.round(all[my - 1].fame - S.fame))} 名聲</span>` : ''}</div></div>`;
    html += `<div class="pb ofc">${all.map((x, i) => `<div class="rkr${x.me ? ' me' : ''}"><b class="f14">第 ${i + 1}</b><span class="f16">${esc(x.n)}</span><span class="rsp"></span><span class="num s">${IC('名聲', 1)}<b class="f14">${fmt(Math.round(x.fame))}</b></span></div><span class="pbar"><i style="width:${x.fame / mx * 100}%;background:var(--gold)"></i></span>`).join('')}</div>`; }   // v19.10（K4-3）：事務所 6 頁（office9.js）
  if (false) {   // v17.68：事務所新版（design/ui/草圖_事務所.png）
    const rk = rankOf(), nx = RANKS[rk + 1];
    if (SS('main')) {
      const req = nx ? rankReqL(rk + 1) : [];
      html += `<div class="pb ofc"><b class="f22">${esc(rankName(rk))}</b><div class="ofl"><span class="f14 mu">${rk + 1} / ${RANKS.length}</span><span class="pbar"><i style="width:${(rk + 1) / RANKS.length * 100}%;background:var(--gold)"></i></span></div>
        ${nx ? `<div class="ofr"><b class="f14">升格</b>${req.map(([ic, ok, d, nm]) => `<span class="num s"${TIPA(ic, nm, ok ? '已經達到' : '還沒達到')}>${IC(ic, 2)}<b class="f14">${esc(d)}</b>${IC(ok ? '打勾' : '打叉', 1)}</span>`).join('')}</div>
        <div class="ofr cg">${IC('上升', 1)}<b class="f14">${esc((UNLOCK_TXT[rk + 1] || '委託報酬變高').replace(/^[，。]/, ''))}</b></div>` : '<div class="f14 mu">已經是最高等級</div>'}</div>`;
      html += `<div class="g2n"><span class="pb num"${TIPA('金幣')}>${IC('金幣', 2)}<b>${fmt(S.gold)}</b></span><span class="pb num"${TIPA('名聲', '名聲', '事務所任務、委託、魔王、寶物、心願都會加；醜聞會扣')}>${IC('名聲', 2)}<b>${fmt(Math.round(S.fame))}</b></span><span class="pb num"${TIPA('口碑', '口碑', '你怎麼對待勇者；越低，下一代願意簽約的人越少')}>${IC('口碑', 2)}<b>${Math.round(S.rep)}</b></span><span class="pb num cr"${TIPA('下降', '每月開銷', '每個月固定花掉的錢（含還債）')}>${IC('下降', 2)}<b>${fmt(upkeep() + (S.loan ? Math.min(60, S.loan) : 0))}/月</b></span></div>`;
      { const rp = clamp(S.rep, 0, 100), RC = ['#e84537', '#ec6a3a', '#f08a3c', '#f5a640', '#f7c94a', '#c8d25a', '#9fd06a', '#7cc87a', '#5cbf7c', '#43b878'];
        html += `<div class="pb ofc"${TIPA('口碑', '口碑', (S.repLog || []).slice(-1).map(x => `最近：${x.why} ${x.v > 0 ? '+' : ''}${x.v}`)[0] || '最近沒有大事影響口碑')}><div class="ofr">${IC('口碑', 2)}<b class="f16">${Math.round(rp)} / 100</b></div>
          <div class="ofr">${IC('危險', 2)}<span class="lv10">${RC.map(c => `<i style="background:${c}"></i>`).join('')}<b class="tri" style="left:${rp}%"></b></span>${IC('心情', 2)}</div></div>`; }
      { const hs = (S.finH || []).slice(-6);
        if (hs.length < 2) html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16">每月淨賺</b></div><div class="f14 mu">再過幾個月，這裡會畫出每月賺賠</div></div>`;
        else { const nets = hs.map(x => Math.round(Object.values(x.c || {}).reduce((a, v) => a + v, 0))), mx = Math.max(1, ...nets.map(Math.abs));
          html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16">每月淨賺</b><span class="rsp"></span><i class="lgd g"></i><span class="f14">賺</span><i class="lgd r"></i><span class="f14">賠</span></div>
            <div class="nchart">${nets.map((v, i) => `<div class="nc"><div class="nu">${v >= 0 ? `<small class="cg">+${fmt(v)}</small><i class="g" style="height:${Math.max(2, v / mx * 40)}px"></i>` : ''}</div><div class="nd">${v < 0 ? `<i class="r" style="height:${Math.max(2, -v / mx * 40)}px"></i><small class="cr">${fmt(v)}</small>` : ''}</div><small class="nm">${(hs[i].d - 1 + 12) % 12 + 1}月</small></div>`).join('')}</div></div>`; } }
      if (S.infamySeen) html += infamyView();
      html += `<div class="pb ofc"><div class="ofr">${IC('金幣', 2)}<b class="f16" id="cutT">抽成 ${S.cut}%${S.cutNext != null && S.cutNext !== S.cut ? `<small class="mu">（下個月起 ${S.cutNext}%）</small>` : ''}</b><span class="rsp"></span><span class="f14 mu">${h.name}：「${S.cut <= 15 ? '佛心來的' : S.cut <= 25 ? '很公道' : S.cut <= 35 ? '還算合理' : S.cut <= 40 ? '有點多……' : '這是剝削'}」</span></div><input type="range" min="10" max="50" step="5" value="${S.cutNext ?? S.cut}" id="cutR" aria-label="抽成比例"></div>`;
    }
    if (SS('art')) html += artistView();
    if (SS('comp')) {   // 線上排名開放前：預設 100 家事務所（名字和名聲是暫時的，之後再討論）；不顯示敵意、先隱藏攻擊手段
      { const all = [...S.rivals.filter(r => !r.abroad).map(r => ({ n:r.n, fame:r.fame })), { n:'你的事務所', fame:S.fame, me:1 }].sort((a, b) => b.fame - a.fame), mx = Math.max(1, ...all.map(x => x.fame));   // v19.0：只比你、金獅、銀月三家（H4 對-5）
        html += `<div class="pb ofc">${all.map((x, i) => `<div class="rkr${x.me ? ' me' : ''}"><b class="f14">第 ${i + 1}</b><span class="f16">${esc(x.n)}</span><span class="rsp"></span><span class="num s">${IC('名聲', 1)}<b class="f14">${fmt(Math.round(x.fame))}</b></span></div><span class="pbar"><i style="width:${x.fame / mx * 100}%;background:var(--gold)"></i></span>`).join('')}</div>`; }
      html += eventView(h);
    }
    if (SS('fac')) {
      const FIC = { clinic:['醫務室', '休息', l => `-${l}月`], gym:['訓練室', '上升', l => `+${l * 12}%`], lounge:['休息', '壓力', l => `-${l * 4}`], intel:['情報站', '任務', l => `+${l}`], cellar:['酒窖', '心情', l => `+${l * 40}%`] };
      Object.keys(OFFICE).forEach(k => { const l = S.office[k] || 0, O = OFFICE[k], c = officeCost(k, l), F = FIC[k], mx = officeMax(), full = l >= mx;
        html += `<div class="pb care"><span class="cbi"${TIPA(F[0], O.n, l ? '現在：' + O.d(l) : '還沒蓋')}>${IC(F[0], 3)}</span><div class="cbm"><div class="ofr"><b class="f16">${O.n}</b>${lvSq(mx, l - 1)}</div><div class="cbe">${full ? `<b class="f14 mu">${l >= 5 ? '已滿級' : officeMax() < 4 ? '升上「王室御用經紀」才能再升' : '升上「英雄之家」才能再升'}</b>` : `<span class="num s"${TIPA(F[1], '下一級', O.d(l + 1))}>${IC(F[1], 2)}<b class="cg">${F[2](l + 1)}</b></span>`}</div></div>${full ? '' : priceBtn(`data-up="${k}"`, c, S.gold < c)}</div>`; });
    }
  }
  if (sheetT === 'set') {   // v17.70：設定新版（design/ui/草圖_設定.png）
    const cr = cloud.remote, newer = cr && (cr.at || 0) > (S.lastSave || 0) + 5 * 60000 && (cr.gen !== S.gen || cr.day !== S.day);
    const cok = cloud.state === 'ok', cst = newer ? '雲端有比較新的進度' : cok ? (cloud.at ? '雲端已同步 ' + new Date(cloud.at).toLocaleTimeString('zh-TW', { hour:'2-digit', minute:'2-digit' }) + '，點一下立刻存' : '雲端已連上，點一下立刻存') : cloud.state === 'connecting' ? '雲端連線中' : '只存在這台裝置（沒有雲端存檔）';
    const alive = !['dead', 'retired', 'left'].includes(h.act);
    const seg = (opts, cur, attr) => `<span class="sseg">${opts.map(([v, lab]) => `<button class="pb${cur === v ? ' g' : ''}" ${attr}="${v}">${lab}</button>`).join('')}</span>`;
    const tgl = (on, attr) => `<button class="stg2${on ? ' on' : ''}" ${attr}="1" aria-label="開關"><i></i></button>`;
    const li = (ic, t, right, tip) => `<div class="sli"><span class="sic"${tip ? TIPA(ic, t, tip) : ''}>${IC(ic, 2)}</span><b class="f16">${t}</b><span class="rsp"></span>${right}</div>`;
    const stA = SS('set');   // v21.02：遊戲＝第幾代、遊戲、顯示；存檔和其他＝其餘
    if (stA) html += `<div class="pb ofc stcard"><div class="ofr">${IC('歷代', 2)}<div><b class="f16">第 ${S.gen} 代・${esc(h.name)}${alive ? '' : '（已結束）'}</b><div class="f14 mu">${ym(S.day)}</div></div><span class="rsp"></span><button class="scl" id="${cok ? 'bSaveNow' : 'bCloudSt'}" aria-label="${cst}">${IC('雲端', 2, !cok)}${cok && !newer ? IC('打勾', 1) : newer ? IC('驚嘆', 1) : ''}</button></div>
      ${newer ? `<div class="f14 cr">雲端有比較新的進度：第 ${cr.gen} 代「${esc(cr.name || '')}」，${ym(cr.day || 0)}</div><button class="pb sbtn" id="bCloud">載入雲端存檔（會覆蓋這台裝置）</button>` : ''}</div>`;
    if (stA) html += `<div class="ssec">遊戲</div><div class="pb sgp">${li('時間', '速度', seg([[1, '×1'], [3, '×3'], [10, '×10']], S.speed, 'data-spd'), 'x1：約現實 60 秒＝1 個月（睡覺時加快）')}
      ${li('設定', '看選單時', seg([[0, IC('播放', 2)], [1, '慢'], [2, IC('暫停', 2)]], pref.sl ?? 1, 'data-sl'), '打開下方選單時，時間照常走／放慢成 1/4／先停住')}
      ${li('說明書', '新手教學', tgl(S.tut && S.tut.on, 'data-tut'), `碰到新東西時${pron(h)}會教你按哪裡；關掉之後隨時可以再打開`)}
      ${li('暫停', '暫停', tgl(S.paused, 'data-pz'), `暫停時${pron(h)}不會過日子。離線時：每 ${OFF_MIN_PER_DAY} 分鐘＝1 個月，最多 ${OFF_MAX_DAYS} 個月；你不在時${pron(h)}放假過生活、不打架，想接的任務等你回來決定`)}</div>`;
    if (stA) html += `<div class="ssec">顯示</div><div class="pb sgp">${li('文字', '字的大小', seg([[0, '中'], [1, '大']], pref.fz, 'data-fz'), '影響選單和對話')}${li('飄字', '飄字', tgl(pref.fx, 'data-fx'), '說話後在地圖上顯示數值和表情')}</div>`;
    if (!stA) { let arch = null; try { arch = JSON.parse(localStorage.getItem(ARCH_KEY) || 'null'); } catch (e) {}
    html += `<div class="ssec">存檔</div><div class="pb sgp">${li('還原', '清除前的進度', arch && arch.js ? `<button class="pb sbs${archArm ? ' warn' : ''}" id="bArch">${archArm ? '確定？' : '還原'}</button>` : `<button class="pb sbs" disabled>還原</button>`, arch && arch.js ? `改版清除舊紀錄時先收起來的：第 ${arch.gen || 1} 代「${arch.name}」，${ym(arch.day || 0)}。找回會取代現在這一局（現在這一局會先放進備份）` : '目前沒有收起來的舊進度')}
      ${li('匯出', '搬家', `<button class="pb sbs" id="bExp">匯出</button><button class="pb sbs" id="bImpShow">匯入</button>`, '匯出會得到一串文字，到別的裝置按「匯入」貼上即可')}
      <div class="smv"><small id="saveMsg" class="f14 mu"></small><textarea id="saveTxt" rows="2" style="display:none" aria-label="存檔文字"></textarea><div class="sseg" id="saveBtns" style="display:none"><button class="pb sbs" id="bCopy">複製</button><button class="pb sbs g" id="bImp">確定匯入</button></div></div></div>`;
    { const inApp = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
      html += `<div class="ssec">App</div><div class="pb sgp">${li('手機', '加到主畫面', inApp ? IC('打勾', 2) : `<span${TIPA('問號', '加到主畫面', 'iPhone：Safari 下方「分享」→「加入主畫面」。Android：Chrome 右上「⋮」→「加到主畫面」')}>${IC('問號', 2)}</span>`, inApp ? '正在用 App 模式玩：有網路時每次打開都會拿最新版' : '')}
        ${li('鈴鐺', '通知', PUSH_URL ? tgl(pref.push, 'data-push') : '<small class="f14 mu">還沒開通</small>', `離線補算滿 ${OFF_MAX_DAYS} 個月時提醒你；也可以每天固定時間提醒（那天玩過就不提醒）。iPhone 要從主畫面的 App 打開才能開`)}
        ${pref.push && PUSH_URL ? li('時間', '每天提醒', seg([['', '不要'], ['12:00', '12 點'], ['20:00', '20 點'], ['22:00', '22 點']], pref.daily ?? '20:00', 'data-pd')) : ''}
        ${pushMsg ? `<div class="f14 dg">${esc(pushMsg)}</div>` : ''}
        ${li('重新整理', '載入最新版', `<button class="pb sbs" id="bReload">更新</button>`, '改完遊戲推上去後，按這裡立刻換新版（會先存檔）')}</div>`; }
    html += `<div class="ssec">開發者</div><div class="pb sgp">${li('設定', '開發者試用', `<button class="pb sbs" id="bDev">打開</button>`, '看各地區的畫面（每條路線四層都打開），可以拖曳、放大縮小；不會改存檔')}</div>`;   // v19.77
    html += `<button class="pb sreset${resetArm ? ' arm' : ''}" id="bReset">${IC('危險', 2)}<b class="f16">${resetArm ? '再按一次：全部刪除重來' : '重新開始'}</b></button>`;
    html += `<div class="stFoot">勇者經紀人 v21.03</div>`; }
  }
  B.innerHTML = html; B.scrollTop = st;
  B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { qSel = null; if (+b.dataset.p !== S.plan) { if (dw(h, 'order') && S.day - (S.planSet || -99) < 3) adj('mood', -3); S.planSet = S.day; } S.plan = +b.dataset.p; addMsg('me', S.plan ? `之後主要去${ZONES[S.plan - 1].n}吧` : '這陣子好好休息'); renderAll(); });
  B.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { S.lifeT = b.dataset.lt; renderSheet(); });
  if (typeof lifeBind === 'function') lifeBind(B);
  B.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { sub.hero = b.dataset.ps; B.scrollTop = 0; renderSheet(); });
  B.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { S.lifeF = b.dataset.lf; if (typeof PG !== 'undefined') PG.life = 0; renderSheet(); });
  B.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => cvBuy(b.dataset.cv, +b.dataset.cp));
  B.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { S.takeF = b.dataset.tf; renderSheet(); });
  B.querySelectorAll('[data-qs]').forEach(b => b.onclick = () => { const v = b.dataset.qs;
    if (v === 'pick') { qSel = null; sub.quest = 'q'; B.scrollTop = 0; renderSheet(); return; }
    const k = /^\d+$/.test(v) ? +v : v; qSel = qSel === k ? null : k; renderSheet(); });
  B.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sub.quest = b.dataset.go; B.scrollTop = 0; renderSheet(); });
  B.querySelectorAll('[data-pz]').forEach(b => b.onclick = () => { if (typeof QPZ !== 'undefined') { QPZ = +b.dataset.pz; PG.qlist = 0; renderSheet(); } });   // v19.16：據點委託板
  B.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = S.offers.find(x => x.id === +b.dataset.o); if (o) openMission(o); });
  B.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { const o = S.agTasks.find(x => x.id === +b.dataset.ag); if (o) openMission(o); });
  B.querySelectorAll('.qcard[role=button]').forEach(c => c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
  B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.i; qSel = null;
    if (b.dataset.q === 'del') { const it = S.queue.splice(i, 1)[0]; if (it && it.by === 'hero') { adj('trust', -3 - dw(h, 'independence') * 3); adj('mood', -3); say(pickS(['……那是我自己排的耶', '好吧，你說了算'])); } if (it && it.kind === 'ag' && S.day < it.until) S.agTasks.push(it); else if (it && it.kind === 'offer') S.offers.push(it); }
    else if (i > 0) { const t = S.queue[i]; S.queue[i] = S.queue[i - 1]; S.queue[i - 1] = t; }
    queueComment(); renderAll(); });
  B.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => rvCounter(+b.dataset.rv, b.dataset.rk));
  B.querySelectorAll('[data-treat]').forEach(b => b.onclick = () => { const n = npc(b.dataset.treat); if (!n || S.gold < 30) return; S.gold -= 30; n.treat = S.day; affAdd(n.id, 4); toast(`${H().name}和${n.name}吃了頓飯`); renderAll(); });
  B.querySelectorAll('[data-auto]').forEach(b => b.onclick = () => { qSel = null; const k = b.dataset.auto, old = S.autonomy || 'ask'; if (k === old) return; S.autonomy = k;
    if (k === 'free') { adj('mood', 3 + dw(h, 'independence') * 5); adj('trust', 2); addMsg('me', '之後你想接什麼就自己接吧'); say(dw(h, 'independence') ? '真的嗎？太好了！' : '好，我會挑適合自己的'); }
    else if (k === 'mine') { if (dw(h, 'independence')) { adj('mood', -6); adj('trust', -3); } addMsg('me', '之後的工作都由我來排'); say(dw(h, 'independence') ? '……又要什麼都聽你的' : '好，聽你安排'); }
    else { addMsg('me', '想接什麼可以，但先問過我'); say('嗯，我會先問你'); }
    renderAll(); });
  B.querySelectorAll('[data-rest]').forEach(b => b.onclick = () => { qSel = null; if (S.queue.length >= Q_MAX) return; S.queue.push({ id:Date.now(), kind:'rest', n:'休息', days:1 }); queueComment(); renderAll(); });
  B.querySelectorAll('.intabs [data-s]').forEach(b => b.onclick = () => { sub[sheetT] = b.dataset.s; renderSheet(); const t = B.querySelector('.intabs'); if (t && B.scrollTop > t.offsetTop) B.scrollTop = t.offsetTop; });
  B.querySelectorAll('[data-npc]').forEach(b => b.onclick = () => openNpcPop(b.dataset.npc));
  B.querySelectorAll('[data-np]').forEach(b => b.onclick = e => { e.stopPropagation(); npcPop(b, b.dataset.np); });
  B.querySelectorAll('[data-hx]').forEach(b => b.onclick = () => { hexSel = b.dataset.hx; renderSheet(); });
  B.querySelectorAll('[data-b]').forEach(b => b.onclick = () => buy(b.dataset.b));
  if (typeof bizBind === 'function') { bizBind(B); agentDraw(); }
  if (typeof tabs8Bind === 'function') tabs8Bind(B);
  if (typeof mIn !== 'undefined' && mIn && $('mIn')) openMission(mIn, true);   // v20.30   // v19.9
  if (typeof ofBind === 'function') ofBind(B);   // v19.10
  const pc = $('pcv'); if (pc) drawPortrait(pc);
  B.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const k = b.dataset.up, l = S.office[k] || 0, c = officeCost(k, l); if (S.gold < c || l >= officeMax()) return; S.gold -= c; finAdd('office', -c); S.office[k] = l + 1; toast(`${OFFICE[k].n}升到 Lv${l + 1}`); renderAll(); });
  const cr = $('cutR'); if (cr) cr.oninput = () => { const v = +cr.value; S.cutNext = v === S.cut ? null : v; const t = $('cutT'); if (t) t.innerHTML = `抽成 ${S.cut}%${S.cutNext != null ? `<small class="mu">（下個月起 ${v}%）</small>` : ''}`; };   // v17.96：下個月才生效，信任也那時候才變
  if ($('bCloud')) $('bCloud').onclick = () => cloudRestore(cloud.remote.js);
  if ($('bArch')) $('bArch').onclick = () => { if (!archArm) { archArm = true; renderSheet(); return; } archRestore(); };
  const ta = $('saveTxt');
  if ($('bExp')) $('bExp').onclick = () => { save(); ta.style.display = ''; $('saveBtns').style.display = ''; $('bImp').style.display = 'none'; $('bCopy').style.display = '';
    try { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('saveMsg').textContent = '這串文字就是你的存檔，按「複製」或自己全選複製'; } catch (e) { $('saveMsg').textContent = '匯出失敗'; } ta.select(); };
  if ($('bImpShow')) $('bImpShow').onclick = () => { ta.style.display = ''; ta.value = ''; $('saveBtns').style.display = ''; $('bCopy').style.display = 'none'; $('bImp').style.display = ''; $('saveMsg').textContent = '把存檔文字貼進上面，再按「確定匯入」。目前的進度會被覆蓋'; ta.focus(); };
  if ($('bCopy')) $('bCopy').onclick = () => { ta.select(); try { navigator.clipboard.writeText(ta.value).then(() => toast('已複製'), () => toast('請手動全選複製')); } catch (e) { toast('請手動全選複製'); } };
  if ($('bImp')) $('bImp').onclick = () => { const raw = ta.value.trim(); if (!raw) return;
    try { let o; try { o = JSON.parse(decodeURIComponent(escape(atob(raw)))); } catch (e) { o = JSON.parse(raw); }
      if (!o || !o.hero || o.v !== 3) throw new Error('bad');   // v18：舊版本的存檔不能匯入
      noSave = true; localStorage.setItem(SAVE_KEY, JSON.stringify(migrate(o))); toast('匯入成功，重新載入中'); setTimeout(() => location.reload(), 600);
    } catch (e) { $('saveMsg').textContent = '這串文字不是有效的存檔，請確認有完整複製'; } };
  B.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { S.speed = +b.dataset.spd; renderTop(); renderSheet(); });
  B.querySelectorAll('[data-pz]').forEach(b => b.onclick = () => { S.paused = !S.paused; renderTop(); renderSheet(); });
  B.querySelectorAll('[data-fz]').forEach(b => b.onclick = () => { prefSet('fz', +b.dataset.fz); renderSheet(); });
  B.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { prefSet('sl', +b.dataset.sl); renderSheet(); renderTop(); });
  B.querySelectorAll('[data-tut]').forEach(b => b.onclick = () => { if (typeof tutToggle === 'function') tutToggle(); renderSheet(); });   // v20.66 新手教學
  B.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { prefSet('fx', pref.fx ? 0 : 1); renderSheet(); });
  B.querySelectorAll('[data-push]').forEach(b => b.onclick = async () => { pushMsg = ''; if (pref.push) await pushDisable(); else pushMsg = await pushEnable(); renderSheet(); });   // v17.98
  B.querySelectorAll('[data-pd]').forEach(b => b.onclick = () => { prefSet('daily', b.dataset.pd); pushSync(false); renderSheet(); });
  if ($('bDev')) $('bDev').onclick = () => devOpen();
  if ($('bReload')) $('bReload').onclick = async () => { save(); try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {} location.reload(); };
  if ($('bSaveNow')) $('bSaveNow').onclick = () => { save(); cloudSave(JSON.stringify(S), true); toast('存好了'); };
  if ($('bResetNo')) $('bResetNo').onclick = () => { resetArm = false; renderSheet(); };
  B.querySelectorAll('[data-uwq]').forEach(b => b.onclick = () => { if (!quitUnderworld()) toast('現在不行，先回覆其他事'); renderAll(); });
  B.querySelectorAll('[data-aexp]').forEach(b => b.onclick = () => { artExp = artExp === b.dataset.aexp ? null : b.dataset.aexp; artSub = 'st'; renderSheet(); });
  B.querySelectorAll('[data-asub]').forEach(b => b.onclick = () => { artSub = b.dataset.asub; renderSheet(); });
  if (sheetT === 'office' && SS('art') && artExp && artScroll !== artExp) { artScroll = artExp; const el = $('ac_' + artExp); if (el) B.scrollTop = el.offsetTop - 8; }
  B.querySelectorAll('[data-apol]').forEach(b => b.onclick = () => { const [id, p] = b.dataset.apol.split(':'); setPolicy(id, p); renderSheet(); });
  B.querySelectorAll('[data-acut]').forEach(b => b.onclick = () => { const [id, d] = b.dataset.acut.split(':'), a = arById(id); if (a) setArtistCut(id, a.cut + +d); renderSheet(); });
  B.querySelectorAll('[data-atalk]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.atalk.split(':'), r = talkArtist(id, k); toast(r.ok ? ({ cheer:'你替他打氣', meal:'你請他吃了一頓', talk:'你們好好談了一次', praise:'你稱讚了他', scold:'你責備了他', drink:'你們喝了一杯', gift:'你送了他一份禮物' }[k]) : (r.why || '現在不行')); renderAll(); });
  B.querySelectorAll('[data-aas]').forEach(b => b.onclick = () => { const [id, t] = b.dataset.aas.split(':'); if (assignAg(id, +t)) toast('已指派，下個月出發'); renderAll(); });
  B.querySelectorAll('[data-aswap]').forEach(b => b.onclick = () => { const r = swapMain(b.dataset.aswap); if (!r.ok) toast(r.why || '換不成'); renderAll(); });
  B.querySelectorAll('[data-arel]').forEach(b => b.onclick = () => { const [id, how] = b.dataset.arel.split(':'); if (arArm !== id + how) { arArm = id + how; renderSheet(); return; } arArm = null; releaseArtist(id, how); renderAll(); });
  B.querySelectorAll('[data-ahire]').forEach(b => b.onclick = () => { const r = hireArtist(+b.dataset.ahire); if (!r.ok) toast(r.why); renderAll(); });
  B.querySelectorAll('[data-lban]').forEach(b => b.onclick = () => { setLoveBan(!S.loveBan); renderAll(); });
  B.querySelectorAll('[data-med]').forEach(b => b.onclick = () => { const [a, o] = b.dataset.med.split(':'), r = talkArtist(a, 'talk', o); if (!r.ok) toast(r.why || '現在不行'); renderAll(); });
  const rb = $('bReset'); if (rb) rb.onclick = () => { if (!resetArm) { resetArm = true; renderSheet(); return; } noSave = true; try {
    const bk = localStorage.getItem(BK_KEY); if (bk) localStorage.setItem('guyongzhe_backup_reset', bk);   // v17.106：備份也要清掉（不然重新整理後會從備份把舊的一局還原回來）；舊的留一份在別的名字下
    localStorage.removeItem(BK_KEY); localStorage.removeItem(SAVE_KEY); localStorage.removeItem('gy_album'); localStorage.setItem('guyongzhe_reset', '1'); } catch (e) {} location.reload(); };
}
let resetArm = false;
// v14.5：顯示偏好（存在這台裝置，跟遊戲進度分開，重新開始不會清掉）
const PREF_KEY = 'guyongzhe_pref';
let pushMsg = '';
const pref = (() => { try { return Object.assign({ fz:0, fx:1, sl:1 }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { return { fz:0, fx:1, sl:1 }; } })();
const MENU_MUL = [1, .25, 0];   // v17.23：看選單時 照常／放慢／暫停
const menuMul = () => sheetT ? MENU_MUL[pref.sl ?? 1] : 1;
function prefSet(k, v){ pref[k] = v; try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) {} applyPref(); }
function applyPref(){ $('app').classList.toggle('fz1', pref.fz === 1); }
applyPref();
function describe(h){
  const a = [];
  a.push(h.sta < 25 ? '累得眼睛都快睜不開' : h.sta < 50 ? '有點疲倦' : '精神還不錯');
  a.push(h.mood < 25 ? '心情跌到谷底' : h.mood < 45 ? '悶悶不樂' : h.mood > 75 ? '心情很好' : '心情普通');
  a.push(h.stress > 80 ? '壓力大到快爆炸' : h.stress > 55 ? '壓力不小' : '還算放鬆');
  a.push(h.trust < 25 ? `不太相信你說的話` : h.trust > 70 ? '很信任你' : '對你還算信任');
  if (h.health < 60) a.push('身體狀況不太好');
  const ps = h.perks.map(p => `「${PERKS[p].n}」${PERKS[p].d}`).join('；');
  return `${h.name}${a.join('，')}。<br><span class="k" style="font-size:12px">個性：${TRAITS[h.trait].n}——${TRAITS[h.trait].d}；${TRAITS[h.trait2].n}——${TRAITS[h.trait2].d}${ps ? '<br>特質：' + ps : ''}</span>`;
}
function buy(k){ if (typeof pageBtn === 'function' && /^(hf|hg|hp|al|pm|jp|pg)_/.test(k) && pageBtn(k)) return; if (k === 'recall') { tmRecall(); renderAll(); return; }   // v18.52：叫回來
  if (/^(ck_|kfix|gs_|fg_|mt_)/.test(k)) { buy0(k); return; } const g0 = S.gold; buy0(k); finAdd('shop', S.gold - g0); }   // v18.47：寶箱、鐵匠、素材自己記帳（原本會再記一次「買裝備與照顧」）
function buy0(k){
  const h = H();
  if (k === 'horse') { if (typeof buyHorse === 'function') buyHorse(); return; }   // v17.102
  if (typeof lootBuy === 'function' && lootBuy(k)) return;   // v18.6：開箱、修鑰匙、強化
  if (k === 'rehab') { if (!h.addict || S.gold < 600) return; S.gold -= 600; h.addict = 0; h.bedDays = (h.bedDays || 0) + 2; affAdd('priest', 5); adj('trust', 6); ev('good', '戒癮', `${h.name}住進神殿，由艾琳修女陪著戒魔藥`); logLife('在神殿戒掉魔藥'); return; }
  if (k === 'w') { if (h.wpn >= 3) return; const p = quote(WPN.price[h.wpn + 1], 'agent').p; if (S.gold < p) return; S.gold -= p; S.smithDisc = 0; h.wpn++; adj('trust', 6); adj('mood', 10); say(`${WPN.n[h.wpn]}${WNAME[h.cls]}！謝謝老闆！`); logLife(`經紀人送了${WPN.n[h.wpn]}${WNAME[h.cls]}`); remember('gift'); affAdd('chen', 6); }
  if (k === 'a') { if (h.arm >= 3) return; const p = quote(ARM.price[h.arm + 1], 'agent').p; if (S.gold < p) return; S.gold -= p; S.smithDisc = 0; h.arm++; affAdd('chen', 4); adj('trust', 4); say(`穿上${ARM.n[h.arm]}，安心多了`); }
  if (k === 'p') { const pp = potP(); if (S.gold < pp || h.pots >= POT_MAX) return; S.gold -= pp; h.pots++; }
  if (k === 'sp') { const pp = staPotP(); if (S.gold < pp || (h.staPots || 0) >= POT_MAX) return; S.gold -= pp; h.staPots = (h.staPots || 0) + 1; }   // v18.44
  if (k === 'mp') { const pp = mpPotP(); if (S.gold < pp || (h.mpPots || 0) >= POT_MAX) return; S.gold -= pp; h.mpPots = (h.mpPots || 0) + 1; }
  if (k === 'd') { const c = 80 + h.lv * 20; if (S.gold < c || h.docM === S.day) return; h.docM = S.day; /* v17.96：一個月看一次 */ S.gold -= c; h.health = clamp(h.health + 35, 0, 100); if (h.bedDays > 0) h.bedDays--; adj('trust', 3); sys('你帶' + pron(h) + '去看了醫生'); }
  if (k === 'c') { const c = 150 + h.lv * 40; if (S.gold < c) return; S.gold -= c; h.trainDays = 0; setAct('train');   /* v18.8 開發者：改成 1 個月、經驗砍半（原本 v17.110 的 2 個月） */ h.tx = 250; h.ty = 255; say(hx(h, 'C') < .3 ? '咦……特訓？非去不可嗎' : '特訓！來吧！'); }
  if (k === 'rehab') { const c = 1500 + h.lv * 80; if (S.gold < c || (S.office.clinic || 0) < 3) return; const what = hasP(h, 'scar') ? 'scar' : 'side'; if (!hasP(h, what)) return;
    S.gold -= c; h.perks = h.perks.filter(x => x !== what); h.bedDays = Math.max(h.bedDays, 3); setAct('bed'); adj('trust', 6); adj('mood', 8);
    ev('good', '復健', `${h.name}做完復健療程，${what === 'scar' ? '舊傷' : '後遺症'}治好了`); logLife(`做了復健療程，治好${what === 'scar' ? '舊傷' : '後遺症'}`); say('謝謝老闆……我還以為這輩子都好不了了'); }
  if (k === 'aid') { const aid = h.aid || 0, c = [300, 2000][aid]; if (aid >= 2 || S.gold < c) return; S.gold -= c; h.aid = aid + 1; adj('trust', 5); adj('mood', 6);
    ev('good', '輔具', `你幫${h.name}買了${['', '拐杖', '魔導義足'][h.aid]}`); say(h.aid === 1 ? '有了拐杖，走路輕鬆多了' : '這個義足好厲害，幾乎跟以前一樣了'); }
  if (k === 'fw' || k === 'fa') { const w = k === 'fw', key = w ? 'wf' : 'af', n = h[key] || 0; if ((w ? h.wpn : h.arm) < 3 || n >= FORGE_MAX) return; const c = forgeCost(n); if (S.gold < c) return;   // v17.97：鍛造強化
    S.gold -= c; const nm = w ? WPN.n[3] + WNAME[h.cls] : ARM.n[3];
    if (chance(FORGE_P[n])) { h[key] = n + 1; adj('mood', 6); affAdd('chen', 2); ev('good', '鍛造', `${nm}強化成功，變成 +${n + 1}`); say(n + 1 >= 7 ? '這把……會發光耶！' : '更順手了！'); }
    else if (n >= 3) { h[key] = n - 1; adj('mood', -4); ev('warn', '鍛造', `強化失敗，${nm}退回 +${n - 1}`); }
    else ev('warn', '鍛造', `強化失敗，${nm}還是 +${n}`); }
  if (k === 'm') { if (S.gold < 100) return; S.gold -= 100; h.wallet += 100;   // v17.96：一個月只有第一次會加信任、心情
    if (h.allowM === S.day) say('……又給？那我先收著喔'); else { h.allowM = S.day; adj('trust', 4); adj('mood', 5); say('欸？給我的？謝啦！'); } }
  renderAll();
}

// ---------- 上方按鈕 ----------
$('bPause').onclick = () => { S.paused = !S.paused; renderTop(); };

$('bSpeed').onclick = () => { S.speed = S.speed === 1 ? 3 : S.speed === 3 ? 10 : 1; renderTop(); };
let toastT = null;
function toast(t){ const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }

