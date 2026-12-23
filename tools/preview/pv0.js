// 試玩版最先載入：存檔一律另外放（鍵前面加 pv_），不會碰到正式版的存檔
(() => { const P = 'pv_', G = Storage.prototype, g = G.getItem, s = G.setItem, r = G.removeItem;
  G.getItem = function(k){ return g.call(this, P + k); }; G.setItem = function(k, v){ return s.call(this, P + k, v); }; G.removeItem = function(k){ return r.call(this, P + k); }; })();
