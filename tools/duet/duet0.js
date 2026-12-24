// 試玩版（給 Duet）專用，正式版沒有這個檔。由 tools/duet/build.py 放進 duet/js/，最先載入。
//   ①存檔分開：試玩版和正式版在同一個網域，瀏覽器的存檔是共用的；試玩版的程式一律改用 DUETLS，每個名字前面加「duet_」，碰不到正式版的存檔。
//   ②從指定進度開始：網址加 ?start=new（全新開始）或 ?start=檔名（讀 start/檔名.json）；只清試玩版自己的存檔，讀完把網址的 ?start 拿掉，重新整理會接著玩。
const DUETLS = (() => {
  const P = 'duet_', L = window.localStorage, own = () => { const r = []; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k.startsWith(P)) r.push(k.slice(P.length)); } return r; };
  const api = { getItem:k => L.getItem(P + k), setItem:(k, v) => L.setItem(P + k, v), removeItem:k => L.removeItem(P + k), clear:() => own().forEach(k => L.removeItem(P + k)), key:i => { const k = own()[i]; return k === undefined ? null : k; } };
  return new Proxy(api, { get:(t, k) => k === 'length' ? own().length : k in t ? t[k] : undefined, ownKeys:() => own(), set:() => false,
    getOwnPropertyDescriptor:(t, k) => { const v = typeof k === 'string' ? L.getItem(P + k) : null; return v === null ? undefined : { value:v, enumerable:true, configurable:true, writable:true }; } });
})();
(() => {
  const n = new URLSearchParams(location.search).get('start'); if (!n) return;
  let js = null;
  if (n !== 'new') {
    try { if (/^[a-z0-9_-]+$/.test(n)) { const x = new XMLHttpRequest(); x.open('GET', 'start/' + n + '.json?t=' + Date.now(), false); x.send(); if (x.status === 200) { const o = JSON.parse(x.responseText); if (o && o.hero) { o.lastSave = Date.now(); js = JSON.stringify(o); } } } } catch (e) {}
    if (!js) { document.title = '找不到這個進度：' + n; document.body.textContent = '找不到這個試玩進度（' + n + '），請檢查網址。'; window.stop(); throw new Error('no start save'); }
  }
  DUETLS.clear(); if (js) DUETLS.setItem('guyongzhe_v1', js);
  history.replaceState(null, '', location.pathname);
})();
