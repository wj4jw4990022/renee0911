// 試玩版（給 Duet）專用，正式版沒有這個檔。由 tools/duet/build.py 放進 duet/js/，最先載入。
//   ①存檔分開：試玩版和正式版在同一個網域，瀏覽器的存檔是共用的；試玩版的程式一律改用 DUETLS，每個名字前面加「dunfix_」，碰不到正式版的存檔。
//   ②從指定進度開始：網址加 ?start=new（全新開始）或 ?start=檔名（讀 start/檔名.json）；換之前先留一份真的在玩的（duetKeep）；只清試玩版自己的存檔，讀完把網址的 ?start 拿掉，重新整理會接著玩。
const DUETLS = (() => {
  // SE：這個畫面讀的是哪一局。別的分頁跳了關、換回進度，這個畫面就不准再存（會蓋掉新的），改成重新整理
  const P = 'dunfix_', L = window.localStorage; let SE = L.getItem('dunfixsess'), OUT = 0;
  const own = () => { const r = []; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k.startsWith(P)) r.push(k.slice(P.length)); } return r; };
  const api = { getItem:k => L.getItem(P + k), setItem:(k, v) => { if (L.getItem('dunfixsess') !== SE) { if (!OUT) { OUT = 1; location.reload(); } return; } L.setItem(P + k, v); }, renew:() => { SE = L.getItem('dunfixsess'); }, removeItem:k => L.removeItem(P + k), clear:() => own().forEach(k => L.removeItem(P + k)), key:i => { const k = own()[i]; return k === undefined ? null : k; } };
  return new Proxy(api, { get:(t, k) => k === 'length' ? own().length : k in t ? t[k] : undefined, ownKeys:() => own(), set:() => false,
    getOwnPropertyDescriptor:(t, k) => { const v = typeof k === 'string' ? L.getItem(P + k) : null; return v === null ? undefined : { value:v, enumerable:true, configurable:true, writable:true }; } });
})();
//   ③「在乎你陪他多久」照現實時間算：讀進來時把時間對到現在（存檔裡的 _duet 寫是哪一種；補法照 存檔快照/duet試玩/陪他多久_存檔說明.md）
function duetFix(o){ const k = o._duet; delete o._duet; 
  const now = Date.now(), M = 60000, day = Math.floor((now - new Date(now).getTimezoneOffset() * M - 5 * 3600000) / 864e5), who = { g:o.gen || 1, hn:o.hero.name };
  const sit = ms => { o.cpy = { ...who, opens:3, hist:[], last:now, day, nd:day, nk:day, n:0, askOn:0, askD:day, sit:{ t0:now - ms, ms, first:1 } }; };
  if (!k || !k.startsWith('stay')) { sit(0); return ''; }   // 別的進度：今天當成問過「可以待多久」了，不搶在要看的那件前面
  if (k === 'stayA') { o.cpy = { ...who, opens:1, hist:[] }; (o.tav = o.tav || { tut:{}, pl:[] }).aw = o.day * 4 + (o.wk || 0); o.lz = { day:o.day * 4 + (o.wk || 0), k:'walk', asked:1, own:1, t0:17 }; }   // aw：這週當成酒館問過了、今晚去散步也問過了，不然會先問那兩件，「？」讓開
  if (k === 'stayB') { sit(119.5 * M); o.cpy.sit.hr = 1; }   // 滿 1 小時那句當成說過了，不然它先說、勸休息要再等 20 分鐘
  if (k === 'stayC') sit(9.5 * M);
  if (k === 'stayD') { sit(5 * M); o.cpy.sit.ans = 0; o.cpy.sit.due = 5.5 * M; }
  if (k === 'stayE') { const y = now - 20 * 60 * M; sit(8 * M); Object.assign(o.cpy, { last:y, day:day - 1, nd:day - 1, nk:day - 1, askD:day - 1 }); o.cpy.sit.t0 = y - 8 * M; o.lastSave = o.maxSeen = y; }
  return k; }
// 「很晚了」只有現實晚上 11 點到早上 5 點才說：從 stay-c 開始的那一局，頭 6 小時當成晚上 11 點，白天也試得到（build.py 把 stay.js 看鐘點那行接到這裡）
const duetHr = t => Date.now() < +DUETLS.getItem('night') ? 23 : new Date(t).getHours();
// 換進度之前先留一份（跳關頁和直接開 ?start= 都走這裡）：最多留 3 份，放在 dunfixkeep，跳關頁可以換回來。
//   dunfixrun：現在這局是什麼——test＝跳過去的測試局（不留）、其他＝真的在玩的（它的編號；換回來再玩、再跳，換掉同一份，不會多一份）
const duetKeep = () => { const L = window.localStorage, run = L.getItem('dunfixrun'), v = L.getItem('dunfix_guyongzhe_v1'); if (!v || run === 'test') return true;
  try { const o = JSON.parse(v); if (!o.hero || (!o.day && !o.wk)) return true; } catch (e) { return true; }   // 剛開始第一週的不用留
  const all = {}; let n = 0; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k.startsWith('dunfix_')) all[k] = L.getItem(k); else if (k !== 'dunfixkeep') n += k.length + L.getItem(k).length; }
  let old = []; try { old = JSON.parse(L.getItem('dunfixkeep')) || []; } catch (e) {} const id = run || 'r' + Date.now(), a = [{ id, d:all }, ...old.filter(x => x.id !== id)].slice(0, 3);
  while (a.length) { const t = JSON.stringify(a); if (n + t.length < 4e6) try { L.setItem('dunfixkeep', t); return true; } catch (e) {} if (a.length === 1) return false; a.pop(); } };   // 放不下先丟最舊的；總共留 100 萬字給正式版存檔，不佔滿
(() => {
  const q = new URLSearchParams(location.search), n = q.get('start'), L = window.localStorage;
  addEventListener('pageshow', e => { if (e.persisted) { try { noSave = true; } catch (x) {} location.reload(); } });   // 從跳關頁按「上一頁」回來：瀏覽器會叫醒舊畫面，要重讀
  if (!n) return;
  const stop = (t, h) => { document.title = t; document.body.innerHTML = '<div style="padding:24px;font:17px/1.7 sans-serif;color:#fff3d6">' + h + '</div>'; window.stop(); throw new Error('no start save'); };
  let js = null, night = false;
  if (n !== 'new') {
    try { if (/^[a-z0-9_-]+$/.test(n)) { const x = new XMLHttpRequest(); x.open('GET', 'start/' + n + '.json?t=' + Date.now(), false); x.send(); if (x.status === 200) { const o = JSON.parse(x.responseText); if (o && o.hero) { o.lastSave = o.maxSeen = Date.now(); night = duetFix(o) === 'stayC'; js = JSON.stringify(o); } } } } catch (e) {}
    if (!js) stop('找不到這個進度', '找不到這個試玩進度，請檢查網址和網路。原本的進度沒有動。<br><a style="color:#f7c64a" href="./">回遊戲</a>');
  }
  if (!duetKeep() && !q.get('f')) stop('放不下', '瀏覽器放不下，現在的進度留不住。<br><a style="color:#f7c64a" href="./">回遊戲，不跳了</a><br><br><a style="color:#f7c64a" href="?start=' + n + '&f=1">不留了，直接跳過去</a>');
  L.setItem('dunfixsess', String(Date.now() + Math.random())); DUETLS.renew(); DUETLS.clear(); if (js) DUETLS.setItem('guyongzhe_v1', js); if (night) DUETLS.setItem('night', String(Date.now() + 6 * 3600000));
  if (js) L.setItem('dunfixrun', 'test'); else L.removeItem('dunfixrun');   // 全新開始＝真的在玩
  history.replaceState(null, '', location.pathname);
})();
