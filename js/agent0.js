// §H1 §K5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agent0.js：開新遊戲先搭配經紀人（題 14～19：名字、種族 6 種、以前當過什麼、髮型、髮色、膚色、衣服顏色；長生不老、種族只影響外觀和台詞）
'use strict';
const AG_RACE = { vamp:['吸血鬼', '紅眼、尖牙'], elf:['精靈', '尖耳朵、身形細長'], demon:['魔族', '一對角、紫色皮膚'], tree:['樹人', '頭上長葉子、樹皮色皮膚'], fox:['妖狐', '狐狸耳朵、大尾巴'], angel:['天使', '頭上光環、背後小翅膀'] };
const AG_SKIN = { vamp:['#f4ece8', '#e8dcd8', '#d8c8c8', '#c8b4b4'], elf:['#f8e0c8', '#f0d0b0', '#e0b890', '#c89870'], demon:['#c4a0e0', '#b08ad0', '#9a70c0', '#8058a8'], tree:['#b88a5a', '#a07850', '#8a6440', '#6e5034'], fox:['#f8d6b6', '#f0c098', '#d9a072', '#a8714a'], angel:['#fff0e0', '#f8e0c8', '#f0d0b0', '#e0b890'] };
const AG_HAIR = ['#2a2a2e', '#6a4428', '#e8c860', '#e8e4d8', '#e07a32', '#b04a32', '#e8a0b8', '#2e4a6a'];
const AG_CLOTH = ['#9a5a80', '#4a7a5a', '#3a5a8a', '#8a3a3a', '#6a4a8a', '#c88a2a'];
const AG_WAS = { 冒險者:'眼光 +2', 商人:'口才 +2', 公會職員:'人脈 +2', 村裡的老住戶:'人脈 +2' };
const AG_NAMES = ['小莉', '阿維', '小菲', '阿洛', '小黛', '阿路', '小雅', '阿奧'];   // v22.02 命名：阿／小＋洋名一個字，不分男女
// 種族特徵：畫在小人外框外面幾格（Kenney 小人加特徵＋同樣粗外框）
function raceFx(O, race, sk){ const X0 = KEN_OX, Y0 = KEN_OY, OL = '#3f2631', H = O.length, W = O[0].length;
  let top = 16, l = 16, r = -1; for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (O[Y0 + y] && O[Y0 + y][X0 + x]) top = Math.min(top, y);
  for (let x = 0; x < 16; x++) if (O[Y0 + top + 4] && O[Y0 + top + 4][X0 + x]) { l = Math.min(l, x); r = Math.max(r, x); }
  const cx = Math.round((l + r) / 2);
  // 一塊形狀：先塗顏色，再在外面空的格子補一圈外框（跟 Kenney 小人一樣的粗外框）
  const shape = (cells, back) => { const S2 = new Set(); cells.forEach(([x, y, c]) => { const X = X0 + x, Y = Y0 + y; if (X < 0 || Y < 0 || X >= W || Y >= H) return; if (back && O[Y][X]) return; O[Y][X] = c; S2.add(X + ',' + Y); });
    S2.forEach(k => { const [X, Y] = k.split(',').map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x2 = X + a, y2 = Y + b; if (x2 >= 0 && y2 >= 0 && x2 < W && y2 < H && !O[y2][x2]) O[y2][x2] = OL; } }); };
  const ey = top + 5;
  if (race === 'elf') [-1, 1].forEach(s => { const x = s < 0 ? l - 1 : r + 1; shape([[x, ey, sk], [x + s, ey - 1, sk], [x, ey - 1, sk], [x + s * 2, ey - 2, sk]]); });
  if (race === 'demon') [-1, 1].forEach(s => { const x = s < 0 ? l + 2 : r - 2, c = '#e8e4d8'; shape([[x, top - 1, c], [x + 1 * (s < 0 ? 1 : -1), top - 1, c], [x, top - 2, c], [x + s, top - 3, c]]); });
  if (race === 'fox') { [-1, 1].forEach(s => { const x = s < 0 ? l + 1 : r - 1, o = '#e07a32', w = '#fff0e0'; shape([[x, top - 1, o], [x - s, top - 1, w], [x - s * 2, top - 1, o], [x, top - 2, o], [x - s, top - 2, o], [x, top - 3, o]]); });
    shape([[r + 1, 13, '#e07a32'], [r + 2, 12, '#e07a32'], [r + 2, 13, '#e07a32'], [r + 3, 11, '#e07a32'], [r + 3, 12, '#e07a32'], [r + 3, 10, '#fff0e0'], [r + 4, 10, '#fff0e0'], [r + 4, 11, '#e07a32']], 1); }
  if (race === 'tree') shape([[cx, top - 1, '#43c878'], [cx - 1, top - 1, '#43c878'], [cx - 2, top - 2, '#43c878'], [cx - 1, top - 2, '#25956a'], [cx + 1, top - 2, '#43c878'], [cx + 2, top - 3, '#de4646'], [cx + 2, top - 2, '#43c878']]);
  if (race === 'angel') { const c = '#f7c94a'; shape(Array.from({ length:7 }, (_, i) => [cx - 3 + i, top - 2, c])); [-1, 1].forEach(s => { const x = s < 0 ? l - 1 : r + 1, w = '#ffffff'; shape([[x, 9, w], [x + s, 9, w], [x + s, 10, w], [x + s * 2, 10, w], [x + s, 11, w]], 1); }); }
  if (race === 'vamp') { for (let y = top + 3; y < top + 9; y++) for (let x = 0; x < 16; x++) if (O[Y0 + y] && O[Y0 + y][X0 + x] === KEN_COL.k) O[Y0 + y][X0 + x] = '#de4646';
    let my = -1; for (let y = top + 6; y < top + 11 && my < 0; y++) if (O[Y0 + y] && O[Y0 + y][X0 + cx] && O[Y0 + y][X0 + cx] !== sk && O[Y0 + y][X0 + cx] !== '#de4646' && O[Y0 + y - 1][X0 + cx] === sk) my = y;
    if (my > 0) { O[Y0 + my][X0 + cx - 1] = '#ffffff'; O[Y0 + my][X0 + cx + 1] = '#ffffff'; } } }
// 經紀人外觀套到 ME_LOOK（地圖、頭像、劇場、相簿都用它）
function agApply(){ if (!S || !S.agLook) return; const L = S.agLook; ME_LOOK.look = { style:L.style, hair:L.hair, skin:L.skin }; ME_LOOK._cloth = L.cloth; ME_LOOK.race = S.agRaceK; ME_LOOK.sex = L.sex || 'f'; if (drawMe.sig !== JSON.stringify(L)) { drawMe.sig = JSON.stringify(L); drawMe.ok = 0; } }
let AGM = null;
function agentMake(then){ if (!AGM) AGM = { name:pick(AG_NAMES), race:'elf', was:pick(Object.keys(AG_WAS)), voice:pick(Object.keys(AG_VOICE)), style:pick(SPR_STYLES), hair:pick(AG_HAIR), skin:AG_SKIN.elf[0], cloth:pick(AG_CLOTH), sex:pick(['f', 'm']), tab:0 };   // v21.07（評語 11，草圖 C）：種族以外先隨機
  const M = AGM, look = { id:'me', seed:'me', name:M.name, sex:M.sex, role:'villager', age:28, hex:ME_LOOK.hex, look:{ style:M.style, hair:M.hair, skin:M.skin }, _cloth:M.cloth, race:M.race };
  const sw = (k, list) => `<div class="agsw">${list.map(c => `<button class="pb ns${M[k] === c ? ' on' : ''}" data-am="${k}|${c}" style="background-color:${c}"></button>`).join('')}</div>`;
  const sy = $('end').classList.contains('on') ? $('end').scrollTop : 0;   // 重畫前記住捲到哪（點髮色、衣服時不跳回最上面）
  // v22.70（開發者 12/18 選草圖甲「分頁籤」）：角色和名字固定在上面，下面四個頁籤一次只看一組
  const tab = M.tab || 0, TABS = ['種族', '長相', '顏色', '身分'];
  const pane = [
    `<div class="aglb">種族（只影響外觀和台詞）</div><div class="agg3">${Object.keys(AG_RACE).map(k => `<button class="pb ns${M.race === k ? ' on' : ''}" data-am="race|${k}"><canvas class="agrc" data-rc="${k}" width="32" height="32"></canvas>${AG_RACE[k][0]}</button>`).join('')}</div>`,
    `<div class="aglb">髮型</div><div class="agg4">${SPR_STYLES.map(s => `<button class="pb ns${M.style === s ? ' on' : ''}" data-am="sty|${s}"><canvas class="agrc" data-st="${s}" width="32" height="32"></canvas></button>`).join('')}</div>
     <div class="agg2"><button class="pb ns${M.sex === 'f' ? ' on' : ''}" data-am="sex|f"><b>裙裝</b></button><button class="pb ns${M.sex === 'm' ? ' on' : ''}" data-am="sex|m"><b>褲裝</b></button></div>`,
    `<div class="aglb">髮色</div>${sw('hair', AG_HAIR)}<div class="aglb">膚色</div>${sw('skin', AG_SKIN[M.race])}<div class="aglb">衣服</div>${sw('cloth', AG_CLOTH)}`,
    `<div class="aglb">以前當過（跟跑業務有關）</div><div class="agg2">${Object.keys(AG_WAS).map(k => `<button class="pb ns${M.was === k ? ' on' : ''}" data-am="was|${k}"><b>${k}</b><small>${AG_WAS[k]}</small></button>`).join('')}</div>
     <div class="aglb">說話風格（只影響你說話的口氣）</div><div class="agg2">${Object.keys(AG_VOICE).map(k => `<button class="pb ns${(M.voice || 'soft') === k ? ' on' : ''}" data-am="voice|${k}"><b>${AG_VOICE[k]}</b></button>`).join('')}</div>`][tab];
  $('end').innerHTML = `<div class="eh">${IC('事務所', 2)}<b>你是誰</b><small>開事務所之前</small></div><div class="ebd agmk">
    <div class="pb agpv"><canvas id="agBig" width="96" height="96"></canvas><div><small>你是長生不老的種族，不會變老</small>
      <div class="agnm"><input id="agName" maxlength="6" value="${esc(M.name)}"><button class="pb" data-am="rn|">隨機</button></div>
      <small class="agtg" id="agPvN">${AG_RACE[M.race][0]}・以前當過${M.was}・說話${AG_VOICE[M.voice || 'soft']}</small></div></div>
    <div class="agtb">${TABS.map((n, i) => `<button class="pb ns${i === tab ? ' on' : ''}" data-am="tab|${i}">${n}</button>`).join('')}</div>
    <div class="pb agbx">${pane}</div>
    <button class="pb tgo" data-am="ok|">就這樣，去事務所</button></div>`;
  $('end').classList.add('on', 'full'); $('end').scrollTop = sy;
  { const eh = $('end').querySelector('.eh'), pv = $('end').querySelector('.agpv'), z = parseFloat(getComputedStyle(pv).zoom) || 1; if (eh && pv) pv.style.top = (eh.getBoundingClientRect().height / z) + 'px'; }   // 「你是誰」預覽黏在頁首下面，點開「其他」往下捲也看得到變裝
  // v20.76（開發者 12/7 檢查清單 A1「捏經紀人畫面要滿版」）
  const draw = (c, h, z) => { try { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(kenCanvas(h, 'idle', 0, 'happy'), KEN_OX - 4, KEN_OY - 6, 24, 24, 0, 0, c.width, c.height); } catch (e) { console.error(e); } };
  draw($('agBig'), look); $('end').querySelectorAll('[data-rc]').forEach(c => draw(c, { ...look, race:c.dataset.rc, look:{ ...look.look, skin:AG_SKIN[c.dataset.rc][0] } }));
  $('end').querySelectorAll('[data-st]').forEach(c => draw(c, { ...look, look:{ ...look.look, style:c.dataset.st } }));
  $('agName').oninput = () => { const v = ($('agName').value || '').trim(); if (v) M.name = v.slice(0, 6); };   // v20.38（開發者「我改名稱了，上面還是顯示薇拉」）：打字時上面的名字跟著變
  $('end').querySelectorAll('[data-am]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.am.split('|'); M.name = ($('agName').value || '').trim() || M.name;
    if (k === 'rn') M.name = pick(AG_NAMES.filter(n => n !== M.name)); if (k === 'race') { M.race = v; M.skin = AG_SKIN[v][0]; if (v === 'elf') M.hair = '#e8e4d8'; }
    if (k === 'tab') M.tab = +v; if (k === 'sty') M.style = v;
    if (k === 'was') M.was = v; if (k === 'voice') M.voice = v; if (k === 'sex') M.sex = v; if (['hair', 'skin', 'cloth'].includes(k)) M[k] = v;
    if (k === 'st') { const i = SPR_STYLES.indexOf(M.style); M.style = SPR_STYLES[(i + +v + SPR_STYLES.length) % SPR_STYLES.length]; }
    if (k === 'ok') { M.name = M.name.slice(0, 6) || '小莉'; S.agName = M.name; S.agRace = AG_RACE[M.race][0]; S.agRaceK = M.race; S.agWas = M.was; S.agVoice = M.voice || 'soft'; S.agLook = { style:M.style, hair:M.hair, skin:M.skin, cloth:M.cloth, sex:M.sex }; S.agMade = 1;
      S.ag = null; agS(); agApply(); AGM = null; $('end').classList.remove('on'); if (then) then(); else if (S.needPick) startPick(); else { S.paused = false; renderAll(); } save(); return; }
    agentMake(then); }); }
// 開新遊戲：先搭配經紀人，再選勇者；舊存檔第一次開新版時跳一次（題 18）
{ const sp0 = startPick; startPick = function(){ if (!S.agMade) return agentMake(sp0); sp0(); }; }
setInterval(() => { try { if (!S) return; agApply(); if (!S.agMade && S.hero && !S.pick && !AGM && !$('end').classList.contains('on')) { S.paused = true; agentMake(null); } } catch (e) {} }, 1000);
