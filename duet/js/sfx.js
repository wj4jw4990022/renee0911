// §K總-10 音效　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.91（開發者 12/20「音效先做第一階段」＝開局到第 3 個月會碰到的）：清單 專案資料夾 `音效/勇者經紀人_音效清單.md`
// 聲音都是事先算好的 8-bit 風格檔案（sfx/*.mp3，產生程式 tools/sfx/gen.py；開發者 12/20 要復古 8-bit），遊戲裡只播檔案、不現場合成。
// 接法：這個檔最後載入，把要出聲的地方「包一層」（原本的函式照常跑，跑完才決定要不要響），
//       再加一個每 0.25 秒看一次的小檢查（他升級、問題框出來、鈴鐺數字變多…），變了才響。
// 規則：離線補算、分頁在背景、設定關掉音效時一律不響；要你先點過畫面一下才開始（瀏覽器的規定）。

// ---------- 底：載入、播放 ----------
const SFX_V = (() => { try { const s = document.querySelector('script[src*="js/sfx.js"]'); return (s && (s.src.match(/[?&]v=([^&]+)/) || [])[1]) || '1'; } catch (e) { return '1'; } })();
// 每個聲音的基本音量（0～1），再乘設定裡的大小聲
const SFX_VOL = {
  ui_tap:.35, ui_back:.3, ui_card:.28, ui_menu:.35, ui_no:.45, ui_tut:.5, ui_help:.35, ui_new:.55, ui_bell:.4, ui_ask:.45, ui_pick:.45,
  coin:.45, coins:.5, pay_month:.65, coin_out:.4, coin_low:.5, sign:.45,
  hit_slash:.4, hit_arrow:.4, hit_magic:.4, hit_crit:.55, hurt:.45, miss:.3, poof:.4, elite:.6, ambush:.55, potion:.5, heal:.3, down:.55, lvup:.6,
  pick_mat:.35, chest_drop:.45, chest_open:.55, campfire:.35, camp_raid:.5, torch:.4, arrive:.45,
  anvil:.55, anvil_soft:.45, quench:.5, forge_up:.55, forge_star:.6, snip:.5, brew:.45,
  morning:.3, cheers:.5, knock:.5, train:.35, thunder:.5, rain:.05, talk:.22, boss_start:.6, confess:.5, wedding:.5, scandal:.5, door_slam:.5, jail:.5, farewell:.45, retire:.45, newgen:.5, race:.5, tourney:.5, auction:.5, award:.5, coach:.4, horse:.4, amb_fire:.05, amb_wind:.08, gate_hit:.7, gate_win:.6, gate_open:.5, amb_birds:.12, amb_crickets:.06,   // 雨聲調小（方絢 12/20「下雨天的音效有點吵」→ .1；12/31「下雨的音效小一點」選 .05）
  stamp:.5, depart:.3, go_out:.4, deal:.55, lose:.45, build:.45, built:.55, office_up:.6, poach:.5,
  drama:.4, trust_up:.4, trust_down:.4, letter:.5, alarm:.5,
};
const SFX_LV = [.35, .65, 1];
const SFX_MAP = new Set(['hit_slash', 'hit_arrow', 'hit_magic', 'hit_crit', 'hurt', 'miss', 'poof', 'heal', 'potion', 'pick_mat', 'chest_drop', 'elite', 'ambush', 'campfire', 'camp_raid', 'torch', 'anvil', 'anvil_soft', 'quench', 'depart', 'cheers', 'talk', 'splash', 'sweep', 'snow_hit', 'bark']);   // 設定：小、中、大
let SFX_AC = null, SFX_GAIN = null, SFX_ON = false;
const SFX_BUF = {}, SFX_LOADING = {}, SFX_LAST = {};
const sfxPref = () => typeof pref !== 'undefined' ? pref : { snd:1, sv:1 };
const sfxEnabled = () => { const p = sfxPref(); return p.snd !== 0; };
function sfxLoad(n){ if (SFX_BUF[n] || SFX_LOADING[n] || !SFX_AC) return; SFX_LOADING[n] = 1;
  fetch(`sfx/${n}.mp3?v=${SFX_V}`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((ok, no) => SFX_AC.decodeAudioData(b, ok, no)))
    .then(buf => { if (/^bgm_/.test(n) && BGM_LN && BGM_LN !== n && n !== 'bgm_vil' && n !== 'bgm_z0') return; /* §K-順-3：載好之前已經換到別首：不留（一首約 20MB） */ SFX_BUF[n] = buf; }).catch(() => {}).finally(() => { delete SFX_LOADING[n]; }); }
function sfxUnlock(){ try { if (typeof lstMute === 'function' && lstMute()) return;   // §K-順-8-2：正在測「關聲音」那步，碰到畫面先不打開
  if (!SFX_AC) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; SFX_AC = new AC({ latencyHint:'interactive' }); SFX_GAIN = SFX_AC.createGain(); SFX_GAIN.connect(SFX_AC.destination); sfxVol(); Object.keys(SFX_VOL).forEach(sfxLoad); try { const h = H(); if (sfxPref().mus !== 0) sfxLoad(h && heroMap(h) === 'vil' ? bgmVil() : h ? bgmZone(h) : 'bgm_vil'); } catch (e) {} }
  if (SFX_AC.state === 'suspended') SFX_AC.resume(); SFX_ON = true; } catch (e) {} }
['pointerdown', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, sfxUnlock, { capture:true, passive:true }));
// 12/20（開發者「按下去有點延遲」）：一打開遊戲就先把聲音載好、解碼好（聲音還不會出來，等你第一次點畫面才開），第一下就有聲音
setTimeout(() => { try { if (SFX_AC) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; SFX_AC = new AC({ latencyHint:'interactive' }); SFX_GAIN = SFX_AC.createGain(); SFX_GAIN.connect(SFX_AC.destination); sfxVol(); Object.keys(SFX_VOL).forEach(sfxLoad); if (sfxPref().mus !== 0) { const h = typeof H === 'function' && S ? H() : null; ['bgm_vil', 'bgm_z0', h ? bgmVil() : null, h ? bgmZone(h) : null].filter(Boolean).forEach(sfxLoad); } } catch (e) {} }, 800);   // 音樂關掉的不先載背景音樂（檔案大、手機吃記憶體）
function sfxVol(){ if (SFX_GAIN) SFX_GAIN.gain.value = SFX_LV[sfxPref().sv ?? 1] ?? .65; }
// 現在能不能響：沒關音效、不是離線補算、分頁在前面
const sfxOk = () => SFX_ON && SFX_AC && sfxEnabled() && !(typeof offline !== 'undefined' && offline) && !document.hidden;
// SFX(名字, { v:音量倍數, r:速度（音高）, d:延遲毫秒, gap:同一個聲音最少隔幾毫秒 })
function SFX(n, o = {}){ try {
  if (!sfxOk()) return; const b = SFX_BUF[n]; if (!b) { sfxLoad(n); return; }
  const now = performance.now(), gap = o.gap ?? 45; if (now - (SFX_LAST[n] || 0) < gap) return; SFX_LAST[n] = now + (o.d || 0);
  const dim = !o.near && SFX_MAP.has(n) && typeof sheetT !== 'undefined' && sheetT ? .4 : 1;   // 選單開著：地圖上的聲音小一點（地圖還看得到一部分）
  const s = SFX_AC.createBufferSource(), g = SFX_AC.createGain(); s.buffer = b; s.playbackRate.value = o.r || 1; g.gain.value = (SFX_VOL[n] ?? .5) * (o.v ?? 1) * dim;
  s.connect(g); g.connect(SFX_GAIN); s.fsG = g; s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (e) {} };   // §K-順-3：響完就拆線，不越積越多
  s.start(SFX_AC.currentTime + Math.max(0, (o.d || 0) / 1000));
  return s; } catch (e) {} }
// 講話聲（方絢 12/20 選「講話 A」）：泡泡裡每露出一個字響一聲（map.js bubType），標點不響。每個人固定一個音高（研究報告：動物森友會、Undertale 一聽就知道誰在講）：
// 女生高、男生低、路人中間，勇者再照名字上下差一點；每聲只在這個音高附近小跳一下
const TALK_ST = [0, 1, -1, 2, 0];
function sfxTalk(who, o){ const sex = who && typeof who === 'object' ? who.sex : who; let base = sex === 'f' ? 1.12 : sex === 'm' ? .74 : .92;
  if (who && who.name) { let k = 0; for (const c of who.name) k = (k * 31 + c.codePointAt(0)) % 997; base *= 2 ** ((k % 5 - 2) / 12); }
  SFX('talk', { r:base * 2 ** (TALK_ST[Math.floor(Math.random() * 5)] / 12) * (o && o.r || 1), v:o && o.v || 1, gap:40 }); }   // o：難過低一點、大喊大聲一點（tone.js toneTalk）
const sfxR = (a = .94, b = 1.06) => a + Math.random() * (b - a);   // 一樣的聲音每次音高差一點，比較不機械
// 一直放的聲音（雨）：on＝要不要放
const SFX_LOOP = {};
function sfxLoop(n, on){ try {
  const L = SFX_LOOP[n]; if (on && sfxOk()) { if (L) return; const b = SFX_BUF[n]; if (!b) { sfxLoad(n); return; }
    const s = SFX_AC.createBufferSource(), g = SFX_AC.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.linearRampToValueAtTime(SFX_VOL[n] ?? .3, SFX_AC.currentTime + 1.2);
    s.connect(g); g.connect(SFX_GAIN); s.start(); SFX_LOOP[n] = { s, g }; return; }
  if (!L) return; delete SFX_LOOP[n]; const t = SFX_AC.currentTime; L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + .8); L.s.stop(t + .9); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(SFX_LOOP).forEach(k => sfxLoop(k, false)); });
// 包一層：原本的函式照常跑；after(回傳值, 參數, 跑之前記的東西) 決定要不要響
function sfxWrap(name, after, before){ const f0 = window[name]; if (typeof f0 !== 'function') return;
  window[name] = function(...a){ let pre; try { pre = before ? before(...a) : null; } catch (e) {} const r = f0.apply(this, a); try { after(r, a, pre); } catch (e) {} return r; }; }

// ---------- 介面 §K總-10-1 ----------
// 點按鈕：輕輕「叩」；回上一步、關掉：低一點；按不下去：悶的一聲。等同一下有別的聲音（例如付錢）就不另外響
let SFX_UI = 0, SFX_CLICK = 0;
const sfxUi = (n, o) => { SFX_UI = performance.now(); SFX(n, o); };
// 12/20（開發者「按下按鈕之後才出聲，有點延遲」）：手指一按下去（pointerdown）就響，不等放開；鍵盤按的照舊等 click
const sfxTapAt = (e, now) => { try { const t = e.target; if (!t || !t.closest) return; SFX_CLICK = performance.now();
  const el = t.closest('button, a, [data-b], [onclick], .ckr, .ck, .sli, .sseg, .tab, .mbi, [role="button"]'); if (!el) return;
  if (el.id === 'fgHit') return;   // 打造的「敲！」自己有聲音
  const txt = (el.textContent || '').trim(), lock = el.disabled || el.classList.contains('dis') || el.classList.contains('lock') || el.closest('.lockd, .cklock'),
    back = /^[‹◀✕×]/.test(txt) || !!(el.querySelector && el.querySelector('.arl')) /* 12/28：返回的箭頭換成圖示了 */ || el.id === 'popX' || el.id === 'chX' || /(^|\s)(back|close|x)(\s|$)/.test(el.className || ''),
    help = el.closest('[data-tip], .tipa');
  const n = lock ? 'ui_no' : help ? 'ui_help' : back ? 'ui_back' : /借|預支/.test(txt) ? 'sign' : 'ui_tap', at = SFX_CLICK;
  if (now) { SFX(n, { r:n === 'ui_tap' ? sfxR(.97, 1.03) : 1 }); return; } setTimeout(() => { if (SFX_UI > at) return; SFX(n, { r:n === 'ui_tap' ? sfxR(.97, 1.03) : 1 }); }, 0); } catch (er) {} };
document.addEventListener('click', e => sfxTapAt(e, 0), true);   // 12/20 檢查員：按下去就響會跟開選單、選答案的聲音疊成兩聲、捲清單也會響，改回放開才響（延遲主要是聲音還沒載好，已改成開遊戲就先載）
sfxWrap('openSheet', () => sfxUi('ui_menu'));
// 小卡浮上來、往下一張
sfxWrap('ckFloat', (r, [B, k], fresh) => { if (fresh && performance.now() - SFX_UI > 400) sfxUi('ui_card', { gap:200 }); }, (B, k) => typeof CK !== 'undefined' && CK.seen !== k);   // 剛打開選單那一下已經有翻本子的聲音
// 新功能開放
sfxWrap('featCard', () => sfxUi('ui_new'));
// 他開口問你（問題框出來）
sfxWrap('ask', (r, a, q0) => { if (S && S.q && S.q !== q0) SFX('ui_ask'); }, () => S && S.q);
// 回答他的問題、大事選項
sfxWrap('answer', (r, [i, silent]) => { if (!silent && i >= 0) sfxUi('ui_pick'); });   // 問題時間到自動「沒回答」（-1）不響

// ---------- 錢 §K總-10-2 ----------
// 你按了什麼、錢少了：錢滑出去；錢多了：叮
let SFX_G = null;
function sfxGold(){ if (!S) return; const g = S.gold; if (SFX_G == null) { SFX_G = g; return; } const d = g - SFX_G; SFX_G = g; if (typeof CX_ON !== 'undefined' && CX_ON || typeof AW_ON !== 'undefined' && AW_ON /* §名-3：還沒揭曉不先響獎金 */ || typeof AUC_W !== 'undefined' && AUC_W /* §E4：槌子敲完才響 */) return;   /* §E2-3-1：箱子還沒打開不先響金幣聲 */
  if (!d || performance.now() - SFX_CLICK > 900 || performance.now() - SFX_UI < 250) return;
  if (d < 0) sfxUi('coin_out'); else sfxUi(d >= 300 ? 'coins' : 'coin'); }
// 月結卡、錢不夠的說明
sfxWrap('openPop', (r, [html, t]) => { t = String(t || '');
  if (/^月結/.test(t)) { sfxUi('pay_month', { d:150 }); try { if (payS().owe > 0) SFX('coin_low', { d:1300 }); } catch (e) {} }
  else if (/錢不夠/.test(t)) sfxUi('coin_low');
  else if (/^接下來會碰到的事/.test(t)) sfxUi('ui_tut');
  else if (/^年終・/.test(t)) { SFX('pay_month', { d:150 }); SFX('coins', { d:1100 }); SFX('forge_star', { v:.7, d:1900 }); } });   // 錢-8 年終：年終卡真的跳出來那一刻（月結那聲的加長版，最後多一聲漂亮的收尾）
// 委託做完：報酬進事務所，錢越多叮噹越多聲
sfxWrap('resolveMission', (r, a, g0) => { if (!S || offline) return; const d = typeof RES !== 'undefined' && RES && !RES.mini && performance.now() - RES.t < 500 ? RES.gold : S.gold - g0; /* 只算報酬，不算補算小怪掉的錢（§F4-錢） */ SFX_G = S.gold; if (d <= 0) return;
  const n = d >= 800 ? 4 : d >= 300 ? 3 : 2; SFX('coins', { d:200 }); for (let i = 1; i < n; i++) SFX('coin', { d:200 + i * 160, r:sfxR(), gap:0 }); }, () => S && S.gold);
// 他自己買東西（頭上浮出金幣 -幾）
sfxWrap('buyFx', (r, [items]) => { const h = H(); if (h && !heroHidden(h) && (items || []).some(x => x && x.ic === '金幣' && x.bad)) SFX('coin', { v:.5, d:300, r:.9 }); });   // 他自己掏錢才響（事務所出的不響）

// ---------- 戰鬥 §K總-10-3：照畫面上數字跳出來的那一刻響 ----------
const sfxHitN = h => h.cls === 'archer' ? 'hit_arrow' : h.cls === 'mage' ? 'hit_magic' : 'hit_slash';
sfxWrap('drawHuntFx', (r, [now]) => { const h = H(), fx = typeof HFX !== 'undefined' && HFX;
  if (!fx || !fx.hits || !(h.act === 'hunt' || (h.act === 'mission' && fx.mis)) || heroHidden(h) || heroMap(h) === 'vil') return;
  const age = now - fx.t, tm = fxTm(fx), tEnd = fx.tEnd || 120, fast = (S.speed || 1) >= 3 && !defLive() && !gateLive() /* §D6-3 */;
  if (!fx._sx) { fx._sx = { h:0, t:0, k:{}, x:0, hl:0 }; if (age > 500) { fx._sx.h = tm.filter(t => t < age).length; fx._sx.t = 99; fx._sx.x = 1; fx._sx.hl = 1; fx.seg && fx.seg.forEach((g, i) => fx._sx.k[i] = 1); } }
  const X = fx._sx; if (X.lt && now - X.lt > 400) { X.h = tm.filter(t => t <= age).length; X.t = 99; X.x = 1; X.hl = 1; (fx.seg || []).forEach((g, i) => X.k[i] = 1); } X.lt = now;   // 太久沒畫（被整頁蓋住、切到別的分頁）：回來不補響
  while (X.h < fx.hits.length && age >= tm[X.h]) { const x = fx.hits[X.h++]; if (fast) continue;
    if (x.miss) SFX('miss', { r:sfxR(), gap:30 }); else if (x.thk) SFX('ui_pick', { r:.6, v:.8, gap:30 }); /* 厚皮擋住：悶悶一聲 */ else if (x.crit) SFX('hit_crit', { r:sfxR(), gap:30 }); else SFX(sfxHitN(h), { r:sfxR(), v:x.cp ? .6 : x.aoe ? .7 : 1, gap:30 }); }
  (fx.seg || []).forEach((g, si) => { if (!g.dead || X.k[si]) return; const nx = fx.seg[si + 1], li = (nx ? nx.from : fx.hits.length) - 1; if (age >= (tm[li] ?? 120) + 70) { X.k[si] = 1; SFX('poof', { r:sfxR(.9, 1.1), gap:fast ? 250 : 40 }); } });
  if (!X.x && fx.kill > (fx.seg || []).filter(g => g.dead).length && age >= tEnd + 90) { X.x = 1; SFX('poof', { r:sfxR(.9, 1.1), v:.8, gap:fast ? 250 : 40 }); }
  const took = fx.took || [], tk = typeof fxTook === 'function' ? fxTook(fx) : tEnd + 430;
  while (X.t < took.length && age >= tk + X.t * HIT_GAP) { const x = took[X.t++]; if (fast) continue;
    if (x.eva) SFX('miss', { r:1.1, gap:30 }); else if (x.blk) SFX('ui_pick', { r:.8, gap:30 }); else if (!x.imm) SFX('hurt', { r:sfxR(), v:x.crit ? 1.3 : 1, gap:30 }); }
  if (!X.hl && fx.heal > 0 && age >= tEnd + 200) { X.hl = 1; if (!fast) SFX('heal', { v:.7 }); } });
// 喝藥水（血量、魔力：跟著 +數字；體力：喝下去那一刻）
sfxWrap('potNum', (r, [k, v]) => { if (!(v > 0)) return; const h = H(); if (!h || heroHidden(h) || heroMap(h) === 'vil') return; SFX('potion', { d:k === 'hp' ? 250 : 0, gap:300 }); });
sfxWrap('staDrink', r => { const h = H(); if (r && h && !heroHidden(h) && heroMap(h) !== 'vil') SFX('potion', { gap:300 }); });
// 遊蕩精英碰到、偷襲衝出來、差點沒命
sfxWrap('eliteMeet', () => SFX('elite'));
sfxWrap('ambStep', (r, a, n0) => { const n1 = typeof mons !== 'undefined' ? mons.filter(m => m.amb && m.amb.ph === 'run').length : 0; if (n1 > n0) SFX('ambush'); }, () => typeof mons !== 'undefined' ? mons.filter(m => m.amb && m.amb.ph === 'run').length : 0);
sfxWrap('nearDeath', () => SFX('down'));

// ---------- 野外 §K總-10-4 ----------
// 素材、藥水掉出來被撿起來（跟著浮出來的圖示）
sfxWrap('matFx', (r, [k, pos]) => { if (!pos) return; const h = H(); if (!h || heroHidden(h) || heroMap(h) === 'vil') return; const n = typeof MATFX !== 'undefined' && MATFX.length ? MATFX[MATFX.length - 1] : null, d = n ? Math.max(0, n.t0 - performance.now()) : 450;
  SFX(k === 'pot' ? 'potion' : 'pick_mat', { d, v:k === 'pot' ? .5 : 1, r:sfxR(), gap:60 }); });
sfxWrap('chestOpen', (r, [h, c]) => { if (!h || heroHidden(h) || heroMap(h) === 'vil') return; SFX(c && c.mimic ? 'ambush' : 'chest_drop'); });   // 他走過去撿起寶箱；寶箱怪跳出來
sfxWrap('chestPlay', () => { const st = document.querySelector('#mBox .cxs'); if (!st || st.classList.contains('cx2')) return;   /* 新的演出自己照時間放（chestfx.js） */ if (st.classList.contains('cxf')) SFX('ui_no', { d:900 }); else SFX('chest_open', { d:40 }); });
sfxWrap('campStart', () => SFX('campfire', { d:300 }));
sfxWrap('mcPitch', () => SFX('campfire', { d:300 }));
sfxWrap('campRaid', (r, a, R0) => { if (typeof RAID !== 'undefined' && RAID && RAID !== R0) SFX('camp_raid'); }, () => typeof RAID !== 'undefined' && RAID);   // 擲到才算被摸
sfxWrap('dlvDone', (r, [h, d]) => { if (d && !d.cut) SFX('arrive'); });   // 他倒下、住院時收掉的不響

// ---------- 鐵匠、打造、做藥水 §K總-10-5 ----------
// 打造：你按「敲！」，鎚子落下那一刻照結果響（沒變：悶一點；成功：鏘；大成功：鏘＋亮光），全部敲完淬火一聲
document.addEventListener('click', e => { try { const b = e.target && e.target.closest && e.target.closest('#fgHit'); if (!b || b.disabled) return;
  setTimeout(() => { const ms = [...document.querySelectorAll('#mBox .fgm span')], done = ms.filter(s => /\bf[012]\b/.test(s.className)), last = done[done.length - 1]; if (!last) return;
    const v = +(last.className.match(/\bf([012])\b/) || [])[1]; SFX(v === 2 ? 'forge_up' : 'anvil', { r:v === 0 ? .85 : sfxR(.97, 1.03), v:v === 0 ? .7 : 1, gap:0 });
    if (document.querySelector('#mBox .fgs.g8more')) return;   /* §E3-9：深淵還有第四下，先不淬火 */ if (done.length === 4) SFX('forge_star', { gap:0 });
    if (done.length === ms.length) SFX('quench', { d:450 }); }, 200); } catch (er) {} }, true);
// 強化、跳階、貼卷軸、做藥水的動畫：在原本的步驟裡加聲音（點一下跳到結果時不響）
sfxWrap('cfxRun', () => {}, (steps) => { try { const st = document.querySelector('#mBox .cfx'); if (!st || !Array.isArray(steps)) return;
  const add = (ms, n, o) => steps.push([ms, skip => { if (!skip) SFX(n, Object.assign({ gap:0 }, o)); }]);
  if (st.classList.contains('cfp')) { add(380, 'brew'); add(1850, 'potion'); add(2900, 'pick_mat'); return; }
  if (st.classList.contains('cfu')) { const jp = st.classList.contains('cfjp'), T = jp ? 1.5 : 1, ok = st.classList.contains('cfok'), coins = st.querySelectorAll('.cfc').length;
    for (let i = 0; i < coins; i++) add(Math.round(250 + i * 180), 'coin', { r:sfxR() });
    if (jp) add(Math.round(450 * T), 'pick_mat');
    add(Math.round(1000 * T), 'anvil_soft', { v:.7 }); add(Math.round(2100 * T), ok ? (jp ? 'forge_star' : 'forge_up') : 'ui_no'); } } catch (e) {} });
// 送去加工：老葛敲一下、裁縫店剪一下
sfxWrap('procSend', (r, [k]) => { if (r === false) return; SFX(String(k)[0] === 'p' ? 'anvil_soft' : 'snip'); });

// ---------- 事務所、業務 §K總-10-6 ----------
sfxWrap('bizGo', (r, [k], o0) => { if (S && S.agOut && S.agOut !== o0) { SFX('go_out'); } }, () => S && S.agOut);   // 村子-4 驛馬車：在下面每 0.25 秒看他真的坐上馬車那一刻響
sfxWrap('bizReturn', (r, a, o) => { if (o && o.k !== 'class') SFX(o.vz && o.vz.r < 0 ? 'ui_no' : 'deal', { d:300 }); else if (o) SFX('arrive'); }, () => S && S.agOut);
sfxWrap('bizRival', (r, [i], e0) => { if (e0 && (S.bizBack || [])[i] !== e0) SFX('lose'); }, i => (S.bizBack || [])[i]);
sfxWrap('facBuild', (r, a, b0) => { if (S && S.build && !b0) SFX('build'); }, () => S && S.build);
sfxWrap('poachPop', () => SFX('poach'));

// ---------- 人生、事件 §K總-10-7 ----------
sfxWrap('bigOpen', (r, a, d0) => { if (typeof DR !== 'undefined' && DR && DR !== d0) SFX('drama'); }, () => typeof DR !== 'undefined' && DR);
sfxWrap('mailOpen', (r, [i]) => { const m = S && S.msgs && S.msgs[i]; if (m && (m.home || m.to)) SFX('letter'); });   // m.to：孩子寄回家的信（音效清單 事件-5，跟他的信同一聲）
// ---------- 補齊（方絢 12/20「檢查每一個音效是否都做進遊戲」）----------
// 戰鬥-13、14 打倒守門：最後一下重擊 → 白閃安靜半拍 → 小號角；王都城門拉開時「開門了」、拔打叉的牌子、柵欄倒下、看到新的地方各一聲（gwin.js 的時間軸：p＝最後一下之後幾秒；點一下跳過就不響）
sfxWrap('gwStart', () => { const G = typeof GWIN !== 'undefined' && GWIN; if (!G) return; const at = (p, n, o) => setTimeout(() => { if (GWIN === G) SFX(n, o); }, Math.max(0, G.tk + p * 1000 - performance.now()));
  at(0, 'gate_hit'); at(.5, 'gate_win'); if (gwCap()) at(GW_CAP + 1.1, 'gate_open'); if (gwTm().off) { at(gwTm().off, 'chop'); [.5, .7, .9].forEach(t => at(gwTm().off + t + (gwCap() ? GW_LT : 0), 'nail')); } at(gwTm().ttl, 'arrive');   /* §K0-3：王都的城門 */ });
// 戰鬥-16 轉職：升級的加長版；事件-7 闖村打贏：小號角
// 事件那行的標籤 → 聲音（人生大事、魔王、武鬥大會、馬、捐款；離線補算時 SFX 自己會擋掉）
// 標籤只放「每一個用法都是同一件事」的（檢查員 12/20：求婚、記者、退休、捐款、噩耗這幾個標籤好事壞事提醒共用，改接在畫面真的演出那一刻）
const SFX_TAG = { 守住了:'gate_win', 狗仔:'scandal', 輿論:'scandal', 證據曝光:'scandal', 罷工:'door_slam', 出走:'door_slam', 不告而別:'door_slam',
  魔王攻村:'boss_start', 魔王復活:'boss_start', 魔王再臨:'boss_start', 買馬:'horse', 送馬:'horse', 賣馬:'horse', 你的馬:'horse' };
sfxWrap('addMsg', (r, [kind, text, tag]) => { if (tag === '轉職') SFX('forge_star', { v:.8, d:500 });   /* 升級那聲每 0.25 秒看狀態時會響 */
  else if (tag === '武鬥大會') { if (kind === 'good') SFX('tourney', { gap:1500 }); }   // 活動-2：拿下冠軍、亞軍、四強才響（提醒、棄權、淘汰不響）
  else if (tag === '鐵匠鋪') { if (/^你捐了/.test(String(text || ''))) SFX('anvil', { gap:1500 }); }   // 鐵匠-8 捐錢給鐵匠鋪：新鐵砧鏘一聲
  else if (SFX_TAG[tag] && !(typeof F4_HUSH !== 'undefined' && F4_HUSH) /* 魔王復活、攻進村子：演的時候響過了 */) SFX(SFX_TAG[tag], { gap:1500 }); });
// 人生大事：照村子裡真的演那一段的開頭響（lifev.js；告白、求婚答應了、教堂婚禮、墓園道別、事務所前退休道別）
sfxWrap('lfeStart', (r, [it]) => { if (!it || typeof LFE === 'undefined' || !LFE) return; const n = { confess:'', propose:it.yes ? 'confess' : '', wed:'wedding', grave:'farewell', retire:'retire', sever:'farewell', rvup:'boss_start', rvin:'boss_start' }[it.k]; if (n) SFX(n, { d:it.k === 'rvup' ? 2000 : 300 });
  if (it.k === 'confess' && it.yes) { const L = LFE, t = setInterval(() => { if (LFE !== L) clearInterval(t); else if (L.c >= 8600) { clearInterval(t); SFX('confess'); } }, 100); } });   // v23.14：對方答應的那一刻才響，不會一開頭就聽出結果
sfxWrap('nextGen', () => SFX('newgen'));   // 事件-15 換下一代：鑿石頭兩下，再一聲新開始
sfxWrap('raceRun', () => SFX('race'));   // 活動-1 賽馬
sfxWrap('aucShow', () => SFX('auction', { gap:60000 })); sfxWrap('aucWin', (r, a, g0) => { if (S && S.gold < g0) SFX('auction', { d:1250 }); }, () => S && S.gold);   // 活動-3 拍賣會：開場響一次、你真的標到才落槌（錢不夠得標無效不響）
sfxWrap('awardShow', () => SFX('award'));   // 活動-4 年度大賞：頒獎畫面真的出來才響
// 村子-8 早起練功：照畫面上每揮一下劍響一聲（daily.js 早起練功那段：1.2～5.8 秒、每 0.65 秒揮一次）
try { const D = DLYD.dawnRun, p0 = D.pose; D.pose = function(T, p, now){ const r = p0.apply(this, arguments); try { if (p >= 1200 && p < 5750) { const k = Math.floor((p - 1200) / 650); if (k !== T._sfx) { T._sfx = k; SFX('train', { r:sfxR() }); } } } catch (e) {} return r; }; } catch (e) {}
// 信任變了（他頭上飄愛心、碎心那種）：一次變 2 以上才響，3 秒內只響一次
sfxWrap('adj', (r, [k, v]) => { if (k !== 'trust' || !(Math.abs(v) >= 2) || typeof AW_H !== 'undefined' && AW_H /* §名-3：還沒揭曉不先響 */) return; SFX(v > 0 ? 'trust_up' : 'trust_down', { gap:3000, d:200 }); });
// 半夜魔物闖村：警鐘
{ const e = typeof TEV !== 'undefined' && TEV.find(x => x.k === 'nightRaid'); if (e && typeof e.fire === 'function') { const f0 = e.fire; e.fire = function(){ const r = f0.apply(this, arguments); try { SFX('alarm'); } catch (er) {} return r; }; } }
// 雨：下雨、雷陣雨時一直放；雷陣雨閃電那一下打雷
let SFX_FL = 0, SFX_WX = 0;
sfxWrap('drawWeather', (r, [now]) => { SFX_WX = performance.now(); const dr = typeof dlyRainOn === 'function' && dlyRainOn();
  if (dr) {   // 只有午後雷陣雨畫面會閃電
    const t = performance.now(), auto = (Math.floor(t / 7000) % 2 === 0) && (t % 7000) < 120, fl = auto || (typeof DLY_FL !== 'undefined' && t - DLY_FL < 140);
    if (fl && t - SFX_FL > 3000) { SFX_FL = t; SFX('thunder', { r:sfxR(.9, 1.05) }); } } });

// ---------- 每 0.25 秒看一次：狀態變了才響 ----------
// 剛打開、離線補算完、切回分頁：先記住現在的樣子，不響（不然會一次響一堆）
let SFX_W = null;
sfxWrap('catchUp', () => { SFX_W = null; SFX_G = null; });
document.addEventListener('visibilitychange', () => { SFX_W = null; SFX_G = null; });
const SFX_TUT = new Set();
function sfxSnap(){ const h = H(), T = S.tut || {};
  return { lv:h ? h.lv : 0, bq:S.bq && h && !heroHidden(h) && !(typeof bqCover === 'function' && bqCover()) ? (S.bq.wk || 1) + '' + (S.bq.slot || '') : 0,
    bell:+(($('bellN') && $('bellN').textContent.trim()) || 0) || 0, rank:typeof rankOf === 'function' ? rankOf() : 0,
    tut:(typeof tutCur !== 'undefined' && tutCur && $('tutB') && !$('tutB').hidden ? tutCur.n : '') + '|' + (T.line && T.line !== 'wait' ? T.line : ''),
    act:h ? h.act : '', bar:!!h && h.act === 'drink' && heroHidden(h),
    q0:(S.queue || []).length, build:S.build ? 1 : 0, ot:typeof otDays === 'function' && otDays(h) ? 1 : 0, hr:typeof hourOf === 'function' ? Math.floor(hourOf()) % 24 : 0,
    cch:typeof agPos === 'function' && S.agOut && S.agOut.m !== 'horse' && (agPos() || {}).w === 'coach' ? 1 : 0 }; }
setInterval(() => { try {
  if (!S || !H()) { ['amb_birds', 'amb_crickets', 'amb_fire', 'amb_wind', 'rain'].forEach(n => sfxLoop(n, false)); return; } if (typeof offline !== 'undefined' && offline) { SFX_W = null; return; }
  const n = sfxSnap(), o = SFX_W; SFX_W = n; sfxGold(); if (!o) return;
  if (n.lv > o.lv && !turnLvHold() && !(typeof DGN !== 'undefined' && DGN.on === 'run')) SFX('lvup');
  if (n.bq && n.bq !== o.bq && !SFX_TUT.has('bq' + n.bq)) { SFX_TUT.add('bq' + n.bq); SFX('ui_ask', { v:.6, r:1.12 }); try { const h = H(); if (heroMap(h) === 'vil' && !V.inside && (V.t || 0) === (VT.office || 0) && Math.abs(V.x - VD.office) < 24) SFX('knock', { d:200 }); } catch (e) {} }   // 村子-7：他走到事務所門口冒泡泡，先敲兩下門   // 他頭上冒「？」泡泡（看得到時才響、同一個只響一次）
  if (n.bell > o.bell) SFX('ui_bell', { gap:4000 });
  if (n.rank > o.rank && !(S.f5P || []).some(x => x.k === 'rank')) SFX('office_up', { d:300 });   // 要掛招牌的：掛好那一刻才響（feelsnd.js）
  if (n.tut !== o.tut && n.tut !== '|' && !SFX_TUT.has(n.tut)) { SFX_TUT.add(n.tut); SFX('ui_tut', { gap:600 }); }   // 同一步被小卡蓋住再出來不重響
  if (n.q0 > o.q0 && performance.now() - SFX_CLICK < 900) SFX('stamp');   // 你接下委託、排進排程
  if (o.build && !n.build && !(S.f5P || []).some(x => x.k === 'built')) SFX('built');   // 揭幕那一刻才響
  if (n.bar && !o.bar) SFX('cheers', { v:.8 });   // 他走進酒館
  if (n.act !== o.act && (n.act === 'hunt' || n.act === 'mission') && !['hunt', 'mission', 'camp'].includes(o.act)) SFX('depart');
  if (n.ot && !o.ot) SFX('torch');
  if (n.cch && !o.cch) SFX('coach');   // 村子-4 驛馬車：經紀人走到村口真的坐上馬車那一刻
  if (n.hr === 6 && o.hr !== 6) SFX('morning');   // 早上 6 點、新的一週（遊戲時鐘是 6～30，跨日 29 點跳回 6 點）
  { const h = H(), w = S.weather, on = (typeof dlyRainOn === 'function' && dlyRainOn()) || w === 'rain' || w === 'storm'; sfxLoop('rain', on && performance.now() - SFX_WX < 600 && !!h);
    // 村子的環境聲（研究報告）：白天晴天鳥叫、晚上沒下雨蟲鳴；他在村子、地圖有在畫才放
    const vil = !!h && performance.now() - SFX_WX < 600 && heroMap(h) === 'vil', night = bgmNight();
    sfxLoop('amb_birds', vil && !on && w !== 'snow' && !night && hourOf() < 18); sfxLoop('amb_crickets', vil && !on && w !== 'snow' && night);
    sfxLoop('amb_fire', vil && !night && hourOf() >= 7 && hourOf() < 19);   // 鐵匠-5 爐火：白天在村子很小聲
    sfxLoop('amb_wind', !!h && performance.now() - SFX_WX < 600 && heroMap(h) !== 'vil'); }   // 環境-1 野外的風   // 雨：地圖有在畫才放（整頁蓋住就不畫地圖）
} catch (e) {} }, 250);

// ---------- 背景音樂 §K總-10-8（v22.91，開發者 12/20「有背景音樂嗎」→「可以」）----------
// 真樂器音色（方絢 12/20「不要 8bit 了」；村子和雪山 tools/sfx/music.py，野外其他六區用外掛 animation-studio 的樂器 tools/sfx/zones_plugin.js）。
// 村子照天氣和白天晚上換、野外照地區換（bgmVil、bgmZone），換的時候 1.5 秒淡進淡出。
// 選單開著小一點、大事對話時更小；設定「音樂」可以關。mp3 開頭會多一小段空白，載入後找第一個有聲音的點當循環起點，才接得順
// 每首一輪幾秒（16 小節 × 4 拍 × 60 ÷ 每分鐘拍數；tools/sfx/music.py）
const BGM_LEN = { bgm_vil:64 * 60 / 76, bgm_rain:64 * 60 / 66, bgm_storm:64 * 60 / 80, bgm_snow:64, bgm_night:64 * 60 / 54,
  bgm_z0:64 * 60 / 96, bgm_z1:64 * 60 / 84, bgm_z2:64 * 60 / 92, bgm_z3:64 * 60 / 72, bgm_z4:64 * 60 / 88, bgm_z5:64 * 60 / 66, bgm_z6:64 * 60 / 70, bgm_cap:64 * 60 / 100 }, BGM_VOL = .3;
// 放完一輪先停一下（研究報告：星露谷物語，比較不會聽膩）：村子晴天那首放完停 20 秒，這段只剩鳥叫（amb_birds）
const BGM_REST = { bgm_vil:20 }; let BGM_R = null, BGM_LN = null, BGM_TH = false;   // BGM_R：{ n, until }；BGM_LN：上一次想放的那首
// 換曲後把舊的那首從記憶體放掉（一首解開約 20MB，12 首都留著手機會吃緊；檢查員 12/20）。正在淡出的那首自己還拿著，不會斷；常用的兩首留著
function bgmFree(n){ if (n === 'bgm_vil' || n === 'bgm_z0') return; setTimeout(() => { if (BGM_LN !== n && (!BGM || BGM.n !== n)) delete SFX_BUF[n]; }, 2000); }
let BGM = null;   // { n, s, g }
function bgmWant(){ try { const p = sfxPref(); if (p.mus === 0 || !SFX_ON || !SFX_AC || (typeof offline !== 'undefined' && offline) || document.hidden || !S) return null;   // 音效關掉、音樂開著也照放
  const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act) || document.querySelector('#dying.on') /* 倒下的整頁：安靜（方絢 12/23） */) return null;   // 12/20（開發者「沒有背景音樂」）：這行原本被寫進上一行的註解裡，h 沒有定義，音樂一直沒放
  if (h.act === 'bed' && !h.hw && bgmLookX() == null) return 'bgm_night'; if (bgmCap(h)) return 'bgm_cap'; if (h.act === 'bed' && !h.hw) return 'bgm_night';   // 躺著養傷：放慢的豎琴那首（方絢 12/23）
  return heroMap(h) === 'vil' || (inCapX(h.x) && bgmLookX() != null) /* 他在王都、鏡頭在看村子裡的你 */ ? bgmVil() : bgmZone(h); } catch (e) { return null; } }
// 人在王都（他在王都，或鏡頭正跟著你在王都）放王都那首（方絢 12/23 選「王都另外做一首新的」；tools/sfx/zones_plugin.js cap）；趕路、坐馬車照走到哪一區放
const inCapX = x => CAP.x1 > CAP.x0 && x >= CAP.x0 && x <= CAP.x1;
const bgmLookX = () => { if (V.look && V.look.cap) return V.look.b.x; /* 小地圖點王都某一棟 */ if (!(V.look && V.look.me)) return null; const P = !V.look.cb && S.agOut && typeof agPos === 'function' ? agPos() : null; return P ? P.w === 'coach' ? null : P.x : V.look.b ? V.look.b.x : null; };   // 鏡頭跟著你、或王都的演出：看鏡頭在哪
function bgmCap(h){ if (typeof ROADV !== 'undefined' && ROADV) return false; const x = bgmLookX(); return x != null ? inCapX(x) : !S.road && heroMap(h) !== 'vil' && inCapX(h.x); }
// 野外照地區換曲（方絢 12/20「不要戰鬥，換成草原、森林…依地區製作」）：打怪看他在哪一區、紮營看營地、委託看委託的區，都不是就放草原那首
function bgmZone(h){ const z = h.act === 'hunt' ? h.zone : h.act === 'camp' ? h.campZ : h.act === 'mission' && h.mission ? h.mission.z : -1; return 'bgm_z' + (z >= 0 && z < 7 ? z : 0); }
// 村子照天氣換曲（方絢 12/20「背景音樂依照天氣狀況變換」）：下雨（午後雷陣雨也算）、颱風、下雪各一首，其他放晴天那首；換天氣跟換地方一樣淡出淡入
function bgmVil(){ const w = S && S.weather; return (typeof dlyRainOn === 'function' && dlyRainOn()) || w === 'rain' ? 'bgm_rain' : w === 'storm' ? 'bgm_storm' : w === 'snow' ? 'bgm_snow' : bgmNight() ? 'bgm_night' : 'bgm_vil'; }
// 晚上（20 點到隔天 6 點）放慢版、只剩豎琴，背景蟲鳴（研究報告：晚上安靜一點）
const bgmNight = () => typeof hourOf === 'function' && hourOf() >= 20;
function bgmLevel(){ return BGM_VOL * (typeof DR !== 'undefined' && DR ? .35 : typeof sheetT !== 'undefined' && sheetT ? .6 : 1); }
function bgmStop(t = .8){ const B = BGM; BGM = null; if (!B) return; try { const c = SFX_AC.currentTime; B.g.gain.cancelScheduledValues(c); B.g.gain.setValueAtTime(B.g.gain.value, c); B.g.gain.linearRampToValueAtTime(0, c + t); B.s.stop(c + t + .05); } catch (e) {} }
function bgmTick(){ try { const n = bgmWant();
  if (!n) { if (BGM) bgmStop(); return; }
  const ln = BGM_LN; BGM_LN = n; if (ln && ln !== n) { bgmFree(ln); BGM_TH = n === 'bgm_storm'; }   // 換成颱風那首：記著，真的開始放時先打一聲遠雷
  if (BGM_R && (BGM_R.n !== n || SFX_AC.currentTime > BGM_R.until)) BGM_R = null; if (BGM_R) return;   // 停一下的那段：不放
  if (BGM && BGM.n === n && BGM_REST[n] && sfxPref().snd !== 0 && SFX_AC.currentTime > BGM.t0 + BGM_LEN[n] - 1) { bgmStop(1); BGM_R = { n, until:SFX_AC.currentTime + BGM_REST[n] }; return; }   // 放完一輪
  if (BGM && BGM.n === n) { const c = SFX_AC.currentTime, L = bgmLevel(); if (Math.abs(BGM.lv - L) > .01) { BGM.lv = L; BGM.g.gain.cancelScheduledValues(c); BGM.g.gain.setValueAtTime(BGM.g.gain.value, c); BGM.g.gain.linearRampToValueAtTime(L, c + .5); } return; }
  const b = SFX_BUF[n]; if (!b) { sfxLoad(n); return; }
  if (BGM_TH && n === 'bgm_storm') SFX('thunder', { v:.7, gap:8000 }); BGM_TH = false;   // 從別首（或停一下的空檔）換過來都打；跟閃電的雷 8 秒內只響一次   // 換成颱風那首時先一聲遠雷（研究報告：Against the Storm），用耳朵就知道天氣變了
  bgmStop(1.5);
  if (b._ls == null) { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .01) i++; b._ls = i / b.sampleRate; }
  const s = SFX_AC.createBufferSource(), g = SFX_AC.createGain(), L = bgmLevel(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = Math.min(b.duration, b._ls + (BGM_LEN[n] || b.duration));
  g.gain.value = 0; g.gain.linearRampToValueAtTime(L, SFX_AC.currentTime + 1.5); s.connect(g); g.connect(SFX_GAIN); s.start(0, b._ls); BGM = { n, s, g, lv:L, t0:SFX_AC.currentTime }; } catch (e) {} }
setInterval(bgmTick, 500);
document.addEventListener('visibilitychange', () => { if (document.hidden) bgmStop(.2); });
