// §D4-藥-連　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · potgo.js：血不夠時連喝血量藥水（方絢 1/2「血量藥水還有剩 但勇者撤退了 為什麼」→ 一次最多 3 瓶；「怪物不會因為他在幹嘛而停止攻擊」→ 喝的時候怪照樣打）
//   事件順序表在專案資料夾 改動日誌/血不夠連喝藥水_事件順序表_0102.md
//   打完一下喝 1 瓶（照舊）→ 還在撤退線下 → 先算再喝下去補不補得回來（pdCan）→ 補得回來：下一次輪到他時不出手、改喝一瓶（sbTurn 當成不能動），怪、冷卻、夥伴都照走；補不回來：照舊撤退
//   平常打怪（combat.js huntRound、pack.js pkTail）、一般委託（combat.js mStep）、一次算完的（combat.js fightSim 的 cd）、副本（dunplay.js tend）都問這裡；守門、魔王、考核、守村、攻村、精英怪、寶箱怪、偷襲照舊一次 1 瓶
'use strict';
const PD_MAX = 3;   // 一次最多連喝幾瓶（方絢 1/2）
// 再喝下去補不補得回撤退線以上：hp 現在幾成、M 滿血多少、loss 喝一瓶的時間會被打掉幾成、n 已經喝幾瓶、have 還能喝幾瓶、bag [小, 中, 大]（沒有就用平均一瓶補 pv）、T(j) 再喝 j 瓶之後的撤退線、pz 中毒每一下扣幾成
function pdCan(hp, M, loss, n, have, bag, pv, T, pz){ const b = bag ? bag.slice() : null;
  for (let j = 1; j <= Math.min(PD_MAX - n, have); j++) { hp -= loss + ((pz || [])[j - 1] || 0); if (hp <= 0) return false; let v = pv; if (b) { const i = potPick(b, (1 - hp) * M); b[i]--; v = PV.h[i]; } hp = Math.min(1, hp + v / Math.max(1, M)); if (hp >= T(j)) return true; }
  return false; }
// 正在連喝：只放在這個頁面裡、不存檔。k＝在哪裡打，at＝遊戲裡的時間；換地方、隔太久、換人就作廢
const PD = { on:0 }, pdClk = () => dk() * DAY_SEC + S.t;
function pdTake(h, k){ const d = pdClk() - PD.at, n = PD.on && PD.h === h && PD.k === k && d >= 0 && d < 4 ? PD.n : -1; PD.on = 0; return n; }   // 這一次輪到他：回傳已經喝了幾瓶，-1＝照平常出手
// 喝完還在撤退線下：能補回來就記下「下一次改喝一瓶」，回傳 true＝先不撤。Ms 身邊的怪、o.n 這次連喝已經幾瓶、o.keep 特意留的、o.T(剩幾瓶) 撤退線
function pdGo(h, s, Ms, o){ const p = potTot(h), have = p - (o.keep || 0); if (have <= 0 || o.n >= PD_MAX) return false;
  const R = Ms.reduce((a, M) => a + pkOne(h, s, M) * M.sp, 0); if (h.hp <= R) return false;   // 各挨一下就倒了：不喝，快走
  if (!pdCan(h.hp, maxHp(h), R / (o.gap * o.asp), o.n, have, potBag(h), 0, j => o.T(p - j), h.poison)) return false;
  Object.assign(PD, { on:1, h, k:o.k, n:o.n, at:pdClk() }); return true; }
// 受傷的那條訊息也要說得出為什麼撤：injure 前後包一層，hurtWhy（sim.js）接在後面
function pdHurt(t, f){ PD.pt = t || ''; try { f(); } finally { PD.pt = ''; } }
const pdDr = h => h.potD >= dk() - 1;   // 這趟喝過：上週喝光、這週才撤也算
// 撤退的原因（沒有特別原因回空字）：many 身邊幾隻、keep 特意留一瓶、drank 這趟喝過
function pdWhy(h, many, drank, keep){ const p = potTot(h); if (p <= 0) return drank ? '藥水喝完了' : ''; PD.wD = dk(); if (keep) return '留一瓶路上喝'; return `${many > 1 ? '怪太多' : '牠打得太痛'}，喝藥水也補不回來，還剩 ${p} 瓶`; }
function pdMsg(h, z, t){ if (!offline && t && ZONES[z]) addMsg('ev warn', `${h.name}在${ZONES[z].n}先撤了：${t}`, '撤退'); }

// ---------- 畫面：站在原地仰頭喝，武器不放下、用另一隻手；怪打他照樣後退 ----------
const PD_MS = 650, PD_BOT = ['.ggg...', 'grrrg..', 'grrrrgw', 'gRRrrgw', 'grrrg..', '.ggg...'], pdBot = () => haSpr('pd_bot', PD_BOT, { w:'#a0683a', g:'#dff2ff', r:'#e84537', R:'#ff9a8a' });   // 橫著的血量藥水，瓶口朝右（外框兩格，haSpr 自動加）
const pdShow = (h, now) => { const fx = HFX; return !!(fx && fx.pd && !offline && !(typeof TA !== 'undefined' && TA) && !h.fl && (h.act === 'hunt' || fx.mis || fx.rd) && now >= fx.t && now - fx.t < PD_MS); };
{ const d0 = drawSprite; drawSprite = function(c, h, x, y, lying, now, opt){ if (opt || lying || c !== ctx || !S || h !== H() || !pdShow(h, now)) return d0.apply(this, arguments);
  const g = HFX.tg, left = !!g && g.x < h.x, up = now - HFX.t > 120, d = left ? -1 : 1, W = typeof myWpn === 'function' && myWpn(h), e = W ? -d : d;   // e：拿瓶子的手在哪一邊（有武器就用另一隻）
  d0.call(this, c, h, x, y, false, now, { moving:false, left, armed:true, armF:up ? 'cheek' : 'diag', shut:up, noEmo:true });
  const cv = pdBot(), t = c.getTransform(), p = Math.max(1, Math.round(t.a)), X = Math.round(t.a * (x + e * (up ? 8 : 9)) + t.e), Y = Math.round(t.d * (y - (up ? 9 + Math.floor((now - HFX.t) / 130) % 2 : 7)) + t.f);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.translate(X, Y); if (e > 0) c.scale(-1, 1); c.drawImage(cv, -Math.round(cv.width / 2) * p, -Math.round(cv.height / 2) * p, cv.width * p, cv.height * p); c.restore(); }; }
