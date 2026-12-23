// §H1 §K5　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · agent0.js：開新遊戲先搭配經紀人（題 14～19：名字、種族 6 種、以前當過什麼、髮型、髮色、膚色、衣服顏色；長生不老、種族只影響外觀）
'use strict';
const AG_RACE = { vamp:['吸血鬼', '紅眼、白皮膚'], elf:['精靈', '尖耳朵、身形細長'], demon:['魔族', '一對角、紫色皮膚'], tree:['樹人', '頭上長葉子、樹皮色皮膚'], fox:['妖狐', '狐狸耳朵、大尾巴'], angel:['天使', '頭上光環、背後小翅膀'] };
const AG_CLOTH = ['#9a5a80', '#4a7a5a', '#3a5a8a', '#8a3a3a', '#6a4a8a', '#c88a2a'];
const AG_WAS = { 冒險者:'眼光 +2', 商人:'口才 +2', 公會職員:'人脈 +2', 村裡的老住戶:'人脈 +2' };
const AG_NAMES = ['小莉', '阿維', '小菲', '阿洛', '小黛', '阿路', '小雅', '阿奧'];   // v22.02 命名：阿／小＋洋名一個字，不分男女
// 經紀人外觀套到 ME_LOOK（地圖、頭像、劇場、相簿都用它）
function agApply(){ if (!S || !S.agLook) return; const L = S.agLook; ME_LOOK.look = alLook(L); ME_LOOK._cloth = L.cloth; ME_LOOK.race = S.agRaceK; ME_LOOK.sex = L.sex || 'f'; if (drawMe.sig !== JSON.stringify(L)) { drawMe.sig = JSON.stringify(L); drawMe.ok = 0; } }
let AGM = null;
// 隨機配一套（名字不動，名字有自己的「換名字」）
const agRnd = () => { const race = pick(Object.keys(AG_RACE)), style = pick(AL_STYLES), acc = chance(.5) ? 'none' : pick(Object.keys(AL_ACC).slice(1).filter(a => !(a === 'patch' && style === 'emo')));   /* 遮眼瀏海不配眼罩，不然兩隻眼睛都看不到 */ return { race, was:pick(Object.keys(AG_WAS)), voice:pick(Object.keys(AG_VOICE)), style, hair:pick(AL_HAIR), skin:pick(AL_SKIN[race]), eye:race === 'vamp' ? AL_RED : pick(AL_EYE.slice(0, 5)), cloth:pick(AG_CLOTH), fit:pick(Object.keys(AL_FIT)), acc }; };
const agSexOf = M => M.fit === 'dress' ? 'f' : 'm';
const agDoll = (M, o = {}) => { const m = { ...M, ...o }; return { id:'me', seed:'me', name:m.name, sex:agSexOf(m), role:'villager', age:28, hex:ME_LOOK.hex, look:alLook(m), _cloth:m.cloth, race:m.race }; };
// 最上面那格：你站在事務所裡；換了東西會小跳一下
let AGST = 0;
function agStage(){ const c = $('agBig'); if (!c || !AGM) { AGST = 0; return; } AGST = requestAnimationFrame(agStage); if (document.hidden) return;
  const now = performance.now(), g = c.getContext('2d'), k = (now - (AGM.hop || -1e9)) / 320, y = k < 1 ? Math.round(Math.sin(k * Math.PI) * 4) : 0; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 86, 40);
  g.save(); g.translate(-8, -10); meRM(g, 'my_office', 0, 54); g.restore(); const d = agDoll(AGM), L0 = FL.live; FL.live = { h:d, now, on:1, used:0 }; try { g.drawImage(kenCanvas(d, 'idle', 0, 'happy'), 31 - 24, 38 - KEN_FOOT - y); } finally { FL.live = L0; } }   // 遊戲還停著也會呼吸、眨眼
function agentMake(then){ if (!AGM) AGM = { name:pick(AG_NAMES), tab:0, ...agRnd() };   // v21.07（評語 11，草圖 C）：先隨機配好
  const M = AGM, sw = (k, list) => `<div class="agsw">${list.map(c => `<button class="pb ns${M[k] === c ? ' on' : ''}" data-am="${k}|${c}" style="background-color:${c}"></button>`).join('')}</div>`;
  const pic = (k, v, t) => `<button class="pb ns${M[k] === v ? ' on' : ''}" data-am="${k}|${v}"><canvas data-pk="${k}" data-pv="${v}"></canvas>${t || ''}</button>`;
  const sy = $('end').classList.contains('on') ? $('end').scrollTop : 0;   // 重畫前記住捲到哪（點髮色、衣服時不跳回最上面）
  // §K5-1（方絢 12/23 看草圖定案）：上面固定放你站在事務所的樣子，下面五個頁籤一次只看一組
  const tab = M.tab || 0, TABS = ['種族', '頭髮', '臉', '衣服', '身分'];
  const pane = [
    () => `<div class="aglb">種族（只影響外觀）</div><div class="agg3 agrp">${Object.keys(AG_RACE).map(k => pic('race', k, AG_RACE[k][0])).join('')}</div>`,
    () => `<div class="aglb">髮型</div><div class="agg4 aghp">${AL_STYLES.map(s => pic('style', s)).join('')}</div><div class="aglb">髮色</div>${sw('hair', AL_HAIR)}`,
    () => `<div class="aglb">膚色</div>${sw('skin', AL_SKIN[M.race])}<div class="aglb">眼睛</div>${sw('eye', AL_EYE)}`,
    () => `<div class="aglb">樣式</div><div class="agg3 agfp agft">${Object.keys(AL_FIT).map(k => pic('fit', k, AL_FIT[k])).join('')}</div><div class="aglb">顏色</div>${sw('cloth', AG_CLOTH)}<div class="aglb">配件</div><div class="agg4 agfp">${Object.keys(AL_ACC).map(k => pic('acc', k, AL_ACC[k])).join('')}</div>`,
    () => `<div class="aglb">以前當過（跟跑業務有關）</div><div class="agg2">${Object.keys(AG_WAS).map(k => `<button class="pb ns${M.was === k ? ' on' : ''}" data-am="was|${k}"><b>${k}</b><small>${AG_WAS[k]}</small></button>`).join('')}</div>
     <div class="aglb">說話風格（只影響你說話的口氣）</div><div class="agg2">${Object.keys(AG_VOICE).map(k => `<button class="pb ns${(M.voice || 'soft') === k ? ' on' : ''}" data-am="voice|${k}"><b>${AG_VOICE[k]}</b></button>`).join('')}</div>`][tab]();
  $('end').innerHTML = `<div class="eh">${IC('事務所', 2)}<b>你是誰</b><small>開事務所之前</small></div><div class="ebd agmk">
    <div class="pb agpv"><canvas id="agBig" width="86" height="40"></canvas>
      <div class="agnm"><input id="agName" maxlength="6" value="${esc(M.name)}"><button class="pb" data-am="rn|">換名字</button><button class="pb agrd" data-am="rall|">全部隨機</button></div>
      <small class="agtg" id="agPvN">${AG_RACE[M.race][0]}・以前當過${M.was}（${AG_WAS[M.was]}）・說話${AG_VOICE[M.voice || 'soft']}</small></div>
    <div class="agtb">${TABS.map((n, i) => `<button class="pb ns${i === tab ? ' on' : ''}" data-am="tab|${i}">${n}</button>`).join('')}</div>
    <div class="pb agbx">${pane}</div>
    <small class="agno">選好就不能再改長相</small>
    <button class="pb tgo" data-am="ok|">就這樣，去事務所</button></div>`;
  $('end').classList.add('on', 'full'); $('end').scrollTop = sy;
  { const eh = $('end').querySelector('.eh'), pv = $('end').querySelector('.agpv'), z = parseFloat(getComputedStyle(pv).zoom) || 1; if (eh && pv) pv.style.top = (eh.getBoundingClientRect().height / z) + 'px'; }   // 預覽黏在頁首下面，往下捲也看得到變裝
  if (!AGST) try { agStage(); } catch (e) { console.error(e); }
  // 小圖：[起點 x, 起點 y, 寬, 高]。種族看整個人；髮型只看頭、不畫種族特徵；衣服和配件看整個人、不畫種族特徵
  const BOX = { race:[-10, -8, 36, 26], style:[-4, -3, 24, 18], fit:[-4, -1, 24, 18], acc:[-4, -1, 24, 18] };
  $('end').querySelectorAll('[data-pk]').forEach(c => { const k = c.dataset.pk, v = c.dataset.pv, [x, y, w, h] = BOX[k]; c.width = w; c.height = h; try { const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const o = k === 'race' ? { race:v, skin:AL_SKIN[v].includes(M.skin) ? M.skin : AL_SKIN[v][0], eye:agEye(v, M) } : { [k]:v, race:null }; g.drawImage(kenCanvas(agDoll(M, o), 'idle', 0, 'happy'), KEN_OX + x, KEN_OY + y, w, h, 0, 0, w, h); } catch (e) { console.error(e); } });
  $('agName').oninput = () => { const v = ($('agName').value || '').trim(); if (v) M.name = v.slice(0, 6); };   // v20.38（開發者「我改名稱了，上面還是顯示薇拉」）：打字時名字跟著變
  $('end').querySelectorAll('[data-am]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.am.split('|'); M.name = ($('agName').value || '').trim() || M.name;
    if (k === 'rn') M.name = pick(AG_NAMES.filter(n => n !== M.name)); if (k === 'rall') Object.assign(M, agRnd());
    if (k === 'race') { M.eye = agEye(v, M); M.race = v; if (!AL_SKIN[v].includes(M.skin)) M.skin = AL_SKIN[v][0]; }   // 髮色留著不改（方絢 12/23）
    if (k === 'tab') M.tab = +v; if (['style', 'hair', 'skin', 'eye', 'cloth', 'fit', 'acc', 'was', 'voice'].includes(k)) M[k] = v;
    if (['rall', 'race', 'style', 'hair', 'skin', 'eye', 'cloth', 'fit', 'acc'].includes(k)) M.hop = performance.now();
    if (k === 'ok') { M.name = M.name.slice(0, 6) || '小莉'; S.agName = M.name; S.agRace = AG_RACE[M.race][0]; S.agRaceK = M.race; S.agWas = M.was; S.agVoice = M.voice || 'soft'; S.agLook = { style:M.style, hair:M.hair, skin:M.skin, eye:M.eye, cloth:M.cloth, fit:M.fit, acc:M.acc, sex:agSexOf(M) }; S.agMade = 1;
      S.ag = null; agS(); agApply(); AGM = null; $('end').classList.remove('on'); if (then) then(); else if (S.needPick) startPick(); else { S.paused = false; renderAll(); } save(); return; }
    agentMake(then); }); }
// 換種族時的眼睛：換成吸血鬼變紅眼；從吸血鬼換走、還是紅眼的話變回深藍；其他照玩家選的
const agEye = (race, M) => race === 'vamp' && M.race !== 'vamp' ? AL_RED : race !== 'vamp' && M.race === 'vamp' && M.eye === AL_RED ? AL_EYE[0] : M.eye;
// 開新遊戲：先搭配經紀人，再選勇者；舊存檔第一次開新版時跳一次（題 18）
{ const sp0 = startPick; startPick = function(){ if (!S.agMade) return agentMake(sp0); sp0(); }; }
setInterval(() => { try { if (!S) return; agApply(); if (!S.agMade && S.hero && !S.pick && !AGM && !$('end').classList.contains('on')) { S.paused = true; agentMake(null); } } catch (e) {} }, 1000);
