// 試玩版（給 Duet）專用，正式版沒有這個檔。由 tools/duet/build.py 放進 duet/js/，最先載入。
//   ①存檔分開：試玩版和正式版在同一個網域，瀏覽器的存檔是共用的；試玩版的程式一律改用 DUETLS，每個名字前面加「duet_」，碰不到正式版的存檔。
//   ②從指定進度開始：網址加 ?start=new（全新開始）或 ?start=檔名（讀 start/檔名.json）；只清試玩版自己的存檔，讀完把網址的 ?start 拿掉，重新整理會接著玩。
const DUETLS = (() => {
  const P = 'duet_', L = window.localStorage, own = () => { const r = []; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k.startsWith(P)) r.push(k.slice(P.length)); } return r; };
  const api = { getItem:k => L.getItem(P + k), setItem:(k, v) => L.setItem(P + k, v), removeItem:k => L.removeItem(P + k), clear:() => own().forEach(k => L.removeItem(P + k)), key:i => { const k = own()[i]; return k === undefined ? null : k; } };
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
(() => {
  const q = new URLSearchParams(location.search), n = q.get('start');
  addEventListener('pageshow', e => { if (e.persisted) { try { noSave = true; } catch (x) {} location.reload(); } });   // 從跳關頁按「上一頁」回來：瀏覽器會叫醒舊畫面，不重讀的話舊進度會蓋掉剛跳的
  if (!n) return;
  let js = null, night = false;
  if (n !== 'new') {
    try { if (/^[a-z0-9_-]+$/.test(n)) { const x = new XMLHttpRequest(); x.open('GET', 'start/' + n + '.json?t=' + Date.now(), false); x.send(); if (x.status === 200) { const o = JSON.parse(x.responseText); if (o && o.hero) { o.lastSave = o.maxSeen = Date.now(); night = duetFix(o) === 'stayC'; js = JSON.stringify(o); } } } } catch (e) {}
    if (!js) { document.title = '找不到這個進度：' + n; document.body.textContent = '找不到這個試玩進度（' + n + '），請檢查網址。'; window.stop(); throw new Error('no start save'); }
  }
  DUETLS.clear(); if (js) DUETLS.setItem('guyongzhe_v1', js); if (night) DUETLS.setItem('night', String(Date.now() + 6 * 3600000));
  if (!q.get('j')) localStorage.removeItem('duetjumped');   // 不是從跳關頁來的：當成真的在玩，下次跳關前會先留一份
  history.replaceState(null, '', location.pathname);
})();
