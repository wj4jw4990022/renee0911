// 勇者經紀人 · stats.js：v21.31（開發者 12/11「做一個後台讓他自動更新數據」→ 選甲「全記，每週一次」）
// 每過完一週記一行數字，存在這台裝置的瀏覽器裡（另外一格 gy_stats，不放進存檔，存檔不會變大）。後台頁 stats.html 會讀它。
// 只記、不改遊戲裡任何東西；記錄出錯也不能影響遊戲（全部包在 try 裡）。
const STAT_KEY = 'gy_stats', STAT_MAX = 2400;   // 最多留 2400 週（50 年）；再多就丟最舊的
const STAT_COLS = ['run', 'k', 'gen', 'name', 'off', 'spd', 'act', 'lv', 'pow', 'sta', 'staLow', 'burn', 'mood', 'stress', 'health', 'trust', 'gold', 'wallet', 'fame', 'rep', 'kills', 'mis', 'zone', 'cell', 'bed', 'light', 'heavy', 'faint', 'left', 'cut', 'plan', 'queue', 'home', 'ev', 'push', 'fat', 'ask', 'big', 'pot', 'puH', 'puS', 'puM'];   // v22.19（開發者 12/16「後台紀錄藥水使用量」）：pot＝週末他身上的血量藥水（大中小加起來）；puH／puS／puM＝這週喝了幾瓶血量／體力／魔力藥水   // v21.48：ask＝這週他問你、跳出回覆選項幾次；big＝跳出大事對話框幾次
let STAT = null, STAT_W = {}, STAT_T = 0, STAT_P = { q:0, big:0 };
// v22.19：喝了一瓶就數一次（ware.js drinkHp／potSpend、loot.js staDrink／mpDrink、combat.js 任務的魔力藥水、raid.js 守村）；離線補算的也算（藥水真的少了）
function statPot(k, n = 1){ try { if (n > 0) STAT_P[k] = (STAT_P[k] || 0) + n; } catch (e) {} }
// v21.48（開發者 12/12「記錄每月平均跳出選項的次數」）：跳出選項就數一次（sim.js qCount、drama.js bigOpen 叫它）；只數你在線上的時候
function statPop(k){ try { if (typeof offline !== 'undefined' && offline) return false; STAT_P[k] = (STAT_P[k] || 0) + 1; return true; } catch (e) { return false; } }
// v21.49（開發者 12/12 選甲）：他問的題改用大事對話框演的（談抽成、想退休、挖角……九種），只算「大事」一次，把先前算的「他問你」退掉
function statUnq(q){ try { if (q && q.stc) { delete q.stc; STAT_P.q = Math.max(0, (STAT_P.q || 0) - 1); } } catch (e) {} }
function statLoad(){ if (STAT) return STAT; try { const o = JSON.parse(localStorage.getItem(STAT_KEY) || 'null'); if (o && o.v === 1 && Array.isArray(o.rows)) STAT = o; } catch (e) {} if (!STAT) STAT = { v:1, cols:STAT_COLS, rows:[] }; STAT.cols = STAT_COLS; return STAT; }
function statFlush(){ try { localStorage.setItem(STAT_KEY, JSON.stringify(STAT)); } catch (e) { try { STAT.rows.splice(0, Math.ceil(STAT.rows.length / 2)); localStorage.setItem(STAT_KEY, JSON.stringify(STAT)); } catch (e2) {} } }
// 這一週發生的事（照紀錄的分類數次數）；sim.js 的 ev() 會叫它
function statEv(kind, tag){ try { if (!tag || tag === '新功能' || tag === '日記') return; const k = (kind === 'bad' ? '✕' : kind === 'warn' ? '△' : '') + tag; STAT_W[k] = (STAT_W[k] || 0) + 1; } catch (e) {} }
// 一週過完（main.js 在 dayEnd 之後叫它）
function statWeek(){ try { const h = H(); if (!S || !h) return; const D = statLoad(), n = (f, d) => { try { const v = f(); return typeof v === 'number' && isFinite(v) ? Math.round(v * 10) / 10 : (v == null ? d : v); } catch (e) { return d; } }, st = S.stat || {};
  if (!S.statRun) S.statRun = Date.now().toString(36).slice(-6) + Math.floor(Math.random() * 1296).toString(36);   // 這一份存檔的代號（重新開始會換一個）
  const z = n(() => topZ(), -1), prev = D.rows.length ? D.rows[D.rows.length - 1] : null, k0 = prev && prev[0] === S.statRun && prev[2] === (S.gen || 1) ? prev[20] : null;
  const act = k0 != null && (h.kills || 0) > k0 && ['idle', 'home', 'rest', 'camp'].includes(h.act) ? 'hunt' : h.wkFarm ? 'farm' : h.act; h.wkFarm = 0;   // 記的那一刻是半夜，他多半在家；這一週有打倒怪就記成打怪（第五輪試跑：「在做什麼」大多寫沒事）
  D.rows.push([S.statRun, S.day * WK + wkOf(), S.gen || 1, h.name, offline ? 1 : 0, S.speed || 1, act, h.lv, n(() => power(h), 0), n(() => h.sta, 0), n(() => h.staLow, null), n(() => h.burn, 0), n(() => h.mood, 0), n(() => h.stress, 0), n(() => h.health, 0), n(() => h.trust, 0), n(() => S.gold, 0), n(() => h.wallet, 0), n(() => S.fame, 0), n(() => S.rep, 0), h.kills || 0, st['委託完成'] || 0,
    z, n(() => (S.cellOpen || {})[z] || 0, 0), h.bedDays || 0, st['意外'] || 0, st['重傷'] || 0, (st['累倒'] || 0) + (st['過勞'] || 0), n(() => tenureMo(h) - servedMo(h), null), n(() => S.cut, null), S.plan || 0, (S.queue || []).length, n(() => homeK(h), ''), Object.entries(STAT_W).map(([k, c]) => c > 1 ? k + '×' + c : k).join('、'), h.wkPushed ? 1 : 0, h.fat || 0, STAT_P.q || 0, STAT_P.big || 0, n(() => potTot(h), 0), STAT_P.puH || 0, STAT_P.puS || 0, STAT_P.puM || 0]);
  STAT_W = {}; STAT_P = { q:0, big:0 }; if (D.rows.length > STAT_MAX) D.rows.splice(0, D.rows.length - STAT_MAX);
  if (offline) { clearTimeout(STAT_T); STAT_T = setTimeout(statFlush, 300); } else statFlush();   // 離線補跑一次跑很多週，跑完再一起存
} catch (e) { console.error(e); } }
