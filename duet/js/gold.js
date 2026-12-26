// §F3-發-金　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · gold.js：商會金老闆——第一次見面（走 gmaster.js 那一套）、站在驛馬車站、發跟貨有關的委託、變朋友以後你跑業務搭馬車車費半價（方絢 12/26 選「馬車車費半價」；順序表 專案資料夾 村民交情_1226/事件順序表_金老闆.md）
//   編號 merboss（旅行商人已經用掉 merchant）；S.gd = { w、l、met、mw 同 gmaster.js；tut:說明卡看過了 }
'use strict';
const gdN = () => npc('merboss');

// ---------- 樣子：跟「消失的商隊」故事裡同一位；接手的人也戴一樣的高帽 ----------
const gdHat = (g, y) => { const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, O = '#3f2631'; r(17, y - 6, 14, 9, O); r(19, y - 4, 10, 6, '#4a2a5a'); r(19, y - 4, 10, 1, '#7a5090'); r(19, y, 10, 2, '#f2c14e'); r(13, y + 2, 22, 5, O); r(15, y + 3, 18, 2, '#4a2a5a'); r(15, y + 3, 18, 1, '#7a5090'); r(21, 34, 6, 1, '#f2c14e'); r(23, 35, 2, 2, '#fff3a0'); };
GM_DECO.merboss = gdHat;

// ---------- 他說的話 ----------
NT_ROLE.merboss = { d:['價錢可以談。說好的事，不能談。', '這兩箱是今天到的。……別坐，裡面是盤子。', '驛馬車晚到一刻，我就少賣一車。所以我都提早來等。', '帽子高，遠遠就看得到我。看得到我，才會來買東西。', '王都的包子一個要五金。……我也嚇了一跳，是我賣的。', '做生意最怕的不是虧錢，是貨到了，人沒到。', '有人問我怎麼變有錢。我說，先不要把零錢放在褲子口袋。'],
  lo:['要買要賣？都不要？那站旁邊一點，擋到貨了。', '生面孔。……記住了。', '借過，貨比較急。'], hi:['{h}，上次那批貨，一件都沒少。我記得。', '{h}，坐車報我的名字。車夫都認得這頂帽子。', '{h}，你做事我放心。所以我睡得著。', '這箱給你墊腳。……別人我不給坐的。'],
  wx:{ rain:['下雨了，先蓋貨。人淋濕會乾，布淋濕就賠了。'], snow:['下雪天車走得慢。慢沒關係，到了就好。'], storm:['風這麼大。……今天那班車，還沒到。'], 夏:['天熱，奶油都化了。我收到一箱湯。'], 冬:['冬天棉被好賣。我自己那條，昨天也賣掉了。'] } };
ROLE_TALK.merboss = ['{n}又在驛馬車站數箱子', '{n}說，那頂高帽裡可以放三顆蘋果', '{n}請我猜一箱貨多重，我猜輸了'];
const GD_RE = ['貨會一件不少地帶回來。', '找東西這種小事……好啦，我會認真找。', '包在我身上！整車扛回來都行！', '收料啊……好，順路的話就更好了。', '貴、貴的東西嗎……我會包三層再拿。', '好啊！找東西我最會了！'];   // [正經, 傲嬌, 豪邁, 懶散, 膽小, 開朗]
GMP.merboss = { st:'gd', fam:'mer', b:'station', story:'mer', who:'金老闆', tag:'商會', hi:'我是商會的{n}。以後找貨、收料的事，就麻煩你了。', re:GD_RE, call:'勇者，等等我。', log:n => `認識了商會的${n.name}，找貨、收料的委託以後由他發`,
  add:() => gmPut(npc('gmaster') ? 'gmaster' : 'guild', { id:'merboss', title:'商會會長', name:'金老闆', sex:'m', role:'merboss', age:52, pw:0, seed:'stm-gold', _cloth:'#6a3a78' }) };

// ---------- 站在驛馬車站時，門左邊兩個貨箱（跟時段走，不跟人走） ----------
const gdOut = () => { const n = gdN(), hr = hourOf(); return !!n && n.alive && !gvIll(n) && !gmAway('merboss') && !(GMT && GMT.id === 'merboss') && hr >= 6 && hr < GM_END; };
let GD_A = 0, GD_AT = 0;
function gdCrates(now){ const on = gdOut(), dt = Math.min(100, now - GD_AT); GD_A = now - GD_AT > 1500 ? on ? 1 : 0 : clamp(GD_A + (on ? dt : -dt) / 500, 0, 1); GD_AT = now; if (GD_A <= 0) return;   // 剛看到村子：已經擺好了
  const c = rideCanvas('crate', 'room'), y = V_DOOR + 3; ctx.save(); ctx.globalAlpha = GD_A; [-42, -28].forEach(d => { flSh(VD.station + d + c.width / 2, y, 7, .2); ctx.drawImage(c, Math.round(VD.station + d), y - c.height); }); ctx.restore(); }

// ---------- 變朋友以後：你跑業務搭馬車，車費半價 ----------
const gdFr = () => { const n = gdN(); return !!n && n.alive && n.aff >= 50; }, gdHalf = () => gdFr() && !gvIll(gdN());
{ const f0 = agFare; agFare = function(){ const f = f0.apply(this, arguments); return f > 0 && gdHalf() ? Math.max(10, Math.round(f / 20) * 10) : f; }; }   // 包在最外面：分部、遠的據點先照原本的算好，最後才打折；按鈕、總額、實付都看這個數字
const gdNote = () => gdHalf() ? '・半價' : '';
const gdWhy = m => m === 'coach' && gdFr() && !gdHalf() ? `<div class="f14 mu bznt">${esc(gdN().name)}生病了，這次車費照原價</div>` : '';
// 你走過車站去搭車，他剛好在門口：說一句（一趟一次）。畫面正跟著你時，你停在他旁邊、時鐘停住，等他說完才上車（main.js；試玩時半秒就上車，只看得到前幾個字）
let GDW = null; const GDW_T = '車費算我一半。路上小心。';
const gdStay = () => !!GDW && GDW.st && !offline && performance.now() - GDW.at < 1000;
function gdWave(P, now){ const o = S.agOut, n = gdN(); if (!o || !n || offline) { GDW = null; return; } const p = vilPos.get('merboss'), dx = P.x - VD.station;
  if (!GDW && !o.gdw && o.hf && !o.cap /* 從王都分部來的已經下車了 */ && P.w === 'vil' && !P.back && gdOut() && p && !p.in && !p.cl && (p.t || 0) === 0 && Math.abs(p.x - VD.station) < 40 && P.x >= p.x - 26 && dx < 60 && !guestIds().includes('merboss')) { o.gdw = 1; GDW = { o, t:0, w:0, at:now }; }
  if (GDW && GDW.o !== o) GDW = null;   // 上一趟沒說完就算了，不帶到下一趟
  if (!GDW) return; const G = GDW; G.st = !!(V.look && V.look.me && !V.look.pit);   // 鏡頭離開你就不停了
  const dt = Math.min(100, now - G.at); G.at = now; if (!p || p.in || G.t > 3400) { GDW = null; return; }
  if (S.q || S.paused || sheetT || document.querySelector('#mission.on')) return;   // 開著選單、小卡時先不說，關掉再說
  if (G.st && !G.t && BUB.cur && heroMap(H()) === 'vil' && G.w < 5000) { G.w += dt; return; }   // 勇者剛好在旁邊說話：等他說完，泡泡不疊在一起
  G.t += dt; pxSay(p.x, V_WALK - 40, GDW_T); }
function gdTeach(){ if (!S.gd || S.gd.tut || !paceTut() || !gdFr() || !gmClear() || popHold() || uiBusy() || CBS || ROADV || OFFP || performance.now() < 6000 || (S.gvQ || []).some(e => e.id === 'merboss')) return;
  S.gd.tut = 1; save(); flipCard(`<i class="gmfc">${pimg(gdN(), 'happy')}</i>`, '馬車車費半價', [`你跑業務搭馬車，${gdN().name}幫你出一半車費。`]); }
setInterval(() => { try { if (S && H() && S.npcs && !offline) gdTeach(); } catch (e) { console.error(e); } }, 900);
