// 試玩版的「看重點」清單：每一項都從同一份準備好的存檔重新開始，再直接跳到那一段
(() => {
  const Z = ['', '森林', '荒地', '礦坑', '海岸', '雪山', '魔王城'];
  const CARE = [['陪他看醫生', 'cdoc'], ['復健', 'crehab'], ['戒癮', 'cquit'], ['兩週後接他', 'cpick'], ['特訓', 'ctrain'], ['給零用錢', 'callow'], ['拐杖、義足', 'caid'], ['送馬', 'chorse'], ['搬家', 'cmove'], ['搬回去', 'cback']];
  const LIST = [
    ['最深處的聲音四章（新的整頁動畫，可以自己選）', [['第 1 章', 'o0'], ['第 2 章', 'o1'], ['第 3 章', 'o2'], ['第 4 章和結局', 'o3']]],
    ['事務所的大日子', [['升格掛招牌', 'rank'], ['新設施揭幕', 'built'], ['設施施工中', 'site'], ['年度大賞', 'award'], ['拍賣會', 'auc']]],
    ['生日、年終和村子的小事', [['生日蛋糕', 'f9bday'], ['心願達成', 'wish'], ['醜聞號外', 'f9news'], ['年終煙火', 'f9year'], ['早上開店', 'shop'], ['傍晚點路燈', 'lamp'], ['下雨撐傘', 'rain']]],
    ['照顧他的 10 件', CARE.map(([n, k]) => [n, k])],
    ['照平常玩', [['從玩了 20 個月的存檔開始', 'play'], ['從頭開始（看教學新圖示）', 'new']]] ];
  const st = document.createElement('style');
  st.textContent = `#pvB{position:fixed;left:0;top:42%;z-index:100001;writing-mode:vertical-rl;font:700 14px/1.2 GenSen,sans-serif;color:#fff8e4;background:#8a4a2c;border:2px solid #3f2631;border-left:0;border-radius:0 8px 8px 0;padding:12px 7px;min-width:34px}
#pvP{position:fixed;inset:0;z-index:100002;background:#fff4d8;color:#3f2631;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(18px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom));font:16px/1.5 GenSen,sans-serif}
#pvP[hidden]{display:none}#pvP>div{max-width:560px;margin:0 auto}#pvP h1{font-size:22px;margin:0 0 6px}#pvP h2{font-size:16px;margin:20px 0 8px}#pvP p{margin:0 0 4px;font-size:15px}
#pvP .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#pvP button{font:700 15px/1.3 GenSen,sans-serif;color:#3f2631;background:#fff;border:2px solid #3f2631;border-radius:8px;min-height:46px;padding:8px}#pvP button:active{background:#f2c14e}#pvP .x{width:100%;margin-top:22px;background:#8a4a2c;color:#fff8e4}`;
  document.head.appendChild(st);
  const b = document.createElement('button'), p = document.createElement('div'); b.id = 'pvB'; b.textContent = '看重點'; p.id = 'pvP'; p.hidden = true;
  p.innerHTML = '<div><h1>v23.15 試玩版</h1><p>這裡的存檔是分開的，不會動到你原本的遊戲。</p><p>點一項就會重新載入，直接跳到那一段。</p>' + LIST.map(([t, L]) => `<h2>${t}</h2><div class="g">${L.map(([n, k]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</div>`).join('') + '<button type="button" class="x">關掉清單，繼續玩</button></div>';
  document.body.append(b, p); b.onclick = () => { p.hidden = false; };
  p.onclick = async e => { const t = e.target.closest('button'); if (!t) return; const k = t.dataset.k; if (!k) { p.hidden = true; return; }
    t.textContent = '載入中…'; noSave = true;
    try { ['guyongzhe_v1', 'guyongzhe_backup', 'gy_album', 'gy_stats'].forEach(x => localStorage.removeItem(x));
      if (k !== 'new') { const o = await (await fetch('pvsave.json')).json(); const g = JSON.parse(o.guyongzhe_v1); g.lastSave = g.maxSeen = Date.now(); o.guyongzhe_v1 = JSON.stringify(g); Object.keys(o).forEach(x => localStorage.setItem(x, o[x])); localStorage.setItem('pvgo', k); } } catch (x) { console.error(x); t.textContent = '載入失敗，再點一次'; return; }
    location.reload(); };
  // ---- 跳到那一段 ----
  const calm = () => { if (LFE) lfeEnd(1); featTick = () => {}; ask = () => {};   /* 看重點時不跳新功能卡和問題 */ closeMission(); closeSheet(); S.q = null; S.qq = []; S.bq = null; S.bigQ = []; S.queue = []; S.speed = 1; S.paused = false; S.lfeQ = []; S.featHd = S.featWk = dk(); Object.values(S.story || {}).forEach(x => { x.on = 0; x.op = 0; x.next = S.day + 2; });
    const h = H(); h.mission = h.offMis = null; h.offRest = 0; h.bedDays = 0; h.hp = 1; h.sta = 95; h.ltrDue = null; S.lz = null; S.agOut = S.agPend = null; h.act = 'home'; h.zone = -1; h.target = null; h.fighting = false; h.leg = null; h.campOut = 0; h.x = h.tx = GX; h.y = h.ty = GY; V.lastRaw = 'vil'; try { trReset(VD.office + 30); } catch (e) {} S.weather = ''; };
  const at = t => { S.t = DAY_SEC * (t - 6) / 24; };
  const out = () => { V.lastRaw = 'wild'; V.exiting = 0; V.look = V.pan = null; };   // 人已經在野外，不從村口走出去
  const stay = (t, x, y, f) => { const w = () => { const h = H(); f(h); h.x = h.tx = x; h.y = h.ty = y; at(t); }; w(); out(); const i = setInterval(w, 50); setTimeout(() => clearInterval(i), 40000); };   // 停在那裡 40 秒，時間也停著，才看得清楚
  const story = ch => { const L = STP.kit.BOOK.out.nest[ch].length; const back = i => STP.open('back', { k:'out', ch, i, x:ch === 3 ? ST_TR.out[i] : undefined, rc:stRec(), day:true, done:() => { p.hidden = false; } });
    const nest = (si, was) => STP.open('nest', { k:'out', ch, si, no:{}, idx:[0, 1, 2], was, pick:(q, i) => { pk = i; }, done:() => { const i = pk == null ? 1 : pk; pk = null; if (si + 1 < L) nest(si + 1, i); else back(i); } }); let pk = null;
    STP.open('open', { k:'out', ch, pick:() => {}, done:() => nest(0) }); };
  const big = k => { at(k === 'plague' ? 9 : 12); if (k === 'rvin') { rvBorn(H()); S.rv.until = S.day - 1; } S.f4Wk = null; f4Hold(k); const it = S.lfeQ.find(x => x.k === k); lfeStart(it, 0); };
  const post = (z, t) => { const h = H(), [x, y] = campPos(z); S.gateWon = S.gateWon || {}; for (let i = 0; i < z; i++) S.gateWon[i] = 1; S.zOpen = Math.max(S.zOpen || 0, z); h.act = 'post'; h.postZ = h.zone = z; h.cell = 0; V.look = null;
    stay(t, x + 62, y + 1, h => { h.act = 'post'; h.postZ = h.zone = z; }); };
  const GO = { play(){}, win(){ at(9); const h = H(), o = { id:9, kind:'offer', n:'清掉草原的怪', z:0, cell:0, D:Math.round(cellD0(0, 0)), days:3, reward:300, share:.4, by:'you', agreed:1, exp:40 }; o.dx = scnX(o); startTask(o); h.x = h.tx = CARX + 60; h.y = h.ty = CARY + 16; out();
      const w = setInterval(() => { const m = H().mission, l = m && m.lv; if (!l) return; clearInterval(w); l.fi = l.q.length - 1; l.kills = l.total - 1; }, 100); },
    camp(){ const h = H(); at(18.6); h.act = 'camp'; h.zone = 1; h.cell = 1; h.campOut = 1; h.campZ = 1; h.campC = 1; const q = campXY(1, 1); h.campX = q[0]; h.campY = q[1]; h.x = h.tx = q[0]; h.y = h.ty = q[1]; out(); },
    car10(){ car(10); }, car20(){ car(19); } };
  const car = t => { at(t); S.mt = S.mt || { chests:[], elite:null, lost:null }; S.mt.caravan = { until:S.day + 3, t:null }; f3Cam.d = null; stay(t, CARX + 30, CARY + 16, h => { h.act = t > 17 ? 'idle' : 'hunt'; h.zone = t > 17 ? -1 : 0; h.cell = 0; h.target = null; }); };
  const five = (k, o) => { at(10); S.f4Wk = null; S.f5P = [Object.assign({ k, m:[], at:dk() }, o)]; const it = Object.assign({ k, at:dk(), hid:H().gen, hr:0 }, o); S.lfeQ = [it]; lfeStart(it, 0); };
  Object.assign(GO, { rank(){ five('rank', { r0:Math.max(0, rankOf() - 1) }); }, built(){ const f = Object.keys(OFFICE).find(k => (S.office[k] || 0) > 0 && f5Spot(k, f5Of())); five('built', { f, lv:S.office[f] }); },
    site(){ at(11); const f = Object.keys(OFFICE).find(k => f5Spot(k, f5Of())); S.build = { k:f, was:S.office[f] || 0, to:(S.office[f] || 0) + 1, until:dk() + 9 }; const w = () => { const h = H(), O = f5Of(); if (!O) return; h.act = 'home'; h.leg = null; h.x = h.tx = V.x = O.x + 24; h.y = h.ty = GY; V.wander = null; at(11); }, i = setInterval(w, 50); w(); setTimeout(() => clearInterval(i), 40000); }, award(){ at(10); S.fame = Math.max(S.fame, 400); yearAwards(); },
    auc(){ at(10); S.gold = Math.max(S.gold, 20000); const lots = aucLots(H()); S.auc = { lots, i:0, cur:lots[0].base, by:null, log:[], last:{}, bidders:S.rivals.slice(0, 2).map(r => ({ n:r.n, r, mul:rand(1.05, 1.5) })).concat({ n:'神秘買家', mul:rand(1.1, 2) }) }; aucShow(); },
    wish(){ at(10); setTimeout(() => f9Wish('gear'), 1500); }, shop(){ at(6.9); }, lamp(){ at(17.4); }, rain(){ at(11); S.weather = 'rain'; } });
  const care = k => { at(10); lfeStart({ k, at:dk(), hid:H().gen, kind:'horse' }, 0); };
  const f9 = k => { at({ f9bday:19, f9news:10, f9year:7 }[k]); lfeStart({ k, at:dk(), hid:H().gen }, 0); };
  const go = k => { calm(); if (GO[k]) GO[k](); else if (/^o\d/.test(k)) story(+k[1]); else if (/^f9/.test(k)) f9(k); else if (CARE.some(x => x[1] === k)) care(k); else if (/^[dn]\d/.test(k)) post(+k[1], k[0] === 'd' ? 10 : 20); else big(k); renderAll(); };
  let k = null; try { k = localStorage.getItem('pvgo'); localStorage.removeItem('pvgo'); if (!localStorage.getItem('guyongzhe_v1') && !localStorage.getItem('pvseen')) p.hidden = false; localStorage.setItem('pvseen', '1'); } catch (e) {}
  if (k) { const w = setInterval(() => { if (document.getElementById('opCv') || typeof S === 'undefined' || !S || !S.hero || OFFP) return; clearInterval(w); setTimeout(() => { try { if (k !== 'play') go(k); } catch (e) { console.error(e); } }, 500); }, 200); }
  window.pvGo = go;
})();
